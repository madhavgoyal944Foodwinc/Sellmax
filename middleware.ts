import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';

export async function middleware(req: NextRequest) {
  const host     = req.headers.get('host') ?? '';
  const hostname = host.split(':')[0];
  const { pathname } = req.nextUrl;

  // ── 1. Client subdomain routing (production only) ───────────────────────
  const appDomain = process.env.NEXT_PUBLIC_PLATFORM_DOMAIN ?? 'growthmark.in';
  const isMainDomain =
    hostname.includes('localhost') ||
    hostname === appDomain ||
    hostname === `www.${appDomain}`;

  const isSubdomain =
    !isMainDomain &&
    hostname.endsWith(`.${appDomain}`);

  if (isSubdomain) {
    const slug = hostname.slice(0, -(appDomain.length + 1));
    const url  = req.nextUrl.clone();
    url.pathname = `/sites/${slug}${pathname === '/' ? '' : pathname}`;
    return NextResponse.rewrite(url);
  }

  // ── 1b. Custom domain routing ────────────────────────────────────────────
  if (!isMainDomain && !isSubdomain) {
    try {
      const appBase   = process.env.NEXTAUTH_URL ?? `https://${appDomain}`;
      const lookupUrl = `${appBase}/api/public/domain?domain=${encodeURIComponent(hostname)}`;
      const res = await fetch(lookupUrl, { next: { revalidate: 300 } } as any);
      if (res.ok) {
        const { slug } = await res.json();
        if (slug) {
          const url = req.nextUrl.clone();
          url.pathname = `/sites/${slug}${pathname === '/' ? '' : pathname}`;
          return NextResponse.rewrite(url);
        }
      }
    } catch {
      // Fall through to normal routing if lookup fails
    }
  }

  // ── 2. Protected paths require auth ─────────────────────────────────────
  const isProtected =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/onboarding');

  if (!isProtected) return NextResponse.next();

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token) {
    const url = new URL('/login', req.url);
    url.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(url);
  }

  if (
    pathname.startsWith('/admin') &&
    !['ADMIN', 'SUPER_ADMIN'].includes(token.role as string)
  ) {
    return NextResponse.redirect(new URL('/login?error=forbidden', req.url));
  }

  return NextResponse.next();
}

export const config = {
  // Run on all routes except static assets and API routes
  matcher: ['/((?!api|_next/static|_next/image|favicon\\.ico).*)'],
};
