import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { env } from '../config/env.js';
import { HttpError } from './http.js';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export function ensureUploadDir() {
  fs.mkdirSync(env.uploadDir, { recursive: true });
}

function detectImage(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer.toString('ascii', 1, 4) === 'PNG') {
    return 'png';
  }
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

export async function deletePhoto(filename) {
  if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) return;
  const full = path.resolve(env.uploadDir, filename);
  if (!full.startsWith(path.resolve(env.uploadDir))) return;
  await fs.promises.unlink(full).catch(() => {});
}

export async function deleteUploadedTemp(file) {
  if (!file?.path) return;
  await fs.promises.unlink(file.path).catch(() => {});
}

export async function finalizePhoto(file) {
  if (!file) return null;

  try {
    const stat = await fs.promises.stat(file.path);
    if (stat.size > MAX_PHOTO_BYTES) {
      throw new HttpError(400, 'Photo must be a JPG, PNG, or WebP image under 2 MB');
    }

    const handle = await fs.promises.open(file.path, 'r');
    const header = Buffer.alloc(16);
    await handle.read(header, 0, 16, 0);
    await handle.close();

    const kind = detectImage(header);
    if (!kind) {
      throw new HttpError(400, 'Photo must be a JPG, PNG, or WebP image');
    }

    const filename = `${randomUUID()}.${kind}`;
    const destination = path.resolve(env.uploadDir, filename);
    await fs.promises.rename(file.path, destination);
    return filename;
  } catch (error) {
    await deleteUploadedTemp(file);
    throw error;
  }
}

export function contentTypeFor(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return null;
}

export function resolveUpload(filename) {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return null;
  const root = path.resolve(env.uploadDir);
  const full = path.resolve(root, filename);
  if (!full.startsWith(root + path.sep) && full !== root) return null;
  return full;
}
