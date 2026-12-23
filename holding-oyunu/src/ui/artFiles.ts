import type { ImageProps } from 'expo-image';

type Src = ImageProps['source'];

/** Ad → [hareketli, sabit]; tek kareliklerde ikisi aynıdır */
export const ART: Record<string, [Src, Src]> = {
};
