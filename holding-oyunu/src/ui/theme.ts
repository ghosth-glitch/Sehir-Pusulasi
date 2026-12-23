export const C = {
  bg: '#E4EBE8',
  card: '#FFFFFF',
  ink: '#10241F',
  muted: '#566A64',
  line: '#CFDAD6',
  soft: '#F1F5F3',
  petrol: '#0D3F3D',
  petrolLight: '#1B5A56',
  onPetrol: '#CFE3DE',
  sign: '#FFC42E',
  up: '#0F7A56',
  down: '#C0342A',
  upOnDark: '#7BE0B2',
  downOnDark: '#FFA79C',
};
export const F = {
  body: 'Barlow_400Regular',
  medium: 'Barlow_500Medium',
  semi: 'Barlow_600SemiBold',
  head: 'BarlowCondensed_600SemiBold',
  bold: 'BarlowCondensed_700Bold',
};
export const tone = (x: number) => (x > 0 ? C.up : x < 0 ? C.down : C.muted);
