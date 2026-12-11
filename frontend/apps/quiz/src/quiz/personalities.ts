import type { Dim, L } from './questions';

export type GroupId = 'savers' | 'spenders' | 'planners' | 'future' | 'social' | 'uncertain';

export const GROUPS: Record<GroupId, { name: L; color: string; soft: string }> = {
  savers: { name: { uz: 'Jamg‘aruvchilar', en: 'The Savers' }, color: '#16A36A', soft: '#DDF7EA' },
  spenders: { name: { uz: 'Sarflovchilar', en: 'The Spenders' }, color: '#F97316', soft: '#FFEBDC' },
  planners: { name: { uz: 'Rejalashtiruvchilar', en: 'The Planners' }, color: '#3B82F6', soft: '#E1ECFF' },
  future: { name: { uz: 'Kelajak quruvchilar', en: 'The Future Builders' }, color: '#8B7CFF', soft: '#ECE9FF' },
  social: { name: { uz: 'Ijtimoiy sarflovchilar', en: 'The Social Spenders' }, color: '#EC4899', soft: '#FDE3F0' },
  uncertain: { name: { uz: 'Izlanuvchilar', en: 'The Explorers' }, color: '#E0A100', soft: '#FFF3CF' },
};

export type Personality = {
  id: string;
  name: string;
  group: GroupId;
  icon: string;
  /** Habit-score profile (0–100) this type sits at; only the dims that define it. */
  proto: Partial<Record<Dim, number>>;
  /** Answer tags that point at this type, with their weight. */
  bonus: Record<string, number>;
  tagline: L;
  description: L;
  strengths: [L, L];
  risks: [L, L];
  tips: [L, L, L];
  challenge: L;
};

