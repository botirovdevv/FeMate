import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { ReduceMotion, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { EASE, HeroGradient } from '@/components/hero';
import { LogoMark, Wordmark } from '@/components/Logo';
import { useSession } from '@/store/session';

const BIG = 120; // the native splash tile (app.json imageWidth), so the hand-off is seamless
const SMALL = 52;

// Launch intro (reference): on the dark brand background the F draws itself in the tile, the tile shrinks,
// and the wordmark wipes out from behind it. Then the app routes on with a crossfade.
export default function Index() {
  const { token, hydrated } = useSession();
  const [played, setPlayed] = useState(false);
  const [wordW, setWordW] = useState(0);
  const p = useSharedValue(0);

  const finish = () => setTimeout(() => setPlayed(true), 500);
  const reveal = () => {
    p.value = withTiming(1, { duration: 650, easing: EASE, reduceMotion: ReduceMotion.System }, (done) => {
      if (done) runOnJS(finish)();
    });
  };

  const box = useAnimatedStyle(() => ({ width: BIG - (BIG - SMALL) * p.value, height: BIG }));
  const mark = useAnimatedStyle(() => ({ transform: [{ scale: 1 - (1 - SMALL / BIG) * p.value }] }));
  const clip = useAnimatedStyle(() => ({ width: wordW * p.value, marginLeft: 12 * p.value }));
  const word = useAnimatedStyle(() => ({ opacity: Math.min(1, p.value * 1.4), transform: [{ translateX: (1 - p.value) * -24 }] }));

  if (hydrated && played) return <Redirect href={token ? '/(tabs)' : '/welcome'} />;

  return (
    <HeroGradient style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      {/* Invisible copy to measure the wordmark once. */}
      <View style={{ position: 'absolute', opacity: 0 }} onLayout={(e) => setWordW(e.nativeEvent.layout.width)} pointerEvents="none">
        <Wordmark size={36} dark />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Animated.View style={[{ alignItems: 'center', justifyContent: 'center' }, box]}>
          <Animated.View style={mark}>
            <LogoMark size={BIG} animated keepTile onDone={reveal} />
          </Animated.View>
        </Animated.View>
        <Animated.View style={[{ overflow: 'hidden' }, clip]}>
          <Animated.View style={[{ width: wordW }, word]}>
            <Wordmark size={36} dark />
          </Animated.View>
        </Animated.View>
      </View>
    </HeroGradient>
  );
}
