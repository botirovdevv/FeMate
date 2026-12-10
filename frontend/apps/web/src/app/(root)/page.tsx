import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'FeMate', robots: { index: false } };

// Static export has no server redirect: pick the saved or browser language in the client, Uzbek otherwise.
const pick = `try{var l=localStorage.getItem('locale');if(!l){var n=(navigator.languages||[navigator.language]).join(',').toLowerCase();l=/(^|,)ru/.test(n)?'ru':/(^|,)uz/.test(n)?'uz':/(^|,)en/.test(n)?'en':'uz'}if(['uz','ru','en'].indexOf(l)<0)l='uz';location.replace('/'+l+'/')}catch(e){location.replace('/uz/')}`;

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
