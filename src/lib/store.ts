import { promises as fs } from "node:fs";
import path from "node:path";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { resumeType } from "@/lib/resume";

/**
 * Where job openings and enquiries are saved. Chosen by where the site runs:
 *  - on Cloudflare, the D1 database bound as FEN1_DB (see wrangler.jsonc); its two tables are made on first use.
 *    Resumes go to the R2 bucket bound as FEN1_FILES;
 *  - elsewhere, Upstash Redis over its REST API, if UPSTASH_REDIS_REST_URL / _TOKEN are set;
 *  - a JSON file in .data/ (or FEN1_DATA_FILE) for local development.
 * On Cloudflare with no database getStore() returns null and callers say so; nothing pretends to save.
 * Each record is saved on its own (a row, or a Redis hash field), so two enquiries arriving together cannot overwrite each other.
 */
export type Collection = "jobs" | "enquiries" | "settings" | "resumes" | "bookings";
export type Record_ = Record<string, unknown>;

export interface Store {
  readonly kind: "d1" | "redis" | "file";
  all(collection: Collection): Promise<Record_[]>;
  get(collection: Collection, id: string): Promise<Record_ | null>;
  put(collection: Collection, id: string, value: Record_): Promise<void>;
  /** Saves the record only if the id is free. True when it was saved, false when someone already holds it (two people cannot get one slot). */
  putIfAbsent(collection: Collection, id: string, value: Record_): Promise<boolean>;
  del(collection: Collection, id: string): Promise<boolean>;
  /** Adds to a named running total (visitor counts); two at once cannot lose each other's count. */
  incr(name: string, by?: number): Promise<void>;
  /** Every running total, by name. */
  counters(): Promise<Record<string, number>>;
}

/* ---------- Cloudflare D1 ---------- */
/** The parts used from a D1 database binding */
export interface D1 {
  prepare(sql: string): D1Statement;
  batch(statements: D1Statement[]): Promise<unknown>;
}
export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ meta: { changes: number } }>;
}

/** The tables are made once for each running copy of the site; a failed attempt is tried again by the next request. */
const prepared = new WeakMap<D1, Promise<unknown>>();

function d1Store(db: D1): Store {
  async function ready() {
    let made = prepared.get(db);
    if (!made) {
      made = db.batch([
        db.prepare("CREATE TABLE IF NOT EXISTS records (collection TEXT NOT NULL, id TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (collection, id))"),
        db.prepare("CREATE TABLE IF NOT EXISTS counters (name TEXT PRIMARY KEY, total INTEGER NOT NULL)"),
      ]);
      prepared.set(db, made);
      made.catch(() => prepared.delete(db));
    }
    await made;
  }
  async function sql(text: string, ...values: unknown[]) {
    await ready();
    return db.prepare(text).bind(...values);
  }
  const parse = (raw: unknown): Record_ | null => {
    if (typeof raw !== "string") return null;
    try {
      return JSON.parse(raw) as Record_;
    } catch {
      return null;
    }
  };
  return {
    kind: "d1",
    async all(c) {
      const { results } = await (await sql("SELECT value FROM records WHERE collection = ?", c)).all<{ value: string }>();
      return results.map((r) => parse(r.value)).filter((v): v is Record_ => v !== null);
    },
    async get(c, id) {
      return parse((await (await sql("SELECT value FROM records WHERE collection = ? AND id = ?", c, id)).first<{ value: string }>())?.value);
    },
    async put(c, id, value) {
      await (await sql("INSERT INTO records (collection, id, value) VALUES (?, ?, ?) ON CONFLICT (collection, id) DO UPDATE SET value = excluded.value", c, id, JSON.stringify(value))).run();
    },
    async putIfAbsent(c, id, value) {
      return (await (await sql("INSERT OR IGNORE INTO records (collection, id, value) VALUES (?, ?, ?)", c, id, JSON.stringify(value))).run()).meta.changes === 1;
    },
    async del(c, id) {
      return (await (await sql("DELETE FROM records WHERE collection = ? AND id = ?", c, id)).run()).meta.changes > 0;
    },
    async incr(name, by = 1) {
      await (await sql("INSERT INTO counters (name, total) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET total = total + excluded.total", name, by)).run();
    },
    async counters() {
      const { results } = await (await sql("SELECT name, total FROM counters")).all<{ name: string; total: number }>();
      return Object.fromEntries(results.map((r) => [r.name, Number(r.total) || 0]));
    },
  };
}

/* ---------- Cloudflare R2 (the files) ---------- */
/** The parts used from an R2 bucket binding */
export interface R2 {
  put(key: string, value: Uint8Array, options?: { httpMetadata?: { contentType: string }; customMetadata?: Record<string, string> }): Promise<unknown>;
  get(key: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer>; customMetadata?: Record<string, string> } | null>;
  head(key: string): Promise<unknown>;
  delete(key: string): Promise<void>;
}

/**
 * The same store, with resumes kept as real files in an R2 bucket instead of in the database. A resume is only ever saved,
 * read and deleted one at a time (put, get, del); everything else goes to the database as before.
 */
function withFiles(store: Store, bucket: R2): Store {
  const key = (id: string) => `resumes/${id}`;
  return {
    ...store,
    async put(c, id, value) {
      if (c !== "resumes") return store.put(c, id, value);
      const name = String(value.name ?? "resume");
      await bucket.put(key(id), Buffer.from(String(value.data ?? ""), "base64"), {
        httpMetadata: { contentType: resumeType(name) },
        // encoded, because a file name can hold any letters
        customMetadata: { name: encodeURIComponent(name) },
      });
    },
    async get(c, id) {
      if (c !== "resumes") return store.get(c, id);
      const file = await bucket.get(key(id));
      if (!file) return null;
      return { name: decodeURIComponent(file.customMetadata?.name ?? "resume"), data: Buffer.from(await file.arrayBuffer()).toString("base64") };
    },
    async del(c, id) {
      if (c !== "resumes") return store.del(c, id);
      const had = Boolean(await bucket.head(key(id)));
      await bucket.delete(key(id));
      return had;
    },
  };
}

