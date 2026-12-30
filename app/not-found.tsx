'use client';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-black text-slate-200 font-display mb-2">404</div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Page not found</h1>
        <p className="text-slate-500 mb-6">
          This page doesn't exist or the business website you're looking for isn't published yet.
        </p>
        <Link href="/" className="btn-primary px-6 py-2.5 rounded-xl text-sm font-semibold">
          Go to Homepage
        </Link>
      </div>
    </div>
  );
}
