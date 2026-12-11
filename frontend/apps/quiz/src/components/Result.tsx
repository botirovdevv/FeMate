'use client';
import { motion } from 'motion/react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { GROUPS } from '@/quiz/personalities';
import type { Lang } from '@/quiz/questions';
import { barValue, BARS, evidence, insights, moneyLeak, type Answers, type Result as R } from '@/quiz/scoring';
import { money, SITE, UI } from '@/i18n';
import { Icon } from './icons';
import { Mascot } from './Mascot';
import { drawCard } from './shareCard';
import { FemateCta } from './FemateCta';

const rise = (i: number) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-40px' }, transition: { duration: 0.6, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] as const } });

function Section({ title, icon, children, i = 0, className = '' }: { title: string; icon: string; children: ReactNode; i?: number; className?: string }) {
  return (
    <motion.section {...rise(i)} className={`rounded-[28px] border border-line bg-white p-5 sm:p-7 ${className}`}>
      <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-extrabold">
        <Icon name={icon} size={20} className="text-green" />
        {title}
      </h2>
      {children}
    </motion.section>
  );
}

export function Result({ result, answers, lang, onRetake }: { result: R; answers: Answers; lang: Lang; onRetake: () => void }) {
  const { primary: p, secondary: s, scores, tags } = result;
  const g = GROUPS[p.group];
  const why = evidence(answers, p);
  const { strengths, growth, tips } = insights(scores, p);
  const leak = moneyLeak(tags);
  const [daily, setDaily] = useState(15_000);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);

  const flash = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(''), 2200);
  };
  const fileName = `femate-${p.id}.png`;

  async function download() {
    setBusy(true);
    try {
      const url = URL.createObjectURL(await drawCard(p, scores, lang));
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const text = `${UI.cardTitle[lang]}: ${p.name} — “${p.tagline[lang]}”`;
    try {
      const file = new File([await drawCard(p, scores, lang)], fileName, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text, url: SITE });
      if (navigator.share) return await navigator.share({ text, url: SITE });
    } catch (e) {
      if ((e as Error).name === 'AbortError') return; // the person closed the share sheet
    }
    await navigator.clipboard.writeText(`${text} ${SITE}`);
    flash(UI.copied[lang]);
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-6 pb-16 sm:px-6">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[32px] bg-navy px-6 pt-8 pb-8 text-center text-white sm:px-10 sm:pt-10"
      >
        <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(60% 55% at 50% 30%, ${g.color}66, transparent 70%)` }} />
        <div className="relative">
          <div className="text-xs font-bold tracking-[0.2em] text-white/60 uppercase">{UI.yourType[lang]}</div>
          <div className="mx-auto mt-6 w-fit">
            <Mascot p={p} size={150} />
          </div>
          <h1 className="mt-7 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{p.name}</h1>
          <p className="mx-auto mt-3 max-w-md text-lg font-semibold" style={{ color: g.soft }}>
            “{p.tagline[lang]}”
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm font-semibold">
            <span className="rounded-full px-3 py-1.5" style={{ background: g.color }}>{g.name[lang]}</span>
            <span className="rounded-full bg-white/10 px-3 py-1.5">
              {UI.secondary[lang]}: <span style={{ color: GROUPS[s.group].soft }}>{s.name}</span>
            </span>
          </div>
          <p className="mx-auto mt-6 max-w-xl text-white/80">{p.description[lang]}</p>
        </div>
      </motion.div>

      {/* Actions, near the top so a visitor at the stand finds them fast */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <button type="button" onClick={download} disabled={busy} className="col-span-2 flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-green px-5 font-bold text-white shadow-[0_12px_30px_-12px_rgb(22_163_106/0.8)] transition active:scale-[0.97] disabled:opacity-60 sm:col-span-1">
          <Icon name="download" size={20} /> {UI.download[lang]}
        </button>
        <button type="button" onClick={share} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-line bg-white px-5 font-bold transition active:scale-[0.97]">
          <Icon name="share" size={20} /> {UI.share[lang]}
        </button>
        <button type="button" onClick={onRetake} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-line bg-white px-5 font-bold transition active:scale-[0.97]">
          <Icon name="refresh" size={20} /> {UI.retake[lang]}
        </button>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {why.length > 0 && (
          <Section title={UI.because[lang]} icon="spark" className="md:col-span-2">
            <ul className="flex flex-wrap gap-2">
              {why.map((w) => (
                <li key={w.en} className="rounded-full px-4 py-2 text-sm font-semibold" style={{ background: g.soft }}>
                  {w[lang]}
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section title={UI.snapshot[lang]} icon="chart" i={1} className="md:col-span-2">
          <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {BARS.map((b, i) => {
              const v = barValue(scores, b);
              return (
                <div key={b.key}>
                  <div className="mb-1.5 flex justify-between text-sm font-semibold">
                    <span>{b.label[lang]}</span>
                    <span className="tabular-nums">{v}/100</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-paper">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: b.key === 'social' ? '#EC4899' : 'linear-gradient(90deg,#16A36A,#39D98A)' }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${Math.max(v, 3)}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.1, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-ink-2">{UI.snapshotNote[lang]}</p>
        </Section>

        <Section title={UI.strengths[lang]} icon="check" i={2}>
          <ul className="space-y-2.5">
            {strengths.map((t) => (
              <li key={t.en} className="flex gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#ddf7ea] text-green"><Icon name="check" size={14} strokeWidth={3} /></span>
                <span className="font-medium">{t[lang]}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={UI.growth[lang]} icon="sprout" i={3}>
          <ul className="space-y-2.5">
            {growth.map((t) => (
              <li key={t.en} className="flex gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#fff3cf] text-[#b07d00]"><Icon name="arrow" size={14} strokeWidth={3} /></span>
                <span className="font-medium">{t[lang]}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={UI.tips[lang]} icon="target" i={4} className="md:col-span-2">
          <ol className="grid gap-3 sm:grid-cols-3">
            {tips.map((t, i) => (
              <li key={t.en} className="rounded-2xl bg-paper p-4">
                <span className="font-display text-2xl font-extrabold text-green">0{i + 1}</span>
                <p className="mt-1 font-semibold">{t[lang]}</p>
              </li>
            ))}
          </ol>
        </Section>

        <motion.section {...rise(5)} className="relative overflow-hidden rounded-[28px] p-6 text-navy md:col-span-2 sm:p-8" style={{ background: 'linear-gradient(135deg,#FFD166,#ffe9a8)' }}>
          <div className="text-xs font-bold tracking-[0.18em] uppercase opacity-70">{UI.challenge[lang]}</div>
          <p className="mt-2 font-display text-xl leading-snug font-extrabold sm:text-2xl">{p.challenge[lang]}</p>
          <div className="mt-4 flex gap-1.5" aria-hidden>
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className="grid size-9 place-items-center rounded-xl bg-white/60 text-sm font-bold">{i + 1}</span>
            ))}
          </div>
        </motion.section>

        {leak && (
          <Section title={UI.leak[lang]} icon="drip" i={6}>
            <p className="font-medium text-ink-2">{leak[lang]}</p>
          </Section>
        )}

        <WhatIf lang={lang} daily={daily} setDaily={setDaily} wide={!leak} />

        <FemateCta p={p} lang={lang} />
      </div>

      <p className="mt-8 text-center text-xs text-ink-2">{UI.disclaimer[lang]}</p>

      {toast && (
        <div role="status" className="fixed inset-x-0 bottom-6 mx-auto w-fit rounded-full bg-navy px-5 py-3 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

function WhatIf({ lang, daily, setDaily, wide }: { lang: Lang; daily: number; setDaily: (n: number) => void; wide: boolean }) {
  const min = 5_000;
  const max = 100_000;
  const [before, after] = UI.whatIf[lang].split('…');
  return (
    <Section title={`${before}${money(daily, lang)}${after}`} icon="piggy" i={7} className={wide ? 'md:col-span-2' : ''}>
      <input
        type="range"
        min={min}
        max={max}
        step={5_000}
        value={daily}
        onChange={(e) => setDaily(+e.target.value)}
        aria-label={UI.whatIf[lang].replace('…', '')}
        className="w-full"
        style={{ '--fill': `${((daily - min) / (max - min)) * 100}%` } as CSSProperties}
      />
      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[7, 30, 365].map((d) => (
          <div key={d} className="rounded-2xl bg-paper px-2 py-3">
            <div className="text-xs font-semibold text-ink-2">{d} {UI.days[lang]}</div>
            <div className="mt-1 font-display text-sm font-extrabold tabular-nums sm:text-base">{money(daily * d, lang)}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}
