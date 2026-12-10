import { useCurrentFrame } from 'remotion';
import { C, ease } from '../brand';
import { Logo, Wordmark } from '../Logo';
import { Scene } from '../ui';

export function Intro() {
  const f = useCurrentFrame();
  const slide = ease(f, 58, 26); // logo moves left, wordmark wipes in
  return (
    <Scene>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', transform: `translateX(${(1 - slide) * 230}px)` }}>
          <Logo size={200} t={f - 10} />
          <div style={{ marginLeft: 52 * slide, width: 560 * slide, overflow: 'hidden', whiteSpace: 'nowrap' }}>
            <div style={{ transform: `translateX(${(1 - slide) * -60}px)`, opacity: slide }}>
              <Wordmark size={150} />
            </div>
          </div>
        </div>
      </div>
      <div
        style={{
          position: 'absolute', top: 700, width: '100%', textAlign: 'center', fontSize: 34, color: C.secondary,
          letterSpacing: 6, textTransform: 'uppercase', opacity: ease(f, 84, 20),
        }}
      >
        AI moliyaviy yordamchi
      </div>
    </Scene>
  );
}
