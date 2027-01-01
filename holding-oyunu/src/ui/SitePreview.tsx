import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { compact, num, tl } from '@/game/format';
import { domainOf, LOOKS, openRegions, REGIONS, STARS } from '@/game/global';
import { SERVERS } from '@/game/sites';
import type { NewsItem, Site, SiteKind } from '@/game/types';
import { useReduced } from '@/settings';
import { play } from '@/sound';

import { Art } from './art';
import { Row, Sym, T } from './kit';
import { newsArt } from './newsArt';
import { C, F } from './theme';

type Look = Pick<Site, 'kind' | 'name' | 'look' | 'users' | 'quality' | 'ads' | 'server' | 'premium' | 'world'>;
interface Inner { kind: SiteKind; color: string; beat: number; tab: number; users: number; round: number; cpi: number; news: NewsItem[]; live: boolean }

const MENU: Record<SiteKind, string[]> = {
  forum: ['Son konular', 'Popüler', 'Yemek'], haber: ['Gündem', 'Ekonomi', 'Yaşam'], pazar: ['Vitrin', 'Araç', 'Ev'],
  oyun: ['Öne çıkan', 'Yarış', 'Zekâ'], video: ['Trendler', 'Müzik', 'Canlı'], sosyal: ['Akış', 'Keşfet', 'Mesajlar'],
};
const AVATAR = ['#E07A5F', '#3D8BD4', '#3DA17A', '#B07CD8', '#D9A021', '#D65C94'];
const PEOPLE = ['defneninkahvesi', 'usta_kemal', 'gezginelif', 'mert.kod', 'balkonbahçem', 'zeynepçizer', 'minikşef', 'tamircihasan'];
const Face = ({ i, size = 30 }: { i: number; size?: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: AVATAR[i % AVATAR.length], alignItems: 'center', justifyContent: 'center' }}>
    <T style={{ fontFamily: F.semi, fontSize: size * 0.45, lineHeight: size * 0.6, color: '#fff' }}>{PEOPLE[i % PEOPLE.length].charAt(0).toLocaleUpperCase('tr-TR')}</T>
  </View>
);
const at = <X,>(list: readonly X[], i: number): X => list[((i % list.length) + list.length) % list.length];

