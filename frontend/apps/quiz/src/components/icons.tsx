// Stroke icons on a 24px grid as plain path data, so the same paths draw in SVG and on the share-card canvas.
const users = 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1m7-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm13 9v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8';
export const ICONS: Record<string, string> = {
  piggy: 'M5 11a7 6 0 0 1 13-2h2v4h-1.5a6.5 6.5 0 0 1-2.5 3V19h-3v-2h-3v2H7v-3.3A6 6 0 0 1 5 11Zm10-1h.01M3 10a2 2 0 0 0 2 2M10 6.5h4',
  chest: 'M3 10a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v9H3v-9Zm0 2h18M11 12v3h2v-3',
  calculator: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm2 3h8v3H8V6Zm0 7h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01',
  diamond: 'M6 4h12l3 5-9 11L3 9l3-5Zm-3 5h18M9 4l3 16 3-16',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8Zm2 11h14',
  drip: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Zm-3 11a3 3 0 0 0 3 3',
  checklist: 'M11 6h9M11 12h9M11 18h9M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17',
  chess: 'M7 21h10M8 18h8l-1-6c1.5-1.5 1.5-4 0-5.5L12 4l-2 2-3.5 3.5 1 2 3-1L8.5 14 8 18Zm4-9h.01',
  shield: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Zm-3.5 9 2.5 2.5 4.5-4.5',
  rocket: 'M12 2c3 2 5 6 4 11l-2 3h-4l-2-3c-1-5 1-9 4-11Zm0 7.5h.01M8 13l-3 3 1 3 3-2m6-4 3 3-1 3-3-2M10 19l2 3 2-3',
  sprout: 'M12 21V11M12 11C12 7 9 4 4 4c0 4 3 7 8 7Zm0 2c0-3 2.5-6 8-6 0 4-3 6-8 6Z',
  chart: 'M4 20h16M6 16l4-4 3 3 5-6m-4 0h4v4',
  gift: 'M4 11h16v9H4v-9Zm-1-4h18v4H3V7Zm9 0v13M12 7c-1-3-5-4-5-1.5S12 7 12 7Zm0 0c1-3 5-4 5-1.5S12 7 12 7Z',
  cheers: 'M5 3h6l-.5 6a2.5 2.5 0 0 1-5 0L5 3Zm3 8.5V20m-2 0h4M13 3h6l-.5 6a2.5 2.5 0 0 1-5 0L13 3Zm3 8.5V20m-2 0h4M5.3 6h5.4M13.3 6h5.4',
  flame: 'M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-3 2-5 5-5 8a7 7 0 0 0 7 7Zm0 0a3 3 0 0 1-3-3c0-2 3-4 3-4s3 2 3 4a3 3 0 0 1-3 3Z',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm3.5-12.5-2 5-5 2 2-5 5-2Z',
  calendar: 'M4 6h16v14H4V6Zm0 4h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2',
  juggle: 'M7 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-5-4a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM4 14c2 5 14 5 16 0M12 16v5',
  scale: 'M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0L5 7Zm14 0-3 6a3 3 0 0 0 6 0l-3-6Z',
  bag: 'M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2',
  empty: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 0 12-3v3m1 7h.01',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4l3 2',
  tag: 'M3 12V4h8l10 10-8 8L3 12Zm5-4h.01',
  food: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2 1-3 4-3 8h3',
  car: 'M5 16h14v-4l-2-5H7l-2 5v4Zm0 0v2m14-2v2M5 12h14M8 14h.01M16 14h.01',
  book: 'M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2V5Zm0 15a2 2 0 0 0 2 2h13v-4M9 8h6',
  dots: 'M6 12h.01M12 12h.01M18 12h.01',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14',
  half: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-18v18',
  wave: 'M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0',
  heart: 'M12 20s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 10-8 10Z',
  flag: 'M5 21V4m0 0h11l-2 4 2 4H5',
  sun: 'M12 3v2m0 14v2m9-9h-2M5 12H3m15.4-6.4L17 7M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  users,
  phone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm4 17h2',
  lock: 'M5 11h14v10H5V11Zm3 0V7a4 4 0 0 1 8 0v4',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  question: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2.5-11.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6m0 3h.01',
  b4: 'M3 7h16v10H3V7Zm18 3.5v3M6.5 10v4M9.5 10v4M12.5 10v4M15.5 10v4',
  b3: 'M3 7h16v10H3V7Zm18 3.5v3M6.5 10v4M9.5 10v4M12.5 10v4',
  b2: 'M3 7h16v10H3V7Zm18 3.5v3M6.5 10v4M9.5 10v4',
  b1: 'M3 7h16v10H3V7Zm18 3.5v3M6.5 10v4',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  back: 'M19 12H5m6-6-6 6 6 6',
  download: 'M12 3v12m0 0-5-5m5 5 5-5M4 21h16',
  share: 'M12 3v13M7 8l5-5 5 5M5 14v6h14v-6',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm6 12 .8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15Z',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
};

export function Icon({ name, size = 24, className = '', strokeWidth = 2 }: { name: string; size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d={ICONS[name] ?? ICONS.dots} />
    </svg>
  );
}
