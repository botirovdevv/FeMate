import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Inter_800ExtraBold } from '@expo-google-fonts/inter/800ExtraBold';
// The wordmark keeps its own brand face.
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { router, Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { useSlate } from '@/components/slate';
import { Button, Text } from '@/components/ui';

import { queryClient } from '@/lib/queries';
import { ToastHost } from '@/components/Toast';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';
import { useT } from '@/i18n';

// Shown instead of a white screen when a screen throws while rendering.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const { c } = useTheme();
  const { t } = useT();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 14 }}>
      <Icon name="info" size={40} color={c.secondary} />
      <Text variant="title2" style={{ textAlign: 'center' }}>
        {t('Something went wrong on this screen')}
      </Text>
      <Text variant="footnote" color="secondary" style={{ textAlign: 'center' }} selectable>
        {error.message}
      </Text>
      <Button title={t('Try again')} icon="refresh" size="medium" onPress={retry} />
    </View>
  );
}

export default function RootLayout() {
  const hydrate = useSession((s) => s.hydrate);
  const { c, dark } = useTheme();
  const slate = useSlate();
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Manrope_800ExtraBold,
  });

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  // When the session ends anywhere (expired token on any screen, sign-out), go to sign-in.
  const token = useSession((s) => s.token);
  const prevToken = useRef(token);
  useEffect(() => {
    if (prevToken.current && !token) router.replace('/login');
    prevToken.current = token;
  }, [token]);

  // Bundled fonts load in a moment; until then keep the (black) background instead of flashing the system font.
  // A load failure falls back to the system font rather than blocking the app.
  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: '#000000' }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style={dark ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
            <Stack.Screen name="index" options={{ animation: 'fade' }} />
            <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
            <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
            <Stack.Screen name="appearance" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="connect-bank" />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen name="settings" />
            <Stack.Screen name="transactions" />
            <Stack.Screen name="card" />
            <Stack.Screen name="balances" />
            <Stack.Screen
              name="money"
              options={{
                presentation: 'formSheet',
                sheetAllowedDetents: [0.92],
                sheetGrabberVisible: true,
                sheetCornerRadius: 28,
                contentStyle: { backgroundColor: c.sheet },
              }}
            />
            <Stack.Screen
              name="transaction/[id]"
              options={{
                presentation: 'formSheet',
                sheetAllowedDetents: [0.8],
                sheetGrabberVisible: true,
                sheetCornerRadius: 28,
                contentStyle: { backgroundColor: c.sheet },
              }}
            />
            <Stack.Screen
              name="action/[id]"
              options={{
                presentation: 'formSheet',
                sheetAllowedDetents: [0.86],
                sheetGrabberVisible: true,
                sheetCornerRadius: 28,
                contentStyle: { backgroundColor: c.sheet },
              }}
            />
            {(['family/create', 'family/join', 'family/budget', 'family/invite', 'family/request'] as const).map((name) => (
              <Stack.Screen
                key={name}
                name={name}
                options={{
                  presentation: 'formSheet',
                  sheetAllowedDetents: name === 'family/invite' || name === 'family/join' ? [0.7] : [0.92],
                  sheetGrabberVisible: true,
                  sheetCornerRadius: 28,
                  contentStyle: { backgroundColor: slate.bg },
                }}
              />
            ))}
          </Stack>
          <ToastHost />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
