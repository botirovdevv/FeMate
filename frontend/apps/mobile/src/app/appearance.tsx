import { router } from 'expo-router';
import { View } from 'react-native';

import { HeroShell } from '@/components/hero';
import { Icon } from '@/components/Icon';
import { Button, PressableScale, Text } from '@/components/ui';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme';
import { dark as darkPalette, light as lightPalette, type Palette } from '@/theme/colors';
import { msg, useT } from '@/i18n';

const OPTIONS = [
  { id: 'light', label: msg('Light'), hint: msg('White background'), palette: lightPalette },
  { id: 'dark', label: msg('Dark'), hint: msg('Black background'), palette: darkPalette },
] as const;

// Right after sign-up: pick the app's background. Light is preselected and is what you get if you just continue.
export default function AppearanceSetup() {
  const { t } = useT();
  const { c } = useTheme();
  const { appearance, setAppearance } = useSettings();
  const selected = appearance === 'dark' ? 'dark' : 'light';

  return (
    <HeroShell
      title={t('Choose your look')}
      subtitle={t('Pick the background colour for FeMate. You can change it any time in Settings → Appearance.')}
      footer={<Button title={t('Continue')} onPress={() => router.replace('/onboarding')} />}
    >
      <View style={{ flexDirection: 'row', gap: 12 }} accessibilityRole="radiogroup">
        {OPTIONS.map((o) => {
          const on = selected === o.id;
          return (
            <View key={o.id} style={{ flex: 1 }}>
              <PressableScale
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${t(o.label)}: ${t(o.hint)}`}
                onPress={() => setAppearance(o.id)}
                style={{
                  borderRadius: 22,
                  borderWidth: 2.5,
                  borderColor: on ? c.accent : c.separator,
                  padding: 10,
                  gap: 12,
                  backgroundColor: c.card,
                }}
              >
                <Preview p={o.palette} />
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4, paddingBottom: 4 }}>
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      borderWidth: 2,
                      borderColor: on ? c.accent : c.chevron,
                      backgroundColor: on ? c.accent : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {on ? <Icon name="check" size={13} color={c.onAccent} strokeWidth={3} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="headline">{t(o.label)}</Text>
                    <Text variant="caption" color="secondary">
                      {t(o.hint)}
                    </Text>
                  </View>
                </View>
              </PressableScale>
            </View>
          );
        })}
      </View>

    </HeroShell>
  );
}

/** A tiny Home screen drawn in the palette, so the choice shows what the app will look like. */
function Preview({ p }: { p: Palette }) {
  const bar = (w: number | `${number}%`, color: string, h = 6) => (
    <View style={{ width: w, height: h, borderRadius: h / 2, backgroundColor: color }} />
  );
  return (
    <View style={{ height: 180, borderRadius: 14, backgroundColor: p.bg, padding: 10, gap: 8, overflow: 'hidden' }}>
      {bar('45%', p.label, 8)}
      <View style={{ backgroundColor: p.card, borderRadius: 10, padding: 10, gap: 8, alignItems: 'center' }}>
        <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 5, borderColor: p.accent }} />
        {bar('60%', p.secondary)}
      </View>
      <View style={{ backgroundColor: p.card, borderRadius: 10, padding: 10, gap: 6 }}>
        {bar('80%', p.label)}
        {bar('50%', p.secondary)}
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <View style={{ flex: 1, height: 22, borderRadius: 11, backgroundColor: p.accent }} />
        <View style={{ flex: 1, height: 22, borderRadius: 11, backgroundColor: p.fill }} />
      </View>
    </View>
  );
}
