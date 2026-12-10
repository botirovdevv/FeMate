// Building blocks after the reference design: a dark gradient hero with glass buttons, a white sheet that rises over
// it, round icon actions and lime pill buttons. Every screen is built from these.
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, useTheme } from '@/theme';
import { GlassButton, HeroGradient, useRiseIn } from './hero';
import { Icon, type IconName } from './Icon';
import { FadeIn, GrowBar, MotionScope, Stagger } from './motion';
import { TAB_BAR_SPACE } from './PillTabBar';
import { font, haptic, LoadingDots, MorphSurface, PressableScale, splitButtonStyle, Text } from './ui';
import { useT } from '@/i18n';

export interface SlatePalette {
  heroBg: string;
  heroText: string;
  heroMuted: string;
  heroButton: string;
  heroTrack: string;
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
  onPrimary: string;
  secondaryBg: string;
  positive: string;
  danger: string;
  dangerTint: string;
  warnTint: string;
  warnInk: string;
  brand: string;
  onBrand: string;
  brandTint: string;
  brandInk: string;
}

// Derived from the app palette, so the Slate pieces and the restyled shared components always match.
export function useSlate(): SlatePalette {
  const { c, dark } = useTheme();
  return {
    heroBg: c.hero,
    heroText: '#FFFFFF',
    heroMuted: 'rgba(255,255,255,0.56)',
    heroButton: c.glass,
    heroTrack: dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.18)',
    bg: c.bg,
    surface: c.card,
    border: c.separator,
    text: c.label,
    muted: c.secondary,
    primary: c.accent,
    onPrimary: c.onAccent,
    secondaryBg: c.fill,
    positive: c.positive,
    danger: c.danger,
    dangerTint: c.dangerTint,
    warnTint: c.warnTint,
    warnInk: c.warnInk,
    brand: c.brand,
    onBrand: c.onBrand,
    brandTint: c.brandTint,
    brandInk: c.brandInk,
  };
}

/** Round button on the hero (back, settings, +). */
export function HeroButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <GlassButton icon={icon} label={label} onPress={onPress} />
  );
}

/** Space the white sheet overlaps the bottom of the hero. */
export const SHEET_OVERLAP = 28;

/**
 * Gradient hero: back button and title in one row (inner pages, "← Budget"), or a large title (tab pages), optional
 * right-side buttons and content under it. The page's white sheet overlaps its bottom edge.
 */
export function HeroHeader({ title, back, right, children }: { title: string; back?: boolean; right?: ReactNode; children?: ReactNode }) {
  const s = useSlate();
  const { t } = useT();
  const insets = useSafeAreaInsets();
  return (
    <HeroGradient style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 24 + SHEET_OVERLAP, gap: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}>
        {back ? (
          <HeroButton icon="arrowLeft" label={t('Back')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        ) : null}
        <Text
          accessibilityRole="header"
          style={
            back
              ? { flex: 1, fontSize: 20, lineHeight: 26, fontWeight: '600', letterSpacing: -0.4, color: s.heroText }
              : { flex: 1, fontSize: 30, lineHeight: 36, fontWeight: '600', letterSpacing: -0.9, color: s.heroText }
          }
          numberOfLines={1}
        >
          {title}
        </Text>
        {right ? <View style={{ flexDirection: 'row', gap: 10 }}>{right}</View> : null}
      </View>
      {children ? <FadeIn from={10}>{children}</FadeIn> : null}
    </HeroGradient>
  );
}

