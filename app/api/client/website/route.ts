import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getClientFromSession, getSession } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';
import { z } from 'zod';

export async function GET() {
  try {
    const { client } = await getClientFromSession();
    const website = await db.clientWebsite.findUnique({ where: { clientId: client.id } });
    return apiOk({ website });
  } catch {
    return apiError('Unauthorized', 401);
  }
}

const UpdateSchema = z.object({
  customDomain:         z.string().optional(),
  content:              z.any().optional(),
  status:               z.string().optional(),
  metaTitle:            z.string().max(70).optional().nullable(),
  metaDescription:      z.string().max(200).optional().nullable(),
  settings:             z.record(z.any()).optional(),
  language:             z.enum(['en','hi','ta','te','mr','gu']).optional(),
  bookingPaymentMode:   z.enum(['NONE','ADVANCE','FULL']).optional(),
  bookingAdvanceAmount: z.number().int().min(0).optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const rawBody = await req.json();
    const { _clientId, ...rest } = rawBody;

    let clientId: string;
    if (_clientId) {
      const session = await getSession();
      const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(session?.user?.role as string);
      if (!isAdmin) return apiError('Unauthorized', 401);
      clientId = _clientId;
    } else {
      const { client } = await getClientFromSession();
      clientId = client.id;
    }

    const data = UpdateSchema.parse(rest);

    // Deep-merge settings so updating one key doesn't wipe other keys
    // bookingPaymentMode / bookingAdvanceAmount are stored inside settings JSON
    const hasSettingsUpdate = data.settings || data.bookingPaymentMode !== undefined || data.bookingAdvanceAmount !== undefined;
    let mergedSettings: Record<string, any> | undefined;
    if (hasSettingsUpdate) {
      const existing = await db.clientWebsite.findUnique({
        where: { clientId },
        select: { settings: true },
      });
      const prevSettings = (existing?.settings as Record<string, any>) ?? {};
      mergedSettings = {
        ...prevSettings,
        ...(data.settings ?? {}),
        ...(data.bookingPaymentMode   !== undefined && { bookingPaymentMode:   data.bookingPaymentMode }),
        ...(data.bookingAdvanceAmount !== undefined && { bookingAdvanceAmount: data.bookingAdvanceAmount }),
      };
    }

    const clientRecord = await db.client.findUnique({ where: { id: clientId }, select: { businessSlug: true } });

    const website = await db.clientWebsite.upsert({
      where: { clientId },
      update: {
        ...(data.customDomain    !== undefined && { customDomain:    data.customDomain }),
        ...(data.content         !== undefined && { content:         data.content }),
        ...(data.metaTitle       !== undefined && { metaTitle:       data.metaTitle }),
        ...(data.metaDescription !== undefined && { metaDescription: data.metaDescription }),
        ...(mergedSettings       !== undefined && { settings:        mergedSettings }),
        ...(data.language        !== undefined && { language:        data.language }),
      },
      create: {
        clientId,
        subdomain:       clientRecord?.businessSlug ?? clientId,
        content:         data.content ?? {},
        metaTitle:       data.metaTitle,
        metaDescription: data.metaDescription,
        settings:        mergedSettings ?? {},
      },
    });
    return apiOk({ website });
  } catch (e: any) {
    return apiError(e.message, 400);
  }
}
