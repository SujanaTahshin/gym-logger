'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'undo';
  onUndo?: () => void;
}

interface ToastContextType {
  showToast: (message: string, type?: 'success' | 'undo', onUndo?: () => void) => void;
}

const ToastContext = createContext<ToastContextType>({ showToast: () => {} });

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'undo' = 'success', onUndo?: () => void) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type, onUndo }]);

    // Auto dismiss after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  const handleUndo = (toast: Toast) => {
    if (toast.onUndo) {
      toast.onUndo();
    }
    setToasts(prev => prev.filter(t => t.id !== toast.id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed bottom-24 left-0 right-0 z-50 mx-auto flex w-full max-w-sm flex-col items-center gap-2 px-4 pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className="flex w-full items-center justify-between rounded-xl bg-bg-secondary px-4 py-3 shadow-card-lg border border-border animate-slide-up pointer-events-auto"
          >
            <div className="flex items-center gap-3">
              {toast.type === 'success' ? (
                <CheckCircle2 className="text-success" size={20} />
              ) : (
                <div className="h-2 w-2 rounded-full bg-accent" />
              )}
              <span className="font-medium text-text-primary">{toast.message}</span>
            </div>
            
            {toast.type === 'undo' && (
              <button
                onClick={() => handleUndo(toast)}
                className="flex items-center gap-1.5 rounded-lg bg-bg-tertiary px-3 py-1.5 text-sm font-bold text-text-primary transition-transform active:scale-95 hover:bg-bg-accent hover:text-accent"
              >
                <RotateCcw size={14} />
                Undo
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
