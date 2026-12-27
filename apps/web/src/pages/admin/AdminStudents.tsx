import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowUpDown, Pencil, Trash2, X, Eye, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { api, apiError } from '../../lib/api';
import LoadingScreen from '../../components/ui/LoadingScreen';

interface StudentRow {
  id: string;
  name: string;
  email: string;
  level: number;
  xp: number;
  streak: number;
  avgProgress: number;
  createdAt: string;
}

interface StudentDetail {
  student: StudentRow & {
    progress: { percentage: number; course: { title: string; color: string } }[];
    badges: { icon: string; title: string }[];
    typingResults: { wpm: number; accuracy: number; createdAt: string }[];
  };
}

export default function AdminStudents() {
  const [rows, setRows] = useState<StudentRow[]>([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'name' | 'createdAt' | 'xp'>('createdAt');
  const [dir, setDir] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<StudentRow | null>(null);
  const [detail, setDetail] = useState<StudentDetail['student'] | null>(null);

  const load = () => {
    api
      .get('/admin/students', { params: { search: search || undefined, sort, dir } })
      .then((r) => setRows(r.data.students))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(load, search ? 350 : 0);
    return () => clearTimeout(t);
  }, [search, sort, dir]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    if (!editing) return;
    try {
      await api.put(`/admin/students/${editing.id}`, {
        name: editing.name,
        email: editing.email,
      });
      toast.success('Saqlandi');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  const remove = async (s: StudentRow) => {
    if (!confirm(`${s.name} ni o‘chirishni tasdiqlaysizmi? Bu amalni qaytarib bo‘lmaydi.`)) return;
    try {
      await api.delete(`/admin/students/${s.id}`);
      toast.success('O‘chirildi');
      load();
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  const showDetail = async (s: StudentRow) => {
    try {
      const r = await api.get<StudentDetail>(`/admin/students/${s.id}`);
      setDetail(r.data.student);
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  if (loading) return <LoadingScreen label="O‘quvchilar yuklanmoqda..." />;

  return (
    <div className="glass rounded-4xl p-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="input !pl-10"
            placeholder="Ism yoki email bo‘yicha qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="input !w-auto">
          <option value="createdAt">Ro‘yxatdan o‘tgan sanasi</option>
          <option value="name">Ismi</option>
          <option value="xp">XP</option>
        </select>
        <button
          onClick={() => setDir(dir === 'asc' ? 'desc' : 'asc')}
          className="btn-secondary !py-2.5"
          title="Tartibni o‘zgartirish"
        >
          <ArrowUpDown size={15} /> {dir === 'asc' ? '↑' : '↓'}
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-white/8">
              <th className="pb-3 pr-4">Ism</th>
              <th className="pb-3 pr-4">Email</th>
              <th className="pb-3 pr-4 text-center">Daraja</th>
              <th className="pb-3 pr-4 text-center">XP</th>
              <th className="pb-3 pr-4 text-center">Progress</th>
              <th className="pb-3 pr-4">Qo‘shilgan</th>
              <th className="pb-3 text-right">Amallar</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/40 to-violet-neon/40 grid place-items-center text-xs font-bold shrink-0">
                      {s.name.charAt(0)}
                    </span>
                    <span className="font-medium">{s.name}</span>
                  </div>
                </td>
                <td className="py-3 pr-4 text-slate-400 text-xs">{s.email}</td>
                <td className="py-3 pr-4 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-primary/15 text-primary text-xs font-bold">L{s.level}</span>
                </td>
                <td className="py-3 pr-4 text-center font-display font-semibold">{s.xp}</td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 rounded-full bg-white/8 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-primary to-secondary" style={{ width: `${s.avgProgress}%` }} />
                    </div>
                    <span className="text-xs text-slate-400">{s.avgProgress}%</span>
                  </div>
                </td>
                <td className="py-3 pr-4 text-xs text-slate-500">{new Date(s.createdAt).toLocaleDateString('uz-UZ')}</td>
                <td className="py-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => showDetail(s)} className="p-2 rounded-lg text-slate-400 hover:text-secondary hover:bg-white/6" title="Ko‘rish">
                      <Eye size={15} />
                    </button>
                    <button onClick={() => setEditing({ ...s })} className="p-2 rounded-lg text-slate-400 hover:text-primary hover:bg-white/6" title="Tahrirlash">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(s)} className="p-2 rounded-lg text-slate-400 hover:text-pink-neon hover:bg-white/6" title="O‘chirish">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="text-center text-slate-500 py-10">Hech narsa topilmadi</p>}
      </div>

      {/* Edit modal */}
      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4"
            onClick={() => setEditing(null)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong rounded-4xl p-7 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="section-title text-lg">O‘quvchini tahrirlash</h3>
                <button onClick={() => setEditing(null)} className="p-2 text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Ism</label>
                  <input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Email</label>
                  <input className="input" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">Daraja</label>
                    <input
                      className="input"
                      type="number"
                      value={editing.level}
                      onChange={(e) => setEditing({ ...editing, level: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">XP</label>
                    <input
                      className="input"
                      type="number"
                      value={editing.xp}
                      onChange={(e) => setEditing({ ...editing, xp: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">Streak</label>
                    <input
                      className="input"
                      type="number"
                      value={editing.streak}
                      onChange={(e) => setEditing({ ...editing, streak: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <button onClick={save} className="btn-primary w-full">
                  Saqlash
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail modal */}
      <AnimatePresence>
        {detail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4"
            onClick={() => setDetail(null)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong rounded-4xl p-7 w-full max-w-lg max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="section-title text-lg">{detail.name} — batafsil</h3>
                <button onClick={() => setDetail(null)} className="p-2 text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                  { l: 'Daraja', v: detail.level },
                  { l: 'XP', v: detail.xp },
                  { l: 'Streak', v: `${detail.streak} kun` },
                ].map((s) => (
                  <div key={s.l} className="bg-white/5 rounded-2xl p-3.5 text-center">
                    <p className="text-xs text-slate-500">{s.l}</p>
                    <p className="font-display font-bold text-lg">{s.v}</p>
                  </div>
                ))}
              </div>

              <h4 className="text-sm font-semibold mb-2.5">Kurslar progressi</h4>
              <div className="space-y-2 mb-6">
                {detail.progress.length === 0 && <p className="text-xs text-slate-500">Hali kurs boshlamagan</p>}
                {detail.progress.map((p) => (
                  <div key={p.course.title}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">{p.course.title}</span>
                      <span style={{ color: p.course.color }}>{p.percentage}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${p.percentage}%`, background: p.course.color }} />
                    </div>
                  </div>
                ))}
              </div>

              <h4 className="text-sm font-semibold mb-2.5">Nishonlar ({detail.badges.length})</h4>
              <div className="flex flex-wrap gap-2 mb-6">
                {detail.badges.length === 0 && <p className="text-xs text-slate-500">Hali nishon yo‘q</p>}
                {detail.badges.map((b, i) => (
                  <span key={i} className="glass rounded-xl px-3 py-1.5 text-xs">
                    {b.icon} {b.title}
                  </span>
                ))}
              </div>

              <h4 className="text-sm font-semibold mb-2.5">Typing natijalari</h4>
              {detail.typingResults.length === 0 ? (
                <p className="text-xs text-slate-500">Hali typing mashq qilmagan</p>
              ) : (
                <div className="space-y-1.5">
                  {detail.typingResults.slice(0, 5).map((t, i) => (
                    <div key={i} className="flex justify-between text-xs text-slate-400 bg-white/4 rounded-lg px-3 py-2">
                      <span>{new Date(t.createdAt).toLocaleDateString('uz-UZ')}</span>
                      <span className="font-semibold text-white">{t.wpm} WPM</span>
                      <span>{Math.round(t.accuracy)}%</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
