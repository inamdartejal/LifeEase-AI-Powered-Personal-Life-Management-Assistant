const path = require('path');
const fs = require('fs');
const multer = require('multer');
const crypto = require('crypto');
const env = require('../config/env');

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.heic',
  '.heif',
]);

const EXT_TO_MIME = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
  '.heif': 'image/heif',
};

const ensureTempDir = () => {
  const dir = path.join(env.uploadsRoot, 'tmp');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      cb(null, ensureTempDir());
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '';
    const uniqueName = `${Date.now()}-${crypto.randomBytes(12).toString('hex')}${safeExt}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const mime = (file.mimetype || '').toLowerCase();
  const ext = path.extname(file.originalname || '').toLowerCase();
  const hasValidMime = ALLOWED_MIME_TYPES.has(mime);
  const hasValidExt = ALLOWED_EXTENSIONS.has(ext);
  // Some mobile browsers send empty or application/octet-stream MIME for camera scans
  const isGenericMobileMime = !mime || mime === 'application/octet-stream';

  if (!hasValidExt && !hasValidMime) {
    const err = new Error('Please upload a PDF, JPG, PNG, WebP, or HEIC document.');
    err.statusCode = 400;
    return cb(err, false);
  }
  if (!hasValidMime && !isGenericMobileMime) {
    const err = new Error('Please upload a PDF, JPG, PNG, WebP, or HEIC document.');
    err.statusCode = 400;
    return cb(err, false);
  }

  // Normalize missing/generic/legacy MIME types so preview & reading always work
  if (hasValidExt && (isGenericMobileMime || mime === 'image/jpg' || mime === 'image/pjpeg')) {
    file.mimetype = EXT_TO_MIME[ext];
  } else if (mime === 'image/jpg' || mime === 'image/pjpeg') {
    file.mimetype = 'image/jpeg';
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: Math.max(env.maxFileSizeMb, 20) * 1024 * 1024,
    files: 1,
  },
});

module.exports = { upload, ALLOWED_MIME_TYPES, ALLOWED_EXTENSIONS, EXT_TO_MIME };
