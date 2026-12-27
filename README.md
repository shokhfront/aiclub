# 🚀 AI & Code Club

**O‘zbekiston maktab o‘quvchilari (10–18 yosh) uchun 3D motion va gamifikatsiyali kod o‘rganish platformasi.**

Interfeys to‘liq o‘zbek tilida. 3D qahramonlar (🦊 Tuzoq — HTML, 🐼 Panda — CSS, 🐱 Mushuk — JavaScript, 🤖 Robot — AI, 🐧 Penguen — Typing), XP tizimi, nishonlar, streak, reytinglar va real admin panel — hammasi mavjud.

---

## 🧱 Texnologiyalar

| Qatlam | Texnologiyalar |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Zustand, Axios |
| 3D / Motion | Three.js, React Three Fiber, Drei, Framer Motion, GSAP ScrollTrigger |
| Grafiklar | Recharts, Lucide React |
| Backend | Node.js 20, Express, TypeScript, Socket.io |
| Baza | PostgreSQL (Neon/Supabase) — Prisma ORM; lokal demo uchun SQLite |
| Auth | JWT (access + refresh rotatsiya), bcrypt, email tasdiqlash, parol tiklash |
| Validatsiya | Zod (API + forma) |

---

## 📁 Struktura

```
aicodeclub/
├─ apps/
│  ├─ api/                  # Express + Prisma backend
│  │  ├─ prisma/
│  │  │  ├─ schema.prisma           # SQLite (lokal demo)
│  │  │  ├─ schema.postgres.prisma  # PostgreSQL (production)
│  │  │  ├─ seed.ts                 # Kurslar + darslar + quizlar + demo userlar
│  │  │  └─ seedDemo.ts             # 128 demo o‘quvchi + progress + typing natijalar
│  │  └─ src/
│  │     ├─ config/         # env, prisma client
│  │     ├─ middleware/     # auth (JWT), error handler
│  │     ├─ routes/         # auth, courses, lessons, progress, typing, badges, leaderboard, admin, contact
│  │     └─ services/       # token, mailer, XP/badge engine
│  └─ web/                  # React + Vite frontend
│     └─ src/
│        ├─ components/
│        │  ├─ three/       # HeroScene, Characters (5 ta), Props, PenguinTypingScene
│        │  ├─ layout/      # Navbar, Footer, ProtectedRoute, AdminRoute
│        │  ├─ ui/          # LoadingScreen (3D robot), ProgressRing, SectionHeading
│        │  └─ charts/      # WeeklyActivity
│        ├─ pages/          # Home, Courses, Lesson, Typing, Dashboard, Admin/* ...
│        ├─ store/          # Zustand auth (persist)
│        └─ lib/            # Axios client (token refresh)
└─ package.json             # root skriptlar
```

---

## ⚡ Tez boshlash (lokal)

Talablar: Node.js 20+, npm.

```bash
# 1. Backend
cd apps/api
npm install
cp .env.example .env          # SQLite bilan ishlaydi, o‘zgartirish shart emas
npx prisma migrate dev        # baza + jadval yaratadi
npm run prisma:seed           # 6 kurs, 20 dars, quizlar, admin/teacher/student
npm run prisma:seed:demo      # 128 demo o‘quvchi (ixtiyoriy, lekin tavsiya)
npm run dev                   # http://localhost:4000

# 2. Frontend (yangi terminal)
cd apps/web
npm install
npm run dev                   # http://localhost:5173
```

Yoki root'dan:

```bash
npm install && npm run install:all
npm run seed && npm run seed:demo
npm run dev                   # ikkala serverni birga ishga tushiradi
```

### Demo akkountlar

| Rol | Email | Parol |
| --- | --- | --- |
| Admin | `admin@aicodeclub.uz` | `admin123` |
| O‘qituvchi | `teacher@aicodeclub.uz` | `teacher123` |
| O‘quvchi | `shohruh@aicodeclub.uz` | `shohruh123` |
| Demo o‘quvchilar | `demo0@aicodeclub.uz` … `demo127@…` | `demo1234` |

---

## 🔐 Environment o‘zgaruvchilar

To‘liq ro‘yxat: `apps/api/.env.example`

| O‘zgaruvchi | Tavsif |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (production) yoki `file:./dev.db` (lokal) |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | Token imzolash kalitlari (uzun random string) |
| `SMTP_HOST/PORT/USER/PASS` | Email yuborish uchun (bo‘sh bo‘lsa — dev rejimda konsolga chiqadi) |
| `MAIL_FROM` | Yuboruvchi manzili |
| `FRONTEND_URL` | CORS va email havolalari uchun |
| `BACKEND_URL` | Server public manzili |
| `PORT` | API port (default 4000) |

---

## 🗄️ Production bazaga o‘tish (PostgreSQL)

Prisma sxemasi ikkala dialektga tayyor:

```bash
cd apps/api

# 1. schema.prisma ichida provider = "postgresql" qiling
#    (yoki tayyor fayldan nusxa oling: schema.postgres.prisma)
cp prisma/schema.postgres.prisma prisma/schema.prisma

# 2. .env ga Neon/Supabase stringini qo‘ying
#    DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"

# 3. Migratsiya + seed
npx prisma migrate deploy
npx tsx prisma/seed.ts
npx tsx prisma/seedDemo.ts   # demo ma'lumot kerak bo‘lsa
```

