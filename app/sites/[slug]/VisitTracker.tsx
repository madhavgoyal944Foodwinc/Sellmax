'use client';
import { useEffect } from 'react';

export default function VisitTracker({ slug }: { slug: string }) {
  useEffect(() => {
    fetch('/api/public/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
    }).catch(() => {});
  }, [slug]);
  return null;
}
