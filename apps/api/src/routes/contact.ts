import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';

const router = Router();

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = z
      .object({
        name: z.string().min(2, 'Ismni kiriting').max(60),
        email: z.string().email('Email manzil yaroqsiz'),
        message: z.string().min(10, 'Xabar kamida 10 belgi bo‘lsin').max(2000),
      })
      .parse(req.body);
    await prisma.contactMessage.create({ data: body });
    res.status(201).json({ message: 'Xabaringiz yuborildi! Tez orada javob beramiz. 💌' });
  } catch (err) {
    next(err);
  }
});

export default router;
