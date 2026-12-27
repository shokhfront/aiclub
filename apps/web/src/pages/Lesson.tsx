import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, PlayCircle, Sparkles, Trophy, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { api, apiError } from '../lib/api';
import type { LessonFull, CompleteLessonResponse, QuizQuestion } from '../types';
import { useAuth } from '../store/auth';
import { useBuddy } from '../store/buddy';
import BuddyStage from '../components/three/BuddyStage';
import LoadingScreen from '../components/ui/LoadingScreen';

/* ---------- Mini code editor with run preview ---------- */

function CodeEditor({ initialCode, courseSlug }: { initialCode: string; courseSlug?: string }) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<string[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const react = useBuddy((s) => s.react);

  const run = () => {
    const logs: string[] = [];
    const fakeConsole = {
      log: (...args: unknown[]) => {
        logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
      },
    };
    try {
      // eslint-disable-next-line no-new-func
      const fn = new Function('console', code);
      fn(fakeConsole);
      setOutput(logs.length ? logs : ['(kod ishladi — console.log qo‘shib ko‘ring)']);
      react('clap', 'Ishladi! 👏');
    } catch (e) {
      setOutput([`❌ Xatolik: ${e instanceof Error ? e.message : String(e)}`]);
      react('sad', 'Xato bor…');
    }
  };

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/8">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="ml-3 text-xs text-slate-400 font-mono">code.js</span>
        </div>
        <button onClick={run} className="btn-primary !py-1.5 !px-3.5 text-xs">
          ▶ Ishga tushirish
        </button>
      </div>
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        spellCheck={false}
        rows={10}
        className="w-full bg-navy-950/80 text-emerald-300 font-mono text-sm p-4 outline-none resize-y border-0"
      />
      {output.length > 0 && (
        <div className="bg-navy-950/60 border-t border-white/8 p-4 font-mono text-xs">
          <p className="text-slate-500 mb-1.5">Console:</p>
          {output.map((l, i) => (
            <p key={i} className={l.startsWith('❌') ? 'text-red-400' : 'text-secondary'}>
              {l}
            </p>
          ))}
        </div>
      )}
      <iframe ref={iframeRef} title="preview" className="hidden" />
    </div>
  );
}

/* ---------- Quiz ---------- */

