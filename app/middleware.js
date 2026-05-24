import { NextResponse } from "next/server";
import { verifyToken } from "./lib/auth.js";

export function middleware(request) {
  const { pathname } = request.nextUrl;
  // Skip auth for auth endpoints (register, login, verify-email)
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // Public routes (no auth needed)
  const publicPages = ["/", "/login", "/register", "/api/auth"];
  if (publicPages.some((page) => pathname.startsWith(page))) {
    return NextResponse.next();
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const token = authHeader.slice(7);
  try {
    verifyToken(token);
    return NextResponse.next();
  } catch (err) {
    return new NextResponse("Invalid token", { status: 401 });
  }
}

export const config = {
  matcher: "/api/:path*",
};
