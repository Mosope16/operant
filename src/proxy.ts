import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Public routes that don't require authentication
  const isPublicRoute = [
    "/",
    "/signin",
    "/sign-up",
    "/accept-invite",
    "/about",
    "/features",
    "/pricing",
  ].includes(pathname);
  
  // Static assets and API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get("operant_session");

  // If trying to access a protected route without a session
  if (!sessionCookie && !isPublicRoute) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }

  // If trying to access auth pages while already logged in
  if (sessionCookie && (pathname === "/signin" || pathname === "/sign-up")) {
    return NextResponse.redirect(new URL("/dashboard", request.url)); // Dashboard route handles orgId routing
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
