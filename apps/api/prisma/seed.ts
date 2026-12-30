import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation?: string;
}

interface LessonSeed {
  title: string;
  content: string;
  videoUrl?: string;
  xpReward: number;
  quiz?: QuizQuestion[];
}

interface CourseSeed {
  slug: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  lessons: LessonSeed[];
}

export const COURSES: CourseSeed[] = [
  {
    slug: 'html',
    title: 'HTML',
    description: 'Veb-saytlarning poydevori — teglar, sarlavhalar, rasm va havolalar bilan birinchi sahifangni yarat!',
    icon: '🦊',
    color: '#F97316',
    lessons: [
      {
        title: 'HTML nima?',
        xpReward: 20,
        content: `HTML (HyperText Markup Language) — veb-sahifalarning tili.

Har bir sayt — Google, YouTube, hatto shu platforma ham — HTML asosida qurilgan. HTML sahifaning **skeleti**: sarlavhalar, matn, rasmlar va tugmalar joylashuvi.

Eng oddiy HTML sahifa shunday ko'rinadi:

\`\`\`html
<!DOCTYPE html>
<html>
  <head>
    <title>Mening sahifam</title>
  </head>
  <body>
    <h1>Salom, dunyo!</h1>
    <p>Bu mening birinchi paragrafim.</p>
  </body>
</html>
\`\`\`

**Asosiy tushunchalar:**
- \`<html>\` — butun sahifani o'rab turadigan ildiz element
- \`<head>\` — brauzer uchun ma'lumotlar (sarlavha, meta)
- \`<body>\` — foydalanuvchi ko'radigan barcha kontent
- \`<h1>\`... \`<h6>\` — sarlavhalar (katta — kichik)
- \`<p>\` — paragraf (matn bloki)

Dars oxirida birinchi sahifangni yaratib bo'lasan! 🦊`,
        quiz: [
          {
            question: 'HTML nimani anglatadi?',
            options: [
              'HyperText Markup Language',
              'HighText Machine Language',
              'Home Tool Markup Language',
            ],
            correct: 0,
            explanation: 'HTML — HyperText Markup Language, ya\u2019ni gipermatn belgilash tili.',
          },
          {
            question: 'Qaysi teg eng katta sarlavha yozadi?',
            options: ['<h6>', '<h1>', '<head>'],
            correct: 1,
            explanation: '<h1> eng katta sarlavha, <h6> eng kichigi.',
          },
          {
            question: "Ko'rinadigan kontent qaysi teg ichida bo'ladi?",
            options: ['<body>', '<head>', '<html>'],
            correct: 0,
            explanation: '<body> — sahifada ko\u2019rinadigan asosiy qism.',
          },
        ],
      },
      {
        title: 'Matn va sarlavhalar',
        xpReward: 20,
        content: `Matn bilan ishlash — HTML'dagi eng ko'p ishlatiladigan ko'nikma.

**Sarlavhalar** 6 darajada bo'ladi:

\`\`\`html
<h1>Asosiy sarlavha</h1>
<h2>Bo'lim sarlavhasi</h2>
<h3>Kichik bo'lim</h3>
\`\`\`

**Matn formatlash:**

\`\`\`html
<p>Oddiy matn</p>
<p><b>Qalin matn</b></p>
<p><i>Italic matn</i></p>
<p><mark>Birlangan matn</mark></p>
\`\`\`

**Ro'yxatlar:**

\`\`\`html
<ul>
  <li>Bu tartibsiz ro'yxat</li>
  <li>Har bir narsa <li> ichida</li>
</ul>

<ol>
  <li>Bu tartibli ro'yxat</li>
  <li>Raqamlar bilan</li>
</ol>
\`\`\`

🦊 Topshiriq: o'z sevimli mashg'ulotlaring haqida 5 ta bandli ro'yxat yarating!`,
        quiz: [
          {
            question: 'Tartibli ro\'yxat qaysi teg bilan yaratiladi?',
            options: ['<ul>', '<ol>', '<list>'],
            correct: 1,
          },
          {
            question: 'Ro\'yxat bandi qaysi teg ichida yoziladi?',
            options: ['<li>', '<item>', '<p>'],
            correct: 0,
          },
        ],
      },
      {
        title: 'Rasmlar va havolalar',
        xpReward: 25,
        content: `Saytlarni jonlantiradigan narsa — rasmlar va havolalar.

**Rasm qo'shish:**

\`\`\`html
<img src="kitty.jpg" alt="Mushuk rasmi" width="300">
\`\`\`

- \`src\` — rasm faylining manzili
- \`alt\` — rasm yuklanmasa ko'rinadigan matn (muhim!)

**Havola (link) qo'shish:**

\`\`\`html
<a href="https://aicodeclub.uz">AI & Code Club saytiga o'tish</a>
\`\`\`

- \`href\` — o'tiladigan manzil
- \`target="_blank"\` — yangi oynada ochish

**Rasm ichiga link ham solish mumkin:**

\`\`\`html
<a href="https://aicodeclub.uz">
  <img src="banner.png" alt="Banner">
</a>
\`\`\``,
        quiz: [
          {
            question: 'Rasm uchun qaysi atribut majburiy?',
            options: ['src', 'width', 'style'],
            correct: 0,
          },
          {
            question: 'Havola qaysi teg bilan yoziladi?',
            options: ['<link>', '<a>', '<href>'],
            correct: 1,
          },
        ],
      },
      {
        title: 'Birinchi saytingni yarat! 🏆',
        xpReward: 35,
        content: `Endi hammasini birlashtirib, **o'zing haqida shaxsiy sahifa** yaratamiz!

\`\`\`html
<!DOCTYPE html>
<html>
  <head>
    <title>Men haqimda</title>
  </head>
  <body>
    <h1>Salom! Men Shohruh</h1>
    <img src="me.jpg" alt="Mening rasimim">
    <p>Men 12 yoshdaman va kod o'rganishni yaxshi ko'raman.</p>

    <h2>Sevimli mashg'ulotlarim</h2>
    <ol>
      <li>Kompyuter o'yinlari</li>
      <li>Chizgan rasm chizish</li>
      <li>Futbol o'ynash</li>
    </ol>

    <h2>Aloqa</h2>
    <a href="mailto:men@example.com">Menga xabar yozish</a>
  </body>
</html>
\`\`\`

Bu darsni tugatganingiz uchun **First Website 🏆** nishoni olasiz! Tabriklaymiz, veb-dasturchi bo'lish yo'lida birinchi qadam!`,
        quiz: [
          {
            question: 'Sahifaning nomi brauzer yorlig\'ida qayerda ko\'rinadi?',
            options: ['<title> ichida', '<body> ichida', '<img> ichida'],
            correct: 0,
          },
        ],
      },
    ],
  },
  {
    slug: 'css',
    title: 'CSS',
    description: 'Saytlaringni ranglar, shriftlar va animatsiyalar bilan chiroyli qil — CSS bu vebning kiyimi!',
    icon: '🐼',
    color: '#06B6D4',
    lessons: [
      {
        title: 'CSS nima va qanday ishlaydi?',
        xpReward: 20,
        content: `CSS (Cascading Style Sheets) — sahifaning **tashqi ko'rinishi** uchun javob beradi. Agar HTML — uyning devorlari bo'lsa, CSS — bo'yoq va mebel.

\`\`\`css
h1 {
  color: #3B82F6;
  font-size: 32px;
}
\`\`\`

Bu yerda:
- \`h1\` — **selektor** (kimni o'zgartiramiz?)
- \`color\`, \`font-size\` — **xususiyatlar**
- \`#3B82F6\`, \`32px\` — **qiymatlar**

CSS'ni HTML'ga ulash 3 usul:

\`\`\`html
<!-- 1. Tashqi fayl (eng yaxshi) -->
<link rel="stylesheet" href="style.css">

<!-- 2. Ichki -->
<style> p { color: red; } </style>

<!-- 3. Inline -->
<p style="color: red">Salom</p>
\`\`\``,
        quiz: [
          {
            question: 'CSS nima uchun ishlatiladi?',
            options: ['Sahifa tuzilishi uchun', 'Sahifa ko\u2019rinishi uchun', 'Server uchun'],
            correct: 1,
          },
          {
            question: 'CSS qoidasining 3 qismi qaysi?',
            options: [
              'Selektor, xususiyat, qiymat',
              'Teg, atribut, qiymat',
              'Funktsiya, argument, natija',
            ],
            correct: 0,
          },
        ],
      },
      {
        title: 'Ranglar va shriftlar',
        xpReward: 20,
        content: `**Ranglar** 3 xil yoziladi:

\`\`\`css
.box1 { color: red; }              /* nom bilan */
.box2 { color: #8B5CF6; }          /* hex kod */
.box3 { color: rgb(139, 92, 246); } /* RGB */
\`\`\`

**Shriftlar:**

\`\`\`css
p {
  font-family: 'Inter', Arial, sans-serif;
  font-size: 16px;
  font-weight: bold;      /* qalinlik */
  text-align: center;     /* tekislash */
  line-height: 1.6;       /* qator balandligi */
}
\`\`\`

🐼 Topshiriq: saytingiz fonini binafsha (#8B5CF6) qilib, matnni oq rangga o'zgartiring!`,
        quiz: [
          {
            question: 'Qaysi biri hex rang kodi?',
            options: ['#3B82F6', 'rgb(59,130,246)', 'blue'],
            correct: 0,
          },
        ],
      },
      {
        title: 'Kutolar (Box Model)',
        xpReward: 25,
        content: `Har bir HTML element — **quti**. Uning 4 qatlami bor:

\`\`\`
+---------------------------+
|         margin            |
|  +---------------------+  |
|  |      border         |  |
|  |  +---------------+  |  |
|  |  |   padding     |  |  |
|  |  |   content     |  |  |
|  |  +---------------+  |  |
|  +---------------------+  |
+---------------------------+
\`\`\`

\`\`\`css
.card {
  width: 300px;
  padding: 20px;       /* ichki bo'shliq */
  border: 2px solid #06B6D4;
  border-radius: 16px; /* yemoq burchaklar */
  margin: 24px auto;   /* tashqi bo'shliq + markazlash */
}
\`\`\`

Bu modelni tushunsangiz, CSS'ning yarmini o'zlashtirgan bo'lasiz! 🐼`,
        quiz: [
          {
            question: 'Ichki bo\'shliq qaysi xususiyat?',
            options: ['margin', 'padding', 'border'],
            correct: 1,
          },
          {
            question: 'Burchaklarni yemoq qilish uchun?',
            options: ['border-radius', 'border-size', 'corner'],
            correct: 0,
          },
        ],
      },
      {
        title: 'Flexbox bilan joylashuv',
        xpReward: 30,
        content: `Flexbox — elementlarni qatorlar yoki ustunlar bo'yicha joylashtirishning eng oson yo'li.

\`\`\`css
.container {
  display: flex;
  justify-content: space-between; /* gorizontal taqsimlash */
  align-items: center;            /* vertikal markazlash */
  gap: 16px;                      /* elementlar orasi */
}
\`\`\`

**Mashhur naqshlar:**

\`\`\`css
/* Navbar */
.navbar { display: flex; justify-content: space-between; }

/* Kartalar ro'yxati */
.cards {
  display: flex;
  flex-wrap: wrap;      /* sig'masa — yangi qatorga */
  gap: 20px;
}
\`\`\`

Flexbox o'rganilgach, saytlaringiz professional ko'rinishga ega bo'ladi! ✨`,
        quiz: [
          {
            question: 'Elementlar orasidagi masofa uchun qaysi xususiyat?',
            options: ['gap', 'space', 'distance'],
            correct: 0,
          },
          {
            question: 'Flex yo\'nalishini o\'rnatish uchun?',
            options: ['flex-direction', 'direction', 'flow'],
            correct: 0,
          },
        ],
      },
    ],
  },
  {
    slug: 'javascript',
    title: 'JavaScript',
    description: 'Saytlaringni tiriltir — tugmalar, o\'yinlar va interaktivlik JavaScript bilan boshlanadi!',
    icon: '🐱',
    color: '#FACC15',
    lessons: [
      {
        title: 'O\'zgaruvchilar va turlar',
        xpReward: 20,
        content: `JavaScript — brauzerning tili. Unda saytlarga **mantiq** beramiz.

**O'zgaruvchilar:**

\`\`\`javascript
let ism = "Shohruh";      // o'zgarishi mumkin
const yosh = 12;          // o'zgarmas
\`\`\`

**Turlar:**

\`\`\`javascript
const matn = "Salom";       // string
const son = 42;              // number
const rost = true;           // boolean
const royxat = ["olma", "shaftoli"]; // array
const obyekt = { ism: "Ali", yosh: 12 }; // object
\`\`\`

**Konsolga chiqarish:**

\`\`\`javascript
console.log("Salom, dunyo!");
\`\`\`

F12 ni bosing → Console tab — bu dasturchining eng yaqin do'sti! 🐱`,
        quiz: [
          {
            question: 'O\u2019zgarmas o\u2019zgaruvchi qaysi kalit so\u2019z?',
            options: ['let', 'const', 'var'],
            correct: 1,
          },
          {
            question: '"Salom" qanday tur?',
            options: ['number', 'string', 'boolean'],
            correct: 1,
          },
        ],
      },
      {
        title: 'Shartlar va funksiyalar',
        xpReward: 25,
        content: `**Shartlar** — dasturga qaror qabul qilishni o'rgatamiz:

\`\`\`javascript
const baho = 5;

if (baho === 5) {
  console.log("A\u2019lo! 🎉");
} else if (baho === 4) {
  console.log("Yaxshi!");
} else {
  console.log("Yana harakat qil!");
}
\`\`\`

**Funksiyalar** — qayta ishlatiladigan kod bloklari:

\`\`\`javascript
function salomBer(ism) {
  return "Salom, " + ism + "!";
}

console.log(salomBer("Aziza")); // Salom, Aziza!
\`\`\`

\`\`\`javascript
// Arrow funksiya (zamonaviy usul)
const korsat = (son) => son * 2;
console.log(korsat(21)); // 42
\`\`\``,
        quiz: [
          {
            question: 'Funksiya natijasini qaytarish uchun?',
            options: ['return', 'back', 'give'],
            correct: 0,
          },
          {
            question: '3 === 3 natija nima?',
            options: ['true', 'false', 'xato'],
            correct: 0,
          },
        ],
      },
      {
        title: 'DOM bilan ishlash',
        xpReward: 30,
        content: `DOM — sahifadagi HTML elementlarning xaritasi. JavaScript uni o'zgartira oladi!

\`\`\`html
<button id="btn">Bos</button>
<p id="xabar"></p>
\`\`\`

\`\`\`javascript
const btn = document.querySelector("#btn");
const xabar = document.querySelector("#xabar");

btn.addEventListener("click", () => {
  xabar.textContent = "Tugma bosildi! 🎉";
  xabar.style.color = "#06B6D4";
});
\`\`\`

**Sanoq dasturi:**

\`\`\`javascript
let sanoq = 0;
btn.addEventListener("click", () => {
  sanoq++;
  xabar.textContent = "Bosishlar: " + sanoq;
});
\`\`\`

Mana shu printsipta — o'yinlar,chatlar, butun ilovalar ishlaydi!`,
        quiz: [
          {
            question: 'Elementni tanlash uchun qaysi metod?',
            options: ['querySelector', 'findElement', 'getTag'],
            correct: 0,
          },
        ],
      },
      {
        title: 'Mini o\'yin: Tahmin qil! ⚡',
        xpReward: 35,
        content: `Butun darslarimiz natijasi — **raqam taxmin o'yini**!

\`\`\`javascript
const maxfiySon = Math.floor(Math.random() * 100) + 1;
let urinishlar = 0;

function taxminQil() {
  const input = document.querySelector("#son");
  const natija = document.querySelector("#natija");
  const taxmin = Number(input.value);
  urinishlar++;

  if (taxmin === maxfiySon) {
    natija.textContent = \`Topdingiz! \${urinishlar} urinishda! 🎉\`;
  } else if (taxmin < maxfiySon) {
    natija.textContent = "Kattaroq son kiriting ⬆️";
  } else {
    natija.textContent = "Kichikroq son kiriting ⬇️";
  }
}
\`\`\`

Bu darsni tugatsangiz **JavaScript Explorer ⚡** nishoniga bir qadam qoladi!`,
        quiz: [
          {
            question: 'Math.random() qanday son qaytaradi?',
            options: ['0 dan 1 gacha (butun emas)', 'Butun son', 'Salbiy son'],
            correct: 0,
          },
        ],
      },
    ],
  },
  {
    slug: 'ai',
    title: 'AI',
    description: 'Sun\u2019iy intellekt sirlarini o\u2019rgan — chatbotlar, tasvir tanib olish va prompt yozish san\u2019ati!',
    icon: '🤖',
    color: '#8B5CF6',
    lessons: [
      {
        title: 'AI nima? Sun\u2019iy intellekt bilan tanishuv',
        xpReward: 20,
        content: `Sun'iy intellekt (AI) — kompyuterni **o'ylashga** o'rgatish san'ati.

Siz allaqachon AI bilan ishlab ko'rgansiz:
- 📱 Yuz bilan ochiladigan telefon
- 🗣️ "Salom" deb gaplashadigan assistentlar
- 🎬 Sizga yoqadigan videolarni tavsiya qiluvchi ilovalar

**AI turlari:**
- **Machine Learning** — mashina misollardan o'rganadi
- **Deep Learning** — miya neyronlariga o'xshash tarmoqlar
- **Generativ AI** — matn, rasm, musiqa yaratadi

🤖 Bugun siz AI yaratuvchilarga birinchi qadam qo'ydingiz!`,
        quiz: [
          {
            question: 'Generativ AI nima qila oladi?',
            options: ['Faqat hisob-kitob', 'Yangi matn, rasm yaratadi', 'Faqat o\u2019chiradi'],
            correct: 1,
          },
        ],
      },
      {
        title: 'Prompt yozish san\u2019ati',
        xpReward: 25,
        content: `AI bilan gaplashish — bu **prompt** yozish. Yaxshi prompt = yaxshi natija!

**Yomon prompt:**
> "Rasm chiz"

**Yaxshi prompt:**
> "Fazoda suzayotgan panda kassir haqida 3D render, ko'k fon, yumshoq yorug'lik, o'yin uslubida"

**Formulalar:**
1. **Rol** — "Sen tajribali o'qituvchisan..."
2. **Vazifa** — "Menga HTML'da tugma yaratib ber"
3. **Format** — "Kodni izohlar bilan yoz"
4. **Misol** — "Shunday ko'rinishda: ..."

🤖 Topshiriq: ChatGPT'ga maktabda o'tadigan bayram haqida she'r yozishni so'rang. Prompt qanday yozganingiz natijani o'zgartirishini ko'ring!`,
        quiz: [
          {
            question: 'Yaxshi prompt qanday bo\u2019ladi?',
            options: ['Qisqa va noaniq', 'Aniq va batafsil', 'Faqat bitta so\u2019z'],
            correct: 1,
          },
        ],
      },
      {
        title: 'JavaScript bilan chatbot yarat',
        xpReward: 35,
        content: `Oddiy **qoida asosidagi chatbot** — AI'ning bobosi, lekin qiziq!

\`\`\`javascript
const bot = {
  salom: ["Salom!", "Assalomu alaykum!", "Xush kelibsiz!"],
  ism: "Men AI-Botman 🤖",
  javob(ism) {
    const savol = ism.toLowerCase();
    if (savol.includes("salom")) {
      return this.salom[Math.floor(Math.random() * this.salom.length)];
    }
    if (savol.includes("ism")) return this.ism;
    if (savol.includes("yosh")) return "Men hali yoshman — 3 kunlik! 🍼";
    return "Qiziq savol! O'ylab ko'raman... 🤔";
  }
};

console.log(bot.javob("Salom"));  // Salom!
console.log(bot.javob("Isming nima?")); // Men AI-Botman 🤖
\`\`\`

Haqiqiy AI (ChatGPT kabi) ham shunday ishlaydi — faqat millionlab misollarda o'qitilgan!`,
        quiz: [
          {
            question: 'Chatbot javobini qanday aniqlaymiz?',
            options: ['Tasodifiy', 'Savoldagi so\u2019zlarni tekshirib', 'Hech narsa'],
            correct: 1,
          },
        ],
      },
    ],
  },
  {
    slug: 'mantiq',
    title: 'Mantiq',
    description: 'Dasturchining asosiy quroli — mantiqiy fikrlash! Boshqotirmalar, algoritmlar va strategiya o\u2019yinlari.',
    icon: '🧠',
    color: '#F472B6',
    lessons: [
      {
        title: 'Algoritm nima?',
        xpReward: 20,
        content: `Algoritm — vazifani bajarish uchun **bosqichma-bosqich ko'rsatma**.

Tong odati ham algoritm:
1. Uyqingdan tur
2. Yuzini yuv
3. Nonushta qil
4. Maktabga bor

Kompyuter uchun ham hamma narsa shunday **aniq ketma-ketlik**da yoziladi.

**Mashhur algoritm: qidiruv**

Biz "ikitani qidirish" o'yinini o'ynaymiz: 1-100 orasida son yashiraman, har javobdan keyin katta/kichik deb aytaman. Eng tez yo'l — har safar o'rtasini taxmin qilish. Bu **binary search** — 100 son ichida faqat 7 urinishda topiladi! 🧠`,
        quiz: [
          {
            question: 'Algoritm nima?',
            options: [
              'Bosqichma-bosqich ko\u2019rsatma',
              'Kompyuter turi',
              'O\u2019yin nomi',
            ],
            correct: 0,
          },
        ],
      },
      {
        title: 'Tsikllar — takrorlash san\u2019ati',
        xpReward: 25,
        content: `Kompyuterlar **zerikmaydi** — 1 million marta takrorlash mumkin!

\`\`\`javascript
// 1 dan 5 gacha
for (let i = 1; i <= 5; i++) {
  console.log(i);
}

// Royxat bilan
const mevalar = ["olma", "banan", "shaftoli"];
for (const meva of mevalar) {
  console.log("Men " + meva + " yaxshi ko'raman");
}
\`\`\`

**Topshiriq:** 1 dan 100 gacha juft sonlar yig'indisini toping:

\`\`\`javascript
let yigindi = 0;
for (let i = 2; i <= 100; i += 2) {
  yigindi += i;
}
console.log(yigindi); // 2550
\`\`\``,
        quiz: [
          {
            question: 'for tsikli necha marta aylanadi: for (let i=0; i<3; i++)?',
            options: ['2', '3', '4'],
            correct: 1,
          },
        ],
      },
      {
        title: 'Boshqotirma: Valli ko\'rshapalak',
        xpReward: 30,
        content: `**Valli ko'rshapalak o'yini** — robotni labirintdan chiqarish:

Robot 4 buyruq tushunadi: \`oldin()\`, \`orqaga()\`, \`chapga()\`, \`ongga()\`

\`\`\`javascript
// Labirint 1 — oddiy chiziq
oldin();
oldin();
oldin();

// Labirint 2 — burilish bilan
oldin();
oldin();
ongga();   // 90° o'ngga buril
oldin();
\`\`\`

**Murakkabroq:**

\`\`\`javascript
// Kvadrat chizish
for (let i = 0; i < 4; i++) {
  oldin();
  ongga();
}
\`\`\`

Tsikllar + mantiq = kuchli dastur! 🧠✨`,
        quiz: [
          {
            question: 'Kvadrat chizish uchun necha burilish kerak (tsikl ichida)?',
            options: ['2', '3', '4'],
            correct: 2,
          },
        ],
      },
    ],
  },
  {
    slug: 'typing',
    title: 'Typing',
    description: 'Tez va xatosiz yozishni o\u2019rgan — 10 daraja, o\u2019zbek tilida matnlar va jonli statistika!',
    icon: '🐧',
    color: '#22D3EE',
    lessons: [
      {
        title: 'Klaviatura bilan tanishuv',
        xpReward: 15,
        content: `Tez yozish — bu super kuch! Har bir dasturchi klaviaturada bemalol gapirganday yozadi.

**Blind yozish qoidalari:**
1. Barmoqlar asosiy qatorda: \`A S D F — J K L ;\`
2. F va J tugmalarida kichik chiziqcha bor — shunga qaramasdan topasiz
3. Har barmoq o'z hududida yozadi
4. Ekranga **qaramang** — faqat ekranga qarang!

Tipk qo'y qua nabira **Typing Practice** bo'limida sizni kutmoqda — Penguin ustozingiz bilan 1-darajadan boshlang! 🐧`,
        quiz: [
          {
            question: 'Barmoqlar asosiy qatorda qayerda turadi?',
            options: ['A S D F — J K L ;', 'Q W E R — U I O P', 'Z X C V — M , . /'],
            correct: 0,
          },
        ],
      },
    ],
  },
];

