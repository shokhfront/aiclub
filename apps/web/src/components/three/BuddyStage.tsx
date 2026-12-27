import { lazy, Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import { useBuddy, buddyForCourse, type BuddyKey } from '../../store/buddy';
import { MoodCharacter } from './Characters';

/**
 * BuddyStage — sahifa burchagidagi mini 3D sahna: shu sahifa kursining
 * ustoz-hayvoni yashaydi. Global buddy holatiga qarab reaksiya bildiradi:
 * chapak, sakrash, xafa bo'lish, gapirish pufakchasi va emoji portlashi.
 */

const CHARACTERS = {
  fox: lazy(() => import('./Characters').then((m) => ({ default: m.Fox }))),
  panda: lazy(() => import('./Characters').then((m) => ({ default: m.Panda }))),
  cat: lazy(() => import('./Characters').then((m) => ({ default: m.Cat }))),
  robot: lazy(() => import('./Characters').then((m) => ({ default: m.TinyRobot }))),
  owl: lazy(() => import('./Characters').then((m) => ({ default: m.Owl }))),
  penguin: lazy(() => import('./Characters').then((m) => ({ default: m.Penguin }))),
} as const;

/** Har bir reaksiya uchun portlaydigan emojilar. */
const BURST_EMOJI: Record<string, string[]> = {
  clap: ['👏', '👏', '⭐'],
  cheer: ['🎉', '⭐', '✨'],
  happy: ['😊', '✨'],
  sad: ['💧'],
};

const MOOD_MESSAGE: Record<string, string> = {
  clap: 'Zoʻr! 👏',
  cheer: 'Juda yaxshi! 🎉',
  happy: 'Rahmat!',
  sad: 'Yana urinib koʻr!',
  wave: 'Salom!',
  think: 'Oʻylab koʻramiz…',
};

function EmojiBurst({ mood, burst }: { mood: string; burst: number }) {
  const emojis = BURST_EMOJI[mood] ?? BURST_EMOJI.happy;
  return (
    <div key={burst} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
      {emojis.map((e, i) => (
        <motion.span
          key={`${burst}-${i}`}
          className="absolute text-xl"
          style={{ left: `${44 + i * 8}%`, bottom: '46%' }}
          initial={{ opacity: 0, y: 0, scale: 0.4 }}
          animate={{
            opacity: [0, 1, 1, 0],
            y: -34 - i * 12,
            x: (i - emojis.length / 2) * 22,
            scale: [0.4, 1.15, 1, 0.85],
            rotate: (i % 2 === 0 ? -1 : 1) * 18,
          }}
          transition={{ duration: 1.15, ease: 'easeOut', delay: i * 0.06 }}
        >
          {e}
        </motion.span>
      ))}
    </div>
  );
}

/**
 * BuddyBubble — faqat gapirish pufakchasi + emoji portlashi (3D'siz).
 * Mavjud 3D sahna ustiga overlay qilib qo'yiladi (masalan Typing sahifasi).
 */
export function BuddyBubble({ className = '' }: { className?: string }) {
  const mood = useBuddy((s) => s.mood);
  const message = useBuddy((s) => s.message);
  const burst = useBuddy((s) => s.burst);
  const [showMsg, setShowMsg] = useState(false);
  const [lastBurst, setLastBurst] = useState(0);

  useEffect(() => {
    if (mood === 'idle') {
      setShowMsg(false);
      return;
    }
    setShowMsg(true);
    const t = window.setTimeout(() => setShowMsg(false), 2100);
    return () => window.clearTimeout(t);
  }, [mood, burst]);

  useEffect(() => {
    if (mood !== 'idle') setLastBurst(burst);
  }, [burst, mood]);

  const label = message ?? MOOD_MESSAGE[mood] ?? '';

  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`}>
      {mood !== 'idle' && <EmojiBurst mood={mood} burst={lastBurst} />}
      <AnimatePresence>
        {showMsg && label && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.9 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-2 left-1/2 -translate-x-1/2 z-10 px-3.5 py-1.5 rounded-2xl glass-strong text-xs font-semibold whitespace-nowrap shadow-glow-primary"
          >
            {label}
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[#111a30] border-r border-b border-white/10" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CharacterMesh({ who }: { who: BuddyKey }) {
  const Char = CHARACTERS[who];
  return (
    <Suspense fallback={null}>
      <Char />
    </Suspense>
  );
}

export default function BuddyStage({
  courseSlug,
  height = 132,
  className = '',
}: {
  courseSlug?: string;
  height?: number;
  className?: string;
}) {
  const who = buddyForCourse(courseSlug);
  const mood = useBuddy((s) => s.mood);
  const message = useBuddy((s) => s.message);
  const burst = useBuddy((s) => s.burst);
  const [showMsg, setShowMsg] = useState(false);
  const [lastBurst, setLastBurst] = useState(0);

  // Reaksiya paytida gapirish pufakchasi ko'rsatiladi
  useEffect(() => {
    if (mood === 'idle') {
      setShowMsg(false);
      return;
    }
    setShowMsg(true);
    const t = window.setTimeout(() => setShowMsg(false), 2100);
    return () => window.clearTimeout(t);
  }, [mood, burst]);

  useEffect(() => {
    if (mood !== 'idle') setLastBurst(burst);
  }, [burst, mood]);

  const reacting = mood !== 'idle';
  const emojiMood = mood === 'idle' ? undefined : mood;
  const label = message ?? MOOD_MESSAGE[mood] ?? '';

  return (
    <div className={`relative select-none ${className}`} style={{ height }}>
      {/* Mini 3D sahna */}
      <div className="absolute inset-0 rounded-3xl glass overflow-hidden">
        <Suspense fallback={<div className="h-full grid place-items-center text-4xl">🐾</div>}>
          <Scene3D who={who} />
        </Suspense>
        {/* Yorug'lik halosi — reaksiya paytida */}
        <motion.div
          className="absolute inset-0 rounded-3xl pointer-events-none"
          animate={{
            boxShadow: reacting
              ? 'inset 0 0 34px rgba(96,165,250,0.22)'
              : 'inset 0 0 0px rgba(96,165,250,0)',
          }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Emoji portlashi */}
      {emojiMood && <EmojiBurst mood={emojiMood} burst={lastBurst} />}

      {/* Gapirish pufakchasi */}
      <AnimatePresence>
        {showMsg && label && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.9 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 px-3.5 py-1.5 rounded-2xl glass-strong text-xs font-semibold whitespace-nowrap shadow-glow-primary"
          >
            {label}
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[#111a30] border-r border-b border-white/10" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Scene3D({ who }: { who: BuddyKey }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.35, 3.4], fov: 40 }} gl={{ alpha: true }} style={{ background: 'transparent' }}>
      <ambientLight intensity={0.95} />
      <directionalLight position={[2.5, 4, 3]} intensity={0.85} />
      <directionalLight position={[-2.5, 2, 3]} intensity={0.35} color="#c4b5fd" />
      <pointLight position={[0, 1.5, 2]} intensity={6} color="#60A5FA" distance={8} />
      <MoodCharacter position={[0, -0.15, 0]} scale={0.92}>
        {() => <CharacterMesh who={who} />}
      </MoodCharacter>
      <ContactShadows position={[0, -1.02, 0]} opacity={0.38} scale={5.5} blur={2.4} far={2.2} color="#020617" />
    </Canvas>
  );
}
