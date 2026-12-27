import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Flame } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { api, apiError } from '../lib/api';
import { useAuth } from '../store/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const setSession = useAuth((s) => s.setSession);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      setSession(res.data.user, res.data.accessToken, res.data.refreshToken);
      toast.success(`Xush kelibsiz, ${res.data.user.name}! 🔥 ${res.data.user.streak} kunlik streak`);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? (res.data.user.role === 'ADMIN' ? '/admin' : '/dashboard'));
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 pt-16">
      <div className="hidden lg:flex flex-col justify-center px-14 bg-gradient-to-br from-violet-neon/12 via-transparent to-secondary/12 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid" />
        <div className="relative">
          <h2 className="section-title text-4xl leading-tight mb-6">
            Yana <span className="text-gradient">siz kutgansiz</span>
            <br /> — davom etamiz!
          </h2>
          <p className="text-slate-400 max-w-sm mb-8">
            Streakingizni saqlang, XP to‘plashni davom ettiring va yangi nishonlar olganingizni ko‘ring.
          </p>
          <div className="glass rounded-3xl p-6 max-w-sm">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-pink-neon grid place-items-center">
                <Flame size={20} className="text-white" />
              </span>
              <div>
                <p className="font-semibold text-sm">Kunlik streak</p>
                <p className="text-xs text-slate-400">Har kuni kiring — seriyani uzatmang!</p>
              </div>
            </div>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <span key={d} className="flex-1 h-9 rounded-lg bg-gradient-to-b from-amber-500/40 to-pink-neon/20 grid place-items-center text-xs">
                  {d <= 5 ? '🔥' : d}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="glass rounded-4xl p-8 w-full max-w-md"
        >
          <h1 className="section-title text-2xl mb-1">Kirish</h1>
          <p className="text-sm text-slate-400 mb-7">Hisobingizga kirib, o‘rganishni davom ettiring.</p>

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
            <div className="relative">
              <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                className="input !pl-11 !pr-11"
                type={show ? 'text' : 'password'}
                placeholder="Parolingiz"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                aria-label="Parolni ko‘rsatish"
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <div className="text-right">
              <Link to="/forgot-password" className="text-sm text-secondary hover:underline">
                Parolni unutdingizmi?
              </Link>
            </div>

            <button disabled={loading} className="btn-primary w-full">
              {loading ? 'Kirilmoqda...' : 'Kirish'} <ArrowRight size={16} />
            </button>
          </form>

          <p className="text-sm text-slate-400 mt-6 text-center">
            Akkountingiz yo‘qmi?{' '}
            <Link to="/register" className="text-primary hover:underline font-semibold">
              Ro‘yxatdan o‘tish
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
