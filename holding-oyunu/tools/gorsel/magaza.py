"""48 iç mağaza odası → assets/ic/<sektör>-m<0..3>.webp + src/ui/sim/rooms-magaza.json
bin/python tools/gorsel/magaza.py [--hizli | --ag] ad [ad ...]   (ad: otomotiv-m0, 'gida' ya da 'hepsi'; --ag: işlemeden yalnız koordinatları yeniler)"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ic_kit import *
import ic_kit as K
from arac import otomobil, kamyon, tir, moto, ucak
o = K.o
ODA = {}
def oda(f): ODA[f.__name__] = f; return f

# ================= OTOMOTİV: oto galeri =================
def sergi(x, y, a, renk, tip='sedan', z=0, on=True, yan=False, levha=True):
    e = otomobil(renk, tip); e.location = (x, y, z); e.rotation_euler = (0, 0, a); c, s = math.cos(a), math.sin(a)
    if z < .3:
        if on: bak(x + 1.45 * c, y + 1.45 * s, {(0, -1): 2, (-1, 0): 3}.get((round(c), round(s)), 2))
        if yan: bak(x - .88 if abs(s) > .5 else x, y if abs(s) > .5 else y - .88, 3 if abs(s) > .5 else 2)
    if levha:
        q = empty((x + 1.12 * c + .42 * s, y + 1.12 * s - .42 * c, z), (0, 0, a + pi / 2)); kc(.05, .012, (0, 0, 0), '#22303E', parent=q); kc(.009, .24, (0, 0, 0), '#C8D0D3', seg=6, parent=q); kb((.2, .015, .13), (0, 0, .22), SIGN, .004, (-.25, 0, 0), q); kb((.14, .006, .03), (0, -.012, .27), DARK, 0, (-.25, 0, 0), q)
    return e
def doner(x, y, renk, tip, a=-pi / 2 - .5, r=1.35, s=1.):
    kc(r, .14, (x, y, 0), DARK, seg=48); kc(r - .06, .02, (x, y, .14), M('#E9EDEE', .12, .2), seg=48); K.torus(r - .02, .022, (x, y, .125), M(SIGN, .4, 0, 2.5)); sergi(x, y, a, renk, tip, .16, levha=False); K.torus(r - .22, .008, (x, y, .16), M(o.c, .4))
    bak(x - .1, y - r - .35, 2); bak(x - r - .35, y - .1, 3)
def gorusme(x, y, rot=0, c=None):
    """Satış masası: görevli arkada, müşteri önde"""
    Y = masa(x, y, 1.25, .6, .44, '#F6F0E4', '#3A4548', rot); e = Y.e; kb((1.1, .03, .32), (0, .1, .1), c or o.c, .006, parent=e)
    kb((.03, .03, .08), (.3, .05, .44), '#22303E', .004, parent=e); kb((.36, .025, .22), (.3, .06, .5), '#22303E', .01, parent=e); kb((.32, .01, .18), (.3, .076, .52), M('#7FD6F5', .3, 0, .9), .002, parent=e); kb((.2, .14, .012), (-.2, -.06, .44), '#FFFFFF', .002, parent=e); kc(.025, .07, (.02, -.1, .44), o.c, seg=10, parent=e)
    q = otomobil('#D0402F', 'spor', parent=e); q.scale = (.13,) * 3; q.location = (-.42, .05, .44); q.rotation_euler = (0, 0, -.6)
    p = Y.p(-.36, -.52); sandalye(*p, Y.r + pi, c or o.c, '#3A4548'); nokta(Y, .22, -.68, 'kasa'); o.staff.append((*Y.p(-.1, 1.0), Y.yon(0))); return Y
def lastikyigin(x, y, n=4): [torus(.19, .075, (x, y, .075 + i * .145), M('#22282B', .9)) for i in range(n)]
def teslim(x, y0=.35, y1=2.7, en=1.35):
    kb((en, y1 - y0, .008), (x, (y0 + y1) / 2, 0), duz('#D9DEDD', .3), 0)
    for s in (-1, 1): kb((.07, y1 - y0, .012), (x + s * en / 2, (y0 + y1) / 2, 0), SIGN, 0)
    text('TESLİM', .3, (x, y0 + .45, .014), mat('#9AA5A5', .6), rot=(0, 0, 0), ext=.002); prism(((-.14, 0), (.14, 0), (0, .2)), .004, (x, y0 + 1.15, .01), mat('#9AA5A5', .6), 0, rot=(pi / 2, 0, 0))
def cikis(x, y0, sag=False):
    ys = -o.k - (1.75 if not sag else .8); o.drives.append(([(x, y0), (x, ys), (-9, ys) if not sag else (24, ys)], 'araba'))
def arabafon(yer, a, z, w, h, zem, renk):
    def ciz(e, w, h):
        kb((w, .062, h * .3), (0, -.028, 0), '#3C474C', 0, parent=e); kt(h * .28, (w * .28, -.03, h * .72), M('#FFD25A', .5, 0, .8), (1, .15, 1), e)
        s = h * .95 / 1.0; q = empty((0, -.07, h * .2), scale=s, parent=e)
        for pts, c, y in ((((-.62, .06), (-.66, .2), (-.36, .25), (-.2, .4), (.16, .4), (.34, .25), (.6, .2), (.64, .06)), renk, 0), (((-.27, .25), (-.16, .36), (.13, .36), (.25, .25)), '#DDF2F7', -.012)): prism(pts, .02, (0, y, 0), mat(c, .5), 0, parent=q)
        for x in (-.36, .36): kc(.1, .03, (x, .0, .07), '#1C2224', seg=20, rot=(pi / 2, 0, 0), parent=q); kc(.05, .034, (x, .0, .07), '#D5DCDE', seg=14, rot=(pi / 2, 0, 0), parent=q)
    return pano(yer, a, z, w, h, zem, ciz=ciz)

@oda
def otomotiv_m0():
    yeni('otomotiv-m0', 6.4, 5.4, 2.6, 1.0, True); o.acik = [(.75, 2.45)]
    kabuk(tugla('#C9CCC6', '#C1C5BF', '#A5AAA4', 1.6, 1.6, .02, .45, kay=0, benek=.14), '#F3E9D8', '#EDE1CC', lamb=('#C9584A', .7), kapi=4.6, kapien=1.1, tabela='OTO GALERİ', tabela_yer='y', tabx=3.0)
    teslim(1.6); cikis(1.6, 1.5)
    sergi(1.25, 3.95, -pi / 2, '#2F6FB7', 'hatch', yan=False); sergi(3.1, 3.95, -pi / 2, '#D0402F', 'sedan')
    gorusme(5.45, 2.9, 'x'); raf(5.0, o.d, 0, 1.5, 1.5, ['lastik', 'jant', 'koli'], 3, .42, '#7D8A8D', noktalar=False); bak(4.95, 4.5, 2)
    pano('x', 4.4, 1.25, 1.1, .8, '#2F6690', yazi='KREDİ|İMKÂNI', boy=.22); pano('x', 2.6, 1.25, .8, .95, '#FFFFFF', DARK, yazi='2. EL|SIFIR', boy=.2, renk='#D0402F'); arabafon('y', 1.6, 1.2, 1.5, .85, '#8CCBE0', '#F2B632')
    lastikyigin(5.95, .75, 3); saksi(.35, 5.05, 1, 2); saksi(5.95, 1.5, .9); K.sarkit('y', 3.2, uz=.8); K.sarkit('x', 1.6, uz=.7)
@oda
def otomotiv_m1():
    yeni('otomotiv-m1', 8.4, 6.8, 2.8, 1.0, True); o.acik = [(.8, 2.6)]
    kabuk(karo('#E4E3DE', '#D9D8D2', '#B5B4AD', .8, .16), '#F6F1E6', '#EFE7D8', lamb=('#3A4A52', .55), bant=o.c, kapi=5.6, kapien=1.3, tabela='GÜVEN OTOMOTİV', tabx=4.2)
    teslim(1.7); cikis(1.7, 1.6)
    for x, c, t in ((1.2, '#F2B632', 'hatch'), (3.0, '#D0402F', 'sedan'), (4.8, '#E9EDEE', 'suv')): sergi(x, 5.35, -pi / 2, c, t, yan=x == 1.2)
    sergi(4.1, 2.0, -pi / 2, '#2F6FB7', 'spor', yan=True)
    gorusme(7.35, 4.9, 'x'); gorusme(7.35, 2.7, 'x', '#3A4A52'); raf(7.1, o.d, 0, 1.9, 1.7, ['lastik', 'jant', 'koli', 'boya'], 3, .42, '#7D8A8D', noktalar=False)
    pencere('y', 1.3, 1.5, 1.15, 1.0); arabafon('y', 3.7, 1.2, 1.6, .95, '#8CCBE0', '#D0402F'); K.ekran('x', 4.9, 1.25, 1.3, .85, '#7A1F16', 'FIRSATLAR'); pano('x', 2.7, 1.25, 1.1, .9, '#FFC42E', yazi='TAKAS|OLUR', boy=.26, renk='#24403E'); K.kanepe(7.95, .95, -pi / 2, 1.1, '#3A4A52', yast='#D0402F')
    saksi(8.0, 1.85, 1.1, 1); saksi(.35, 6.4, 1.1, 2); saksi(5.75, 6.45, 1, 0); [K.sarkit('y', x, uz=.9, c='#D0402F') for x in (2.4, 5.2)]
@oda
def otomotiv_m2():
    yeni('otomotiv-m2', 10.8, 8.6, 3.2, 1.0, True); o.acik = [(.8, 2.7)]
    kabuk(karo('#ECEBE7', '#E3E2DD', '#BDBCB5', 1.1, .08), '#F7F4EC', '#F1EBDF', bant=o.c, kapi=7.2, kapien=1.6, tabela='ANADOLU MOTORS', tabx=5.4, kap='#22303E')
    teslim(1.75, .35, 3.0); cikis(1.75, 1.9); K.camduvar('y', .3, 5.4, .2, 2.75)
    for x, c, t in ((1.2, '#E9EDEE', 'suv'), (3.1, '#D0402F', 'sedan'), (5.0, '#F2B632', 'hatch'), (6.9, '#2F6FB7', 'suv')): sergi(x, 7.2, -pi / 2, c, t)
    doner(4.6, 3.5, '#E23B2B', 'spor'); hali(9.2, 6.5, 2.4, 3.0, '#7A2B22', '#8E3A30')
    gorusme(9.7, 6.9, 'x'); gorusme(9.7, 4.9, 'x'); sergi(8.55, 2.2, -pi / 2, '#3E8E7E', 'sedan', on=True)
    raf(9.1, o.d, 0, 2.8, 2.0, ['lastik', 'jant', 'alet', 'boya'], 4, .42, '#39474A', bas=o.c, basyazi='AKSESUAR', led=True, noktalar=False); bak(8.3, 7.7, 2)
    K.ekran('x', 6.6, 1.4, 1.9, 1.05, '#1D3A5F', 'YENİ SEZON'); arabafon('x', 4.3, 1.4, 1.7, 1.0, '#F4C9A0', '#2F6FB7'); pano('x', 2.2, 1.35, 1.3, 1.1, '#D0402F', yazi='TEST|SÜRÜŞÜ', boy=.28); K.kanepe(10.35, 1.6, -pi / 2, 1.5, '#22303E', yast='#D0402F')
    saksi(10.4, .55, 1.2, 1); saksi(.4, 5.7, 1.3, 2); saksi(7.95, 8.2, 1.1); saksi(10.4, 2.9, 1.1, 0); [K.sarkit('x', y, uz=1.0, c='#22303E') for y in (2.6, 4.6, 6.6)]; K.kolon(5.75, 8.35)
@oda
def otomotiv_m3():
    yeni('otomotiv-m3', 12.8, 10.6, 4.6, 1.1, True); o.acik = [(.9, 2.9)]; G = '#22303E'
    kabuk(mermer('#F0EDE6', '#E4DFD4', '#C9B27C', 1.3), '#F7F4EC', '#EFE8DB', kapi=8.4, kapien=2.0, tabela='ANKA OTOMOTİV', tabx=6.4, kap=G, supurge=GOLD)
    teslim(1.9, .35, 3.2); cikis(1.9, 2.0); K.camduvar('y', .2, 12.5, 2.75, 4.35); K.camduvar('y', .2, 7.4, .2, 2.2); K.camduvar('x', .4, 5.2, .3, 4.2); K.galeri(2.45, 1.15)
    for x, c, t in ((2.2, '#D0402F', 'sedan'), (5.4, '#F2B632', 'hatch'), (8.6, '#E9EDEE', 'suv')): sergi(x, 10.02, 0, c, t, z=2.6, levha=False)
    for x, c, t in ((1.3, '#E9EDEE', 'suv'), (3.4, '#2F6FB7', 'sedan'), (5.5, '#3E8E7E', 'hatch'), (7.6, '#D0402F', 'suv')): sergi(x, 8.4, -pi / 2, c, t)
    doner(4.7, 4.0, '#E23B2B', 'spor', r=1.5); sergi(8.0, 3.3, -pi / 2, '#22303E', 'sedan', yan=True); sergi(10.0, 3.3, -pi / 2, '#F2B632', 'spor')
    hali(10.3, 7.6, 2.6, 2.7, '#7A2B22', '#8E3A30'); gorusme(9.9, 8.3, 0); gorusme(10.3, 6.4, 0); K.kanepe(12.3, 1.4, -pi / 2, 1.7, '#7A2B22', yast=GOLD); K.yuvarlak(11.5, 1.4, .3, .28, '#F6F0E4', GOLD)
    K.avize(10.6, 9.0, 3.6, 1.1); [saksi(x, y, 1.4, t) for x, y, t in ((.45, 6.7, 1), (12.35, 2.9, 2), (12.35, .45, 1), (8.9, 9.7, 0), (.45, 9.9, 2))]; K.ip(3.0, 2.2, 6.3, 2.2)
    K.ekran('x', 6.4, 2.6, 1.9, 1.2, '#1D3A5F', 'ELEKTRİKLİ', seri=True); [bak(x, y, d) for x, y, d in ((12.0, 5.7, 3), (12.0, 4.0, 3), (5.4, 2.0, 2), (6.6, 6.2, 2), (9.2, 3.2, 3))]

# ================= LOJİSTİK: garaj + sevkiyat gişesi =================
def garajkapi(yer, a, w=1.6, h=2.0, acik=True, no='1'):
    Y = Yer(a, o.d, 0) if yer == 'y' else Yer(o.w, a, 'x'); e = Y.e; kb((w + .24, .07, h + .16), (0, -.03, 0), SIGN, .015, parent=e)
    if acik:
        kb((w, .075, h), (0, -.034, 0), '#1A2428', 0, parent=e); [kb((w, .1, .09), (0, -.05, h - .1 - i * .1), '#C3CCD0', .012, parent=e) for i in range(4)]; kb((w * .8, .08, .03), (0, -.036, h * .55), M('#FFE7A8', .4, 0, 2), 0, parent=e)
    else: [kb((w, .1, h / 12 - .015), (0, -.05, i * h / 12), '#C3CCD0' if i != 6 else o.c, .012, parent=e) for i in range(12)]
    kb((.44, .05, .34), (0, -.08, h + .1), DARK, .02, parent=e); text(no, .26, (0, -.115, h + .27), mat('#FFD25A', .5, emit=1), ext=.004, parent=e)
def serit_(x, y0, y1, w=1.5, yazi='ÇIKIŞ'):
    for s in (-1, 1): kb((.08, y1 - y0, .01), (x + s * w / 2, (y0 + y1) / 2, 0), SIGN, 0)
    n = int((y1 - y0) / .9)
    for i in range(n):
        for s in (-1, 1): kb((.42, .1, .009), (x + s * .15, y0 + .6 + i * .9, 0), '#F4F1E6', 0, (0, 0, s * .65))
def arac(f, x, y, a=-pi / 2, z=0, s=1., **k): e = f(**k); e.location = (x, y, z); e.rotation_euler = (0, 0, a); e.scale = (s,) * 3; return e
def paletkoli(x, y, s=1., n=3, seed=0, z=0):
    e = empty((x, y, z), scale=s); [kb((.8, .1, .03), (0, -.3 + i * .15, .07), '#C99C67', .005, parent=e) for i in range(5)]; [kb((.08, .7, .07), (a, 0, 0), '#A87B4A', .005, parent=e) for a in (-.35, 0, .35)]
    r = random.Random(seed + x * 5 + y); q = 0
    for k in range(n):
        for a in (-.2, .2):
            for b in (-.17, .17):
                if k == n - 1 and r.random() < .35: continue
                c = r.choice(K.PAL['koli']); kb((.37, .32, .26), (a, b, .1 + k * .265), c, .01, parent=e); kb((.06, .324, .263), (a, b, .1 + k * .265), r.choice(['#E8D3A4', o.c]), 0, parent=e)
def depo(x, y, rot, w, h=2.1, kat=3, der=.62, noktalar=False):
    """Mavi-turuncu ağır raf"""
    Y = Yer(x, y, rot); e = Y.e; n = max(1, round(w / 1.4))
    for i in range(n + 1):
        for b in (.04, der - .04): kb((.06, .06, h), (-w / 2 + i * w / n, -b, 0), '#2F5F9E', .008, parent=e)
    for k in range(kat):
        z = .12 + k * h / kat
        for b in (.03, der - .03): kb((w, .04, .08), (0, -b, z - .08), '#F07A2B', .008, parent=e)
        kb((w, der, .02), (0, -der / 2, z), '#B9935F', 0, parent=e)
        for i in range(n): K.dolgu('koli', e, -w / 2 + i * w / n + .08, -w / 2 + (i + 1) * w / n - .06, -der / 2, z + .02, h / kat - .12, der - .1)
    if noktalar: [nokta(Y, -w / 2 + (i + .5) * w / n, -der - .4) for i in range(n)]
def terazi(x, y): kb((.6, .5, .1), (x, y, 0), '#C3CCD0', .02); kc(.02, .6, (x, y + .2, .1), '#39474A', seg=8); kb((.22, .05, .14), (x, y + .18, .66), DARK, .01); kb((.17, .01, .08), (x, y + .152, .69), M('#7BE0B2', .3, 0, 1.2), 0); kb((.36, .32, .26), (x, y - .03, .1), '#C99C67', .01)
def bant(x0, x1, y, n=5, z=.42):
    L = x1 - x0; kb((L, .52, .1), ((x0 + x1) / 2, y, z - .1), '#39474A', .02); kb((L - .04, .42, .012), ((x0 + x1) / 2, y, z), '#1E2729', 0); [kb((L, .03, .05), ((x0 + x1) / 2, y + s * .25, z - .01), SIGN, .008) for s in (-1, 1)]
    [kb((.06, .4, z - .1), (x0 + .2 + i * (L - .4) / max(1, int(L / 1.2)), y, 0), '#7D8A8D', .01) for i in range(int(L / 1.2) + 1)]; r = random.Random(x0)
    for i in range(n): c = r.choice(K.PAL['koli']); w = r.uniform(.24, .36); kb((w, .3, w * .75), (x0 + (i + .5) * L / n, y, z + .012), c, .01); kb((.05, .304, w * .75 + .003), (x0 + (i + .5) * L / n, y, z + .012), o.c, 0)
def harita(yer, a, z, w, h):
    def ciz(e, w, h):
        r = random.Random(3)
        for x, y, b in ((-.3, .62, .12), (-.22, .36, .1), (.02, .66, .13), (.12, .5, .1), (.3, .62, .14), (.36, .34, .07), (.08, .36, .09)): kt(b * w, (x * w, -.03, y * h), '#8CC4A0', (1.2, .1, .8), e)
        P = [(-.3, .62), (.05, .66), (.32, .6), (.1, .38), (-.2, .36), (.36, .34)]
        for x, y in P: kt(.028, (x * w, -.07, y * h), M('#FF5A3C', .4, 0, 1), parent=e)
        for (a, b), (c, d_) in zip(P, P[1:]): L = math.hypot((c - a) * w, (d_ - b) * h); kb((L, .008, .014), ((a + c) / 2 * w, -.066, (b + d_) / 2 * h), M('#FFC42E', .4, 0, .8), 0, (0, -math.atan2((d_ - b) * h, (c - a) * w), 0), e)
    return pano(yer, a, z, w, h, '#2F6690', DARK, ciz=ciz)
BETON = lambda: tugla('#BFC2BC', '#B7BAB4', '#9EA29C', 2.2, 2.2, .02, .6, kay=0, benek=.16)
@oda
def lojistik_m0():
    yeni('lojistik-m0', 6.8, 5.6, 2.7, 1.0, True); o.acik = [(.35, 1.85), (2.0, 3.2)]
    kabuk(BETON(), '#EFE3CC', '#E9DAC0', lamb=('#C24A1E', .6), kapi=5.0, kapien=1.1, tabela='MOTO KURYE', tabx=3.4, taban='#6B625A')
    garajkapi('y', 1.1, 1.35, 1.75, no='1'); serit_(1.1, .3, 5.0, 1.4); arac(kamyon, 2.85, 4.2, s=.78, renk='#C24A1E', yazi='NAKLİYE'); arac(moto, 2.6, 1.9, -pi / 2 - .25, renk='#FFB81C'); bak(2.35, .95, 2); bak(3.55, 2.4, 2)
    depo(5.1, o.d, 0, 2.2, 1.9, 3, .55); bak(5.1, 4.5, 2); K.kasa(5.6, 2.9, 'x', 1.5, yazi='GİŞE'); harita('x', 3.2, 1.35, 1.4, .85); paletkoli(6.2, .75, .85, 2)
    o.drives += [([(1.1, 3.6), (1.1, -o.k - 1.75), (-10, -o.k - 1.75)], 'moto'), ([(1.1, 3.6), (1.1, -o.k - .85), (20, -o.k - .85)], 'kamyon')]; K.sarkit('x', 1.3, uz=.7); saksi(6.45, 1.5, .8, 2)
@oda
def lojistik_m1():
    yeni('lojistik-m1', 9.4, 7.0, 3.0, 1.0, True); o.acik = [(.35, 2.05), (2.35, 5.4)]
    kabuk(BETON(), '#EFE6D6', '#E8DCC8', lamb=('#39474D', .6), bant=o.c, kapi=7.4, kapien=1.3, tabela='HIZLI NAKLİYAT', tabx=4.7, taban='#6B625A')
    garajkapi('y', 1.2, 1.6, 2.1, no='1'); serit_(1.2, .3, 6.3, 1.6); arac(kamyon, 3.1, 5.1, renk='#C24A1E', yazi='KARGO'); arac(kamyon, 4.75, 5.1, renk='#2F6690', yazi='KARGO'); arac(moto, 3.0, 2.0, renk='#FFB81C'); arac(moto, 4.1, 2.0, renk='#FFB81C'); bak(3.0, 1.0, 2); bak(4.1, 1.0, 2); bak(4.75, 3.1, 2); bak(5.55, 2.0, 1)
    depo(7.6, o.d, 0, 3.2, 2.2, 3); bak(6.9, 5.8, 2); bak(8.2, 5.8, 2); K.kasa(8.2, 4.4, 'x', 1.7, yazi='SEVKİYAT'); terazi(8.8, 2.7); paletkoli(8.75, 1.6, .9, 3); paletkoli(5.95, .85, .9, 2, 3); harita('x', 4.6, 1.45, 2.0, 1.1); pano('x', 2.0, 1.45, 1.0, .9, SIGN, yazi='7/24|TESLİMAT', boy=.2, renk=DARK)
    o.drives += [([(1.2, 4.6), (1.2, -o.k - .85), (24, -o.k - .85)], 'kamyon'), ([(1.2, 5), (1.2, -o.k - 1.75), (-12, -o.k - 1.75)], 'moto')]; [K.sarkit('x', y, uz=.9) for y in (3.3, 5.7)]
@oda
def lojistik_m2():
    yeni('lojistik-m2', 12.4, 9.2, 3.4, 1.0, True); o.acik = [(.35, 2.3), (2.6, 7.2)]
    kabuk(BETON(), '#F1EBDE', '#EAE1D0', lamb=('#39474D', .7), bant=o.c, kapi=9.4, kapien=1.6, tabela='ANADOLU LOJİSTİK', tabx=6.2, taban='#6B625A')
    garajkapi('y', 1.35, 1.9, 2.5, no='1'); serit_(1.35, .3, 8.4, 1.8); [garajkapi('y', x, 1.5, 2.5, False, str(i + 2)) for i, x in enumerate((3.4, 5.2, 7.0))]
    arac(tir, 3.4, 6.4, renk='#C24A1E'); arac(tir, 5.1, 6.4, renk='#2F6690', serit='#C24A1E'); arac(tir, 6.8, 6.4, renk='#3E8E7E'); arac(kamyon, 4.0, 1.95, renk='#FFB81C'); bak(6.8, 3.4, 2); bak(5.0, 2.1, 1); bak(5.9, 3.0, 2); [bak(x, y, d) for x, y, d in ((7.2, 2.6, 2), (8.6, 5.0, 2), (11.6, 8.1, 3), (10.9, 2.0, 3), (8.4, 2.3, 2))]
    depo(10.2, o.d, 0, 4.0, 2.4, 3); [bak(x, 8.0, 2) for x in (9.2, 10.4)]; K.kasa(11.1, 6.4, 'x', 1.7, yazi='SEVKİYAT'); K.kasa(11.1, 4.2, 'x', 1.7, yazi='KARGO'); bant(7.9, 9.2, 5.9, 3); terazi(11.7, 2.9); [paletkoli(x, y, 1., n, i) for i, (x, y, n) in enumerate(((11.6, 1.7, 3), (11.6, .7, 2), (7.7, .8, 2)))]
    f = forklift(load='#C99C67', k=0); f.location = (8.4, 3.4, 0); f.rotation_euler = (0, 0, -.6); f.scale = (1.35,) * 3
    harita('x', 6.6, 1.6, 2.6, 1.3); K.ekran('x', 3.9, 1.6, 1.8, 1.1, '#17303B', 'FİLO TAKİP')
    # '-y' görünüşü aynasız: kasadaki yazı ters çıkmasın diye kamyonlar +x yönüne döner
    o.drives += [([(1.35, 6), (1.35, -o.k - .85), (30, -o.k - .85)], 'kamyon')]; [K.sarkit('x', y, uz=1., r=.22) for y in (5.2, 7.8)]
@oda
def lojistik_m3():
    yeni('lojistik-m3', 15.4, 11.2, 4.6, 1.2, True); o.acik = [(.5, 8.3)]; o.ortam = .78
    kabuk(tugla('#C9CCC8', '#C1C5C1', '#A5AAA6', 2.6, 2.6, .02, .3, kay=0, benek=.12), '#EEF0EC', '#E6E9E4', bant=o.c, kapi=11.4, kapien=2.2, tabela='ANKA HAVA KARGO', tabx=7.7, taban='#5C6468', kap='#22303E')
    # hangar kapısı ve park etmiş kargo uçağı
    K.camduvar('y', .3, 8.3, .2, 4.1); [kb((.16, .3, 4.5), (x, o.d - .15, 0), '#C24A1E', .03) for x in (.15, 8.45)]
    arac(ucak, 4.4, 6.7, s=.9, renk='#C24A1E'); [kb((.09, 6.4, .01), (4.4, 3.4, 0), SIGN, 0)]; [kb((.5, .1, .01), (4.4 + s * 3.4, .5 + i * .7, 0), SIGN, 0, (0, 0, s * .7)) for i in range(8) for s in (-1, 1)]
    paletkoli(7.2, 3.6, 1.05, 3, 1); paletkoli(1.0, 2.4, 1.05, 2, 2); bak(6.0, 2.4, 2); bak(4.4, 1.9, 2); bak(2.6, 2.6, 2); bak(7.2, 2.7, 2)
    depo(10.9, o.d, 0, 4.2, 3.2, 4, .7); garajkapi('y', 14.2, 1.7, 2.4, True, '4'); [bak(x, 9.9, 2) for x in (9.9, 11.2, 12.4)]; serit_(14.2, 7.9, 10.8, 1.7, '')
    for i, yz in enumerate(('YURT İÇİ', 'YURT DIŞI', 'HAVA KARGO')): K.kasa(13.7, 6.9 - i * 2.05, 'x', 1.75, yazi=yz)
    bant(9.3, 12.0, 7.6, 5); terazi(14.7, 1.2); paletkoli(13.4, .9, 1., 3, 7); f = forklift(load='#C99C67', k=0); f.location = (9.4, 4.4, 0); f.rotation_euler = (0, 0, -2.6); f.scale = (1.4,) * 3; arac(moto, 9.6, 2.0, -pi / 2 - .4, renk='#FFB81C'); bak(9.4, 1.1, 2); bak(10.7, 6.7, 2); bak(9.9, 6.7, 2); bak(8.8, 3.3, 2); bak(12.5, 1.3, 3)
    harita('x', 6.9, 2.1, 3.2, 1.7); K.ekran('x', 3.6, 2.1, 2.4, 1.5, '#17303B', 'UÇUŞLAR', .28); [saksi(x, y, 1.3, 1) for x, y in ((14.9, 2.2), (9.0, 10.7))]; [K.sarkit('x', y, uz=1.1, r=.26, z=3.9) for y in (5.2, 8.6)]
    ys = -o.k - 1.4; o.drives += [([(-20, ys), (28, ys)], 'ucak'), ([(6.2, 2.0), (6.2, ys + .5), (28, ys + .5)], 'kamyon')]

# ================= GIDA: fırın → market =================
def tasfirin(x, y, rot=0, s=1.):
    Y = Yer(x, y, rot); e = Y.e; e.scale = (s,) * 3; t = tuglad(('X', 'Z')) if rot == 0 else tuglad(('Y', 'Z')); kb((1.7, 1.0, 1.75), (0, -.5, 0), t, .03, parent=e); kb((1.8, 1.08, .1), (0, -.52, 1.75), '#6B4A35', .02, parent=e); kb((1.1, .5, .6), (0, -.3, 1.85), t, .02, parent=e)
    kb((1.76, .16, .08), (0, -1.06, .72), '#8B7D6B', .02, parent=e); kc(.42, .06, (0, -.97, .82), '#3A2418', seg=30, rot=(pi / 2, 0, 0), parent=e); kb((.84, .06, .36), (0, -1.0, .8), '#20120C', 0, parent=e); kc(.33, .07, (0, -.98, .84), M('#FF8A2B', .5, 0, 3), seg=30, rot=(pi / 2, 0, 0), parent=e); kb((.66, .05, .1), (0, -1.03, .8), M('#FFC04A', .5, 0, 3), .02, parent=e)
    [kb((.18, .05, .12), (.5 * math.cos(a), -1.02, .84 + .5 * math.sin(a) - .06), '#D9B99A', .01, (0, -a + pi / 2, 0), e) for a in [i * pi / 8 for i in range(9)]]; [kc(.045, .55, (-.55 + i * .13, -.98, .12 + (i % 2) * .1), '#A8743F', seg=10, parent=e) for i in range(8)] ; return Y
def vitrin(x, y, rot, w, tur=('pasta', 'ekmek'), h=.62, der=.55, memur=False, noktalar=True):
    """Camlı tezgâh vitrini"""
    Y = Yer(x, y, rot); e = Y.e; kb((w, der, .2), (0, 0, 0), o.c, .02, parent=e); kb((w - .06, der - .06, .02), (0, 0, .2), '#FFFFFF', 0, parent=e); kb((w + .04, der + .02, .04), (0, 0, h), '#F6F0E4', .012, parent=e); kb((w - .06, .04, h - .22), (0, der / 2 - .03, .2), '#F3E4CC', 0, parent=e); kb((w - .08, .02, .015), (0, -der / 2 + .06, h - .02), M('#FFF0C4', .4, 0, 5), 0, parent=e)
    kb((w - .08, der * .6, .015), (0, .08, .4), mat('#CFECF2', .05, alpha=.5), 0, parent=e); kb((w - .02, .012, h - .22), (0, -der / 2 + .01, .21), mat('#DDF4F8', .03, alpha=.16), 0, parent=e); [kb((.03, .03, h - .2), (s * (w / 2 - .015), -der / 2 + .015, .2), GOLD, .004, parent=e) for s in (-1, 1)]
    for k, (z, yy) in enumerate(((.22, -.05), (.415, .1))):
        t = tur[k % len(tur)]; x_ = -w / 2 + .14
        while x_ < w / 2 - .1:
            if t == 'pasta':
                v = R.random(); c = R.choice(['#F4A6C6', '#7A4326', '#FFF1D6', '#E5432D', '#F7D070'])
                if v < .5: kc(.09, .075, (x_, yy, z), c, seg=20, parent=e); kc(.091, .02, (x_, yy, z + .03), '#FFF8EC', seg=20, parent=e); [kt(.018, (x_ + .06 * math.cos(q), yy + .06 * math.sin(q), z + .085), '#D8283A', parent=e, sub=1) for q in (0, 1.57, 3.14, 4.7)]
                else: [(kc(.035, .045, (x_ - .04 + (i % 2) * .08, yy - .05 + (i // 2) * .1, z), '#B96A22', r2=.045, seg=12, parent=e), kt(.04, (x_ - .04 + (i % 2) * .08, yy - .05 + (i // 2) * .1, z + .055), c, (1, 1, .7), e)) for i in range(4)]
                x_ += .23
            elif t == 'et': kb((.2, .26, .02), (x_, yy, z), '#FFFFFF', .004, parent=e); [kb((.16, .05, .035), (x_, yy - .08 + i * .075, z + .02), ['#C8443C', '#D9695C', '#F0B8A0'][i % 3], .012, parent=e) for i in range(3)]; x_ += .24
            elif t == 'peynir': kc(.09, .08, (x_, yy, z), R.choice(['#F7D038', '#FFF1D6', '#E8B84A']), seg=20, parent=e); x_ += .22
            elif t == 'balik': kb((.22, .26, .03), (x_, yy, z), '#E4F2F8', .01, parent=e); [kt(.09, (x_, yy - .07 + i * .07, z + .045), M('#8FA8B8', .2, .4), (1, .3, .3), e) for i in range(3)]; x_ += .25
            else: K.dolgu(t, e, x_ - .08, x_ + .25, yy, z, .17, .2); x_ += .32
    if memur: o.staff.append((*Y.p(0, der / 2 + .68), Y.yon(0)))
    if noktalar: n = max(1, round(w / 1.3)); [nokta(Y, -w / 2 + (i + .5) * w / n, -der / 2 - .36) for i in range(n)]
    return Y
def sogutucu(x, y, rot, w, h=1.9, der=.45, yazi='SOĞUK İÇECEK', c='#3E8FB0', tur=('sise', 'paket', 'sise', 'kavanoz'), noktalar=True):
    Y = Yer(x, y, rot); e = Y.e; kb((w, der, h), (0, -der / 2, 0), '#E9EDEE', .025, parent=e); kb((w - .1, .02, h - .5), (0, -der - .0, .16), M('#DFF5FB', .3, 0, .9), 0, parent=e); kb((w, .05, .26), (0, -der - .01, h - .29), c, .012, parent=e); text(yazi, .17, (0, -der - .045, h - .16), mat('#FFFFFF', .5, emit=.8), ext=.004, parent=e)
    n = max(1, round(w / .7))
    for k in range(4): z = .2 + k * (h - .56) / 4; kb((w - .1, .14, .015), (0, -der - .05, z - .015), '#C8D0D3', 0, parent=e); K.dolgu(tur[k % len(tur)], e, -w / 2 + .08, w / 2 - .08, -der - .06, z, (h - .6) / 4, .1)
    for i in range(n + 1): kb((.045, .16, h - .46), (-w / 2 + .03 + i * (w - .06) / n, -der - .07, .14), '#39474A', .008, parent=e)
    kb((w - .06, .008, h - .5), (0, -der - .15, .16), mat('#DDF4F8', .02, alpha=.13), 0, parent=e); [kb((.02, .03, .4), (-w / 2 + .12 + i * (w - .06) / n, -der - .17, .6), '#C8D0D3', .005, parent=e) for i in range(n)]
    if noktalar: m = max(1, round(w / 1.3)); [nokta(Y, -w / 2 + (i + .5) * w / m, -der - .55) for i in range(m)]
    return Y
def tezgah(x, y, rot, w, sebze=None, der=.8, ust=True, n=None, noktalar=True, tente=False):
    """Eğimli manav tezgâhı: kasalar içinde meyve sebze"""
    Y = Yer(x, y, rot); e = Y.e; W_ = '#B98250'; kb((w, der - .1, .26), (0, 0, 0), '#8A5A34', .02, parent=e); [kb((.05, .02, .22), (-w / 2 + .1 + i * .2, -der / 2 + .04, .02), W_, .004, parent=e) for i in range(int(w / .2))]
    n = n or max(2, round(w / .52)); T = sebze or ['domates', 'portakal', 'elma', 'limon', 'biber', 'patlican', 'muz', 'havuc', 'marul', 'uzum']; b0 = R.randint(0, 9)
    for k in range(2):
        for i in range(n):
            w1 = w / n - .03; cx = -w / 2 + (i + .5) * w / n; q = empty((cx, -.2 + k * .38, .26 + k * .16), (.32, 0, 0), e); kb((w1, .36, .05), (0, 0, 0), W_, .006, parent=q); [kb((w1, .02, .13), (0, s * .175, 0), W_, .005, parent=q) for s in (-1, 1)]; [kb((.02, .36, .13), (s * (w1 / 2 - .01), 0, 0), W_, .005, parent=q) for s in (-1, 1)]
            t = T[(b0 + i * 3 + k * 5 + (i // 3)) % len(T)]; g = {'domates': ('#E5432D', .055, 1), 'portakal': ('#F2932B', .058, 1), 'elma': ('#C22F2F', .056, 1), 'elma2': ('#8BC34A', .056, 1), 'limon': ('#F7D038', .046, 1), 'biber': ('#4E9B3A', .045, 2), 'patlican': ('#4B2A5E', .05, 2), 'muz': ('#F7D038', .04, 3), 'havuc': ('#F0832B', .035, 3), 'marul': ('#8BC95A', .085, 4), 'uzum': ('#7A3B8E', .032, 1), 'patates': ('#C9A06A', .052, 1), 'karpuz': ('#3E8A3A', .12, 5), 'kavun': ('#F0C94A', .1, 5)}[t]; c, r_, f = g; st = r_ * (1.85 if f != 3 else 2.2)
            nx = max(1, int((w1 - .05) / (st if f in (1, 4, 5) else st * 1.5))); ny = max(1, int(.32 / st))
            for a in range(nx):
                for b in range(ny):
                    p = ((a - (nx - 1) / 2) * (w1 - .06) / nx, (b - (ny - 1) / 2) * .32 / ny, .07 + r_ * .7 + R.random() * .02)
                    if f in (1, 5): kt(r_, p, c, parent=q)
                    elif f == 2: kt(r_, p, c, (1.6, .8, .8), q)
                    elif f == 3: kt(r_, p, c, (2.3, .8, .8), q)
                    else: kt(r_, p, c, (1, 1, .7), q); kt(r_ * .6, (p[0], p[1], p[2] + .03), '#B9E07A', (1, 1, .8), q)
            kb((.13, .01, .08), (cx, -.2 + k * .38 - .19, .33 + k * .16), SIGN, .003, (.2, 0, 0), e)
    if tente:
        for i in range(int(w / .22)): kb((w / int(w / .22), .62, .03), (-w / 2 + (i + .5) * w / int(w / .22), .1, 1.75), o.c if i % 2 else '#FFFFFF', .006, (.4, 0, 0), e)
        [kc(.025, 1.8, (s * (w / 2 - .04), .36, 0), '#8A5A34', seg=8, parent=e) for s in (-1, 1)]
    if noktalar: m = max(1, round(w / 1.25)); [nokta(Y, -w / 2 + (i + .5) * w / m, -der / 2 - .36) for i in range(m)]
    return Y
@oda
def gida_m0():
    yeni('gida-m0', 5.6, 4.8, 2.7, 1.1)
    kabuk(dama('#E9DCC3', '#C98B52', .5, .4), '#FBEFD9', '#F6E6CB', lamb=('#C97B3A', .8), kapi=1.6, tabela='FIRIN')
    tasfirin(1.35, o.d - .02); raf(3.5, o.d, 0, 1.9, 1.7, 'ekmek', 4, .38, basyazi='TAZE', bas=o.c, noktalar=False); vitrin(3.3, 3.0, 0, 1.7, ('pasta', 'ekmek')); K.kasa(4.7, 1.9, 'x', 1.2, '#8A5A34', yazi='KASA')
    personel(3.3, 3.95); bak(1.35, 3.0, 2); bak(4.6, 3.7, 2); bak(1.0, 2.0, 1); pencere('x', 3.9, .9, 1.2, .9, per='#E08A2E'); pano('x', 2.0, 1.3, .8, .85, '#3A2A20', '#B98250', yazi='SİMİT|POĞAÇA|ÇAY', boy=.17, renk='#FFE7B0'); [kt(.13, (.32 + (i % 2) * .25, 1.9 + (i // 2) * .28, .14), '#E8D3A4', (1, .8, 1.1)) for i in range(4)]; saksi(5.25, .4, .9, 3); K.sarkit('y', 2.6, uz=.7); K.sarkit('y', 4.4, uz=.7)
@oda
def gida_m1():
    yeni('gida-m1', 7.6, 6.2, 2.8, 1.1)
    kabuk(karo('#F0E6D3', '#E6D8BF', '#CDB894', .6, .25), '#FBF1DE', '#F6E8D0', lamb=('#C97B3A', .7), bant=o.c, kapi=2.2, kapien=1.3, tabela='EKMEK & MARKET')
    tasfirin(1.3, o.d - .02); raf(3.6, o.d, 0, 2.6, 1.9, 'ekmek', 4, .4, basyazi='FIRIN', bas=o.c, noktalar=False); vitrin(2.7, 4.3, 0, 2.6, ('pasta', 'ekmek'), memur=True); sogutucu(6.3, o.d, 0, 2.2)
    raf(o.w, 4.1, 'x', 1.9, 1.7, ['paket', 'kavanoz', 'karma', 'sise'], 4, .36, basyazi='BAKKALİYE', bas='#3E8E7E'); ada(2.5, 2.2, 0, 2.2, ['paket', 'kavanoz']); K.kasa(5.9, 2.0, 'x', 1.5, yazi='KASA'); K.sepet(3.5, .6, 4); pencere('x', 1.5, 1.3, 1.1, 1.0, per='#E08A2E'); saksi(7.2, .4, 1, 3); saksi(.35, 3.4, 1.1, 2); [K.sarkit('y', x, uz=.8) for x in (2.5, 4.8)]
@oda
def gida_m2():
    yeni('gida-m2', 9.8, 8.2, 3.1, 1.2)
    kabuk(karo('#F3EEE4', '#EAE3D4', '#CFC3AC', .7, .12), '#FBF4E6', '#F7ECDA', bant=o.c, kapi=2.6, kapien=1.7, tabela='BEREKET MARKET', supurge='#8A5A34')
    tasfirin(1.2, o.d - .02); raf(3.2, o.d, 0, 2.2, 2.0, 'ekmek', 4, .4, basyazi='FIRIN', bas=o.c, noktalar=False, led=True); vitrin(2.4, 6.3, 0, 2.6, ('pasta', 'ekmek'), memur=True); sogutucu(5.9, o.d, 0, 2.8, 2.0, yazi='SÜT & İÇECEK'); sogutucu(8.5, o.d, 0, 2.0, 2.0, yazi='DONUK', c='#3568DC')
    raf(o.w, 5.7, 'x', 2.9, 1.9, ['paket', 'kavanoz', 'karma', 'sise'], 4, .4, basyazi='BAKKALİYE', bas='#3E8E7E'); [ada(4.9, y, 0, 3.2, t) for y, t in ((4.6, ['paket', 'kavanoz']), (2.7, ['sise', 'paket']))]; tezgah(1.35, 4.2, 0, 1.9); K.kasa(8.0, 3.2, 'x', 1.5, yazi='KASA 1'); K.kasa(8.0, 1.2, 'x', 1.5, yazi='KASA 2')
    K.sepet(4.3, .6, 5); K.guvenlik(2.6); pencere('x', 3.1, 1.6, 1.2, 1.2); pencere('x', 1.1, 1.4, 1.2, 1.2); saksi(9.4, 2.2, 1.1, 1); saksi(.4, 2.6, 1.1, 0); [K.sarkit('y', x, uz=.9) for x in (2.0, 4.0)]
@oda
def gida_m3():
    yeni('gida-m3', 12.2, 10.2, 4.5, 1.3); G = '#5A3520'
    kabuk(mermer('#F4EEE2', '#EADFCB', '#D2B988', 1.1), '#FBF4E6', '#F7ECDA', kapi=3.2, kapien=2.2, tabela='BEREKET GURME', kap=G, supurge=GOLD, tabx=6)
    K.galeri(2.45, 1.15); K.camduvar('y', .2, 12.0, 2.75, 4.25); K.camduvar('x', .4, 3.6, .3, 4.1)
    for x in (1.6, 4.6, 7.6): e = K.masa(x, 9.6, .7, .5, .42, '#D9A066', z=2.6); [K.sandalye(x + s * .55, 9.6, s * -pi / 2, o.c, z=2.6) for s in (-1, 1)]
    [saksi(x, 9.75, 1, 1, 2.6) for x in (3.1, 6.1, 9.2)]
    tasfirin(1.25, o.d - .02); raf(3.5, o.d, 0, 2.4, 1.9, 'ekmek', 4, .4, noktalar=False, led=True); vitrin(2.6, 8.2, 0, 3.2, ('pasta', 'ekmek'), memur=True); sogutucu(6.4, o.d, 0, 3.0, 1.95, yazi='SÜT & İÇECEK'); sogutucu(9.4, o.d, 0, 2.6, 1.95, yazi='DENİZ ÜRÜNLERİ', c='#3568DC'); vitrin(8.6, 7.9, 0, 2.4, ('balik', 'et'))
    [ada(x, y, 0, 2.2, t) for x, y, t in ((4.9, 6.1, ['paket', 'kavanoz']), (8.5, 5.9, ['sise', 'paket']), (4.9, 4.0, ['kavanoz', 'sise']))]; tezgah(1.7, 6.0, 0, 2.6); tezgah(1.7, 4.0, 0, 2.6, ['karpuz', 'marul', 'kavun', 'muz', 'elma2'])
    [K.kasa(10.4, y, 'x', 1.4, yazi=f'KASA {i + 1}') for i, y in enumerate((4.7, 2.95, 1.2))]; duvarmeyve(5.9); vitrin(6.6, 2.1, 0, 2.2, ('pasta', 'peynir'))
    K.avize(9.3, 9.0, 3.7, .9); K.sepet(5.0, .6, 5); K.guvenlik(3.2); [saksi(x, y, 1.35, t) for x, y, t in ((11.75, .5, 1), (.45, 2.3, 1), (11.75, 4.3, 2), (8.0, .6, 3))]

def duvarmeyve(a):
    def ciz(e, w, h): [kt(r_, (x, -.05, z), c, (1, .3, 1), e) for x, z, r_, c in ((-.55, .55, .28, '#E5432D'), (0, .5, .3, '#F2932B'), (.55, .6, .27, '#8BC34A'), (.28, .95, .2, '#F7D038'), (-.28, .98, .2, '#7A3B8E'))]; [kt(.09, (x, -.09, z), '#3E8A44', (1.6, .3, .6), e) for x, z in ((-.5, .86), (.06, .83), (.6, .9))]
    pano('x', a, 2.35, 2.1, 1.4, '#FFF3DC', GOLD, ciz=ciz)
# ================= TURİZM: resepsiyon / lobi =================
def anahtarlik(yer, a, z=.95, w=1.6, h=.95, r=4, k=7):
    Y = Yer(a, o.d, 0, z) if yer == 'y' else Yer(o.w, a, 'x', z); e = Y.e; kb((w, .12, h), (0, -.06, 0), '#7A4F2E', .015, parent=e)
    for i in range(k):
        for j in range(r):
            x = -w / 2 + (i + .5) * w / k; zz = (j + .5) * h / r; kb((w / k - .04, .02, h / r - .05), (x, -.115, zz - h / r / 2 + .025), '#4A2E1A', .003, parent=e)
            if (i * 3 + j * 5) % 4: kc(.014, .08, (x, -.135, zz - .07), GOLD, seg=6, parent=e); kb((.035, .012, .05), (x, -.135, zz - .09), o.c, .003, parent=e)
def valiz(x, y, c='#C23B2E', s=1., a=0, z=0): e = empty((x, y, z), (0, 0, a), scale=s); kb((.28, .16, .4), (0, 0, .03), c, .035, parent=e); [kb((.02, .166, .36), (d, 0, .05), DARK, .004, parent=e) for d in (-.07, .07)]; torus(.05, .01, (0, 0, .45), DARK, (pi / 2, 0, 0), e)
def valizaraba(x, y, a=0):
    e = empty((x, y, 0), (0, 0, a)); g = M(GOLD, .22, .9); kb((.9, .5, .05), (0, 0, .12), '#A33232', .015, parent=e); [kc(.05, .05, (p * .38, q * .2, .05), '#22282B', seg=12, rot=(pi / 2, 0, 0), parent=e) for p in (-1, 1) for q in (-1, 1)]
    [kc(.016, .85, (p * .42, q * .22, .15), g, seg=8, parent=e) for p in (-1, 1) for q in (-1, 1)]; [kb((.86, .03, .03), (0, q * .22, 1.0), g, .01, parent=e) for q in (-1, 1)]; [kb((.03, .45, .03), (p * .42, 0, 1.0), g, .01, parent=e) for p in (-1, 1)]
    for i, c in enumerate(('#2F6690', '#F2B632', '#3E8E7E')): kb((.24, .34, .28 + .05 * i), (-.27 + i * .27, 0, .17), c, .03, parent=e)
def resepsiyon(x, y, rot, w, yazi='RESEPSİYON', n=1):
    Y = Yer(x, y, rot); e = Y.e; box((w, .6, .52), (0, 0, 0), mat('#8A5A34', .4), .06, parent=e); [kb((.05, .03, .4), (-w / 2 + .15 + i * .2, -.3, .06), '#A8743F', .008, parent=e) for i in range(int((w - .2) / .2))]; kb((w + .12, .7, .05), (0, 0, .52), '#F6F0E4', .02, parent=e); kb((w - .1, .02, .03), (0, -.33, .03), M('#FFE0A0', .4, 0, 4), 0, parent=e)
    kb((min(w - .3, len(yazi) * .13 + .2), .03, .24), (0, -.33, .17), DARK, .01, parent=e); text(yazi, .18, (0, -.355, .29), mat('#FFD25A', .5, emit=1), ext=.004, parent=e)
    for i in range(n):
        X = -w / 2 + (i + .5) * w / n; kb((.3, .025, .2), (X - .2, .05, .6), '#22303E', .01, parent=e); kb((.26, .01, .16), (X - .2, .065, .62), M('#7FD6F5', .3, 0, .8), 0, parent=e); kc(.05, .02, (X + .22, -.18, .57), GOLD, seg=16, parent=e); kt(.04, (X + .22, -.18, .59), M(GOLD, .2, .9), parent=e); nokta(Y, X + .1, -.72, 'kasa'); o.staff.append((*Y.p(X, 1.0), Y.yon(0)))
    kc(.05, .14, (w / 2 - .18, 0, .57), '#FFFFFF', seg=12, parent=e); [kt(.05, (w / 2 - .18 + .05 * math.cos(i * 1.3), .05 * math.sin(i * 1.3), .75 + (i % 2) * .05), ['#E0568F', '#F4A6C6', '#FFFFFF'][i % 3], parent=e) for i in range(5)]
def odakapi(yer, a, no='101', c='#8A5A34'):
    Y = Yer(a, o.d, 0) if yer == 'y' else Yer(o.w, a, 'x'); e = Y.e; kb((.92, .08, 1.62), (0, -.04, 0), '#5A3520', .015, parent=e); kb((.74, .05, 1.48), (0, -.08, 0), c, .01, parent=e); [kb((.5, .02, .5), (0, -.105, z), '#9A6A40', .02, parent=e) for z in (.16, .84)]; kt(.03, (.29, -.13, .72), M(GOLD, .2, .9), parent=e); kb((.26, .03, .13), (0, -.11, 1.5), DARK, .008, parent=e); text(no, .11, (0, -.13, 1.565), mat('#FFD25A', .5, emit=1), ext=.003, parent=e); nokta(Y, 0, -.5, 'git')
def tablo(yer, a, z=1.2, w=.8, h=.6, tur=0):
    def ciz(e, w, h):
        if tur == 0: kb((w, .062, h * .4), (0, -.028, 0), '#2F86A8', 0, parent=e); kt(h * .16, (w * .2, -.04, h * .68), '#FFF0B0', (1, .3, 1), e); prism(((-w * .4, 0), (0, 0), (-w * .2, h * .35)), .02, (0, -.06, h * .38), mat('#5E8F6E', .8), 0, parent=e)
        elif tur == 1: kb((w, .062, h * .35), (0, -.028, 0), '#F0D9A0', 0, parent=e); [kt(h * .1, (-w * .2 + .06 * math.cos(i), -.05, h * .7 + .05 * math.sin(i)), '#3E8A44', (1.3, .3, .5), e) for i in range(5)]; kb((.03, .02, h * .5), (-w * .2, -.055, h * .2), '#8A5A34', 0, parent=e)
        else: [kt(h * .16, (w * (.25 * math.cos(i * 2.1)), -.045, h * (.5 + .22 * math.sin(i * 2.1))), ['#E0568F', '#F2B632', '#3E8E7E', '#5C6BC0'][i % 4], (1, .25, 1), e) for i in range(4)]
    pano(yer, a, z, w, h, ['#F4C9A0', '#9ED4E6', '#FBF4E6'][tur], GOLD if o.t > 1 else '#8A5A34', ciz=ciz)
def fiskiye(x, y, s=1.):
    e = empty((x, y, 0), scale=s); kc(.95, .22, (0, 0, 0), '#EDE6D8', seg=40, parent=e); kc(.84, .02, (0, 0, .21), M('#5BC0DC', .05, 0, .2), seg=40, parent=e); torus(.9, .05, (0, 0, .23), '#F6F0E4', parent=e); kc(.09, .3, (0, 0, .2), '#EDE6D8', seg=20, parent=e); kc(.3, .06, (0, 0, .48), '#F6F0E4', r2=.42, seg=30, parent=e); kc(.37, .015, (0, 0, .535), M('#5BC0DC', .05, 0, .2), seg=30, parent=e)
    [kt(.035, (.2 * math.cos(i * TAU / 10), .2 * math.sin(i * TAU / 10), .66 - .05 * (i % 2)), M('#D5F2FA', .05, 0, .5), parent=e) for i in range(10)]; kt(.07, (0, 0, .78), M('#D5F2FA', .05, 0, .5), (1, 1, 1.6), e)
def brosur(yer, a):
    Y = Yer(a, o.d, 0) if yer == 'y' else Yer(o.w, a, 'x'); e = Y.e; kb((.7, .2, 1.35), (0, -.1, 0), '#8A5A34', .015, parent=e); [[kb((.13, .02, .2), (-.24 + i * .16, -.21 - .0, .3 + j * .27), R.choice(K.PAL['paket']), .003, (-.15, 0, 0), e) for i in range(4)] for j in range(4)]; kb((.7, .03, .17), (0, -.21, 1.33), o.c, .01, parent=e); text('TURLAR', .13, (0, -.23, 1.415), mat('#FFFFFF', .5, emit=.6), ext=.003, parent=e); nokta(Y, 0, -.6)
def oturma(x, y, c, yast, n=2, hal=None):
    """Lobi oturma grubu; kanepeler sağ-üstte, konuk önde"""
    hali(x, y, 2.4, 2.0, hal or o.c); K.kanepe(x + .15, y + .62, 0, 1.4, c, yast=yast); K.kanepe(x + .85, y - .3, -pi / 2, .8, c, yast=yast); K.yuvarlak(x + .1, y - .22, .27, .26, '#F6F0E4', GOLD); kc(.04, .08, (x + .1, y - .22, .26), o.c, seg=10); bak(x + .1, y - .85, 0, 'otur'); bak(x - .7, y - .1, 1, 'otur')
@oda
def turizm_m0():
    yeni('turizm-m0', 5.8, 5.0, 2.7, 1.1)
    kabuk(ahsap('#B9824C', '#A87340'), '#F3E2C2', '#EED9B4', lamb=('#0F7C86', .8), cizgi='#EBD5AC', kapi=1.7, tabela='PANSİYON')
    anahtarlik('y', 1.7); resepsiyon(1.9, 3.35, 0, 2.0); odakapi('y', 4.4, '101'); odakapi('x', 3.6, '102'); tablo('x', 2.25, 1.2, .9, .65, 0); hali(3.9, 1.6, 2.2, 1.7, '#0F7C86'); K.kanepe(5.15, 1.6, -pi / 2, 1.3, '#C97B3A', yast='#F3E9D8'); K.yuvarlak(4.35, 1.75, .24, .25, '#D9A066'); bak(4.2, 1.1, 1, 'otur'); bak(3.7, 1.8, 1, 'otur')
    bak(5.1, 2.7, 3); bak(.6, 2.3, 2); valiz(.45, 1.9 + 1.2, '#C23B2E'); bak(3.2, 4.0, 2); saksi(5.4, .5, 1, 1); saksi(3.4, 4.65, 1, 0); K.aplik('y', 3.55); K.aplik('x', 4.5)
@oda
def turizm_m1():
    yeni('turizm-m1', 7.8, 6.4, 2.9, 1.1)
    kabuk(balik(), '#F6E8CF', '#F0DEBE', lamb=('#0F7C86', .8), cizgi='#EEDCB8', kapi=2.4, kapien=1.3, tabela='BUTİK OTEL')
    anahtarlik('y', 1.6, w=1.7); K.ekran('y', 3.3, 1.2, 1.2, .75, '#0F5A62', 'HOŞ GELDİNİZ', .13, False); resepsiyon(2.4, 4.7, 0, 2.8, n=2); K.asansor('y', 5.6); odakapi('y', 7.0, '101'); odakapi('x', 5.2, '102'); brosur('x', 3.9); oturma(5.5, 2.0, '#C97B3A', '#F3E9D8'); valizaraba(.75, 3.3, pi / 2); bak(1.2, 2.2, 2); tablo('x', 2.4, 1.3, 1.2, .8, 0); tablo('x', 1.0, 1.35, .7, .7, 2); bak(3.2, 2.9, 2); bak(6.9, 3.0, 3); bak(4.4, 5.2, 2); bak(.8, 1.2, 2)
    saksi(7.4, .5, 1.2, 1); saksi(4.45, 6.05, 1.1, 0); saksi(.35, .6, 1.1, 2); K.aplik('x', 6.1); [K.sarkit('y', x, uz=.8, c=GOLD) for x in (1.6, 3.2)]
@oda
def turizm_m2():
    yeni('turizm-m2', 10.0, 8.4, 3.3, 1.2)
    kabuk(mermer('#F1E9DB', '#E6DAC5', '#CBB286', 1.0), '#F8EEDC', '#F3E5CC', lamb=('#0F6E78', .9), kapi=3.2, kapien=1.8, tabela='GRAND OTEL', kap='#4A2E1A', supurge=GOLD)
    kb((4.4, .05, 2.4), (2.6, o.d - .02, .1), '#7A4F2E', .01); [kb((.06, .07, 2.4), (.5 + i * .35, o.d - .04, .1), '#9A6A40', .01) for i in range(13)]; anahtarlik('y', 1.5, 1.0, 1.7); K.ekran('y', 3.6, 1.2, 1.5, .85, '#0F5A62', 'HOŞ GELDİNİZ', .16, False); resepsiyon(2.7, 6.4, 0, 3.9, n=3)
    K.asansor('y', 6.2); K.asansor('y', 7.8); odakapi('y', 9.3, 'SPA'); brosur('x', 7.1); K.kolon(5.2, 8.1); oturma(8.4, 4.6, '#0F7C86', '#F1C453', hal='#A33232'); oturma(8.4, 1.8, '#C97B3A', '#F3E9D8'); fiskiye(5.2, 3.6, .85); bak(5.2, 2.3, 2); bak(4.0, 3.6, 3); valizaraba(.8, 4.4, pi / 2); valiz(1.6, 4.9, '#F2B632'); tablo('x', 5.0, 1.4, 1.5, 1.0, 0); tablo('x', 2.4, 1.4, 1.5, 1.0, 1); bak(1.2, 2.9, 2); bak(1.6, 1.6, 2); bak(9.1, 6.2, 3); bak(6.6, 4.4, 1); bak(4.7, 7.2, 2); bak(7.0, 7.1, 2)
    [saksi(x, y, 1.3, t) for x, y, t in ((9.6, 6.1, 1), (9.6, .45, 1), (.45, 2.3, 2), (7.0, 8.0, 0), (6.6, .6, 3))]; K.avize(8.7, 7.2, 2.6, .75); [K.aplik('x', y, 1.9) for y in (3.7, 6.2)]
@oda
def turizm_m3():
    yeni('turizm-m3', 12.6, 10.6, 4.8, 1.4); G = '#3A2418'
    kabuk(mermer('#F4EDDF', '#E8DBC2', '#CDAE6C', 1.2), '#FAF1E0', '#F6E9D0', kapi=4.0, kapien=2.4, tabela='ANKA PALACE', kap=G, supurge=GOLD, bant=None, lamb=('#0B5F68', .9))
    K.galeri(2.6, 1.15); K.camduvar('y', .2, 12.4, 2.9, 4.6); K.camduvar('x', .4, 4.4, 1.05, 4.4)
    [K.kanepe(x, 9.95, 0, 1.2, '#0F7C86', z=2.72, yast='#F1C453') for x in (1.4, 4.6, 7.8)]; [saksi(x, 10.1, 1.1, 1, 2.72) for x in (3.0, 6.2, 9.6)]
    kb((5.0, .06, 2.0), (2.9, o.d - .03, .05), '#6B4226', .01); anahtarlik('y', 1.5, .95, 1.8, 1.0); K.ekran('y', 3.9, 1.0, 1.9, .9, '#0F5A62', 'HOŞ GELDİNİZ', .18, False); resepsiyon(3.0, 8.3, 0, 4.6, n=3); [K.asansor('y', x) for x in (6.5, 8.0, 9.5)]
    fiskiye(5.6, 5.2, 1.2); [bak(x, y, d) for x, y, d in ((5.6, 3.6, 2), (4.0, 5.2, 3), (6.0, 3.4, 2))]; oturma(10.9, 4.9, '#0F7C86', '#F1C453', hal='#A33232'); oturma(10.9, 2.0, '#A33232', '#F1C453', hal='#0F7C86'); oturma(1.9, 2.4, '#C97B3A', '#F3E9D8'); oturma(8.0, 2.4, '#C97B3A', '#F3E9D8')
    valizaraba(.85, 6.2, pi / 2); valizaraba(.85, 5.0, pi / 2); valiz(5.8, 7.9, '#F2B632'); K.avize(9.4, 9.0, 3.8, 1.25); K.ip(4.9, 7.2, 6.4, 7.2); brosur('x', 5.7); tablo('x', 6.4 + 1.9, 3.1, 1.6, 1.1, 0)
    [saksi(x, y, 1.45, t) for x, y, t in ((12.15, .5, 1), (12.15, 3.45, 2), (.5, .5, 1), (.5, 3.9, 0), (10.5, 10.1, 0))]; bak(2.0, 6.6, 2); bak(8.4, 7.2, 2); bak(7.8, 5.4, 1); bak(9.6, 7.0, 2); [bak(x, y, d) for x, y, d in ((10.5, 9.2, 2), (11.9, 3.4, 3), (5.4, 8.9, 2), (3.4, 3.8, 2), (9.4, 5.6, 3), (6.6, 2.0, 2))]

# ================= RESTORAN =================
def tabak(e, x, y, z, k=0): kc(.085, .012, (x, y, z), '#FFFFFF', seg=20, parent=e); [kt(.03, (x + .03 * math.cos(i * 2.1), y + .03 * math.sin(i * 2.1), z + .02), ['#7CB342', '#D8412F', '#E8B84A', '#B96A22'][(i + k) % 4], (1, 1, .7), e) for i in range(3)]
def masa4(x, y, c='#A33232', ort='#FFFFFF', kisi_=4, r=.36, z=0, kare=False):
    e = K.yuvarlak(x, y, r, .42, ort or '#D9A066', z=z) if not kare else K.masa(x, y, r * 2.3, r * 1.8, .42, ort or '#D9A066', z=z).e
    if ort and not kare: kc(r + .015, .1, (0, 0, .33), ort, seg=30, parent=e); kc(r * .6, .012, (0, 0, .42), c, seg=30, parent=e)
    for i in range(3 if kisi_ > 2 else 2): a = [0.9, 2.6, 4.2][i]; tabak(e, r * .6 * math.cos(a), r * .6 * math.sin(a), .425, i)
    kc(.022, .1, (0, 0, .43), '#FFFFFF', seg=8, parent=e); kt(.03, (0, 0, .55), '#E0568F', parent=e); [kc(.02, .07, (r * .5 * math.cos(a), r * .5 * math.sin(a), .43), M('#8E2A2A', .1), seg=8, parent=e) for a in (.2, 3.4)]
    for dx, dy, a in ((r + .16, 0, -pi / 2), (0, r + .16, 0), (-r - .16, 0, pi / 2))[:3 if kisi_ > 2 else 2]: K.sandalye(x + dx, y + dy, a, c, z=z)
    if z < .3: bak(x, y - r - .32, 2, 'otur')
def arma_(a):
    def ciz(e, w, h): kc(.42, .03, (0, -.03, h / 2), '#FFFFFF', seg=40, rot=(pi / 2, 0, 0), parent=e); kc(.3, .02, (0, -.055, h / 2), '#F1E6D2', seg=40, rot=(pi / 2, 0, 0), parent=e); [kb((.05, .03, .62), (s * .58, -.04, h / 2 - .31), M(GOLD, .25, .9), .01, parent=e) for s in (-1, 1)]; [kb((.02, .03, .2), (-.58 + i * .04, -.04, h / 2 + .24), M(GOLD, .25, .9), .004, parent=e) for i in (-1, 0, 1)]; kt(.09, (.58, -.05, h / 2 + .3), M(GOLD, .25, .9), (.8, .3, 1.5), e)
    pano('x', a, 2.0, 1.8, 1.25, '#6E1F1F', GOLD, ciz=ciz)
def loca(x, y, rot, c='#A33232'):
    Y = Yer(x, y, rot); e = Y.e; m = mat(c, .7)
    for s in (-1, 1): box((.42, 1.0, .26), (s * .66, -.55, 0), m, .05, parent=e); box((.14, 1.0, .72), (s * .92, -.55, 0), m, .05, parent=e)
    kb((.7, .95, .05), (0, -.55, .4), '#D9A066', .015, parent=e); kc(.05, .4, (0, -.5, 0), '#3A4548', parent=e); tabak(e, -.18, -.45, .45); tabak(e, .18, -.65, .45, 2); kt(.05, (0, -.3, .5), M('#FFD98A', .4, 0, 2.5), parent=e); nokta(Y, 0, -1.4, 'otur')
def mutfak(x, w, y=None, gecit=True, n=1):
    """Sol duvarda açık mutfak + önünde servis tezgâhı"""
    d = y or o.d; e = empty((x, d, 0)); st = M('#C8D0D3', .25, .8); kb((w, .035, 1.5), (0, -.018, .5), tugla('#FFFFFF', '#F2EEE6', '#CFC8BA', .22, .11, .008, .2, ('X', 'Z')), 0, parent=e); kb((w, .55, .5), (0, -.29, 0), st, .015, parent=e); kb((w + .04, .6, .05), (0, -.3, .5), '#59656B', .01, parent=e)
    i = 0; a = -w / 2 + .5
    while a < w / 2 - .3:
        k = i % 3
        if k == 0:
            kb((.8, .5, .02), (a, -.3, .55), '#22282B', .004, parent=e); [(torus(.07, .012, (a + p * .19, -.3 + q * .12, .575), M('#FF7A2B', .5, 0, 3), parent=e)) for p in (-1, 1) for q in (-1, 1)]; kc(.1, .12, (a - .19, -.2, .58), st, seg=18, parent=e); kc(.11, .03, (a + .19, -.42, .58), '#22282B', seg=18, parent=e); kb((.03, .2, .02), (a + .19, -.6, .6), '#22282B', .004, parent=e)
            kb((.9, .5, .16), (a, -.27, 1.45), st, .02, parent=e); prism(((-.45, 0), (.45, 0), (.2, .4), (-.2, .4)), .4, (a, -.24, 1.61), st, .01, parent=e); kb((.36, .3, max(.2, o.h - 2.0 if o.t < 3 else .3)), (a, -.18, 2.0), st, .01, parent=e) if o.t < 3 else None
        elif k == 1: kb((.7, .16, .02), (a, -.1, 1.15), '#B98250', .004, parent=e); K.dolgu('kavanoz', e, a - .3, a + .3, -.08, 1.17, .2, .1); kb((.4, .3, .03), (a, -.32, .55), '#D9A066', .006, parent=e); [kt(.035, (a - .1 + j * .08, -.32, .6), ['#E5432D', '#7CB342', '#F2B632'][j], parent=e) for j in range(3)]
        else: kb((.7, .02, .02), (a, -.08, 1.3), st, 0, parent=e); [(kc(.055, .05, (a - .25 + j * .17, -.1, 1.08), ['#C8743A', '#59656B'][j % 2], seg=14, rot=(pi / 2, 0, 0), parent=e), kb((.012, .012, .13), (a - .25 + j * .17, -.09, 1.16), st, 0, parent=e)) for j in range(4)]; kc(.09, .16, (a, -.3, .55), '#FFFFFF', seg=16, parent=e)
        a += 1.0; i += 1
    if gecit:
        Y = Yer(x, d - 1.95); g = Y.e; kb((w, .5, .5), (0, 0, 0), '#7A4F2E', .03, parent=g); kb((w + .1, .6, .05), (0, 0, .5), '#F6F0E4', .015, parent=g); [kb((.04, .02, .42), (-w / 2 + .1 + j * .16, -.255, .04), '#A8743F', .005, parent=g) for j in range(int((w - .1) / .16))]; [tabak(g, -w / 2 + .3 + j * .45, -.05, .555, j) for j in range(int(w / .45) - 1)]
        for j in range(n): o.staff.append((x - w / 2 + (j + .5) * w / n, d - 1.02, 0))
def barr(x, y, rot, w):
    Y = Yer(x, y, rot); e = Y.e; box((w, .45, .55), (0, 0, 0), mat('#5A3520', .4), .04, parent=e); kb((w + .1, .56, .05), (0, 0, .55), M('#8A5A34', .15), .02, parent=e); kb((w - .1, .02, .03), (0, -.24, .05), M(GOLD, .2, .9), 0, parent=e); [(kc(.09, .04, (-w / 2 + .3 + i * .5, -.48, .36), '#A33232', seg=18, parent=e), kc(.015, .36, (-w / 2 + .3 + i * .5, -.48, 0), GOLD, seg=8, parent=e), kc(.08, .015, (-w / 2 + .3 + i * .5, -.48, 0), GOLD, seg=16, parent=e)) for i in range(int(w / .5))]; [kc(.022, .09, (-w / 2 + .25 + i * .37, .05, .6), M(['#F2B632', '#8E2A2A', '#7FD3E8'][i % 3], .1), r2=.03, seg=10, parent=e) for i in range(int(w / .4))]; o.staff.append((*Y.p(0, .95), Y.yon(0))); nokta(Y, -w * .2, -1.0, 'bak'); return Y
def menu(yer, a, z=1.15, w=1.0, h=1.1, yazi='GÜNÜN|MENÜSÜ'):
    Y = pano(yer, a, z, w, h, '#27302E', '#8A5A34'); L = yazi.split('|'); [text(s, .17, (0, -.063, h - .18 - i * .19), mat('#FFE7B0', .6, emit=.5), ext=.003, parent=Y.e) for i, s in enumerate(L)]; [kb((w * f, .008, .025), (0, -.062, h - .3 - len(L) * .14 - i * .11), '#D8D3C8', 0, parent=Y.e) for i, f in enumerate((.6, .5, .66, .4)) if h - .3 - len(L) * .14 - i * .11 > .05]
@oda
def restoran_m0():
    yeni('restoran-m0', 6.0, 5.2, 2.7, 1.1)
    kabuk(dama('#EFE6D6', '#A33232', .5, .35), '#F6E3C4', '#F1DAB4', lamb=('#8E2A2A', .8), kapi=1.4, tabela='ESNAF LOKANTASI')
    mutfak(2.0, 3.0); K.kasa(5.1, 4.1, 'x', 1.0, '#8A5A34', yazi='KASA'); masa4(2.75, 1.45); masa4(5.0, 1.4); bak(1.6, 2.55, 2); bak(2.8, 2.7, 2); menu('x', 2.9, 1.1, .9, 1.1); pencere('x', 1.4, 1.1, 1.1, 1.0, per='#A33232'); bak(3.6, 3.0, 2); saksi(5.6, .45, .9, 0); saksi(3.95, 4.85, 1, 2); K.sarkit('y', 4.6, uz=.8, c='#F2B632')
@oda
def restoran_m1():
    yeni('restoran-m1', 8.0, 6.8, 2.9, 1.1)
    kabuk(ahsap('#B27A45', '#A06A38'), lambda k: tuglad(k), '#F3E0C0', lamb=None, kapi=1.8, kapien=1.3, tabela='SOFRA RESTORAN')
    mutfak(2.4, 4.0, n=2); K.kasa(7.0, 5.6, 'x', 1.3, '#7A4F2E', yazi='KASA'); [masa4(x, y) for x, y in ((3.5, 3.3), (5.6, 3.3), (3.5, 1.3), (5.6, 1.3))]; loca(o.w - .02, 3.6, 'x'); loca(o.w - .02, 1.5, 'x'); [bak(x, 4.15, 2) for x in (1.2, 2.4, 4.0)]; menu('y', 5.2, 1.1, 1.0, 1.2); bak(5.2, 5.9, 2); raf(6.6, o.d, 0, 1.4, 1.6, 'sise', 4, .3, '#5A3520', noktalar=False); bak(6.5, 6.0, 2)
    tablo('x', 3.6, 1.3, 1.0, .7, 0); tablo('x', 1.5, 1.3, 1.0, .7, 2); saksi(.4, 2.6, 1.2, 1); saksi(7.6, .3, .9, 0); [K.sarkit('y', x, uz=.9, c='#F2B632') for x in (4.4, 5.8)]
@oda
def restoran_m2():
    yeni('restoran-m2', 10.2, 8.8, 3.2, 1.2)
    kabuk(balik('#A8733F', '#966434'), '#F1E2C6', lambda k: tuglad(k), lamb=None, kapi=2.2, kapien=1.6, tabela='LEZZET KONAĞI', kap='#3A2418')
    mutfak(3.0, 5.2, n=3); tasfirin(7.0, o.d - .02, s=.95); raf(9.1, o.d, 0, 1.8, 2.1, 'sise', 5, .34, '#4A2E1A', led=True, noktalar=False); barr(8.9, 5.9, 'x', 2.4); K.kasa(9.0, 3.4, 'x', 1.3, '#5A3520', yazi='KASA')
    [masa4(x, y) for x, y in ((3.6, 4.9), (5.8, 4.9), (3.6, 2.9), (5.8, 2.9), (4.0, 1.0), (6.2, 1.0))]; masa4(1.2, 4.2); [bak(x, 6.1, 2) for x in (1.6, 3.0, 4.4)]; bak(7.0, 7.1, 2); loca(o.w - .02, 1.5, 'x'); menu('y', 8.0 - 2.1, 1.2, .9, 1.2); [tablo('x', y, 1.5, 1.2, .8, t) for y, t in ((1.5, 0), (3.6, 1))]; K.ekran('x', 6.0, 1.45, 1.8, .9, '#5A1F1A', 'BUGÜN CANLI MÜZİK', .14, False)
    [bak(x, y, 2) for x, y in ((8.6, 7.4), (7.2, 3.9), (2.4, 2.2))]; [saksi(x, y, 1.25, t) for x, y, t in ((.45, 2.4, 1), (9.8, .35, 0), (.45, 5.9, 2))]; [K.sarkit('x', y, uz=1., c='#F2B632') for y in (2.6, 4.6, 7.4)]
@oda
def restoran_m3():
    yeni('restoran-m3', 12.4, 10.6, 4.7, 1.3); G = '#2E1A14'
    kabuk(tugla('#8A5A34', '#7A4D2B', '#4A2E1A', 1.6, .22, .006, .2, kay=.37), '#EFDFC4', '#EBD8B8', lamb=('#6E1F1F', .9), kapi=3.0, kapien=2.2, tabela='SARAY SOFRASI', kap=G, supurge=GOLD)
    K.galeri(2.55, 1.15); K.camduvar('y', .2, 12.2, 2.85, 4.5); K.camduvar('x', .4, 5.4, 1.05, 4.3); [(K.masa(x, 9.95, .7, .5, .42, '#FFFFFF', z=2.67), K.sandalye(x - .55, 9.95, pi / 2, '#A33232', z=2.67), K.sandalye(x + .55, 9.95, -pi / 2, '#A33232', z=2.67)) for x in (1.3, 3.5, 5.7, 7.9)]; [saksi(x, 10.1, .9, 1, 2.67) for x in (2.4, 4.6, 6.8, 9.2)]
    mutfak(3.3, 6.0, n=4); tasfirin(7.6, o.d - .02); raf(9.8, o.d, 0, 2.2, 2.0, 'sise', 5, .36, '#4A2E1A', led=True, noktalar=False); barr(9.3, 7.6, 0, 2.8); [K.kasa(11.0, y, 'x', 1.3, '#5A3520', yazi='KASA') for y in (4.6, 2.95)]
    kb((3.0, 2.4, .1), (5.6, 2.2, 0), '#6E1F1F', .02); [masa4(x, y, ort='#FFF8EC') for x, y in ((1.2, 6.2), (3.4, 6.5), (5.7, 6.5), (3.4, 4.5), (5.7, 4.6), (7.9, 4.6), (1.3, 4.0), (1.3, 1.9), (8.0, 2.5))]
    pi_ = empty((5.9, 2.4, .1), (0, 0, -.5)); box((1.1, .75, .22), (0, 0, .36), mat('#17191B', .08), .05, parent=pi_); [kc(.03, .36, (a, b, 0), '#17191B', seg=8, parent=pi_) for a, b in ((-.4, -.25), (.4, -.25), (0, .3))]; box((.95, .16, .05), (0, -.42, .42), mat('#FFFFFF', .2), .01, parent=pi_); kb((.4, .25, .28), (0, -.85, 0), '#6E1F1F', .03, parent=pi_); kc(.012, .7, (4.8, 1.9, .1), GOLD, seg=6); kt(.04, (4.8, 1.9, .82), '#22282B'); bak(5.4, .55, 2); bak(6.4, .55, 2)
    [bak(x, 7.5, 2) for x in (1.4, 3.0, 4.6)]; bak(7.6, 8.8, 2); [bak(x, y, d) for x, y, d in ((7.6, 1.3, 2), (9.6, 5.6, 2), (9.9, 1.4, 3), (4.6, 3.6, 2), (2.3, 3.2, 2))]; K.avize(10.4, 9.2, 3.7, 1.1); loca(o.w - .02, 1.4, 'x'); [saksi(x, y, 1.4, t) for x, y, t in ((.45, .5, 1), (12.0, .3, 0), (.45, 7.6, 2))]; arma_(7.2)

# ================= TEKSTİL: butik =================
ELB = ['#E0568F', '#38A3A5', '#F2B632', '#5C6BC0', '#E76F51', '#F7F3EA', '#8E6BBF', '#2F4858', '#C23B2E', '#8FB996']
def giysi(e, x, y, z, c, tur=0, a=0):
    q = empty((x, y, z), (0, 0, a), e); m = mat(c, .8)
    if tur == 0: prism(((-.12, -.3), (.12, -.3), (.11, -.06), (.19, -.14), (.22, -.08), (.09, 0), (-.09, 0), (-.22, -.08), (-.19, -.14), (-.11, -.06)), .05, (0, 0, 0), m, 0, parent=q)
    elif tur == 1: prism(((-.19, -.56), (.19, -.56), (.08, -.24), (.1, 0), (-.1, 0), (-.08, -.24)), .06, (0, 0, 0), m, 0, parent=q)
    elif tur == 2: prism(((-.12, -.5), (-.02, -.5), (0, -.15), (.02, -.5), (.12, -.5), (.1, 0), (-.1, 0)), .05, (0, 0, 0), m, 0, parent=q)
    else: prism(((-.15, -.5), (.15, -.5), (.13, -.06), (.2, -.4), (.26, -.38), (.12, 0), (-.12, 0), (-.26, -.38), (-.2, -.4), (-.13, -.06)), .07, (0, 0, 0), m, 0, parent=q)
def aski(x, y, rot=0, w=1.3, h=.86, noktalar=True):
    """Alçak giysi askılığı"""
    Y = Yer(x, y, rot); e = Y.e; g = M(GOLD if o.t > 1 else '#39474A', .3, .8); [(kc(.018, h, (s * w / 2, 0, 0), g, seg=8, parent=e), kb((.05, .42, .03), (s * w / 2, 0, 0), g, .008, parent=e)) for s in (-1, 1)]; kb((w, .03, .03), (0, 0, h - .02), g, .008, parent=e); n = int(w / .085); c = R.choice(ELB); t = R.choice([0, 1, 2, 3])
    for i in range(1, n):
        if i % 4 == 0: c = R.choice(ELB); t = R.choice([0, 1, 1, 3])
        giysi(e, -w / 2 + i * w / n, 0, h - .06, c, t, pi / 2 + .12)
    if noktalar: nokta(Y, 0, -.62)
def duvaraski(x, y, rot, w, h=2.0, ust=True, noktalar=True, bas=None):
    """Duvar askı ünitesi: iki sıra giysi + üst raf"""
    Y = Yer(x, y, rot); e = Y.e; W_ = '#D9B48A' if o.t < 2 else '#5A3A4A'; kb((w, .04, h), (0, -.02, 0), W_, .01, parent=e); kb((w, .42, .1), (0, -.21, 0), W_, .012, parent=e); kb((w + .04, .44, .05), (0, -.22, h), W_, .012, parent=e); n = max(1, round(w / 1.25))
    for i in range(n + 1): kb((.04, .42, h), (-w / 2 + i * w / n, -.21, 0), W_, .01, parent=e)
    for i in range(n):
        x0 = -w / 2 + i * w / n; ww = w / n; k = (i + int(x)) % 3
        for z, t in (((h - .12, R.choice([0, 3])), (h * .5, 2)) if k != 1 else ((h - .12, 1),)):
            kb((ww - .06, .025, .025), (x0 + ww / 2, -.24, z), M(GOLD, .3, .8), .006, parent=e); m = int((ww - .1) / .085); c = R.choice(ELB)
            for j in range(m):
                if j % 4 == 0: c = R.choice(ELB)
                giysi(e, x0 + .1 + j * .085, -.22, z - .02, c, t, pi / 2 + .15)
        if k == 1: [(kb((ww - .05, .38, .025), (x0 + ww / 2, -.2, .12 + q * .32), W_, .006, parent=e), K.dolgu(('ayakkabi', 'kumas', 'canta')[q % 3], e, x0 + .07, x0 + ww - .06, -.22, .145 + q * .32, .28, .28)) for q in range(3)]
        kb((ww - .1, .02, .012), (x0 + ww / 2, -.36, h - .03), M('#FFF3D0', .4, 0, 3), 0, parent=e)
    if bas: kb((w * .5, .05, .26), (0, -.42, h + .04), o.c, .02, parent=e); text(bas, .17, (0, -.46, h + .165), mat('#FFFFFF', .5, emit=.5), ext=.005, parent=e)
    if noktalar: [nokta(Y, -w / 2 + (i + .5) * w / n, -.85) for i in range(n)]
def manken(x, y, c='#E0568F', tur=1, a=0, z=0, pod=True, alt='#2F4858'):
    e = empty((x, y, z), (0, 0, a)); t = '#F3E9DC'; zz = .1 if pod else 0; kc(.27, .1, (0, 0, 0), '#F6F0E4', seg=28, parent=e) if pod else None; kc(.012, .35, (0, 0, zz), GOLD, seg=6, parent=e)
    kc(.05, .1, (0, 0, zz + .86), t, seg=14, parent=e); kt(.1, (0, 0, zz + 1.03), t, (.9, 1, 1.2), e)
    if tur == 1: kc(.24, .42, (0, 0, zz + .2), c, r2=.1, seg=24, parent=e); kc(.1, .26, (0, 0, zz + .62), c, r2=.13, seg=20, parent=e); kc(.115, .04, (0, 0, zz + .6), GOLD, seg=20, parent=e)
    else: [kc(.055, .42, (s * .06, 0, zz + .1), alt, r2=.07, seg=12, parent=e) for s in (-1, 1)]; kc(.13, .4, (0, 0, zz + .48), c, r2=.12, seg=20, parent=e)
    [kc(.03, .34, (s * .16, 0, zz + .52), c if tur != 1 else t, seg=10, rot=(0, -s * .15, 0), parent=e) for s in (-1, 1)]
def katmasa(x, y, w=1.4, d=.75, rot=0, noktalar=True):
    Y = Yer(x, y, rot); e = Y.e; kb((w, d, .05), (0, 0, .4), '#F6F0E4' if o.t > 1 else '#D9A066', .015, parent=e); kb((w - .1, d - .1, .03), (0, 0, .12), '#F6F0E4' if o.t > 1 else '#D9A066', .01, parent=e); [kb((.05, .05, .4), (a * (w / 2 - .04), b * (d / 2 - .04), 0), GOLD if o.t > 1 else '#8A5A34', .01, parent=e) for a in (-1, 1) for b in (-1, 1)]
    for b in (-1, 1): K.dolgu('kumas', e, -w / 2 + .07, w / 2 - .05, b * d / 4, .45, .2, d / 2 - .12)
    K.dolgu('kumas', e, -w / 2 + .1, w / 2 - .08, 0, .15, .2, .4)
    if noktalar: nokta(Y, 0, -d / 2 - .36)
def kabin(yer, a, n=2):
    Y = Yer(a, o.d, 0) if yer == 'y' else Yer(o.w, a, 'x'); e = Y.e; kb((n * .95 + .08, .07, 2.0), (0, -.035, 0), '#F1E2DA', .01, parent=e); kb((n * .95 + .1, .1, .2), (0, -.5, 1.9), o.c, .02, parent=e); text('KABİN', .14, (0, -.56, 2.0), mat('#FFFFFF', .5, emit=.6), ext=.004, parent=e)
    for i in range(n + 1): kb((.05, .52, 2.05), (-n * .475 + i * .95, -.26, 0), '#F6F0E4', .012, parent=e)
    for i in range(n): c = ['#8E2F5E', '#C24178', '#5A3D8A'][i % 3]; [kc(.055, 1.72, (-n * .475 + .1 + i * .95 + j * .095, -.46, .12), c, seg=10, parent=e) for j in range(8)]; nokta(Y, -n * .475 + .475 + i * .95, -.95, 'git')
def ayna(yer, a, w=.6, h=1.6): Y = Yer(a, o.d, 0, .1) if yer == 'y' else Yer(o.w, a, 'x', .1); kb((w + .1, .05, h + .1), (0, -.03, 0), GOLD, .015, parent=Y.e); kb((w, .04, h), (0, -.05, .05), M('#DDF0F4', .03, .4, .25), 0, parent=Y.e)
def dikis(x, y, rot=0):
    Y = K.masa(x, y, 1.0, .5, .42, '#D9A066', rot=rot); e = Y.e; kb((.34, .13, .04), (0, 0, .42), '#22303E', .015, parent=e); kb((.09, .11, .22), (.12, 0, .45), '#22303E', .02, parent=e); kb((.32, .09, .08), (-.02, 0, .63), '#22303E', .02, parent=e); kc(.012, .16, (-.14, 0, .48), '#C8D0D3', seg=6, parent=e); kc(.03, .07, (.05, 0, .71), '#E0568F', seg=10, parent=e); kb((.3, .3, .015), (-.33, -.05, .42), '#38A3A5', .005, (0, 0, .3), e); return Y
@oda
def tekstil_m0():
    yeni('tekstil-m0', 5.6, 4.8, 2.7, 1.1)
    kabuk(ahsap('#D2A26C', '#C2915A'), '#F8E4E4', '#F4DADB', lamb=('#C24178', .75), cizgi='#F2D2D8', kapi=1.7, tabela='TERZİ')
    duvaraski(1.7, o.d - .01, 0, 2.5, 1.8); raf(4.15, o.d, 0, 1.6, 1.6, ['kumas', 'top', 'kumas', 'top'], 4, .4, '#D9B48A', noktalar=False); bak(4.1, 3.9, 2); aski(1.7, 2.35, 0, 1.4); K.kasa(4.9, 2.6, 'x', 1.2, yazi='KASA'); dikis(3.3, 2.7); manken(.5, 1.2, '#C24178'); ayna('x', 3.8); pencere('x', 1.4, 1.0, 1.1, 1.0, per='#C24178'); saksi(5.25, .4, .9, 3); K.sarkit('y', 3.0, uz=.7); hali(3.3, 1.2, 1.5, .8, '#C24178')
@oda
def tekstil_m1():
    yeni('tekstil-m1', 7.6, 6.2, 2.8, 1.1)
    kabuk(balik('#D6AC7C', '#C69A68'), '#FBECEC', '#F6E0E2', lamb=None, bant='#C24178', kapi=2.4, kapien=1.3, tabela='MODA BUTİK', cizgi='#F7DFE2')
    duvaraski(2.0, o.d - .01, 0, 3.6, 1.95, bas='YENİ SEZON'); kabin('y', 5.9, 2); duvaraski(o.w - .01, 3.9, 'x', 1.4, 1.95); aski(1.4, 3.5); aski(3.6, 3.5); katmasa(1.5, 1.7); katmasa(4.4, 1.7, 1.2); K.kasa(6.6, 1.9, 'x', 1.4, yazi='KASA'); [manken(x, y, c, t) for x, y, c, t in ((.45, .5, '#F2B632', 1), (3.6, .5, '#38A3A5', 0), (4.3, .5, '#C23B2E', 1))]; ayna('y', 4.35, .55); ayna('x', 5.3, .6); pano('x', 1.7, 1.3, 1.1, .85, '#C24178', yazi='%50|İNDİRİM', boy=.24); saksi(7.2, .45, 1.1, 1); [K.sarkit('y', x, uz=.8) for x in (1.2, 2.8)]
@oda
def tekstil_m2():
    yeni('tekstil-m2', 9.8, 8.2, 3.2, 1.2)
    kabuk(karo('#F3ECE8', '#EADFDA', '#CDB9B4', .9, .12), '#FCF1F0', '#F8E6E7', bant='#8E2F5E', kapi=3.0, kapien=1.7, tabela='ZARİF MODA', kap='#5A2A44', supurge=GOLD)
    duvaraski(2.3, o.d - .01, 0, 4.2, 2.1, bas='KADIN'); duvaraski(5.9, o.d - .01, 0, 2.6, 2.1, bas='ERKEK'); kabin('y', 8.5, 2); duvaraski(o.w - .01, 5.6, 'x', 2.6, 2.1, bas='ÇOCUK'); [aski(x, y, 0, 1.4) for x, y in ((1.5, 5.4), (3.7, 5.4), (5.9, 5.4))]; [katmasa(x, y, 1.5) for x, y in ((1.5, 3.5), (3.9, 3.5), (6.2, 3.4))]; K.kasa(8.6, 3.2, 'x', 1.4, yazi='KASA 1'); K.kasa(8.6, 1.3, 'x', 1.4, yazi='KASA 2')
    [manken(x, y, c, t) for x, y, c, t in ((.5, .6, '#C24178', 1), (1.3, .6, '#2F4858', 0), (4.6, .6, '#F2B632', 1), (5.4, .6, '#38A3A5', 0), (6.2, .6, '#8E6BBF', 1))]; aski(1.5, 1.9, 0, 1.4); K.ekran('x', 3.0, 1.4, 1.7, 1.0, '#8E2F5E', 'YAZ|'.replace('|', '') + ' KOLEKSİYONU', .15, False); pano('x', 1.1, 1.4, .9, 1.0, '#F2B632', yazi='ÜYE|KART', boy=.24, renk='#5A2A44'); saksi(9.4, .45, 1.2, 1); saksi(7.2, 7.9, 1, 0); K.guvenlik(3.0); [K.sarkit('x', y, uz=.9, c=GOLD) for y in (2.2, 4.2, 7.2)]
@oda
def tekstil_m3():
    yeni('tekstil-m3', 12.2, 10.2, 4.5, 1.3)
    kabuk(mermer('#F6EEEA', '#EBDDD8', '#D0A98C', 1.2), '#FCF1EF', '#F9E7E6', kapi=3.6, kapien=2.2, tabela='ANKA COUTURE', kap='#4A2038', supurge=GOLD)
    K.galeri(2.5, 1.15); K.camduvar('y', .2, 12.0, 2.8, 4.3); K.camduvar('x', .4, 5.0, 2.3, 4.2); [manken(x, 9.6, c, t, z=2.62) for x, c, t in ((1.0, '#F2B632', 1), (2.2, '#C24178', 1), (5.0, '#2F4858', 0), (6.2, '#38A3A5', 1), (9.0, '#C23B2E', 1))]; [K.kanepe(x, 9.7, 0, 1.0, '#C24178', z=2.62, yast=GOLD) for x in (3.6, 7.6)]
    duvaraski(2.4, o.d - .01, 0, 4.4, 1.95, bas=None); duvaraski(6.2, o.d - .01, 0, 2.6, 1.95); kabin('y', 9.0, 3); duvaraski(o.w - .01, 3.9, 'x', 2.5, 2.0, bas='ÇANTA & AYAKKABI')
    [aski(x, y, 0, 1.4) for x, y in ((1.5, 7.3), (3.7, 7.3), (5.9, 7.3))]; [katmasa(x, y, 1.5) for x, y in ((1.5, 5.4), (3.8, 5.4))]; [aski(x, 3.4, 0, 1.4) for x in (1.5, 8.6)]; [K.kasa(x, 6.4, 0, 1.5, yazi=f'KASA {i + 1}') for i, x in enumerate((8.0, 10.2))]
    kb((3.6, 1.5, .16), (6.2, 3.9, 0), '#F6F0E4', .03); kb((3.62, 1.52, .03), (6.2, 3.9, .02), M(GOLD, .4, .3, 1.2), 0); [manken(x, y, c, t, pod=False, z=.16) for x, y, c, t in ((5.0, 3.9, '#C23B2E', 1), (5.8, 4.1, '#22303E', 0), (6.6, 3.8, '#F2B632', 1), (7.4, 4.0, '#5C6BC0', 1))]; bak(5.6, 2.7, 2); bak(6.8, 2.7, 2); oturma(9.6, 1.4, '#C24178', GOLD, hal='#8E2F5E'); K.avize(9.9, 8.9, 3.8, 1.15); [manken(x, .6, c, t) for x, c, t in ((.6, '#38A3A5', 1), (1.5, '#E76F51', 1), (6.0, '#2F4858', 0), (7.0, '#8E6BBF', 1))]
    [saksi(x, y, 1.4, t) for x, y, t in ((11.75, .5, 1), (11.75, 2.2, 2), (.45, 9.0, 0))]; K.guvenlik(3.6); pano('x', 6.2, 2.5, 1.0, 1.4, '#8E2F5E', GOLD, yazi='YENİ|SEZON', boy=.26)

# ================= MOBİLYA =================
def yatak(x, y, rot=0, c='#5C6BC0', govde='#8A5A34', w=1.5, noktalar=True):
    Y = Yer(x, y, rot); e = Y.e; L = 1.75; box((w, L, .2), (0, -L / 2, .04), mat(govde, .6), .04, parent=e); box((w + .1, .1, .8), (0, -.05, 0), mat(govde, .6), .05, parent=e); box((w - .08, L - .12, .16), (0, -L / 2 - .02, .22), mat('#FFFFFF', .9), .06, parent=e); box((w - .02, L * .62, .1), (0, -L * .68, .32), mat(c, .9), .045, parent=e); kb((w - .0, .22, .105), (0, -L * .4, .325), '#F7F3EA', .03, parent=e); [box((w * .4, .32, .13), (s * w * .23, -.3, .38), mat('#FFFFFF', .9), .055, parent=e) for s in (-1, 1)]; [box((w * .3, .1, .22), (s * w * .2, -.5, .4), mat(c, .9), .04, (.4, 0, 0), e) for s in (-1, 1)]
    for s in (-1, 1): kb((.36, .34, .34), (s * (w / 2 + .26), -.22, 0), govde, .02, parent=e); kb((.28, .01, .1), (s * (w / 2 + .26), -.395, .18), '#A8743F', .004, parent=e); kc(.05, .14, (s * (w / 2 + .26), -.2, .34), GOLD, seg=12, parent=e); kc(.13, .16, (s * (w / 2 + .26), -.2, .47), M('#FFE9BE', .5, 0, 1.5), r2=.08, seg=18, parent=e)
    if noktalar: nokta(Y, 0, -L - .4)
def salon(x, y, c, yast, h='#E8D8B8', tvyok=True):
    hali(x, y, 2.5, 2.1, h, '#FBF4E6'); K.kanepe(x, y + .75, 0, 1.6, c, yast=yast); K.kanepe(x + 1.0, y - .2, -pi / 2, .75, yast, yast=c); e = K.masa(x - .05, y - .15, .8, .45, .24, '#D9A066').e; kc(.05, .1, (0, 0, .24), '#FFFFFF', parent=e); kt(.06, (0, 0, .38), '#5FAE55', parent=e); kb((.2, .14, .03), (-.22, 0, .24), '#C23B2E', .004, parent=e); bak(x - .4, y - .95, 2); bak(x + .5, y - .95, 2)
def yemek(x, y, c='#D9A066', s='#3E8E7E', n=3):
    e = K.masa(x, y, 1.6, .75, .42, c, c).e; [K.sandalye(x - .5 + i * .5, y + .58, 0, s) for i in range(n)]; K.sandalye(x + 1.0, y, -pi / 2, s); K.sandalye(x - 1.0, y, pi / 2, s); [tabak(e, -.5 + i * .5, .18, .425, i) for i in range(n)]; kc(.07, .06, (0, -.05, .42), '#FFFFFF', r2=.1, parent=e); [kt(.04, (.05 * math.cos(i * 2.1), -.05 + .05 * math.sin(i * 2.1), .5), ['#E5432D', '#F2B632', '#7CB342'][i], parent=e) for i in range(3)]; bak(x, y - .8, 2)
def dolap(x, y, rot, w, h=1.9, c='#A8743F', noktalar=True):
    Y = Yer(x, y, rot); e = Y.e; kb((w, .5, h), (0, -.25, 0), c, .02, parent=e); n = max(2, round(w / .55)); [(kb((w / n - .03, .02, h - .16), (-w / 2 + (i + .5) * w / n, -.505, .09), ['#C08A54', '#F3E9D8', '#DDF0F4'][0 if i % 3 else (1 if o.t < 2 else 2)], .01, parent=e), kb((.02, .03, .3), (-w / 2 + (i + (.86 if i % 2 == 0 else .14)) * w / n, -.525, h * .45), GOLD, .005, parent=e)) for i in range(n)]
    if noktalar: nokta(Y, 0, -.9)
def mutfakset(x, y, rot, w, c='#3E8E7E', noktalar=True):
    Y = Yer(x, y, rot); e = Y.e; kb((w, .5, .46), (0, -.25, 0), c, .012, parent=e); kb((w + .02, .54, .045), (0, -.27, .46), '#F6F0E4', .01, parent=e); kb((w, .02, .5), (0, -.01, .5), '#FFFFFF', 0, parent=e); n = round(w / .5)
    for i in range(n): kb((w / n - .03, .015, .38), (-w / 2 + (i + .5) * w / n, -.505, .05), c, .008, parent=e); kb((.16, .02, .02), (-w / 2 + (i + .5) * w / n, -.52, .36), GOLD, .003, parent=e); (kb((w / n - .02, .3, .55), (-w / 2 + (i + .5) * w / n, -.15, 1.1), c if i % 3 else '#F6F0E4', .012, parent=e) if i != n // 2 else kb((.4, .32, .7), (-w / 2 + (i + .5) * w / n, -.16, 1.0), M('#C8D0D3', .25, .7), .01, parent=e))
    kb((.42, .36, .015), (-w / 2 + (n // 2 + .5) * w / n, -.26, .505), '#22282B', 0, parent=e); [torus(.06, .008, (-w / 2 + (n // 2 + .5) * w / n + a, -.26, .525), '#59656B', parent=e) for a in (-.1, .1)]; kb((.34, .26, .012), (w / 2 - .4, -.26, .506), '#B9C2C6', 0, parent=e); kc(.014, .2, (w / 2 - .4, -.1, .5), '#C8D0D3', seg=8, parent=e)
    if noktalar: m = max(1, round(w / 1.4)); [nokta(Y, -w / 2 + (i + .5) * w / m, -.9) for i in range(m)]
def lambader(x, y, c='#F2B632'): kc(.13, .025, (x, y, 0), '#39474A', seg=20); kc(.012, 1.15, (x, y, 0), '#39474A', seg=8); kc(.17, .22, (x, y, 1.1), M(c, .5, 0, .9), r2=.1, seg=22)
def calisma(x, y, rot=0):
    Y = K.masa(x, y, 1.3, .55, .44, '#D9A066', rot=rot); e = Y.e; kb((.34, .22, .02), (0, 0, .44), '#22303E', .005, parent=e); kb((.34, .02, .2), (0, .11, .45), '#22303E', .008, (-.15, 0, 0), e); [kb((.05, .16, .2), (-.5 + i * .06, .1, .44), K.PAL['kitap'][i], .003, parent=e) for i in range(4)]; p = Y.p(0, .5); K.sandalye(*p, Y.r, '#C23B2E'); nokta(Y, 0, -.65)
@oda
def mobilya_m0():
    yeni('mobilya-m0', 6.0, 5.2, 2.7, 1.1)
    kabuk(ahsap('#C08A54', '#AE7944'), '#F1E2C8', '#EAD8B8', lamb=('#9A6238', .75), kapi=1.6, tabela='MOBİLYACI')
    dolap(1.0, o.d, 0, 1.6, 1.7); raf(2.75, o.d, 0, 1.4, 1.6, ['kitap', 'saksi', 'kavanoz', 'kitap'], 4, .36, noktalar=False); yatak(4.7, o.d - .02, 0, '#C97B3A', w=1.3); salon(1.75, 2.0 + .5, '#3E8E7E', '#F2B632'); K.kasa(5.35, 1.6, 'x', 1.1, '#8A5A34', yazi='KASA'); lambader(.45, 4.0 - .5); tablo('x', 2.9, 1.2, .9, .65, 2); K.sarkit('y', 2.75, uz=.7, c='#F2B632'); saksi(5.65, .4, .9, 1)
@oda
def mobilya_m1():
    yeni('mobilya-m1', 8.2, 6.8, 2.9, 1.1)
    kabuk(ahsap('#CF9E68', '#BE8C55'), '#F3E7D2', '#EDDDC2', lamb=None, bant='#9A6238', kapi=4.0, kapien=1.4, tabela='CEVİZ MOBİLYA')
    dolap(1.0, o.d, 0, 1.7, 1.9); yatak(3.4, o.d - .02, 0, '#5C6BC0'); mutfakset(6.6, o.d, 0, 2.8); salon(1.8, 3.0, '#C97B3A', '#F3E9D8'); salon(5.4, 2.7, '#3E8E7E', '#F2B632'); K.kasa(7.4, 1.0, 'x', 1.2, '#8A5A34', yazi='KASA'); calisma(o.w - .5, 4.4, 'x'); tablo('x', 3.0, 1.3, 1.2, .8, 0); tablo('x', 4.6, 1.35, .7, .7, 2); lambader(.4, 4.7); lambader(7.6, 2.2, '#E76F51'); raf(5.05 - .2, o.d, 0, .9, 1.7, ['kitap', 'saksi', 'kitap', 'kavanoz'], 4, .3, noktalar=False) if 0 else None; saksi(.4, .5, 1.1, 1); saksi(7.8, 5.7, 1, 2); [K.sarkit('y', x, uz=.8, c='#F2B632') for x in (2.0, 5.0)]
@oda
def mobilya_m2():
    yeni('mobilya-m2', 10.6, 8.8, 3.2, 1.2)
    kabuk(ahsap('#D8AC78', '#C99B66'), '#F6EDDD', '#F0E3CC', bant='#6E4426', kapi=3.6, kapien=1.8, tabela='YUVAM MOBİLYA', kap='#4A2E1A')
    yatak(1.6, o.d - .02, 0, '#5C6BC0'); dolap(3.6, o.d, 0, 1.7, 2.0); yatak(5.6, o.d - .02, 0, '#C24178', '#F3E9D8', 1.4); mutfakset(8.8, o.d, 0, 3.2); [kb((.08, 2.0, .7), (x, 7.7, 0), '#F3E9D8', .02) for x in (6.95,)]
    salon(1.7, 4.7, '#C97B3A', '#F3E9D8'); salon(5.1, 4.6, '#3E8E7E', '#F2B632'); yemek(8.4, 5.6, '#D9A066', '#C23B2E'); yemek(5.6, 1.9, '#8A5A34', '#3E8E7E'); salon(1.6, 1.6, '#5C6BC0', '#E8C86A'); K.kasa(9.7, 3.3, 'x', 1.4, '#6E4426', yazi='KASA 1'); K.kasa(9.7, 1.4, 'x', 1.4, '#6E4426', yazi='KASA 2'); [lambader(x, y, c) for x, y, c in ((.4, 6.0, '#F2B632'), (6.9, 5.4, '#E76F51'))]
    [tablo('x', y, 1.4, 1.2, .85, t) for y, t in ((6.6, 0), (4.9, 1), (3.2, 2))]; pencere('x', 1.4, 1.2, 1.3, 1.3, per='#C97B3A'); saksi(10.2, 7.2, 1.2, 1); saksi(10.2, .4, 1.1, 2); [K.sarkit('y', x, uz=.9, c='#F2B632') for x in (1.6, 3.6, 5.6)]
@oda
def mobilya_m3():
    yeni('mobilya-m3', 12.8, 10.6, 4.6, 1.3)
    kabuk(ahsap('#DDB384', '#CFA370'), '#F8F1E4', '#F3E8D4', kapi=4.6, kapien=2.2, tabela='ANKA MOBİLYA', kap='#3A2418', supurge=GOLD)
    K.galeri(2.5, 1.15); K.camduvar('y', .2, 12.6, 2.8, 4.4); K.camduvar('x', .4, 5.4, 1.1, 4.3); [K.kanepe(x, 9.95, 0, 1.5, c, z=2.62, yast=y) for x, c, y in ((1.3, '#C24178', '#F3E9D8'), (4.2, '#3E8E7E', '#F2B632'), (7.1, '#5C6BC0', '#E8C86A'))]; [saksi(x, 10.1, 1, t, 2.62) for x, t in ((2.7, 1), (5.7, 2), (8.6, 1))]
    yatak(1.5, o.d - .02, 0, '#5C6BC0'); yatak(4.0, o.d - .02, 0, '#C24178', '#F3E9D8', 1.4); dolap(6.0, o.d, 0, 1.7, 1.9); mutfakset(8.9, o.d, 0, 3.3); salon(1.7, 6.3, '#C97B3A', '#F3E9D8'); salon(5.0, 6.2, '#3E8E7E', '#F2B632'); yemek(8.6, 6.8, '#D9A066', '#C23B2E'); salon(1.7, 3.1, '#5C6BC0', '#E8C86A'); yemek(6.0, 3.4, '#8A5A34', '#3E8E7E'); calisma(8.9, 4.2); salon(8.4, 1.5, '#A33232', '#F1C453')
    [K.kasa(11.5, y, 'x', 1.4, '#6E4426', yazi=f'KASA {i + 1}') for i, y in enumerate((4.8, 3.1, 1.4))]; [lambader(x, y, c) for x, y, c in ((.4, 7.7, '#F2B632'), (.4, 4.6, '#E76F51'))]; K.avize(10.4, 9.2, 3.8, 1.2); [saksi(x, y, 1.4, t) for x, y, t in ((12.4, .5, 1), (.45, .6, 1), (6.4, .5, 0))]; tablo('x', 7.4 + .8, 2.9, 1.6, 1.1, 2); tablo('x', 6.3, 2.0, 1.1, 1.0, 1)

# ================= ELEKTRONİK =================
def telmasa(x, y, w=1.7, d=.75, rot=0, tur='karma', noktalar=True):
    Y = Yer(x, y, rot); e = Y.e; kb((w, d, .06), (0, 0, .42), '#E2B982' if o.t else '#D9A066', .018, parent=e); [kb((.07, d - .06, .42), (s * (w / 2 - .06), 0, 0), '#E2B982' if o.t else '#D9A066', .015, parent=e) for s in (-1, 1)]; r = random.Random(x + y * 3); n = int(w / .3)
    for b in (-1, 1):
        for i in range(n):
            X = -w / 2 + (i + .5) * w / n; v = r.choice([0, 0, 1, 2]) if tur == 'karma' else tur; c = r.choice(['#4FC3F7', '#FF8A65', '#7BE0B2', '#B98AE0', '#FFC42E']); q = empty((X, b * d * .22, .48), (0, 0, 0), e)
            if v == 0: kb((.1, .03, .05), (0, .02, 0), '#C8D0D3', .008, parent=q); kb((.09, .012, .17), (0, -.01, .04), '#14191C', .005, (-.35, 0, 0), q); kb((.076, .006, .15), (0, -.02, .05), M(c, .3, 0, 1), 0, (-.35, 0, 0), q)
            elif v == 1: kb((.2, .14, .012), (0, 0, 0), '#C8D0D3', .004, parent=q); kb((.2, .01, .14), (0, .075, .01), '#C8D0D3', .004, (-.2, 0, 0), q); kb((.18, .006, .12), (0, .066, .02), M(c, .3, 0, 1), 0, (-.2, 0, 0), q)
            else: kb((.2, .14, .01), (0, 0, .04), '#14191C', .004, (.35, 0, 0), q); kb((.18, .12, .012), (0, 0, .042), M(c, .3, 0, 1), 0, (.35, 0, 0), q)
    if noktalar: nokta(Y, -w * .2, -d / 2 - .36); (nokta(Y, w * .3, -d / 2 - .36) if w > 1.6 else None)
def tvduvar(yer, a, k=3, s=2, w=1.05, z=.75, noktalar=True):
    h = w * .6; C = ['#2F80ED', '#EB5757', '#27AE60', '#F2994A', '#9B51E0', '#00B8D9']
    for i in range(k):
        for j in range(s):
            X = a + (i - (k - 1) / 2) * (w + .1); Y = Yer(X, o.d, 0, z + j * (h + .1)) if yer == 'y' else Yer(o.w, X, 'x', z + j * (h + .1)); e = Y.e; kb((w, .06, h), (0, -.04, 0), '#101417', .012, parent=e); c = C[(i * 2 + j * 3) % 6]; kb((w - .05, .012, h - .05), (0, -.074, .025), M(c, .3, 0, 1), 0, parent=e); v = (i + j) % 3
            if v == 0: kt(h * .2, (w * .22, -.075, h * .65), M('#FFE28A', .4, 0, 1.6), (1, .08, 1), e); prism(((-w * .46, 0), (w * .46, 0), (w * .2, h * .3), (0, h * .14), (-w * .2, h * .42)), .01, (0, -.083, .03), mat('#0D3B4F', .6), 0, parent=e)
            elif v == 1: [kb((w * .12, .01, h * q), (-w * .32 + t * w * .16, -.083, h * .12), M('#FFFFFF', .4, 0, 1), 0, parent=e) for t, q in enumerate((.25, .4, .33, .55, .7))]
            else: kc(h * .28, .012, (0, -.08, h * .5), M('#FFFFFF', .4, 0, 1.1), seg=28, rot=(pi / 2, 0, 0), parent=e); prism(((-.06, -.08), (-.06, .08), (.1, 0)), .012, (0, -.095, h * .5), mat(c, .5), 0, parent=e)
    if noktalar:
        for i in range(max(1, k - 1)): X = a + (i - (k - 2) / 2) * (w + .1); bak(X if yer == 'y' else o.w - .75, o.d - .75 if yer == 'y' else X, 2 if yer == 'y' else 3)
def servis(x, y, rot=0):
    Y = kasa(x, y, rot, 1.6, '#22303E', yazi='SERVİS'); e = Y.e; kb((.3, .22, .01), (-.4, 0, .55), '#3E8E7E', .003, parent=e); kb((.1, .17, .012), (-.4, 0, .56), '#14191C', .003, parent=e); kc(.012, .25, (-.68, .1, .55), '#C8D0D3', seg=6, parent=e); kt(.05, (-.62, .05, .8), M('#FFF3D0', .4, 0, 3), parent=e)
def oyunkose(x, y):
    kb((1.9, 1.5, .1), (x, y, 0), '#22303E', .02); kb((1.92, 1.52, .025), (x, y, .03), M('#7B5BFF', .4, 0, 2), 0)
    for s in (-.45, .45): e = empty((x + s, y + .2, .1)); kb((.7, .36, .04), (0, .22, .4), '#14191C', .01, parent=e); [kb((.04, .3, .4), (q * .3, .22, 0), '#14191C', .008, parent=e) for q in (-1, 1)]; kb((.52, .03, .3), (0, .32, .48), '#14191C', .01, parent=e); kb((.48, .01, .26), (0, .3, .5), M('#EB5757' if s < 0 else '#00B8D9', .3, 0, 1.2), 0, parent=e); K.sandalye(x + s, y - .3, pi, '#D0402F' if s < 0 else '#3568DC', '#22282B', z=.1)
    bak(x, y - 1.1, 2)
@oda
def elektronik_m0():
    yeni('elektronik-m0', 5.6, 4.8, 2.7, 1.1)
    kabuk(karo('#E4E8EC', '#D9DEE3', '#B4BCC4', .6, .25), '#CFDCF0', '#C4D3EB', lamb=('#3568DC', .6), kapi=1.6, tabela='TELEFONCU')
    raf(1.3, o.d, 0, 2.1, 1.7, ['paket', 'telefon', 'kulaklik', 'telefon'], 4, .36, '#F3F5F7', led=True); tvduvar('y', 3.95, 2, 2, .8, .7, False); bak(3.9, 3.9, 2); telmasa(1.9, 2.5, 1.5); servis(4.7, 2.8, 'x'); pano('x', 1.2, 1.2, .8, .9, '#FFC42E', yazi='TAMİR|EKRAN|BATARYA', boy=.17, renk=DARK); K.ekran('x', 3.0, 1.35, 1.2, .75, '#1D3A8F', '5G'); saksi(5.25, .4, .9, 2); K.sarkit('y', 2.5, uz=.7)
@oda
def elektronik_m1():
    yeni('elektronik-m1', 7.6, 6.2, 2.8, 1.1)
    kabuk(karo('#ECEFF2', '#E2E6EA', '#C0C7CE', .7, .14), '#D6E1F2', '#CBD8ED', bant='#3568DC', kapi=2.4, kapien=1.3, tabela='TEKNO MARKET')
    raf(1.4, o.d, 0, 2.3, 1.8, ['paket', 'telefon', 'kulaklik', 'telefon'], 4, .36, '#F3F5F7', led=True, bas='#3568DC', basyazi='AKSESUAR'); tvduvar('y', 4.9, 3, 2, 1.0); telmasa(1.5, 3.4, 1.7); telmasa(4.1, 3.4, 1.7); telmasa(1.5, 1.5, 1.7); servis(6.6, 4.2, 'x'); K.kasa(6.6, 2.1, 'x', 1.4, yazi='KASA'); K.ekran('x', 4.4, 1.35, 1.6, .9, '#1D3A8F', 'YENİ NESİL'); pano('x', 2.3, 1.35, 1.0, .85, '#3568DC', yazi='12 AY|TAKSİT', boy=.22); oyunkose(4.4, 1.5); saksi(7.2, .45, 1.1, 1); [K.sarkit('x', y, uz=.8, c='#3568DC') for y in (1.2, 3.4)]
@oda
def elektronik_m2():
    yeni('elektronik-m2', 9.8, 8.2, 3.1, 1.2)
    kabuk(karo('#EEF1F4', '#E5E9ED', '#C6CDD4', .9, .08), '#DAE4F3', '#CFDBEE', bant='#3568DC', kapi=2.8, kapien=1.7, tabela='DİJİTAL DÜNYA', kap='#1D2A3E')
    tvduvar('y', 2.6, 4, 2, 1.1, .8); raf(6.2, o.d, 0, 2.2, 2.0, ['paket', 'telefon', 'kulaklik', 'telefon'], 4, .38, '#F3F5F7', led=True, bas='#3568DC', basyazi='AKSESUAR'); raf(8.6, o.d, 0, 1.9, 2.0, ['koli', 'paket', 'kulaklik', 'paket'], 4, .38, '#F3F5F7', led=True, bas='#D0402F', basyazi='OYUN')
    [telmasa(x, y, 1.55) for x, y in ((1.3, 5.4), (3.9, 5.4), (6.5, 5.4), (1.3, 3.5), (3.9, 3.5))]; oyunkose(6.6, 2.9); servis(8.6, 4.9, 'x'); K.kasa(8.6, 3.1, 'x', 1.4, yazi='KASA 1'); K.kasa(8.6, 1.4, 'x', 1.4, yazi='KASA 2'); telmasa(5.4, 1.1, 1.5); K.ekran('x', 6.0, 1.5, 2.2, 1.2, '#1D3A8F', 'YENİ NESİL', .24); pano('x', 3.7, 1.5, 1.1, 1.0, '#D0402F', yazi='SÜPER|FİYAT', boy=.27); pano('x', 2.0, 1.5, 1.1, 1.0, '#3568DC', yazi='12 AY|TAKSİT', boy=.25); K.guvenlik(2.8); saksi(9.4, .4, 1.1, 1); saksi(.4, 2.2, 1.1, 2); [K.sarkit('x', y, uz=.9, c='#3568DC') for y in (2.8, 4.8, 7.2)]
@oda
def elektronik_m3():
    yeni('elektronik-m3', 12.2, 10.2, 4.5, 1.3)
    kabuk(tugla('#E9EDF0', '#DFE4E9', '#B8C2CC', 1.5, 1.5, .012, .06, kay=0, benek=.06), '#DEE6F3', '#D3DDEE', kapi=3.4, kapien=2.2, tabela='ANKA TEKNOLOJİ', kap='#141E30', supurge='#3568DC')
    K.galeri(2.5, 1.15); K.camduvar('y', .2, 12.0, 2.8, 4.3); K.camduvar('x', .4, 3.6, .3, 4.2)
    for i, x in enumerate((1.3, 3.6, 5.9, 8.2)): e = K.masa(x, 9.6, 1.4, .5, .42, '#E2B982', z=2.62).e; [(kb((.3, .02, .2), (a, 0, .5), '#14191C', .008, parent=e), kb((.27, .01, .17), (a, -.012, .515), M(['#4FC3F7', '#FF8A65', '#7BE0B2'][(i + j) % 3], .3, 0, 1), 0, parent=e), kb((.05, .05, .09), (a, .01, .42), '#C8D0D3', .005, parent=e)) for j, a in enumerate((-.42, 0, .42))]
    tvduvar('y', 2.8, 4, 2, 1.15, .6); raf(6.8, o.d, 0, 2.4, 1.95, ['paket', 'telefon', 'kulaklik', 'telefon'], 4, .38, '#F3F5F7', led=True); raf(9.6, o.d, 0, 2.2, 1.95, ['koli', 'paket', 'kulaklik', 'paket'], 4, .38, '#F3F5F7', led=True)
    [telmasa(x, y, 1.8) for x, y in ((1.6, 7.0), (4.3, 7.0), (7.0, 7.0), (1.6, 4.9), (1.6, 2.8))]; kc(1.3, .16, (5.2, 4.2, 0), '#1D2A3E', seg=48); K.torus(1.27, .025, (5.2, 4.2, .13), M('#4FC3F7', .4, 0, 4)); q = empty((5.2, 4.2, .16)); kc(.3, .3, (0, 0, 0), '#F3F5F7', r2=.24, seg=30, parent=q); box((.42, .06, .8), (0, 0, .34), mat('#14191C', .2), .05, (0, 0, -.6), q); box((.37, .02, .72), (0, 0, .38), M('#4FC3F7', .3, 0, 1.2), .01, (0, 0, -.6), q).location = (-.018, -.027, .38); bak(5.2, 2.6, 2); bak(3.6, 4.2, 3)
    oyunkose(8.4, 4.4); servis(10.9, 6.0, 'x') if 0 else None; [K.kasa(10.9, y, 'x', 1.4, yazi=t) for y, t in ((4.9, 'SERVİS'), (3.1, 'KASA 1'), (1.3, 'KASA 2'))]; telmasa(6.8, 1.6, 1.8); K.ekran('x', 5.7, 2.4, 2.4, 1.5, '#1D3A8F', 'GELECEK BURADA', .22); K.avize(9.4, 9.0, 3.8, .95); K.guvenlik(3.4); [saksi(x, y, 1.35, t) for x, y, t in ((11.75, .4, 1), (.45, .6, 1), (.45, 8.6, 2))]; e = robotcuk(9.0, 1.5)
def robotcuk(x, y):
    e = empty((x, y, 0), (0, 0, -.5)); w_ = '#F3F5F7'; kc(.2, .1, (0, 0, 0), '#22303E', seg=24, parent=e); kc(.17, .42, (0, 0, .1), w_, r2=.12, seg=24, parent=e); box((.36, .26, .26), (0, 0, .56), mat(w_, .3), .1, parent=e); kb((.27, .02, .16), (0, -.13, .61), '#14191C', .01, parent=e); [kt(.026, (s * .06, -.145, .69), M('#4FC3F7', .3, 0, 3), parent=e) for s in (-1, 1)]; kb((.18, .02, .12), (0, -.15, .26), M('#4FC3F7', .3, 0, 1), .01, parent=e); return e

# ================= KOZMETİK =================
def yuvstand(x, y, r=.55, tur=('parfum', 'krem'), noktalar=True):
    e = empty((x, y, 0)); kc(r, .32, (0, 0, 0), '#F7F0F8', seg=36, parent=e); kc(r + .02, .03, (0, 0, .04), M(GOLD, .3, .8), seg=36, parent=e); kc(r + .03, .035, (0, 0, .32), '#FFFFFF', seg=36, parent=e); kc(r * .6, .2, (0, 0, .35), o.c, seg=32, parent=e); kc(r * .63, .025, (0, 0, .55), '#FFFFFF', seg=32, parent=e)
    for k, (rr, z) in enumerate(((r * .82, .355), (r * .42, .575))):
        n = int(TAU * rr / .16)
        for i in range(n): a = i * TAU / n; q = empty((rr * math.cos(a), rr * math.sin(a), z), (0, 0, a + pi / 2), e); K.dolgu(tur[k % 2], q, -.06, .07, .06 if tur[k % 2] == 'parfum' else 0, 0, .2, .1)
    if noktalar: bak(x, y - r - .36, 2)
def makyaj(yer, a, w=1.1, c=None):
    """Işıklı aynalı makyaj masası"""
    Y = Yer(a, o.d, 0) if yer == 'y' else Yer(o.w, a, 'x'); e = Y.e; kb((w, .42, .06), (0, -.22, .42), '#FFFFFF', .015, parent=e); [kb((.24, .38, .42), (s * (w / 2 - .14), -.21, 0), '#F7E6F8', .015, parent=e) for s in (-1, 1)]; [[kt(.016, (s * (w / 2 - .14), -.41, .12 + j * .13), M(GOLD, .3, .9), parent=e) for j in range(3)] for s in (-1, 1)]; kb((w * .8, .05, .86), (0, -.03, .56), GOLD, .02, parent=e); kb((w * .72, .04, .76), (0, -.045, .61), M('#E4F2F6', .03, .3, .3), 0, parent=e)
    for i in range(5): [kt(.035, (s * w * .38, -.075, .64 + i * .17), M('#FFF3D0', .4, 0, 4), parent=e) for s in (-1, 1)]
    K.dolgu('krem', e, -w / 2 + .06, w / 2 - .04, -.2, .48, .2, .1); kc(.15, .06, (0, -.72, .24), c or o.c, seg=24, parent=e); kc(.02, .24, (0, -.72, 0), GOLD, seg=10, parent=e); kc(.12, .015, (0, -.72, 0), GOLD, seg=20, parent=e); nokta(Y, 0, -1.15)
def dev_sise(x, y, c='#D9A7F2', s=1., z=0):
    e = empty((x, y, z), scale=s); kc(.42, .1, (0, 0, 0), '#FFFFFF', seg=30, parent=e); box((.5, .28, .6), (0, 0, .1), mat(c, .06), .08, parent=e); box((.36, .29, .26), (0, 0, .2), mat('#FFFFFF', .4), .02, parent=e); kc(.07, .08, (0, 0, .7), GOLD, seg=16, parent=e); box((.2, .2, .2), (0, 0, .78), mat(GOLD, .25, .9), .03, parent=e)
@oda
def kozmetik_m0():
    yeni('kozmetik-m0', 5.6, 4.8, 2.7, 1.1)
    kabuk(dama('#F5ECF4', '#D9C2E6', .5, .25), '#EBD6EE', '#E3CBE8', lamb=('#9555CC', .7), cizgi='#E0C6E6', kapi=1.7, tabela='PARFÜMERİ')
    raf(1.4, o.d, 0, 2.2, 1.7, ['krem', 'parfum', 'krem', 'parfum'], 4, .34, '#FBF6F0', led=True); raf(4.1, o.d, 0, 1.8, 1.7, ['parfum', 'krem', 'parfum', 'krem'], 4, .34, '#FBF6F0', led=True); yuvstand(1.7, 2.6); K.kasa(4.8, 2.7, 'x', 1.2, yazi='KASA'); makyaj('x', 1.2, 1.0); pano('x', 3.6, 1.3, .8, .9, '#9555CC', GOLD, yazi='YENİ|KOKU', boy=.2); saksi(.4, .6, 1, 3); K.sarkit('y', 2.7, uz=.7, c=GOLD); hali(3.2, 1.4, 1.3, .9, '#9555CC')
@oda
def kozmetik_m1():
    yeni('kozmetik-m1', 7.6, 6.2, 2.8, 1.1)
    kabuk(karo('#F8F0F6', '#EFE2EF', '#D3BBD6', .7, .12), '#EEDCF0', '#E6D0EA', bant='#9555CC', kapi=2.4, kapien=1.3, tabela='GÜZELLİK EVİ', supurge=GOLD)
    raf(1.5, o.d, 0, 2.4, 1.85, ['krem', 'parfum', 'krem', 'parfum'], 4, .36, '#FBF6F0', led=True, bas='#9555CC', basyazi='PARFÜM'); raf(4.1, o.d, 0, 2.2, 1.85, ['parfum', 'krem', 'parfum', 'krem'], 4, .36, '#FBF6F0', led=True, bas='#D65C94', basyazi='CİLT BAKIMI'); makyaj('y', 6.3, 1.2); makyaj('x', 4.7, 1.1); yuvstand(1.5, 3.6); yuvstand(3.7, 3.6); yuvstand(4.6, 1.5); ada(1.6, 1.7, 0, 1.8, ['parfum', 'krem'], h=.6); K.kasa(6.6, 2.3, 'x', 1.4, yazi='KASA'); K.ekran('x', 2.7, 1.35, 1.4, .85, '#6D3FA0', 'IŞILDA', .22, False); saksi(7.2, .45, 1.1, 1); saksi(5.4, 5.9, 1, 3); [K.sarkit('y', x, uz=.8, c=GOLD) for x in (1.6, 4.2)]
@oda
def kozmetik_m2():
    yeni('kozmetik-m2', 9.8, 8.2, 3.2, 1.2)
    kabuk(mermer('#F8F0F6', '#EDDFEC', '#CFB0C9', 1.0), '#F0E0F2', '#E9D5EC', bant='#6D3FA0', kapi=3.0, kapien=1.7, tabela='LAVANTA KOZMETİK', kap='#3E2458', supurge=GOLD)
    raf(1.6, o.d, 0, 2.6, 2.05, ['krem', 'parfum', 'krem', 'parfum', 'parfum'], 5, .38, '#FBF6F0', led=True, bas='#9555CC', basyazi='PARFÜM'); raf(4.5, o.d, 0, 2.6, 2.05, ['parfum', 'krem', 'parfum', 'krem', 'krem'], 5, .38, '#FBF6F0', led=True, bas='#D65C94', basyazi='CİLT BAKIMI'); makyaj('y', 6.8, 1.2); makyaj('y', 8.4, 1.2, '#D65C94'); raf(o.w, 5.7, 'x', 2.4, 2.05, ['paket', 'krem', 'parfum', 'krem', 'parfum'], 5, .38, '#FBF6F0', led=True, bas='#3E8E7E', basyazi='SAÇ BAKIMI')
    [yuvstand(x, y) for x, y in ((1.5, 5.4), (3.9, 5.4), (6.3, 5.4), (6.4, 3.3))]; [ada(x, 3.4, 0, 1.9, ['parfum', 'krem'], h=.6) for x in (1.5, 4.0)]; dev_sise(5.6, 1.2, '#D9A7F2', 1.1); bak(5.6, .45, 2); dev_sise(.7, .9, '#F4A6C6', 1.); bak(1.6, 1.2, 3); [K.kasa(8.6, y, 'x', 1.4, yazi=t) for y, t in ((3.2, 'KASA 1'), (1.4, 'KASA 2'))]; K.ekran('x', 3.4, 1.5, 1.8, 1.05, '#6D3FA0', 'IŞILDA', .28, False); pano('x', 1.4, 1.5, 1.1, 1.0, '#D65C94', GOLD, yazi='HEDİYE|PAKETİ', boy=.23); saksi(9.4, .4, 1.2, 1); saksi(7.6, 7.9, 1, 3); [K.sarkit('y', x, uz=.9, c=GOLD) for x in (1.6, 4.5, 7.6)]; K.guvenlik(3.0)
@oda
def kozmetik_m3():
    yeni('kozmetik-m3', 12.2, 10.2, 4.5, 1.3)
    kabuk(mermer('#FAF3F7', '#EEE0EC', '#D8B48C', 1.2), '#F0E0F2', '#E9D5EC', kapi=3.6, kapien=2.2, tabela='ANKA BEAUTY', kap='#2E1A44', supurge=GOLD)
    K.galeri(2.5, 1.15); K.camduvar('y', .2, 12.0, 2.8, 4.3); K.camduvar('x', .4, 4.2, 2.3, 4.2); [dev_sise(x, 9.6, c, .9, 2.62) for x, c in ((1.0, '#F4A6C6'), (3.0, '#D9A7F2'), (5.0, '#8FD3C8'), (7.0, '#F7D070'), (9.0, '#F4A6C6'))]; [saksi(x, 9.7, .9, 1, 2.62) for x in (2.0, 4.0, 6.0, 8.0)]
    raf(1.6, o.d, 0, 2.8, 1.95, ['krem', 'parfum', 'krem', 'parfum', 'parfum'], 5, .38, '#FBF6F0', led=True); raf(4.6, o.d, 0, 2.8, 1.95, ['parfum', 'krem', 'parfum', 'krem', 'krem'], 5, .38, '#FBF6F0', led=True); [makyaj('y', x, 1.2, c) for x, c in ((6.9, None), (8.4, '#D65C94'), (9.9, None))]; raf(o.w, 3.7, 'x', 2.4, 2.0, ['paket', 'krem', 'parfum', 'krem', 'parfum'], 5, .38, '#FBF6F0', led=True, bas='#9555CC', basyazi='SAÇ BAKIMI')
    [yuvstand(x, y, .6) for x, y in ((1.5, 7.2), (4.0, 7.2), (6.5, 7.2), (1.5, 5.0), (8.6, 3.9), (1.5, 2.6))]; kc(1.35, .16, (5.2, 4.3, 0), '#F7E6F8', seg=48); K.torus(1.32, .025, (5.2, 4.3, .13), M(GOLD, .4, .2, 2)); dev_sise(5.2, 4.3, '#D9A7F2', 1.35, .16); bak(5.2, 2.6, 2); bak(3.5, 4.3, 3); [K.kasa(x, 6.4, 0, 1.4, yazi=f'KASA {i + 1}') for i, x in enumerate((8.7, 10.6))]; [ada(x, 1.9, 0, 1.9, ['parfum', 'krem'], h=.6) for x in (6.3, 8.9)]; K.avize(9.6, 9.0, 3.8, 1.15); [saksi(x, y, 1.4, t) for x, y, t in ((11.75, .5, 1), (.45, .6, 1), (11.0, 5.0 - .3, 3))]; K.guvenlik(3.6); pano('x', 6.1, 2.5, 1.1, 1.4, '#6D3FA0', GOLD, yazi='YENİ|KOKU', boy=.28)

# ================= TARIM: manav =================
def cuval(x, y, c='#C9A06A', ic='#E8C86A', s=1.): e = empty((x, y, 0), scale=s); kt(.22, (0, 0, .19), c, (1, 1, .95), e); torus(.15, .045, (0, 0, .34), c, parent=e); kt(.15, (0, 0, .33), ic, (1, 1, .45), e); kb((.12, .01, .08), (0, -.22, .14), SIGN, .003, parent=e)
def karpuzy(x, y, n=9): e = empty((x, y, 0)); kb((1.2, 1.0, .1), (0, 0, 0), '#B98250', .02, parent=e); [kt(.19, (-.36 + (i % 3) * .36, -.28 + (i // 3 % 3) * .28, .26 + (i // 9) * .24), ['#3E8A3A', '#4F9E45', '#2F7230'][i % 3], (1.1, 1, .95), e) for i in range(n)]; [kb((.012, .012, .2), (0, 0, 0), '#3E8A3A', 0, parent=e)]; q = kt(.18, (.36, -.42, .32), '#3E8A3A', (1, .5, 1), e); kc(.155, .012, (.36, -.505, .32), '#E5432D', seg=24, rot=(pi / 2, 0, 0), parent=e); bak(x, y - .95, 2)
def ip_sebze(yer, a, w=1.6, z=1.75):
    Y = Yer(a, o.d, 0, z) if yer == 'y' else Yer(o.w, a, 'x', z); e = Y.e; kb((w, .06, .05), (0, -.1, 0), '#8A5A34', .01, parent=e); n = int(w / .2)
    for i in range(n): X = -w / 2 + (i + .5) * w / n; c, m = [('#F3E9D8', 5), ('#C23B2E', 7), ('#E8A33A', 5)][i % 3]; [kt(.045 if m == 5 else .03, (X + .02 * (-1) ** j, -.12, -.06 - j * (.07 if m == 5 else .05)), c, parent=e, sub=1) for j in range(m)]
@oda
def tarim_m0():
    yeni('tarim-m0', 5.8, 5.0, 2.6, 1.2)
    kabuk(tugla('#D8C6A4', '#CDB992', '#A8946E', .5, .5, .015, .8, benek=.15), '#F3EAD0', '#EADFC0', lamb=('#5B9C33', .7), kapi=1.7, tabela='KÖY MANAVI')
    tezgah(1.7, o.d - .5, 0, 2.9); tezgah(o.w - .5, 3.7, 'x', 2.0); tezgah(1.8, 2.6, 0, 1.9, ['patates', 'marul', 'havuc', 'elma2', 'uzum']); K.kasa(4.9, 1.5, 'x', 1.1, '#8A5A34', yazi='KASA'); ip_sebze('y', 1.7, 2.4); raf(4.2, o.d, 0, 1.3, 1.6, 'kavanoz', 4, .34, noktalar=False); bak(4.1, 3.9, 2); [cuval(.4 + i * .5, 1.35, '#C9A06A', c) for i, c in enumerate(('#E8C86A', '#B9562B'))]; pano('x', 3.2, 1.25, 1.1, .75, '#5B9C33', yazi='TAZE|TAZE', boy=.24) if 0 else pano('x', 3.4, 1.25, 1.2, .75, '#5B9C33', yazi='BAHÇEDEN|SOFRAYA', boy=.2); saksi(5.4, .4, .9, 3); K.sarkit('x', 1.6, uz=.7)
@oda
def tarim_m1():
    yeni('tarim-m1', 7.8, 6.4, 2.8, 1.2)
    kabuk(tugla('#DCCBAA', '#D1BD97', '#AD9972', .6, .6, .015, .7, kay=0, benek=.13), '#F5EED8', '#EDE4C9', lamb=('#5B9C33', .6), bant='#E8743B', kapi=2.6, kapien=1.3, tabela='BEREKET MANAV')
    tezgah(2.0, o.d - .5, 0, 3.6, tente=False); raf(4.9, o.d, 0, 1.8, 1.8, ['kavanoz', 'sise', 'kavanoz', 'kavanoz'], 4, .36, bas='#5B9C33', basyazi='YÖRESEL'); sogutucu(6.8, o.d, 0, 1.5, 1.8, yazi='SÜT', c='#5B9C33'); tezgah(o.w - .5, 4.2, 'x', 2.0); tezgah(1.6, 3.4, 0, 2.2); tezgah(4.4, 3.4, 0, 2.0, ['muz', 'marul', 'kavun', 'limon', 'elma2']); karpuzy(1.2, 1.5); K.kasa(6.9, 1.9, 'x', 1.4, '#8A5A34', yazi='KASA'); ip_sebze('y', 2.0, 3.0, 1.8); [cuval(4.1 + i * .55, 1.5, '#C9A06A', c) for i, c in enumerate(('#E8C86A', '#B9562B', '#8BC34A'))]; bak(4.6, .8, 2); pano('x', 4.2, 1.35, 1.7, .8, '#5B9C33', yazi='BAHÇEDEN|SOFRAYA', boy=.24); saksi(7.4, .5, 1.1, 1); [K.sarkit('x', y, uz=.8, c='#E8743B') for y in (2.4, 5.6)]; K.sepet(3.7, .55, 4, '#B98250')
@oda
def tarim_m2():
    yeni('tarim-m2', 10.0, 8.4, 3.1, 1.3)
    kabuk(tugla('#E2D3B4', '#D8C6A2', '#B5A17A', .8, .8, .014, .45, kay=0, benek=.12), '#F7F1DE', '#F0E8D0', bant='#5B9C33', lamb=('#8A5A34', .5), kapi=3.0, kapien=1.7, tabela='ÇİFTLİK PAZARI', kap='#33501F')
    tezgah(2.0, o.d - .5, 0, 3.6); raf(5.0, o.d, 0, 2.2, 1.95, ['kavanoz', 'sise', 'kavanoz', 'kavanoz'], 4, .36, bas='#5B9C33', basyazi='YÖRESEL', led=True); sogutucu(8.0, o.d, 0, 3.4, 1.95, yazi='SÜT & PEYNİR', c='#5B9C33'); tezgah(o.w - .5, 5.8, 'x', 2.4); [tezgah(x, y, 0, 2.0) for x, y in ((1.35, 5.5), (4.4, 5.5), (1.35, 3.5), (4.4, 3.5))]; tezgah(7.5, 5.3, 0, 1.8, ['kavun', 'karpuz', 'muz']); karpuzy(1.2, 1.4); [cuval(5.2 + (i % 3) * .55, 1.3 + (i // 3) * .5, '#C9A06A', c) for i, c in enumerate(('#E8C86A', '#B9562B', '#8BC34A', '#7A3B2E', '#F3E9D8', '#E8A33A'))]; bak(5.7, .6, 2)
    [K.kasa(8.9, y, 'x', 1.4, '#8A5A34', yazi=t) for y, t in ((3.4, 'KASA 1'), (1.5, 'KASA 2'))]; ip_sebze('y', 2.0, 3.2, 1.9); pano('x', 5.8, 1.5, 2.2, 1.0, '#5B9C33', yazi='BAHÇEDEN|SOFRAYA', boy=.3); pencere('x', 3.3, 1.3, 1.3, 1.3); pencere('x', 1.4, 1.3, 1.3, 1.3); saksi(9.6, .4, 1.2, 1); saksi(.4, 2.6, 1, 0); [K.sarkit('y', x, uz=.9, c='#E8743B') for x in (4.4, 6.6)]; K.sepet(4.3, .6, 5, '#B98250')
@oda
def tarim_m3():
    yeni('tarim-m3', 12.4, 10.4, 4.5, 1.3)
    kabuk(tugla('#E8DBC0', '#DECFAF', '#BBA780', 1.0, 1.0, .012, .25, kay=0, benek=.1), '#F9F4E4', '#F3ECD8', kapi=3.8, kapien=2.2, tabela='ANKA ORGANİK', kap='#26401A', supurge='#8A5A34')
    K.galeri(2.5, 1.15); K.camduvar('y', .2, 12.2, 2.8, 4.3); K.camduvar('x', .4, 5.2, .3, 4.2); [saksi(.6 + i * .72, 9.75, 1.15, [1, 0, 3, 2][i % 4], 2.62, '#C96F3B') for i in range(14)]
    tezgah(2.2, o.d - .5, 0, 4.0); raf(5.6, o.d, 0, 2.4, 1.95, ['kavanoz', 'sise', 'kavanoz', 'kavanoz'], 4, .36, led=True); sogutucu(8.9, o.d, 0, 3.6, 1.95, yazi='SÜT & PEYNİR', c='#5B9C33'); [tezgah(x, y, 0, 2.2) for x, y in ((1.6, 7.5), (4.5, 7.5), (7.4, 7.5), (1.6, 5.4), (1.6, 3.4), (7.8, 5.3))]
    e = empty((4.9, 5.0, 0)); kc(1.0, .3, (0, 0, 0), '#8A5A34', seg=40, parent=e); kc(.92, .02, (0, 0, .29), '#5A4030', seg=40, parent=e); [kt(r_, (a, b, c_), '#5FAE55' if i % 2 else '#4E9B4A', parent=e) for i, (r_, a, b, c_) in enumerate(((.42, 0, 0, 1.0), (.3, .28, -.1, .85), (.3, -.26, .06, .9), (.28, .05, -.2, 1.2)))]; kc(.08, .6, (0, 0, .3), '#7A5236', seg=12, parent=e); [kt(.05, (.36 * math.cos(i * .9), .36 * math.sin(i * .9) - .05, .85 + (i % 3) * .15), '#E5432D', parent=e) for i in range(8)]; [kt(.09, (.75 * math.cos(i * .63), .75 * math.sin(i * .63), .34), ['#8BC95A', '#6BBB5E'][i % 2], (1, 1, .8), e) for i in range(10)]; bak(4.9, 3.6, 2); bak(3.6, 5.0, 3)
    karpuzy(1.3, 1.4); karpuzy(6.4, 2.6, 13); vitrin(8.9, 2.4, 0, 1.9, ('peynir', 'kavanoz')); [K.kasa(11.1, y, 'x', 1.4, '#8A5A34', yazi=f'KASA {i + 1}') for i, y in enumerate((4.8, 3.0, 1.25))]; [cuval(5.6 + i * .55, 1.0, '#C9A06A', c) for i, c in enumerate(('#E8C86A', '#B9562B', '#8BC34A', '#E8A33A'))]; pano('x', 6.3, 2.4, 1.7, 1.2, '#5B9C33', '#8A5A34', yazi='BAHÇEDEN|SOFRAYA', boy=.25); K.avize(9.6, 9.2, 3.8, .95); saksi(11.95, .4, 1.4, 1); saksi(.45, 8.8, 1.1, 2); K.sepet(5.2, .5, 5, '#B98250')

# ================= YAPI MARKET =================
def aletpano(yer, a, w=2.0, z=.75, h=1.2, noktalar=True):
    Y = Yer(a, o.d, 0, z) if yer == 'y' else Yer(o.w, a, 'x', z); e = Y.e; kb((w, .05, h), (0, -.025, 0), '#C99C67', .01, parent=e); st = M('#C8D0D3', .3, .8); r = random.Random(a)
    for i in range(int(w / .26)):
        for j in range(2):
            X = -w / 2 + .15 + i * .26; Z = .3 + j * .56; v = r.randint(0, 4); c = r.choice(['#E4572E', '#FFC42E', '#3568DC', '#8A5A34'])
            if v == 0: kb((.03, .03, .3), (X, -.07, Z - .14), c, .008, parent=e); kb((.15, .05, .06), (X, -.07, Z + .14), st, .01, parent=e)
            elif v == 1: kc(.02, .16, (X, -.07, Z - .1), c, seg=10, parent=e); kc(.008, .18, (X, -.07, Z + .06), st, seg=6, parent=e)
            elif v == 2: kb((.03, .02, .28), (X, -.065, Z - .12), st, .005, parent=e); torus(.035, .014, (X, -.065, Z + .18), st, (pi / 2, 0, 0), e); torus(.03, .012, (X, -.065, Z - .14), st, (pi / 2, 0, 0), e)
            elif v == 3: prism(((-.09, -.12), (.03, -.12), (.09, .16), (-.09, .16)), .012, (X, -.06, Z), st, 0, parent=e); kb((.12, .03, .08), (X, -.07, Z + .14), c, .01, parent=e)
            else: kb((.16, .07, .1), (X, -.08, Z), c, .02, parent=e); kb((.05, .06, .12), (X - .03, -.08, Z - .1), '#22303E', .01, parent=e); kc(.012, .08, (X + .08, -.08, Z + .05), st, seg=6, rot=(0, pi / 2, 0), parent=e)
    if noktalar: m = max(1, round(w / 1.3)); [bak(a - w / 2 + (i + .5) * w / m, o.d - .8, 2) if yer == 'y' else bak(o.w - .8, a - w / 2 + (i + .5) * w / m, 3) for i in range(m)]
def paletc(x, y, tur=0, s=1.):
    e = empty((x, y, 0), scale=s); [kb((.9, .1, .03), (0, -.3 + i * .15, .07), '#C99C67', .005, parent=e) for i in range(5)]; [kb((.08, .7, .07), (a, 0, 0), '#A87B4A', .005, parent=e) for a in (-.38, 0, .38)]
    if tur == 0:
        for k in range(4): [kb((.42, .3, .11), (a, b, .1 + k * .115), ['#D8D3C8', '#CFC9BC'][(k + int(a > 0)) % 2], .035, parent=e) for a in (-.22, .22) for b in (-.17, .17)]; 
        [kb((.2, .005, .07), (a, -.325, .13 + k * .115), o.c if k % 2 else '#E4572E', 0, parent=e) for a in (-.22, .22) for k in range(4)]
    elif tur == 1:
        for k in range(5):
            for i in range(4):
                for j in range(3): kb((.2, .21, .085), (-.33 + i * .215, -.22 + j * .22, .1 + k * .09), ['#C65B3A', '#B34F31', '#D06A48'][(i + j + k) % 3], .008, parent=e)
    elif tur == 2: [kb((.85, .12, .05), (0, -.26 + i * .13, .1 + k * .055), ['#D9A066', '#C98B50', '#E3B27A'][(i + k) % 3], .006, parent=e) for i in range(5) for k in range(7)]
    else: [kb((.8, .045, .5), (0, -.25 + i * .06, .1), ['#EDE6DA', '#C9D8DC', '#D8B99A'][i % 3], .005, (.12, 0, 0), e) for i in range(8)]
def boru(x, y, rot=0):
    Y = Yer(x, y, rot); e = Y.e; [kb((.06, .4, 1.5), (s * .55, -.22, 0), '#39474A', .01, parent=e) for s in (-1, 1)]
    for k in range(4):
        kb((1.2, .06, .04), (0, -.4, .2 + k * .34), '#F07A2B', .006, parent=e); [kc(.045, 1.7, (-.85, -.32 + (i % 4) * .085, .27 + k * .34 + (i // 4) * .08), M(['#C8D0D3', '#F2932B', '#C8743A', '#F7F3EA'][k], .35, .5 if k in (0, 2) else 0), seg=12, rot=(0, pi / 2, 0), parent=e) for i in range(7)]
    nokta(Y, 0, -.85)
def karosergi(yer, a, w=2.0, noktalar=True):
    Y = Yer(a, o.d, 0, .3) if yer == 'y' else Yer(o.w, a, 'x', .3); e = Y.e; n = int(w / .5); kb((w, .05, 1.65), (0, -.025, 0), '#39474A', .01, parent=e)
    for i in range(n):
        for j in range(3):
            X, Z = -w / 2 + (i + .5) * w / n, .06 + j * .53; a_, b = [('#3E8FB0', '#F7F3EA'), ('#C65B3A', '#E8C9A0'), ('#F7F3EA', '#C9BFA8'), ('#2F4858', '#D8C6A4'), ('#7FB59A', '#F3E9D8')][(i * 2 + j) % 5]
            [kb((.22, .03, .22), (X + p * .113, -.055, Z + .01 + q * .226), a_ if (p > 0) == (q > 0) else b, .003, parent=e) for p in (-1, 1) for q in (0, 1)]
    if noktalar: bak(a, o.d - .8, 2) if yer == 'y' else bak(o.w - .8, a, 3)
def kapisergi(x, y, rot=0, n=3):
    Y = Yer(x, y, rot); e = Y.e; C = ['#8A5A34', '#F3E9D8', '#3E6E8E', '#C98B50']
    for i in range(n): X = -(n - 1) * .4 + i * .8; kb((.74, .1, 1.75), (X, -.05, 0), '#39474A', .012, parent=e); kb((.62, .06, 1.62), (X, -.1, .05), C[i % 4], .01, parent=e); [kb((.42, .02, .55), (X, -.135, z), C[i % 4], .02, parent=e) for z in (.18, .92)]; kb((.09, .05, .03), (X + .22, -.15, .82), GOLD, .008, parent=e)
    nokta(Y, 0, -.65)
def elarabasi(x, y, a=0): e = empty((x, y, 0), (0, 0, a)); prism(((-.3, .5), (.36, .5), (.24, .22), (-.16, .22)), .44, (0, 0, 0), mat('#3E8E7E', .4), .03, parent=e); kt(.24, (.02, 0, .46), '#C9A06A', (1.1, .8, .5), e); cyl(.12, .07, (.34, .035, .12), mat('#22282B', .9), rot=(pi / 2, 0, 0), parent=e); [kb((.7, .03, .03), (-.4, s * .18, .34), '#39474A', .008, (0, .15, 0), e) for s in (-1, 1)]; [kb((.03, .03, .24), (-.2, s * .18, 0), '#39474A', .006, parent=e) for s in (-1, 1)]
def banyo(x, y):
    kb((1.7, 1.4, .06), (x, y, 0), tugla('#4F9DB0', '#438C9E', '#E8F2F4', .24, .24, .02, .2, kay=0, benek=.03), .01); box((1.2, .55, .38), (x, y + .35, .06), mat('#FFFFFF', .15), .1); kb((1.02, .38, .02), (x, y + .35, .43), '#BFE0EA', .005); kc(.015, .2, (x + .5, y + .35, .44), '#C8D0D3', seg=8); kc(.16, .24, (x - .4, y - .35, .06), '#FFFFFF', r2=.2, seg=24); kb((.34, .16, .3), (x - .4, y - .15, .2), '#FFFFFF', .04); kc(.05, .34, (x + .4, y - .3, .06), '#FFFFFF', seg=16); box((.42, .34, .1), (x + .4, y - .3, .38), mat('#FFFFFF', .15), .04); bak(x, y - 1.05, 2)
@oda
def yapi_m0():
    yeni('yapi-m0', 5.8, 5.0, 2.7, 1.1)
    kabuk(tugla('#C2BDB2', '#BAB4A8', '#9A9488', 1.4, 1.4, .02, .7, kay=0, benek=.18), '#E9E2D2', '#E0D7C4', lamb=('#FFC42E', .5), kapi=1.7, tabela='NALBUR', kap='#39474D')
    raf(1.4, o.d, 0, 2.3, 1.7, ['boya', 'boya', 'alet', 'koli'], 4, .4, '#7D8A8D'); aletpano('y', 4.2, 1.8); paletc(5.1, 3.6, 0); paletc(1.5, 2.3, 1); bak(1.5, 1.6, 2); K.kasa(4.9, 1.9, 'x', 1.2, '#39474D', yazi='KASA'); boru(3.1, 2.9, 0) if 0 else None; elarabasi(3.2, 3.0, -.5); bak(3.2, 2.2, 2); pano('x', 3.4, 1.3, 1.1, .75, '#FFC42E', yazi='BOYA|HIRDAVAT', boy=.21, renk=DARK); K.sarkit('y', 2.8, uz=.7, c='#FFC42E'); [kc(.13, .3, (.35, .8 + i * .32, 0), ['#E4572E', '#3568DC'][i], r2=.16, seg=18) for i in range(2)]
@oda
def yapi_m1():
    yeni('yapi-m1', 8.0, 6.6, 2.9, 1.1)
    kabuk(tugla('#C9C6BE', '#C1BDB4', '#A19C92', 1.6, 1.6, .02, .5, kay=0, benek=.15), '#EDE8DC', '#E5DED0', bant='#FFC42E', kapi=2.6, kapien=1.4, tabela='YAPI DÜNYASI', kap='#39474D')
    raf(1.6, o.d, 0, 2.7, 1.9, ['boya', 'boya', 'boya', 'koli'], 4, .4, '#7D8A8D', bas='#E4572E', basyazi='BOYA'); aletpano('y', 4.3, 2.2); karosergi('y', 6.7, 2.1); kapisergi(o.w - .02, 4.6, 'x', 3); ada(1.8, 3.7, 0, 2.2, ['alet', 'boya'], h=.7, govde='#C3CCD0'); ada(4.7, 3.7, 0, 2.0, ['paket', 'alet'], h=.7, govde='#C3CCD0'); [paletc(x, 1.7, t) for x, t in ((.8, 0), (4.4, 1), (5.5, 2))]; [bak(x, .9, 2) for x in (.8, 4.4, 5.4)]; K.kasa(7.1, 1.9, 'x', 1.4, '#39474D', yazi='KASA'); elarabasi(5.4, .5, 0) if 0 else None; pano('x', 1.9, 1.45, 1.3, .9, '#FFC42E', yazi='USTANIN|ADRESİ', boy=.24, renk=DARK); K.sepet(3.8, .5, 4, '#E4572E'); [K.sarkit('y', x, uz=.8, c='#FFC42E') for x in (3.2, 5.5)]
@oda
def yapi_m2():
    yeni('yapi-m2', 10.4, 8.6, 3.3, 1.2)
    kabuk(tugla('#D0CEC7', '#C8C5BD', '#A9A59B', 1.8, 1.8, .018, .35, kay=0, benek=.13), '#F0ECE2', '#E8E2D6', bant='#FFC42E', kapi=3.0, kapien=1.8, tabela='USTA YAPI MARKET', kap='#2F3B42')
    raf(1.7, o.d, 0, 2.9, 2.1, ['boya', 'boya', 'boya', 'koli'], 4, .42, '#7D8A8D', bas='#E4572E', basyazi='BOYA', led=True); aletpano('y', 4.4, 2.2, h=1.4); karosergi('y', 7.0, 2.6); depo(9.4, o.d, 0, 1.8, 2.2, 3, .6); bak(9.3, 7.4, 2); kapisergi(o.w - .02, 5.9, 'x', 4); [ada(x, y, 0, 2.3, t, h=.72, govde='#C3CCD0') for x, y, t in ((1.7, 5.7, ['alet', 'boya']), (4.7, 5.7, ['paket', 'alet']), (1.7, 3.8, ['koli', 'alet']), (4.7, 3.8, ['boya', 'saksi']))]; banyo(7.5, 5.4)
    [paletc(x, y, t) for x, y, t in ((.9, 1.7, 0), (2.0 - .0, 1.7, 1) if 0 else (4.8, 1.5, 1), (5.9, 1.5, 2), (7.0, 1.5, 3))]; [bak(x, .7, 2) for x in (4.8, 6.1, 7.1)]; bak(.9, .9, 2); [K.kasa(9.4, y, 'x', 1.4, '#39474D', yazi=t) for y, t in ((3.3, 'KASA 1'), (1.4, 'KASA 2'))]; pano('x', 2.8, 1.6, 1.8, 1.0, '#FFC42E', yazi='USTANIN|ADRESİ', boy=.3, renk=DARK); K.sepet(4.2, .5, 5, '#E4572E'); [K.sarkit('x', y, uz=.9, c='#FFC42E') for y in (1.6, 3.8)]; saksi(10.0, .4, 1.1, 1)
@oda
def yapi_m3():
    yeni('yapi-m3', 12.8, 10.6, 4.6, 1.3)
    kabuk(tugla('#D8D6D0', '#CFCCC5', '#B0ACA2', 2.0, 2.0, .016, .2, kay=0, benek=.12), '#F2EEE5', '#EAE5DA', bant=None, kapi=3.8, kapien=2.2, tabela='ANKA YAPI MERKEZİ', kap='#26323A', supurge='#FFC42E')
    K.galeri(2.5, 1.15); K.camduvar('y', .2, 12.6, 2.8, 4.4); K.camduvar('x', .4, 4.6, .3, 4.3)
    for i, x in enumerate((1.0, 2.6, 4.2, 5.8, 7.4, 9.0)): paletc(x, 10.0, i % 4) ; bpy.context.scene.objects[-1]
    [setattr(q, 'location', (q.location.x, q.location.y, 2.62)) for q in bpy.context.scene.objects if q.type == 'EMPTY' and abs(q.location.y - 10.0) < .01 and q.parent is None and q.location.z == 0]
    raf(1.8, o.d, 0, 3.2, 1.95, ['boya', 'boya', 'boya', 'koli'], 4, .42, '#7D8A8D', led=True); aletpano('y', 4.8, 2.4, .5, 1.4); karosergi('y', 7.6, 2.8); depo(10.4, o.d, 0, 2.2, 2.1, 3, .6); bak(10.2, 9.4, 2)
    [ada(x, y, 0, 2.3, t, h=.72, govde='#C3CCD0') for x, y, t in ((1.7, 7.4, ['alet', 'boya']), (4.7, 7.4, ['paket', 'alet']), (1.7, 5.4, ['koli', 'alet']), (4.7, 5.4, ['boya', 'saksi']), (1.7, 3.4, ['paket', 'boya']))]; banyo(7.8, 7.3); mutfakset(5.6, 3.7, 0, 2.4, noktalar=True) if 0 else None; e = K.masa(5.1, 3.0, 1.5, .7, .42, '#8A5A34').e; [K.sandalye(4.6 + i * .5, 3.55, 0, '#3E8E7E') for i in range(3)]; [kc(.02, 1.1, (5.1, 3.0, .42), '#C8D0D3', seg=8)]; kc(.9, .28, (5.1, 3.0, 1.35), '#E4572E', r2=.03, seg=8); bak(5.1, 2.2, 2)
    [paletc(x, y, t) for x, y, t in ((.9, 1.4, 0), (7.2, 4.6, 1), (8.4, 4.6, 2), (7.2, 1.6, 3), (8.4, 1.6, 0), (9.6, 1.6, 1))]; [bak(x, y, 2) for x, y in ((.9, .6), (7.2, 3.8), (8.4, 3.8), (7.2, .8), (8.6, .8))]; [K.kasa(11.5, y, 'x', 1.4, '#39474D', yazi=f'KASA {i + 1}') for i, y in enumerate((4.6, 2.9, 1.2))]; pano('x', 6.3, 2.3, 1.7, 1.3, '#FFC42E', '#26323A', yazi='USTANIN|ADRESİ', boy=.3, renk=DARK); f = forklift(load='#C99C67', k=0); f.location = (9.9, 7.4, 0); f.rotation_euler = (0, 0, -.7); f.scale = (1.35,) * 3; K.sepet(5.2, .5, 5, '#E4572E'); saksi(12.4, .4, 1.4, 1); saksi(.45, 8.9, 1.1, 2); K.avize(10.6, 9.4, 3.8, .9)

# ================= YAZILIM: ofis =================
def isyeri(x, y, rot=0, w=1.35, cift=True, gorevli=False, c=None):
    """Çalışma masası; çalışan arkada, ekranın sırtı öne bakar"""
    Y = Yer(x, y, rot); e = Y.e; kb((w, .6, .045), (0, 0, .42), '#F6F0E4', .015, parent=e); [kb((.05, .52, .42), (s * (w / 2 - .06), 0, 0), '#39474A', .01, parent=e) for s in (-1, 1)]; kb((w - .14, .02, .26), (0, -.24, .14), c or o.c, .005, parent=e)
    for s in ((-.3, .3) if cift else (0,)): kb((.1, .1, .015), (s, .02, .465), '#22303E', .004, parent=e); kb((.03, .03, .12), (s, .02, .465), '#22303E', .004, parent=e); kb((.46, .025, .27), (s, .0, .56), '#22303E', .012, (0, 0, s * -.4), e); kb((.42, .012, .23), (s, .02, .58), M('#1D3A4F', .3, 0, .6), 0, (0, 0, s * -.4), e); kt(.025, (s, -.02, .7), M(c or o.c, .4, 0, 1.5), (1, .3, 1), e)
    kb((.32, .1, .015), (0, .2, .465), '#C8D0D3', .004, parent=e); kc(.03, .07, (w / 2 - .14, .12, .465), R.choice(['#FFC42E', '#D0402F', '#FFFFFF']), seg=12, parent=e); (kc(.04, .06, (-w / 2 + .12, .15, .465), '#FFFFFF', seg=12, parent=e), kt(.05, (-w / 2 + .12, .15, .56), '#5FAE55', parent=e))
    if gorevli: o.staff.append((*Y.p(0, 1.0), Y.yon(0)))
    else: p = Y.p(0, .62); ofissand(*p, Y.r, R.choice(['#3E8E7E', '#FFC42E', '#D0402F', '#3568DC']))
def ofissand(x, y, a, c, z=0): e = empty((x, y, z), (0, 0, a)); kc(.16, .02, (0, 0, .03), '#22282B', seg=5, parent=e); kc(.02, .2, (0, 0, .04), '#22282B', seg=8, parent=e); box((.32, .32, .07), (0, 0, .23), mat(c, .8), .03, parent=e); q = box((.3, .06, .34), (0, .15, .31), mat(c, .8), .03, parent=e); o.yumusak.add(q.name)
def puf(x, y, c): kt(.3, (x, y, .17), c, (1, 1, .6)); kt(.2, (x + .06, y + .12, .33), c, (1.1, .8, .8)); bak(x, y - .55, 0, 'otur')
def tahta(yer, a, w=2.0, z=.85, h=1.15, noktalar=True):
    Y = Yer(a, o.d, 0, z) if yer == 'y' else Yer(o.w, a, 'x', z); e = Y.e; kb((w + .08, .05, h + .08), (0, -.025, -.04), '#C8D0D3', .01, parent=e); kb((w, .06, h), (0, -.03, 0), '#FFFFFF', 0, parent=e)
    for i, t in enumerate(('YAPILACAK', 'SÜRÜYOR', 'BİTTİ')):
        X = -w / 3 + i * w / 3; text(t, .09, (X, -.065, h - .1), mat(DARK, .6), ext=.002, parent=e); kb((.012, .01, h - .1), (X + w / 6, -.062, .05), '#C8D0D3', 0, parent=e) if i < 2 else None
        for j in range([5, 4, 6][i]): kb((.17, .012, .15), (X - .12 + (j % 2) * .22, -.065, h - .36 - (j // 2) * .22), ['#FFD54A', '#FF8A80', '#80D8C3', '#90B8F8'][(i + j) % 4], .002, parent=e)
    kb((w * .6, .1, .02), (0, -.08, -.03), '#C8D0D3', .004, parent=e)
    if noktalar: bak(a, o.d - .8, 2) if yer == 'y' else bak(o.w - .8, a, 3)
def sunucu(x, y, rot, n=3):
    Y = Yer(x, y, rot); e = Y.e; r = random.Random(x)
    for i in range(n):
        X = -(n - 1) * .33 + i * .66; kb((.62, .6, 1.8), (X, -.3, 0), '#1A2226', .015, parent=e)
        for j in range(12): kb((.52, .02, .11), (X, -.605, .12 + j * .138), '#2C383E', .003, parent=e); [kt(.012, (X - .2 + k * .06, -.62, .175 + j * .138), M(r.choice(['#7BE0B2', '#7BE0B2', '#4FC3F7', '#FFC42E']), .3, 0, 4), parent=e, sub=1) for k in range(r.randint(1, 4))]
    nokta(Y, 0, -1.0)
def toplanti(x, y, w=2.4, n=3, git=False):
    e = K.masa(x, y, w, .85, .42, '#D9A066', '#39474A').e; [ofissand(x - w / 2 + (i + .5) * w / n, y + .66, 0, '#3E8E7E') for i in range(n)]; ofissand(x + w / 2 + .28, y, -pi / 2, '#FFC42E'); [(kb((.24, .16, .012), (-w / 2 + (i + .5) * w / n, .15, .42), '#C8D0D3', .004, parent=e), kb((.24, .012, .15), (-w / 2 + (i + .5) * w / n, .06, .43), '#C8D0D3', .004, (.2, 0, 0), e)) for i in range(n)]; [bak(x - w / 2 + (i + .5) * w / max(1, n - 1), y - .85, 2, 'otur') for i in range(n - 1)]
def pingpong(x, y): kb((1.7, .95, .04), (x, y, .42), '#2F6FB7', .01); kb((1.6, .015, .004), (x, y, .46), '#FFFFFF', 0); kb((.02, 1.0, .12), (x, y, .46), '#FFFFFF', .004); [kc(.025, .42, (x + a * .7, y + b * .35, 0), '#39474A', seg=8) for a in (-1, 1) for b in (-1, 1)]; [kc(.08, .015, (x + s * .5, y - s * .1, .465), '#D0402F', seg=20) for s in (-1, 1)]; kt(.025, (x + .2, y + .2, .49), '#FFFFFF'); bak(x, y - .9, 2)
def kahve(yer, a, w=1.6):
    Y = Yer(a, o.d, 0) if yer == 'y' else Yer(o.w, a, 'x'); e = Y.e; kb((w, .45, .5), (0, -.225, 0), '#D9A066', .015, parent=e); kb((w + .04, .5, .045), (0, -.25, .5), '#F6F0E4', .012, parent=e); box((.34, .3, .36), (-w / 4, -.22, .545), mat('#22282B', .3), .04, parent=e); kb((.2, .02, .06), (-w / 4, -.38, .78), M('#7BE0B2', .3, 0, 1.5), .004, parent=e); [kc(.035, .07, (w * .05 + i * .1, -.25, .545), ['#D0402F', '#FFC42E', '#3E8E7E', '#FFFFFF'][i % 4], seg=12, parent=e) for i in range(int(w / .3))]; kb((w * .9, .22, .03), (0, -.11, 1.3), '#D9A066', .006, parent=e); K.dolgu('kavanoz', e, -w * .4, w * .4, -.12, 1.33, .2, .1); nokta(Y, 0, -.85)
@oda
def yazilim_m0():
    yeni('yazilim-m0', 6.0, 5.2, 2.7, 1.1)
    kabuk(ahsap('#D3A877', '#C39763'), '#EEF3EC', '#E3ECE4', lamb=None, bant='#3E8E7E', kapi=1.7, tabela='YAZILIM OFİSİ')
    tahta('y', 1.7, 1.9); kahve('y', 4.3, 1.4); isyeri(1.3, 2.9); isyeri(3.2, 2.9, gorevli=True); K.kasa(5.1, 2.5, 'x', 1.3, yazi='GÖRÜŞME'); puf(3.9, 1.15, '#FFC42E'); hali(3.9, 1.0, 1.4, 1.1, '#3E8E7E'); raf(o.w, 4.4, 'x', 1.0, 1.6, ['kitap', 'saksi', 'kitap', 'kitap'], 4, .3, noktalar=False); K.ekran('x', 2.6, 1.3, 1.2, .8, '#17303B', '</>', .3, False); pencere('x', 1.2, 1.1, .9, 1.0); saksi(.4, 1.6, 1.1, 1); K.sarkit('y', 3.1, uz=.7, c='#FFC42E'); bak(1.3, 1.9, 2)
@oda
def yazilim_m1():
    yeni('yazilim-m1', 8.0, 6.6, 2.9, 1.1)
    kabuk(ahsap('#D8AF80', '#C99F6E'), '#F0F5EF', lambda k: tuglad(k, '#C7775A', '#B9694C'), bant=None, kapi=2.6, kapien=1.3, tabela='KOD ATÖLYESİ')
    tahta('y', 1.9, 2.4); K.ekran('y', 4.3, 1.1, 1.6, .95, '#17303B', 'DEMO', .2); bak(4.3, 5.7, 2); kahve('y', 6.5, 1.8); [isyeri(x, y, gorevli=g) for x, y, g in ((1.2, 4.2, True), (3.0, 4.2, False), (1.2, 2.3, False), (3.0, 2.3, True))]; K.kasa(7.1, 4.5, 'x', 1.4, yazi='GÖRÜŞME'); toplanti(5.6, 2.6, 1.7, 3) if 0 else toplanti(5.6, 2.5, 1.7, 2); puf(5.0, .95, '#FFC42E'); puf(6.1, .95, '#D0402F'); K.ekran('x', 4.4, 1.4, 1.5, .9, '#17303B', 'SPRİNT', .2); tablo('x', 2.4, 1.4, 1.2, .8, 2); saksi(7.6, 1.2, 1.2, 1); saksi(.35, .5, 1.1, 2); [K.sarkit('y', x, uz=.8, c='#FFC42E') for x in (3.3, 5.5)]; bak(2.2, 1.3, 2); bak(6.6, 3.4, 3); bak(4.0, 3.2, 1)
@oda
def yazilim_m2():
    yeni('yazilim-m2', 10.4, 8.6, 3.2, 1.2)
    kabuk(ahsap('#DDB78B', '#CFA778'), '#F2F6F1', '#E9F0EA', bant='#3E8E7E', kapi=3.0, kapien=1.7, tabela='YAZILIM STÜDYOSU', kap='#1F3A36')
    K.camduvar('y', .3, 3.6, .2, 2.7); tahta('y', 5.2, 2.6, .9, 1.25); K.ekran('y', 7.6, 1.0, 1.9, 1.15, '#17303B', 'DEMO', .26); bak(7.6, 7.7, 2); kahve('y', 9.5, 1.4); hali(2.75, 5.7, 5.0, 3.6, '#BFD8CF', '#E4EFE9'); [isyeri(x, y, gorevli=g) for x, y, g in ((1.05, 6.1, False), (2.7, 6.1, True), (4.35, 6.1, False), (1.05, 4.1, True), (2.7, 4.1, False), (4.35, 4.1, True))]; [K.kasa(9.4, y, 'x', 1.4, yazi=t) for y, t in ((5.6, 'GÖRÜŞME'), (3.8, 'DESTEK'))]; toplanti(7.1, 5.0, 1.5, 2); sunucu(o.w, 1.7, 'x', 3); pingpong(6.6, 1.9); puf(1.0, 1.6, '#FFC42E'); puf(4.4, 1.5, '#D0402F'); puf(4.0 - 1.9 + .0, 2.0, '#3568DC'); K.ekran('x', 5.0, 1.5, 2.0, 1.1, '#17303B', 'SPRİNT', .24); tablo('x', 7.3, 1.5, 1.2, .8, 2); [saksi(x, y, 1.25, t) for x, y, t in ((10.0, 6.9, 1), (.4, 7.6, 1), (.4, 2.7, 2), (8.3, .5, 0))]; [K.sarkit('x', y, uz=.9, c='#FFC42E') for y in (3.4, 6.4)]; bak(3.0, 2.9, 2); [bak(x, y, d) for x, y, d in ((6.0, 5.6, 1), (6.0, 4.0, 1), (4.4, 3.0, 2), (1.4, 3.0, 2), (8.9, 2.6, 3))]
@oda
def yazilim_m3():
    yeni('yazilim-m3', 12.8, 10.6, 4.7, 1.3)
    kabuk(tugla('#E3E8E4', '#D9DFDA', '#B9C4BC', 1.6, 1.6, .012, .1, kay=0, benek=.08), '#F3F7F2', '#ECF2ED', kapi=3.8, kapien=2.2, tabela='ANKA YAZILIM', kap='#17302D', supurge='#3E8E7E')
    K.galeri(2.55, 1.15); K.camduvar('y', .2, 12.6, 2.85, 4.5); K.camduvar('x', .4, 5.2, .3, 4.4)
    for i, x in enumerate((1.2, 3.4, 5.6, 7.8)): e = K.masa(x, 9.95, 1.4, .5, .42, '#F6F0E4', '#39474A', z=2.67).e; [(kb((.42, .025, .26), (a, 0, .5), '#22303E', .01, parent=e), kb((.38, .01, .22), (a, -.015, .52), M(['#4FC3F7', '#7BE0B2'][(i + j) % 2], .3, 0, 1), 0, parent=e), kb((.05, .05, .1), (a, .01, .42), '#22303E', .004, parent=e)) for j, a in enumerate((-.32, .32))]; ofissand(x, 9.55 + .0, pi, ['#FFC42E', '#D0402F', '#3568DC', '#3E8E7E'][i], 2.67)
    [saksi(x, 10.1, 1, 1, 2.67) for x in (2.3, 4.5, 6.7, 9.4)]; tahta('y', 1.9, 2.8, .7, 1.2); K.ekran('y', 4.9, .7, 2.3, 1.25, '#17303B', 'DEMO', .28); bak(4.9, 9.3, 2); sunucu(7.6, o.d, 0, 4); kahve('y', 10.2, 1.8)
    hali(3.1, 6.8, 5.4, 3.6, '#BFD8CF', '#E4EFE9'); [isyeri(x, y, gorevli=g) for x, y, g in ((1.3, 7.2, False), (3.1, 7.2, True), (4.9, 7.2, False), (1.3, 5.2, True), (3.1, 5.2, False), (4.9, 5.2, True))]; toplanti(8.2, 6.9, 2.4, 3); [K.kasa(11.5, y, 'x', 1.4, yazi=t) for y, t in ((4.9, 'GÖRÜŞME'), (3.1, 'DESTEK'))]
    kb((3.0, 2.0, .12), (7.6, 3.9, 0), '#3E8E7E', .02) if 0 else None; pingpong(7.8, 4.3); hali(1.9, 2.0, 2.8, 2.2, '#FFC42E', '#FFF3D0'); [puf(x, y, c) for x, y, c in ((1.1, 2.3, '#D0402F'), (2.4, 2.4, '#3568DC'), (1.8, 1.4, '#3E8E7E'))]; oturma(7.6, 1.6, '#3E8E7E', '#FFC42E', hal='#17302D'); robotcuk(9.8, 5.4); K.kanepe(12.35, 1.2, -pi / 2, 1.5, '#FFC42E', yast='#3E8E7E'); K.ekran('x', 6.4, 2.4, 1.6, 1.1, '#17303B', 'SPRİNT', .24); K.avize(10.6, 9.4, 3.8, .9); [saksi(x, y, 1.4, t) for x, y, t in ((12.35, 2.4, 2), (.45, 3.8, 1), (.45, .5, 1), (10.4, .6, 0))]; bak(3.0, 3.6, 2); bak(9.8, 4.6, 2); [bak(x, y, d) for x, y, d in ((6.3, 6.9, 1), (6.3, 5.0, 1), (4.7, 3.8, 2), (1.4, 3.8, 2), (11.6, 2.0, 3), (5.4, 8.7, 2), (9.6, 3.2, 1))]

# ================= SAĞLIK: muayenehane, hasta kabul =================
SGM = '#17A398'
def artiisim(yer, a, z, s=.5):
    def ciz(e, w, h): kb((w * .8, .02, h * .28), (0, -.05, h * .36), '#FFFFFF', .004, parent=e); kb((w * .28, .022, h * .8), (0, -.05, h * .1), '#FFFFFF', .004, parent=e)
    pano(yer, a, z, s, s, SGM, '#FFFFFF', ciz=ciz)
def beklesira(x, y, rot, n, c=SGM, otur=(0, 2)):
    """Bekleme koltukları; yüz -y"""
    Y = Yer(x, y, rot); e = Y.e; kb((n * .46, .06, .05), (0, 0, .2), '#7E8B90', .01, parent=e)
    for i in range(n):
        X = -(n - 1) * .23 + i * .46; kb((.4, .38, .06), (X, 0, .24), c, .025, parent=e); kb((.4, .06, .36), (X, .18, .3), c, .025, (-.12, 0, 0), e); [kc(.02, .22, (X, k, 0), '#59666B', seg=8, parent=e) for k in (-.13, .13)]
        if i in otur: nokta(Y, X, -.42, 'otur')
def muayenekose(x, y, rot=0, perde='#8FD3E0', gorevli=False):
    """Perdeyle ayrılmış muayene yatağı"""
    Y = Yer(x, y, rot); e = Y.e; kb((.7, 1.4, .1), (0, -.75, .34), '#C3CCD0', .02, parent=e); kb((.66, 1.36, .12), (0, -.75, .43), '#FFFFFF', .05, parent=e); kb((.5, .3, .1), (0, -.25, .54), '#FFFFFF', .04, parent=e); kb((.68, .6, .03), (0, -1.05, .55), perde, .01, parent=e); [kc(.025, .34, (a, b, 0), '#59666B', seg=8, parent=e) for a in (-.28, .28) for b in (-1.35, -.15)]
    kb((.02, .02, 1.75), (.62, -1.6, 0), '#C3CCD0', 0, parent=e); kb((.02, 1.6, .02), (.62, -.8, 1.73), '#C3CCD0', 0, parent=e); [kb((.05, .14, 1.4), (.62 + (.02 if i % 2 else -.02), -.12 - i * .13, .3), perde if i % 2 else K.duz(perde, .9), .02, parent=e) for i in range(9)]
    kc(.015, 1.4, (-.52, -.2, 0), '#C3CCD0', seg=8, parent=e); kb((.36, .05, .24), (-.52, -.24, 1.05), '#22303E', .012, parent=e); kb((.32, .01, .19), (-.52, -.27, 1.075), M('#0F3B34', .3, 0, .6), 0, parent=e); [kb((.045, .008, .02), (-.64 + i * .045, -.278, 1.16 + [0, 0, .05, -.04, .02, 0][i]), M('#5CF2B0', .3, 0, 4), 0, parent=e) for i in range(6)]; nokta(Y, 0, -1.85)
    if gorevli: o.staff.append((*Y.p(-.75, -.85), Y.yon(0)))
def gozharf(yer, a, z=.95):
    def ciz(e, w, h): [text(t, b, (0, -.055, zz), mat(DARK, .6), ext=.002, parent=e) for t, b, zz in (('E', .24, h * .82), ('F P', .16, h * .6), ('T O Z', .11, h * .42), ('L P E D', .08, h * .27))]
    pano(yer, a, z, .6, .95, '#FFFFFF', '#C3CCD0', ciz=ciz)
def boytarti(x, y): kb((.36, .4, .08), (x, y, 0), '#FFFFFF', .02); kc(.018, 1.35, (x, y + .16, .08), '#C3CCD0', seg=8); kb((.24, .05, .16), (x, y + .15, 1.0), '#FFFFFF', .02); kb((.3, .16, .02), (x, y + .08, 1.32), '#C3CCD0', .005); bak(x, y - .55, 2)
def suluk(x, y): kb((.34, .34, .8), (x, y, 0), '#FFFFFF', .03); kc(.13, .32, (x, y, .82), M('#8FD6F0', .05, 0, .2), seg=20); kb((.1, .03, .05), (x, y - .18, .6), '#3568DC', .005); bak(x, y - .6, 2)
def ecza(yer, a, w=2.0, h=1.9): raf(a if yer == 'y' else o.w, o.d if yer == 'y' else a, 0 if yer == 'y' else 'x', w, h, ['sise', 'paket', 'krem', 'paket', 'kavanoz'], 5, .32, govde='#F3F7F6', noktalar=False)
def lavabo(x, y, rot, w=.9): Y = Yer(x, y, rot); e = Y.e; kb((w, .45, .5), (0, -.225, 0), '#F3F7F6', .02, parent=e); kb((w + .03, .48, .05), (0, -.24, .5), '#DDE7E4', .01, parent=e); kc(.15, .02, (0, -.24, .54), '#FFFFFF', seg=24, parent=e); kc(.015, .2, (0, -.06, .55), '#C3CCD0', seg=8, parent=e); kb((.02, .14, .02), (0, -.12, .74), '#C3CCD0', 0, parent=e); kb((w * .7, .03, .6), (0, -.02, .85), M('#CFE9F2', .05, .2), .01, parent=e)
@oda
def saglik_m0():
    yeni('saglik-m0', 5.8, 5.0, 2.7, 1.1)
    kabuk(dama('#F2F6F4', '#D5E8E3', .5), '#F2F8F5', '#E6F2EE', lamb=(SGM, .8), cizgi='#DCEBE6', kapi=1.7, tabela='MUAYENEHANE')
    resepsiyon(1.6, 3.3, 0, 1.7, 'KABUL'); artiisim('y', 1.6, 1.25, .62); gozharf('y', 2.85); muayenekose(4.35, 4.9, 0, gorevli=True); boytarti(3.05, 3.75); ecza('x', 2.4, 1.2, 1.7); beklesira(4.0, 1.0, 0, 3); lavabo(o.w, .95, 'x', .8) if 0 else None; suluk(5.4, 1.35) if 0 else None; saksi(5.4, .5, 1, 1); saksi(.35, 4.6, 1, 0); bak(.7, 2.0, 2); bak(2.6, 2.1, 2); K.aplik('y', 3.45); tablo('x', 1.2, 1.25, .8, .6, 2)
@oda
def saglik_m1():
    yeni('saglik-m1', 7.8, 6.4, 2.9, 1.1)
    kabuk(dama('#F4F7F5', '#DCEBE7', .6), '#F2F8F5', '#E6F2EE', lamb=(SGM, .8), cizgi='#DCEBE6', kapi=2.4, kapien=1.3, tabela='POLİKLİNİK')
    resepsiyon(2.1, 4.7, 0, 2.6, 'HASTA KABUL', n=2); K.ekran('y', 2.1, 1.25, 1.5, .8, '#0D5C56', 'SIRA 24', .2, False); artiisim('y', .75, 1.35, .55); [odakapi('y', x, t, '#17A398') for x, t in ((4.3, '1'), (5.5, '2'))]; muayenekose(6.95, 6.25, 0, '#F4C9A0', gorevli=False); ecza('x', 3.2, 1.7); beklesira(4.6, 3.1, 0, 4); beklesira(4.6, 1.2, 0, 4, '#F2B632', (1, 3)); boytarti(.7, 3.1); suluk(7.35, 1.9) if 0 else None; tablo('x', 1.3, 1.3, 1.1, .75, 0); brosur('x', 4.65) if 0 else None; saksi(7.4, .5, 1.2, 1); saksi(.35, .6, 1.1, 2); saksi(3.6, 6.05, 1, 0); bak(1.4, 2.2, 2); bak(3.1, 3.4, 2); bak(6.6, 3.2, 3); K.aplik('y', 4.9)
@oda
def saglik_m2():
    yeni('saglik-m2', 10.0, 8.4, 3.3, 1.2)
    kabuk(tugla('#F1F5F3', '#E3EDEA', '#C3D3CE', 1.0, 1.0, .012, .12, kay=0, benek=.05), '#F3F9F7', '#E8F3F0', lamb=(SGM, .9), kapi=3.2, kapien=1.8, tabela='TIP MERKEZİ', kap='#0D5C56')
    resepsiyon(2.7, 6.4, 0, 3.7, 'HASTA KABUL', n=3); K.ekran('y', 1.7, 1.2, 1.6, .95, '#0D5C56', 'SIRA 108', .2, False); artiisim('y', 3.5, 1.3, .8); K.asansor('y', 5.4); [odakapi('y', x, t, '#17A398') for x, t in ((7.0, '1'), (8.2, '2'), (9.4, '3'))]; ecza('x', 6.6, 1.9, 2.1); K.kasa(8.9, 6.6, 'x', 1.6, SGM, yazi='ECZANE') if 1 else None
    beklesira(5.4, 4.6, 0, 5, otur=(0, 2, 4)); beklesira(5.4, 2.6, 0, 5, '#F2B632', (1, 3)); beklesira(9.6, 3.2, -pi / 2, 4, otur=(1, 3)); K.ekran('x', 4.5, 1.5, 1.5, .9, '#0D5C56', 'DOKTORLAR', .15); oturma(8.0, 1.3, SGM, '#F2B632') if 0 else None; tablo('x', 1.4, 1.4, 1.4, .95, 1); K.kolon(6.4, 8.1) if 0 else None; suluk(.6, 5.0); boytarti(.7, 3.6); K.sandalye(7.7, 1.3, .5, '#5BB8D4'); K.yuvarlak(8.4, 1.4, .35, .36, '#FFFFFF'); K.sandalye(8.9, 1.9, -1.2, '#F28FB0'); [kb((.09, .09, .09), (8.3 + i * .13, 1.35 + (i % 2) * .12, .36), c, .01) for i, c in enumerate(('#E4572E', '#F2B632', '#3568DC'))]
    [saksi(x, y, 1.3, t) for x, y, t in ((9.6, .45, 1), (.45, 2.3, 2), (6.2, 8.05, 0), (6.9, .6, 3))]; bak(1.4, 4.6, 2); bak(2.4, 2.6, 2); bak(1.6, 1.5, 2); bak(7.2, 6.9, 2); bak(8.4, 5.2, 3); bak(3.2, 4.4, 2); [K.aplik('y', x, 1.9) for x in (4.6, 6.4)]
@oda
def saglik_m3():
    yeni('saglik-m3', 12.6, 10.6, 4.8, 1.4)
    kabuk(mermer('#F5F8F6', '#E6F0ED', '#A9CFC7', 1.2), '#F5FAF8', '#EAF4F1', kapi=4.0, kapien=2.4, tabela='ANKA HASTANESİ', kap='#0D5C56', supurge=SGM, bant=None, lamb=(SGM, .9))
    K.galeri(2.6, 1.15); K.camduvar('y', .2, 12.4, 2.9, 4.6); K.camduvar('x', .4, 4.4, 1.05, 4.4); [K.kanepe(x, 9.95, 0, 1.2, SGM, z=2.72, yast='#F2B632') for x in (1.4, 4.6, 7.8)]; [saksi(x, 10.1, 1.1, 1, 2.72) for x in (3.0, 6.2, 9.6)]
    resepsiyon(3.0, 8.3, 0, 4.6, 'HASTA KABUL', n=3); K.ekran('y', 1.6, .95, 1.9, 1.05, '#0D5C56', 'SIRA 412', .24, False); artiisim('y', 4.0, 1.05, .95); [K.asansor('y', x) for x in (6.5, 8.0, 9.5)]; ecza('x', 8.6, 2.2, 2.1); K.kasa(11.3, 8.6, 'x', 1.9, SGM, yazi='ECZANE'); odakapi('x', 6.9, 'ACİL', '#D0402F'); odakapi('x', 5.7, '1', SGM)
    [beklesira(6.2, y, 0, 6, c, t) for y, c, t in ((6.6, SGM, (0, 3, 5)), (4.6, '#F2B632', (1, 4)), (2.6, SGM, (0, 2, 5)))]; oturma(11.0, 2.6, SGM, '#F2B632', hal='#0D5C56'); fiskiye(1.9, 4.6, .95); [bak(x, y, d) for x, y, d in ((1.9, 3.3, 2), (3.3, 4.8, 1))]; oturma(1.9, 1.9, '#F2B632', '#FFFFFF', hal=SGM); suluk(.6, 7.1); boytarti(9.4, 6.6); K.avize(9.4, 9.0, 3.8, 1.25)
    [saksi(x, y, 1.45, t) for x, y, t in ((12.15, .5, 1), (12.15, 4.5, 2), (.5, .5, 1), (4.2, .6, 3), (10.5, 10.1, 0))]; [bak(x, y, d) for x, y, d in ((2.0, 6.7, 2), (4.4, 6.7, 2), (9.0, 5.0, 3), (9.6, 3.2, 1), (8.6, 7.6, 2), (10.2, 6.0, 3), (6.0, 1.6, 2), (8.2, 1.4, 2), (10.6, 9.4, 2))]

if __name__ == '__main__':
    A = sys.argv[1:]; hizli = '--hizli' in A; A = [a for a in A if a[0] != '-']
    for ad in ODA:
        n = ad.replace('_', '-')
        if 'hepsi' in A or n in A or n.split('-')[0] in A:
            try: ODA[ad](); isle(hizli=hizli, yalnizag='--ag' in sys.argv)
            except Exception:
                import traceback; traceback.print_exc()
