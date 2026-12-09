import { BlurView } from 'expo-blur';
import type { Tabs } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/i18n';
import { useKeyboardHeight } from '@/lib/useKeyboardHeight';
import { useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';
import { haptic, PressableScale, Text } from './ui';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

/** Height of the floating bar, without the bottom inset. Screens leave this much room under their content. */
export const PILL_TAB_BAR_HEIGHT = 64;
const PILL_GAP = 12;
/** Room a screen needs above the safe-area inset so nothing hides under the bar. */
export const TAB_BAR_SPACE = PILL_TAB_BAR_HEIGHT + PILL_GAP;

/**
 * Reference tab bar: a floating frosted pill of labelled tabs (the active one sits on a soft pill that springs to it,
 * its icon filled) and a separate round lime "+" on the right. Routes in `hidden` aren't in the pill; `fab` is
 * opened by the "+". Hidden while the keyboard is up.
 */
export function PillTabBar({
  state,
  descriptors,
  navigation,
  icons,
  hidden,
  fab,
}: TabBarProps & { icons: Record<string, IconName>; hidden: string[]; fab: string }) {
  const { c, dark } = useTheme();
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const routes = state.routes.filter((r) => !hidden.includes(r.name));
  const focusedName = state.routes[state.index]?.name;
  const activeIndex = routes.findIndex((r) => r.name === focusedName);

  const [itemW, setItemW] = useState(0);
  const x = useSharedValue(0);
  const shown = useSharedValue(activeIndex >= 0 ? 1 : 0);
  useEffect(() => {
    if (activeIndex >= 0) x.value = withSpring(activeIndex * itemW, { damping: 18, stiffness: 220, reduceMotion: ReduceMotion.System });
    shown.value = withSpring(activeIndex >= 0 ? 1 : 0, { damping: 18, reduceMotion: ReduceMotion.System });
  }, [activeIndex, itemW, x, shown]);
  const pill = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateX: x.value }, { scale: 0.85 + 0.15 * shown.value }] }));

  if (keyboard > 0) return null;

  const go = (name: string, key: string, params?: object) => {
    const e = navigation.emit({ type: 'tabPress', target: key, canPreventDefault: true });
    if (name !== focusedName && !e.defaultPrevented) {
      haptic('light');
      navigation.navigate(name, params);
    }
  };
  const fabRoute = state.routes.find((r) => r.name === fab);
  const shadow = {
    shadowColor: '#000',
    shadowOpacity: dark ? 0.5 : 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  };

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(insets.bottom - 6, 12), flexDirection: 'row', alignItems: 'center', gap: 12 }}
    >
      <View style={[{ flex: 1, height: PILL_TAB_BAR_HEIGHT, borderRadius: PILL_TAB_BAR_HEIGHT / 2 }, shadow]}>
        <View
          accessibilityRole="tablist"
          style={{ flex: 1, borderRadius: PILL_TAB_BAR_HEIGHT / 2, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: c.materialEdge }}
        >
          <BlurView intensity={80} tint={dark ? 'dark' : 'light'} style={[StyleSheet.absoluteFill, { backgroundColor: c.material }]} />
          <View
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 }}
            onLayout={(e) => setItemW((e.nativeEvent.layout.width - 12) / Math.max(1, routes.length))}
          >
            {itemW ? (
              <Animated.View
                pointerEvents="none"
                style={[{ position: 'absolute', left: 6, top: 6, bottom: 6, width: itemW, borderRadius: 26, backgroundColor: c.brandTint }, pill]}
              />
            ) : null}
            {routes.map((r) => {
              const o = descriptors[r.key]?.options ?? {};
              const on = r.name === focusedName;
              const label = typeof o.title === 'string' ? o.title : r.name;
              const color = on ? c.label : c.tabInactive;
              return (
                <Pressable
                  key={r.key}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={o.tabBarAccessibilityLabel ?? label}
                  onPress={() => go(r.name, r.key, r.params)}
                  style={{ flex: 1, height: 52, alignItems: 'center', justifyContent: 'center', gap: 3, ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : null) }}
                >
                  <View>
                    <Icon name={icons[r.name] ?? 'home'} size={23} color={color} filled={on} />
                    {o.tabBarBadge !== undefined ? (
                      <View
                        style={{
                          position: 'absolute',
                          top: -4,
                          right: -10,
                          minWidth: 17,
                          height: 17,
                          borderRadius: 9,
                          paddingHorizontal: 4,
                          backgroundColor: c.danger,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 10, lineHeight: 12 }} weight="700">
                          {String(o.tabBarBadge)}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={{ fontSize: 10.5, lineHeight: 13, color }} weight={on ? '700' : '500'} numberOfLines={1}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
      {fabRoute ? (
        <PressableScale
          onPress={() => go(fabRoute.name, fabRoute.key)}
          accessibilityRole="button"
          accessibilityLabel={t('Add an expense')}
          scaleTo={0.9}
          style={[
            { width: PILL_TAB_BAR_HEIGHT, height: PILL_TAB_BAR_HEIGHT, borderRadius: PILL_TAB_BAR_HEIGHT / 2, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center' },
            shadow,
          ]}
        >
          <Icon name="plus" size={28} color={c.onBrand} strokeWidth={2.4} />
        </PressableScale>
      ) : null}
    </View>
  );
}
