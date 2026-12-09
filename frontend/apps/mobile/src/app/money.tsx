import type { Account } from '@femate/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { toast } from '@/components/Toast';
import { Button, Chip, font, haptic, PressableScale, Segmented, Text } from '@/components/ui';
import { errorMessage, usingMock } from '@/lib/api';
import { useCurrency } from '@/lib/currency';
import { amountInputValue, formatAmount, formatMoney, parseAmountInput } from '@/lib/format';
import { useKeyboardHeight } from '@/lib/useKeyboardHeight';
import { useAccounts, useCard, useDeposit, useSetBalance, useTransfer } from '@/lib/queries';
import { space, useTheme } from '@/theme';
import { useT } from '@/i18n';

type Mode = 'add' | 'move' | 'set';
type AccountType = Account['type'];

const ACCOUNT_ICON: Record<AccountType, IconName> = { card: 'card', savings: 'savings', cash: 'cash' };
const TYPES: AccountType[] = ['card', 'cash', 'savings'];

// Common moves, one tap each.
// t('ATM withdrawal') t('Savings → card') t('Card → savings') t('Cash → card') t('Salary') t('Gift') t('Sold something')
const SHORTCUTS: { label: string; icon: IconName; from: AccountType; to: AccountType }[] = [
  { label: 'ATM withdrawal', icon: 'cash', from: 'card', to: 'cash' },
  { label: 'Savings → card', icon: 'card', from: 'savings', to: 'card' },
  { label: 'Card → savings', icon: 'savings', from: 'card', to: 'savings' },
  { label: 'Cash → card', icon: 'bank', from: 'cash', to: 'card' },
];

const ADD_NOTES: Record<AccountType, string[]> = {
  card: [],
  cash: ['Salary', 'Gift', 'Sold something'],
  savings: ['Salary', 'Gift'],
};

function AccountPicker({
  value,
  onChange,
  accounts,
  exclude,
}: {
  value: AccountType;
  onChange: (t: AccountType) => void;
  accounts: Account[];
  exclude?: AccountType;
}) {
  const { c } = useTheme();
  const { t: tr } = useT();
  const cur = useCurrency();
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {TYPES.map((t) => {
        const a = accounts.find((x) => x.type === t);
        const on = t === value;
        const off = t === exclude;
        // PressableScale's style lands inside its Pressable, so a wrapper takes the row's space.
        return (
          <View key={t} style={{ flex: 1 }}>
            <PressableScale
              accessibilityRole="radio"
              accessibilityState={{ checked: on, disabled: off }}
              accessibilityLabel={tr(a?.name ?? t)}
              disabled={off}
              onPress={() => {
                haptic('light');
                onChange(t);
              }}
              style={{
                flexGrow: 1,
                padding: 14,
                gap: 8,
                borderRadius: 20,
                borderWidth: 2,
                borderColor: on ? c.accent : 'transparent',
                backgroundColor: c.card,
                opacity: off ? 0.4 : 1,
              }}
            >
              <Icon name={ACCOUNT_ICON[t]} size={20} color={c.label} />
              <View>
                <Text variant="caption" color="secondary" numberOfLines={1}>
                  {tr(a?.name ?? t)}
                </Text>
                <Text variant="callout" weight="600" tabular numberOfLines={1} adjustsFontSizeToFit>
                  {formatAmount(a?.balance ?? 0, cur)}
                </Text>
              </View>
            </PressableScale>
          </View>
        );
      })}
    </View>
  );
}