/** The white page under a hero: overlaps it with a rounded top and rises in on mount. */
export function Sheet({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = useSlate();
  const rise = useRiseIn(60);
  return (
    <Animated.View
      style={[
        {
          marginTop: -SHEET_OVERLAP,
          backgroundColor: s.bg,
          borderTopLeftRadius: radius.sheet,
          borderTopRightRadius: radius.sheet,
          paddingHorizontal: 20,
          paddingTop: 26,
          gap: 28,
          flexGrow: 1,
        },
        rise,
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** Page: hero on top, white content below, pull-to-refresh. */
export function SlatePage({
  hero,
  children,
  refreshing,
  onRefresh,
  tabs,
}: {
  hero: ReactNode;
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  /** A tab screen: leaves room for the floating tab bar. */
  tabs?: boolean;
}) {
  const s = useSlate();
  const insets = useSafeAreaInsets();
  return (
    <MotionScope replayOnFocus={tabs}>
      <View style={{ flex: 1, backgroundColor: s.heroBg }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          keyboardShouldPersistTaps="handled"
          // The hero is part of the scroll content so pull-to-refresh pulls it down with the page.
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor="#FFFFFF" /> : undefined}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          {hero}
          <Sheet style={{ paddingBottom: insets.bottom + 32 + (tabs ? TAB_BAR_SPACE : 0) }}>
            <Stagger start={120}>{children}</Stagger>
          </Sheet>
        </ScrollView>
      </View>
    </MotionScope>
  );
}

/** A 56px round icon with a label under it (Freeze / Details / Limit …). `active` fills it. */
export function CircleAction({
  icon,
  label,
  onPress,
  active,
  disabled,
  badge,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
  badge?: number;
}) {
  const s = useSlate();
  const { tn } = useT();
  // PressableScale puts its style on an inner view, so the wrapper takes the equal share of the row.
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <PressableScale
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={badge ? `${label}, ${tn('{n} waiting|{n} waiting', badge)}` : label}
        style={{ alignItems: 'center', gap: 8, opacity: disabled ? 0.4 : 1 }}
      >
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            borderWidth: active ? 0 : 1,
            borderColor: s.border,
            backgroundColor: active ? s.brand : s.bg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} size={22} color={active ? s.onBrand : s.text} strokeWidth={1.8} />
          {badge ? (
            <View
              style={{
                position: 'absolute',
                top: -2,
                right: -2,
                minWidth: 20,
                height: 20,
                borderRadius: 10,
                paddingHorizontal: 5,
                backgroundColor: s.danger,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 11, lineHeight: 14, fontWeight: '700' }}>{badge}</Text>
            </View>
          ) : null}
        </View>
        {/* Long labels (Uzbek, Russian) wrap onto a second centred line instead of running into the next one. */}
        <Text style={{ fontSize: 12.5, lineHeight: 16, color: s.text, textAlign: 'center', paddingHorizontal: 2 }} numberOfLines={2}>
          {label}
        </Text>
      </PressableScale>
    </View>
  );
}

/** Full-width pill button. Primary is the lime brand pill; disabled turns a pale tint of it. Loading shows dots. */
export function PillButton({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const s = useSlate();
  const off = !!disabled && !loading;
  const bg = variant === 'primary' ? (off ? s.brandTint : s.brand) : variant === 'danger' ? s.dangerTint : s.secondaryBg;
  const fg = variant === 'primary' ? (off ? s.muted : s.onBrand) : variant === 'danger' ? s.danger : s.text;
  const [surface, outer] = splitButtonStyle(style);
  return (
    <PressableScale
      onPress={() => {
        if (!loading && !disabled) onPress();
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      style={[{ opacity: off && variant !== 'primary' ? 0.45 : 1 }, outer]}
    >
      <MorphSurface
        loading={loading}
        height={Number(surface.height ?? 54)}
        style={[
          {
            height: 54,
            borderRadius: 27,
            backgroundColor: bg,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            paddingHorizontal: 20,
            overflow: 'hidden',
          },
          surface,
        ]}
      >
        {loading ? (
          <LoadingDots color={fg} />
        ) : (
          <>
            {icon ? <Icon name={icon} size={18} color={fg} strokeWidth={2} /> : null}
            <Text style={{ color: fg, fontSize: 16, fontWeight: '600' }} numberOfLines={1}>
              {title}
            </Text>
          </>
        )}
      </MorphSurface>
    </PressableScale>
  );
}

/** Thick progress bar: black fill (white on the hero). */
export function SlateProgress({ value, onHero, height = 8 }: { value: number; onHero?: boolean; height?: number }) {
  const s = useSlate();
  return <GrowBar value={value} color={onHero ? s.brand : s.primary} track={onHero ? s.heroTrack : s.secondaryBg} height={height} />;
}

/** "Label → value" rows on a soft card (Confirm order style). The last row can be bold as a total. */
export function StatRows({ rows }: { rows: { label: string; value: string; strong?: boolean }[] }) {
  const s = useSlate();
  return (
    <View style={{ backgroundColor: s.surface, borderRadius: 22, paddingHorizontal: 18 }}>
      {rows.map((r, i) => (
        <View
          key={r.label}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 16,
            gap: 12,
            borderTopWidth: i ? 1 : 0,
            borderTopColor: s.border,
          }}
        >
          <Text style={{ color: r.strong ? s.text : s.muted, fontSize: 15, fontWeight: r.strong ? '600' : '400' }}>{r.label}</Text>
          <Text
            style={{
              color: s.text,
              fontSize: r.strong ? 17 : 15,
              fontWeight: r.strong ? '700' : '500',
              fontVariant: ['tabular-nums'],
              flexShrink: 1,
              textAlign: 'right',
            }}
          >
            {r.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const s = useSlate();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text accessibilityRole="header" style={{ fontSize: 19, lineHeight: 24, fontWeight: '600', letterSpacing: -0.2, color: s.text }}>
        {title}
      </Text>
      {action && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={10}>
          <Text style={{ fontSize: 15, color: s.muted }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** List row: a 44px round icon, title and subtitle, and something on the right. */
export function SlateRow({
  icon,
  avatar,
  title,
  subtitle,
  right,
  last,
  danger,
  onPress,
}: {
  icon?: IconName;
  avatar?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  last?: boolean;
  /** Destructive action (Sign out): red icon and title. */
  danger?: boolean;
  onPress?: () => void;
}) {
  const s = useSlate();
  const body = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 13,
        borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth * 2,
        borderBottomColor: s.border,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: danger ? s.dangerTint : s.secondaryBg,
        }}
      >
        {avatar ? (
          <Text style={{ fontSize: 16, fontWeight: '600', color: s.text }}>{avatar}</Text>
        ) : icon ? (
          <Icon name={icon} size={20} color={danger ? s.danger : s.text} />
        ) : null}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 16, color: danger ? s.danger : s.text, fontWeight: '500' }} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ fontSize: 13, color: s.muted }} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
  return onPress ? (
    <PressableScale onPress={onPress} accessibilityRole="button" scaleTo={0.99}>
      {body}
    </PressableScale>
  ) : (
    body
  );
}

/** Code or PIN shown as separate soft tiles. */
export function CodeDigits({ value, length = 6 }: { value: string; length?: number }) {
  const s = useSlate();
  const chars = value.padEnd(length, ' ').slice(0, length).split('');
  return (
    <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }} accessible accessibilityLabel={value.split('').join(' ')}>
      {chars.map((ch, i) => (
        <View
          key={i}
          style={{
            width: 46,
            height: 60,
            borderRadius: 14,
            backgroundColor: s.surface,
            borderWidth: 1,
            borderColor: s.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 26, fontWeight: '600', color: s.text }}>{ch.trim()}</Text>
        </View>
      ))}
    </View>
  );
}

/** Rounded pill chip (amount presets). */
export function PillChip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const s = useSlate();
  return (
    <PressableScale
      onPress={() => {
        haptic('light');
        onPress();
      }}
      hapticOnPress={false}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={{
        flexGrow: 1,
        height: 38,
        paddingHorizontal: 14,
        borderRadius: 19,
        backgroundColor: selected ? s.primary : s.secondaryBg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{ fontSize: 13.5, fontWeight: '600', color: selected ? s.onPrimary : s.text, fontVariant: ['tabular-nums'] }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </PressableScale>
  );
}

/** Inline notice on the white page. */
export function Notice({ tone = 'danger', text }: { tone?: 'danger' | 'warn' | 'info'; text: string }) {
  const s = useSlate();
  const bg = tone === 'danger' ? s.dangerTint : tone === 'warn' ? s.warnTint : s.brandTint;
  const fg = tone === 'danger' ? s.danger : tone === 'warn' ? s.warnInk : s.brandInk;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: bg, padding: 14, borderRadius: 16 }}
    >
      <Icon name="info" size={18} color={fg} strokeWidth={2} />
      <Text style={{ flex: 1, fontSize: 14, lineHeight: 19, color: fg }}>{text}</Text>
    </View>
  );
}

/** Centered spinner for a first load. */
export function SlateLoading() {
  const s = useSlate();
  return (
    <View style={{ paddingVertical: 48, alignItems: 'center' }}>
      <ActivityIndicator color={s.muted} />
    </View>
  );
}

/** Sheet body (form sheet screens): padded, white, with a title and a grey note under it. */
export function SheetBody({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const s = useSlate();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: s.bg }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 24, paddingTop: 28, paddingBottom: insets.bottom + 24, gap: 22 }}
    >
      <View style={{ gap: 6 }}>
        <Text accessibilityRole="header" style={{ fontSize: 26, lineHeight: 32, fontWeight: '600', letterSpacing: -0.4, color: s.text }}>
          {title}
        </Text>
        {note ? <Text style={{ fontSize: 15, lineHeight: 21, color: s.muted }}>{note}</Text> : null}
      </View>
      <Stagger start={80}>{children}</Stagger>
    </ScrollView>
  );
}

