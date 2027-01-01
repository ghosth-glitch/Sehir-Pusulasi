import { Image } from 'expo-image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { SECTORS } from '@/game/data';
import { tl } from '@/game/format';
import type { Firm } from '@/game/types';
import { useReduced } from '@/settings';
import { play } from '@/sound';

import { C } from '../theme';
import { measure, planVisit, type Visit } from './plan';
import { ROOM_ART } from './roomArt';
import { ASPECT, shopRoom } from './rooms';
import { Fixed, RoomView, Strip, useTicker } from './Sprite';
import { Drive, SalePop, Tag, Walker } from './Walker';

const LOOKS = 8;
/** Boya göre aynı anda gezen en çok kişi */
const CROWD = [5, 8, 12, 16];

interface Guest { id: number; look: number; visit: Visit; say: string | null; spots: number[] }
interface Pop { id: number; text: string; x: number; y: number }
interface Gone { id: number; name: string; route: number }

/** Müşteri neden almadan çıkıyor: gerçek duruma göre */
function complaint(f: Firm, rnd: number): string {
  const day = f.days[f.days.length - 1];
  const why: string[] = [];
  if (day && day.lost > day.demand * 0.08) why.push(!SECTORS[f.sector].service ? 'Kalmamış' : f.sector === 'yazilim' || f.sector === 'lojistik' ? 'Ekip dolu' : f.sector === 'saglik' ? 'Randevu yok' : 'Yer yok', 'Sıra çok');
  if (f.price > 1.08) why.push('Pahalı', 'Fiyatlar uçmuş');
  if (f.quality < 45) why.push('Kalite düşük');
  if (f.morale < 40) why.push('İlgilenen yok');
  if (!why.length && f.sector === 'saglik') why.push('Randevum yarın', 'Sonucu alıp döneceğim', 'Refakatçiyim');
  if (!why.length) why.push('Bakıyordum', 'Sonra uğrarım', 'Düşüneceğim');
  return why[Math.floor(rnd * why.length)];
}