function Quiz({ questions, courseSlug, onScore }: { questions: QuizQuestion[]; courseSlug?: string; onScore: (correct: boolean) => void }) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const react = useBuddy((s) => s.react);

  const q = questions[idx];
  if (!q) return null;

  const pick = (i: number) => {
    if (answered) return;
    setSelected(i);
    setAnswered(true);
    const ok = i === q.correct;
    if (ok) {
      setCorrectCount((c) => c + 1);
      react('clap', 'To‘g‘ri! 👏');
    } else {
      toast.error('Xato javob — yana harakat qil!');
      react('sad', 'Xato javob…');
    }
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      setFinished(true);
      onScore(correctCount === questions.length);
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
      setAnswered(false);
    }
  };

  if (finished) {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <span className="text-5xl block mb-3">{correctCount === questions.length ? '🎉' : '💪'}</span>
        <h3 className="section-title text-xl mb-2">
          {correctCount} / {questions.length} to‘g‘ri!
        </h3>
        <p className="text-sm text-slate-400">
          {correctCount === questions.length ? 'A’lo natija! To‘liq XP olasiz.' : 'Yaxshi! Keyingi darsga o‘tamiz.'}
        </p>
      </div>
    );
  }

  return (
    <div className="glass rounded-3xl p-7">
      <div className="flex items-center justify-between mb-5">
        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary/18 text-primary">
          Savol {idx + 1}/{questions.length}
        </span>
        <span className="text-xs text-slate-500">🧠 Bilimingizni tekshiramiz</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.3 }}
        >
          <h3 className="font-semibold text-lg mb-5">{q.question}</h3>
          <div className="space-y-3">
            {q.options.map((opt, i) => {
              const isCorrect = answered && i === q.correct;
              const isWrong = answered && i === selected && i !== q.correct;
              return (
                <button
                  key={i}
                  onClick={() => pick(i)}
                  disabled={answered}
                  className={`w-full text-left px-5 py-3.5 rounded-2xl border transition-all ${
                    isCorrect
                      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                      : isWrong
                        ? 'border-red-400/60 bg-red-500/15 text-red-300'
                        : 'border-white/10 bg-white/4 hover:border-primary/50 hover:bg-primary/8'
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-white/8 grid place-items-center text-xs font-bold">
                      {String.fromCharCode(65 + i)}
                    </span>
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>
          {answered && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
              {q.explanation && (
                <p className="text-sm text-slate-400 glass rounded-xl p-3.5 mb-4">💡 {q.explanation}</p>
              )}
              <button onClick={next} className="btn-primary">
                {idx + 1 >= questions.length ? 'Yakunlash' : 'Keyingi savol'} <ArrowRight size={15} />
              </button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- Lesson page ---------- */

export default function LessonPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const react = useBuddy((s) => s.react);
  const [lesson, setLesson] = useState<LessonFull | null>(null);
  const [siblings, setSiblings] = useState<{ id: string; title: string }[]>([]);
  const [quizDone, setQuizDone] = useState(false);
  const [result, setResult] = useState<CompleteLessonResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCode, setIsCode] = useState(false);

  useEffect(() => {
    setLoading(true);
    setQuizDone(false);
    setResult(null);
    window.scrollTo({ top: 0 });
    api
      .get(`/lessons/${id}`)
      .then(async (r) => {
        setLesson(r.data.lesson);
        setIsCode(r.data.lesson.content.includes('```'));
        // Fetch course for siblings
        const c = await api.get(`/courses/${r.data.lesson.course.slug}`);
        setSiblings(
          c.data.course.lessons.map((l: { id: string; title: string }) => ({ id: l.id, title: l.title }))
        );
      })
      .finally(() => setLoading(false));
  }, [id]);

  const codeFromBlock = useMemo(() => {
    if (!lesson) return '// Kodni shu yerga yozing\nconsole.log("Salom, dunyo!");';
    const m = lesson.content.match(/```(?:javascript|js)\n([\s\S]*?)```/);
    return m ? m[1] : '// Kodni shu yerga yozing\nconsole.log("Salom, dunyo!");';
  }, [lesson]);

  const nextLesson = () => {
    const i = siblings.findIndex((s) => s.id === lesson?.id);
    return i >= 0 && i + 1 < siblings.length ? siblings[i + 1] : null;
  };

  const complete = async () => {
    if (!user) {
      toast.info('Darsni yakunlash uchun tizimga kiring');
      navigate('/login', { state: { from: `/lessons/${id}` } });
      return;
    }
    try {
      const res = await api.post<CompleteLessonResponse>('/progress/lesson', { lessonId: id });
      setResult(res.data);
      setUser({ ...user, xp: res.data.xp, level: res.data.level });
      react('cheer', `+${res.data.xpGained} XP! 🎉`, 3000);
      if (res.data.newBadges?.length) {
        toast.success(`🏆 Yangi nishon: ${res.data.newBadges.join(', ')}!`);
      }
      if (res.data.leveledUp) {
        toast.success(`⬆️ Daraja ${res.data.level}! Tabriklaymiz!`);
      }
    } catch (err) {
      toast.error(apiError(err));
      react('sad', 'Muammo bo‘ldi…');
    }
  };

  if (loading) return <LoadingScreen label="Dars yuklanmoqda..." />;
  if (!lesson)
    return (
      <div className="pt-40 text-center text-slate-400">
        Dars topilmadi. <Link to="/courses" className="text-primary hover:underline">Kurslarga qaytish</Link>
      </div>
    );

  const next = nextLesson();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-16">
      <div className="flex items-center justify-between mb-6">
        <Link
          to={`/courses/${lesson.course.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={15} /> {lesson.course.title} kursiga
        </Link>
        <span className="text-xs px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-300 flex items-center gap-1.5">
          <Zap size={12} /> {lesson.xpReward} XP
        </span>
      </div>

      {/* Completion celebration */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="glass rounded-4xl p-8 mb-8 text-center border border-amber-400/25"
          >
            <span className="text-6xl block mb-3">🎉</span>
            <h2 className="section-title text-2xl mb-2">
              +{result.xpGained} XP {result.leveledUp && `— Daraja ${result.level}!`}
            </h2>
            <p className="text-sm text-slate-400 mb-2">
              Dars yakunlandi! Kurs progressi: <span className="text-secondary font-bold">{result.coursePercentage}%</span>
            </p>
            {result.newBadges?.length ? (
              <p className="text-sm text-amber-300">🏆 Yangi nishonlar: {result.newBadges.join(', ')}</p>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Title + ustoz hayvon (shu sahifaning yagona 3D sahnasi — barcha reaksiyalar shu yerda) */}
      <div className="flex items-start justify-between gap-6 mb-6">
        <div className="flex items-start gap-4">
          <span className="text-5xl shrink-0">{lesson.course.icon}</span>
          <div>
            <h1 className="section-title text-3xl leading-tight">{lesson.title}</h1>
            <p className="text-sm text-slate-500 mt-1">
              {lesson.course.title} • {lesson.order + 1}-dars
            </p>
          </div>
        </div>
        <BuddyStage courseSlug={lesson.course.slug} height={110} className="w-[150px] shrink-0 hidden sm:block" />
      </div>

      {/* Video */}
      {lesson.videoUrl && (
        <div className="glass rounded-3xl overflow-hidden mb-8 aspect-video">
          <iframe
            src={lesson.videoUrl}
            title={lesson.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {/* Content */}
      <div className="glass rounded-3xl p-7 mb-8 prose-invert">
        <LessonContent content={lesson.content} />
      </div>

      {/* Interactive code editor */}
      {isCode && (
        <div className="mb-8">
          <h2 className="section-title text-lg mb-3 flex items-center gap-2">
            <PlayCircle size={19} className="text-secondary" /> Amaliyot — kodni o‘zgartirib ko‘ring!
          </h2>
          <CodeEditor initialCode={codeFromBlock} courseSlug={lesson.course.slug} />
        </div>
      )}

      {/* Quiz */}
      {lesson.quiz?.questions?.length ? (
        <div className="mb-8">
          <h2 className="section-title text-lg mb-3 flex items-center gap-2">
            <Sparkles size={18} className="text-violet-soft" /> Yakuniy quiz
          </h2>
          <Quiz questions={lesson.quiz.questions} courseSlug={lesson.course.slug} onScore={() => setQuizDone(true)} />
        </div>
      ) : null}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center gap-4 mt-10">
        <button
          onClick={complete}
          disabled={!!result}
          onMouseEnter={() => {
            const s = useBuddy.getState();
            if (s.mood === 'idle') s.react('wave', 'Omad!', 900);
          }}
          className="btn-primary w-full sm:w-auto"
        >
          {result ? (
            <>
              <CheckCircle2 size={17} /> Yakunlandi
            </>
          ) : (
            <>
              <Trophy size={17} /> Darsni yakunlash (+XP)
            </>
          )}
        </button>
        {next && (
          <button onClick={() => navigate(`/lessons/${next.id}`)} className="btn-secondary w-full sm:w-auto">
            Keyingi dars: {next.title.slice(0, 24)}... <ArrowRight size={15} />
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Renders content with markdown-lite (code blocks, bold) ---------- */

function LessonContent({ content }: { content: string }) {
  const blocks = content.split(/```/);
  return (
    <div className="space-y-4 text-[15px] leading-relaxed">
      {blocks.map((block, i) => {
        if (i % 2 === 1) {
          // code block — strip language line
          const code = block.split('\n').slice(block.startsWith('html') || block.startsWith('css') || block.startsWith('javascript') ? 1 : 0).join('\n');
          return (
            <pre key={i} className="bg-navy-950/80 border border-white/8 rounded-2xl p-4 overflow-x-auto text-sm font-mono text-emerald-300 whitespace-pre">
              {code}
            </pre>
          );
        }
        // text — render **bold** and lines
        return (
          <div key={i} className="space-y-2 text-slate-300">
            {block.split('\n').filter(Boolean).map((line, j) => {
              const html = line
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white">$1</strong>')
                .replace(/`([^`]+)`/g, '<code class="bg-white/8 text-secondary rounded px-1.5 py-0.5 text-[13px] font-mono">$1</code>');
              return <p key={j} dangerouslySetInnerHTML={{ __html: html }} />;
            })}
          </div>
        );
      })}
    </div>
  );
}
