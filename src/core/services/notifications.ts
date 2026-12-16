/**
 * Yerel hatırlatıcı bildirimler (ilaç, beslenme, pozisyon, izlem).
 * Bakım planı değiştiğinde `syncReminders` tüm hatırlatıcıları yeniden kurar.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { CareTask } from '@/domain/types';
import { parseTime } from '@/domain/time';

const CHANNEL_ID = 'bakim-hatirlatici';
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

/** Bildirimle hatırlatılacak görev kategorileri */
const REMIND_CATEGORIES = new Set<CareTask['category']>(['ilac', 'beslenme', 'pozisyon', 'trakeostomi', 'cihaz', 'izlem']);

export function configureNotifications() {
  if (!supported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function ensurePermission(): Promise<boolean> {
  if (!supported) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Bakım hatırlatıcıları',
      // eslint-disable-next-line import/namespace -- `export *` ile çalışma zamanında mevcut
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#0E5E6F',
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/**
 * Günlük tekrar eden hatırlatıcıları senkronlar. Aynı saatteki görevler tek
 * bildirimde birleştirilir (bildirim yorgunluğunu azaltmak için).
 */
export async function syncReminders(tasks: CareTask[], enabled: boolean): Promise<number> {
  if (!supported) return 0;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) return 0;
  if (!(await ensurePermission())) return 0;

  const byTime = new Map<string, CareTask[]>();
  for (const t of tasks) {
    if (!REMIND_CATEGORIES.has(t.category)) continue;
    byTime.set(t.time, [...(byTime.get(t.time) ?? []), t]);
  }

  let count = 0;
  for (const [time, group] of byTime) {
    const { h, m } = parseTime(time);
    const hasMed = group.some((g) => g.category === 'ilac');
    await Notifications.scheduleNotificationAsync({
      content: {
        title: hasMed ? `💊 ${time} — İlaç zamanı` : `⏰ ${time} — Bakım zamanı`,
        body: group.map((g) => g.title).join('\n'),
        data: { route: hasMed ? '/ilaclar' : '/plan' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: h,
        minute: m,
        channelId: CHANNEL_ID,
      },
    });
    count++;
  }
  return count;
}

/** Bildirime dokununca ilgili ekrana yönlendirme */
export function addNotificationResponseListener(onRoute: (route: string) => void) {
  if (!supported) return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener((resp) => {
    const route = resp.notification.request.content.data?.route;
    if (typeof route === 'string') onRoute(route);
  });
  return () => sub.remove();
}
