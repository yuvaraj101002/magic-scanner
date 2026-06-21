import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { uuidv4 } from './uuid';

/**
 * Placeholder device "ownership" (pre-auth). We generate a UUID once and send it
 * as the X-Owner-Id header on owner requests. SecureStore on native, localStorage
 * on web. NOT secure — replaced by real auth later (single integration point).
 */
const KEY = 'magic_scanner_owner_id';
let cached: string | null = null;

async function readRaw(): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return globalThis.localStorage?.getItem(KEY) ?? null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(KEY);
}

async function writeRaw(value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      globalThis.localStorage?.setItem(KEY, value);
    } catch {
      /* ignore */
    }
    return;
  }
  await SecureStore.setItemAsync(KEY, value);
}

/** Get (or lazily create + persist) this device's owner id. */
export async function getOwnerId(): Promise<string> {
  if (cached) return cached;
  let id = await readRaw();
  if (!id) {
    id = uuidv4();
    await writeRaw(id);
  }
  cached = id;
  return id;
}
