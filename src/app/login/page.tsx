'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Dumbbell } from 'lucide-react';

export default function LoginPage() {
  const { user, signInWithGoogle, loading } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (user && !loading) {
      router.replace('/');
    }
  }, [user, loading, router]);

  const handleSignIn = async () => {
    try {
      setIsSigningIn(true);
      setError(null);
      await signInWithGoogle();
      // On success, useEffect will redirect
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to sign in. Please try again.');
      setIsSigningIn(false);
    }
  };

  if (loading || user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-bg-primary">
        <div className="skeleton h-16 w-16 rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg-primary p-4">
      <div className="card-depth w-full max-w-sm rounded-3xl border border-border bg-bg-secondary p-8 text-center shadow-card hover:shadow-card-hover">
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-text-on-accent shadow-btn">
            <Dumbbell size={32} />
          </div>
        </div>
        
        <h1 className="mb-2 text-3xl font-bold tracking-tight text-text-primary">Gym Logger</h1>
        <p className="mb-8 text-text-secondary">Log your workouts with minimal taps.</p>

        {error && (
          <div className="mb-6 rounded-xl bg-danger/10 p-4 text-sm text-danger">
            <div className="flex items-center justify-between">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="ml-2 font-bold">×</button>
            </div>
          </div>
        )}

        <button
          onClick={handleSignIn}
          disabled={isSigningIn}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-text-primary px-4 py-3.5 font-semibold text-bg-primary transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-70"
          style={{ transitionTimingFunction: 'var(--ease-spring)' }}
        >
          {isSigningIn ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-bg-primary border-t-transparent" />
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
          )}
          Sign in with Google
        </button>
      </div>
    </div>
  );
}
