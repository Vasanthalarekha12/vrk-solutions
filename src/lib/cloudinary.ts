export const CLOUDINARY_CLOUD_NAME = 'gunezhyh';

/**
 * Helper to optimize Cloudinary or local studio URLs, plus upload handler when an unsigned preset exists.
 */
export function getCloudinaryUrl(publicIdOrUrl: string): string {
  if (!publicIdOrUrl) return '/images/prod-laptop.jpg';
  if (publicIdOrUrl.startsWith('http') || publicIdOrUrl.startsWith('/')) return publicIdOrUrl;
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/f_auto,q_auto/${publicIdOrUrl}`;
}

export async function uploadToCloudinary(file: File, uploadPreset = 'vrk_unsigned'): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', uploadPreset);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) {
    throw new Error('Cloudinary unsigned preset not configured; using local data preview.');
  }
  const data = (await res.json()) as { secure_url: string };
  return data.secure_url;
}
