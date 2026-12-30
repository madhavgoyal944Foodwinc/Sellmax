import { NextRequest } from 'next/server';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { apiError, apiOk } from '@/lib/utils';

// POST  — upload 1-5 photos, returns URLs + saves to settings.brandPhotos
export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();

    const formData = await req.formData();
    const files = formData.getAll('photos') as File[];

    if (files.length === 0)   return apiError('No photos provided', 400);
    if (files.length > 5)     return apiError('Maximum 5 photos allowed', 400);

    for (const f of files) {
      if (!f.type.startsWith('image/'))   return apiError(`${f.name} is not an image`, 400);
      if (f.size > 8 * 1024 * 1024)      return apiError(`${f.name} must be under 8 MB`, 400);
    }

    // Upload all photos in parallel
    const uploads = await Promise.all(
      files.map(async (file, i) => {
        const buffer = Buffer.from(await file.arrayBuffer());
        const { url } = await uploadToCloudinary(buffer, 'brand-photos', {
          public_id:      `brand_${client.id}_${i}_${Date.now()}`,
          overwrite:      false,
          transformation: [{ width: 1200, quality: 'auto', fetch_format: 'auto' }],
        });
        return url;
      }),
    );

    // Merge with existing brand photos (keep old ones, append new)
    const website = await db.clientWebsite.findUnique({
      where:  { clientId: client.id },
      select: { settings: true },
    });
    const existing = (website?.settings as Record<string, any>) ?? {};
    const prevPhotos: string[] = existing.brandPhotos ?? [];
    const allPhotos = [...prevPhotos, ...uploads].slice(-5); // keep max 5

    await db.clientWebsite.upsert({
      where:  { clientId: client.id },
      update: { settings: { ...existing, brandPhotos: allPhotos } },
      create: {
        clientId:  client.id,
        subdomain: client.businessSlug,
        content:   {},
        settings:  { brandPhotos: allPhotos },
      },
    });

    return apiOk({ urls: uploads, allPhotos });

  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[brand-photos]', err);
    return apiError('Upload failed', 500);
  }
}

// DELETE — remove a single photo URL from settings.brandPhotos
export async function DELETE(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();
    const { url } = await req.json() as { url: string };

    const website = await db.clientWebsite.findUnique({
      where:  { clientId: client.id },
      select: { settings: true },
    });
    const existing = (website?.settings as Record<string, any>) ?? {};
    const updated  = ((existing.brandPhotos ?? []) as string[]).filter(u => u !== url);

    await db.clientWebsite.update({
      where: { clientId: client.id },
      data:  { settings: { ...existing, brandPhotos: updated } },
    });

    return apiOk({ allPhotos: updated });

  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Delete failed', 500);
  }
}
