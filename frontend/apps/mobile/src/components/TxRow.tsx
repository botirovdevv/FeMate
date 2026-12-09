import type { Transaction } from '@femate/shared';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Alert, Platform, View } from 'react-native';
import ReanimatedSwipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import { t as tGlobal, useT } from '@/i18n';
import { errorMessage } from '@/lib/api';
import { categoryIcon } from '@/lib/categories';
import { useCurrency } from '@/lib/currency';
import { formatAmount, formatMoney } from '@/lib/format';
import { useDeleteTransaction } from '@/lib/queries';
import { useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';
import { toast } from './Toast';
import { haptic, PressableScale, Text } from './ui';

/** "Today, 20:32", "Yesterday, 22:10", "5 Dec, 16:45" (reference list). */
function when(iso: string, lang: string) {
  const d = new Date(iso);
  const now = new Date();
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (d.toDateString() === now.toDateString()) return `${tGlobal('Today')}, ${hm}`;
  if (d.toDateString() === y.toDateString()) return `${tGlobal('Yesterday')}, ${hm}`;
  return `${d.toLocaleDateString(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'short' })}, ${hm}`;
}

/** Expenses the user typed or said can be deleted (the server refuses the rest). */
export const canDelete = (tx: Transaction) =>
  (tx.source === 'manual' || tx.source === 'voice') && tx.direction === 'out' && tx.category !== 'transfer' && !tx.familyId;

export function ask(title: string, message: string, action: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: tGlobal('Cancel'), style: 'cancel' },
    { text: action, style: 'destructive', onPress: onYes },
  ]);
}

/**
 * A transaction row (reference list): round grey icon, name and time, amount on the right. Swipe left for
 * full-height Edit and Delete blocks.
 */
export function TxRow({ tx, last }: { tx: Transaction; last?: boolean }) {
  const { c, dark } = useTheme();
  const { t, lang } = useT();
  const cur = useCurrency();
  const del = useDeleteTransaction();
  const swipe = useRef<SwipeableMethods>(null);
  const income = tx.direction === 'in' && tx.category !== 'transfer';
  const deletable = canDelete(tx);

  const edit = () => {
    swipe.current?.close();
    router.push({ pathname: '/transaction/[id]', params: { id: tx.id } });
  };
  const remove = () =>
    ask(t('Delete this expense?'), t('{amount} goes back to your account.', { amount: formatMoney(tx.amount, cur) }), t('Delete'), () => {
      del.mutate(tx.id, {
        onSuccess: () => {
          haptic('success');
          toast({
            title: t('Expense deleted'),
            subtitle: t('{amount} is back in your account.', { amount: formatMoney(tx.amount, cur) }),
            icon: 'trash',
          });
        },
        onError: (e) => {
          swipe.current?.close();
          toast({ title: t('Couldn’t delete it'), subtitle: errorMessage(e), tone: 'danger' });
        },
      });
    });

  const action = (icon: IconName, label: string, bg: string, onPress: () => void) => (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      scaleTo={0.96}
      style={{ width: 84, flex: 1, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', gap: 6 }}
    >
      <Icon name={icon} size={22} color="#FFFFFF" />
      <Text style={{ color: '#FFFFFF', fontSize: 13 }} weight="600">
        {label}
      </Text>
    </PressableScale>
  );

  return (
    <ReanimatedSwipeable
      ref={swipe}
      friction={1.6}
      rightThreshold={40}
      overshootRight={false}
      onSwipeableWillOpen={() => haptic('light')}
      renderRightActions={() => (
        <View style={{ flexDirection: 'row' }}>
          {action('edit', t('Edit'), dark ? '#3A3A3C' : '#111111', edit)}
          {deletable ? action('trash', t('Delete'), c.danger, remove) : null}
        </View>
      )}
    >
      <PressableScale
        onPress={edit}
        onLongPress={() => swipe.current?.openRight()}
        hapticOnPress={false}
        scaleTo={0.99}
        accessibilityRole="button"
        accessibilityLabel={`${tx.description}, ${tx.direction === 'in' ? '+' : '−'}${formatMoney(tx.amount, cur)}`}
        accessibilityHint={t('Opens edit. Swipe left for more.')}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          backgroundColor: c.bg,
          opacity: del.isPending ? 0.4 : 1,
        }}
      >
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={income ? 'plus' : categoryIcon[tx.category]} size={20} color={c.label} />
        </View>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            paddingVertical: 14,
            borderBottomWidth: last ? 0 : 1,
            borderBottomColor: c.separator,
          }}
        >
          <View style={{ flex: 1, gap: 3 }}>
            <Text variant="callout" weight="500" numberOfLines={1} style={{ fontSize: 16 }}>
              {tx.description}
            </Text>
            <Text variant="footnote" color="secondary" numberOfLines={1}>
              {when(tx.occurredAt, lang)}
              {tx.familyId ? ` · ${t('Family')}` : ''}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 2 }}>
            <Text
              variant="callout"
              weight="600"
              tabular
              color={income ? c.positive : tx.category === 'transfer' ? c.secondary : c.label}
              style={{ fontSize: 16 }}
            >
              {tx.direction === 'in' ? '+' : tx.category === 'transfer' ? '' : '−'}
              {formatAmount(tx.amount, cur)}
            </Text>
            {tx.original ? (
              <Text variant="footnote" color="secondary" tabular>
                {formatMoney(tx.original.amount, tx.original.currency)}
              </Text>
            ) : null}
          </View>
        </View>
      </PressableScale>
    </ReanimatedSwipeable>
  );
}
