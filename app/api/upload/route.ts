import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { apiOk, apiError } from '@/lib/utils';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();

    const form   = await req.formData();
    const file   = form.get('file') as File | null;
    const folder = (form.get('folder') as string) ?? 'uploads';

    if (!file) return apiError('No file provided', 400);

    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) return apiError('File too large (max 10 MB)', 400);

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4'];
    if (!allowed.includes(file.type)) return apiError('Unsupported file type', 400);

    const bytes  = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const clientFolder = `${session.user.id}/${folder}`;
    const result = await uploadToCloudinary(buffer, clientFolder, {
      resource_type: file.type.startsWith('video') ? 'video' : 'image',
    });

    return apiOk({ url: result.url, publicId: result.publicId, thumbnailUrl: result.thumbnailUrl });
  } catch (e: any) {
    return apiError(e.message ?? 'Upload failed', 500);
  }
}
