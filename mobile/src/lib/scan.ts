/**
 * Parse a scanned QR string into the slug + signature of a Magic Scanner code.
 *
 * Our QRs encode `${PUBLIC_BASE_URL}/q/<slug>?s=<sig>`. We don't hard-code the
 * host (it differs between web localhost and a phone's LAN IP / future prod
 * domain) — we just look for the `/q/<slug>...s=<sig>` shape anywhere in the
 * decoded string. Returns null for anything that isn't one of our codes.
 */
export function parseMagicLink(data: string): { slug: string; sig: string } | null {
  if (!data) return null;
  const m = data.match(/\/q\/([^/?#\s]+)[^#]*?[?&]s=([^&#\s]+)/);
  if (!m) return null;
  try {
    return { slug: decodeURIComponent(m[1]), sig: decodeURIComponent(m[2]) };
  } catch {
    return { slug: m[1], sig: m[2] };
  }
}
