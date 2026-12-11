import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  PUBLIC_BASE_URL: z.string().url(),
  ADMIN_NAME: z.string().trim().min(1),
  ADMIN_EMAIL: z.string().trim().email(),
  ADMIN_PASSWORD: z.string().min(8, 'ADMIN_PASSWORD must be at least 8 characters'),
  COMPANY_NAME: z.string().trim().min(1).default('Averox'),
  COMPANY_WEBSITE: z.string().trim().url().default('https://averox.com'),
  UPLOAD_DIR: z.string().min(1).default('uploads'),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(1),
  CORS_ORIGIN: z.string().trim().optional().or(z.literal('')),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const data = parsed.data;

export const AUTH_COOKIE = 'averox_token';
export const SESSION_MS = 12 * 60 * 60 * 1000;

export const env = {
  nodeEnv: data.NODE_ENV,
  port: data.PORT,
  databaseUrl: data.DATABASE_URL,
  jwtSecret: data.JWT_SECRET,
  publicBaseUrl: data.PUBLIC_BASE_URL.replace(/\/+$/, ''),
  adminName: data.ADMIN_NAME.trim(),
  adminEmail: data.ADMIN_EMAIL.trim().toLowerCase(),
  adminPassword: data.ADMIN_PASSWORD,
  companyName: data.COMPANY_NAME.trim(),
  companyWebsite: data.COMPANY_WEBSITE.replace(/\/+$/, ''),
  uploadDir: data.UPLOAD_DIR,
  trustProxyHops: data.TRUST_PROXY_HOPS,
  corsOrigin: data.CORS_ORIGIN || '',
  cookieSecure: data.PUBLIC_BASE_URL.startsWith('https://'),
};

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MS,
  };
}
