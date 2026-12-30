import { NextRequest } from 'next/server';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { apiError, apiOk } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const { client } = await getClientFromSession();

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) return apiError('No file provided', 400);
    if (!file.type.startsWith('image/')) return apiError('File must be an image', 400);
    if (file.size > 5 * 1024 * 1024) return apiError('File must be under 5 MB', 400);

    const buffer = Buffer.from(await file.arrayBuffer());
    const { url } = await uploadToCloudinary(buffer, 'logos', {
      public_id: `logo_${client.id}`,
      overwrite: true,
      transformation: [{ width: 400, height: 400, crop: 'limit', quality: 'auto' }],
    });

    await db.client.update({ where: { id: client.id }, data: { logoUrl: url } });
    return apiOk({ logoUrl: url });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    if (err.message === 'Client not found') return apiError('Client not found', 404);
    console.error('[logo upload]', err);
    return apiError('Upload failed', 500);
  }
}
