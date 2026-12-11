import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { env } from '../config/env.js';
import { ensureUploadDir } from '../utils/files.js';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

ensureUploadDir();

const storage = multer.diskStorage({
  destination(req, file, callback) {
    ensureUploadDir();
    callback(null, env.uploadDir);
  },
  filename(req, file, callback) {
    callback(null, `${randomUUID()}.upload`);
  },
});

function fileFilter(req, file, callback) {
  if (!ALLOWED_TYPES.has(file.mimetype)) {
    const error = new Error('UNSUPPORTED_IMAGE');
    error.status = 400;
    callback(error);
    return;
  }
  callback(null, true);
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
    fields: 20,
    fieldSize: 8 * 1024,
  },
});
