import type { ImageProps } from 'expo-image';

import type { SectorId } from '@/game/types';

type Src = ImageProps['source'];

/** Sektör → aşama → [hareketli, sabit]. Görseller tools/gorsel altındaki Blender betikleriyle üretilir. */
export const SCENES: Record<SectorId, [Src, Src][]> = {
  gida: [
    [require('../../assets/sahne/gida-0.webp'), require('../../assets/sahne/gida-0-sabit.webp')],
    [require('../../assets/sahne/gida-1.webp'), require('../../assets/sahne/gida-1-sabit.webp')],
    [require('../../assets/sahne/gida-2.webp'), require('../../assets/sahne/gida-2-sabit.webp')],
    [require('../../assets/sahne/gida-3.webp'), require('../../assets/sahne/gida-3-sabit.webp')],
    [require('../../assets/sahne/gida-4.webp'), require('../../assets/sahne/gida-4-sabit.webp')],
    [require('../../assets/sahne/gida-5.webp'), require('../../assets/sahne/gida-5-sabit.webp')],
  ],
  tekstil: [
    [require('../../assets/sahne/tekstil-0.webp'), require('../../assets/sahne/tekstil-0-sabit.webp')],
    [require('../../assets/sahne/tekstil-1.webp'), require('../../assets/sahne/tekstil-1-sabit.webp')],
    [require('../../assets/sahne/tekstil-2.webp'), require('../../assets/sahne/tekstil-2-sabit.webp')],
    [require('../../assets/sahne/tekstil-3.webp'), require('../../assets/sahne/tekstil-3-sabit.webp')],
    [require('../../assets/sahne/tekstil-4.webp'), require('../../assets/sahne/tekstil-4-sabit.webp')],
    [require('../../assets/sahne/tekstil-5.webp'), require('../../assets/sahne/tekstil-5-sabit.webp')],
  ],
  mobilya: [
    [require('../../assets/sahne/mobilya-0.webp'), require('../../assets/sahne/mobilya-0-sabit.webp')],
    [require('../../assets/sahne/mobilya-1.webp'), require('../../assets/sahne/mobilya-1-sabit.webp')],
    [require('../../assets/sahne/mobilya-2.webp'), require('../../assets/sahne/mobilya-2-sabit.webp')],
    [require('../../assets/sahne/mobilya-3.webp'), require('../../assets/sahne/mobilya-3-sabit.webp')],
    [require('../../assets/sahne/mobilya-4.webp'), require('../../assets/sahne/mobilya-4-sabit.webp')],
    [require('../../assets/sahne/mobilya-5.webp'), require('../../assets/sahne/mobilya-5-sabit.webp')],
  ],
  elektronik: [
    [require('../../assets/sahne/elektronik-0.webp'), require('../../assets/sahne/elektronik-0-sabit.webp')],
    [require('../../assets/sahne/elektronik-1.webp'), require('../../assets/sahne/elektronik-1-sabit.webp')],
    [require('../../assets/sahne/elektronik-2.webp'), require('../../assets/sahne/elektronik-2-sabit.webp')],
    [require('../../assets/sahne/elektronik-3.webp'), require('../../assets/sahne/elektronik-3-sabit.webp')],
    [require('../../assets/sahne/elektronik-4.webp'), require('../../assets/sahne/elektronik-4-sabit.webp')],
    [require('../../assets/sahne/elektronik-5.webp'), require('../../assets/sahne/elektronik-5-sabit.webp')],
  ],
  otomotiv: [
    [require('../../assets/sahne/otomotiv-0.webp'), require('../../assets/sahne/otomotiv-0-sabit.webp')],
    [require('../../assets/sahne/otomotiv-1.webp'), require('../../assets/sahne/otomotiv-1-sabit.webp')],
    [require('../../assets/sahne/otomotiv-2.webp'), require('../../assets/sahne/otomotiv-2-sabit.webp')],
    [require('../../assets/sahne/otomotiv-3.webp'), require('../../assets/sahne/otomotiv-3-sabit.webp')],
    [require('../../assets/sahne/otomotiv-4.webp'), require('../../assets/sahne/otomotiv-4-sabit.webp')],
    [require('../../assets/sahne/otomotiv-5.webp'), require('../../assets/sahne/otomotiv-5-sabit.webp')],
  ],
  kozmetik: [
    [require('../../assets/sahne/kozmetik-0.webp'), require('../../assets/sahne/kozmetik-0-sabit.webp')],
    [require('../../assets/sahne/kozmetik-1.webp'), require('../../assets/sahne/kozmetik-1-sabit.webp')],
    [require('../../assets/sahne/kozmetik-2.webp'), require('../../assets/sahne/kozmetik-2-sabit.webp')],
    [require('../../assets/sahne/kozmetik-3.webp'), require('../../assets/sahne/kozmetik-3-sabit.webp')],
    [require('../../assets/sahne/kozmetik-4.webp'), require('../../assets/sahne/kozmetik-4-sabit.webp')],
    [require('../../assets/sahne/kozmetik-5.webp'), require('../../assets/sahne/kozmetik-5-sabit.webp')],
  ],
  tarim: [
    [require('../../assets/sahne/tarim-0.webp'), require('../../assets/sahne/tarim-0-sabit.webp')],
    [require('../../assets/sahne/tarim-1.webp'), require('../../assets/sahne/tarim-1-sabit.webp')],
    [require('../../assets/sahne/tarim-2.webp'), require('../../assets/sahne/tarim-2-sabit.webp')],
    [require('../../assets/sahne/tarim-3.webp'), require('../../assets/sahne/tarim-3-sabit.webp')],
    [require('../../assets/sahne/tarim-4.webp'), require('../../assets/sahne/tarim-4-sabit.webp')],
    [require('../../assets/sahne/tarim-5.webp'), require('../../assets/sahne/tarim-5-sabit.webp')],
  ],
  yapi: [
    [require('../../assets/sahne/yapi-0.webp'), require('../../assets/sahne/yapi-0-sabit.webp')],
    [require('../../assets/sahne/yapi-1.webp'), require('../../assets/sahne/yapi-1-sabit.webp')],
    [require('../../assets/sahne/yapi-2.webp'), require('../../assets/sahne/yapi-2-sabit.webp')],
    [require('../../assets/sahne/yapi-3.webp'), require('../../assets/sahne/yapi-3-sabit.webp')],
    [require('../../assets/sahne/yapi-4.webp'), require('../../assets/sahne/yapi-4-sabit.webp')],
    [require('../../assets/sahne/yapi-5.webp'), require('../../assets/sahne/yapi-5-sabit.webp')],
  ],
};
