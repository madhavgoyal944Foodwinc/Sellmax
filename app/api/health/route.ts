import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

const startTime = Date.now();

export async function GET() {
  const checks: Record<string, string> = {};

  // Database ping
  try {
    await db.$queryRaw`SELECT 1`;
    checks.database = 'ok';
  } catch (e: any) {
    checks.database = `error: ${e.message}`;
  }

  const allOk = Object.values(checks).every(v => v === 'ok');

  return NextResponse.json(
    {
      status:    allOk ? 'ok' : 'degraded',
      version:   process.env.NEXT_PUBLIC_APP_VERSION ?? '1.0.0',
      uptime:    Math.floor((Date.now() - startTime) / 1000),
      timestamp: new Date().toISOString(),
      checks,
    },
    { status: allOk ? 200 : 503 },
  );
}
