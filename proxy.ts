import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";

const isDev = process.env.NODE_ENV === "development";

export function proxy(request: NextRequest) {
  // Early redirect only: the session itself is verified by requireUser().
  if (!request.cookies.has(SESSION_COOKIE) && request.nextUrl.pathname !== "/connexion") {
    return NextResponse.redirect(new URL("/connexion", request.url));
  }

  const nonce = btoa(crypto.randomUUID());
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static/|_next/image|manifest\\.webmanifest$|sw\\.js$|offline\\.html$|icon\\.svg$|icon-192\\.png$|icon-512\\.png$|apple-icon\\.png$).*)",
  ],
};
