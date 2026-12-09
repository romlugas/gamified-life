import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "./server/auth/constants";
import { isSecureRequest, sessionCookieOptions } from "./server/auth/cookie";

/**
 * Cheap pre-check, not the security boundary (ADR 0001 D5): a request without a session cookie is
 * sent to /login (or gets a 401 on /api). The real check is `requireSession()` in the (app)
 * layout, in pages and in every server action. The proxy also pushes the cookie's expiry back, so
 * the cookie lives as long as the sliding server-side session.
 */

const PUBLIC_PAGES = new Set(["/login", "/setup"]);

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (!token && !PUBLIC_PAGES.has(pathname)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    // Built from nextUrl (the Host header the browser used), not from the container's own address.
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = "";
    return NextResponse.redirect(login);
  }

  const response = NextResponse.next();
  // GET only: a POST is a server action (login, logout...) that sets or deletes the cookie itself.
  if (token && request.method === "GET") {
    const secure = isSecureRequest(request.headers, request.url);
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(secure));
  }
  return response;
}

export const config = {
  // Everything except Next internals, the health check and static files.
  matcher: [
    "/((?!_next/static|_next/image|api/health|models/|decoders/|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
