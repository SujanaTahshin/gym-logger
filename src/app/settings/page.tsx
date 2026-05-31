'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import { getWorkouts } from '@/lib/firestore';
import { LogOut, Moon, Sun, Monitor, Download } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { settings, updateSetting } = useSettings();
  const { showToast } = useToast();
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (!user) return;
    setExporting(true);
    try {
      const workouts = await getWorkouts(user.uid);
      
      let csv = 'Date,Movement,Weight,Unit,Reps,Notes\n';
      workouts.forEach(w => {
        w.entries.forEach(e => {
          const notes = e.notes ? `"${e.notes.replace(/"/g, '""')}"` : '';
          csv += `${w.date},"${e.movementName}",${e.weight},${e.unit},${e.reps},${notes}\n`;
        });
      });

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gym-log-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      showToast('Export successful', 'success');
    } catch (e) {
      console.error(e);
      showToast('Export failed', 'undo'); // Just generic error
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="py-4 flex flex-col gap-6">
      <h2 className="text-xl font-bold text-text-primary px-2 mb-2">Settings</h2>

      {/* Profile */}
      <section className="card-depth bg-bg-secondary border border-border rounded-2xl p-5 shadow-card hover:shadow-card-hover flex flex-col gap-4">
        <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider">Profile</h3>
        <div className="flex items-center justify-between">
          <span className="font-medium text-text-primary">{user?.email}</span>
          <button 
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 bg-danger/10 text-danger font-bold rounded-xl active:scale-95 transition-all hover:bg-danger hover:text-white"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </section>

      {/* Appearance */}
      <section className="card-depth bg-bg-secondary border border-border rounded-2xl p-5 shadow-card hover:shadow-card-hover flex flex-col gap-4">
        <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider">Appearance</h3>
        <div className="grid grid-cols-3 gap-2 bg-bg-primary p-1 rounded-xl border border-border">
          {(['system', 'light', 'dark'] as const).map((t) => (
            <button
              key={t}
              onClick={() => updateSetting('theme', t)}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm transition-all ${
                settings.theme === t 
                  ? 'bg-accent text-white shadow-btn' 
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/50'
              }`}
            >
              {t === 'system' && <Monitor size={16} />}
              {t === 'light' && <Sun size={16} />}
              {t === 'dark' && <Moon size={16} />}
              <span className="capitalize">{t}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Weight Unit */}
      <section className="card-depth bg-bg-secondary border border-border rounded-2xl p-5 shadow-card hover:shadow-card-hover flex flex-col gap-4">
        <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider">Weight Unit</h3>
        <div className="grid grid-cols-2 gap-2 bg-bg-primary p-1 rounded-xl border border-border">
          {(['kg', 'lbs'] as const).map((u) => (
            <button
              key={u}
              onClick={() => updateSetting('unit', u)}
              className={`flex items-center justify-center py-2.5 rounded-lg font-bold transition-all ${
                settings.unit === u 
                  ? 'bg-accent text-white shadow-btn' 
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/50'
              }`}
            >
              {u.toUpperCase()}
            </button>
          ))}
        </div>
      </section>

      {/* Data */}
      <section className="card-depth bg-bg-secondary border border-border rounded-2xl p-5 shadow-card hover:shadow-card-hover flex flex-col gap-4">
        <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider">Data</h3>
        <button 
          onClick={handleExport}
          disabled={exporting}
          className="flex items-center justify-center gap-2 w-full py-3.5 bg-bg-primary border border-border text-text-primary font-bold rounded-xl active:scale-95 transition-all hover:bg-bg-tertiary disabled:opacity-70"
        >
          {exporting ? (
            <div className="w-5 h-5 border-2 border-text-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <Download size={18} />
          )}
          Export All Data as CSV
        </button>
      </section>

      {/* Footer */}
      <footer className="mt-8 mb-4 text-center text-xs font-medium text-text-tertiary">
        Gym Logger &bull; Built with Next.js & Firebase
      </footer>
    </div>
  );
}
