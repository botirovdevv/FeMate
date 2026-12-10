'use client';

import { AnimatePresence, m } from 'motion/react';
import { useEffect, useState } from 'react';
import { config } from '@/config';
import { LOCALE_LABEL, LOCALES, type Dict, type Locale } from '@/i18n';
import { Icon } from './icons';
import { Logo } from './Logo';

export function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch {}
}

export function ThemeButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      className="relative grid h-10 w-10 cursor-pointer place-items-center overflow-hidden rounded-full border border-line transition-colors hover:bg-card"
    >
      {/* Both icons are rendered; CSS picks one, so there is no flash before hydration. */}
      <Icon name="moon" size={18} className="absolute transition-all duration-500 dark:translate-y-6 dark:rotate-90 dark:opacity-0" />
      <Icon name="sun" size={18} className="absolute -translate-y-6 -rotate-90 opacity-0 transition-all duration-500 dark:translate-y-0 dark:rotate-0 dark:opacity-100" />
    </button>
  );
}

export function LangSwitch({ locale, label }: { locale: Locale; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full border border-line p-1 text-xs font-semibold">
      {LOCALES.map((l) => (
        <a
          key={l}
          href={`/${l}/`}
          hrefLang={l}
          lang={l}
          title={LOCALE_LABEL[l]}
          aria-current={l === locale ? 'true' : undefined}
          onClick={() => {
            try {
              localStorage.setItem('locale', l);
            } catch {}
          }}
          className={`rounded-full px-2.5 py-1.5 uppercase transition-colors ${l === locale ? 'bg-fg text-bg' : 'text-muted hover:text-fg'}`}
        >
          {l}
        </a>
      ))}
    </div>
  );
}

export function Nav({ t, locale }: { t: Dict['nav']; locale: Locale }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const links = [
    ['#features', t.features],
    ['#security', t.security],
    ['#card', t.card],
    ['#faq', t.faq],
  ] as const;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <nav
        className={`mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full px-3 py-2 transition-all duration-500 ${
          scrolled || open ? 'border border-line bg-bg/75 shadow-lg shadow-black/5 backdrop-blur-xl' : 'border border-transparent'
        }`}
      >
        <a href={`/${locale}/`} className="flex items-center gap-2 pl-1 font-display text-lg font-extrabold tracking-tight">
          <Logo size={34} animated /> FeMate
        </a>
        <ul className="hidden items-center gap-1 text-sm md:flex">
          {links.map(([href, label]) => (
            <li key={href}>
              <a href={href} className="rounded-full px-4 py-2 text-muted transition-colors hover:bg-card hover:text-fg">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <div className="hidden lg:block">
            <LangSwitch locale={locale} label={t.language} />
          </div>
          <ThemeButton label={t.theme} />
          <a
            href={config.apk.href}
            download={config.apk.file}
            className="hidden h-10 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-black transition-transform hover:scale-[1.03] active:scale-95 sm:inline-flex"
          >
            <Icon name="download" size={16} /> {t.download}
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={t.menu}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-line md:hidden"
          >
            <Icon name={open ? 'x' : 'menu'} size={18} />
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-2 max-w-6xl rounded-3xl border border-line bg-bg/95 p-4 shadow-xl backdrop-blur-xl md:hidden"
          >
            <ul className="grid gap-1">
              {links.map(([href, label], i) => (
                <m.li key={href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <a href={href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-lg font-medium hover:bg-card">
                    {label}
                  </a>
                </m.li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-4">
              <LangSwitch locale={locale} label={t.language} />
              <a href={config.apk.href} download={config.apk.file} className="inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-black">
                <Icon name="download" size={16} /> APK
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
