import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJWT } from './lib/jwt';

// Paths that don't require authentication
const publicPaths = [
  '/',
  '/sign-in',
  '/sign-up',
  '/api/auth',
  '/api/health',
];

// Paths that require specific roles
const roleBasedPaths = {
  lecturer: [
    '/dashboard/lecturer',
    '/dashboard/courses/create',
    '/dashboard/assignments/create',
    '/api/courses',
    '/api/assignments',
  ],
  admin: [
    '/dashboard/admin',
    '/api/admin',
  ],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for static files and public paths
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') ||
    publicPaths.some(path => pathname.startsWith(path))
  ) {
    return NextResponse.next();
  }

  // Get token from cookies or Authorization header
  const token = request.cookies.get('auth-token')?.value ||
                request.headers.get('authorization')?.replace('Bearer ', '');

  // If no token, redirect to sign-in
  if (!token) {
    const signInUrl = new URL('/sign-in', request.url);
    signInUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(signInUrl);
  }

  try {
    // Verify JWT token
    const payload = await verifyJWT(token);

    // Check role-based access
    const userRole = payload.role;

    // Check lecturer routes
    if (
      roleBasedPaths.lecturer.some(path => pathname.startsWith(path)) &&
      !['lecturer', 'admin'].includes(userRole)
    ) {
      return NextResponse.json(
        { error: 'Access denied. Lecturer role required.' },
        { status: 403 }
      );
    }

    // Check admin routes
    if (
      roleBasedPaths.admin.some(path => pathname.startsWith(path)) &&
      userRole !== 'admin'
    ) {
      return NextResponse.json(
        { error: 'Access denied. Admin role required.' },
        { status: 403 }
      );
    }

    // Add user info to request headers for downstream usage
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', payload.userId);
    requestHeaders.set('x-user-email', payload.email);
    requestHeaders.set('x-user-role', userRole);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    console.error('Middleware auth error:', error);

    // Invalid token - redirect to sign-in
    const signInUrl = new URL('/sign-in', request.url);
    signInUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(signInUrl);
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};