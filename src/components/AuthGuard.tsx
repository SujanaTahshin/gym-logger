'use client';

import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user && pathname !== '/login') {
      router.replace('/login');
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-bg-primary">
        <div className="skeleton h-32 w-32 rounded-full" />
      </div>
    );
  }

  // If not loading, and no user, and not on login page, we are redirecting
  if (!user && pathname !== '/login') {
    return null;
  }

  return <>{children}</>;
}
