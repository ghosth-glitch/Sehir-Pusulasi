import AsyncStorage from '@react-native-async-storage/async-storage';

import { openFirm } from '@/game/engine';
import { SLOTS, useGame } from '@/store';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const flush = () => new Promise((r) => setTimeout(r, 0));
const st = () => useGame.getState();

beforeEach(async () => {
  await AsyncStorage.clear();
  useGame.setState({ game: null, slots: Array(SLOTS).fill(null), lastSaved: null, toast: null, speed: 0 });
});

test('otomatik kayıt zamanı tutulur ve açılışta geri gelir', async () => {
  st().start('Ali', 'Ali Holding');
  await flush();
  const saved = st().lastSaved;
  expect(saved).toBeGreaterThan(0);
  useGame.setState({ game: null, lastSaved: null });
  await st().hydrate();
  expect(st().game?.holdingName).toBe('Ali Holding');
  expect(st().lastSaved).toBe(saved);
});

test('yuvaya kaydet, başka oyuna geç, geri yükle, sil', async () => {
  expect(await st().saveSlot(0)).toBe(false); // açık oyun yok
  st().start('Ali', 'Ali Holding');
  st().act((s) => openFirm(s, 'turizm', 'Pansiyon'));
  expect(await st().saveSlot(1)).toBe(true);
  expect(st().slots[1]).toMatchObject({ day: 0, holdingName: 'Ali Holding', playerName: 'Ali', firms: 1 });
  st().start('Veli', 'Veli Holding');
  st().setSpeed(2);
  expect(await st().loadSlot(1)).toBe(true);
  expect(st().game?.playerName).toBe('Ali');
  expect(st().speed).toBe(0);
  await flush();
  await st().hydrate(); // otomatik kayıt da yüklenen oyundur
  expect(st().game?.playerName).toBe('Ali');
  expect(st().slots.map((x) => x?.holdingName ?? null)).toEqual([null, 'Ali Holding', null]);
  st().reset();
  expect(st().slots[1]).not.toBeNull(); // oyunu sıfırlamak yuvaları silmez
  expect(await st().deleteSlot(1)).toBe(true);
  expect(st().slots[1]).toBeNull();
  expect(await st().loadSlot(1)).toBe(false);
  expect(await st().saveSlot(SLOTS)).toBe(false);
});

test('bozuk yuva ve bozuk otomatik kayıt çökertmez', async () => {
  st().start('Ali', 'Ali Holding');
  await st().saveSlot(0);
  await st().saveSlot(2);
  await flush();
  await AsyncStorage.setItem('sifirdan-holding/kayit/yuva-1', '{"savedAt":1,"game":{"version":3,"firms":[],"macro":{}}}');
  await AsyncStorage.setItem('sifirdan-holding/kayit/yuva-2', '{yarım');
  await st().hydrate();
  expect(st().slots.map((x) => x !== null)).toEqual([false, false, true]);
  expect(await st().loadSlot(0)).toBe(false);
  expect(await st().loadSlot(1)).toBe(false);
  expect(st().game?.holdingName).toBe('Ali Holding');
  await AsyncStorage.setItem('sifirdan-holding/kayit', 'çöp');
  await st().hydrate();
  expect(st().ready).toBe(true);
  expect(st().game).toBeNull();
  expect(st().slots[2]).not.toBeNull();
});
