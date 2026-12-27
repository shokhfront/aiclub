import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, X, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { api, apiError } from '../../lib/api';
import type { Course, CourseDetail } from '../../types';
import LoadingScreen from '../../components/ui/LoadingScreen';

const emptyCourse = { slug: '', title: '', description: '', icon: '📚', color: '#3B82F6', order: 0 };

export default function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<typeof emptyCourse & { id?: string } | null>(null);
  const [lessonCourse, setLessonCourse] = useState<CourseDetail | null>(null);
  const [lessonForm, setLessonForm] = useState<{ title: string; content: string; xpReward: number; order: number } | null>(null);

  const load = () => {
    api.get('/courses').then((r) => {
      setCourses(r.data.courses);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const save = async () => {
    if (!editing) return;
    try {
      if (editing.id) {
        await api.put(`/courses/${editing.id}`, editing);
        toast.success('Kurs yangilandi');
      } else {
        await api.post('/courses', editing);
        toast.success('Kurs yaratildi');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  const remove = async (c: Course) => {
    if (!confirm(`"${c.title}" kursini o‘chirishni tasdiqlaysizmi? Barcha darslar ham o‘chadi!`)) return;
    try {
      await api.delete(`/courses/${c.id}`);
      toast.success('Kurs o‘chirildi');
      load();
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  const openLessons = async (c: Course) => {
    const r = await api.get(`/courses/${c.slug}`);
    setLessonCourse(r.data.course);
  };

  const saveLesson = async () => {
    if (!lessonCourse || !lessonForm) return;
    try {
      await api.post('/lessons', { ...lessonForm, courseId: lessonCourse.id, quiz: null });
      toast.success('Dars qo‘shildi');
      setLessonForm(null);
      const r = await api.get(`/courses/${lessonCourse.slug}`);
      setLessonCourse(r.data.course);
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  const removeLesson = async (id: string) => {
    if (!confirm('Darsni o‘chirasizmi?')) return;
    try {
      await api.delete(`/lessons/${id}`);
      toast.success('Dars o‘chirildi');
      if (lessonCourse) {
        const r = await api.get(`/courses/${lessonCourse.slug}`);
        setLessonCourse(r.data.course);
      }
    } catch (err) {
      toast.error(apiError(err));
    }
  };

  if (loading) return <LoadingScreen label="Kurslar yuklanmoqda..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="section-title text-lg">Kurslarni boshqarish</h2>
        <button onClick={() => setEditing({ ...emptyCourse })} className="btn-primary !py-2 !px-4 text-sm">
          <Plus size={16} /> Yangi kurs
        </button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {courses.map((c) => (
          <div key={c.id} className="glass card-hover rounded-3xl p-5 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-20" style={{ background: c.color }} />
            <div className="flex items-start justify-between mb-3 relative">
              <span className="text-3xl">{c.icon}</span>
              <div className="flex gap-1">
                <button
                  onClick={() => openLessons(c)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-secondary hover:bg-white/8"
                  title="Darslar"
                >
                  <BookOpen size={15} />
                </button>
                <button
                  onClick={() =>
                    setEditing({ id: c.id, slug: c.slug, title: c.title, description: c.description, icon: c.icon, color: c.color, order: c.order })
                  }
                  className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-white/8"
                  title="Tahrirlash"
                >
                  <Pencil size={15} />
                </button>
                <button onClick={() => remove(c)} className="p-1.5 rounded-lg text-slate-400 hover:text-pink-neon hover:bg-white/8" title="O‘chirish">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <h3 className="font-display font-semibold mb-1 relative">{c.title}</h3>
            <p className="text-xs text-slate-400 line-clamp-2 relative mb-3">{c.description}</p>
            <div className="flex items-center gap-2 relative text-xs text-slate-500">
              <span className="px-2 py-0.5 rounded-full bg-white/6">{c._count?.lessons ?? 0} dars</span>
              <span className="px-2 py-0.5 rounded-full bg-white/6">/{c.slug}</span>
              <span className="w-4 h-4 rounded-full border border-white/20" style={{ background: c.color }} />
            </div>
          </div>
        ))}
      </div>

      {/* Course form modal */}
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
              className="glass-strong rounded-4xl p-7 w-full max-w-md max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="section-title text-lg">{editing.id ? 'Kursni tahrirlash' : 'Yangi kurs'}</h3>
                <button onClick={() => setEditing(null)} className="p-2 text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">Nomi</label>
                    <input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">Slug (URL)</label>
                    <input className="input" value={editing.slug} disabled={!!editing.id} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Tavsif</label>
                  <textarea className="input min-h-[80px]" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">Emoji</label>
                    <input className="input text-center" value={editing.icon} onChange={(e) => setEditing({ ...editing, icon: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">Rang</label>
                    <input type="color" className="input !p-1 h-[42px]" value={editing.color} onChange={(e) => setEditing({ ...editing, color: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">Tartib</label>
                    <input type="number" className="input" value={editing.order} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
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

      {/* Lessons modal */}
      <AnimatePresence>
        {lessonCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4"
            onClick={() => setLessonCourse(null)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong rounded-4xl p-7 w-full max-w-2xl max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="section-title text-lg">
                  {lessonCourse.icon} {lessonCourse.title} — darslar
                </h3>
                <button onClick={() => setLessonCourse(null)} className="p-2 text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-2.5 mb-5">
                {lessonCourse.lessons.map((l) => (
                  <div key={l.id} className="flex items-center gap-3 bg-white/4 rounded-2xl px-4 py-3">
                    <span className="w-7 h-7 rounded-lg bg-primary/20 text-primary grid place-items-center text-xs font-bold shrink-0">
                      {l.order + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{l.title}</p>
                      <p className="text-xs text-slate-500">{l.xpReward} XP</p>
                    </div>
                    <button onClick={() => removeLesson(l.id)} className="p-1.5 text-slate-500 hover:text-pink-neon">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {lessonCourse.lessons.length === 0 && <p className="text-sm text-slate-500 text-center py-4">Hali darslar yo‘q</p>}
              </div>

              <button
                onClick={() => setLessonForm({ title: '', content: '# Yangi dars', xpReward: 20, order: lessonCourse.lessons.length })}
                className="btn-secondary w-full justify-center"
              >
                <Plus size={16} /> Yangi dars qo‘shish
              </button>

              {/* Lesson form */}
              <AnimatePresence>
                {lessonForm && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="mt-5 space-y-3 border-t border-white/8 pt-5">
                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5">Dars nomi</label>
                        <input className="input" value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-slate-400 block mb-1.5">XP mukofot</label>
                          <input type="number" className="input" value={lessonForm.xpReward} onChange={(e) => setLessonForm({ ...lessonForm, xpReward: Number(e.target.value) })} />
                        </div>
                        <div>
                          <label className="text-xs text-slate-400 block mb-1.5">Tartib raqami</label>
                          <input type="number" className="input" value={lessonForm.order} onChange={(e) => setLessonForm({ ...lessonForm, order: Number(e.target.value) })} />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 block mb-1.5">Kontent (markdown-ish, ``` bilan kod bloklari)</label>
                        <textarea
                          className="input font-mono text-xs min-h-[160px]"
                          value={lessonForm.content}
                          onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                        />
                      </div>
                      <button onClick={saveLesson} className="btn-primary w-full">
                        Darsni saqlash
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
