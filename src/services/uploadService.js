/**
 * Cloudinary Image Upload Service
 * -----------------------------------------------------------------------------
 * Uploads images directly to Cloudinary via unsigned upload presets.
 * Never embeds or exposes Cloudinary API secrets in frontend code.
 * Returns secure HTTPS URLs and metadata for storage in Firestore.
 */

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/x-icon'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function getCloudinaryConfig(storeConfig) {
  const cloudName =
    storeConfig?.cloudinary?.cloudName?.trim() ||
    import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim() ||
    '';
  const uploadPreset =
    storeConfig?.cloudinary?.uploadPreset?.trim() ||
    import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim() ||
    '';
  const folder = storeConfig?.cloudinary?.folder?.trim() || 'istycakes';

  return {
    cloudName,
    uploadPreset,
    folder,
    isConfigured: Boolean(cloudName && uploadPreset),
  };
}

/**
 * Uploads a File object to Cloudinary using an unsigned upload preset.
 */
export async function uploadImageToCloudinary(file, storeConfig, subFolder = 'general') {
  if (!file) {
    throw new Error('No file selected for upload.');
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Unsupported file format. Please upload JPG, PNG, WebP, GIF, or SVG.');
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image exceeds the 10MB size limit. Please choose a smaller image.');
  }

  const { cloudName, uploadPreset, folder, isConfigured } = getCloudinaryConfig(storeConfig);
  if (!isConfigured) {
    throw new Error(
      'Cloudinary is not configured yet. Set Cloud Name & Unsigned Upload Preset in General Settings or .env.'
    );
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', `${folder}/${subFolder}`);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`;
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `Cloudinary upload failed (${response.status})`);
  }

  const data = await response.json();
  return {
    url: data.secure_url,
    publicId: data.public_id,
    width: data.width || null,
    height: data.height || null,
    format: data.format || null,
    bytes: data.bytes || file.size,
    uploadedAt: new Date().toISOString(),
  };
}
