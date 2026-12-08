import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const protectedPaths = ["/dashboard", "/field", "/portal"];
  const needsSession = protectedPaths.some((path) => request.nextUrl.pathname.startsWith(path));
  if (!needsSession) return NextResponse.next();

  if (!request.cookies.has("si_kpp_session")) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/field/:path*", "/portal/:path*"],
};
