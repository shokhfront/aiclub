import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { HttpError } from '../middleware/error';
import { requireAuth } from '../middleware/auth';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../services/token';
import { sendMail, verificationEmail, resetEmail } from '../services/mailer';
import { touchStreak } from '../services/xp';

const router = Router();

const nameSchema = z.string().min(2, 'Ism kamida 2 harf bo‘lishi kerak').max(60);
const passwordSchema = z
  .string()
  .min(6, 'Parol kamida 6 belgidan iborat bo‘lsin')
  .regex(/[A-Za-z]/, 'Parolda kamida bitta harf bo‘lsin')
  .regex(/[0-9]/, 'Parolda kamida bitta raqam bo‘lsin');

const registerSchema = z.object({
  name: nameSchema,
  email: z.string().email('Email manzil yaroqsiz'),
  password: passwordSchema,
});

const loginSchema = z.object({
  email: z.string().email('Email manzil yaroqsiz'),
  password: z.string().min(1, 'Parolni kiriting'),
});

function publicUser(u: {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  profile?: { level: number; xp: number; streak: number } | null;
}) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    emailVerified: u.emailVerified,
    level: u.profile?.level ?? 1,
    xp: u.profile?.xp ?? 0,
    streak: u.profile?.streak ?? 0,
  };
}

router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = registerSchema.parse(req.body);
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) throw new HttpError(409, 'Bu email allaqachon ro‘yxatdan o‘tgan');

    const hash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hash,
        profile: { create: { lastLogin: new Date() } },
      },
      include: { profile: true },
    });

    const token = crypto.randomBytes(32).toString('hex');
    await prisma.verificationToken.create({
      data: {
        userId: user.id,
        token,
        type: 'verify',
        expiresAt: new Date(Date.now() + 24 * 3600 * 1000),
      },
    });
    const link = `${env.frontendUrl}/verify-email?token=${token}`;
    void sendMail(email, 'Emailni tasdiqlang — AI & Code Club', verificationEmail(name, link)).catch(() => {});

    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = await signRefreshToken(user.id);
    res.status(201).json({
      message: 'Ro‘yxatdan o‘tish muvaffaqiyatli! Emailingizni tasdiqlang.',
      accessToken,
      refreshToken,
      user: publicUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email }, include: { profile: true } });
    if (!user) throw new HttpError(401, 'Email yoki parol xato');
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new HttpError(401, 'Email yoki parol xato');

    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = await signRefreshToken(user.id);
    await touchStreak(user.id);

    res.json({ accessToken, refreshToken, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = z.object({ refreshToken: z.string().min(10) }).parse(req.body);
    const userId = await verifyRefreshToken(body.refreshToken);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const accessToken = signAccessToken({ userId, role: user.role });
    const refreshToken = await signRefreshToken(userId);
    res.json({ accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = z.object({ refreshToken: z.string().optional() }).parse(req.body ?? {});
    if (body.refreshToken) {
      await prisma.refreshToken.deleteMany({ where: { token: body.refreshToken } });
    }
    res.json({ message: 'Chiqish amalga oshirildi' });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      include: { profile: true },
    });
    if (!user) throw new HttpError(404, 'Foydalanuvchi topilmadi');
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = z.object({ email: z.string().email('Email manzil yaroqsiz') }).parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      await prisma.verificationToken.create({
        data: {
          userId: user.id,
          token,
          type: 'reset',
          expiresAt: new Date(Date.now() + 3600 * 1000),
        },
      });
      const link = `${env.frontendUrl}/reset-password?token=${token}`;
      void sendMail(email, 'Parolni tiklash — AI & Code Club', resetEmail(user.name, link)).catch(() => {});
    }
    res.json({ message: 'Agar bu email mavjud bo‘lsa, tiklash havolasi yuborildi' });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({ token: z.string().min(10), password: passwordSchema });
    const { token, password } = schema.parse(req.body);
    const row = await prisma.verificationToken.findUnique({ where: { token } });
    if (!row || row.type !== 'reset' || row.expiresAt < new Date()) {
      throw new HttpError(400, 'Havola yaroqsiz yoki muddati tugagan');
    }
    const hash = await bcrypt.hash(password, 10);
    await prisma.$transaction([
      prisma.user.update({ where: { id: row.userId }, data: { password: hash } }),
      prisma.verificationToken.delete({ where: { id: row.id } }),
      prisma.refreshToken.deleteMany({ where: { userId: row.userId } }),
    ]);
    res.json({ message: 'Parol muvaffaqiyatli o‘zgartirildi' });
  } catch (err) {
    next(err);
  }
});

router.get('/verify-email', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = String(req.query.token ?? '');
    if (token.length < 10) throw new HttpError(400, 'Havola yaroqsiz');
    const row = await prisma.verificationToken.findUnique({ where: { token } });
    if (!row || row.type !== 'verify' || row.expiresAt < new Date()) {
      throw new HttpError(400, 'Havola yaroqsiz yoki muddati tugagan');
    }
    await prisma.$transaction([
      prisma.user.update({ where: { id: row.userId }, data: { emailVerified: true } }),
      prisma.verificationToken.delete({ where: { id: row.id } }),
    ]);
    res.json({ message: 'Email tasdiqlandi! Endi barcha imkoniyatlar ochiq.' });
  } catch (err) {
    next(err);
  }
});

export default router;
