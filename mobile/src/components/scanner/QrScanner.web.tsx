import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Html5Qrcode } from 'html5-qrcode';
import { AppText } from '../ui/AppText';
import type { QrScannerProps } from './types';

const ELEMENT_ID = 'magic-qr-reader';

/**
 * Web QR scanner via html5-qrcode (a DOM library). Lives in a .web.tsx so the
 * native bundle never imports it. Renders into a real <div> (nativeID -> id);
 * starts/stops the camera stream with `active`. Browsers only allow camera on
 * https or localhost.
 */
export function QrScanner({ active, onScan, accent = '#C084FC' }: QrScannerProps) {
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lock = useRef(false);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  useEffect(() => {
    if (!active) return;
    lock.current = false;
    setError(null);

    let disposed = false;
    let scanner: Html5Qrcode;
    try {
      scanner = new Html5Qrcode(ELEMENT_ID);
    } catch {
      setError('Scanner failed to initialize.');
      return;
    }
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decoded) => {
          if (lock.current) return;
          lock.current = true;
          onScanRef.current(decoded);
          setTimeout(() => {
            lock.current = false;
          }, 1500);
        },
        undefined,
      )
      .catch((e: unknown) => {
        if (disposed) return;
        const msg = e instanceof Error ? e.message : String(e);
        setError(
          /permission|notallowed|denied/i.test(msg)
            ? 'Camera permission denied.'
            : 'Camera unavailable. On the web, scanning needs https or localhost.',
        );
      });

    return () => {
      disposed = true;
      const s = scannerRef.current;
      scannerRef.current = null;
      if (s) {
        s.stop()
          .then(() => s.clear())
          .catch(() => {});
      }
    };
  }, [active]);

  return (
    <View style={styles.center}>
      <View style={[styles.box, { borderColor: `${accent}55` }]}>
        {/* html5-qrcode injects a <video> into this element (nativeID -> DOM id). */}
        <View nativeID={ELEMENT_ID} style={styles.reader} />
      </View>
      {error ? (
        <AppText variant="muted" className="mt-4 text-center" style={{ color: '#FCA5A5', maxWidth: 320 }}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  box: {
    width: 300,
    height: 300,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  reader: { width: 300, height: 300 },
});
