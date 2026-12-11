import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { Icon, type IconName } from '@/components/icons';
import { DrawLine, FloatChip, GrowBar, GuardSteps, KillSwitch, PhoneVideo, TiltCard } from '@/components/interactive';
import { Logo } from '@/components/Logo';
import { CountUp, Reveal, Words } from '@/components/motion';
import { LangSwitch, Nav, ThemeButton } from '@/components/Nav';
import { config } from '@/config';
import { getDict, type Dict, type Locale } from '@/i18n';

// Real inputs the app's parser handles (packages/shared parseUzbekNumber / parseEnglishNumber).
const INPUTS = [
  ['taxi 20k', '20 000'],
  ['non 8 ming', '8 000'],
  ['groceries forty five thousand', '45 000'],
  ['kofe 18 000', '18 000'],
  ['dorixona 62 ming', '62 000'],
  ['lunch 35k', '35 000'],
  ['benzin ikki yuz ming', '200 000'],
  ['internet 99 000', '99 000'],
  ['kino 60k', '60 000'],
  ['metro 1 700', '1 700'],
  ['gym one hundred fifty thousand', '150 000'],
  ['gullar 120 ming', '120 000'],
] as const;

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getDict(locale);
  return (
    <>
      <Nav t={t.nav} locale={locale} />
      <main className="relative z-10 overflow-x-clip">
        <Hero t={t} />
        <Stats t={t} locale={locale} />
        <Features t={t} />
        <Inputs t={t} />
        <Security t={t} />
        <Card t={t} />
        <How t={t} />
        <Faq t={t} />
        <Cta t={t} />
      </main>
      <Footer t={t} locale={locale} />
    </>
  );
}

/* ------------------------------------------------------------------ shared bits */

