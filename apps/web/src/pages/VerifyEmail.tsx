import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, apiError } from '../lib/api';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [state, setState] = useState<'loading' | 'ok' | 'error'>(token ? 'loading' : 'error');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!token) return;
    api
      .get(`/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((r) => {
        setState('ok');
        setMsg(r.data.message);
      })
      .catch((err) => {
        setState('error');
        setMsg(apiError(err));
      });
  }, [token]);

  return (
    <div className="min-h-[70vh] grid place-items-center pt-16 px-4 text-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-4xl p-10 max-w-md w-full">
        {state === 'loading' && (
          <>
            <span className="text-5xl block mb-4 animate-pulse">⏳</span>
            <p className="text-slate-300">Email tasdiqlanmoqda...</p>
          </>
        )}
        {state === 'ok' && (
          <>
            <span className="text-6xl block mb-4">🎉</span>
            <h1 className="section-title text-xl mb-3">Tasdiqlandi!</h1>
            <p className="text-sm text-slate-400 mb-6">{msg}</p>
            <Link to="/dashboard" className="btn-primary w-full justify-center">
              Dashboardga o‘tish
            </Link>
          </>
        )}
        {state === 'error' && (
          <>
            <span className="text-5xl block mb-4">😕</span>
            <h1 className="section-title text-xl mb-3">Xatolik</h1>
            <p className="text-sm text-slate-400 mb-6">{msg || 'Havola yaroqsiz yoki muddati tugagan.'}</p>
            <Link to="/login" className="btn-secondary w-full justify-center">
              Kirish sahifasiga
            </Link>
          </>
        )}
      </motion.div>
    </div>
  );
}
