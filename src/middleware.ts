import { NextResponse, type NextRequest } from "next/server";

// Light gate: real role checks happen in server layouts.
export function middleware(req: NextRequest) {
  const hasSession = req.cookies.has("lumora_session");
  const { pathname } = req.nextUrl;
  if (!hasSession && (pathname.startsWith("/dashboard") || pathname.startsWith("/admin"))) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/admin/:path*"] };
