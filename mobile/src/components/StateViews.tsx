import { ReactNode, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { type LucideIcon } from 'lucide-react-native';
import { AppText } from './ui/AppText';
import { GlassCard } from './ui/GlassCard';
import { PressableScale } from './ui/PressableScale';

function Pulse({ children, style }: { children?: ReactNode; style?: object }) {
  const o = useSharedValue(0.5);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 850 }), -1, true);
  }, [o]);
  const a = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}

export function SkeletonCard() {
  return (
    <View style={styles.skeleton}>
      <Pulse style={styles.skelIcon} />
      <View style={{ flex: 1, gap: 8 }}>
        <Pulse style={[styles.skelLine, { width: '60%' }]} />
        <Pulse style={[styles.skelLine, { width: '40%' }]} />
      </View>
    </View>
  );
}

export function LoadingCards({ count = 3 }: { count?: number }) {
  return (
    <View style={{ gap: 14 }} accessibilityLabel="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </View>
  );
}

export function EmptyState({
  title,
  subtitle,
  Icon,
}: {
  title: string;
  subtitle?: string;
  Icon?: LucideIcon;
}) {
  return (
    <GlassCard className="items-center px-6 py-10" style={{ marginTop: 8 }}>
      {Icon ? (
        <View style={styles.emptyIcon}>
          <Icon size={28} color="#A855F7" />
        </View>
      ) : null}
      <AppText variant="heading" className="text-center">
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="muted" className="mt-1 text-center">
          {subtitle}
        </AppText>
      ) : null}
    </GlassCard>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <GlassCard className="items-center px-6 py-8" style={{ marginTop: 8 }}>
      <AppText variant="heading" className="text-center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="muted" className="mt-1 text-center">
          {message}
        </AppText>
      ) : null}
      {onRetry ? (
        <PressableScale onPress={onRetry} style={styles.retryBtn}>
          <AppText variant="bodyMedium">Try again</AppText>
        </PressableScale>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  skelIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.12)' },
  skelLine: { height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.12)' },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(168,85,247,0.16)',
    marginBottom: 14,
  },
  retryBtn: {
    marginTop: 16,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
});