export async function main() {
  if (process.env.SEED_IF_EMPTY === '1' && (await prisma.user.count()) > 0) {
    console.log('⏭️  Baza allaqachon to‘lgan — seed o‘tkazib yuborildi.');
    return;
  }
  console.log('🌱 Ma\u2019lumotlar bazasi to\u2019ldirilmoqda...');

  // Fresh start
  await prisma.progress.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.typingResult.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.course.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.user.deleteMany();

  const bcrypt = (await import('bcryptjs')).default;

  // Admin
  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@aicodeclub.uz',
      password: await bcrypt.hash('admin123', 10),
      role: 'ADMIN',
      emailVerified: true,
      profile: { create: { level: 99, xp: 9999, streak: 1, lastLogin: new Date() } },
    },
  });

  // Demo teacher
  await prisma.user.create({
    data: {
      name: 'Gulnora aka-ustoz',
      email: 'teacher@aicodeclub.uz',
      password: await bcrypt.hash('teacher123', 10),
      role: 'TEACHER',
      emailVerified: true,
      profile: { create: { level: 10, xp: 2000, streak: 5, lastLogin: new Date() } },
    },
  });

  // Demo student
  const demo = await prisma.user.create({
    data: {
      name: 'Shohruh',
      email: 'shohruh@aicodeclub.uz',
      password: await bcrypt.hash('shohruh123', 10),
      emailVerified: true,
      profile: { create: { level: 5, xp: 640, streak: 7, lastLogin: new Date() } },
    },
  });

  // Courses
  const slugToCourse = new Map<string, string>();
  const slugToLessonIds = new Map<string, string[]>();
  for (const [i, c] of COURSES.entries()) {
    const course = await prisma.course.create({
      data: {
        slug: c.slug,
        title: c.title,
        description: c.description,
        icon: c.icon,
        color: c.color,
        order: i,
        lessons: {
          create: c.lessons.map((l, idx) => ({
            title: l.title,
            content: l.content,
            xpReward: l.xpReward,
            order: idx,
            quiz: l.quiz ? { questions: l.quiz } : undefined,
          })),
        },
      },
      include: { lessons: true },
    });
    slugToCourse.set(c.slug, course.id);
    slugToLessonIds.set(
      c.slug,
      course.lessons.sort((a, b) => a.order - b.order).map((l) => l.id)
    );
  }

  console.log('✅ Kurslar yaratildi:', slugToCourse.size);

  console.log('👤 Foydalanuvchilar:', [admin.email].join(', '));
  console.log('🌱 Seed yakunlandi!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
