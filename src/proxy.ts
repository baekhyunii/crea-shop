import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const adminPaths = ["/secure-admin-panel"];
const accountPaths = ["/account"];
const publicAccountPaths = ["/account/login", "/account/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("__session")?.value;

  const isAdminPath = adminPaths.some((p) => pathname.startsWith(p));
  const isAccountPath = accountPaths.some((p) => pathname.startsWith(p));
  const isPublicAccountPath = publicAccountPaths.some((p) => pathname.startsWith(p));

  // Allow public account pages
  if (isAccountPath && isPublicAccountPath) {
    return NextResponse.next();
  }

  // Protect admin routes
  if (isAdminPath && !sessionCookie) {
    const loginUrl = new URL("/account/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Protect account routes
  if (isAccountPath && !sessionCookie) {
    const loginUrl = new URL("/account/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/secure-admin-panel/:path*",
    "/account/:path*",
  ],
};
