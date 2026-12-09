import { LinearGradient } from 'expo-linear-gradient';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useT } from '@/i18n';
import { useTheme } from '@/theme';
import { LogoMark } from './Logo';
import { PressableScale, Text } from './ui';

/** Black FeMate card with a chip and a faint oversized mark, as on the welcome screen. */
export function CardFace({ width, style }: { width: number; style?: StyleProp<ViewStyle> }) {
  const h = width * 0.63;
  return (
    <LinearGradient
      colors={['#2A2D2C', '#0B0D0C']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        {
          width,
          height: h,
          borderRadius: width * 0.06,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.12)',
          shadowColor: '#000',
          shadowOpacity: 0.45,
          shadowRadius: 24,
          shadowOffset: { width: 0, height: 18 },
          elevation: 12,
        },
        style,
      ]}
    >
      {/* chip */}
      <View
        style={{
          position: 'absolute',
          left: width * 0.09,
          top: h * 0.3,
          width: width * 0.12,
          height: width * 0.09,
          borderRadius: 6,
          backgroundColor: '#C9CCCB',
          opacity: 0.9,
        }}
      />
      <View style={{ position: 'absolute', right: -width * 0.08, bottom: -width * 0.12, opacity: 0.16 }}>
        <LogoMark size={width * 0.62} variant="bare" dark />
      </View>
    </LinearGradient>
  );
}

/**
 * The balance card at the bottom of the home hero: a glassy front card with two ghost layers peeking out above it.
 */
export function StackedCard({
  lastFour,
  expiry,
  network = 'VISA',
  onPress,
  frozen,
}: {
  lastFour?: string;
  expiry?: string;
  network?: string;
  onPress?: () => void;
  frozen?: boolean;
}) {
  const { c } = useTheme();
  const { t } = useT();
  const layer = { backgroundColor: c.glass, borderWidth: 1, borderColor: c.glassEdge, borderRadius: 20 };
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={lastFour ? t('Card ending {n}', { n: lastFour }) : t('Get your FeMate card')}>
      <View style={{ paddingTop: 16 }}>
        <View style={[layer, { position: 'absolute', top: 0, left: 28, right: 28, height: 40, opacity: 0.55 }]} />
        <View style={[layer, { position: 'absolute', top: 8, left: 14, right: 14, height: 40, opacity: 0.8 }]} />
        {/* Opaque base so the ghost layers don't show through the front card. */}
        <LinearGradient
          colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.14)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[layer, { backgroundColor: c.heroTo, height: 72, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 16 }]}
        >
          {lastFour ? (
            <>
              <Text variant="callout" weight="600" tabular style={{ color: '#FFFFFF', letterSpacing: 1 }}>
                •••• {lastFour}
              </Text>
              {expiry ? (
                <Text variant="callout" tabular style={{ color: 'rgba(255,255,255,0.6)' }}>
                  {expiry}
                </Text>
              ) : null}
              <View style={{ flex: 1 }} />
              {frozen ? (
                <Text variant="caption" weight="700" style={{ color: 'rgba(255,255,255,0.6)' }}>
                  {t('Frozen')}
                </Text>
              ) : null}
              <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '900', fontStyle: 'italic', letterSpacing: -0.5 }}>{network}</Text>
            </>
          ) : (
            <>
              <Text variant="callout" weight="600" style={{ color: '#FFFFFF', flex: 1 }}>
                {t('Get your FeMate card')}
              </Text>
              <Text variant="footnote" style={{ color: 'rgba(255,255,255,0.6)' }}>
                {t('Tap to issue')}
              </Text>
            </>
          )}
        </LinearGradient>
      </View>
    </PressableScale>
  );
}
