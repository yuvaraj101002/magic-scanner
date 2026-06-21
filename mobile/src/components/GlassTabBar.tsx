import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useEffect } from 'react';
import { Home, ScanLine, User, type LucideIcon } from 'lucide-react-native';
import { AppText } from './ui/AppText';

// Minimal structural type for the (expo-router / React Navigation) tab bar props we use.
type GlassTabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigation: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => {
      defaultPrevented: boolean;
    };
    navigate: (name: string) => void;
  };
};

const TABS: Record<string, { label: string; Icon: LucideIcon }> = {
  index: { label: 'Home', Icon: Home },
  scan: { label: 'Scan', Icon: ScanLine },
  profile: { label: 'Profile', Icon: User },
};
const ACTIVE = '#C084FC';
const INACTIVE = '#7E7E96';

function TabButton({
  focused,
  label,
  Icon,
  onPress,
}: {
  focused: boolean;
  label: string;
  Icon: LucideIcon;
  onPress: () => void;
}) {
  const s = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    s.value = withSpring(focused ? 1 : 0, { damping: 14, stiffness: 160 });
  }, [focused, s]);
  const pillStyle = useAnimatedStyle(() => ({
    opacity: s.value,
    transform: [{ scale: 0.85 + s.value * 0.15 }],
  }));
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -s.value * 2 }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.tab}>
      <Animated.View style={[styles.pill, pillStyle]} />
      <Animated.View style={iconStyle}>
        <Icon size={23} color={focused ? ACTIVE : INACTIVE} strokeWidth={focused ? 2.4 : 2} />
      </Animated.View>
      <AppText
        variant="muted"
        style={{ color: focused ? ACTIVE : INACTIVE, fontSize: 11, marginTop: 3 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function GlassTabBar({ state, navigation }: GlassTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.barShadow}>
        <BlurView intensity={50} tint="dark" style={styles.bar}>
          {state.routes.map((route, index) => {
            const meta = TABS[route.name];
            if (!meta) return null;
            const focused = state.index === index;
            return (
              <TabButton
                key={route.key}
                focused={focused}
                label={meta.label}
                Icon={meta.Icon}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
                  const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                  if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
                }}
              />
            );
          })}
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  barShadow: {
    borderRadius: 28,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  bar: {
    flexDirection: 'row',
    borderRadius: 28,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(20,20,30,0.55)',
  },
  tab: { width: 78, alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  pill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 6,
    right: 6,
    borderRadius: 18,
    backgroundColor: 'rgba(192,132,252,0.16)',
  },
});
