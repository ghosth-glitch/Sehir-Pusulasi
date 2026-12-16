import type { WarningLevel } from '@/domain/types';

export const colors = {
  primary: '#0E5E6F',
  primaryDark: '#08414D',
  primarySoft: '#E3F1F3',
  accent: '#3A8891',
  bg: '#F5F7F8',
  card: '#FFFFFF',
  text: '#1B262C',
  textMuted: '#5B6B73',
  border: '#DDE4E7',
  green: '#1E8E5A',
  greenSoft: '#E4F5EC',
  yellow: '#B7791F',
  yellowSoft: '#FDF3DC',
  red: '#C62828',
  redSoft: '#FDE7E7',
  blue: '#2563EB',
  blueSoft: '#E6EEFD',
  purple: '#6D4AAE',
  purpleSoft: '#EEE8F8',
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
  shadowColor: '#0B2A33',
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};
