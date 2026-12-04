"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Lock, Trash2 } from "lucide-react";
import { JOB_TYPES, type Job } from "@/lib/jobs";
import { CAREER_AREAS } from "@/data/enquiryForms";
import { KIND_LABEL, type StoredEnquiry } from "@/lib/inbox";
import type { EnquiryKind } from "@/lib/enquiry";
import { enquiriesToCsv } from "@/lib/csv";
import { formatDuration, type CountryRow } from "@/lib/analytics";

type Session = { configured: boolean; loggedIn: boolean; storage: "redis" | "file" | null; defaultPassword?: boolean };
type View = "requests" | "applications" | "jobs" | "visitors" | "account";

const TABS: { id: View; label: string }[] = [
  { id: "requests", label: "Contact requests" },
  { id: "applications", label: "Applications" },
  { id: "jobs", label: "Job openings" },
  { id: "visitors", label: "Visitors" },
  { id: "account", label: "Account" },
];

async function api<T = unknown>(path: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: T }> {
  try {
    const res = await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) }, cache: "no-store" });
    const data = (await res.json().catch(() => ({}))) as T;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: {} as T };
  }
}

const when = (iso: string) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "");

/** Where "Back to the website" goes: on the admin's own address "/" is the admin again, so the website's full address is used. */
const WEBSITE = process.env.NEXT_PUBLIC_SITE_URL || "/";

/** The FEN1 logo with "Admin" beside it, at the top of the sign-in box and of the panel. */
function Brand() {
  return (
    <span className="adm-brand">
      <Image src="/brand/fen1-logo.svg" alt="FEN1" width={973} height={337} loading="eager" className="adm-logo" />
      <span className="adm-brand-sub">Admin</span>
    </span>
  );
}

/** A box in the middle of the screen: the sign-in form, or the note that the admin is not set up. */
function Centre({ children }: { children: React.ReactNode }) {
  return <main className="adm-centre">{children}</main>;
}

/**
 * The admin page, laid out like the one on the Kyozon website: a sign-in box, then a top bar and tabs for the contact requests,
 * the job applications, the job openings, the visitors and the account. Everything it shows comes from /api/admin/*.
 */
export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null);

  const refresh = useCallback(async () => {
    const res = await api<Session>("/api/admin/session");
    setSession(res.ok ? res.data : { configured: false, loggedIn: false, storage: null });
  }, []);
  useEffect(() => {
    // the session is only known by asking the server, so it is read after mount
    queueMicrotask(refresh);
  }, [refresh]);

  if (!session) return <p className="adm-loading">Loading...</p>;
  if (!session.configured) {
    return (
      <Centre>
        <div className="adm-card adm-login">
          <Brand />
          <h1 className="adm-h2">Admin is not set up</h1>
          <p className="adm-note">Connect a database (Upstash Redis) or add an ADMIN_PASSWORD environment variable (see .env.example), restart the site, and reload this page.</p>
          <Link href={WEBSITE} className="adm-back">Back to the website</Link>
        </div>
      </Centre>
    );
  }
  if (!session.loggedIn) return <Login onDone={refresh} />;
  return <Panel session={session} refresh={refresh} />;
}

