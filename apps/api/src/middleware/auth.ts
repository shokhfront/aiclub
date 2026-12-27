import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { HttpError } from './error';

export interface AuthPayload {
  userId: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN';
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw new HttpError(401, 'Avtorizatsiya talab qilinadi');
    const token = header.slice(7);
    const payload = jwt.verify(token, env.jwtSecret) as AuthPayload;
    req.user = payload;
    next();
  } catch {
    next(new HttpError(401, 'Sessiya muddati tugadi, iltimos qayta kiring'));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  requireAuth(req, _res, () => {
    if (req.user?.role !== 'ADMIN') return next(new HttpError(403, 'Ruxsat yo\u2019q'));
    next();
  });
}

export async function currentUser(req: Request) {
  const id = req.user!.userId;
  return prisma.user.findUnique({
    where: { id },
    include: { profile: true },
  });
}
