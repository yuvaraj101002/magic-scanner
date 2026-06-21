import { ActivityIndicator, StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

type Variant = 'primary' | 'secondary' | 'danger';

/** Primary call-to-action button. `primary` = accent gradient; `secondary` = glass; `danger` = red. */
export function GradientButton({
  label,
  onPress,
  gradient = ['#C084FC', '#6D28D9'],
  variant = 'primary',
  Icon,
  loading = false,
  disabled = false,
  style,
}: {
  label: string;
  onPress?: () => void;
  gradient?: readonly [string, string];
  variant?: Variant;
  Icon?: LucideIcon;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const isDisabled = disabled || loading;
  const textColor = variant === 'primary' ? '#FFFFFF' : variant === 'danger' ? '#FCA5A5' : '#F4F4FA';
  const variantStyle =
    variant === 'secondary' ? styles.secondary : variant === 'danger' ? styles.danger : undefined;

  return (
    <PressableScale
      accessibilityLabel={label}
      onPress={onPress}
      disabled={isDisabled}
      style={[{ borderRadius: 999, opacity: isDisabled ? 0.55 : 1 }, style]}>
      <View style={[styles.base, variantStyle]}>
        {variant === 'primary' ? (
          <LinearGradient
            colors={gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        <View style={styles.row}>
          {loading ? (
            <ActivityIndicator color={textColor} />
          ) : (
            <>
              {Icon ? <Icon size={19} color={textColor} strokeWidth={2.4} /> : null}
              <AppText variant="heading" style={{ color: textColor, fontSize: 16 }}>
                {label}
              </AppText>
            </>
          )}
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: 999,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  secondary: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  danger: {
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(239,68,68,0.4)',
  },
});
