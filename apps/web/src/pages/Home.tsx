import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, PlayCircle, Sparkles, Code2, Gamepad2, Trophy, BrainCircuit, Users, Zap, Keyboard } from 'lucide-react';
import { api } from '../lib/api';
import type { Course } from '../types';
import SectionHeading from '../components/ui/SectionHeading';
import ProgressRing from '../components/ui/ProgressRing';
import { useGsapReveal } from '../hooks/useGsapReveal';

const HeroScene = lazy(() => import('../components/three/HeroScene'));
const HeroFallback = () => (
  <div className="h-full min-h-[420px] rounded-4xl glass grid place-items-center">
    <div className="text-center animate-float">
      <div className="text-7xl mb-3">🦊🐼🐱</div>
      <p className="text-slate-400 text-sm">3D sahifa yuklanmoqda...</p>
    </div>
  </div>
);

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
};

// Yumshoq, zamonaviy easing — butun sayt bo'ylab bir xil hissiyot
const EASE = [0.22, 1, 0.36, 1] as const;

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([]);
  const reveal = useGsapReveal<HTMLDivElement>();

  useEffect(() => {
    api
      .get('/courses')
      .then((r) => setCourses(r.data.courses))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* ================= HERO ================= */}
      <section className="relative min-h-screen flex items-center pt-24 pb-10 overflow-hidden">
        <div className="absolute inset-0 bg-grid" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full grid lg:grid-cols-2 gap-10 items-center relative z-10">
          <div>
            <motion.div {...fadeUp} transition={{ duration: 0.7, ease: EASE }}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold text-secondary mb-6">
                <Sparkles size={14} /> O‘zbekistonda birinchi 3D kod akademiyasi
              </span>
            </motion.div>

            <motion.h1
              {...fadeUp}
              transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
              className="section-title text-5xl sm:text-6xl xl:text-7xl leading-[1.05]"
            >
              Kelajakni <span className="text-gradient">kod bilan</span>
              <br />
              yarat! 🚀
            </motion.h1>

            <motion.p {...fadeUp} transition={{ duration: 0.8, delay: 0.22, ease: EASE }} className="mt-6 text-lg text-slate-400 leading-relaxed max-w-lg">
              HTML, CSS, JavaScript va AI‘ni kichkina do‘stlaring yordamida o‘rgan. O‘ynab-o‘ynab kod yoz,
              XP to‘pla, nishonlar ol — hammasi o‘zbek tilida!
            </motion.p>

            <motion.div {...fadeUp} transition={{ duration: 0.8, delay: 0.34, ease: EASE }} className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/register" className="btn-primary text-base">
                O‘rganishni boshlash <ArrowRight size={18} />
              </Link>
              <a href="#qanday" className="btn-secondary text-base">
                <PlayCircle size={18} /> Qanday ishlaydi?
              </a>
            </motion.div>

            <motion.div {...fadeUp} transition={{ duration: 0.8, delay: 0.46, ease: EASE }} className="mt-10 flex items-center gap-8">
              {[
                { n: '6 ta', l: 'interaktiv kurs' },
                { n: '20+', l: 'dars va topshiriq' },
                { n: '10–18', l: 'yosh guruhi' },
              ].map((s) => (
                <div key={s.l}>
                  <p className="font-display text-2xl font-bold text-gradient">{s.n}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{s.l}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* 3D scene */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
            className="h-[440px] sm:h-[540px] lg:h-[620px] relative"
          >
            <Suspense fallback={<HeroFallback />}>
              <HeroScene />
            </Suspense>
          </motion.div>
        </div>

        {/* scroll hint */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-slate-500 text-xs"
        >
          ↓ Pastga suring
        </motion.div>
      </section>

      {/* ================= FEATURES ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24" id="qanday" ref={reveal}>
        <SectionHeading
          eyebrow="Qanday ishlaydi?"
          title="O‘rganish — bu o‘yinga o‘xshaydi"
          subtitle="Har bir dars — hikoya, har bir topshiriq — jangovar vazifa, har bir nishon — g‘alaba. Mana shunday o‘rganamiz:"
        />
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: <Code2 className="text-primary" size={26} />,
              t: 'Kod yozib o‘rgan',
              d: 'Har bir darsda brauzer ichida jonli kod yozasiz. Natijani bir zumda ko‘rasiz — kitob emas, amaliyot!',
              c: 'from-primary/20 to-secondary/10',
            },
            {
              icon: <Gamepad2 className="text-violet-neon" size={26} />,
              t: 'O‘yin kabi qiziq',
              d: 'XP, darajalar, streak va nishonlar. Panda va Tuzoq do‘stlaringiz sizni kutmoqda — hech qachon zerikarsiz.',
              c: 'from-violet-neon/20 to-pink-neon/10',
            },
            {
              icon: <BrainCircuit className="text-secondary" size={26} />,
              t: 'AI bilan birga',
              d: 'Prompt yozishni, chatbot yaratishni va sun‘iy intellekt bilan do‘stlashishni o‘rganing — kelajak ko‘nikmasi.',
              c: 'from-secondary/20 to-primary/10',
            },
          ].map((f, i) => (
            <motion.div
              key={f.t}
              data-reveal
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.12, ease: EASE }}
              className="glass card-hover rounded-3xl p-7"
            >
              <div className={`w-13 h-13 w-[52px] h-[52px] rounded-2xl bg-gradient-to-br ${f.c} grid place-items-center mb-5`}>
                {f.icon}
              </div>
              <h3 className="font-display text-xl font-semibold mb-2.5">{f.t}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= COURSES PREVIEW ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16" ref={reveal}>
        <SectionHeading
          eyebrow="Kurslar"
          title="Sening Coding Sarguzashting"
          subtitle="Har bir kurs — alohida dunyo. Ustozlaring: Tuzoq (HTML), Panda (CSS), Mushuk (JS), Robot (AI) va Penguen (Typing)."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((c, i) => (
            <motion.div
              key={c.id}
              data-reveal
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.1, ease: EASE }}
            >
              <Link
                to={`/courses/${c.slug}`}
                className="glass card-hover rounded-3xl p-6 flex flex-col h-full group"
              >
                <div className="flex items-start justify-between mb-4">
                  <span className="text-4xl group-hover:scale-110 transition-transform inline-block">{c.icon}</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-white/6 text-slate-400">{c._count?.lessons ?? 0} dars</span>
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{c.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed flex-1 line-clamp-3">{c.description}</p>
                <div className="mt-5 flex items-center justify-between">
                  <ProgressRing value={0} size={44} stroke={5} color={c.color}>
                    <span className="text-[10px] text-slate-400 font-semibold">0%</span>
                  </ProgressRing>
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:gap-2.5 transition-all">
                    Boshlash <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link to="/courses" className="btn-secondary">
            Barcha kurslarni ko‘rish <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ================= GAMIFICATION SHOWCASE ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24" ref={reveal}>
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div data-reveal>
            <SectionHeading
              center={false}
              eyebrow="Gamifikatsiya"
              title="XP to‘pla, darajadan o‘s, nishon ol! 🏆"
              subtitle="Har bir yutuq — bayram. Dars tugatsangiz XP, quiz to‘g‘ri javobsiz bonus, ketma-ket kunlar uchun streak 🔥."
            />
            <ul className="space-y-4">
              {[
                { icon: <Zap size={18} className="text-amber-400" />, t: 'XP va darajalar', d: 'Har dars — XP. Har daraja — yangi imkoniyat.' },
                { icon: <Trophy size={18} className="text-violet-soft" />, t: '9 xil nishon', d: 'First Website, Typing Master, 7 Day Streak va boshqalar.' },
                { icon: <Users size={18} className="text-secondary" />, t: 'Do‘stlar reytingi', d: 'Haftalik va umumiy reytingda raqobat qil — do‘stlaringdan oldinda bo‘l!' },
                { icon: <Keyboard size={18} className="text-pink-neon" />, t: 'Typing Arena', d: 'Penguen bilan tez yozishni mashq qil, WPM reytingga chiq.' },
              ].map((f) => (
                <li key={f.t} className="flex gap-4 items-start">
                  <span className="w-10 h-10 rounded-xl glass grid place-items-center shrink-0">{f.icon}</span>
                  <div>
                    <p className="font-semibold">{f.t}</p>
                    <p className="text-sm text-slate-400">{f.d}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link to="/achievements" className="btn-primary mt-8">
              Yutuqlarni ko‘rish <ArrowRight size={16} />
            </Link>
          </div>

          {/* Badge showcase card */}
          <div data-reveal className="relative">
            <div className="glass rounded-4xl p-8 relative overflow-hidden">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-violet-neon/20 rounded-full blur-3xl" />
              <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-secondary/15 rounded-full blur-3xl" />
              <p className="font-display font-semibold text-lg mb-6">Nishonlar kolleksiyasi</p>
              <div className="grid grid-cols-3 gap-5">
                {[
                  { i: '🏆', t: 'First Website', c: 'from-amber-500/25' },
                  { i: '⚡', t: 'JS Explorer', c: 'from-yellow-500/25' },
                  { i: '🤖', t: 'AI Beginner', c: 'from-violet-500/25' },
                  { i: '⌨️', t: 'Typing Master', c: 'from-cyan-500/25' },
                  { i: '🎯', t: '7 Day Streak', c: 'from-pink-500/25' },
                  { i: '💎', t: 'XP Yig‘uvchi', c: 'from-blue-500/25' },
                ].map((b) => (
                  <div
                    key={b.t}
                    className={`bg-gradient-to-b ${b.c} to-transparent rounded-2xl p-4 text-center border border-white/8 hover:border-primary/40 hover:-translate-y-1 transition-all cursor-default`}
                  >
                    <span className="text-3xl block mb-2">{b.i}</span>
                    <span className="text-[11px] text-slate-300 font-medium leading-tight block">{b.t}</span>
                  </div>
                ))}
              </div>
              <div className="mt-7 glass rounded-2xl p-4 flex items-center gap-4">
                <span className="text-2xl">🔥</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">7 kunlik streak</p>
                  <div className="h-2 rounded-full bg-white/8 mt-1.5 overflow-hidden">
                    <div className="h-full w-[70%] rounded-full bg-gradient-to-r from-amber-500 to-pink-neon" />
                  </div>
                </div>
                <span className="text-xs text-slate-400">70%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16" ref={reveal}>
        <SectionHeading eyebrow="Fikrlar" title="O‘quvchilar nima deydi?" />
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { n: 'Shohruh, 12 yosh', e: '🦊', q: 'Tuzoq ustoz menga HTML’ni o‘ynatib o‘rgatdi. Birinchi saytimni yaratganimda nishon oldim — juda sodiq bo‘ldim!' },
            { n: 'Madina, 14 yosh', e: '🐼', q: 'CSS Panda bilan ranglar qanday ishlashini o‘rgandim. Endi do‘stlarimga sayt qilib beraman. XP yig‘ish zo‘r!' },
            { n: 'Javohir, 16 yosh', e: '🤖', q: 'AI kursida chatbot yozdim! Endi prompt yozishni yaxshi bilaman. Bu kelajak ko‘nikmasi deb o‘ylayman.' },
          ].map((t, i) => (
            <motion.div
              key={t.n}
              data-reveal
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }}
              className="glass card-hover rounded-3xl p-7"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary/30 to-violet-neon/30 grid place-items-center text-xl">
                  {t.e}
                </span>
                <p className="font-semibold text-sm">{t.n}</p>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">“{t.q}”</p>
              <div className="flex gap-1 mt-4 text-amber-400">{'★★★★★'}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-24" ref={reveal}>
        <div data-reveal className="relative rounded-4xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/25 via-violet-neon/20 to-secondary/20" />
          <div className="absolute inset-0 bg-grid" />
          <div className="relative glass-strong rounded-4xl px-8 py-16 text-center">
            <h2 className="section-title text-3xl sm:text-5xl mb-4">
              Kod olamiga <span className="text-gradient">birinchi qadamni</span> tashla!
            </h2>
            <p className="text-slate-300 max-w-xl mx-auto mb-9">
              Ro‘yxatdan o‘t — 30 soniya. Birinchi dars — bepul. Kichkina do‘stlaring kutmoqda! 🦊🐼🐱🤖🐧
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/register" className="btn-primary text-base">
                Bepul boshlash <ArrowRight size={18} />
              </Link>
              <Link to="/courses" className="btn-secondary text-base">
                Kurslarni ko‘rish
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
