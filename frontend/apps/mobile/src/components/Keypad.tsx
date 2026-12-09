import { View } from 'react-native';

import { useT } from '@/i18n';
import { useTheme } from '@/theme';
import { Icon } from './Icon';
import { PressableScale, Text } from './ui';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;

/** In-app number pad (3×4 grey rounded keys). Edits a plain digit string; `maxLength` caps it. */
export function Keypad({ value, onChange, maxLength = 12 }: { value: string; onChange: (v: string) => void; maxLength?: number }) {
  const { c } = useTheme();
  const { t } = useT();
  const press = (k: (typeof KEYS)[number]) => {
    if (k === 'del') onChange(value.slice(0, -1));
    else if (value.length < maxLength) onChange(value === '0' ? k : value + k);
  };
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {KEYS.map((k, i) => (
        <View key={i} style={{ width: '31.8%' }}>
          {k === '' ? (
            <View style={{ height: 50 }} />
          ) : (
            <PressableScale
              onPress={() => press(k)}
              onLongPress={k === 'del' ? () => onChange('') : undefined}
              accessibilityRole="keyboardkey"
              accessibilityLabel={k === 'del' ? t('Delete') : k}
              scaleTo={0.94}
              style={{ height: 50, borderRadius: 14, backgroundColor: c.keypad, alignItems: 'center', justifyContent: 'center' }}
            >
              {k === 'del' ? (
                <Icon name="backspace" size={22} color={c.label} />
              ) : (
                <Text variant="title2" weight="500">
                  {k}
                </Text>
              )}
            </PressableScale>
          )}
        </View>
      ))}
    </View>
  );
}
