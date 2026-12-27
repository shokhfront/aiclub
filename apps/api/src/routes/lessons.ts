import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma, Prisma } from '../config/prisma';
import { HttpError } from '../middleware/error';
import { requireAdmin } from '../middleware/auth';

const router = Router();

const quizSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string().min(3),
      options: z.array(z.string().min(1)).min(2).max(6),
      correct: z.number().int().min(0),
      explanation: z.string().optional(),
    })
  ),
});

const lessonSchema = z.object({
  courseId: z.string().min(10),
  title: z.string().min(3).max(120),
  content: z.string().min(1),
  videoUrl: z.string().url().optional().or(z.literal('')),
  quiz: quizSchema.optional().nullable(),
  xpReward: z.number().int().min(0).max(1000).default(10),
  order: z.number().int().min(0),
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: req.params.id },
      include: {
        course: { select: { id: true, slug: true, title: true, icon: true, color: true } },
      },
    });
    if (!lesson) throw new HttpError(404, 'Dars topilmadi');
    res.json({ lesson });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = lessonSchema.parse(req.body);
    const { quiz, videoUrl, ...rest } = data;
    const lesson = await prisma.lesson.create({
      data: {
        ...rest,
        videoUrl: videoUrl || null,
        quiz: quiz === undefined ? undefined : quiz === null ? Prisma.DbNull : quiz,
      },
    });
    res.status(201).json({ lesson });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = lessonSchema.partial().parse(req.body);
    const { courseId: _c, quiz, videoUrl, ...rest } = data;
    void _c;
    const lesson = await prisma.lesson.update({
      where: { id: req.params.id },
      data: {
        ...rest,
        ...(videoUrl !== undefined ? { videoUrl: videoUrl || null } : {}),
        ...(quiz !== undefined ? { quiz: quiz === null ? Prisma.DbNull : quiz } : {}),
      },
    });
    res.json({ lesson });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.lesson.delete({ where: { id: req.params.id } });
    res.json({ message: 'Dars o‘chirildi' });
  } catch (err) {
    next(err);
  }
});

export default router;
