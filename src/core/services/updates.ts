/**
 * Kablosuz (OTA) güncelleme yönetimi — EAS Update.
 * İçerik ve JS düzeltmeleri mağaza onayı beklemeden kullanıcılara ulaşır.
 * Yerel (native) modül eklenen sürümler için mağaza sürümü gerekir.
 */
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';

import { CONTENT_META } from '@/content/meta';

export interface VersionInfo {
  appVersion: string;
  runtimeVersion?: string | null;
  channel?: string | null;
  updateId?: string | null;
  createdAt?: Date | null;
  contentVersion: string;
  isEmbedded: boolean;
}

export function getVersionInfo(): VersionInfo {
  return {
    appVersion: Constants.expoConfig?.version ?? '0.0.0',
    runtimeVersion: Updates.runtimeVersion,
    channel: Updates.channel,
    updateId: Updates.updateId,
    createdAt: Updates.createdAt,
    contentVersion: CONTENT_META.contentVersion,
    isEmbedded: Updates.isEmbeddedLaunch,
  };
}

export type UpdateCheck = 'guncel' | 'indirildi' | 'desteklenmiyor' | 'hata';

export async function checkAndFetchUpdate(): Promise<UpdateCheck> {
  if (__DEV__ || !Updates.isEnabled) return 'desteklenmiyor';
  try {
    const res = await Updates.checkForUpdateAsync();
    if (!res.isAvailable) return 'guncel';
    await Updates.fetchUpdateAsync();
    return 'indirildi';
  } catch {
    return 'hata';
  }
}

export function applyUpdate() {
  return Updates.reloadAsync();
}
