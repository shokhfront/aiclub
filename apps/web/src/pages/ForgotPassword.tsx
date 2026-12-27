import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { api, apiError } from '../lib/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Tiklash havolasi yuborildi (spam papkasini tekshiring)');
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] grid place-items-center pt-16 px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-4xl p-8 w-full max-w-md"
      >
        {sent ? (
          <div className="text-center">
            <span className="text-5xl block mb-4">📬</span>
            <h1 className="section-title text-xl mb-3">Emailingizni tekshiring</h1>
            <p className="text-sm text-slate-400 mb-6">
              Agar <span className="text-slate-200">{email}</span> mavjud bo‘lsa, parolni tiklash havolasi yuborildi.
              Spam papkani ham tekshiring!
            </p>
            <Link to="/login" className="btn-secondary w-full justify-center">
              <ArrowLeft size={16} /> Kirish sahifasiga
            </Link>
          </div>
        ) : (
          <>
            <h1 className="section-title text-2xl mb-1">Parolni tiklash</h1>
            <p className="text-sm text-slate-400 mb-7">
              Emailingizni kiriting — tiklash havolasini yuboramiz.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  className="input !pl-11"
                  type="email"
                  placeholder="Email manzilingiz"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button disabled={loading} className="btn-primary w-full">
                {loading ? 'Yuborilmoqda...' : 'Havola yuborish'} <Send size={15} />
              </button>
            </form>
            <p className="text-sm text-slate-400 mt-6 text-center">
              <Link to="/login" className="text-primary hover:underline font-semibold inline-flex items-center gap-1">
                <ArrowLeft size={14} /> Kirish sahifasiga qaytish
              </Link>
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
}
