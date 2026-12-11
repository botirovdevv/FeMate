import { CURRENCIES, CURRENCY_INFO, VOICE_LANGUAGES, type Currency, type VoiceLanguage } from '@femate/shared';
import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Linking, Modal, Pressable, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { LogoMark } from '@/components/Logo';
import { CodeDigits, HeroHeader, Notice, PillButton, SectionTitle, SlatePage, SlateRow, useSlate } from '@/components/slate';
import { Button, Chip, haptic, Segmented, Text } from '@/components/ui';
import { api, errorMessage, usingMock } from '@/lib/api';
import { useCurrency } from '@/lib/currency';
import { formatAmount } from '@/lib/format';
import { disableNotifications, enableNotifications, scheduleDailyReport } from '@/lib/notifications';
import { useDailySummary, useFamily, useMe, usePermissions, useUpdateMe } from '@/lib/queries';
import { useSession } from '@/store/session';
import { useSettings, type Appearance } from '@/store/settings';
import { useTheme } from '@/theme';
import { LANGS, useT } from '@/i18n';
import { PopIn } from '@/components/motion';
import { ask } from '@/components/TxRow';

const BOT_URL = 'https://t.me/femate_uz_bot';

const PRIVACY_URL = 'https://femate-app.vercel.app/privacy';
const SUPPORT_URL = 'https://femate-app.vercel.app/support';

const REPORT_TIMES = ['18:00', '19:00', '20:00', '20:30', '21:00', '21:30', '22:00', '23:00'];

// t('Auto-detect') t('System') t('Light') t('Dark') t('Uzbek so’m') t('US dollar') t('Euro') t('Russian ruble') t('Chinese yuan')
const VOICE_LABEL: Record<VoiceLanguage, string> = { auto: 'Auto-detect', ru: 'Русский', en: 'English' };

/** "1 USD = 12 100 UZS" at the fixed sandbox rates. */
const rate = (x: Currency) => `1 ${x} = ${formatAmount(CURRENCY_INFO[x].uzsRate, 'UZS')} UZS`;

const MODES: { id: Appearance; label: string; icon: IconName }[] = [
  { id: 'system', label: 'System', icon: 'monitor' },
  { id: 'light', label: 'Light', icon: 'sun' },
  { id: 'dark', label: 'Dark', icon: 'moon' },
];

