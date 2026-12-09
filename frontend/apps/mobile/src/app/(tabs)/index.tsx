import { CURRENCY_INFO } from '@femate/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';
import Animated, {
  Extrapolation,
  FadeInDown,
  interpolate,
  ReduceMotion,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FamilySummary } from '@/components/FamilySummary';
import { GlassButton, HeroGradient } from '@/components/hero';
import { Icon, type IconName } from '@/components/Icon';
import { InsightCard } from '@/components/InsightCard';
import { MoneyCountUp } from '@/components/MoneyCountUp';
import { TAB_BAR_SPACE } from '@/components/PillTabBar';
import { Skeleton, SkeletonRow } from '@/components/Skeleton';
import { SectionTitle } from '@/components/slate';
import { StackedCard } from '@/components/StackedCard';
import { TxRow } from '@/components/TxRow';
import { Banner, ErrorRow, PressableScale, ProgressBar, Text } from '@/components/ui';
import { useT } from '@/i18n';
import { useCurrency } from '@/lib/currency';
import { formatAmount, formatMoney } from '@/lib/format';
import { useAccounts, useActions, useCard, useDailySummary, useFamily, useInsight, useMe, useTransactions } from '@/lib/queries';
import { useTheme } from '@/theme';

// Home after the reference: the balance hero (avatar, card, bell), round-pill actions, what needs you, today's
// limit, the family budget and the latest transactions. The hero folds into a compact bar as you scroll.
export default function Home() {
  const cur = useCurrency();
  const { c } = useTheme();
  const { t, tn } = useT();
  const insets = useSafeAreaInsets();
  const me = useMe();
  const accounts = useAccounts();
  const summary = useDailySummary();
  const insight = useInsight();
  const txs = useTransactions();
  const pending = useActions('pending');
  const card = useCard();
  const family = useFamily();
  const [heroH, setHeroH] = useState(400);

  const refreshing = accounts.isRefetching || summary.isRefetching || txs.isRefetching;
  const refresh = () =>
    void Promise.all([accounts.refetch(), summary.refetch(), txs.refetch(), pending.refetch(), insight.refetch(), family.refetch()]);

  const total = (accounts.data ?? []).reduce((n, a) => n + a.balance, 0);
  const noMoneyYet = !!accounts.data && accounts.data.every((a) => a.balance === 0) && txs.data?.items.length === 0;
  const cashBelowZero = (accounts.data?.find((a) => a.type === 'cash')?.balance ?? 0) < 0;
  const s = summary.data;
  const over = s ? s.remainingToday < 0 : false;
  const pendingCount = pending.data?.length ?? 0;
  const firstPending = pending.data?.[0];
  const familyWaiting = family.data?.role === 'manager' ? family.data.requests.filter((r) => r.status === 'pending').length : 0;
  const theCard = card.data?.card;
  const info = CURRENCY_INFO[cur];
  const money = (n: number) => formatMoney(n, cur);

  // The compact bar fades in as the hero scrolls away; the hero fades and lags behind a little.
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    y.value = e.contentOffset.y;
  });
  const compact = useAnimatedStyle(() => {
    const p = interpolate(y.value, [heroH - 210, heroH - 130], [0, 1], Extrapolation.CLAMP);
    return { opacity: p, transform: [{ translateY: (1 - p) * -10 }] };
  });
  const heroFade = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [0, heroH - 170], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(y.value, [0, heroH], [0, heroH * 0.35], Extrapolation.CLAMP) }],
  }));

  const initials = (me.data?.name ?? '')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const avatar = (size: number) => (
    <PressableScale
      onPress={() => router.push('/settings')}
      accessibilityRole="button"
      accessibilityLabel={t('Profile and settings')}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ fontSize: size * 0.38, color: c.onBrand }} weight="700">
        {initials || '·'}
      </Text>
    </PressableScale>
  );
  const headerIcons = (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <GlassButton icon="card" label={t('FeMate card')} onPress={() => router.push('/card')} />
      <GlassButton icon="bell" label={t('Agent')} badge={pendingCount || undefined} onPress={() => router.push('/(tabs)/activity')} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.secondary} />}
        contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE + 28 }}
      >
        {/* Hero */}
        <View onLayout={(e) => setHeroH(e.nativeEvent.layout.height)} style={{ borderBottomLeftRadius: 32, borderBottomRightRadius: 32, overflow: 'hidden' }}>
          <HeroGradient style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <Animated.View style={[{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 20 }, heroFade]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              {avatar(44)}
              {headerIcons}
            </View>

            <PressableScale
              onPress={() => router.push('/balances')}
              accessibilityRole="button"
              accessibilityLabel={t('Balance')}
              hapticOnPress={false}
              style={{ alignItems: 'center', marginTop: 26, gap: 2 }}
            >
              <Text variant="callout" color="rgba(255,255,255,0.6)">
                {t('Balance')}
              </Text>
              {accounts.data ? (
                <MoneyCountUp
                  value={total}
                  format={(n) => (info.symbolFirst ? money(n) : formatAmount(n, cur))}
                  suffix={info.symbolFirst ? undefined : info.symbol}
                  dimColor="rgba(255,255,255,0.45)"
                  style={{ color: '#FFFFFF', fontSize: 52, lineHeight: 60, fontWeight: '700', letterSpacing: -2 }}
                />
              ) : accounts.isError ? (
                <Text variant="callout" color="rgba(255,255,255,0.6)" style={{ height: 60, lineHeight: 60 }}>
                  {t('Couldn’t load your balances.')}
                </Text>
              ) : (
                <View style={{ height: 60, justifyContent: 'center' }}>
                  <Skeleton onHero width={230} height={46} radius={12} />
                </View>
              )}
            </PressableScale>

            <View style={{ alignItems: 'center', marginTop: 8, minHeight: 30 }}>
              {s ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    paddingHorizontal: 12,
                    height: 30,
                    borderRadius: 15,
                    backgroundColor: c.glass,
                    borderWidth: 1,
                    borderColor: c.glassEdge,
                  }}
                >
                  <Icon name={over ? 'arrowDownRight' : 'arrowUpRight'} size={14} color={over ? '#F5B65C' : c.brand} strokeWidth={2.4} />
                  <Text variant="footnote" weight="600" tabular color="#FFFFFF">
                    {formatAmount(Math.abs(s.remainingToday), cur)}{' '}
                    <Text variant="footnote" color="rgba(255,255,255,0.6)">
                      {over ? t('over today’s limit') : t('left to spend today')}
                    </Text>
                  </Text>
                </View>
              ) : summary.isLoading ? (
                <Skeleton onHero width={170} height={30} radius={15} />
              ) : null}
            </View>

            <View style={{ marginTop: 22 }}>
              <StackedCard
                lastFour={theCard?.lastFour}
                expiry={theCard ? `${theCard.expMonth} / ${theCard.expYear.slice(-2)}` : undefined}
                network={theCard?.network}
                frozen={theCard?.frozen}
                onPress={() => router.push('/card')}
              />
            </View>
          </Animated.View>
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 18 }}>
          {/* Deposit · swap · Withdraw, as in the reference, mapped to FeMate's money actions */}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <ActionPill icon="arrowUpRight" label={t('Add money')} onPress={() => router.push({ pathname: '/money', params: { mode: 'add' } })} />
            <PressableScale
              onPress={() => router.push({ pathname: '/money', params: { mode: 'move' } })}
              accessibilityRole="button"
              accessibilityLabel={t('Move')}
              style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="swap" size={20} color={c.label} />
            </PressableScale>
            <ActionPill
              icon="arrowDownRight"
              label={t('Fix cash')}
              onPress={() => router.push({ pathname: '/money', params: { mode: 'set', account: 'cash' } })}
            />
          </View>

          {firstPending || familyWaiting || noMoneyYet || cashBelowZero ? (
            <Animated.View entering={FadeInDown.reduceMotion(ReduceMotion.System)} style={{ gap: 10 }}>
              {firstPending ? (
                <Banner
                  tone="warn"
                  icon="shieldAlert"
                  title={
                    firstPending.type === 'transfer_to_savings'
                      ? t('Move {amount} to Savings?', { amount: formatMoney(firstPending.amount ?? 0, cur) })
                      : t('Set a food budget?')
                  }
                  subtitle={t('Waiting for your approval')}
                  onPress={() => router.push({ pathname: '/action/[id]', params: { id: firstPending.id } })}
                />
              ) : null}
              {familyWaiting ? (
                <Banner
                  tone="warn"
                  icon="family"
                  title={tn('{n} family request waiting|{n} family requests waiting', familyWaiting)}
                  subtitle={t('Tap to approve or decline.')}
                  onPress={() => router.push('/(tabs)/family')}
                />
              ) : null}
              {noMoneyYet ? (
                <Banner
                  tone="success"
                  icon="wallet"
                  title={t('Add the money you have')}
                  subtitle={t('Your card, cash and savings start at zero. Tap to enter what you really have.')}
                  onPress={() => router.push('/balances')}
                />
              ) : cashBelowZero ? (
                <Banner
                  tone="warn"
                  icon="cash"
                  title={t('Your cash is below zero')}
                  subtitle={t('You recorded more cash spending than you had. Tap to set what’s in your wallet.')}
                  onPress={() => router.push({ pathname: '/money', params: { mode: 'set', account: 'cash' } })}
                />
              ) : null}
            </Animated.View>
          ) : null}

          {/* Today */}
          {s ? (
            <View style={{ gap: 10, padding: 16, borderRadius: 22, backgroundColor: c.card }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Text variant="headline">{t('Today')}</Text>
                <Text variant="footnote" color="secondary" tabular>
                  <Text variant="footnote" weight="700" tabular>
                    {formatAmount(s.todaySpent, cur)}
                  </Text>{' '}
                  / {formatAmount(s.dailyAllowance, cur)}
                </Text>
              </View>
              <ProgressBar value={s.todaySpent / Math.max(1, s.dailyAllowance)} color={over ? c.warn : c.positive} track={c.fill} height={8} />
              <Text variant="footnote" color="secondary">
                {over ? t('You’re over today’s limit. Tomorrow’s limit will be a little lower.') : t('Stay inside the limit and the month lands on budget.')}
              </Text>
            </View>
          ) : summary.isError ? (
            <ErrorRow message={t('Couldn’t load today’s limit.')} onRetry={() => void summary.refetch()} />
          ) : (
            <Skeleton height={100} radius={22} />
          )}

          {insight.data?.status === 'over' ? <InsightCard insight={insight.data} compact /> : null}

          {/* Family: the shared budget, or an invitation to start one */}
          {family.data ? (
            <FamilySummary />
          ) : family.data === null ? (
            <PressableScale
              onPress={() => router.push('/(tabs)/family')}
              accessibilityRole="button"
              style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 22, backgroundColor: c.brandTint }}
            >
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="family" size={22} color={c.onBrand} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="callout" weight="600">
                  {t('Plan a family budget')}
                </Text>
                <Text variant="footnote" color="secondary">
                  {t('One shared monthly budget. You approve the big spends.')}
                </Text>
              </View>
              <Icon name="chevronRight" size={18} color={c.secondary} />
            </PressableScale>
          ) : null}

          {/* Recent Transactions */}
          <View>
            <SectionTitle title={t('Recent transactions')} action={t('View all')} onAction={() => router.push('/transactions')} />
            <View style={{ marginTop: 4 }}>
              {txs.isError ? <ErrorRow message={t('Couldn’t load transactions.')} onRetry={() => void txs.refetch()} /> : null}
              {txs.isLoading ? [0, 1, 2, 3].map((i) => <SkeletonRow key={i} />) : null}
              {txs.data && txs.data.items.length === 0 ? (
                <View style={{ alignItems: 'center', gap: 8, paddingVertical: 28 }}>
                  <Icon name="receipt" size={30} color={c.chevron} />
                  <Text variant="callout" color="secondary" style={{ textAlign: 'center' }}>
                    {t('No transactions yet. Tap the lime + to add your first expense.')}
                  </Text>
                </View>
              ) : null}
              {(txs.data?.items ?? []).slice(0, 8).map((tx, i, arr) => (
                <Animated.View key={tx.id} entering={FadeInDown.delay(i * 50).duration(380).reduceMotion(ReduceMotion.System)}>
                  <TxRow tx={tx} last={i === arr.length - 1} />
                </Animated.View>
              ))}
            </View>
          </View>
        </View>
      </Animated.ScrollView>

      {/* Compact bar once the hero has scrolled away */}
      <Animated.View
        pointerEvents="box-none"
        style={[{ position: 'absolute', left: 0, right: 0, top: 0, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, overflow: 'hidden' }, compact]}
      >
        <HeroGradient style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ paddingTop: insets.top + 6, paddingBottom: 12, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center' }}>
          {avatar(40)}
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text variant="caption" color="rgba(255,255,255,0.6)">
              {t('Balance')}
            </Text>
            <Text variant="headline" weight="700" tabular color="#FFFFFF" numberOfLines={1}>
              {accounts.data ? money(total) : '…'}
            </Text>
          </View>
          {headerIcons}
        </View>
      </Animated.View>
    </View>
  );
}

function ActionPill({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <PressableScale
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={{ height: 52, borderRadius: 26, backgroundColor: c.fill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 10 }}
      >
        <Icon name={icon} size={18} color={c.label} />
        <Text variant="callout" weight="600" numberOfLines={1} adjustsFontSizeToFit>
          {label}
        </Text>
      </PressableScale>
    </View>
  );
}
