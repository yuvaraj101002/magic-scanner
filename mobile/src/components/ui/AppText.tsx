import { Text, type TextProps } from 'react-native';

const variants = {
  hero: 'font-display text-ink text-4xl leading-tight',
  title: 'font-display text-ink text-3xl leading-tight',
  heading: 'font-display-semibold text-ink text-lg',
  body: 'font-body text-ink text-base',
  bodyMedium: 'font-body-medium text-ink text-base',
  muted: 'font-body text-ink-muted text-sm',
  eyebrow: 'font-body-semibold text-ink-muted text-xs tracking-[3px] uppercase',
} as const;

export type AppTextVariant = keyof typeof variants;

export function AppText({
  variant = 'body',
  className,
  ...rest
}: TextProps & { variant?: AppTextVariant; className?: string }) {
  return <Text className={`${variants[variant]} ${className ?? ''}`} {...rest} />;
}
