import fs from 'node:fs';
import { asyncHandler } from '../utils/asyncHandler.js';
import { fail } from '../utils/http.js';
import { contentTypeFor, resolveUpload } from '../utils/files.js';

export const photo = asyncHandler(async (req, res) => {
  const filename = req.params.filename;
  const type = contentTypeFor(filename);
  const full = resolveUpload(filename);
  if (!type || !full || !fs.existsSync(full)) {
    return fail(res, 404, 'Photo not found');
  }

  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.sendFile(full);
});
