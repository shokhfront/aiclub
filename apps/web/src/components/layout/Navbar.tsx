import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Terminal, LayoutDashboard, LogOut, ShieldCheck, Flame } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../store/auth';
import { api } from '../../lib/api';

const links = [
  { to: '/', label: 'Bosh sahifa' },
  { to: '/courses', label: 'Kurslar' },
  { to: '/typing', label: 'Typing' },
  { to: '/achievements', label: 'Yutuqlar' },
  { to: '/about', label: 'Biz haqimizda' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, accessToken, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout', { refreshToken: useAuth.getState().refreshToken });
    } catch {
      /* ignore */
    }
    logout();
    toast.success('Ko‘rishguncha! Yana kelib tur! 👋');
    navigate('/');
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-strong shadow-glass' : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary grid place-items-center shadow-glow-primary group-hover:scale-105 transition-transform">
            <Terminal size={19} className="text-white" />
          </span>
          <span className="font-display font-700 text-lg tracking-tight">
            AI &amp; Code <span className="text-gradient">Club</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'text-white bg-white/8' : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              {user.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/8 transition-colors"
                  title="Admin panel"
                >
                  <ShieldCheck size={19} />
                </Link>
              )}
              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass hover:border-primary/50 transition-colors"
              >
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-neon to-secondary grid place-items-center text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="text-sm font-medium max-w-[110px] truncate">{user.name}</span>
                <span className="flex items-center gap-0.5 text-xs text-amber-400 font-semibold">
                  <Flame size={13} /> {user.streak}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg text-slate-400 hover:text-pink-neon hover:bg-white/8 transition-colors"
                title="Chiqish"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/8 transition-colors"
              >
                Kirish
              </Link>
              <Link to="/register" className="btn-primary !py-2 !px-5 text-sm">
                Ro‘yxatdan o‘tish
              </Link>
            </>
          )}
        </div>

        <button
          className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/8"
          onClick={() => setOpen(!open)}
          aria-label="Menyu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden glass-strong border-t border-white/8 overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `px-4 py-2.5 rounded-xl text-sm font-medium ${
                      isActive ? 'bg-primary/18 text-white' : 'text-slate-300'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <div className="h-px bg-white/10 my-2" />
              {user ? (
                <>
                  <Link to="/dashboard" onClick={() => setOpen(false)} className="btn-secondary justify-center">
                    <LayoutDashboard size={17} /> Dashboard
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link to="/admin" onClick={() => setOpen(false)} className="btn-secondary justify-center">
                      <ShieldCheck size={17} /> Admin panel
                    </Link>
                  )}
                  <button onClick={handleLogout} className="btn-secondary justify-center text-pink-neon">
                    <LogOut size={17} /> Chiqish
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary justify-center">
                    Kirish
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-primary justify-center">
                    Ro‘yxatdan o‘tish
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
