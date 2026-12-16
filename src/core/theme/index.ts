import type { WarningLevel } from '@/domain/types';

/**
 * EVŞİFA marka renkleri — logodaki açık yeşilden (#A8D46F) koyu yeşile
 * (#2E9A6B) geçen gradyandan türetilmiştir.
 */
export const brand = {
  light: '#8DC25C',
  main: '#3E9566',
  deep: '#2E9A6B',
  gradient: ['#A8D46F', '#2E9A6B'] as const,
  tagline: 'Şifa evinizde, güven yanınızda.',
};

export const colors = {
  primary: brand.main,
  primaryDark: '#25734B',
  primarySoft: '#E6F4EC',
  accent: '#5FB07A',
  bg: '#F6F8F7',
  card: '#FFFFFF',
  text: '#1D2A24',
  textMuted: '#5E6E66',
  border: '#E1E8E4',
  green: '#2E8B57',
  greenSoft: '#E3F4E9',
  yellow: '#B7791F',
  yellowSoft: '#FDF3DC',
  red: '#E03B3B',
  redSoft: '#FDE8E8',
  blue: '#3A6FD8',
  blueSoft: '#E8EFFC',
  purple: '#7A55C2',
  purpleSoft: '#F0EAFA',
  orange: '#E8892F',
  orangeSoft: '#FDF0E3',
  white: '#FFFFFF',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };

export const font = {
  h1: 26,
  h2: 21,
  h3: 17,
  body: 15,
  small: 13,
};

export const levelColors: Record<WarningLevel, { fg: string; bg: string }> = {
  yesil: { fg: colors.green, bg: colors.greenSoft },
  sari: { fg: colors.yellow, bg: colors.yellowSoft },
  kirmizi: { fg: colors.red, bg: colors.redSoft },
};

export const shadow = {
  shadowColor: '#14382A',
  shadowOpacity: 0.06,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 2,
};
