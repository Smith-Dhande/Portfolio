import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from './env.js';

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

/**
 * Upload an image Buffer directly to Cloudinary (no local temp files).
 * When preserveDimensions=true (e.g. hero cursor sprite atlas), no resize/crop is applied.
 */
export const uploadBufferToCloudinary = (
  buffer,
  { subfolder = 'projects', publicId, preserveDimensions = false } = {}
) => {
  if (!isCloudinaryConfigured()) {
    const err = new Error('Cloudinary is not configured in Server/.env');
    err.statusCode = 503;
    throw err;
  }

  return new Promise((resolve, reject) => {
    const options = {
      folder: `${env.cloudinary.folder}/${subfolder}`,
      resource_type: 'image',
      overwrite: Boolean(publicId),
      unique_filename: !publicId,
    };

    if (publicId) options.public_id = publicId;
    if (!preserveDimensions) {
      options.transformation = [{ quality: 'auto:good', fetch_format: 'auto' }];
    }

    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve({
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
      });
    });

    stream.end(buffer);
  });
};

export const uploadFileToCloudinary = async (
  filePath,
  { subfolder = 'projects', publicId, preserveDimensions = false } = {}
) => {
  if (!isCloudinaryConfigured()) return null;

  const options = {
    folder: `${env.cloudinary.folder}/${subfolder}`,
    resource_type: 'image',
    overwrite: true,
  };
  if (publicId) options.public_id = publicId;
  if (!preserveDimensions) {
    options.transformation = [{ quality: 'auto:good', fetch_format: 'auto' }];
  }

  const result = await cloudinary.uploader.upload(filePath, options);
  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.warn(`[Cloudinary] Failed to delete ${publicId}:`, err.message);
  }
};

export { cloudinary };
