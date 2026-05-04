import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'yue-ma-dazi-secret-change-in-production'
);

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const pathname = request.nextUrl.pathname;

  // Verify JWT if token exists
  let user: { id: string; role: string } | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, SECRET);
      user = payload as { id: string; role: string };
    } catch {
      // Token invalid — will be treated as not logged in
    }
  }

  const publicPaths = ['/login', '/terms', '/privacy'];
  const isPublic = publicPaths.some(p => pathname.startsWith(p));

  if (!user && !isPublic) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (user && pathname === '/login') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|api|favicon.ico|.*\\.svg).*)'],
};
