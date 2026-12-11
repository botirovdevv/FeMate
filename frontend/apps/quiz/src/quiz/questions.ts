// The quiz as data. Each option moves the six habit dimensions and may add tags; scoring.ts does the rest.
export type Lang = 'uz' | 'en';
export type L = Record<Lang, string>;
export const DIMS = ['saving', 'spending', 'planning', 'impulse', 'future', 'social'] as const;
export type Dim = (typeof DIMS)[number];
export type Deltas = Partial<Record<Dim, number>>;

export type Option = {
  label: L;
  icon: string;
  deltas: Deltas;
  tags?: string[];
  /** What this answer says about the person, quoted on the result page. */
  note: L;
};

export type Kind = 'slider' | 'cards' | 'scenario' | 'tiles' | 'ladder' | 'split' | 'battery' | 'statements' | 'chat' | 'pills';

export type Question = {
  id: string;
  kind: Kind;
  title: L;
  hint?: L;
  options: Option[];
  /** Shown under the question once answered. */
  fact?: L;
};

export const SLIDER = { min: 500_000, max: 10_000_000, step: 100_000, initial: 3_000_000 };

// Monthly spend is context for tips, and only a weak signal: it never makes anyone a Big Spender on its own.
export function amountSignal(amount: number): { deltas: Deltas; tags: string[] } {
  if (amount >= 7_000_000) return { deltas: { spending: 1 }, tags: ['highSpend'] };
  if (amount <= 1_500_000) return { deltas: { spending: -1 }, tags: ['lowSpend'] };
  return { deltas: {}, tags: [] };
}

