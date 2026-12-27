import { Link } from 'react-router-dom';
import { Terminal, Mail, Send, Instagram, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/8 bg-navy-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary grid place-items-center">
                <Terminal size={19} />
              </span>
              <span className="font-display font-bold text-lg">
                AI &amp; Code <span className="text-gradient">Club</span>
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              O‘zbekiston maktab o‘quvchilari (10–18 yosh) uchun 3D motion, kichkina do‘stlar va o‘yin
              elementlari bilan kod o‘rganish platformasi. Kelajakni kod bilan yarat!
            </p>
            <div className="flex items-center gap-3 mt-5">
              <a
                href="https://t.me/aicodeclub"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg glass grid place-items-center text-slate-300 hover:text-secondary hover:border-secondary/50 transition-colors"
                aria-label="Telegram"
              >
                <Send size={16} />
              </a>
              <a
                href="https://instagram.com/aicodeclub"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg glass grid place-items-center text-slate-300 hover:text-pink-neon hover:border-pink-neon/50 transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={16} />
              </a>
              <a
                href="https://youtube.com/@aicodeclub"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg glass grid place-items-center text-slate-300 hover:text-primary hover:border-primary/50 transition-colors"
                aria-label="YouTube"
              >
                <Youtube size={16} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4 text-sm uppercase tracking-wider text-slate-300">
              Sahifalar
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/courses" className="hover:text-white transition-colors">Kurslar</Link></li>
              <li><Link to="/typing" className="hover:text-white transition-colors">Typing practice</Link></li>
              <li><Link to="/achievements" className="hover:text-white transition-colors">Yutuqlar</Link></li>
              <li><Link to="/leaderboard" className="hover:text-white transition-colors">Reyting</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">Biz haqimizda</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4 text-sm uppercase tracking-wider text-slate-300">
              Ma’lumot
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/faq" className="hover:text-white transition-colors">Savol-javob</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Aloqa</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Maxfiylik siyosati</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Foydalanish shartlari</Link></li>
              <li className="flex items-center gap-1.5">
                <Mail size={13} /> info@aicodeclub.uz
              </li>
            </ul>
          </div>
        </div>

        <div className="h-px bg-white/8 my-8" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 AI &amp; Code Club. Barcha huquqlar himoyalangan.</p>
          <p>
            ❤️ bilan Toshkentda yaratilgan — <span className="text-gradient font-semibold">Kelajakni kod bilan yarat!</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