/** What Cloudflare hands to the running site (the database and the file bucket), or nothing anywhere else (a developer's computer, the tests). */
function bindings(): { FEN1_DB?: D1; FEN1_FILES?: R2 } {
  try {
    return getCloudflareContext().env as { FEN1_DB?: D1; FEN1_FILES?: R2 };
  } catch {
    return {};
  }
}

/** Cloudflare Workers have no disk to keep a file on. */
const onCloudflare = () => globalThis.navigator?.userAgent === "Cloudflare-Workers";

/* ---------- Redis (REST) ---------- */
function redisStore(url: string, token: string): Store {
  const key = (c: Collection) => `fen1:${c}`;
  async function run(args: (string | number)[]): Promise<unknown> {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
    });
    const json = (await res.json().catch(() => ({}))) as { result?: unknown; error?: string };
    if (!res.ok || json.error) throw new Error(`Redis ${args[0]} failed: ${json.error ?? res.status}`);
    return json.result;
  }
  const parse = (raw: unknown): Record_ | null => {
    if (typeof raw !== "string") return null;
    try {
      return JSON.parse(raw) as Record_;
    } catch {
      return null;
    }
  };
  return {
    kind: "redis",
    async all(c) {
      const flat = (await run(["HGETALL", key(c)])) as unknown;
      const out: Record_[] = [];
      if (Array.isArray(flat)) for (let i = 1; i < flat.length; i += 2) {
        const v = parse(flat[i]);
        if (v) out.push(v);
      }
      return out;
    },
    async get(c, id) {
      return parse(await run(["HGET", key(c), id]));
    },
    async put(c, id, value) {
      await run(["HSET", key(c), id, JSON.stringify(value)]);
    },
    async putIfAbsent(c, id, value) {
      return Number(await run(["HSETNX", key(c), id, JSON.stringify(value)])) === 1;
    },
    async del(c, id) {
      return Number(await run(["HDEL", key(c), id])) > 0;
    },
    async incr(name, by = 1) {
      await run(["HINCRBY", "fen1:counters", name, by]);
    },
    async counters() {
      const flat = (await run(["HGETALL", "fen1:counters"])) as unknown;
      const out: Record<string, number> = {};
      if (Array.isArray(flat)) for (let i = 0; i + 1 < flat.length; i += 2) out[String(flat[i])] = Number(flat[i + 1]) || 0;
      return out;
    },
  };
}

/* ---------- JSON file (development) ---------- */
type FileData = Record<Collection, Record<string, Record_>> & { counters: Record<string, number> };

function fileStore(file: string): Store {
  // writes go through one queue, so overlapping requests cannot corrupt the file
  let queue: Promise<unknown> = Promise.resolve();
  async function read(): Promise<FileData> {
    try {
      const data = JSON.parse(await fs.readFile(file, "utf8")) as Partial<FileData>;
      return { jobs: data.jobs ?? {}, enquiries: data.enquiries ?? {}, settings: data.settings ?? {}, resumes: data.resumes ?? {}, bookings: data.bookings ?? {}, counters: data.counters ?? {} };
    } catch {
      return { jobs: {}, enquiries: {}, settings: {}, resumes: {}, bookings: {}, counters: {} };
    }
  }
  function change<T>(fn: (data: FileData) => T): Promise<T> {
    const run = queue.then(async () => {
      const data = await read();
      const result = fn(data);
      await fs.mkdir(path.dirname(file), { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
      await fs.rename(tmp, file);
      return result;
    });
    queue = run.catch(() => undefined);
    return run;
  }
  return {
    kind: "file",
    async all(c) {
      return Object.values((await read())[c]);
    },
    async get(c, id) {
      return (await read())[c][id] ?? null;
    },
    async put(c, id, value) {
      await change((d) => {
        d[c][id] = value;
      });
    },
    async putIfAbsent(c, id, value) {
      return change((d) => {
        if (id in d[c]) return false;
        d[c][id] = value;
        return true;
      });
    },
    async incr(name, by = 1) {
      await change((d) => {
        d.counters[name] = (d.counters[name] ?? 0) + by;
      });
    },
    async counters() {
      return { ...(await read()).counters };
    },
    async del(c, id) {
      return change((d) => {
        const had = id in d[c];
        delete d[c][id];
        return had;
      });
    },
  };
}

/** One store per file for the whole process, so every request goes through the same write queue (two requests at once cannot clash). */
const fileStores = new Map<string, Store>();
function sharedFileStore(file: string): Store {
  let store = fileStores.get(file);
  if (!store) fileStores.set(file, (store = fileStore(file)));
  return store;
}

/** The configured store, or null when the site has nowhere it can save to. */
export function getStore(): Store | null {
  const { FEN1_DB: db, FEN1_FILES: bucket } = bindings();
  if (db) return bucket ? withFiles(d1Store(db), bucket) : d1Store(db);
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return redisStore(url, token);
  const file = process.env.FEN1_DATA_FILE;
  if (file) return sharedFileStore(file);
  if (onCloudflare()) return null;
  return sharedFileStore(path.join(process.cwd(), ".data", "fen1.json"));
}

export { redisStore as _redisStoreForTests, fileStore as _fileStoreForTests, withFiles as _withFilesForTests };
