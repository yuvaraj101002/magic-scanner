import { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';

/**
 * Frosted-glass panel. BlurView blurs the aurora behind it; a faint white
 * overlay + hairline border gives the glassmorphism edge.
 */
export function GlassCard({
  children,
  className,
  intensity = 36,
  style,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.outer, style]}>
      <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
      <View className={className} style={styles.tint}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  tint: { flex: 1 },
});
