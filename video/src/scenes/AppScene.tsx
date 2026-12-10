import { Copy, Phone, Scene } from '../ui';

/** Copy on the left, the real app recording in a phone on the right. */
export function AppScene({ clip, rate, kicker, title, sub }: { clip: string; rate: number; kicker: string; title: string[]; sub: string }) {
  return (
    <Scene>
      <Copy kicker={kicker} title={title} sub={sub} />
      <Phone clip={clip} rate={rate} />
    </Scene>
  );
}
