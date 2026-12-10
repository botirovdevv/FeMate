import { Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, ease } from '../brand';
import { Logo, Wordmark } from '../Logo';
import { Line, Scene } from '../ui';

export function Outro() {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const mark = ease(f, 8, 24);
  const bottom = ease(f, 60, 22);
  const end = ease(f, durationInFrames - 26, 26); // fade to black so the loop restarts on the same black frame
  return (
    <Scene out={false}>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - end }}>
        <div style={{ position: 'absolute', top: 200, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 44, opacity: mark, transform: `scale(${0.92 + 0.08 * mark})` }}>
          <Logo size={170} />
          <Wordmark size={150} />
        </div>
        <div style={{ position: 'absolute', top: 440, width: '100%', textAlign: 'center' }}>
          <Line at={26} style={{ fontSize: 54, fontWeight: 600, letterSpacing: -1.5 }}>Faqat sizning ruxsatingiz bilan</Line>
          <Line at={32} style={{ fontSize: 54, fontWeight: 600, letterSpacing: -1.5, color: C.secondary }}>ishlaydigan AI moliyaviy yordamchi</Line>
        </div>
        <div style={{ position: 'absolute', top: 680, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40, opacity: bottom, transform: `translateY(${(1 - bottom) * 30}px)` }}>
          <Img src={staticFile('qr.svg')} style={{ width: 230, height: 230, borderRadius: 24 }} />
          <div>
            <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>Android ilovani yuklab oling</div>
            <div style={{ fontSize: 26, color: C.secondary, marginTop: 10 }}>Skanerlang · demo hisob ilovaning o‘zida</div>
            <div style={{ display: 'inline-block', marginTop: 26, fontSize: 24, fontWeight: 600, padding: '12px 26px', borderRadius: 999, border: `1.5px solid ${C.lime}`, color: C.lime }}>
              GDG DevFest 2026
            </div>
          </div>
        </div>
      </div>
    </Scene>
  );
}
