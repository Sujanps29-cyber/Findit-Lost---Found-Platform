const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const LOCAL_UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

const ensureUploadDir = () => {
  if (!fs.existsSync(LOCAL_UPLOAD_DIR)) {
    fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
  }
};

const mimeToExt = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

/**
 * Upload an image buffer to Cloudinary when configured, or fall back to local /uploads in dev.
 */
const uploadImageBuffer = async (file, folder = 'findit/items') => {
  if (!file || !file.buffer) return { url: '', publicId: '' };

  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [{ width: 1200, height: 900, crop: 'limit', quality: 'auto' }],
        },
        (error, result) => {
          if (error) return reject(error);
          return resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      );
      stream.end(file.buffer);
    });
  }

  ensureUploadDir();
  const ext = mimeToExt[file.mimetype] || '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(LOCAL_UPLOAD_DIR, filename);
  await fs.promises.writeFile(fullPath, file.buffer);
  return {
    url: `/uploads/${filename}`,
    publicId: `local:${filename}`,
  };
};

/**
 * Remove a previously uploaded image (Cloudinary or local fallback).
 */
const deleteStoredImage = async (publicId) => {
  if (!publicId) return;
  try {
    if (publicId.startsWith('local:')) {
      const filename = path.basename(publicId.replace('local:', ''));
      const fullPath = path.join(LOCAL_UPLOAD_DIR, filename);
      if (fs.existsSync(fullPath)) {
        await fs.promises.unlink(fullPath);
      }
      return;
    }
    if (isCloudinaryConfigured()) {
      await cloudinary.uploader.destroy(publicId);
    }
  } catch (err) {
    console.error('Image cleanup failed:', err.message);
  }
};

module.exports = {
  uploadImageBuffer,
  deleteStoredImage,
  LOCAL_UPLOAD_DIR,
};
