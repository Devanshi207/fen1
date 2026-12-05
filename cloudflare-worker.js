// The entry point Cloudflare runs. It is the built site (.open-next/worker.js, made by "npm run cf:build"), with one addition:
// a resized picture (next/image) opened on its own goes to Home, like every other picture on the site. The built site resizes
// pictures before its own rules run, so this has to be done here.
import site from "./.open-next/worker.js";

const worker = {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/_next/image") && request.headers.get("sec-fetch-dest") === "document") {
      return Response.redirect(new URL("/", url).toString(), 307);
    }
    return site.fetch(request, env, ctx);
  },
};

export default worker;
