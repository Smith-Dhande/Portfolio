import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

export const requireAuth = async (req, res, next) => {
  try {
    const cookieToken = req.cookies?.[env.cookieName];
    const bearerHeader = req.headers.authorization;
    const token =
      cookieToken ||
      (bearerHeader?.startsWith('Bearer ') ? bearerHeader.slice(7) : null);

    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.sub);
    if (!user || user.role !== 'owner') {
      return res.status(401).json({ error: 'Invalid session.' });
    }

    if (decoded.tv !== user.tokenVersion) {
      return res.status(401).json({ error: 'Session revoked. Please sign in again.' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session.' });
  }
};

export const setAuthCookie = (res, user, remember = false) => {
  const maxAgeMs = remember ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const token = jwt.sign(
    { sub: String(user._id), role: user.role, tv: user.tokenVersion },
    env.jwtSecret,
    { expiresIn: remember ? '7d' : env.jwtExpiresIn }
  );

  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    maxAge: maxAgeMs,
    path: '/',
  });

  return token;
};

export const clearAuthCookie = (res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    path: '/',
  });
};
