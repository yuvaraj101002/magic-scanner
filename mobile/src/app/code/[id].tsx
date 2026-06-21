import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import {
  Ban,
  Check,
  ChevronLeft,
  Copy,
  Eye,
  MapPin,
  Pause,
  Pencil,
  Play,
  Trash2,
} from 'lucide-react-native';
import { getType } from '@/constants/codeTypes';
import { GradientBackground } from '@/components/ui/GradientBackground';
import { AppText } from '@/components/ui/AppText';
import { GlassCard } from '@/components/ui/GlassCard';
import { GradientButton } from '@/components/ui/GradientButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { QRBranded } from '@/components/QRBranded';
import { RelayThread } from '@/components/RelayThread';
import { FadeInUp } from '@/components/motion';
import { ErrorState, LoadingCards } from '@/components/StateViews';
import { confirmAsync } from '@/lib/confirm';
import { timeAgo } from '@/lib/format';
import {
  useCode,
  useDeleteCode,
  useOwnerRelay,
  usePatchCode,
  usePostOwnerRelay,
} from '@/hooks/useApi';
import type { CodeStatus } from '@/lib/api';

const STATUS_COLOR: Record<CodeStatus, string> = {
  active: '#22C55E',
  paused: '#F59E0B',
  revoked: '#EF4444',
};

function SectionLabel({ children }: { children: string }) {
  return (
    <AppText variant="eyebrow" style={{ color: '#8A8AA0' }}>
      {children}
    </AppText>
  );
}

