import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { AppState, Platform } from 'react-native';

import { LEVEL_MAX, useSettings } from './settings';

/** Bütün sesler bu oyun için sentezlendi; dış örnek içermez. */
const SOURCES = {
  dokunus: require('../assets/ses/dokunus.mp3'),
  para: require('../assets/ses/para.mp3'),
  gider: require('../assets/ses/gider.mp3'),
  satinal: require('../assets/ses/satinal.mp3'),
  insaat: require('../assets/ses/insaat.mp3'),
  fanfar: require('../assets/ses/fanfar.mp3'),
  uyari: require('../assets/ses/uyari.mp3'),
  kotu: require('../assets/ses/kotu.mp3'),
  karar: require('../assets/ses/karar.mp3'),
  hedef: require('../assets/ses/hedef.mp3'),
  can: require('../assets/ses/can.mp3'),
} as const;
const MUSIC = require('../assets/ses/muzik.mp3');
/** Ayar sonuna kadar açıkken müziğin sesi; varsayılan ayar bunun yarısıdır */
const MUSIC_VOLUME = 0.64;
const musicVolume = () => (useSettings.getState().musicLevel / LEVEL_MAX) * MUSIC_VOLUME;
const sfxVolume = (name: SoundName) => Math.min(1, (useSettings.getState().sfxLevel / LEVEL_MAX) * (name === 'dokunus' ? 1 : 1.6));

export type SoundName = keyof typeof SOURCES;

const players = new Map<SoundName, AudioPlayer>();
const lastAt = new Map<SoundName, number>();
let music: AudioPlayer | null = null;
// Tarayıcı, ilk dokunuştan önce ses çalmayı reddeder
let unlocked = Platform.OS !== 'web';
let active = true;

const safely = (fn: () => void) => {
  try {
    fn();
  } catch {
    // Ses yan özelliktir; çalınamaması oyunu durdurmaz
  }
};

export function play(name: SoundName) {
  if (!unlocked || !active || !useSettings.getState().sfx || useSettings.getState().sfxLevel === 0) return;
  const now = Date.now();
  if (now - (lastAt.get(name) ?? 0) < 70) return;
  lastAt.set(name, now);
  safely(() => {
    const ready = players.get(name);
    const p = ready ?? createAudioPlayer(SOURCES[name]);
    p.volume = sfxVolume(name);
    if (!ready) {
      players.set(name, p);
      p.play();
      return;
    }
    p.seekTo(0).then(() => p.play()).catch(() => {});
  });
}

export type Buzz = 'secim' | 'basari' | 'uyari' | 'guclu';
export function buzz(kind: Buzz = 'secim') {
  if (Platform.OS === 'web' || !useSettings.getState().haptics) return;
  const run =
    kind === 'secim' ? Haptics.selectionAsync()
    : kind === 'basari' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    : kind === 'uyari' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
    : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  run.catch(() => {});
}

function syncMusic() {
  const on = unlocked && active && useSettings.getState().music && useSettings.getState().musicLevel > 0;
  safely(() => {
    if (!on) {
      music?.pause();
      return;
    }
    if (!music) {
      music = createAudioPlayer(MUSIC);
      music.loop = true;
    }
    music.volume = musicVolume();
    music.play();
  });
}

/** Kök düzende bir kez çağrılır; temizleme işlevi döner. */
export function startAudio(): () => void {
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});
  const unlock = () => {
    unlocked = true;
    syncMusic();
  };
  if (Platform.OS === 'web' && !unlocked) document.addEventListener('pointerup', unlock, { once: true });
  syncMusic();
  const offSettings = useSettings.subscribe((s, p) => {
    if (s.music !== p.music || s.musicLevel !== p.musicLevel) syncMusic();
  });
  const sub = AppState.addEventListener('change', (state) => {
    active = state === 'active';
    syncMusic();
  });
  return () => {
    offSettings();
    sub.remove();
    if (Platform.OS === 'web') document.removeEventListener('pointerup', unlock);
    safely(() => music?.pause());
  };
}
