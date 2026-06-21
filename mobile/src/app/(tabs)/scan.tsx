import { useCallback, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { GradientBackground } from '@/components/ui/GradientBackground';
import { AppText } from '@/components/ui/AppText';
import { GlassCard } from '@/components/ui/GlassCard';
import { QrScanner } from '@/components/scanner/QrScanner';
import { FadeInUp } from '@/components/motion';
import { parseMagicLink } from '@/lib/scan';

const ACCENT = '#C084FC';

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [focused, setFocused] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [invalid, setInvalid] = useState(false);

  // Scan only while the tab is focused; reset state each time we return to it.
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      setScanned(false);
      setInvalid(false);
      return () => setFocused(false);
    }, []),
  );

  const handleScan = useCallback(
    (data: string) => {
      const parsed = parseMagicLink(data);
      if (!parsed) {
        setInvalid(true);
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        }
        setTimeout(() => setInvalid(false), 2500);
        return;
      }
      setScanned(true); // stop scanning while we navigate
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      router.push({ pathname: '/q/[slug]', params: { slug: parsed.slug, s: parsed.sig } });
    },
    [router],
  );

  const active = focused && !scanned;

  return (
    <GradientBackground accent={ACCENT}>
      <QrScanner active={active} onScan={handleScan} accent={ACCENT} />

      <View
        pointerEvents="box-none"
        style={[StyleSheet.absoluteFill, { paddingTop: insets.top + 18, paddingHorizontal: 20 }]}>
        <FadeInUp>
          <AppText variant="eyebrow" style={{ color: ACCENT }}>
            Scan
          </AppText>
          <AppText variant="hero" className="mt-1">
            Point &amp; reveal
          </AppText>
        </FadeInUp>

        <View style={{ flex: 1 }} pointerEvents="none" />

        <View style={{ alignItems: 'center', paddingBottom: insets.bottom + 120 }} pointerEvents="none">
          {invalid ? (
            <GlassCard className="px-5 py-3">
              <AppText variant="bodyMedium" style={{ color: '#FCA5A5' }}>
                That&apos;s not a Magic Scanner code
              </AppText>
            </GlassCard>
          ) : (
            <AppText variant="muted" className="text-center">
              Center a Magic Scanner code in the frame
            </AppText>
          )}
        </View>
      </View>
    </GradientBackground>
  );
}
