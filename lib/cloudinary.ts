import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure:     true,
});

export { cloudinary };

export async function uploadToCloudinary(
  file: Buffer | string,
  folder: string,
  options: Record<string, unknown> = {}
) {
  return new Promise<{ url: string; publicId: string; thumbnailUrl: string }>((resolve, reject) => {
    const uploadOptions = {
      folder: `growthmark/${folder}`,
      resource_type: 'auto' as const,
      ...options,
    };

    cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error || !result) return reject(error);
      resolve({
        url: result.secure_url,
        publicId: result.public_id,
        thumbnailUrl: cloudinary.url(result.public_id, {
          width: 400, height: 400, crop: 'fill', quality: 'auto',
        }),
      });
    }).end(typeof file === 'string' ? Buffer.from(file, 'base64') : file);
  });
}

export async function deleteFromCloudinary(publicId: string) {
  return cloudinary.uploader.destroy(publicId);
}

export function getTransformedUrl(publicId: string, options: Record<string, unknown>) {
  return cloudinary.url(publicId, options);
}
