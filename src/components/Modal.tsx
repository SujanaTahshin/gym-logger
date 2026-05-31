'use client';

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-primary/80 px-4 backdrop-blur-sm transition-opacity">
      <div 
        className="card-depth w-full max-w-sm animate-modal-in rounded-3xl border border-border bg-bg-secondary p-6 shadow-card-lg"
      >
        <h3 className="mb-4 text-xl font-bold text-text-primary">{title}</h3>
        {children}
      </div>
    </div>,
    document.body
  );
}