export const QUESTIONS: Question[] = [
  {
    id: 'amount',
    kind: 'slider',
    title: { uz: 'Oyiga taxminan qancha pul sarflaysiz?', en: 'Approximately how much do you spend every month?' },
    hint: { uz: 'Taxminiy summa yetarli — hech kim tekshirmaydi', en: 'A rough guess is fine — nobody is checking' },
    options: [],
    fact: {
      uz: 'Kuniga 20 000 so‘mlik kofe bir yilda 7 300 000 so‘m bo‘ladi.',
      en: 'A 20,000 UZS coffee every day adds up to 7,300,000 UZS a year.',
    },
  },
  {
    id: 'leftover',
    kind: 'cards',
    title: { uz: 'Oy oxirida pul ortib qolsa, odatda nima qilasiz?', en: 'At the end of the month, if you have money left, what do you usually do?' },
    options: [
      {
        label: { uz: 'Kelajak uchun jamg‘araman', en: 'Save it for the future' },
        icon: 'piggy',
        deltas: { saving: 3, spending: -1, future: 1 },
        tags: ['saveLeft'],
        note: { uz: 'ortib qolgan pulni jamg‘armaga qo‘yasiz', en: 'you put leftover money into savings' },
      },
      {
        label: { uz: 'Yoqqan narsamga sarflayman', en: 'Spend it on something I like' },
        icon: 'bag',
        deltas: { spending: 2, saving: -1 },
        tags: ['treat'],
        note: { uz: 'ortgan pulni o‘zingizga sovg‘aga ishlatasiz', en: 'you treat yourself with what is left' },
      },
      {
        label: { uz: 'Investitsiya yoki moliyaviy maqsadga', en: 'Put it towards an investment or financial goal' },
        icon: 'chart',
        deltas: { future: 3, saving: 1 },
        tags: ['invest'],
        note: { uz: 'ortgan pulni maqsadga yo‘naltirasiz', en: 'you send leftover money to a goal' },
      },
      {
        label: { uz: 'Odatda hech narsa qolmaydi', en: 'I usually have nothing left' },
        icon: 'empty',
        deltas: { saving: -2, spending: 1 },
        tags: ['nothingLeft'],
        note: { uz: 'oy oxirigacha pul odatda tugaydi', en: 'money is usually gone by month end' },
      },
    ],
  },
  {
    id: 'impulse',
    kind: 'scenario',
    title: { uz: 'Internetda juda yoqqan, lekin kerak bo‘lmagan narsani ko‘rdingiz. Nima qilasiz?', en: 'You see something online that you really like, but you don’t actually need it. What do you do?' },
    options: [
      {
        label: { uz: 'Darhol sotib olaman', en: 'Buy it immediately' },
        icon: 'bolt',
        deltas: { impulse: -3, spending: 2 },
        tags: ['buyNow'],
        note: { uz: 'yoqqan narsani darhol sotib olasiz', en: 'you buy what you like right away' },
      },
      {
        label: { uz: '24 soat kutib, keyin qaror qilaman', en: 'Wait 24 hours and decide later' },
        icon: 'clock',
        deltas: { impulse: 2, planning: 1 },
        tags: ['wait'],
        note: { uz: 'xariddan oldin 24 soat kutasiz', en: 'you wait 24 hours before buying' },
      },
      {
        label: { uz: 'E’tibor bermayman — kerak emas', en: 'Ignore it because I don’t need it' },
        icon: 'shield',
        deltas: { impulse: 3, saving: 1, spending: -1 },
        tags: ['ignore'],
        note: { uz: 'keraksiz narsaga e’tibor bermaysiz', en: 'you skip things you don’t need' },
      },
      {
        label: { uz: 'Chegirma bo‘lsa olaman', en: 'Buy it if there is a discount' },
        icon: 'tag',
        deltas: { impulse: -1, spending: 1 },
        tags: ['discount'],
        note: { uz: 'chegirma sizni ko‘ndiradi', en: 'a discount can talk you into it' },
      },
    ],
  },
  {
    id: 'category',
    kind: 'tiles',
    title: { uz: 'Pulingizning eng katta qismi nimaga ketadi?', en: 'What do you spend the most money on?' },
    options: [
      {
        label: { uz: 'Ovqat va ichimliklar', en: 'Food and drinks' },
        icon: 'food',
        deltas: { social: 1 },
        tags: ['food'],
        note: { uz: 'eng ko‘p ovqat va ichimlikka sarflaysiz', en: 'food and drinks take the most' },
      },
      {
        label: { uz: 'Transport', en: 'Transport' },
        icon: 'car',
        deltas: {},
        tags: ['transport'],
        note: { uz: 'eng ko‘p transportga sarflaysiz', en: 'transport takes the most' },
      },
      {
        label: { uz: 'Xarid va ko‘ngilochar', en: 'Shopping and entertainment' },
        icon: 'bag',
        deltas: { spending: 1, social: 1 },
        tags: ['shopping'],
        note: { uz: 'eng ko‘p xarid va ko‘ngilocharga sarflaysiz', en: 'shopping and fun take the most' },
      },
      {
        label: { uz: 'Ta’lim va rivojlanish', en: 'Education and self-development' },
        icon: 'book',
        deltas: { future: 2 },
        tags: ['education'],
        note: { uz: 'eng ko‘p ta’limga sarflaysiz', en: 'education takes the most' },
      },
      {
        label: { uz: 'Boshqa xarajatlar', en: 'Other expenses' },
        icon: 'dots',
        deltas: {},
        tags: ['other'],
        note: { uz: 'xarajatlaringiz turli yo‘nalishda', en: 'your spending is spread out' },
      },
    ],
    fact: {
      uz: 'Ko‘pchilik ovqatga o‘ylaganidan 30–40% ko‘proq sarflaydi — mayda xaridlar ko‘zga tashlanmaydi.',
      en: 'Most people spend noticeably more on food than they think — small purchases slip under the radar.',
    },
  },
  {
    id: 'planning',
    kind: 'ladder',
    title: { uz: 'Oylik xarajatlaringizni oldindan rejalashtirasizmi?', en: 'Do you usually plan your monthly expenses?' },
    options: [
      {
        label: { uz: 'Ha, batafsil byudjetim bor', en: 'Yes, I have a detailed budget' },
        icon: 'list',
        deltas: { planning: 3 },
        tags: ['budget'],
        note: { uz: 'batafsil byudjet yuritasiz', en: 'you keep a detailed budget' },
      },
      {
        label: { uz: 'Umumiy tasavvurim bor', en: 'I have a general idea of my spending' },
        icon: 'map',
        deltas: { planning: 1 },
        note: { uz: 'xarajatlaringiz haqida umumiy tasavvurga egasiz', en: 'you have a general picture of your spending' },
      },
      {
        label: { uz: 'Ba’zan', en: 'Sometimes' },
        icon: 'half',
        deltas: { planning: -1 },
        note: { uz: 'ba’zan rejalashtirasiz', en: 'you plan now and then' },
      },
      {
        label: { uz: 'Yo‘q, kerak bo‘lganda sarflayman', en: 'No, I just spend when I need something' },
        icon: 'wave',
        deltas: { planning: -3, impulse: -1 },
        tags: ['noPlan'],
        note: { uz: 'reja tuzmasdan, ehtiyojga qarab sarflaysiz', en: 'you spend as needs come, without a plan' },
      },
    ],
  },
  {
    id: 'windfall',
    kind: 'split',
    title: { uz: 'Kutilmaganda 1 000 000 so‘m oldingiz. Nima qilasiz?', en: 'You unexpectedly receive 1,000,000 UZS. What would you most likely do?' },
    options: [
      {
        label: { uz: 'Ko‘p qismini jamg‘araman', en: 'Save most of it' },
        icon: 'piggy',
        deltas: { saving: 3 },
        tags: ['saveMost'],
        note: { uz: 'kutilmagan pulni jamg‘arasiz', en: 'you save unexpected money' },
      },
      {
        label: { uz: 'Xohlagan narsamga sarflayman', en: 'Spend it on something I want' },
        icon: 'gift',
        deltas: { spending: 2, saving: -1 },
        tags: ['treat'],
        note: { uz: 'kutilmagan pulni orzuingizga sarflaysiz', en: 'you spend a windfall on something you want' },
      },
      {
        label: { uz: 'Jamg‘arma va xarajatga bo‘laman', en: 'Divide it between saving and spending' },
        icon: 'scale',
        deltas: { saving: 1, spending: 1, planning: 1 },
        tags: ['split'],
        note: { uz: 'pulni jamg‘arma va xarajat orasida bo‘lasiz', en: 'you split money between saving and spending' },
      },
      {
        label: { uz: 'Ta’lim yoki kelajak maqsadiga', en: 'Use it for education or a future goal' },
        icon: 'rocket',
        deltas: { future: 3 },
        tags: ['growthUse'],
        note: { uz: 'pulni o‘qish yoki maqsadga sarflaysiz', en: 'you put money into learning or a goal' },
      },
      {
        label: { uz: 'Kimgadir yordam beraman yoki sovg‘a olaman', en: 'Help someone or buy gifts' },
        icon: 'heart',
        deltas: { social: 3 },
        tags: ['gifts'],
        note: { uz: 'yaqinlaringizga yordam berishni yoqtirasiz', en: 'you like helping people close to you' },
      },
    ],
  },
  {
    id: 'monthEnd',
    kind: 'battery',
    title: { uz: 'Oy oxirida odatda nima bo‘ladi?', en: 'What usually happens near the end of the month?' },
    options: [
      {
        label: { uz: 'Pulim hali ham bor', en: 'I still have money left' },
        icon: 'b4',
        deltas: { saving: 2, planning: 1 },
        tags: ['leftover'],
        note: { uz: 'oy oxirida ham pulingiz qoladi', en: 'you still have money at month end' },
      },
      {
        label: { uz: 'Aynan yetadi', en: 'I have just enough' },
        icon: 'b3',
        deltas: { planning: 1 },
        note: { uz: 'pulingiz oy oxirigacha aynan yetadi', en: 'your money lasts exactly to month end' },
      },
      {
        label: { uz: 'Xarajatni qisqartirishga to‘g‘ri keladi', en: 'I need to reduce spending' },
        icon: 'b2',
        deltas: { saving: -1 },
        tags: ['tight'],
        note: { uz: 'oy oxirida xarajatni qisqartirasiz', en: 'you cut back at month end' },
      },
      {
        label: { uz: 'Ko‘pincha pulim tugab qoladi', en: 'I often run out of money' },
        icon: 'b1',
        deltas: { saving: -2, planning: -1 },
        tags: ['runsOut'],
        note: { uz: 'oy oxirida pul ko‘pincha tugaydi', en: 'money often runs out before month end' },
      },
    ],
    fact: {
      uz: 'Oylik byudjetni 4 haftaga bo‘lish oy oxiridagi “pul tugadi” holatini sezilarli kamaytiradi.',
      en: 'Splitting a monthly budget into 4 weekly limits is one of the simplest ways to avoid a broke last week.',
    },
  },
  {
    id: 'goal',
    kind: 'statements',
    title: { uz: 'Qaysi gap sizga ko‘proq mos?', en: 'Which statement describes you best?' },
    options: [
      {
        label: { uz: 'Katta jamg‘arma yaratmoqchiman', en: 'I want to build significant savings' },
        icon: 'chest',
        deltas: { saving: 2, future: 1 },
        tags: ['goalSave'],
        note: { uz: 'maqsadingiz — katta jamg‘arma', en: 'your goal is solid savings' },
      },
      {
        label: { uz: 'Moliyaviy mustaqil bo‘lmoqchiman', en: 'I want to become financially independent' },
        icon: 'flag',
        deltas: { future: 3 },
        tags: ['goalFreedom'],
        note: { uz: 'moliyaviy mustaqillikni maqsad qilgansiz', en: 'you aim for financial independence' },
      },
      {
        label: { uz: 'Pul haqida ko‘p qayg‘urmay, hayotdan zavqlanmoqchiman', en: 'I want to enjoy life without worrying too much about money' },
        icon: 'sun',
        deltas: { spending: 2, future: -1 },
        tags: ['goalEnjoy'],
        note: { uz: 'bugungi hayotdan zavqlanishni tanlaysiz', en: 'you choose to enjoy life today' },
      },
      {
        label: { uz: 'Moliyaviy bilimimni oshirmoqchiman', en: 'I want to improve my financial knowledge' },
        icon: 'book',
        deltas: { future: 1, planning: 1 },
        tags: ['goalLearn'],
        note: { uz: 'moliyaviy bilimingizni oshirmoqchisiz', en: 'you want to learn more about money' },
      },
      {
        label: { uz: 'Hali aniq maqsadim yo‘q', en: 'I haven’t established clear financial goals yet' },
        icon: 'compass',
        deltas: { future: -2 },
        tags: ['noGoal'],
        note: { uz: 'aniq moliyaviy maqsadingiz hali yo‘q', en: 'you have no clear money goal yet' },
      },
    ],
  },
  {
    id: 'trigger',
    kind: 'chat',
    title: { uz: 'Rejada yo‘q xaridga sizni ko‘pincha nima undaydi?', en: 'What most often pushes you into an unplanned purchase?' },
    options: [
      {
        label: { uz: 'Do‘stlar bilan uchrashuv va kafe', en: 'Going out with friends' },
        icon: 'users',
        deltas: { social: 3, spending: 1 },
        tags: ['social'],
        note: { uz: 'do‘stlar bilan uchrashuvlar rejadan tashqari xarajat keltiradi', en: 'nights out with friends bring unplanned spending' },
      },
      {
        label: { uz: 'Trendlar va ijtimoiy tarmoqlar', en: 'Trends and social media' },
        icon: 'phone',
        deltas: { spending: 2, impulse: -2, social: 1 },
        tags: ['trendy'],
        note: { uz: 'trendlar va reklamalar sizni xaridga undaydi', en: 'trends and social media nudge you to buy' },
      },
      {
        label: { uz: 'Aksiya va chegirmalar', en: 'Sales and discounts' },
        icon: 'tag',
        deltas: { spending: 1, impulse: -1 },
        tags: ['discount'],
        note: { uz: 'aksiyalar sizni xaridga undaydi', en: 'sales pull you into buying' },
      },
      {
        label: { uz: 'Yaqinlarimga sovg‘alar', en: 'Gifts for people I love' },
        icon: 'gift',
        deltas: { social: 2 },
        tags: ['gifts'],
        note: { uz: 'yaqinlaringizga sovg‘a olishni yoqtirasiz', en: 'you love buying gifts for others' },
      },
      {
        label: { uz: 'Bunday kam bo‘ladi', en: 'It rarely happens' },
        icon: 'lock',
        deltas: { impulse: 2, saving: 1, spending: -1 },
        tags: ['rarely'],
        note: { uz: 'rejadan tashqari xarid kam qilasiz', en: 'unplanned purchases are rare for you' },
      },
    ],
  },
  {
    id: 'tracking',
    kind: 'pills',
    title: { uz: 'O‘tgan hafta pulingiz nimaga ketganini bilasizmi?', en: 'Do you know where your money went last week?' },
    options: [
      {
        label: { uz: 'Aniq bilaman — yozib boraman', en: 'Exactly — I track it' },
        icon: 'check',
        deltas: { planning: 2 },
        tags: ['tracks'],
        note: { uz: 'har bir xarajatni yozib borasiz', en: 'you track every expense' },
      },
      {
        label: { uz: 'Taxminan bilaman', en: 'Roughly' },
        icon: 'half',
        deltas: { planning: 1 },
        note: { uz: 'xarajatlaringizni taxminan bilasiz', en: 'you roughly know your spending' },
      },
      {
        label: { uz: 'Unchalik emas', en: 'Not really' },
        icon: 'question',
        deltas: { planning: -1 },
        tags: ['untracked'],
        note: { uz: 'xarajatlarni kuzatmaysiz', en: 'you don’t track spending' },
      },
      {
        label: { uz: 'Pul o‘z-o‘zidan yo‘qoladi', en: 'It just disappears' },
        icon: 'drip',
        deltas: { planning: -2, spending: 1 },
        tags: ['untracked', 'drain'],
        note: { uz: 'pul qayerga ketganini sezmay qolasiz', en: 'money slips away without you noticing' },
      },
    ],
  },
];
