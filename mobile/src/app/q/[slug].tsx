import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  Lock,
  MailCheck,
  PauseCircle,
  ShieldAlert,
  Sparkles,
  type LucideIcon,
} from 'lucide-react-native';
import { getType } from '@/constants/codeTypes';
import { resolveCode, apiErrorMessage, type ResolveResult } from '@/lib/api';
import { usePostFinderRelay } from '@/hooks/useApi';
import { GradientBackground } from '@/components/ui/GradientBackground';
import { AppText } from '@/components/ui/AppText';
import { GlassCard } from '@/components/ui/GlassCard';
import { GradientButton } from '@/components/ui/GradientButton';
import { TextField } from '@/components/ui/TextField';
import { FadeInUp } from '@/components/motion';

const DEFAULT_ACCENT = '#3B82F6'; // lost_found blue — the only live type's color
const DEFAULT_GRADIENT = ['#60A5FA', '#1D4ED8'] as const;

export default function PublicViewerScreen() {
  const { slug, s } = useLocalSearchParams<{ slug: string; s?: string }>();
  const sig = typeof s === 'string' ? s : '';
  const insets = useSafeAreaInsets();

  const resolveQ = useQuery<ResolveResult>({
    queryKey: ['resolve', slug, sig],
    queryFn: () => resolveCode(slug, sig),
    enabled: !!slug && !!sig,
    retry: 0,
  });

  const data = resolveQ.data;
  const def = getType(data?.type);
  const accent = def?.accent ?? DEFAULT_ACCENT;
  const gradient = def?.gradient ?? DEFAULT_GRADIENT;

  // Loading
  if (!sig) {
    return (
      <CenterScreen accent={DEFAULT_ACCENT} insets={insets}>
        <StateBlock
          accent={DEFAULT_ACCENT}
          Icon={ShieldAlert}
          title="This code isn't valid"
          subtitle="The link looks incomplete. Try scanning the code again."
        />
      </CenterScreen>
    );
  }

  if (resolveQ.isLoading) {
    return (
      <CenterScreen accent={DEFAULT_ACCENT} insets={insets}>
        <ActivityIndicator color="#C084FC" size="large" />
        <AppText variant="muted" className="mt-5">
          Resolving code…
        </AppText>
      </CenterScreen>
    );
  }

  // Invalid signature / unknown slug / network error → identical friendly screen.
  if (resolveQ.isError || !data) {
    return (
      <CenterScreen accent={DEFAULT_ACCENT} insets={insets}>
        <StateBlock
          accent={DEFAULT_ACCENT}
          Icon={ShieldAlert}
          title="This code isn't valid"
          subtitle="The link may be incomplete, or the code was removed by its owner."
        />
      </CenterScreen>
    );
  }

  // Paused / revoked
  if (data.status !== 'active') {
    const revoked = data.status === 'revoked';
    return (
      <CenterScreen accent={accent} insets={insets}>
        <StateBlock
          accent={accent}
          Icon={revoked ? ShieldAlert : PauseCircle}
          title={revoked ? 'This code is no longer active' : 'This code is paused'}
          subtitle={
            revoked
              ? 'Its owner has turned it off for good.'
              : 'The owner has temporarily turned it off. Check back later.'
          }
        />
      </CenterScreen>
    );
  }

  // Time/geo-locked (time_capsule etc.) — generic for now.
  if (data.locked) {
    return (
      <CenterScreen accent={accent} insets={insets}>
        <StateBlock
          accent={accent}
          Icon={Lock}
          title="Locked for now"
          subtitle={
            data.geo
              ? "You're not in the right place to unlock this yet."
              : 'This will unlock at a later time.'
          }
        />
      </CenterScreen>
    );
  }

  const payload = (data.payload ?? {}) as Record<string, unknown>;
  const Icon: LucideIcon = def?.Icon ?? Sparkles;

  // ---- Active: lost_found viewer ----
  if (data.type === 'lost_found') {
    return (
      <GradientBackground accent={accent}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={{
              paddingTop: insets.top + 28,
              paddingHorizontal: 22,
              paddingBottom: insets.bottom + 40,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <FadeInUp>
              <AppText variant="eyebrow" style={{ color: accent }}>
                Lost &amp; Found
              </AppText>
              <View style={[styles.chip, { backgroundColor: `${accent}28`, marginTop: 16 }]}>
                <Icon size={34} color={accent} />
              </View>
              <AppText variant="hero" className="mt-5">
                {String(payload.itemName ?? 'A lost item')}
              </AppText>
              <AppText variant="body" className="mt-2" style={{ color: '#C9C9DA' }}>
                Someone is hoping to get this back. If you found it, let them know below.
              </AppText>
            </FadeInUp>

            {payload.ownerMessage ? (
              <FadeInUp delay={90} style={{ marginTop: 22 }}>
                <GlassCard className="p-5">
                  <AppText variant="eyebrow" style={{ color: '#8A8AA0' }}>
                    A note from the owner
                  </AppText>
                  <AppText variant="body" className="mt-2" style={{ fontSize: 16 }}>
                    {String(payload.ownerMessage)}
                  </AppText>
                </GlassCard>
              </FadeInUp>
            ) : null}

            <FadeInUp delay={160} style={{ marginTop: 22 }}>
              <FinderMessageBox slug={slug} sig={sig} accent={accent} gradient={gradient} />
            </FadeInUp>

            <FadeInUp delay={240} style={{ marginTop: 28 }}>
              <AppText variant="muted" className="text-center" style={{ color: '#5A5A70' }}>
                Powered by Magic Scanner
              </AppText>
            </FadeInUp>
          </ScrollView>
        </KeyboardAvoidingView>
      </GradientBackground>
    );
  }

  // ---- Active: other types (viewers built in later phases) ----
  return (
    <CenterScreen accent={accent} insets={insets}>
      <StateBlock
        accent={accent}
        Icon={CheckCircle2}
        title={data.title || def?.name || 'Scanned'}
        subtitle={`This ${def?.name ?? 'Magic Scanner'} code is active. Its full viewer arrives in an upcoming step.`}
      />
    </CenterScreen>
  );
}

/** Finder → owner message composer with an inline success state. Private, in-app only. */
function FinderMessageBox({
  slug,
  sig,
  accent,
  gradient,
}: {
  slug: string;
  sig: string;
  accent: string;
  gradient: readonly [string, string];
}) {
  const post = usePostFinderRelay(slug, sig);
  const [text, setText] = useState('');

  if (post.isSuccess) {
    return (
      <GlassCard className="items-center p-6">
        <View style={[styles.chip, { backgroundColor: `${accent}28` }]}>
          <MailCheck size={30} color={accent} />
        </View>
        <AppText variant="heading" className="mt-4 text-center">
          Message sent
        </AppText>
        <AppText variant="muted" className="mt-1 text-center">
          The owner has been notified. Thank you for helping reunite this item. 🙏
        </AppText>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-5">
      <AppText variant="heading">Found it? Message the owner</AppText>
      <AppText variant="muted" className="mt-1 mb-4">
        Delivered privately in-app — the owner won&apos;t see your phone number or email.
      </AppText>
      <TextField
        label="Your message"
        placeholder="e.g. Hi! I found this at the central library front desk."
        value={text}
        onChangeText={setText}
        accent={accent}
        multiline
        maxLength={2000}
      />
      <GradientButton
        label="Send to owner"
        gradient={gradient}
        Icon={MailCheck}
        loading={post.isPending}
        disabled={!text.trim()}
        onPress={() => post.mutate(text.trim())}
        style={{ alignSelf: 'stretch', marginTop: 16 }}
      />
      {post.isError ? (
        <AppText variant="muted" style={{ color: '#F87171', marginTop: 12 }}>
          Couldn&apos;t send — {apiErrorMessage(post.error)}
        </AppText>
      ) : null}
    </GlassCard>
  );
}

function CenterScreen({
  children,
  accent,
  insets,
}: {
  children: React.ReactNode;
  accent: string;
  insets: { top: number; bottom: number };
}) {
  return (
    <GradientBackground accent={accent}>
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingHorizontal: 28,
        }}>
        {children}
      </View>
    </GradientBackground>
  );
}

function StateBlock({
  accent,
  Icon,
  title,
  subtitle,
}: {
  accent: string;
  Icon: LucideIcon;
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={{ alignItems: 'center', maxWidth: 360 }}>
      <View style={[styles.chip, { backgroundColor: `${accent}28`, width: 76, height: 76, borderRadius: 24 }]}>
        <Icon size={36} color={accent} />
      </View>
      <AppText variant="title" className="mt-6 text-center">
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="muted" className="mt-2 text-center">
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
