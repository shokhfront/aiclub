import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, Legend } from 'recharts';
import { TrendingUp, Heart, Keyboard } from 'lucide-react';
import { api } from '../../lib/api';
import LoadingScreen from '../../components/ui/LoadingScreen';

interface Analytics {
  growth: { week: string; count: number }[];
  popularity: { course: string; students: number; avgProgress: number }[];
  wpmDistribution: { bucket: string; count: number }[];
  levelDistribution: { level: number; count: number }[];
}

const tooltipStyle = {
  background: 'rgba(13,20,36,0.95)',
  border: '1px solid rgba(148,163,184,0.2)',
  borderRadius: 12,
  color: '#fff',
  fontSize: 13,
};

export default function AdminAnalytics() {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    api.get('/admin/analytics').then((r) => setData(r.data));
  }, []);

  if (!data) return <LoadingScreen label="Analitika yuklanmoqda..." />;

  const cumulative = data.growth.reduce<{ week: string; count: number; total: number }[]>((acc, w) => {
    const prev = acc.length ? acc[acc.length - 1].total : 0;
    acc.push({ ...w, total: prev + w.count });
    return acc;
  }, []);

  return (
    <div className="space-y-6">
      {/* User growth */}
      <div className="glass rounded-4xl p-7">
        <h2 className="section-title text-lg mb-1 flex items-center gap-2">
          <TrendingUp size={18} className="text-emerald-400" /> Foydalanuvchilar o‘sishi
        </h2>
        <p className="text-xs text-slate-500 mb-5">Haftalik yangi qo‘shilishlar va umumiy o‘sish</p>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={cumulative} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="rgba(148,163,184,0.08)" vertical={false} />
            <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v: string) => v.slice(5)} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#94a3b8' }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="count" name="Haftalik" stroke="#3B82F6" strokeWidth={2.4} dot={false} />
            <Line type="monotone" dataKey="total" name="Jami" stroke="#8B5CF6" strokeWidth={2.4} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Course popularity */}
        <div className="glass rounded-4xl p-7">
          <h2 className="section-title text-lg mb-1 flex items-center gap-2">
            <Heart size={18} className="text-pink-neon" /> Kurslar mashhurligi
          </h2>
          <p className="text-xs text-slate-500 mb-5">Nechta o‘quvchi yozilgan va o‘rtacha progress</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.popularity} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="rgba(148,163,184,0.08)" vertical={false} />
              <XAxis dataKey="course" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#94a3b8' }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="students" name="O‘quvchilar" fill="#06B6D4" radius={[6, 6, 0, 0]} />
              <Bar dataKey="avgProgress" name="O‘rtacha %" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* WPM distribution */}
        <div className="glass rounded-4xl p-7">
          <h2 className="section-title text-lg mb-1 flex items-center gap-2">
            <Keyboard size={18} className="text-secondary" /> Typing WPM taqsimoti
          </h2>
          <p className="text-xs text-slate-500 mb-5">Har bir o‘quvchining eng yaxshi natijasi</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.wpmDistribution} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="rgba(148,163,184,0.08)" vertical={false} />
              <XAxis dataKey="bucket" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: '#94a3b8' }} />
              <Bar dataKey="count" name="O‘quvchilar" fill="#F472B6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
