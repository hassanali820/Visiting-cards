import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AUTH_COOKIE, cookieOptions, env } from '../config/env.js';
import { prisma } from '../config/prisma.js';

const dummyHashPromise = bcrypt.hash('averox-invalid-password', 12);

export async function authenticate(email, password) {
  const normalized = email.trim().toLowerCase();
  const [admin, dummyHash] = await Promise.all([
    prisma.admin.findUnique({ where: { email: normalized } }),
    dummyHashPromise,
  ]);

  const hash = admin?.passwordHash || dummyHash;
  const matches = await bcrypt.compare(password, hash);
  if (!admin || !matches) return null;

  return { id: admin.id, name: admin.name, email: admin.email };
}

export function signToken(admin) {
  return jwt.sign({ sub: admin.id, email: admin.email }, env.jwtSecret, { expiresIn: '12h' });
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, cookieOptions());
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, cookieOptions());
}
