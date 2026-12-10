import { interpolate, spring, useVideoConfig } from 'remotion';
import { C, ease, MANROPE } from './brand';

// "Tanga F 2.0" on its 120 grid (frontend/apps/mobile/src/components/Logo.tsx): an F of rounded bars and the coin
// where the short bar would end. `t` is the frame since the build started; omit it for the finished mark.
export function Logo({ size, t, tile = true }: { size: number; t?: number; tile?: boolean }) {
  const { fps } = useVideoConfig();
  const done = t === undefined;
  const f = t ?? 0;
  const tileIn = done ? 1 : ease(f, 0, 14);
  const stem = done ? 1 : ease(f, 8, 14);
  const top = done ? 1 : ease(f, 16, 12);
  const mid = done ? 1 : ease(f, 22, 10);
  const coin = done ? 1 : spring({ frame: f - 28, fps, config: { damping: 11, stiffness: 140, mass: 0.8 } });
  const ink = tile ? C.bg : C.lime;
  const ring = tile ? C.lime : C.bg;
  const s = (x: number, y: number, sx: number, sy: number) => `translate(${x} ${y}) scale(${sx} ${sy}) translate(${-x} ${-y})`;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ overflow: 'visible' }}>
      {tile && (
        <rect width={120} height={120} rx={27} fill={C.lime} opacity={tileIn} transform={s(60, 60, 0.7 + 0.3 * tileIn, 0.7 + 0.3 * tileIn)} />
      )}
      <rect x={28} y={26} width={18} height={68} rx={9} fill={ink} transform={s(28, 26, 1, Math.max(stem, 0.001))} />
      <rect x={28} y={26} width={62} height={18} rx={9} fill={ink} transform={s(28, 26, Math.max(top, 0.001), 1)} />
      <rect x={28} y={52} width={28} height={18} rx={9} fill={ink} transform={s(28, 52, Math.max(mid, 0.001), 1)} />
      <g opacity={interpolate(coin, [0, 0.15], [0, 1], { extrapolateRight: 'clamp' })} transform={`translate(0 ${(1 - coin) * -46})`}>
        <circle cx={75} cy={61} r={11} fill={ink} />
        <circle cx={75} cy={61} r={5.5} fill="none" stroke={ring} strokeWidth={2.5} />
      </g>
    </svg>
  );
}

// "Fe" lime, "Mate" white, Manrope ExtraBold (the app's Wordmark on dark).
export const Wordmark = ({ size }: { size: number }) => (
  <span style={{ fontFamily: MANROPE, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.035, color: '#FFFFFF', lineHeight: 1 }}>
    <span style={{ color: C.lime }}>Fe</span>Mate
  </span>
);
