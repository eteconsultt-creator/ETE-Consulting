import { NextResponse, type NextRequest } from 'next/server';
import { isLocale } from '@/lib/locales';

export function proxy(request: NextRequest) {
  const locale = request.nextUrl.pathname.split('/')[1];
  if (isLocale(locale) && request.nextUrl.searchParams.get('language') === 'set') {
    const url = request.nextUrl.clone();
    url.searchParams.delete('language');
    const response = NextResponse.redirect(url);
    response.headers.set('Cache-Control', 'private, no-store');
    response.cookies.set('NEXT_LOCALE', locale, { path: '/', httpOnly: true, sameSite: 'lax',
      secure: process.env.COMMERCIAL_MODE === '1' || request.nextUrl.protocol === 'https:', maxAge: 60 * 60 * 24 * 365 });
    return response;
  }
  if (process.env.COMMERCIAL_MODE !== '1') return NextResponse.next();
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const policy = [
    "default-src 'self'", "script-src 'self' 'nonce-" + nonce + "' 'strict-dynamic'",
    "style-src 'self' 'nonce-" + nonce + "'", "style-src-attr 'unsafe-inline'",
    "img-src 'self' data:", "font-src 'self'", "connect-src 'self'",
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
  ].join('; ');
  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);
  headers.set('Content-Security-Policy', policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('Content-Security-Policy', policy);
  return response;
}
export const config = { matcher: ['/((?!api/|_next/|images/|.*\\.[a-zA-Z0-9]+$).*)'] };
