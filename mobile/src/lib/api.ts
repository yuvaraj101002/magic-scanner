import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { getOwnerId } from './owner';
import type { CodeTypeKey } from '@/constants/codeTypes';

const API_PORT = 4000;

/**
 * Resolve the API base URL.
 * 1) EXPO_PUBLIC_API_BASE_URL override, if set.
 * 2) web: same hostname the page is served from, on the API port.
 * 3) native dev (Expo Go): the dev machine's LAN host (from Metro), on the API port.
 *    -> this is what makes phone testing "just work" over WiFi tomorrow.
 * 4) fallback: localhost:4000.
 */
export function resolveBaseUrl(): string {
  const override = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (override) return override.replace(/\/+$/, '');

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location?.hostname) {
      return `${window.location.protocol}//${window.location.hostname}:${API_PORT}`;
    }
    return `http://localhost:${API_PORT}`;
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as { expoGoConfig?: { hostUri?: string } }).expoGoConfig?.hostUri ??
    '';
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host) return `http://${host}:${API_PORT}`;
  }
  return `http://localhost:${API_PORT}`;
}

export const API_BASE_URL = resolveBaseUrl();

export const api = axios.create({ baseURL: API_BASE_URL, timeout: 12000 });

// Attach the placeholder owner id on every request (harmless on public routes).
api.interceptors.request.use(async (cfg) => {
  const ownerId = await getOwnerId();
  cfg.headers.set?.('X-Owner-Id', ownerId);
  return cfg;
});

// ---- Types (mirror the server's ownerView / resolve responses) ----
export type CodeStatus = 'active' | 'paused' | 'revoked';

export interface ApiCode {
  id: string;
  slug: string;
  type: CodeTypeKey;
  title: string;
  status: CodeStatus;
  payload: Record<string, unknown>;
  scanCount: number;
  lastScannedAt: string | null;
  createdAt: string;
  updatedAt: string;
  qrUrl: string;
}

export interface ScanRecord {
  scannedAt: string;
  city: string;
  country: string;
  deviceType: string;
}

export interface CodeWithAnalytics extends ApiCode {
  analytics: { scanCount: number; lastScannedAt: string | null; recentScans: ScanRecord[] };
}

export interface ResolveResult {
  status: CodeStatus;
  type: CodeTypeKey;
  title: string;
  payload?: Record<string, unknown>;
  locked?: boolean;
  geo?: boolean;
  unlockAt?: string;
}

export interface RelayMessage {
  id: string;
  fromRole: 'finder' | 'owner';
  body: string;
  createdAt: string;
}

// ---- Owner endpoints ----
export async function getHealth(): Promise<{ ok: boolean; service: string; time: string }> {
  const { data } = await api.get('/health');
  return data;
}

export async function listCodes(): Promise<ApiCode[]> {
  const { data } = await api.get('/codes');
  return data;
}

export async function getCode(id: string): Promise<CodeWithAnalytics> {
  const { data } = await api.get(`/codes/${id}`);
  return data;
}

export async function createCode(input: {
  type: CodeTypeKey;
  title: string;
  payload: Record<string, unknown>;
}): Promise<ApiCode> {
  const { data } = await api.post('/codes', input);
  return data;
}

export async function patchCode(
  id: string,
  patch: { title?: string; status?: CodeStatus; payload?: Record<string, unknown> },
): Promise<ApiCode> {
  const { data } = await api.patch(`/codes/${id}`, patch);
  return data;
}

export async function deleteCode(id: string): Promise<void> {
  await api.delete(`/codes/${id}`);
}

export async function getOwnerRelay(id: string): Promise<RelayMessage[]> {
  const { data } = await api.get(`/codes/${id}/relay`);
  return data;
}

export async function postOwnerRelay(id: string, body: string): Promise<RelayMessage> {
  const { data } = await api.post(`/codes/${id}/relay`, { body });
  return data;
}

// ---- Public scan endpoints ----
export async function resolveCode(
  slug: string,
  sig: string,
  coords?: { lat: number; lng: number },
): Promise<ResolveResult> {
  const params: Record<string, string> = { s: sig, dt: Platform.OS };
  if (coords) {
    params.lat = String(coords.lat);
    params.lng = String(coords.lng);
  }
  const { data } = await api.get(`/q/${slug}`, { params });
  return data;
}

export async function postFinderRelay(slug: string, sig: string, body: string): Promise<void> {
  await api.post(`/q/${slug}/relay`, { body }, { params: { s: sig } });
}

/** Turn any thrown error (axios or otherwise) into a short human-friendly phrase. */
export function apiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string } | undefined;
    if (data?.error) return data.error;
    if (err.code === 'ECONNABORTED') return 'the request timed out';
    if (!err.response) return 'could not reach the API';
    return `request failed (${err.response.status})`;
  }
  return err instanceof Error ? err.message : 'unknown error';
}
