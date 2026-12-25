const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { v2: cloudinary } = require('cloudinary');
const env = require('../config/env');

if (env.isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

const getUserLocalDir = (userId) => {
  const safeUser = String(userId).replace(/[^a-zA-Z0-9_-]/g, '');
  const dir = path.join(env.uploadsRoot, safeUser);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
};

const assertSafeLocalPath = (storageKey) => {
  const resolved = path.resolve(env.uploadsRoot, storageKey);
  const root = path.resolve(env.uploadsRoot);
  if (!resolved.startsWith(root + path.sep)) {
    const err = new Error('Invalid storage path');
    err.statusCode = 400;
    throw err;
  }
  return resolved;
};

/**
 * Persist an uploaded temp file into private storage (Cloudinary authenticated
 * upload when configured, otherwise private local directory outside static serving).
 */
const saveFile = async ({ tempPath, userId, originalFilename, mimeType }) => {
  if (env.isCloudinaryConfigured) {
    const isPdf = mimeType === 'application/pdf';
    const resourceType = isPdf ? 'raw' : 'image';
    const publicId = `${env.cloudinary.folder}/${userId}/${Date.now()}-${crypto
      .randomBytes(8)
      .toString('hex')}`;

    const result = await cloudinary.uploader.upload(tempPath, {
      public_id: publicId,
      resource_type: resourceType,
      type: 'authenticated', // Strictly private — never publicly accessible
      overwrite: false,
    });

    // Clean temp file after upload
    fs.promises.unlink(tempPath).catch(() => {});

    return {
      provider: 'cloudinary',
      key: result.public_id,
      resourceType,
    };
  }

  // Private local disk storage fallback
  const ext = path.extname(originalFilename || '').toLowerCase();
  const safeExt = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'].includes(ext) ? ext : '';
  const userDir = getUserLocalDir(userId);
  const filename = `${Date.now()}-${crypto.randomBytes(12).toString('hex')}${safeExt}`;
  const relativeKey = path.join(String(userId).replace(/[^a-zA-Z0-9_-]/g, ''), filename);
  const destPath = assertSafeLocalPath(relativeKey);

  await fs.promises.copyFile(tempPath, destPath);
  fs.promises.unlink(tempPath).catch(() => {});

  return {
    provider: 'local',
    key: relativeKey,
    resourceType: mimeType === 'application/pdf' ? 'raw' : 'image',
  };
};

/**
 * Retrieve raw Buffer for server-side PDF parsing / OCR.
 */
const readFileBuffer = async (storage) => {
  if (storage.provider === 'cloudinary' && env.isCloudinaryConfigured) {
    const signedUrl = cloudinary.url(storage.key, {
      resource_type: storage.resourceType || 'raw',
      type: 'authenticated',
      sign_url: true,
      expires_at: Math.floor(Date.now() / 1000) + 120,
    });
    const response = await fetch(signedUrl);
    if (!response.ok) {
      throw new Error(`Failed to retrieve private cloud file (${response.status})`);
    }
    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  const filePath = assertSafeLocalPath(storage.key);
  return fs.promises.readFile(filePath);
};

/**
 * Stream a private file securely to an authenticated HTTP response.
 */
const streamFileToResponse = async ({ storage, res, mimeType, filename, download = false }) => {
  const disposition = download ? 'attachment' : 'inline';
  const safeName = path.basename(filename || 'document').replace(/[^a-zA-Z0-9._-]/g, '_');

  res.setHeader('Content-Type', mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `${disposition}; filename="${safeName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');

  if (storage.provider === 'cloudinary' && env.isCloudinaryConfigured) {
    const buffer = await readFileBuffer(storage);
    return res.send(buffer);
  }

  const filePath = assertSafeLocalPath(storage.key);
  if (!fs.existsSync(filePath)) {
    const err = new Error('Stored file could not be found.');
    err.statusCode = 404;
    throw err;
  }

  const stream = fs.createReadStream(filePath);
  stream.on('error', (err) => {
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Failed to read document file.' });
    } else {
      res.destroy(err);
    }
  });
  stream.pipe(res);
};

const deleteFile = async (storage) => {
  if (!storage || !storage.key) return;
  try {
    if (storage.provider === 'cloudinary' && env.isCloudinaryConfigured) {
      await cloudinary.uploader.destroy(storage.key, {
        resource_type: storage.resourceType || 'raw',
        type: 'authenticated',
      });
      return;
    }
    const filePath = assertSafeLocalPath(storage.key);
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  } catch (err) {
    console.warn('[Storage] Failed to delete file:', err.message);
  }
};

module.exports = {
  saveFile,
  readFileBuffer,
  streamFileToResponse,
  deleteFile,
};
