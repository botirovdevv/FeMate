import { CURRENCIES, CURRENCY_INFO, convertMoney, fromUzs, toMajor, toMinor, type Currency } from '@femate/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { HeroShell, StepBar } from '@/components/hero';
import { Icon, type IconName } from '@/components/Icon';
import { Keypad } from '@/components/Keypad';
import { Button, Chip, font, Text } from '@/components/ui';
import { useCurrency } from '@/lib/currency';
import { errorMessage } from '@/lib/api';
import { formatMoney, formatWhole } from '@/lib/format';
import { useMe, useUpdateMe } from '@/lib/queries';
import { useTheme } from '@/theme';
import { msg, useT } from '@/i18n';

const STEPS: { title: string; hint: string; label: string; chips: number[]; icon: IconName }[] = [
  {
    title: msg('What is your monthly income?'),
    hint: msg('Salary and any regular income after tax. FeMate uses it to set a daily limit.'),
    label: msg('Monthly income'),
    chips: [3_000_000, 4_000_000, 6_000_000],
    icon: 'wallet',
  },
  {
    title: msg('Fixed monthly costs?'),
    hint: msg('Rent, internet, phone and loans: things you pay every month no matter what.'),
    label: msg('Fixed costs per month'),
    chips: [300_000, 600_000, 1_000_000],
    icon: 'home',
  },
  {
    title: msg('How much do you want to save?'),
    hint: msg('The agent works toward this goal and suggests moving leftovers to Savings.'),
    label: msg('Savings goal per month'),
    chips: [300_000, 500_000, 800_000],
    icon: 'target',
  },
];

/** A UZS preset in `c`, rounded to two significant digits: 3 000 000 UZS -> $250. */
function preset(uzs: number, c: Currency): number {
  const major = toMajor(fromUzs(uzs, c), c);
  const step = 10 ** Math.max(0, Math.floor(Math.log10(major)) - 1);
  return toMinor(Math.round(major / step) * step, c);
}

function daysInMonth() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

