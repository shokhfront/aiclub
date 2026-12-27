import { useEffect } from 'react';
import { create } from 'zustand';

/** Qahramon kayfiyatlari — 3D buddy'lar shunga qarab reaksiya qiladi. */
export type BuddyMood = 'idle' | 'happy' | 'cheer' | 'clap' | 'sad' | 'think' | 'wave';

export type BuddyKey = 'fox' | 'panda' | 'cat' | 'robot' | 'owl' | 'penguin';

interface BuddyState {
  mood: BuddyMood;
  message: string | null;
  burst: number;
  burstMood: BuddyMood | null;
  react: (mood: BuddyMood, message?: string, ms?: number) => void;
}

let resetTimer: number | undefined;

/** Global buddy holati — sahifadagi har bir 3D qahramon tinglaydi. */
export const useBuddy = create<BuddyState>((set) => ({
  mood: 'idle',
  message: null,
  burst: 0,
  burstMood: null,
  react: (mood, message, ms = 2200) => {
    window.clearTimeout(resetTimer);
    set((s) => ({ mood, message: message ?? s.message, burst: s.burst + 1, burstMood: mood }));
    resetTimer = window.setTimeout(() => set({ mood: 'idle' }), ms);
  },
}));

/** Kurs slug'iga mas'ul ustoz-hayvonni qaytaradi. */
export function buddyForCourse(slug?: string): BuddyKey {
  switch (slug) {
    case 'html':
      return 'fox';
    case 'css':
      return 'panda';
    case 'javascript':
      return 'cat';
    case 'ai':
      return 'robot';
    case 'mantiq':
      return 'owl';
    case 'typing':
      return 'penguin';
    default:
      return 'fox';
  }
}

/**
 * Global klik reaksiyasi: foydalanuvchi har bir tugma/havolani bossa,
 * joriy sahifa hayvoni sevimli "happy" harakatini qiladi (throttle bilan,
 * kuchli reaksiyalarni buzmaslik uchun faqat idle holatda).
 */
export function useGlobalClickReaction() {
  const react = useBuddy((s) => s.react);
  useEffect(() => {
    let last = 0;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('button, a, [role="button"]');
      if (!el) return;
      const now = Date.now();
      const s = useBuddy.getState();
      if (s.mood !== 'idle' || now - last < 1400) return;
      last = now;
      react('happy', undefined, 1100);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [react]);
}
