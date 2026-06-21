import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { CODE_TYPES } from '@/constants/codeTypes';
import { GradientBackground } from '@/components/ui/GradientBackground';
import { AppText } from '@/components/ui/AppText';
import { PressableScale } from '@/components/ui/PressableScale';
import { TypeTile } from '@/components/TypeTile';
import { FadeInUp } from '@/components/motion';

export default function SelectTypeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 18, paddingHorizontal: 20, paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <AppText variant="eyebrow">Create</AppText>
            <AppText variant="hero" className="mt-1">
              Choose a type
            </AppText>
          </View>
          <PressableScale accessibilityLabel="Close" onPress={() => router.back()} style={styles.close}>
            <X size={22} color="#C9C9DA" />
          </PressableScale>
        </View>

        <View style={styles.grid}>
          {CODE_TYPES.map((def, i) => (
            <FadeInUp key={def.key} delay={i * 55} style={styles.cell}>
              <TypeTile
                def={def}
                onPress={() => router.push({ pathname: '/create/[type]', params: { type: def.key } })}
              />
            </FadeInUp>
          ))}
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  close: {
    width: 42,
    height: 42,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 24, rowGap: 14 },
  cell: { width: '48%' },
});
