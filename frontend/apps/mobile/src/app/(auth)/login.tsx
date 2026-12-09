import { Link, router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, View, type TextInput } from 'react-native';

import { AuthField, EMAIL_RE } from '@/components/AuthField';
import { AuthShell, Divider } from '@/components/AuthHero';
import { KeyboardScreen, useKeyboardHeight } from '@/components/KeyboardScreen';
import { Button, haptic, Text } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';
import { useT } from '@/i18n';
import { useCurtain } from '@/components/Curtain';
import { Stagger } from '@/components/motion';

export default function Login() {
  const { run: closeCurtain, curtain } = useCurtain();
  const { t } = useT();
  const { c } = useTheme();
  const signIn = useSession((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const passwordRef = useRef<TextInput>(null);
  const typing = useKeyboardHeight() > 0;

  const submit = async () => {
    if (busy) return; // the keyboard's Go key and the button can both fire
    setError(null);
    if (!email.trim() || !password) {
      haptic('warning');
      setError(t('Enter your email and password, or tap “Use demo account”.'));
      return;
    }
    setBusy(true);
    try {
      const res = await api.login({ email: email.trim(), password });
      await signIn(res.token);
      haptic('success');
      closeCurtain(() => router.replace('/(tabs)'));
    } catch (e) {
      haptic('warning');
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <KeyboardScreen style={{ backgroundColor: c.heroFrom }} bounces={false}>
        <AuthShell compact={typing} onBack={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}>
          <Stagger start={200} step={50}>
            <View style={{ gap: 6 }}>
              <Text variant="title" accessibilityRole="header">
                {t('Welcome back')}
              </Text>
              <Text variant="callout" color="secondary">
                {t('Sign in to pick up where your money left off.')}
              </Text>
            </View>

            <AuthField
              label={t('Email')}
              icon="mail"
              valid={EMAIL_RE.test(email.trim())}
              value={email}
              onChangeText={setEmail}
              placeholder={t('Email address')}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <AuthField
              ref={passwordRef}
              label={t('Password')}
              icon="lock"
              secure
              value={password}
              onChangeText={setPassword}
              placeholder={t('Password')}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
            />
            {error ? (
              <Text variant="footnote" color="danger" accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : null}

            <Button title={t('Sign in')} onPress={submit} loading={busy} style={{ marginTop: 4 }} />

            <Divider label={t('or')} />

            <Button
              title={t('Use demo account')}
              icon="user"
              variant="outline"
              onPress={() => {
                haptic('light');
                setEmail('aziz@femate.uz');
                setPassword('demo1234');
                setError(null);
              }}
            />

            <View style={{ flex: 1, minHeight: 8 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
              <Text variant="footnote" color="secondary">
                {t('New to FeMate?')}
              </Text>
              <Link href="/register" asChild>
                <Pressable accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center' }}>
                  <Text variant="footnote" weight="700">
                    {t('Create an account')}
                  </Text>
                </Pressable>
              </Link>
            </View>
          </Stagger>
        </AuthShell>
      </KeyboardScreen>
      {curtain}
    </View>
  );
}
