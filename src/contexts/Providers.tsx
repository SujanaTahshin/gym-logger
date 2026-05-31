'use client';

import React from 'react';
import { AuthContextProvider } from './AuthContext';
import { SettingsProvider } from './SettingsContext';
import { ThemeProvider } from './ThemeContext';
import { ToastProvider } from './ToastContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthContextProvider>
      <SettingsProvider>
        <ThemeProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </ThemeProvider>
      </SettingsProvider>
    </AuthContextProvider>
  );
}
