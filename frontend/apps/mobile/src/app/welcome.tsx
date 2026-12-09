import { router } from 'expo-router';
import { useEffect } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassButton, HeroGradient } from '@/components/hero';
import { CardFace } from '@/components/StackedCard';
import { Button, Text } from '@/components/ui';
import { useT } from '@/i18n';
import { useTheme } from '@/theme';

// First screen a signed-out user sees: one promise, one picture, one button.
export default function Welcome() {
  const { c } = useTheme();
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const cardW = Math.min(width * 0.72, 320);

  // Slow float + sway on the card, forever (skipped with Reduce Motion).
  const f = useSharedValue(0);
  useEffect(() => {
    f.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
      undefined,
      ReduceMotion.System,
    );
  }, [f]);
  const float = useAnimatedStyle(() => ({
    transform: [
      { perspective: 800 },
      { translateY: -10 * f.value },
      { rotateX: '18deg' },
      { rotateZ: `${-8 + 3 * f.value}deg` },
    ],
  }));

  const start = () => router.push('/login');

  return (
    <View style={{ flex: 1, backgroundColor: c.heroFrom }}>
      <HeroGradient style={{ position: 'absolute', inset: 0 }} />
      <View style={{ flex: 1, paddingTop: insets.top + 36, paddingHorizontal: 28 }}>
        <Animated.View entering={FadeInDown.duration(600).reduceMotion(ReduceMotion.System)}>
          <Text
            accessibilityRole="header"
            style={{ color: '#FFFFFF', fontSize: 44, lineHeight: 48, fontWeight: '600', letterSpacing: -1.6, textAlign: 'center' }}
          >
            {t('Smart money for every day')}
          </Text>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(150).duration(600).reduceMotion(ReduceMotion.System)}>
          <Text variant="callout" style={{ color: 'rgba(255,255,255,0.62)', textAlign: 'center', marginTop: 14 }}>
            {t('See what you can spend today. Save the rest. An AI co-pilot that moves money only when you say so.')}
          </Text>
        </Animated.View>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View entering={FadeInUp.delay(250).duration(800).springify().damping(16).reduceMotion(ReduceMotion.System)}>
            <Animated.View style={float}>
              <CardFace width={cardW} />
            </Animated.View>
          </Animated.View>
        </View>
      </View>

      <Animated.View
        entering={FadeInUp.delay(400).duration(600).reduceMotion(ReduceMotion.System)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 24, paddingBottom: insets.bottom + 20 }}
      >
        <View style={{ flex: 1 }}>
          <Button title={t('Get started')} variant="white" onPress={start} />
        </View>
        <GlassButton icon="arrowRight" label={t('Sign in')} onPress={start} size={54} />
      </Animated.View>
    </View>
  );
}
