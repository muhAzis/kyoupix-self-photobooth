import { NextRequest, NextResponse } from "next/server";

export default function proxy(req: NextRequest) {
  const boothId = req.cookies.get("booth_id")?.value;
  const { pathname } = req.nextUrl;
  const urlId = pathname.split('/').pop();

  // Jika buka root kiosk tapi sudah ada booth_id, lempar ke attract screen booth terkait
  // if (pathname === '/kiosk') {
  //   if (boothId) {
  //     return NextResponse.redirect(new URL(`/kiosk/${boothId}`, req.url));
  //   }
  // }

  // Jika coba akses booth tertentu padahal belum ada session/cookie
  // if (pathname.startsWith('/kiosk/')) {
  //   if (!boothId) {
  //     return NextResponse.redirect(new URL('/kiosk', req.url));
  //   }
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ['/kiosk/:path*'],
};