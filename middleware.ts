import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/schedule/:path*",
    "/patients/:path*",
    "/appointments/:path*",
    // ❌ Don't include /settings itself, it's handled above
  ],
};
