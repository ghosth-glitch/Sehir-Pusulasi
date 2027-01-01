"""Hizmet sektörleri (lojistik, turizm, restoran, yazılım) ve otomotivin özel kurgulu sahneleri.

Kullanım: python sahne2.py KARE lojistik:0 otomotiv:2:0,8   (sektör:aşama[:kareler])
Her sahne kendi kadrajını, zeminini ve hareketlerini kurar; ortak araç ve yapı yardımcıları üsttedir."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import sahne as eski
from sahne import WALL, CREAM, DARK, SIGN, pi, fountain, saw, chimney, awning, helipad, house, silo
eski.COL.update(lojistik='#1F7A8C', turizm='#E0785A', restoran='#C7472F', yazilim='#4A56C6')
RENK = eski.COL
GOMLEK = ['#E4572E', '#2A9D8F', '#F2B632', '#5C6BC0', '#D65C94', '#F7F3EA']
K = dict(w=10, hedef=(0, 0, 0), az=-32, yon=-1)  # etkin kadraj; yon: görünen yan cephe (-1 sol, 1 sağ)
YASAK = []  # rastgele ağaç konmayacak dikdörtgenler (x0, x1, y0, y1)

# ---------------------------------------------------------------- kadraj ve zemin
def kadraj(w, hedef, sag=False):
    K.update(w=w, hedef=hedef, az=32 if sag else -32, yon=1 if sag else -1); YASAK.clear()

def ekranda(x, y, z=0, pay=0.):
    a, e = math.radians(K['az']), math.radians(33); X, Y, Z = (p - q for p, q in zip((x, y, z), K['hedef'])); w = K['w']
    return abs(math.cos(a) * X + math.sin(a) * Y) < w / 2 + pay and abs(math.sin(e) * (-math.sin(a) * X + math.cos(a) * Y) + math.cos(e) * Z) < w * .281 + pay

def dis(y, yon, x=0, pay=None):
    """y doğrultusunda kadrajdan tümüyle çıkılan ilk x"""
    pay = 1.3 + K['w'] * .04 if pay is None else pay; x = K['hedef'][0] if x is None else x
    while ekranda(x, y, .3, pay) or abs(x) < 1: x += .25 * yon
    return x

def cim(y0=None, renk='#8FC57A'):
    b = K['w'] * 3; y0 = -b if y0 is None else y0; box((b * 2, b * 2, .5), (0, y0 + b, -.62), mat(renk, 1.), 0)
    rnd = random.Random(9)
    for i in range(16):
        x, y = rnd.uniform(-b / 4, b / 4), rnd.uniform(-b / 5, b / 3)
        if y > y0 + 2: cyl(rnd.uniform(.6, 1.6), .02, (x, y, -.13 + i * .0012), mat('#A3D08A' if i % 2 else '#84BC70', 1.), seg=24, bevel=0)

def yol(y, x0=None, x1=None, kaldirim=True):
    b = K['w'] * 1.6; x0 = -b if x0 is None else x0; x1 = b if x1 is None else x1; L, X = x1 - x0, (x0 + x1) / 2
    box((L, 2.7, .06), (X, y, -.13), mat('#56636A', .95), 0); t = Toplu(); n = int(L)
    for i in range(n): t.kutu((.5, .06, .01), (x0 + .5 + i, y, -.07), mat('#E9EEF0', .8))
    t.koy(); YASAK.append((x0, x1, y - 2.2, y + 2.4))
    if kaldirim: box((L, .75, .1), (X, y + 1.72, -.12), mat('#D8D3C8', .9), .02); box((L, .08, .12), (X, y + 1.36, -.12), mat('#F4F1EA', .9), .015); box((L, .6, .1), (X, y - 1.65, -.12), mat('#D8D3C8', .9), .02)

def yol_dik(x, y0, y1, w=2.7):
    box((w + .9, y1 - y0, .1), (x, (y0 + y1) / 2, -.121), mat('#D8D3C8', .9), 0); box((w, y1 - y0 + .4, .062), (x, (y0 + y1) / 2, -.079), mat('#56636A', .95), 0); t = Toplu()
    for i in range(int(y1 - y0)): t.kutu((.06, .5, .01), (x, y0 + .7 + i, -.017), mat('#E9EEF0', .8))
    t.koy(); YASAK.append((x - w / 2 - .6, x + w / 2 + .6, y0, y1)); box((w, .95, .06), (x, y0 + .38, -.052), mat('#56636A', .95), 0)

def avlu(x, y, w, d, renk='#DDD3C2', cizgi='#CABFAC', ara=1., z=0.):
    """Taş döşeli arsa; üst yüzü z=-.04"""
    box((w, d, .06), (x, y, -.1 + z), mat(renk, .95), .02); t = Toplu(); n = max(1, int(w / ara)); m = max(1, int(d / ara)); YASAK.append((x - w / 2 - .5, x + w / 2 + .5, y - d / 2 - .5, y + d / 2 + .3))
    if cizgi:
        for i in range(1, n): t.kutu((.025, d, .008), (x - w / 2 + i * w / n, y, -.043 + z), mat(cizgi, .95))
        for i in range(1, m): t.kutu((w, .025, .008), (x, y - d / 2 + i * d / m, -.043 + z), mat(cizgi, .95))
        t.koy()

def bosta(x, y, r=.5): return not any(a - r < x < b + r and c - r < y < d + r for a, b, c, d in YASAK)

def cevre(ev=5, agac=12, sehir=False, seed=1, arka=6., on=True, cam=.5, kar=None):
    """Arka plan: evler ya da şehir blokları, rastgele ağaç ve çalılar (yasak alanlar dışında)"""
    rnd = random.Random(seed); w = K['w']; kon = 0; dene = 0
    hc = ['#C65B4A', '#4B8F8C', '#D9A23B', '#7A6FB0', '#B5654A']
    while kon < ev and dene < 400:
        dene += 1; x, y = rnd.uniform(-w, w), rnd.uniform(arka, arka + w * .8); r = 1.7 if sehir else 1.5
        if not ekranda(x, y, .5, 1.2) or not bosta(x, y, r): continue
        if sehir:
            a, b = rnd.uniform(2.0, 2.8), rnd.uniform(2.0, 2.6); bina(x, y, a, b, rnd.randint(3, 4 + int(w / 7)), rnd.choice(['#A9B4B8', '#B8A894', '#9FB3AE', '#C2A58E']), rnd.choice(['#E3E0D8', '#D9D2C4', '#CFD6D6', '#E6D8C6']), cols=3, seed=kon + 40, lit=.15)
        else: house(x, y, hc[kon % 5], 1 + .12 * (kon % 3))
        YASAK.append((x - r, x + r, y - r, y + r)); kon += 1
    kon = dene = 0
    while kon < agac and dene < 600:
        dene += 1; x, y = rnd.uniform(-w, w), rnd.uniform(-w * .9, w * 1.2)
        if y < K['hedef'][1] and rnd.random() < .5: continue
        if not ekranda(x, y, .5, .8) or not bosta(x, y, .6): continue
        tree(x, y, rnd.uniform(1.1, 1.7), 1 if rnd.random() < cam else 0, rnd.random()); YASAK.append((x - .3, x + .3, y - .3, y + .3)); kon += 1
    for i in range(int(agac * 1.2)):
        x, y = rnd.uniform(-w, w), rnd.uniform(-w * .9, w * .4)
        if ekranda(x, y, 0, .3) and bosta(x, y, .3): bush(x, y, 1.1, flower=rnd.choice([None, '#F4A6C6', '#F7D070', '#FFFFFF']))

class Toplu:
    """Çok sayıda küçük kutuyu tek örgüde toplar (pencere, raf, çizgi...)"""
    def __init__(s): s.v, s.f, s.i, s.m = [], [], [], []
    def kutu(s, b, l, m, rz=0.):
        n = len(s.v); hx, hy = b[0] / 2, b[1] / 2; c, q = math.cos(rz), math.sin(rz)
        for z in (0, b[2]):
            for x, y in ((-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy)): s.v.append((l[0] + x * c - y * q, l[1] + x * q + y * c, l[2] + z))
        s.f += [tuple(n + j for j in a) for a in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]
        if m not in s.m: s.m.append(m)
        s.i += [s.m.index(m)] * 6
    def koy(s, parent=None, loc=(0, 0, 0)):
        if not s.v: return empty(loc)
        me = bpy.data.meshes.new('toplu'); me.from_pydata(s.v, [], s.f); [me.materials.append(m) for m in s.m]; me.polygons.foreach_set('material_index', s.i); me.update()
        return link('toplu', me, None, loc, parent=parent)

# ---------------------------------------------------------------- hareket
def yumusat(pts, r=.9, kapali=False):
    """Köşeleri yuvarlatılmış nokta dizisi"""
    P = [Vector((*p, 0)) if len(p) == 2 else Vector(p) for p in pts]; n = len(P); S = []
    for i, p in enumerate(P):
        if not kapali and i in (0, n - 1): S.append(p); continue
        a, b = P[i - 1], P[(i + 1) % n]; q = min(r, (a - p).length * .49, (b - p).length * .49)
        if q < .08: S.append(p); continue
        A, B = p + (a - p).normalized() * q, p + (b - p).normalized() * q; S += [(1 - u) ** 2 * A + 2 * u * (1 - u) * p + u * u * B for u in (j / 10 for j in range(11))]
    if kapali: S.append(S[0].copy())
    return S

def kaydir(S, m, kapali=True):
    """Diziyi yanlamasına m kadar öteler"""
    n = len(S); o = []
    for i, p in enumerate(S[:-1] if kapali else S):
        d = (S[(i + 1) % (n - 1)] - S[i - 1 if i else n - 2]) if kapali else (S[min(i + 1, n - 1)] - S[max(i - 1, 0)]); d.z = 0; d.normalize(); o.append(p + Vector((-d.y, d.x, 0)) * m)
    return o + ([o[0].copy()] if kapali else [])

def serit(S, en, c, z=-.06, atla=0, kalin=0.):
    """Nokta dizisi boyunca yassı şerit (yol, pist, ray); atla: kesikli çizgi"""
    kap = (S[0] - S[-1]).length < .01; a, b = kaydir(S, en / 2, kap), kaydir(S, -en / 2, kap); v, f = [], []
    for i in range(len(S) - 1):
        if atla and (i // atla) % 2: continue
        n = len(v); q = [a[i], b[i], b[i + 1], a[i + 1]]; v += [(p.x, p.y, p.z + z) for p in q]; f.append((n, n + 1, n + 2, n + 3))
        if kalin: v += [(p.x, p.y, p.z + z - kalin) for p in q]; f += [(n + 4, n + 7, n + 6, n + 5), (n, n + 4, n + 5, n + 1), (n + 3, n + 2, n + 6, n + 7)]
    me = bpy.data.meshes.new('serit'); me.from_pydata(v, [], f); me.materials.append(mat(c, .9)); me.update(); return link('serit', me, None)

def kerb(S, m):
    """Pist kenarı kırmızı-beyaz bordür"""
    for s in (-1, 1):
        k = kaydir(S, s * m)
        for j, c in ((0, '#D0402F'), (1, '#FFFFFF')): serit(k[j:], .24, c, -.075, 1) if j == 0 else serit(k[1:], .24, c, -.075, 1)

def yolcu(o, pts, r=.9, k=1., ph=0., kapali=False, dingil=.45, hiz=None, z=-.07, egim=False):
    """Köşeleri yumuşatılmış çizgi boyunca ilerleme. k: döngü başına tur; hiz(u): zaman eğrisi. Boyu döndürür."""
    S = yumusat(pts, r, kapali)
    D = [0.]
    for a, b in zip(S, S[1:]): D.append(D[-1] + (b - a).length)
    L = D[-1]
    def yer(s):
        if kapali: s %= L
        if s <= 0: return S[0] + (S[1] - S[0]).normalized() * s
        if s >= L: return S[-1] + (S[-1] - S[-2]).normalized() * (s - L)
        j = next(j for j in range(1, len(D)) if D[j] >= s); g = D[j] - D[j - 1]
        return S[j - 1].lerp(S[j], (s - D[j - 1]) / g if g else 0)
    if o is None: return L
    def f(t):
        u = (k * t + ph) % 1; s = L * (hiz(u) if hiz else u); p = yer(s); d = yer(s + dingil) - yer(s - dingil)
        o.location = (p.x, p.y, p.z + z); o.rotation_euler[2] = math.atan2(d.y, d.x)
        if egim: o.rotation_euler[1] = -math.atan2(d.z, math.hypot(d.x, d.y))
    anim(f); return L

def kervan(yap, n, pts, ph=0., teker=.14, **kw):
    """n eş araç aynı yolda; her biri döngü sonunda öndekinin yerine geçer (yavaş ama dikişsiz)"""
    L = yolcu(None, pts, **{a: b for a, b in kw.items() if a in ('r', 'kapali')})
    for i in range(n): yolcu(yap(max(1, round(L / n / TAU / teker))), pts, k=1 / n, ph=(i + ph) / n, **kw)

def trafik(y, sag=(), sol=(), n=1, ph=.1):
    """sag: +x yönüne giden araç üreticileri (alt şerit), sol: -x"""
    for lst, yo, d in ((sag, y - .65, 1), (sol, y + .65, -1)):
        a, b = dis(yo, -d), dis(yo, d)
        for j, yap in enumerate(lst): kervan(yap, n, ((a, yo), (b, yo)), ph=(j / len(lst) + ph + (.37 if d < 0 else 0)) % 1)

def nabiz(o, a=.25, k=1, ph=0.):
    s = tuple(o.scale)
    def f(t): q = 1 + a * math.sin(TAU * (k * t + ph)); o.scale = tuple(x * q for x in s)
    anim(f)

def gez(a, b, i=0, ph=0., **kw):
    q = person((*a, 0), GOMLEK[i % 6], pants=['#2F4858', '#6B4E3D', '#39424E'][i % 3], skin=i, hair=i, walk=4, ph=ph, **kw); patrol(q, (*a, 0), (*b, 0), ph); return q

def lamp(x, y): eski.lamp(x, y + .16)  # direk, yürüyenlerin hattının dışında kalır

def yayalar(y, n, seed=0, x0=None, x1=None):
    rnd = random.Random(seed); w = K['w']; x0 = -w * .4 if x0 is None else x0; x1 = w * .4 if x1 is None else x1
    for i in range(n):
        x = x0 + (x1 - x0) * (i + rnd.random() * .6) / n; d = 1.1 + rnd.random() * .6; gez((x, y - .22 + rnd.uniform(-.08, .08)), (x + d, y - .22 + rnd.uniform(-.08, .08)), i + seed, rnd.random())

def oturan(loc, gomlek, rot=0, i=0, yazar=False, scale=1, **kw):
    """Oturan insan; yazar: klavyede, değilse yemek/sohbet"""
    n = len(ANIM); e = person(loc, gomlek, rot, skin=i, hair=i, scale=scale, **kw); del ANIM[n:]; kol = set(e['arms'])
    for c in e.children:
        if c.type != 'EMPTY': continue
        if c.name in kol: c.rotation_euler[0] = -1.0 if yazar else -.75; swing(c, .12 if yazar else .25, 4 if yazar else 1, i * .3 + (.5 if c.location[0] > 0 else 0), 0)
        else: c.rotation_euler[0] = -1.35; c.scale = (1, 1, .75)
    swing(e, .05, 1, i * .23, 2); return e

def tasiyan(a, b, i=0, ph=0., yuk='#C99C67', **kw):
    q = gez(a, b, i, ph, **kw); box((.34, .28, .28), (0, -.3, .42), mat(yuk, .85), .02, parent=q); box((.08, .285, .285), (0, -.3, .42), mat('#F3E3C2', .7), .003, parent=q); kol = [bpy.data.objects[n] for n in q['arms']]
    def f(t):
        for k in kol: k.rotation_euler[0] = -.95  # kutuyu iki eliyle önde tutar
    anim(f); return q

# ---------------------------------------------------------------- süsleme
def tabela(s, x, y, z, size=.4, zemin=DARK, yazi='#FFD25A', w=None, rz=0., parent=None, emit=.25):
    """Ön yüzü -y'ye bakan tabela; z: alt kenar"""
    e = empty((x, y, z), (0, 0, rz), parent); w = w or len(s) * size * .5 + size * .9; box((w, .12, size * 1.42), (0, 0, 0), mat(zemin, .5), .05, parent=e); text(s, size, (0, -.075, size * .72), mat(yazi, .6, emit=emit), parent=e); return e

def bayrak(x, y, h, c, z=0., ph=0., s=1.):
    cyl(.03 * s, h, (x, y, z), mat('#E9EEF0', .3, .5), seg=8); ball(.06 * s, (x, y, z + h), mat('#F1C453', .3, .8), sub=2); p = empty((x, y, z + h - .42 * s), (0, 0, -.35), scale=s)
    for i in range(4): box((.24, .02, .38), (.12, 0, 0), mat(c if i % 2 == 0 or c == '#FFFFFF' else c, .7), .0, parent=p); swing(p, .3, 2, ph - i * .16, 2); p = empty((.235, 0, 0), parent=p)

def flama(a, b, n=12, renk=('#D0402F', '#F2B632', '#3568DC', '#FFFFFF'), sark=.5, isik=False):
    a, b = Vector(a), Vector(b); d = b - a; rz = math.atan2(d.y, d.x); once = a
    for i in range(1, n + 1):
        u = i / n; p = a + d * u; p.z -= sark * 4 * u * (1 - u); q = p - once
        link('tel', _tel(), mat('#3A4649'), once, (0, math.atan2(math.hypot(q.x, q.y), q.z), rz), (1, 1, q.length)); m = (p + once) / 2; once = p
        if isik: nabiz(ball(.055, (m.x, m.y, m.z - .06), mat('#FFE9A8', emit=3), sub=2), .3, 1, i * .5)
        else: o = empty(m, (0, 0, rz)); prism(((-.1, 0), (.1, 0), (0, -.26)), .012, (0, 0, 0), mat(renk[i % len(renk)], .7), 0, parent=o); swing(o, .45, 1, i * .13, 0)
def _tel():
    import lib
    return lib._get(('tel',), lambda bm: (bmesh.ops.create_cone(bm, cap_ends=False, segments=5, radius1=.012, radius2=.012, depth=1), bmesh.ops.translate(bm, vec=(0, 0, .5), verts=bm.verts)))

def ekran(x, y, z, w, h, c, tur='grafik', rz=0., parent=None):
    """Hareketli dijital pano"""
    e = empty((x, y, z), (0, 0, rz), parent); box((w, .14, h), (0, 0, 0), mat('#16232B', .3, .2), .04, parent=e); box((w * .92, .02, h * .86), (0, -.075, h * .07), mat('#17305A' if c != RENK['yazilim'] else '#1A2350', .3, emit=.6), .0, parent=e)
    n = 6
    if tur == 'grafik':
        for i in range(n):
            o = box((w * .09, .02, h * .55), (-w * .36 + i * w * .145, -.09, h * .14), mat([c, '#FFC42E', '#5AD1C8'][i % 3], .4, emit=1.1), 0, parent=e)
            def f(t, o=o, i=i): o.scale[2] = .35 + i * .09 + .22 * math.sin(TAU * (t + i * .21))
            anim(f)
        box((w * .5, .02, h * .07), (-w * .14, -.09, h * .8), mat('#FFFFFF', emit=1), 0, parent=e)
    else:
        for i in range(4):
            o = box((w * .8, .02, h * .15), (0, -.09, 0), mat([c, '#FFC42E', '#5AD1C8', '#FF7A7A'][i], .4, emit=1.0), 0, parent=e)
            def f(t, o=o, i=i):
                u = (t + i / 4) % 1; o.location[2] = h * (.08 + .72 * u); q = min(1, u * 8, (1 - u) * 8); o.scale = (q * (.5 + .5 * ((i * 7) % 4) / 3) + .001, 1, q + .001)
            anim(f)
    return e

def kivilcim(x, y, z, n=9, parent=None, ph=0., s=1.):
    m = mat('#FFC860', emit=7); nabiz(ball(.06 * s, (x, y, z), mat('#FFF3D0', emit=9), sub=2, parent=parent), .7, 6, ph)
    for i in range(n):
        o = ball(.022 * s, (x, y, z), m, sub=1, parent=parent); a = i * 2.4
        def f(t, o=o, i=i, a=a):
            u = (t * 3 + i / n + ph) % 1; o.location = (x + .45 * s * u * math.cos(a), y - .3 * s * u * abs(math.sin(a)), z + s * (.5 * u - .95 * u * u)); q = .022 * s * (1 - u) + .001; o.scale = (q,) * 3
        anim(f)

def pervane(x, y, z, r=.4, tur=4, parent=None, c='#59676B'):
    cyl(r * 1.12, .12, (x, y, z), mat('#C9D2D4', .5, .3), seg=24, parent=parent); cyl(r, .02, (x, y, z + .115), mat('#27353A', .8), parent=parent, bevel=0); e = empty((x, y, z + .15), parent=parent)
    for i in range(3): box((r * 1.85, r * .28, .02), (0, 0, 0), mat(c if i else '#F2F5F5', .5), .0, (.25, 0, i * pi / 3), e)
    spin(e, tur)

def palmiye(x, y, s=1., ph=0., z=0.):
    e = empty((x, y, z), scale=s); g = mat('#A67B50', .9); p = e
    for i in range(6): cyl(.09 - i * .006, .34, (0, 0, 0), g, r2=.075 - i * .006, seg=10, parent=p); p = empty((0, 0, .32), (0, .07, 0), p)
    for i in range(8):
        a = empty((0, 0, 0), (0, 0, i * TAU / 8 + .2), p)
        for j, (l, eg) in enumerate(((.5, -.25), (.48, .35), (.4, .95))): b = empty(((0, .47, .87)[j], 0, (0, .12, -.04)[j]), (0, eg, 0), a); box((l, .2 - j * .04, .03), (l / 2, 0, 0), mat('#3F9A54' if i % 2 else '#57B065', .8), .015, parent=b)
    for i in range(3): ball(.07, (.1 * math.cos(i * 2.1), .1 * math.sin(i * 2.1), -.05), mat('#7A4E2C', .7), sub=2, parent=p)
    swing(e, .035, 1, ph, 1); return e

def semsiye(x, y, c, s=1., z=0., ph=0.):
    e = empty((x, y, z), scale=s); cyl(.03, 1.25, (0, 0, 0), mat('#F2EDE2', .6), seg=8, parent=e)
    for i in range(8):
        a = empty((0, 0, 1.32), (0, 0, i * TAU / 8), e); _dilim(a, mat(c if i % 2 else '#FFFFFF', .7))
    ball(.05, (0, 0, 1.33), mat('#F1C453', .3, .8), sub=2, parent=e); swing(e, .03, 1, ph, 1); return e
def _dilim(p, m):
    import lib
    def f(bm): a = TAU / 16; vs = [bm.verts.new(v) for v in ((0, 0, 0), (.8 * math.cos(a), -.8 * math.sin(a), -.32), (.86, 0, -.3), (.8 * math.cos(a), .8 * math.sin(a), -.32))]; bm.faces.new(vs)
    return link('dilim', lib._get(('dilim',), f), m, parent=p)

def sezlong(x, y, c='#FFFFFF', rz=0., i=None, z=0.):
    e = empty((x, y, z), (0, 0, rz)); box((.42, .95, .07), (0, 0, .16), mat(c, .7), .025, parent=e); box((.42, .5, .07), (0, .62, .16), mat(c, .7), .025, (.7, 0, 0), e)
    for a in (-.16, .16):
        for b in (-.38, .38): box((.04, .04, .17), (a, b, 0), mat('#B98A56', .8), .005, parent=e)
    if i is not None: q = empty((0, .3, .32), (-1.25, 0, 0), e); n = len(ANIM); person((0, 0, -.35), GOMLEK[i % 6], 0, skin=i, hair=i, scale=.9, parent=q)

def masa(x, y, c, kisi=2, i=0, s=1., z=0., sem=True):
    e = empty((x, y, z), scale=s); cyl(.42, .05, (0, 0, .5), mat('#FFFFFF', .6), parent=e); cyl(.43, .12, (0, 0, .42), mat(c, .8), parent=e); cyl(.04, .5, (0, 0, 0), mat('#4A3B30', .7), seg=10, parent=e); cyl(.2, .04, (0, 0, 0), mat('#4A3B30', .7), parent=e)
    for j in range(kisi):
        a = TAU * j / kisi + .5 + i; d = .74; X, Y = d * math.cos(a), d * math.sin(a); box((.32, .32, .06), (X, Y, .24), mat('#A87848', .8), .02, (0, 0, a), e); box((.05, .32, .36), (X * 1.2, Y * 1.2, .26), mat('#A87848', .8), .015, (0, 0, a), e); cyl(.03, .25, (X, Y, 0), mat('#4A3B30', .7), seg=6, parent=e)
        oturan((X, Y, .02), GOMLEK[(i + j) % 6], a - pi / 2, i + j, parent=e, scale=.92); X, Y = .25 * math.cos(a), .25 * math.sin(a); cyl(.11, .02, (X, Y, .55), mat('#F2EDE2', .4), parent=e, bevel=.005); ball(.06, (X, Y, .58), mat(['#C7472F', '#E0A23B', '#6BAA4B'][(i + j) % 3], .7), (1, 1, .6), e, 2)
    if sem: semsiye(0, 0, c, 1.15, ph=i * .3).parent = e

def cit(x0, y0, x1, y1, c='#FFFFFF', h=.42, ara=.22):
    t = Toplu(); d = Vector((x1 - x0, y1 - y0)); L = d.length; rz = math.atan2(d.y, d.x); n = int(L / ara)
    for i in range(n + 1): t.kutu((.07, .04, h), (x0 + d.x * i / n, y0 + d.y * i / n, 0), mat(c, .7), rz)
    for z in (.12, h - .12): t.kutu((L, .03, .05), ((x0 + x1) / 2, (y0 + y1) / 2, z), mat(c, .7), rz)
    t.koy()

def saksi(x, y, c='#F4A6C6', s=1., z=0.):
    box((.7 * s, .28 * s, .26 * s), (x, y, z), mat('#B5654A', .8), .03)
    for i in range(6): ball(.1 * s, (x + (-.27 + i * .108) * s, y + (.05 if i % 2 else -.04) * s, z + .31 * s), mat(c if i % 2 else '#5FAE55', .8), sub=2)

def koli(x, y, n=5, z=0., s=1., parent=None, seed=0):
    rnd = random.Random(seed + n); e = empty((x, y, z), scale=s, parent=parent); box((.9, .7, .1), (0, 0, 0), mat('#B98A56', .9), .02, parent=e)
    for i in range(n): k = i // 4; X = -.21 + .42 * (i % 2) + (.1 if k else 0); Y = .16 - .32 * (i // 2 % 2); c = ['#C99C67', '#D9B07C', '#B98850'][rnd.randint(0, 2)]; box((.38, .29, .3), (X, Y, .1 + k * .3), mat(c, .85), .02, (0, 0, rnd.uniform(-.1, .1)), e); box((.07, .295, .305), (X, Y, .1 + k * .3), mat(['#1F7A8C', '#F2E3C2', '#E4572E'][rnd.randint(0, 2)], .6), .002, parent=e)
    return e

def amblem(sec, loc, s=1., don=True):
    """Sektörün çatı heykeli"""
    e = empty(loc, scale=s); c = RENK[sec]
    if sec == 'lojistik':
        box((1.0, .9, .8), (0, 0, 0), mat('#D2A066', .8), .05, parent=e); box((.2, .92, .82), (0, 0, -.005), mat(c, .5), .02, parent=e); box((.3, .02, .22), (-.28, -.46, .12), mat('#FFFFFF', .6), .004, parent=e)
        prism(((0, .32), (.16, .12), (.06, .12), (.06, -.1), (-.06, -.1), (-.06, .12), (-.16, .12)), .02, (.3, -.46, .4), mat('#5A3F27', .7), 0, parent=e)
    elif sec == 'turizm':
        box((1.1, .42, .78), (0, 0, .06), mat(c, .5), .1, parent=e)
        for x in (-.34, .34): box((.1, .44, .8), (x, 0, .05), mat('#8A4632', .6), .02, parent=e)
        torus(.17, .045, (0, 0, .88), mat('#5A3222', .6), (pi / 2, 0, 0), e); cyl(.13, .02, (.08, -.215, .5), mat(SIGN, .5), rot=(pi / 2, 0, 0), parent=e, bevel=0); cyl(.09, .02, (-.14, -.215, .3), mat('#4FB3C9', .5), rot=(pi / 2, 0, 0), parent=e, bevel=0)
    elif sec == 'restoran':
        cyl(.72, .07, (0, 0, 0), mat('#E8ECEC', .2, .8), parent=e); d = empty((0, 0, .08), parent=e); ball(.58, (0, 0, 0), mat('#DDE4E5', .15, .85), (1, 1, .86), d); ball(.09, (0, 0, .55), mat('#F1C453', .3, .8), sub=2, parent=d); cyl(.6, .06, (0, 0, 0), mat(c, .5), parent=d); bob(d, .07, 1)
    elif sec == 'yazilim':
        box((1.7, .2, 1.05), (0, 0, .3), mat('#1B2140', .3), .08, parent=e); box((1.54, .02, .88), (0, -.105, .39), mat('#2B3AA8', .4, emit=.6), 0, parent=e); text('</>', .72, (0, -.13, .85), mat('#FFFFFF', emit=1.4), parent=e); cyl(.06, .3, (0, 0, 0), mat('#C9D2D4', .3, .6), parent=e); cyl(.35, .05, (0, 0, 0), mat('#C9D2D4', .3, .6), parent=e)
    else:
        cyl(.8, .12, (0, 0, 0), mat('#E8ECEC', .3, .5), parent=e); o = oto(c, 'spor', e); o.location[2] = .12
    if don: swing(e, .5, 1, 0, 2)
    return e

# ---------------------------------------------------------------- araçlar (burun +x)
def far(e, x, y, z, x2):
    for s in (-1, 1): ball(.05, (x, s * y, z), mat('#FFF3C9', emit=2), sub=2, parent=e); ball(.045, (x2, s * y, z + .02), mat('#D83A2E', emit=1), sub=2, parent=e)

def oto(c, tip='sedan', parent=None, k=0, boya=.22):
    e = empty(parent=parent); m = mat(c, boya); g = mat('#22343B', .08)
    L, H, kab, ky = {'sedan': (1.36, .23, ((-.5, 0), (.36, 0), (.1, .25), (-.32, .25)), .33), 'suv': (1.34, .3, ((-.62, 0), (.34, 0), (.16, .3), (-.56, .3)), .4), 'spor': (1.42, .18, ((-.5, 0), (.4, 0), (.02, .2), (-.22, .2)), .29), 'mini': (1.1, .25, ((-.48, 0), (.32, 0), (.14, .28), (-.42, .28)), .35)}[tip]
    box((L, .6, H), (0, 0, .13), m, .09, parent=e); prism(kab, .5, (0, 0, ky), g, .03, parent=e); a, b = kab[3][0], kab[2][0]; box((b - a + .04, .5, .05), ((a + b) / 2, 0, ky + kab[2][1] - .02), m, .02, parent=e)
    for y in (-.247, .247): box((.05, .02, kab[2][1]), ((a + b) / 2, y, ky), m, 0, parent=e)
    box((.04, .5, .07), (L / 2 - .01, 0, .13), mat('#2A3336', .5), .01, parent=e); box((.03, .26, .06), (L / 2, 0, .23), mat('#C9D2D4', .3, .7), .005, parent=e); far(e, L / 2 - .03, .21, .26, -L / 2 + .02)
    if tip == 'spor': box((.12, .6, .03), (-.62, 0, .46), m, .01, parent=e); [box((.04, .03, .14), (-.62, s, .33), m, .005, parent=e) for s in (-.2, .2)]; box((L * .98, .12, .01), (0, 0, .31), mat('#FFFFFF', .4), 0, parent=e)
    if tip == 'suv': [box((.7, .03, .03), (-.2, s, .72), mat('#2A3336', .4), .008, parent=e) for s in (-.2, .2)]
    for x in (-L * .3, L * .3):
        for y in (-.27, .27): wheel(x, y, .14, e, k)
    return e
def taksi(k=0): e = oto('#F6B91A', 'sedan', k=k); box((.16, .3, .1), (-.1, 0, .57), mat('#FFFFFF', emit=.8), .02, parent=e); return e

def kamyonet(c, k=0, kasa='#FFFFFF'):
    e = empty(); prism(((-.85, 0), (.84, 0), (.84, .22), (.52, .62), (.44, .66), (-.85, .66)), .66, (0, 0, .14), mat(kasa, .3), .06, parent=e); prism(((.47, 0), (.76, 0), (.5, .26), (.47, .26)), .67, (.04, 0, .4), mat('#22343B', .08), .01, parent=e); box((.02, .5, .22), (.67, 0, .43), mat('#22343B', .08), 0, (0, -.88, 0), e)
    box((1.7, .672, .16), (0, 0, .28), mat(c, .4), .01, parent=e); box((.42, .675, .3), (-.4, 0, .44), mat(c, .4), .01, parent=e); far(e, .83, .22, .3, -.85)
    for x in (-.5, .5):
        for y in (-.3, .3): wheel(x, y, .15, e, k)
    return e
