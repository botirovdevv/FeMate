import { interpolate, useCurrentFrame } from 'remotion';
import { C, ease } from '../brand';
import { Line, Scene } from '../ui';

// Spending notes drifting up behind the question: the money that "just goes".
const NOTES = [
  { x: 180, y: 820, s: '−20 000 · taksi', d: 0 },
  { x: 1450, y: 900, s: '−45 000 · oziq-ovqat', d: 10 },
  { x: 380, y: 980, s: '−12 500 · kofe', d: 22 },
  { x: 1250, y: 760, s: '−89 000 · xarid', d: 32 },
  { x: 820, y: 1020, s: '−30 000 · obuna', d: 44 },
];

export function Question() {
  const f = useCurrentFrame();
  const swap = ease(f, 66, 18);
  return (
    <Scene>
      {NOTES.map((n) => (
        <div
          key={n.s}
          style={{
            position: 'absolute', left: n.x, top: n.y - interpolate(f, [n.d, n.d + 150], [0, 420]),
            fontSize: 30, color: C.secondary, fontWeight: 500,
            opacity: ease(f, n.d, 20) * 0.35 * (1 - swap * 0.6),
          }}
        >
          {n.s}
        </div>
      ))}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', textAlign: 'center', opacity: 1 - swap, transform: `translateY(${-swap * 40}px)` }}>
          <Line at={6} style={{ fontSize: 120, fontWeight: 700, letterSpacing: -4 }}>Pulingiz qayerga</Line>
          <Line at={14} style={{ fontSize: 120, fontWeight: 700, letterSpacing: -4 }}>ketyapti?</Line>
        </div>
        <div style={{ position: 'absolute', textAlign: 'center' }}>
          <Line at={74} style={{ fontSize: 140, fontWeight: 700, letterSpacing: -5 }}>
            <span style={{ color: C.lime }}>FeMate</span> biladi.
          </Line>
        </div>
      </div>
    </Scene>
  );
}
