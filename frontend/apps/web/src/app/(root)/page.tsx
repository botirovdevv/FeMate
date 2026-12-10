import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'FeMate', robots: { index: false } };

// Uzbek by default; a language the visitor picked in the switcher (saved in localStorage) wins.
const pick = `try{var l=localStorage.getItem('locale');location.replace('/'+(['uz','ru','en'].indexOf(l)<0?'uz':l)+'/')}catch(e){location.replace('/uz/')}`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: pick }} />
      <noscript>
        <meta httpEquiv="refresh" content="0; url=/uz/" />
      </noscript>
      <p style={{ fontFamily: 'system-ui', padding: 24 }}>
        <a href="/uz/">O‘zbek</a> · <a href="/ru/">Русский</a> · <a href="/en/">English</a>
      </p>
    </>
  );
}
