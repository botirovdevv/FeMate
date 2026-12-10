import type { CSSProperties, ReactNode } from 'react';
import { INTER } from './brand';

// iPhone 18 Pro Max, drawn to its proportions: a 440×956 pt screen (6.9"), ~62 pt display corners, a thin black
// border inside a brushed-metal band, the Dynamic Island, side buttons and the iOS status bar / home indicator.
export const SCREEN = { w: 440, h: 956 };
const K = 0.92; // px per point in the video
const BEZEL = 11; // black glass border, px
const BAND = 6; // metal band, px
const SR = 62 * K; // screen corner radius
const sw = SCREEN.w * K, sh = SCREEN.h * K;
export const DEVICE = { w: sw + 2 * (BEZEL + BAND), h: sh + 2 * (BEZEL + BAND) };

const METAL = 'linear-gradient(90deg,#55565b 0%,#c9cacf 6%,#8d8f95 14%,#4a4b50 50%,#8d8f95 86%,#c9cacf 94%,#55565b 100%)';
const button = (side: 'left' | 'right', top: number, h: number): CSSProperties => ({
  position: 'absolute', [side]: -3.5, top, width: 5, height: h, borderRadius: 3,
  background: 'linear-gradient(90deg,#3f4045,#a9aab0 50%,#3f4045)',
});

const StatusBar = () => (
  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 54 * K, fontFamily: INTER, color: '#fff' }}>
    <div style={{ position: 'absolute', left: 50 * K, top: 19 * K, fontSize: 17 * K, fontWeight: 600, letterSpacing: -0.2 }}>9:41</div>
    <div style={{ position: 'absolute', right: 36 * K, top: 21 * K, display: 'flex', alignItems: 'center', gap: 6 * K }}>
      <svg width={19 * K} height={12 * K} viewBox="0 0 19 12" fill="#fff">
        <rect x={0} y={8} width={3.2} height={4} rx={0.8} /><rect x={5} y={5.5} width={3.2} height={6.5} rx={0.8} />
        <rect x={10} y={3} width={3.2} height={9} rx={0.8} /><rect x={15} y={0} width={3.2} height={12} rx={0.8} />
      </svg>
      <svg width={17 * K} height={12 * K} viewBox="0 0 17 12" fill="#fff">
        <path d="M8.5 2.3c2.4 0 4.6.9 6.2 2.5l1.2-1.2A10.4 10.4 0 0 0 8.5.6 10.4 10.4 0 0 0 1.1 3.6l1.2 1.2A8.7 8.7 0 0 1 8.5 2.3Zm0 3.4c1.5 0 2.8.6 3.8 1.5l1.2-1.2a7 7 0 0 0-10 0l1.2 1.2c1-.9 2.3-1.5 3.8-1.5Zm0 3.4c.6 0 1.2.2 1.6.6L8.5 11.3 6.9 9.7c.4-.4 1-.6 1.6-.6Z" />
      </svg>
      <svg width={27 * K} height={13 * K} viewBox="0 0 27 13">
        <rect x={0.5} y={0.5} width={23} height={12} rx={3.8} fill="none" stroke="#fff" strokeOpacity={0.4} />
        <rect x={2} y={2} width={20} height={9} rx={2.4} fill="#fff" />
        <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill="#fff" fillOpacity={0.4} />
      </svg>
    </div>
  </div>
);

/** The device with `children` as the full screen (status bar and home indicator are drawn over it, as iOS does). */
export function IPhone({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ position: 'absolute', width: DEVICE.w, height: DEVICE.h, ...style }}>
      {/* side buttons: action, volume up/down on the left; side button and Camera Control on the right */}
      <div style={button('left', 172 * K, 32 * K)} />
      <div style={button('left', 238 * K, 62 * K)} />
      <div style={button('left', 314 * K, 62 * K)} />
      <div style={button('right', 262 * K, 98 * K)} />
      <div style={{ ...button('right', 560 * K, 54 * K), width: 3, right: -1.5, background: 'linear-gradient(90deg,#2a2b2f,#6e6f75)' }} />
      {/* metal band */}
      <div
        style={{
          position: 'absolute', inset: 0, borderRadius: SR + BEZEL + BAND, background: METAL,
          boxShadow: '0 50px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06), inset 0 0 0 1px rgba(0,0,0,0.5)',
        }}
      />
      {/* black glass border and screen */}
      <div style={{ position: 'absolute', inset: BAND, borderRadius: SR + BEZEL, background: '#050505', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)' }}>
        <div style={{ position: 'absolute', inset: BEZEL, borderRadius: SR, overflow: 'hidden', background: '#000' }}>
          {children}
          <StatusBar />
          {/* Dynamic Island */}
          <div style={{ position: 'absolute', top: 11 * K, left: '50%', width: 126 * K, height: 37 * K, marginLeft: -63 * K, borderRadius: 20 * K, background: '#000' }}>
            <div style={{ position: 'absolute', right: 12 * K, top: 11 * K, width: 15 * K, height: 15 * K, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#2b3550,#0a0c14 60%)' }} />
          </div>
          {/* home indicator */}
          <div style={{ position: 'absolute', bottom: 8 * K, left: '50%', width: 140 * K, height: 5 * K, marginLeft: -70 * K, borderRadius: 3, background: 'rgba(255,255,255,0.85)' }} />
          {/* faint glass reflection */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 32%)', pointerEvents: 'none' }} />
        </div>
      </div>
    </div>
  );
}
