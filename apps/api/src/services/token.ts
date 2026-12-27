import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { HttpError } from '../middleware/error';
import type { AuthPayload } from '../middleware/auth';

const ACCESS_TTL = '30m';
const REFRESH_TTL_DAYS = 30;

export function signAccessToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: ACCESS_TTL });
}

export async function signRefreshToken(userId: string): Promise<string> {
  const raw = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 3600 * 1000);
  await prisma.refreshToken.create({
    data: { userId, token: raw, expiresAt },
  });
  return raw;
}

export async function verifyRefreshToken(raw: string): Promise<string> {
  const row = await prisma.refreshToken.findUnique({ where: { token: raw } });
  if (!row || row.expiresAt < new Date()) {
    throw new HttpError(401, 'Sessiya tugadi, qaytadan kiring');
  }
  await prisma.refreshToken.delete({ where: { id: row.id } });
  return row.userId;
}

export async function revokeAllRefreshTokens(userId: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { userId } });
}
