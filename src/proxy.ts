import { NextResponse, type NextRequest } from "next/server";

/** A developer's own computer, where the admin always works */
const LOCAL = ["localhost", "127.0.0.1"];

/**
 * 1. The admin's own address, as on the Kyozon website. With ADMIN_HOST set (for example admin.example.com, added as a domain of
 *    the site and in Cloudflare's DNS), the admin and its API work only there (and on a developer's computer): on every other
 *    address they are "not found", and the admin address opens straight on the admin. Without ADMIN_HOST, /admin works anywhere.
 * 2. A resized picture (next/image) opened on its own goes to Home. The redirects in next.config.ts do this for the files in
 *    public/, but they do not reach /_next/image, so it is done here.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/_next/image")) {
    if (request.headers.get("sec-fetch-dest") === "document") return NextResponse.redirect(new URL("/", request.url));
    const response = NextResponse.next();
    response.headers.append("Vary", "Sec-Fetch-Dest");
    return response;
  }

  const adminHost = process.env.ADMIN_HOST?.trim().toLowerCase();
  if (!adminHost) return NextResponse.next();
  const host = (request.headers.get("host") ?? request.nextUrl.host).split(":")[0].toLowerCase();
  const root = pathname === "/";
  if (root && host !== adminHost) return NextResponse.next();
  if (host !== adminHost && !LOCAL.includes(host)) return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const response = root ? NextResponse.rewrite(new URL("/admin", request.url)) : NextResponse.next();
  // the admin address is not for search engines
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = { matcher: ["/_next/image", "/", "/admin/:path*", "/api/admin/:path*"] };