def kamyon(c, kasa='#FBFBF7', serit=None): return lambda k=0: truck(c, kasa, k=k, stripe=serit or c)

def cekici(c, parent=None, k=0):
    e = empty(parent=parent); d = mat('#39474A', .6); box((1.3, .44, .1), (-.1, 0, .2), d, .03, parent=e); box((.62, .68, .74), (.28, 0, .22), mat(c, .25), .1, parent=e); box((.1, .58, .26), (.56, 0, .6), mat('#22343B', .1), .03, parent=e); box((.3, .69, .2), (.32, 0, .64), mat('#22343B', .1), .02, parent=e)
    box((.4, .6, .16), (.18, 0, .95), mat(c, .25), .07, parent=e); far(e, .59, .24, .34, -.7)
    for s in (-1, 1): cyl(.035, .95, (-.1, s * .3, .2), mat('#D5DBDC', .2, .8), seg=8, parent=e); wheel(.34, s * .32, .16, e, k); wheel(-.45, s * .32, .16, e, k)
    return e
def dorse(c, kasa='#FBFBF7', parent=None, k=0, L=3.0):
    e = empty(parent=parent); box((L, .74, .95), (-L / 2, 0, .36), mat(kasa, .5), .04, parent=e); box((L + .01, .75, .22), (-L / 2, 0, .62), mat(c, .5), .01, parent=e); box((L, .4, .1), (-L / 2, 0, .26), mat('#39474A', .6), .02, parent=e)
    for x in (.35, .7):
        for y in (-.32, .32): wheel(-L + x, y, .16, e, k)
    return e
def tir(c, kasa='#FBFBF7', k=0, L=3.0): e = empty(); cekici(c, e, k).location = (L / 2 + .35, 0, 0); dorse(c, kasa, e, k, L).location = (L / 2 + .15, 0, 0); return e
def tirla(c, kasa='#FBFBF7', L=3.0): return lambda k=0: tir(c, kasa, k, L)

def moto(c, k=0, i=0, surucu=True):
    e = empty(); d = mat('#2A3336', .5); m = mat(c, .3)
    for x in (-.36, .36): wheel(x, 0, .15, e, k)
    box((.5, .16, .12), (-.02, 0, .2), d, .04, parent=e); box((.44, .2, .14), (-.16, 0, .32), m, .05, parent=e); box((.1, .26, .4), (.26, 0, .2), m, .04, (0, -.3, 0), e); cyl(.02, .42, (.2, -.21, .62), d, rot=(-pi / 2, 0, 0), seg=8, parent=e); ball(.05, (.34, 0, .52), mat('#FFF3C9', emit=2), sub=2, parent=e)
    box((.36, .4, .36), (-.42, 0, .46), mat(c, .5), .04, parent=e); box((.365, .405, .08), (-.42, 0, .6), mat('#FFFFFF', .6), .01, parent=e)
    if surucu: oturan((-.1, 0, .16), GOMLEK[i % 6], pi / 2, i, hat=c, parent=e, scale=.86)
    return e

def otobus(c, k=0, ust='#FFFFFF'):
    e = empty(); box((3.0, .8, .95), (0, 0, .16), mat(ust, .3), .1, parent=e); box((3.02, .81, .24), (0, 0, .24), mat(c, .3), .03, parent=e); box((2.7, .815, .34), (-.08, 0, .58), mat('#22343B', .08), .02, parent=e); box((.04, .7, .5), (1.49, 0, .48), mat('#22343B', .08), .01, parent=e); box((1.2, .5, .1), (-.3, 0, 1.1), mat('#D5DBDC', .5), .03, parent=e); far(e, 1.49, .28, .28, -1.49)
    for x in (-.95, .95):
        for y in (-.37, .37): wheel(x, y, .17, e, k)
    return e

def tasiyici(c, k=0, renkler=('#3568DC', '#F2B632', '#E9EDEE', '#D0402F', '#4B8F8C')):
    """Araç taşıyıcı tır"""
    e = empty(); cekici(c, e, k).location = (2.0, 0, 0); m = mat('#59676B', .5, .4); box((3.6, .7, .08), (-.1, 0, .3), m, .01, parent=e); box((3.6, .7, .06), (-.1, 0, 1.0), m, .01, parent=e)
    for x in (-1.85, -.1, 1.6):
        for y in (-.35, .35): box((.07, .05, .8), (x, y, .3), mat(c, .5), .01, parent=e)
    for i, r in enumerate(renkler): o = oto(r, ('sedan', 'suv', 'mini')[i % 3], e); o.location = ((-1.05, .75)[i % 2] if i < 2 else -1.25 + (i - 2) * 1.2, 0, .3 if i < 2 else .98); o.scale = (.86,) * 3
    for x in (-1.6, -1.2):
        for y in (-.32, .32): wheel(x, y, .16, e, k)
    return e

def ucak(c, s=1., parent=None, yolcu_=True, teker=True):
    e = empty(parent=parent, scale=s); w = mat('#F7F8F6', .25); m = mat(c, .3); g = mat('#22343B', .08)
    cyl(.45, 3.9, (-1.9, 0, .95), w, rot=(0, pi / 2, 0), seg=28, parent=e, bevel=0); ball(.45, (2.0, 0, .95), w, (1.7, 1, 1), e); cyl(.45, 1.6, (-1.9, 0, .95), w, r2=.12, rot=(0, -pi / 2 + .09, 0), parent=e, bevel=.02)
    ball(.3, (2.33, 0, 1.12), g, (1, .95, .55), e); box((3.8, .915, .1), (-.05, 0, .82), m, .01, parent=e)
    if yolcu_: t = Toplu(); [t.kutu((.1, .9, .1), (-1.75 + i * .26, 0, 1.03), g) for i in range(14)]; t.koy(e)
    prism(((-3.45, 0), (-2.4, 0), (-3.05, 1.15), (-3.5, 1.15)), .1, (0, 0, 1.2), m, .02, parent=e)
    prism(((.75, 0), (-.95, 3.1), (-1.45, 3.1), (-.75, 0), (-1.45, -3.1), (-.95, -3.1)), .1, (0, 0, .78), w, .02, (pi / 2, 0, 0), e); prism(((-2.7, 0), (-3.25, 1.1), (-3.6, 1.1), (-3.35, 0), (-3.6, -1.1), (-3.25, -1.1)), .08, (0, 0, 1.15), w, .02, (pi / 2, 0, 0), e)
    for y in (-1.25, 1.25): cyl(.23, .85, (-.45, y, .5), m, rot=(0, pi / 2, 0), seg=18, parent=e); cyl(.19, .02, (.41, y, .5), mat('#27353A', .6), rot=(0, pi / 2, 0), seg=18, parent=e, bevel=0)
    for y in (-3.05, 3.05): box((.3, .05, .26), (-1.25, y, .8), m, .02, parent=e)
    if teker: [(cyl(.03, .5, (x, y, .15), mat('#8A979A', .4, .6), seg=8, parent=e), wheel(x, y, .16, e)) for x, y in ((1.5, 0), (-.7, .35), (-.7, -.35))]
    return e

