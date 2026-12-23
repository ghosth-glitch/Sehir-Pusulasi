import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { SECTORS } from '@/game/data';
import type { SectorId } from '@/game/types';

import { Sym } from './kit';
import { C, F } from './theme';

const WALL = '#F4EFE4';
const SHADE = '#DDD5C4';
const GLASS = '#9CC4CC';
const DARK = '#2B3B3A';

const Windows = ({ x, y, cols, rows, dx = 13, dy = 13, lit = 0 }: { x: number; y: number; cols: number; rows: number; dx?: number; dy?: number; lit?: number }) => (
  <G>
    {Array.from({ length: cols * rows }, (_, i) => (
      <Rect key={i} x={x + (i % cols) * dx} y={y + Math.floor(i / cols) * dy} width={8} height={8} fill={(i * 7 + lit) % 5 === 0 ? C.sign : GLASS} />
    ))}
  </G>
);

/** Baca: duman oyun günüyle birlikte sürüklenir, üretim durunca kesilir */
const Chimney = ({ x, top, day, on, color }: { x: number; top: number; day: number; on: boolean; color: string }) => (
  <G>
    <Rect x={x} y={top} width={11} height={150 - top} fill={SHADE} />
    <Rect x={x} y={top + 6} width={11} height={7} fill={color} />
    {on ? [0, 1, 2].map((i) => {
      const t = ((day + i * 4) % 12) / 12;
      return <Circle key={i} cx={x + 6 + t * 26} cy={top - 5 - t * 24} r={4 + t * 7} fill="#FFFFFF" opacity={0.85 * (1 - t)} />;
    }) : null}
  </G>
);

const SawRoof = ({ x, y, n, w, color }: { x: number; y: number; n: number; w: number; color: string }) => (
  <G>
    {Array.from({ length: n }, (_, i) => (
      <Path key={i} d={`M${x + i * w} ${y} L${x + i * w} ${y - 20} L${x + (i + 1) * w} ${y} Z`} fill={i % 2 ? color : DARK} />
    ))}
  </G>
);

function Building({ stage, color, day, on }: { stage: number; color: string; day: number; on: boolean }) {
  const smoke = { day, on, color };
  switch (stage) {
    case 0:
      return (
        <G>
          <Rect x={125} y={78} width={110} height={72} fill={WALL} />
          <Rect x={134} y={104} width={52} height={34} fill={GLASS} />
          <Rect x={196} y={104} width={28} height={46} fill={DARK} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Path key={i} d={`M${121 + i * 14.75} 82 h14.75 v14 a7.4 6 0 0 1 -14.75 0 Z`} fill={i % 2 ? '#FFFFFF' : color} />)}
        </G>
      );
    case 1:
      return (
        <G>
          <Chimney x={232} top={52} {...smoke} />
          <Path d="M92 90 L172 60 L252 90 Z" fill={color} />
          <Rect x={98} y={90} width={148} height={60} fill={WALL} />
          <Rect x={112} y={112} width={44} height={38} fill={DARK} />
          <Windows x={172} y={108} cols={5} rows={2} lit={day >> 5} />
        </G>
      );
    case 2:
      return (
        <G>
          <Chimney x={252} top={34} {...smoke} />
          <Chimney x={274} top={46} {...smoke} />
          <SawRoof x={62} y={86} n={5} w={38} color={color} />
          <Rect x={62} y={86} width={232} height={64} fill={WALL} />
          <Rect x={62} y={86} width={232} height={6} fill={color} />
          <Windows x={76} y={102} cols={8} rows={2} dx={17} dy={16} lit={day >> 5} />
          <Rect x={226} y={114} width={50} height={36} fill={DARK} />
        </G>
      );
    case 3:
      return (
        <G>
          <Chimney x={196} top={24} {...smoke} />
          <Chimney x={216} top={36} {...smoke} />
          <Rect x={34} y={70} width={26} height={80} rx={8} fill={SHADE} />
          <Rect x={63} y={70} width={26} height={80} rx={8} fill={WALL} />
          <Rect x={34} y={84} width={55} height={5} fill={color} />
          <SawRoof x={96} y={92} n={4} w={36} color={color} />
          <Rect x={96} y={92} width={150} height={58} fill={WALL} />
          <Windows x={108} y={106} cols={8} rows={2} dx={16} dy={16} lit={day >> 5} />
          <Rect x={250} y={60} width={74} height={90} fill={SHADE} />
          <Rect x={250} y={60} width={74} height={7} fill={color} />
          <Windows x={258} y={76} cols={4} rows={5} dx={16} lit={day >> 4} />
        </G>
      );
    case 4:
      return (
        <G>
          <Chimney x={46} top={40} {...smoke} />
          <Chimney x={66} top={30} {...smoke} />
          <SawRoof x={22} y={98} n={4} w={32} color={color} />
          <Rect x={22} y={98} width={130} height={52} fill={WALL} />
          <Windows x={32} y={112} cols={7} rows={2} dx={16} dy={15} lit={day >> 5} />
          <Rect x={160} y={26} width={62} height={124} fill={DARK} />
          <Rect x={160} y={26} width={62} height={9} fill={color} />
          <Windows x={167} y={44} cols={4} rows={7} dx={13} lit={day >> 3} />
          <Rect x={230} y={74} width={106} height={76} fill={SHADE} />
          <Rect x={230} y={74} width={106} height={7} fill={color} />
          <Windows x={240} y={92} cols={6} rows={3} dx={15} dy={15} lit={day >> 4} />
        </G>
      );
    default:
      return (
        <G>
          <Chimney x={30} top={56} {...smoke} />
          <SawRoof x={12} y={108} n={3} w={30} color={color} />
          <Rect x={12} y={108} width={92} height={42} fill={WALL} />
          <Rect x={92} y={48} width={48} height={102} fill={SHADE} />
          <Windows x={98} y={58} cols={3} rows={6} lit={day >> 4} />
          <Path d="M146 150 V22 L180 4 L214 22 V150 Z" fill={DARK} />
          <Path d="M146 22 L180 4 L214 22 V30 H146 Z" fill={color} />
          <Windows x={154} y={38} cols={4} rows={8} dx={14} lit={day >> 3} />
          <Rect x={220} y={36} width={56} height={114} fill={color} />
          <Windows x={228} y={48} cols={3} rows={7} dx={16} lit={day >> 4} />
          <Rect x={282} y={72} width={66} height={78} fill={WALL} />
          <Windows x={290} y={84} cols={4} rows={4} dx={14} lit={day >> 5} />
        </G>
      );
  }
}

