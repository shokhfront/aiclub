import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame, Zap, ArrowRight, Trophy, BookOpen, Activity, Star } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../store/auth';
import type { Course, ProgressRow, LessonProgressRow, Profile, Badge } from '../types';
import ProgressRing from '../components/ui/ProgressRing';
import WeeklyActivity from '../components/charts/WeeklyActivity';
import LoadingScreen from '../components/ui/LoadingScreen';
import MiniRobot from '../components/three/MiniRobot';

function xpForLevel(level: number): number {
  let total = 0;
  for (let l = 1; l < level; l++) total += Math.round(100 * Math.pow(1.2, l - 1));
  return total;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [lessonProgress, setLessonProgress] = useState<LessonProgressRow[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [activity, setActivity] = useState<{ day: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/courses'),
      api.get('/progress'),
      api.get('/badges'),
    ])
      .then(([c, p, b]) => {
        setCourses(c.data.courses);
        setProgress(p.data.progress);
        setLessonProgress(p.data.lessonProgress);
        setProfile(p.data.profile);
        setBadges(b.data.badges);
        // Build activity from lesson completions (last 7 days)
        const days: { day: string; count: number }[] = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date(Date.now() - i * 86400000);
          const key = d.toISOString().slice(0, 10);
          const count = lessonProgress.filter((lp) => lp.completedAt?.slice(0, 10) === key).length;
          days.push({ day: key, count });
        }
        setActivity(days);
      })
      .finally(() => setLoading(false));
  }, [lessonProgress]);

  if (loading) return <LoadingScreen label="Dashboard yuklanmoqda..." />;

  const lvl = profile?.level ?? user?.level ?? 1;
  const xp = profile?.xp ?? user?.xp ?? 0;
  const streak = profile?.streak ?? user?.streak ?? 0;
  const curLvlXp = xpForLevel(lvl);
  const nextLvlXp = xpForLevel(lvl + 1);
  const lvlProgress = Math.min(100, Math.round(((xp - curLvlXp) / Math.max(1, nextLvlXp - curLvlXp)) * 100));

  const pctFor = (courseId: string) => progress.find((p) => p.courseId === courseId)?.percentage ?? 0;
  const recentBadges = badges.slice(0, 4);
  const lastLesson = profile?.lastLessonId;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      {/* Greeting */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="section-title text-3xl sm:text-4xl">
            Salom, <span className="text-gradient">{user?.name}</span>! 👋
          </h1>
          <p className="text-slate-400 mt-2">Bugun ham kod olamida yangi yutuqlar kutmoqda!</p>
        </div>
        <div className="flex gap-3">
          <Link to="/courses" className="btn-secondary">
            <BookOpen size={16} /> Kurslar
          </Link>
          {lastLesson && (
            <Link to={`/lessons/${lastLesson}`} className="btn-primary">
              Davom etish <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            icon: <Star size={18} className="text-amber-400" />,
            label: 'Daraja',
            value: lvl,
            sub: `${lvlProgress}% keyingiga`,
            ring: lvlProgress,
            color: '#FBBF24',
          },
          {
            icon: <Zap size={18} className="text-primary" />,
            label: 'XP',
            value: xp,
            sub: `${nextLvlXp - xp} XP keyingi daraja`,
            ring: lvlProgress,
            color: '#3B82F6',
          },
          {
            icon: <Flame size={18} className="text-pink-neon" />,
            label: 'Streak',
            value: `${streak} kun`,
            sub: streak >= 7 ? 'Ajoyib seria!' : 'Har kuni keling!',
            ring: Math.min(100, streak * 14),
            color: '#F472B6',
          },
          {
            icon: <Trophy size={18} className="text-secondary" />,
            label: 'Nishonlar',
            value: badges.length,
            sub: `${9 - badges.length} tasi qoldi`,
            ring: Math.round((badges.length / 9) * 100),
            color: '#06B6D4',
          },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass rounded-3xl p-5 flex items-center gap-4"
          >
            <ProgressRing value={s.ring} size={58} stroke={5} color={s.color}>
              {s.icon}
            </ProgressRing>
            <div>
              <p className="text-xs text-slate-500">{s.label}</p>
              <p className="font-display text-2xl font-bold">{s.value}</p>
              <p className="text-[11px] text-slate-500">{s.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Course progress */}
        <div className="lg:col-span-2 space-y-5">
          <div className="glass rounded-4xl p-7">
            <h2 className="section-title text-lg mb-5 flex items-center gap-2">
              <BookOpen size={19} className="text-primary" /> Kurslar progressi
            </h2>
            <div className="space-y-5">
              {courses.map((c) => {
                const pct = pctFor(c.id);
                return (
                  <div key={c.id}>
                    <div className="flex items-center justify-between mb-2">
                      <Link to={`/courses/${c.slug}`} className="flex items-center gap-2.5 text-sm font-medium hover:text-primary transition-colors">
                        <span className="text-xl">{c.icon}</span> {c.title}
                      </Link>
                      <span className="text-xs font-bold" style={{ color: c.color }}>
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/6 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${c.color}, ${c.color}88)`, boxShadow: `0 0 12px ${c.color}55` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly activity */}
          <div className="glass rounded-4xl p-7">
            <h2 className="section-title text-lg mb-4 flex items-center gap-2">
              <Activity size={19} className="text-secondary" /> Haftalik faollik
            </h2>
            <WeeklyActivity data={activity} height={220} dataKey="count" xKey="day" color="#06B6D4" />
          </div>
        </div>

        {/* Badges sidebar */}
        <div className="space-y-5">
          <div className="glass rounded-4xl p-7">
            <div className="flex items-center justify-between mb-5">
              <h2 className="section-title text-lg">Nishonlarim</h2>
              <Link to="/achievements" className="text-xs text-primary hover:underline">
                Barchasi →
              </Link>
            </div>
            {recentBadges.length === 0 ? (
              <div>
                <MiniRobot height={170} />
                <p className="text-sm text-slate-500 text-center -mt-2">
                  Hali nishon yo‘q. Birinchi darsni tugatib, birinchi nishoningizni oling! 🚀
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {recentBadges.map((b) => (
                  <motion.div
                    key={b.id}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-gradient-to-b from-amber-500/18 to-transparent border border-white/8 rounded-2xl p-4 text-center hover:-translate-y-1 transition-transform"
                  >
                    <span className="text-3xl block mb-1.5">{b.icon}</span>
                    <p className="text-[11px] font-semibold leading-tight">{b.title}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Level card */}
          <div className="glass rounded-4xl p-7 relative overflow-hidden">
            <div className="absolute -top-14 -right-14 w-44 h-44 bg-violet-neon/20 rounded-full blur-3xl" />
            <p className="text-sm text-slate-400 mb-1">Sening darajang</p>
            <p className="font-display text-5xl font-bold text-gradient mb-4">{lvl}</p>
            <div className="h-3 rounded-full bg-white/8 overflow-hidden mb-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${lvlProgress}%` }}
                transition={{ duration: 1 }}
                className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-violet-neon"
              />
            </div>
            <p className="text-xs text-slate-500">
              {xp} / {nextLvlXp} XP — daraja {lvl + 1} gacha
            </p>
            <Link to="/leaderboard" className="btn-secondary w-full justify-center mt-5 text-sm">
              <Trophy size={15} /> Reytingda o‘zingni ko‘r
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
