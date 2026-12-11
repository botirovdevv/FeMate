'use client';
import { motion } from 'motion/react';
import { CTAS, EYEBROWS, FEATURES } from '@/quiz/cta';
import { GROUPS, type Personality } from '@/quiz/personalities';
import type { Lang } from '@/quiz/questions';
import { FEMATE_APP_URL, UI } from '@/i18n';
import { Icon } from './icons';
import { Logo } from './Logo';

// The closing "How FeMate can help you" card: same card language as the result, tinted with the type's group colour.
export function FemateCta({ p, lang }: { p: Personality; lang: Lang }) {
  const cta = CTAS[p.id];
  const g = GROUPS[p.group];
  return (
    <motion.section
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      aria-labelledby="femate-cta"
      className="relative overflow-hidden rounded-[28px] border border-line bg-white p-6 sm:p-9 md:col-span-2"
      style={{ backgroundImage: `radial-gradient(90% 120% at 100% 0%, ${g.soft} 0%, transparent 60%)` }}
    >
      <div className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-ink-2 uppercase">
        <Logo size={22} />
        {EYEBROWS[cta.eyebrow][lang]}
      </div>

      <div className="mt-5 flex flex-col gap-6 sm:flex-row-reverse sm:items-start sm:justify-between">
        <span
          className="grid size-16 shrink-0 place-items-center rounded-[22px] text-white sm:size-20"
          style={{
            background: `radial-gradient(120% 120% at 30% 20%, ${g.soft}, ${g.color} 60%)`,
            boxShadow: `0 14px 30px -14px ${g.color}, inset 0 2px 4px rgb(255 255 255 / 0.45)`,
          }}
          aria-hidden
        >
          <Icon name={cta.icon} size={34} strokeWidth={1.8} />
        </span>
        <div className="max-w-xl">
          <h2 id="femate-cta" className="font-display text-2xl leading-tight font-extrabold tracking-tight text-balance sm:text-[28px]">
            {cta.title[lang]}
          </h2>
          <p className="mt-3 text-ink-2 sm:text-lg">{cta.text[lang]}</p>
        </div>
      </div>

      <ul className="mt-5 flex flex-wrap gap-2">
        {cta.features.map((f) => (
          <li key={f} className="flex items-center gap-2 rounded-full border border-line bg-white/80 px-3.5 py-2 text-sm font-semibold">
            <Icon name={FEATURES[f].icon} size={16} className="text-green" />
            {FEATURES[f].label[lang]}
          </li>
        ))}
      </ul>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        {/* New tab, so the quiz result is still here when they come back. */}
        <a
          href={FEMATE_APP_URL}
          target="_blank"
          rel="noopener"
          className="group flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-navy px-6 text-center font-bold text-white shadow-[0_14px_30px_-14px_rgb(16_24_40/0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#1d2939] active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-green"
        >
          {cta.button[lang]}
          <Icon name="arrow" size={20} className="transition group-hover:translate-x-1" />
        </a>
        <p className="text-center text-sm text-ink-2 sm:text-left">
          {UI.ctaFoot[lang]}
          <span className="block text-xs font-semibold opacity-80">{UI.ctaMeta[lang]}</span>
        </p>
      </div>
    </motion.section>
  );
}
