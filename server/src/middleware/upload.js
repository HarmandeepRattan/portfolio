import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const ALLOWED_MIME_TO_EXT = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp']
]);

const ALLOWED_VIDEO_TO_EXT = new Map([
  ['video/mp4', '.mp4'],
  ['video/webm', '.webm']
]);

function hasValidImageMagicBytes(buffer, mimeType) {
  if (!buffer || buffer.length < 12) return false;

  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function hasValidVideoMagicBytes(buffer, mimeType) {
  if (!buffer || buffer.length < 12) return false;

  if (mimeType === 'video/mp4') {
    return buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  if (mimeType === 'video/webm') {
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }
  return false;
}

export const imageUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max per image
    files: 8
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TO_EXT.has(file.mimetype)) {
      return cb(new Error('Only JPEG, PNG, and WebP images are permitted.'));
    }
    return cb(null, true);
  }
});

export const videoUploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25 MB max per video
    files: 1
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_VIDEO_TO_EXT.has(file.mimetype)) {
      return cb(new Error('Only MP4 and WebM videos are permitted.'));
    }
    return cb(null, true);
  }
});

export async function saveValidatedImage(file) {
  const ext = ALLOWED_MIME_TO_EXT.get(file.mimetype);
  if (!ext || !hasValidImageMagicBytes(file.buffer, file.mimetype)) {
    const err = new Error('Invalid or corrupted image file content.');
    err.statusCode = 400;
    throw err;
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const safeFilename = `${crypto.randomBytes(16).toString('hex')}${ext}`;
  const targetPath = path.join(UPLOADS_DIR, safeFilename);
  await fs.writeFile(targetPath, file.buffer);

  return `/uploads/${safeFilename}`;
}

export async function saveValidatedVideo(file) {
  const ext = ALLOWED_VIDEO_TO_EXT.get(file.mimetype);
  if (!ext || !hasValidVideoMagicBytes(file.buffer, file.mimetype)) {
    const err = new Error('Invalid or corrupted video file content.');
    err.statusCode = 400;
    throw err;
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const safeFilename = `${crypto.randomBytes(16).toString('hex')}${ext}`;
  const targetPath = path.join(UPLOADS_DIR, safeFilename);
  await fs.writeFile(targetPath, file.buffer);

  return `/uploads/${safeFilename}`;
}
