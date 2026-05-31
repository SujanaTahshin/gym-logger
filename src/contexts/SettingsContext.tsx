'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Settings, getSettings, updateSettings as updateFirestoreSettings } from '@/lib/firestore';
import { useAuth } from './AuthContext';

interface SettingsContextType {
  settings: Settings;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => Promise<void>;
  loading: boolean;
}

const defaultSettings: Settings = {
  unit: 'kg',
  theme: 'system',
};

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  updateSetting: async () => {},
  loading: true,
});

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadSettings() {
      if (user) {
        setLoading(true);
        try {
          const loadedSettings = await getSettings(user.uid);
          if (isMounted) {
            setSettings(loadedSettings);
          }
        } catch (error) {
          console.error('Failed to load settings:', error);
        }
      } else {
        if (isMounted) {
          setSettings(defaultSettings);
        }
      }
      if (isMounted) setLoading(false);
    }

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const updateSetting = async <K extends keyof Settings>(key: K, value: Settings[K]) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings); // Optimistic UI update
    
    if (user) {
      try {
        await updateFirestoreSettings(user.uid, { [key]: value });
      } catch (error) {
        console.error('Failed to save settings:', error);
        // Revert on failure (optional, skipping for minimal implementation)
      }
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};
