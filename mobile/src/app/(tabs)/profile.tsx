import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Activity, Fingerprint, Server, ShieldAlert, type LucideIcon } from 'lucide-react-native';
import { GradientBackground } from '@/components/ui/GradientBackground';
import { AppText } from '@/components/ui/AppText';
import { GlassCard } from '@/components/ui/GlassCard';
import { FadeInUp } from '@/components/motion';
import { getOwnerId } from '@/lib/owner';
import { API_BASE_URL } from '@/lib/api';
import { useHealth } from '@/hooks/useApi';

function shorten(id: string): string {
  if (!id) return '…';
  if (id.length <= 16) return id;
  return `${id.slice(0, 8)}…${id.slice(-4)}`;
}

function Row({ Icon, label, value, valueColor }: { Icon: LucideIcon; label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Icon size={19} color="#C084FC" />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="muted">{label}</AppText>
        <AppText variant="bodyMedium" numberOfLines={1} style={valueColor ? { color: valueColor } : undefined}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [ownerId, setOwnerId] = useState('');
  const health = useHealth();

  useEffect(() => {
    getOwnerId()
      .then(setOwnerId)
      .catch(() => {});
  }, []);

  const ok = health.data?.ok === true;
  const connLabel = health.isLoading ? 'Connecting…' : ok ? 'Connected' : 'Offline';
  const connColor = health.isLoading ? '#F59E0B' : ok ? '#22C55E' : '#EF4444';

  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 18, paddingHorizontal: 20, paddingBottom: insets.bottom + 140 }}
        showsVerticalScrollIndicator={false}>
        <FadeInUp>
          <AppText variant="eyebrow">Profile</AppText>
          <AppText variant="hero" className="mt-1">
            Settings
          </AppText>
        </FadeInUp>

        <FadeInUp delay={80}>
          <GlassCard className="mt-6 p-2">
            <Row Icon={Fingerprint} label="Device identity" value={shorten(ownerId)} />
            <View style={styles.divider} />
            <Row Icon={Server} label="API endpoint" value={API_BASE_URL.replace(/^https?:\/\//, '')} />
            <View style={styles.divider} />
            <Row Icon={Activity} label="Connection" value={connLabel} valueColor={connColor} />
          </GlassCard>
        </FadeInUp>

        <FadeInUp delay={160}>
          <GlassCard className="mt-4 flex-row gap-3 p-4">
            <ShieldAlert size={20} color="#F59E0B" style={{ marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <AppText variant="heading">Placeholder identity</AppText>
              <AppText variant="muted" className="mt-1">
                You&apos;re identified by an anonymous device id sent as X-Owner-Id. This is temporary,
                pre-auth, and not secure — email sign-in replaces it later.
              </AppText>
            </View>
          </GlassCard>
        </FadeInUp>

        <FadeInUp delay={220}>
          <AppText variant="muted" className="mt-6 text-center">
            Magic Scanner · v0.1 · Phase 1 scaffold
          </AppText>
        </FadeInUp>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(192,132,252,0.14)',
  },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.08)', marginHorizontal: 12 },
});
