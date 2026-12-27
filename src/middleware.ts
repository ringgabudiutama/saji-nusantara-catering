import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, COOKIE_COBA } from "@/lib/const";

// Saringan awal saja. Kunci yang sebenarnya diperiksa lagi di tiap halaman lewat wajibMasuk().
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname !== "/admin/masuk" && !req.cookies.has(COOKIE) && !req.cookies.has(COOKIE_COBA)) {
    return NextResponse.redirect(new URL("/admin/masuk", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
