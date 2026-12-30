'use client';
import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[DashboardError]', error);
  }, [error]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={28} className="text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Something went wrong</h2>
        <p className="text-slate-500 text-sm mb-6">
          An error occurred while loading this page. This has been logged automatically.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={reset}
            className="btn-primary text-sm px-5 py-2.5"
          >
            Try again
          </button>
          <a href="/dashboard" className="btn-secondary text-sm px-5 py-2.5">
            Go to Overview
          </a>
        </div>
        {error.digest && (
          <p className="text-xs text-slate-400 mt-4 font-mono">Ref: {error.digest}</p>
        )}
      </div>
    </div>
  );
}
