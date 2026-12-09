import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { ReduceMotion, SlideInUp, SlideOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './ui';

type ToastData = { id: number; title: string; subtitle?: string; tone?: 'success' | 'warn' | 'danger'; icon?: IconName };

const useToastStore = create<{ current: ToastData | null; show: (t: Omit<ToastData, 'id'>) => void; hide: () => void }>((set) => ({
  current: null,
  show: (t) => set({ current: { ...t, id: Date.now() } }),
  hide: () => set({ current: null }),
}));

/** Show a short message that slides down from the top and leaves on its own. */
export const toast = (t: Omit<ToastData, 'id'>) => useToastStore.getState().show(t);

/** Mounted once in the root layout. */
export function ToastHost() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const current = useToastStore((s) => s.current);
  const hide = useToastStore((s) => s.hide);

  useEffect(() => {
    if (!current) return;
    const t = setTimeout(hide, 3200);
    return () => clearTimeout(t);
  }, [current, hide]);

  if (!current) return null;
  const tone = {
    success: { bg: c.positive, fg: '#FFFFFF', icon: 'check' as IconName },
    warn: { bg: c.warn, fg: c.onWarn, icon: 'info' as IconName },
    danger: { bg: c.danger, fg: '#FFFFFF', icon: 'shieldAlert' as IconName },
  }[current.tone ?? 'success'];

  return (
    <Animated.View
      key={current.id}
      entering={SlideInUp.springify().damping(18).reduceMotion(ReduceMotion.System)}
      exiting={SlideOutUp.duration(220).reduceMotion(ReduceMotion.System)}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      onTouchEnd={hide}
      style={{
        position: 'absolute',
        top: insets.top + 8,
        left: 16,
        right: 16,
        zIndex: 100,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 14,
        borderRadius: 20,
        backgroundColor: c.sheet,
        shadowColor: '#000',
        shadowOpacity: 0.18,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        elevation: 12,
      }}
    >
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={current.icon ?? tone.icon} size={18} color={tone.fg} strokeWidth={2.4} />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text variant="callout" weight="600">
          {current.title}
        </Text>
        {current.subtitle ? (
          <Text variant="footnote" color="secondary">
            {current.subtitle}
          </Text>
        ) : null}
      </View>
    </Animated.View>
  );
}
