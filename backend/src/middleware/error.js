import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { deleteUploadedTemp } from '../utils/files.js';
import { fail, HttpError } from '../utils/http.js';

export function notFound(req, res) {
  return fail(res, 404, 'Not found');
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    return fail(res, err.status, err.message, err.errors);
  }

  if (err instanceof ZodError) {
    const errors = {};
    for (const issue of err.issues) {
      const key = String(issue.path[0] || 'form');
      if (!errors[key]) errors[key] = issue.message;
    }
    return fail(res, 400, 'Please correct the highlighted fields', errors);
  }

  if (err?.message === 'UNSUPPORTED_IMAGE') {
    deleteUploadedTemp(req.file);
    return fail(res, 400, 'Photo must be a JPG, PNG, or WebP image');
  }

  if (err instanceof multer.MulterError) {
    deleteUploadedTemp(req.file);
    if (err.code === 'LIMIT_FILE_SIZE') {
      return fail(res, 400, 'Photo must be a JPG, PNG, or WebP image under 2 MB');
    }
    return fail(res, 400, 'Photo upload failed');
  }

  if (err?.code === 'P2002') {
    const target = String(err.meta?.target || '');
    if (target.includes('slug')) return fail(res, 409, 'This profile URL is already in use');
    return fail(res, 409, 'A record with this value already exists');
  }

  console.error(err);
  const message = env.nodeEnv === 'production' ? 'Something went wrong' : err.message;
  return fail(res, 500, message || 'Something went wrong');
}
