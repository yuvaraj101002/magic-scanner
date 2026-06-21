import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { getType } from '@/constants/codeTypes';
import type { ApiCode, CodeStatus } from '@/lib/api';
import { AppText } from './ui/AppText';
import { GlassCard } from './ui/GlassCard';
import { PressableScale } from './ui/PressableScale';

const STATUS_COLOR: Record<CodeStatus, string> = {
  active: '#22C55E',
  paused: '#F59E0B',
  revoked: '#EF4444',
};

function StatusPill({ status }: { status: CodeStatus }) {
  const color = STATUS_COLOR[status];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }} />
      <AppText variant="muted" style={{ color, textTransform: 'capitalize' }}>
        {status}
      </AppText>
    </View>
  );
}

export function CodeCard({ code }: { code: ApiCode }) {
  const t = getType(code.type);
  const router = useRouter();
  const accent = t?.accent ?? '#A855F7';
  const Icon = t?.Icon;

  return (
    <PressableScale
      accessibilityLabel={`${code.title}, ${t?.name ?? code.type}`}
      onPress={() => router.push({ pathname: '/code/[id]', params: { id: code.id } })}>
      <GlassCard className="flex-row items-center gap-4 p-4">
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 15,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: t?.accentSoft ?? 'rgba(168,85,247,0.16)',
          }}>
          {Icon ? <Icon size={23} color={accent} /> : null}
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="heading" numberOfLines={1}>
            {code.title}
          </AppText>
          <AppText variant="muted" numberOfLines={1}>
            {t?.name ?? code.type} · {code.scanCount} {code.scanCount === 1 ? 'scan' : 'scans'}
          </AppText>
        </View>
        <StatusPill status={code.status} />
      </GlassCard>
    </PressableScale>
  );
}
