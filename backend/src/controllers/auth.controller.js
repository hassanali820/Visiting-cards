import { loginSchema } from '../validators/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/http.js';
import { authenticate, clearAuthCookie, setAuthCookie, signToken } from '../services/auth.service.js';

export const login = asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const admin = await authenticate(email, password);
  if (!admin) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  setAuthCookie(res, signToken(admin));
  return ok(res, 'Signed in', admin);
});

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  return ok(res, 'Signed out');
});

export const me = asyncHandler(async (req, res) => {
  return ok(res, 'Authenticated', req.admin);
});
