'use client';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[GlobalError]', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">⚠️</div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Something went wrong</h1>
        <p className="text-slate-500 mb-6">
          An unexpected error occurred. Please try again, or contact support if this keeps happening.
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={reset}
            className="btn-primary px-6 py-2.5 rounded-xl text-sm font-semibold">
            Try again
          </button>
          <a href="/" className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors">
            Go home
          </a>
        </div>
        {error.digest && (
          <p className="text-xs text-slate-400 mt-4 font-mono">Error ID: {error.digest}</p>
        )}
      </div>
    </div>
  );
}
