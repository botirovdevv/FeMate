// "How FeMate can help you": one entry per personality. Claims only what the app really does
// (see frontend/apps/web/src/i18n/en.ts features and the mobile Reports / onboarding screens).
import type { L } from './questions';

/** Real FeMate features, shown as chips under each CTA. */
export const FEATURES = {
  entry: { icon: 'mic', label: { uz: 'Ovoz yoki matn bilan xarajat yozish', en: 'Log expenses by voice or text' } },
  sms: { icon: 'sms', label: { uz: 'Bank SMS’idan avtomatik yozuv', en: 'Expenses from bank SMS' } },
  categories: { icon: 'chart', label: { uz: 'Toifalar bo‘yicha haftalik va oylik tahlil', en: 'Weekly and monthly category insights' } },
  limit: { icon: 'gauge', label: { uz: 'Har kuni yangilanadigan kunlik limit', en: 'A daily limit, recalculated every day' } },
  goal: { icon: 'piggy', label: { uz: 'Oylik jamg‘arma maqsadi', en: 'Monthly savings goal' } },
  assistant: { icon: 'spark', label: { uz: 'Real raqamlar bilan AI maslahatlari', en: 'AI savings tips with real numbers' } },
  telegram: { icon: 'send', label: { uz: 'Telegram’da kunlik hisobot', en: 'Daily report in Telegram' } },
  family: { icon: 'users', label: { uz: 'Oilaviy umumiy byudjet', en: 'Shared family budget' } },
} satisfies Record<string, { icon: string; label: L }>;
export type Feature = keyof typeof FEATURES;

/** Section headings from the brief; each personality uses the one that fits it. */
export const EYEBROWS = {
  next: { uz: 'Keyingi qadamingiz — FeMate bilan', en: 'Your next step with FeMate' },
  help: { uz: 'FeMate sizga qanday yordam beradi?', en: 'Here’s how FeMate can help you' },
  habits: { uz: 'Moliyaviy odatlaringizni yaxshilang', en: 'Turn your money habits into better habits' },
  control: { uz: 'Pul boshqaruvini yangi bosqichga olib chiqing', en: 'Ready to take control of your money?' },
} satisfies Record<string, L>;

export type Cta = { eyebrow: keyof typeof EYEBROWS; icon: string; title: L; text: L; features: [Feature, Feature]; button: L };

