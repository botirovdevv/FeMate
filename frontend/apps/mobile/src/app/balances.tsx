import type { Account } from '@femate/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { HeroShell } from '@/components/hero';
import { Icon, type IconName } from '@/components/Icon';
import { KeyboardInput } from '@/components/KeyboardScreen';
import { Button, font, haptic, Text } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { useCurrency } from '@/lib/currency';
import { formatMoney, formatWhole, parseWhole } from '@/lib/format';
import { useAccounts, useSetBalance } from '@/lib/queries';
import { space, useTheme } from '@/theme';
import { msg, useT } from '@/i18n';

const ROWS: { type: Account['type']; label: string; hint: string; icon: IconName }[] = [
  { type: 'card', label: msg('On your card'), hint: msg('What your bank app shows for the card you spend from.'), icon: 'card' },
  { type: 'cash', label: msg('Cash in your wallet'), hint: msg('Count it roughly. You can correct it any time.'), icon: 'cash' },
  { type: 'savings', label: msg('Already saved'), hint: msg('Money you keep aside and don’t spend.'), icon: 'savings' },
];

// After connecting the bank: the user's real starting money, so FeMate starts from the truth instead of zero.
export default function StartingBalances() {
  const { t } = useT();
  const cur = useCurrency();
  const { c } = useTheme();
  const accounts = useAccounts();
  const setBalance = useSetBalance();
  const [values, setValues] = useState<Record<Account['type'], number>>({ card: 0, cash: 0, savings: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const total = values.card + values.cash + values.savings;
  // Start from what the accounts already hold (opened again from Home, a blank field must not zero an account).
  const [loaded, setLoaded] = useState(false);
  if (!loaded && accounts.data) {
    setLoaded(true);
    const of = (t: Account['type']) => Math.max(0, accounts.data.find((a) => a.type === t)?.balance ?? 0);
    setValues({ card: of('card'), cash: of('cash'), savings: of('savings') });
  }

  const save = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      // One at a time: each call records its own "Starting balance" row.
      for (const r of ROWS) {
        const now = accounts.data?.find((a) => a.type === r.type)?.balance ?? 0;
        if (values[r.type] !== now) await setBalance.mutateAsync({ account: r.type, balance: values[r.type] });
      }
      haptic('success');
      router.replace('/(tabs)');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <HeroShell
      back={router.canGoBack() ? () => router.back() : undefined}
      title={t('How much do you have right now?')}
      subtitle={t('FeMate starts from your real money. Nothing is charged; these are just your starting numbers.')}
      footer={
        <View style={{ gap: space.sm }}>
          {error ? (
            <Text variant="footnote" color="danger">
              {error}
            </Text>
          ) : null}
          <Button title={total > 0 ? t('Start with {amount}', { amount: formatMoney(total, cur) }) : t('Continue')} onPress={save} loading={busy} />
          <Button title={t('Skip for now')} variant="plain" size="medium" onPress={() => router.replace('/(tabs)')} disabled={busy} />
        </View>
      }
    >
      {ROWS.map((r) => (
        <View key={r.type} style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={r.icon} size={17} color={c.label} />
            </View>
            <Text variant="callout" weight="600">
              {t(r.label)}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 60, borderRadius: 16, paddingHorizontal: 16, backgroundColor: c.fill }}>
            <KeyboardInput
              accessibilityLabel={t(r.label)}
              value={values[r.type] ? formatWhole(values[r.type], cur) : ''}
              placeholder="0"
              placeholderTextColor={c.chevron}
              onChangeText={(v) => setValues((x) => ({ ...x, [r.type]: parseWhole(v, cur) }))}
              keyboardType="number-pad"
              style={[{ flex: 1, minWidth: 0, height: 58, fontSize: 26, letterSpacing: -0.6, color: c.label, fontVariant: ['tabular-nums'], padding: 0 }, font('700')]}
            />
            <Text variant="headline" color="secondary" weight="600">
              {cur}
            </Text>
          </View>
          <Text variant="footnote" color="secondary">
            {t(r.hint)}
          </Text>
        </View>
      ))}
    </HeroShell>
  );
}
