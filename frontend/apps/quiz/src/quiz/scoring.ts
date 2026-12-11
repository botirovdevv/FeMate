// Pure scoring: answers → six habit scores (0–100) → best-matching personalities. No UI here.
import { amountSignal, DIMS, QUESTIONS, SLIDER, type Deltas, type Dim, type L } from './questions';
import { PERSONALITIES, type Personality } from './personalities';

/** answers[0] is the monthly amount (UZS); answers[i] for i ≥ 1 is the chosen option index. */
export type Answers = (number | null)[];
export type Scores = Record<Dim, number>;

const zero = (): Scores => ({ saving: 0, spending: 0, planning: 0, impulse: 0, future: 0, social: 0 });

// Lowest and highest raw sum each dimension can reach, so every score spreads over the full 0–100.
const RANGE = (() => {
  const min = zero();
  const max = zero();
  const groups: Deltas[][] = [
    [SLIDER.min, SLIDER.max, SLIDER.initial].map((a) => amountSignal(a).deltas),
    ...QUESTIONS.slice(1).map((q) => q.options.map((o) => o.deltas)),
  ];
  for (const options of groups)
    for (const d of DIMS) {
      const vals = options.map((o) => o[d] ?? 0);
      min[d] += Math.min(...vals);
      max[d] += Math.max(...vals);
    }
  return { min, max };
})();

export function collect(answers: Answers): { raw: Scores; tags: Set<string> } {
  const raw = zero();
  const tags = new Set<string>();
  const add = (deltas: Deltas, t: string[] = []) => {
    for (const d of DIMS) raw[d] += deltas[d] ?? 0;
    t.forEach((x) => tags.add(x));
  };
  const amount = amountSignal(answers[0] ?? SLIDER.initial);
  add(amount.deltas, amount.tags);
  QUESTIONS.forEach((q, i) => {
    const pick = answers[i];
    if (i === 0 || pick == null) return;
    const o = q.options[pick];
    if (o) add(o.deltas, o.tags);
  });
  return { raw, tags };
}

export function scoreAnswers(answers: Answers): { scores: Scores; tags: Set<string> } {
  const { raw, tags } = collect(answers);
  const scores = zero();
  for (const d of DIMS) scores[d] = Math.round(((raw[d] - RANGE.min[d]) / (RANGE.max[d] - RANGE.min[d])) * 100);
  return { scores, tags };
}

/** Match: mean distance to the type's profile, minus the weight of the answer tags pointing at it. Lower is closer. */
export function matchDistance(p: Personality, scores: Scores, tags: Set<string>): number {
  const dims = Object.entries(p.proto) as [Dim, number][];
  const dist = dims.reduce((s, [d, v]) => s + Math.abs(scores[d] - v), 0) / dims.length;
  const bonus = Object.entries(p.bonus).reduce((s, [t, w]) => s + (tags.has(t) ? w : 0), 0);
  return dist - bonus;
}

export type Result = {
  primary: Personality;
  secondary: Personality;
  scores: Scores;
  tags: Set<string>;
  ranked: { p: Personality; d: number }[];
};

export function classify(answers: Answers): Result {
  const { scores, tags } = scoreAnswers(answers);
  const ranked = PERSONALITIES.map((p) => ({ p, d: matchDistance(p, scores, tags) })).sort((a, b) => a.d - b.d);
  const primary = ranked[0].p;
  // Secondary: the strongest trait from another family, so it says something the primary doesn't.
  const secondary = (ranked.find((r) => r.p.group !== primary.group) ?? ranked[1]).p;
  return { primary, secondary, scores, tags, ranked };
}

/** Up to three things the person said that point at their primary type, quoted back on the result page. */
export function evidence(answers: Answers, primary: Personality): L[] {
  const out: { note: L; weight: number }[] = [];
  QUESTIONS.forEach((q, i) => {
    const pick = answers[i];
    if (i === 0 || pick == null) return;
    const o = q.options[pick];
    const tagWeight = (o.tags ?? []).reduce((s, t) => s + (primary.bonus[t] ?? 0), 0);
    const dimWeight = (Object.keys(primary.proto) as Dim[]).reduce((s, d) => {
      const delta = o.deltas[d] ?? 0;
      // A delta counts when it pushes towards the profile: up for a high target, down for a low one.
      return s + (primary.proto[d]! >= 50 ? delta : -delta);
    }, 0);
    out.push({ note: o.note, weight: tagWeight * 2 + dimWeight });
  });
  return out
    .filter((x) => x.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3)
    .map((x) => x.note);
}

// Six bars on the result page. "Spending control" is the spending score turned around.
export const BARS: { key: Dim; invert?: boolean; label: L }[] = [
  { key: 'saving', label: { uz: 'Jamg‘arish', en: 'Saving' } },
  { key: 'planning', label: { uz: 'Rejalashtirish', en: 'Planning' } },
  { key: 'spending', invert: true, label: { uz: 'Xarajat nazorati', en: 'Spending control' } },
  { key: 'future', label: { uz: 'Kelajak fikrlashi', en: 'Future mindset' } },
  { key: 'impulse', label: { uz: 'O‘zini tutish', en: 'Impulse control' } },
  { key: 'social', label: { uz: 'Ijtimoiy xarajat', en: 'Social spending' } },
];
export const barValue = (scores: Scores, b: (typeof BARS)[number]) => (b.invert ? 100 - scores[b.key] : scores[b.key]);