/** Big centered amount input with the currency mark (Monthly limit sheet style). Value is the raw typed text. */
export function AmountInput({
  value,
  onChange,
  currency,
  label,
  autoFocus,
}: {
  value: string;
  onChange: (text: string) => void;
  currency: string;
  label: string;
  autoFocus?: boolean;
}) {
  const s = useSlate();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 8 }}>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        keyboardType="decimal-pad"
        placeholder="0"
        placeholderTextColor={s.muted}
        autoFocus={autoFocus}
        maxLength={14}
        style={[
          { fontSize: 44, color: s.text, letterSpacing: -1, textAlign: 'center', minWidth: 60, fontVariant: ['tabular-nums'] },
          font('600'),
        ]}
      />
      <Text style={{ fontSize: 20, fontWeight: '500', color: s.muted }}>{currency}</Text>
    </View>
  );
}

/** Labeled text input on a soft background (Login style). */
export function TextField({
  label,
  value,
  onChange,
  placeholder,
  autoFocus,
  autoCapitalize = 'sentences',
  maxLength,
  onSubmit,
}: {
  label: string;
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
  onSubmit?: () => void;
}) {
  const s = useSlate();
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: s.text }}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={s.muted}
        autoFocus={autoFocus}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        maxLength={maxLength}
        returnKeyType="done"
        onSubmitEditing={onSubmit}
        style={[
          {
            height: 54,
            borderRadius: 16,
            backgroundColor: s.surface,
            borderWidth: 1,
            borderColor: s.border,
            paddingHorizontal: 16,
            fontSize: 16,
            color: s.text,
          },
          font('400'),
        ]}
      />
    </View>
  );
}
