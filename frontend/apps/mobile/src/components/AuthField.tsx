import { useState, type Ref } from 'react';
import { Pressable, View, type TextInput, type TextInputProps } from 'react-native';

import { useT } from '@/i18n';
import { useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';
import { KeyboardInput } from './KeyboardScreen';
import { font } from './ui';

/**
 * Reference Login field: a soft grey pill with a leading icon and the placeholder inside. Focus draws a dark border,
 * `valid` shows a green check, `secure` adds the show/hide eye. `label` is the field's accessible name.
 */
export function AuthField({
  label,
  icon,
  valid,
  secure,
  ref,
  ...props
}: TextInputProps & { label: string; icon: IconName; valid?: boolean; secure?: boolean; ref?: Ref<TextInput> }) {
  const { c } = useTheme();
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState(false);
  const { t } = useT();
  return (
    <View
      style={{
        height: 54,
        borderRadius: 16,
        backgroundColor: focused ? c.bg : c.fill,
        borderWidth: 1.5,
        borderColor: focused ? c.label : 'transparent',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingLeft: 16,
        paddingRight: secure || valid ? 6 : 16,
      }}
    >
      <Icon name={icon} size={19} color={focused ? c.label : c.secondary} />
      <KeyboardInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor={c.secondary}
        secureTextEntry={secure && !show}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[{ flex: 1, height: 52, fontSize: 16, color: c.label }, font('400')]}
      />
      {valid && !secure ? (
        <View style={{ width: 40, alignItems: 'center' }}>
          <Icon name="checkCircle" size={20} color={c.positive} filled />
        </View>
      ) : null}
      {secure ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={show ? t('Hide password') : t('Show password')}
          onPress={() => setShow((v) => !v)}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name={show ? 'eye' : 'eyeOff'} size={19} color={c.secondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
