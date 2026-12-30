import { NextRequest } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';

export const runtime = 'nodejs';

const MAX_MB = 50;

function isCloudinaryConfigured() {
  const name = process.env.CLOUDINARY_CLOUD_NAME;
  const key  = process.env.CLOUDINARY_API_KEY;
  return name && key && name !== 'your_cloud_name' && key !== 'xxxxxxxxxxxx';
}

async function saveLocally(buffer: Buffer, filename: string, clientId: string): Promise<string> {
  const ext = path.extname(filename).toLowerCase() || '.mp4';
  const saveName = `hero_${Date.now()}${ext}`;
  const dir = path.join(process.cwd(), 'public', 'uploads', 'hero-video', clientId);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, saveName), buffer);
  return `/uploads/hero-video/${clientId}/${saveName}`;
}

export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();

    const form = await req.formData();
    const file = form.get('file') as File | null;

    if (!file) return apiError('No file provided', 400);
    if (file.size > MAX_MB * 1024 * 1024) return apiError(`File too large (max ${MAX_MB}MB)`, 400);

    const allowedMime = ['video/mp4', 'video/webm', 'video/quicktime', 'image/gif'];
    const allowedExt  = /\.(mp4|webm|mov|gif)$/i;
    const typeOk = file.type === ''
      ? allowedExt.test(file.name)
      : allowedMime.includes(file.type) || file.type.startsWith('video/');
    if (!typeOk) return apiError('Only MP4, WebM, MOV, or GIF files allowed', 400);

    const buffer = Buffer.from(await file.arrayBuffer());

    let url: string;
    if (isCloudinaryConfigured()) {
      const { uploadToCloudinary } = await import('@/lib/cloudinary');
      const result = await uploadToCloudinary(buffer, `hero-video/${client.id}`, { resource_type: 'auto' });
      url = result.url;
    } else if (process.env.NODE_ENV === 'production') {
      return apiError('File storage not configured. Set CLOUDINARY credentials.', 500);
    } else {
      url = await saveLocally(buffer, file.name, client.id);
    }

    // Save URL into ClientWebsite.settings
    const website = await db.clientWebsite.findUnique({
      where: { clientId: client.id },
      select: { settings: true },
    });
    const prev = (website?.settings as Record<string, any>) ?? {};
    await db.clientWebsite.update({
      where: { clientId: client.id },
      data: { settings: { ...prev, heroVideoUrl: url } },
    });

    return apiOk({ url });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[hero-video upload]', err);
    return apiError(err.message ?? 'Upload failed', 500);
  }
}
