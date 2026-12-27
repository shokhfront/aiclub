import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, User, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { api, apiError } from '../lib/api';
import { useAuth } from '../store/auth';

function passwordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['Juda kuchsiz', 'Kuchsiz', 'O‘rtacha', 'Yaxshi', 'Kuchli', 'Juda kuchli'];
  const colors = ['#F87171', '#FB923C', '#FBBF24', '#34D399', '#22D3EE', '#8B5CF6'];
  return { score, label: labels[score], color: colors[score] };
}

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const setSession = useAuth((s) => s.setSession);
  const navigate = useNavigate();

  const strength = useMemo(() => passwordStrength(password), [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error('Parollar mos kelmadi');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      setSession(res.data.user, res.data.accessToken, res.data.refreshToken);
      toast.success('Xush kelibsiz! 🎉 Emailingizni tasdiqlang.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 pt-16">
      {/* Left — branding */}
      <div className="hidden lg:flex flex-col justify-center px-14 bg-gradient-to-br from-primary/12 via-transparent to-violet-neon/12 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid" />
        <div className="relative">
          <h2 className="section-title text-4xl leading-tight mb-6">
            30 soniyada
            <br />
            <span className="text-gradient">kod olamiga</span> qo‘shil!
          </h2>
          <ul className="space-y-4 text-slate-300">
            {['Bepul 6 ta interaktiv kurs', 'XP, darajalar va nishonlar', 'Penguen bilan Typing Arena', 'Do‘stlar bilan reyting'].map(
              (t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-primary/25 grid place-items-center text-primary text-xs">✓</span>
                  {t}
                </li>
              )
            )}
          </ul>
          <div className="mt-12 flex gap-2 text-5xl">
            <span className="animate-float">🦊</span>
            <span className="animate-float" style={{ animationDelay: '0.4s' }}>🐼</span>
            <span className="animate-float" style={{ animationDelay: '0.8s' }}>🐱</span>
            <span className="animate-float" style={{ animationDelay: '1.2s' }}>🤖</span>
            <span className="animate-float" style={{ animationDelay: '1.6s' }}>🐧</span>
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="glass rounded-4xl p-8 w-full max-w-md"
        >
          <h1 className="section-title text-2xl mb-1">Ro‘yxatdan o‘tish</h1>
          <p className="text-sm text-slate-400 mb-7">Kichkina do‘stlaring kutmoqda! 🦊</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                className="input !pl-11"
                placeholder="Ismingiz"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
              />
            </div>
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
                placeholder="Parol (kamida 6 belgi)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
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

            {password && (
              <div>
                <div className="flex gap-1.5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 flex-1 rounded-full transition-colors"
                      style={{ background: i < strength.score ? strength.color : 'rgba(148,163,184,0.15)' }}
                    />
                  ))}
                </div>
                <p className="text-xs mt-1.5" style={{ color: strength.color }}>
                  Parol kuchi: {strength.label}
                </p>
              </div>
            )}

            <div className="relative">
              <ShieldCheck size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                className="input !pl-11"
                type={show ? 'text' : 'password'}
                placeholder="Parolni tasdiqlang"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </div>

            <button disabled={loading} className="btn-primary w-full">
              {loading ? 'Yaratilmoqda...' : 'Ro‘yxatdan o‘tish'} <ArrowRight size={16} />
            </button>
          </form>

          <p className="text-sm text-slate-400 mt-6 text-center">
            Akkountingiz bormi?{' '}
            <Link to="/login" className="text-primary hover:underline font-semibold">
              Kirish
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