export const PERSONALITIES: Personality[] = [
  {
    id: 'saver',
    name: 'The Money Saver',
    group: 'savers',
    icon: 'piggy',
    proto: { saving: 85, spending: 30, impulse: 65 },
    bonus: { saveLeft: 8, saveMost: 8, goalSave: 10 },
    tagline: { uz: 'Kichik jamg‘arma — katta kelajak.', en: 'Small savings. Big future.' },
    description: {
      uz: 'Siz pulni jamg‘arishni yoqtirasiz va daromadingizning bir qismini doimo kelajak uchun saqlab qolishga harakat qilasiz.',
      en: 'You enjoy saving and consistently keep part of your income for the future.',
    },
    strengths: [
      { uz: 'Jamg‘arish odatingiz barqaror', en: 'Your saving habit is steady' },
      { uz: 'Kutilmagan vaziyatlarga tayyorsiz', en: 'You are ready for surprises' },
    ],
    risks: [
      { uz: 'Jamg‘armaning aniq maqsadi bo‘lmasligi mumkin', en: 'Savings may lack a clear purpose' },
      { uz: 'Ba’zan o‘zingizga ham ruxsat bering', en: 'You may forget to enjoy your money too' },
    ],
    tips: [
      { uz: 'Oylik jamg‘arma maqsadini belgilang', en: 'Set a monthly saving target' },
      { uz: 'Imkon bo‘lsa, jamg‘arishni avtomatlashtiring', en: 'Automate saving when possible' },
      { uz: 'Jamg‘arma va hayotdan zavqlanish o‘rtasida muvozanat saqlang', en: 'Balance saving with enjoying life' },
    ],
    challenge: {
      uz: '7 kun davomida har kuni kichik summa (masalan, 10 000 so‘m) alohida hisobga o‘tkazing.',
      en: 'For 7 days, move a small fixed amount (e.g. 10,000 UZS) to a separate account every day.',
    },
  },
  {
    id: 'treasure',
    name: 'The Treasure Keeper',
    group: 'savers',
    icon: 'chest',
    proto: { saving: 95, spending: 10, social: 15, impulse: 90 },
    bonus: { rarely: 6, ignore: 6, saveMost: 6, lowSpend: 6 },
    tagline: { uz: 'Har bir so‘m — xazina.', en: 'Every coin is treasure.' },
    description: {
      uz: 'Siz pulni sarflashdan ko‘ra saqlashni afzal ko‘rasiz. Ba’zan hatto zarur xaridlarni ham kechiktirasiz.',
      en: 'You strongly prefer keeping money over spending it — sometimes even delaying purchases you need.',
    },
    strengths: [
      { uz: 'Ajoyib o‘zini tutish qobiliyati', en: 'Outstanding self-control' },
      { uz: 'Moliyaviy xavfsizlik yostig‘ingiz kuchli', en: 'A strong financial safety cushion' },
    ],
    risks: [
      { uz: 'Zarur narsalarni ham kechiktirish', en: 'Putting off things you actually need' },
      { uz: 'Pul maqsadsiz turib qolishi', en: 'Money sitting idle without a purpose' },
    ],
    tips: [
      { uz: 'Ehtiyoj va keraksiz xarajat farqini aniqlang', en: 'Separate real needs from unnecessary spending' },
      { uz: 'O‘zingizga oqilona xarajatga ruxsat bering', en: 'Allow yourself reasonable spending' },
      { uz: 'Jamg‘armangizga aniq maqsad bering', en: 'Give your savings a clear purpose' },
    ],
    challenge: {
      uz: 'Bu hafta uzoq kechiktirgan bitta zarur narsani sotib oling va jamg‘armangiz uchun aniq maqsad yozing.',
      en: 'This week, buy one needed thing you’ve been delaying and write down a clear goal for your savings.',
    },
  },
  {
    id: 'budget',
    name: 'The Budget Master',
    group: 'savers',
    icon: 'calculator',
    proto: { planning: 95, saving: 70, impulse: 70 },
    bonus: { budget: 8, tracks: 12 },
    tagline: { uz: 'Har bir so‘mning o‘z joyi bor.', en: 'Every coin has a job.' },
    description: {
      uz: 'Siz xarajatlarni puxta rejalashtirasiz va pulingiz qayerga ketayotganini aniq bilasiz.',
      en: 'You plan expenses carefully and know exactly where your money goes.',
    },
    strengths: [
      { uz: 'Pulingiz ustidan to‘liq nazorat', en: 'Full control over your money' },
      { uz: 'Xarajatlarni kuzatish odati', en: 'A habit of tracking expenses' },
    ],
    risks: [
      { uz: 'Kutilmagan xarajatlar rejani buzishi mumkin', en: 'Unexpected costs can break a tight plan' },
      { uz: 'Juda qat’iy byudjet charchatishi mumkin', en: 'A very strict budget can feel tiring' },
    ],
    tips: [
      { uz: 'Byudjetni muntazam ko‘rib chiqing', en: 'Review your budget regularly' },
      { uz: 'Kutilmagan xarajatlar uchun qator qo‘shing', en: 'Add a line for unexpected expenses' },
      { uz: 'Sharoit o‘zgarsa, rejani moslang', en: 'Adjust the plan when life changes' },
    ],
    challenge: {
      uz: 'Byudjetingizga “kutilmagan xarajatlar” qatorini qo‘shing va 7 kun uni kuzating.',
      en: 'Add an “unexpected costs” line to your budget and watch it for 7 days.',
    },
  },
  {
    id: 'big',
    name: 'The Big Spender',
    group: 'spenders',
    icon: 'diamond',
    proto: { spending: 90, saving: 25, future: 35 },
    bonus: { treat: 6, goalEnjoy: 6, nothingLeft: 4 },
    tagline: { uz: 'Hayot bugun — lekin ertaga ham bor.', en: 'Living for today, learning for tomorrow.' },
    description: {
      uz: 'Siz yoqqan narsalarga pul sarflashni yaxshi ko‘rasiz va ko‘pincha bugungi zavqni birinchi o‘ringa qo‘yasiz.',
      en: 'You enjoy spending on things you like and often put today’s enjoyment first.',
    },
    strengths: [
      { uz: 'Hayotdan zavq olishni bilasiz', en: 'You know how to enjoy life' },
      { uz: 'Qaror qabul qilishda tezkorsiz', en: 'You decide quickly' },
    ],
    risks: [
      { uz: 'Jamg‘arma uchun pul qolmasligi', en: 'Little left over for savings' },
      { uz: 'Katta maqsadlar kechikishi mumkin', en: 'Big goals may get delayed' },
    ],
    tips: [
      { uz: 'Oylik xarajat limitini belgilang', en: 'Set a monthly spending limit' },
      { uz: 'Ehtiyoj va xohishni ajrating', en: 'Separate needs from wants' },
      { uz: 'Har hafta xarajatlaringizni ko‘rib chiqing', en: 'Review your expenses every week' },
    ],
    challenge: {
      uz: '7 kunlik “xohishlar” limitini belgilang va undan oshmang.',
      en: 'Set a 7-day “wants” limit and stay within it.',
    },
  },
  {
    id: 'impulse',
    name: 'The Impulse Buyer',
    group: 'spenders',
    icon: 'bolt',
    proto: { impulse: 10, spending: 70, planning: 35 },
    bonus: { buyNow: 12, discount: 4 },
    tagline: { uz: 'Bir lahza o‘ylang — keyin oling.', en: 'Pause. Then purchase.' },
    description: {
      uz: 'Ba’zan rejasiz xarid qilasiz — ayniqsa biror narsa e’tiboringizni tortganda.',
      en: 'You sometimes buy without planning, especially when something catches your eye.',
    },
    strengths: [
      { uz: 'Imkoniyatlarni tez ko‘rasiz', en: 'You spot opportunities fast' },
      { uz: 'Hayotga ochiqsiz', en: 'You are open to new things' },
    ],
    risks: [
      { uz: 'Hissiy xaridlar byudjetni yeydi', en: 'Emotional purchases eat the budget' },
      { uz: 'Keyin afsuslanish mumkin', en: 'Possible buyer’s regret' },
    ],
    tips: [
      { uz: '24 soat qoidasidan foydalaning', en: 'Use the 24-hour purchase rule' },
      { uz: 'Hissiy holatda xarid qilmang', en: 'Avoid buying during emotional moments' },
      { uz: '“Bu menga rostdan kerakmi?” deb so‘rang', en: 'Ask: do I really need this?' },
    ],
    challenge: {
      uz: '7 kun davomida har bir rejasiz xariddan oldin 24 soat kuting.',
      en: 'For 7 days, wait 24 hours before every unplanned purchase.',
    },
  },
  {
    id: 'luxury',
    name: 'The Luxury Lover',
    group: 'spenders',
    icon: 'crown',
    proto: { spending: 85, saving: 50, planning: 55 },
    bonus: { highSpend: 8, goalEnjoy: 6, shopping: 6 },
    tagline: { uz: 'Sifat — mening tanlovim.', en: 'Quality is my love language.' },
    description: {
      uz: 'Siz sifat, qulaylik, brendlar va premium tajribalarni qadrlaysiz.',
      en: 'You value quality, comfort, brands and premium experiences.',
    },
    strengths: [
      { uz: 'Sifatni his qilasiz', en: 'You have an eye for quality' },
      { uz: 'Uzoq xizmat qiladigan narsalarni tanlaysiz', en: 'You choose things that last' },
    ],
    risks: [
      { uz: 'Brend uchun ortiqcha to‘lov', en: 'Paying extra just for the brand' },
      { uz: 'Turmush tarzi xarajatlari o‘sib boradi', en: 'Lifestyle costs creep upward' },
    ],
    tips: [
      { uz: 'Brendni emas, qiymatni solishtiring', en: 'Compare value, not only brand names' },
      { uz: 'Turmush tarzi byudjetini belgilang', en: 'Set a lifestyle budget' },
      { uz: 'Uzoq muddatli ustuvorliklarni unutmang', en: 'Keep long-term priorities in view' },
    ],
    challenge: {
      uz: 'Bu hafta har bir premium xariddan oldin arzonroq muqobil bilan solishtiring.',
      en: 'This week, compare every premium purchase with one cheaper alternative first.',
    },
  },
  {
    id: 'drainer',
    name: 'The Money Drainer',
    group: 'spenders',
    icon: 'drip',
    proto: { planning: 15, impulse: 45, saving: 40 },
    bonus: { drain: 10, untracked: 4, food: 3 },
    tagline: { uz: 'Mayda xarajatlar — katta summa.', en: 'Small leaks sink big ships.' },
    description: {
      uz: 'Kundalik mayda xarajatlar sezilmasdan to‘planib boradi va haqiqiy summa ko‘zdan yashirin qoladi.',
      en: 'Small daily expenses add up without you noticing how much you really spend.',
    },
    strengths: [
      { uz: 'Pul bilan erkin munosabatdasiz', en: 'You are relaxed about money' },
      { uz: 'Kichik o‘zgarishlar sizga katta natija beradi', en: 'Small changes will make a big difference for you' },
    ],
    risks: [
      { uz: 'Mayda xarajatlar ko‘rinmaydi', en: 'Small expenses stay invisible' },
      { uz: 'Obunalar unutilib qoladi', en: 'Forgotten subscriptions' },
    ],
    tips: [
      { uz: '7 kun har bir xarajatni yozing', en: 'Track every expense for seven days' },
      { uz: 'Takrorlanuvchi mayda xarajatlarni toping', en: 'Find recurring small expenses' },
      { uz: 'Obunalar va keraksiz xaridlarni ko‘rib chiqing', en: 'Review subscriptions and unneeded buys' },
    ],
    challenge: {
      uz: '7 kun davomida har bir xarajatni — hatto 5 000 so‘mlikni ham — yozib boring.',
      en: 'For 7 days, record every expense — even the 5,000 UZS ones.',
    },
  },
  {
    id: 'planner',
    name: 'The Smart Planner',
    group: 'planners',
    icon: 'checklist',
    proto: { planning: 80, impulse: 80, spending: 45 },
    bonus: { wait: 10, budget: 4 },
    tagline: { uz: 'Avval o‘ylayman, keyin sarflayman.', en: 'Think first. Spend smart.' },
    description: {
      uz: 'Siz xariddan oldin yaxshilab o‘ylaysiz va moliyaviy qarorlarni tartibga solishni yoqtirasiz.',
      en: 'You think carefully before buying and like to keep financial decisions organized.',
    },
    strengths: [
      { uz: 'O‘ylangan qarorlar', en: 'Thoughtful decisions' },
      { uz: 'Xaridlarda sabr', en: 'Patience with purchases' },
    ],
    risks: [
      { uz: 'Rejalar eskirib qolishi mumkin', en: 'Plans can go out of date' },
      { uz: 'Maqsadlar noaniq qolishi mumkin', en: 'Goals may stay vague' },
    ],
    tips: [
      { uz: 'Byudjetingizni yangilab boring', en: 'Keep your budget updated' },
      { uz: 'Aniq moliyaviy maqsadlar qo‘ying', en: 'Set clear financial goals' },
      { uz: 'Har oy natijani tekshiring', en: 'Review your progress every month' },
    ],
    challenge: {
      uz: 'Keyingi oy uchun 3 ta aniq raqamli maqsad yozing va 7 kun ularni kuzating.',
      en: 'Write 3 concrete number-based goals for next month and check them for 7 days.',
    },
  },
  {
    id: 'strategist',
    name: 'The Money Strategist',
    group: 'planners',
    icon: 'chess',
    proto: { future: 85, planning: 85, impulse: 70 },
    bonus: { goalFreedom: 7, budget: 6, invest: 5 },
    tagline: { uz: 'Bugungi qaror — ertangi natija.', en: 'Today’s move, tomorrow’s win.' },
    description: {
      uz: 'Siz moliyaviy qarorlarning uzoq muddatli oqibatlarini o‘ylaysiz va oldindan reja tuzasiz.',
      en: 'You weigh the long-term consequences of money decisions and plan ahead.',
    },
    strengths: [
      { uz: 'Uzoqni ko‘ra bilasiz', en: 'You see the long game' },
      { uz: 'Reja va maqsad birga', en: 'Plans and goals work together' },
    ],
    risks: [
      { uz: 'Juda uzoq rejalar motivatsiyani pasaytirishi', en: 'Very long plans can drain motivation' },
      { uz: 'Bugungi hayotni unutish', en: 'Forgetting to live today' },
    ],
    tips: [
      { uz: 'Katta maqsadni kichik bosqichlarga bo‘ling', en: 'Split big goals into milestones' },
      { uz: 'Real uzoq muddatli reja tuzing', en: 'Build a realistic long-term plan' },
      { uz: 'Ustuvorliklarni qayta ko‘rib chiqing', en: 'Review your priorities' },
    ],
    challenge: {
      uz: 'Eng katta maqsadingizni 4 bosqichga bo‘ling va birinchisini shu hafta boshlang.',
      en: 'Split your biggest goal into 4 milestones and start the first one this week.',
    },
  },
  {
    id: 'safety',
    name: 'The Safety First',
    group: 'planners',
    icon: 'shield',
    proto: { saving: 80, impulse: 80, spending: 30, planning: 65 },
    bonus: { leftover: 6, ignore: 4, rarely: 4, goalSave: 4 },
    tagline: { uz: 'Avval xavfsizlik, keyin qolgani.', en: 'Safety net first. Everything else second.' },
    description: {
      uz: 'Siz moliyaviy xavfsizlikni birinchi o‘ringa qo‘yasiz va favqulodda jamg‘arma bo‘lishini xohlaysiz.',
      en: 'You put financial security first and like having an emergency fund.',
    },
    strengths: [
      { uz: 'Xavf-xatarni oldindan ko‘rasiz', en: 'You anticipate risks' },
      { uz: 'Oy oxirida ham pulingiz bor', en: 'You still have money at month end' },
    ],
    risks: [
      { uz: 'Imkoniyatlarni o‘tkazib yuborish', en: 'Missing good opportunities' },
      { uz: 'Pul o‘smasdan turib qolishi', en: 'Money not growing' },
    ],
    tips: [
      { uz: 'Favqulodda jamg‘armani asta-sekin to‘plang', en: 'Build an emergency fund step by step' },
      { uz: 'Uni alohida hisobda saqlang', en: 'Keep it in a separate account' },
      { uz: 'Kerak bo‘lganda tez olish mumkinligiga ishonch hosil qiling', en: 'Make sure it’s reachable when needed' },
    ],
    challenge: {
      uz: 'Favqulodda jamg‘arma uchun alohida hisob oching va 7 kun ichida unga birinchi summani qo‘ying.',
      en: 'Open a separate emergency-fund account and make the first deposit within 7 days.',
    },
  },
  {
    id: 'builder',
    name: 'The Future Builder',
    group: 'future',
    icon: 'rocket',
    proto: { future: 85, saving: 65, spending: 40 },
    bonus: { goalFreedom: 8, invest: 5, goalSave: 3 },
    tagline: { uz: 'Kelajagimni bugun quraman.', en: 'Building tomorrow, one step at a time.' },
    description: {
      uz: 'Siz faqat bugungi xarajatlarga emas, balki kelajak maqsadlariga ham e’tibor berasiz.',
      en: 'You put future goals ahead of spending only for today.',
    },
    strengths: [
      { uz: 'Kelajakka yo‘naltirilgan fikrlash', en: 'Future-focused thinking' },
      { uz: 'Maqsad sari intizom', en: 'Discipline towards goals' },
    ],
    risks: [
      { uz: 'Maqsadlar o‘lchovsiz qolishi', en: 'Goals without measurable steps' },
      { uz: 'Bugungi ehtiyojlarni unutish', en: 'Neglecting today’s needs' },
    ],
    tips: [
      { uz: 'Uzoq muddatli maqsadlaringizni yozing', en: 'Write down your long-term goals' },
      { uz: 'Oylik bosqichlar belgilang', en: 'Set monthly milestones' },
      { uz: 'Natijani kuzatib boring', en: 'Track your progress' },
    ],
    challenge: {
      uz: 'Bitta katta maqsad tanlang va 7 kun davomida har kuni unga kichik summa ajrating.',
      en: 'Pick one big goal and set aside a small amount for it every day for 7 days.',
    },
  },
  {
    id: 'growth',
    name: 'The Growth Seeker',
    group: 'future',
    icon: 'sprout',
    proto: { future: 75 },
    bonus: { education: 9, growthUse: 7, goalLearn: 5 },
    tagline: { uz: 'Eng yaxshi investitsiya — o‘zimga.', en: 'The best investment is in myself.' },
    description: {
      uz: 'Siz ta’lim, shaxsiy rivojlanish va yangi ko‘nikmalarga pul sarflashni yoqtirasiz.',
      en: 'You love spending on education, personal growth and new skills.',
    },
    strengths: [
      { uz: 'O‘zingizga sarmoya kiritasiz', en: 'You invest in yourself' },
      { uz: 'O‘rganishga ochiqsiz', en: 'You are always learning' },
    ],
    risks: [
      { uz: 'Har bir kurs ham qiymat bermaydi', en: 'Not every course pays off' },
      { uz: 'Boshqa ehtiyojlar orqada qolishi', en: 'Other needs may fall behind' },
    ],
    tips: [
      { uz: 'Foydali ko‘nikmalarga sarmoya kiriting', en: 'Invest in genuinely useful skills' },
      { uz: 'Ta’lim xarajatlari qiymatini baholang', en: 'Judge the value of learning costs' },
      { uz: 'Rivojlanish va boshqa ehtiyojlar orasida muvozanat saqlang', en: 'Balance growth with other needs' },
    ],
    challenge: {
      uz: 'Bu hafta bepul moliyaviy savodxonlik darsini tugating va bitta yangi odatni sinab ko‘ring.',
      en: 'This week, finish one free money-basics lesson and try one new habit from it.',
    },
  },
  {
    id: 'investor',
    name: 'The Investor Mindset',
    group: 'future',
    icon: 'chart',
    proto: { future: 95, saving: 60, impulse: 60 },
    bonus: { invest: 10, goalFreedom: 6 },
    tagline: { uz: 'Pulim men uchun ishlasin.', en: 'Make money work for me.' },
    description: {
      uz: 'Siz pulni shunchaki saqlash emas, uni vaqt o‘tishi bilan o‘stirishga qiziqasiz.',
      en: 'You are interested in growing money over time, not just keeping it.',
    },
    strengths: [
      { uz: 'Pulni o‘stirishga qiziqish', en: 'Curious about growing money' },
      { uz: 'Uzoq muddatli fikrlash', en: 'Long-term thinking' },
    ],
    risks: [
      { uz: 'Shov-shuvga berilish xavfi', en: 'Getting caught up in hype' },
      { uz: 'Xavfni yetarli baholamaslik', en: 'Underestimating risk' },
    ],
    tips: [
      { uz: 'Moliya va investitsiya asoslarini o‘rganing', en: 'Learn basic finance and investing concepts' },
      { uz: 'Investitsiyadan oldin xavfni tushuning', en: 'Understand risk before investing' },
      { uz: 'Shov-shuv va real bo‘lmagan va’dalarga ishonmang', en: 'Avoid hype and unrealistic promises' },
    ],
    challenge: {
      uz: '7 kun ichida murakkab foiz haqida o‘qing va o‘z maqsadingiz uchun hisoblab ko‘ring.',
      en: 'Within 7 days, read about compound interest and run the numbers for your own goal.',
    },
  },
  {
    id: 'generous',
    name: 'The Generous Giver',
    group: 'social',
    icon: 'gift',
    proto: { social: 90 },
    bonus: { gifts: 9 },
    tagline: { uz: 'Berganim — boyligim.', en: 'Sharing is my superpower.' },
    description: {
      uz: 'Siz do‘stlar, oila va yaqinlaringizga pul sarflashdan quvonasiz.',
      en: 'You love spending on friends, family and the people you care about.',
    },
    strengths: [
      { uz: 'Saxovat va g‘amxo‘rlik', en: 'Generosity and care' },
      { uz: 'Kuchli munosabatlar', en: 'Strong relationships' },
    ],
    risks: [
      { uz: 'O‘z ehtiyojlaringiz orqada qolishi', en: 'Your own needs may come last' },
      { uz: 'Rejasiz saxovat', en: 'Unplanned generosity' },
    ],
    tips: [
      { uz: 'Sovg‘a va yordam uchun oqilona byudjet belgilang', en: 'Set a budget for gifts and helping others' },
      { uz: 'O‘z ehtiyojlaringizni unutmang', en: 'Don’t ignore your own needs' },
      { uz: 'Saxovatni oldindan rejalashtiring', en: 'Plan generosity instead of reacting' },
    ],
    challenge: {
      uz: 'Bu oy uchun “sovg‘alar” limitini belgilang va 7 kun uni kuzating.',
      en: 'Set a “gifts” limit for this month and track it for 7 days.',
    },
  },
  {
    id: 'socialite',
    name: 'The Social Spender',
    group: 'social',
    icon: 'cheers',
    proto: { social: 80, spending: 65 },
    bonus: { social: 12, food: 4, shopping: 2 },
    tagline: { uz: 'Xotiralar uchun sarflayman.', en: 'Spending on memories.' },
    description: {
      uz: 'Byudjetingizning katta qismi restoranlar, uchrashuvlar, ko‘ngilochar va taassurotlarga ketadi.',
      en: 'A big part of your budget goes to restaurants, events, entertainment and experiences.',
    },
    strengths: [
      { uz: 'Taassurotlarni qadrlaysiz', en: 'You value experiences' },
      { uz: 'Ijtimoiy hayotingiz boy', en: 'Rich social life' },
    ],
    risks: [
      { uz: 'Uchrashuvlar xarajati tez o‘sadi', en: 'Social costs add up fast' },
      { uz: 'Rejasiz kechalar', en: 'Unplanned nights out' },
    ],
    tips: [
      { uz: 'Ijtimoiy tadbirlar byudjetini tuzing', en: 'Create a social activities budget' },
      { uz: 'Arzonroq muqobillarni qidiring', en: 'Look for affordable alternatives' },
      { uz: 'Ko‘ngilochar xarajatlarni oldindan rejalashtiring', en: 'Plan entertainment spending in advance' },
    ],
    challenge: {
      uz: 'Bu hafta do‘stlaringizga bitta bepul yoki arzon uchrashuv taklif qiling.',
      en: 'This week, suggest one free or low-cost hangout to your friends.',
    },
  },
  {
    id: 'trend',
    name: 'The Trend Follower',
    group: 'social',
    icon: 'flame',
    proto: { impulse: 30, spending: 70, social: 60 },
    bonus: { trendy: 12, shopping: 4 },
    tagline: { uz: 'Trend o‘tadi — maqsad qoladi.', en: 'Trends fade. Goals stay.' },
    description: {
      uz: 'Sizni yangi trendlar, mashhur mahsulotlar va ijtimoiy tarmoqdagi tavsiyalar o‘ziga tortadi.',
      en: 'New trends, popular products and social media picks pull you in.',
    },
    strengths: [
      { uz: 'Yangiliklardan xabardorsiz', en: 'You stay up to date' },
      { uz: 'Ta’mingiz zamonaviy', en: 'Modern taste' },
    ],
    risks: [
      { uz: 'Reklama ta’siriga tushish', en: 'Easily swayed by ads' },
      { uz: 'Tez eskiradigan xaridlar', en: 'Purchases that go out of style fast' },
    ],
    tips: [
      { uz: 'Faqat trend bo‘lgani uchun sotib olmang', en: 'Don’t buy just because it’s trending' },
      { uz: 'Muqobillarni solishtiring', en: 'Compare alternatives' },
      { uz: 'Haqiqiy ehtiyojlaringizga e’tibor bering', en: 'Focus on what you actually need' },
    ],
    challenge: {
      uz: '7 kun davomida xarid reklamalarini ko‘rsatadigan 3 ta akkauntni “mute” qiling.',
      en: 'For 7 days, mute 3 accounts that keep showing you things to buy.',
    },
  },
  {
    id: 'explorer',
    name: 'The Money Explorer',
    group: 'uncertain',
    icon: 'compass',
    proto: { saving: 50, spending: 50, planning: 45, impulse: 50, future: 45, social: 50 },
    bonus: { noGoal: 9, goalLearn: 3 },
    tagline: { uz: 'Har bir sayohat birinchi qadamdan boshlanadi.', en: 'Every journey starts with step one.' },
    description: {
      uz: 'Siz hali moliyaviy odatlaringizni kashf qilyapsiz va pulni boshqarishni o‘rganyapsiz.',
      en: 'You are still discovering your money habits and learning how to manage money.',
    },
    strengths: [
      { uz: 'O‘rganishga ochiqsiz', en: 'Open to learning' },
      { uz: 'Yangi odatni boshlash oson', en: 'New habits are easy to start' },
    ],
    risks: [
      { uz: 'Aniq maqsad yo‘qligi', en: 'No clear goal yet' },
      { uz: 'Xarajatlar ko‘rinmasligi', en: 'Spending isn’t visible yet' },
    ],
    tips: [
      { uz: 'Xarajatlarni kuzatishni boshlang', en: 'Start tracking expenses' },
      { uz: 'Oddiy byudjet tuzishni o‘rganing', en: 'Learn simple budgeting' },
      { uz: 'Birinchi jamg‘arma maqsadingizni qo‘ying', en: 'Set your first saving goal' },
    ],
    challenge: {
      uz: 'Bitta kichik jamg‘arma maqsadi qo‘ying va 7 kun xarajatlaringizni yozib boring.',
      en: 'Set one small saving goal and write down your spending for 7 days.',
    },
  },
  {
    id: 'survivor',
    name: 'The Month-End Survivor',
    group: 'uncertain',
    icon: 'calendar',
    proto: { saving: 15, planning: 35 },
    bonus: { runsOut: 10, nothingLeft: 4 },
    tagline: { uz: 'Oy oxiri endi qo‘rqinchli emas.', en: 'Making the last week easy.' },
    description: {
      uz: 'Oy boshida ko‘proq sarflaysiz, oy oxiriga kelib esa pulni yetkazish qiyinlashadi.',
      en: 'You tend to spend more early in the month and find the last week harder.',
    },
    strengths: [
      { uz: 'Qiyin paytda moslashuvchansiz', en: 'Resourceful when money is tight' },
      { uz: 'Pulning qadrini bilasiz', en: 'You know what money is worth' },
    ],
    risks: [
      { uz: 'Oy oxiridagi stress', en: 'Month-end stress' },
      { uz: 'Jamg‘arma uchun joy qolmasligi', en: 'No room left for savings' },
    ],
    tips: [
      { uz: 'Oylik byudjetni haftalik limitlarga bo‘ling', en: 'Split your monthly budget into weekly limits' },
      { uz: 'Avval zarur xarajatlarni to‘lang', en: 'Pay essentials first' },
      { uz: 'Oxirgi hafta uchun pul ajratib qo‘ying', en: 'Keep some money for the final week' },
    ],
    challenge: {
      uz: 'Shu hafta uchun limit belgilang va har kuni qancha qolganini tekshiring.',
      en: 'Set a limit for this week and check what’s left every day.',
    },
  },
  {
    id: 'juggler',
    name: 'The Money Juggler',
    group: 'uncertain',
    icon: 'juggle',
    proto: { planning: 50, saving: 40, spending: 55 },
    bonus: { tight: 8, transport: 3, other: 3 },
    tagline: { uz: 'Hamma narsani muvozanatda ushlayman.', en: 'Keeping every ball in the air.' },
    description: {
      uz: 'Siz bir nechta moliyaviy majburiyatni muvozanatda ushlashga harakat qilasiz, lekin pulni taqsimlash ba’zan qiyin.',
      en: 'You balance several money responsibilities, but sharing money between them can be hard.',
    },
    strengths: [
      { uz: 'Ko‘p narsani boshqara olasiz', en: 'You handle a lot at once' },
      { uz: 'Moslashuvchansiz', en: 'You adapt quickly' },
    ],
    risks: [
      { uz: 'Xarajatlar aralashib ketadi', en: 'Expenses blur together' },
      { uz: 'Moslashuvchan xarajatlar o‘sib ketadi', en: 'Flexible costs grow unnoticed' },
    ],
    tips: [
      { uz: 'Xarajatlarni aniq toifalarga ajrating', en: 'Sort expenses into clear categories' },
      { uz: 'Zarur xarajatlarni birinchi qo‘ying', en: 'Prioritize essential spending' },
      { uz: 'Moslashuvchan xarajatlarga limit qo‘ying', en: 'Set limits for flexible spending' },
    ],
    challenge: {
      uz: 'Xarajatlaringizni 4 toifaga ajrating va 7 kun har biriga limit qo‘ying.',
      en: 'Sort spending into 4 categories and give each a limit for 7 days.',
    },
  },
  {
    id: 'balanced',
    name: 'The Balanced Spender',
    group: 'uncertain',
    icon: 'scale',
    proto: { saving: 65, spending: 50, planning: 65, impulse: 65, future: 60, social: 50 },
    bonus: { split: 11 },
    tagline: { uz: 'Jamg‘araman, sarflayman, zavqlanaman.', en: 'Save some. Spend some. Enjoy it all.' },
    description: {
      uz: 'Siz sarflash, jamg‘arish va hayotdan zavqlanish o‘rtasida sog‘lom muvozanatni saqlaysiz.',
      en: 'You keep a healthy balance between spending, saving and enjoying life.',
    },
    strengths: [
      { uz: 'Sog‘lom muvozanat', en: 'A healthy balance' },
      { uz: 'Barqaror odatlar', en: 'Steady habits' },
    ],
    risks: [
      { uz: 'Yangi maqsadsiz turg‘unlik', en: 'Standing still without new goals' },
      { uz: 'Kichik o‘zgarishlarni sezmaslik', en: 'Missing slow changes' },
    ],
    tips: [
      { uz: 'Yaxshi odatlaringizni davom ettiring', en: 'Keep your good habits going' },
      { uz: 'Yangi moliyaviy maqsad qo‘ying', en: 'Set a new financial goal' },
      { uz: 'Natijalaringizni muntazam ko‘rib chiqing', en: 'Review your progress regularly' },
    ],
    challenge: {
      uz: 'Yangi bir maqsad tanlang va 7 kun ichida unga birinchi qadamni qo‘ying.',
      en: 'Pick one new goal and take the first step towards it within 7 days.',
    },
  },
];

export const byId = (id: string) => PERSONALITIES.find((p) => p.id === id)!;
