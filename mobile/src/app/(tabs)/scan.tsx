import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientBackground } from '@/components/ui/GradientBackground';
import { AppText } from '@/components/ui/AppText';
import { GlassCard } from '@/components/ui/GlassCard';
import { ScanReticle } from '@/components/ScanReticle';
import { FadeInUp } from '@/components/motion';

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  return (
    <GradientBackground accent="#C084FC">
      <View style={{ flex: 1, paddingTop: insets.top + 18, paddingHorizontal: 20 }}>
        <FadeInUp>
          <AppText variant="eyebrow">Scan</AppText>
          <AppText variant="hero" className="mt-1">
            Point &amp; reveal
          </AppText>
        </FadeInUp>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <FadeInUp delay={100}>
            <ScanReticle />
          </FadeInUp>
          <FadeInUp delay={200}>
            <AppText variant="muted" className="mt-8 text-center">
              Center a Magic Scanner code in the frame
            </AppText>
          </FadeInUp>
        </View>

        <FadeInUp delay={260}>
          <GlassCard className="px-5 py-4" style={{ marginBottom: insets.bottom + 110 }}>
            <AppText variant="muted" className="text-center">
              {Platform.OS === 'web'
                ? 'Scanner preview. Live browser camera scanning (html5-qrcode) is enabled in the Scan feature step.'
                : 'Scanner preview. Live camera scanning (expo-camera) is enabled in the Scan feature step.'}
            </AppText>
          </GlassCard>
        </FadeInUp>
      </View>
    </GradientBackground>
  );
}
