import SectionHeading from '../components/ui/SectionHeading';

export default function Privacy() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <SectionHeading eyebrow="Huquqiy" title="Maxfiylik siyosati 🔒" subtitle="Oxirgi yangilanish: 2026-yil 1-yanvar" />

      <div className="glass rounded-4xl p-8 space-y-6 text-sm text-slate-300 leading-relaxed">
        <section>
          <h3 className="section-title text-lg mb-2 text-white">1. Qanday ma’lumot yig‘amiz</h3>
          <p>
            Ro‘yxatdan o‘tishda biz faqat ism, email manzil va parol (shifrlangan holda) yig‘amiz. Platformadagi
            faoliyatingiz (darslar progressi, XP, typing natijalari) profilingiz bilan bog‘lanadi va uchinchi
            shaxslarga hech qachon berilmaydi.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">2. Bolalar maxfiyligi</h3>
          <p>
            Biz 14 yoshgacha bo‘lgan foydalanuvchilardan maxsus shaxsiy ma’lumotlarni so‘ramaymiz. Platformada
            hech qanday reklama, kuzatuv piksellar yoki uchinchi tomon analitikasi yo‘q.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">3. Ma’lumot xavfsizligi</h3>
          <p>
            Barcha parollar bcrypt algoritmi bilan shifrlanadi. Server bilan aloqa HTTPS orqali amalga oshiriladi.
            Ma’lumotlaringiz GDPR talablariga muvofiq saqlanadi.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">4. Cookie fayllari</h3>
          <p>
            Biz faqat texnik zarur cookie’lardan foydalanamiz — sessiyani saqlash uchun. Sizni kuzatuvchi
            reklam cookie’lari mavjud emas.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">5. Akkountni o‘chirish</h3>
          <p>
            Akkountingizni to‘liq o‘chirishni istasangiz, info@aicodeclub.uz manziliga yozing — 7 kun ichida
            barcha ma’lumotlaringiz o‘chiriladi.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">6. Aloqa</h3>
          <p>
            Maxfiylik bo‘yicha savollar: <span className="text-secondary">privacy@aicodeclub.uz</span>
          </p>
        </section>
      </div>
    </div>
  );
}