// What each habit means when it's strong and how to grow it when it's weak. Social spending is neither good
// nor bad, so it stays out of strengths and weaknesses.
const HABIT: Record<Exclude<Dim, 'social'>, { good: L; grow: L; tip: L }> = {
  saving: {
    good: { uz: 'Pulni jamg‘arishga odatlangansiz', en: 'You have a real saving habit' },
    grow: { uz: 'Jamg‘arish hali odatga aylanmagan', en: 'Saving isn’t a habit yet' },
    tip: { uz: 'Har oy daromadning kichik foizini birinchi bo‘lib chetga oling', en: 'Move a small share of income to savings first, every month' },
  },
  spending: {
    good: { uz: 'Xarajatlaringiz nazorat ostida', en: 'Your spending stays in check' },
    grow: { uz: 'Xohishlarga ketadigan xarajat ko‘p', en: 'Wants take a big share of spending' },
    tip: { uz: 'Haftalik “xohishlar” limitini belgilang', en: 'Set a weekly limit for wants' },
  },
  planning: {
    good: { uz: 'Pulingiz qayerga ketishini bilasiz', en: 'You know where your money goes' },
    grow: { uz: 'Xarajatlar ko‘pincha rejasiz', en: 'Spending often happens without a plan' },
    tip: { uz: '7 kun davomida har bir xarajatni yozib boring', en: 'Write down every expense for 7 days' },
  },
  impulse: {
    good: { uz: 'Rejasiz xaridlarga berilmaysiz', en: 'You resist unplanned purchases' },
    grow: { uz: 'Rejasiz xaridlar tez-tez bo‘ladi', en: 'Unplanned purchases happen often' },
    tip: { uz: 'Keraksiz xariddan oldin 24 soat kuting', en: 'Use the 24-hour rule before unneeded buys' },
  },
  future: {
    good: { uz: 'Kelajak haqida o‘ylaysiz', en: 'You think about your future' },
    grow: { uz: 'Uzoq muddatli maqsad hali aniq emas', en: 'Long-term goals aren’t clear yet' },
    tip: { uz: 'Bitta aniq maqsad va uning summasini yozing', en: 'Write down one goal and its price tag' },
  },
};

/** Strengths: the two strongest habits. Growth areas: the two weakest. Tips: weakest habit first, then the type's own. */
export function insights(scores: Scores, primary: Personality) {
  const habits = (Object.keys(HABIT) as (keyof typeof HABIT)[])
    .map((d) => ({ d, v: d === 'spending' ? 100 - scores.spending : scores[d] }))
    .sort((a, b) => b.v - a.v);
  const strengths = habits.slice(0, 2).filter((h) => h.v >= 60).map((h) => HABIT[h.d].good);
  const growth = habits.slice(-2).reverse().filter((h) => h.v < 60).map((h) => HABIT[h.d].grow);
  const weakest = habits[habits.length - 1];
  const tips = weakest.v < 60 ? [HABIT[weakest.d].tip, primary.tips[0], primary.tips[1]] : primary.tips;
  return {
    strengths: [...strengths, ...primary.strengths].slice(0, 3),
    growth: [...growth, ...primary.risks].slice(0, 3),
    tips,
  };
}

// The category they spend most on, as something to look at — never a claim that money is wasted.
const LEAKS: Record<string, L> = {
  food: {
    uz: 'Eng ko‘p ovqat va ichimlikka sarflashingizni aytdingiz. Bir hafta shu toifani kuzating — haqiqiy summa sizni hayratda qoldirishi mumkin.',
    en: 'You said food and drinks take the most. Track just this category for one week to see your real pattern.',
  },
  transport: {
    uz: 'Transport eng katta xarajatingiz. Bir hafta har bir safarni yozing — taksi va jamoat transporti farqini ko‘rasiz.',
    en: 'Transport is your biggest cost. Log every trip for a week to compare taxis with other options.',
  },
  shopping: {
    uz: 'Xarid va ko‘ngilochar eng ko‘p joy oladi. Bir hafta har bir xaridni “ehtiyoj” yoki “xohish” deb belgilang.',
    en: 'Shopping and fun take the most. For one week, label every purchase as “need” or “want”.',
  },
  education: {
    uz: 'Ta’limga ko‘p sarflaysiz — bu yaxshi sarmoya. Har bir kurs uchun “bu menga nima beradi?” deb yozib qo‘ying.',
    en: 'You spend most on learning — a good investment. Write down what each course should give you back.',
  },
  other: {
    uz: 'Xarajatlaringiz “boshqa” toifada. Bir hafta ularni yozib, eng katta 3 tasini aniqlang.',
    en: 'Most of your spending is “other”. Log it for a week and find your top 3 categories.',
  },
};
export function moneyLeak(tags: Set<string>): L | null {
  const key = Object.keys(LEAKS).find((k) => tags.has(k));
  return key ? LEAKS[key] : null;
}
