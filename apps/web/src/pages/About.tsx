import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Rocket, HeartHandshake, Lightbulb } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import MiniRobot from '../components/three/MiniRobot';

export default function About() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <SectionHeading
        eyebrow="Biz haqimizda"
        title="Biz — kelajak o‘qituvchilari miz 🚀"
        subtitle="AI & Code Club — O‘zbekistondagi maktab o‘quvchilari uchun yaratilgan zamonaviy onlayn akademiya."
      />

      {/* Hero split */}
      <div className="grid lg:grid-cols-2 gap-10 items-center mb-20">
        <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-4xl p-8">
          <h2 className="section-title text-2xl mb-4 flex items-center gap-2.5">
            <Rocket size={22} className="text-primary" /> Missiyamiz
          </h2>
          <p className="text-slate-300 leading-relaxed mb-4">
            Har bir o‘zbekistonlik bolaga — qishloqda bo‘lsa ham, megapolisdа bo‘lsa ham — dunyo darajasidagi
            dasturlash ta’limini olib borish. Biz kod o‘rganishni zerikarli fan emas, balki <strong className="text-white">kashfiyot va o‘yin</strong> sifatida ko‘rsatamiz.
          </p>
          <p className="text-slate-400 text-sm leading-relaxed">
            Platformamiz to‘liq o‘zbek tilida, interaktiv 3D qahramonlar bilan boyitilgan va Duolingo uslubidagi
            gamifikatsiya bilan motivatsiya beradi.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-4xl overflow-hidden">
          <MiniRobot height={300} />
          <p className="text-center text-sm text-slate-400 pb-6 px-6">
            🤖 Robot-do‘stimiz sizni kutmoqda — u ham kod o‘rganadi, ham sizga yordam beradi!
          </p>
        </motion.div>
      </div>

      {/* Values */}
      <div className="grid md:grid-cols-3 gap-6 mb-20">
        {[
          {
            icon: <Lightbulb size={22} className="text-amber-400" />,
            t: 'Amaliyot birinchi',
            d: 'Nazariya 20%, amaliyot 80%. Har bir darsda kod yozasiz, natijani bir zumda ko‘rasiz.',
          },
          {
            icon: <HeartHandshake size={22} className="text-pink-neon" />,
            t: 'Har bir bola uchun',
            d: 'Til to‘siqsiz, qurilmа talabsiz. Laptop yoki telefonda — hammasi ishlaydi.',
          },
          {
            icon: <Rocket size={22} className="text-secondary" />,
            t: 'Kelajakka tayyorlov',
            d: 'AI, coding va mantiq — 2030-yillardagi eng qimmat ko‘nikmalar. Biz bugun boshlaymiz.',
          },
        ].map((v, i) => (
          <motion.div
            key={v.t}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass card-hover rounded-3xl p-7"
          >
            <span className="w-12 h-12 rounded-2xl bg-white/6 grid place-items-center mb-4">{v.icon}</span>
            <h3 className="font-display font-semibold mb-2">{v.t}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{v.d}</p>
          </motion.div>
        ))}
      </div>

      {/* Team */}
      <SectionHeading eyebrow="Komanda" title="Kichkina do‘stlaring — ustozlaring!" subtitle="Har bir fanning o‘z ustozi bor — ular sizni hech qachon yolg‘iz qoldirmaydi." />
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5 mb-16">
        {[
          { i: '🦊', n: 'Tuzoq', r: 'HTML ustoz', c: 'from-orange-500/25', d: 'Sabrli va quvnoq. Birinchi saytingizni birga yaratamiz!' },
          { i: '🐼', n: 'Panda', r: 'CSS ustoz', c: 'from-cyan-500/25', d: 'Estetika ustasi. Saytlaringizni chiroyli qilishga yordam beradi.' },
          { i: '🐱', n: 'Mushuk', r: 'JavaScript ustoz', c: 'from-amber-500/25', d: 'Tez va epchil. Interaktiv dunyolar yaratishni o‘rgatadi.' },
          { i: '🤖', n: 'Robot', r: 'AI ustoz', c: 'from-violet-500/25', d: 'Kelajakdan kelgan do‘st. Sun’iy intellekt sirlarini ochildi.' },
          { i: '🐧', n: 'Penguen', r: 'Typing ustoz', c: 'from-blue-500/25', d: 'Muzdek sovuq qo‘llar — issiq klaviaturada uchadi!' },
        ].map((t, i) => (
          <motion.div
            key={t.n}
            initial={{ opacity: 0, y: 28, rotate: i % 2 ? 1.5 : -1.5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.55 }}
            className={`glass card-hover rounded-3xl p-6 text-center bg-gradient-to-b ${t.c} to-transparent`}
          >
            <span className="text-5xl block mb-3 animate-float" style={{ animationDelay: `${i * 0.3}s` }}>
              {t.i}
            </span>
            <h3 className="font-display font-semibold">{t.n}</h3>
            <p className="text-xs text-primary font-semibold mb-2">{t.r}</p>
            <p className="text-xs text-slate-400 leading-relaxed">{t.d}</p>
          </motion.div>
        ))}
      </div>

      {/* CTA */}
      <div className="glass rounded-4xl p-10 text-center relative overflow-hidden">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-48 bg-primary/15 rounded-full blur-3xl" />
        <h2 className="section-title text-2xl mb-3 relative">Bizga qo‘shilishga tayyormisiz?</h2>
        <p className="text-slate-400 mb-7 relative">Birinchi dars bepul — kelajagingizni bugun boshlang.</p>
        <Link to="/register" className="btn-primary relative">
          Ro‘yxatdan o‘tish <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
