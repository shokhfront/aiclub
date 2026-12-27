import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { HttpError } from '../middleware/error';
import { requireAdmin } from '../middleware/auth';

const router = Router();

const courseSchema = z.object({
  slug: z.string().min(2).max(40).regex(/^[a-z0-9-]+$/, 'Slug faqat kichik harflar, raqamlar va tire'),
  title: z.string().min(2).max(80),
  description: z.string().min(10).max(500),
  icon: z.string().min(1).max(8),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#3B82F6'),
  order: z.number().int().min(0),
});

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const courses = await prisma.course.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { lessons: true } } },
    });
    res.json({ courses });
  } catch (err) {
    next(err);
  }
});

router.get('/:idOrSlug', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const idOrSlug2 = req.params.idOrSlug;
    const course = await prisma.course.findFirst({
      where: { OR: [{ id: idOrSlug2 }, { slug: idOrSlug2 }] },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
          select: { id: true, title: true, order: true, xpReward: true, videoUrl: true, content: true },
        },
      },
    });
    if (!course) throw new HttpError(404, 'Kurs topilmadi');
    res.json({ course });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = courseSchema.parse(req.body);
    const course = await prisma.course.create({ data });
    res.status(201).json({ course });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = courseSchema.partial().parse(req.body);
    const course = await prisma.course.update({ where: { id: req.params.id }, data });
    res.json({ course });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.course.delete({ where: { id: req.params.id } });
    res.json({ message: 'Kurs o‘chirildi' });
  } catch (err) {
    next(err);
  }
});

export default router;
