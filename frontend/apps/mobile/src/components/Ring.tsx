// Rings and donuts that draw themselves in (reference budget screens): the arc sweeps from 12 o'clock while the
// number inside counts up.
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedProps, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const DRAW = { duration: 1100, easing: Easing.bezier(0.32, 0.72, 0, 1), reduceMotion: ReduceMotion.System };

/** One arc, `value` 0–1, over a track. Content sits centered inside. */
export function Ring({
  value,
  size = 190,
  stroke = 14,
  color,
  track,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color: string;
  track: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(120, withTiming(Math.max(0, Math.min(1, value)), DRAW));
  }, [p, value]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: len * (1 - p.value) }));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${len} ${len}`}
          animatedProps={props}
        />
      </Svg>
      {children}
    </View>
  );
}

/**
 * Donut of colored parts (category split). The whole donut sweeps in; each part keeps a small gap from the next.
 */
export function Donut({
  parts,
  size = 200,
  stroke = 22,
  track,
  children,
}: {
  parts: { value: number; color: string }[];
  size?: number;
  stroke?: number;
  track: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const total = parts.reduce((n, x) => n + x.value, 0) || 1;
  const gap = parts.length > 1 ? Math.min(6, len * 0.01) : 0;
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = 0;
    p.value = withDelay(120, withTiming(1, DRAW));
  }, [p, total, parts.length]);
  // Where each part starts along the circle: the running sum of the parts before it.
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((n, x) => n + (x.value / total) * len, 0));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        {parts.map((part, i) => {
          const seg = (part.value / total) * len;
          return <DonutPart key={i} p={p} r={r} size={size} stroke={stroke} len={len} from={starts[i]!} seg={Math.max(0, seg - gap)} color={part.color} />;
        })}
      </Svg>
      {children}
    </View>
  );
}

function DonutPart({
  p,
  r,
  size,
  stroke,
  len,
  from,
  seg,
  color,
}: {
  p: SharedValue<number>;
  r: number;
  size: number;
  stroke: number;
  len: number;
  from: number;
  seg: number;
  color: string;
}) {
  // The sweep front moves around the circle; a part shows the share of itself the front has passed.
  const props = useAnimatedProps(() => {
    const shown = Math.max(0, Math.min(seg, p.value * len - from));
    return { strokeDasharray: `${shown} ${len}` };
  });
  return (
    <AnimatedCircle
      cx={size / 2}
      cy={size / 2}
      r={r}
      stroke={color}
      strokeWidth={stroke}
      fill="none"
      strokeDashoffset={-from}
      animatedProps={props}
    />
  );
}
