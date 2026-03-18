import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_COOKIE = "repq1-user-id";
const PUBLIC_PATHS = ["/", "/auth/dev", "/api/auth/dev-login", "/api/auth/dev-user"];

function isPublicPath(pathname: string): boolean {
  if (pathname === "/" || pathname === "/auth/dev") return true;
  return false;
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const hasAuth = request.cookies.has(AUTH_COOKIE);
  if (!hasAuth && process.env.NODE_ENV === "development") {
    return NextResponse.redirect(new URL("/auth/dev", request.url));
  }

  return NextResponse.next();
}
