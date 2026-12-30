'use client';

import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 3800);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 right-4 left-4 sm:left-auto sm:w-full sm:max-w-sm z-[100] animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div
        className={`flex items-start gap-3 rounded-xl px-4 py-3.5 shadow-xl border text-sm font-medium ${
          isError
            ? 'bg-red-50 border-red-200 text-red-900'
            : 'bg-gray-900 border-gray-800 text-white'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
        ) : (
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
        )}
        <p className="flex-1 leading-snug">{toast.text}</p>
        <button
          type="button"
          onClick={onClose}
          className="p-0.5 rounded-md opacity-70 hover:opacity-100 transition-opacity"
          aria-label="Tutup notifikasi"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
