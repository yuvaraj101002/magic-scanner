import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * Dark aurora/mesh backdrop. Pass an `accent` (per-type hex) to tint the
 * top-right glow so each type's screens feel color-coded.
 */
export function GradientBackground({ children, accent }: { children?: ReactNode; accent?: string }) {
  const glow = accent ?? '#7C3AED';
  return (
    <View style={styles.root}>
      <LinearGradient colors={['#0B0B12', '#07070C']} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={[glow, 'transparent'] as const}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={[styles.blob, { top: -170, right: -110, opacity: 0.34 }]}
      />
      <LinearGradient
        colors={['#1D4ED8', 'transparent'] as const}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.blob, { bottom: -190, left: -130, opacity: 0.26 }]}
      />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#07070C' },
  content: { flex: 1 },
  blob: { position: 'absolute', width: 400, height: 400, borderRadius: 999 },
});
