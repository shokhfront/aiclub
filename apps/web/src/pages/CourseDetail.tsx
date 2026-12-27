import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock, Zap } from 'lucide-react';
import { api } from '../lib/api';
import type { CourseDetail, LessonProgressRow } from '../types';
import { useAuth } from '../store/auth';
import LoadingScreen from '../components/ui/LoadingScreen';
import ProgressRing from '../components/ui/ProgressRing';

export default function CourseDetail() {
  const { slug } = useParams();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [lessonProgress, setLessonProgress] = useState<LessonProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useAuth((s) => s.user);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/courses/${slug}`),
      user ? api.get('/progress').catch(() => null) : Promise.resolve(null),
    ])
      .then(([c, p]) => {
        setCourse(c.data.course);
        if (p?.data) setLessonProgress(p.data.lessonProgress);
      })
      .finally(() => setLoading(false));
  }, [slug, user]);

  if (loading) return <LoadingScreen label="Kurs yuklanmoqda..." />;
  if (!course)
    return (
      <div className="pt-40 text-center text-slate-400">
        Kurs topilmadi. <Link to="/courses" className="text-primary hover:underline">Kurslarga qaytish</Link>
      </div>
    );

  const done = (lessonId: string) => lessonProgress.some((lp) => lp.lessonId === lessonId && lp.completed);
  const totalXp = course.lessons.reduce((a, l) => a + l.xpReward, 0);
  const pct = course.lessons.length ? Math.round((course.lessons.filter((l) => done(l.id)).length / course.lessons.length) * 100) : 0;
  const firstUndone = course.lessons.find((l) => !done(l.id));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft size={15} /> Barcha kurslar
      </Link>

      {/* Hero card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-4xl p-8 relative overflow-hidden mb-8"
      >
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-25" style={{ background: course.color }} />
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 relative">
          <span className="text-7xl animate-float inline-block">{course.icon}</span>
          <div className="flex-1">
            <h1 className="section-title text-3xl mb-2">{course.title}</h1>
            <p className="text-slate-400 leading-relaxed max-w-xl">{course.description}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-xs px-3 py-1.5 rounded-full bg-white/6 text-slate-300 flex items-center gap-1.5">
                <Clock size={12} /> {course.lessons.length} dars
              </span>
              <span className="text-xs px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-300 flex items-center gap-1.5">
                <Zap size={12} /> {totalXp} XP
              </span>
            </div>
          </div>
          <ProgressRing value={pct} size={96} stroke={8} color={course.color}>
            <div className="text-center">
              <p className="font-display font-bold text-xl">{pct}%</p>
              <p className="text-[10px] text-slate-500">tugallandi</p>
            </div>
          </ProgressRing>
        </div>
        {user && firstUndone && (
          <Link to={`/lessons/${firstUndone.id}`} className="btn-primary mt-6 relative">
            {pct > 0 ? 'Davom etish' : 'Boshlash'} <ArrowRight size={16} />
          </Link>
        )}
        {!user && (
          <Link to="/register" className="btn-primary mt-6 relative">
            Boshlash uchun ro‘yxatdan o‘tish <ArrowRight size={16} />
          </Link>
        )}
      </motion.div>

      {/* Lesson list */}
      <h2 className="section-title text-xl mb-4">Darslar</h2>
      <div className="space-y-3">
        {course.lessons.map((l, i) => {
          const isDone = done(l.id);
          return (
            <motion.div
              key={l.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
            >
              <Link
                to={`/lessons/${l.id}`}
                className={`glass card-hover rounded-2xl p-5 flex items-center gap-4 group ${
                  isDone ? 'opacity-75' : ''
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${
                    isDone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/6 text-slate-400'
                  }`}
                >
                  {isDone ? <CheckCircle2 size={20} /> : <Circle size={18} />}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {i + 1}. {l.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                    <Zap size={11} className="text-amber-400" /> {l.xpReward} XP
                    {l.videoUrl ? ' • 🎬 Video' : ' • 📖 Matn'}
                    {l.quiz === null || l.quiz === undefined ? '' : ' • 🧠 Quiz'}
                  </p>
                </div>
                <ArrowRight size={17} className="text-slate-500 group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
