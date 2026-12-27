/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ISMLAR = [
  'Shohruh', 'Aziza', 'Javohir', 'Madina', 'Bekzod', 'Nilufar', 'Amir', 'Zarina',
  'Doniyor', 'Kamola', 'Sardor', 'Laylo', 'Ulugbek', 'Malika', 'Rustam', 'Sevinch',
  'Islom', 'Dilnoza', 'Abdulaziz', 'Shahzoda', 'Temur', 'Gulnora', 'Farrux', 'Oysha',
  'Anvar', 'Robiya', 'Jahongir', 'Sumayya', 'Doston', 'Nodira',
];

const FAMILIYA = ['Aliyev', 'Karimov', 'Rahimova', 'Toshpulatov', 'Yusupova', 'Nazarov', 'Ergasheva', 'Sultonov'];

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick<T>(arr: T[]): T {
  return arr[rand(0, arr.length - 1)];
}
function daysAgo(d: number) {
  return new Date(Date.now() - d * 86400000);
}

export async function seedDemo() {
  console.log('🌱 Demo o\u2019quvchilar yaratilmoqda...');

  const courses = await prisma.course.findMany({ include: { lessons: true } });
  if (courses.length === 0) throw new Error('Avval "npm run seed" ni ishga tushiring (kurslar kerak)');

  const bcrypt = (await import('bcryptjs')).default;
  const pass = await bcrypt.hash('demo1234', 10);

  let created = 0;
  for (let i = 0; i < 128; i++) {
    const name = `${pick(ISMLAR)} ${pick(FAMILIYA)}`;
    const email = `demo${i}@aicodeclub.uz`;
    const joinedDaysAgo = rand(2, 60);

    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        name,
        email,
        password: pass,
        emailVerified: true,
        createdAt: daysAgo(joinedDaysAgo),
        profile: {
          create: { lastLogin: daysAgo(rand(0, 10)) },
        },
      },
    });

    // Each student studies 1-4 courses
    const courseCount = rand(1, 4);
    const shuffled = [...courses].sort(() => Math.random() - 0.5).slice(0, courseCount);

    let totalXp = 0;
    for (const course of shuffled) {
      const pct = rand(10, 100);
      const doneCount = Math.round((pct / 100) * course.lessons.length);
      const done = course.lessons.slice(0, doneCount);
      for (const lesson of done) {
        await prisma.lessonProgress.upsert({
          where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
          update: { completed: true, completedAt: daysAgo(rand(0, joinedDaysAgo)) },
          create: { userId: user.id, lessonId: lesson.id, completed: true, completedAt: daysAgo(rand(0, joinedDaysAgo)) },
        });
        totalXp += lesson.xpReward;
      }
      await prisma.progress.upsert({
        where: { userId_courseId: { userId: user.id, courseId: course.id } },
        update: { percentage: pct, completedAt: pct >= 100 ? daysAgo(rand(0, 10)) : null },
        create: {
          userId: user.id,
          courseId: course.id,
          percentage: pct,
          completedAt: pct >= 100 ? daysAgo(rand(0, 10)) : null,
        },
      });
    }

    // Typing results
    const typingCount = rand(0, 6);
    for (let t = 0; t < typingCount; t++) {
      await prisma.typingResult.create({
        data: {
          userId: user.id,
          wpm: rand(18, 72),
          accuracy: rand(70, 99) + Math.random(),
          level: rand(1, 10),
          createdAt: daysAgo(rand(0, joinedDaysAgo)),
        },
      });
    }

    // Profile
    const level = Math.max(1, Math.floor(totalXp / 200) + 1);
    await prisma.studentProfile.update({
      where: { userId: user.id },
      data: {
        xp: totalXp,
        level,
        streak: rand(0, 12),
      },
    });

    created++;
    if (created % 20 === 0) console.log(`  ${created} ta o\u2019quvchi tayyor...`);
  }

  // A few badges for the demo hero student
  const shohruh = await prisma.user.findUnique({ where: { email: 'shohruh@aicodeclub.uz' } });
  if (shohruh) {
    const badges = [
      { badgeId: 'first_website', title: 'First Website', description: 'HTML kursini to\u2019liq tugatdingiz — birinchi saytingiz tayyor! 🏆', icon: '🏆' },
      { badgeId: 'ai_beginner', title: 'AI Beginner', description: 'AI kursini boshladingiz — sun\u2019iy intellekt olamiga birinchi qadam! 🤖', icon: '🤖' },
      { badgeId: 'streak_7', title: '7 Day Streak', description: '7 kun ketma-ket qatnashdingiz — zo\u2019r disciplinа! 🎯', icon: '🎯' },
    ];
    for (const b of badges) {
      await prisma.badge.upsert({
        where: { userId_badgeId: { userId: shohruh.id, badgeId: b.badgeId } },
        update: {},
        create: { userId: shohruh.id, ...b },
      });
    }
  }

  console.log(`✅ ${created} demo o\u2019quvchi yaratildi! (parol: demo1234)`);
}

seedDemo()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
