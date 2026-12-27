import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Send, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { api, apiError } from '../lib/api';
import SectionHeading from '../components/ui/SectionHeading';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/contact', form);
      toast.success(res.data.message);
      setSent(true);
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <SectionHeading eyebrow="Aloqa" title="Biz bilan bog‘laning 💌" subtitle="Savollaringiz, takliflaringiz yoki hamkorlik g‘oyalari bo‘lsa — yozing, javob beramiz!" />

      <div className="grid md:grid-cols-5 gap-8">
        {/* Info */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="md:col-span-2 space-y-4">
          {[
            { icon: <Mail size={18} className="text-primary" />, t: 'Email', v: 'info@aicodeclub.uz' },
            { icon: <Phone size={18} className="text-secondary" />, t: 'Telefon', v: '+998 (71) 200-00-00' },
            { icon: <MapPin size={18} className="text-violet-soft" />, t: 'Manzil', v: 'Toshkent, IT Park, 3-qavat' },
          ].map((c) => (
            <div key={c.t} className="glass rounded-2xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-white/6 grid place-items-center shrink-0">{c.icon}</span>
              <div>
                <p className="text-xs text-slate-500">{c.t}</p>
                <p className="font-semibold text-sm">{c.v}</p>
              </div>
            </div>
          ))}
          <div className="glass rounded-2xl p-5">
            <p className="text-sm text-slate-400 leading-relaxed">
              ⏰ Odatda <strong className="text-white">24 soat ichida</strong> javob beramiz. Shoshilinch savollar uchun Telegram kanalimizga yozing.
            </p>
          </div>
        </motion.div>

        {/* Form */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="md:col-span-3">
          <div className="glass rounded-4xl p-8">
            {sent ? (
              <div className="text-center py-10">
                <span className="text-6xl block mb-4">🎉</span>
                <h3 className="section-title text-xl mb-2">Xabaringiz yuborildi!</h3>
                <p className="text-sm text-slate-400 mb-6">Tez orada siz bilan bog‘lanamiz. Rahmat! 💌</p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', message: '' }); }} className="btn-secondary">
                  Yana xabar yozish
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-300 block mb-1.5">Ismingiz</label>
                  <input
                    className="input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Masalan: Shohruh"
                    required
                    minLength={2}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300 block mb-1.5">Email</label>
                  <input
                    className="input"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="siz@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300 block mb-1.5">Xabar</label>
                  <textarea
                    className="input min-h-[130px] resize-y"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Nima haqida yozmoqchisiz?"
                    required
                    minLength={10}
                  />
                </div>
                <button disabled={loading} className="btn-primary w-full">
                  {loading ? 'Yuborilmoqda...' : 'Xabar yuborish'} <Send size={15} />
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
