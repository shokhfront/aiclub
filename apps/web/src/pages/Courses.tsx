import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen } from 'lucide-react';
import { api } from '../lib/api';
import type { Course, ProgressRow } from '../types';
import { useAuth } from '../store/auth';
import SectionHeading from '../components/ui/SectionHeading';
import ProgressRing from '../components/ui/ProgressRing';
import LoadingScreen from '../components/ui/LoadingScreen';

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useAuth((s) => s.user);

  useEffect(() => {
    Promise.all([
      api.get('/courses'),
      user ? api.get('/progress').catch(() => null) : Promise.resolve(null),
    ])
      .then(([c, p]) => {
        setCourses(c.data.courses);
        if (p?.data) setProgress(p.data.progress);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const pctFor = (courseId: string) => progress.find((p) => p.courseId === courseId)?.percentage ?? 0;

  if (loading) return <LoadingScreen label="Kurslar yuklanmoqda..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <SectionHeading
        eyebrow="Kurslar"
        title="Sening Coding Sarguzashting 🗺️"
        subtitle="Har bir kurs — alohida dunyo. Darslarni ketma-ket tugatib, XP to‘pla va nishonlar yig‘!"
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((c, i) => {
          const pct = pctFor(c.id);
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
            >
              <Link to={`/courses/${c.slug}`} className="glass card-hover rounded-3xl p-6 flex flex-col h-full group relative overflow-hidden">
                <div
                  className="absolute -top-14 -right-14 w-40 h-40 rounded-full blur-3xl opacity-25 group-hover:opacity-40 transition-opacity"
                  style={{ background: c.color }}
                />
                <div className="flex items-start justify-between mb-4 relative">
                  <span className="text-4xl group-hover:scale-110 group-hover:-rotate-6 transition-transform inline-block">{c.icon}</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-white/6 text-slate-400 flex items-center gap-1">
                    <BookOpen size={12} /> {c._count?.lessons ?? 0} dars
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold mb-2 relative">{c.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed flex-1 relative">{c.description}</p>
                <div className="mt-5 flex items-center justify-between relative">
                  <ProgressRing value={pct} size={48} stroke={5} color={c.color}>
                    <span className="text-[10px] font-bold text-slate-300">{pct}%</span>
                  </ProgressRing>
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:gap-2.5 transition-all">
                    {pct > 0 ? 'Davom etish' : 'Boshlash'} <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
