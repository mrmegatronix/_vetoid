import { Platform } from 'react-native';

export const APP_BUILD_VERSION = '2.1.0';

export interface UpdateCheckStatus {
  checking: boolean;
  updating: boolean;
  message: string;
}

/**
 * Automatically checks for and installs updates on app launch.
 * - Native (Android/iOS): Uses expo-updates OTA fetch + immediate reload.
 * - Web (GitHub Pages): Checks version.json with cache-busting and reloads if a newer build exists.
 */
export async function checkAndApplyAutoUpdate(
  onStatus?: (msg: string) => void
): Promise<boolean> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || typeof fetch === 'undefined') {
        return false;
      }
      const basePath = window.location.pathname.startsWith('/_vetoid/web')
        ? '/_vetoid/web'
        : window.location.pathname.startsWith('/_vetoid')
        ? '/_vetoid/web'
        : '';
      const resp = await fetch(`${basePath}/version.json?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!resp.ok) return false;
      const data = (await resp.json()) as { version?: string };
      if (data.version && data.version !== APP_BUILD_VERSION) {
        onStatus?.(`UPDATING TO v${data.version}...`);
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
        setTimeout(() => window.location.reload(), 600);
        return true;
      }
      return false;
    }

    // Native Android/iOS OTA check via expo-updates
    if (typeof __DEV__ !== 'undefined' && __DEV__) return false;
    const Updates = await import('expo-updates');
    if (!Updates.isEnabled) return false;

    const check = await Updates.checkForUpdateAsync();
    if (check.isAvailable) {
      onStatus?.('DOWNLOADING UPDATE...');
      await Updates.fetchUpdateAsync();
      onStatus?.('APPLYING UPDATE...');
      await Updates.reloadAsync();
      return true;
    }
    return false;
  } catch {
    // Offline or non-update environment: never block door scanning
    return false;
  }
}
