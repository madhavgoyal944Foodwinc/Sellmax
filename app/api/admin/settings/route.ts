import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';

const DEFAULTS: Record<string, string> = {
  supportPhone:   '+91 9999999999',
  supportEmail:   'support@growthmark.in',
  cashfreeLive:   'false',
  metaPixelId:    '',
  googleTagId:    '',
};

export async function GET() {
  try {
    await requireAdmin();
    const rows = await db.platformSetting.findMany();
    const settings: Record<string, string> = { ...DEFAULTS };
    for (const row of rows) settings[row.key] = row.value;
    return apiOk({ settings });
  } catch {
    return apiError('Unauthorized', 401);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json() as Record<string, string>;

    await db.$transaction(
      Object.entries(body).map(([key, value]) =>
        db.platformSetting.upsert({
          where:  { key },
          create: { key, value: String(value) },
          update: { value: String(value) },
        })
      )
    );

    return apiOk({ message: 'Settings saved' });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[admin/settings PATCH]', err);
    return apiError('Failed to save settings', 500);
  }
}
