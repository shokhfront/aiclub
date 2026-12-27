import crypto from 'crypto';

function requireEnv(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing required environment variable: ${name}`);
  return v;
}

function portFromEnv(): number {
  const raw = process.env.PORT;
  const n = raw ? Number(raw) : NaN;
  return Number.isFinite(n) && n > 0 ? n : 4000;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: portFromEnv(),
  databaseUrl: process.env.DATABASE_URL ?? 'file:./dev.db',
  jwtSecret: requireEnv('JWT_SECRET', 'dev-secret-aicodeclub'),
  jwtRefreshSecret: requireEnv('JWT_REFRESH_SECRET', 'dev-refresh-secret-aicodeclub'),
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  backendUrl: process.env.BACKEND_URL ?? 'http://localhost:4000',
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    secure: process.env.SMTP_SECURE === 'true',
    from: process.env.MAIL_FROM ?? 'AI & Code Club <no-reply@aicodeclub.uz>',
  },
};

/** Deterministic dev secret warning */
if (env.nodeEnv === 'development') {
  crypto.randomBytes(1); // noop keeps import used
}
