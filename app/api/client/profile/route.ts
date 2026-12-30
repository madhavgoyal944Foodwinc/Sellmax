import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientFromSession, getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

const updateSchema = z.object({
  businessName:   z.string().min(2).max(100).optional(),
  phone:          z.string().optional(),
  whatsappNumber: z.string().optional(),
  address:        z.string().optional(),
  city:           z.string().optional(),
  state:          z.string().optional(),
  pincode:        z.string().optional(),
  gstNumber:      z.string().optional(),
  description:    z.string().optional(),
  tagline:        z.string().optional(),
  targetAudience: z.string().optional(),
  usp:            z.string().optional(),
  marketingGoals: z.string().optional(),
  competitors:    z.string().optional(),
  brandColors:    z.record(z.string()).optional(),
  logoUrl:        z.string().url().optional().nullable(),
  googleMapsUrl:  z.string().url().optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const full = await db.client.findUnique({
      where: { id: client.id },
      include: { website: true, subscription: true, products: { orderBy: { sortOrder: 'asc' } } },
    });
    return apiOk({ client: full });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Failed', 500);
  }
}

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

    const data = updateSchema.parse(rest);
    const updated = await db.client.update({ where: { id: clientId }, data });
    return apiOk({ client: updated });
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message, 400);
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Update failed', 500);
  }
}