export default function CodeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const codeQ = useCode(id);
  const code = codeQ.data;
  const def = getType(code?.type);
  const accent = def?.accent ?? '#A855F7';
  const gradient = def?.gradient ?? (['#C084FC', '#6D28D9'] as const);
  const payload = (code?.payload ?? {}) as Record<string, unknown>;

  const patch = usePatchCode(id);
  const del = useDeleteCode();
  const relayQ = useOwnerRelay(id);
  const postRelay = usePostOwnerRelay(id);

  const [copied, setCopied] = useState(false);

  const supportsRelay = code?.type === 'lost_found' || code?.type === 'memorial';
  const sig = code ? (code.qrUrl.split('?s=')[1]?.split('&')[0] ?? '') : '';

  const copyLink = async () => {
    if (!code) return;
    await Clipboard.setStringAsync(code.qrUrl);
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const goEdit = () => {
    if (!code) return;
    router.push({ pathname: '/create/[type]', params: { type: code.type, id: code.id } });
  };

  const setStatus = (status: CodeStatus) => patch.mutate({ status });

  const revoke = async () => {
    const ok = await confirmAsync(
      'Revoke this code?',
      'Scanning it will stop working. You can reactivate it later.',
      'Revoke',
      true,
    );
    if (ok) setStatus('revoked');
  };

  const remove = async () => {
    const ok = await confirmAsync(
      'Delete this code?',
      'This permanently removes the code and its scan history.',
      'Delete',
      true,
    );
    if (ok) del.mutate(id, { onSuccess: () => router.back() });
  };

  return (
    <GradientBackground accent={accent}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 48,
        }}
        showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <PressableScale accessibilityLabel="Back" onPress={() => router.back()} style={styles.iconBtn}>
            <ChevronLeft size={24} color="#C9C9DA" />
          </PressableScale>
          {code ? (
            <PressableScale accessibilityLabel="Edit code" onPress={goEdit} style={styles.iconBtn}>
              <Pencil size={19} color="#C9C9DA" />
            </PressableScale>
          ) : null}
        </View>

        {codeQ.isLoading ? (
          <View style={{ marginTop: 24 }}>
            <LoadingCards count={3} />
          </View>
        ) : codeQ.isError || !code ? (
          <View style={{ marginTop: 24 }}>
            <ErrorState
              title="Couldn't load this code"
              message="It may have been deleted, or the API is unreachable."
              onRetry={() => codeQ.refetch()}
            />
          </View>
        ) : (
          <>
            <FadeInUp delay={20}>
              <View style={[styles.iconChip, { backgroundColor: def?.accentSoft ?? 'rgba(168,85,247,0.16)' }]}>
                {def?.Icon ? <def.Icon size={28} color={accent} /> : null}
              </View>
              <AppText variant="eyebrow" className="mt-4" style={{ color: accent }}>
                {def?.name ?? code.type}
              </AppText>
              <AppText variant="hero" className="mt-1">
                {code.title}
              </AppText>
              <View style={styles.statusRow}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: STATUS_COLOR[code.status] }} />
                <AppText variant="muted" style={{ color: STATUS_COLOR[code.status], textTransform: 'capitalize' }}>
                  {code.status}
                </AppText>
                <AppText variant="muted" style={{ color: '#6E6E86' }}>
                  · created {timeAgo(code.createdAt)}
                </AppText>
              </View>
            </FadeInUp>

            <FadeInUp delay={90} style={{ marginTop: 26 }}>
              <QRBranded value={code.qrUrl} accent={accent} Icon={def?.Icon} size={216} />
              <View style={styles.linkPill}>
                <AppText variant="muted" numberOfLines={1} style={{ flex: 1, color: '#A6A6BC', fontSize: 12 }}>
                  {code.qrUrl.replace(/^https?:\/\//, '')}
                </AppText>
              </View>
              <View style={styles.actionRow}>
                <GradientButton
                  label={copied ? 'Copied!' : 'Copy link'}
                  Icon={copied ? Check : Copy}
                  variant="secondary"
                  onPress={copyLink}
                  style={{ flex: 1 }}
                />
                <GradientButton label="Open as finder" Icon={Eye} gradient={gradient} onPress={() => router.push({ pathname: '/q/[slug]', params: { slug: code.slug, s: sig } })} style={{ flex: 1 }} />
              </View>
            </FadeInUp>

            <FadeInUp delay={150} style={{ marginTop: 24 }}>
              <SectionLabel>Content</SectionLabel>
              <GlassCard className="p-5" style={{ marginTop: 12 }}>
                <AppText variant="heading">{String(payload.itemName ?? code.title)}</AppText>
                {payload.ownerMessage ? (
                  <AppText variant="body" className="mt-2" style={{ color: '#C9C9DA' }}>
                    {String(payload.ownerMessage)}
                  </AppText>
                ) : (
                  <AppText variant="muted" className="mt-2">
                    No finder message set.
                  </AppText>
                )}
                <GradientButton
                  label="Edit content"
                  Icon={Pencil}
                  variant="secondary"
                  onPress={goEdit}
                  style={{ marginTop: 16, alignSelf: 'flex-start' }}
                />
              </GlassCard>
            </FadeInUp>

            <FadeInUp delay={210} style={{ marginTop: 24 }}>
              <SectionLabel>Activity</SectionLabel>
              <GlassCard className="p-5" style={{ marginTop: 12 }}>
                <View style={styles.statsRow}>
                  <View style={{ flex: 1 }}>
                    <AppText style={{ fontFamily: 'SpaceGrotesk_700Bold', color: '#F4F4FA', fontSize: 34 }}>
                      {code.analytics.scanCount}
                    </AppText>
                    <AppText variant="muted">{code.analytics.scanCount === 1 ? 'scan' : 'scans'}</AppText>
                  </View>
                  <View style={{ flex: 1.4 }}>
                    <AppText variant="muted">Last scanned</AppText>
                    <AppText variant="bodyMedium" className="mt-0.5">
                      {code.analytics.lastScannedAt ? timeAgo(code.analytics.lastScannedAt) : 'Never'}
                    </AppText>
                  </View>
                </View>

                {code.analytics.recentScans.length > 0 ? (
                  <View style={{ marginTop: 18, gap: 12 }}>
                    {code.analytics.recentScans.map((s, i) => (
                      <View key={i} style={styles.scanRow}>
                        <MapPin size={15} color="#7E7E96" />
                        <AppText variant="muted" style={{ flex: 1, color: '#C9C9DA' }} numberOfLines={1}>
                          {[s.city, s.country].filter(Boolean).join(', ') || 'Unknown location'}
                          {s.deviceType ? ` · ${s.deviceType}` : ''}
                        </AppText>
                        <AppText variant="muted" style={{ fontSize: 12 }}>
                          {timeAgo(s.scannedAt)}
                        </AppText>
                      </View>
                    ))}
                  </View>
                ) : (
                  <AppText variant="muted" style={{ marginTop: 14 }}>
                    No scans yet — share the code to see activity here.
                  </AppText>
                )}
              </GlassCard>
            </FadeInUp>

            {supportsRelay ? (
              <FadeInUp delay={270} style={{ marginTop: 24 }}>
                <SectionLabel>Messages from finders</SectionLabel>
                <GlassCard className="p-5" style={{ marginTop: 12 }}>
                  {relayQ.isLoading ? (
                    <AppText variant="muted">Loading messages…</AppText>
                  ) : (
                    <RelayThread
                      messages={relayQ.data ?? []}
                      accent={accent}
                      sending={postRelay.isPending}
                      onSend={(body) => postRelay.mutate(body)}
                      emptyHint="No messages yet. When someone scans this code and writes to you, it'll appear here."
                    />
                  )}
                </GlassCard>
              </FadeInUp>
            ) : null}

            <FadeInUp delay={330} style={{ marginTop: 24 }}>
              <SectionLabel>Manage</SectionLabel>
              <View style={{ marginTop: 12, gap: 12 }}>
                {code.status === 'revoked' ? (
                  <GradientButton
                    label="Reactivate code"
                    Icon={Play}
                    variant="secondary"
                    loading={patch.isPending}
                    onPress={() => setStatus('active')}
                    style={{ alignSelf: 'stretch' }}
                  />
                ) : (
                  <View style={styles.actionRow}>
                    <GradientButton
                      label={code.status === 'paused' ? 'Resume' : 'Pause'}
                      Icon={code.status === 'paused' ? Play : Pause}
                      variant="secondary"
                      loading={patch.isPending}
                      onPress={() => setStatus(code.status === 'paused' ? 'active' : 'paused')}
                      style={{ flex: 1 }}
                    />
                    <GradientButton label="Revoke" Icon={Ban} variant="danger" onPress={revoke} style={{ flex: 1 }} />
                  </View>
                )}
                <GradientButton
                  label="Delete code"
                  Icon={Trash2}
                  variant="danger"
                  loading={del.isPending}
                  onPress={remove}
                  style={{ alignSelf: 'stretch' }}
                />
              </View>
            </FadeInUp>
          </>
        )}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  iconChip: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 12 },
  linkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  scanRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
});
