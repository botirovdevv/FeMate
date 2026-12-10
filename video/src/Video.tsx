import type { ComponentType } from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import events from '../public/app/events.json';
import { AppScene } from './scenes/AppScene';
import { Ecosystem } from './scenes/Ecosystem';
import { BLOCK_AT, Guard } from './scenes/Guard';
import { Intro } from './scenes/Intro';
import { Outro } from './scenes/Outro';
import { Question } from './scenes/Question';

export const FPS = 30;

type Clip = keyof typeof events;
/** Speed so the real-app recording (capture/record.mjs) fills its scene. */
const rateFor = (clip: Clip, len: number) => events[clip].duration / (len / FPS - 0.3);

const app = (clip: Clip, len: number, copy: { kicker: string; title: string[]; sub: string }) => ({
  len,
  clip,
  C: () => <AppScene clip={clip} rate={rateFor(clip, len)} {...copy} />,
});

// Scene timeline in frames (30 fps, 60 s).
const SCENES: { C: ComponentType; len: number; clip?: Clip }[] = [
  { C: Intro, len: 150 },
  { C: Question, len: 120 },
  app('home', 270, {
    kicker: 'Bosh sahifa',
    title: ['Har kuni aniq', 'bilasiz.'],
    sub: 'Balans, bugun qancha sarflash mumkinligi va oxirgi xarajatlar — hammasi bir ekranda.',
  }),
  app('add', 300, {
    kicker: 'Xarajat qo‘shish',
    title: ['Bir qator', 'yozing.'],
    sub: '“taxi 20k” yoki “bozorda oziq-ovqat 45 ming” — summa va kategoriyani FeMate o‘zi ajratadi.',
  }),
  app('assistant', 360, {
    kicker: 'AI yordamchi',
    title: ['Taklif qiladi,', 'siz tasdiqlaysiz.'],
    sub: 'Agent tejalgan pulni Jamg‘armaga o‘tkazishni taklif qiladi, Policy Guard tekshiradi — pul faqat sizning tasdiqingizdan keyin o‘tadi.',
  }),
  { C: Guard, len: 240 },
  { C: Ecosystem, len: 150 },
  { C: Outro, len: 210 },
];
const START = SCENES.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + SCENES[i - 1].len : 0], []);
export const TOTAL = START[7] + SCENES[7].len;

// A soft tick on every tap in the app recordings, at the frame it lands in the video.
const TAPS = SCENES.flatMap((s, i) =>
  s.clip ? events[s.clip].taps.map((t): [number, string, number] => [START[i] + Math.round((t / rateFor(s.clip!, s.len)) * FPS), 'tick', 0.3]) : [],
);

// Sound cues: [frame, file, volume]. Kept sparse on purpose: one cue per real event.
const CUES: [number, string, number][] = [
  [8, 'whoosh', 0.5],
  [43, 'chink', 0.55],
  ...TAPS,
  // The approve tap is the assistant clip's last one; the success screen follows it.
  [TAPS.filter(([f]) => f < START[5]).at(-1)![0] + 18, 'ding', 0.4],
  [START[5] + BLOCK_AT, 'thud', 0.7],
  [START[7] - 64, 'swell', 0.5],
  [START[7] + 8, 'chink', 0.35],
];

/** One continuous backdrop under every scene: a slow lime glow and a faint dot grid, dark at both ends for the loop. */
function Backdrop() {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 40, TOTAL - 40, TOTAL], [0, 1, 1, 0], { extrapolateRight: 'clamp' });
  const x = 50 + 22 * Math.sin(f / 180);
  const y = 60 + 14 * Math.cos(f / 240);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: fade, background: `radial-gradient(900px 600px at ${x}% ${y}%, rgba(198,244,50,0.10), transparent 70%)` }} />
      <AbsoluteFill
        style={{
          opacity: 0.5 * fade,
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1.5px)',
          backgroundSize: '44px 44px',
          backgroundPosition: `0 ${-f * 0.3}px`,
          maskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 80%)',
        }}
      />
    </AbsoluteFill>
  );
}

export function Video() {
  return (
    <AbsoluteFill>
      <Backdrop />
      {SCENES.map(({ C, len }, i) => (
        <Sequence key={i} from={START[i]} durationInFrames={len}>
          <C />
        </Sequence>
      ))}
      <Audio src={staticFile('sfx/music.wav')} volume={0.35} />
      {CUES.map(([at, file, volume], i) => (
        <Sequence key={i} from={at} durationInFrames={FPS * 3}>
          <Audio src={staticFile(`sfx/${file}.wav`)} volume={volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
