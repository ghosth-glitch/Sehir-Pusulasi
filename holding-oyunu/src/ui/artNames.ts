import { ART } from './artFiles';

/** Aynı sahneyi paylaşan konular */
const SAME: Record<string, string> = { 'olay-patent': 'olay-adalet', 'olay-elektrik': 'olay-firtina', 'olay-belgesel': 'olay-basin', 'olay-tedarikci': 'olay-anlasma' };

export const artFor = (name: string) => ART[SAME[name] ?? name];