export default function MoneySheet() {
  const { t } = useT();
  const cur = useCurrency();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const kb = useKeyboardHeight();
  const params = useLocalSearchParams<{ mode?: Mode; account?: AccountType; from?: AccountType; to?: AccountType }>();
  const accounts = useAccounts().data ?? [];
  const sandbox = useCard().data?.sandbox ?? true;
  const deposit = useDeposit();
  const transfer = useTransfer();
  const setBalance = useSetBalance();

  const [mode, setMode] = useState<Mode>(params.mode ?? 'add');
  const [to, setTo] = useState<AccountType>(params.to ?? params.account ?? 'card');
  const [from, setFrom] = useState<AccountType>(params.from ?? 'card');
  const [moveTo, setMoveTo] = useState<AccountType>(params.to ?? 'cash');
  const [target, setTarget] = useState<AccountType>(params.account ?? 'cash');
  const [text, setText] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadedSet, setLoadedSet] = useState(false);

  const balanceOf = (t: AccountType) => accounts.find((a) => a.type === t)?.balance ?? 0;
  // Account names come from the server in English (Card, Cash, Savings); custom names pass through t() unchanged.
  // msg('Cash') msg('card') msg('cash') msg('savings')
  const nameOf = (acc: AccountType) => t(accounts.find((a) => a.type === acc)?.name ?? acc);
  const amount = parseAmountInput(text, cur);

  // t("Set balance") starts from what the app thinks is there (adjusting state during render, once).
  if (mode === 'set' && !loadedSet && accounts.length) {
    setLoadedSet(true);
    setText(amountInputValue(balanceOf(target), cur));
  }

  const busy = deposit.isPending || transfer.isPending || setBalance.isPending;
  const tooMuch = mode === 'move' && amount > balanceOf(from);
  const canSubmit = mode === 'set' ? text.trim() !== '' : amount > 0 && !tooMuch && (mode !== 'move' || from !== moveTo);

  const submit = async () => {
    setError(null);
    try {
      if (mode === 'add') await deposit.mutateAsync({ to, amount, ...(note ? { description: t(note) } : {}) });
      else if (mode === 'move') await transfer.mutateAsync({ from, to: moveTo, amount });
      else await setBalance.mutateAsync({ account: target, balance: amount });
      haptic('success');
      toast({
        title:
          mode === 'add'
            ? t('Added {amount}', { amount: formatMoney(amount, cur) })
            : mode === 'move'
              ? t('Moved {amount}', { amount: formatMoney(amount, cur) })
              : t('Balance updated'),
        subtitle: t('Your balances are up to date.'),
      });
      // Opened from a link, there's nothing to go back to.
      if (router.canGoBack()) router.back();
      else router.replace('/(tabs)');
    } catch (e) {
      haptic('warning');
      setError(errorMessage(e));
    }
  };

  const pickFrom = (acc: AccountType) => {
    setFrom(acc);
    if (acc === moveTo) setMoveTo(TYPES.find((x) => x !== acc)!);
  };

  const title = { add: t('Add money'), move: t('Move money'), set: t('Update balance') }[mode];
  const buttonTitle =
    mode === 'add'
      ? amount > 0
        ? t('Add {amount} to {account}', { amount: formatMoney(amount, cur), account: nameOf(to) })
        : t('Add to {account}', { account: nameOf(to) })
      : mode === 'move'
        ? amount > 0
          ? t('Move {amount}', { amount: formatMoney(amount, cur) })
          : t('Move')
        : t('Set {account} to {amount}', { account: nameOf(target), amount: formatMoney(amount, cur) });

  let hint: string;
  if (mode === 'add') {
    hint =
      to === 'card'
        ? sandbox || usingMock
          ? t('Sandbox top-up: no real card is charged. The money is spendable with your FeMate card right away.')
          : t('The amount is added to your card balance.')
        : to === 'cash'
          ? t('Cash you got from outside your accounts, like salary paid in cash or a gift. Taking cash from an ATM is a move, not this.')
          : t('Money paid straight into Savings from outside.');
  } else if (mode === 'move') {
    hint = t('Only between your own accounts. It’s not counted as spending.');
  } else {
    const diff = amount - balanceOf(target);
    hint =
      diff === 0
        ? target === 'cash'
          ? t('Count what’s really in your wallet and type it here.')
          : t('Count what’s really in {account} and type it here.', { account: nameOf(target) })
        : t('That’s {diff}. FeMate records the difference as a correction, not as spending.', { diff: `${diff > 0 ? '+' : '−'}${formatMoney(Math.abs(diff), cur)}` });
  }

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: c.sheet }}
      contentContainerStyle={{ paddingTop: space.xxl + 4, paddingHorizontal: space.xxl, paddingBottom: insets.bottom + 24 + kb, gap: space.xl }}
    >
        <Text variant="title" accessibilityRole="header">
        {title}
      </Text>

      <Segmented<Mode>
        options={[
          { value: 'add', label: t('Add') },
          { value: 'move', label: t('Move') },
          { value: 'set', label: t('Set balance') },
        ]}
        value={mode}
        onChange={(m) => {
          setMode(m);
          setError(null);
          setNote(null);
          if (m === 'set') setText(amountInputValue(balanceOf(target), cur));
          else if (mode === 'set') setText('');
        }}
      />

      {mode === 'add' ? (
        <View style={{ gap: 8 }}>
          <Text variant="footnote" color="secondary" weight="600">
            {t('To')}
          </Text>
          <AccountPicker value={to} onChange={(t) => (setTo(t), setNote(null))} accounts={accounts} />
        </View>
      ) : null}

      {mode === 'move' ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SHORTCUTS.map((s) => (
              <Chip
                key={s.label}
                label={t(s.label)}
                icon={s.icon}
                selected={from === s.from && moveTo === s.to}
                onPress={() => {
                  setFrom(s.from);
                  setMoveTo(s.to);
                }}
              />
            ))}
          </View>
          <View style={{ gap: 8 }}>
            <Text variant="footnote" color="secondary" weight="600">
              {t('From')}
            </Text>
            <AccountPicker value={from} onChange={pickFrom} accounts={accounts} />
          </View>
          <View style={{ gap: 8 }}>
            <Text variant="footnote" color="secondary" weight="600">
              {t('To')}
            </Text>
            <AccountPicker value={moveTo} onChange={setMoveTo} accounts={accounts} exclude={from} />
          </View>
        </>
      ) : null}

      {mode === 'set' ? (
        <View style={{ gap: 8 }}>
          <Text variant="footnote" color="secondary" weight="600">
            {t('Account')}
          </Text>
          <AccountPicker
            value={target}
            onChange={(t) => {
              setTarget(t);
              setText(amountInputValue(balanceOf(t), cur));
            }}
            accounts={accounts}
          />
        </View>
      ) : null}

      <View style={{ gap: 8 }}>
        <Text variant="footnote" color="secondary" weight="600" style={{ textAlign: 'center' }}>
          {mode === 'set' ? t('What’s in {account} right now', { account: nameOf(target) }) : t('Amount')}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 8, paddingVertical: 6 }}>
          <TextInput
            accessibilityLabel={t("Amount")}
            value={text}
            onChangeText={(t) => {
              setText(t);
              setError(null);
            }}
            placeholder="0"
            placeholderTextColor={c.secondary}
            keyboardType="decimal-pad"
            autoFocus={mode !== 'set'}
            selectTextOnFocus
            style={[
              { minWidth: 60, maxWidth: '80%', textAlign: 'center', fontSize: 48, letterSpacing: -1, color: c.label, fontVariant: ['tabular-nums'], padding: 0 },
              font('600'),
            ]}
          />
          <Text variant="title2" color="secondary" weight="500">
            {cur}
          </Text>
        </View>
        {mode === 'move' ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <Text variant="footnote" color={tooMuch ? 'danger' : 'secondary'} style={{ flex: 1 }}>
              {tooMuch
                ? t('More than you have in {account}: {amount}', { account: nameOf(from), amount: formatMoney(balanceOf(from), cur) })
                : t('Available in {account}: {amount}', { account: nameOf(from), amount: formatMoney(balanceOf(from), cur) })}
            </Text>
            {balanceOf(from) > 0 ? (
              <Button title={t("All")} size="small" variant="tinted" onPress={() => setText(amountInputValue(balanceOf(from), cur))} />
            ) : null}
          </View>
        ) : null}
        {mode === 'add' && ADD_NOTES[to].length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 4 }}>
            {ADD_NOTES[to].map((n) => (
              <Chip key={n} label={t(n)} selected={note === n} onPress={() => setNote(note === n ? null : n)} />
            ))}
          </View>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Icon name="info" size={18} color={c.secondary} />
        <Text variant="footnote" color="secondary" style={{ flex: 1 }}>
          {hint}
        </Text>
      </View>

      {error ? (
        <Text variant="footnote" color="danger">
          {error}
        </Text>
      ) : null}

      <Button title={buttonTitle} onPress={submit} loading={busy} disabled={!canSubmit || busy} />
    </ScrollView>
  );
}
