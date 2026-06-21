import { useState } from 'react';
import {
  Platform,
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type TextInputProps,
  type TextStyle,
} from 'react-native';
import { AppText } from './AppText';

// react-native-web draws a focus outline on inputs; suppress it (we draw our own accent border).
const WEB_NO_OUTLINE = (Platform.OS === 'web' ? { outlineStyle: 'none' } : null) as TextStyle | null;

/** Premium labeled text input: glass field, accent focus border, inline error + char counter. */
export function TextField({
  label,
  value,
  onChangeText,
  onBlur,
  placeholder,
  error,
  helper,
  multiline = false,
  accent = '#A855F7',
  maxLength,
  autoFocus,
  autoCapitalize = 'sentences',
  keyboardType,
  returnKeyType,
  onSubmitEditing,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  error?: string;
  helper?: string;
  multiline?: boolean;
  accent?: string;
  maxLength?: number;
  autoFocus?: boolean;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  keyboardType?: KeyboardTypeOptions;
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: TextInputProps['onSubmitEditing'];
}) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? '#F87171' : focused ? accent : 'rgba(255,255,255,0.12)';

  return (
    <View style={{ gap: 8 }}>
      <View style={styles.labelRow}>
        <AppText variant="eyebrow" style={{ letterSpacing: 1.5 }}>
          {label}
        </AppText>
        {maxLength ? (
          <AppText variant="muted" style={{ fontSize: 11, color: '#6E6E86' }}>
            {value.length}/{maxLength}
          </AppText>
        ) : null}
      </View>

      <View style={[styles.field, multiline && styles.fieldMultiline, { borderColor }]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          placeholder={placeholder}
          placeholderTextColor="#5A5A70"
          style={[styles.input, multiline && styles.inputMultiline, WEB_NO_OUTLINE]}
          multiline={multiline}
          maxLength={maxLength}
          autoFocus={autoFocus}
          autoCapitalize={autoCapitalize}
          keyboardType={keyboardType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          selectionColor={accent}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      </View>

      {error ? (
        <AppText variant="muted" style={{ color: '#F87171' }}>
          {error}
        </AppText>
      ) : helper ? (
        <AppText variant="muted" style={{ color: '#6E6E86' }}>
          {helper}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  field: {
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 14,
    minHeight: 54,
    justifyContent: 'center',
  },
  fieldMultiline: { minHeight: 124, paddingVertical: 12 },
  input: {
    color: '#F4F4FA',
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    paddingVertical: Platform.OS === 'web' ? 14 : 8,
  },
  inputMultiline: { minHeight: 100 },
});
