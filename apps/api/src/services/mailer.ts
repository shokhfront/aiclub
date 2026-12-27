import nodemailer from 'nodemailer';
import { env } from '../config/env';

function getTransport() {
  if (!env.smtp.host) return null;
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
  });
}

export async function sendMail(to: string, subject: string, html: string): Promise<void> {
  const transport = getTransport();
  if (!transport) {
    console.log('\n========== EMAIL (dev mode — SMTP sozlanmagan) ==========');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(html);
    console.log('==========================================================\n');
    return;
  }
  await transport.sendMail({ from: env.smtp.from, to, subject, html });
}

export function verificationEmail(name: string, link: string): string {
  return `
  <div style="font-family:Inter,Arial,sans-serif;background:#0A0F1C;color:#fff;padding:32px;border-radius:16px">
    <h2 style="color:#60A5FA">Salom, ${name}! 👋</h2>
    <p>AI &amp; Code Club platformasiga xush kelibsiz. Emailingizni tasdiqlash uchun quyidagi tugmani bosing:</p>
    <p><a href="${link}" style="background:linear-gradient(90deg,#3B82F6,#06B6D4);color:#fff;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:600">Emailni tasdiqlash</a></p>
    <p style="color:#94A3B8;font-size:13px">Havola 24 soat davomida amal qiladi. Agar siz ro‘yxatdan o‘tmagan bo‘lsangiz, bu xabarni e’tiborsiz qoldiring.</p>
  </div>`;
}

export function resetEmail(name: string, link: string): string {
  return `
  <div style="font-family:Inter,Arial,sans-serif;background:#0A0F1C;color:#fff;padding:32px;border-radius:16px">
    <h2 style="color:#60A5FA">Parolni tiklash 🔑</h2>
    <p>Salom, ${name}. Parolingizni tiklash uchun quyidagi tugmani bosing:</p>
    <p><a href="${link}" style="background:linear-gradient(90deg,#8B5CF6,#06B6D4);color:#fff;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:600">Parolni tiklash</a></p>
    <p style="color:#94A3B8;font-size:13px">Havola 1 soat davomida amal qiladi.</p>
  </div>`;
}
