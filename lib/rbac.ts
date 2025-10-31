import { NextRequest, NextResponse } from 'next/server';
import { verifyJWT } from './jwt';

export type UserRole = 'student' | 'lecturer' | 'admin';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends NextRequest {
  user: AuthenticatedUser;
}

// Role-based access control middleware
export async function withAuth(
  request: NextRequest,
  requiredRoles?: UserRole[]
): Promise<{ user: AuthenticatedUser } | NextResponse> {
  try {
    // Get token from Authorization header or cookies
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') ||
                  request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Verify JWT token
    const payload = await verifyJWT(token);

    if (requiredRoles && !requiredRoles.includes(payload.role as UserRole)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    return {
      user: {
        userId: payload.userId,
        email: payload.email,
        role: payload.role as UserRole,
      },
    };
  } catch (error) {
    console.error('Auth middleware error:', error);
    return NextResponse.json(
      { error: 'Invalid authentication token' },
      { status: 401 }
    );
  }
}

// Helper functions for route protection
export const requireAuth = () => withAuth;
export const requireLecturer = () => (request: NextRequest) =>
  withAuth(request, ['lecturer', 'admin']);
export const requireAdmin = () => (request: NextRequest) =>
  withAuth(request, ['admin']);

// Check if user has specific role
export function hasRole(user: AuthenticatedUser, role: UserRole): boolean {
  return user.role === role;
}

// Check if user has any of the specified roles
export function hasAnyRole(user: AuthenticatedUser, roles: UserRole[]): boolean {
  return roles.includes(user.role);
}

// Check if user is lecturer or admin (can manage courses, assignments, etc.)
export function canManageContent(user: AuthenticatedUser): boolean {
  return ['lecturer', 'admin'].includes(user.role);
}

// Check if user is admin (full system access)
export function isAdmin(user: AuthenticatedUser): boolean {
  return user.role === 'admin';
}