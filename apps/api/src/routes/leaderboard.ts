import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';

const router = Router();

/** GET /api/leaderboard?range=weekly|all — top students by XP */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const range = req.query.range === 'weekly' ? 'weekly' : 'all';

    // Weekly XP is approximated from activity in last 7 days (lesson completions + typing)
    if (range === 'weekly') {
      const since = new Date(Date.now() - 7 * 86400000);
      const [lessonXp, typingXp] = await Promise.all([
        prisma.lessonProgress.groupBy({
          by: ['userId'],
          where: { completed: true, completedAt: { gte: since } },
          _count: { _all: true },
        }),
        prisma.typingResult.groupBy({
          by: ['userId'],
          where: { createdAt: { gte: since } },
          _count: { _all: true },
        }),
      ]);
      const scoreMap = new Map<string, number>();
      for (const row of lessonXp) scoreMap.set(row.userId, (scoreMap.get(row.userId) ?? 0) + row._count._all * 20);
      for (const row of typingXp) scoreMap.set(row.userId, (scoreMap.get(row.userId) ?? 0) + row._count._all * 10);

      const userIds = [...scoreMap.keys()];
      const users = await prisma.user.findMany({
        where: { id: { in: userIds.length ? userIds : ['none'] } },
        select: { id: true, name: true, profile: { select: { level: true } } },
      });
      const board = users
        .map((u) => ({ ...u, weeklyXp: scoreMap.get(u.id) ?? 0 }))
        .sort((a, b) => b.weeklyXp - a.weeklyXp)
        .slice(0, 20)
        .map((u, i) => ({ rank: i + 1, id: u.id, name: u.name, level: u.profile?.level ?? 1, xp: u.weeklyXp }));
      return res.json({ range, leaderboard: board });
    }

    const users = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      orderBy: { profile: { xp: 'desc' } },
      take: 20,
      select: { id: true, name: true, profile: { select: { level: true, xp: true } } },
    });
    const board = users.map((u, i) => ({
      rank: i + 1,
      id: u.id,
      name: u.name,
      level: u.profile?.level ?? 1,
      xp: u.profile?.xp ?? 0,
    }));
    res.json({ range, leaderboard: board });
  } catch (err) {
    next(err);
  }
});

export default router;