function Section({ id, children, className = '' }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto max-w-6xl px-5 py-24 sm:py-32 ${className}`}>
      {children}
    </section>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold tracking-wide text-muted uppercase">
      <span className="h-1.5 w-1.5 rounded-full bg-lime" /> {children}
    </span>
  );
}

function Heading({ eyebrow, title, subtitle, center = false }: { eyebrow: string; title: string; subtitle?: string; center?: boolean }) {
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <Reveal y={12}>
        <Eyebrow>{eyebrow}</Eyebrow>
      </Reveal>
      <Words text={title} className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl" />
      {subtitle && (
        <Reveal delay={0.15}>
          <p className="mt-5 text-lg text-pretty text-muted">{subtitle}</p>
        </Reveal>
      )}
    </div>
  );
}

function ApkButton({ label, meta, dark = false }: { label: string; meta: string; dark?: boolean }) {
  return (
    <a
      href={config.apk.href}
      download={config.apk.file}
      className={`shine group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full pr-6 pl-5 font-semibold transition-transform duration-300 hover:scale-[1.03] active:scale-95 ${
        dark ? 'bg-black text-white' : 'bg-lime text-black shadow-[0_12px_40px_-12px_rgb(198_244_50/0.8)]'
      }`}
    >
      <Icon name="android" size={22} />
      <span className="flex flex-col items-start leading-tight">
        <span>{label}</span>
        <span className="text-[11px] font-medium opacity-60">{meta}</span>
      </span>
      <Icon name="download" size={18} className="ml-1 transition-transform duration-300 group-hover:translate-y-0.5" />
    </a>
  );
}

function IosButton({ label, soon, dark = false }: { label: string; soon: string; dark?: boolean }) {
  const cls = `inline-flex h-14 items-center gap-3 rounded-full border px-5 font-semibold transition-colors ${dark ? 'border-black/20' : 'border-line'}`;
  const body = (
    <>
      <Icon name="apple" size={22} />
      <span className="flex flex-col items-start leading-tight">
        <span>{label}</span>
        {!config.appStore && <span className="text-[11px] font-medium opacity-60">{soon}</span>}
      </span>
    </>
  );
  return config.appStore ? (
    <a href={config.appStore} className={`${cls} hover:bg-card`} target="_blank" rel="noopener">
      {body}
    </a>
  ) : (
    <span aria-disabled="true" className={`${cls} cursor-default opacity-70`}>
      {body}
    </span>
  );
}

const apkMeta = (t: Dict) => `v${config.apk.version} · ${config.apk.sizeMb} MB · ${t.hero.meta}`;

/* ------------------------------------------------------------------ hero */

function Hero({ t }: { t: Dict }) {
  preload('/media/home.jpg', { as: 'image', fetchPriority: 'high' }); // the poster is the LCP image
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden pt-28 pb-20 sm:pt-36">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0" />
        <div className="aurora-a absolute top-[-10%] left-[10%] h-[520px] w-[520px] glow" style={{ ['--a' as string]: 0.55 }} />
        <div className="aurora-b absolute top-[30%] right-[-5%] h-[460px] w-[460px] glow" style={{ ['--a' as string]: 0.45 }} />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="text-center lg:text-left">
          <a href="#features" className="rise group inline-flex items-center gap-2 rounded-full border border-line bg-bg/70 p-1 pr-4 text-sm backdrop-blur" style={{ ['--i' as string]: 0 }}>
            <span className="rounded-full bg-lime px-2.5 py-0.5 text-xs font-bold text-black">{t.hero.badge}</span>
            <span className="text-muted transition-colors group-hover:text-fg">{t.hero.badgeText}</span>
            <Icon name="arrow" size={14} className="text-muted transition-transform group-hover:translate-x-0.5" />
          </a>
          <h1 className="mt-7 font-display text-[2.9rem] leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl lg:text-7xl">
            <span className="slide block" style={{ ['--i' as string]: 1 }}>
              {t.hero.title[0]}
            </span>
            <span className="slide relative mt-1 inline-block" style={{ ['--i' as string]: 2 }}>
              <span aria-hidden className="absolute inset-x-[-0.1em] bottom-[0.08em] -z-10 h-[0.38em] rounded-md bg-lime dark:hidden" />
              <span className="dark:text-lime">{t.hero.title[1]}</span>
            </span>
          </h1>
          <p className="rise mx-auto mt-7 max-w-xl text-lg text-pretty text-muted sm:text-xl lg:mx-0" style={{ ['--i' as string]: 3 }}>
            {t.hero.subtitle}
          </p>
          <div className="rise mt-10 flex flex-wrap items-center justify-center gap-3 lg:justify-start" style={{ ['--i' as string]: 4 }}>
            <ApkButton label={t.hero.apk} meta={apkMeta(t)} />
            <IosButton label={t.hero.ios} soon={t.hero.soon} />
          </div>
        </div>

        <div className="rise relative mx-auto w-[260px] sm:w-[300px]" style={{ ['--i' as string]: 3 }}>
          <div aria-hidden className="absolute inset-[-15%] -z-10 glow" style={{ ['--a' as string]: 0.45 }} />
          <PhoneVideo src="/media/home.mp4" poster="/media/home.jpg" label="FeMate" eager />
          <FloatChip className="top-[16%] -left-[16%] sm:-left-[45%]" delay="0s">
            <div className="text-[11px] text-muted">{t.hero.floatLimit}</div>
            <div className="font-display text-lg font-extrabold tabular-nums">21 548 UZS</div>
          </FloatChip>
          <FloatChip className="top-[52%] -right-[14%] sm:-right-[40%]" delay="1.5s">
            <div className="text-[11px] text-muted">{t.hero.floatSaved}</div>
            <div className="font-display text-lg font-extrabold text-accent tabular-nums">+240 000</div>
          </FloatChip>
          <FloatChip className="bottom-[8%] -left-[10%] sm:-left-[24%] flex items-center gap-2" delay="3s">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-lime text-black">
              <Icon name="shield" size={15} />
            </span>
            <span className="text-xs font-semibold">
              {t.hero.floatGuard} <span className="text-muted">9/9</span>
            </span>
          </FloatChip>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ stats */

function Stats({ t, locale }: { t: Dict; locale: Locale }) {
  return (
    <div className="mx-auto max-w-6xl px-5">
      <div className="grid grid-cols-2 overflow-hidden rounded-3xl border border-line md:grid-cols-4">
        {t.stats.map((s, i) => (
          <Reveal key={i} delay={i * 0.08} y={16} className="border-line p-6 sm:p-8 [&:not(:last-child)]:border-r max-md:[&:nth-child(2)]:border-r-0 max-md:[&:nth-child(-n+2)]:border-b">
            <div className="font-display text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">
              <CountUp to={s.value} suffix={s.suffix} locale={locale} />
            </div>
            <p className="mt-2 text-sm text-muted">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ features (bento) */

function Bento({ icon, title, text, children, className = '', delay = 0 }: { icon: IconName; title: string; text: string; children?: ReactNode; className?: string; delay?: number }) {
  return (
    <Reveal delay={delay} className={`group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-card p-7 transition-colors duration-500 hover:border-lime/50 ${className}`}>
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime text-black transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
        <Icon name={icon} size={20} />
      </span>
      <h3 className="mt-5 font-display text-xl font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
      {children}
    </Reveal>
  );
}

function PeekPhone({ src, label }: { src: string; label: string }) {
  return (
    <div className="relative mt-8 -mb-40 flex justify-center">
      <PhoneVideo src={`/media/${src}.mp4`} poster={`/media/${src}.jpg`} label={label} className="w-[220px] transition-transform duration-700 ease-out group-hover:-translate-y-6" />
    </div>
  );
}

function Features({ t }: { t: Dict }) {
  const f = t.features;
  return (
    <Section id="features">
      <Heading eyebrow={f.eyebrow} title={f.title} subtitle={f.subtitle} />
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        <Bento icon="spark" title={f.assistant.title} text={f.assistant.text} className="md:row-span-2">
          <PeekPhone src="assistant" label={f.assistant.title} />
        </Bento>
        <Bento icon="gauge" title={f.limit.title} text={f.limit.text} delay={0.08}>
          <div className="mt-6 rounded-2xl border border-line bg-bg p-4">
            <div className="mb-3 flex items-baseline justify-between text-sm">
              <span className="font-semibold">72 000</span>
              <span className="text-muted">/ 93 548 UZS</span>
            </div>
            <GrowBar pct={77} />
          </div>
        </Bento>
        <Bento icon="mic" title={f.add.title} text={f.add.text} className="md:row-span-2" delay={0.16}>
          <PeekPhone src="add" label={f.add.title} />
        </Bento>
        <Bento icon="sms" title={f.sms.title} text={f.sms.text} delay={0.12}>
          <div className="mt-6 space-y-2 text-xs">
            <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-md bg-bg px-3 py-2 font-mono text-muted">Karta *4821: -45 000 UZS, KORZINKA</div>
            <div className="ml-auto flex w-fit gap-1.5">
              {['−45 000', 'Korzinka', '•••• 4821'].map((c) => (
                <span key={c} className="rounded-full bg-lime px-2.5 py-1 font-semibold text-black">
                  {c}
                </span>
              ))}
            </div>
          </div>
        </Bento>
        <Bento icon="send" title={f.telegram.title} text={f.telegram.text} delay={0.08}>
          <div className="mt-6 rounded-2xl border border-line bg-bg p-3 text-xs">
            <div className="text-muted">Card → Savings · 21 548 UZS</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <span className="rounded-lg bg-lime py-1.5 text-center font-semibold text-black">✅</span>
              <span className="rounded-lg border border-line py-1.5 text-center">❌</span>
            </div>
          </div>
        </Bento>
        <Bento icon="users" title={f.family.title} text={f.family.text} className="md:col-span-2" delay={0.16}>
          <div className="mt-6 flex items-center gap-4">
            <div className="flex -space-x-3">
              {['A', 'D', 'S', 'M'].map((n, i) => (
                <span key={n} className={`grid h-10 w-10 place-items-center rounded-full border-2 border-card text-sm font-bold ${i === 0 ? 'bg-lime text-black' : 'bg-fg text-bg'}`}>
                  {n}
                </span>
              ))}
            </div>
            <div className="flex-1">
              <div className="mb-2 flex justify-between text-xs text-muted">
                <span>2 587 243</span>
                <span>3 000 000 UZS</span>
              </div>
              <GrowBar pct={86} className="bg-fg" />
            </div>
          </div>
        </Bento>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ inputs marquee */

function Chip({ text, amount }: { text: string; amount: string }) {
  return (
    <span className="flex shrink-0 items-center gap-3 rounded-full border border-line bg-card py-2 pr-2 pl-5 text-sm">
      <span className="font-mono">{text}</span>
      <Icon name="arrow" size={14} className="text-muted" />
      <span className="rounded-full bg-lime px-3 py-1 font-semibold text-black tabular-nums">−{amount}</span>
    </span>
  );
}

function Inputs({ t }: { t: Dict }) {
  const half = INPUTS.length / 2;
  const rows = [INPUTS.slice(0, half), INPUTS.slice(half)];
  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-5">
        <Heading eyebrow={t.inputs.eyebrow} title={t.inputs.title} subtitle={t.inputs.subtitle} center />
      </div>
      <div className="marquee-wrap fade-x mt-12 space-y-4 overflow-hidden" aria-hidden>
        {rows.map((row, r) => (
          <div key={r} className={`marquee flex w-max gap-4 ${r ? 'reverse' : ''}`} style={{ ['--dur' as string]: `${45 + r * 10}s` }}>
            {[...row, ...row, ...row, ...row].map(([text, amount], i) => (
              <Chip key={i} text={text} amount={amount} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ security (always dark, like the app hero) */

function Security({ t }: { t: Dict }) {
  const s = t.security;
  return (
    <div id="security" className="dark mx-3 scroll-mt-20 rounded-[2.5rem] border border-line bg-bg-2 text-fg sm:mx-5">
      <div className="relative isolate overflow-hidden rounded-[2.5rem]">
        <div aria-hidden className="absolute top-0 left-1/2 -z-10 h-[400px] w-[800px] -translate-x-1/2 glow" style={{ ['--a' as string]: 0.18 }} />
        <Section>
          <Heading eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle} center />

          <Reveal className="mt-16">
            <h3 className="mb-5 text-center text-sm font-semibold tracking-wide text-muted uppercase">{s.levelsTitle}</h3>
          </Reveal>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {s.levels.map((l, i) => (
              <Reveal key={l.code} delay={i * 0.08} className="group relative overflow-hidden rounded-3xl border border-line bg-card p-6 transition-colors duration-500 hover:border-lime/60">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm text-lime">{l.code}</span>
                  <span className="flex gap-1">
                    {[0, 1, 2, 3].map((d) => (
                      <span key={d} className={`h-1.5 w-4 rounded-full ${d <= i ? 'bg-lime' : 'bg-line'}`} />
                    ))}
                  </span>
                </div>
                <div className="mt-6 font-display text-xl font-bold">{l.name}</div>
                <p className="mt-2 text-sm text-muted">{l.text}</p>
              </Reveal>
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Reveal className="rounded-3xl border border-line bg-card p-6">
              <h3 className="mb-5 font-display text-xl font-bold">{s.guardTitle}</h3>
              <GuardSteps steps={s.steps} approved={s.approved} />
            </Reveal>
            <div className="flex flex-col gap-6">
              <Reveal delay={0.1}>
                <KillSwitch t={s} />
              </Reveal>
              <Reveal delay={0.2} className="relative flex-1 overflow-hidden rounded-3xl border border-line bg-card p-6">
                <div className="font-mono text-xs leading-relaxed text-muted">
                  <div>
                    <span className="text-lime">→</span> move_to_savings(<span className="text-fg">500 000</span>)
                  </div>
                  <div className="mt-1">
                    <span className="text-red-400">✕</span> PER_ACTION_LIMIT <span className="opacity-60">· 500 000 &gt; 100 000</span>
                  </div>
                  <div className="mt-4">
                    <span className="text-lime">→</span> move_to_savings(<span className="text-fg">21 548</span>)
                  </div>
                  <div className="mt-1">
                    <span className="text-lime">✓</span> pending · <span className="opacity-60">15:00</span>
                  </div>
                </div>
                <div aria-hidden className="absolute -right-6 -bottom-6 text-lime/10">
                  <Icon name="shield" size={140} strokeWidth={1} />
                </div>
              </Reveal>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ card */

function Card({ t }: { t: Dict }) {
  const c = t.card;
  return (
    <Section id="card" className="scroll-mt-20">
      <div className="grid items-center gap-16 lg:grid-cols-2">
        <div className="relative order-2 lg:order-1">
          <div aria-hidden className="absolute inset-0 -z-10 glow" style={{ ['--a' as string]: 0.4 }} />
          <TiltCard holder={c.holder} virtual={c.virtual} />
        </div>
        <div className="order-1 lg:order-2">
          <Heading eyebrow={c.eyebrow} title={c.title} subtitle={c.text} />
          <ul className="mt-8 space-y-3">
            {c.bullets.map((b, i) => (
              <Reveal as="li" key={b} delay={0.1 + i * 0.08} className="flex items-center gap-3 font-medium">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-lime text-black">
                    <Icon name="check" size={15} strokeWidth={2.6} />
                  </span>
                  {b}
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ how it works */

function How({ t }: { t: Dict }) {
  return (
    <Section className="pt-0 sm:pt-8">
      <Heading eyebrow={t.how.eyebrow} title={t.how.title} center />
      <div className="relative mt-16 grid gap-10 md:grid-cols-3">
        <DrawLine className="absolute top-7 right-[16%] left-[16%] hidden h-px md:block" />
        {t.how.steps.map((s, i) => (
          <Reveal key={i} delay={0.2 + i * 0.15} className="relative text-center">
            <div className="relative mx-auto grid h-14 w-14 place-items-center rounded-full border border-line bg-bg font-display text-xl font-extrabold">
              <span className="absolute inset-1 rounded-full bg-lime" />
              <span className="relative text-black">{i + 1}</span>
            </div>
            <h3 className="mt-6 font-display text-xl font-bold">{s.title}</h3>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted">{s.text}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ faq */

function Faq({ t }: { t: Dict }) {
  return (
    <Section id="faq" className="scroll-mt-20">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Heading eyebrow={t.faq.eyebrow} title={t.faq.title} />
          <Reveal delay={0.2}>
            <a href={config.telegram} target="_blank" rel="noopener" className="mt-8 inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-semibold transition-colors hover:bg-card">
              <Icon name="send" size={16} /> @femate_uz_bot
            </a>
          </Reveal>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {t.faq.items.map((item, i) => (
            <Reveal key={i} delay={i * 0.05} y={16}>
              <details className="group py-2" name="faq">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-left text-lg font-semibold">
                  {item.q}
                  <span className="plus grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line transition-colors group-open:border-lime group-open:bg-lime group-open:text-black">
                    <Icon name="plus" size={16} />
                  </span>
                </summary>
                <p className="pr-14 pb-5 leading-relaxed text-muted">{item.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ download */

function Cta({ t }: { t: Dict }) {
  const c = t.cta;
  return (
    <section id="download" className="scroll-mt-20 px-3 pb-24 sm:px-5">
      <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-lime text-black">
        <div aria-hidden className="absolute -top-40 -right-40 h-[480px] w-[480px] rounded-full border-[60px] border-black/[0.05]" />
        <div aria-hidden className="absolute -bottom-56 left-1/3 h-[420px] w-[420px] rounded-full border-[50px] border-black/[0.04]" />
        <div className="relative grid items-center gap-10 p-8 sm:p-14 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-black/10 px-3 py-1 text-xs font-bold tracking-wide uppercase">
              <Icon name="download" size={13} /> {c.eyebrow}
            </span>
            <h2 className="mt-5 font-display text-4xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl">{c.title}</h2>
            <p className="mt-4 text-lg text-black/70">{c.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ApkButton label={t.hero.apk} meta={apkMeta(t)} dark />
              <IosButton label={t.hero.ios} soon={t.hero.soon} dark />
            </div>
            <ol className="mt-10 grid gap-3 sm:grid-cols-3">
              {c.install.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm font-medium">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-black text-xs font-bold text-lime">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="mt-8 inline-flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-black/[0.07] px-4 py-3 font-mono text-sm">
              <span className="font-sans font-semibold">{c.demo}:</span>
              <span>{config.demo.email}</span>
              <span className="opacity-60">/ {config.demo.password}</span>
            </div>
          </div>
          <div className="relative hidden justify-center lg:flex">
            <PhoneVideo src="/media/assistant.mp4" poster="/media/assistant.jpg" label={t.features.assistant.title} className="w-[250px] rotate-[6deg] border-black/20" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ footer */

function Footer({ t, locale }: { t: Dict; locale: Locale }) {
  return (
    <footer className="relative z-10 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2 font-display text-xl font-extrabold">
            <Logo size={36} /> FeMate
          </div>
          <p className="mt-4 max-w-xs text-sm text-muted">{t.footer.tagline}</p>
        </div>
        <FooterCol
          title={t.footer.product}
          links={[
            ['#features', t.nav.features],
            ['#security', t.nav.security],
            ['#card', t.nav.card],
            ['#faq', t.nav.faq],
          ]}
        />
        <FooterCol
          title={t.footer.links}
          links={[
            [config.apk.href, `APK · v${config.apk.version}`],
            [config.telegram, 'Telegram bot'],
            [config.github, 'GitHub'],
            ['/privacy/', t.footer.privacy],
            ['/support/', t.footer.support],
          ]}
        />
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-6 text-sm text-muted">
        <span>
          © 2026 FeMate · {t.footer.made}
        </span>
        <div className="flex items-center gap-2">
          <LangSwitch locale={locale} label={t.nav.language} />
          <ThemeButton label={t.nav.theme} />
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-4 space-y-3 text-sm text-muted">
        {links.map(([href, label]) => (
          <li key={href}>
            <a
              href={href}
              {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}
              {...(href.endsWith('.apk') ? { download: config.apk.file } : {})}
              className="transition-colors hover:text-fg"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
