import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Trophy, Zap, Timer, Target, Keyboard } from 'lucide-react';
import { toast } from 'sonner';
import { lazy, Suspense } from 'react';
import { api, apiError } from '../lib/api';
import { useAuth } from '../store/auth';
import { useBuddy } from '../store/buddy';
import { BuddyBubble } from '../components/three/BuddyStage';
import type { TypingResult, TypingLeaderboardRow } from '../types';

const PenguinTypingScene = lazy(() => import('../components/three/PenguinTypingScene'));

/* ---------- Uzbek typing texts by level (1–10) ---------- */

const TEXTS: Record<number, string[]> = {
  1: ['salom dunyo', 'men yaxshi kormen', 'bular juda zo r', 'meni ismim aziz'],
  2: ['bugun havo chiroyli', 'kitob o qish yaxshi', 'maktabda dars bor', 'men shaharda yashayman'],
  3: ['Kompyuter yangi avlod texnologiyasi', 'Internet orqali bilim olish mumkin', 'Har kuni mashq qilsang natija keladi', 'Saboqni diqqat bilan tingla'],
  4: ['Dasturlash — bu kelajak tili hisoblanadi.', 'Yaxshi dasturchi doim o zini rivojlantiradi.', 'Kichik qadamlar katta natijalarga olib keladi.', 'Algoritm — bu bosqichma bosqich ko rsatma.'],
  5: ['JavaScript dunyoda eng mashhur dasturlash tillaridan biri.', 'Veb-sayt yaratish uchun HTML, CSS va JS kerak bo ladi.', 'Sun yiy intellekt insoniyatga yordam beradi.', 'Har bir xato — bu yangi imkoniyat va saboq.'],
  6: ['Umumiy tipdagi ma lumotlar bazasi murakkab so rovlarni bajardi.', 'Klaviaturada tez yozish dasturchining muhim ko nikmasi.', 'Matematika va mantiq dasturlashning poydevori hisoblanadi.', 'Zamonaviy texnologiyalar har kuni o zgarib bormoqda.'],
  7: ['O zbekistonda yosh dasturchilarni tayyorlash davlat siyosati darajasida qo llab quvvatlanmoqda.', 'Sun yiy intellekt ta lim tizimiga jiddiy kirib bormoqda va bu jarayonni tezlashtirish kerak.', 'Dasturlashni o rganish uchun faqat ingliz tili bilimlari yetarli emas — mantiq ham muhim.'],
  8: ['Veb-dasturlashning kelajagi interaktiv va animatsion texnologiyalarga asoslangan bo ladi, chunki foydalanuvchilar sifatli kontentni talab qilmoqda.', 'Ma lumotlar tahlili va sun yiy intellekt yordamida ta lim sifatini oshirish mumkin.', 'Har bir dasturchi o zining birinchi loyihasini yaratganda katta mamnuniyat his qiladi.'],
  9: ['Funksional dasturlash paradigmalarini chuqur o rganish, murakkab algoritmlarni samarali amalga oshirish va katta loyihalarni boshqarish ko nikmalarini rivojlantirishni talab qiladi.', 'Zamonaviy veb-texnologiyalar stack i: React, TypeScript, Node.js va bulutli ma lumotlar bazalari.', 'Sun yiy intellekt modellarini o qitish uchun katta hajmdagi toza ma lumotlar kerak.'],
  10: ['Rekursiv algoritmlarning murakkabligini baholash, katta ma lumotlar to plamlarida qidiruv va saralash algoritmlarining samaradorligini solishtirish, hamda tizim arxitekturasi tamoyillarini chuqur tushunish — professional dasturchining asosiy ko nikmalari hisoblanadi.', 'Distributiv tizimlarda xatoliklarga chidamliligi yuqori bo lgan arxitekturalarni loyihalash uchun asinxron xabar almashish protokollari, konsensus algoritmlari va to liq holatni tiklash mexanizmlarini bilarish zarur.'],
};

