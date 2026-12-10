// Stroke icons, 24px grid, currentColor. Only the ones the page uses.
import type { SVGProps } from 'react';

const paths = {
  android: 'M7 10v6m10-6v6M5 9a7 7 0 0 1 14 0H5Zm0 0v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M8 4 6.5 2.5M16 4l1.5-1.5M9 18v3m6-3v3',
  apple: 'M15.5 2.5c-1.2.1-2.6.8-3.4 1.8-.7.8-1.3 2.1-1.1 3.3 1.3.1 2.6-.7 3.4-1.7.8-1 1.3-2.2 1.1-3.4ZM12 8c-1 0-2.2-.8-3.4-.8C6.2 7.2 4 9.2 4 12.9c0 2.3.9 4.8 2 6.4.9 1.3 1.7 2.2 2.8 2.2s1.5-.7 3-.7 1.8.7 3 .7c1.2 0 2-1.1 2.8-2.2.6-.9 1-1.8 1.2-2.4-2.7-1-3.1-5-.4-6.4-.8-1.1-2.1-1.8-3.4-1.8-1.3 0-2.2.8-3 .8Z',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  download: 'M12 3v12m0 0-5-5m5 5 5-5M4 21h16',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  sun: 'M12 3v2m0 14v2m9-9h-2M5 12H3m15.4-6.4L17 7M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  x: 'M6 6l12 12M18 6 6 18',
  gauge: 'M12 14l4-4M4 18a9 9 0 1 1 16 0',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-7 9a7 7 0 0 0 14 0m-7 7v2',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm6 12 .8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15Z',
  sms: 'M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5',
  send: 'M21 3 3 10.5l7 2.5 2.5 7L21 3Zm-11 10 4-4',
  users: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1m7-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm13 9v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
  shield: 'M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4',
  power: 'M12 3v8M6.3 7a8 8 0 1 0 11.4 0',
  github: 'M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21',
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
      <path d={paths[name]} />
    </svg>
  );
}
