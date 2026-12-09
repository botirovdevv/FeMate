import { useEffect } from 'react';
import { type DimensionValue, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/theme';

/** Grey placeholder block that pulses while data loads. `onHero` uses translucent white for the gradient. */
export function Skeleton({
  width = '100%',
  height = 14,
  radius = 8,
  onHero,
}: {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  onHero?: boolean;
}) {
  const { c } = useTheme();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withRepeat(withTiming(1, { duration: 850, easing: Easing.inOut(Easing.quad) }), -1, true, undefined, ReduceMotion.System);
  }, [p]);
  const s = useAnimatedStyle(() => ({ opacity: 0.45 + 0.55 * p.value }));
  return (
    <Animated.View style={[{ width, height, borderRadius: radius, backgroundColor: onHero ? c.glass : c.fill2 }, s]} />
  );
}

/** A transaction-row placeholder: round icon, two lines, an amount. */
export function SkeletonRow() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
      <Skeleton width={44} height={44} radius={22} />
      <View style={{ flex: 1, gap: 8 }}>
        <Skeleton width="55%" height={14} />
        <Skeleton width="30%" height={11} />
      </View>
      <Skeleton width={64} height={14} />
    </View>
  );
}