Raw SQL ishlatilmagan — barcha so‘rovlar Prisma client orqali, shuning uchun SQLite ↔ Postgres o‘tish muammosiz.

---

## 🔌 API Endpoints

### Auth
| Metod | Yo‘l | Tavsif |
| --- | --- | --- |
| POST | `/api/auth/register` | Ro‘yxatdan o‘tish (JWT qaytaradi + verify email) |
| POST | `/api/auth/login` | Kirish (access + refresh token) |
| POST | `/api/auth/refresh` | Access token yangilash (refresh rotatsiya) |
| POST | `/api/auth/logout` | Refresh tokenni bekor qilish |
| GET | `/api/auth/me` | Joriy foydalanuvchi |
| GET | `/api/auth/verify-email?token=` | Email tasdiqlash |
| POST | `/api/auth/forgot-password` | Reset havolasi yuborish |
| POST | `/api/auth/reset-password` | Yangi parol o‘rnatish |

### Kontent va progress
| Metod | Yo‘l | Ruxsat |
| --- | --- | --- |
| GET | `/api/courses`, `/api/courses/:idOrSlug` | Public |
| POST/PUT/DELETE | `/api/courses[/:id]` | Admin |
| GET/POST/PUT/DELETE | `/api/lessons[/:id]` | GET public, qolgan Admin |
| GET | `/api/progress` | Auth |
| POST | `/api/progress/lesson` | Auth — darsni yakunlash, XP + nishon beradi |
| GET/POST | `/api/typing` | Auth — natijalar / yangi natija (XP) |
| GET | `/api/typing/leaderboard` | Public |
| GET | `/api/badges`, `/api/badges/definitions`, `/api/badges/evaluate` | Auth/definitions public |
| POST | `/api/badges/award` | Admin |
| GET | `/api/leaderboard?range=weekly\|all` | Public |
| POST | `/api/contact` | Public |

### Admin
| Metod | Yo‘l |
| --- | --- |
| GET | `/api/admin/stats` — asosiy kartalar + 30 kunlik aktivlik |
| GET | `/api/admin/students?search=&sort=&dir=` — qidiruv/saralash |
| GET/PUT/DELETE | `/api/admin/students/:id` |
| GET | `/api/admin/analytics` — o‘sish, mashhurlik, WPM taqsimoti |
| GET | `/api/admin/messages` — aloqa formasi inbox |

Real-time: Socket.io `/socket.io` — typing room’lari (`typing:join`, `typing:progress`, `typing:finish`).

---

## 🏆 Gamifikatsiya qoidalari

- **XP**: dars = `xpReward` (quiz 100% → 100%, aks holda 70%); typing = `wpm × accuracy × 0.5` (min 5).
- **Daraja**: har daraja 20% qimmatlashadi (100 → 220 → 364 …).
- **Streak**: har kuni kirilsa +1; bir kun o‘tkazib yuborilsa 0 ga tushadi.
- **Nishonlar** (avtomatik): First Website (HTML 100%), JS Explorer (JS 50%), CSS Artist (CSS 50%), AI Beginner (AI 10%), Mantiq Ustasi (Mantiq 50%), Typing Master (50+ WPM), 7 Day Streak, Doimiy O‘quvchi (10 dars), XP Yig‘uvchi (500 XP).

---

## 🚀 Deploy

### Frontend → Vercel
1. Vercel'da yangi project → `apps/web` papkani ko‘rsating.
2. Build: `npm run build`, Output: `dist`.
3. Env: `VITE_API_URL=https://<api-url>/api` (bo‘lmasa same-origin proxy ishlaydi).

### Backend → Railway / Render
1. Yangi service → repo, root: `apps/api`.
2. Build: `npm install && npx prisma generate && npm run build`, Start: `npm start`.
3. Env o‘zgaruvchilarni kiriting (DATABASE_URL — Neon/Supabase, JWT secrets, FRONTEND_URL…).
4. Bir marta: `npx prisma migrate deploy && npx tsx prisma/seed.ts`.

---

## 🧩 3D modellarni almashtirish

Hozir qahramonlar **procedural primitives** dan yig‘ilgan (GLTF yuklamaydi — shuning uchun sahifa tez). O‘z GLB modellaringizga almashtirish uchun:

1. `apps/web/src/components/three/Characters.tsx` ichidagi kerakli komponentni (masalan `Fox`) toping.
2. `useGLTF` bilan almashtiring:

```tsx
import { useGLTF } from '@react-three/drei';

export function Fox(props) {
  const { scene } = useGLTF('/models/fox.glb');
  return <primitive object={scene.clone()} {...props} />;
}
useGLTF.preload('/models/fox.glb');
```

3. `.glb` fayllarni `apps/web/public/models/` ga qo‘ying. Drei’ning `useAnimations` bilan idle animatsiyalarni ham ulash mumkin.

---

## 📊 Performance

- 3D sahifalar faqat kerak bo‘lganda lazy-load qilinadi (`React.lazy`), `three` alohida chunk (gzip ~295 KB).
- Kurslar/dashboard/admin — o‘z chunk’larida. LCP < 3s kutilganida (3D skeleton fallback bilan).
- `dpr={[1, 1.75]}` cheklovi bilan retina’da ham FPS baland.

---

## 📝 Litsenziya

Tashkiliy foydalanish uchun ochiq. O‘quv maqsadida erkin ishlating.
