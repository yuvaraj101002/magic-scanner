import { StyleSheet, View, type ViewStyle } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import type { LucideIcon } from 'lucide-react-native';

/**
 * Branded QR: dark modules on a white tile, framed with the type's accent glow,
 * and (optionally) the type icon in the center. We use error-correction level "H"
 * (~30% recoverable) so the small center chip never breaks scannability.
 *
 * Thin wrapper over react-native-qrcode-svg — swapping the renderer later is a
 * one-file change. The value is the signed public URL (PUBLIC_BASE_URL/q/slug?s=sig).
 */
export function QRBranded({
  value,
  size = 220,
  accent = '#A855F7',
  Icon,
  showLogo = true,
  style,
}: {
  value: string;
  size?: number;
  accent?: string;
  Icon?: LucideIcon;
  showLogo?: boolean;
  style?: ViewStyle;
}) {
  const chip = Math.round(size * 0.2);
  return (
    <View style={[styles.frame, { borderColor: `${accent}55`, shadowColor: accent }, style]}>
      <View style={styles.tile}>
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          {value ? (
            <QRCode
              value={value}
              size={size}
              color="#0B0B12"
              backgroundColor="#FFFFFF"
              ecl="H"
              quietZone={6}
            />
          ) : null}
          {showLogo && Icon ? (
            <View style={[styles.logoWrap, { width: chip, height: chip, borderRadius: chip / 3 }]}>
              <View style={[styles.logoInner, { backgroundColor: accent, borderRadius: chip / 3.6 }]}>
                <Icon size={Math.round(chip * 0.56)} color="#FFFFFF" strokeWidth={2.4} />
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    padding: 10,
    borderRadius: 36,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
    shadowOpacity: 0.45,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 14 },
    elevation: 14,
  },
  tile: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 16 },
  logoWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  logoInner: { width: '82%', height: '82%', alignItems: 'center', justifyContent: 'center' },
});