const LEVEL_META = [
  { level: 1, name: 'Boshlang ich', min: 0 },
  { level: 2, name: 'Yangi yo lanuvchi', min: 10 },
  { level: 3, name: 'Sinovchi', min: 18 },
  { level: 4, name: 'Tezkor', min: 25 },
  { level: 5, name: 'Mahoratli', min: 32 },
  { level: 6, name: 'Mutaxassis', min: 40 },
  { level: 7, name: 'Ekspert', min: 48 },
  { level: 8, name: 'Usta', min: 56 },
  { level: 9, name: 'Grandmaster', min: 65 },
  { level: 10, name: 'Legenda', min: 75 },
];

function levelForWpm(wpm: number): number {
  let lvl = 1;
  for (const m of LEVEL_META) if (wpm >= m.min) lvl = m.level;
  return Math.min(10, lvl + 1);
}

type Phase = 'idle' | 'running' | 'done';

export default function Typing() {
  const { user, setUser } = useAuth();
  const react = useBuddy((s) => s.react);
  const [phase, setPhase] = useState<Phase>('idle');
  const [input, setInput] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(1);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [best, setBest] = useState<TypingResult | null>(null);
  const [results, setResults] = useState<TypingResult[]>([]);
  const [board, setBoard] = useState<TypingLeaderboardRow[]>([]);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevLenRef = useRef(0);

  const targetText = useMemo(() => {
    const arr = TEXTS[Math.min(10, level)] ?? TEXTS[1];
    return arr[Math.floor(Math.random() * arr.length)];
  }, [level, phase === 'done']); // eslint-disable-line react-hooks/exhaustive-deps

  const refreshData = useCallback(() => {
    api.get('/typing/leaderboard').then((r) => setBoard(r.data.leaderboard.slice(0, 8)));
    if (!user) return;
    api.get('/typing').then((r) => {
      setBest(r.data.best);
      setResults(r.data.results.slice(0, 5));
    });
  }, [user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Timer
  useEffect(() => {
    if (phase !== 'running') return;
    const iv = setInterval(() => {
      if (startTime) setElapsed((Date.now() - startTime) / 1000);
    }, 200);
    return () => clearInterval(iv);
  }, [phase, startTime]);

  const finish = useCallback(
    async (finalWpm: number, finalAcc: number) => {
      setPhase('done');
      react('cheer', `${finalWpm} WPM! 🎉`, 3200);
      if (!user) return;
      setSaving(true);
      try {
        const res = await api.post('/typing', { wpm: Math.round(finalWpm), accuracy: Math.round(finalAcc), level });
        toast.success(`+${res.data.xpGained} XP! Natijangiz saqlandi ✨`);
        setUser({ ...user, xp: res.data.xp, level: res.data.level });
        if (res.data.newBadges?.length) toast.success(`🏆 ${res.data.newBadges.join(', ')}`);
        refreshData();
      } catch (err) {
        toast.error(apiError(err));
      } finally {
        setSaving(false);
      }
    },
    [user, level, refreshData, setUser, react]
  );

  const handleChange = (value: string) => {
    if (phase === 'done') return;
    if (phase === 'idle') {
      setPhase('running');
      setStartTime(Date.now());
    }
    // Yangi so'z tugadi → penguen olqishlaydi (haqiqiy yozishda har bir belgi
    // alohida event beradi; prevLenRef o'tgan handler uzunligini saqlaydi)
    if (value.endsWith(' ') && value.length > prevLenRef.current && !inputRef.current?.value.slice(0, -1).endsWith(' ')) {
      const s = useBuddy.getState();
      const typedAllCorrect = [...value].every((c, i) => c === targetText[i] || c === ' ');
      if (s.mood === 'idle') {
        react(typedAllCorrect ? 'clap' : 'happy', typedAllCorrect ? 'Zo‘r ketyapsan! 👏' : undefined, 1000);
      }
    }
    prevLenRef.current = value.length;
    setInput(value);

    // stats
    const correctChars = [...value].filter((c, i) => c === targetText[i]).length;
    const minutes = Math.max((Date.now() - (startTime ?? Date.now())) / 60000, 0.008);
    const grossWpm = value.length / 5 / minutes;
    const netWpm = Math.max(0, grossWpm - ((value.length - correctChars) / 5) / minutes);
    const acc = value.length ? (correctChars / value.length) * 100 : 100;
    setWpm(Math.round(netWpm));
    setAccuracy(Math.round(acc));

    // Xato kiritilsa — penguen xafa bo'ladi (qisqa)
    const lastIdx = value.length - 1;
    if (lastIdx >= 0 && value[lastIdx] !== targetText[lastIdx] && value[lastIdx] !== ' ') {
      const s = useBuddy.getState();
      if (s.mood === 'idle') react('sad', 'Ehtiyot bo‘l!', 800);
    }

    if (value.length >= targetText.length) {
      finish(Math.round(netWpm), Math.round(acc));
    }
  };

  const restart = (lvl?: number) => {
    setPhase('idle');
    setInput('');
    setStartTime(null);
    setElapsed(0);
    setWpm(0);
    prevLenRef.current = 0;
    setAccuracy(100);
    if (lvl) setLevel(lvl);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  /* ---------- Render ---------- */

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <div className="text-center mb-10">
        <h1 className="section-title text-4xl mb-3">
          Typing <span className="text-gradient">Arena</span> ⌨️
        </h1>
        <p className="text-slate-400">Penguen ustoz bilan tez va xatosiz yozishni mashq qil!</p>
      </div>

      <div className="grid lg:grid-cols-[380px_1fr] gap-8 items-start">
        {/* Left: 3D scene + stats */}
        <div className="space-y-5">
          <div className="glass rounded-4xl p-4 h-[280px] relative">
            <Suspense fallback={<div className="h-full grid place-items-center text-6xl animate-float">🐧</div>}>
              <PenguinTypingScene />
            </Suspense>
            {/* Penguen gapirish pufakchasi + emoji portlashi */}
            <BuddyBubble />
          </div>

          <div className="glass rounded-3xl p-5">
            <p className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Keyboard size={15} className="text-secondary" /> Darajangiz
            </p>
            <div className="grid grid-cols-5 gap-2">
              {LEVEL_META.map((m) => (
                <button
                  key={m.level}
                  onClick={() => restart(m.level)}
                  className={`h-10 rounded-xl text-sm font-bold transition-all ${
                    level === m.level
                      ? 'bg-gradient-to-b from-primary to-secondary text-white shadow-glow-primary'
                      : 'bg-white/6 text-slate-400 hover:bg-white/12'
                  }`}
                  title={m.name}
                >
                  {m.level}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-2.5">
              {LEVEL_META.find((m) => m.level === level)?.name} — {level} daraja matni
            </p>
          </div>

          {best && (
            <div className="glass rounded-3xl p-5 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">Eng yaxshi WPM</p>
                <p className="font-display text-2xl font-bold text-gradient">{best.wpm}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Eng yaxshi aniqlik</p>
                <p className="font-display text-2xl font-bold text-secondary">{Math.round(best.accuracy)}%</p>
              </div>
            </div>
          )}

          {/* Recent results */}
          {results.length > 0 && (
            <div className="glass rounded-3xl p-5">
              <p className="text-sm font-semibold mb-3">Oxirgi natijalar</p>
              <div className="space-y-2">
                {results.map((r) => (
                  <div key={r.id} className="flex items-center justify-between text-xs text-slate-400">
                    <span>{new Date(r.createdAt).toLocaleDateString('uz-UZ')}</span>
                    <span className="font-semibold text-white">{r.wpm} WPM</span>
                    <span>{Math.round(r.accuracy)}%</span>
                    <span className="text-slate-600">L{r.level}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: typing test */}
        <div className="space-y-6">
          {/* Live stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: <Zap size={16} className="text-amber-400" />, label: 'WPM', value: wpm },
              { icon: <Target size={16} className="text-emerald-400" />, label: 'Aniqlik', value: `${accuracy}%` },
              { icon: <Timer size={16} className="text-secondary" />, label: 'Vaqt', value: `${elapsed.toFixed(1)}s` },
            ].map((s) => (
              <div key={s.label} className="glass rounded-2xl p-4 text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 mb-1">
                  {s.icon} {s.label}
                </div>
                <p className="font-display text-2xl font-bold">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Typing box */}
          <motion.div layout className="glass rounded-4xl p-7 relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-48 h-48 bg-secondary/10 rounded-full blur-3xl" />
            <div className="relative">
              <div className="text-lg leading-relaxed font-mono tracking-wide select-none mb-5">
                {[...targetText].map((ch, i) => {
                  const typed = input[i];
                  const state =
                    typed === undefined ? 'pending' : typed === ch ? 'correct' : 'wrong';
                  return (
                    <span
                      key={i}
                      className={
                        state === 'correct'
                          ? 'text-emerald-400'
                          : state === 'wrong'
                            ? 'text-red-400 bg-red-400/15 rounded'
                            : i === input.length && phase === 'running'
                              ? 'bg-primary/30 text-white rounded-sm'
                              : 'text-slate-500'
                      }
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>

              {phase === 'done' ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
                  <span className="text-5xl block mb-3">{wpm >= 50 ? '🏆' : '✨'}</span>
                  <h3 className="section-title text-2xl mb-2">{wpm} WPM • {accuracy}% aniqlik</h3>
                  <p className="text-sm text-slate-400 mb-5">
                    {wpm >= 50
                      ? 'Zo r natija! Typing Master nishoniga yaqinlashdingiz!'
                      : 'Yaxshi! Yana mashq qilsangiz tezroq bo lasiz.'}
                    {saving && <span className="block text-xs mt-1 text-slate-500">Saqlanmoqda...</span>}
                  </p>
                  <button onClick={() => restart()} className="btn-primary">
                    <RotateCcw size={16} /> Yana bir marta
                  </button>
                </motion.div>
              ) : (
                <>
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => handleChange(e.target.value)}
                    disabled={phase !== 'idle' && phase !== 'running'}
                    className="input font-mono text-base"
                    placeholder="Bu yerga yozishni boshlang — taymer avtomatik ishga tushadi!"
                    autoFocus
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-xs text-slate-500">
                      {phase === 'idle' ? '⌨️ Yozishni boshlang' : '⌨️ Davom eting...'} • Daraja {level}/10
                    </p>
                    <button onClick={() => restart()} className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors">
                      <RotateCcw size={13} /> Qayta boshlash
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>

          {/* Leaderboard */}
          <div className="glass rounded-4xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title text-lg flex items-center gap-2">
                <Trophy size={19} className="text-amber-400" /> Tez yozuvchilar reytingi
              </h3>
              <span className="text-xs text-slate-500">eng yaxshi WPM</span>
            </div>
            {board.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">Hali natijalar yo q — birinchi bo ling! 🚀</p>
            ) : (
              <div className="space-y-2">
                {board.map((r) => (
                  <div
                    key={r.userId}
                    className={`flex items-center gap-4 px-4 py-2.5 rounded-xl ${
                      user && r.userId === user.id ? 'bg-primary/15 border border-primary/30' : 'bg-white/4'
                    }`}
                  >
                    <span className={`font-display font-bold w-7 text-center ${r.rank <= 3 ? 'text-amber-400' : 'text-slate-500'}`}>
                      {r.rank}
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/40 to-violet-neon/40 grid place-items-center text-xs font-bold">
                      {r.name.charAt(0)}
                    </span>
                    <span className="flex-1 text-sm font-medium truncate">{r.name}</span>
                    <span className="text-xs text-slate-500">L{r.level}</span>
                    <span className="font-display font-bold text-secondary text-sm">{r.bestWpm} WPM</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
