import { interpolate, useCurrentFrame } from 'remotion';
import { C, ease } from '../brand';
import { Line, Scene } from '../ui';

// Policy Guard's 9 checks in order (docs/security.md §3); the first failure decides the outcome.
const STEPS = [
  'Kill switch o‘chiq',
  'Ruxsat darajasi yetarli',
  'Ruxsat doirasi berilgan',
  'Argumentlar sxemaga mos',
  'Faqat Karta → Jamg‘arma',
  'Bir martalik limit',
  'Kunlik limit',
  'Balans yetarli',
  'Tasdiq kutiladi',
];
const FAIL = 5;
const STEP_AT = 64;
const STEP_GAP = 7;
export const BLOCK_AT = STEP_AT + FAIL * STEP_GAP;

const box = { background: C.card, borderRadius: 28, padding: 32, border: `1px solid ${C.separator}` } as const;

export function Guard() {
  const f = useCurrentFrame();
  const req = ease(f, 34, 20);
  const panel = ease(f, 44, 20);
  const result = ease(f, BLOCK_AT + 4, 18);
  const shake = f >= BLOCK_AT && f < BLOCK_AT + 12 ? Math.sin((f - BLOCK_AT) * 2.4) * (12 - (f - BLOCK_AT)) : 0;
  const arrow = (p: number) => (
    <div style={{ width: 90, height: 2, background: `linear-gradient(90deg, ${C.fill2}, ${C.secondary})`, opacity: p, transform: `scaleX(${p})`, transformOrigin: 'left' }} />
  );
  return (
    <Scene>
      <div style={{ position: 'absolute', top: 120, width: '100%', textAlign: 'center' }}>
        <Line at={6} style={{ fontSize: 84, fontWeight: 700, letterSpacing: -3 }}>AI faqat taklif qiladi.</Line>
        <Line at={16} style={{ fontSize: 84, fontWeight: 700, letterSpacing: -3, color: C.lime }}>Pulni kod nazorat qiladi.</Line>
      </div>

      <div style={{ position: 'absolute', top: 400, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28 }}>
        <div style={{ ...box, width: 380, opacity: req, transform: `translateX(${(1 - req) * -40}px)` }}>
          <div style={{ fontSize: 18, color: C.secondary, letterSpacing: 2 }}>LLM TAKLIFI</div>
          <div style={{ fontSize: 30, fontWeight: 600, marginTop: 14, lineHeight: 1.3 }}>“500 000 UZS ni Jamg‘armaga o‘tkaz”</div>
        </div>
        {arrow(panel)}
        <div style={{ ...box, width: 520, padding: '26px 32px', opacity: panel, transform: `translateX(${shake}px)`, borderColor: f >= BLOCK_AT ? C.danger : C.separator }}>
          <div style={{ fontSize: 18, color: C.lime, letterSpacing: 2, marginBottom: 12 }}>POLICY GUARD · 9 QADAM</div>
          {STEPS.map((s, i) => {
            const at = STEP_AT + i * STEP_GAP;
            const reached = i <= FAIL && f >= at;
            const failed = i === FAIL && reached;
            const color = failed ? C.danger : reached ? C.positive : C.fill2;
            return (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 14, height: 38, fontSize: 22, color: reached ? C.label : '#55555a' }}>
                <div
                  style={{
                    width: 24, height: 24, borderRadius: 12, background: reached ? color : 'transparent', border: `2px solid ${color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: '#000',
                    transform: `scale(${reached ? interpolate(f, [at, at + 4, at + 8], [0.6, 1.15, 1], { extrapolateRight: 'clamp' }) : 1})`,
                  }}
                >
                  {reached ? (failed ? '✕' : '✓') : ''}
                </div>
                <span style={{ color: failed ? C.danger : undefined }}>{i + 1}. {s}</span>
              </div>
            );
          })}
        </div>
        {arrow(result)}
        <div style={{ ...box, width: 380, background: C.dangerTint, borderColor: C.danger, opacity: result, transform: `scale(${0.9 + 0.1 * result})` }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.danger, letterSpacing: -1 }}>Bloklandi</div>
          <div style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 24, color: '#FF8A80', marginTop: 12 }}>PER_ACTION_LIMIT</div>
          <div style={{ fontSize: 22, color: C.label, marginTop: 16, lineHeight: 1.35 }}>Bir martalik limit: 100 000 UZS</div>
        </div>
      </div>

      <div style={{ position: 'absolute', bottom: 96, width: '100%', display: 'flex', justifyContent: 'center', gap: 24, opacity: ease(f, 150, 20) }}>
        {['Har bir qaror audit jurnaliga yoziladi', 'Kill switch — bir bosishda to‘xtatadi'].map((t) => (
          <div key={t} style={{ fontSize: 26, padding: '14px 28px', borderRadius: 999, background: C.fill, color: C.label }}>{t}</div>
        ))}
      </div>
    </Scene>
  );
}
