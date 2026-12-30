import { NextRequest } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const status   = searchParams.get('status') ?? '';
    const clientId = searchParams.get('clientId') ?? '';
    const page     = parseInt(searchParams.get('page') ?? '1', 10);
    const take     = 48;

    const where: any = {};
    if (status)   where.status   = status;
    if (clientId) where.clientId = clientId;

    const creatives = await db.creative.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * take,
      take,
      include: { client: { select: { businessName: true, businessSlug: true } } },
    });

    return apiOk({ creatives });
  } catch {
    return apiError('Unauthorized', 401);
  }
}

const CreateSchema = z.object({
  clientId:     z.string().min(1),
  title:        z.string().min(1).max(200),
  type:         z.string(),
  platform:     z.array(z.string()).default(['instagram', 'facebook']),
  fileUrl:      z.string().url().optional(),
  thumbnailUrl: z.string().url().optional(),
  cloudinaryId: z.string().optional(),
  format:       z.string().optional(),
  festivalName: z.string().optional(),
  scheduledFor: z.string().optional(),
  isAiGenerated: z.boolean().default(false),
  aiPrompt:     z.string().optional(),
});

const PatchSchema = z.object({
  id:           z.string().min(1),
  fileUrl:      z.string().url().optional(),
  thumbnailUrl: z.string().url().optional(),
  cloudinaryId: z.string().optional(),
  status:       z.string().optional(),
  title:        z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const data = PatchSchema.parse(body);

    const creative = await db.creative.update({
      where: { id: data.id },
      data: {
        ...(data.fileUrl      !== undefined && { fileUrl:      data.fileUrl }),
        ...(data.thumbnailUrl !== undefined && { thumbnailUrl: data.thumbnailUrl }),
        ...(data.cloudinaryId !== undefined && { cloudinaryId: data.cloudinaryId }),
        ...(data.status       !== undefined && { status:       data.status as any }),
        ...(data.title        !== undefined && { title:        data.title }),
      },
      include: { client: { select: { businessName: true } } },
    });

    return apiOk({ creative });
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message ?? 'Invalid input', 400);
    return apiError(err.message ?? 'Failed to update creative', 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const data = CreateSchema.parse(body);

    const now = new Date();
    const creative = await db.creative.create({
      data: {
        clientId:     data.clientId,
        title:        data.title,
        type:         data.type as any,
        platform:     data.platform,
        fileUrl:      data.fileUrl ?? null,
        thumbnailUrl: data.thumbnailUrl ?? null,
        cloudinaryId: data.cloudinaryId ?? null,
        format:       data.format ?? null,
        status:       'PENDING_APPROVAL',
        festivalName: data.festivalName ?? null,
        scheduledFor: data.scheduledFor ? new Date(data.scheduledFor) : null,
        month:        now.getMonth() + 1,
        year:         now.getFullYear(),
        isAiGenerated: data.isAiGenerated,
        aiPrompt:     data.aiPrompt ?? null,
      },
      include: { client: { select: { businessName: true } } },
    });

    return apiOk({ creative }, 201);
  } catch (err: any) {
    if (err.name === 'ZodError') return apiError(err.errors[0]?.message ?? 'Invalid input', 400);
    console.error('[admin/creatives POST]', err);
    return apiError(err.message ?? 'Failed to create creative', 500);
  }
}