export const CTAS: Record<string, Cta> = {
  saver: {
    eyebrow: 'next',
    icon: 'piggy',
    title: { uz: 'Jamg‘arish — zo‘r. Pul qayerga ketishini bilish — undan ham zo‘r.', en: 'Saving is great. Knowing where your money goes is even better.' },
    text: {
      uz: 'Sizda jamg‘arish odati allaqachon bor. FeMate xarajatlaringizni yozib boradi, ular qaysi toifalarga ketayotganini ko‘rsatadi va oylik jamg‘arma maqsadingizni ko‘z oldingizda ushlab turadi.',
      en: 'You already have a strong saving habit. FeMate records your expenses, shows which categories they go to and keeps your monthly savings goal in view.',
    },
    features: ['categories', 'goal'],
    button: { uz: 'Har bir so‘mni hisobga oling', en: 'Make every sum count' },
  },
  treasure: {
    eyebrow: 'help',
    icon: 'chest',
    title: { uz: 'Pulingizga yashirin joy emas, maqsad kerak.', en: 'Your money deserves a purpose, not just a hiding place.' },
    text: {
      uz: 'Pulni saqlashda sizga teng keladigani kam. Endi keyingi qadam: FeMate’da oylik jamg‘arma maqsadini qo‘ying va xarajatlaringizni ko‘rib boring — shunda kerakli narsaga sarflash ham xotirjam bo‘ladi.',
      en: 'You are excellent at keeping money. Take the next step: set a monthly savings goal in FeMate and see your spending clearly, so spending on what you need feels calm too.',
    },
    features: ['goal', 'categories'],
    button: { uz: 'Pulingizga maqsad bering', en: 'Give your money a purpose' },
  },
  budget: {
    eyebrow: 'next',
    icon: 'calculator',
    title: { uz: 'Siz allaqachon tartiblisiz. Endi AI tahlilingizni yanada aqlli qiladi.', en: 'You’re already organized. Let AI make your insights even smarter.' },
    text: {
      uz: 'Rejalashtirish qadrini bilasiz. FeMate xarajatlaringizni toifalar bo‘yicha o‘tgan hafta yoki oy bilan solishtiradi, AI esa real raqamlarga asoslangan jamg‘arish maslahatlarini beradi.',
      en: 'You know the value of planning. FeMate compares your categories with last week or month, and its AI assistant gives savings tips based on your real numbers.',
    },
    features: ['categories', 'assistant'],
    button: { uz: 'Aqlliroq boshqaruvni sinab ko‘ring', en: 'Explore smarter money management' },
  },
  big: {
    eyebrow: 'control',
    icon: 'bag',
    title: { uz: 'Sarflashdan zavqlaning. Faqat pul qayerga ketayotganini biling.', en: 'Enjoy spending. Just make sure you know where it goes.' },
    text: {
      uz: 'Pulingizdan zavq olishni bilasiz — xarajatni tushunish esa nazoratning birinchi qadami. FeMate har kuni qancha sarflash mumkinligini aytadi, shunda oy oxirigacha ham yetadi.',
      en: 'You enjoy your money, and understanding your spending is the first step to control. FeMate tells you how much you can spend today and still make it to the end of the month.',
    },
    features: ['limit', 'categories'],
    button: { uz: 'Xarajatlaringizni nazorat qiling', en: 'Take control of your spending' },
  },
  impulse: {
    eyebrow: 'habits',
    icon: 'cart',
    title: { uz: 'Keyingi xaridingiz bir lahza o‘ylashga arziydi.', en: 'Your next purchase deserves a second thought.' },
    text: {
      uz: 'Rejasiz xaridlar oylik byudjetga sezdirmay ta’sir qiladi. FeMate’da bugungi limitingizni bir qarashda ko‘rasiz — xariddan oldin “bunga joy bormi?” degan savolga javob tayyor.',
      en: 'Unplanned purchases quietly affect your monthly budget. FeMate shows today’s limit at a glance, so before you buy, you already know whether there’s room for it.',
    },
    features: ['limit', 'entry'],
    button: { uz: 'Ongli xarid qiling', en: 'Spend with more awareness' },
  },
  luxury: {
    eyebrow: 'help',
    icon: 'wallet',
    title: { uz: 'Yaxshi narsalardan zavqlaning — muvozanatni yo‘qotmasdan.', en: 'Enjoy the good things without losing financial balance.' },
    text: {
      uz: 'Sifat va qulaylikni qadrlaysiz. FeMate turmush tarzingiz qanchaga tushayotganini toifalar bo‘yicha ko‘rsatadi va xarajatlaringizni doim ko‘z oldingizda ushlab turadi.',
      en: 'You appreciate quality and comfort. FeMate shows what your lifestyle costs, category by category, and keeps your spending visible.',
    },
    features: ['categories', 'limit'],
    button: { uz: 'Turmush tarzingizni muvozanatlang', en: 'Balance your lifestyle' },
  },
  drainer: {
    eyebrow: 'control',
    icon: 'drip',
    title: { uz: 'Mayda xarajatlar — katta syurprizlar. Keling, pul oqayotgan joyni topamiz.', en: 'Small expenses. Big surprises. Let’s find your money leaks.' },
    text: {
      uz: 'Eng katta imkoniyatingiz — mayda kundalik xarajatlar qayerda to‘planishini ko‘rish. FeMate’da “taksi 20 ming” deb yozish yoki aytish kifoya, bank SMS’ini yuborsangiz ham o‘zi yozib oladi.',
      en: 'Your biggest opportunity is seeing where small daily expenses add up. In FeMate, just type or say “taxi 20k”, or forward a bank SMS, and it’s recorded for you.',
    },
    features: ['entry', 'sms'],
    button: { uz: 'Pul oqayotgan joyni toping', en: 'Find your money leaks' },
  },
  planner: {
    eyebrow: 'next',
    icon: 'checklist',
    title: { uz: 'Siz oldindan o‘ylaysiz. Endi pulingiz ham aqlliroq ishlasin.', en: 'You’re already thinking ahead. Now make your money work smarter.' },
    text: {
      uz: 'Rejalashtirish odatingiz — mustahkam poydevor. FeMate rejangiz bilan haqiqiy xarajatlaringizni solishtirishga yordam beradi: kunlik limit va toifalar tahlili bir joyda.',
      en: 'Your planning habits are a strong foundation. FeMate helps you compare your plans with what you actually spend: a daily limit and category insights in one place.',
    },
    features: ['limit', 'categories'],
    button: { uz: 'Pul tartibingizni yangilang', en: 'Upgrade your money routine' },
  },
  strategist: {
    eyebrow: 'help',
    icon: 'chart',
    title: { uz: 'Kuchli strategiya kuchli tahlildan boshlanadi.', en: 'Great strategies start with great financial insights.' },
    text: {
      uz: 'Siz bugundan uzoqroqni ko‘rasiz. FeMate’ning AI yordamchisi haqiqiy xarajatlaringiz asosida maslahat beradi, toifalar tahlili esa qarorlaringizni raqamlarga tayantiradi.',
      en: 'You think beyond today. FeMate’s AI assistant gives advice based on your actual expenses, and category insights ground your decisions in real numbers.',
    },
    features: ['assistant', 'categories'],
    button: { uz: 'Aqlli tahlilni kashf eting', en: 'Discover smarter insights' },
  },
  safety: {
    eyebrow: 'habits',
    icon: 'shield',
    title: { uz: 'Moliyaviy xavfsizlik raqamlaringizni bilishdan boshlanadi.', en: 'Financial security starts with knowing your numbers.' },
    text: {
      uz: 'Tayyor turish — sizning kuchli tomoningiz. FeMate xarajatlaringizni kuzatib boradi va har kuni qancha sarflash xavfsiz ekanini hisoblab beradi, shunda qarorlaringiz yanada ishonchli bo‘ladi.',
      en: 'Being prepared is one of your strengths. FeMate keeps track of your expenses and works out how much is safe to spend each day, so you decide with confidence.',
    },
    features: ['limit', 'goal'],
    button: { uz: 'Yaxshi odatlarni mustahkamlang', en: 'Build better money habits' },
  },
  builder: {
    eyebrow: 'next',
    icon: 'rocket',
    title: { uz: 'Kelajak maqsadlaringiz aqlliroq moliyaviy tartibga loyiq.', en: 'Your future goals deserve a smarter financial routine.' },
    text: {
      uz: 'Siz ertangi kun haqida qayg‘urasiz. FeMate’da oylik jamg‘arma maqsadini qo‘ying — yordamchi unga qarab ishlaydi va tejalgan pulni sizning tasdig‘ingiz bilan Jamg‘armaga o‘tkazishni taklif qiladi.',
      en: 'You care about tomorrow. Set a monthly savings goal in FeMate: the assistant works toward it and offers to move what you saved into Savings, with your approval.',
    },
    features: ['goal', 'assistant'],
    button: { uz: 'Moliyaviy kelajagingizni quring', en: 'Start building your financial future' },
  },
  growth: {
    eyebrow: 'help',
    icon: 'sprout',
    title: { uz: 'O‘zingizga sarmoya — kuch. Pulni boshqarish uni barqaror qiladi.', en: 'Investing in yourself is powerful. Managing your money makes it sustainable.' },
    text: {
      uz: 'Siz o‘rganish va rivojlanishni qadrlaysiz. FeMate kundalik xarajatlaringizni toifalar bo‘yicha ko‘rsatadi — ta’limga qancha, boshqa narsalarga qancha ketayotganini aniq bilasiz.',
      en: 'You value learning and growth. FeMate shows your everyday spending by category, so you see exactly how much goes to education and how much to everything else.',
    },
    features: ['categories', 'entry'],
    button: { uz: 'Pulingizni ongli boshqaring', en: 'Make your money grow smarter' },
  },
  investor: {
    eyebrow: 'habits',
    icon: 'chart',
    title: { uz: 'Pulni o‘stirishdan oldin uni qanday boshqarishingizni tushuning.', en: 'Before growing your money, understand how you manage it.' },
    text: {
      uz: 'Sizni moliyaviy o‘sish qiziqtiradi. Har qanday o‘sish kundalik odatlardan boshlanadi: FeMate xarajatlaringizni tahlil qiladi va real raqamlar bilan qayerda tejash mumkinligini ko‘rsatadi.',
      en: 'You’re interested in financial growth, and every bit of growth starts with daily habits. FeMate analyzes your spending and shows, with real numbers, where you could save.',
    },
    features: ['assistant', 'categories'],
    button: { uz: 'Pulingizni yaxshiroq tushuning', en: 'Understand your money better' },
  },
  generous: {
    eyebrow: 'help',
    icon: 'gift',
    title: { uz: 'Berish yoqimli. O‘z moliyangiz muvozanatda bo‘lishi ham.', en: 'Giving feels good. Keeping your own finances balanced feels good too.' },
    text: {
      uz: 'Atrofingizdagilarga yordam berishni yaxshi ko‘rasiz. FeMate xarajatlaringizni ko‘rinadigan qiladi, oilaviy akkaunt esa umumiy byudjetni birga boshqarishga yordam beradi.',
      en: 'You love helping the people around you. FeMate keeps your own spending visible, and a family account lets you manage a shared budget together.',
    },
    features: ['family', 'categories'],
    button: { uz: 'Berish va jamg‘arishni muvozanatlang', en: 'Balance giving and saving' },
  },
  socialite: {
    eyebrow: 'control',
    icon: 'users',
    title: { uz: 'Xotiralar yarating, moliyaviy syurprizlar emas.', en: 'Make memories, not financial surprises.' },
    text: {
      uz: 'Taassurotlar va do‘stlar bilan vaqt siz uchun muhim. FeMate restoran, ko‘ngilochar va uchrashuvlarga qancha ketayotganini toifalar bo‘yicha ko‘rsatadi.',
      en: 'Experiences and time with friends matter to you. FeMate shows how much goes to restaurants, entertainment and going out, category by category.',
    },
    features: ['categories', 'limit'],
    button: { uz: 'Ijtimoiy hayotingizni muvozanatlang', en: 'Keep your social life balanced' },
  },
  trend: {
    eyebrow: 'habits',
    icon: 'flame',
    title: { uz: 'Trendlarga ergashing, keraksiz xarajatlarga emas.', en: 'Follow trends, not unnecessary expenses.' },
    text: {
      uz: 'Yangiliklarni kashf qilish sizga yoqadi. FeMate’da bugungi limitingizni ko‘rasiz va xaridlaringizni toifalar bo‘yicha kuzatasiz — trend qancha ta’sir qilayotgani aniq bo‘ladi.',
      en: 'You love discovering new things. FeMate shows today’s limit and tracks purchases by category, so it becomes clear how much trends shape your spending.',
    },
    features: ['limit', 'categories'],
    button: { uz: 'Aqlli xarid qarorlari', en: 'Make smarter purchase decisions' },
  },
  explorer: {
    eyebrow: 'next',
    icon: 'compass',
    title: { uz: 'Har bir aqlli moliyaviy yo‘l bitta kichik qadamdan boshlanadi.', en: 'Every smart money journey starts with one small step.' },
    text: {
      uz: 'Siz hali moliyaviy odatlaringizni kashf qilyapsiz. FeMate bilan boshlash oson: xarajatni oddiy so‘z bilan yozing yoki ayting — pul qayerga ketayotganini birinchi haftadayoq ko‘rasiz.',
      en: 'You’re still discovering your money habits. Starting with FeMate is easy: type or say an expense in plain words and see where your money goes from the very first week.',
    },
    features: ['entry', 'telegram'],
    button: { uz: 'Moliyaviy yo‘lingizni boshlang', en: 'Start your money journey' },
  },
  survivor: {
    eyebrow: 'control',
    icon: 'calendar',
    title: { uz: 'Keyingi oyni kutish moliyaviy strategiya bo‘lmasligi kerak.', en: 'Waiting for the next month shouldn’t be your financial strategy.' },
    text: {
      uz: 'Pul oy oxirigacha yetmay qolsa, xarajatni tushunish — eng yaxshi birinchi qadam. FeMate har kuni bugun qancha sarflash mumkinligini hisoblaydi, shunda pul oy oxirigacha yetadi.',
      en: 'If money runs out before the month ends, understanding your spending is a great first step. FeMate works out every day how much you can spend and still make it to month end.',
    },
    features: ['limit', 'telegram'],
    button: { uz: 'Oy oxirigacha bemalol yeting', en: 'Make it to the end of the month' },
  },
  juggler: {
    eyebrow: 'help',
    icon: 'juggle',
    title: { uz: 'Xarajatlar ko‘pmi? Keling, ularni bir joyga jamlaymiz.', en: 'Too many expenses? Let’s bring them into focus.' },
    text: {
      uz: 'Siz bir nechta moliyaviy majburiyatni boshqaryapsiz. FeMate barcha xarajatlarni bir joyda yig‘adi va pulingiz toifalar bo‘yicha qanday taqsimlanayotganini ko‘rsatadi.',
      en: 'You’re handling several money priorities. FeMate brings all your expenses into one place and shows how your money splits across categories.',
    },
    features: ['categories', 'sms'],
    button: { uz: 'Pulingizni tartibga soling', en: 'Organize your money' },
  },
  balanced: {
    eyebrow: 'next',
    icon: 'scale',
    title: { uz: 'Siz yaxshi ketyapsiz. Keling, pulingizni yanada yaxshiroq tushunamiz.', en: 'You’re doing well. Let’s help you understand your money even better.' },
    text: {
      uz: 'Sarflash va jamg‘arishga sog‘lom yondashuvingiz bor. FeMate odatlaringizni kuzatib boradi, AI yordamchi esa real raqamlar asosida yangi tejash imkoniyatlarini ko‘rsatadi.',
      en: 'You have a healthy approach to spending and saving. FeMate keeps track of your habits, and its AI assistant points out new ways to save based on your real numbers.',
    },
    features: ['assistant', 'telegram'],
    button: { uz: 'Yanada yaxshilanishda davom eting', en: 'Keep getting better' },
  },
};
