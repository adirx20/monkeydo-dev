import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { hasSupabaseEnv } from '@/lib/supabase/env';

const PROTECTED_PREFIXES = ['/dashboard', '/actions', '/history', '/billing', '/settings'];
const AUTH_PAGES = ['/login', '/signup'];

const isProtectedPath = (pathname: string): boolean => {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
};

const isAuthPage = (pathname: string): boolean => {
  return AUTH_PAGES.includes(pathname);
};

export const middleware = async (request: NextRequest) => {
  if (!hasSupabaseEnv()) {
    return NextResponse.next();
  }

  const { response, user } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (isProtectedPath(pathname) && !user) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    if (pathname !== '/dashboard') {
      url.searchParams.set('redirect', pathname);
    }
    return NextResponse.redirect(url);
  }

  if (isAuthPage(pathname) && user) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return response;
};

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|favicon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
