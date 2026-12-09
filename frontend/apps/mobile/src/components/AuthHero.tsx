import { type ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/i18n';
import { radius, useTheme } from '@/theme';
import { GlassButton, HeroGradient, useRiseIn } from './hero';
import { LogoMark, Wordmark } from './Logo';
import { Text } from './ui';

/**
 * Sign-in / sign-up layout (reference Login): the gradient top with a round back button and the centered logo,
 * then a white sheet that rises over it holding the form. The top shrinks while the keyboard is up.
 */
export function AuthShell({ compact, onBack, children }: { compact?: boolean; onBack?: () => void; children: ReactNode }) {
  const { c } = useTheme();
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const rise = useRiseIn(80, 120);
  return (
    <View style={{ flexGrow: 1, backgroundColor: c.bg }}>
      <HeroGradient style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 440 }} />
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, height: compact ? insets.top + 64 : insets.top + 210 }}>
        <View style={{ height: 44, justifyContent: 'center' }}>
          {onBack ? <GlassButton icon="arrowLeft" label={t('Back')} onPress={onBack} /> : null}
        </View>
        {compact ? null : (
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingBottom: 30 }}>
            <LogoMark size={40} variant="tile" animated />
            <Wordmark size={30} dark />
          </View>
        )}
      </View>
      <Animated.View
        style={[
          {
            flexGrow: 1,
            backgroundColor: c.bg,
            borderTopLeftRadius: radius.sheet,
            borderTopRightRadius: radius.sheet,
            paddingHorizontal: 24,
            paddingTop: 28,
            paddingBottom: insets.bottom + 20,
            gap: 16,
          },
          rise,
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

/** Thin rule with a word in the middle ("or"). */
export function Divider({ label }: { label: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }} accessibilityElementsHidden importantForAccessibility="no">
      <View style={{ flex: 1, height: 1, backgroundColor: c.separator }} />
      <Text variant="footnote" color="secondary">
        {label}
      </Text>
      <View style={{ flex: 1, height: 1, backgroundColor: c.separator }} />
    </View>
  );
}
