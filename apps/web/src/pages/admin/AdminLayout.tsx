import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, BookOpen, Award, BarChart3, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../store/auth';

const items = [
  { to: '/admin', end: true, icon: <LayoutDashboard size={17} />, label: 'Dashboard' },
  { to: '/admin/students', icon: <Users size={17} />, label: 'O‘quvchilar' },
  { to: '/admin/courses', icon: <BookOpen size={17} />, label: 'Kurslar' },
  { to: '/admin/badges', icon: <Award size={17} />, label: 'Nishonlar' },
  { to: '/admin/analytics', icon: <BarChart3 size={17} />, label: 'Analitika' },
];

export default function AdminLayout() {
  const user = useAuth((s) => s.user);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <div className="flex items-center gap-3 mb-8">
        <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-neon to-primary grid place-items-center shadow-glow-violet">
          <ShieldCheck size={22} />
        </span>
        <div>
          <h1 className="section-title text-2xl leading-none">Admin panel</h1>
          <p className="text-xs text-slate-500 mt-1">Xush kelibsiz, {user?.name} 👋</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[220px_1fr] gap-8 items-start">
        <nav className="glass rounded-3xl p-3 flex lg:flex-col gap-1.5 overflow-x-auto">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-glow-primary'
                    : 'text-slate-400 hover:text-white hover:bg-white/6'
                }`
              }
            >
              {it.icon} {it.label}
            </NavLink>
          ))}
        </nav>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
