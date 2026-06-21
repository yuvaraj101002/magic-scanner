import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, Easing } from 'react-native-reanimated';

const SIZE = 240;
const CORNER = 34;

function Corner({ pos }: { pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  const base: object[] = [styles.corner];
  if (pos === 'tl') base.push({ top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 14 });
  if (pos === 'tr') base.push({ top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 14 });
  if (pos === 'bl') base.push({ bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 14 });
  if (pos === 'br') base.push({ bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 14 });
  return <View style={base} />;
}

/** Animated QR scanning frame: corner brackets + a sweeping laser line. */
export function ScanReticle({ accent = '#C084FC' }: { accent?: string }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(withTiming(SIZE - 6, { duration: 1900, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [y]);
  const laser = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));

  return (
    <View style={[styles.frame, { borderColor: 'rgba(255,255,255,0.06)' }]}>
      <Corner pos="tl" />
      <Corner pos="tr" />
      <Corner pos="bl" />
      <Corner pos="br" />
      <Animated.View style={[styles.laser, laser, { backgroundColor: accent, shadowColor: accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: SIZE, height: SIZE, borderRadius: 18, overflow: 'hidden' },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderColor: '#fff' },
  laser: {
    position: 'absolute',
    left: 10,
    right: 10,
    height: 2.5,
    borderRadius: 2,
    opacity: 0.9,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
});
