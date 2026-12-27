import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { HttpError } from '../middleware/error';
import { requireAuth } from '../middleware/auth';
import { addXp, evaluateBadges, touchStreak } from '../services/xp';

const router = Router();

const resultSchema = z.object({
  wpm: z.number().int().min(0).max(300),
  accuracy: z.number().min(0).max(100),
  level: z.number().int().min(1).max(10),
  chars: z.number().int().min(0).max(10000).optional(),
});

/** POST /api/typing — save a finished typing session */
router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const body = resultSchema.parse(req.body);
    const result = await prisma.typingResult.create({
      data: {
        userId,
        wpm: body.wpm,
        accuracy: body.accuracy,
        level: body.level,
      },
    });

    await touchStreak(userId);
    const xpGained = Math.max(5, Math.round(body.wpm * (body.accuracy / 100) * 0.5));
    const xpResult = await addXp(userId, xpGained);
    const newBadges = await evaluateBadges(userId);

    res.status(201).json({ result, xpGained, xp: xpResult.xp, level: xpResult.level, newBadges });
  } catch (err) {
    next(err);
  }
});

/** GET /api/typing — current user's results + personal bests */
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const results = await prisma.typingResult.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    const bestWpm = await prisma.typingResult.findFirst({
      where: { userId },
      orderBy: [{ wpm: 'desc' }, { accuracy: 'desc' }],
    });
    const agg = await prisma.typingResult.aggregate({
      where: { userId },
      _avg: { wpm: true, accuracy: true },
    });
    res.json({
      results,
      best: bestWpm,
      avgWpm: Math.round(agg._avg.wpm ?? 0),
      avgAccuracy: Math.round(agg._avg.accuracy ?? 0),
    });
  } catch (err) {
    next(err);
  }
});

/** GET /api/typing/leaderboard — top typists by best WPM */
router.get('/leaderboard', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      include: {
        typingResults: { orderBy: { wpm: 'desc' }, take: 1 },
        profile: true,
      },
    });
    const board = users
      .map((u) => ({
        userId: u.id,
        name: u.name,
        level: u.profile?.level ?? 1,
        bestWpm: u.typingResults[0]?.wpm ?? 0,
        bestAccuracy: u.typingResults[0]?.accuracy ?? 0,
      }))
      .filter((u) => u.bestWpm > 0)
      .sort((a, b) => b.bestWpm - a.bestWpm)
      .slice(0, 20)
      .map((u, i) => ({ ...u, rank: i + 1 }));
    res.json({ leaderboard: board });
  } catch (err) {
    next(err);
  }
});

export default router;
