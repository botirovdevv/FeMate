import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { inter, manrope } from '@/fonts';
import { SITE } from '@/i18n';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: 'FeMate — Discover Your Money Personality',
  description: 'Answer 10 quick questions and discover your money personality. Free, no sign-up.',
  icons: { icon: '/favicon.png', apple: '/icon.png' },
  openGraph: { title: 'FeMate — Discover Your Money Personality', description: '10 questions · 2 minutes · Personalized results', url: SITE },
};
export const viewport: Viewport = { themeColor: '#101828', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uz" className={`${inter.variable} ${manrope.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
