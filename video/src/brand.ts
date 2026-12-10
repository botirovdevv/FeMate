import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadManrope } from '@remotion/google-fonts/Manrope';
import { Easing, interpolate } from 'remotion';

// Values from frontend/apps/mobile/src/theme/colors.ts (dark palette) and components/Logo.tsx.
export const C = {
  bg: '#000000',
  card: '#141416',
  fill: '#1E1E20',
  fill2: '#2C2C2F',
  label: '#F4F4F5',
  secondary: '#9A9AA0',
  separator: '#262628',
  lime: '#C6F432',
  limeTint: '#262F0B',
  heroTo: '#11160A',
  positive: '#34C77B',
  positiveTint: '#12301F',
  danger: '#FF6B61',
  dangerTint: '#3A1614',
  food: '#E8833A',
  shopping: '#D9468A',
  transport: '#1FA2A6',
  entertainment: '#7B5CE6',
};

export const INTER = loadInter('normal', { weights: ['400', '500', '600', '700', '800'], subsets: ['latin', 'latin-ext'] }).fontFamily;
export const MANROPE = loadManrope('normal', { weights: ['800'], subsets: ['latin', 'latin-ext'] }).fontFamily;

// The app's EASE_OUT (components/motion.tsx).
export const EASE = Easing.bezier(0.32, 0.72, 0, 1);

/** 0→1 over [start, start+dur], eased, clamped. */
export const ease = (frame: number, start: number, dur: number) =>
  interpolate(frame, [start, start + dur], [0, 1], { easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** Uzbek thousands grouping as the app shows it: 93 548. */
export const money = (n: number) => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
