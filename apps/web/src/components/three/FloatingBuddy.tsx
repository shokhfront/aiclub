import { useLocation } from 'react-router-dom';
import { useGlobalClickReaction } from '../../store/buddy';
import BuddyStage from './BuddyStage';

/**
 * FloatingBuddy — barcha sahifalarning burchagida yashovchi mini ustoz.
 * Foydalanuvchi har bir tugmani bossa reaksiya beradi (global click hook).
 * Bosh sahifada (hero qahramonlar), Typing'da (penguen sahnasi), dars
 * sahifasida (o'z BuddyStage'i bor) va admin panelida ko'rinmaydi.
 */

function slugFromPath(pathname: string): string | undefined {
  const m = pathname.match(/^\/courses\/([^/]+)/);
  return m?.[1];
}

export default function FloatingBuddy() {
  const { pathname } = useLocation();
  useGlobalClickReaction();

  const hidden =
    pathname === '/' ||
    pathname.startsWith('/typing') ||
    pathname.startsWith('/lessons') ||
    pathname.startsWith('/admin');

  if (hidden) return null;

  return (
    <div className="fixed bottom-5 left-5 z-40 w-[118px] hidden lg:block pointer-events-none">
      <BuddyStage courseSlug={slugFromPath(pathname)} height={108} />
    </div>
  );
}
