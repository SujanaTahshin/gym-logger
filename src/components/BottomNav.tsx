'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dumbbell, Activity, ClipboardList, BarChart2, Settings } from 'lucide-react';

export const NAV_ITEMS = [
  { href: '/', icon: Activity, label: 'Workout' },
  { href: '/templates', icon: ClipboardList, label: 'Templates' },
  { href: '/movements', icon: Dumbbell, label: 'Movements' },
  { href: '/history', icon: BarChart2, label: 'History' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export function BottomNav() {
  const pathname = usePathname();

  // Don't show nav on login page
  if (pathname === '/login') return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 mx-auto w-full max-w-lg">
      <div className="flex h-16 items-center justify-around border-t border-glass-border bg-glass-bg pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex h-full w-full flex-col items-center justify-center space-y-1 transition-all active:scale-90 ${
                isActive ? 'text-accent drop-shadow-[0_0_8px_rgba(59,130,246,0.5)] scale-105' : 'text-text-tertiary hover:text-accent/70'
              }`}
              style={{ transitionTimingFunction: 'var(--ease-spring)' }}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {item.label}
              </span>
              {isActive && (
                <div className="absolute bottom-1 h-1 w-1 rounded-full bg-accent" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
