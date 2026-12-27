import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';

const FAQS = [
  {
    q: 'AI & Code Club kimlar uchun?',
    a: 'Platforma 10–18 yoshdagi maktab o‘quvchilari uchun mo‘ljallangan. Agar siz kod o‘rganishga qiziqsangiz — yoshingiz muhim emas, xohlagan har bir kishi qo‘shilishi mumkin!',
  },
  {
    q: 'Dasturlashni bilmasam ham qo‘shila olamanmi?',
    a: 'Albatta! Bizning kurslarimiz noldan boshlanadi. Tuzoq (🦊) ustoz sizga HTML’dan eng oddiy qadamlardan boshlab o‘rgatadi. Hech qanday oldingi bilim talab qilinmaydi.',
  },
  {
    q: 'Platforma bepulmi?',
    a: 'Ha! Barcha kurslar, Typing Arena va gamifikatsiya tizimi to‘liq bepul. Ro‘yxatdan o‘tish 30 soniya va hech qanday karta ma’lumoti talab qilinmaydi.',
  },
  {
    q: 'Kompyuterim zaif bo‘lsa ham ishlaydimi?',
    a: 'Ha. Platforma zamonaviy brauzerda ishlaydi va internet tezligi past bo‘lsa ham optimallashtirilgan. 3D grafikalar zaif qurilmalarda avtomatik soddalashtiriladi.',
  },
  {
    q: 'XP va nishonlar nimaga kerak?',
    a: 'XP — bu sizning o‘shanish ko‘rsatkichi. XP yig‘oq darajangiz o‘sadi, nishonlar esa yutuqlaringiz uchun beriladi: birinchi sayt yaratganingiz, 7 kun ketma-ket kirganingiz uchun va h.k. Reytingda do‘stlaringiz bilan raqobatlashasiz!',
  },
  {
    q: 'Darslarni telefonda o‘lsam bo‘ladimi?',
    a: 'Ha, sayt to‘liq mobil qurilmalarga moslashtirilgan. Typing practice uchun esa fizik klaviatura qulayroq, lekin mobil klaviatura bilan ham mashq qilsa bo‘ladi.',
  },
  {
    q: 'Kursni tugatsam sertifikat beriladimi?',
    a: 'Har bir kurs uchun nishon olasiz (masalan, First Website 🏆). To‘liq sertifikat tizimi yaqin orada ishga tushadi — hozircha progress va nishonlaringiz profilingizda saqlanadi.',
  },
  {
    q: 'Ota-onam hisob qilib berishi kerakmi?',
    a: 'Yo‘q. 13 yoshgacha bo‘lganlar ota-onasi yordami bilan ro‘yxatdan o‘tishi tavsiya etiladi, lekin bu majburiy emas. Bizdan hech qanday to‘lov so‘ralmaydi.',
  },
  {
    q: 'Maktabim bilan hamkorlik qilsak bo‘ladimi?',
    a: 'Albatta! O‘qituvchilar uchun maxsus admin panel bor — o‘quvchilar progressini kuzatish, darslar qo‘shish mumkin. info@aicodeclub.uz manziliga yozing.',
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <SectionHeading eyebrow="Savol-javob" title="Tez-tez beriladigan savollar 💭" subtitle="Javobini topmadingizmi? Aloqa sahifasidan yozing — 24 soat ichida javob beramiz." />

      <div className="space-y-3">
        {FAQS.map((f, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`glass rounded-2xl overflow-hidden transition-colors ${open === i ? 'border-primary/35' : ''}`}
          >
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between gap-4 px-6 py-4.5 py-4 text-left"
            >
              <span className="font-semibold text-sm sm:text-base">{f.q}</span>
              <motion.span animate={{ rotate: open === i ? 180 : 0 }} transition={{ duration: 0.25 }}>
                <ChevronDown size={18} className="text-slate-400 shrink-0" />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28 }}
                >
                  <p className="px-6 pb-5 text-sm text-slate-400 leading-relaxed">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
