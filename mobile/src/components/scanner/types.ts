/** Shared props for the platform-specific QR scanner implementations. */
export interface QrScannerProps {
  /** Scan only while true (gated on tab focus + not-yet-scanned). */
  active: boolean;
  /** Called with the raw decoded string on each detection (self-debounced). */
  onScan: (data: string) => void;
  accent?: string;
}
