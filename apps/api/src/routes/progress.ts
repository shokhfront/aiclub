import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { HttpError } from '../middleware/error';
import { requireAuth } from '../middleware/auth';
import { addXp, evaluateBadges, touchStreak } from '../services/xp';

const router = Router();

/** GET /api/progress — all course + lesson progress for current user */
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const [progress, lessonProgress, profile] = await Promise.all([
      prisma.progress.findMany({ where: { userId }, include: { course: { select: { slug: true, title: true } } } }),
      prisma.lessonProgress.findMany({ where: { userId } }),
      prisma.studentProfile.findUnique({ where: { userId } }),
    ]);
    res.json({ progress, lessonProgress, profile });
  } catch (err) {
    next(err);
  }
});

/** POST /api/progress/lesson — mark a lesson complete, award XP + badges */
router.post('/lesson', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = z
      .object({
        lessonId: z.string().min(10),
        quizCorrect: z.number().int().min(0).max(1).optional(),
      })
      .parse(req.body);

    const userId = req.user!.userId;
    const lesson = await prisma.lesson.findUnique({ where: { id: body.lessonId } });
    if (!lesson) throw new HttpError(404, 'Dars topilmadi');

    const already = await prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId: lesson.id } },
    });
    if (already?.completed) {
      return res.json({ message: 'Dars allaqachon yakunlangan', xpGained: 0 });
    }

    const xpGained = Math.round(lesson.xpReward * (body.quizCorrect === 1 ? 1 : 0.7));

    await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId: lesson.id } },
      create: { userId, lessonId: lesson.id, completed: true, completedAt: new Date() },
      update: { completed: true, completedAt: new Date() },
    });

    await prisma.studentProfile.update({
      where: { userId },
      data: { lastLessonId: lesson.id },
    });

    await touchStreak(userId);
    const xpResult = await addXp(userId, xpGained);

    // Recompute course percentage
    const totalLessons = await prisma.lesson.count({ where: { courseId: lesson.courseId } });
    const doneLessons = await prisma.lessonProgress.count({
      where: { userId, completed: true, lesson: { courseId: lesson.courseId } },
    });
    const percentage = totalLessons === 0 ? 0 : Math.round((doneLessons / totalLessons) * 100);
    await prisma.progress.upsert({
      where: { userId_courseId: { userId, courseId: lesson.courseId } },
      create: {
        userId,
        courseId: lesson.courseId,
        percentage,
        completedAt: percentage >= 100 ? new Date() : null,
      },
      update: {
        percentage,
        completedAt: percentage >= 100 ? new Date() : null,
      },
    });

    const newBadges = await evaluateBadges(userId);

    res.json({
      message: 'Dars yakunlandi!',
      xpGained,
      xp: xpResult.xp,
      level: xpResult.level,
      leveledUp: xpResult.leveledUp,
      coursePercentage: percentage,
      newBadges,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
