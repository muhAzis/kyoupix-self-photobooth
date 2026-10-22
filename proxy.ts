import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export default async function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();

  // Kiosk authentication
  if (url.pathname.startsWith('/kiosk')) {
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
  
  // Admin authentication
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const isAuthPage = url.pathname.startsWith('/login') || url.pathname.startsWith('/register');
  const isDashboardPage = url.pathname.startsWith('/dashboard');

  // Lempar ke dasbor jika sudah login tapi mencoba ke halaman login/register
  if (token && isAuthPage) {
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  // Lempar ke login jika belum login tapi mencoba akses dasbor
  if (!token && isDashboardPage) {
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/kiosk/:path*',
    '/login', 
    '/register', 
    '/dashboard/:path*'
  ],
};