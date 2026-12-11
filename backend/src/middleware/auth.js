import jwt from 'jsonwebtoken';
import { AUTH_COOKIE, env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { fail } from '../utils/http.js';

export async function requireAdmin(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) return fail(res, 401, 'Authentication required');

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true },
    });
    if (!admin) return fail(res, 401, 'Authentication required');
    req.admin = admin;
    return next();
  } catch {
    return fail(res, 401, 'Authentication required');
  }
}