interface Props {
  sector: SectorId;
  stage: number;
  name: string;
  /** Oyun günü: kamyon ve duman zaman akarken ilerler, duraklatınca durur */
  day: number;
  running: boolean;
  exporting: boolean;
  gloomy?: boolean;
}
export const Scene = memo(function Scene({ sector, stage, name, day, running, exporting, gloomy }: Props) {
  const { color, icon } = SECTORS[sector];
  const truck = ((day * 14) % 440) - 60;
  return (
    <View style={[st.box, { backgroundColor: gloomy ? '#B9C6C8' : '#C5DFE2' }]} accessible accessibilityRole="image" accessibilityLabel={`${name}: ${SECTORS[sector].stages[stage]}${running ? '' : ', üretim durdu'}`}>
      <Svg width="100%" height="100%" viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice">
        <Path d="M0 124 Q60 92 130 118 T270 108 T360 120 V150 H0 Z" fill={gloomy ? '#9FB0AC' : '#A8CDB9'} />
        <Building stage={stage} color={color} day={day} on={running} />
        <Rect x={-200} y={150} width={760} height={30} fill="#4A5655" />
        {Array.from({ length: 13 }, (_, i) => <Rect key={i} x={i * 30} y={164} width={16} height={2} fill="#C9D3D0" />)}
        {running && stage > 0 ? (
          <G x={truck} y={148}>
            <Rect width={34} height={16} fill={exporting ? C.sign : '#FFFFFF'} />
            <Path d="M35 5 h9 l5 6 v5 h-14 Z" fill={color} />
            <Circle cx={8} cy={17} r={4} fill="#17211F" />
            <Circle cx={41} cy={17} r={4} fill="#17211F" />
          </G>
        ) : null}
      </Svg>
      <View style={st.sign}>
        <Sym name={icon} size={16} color={C.ink} />
        <Text numberOfLines={1} style={st.signText}>{name}</Text>
      </View>
      {running ? null : <View style={st.closed}><Text style={[st.signText, { color: '#fff' }]}>Üretim durdu</Text></View>}
    </View>
  );
});

const st = StyleSheet.create({
  box: { height: 168, overflow: 'hidden' },
  sign: { position: 'absolute', left: 10, top: 10, maxWidth: '70%', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.sign, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4 },
  signText: { fontFamily: F.bold, fontSize: 18, color: C.ink, flexShrink: 1 },
  closed: { position: 'absolute', right: 10, top: 10, backgroundColor: C.down, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
});
