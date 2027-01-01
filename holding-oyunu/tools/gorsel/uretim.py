"""Üretim odaları → assets/ic/<sektör>-u<0..2>.webp (+ -on.webp) + src/ui/sim/rooms-uretim.json
Kullanım: python uretim.py [oda-adı ...]   HIZLI=1 → düşük örnek"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from uretim_kit import *
from uretim_kit import _karis, _koyu
import uretim_kit
A = COL

# ============================================================ OTOMOTİV
def araba(x, y, d, c, tip='sedan', asama=2, z=0): e = arac.otomobil(c, tip, asama); e.location = (x, y, z); e.rotation_euler = (0, 0, {0: -pi / 2, 1: pi, 2: pi / 2, 3: 0}[d]); return e
def lift(x, y, yon=0, c='#2F6FA8'):
    q = yer(x, y, yon)
    for s in (-1, 1): kb((.2, .2, 1.5), (0, s * .72, 0), c, .02, parent=q); kb((.5, .3, .04), (0, s * .72, 0), '#59666B', .01, parent=q); [kb((.09, .42, .05), (a, s * .5, .62), '#59666B', .01, parent=q) for a in (-.35, .35)]
    kb((.16, 1.6, .1), (0, 0, 1.5), c, .02, parent=q)
def motor(q, x, y, z, s=1.): kb((.34 * s, .3 * s, .24 * s), (x, y, z), mat('#AEB8BC', .35, .6), .03, parent=q); kb((.24 * s, .22 * s, .08 * s), (x, y, z + .24 * s), '#D0402F', .02, parent=q); yatay(.05 * s, .4 * s, (x, y, z + .08 * s), '#59666B', q)
def kapi_raf(x, y, yon=0, c='#AEB9BE', n=5):
    """Kapı/kaporta sehpası"""
    q = yer(x, y, yon); kb((n * .22 + .2, .55, .08), (0, 0, .04), '#2F6FA8', .01, parent=q)
    for i in range(n): X = (i - (n - 1) / 2) * .22; prism(((-.28, 0), (.28, 0), (.28, .3), (.1, .55), (-.22, .55), (-.28, .3)), .05, (X, 0, .14), mat(c, .3, .3), .015, (0, 0, pi / 2), q)
def oto0():
    yeni('otomotiv-u0', 7.4, 7.2, 2.7); kabuk(epoksi('#B9C2C0'), '#E9DFCC', '#C23B2E', 'MONTAJ ATÖLYESİ', kolon='#5E6C72', bos=((0,), ()))
    h = Hat([(4.35, 6.7), (4.35, .55)], [.33, .63], .1, 1.36, 'araba'); kemer(h, .3, 1.75, .95); q = tunel(h, .63, 1.75, 1.2, c='#F2F4F2', etiket='BOYA KABİNİ', tip='boya')
    h.isci(.11, k=0, mes=.24); h.isci(.41, k=1, mes=.24); h.isci(.2, True, 2, .3); h.isci(.93, True, 0, .3); efekt('kivilcim', 4.0, 4.85, .55)
    takim(0, 1.45); q = tezgah(1.45, 6.75, w=2.1); motor(q, -.5, 0, .62); kb((.3, .22, .2), (.15, 0, .62), '#D0402F', .02, parent=q); kb((.26, .16, .14), (.6, .02, .62), '#2F6FD0', .02, parent=q)
    lastik(.5, 5.3, 4); lastik(.5, 4.72, 3); lastik(1.05, 5.05, 2); kapi_raf(1.1, 3.5, 'x', n=4); cerceve(.35, 2.6, 1.95, 4.35)
    kepenk('x', 1.25, 1.8, 1.75, no=1); pano(7.12, 3.2, 'x'); varil(6.9, 4.1, '#D0402F'); varil(6.95, 4.65, '#3E7FB0'); varil(6.45, 4.5, '#FFC42E'); raf(7.05, 6.2, 'x', 1.5, 2, lambda q, x, z, i: motor(q, x, 0, z, .9) if i % 2 else kolix(q, x, 0, z)); sondurucu('x', 2.75)
    afis('x', 4.95, .2, 'ÖNCE\nEMNİYET', SARI, KOYU, .2); saat(0, 3.3, 1.75, .2); araba(1.45, 1.35, 3, '#F2B21C', 'spor'); cerceve(.3, .6, 2.65, 2.1, c='#FFFFFF'); ok(3.1, 3.2, 0, SARI); o.load = (4.35, .9); isle_oda()
def robotlu(h, us, mes=.75):
    for u in us: h.robot(u, mes)
def oto1():
    yeni('otomotiv-u1', 10.6, 10, 3.5); kabuk(epoksi('#BCC5C6'), '#E6E9E8', '#C23B2E', 'OTOMOBİL FABRİKASI', kolon='#54636A', bos=((), (2,)))
    yol(.2, .35, 10.4, 1.75); 
    for n, X in enumerate((3.5, 7.4)):
        h = Hat([(X, 9.5), (X, 1.95)], [.34, .65], .1, 1.36, 'araba'); kemer(h, .12, 1.7, .95, SARI); tunel(h, .65, 2.0, 1.2, c='#F2F4F2', etiket='BOYA HATTI', tip='boya', baca=True)
        h.robot(.3, .72); efekt('kivilcim', X + .35, h.at(.3)[1] - .1, .75)
        h.isci(.2, k=n, mes=.24); h.isci(.43, k=1 + n, mes=.24); h.isci(.9, True, n, .3); 
        if n == 0: h.isci(.95, k=2, mes=.26)
        cerceve(X + .8, h.at(.3)[1] - .75, X + 2.1, h.at(.3)[1] + .75)
    tur(1.2, .72, 9.4, 1.38); kapi_raf(1.35, 5.6, 'x', '#2F6FD0', 5); kapi_raf(1.35, 7.1, 'x', '#D0402F', 5); cerceve(.5, 4.8, 2.05, 7.95); [lastik(.6 + .55 * i, 3.9, 4 - i % 2) for i in range(3)]; [lastik(.6 + .55 * i, 3.3, 3) for i in range(3)]
    raf(1.35, 9.55, 0, 1.9, 3, lambda q, x, z, i: motor(q, x, 0, z, .9) if i % 3 else kolix(q, x, 0, z)); kepenk('x', 1.35, 2., 2., .55, '#8FC7D9', 1); pano(10.3, 4.6, 'x'); pano(10.3, 5.3, 'x'); ekran('x', 5.7, 1.35, 1.7, .95, 'BUGÜN ÇIKAN ARAÇ')
    varil(10.1, 6.9, '#D0402F'); varil(10.1, 7.45, '#3E7FB0'); varil(10.15, 8, '#FFC42E'); kanal('x', 2.6, 9.6, 2.5, .17, (6.6,)); afis(0, 5.45, .3, 'KALİTE HER ARAÇTA', '#FFFFFF', '#C23B2E', .24)
    araba(9.6, 3.0, 0, '#2F6FD0', 'hatch'); araba(5.5, 3.1, 0, '#F1F3F2', 'suv'); ok(5.2, 1.05, 3); ok(2.6, 1.05, 3); saat('x', 9.2, 1.7); sondurucu('x', 2.6); o.load = (7.4, 1.05); isle_oda()
def oto2():
    yeni('otomotiv-u2', 14.6, 13.6, 4.3); kabuk(epoksi('#C3CCCE'), '#EEF1F1', '#C23B2E', 'OTOMOBİL ÜRETİM TESİSİ', kolon='#46545B', kol=2.7, bos=((2,), (3,)))
    yol(.2, .35, 14.4, 1.95)
    for n, X in enumerate((3.1, 7.2, 11.3)):
        h = Hat([(X, 13.0), (X, 2.15)], [.26, .7], .1, 1.36, 'araba'); kemer(h, .075, 1.75, .95, SARI); kemer(h, .48, 1.75, .95, '#2F6FA8'); tunel(h, .7, 2.9, 1.25, c='#F4F6F5', etiket='BOYA HATTI ' + str(n + 1), tip='boya', baca=True)
        for u in (.2, .36): h.robot(u, .72); efekt('kivilcim', X + .3, h.at(u)[1] - .1, .8)
        h.isci(.13, k=n, mes=.24); h.isci(.42, k=(1 + n) % 3, mes=.24); h.isci(.9, True, (n + 2) % 3, .3); h.isci(.93, k=n, mes=.26)
        cerceve(X + .8, h.at(.28)[1] - 1.75, X + 2.05, h.at(.28)[1] + 1.75); cizgi(X - 1.35, 2.15, X - 1.35, 13, c='#FFFFFF', kesik=True)
    tur(1.4, .78, 13.2, 1.55); raf(1.2, 13.15, 0, 1.6, 3, lambda q, x, z, i: motor(q, x, 0, z, .9)); [lastik(5.1 + .5 * i, 12.9, 4) for i in range(2)]; kapi_raf(9.4, 12.75, 0, '#F1F3F2', 5); kapi_raf(5.35, 3.4, 'x', '#2F6FD0', 4); kapi_raf(9.45, 3.4, 'x', '#D0402F', 4)
    kepenk('x', 1.4, 2.1, 2.2, .6, '#8FC7D9', 1); kepenk('x', 4.1, 2.1, 2.2, .0, None, 2); [pano(14.3, 6.6 + i * .7, 'x') for i in range(4)]; araba(13.3, 3.5, 0, '#2F6FD0', 'hatch'); araba(13.3, 5.7, 0, '#F1F3F2', 'suv'); ekran('x', 9.6, 1.25, 2.2, 1.2, 'BUGÜN ÇIKAN ARAÇ'); ekran(0, 6.8, 1.25, 2.2, 1.15, 'HAT VERİMİ'); kanal('x', 5.4, 13.2, 3.1, .2, (8, 11.6)); kanal(0, 1, 14, 3.1, .2, (4.4, 10.6))
    q = yer(13.6, 11.9, 'x'); kb((1.9, .9, 1.5), (0, 0, 0), '#DDE4E6', .04, parent=q); kb((1.6, .02, .6), (0, -.46, .7), mat('#7FD3EA', .1, emit=.5), .01, parent=q); text('KALİTE', .24, (0, -.47, .42), mat(KOYU, .5), ext=.006, parent=q)
    [ok(x, 1.16, 3) for x in (3, 7, 11)]; o.load = (11.3, 1.1); isle_oda()

# ============================================================ GENEL HAT KURUCU
def hat(pts, st, tun=(), yak=(), uz=(), rob=(), k=(0, 1, 2), kiv=(), **kw):
    """tun: (u, boy, yükseklik, etiket, tip, baca)"""
    h = Hat(pts, st, **kw)
    for t in tun: u, L, H, et, tip, ba = (tuple(t) + (None, 'makine', False))[:6] if len(t) > 3 else tuple(t) + (None, 'makine', False); durak(h, u, L, et) if kw.get('tip') == 'masa' else tunel(h, u, L, H, etiket=et, tip=tip, baca=ba)
    n = len(o.lines)
    dolu = {True: [], False: []}
    def kay(u, e, pay):
        """Ekranda tünelin arkasına/önüne düşmeyen en yakın oran (e: hattan uzaklık, + uzak yan)"""
        def iyi(v):
            if not .04 <= v <= .97: return False
            x, y, d = h.at(v); s = v * h.T + (e if d in (0, 1) else -e) if d in (0, 3) else v * h.T
            return d == h.at(u)[2] and all(abs(s - t[0] * h.T) > t[1] / 2 + pay for t in tun)
        for k in range(60):
            for v in (u + k * .01, u - k * .01):
                if iyi(v) and all(abs(v - w) * h.T > .7 for w in dolu[e > 0 and pay != .35]): dolu[e > 0 and pay != .35].append(v); return v
        return None
    for i, u in enumerate(yak):
        v = kay(u, -(h.en / 2 + .3), .58)
        if v is not None: h.isci(v, k=k[(i + n) % len(k)])
    for i, u in enumerate(uz):
        v = kay(u, h.en / 2 + max(.42, h.z * 2.02 + .02), .5)
        if v is not None: h.isci(v, True, k[(i + n + 1) % len(k)])
    dolu[False] = []
    for u in rob: v = kay(u, h.en / 2 + .62, .35); h.robot(u if v is None else v, .62)
    for u in kiv: x, y, _ = h.at(u); efekt('kivilcim', x, y, h.z + .3)
    return h
def oda(ad, zemin, duvar, tabela, W=None, D=None, H=None, **kw):
    t = int(ad[-1]); yeni(ad, W or (6.6, 9.4, 12.6)[t], D or (6.4, 9.2, 12.2)[t], H or (2.65, 3.4, 4.2)[t]); kabuk(zemin, duvar, tabela=tabela, **kw)
def koridor(c='#7FA7A0', y1=1.75): yol(.2, .35, o.W - .2, y1, c); tur(1.2, .72, o.W - 1.2, y1 - .37); [ok(x, (y1 + .35) / 2, 3) for x in np.arange(2.4, o.W - 1, 3.6)]

# ============================================================ LOJİSTİK
def yuk_rafi(x, y, yon=0, w=2., kat=3): raf(x, y, yon, w, kat, c='#1F7A8C')
def kargo(x, y, n=5, s=1):
    q = palet(x, y)
    for i in range(n): kolix(q, -.24 + .48 * (i % 2) if i < 4 else 0, -.19 + .38 * (i // 2 % 2) if i < 4 else 0, .13 + (.34 if i >= 4 else 0), .44, .33, .36, [ '#E8D3A4', '#1F7A8C', '#FFC42E'][(i + n) % 3], [KARTON, '#D8AE7C', '#B98A56'][(i * s) % 3])
def loj0():
    oda('lojistik-u0', epoksi('#B4BEBC'), '#EFE8DA', 'KARGO AKTARMA', 7.2, 7, bos=((), ()))
    hat([(.6, 3.1), (6.2, 3.1)], [.36, .74], [(.36, .8, .62, 'X-RAY'), (.74, .75, .62, 'ETİKET')], (.16, .55, .92), (.56,), tip='makara')
    e = arac.kamyon('#1F7A8C'); e.location = (2.1, 6.0, 0); e.rotation_euler = (0, 0, 0); cerceve(.25, 5.3, 4.1, 6.7, c='#FFFFFF')
    kepenk('x', 5.8, 1.9, 1.9, .8, '#8FC7D9', 1); kargo(5.9, 5.6); kargo(4.85, 5.7, 4); yuk_rafi(6.85, 1.5, 'x', 1.8, 2); e = arac.moto('#FFC42E'); e.location = (1.2, 1.35, 0); e.rotation_euler = (0, 0, 0); cerceve(.35, .8, 2.1, 1.9); kargo(3.6, 1.2, 5); pano(6.9, 2.95, 'x'); sondurucu('x', 4.35); o.load = (5.9, 3.1)
    isle_oda()
def loj1():
    oda('lojistik-u1', epoksi('#B4BEBC'), '#EDF0EE', 'AKTARMA MERKEZİ', 10.2, 9.8); koridor()
    hat([(.8, 6.6), (6.9, 6.6), (6.9, 2.3)], [.22, .62], [(.22, .95, .66, 'X-RAY'), (.42, .9, .66, 'TARTI'), (.8, .8, .66, 'ETİKET')], (.09, .32, .54), (.66,), (), tip='makara')
    hat([(.8, 3.9), (3.9, 3.9), (3.9, 2.3)], [.3, .72], [(.3, .9, .66, 'X-RAY')], (.1, .52, .85), (), (), tip='makara'); o.lines[0].robot(.9, .62)
    for i, y in enumerate((8.55, 6.12, 3.67)): kepenk('x', y, 1.75, 1.95, .75, '#33505A', i + 1); kargo(9.35, y + .3, 5, i + 1)
    e = arac.kamyon('#FFC42E', yazi='EKSPRES'); e.location = (2.3, 8.75, 0); cerceve(.5, 7.95, 4.35, 9.5, c='#FFFFFF'); yuk_rafi(6.3, 9.35, 0, 2.1, 3); ekran(0, 8.6, 1.4, 1.5, .9, 'BUGÜN ÇIKAN KOLİ'); kargo(1.5, 5.2, 5); kargo(5.3, 4.6, 4, 2); kumanda(5.4, 3.3); o.load = (6.9, 1.05); isle_oda()
def loj2():
    oda('lojistik-u2', epoksi('#B9C4C6'), '#EEF2F2', 'HAVA KARGO MERKEZİ', 15.2, 14.4, 5.2, kol=2.9); koridor()
    e = arac.ucak('#1F7A8C'); e.location = (6.1, 10.0, 0); e.scale = (1.12,) * 3
    cizgi(.6, 10, 11.4, 10, .1, SARI, True)
    kw = dict(tip='makara')
    hat([(.8, 2.9), (13.2, 2.9)], [.2, .7], [(.2, 1.1, .7, 'X-RAY'), (.46, 1.0, .7, 'TARTI'), (.7, 1.0, .7, 'ETİKET')], (.1, .33, .58, .82), (), (), **kw)
    hat([(.8, 5.1), (11.4, 5.1)], [.22, .66], [(.22, 1.1, .7, 'X-RAY'), (.66, 1.0, .7, 'ETİKET')], (.12, .44, .84), (), (.36, .52), **kw)
    hat([(13.0, 13.3), (13.0, 5.0)], [.3, .62], [(.3, 1.0, .7, 'X-RAY'), (.62, 1.0, .7, 'ETİKET')], (.16, .46), (), (), **kw); o.lines[-1].isci(.82, k=1)
    # uçak yükleme bandı
    q = yer(4.55, 8.35, 0); kb((1.0, .7, .3), (0, 0, .08), '#FFC42E', .04, parent=q); box((.62, 2.0, .1), (0, -.1, .75), mat('#39474C', .5), .02, (.28, 0, 0), q); [kc(.13, .1, (a, b, .13), '#1B2022', rot=(0, pi / 2, 0), parent=q) for a in (-.52, .42) for b in (-.24, .24)]; kolix(q, 0, -.5, .66); kolix(q, 0, .35, .93, .36, .28)
    for x, y, n in ((3.3, 7.4, 5), (2.2, 7.6, 4), (8.6, 7.2, 5), (9.7, 7.3, 4), (1.2, 12.9, 5)): kargo(x, y, n, n)
    for i, y in enumerate((12.96, 10.08, 7.2)): kepenk('x', y, 1.9, 2.3, .7, '#33505A', i + 1); kargo(14.5, y + .2, 5, i + 1)
    ekran(0, 11.9, 1.5, 2.2, 1.25, 'UÇUŞ VE YÜK TAKİBİ', ['#5FE0A0', '#7FE0F2']); afis(0, 1.45, 1.6, 'HANGAR 1', '#1F7A8C', '#FFFFFF', .46); yuk_rafi(14.8, 3.4, 'x', 2.2, 3); isciler((3.75, 8.0, 3, 1), (10.9, 8.9, 1, 0), (12, 3.95, 0, 2)); o.load = (12.6, 2.9); isle_oda()

# ============================================================ GIDA
def cuval(x, y, n=5):
    q = palet(x, y); m = mat('#EFE3C8', .95)
    for i in range(n): kb((.42, .36, .17), (-.22 + .44 * (i % 2) if i < 4 else 0, -.18 + .36 * (i // 2 % 2) if i < 4 else 0, .13 + (.17 if i >= 4 else 0)), m, .07, parent=q); kb((.2, .37, .06), (-.22 + .44 * (i % 2) if i < 4 else 0, -.18 + .36 * (i // 2 % 2) if i < 4 else 0, .19 + (.17 if i >= 4 else 0)), o.c, .0, parent=q)
def mikser(x, y, yon=0, s=1.): q = yer(x, y, yon); q.scale = (s,) * 3; kb((.5, .7, .14), (0, 0, 0), '#DDE4E6', .03, parent=q); kb((.34, .24, 1.15), (0, .24, 0), '#DDE4E6', .06, parent=q); kb((.36, .72, .28), (0, 0, 1.05), '#F4F6F5', .08, parent=q); kc(.24, .38, (0, -.14, .16), mat('#C3CCD0', .2, .8), r2=.31, parent=q); kc(.05, .5, (0, -.14, .58), '#8D999E', parent=q); kc(.29, .02, (0, -.14, .5), '#F3E4C4', parent=q); kb((.2, .02, .08), (0, -.37, 1.14), o.c, .004, parent=q)
def ekmek_raf(x, y, yon=0, w=1.4, kat=3): raf(x, y, yon, w, kat, lambda q, a, z, i: [kt(.1, (a - .1 + .2 * j, -.08 + .16 * l, z + .06), '#C97A2C' if i % 2 else '#E0A04A', (1.1, .8, .75), q) for j in (0, 1) for l in (0, 1)], .5, .5, '#7E8B90')
def tasfirin(x, y, yon=0): q = yer(x, y, yon); kb((1.7, .9, 1.25), (0, 0, 0), tugla('#B9603F', '#A9522F', '#D8C6B0', .3, .12, .014, .85, ('X', 'Z')), .03, parent=q); kb((1.8, 1.0, .1), (0, 0, 1.25), '#6B4A38', .02, parent=q); kc(.42, .06, (0, -.44, .62), KOYU, rot=(pi / 2, 0, 0), parent=q); kc(.35, .08, (0, -.44, .62), mat('#FF8A2A', .5, emit=2.2), rot=(pi / 2, 0, 0), parent=q); kb((1.0, .2, .06), (0, -.5, .26), '#59666B', .01, parent=q); kc(.17, 1.0, (0, .1, 1.3), '#8A7F70', parent=q)
CH = (3,)
def gida0():
    oda('gida-u0', karo('#F1E8D8', '#E4D6BE', '#CDBC9E', .55), '#FBF1DE', 'FIRIN İMALATHANESİ', kolon='#8A6B4A', bos=((0,), ()))
    hat([(.6, 2.75), (6.0, 2.75)], [.46, .84], [(.46, 1.35, .7, 'FIRIN', 'firin', True)], (.12, .26, .72), (.86,), k=CH, c='#E08A2E'); tasfirin(1.5, 5.75); isciler((1.5, 4.85, 2, 3)); mikser(3.2, 5.85); mikser(3.95, 5.85, s=.85); q = tezgah(5.3, 5.85, w=1.3); [kt(.13, (-.4 + .27 * i, 0, .67), '#F3E4C4', (1.2, 1, .6), q) for i in range(4)]; ekmek_raf(6.25, 4.3, 'x', 1.5); cuval(1.1, 1.2); cuval(2.2, 1.15, 4); urunler(5.3, 1.25, nx=2, ny=2, ar=.56, ard=.44, h=.36); sondurucu('x', 3.2); afis('x', 1.6, .3, 'TAZE EKMEK', '#FFF6E3', '#A85A18', .22); saat(0, 5.4, 1.75, .2); o.load = (5.3, 1.7); isle_oda()
def silo_ic(x, y, h=2.1, r=.5): tank(x, y, r, h, '#E9EDEC', o.c, .45)
def gida1():
    oda('gida-u1', karo('#EFE7DA', '#E6DAC6', '#CDBC9E', .6), '#F8F1E4', 'UNLU MAMUL FABRİKASI', kolon='#7A6A58', bos=((3,), (1,))); koridor('#D9B98A')
    for X in (3.1, 6.3): hat([(X, 8.2), (X, 2.1)], [.4, .76], [(.4, 1.7, .75, 'FIRIN HATTI', 'firin', True), (.76, .8, .66, 'PAKET')], (.1, .21, .62, .93) if X < 5 else (.14, .62, .93), (), (.62,) if X > 5 else (), k=CH, c='#E08A2E')
    silo_ic(.75, 8.4); silo_ic(1.85, 8.45, 2.0, .48); boru([(.75, 8.4, 3.0), (.75, 8.9, 2.55), (6.4, 8.9, 2.55), (6.4, 8.9, .9), (6.4, 8.3, .9)], .06); mikser(4.4, 8.55, s=1.15); mikser(5.2, 8.55, s=1.15); ekmek_raf(9.05, 7.8, 'x', 1.6, 3); ekran('x', 5.6, 1.35, 1.7, .95, 'BUGÜN ÇIKAN EKMEK'); pano(9.15, 4.5, 'x'); pano(9.15, 3.8, 'x'); kepenk('x', 1.2, 1.8, 1.95, .5, '#8FC7D9', 1); isciler((4.8, 7.75, 2, 3), (8.35, 7.6, 3, 3)); cuval(1.1, 5.6); cuval(1.1, 6.6, 4); urunler(8.2, 2.8, nx=2, ny=2, ar=.56, ard=.44, h=.36, kat=3); cuval(1.1, 3.2, 5); o.load = (6.3, 1.05); isle_oda()
def gida2():
    oda('gida-u2', karo('#EEF0EE', '#E4E8E6', '#C5CCCA', .8), '#FAF6EC', 'GIDA ÜRETİM TESİSİ', kolon='#5F6B70', kol=2.5, bos=((3,), (2,))); koridor('#D9B98A', 1.85)
    for i, X in enumerate((2.5, 5.3, 8.1, 10.9)): hat([(X, 10.9), (X, 2.2)], [.36, .72], [(.36, 2.3, .8, 'FIRIN HATTI ' + str(i + 1), 'firin', True), (.72, .95, .7, 'PAKET')], ((.1, .56, .94), (.14, .84), (.1, .56, .94), (.14, .84))[i], (), (.58,) if i != 1 else (.58, .87), k=CH, c='#E08A2E')
    [silo_ic(x, 11.45, 2.6, .5) for x in (.8, 1.95, 3.7, 6.7)]; boru([(.8, 11.45, 3.75), (6.7, 11.45, 3.75)], .07); mikser(4.7, 11.5, s=1.3); mikser(9.3, 11.5, s=1.3); ekran(0, 8.7, 1.45, 1.9, 1.1, 'HAT VERİMİ'); ekran('x', 6.0, 1.45, 2.1, 1.2, 'BUGÜN ÇIKAN KOLİ'); kepenk('x', 1.25, 2.0, 2.2, .6, '#8FC7D9', 1); [pano(12.3, 7.9 + .7 * i, 'x') for i in range(3)]; ekmek_raf(12.2, 4.4, 'x', 1.8, 3); kanal('x', 3.4, 11.8, 3.05, .19, (9.8,)); cuval(.9, 5.2); cuval(.9, 6.2, 4); o.load = (10.9, 1.1); isle_oda()

# ============================================================ TURİZM
def yatak(q, x, y, c, w=1.0):
    kb((w, 1.5, .24), (x, y, .06), '#8A5A34', .03, parent=q); kb((w - .04, 1.44, .16), (x, y, .28), '#FFFFFF', .06, parent=q); kb((w + .02, .86, .1), (x, y - .3, .37), c, .045, parent=q); kb((w + .02, .16, .11), (x, y + .14, .37), '#FFFFFF', .04, parent=q); [kb((w * .4, .3, .12), (x + s * w * .23, y + .54, .43), '#FFFFFF', .05, (.25, 0, 0), q) for s in (-1, 1)]; kb((w + .16, .08, .85), (x, y + .76, 0), '#7A4C2C', .04, parent=q)
def odacik(x, y, yon, w, c, no, d=2.1, ayna=False):
    """Arka duvara yaslı otel odası; (x,y) duvardaki orta nokta"""
    q = yer(x, y, yon); kb((w, d, .012), (0, -d / 2, 0), ahsap('#C9935A', '#BD8449'), 0, parent=q); kb((w * .8, .9, .01), (0, -d + .75, .012), mat(_karis(c, '#FFFFFF', .55), .95), 0, parent=q); s = -1 if ayna else 1
    kb((w, .025, 1.75), (0, -.02, 0), _karis(c, '#FFFFFF', .72), 0, parent=q); yatak(q, -s * w * .14, -.9, c, min(1.05, w * .48)); kb((.34, .34, .36), (s * w * .28, -.32, 0), '#7A4C2C', .02, parent=q); kc(.02, .16, (s * w * .28, -.32, .36), '#E5B450', parent=q); kc(.12, .16, (s * w * .28, -.32, .5), mat('#FFE9B0', .5, emit=1.6), r2=.08, parent=q)
    kb((.62, .04, .42), (-s * w * .14, -.05, 1.05), '#E5B450', .01, parent=q); kb((.54, .05, .34), (-s * w * .14, -.055, 1.09), ['#7FB7C9', '#E8B36A', '#8FBF86'][no % 3], 0, parent=q); kt(.07, (-s * w * .14 + .1, -.08, 1.28), '#FFF3C9', (1, .2, 1), q)
    for a in (-1, 1): kb((.09, d, .8), (a * w / 2, -d / 2, 0), '#F5EBDD', .012, parent=q); kb((.12, d + .03, .05), (a * w / 2, -d / 2, .8), '#7A4C2C', .01, parent=q)
    kb((.09, .09, 1.1), (w / 2, -d, 0), '#7A4C2C', .01, parent=q); kb((.3, .05, .2), (w / 2, -d - .03, .85), '#24403E', .01, parent=q); text(str(no), .15, (w / 2, -d - .065, .95), mat('#FFD25A', .5, emit=.6), ext=.003, parent=q); return q
def camasir(x, y, yon=0, n=3, c='#FFFFFF'):
    q = yer(x, y, yon)
    for i in range(n): X = (i - (n - 1) / 2) * .68; kb((.64, .6, .86), (X, 0, 0), c, .04, parent=q); kc(.23, .04, (X, -.29, .42), '#8D999E', rot=(pi / 2, 0, 0), parent=q); kc(.18, .06, (X, -.29, .42), mat('#5FB6D6', .08, emit=.3), rot=(pi / 2, 0, 0), parent=q); kb((.5, .02, .1), (X, -.305, .72), '#C9D2D5', .004, parent=q); kc(.03, .02, (X + .18, -.31, .77), mat('#46D27A', .3, emit=1.5), rot=(pi / 2, 0, 0), seg=10, parent=q); kb((.4, .32, .1), (X, 0, .86), ['#FFFFFF', o.c, '#E4F1F3'][i % 3], .035, parent=q)
OK = ['#D9577A', '#2F8FA3', '#E0A030', '#5B8F5A', '#7A6BC4']
def halikor(a, c='#8E3350'):
    for i, ((x0, y0), (x1, y1)) in enumerate(zip(a, a[1:])): [kb((abs(x1 - x0) + g, abs(y1 - y0) + g, .014 + .006 * k + .003 * i), ((x0 + x1) / 2, (y0 + y1) / 2, 0), m, 0) for k, (g, m) in enumerate(((.9, c), (.74, '#E9C46A'), (.66, _karis(c, '#D9577A', .4))))]
def tur0():
    oda('turizm-u0', karo('#F3EADB', '#E9DCC6', '#D2C1A3', .6), '#FBF3E6', 'PANSİYON ODALARI', 7.2, 7.0, kolon='#7A4C2C', kol=2.45, pencere=False)
    for i in range(2): odacik(1.25 + 2.3 * i, 6.95, 0, 2.2, OK[i], 101 + i); odacik(7.15, 1.45 + 2.3 * i, 'x', 2.2, OK[2 + i], 104 - i)
    P = [(.5, 4.2), (4.35, 4.2), (4.35, .55)]; halikor(P); Hat(P, [.3, .72], .025, .7, 'yok'); isciler((1.2, 5.25, 2, 4), (3.5, 5.2, 2, 4), (5.4, 1.55, 3, 4), (1.95, 2.3, 2, 4)); camasir(1.6, 2.95, 0, 3); q = tezgah(1.3, .95, w=1.4, d=.55); [kb((.34, .36, .07), (-.4 + .4 * i, 0, .62 + .07 * j), ['#FFFFFF', '#D9577A'][(i + j) % 2], .025, parent=q) for i in range(3) for j in range(3 - i)]; saksi(3.1, .6); saksi(.45, 3.35, .9); saksi(5.55, 5.7, 1.2); o.load = (4.35, .9); isle_oda()
def tur1():
    oda('turizm-u1', karo('#F1E8DA', '#E6D8C2', '#CDBB9B', .7), '#F9F0E3', 'OTEL ODALARI', 9.9, 9.7, kolon='#6E4A38', kol=2.4, pencere=False)
    for i in range(3): odacik(1.25 + 2.35 * i, 9.65, 0, 2.25, OK[i], 201 + i); odacik(9.85, 1.3 + 2.35 * i, 'x', 2.25, OK[(i + 2) % 5], 206 - i)
    P = [(.5, 6.85), (7.05, 6.85), (7.05, .55)]; halikor(P); Hat(P, [.25, .7], .025, .7, 'yok'); hat([(.7, 3.1), (5.2, 3.1)], [.3, .72], [(.3, 1.1, .66, 'YIKAMA', 'cam'), (.72, .95, .66, 'ÜTÜ')], (.1, .5, .93), (), k=(4,), z=.3, en=.66, c='#D9577A')
    isciler((1.3, 7.85, 2, 4), (3.75, 7.85, 2, 4), (6.0, 7.85, 2, 4), (8.05, 3.65, 3, 4), (1.9, 4.5, 2, 4), (8.05, 6.0, 3, 4)); camasir(1.9, 5.2, 0, 4); camasir(4.4, 5.2, 0, 2, '#E4E9EB'); [saksi(x, y, 1.2) for x, y in ((8.2, 8.2), (5.9, 1.0), (.5, 5.5))]; q = tezgah(1.6, 1.0, w=1.8); [kb((.34, .36, .07), (-.6 + .4 * i, 0, .62 + .07 * j), ['#FFFFFF', '#D9577A', '#E4F1F3'][(i + j) % 3], .025, parent=q) for i in range(4) for j in range(4 - i)]; q = tezgah(3.9, 1.0, w=1.6); [kc(.05, .2, (-.6 + .15 * i, 0, .62), ['#F1C453', '#F08DB5', '#7BE0B2'][i % 3], seg=12, parent=q) for i in range(9)]; o.load = (7.05, .9); isle_oda()
def tur2():
    oda('turizm-u2', karo('#EFE9DF', '#E5DCCB', '#CBBD9F', .9), '#F8EFE2', 'OTEL KAT HİZMETLERİ', 13.2, 13.0, 3.4, kolon='#5F4032', kol=2.6, pencere=False)
    for i in range(4): odacik(1.3 + 2.45 * i, 12.95, 0, 2.35, OK[i], 501 + i, 2.3); odacik(13.15, 1.35 + 2.45 * i, 'x', 2.35, OK[(i + 2) % 5], 508 - i, 2.3)
    P = [(.5, 9.85), (10.05, 9.85), (10.05, .55)]; halikor(P); Hat(P, [.25, .7], .025, .7, 'yok')
    for i, (a, b, x1) in enumerate(((7.4, .7, 8.3), (4.6, .7, 8.3), (1.8, .7, 8.3))): hat([(b, a), (x1, a)], [.28, .7], [(.28, 1.5, .7, 'YIKAMA', 'cam'), (.7, .95, .66, 'ÜTÜ')], (.1, .5, .84), k=(4,), z=.3, en=.66, c='#D9577A')
    isciler((1.4, 11.0, 2, 4), (3.9, 11.0, 2, 4), (6.35, 11.0, 2, 4), (8.8, 11, 2, 4), (11.25, 3.8, 3, 4), (11.25, 6.3, 3, 4)); camasir(2.6, 8.75, 0, 4); camasir(3.0, 5.95, 0, 4, '#E4E9EB'); camasir(3.0, 3.15, 0, 4); [saksi(x, y, 1.4) for x, y in ((11.6, 11.5), (8.9, 8.9), (8.9, .6))]; o.load = (10.05, .9); isle_oda()

# ============================================================ RESTORAN
def ocak(x, y, yon=0, w=1.8, dav=True):
    q = yer(x, y, yon); st = mat('#C9D2D5', .25, .7); kb((w, .7, .66), (0, 0, 0), st, .02, parent=q); kb((w, .7, .04), (0, 0, .66), KOYU, .01, parent=q); n = max(2, int(w / .45))
    for i in range(n):
        X = -w / 2 + (i + .5) * w / n; kc(.13, .03, (X, -.05, .7), mat('#FF8A2A', .5, emit=2.2), parent=q); kc(.025, .03, (X, -.355, .56), '#D0402F', rot=(pi / 2, 0, 0), seg=10, parent=q)
        if i % 3 != 2: kc(.17, .2, (X, -.05, .74), mat('#AEB8BC', .25, .7), parent=q); kc(.15, .01, (X, -.05, .935), ['#D8472B', '#E9B84A', '#7FAE4A'][i % 3], parent=q)
        else: kc(.13, .05, (X, -.05, .74), '#20292C', r2=.18, parent=q); kb((.05, .3, .03), (X, -.32, .77), '#20292C', .01, parent=q)
    kb((w - .2, .02, .32), (0, -.355, .12), mat('#FF9A3A', .4, emit=.7), .01, parent=q)
    if dav: prism(((-w / 2, 0), (w / 2, 0), (w / 2 - .25, .4), (-w / 2 + .25, .4)), .75, (0, 0, 1.65), st, .02, parent=q); kb((.5, .36, .7), (0, .1, 2.0), st, .02, parent=q); kb((w - .2, .6, .02), (0, 0, 1.64), mat('#FFF3CF', .4, emit=1.5), 0, parent=q)
def buzdolabi(x, y, yon=0, n=2):
    q = yer(x, y, yon)
    for i in range(n): X = (i - (n - 1) / 2) * .72; kb((.7, .66, 1.75), (X, 0, 0), mat('#D5DCDF', .25, .6), .03, parent=q); kb((.58, .02, 1.4), (X, -.33, .2), mat('#BFE6F2', .1, emit=.45), .01, parent=q); [kb((.5, .02, .1), (X, -.337, .3 + j * .32), ['#D8472B', '#6BB24A', '#F0A52B', '#FFFFFF'][(i + j) % 4], .01, parent=q) for j in range(4)]; kb((.03, .05, .5), (X + .24, -.36, .75), '#59666B', .01, parent=q)
def celik_tezgah(x, y, yon=0, w=1.6):
    q = tezgah(x, y, yon, w, .62, .64, mat('#D5DCDF', .2, .7), '#9AA6AB'); n = int(w / .4)
    for i in range(n):
        X = -w / 2 + (i + .5) * w / n
        if i % 3 == 0: kb((.3, .22, .03), (X, 0, .64), '#D9A066', .008, parent=q); [kt(.05, (X - .07 + .07 * j, 0, .7), ['#E5432D', '#6BB24A'][j % 2], parent=q) for j in range(3)]
        elif i % 3 == 1: kc(.12, .1, (X, 0, .64), mat('#C3CCD0', .2, .8), r2=.16, parent=q); kc(.14, .02, (X, 0, .73), ['#6BB24A', '#F0A52B'][i % 2], parent=q)
        else: [kc(.13, .012, (X, 0, .64 + j * .02), '#FFFFFF', parent=q) for j in range(5)]
    return q
def rest0():
    oda('restoran-u0', karo('#F4EFE6', '#D9CDBB', '#BFB29B', .5), '#F7EFE2', 'MERKEZ MUTFAK', kolon='#6B5548', bos=((0, 1), (1,)))
    hat([(.6, 2.75), (6.0, 2.75)], [.42, .8], [(.42, 1.0, .66, 'IZGARA', 'firin', True)], (.14, .62, .84), (.86,), k=CH, z=.42); ocak(1.55, 5.85, w=2.1); ocak(4.0, 5.85, w=1.8); isciler((1.5, 5.0, 2, 3), (4.0, 5.0, 2, 3)); buzdolabi(6.15, 4.6, 'x', 2); celik_tezgah(1.45, 1.05, w=1.9); celik_tezgah(3.9, 1.05, w=1.6); sondurucu('x', 3.4); afis('x', 1.7, .3, 'AFİYETLE', '#FFF6E3', '#B5541C', .24); o.load = (5.7, 2.75); isle_oda()
def rest1():
    oda('restoran-u1', karo('#F1EDE6', '#DDD3C4', '#C2B7A4', .6), '#F7F1E7', 'MERKEZ MUTFAK', kolon='#5F5650', bos=((0, 1, 2), (1,))); koridor('#D8B79A')
    hat([(.8, 6.0), (6.4, 6.0), (6.4, 2.2)], [.26, .68], [(.26, 1.5, .7, 'IZGARA', 'firin', True), (.8, .8, .66, 'PAKET')], (.09, .42, .55), (.7,), k=CH, z=.42); hat([(.8, 3.6), (3.7, 3.6), (3.7, 2.2)], [.34, .8], [(.34, 1.0, .66, 'FIRIN', 'firin', True)], (.12, .56, .86), k=CH, z=.42); o.lines[0].robot(.93, .62)
    ocak(1.6, 8.6, w=2.3); ocak(4.2, 8.6, w=2.3); ocak(6.7, 8.6, w=2.0); isciler((1.6, 7.75, 2, 3), (4.3, 7.75, 2, 3)); buzdolabi(8.95, 7.4, 'x', 3); ekran('x', 5.3, 1.35, 1.6, .95, 'BUGÜN ÇIKAN PORSİYON'); celik_tezgah(8.95, 4.3, 'x', 2.2); kepenk('x', 1.2, 1.8, 1.95, .5, '#8FC7D9', 1); celik_tezgah(1.7, 4.75, w=1.6); o.load = (6.4, 1.05); isle_oda()
def rest2():
    oda('restoran-u2', karo('#F1EFEA', '#E0D9CD', '#C6BDAE', .8), '#F8F4EC', 'MERKEZ MUTFAK TESİSİ', kolon='#54504C', kol=2.5, bos=((0, 1, 2, 3), (2,))); koridor('#D8B79A', 1.85)
    for i, X in enumerate((2.6, 5.6, 8.6)): hat([(X, 9.6), (X, 2.2)], [.3, .74], [(.3, 1.9, .75, 'IZGARA HATTI ' + str(i + 1), 'firin', True), (.74, .95, .7, 'PAKET')], (.08, .52, .93) if i != 1 else (.08, .6, .93), (), (.55,) if i == 1 else (.5, .9), k=CH, z=.42)
    hat([(11.2, 9.0), (11.2, 2.2)], [.34, .74], [(.34, 1.0, .7, 'FIRIN', 'firin', True), (.74, .9, .7, 'PAKET')], (.12, .55), k=CH, z=.42)
    for i in range(4): ocak(1.7 + 2.6 * i, 11.55, w=2.35)
    isciler((1.7, 10.7, 2, 3), (4.2, 10.7, 2, 3), (7.0, 10.7, 2, 3), (9.4, 10.7, 2, 3)); buzdolabi(12.15, 9.6, 'x', 4); ekran('x', 6.1, 1.45, 2.1, 1.2, 'BUGÜN ÇIKAN PORSİYON'); kepenk('x', 1.25, 2.0, 2.2, .6, '#8FC7D9', 1); pano(12.3, 7.6, 'x'); pano(12.3, 4.4, 'x'); pano(12.3, 3.7, 'x'); o.load = (8.6, 1.1); isle_oda()

# ============================================================ TEKSTİL
RK = ['#D65C94', '#2A9D8F', '#F2B632', '#5C6BC0', '#E76F51', '#F4F1EA']
def dikis(x, y, yon=0, c='#D65C94'):
    q = tezgah(x, y, yon, 1.05, .56, .58, '#F1E4CF'); w = mat('#F6F7F5', .3); kb((.5, .16, .06), (.05, .02, .58), w, .02, parent=q); kb((.12, .15, .32), (.24, .02, .6), w, .035, parent=q); kb((.46, .13, .12), (.06, .02, .84), w, .04, parent=q); kb((.05, .05, .2), (-.12, .02, .66), '#8D999E', .01, parent=q); kc(.09, .05, (.32, .02, .87), KOYU, rot=(0, pi / 2, 0), parent=q); kc(.04, .09, (.18, .02, .96), c, seg=12, parent=q); kb((.4, .4, .02), (-.28, -.04, .585), c, .01, (0, 0, .2), q)
def toplar(x, y, yon=0, w=1.6, kat=3): raf(x, y, yon, w, kat, lambda q, a, z, i: [yatay(.095, .44, (a - .11 + .22 * j, 0, z + .09), RK[(i * 2 + j) % 6], q, 'y') for j in (0, 1)] and yatay(.095, .44, (a, 0, z + .26), RK[(i + 3) % 6], q, 'y'), .5, .56, '#7E8B90')
def dokuma(x, y, yon=0, c='#D65C94'):
    q = yer(x, y, yon); g = mat('#DDE4E6', .35, .2); [kb((.14, .9, 1.1), (s * .72, 0, 0), g, .03, parent=q) for s in (-1, 1)]; kb((1.58, .2, .16), (0, .1, 1.1), o.c, .03, parent=q); yatay(.17, 1.3, (0, .26, .5), c, q); yatay(.12, 1.3, (0, -.34, .4), c, q); box((1.24, .62, .02), (0, -.06, .66), mat(c, .85), .004, (.3, 0, 0), q); [kb((.012, .02, .5), (-.6 + .1 * i, .1, .62), '#FFFFFF', 0, parent=q) for i in range(13)]
DK = (4,)
def teks0():
    oda('tekstil-u0', ahsap('#D6AE7C', '#CBA06C'), '#F8EDEA', 'DİKİM ATÖLYESİ', kolon='#7A5A66', bos=((), ()))
    hat([(.6, 2.7), (6.0, 2.7)], [.34, .78], [(.78, .85, .62, 'ÜTÜ', 'makine', True)], (.12, .34, .56), (), k=DK); [dikis(1.1 + 1.45 * i, 5.0, 0, RK[i]) for i in range(3)]; isciler((1.1, 4.45, 2, 4), (2.55, 4.45, 2, 4), (4.0, 4.45, 2, 4)); toplar(6.25, 4.6, 'x', 1.7, 3)
    q = yer(5.6, 1.1); [kc(.03, .8, (s * .0, 0, 0), '#8A5A34', parent=q) for s in (0,)]; kc(.2, .05, (0, 0, 0), '#8A5A34', parent=q); kc(.13, .42, (0, 0, .72), '#F1E4CF', r2=.18, parent=q); kc(.25, .42, (0, 0, .36), RK[0], r2=.13, parent=q); urunler(4.3, 1.15, nx=2, ny=2, ar=.5, ard=.46, h=.18, kat=4); q = tezgah(1.7, 1.15, w=2.0, d=.8, ust='#F1E4CF'); kb((1.2, .6, .02), (-.2, 0, .62), RK[1], .005, parent=q); kb((.5, .3, .025), (.55, .1, .62), RK[2], .005, (0, 0, .3), q); toplar(1.2, 6.05, 0, 1.5, 2); saat(0, 5.4, 1.75, .2); sondurucu('x', 3.2); o.load = (5.7, 2.7); isle_oda()
def teks1():
    oda('tekstil-u1', epoksi('#D8CBBE'), '#F8EFEC', 'TEKSTİL FABRİKASI', kolon='#6E5560', bos=((), (1,))); koridor('#CFA0B4')
    for i, X in enumerate((3.6, 6.9)): hat([(X, 7.6), (X, 2.1)], [.32, .74], [(.32, 1.1, .68, 'KESİM'), (.74, .9, .66, 'ÜTÜ', 'makine', True)], (.12, .52, .93), (.12,), (.54,) if i else (), k=DK)
    [dokuma(1.2 + 2.0 * i, 8.5, 0, RK[i]) for i in range(4)]; [dikis(1.4, 6.3 - 1.5 * i, 'x', RK[i + 1]) for i in range(3)]; isciler(*[(.85, 6.3 - 1.5 * i, 3, 4) for i in range(3)]); toplar(9.05, 7.3, 'x', 2.1, 3); ekran('x', 5.4, 1.35, 1.6, .95, 'BUGÜN ÇIKAN ÜRÜN'); pano(9.15, 3.9, 'x'); kepenk('x', 1.2, 1.8, 1.95, .5, '#8FC7D9', 1); urunler(8.4, 3.0, nx=2, ny=2, ar=.5, ard=.46, h=.18, kat=5); o.load = (6.9, 1.05); isle_oda()
def teks2():
    oda('tekstil-u2', epoksi('#DAD2C8'), '#FAF3F0', 'TEKSTİL TESİSİ', kolon='#5F4C56', kol=2.5, bos=((3,), (2,))); koridor('#CFA0B4', 1.85)
    for i, X in enumerate((3.3, 6.5, 9.7)): hat([(X, 9.7), (X, 2.2)], [.28, .74], [(.28, 1.6, .75, 'KESİM ' + str(i + 1)), (.74, 1.0, .7, 'ÜTÜ', 'makine', True)], (.1, .5, .93), (), (.5,), k=DK)
    [dokuma(1.2 + 2.1 * i, 11.4, 0, RK[i % 5]) for i in range(5)]; [dikis(1.2, 9.2 - 1.5 * i, 'x', RK[i % 5]) for i in range(4)]; isciler(*[(.65, 9.2 - 1.5 * i, 3, 4) for i in range(4)]); toplar(12.2, 9.6, 'x', 2.6, 3); ekran('x', 6.1, 1.45, 2.1, 1.2, 'BUGÜN ÇIKAN ÜRÜN'); kepenk('x', 1.25, 2.0, 2.2, .6, '#8FC7D9', 1); [pano(12.3, 3.6 + .7 * i, 'x') for i in range(2)]; ekran(0, 8.8, 1.5, 1.9, 1.05, 'HAT VERİMİ'); urunler(11.4, 3.2, nx=2, ny=2, ar=.5, ard=.46, h=.18, kat=6); urunler(11.4, 4.8, nx=2, ny=2, ar=.5, ard=.46, h=.18, kat=4); kanal('x', 3.4, 11.8, 3.05, .19, (8.0,)); o.load = (9.7, 1.1); isle_oda()

# ============================================================ MOBİLYA
def kereste(x, y, yon=0, n=4, L=1.7): q = yer(x, y, yon); [kb((L, .17, .08), (((i * 7 + j * 3) % 5 - 2) * .02, (i - (n - 1) / 2) * .2, .06 + j * .1), ['#D9A066', '#C98B50', '#E3B27A', '#B97A42'][(i * 3 + j) % 4], .008, parent=q) for i in range(n) for j in range(4 - (i == n - 1))]; [kb((.08, n * .2, .06), (a, 0, 0), '#59666B', 0, parent=q) for a in (-L * .35, L * .35)]
def testere(x, y, yon=0): q = yer(x, y, yon); kb((1.0, .7, .52), (0, 0, 0), '#4B8F6A', .03, parent=q); kb((1.3, .84, .05), (0, 0, .52), mat('#C3CCD0', .25, .7), .01, parent=q); kc(.22, .02, (.0, .01, .56), mat('#E9EEF0', .2, .8), rot=(pi / 2, 0, 0), seg=26, parent=q); kb((.9, .2, .05), (-.1, -.2, .57), '#D9A066', .008, parent=q); kt(.18, (.35, -.5, .02), '#E3C08E', (1.3, 1, .4), q)
def toz(x, y): 
    for i in (0, 1): kc(.26, .5, (x + i * .6, y, .15), '#DDE4E6'); kc(.27, .85, (x + i * .6, y, .75), '#E3B27A', r2=.22); kc(.05, .2, (x + i * .6, y, 1.6), '#8D999E')
    boru([(x + .3, y, .5), (x + .3, y + .22, 2.0)], .09)
def mobl(n, k=2, x=0, y=0, **kw): urunler(x, y, nx=n, ny=1, kat=1, k=k, ar=.72, pal=False, olc=1.2, **kw)
def mob0():
    oda('mobilya-u0', ahsap('#C79A66', '#B98A56'), '#F4E9D6', 'MARANGOZHANE', kolon='#6B4A30', bos=((0,), ()))
    hat([(.6, 2.75), (6.0, 2.75)], [.34, .78], [(.34, 1.0, .64, 'PLANYA'), (.78, .85, .7, 'CİLA', 'cam')], (.12, .52, .94), (.56,), kiv=()); takim(0, 1.35, w=1.7); q = tezgah(1.4, 5.8, w=2.0); kb((1.2, .2, .06), (-.2, 0, .62), '#D9A066', .01, parent=q); kb((.3, .12, .12), (.6, 0, .62), '#2F6FA8', .02, parent=q); testere(3.6, 5.3); isciler((3.4, 4.45, 2, 1)); kereste(5.35, 5.85, 0, 3); kereste(6.1, 4.2, 'x', 3, 1.6); kereste(1.3, 1.15); mobl(2, x=5.0, y=1.15); efekt('duman', 3.6, 5.3, .7); toz(2.5, 5.95) if 0 else None; sondurucu('x', 3.0); o.load = (5.7, 2.75); isle_oda()
def mob1():
    oda('mobilya-u1', epoksi('#CDBFA9'), '#F4ECDD', 'MOBİLYA FABRİKASI', kolon='#5E4A3A', bos=((), (1,))); koridor('#C9A87C')
    for i, Y in enumerate((3.1, 6.1)): hat([(.7, Y), (8.0, Y)], [.28, .72], [(.28, 1.4, .72, 'PLANYA'), (.72, 1.4, .8, 'CİLA', 'boya', True)], (.1, .45, .56, .92) if i == 0 else (.1, .5, .92), (.14,) if i else (), (.52,) if i else ())
    takim(0, 4.0, 1.1, 1.8, .8); toz(.7, 8.6); testere(2.6, 8.3); testere(4.4, 8.3); isciler((2.5, 7.5, 2, 2), (4.3, 7.5, 2, 0)); kereste(6.6, 8.6, 0, 4, 1.9); kereste(9.0, 7.6, 'x', 3, 1.9); ekran('x', 5.6, 1.35, 1.6, .95, 'BUGÜN ÇIKAN MOBİLYA'); pano(9.15, 4.6, 'x'); kepenk('x', 1.2, 1.8, 1.95, .5, '#8FC7D9', 1); mobl(3, x=2.2, y=4.45); o.load = (7.7, 3.1); isle_oda()
def mob2():
    oda('mobilya-u2', epoksi('#D2C7B4'), '#F6EFE3', 'MOBİLYA ÜRETİM TESİSİ', kolon='#4F4238', kol=2.5, bos=((3,), (2,))); koridor('#C9A87C', 1.85)
    for i, Y in enumerate((3.3, 6.2, 9.1)): hat([(.7, Y), (10.8, Y)], [.22, .7], [(.22, 1.8, .75, 'PLANYA ' + str(i + 1)), (.45, 1.1, .75, 'DELİK'), (.7, 1.8, .85, 'CİLA', 'boya', True)], (.09, .34, .56, .84) if i != 1 else (.09, .56, .84), (), (.34, .93) if i else (.34,))
    testere(1.4, 11.2); testere(3.2, 11.2); isciler((1.4, 10.45, 2, 1), (3.2, 10.45, 2, 2)); toz(4.5, 11.6); kereste(6.6, 11.5, 0, 4, 1.9); ekran(0, 8.8, 1.45, 1.9, 1.1, 'HAT VERİMİ'); kereste(10.6, 11.5, 0, 4, 1.9); kereste(12.1, 9.9, 'x', 3, 2.0); ekran('x', 6.1, 1.45, 2.1, 1.2, 'BUGÜN ÇIKAN MOBİLYA'); [pano(12.3, 7.6 + .7 * i, 'x') for i in range(2)]; kepenk('x', 1.25, 2.0, 2.2, .6, '#8FC7D9', 1); mobl(2, x=12.0, y=4.6) if 0 else None; o.load = (10.5, 3.3); isle_oda()

# ============================================================ ELEKTRONİK
def makaralar(x, y, yon=0, w=1.6, kat=3): raf(x, y, yon, w, kat, lambda q, a, z, i: [kc(.17, .05, (a - .12 + .12 * j, .09, z + .17), ['#2F5FD0', '#20292C', '#F4F1EA', '#1F8A5B'][(i + j) % 4], rot=(pi / 2, 0, pi / 2), seg=20, parent=q) for j in range(3)], .5, .54, '#7E8B90')
def lab(x, y, yon=0, w=1.7):
    q = tezgah(x, y, yon, w, .6, .62, '#DCE6F2', '#8D999E'); kb((.5, .05, .36), (-w * .25, .16, .72), '#20292C', .015, parent=q); kb((.44, .02, .3), (-w * .25, .13, .75), mat('#4FC3F7', .2, emit=.9), 0, parent=q); kb((.06, .06, .12), (-w * .25, .18, .62), '#20292C', 0, parent=q); kb((.36, .26, .035), (w * .1, -.04, .62), '#1F8A5B', .006, parent=q); kc(.03, .45, (w * .3, .15, .62), '#59666B', seg=10, parent=q); kb((.3, .1, .05), (w * .22, .05, 1.05), mat('#FFFFFF', .3, emit=1.8), .01, parent=q)
def elk0():
    oda('elektronik-u0', epoksi('#B8C9DB'), '#EEF3F8', 'ELEKTRONİK ATÖLYESİ', kolon='#5B6B7E', bos=((0,), ()))
    hat([(.6, 2.75), (6.0, 2.75)], [.36, .78], [(.36, .95, .62, 'DİZGİ'), (.78, .85, .62, 'TEST', 'cam')], (.12, .56, .94), (.58,), k=(5, 0, 5)); lab(1.3, 5.85); lab(3.2, 5.85); isciler((1.3, 5.1, 2, 5), (3.2, 5.1, 2, 5)); makaralar(5.3, 5.95, 0, 1.6, 3); ekran('x', 4.4, 1.05, 1.3, .8, 'TEST SONUCU'); pano(6.35, 3.1, 'x'); urunler(5.2, 1.2, nx=3, ny=1, ar=.42, ard=.62, h=.09, kat=5); lab(1.5, 1.1, 0, 1.8); o.load = (5.7, 2.75); isle_oda()
def elk1():
    oda('elektronik-u1', epoksi('#B4C8DE'), '#F0F4F9', 'ELEKTRONİK FABRİKASI', kolon='#51617A', bos=((), (1,))); koridor('#8FB1DA')
    hat([(.8, 6.4), (6.7, 6.4), (6.7, 2.2)], [.2, .62], [(.2, 1.1, .66, 'BASKI'), (.4, 1.2, .66, 'DİZGİ'), (.78, 1.1, .66, 'TEST', 'cam')], (.09, .3, .52, .92), (.64,), k=(5, 3)); hat([(.8, 3.8), (3.8, 3.8), (3.8, 2.2)], [.3, .76], [(.3, 1.2, .66, 'DİZGİ')], (.1, .55, .88), k=(5, 3)); o.lines[0].robot(.66, .62)
    [lab(1.3 + 2.0 * i, 8.6) for i in range(3)]; isciler((1.3, 7.85, 2, 5), (3.3, 7.85, 2, 5)); makaralar(7.6, 8.65, 0, 2.1, 3); makaralar(9.05, 7.3, 'x', 1.6, 3); ekran('x', 5.6, 1.35, 1.6, .95, 'BUGÜN ÇIKAN CİHAZ'); pano(9.15, 4.5, 'x'); pano(9.15, 3.8, 'x'); kepenk('x', 1.2, 1.8, 1.95, .5, '#8FC7D9', 1); lab(1.8, 5.05, 0, 1.6); o.load = (6.7, 1.05); isle_oda()
def elk2():
    oda('elektronik-u2', epoksi('#BCCDE2', .18), '#F4F7FB', 'ELEKTRONİK VE ÇİP TESİSİ', kolon='#46566E', kol=2.5, bos=((3,), (2,))); koridor('#8FB1DA', 1.85)
    for i, X in enumerate((2.5, 5.3, 8.1, 10.9)): hat([(X, 10.4), (X, 2.2)], [.22, .74], [(.22, 1.4, .72, 'BASKI ' + str(i + 1)), (.45, 1.4, .72, 'DİZGİ'), (.74, 1.3, .75, 'TEST', 'cam')], ((.08, .58, .94), (.34, .9), (.08, .58, .94), (.34, .9))[i], (), (.34, .6) if i < 3 else (.6,), k=(5, 3))
    [makaralar(1.3 + 2.4 * i, 11.65, 0, 2.0, 3) for i in range(3)]; ekran(0, 8.8, 1.45, 1.9, 1.1, 'HAT VERİMİ'); makaralar(11.0, 11.65, 0, 2.0, 3); ekran('x', 6.1, 1.45, 2.1, 1.2, 'BUGÜN ÇIKAN CİHAZ'); [pano(12.3, 7.6 + .7 * i, 'x') for i in range(4)]; kepenk('x', 1.25, 2.0, 2.2, .6, '#8FC7D9', 1); [pano(12.3, 3.6 + .7 * i, 'x') for i in range(2)]; kanal('x', 3.4, 11.8, 3.05, .19, (10.6,)); o.load = (10.9, 1.1); isle_oda()

# ============================================================ KOZMETİK
def kazan(x, y, s=1., c='#D65C94'): tank(x, y, .42 * s, 1.0 * s, '#DDE4E6', o.c, .3 * s, c); zt = {0: 1.95, 1: 2.72, 2: 3.35}[o.t]; boru([(x, y, 1.45 * s), (x, y, zt), (x, o.D - .3, zt)], .05)
def koz0():
    oda('kozmetik-u0', karo('#F4EEF6', '#E6DAEC', '#CBBBD6', .55), '#F9F3FA', 'KOZMETİK ATÖLYESİ', kolon='#6B5A7E', bos=((), ()))
    hat([(.6, 2.75), (6.0, 2.75)], [.36, .78], [(.36, .95, .7, 'DOLUM', 'cam'), (.78, .85, .66, 'ETİKET')], (.12, .56, .94), (.57,), k=CH); kazan(.95, 5.7); kazan(2.05, 5.7, 1, '#9555CC'); kazan(3.15, 5.7, 1, '#F2B632'); isciler((2.0, 4.85, 2, 3)); q = tezgah(5.0, 5.85, w=1.8, ust='#FFFFFF'); [kc(.06, .2 + .06 * (i % 3), (-.7 + .2 * i, 0, .62), ['#F08DB5', '#B06BE0', '#8FD3C8', '#F7D070'][i % 4], seg=14, parent=q) for i in range(8)]; raf(6.25, 4.3, 'x', 1.6, 3, lambda q, a, z, i: [kc(.07, .2, (a - .1 + .2 * j, 0, z), ['#F08DB5', '#B06BE0', '#8FD3C8'][(i + j) % 3], seg=14, parent=q) for j in (0, 1)], .5, .5, '#8E7BA0'); varil(1.0, 1.2, '#8E4FC2'); varil(1.55, 1.0, '#D65C94'); varil(1.5, 1.55, '#8FD3C8'); urunler(5.0, 1.15, nx=2, ny=1, ar=.56, h=.4, kat=2); sondurucu('x', 3.1); o.load = (5.7, 2.75); isle_oda()
def koz1():
    oda('kozmetik-u1', epoksi('#DCD0E4'), '#F8F3FA', 'KOZMETİK FABRİKASI', kolon='#5E4E72', bos=((), (1,))); koridor('#BFA3D6')
    hat([(.8, 6.2), (6.6, 6.2), (6.6, 2.2)], [.22, .64], [(.22, 1.3, .74, 'DOLUM', 'cam'), (.42, 1.0, .68, 'KAPAK'), (.8, .9, .68, 'ETİKET')], (.09, .32, .54, .93), (.66,), k=CH); hat([(.8, 3.7), (3.8, 3.7), (3.8, 2.2)], [.32, .78], [(.32, 1.1, .74, 'DOLUM', 'cam')], (.1, .56, .88), k=CH); o.lines[0].robot(.68, .62)
    for i, c in enumerate(('#D65C94', '#9555CC', '#8FD3C8', '#F2B632')): kazan(.9 + 1.35 * i, 8.3, 1.3, c)
    boru([(.9, 8.9, 2.72), (8.6, 8.9, 2.72), (8.6, 8.9, .3)], .07, '#B06BE0'); isciler((2.0, 7.4, 2, 3), (4.4, 7.4, 2, 3)); [varil(7.2 + .55 * (i % 3), 8.5 - .0 * i, ['#8E4FC2', '#D65C94', '#8FD3C8'][i]) for i in range(3)]; raf(9.05, 7.2, 'x', 2.0, 3, lambda q, a, z, i: [kc(.07, .24, (a - .1 + .2 * j, 0, z), ['#F08DB5', '#B06BE0', '#8FD3C8'][(i + j) % 3], seg=14, parent=q) for j in (0, 1)], .5, .56, '#8E7BA0'); ekran('x', 5.4, 1.35, 1.6, .95, 'BUGÜN ÇIKAN ŞİŞE'); pano(9.15, 4.3, 'x'); pano(9.15, 3.6, 'x'); kepenk('x', 1.2, 1.8, 1.95, .5, '#8FC7D9', 1); urunler(5.1, 3.6, nx=1, ny=2, ar=.56, h=.4, kat=2); o.load = (6.6, 1.05); isle_oda()
def koz2():
    oda('kozmetik-u2', epoksi('#E2D8E9', .18), '#FAF6FC', 'KOZMETİK TESİSİ', kolon='#524466', kol=2.5, bos=((), (2,))); koridor('#BFA3D6', 1.85)
    for i, X in enumerate((2.6, 5.7, 8.8)): hat([(X, 9.6), (X, 2.2)], [.26, .74], [(.26, 1.7, .8, 'DOLUM ' + str(i + 1), 'cam'), (.74, 1.0, .72, 'ETİKET')], (.09, .5, .93), (), (.5,), k=CH)
    hat([(11.3, 8.6), (11.3, 2.2)], [.34, .74], [(.34, 1.3, .8, 'DOLUM 4', 'cam'), (.74, .9, .72, 'ETİKET')], (.12, .56), k=CH)
    for i, c in enumerate(('#D65C94', '#9555CC', '#8FD3C8', '#F2B632', '#F08DB5', '#6FA8E8')): kazan(1.0 + 1.75 * i, 11.1, 1.65, c)
    boru([(1, 11.9, 3.35), (11.9, 11.9, 3.35), (11.9, 11.9, .2)], .08, '#B06BE0'); raf(12.2, 9.7, 'x', 2.2, 3, lambda q, a, z, i: [kc(.07, .24, (a - .1 + .2 * j, 0, z), ['#F08DB5', '#B06BE0', '#8FD3C8'][(i + j) % 3], seg=14, parent=q) for j in (0, 1)], .5, .56, '#8E7BA0'); ekran('x', 6.1, 1.45, 2.1, 1.2, 'BUGÜN ÇIKAN ŞİŞE'); kepenk('x', 1.25, 2.0, 2.2, .6, '#8FC7D9', 1); [pano(12.3, 3.6 + .7 * i, 'x') for i in range(2)]; o.load = (8.8, 1.1); isle_oda()

# ============================================================ TARIM
def kasa(q, x, y, z, c, w=.46, d=.36):
    b = mat('#C08D55', .9); kb((w, d, .04), (x, y, z), b, 0, parent=q); [kb((w, .025, .17), (x, y + s * d / 2, z), b, .005, parent=q) for s in (-1, 1)]; [kb((.025, d, .17), (x + s * w / 2, y, z), b, .005, parent=q) for s in (-1, 1)]; [kt(.075, (x + (i - 1) * .14, y + (j - .5) * .16, z + .15), c, parent=q) for i in range(3) for j in range(2)]
SB = ['#E5432D', '#F0A52B', '#6BB24A', '#8E4FC2', '#F2D13C']
def kasalar(x, y, nx=2, ny=2, kat=2, yon=0): q = palet(x, y, yer(x, y, yon), nx * .48 + .06, ny * .4 + .06); [kasa(q, (i - (nx - 1) / 2) * .48, (j - (ny - 1) / 2) * .4, .13 + k * .19, SB[(i + 2 * j + k) % 5]) for i in range(nx) for j in range(ny) for k in range(kat)]
def yatakb(x, y, yon=0, w=2., c=0, kat=1):
    q = yer(x, y, yon)
    for k in range(kat):
        z = k * .75; kb((w, .55, .3), (0, 0, z), '#A87848', .02, parent=q); kb((w - .08, .47, .03), (0, 0, z + .29), '#5A3D28', 0, parent=q); n = int(w / .3)
        for i in range(n): X = -w / 2 + (i + .5) * w / n; kt(.13, (X, 0, z + .42), ['#4E9B4A', '#62AE57', '#3F8F56'][i % 3], (1, 1.3, 1.1), q); kt(.045, (X + .06, -.13, z + .45), SB[(c + i % 2) % 5], parent=q); kt(.045, (X - .05, -.14, z + .37), SB[(c + i % 2) % 5], parent=q)
        if kat > 1: [kb((.05, .05, .75), (s * (w / 2 - .03), .2, z + .0), '#DDE4E6', 0, parent=q) for s in (-1, 1)]; kb((w, .12, .03), (0, 0, z + .71), mat('#F2A6FF', .4, emit=1.2), 0, parent=q)
def tar0():
    oda('tarim-u0', epoksi('#CDC6AE'), '#F2F2E2', 'PAKETLEME EVİ', kolon='#5E7A4A', pren='#B5DDB8')
    hat([(.6, 2.75), (6.0, 2.75)], [.36, .8], [(.36, 1.0, .62, 'YIKAMA', 'cam')], (.12, .6, .82), (.6,), k=(4, 0, 4)); yatakb(1.6, 5.8, 0, 2.5, 0); yatakb(4.6, 5.8, 0, 2.6, 1); isciler((1.6, 5.1, 2, 4), (4.4, 5.1, 2, 0)); yatakb(6.15, 4.0, 'x', 1.8, 3); kasalar(1.2, 1.15); kasalar(2.5, 1.15, kat=3); kasalar(5.2, 1.15, kat=2); varil(3.6, 1.1, '#3E8FD0'); o.load = (5.7, 2.75); isle_oda()
def tar1():
    oda('tarim-u1', epoksi('#CBC8B4'), '#F3F4E8', 'TARIM PAKETLEME TESİSİ', kolon='#54703F', pren='#B5DDB8', bos=((), (1,))); koridor('#A9C48C')
    for i, Y in enumerate((3.1, 6.0)): hat([(.7, Y), (8.0, Y)], [.26, .76], [(.26, 1.5, .7, 'YIKAMA', 'cam'), (.55, 1.0, .68, 'BOYLAMA')], (.09, .41, .74, .93) if i == 0 else (.09, .42, .74), (), (.78,) if i else (), k=(4, 0))
    yatakb(1.8, 8.55, 0, 2.9, 0, 2); yatakb(5.0, 8.55, 0, 2.9, 1, 2); isciler((1.8, 7.75, 2, 4), (5.0, 7.75, 2, 4)); tank(7.6, 8.4, .5, 1.5, '#8CC3E0', '#4B8B2B', .3); yatakb(9.0, 7.0, 'x', 2.2, 3, 2); ekran('x', 5.2, 1.35, 1.6, .95, 'BUGÜN ÇIKAN KASA'); pano(9.15, 4.1, 'x'); kepenk('x', 1.2, 1.8, 1.95, .5, '#8FC7D9', 1); kasalar(1.5, 4.55, kat=2); kasalar(2.8, 4.6, kat=1); o.load = (7.7, 3.1); isle_oda()
def tar2():
    oda('tarim-u2', epoksi('#CFCDBC'), '#F5F6EC', 'GIDA İHRACAT TESİSİ', kolon='#48603A', kol=2.5, pren='#B5DDB8', bos=((3,), (2,))); koridor('#A9C48C', 1.85)
    for i, Y in enumerate((3.3, 6.0, 8.7)): hat([(.7, Y), (10.9, Y)], [.2, .72], [(.2, 1.9, .75, 'YIKAMA ' + str(i + 1), 'cam'), (.45, 1.3, .72, 'BOYLAMA'), (.72, 1.1, .72, 'PAKET')], (.07, .33, .6, .85) if i != 1 else (.07, .58, .85), (), (.33, .87) if i else (.6,), k=(4, 0))
    [yatakb(1.8 + 3.0 * i, 11.5, 0, 2.7, i, 2) for i in range(2)]; isciler((1.8, 10.7, 2, 4), (4.8, 10.7, 2, 4)); ekran(0, 8.8, 1.45, 1.9, 1.1, 'HAT VERİMİ'); yatakb(11.0, 11.5, 0, 2.4, 2, 2); tank(12.0, 9.8, .5, 2.1, '#8CC3E0', '#4B8B2B', .3); tank(12.0, 8.6, .5, 2.1, '#8CC3E0', '#4B8B2B', .3); ekran('x', 6.1, 1.45, 2.1, 1.2, 'BUGÜN ÇIKAN KASA'); kepenk('x', 1.25, 2.0, 2.2, .6, '#8FC7D9', 1); o.load = (10.6, 3.3); isle_oda()

# ============================================================ YAPI MALZEMESİ
def yigin(x, y, c='#C9A878', r=.7): kt(r, (x, y, 0), mat(c, 1), (1.15, 1, .55), sub=4); kt(r * .55, (x + r * .75, y - r * .3, 0), mat(_koyu(c, .93), 1), (1.1, 1, .5), sub=3)
def tugpal(x, y, kat=4, c=('#C65B3A', '#B34F31')): q = palet(x, y); [kb((.28, .24, .12), ((i - 1) * .29, (j - 1) * .25, .13 + k * .125), c[(i + j + k) % 2], .01, parent=q) for i in range(3) for j in range(3) for k in range(kat) if k < kat - 1 or (i + j) % 3]
def cimento(x, y, n=5): q = palet(x, y); [kb((.44, .36, .15), (-.23 + .46 * (i % 2), -.19 + .38 * (i // 2 % 2), .13 + .15 * (i // 4)), '#D8D5CC', .05, parent=q) or kb((.2, .365, .06), (-.23 + .46 * (i % 2), -.19 + .38 * (i // 2 % 2), .18 + .15 * (i // 4)), '#5F6B73', 0, parent=q) for i in range(n)]
def yap0():
    oda('yapi-u0', epoksi('#BDB8AE', .6), '#E9E3D6', 'KARO ATÖLYESİ', kolon='#59646A')
    hat([(.6, 2.75), (6.0, 2.75)], [.3, .72], [(.3, .85, .72, 'PRES'), (.72, 1.25, .7, 'FIRIN', 'firin', True)], (.12, .5, .95), (.52,)); yigin(1.3, 5.6); yigin(2.9, 5.7, '#A9826A', .6); isciler((2.1, 4.7, 2, 1)); tank(4.5, 5.7, .45, 1.2, '#D5DADB', '#FFC42E', .3); varil(5.6, 5.9, '#5F6B73'); cimento(6.0, 4.5, 9); tugpal(1.2, 1.15); tugpal(2.4, 1.15, 3, ('#8FB0B8', '#7C9DA6')); urunler(5.0, 1.15, nx=2, ny=1, ar=.62, h=.24, kat=3); sondurucu('x', 3.2); o.load = (5.7, 2.75); isle_oda()
def yap1():
    oda('yapi-u1', epoksi('#BFBBB2', .5), '#ECE8DE', 'SERAMİK FABRİKASI', kolon='#515C63', bos=((), (1,))); koridor('#A3AFA8')
    for i, X in enumerate((3.3, 6.5)): hat([(X, 7.8), (X, 2.1)], [.2, .56], [(.2, .95, .85, 'PRES'), (.56, 2.1, .75, 'TÜNEL FIRIN', 'firin', True)], (.07, .34, .88), (.9,) if i == 0 else (), (.34,) if i else ())
    [tank(.9 + 1.3 * i, 8.3, .52, 1.75, '#D5DADB', '#FFC42E', .35) for i in range(3)]; boru([(.9, 8.3, 2.4), (.9, 8.3, 2.8), (6.5, 8.3, 2.8), (6.5, 8.3, 1.2)], .08); yigin(5.2, 8.3, '#A9826A', .6); yigin(1.2, 5.6); yigin(1.1, 3.9, '#A9826A', .6); cimento(8.7, 7.9, 10); cimento(8.7, 6.8, 8); ekran('x', 5.3, 1.35, 1.6, .95, 'BUGÜN ÇIKAN PALET'); pano(9.15, 4.2, 'x'); pano(9.15, 3.5, 'x'); kepenk('x', 1.2, 1.8, 1.95, .5, '#8FC7D9', 1); isciler((1.1, 6.5, 0, 1)); urunler(8.1, 3.0, nx=2, ny=1, ar=.62, h=.24, kat=4); o.load = (6.5, 1.05); isle_oda()
def yap2():
    oda('yapi-u2', epoksi('#C2BFB8', .45), '#EFEDE6', 'SERAMİK VE ÇİMENTO TESİSİ', kolon='#454F56', kol=2.5, bos=((), (2,))); koridor('#A3AFA8', 1.85)
    for i, X in enumerate((2.8, 6.0, 9.2)): hat([(X, 9.6), (X, 2.2)], [.16, .52], [(.16, 1.1, .95, 'PRES ' + str(i + 1)), (.52, 3.0, .85, 'TÜNEL FIRIN', 'firin', True), (.82, .9, .75, 'KALİTE', 'cam')], (.04, .28, .94) if i != 1 else (.04, .28, .73), (), (.27, .9) if i else (.27,))
    [tank(1.0 + 1.75 * i, 11.2, .68, 2.3, '#D5DADB', '#FFC42E', .45) for i in range(4)]; boru([(1, 11.2, 3.45), (6.25, 11.2, 3.45)], .1); yigin(8.6, 11.2, '#C9A878', .75); yigin(10.6, 11.3, '#A9826A', .7); cimento(11.6, 9.9, 12); cimento(11.6, 8.7, 10); ekran('x', 6.1, 1.45, 2.1, 1.2, 'BUGÜN ÇIKAN PALET'); [pano(12.3, 3.6 + .7 * i, 'x') for i in range(2)]; kepenk('x', 1.25, 2.0, 2.2, .6, '#8FC7D9', 1); isciler((8.2, 10.2, 2, 1), (10.5, 10.4, 2, 0), (10.8, 8.7, 3, 2), (2.8, 10.2, 2, 2), (5.3, 10.2, 2, 1)); tugpal(11.4, 6.6, 4); tugpal(11.4, 5.4, 3); yigin(.9, 6.5, r=.55); o.load = (9.2, 1.1); isle_oda()

# ============================================================ YAZILIM
def masa(x, y, yon=0, w=1.5, c='#4FC3F7', ayak=True):
    """Ayakta çalışma masası, iki ekranlı"""
    q = tezgah(x, y, yon, w, .62, .6, '#F1E4CF', '#C3CCD0', alt=False)
    for i, a in enumerate((-w * .22, w * .22)):
        kb((.05, .05, .14), (a, .16, .6), KOYU, 0, parent=q); kb((.54, .04, .34), (a, .16, .7), '#20292C', .012, parent=q); kb((.49, .02, .29), (a, .135, .725), mat(['#16323F', '#241F4A'][i], .3, emit=.5), 0, parent=q)
        for j in range(5): kb((.12 + .06 * ((i + j * 2) % 4), .01, .022), (a - .1 + .02 * (j % 3), .122, .755 + j * .048), mat(['#7BE0A8', c, '#FFD666', '#FF8FA3'][(i + j) % 4], .4, emit=1.2), 0, parent=q)
    kb((.42, .14, .02), (-.05, -.12, .6), '#DDE4E6', .006, parent=q); kc(.045, .09, (w * .42, -.05, .6), o.c, seg=14, parent=q); kb((.2, .14, .02), (-w * .4, -.1, .6), '#FFD666', 0, (0, 0, .2), q); return q
def sunucu(x, y, yon=0, n=3):
    q = yer(x, y, yon)
    for i in range(n):
        X = (i - (n - 1) / 2) * .66; kb((.62, .62, 1.8), (X, 0, 0), '#1B2327', .02, parent=q)
        for j in range(9): kb((.52, .02, .13), (X, -.31, .14 + j * .18), '#2C3A41', .004, parent=q); [kb((.035, .012, .03), (X - .19 + .07 * l, -.323, .19 + j * .18), mat(['#46D27A', '#4FC3F7', '#FFC42E'][(i * 2 + j + l * j) % 3], .3, emit=2.2), 0, parent=q) for l in range(4)]
def kanban(yon, a, z=1.0, w=2.6, h=1.3, bas=('YAPILACAK', 'YAPILIYOR', 'BİTTİ')):
    q = yer(a, o.D - .2, 0, z) if yon == 0 else yer(o.W - .2, a, 'x', z); kb((w, .06, h), (0, 0, 0), '#20292C', .02, parent=q); kb((w - .08, .02, h - .08), (0, -.03, .04), mat('#27264F', .4, emit=.35), 0, parent=q)
    for i, b in enumerate(bas):
        cw = (w - .16) / 3; X = -w / 2 + .08 + cw * (i + .5); kb((cw - .06, .012, h - .16), (X, -.044, .08), mat('#3A3970', .4, emit=.3), 0, parent=q); text(b, min(.13, cw * .15), (X, -.058, h - .18), mat('#FFFFFF', .5, emit=.8), ext=.002, parent=q)
        for j in range((4, 3, 5)[i]): kb((cw - .18, .012, h * .1), (X, -.054, h * .66 - j * h * .135), mat(['#FFD666', '#7CC4F5', '#7BE0A8'][i], .5, emit=.35), 0, parent=q)
def koltuk(x, y, yon=0, c='#5B4BC4'): q = yer(x, y, yon); kb((1.5, .7, .24), (0, 0, .06), c, .08, parent=q); kb((1.5, .2, .5), (0, .28, .1), c, .08, parent=q); [kb((.18, .7, .4), (s * .7, 0, .06), c, .07, parent=q) for s in (-1, 1)]; [kb((.3, .12, .28), (s * .38, .12, .3), ['#FFD666', '#7BE0A8'][s > 0], .05, (.3, 0, 0), q) for s in (-1, 1)]
OF = (5,)
def yaz0():
    oda('yazilim-u0', ahsap('#D9B382', '#CFA773'), '#EFEDF8', 'UYGULAMA STÜDYOSU', kolon='#5A5478', kol=2.2, bos=((1,), ()))
    hat([(.6, 2.9), (6.0, 2.9)], [.36, .78], [(.36, .85, .5, 'KOD', 'cam'), (.78, .85, .5, 'TEST', 'cam')], (.12, .56, .95), k=OF, z=.5, tip='masa', c='#5B4BC4'); kanban(0, 3.2, 1.0, 2.0, 1.05); masa(1.1, 5.75); masa(3.2, 5.75); isciler((1.1, 5.05, 2, 5), (3.2, 5.05, 2, 4), (5.35, 4.5, 3, 5)); masa(6.1, 4.5, 'x'); sunucu(5.6, 5.95, 0, 2); koltuk(1.6, 1.0); kc(.3, .3, (3.1, .95, 0), '#F1E4CF'); saksi(4.1, .8, 1.2); saksi(6.1, 1.2, 1.3); saksi(6.15, 3.2, 1.); o.load = (5.7, 2.9); isle_oda()
def yaz1():
    oda('yazilim-u1', epoksi('#C9C6DC'), '#F1F0F9', 'YAZILIM KATI', kolon='#4C4670', bos=((1,), (1,))); kb((3.2, 2.4, .012), (6.9, 7.2, 0), '#8F86C9', 0) if 0 else None
    hat([(.7, 5.6), (7.9, 5.6)], [.3, .76], [(.3, 1.1, .52, 'KOD', 'cam'), (.55, 1.0, .52, 'İNCELEME', 'cam'), (.76, 1.0, .52, 'TEST', 'cam')], (.1, .43, .92), k=OF, z=.5, tip='masa'); hat([(.7, 2.7), (7.9, 2.7)], [.36, .76], [(.36, 1.1, .52, 'TASARIM', 'cam'), (.76, 1.0, .52, 'YAYIN', 'cam')], (.12, .55, .92), k=(5, 4), z=.5, tip='masa')
    kanban(0, 3.5, 1.0, 2.3, 1.25); [masa(1.2 + 1.9 * i, 8.4) for i in range(3)]; isciler((1.2, 7.7, 2, 5), (3.1, 7.7, 2, 4), (5.0, 7.7, 2, 5)); sunucu(7.6, 8.7, 0, 4); ekran('x', 5.7, 1.2, 1.8, 1.05, 'CANLI KULLANICI', ['#7BE0A8', '#A79BFF']); masa(9.0, 7.0, 'x'); masa(9.0, 3.6, 'x'); isciler((8.3, 7.0, 3, 5)); koltuk(1.5, 1.0); koltuk(3.7, 1.0, c='#2F8FA3'); saksi(5.2, .9, 1.3); saksi(8.9, 1.6, 1.5); saksi(8.95, 5.0, 1.2); masa(6.9, 1.0) if 0 else None; o.load = (7.6, 2.7); isle_oda()
def yaz2():
    oda('yazilim-u2', epoksi('#CFCDE2', .15), '#F4F3FB', 'YAZILIM MERKEZİ', kolon='#403A62', kol=2.5, bos=((1, 3), (1, 2))); 
    for i, Y in enumerate((2.9, 5.7, 8.5)): hat([(.7, Y), (10.6, Y)], [.24, .74], [(.24, 1.4, .55, ('TASARIM', 'KOD', 'YAPAY ZEKÂ')[i], 'cam'), (.5, 1.2, .55, 'İNCELEME', 'cam'), (.74, 1.2, .55, ('YAYIN', 'TEST', 'TEST')[i], 'cam')], (.09, .38, .62, .9) if i != 1 else (.09, .38, .9), k=(5, 4), z=.5, tip='masa')
    kanban(0, 3.9, 1.1, 2.4, 1.4); [masa(1.2 + 1.9 * i, 11.3) for i in range(4)]; isciler(*[(1.2 + 1.9 * i, 10.6, 2, 5 - i % 2) for i in range(4)]); ekran(0, 8.8, 1.3, 2.0, 1.2, 'CANLI KULLANICI', ['#7BE0A8', '#A79BFF']); sunucu(10.9, 11.7, 0, 4); sunucu(12.15, 9.4, 'x', 4); kanban('x', 5.6, 1.1, 2.8, 1.4, ('FİKİR', 'GELİŞTİR', 'YAYINLA')); masa(12.0, 3.6, 'x'); masa(12.0, 1.7, 'x'); isciler((11.3, 3.6, 3, 5)); koltuk(1.5, 1.0); koltuk(3.7, 1.0, c='#2F8FA3'); koltuk(5.9, 1.0, c='#D9577A'); saksi(7.4, .9, 1.4); saksi(9.6, .9, 1.4); saksi(12.0, 7.4, 1.4); o.load = (10.3, 2.9); isle_oda()

# ============================================================ SAĞLIK: servis odaları ve laboratuvar
def hastayatagi(q, x, y, c, i=0):
    kb((.78, 1.5, .1), (x, y, .3), '#C3CCD0', .02, parent=q); kb((.74, 1.46, .13), (x, y, .39), '#FFFFFF', .05, parent=q); kb((.8, .06, .72), (x, y + .77, .12), o.c, .03, parent=q); kb((.8, .06, .46), (x, y - .77, .12), o.c, .03, parent=q); kb((.5, .3, .1), (x, y + .5, .51), '#FFFFFF', .04, parent=q)
    kb((.77, .95, .15), (x, y - .22, .48), c, .06, parent=q); kt(.15, (x, y + .47, .68), ['#F1C39A', '#D79A6B', '#8A5A3C'][i % 3], parent=q); kt(.156, (x, y + .53, .7), ['#3A2417', '#171717', '#D8D8D4'][i % 3], (1, .85, .8), q); [kc(.05, .1, (x + a, y + b, 0), '#22282B', seg=10, parent=q) for a in (-.32, .32) for b in (-.62, .62)]; [kc(.025, .24, (x + a, y + b, .08), '#7E8B90', seg=8, parent=q) for a in (-.32, .32) for b in (-.62, .62)]
def hastaodasi(x, y, yon, w, c, no, d=2.1):
    """Arka duvara yaslı hasta odası; (x,y) duvardaki orta nokta"""
    q = yer(x, y, yon); kb((w, d, .012), (0, -d / 2, 0), _karis(c, '#FFFFFF', .72), 0, parent=q); kb((w, .025, 1.75), (0, -.02, 0), _karis(c, '#FFFFFF', .82), 0, parent=q); X = -w * .1; hastayatagi(q, X, -.95, c, no)
    kc(.014, 1.4, (X + .62, -.35, 0), '#C3CCD0', seg=8, parent=q); kb((.13, .05, .2), (X + .62, -.35, 1.2), mat('#BFE9F5', .1, emit=.3), .02, parent=q); kb((.42, .05, .3), (X - .62, -.09, 1.05), '#20292C', .012, parent=q); kb((.37, .01, .24), (X - .62, -.12, 1.08), mat('#0F3B34', .3, emit=.6), 0, parent=q); [kb((.05, .008, .022), (X - .76 + i * .05, -.128, 1.19 + [0, 0, .06, -.05, .02, 0][i]), mat('#5CF2B0', .3, emit=4), 0, parent=q) for i in range(6)]
    kb((.3, .3, .4), (X - .66, -.4, 0), '#FFFFFF', .02, parent=q); kc(.05, .1, (X - .66, -.4, .4), '#F4A6C6', seg=12, parent=q); [kt(.045, (X - .66 + a, -.4 + b, .54), k, parent=q) for a, b, k in ((0, 0, '#E0568F'), (.05, .03, '#F2B632'), (-.05, .02, '#FFFFFF'))]
    for a in (-1, 1): kb((.08, d, .8), (a * w / 2, -d / 2, 0), '#F5FAF8', .012, parent=q); kb((.11, d + .03, .05), (a * w / 2, -d / 2, .8), o.c, .01, parent=q)
    kb((.08, .08, 1.1), (w / 2, -d, 0), o.c, .01, parent=q); kb((.3, .05, .2), (w / 2, -d - .03, .85), '#0D4F4A', .01, parent=q); text(str(no), .15, (w / 2, -d - .065, .95), mat('#FFFFFF', .5, emit=.6), ext=.003, parent=q); return q
SO = ['#8FD3E0', '#F4C9A0', '#A9DCC3', '#C9B8EC', '#F7DC8C']
def mr(x, y, yon=0, s=1.):
    q = yer(x, y, yon); torus(.62, .27, (0, 0, .86), mat('#FFFFFF', .3), (pi / 2, 0, 0), q); torus(.42, .035, (0, -.24, .86), mat('#5AD1FF', .3, emit=2.5), (pi / 2, 0, 0), q); kb((1.3, .62, .34), (0, 0, 0), '#E4EAEC', .06, parent=q); kb((.5, 1.9, .12), (0, -.75, .56), '#C3CCD0', .04, parent=q); kb((.46, 1.1, .16), (0, -.7, .68), SO[0], .07, parent=q); kt(.14, (0, -.03, .82), '#D79A6B', parent=q); kb((.3, .9, .56), (0, -1.05, 0), '#E4EAEC', .04, parent=q)
def ameliyat(x, y):
    q = yer(x, y); kc(1.05, .01, (0, 0, 0), _karis(o.c, '#FFFFFF', .7), seg=40, parent=q); kb((.6, 1.5, .1), (0, 0, .5), '#C3CCD0', .03, parent=q); kc(.09, .5, (0, 0, 0), '#7E8B90', parent=q); kb((.58, 1.4, .16), (0, -.05, .6), '#2F8F8B', .06, parent=q); kt(.14, (0, .56, .78), '#F1C39A', parent=q)
    kc(.03, .9, (.9, .5, 1.1), '#C3CCD0', seg=10, parent=q); kb((.9, .05, .05), (.45, .28, 1.95), '#C3CCD0', .01, (0, 0, .5), q); kc(.34, .1, (0, 0, 1.75), '#F4F6F6', seg=30, parent=q); [kc(.07, .02, (.17 * math.cos(i * 1.257), .17 * math.sin(i * 1.257), 1.74), mat('#FFF7D8', .3, emit=4), seg=14, parent=q) for i in range(5)]; kc(.03, 1.12, (.9, .5, 0), '#C3CCD0', seg=10, parent=q)
def sag0():
    oda('saglik-u0', karo('#EEF6F3', '#DCEBE7', '#B9D2CB', .6), '#F4FAF8', 'MÜŞAHEDE ODALARI', 7.2, 7.0, kolon='#0D7A70', kol=2.45, pencere=False)
    for i in range(2): hastaodasi(1.25 + 2.3 * i, 6.95, 0, 2.2, SO[i], 1 + i); hastaodasi(7.15, 1.45 + 2.3 * i, 'x', 2.2, SO[2 + i], 4 - i)
    hat([(.6, 2.5), (4.4, 2.5)], [.3, .74], [(.3, .85, .6, 'TAHLİL', 'cam'), (.74, .8, .6, 'SONUÇ')], (.08, .52, .95), (), k=(4,), z=.4, en=.6); isciler((1.2, 4.5, 2, 4), (3.5, 4.5, 2, 4), (4.75, 1.45, 3, 4), (4.75, 3.7, 3, 4)); q = tezgah(1.3, .95, w=1.5, d=.55, ust='#F4FAF8'); [kc(.05, .14 + .05 * (i % 2), (-.55 + i * .16, 0, .62), mat(['#E5484D', '#17A398', '#F2B632', '#8E6BBF'][i % 4], .15), seg=12, parent=q) for i in range(7)]; saksi(3.1, .6); saksi(.4, 3.7, .9); saksi(5.55, 5.7, 1.2); o.load = (4.1, 2.5); isle_oda()
def sag1():
    oda('saglik-u1', karo('#EEF6F3', '#DCEBE7', '#B9D2CB', .7), '#F4FAF8', 'YATAKLI SERVİS', 9.9, 9.7, kolon='#0D7A70', kol=2.4, pencere=False)
    for i in range(3): hastaodasi(1.25 + 2.35 * i, 9.65, 0, 2.25, SO[i], 101 + i); hastaodasi(9.85, 1.3 + 2.35 * i, 'x', 2.25, SO[(i + 2) % 5], 106 - i)
    hat([(.7, 4.9), (6.4, 4.9)], [.24, .54, .82], [(.24, .95, .62, 'KAN', 'cam'), (.54, .95, .62, 'TAHLİL', 'cam'), (.82, .8, .62, 'SONUÇ')], (.07, .4, .68, .96), (), k=(4,), z=.42, en=.62); mr(1.5, 3.2); mr(3.9, 3.2) if 0 else None; ameliyat(4.6, 2.1); isciler((1.2, 7.1, 2, 4), (3.6, 7.1, 2, 4), (5.95, 7.1, 2, 4), (7.35, 1.3, 3, 4), (7.35, 3.6, 3, 4), (5.35, 2.1, 1, 4), (3.85, 2.1, 3, 4), (2.6, 1.7, 1, 4)); saksi(.45, 6.5, 1.1); saksi(6.4, .6, 1.2); saksi(2.9, .6, 1.); o.load = (6.1, 4.9); isle_oda()
def sag2():
    oda('saglik-u2', karo('#EEF6F3', '#DEECE8', '#B9D2CB', .9), '#F4FAF8', 'HASTANE KATI', 13.2, 13.0, 3.4, kolon='#0D7A70', kol=2.6, pencere=False)
    for i in range(4): hastaodasi(1.4 + 2.55 * i, 12.95, 0, 2.45, SO[i], 401 + i); hastaodasi(13.15, 1.4 + 2.55 * i, 'x', 2.45, SO[(i + 2) % 5], 408 - i)
    for Y, e in ((8.3, ('KAN', 'TAHLİL', 'SONUÇ')), (6.1, ('RÖNTGEN', 'İNCELEME', 'RAPOR'))): hat([(.7, Y), (9.4, Y)], [.2, .52, .82], [(.2, 1.25, .66, e[0], 'cam'), (.52, 1.25, .66, e[1], 'cam'), (.82, 1.05, .66, e[2])], (.06, .37, .67, .96), (), k=(4,), z=.42, en=.66)
    mr(1.6, 4.1); mr(4.1, 4.1); ameliyat(7.4, 2.6); isciler(*[(1.4 + 2.55 * i, 10.35, 2, 4) for i in range(4)], *[(10.5, 1.4 + 2.55 * i, 3, 4) for i in range(3)], (8.2, 2.6, 1, 4), (6.6, 2.6, 3, 4), (7.4, 3.75, 0, 4), (2.8, 2.2, 1, 4)); q = tezgah(2.2, .9, w=2.6, d=.6, ust='#F4FAF8'); [kc(.05, .14 + .05 * (i % 2), (-1.1 + i * .18, 0, .62), mat(['#E5484D', '#17A398', '#F2B632', '#8E6BBF'][i % 4], .15), seg=12, parent=q) for i in range(12)]; saksi(.5, 5.1, 1.3); saksi(4.8, .8, 1.3); saksi(9.7, .7, 1.4); saksi(.5, 9.6, 1.2); o.load = (9.1, 8.3); isle_oda()

KISA = dict(saglik='sag', otomotiv='oto', lojistik='loj', gida='gida', turizm='tur', restoran='rest', tekstil='teks', mobilya='mob', elektronik='elk', kozmetik='koz', tarim='tar', yapi='yap', yazilim='yaz')
ODA = {f'{s}-u{t}': globals()[f'{k}{t}'] for s, k in KISA.items() for t in range(3)}

if __name__ == '__main__':
    import time
    ns = [a for a in sys.argv[1:]] or list(ODA)
    if os.environ.get('HIZLI'):
        _i = isle_oda
        def isle_oda(**k): _i(ornek=14)
    for a in ns:
        t = time.time()
        try: ODA[a](); print('  ', a, round(time.time() - t), 'sn', flush=True)
        except Exception: import traceback; print('HATA', a, traceback.format_exc()[-600:], flush=True)