/** The signed-in admin. The lists are read here, so each tab can show how many it holds. */
function Panel({ session, refresh }: { session: Session; refresh: () => void }) {
  const [view, setView] = useState<View>("requests");
  const saved = Boolean(session.storage);
  const inbox = useEnquiries(saved, refresh);
  const openings = useJobs(saved, refresh);

  const signOut = async () => {
    await api("/api/admin/logout", { method: "POST" });
    refresh();
  };

  const requests = inbox.rows?.filter((r) => r.kind !== "careers") ?? null;
  const applications = inbox.rows?.filter((r) => r.kind === "careers") ?? null;
  const counts: Record<View, number | null> = { requests: requests?.length ?? null, applications: applications?.length ?? null, jobs: openings.jobs?.length ?? null, visitors: null, account: null };

  return (
    <div className="adm">
      <header className="adm-header">
        <div className="adm-wrap adm-header-in">
          <Brand />
          <div className="adm-header-links">
            <button type="button" className="adm-top" onClick={signOut}>
              Sign out
            </button>
            <Link href={WEBSITE} className="adm-top">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="adm-wide">Back to the website</span>
              <span className="adm-narrow">Website</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="adm-wrap adm-main">
        <h1 className="sr-only">Admin</h1>
        <p className="adm-note adm-intro">Open job openings are shown to every visitor. Contact requests and applications sent from the website are listed here.</p>

        {!saved && (
          <p role="alert" className="adm-warn">
            Nothing can be saved yet: no database is connected. Add an Upstash Redis database (UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN) and redeploy. Until then new enquiries only reach the webhook, and job openings cannot be added.
          </p>
        )}
        {session.storage === "file" && <p className="adm-note">Saving to a local file (.data/fen1.json). This is for development; a deployed site needs the Redis database.</p>}

        <div className="adm-tabs" role="tablist" aria-label="Admin sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={view === t.id} className={view === t.id ? "is-active" : ""} onClick={() => setView(t.id)}>
              {t.label}
              {counts[t.id] !== null && ` (${counts[t.id]})`}
            </button>
          ))}
        </div>

        {view === "account" && <Account canSave={saved} onExpired={refresh} onChanged={refresh} />}
        {saved && view === "requests" && <Enquiries key="requests" inbox={inbox} rows={requests} kinds={["demo", "meeting", "contact"]} label="Contact requests" empty="No contact requests yet." />}
        {saved && view === "applications" && <Enquiries key="applications" inbox={inbox} rows={applications} kinds={[]} label="Applications" empty="No applications yet." />}
        {saved && view === "jobs" && <Jobs openings={openings} onExpired={refresh} />}
        {saved && view === "visitors" && <Visitors onExpired={refresh} />}
      </main>
    </div>
  );
}

/* ---------------------------------------------------------------- sign in */
function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) });
    setBusy(false);
    if (res.ok) return onDone();
    setError(res.status === 429 ? "Too many attempts. Please wait a few minutes." : "That password is not right.");
  };
  return (
    <Centre>
      <form onSubmit={submit} className="adm-card adm-login">
        <Brand />
        <h1 className="sr-only">Admin sign in</h1>
        <div>
          <label className="adm-label" htmlFor="adm-pass">
            Password
          </label>
          <input id="adm-pass" type="password" autoComplete="current-password" autoFocus required value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} className="adm-input" />
          {error && (
            <p role="alert" className="adm-error">
              {error}
            </p>
          )}
        </div>
        <button type="submit" disabled={busy} className="adm-btn adm-btn-block">
          <Lock className="h-4 w-4" aria-hidden="true" />
          {busy ? "Checking..." : "Sign in"}
        </button>
        <Link href={WEBSITE} className="adm-back">
          Back to the website
        </Link>
      </form>
    </Centre>
  );
}

