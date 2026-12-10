import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { C, ease } from '../brand';
import { Line, Scene } from '../ui';

const icon = (d: ReactNode) => (
  <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);

const ITEMS = [
  { title: 'Telegram bot', tag: '@femate_uz_bot', text: 'Bank SMS’ini yuboring — xarajat o‘zi yoziladi. Kunlik hisobotlar.', icon: icon(<path d="M21 4 3 11l6 2 2 6 3-4 5 4 2-15ZM9 13l12-9" />) },
  { title: 'Oila byudjeti', tag: 'Umumiy hisob', text: 'Bitta byudjet, har kimga o‘z limiti va ruxsat so‘rovlari.', icon: icon(<><circle cx={9} cy={8} r={3.5} /><circle cx={17} cy={9} r={2.5} /><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15 14.5c3 0 5 2 5 5" /></>) },
  { title: 'Virtual karta', tag: 'Karta bilan to‘lov', text: 'Har bir to‘lov ilovada ko‘rinadi va byudjetga o‘zi tushadi.', icon: icon(<><rect x={2.5} y={5} width={19} height={14} rx={3} /><path d="M2.5 10h19M6.5 15h4" /></>) },
];

export function Ecosystem() {
  const f = useCurrentFrame();
  return (
    <Scene>
      <div style={{ position: 'absolute', top: 170, width: '100%', textAlign: 'center' }}>
        <div style={{ color: C.lime, fontSize: 26, fontWeight: 600, letterSpacing: 3, marginBottom: 24, opacity: ease(f, 4, 16) }}>EKOTIZIM</div>
        <Line at={8} style={{ fontSize: 84, fontWeight: 700, letterSpacing: -3 }}>Pulingiz qayerda bo‘lsa,</Line>
        <Line at={16} style={{ fontSize: 84, fontWeight: 700, letterSpacing: -3 }}>FeMate o‘sha yerda.</Line>
      </div>
      <div style={{ position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 36 }}>
        {ITEMS.map((it, i) => {
          const p = ease(f, 30 + i * 9, 24);
          return (
            <div key={it.title} style={{ width: 470, background: C.card, border: `1px solid ${C.separator}`, borderRadius: 32, padding: 36, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
              <div style={{ width: 80, height: 80, borderRadius: 24, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{it.icon}</div>
              <div style={{ fontSize: 38, fontWeight: 700, letterSpacing: -1, marginTop: 28 }}>{it.title}</div>
              <div style={{ fontSize: 22, color: C.lime, marginTop: 6 }}>{it.tag}</div>
              <div style={{ fontSize: 24, color: C.secondary, marginTop: 16, lineHeight: 1.4 }}>{it.text}</div>
            </div>
          );
        })}
      </div>
    </Scene>
  );
}