export default function Onboarding() {
  const { t } = useT();
  const saved = useCurrency();
  const [cur, setCur] = useState<Currency>('UZS');
  const { c } = useTheme();
  const updateMe = useUpdateMe();
  const me = useMe();
  const editing = useLocalSearchParams<{ mode?: string }>().mode === 'edit';
  const [step, setStep] = useState(0);
  const [values, setValues] = useState([4_000_000, 600_000, 500_000]); // minor units of `cur`
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // When editing from Settings, start from the saved numbers (adjusting state during render, once).
  if (editing && me.data && !loaded) {
    setLoaded(true);
    setCur(me.data.currency);
    setValues([me.data.monthlyIncome, me.data.fixedCostsMonthly, me.data.savingsGoalMonthly]);
  }
  // A new account starts in the currency it already has (so'm unless changed).
  if (!editing && me.data && !loaded) {
    setLoaded(true);
    if (saved !== 'UZS') pickCurrency(saved);
  }
  const q = STEPS[step]!;
  const value = values[step] ?? 0;
  const days = daysInMonth();
  const allowance = Math.max(0, Math.floor(((values[0] ?? 0) - (values[1] ?? 0) - (values[2] ?? 0)) / days));
  const last = step === STEPS.length - 1;

  const set = (v: number) => setValues((vs) => vs.map((x, i) => (i === step ? v : x)));
  function pickCurrency(next: Currency) {
    setValues((vs) => vs.map((v) => toMinor(Math.round(toMajor(convertMoney(v, cur, next), next)), next)));
    setCur(next);
  }
  const next = async () => {
    if (updateMe.isPending) return;
    setError(null);
    if (!last) return setStep(step + 1);
    try {
      await updateMe.mutateAsync({
        ...(editing ? {} : { currency: cur }),
        monthlyIncome: values[0],
        fixedCostsMonthly: values[1],
        savingsGoalMonthly: values[2],
      });
    } catch (e) {
      setError(errorMessage(e));
      return;
    }
    if (editing) router.back();
    else router.push('/connect-bank');
  };
  // Right after sign-up onboarding replaced the sign-up screen, so step 1 has nowhere to go back to.
  const canLeave = router.canGoBack();
  const back = () => {
    setError(null);
    if (step > 0) setStep(step - 1);
    else if (canLeave) router.back();
  };
  const overBudget = (values[0] ?? 0) > 0 && (values[1] ?? 0) + (values[2] ?? 0) >= (values[0] ?? 0);

  // Android back goes to the previous step instead of leaving onboarding.
  useEffect(() => {
    if (step === 0) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setStep((s) => Math.max(0, s - 1));
      return true;
    });
    return () => sub.remove();
  }, [step]);
  const info = CURRENCY_INFO[cur];
  const digits = value > 0 ? String(Math.round(toMajor(value, cur))) : '';
  const shown = digits ? formatWhole(value, cur) : '0';

  return (
    <HeroShell
      back={step > 0 || canLeave ? back : undefined}
      center={t('Step {n} of 3', { n: step + 1 })}
      heroContent={<StepBar step={step} total={STEPS.length} />}
      title={t(q.title)}
      subtitle={t(q.hint)}
      footer={
        <View style={{ gap: 8 }}>
          {error ? (
            <Text variant="footnote" color="danger" accessibilityLiveRegion="assertive">
              {error}
            </Text>
          ) : null}
          <Button
            title={last ? (editing ? t('Save budget') : t('Connect your bank')) : t('Continue')}
            onPress={next}
            loading={updateMe.isPending}
            disabled={value <= 0 && step === 0}
          />
        </View>
      }
    >
      {step === 0 && !editing ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
          {CURRENCIES.map((x) => (
            <Chip key={x} label={x} selected={x === cur} onPress={() => pickCurrency(x)} />
          ))}
        </View>
      ) : null}

      {/* The amount, typed on the pad below; the newest digit fades in (reference). */}
      <View style={{ alignItems: 'center', gap: 4 }} accessible accessibilityLabel={`${t(q.label)}: ${formatMoney(value, cur)}`}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {info.symbolFirst ? <Text style={{ fontSize: 30, color: c.secondary, marginRight: 4 }} weight="600">{info.symbol}</Text> : null}
          <Text tabular numberOfLines={1} style={{ fontSize: 56, lineHeight: 64, letterSpacing: -2, color: digits ? c.label : c.chevron }} weight="700">
            {shown.slice(0, -1)}
          </Text>
          <Animated.Text key={digits} entering={FadeIn.duration(320).reduceMotion(ReduceMotion.System)} style={[{ fontSize: 56, lineHeight: 64, letterSpacing: -2, color: digits ? c.label : c.chevron, fontVariant: ['tabular-nums'] }, font('700')]}>
            {shown.slice(-1)}
          </Animated.Text>
          <Caret />
          {!info.symbolFirst ? <Text style={{ fontSize: 22, color: c.secondary, marginLeft: 6 }} weight="600">{info.symbol}</Text> : null}
        </View>
        <Text variant="footnote" color="secondary">
          {t(q.label)}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
        {q.chips.map((uzs) => {
          const n = preset(uzs, cur);
          return <Chip key={uzs} label={formatWhole(n, cur)} selected={value === n} onPress={() => set(n)} />;
        })}
      </View>

      <Keypad value={digits} onChange={(d) => set(toMinor(Number(d || 0), cur))} />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <Icon name="gauge" size={15} color={overBudget && step > 0 ? c.warn : c.positive} />
        <Text variant="footnote" color="secondary" tabular>
          {overBudget && step > 0 ? (
            t('Fixed costs and the goal use up all of your income.')
          ) : (
            <>
              {t('Daily limit')}:{' '}
              <Text variant="footnote" weight="700" tabular>
                {formatMoney(allowance, cur)}
              </Text>
            </>
          )}
        </Text>
      </View>
    </HeroShell>
  );
}

/** Blinking text cursor after the amount. */
function Caret() {
  const { c } = useTheme();
  const o = useSharedValue(1);
  useEffect(() => {
    o.value = withRepeat(withSequence(withTiming(0, { duration: 500 }), withTiming(1, { duration: 500 })), -1, false, undefined, ReduceMotion.System);
  }, [o]);
  const st = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ width: 3, height: 48, borderRadius: 2, backgroundColor: c.label, marginLeft: 3 }, st]} />;
}