/* --------------------------------------------------------------- account */
function Account({ canSave, onExpired, onChanged }: { canSave: boolean; onExpired: () => void; onChanged: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setDone(false);
    if (next !== again) return setError("The two new passwords are not the same.");
    setBusy(true);
    const res = await api<{ error?: string; message?: string }>("/api/admin/password", { method: "POST", body: JSON.stringify({ current, next }) });
    setBusy(false);
    if (res.status === 401) return onExpired();
    if (res.ok) {
      setCurrent("");
      setNext("");
      setAgain("");
      setDone(true);
      return onChanged();
    }
    if (res.status === 403) return setError("The current password is not right.");
    if (res.status === 429) return setError("Too many attempts. Please wait a few minutes.");
    if (res.status === 422) return setError(res.data.message ?? "That password cannot be used.");
    if (res.status === 503) return setError("The password cannot be saved because no database is connected.");
    setError("The password could not be changed. Please try again.");
  };

  return (
    <section aria-label="Account">
      <form onSubmit={submit} className="adm-card adm-login">
        <h2 className="adm-h2">Change password</h2>
        {!canSave && <p className="adm-note">A new password is saved in the database, and none is connected yet.</p>}
        {(
          [
            ["adm-cur", "Current password", current, setCurrent, "current-password"],
            ["adm-new", "New password (at least 8 characters)", next, setNext, "new-password"],
            ["adm-again", "New password again", again, setAgain, "new-password"],
          ] as const
        ).map(([id, label, value, set, auto]) => (
          <div className="adm-field" key={id}>
            <label className="adm-label" htmlFor={id}>
              {label}
            </label>
            <input id={id} type="password" autoComplete={auto} required value={value} onChange={(e) => set(e.target.value)} className="adm-input" />
          </div>
        ))}
        {error && (
          <p role="alert" className="adm-error">
            {error}
          </p>
        )}
        {done && (
          <p role="status" className="adm-ok">
            Password changed. Other browsers have been signed out; use the new password next time.
          </p>
        )}
        <button type="submit" disabled={busy || !canSave} className="adm-btn">
          {busy ? "Saving..." : "Change password"}
        </button>
      </form>
    </section>
  );
}

/* ------------------------------------------------------------- visitors */
type Summary = { days: number; total: { visits: number; views: number; seconds: number }; rows: CountryRow[] };

