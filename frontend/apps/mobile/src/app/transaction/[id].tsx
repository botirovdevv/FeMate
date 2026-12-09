import { CATEGORIES, type Category } from '@femate/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Notice, PillButton, SheetBody, TextField, useSlate } from '@/components/slate';
import { toast } from '@/components/Toast';
import { ask, canDelete } from '@/components/TxRow';
import { haptic, PressableScale, Text } from '@/components/ui';
import { useT } from '@/i18n';
import { errorMessage } from '@/lib/api';
import { categoryIcon } from '@/lib/categories';
import { useCurrency } from '@/lib/currency';
import { categoryLabel, formatMoney, formatTime } from '@/lib/format';
import { useAllTransactions, useDeleteTransaction, useTransactions, useUpdateTransaction } from '@/lib/queries';

// Edit sheet for one transaction: its name and category. The amount never changes here; typed or spoken
// expenses can also be deleted, which puts the money back.
export default function EditTransaction() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useT();
  const s = useSlate();
  const cur = useCurrency();
  const recent = useTransactions();
  const all = useAllTransactions();
  const tx = [...(recent.data?.items ?? []), ...(all.data?.items ?? [])].find((x) => x.id === id);
  const update = useUpdateTransaction();
  const del = useDeleteTransaction();
  const [name, setName] = useState<string | null>(null);
  const [cat, setCat] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!tx) {
    return (
      <SheetBody title={t('Transaction')}>
        <Notice text={t('That transaction doesn’t exist.')} />
      </SheetBody>
    );
  }
  const description = name ?? tx.description;
  const category = cat ?? tx.category;
  const changed = description.trim() !== tx.description || category !== tx.category;

  const save = () => {
    setError(null);
    update.mutate(
      {
        id: tx.id,
        ...(description.trim() !== tx.description ? { description: description.trim() } : {}),
        ...(category !== tx.category ? { category } : {}),
      },
      {
        onSuccess: () => {
          haptic('success');
          toast({ title: t('Saved'), subtitle: `${description.trim()} · ${categoryLabel[category]}` });
          router.back();
        },
        onError: (e) => setError(errorMessage(e)),
      },
    );
  };
  const remove = () =>
    ask(t('Delete this expense?'), t('{amount} goes back to your account.', { amount: formatMoney(tx.amount, cur) }), t('Delete'), () => {
      setError(null);
      del.mutate(tx.id, {
        onSuccess: () => {
          haptic('success');
          toast({
            title: t('Expense deleted'),
            subtitle: t('{amount} is back in your account.', { amount: formatMoney(tx.amount, cur) }),
            icon: 'trash',
          });
          router.back();
        },
        onError: (e) => setError(errorMessage(e)),
      });
    });

  return (
    <SheetBody
      title={`${tx.direction === 'in' ? '+' : '−'}${formatMoney(tx.amount, cur)}`}
      note={`${formatTime(tx.occurredAt)} · ${t('The amount can’t be changed.')}`}
    >
      <TextField label={t('Name')} value={description} onChange={setName} maxLength={200} />
      {tx.category === 'transfer' ? null : (
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 14, color: s.text }} weight="600">
            {t('Category')}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORIES.filter((x) => x !== 'transfer').map((x) => {
              const on = x === category;
              return (
                <PressableScale
                  key={x}
                  onPress={() => setCat(x)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    height: 38,
                    paddingHorizontal: 12,
                    borderRadius: 19,
                    backgroundColor: on ? s.primary : s.secondaryBg,
                  }}
                >
                  <Icon name={categoryIcon[x]} size={16} color={on ? s.onPrimary : s.text} />
                  <Text style={{ fontSize: 13.5, color: on ? s.onPrimary : s.text }} weight="600">
                    {categoryLabel[x]}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
        </View>
      )}
      {error ? <Notice text={error} /> : null}
      <View style={{ gap: 10 }}>
        <PillButton title={t('Save')} onPress={save} loading={update.isPending} disabled={!changed || !description.trim()} />
        {canDelete(tx) ? (
          <PillButton title={t('Delete expense')} icon="trash" variant="danger" onPress={remove} loading={del.isPending} />
        ) : null}
      </View>
    </SheetBody>
  );
}
