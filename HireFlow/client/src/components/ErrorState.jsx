import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message = 'Failed to load data.', onRetry }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="rounded-full bg-rose-50 p-3 text-rose-600">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h4 className="mt-3 text-sm font-semibold text-slate-900">Unable to load data</h4>
      <p className="mt-1 max-w-md text-xs text-slate-500">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-4">
          <RefreshCw className="h-4 w-4" /> Retry
        </button>
      )}
    </div>
  );
}
