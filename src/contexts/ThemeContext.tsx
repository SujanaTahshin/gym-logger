'use client';

import React, { createContext, useContext, useEffect } from 'react';
import { useSettings } from './SettingsContext';

const ThemeContext = createContext({});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const { settings } = useSettings();

  useEffect(() => {
    const root = window.document.documentElement;
    const isDarkSystem = window.matchMedia('(prefers-color-scheme: dark)').matches;

    const applyTheme = (theme: 'system' | 'light' | 'dark') => {
      if (theme === 'dark' || (theme === 'system' && isDarkSystem)) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    applyTheme(settings.theme);

    // Save to localStorage to avoid flash on next load before SettingsContext hydrates
    localStorage.setItem('theme', settings.theme);

    if (settings.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        if (e.matches) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      };
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [settings.theme]);

  // Initial load from localStorage logic is usually in a script tag in layout.tsx,
  // but we can put it here as a best effort fallback for client-side navigation.

  return <ThemeContext.Provider value={{}}>{children}</ThemeContext.Provider>;
};

// Add this function to be used in layout.tsx to prevent flash of unstyled content
export const ThemeInitScript = () => {
  const script = `
    try {
      const theme = localStorage.getItem('theme') || 'system';
      const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      if (isDark) document.documentElement.classList.add('dark');
    } catch (e) {}
  `;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
};
