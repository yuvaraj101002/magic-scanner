import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import type { CodeTypeDef } from '@/constants/codeTypes';
import { AppText } from './ui/AppText';
import { PressableScale } from './ui/PressableScale';

/** A type-picker tile: accent gradient, frosted icon chip, name + tagline. */
export function TypeTile({ def, onPress }: { def: CodeTypeDef; onPress: () => void }) {
  return (
    <PressableScale
      accessibilityLabel={`Create a ${def.name} code`}
      onPress={onPress}
      style={styles.wrap}>
      <View style={styles.card}>
        <LinearGradient colors={def.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.45)'] as const} style={StyleSheet.absoluteFill} />
        <View style={styles.iconChip}>
          <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
          <def.Icon size={24} color="#fff" />
        </View>
        <View>
          <AppText variant="heading" numberOfLines={1}>
            {def.name}
          </AppText>
          <AppText variant="muted" numberOfLines={2} className="mt-0.5" style={{ color: 'rgba(255,255,255,0.85)' }}>
            {def.tagline}
          </AppText>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  card: {
    height: 158,
    borderRadius: 24,
    padding: 16,
    overflow: 'hidden',
    justifyContent: 'space-between',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  iconChip: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.4)',
  },
});
