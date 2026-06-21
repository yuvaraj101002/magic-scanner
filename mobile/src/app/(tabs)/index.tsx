import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Inbox, Plus } from 'lucide-react-native';
import { GradientBackground } from '@/components/ui/GradientBackground';
import { AppText } from '@/components/ui/AppText';
import { PressableScale } from '@/components/ui/PressableScale';
import { CodeCard } from '@/components/CodeCard';
import { EmptyState, ErrorState, LoadingCards } from '@/components/StateViews';
import { FadeInUp } from '@/components/motion';
import { API_BASE_URL } from '@/lib/api';
import { useHealth, useMyCodes } from '@/hooks/useApi';

function ConnectionPill() {
  const health = useHealth();
  const ok = health.data?.ok === true;
  const color = health.isLoading ? '#F59E0B' : ok ? '#22C55E' : '#EF4444';
  const label = health.isLoading ? 'Connecting…' : ok ? 'API connected' : 'API offline';
  return (
    <View style={styles.pill}>
      <View style={{ width: 8, height: 8, borderRadius: 5, backgroundColor: color }} />
      <AppText variant="muted" style={{ color: '#C9C9DA' }}>
        {label}
      </AppText>
      <AppText variant="muted" numberOfLines={1} style={{ color: '#6E6E86', flexShrink: 1 }}>
        {API_BASE_URL.replace(/^https?:\/\//, '')}
      </AppText>
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const codes = useMyCodes();

  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 18, paddingHorizontal: 20, paddingBottom: 170 }}
        showsVerticalScrollIndicator={false}>
        <FadeInUp>
          <AppText variant="eyebrow">Magic Scanner</AppText>
          <AppText variant="hero" className="mt-1">
            My codes
          </AppText>
        </FadeInUp>

        <FadeInUp delay={70}>
          <View className="mt-3">
            <ConnectionPill />
          </View>
        </FadeInUp>

        <View className="mt-6">
          {codes.isLoading ? <LoadingCards /> : null}

          {codes.isError ? (
            <ErrorState
              title="Couldn't load your codes"
              message="Make sure the API is running and MongoDB is started, then retry."
              onRetry={() => codes.refetch()}
            />
          ) : null}

          {codes.data && codes.data.length === 0 ? (
            <EmptyState
              Icon={Inbox}
              title="No codes yet"
              subtitle="Tap the + button to create your first Magic Scanner code."
            />
          ) : null}

          {codes.data && codes.data.length > 0 ? (
            <View style={{ gap: 14 }}>
              {codes.data.map((c, i) => (
                <FadeInUp key={c.id} delay={i * 60}>
                  <CodeCard code={c} />
                </FadeInUp>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.fabWrap, { bottom: insets.bottom + 98 }]} pointerEvents="box-none">
        <PressableScale
          accessibilityLabel="Create a code"
          onPress={() => router.push('/create/select-type')}
          style={{ borderRadius: 999 }}>
          <View style={styles.fab}>
            <LinearGradient
              colors={['#C084FC', '#6D28D9'] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Plus size={28} color="#fff" strokeWidth={2.6} />
          </View>
        </PressableScale>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.1)',
    maxWidth: '100%',
  },
  fabWrap: { position: 'absolute', right: 22 },
  fab: {
    width: 62,
    height: 62,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#7C3AED',
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
});