export function ShopFloor({ firm: f, width, cpi, live }: { firm: Firm; width: number; cpi: number; live: boolean }) {
  const reduced = useReduced();
  const room = shopRoom(f.sector, f.store);
  const name = `${f.sector}-m${f.store}`;
  const tick = useTicker(!reduced, 10);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [pops, setPops] = useState<Pop[]>([]);
  const [gone, setGone] = useState<Gone[]>([]);
  const frame = useMemo(() => ({ w: width, h: width / ASPECT, unit: (room?.scale ?? 0.1) * width, scale: room?.scale ?? 0.1 }), [width, room]);
  const drives = useMemo(() => (room?.drives ?? []).map((d) => ({ kind: d.kind, line: measure(d.pts) })), [room]);

  // Zamanlayıcılar her oyun gününde yeniden kurulmasın diye güncel şirket buradan okunur
  const now = useRef({ f, cpi });
  useEffect(() => { now.current = { f, cpi }; }, [f, cpi]);
  const open = live && !reduced && f.closedDays === 0;
  useEffect(() => {
    if (!open || !room) return;
    let seq = Date.now();
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (ms: number, fn: () => void) => {
      const t = setTimeout(() => { timers.delete(t); fn(); }, ms);
      timers.add(t);
    };
    const inside = new Map<number, number[]>();
    const enter = () => {
      const { f: firm, cpi: level } = now.current;
      const last = firm.days[firm.days.length - 1];
      const want = last ? last.demand / Math.max(1, last.demand - last.lost) : 1;
      const limit = CROWD[firm.store];
      if (inside.size < limit) {
        const S = SECTORS[firm.sector];
        const served = last && last.demand > 0 ? 1 - last.lost / last.demand : 1;
        const buys = Math.random() < Math.min(0.92, Math.max(0.25, 0.8 * served * Math.pow(firm.price, -1.5) * (0.8 + firm.quality / 250)));
        const visit = planVisit(room, buys, Math.random, new Set([...inside.values()].flat()));
        const id = ++seq;
        const spots = room.spots.filter((p) => visit.x.some((x, i) => x === room.nodes[p.n][0] && visit.y[i] === room.nodes[p.n][1])).map((p) => p.n);
        inside.set(id, spots);
        setGuests((g) => [...g, { id, look: Math.floor(Math.random() * LOOKS), visit, say: buys ? null : complaint(firm, Math.random()), spots }]);
        if (visit.payAt !== null) {
          const units = S.price >= 2500 ? 1 : 1 + Math.floor(Math.random() * 3);
          const amount = units * S.price * level * firm.price;
          let i = visit.t.findIndex((t) => t >= visit.payAt!);
          if (i < 0) i = visit.t.length - 1;
          later(visit.payAt, () => {
            const pid = ++seq;
            play('para');
            setPops((p) => [...p, { id: pid, text: `+${tl(amount)}`, x: visit.x[i], y: visit.y[i] }]);
            later(1500, () => setPops((p) => p.filter((x) => x.id !== pid)));
            if (!drives.length) return;
            const r = Math.floor(Math.random() * drives.length);
            const { kind, line } = drives[r];
            const did = ++seq;
            const looks = kind === 'araba' ? 4 : kind === 'kamyon' ? 2 : 1;
            setGone((g) => [...g, { id: did, name: `${kind}-${Math.floor(Math.random() * looks)}`, route: r }]);
            later((line.length / room.scale / 2.4) * 1000, () => setGone((g) => g.filter((x) => x.id !== did)));
          });
        }
        later(visit.end, () => {
          inside.delete(id);
          setGuests((g) => g.filter((x) => x.id !== id));
        });
      }
      // Talep arttıkça kapı daha sık açılır
      const pace = Math.min(1.6, Math.max(0.35, want * (0.5 + firm.brand / 110)));
      later((15000 / limit / pace) * (0.6 + Math.random() * 0.8), enter);
    };
    later(200, enter);
    return () => {
      timers.forEach(clearTimeout);
      setGuests([]);
      setPops([]);
      setGone([]);
    };
  }, [open, room, drives]);

  if (!room || !ROOM_ART[name]) return <View style={{ width, height: width / ASPECT, backgroundColor: C.petrol }} />;
  return (
    <RoomView name={name} frame={frame} label={`${f.name} içi, ${guests.length} müşteri`} overlay={f.closedDays > 0 ? <Tag text={`Kapalı, ${f.closedDays} gün`} tone={C.down} /> : !live ? <Tag text="Zaman durdu, müşteri girmiyor" tone="#24504D" /> : null}>
      <Image source={ROOM_ART[name]} contentFit="cover" transition={500} style={StyleSheet.absoluteFill} />
      {room.staff.map((s, i) => <Fixed key={i} p={s.p} frame={frame}><Strip name={`personel-${f.sector}-a`} frame={frame} tick={reduced ? undefined : tick} phase={i * 2} flip={s.dir === 1 || s.dir === 2} /></Fixed>)}
      {reduced ? room.spots.filter((_, i) => i % 3 === 0).map((s, i) => <Fixed key={i} p={room.nodes[s.n]} frame={frame}><Strip name={`kisi-${i % LOOKS}-dur-a`} frame={frame} flip={s.dir === 1 || s.dir === 2} /></Fixed>) : null}
      {guests.map((g) => <Walker key={g.id} look={g.look} visit={g.visit} say={g.say} frame={frame} tick={tick} />)}
      {gone.map((g) => (drives[g.route] ? <Drive key={g.id} name={g.name} line={drives[g.route].line} frame={frame} /> : null))}
      {room.front ? <Image source={ROOM_ART[`${name}-on`]} contentFit="cover" style={[StyleSheet.absoluteFill, { zIndex: 2000 }]} pointerEvents="none" /> : null}
      {pops.map((p) => <SalePop key={p.id} text={p.text} x={p.x * frame.w} y={p.y * frame.h} />)}
    </RoomView>
  );
}
