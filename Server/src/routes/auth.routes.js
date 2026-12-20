import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User.js';
import { requireAuth, setAuthCookie, clearAuthCookie } from '../middleware/auth.js';
import { authLoginLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean().optional(),
});

const updateCredsSchema = z.object({
  currentPassword: z.string().min(1),
  newEmail: z.string().email().optional(),
  newPassword: z.string().min(8).optional(),
});

router.post('/login', authLoginLimiter, validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password, remember = false } = req.validated;
    const normalized = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalized }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    if (user.isLocked()) {
      const waitMin = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
      return res.status(423).json({
        error: `Account temporarily locked due to failed attempts. Try again in ${waitMin}m.`,
      });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      const nextCount = (user.failedAttempts || 0) + 1;
      user.failedAttempts = nextCount;
      if (nextCount >= MAX_FAILED) {
        user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
      }
      await user.save();
      return res.status(401).json({
        error:
          nextCount >= MAX_FAILED
            ? `Too many failed attempts. Locked for ${LOCK_MINUTES} minutes.`
            : `Invalid credentials (${MAX_FAILED - nextCount} attempts remaining).`,
      });
    }

    user.failedAttempts = 0;
    user.lockUntil = null;
    user.lastLoginAt = new Date();
    await user.save();

    setAuthCookie(res, user, Boolean(remember));
    res.json({
      user: {
        id: String(user._id),
        ownerEmail: user.email,
        ownerName: user.name,
        role: user.role,
        lastLoginAt: user.lastLoginAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: {
      id: String(req.user._id),
      ownerEmail: req.user.email,
      ownerName: req.user.name,
      role: req.user.role,
      lastLoginAt: req.user.lastLoginAt,
    },
  });
});

router.put('/credentials', requireAuth, validate(updateCredsSchema), async (req, res, next) => {
  try {
    const { currentPassword, newEmail, newPassword } = req.validated;
    const user = await User.findById(req.user._id).select('+passwordHash');
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    if (newEmail) user.email = newEmail.trim().toLowerCase();
    if (newPassword) user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.tokenVersion += 1; // Revokes all previous JWT cookies
    await user.save();

    setAuthCookie(res, user, false);
    res.json({
      user: {
        id: String(user._id),
        ownerEmail: user.email,
        ownerName: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
