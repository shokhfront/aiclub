import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { Badge, BadgeDef } from '../types';
import { useAuth } from '../store/auth';
import SectionHeading from '../components/ui/SectionHeading';
import LoadingScreen from '../components/ui/LoadingScreen';

export default function Achievements() {
  const [earned, setEarned] = useState<Badge[]>([]);
  const [defs, setDefs] = useState<BadgeDef[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useAuth((s) => s.user);

  useEffect(() => {
    Promise.all([api.get('/badges/definitions'), user ? api.get('/badges').catch(() => null) : Promise.resolve(null)])
      .then(([d, b]) => {
        setDefs(d.data.definitions);
        if (b?.data) setEarned(b.data.badges);
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <LoadingScreen label="Yutuqlar yuklanmoqda..." />;

  const earnedMap = new Map(earned.map((b) => [b.badgeId, b]));
  const total = defs.length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <SectionHeading
        eyebrow="Gamifikatsiya"
        title="Yutuqlar xazinasi 🏆"
        subtitle={
          user
            ? `${earned.length}/${total} nishon yig‘ildi. Har bir nishon — bu sening g‘alabang!`
            : 'Nishonlarni ko‘rmoqchi bo‘lsang ro‘yxatdan o‘t va yig‘a boshla!'
        }
      />

      {/* Progress bar */}
      <div className="glass rounded-3xl p-6 mb-10 flex items-center gap-6">
        <div className="font-display text-4xl font-bold text-gradient whitespace-nowrap">
          {earned.length}/{total}
        </div>
        <div className="flex-1">
          <div className="h-3.5 rounded-full bg-white/8 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${total ? (earned.length / total) * 100 : 0}%` }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-pink-neon to-violet-neon"
            />
          </div>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
            <Sparkles size={12} className="text-amber-400" />
            {earned.length === total ? 'Hammasi yig‘ildi — sen legendasan! 👑' : 'Keyingi nishonga yaqinlashmoqda...'}
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {defs.map((def, i) => {
          const b = earnedMap.get(def.badgeId);
          return (
            <motion.div
              key={def.badgeId}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`glass rounded-3xl p-6 text-center relative overflow-hidden ${
                b ? 'card-hover border-amber-400/25' : 'opacity-55 grayscale'
              }`}
            >
              {b && <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-400/15 rounded-full blur-2xl" />}
              <div className="relative">
                <span className="text-5xl block mb-3">{b ? def.icon : <Lock size={36} className="inline text-slate-500" />}</span>
                <h3 className="font-display font-semibold mb-1.5">{def.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-3">{def.description}</p>
                {b ? (
                  <span className="text-[11px] px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 inline-block">
                    ✓ {new Date(b.earnedAt).toLocaleDateString('uz-UZ')} da olingan
                  </span>
                ) : (
                  <span className="text-[11px] px-3 py-1 rounded-full bg-white/6 text-slate-500 inline-block">Hali olinmagan</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
