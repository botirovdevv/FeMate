import type { Category, Transaction } from '@femate/shared';
import { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { SectionTitle } from '@/components/slate';
import { TxRow } from '@/components/TxRow';
import { Chip, ErrorRow, Text } from '@/components/ui';
import { categoryIcon } from '@/lib/categories';
import { useCurrency } from '@/lib/currency';
import { categoryLabel, formatAmount, formatMoney } from '@/lib/format';
import { useAllTransactions } from '@/lib/queries';
import { useTheme } from '@/theme';
import { longDay, t, useT, type Lang } from '@/i18n';
import { CountUp } from '@/components/motion';

function dayTitle(d: Date, lang: Lang, now = new Date()) {
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === now.toDateString()) return t('Today', undefined, lang);
  if (d.toDateString() === y.toDateString()) return t('Yesterday', undefined, lang);
  return longDay(d, lang);
}

export default function Transactions() {
  const { t: tr, lang } = useT();
  const cur = useCurrency();
  const { c } = useTheme();
  const txs = useAllTransactions();
  const [filter, setFilter] = useState<Category | 'all'>('all');

  const cats = useMemo(() => [...new Set((txs.data?.items ?? []).map((t) => t.category))], [txs.data]);
  const groups = useMemo(() => {
    const map = new Map<string, { title: string; total: number; items: Transaction[] }>();
    for (const t of txs.data?.items ?? []) {
      if (filter !== 'all' && t.category !== filter) continue;
      const d = new Date(t.occurredAt);
      const k = d.toDateString();
      const g = map.get(k) ?? { title: dayTitle(d, lang), total: 0, items: [] };
      g.items.push(t);
      if (t.direction === 'out' && t.category !== 'transfer') g.total += t.amount;
      map.set(k, g);
    }
    return [...map.values()];
  }, [txs.data, filter, lang]);

  const shownOut = groups.reduce((n, g) => n + g.total, 0);
  return (
    <Screen
      title={t('Transactions')}
      refreshing={txs.isRefetching}
      onRefresh={() => void txs.refetch()}
      back
      hero={
        <View style={{ gap: 2 }}>
          <Text variant="footnote" color="rgba(255,255,255,0.56)" style={{ fontSize: 14 }}>
            {filter === 'all' ? t('Spent in this list') : t('Spent on: {category}', { category: categoryLabel[filter] })}
          </Text>
          <CountUp
            variant="largeTitle"
            color="#FFFFFF"
            tabular
            style={{ fontSize: 40, lineHeight: 48, letterSpacing: -1 }}
            numberOfLines={1}
            adjustsFontSizeToFit
            value={shownOut}
            format={(n) => formatMoney(n, cur)}
          />
        </View>
      }
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -20 }}>
        <View style={{ width: 12 }} />
        <Chip label={t('All')} selected={filter === 'all'} onPress={() => setFilter('all')} />
        {cats.map((cat) => (
          <Chip key={cat} label={categoryLabel[cat]} icon={categoryIcon[cat]} selected={filter === cat} onPress={() => setFilter(cat)} />
        ))}
        <View style={{ width: 12 }} />
      </ScrollView>

      {txs.isLoading ? <ActivityIndicator color={c.secondary} style={{ paddingVertical: 24 }} /> : null}
      {txs.isError ? <ErrorRow message={t('Couldn’t load your transactions.')} onRetry={() => void txs.refetch()} /> : null}
      {!txs.isLoading && groups.length === 0 && !txs.isError ? (
        <Text variant="callout" color="secondary" style={{ textAlign: 'center', paddingVertical: 24 }}>
          {t('Nothing here yet.')}
        </Text>
      ) : null}

      {groups.map((g) => (
        <View key={g.title}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <SectionTitle title={g.title} />
            {g.total > 0 ? (
              <Text variant="footnote" color="secondary" tabular>
                −{formatAmount(g.total, cur)}
              </Text>
            ) : null}
          </View>
          {g.items.map((tx, i) => (
            <TxRow key={tx.id} tx={tx} last={i === g.items.length - 1} />
          ))}
        </View>
      ))}
      {txs.data?.nextCursor ? (
        <Text variant="footnote" color="secondary" style={{ textAlign: 'center' }}>
          {tr('Showing your latest {n}. Older ones are in Insights.', { n: txs.data.items.length })}
        </Text>
      ) : null}
    </Screen>
  );
}
