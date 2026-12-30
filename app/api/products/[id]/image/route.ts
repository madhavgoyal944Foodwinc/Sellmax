import { NextRequest } from 'next/server';
import { getClientFromSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { apiError, apiOk } from '@/lib/utils';
import { uploadToCloudinary } from '@/lib/cloudinary';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { client } = await getClientFromSession();

    const product = await db.product.findUnique({ where: { id: params.id } });
    if (!product || product.clientId !== client.id) return apiError('Product not found', 404);

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file)                              return apiError('No file provided', 400);
    if (!file.type.startsWith('image/'))    return apiError('File must be an image', 400);
    if (file.size > 5 * 1024 * 1024)       return apiError('File must be under 5 MB', 400);

    const buffer = Buffer.from(await file.arrayBuffer());
    const { url } = await uploadToCloudinary(buffer, 'products', {
      public_id:      `product_${params.id}`,
      overwrite:      true,
      transformation: [{ width: 900, height: 900, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
    });

    await db.product.update({ where: { id: params.id }, data: { imageUrl: url } });

    return apiOk({ imageUrl: url });
  } catch (err: any) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error('[product/image]', err);
    return apiError('Upload failed', 500);
  }
}
