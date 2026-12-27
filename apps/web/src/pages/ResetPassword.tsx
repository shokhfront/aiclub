import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { api, apiError } from '../lib/api';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error('Parollar mos kelmadi');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      toast.success('Parol o‘zgartirildi! Endi kiring.');
      navigate('/login');
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-[70vh] grid place-items-center pt-16 px-4 text-center">
        <div>
          <span className="text-5xl block mb-4">🔗</span>
          <h1 className="section-title text-xl mb-3">Havola yaroqsiz</h1>
          <p className="text-sm text-slate-400 mb-6">Tiklash havolasi topilmadi yoki muddati tugagan.</p>
          <Link to="/forgot-password" className="btn-primary">
            Yangi havola so‘rash
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] grid place-items-center pt-16 px-4">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-4xl p-8 w-full max-w-md">
        <h1 className="section-title text-2xl mb-1">Yangi parol</h1>
        <p className="text-sm text-slate-400 mb-7">Yangi parolni kiriting — eski parol amal qilmaydi.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input !pl-11"
              type="password"
              placeholder="Yangi parol (kamida 6 belgi)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <div className="relative">
            <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input !pl-11"
              type="password"
              placeholder="Parolni takrorlang"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </div>
          <button disabled={loading} className="btn-primary w-full">
            {loading ? 'Saqlanmoqda...' : 'Parolni saqlash'} <ArrowRight size={16} />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