export default function Settings() {
  const cur = useCurrency();
  const { c, dark } = useTheme();
  const s = useSlate();
  const me = useMe();
  const family = useFamily();
  const daily = useDailySummary();
  const perms = usePermissions();
  const { appearance, setAppearance, pushEnabled, serverPush, setPushEnabled, language, setLanguage } = useSettings();
  const { t } = useT();
  const signOut = useSession((s) => s.signOut);
  const [code, setCode] = useState<{ code: string; expiresAt: string } | null>(null);
  const [codeBusy, setCodeBusy] = useState(false);
  const updateMe = useUpdateMe();
  const [picker, setPicker] = useState<'time' | 'currency' | 'voice' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const u = me.data;
  const reportTime = u?.reportTime ?? '21:00';

  const togglePush = async (on: boolean) => {
    haptic('light');
    setNotice(null);
    try {
      if (!on) {
        await disableNotifications();
        setPushEnabled(false);
        return;
      }
      const res = await enableNotifications(reportTime);
      if (!res.ok) {
        setNotice(res.reason);
        setPushEnabled(false);
        return;
      }
      setPushEnabled(true, res.pushToken);
      setNotice(
        res.pushToken
          ? t('You’ll get your daily report at {time} and alerts from the agent.', { time: reportTime })
          : t('You’ll get a reminder at {time}. Agent alerts also arrive in Telegram once it’s linked.', { time: reportTime }),
      );
    } catch (e) {
      setNotice(errorMessage(e));
    }
  };

  // Each choice saves on the server; a failure is shown under the list instead of vanishing.
  const save = async (run: () => Promise<unknown>) => {
    haptic('light');
    setPicker(null);
    setNotice(null);
    try {
      await run();
    } catch (e) {
      setNotice(errorMessage(e));
    }
  };

  const chooseTime = (t: string) =>
    save(async () => {
      await updateMe.mutateAsync({ reportTime: t });
      if (pushEnabled) await scheduleDailyReport(t, serverPush);
    });

  // The server converts every stored amount; useUpdateMe refetches everything that shows money.
  const chooseCurrency = (x: Currency) => (x === cur ? save(async () => undefined) : save(() => updateMe.mutateAsync({ currency: x })));

  const chooseVoice = (v: VoiceLanguage) => save(() => updateMe.mutateAsync({ voiceLanguage: v }));

  const getCode = async () => {
    setCodeBusy(true);
    setNotice(null);
    try {
      setCode(await api.telegramLinkCode());
      haptic('success');
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setCodeBusy(false);
    }
  };

  // While a link code is on screen, check every few seconds whether the bot has linked the chat,
  // and drop the code once it expires.
  const [now, setNow] = useState(() => Date.now());
  const refetchMe = me.refetch;
  useEffect(() => {
    if (!code || me.data?.telegramLinked) return;
    const id = setInterval(() => {
      setNow(Date.now());
      void refetchMe();
    }, 4000);
    return () => clearInterval(id);
  }, [code, refetchMe, me.data?.telegramLinked]);
  const codeLeftMin = code ? Math.ceil((Date.parse(code.expiresAt) - now) / 60_000) : 0;
  // A code is done once it expires or the bot has linked the chat.
  const activeCode = code && codeLeftMin > 0 && !me.data?.telegramLinked ? code : null;

  const leave = async () => {
    // A shared phone must not keep getting this account's pushes.
    if (pushEnabled) {
      await disableNotifications().catch(() => undefined);
      setPushEnabled(false);
    }
    await signOut();
    router.replace('/login');
  };

  const [deleteError, setDeleteError] = useState<string | null>(null);
  const deleteAccount = async () => {
    setDeleteError(null);
    try {
      await api.deleteAccount();
      haptic('success');
      await leave();
    } catch (e) {
      setDeleteError(errorMessage(e));
    }
  };
  const askDelete = () =>
    ask(
      t('Delete your account?'),
      t('Your accounts, history and FeMate card are deleted for good. If you manage a family, the family is deleted for everyone in it. This can’t be undone.'),
      t('Delete'),
      () => void deleteAccount(),
    );

  // Value + chevron on the right of a row, like the rest of the Slate pages.
  const value = (text: string, opts?: { color?: string; chevron?: boolean }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
      <Text variant="callout" color={opts?.color ?? s.muted} tabular numberOfLines={1} style={{ flexShrink: 1 }}>
        {text}
      </Text>
      {opts?.chevron === false ? null : <Icon name="chevronRight" size={16} color={c.chevron} strokeWidth={2} />}
    </View>
  );
  const editBudget = () => router.push({ pathname: '/onboarding', params: { mode: 'edit' } });

  return (
    <>
      <SlatePage
        hero={
          <HeroHeader title={t('Profile')} back>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <PopIn>
                <View
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: s.brand,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text variant="title2" color={s.onBrand} weight="700">
                    {(u?.name ?? 'A').charAt(0).toUpperCase()}
                  </Text>
                </View>
              </PopIn>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="title2" color={s.heroText} numberOfLines={1}>
                  {u?.name ?? '…'}
                </Text>
                <Text variant="footnote" color={s.heroMuted} numberOfLines={1}>
                  {u?.email}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 16,
                  backgroundColor: s.heroButton,
                }}
              >
                <Icon name="shield" size={13} color={s.brand} strokeWidth={2.2} />
                <Text variant="caption" color={s.heroText} weight="600">
                  {perms.data?.level ?? '…'}
                </Text>
              </View>
            </View>
          </HeroHeader>
        }
      >
        <View style={{ gap: 12 }}>
          <SectionTitle title={t('Appearance')} />
          <Segmented
            options={MODES.map((m) => ({ value: m.id, label: t(m.label), icon: m.icon }))}
            value={appearance}
            onChange={setAppearance}
          />
        </View>

        <View style={{ gap: 12 }}>
          <SectionTitle title={t('Language')} />
          <Segmented options={LANGS.map((l) => ({ value: l.value, label: l.label }))} value={language} onChange={setLanguage} />
        </View>

        <View>
          <SectionTitle title={t('Money and voice')} />
          <SlateRow icon="cash" title={t('Currency')} right={value(cur)} onPress={() => setPicker('currency')} />
          <SlateRow
            icon="mic"
            title={t('Voice language')}
            right={value(t(VOICE_LABEL[u?.voiceLanguage ?? 'auto']))}
            onPress={() => setPicker('voice')}
            last
          />
        </View>

        <View>
          <SectionTitle title={t('Budget')} />
          <SlateRow
            icon="wallet"
            title={t('Monthly income')}
            right={value(formatAmount(u?.monthlyIncome ?? 0, cur))}
            onPress={editBudget}
          />
          <SlateRow icon="home" title={t('Fixed costs')} right={value(formatAmount(u?.fixedCostsMonthly ?? 0, cur))} onPress={editBudget} />
          <SlateRow
            icon="target"
            title={t('Savings goal')}
            right={value(formatAmount(u?.savingsGoalMonthly ?? 0, cur))}
            onPress={editBudget}
          />
          <SlateRow
            icon="gauge"
            title={t('Daily allowance')}
            right={value(formatAmount(daily.data?.dailyAllowance ?? 0, cur), { color: s.text, chevron: false })}
            last
          />
        </View>

        <View>
          <SectionTitle title={t('Notifications')} />
          <SlateRow icon="clock" title={t('Daily report')} right={value(reportTime)} onPress={() => setPicker('time')} />
          <SlateRow
            icon="bell"
            title={t('Notifications')}
            last
            right={
              <Switch
                value={pushEnabled}
                onValueChange={togglePush}
                trackColor={{ true: c.accent, false: c.fill2 }}
                thumbColor={pushEnabled ? c.onAccent : undefined}
                accessibilityLabel={t('Notifications')}
              />
            }
          />
          {notice ? (
            <View style={{ marginTop: 8 }}>
              <Notice tone="info" text={notice} />
            </View>
          ) : null}
        </View>

        <View>
          <SectionTitle title={t('Family')} />
          <SlateRow
            icon="family"
            title={t('Family budget')}
            right={value(family.data ? family.data.family.name : t('Set up'))}
            last
            onPress={() => router.push('/family')}
          />
        </View>

        <View>
          <SectionTitle title={t('FeMate card')} />
          <SlateRow icon="card" title={t('Virtual card')} right={value('')} last onPress={() => router.push('/card')} />
        </View>

        <View style={{ gap: 12 }}>
          <SectionTitle title={t('Telegram bot')} />
          <View style={{ backgroundColor: s.surface, borderRadius: 22, padding: 18, gap: 14 }}>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: s.secondaryBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="send" size={20} color={s.text} />
              </View>
              <Text variant="footnote" color="secondary" style={{ flex: 1, fontSize: 14, lineHeight: 19 }}>
                {t(
                  'Add expenses, forward bank SMS and get your daily report in Telegram. The bot can read and add, but it can never move money.',
                )}
              </Text>
            </View>
            {me.data?.telegramLinked && !activeCode ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Icon name="check" size={16} color={s.positive} strokeWidth={2.4} />
                <Text variant="callout" weight="500" style={{ flex: 1 }}>
                  {t('Linked to @femate_uz_bot')}
                </Text>
                <Button title={t('Open')} variant="tinted" size="small" onPress={() => Linking.openURL(BOT_URL)} />
              </View>
            ) : activeCode ? (
              <View style={{ alignItems: 'center', gap: 12 }}>
                <CodeDigits value={activeCode.code} length={activeCode.code.length} />
                <Text variant="footnote" color="secondary" style={{ textAlign: 'center', fontSize: 14 }} selectable>
                  {t('Send /start {code} to @femate_uz_bot, or tap below.', { code: activeCode.code })}
                </Text>
                <View style={{ alignSelf: 'stretch' }}>
                  <PillButton
                    title={t('Open in Telegram')}
                    icon="send"
                    onPress={() => Linking.openURL(`${BOT_URL}?start=${activeCode.code}`)}
                  />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Icon name="clock" size={12} color={s.muted} strokeWidth={2.2} />
                  <Text variant="caption" color="secondary">
                    {t('Expires in {n} min · waiting for the bot…', { n: codeLeftMin })}
                  </Text>
                </View>
              </View>
            ) : (
              <PillButton title={t('Get a link code')} icon="link" variant="secondary" onPress={getCode} loading={codeBusy} />
            )}
          </View>
        </View>

        <View>
          <SectionTitle title={t('Security')} />
          <SlateRow
            icon="shieldCheck"
            title={t('Agent permissions')}
            right={value(perms.data?.agentEnabled === false ? t('Stopped') : (perms.data?.level ?? ''))}
            onPress={() => router.navigate('/activity')}
          />
          <SlateRow icon="logout" title={t('Sign out')} danger onPress={leave} />
          <SlateRow icon="trash" title={t('Delete account')} danger last onPress={askDelete} />
          {deleteError ? (
            <View style={{ marginTop: 8 }}>
              <Notice tone="info" text={deleteError} />
            </View>
          ) : null}
        </View>

        <View>
          <SectionTitle title={t('Help')} />
          <SlateRow icon="lock" title={t('Privacy policy')} right={value('')} onPress={() => Linking.openURL(PRIVACY_URL)} />
          <SlateRow icon="mail" title={t('Support')} right={value('')} last onPress={() => Linking.openURL(SUPPORT_URL)} />
        </View>

        <View style={{ alignItems: 'center', gap: 8, paddingTop: 4 }}>
          <LogoMark size={28} dark={dark} />
          <Text variant="caption" color="secondary" style={{ textAlign: 'center' }}>
            FeMate 0.1 · {usingMock ? t('demo data (no server)') : t('connected to server')}
          </Text>
        </View>
      </SlatePage>

      <PickerSheet
        visible={picker === 'time'}
        onClose={() => setPicker(null)}
        title={t('Daily report time')}
        hint={t('FeMate sends your report to Telegram and as a notification at this time.')}
      >
        {REPORT_TIMES.map((time) => (
          <Chip key={time} label={time} icon="clock" selected={time === reportTime} onPress={() => void chooseTime(time)} />
        ))}
      </PickerSheet>

      <PickerSheet
        visible={picker === 'currency'}
        onClose={() => setPicker(null)}
        title={t('Currency')}
        hint={t(
          'Balances, history, budgets and agent limits are converted at fixed sandbox rates ({rates}). You can still log an expense in any currency, like “coffee $4.50”.',
          {
            rates: CURRENCIES.filter((x) => x !== 'UZS')
              .map(rate)
              .join(', '),
          },
        )}
      >
        {CURRENCIES.map((x) => (
          <Chip key={x} label={`${x} · ${t(CURRENCY_INFO[x].name)}`} selected={x === cur} onPress={() => void chooseCurrency(x)} />
        ))}
      </PickerSheet>

      <PickerSheet
        visible={picker === 'voice'}
        onClose={() => setPicker(null)}
        title={t('Voice language')}
        hint={t(
          'What you speak in voice notes, in the app and in Telegram. Auto-detect works for most; pick one if short notes come out wrong.',
        )}
      >
        {VOICE_LANGUAGES.map((v) => (
          <Chip
            key={v}
            label={t(VOICE_LABEL[v])}
            icon="mic"
            selected={v === (u?.voiceLanguage ?? 'auto')}
            onPress={() => void chooseVoice(v)}
          />
        ))}
      </PickerSheet>
    </>
  );
}

function PickerSheet({
  visible,
  onClose,
  title,
  hint,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  hint: string;
  children: ReactNode;
}) {
  const { c } = useTheme();
  const { t } = useT();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Pressable
        accessibilityLabel={t('Close')}
        onPress={onClose}
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}
      >
        <Pressable
          onPress={() => undefined}
          style={{
            backgroundColor: c.sheet,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            padding: 20,
            paddingBottom: insets.bottom + 24,
            gap: 16,
          }}
        >
          <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: c.fill2 }} />
          <Text variant="title2">{title}</Text>
          <Text variant="footnote" color="secondary">
            {hint}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
