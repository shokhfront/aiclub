import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma';
import { HttpError } from '../middleware/error';
import { requireAdmin } from '../middleware/auth';

const router = Router();
router.use(requireAdmin);

/** GET /api/admin/stats — dashboard cards + weekly activity */
router.get('/stats', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [totalStudents, active7, avgProgress, recentUsers, completions] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({
        where: { role: 'STUDENT', profile: { lastLogin: { gte: new Date(Date.now() - 7 * 86400000) } } },
      }),
      prisma.progress.aggregate({ _avg: { percentage: true } }),
      prisma.user.findMany({
        where: { role: 'STUDENT', createdAt: { gte: new Date(Date.now() - 30 * 86400000) } },
        select: { createdAt: true },
      }),
      prisma.progress.groupBy({
        by: ['courseId'],
        _count: { _all: true },
        where: { completedAt: { not: null } },
      }),
    ]);

    // Group signups by day (dialect-agnostic)
    const dayMap = new Map<string, number>();
    for (const u of recentUsers) {
      const key = u.createdAt.toISOString().slice(0, 10);
      dayMap.set(key, (dayMap.get(key) ?? 0) + 1);
    }
    const signupActivity = [...dayMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, count]) => ({ day, count }));

    const courses = await prisma.course.findMany({ select: { id: true, title: true } });
    const courseMap = new Map(courses.map((c) => [c.id, c.title]));
    const completionByCourse = completions.map((c) => ({
      course: courseMap.get(c.courseId) ?? c.courseId,
      count: c._count._all,
    }));

    res.json({
      totalStudents,
      activeStudents7d: active7,
      avgProgress: Math.round(avgProgress._avg.percentage ?? 0),
      signupActivity,
      completionByCourse,
    });
  } catch (err) {
    next(err);
  }
});

/** GET /api/admin/students — list with search/sort + progress */
router.get('/students', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = z
      .object({
        search: z.string().optional(),
        sort: z.enum(['name', 'createdAt', 'xp']).default('createdAt'),
        dir: z.enum(['asc', 'desc']).default('desc'),
      })
      .parse(req.query);

    const where = q.search
      ? {
          role: 'STUDENT' as const,
          OR: [{ name: { contains: q.search } }, { email: { contains: q.search } }],
        }
      : { role: 'STUDENT' as const };

    const orderBy =
      q.sort === 'xp' ? { profile: { xp: q.dir } } : q.sort === 'name' ? { name: q.dir } : { createdAt: q.dir };

    const students = await prisma.user.findMany({
      where,
      orderBy,
      take: 200,
      include: {
        profile: true,
        progress: { select: { percentage: true } },
      },
    });

    res.json({
      students: students.map((s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        level: s.profile?.level ?? 1,
        xp: s.profile?.xp ?? 0,
        streak: s.profile?.streak ?? 0,
        avgProgress: s.progress.length
          ? Math.round(s.progress.reduce((a, p) => a + p.percentage, 0) / s.progress.length)
          : 0,
        createdAt: s.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

/** GET /api/admin/students/:id — individual detail */
router.get('/students/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const student = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        profile: true,
        progress: { include: { course: { select: { title: true, slug: true, color: true } } } },
        badges: true,
        typingResults: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
    });
    if (!student) throw new HttpError(404, 'O‘quvchi topilmadi');
    res.json({ student });
  } catch (err) {
    next(err);
  }
});

const studentUpdateSchema = z.object({
  name: z.string().min(2).max(60).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  level: z.number().int().min(1).max(50).optional(),
  xp: z.number().int().min(0).optional(),
  streak: z.number().int().min(0).max(3650).optional(),
});

/** PUT /api/admin/students/:id — edit student */
router.put('/students/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = studentUpdateSchema.parse(req.body);
    const { name, email, password, level, xp, streak, ...rest } = data;
    void rest;
    const user: Record<string, unknown> = {};
    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { id: req.params.id },
      data: {
        ...user,
        profile: level !== undefined || xp !== undefined || streak !== undefined
          ? {
              upsert: {
                create: { level: level ?? 1, xp: xp ?? 0, streak: streak ?? 0 },
                update: {
                  ...(level !== undefined ? { level } : {}),
                  ...(xp !== undefined ? { xp } : {}),
                  ...(streak !== undefined ? { streak } : {}),
                },
              },
            }
          : undefined,
      },
    });
    res.json({ message: 'O‘zgartirishlar saqlandi' });
  } catch (err) {
    next(err);
  }
});

/** DELETE /api/admin/students/:id */
router.delete('/students/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ message: 'O‘quvchi o‘chirildi' });
  } catch (err) {
    next(err);
  }
});

/** GET /api/admin/analytics — growth, popularity, typing distribution */
router.get('/analytics', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [allUsers, popularity, typingByUser, levels] = await Promise.all([
      prisma.user.findMany({ select: { createdAt: true }, orderBy: { createdAt: 'asc' } }),
      prisma.progress.groupBy({
        by: ['courseId'],
        _count: { _all: true },
        _avg: { percentage: true },
      }),
      prisma.typingResult.groupBy({ by: ['userId'], _max: { wpm: true } }),
      prisma.studentProfile.groupBy({ by: ['level'], _count: { _all: true } }),
    ]);

    // Weekly growth (dialect-agnostic)
    const weekMap = new Map<string, number>();
    for (const u of allUsers) {
      const d = new Date(u.createdAt);
      const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
      const key = monday.toISOString().slice(0, 10);
      weekMap.set(key, (weekMap.get(key) ?? 0) + 1);
    }
    const growth = [...weekMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([week, count]) => ({ week, count }));

    // WPM buckets (dialect-agnostic)
    const buckets: Record<string, number> = {
      '<20': 0,
      '20-29': 0,
      '30-39': 0,
      '40-49': 0,
      '50-69': 0,
      '70+': 0,
    };
    for (const t of typingByUser) {
      const w = t._max.wpm ?? 0;
      const key = w < 20 ? '<20' : w < 30 ? '20-29' : w < 40 ? '30-39' : w < 50 ? '40-49' : w < 70 ? '50-69' : '70+';
      buckets[key]++;
    }
    const wpmDistribution = Object.entries(buckets).map(([bucket, count]) => ({ bucket, count }));

    const courses = await prisma.course.findMany({ select: { id: true, title: true } });
    const courseMap = new Map(courses.map((c) => [c.id, c.title]));

    res.json({
      growth,
      popularity: popularity
        .map((p) => ({
          course: courseMap.get(p.courseId) ?? p.courseId,
          students: p._count._all,
          avgProgress: Math.round(p._avg.percentage ?? 0),
        }))
        .sort((a, b) => b.students - a.students),
      wpmDistribution,
      levelDistribution: levels.map((l) => ({ level: l.level, count: l._count._all })).sort((a, b) => a.level - b.level),
    });
  } catch (err) {
    next(err);
  }
});

/** GET /api/admin/messages — contact form inbox */
router.get('/messages', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

export default router;
