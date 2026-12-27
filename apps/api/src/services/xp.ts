import { prisma } from '../config/prisma';

export function xpForLevel(level: number): number {
  // Level 1 -> 0 XP, each next level costs 20% more: 100, 220, 364...
  const base = 100;
  const growth = 1.2;
  let total = 0;
  for (let l = 1; l < level; l++) total += Math.round(base * Math.pow(growth, l - 1));
  return total;
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  return level;
}

export interface BadgeDef {
  badgeId: string;
  title: string;
  description: string;
  icon: string;
  test: (ctx: BadgeContext) => boolean;
}

export interface BadgeContext {
  courseCompletion: Record<string, number>; // slug -> percentage
  lessonCount: number;
  xp: number;
  streak: number;
  typingBestWpm: number;
  typingLevel: number;
}

export const BADGE_DEFS: BadgeDef[] = [
  {
    badgeId: 'first_website',
    title: 'First Website',
    description: 'HTML kursini to‘liq tugatdingiz — birinchi saytingiz tayyor! 🏆',
    icon: '🏆',
    test: (c) => (c.courseCompletion['html'] ?? 0) >= 100,
  },
  {
    badgeId: 'js_explorer',
    title: 'JavaScript Explorer',
    description: 'JavaScript kursining 50% dan oshdingiz! ⚡',
    icon: '⚡',
    test: (c) => (c.courseCompletion['javascript'] ?? 0) >= 50,
  },
  {
    badgeId: 'css_artist',
    title: 'CSS Artist',
    description: 'CSS kursining yarmidan oshdingiz — saytlaringiz go‘zallashmoqda! 🎨',
    icon: '🎨',
    test: (c) => (c.courseCompletion['css'] ?? 0) >= 50,
  },
  {
    badgeId: 'ai_beginner',
    title: 'AI Beginner',
    description: 'AI kursini boshladingiz — sun’iy intellekt olamiga birinchi qadam! 🤖',
    icon: '🤖',
    test: (c) => (c.courseCompletion['ai'] ?? 0) >= 10,
  },
  {
    badgeId: 'logic_master',
    title: 'Mantiq Ustasi',
    description: 'Mantiq kursining 50% dan oshdingiz! 🧠',
    icon: '🧠',
    test: (c) => (c.courseCompletion['mantiq'] ?? 0) >= 50,
  },
  {
    badgeId: 'typing_master',
    title: 'Typing Master',
    description: 'Tez yozuv 50+ WPM darajasiga yetdingiz! ⌨️',
    icon: '⌨️',
    test: (c) => c.typingBestWpm >= 50,
  },
  {
    badgeId: 'streak_7',
    title: '7 Day Streak',
    description: '7 kun ketma-ket qatnashdingiz — zo‘r disciplinа! 🎯',
    icon: '🎯',
    test: (c) => c.streak >= 7,
  },
  {
    badgeId: 'lesson_10',
    title: 'Doimiy O‘quvchi',
    description: '10 ta darsni yakunladingiz! 📚',
    icon: '📚',
    test: (c) => c.lessonCount >= 10,
  },
  {
    badgeId: 'xp_500',
    title: 'XP Yig‘uvchi',
    description: '500 XP to‘pladingiz — katta yutuq! 💎',
    icon: '💎',
    test: (c) => c.xp >= 500,
  },
];

export async function buildBadgeContext(userId: string): Promise<BadgeContext> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: {
      profile: true,
      progress: { include: { course: { select: { slug: true } } } },
      _count: { select: { lessonProgress: true, typingResults: true } },
    },
  });

  const courseCompletion: Record<string, number> = {};
  for (const p of user.progress) courseCompletion[p.course.slug] = p.percentage;

  const best = await prisma.typingResult.findFirst({
    where: { userId },
    orderBy: { wpm: 'desc' },
  });

  return {
    courseCompletion,
    lessonCount: user._count.lessonProgress,
    xp: user.profile?.xp ?? 0,
    streak: user.profile?.streak ?? 0,
    typingBestWpm: best?.wpm ?? 0,
    typingLevel: best?.level ?? 1,
  };
}

export async function evaluateBadges(userId: string): Promise<string[]> {
  const ctx = await buildBadgeContext(userId);
  const owned = await prisma.badge.findMany({ where: { userId }, select: { badgeId: true } });
  const ownedIds = new Set(owned.map((b) => b.badgeId));
  const newly: string[] = [];
  for (const def of BADGE_DEFS) {
    if (!ownedIds.has(def.badgeId) && def.test(ctx)) {
      await prisma.badge.create({
        data: {
          userId,
          badgeId: def.badgeId,
          title: def.title,
          description: def.description,
          icon: def.icon,
        },
      });
      newly.push(def.title);
    }
  }
  return newly;
}

export async function addXp(userId: string, amount: number): Promise<{ xp: number; level: number; leveledUp: boolean }> {
  const profile = await prisma.studentProfile.upsert({
    where: { userId },
    create: { userId, xp: amount, level: 1, streak: 0, lastLogin: new Date() },
    update: { xp: { increment: amount } },
  });
  const newLevel = levelFromXp(profile.xp);
  const leveledUp = newLevel > profile.level;
  if (leveledUp) {
    await prisma.studentProfile.update({ where: { userId }, data: { level: newLevel } });
  }
  return { xp: profile.xp, level: newLevel, leveledUp };
}

export async function touchStreak(userId: string): Promise<number> {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const profile = await prisma.studentProfile.upsert({
    where: { userId },
    create: { userId, streak: 1, lastLogin: now },
    update: {},
  });
  const last = new Date(profile.lastLogin);
  const startOfLast = new Date(last.getFullYear(), last.getMonth(), last.getDate());
  const dayDiff = Math.round((startOfToday.getTime() - startOfLast.getTime()) / 86400000);
  let streak = profile.streak;
  if (dayDiff === 1) streak = profile.streak + 1;
  else if (dayDiff > 1) streak = 1;
  if (streak !== profile.streak || dayDiff !== 0) {
    await prisma.studentProfile.update({ where: { userId }, data: { streak, lastLogin: now } });
  }
  return streak;
}
