import { env } from '../config/env.js';

export function profileUrl(slug) {
  return `${env.publicBaseUrl}/${slug}`;
}

const RESERVED_SLUGS = new Set([
  'login',
  'dashboard',
  'employees',
  'account',
  'api',
  'uploads',
  'assets',
  'admin',
  'public',
  'health',
  'favicon.ico',
]);

export function isReservedSlug(slug) {
  return RESERVED_SLUGS.has(slug);
}

export function slugifyName(name) {
  const base = String(name || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 60);

  return base || 'employee';
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