const TOPICS = [
  ['Komşunun horozu 04.30’da ötüyor', 'Menemende soğan olur mu?', 'Bu bitki neden soldu?', 'Kira sözleşmesinde takıldım', 'Bilgisayar açılmıyor, ses var'],
  ['İlk arabam ne olsun?', 'En iyi mercimek çorbası tarifi', 'İşten ayrılıp dükkân açtım, soru alayım', 'Çocukluğunuzdan bir koku yazın', 'Kedim niye beni izliyor?'],
  ['Menemende soğan olur mu?', 'Evde ekşi maya tutmadı, yardım!', 'En iyi mercimek çorbası tarifi', 'Pilav neden lapa oluyor?', 'Turşu suyu: sirke mi limon mu?'],
];
function Forum({ beat, tab, round, users }: Inner) {
  const topics = TOPICS[tab];
  return <>{[0, 1, 2, 3, 4].map((i) => {
    const k = i + tab * 3;
    const hot = i === beat % 5;
    return (
      <Row key={i} style={[st.item, { borderRadius: round }, hot && { backgroundColor: '#FFF6DB' }]}>
        <Face i={k} />
        <View style={{ flex: 1 }}><T v="label" numberOfLines={1}>{topics[i]}</T><T v="small" numberOfLines={1}>{hot ? `${at(PEOPLE, k + beat)} yazıyor…` : `${at(PEOPLE, k)} açtı`}</T></View>
        <View style={{ alignItems: 'center' }}><Sym name="comment-text-outline" size={16} color={C.muted} /><T v="small">{compact(Math.round(8 + (users / 9e4) * (6 - i)) + Math.floor((beat + 4 - i) / 5))}</T></View>
      </Row>
    );
  })}</>;
}
const life = (id: number, title: string, body: string): NewsItem => ({ id: -id, day: 0, title, body, tone: 'notr', kind: 'ekonomi' });
const LIFE = [life(1, 'Balkonda domates yetiştirmenin püf noktaları', 'Uzmanı anlattı: en sık yapılan hata fazla su.'), life(2, 'Hafta sonu kaçamağı için beş sahil', 'Kalabalıktan uzak, cebe uygun.'), life(3, 'Mahalle fırınında 60 yıllık maya', 'Üç kuşaktır aynı tarif.')];
const LIFE_ART: Record<number, string> = { [-1]: 'olay-cevre', [-2]: 'varlik-otel', [-3]: 'varlik-simit' };
const artOf = (n: NewsItem) => LIFE_ART[n.id] ?? newsArt(n);
function News({ beat, tab, round, color, news, live }: Inner) {
  const money = news.filter((n) => n.kind === 'borsa' || n.kind === 'ekonomi');
  const pickd = tab === 2 ? LIFE : tab === 1 ? money : news;
  const list = pickd.length ? pickd : [{ id: 0, day: 0, title: 'Hoş geldiniz, ilk haberler yolda', body: 'Editörler hazırlanıyor.', tone: 'notr', kind: 'ekonomi' } as NewsItem];
  const top = at(list, Math.floor(beat / 4));
  return (
    <>
      <Row style={{ backgroundColor: '#C2403A', borderRadius: round / 2, paddingHorizontal: 8, gap: 8 }}>
        <T v="small" c="#fff" style={{ fontFamily: F.bold }}>{tab === 2 ? 'YAŞAM' : tab === 1 ? 'PİYASA' : 'SON DAKİKA'}</T><T v="small" c="#fff" numberOfLines={1} style={{ flex: 1, paddingVertical: 5 }}>{at(list, beat).title}</T>
      </Row>
      <View style={[st.item, { borderRadius: round, gap: 6 }]}>
        <View style={{ alignItems: 'center', backgroundColor: '#E8EFF4', borderRadius: round }}><Art name={artOf(top)} size={120} fallback="newspaper" still={!live} /></View>
        <T v="title" numberOfLines={3}>{top.title}</T><T v="small" numberOfLines={2}>{top.body}</T>
      </View>
      {[1, 2].map((i) => { const n = at(list, i + Math.floor(beat / 4)); return <Row key={i} style={[st.item, { borderRadius: round }]}><Art name={artOf(n)} size={40} still fallback="newspaper" /><T v="label" numberOfLines={2} style={{ flex: 1 }}>{n.title}</T><View style={{ width: 4, height: 34, backgroundColor: color }} /></Row>; })}
    </>
  );
}
type Good = [string, string, number];
const CARS: Good[] = [['Az kullanılmış kamyonet', 'varlik-arac_kamyonet', 720_000], ['Klasik otomobil, garajdan', 'yasam-araba', 2_900_000], ['Panelvan, masrafsız', 'varlik-arac_panelvan', 910_000], ['Tır, uzun yola hazır', 'varlik-arac_tir', 3_800_000], ['Tekne, sezona hazır', 'yasam-yat', 14_500_000]];
const HOMES: Good[] = [['Merkezde satılık daire', 'yasam-daire', 6_400_000], ['Satılık küçük ada', 'yasam-ada', 620_000_000], ['Deniz gören yalı', 'yasam-yali', 185_000_000]];
const GOODS: Good[][] = [[CARS[0], HOMES[0], CARS[1], ['Koleksiyonluk altın', 'varlik-altin', 340_000], HOMES[2], ['Kahve çekirdeği, çuval', 'varlik-kahve', 9_800], CARS[4]], CARS, HOMES];
function Market({ beat, tab, round, color, cpi }: Inner) {
  return (
    <>
      <Row style={[st.search, { borderColor: color, borderRadius: Math.max(4, round) }]}><Sym name="magnify" size={18} color={C.muted} /><T v="small" style={{ flex: 1 }}>{at([['kamyonet', 'satılık daire', 'ikinci el bisiklet'], ['klasik otomobil', 'panelvan', 'tekne'], ['satılık daire', 'yalı', 'deniz manzaralı']][tab], Math.floor(beat / 2))}</T></Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {GOODS[tab].slice(0, 4).map((_, i, few) => {
          const g = at(GOODS[tab], i + Math.floor(beat / 6) * few.length);
          const sold = (beat + i * 3) % 12 === 0;
          return (
            <View key={i} style={[st.item, { width: '47%', flexGrow: 1, borderRadius: round, alignItems: 'center', gap: 2 }]}>
              <Art name={g[1]} size={66} fallback="tag" still />
              <T v="small" numberOfLines={1} c={C.ink}>{g[0]}</T><T v="num" c={color}>{tl(g[2] * cpi)}</T>
              {sold ? <View style={st.sold}><T v="label" c="#fff">SATILDI</T></View> : null}
            </View>
          );
        })}
      </View>
    </>
  );
}
type Play = [string, string, string];
const RACE: Play[] = [['Tır Ustası', 'varlik-arac_tir', '#FFD2CC'], ['Roket Kaçışı', 'varlik-roket', '#C9DCFF'], ['Panelvan Pisti', 'varlik-arac_panelvan', '#D5F0C5'], ['Kurye Yarışı', 'varlik-kurye', '#FFF0B8']];
const MIND: Play[] = [['Uzaylı Bulmaca', 'varlik-uzayli', '#E2D2F7'], ['Altın Avı', 'varlik-altin', '#FFF0B8'], ['Çiftlik Bilmecesi', 'varlik-bugday', '#D5F0C5'], ['Pati Eşleştir', 'varlik-pati', '#FFD7A1']];
const GAMES = [[MIND[3], RACE[1], MIND[0], RACE[0], MIND[1]], RACE, MIND];
function Games({ beat, tab, round, color, users }: Inner) {
  const g = at(GAMES[tab], Math.floor(beat / 6));
  // Ortadaki oyun kendi kendine oynanır: karakter engelin üstünden atlar
  const step = beat % 6;
  return (
    <>
      <View style={{ height: 132, borderRadius: round, backgroundColor: g[2], overflow: 'hidden' }}>
        <T v="label" style={{ padding: 8 }}>{g[0]}</T>
        <T v="num" style={{ position: 'absolute', right: 10, top: 8 }}>Skor {num(beat * 25)}</T>
        <View style={{ position: 'absolute', left: 40, bottom: step === 2 || step === 5 ? 48 : 14 }}><Art name={g[1]} size={54} fallback="gamepad-variant" still /></View>
        <View style={{ position: 'absolute', left: `${[88, 60, 16, 80, 52, 14][step]}%`, bottom: 14, width: 16, height: 26, borderRadius: 4, backgroundColor: color }} />
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, backgroundColor: '#6DAA5C' }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[1, 2, 3].map((i) => { const x = at(GAMES[tab], i + Math.floor(beat / 6)); return <View key={i} style={{ flex: 1, alignItems: 'center', backgroundColor: x[2], borderRadius: round, padding: 6 }}><Art name={x[1]} size={48} fallback="gamepad-variant" still /><T v="small" c={C.ink} numberOfLines={1}>{x[0]}</T><T v="small">{compact((users * 0.02) / i)} oyuncu</T></View>; })}
      </View>
    </>
  );
}
const CLIPS: [string, string][][] = [
  [['Bir dükkân nasıl holding oldu?', 'olay-girisim'], ['Fırtınada kargo teslimi', 'olay-firtina'], ['Fuarda bir gün', 'olay-fuar'], ['Mutfakta felaket: 7 deneme', 'olay-yangin']],
  [['Sahne arkası: konser gecesi', 'olay-site_sarkici'], ['Dans provası', 'olay-site_grup'], ['Evden şarkı söyledim', 'olay-influencer']],
  [['Son dakika golü', 'olay-site_futbolcu'], ['Kırmızı halıdan canlı', 'olay-site_oyuncu'], ['Dünyayı izliyoruz', 'olay-site_dunya']],
];
function Video({ beat, tab, round, color, users, live }: Inner) {
  const k = Math.floor(beat / 8);
  const c = at(CLIPS[tab], k);
  return (
    <>
      <View style={{ borderRadius: round, backgroundColor: '#14202B', overflow: 'hidden', alignItems: 'center' }}>
        <Art name={c[1]} size={168} fallback="play-circle" still={!live} />
        <View style={{ position: 'absolute', left: 8, top: 8, backgroundColor: '#D0402F', borderRadius: 4, paddingHorizontal: 6 }}><T v="small" c="#fff">{tab === 2 ? 'CANLI' : `0.${String(10 + (beat % 8) * 6)}`}</T></View>
        <View style={{ alignSelf: 'stretch', height: 5, backgroundColor: '#3A4A57' }}><View style={{ height: 5, width: `${((beat % 8) + 1) * 12.5}%`, backgroundColor: color }} /></View>
      </View>
      <T v="label" numberOfLines={1}>{c[0]}</T>
      <Row style={{ justifyContent: 'space-between' }}><T v="small">{compact(users * 0.06 + beat * 7)} izlenme</T><Row style={{ gap: 4 }}><Sym name="thumb-up" size={15} color={color} /><T v="small">{compact(users * 0.004 + beat)}</T></Row></Row>
      {[1, 2].map((i) => { const x = at(CLIPS[tab], k + i); return <Row key={i} style={{ gap: 8 }}><View style={{ backgroundColor: '#14202B', borderRadius: round / 2 }}><Art name={x[1]} size={52} still fallback="play" /></View><View style={{ flex: 1 }}><T v="label" numberOfLines={1}>{x[0]}</T><T v="small">{at(PEOPLE, k + i)}</T></View></Row>; })}
    </>
  );
}
const POSTS: [string, string][] = [['Bugün dükkânın ilk siftahı bizden!', 'kutlama'], ['Kedim yine klavyenin üstünde', 'varlik-kedi'], ['Hafta sonu kaçamağı', 'varlik-otel'], ['Kim çay ister?', 'olay-dayanisma'], ['Mahallede fidan günü', 'olay-cevre'], ['Yeni işe başladım!', 'olay-cirak']];
const CHATS = ['Akşama geliyor musun?', 'Fotoğrafı gördün mü, çok güzel çıkmış', 'Tamam, yarın konuşuruz', 'Siparişin yola çıktı'];
function Social({ beat, tab, round, color, users, live }: Inner) {
  if (tab === 2) {
    return <>{CHATS.map((c, i) => <Row key={c} style={[st.item, { borderRadius: round }]}><Face i={i + 1} /><View style={{ flex: 1 }}><T v="label" numberOfLines={1}>{at(PEOPLE, i + 1)}</T><T v="small" numberOfLines={1}>{beat % 5 === i ? 'yazıyor…' : c}</T></View>{i < 2 ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} /> : null}</Row>)}</>;
  }
  if (tab === 1) {
    return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{POSTS.map((q, i) => <View key={q[1]} style={{ width: '30%', flexGrow: 1, alignItems: 'center', backgroundColor: ['#EEF3F8', '#FFF0D9', '#E8F4EA'][i % 3], borderRadius: round, paddingVertical: 6 }}><Art name={q[1]} size={78} fallback="image" still={!live || i !== Math.floor(beat / 3) % POSTS.length} /><T v="small">{compact(users * 0.002 * (6 - i) + beat)} beğeni</T></View>)}</View>;
  }
  const k = Math.floor(beat / 7);
  const p = at(POSTS, k);
  const liked = beat % 7 > 2;
  return (
    <>
      <Row style={{ gap: 10 }}>{[0, 1, 2, 3, 4].map((i) => <View key={i} style={{ borderWidth: 2.5, borderColor: i === beat % 5 ? C.line : color, borderRadius: 24, padding: 2 }}><Face i={i + k} size={36} /></View>)}</Row>
      <View style={[st.item, { borderRadius: round, gap: 6 }]}>
        <Row style={{ gap: 8 }}><Face i={k + 2} /><View style={{ flex: 1 }}><T v="label" numberOfLines={1}>{at(PEOPLE, k + 2)}</T><T v="small">{1 + (beat % 7)} dakika önce</T></View></Row>
        <T>{p[0]}</T>
        <View style={{ alignItems: 'center', backgroundColor: '#EEF3F8', borderRadius: round }}><Art name={p[1]} size={138} fallback="image" still={!live} /></View>
        <Row style={{ gap: 14 }}>
          <Row style={{ gap: 4 }}><Sym name={liked ? 'heart' : 'heart-outline'} size={20} color={liked ? '#D0402F' : C.muted} /><T v="small">{compact(users * 0.003 + beat * 3)}</T></Row>
          <Row style={{ gap: 4 }}><Sym name="comment-outline" size={18} color={C.muted} /><T v="small">{compact(users * 0.0004 + beat)}</T></Row>
        </Row>
        <T v="small" numberOfLines={1}>{at(PEOPLE, k + beat)}: {at(['Harika!', 'Bana da bekleriz', 'Çok güldüm', 'Adres nerede?', 'Tebrikler!'], beat)}</T>
      </View>
    </>
  );
}
const BODY: Record<SiteKind, (p: Inner) => ReactNode> = { forum: Forum, haber: News, pazar: Market, oyun: Games, video: Video, sosyal: Social };

