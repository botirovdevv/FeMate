import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { MotionProvider, ScrollProgress, Spotlight } from '@/components/motion';
import { config } from '@/config';
import { inter, manrope, themeScript } from '@/fonts';
import { getDict, isLocale, LOCALES } from '@/i18n';
import '../../globals.css';

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#050505' },
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale).meta;
  return {
    metadataBase: new URL(config.siteUrl),
    title: t.title,
    description: t.description,
    icons: { icon: '/favicon.png', apple: '/icon.png' },
    alternates: { canonical: `/${locale}/`, languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}/`])) },
    openGraph: { title: t.title, description: t.description, url: `/${locale}/`, siteName: 'FeMate', images: ['/icon.png'], locale, type: 'website' },
    twitter: { card: 'summary', title: t.title, description: t.description, images: ['/icon.png'] },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} suppressHydrationWarning className={`${inter.variable} ${manrope.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <MotionProvider>
          <ScrollProgress />
          <Spotlight />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
