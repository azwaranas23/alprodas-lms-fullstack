"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserRole, AuthenticatedUser } from '@/lib/rbac';

export function useAuth() {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // Get token from cookies or localStorage
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      if (!token) {
        setIsLoading(false);
        return;
      }

      // Verify token with server
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await fetch('/api/auth/sign-out', { method: 'POST' });
      setUser(null);
      router.push('/sign-in');
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    signOut,
    checkAuth,
  };
}

export function useRequireAuth() {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      router.push('/sign-in');
    }
  }, [auth.isLoading, auth.isAuthenticated, router]);

  return auth;
}

export function useRequireRole(requiredRoles: UserRole[]) {
  const auth = useRequireAuth();
  const router = useRouter();

  useEffect(() => {
    if (auth.user && !requiredRoles.includes(auth.user.role)) {
      router.push('/dashboard'); // or unauthorized page
    }
  }, [auth.user, requiredRoles, router]);

  return auth;
}

export function useRequireLecturer() {
  return useRequireRole(['lecturer', 'admin']);
}

export function useRequireAdmin() {
  return useRequireRole(['admin']);
}