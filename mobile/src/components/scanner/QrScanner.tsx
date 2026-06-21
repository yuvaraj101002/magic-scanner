import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Camera } from 'lucide-react-native';
import { AppText } from '../ui/AppText';
import { GradientButton } from '../ui/GradientButton';
import { ScanReticle } from '../ScanReticle';
import type { QrScannerProps } from './types';

/**
 * Native QR scanner (iOS/Android) via expo-camera's CameraView.
 * Handles its own permission gating, mounts the camera only while `active`
 * (releases it on blur / after a hit), and self-debounces detections.
 */
export function QrScanner({ active, onScan, accent = '#C084FC' }: QrScannerProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const lock = useRef(false);

  // Re-arm when the scanner becomes active again (e.g. returning to the tab).
  useEffect(() => {
    if (active) lock.current = false;
  }, [active]);

  if (!permission) {
    return (
      <View style={styles.center}>
        <AppText variant="muted">Preparing camera…</AppText>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <View style={[styles.chip, { backgroundColor: `${accent}28` }]}>
          <Camera size={30} color={accent} />
        </View>
        <AppText variant="heading" className="mt-4 text-center">
          Camera access needed
        </AppText>
        <AppText variant="muted" className="mt-1 text-center" style={{ maxWidth: 280 }}>
          Allow camera access to scan Magic Scanner codes.
        </AppText>
        <GradientButton
          label={permission.canAskAgain ? 'Enable camera' : 'Open settings'}
          onPress={requestPermission}
          gradient={['#C084FC', '#6D28D9']}
          style={{ marginTop: 18 }}
        />
      </View>
    );
  }

  return (
    <View style={styles.fill}>
      {active ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => {
            if (lock.current) return;
            lock.current = true;
            onScan(data);
            // Re-arm so an invalid code can be retried; valid codes navigate away first.
            setTimeout(() => {
              lock.current = false;
            }, 1500);
          }}
        />
      ) : null}
      <View style={styles.reticleWrap} pointerEvents="none">
        <ScanReticle accent={accent} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#07070C' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  chip: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  reticleWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
