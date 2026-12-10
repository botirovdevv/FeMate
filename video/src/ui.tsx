import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, ease, INTER } from './brand';
import { DEVICE, IPhone } from './IPhone';

/** Every scene enters (rise + unblur) and leaves (fade + slight lift) the same way, so cuts feel like one piece. */
export function Scene({ children, out = true }: { children: ReactNode; out?: boolean }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const inP = ease(frame, 0, 16);
  const outP = out ? ease(frame, durationInFrames - 14, 14) : 0;
  return (
    <AbsoluteFill
      style={{
        fontFamily: INTER,
        color: C.label,
        opacity: inP * (1 - outP),
        transform: `translateY(${(1 - inP) * 24 - outP * 16}px)`,
        filter: `blur(${(1 - inP) * 8 + outP * 6}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

/** A line that slides up out of a mask, starting at `at`. */
export function Line({ at, children, style }: { at: number; children: ReactNode; style?: CSSProperties }) {
  const p = ease(useCurrentFrame(), at, 20);
  return (
    <div style={{ overflow: 'hidden', paddingBottom: '0.08em' }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)`, opacity: p, ...style }}>{children}</div>
    </div>
  );
}

/** Left-hand copy next to the phone: lime kicker, big title, grey subtitle. */
export function Copy({ kicker, title, sub, at = 6 }: { kicker: string; title: string[]; sub: string; at?: number }) {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 150, top: 0, bottom: 0, width: 820, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ opacity: ease(frame, at, 16), color: C.lime, fontSize: 26, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 28 }}>
        {kicker}
      </div>
      {title.map((l, i) => (
        <Line key={l} at={at + 6 + i * 6} style={{ fontSize: 88, fontWeight: 700, letterSpacing: -3, lineHeight: 1.04 }}>
          {l}
        </Line>
      ))}
      <div style={{ opacity: ease(frame, at + 24, 20), color: C.secondary, fontSize: 34, lineHeight: 1.4, marginTop: 36, maxWidth: 680 }}>{sub}</div>
    </div>
  );
}

/** An iPhone 18 Pro Max on the right playing a recording of the real app (public/app/<clip>.mp4, full screen at 3×). */
export function Phone({ clip, rate }: { clip: string; rate: number }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = ease(frame, 0, 26);
  const drift = interpolate(frame, [0, durationInFrames], [0, -12]);
  return (
    <IPhone
      style={{
        right: 230,
        top: (1080 - DEVICE.h) / 2,
        opacity: p,
        transform: `translateY(${(1 - p) * 140 + drift}px) rotate(${(1 - p) * 4}deg)`,
        filter: `drop-shadow(0 0 120px rgba(198,244,50,${0.08 * p}))`,
      }}
    >
      <OffthreadVideo src={staticFile(`app/${clip}.mp4`)} playbackRate={rate} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </IPhone>
  );
}

/** The app's card surface. */
export const Card = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div style={{ background: C.card, borderRadius: 24, padding: 20, ...style }}>{children}</div>
);
