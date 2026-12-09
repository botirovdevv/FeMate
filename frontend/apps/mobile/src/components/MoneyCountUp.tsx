import { useEffect, useRef, useState } from 'react';
import { type TextStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { Text } from './ui';

/**
 * A money figure that counts up to `value` (from the last shown value) with the decimals dimmed: $12,680.42.
 * `format` turns minor units into the display string; everything after the last "." is dimmed.
 */
export function MoneyCountUp({
  value,
  format,
  style,
  dimColor,
  duration = 900,
  suffix,
}: {
  value: number;
  format: (n: number) => string;
  style?: TextStyle;
  dimColor: string;
  duration?: number;
  /** Trailing currency code ("UZS"), drawn smaller and dimmed. */
  suffix?: string;
}) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  const from = useRef(shown);

  useEffect(() => {
    if (reduce) return;
    const start = from.current;
    const t0 = Date.now();
    let raf = 0;
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / duration);
      const eased = 1 - (1 - p) ** 3;
      const v = Math.round(start + (value - start) * eased);
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, reduce]);

  const s = format(reduce ? value : shown);
  const dot = s.lastIndexOf('.');
  const whole = dot >= 0 ? s.slice(0, dot) : s;
  const frac = dot >= 0 ? s.slice(dot) : '';
  return (
    <Text tabular numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={format(value) + (suffix ? ` ${suffix}` : '')} style={style}>
      {whole}
      {frac ? <Text style={[style, { color: dimColor }]}>{frac}</Text> : null}
      {suffix ? <Text style={[style, { color: dimColor, fontSize: (style?.fontSize ?? 34) * 0.42, letterSpacing: 0 }]}>{` ${suffix}`}</Text> : null}
    </Text>
  );
}
