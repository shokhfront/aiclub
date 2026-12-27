import { useEffect, useState } from 'react';
import { Award, Send } from 'lucide-react';
import { toast } from 'sonner';
import { api, apiError } from '../../lib/api';
import type { BadgeDef } from '../../types';
import LoadingScreen from '../../components/ui/LoadingScreen';

export default function AdminBadges() {
  const [defs, setDefs] = useState<BadgeDef[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ email: '', badgeId: '' });

  useEffect(() => {
    api
      .get('/badges/definitions')
      .then((r) => {
        setDefs(r.data.definitions);
        setForm((f) => ({ ...f, badgeId: r.data.definitions[0]?.badgeId ?? '' }));
      })
      .finally(() => setLoading(false));
  }, []);

  const award = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const u = await api.get(`/admin/students?search=${encodeURIComponent(form.email)}`);
      const student = u.data.students.find((s: { email: string }) => s.email === form.email);
      if (!student) {
        toast.error('Bu email bilan o‘quvchi topilmadi');
        return;
      }
      await api.post('/badges/award', { userId: student.id, badgeId: form.badgeId });
      toast.success(`Nishon ${student.name} ga berildi! 🏆`);
      setForm({ email: '', badgeId: defs[0]?.badgeId ?? '' });
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  if (loading) return <LoadingScreen label="Nishonlar yuklanmoqda..." />;

  return (
    <div className="space-y-5">
      <div className="glass rounded-4xl p-7">
        <h2 className="section-title text-lg mb-1.5">Nishon berish</h2>
        <p className="text-sm text-slate-400 mb-5">O‘quvchiga qo‘lda nishon bering (avtomatik shartlar ham ishlab turadi).</p>
        <form onSubmit={award} className="flex flex-col sm:flex-row gap-3">
          <input
            className="input flex-1"
            type="email"
            placeholder="O‘quvchi email (masalan: shohruh@aicodeclub.uz)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <select className="input !w-auto" value={form.badgeId} onChange={(e) => setForm({ ...form, badgeId: e.target.value })}>
            {defs.map((d) => (
              <option key={d.badgeId} value={d.badgeId}>
                {d.icon} {d.title}
              </option>
            ))}
          </select>
          <button className="btn-primary shrink-0">
            <Send size={15} /> Berish
          </button>
        </form>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {defs.map((d) => (
          <div key={d.badgeId} className="glass rounded-3xl p-5 text-center">
            <span className="text-4xl block mb-2">{d.icon}</span>
            <h3 className="font-display font-semibold text-sm">{d.title}</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{d.description}</p>
            <code className="text-[10px] text-slate-600 mt-2 block">{d.badgeId}</code>
          </div>
        ))}
      </div>

      <div className="glass rounded-3xl p-6 flex items-start gap-3">
        <Award size={18} className="text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-400 leading-relaxed">
          Nishonlar avtomatik hisoblanadi: HTML 100% → <strong className="text-white">First Website</strong>, JS 50% →{' '}
          <strong className="text-white">JS Explorer</strong>, AI boshlash → <strong className="text-white">AI Beginner</strong>, 50+ WPM →{' '}
          <strong className="text-white">Typing Master</strong>, 7 kun streak → <strong className="text-white">7 Day Streak</strong> va boshqalar.
        </p>
      </div>
    </div>
  );
}
