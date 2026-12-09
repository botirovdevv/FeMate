// The reference design's hero: a dark gradient with a soft brand glow at its foot, round glass buttons on it,
// and a white sheet with a 28 px top radius that rises over it.
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/i18n';
import { useKeyboardHeight } from '@/lib/useKeyboardHeight';
import { useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';
import { KeyboardScreen } from './KeyboardScreen';
import { PressableScale, Text } from './ui';

export const EASE = Easing.bezier(0.32, 0.72, 0, 1);

export function HeroGradient({ style, children }: { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const { c } = useTheme();
  return (
    <LinearGradient colors={[c.heroFrom, c.heroTo]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={style}>
      <LinearGradient
        pointerEvents="none"
        colors={['transparent', c.heroGlow]}
        start={{ x: 0.5, y: 0.45 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </LinearGradient>
  );
}

/** Round translucent button on the hero (back, card, bell). `badge` draws a count, `dot` a small lime dot. */
export function GlassButton({
  icon,
  label,
  onPress,
  size = 44,
  dot,
  badge,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  size?: number;
  dot?: boolean;
  badge?: number;
}) {
  const { c } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={badge ? `${label}, ${badge}` : label}
      hitSlop={6}
      scaleTo={0.92}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: c.glass,
        borderWidth: 1,
        borderColor: c.glassEdge,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} size={Math.round(size * 0.46)} color="#FFFFFF" />
      {dot && !badge ? (
        <View style={{ position: 'absolute', top: size * 0.24, right: size * 0.26, width: 7, height: 7, borderRadius: 4, backgroundColor: c.brand }} />
      ) : null}
      {badge ? (
        <View
          style={{
            position: 'absolute',
            top: -3,
            right: -3,
            minWidth: 18,
            height: 18,
            borderRadius: 9,
            paddingHorizontal: 4,
            backgroundColor: c.brand,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 10.5, lineHeight: 13, fontWeight: '700', color: c.onBrand }}>{badge}</Text>
        </View>
      ) : null}
    </PressableScale>
  );
}

/** Slides up and fades in once on mount: the white sheet arriving over the hero. */
export function useRiseIn(delay = 0, distance = 48) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withTiming(1, { duration: 560, easing: EASE, reduceMotion: ReduceMotion.System }));
  }, [p, delay]);
  return useAnimatedStyle(() => ({ opacity: Math.min(1, p.value * 1.5), transform: [{ translateY: (1 - p.value) * distance }] }));
}

/** "Step 1 of 3" segmented bar on the hero; a segment fills from the left when its step is reached. */
export function StepBar({ step, total }: { step: number; total: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`${step + 1} / ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <StepSegment key={i} on={i <= step} />
      ))}
    </View>
  );
}

function StepSegment({ on }: { on: boolean }) {
  const { c } = useTheme();
  const w = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    w.value = withTiming(on ? 1 : 0, { duration: 420, easing: EASE, reduceMotion: ReduceMotion.System });
  }, [on, w]);
  const s = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: c.glass, overflow: 'hidden' }}>
      <Animated.View style={[{ height: 3, borderRadius: 2, backgroundColor: '#FFFFFF' }, s]} />
    </View>
  );
}

/**
 * Step / form screen (reference "Step 1 of 3"): the gradient hero with a back button, a small centered label, an
 * optional step bar, title and subtitle; then the white sheet with the content and a pinned footer (the pill).
 */
export function HeroShell({
  back,
  center,
  title,
  subtitle,
  heroContent,
  children,
  footer,
}: {
  back?: () => void;
  center?: string;
  title?: string;
  subtitle?: string;
  heroContent?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { c } = useTheme();
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const kb = useKeyboardHeight();
  const rise = useRiseIn(60, 60);
  return (
    <View style={{ flex: 1, backgroundColor: c.heroFrom }}>
      <HeroGradient style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '62%' }} />
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 22, gap: 14 }}>
        <View style={{ height: 44, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 44 }}>{back ? <GlassButton icon="arrowLeft" label={t('Back')} onPress={back} /> : null}</View>
          <View style={{ flex: 1, alignItems: 'center' }}>
            {center ? (
              <Text variant="footnote" weight="500" color="rgba(255,255,255,0.6)">
                {center}
              </Text>
            ) : null}
          </View>
          <View style={{ width: 44 }} />
        </View>
        {heroContent}
        {title ? (
          <View style={{ gap: 6 }}>
            <Text accessibilityRole="header" style={{ color: '#FFFFFF', fontSize: 26, lineHeight: 32, letterSpacing: -0.7 }} weight="600">
              {title}
            </Text>
            {subtitle ? (
              <Text variant="callout" color="rgba(255,255,255,0.6)">
                {subtitle}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
      <Animated.View style={[{ flex: 1, backgroundColor: c.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' }, rise]}>
        <KeyboardScreen contentContainerStyle={{ padding: 20, paddingTop: 24, gap: 18, paddingBottom: footer ? 16 : insets.bottom + 24 }}>
          {children}
        </KeyboardScreen>
        {footer ? <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: (kb > 0 ? kb : insets.bottom) + 12 }}>{footer}</View> : null}
      </Animated.View>
    </View>
  );
}
