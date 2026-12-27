import SectionHeading from '../components/ui/SectionHeading';

export default function Terms() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <SectionHeading eyebrow="Huquqiy" title="Foydalanish shartlari 📜" subtitle="Oxirgi yangilanish: 2026-yil 1-yanvar" />

      <div className="glass rounded-4xl p-8 space-y-6 text-sm text-slate-300 leading-relaxed">
        <section>
          <h3 className="section-title text-lg mb-2 text-white">1. Xizmat qabul qilish</h3>
          <p>
            AI & Code Club platformasidan foydalanish orqali siz ushbu shartlarga rozilik bildirasiz. Agar
            shartlarga rozi bo‘lmasangiz, iltimos platformadan foydalanmang.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">2. Akkount qoidalari</h3>
          <p>
            Bitta foydalanuvchi — bitta akkount. Boshqa shaxs nomidan ro‘yxatdan o‘tish, soxta ma’lumot
            kiritish yoki boshqalarning akkountlariga kirish taqiqlanadi.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">3. Foydalanish huquqi</h3>
          <p>
            Platformadagi barcha kontent (darslar, video, kod misollari, 3D modellar) AI & Code Club
            mulki hisoblanadi. U shaxsiy o‘rganish maqsadida bepul ishlatilishi mumkin, tijorat maqsadida
            nusxalish taqiqlanadi.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">4. Xulq-atvor qoidalari</h3>
          <p>
            Reyting tizimini manipulyatsiya qilish, botlar yordamida XP yig‘ish, boshqalarni haqorat qilish
            taqiqlanadi. Bunday holatlar aniqlansa, akkount bloklanadi.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">5. Xizmat o‘zgarishlari</h3>
          <p>
            Biz platformani doim yaxshilaymiz. Ba’zi funksiyalar o‘zgarishi yoki vaqtincha ishlamasligi
            mumkin. Muhim o‘zgarishlar haqida email orqali xabar beramiz.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">6. Javobgarlik cheklovi</h3>
          <p>
            Platforma “as is” tarzda taqdim etiladi. O‘rganish natijalari har bir o‘quvchining shaxsiy
            mehnatiga bog‘liq. Biz muayyan natijalarga kafolot bermaymiz.
          </p>
        </section>
        <section>
          <h3 className="section-title text-lg mb-2 text-white">7. Aloqa</h3>
          <p>
            Shartlar bo‘yicha savollar: <span className="text-secondary">legal@aicodeclub.uz</span>
          </p>
        </section>
      </div>
    </div>
  );
}
