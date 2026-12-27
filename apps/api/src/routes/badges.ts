import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { BADGE_DEFS, evaluateBadges } from '../services/xp';
import { HttpError } from '../middleware/error';

const router = Router();

/** GET /api/badges — current user's earned badges */
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const badges = await prisma.badge.findMany({
      where: { userId: req.user!.userId },
      orderBy: { earnedAt: 'desc' },
    });
    res.json({ badges });
  } catch (err) {
    next(err);
  }
});

/** GET /api/badges/definitions — all badge definitions (catalog) */
router.get('/definitions', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const defs = BADGE_DEFS.map(({ badgeId, title, description, icon }) => ({
      badgeId,
      title,
      description,
      icon,
    }));
    res.json({ definitions: defs });
  } catch (err) {
    next(err);
  }
});

/** POST /api/badges/evaluate — re-check and award any newly earned badges */
router.post('/evaluate', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const newBadges = await evaluateBadges(req.user!.userId);
    res.json({ newBadges });
  } catch (err) {
    next(err);
  }
});

/** POST /api/badges/award — admin manually awards a badge */
router.post('/award', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = z
      .object({
        userId: z.string().min(10),
        badgeId: z.string().min(3),
      })
      .parse(req.body);

    const def = BADGE_DEFS.find((d) => d.badgeId === body.badgeId);
    if (!def) throw new HttpError(404, 'Badge topilmadi');

    const badge = await prisma.badge.upsert({
      where: { userId_badgeId: { userId: body.userId, badgeId: body.badgeId } },
      create: {
        userId: body.userId,
        badgeId: def.badgeId,
        title: def.title,
        description: def.description,
        icon: def.icon,
      },
      update: {},
    });
    res.status(201).json({ badge });
  } catch (err) {
    next(err);
  }
});

/** DELETE /api/badges/:id — admin removes a badge from a user */
router.delete('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.badge.delete({ where: { id: req.params.id } });
    res.json({ message: 'Badge o‘chirildi' });
  } catch (err) {
    next(err);
  }
});

export default router;