/** Sitenin ziyaretçinin gözünden görünüşü: kalite, reklam, sunucu ve ülkeler gerçek duruma göre değişir */
export function SitePreview({ x, cpi, news, height = 430 }: { x: Look; cpi: number; news: NewsItem[]; height?: number }) {
  const reduced = useReduced();
  const [beat, setBeat] = useState(0);
  const [tab, setTab] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setBeat((b) => b + 1), 1100);
    return () => clearInterval(t);
  }, [reduced]);
  const color = LOOKS[x.look ?? 0] ?? LOOKS[0];
  const down = x.users > SERVERS[x.server].cap * 1.15;
  const round = x.quality < 35 ? 0 : x.quality < 65 ? 8 : 14;
  const regions = openRegions(x);
  const where = regions.length ? Math.floor(beat / 4) % (regions.length + 1) : 0;
  const here = where ? REGIONS[regions[where - 1]] : null;
  const stars = regions.map((r) => x.world?.[r]?.star?.id).filter((i) => i !== undefined);
  const star = stars.length ? STARS[at(stars, Math.floor(beat / 6))] : null;
  const Body = BODY[x.kind];
  const online = Math.max(1, Math.round(x.users * 0.013 * (1 + 0.04 * Math.sin(beat * 1.7))));
  return (
    <View style={st.window} accessible={false}>
      <Row style={st.bar}>
        {['#E26A5C', '#EFC04B', '#6BBF73'].map((c) => <View key={c} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c }} />)}
        <Row style={st.url}><Sym name={down ? 'alert-circle' : 'lock'} size={13} color={down ? C.down : C.up} /><T v="small" numberOfLines={1} c={C.ink} style={{ flex: 1 }}>{domainOf(x.name)}{here ? `/${here.lang.toLowerCase()}` : ''}</T></Row>
        <Sym name="refresh" size={18} color={C.muted} />
      </Row>
      {down ? (
        <View style={{ height, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 20, backgroundColor: '#fff' }}>
          <Art name="olay-siber" size={130} fallback="server-off" /><T v="title">Sayfa açılmıyor</T>
          <T style={{ textAlign: 'center' }}>Sunucu bu kadar ziyaretçiyi taşıyamıyor (503).</T><ActivityIndicator color={color} />
        </View>
      ) : (
        <ScrollView style={{ height, backgroundColor: '#F6F8FA' }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
          <Row style={{ backgroundColor: color, paddingHorizontal: 12, paddingVertical: 9, gap: 8 }}>
            <T numberOfLines={1} style={{ flex: 1, fontFamily: F.bold, fontSize: 22, lineHeight: 26, color: '#fff' }}>{x.name}</T>
            {x.premium ? <View style={st.pill}><T v="small" c="#10241F">Plus</T></View> : null}
            <View style={[st.pill, { backgroundColor: 'rgba(255,255,255,0.22)' }]}><T v="small" c="#fff">{here?.lang ?? 'TR'}</T></View>
          </Row>
          <Row style={{ backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: C.line }}>
            {MENU[x.kind].map((m, i) => (
              <Pressable key={m} accessibilityRole="tab" accessibilityState={{ selected: i === tab }} onPress={() => { play('dokunus'); setTab(i); }} style={{ flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: i === tab ? color : 'transparent' }}>
                <T v="small" numberOfLines={1} c={i === tab ? C.ink : C.muted}>{m}</T>
              </Pressable>
            ))}
          </Row>
          <View style={{ padding: 10, gap: 8 }}>
            <Row style={{ gap: 6 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: beat % 2 ? '#3DBB6C' : '#A7DDB9' }} /><T v="small" style={{ flex: 1 }} numberOfLines={1}>{here ? `${here.hello}! ` : ''}Şu an {compact(online)} kişi çevrimiçi</T></Row>
            {star ? (
              <Row style={{ backgroundColor: '#FFF3CC', borderRadius: round, paddingRight: 10, gap: 6 }}><Art name={star.art} size={78} fallback="star" still={reduced} /><View style={{ flex: 1 }}><T v="label">{star.name}</T><T v="small" c={C.ink}>“{star.line}”</T></View></Row>
            ) : null}
            {x.ads > 0 ? <Ad i={Math.floor(beat / 4)} /> : null}
            <Body kind={x.kind} color={color} beat={beat} tab={tab} users={x.users} round={round} cpi={cpi} news={news} live={!reduced} />
            {x.ads > 1 ? <><Ad i={Math.floor(beat / 3) + 1} big /><Ad i={Math.floor(beat / 4) + 2} /></> : null}
            {x.quality < 35 ? <T v="small" style={{ textAlign: 'center' }}>Bu sayfa yapım aşamasındadır</T> : null}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
const ADVERTS: [string, string, string][] = [['Bu yaz nereye? Turkuaz Koy Otelleri', 'varlik-otel', '#CDEFEA'], ['Hızır Kurye: söyle, gelsin', 'varlik-kurye', '#FFE2C7'], ['Pınarbaşı: serinle!', 'varlik-icecek', '#D3EBFA'], ['Şemsiye Sigorta yanında', 'varlik-sigorta', '#FAD9D9'], ['Anka ile uç, %20 indirim', 'varlik-havayolu', '#DDE6FF']];
function Ad({ i, big }: { i: number; big?: boolean }) {
  const a = at(ADVERTS, i);
  return (
    <Row style={{ backgroundColor: a[2], borderRadius: 6, paddingHorizontal: 8, gap: 8, minHeight: big ? 84 : 48 }}>
      <Art name={a[1]} size={big ? 72 : 42} still fallback="bullhorn" /><T v="label" style={{ flex: 1 }} numberOfLines={2}>{a[0]}</T><T v="small">Reklam</T>
    </Row>
  );
}

const st = StyleSheet.create({
  window: { borderRadius: 14, overflow: 'hidden', borderWidth: 1.5, borderColor: '#26333C', backgroundColor: '#fff', boxShadow: '0px 8px 22px rgba(13, 63, 61, 0.18)' },
  bar: { backgroundColor: '#E3E8EA', paddingHorizontal: 10, paddingVertical: 7, gap: 6 },
  url: { flex: 1, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 10, minHeight: 26, gap: 5, marginLeft: 4 },
  pill: { backgroundColor: C.sign, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 1 },
  item: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E1E7EA', padding: 8, gap: 8 },
  search: { backgroundColor: '#fff', borderWidth: 1.5, paddingHorizontal: 10, minHeight: 34, gap: 6 },
  sold: { position: 'absolute', top: 26, left: 0, right: 0, backgroundColor: 'rgba(192, 52, 42, 0.88)', alignItems: 'center', paddingVertical: 2, transform: [{ rotate: '-8deg' }] },
});
