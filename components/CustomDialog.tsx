'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, CheckCircle, Info, X, HelpCircle } from 'lucide-react';

interface CustomDialogProps {
  isOpen: boolean;
  type: 'success' | 'warning' | 'info' | 'error' | 'confirm';
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export default function CustomDialog({
  isOpen,
  type,
  title,
  message,
  confirmLabel = 'Ya, Setuju',
  cancelLabel = 'Batal',
  onConfirm,
  onClose,
}: CustomDialogProps) {
  if (!isOpen) return null;

  const icons = {
    success: <CheckCircle className="w-12 h-12 text-emerald-500" />,
    warning: <AlertTriangle className="w-12 h-12 text-amber-500" />,
    error: <X className="w-12 h-12 text-rose-500 border-2 border-rose-500 rounded-full p-1" />,
    info: <Info className="w-12 h-12 text-blue-500" />,
    confirm: <HelpCircle className="w-12 h-12 text-yellow-500" />,
  };

  const colors = {
    success: 'border-emerald-500/30 bg-emerald-50/50',
    warning: 'border-amber-500/30 bg-amber-50/50',
    error: 'border-rose-500/30 bg-rose-50/50',
    info: 'border-blue-500/30 bg-blue-50/50',
    confirm: 'border-yellow-500/30 bg-yellow-50/50',
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
          onClick={type === 'confirm' ? undefined : onClose}
        />

        {/* Dialog Content */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          className={`relative w-full max-w-md overflow-hidden rounded-xl border border-solid bg-white p-6 shadow-2xl ${colors[type]}`}
        >
          {/* Header Icon */}
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="p-2 rounded-full bg-white shadow-xs">
              {icons[type]}
            </div>
            
            <h3 className="text-xl font-bold text-slate-800 leading-tight">
              {title}
            </h3>
            
            <p className="text-slate-600 text-sm leading-relaxed max-w-sm whitespace-pre-line">
              {message}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex items-center justify-center gap-3">
            {type === 'confirm' ? (
              <>
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
                >
                  {cancelLabel}
                </button>
                <button
                  onClick={() => {
                    onConfirm();
                    onClose();
                  }}
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer transition-colors shadow-xs"
                >
                  {confirmLabel}
                </button>
              </>
            ) : (
              <button
                onClick={onClose}
                className="px-6 py-2 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer transition-colors shadow-xs"
              >
                Tutup
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
