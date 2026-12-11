import type { L, Lang } from './quiz/questions';

export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://femate-quiz.vercel.app';
// Where every "How FeMate can help" button goes: the FeMate product site with the app download.
export const FEMATE_APP_URL = process.env.NEXT_PUBLIC_FEMATE_APP_URL ?? 'https://femate-app.vercel.app';
export const SITE_SHORT = SITE.replace(/^https?:\/\//, '');

export const pick = (l: L, lang: Lang) => l[lang];

export const UI = {
  title: { uz: 'Sizning pul shaxsiyatingiz qanday?', en: 'What’s Your Money Personality?' },
  subtitle: {
    uz: 'Bir nechta qiziqarli savolga javob bering va pulni qanday boshqarishingizni bilib oling.',
    en: 'Answer a few fun questions and discover how you really manage your money.',
  },
  start: { uz: 'Pul shaxsiyatimni aniqlash', en: 'Discover My Money Personality' },
  meta: { uz: '10 savol · 2 daqiqa · Shaxsiy natija', en: '10 questions · 2 minutes · Personalized results' },
  privacy: { uz: 'Ro‘yxatdan o‘tish yo‘q. Javoblar qurilmangizdan chiqmaydi.', en: 'No sign-up. Your answers never leave your device.' },
  question: { uz: 'Savol', en: 'Question' },
  back: { uz: 'Orqaga', en: 'Back' },
  next: { uz: 'Keyingisi', en: 'Next' },
  finish: { uz: 'Natijani ko‘rish', en: 'See my result' },
  fact: { uz: 'Bilasizmi?', en: 'Money fact' },
  perMonth: { uz: 'so‘m / oy', en: 'UZS / month' },
  scenarioFrom: { uz: 'Onlayn do‘kon · hozir', en: 'Online store · now' },
  scenarioText: { uz: 'Siz yoqtirgan narsa sotuvda! Faqat bugun.', en: 'That thing you liked is in stock! Today only.' },
  chatFriend: { uz: 'Do‘stingiz', en: 'Your friend' },
  chatText: { uz: 'Bugun nima seni rejasiz xaridga undaydi? 😄', en: 'So what usually makes you buy stuff you didn’t plan? 😄' },
  analyzing: [
    { uz: 'Xarajat odatlaringiz tahlil qilinmoqda…', en: 'Analyzing your spending habits…' },
    { uz: 'Jamg‘arish naqshlari tekshirilmoqda…', en: 'Checking your saving patterns…' },
    { uz: 'Pul shaxsiyatingiz aniqlanmoqda…', en: 'Discovering your money personality…' },
  ],
  yourType: { uz: 'Sizning pul shaxsiyatingiz', en: 'Your money personality' },
  secondary: { uz: 'Ikkinchi xususiyat', en: 'Secondary trait' },
  because: { uz: 'Nega aynan shu? Chunki siz:', en: 'Why this? Because you said:' },
  snapshot: { uz: 'Moliyaviy surat', en: 'Your financial snapshot' },
  snapshotNote: { uz: 'Odat ballari javoblaringizdan hisoblangan — ilmiy o‘lchov emas.', en: 'Habit scores from your answers — not a scientific measurement.' },
  strengths: { uz: 'Kuchli tomonlaringiz', en: 'Your strengths' },
  growth: { uz: 'O‘sish uchun joy', en: 'Room for improvement' },
  tips: { uz: 'Shaxsiy maslahatlar', en: 'Your personal tips' },
  challenge: { uz: '7 kunlik pul challenji', en: 'Your 7-day money challenge' },
  leak: { uz: 'E’tibor berishga arziydi', en: 'Worth a closer look' },
  whatIf: { uz: 'Agar har kuni … jamg‘arsangiz?', en: 'What if you saved … every day?' },
  days: { uz: 'kun', en: 'days' },
  download: { uz: 'Natija kartasini yuklash', en: 'Download result card' },
  share: { uz: 'Ulashish', en: 'Share result' },
  retake: { uz: 'Qaytadan topshirish', en: 'Take the quiz again' },
  copied: { uz: 'Havola nusxalandi', en: 'Link copied' },
  cardTitle: { uz: 'MENING PUL SHAXSIYATIM', en: 'MY MONEY PERSONALITY' },
  cardCta: { uz: 'O‘z pul shaxsiyatingizni bilib oling', en: 'Discover your money personality' },
  disclaimer: {
    uz: 'Bu ta’limiy shaxsiyat testi, professional moliyaviy maslahat emas.',
    en: 'This is an educational personality quiz, not professional financial advice.',
  },
  score: { uz: 'ball', en: 'score' },
  ctaFoot: { uz: 'FeMate bilan pulingizni yaxshiroq tushunishni boshlang.', en: 'Start understanding your money better with FeMate.' },
  ctaMeta: { uz: 'Android · bepul', en: 'Android · free' },
  sum: { uz: 'so‘m', en: 'UZS' },
} satisfies Record<string, L | L[]>;

export const money = (n: number, lang: Lang) => `${Math.round(n).toLocaleString('en-US').replace(/,/g, lang === 'uz' ? ' ' : ',')} ${UI.sum[lang]}`;