/** Where the visitors come from and how long they stay, by country, for the last 7, 30 or 90 days. */
function Visitors({ onExpired }: { onExpired: () => void }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await api<Summary>(`/api/admin/analytics?days=${days}`);
    if (res.status === 401) return onExpired();
    if (!res.ok) return setError("The visitor numbers could not be loaded.");
    setError("");
    setData(res.data);
  }, [days, onExpired]);
  useEffect(() => {
    queueMicrotask(load);
  }, [load]);

  const rows = data?.rows ?? [];
  const byVisits = rows.slice(0, 15);
  const byTime = [...rows].filter((r) => r.visits > 0).sort((a, b) => b.avgSeconds - a.avgSeconds || b.visits - a.visits).slice(0, 15);
  const topVisits = Math.max(1, ...byVisits.map((r) => r.visits));
  const topTime = Math.max(1, ...byTime.map((r) => r.avgSeconds));
  const avg = data && data.total.visits ? Math.round(data.total.seconds / data.total.visits) : 0;

  return (
    <section aria-label="Visitors">
      <div className="adm-filters">
        <label>
          <span className="adm-label">Period</span>
          <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="adm-input">
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </label>
      </div>
      {error && <p role="alert" className="adm-warn">{error}</p>}

      <dl className="adm-counts">
        <div>
          <dt>Visits</dt>
          <dd>{data ? data.total.visits : "-"}</dd>
        </div>
        <div>
          <dt>Page views</dt>
          <dd>{data ? data.total.views : "-"}</dd>
        </div>
        <div>
          <dt>Average time per visit</dt>
          <dd>{data ? formatDuration(avg) : "-"}</dd>
        </div>
        <div>
          <dt>Countries</dt>
          <dd>{data ? rows.filter((r) => r.country !== "XX").length : "-"}</dd>
        </div>
      </dl>

      {data && rows.length === 0 && <p className="adm-note">No visits counted yet in this period. Numbers appear as people open the site.</p>}

      {rows.length > 0 && (
        <div className="vis-grid">
          <div>
            <h2 className="adm-h2">Most visits</h2>
            <ol className="vis-list">
              {byVisits.map((r) => (
                <li key={r.country} className="vis-row">
                  <span className="vis-name">{r.name}</span>
                  <span className="vis-num">
                    {r.visits} {r.visits === 1 ? "visit" : "visits"} · {r.views} {r.views === 1 ? "view" : "views"}
                  </span>
                  <span className="vis-bar" aria-hidden="true">
                    <i style={{ width: `${Math.round((r.visits / topVisits) * 100)}%` }} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="adm-h2">Longest time on the site</h2>
            <p className="adm-note">Average time for one visit.</p>
            <ol className="vis-list">
              {byTime.map((r) => (
                <li key={r.country} className="vis-row">
                  <span className="vis-name">{r.name}</span>
                  <span className="vis-num">
                    {formatDuration(r.avgSeconds)} <span className="vis-sub">({r.visits} {r.visits === 1 ? "visit" : "visits"})</span>
                  </span>
                  <span className="vis-bar" aria-hidden="true">
                    <i style={{ width: `${Math.round((r.avgSeconds / topTime) * 100)}%` }} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
      <p className="adm-note">Counted without cookies and without storing any IP address: only the country, the day and totals are kept. The country comes from the hosting platform, so on your own computer it shows as Unknown. Countries with only a few visits can mislead, so read the averages with that in mind.</p>
    </section>
  );
}

/* ------------------------------------------------------------- enquiries */
/** Every enquiry received, for the two tabs that list them. */
function useEnquiries(saved: boolean, onExpired: () => void) {
  const [rows, setRows] = useState<StoredEnquiry[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await api<{ enquiries: StoredEnquiry[] }>("/api/admin/enquiries");
    if (res.status === 401) return onExpired();
    if (!res.ok) return setError("The enquiries could not be loaded.");
    setError("");
    setRows(res.data.enquiries);
  }, [onExpired]);
  useEffect(() => {
    if (saved) queueMicrotask(load);
  }, [saved, load]);

  const setHandled = async (r: StoredEnquiry, next: "new" | "handled") => {
    const res = await api(`/api/admin/enquiries/${r.id}`, { method: "PATCH", body: JSON.stringify({ status: next }) });
    if (res.status === 401) return onExpired();
    if (res.ok) setRows((cur) => (cur ?? []).map((x) => (x.id === r.id ? { ...x, status: next } : x)));
  };
  const remove = async (r: StoredEnquiry) => {
    if (!window.confirm(`Delete the enquiry from ${r.name}? This cannot be undone.`)) return;
    const res = await api(`/api/admin/enquiries/${r.id}`, { method: "DELETE" });
    if (res.status === 401) return onExpired();
    if (res.ok) setRows((cur) => (cur ?? []).filter((x) => x.id !== r.id));
  };

  return { rows, error, load, setHandled, remove };
}

function Trash({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" className="adm-trash" onClick={onClick} aria-label={label}>
      <Trash2 className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

function Enquiries({ inbox, rows, kinds, label, empty }: { inbox: ReturnType<typeof useEnquiries>; rows: StoredEnquiry[] | null; kinds: EnquiryKind[]; label: string; empty: string }) {
  const [kind, setKind] = useState<EnquiryKind | "all">("all");
  const [status, setStatus] = useState<"all" | "new" | "handled">("all");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows ?? []).filter(
      (r) =>
        (kind === "all" || r.kind === kind) &&
        (status === "all" || r.status === status) &&
        (!q || [r.name, r.company, r.email, r.message, ...Object.values(r.details)].join(" ").toLowerCase().includes(q))
    );
  }, [rows, kind, status, query]);

  const download = () => {
    const blob = new Blob([enquiriesToCsv(shown)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `fen1-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section aria-label={label} className="adm-stack">
      <button type="button" className="adm-link adm-start" onClick={inbox.load}>
        Refresh
      </button>

      {rows && rows.length > 0 && (
        <div className="adm-filters">
          {kinds.length > 0 && (
            <label>
              <span className="adm-label">Type</span>
              <select value={kind} onChange={(e) => setKind(e.target.value as EnquiryKind | "all")} className="adm-input">
                <option value="all">All types</option>
                {kinds.map((k) => (
                  <option key={k} value={k}>
                    {KIND_LABEL[k]}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            <span className="adm-label">Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value as "all" | "new" | "handled")} className="adm-input">
              <option value="all">All</option>
              <option value="new">Waiting</option>
              <option value="handled">Handled</option>
            </select>
          </label>
          <label className="adm-grow">
            <span className="adm-label">Search</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, company, email or message" className="adm-input" />
          </label>
          <button type="button" className="adm-btn adm-btn-quiet" onClick={download} disabled={shown.length === 0}>
            Export CSV
          </button>
        </div>
      )}

      {inbox.error && (
        <p role="alert" className="adm-error">
          {inbox.error}
        </p>
      )}
      {rows === null ? !inbox.error && <p className="adm-empty">Loading...</p> : rows.length === 0 ? <p className="adm-empty">{empty}</p> : shown.length === 0 && <p className="adm-empty">Nothing matches these filters.</p>}

      <ul className="adm-list">
        {shown.map((r) => (
          <li key={r.id} className={`adm-item ${r.status === "new" ? "is-new" : ""}`}>
            <div className="adm-item-body">
              <p className="adm-who">
                <strong>{r.name}</strong> <span>· {KIND_LABEL[r.kind]}</span>
              </p>
              <p>
                <a href={`mailto:${r.email}?subject=${encodeURIComponent("Re: your FEN1 enquiry")}`}>{r.email}</a>
                {r.company && ` · ${r.company}`}
                {r.phone && ` · ${r.phone}`}
              </p>
              {r.message && <p className="adm-message">{r.message}</p>}
              {Object.keys(r.details).length > 0 && (
                <dl className="adm-kv">
                  {Object.entries(r.details).map(([k, v]) => (
                    <div key={k}>
                      <dt>{k === "erp" || k === "system" ? "business management system" : k}</dt>
                      <dd>{k === "resume" && r.kind === "careers" ? <a href={`/api/admin/enquiries/${r.id}/resume`}>Download {v}</a> : v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <p className="adm-when">
                {when(r.receivedAt)} · {r.status === "new" ? "Waiting" : "Handled"}
              </p>
              <button type="button" className="adm-link adm-start" onClick={() => inbox.setHandled(r, r.status === "new" ? "handled" : "new")}>
                {r.status === "new" ? "Mark as handled" : "Mark as waiting"}
              </button>
            </div>
            <Trash label={`Delete the enquiry from ${r.name}`} onClick={() => inbox.remove(r)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ jobs */
const EMPTY = { title: "", area: CAREER_AREAS[0], location: "", type: "Full-time", summary: "", details: "", open: true };

function useJobs(saved: boolean, onExpired: () => void) {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const load = useCallback(async () => {
    const res = await api<{ jobs: Job[] }>("/api/admin/jobs");
    if (res.status === 401) return onExpired();
    if (res.ok) setJobs(res.data.jobs);
  }, [onExpired]);
  useEffect(() => {
    if (saved) queueMicrotask(load);
  }, [saved, load]);
  return { jobs, setJobs, load };
}

function Jobs({ openings, onExpired }: { openings: ReturnType<typeof useJobs>; onExpired: () => void }) {
  const { jobs, setJobs, load } = openings;
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    const res = await api<{ fields?: Record<string, string> }>(editing ? `/api/admin/jobs/${editing}` : "/api/admin/jobs", { method: editing ? "PATCH" : "POST", body: JSON.stringify(form) });
    setBusy(false);
    if (res.status === 401) return onExpired();
    if (res.status === 422) return setErrors(res.data.fields ?? {});
    if (!res.ok) return setMessage("The job could not be saved. Please try again.");
    setMessage(editing ? "Job updated." : "Job added. It is on the website now if it is marked open.");
    setForm(EMPTY);
    setEditing(null);
    load();
  };
  const edit = (j: Job) => {
    setEditing(j.id);
    setForm({ title: j.title, area: j.area, location: j.location, type: j.type, summary: j.summary, details: j.details, open: j.open });
    setErrors({});
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const toggle = async (j: Job) => {
    const res = await api(`/api/admin/jobs/${j.id}`, { method: "PATCH", body: JSON.stringify({ open: !j.open }) });
    if (res.status === 401) return onExpired();
    if (res.ok) setJobs((cur) => (cur ?? []).map((x) => (x.id === j.id ? { ...x, open: !j.open } : x)));
  };
  const remove = async (j: Job) => {
    if (!window.confirm(`Delete "${j.title}"? This cannot be undone. To keep it but hide it, close it instead.`)) return;
    const res = await api(`/api/admin/jobs/${j.id}`, { method: "DELETE" });
    if (res.status === 401) return onExpired();
    if (res.ok) setJobs((cur) => (cur ?? []).filter((x) => x.id !== j.id));
  };

  const field = (name: keyof typeof EMPTY, label: string, input: React.ReactNode) => (
    <div className="adm-field">
      <label className="adm-label" htmlFor={`job-${name}`}>
        {label}
      </label>
      {input}
      {errors[name] && (
        <p role="alert" className="adm-error">
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <section aria-label="Job openings" className="adm-jobs">
      <form onSubmit={save} className="adm-card">
        <h2 className="adm-h2">{editing ? "Edit opening" : "Add an opening"}</h2>
        <div className="adm-grid">
          {field("title", "Job title", <input id="job-title" value={form.title} onChange={(e) => set("title", e.target.value)} className="adm-input" maxLength={120} />)}
          {field(
            "type",
            "Type",
            <select id="job-type" value={form.type} onChange={(e) => set("type", e.target.value)} className="adm-input">
              {JOB_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          )}
          {field(
            "area",
            "Kind of work",
            <select id="job-area" value={form.area} onChange={(e) => set("area", e.target.value)} className="adm-input">
              {[...new Set([form.area, ...CAREER_AREAS])].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          )}
          {field("location", "Location", <input id="job-location" value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="City, or Remote" className="adm-input" maxLength={120} />)}
        </div>
        {field("summary", "Summary (one or two lines, shown in the list)", <textarea id="job-summary" rows={2} value={form.summary} onChange={(e) => set("summary", e.target.value)} className="adm-input" maxLength={300} />)}
        {field("details", "Full description (optional; leave a blank line between paragraphs)", <textarea id="job-details" rows={7} value={form.details} onChange={(e) => set("details", e.target.value)} className="adm-input" maxLength={4000} />)}
        <label className="adm-check">
          <input type="checkbox" checked={form.open} onChange={(e) => set("open", e.target.checked)} />
          <span>Open for applications (shown on the website)</span>
        </label>
        {message && (
          <p role="status" className="adm-ok">
            {message}
          </p>
        )}
        <div className="adm-actions">
          <button type="submit" disabled={busy} className="adm-btn">
            {busy ? "Saving..." : editing ? "Save changes" : "Add opening"}
          </button>
          {editing && (
            <button
              type="button"
              className="adm-btn adm-btn-quiet"
              onClick={() => {
                setEditing(null);
                setForm(EMPTY);
                setErrors({});
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div>
        {jobs === null && <p className="adm-empty">Loading...</p>}
        {jobs && jobs.length === 0 && <p className="adm-empty">No openings. The Careers page says no roles are listed until you add one.</p>}
        <ul className="adm-list">
          {(jobs ?? []).map((j) => (
            <li key={j.id} className="adm-item">
              <div className="adm-item-body">
                <p className="adm-who">
                  <strong>{j.title}</strong>
                </p>
                <p className="adm-note">{[j.area, j.location, j.type].filter(Boolean).join(" · ")}</p>
                <p className="adm-when">{j.open ? "Open, on the website" : "Closed, hidden"}</p>
                <div className="adm-actions">
                  <button type="button" className="adm-link" onClick={() => edit(j)}>
                    Edit
                  </button>
                  <button type="button" className="adm-link" onClick={() => toggle(j)}>
                    {j.open ? "Close" : "Reopen"}
                  </button>
                </div>
              </div>
              <Trash label={`Delete ${j.title}`} onClick={() => remove(j)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
