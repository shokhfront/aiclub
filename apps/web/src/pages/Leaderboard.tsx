import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Crown, Medal } from 'lucide-react';
import { api } from '../lib/api';
import type { LeaderboardRow } from '../types';
import { useAuth } from '../store/auth';
import SectionHeading from '../components/ui/SectionHeading';
import LoadingScreen from '../components/ui/LoadingScreen';

export default function Leaderboard() {
  const [range, setRange] = useState<'weekly' | 'all'>('all');
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useAuth((s) => s.user);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/leaderboard?range=${range}`)
      .then((r) => setRows(r.data.leaderboard))
      .finally(() => setLoading(false));
  }, [range]);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <SectionHeading eyebrow="Reyting" title="Eng faol o‘quvchilar 👑" subtitle="XP to‘plab reytingda yuqoriga chiq!" />

      {/* Tabs */}
      <div className="flex gap-2 mb-8 glass rounded-2xl p-1.5 w-fit mx-auto">
        {(
          [
            { id: 'all', label: 'Umumiy' },
            { id: 'weekly', label: 'Bu hafta' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setRange(t.id)}
            className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
              range === t.id ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-glow-primary' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingScreen label="Reyting yuklanmoqda..." />
      ) : rows.length === 0 ? (
        <div className="glass rounded-3xl p-10 text-center text-slate-400">
          Hali ma’lumot yo‘q — birinchi bo‘ling! 🚀
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`glass rounded-2xl p-4 flex items-center gap-4 ${
                user && r.id === user.id ? 'border-primary/45 shadow-glow-primary' : ''
              } ${r.rank === 1 ? 'border-amber-400/35' : ''}`}
            >
              <span className="w-9 h-9 grid place-items-center shrink-0">
                {r.rank === 1 ? (
                  <Crown size={22} className="text-amber-400" />
                ) : r.rank === 2 ? (
                  <Medal size={20} className="text-slate-300" />
                ) : r.rank === 3 ? (
                  <Medal size={20} className="text-amber-600" />
                ) : (
                  <span className="font-display font-bold text-slate-500">{r.rank}</span>
                )}
              </span>
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/40 to-violet-neon/40 grid place-items-center font-bold shrink-0">
                {r.name.charAt(0)}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">
                  {r.name} {user && r.id === user.id && <span className="text-primary text-xs">(sen)</span>}
                </p>
                <p className="text-xs text-slate-500">Daraja {r.level}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display font-bold text-gradient">{r.xp.toLocaleString('uz-UZ')}</p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1 justify-end">
                  <Trophy size={10} className="text-amber-400" /> XP
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
