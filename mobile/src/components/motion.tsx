import { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

/**
 * Declarative entrance animation (the moti replacement — moti is incompatible
 * with Reanimated 4 on this SDK, so we use Reanimated's built-in entering API).
 */
export function FadeInUp({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
}) {
  return (
    <Animated.View entering={FadeInDown.duration(450).delay(delay)} style={style}>
      {children}
    </Animated.View>
  );
}

/** Stagger a list of children with an incremental delay. */
export function Stagger({
  children,
  step = 70,
  initialDelay = 0,
}: {
  children: ReactNode[];
  step?: number;
  initialDelay?: number;
}) {
  return (
    <>
      {children.map((child, i) => (
        <FadeInUp key={i} delay={initialDelay + i * step}>
          {child}
        </FadeInUp>
      ))}
    </>
  );
}
