import { useEffect, useState } from 'react';
import { Users, Activity, Percent, BookOpen } from 'lucide-react';
import { api } from '../../lib/api';
import WeeklyActivity from '../../components/charts/WeeklyActivity';
import LoadingScreen from '../../components/ui/LoadingScreen';

interface Stats {
  totalStudents: number;
  activeStudents7d: number;
  avgProgress: number;
  signupActivity: { day: string; count: number }[];
  completionByCourse: { course: string; count: number }[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get('/admin/stats').then((r) => setStats(r.data));
  }, []);

  if (!stats) return <LoadingScreen label="Statistika yuklanmoqda..." />;

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: <Users size={20} className="text-primary" />, label: 'Jami o‘quvchilar', value: stats.totalStudents, c: 'from-primary/20' },
          { icon: <Activity size={20} className="text-emerald-400" />, label: 'Faol (7 kun)', value: stats.activeStudents7d, c: 'from-emerald-500/20' },
          { icon: <Percent size={20} className="text-violet-soft" />, label: 'O‘rtacha progress', value: `${stats.avgProgress}%`, c: 'from-violet-neon/20' },
        ].map((s) => (
          <div key={s.label} className={`glass rounded-3xl p-6 bg-gradient-to-b ${s.c} to-transparent`}>
            <span className="w-11 h-11 rounded-2xl bg-white/8 grid place-items-center mb-4">{s.icon}</span>
            <p className="font-display text-3xl font-bold">{s.value}</p>
            <p className="text-sm text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Signup activity */}
      <div className="glass rounded-4xl p-7">
        <h2 className="section-title text-lg mb-4">30 kunlik ro‘yxatdan o‘tish faolligi</h2>
        <WeeklyActivity data={stats.signupActivity} height={260} color="#3B82F6" />
      </div>

      {/* Course completions */}
      <div className="glass rounded-4xl p-7">
        <h2 className="section-title text-lg mb-4 flex items-center gap-2">
          <BookOpen size={18} className="text-secondary" /> Kurslarni tugatganlar
        </h2>
        {stats.completionByCourse.length === 0 ? (
          <p className="text-sm text-slate-500">Hali hech kim kursni tugatmagan.</p>
        ) : (
          <div className="space-y-3">
            {stats.completionByCourse.map((c) => {
              const max = Math.max(...stats.completionByCourse.map((x) => x.count), 1);
              return (
                <div key={c.course}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-300">{c.course}</span>
                    <span className="font-bold text-secondary">{c.count}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/6 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-700"
                      style={{ width: `${(c.count / max) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
