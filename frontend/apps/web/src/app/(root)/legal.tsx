import type { ReactNode } from 'react';

// shortcut: /privacy and /support are English only (App Review reads them), add uz/ru if users ask.
export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <main lang="en" className="mx-auto max-w-2xl px-5 py-16 font-sans leading-relaxed [&_a]:underline [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6">
      <a href="/" className="text-sm">
        ← FeMate
      </a>
      <h1 className="mt-6 text-3xl font-bold">{title}</h1>
      {updated ? <p className="text-sm opacity-70">Last updated: {updated}</p> : null}
      {children}
    </main>
  );
}
