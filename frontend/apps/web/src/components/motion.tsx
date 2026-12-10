'use client';

import { animate, domAnimation, LazyMotion, m, MotionConfig, useInView, useScroll, useSpring } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

// LazyMotion + `m.*` keeps the animation bundle small; reducedMotion="user" turns transforms off for people who ask.
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

export function Reveal({ children, delay = 0, y = 32, className, as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' }) {
  const C = as === 'li' ? m.li : m.div;
  return (
    <C
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </C>
  );
}

/** Heading whose words rise in one after another when it scrolls into view. */
export function Words({ text, className, as: Tag = 'h2' }: { text: string; className?: string; as?: 'h2' | 'h3' }) {
  const words = text.split(' ');
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <m.span
            className="inline-block"
            initial={{ y: '110%' }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, margin: '0px 0px -60px 0px' }}
            transition={{ duration: 0.75, ease: EASE, delay: i * 0.06 }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </m.span>
        </span>
      ))}
    </Tag>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return <m.div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-lime" style={{ scaleX }} />;
}

/** Soft lime light that follows the cursor. Mouse and trackpad only; touch screens skip it. */
export function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.transform = `translate3d(${e.clientX - 300}px, ${e.clientY - 300}px, 0)`;
        el.style.opacity = '1';
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-0 h-[600px] w-[600px] rounded-full opacity-0 transition-opacity duration-700"
      style={{ background: 'radial-gradient(circle, rgb(198 244 50 / 0.10), transparent 60%)' }}
    />
  );
}

export function CountUp({ to, suffix = '', locale }: { to: number; suffix?: string; locale: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    const fmt = new Intl.NumberFormat(locale);
    const controls = animate(0, to, { duration: 1.6, ease: EASE, onUpdate: (v) => (el.textContent = fmt.format(Math.round(v)) + suffix) });
    return () => controls.stop();
  }, [inView, to, suffix, locale]);
  // Server HTML shows the final number, so it is right without JS and for crawlers.
  return (
    <span ref={ref}>
      {to}
      {suffix}
    </span>
  );
}