def govde(L, W, H, c, z=0., parent=None, burun=.24, dar=.8, loc=(0, 0)):
    """Gemi gövdesi; güverte z+H"""
    import lib
    def f(bm):
        n = 10; ust, alt = [], []
        pr = [(-L / 2, -W / 2)] + [(L / 2 - L * burun * (1 - i / n), -W / 2 * math.cos(pi / 2 * (i / n) ** 1.3)) for i in range(n)]; pr += [(L / 2, 0)] + [(x, -y) for x, y in pr[::-1]]
        for x, y in pr: ust.append(bm.verts.new((x, y, H))); alt.append(bm.verts.new((x * (.95 if x > 0 else .97), y * dar, 0)))
        bm.faces.new(ust); bm.faces.new(alt[::-1]); m = len(pr)
        for i in range(m): bm.faces.new((alt[i], alt[(i + 1) % m], ust[(i + 1) % m], ust[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link('govde', lib._get(('govde', L, W, H, burun, dar), f), mat(c, .4), (*loc, z), parent=parent, bevel=.03)

KONT = ['#D0402F', '#2A7F9E', '#F2B632', '#3E8E5A', '#E07B39', '#5C6BC0', '#E9EDEE']
def konteyner(t, x, y, z, c, L=1.5, dik=False):
    a, b = ((.66, L) if dik else (L, .66)); t.kutu((a - .04, b - .04, .6), (x, y, z), mat(c, .6)); kc = mat(c, .75)
    for i in range(int(L / .2)): u = -L / 2 + .14 + i * .2; t.kutu(((a, .06, .52) if dik else (.06, b, .52)), ((x, y + u, z + .04) if dik else (x + u, y, z + .04)), kc)
def istif(x, y, nx, ny, nz, seed=0, dik=False, parent=None, z=0.):
    t = Toplu(); rnd = random.Random(seed)
    for i in range(nx):
        for j in range(ny):
            for k in range(rnd.randint(max(1, nz - 1), nz)): konteyner(t, x + i * (.72 if dik else 1.58), y + j * (1.58 if dik else .74), z + k * .62, KONT[rnd.randint(0, 6)], dik=dik)
    if not parent: YASAK.append((x - 1, x + nx * (.72 if dik else 1.58), y - 1, y + ny * (1.58 if dik else .74)))
    return t.koy(parent)

def yukgemisi(c, L=13, W=2.8, parent=None):
    e = empty(parent=parent); govde(L, W, .5, '#A63A2E', -.55, e, dar=.86); govde(L * 1.004, W * 1.06, 1.05, c, -.06, e, dar=.95); box((L * .7, W * .9, .1), (.2, 0, .95), mat('#7C5A44', .8), .02, parent=e)
    istif(-L * .23, -W * .3, int(L * .4 / 1.05), 3, 3, 5, parent=e, z=1.02)
    x = -L * .39; box((1.2, W * .86, 2.4), (x, 0, 1.0), mat('#F7F8F6', .5), .06, parent=e); t = Toplu()
    for j in range(4): t.kutu((1.24, W * .78, .22), (x, 0, 1.4 + j * .48), mat('#2B5566', .1))
    t.koy(e); box((1.5, W * 1.05, .3), (x + .05, 0, 3.4), mat('#F7F8F6', .5), .05, parent=e); box((1.52, W * .98, .16), (x + .05, 0, 3.47), mat('#22343B', .1), .01, parent=e); cyl(.28, 1.1, (x - .1, .3, 3.7), mat(c, .5), parent=e); cyl(.29, .22, (x - .1, .3, 4.3), mat('#FFFFFF', .5), parent=e); cyl(.03, 1.2, (x + .4, -.4, 3.7), mat('#C9D2D4', .4, .5), seg=8, parent=e)
    return e

def yat(s=1., c='#FFFFFF', parent=None):
    e = empty(scale=s, parent=parent); govde(3.2, .95, .42, c, -.12, e, burun=.5, dar=.6); box((1.5, .66, .28), (-.3, 0, .28), mat('#F7F8F6', .3), .08, parent=e); box((1.4, .67, .13), (-.28, 0, .36), mat('#22343B', .08), .03, parent=e); box((.9, .55, .22), (-.45, 0, .55), mat('#F7F8F6', .3), .07, parent=e); box((.7, .56, .1), (-.4, 0, .6), mat('#22343B', .08), .02, parent=e); cyl(.02, .5, (-.7, 0, .75), mat('#C9D2D4', .4, .5), seg=6, parent=e); return e
def yelkenli(c, s=1.):
    e = empty(scale=s); govde(2.0, .62, .34, '#FFFFFF', -.12, e, burun=.5, dar=.55); cyl(.025, 2.3, (.1, 0, .2), mat('#A87848', .6), seg=8, parent=e); prism(((0, 0), (-.95, 0), (0, 1.9)), .03, (.05, 0, .5), mat('#FFFFFF', .7), 0, parent=e); prism(((0, 0), (.8, 0), (0, 1.5)), .03, (.18, 0, .45), mat(c, .7), 0, parent=e); swing(e, .06, 1, 0, 0); return e

def drone(c, yuk=True, s=1.):
    e = empty(scale=s); box((.34, .26, .12), (0, 0, 0), mat('#F7F8F6', .3), .05, parent=e); ball(.05, (.17, 0, .05), mat('#5AD1FF', emit=3), sub=2, parent=e)
    for i in range(4): a = pi / 4 + i * pi / 2; X, Y = .34 * math.cos(a), .34 * math.sin(a); box((.36, .04, .035), (X / 2, Y / 2, .06), mat('#39474A', .5), .008, (0, 0, a), e); r = empty((X, Y, .12), parent=e); box((.36, .035, .012), (0, 0, 0), mat('#27353A', .5), 0, parent=r); cyl(.18, .004, (0, 0, .004), mat('#BFD0D4', .4, alpha=.3), parent=r, bevel=0, seg=16); spin(r, 7 if i % 2 else -7)
    if yuk: box((.24, .22, .2), (0, 0, -.24), mat('#C99C67', .8), .02, parent=e); box((.06, .225, .205), (0, 0, -.24), mat(c, .6), .002, parent=e)
    return e

# ---------------------------------------------------------------- yapılar
def pencere(t, x, y, z, w, h, cols, rows, yan=False, seed=0, lit=.3, gx=.62, gz=.62, cerceve='#F7F3EA', camlar=('#5E93A6', '#76ABBC')):
    rnd = random.Random(seed); cw, ch = w / cols, h / rows; f = mat(cerceve, .6); isik = mat('#FFD98A', .3, emit=1.5); c1, c2 = (mat(q, .08, .1) for q in camlar)
    for i in range(cols):
        for j in range(rows):
            u = (i - (cols - 1) / 2) * cw; v = z + (j + .5) * ch; a, b = cw * gx, ch * gz; m = isik if rnd.random() < lit else c1 if (i + j) % 3 else c2
            for k, (p, q) in enumerate(((a + .07, b + .07), (a, b))): d = .05 + k * .03; t.kutu((d, p, q) if yan else (p, d, q), (x, y + u, v - q / 2) if yan else (x + u, y, v - q / 2), f if not k else m)

def bina(x, y, w, d, kat, c, body=WALL, fh=.62, cols=4, seed=0, lit=.3, z=0., tac=True, yasak=True, **kw):
    """Kat kat pencereli blok; iki görünen cepheye pencere. Yükseklik döner."""
    h = kat * fh; box((w, d, h), (x, y, z), mat(body, .6), .05); t = Toplu(); s = K['yon']; pencere(t, x, y - d / 2, z + .12, w * .9, h - .1, cols, kat, False, seed, lit, **kw); pencere(t, x + s * w / 2, y, z + .12, d * .9, h - .1, max(2, round(cols * d / w)), kat, True, seed + 1, lit, **kw); t.koy()
    if tac: box((w + .12, d + .12, .18), (x, y, z + h), mat(c, .5), .05)
    if yasak: YASAK.append((x - w / 2 - .3, x + w / 2 + .3, y - d / 2 - .3, y + d / 2 + .3))
    return z + h + (.18 if tac else 0)

def camkule(x, y, w, d, kat, c, cam='#2E6E86', fh=.6, seed=0, lit=.14, z=0., rz=0., tac=True, ara=.55, cizgi='#E8EEEE'):
    """Giydirme cam cepheli kule"""
    h = kat * fh; e = empty((x, y, z), (0, 0, rz)); box((w, d, h), (0, 0, 0), mat(cam, .08, .15), .03, parent=e); t = Toplu(); f = mat(cizgi, .4, .3); rnd = random.Random(seed); s = K['yon']; isik = mat('#FFDf9A', .3, emit=1.2); acik = mat('#6FB4C8', .08, .1)
    for j in range(kat + 1): t.kutu((w + .07, d + .07, .06), (0, 0, j * fh - (.03 if j else 0)), f)
    n, m = max(2, round(w / ara)), max(2, round(d / ara))
    for i in range(n + 1): t.kutu((.04, d + (.05 if 0 < i < n else -.05), h), (-w / 2 + i * w / n, 0, 0), f) if 0 < i < n else [t.kutu((.09, .09, h), (-w / 2 + i * w / n, q * d / 2, 0), f) for q in (-1, 1)]
    for i in range(1, m): t.kutu((w + .05, .04, h), (0, -d / 2 + i * d / m, 0), f)
    for j in range(kat):
        for i in range(n):
            if rnd.random() < lit * 2: t.kutu((w / n - .08, .012, fh - .12), (-w / 2 + (i + .5) * w / n, -d / 2 - .006, j * fh + .05), isik if rnd.random() < .5 else acik)
        for i in range(m):
            if rnd.random() < lit * 2: t.kutu((.012, d / m - .08, fh - .12), (s * (w / 2 + .006), -d / 2 + (i + .5) * d / m, j * fh + .05), isik if rnd.random() < .5 else acik)
    t.koy(e)
    if tac: box((w + .16, d + .16, .2), (0, 0, h), mat(c, .5), .05, parent=e)
    YASAK.append((x - w / 2 - .4, x + w / 2 + .4, y - d / 2 - .4, y + d / 2 + .4)); return z + h + (.2 if tac else 0)

def kesit(x, y, w, d, h, c, zemin='#D9D3C6', duvar=WALL, cati=.45, z=0., kiris=True, alin=None):
    """Ön ve görünen yan cephesi açık (kesit) yapı: içi izlenir"""
    s = K['yon']; box((w, d, .1), (x, y, z - .06), mat(zemin, .8), .02); box((w, .14, h), (x, y + d / 2 - .07, z), mat(duvar, .8), .02); box((.14, d, h), (x - s * (w / 2 - .07), y, z), mat(duvar, .8), .02); box((w + .02, .16, .3), (x, y + d / 2 - .07, z), mat(c, .6), .02); YASAK.append((x - w / 2 - .4, x + w / 2 + .4, y - d / 2 - .4, y + d / 2 + .4))
    m = mat(c, .5); box((.17, .17, h), (x + s * (w / 2 - .07), y - d / 2 + .07, z), m, .02); box((.17, .17, h), (x + s * (w / 2 - .07), y + d / 2 - .07, z), m, .02); box((.17, .17, h), (x - s * (w / 2 - .07), y - d / 2 + .07, z), m, .02)
    if kiris: a = alin or .2; box((w + .06, .16, a), (x, y - d / 2 + .07, z + h - .02), m, .03); box((.16, d + .06, .2), (x + s * (w / 2 - .07), y, z + h - .02), m, .03); box((.16, d + .06, .2), (x - s * (w / 2 - .07), y, z + h - .02), m, .03)
    if cati: q = d * cati; box((w + .16, q, .14), (x, y + d / 2 - q / 2 + .05, z + h + .02), m, .03); [box((.9, .07, .05), (x - w / 2 + (i + .5) * w / 3, y + d / 2 - q + .1, z + h - .08), mat('#FFF1C9', emit=4), .01) for i in range(3)]

def kapi(x, y, w, h, c, z=0., acik=True):
    """Koyu garaj kapısı ağzı; araçlar gövdenin içinden çıkar"""
    box((w + .22, .12, h + .12), (x, y, z), mat(c, .5), .03); box((w, .14, h), (x, y, z), mat('#1B2224', 1.), .0)
    if acik: t = Toplu(); [t.kutu((w, .17, .07), (x, y, z + h - .1 - i * .1), mat('#C9D2D4' if i % 2 else '#AEB9BC', .5, .3)) for i in range(3)]; t.koy()

def fener(x, y, z, c='#FFA630', parent=None):
    cyl(.09, .06, (x, y, z), mat('#39474A', .6), seg=12, parent=parent); e = empty((x, y, z + .1), parent=parent); ball(.09, (0, 0, 0), mat(c, .3, emit=1.6), sub=2, parent=e); box((.16, .1, .1), (.07, 0, -.05), mat('#FFF0C0', emit=5), .01, parent=e); spin(e, 2)

def klima(x, y, z): box((.6, .5, .32), (x, y, z), mat('#C9D2D4', .6), .03); pervane(x, y, z + .3, .18, 3)

def radar(x, y, z, s=1., tur=1):
    e = empty((x, y, z), scale=s); cyl(.06, .4, (0, 0, 0), mat('#8A979A', .4, .5), seg=10, parent=e); r = empty((0, 0, .45), parent=e); box((1.2, .1, .3), (0, 0, 0), mat('#F7F3EA', .5), .04, (.25, 0, 0), r); box((1.0, .02, .04), (0, -.07, .12), mat('#D0402F', .5), 0, (.25, 0, 0), r); spin(r, tur)

def bariyer(x, y, L=1.8, yon=1, ph=0.):
    box((.24, .24, .7), (x, y, 0), mat('#F2B632', .5), .03); e = empty((x, y, .6), (0, 0, 0)); t = Toplu()
    for i in range(6): t.kutu((L / 6, .06, .08), (yon * (i + .5) * L / 6, -.15, 0), mat('#FFFFFF' if i % 2 else '#D0402F', .5))
    t.koy(e)
    def f(t_): e.rotation_euler[1] = -yon * 1.2 * max(0, min(1, .5 + 1.3 * math.sin(TAU * (t_ + ph))))
    anim(f); fener(x, y, .7)

def bant(a, b, n, uret, z=.42, en=.5, renk='#37464A', cap=1., tur=1):
    """İki nokta arasında yürüyen bant; uret(i, kap) ürünü kurar"""
    a, b = Vector((*a, 0)), Vector((*b, 0)); d = b - a; L = d.length; e = empty(a, (0, 0, math.atan2(d.y, d.x))); box((L, en, .12), (L / 2, 0, z), mat(renk, .6), .03, parent=e); box((L, en * .84, .02), (L / 2, 0, z + .115), mat('#1E2729', .9), 0, parent=e); m = max(2, int(L / 1.2)); t = Toplu()
    for i in range(m + 1):
        for y in (-en * .4, en * .4): t.kutu((.05, .05, z), (.12 + i * (L - .24) / m, y, 0), mat('#7D8A8D', .4, .5))
    t.koy(e)
    for i in range(n):
        o = empty((0, 0, z + .135), parent=e); uret(i, o)
        def f(t, o=o, i=i): u = ((t * tur + i) / n) % 1; o.location[0] = .14 + (L - .28) * u; q = min(1, u * 14, (1 - u) * 14) * cap + .001; o.scale = (q,) * 3
        anim(f)
def koli_urun(i, o): box((.32, .28, .24), (0, 0, 0), mat('#C99C67', .85), .02, parent=o); box((.07, .285, .245), (0, 0, 0), mat(RENK['lojistik'], .6), .002, parent=o)

def yukle(x, y, w=1.2, h=.7, L=2.2, c='#F2B632', z0=.2, parent=None):
    """Yük asansörü/bantlı yükleyici (eğimli)"""
    e = empty((x, y, z0), (0, -math.atan2(h, L), 0), parent); box((L, .5, .1), (L / 2, 0, 0), mat(c, .5), .02, parent=e)
    for i in range(4):
        o = empty((0, 0, .1), parent=e); koli_urun(i, o)
        def f(t, o=o, i=i): u = (t + i) / 4 % 1; o.location[0] = .1 + (L - .2) * u; q = min(1, u * 9, (1 - u) * 9) + .001; o.scale = (q,) * 3
        anim(f)

def yukle_ucak(u):
    """Bantlı yükleyici, uçağın kanat arkasındaki açık kargo kapısına uzanır"""
    box((.62, .06, .5), (-2.1, -.44, .72), mat('#27353A', .6), .02, parent=u); yukle(0, 0, h=.62, L=1.9, parent=empty((-2.1, -2.42, 0), (0, 0, pi / 2), u))

def pist(y, x0, x1, en=4.8, no='27'):
    """Uçak pisti (x boyunca); sağ ucu görünür: eşik çizgileri, numara, teker koyma işaretleri, ışıklar, sarı oklu emniyet payı"""
    b = mat('#FFFFFF', .8); sari = mat('#F2B632', .7); L = x1 - x0; box((L + 2.6, en + .9, .05), ((x0 + x1) / 2 + 1.3, y, -.135), mat('#8D979A', .95), 0); box((L, en, .06), ((x0 + x1) / 2, y, -.13), mat('#39444A', .95), 0); t = Toplu(); z = -.068; h = en / 2
    for s in (-1, 1): t.kutu((L, .16, .01), ((x0 + x1) / 2, y + s * (h - .28), z), b)
    i = x1 - 5.4
    while i > x0: t.kutu((2.0, .2, .01), (i - 1.0, y, z), b); i -= 3.4
    for s in (-1, 1):
        for j in range(4): t.kutu((1.8, .27, .01), (x1 - 1.35, y + s * (.36 + j * (h - .9) / 3.6), z), b)
        for j in range(3): t.kutu((1.3, .16, .01), (x1 - 6.4, y + s * (.7 + j * .34), z), b)
        t.kutu((2.0, .5, .01), (x1 - 10.4, y + s * 1.05, z), b)
        for j in range(2): t.kutu((1.9, .2, .01), (x1 + .75 + j * 1.0, y + s * .72, -.083), sari, s * .75)
    t.kutu((.2, en - .4, .01), (x1 - .15, y, z), b)
    for j in range(int(L / 1.6)):
        for s in (-1, 1): t.kutu((.15, .15, .13), (x1 - .4 - j * 1.6, y + s * (h + .2), -.12), mat('#FFF3C4', emit=3))
    for j in range(9): t.kutu((.13, .13, .12), (x1 + .16, y + (j - 4) * (en - .3) / 8, -.12), mat('#4BE08A' if j % 2 else '#FF5A4A', emit=3))
    for j in range(4): t.kutu((.24, .2, .24), (x1 - 9.6, y + h + .75 + j * .36, -.12), mat('#FFFFFF' if j < 2 else '#FF5A4A', emit=2.5))
    t.koy(); text(no, 1.75, (x1 - 3.55, y, -.062), b, (0, 0, pi / 2), .004); YASAK.append((x0, x1 + 9, y - h - 2.2, y + h + 1.6))

def taksiyolu(x, y0, y1, en=2.3, ust=True):
    """Aprondan piste bağlantı: sarı orta çizgi, pist önünde bekleme çizgileri, mavi ışıklar; ust: pist yukarıda"""
    sari = mat('#F2B632', .7); box((en, y1 - y0 + .3, .05), (x, (y0 + y1) / 2, -.112), mat('#69747A', .95), 0); t = Toplu(); z = -.06; t.kutu((.12, y1 - y0, .01), (x, (y0 + y1) / 2, z), sari); q = y1 - .35 if ust else y0 + .35; k = -1 if ust else 1
    for j in range(2): t.kutu((en - .1, .07, .01), (x, q + k * j * .16, z), sari); [t.kutu((.24, .07, .01), (x - en / 2 + .22 + i * .37, q + k * (.36 + j * .16), z), sari) for i in range(6)]
    for s in (-1, 1): [t.kutu((.13, .13, .13), (x + s * (en / 2 + .12), y0 + .2 + i * .8, -.12), mat('#4AA8FF', emit=3)) for i in range(int((y1 - y0) / .8) + 1)]
    t.koy()

def tonoz(x, y, z, w, d, c, n=10, h=None):
    """Beşik çatı"""
    h = h or w * .3; p = tuple((-w / 2 + w * i / n, h * math.sin(pi * i / n)) for i in range(n + 1)); prism(p, d, (x, y, z), mat(c, .5), .02); q = tuple((a * .86, b * .82 + .02) for a, b in p); prism(q, d + .06, (x, y, z), mat('#EAE4D6', .8), 0)

def robot(x, y, ph=0., c='#F2872E', ates=True, rz=0., s=1.):
    e = empty((x, y, 0), (0, 0, rz), scale=s); cyl(.24, .16, (0, 0, 0), mat('#39474A', .5), parent=e); g = empty((0, 0, .16), parent=e); cyl(.17, .2, (0, 0, 0), mat(c, .4), parent=g); a = empty((0, 0, .2), (.35, 0, 0), g); box((.15, .17, .72), (0, 0, 0), mat(c, .4), .05, parent=a); b = empty((0, 0, .7), (1.35, 0, 0), a); ball(.12, (0, 0, 0), mat('#39474A', .5), sub=2, parent=b); box((.12, .12, .6), (0, 0, 0), mat(c, .4), .04, parent=b); cyl(.03, .16, (0, 0, .6), mat('#C9D2D4', .3, .7), seg=8, parent=b)
    swing(g, .45, 1, ph, 2); swing(a, .16, 2, ph, 0); swing(b, .2, 2, ph + .3, 0)
    if ates: kivilcim(0, 0, .78, 7, b, ph)

# ================================================================ LOJİSTİK
LJ = '#1F7A8C'
def lojistik0():
    """Kurye garajı: kamyonet kapıdan çıkıp yola katılır"""
    kadraj(11.2, (.2, -.55, .95)); cim(); y = -3.55; yol(y); avlu(.2, .3, 6.4, 4.4)
    box((4.6, 2.8, 2.0), (0, 1.2, 0), mat(WALL, .8), .06); box((4.8, 3.0, .18), (0, 1.2, 2.0), mat(LJ, .6), .05); box((4.5, 2.7, .1), (0, 1.2, 2.13), mat('#D8CFBD', .9), .03); box((4.64, 2.84, .32), (0, 1.2, 0), mat('#8B7D6B', .85), .03); f = -.2
    kapi(-1.15, f, 1.55, 1.45, SIGN); fener(-1.15, f - .08, 1.72)
    box((1.5, .1, .95), (1.25, f, .62), mat(DARK, .5), .03); box((1.34, .12, .8), (1.25, f, .7), mat('#FFE3A3', .3, emit=.9), .01); box((1.6, .34, .08), (1.25, f - .16, .58), mat('#A87848', .8), .02); awning(1.25, f, 1.72, 1.8, LJ, 5)
    tabela('KURYE GARAJI', .1, f - .1, 2.1, .46); amblem('lojistik', (-1.4, 1.7, 2.22), .95); klima(1.3, 1.6, 2.2); cyl(.025, 1.1, (1.9, 2.1, 2.2), mat('#59676B', .5), seg=6)
    kervan(lambda k: kamyonet(LJ, k), 2, ((-1.15, 1.35), (-1.15, y - .65), (dis(y - .65, 1), y - .65)), r=1.0, z=-.04)
    o = moto(LJ, surucu=False); o.location = (2.75, -.75, 0); o.rotation_euler[2] = -2.2; person((2.15, -1.05, 0), '#F2B632', .2, skin=1, hat=LJ, wave=True)
    koli(.45, -.75, 6); tasiyan((.2, -1.5), (1.9, -1.35), 1, .1, hat=LJ); person((1.35, -.65, 0), '#2A9D8F', pi, skin=2, hair=3); oturan((1.6, .05, .5), '#FFFFFF', 0, 0, scale=.9) if 0 else None
    b = empty((3.0, .9, 0)); koli(3.05, .95, 7, s=1.05, seed=3); lamp(-2.75, -1.5); trafik(y, sol=[lambda k: moto('#E4572E', k, 3)], ph=.85)
    cevre(4, 9, seed=3, arka=5.2); bush(-2.9, .1, 1.1, flower='#F7D070')

def lojistik1():
    """Kamyon garajı: beşik çatılı üç göz, yakıt pompası, tamir"""
    kadraj(15, (.3, -.5, 1.25)); cim(); y = -3.9; yol(y); avlu(.6, .6, 11.4, 5.6, '#C9C6BC', '#B5B1A6', 1.4); Y = 1.7; f = -.1
    for i, x in enumerate((-3.3, -.9, 1.5)):
        box((2.36, 3.6, 1.75), (x, Y, 0), mat(WALL, .8), .04); tonoz(x, Y, 1.75, 2.46, 3.8, LJ, h=.75); box((2.4, 3.64, .3), (x, Y, 0), mat('#8B7D6B', .85), .03); kapi(x, f, 1.75, 1.5, SIGN if i != 1 else '#E4572E'); text(str(i + 1), .42, (x, f - .06, 2.05), mat(LJ, .5))
    box((3.4, .14, .62), (-.9, f - .25, 2.55), mat(DARK, .5), .05); text('KAMYON GARAJI', .44, (-.9, f - .33, 2.86), mat('#FFD25A', .6, emit=.25)); [cyl(.04, .5, (-.9 + a, f - .2, 2.1), mat(DARK, .5), seg=8) for a in (-1.3, 1.3)]
    kervan(kamyon(LJ), 2, ((-3.3, 1.9), (-3.3, y - .65), (dis(y - .65, 1), y - .65)), r=1.3, z=-.05, dingil=.7)
    o = truck(SIGN, '#0D3F3D', stripe=SIGN); o.location = (1.5, .15, 0); o.rotation_euler[2] = -pi / 2; bob(o, .22, 1, 0, 1)
    o = truck('#E4572E', '#F2EDE2', stripe='#E4572E'); o.location = (-.9, 1.4, 0); o.rotation_euler[2] = -pi / 2; person((-.35, -.55, 0), '#2A6F97', 2.2, hat=SIGN, skin=3); kivilcim(-.85, -.32, .5, ph=.2)
    # yakıt adası
    box((2.3, 2.0, .16), (4.9, .9, 2.0), mat(LJ, .5), .05); box((2.34, 2.04, .06), (4.9, .9, 2.03), mat('#FFFFFF', .5), .01); [cyl(.06, 2.0, (4.9 + a, .9, 0), mat('#C9D2D4', .4, .5), seg=10) for a in (-.9, .9)]; box((1.9, .6, .1), (4.9, .9, 0), mat('#EDE6D8', .8), .03); tabela('YAKIT', 4.9, -.12, 1.94, .3, LJ, '#FFFFFF')
    for x in (4.5, 5.3): box((.36, .32, .85), (x, .9, .1), mat('#E4572E', .4), .05, parent=None); box((.24, .02, .2), (x, .73, .62), mat('#CFF3FF', emit=.8), 0)
    for i in range(3): torus(.24, .1, (3.15, -.35, .1 + i * .19), mat('#22282B', .9)); torus(.24, .1, (3.55, .15, .1 + i * .19), mat('#22282B', .9)) if i < 2 else None
    a = forklift(load='#C99C67'); a.location = (3.6, -1.35, 0); eski.swing_x(a, 3.9, .9, -1.45); koli(5.6, -.9, 7); amblem('lojistik', (.3, 2.6, 2.6), 1.0)
    tasiyan((-1.9, -1.2), (.4, -1.3), 2, .3, hat=LJ); gez((-5.0, -1.9), (-3.9, -1.9), 4, .4); lamp(-4.9, -1.5); lamp(6.2, -1.6)
    trafik(y, sol=[lambda k: oto('#F2B632', 'suv', k=k), lambda k: kamyonet(LJ, k)], ph=.95); cevre(5, 13, seed=8, arka=6.4)

def lojistik2():
    """Tır filosu: rampaya yanaşmış dorseler, bariyer, güvenlik (sağdan bakış)"""
    kadraj(20, (.2, .3, 1.3), sag=True); cim(); y = -5.0; yol(y); avlu(0, .9, 17.5, 8.4, '#8E979A', None); W = 12.5; X = -.9; Y = 4.0
    box((W, 3.6, 2.7), (X, Y, 0), mat('#EFEAE0', .7), .05); box((W + .16, 3.76, .5), (X, Y, 2.35), mat(LJ, .5), .04); box((W - .2, 3.4, .08), (X, Y, 2.82), mat('#C9CFCD', .8), .02); box((W - 2.2, .9, .5), (X - 1.1, Y - 2.2, 0), mat('#A7ABA6', .9), .03)
    t = Toplu(); [t.kutu((.06, .92, .02), (X - W / 2 + .3 + i * .5, Y - 2.2, .5), mat(SIGN, .6)) for i in range(int(W * 2 - 4.6))]; t.koy()
    for i in range(6):
        x = X - 5.1 + i * 2.04; kapi(x, Y - 1.8, *((1.55, 1.7, SIGN) if i == 5 else (1.25, 1.15, '#2C3638', .5))); text('ÇIKIŞ' if i == 5 else str(i + 1), .32, (x, Y - 1.88, 2.1 if i == 5 else 1.95), mat(DARK, .6))
        if i in (0, 1, 3): o = tir([LJ, '#F2B632', LJ, '#E4572E'][i % 4], ['#FBFBF7', '#0D3F3D', '#FBFBF7', '#F2EDE2'][i % 4]); o.location = (x, -.75, -.04); o.rotation_euler[2] = -pi / 2; bob(o, .012, 4, i * .3)
    for i in range(7): box((.07, 4.4, .01), (X - 6.1 + i * 2.04, -.75, -.04), mat('#FFFFFF', .8), 0)
    for i, x in enumerate((X - 3.06, X + .4)): a = forklift(load=['#C99C67', '#8FB8C4'][i]); a.location = (x, Y - 2.2, .5); a.scale = (.8,) * 3; eski.bob(a, .8, 1, i * .4, 0) if hasattr(eski, 'bob') else bob(a, .8, 1, i * .4, 0)
    kervan(tirla(LJ), 2, ((X + 5.1, 3.9), (X + 5.1, y + .65), (dis(y + .65, -1, pay=3.5), y + .65)), r=1.9, z=-.05, dingil=1.2)
    tabela('TIR FİLOSU', X, Y - 1.95, 2.95, .72); amblem('lojistik', (X + 4.6, Y, 2.9), 1.25); [klima(X - 5 + i * 1.5, Y + .6, 2.85) for i in range(3)]
    box((1.3, 1.2, 1.5), (8.0, -.9, 0), mat('#FFFFFF', .6), .05); box((1.5, 1.4, .14), (8.0, -.9, 1.5), mat(LJ, .5), .04); box((1.1, .06, .6), (8.0, -1.5, .7), mat('#7FB4C3', .1), .01); box((.06, .9, .6), (8.65, -.9, .7), mat('#7FB4C3', .1), .01); bariyer(5.5, -3.2, 2.4, -1, .7); person((7.0, -1.9, 0), '#2F4858', .3, hat='#2F4858', wave=True)
    istif(6.3, 2.7, 2, 3, 2, 4); tasiyan((-8.3, -2.2), (-7.0, -2.2), 0, .2, hat=SIGN); tasiyan((-.9, -2.2), (-2.6, -2.4), 1, .6, hat=SIGN); lamp(-8.2, -3.1); lamp(2.4, -3.1)
    trafik(y, sag=[lambda k: oto('#E9EDEE', 'sedan', k=k)], sol=[], n=2, ph=.0); cevre(5, 16, seed=5, arka=8.2)

def vinc_kopru(x, y, w, h, ph=0., c='#F2B632', L=3., derin=1.6):
    """Konteyner köprü vinci; araba boyunca gidip gelir, yükü indirip kaldırır"""
    m = mat(c, .45); t = Toplu()
    for a in (-w / 2, w / 2):
        for b in (-derin / 2, derin / 2): t.kutu((.18, .18, h), (x + a, y + b, 0), m); t.kutu((.3, .4, .2), (x + a, y + b, 0), mat('#2C3638', .7))
        t.kutu((.16, derin, .16), (x + a, y, h * .45), m); t.kutu((.2, derin + .2, .2), (x + a, y, h), m)
    for b in (-.35, .35): t.kutu((w + .5, .16, .26), (x, y + b, h + .12), m)
    t.koy(); a = empty((x, y, h + .1)); box((.8, .95, .26), (0, 0, .22), mat('#59676B', .5), .04, parent=a); box((.34, .34, .36), (.5, -.3, -.34), mat('#22343B', .1), .04, parent=a); s = empty((0, 0, 0), parent=a); t = Toplu(); konteyner(t, 0, 0, -.72, '#D0402F'); t.kutu((1.4, .5, .1), (0, 0, -.1), mat('#2C3638', .6)); t.koy(s); tel = [cyl(.014, 1, (u, v, 0), mat('#2C3638'), seg=5, parent=a, bevel=0) for u in (-.4, .4) for v in (-.15, .15)]
    def f(t_):
        a.location[0] = x + w * .3 * math.sin(TAU * (t_ + ph)); z = -h * .32 - h * .22 * math.cos(TAU * 2 * (t_ + ph)); s.location[2] = z
        for o in tel: o.location[2] = z; o.scale[2] = -z + .2
    anim(f)

def lojistik3():
    """Aktarma merkezi: ayrıştırma bantları kesitten görünür, konteyner sahası ve köprü vinç"""
    kadraj(24, (.4, .5, 1.6)); cim(); y = -5.0; yol(y); avlu(.6, 1.4, 23, 9.4, '#B9BDB8', '#A9ADA8', 2.); kesit(-4.6, 2.2, 10.4, 5.4, 2.7, LJ, '#C9CDC8', cati=.42, alin=.5)
    tabela('AKTARMA MERKEZİ', -4.6, -.6, 2.7, .62); X0 = -9.4
    for j, yy in enumerate((.35, 1.5, 2.65)): bant((X0, yy), (.3, yy), 8, koli_urun, .5, .55, ['#1F7A8C', '#2C5A66', '#1F7A8C'][j])
    bant((-4.4, 4.2), (-4.4, -1.4), 5, koli_urun, .8, .5, '#E07B39')
    for i, (x, yy) in enumerate(((-8.3, .95), (-6.6, 2.08), (-2.4, .95), (-1.0, 2.08), (-7.2, -.35), (-2.9, -.35))): person((x, yy, 0), '#F2872E', [pi, 0, pi, 0, pi, pi][i], skin=i, hat=LJ, ph=i * .2)
    for i, x in enumerate((-8.2, -6.2, -2.4, -.6)): kapi(x, 4.72, 1.2, 1.3, SIGN); koli(x, 4.1, 6, seed=i)
    istif(3.0, 2.2, 4, 1, 3, 3); istif(3.0, 4.4, 5, 2, 3, 4); vinc_kopru(5.6, 1.0, 6.4, 3.7, .1); o = truck(LJ, '#D0402F'); o.location = (4.2, -.4, 0); o = tir(LJ, '#2A7F9E'); o.location = (7.2, -.75, -.04); istif(9.6, .2, 1, 4, 2, 9)
    # kontrol kulesi
    cyl(.55, 4.2, (1.55, 4.7, 0), mat('#EDE6D8', .7), r2=.42); cyl(.95, .8, (1.55, 4.7, 4.1), mat('#22343B', .08), r2=1.1, seg=10, bevel=.02); cyl(1.2, .16, (1.55, 4.7, 4.9), mat(LJ, .5), seg=10); radar(1.55, 4.7, 5.05, .8)
    [box((30, 1.9, .1), (.6 + s * 26.4, -1.95, -.14), mat('#B9BDB8', .9), .01) for s in (-1, 1)]; YASAK.extend(((11, 60, -3.4, -.6), (-60, -10, -3.4, -.6)))
    kervan(kamyon(LJ), 3, ((-13, -1.9), (10.6, -1.9), (10.6, y - .65), (dis(y - .65, 1), y - .65)) if 0 else ((dis(-1.95, -1, pay=2.5), -1.95), (dis(-1.95, 1, pay=2.5), -1.95)), z=-.04)
    a = forklift(load='#C99C67'); eski.swing_x(a, .7, 1.1, -2.85); a = forklift(load='#8FB8C4'); eski.swing_x(a, -7.6, 1.0, -2.75)
    trafik(y, sag=[tirla(LJ), tirla(SIGN, '#0D3F3D')], sol=[lambda k: kamyonet(LJ, k), tirla('#E4572E', '#F2EDE2')], n=2); [lamp(x, -3.0) for x in (-9.6, -2.6, 3.4, 9.0)]; cevre(6, 18, seed=2, arka=8.0)

def kontrol_kulesi(x, y, h, c):
    cyl(.75, h, (x, y, 0), mat('#EDE6D8', .7), r2=.5); [cyl(.77 - i * .055, .18, (x, y, h * (.25 + i * .22)), mat(c, .5)) for i in range(3)]; cyl(.75, .4, (x, y, h - .1), mat('#EDE6D8', .7), r2=1.2, seg=12); cyl(1.15, .75, (x, y, h + .3), mat('#22343B', .08), r2=1.35, seg=12, bevel=.02); cyl(1.45, .16, (x, y, h + 1.05), mat(c, .5), seg=12); radar(x, y, h + 1.2, 1.1); cyl(.03, 1.0, (x + .7, y, h + 1.2), mat('#E4572E', .5), seg=6); YASAK.append((x - 1.5, x + 1.5, y - 1.5, y + 1.5))

def ruzgar_tulumu(x, y):
    cyl(.04, 1.7, (x, y, 0), mat('#F7F3EA', .5), seg=8); p = empty((x, y, 1.65), (0, .1, .5))
    for i in range(5): cyl(.17 - i * .02, .24, (0, 0, 0), mat('#F2702E' if i % 2 == 0 else '#FFFFFF', .7), r2=.15 - i * .02, rot=(0, pi / 2, 0), seg=14, parent=p, bevel=0); swing(p, .16, 2, -i * .15, 2); p = empty((.23, 0, 0), parent=p)

def lojistik4():
    """Hava kargo: önde pist ve kalkan uçak, apronda yüklenen uçak"""
    kadraj(31, (.4, -.3, 2.3)); cim(); y = -8.4; pist(y, -60, 9.6); taksiyolu(4.6, -6.0, -3.7, ust=False); avlu(.5, 1.6, 27, 10.6, '#B4BABA', '#A2A9A9', 2.6)
    # kargo binası
    X = -6.2; box((9.6, 4.2, 3.2), (X, 5.6, 0), mat('#EFEAE0', .7), .05); [tonoz(X - 3.2 + i * 3.2, 5.6, 3.2, 3.2, 4.3, LJ, h=.8) for i in range(3)]; [kapi(X - 3.2 + i * 3.2, 3.5, 2.4, 2.3, SIGN) for i in range(3)]; tabela('HAVA KARGO', X, 3.25, 2.55, .8, w=5.0); YASAK.append((X - 5.5, X + 5.5, 3, 8.4))
    kontrol_kulesi(1.0, 6.4, 5.2, LJ)
    bina(6.4, 6.6, 5.4, 2.6, 5, LJ, '#E9E2D3', cols=8, seed=3); amblem('lojistik', (6.4, 6.6, 3.3), 1.6); tabela('KARGO TERMİNALİ', 6.4, 5.1, 3.35, .5) if 0 else None
    u = ucak(LJ, 1.15, yolcu_=False); u.location = (-7.3, .1, 0); u.rotation_euler[2] = -.35; yukle_ucak(u); o = kamyonet(LJ); o.location = (-10.6, -2.55, 0)
    u = ucak('#E07B39', 1.0, yolcu_=False); u.location = (8.9, 1.5, 0); u.rotation_euler[2] = -2.5
    kervan(lambda k: ucak(LJ, 1.25, yolcu_=False), 2, ((-30, y, 0), (-1.5, y, 0), (9, y, 2.2), (30, y + 1, 10.5)), r=5, z=-.07, dingil=1.4, egim=True, hiz=lambda q: q ** 1.25)
    def yukarabasi(k):
        e = empty(); box((.8, .5, .4), (1.3, 0, .1), mat(SIGN, .4), .06, parent=e); person((1.2, 0, .3), '#E4572E', pi / 2, scale=.7, hat='#FFFFFF', parent=e); [wheel(x, yy, .12, e, k) for x in (1.05, 1.55) for yy in (-.24, .24)]
        for j in range(3): box((.8, .56, .08), (.3 - j * 1.0, 0, .16), mat('#59676B', .5), .02, parent=e); koli(.3 - j * 1.0, 0, 6, z=.18, s=.85, parent=e, seed=j); [wheel(.3 - j * 1.0, yy, .1, e, k) for yy in (-.24, .24)]
        return e
    kervan(yukarabasi, 3, ((-3.0, 5.6), (-3.0, -3.1), (2.85, -3.1), (2.85, 9.6), (7.5, 9.6)), r=1.0, z=0, dingil=.6)
    box((7.0, 3.6, .06), (5.2, 8.6, -.1), mat('#B4BABA', .95), .02); YASAK.append((1.5, 9.5, 6, 11)); ruzgar_tulumu(10.4, -2.8); ruzgar_tulumu(-12.4, -3.0); istif(9.6, 4.4, 2, 3, 2, 6); [person((x, yy, 0), '#F2872E', r_, hat=LJ, skin=i, wave=i == 0) for i, (x, yy, r_) in enumerate(((-1.6, -2.2, -1.2), (-6.4, -3.1, .5), (6.0, -1.0, 1.0)))]
    tasiyan((-1.8, -.8), (1.4, .2), 1, 0, hat=LJ); a = forklift(load='#C99C67'); eski.swing_x(a, .0, 1.0, 2.0); koli(1.0, 3.4, 7); koli(-.6, 3.6, 6, seed=2); [lamp(x, -3.75) for x in (-8, -.5, 7.5)]
    cevre(6, 26, seed=11, arka=9.6)

def dalgalar(y1, w=None, n=26, seed=4, x0=None, x1=None, derin=9.):
    """Denizde beliren köpük çizgileri"""
    rnd = random.Random(seed); w = w or K['w']; m = mat('#CDEEF5', .5)
    for i in range(n):
        x, y = rnd.uniform(-w * .7, w * .7), y1 - .8 - rnd.random() * derin; L = rnd.uniform(.4, 1.1); o = ball(1, (x, y, -.36), m, (L, .05, .02), sub=2); ph = rnd.random()
        def f(t, o=o, L=L, ph=ph, x=x): q = max(0, math.sin(TAU * (t + ph))); o.scale = (L * q + .001, .05 * q + .001, .02); o.location[0] = x + .3 * ((t + ph) % 1)
        anim(f)
def deniz(y1, renk='#3FA6C6'): b = K['w'] * 3; box((b * 2, b, .3), (0, y1 - b / 2, -.68), mat(renk, .16), 0); YASAK.append((-b, b, -b, y1 + .6))

def rihtim_vinci(x, y, c, ph=0.):
    """Rıhtım vinci: bom denize (-y) uzanır"""
    m = mat(c, .45); t = Toplu(); h = 5.6
    for a in (-.9, .9):
        for b in (0, 1.9): t.kutu((.22, .22, h), (x + a, y + b, 0), m)
        t.kutu((.18, 2.0, .18), (x + a, y + .95, 2.0), m); t.kutu((.18, 2.2, .22), (x + a, y + .95, h), m); t.kutu((.16, 7.6, .26), (x + a * .5, y - 1.2, h + .5), m)
    for b in (0, 1.9): t.kutu((2.0, .18, .2), (x, y + b, 3.4), m); t.kutu((2.0, .2, .2), (x, y + b, h), m)
    t.kutu((.18, .18, 1.9), (x, y, h + .5), m); t.kutu((1.1, 1.0, .7), (x, y + 2.0, h + .6), mat('#EDE6D8', .6)); t.koy()
    for q in (-4.6, 2.2): a, b = Vector((x, y, h + 2.4)), Vector((x, y + q, h + .75)); d = b - a; link('tel', _tel(), mat('#59676B'), a, d.to_track_quat('Z', 'Y').to_euler(), (3, 3, d.length))
    a = empty((x, y - 2.4, h + .4)); box((.8, .7, .25), (0, 0, 0), mat('#59676B', .5), .04, parent=a); box((.3, .3, .36), (.35, .3, -.36), mat('#22343B', .1), .04, parent=a); s = empty(parent=a); t = Toplu(); konteyner(t, 0, 0, -.72, ['#E07B39', '#3E8E5A'][int(ph * 10) % 2]); t.koy(s); tel = [cyl(.016, 1, (u, 0, 0), mat('#2C3638'), seg=5, parent=a, bevel=0) for u in (-.4, .4)]
    def f(t_):
        a.location[1] = y - .9 - 2.0 * math.cos(TAU * (t_ + ph)); z = -1.55 + .9 * math.cos(TAU * 2 * (t_ + ph)) * .6; s.location[2] = z
        for o in tel: o.location[2] = z - .1; o.scale[2] = -z + .1
    anim(f)

def kure(x, y, z, r, c, tur=1, kara='#7BC47F', cember=True):
    """Dönen dünya"""
    e = empty((x, y, z)); ball(r, (0, 0, 0), mat(c, .25), parent=e); g = mat(kara, .6)
    for i, (la, lo, s) in enumerate(((.5, 0, .5), (.1, .5, .42), (-.4, .3, .36), (.6, 2.0, .6), (.2, 2.6, .4), (-.35, 2.4, .3), (.35, 4.1, .45), (-.3, 4.4, .42), (-.05, 3.6, .25), (.75, 5.2, .4))): v = Vector((math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la))); o = ball(r * s, v * r * .9, g, (1, 1, .3), e, 2); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
    if cember: torus(r * 1.35, r * .045, (x, y, z), mat(SIGN, .3, .5), (.4, .25, 0))
    spin(e, tur); return e

def lojistik5():
    """Küresel lojistik: liman, konteyner gemisi, rıhtım vinçleri, kule, apronda kargo uçağı"""
    kadraj(39, (.8, .3, 3.5)); cim(-3.4); deniz(-3.3); dalgalar(-3.5, n=34); box((80, 1.0, .75), (0, -3.0, -.66), mat('#C4C0B4', .9), .03); avlu(0, 3.0, 40, 11.4, '#B9BDB8', '#A9ADA8', 2.6); t = Toplu(); [t.kutu((.4, .14, .12), (-19 + i * 1.0, -3.35, .09), mat(SIGN if i % 2 else '#2C3638', .6)) for i in range(39)]; t.koy()
    g = yukgemisi('#1D4F63', 15.5, 3.2); g.location = (-1.6, -5.9, 0); g.rotation_euler[2] = pi; bob(g, .05, 1); smoke(4.45, -6.2, 4.7, 1.2, color='#E8ECEC')
    rihtim_vinci(-6.4, -2.6, '#E4572E', .0); rihtim_vinci(-1.0, -2.6, '#E4572E', .35)
    istif(-15.5, 2.0, 5, 3, 3, 3); istif(-15.5, 5.4, 6, 3, 4, 5); istif(-6.4, 2.4, 4, 2, 3, 7); vinc_kopru(-10.8, .9, 6.5, 3.2, .2, '#F2B632')
    h = camkule(3.6, 5.2, 3.8, 3.4, 12, LJ, seed=2); kure(3.6, 5.2, h + 1.9, 1.45, '#2F8FC0'); cyl(.5, .6, (3.6, 5.2, h), mat(DARK, .5)); bina(7.4, 5.8, 3.2, 3.0, 7, LJ, '#EDE6D8', seed=4); kontrol_kulesi(11.2, 5.4, 6.2, LJ); tabela('KÜRESEL', 3.6, 3.36, 5.9, .74, w=3.6); tabela('LOJİSTİK', 3.6, 3.36, 4.8, .74, w=3.6)
    box((6.4, 3.0, 2.0), (-2.2, 6.4, 0), mat('#EFEAE0', .7), .05); [tonoz(-4.35 + i * 2.15, 6.4, 2.0, 2.15, 3.1, LJ, h=.6) for i in range(3)]; [kapi(-4.35 + i * 2.15, 4.9, 1.5, 1.5, SIGN) for i in range(3)]
    [box((30, 3.4, .1), (s * 34.9, .72, -.14), mat('#A9ADA8', .9), .01) for s in (-1, 1)]; [box((30, .1, .02), (s * 34.9, .72, -.05), mat('#FFFFFF', .8)) for s in (-1, 1)]; YASAK.extend(((18, 60, -2, 3), (-60, -18, -2, 3)))
    # Uçak apronda, kulenin yanında yüklenir; denizin üstünde alçaktan geçince suya inmiş sanılıyordu
    pist(13.2, -60, 21.5); taksiyolu(18.4, 8.7, 10.8); u = ucak('#E07B39', 1.05, yolcu_=False); u.location = (15.7, 5.3, 0); u.rotation_euler[2] = .95; yukle_ucak(u)
    serit(yumusat(((15.7, 5.3, 0), (18.4, 9.1, 0), (18.4, 9.6, 0)), .8), .12, '#F2B632', -.034); ruzgar_tulumu(21.0, 8.2)
    kervan(lambda k: ucak(LJ, 1.15, yolcu_=False), 2, ((46, 13.2, 9.5), (15.5, 13.2, 0), (-34, 13.2, 0)), r=6, z=-.07, dingil=1.4, egim=True)
    kervan(tirla(LJ), 4, ((dis(.1, -1, pay=3), .1), (dis(.1, 1, pay=3), .1)), z=-.04); kervan(kamyon(SIGN, '#0D3F3D', SIGN), 3, ((dis(-1.0, 1, pay=3), 1.35), (dis(-1.0, -1, pay=3) - 3, 1.35)), z=-.04)
    def romorkor(k): e = empty(); govde(2.6, 1.1, .5, '#E4572E', -.2, e, burun=.4); box((.9, .7, .6), (.1, 0, .28), mat('#FFFFFF', .5), .06, parent=e); box((.92, .72, .2), (.1, 0, .55), mat('#22343B', .1), .01, parent=e); cyl(.12, .5, (-.6, 0, .28), mat(LJ, .5), parent=e); [box((.5 - j * .1, .1, .03), (-1.6 - j * .5, 0, -.13), mat('#EAF8FB', .6), .01, parent=e) for j in range(4)]; return e
    kervan(romorkor, 2, ((dis(-11.5, -1), -11.5), (dis(-11.5, 1), -11.5)), z=-.2)
    [person((x, yy, 0), '#F2872E', .3, hat=SIGN, skin=i, wave=i % 2 == 0) for i, (x, yy) in enumerate(((1.6, -2.4), (6.6, -2.2), (9.6, -2.4)))]; yayalar(3.0, 3, 3, 5.6, 10); a = forklift(load='#C99C67'); eski.swing_x(a, 4.6, 1.4, -1.7); [lamp(x, 2.0) for x in (0.4, 6, 9.8)]
    cevre(7, 22, True, seed=6, arka=17.2)

# ================================================================ TURİZM
TZ = '#E0785A'
def besik(x, y, z, w, d, h, c, duvar=WALL):
    """Mahya x boyunca: eğimli çatı öne ve arkaya iner"""
    prism(((-d / 2, 0), (d / 2, 0), (0, h)), w, (x, y, z), mat(duvar, .8), 0, (0, 0, pi / 2)); L = math.hypot(d / 2 + .25, h * (d / 2 + .25) / (d / 2)); a = math.atan2(h, d / 2)
    for s in (-1, 1):
        e = empty((x, y + s * (d / 4 + .1), z + h / 2 - .02), (-s * a, 0, 0)); box((w + .4, L, .1), (0, 0, 0), mat(c, .7), .03, parent=e); t = Toplu(); [t.kutu((.05, L - .02, .13), (-w / 2 - .1 + i * .28, 0, 0), mat(c, .85)) for i in range(int((w + .3) / .28) + 1)]; t.koy(e)
    box((w + .42, .16, .1), (x, y, z + h + .04), mat(c, .7), .03)

def camasir(a, b, n=5, z=1.35):
    for p in (a, b): cyl(.035, z + .1, (*p, 0), mat('#A87848', .8), seg=8)
    d = Vector(b) - Vector(a); rz = math.atan2(d.y, d.x); link('tel', _tel(), mat('#59676B'), (*a, z), (0, pi / 2, rz), (1, 1, d.length))
    for i in range(n): p = Vector(a) + d * ((i + .5) / n); o = empty((p.x, p.y, z), (0, 0, rz)); box((d.length / n * .78, .02, .55 + .12 * (i % 2)), (0, 0, -.56 - .12 * (i % 2)), mat(['#FFFFFF', '#F4A6C6', '#8FD3E0', '#F7D070'][i % 4], .8), 0, parent=o); swing(o, .28, 1, i * .14, 0)

def valizli(a, b, i=0, ph=0., c='#4FB3C9'):
    q = gez(a, b, i, ph); box((.22, .34, .42), (.32, .12, .06), mat(c, .5), .04, parent=q); box((.03, .03, .22), (.32, .1, .48), mat('#39474A', .5), .005, parent=q); return q

def havuz(x, y, w, d, n=3, seed=0, z=0.):
    box((w + .5, d + .5, .16), (x, y, -.06 + z), mat('#F7F3EA', .7), .04); box((w, d, .06), (x, y, .06 + z), mat('#35B8D6', .08), 0); rnd = random.Random(seed); YASAK.append((x - w / 2 - .5, x + w / 2 + .5, y - d / 2 - .5, y + d / 2 + .5))
    for i in range(int(w * d * .7)):
        X, Y = x + rnd.uniform(-.44, .44) * w, y + rnd.uniform(-.44, .44) * d; o = ball(1, (X, Y, .122 + z), mat('#A8EAF5', .3, emit=.3), sub=1); ph = rnd.random()
        def f(t, o=o, ph=ph): q = max(.02, math.sin(TAU * (t + ph))) * .2; o.scale = (q, q * .22, .006)
        anim(f)
    for i in range(n):
        r = .3 * min(w, d); cx = x + (i - (n - 1) / 2) * w / max(1, n) * .8; e = empty((cx, y, .1 + z)); ball(.15, (0, 0, .1), mat(SKIN[i % 4], .6), parent=e); ball(.158, (0, .03, .13), mat(['#E4572E', '#FFFFFF', '#F2B632'][i % 3], .6), (1, .95, .85), e); ball(.1, (-.02, .2, 0), mat(SKIN[i % 4], .6), (1.2, 1.8, .6), e, 2)
        kol = [empty((q * .16, .05, .0), parent=e) for q in (-1, 1)]; [ball(.05, (0, -.16, .03), mat(SKIN[i % 4], .6), (1, 2.6, 1), k, 2) for k in kol]; spin(kol[0], 2, 0); spin(kol[1], 2, 0)
        def g(t, e=e, cx=cx, i=i): a = TAU * (t + i / n); e.location[0] = cx + r * .8 * math.cos(a); e.location[1] = y + r * math.sin(a); e.rotation_euler[2] = a + pi
        anim(g)

def simit(x, y, z, c='#F2B632'): e = empty((x, y, z)); torus(.24, .09, (0, 0, 0), mat(c, .4), parent=e); bob(e, .02, 1, x); spin(e, 1)

def balkonlar(x, y, w, kat, n, c, z=.0, fh=.75, korkuluk='#FFFFFF', cam='#5E93A6', seed=0, der=.34):
    """Ön cepheye balkon sıraları"""
    t = Toplu(); rnd = random.Random(seed); cw = w / n
    for j in range(kat):
        for i in range(n):
            X, Z = x + (i - (n - 1) / 2) * cw, z + j * fh; a = cw * .8; t.kutu((a, .06, fh * .78), (X, y - .02, Z + .05), mat('#FFD98A', .3, emit=1.4) if rnd.random() < .22 else mat(cam if (i + j) % 2 else '#76ABBC', .08, .1)); t.kutu((a, der, .07), (X, y - der / 2, Z), mat('#F2EDE2', .7)); t.kutu((a, .03, .22), (X, y - der, Z + .07), mat(korkuluk, .5)); [t.kutu((.03, der, .22), (X + q * (a / 2 - .015), y - der / 2, Z + .07), mat(korkuluk, .5)) for q in (-1, 1)]
            if rnd.random() < .3: t.kutu((a * .5, .05, .12), (X, y - der - .03, Z + .2), mat([c, '#F4A6C6', '#F7D070'][rnd.randint(0, 2)], .7))
    t.koy()

def turizm0():
    """Aile pansiyonu: ahşap balkonlu iki katlı ev, çamaşır ipi, kahvaltı çardağı"""
    kadraj(12, (.2, -.35, 1.35)); cim(); y = -3.75; yol(y); avlu(.2, -.5, 6.6, 3.4, '#E2D2B4', '#CDBB98'); Y = 1.6; f = .2
    box((4.0, 2.8, 2.5), (-.5, Y, 0), mat('#FBF3E2', .8), .05); box((4.06, 2.86, .4), (-.5, Y, 0), mat('#A89A86', .9), .03); besik(-.5, Y, 2.5, 4.0, 2.8, 1.0, '#C8553D'); chimney(.9, Y + .5, 2.9, .9, TZ, .7); YASAK.append((-3, 2.2, -.5, 3.6))
    t = Toplu(); [pencere(t, x, f, z, .85, .95, 1, 1, lit=l, seed=s_, cerceve='#4F8F8A') for x, z, l, s_ in ((-1.8, 1.4, 0, 1), (.8, 1.4, 1, 2), (.85, .35, 1, 3), (-1.85, .35, 0, 4))]; pencere(t, -2.5, Y, 1.4, 1.9, .95, 2, 1, True, 3, .5, cerceve='#4F8F8A'); pencere(t, -2.5, Y, .4, 1.9, .9, 2, 1, True, 5, .5, cerceve='#4F8F8A'); t.koy()
    box((.8, .1, 1.3), (-.5, f, 0), mat('#4F8F8A', .6), .04); box((.36, .12, .4), (-.5, f, .7), mat('#FFD98A', .2, emit=.9), .02)
    box((4.0, .62, .1), (-.5, f - .3, 1.32), mat('#A87848', .8), .02); cit(-2.45, f - .58, 1.45, f - .58, '#B98A56'); bpy.data.objects[-1] if 0 else None
    for o in list(bpy.context.scene.collection.objects)[-1:]: o.location[2] = 1.42
    [box((.09, .09, 1.35), (x, f - .56, 0), mat('#A87848', .8), .01) for x in (-2.4, 1.4)]; [saksi(x, f - .66, c, .9, 1.62) for x, c in ((-2.05, '#E8457A'), (1.05, '#E8457A'))]
    tabela('AİLE PANSİYONU', -.5, f - .7, 1.42, .34, '#8A5A34', '#FFF3D6'); amblem('turizm', (2.7, .9, 0), .01) if 0 else None
    person((.35, f - 1.0, 0), '#D65C94', .3, skin=2, hair=3, apron='#FFFFFF', wave=True)
    # çardak
    for a in (2.35, 4.05):
        for b in (-1.3, .3): box((.1, .1, 1.6), (a, b, 0), mat('#A87848', .8), .01)
    t = Toplu(); [t.kutu((.08, 2.0, .08), (2.25 + i * .32, -.5, 1.6), mat('#B98A56', .8)) for i in range(7)]; t.koy(); [ball(.2, (2.3 + (i * .47) % 1.9, -1.2 + (i * .71) % 1.7, 1.76), mat('#5FAE43' if i % 2 else '#4E9B4A', .9), (1.3, 1, .5), sub=2) for i in range(14)]; [ball(.07, (2.4 + i * .5, -1.3, 1.5), mat('#7A4FB0', .4), (1, 1, 1.5), sub=2) for i in range(4)]
    masa(3.2, -.5, '#FFFFFF', 3, 1, 1.05, sem=False); YASAK.append((1.8, 4.6, -2, 1)); camasir((3.0, 2.0), (5.2, 2.2)); YASAK.append((2.6, 5.6, 1.4, 3))
    kervan(taksi, 1, ((dis(y - .65, -1), y - .65), (dis(y - .65, 1), y - .65)), ph=.4); trafik(y, sol=[lambda k: oto('#4FB3C9', 'mini', k=k)], ph=.75)
    valizli((-2.35, -1.8), (-.6, -1.6), 0, .1); e = empty((-1.7, -.75, 0)); ball(.14, (0, 0, .16), mat('#E09A4A', .8), (1.5, .8, .9), e); ball(.1, (.22, 0, .3), mat('#E09A4A', .8), parent=e, sub=2); k = empty((-.2, 0, .2), (0, -.6, 0), e); cyl(.03, .3, (0, 0, 0), mat('#E09A4A', .8), parent=k, seg=8); swing(k, .5, 1, 0, 0); [ball(.035, (.22, q, .4), mat('#E09A4A', .8), parent=e, sub=1) for q in (-.06, .06)]
    saksi(-2.75, -.1, '#E8457A'); lamp(-2.9, -1.6); cevre(4, 10, seed=12, arka=5.0, cam=.25)

def turizm1():
    """Butik otel: taş revaklı avlu, fıskiye, ışık zincirleri (sağdan bakış)"""
    kadraj(15.5, (.2, -.1, 1.5), True); cim(); y = -4.3; yol(y); avlu(0, .7, 10.4, 6.6, '#E9DCC3', '#D3C3A4', .8); tas = '#EBD9B8'
    h = bina(0, 3.4, 9.0, 2.0, 3, TZ, tas, .85, 8, 3, .4, tac=False, cerceve='#FFFFFF', gz=.68); besik(0, 3.4, h, 9.0, 2.0, .8, '#C8553D', tas)
    h2 = bina(-3.7, .9, 1.7, 3.2, 2, TZ, tas, .85, 2, 5, .3, tac=False, cerceve='#FFFFFF', gz=.68); gab = eski.gable; gab(-3.7, .9, h2, 1.7, 3.2, .6, '#C8553D')
    # sağ kanat alçak: teras
    box((1.7, 3.2, 1.3), (3.7, .9, 0), mat(tas, .8), .05); box((1.9, 3.4, .12), (3.7, .9, 1.3), mat(TZ, .6), .03); t = Toplu(); pencere(t, 4.55, .9, .3, 2.6, .9, 3, 1, True, 2, .7, cerceve='#FFFFFF'); pencere(t, 3.7, -.7, .3, 1.2, .9, 1, 1, False, 2, 1, cerceve='#FFFFFF'); t.koy(); masa(3.7, .2, '#4F8F8A', 2, 2, .8, 1.42); masa(3.7, 1.7, '#4F8F8A', 2, 4, .8, 1.42)
    for i in range(6): X = -2.4 + i * .96; box((.18, .18, 1.32), (X - .48, 2.05, 0), mat('#FFFFFF', .7), .03); prism(((-.42, .42), (.42, .42), (.42, 0), (.3, .2), (.12, .31), (-.12, .31), (-.3, .2), (-.42, 0)), .12, (X, 2.05, .92), mat('#FFFFFF', .7), .01)
    box((5.9, .5, .1), (0, 2.2, 1.42), mat(TZ, .6), .02)
    tabela('BUTİK OTEL', 0, 2.2, 2.55, .56, '#7A3F2E', '#FFF3D6'); fountain(0, .2); torus(1.15, .1, (0, .2, .03), mat('#5FAE55', .9))
    for a, b in (((-2.8, 2.2, 2.3), (2.8, -.4, 1.9)), ((2.8, 2.2, 2.3), (-2.8, -.5, 2.0))): flama(a, b, 10, sark=.3, isik=True)
    for x in (-1.9, 1.9): masa(x, -.9, TZ, 2, int(x > 0) * 3, .95); saksi(x * 1.4, -2.03, '#E8457A', 1.2)
    [palmiye(x, -1.9, .95, i * .4) for i, x in enumerate((-4.6, 4.8))]; [person((x, -1.6, 0), '#B5402F', r_, hat='#B5402F', skin=i, wave=i == 0, pants='#2F2A3A') for i, (x, r_) in enumerate(((-.7, .2), (.7, -.2)))]
    valizli((1.4, -2.68), (3.3, -2.68), 2, .3); q = valizli((-3.8, -2.68), (-1.6, -2.68), 4, .6, '#F2B632'); bayrak(-2.75, -1.5, 2.6, TZ); bayrak(2.7, -1.5, 2.6, '#4FB3C9', ph=.3); [lamp(x, -2.6) for x in (-5.0, 5.0)]
    kervan(lambda k: oto('#F7F3EA', 'sedan', k=k), 1, ((dis(y - .65, -1), y - .65), (dis(y - .65, 1), y - .65))); trafik(y, sol=[taksi, lambda k: otobus(TZ, k)], ph=.3); amblem('turizm', (3.4, 3.4, h + .8), .01) if 0 else None; cevre(5, 12, seed=4, arka=6.4, cam=.3)

def cati_bari(x, y, w, d, z, c, seed=0):
    """Çatı terası: korkuluk, şemsiye, bar, insanlar"""
    box((w, d, .06), (x, y, z), mat('#C99C67', .8), .01); t = Toplu()
    for q in (-1, 1): t.kutu((w, .04, .3), (x, y + q * (d / 2 - .03), z), mat('#CFE6EC', .1)); t.kutu((.04, d, .3), (x + q * (w / 2 - .03), y, z), mat('#CFE6EC', .1))
    t.koy(); [masa(x + (i - 1) * w * .3, y - d * .12 + (i % 2) * d * .2, c, 2, i + seed, .72, z + .05) for i in range(3)]

def turizm2():
    """Şehir oteli: sundurmalı giriş, dikey tabela, dalgalanan bayraklar, taksiler"""
    kadraj(21, (.4, .3, 2.9)); cim(renk='#A9C79A'); y = -4.6; yol(y); yol_dik(8.6, y + 1.35, 30); avlu(-.4, 1.2, 14.4, 7.4, '#D9D4CA', '#C4BEB2', 1.2); Y = 2.6; f = Y - 1.6
    box((8.4, 3.2, 7.2), (-.6, Y, 0), mat('#F3E7D6', .6), .06); box((8.5, 3.3, .3), (-.6, Y, 7.2), mat(TZ, .5), .05); balkonlar(-1.1, f, 7.2, 7, 7, TZ, 1.75, .76, seed=3); t = Toplu(); pencere(t, -4.8, Y, 1.75, 2.8, 5.3, 4, 7, True, 4, .3); t.koy()
    box((8.44, .1, 1.2), (-.6, f, .15), mat('#7FB4C3', .1, emit=.12), .02); box((8.6, 3.4, .14), (-.6, Y, 1.42), mat(TZ, .5), .03); cati_bari(-1.4, Y, 5.4, 2.6, 7.5, TZ); box((1.6, 1.8, .9), (2.6, Y + .2, 7.5), mat('#EADFCB', .7), .05)
    e = box((.9, .34, 4.9), (3.1, f - .18, 2.0), mat('#7A3226', .5), .06); [text(h, .95, (3.1, f - .38, 6.15 - i * 1.13), mat('#FFE9B8', emit=1.6)) for i, h in enumerate('OTEL')]; [nabiz(ball(.06, (3.1 + q * .38, f - .37, 2.2 + i * .5), mat('#FFD25A', emit=4), sub=1), .6, 1, i / 10) for i in range(10) for q in (-1, 1)]
    # sundurma + döner kapı
    box((3.6, 2.0, .2), (-1.2, f - 1.0, 1.5), mat(TZ, .5), .06); box((3.64, .06, .1), (-1.2, f - 2.01, 1.55), mat('#FFE9B8', emit=2), 0); [cyl(.08, 1.5, (x, f - 1.8, 0), mat('#F1C453', .3, .7), seg=12) for x in (-2.8, .4)]; box((1.4, 3.0, .03), (-1.2, f - 1.4, -.035), mat('#B5402F', .9), .0); tabela('ŞEHİR OTELİ', -1.2, f - 1.9, 1.72, .5, '#7A3226')
    cyl(.55, .1, (-1.2, f - .1, 1.25), mat('#F1C453', .3, .7)); d = empty((-1.2, f - .1, .02)); [box((1.0, .04, 1.2), (0, 0, 0), mat('#CFE6EC', .05), 0, (0, 0, i * pi / 2), d) for i in range(2)]; spin(d, 1)
    [bayrak(x, f - 2.4, 3.0, c, ph=i * .2, s=1.2) for i, (x, c) in enumerate(((-6.4, TZ), (-5.6, '#4FB3C9'), (-4.8, '#F2B632')))]
    [person((x, f - 1.5, 0), '#7A3226', r_, hat='#7A3226', skin=i, wave=i == 0) for i, (x, r_) in enumerate(((-2.2, .2), (-.2, -.3)))]; valizli((-.9, -2.3), (1.4, -2.2), 1, .2); valizli((3.2, -1.9), (5.4, -1.9), 2, .7, '#F2B632')
    o = otobus('#4FB3C9'); o.location = (4.2, -1.0, -.04); fountain(-5.0, -.6)
    kervan(taksi, 3, ((dis(y - .65, -1), y - .65), (dis(y - .65, 1), y - .65))); trafik(y, sol=[lambda k: oto('#D0402F', 'suv', k=k), lambda k: otobus(TZ, k)], n=2); yayalar(-2.85, 4, 5); [lamp(x, -2.9) for x in (-6.8, -2.8, 2.4, 6.2)]; [tree(x, yy, 1.3) for x, yy in ((-7.4, .4), (6.0, .6), (6.2, 3.6))]; cevre(9, 8, True, seed=9, arka=6.6)

def kumsal(y0, y1): b = K['w'] * 2; box((b * 2, y1 - y0, .2), (0, (y0 + y1) / 2, -.3), mat('#F1DDAB', 1.), 0); YASAK.append((-b, b, y0, y1 + .4))
def kopuk(y1):
    """Kıyıya vuran dalga kenarı"""
    for j, ph in enumerate((0, .5)):
        o = empty((0, y1, 0)); [ball(1, (-22 + i * 1.5 + j * .7, .12 * math.sin(i * 2.3), -.375), mat('#FFFFFF', .6), (.95, .13, .03), o, 2) for i in range(30)]
        def f(t, o=o, ph=ph): u = (t + ph) % 1; o.location[1] = y1 - .5 + .85 * math.sin(pi * u) - .3 * u; o.scale = (1, .3 + 1.2 * math.sin(pi * u), max(.02, math.sin(pi * u)))
        anim(f)

def kaydirak(x, y, c, h=2.0):
    cyl(.08, h, (x, y, 0), mat('#C9D2D4', .4, .4), seg=10); box((.7, .7, .1), (x, y, h), mat('#FFFFFF', .6), .03); t = Toplu(); [t.kutu((.4, .05, .04), (x, y + .5 - i * .02, .2 + i * .25), mat('#C9D2D4', .4)) for i in range(int(h * 4))]; t.koy(); once = None; P = []
    for i in range(27): u = i / 26; a = u * TAU * 1.15 - pi / 2; R = .75; P.append(Vector((x + R * math.cos(a) * min(1, u * 5), y - .75 - R * math.sin(a), h + .08 - (h - .1) * u)))
    for a, b in zip(P, P[1:]): d = b - a; q = d.to_track_quat('X', 'Z').to_euler(); box((d.length + .06, .42, .06), a.lerp(b, .5), mat(c, .3), .01, q); [box((d.length + .06, .05, .16), a.lerp(b, .5) + Vector((-d.y, d.x, 0)).normalized() * s * .2, mat(c, .3), .01, q) for s in (-1, 1)]
    e = empty(); oturan((0, 0, -.25), '#F2B632', pi / 2, 2, parent=e, scale=.75)
    def f(t): j = min(25.99, ((t * 1.0) % 1) * 26); i = int(j); p = P[i].lerp(P[i + 1], j - i); d = P[i + 1] - P[i]; e.location = p; e.rotation_euler[2] = math.atan2(d.y, d.x); q = min(1, (t % 1) * 10, (1 - t % 1) * 10) + .001; e.scale = (q,) * 3
    anim(f)

def turizm3():
    """Tatil köyü: kumsal, dalgalar, havuz ve kaydırak, bungalovlar"""
    kadraj(25, (.2, -.6, 1.4)); cim(-3.2); kumsal(-6.4, -2.9); deniz(-6.2, '#35B5CF'); dalgalar(-6.6, n=26, derin=6); kopuk(-6.1); avlu(-.4, 2.0, 21, 9.0, '#EADFC8', '#D6C8A8', 1.2)
    # kademeli otel
    for j in range(4): q = 9.6 - j * 1.7; box((q, 3.4 - j * .5, .95), (-3.4 - j * .3, 5.2 + j * .25, j * .95), mat('#FBF6EC', .7), .04); balkonlar(-3.4 - j * .3, 3.5 + j * .5, q * .94, 1, max(2, 8 - 2 * j + (j > 1)), TZ, j * .95 + .02, .9, seed=j); box((q + .1, .3, .07), (-3.4 - j * .3, 3.6 + j * .5, .93 + j * .95), mat(TZ, .6), .02)
    t = Toplu(); [pencere(t, -3.4 - j * .3 - (9.6 - j * 1.7) / 2, 5.2 + j * .25, j * .95 + .1, 2.6 - j * .4, .8, 3, 1, True, j, .3) for j in range(4)]; t.koy(); tabela('TATİL KÖYÜ', -4.2, 5.2, 3.85, .8, '#1E7F92', '#FFFFFF')
    havuz(-3.4, .4, 6.6, 2.9, 3); [simit(x, yy, .16, c) for x, yy, c in ((-5.4, 1.2, '#F2B632'), (-1.4, -.3, '#E8457A'))]; [(semsiye(x, 2.45, [TZ, '#4FB3C9'][i % 2], 1.1, ph=i * .2), sezlong(x + .45, 2.5, '#FFFFFF', 0, i if i % 2 else None)) for i, x in enumerate((-6.2, -4.4, -2.6, -.8))]; kaydirak(1.0, 1.7, '#F2B632'); cyl(.95, .1, (1.6, -.2, -.02), mat('#35B8D6', .08))
    for i, (x, yy) in enumerate(((4.2, 3.0), (7.2, 3.4), (5.6, 6.2), (9.6, 5.4))):
        box((1.9, 1.7, 1.1), (x, yy, .15), mat('#F6E3BE', .8), .04); cyl(1.75, 1.15, (x, yy, 1.2), mat('#C9964F', 1.), r2=.12, seg=18); cyl(1.2, .5, (x, yy, 1.95), mat('#B98240', 1.), r2=.1, seg=18); box((.55, .06, .8), (x, yy - .86, .15), mat('#4F8F8A', .7), .02); box((2.1, .7, .12), (x, yy - 1.1, .04), mat('#A87848', .8), .02); YASAK.append((x - 1.6, x + 1.6, yy - 1.6, yy + 1.6))
    [palmiye(x, yy, 1.25 + .15 * (i % 3), i * .17) for i, (x, yy) in enumerate(((-9.6, -1.4), (-7.6, 1.8), (-.2, -2.0), (2.9, -.9), (3.0, 5.2), (8.6, 1.2), (10.4, -1.6), (-10.2, 3.6), (5.6, -2.0)))]
    for i in range(8): x = -9.5 + i * 2.6; semsiye(x, -4.2, [TZ, '#FFC42E', '#4FB3C9'][i % 3], 1.25, -.2, i * .3); sezlong(x + .55, -4.3, '#FFFFFF', 0, i if i % 3 != 1 else None, -.2)
    box((1.8, .9, .9), (8.4, -1.4, 0), mat('#A87848', .8), .03); prism(((-1.2, 0), (1.2, 0), (0, .8)), 1.5, (8.4, -1.4, 1.5), mat('#C9964F', 1.), .02); [cyl(.05, 1.5, (8.4 + a, -2.0, 0), mat('#8A5A34', .8), seg=8) for a in (-1, 1)]; person((8.4, -1.7, .35), '#FFFFFF', 0, skin=1, wave=True); tabela('BÜFE', 8.4, -2.15, 1.32, .3, TZ, '#FFFFFF')
    top = ball(.17, (0, 0, 0), mat('#E8457A', .5)); a, b = Vector((2.6, -5.0, .7)), Vector((4.9, -5.2, .7)); person((2.3, -5.0, -.2), '#F2B632', pi / 2 + .1, skin=1); person((5.2, -5.2, -.2), '#4FB3C9', -pi / 2, skin=2, hair=3)
    def f(t): u = 2 * t if t < .5 else 2 - 2 * t; p = a.lerp(b, u); top.location = (p.x, p.y, p.z + 1.4 * 4 * u * (1 - u))
    anim(f); kervan(lambda k: yelkenli(TZ, 1.3), 2, ((dis(-9.6, -1), -9.6), (dis(-9.6, 1), -9.6)), z=-.3)
    def jet(k): e = empty(); govde(1.3, .5, .3, '#F2B632', -.1, e, burun=.5); oturan((-.15, 0, .05), '#E4572E', pi / 2, 1, parent=e, scale=.75); [ball(.1, (-.75 - j * .28, 0, -.06), mat('#FFFFFF', .7), (1.6, 1 + j * .3, .5), e, 2) for j in range(4)]; bob(e.children[0], .05, 2); return e
    kervan(jet, 1, ((dis(-7.6, 1), -7.6), (dis(-7.6, -1), -7.6)), z=-.3); gez((-6.6, -2.2), (-4.6, -2.2), 4, .2); gez((3.6, .4), (5.4, .6), 0, .6); gez((-2.4, -5.3), (-.6, -5.2), 2, .3).scale = (.95,) * 3; cevre(3, 20, seed=14, arka=9.0, cam=.15)

def dag(x, y, h, r):
    cyl(r, h, (x, y, -.2), mat('#7F8F98', 1.), r2=.05, seg=9, bevel=0); cyl(r * .42, h * .4, (x, y, -.2 + h * .612), mat('#FFFFFF', .9), r2=.02, seg=9, bevel=0); YASAK.append((x - r, x + r, y - r * .7, y + r))

def teleferik(a, b, n=3, c=TZ):
    a, b = Vector(a), Vector(b)
    for y in (-.18, .18): d = b - a; link('tel', _tel(), mat('#39474A'), a + Vector((0, y, 0)), d.to_track_quat('Z', 'Y').to_euler(), (2.2, 2.2, d.length))
    for i in range(n):
        for yon in (1, -1):
            e = empty(); box((.05, .05, .5), (0, 0, -.5), mat('#39474A', .5), 0, parent=e); box((.85, .55, .6), (0, 0, -1.1), mat(c if yon > 0 else '#4FB3C9', .35), .1, parent=e); box((.87, .57, .24), (0, 0, -.86), mat('#22343B', .08), .02, parent=e)
            def f(t, e=e, i=i, yon=yon): u = (t + i) / n % 1; u = u if yon > 0 else 1 - u; p = a.lerp(b, u); e.location = (p.x, p.y - .18 * yon, p.z)
            anim(f)

def asansor(x, y, z0, z1, ph=0., yan=0):
    box((.5, .3, z1 - z0 + .6), (x, y, z0), mat('#BFE3EC', .05, .1), .03); o = box((.42, .34, .5), (x, y - .02, z0), mat('#FFE3A3', .3, emit=1.6), .04)
    def f(t): o.location[2] = z0 + (z1 - z0) * (.5 - .5 * math.cos(TAU * (t + ph)))
    anim(f)

def turizm4():
    """Otel zinciri: aynı markanın üç kulesi, dağa çıkan teleferik (sağdan bakış)"""
    kadraj(32, (.2, 1.0, 4.4), True); cim(); y = -5.6; yol(y); avlu(0, 1.35, 25, 9.9, '#DCD6CA', '#C6BFB1', 1.8)
    for i, (x, k, w) in enumerate(((-8.6, 9, 4.2), (-1.4, 14, 4.8), (6.0, 11, 4.2))):
        Y = 3.4; H = 1.5 + k * .66; box((w, 3.0, H), (x, Y, 0), mat('#F6EBDA', .6), .08); balkonlar(x - .3, Y - 1.5, w - .8, k, 4, TZ, 1.5, .66, seed=i + 2); t = Toplu(); pencere(t, x + w / 2, Y, 1.5, 2.6, k * .66, 3, k, True, i, .3); t.koy(); box((w + .5, 3.5, .3), (x, Y, H), mat(TZ, .5), .08); box((w + .02, .1, 1.1), (x, Y - 1.5, .15), mat('#7FB4C3', .1, emit=.12), .02)
        asansor(x + w / 2 - .32, Y - 1.62, .3, H - 1, i * .33); tabela('OTEL', x, Y - 1.2, H + .3, 1.0, '#7A3226', '#FFE9B8', emit=1.0); [cyl(.05, .4, (x + q, Y - 1.1, H + .2), mat(DARK, .5), seg=6) for q in (-.6, .6)]; box((w * .55, 1.1, .14), (x, Y - 2.0, 1.3), mat(TZ, .5), .05); YASAK.append((x - w / 2, x + w / 2, 1, 5.4)); [bayrak(x - w * .3 + q * w * .6, Y - 3.0, 2.4, c, ph=i * .2, s=1.1) for q, c in ((0, TZ), (1, '#4FB3C9'))]
    box((16, 2.4, 1.3), (-1.3, 3.9, 0), mat('#EADFCB', .7), .05); havuz(2.35, 3.8, 2.0, 1.6, 1, 3, 1.3) ; amblem('turizm', (-1.4, 4.4, 1.5 + 14 * .66 + .3), 1.5)
    dag(-7, 15.5, 8.0, 6.2); dag(-.6, 18.0, 10.0, 7.2); dag(-14, 17, 6.0, 5); teleferik((9.8, 5.8, 5.2), (-5.4, 13.6, 7.2), 3); box((2.0, 2.0, 4.0), (10.2, 5.8, 0), mat('#EADFCB', .7), .05); box((2.2, 2.2, .3), (10.2, 5.8, 5.2), mat(TZ, .5), .05); [box((.12, .12, 1.3), (10.2 + a, 5.8 + b, 4.0), mat('#7A3226', .5), .01) for a in (-.9, .9) for b in (-.9, .9)]
    fountain(-5.0, -1.2); fountain(2.4, -1.2); kervan(lambda k: otobus(TZ, k), 3, ((dis(y - .65, -1, pay=2.5), y - .65), (dis(y - .65, 1, pay=2.5), y - .65))); trafik(y, sol=[taksi, lambda k: oto('#E9EDEE', 'suv', k=k)], n=2); [valizli((x, -2.2), (x + 2, -2.3), i, i * .3, ['#4FB3C9', '#F2B632', '#D0402F'][i]) for i, x in enumerate((-9.8, -2.2, 5.2))]; yayalar(-3.7, 6, 2)
    [palmiye(x, yy, 1.4, i * .2) for i, (x, yy) in enumerate(((-11.6, -1), (-6.6, .4), (.8, .2), (3.6, .4), (8.8, .0), (11.4, -1.8)))]; [lamp(x, -3.4) for x in (-10, -4, 2, 8)]; cevre(3, 26, seed=6, arka=9.0, cam=.8)

def donme_dolap(x, y, r, c):
    e = empty((x, y, r + .6)); m = mat('#F7F8F6', .4)
    for yy in (-.35, .35): torus(r, .06, (0, yy, 0), m, (pi / 2, 0, 0), e)
    t = Toplu(); n = 12
    for i in range(n): a = i * TAU / n; [link('tel', _tel(), m, (0, yy, 0), (0, a, 0), (2.4, 2.4, r), e) for yy in (-.35, .35)]
    renk = [c, '#F2B632', '#4FB3C9']
    for i in range(n):
        o = empty(); box((.5, .5, .5), (0, 0, -.55), mat(renk[i % 3], .4), .1, parent=o); box((.52, .52, .18), (0, 0, -.36), mat('#22343B', .08), .02, parent=o)
        def f(t, o=o, i=i): a = TAU * (i + 3 * t) / n; o.location = (x + r * math.cos(a), y, r + .6 + r * math.sin(a))
        anim(f)
    def g(t): e.rotation_euler[1] = -TAU * 3 * t / n
    anim(g)
    for s in (-1, 1):
        for yy in (-.7, .7): a, b = Vector((x, y + yy * .6, r + .6)), Vector((x + s * r * .55, y + yy, 0)); d = b - a; link('tel', _tel(), mat(c, .5), a, d.to_track_quat('Z', 'Y').to_euler(), (7, 7, d.length))
    cyl(.22, 1.1, (x, y + .55, r + .6), mat(c, .5), rot=(pi / 2, 0, 0)); YASAK.append((x - r, x + r, y - 1, y + 1.5))

def turizm5():
    """Küresel otel markası: marina, yatlar, dönme dolap ve teraslı dev kule"""
    kadraj(38, (.2, .2, 4.4)); cim(-3.6); deniz(-3.5, '#2FAFCB'); dalgalar(-4, n=30, derin=8); box((90, 1.1, .7), (0, -3.2, -.62), mat('#E8DCC4', .8), .03); avlu(0, 2.8, 33, 11.0, '#E9DEC8', '#D3C5A6', 2.)
    # dev kule: kaydırılmış diskler
    x, Y = -.6, 4.2; cam = mat('#2E7F96', .08, .15); n = 20
    for j in range(n): u = j / (n - 1); r = 2.45 - .55 * u + .28 * math.sin(u * TAU); X = x + .9 * math.sin(u * pi * .9); cyl(r, .56, (X, Y, 1.4 + j * .56), cam, seg=32, bevel=0); cyl(r + .22, .13, (X, Y, 1.4 + j * .56), mat('#FBF6EC' if j % 5 else TZ, .5), seg=32, bevel=.02)
    top = 1.4 + n * .56; X = x + .9 * math.sin(.9 * pi); cyl(2.0, .2, (X, Y, top), mat(TZ, .5), seg=32); torus(1.35, .09, (X, Y, top + .9), mat(SIGN, .3, .6), (pi / 2, 0, 0)); amblem('turizm', (X, Y, top + .2), 1.5); cyl(3.4, 1.3, (x, Y, 0), mat('#F3E7D6', .7), seg=40); cyl(3.42, .7, (x, Y, .3), mat('#7FB4C3', .1, emit=.15), seg=40, bevel=0); cyl(3.6, .16, (x, Y, 1.28), mat(TZ, .5), seg=40); YASAK.append((-4.5, 3.4, 0, 8)); tabela('GRAND MARİNA OTEL', x, .55, 1.45, .72, '#7A3226', '#FFE9B8', emit=1.0)
    donme_dolap(11.2, 4.2, 3.4, TZ)
    for x_, k, s_ in ((-13.0, 6, 1), (-9.0, 9, 2)): Hh = 1 + k * .66; box((3.0, 2.8, Hh), (x_, 5.0, 0), mat('#F6EBDA', .6), .06); balkonlar(x_, 3.6, 2.7, k, 3, TZ, .9, .66, seed=s_); t = Toplu(); pencere(t, x_ - 1.5, 5.0, .9, 2.4, k * .66, 3, k, True, s_, .3); t.koy(); box((3.3, 3.1, .25), (x_, 5.0, Hh), mat(TZ, .5), .06); YASAK.append((x_ - 2, x_ + 2, 3, 7))
    helipad(-9.0, 5.0, 1 + 9 * .66 + .25); bina(5.6, 6.0, 3.0, 2.8, 8, TZ, '#EADFCB', seed=8, lit=.4)
    havuz(-10.8, .6, 5.0, 2.2, 3, 2); [(semsiye(xx, 2.25, [TZ, '#4FB3C9'][i % 2], 1.1), sezlong(xx + .5, 2.2, '#FFFFFF', 0, i)) for i, xx in enumerate((-12.8, -11, -9.2))]
    # iskeleler ve yatlar
    for i, xx in enumerate((-9.6, -4.6, .4, 5.4)):
        box((.6, 4.6, .12), (xx, -5.9, -.3), mat('#C99C67', .8), .02); t = Toplu(); [t.kutu((.12, .12, .7), (xx + a, -4.2 - b * 1.2, -.6), mat('#8A5A34', .8)) for a in (-.3, .3) for b in range(4)]; t.koy()
        for s in (-1, 1): q = yat(1.0 + .12 * ((i + s) % 3), ['#FFFFFF', '#1D4F63', '#FFFFFF'][(i + s) % 3]); q.location = (xx + s * 1.25, -6.3, -.3); q.rotation_euler[2] = -pi / 2; bob(q, .05, 1, i * .2 + s * .1); swing(q, .05, 1, i * .3, 0)
    kervan(lambda k: yat(1.9), 2, ((dis(-10.6, -1), -10.6), (dis(-10.6, 1), -10.6)), z=-.35); kervan(lambda k: yelkenli('#F2B632', 1.5), 1, ((dis(-13.0, 1), -13.0), (dis(-13, -1), -13.0)), z=-.35) if 0 else None
    fountain(4.6, -.4); [palmiye(xx, yy, 1.6, i * .13) for i, (xx, yy) in enumerate(((-15, -1.6), (-7.0, -1.8), (-5.2, 2.6), (7.6, -1.9), (8.4, 1.6), (13.6, -1.2), (15.0, 2.0)))]
    yayalar(-1.4, 8, 4, -14, 14); kervan(taksi, 3, ((dis(9.2, -1), 9.2), (dis(9.2, 1), 9.2)), z=-.04) if 0 else None; [lamp(xx, -2.3) for xx in (-12, -6, 0, 6, 12)]; [bayrak(4 + i * .9, .9, 3.0, c, ph=i * .15, s=1.3) for i, c in enumerate((TZ, '#4FB3C9', '#F2B632'))]
    cevre(9, 22, True, seed=16, arka=10.4)

# ================================================================ RESTORAN
RS = '#C7472F'
def doner(x, y, z, s=1.):
    """Dönen döner: istiflenmiş et dilimleri, arkada kızaran ocak"""
    e = empty((x, y, z), scale=s); box((.62, .1, 1.05), (0, .36, 0), mat('#59676B', .4, .6), .02, parent=e); [box((.46, .04, .15), (0, .3, .1 + i * .24), mat('#FF7A2E', emit=5), .02, parent=e) for i in range(4)]; d = empty((0, 0, .1), parent=e); cyl(.025, 1.12, (0, 0, -.06), mat('#C9D2D4', .3, .7), seg=8, parent=d)
    for i in range(9): r = .13 + .13 * math.sin(.35 + i * .23); o = cyl(r + .012 * (i % 2), .1, (.012 * math.cos(i * 2), .012 * math.sin(i * 2), .02 + i * .095), mat(['#8E4A26', '#A65A2E', '#7A3C1E'][i % 3], .6), seg=9, parent=d, bevel=.02); o.rotation_euler[2] = i
    ball(.1, (0, 0, .93), mat('#E5432D', .4), (1, 1, .7), d, 2); cyl(.3, .04, (0, 0, .02), mat('#C9D2D4', .3, .7), parent=e); spin(d, 1); return e

def restoran0():
    """Köşe dönercisi: açık tezgâhta dönen döner, usta ve müşteriler"""
    kadraj(10.8, (.25, -.75, 1.15)); cim(); y = -3.75; yol(y); yol_dik(5.0, y + 1.35, 20); avlu(.15, .0, 6.5, 4.6, '#DDD3C2')
    X, Y, w, d, h = -.1, .95, 4.4, 2.8, 2.05; kesit(X, Y, w, d, h, RS, '#E9DFCB', '#F9EBD0', cati=1.0, alin=.3); box((w + .3, d + .3, .16), (X, Y, h + .12), mat(RS, .6), .05); box((w - .1, d - .1, .08), (X, Y, h + .28), mat('#D8CFBD', .9), .02); t = Toplu()
    for i in range(14):
        for j in range(3): t.kutu((.3, .02, .3), (X - 2.05 + i * .32, Y + 1.25, .32 + j * .32), mat('#FFFFFF' if (i + j) % 2 else '#F2C9A5', .3))
    t.koy(); f = Y - 1.4
    box((3.0, .5, .82), (X - .55, f + .32, 0), mat(RS, .5), .04); box((3.1, .62, .08), (X - .55, f + .3, .82), mat('#EDE6D8', .4), .02); box((3.02, .04, .1), (X - .55, f + .06, .36), mat(SIGN, .5), 0); doner(X - 1.0, f + .62, .86, 1.2); box((.9, .7, .86), (X - 1.0, f + .8, 0), mat('#C9D2D4', .3, .6), .03)
    u = person((X - .2, f + .82, .1), '#FFFFFF', -pi / 2 + .5, skin=0, hat='#FFFFFF', apron=RS); b = box((.03, .34, .06), (0, -.02, -.34), mat('#DDE4E5', .2, .8), .005, parent=bpy.data.objects[u['arms'][0]]); bpy.data.objects[u['arms'][0]].rotation_euler[0] = -1.3
    n = len(ANIM); a0 = bpy.data.objects[u['arms'][0]]; swing(a0, .35, 2, 0, 0); person((X + .75, f + .82, .1), '#F2B632', .1, skin=2, hat=RS, apron='#FFFFFF', ph=.4)
    [cyl(.07, .02 + .05 * i, (X + .1 + i * .3, f + .25, .9), mat(['#7CC24A', '#E5432D', '#F7F3EA'][i], .6)) for i in range(3)]; [ball(.09, (X - .6 + i * .22, f + .2, .94), mat('#E8B870', .7), (1.6, .8, .7), sub=2) for i in range(3)]
    tabela('DÖNERCİ', X, f - .1, 2.42, .62, DARK); awning(X + 1.2, f + .05, 1.93, 1.9, RS, 5); box((3.6, .1, .05), (X, f + .3, h - .02), mat('#FFF1C9', emit=5), .01); doner(X - 1.25, Y + .4, h + .36, 1.0); chimney(X + 1.5, Y + .8, h + .3, .9, RS, .8)
    [person((x, f - .95 + q, 0), GOMLEK[i], pi + r_, skin=i + 1, hair=i, ph=i * .3, scale=sc) for i, (x, q, r_, sc) in enumerate(((X - 1.0, 0, .1, 1), (X - .35, -.1, -.2, .8), (X + .5, .1, -.4, 1)))]
    # yüksek masa
    for i, x in enumerate((2.75,)): cyl(.34, .05, (x, -1.3, .72), mat('#FFFFFF', .5)); cyl(.035, .72, (x, -1.3, 0), mat('#39474A', .5), seg=8); cyl(.2, .04, (x, -1.3, 0), mat('#39474A', .5)); ball(.09, (x - .1, -1.32, .8), mat('#E8B870', .7), (1.6, .8, .7), sub=2); cyl(.05, .16, (x + .14, -1.22, .77), mat('#F7F3EA', .4), seg=12); person((x + .62, -1.25, 0), '#5C6BC0', -pi / 2, skin=3); person((x - .1, -.72, 0), '#D65C94', 0, skin=2, hair=3, ph=.5)
    trafik(y, sag=[lambda k: oto('#4B8F8C', 'mini', k=k)], sol=[lambda k: moto(RS, k, 2)], ph=.3); lamp(-2.8, -1.7); gez((1.0, -1.75), (2.1, -1.9), 1, .2); cevre(4, 8, seed=22, arka=4.6)

def garson(a, b, ph=0., i=0):
    q = gez(a, b, 5, ph, apron=RS); cyl(.17, .025, (.2, -.3, .74), mat('#C9D2D4', .2, .8), parent=q); ball(.07, (.2, -.3, .8), mat('#E0A23B', .6), (1.3, 1, .7), q, 2); k = bpy.data.objects[q['arms'][1]]
    def f(t): k.rotation_euler[0] = -1.35
    anim(f); return q

def restoran1():
    """Lokanta: bahçede masalar, asma, ışık zinciri (sağdan bakış)"""
    kadraj(14.6, (.2, -.3, 1.3), True); cim(); y = -4.4; yol(y); avlu(.3, .2, 10.6, 6.2, '#E2D2B4', '#CDBB98', .9); X, Y = -2.6, 1.8
    box((4.6, 2.9, 2.2), (X, Y, 0), mat('#F8E9CF', .8), .05); box((4.66, 2.96, .4), (X, Y, 0), mat('#A86A4C', .9), .03); besik(X, Y, 2.2, 4.6, 2.9, .95, '#A8452F', '#F8E9CF'); chimney(X - 1.4, Y + .6, 2.6, .9, RS, .85); f = Y - 1.45
    box((1.7, .1, 1.05), (X - 1.0, f, .55), mat('#6B3A28', .5), .03); box((1.54, .12, .9), (X - 1.0, f, .62), mat('#FFE3A3', .3, emit=.9), .01); box((.9, .1, 1.5), (X + .7, f, .04), mat('#6B3A28', .5), .03); box((.66, .12, .8), (X + .7, f, .56), mat('#FFD98A', .2, emit=.7), .02); awning(X - 1.0, f, 1.82, 2.1, RS, 7); tabela('LOKANTA', X + .4, f - .12, 2.12, .56, '#6B3A28'); t = Toplu(); pencere(t, X + 2.3, Y, .6, 2.2, 1.0, 2, 1, True, 1, .9); t.koy()
    for i, (x, yy) in enumerate(((1.3, 1.9), (3.9, 2.0), (1.6, -.3), (4.2, -.4), (-1.0, -1.3))): masa(x, yy, RS if i % 2 == 0 else '#3E7F6A', 3 if i % 2 == 0 else 2, i * 2, 1.0)
    for p, q in (((-.2, 3.0, 2.2), (5.2, -1.6, 2.1)), ((5.3, 3.0, 2.2), (-.1, -1.6, 2.1))): flama(p, q, 12, sark=.32, isik=True); [cyl(.04, 2.25, (*v[:2], 0), mat('#6B3A28', .7), seg=8) for v in (p, q)]
    cit(.0, -2.2, 5.3, -2.2, '#FFFFFF'); cit(5.35, -2.2, 5.35, 3.0, '#FFFFFF'); [saksi(x, -2.35, c, 1.1) for x, c in ((.6, '#E8457A'), (2.0, '#F7D070'), (3.4, '#E8457A'), (4.8, '#F7D070'))]
    garson((.13, -.35), (.13, 1.5), .1); garson((2.9, -1.72), (.4, -1.72), .55); person((X + 1.35, f - .6, 0), '#FFFFFF', .3, skin=0, hat='#FFFFFF', apron=RS, wave=True); box((.55, .1, .8), (-2.4, -1.6, .05), mat('#2F3A36', .8), .02, (-.2, 0, 0)); text('BUGÜN', .15, (-2.4, -1.72, .66), mat('#FFFFFF', emit=.3), (pi / 2 - .2, 0, 0)); text('MANTI', .17, (-2.4, -1.7, .42), mat('#FFD25A', emit=.3), (pi / 2 - .2, 0, 0))
    trafik(y, sag=[lambda k: oto('#F2B632', 'sedan', k=k)], sol=[lambda k: oto('#5C6BC0', 'suv', k=k)], ph=.1); gez((-4.6, -2.0), (-3.0, -1.9), 1, .2); lamp(-5.0, -2.4); amblem('restoran', (0, 0, 0), .01) if 0 else None; cevre(5, 11, seed=17, arka=5.6, cam=.3)

def restoran2():
    """Şehir restoranı: iki katlı cam cephe, teras sofraları, döner tabak"""
    kadraj(18.5, (.3, .0, 2.0)); cim(renk='#A9C79A'); y = -4.7; yol(y); yol_dik(8.0, y + 1.35, 30); avlu(-.4, .8, 13.0, 7.0, '#D9D4CA', '#C4BEB2', 1.1); X, Y, w, d = -1.0, 2.2, 8.4, 4.0; f = Y - 2
    kesit(X, Y, w, d, 2.3, RS, '#B98A5E', '#F6E3C8', cati=1.0, alin=.34); box((w + .1, d + .1, .16), (X, Y, 2.44), mat('#EDE6D8', .7), .03)
    t = Toplu(); [t.kutu((.06, .1, 2.3), (X - w / 2 + .1 + i * 2.06, f + .02, 0), mat(DARK, .5)) for i in range(5)]; t.kutu((w - .2, .05, .3), (X, f + .02, 0), mat('#EDE6D8', .6)); t.koy(); box((w - .4, .1, .05), (X, f + .7, 2.2), mat('#FFF1C9', emit=4), 0)
    [masa(X - 3.0 + i * 1.75, f + .95, RS, 2, i, .85, sem=False) for i in range(4)]; box((4.6, .5, .95), (X + .6, Y + .9, 0), mat('#6B3A28', .6), .03); [person((X - .8 + i * 1.3, Y + 1.4, 0), '#FFFFFF', 0, hat='#FFFFFF', skin=i, apron=RS, ph=i * .3) for i in range(3)]; [cyl(.1, .5, (X - 3 + i * 1.75, f + .95, 1.8), mat('#FFD98A', emit=2.5), r2=.03, seg=12) for i in range(4)]
    # üst kat: camlı salon + teras
    box((3.6, 3.4, 1.9), (X + 2.2, Y + .1, 2.6), mat('#F6E3C8', .7), .05); t = Toplu(); pencere(t, X + 2.2, Y - 1.6, 2.75, 3.4, 1.6, 4, 1, False, 1, .8, .8, .85, DARK); pencere(t, X + .4, Y + .1, 2.75, 3.1, 1.6, 3, 1, True, 1, .8, .8, .85, DARK); t.koy(); box((3.9, 3.7, .18), (X + 2.2, Y + .1, 4.5), mat(RS, .5), .05); cati_bari(X - 1.9, Y, 4.2, 3.6, 2.6, RS, 3); amblem('restoran', (X + 2.2, Y + .1, 4.68), 1.5); flama((X - 3.9, f + .2, 4.4), (X + .3, f + .3, 4.6), 9, sark=.3, isik=True); cyl(.04, 1.9, (X - 3.9, f + .2, 2.6), mat(DARK, .5), seg=8)
    tabela('ŞEHİR RESTORANI', X - .6, f - .14, 2.28, .62); box((1.3, 2.0, .03), (X + 3.0, f - 1.0, -.035), mat('#B5402F', .9), 0); person((X + 2.2, f - .6, 0), '#24303A', .2, skin=2, wave=True); [saksi(X - 3.4 + i * 1.7, f - .4, '#E8457A', 1.1) for i in range(3)]
    masa(-6.0, -.8, RS, 3, 1); masa(4.8, .6, RS, 2, 4); masa(5.0, 2.8, RS, 2, 2); garson((2.7, -.95), (4.5, -.95), .3); garson((-4.3, -1.1), (-2.4, -1.1), .6)
    kervan(lambda k: moto(RS, k, 1), 3, ((7.35, 19), (7.35, y + .65), (dis(y + .65, -1), y + .65)), r=1.) ; box((1.0, .7, 1.1), (5.8, 5.2, 0), mat(DARK, .6), .03) if 0 else None
    trafik(y, sag=[lambda k: oto('#E9EDEE', 'suv', k=k), taksi], n=1); yayalar(-2.95, 4, 6, -7.2, 5); [lamp(x, -2.7) for x in (-6.4, -1.0, 4.4)]; tree(-6.6, 1.6, 1.3); tree(-6.8, 3.6, 1.4); cevre(8, 7, True, seed=19, arka=6.4)

def tencere(x, y, z, c='#C9D2D4', r=.24):
    cyl(r, .3, (x, y, z), mat(c, .25, .7)); cyl(r * .88, .02, (x, y, z + .29), mat('#D9722E', .5), bevel=0)
    for i in range(3):
        o = ball(.1, (x, y, z), mat('#FFFFFF', 1.), sub=2)
        def f(t, o=o, i=i): u = (t + i / 3 + x) % 1; o.location = (x + .06 * math.sin(6 * u + i), y, z + .35 + .8 * u); q = .11 * (.5 + u) * min(1, (1 - u) * 3) + .001; o.scale = (q,) * 3
        anim(f)
def yemek_urun(i, o): box((.36, .3, .1), (0, 0, 0), mat('#F7F3EA', .6), .02, parent=o); [ball(.07, (a, b, .11), mat(['#C7472F', '#6BAA4B', '#E0A23B', '#F2EDE2'][j], .7), (1.1, 1, .7), o, 2) for j, (a, b) in enumerate(((-.09, .06), (.09, .06), (-.09, -.06), (.09, -.06)))]

def restoran3():
    """Merkez mutfak: kesitten görünen ocaklar ve paketleme bandı, kapıdan çıkan kurye motorları (sağdan bakış)"""
    kadraj(22, (.2, .1, 1.7), True); cim(); y = -5.2; yol(y); avlu(0, 1.0, 19.5, 8.6, '#CFCABF', '#BAB4A8', 1.5); X, Y, w, d = 2.4, 2.6, 11.6, 5.0; f = Y - 2.5
    kesit(X, Y, w, d, 2.7, RS, '#E6E9E6', '#F4F6F2', cati=.42, alin=.5); tabela('MERKEZ MUTFAK', X, f - .06, 2.7, .74); t = Toplu()
    [t.kutu((.36, .02, .36), (X - 5.4 + i * .4, Y + 2.35, .35 + j * .4), mat('#FFFFFF' if (i + j) % 2 else '#CFE0DE', .85)) for i in range(28) for j in range(3)]; t.koy()
    for i in range(5): x = X - 4.6 + i * 1.9; box((1.5, .75, .8), (x, Y + 1.6, 0), mat('#C9D2D4', .3, .6), .03); box((1.2, .03, .3), (x, Y + 1.21, .3), mat('#39474A', .4), 0); tencere(x - .35, Y + 1.6, .8); tencere(x + .35, Y + 1.6, .8, '#E07B39' if i % 2 else '#C9D2D4'); person((x, Y + .85, 0), '#FFFFFF', pi, hat='#FFFFFF', skin=i, ph=i * .2)
    [chimney(X - 4 + i * 4, Y + 1.9, 2.7, 1.2, RS, .9) for i in range(3)]; bant((X - 5.4, Y - .5), (X + 5.4, Y - .5), 9, yemek_urun, .55, .55, '#8E9DA0'); [person((X - 4.2 + i * 2.1, Y - 1.15, 0), '#FFFFFF', pi, hat=RS, skin=i, apron=RS, ph=i * .23) for i in range(5)]; [koli(X - 4.6 + i * 3.4, f + .5, 5, seed=i, s=.9) for i in range(3)] if 0 else None
    # kurye bölümü
    box((4.4, 4.2, 2.3), (-6.3, 3.0, 0), mat(WALL, .8), .05); box((4.6, 4.4, .2), (-6.3, 3.0, 2.3), mat(RS, .5), .05); kapi(-7.2, .9, 1.4, 1.5, SIGN); kapi(-5.3, .9, 1.4, 1.5, SIGN); tabela('KURYE', -6.3, .75, 2.36, .56, SIGN, '#24403E'); amblem('restoran', (-6.3, 3.3, 2.5), 1.4)
    kervan(lambda k: moto(RS, k, 1), 5, ((-7.2, 2.4), (-7.2, -2.0), (-7.2, y + .65), (-6.0, y - .65), (dis(y - .65, 1), y - .65)), r=.9, z=-.04)
    for i in range(5): o = moto(RS, surucu=False); o.location = (-4.6 + i * .8, -1.6, 0); o.rotation_euler[2] = -pi / 2 - .3
    o = truck('#3E8E5A', '#FBFBF7', stripe='#3E8E5A'); o.location = (5.4, -1.35, 0); [eski.goods('gida', 7.8, -1.0, 1.0), koli(3.4, -1.3, 7)]; tasiyan((3.0, -2.3), (1.0, -2.2), 0, .3, hat=RS); tasiyan((7.9, -2.2), (6.4, -2.4), 2, .6, hat=RS); a = forklift(load='#7CC24A'); eski.swing_x(a, .4, .9, -1.3)
    trafik(y, sol=[kamyon('#3E8E5A'), lambda k: oto('#F2B632', 'mini', k=k)], n=2, ph=.4); [lamp(x, -3.1) for x in (-8.6, -1.4, 8.6)]; gez((-9.0, -2.4), (-8.0, -1.0), 3, .4); cevre(6, 15, seed=25, arka=7.0)

def sube(x, y, s, c=RS, rz=0., ad='LEZZET', seed=0, w=3.4):
    """Zincir şubesi: hep aynı marka dili"""
    e = empty((x, y, 0), (0, 0, rz), scale=s); box((w, 2.6, 1.7), (0, 0, 0), mat('#F9EBD0', .7), .05, parent=e); box((w + .24, 2.84, .42), (0, 0, 1.55), mat(c, .45), .08, parent=e); box((w + .26, 2.86, .08), (0, 0, 1.62), mat(SIGN, .5), .01, parent=e); box((w * .56, .08, 1.0), (-w * .16, -1.3, .3), mat('#FFE3A3', .3, emit=.9), .02, parent=e); t = Toplu(); [t.kutu((.05, .1, 1.05), (-w * .16 - w * .28 + i * w * .14, -1.31, .28), mat(DARK, .5)) for i in range(5)]; t.kutu((.06, 2.0, 1.0), (K['yon'] * w / 2, 0, .3), mat('#FFE3A3', .3, emit=.7)); t.koy(e); box((.62, .1, 1.25), (w * .32, -1.3, .02), mat(DARK, .5), .02, parent=e)
    box((w * .62, .12, .66), (0, -1.3, 1.95), mat(c, .5), .06, parent=e); text(ad, .46, (0, -1.38, 2.27), mat('#FFFFFF', emit=.5), parent=e); d = empty((w * .22, .4, 1.97), parent=e, scale=.8); am = amblem('restoran', (0, 0, 0), 1.0); am.parent = d; YASAK.append((x - w * s / 2 - .4, x + w * s / 2 + .4, y - 1.6 * s, y + 1.6 * s)); return e

def totem(x, y, h, c=RS):
    cyl(.14, h, (x, y, 0), mat('#C9D2D4', .3, .6), seg=14); e = empty((x, y, h)); box((2.0, .5, 1.1), (0, 0, 0), mat(c, .4), .14, parent=e)
    for r in (0, pi): p = empty(rot=(0, 0, r), parent=e); text('LEZZET', .52, (0, -.27, .55), mat('#FFFFFF', emit=.8), parent=p)
    ball(.4, (0, 0, 1.25), mat('#DDE4E5', .15, .85), (1, 1, .8), e); cyl(.5, .05, (0, 0, 1.12), mat(SIGN, .4), parent=e); spin(e, 1)

def restoran4():
    """Restoran zinciri: kavşakta aynı markanın dört şubesi, arabaya servis döngüsü, dönen totem"""
    kadraj(28, (.4, .2, 2.0)); cim(); y = -1.9; yol(y); yol_dik(1.0, y + 1.35, 40); box((2.7, 30, .062), (1.0, y - 1.3 - 15, -.079), mat('#56636A', .95), 0); YASAK.append((-.8, 2.8, -40, y))
    avlu(-6.4, 3.1, 11.4, 6.0, '#D9D4CA', '#C4BEB2', 1.3); avlu(8.3, 3.8, 11.3, 7.4, '#D9D4CA', '#C4BEB2', 1.3); avlu(-6.4, -6.2, 11.4, 5.0, '#D9D4CA', '#C4BEB2', 1.3); avlu(8.3, -6.3, 11.3, 5.2, '#D9D4CA', '#C4BEB2', 1.3)
    sube(-7.8, 3.6, 1.35, seed=1); sube(7.6, 3.6, 1.7, w=4.2); sube(-5.4, -6.2, 1.15); sube(8.0, -6.6, 1.0, w=4.4); totem(-2.2, 2.2, 4.4); totem(3.9, -5.4, 2.8)
    box((9.4, 1.0, .02), (-7.0, 1.0, -.03), mat('#56636A', .9), 0) if 0 else None
    # arabaya servis
    yolr = ((3.35, .72), (3.35, 6.7), (12.3, 6.7), (12.3, .72)); [kervan(lambda k, c=c, tp=tp: oto(c, tp, k=k), 1, yolr, kapali=True, r=.85, ph=p, z=-.02) for c, tp, p in (('#F2B632', 'mini', 0), ('#4B8F8C', 'suv', .27), ('#E9EDEE', 'sedan', .52), ('#5C6BC0', 'mini', .77))] ; tabela('ARABAYA SERVİS', 9.4, .35, 1.0, .34, SIGN, '#24403E'); [cyl(.04, 1.0, (9.4 + q, .38, 0), mat(DARK, .5), seg=8) for q in (-1, 1)]
    [masa(x, yy, RS, 2 + i % 2, i, 1.0) for i, (x, yy) in enumerate(((-11.0, 1.8), (-4.6, 1.7), (-9.2, -5.6), (-1.6, -5.4)))]; ekran(-3.4, 4.9, 2.4, 3.2, 1.9, RS, 'akis'); [cyl(.08, 2.4, (-3.4 + q, 4.95, 0), mat('#59676B', .5), seg=8) for q in (-1, 1)]; [person((x, yy, 0), GOMLEK[i], pi * (i % 2), skin=i, hair=i, wave=i % 3 == 0) for i, (x, yy) in enumerate(((-8.8, 1.3), (-7.4, 1.4), (-5.6, -4.3 - .1), (13.4, 2.2)))]
    trafik(y, sag=[lambda k: moto(RS, k, 0), kamyon(RS)], sol=[lambda k: oto('#D65C94', 'mini', k=k), lambda k: moto(RS, k, 3)], n=2); kervan(lambda k: oto('#E9EDEE', 'sedan', k=k), 1, ((.35, 22), (.35, -20)), ph=.42) ; yayalar(-.25, 4, 3, -11, -2); yayalar(-3.6, 4, 9, 3, 11); [lamp(x, .1) for x in (-10, -5.4, 5.6, 13.4)]; cevre(8, 22, True, seed=33, arka=7.4)

def dev_catal(x, y, z, s, c='#DDE4E5'):
    """Çapraz çatal bıçak heykeli"""
    e = empty((x, y, z), scale=s); m = mat(c, .35, .2)
    a = empty((0, 0, 0), (0, .5, 0), e); box((.16, .12, 2.0), (0, 0, -.9), m, .04, parent=a); box((.52, .12, .3), (0, 0, 1.05), m, .06, parent=a); [box((.09, .1, .6), (-.2 + i * .2, 0, 1.25), m, .03, parent=a) for i in range(3)]
    b = empty((0, .14, 0), (0, -.5, 0), e); box((.17, .12, 1.7), (0, 0, -.9), mat(RS, .4), .04, parent=b); prism(((-.1, 0), (.2, 0), (.22, .8), (.02, 1.15), (-.1, 1.15)), .08, (0, 0, .8), m, .02, parent=b); return e

def restoran5():
    """Küresel restoran markası: servis kapağı taçlı merkez, dünya küresi, teslimat dronları"""
    kadraj(35, (.2, .6, 4.2)); cim(); y = -6.0; yol(y); avlu(0, 1.4, 31, 10.8, '#E3DACA', '#CDC2AE', 2.)
    h = camkule(0, 4.6, 5.0, 4.0, 14, RS, '#5A2A2E', seed=4, cizgi='#F2DCC4', lit=.3); cyl(2.9, .22, (0, 4.6, h), mat('#E8ECEC', .2, .8), seg=40); d = empty((0, 4.6, h + .24)); ball(2.35, (0, 0, 0), mat('#DDE4E5', .12, .9), (1, 1, .88), d, 4); ball(.3, (0, 0, 2.15), mat('#F1C453', .3, .8), parent=d); cyl(2.45, .2, (0, 0, 0), mat(RS, .5), parent=d, seg=40); bob(d, .22, 1); box((6.4, 2.0, 1.7), (0, 2.6, 0), mat('#F9EBD0', .7), .06); box((6.6, 2.2, .3), (0, 2.6, 1.6), mat(RS, .5), .06); box((5.6, .08, 1.1), (0, 1.6, .3), mat('#FFE3A3', .3, emit=.9), .02); tabela('DÜNYA MUTFAĞI', 0, 1.42, 1.72, .95, DARK)
    bina(-5.4, 5.2, 3.6, 3.4, 9, RS, '#F1E2CC', seed=7); bina(5.4, 5.4, 3.6, 3.4, 11, RS, '#E6D3BC', seed=9); dev_catal(-5.4, 5.2, 9 * .62 + 2.2, 2.2); sube(-11.2, 4.0, 1.5); sube(11.4, 4.0, 1.5); ekran(5.4, 3.55, 2.6, 2.9, 3.2, RS, 'akis')
    kure(8.0, -.6, 2.2, 1.35, '#2F8FC0'); cyl(.9, .7, (8.0, -.6, 0), mat(DARK, .5), r2=.5); fountain(0, -1.6); torus(2.0, .14, (0, -1.6, .02), mat('#5FAE55', .9))
    # yemek kamyonları
    for i, (x, c, ad) in enumerate(((-9.6, '#F2B632', 'DÖNER'), (-5.6, '#3E8E5A', 'PİDE'), (12.6, '#5C6BC0', 'ÇORBA'))):
        o = empty((x, -1.5, 0)); box((2.6, 1.1, 1.3), (0, 0, .22), mat(c, .4), .1, parent=o); box((1.5, .06, .6), (-.2, -.54, .72), mat('#FFE3A3', .3, emit=1), .01, parent=o); box((1.7, .5, .05), (-.2, -.75, 1.38), mat('#FFFFFF', .6), .01, (.3, 0, 0), o); text(ad, .34, (-.2, -.62, .46), mat('#FFFFFF', emit=.4), parent=o); person((-.2, -.2, .32), '#FFFFFF', 0, hat='#FFFFFF', skin=i, parent=o); [wheel(q, yy, .18, o) for q in (-.85, .85) for yy in (-.5, .5)]; [person((x - .5 + j * .7, -2.75, 0), GOMLEK[(i + j) % 6], pi, skin=i + j, hair=j) for j in range(2)]
    [kervan(lambda k: drone(RS, s=1.7), n, p, z=0, ph=q, kapali=True, r=3) for p, q, n in ((((-9, 0, 4.6), (-2, -2.5, 6.2), (8, .5, 7.6), (3.2, .6, 5.2)), 0, 2), (((-13, 2.4, 9.2), (-3.2, 2.2, 10.4), (-8, 2.6, 9.8)), .95, 1))]
    trafik(y, sag=[lambda k: moto(RS, k, 0), kamyon(RS), lambda k: moto(RS, k, 2)], sol=[tirla(RS), taksi], n=2); yayalar(-3.7, 8, 5, -14, 14); [masa(x, -.2, RS, 3, i, 1.05) for i, x in enumerate((-3.6, 3.6))]; [lamp(x, -3.6) for x in (-13, -7.5, -2.5, 4, 10.5)]; [tree(x, yy, 1.5, 0, x) for x, yy in ((-14, .4), (-7.6, 1.8), (-3.6, 1.9), (3.8, 2.0), (14.2, .4))]; cevre(10, 18, True, seed=41, arka=8.6)

# ================================================================ YAZILIM
YZ = '#4A56C6'
def calisma(x, y, i=0, z=0., rz=0., s=1., cift=False):
    """Masa, ışıklı ekran ve klavye başında insan; ekran -y'ye bakar"""
    e = empty((x, y, z), (0, 0, rz), scale=s); t = Toplu(); t.kutu((1.05, .52, .05), (0, .12, .5), mat('#E3C08F', .7)); [t.kutu((.05, .46, .5), (q, .12, 0), mat('#39474A', .6)) for q in (-.48, .48)]; t.kutu((.36, .13, .02), (0, -.04, .55), mat('#F7F8F6', .5)); c = [YZ, '#1E8F8A', '#7A4FB0'][i % 3]
    for q in ((-.26, .26) if cift else (0,)):
        t.kutu((.48 if cift else .66, .04, .4), (q, .26, .63), mat('#1B2140', .3)); t.kutu((.05, .05, .1), (q, .28, .55), mat('#1B2140', .3)); t.kutu((.44 if cift else .6, .01, .34), (q, .236, .66), mat(c, .4, emit=.9))
        for j in range(3): b = box((.3, .012, .035), (q - .02 * j, .228, .71 + j * .09), mat(['#FFFFFF', '#FFD25A', '#7BE0B2'][j], emit=1.6), 0, parent=e); nabiz(b, .3, 2, j * .3 + i * .17)
    t.kutu((.36, .34, .06), (0, -.42, .24), mat('#59676B', .7)); t.kutu((.34, .05, .34), (0, -.62, .32), mat('#59676B', .7)); t.kutu((.05, .05, .24), (0, -.42, 0), mat('#39474A', .6)); t.koy(e); oturan((0, -.42, .02), GOMLEK[i % 6], pi, i, True, parent=e); return e

def ampul(x, y, z, s=1.):
    e = empty((x, y, z), scale=s); nabiz(ball(.42, (0, 0, .72), mat('#FFE07A', .3, emit=1.6), parent=e), .07, 2); cyl(.2, .3, (0, 0, .12), mat('#C9D2D4', .3, .7), parent=e); cyl(.12, .14, (0, 0, 0), mat('#39474A', .5), parent=e)
    for i in range(7): a = i * TAU / 7; nabiz(box((.06, .06, .22), (.72 * math.sin(a), 0, .72 + .72 * math.cos(a) - .11 * math.cos(a)), mat('#FFC42E', emit=2.2), .02, (0, a, 0), e), .35, 2, i / 7)
    swing(e, .3, 1, 0, 2); return e

def telefon(x, y, z, h=3.2, rz=0.):
    """Dev telefon: ekranda uygulama kartları kayar"""
    e = empty((x, y, z), (0, 0, rz)); w = h * .52; box((w, .22, h), (0, 0, 0), mat('#1B2140', .25, .3), .12, parent=e); box((w * .9, .02, h * .9), (0, -.115, h * .05), mat('#26339A', .4, emit=.7), 0, parent=e); box((w * .3, .03, .07), (0, -.12, h * .9), mat('#10142C', .4), .01, parent=e)
    for i, c in enumerate(('#FFC42E', '#FF6B6B', '#5AD1C8', '#FFFFFF')):
        o = empty((0, -.135, 0), parent=e); box((w * .78, .02, h * .16), (0, 0, 0), mat(c, .5, emit=.8), .01, parent=o); box((w * .16, .03, w * .16), (-w * .27, -.005, h * .035), mat('#26339A', .5), .01, parent=o); box((w * .36, .03, .05), (w * .06, -.005, h * .09), mat('#26339A', .5), 0, parent=o)
        def f(t, o=o, i=i): u = (t + i) / 4; u %= 1; o.location[2] = h * (.08 + .74 * u); q = max(.001, min(1, u * 9, (1 - u) * 9)); o.scale = (q, 1, q)
        anim(f)
    return e

def raf_sunucu(x, y, z=0., n=6, seed=0, en=.62, yan=False):
    """Yanıp sönen sunucu dolapları"""
    t = Toplu(); rnd = random.Random(seed)
    for i in range(n):
        X = x + i * en; t.kutu((en - .05, .6, 1.6), (X, y, z), mat('#1C2538', .4, .3))
        for j in range(7): t.kutu((en - .16, .02, .15), (X, y - .305, z + .12 + j * .2), mat('#2E3B57', .5)); t.kutu((.12, .015, .035), (X - .12, y - .32, z + .17 + j * .2), mat(['#5AD1FF', '#7BE0B2', '#5AD1FF'][rnd.randint(0, 2)], emit=3))
        for j in range(2): nabiz(box((.07, .02, .05), (X + .14, y - .32, z + .16 + rnd.randint(0, 6) * .2), mat(['#FFC42E', '#7BE0B2'][j], emit=5), 0), .9, rnd.randint(1, 3), rnd.random())
    t.koy()

def sinyal(pts, n=3, c='#7FE3FF', r=.6):
    """Yerdeki fiber hattında akan veri"""
    S = yumusat(pts, r); serit(S, .16, '#2B3A86', -.032); m = mat(c, emit=4)
    for i in range(n): o = ball(1, (0, 0, 0), m, sub=2); yolcu(o, pts, r=r, k=1 / n, ph=i / n, z=.02); o.scale = (.26, .09, .06)

def ruzgar(x, y, h=5., ph=0., s=1.):
    cyl(.16 * s, h, (x, y, 0), mat('#F7F8F6', .4), r2=.08 * s); g = empty((x, y - .1, h), (0, 0, -.35)); box((.24 * s, .6 * s, .24 * s), (0, .1, -.12 * s), mat('#F7F8F6', .4), .06, parent=g); e = empty((0, -.28 * s, 0), (0, ph, 0), g); ball(.13 * s, (0, 0, 0), mat(YZ, .4), sub=2, parent=e)
    for i in range(3): a = empty((0, 0, 0), (0, i * TAU / 3, 0), e); prism(((-.09 * s, 0), (.12 * s, .3 * s), (.03 * s, 2.1 * s), (-.03 * s, 2.1 * s)), .04, (0, 0, 0), mat('#FFFFFF', .4), .01, parent=a)
    spin(e, 1, 1); YASAK.append((x - .8, x + .8, y - .8, y + .8))

def gunes(x, y, nx, ny, z=0.):
    t = Toplu()
    for i in range(nx):
        for j in range(ny): e = box((1.2, .78, .06), (x + i * 1.35, y + j * 1.0, z + .3), mat('#1F3A8A', .1, .3), .01, (.45, 0, 0)); t.kutu((.06, .06, .34), (x + i * 1.35, y + j * 1.0, z), mat('#8A979A', .5)); box((.03, .8, .07), (x + i * 1.35, y + j * 1.0, z + .3), mat('#C9D2D4', .4), 0, (.45, 0, 0))
    t.koy(); YASAK.append((x - 1, x + nx * 1.35, y - 1, y + ny))

def masatenisi(x, y, z=0.):
    box((1.5, .8, .05), (x, y, z + .46), mat('#2A6F97', .5), .01); box((.03, .86, .14), (x, y, z + .51), mat('#FFFFFF', .7), 0); [box((.06, .06, .46), (x + a, y + b, z), mat('#39474A', .6), 0) for a in (-.6, .6) for b in (-.3, .3)]; person((x - 1.05, y, z), '#F2B632', pi / 2, skin=1, scale=.95); person((x + 1.05, y, z), '#D65C94', -pi / 2, skin=2, hair=3, scale=.95, ph=.4); o = ball(.045, (0, 0, 0), mat('#FFFFFF', emit=.8), sub=2)
    def f(t): u = (t * 2) % 1; v = 2 * u if u < .5 else 2 - 2 * u; o.location = (x - .75 + 1.5 * v, y, z + .55 + .32 * abs(math.sin(TAU * v)))
    anim(f)

def yazilim0():
    """Garaj girişimi: açık garajda bilgisayar başında gençler, deneme uçuşu yapan dron"""
    kadraj(11.6, (.1, -.4, 1.1)); cim(); y = -3.75; yol(y); avlu(-1.2, -1.1, 4.2, 2.6, '#D3CFC4', '#C0BBAE', 1.); X, Y, w, d = -1.2, 1.3, 4.2, 3.0; f = Y - 1.5
    kesit(X, Y, w, d, 2.0, YZ, '#C9C4B8', '#F1E6D2', cati=.42, alin=.36); tabela('GARAJ GİRİŞİMİ', X, f - .05, 1.98, .36, DARK)
    box((3.0, 3.2, 2.0), (2.5, 1.7, 0), mat('#F6EFE2', .8), .05); box((3.06, 3.26, .34), (2.5, 1.7, 0), mat('#A89A86', .9), .03); besik(2.5, 1.7, 2.0, 3.0, 3.2, 1.0, '#4B5A8F'); t = Toplu(); pencere(t, 3.1, .1, .6, 1.2, 1.0, 1, 1, lit=1, seed=1); t.koy(); box((.7, .1, 1.35), (1.7, .1, .03), mat('#8A5A34', .7), .03); saksi(3.1, -.1, '#E8457A'); chimney(3.4, 2.4, 2.4, .9, YZ, .6); YASAK.append((1, 4.2, 0, 3.5))
    calisma(X - 1.35, Y + .5, 0, s=.98); calisma(X + .1, Y + .6, 2, s=.98, cift=True); calisma(X - .75, Y - .75, 1, s=.98)
    box((1.3, .05, .75), (X + 1.2, Y + 1.36, 1.0), mat('#FFFFFF', .4), .01); [box((l, .02, .05), (X + 1.0 + a, Y + 1.32, 1.12 + j * .16), mat(c, .6), 0) for j, (l, a, c) in enumerate(((.7, 0, YZ), (.5, .2, '#E4572E'), (.8, .1, '#2A9D8F')))]; raf_sunucu(X - 1.6, Y + 1.15, 0, 2, 3, .5)
    [box((.44, .44, .07), (X + .45, Y - .8, i * .075), mat('#E8D3A4' if i % 2 else '#D9B07C', .9), .01, (0, 0, i * .2)) for i in range(4)]; ball(.36, (X + 1.45, Y - .75, .16), mat('#E4572E', .9), (1, 1, .6)); oturan((X + 1.45, Y - .8, .12), '#F2B632', .2, 2, True, scale=.95); box((.3, .22, .02), (X + 1.45, Y - 1.12, .42), mat('#C9D2D4', .3, .5), .005)
    ampul(X - 1.2, Y + .95, 2.18, .85); u = drone(YZ, False, 1.25); person((.6, -1.6, 0), '#2A9D8F', -.9, skin=3, hair=2, wave=True)
    def g(t): a = TAU * t; u.location = (-1.0 + .7 * math.cos(a), -2.35 + .25 * math.sin(a), 1.05 + .14 * math.sin(2 * a)); u.rotation_euler[2] = .3 * math.sin(a)
    anim(g)
    b = empty((1.0, -.45, 0), (0, 0, .35)); [torus(.24, .03, (q, 0, .27), mat('#22282B', .8), (pi / 2, 0, 0), b) for q in (-.36, .36)]; [box((l, .04, .04), p, mat('#D0402F', .4), .01, r, b) for l, p, r in ((.5, (0, 0, .5), (0, 0, 0)), (.42, (-.18, 0, .38), (0, .8, 0)), (.42, (.2, 0, .38), (0, -.8, 0)))]; box((.2, .1, .05), (-.24, 0, .62), mat('#22282B', .8), .02, parent=b); box((.05, .3, .04), (.3, 0, .64), mat('#22282B', .8), .01, parent=b)
    trafik(y, sag=[lambda k: oto('#F2B632', 'mini', k=k)], sol=[lambda k: moto('#C7472F', k, 1)], ph=.25); lamp(-3.6, -1.8); gez((2.0, -1.7), (3.6, -1.6), 4, .3); cevre(4, 9, seed=31, arka=5.0, cam=.4)

def yazilim1():
    """Uygulama stüdyosu: tuğla loft, çatıda dev telefon (sağdan bakış)"""
    kadraj(16.4, (.1, .1, 2.35), True); cim(); y = -4.2; yol(y); avlu(0, .5, 11.4, 5.8, '#D6D2C8', '#C2BDB1', 1.1); tug = '#B9654A'; X, Y, w, d = 1.0, 2.0, 6.6, 3.8; f = Y - 1.9
    kesit(X, Y, w, d, 2.1, '#3A3F63', '#C79E6B', '#F3E9DA', cati=1.0, alin=.34); box((w + .1, d + .1, .14), (X, Y, 2.24), mat('#C9C4B8', .8), .02)
    [calisma(X - 2.3 + i * 1.55, Y + .75, i, cift=i % 2 == 0) for i in range(4)]; [calisma(X - 1.5 + i * 1.6, Y - .85, i + 2) for i in range(2)]; ball(.36, (X + 2.4, Y - .8, .16), mat('#F2B632', .9), (1, 1, .6)); oturan((X + 2.4, Y - .85, .12), '#E4572E', .3, 1, True, scale=.95); [box((.8, .05, .04), (X - 2.2 + i * 1.5, f + .6, 2.0), mat('#FFF1C9', emit=4), 0) for i in range(4)]
    box((3.0, 3.8, 4.2), (-3.8, Y, 0), mat(tug, .9), .04); t = Toplu(); rnd = random.Random(3)
    for i in range(70): t.kutu((.26, .02, .09), (-5.15 + rnd.random() * 2.7, f - .005, .1 + rnd.random() * 3.9), mat(['#A4553C', '#C97A5C', '#AD5B41'][i % 3], .9))
    pencere(t, -3.8, f, .35, 2.7, 1.6, 2, 1, False, 1, .6, .78, .85, '#2B2F45'); pencere(t, -3.8, f, 2.2, 2.7, 1.6, 2, 1, False, 5, .6, .78, .85, '#2B2F45'); t.koy(); box((3.2, 4.0, .2), (-3.8, Y, 4.2), mat(YZ, .5), .04); ampul(-3.8, Y, 4.4, 1.15); klima(-4.6, Y + 1.1, 4.38)
    tabela('UYGULAMA STÜDYOSU', X, f - .08, 2.2, .52, DARK); telefon(3.0, Y + .3, 2.38, 3.1, .3); masatenisi(-.4, Y + .5, 2.38); t = Toplu(); t.kutu((w, .04, .28), (X, f + .06, 2.38), mat('#CFE6EC', .1)); t.kutu((.04, d, .28), (X + w / 2 - .06, Y, 2.38), mat('#CFE6EC', .1)); t.koy()
    [saksi(x, f - .4, c, 1.1) for x, c in ((-4.8, '#8FD3E0'), (-2.9, '#F7D070'), (1.8, '#8FD3E0'))]; person((-.6, -.8, 0), '#5C6BC0', .4, skin=2, hair=3, wave=True); masa(3.6, -1.1, YZ, 2, 1, .95); gez((-3.6, -1.6), (-1.8, -1.6), 1, .1); gez((.8, -1.7), (2.2, -1.8), 0, .5); lamp(-5.2, -2.0); lamp(5.4, -2.0)
    def scooter(k): e = empty(); box((.6, .12, .05), (0, 0, .1), mat(YZ, .4), .02, parent=e); [wheel(q, 0, .08, e, k) for q in (-.3, .3)]; box((.04, .04, .7), (.3, 0, .12), mat('#39474A', .5), .01, parent=e); box((.04, .34, .04), (.3, 0, .8), mat('#39474A', .5), .01, parent=e); person((-.05, 0, .13), '#F2B632', pi / 2, skin=1, hat=YZ, parent=e, scale=.95); return e
    trafik(y, sag=[lambda k: oto('#E9EDEE', 'suv', k=k)], sol=[scooter, lambda k: oto('#2A9D8F', 'mini', k=k)], ph=.15); cevre(5, 11, seed=37, arka=5.8, cam=.4)

def yazilim2():
    """Yazılım ofisi: katları açık cam bina, cam asansör, çatıda anten"""
    kadraj(20.5, (.2, .2, 3.6)); cim(renk='#A9C79A'); y = -4.7; yol(y); yol_dik(8.2, y + 1.35, 30); avlu(-.3, .9, 14, 7.0, '#D9D6D0', '#C4C0B8', 1.2); X, Y, w, d = -1.4, 2.4, 8.0, 3.8; f = Y - 1.9; kh = 1.75
    for k in range(4):
        kesit(X, Y, w, d, kh - .18, YZ if k in (0, 3) else '#E4E8EE', '#D8C3A0' if k % 2 else '#C6D0D6', '#F4F6F8', cati=1.0, z=k * kh, kiris=k == 3); box((w + .1, .1, .16), (X, f + .02, (k + 1) * kh - .2), mat('#FFFFFF', .5), .02); box((.1, d + .1, .16), (X - w / 2 + .02, Y, (k + 1) * kh - .2), mat('#FFFFFF', .5), .02); box((w - .4, .06, .04), (X, f + .5, (k + 1) * kh - .24), mat('#FFF1C9', emit=3.5), 0)
        for i in range(5):
            if k == 0: continue
            if (i + k) % 5 == 4: masa(X - 3.1 + i * 1.55, f + 1.0, YZ, 2, i, .8, k * kh, False)
            else: calisma(X - 3.1 + i * 1.55, f + 1.35, i + k, k * kh + .04, s=.92, cift=i % 2 == 0)
    box((2.4, .6, .8), (X + 1.4, Y + .4, 0), mat(YZ, .5), .06); person((X + 1.4, Y + .9, 0), '#FFFFFF', 0, skin=2, hair=3); ekran(X - 2.0, Y + 1.7, .3, 3.0, 1.2, YZ, 'grafik'); gez((X - 3.0, f + 1.0), (X - .8, f + 1.0), 0, .2); tabela('YAZILIM OFİSİ', X - .6, f - .1, 4 * kh + .02, .68, DARK); [cyl(.04, 3.2, (0, 0, -9), mat(DARK))] if 0 else None
    asansor(X + w / 2 + .35, f + .6, .05, 3 * kh + .1); box((1.0, 1.0, .2), (X + w / 2 + .35, f + .7, 4 * kh - .3), mat(YZ, .5), .04); amblem('yazilim', (X + 2.2, Y + .4, 4 * kh + .08), 1.3); gunes(X - 3.2, Y + .3, 2, 1, 4 * kh); radar(X - .3, Y + .9, 4 * kh, .9)
    masa(4.4, -.6, YZ, 3, 1, 1.); masa(5.0, 1.8, YZ, 2, 3, 1.); masatenisi(-6.2, .0) if 0 else None; [person((x, yy, 0), GOMLEK[i], r_, skin=i, hair=i, wave=i == 0) for i, (x, yy, r_) in enumerate(((-.2, -.6, .2), (.5, -.8, -.9)))]; [saksi(-5 + i * 1.8, -.2, '#8FD3E0', 1.1) for i in range(3)]; tree(-6.6, 1.6, 1.3); tree(6.0, 4.2, 1.3)
    def bisiklet(k): e = empty(); [torus(.24, .035, (q, 0, .27), mat('#22282B', .8), (pi / 2, 0, 0), e) for q in (-.36, .36)]; box((.6, .05, .05), (0, 0, .46), mat('#F2B632', .4), .01, parent=e); box((.05, .34, .04), (.34, 0, .66), mat('#22282B', .8), .01, parent=e); oturan((-.18, 0, .26), '#2A9D8F', pi / 2, 1, hat='#FFFFFF', parent=e, scale=.9); return e
    trafik(y, sag=[bisiklet, lambda k: oto('#D0402F', 'sedan', k=k)], sol=[lambda k: otobus(YZ, k), taksi], n=1, ph=.1); yayalar(-3.0, 4, 7); [lamp(x, -2.8) for x in (-6.6, -1.5, 4.6)]; cevre(8, 7, True, seed=45, arka=6.8)

def kavis(cx, cy, rx, ry, a0, a1, n, kat, d, c, fh=.7, z=0., yesil=True):
    """Yay planlı kampüs binası"""
    t = Toplu(); cam = [mat('#3F7F98', .08, .15), mat('#6FB4C8', .08, .1), mat('#FFDF9A', .3, emit=1.1)]; rnd = random.Random(5); P = [Vector((cx + rx * math.cos(a), cy + ry * math.sin(a))) for a in (a0 + (a1 - a0) * i / n for i in range(n + 1))]
    z0 = z
    for s_, (p, q) in enumerate(zip(P, P[1:])):
        m = (p + q) / 2; v = q - p; L = v.length + .22; rz = math.atan2(v.y, v.x); z = z0 + .012 * (s_ % 2)
        for k in range(kat): t.kutu((L - .12, d, fh), (*m, z + k * fh), cam[0], rz); t.kutu((L + .02, d + .3, .12), (*m, z + k * fh), mat('#FBFBF7', .5), rz); [t.kutu((L / 3 - .08, d + .03, fh - .2), (m.x + (j - 1) * v.x / 3, m.y + (j - 1) * v.y / 3, z + k * fh + .15), cam[2 if rnd.random() < .22 else rnd.randint(0, 1)], rz) for j in range(3)]
        t.kutu((L + .04, d + .34, .16), (*m, z + kat * fh), mat(c, .5), rz); t.kutu((L + .02, d + .05, .06), (*m, z + kat * fh + .14), mat('#7CB967' if yesil else '#D8CFBD', .95), rz); YASAK.append((m.x - 1.6, m.x + 1.6, m.y - 1.6, m.y + 1.6))
        if yesil and rnd.random() < .8: ball(.22, (m.x + rnd.uniform(-.3, .3), m.y + rnd.uniform(-.3, .3), z + kat * fh + .26), mat('#4E9B4A', .9), sub=2)
    t.koy()

def yazilim3():
    """Kampüs: yay biçimli yeşil çatılı bina, gölet, bisikletliler, sürücüsüz servis"""
    kadraj(24.5, (.1, .2, 1.5)); cim(); y = -6.4; yol(y); kavis(0, 1.6, 8.6, 5.2, -.12, pi + .12, 22, 3, 2.3, YZ)
    oval = [(-6.0, .4), (-5.4, 3.4), (-2.6, 4.7), (2.6, 4.7), (5.4, 3.4), (6.0, .4), (5.4, -2.2), (2.6, -3.3), (-2.6, -3.3), (-5.4, -2.2)]; S = yumusat(oval, 2.0, True); serit(S, .95, '#E6DAC4', -.06); YASAK.append((-8, 8, -4, 7))
    cyl(1.7, .05, (-1.7, 1.9, -.12), mat('#EDE6D8', .8), seg=40).scale = (1.35, .9, 1); cyl(1.55, .05, (-1.7, 1.9, -.1), mat('#4FB9D6', .08), seg=40).scale = (1.35, .9, 1); fountain(-1.7, 1.9)
    for i in range(3): R = 1.0 + i * .5; [box((.5 + i * .18, .4, .16 + i * .16), (2.4 + R * math.cos(a), 1.1 + R * math.sin(a), 0), mat('#EDE6D8', .8), .02, (0, 0, a + pi / 2)) for a in (-.3 + j * (pi * .8) / 5 for j in range(6))]
    ekran(2.5, .3, .15, 2.0, 1.25, YZ, 'grafik', rz=-.0) if 0 else None; person((2.0, .5, 0), YZ, 2.4, skin=2, hair=3, wave=True); [oturan((2.4 + R * math.cos(a), 1.1 + R * math.sin(a) - .1, h_), GOMLEK[i % 6], a - pi / 2, i, True, scale=.9) for i, (R, a, h_) in enumerate(((1.0, .2, .0), (1.0, 1.2, .0), (1.5, .7, .12), (1.5, 1.7, .12), (2.0, .1, .26), (2.0, 1.3, .26)))]
    for i, (x, yy) in enumerate(((-3.6, -1.0), (-1.6, -1.6), (.8, -1.2), (3.8, -1.6))): box((.95, .8, .03), (x, yy, -.11), mat([TZ, '#F2B632', '#5C6BC0', '#E8457A'][i], .9), 0); oturan((x, yy, -.2), GOMLEK[(i + 1) % 6], [.3, -.4, .2, -.2][i], i, True); box((.3, .02, .2), (x + [.1, -.13, .07, -.07][i], yy - .42, .16), mat('#1B2140', .4), 0, (-.3, 0, 0))
    def bis(c, i): 
        def yap(k): e = empty(); [torus(.24, .035, (q, 0, .27), mat('#22282B', .8), (pi / 2, 0, 0), e) for q in (-.36, .36)]; box((.6, .05, .05), (0, 0, .46), mat(c, .4), .01, parent=e); box((.05, .34, .04), (.34, 0, .66), mat('#22282B', .8), .01, parent=e); oturan((-.18, 0, .26), GOMLEK[i], pi / 2, i, hat='#FFFFFF', parent=e, scale=.9); return e
        return yap
    kervan(bis('#F2B632', 1), 5, oval, kapali=True, r=2.0, z=-.02)
    def servis(k): e = empty(); box((1.7, .8, .95), (0, 0, .14), mat('#FFFFFF', .3), .2, parent=e); box((1.72, .82, .42), (0, 0, .5), mat('#22343B', .08), .1, parent=e); box((1.74, .5, .1), (0, 0, .2), mat(YZ, .4), .02, parent=e); far(e, .82, .25, .3, -.82); [wheel(a, b, .15, e, k) for a in (-.5, .5) for b in (-.36, .36)]; return e
    tabela('YAZILIM KAMPÜSÜ', 0, -4.05, .0, .7, DARK); amblem('yazilim', (-9.6, -2.2, .4), 1.5); cyl(1.1, .5, (-9.6, -2.2, -.05), mat('#EDE6D8', .8)); YASAK.append((-11, -8, -4, -1)); [bayrak(-5.6 + i * .8, -4.0, 2.8, c, ph=i * .2, s=1.2) for i, c in enumerate((YZ, '#5AD1C8', '#F2B632'))]
    trafik(y, sag=[servis, lambda k: oto('#5AD1C8', 'mini', k=k)], sol=[lambda k: otobus(YZ, k)], n=2, ph=.1); u = drone(YZ, True, 1.6); yolcu(u, [(-4, 0, 3.0), (0, -1.6, 3.4), (4, .3, 3.0), (0, 2.6, 3.6)], r=2.5, kapali=True, z=0); yayalar(-4.75, 2, 3, -10, -5.5); yayalar(-4.75, 2, 4, 4, 9); gunes(9.2, -3.2, 3, 2) if 0 else None; [tree(x, yy, 1.3, 0, x) for x, yy in ((-4.4, .8), (.9, 3.0), (3.4, -.45), (-6.9, -3.2), (7.2, -3.2))]; cevre(6, 20, seed=51, arka=9.6, cam=.3)

def yazilim4():
    """Veri merkezli grup: kesitten görünen sunucu salonu, soğutma fanları, rüzgâr türbinleri (sağdan bakış)"""
    kadraj(30, (.4, .8, 3.8), True); cim(); y = -5.6; yol(y); avlu(-.4, 1.4, 25, 9.8, '#CFD3D6', '#BABFC4', 1.8)
    kesit(4.4, 1.4, 10.4, 4.6, 2.5, YZ, '#DDE3E8', '#EEF1F5', cati=.38, alin=.5); [raf_sunucu(-.2 + 0, 1.4 + q, .05, 14, i, .66) for i, q in enumerate((1.5, .1, -1.3))]; tabela('VERİ MERKEZİ', 4.4, -.95, 2.5, .72, DARK); gez((.4, -.6), (3.0, -.6), 5, .1); gez((8.4, .75), (5.4, .75), 3, .5)
    for j, (x, yy, w) in enumerate(((3.0, 5.4, 6.4), (9.6, 5.6, 5.0))):
        box((w, 2.6, 2.6), (x, yy, 0), mat('#E9ECF0', .6), .05); box((w + .12, 2.72, .3), (x, yy, 2.4), mat(YZ, .5), .04); [pervane(x - w / 2 + .8 + i * 1.2, yy + (k - .5) * 1.2, 2.72, .42, 3 + (i + k) % 2) for i in range(int(w / 1.2)) for k in range(2)]; t = Toplu(); [t.kutu((.08, .03, 1.7), (x - w / 2 + .3 + i * .28, yy - 1.32, .4), mat('#AEB7C2', .6)) for i in range(int(w / .28))]; t.koy(); YASAK.append((x - w / 2, x + w / 2, yy - 1.5, yy + 1.5))
    h = camkule(-6.4, 3.4, 4.0, 3.6, 12, YZ, '#2B4C9A', seed=5); amblem('yazilim', (-6.4, 3.4, h), 1.9); h2 = camkule(-10.6, 3.8, 3.0, 3.0, 7, YZ, '#3E63B5', seed=8); radar(-10.6, 3.8, h2, 1.2); camkule(-2.4, 4.8, 2.4, 2.6, 5, YZ, '#3E63B5', seed=3); ekran(-6.4, 1.52, 3.2, 3.0, 2.6, YZ, 'grafik'); box((2.6, 1.0, .14), (-6.4, 1.1, 1.3), mat(YZ, .5), .04)
    for x, yy in ((-3.0, .2), (-.9 - 1.2, -1.9)):
        e = empty((x, yy, .0)); cyl(.5, .5, (0, 0, 0), mat('#EDE6D8', .7), parent=e); r = empty((0, 0, .9), parent=e); g = empty((0, 0, 0), (.75, 0, 0), r); cyl(.12, .85, (0, 0, .0), mat('#F7F8F6', .4), r2=1.0, seg=28, parent=g); cyl(.03, 1.3, (0, 0, .1), mat('#39474A', .5), seg=8, parent=g); ball(.09, (0, 0, 1.4), mat('#FF6B6B', emit=2), sub=2, parent=g); swing(r, .8, 1, x, 2)
    [sinyal(p, 3) for p in (((-.6, -1.6), (-1.0, -2.7), (-6.4, -2.7), (-6.4, 1.4)), ((9.4, -1.2), (9.4, -2.7), (-10.6, -2.7), (-10.6, 2.0)))]; [ruzgar(x, yy, h_, i * .6, 1.15) for i, (x, yy, h_) in enumerate(((-13.5, 11.0, 6.0), (-6.5, 12.0, 6.6), (1.0, 11.5, 6.2), (8.0, 10.5, 5.6)))]; gunes(11.6, -2.8, 2, 3) if 0 else None
    trafik(y, sag=[lambda k: oto('#5AD1C8', 'sedan', k=k), kamyon(YZ)], sol=[lambda k: otobus(YZ, k), lambda k: oto('#E9EDEE', 'suv', k=k)], n=2, ph=.1); yayalar(-3.75, 6, 4); [lamp(x, -3.5) for x in (-11, -4, 3, 10)]; [tree(x, yy, 1.4, 0, x) for x, yy in ((-12.0, .4), (-8.6, .2), (11.8, 1.0))]; [person((-7.0 + i * 1.1, -.2, 0), GOMLEK[i], .4 - i * .5, skin=i, hair=i) for i in range(3)]; cevre(3, 20, seed=57, arka=9.0, cam=.7)

def yazilim5():
    """Küresel yazılım devi: burgu cam kule, dev ekran, hologram küre, tek ray ve dronlar"""
    kadraj(37.5, (.2, .8, 5.6)); cim(); y = -6.4; yol(y); avlu(0, 1.4, 33, 11.6, '#DCDFE6', '#C3C8D4', 2.)
    t = Toplu(); x, Y, n = -.6, 4.6, 20; cam = mat('#2B4C9A', .06, .2); acik = [mat('#5F8FE0', .08, .1), mat('#FFDF9A', .3, emit=1.2), mat('#7FD8FF', .3, emit=.9)]; rnd = random.Random(2)
    for j in range(n):
        u = j / (n - 1); a = u * 1.25; g = 4.4 - 1.5 * u; z = 1.5 + j * .58; t.kutu((g, g, .5), (x, Y, z), cam, a); t.kutu((g + .16, g + .16, .09), (x, Y, z + .49), mat('#F4F6FB', .4, .2), a)
        for q in range(4):
            for i in range(6):
                if rnd.random() < .3: v = (i - 2.5) * g / 6; b = a + q * pi / 2; t.kutu((g / 6 - .06, .02, .4), (x + v * math.cos(b) + (g / 2 + .005) * math.sin(b), Y + v * math.sin(b) - (g / 2 + .005) * math.cos(b), z + .05), acik[rnd.randint(0, 2)], b)
    t.koy(); top = 1.5 + n * .58; amblem('yazilim', (x, Y, top), 2.4); box((6.0, 5.6, 1.4), (x, Y, 0), mat('#EEF1F7', .6), .08); box((6.2, 5.8, .22), (x, Y, 1.35), mat(YZ, .5), .06); box((5.4, .08, .95), (x, Y - 2.8, .2), mat('#7FB4E3', .1, emit=.3), .02); tabela('KÜRESEL YAZILIM', x, Y - 3.0, 1.5, .85, DARK); YASAK.append((-4.4, 3.2, 1, 8))
    camkule(6.0, 5.6, 3.4, 3.2, 13, YZ, '#3E63B5', seed=7); h = camkule(-7.4, 5.4, 3.4, 3.2, 11, YZ, '#2E7F9E', seed=9); radar(-7.4, 5.4, h, 1.5); camkule(10.2, 5.0, 3.0, 3.0, 8, YZ, '#2B4C9A', seed=11); camkule(-11.6, 5.0, 3.0, 3.0, 7, YZ, '#3E63B5', seed=13); ekran(6.0, 3.85, 2.6, 3.0, 4.2, YZ, 'akis'); ekran(-7.4, 3.65, 2.2, 3.0, 2.6, YZ, 'grafik'); gunes(9.2, 4.6, 2, 1, 5.0)
    # hologram küre
    cyl(1.1, .5, (4.6, -.8, 0), mat('#1B2140', .3), r2=.8); cyl(.7, .06, (4.6, -.8, .5), mat('#7FE3FF', emit=4)); e = empty((4.6, -.8, 2.25)); ball(1.05, (0, 0, 0), mat('#4FA8FF', .2, emit=.5, alpha=.4), parent=e); m = mat('#BFF1FF', emit=2.4); [torus(1.12, .022, (0, 0, 0), m, (pi / 2, 0, i * pi / 4), e) for i in range(4)]; [torus(1.12 * math.cos(q), .022, (0, 0, 1.12 * math.sin(q)), m, parent=e) for q in (-.7, 0, .7)]; spin(e, 1); bob(e, .08, 1)
    # tek ray
    ry = -2.6; box((90, .34, .3), (0, ry, 2.5), mat('#F4F6FB', .4), .03); [box((.34, .34, 2.5), (-15 + i * 5.0, ry, 0), mat('#E4E8EE', .5), .04) for i in range(8)]
    def tren(k):
        e = empty()
        for i in range(4): box((1.95, .8, .85), (-i * 2.02, 0, 0), mat('#FFFFFF', .25), .14, parent=e); box((1.7, .82, .34), (-i * 2.02, 0, .36), mat('#22343B', .08), .02, parent=e); box((1.96, .81, .12), (-i * 2.02, 0, .12), mat(YZ, .4), .01, parent=e)
        box((.3, .6, .4), (.86, 0, .38), mat('#22343B', .08), .08, parent=e); return e
    kervan(tren, 2, ((dis(ry, -1, pay=5), ry), (dis(ry, 1, pay=5) + 6, ry)), z=2.8)
    [kervan(lambda k: drone(YZ, s=1.9), 3, p, z=0, kapali=True, r=3) for p in (((-9, 1.0, 5.4), (-3, .2, 8.2), (3.4, 1.0, 9.8), (8.6, 1.6, 7.6), (2, -.6, 5.4)),)]
    trafik(y, sag=[lambda k: oto('#5AD1C8', 'sedan', k=k), lambda k: oto(YZ, 'spor', k=k)], sol=[lambda k: otobus(YZ, k), lambda k: oto('#E9EDEE', 'suv', k=k)], n=2, ph=.1); yayalar(-3.9, 9, 5, -14, 14); fountain(-6.0, -.6); [person((x, yy, 0), GOMLEK[i], r_, skin=i, hair=i, wave=i % 2 == 0) for i, (x, yy, r_) in enumerate(((3.0, -1.4, 1.6), (6.2, -1.5, -1.6), (-1.2, .3, 0), (-.2, .1, .5)))]; [tree(xx, yy, 1.5, 0, xx) for xx, yy in ((-14.6, 1.0), (-9.6, 1.2), (-3.6, -.6), (8.8, .8), (13.6, 1.2))]; [lamp(xx, -3.9) for xx in (-13, -7, 0, 7.4, 13)]; cevre(9, 18, True, seed=61, arka=9.6)

# ================================================================ OTOMOTİV
OT = '#D0402F'
def doner_platform(x, y, c, tip, z=0., r=1.0, tur=1):
    cyl(r, .14, (x, y, z), mat('#39474A', .4, .4), seg=36); cyl(r * .92, .02, (x, y, z + .14), mat('#F7F8F6', .3), seg=36); torus(r * .98, .025, (x, y, z + .12), mat('#FFE9B8', emit=3)); e = empty((x, y, z + .16)); oto(c, tip, e); spin(e, tur); return e
def fiyat(o, s='SATILIK'): box((.5, .02, .2), (.28, -.0, .56), mat(SIGN, .5, emit=.3), 0, (0, 0, pi / 2), o)
def kurdele(e, z=.62):
    m = mat('#FFD25A', .4); box((.1, .53, .02), (-.12, 0, z), m, 0, parent=e); [ball(.12, (-.12, s * .12, z + .08), m, (.6, 1.1, .6), e, 2) for s in (-1, 1)]; ball(.06, (-.12, 0, z + .08), m, sub=2, parent=e)
def balonlar(x, y, n=5, z=1.9, seed=0):
    e = empty((x, y, 0)); rnd = random.Random(seed)
    for i in range(n): a = i * 2.4; X, Y, Z = .28 * math.cos(a), .28 * math.sin(a), z + .22 * (i % 3); ball(.2, (X, Y, Z), mat([OT, '#F2B632', '#3568DC', '#FFFFFF', '#2A9D8F'][i % 5], .25), (1, 1, 1.2), e, 3); d = Vector((X, Y, Z - .2)) - Vector((0, 0, .6)); link('tel', _tel(), mat('#8A979A'), (0, 0, .6), d.to_track_quat('Z', 'Y').to_euler(), (.7, .7, d.length), e)
    swing(e, .06, 1, x, 0); swing(e, .06, 1, x + .25, 1)

def otomotiv0():
    """Oto galeri: camlı salonda döner platform, bayraklar, kurdeleli satılan araç"""
    kadraj(13.4, (.2, -.55, 1.15)); cim(); y = -4.2; yol(y); avlu(.2, .2, 9.4, 5.8, '#D9D6D0', '#C4C0B8', 1.2); X, Y, w, d = -1.4, 1.9, 5.8, 3.0; f = Y - 1.5
    kesit(X, Y, w, d, 2.1, OT, '#EFEDE8', '#F7F3EA', cati=.5, alin=.5); tabela('OTO GALERİ', X, f - .06, 2.02, .62, DARK); t = Toplu(); [t.kutu((.05, .08, 2.0), (X - w / 2 + .1 + i * 1.4, f + .06, 0), mat('#F7F8F6', .4)) for i in range(5)]; t.koy()
    doner_platform(X - 1.3, Y - .1, OT, 'spor', r=.95); o = oto('#F2B632', 'suv'); o.location = (X + 1.0, Y + .2, .02); o.rotation_euler[2] = -2.2; box((1.0, .4, .5), (X - .1, Y + .95, 0), mat('#A87848', .7), .03); person((X - .1, Y + 1.25, 0), '#FFFFFF', 0, skin=2, hair=3); box((2.0, .04, .7), (X - .6, Y + 1.36, 1.0), mat('#F2D3CC', .6), .01); text('SIFIR FAİZ' if 0 else 'YENİ MODELLER', .26, (X - .6, Y + 1.32, 1.36), mat(OT, .5))
    # açık alan araçları
    for i, (cc, tp) in enumerate((('#3568DC', 'sedan'), ('#E9EDEE', 'suv'), ('#2A9D8F', 'mini'))): o = oto(cc, tp); o.location = (2.6 + i * .95, 1.7 - i * .1, 0); o.rotation_euler[2] = -pi / 2 - .45; box((.34, .02, .2), (.42, 0, .5), mat(SIGN, .4, emit=.5), 0, (0, 0, pi / 2), o)
    flama((-4.4, -.6, 2.7), (1.7, -.4, 2.7), 13, sark=.22); flama((1.7, -.4, 2.7), (4.7, 1.6, 2.6), 8, sark=.2); [cyl(.04, 2.75, (a, b, 0), mat('#C9D2D4', .3, .6), seg=8) for a, b in ((-4.4, -.6), (1.7, -.4), (4.7, 1.6))]; balonlar(1.75, -.25, 6)
    def satildi(k): e = oto(OT, 'sedan', k=k); kurdele(e, .6); return e
    kervan(satildi, 2, ((.75, 2.6), (.75, y - .65), (dis(y - .65, 1), y - .65)), r=1.1, z=-.04)
    person((-.9, -.95, 0), '#24303A', .5, skin=0, hair=1, wave=True); [person((x, yy, 0), g, r_, skin=i + 1, hair=i, scale=s) for i, (x, yy, g, r_, s) in enumerate(((-2.5, -.9, '#D65C94', pi - .3, 1), (-1.95, -1.05, '#2A9D8F', pi + .3, 1), (-2.2, -1.35, '#F2B632', pi, .72)))]
    gez((2.4, -.9), (4.0, -.8), 3, .2); trafik(y, sol=[lambda k: oto('#5C6BC0', 'mini', k=k)], ph=.4); lamp(-4.3, -2.1); lamp(4.6, -2.0); cevre(4, 10, seed=63, arka=5.2)

def asi(e, c, tip='sedan'): return oto(c, tip, e)
def sasi(e):
    """Çıplak şasi: ray, motor, tekerlek"""
    m = mat('#59676B', .4, .6); [box((1.25, .06, .07), (0, s * .18, .15), m, .01, parent=e) for s in (-1, 1)]; [box((.06, .42, .06), (q, 0, .15), m, .01, parent=e) for q in (-.55, -.1, .35)]; box((.34, .3, .22), (.4, 0, .2), mat('#C9D2D4', .3, .7), .03, parent=e); box((.2, .22, .08), (.4, 0, .42), mat(OT, .4), .02, parent=e); [wheel(a, b, .13, e) for a in (-.4, .4) for b in (-.27, .27)]
def gri_govde(e): oto('#B9C1C4', 'sedan', e, boya=.6)

def lift(x, y, c, tip, ph=0., h=1.15):
    [box((.16, .2, 1.9), (x, y + s * .55, 0), mat('#F2B632', .45), .02) for s in (-1, 1)]; e = empty((x, y, 0)); oto(c, tip, e); [box((.9, .1, .06), (0, s * .28, .08), mat('#39474A', .5), .01, parent=e) for s in (-1, 1)]
    def f(t): e.location[2] = .15 + h * (.5 - .5 * math.cos(TAU * (t + ph)))
    anim(f)

def otomotiv1():
    """Montaj atölyesi: liftler, asılı motor, kaynak kıvılcımı (sağdan bakış)"""
    kadraj(15.4, (.1, -.2, 1.25), True); cim(); y = -4.4; yol(y); avlu(.2, .5, 11.8, 6.0, '#C9C6BC', '#B5B1A6', 1.4); X, Y, w, d = -.6, 1.9, 8.6, 3.8; f = Y - 1.9
    kesit(X, Y, w, d, 2.5, OT, '#B9B8B0', '#EDE3D2', cati=.36, alin=.46); saw(X, Y + 1.2, 2.66, 5, 1.72, 1.4, OT, .6); chimney(X - 3.4, Y + 1.3, 2.6, 1.5, OT, .9); tabela('MONTAJ ATÖLYESİ', X, f - .06, 2.48, .54, DARK)
    lift(X - 3.0, Y - .3, '#3568DC', 'sedan'); lift(X + 2.6, Y - .1, '#F2B632', 'suv', .5); e = empty((X - .2, Y + .1, .3)); sasi(e); [box((.12, .5, .3), (X - .2 + q, Y + .1, 0), mat('#F2B632', .5), .02) for q in (-.5, .5)]
    box((w - .4, .14, .16), (X, Y + .1, 2.25), mat('#F2B632', .45), .02); v = empty((X, Y + .1, 2.2)); cyl(.015, 1.0, (0, 0, -1.0), mat('#2C3638'), seg=6, parent=v); box((.3, .24, .14), (0, 0, -.08), mat('#39474A', .5), .03, parent=v); g = empty((0, 0, -1.35), parent=v); box((.42, .34, .3), (0, 0, 0), mat('#C9D2D4', .3, .7), .04, parent=g); box((.3, .24, .1), (0, 0, .3), mat(OT, .4), .02, parent=g)
    def h(t): v.location[0] = X - .2 + 1.3 * math.sin(TAU * t)
    anim(h); person((X - 1.1, Y - .55, 0), '#2A6F97', 2.2, hat=SIGN, skin=1); person((X + .9, Y - .5, 0), '#2A6F97', -2.4, hat=SIGN, skin=3, ph=.4); kivilcim(X - .75, Y - .15, .55, 11); person((X - 3.0, f + .5, 0), '#2A6F97', pi, hat=SIGN, skin=0, wave=True); person((X + 3.7, Y - .9, 0), '#E4572E', 2.4, hat='#FFFFFF', skin=2)
    t = Toplu(); [t.kutu((1.5, .3, .05), (X + 1.1 + i * 1.7, Y + 1.6, .4 + j * .45), mat('#C98B50', .8)) for i in range(2) for j in range(3)]; [t.kutu((.22, .22, .2), (X + .6 + i * .32, Y + 1.6, .45 + (i % 3) * .45), mat(KONT[i % 6], .6)) for i in range(10)]; t.koy(); box((1.0, .4, .8), (X - 1.4, Y + 1.5, 0), mat(OT, .4), .03); [box((.9, .02, .03), (X - 1.4, Y + 1.29, .15 + i * .18), mat('#F7F8F6', .4), 0) for i in range(4)]
    for i in range(4): torus(.2, .085, (4.5, .9, .09 + i * .17), mat('#22282B', .9)); torus(.2, .085, (5.0, .5, .09 + i * .17), mat('#22282B', .9)) if i < 3 else None
    kervan(lambda k: oto(OT, 'sedan', k=k), 2, ((4.6, 2.5), (4.6, y + .65), (dis(y + .65, -1), y + .65)), r=1.2, z=-.04) if 0 else kervan(lambda k: oto(OT, 'sedan', k=k), 2, ((X + 1.0, 3.0), (X + 1.0, y + .65), (dis(y + .65, -1), y + .65)), r=1.2, z=-.04) if 0 else None
    a = forklift(load='#C99C67'); eski.swing_x(a, 2.8, 1.0, -1.3); o = truck(OT, '#F2EDE2', stripe=OT); o.location = (-3.6, -1.35, 0); tasiyan((-1.7, -1.5), (.4, -1.4), 0, .3, hat=SIGN); koli(5.2, -.8, 6)
    trafik(y, sag=[lambda k: oto(OT, 'sedan', k=k)], sol=[kamyon('#4B8F8C'), lambda k: oto('#E9EDEE', 'mini', k=k)], ph=.2); lamp(-5.4, -2.2); lamp(5.6, -2.2); cevre(5, 12, seed=67, arka=6.0)

def otomotiv2():
    """Otomobil fabrikası: kesitte şasi → kaynak → boya → bitmiş araç hattı, önde araç taşıyıcı"""
    kadraj(20.5, (.1, .1, 1.7)); cim(); y = -5.0; yol(y); avlu(0, .9, 17.8, 8.0, '#C6C8C4', '#B2B5B0', 1.8); X, Y, w, d = -.8, 2.7, 14.4, 4.8; f = Y - 2.4
    kesit(X, Y, w, d, 2.6, OT, '#D5D8D4', '#F1ECE2', cati=.4, alin=.5); saw(X, Y + 1.5, 2.75, 8, 1.8, 1.9, OT, .8); [chimney(X + 5 - i * 1.0, Y + 1.7, 2.6, 2.3 - i * .3, OT, 1.1) for i in range(2)]; tabela('OTOMOBİL FABRİKASI', X, f - .06, 2.62, .7, DARK)
    L = f + 1.25; kabin = (X - 2.3, X + 2.2)
    bant((X - 7.0, L), (kabin[0], L), 4, lambda i, o: sasi(o), .22, .9, cap=1.0); bant((kabin[0], L), (kabin[1], L), 3, lambda i, o: gri_govde(o), .22, .9); bant((kabin[1], L), (X + 7.0, L), 3, lambda i, o: oto(OT, 'sedan', o), .22, .9)
    for x, c, ad in ((kabin[0], '#F2B632', 'KAYNAK'), (kabin[1], '#3568DC', 'BOYA')): box((1.55, 1.35, 1.45), (x, L, 0), mat('#EEF1F2', .4), .06); box((1.6, 1.4, .22), (x, L, 1.4), mat(c, .5), .05); box((.04, 1.0, .85), (x - .78, L, .3), mat('#1B2224', 1.), 0); text(ad, .32, (x, L - .7, 1.0), mat(c, .5)); fener(x + .5, L - .4, 1.62)
    [robot(x, L + (1.0 if i % 2 else 1.0), i * .23, rz=pi) for i, x in enumerate((X - 5.6, X - 4.0, X - .8, X + .6))]; robot(X + 4.2, L + 1.0, .4, ates=False, rz=pi); robot(X + 5.8, L + 1.0, .7, ates=False, rz=pi)
    [person((X - 5.9 + i * 2.1, L - .85, 0), '#2A6F97', pi, hat=SIGN, skin=i, ph=i * .2) for i in (0, 1, 3, 5, 6)] ; [(empty(), None) for _ in ()]
    kervan(lambda k: tasiyici(OT, k), 2, ((dis(y - .65, -1, pay=3), y - .65), (dis(y - .65, 1, pay=3), y - .65)), z=-.07, ph=.25); trafik(y, sol=[lambda k: oto('#E9EDEE', 'suv', k=k), kamyon(SIGN, '#0D3F3D', SIGN)], n=1, ph=.3)
    for i in range(6): o = oto([OT, OT, '#3568DC', '#F2B632', '#E9EDEE', '#2A9D8F'][i], ('sedan', 'suv')[i % 2]); o.location = (2.6 + i * 1.0, -1.1, 0); o.rotation_euler[2] = -pi / 2
    a = forklift(load='#8FB8C4'); eski.swing_x(a, -5.0, 1.3, -1.2); koli(-7.6, -.8, 7); eski.goods('otomotiv', -7.7, .4, 1.1); tasiyan((-2.6, -1.4), (-.4, -1.3), 0, .2, hat=SIGN); gez((.4, -2.2), (2.2, -2.3), 5, .5, hat='#FFFFFF'); [lamp(x, -2.9) for x in (-8.0, -1.4, 5.4)]; cevre(5, 14, seed=71, arka=7.0)

def otomotiv3():
    """Entegre tesis: pres hattı ve gövde atölyesi, önde virajlı test pisti"""
    kadraj(25.5, (.2, -.6, 1.7)); cim(); avlu(-.2, 4.6, 23, 6.0, '#C6C8C4', '#B2B5B0', 1.8); X, Y, w, d = -5.2, 5.0, 10.6, 4.4; f = Y - 2.2
    kesit(X, Y, w, d, 2.7, OT, '#D5D8D4', '#F1ECE2', cati=.42, alin=.5); saw(X, Y + 1.3, 2.85, 6, 1.76, 1.8, OT, .8); tabela('MOTOR VE GÖVDE', X, f - .06, 2.72, .66, DARK); L = f + 1.2
    bant((X - 5.1, L), (X + 5.1, L), 7, lambda i, o: gri_govde(o), .22, .9)
    for i, x in enumerate((X - 3.4, X - .2, X + 3.0)):
        box((1.9, .3, 2.2), (x, L + .75, 0), mat('#3E8E5A', .5), .04); box((1.9, 1.5, .3), (x, L + .1, 1.95), mat('#3E8E5A', .5), .04); o = box((1.5, 1.0, .4), (x, L, 1.4), mat('#C9D2D4', .3, .7), .03); cyl(.12, .5, (x, L, 1.7), mat('#F2B632', .4), seg=12)
        def g(t, o=o, i=i): o.location[2] = 1.0 + .5 * abs(math.sin(pi * (2 * t + i / 3)))
        anim(g); person((x + 1.5, L - .8, 0), '#2A6F97', pi, hat=SIGN, skin=i, ph=i * .3)
    bina(3.4, 5.4, 4.2, 3.4, 4, OT, '#E9E2D3', cols=6, seed=4); amblem('otomotiv', (3.4, 5.4, 2.66), 1.6); [silo(7.2 + i * 1.35, 6.2, 2.8, OT, .55) for i in range(3)]; [chimney(6.6 + i * 1.1, 4.4, 0, 3.6 - i * .4, OT, 1.0) for i in range(2)]; YASAK.append((6, 11, 3.6, 7))
    P = [(-9.6, -5.4), (-10.2, -1.2), (-6.4, -.2), (-2.2, -2.0), (2.6, .2), (9.6, .4), (11.0, -2.2), (8.0, -5.0), (3.6, -4.6), (.4, -6.6), (-4.4, -6.2)]; S = yumusat(P, 2.6, True); serit(S, 3.0, '#F4F1EA', -.105); serit(S, 2.6, '#4E5A60', -.09); kerb(S, 1.42); serit(S, .07, '#FFFFFF', -.08, 2); [YASAK.append((p.x - 2, p.x + 2, p.y - 2, p.y + 2)) for p in S[::3]]
    ic = kaydir(S, .6); dis_ = kaydir(S, -.6); kervan(lambda k: oto(OT, 'spor', k=k), 4, ic, kapali=True, r=.05, z=-.08); kervan(lambda k: oto('#F2B632', 'spor', k=k), 3, dis_, kapali=True, r=.05, z=-.08, ph=.3)
    # start takı ve tribün
    [cyl(.09, 2.5, (4.9, q, -.1), mat('#C9D2D4', .3, .6), seg=10) for q in (-1.4, 1.95)]; e = empty((4.9, .3, 2.3), (0, 0, -pi / 2)); box((3.6, .22, .7), (0, 0, 0), mat(OT, .5), .04, parent=e); text('TEST PİSTİ', .5, (0, -.13, .35), mat('#FFFFFF', emit=.6), parent=e); text('TEST PİSTİ', .5, (0, .13, .35), mat('#FFFFFF', emit=.6), (pi / 2, 0, pi), parent=e); t = Toplu(); [t.kutu((.2, .3, .01), (4.7 + (j % 2) * .2, -.95 + j * .3, -.075), mat('#FFFFFF', .8)) for j in range(9)]; t.koy()
    for j in range(3): box((4.2, .5, .25 + j * .28), (-6.6 + 0, -2.7 - j * .5 + 1.0 - .8, -.1), mat('#C9CDC8', .8), .02) if 0 else None
    for j in range(3): box((3.6, .5, .3 + j * .3), (5.4, -2.2 + j * .0 - (2 - j) * .5 + .4, -.1), mat(['#D0402F', '#E9EDEE', '#D0402F'][j], .7), .02); [oturan((3.95 + i * .58, -2.25 - (2 - j) * .5 + .4, -.04 + j * .3), GOMLEK[(i + j) % 6], 0, i + j, scale=.8) for i in range(6)]
    [bayrak(x, yy, 2.2, c, z=-.1, ph=i * .2, s=1.2) for i, (x, yy, c) in enumerate(((-7.6, -2.9, OT), (-6.8, -3.0, '#FFFFFF'), (-6.0, -3.1, '#F2B632')))]; box((1.6, 1.2, 1.0), (-3.4, -4.0, -.1), mat('#F7F3EA', .6), .04); box((1.8, 1.4, .12), (-3.4, -4.0, .9), mat(OT, .5), .03); box((1.62, 1.22, .4), (-3.4, -4.0, .35), mat('#22343B', .1), .01); radar(-3.4, -4.0, 1.0, .7); q = person((-1.4, -4.2, -.1), OT, .5, hat='#FFFFFF', wave=True)
    a = forklift(load='#C99C67'); eski.swing_x(a, 1.6, 1.2, 2.6); koli(4.4, 2.5, 6); eski.goods('otomotiv', 5.8, 2.4, 1.1); cevre(6, 18, seed=73, arka=8.6)

def oto_kule(x, y, kat, c, r=1.75):
    """Cam otopark kulesi: katlarda araçlar, ortada asansör"""
    fh = .95; H = kat * fh; cyl(.35, H + .3, (x, y, .2), mat('#C9D2D4', .3, .5)); R = [OT, '#F2B632', '#3568DC', '#E9EDEE', '#2A9D8F', '#E07B39']; e = empty((x, y, 0))
    for j in range(kat + 1): cyl(r, .1, (x, y, .2 + j * fh), mat('#F7F8F6', .4), seg=36)
    for j in range(kat):
        for i in range(6): a = i * TAU / 6 + j * .3; o = oto(R[(i + j * 2) % 6], 'mini', e); o.location = (1.08 * math.cos(a), 1.08 * math.sin(a), .3 + j * fh); o.rotation_euler[2] = a; o.scale = (.82,) * 3
    swing(e, .5, 1, 0, 2); cyl(r - .02, H, (x, y, .25), mat('#BFE3EC', .03, alpha=.16), seg=36, bevel=0); cyl(r + .15, .3, (x, y, H + .25), mat(c, .5), seg=36); cyl(r + .2, .25, (x, y, 0), mat(DARK, .5), seg=36); t = Toplu(); [t.kutu((.05, .05, H), (x + r * math.cos(a), y + r * math.sin(a), .25), mat('#F7F8F6', .4)) for a in (i * TAU / 12 for i in range(12))]; t.koy(); YASAK.append((x - 2.2, x + 2.2, y - 2.2, y + 2.2)); return H + .55

def otomotiv4():
    """Otomotiv grubu: cam araç kulesi, merkez bina, araç sahası ve önden geçen araç treni (sağdan bakış)"""
    kadraj(30, (.3, .6, 3.0), True); cim(); y = -5.4; avlu(0, 1.4, 27, 9.8, '#CFCFCB', '#BBBBB6', 2.)
    box((120, 2.4, .1), (0, y, -.13), mat('#A79C8C', 1.), .02); t = Toplu(); [t.kutu((.22, 1.9, .06), (-45 + i * .6, y, -.05), mat('#6B5545', .9)) for i in range(150)]; [t.kutu((120, .08, .1), (0, y + s * .55, 0), mat('#8A979A', .3, .8)) for s in (-1, 1)]; t.koy(); YASAK.append((-60, 60, y - 1.8, y + 1.8))
    def vagon(k):
        e = empty(); box((4.3, 1.2, .14), (0, 0, .36), mat('#39474A', .5), .03, parent=e); box((4.3, 1.1, .08), (0, 0, 1.2), mat(OT, .5), .02, parent=e); [box((.09, .09, .9), (q, s * .5, .4), mat(OT, .5), .01, parent=e) for q in (-2.0, 0, 2.0) for s in (-1, 1)]; [cyl(.2, .1, (q, s * .55 + .05, .24), mat('#2C3638', .4, .6), rot=(pi / 2, 0, 0), seg=16, parent=e) for q in (-1.6, -1.1, 1.1, 1.6) for s in (-1, 1)]; box((.5, .2, .12), (2.35, 0, .38), mat('#2C3638', .5), .02, parent=e)
        for i, (c, tp) in enumerate(((OT, 'sedan'), ('#3568DC', 'suv'), ('#F2B632', 'mini'))): [setattr(oto(c, tp, e), 'location', ((i - 1) * 1.42, 0, z)) for z in ((.48, 1.26) if i != 1 else (.48, 1.26))]
        return e
    kervan(vagon, 11, ((-26, y), (-26 + 11 * 4.75, y)), z=0)
    h = camkule(-1.0, 4.0, 4.2, 3.8, 13, OT, '#6E2A2A' if 0 else '#24505E', seed=6); amblem('otomotiv', (-1.0, 4.0, h), 2.1); tabela('OTOMOTİV GRUBU', -1.0, 1.85, 1.75, .74, DARK); box((5.4, 1.2, 1.7), (-1.0, 2.6, 0), mat('#F1ECE2', .7), .05); box((4.8, .08, 1.1), (-1.0, 2.0, .3), mat('#FFE3A3', .3, emit=.8), .02); oto_kule(5.4, 3.4, 7, OT); box((.9, 1.5, 1.15), (3.75, 3.4, 0), mat(OT, .5), .05); box((.9, 1.2, .95), (3.72, 3.4, 0), mat('#1B2224', 1.), 0); bina(-5.6, 4.6, 3.6, 3.2, 7, OT, '#EDE6D8', seed=12)
    box((6.2, 4.0, 2.2), (-10.6, 4.4, 0), mat(WALL, .8), .05); box((6.3, 4.1, .22), (-10.6, 4.4, 2.1), mat(OT, .5), .03); saw(-10.6, 4.4, 2.3, 5, 1.24, 3.8, OT, .8); [kapi(-12.2 + i * 1.8, 2.4, 1.3, 1.4, SIGN) for i in range(3)]; [chimney(-12.6 + i * 1.1, 6.9, 0, 4.6 - i * .5, OT, 1.2) for i in range(2)]; YASAK.append((-14, -7, 2, 8))
    for j in range(2):
        for i in range(8): o = oto([OT, '#E9EDEE', '#3568DC', '#F2B632', '#2A9D8F'][(i * 2 + j) % 5], ('sedan', 'suv', 'mini')[(i + j) % 3]); o.location = (4.6 + i * 1.05, -2.6 + j * 1.75, 0); o.rotation_euler[2] = -pi / 2
    t = Toplu(); [t.kutu((.05, 3.6, .01), (4.08 + i * 1.05, -1.7, -.04), mat('#FFFFFF', .8)) for i in range(9)]; t.koy(); kesit(10.6, 3.8, 4.0, 3.0, 1.9, OT, '#EFEDE8', cati=.5, alin=.4); doner_platform(10.9, 3.6, '#F2B632', 'spor', r=1.0); tabela('GALERİ', 10.6, 2.2, 1.9, .5, DARK)
    kervan(lambda k: oto(OT, 'sedan', k=k), 4, ((-10.4, 4.0), (-10.4, -2.2), (3.0, -2.2), (3.0, 7.0), (14, 7.6)) if 0 else ((-10.4, 4.0), (-10.4, -2.4), (2.9, -2.4), (2.9, 3.4), (5.4, 3.4)), r=1.4, z=-.03); fountain(-4.4, -.6); yayalar(-3.55, 6, 3, -12, 3); [person((x, yy, 0), GOMLEK[i], r_, skin=i, hair=i, wave=i == 0) for i, (x, yy, r_) in enumerate(((-.6, .9, 0), (.4, .8, -.5), (8.4, .6, .4), (11.6, 1.2, 0)))]; tasiyan((-8.9, .1), (-6.7, .1), 1, .3, hat=SIGN); [lamp(x, -3.5) for x in (-12, -5, 2.4)]; [bayrak(1.9 + i * .0, .4 + i * 0, 2.8, OT) for i in range(1)]; [tree(x, yy, 1.4, 0, x) for x, yy in ((-13.2, -.6), (-7.2, 1.6), (1.6, 1.6))]; cevre(7, 20, seed=79, arka=9.4)

def otomotiv5():
    """Küresel otomobil markası: sarmal rampalı kule, kubbeli showroom, kaide üzerinde dev otomobil"""
    kadraj(37, (.2, .8, 4.8)); cim(); y = -6.6; yol(y); avlu(0, 1.3, 33, 12.0, '#DAD8D3', '#C4C1BA', 2.)
    x, Y = -1.0, 4.8; n = 20; H = n * .6; cyl(2.0, H, (x, Y, 0), mat('#24505E', .06, .2), seg=40, bevel=0); t = Toplu(); [cyl(2.05, .08, (x, Y, j * .6), mat('#F4F6F6', .4, .2), seg=40, bevel=0) for j in range(n + 1)]; rnd = random.Random(4)
    for j in range(n):
        for i in range(22):
            a = i * TAU / 22; t.kutu((.05, .05, .6), (x + 2.02 * math.cos(a), Y + 2.02 * math.sin(a), j * .6), mat('#F4F6F6', .4, .2), a)
            if rnd.random() < .22: b = a + TAU / 44; t.kutu((.02, .46, .42), (x + 2.0 * math.cos(b), Y + 2.0 * math.sin(b), j * .6 + .12), mat('#FFDF9A', .3, emit=1.2), b)
    t.koy(); tur = 4.0; m = 160; sar = [Vector((x + 2.95 * math.cos(-pi * .35 - TAU * tur * i / m), Y + 2.95 * math.sin(-pi * .35 - TAU * tur * i / m), 10.6 - 9.9 * i / m)) for i in range(m + 1)]; serit(sar, 1.35, '#59676B', 0, kalin=.16); serit(kaydir(sar, .68, False), .06, OT, .02, kalin=.3); serit(kaydir(sar, -.68, False), .06, '#F4F6F6', .02, kalin=.2)
    kervan(lambda k: oto(OT, 'spor', k=k), 14, sar, r=.05, z=.03, egim=True); cyl(3.8, .22, (x, Y, H - .2), mat(OT, .5), seg=44); cyl(2.4, .9, (x, Y, H), mat('#24505E', .08, .2), seg=40); cyl(2.7, .2, (x, Y, H + .9), mat(OT, .5), seg=40); e = empty((x, Y, H + 1.1)); cyl(1.7, .25, (0, 0, 0), mat('#F4F6F6', .3, .3), seg=36, parent=e); o = oto('#F2B632', 'spor', e); o.scale = (2.2,) * 3; o.location[2] = .2; spin(e, 1); box((5.6, 4.6, 1.5), (x, Y + .2, 0), mat('#F1ECE2', .6), .08) if 0 else None; YASAK.append((-5.2, 3.2, 1, 9))
    tabela('OTOMOBİL DÜNYASI', x, .95, .75, .9, DARK); [cyl(.06, .8, (x + q, 1.0, 0), mat(DARK, .5), seg=8) for q in (-2.4, 2.4)]
    # kubbeli showroom
    cx, cy = 8.6, 3.4; cyl(3.4, .3, (cx, cy, -.02), mat('#F4F6F6', .5), seg=48); ball(3.1, (cx, cy, .2), mat('#CFE9F2', .02, alpha=.2), (1, 1, .85), sub=4); [torus(3.12, .05, (cx, cy, .2), mat('#F4F6F6', .4), (pi / 2, 0, i * pi / 4)).__setattr__('scale', (1, .85, 1)) for i in range(4)]; torus(3.12, .09, (cx, cy, .3), mat(OT, .5)); torus(2.55, .05, (cx, cy, 1.75), mat('#F4F6F6', .4)); doner_platform(cx, cy, OT, 'spor', .28, 1.25); [setattr(o, 'rotation_euler', (0, 0, a + .8)) or setattr(o, 'location', (cx + 2.1 * math.cos(a), cy + 2.1 * math.sin(a), .28)) for o, a in ((oto(['#3568DC', '#F2B632', '#E9EDEE', '#2A9D8F', '#5C6BC0'][i], ('suv', 'sedan', 'mini')[i % 3]), i * TAU / 5 - 1.2) for i in range(5))]; YASAK.append((cx - 4, cx + 4, cy - 4, cy + 4))
    # dev otomobil kaidesi
    box((4.4, 2.2, .8), (-9.6, -.6, 0), mat('#24303A', .4), .08); text('1 MİLYONUNCU', .5, (-9.6, -1.75, .42), mat('#FFD25A', emit=.5)); o = oto(OT, 'suv'); o.location = (-9.6, -.6, .78); o.rotation_euler[2] = -.12; o.scale = (2.7,) * 3; swing(o, .1, 1)
    camkule(-7.0, 5.8, 3.4, 3.2, 10, OT, '#2E6E86', seed=5); camkule(-11.4, 5.2, 3.2, 3.0, 7, OT, '#24505E', seed=8); bina(5.0, 8.0, 3.4, 2.6, 9, OT, '#EDE6D8', seed=3); ekran(-7.0, 4.05, 2.6, 2.9, 2.9, OT, 'grafik'); kure(4.0, -1.0, 2.0, 1.15, '#2F8FC0'); cyl(.8, .65, (4.0, -1.0, 0), mat(DARK, .5), r2=.45)
    kervan(lambda k: tasiyici(OT, k), 3, ((dis(y - .65, -1, pay=3), y - .65), (dis(y - .65, 1, pay=3), y - .65)), z=-.07); trafik(y, sol=[lambda k: oto(OT, 'sedan', k=k), lambda k: oto('#E9EDEE', 'suv', k=k), lambda k: oto('#F2B632', 'spor', k=k)], n=2); yayalar(-4.0, 9, 5, -14, 14); fountain(-4.4, -1.2); [bayrak(12.4 + i * .8, -1.6, 3.2, c, ph=i * .2, s=1.4) for i, c in enumerate((OT, '#FFFFFF', '#F2B632'))]; [lamp(xx, -4.0) for xx in (-13, -6.6, 1, 7.4, 13)]; [tree(xx, yy, 1.5, 0, xx) for xx, yy in ((-14.8, .8), (-6.4, 2.2), (2.6, 1.4), (13.6, 1.6), (7.0, -1.8))]; cevre(9, 18, True, seed=83, arka=10.4)

# ---------------------------------------------------------------- çalıştırma
# ---------------------------------------------------------------- SAĞLIK
SG = RENK['saglik'] = '#17A398'
def arti(x, y, z, s=1., c='#FFFFFF', parent=None, d=.06, emit=0.):
    """Sağlık artısı; yüzü -y'ye bakar, z: orta"""
    m = mat(c, .5, emit=emit) if emit else mat(c, .5); box((s, d, s * .34), (x, y, z - s * .17), m, .01, parent=parent); box((s * .34, d + .002, s), (x, y, z - s * .5), m, .01, parent=parent)

def artitabela(x, y, z, s=1., don=False, parent=None):
    e = empty((x, y, z), scale=s, parent=parent); cyl(.62, .16, (0, .08, 0), mat(SG, .4), rot=(pi / 2, 0, 0), seg=40, parent=e); arti(0, -.1, 0, .78, '#FFFFFF', e, .06, .5)
    if don: swing(e, .5, 1, 0, 2)
    return e

def ambulans(k=0):
    e = empty(); box((1.35, .74, .86), (-.3, 0, .16), mat('#FFFFFF', .3), .08, parent=e); prism(((.36, 0), (.98, 0), (.98, .26), (.72, .62), (.36, .66)), .7, (0, 0, .16), mat('#FFFFFF', .3), .05, parent=e); prism(((.5, 0), (.86, 0), (.68, .26), (.5, .26)), .71, (.04, 0, .5), mat('#22343B', .08), .01, parent=e)
    box((1.36, .745, .13), (-.3, 0, .42), mat(SG, .4), .01, parent=e); box((.6, .705, .1), (.68, 0, .3), mat('#F2B632', .4), .01, parent=e)
    for s in (-1, 1): q = empty((-.35, s * .376, .78), (0, 0, 0 if s < 0 else pi), e); arti(0, 0, 0, .3, '#D0402F', q, .012)
    box((.2, .56, .1), (.5, 0, .83), mat('#C9D2D4', .4), .02, parent=e)
    for s in (-1, 1): nabiz(ball(.08, (.5, s * .19, .97), mat('#3FA0FF', emit=6), sub=2, parent=e), .7, 4, .5 if s > 0 else 0)
    far(e, .96, .24, .3, -.98)
    for x in (-.62, .6):
        for y in (-.32, .32): wheel(x, y, .16, e, k)
    return e

def yatak(x, y, z=0., rz=0., hasta=True, i=0, s=1.):
    """Hasta yatağı; başı +y"""
    e = empty((x, y, z), (0, 0, rz), scale=s); w = mat('#F7F8F6', .6); box((.72, 1.45, .1), (0, 0, .3), mat('#C9D2D4', .4, .3), .02, parent=e); box((.68, 1.4, .12), (0, 0, .4), w, .04, parent=e); box((.74, .06, .7), (0, .74, .16), mat(SG, .5), .03, parent=e); box((.74, .06, .46), (0, -.74, .16), mat(SG, .5), .03, parent=e); box((.46, .28, .1), (0, .5, .51), w, .04, parent=e)
    [cyl(.05, .28, (a, b, 0), mat('#59676B', .5), seg=8, parent=e) for a in (-.3, .3) for b in (-.6, .6)]
    if hasta: box((.7, .92, .16), (0, -.2, .48), mat(['#8FD3E0', '#A9DCC3', '#F4C9A0'][i % 3], .9), .07, parent=e); ball(.15, (0, .48, .7), mat(['#F1C39A', '#D79A6B', '#8A5A3C'][i % 3], .6), parent=e); ball(.155, (0, .53, .73), mat(['#3A2417', '#171717', '#D8D8D4'][i % 3], .8), (1, .9, .8), parent=e, sub=2)
    return e

def serum(x, y, z=0.): cyl(.02, 1.35, (x, y, z), mat('#C9D2D4', .3, .6), seg=8); cyl(.14, .03, (x, y, z), mat('#59676B', .5), seg=10); box((.14, .06, .2), (x, y, z + 1.18), mat('#BFE9F5', .1, emit=.2), .02)

def nabizekran(x, y, z, w=.7, h=.45):
    """Kalp atışı çizgisi akan ekran"""
    e = empty((x, y, z)); box((w, .06, h), (0, 0, 0), mat('#16232B', .3), .02, parent=e); m = mat('#5CF2B0', emit=3); n = 9; P = [0, 0, .1, -.12, .3, -.2, .05, 0, 0]
    for i in range(n - 1):
        x0, x1 = (-.42 + i * .84 / (n - 1)) * w, (-.42 + (i + 1) * .84 / (n - 1)) * w; a, b = P[i] * h, P[i + 1] * h; o = box((math.hypot(x1 - x0, b - a) + .01, .01, .025), ((x0 + x1) / 2, -.035, h * .52 + (a + b) / 2), m, 0, (0, -math.atan2(b - a, x1 - x0), 0), e); nabiz(o, .75, 2, -i / n)
    return e

def doktor(x, y, rz=0., i=0, z=0., wave=False, s=1.):
    q = person((x, y, z), '#FFFFFF', rz, pants=['#2F8F8B', '#3D5A80', '#39424E'][i % 3], skin=i, hair=i, wave=wave, scale=s); box((.05, .02, .16), (.05, -.13, .52), mat('#22343B', .5), .005, parent=q); return q

def muayene(x, y, i=0, z=0., s=1.):
    """Muayene odası köşesi: yatak, ekran, hekim"""
    yatak(x, y, z, 0, True, i, s); nabizekran(x - .62 * s, y + .55 * s, z + .85, .55 * s, .4 * s); cyl(.02, .85, (x - .62 * s, y + .57 * s, z), mat('#C9D2D4', .4, .5), seg=8); serum(x + .52 * s, y + .5 * s, z); doktor(x - .62 * s, y - .25 * s, -1.2, i, z, s=.96 * s)

def sandalyeli(x, y, n, z=0., c=None, dolu=(0, 2)):
    """Bekleme sırası; yüzü -y"""
    for i in range(n):
        X = x + i * .5; box((.42, .4, .06), (X, y, z + .24), mat(c or SG, .6), .02); box((.42, .06, .4), (X, y + .2, z + .28), mat(c or SG, .6), .02); cyl(.03, .24, (X, y, z), mat('#59676B', .5), seg=6)
        if i in dolu: oturan((X, y - .06, z + .02), GOMLEK[(i + n) % 6], 0, i + n, False, scale=.92)

def saglik0():
    """Muayenehane: iki katlı mahalle evinin altı, içeride muayene ve bekleme"""
    kadraj(12.4, (.1, -.3, 1.65)); cim(); y = -3.75; yol(y); avlu(0, -.9, 7.6, 2.3, '#DAD3C4', '#C5BBA8', .9); X, Y, w, d = -.6, 1.2, 5.2, 2.9; f = Y - d / 2
    kesit(X, Y, w, d, 2.0, SG, '#E6EEEC', '#EFF7F5', cati=.45, alin=.34); box((.1, 1.7, 1.75), (X + .55, Y + .5, .03), mat('#FFFFFF', .7), .02); box((w + .1, d + .1, 1.75), (X, Y, 2.3), mat('#F4E6D0', .8), .05); besik(X, Y, 4.05, w, d, 1.0, '#B5654A', '#F4E6D0'); t = Toplu(); pencere(t, X, f - .05, 2.55, 4.6, 1.2, 4, 1, False, 3, .4); pencere(t, X - w / 2 - .05, Y, 2.55, 2.2, 1.2, 2, 1, True, 5, .4); t.koy()
    [saksi(X - 1.7 + i * 1.15, f - .16, c, .8, 2.42) for i, c in enumerate(('#E8457A', '#F7D070', '#E8457A', '#F7D070'))]
    muayene(X - .85, Y + .35, 0, .03); sandalyeli(X + 1.05, Y + .85, 3, .03, dolu=(0, 1)); box((.8, .4, .62), (X + 1.75, Y - .35, .03), mat(SG, .5), .04); person((X + 1.75, Y + .12, .03), '#A9DCC3', 0, skin=1, hair=3); raf_ilac(X - 2.2, Y + 1.15, .03)
    tabela('MUAYENEHANE', X - .2, f - .1, 1.98, .42, '#0D5C56', '#FFFFFF'); artitabela(X + w / 2 + .1, f - .35, 2.6, .55)
    doktor(2.7, -1.1, .3, 2, wave=True); q = gez((-3.0, -1.7), (-.6, -1.6), 4, .1); gez((3.2, -1.9), (1.0, -1.7), 1, .5); box((1.5, .5, .08), (3.1, .5, .3), mat('#A87848', .8), .02); [box((.08, .4, .3), (3.1 + a, .5, 0), mat('#4A3B30', .7), .01) for a in (-.6, .6)]; oturan((3.4, .45, .1), '#5C6BC0', 0, 2, False); YASAK.append((2.1, 4.1, 0, 1.1))
    trafik(y, sag=[ambulans], sol=[lambda k: oto('#F2B632', 'mini', k=k)], ph=.3); lamp(-3.7, -1.8); cevre(4, 10, seed=71, arka=5.0, cam=.35)

def raf_ilac(x, y, z=0., w=.9, h=1.5):
    t = Toplu(); t.kutu((w, .26, h), (x, y, z), mat('#F7F8F6', .6)); rnd = random.Random(int(x * 10))
    for j in range(4):
        for i in range(int(w / .15)): t.kutu((.1, .03, .2), (x - w / 2 + .12 + i * .15, y - .14, z + .12 + j * .36), mat(rnd.choice(['#E4572E', '#17A398', '#F2B632', '#5C6BC0', '#FFFFFF']), .6))
    t.koy()

def saglik1():
    """Poliklinik: iki katı açık bina, eczane köşesi (sağdan bakış)"""
    kadraj(16.6, (.1, .1, 2.35), True); cim(); y = -4.2; yol(y); avlu(0, .4, 11.8, 5.6, '#DCE2DF', '#C3CCC8', 1.1); X, Y, w, d = 1.0, 2.0, 6.8, 3.6; f = Y - d / 2; kh = 1.95
    for k in range(2):
        kesit(X, Y, w, d, kh - .15, SG if k else '#F4F7F6', ['#E3EDEA', '#EFE6D8'][k], '#F2F9F7', cati=1.0, z=k * kh, kiris=k == 1); box((w + .1, .12, .16), (X, f + .02, (k + 1) * kh - .17), mat(SG, .5), .02); box((w - .4, .06, .04), (X, f + .5, (k + 1) * kh - .2), mat('#FFF7E0', emit=3.5), 0)
        [box((.08, 2.0, 1.5), (X - w / 2 + (i + 1) * w / 3, Y + .7, k * kh + .03), mat('#FFFFFF', .7), .02) for i in range(2)]
    box((w + .2, d + .2, .16), (X, Y, 2 * kh - .03), mat('#E8EDEB', .7), .03); sandalyeli(X - 2.9, Y + 1.2, 4, .04, dolu=(0, 1, 3)); box((1.5, .5, .66), (X, Y + .1, .03), mat(SG, .5), .05); person((X - .3, Y + .6, .03), '#FFFFFF', 0, skin=2, hair=3); person((X + .4, Y + .6, .03), '#A9DCC3', 0, skin=1, hair=1); gez((X - .4, f + .5), (X + 1.2, f + .5), 2, .2); raf_ilac(X + 2.2, Y + 1.4, .03, 1.6); doktor(X + 2.3, Y + .4, .2, 1, .03)
    [muayene(X - 2.2 + i * 2.25, Y + .35, i, kh + .04, .92) for i in range(3)]
    box((3.0, 3.6, 3.3), (-4.0, Y, 0), mat('#F7F3EA', .8), .05); box((3.14, 3.74, .22), (-4.0, Y, 3.3), mat(SG, .5), .04); t = Toplu(); pencere(t, -4.0, f, 2.0, 2.6, 1.1, 2, 1, False, 2, .5); t.koy(); box((2.5, .06, 1.35), (-4.0, f - .02, .15), mat('#7FB4C3', .1, emit=.25), .02); awning(-4.0, f - .05, 1.72, 2.8, '#D0402F'); tabela('ECZANE', -4.0, f - .1, 2.98 - 1.02, .3, '#A3241B', '#FFFFFF') if 0 else tabela('ECZANE', -4.0, f - .12, 3.02, .42, '#A3241B', '#FFFFFF'); klima(-4.6, Y + .8, 3.52); raf_ilac(-4.0, f + .1, .1, 1.9, 1.3) if 0 else None
    tabela('POLİKLİNİK', X - .3, f - .1, 2 * kh + .1, .62, '#0D5C56', '#FFFFFF'); artitabela(X + 2.8, Y - .6, 2 * kh + .85, .9, True); gunes(X - 2.6, Y + .5, 2, 1, 2 * kh + .1)
    [saksi(x, f - .4, c, 1.1) for x, c in ((-5.2, '#8FD3E0'), (-2.6, '#F7D070'), (4.0, '#E8457A'))]; q = gez((-3.4, -1.7), (-1.4, -1.6), 1, .1); gez((3.6, -1.7), (1.8, -1.8), 0, .5); doktor(.2, -.9, .3, 0, wave=True); lamp(-5.4, -2.0); lamp(5.5, -2.0); tekerlekli((-.4, -2.0), (1.4, -2.0))
    trafik(y, sag=[ambulans], sol=[taksi, lambda k: oto('#5C6BC0', 'sedan', k=k)], ph=.2); cevre(5, 11, seed=73, arka=5.8, cam=.4)

def tekerlekli(a, b, ph=.3):
    """Hastayı tekerlekli sandalyeyle götüren hemşire"""
    q = gez(a, b, 1, ph); e = empty((0, -.55, 0), parent=q); [torus(.2, .025, (s * .2, 0, .22), mat('#22282B', .7), (0, pi / 2, 0), e) for s in (-1, 1)]; box((.36, .36, .06), (0, 0, .26), mat(SG, .6), .02, parent=e); box((.36, .06, .36), (0, .18, .28), mat(SG, .6), .02, parent=e); oturan((0, .03, .06), '#F2B632', 0, 2, False, parent=e, scale=.86); return q

def saglik2():
    """Tıp merkezi: dört katı açık cam bina, cam asansör, acil girişi"""
    kadraj(21.6, (.2, .2, 4.05)); cim(renk='#A9C79A'); y = -4.7; yol(y); yol_dik(8.4, y + 1.35, 30); avlu(-.2, .9, 14.4, 7.0, '#DDE1DF', '#C6CCC9', 1.2); X, Y, w, d = -1.4, 2.4, 8.4, 3.8; f = Y - 1.9; kh = 1.8
    for k in range(4):
        kesit(X, Y, w, d, kh - .18, SG if k in (0, 3) else '#F1F5F4', '#E1EBE8' if k % 2 else '#EFE7D9', '#F4FAF8', cati=1.0, z=k * kh, kiris=k == 3); box((w + .1, .1, .16), (X, f + .02, (k + 1) * kh - .2), mat('#FFFFFF', .5), .02); box((.1, d + .1, .16), (X - w / 2 + .02, Y, (k + 1) * kh - .2), mat('#FFFFFF', .5), .02); box((w - .4, .06, .04), (X, f + .5, (k + 1) * kh - .24), mat('#FFF7E0', emit=3.5), 0)
        if k in (1, 2): [muayene(X - 3.1 + i * 2.05, Y + .1, i + k, k * kh + .04, .92) for i in range(4)]; [box((.07, 2.3, 1.45), (X - 2.05 + i * 2.05, Y + .6, k * kh + .03), mat('#FFFFFF', .7), .02) for i in range(3)]
    # üst kat: görüntüleme ve laboratuvar
    z = 3 * kh + .04; tomografi(X - 2.6, Y + .3, z); [calisma(X + .1 + i * 1.5, Y + .4, i, z, s=.92, cift=i == 1) for i in range(3)]; box((.07, 2.6, 1.45), (X - .9, Y + .5, z), mat('#FFFFFF', .7), .02)
    box((2.4, .6, .74), (X + .4, Y + .3, .03), mat(SG, .5), .06); person((X - .1, Y + .85, .03), '#FFFFFF', 0, skin=2, hair=3); person((X + .9, Y + .85, .03), '#A9DCC3', 0, skin=0, hair=1); sandalyeli(X - 3.6, Y + 1.1, 5, .04, dolu=(0, 2, 3)); gez((X - 3.0, f + .7), (X - .8, f + .7), 0, .2); raf_ilac(X + 3.0, Y + 1.5, .03, 1.5); tabela('TIP MERKEZİ', X - .8, f - .1, 4 * kh + .02, .7, '#0D5C56', '#FFFFFF')
    asansor(X + w / 2 + .35, f + .6, .05, 3 * kh + .1); box((1.0, 1.0, .2), (X + w / 2 + .35, f + .7, 4 * kh - .3), mat(SG, .5), .04); artitabela(X + 2.9, Y + .2, 4 * kh + 1.0, 1.15, True); gunes(X - 3.3, Y + .3, 2, 1, 4 * kh); radar(X + .2, Y + .9, 4 * kh, .8)
    # acil saçağı
    box((2.8, 2.2, .18), (5.1, .7, 1.7), mat('#D0402F', .5), .04); [box((.12, .12, 1.7), (5.1 + a, .7 + b, 0), mat('#F7F8F6', .6), .02) for a in (-1.25, 1.25) for b in (-.95, .95)]; tabela('ACİL', 5.1, -.45, 1.86, .5, '#A3241B', '#FFFFFF', emit=.8); a = ambulans(); a.location = (5.1, .75, -.04); a.rotation_euler[2] = 0; YASAK.append((3.5, 6.7, -.8, 2.2)); sedye((3.4, -1.1), (1.2, -1.1))
    [saksi(-5 + i * 1.8, -.2, '#8FD3E0', 1.1) for i in range(3)]; tree(-6.8, 1.6, 1.3); tree(6.4, 4.4, 1.3); doktor(-.2, -.9, .2, 1, wave=True); trafik(y, sag=[ambulans, lambda k: oto('#F2B632', 'suv', k=k)], sol=[lambda k: otobus(SG, k), taksi], n=1, ph=.1); yayalar(-3.0, 4, 7); [lamp(x, -2.8) for x in (-6.8, -1.5, 4.8)]; cevre(8, 7, True, seed=75, arka=6.8)

def tomografi(x, y, z=0., s=1.):
    e = empty((x, y, z), scale=s); torus(.5, .2, (0, .3, .72), mat('#FFFFFF', .3), (pi / 2, 0, 0), e); torus(.36, .03, (0, .1, .72), mat('#5AD1FF', emit=2.5), (pi / 2, 0, 0), e); box((1.0, .5, .3), (0, .3, 0), mat('#E4EAEC', .5), .05, parent=e); q = empty((0, 0, 0), parent=e); box((.44, 1.5, .1), (0, -.35, .5), mat('#C9D2D4', .4), .03, parent=q); box((.4, .9, .14), (0, -.35, .6), mat('#8FD3E0', .9), .06, parent=q); ball(.13, (0, .2, .7), mat('#D79A6B', .6), parent=q); box((.2, .6, .5), (0, -.6, 0), mat('#E4EAEC', .5), .03, parent=e)
    def f(t): q.location[1] = .14 * math.sin(TAU * t)
    anim(f); return e

def sedye(a, b, ph=.2):
    """İki sağlıkçının ittiği sedye"""
    q = gez(a, b, 1, ph); e = empty((0, -.95, 0), parent=q); box((.5, 1.2, .06), (0, 0, .42), mat('#C9D2D4', .4, .4), .02, parent=e); box((.46, 1.15, .1), (0, 0, .47), mat('#FFFFFF', .7), .04, parent=e); box((.48, .75, .13), (0, -.14, .54), mat('#F2B632', .9), .05, parent=e); ball(.13, (0, .42, .66), mat('#F1C39A', .6), parent=e); [cyl(.02, .4, (s * .2, k * .45, .05), mat('#59676B', .5), seg=6, parent=e) for s in (-1, 1) for k in (-1, 1)]; [ball(.05, (s * .2, k * .45, .05), mat('#22282B', .7), parent=e, sub=2) for s in (-1, 1) for k in (-1, 1)]; return q

def saglik3():
    """Özel hastane: L biçimli blok, acil, helikopter pisti, bahçede hastalar (sağdan bakış)"""
    kadraj(25.5, (.1, .4, 3.0), True); cim(); y = -6.2; yol(y); avlu(0, -.3, 20, 8.6, '#DDE3DF', '#C5CDC8', 1.6); beyaz = '#F6F9F8'
    h = bina(-3.0, 4.2, 11.0, 3.4, 6, SG, beyaz, .78, 9, 4, .35); h2 = bina(6.0, 2.6, 4.6, 6.4, 4, SG, beyaz, .78, 4, 8, .35); [box((11.06, 3.46, .1), (-3.0, 4.2, .74 + i * .78), mat(SG, .5), .02) for i in range(0, 5, 2)]
    helipad(-6.2, 4.2, h + .2); artitabela(-.6, 3.6, h + 1.4, 1.5, True); tabela('ÖZEL HASTANE', -2.4, 2.4, 3.6, .8, '#0D5C56', '#FFFFFF', emit=.6); gunes(4.8, 1.0, 2, 4, h2 + .2)
    kesit(-3.6, 1.3, 6.4, 2.2, 1.9, SG, '#E3EDEA', '#F2F9F7', cati=.4, alin=.36); box((6.6, 2.4, .16), (-3.6, 1.3, 1.98), mat('#FFFFFF', .5), .03); box((2.0, .5, .7), (-3.4, 1.4, .03), mat(SG, .5), .05); [person((-3.9 + i * .9, 1.85, .03), ['#FFFFFF', '#A9DCC3'][i], 0, skin=i + 1, hair=i + 2) for i in range(2)]; sandalyeli(-6.2, 1.8, 4, .04, dolu=(0, 1, 3)); sandalyeli(-1.9, 1.8, 3, .04, dolu=(1,)); tabela('GİRİŞ', -3.6, .1, 2.12, .4, '#FFFFFF', '#0D5C56')
    box((4.4, 3.0, .2), (5.6, -2.0, 1.9), mat('#D0402F', .5), .05); [box((.16, .16, 1.9), (5.6 + a, -2.0 + b, 0), mat('#F7F8F6', .6), .02) for a in (-2.0, 2.0) for b in (-1.3, 1.3)]; tabela('ACİL SERVİS', 5.6, -3.55, 2.08, .6, '#A3241B', '#FFFFFF', emit=.9); YASAK.append((3, 8.2, -4, 0))
    for i, (x, yy) in enumerate(((4.7, -1.4), (6.4, -2.5))): a = ambulans(); a.location = (x, yy, -.04)
    sedye((2.8, -2.0), (.2, -2.0)); tekerlekli((-7.6, -2.4), (-5.2, -2.4)); fountain(-3.4, -2.0); YASAK.append((-4.6, -2.2, -3.2, -.8)); doktor(-.9, -.9, .3, 0, wave=True); doktor(-.2, -1.1, -.8, 2); gez((-7.8, -.7), (-6.0, -.7), 3, .3); [saksi(x, -.2, c, 1.3) for x, c in ((-7.4, '#E8457A'), (-1.2, '#F7D070'), (2.0, '#E8457A'))]
    [box((1.5, .5, .08), (x, -3.6, .3), mat('#A87848', .8), .02) for x in (-6.2, -.6)]; oturan((-6.4, -3.65, .1), '#8FD3E0', 0, 2, False); oturan((-.4, -3.65, .1), '#D65C94', 0, 3, False); trafik(y, sag=[ambulans, lambda k: oto('#E9EDEE', 'suv', k=k)], sol=[lambda k: otobus(SG, k), taksi], n=1, ph=.15); yayalar(-4.45, 5, 3); [lamp(x, -4.3) for x in (-9, -3, 3)]; [tree(x, yy, 1.4, 0, x) for x, yy in ((-9.6, 1.0), (-9.0, -2.6), (9.6, -1.6), (2.2, .6))]; cevre(5, 16, True, seed=77, arka=8.4, cam=.4)

def saglik4():
    """Hastane zinciri merkezi: iki kule, araştırma binası, ambulans filosu, inen helikopter"""
    kadraj(30.5, (.2, .8, 4.4)); cim(); y = -6.0; yol(y); avlu(0, .9, 26, 10.6, '#D9E1DD', '#C1CAC5', 1.8)
    h = camkule(-4.6, 4.2, 5.0, 3.8, 14, SG, '#1D6E75', seed=5); helipad(-4.6, 4.2, h + .1); h2 = camkule(1.2, 4.8, 4.0, 3.4, 9, SG, '#2A828A', seed=8); artitabela(1.2, 3.9, h2 + 1.2, 1.7, True); bina(7.6, 4.6, 6.4, 3.6, 5, SG, '#F6F9F8', .8, 6, 9, .35); box((9.4, 1.6, 1.7), (-2.2, 1.9, 0), mat('#EAF2F0', .6), .05); box((9.6, 1.8, .22), (-2.2, 1.9, 1.7), mat(SG, .5), .05); box((8.6, .08, 1.2), (-2.2, 1.08, .2), mat('#7FC4C9', .1, emit=.35), .02); tabela('SAĞLIK GRUBU', -2.2, .95, 1.95, .85, '#0D5C56', '#FFFFFF', emit=.7); YASAK.append((-8, 11, 0, 7)); arti(-4.6, 2.24, 6.8, 1.9, '#FFFFFF', None, .08, .8)
    # araştırma laboratuvarı kesiti
    kesit(7.6, .6, 6.8, 2.8, 2.1, SG, '#E3EDEA', '#F2F9F7', cati=.4, alin=.4); tabela('ARAŞTIRMA', 7.6, -.85, 2.1, .55, '#0D5C56', '#FFFFFF'); [calisma(5.2 + i * 1.5, 1.2, i, .03, cift=i % 2 == 0) for i in range(3)]; tomografi(9.8, .7, .03, 1.05)
    e = empty((8.2, -3.1, 0)); cyl(.7, .4, (0, 0, 0), mat('#EDE6D8', .7), parent=e); dna = empty((0, 0, .5), parent=e)
    for i in range(12):
        a = i * .55; p = (.42 * math.cos(a), .42 * math.sin(a)); [ball(.1, (s * p[0], s * p[1], i * .24), mat([SG, '#F2B632'][s > 0], .4, emit=.3), sub=2, parent=dna) for s in (-1, 1)]; box((.84, .04, .04), (0, 0, i * .24 - .02), mat('#FFFFFF', .5), 0, (0, 0, a), dna)
    spin(dna, 1); YASAK.append((7, 9.4, -4, -2.2))
    # ambulans filosu
    for i in range(4): a = ambulans(); a.location = (-10.4 + i * 1.55, -1.4, -.04); a.rotation_euler[2] = -pi / 2; box((.06, 2.4, .01), (-11.2 + i * 1.55, -1.3, -.035), mat('#FFFFFF', .8), 0)
    box((6.6, 2.7, .16), (-8.1, -1.2, 1.7), mat(SG, .5), .04); [box((.14, .14, 1.7), (-8.1 + a, -1.2 + b, 0), mat('#F7F8F6', .6), .02) for a in (-3.2, 0, 3.2) for b in (1.2,)]; YASAK.append((-11.8, -4.6, -3, .4)); fountain(-.6, -1.9); sedye((3.4, -1.4), (1.4, -1.4)); tekerlekli((4.2, -3.2), (2.0, -3.2)); doktor(-2.4, -1.0, .3, 0, wave=True); doktor(-1.7, -1.2, -.7, 1); u = drone(SG, True, 1.7); yolcu(u, [(-8, -1, 5.2), (0, -2.4, 5.8), (7, -.6, 5.2), (1, .6, 6.2)], r=2.5, kapali=True, z=0)
    trafik(y, sag=[ambulans, lambda k: oto('#F2B632', 'sedan', k=k)], sol=[lambda k: otobus(SG, k), taksi], n=2, ph=.1); yayalar(-4.2, 7, 4); [lamp(x, -4.0) for x in (-11, -4, 3, 10.6)]; [tree(x, yy, 1.4, 0, x) for x, yy in ((-12.0, 3.0), (-9.4, 3.6), (12.2, .6), (3.4, .4))]; cevre(5, 18, True, seed=79, arka=9.0, cam=.4)

def saglik5():
    """Küresel sağlık grubu: artı planlı dev kule, köprülü kampüs, uçan ambulanslar (sağdan bakış)"""
    kadraj(40, (.2, .8, 7.0), True); cim(); y = -6.6; yol(y); avlu(0, 1.4, 34, 11.8, '#DCE4E1', '#C2CCC8', 2.)
    x, Y, n = .4, 4.8, 21; fh = .6; t = Toplu(); cam = mat('#1D6E75', .06, .2); acik = [mat('#5FC3C0', .08, .1), mat('#FFDF9A', .3, emit=1.2), mat('#9BE8E0', .3, emit=.8)]; rnd = random.Random(4); g = 5.2; q = 2.0
    for j in range(n):
        z = 1.6 + j * fh; [t.kutu(o_, (x, Y, z + .001 * k), cam) for k, o_ in enumerate(((g, q, fh - .1), (q, g, fh - .1)))]; [t.kutu(o_, (x, Y, z + fh - .1 + .001 * k), mat('#F4F9F8', .4, .2)) for k, o_ in enumerate(((g + .14, q + .14, .1), (q + .14, g + .14, .1)))]
        for i in range(8):
            if rnd.random() < .42: a = (i - 3.5) * g / 8; on = abs(a) < q / 2; t.kutu((g / 8 - .08, .02, fh - .2), (x + a, Y - (g if on else q) / 2 - .008, z + .05), acik[rnd.randint(0, 2)])
            if rnd.random() < .42: a = (i - 3.5) * g / 8; on = abs(a) < q / 2; t.kutu((.02, g / 8 - .08, fh - .2), (x + (g if on else q) / 2 + .008, Y + a, z + .05), acik[rnd.randint(0, 2)])
    t.koy(); top = 1.6 + n * fh; box((g + .4, q + .4, .25), (x, Y, top), mat(SG, .5), .05); box((q + .4, g + .4, .252), (x, Y, top), mat(SG, .5), .05); artitabela(x, Y - .6, top + 2.0, 2.2, True); box((7.4, 6.6, 1.5), (x, Y, 0), mat('#EEF5F3', .6), .08); box((7.6, 6.8, .22), (x, Y, 1.45), mat(SG, .5), .06); box((6.6, .08, 1.0), (x, Y - 3.3, .2), mat('#7FC4C9', .1, emit=.35), .02); tabela('KÜRESEL SAĞLIK', x, Y - 3.5, 1.6, .95, '#0D5C56', '#FFFFFF', emit=.8); YASAK.append((-4, 5, .8, 9))
    h = camkule(-7.8, 5.4, 4.2, 3.6, 11, SG, '#2A828A', seed=9); helipad(-7.8, 5.4, h + .1); camkule(8.8, 5.4, 4.0, 3.6, 9, SG, '#2A828A', seed=7); camkule(13.6, 5.2, 3.2, 3.2, 6, SG, '#1D6E75', seed=11); camkule(-13.0, 5.0, 3.4, 3.2, 7, SG, '#1D6E75', seed=13); [box((w_, .9, .8), (X_, 5.0, 4.3), mat('#BFE3EC', .06, .1, alpha=.7), .04) for X_, w_ in ((-3.9, 3.8), (4.9, 4.0))]
    # kalp anıtı
    e = empty((-7.4, -1.2, 1.35), scale=1.1); cyl(1.3, .5, (-7.4, -1.2, 0), mat('#EDE6D8', .7)); m = mat('#E5484D', .25, emit=.25); [ball(.6, (s * .42, 0, .42), m, (1, .7, 1), e) for s in (-1, 1)]; box((.96, .62, .96), (0, 0, -.5), m, .2, (0, pi / 4, 0), e) ; YASAK.append((-9, -5.8, -3, .4))
    def at(t): u = (t * 2) % 1; b = 1.1 * (1 + .09 * max(0, math.sin(TAU * u)) + .05 * max(0, math.sin(TAU * u * 2 + 1.4))); e.scale = (b, b, b)
    anim(at); fountain(6.6, -1.4)
    def ucanamb(k): d = drone(SG, False, 2.6); box((.5, .3, .3), (0, 0, -.2), mat('#FFFFFF', .3), .08, parent=d); [arti(0, s * .156, -.05, .2, '#D0402F', d, .012) for s in (-1, 1)]; return d
    kervan(ucanamb, 3, ((-9, .6, 6.4), (-3, -.4, 9.4), (4.4, .4, 10.6), (9.6, 1.4, 8.2), (2, -1.0, 6.2)), z=0, kapali=True, r=3)
    sedye((3.0, -1.7), (.6, -1.7)); tekerlekli((-3.4, -2.6), (-1.0, -2.6)); [doktor(xx, yy, r_, i, wave=i == 0) for i, (xx, yy, r_) in enumerate(((-1.4, -.6, .3), (-.6, -.8, -.7), (4.0, -.9, .2)))]
    for i in range(4): a = ambulans(); a.location = (10.2 + i * 1.6, -.9, -.04); a.rotation_euler[2] = -pi / 2
    YASAK.append((9, 16, -2.4, .6)); trafik(y, sag=[ambulans, lambda k: oto('#5AD1C8', 'sedan', k=k)], sol=[lambda k: otobus(SG, k), lambda k: oto('#E9EDEE', 'suv', k=k)], n=2, ph=.1); yayalar(-4.2, 9, 5, -14, 14); [tree(xx, yy, 1.5, 0, xx) for xx, yy in ((-15.4, 1.0), (-11.4, .6), (-4.4, .4), (8.2, 1.0), (4.8, .2))]; [lamp(xx, -4.1) for xx in (-13, -6, 1, 8, 14)]; cevre(9, 18, True, seed=83, arka=10, cam=.3)

def kur(sec, asama):
    reset(); ANIM.clear(); globals()[f'{sec}{asama}'](); sag = K['az'] > 0
    stage_world(K['w'], K['hedef'], az=K['az']); r = bpy.context.scene.render; r.resolution_percentage = int(os.environ.get('OLCEK', 100)); r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('IS', 2))
    if sag: g = bpy.data.objects['s']; g.rotation_euler = (math.radians(48), math.radians(-8), math.radians(32))

if __name__ == '__main__':
    import time
    out = sys.argv[1]
    for a in sys.argv[2:]:
        p = a.split(':'); t = time.time(); kur(p[0], int(p[1])); print(a, 'nesne', len(bpy.data.objects), 'kurulum', round(time.time() - t, 1), flush=True)
        render_loop(f'{out}/{p[0]}-{p[1]}', only=[int(x) for x in p[2].split(',')] if len(p) > 2 else None)
        print(a, 'sn', round(time.time() - t, 1), flush=True)
