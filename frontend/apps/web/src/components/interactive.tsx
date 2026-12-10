'use client';

import { AnimatePresence, m, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Icon } from './icons';
import { Logo } from './Logo';

/** Phone frame with a screen recording. Loads and plays only while on screen; pauses when scrolled away. */
export function PhoneVideo({ src, poster, label, eager = false, className = '' }: { src: string; poster: string; label: string; eager?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // poster only
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <div className={`relative aspect-[440/956] rounded-[2.6rem] border border-white/10 bg-black p-[6px] shadow-[0_40px_120px_-30px_rgb(0_0_0/0.6)] ring-1 ring-black/5 ${className}`}>
      <div className="absolute top-3 left-1/2 z-10 h-[18px] w-[30%] -translate-x-1/2 rounded-full bg-black" aria-hidden />
      <video
        ref={ref}
        className="h-full w-full rounded-[2.2rem] object-cover"
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload={eager ? 'metadata' : 'none'}
        aria-label={label}
      />
    </div>
  );
}

/** Policy Guard checks light up one by one as the list scrolls in. */
export function GuardSteps({ steps, approved }: { steps: string[]; approved: string }) {
  return (
    <m.ol
      initial="hide"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -120px 0px' }}
      variants={{ hide: {}, show: { transition: { staggerChildren: 0.12 } } }}
      className="space-y-2">
      {steps.map((s, i) => (
        <m.li
          key={i}
          variants={{ hide: { opacity: 0.35, x: -8 }, show: { opacity: 1, x: 0 } }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-3 rounded-2xl border border-line bg-bg/60 px-4 py-3 text-sm"
        >
          <span className="w-5 font-mono text-xs text-muted tabular-nums">{i + 1}</span>
          <span className="flex-1">{s}</span>
          <m.span
            variants={{ hide: { scale: 0, rotate: -45 }, show: { scale: 1, rotate: 0 } }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            className="grid h-6 w-6 place-items-center rounded-full bg-lime text-black"
          >
            <Icon name="check" size={14} strokeWidth={2.6} />
          </m.span>
        </m.li>
      ))}
      <m.li
        variants={{ hide: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
        className="flex items-center justify-center gap-2 rounded-2xl bg-lime px-4 py-3 text-sm font-semibold text-black"
      >
        <Icon name="shield" size={18} /> {approved}
      </m.li>
    </m.ol>
  );
}

export function KillSwitch({ t }: { t: { killTitle: string; killText: string; killOn: string; killOff: string; killTry: string; killBlocked: string } }) {
  const [stopped, setStopped] = useState(false);
  return (
    <div className={`relative overflow-hidden rounded-3xl border p-6 transition-colors duration-500 ${stopped ? 'border-red-500/40 bg-red-500/[0.06]' : 'border-line bg-card'}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-bold">{t.killTitle}</h3>
          <p className="mt-2 max-w-sm text-sm text-muted">{t.killText}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={stopped}
          aria-label={t.killTitle}
          onClick={() => setStopped((s) => !s)}
          className={`relative h-9 w-16 shrink-0 cursor-pointer rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${stopped ? 'bg-red-500' : 'bg-lime'}`}
        >
          <m.span
            animate={{ x: stopped ? 28 : 0 }}
            transition={{ type: 'spring', stiffness: 600, damping: 30 }}
            className="absolute top-1 left-1 grid h-7 w-7 place-items-center rounded-full bg-black text-white"
          >
            <Icon name="power" size={14} />
          </m.span>
        </button>
      </div>
      <div className="mt-6 flex min-h-8 flex-wrap items-center gap-2 text-sm">
        <span className={`inline-flex items-center gap-2 font-medium ${stopped ? 'text-red-500' : 'text-accent'}`}>
          <span className={`h-2 w-2 rounded-full ${stopped ? 'bg-red-500' : 'animate-pulse bg-lime'}`} />
          {stopped ? t.killOff : t.killOn}
        </span>
        <AnimatePresence mode="popLayout">
          {stopped ? (
            <m.code
              key="code"
              initial={{ opacity: 0, scale: 0.8, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="rounded-lg bg-red-500/10 px-2 py-1 font-mono text-xs text-red-500"
            >
              KILL_SWITCH_ACTIVE · {t.killBlocked}
            </m.code>
          ) : (
            <m.span key="try" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-muted">
              ← {t.killTry}
            </m.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Card that tilts toward the pointer with a moving sheen. */
export function TiltCard({ holder, virtual }: { holder: string; virtual: string }) {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 180, damping: 18 };
  const rotateX = useSpring(useTransform(py, [0, 1], [14, -14]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-18, 18]), spring);
  const sheenX = useTransform(px, [0, 1], ['0%', '100%']);
  const sheen = useMotionTemplate`radial-gradient(circle at ${sheenX} 30%, rgb(255 255 255 / 0.55), transparent 45%)`;

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const leave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className="[perspective:1200px]" onPointerMove={move} onPointerLeave={leave}>
      <m.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        initial={{ opacity: 0, rotateZ: -8, y: 40 }}
        whileInView={{ opacity: 1, rotateZ: -4, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto aspect-[1.586] w-full max-w-md overflow-hidden rounded-[1.75rem] bg-lime p-7 text-black shadow-[0_50px_100px_-30px_rgb(198_244_50/0.55)]"
      >
        <m.div aria-hidden className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ background: sheen }} />
        <div aria-hidden className="pointer-events-none absolute -right-16 -bottom-24 h-72 w-72 rounded-full border-[28px] border-black/[0.07]" />
        <div className="relative flex h-full flex-col justify-between" style={{ transform: 'translateZ(40px)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display text-lg font-extrabold">
              <Logo size={28} className="[&>rect:first-child]:fill-black [&_g]:fill-lime" /> FeMate
            </div>
            <span className="rounded-full bg-black/10 px-3 py-1 text-xs font-semibold tracking-wide uppercase">{virtual}</span>
          </div>
          <div className="h-9 w-12 rounded-md bg-gradient-to-br from-black/25 to-black/5" aria-hidden />
          <div>
            <div className="font-mono text-xl tracking-[0.2em]">•••• •••• •••• 4821</div>
            <div className="mt-2 flex justify-between text-sm font-semibold">
              <span>{holder}</span>
              <span>12/29</span>
            </div>
          </div>
        </div>
      </m.div>
    </div>
  );
}

/** Small glass chip floating near the phone. */
export function FloatChip({ children, className = '', delay = '0s' }: { children: ReactNode; className?: string; delay?: string }) {
  return (
    <div className={`bob absolute z-20 rounded-2xl border border-line bg-bg/95 px-4 py-3 shadow-xl ${className}`} style={{ ['--d' as string]: delay }}>
      {children}
    </div>
  );
}

/** Progress bar that fills to `pct` when it scrolls into view. */
export function GrowBar({ pct, className = 'bg-lime' }: { pct: number; className?: string }) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-line">
      <m.div
        className={`h-full origin-left rounded-full ${className}`}
        style={{ width: `${pct}%` }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      />
    </div>
  );
}

/** Line that draws itself left to right (the "how it works" track). */
export function DrawLine({ className = '' }: { className?: string }) {
  return (
    <m.div
      aria-hidden
      className={`origin-left bg-gradient-to-r from-lime via-lime/60 to-transparent ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}
