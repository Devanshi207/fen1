import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/** How the Next.js site is packed for Cloudflare Workers. The pages are built once, so they are served from the built files. */
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache });
