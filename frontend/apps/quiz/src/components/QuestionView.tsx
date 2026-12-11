'use client';
import type { CSSProperties, ReactNode } from 'react';
import { SLIDER, type Lang, type Option, type Question } from '@/quiz/questions';
import { money, UI } from '@/i18n';
import { Icon } from './icons';

type Props = { q: Question; value: number | null; onPick: (v: number) => void; lang: Lang };

// One question; every kind gets its own layout so the quiz never feels like a form.
export function QuestionView({ q, value, onPick, lang }: Props) {
  const opts = q.options;
  const choice = (o: Option, i: number, className: string, children: ReactNode, style?: CSSProperties) => (
    <button
      key={i}
      type="button"
      aria-pressed={value === i}
      onClick={() => onPick(i)}
      style={style}
      className={`relative text-left transition duration-200 active:scale-[0.97] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-green ${
        value === i ? 'border-green bg-[#ecfbf3] shadow-[0_10px_30px_-12px_rgb(22_163_106/0.55)]' : 'border-line bg-white hover:border-[#b9c0cc] hover:-translate-y-0.5'
      } border-2 ${className}`}
    >
      {children}
      {value === i && (
        <span className="absolute top-2.5 right-2.5 grid size-6 place-items-center rounded-full bg-green text-white">
          <Icon name="check" size={14} strokeWidth={3} />
        </span>
      )}
    </button>
  );
  const bubble = (icon: string, tone = 'bg-paper text-navy') => (
    <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${tone}`}>
      <Icon name={icon} size={22} />
    </span>
  );

  switch (q.kind) {
    case 'slider': {
      const v = value ?? SLIDER.initial;
      const fill = ((v - SLIDER.min) / (SLIDER.max - SLIDER.min)) * 100;
      return (
        <div className="rounded-[28px] border border-line bg-white p-6 sm:p-8">
          <div className="text-center">
            <div className="font-display text-4xl font-extrabold tabular-nums tracking-tight sm:text-5xl">{money(v, lang).replace(` ${UI.sum[lang]}`, '')}</div>
            <div className="mt-1 text-sm font-medium text-ink-2">{UI.perMonth[lang]}</div>
          </div>
          <input
            type="range"
            min={SLIDER.min}
            max={SLIDER.max}
            step={SLIDER.step}
            value={v}
            aria-label={q.title[lang]}
            onChange={(e) => onPick(+e.target.value)}
            className="mt-8 w-full"
            style={{ '--fill': `${fill}%` } as CSSProperties}
          />
          <div className="mt-3 flex justify-between text-xs font-medium text-ink-2">
            <span>500k</span>
            <span>5M</span>
            <span>10M+</span>
          </div>
        </div>
      );
    }
    case 'cards':
      return (
        <div className="grid grid-cols-2 gap-3">
          {opts.map((o, i) =>
            choice(o, i, 'flex min-h-36 flex-col justify-between gap-4 rounded-3xl p-4', (
              <>
                {bubble(o.icon, ['bg-[#ddf7ea] text-green', 'bg-[#ffebdc] text-[#e8590c]', 'bg-[#ece9ff] text-violet', 'bg-[#fff3cf] text-[#b07d00]'][i])}
                <span className="font-display text-[15px] leading-snug font-bold">{o.label[lang]}</span>
              </>
            )),
          )}
        </div>
      );
    case 'scenario':
      return (
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-3xl bg-navy p-4 text-white shadow-xl">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#ff9a62] to-[#ec4899]">
              <Icon name="bag" size={24} />
            </span>
            <div className="min-w-0">
              <div className="text-xs text-white/60">{UI.scenarioFrom[lang]}</div>
              <div className="font-semibold">{UI.scenarioText[lang]}</div>
            </div>
          </div>
          {opts.map((o, i) => choice(o, i, 'flex w-full items-center gap-3 rounded-2xl p-3 pr-10', <>{bubble(o.icon)}<span className="font-semibold">{o.label[lang]}</span></>))}
        </div>
      );
    case 'tiles':
      return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {opts.map((o, i) =>
            choice(o, i, `flex flex-col items-center justify-center gap-3 rounded-3xl p-4 text-center ${i === opts.length - 1 ? 'col-span-2 sm:col-span-1' : ''}`, (
              <>
                <span className="grid size-14 place-items-center rounded-full bg-gradient-to-br from-white to-paper text-navy shadow-[inset_0_-3px_6px_rgb(16_24_40/0.08),0_6px_14px_-8px_rgb(16_24_40/0.35)]">
                  <Icon name={o.icon} size={26} />
                </span>
                <span className="text-sm font-bold">{o.label[lang]}</span>
              </>
            )),
          )}
        </div>
      );
    case 'ladder':
      return (
        <div className="space-y-2.5">
          {opts.map((o, i) =>
            choice(o, i, 'flex w-full items-center gap-4 rounded-2xl p-4 pr-10', (
              <>
                <span className="flex h-8 items-end gap-1" aria-hidden>
                  {[0, 1, 2, 3].map((b) => (
                    <span key={b} className={`w-1.5 rounded-full ${b < 4 - i ? 'bg-green' : 'bg-line'}`} style={{ height: `${(b + 1) * 25}%` }} />
                  ))}
                </span>
                <span className="font-semibold">{o.label[lang]}</span>
              </>
            )),
          )}
        </div>
      );
    case 'split': {
      // How each choice would divide the money: saved / spent / future / others.
      const parts = [[80, 20, 0, 0], [10, 90, 0, 0], [50, 50, 0, 0], [10, 0, 90, 0], [0, 10, 0, 90]];
      const colors = ['#16A36A', '#F97316', '#8B7CFF', '#EC4899'];
      return (
        <div className="space-y-3">
          <div className="relative mx-auto grid size-28 place-items-center rounded-full font-display text-lg font-extrabold text-[#7a5a00] shadow-[0_14px_30px_-10px_rgb(224_161_0/0.7)]" style={{ background: 'radial-gradient(circle at 35% 30%, #fff3c4, #FFD166 55%, #e0a100)' }}>
            <span className="text-center leading-tight">1 000 000<br /><span className="text-xs font-bold">{UI.sum[lang]}</span></span>
          </div>
          {opts.map((o, i) =>
            choice(o, i, 'w-full rounded-2xl p-4 pr-10', (
              <>
                <span className="flex items-center gap-3 font-semibold">
                  <Icon name={o.icon} size={20} className="shrink-0 text-ink-2" />
                  {o.label[lang]}
                </span>
                <span className="mt-3 flex h-2 overflow-hidden rounded-full bg-line" aria-hidden>
                  {parts[i].map((w, k) => w > 0 && <span key={k} style={{ width: `${w}%`, background: colors[k] }} />)}
                </span>
              </>
            )),
          )}
        </div>
      );
    }
    case 'battery': {
      const tones = ['#16A36A', '#39D98A', '#F5B400', '#F97316'];
      return (
        <div className="grid grid-cols-2 gap-3">
          {opts.map((o, i) =>
            choice(o, i, 'flex min-h-32 flex-col items-start justify-between gap-3 rounded-3xl p-4', (
              <>
                <span style={{ color: tones[i] }}>
                  <Icon name={o.icon} size={44} strokeWidth={1.8} />
                </span>
                <span className="text-[15px] leading-snug font-bold">{o.label[lang]}</span>
              </>
            )),
          )}
        </div>
      );
    }
    case 'statements':
      return (
        <div className="space-y-2.5">
          {opts.map((o, i) =>
            choice(o, i, 'flex w-full items-start gap-3 rounded-2xl p-4 pr-10', (
              <>
                <span className="font-display text-3xl leading-none font-extrabold text-violet">“</span>
                <span className="font-semibold">{o.label[lang]}</span>
              </>
            )),
          )}
        </div>
      );
    case 'chat':
      return (
        <div className="space-y-2.5">
          <div className="flex items-end gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-violet text-white">
              <Icon name="users" size={18} />
            </span>
            <div className="max-w-[85%] rounded-3xl rounded-bl-md bg-white px-4 py-3 shadow-sm">
              <div className="text-xs font-semibold text-violet">{UI.chatFriend[lang]}</div>
              <div className="font-medium">{UI.chatText[lang]}</div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 pt-1">
            {opts.map((o, i) =>
              choice(o, i, 'flex max-w-[90%] items-center gap-2 rounded-3xl rounded-br-md px-4 py-3 pr-10', (
                <>
                  <Icon name={o.icon} size={18} className="shrink-0 text-ink-2" />
                  <span className="font-semibold">{o.label[lang]}</span>
                </>
              )),
            )}
          </div>
        </div>
      );
    case 'pills':
      return (
        <div className="grid grid-cols-2 gap-3">
          {opts.map((o, i) =>
            choice(o, i, 'flex min-h-24 flex-col items-center justify-center gap-2 rounded-[2rem] px-4 py-4 text-center', (
              <>
                <Icon name={o.icon} size={22} className="text-green" />
                <span className="text-sm font-bold">{o.label[lang]}</span>
              </>
            )),
          )}
        </div>
      );
  }
}
