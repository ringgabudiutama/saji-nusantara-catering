import { NextResponse, type NextRequest } from "next/server";
import { COOKIE } from "@/lib/const";

/** Penjaga kasar di tepi: cek keberadaan cookie.
 *  Nilainya diverifikasi ulang di src/app/admin/layout.tsx. */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin") && pathname !== "/admin/masuk") {
    if (!req.cookies.get(COOKIE)) {
      return NextResponse.redirect(new URL("/admin/masuk", req.url));
    }
  }

  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
