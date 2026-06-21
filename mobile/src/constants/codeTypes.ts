import {
  Luggage,
  HeartPulse,
  Gift,
  Flower2,
  Sparkles,
  Package,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';

export type CodeTypeKey =
  | 'lost_found'
  | 'ice_medical'
  | 'time_capsule'
  | 'memorial'
  | 'ar_reveal'
  | 'storage_label'
  | 'tip_support';

export interface CodeTypeDef {
  key: CodeTypeKey;
  name: string;
  tagline: string;
  /** Solid accent (hex). */
  accent: string;
  /** Translucent accent for soft backgrounds. */
  accentSoft: string;
  /** Two-stop gradient for tiles / headers. */
  gradient: readonly [string, string];
  Icon: LucideIcon;
}

export const CODE_TYPES: readonly CodeTypeDef[] = [
  {
    key: 'lost_found',
    name: 'Lost & Found',
    tagline: 'Reunite lost items with their owner',
    accent: '#3B82F6',
    accentSoft: 'rgba(59,130,246,0.16)',
    gradient: ['#60A5FA', '#1D4ED8'],
    Icon: Luggage,
  },
  {
    key: 'ice_medical',
    name: 'Emergency Medical',
    tagline: 'Critical info, readable by anyone',
    accent: '#EF4444',
    accentSoft: 'rgba(239,68,68,0.16)',
    gradient: ['#F87171', '#DC2626'],
    Icon: HeartPulse,
  },
  {
    key: 'time_capsule',
    name: 'Time Capsule',
    tagline: 'A message unlocked by time or place',
    accent: '#A855F7',
    accentSoft: 'rgba(168,85,247,0.16)',
    gradient: ['#C084FC', '#7C3AED'],
    Icon: Gift,
  },
  {
    key: 'memorial',
    name: 'Memorial',
    tagline: 'A lasting tribute to a loved one',
    accent: '#9CA3AF',
    accentSoft: 'rgba(156,163,175,0.16)',
    gradient: ['#CBD5E1', '#64748B'],
    Icon: Flower2,
  },
  {
    key: 'ar_reveal',
    name: 'Reveal',
    tagline: 'A full-screen animated surprise',
    accent: '#22C55E',
    accentSoft: 'rgba(34,197,94,0.16)',
    gradient: ['#4ADE80', '#16A34A'],
    Icon: Sparkles,
  },
  {
    key: 'storage_label',
    name: 'Storage Label',
    tagline: 'Know what is in every box',
    accent: '#F59E0B',
    accentSoft: 'rgba(245,158,11,0.16)',
    gradient: ['#FBBF24', '#D97706'],
    Icon: Package,
  },
  {
    key: 'tip_support',
    name: 'Tip / Support',
    tagline: 'Let people thank you with a tip',
    accent: '#14B8A6',
    accentSoft: 'rgba(20,184,166,0.16)',
    gradient: ['#2DD4BF', '#0D9488'],
    Icon: Wallet,
  },
] as const;

export const CODE_TYPE_MAP: Record<CodeTypeKey, CodeTypeDef> = CODE_TYPES.reduce(
  (acc, t) => {
    acc[t.key] = t;
    return acc;
  },
  {} as Record<CodeTypeKey, CodeTypeDef>,
);

export function getType(key: string | undefined): CodeTypeDef | undefined {
  if (!key) return undefined;
  return CODE_TYPE_MAP[key as CodeTypeKey];
}
