import { Redirect, Tabs } from 'expo-router';

import { type IconName } from '@/components/Icon';
import { PillTabBar } from '@/components/PillTabBar';
import { useFamily } from '@/lib/queries';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';
import { useT } from '@/i18n';

const ICONS: Record<string, IconName> = {
  index: 'home',
  family: 'family',
  assistant: 'chat',
  reports: 'chart',
};

// Reference layout: four tabs in the pill plus the round "+". The agent lives behind the bell on Home,
// settings behind the avatar.
export default function TabsLayout() {
  const { c } = useTheme();
  const { t } = useT();
  const token = useSession((s) => s.token);
  const hydrated = useSession((s) => s.hydrated);
  const family = useFamily();

  if (hydrated && !token) return <Redirect href="/login" />;

  const waiting = family.data?.role === 'manager' ? family.data.requests.filter((r) => r.status === 'pending').length : 0;
  return (
    <Tabs
      tabBar={(props) => <PillTabBar {...props} icons={ICONS} hidden={['add', 'activity']} fab="add" />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.bg }, animation: 'fade' }}
    >
      <Tabs.Screen name="index" options={{ title: t('Home') }} />
      <Tabs.Screen
        name="family"
        options={{ title: t('Family'), tabBarBadge: waiting > 0 ? waiting : undefined }}
      />
      <Tabs.Screen name="assistant" options={{ title: t('Assistant') }} />
      <Tabs.Screen name="reports" options={{ title: t('Insights') }} />
      {/* Opened by the round "+" and by the bell on Home; not in the pill. */}
      <Tabs.Screen name="add" options={{ title: t('Add') }} />
      <Tabs.Screen name="activity" options={{ title: t('Agent') }} />
    </Tabs>
  );
}
