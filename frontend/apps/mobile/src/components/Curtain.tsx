import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ReduceMotion, ZoomIn } from 'react-native-reanimated';

import { useT } from '@/i18n';
import { HeroGradient } from './hero';
import { LogoMark } from './Logo';
import { motionOff } from './motion';
import { Text } from './ui';

/**
 * After signing in (reference login → home): the screen fades to the dark brand gradient with the logo,
 * "Signing you in…" crossfades to the greeting, then `then` runs. With reduced motion `then` runs at once.
 */
export function useCurtain(greeting?: string) {
  const { t } = useT();
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const run = (then: () => void) => {
    if (motionOff()) return then();
    setStage(1);
    setTimeout(() => setStage(2), 850);
    setTimeout(then, 1550);
  };
  const curtain = stage ? (
    <Animated.View entering={FadeIn.duration(240).reduceMotion(ReduceMotion.System)} style={[StyleSheet.absoluteFill, { zIndex: 50 }]}>
      <HeroGradient style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', gap: 22 }]}>
        <Animated.View entering={ZoomIn.springify().damping(14).reduceMotion(ReduceMotion.System)}>
          <LogoMark size={64} variant="tile" />
        </Animated.View>
        <View style={{ height: 22, alignItems: 'center' }} accessibilityLiveRegion="polite">
          {stage === 2 ? (
            <Animated.View key="b" entering={FadeIn.duration(260)}>
              <Text variant="callout" weight="600" color="#FFFFFF">
                {greeting ?? t('Welcome back')}
              </Text>
            </Animated.View>
          ) : (
            <Animated.View key="a" exiting={FadeOut.duration(160)}>
              <Text variant="callout" color="rgba(255,255,255,0.6)">
                {t('Signing you in…')}
              </Text>
            </Animated.View>
          )}
        </View>
      </HeroGradient>
    </Animated.View>
  ) : null;
  return { run, curtain };
}
