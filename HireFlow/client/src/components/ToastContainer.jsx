import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const ICONS = {
  success: { Icon: CheckCircle2, cls: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  error: { Icon: AlertCircle, cls: 'border-rose-200 bg-rose-50 text-rose-800' },
  info: { Icon: Info, cls: 'border-indigo-200 bg-indigo-50 text-indigo-800' },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex max-w-sm flex-col gap-2">
      {toasts.map((t) => {
        const { Icon, cls } = ICONS[t.type] || ICONS.info;
        return (
          <div
            key={t.id}
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm shadow-lg ${cls}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 font-medium leading-snug">{t.message}</p>
            <button onClick={() => removeToast(t.id)} className="opacity-70 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
