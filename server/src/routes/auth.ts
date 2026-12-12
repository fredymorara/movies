import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { HttpError } from '../lib/errors';
import { asyncHandler } from '../lib/asyncHandler';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../lib/auth';
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../lib/validation';
import { requireAuth } from '../middleware/requireAuth';

export const authRouter = Router();

const strictRateLimit = rateLimit({
  windowMs: 60_000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
});
const loginRateLimit = rateLimit({
  windowMs: 60_000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

function formatUser(user: {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
  };
}

authRouter.post(
  '/register',
  strictRateLimit,
  asyncHandler(async (req, res) => {
    const { email, password, name } = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new HttpError(409, 'Email already in use');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: name || email.split('@')[0],
      },
    });

    const token = signAuthToken({ sub: user.id, email: user.email });
    setAuthCookie(res, token);
    res.status(201).json({ user: formatUser(user) });
  }),
);

authRouter.post(
  '/login',
  loginRateLimit,
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user?.passwordHash) {
      throw new HttpError(401, 'Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new HttpError(401, 'Invalid credentials');
    }

    const token = signAuthToken({ sub: user.id, email: user.email });
    setAuthCookie(res, token);
    res.json({ user: formatUser(user) });
  }),
);

authRouter.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true });
});

authRouter.get('/profile', requireAuth, (req, res) => {
  res.json(req.user);
});

authRouter.post(
  '/profile',
  strictRateLimit,
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name, email, password, avatarUrl } = updateProfileSchema.parse(
      req.body,
    );
    const userId = req.user!.userId;

    const updateData: {
      name?: string;
      email?: string;
      passwordHash?: string;
      avatarUrl?: string;
    } = {};

    if (name) updateData.name = name;
    if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl;

    if (email) {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser && existingUser.id !== userId) {
        throw new HttpError(409, 'Email already in use by another account');
      }
      updateData.email = email;
    }

    if (password) {
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    const token = signAuthToken({
      sub: updatedUser.id,
      email: updatedUser.email,
    });
    setAuthCookie(res, token);
    res.json({ user: formatUser(updatedUser) });
  }),
);
