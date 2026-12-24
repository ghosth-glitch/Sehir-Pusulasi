"""İç mağaza kiti: izometrik oda kabuğu, döşeme parçaları, otomatik yürüme ağı, işleme ve kayıt.
Oda x∈[0,w], y∈[0,d]; arka duvarlar y=d (solda) ve x=w (sağda). Kaldırım y<0. Kamera -x,-y'den bakar."""
import sys, os, json, math, random, heapq
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib, bpy, bmesh
import numpy as np
from PIL import Image, ImageDraw
pi = math.pi
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); IC = KOK + '/assets/ic'; JS = KOK + '/src/ui/sim/rooms-magaza.json'
TMP = os.environ.get('KARE_KOK', '/tmp') + '/oda'; os.makedirs(TMP, exist_ok=True); os.makedirs(IC, exist_ok=True)
ARKA = (12, 68, 64)  # WebP sonrası #0F4442'ye en yakın çözülen değer
COL = dict(gida='#E08A2E', tekstil='#C24178', mobilya='#9A6238', elektronik='#3568DC', otomotiv='#D0402F', kozmetik='#9555CC', tarim='#5B9C33', yapi='#62737D', lojistik='#C24A1E', turizm='#0F7C86', restoran='#A33232', yazilim='#3E8E7E', saglik='#17A398')
DARK, SIGN, GOLD = '#24403E', '#FFC42E', '#E5B450'
R = random.Random(1)

# ---------- paylaşılan ağ (pahı içine işlenmiş, değiştiricisiz) ----------
def _bake(key, fn):
    k = ('ic',) + key
    if k not in lib._mesh:
        bm = bmesh.new(); fn(bm); me = bpy.data.meshes.new('ic'); bm.to_mesh(me); bm.free(); lib._mesh[k] = me
    return lib._mesh[k]
def M(c, r=.55, me=0., em=0.): return c if isinstance(c, bpy.types.Material) else mat(c, r, me, em)
def kb(s, loc, m, b=.015, rot=(0, 0, 0), parent=None):
    s = tuple(max(.002, round(v, 3)) for v in s); b = min(b, min(s) * .4)
    def f(bm):
        bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, s[2] / 2), verts=bm.verts)
        if b > .003: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=2, affect='EDGES', profile=.5)
    return link('kb', _bake(('b', s, round(b, 3)), f), M(m), loc, rot, parent=parent)
def kc(r, h, loc, m, r2=None, seg=16, rot=(0, 0, 0), parent=None):
    r2 = r if r2 is None else r2
    def f(bm): bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=max(r2, .0005), depth=h); bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
    def g(bm):
        f(bm)
        for p in bm.faces: p.smooth = len(p.verts) == 4
        for e in bm.edges: e.smooth = all(len(p.verts) == 4 for p in e.link_faces)
    return link('kc', _bake(('c', round(r, 3), round(r2, 3), round(h, 3), seg), g), M(m), loc, rot, parent=parent)
def kt(r, loc, m, s=(1, 1, 1), parent=None, sub=2): return ball(r, loc, M(m), s, parent, sub)

def torus(R_, r, loc, m, rot=(0, 0, 0), parent=None): return lib.torus(R_, r, loc, M(m), rot, parent)

# ---------- dokulu malzemeler ----------
def _doku(ad, kur):
    k = ('doku', ad)
    if k in lib._m: return lib._m[k]
    m = bpy.data.materials.new(str(ad)); m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); kur(nt, b); lib._m[k] = m; return m
def _koor(nt, eks):
    g = nt.nodes.new('ShaderNodeNewGeometry'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); c = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(g.outputs['Position'], s.inputs[0])
    for i, a in enumerate(eks): nt.links.new(s.outputs[a], c.inputs[i])
    c.inputs[2].default_value = .5; return c.outputs[0]
def _benek(nt, v, col, guc=.12, olcek=3., esnet=(1, 1, 1)):
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = olcek; n.inputs['Detail'].default_value = 5
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = esnet; nt.links.new(v, mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = 1 - guc; r.inputs['To Max'].default_value = 1 + guc * .6; nt.links.new(n.outputs[0], r.inputs[0])
    x = nt.nodes.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; nt.links.new(col, x.inputs[0]); nt.links.new(r.outputs[0], x.inputs[1]); return x.outputs[0]
def tugla(a, b, derz, en, boy, ara=.012, rough=.5, eks=('X', 'Y'), kay=.5, benek=.1, esnet=(1, 1, 1)):
    """Parke, fayans, taş: tuğla dokusu"""
    def kur(nt, bs):
        v = _koor(nt, eks); t = nt.nodes.new('ShaderNodeTexBrick'); t.offset = kay; t.squash = 1
        nt.links.new(v, t.inputs['Vector']); t.inputs['Color1'].default_value = srgb(a); t.inputs['Color2'].default_value = srgb(b); t.inputs['Mortar'].default_value = srgb(derz)
        t.inputs['Scale'].default_value = 1; t.inputs['Mortar Size'].default_value = ara; t.inputs['Mortar Smooth'].default_value = .1; t.inputs['Brick Width'].default_value = en; t.inputs['Row Height'].default_value = boy
        nt.links.new(_benek(nt, v, t.outputs[0], benek, 3, esnet), bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = rough
    return _doku(('tugla', a, b, derz, en, boy, ara, rough, eks, kay, benek), kur)
def dama(a, b, boy=.5, rough=.3):
    def kur(nt, bs):
        v = _koor(nt, ('X', 'Y')); t = nt.nodes.new('ShaderNodeTexChecker'); nt.links.new(v, t.inputs['Vector']); t.inputs['Color1'].default_value = srgb(a); t.inputs['Color2'].default_value = srgb(b); t.inputs['Scale'].default_value = 1 / boy
        nt.links.new(_benek(nt, v, t.outputs[0], .06, 2), bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = rough
    return _doku(('dama', a, b, boy, rough), kur)
def duz(a, rough=.6, benek=.1, olcek=2.):
    def kur(nt, bs):
        v = _koor(nt, ('X', 'Y')); c = nt.nodes.new('ShaderNodeRGB'); c.outputs[0].default_value = srgb(a); nt.links.new(_benek(nt, v, c.outputs[0], benek, olcek), bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = rough
    return _doku(('duz', a, rough, benek, olcek), kur)
ahsap = lambda a='#C9935A', b='#B67F48', yon='X': tugla(a, b, '#7E552F', 1.5, .2, .006, .38, ('X', 'Y') if yon == 'X' else ('Y', 'X'), .37, .14, (.6, 5, 1))
karo = lambda a='#EDE6D8', b='#E4DBCA', derz='#C9BEAA', boy=.6, r=.22: tugla(a, b, derz, boy, boy, .012, r, kay=0, benek=.05)
mermer = lambda a='#F1ECE4', b='#E6DED2', derz='#C8B99C', boy=1.: tugla(a, b, derz, boy, boy, .01, .1, kay=0, benek=.12)
balik = lambda a='#B98A56', b='#A67444': tugla(a, b, '#6E4A2A', .62, .16, .006, .35, benek=.12)
tuglad = lambda eks, a='#B9603F', b='#A9522F', derz='#D8C6B0': tugla(a, b, derz, .36, .13, .014, .85, eks, .5, .12)

# ---------- oda durumu ----------
class Oda: pass
o = Oda()
def yeni(ad, w, d, h, kaldirim=1.3, yol=False):
    global R
    lib.reset(); lib.ANIM.clear(); R.seed(ad); o.__dict__.clear(); o.ad = ad; o.sec = ad.split('-m')[0]; o.c = COL[o.sec]; o.t = int(ad[-1]); o.w, o.d, o.h, o.k, o.yol = w, d, h, kaldirim, yol
    o.istek = []; o.staff = []; o.drives = []; o.aski = set(); o.yumusak = set(); o.engel = []; o.uyari = []
class Yer:
    """Yerel çerçeve: önü -y'ye bakar. rot 0 sol duvara, 'x' sağ duvara yaslı; önünde duran müşteri ona bakar"""
    def __init__(s, x, y, rot=0, z=0): s.x, s.y, s.z = x, y, z; s.r = -pi / 2 if rot == 'x' else rot; s.e = empty((x, y, z), (0, 0, s.r)); s.rot = rot
    def p(s, lx, ly): c, n = math.cos(s.r), math.sin(s.r); return s.x + lx * c - ly * n, s.y + lx * n + ly * c
    def yon(s, d=2):
        k = round(s.r / (pi / 2)) % 4  # +90° döndürme: 2(+y)→1(-x)→0(-y)→3(+x)
        return [(2, 1, 0, 3), (3, 2, 1, 0), (0, 3, 2, 1), (1, 0, 3, 2)][{2: 0, 3: 1, 0: 2, 1: 3}[d]][k]
def nokta(y, lx, ly, kind='bak', d=2):
    if y.z < .3: X, Y = y.p(lx, ly); o.istek.append((X, Y, kind, y.yon(d)))
def bak(x, y, d=2, kind='bak'): o.istek.append((x, y, kind, d))
def personel(x, y, d=0): o.staff.append((x, y, d))

# ---------- kabuk ----------
def kabuk(zemin, duvar='#F3E9D8', duvar2=None, lamb=None, kap=None, supurge=None, kapi=None, kapien=1.1, tabela=None, tabela_yer='y', tabx=None, tabz=None, taban='#7D6B58', bant=None, cizgi=None, paspas=True, tabw=None, dis='#D8D3C8'):
    w, d, h, k = o.w, o.d, o.h, o.k; t = .16; kap = kap or DARK; duvar2 = duvar2 or duvar; supurge = supurge or kap; kapi = w * .5 if kapi is None else kapi; o.kapi = kapi; o.kapien = kapien
    kb((w + t, d + t, .3), ((w + t) / 2, (d + t) / 2, -.33), taban, .03); kb((w, d, .03), (w / 2, d / 2, -.03), zemin, 0)
    ln = 40 if o.yol else 0
    kb((w + t + 2 * ln, k, .27), ((w + t) / 2, -k / 2, -.33), '#8E8779', .03); kb((w + t + 2 * ln, k, .035), ((w + t) / 2, -k / 2, -.075), tugla(dis, '#CBC5B8', '#AFA899', .62, .62, .012, .85, kay=0), 0)
    kb((w + t + 2 * ln, .09, .06), ((w + t) / 2, -k + .045, -.075), '#F1EDE4', .012)
    if o.yol:
        yw = 2.5; kb((90, yw, .24), (0, -k - yw / 2, -.36), '#4C585F', .0); kb((90, yw, .02), (0, -k - yw / 2, -.13), duz('#59666D', .9, .07, 5), 0); kb((90, .5, .3), (0, -k - yw - .25, -.36), '#D8D3C8', .03)
        for i in range(-26, 34): kb((.55, .06, .006), (i * 1.1, -k - yw / 2, -.108), '#EEF1F1', 0)
    # duvarlar
    m1 = duvar if not callable(duvar) else duvar(('X', 'Z')); m2 = duvar2 if not callable(duvar2) else duvar2(('Y', 'Z'))
    kb((w + t, t, h + .3), ((w + t) / 2, d + t / 2, -.3), m1, .0); kb((t, d, h + .3), (w + t / 2, d / 2, -.3), m2, .0)
    kb((w + t + .06, t + .06, .07), ((w + t) / 2, d + t / 2, h), kap, .015); kb((t + .06, d + .03, .07), (w + t / 2, d / 2 - .015, h), kap, .015)
    kb((w, .035, .12), (w / 2, d - .017, 0), supurge, .008); kb((.035, d, .12), (w - .017, d / 2, 0), supurge, .008)
    if lamb:
        lh = lamb[1] if isinstance(lamb, tuple) else .85; lc = lamb[0] if isinstance(lamb, tuple) else lamb
        kb((w, .03, lh), (w / 2, d - .015, 0), lc, 0); kb((.03, d, lh), (w - .015, d / 2, 0), lc, 0); kb((w, .06, .05), (w / 2, d - .03, lh), kap, .01); kb((.06, d, .05), (w - .03, d / 2, lh), kap, .01)
        for i in range(int(w / .55)): kb((.38, .012, lh - .34), (.3 + i * .55, d - .034, .22), lc, .004)
        for i in range(int(d / .55)): kb((.012, .38, lh - .34), (w - .034, .3 + i * .55, .22), lc, .004)
    if cizgi:
        for i in range(int(w / .5) + 1): kb((.2, .012, h - .1), (.14 + i * .5, d - .006, 0), cizgi, 0) if .14 + i * .5 < w - .1 else None
        for i in range(int(d / .5) + 1): kb((.012, .2, h - .1), (w - .006, .14 + i * .5, 0), cizgi, 0) if .14 + i * .5 < d - .1 else None
    if bant: kb((w, .03, .22), (w / 2, d - .015, h - .3), bant, 0); kb((.03, d, .22), (w - .015, d / 2, h - .3), bant, 0)
    # ön kesit eşikleri
    aralar = sorted(getattr(o, 'acik', []) + [(kapi - kapien / 2, kapi + kapien / 2)]); x0 = 0
    for a, b in aralar + [(w, w)]:
        if a - x0 > .05: kb((a - x0, .1, .16), ((x0 + a) / 2, .05, -.02), kap, .02)
        x0 = b
    for a, b in aralar: kb((b - a, .16, .02), ((a + b) / 2, .04, -.01), '#B9C2C4', .004); [kb((.09, .16, .42), (x, .05, -.02), M(GOLD if o.t == 3 else '#C8D0D3', .3, .7), .02) for x in (a, b)]
    kb((.1, d, .16), (.05, d / 2, -.02), kap, .02)
    if paspas: kb((kapien * .8, .55, .025), (kapi, .55, 0), o.c, .008); kb((kapien * .68, .43, .03), (kapi, .55, 0), DARK, .004)
    if tabela: tabela_(tabela, tabela_yer, tabx, tabz, tabw)
def tabela_(s, yer='y', x=None, z=None, w=None, boy=None, renk=None, zem=None, alt=None):
    boy = boy or .036 * (o.w + o.d + o.k); w = w or len(s) * boy * .46 + .7; z = o.h + .02 if z is None else z; h = boy * 1.55 + (.22 if alt else 0)
    Y = Yer(o.w / 2 if x is None else x, o.d + .06, 0, z) if yer == 'y' else Yer(o.w + .06, o.d / 2 if x is None else x, 'x', z)
    box((w, .14, h), (0, 0, 0), mat(zem or DARK, .5), .06, parent=Y.e); kb((w - .12, .02, h - .12), (0, -.07, .06), o.c, .004, parent=Y.e); kb((w - .2, .02, h - .2), (0, -.077, .1), zem or DARK, .004, parent=Y.e)
    text(s, boy, (0, -.1, h / 2 + (.1 if alt else -.01)), mat(renk or '#FFD25A', .5, emit=.75), ext=.02, parent=Y.e)
    if alt: text(alt, .19, (0, -.1, .2), mat('#FFFFFF', .5, emit=.4), ext=.008, parent=Y.e)
    for i in range(int(w / .9) + 1): pass
    return Y
def pencere(yer, a, w, z=.95, h=1.1, bol=2, renk='#A9D8E4', per=None):
    Y = Yer(a, o.d, 0, z) if yer == 'y' else Yer(o.w, a, 'x', z)
    kb((w + .14, .05, h + .14), (0, -.02, -.07), '#FFFDF7', .015, parent=Y.e); kb((w, .05, h), (0, -.03, 0), M(renk, .08, 0, .55), 0, parent=Y.e)
    kb((w * .9, .052, h * .22), (0, -.03, 0), M('#8CC79A', .4, 0, .3), 0, parent=Y.e)
    for i in range(1, bol): kb((.045, .07, h), (-w / 2 + i * w / bol, -.03, 0), '#FFFDF7', .006, parent=Y.e)
    kb((w, .07, .04), (0, -.03, h * .62), '#FFFDF7', .006, parent=Y.e); kb((w + .24, .16, .05), (0, -.07, -.1), '#FFFDF7', .012, parent=Y.e)
    if per:
        for s in (-1, 1):
            for i in range(3): kc(.05, h + .3, (s * (w / 2 + .02 - i * .075), -.1, -.12), per, seg=10, parent=Y.e)
        kb((w + .4, .04, .04), (0, -.1, h + .17), GOLD, .01, parent=Y.e)
def camduvar(yer, a0, a1, z0=.25, z1=None, gece=False, bina=True):
    """Boydan boya cam cephe; arkasında kent silueti"""
    z1 = z1 or o.h - .15; w = a1 - a0; h = z1 - z0; Y = Yer((a0 + a1) / 2, o.d, 0, z0) if yer == 'y' else Yer(o.w, (a0 + a1) / 2, 'x', z0); r = random.Random(w)
    kb((w, .03, h), (0, -.015, 0), M('#CDEAF2', .05, 0, .55), 0, parent=Y.e); kb((w, .034, h * .45), (0, -.015, 0), M('#BFE0E6', .05, 0, .5), 0, parent=Y.e)
    if bina:
        x = -w / 2
        while x < w / 2 - .2:
            b = min(r.uniform(.3, .7), w / 2 - x); H = h * r.uniform(.18, .62); c = r.choice(['#9CC7D3', '#8BBAC9', '#A9D0D8']); kb((b - .03, .036, H), (x + b / 2, -.016, 0), M(c, .1, 0, .4), 0, parent=Y.e)
            for i in range(int(H / .22)): kb((b * .6, .04, .05), (x + b / 2, -.016, .08 + i * .22), M('#D3ECF2', .1, 0, .5), 0, parent=Y.e)
            x += b
        for i in range(int(w / .5)): kt(r.uniform(.12, .22), (-w / 2 + .3 + i * .5, -.02, .06), M('#7DB98C', .6, 0, .25), (1, .1, 1), Y.e)
    n = max(1, round(w / 1.05))
    for i in range(n + 1): kb((.06, .1, h), (-w / 2 + i * w / n, -.04, 0), DARK, .01, parent=Y.e)
    for z in (0, h * .36, h * .72, h): kb((w + .06, .09, .05), (0, -.04, z - .025), DARK, .01, parent=Y.e)

# ---------- ortak eşya ----------
def saksi(x, y, s=1, tur=0, z=0, c='#F3EEE4'):
    e = empty((x, y, z), scale=s); kc(.13, .26, (0, 0, 0), c, r2=.17, seg=20, parent=e); kc(.15, .02, (0, 0, .25), '#5A4030', seg=20, parent=e); r = random.Random(x * 7 + y)
    if tur == 0:
        for i in range(11): a = i * 2.4; q = kt(.17, (.13 * math.cos(a), .13 * math.sin(a), .42 + i * .035), ['#4E9B4A', '#5FAE55', '#3E8A44'][i % 3], (.35, 1, .16), e); q.rotation_euler = (.7 + .4 * (i % 2), 0, a + pi / 2)
    elif tur == 1:
        kc(.025, .5, (0, 0, .25), '#7A5236', seg=8, parent=e); [kt(r.uniform(.14, .2), (.12 * math.cos(i * 1.3), .12 * math.sin(i * 1.3), .72 + (i % 3) * .1), ['#4E9B4A', '#6BBB5E', '#439044'][i % 3], parent=e) for i in range(6)]
    elif tur == 2:
        for i in range(9): a = i * .7; q = kt(.3, (.06 * math.cos(a), .06 * math.sin(a), .5), ['#3E8A44', '#5FAE55'][i % 2], (.13, .05, 1), e); q.rotation_euler = (.35 * math.sin(a), .35 * math.cos(a), 0)
    else:
        for i in range(8): kt(.075, (.1 * math.cos(i * .8), .1 * math.sin(i * .8), .33 + (i % 2) * .07), ['#E0568F', '#F2B632', '#F4A6C6', '#FFFFFF'][(i + int(x * 3)) % 4], parent=e); kt(.07, (.08 * math.cos(i * .8 + .4), .08 * math.sin(i * .8 + .4), .28), '#4E9B4A', parent=e)
def hali(x, y, w, d, a, b=None, z=0): kb((w, d, .018), (x, y, z), duz(a, .95, .1, 12), .006); kb((w - .16, d - .16, .022), (x, y, z), duz(b or '#F3E9D8', .95, .1, 12), .006); kb((w - .24, d - .24, .026), (x, y, z), duz(a, .95, .1, 12), .006)
def pano(yer, a, z, w, h, zem, cer='#FFFFFF', yazi=None, boy=.2, renk='#FFFFFF', ciz=None):
    Y = Yer(a, o.d, 0, z) if yer == 'y' else Yer(o.w, a, 'x', z); kb((w + .08, .05, h + .08), (0, -.025, -.04), cer, .012, parent=Y.e); kb((w, .06, h), (0, -.027, 0), zem, .004, parent=Y.e)
    if ciz: ciz(Y.e, w, h)
    if yazi:
        L = yazi.split('|')
        for i, s in enumerate(L): text(s, boy, (0, -.063, h / 2 + ((len(L) - 1) / 2 - i) * boy * 1.15), mat(renk, .6, emit=.25), ext=.004, parent=Y.e)
    return Y
def aplik(yer, a, z=1.9):
    Y = Yer(a, o.d, 0, z) if yer == 'y' else Yer(o.w, a, 'x', z); kb((.06, .06, .16), (0, -.03, 0), GOLD, .01, parent=Y.e); kc(.07, .16, (0, -.12, .04), M('#FFE7B0', .4, 0, 2.2), r2=.1, parent=Y.e)
def sarkit(yer, a, c=None, uz=1., z=None, r=.17):
    """Duvardan çıkan kolla asılı lamba (duvarın önüne izdüşer)"""
    z = z or o.h - .75; Y = Yer(a, o.d, 0) if yer == 'y' else Yer(o.w, a, 'x'); m = M('#2C3638', .4, .5)
    n = [kb((.03, uz, .03), (0, -uz / 2, o.h - .1), m, .005, parent=Y.e), kc(.009, o.h - .1 - z, (0, -uz, z), m, seg=6, parent=Y.e), kc(r, r * .85, (0, -uz, z - r * .6), M(c or o.c, .4), r2=.05, seg=22, parent=Y.e), kt(r * .5, (0, -uz, z - r * .55), M('#FFF0C4', .3, 0, 5), parent=Y.e)]
    o.aski.update(q.name for q in n)
def avize(x, y, z, s=1.):
    e = empty((x, y, z), scale=s); g = M(GOLD, .25, .9); kr = M('#FFF3D0', .1, 0, 1.6); n = [kc(.015, 6, (0, 0, .2), g, seg=6, parent=e)] if 0 else []
    n += [kc(.02, 1.1, (0, 0, .15), g, seg=8, parent=e), kt(.12, (0, 0, .2), g, parent=e)]
    for R_, zz, k in ((.62, 0, 12), (.42, .24, 9), (.22, .46, 6)):
        n.append(torus(R_, .025, (0, 0, zz), g, parent=e))
        for i in range(k): a = i * TAU / k; X, Y = R_ * math.cos(a), R_ * math.sin(a); n += [kt(.05, (X, Y, zz + .09), kr, parent=e), kc(.03, .16, (X, Y, zz - .18), M('#E4F4FA', .05, 0, .6), r2=.03, seg=6, parent=e)]
        if zz < .4:
            for i in range(4): a = i * TAU / 4; n.append(kb((R_ * 2, .015, .015), (0, 0, zz), g, 0, (0, 0, a), e))
    o.aski.update(q.name for q in n)
def kolon(x, y, h=None, c='#F6F0E4', r=.17): h = h or o.h; kb((r * 2.6, r * 2.6, .14), (x, y, 0), DARK, .02); kc(r, h - .14, (x, y, .14), c, seg=26); kc(r * 1.35, .08, (x, y, h - .1), GOLD if o.t == 3 else o.c, seg=26); kc(r * 1.12, .05, (x, y, .16), GOLD if o.t == 3 else o.c, seg=26)
def fiyat(e, x, y, z, c=SIGN): kb((.16, .012, .09), (x, y, z), c, .003, parent=e)

# ---------- ürün dolgusu ----------
PAL = dict(
    paket=['#E4572E', '#F2B632', '#3E8E7E', '#5C6BC0', '#D65C94', '#F7F3EA', '#8BC34A', '#E8743B'], kitap=['#C23B2E', '#2F6690', '#F2B632', '#3E8E7E', '#F7F3EA'], ekmek=['#D98B3A', '#C97A2C', '#E3A455', '#B96A22'],
    sise=['#4E9B4A', '#8E2A2A', '#F2B632', '#5BB8D4', '#E8743B'], kavanoz=['#D8412F', '#F0A52B', '#7CB342', '#B9562B', '#E8C86A'], kumas=['#E0568F', '#38A3A5', '#F2B632', '#5C6BC0', '#E76F51', '#F7F3EA', '#8E6BBF', '#2F4858'],
    parfum=['#D9A7F2', '#F4A6C6', '#8FD3C8', '#F7D070', '#B98AE0', '#F7E6FF', '#7FB8E8'], boya=['#E4572E', '#3568DC', '#F2B632', '#4E9B4A', '#8E6BBF', '#F7F3EA'], koli=['#C99C67', '#BE8F58', '#D3A974'], meyve=['#E5432D', '#F0A52B', '#7CB342', '#F7D038', '#8E3B8A', '#E8743B', '#C9D85A'],
    cihaz=['#1D2A33', '#E9EDEE', '#3568DC'], ayakk=['#F4F4F0', '#C23B2E', '#2F4858', '#F2B632', '#6B4226'])
def dolgu(tur, e, x0, x1, y, z, hh=.3, der=.26):
    """Bir rafı ürünle doldurur. Raf üstü z, en fazla hh yükseklik"""
    x = x0; P = PAL.get(tur, PAL['paket']); c = R.choice(P)
    if tur == 'karma': tur = R.choice(['paket', 'sise', 'kavanoz', 'paket'])
    P = PAL.get(tur, PAL['paket']); c = R.choice(P); say = 0
    while x < x1 - .05:
        if say <= 0: c = R.choice([q for q in P if q != c] or P); say = R.randint(2, 4); hs = R.uniform(.72, .95)
        say -= 1
        if tur in ('paket', 'kitap'):
            w = R.choice([.1, .12, .15]) if tur == 'paket' else R.choice([.045, .06, .05]); H = min(hh * hs, .34)
            if x + w > x1: break
            kb((w - .008, der, H), (x + w / 2, y, z), c, .006, parent=e)
            if tur == 'paket': kb((w * .6, .006, H * .35), (x + w / 2, y - der / 2, z + H * .4), '#FFFFFF' if c != '#F7F3EA' else o.c, 0, parent=e)
        elif tur == 'sise':
            w = .1; H = min(hh * .92, .32); kc(.04, H * .62, (x + .05, y - .05, z), M(c, .12), seg=12, parent=e); kc(.04, H * .16, (x + .05, y - .05, z + H * .62), M(c, .12), r2=.016, seg=12, parent=e); kc(.017, H * .22, (x + .05, y - .05, z + H * .76), '#F7F3EA', seg=8, parent=e); kc(.0415, H * .24, (x + .05, y - .05, z + H * .2), '#FFF8E6', seg=12, parent=e)
        elif tur == 'kavanoz': w = .125; H = min(hh * .7, .17); kc(.053, H, (x + .06, y - .05, z), M(c, .15), seg=14, parent=e); kc(.055, .03, (x + .06, y - .05, z + H), GOLD, seg=14, parent=e)
        elif tur == 'ekmek':
            v = R.random()
            if v < .5: w = .26; [kt(.1, (x + .13, y - .07 + j * .14, z + .06), M(c, .55), (1.2, .62, .72), e) for j in range(2)]; [kb((.02, .1, .012), (x + .08 + j * .05, y - .07, z + .125), '#F3D6A2', .003, (0, 0, .4), e) for j in range(3)]
            elif v < .75: w = .17; [kt(.075, (x + .085, y - .08 + j * .14, z + .05), M(c, .5), (1, 1, .72), e) for j in range(2)]
            else: w = .16; [torus(.05, .026, (x + .08, y - .07 + j * .13, z + .03), M(c, .55), parent=e) for j in range(2)]
        elif tur == 'kumas': w = .2; [kb((w - .02, der, .045), (x + w / 2, y, z + j * .047), P[(P.index(c) + j * (say % 2)) % len(P)], .014, parent=e) for j in range(max(2, int(hh * .75 / .047)))]
        elif tur == 'top': w = .13; kc(.055, .3, (x + .065, y + .14, z + .06), c if c in P else R.choice(PAL['kumas']), seg=14, rot=(pi / 2, 0, 0), parent=e)
        elif tur == 'parfum':
            w = .125; v = say % 3; k = M(c, .06)
            if v == 0: kb((.075, .05, .11), (x + .06, y - .06, z), k, .012, parent=e); kb((.035, .035, .045), (x + .06, y - .06, z + .11), M(GOLD, .25, .9), .004, parent=e)
            elif v == 1: kc(.036, .13, (x + .06, y - .06, z), k, seg=14, parent=e); kt(.022, (x + .06, y - .06, z + .15), M(GOLD, .25, .9), parent=e)
            else: kt(.045, (x + .06, y - .06, z + .045), k, parent=e); kc(.014, .05, (x + .06, y - .06, z + .085), M(GOLD, .25, .9), seg=8, parent=e)
        elif tur == 'krem': w = .11; kc(.042, .06, (x + .055, y - .07, z), '#FBF6F0', seg=14, parent=e); kc(.044, .025, (x + .055, y - .07, z + .06), c if c in PAL['parfum'] else R.choice(PAL['parfum']), seg=14, parent=e); kb((.055, .05, .16), (x + .055, y + .06, z), R.choice(PAL['parfum']), .006, parent=e)
        elif tur == 'boya': w = .17; n = 2 if hh > .3 else 1; [(kc(.073, .14, (x + .085, y - .03, z + j * .15), M('#DDE3E4', .3, .5), seg=16, parent=e), kc(.0745, .085, (x + .085, y - .03, z + .03 + j * .15), c, seg=16, parent=e)) for j in range(n)]
        elif tur == 'koli':
            w = R.choice([.26, .32, .22]); H = min(hh * R.uniform(.6, .95), .34)
            if x + w > x1: break
            kb((w - .02, der, H), (x + w / 2, y, z), c, .008, parent=e); kb((.045, der + .004, H + .003), (x + w / 2, y, z), R.choice(['#E8D3A4', o.c]), 0, parent=e)
        elif tur == 'telefon': w = .16; kb((.085, .012, .16), (x + .08, y - .04, z + .01), '#1D2A33', .005, (-.25, 0, 0), e); kb((.072, .006, .14), (x + .08, y - .0485, z + .018), M(R.choice(['#4FC3F7', '#FF8A65', '#7BE0B2', '#B98AE0', '#FFC42E']), .3, 0, .9), 0, (-.25, 0, 0), e)
        elif tur == 'kulaklik': w = .2; torus(.06, .013, (x + .1, y - .03, z + .09), R.choice(PAL['paket']), (pi / 2, 0, 0), e); [kt(.028, (x + .1 + s * .06, y - .03, z + .065), '#1D2A33', (.7, 1, 1), e) for s in (-1, 1)]
        elif tur == 'ayakkabi': w = .24; [(kb((.07, .19, .05), (x + .06 + j * .09, y - .01, z), c if c in PAL['ayakk'] else R.choice(PAL['ayakk']), .02, parent=e), kb((.066, .09, .05), (x + .06 + j * .09, y + .04, z + .04), c if c in PAL['ayakk'] else R.choice(PAL['ayakk']), .02, parent=e)) for j in range(2)]
        elif tur == 'canta': w = .27; q = R.choice(['#C23B2E', '#6B4226', '#F2B632', '#2F4858', '#D65C94']); kb((.2, .1, .15), (x + .13, y, z), q, .03, parent=e); torus(.055, .01, (x + .13, y, z + .16), q, (pi / 2, 0, 0), e); kb((.04, .105, .03), (x + .13, y, z + .09), GOLD, .004, parent=e)
        elif tur == 'saksi': w = .24; kc(.06, .1, (x + .11, y - .02, z), '#C96F3B', r2=.08, seg=14, parent=e); q = R.choice(['#E0568F', '#F2B632', '#5FAE55', '#FFFFFF', '#8E6BBF']); [kt(.045, (x + .11 + .045 * math.cos(j * 1.6), y - .02 + .045 * math.sin(j * 1.6), z + .15 + (j % 2) * .03), q if j % 2 else '#4E9B4A', parent=e) for j in range(5)]
        elif tur == 'alet': w = .2; q = R.choice(['#E4572E', '#FFC42E', '#3568DC']); kb((.15, .1, .1), (x + .09, y, z + .06), q, .02, parent=e); kb((.05, .07, .13), (x + .05, y, z), '#22303E', .015, parent=e); kc(.012, .08, (x + .16, y, z + .11), '#C8D0D3', seg=6, rot=(0, pi / 2, 0), parent=e)
        elif tur == 'lastik': w = .17; torus(.12, .05, (x + .085, y, z + .165), M('#22282B', .9), (0, pi / 2, 0), e); kc(.075, .05, (x + .06, y, z + .165), M('#C8D0D3', .3, .7), seg=14, rot=(0, pi / 2, 0), parent=e)
        elif tur == 'jant': w = .36; jant(x + .17, y, z + .16, e)
        else: w = .2; kt(.08, (x + .1, y, z + .08), c, parent=e)
        x += w
def jant(x, y, z, e, r=.14, c='#D5DCDE'):
    m = M(c, .25, .8); torus(r, .022, (x, y, z), m, (pi / 2, 0, 0), e); kt(.028, (x, y - .01, z), m, parent=e)
    for i in range(5): a = i * TAU / 5; kb((.026, .02, r), (x, y, z), m, .004, (0, a, 0), e)
def raf(x, y, rot, w, h, tur, kat=4, der=.36, govde='#B98250', arka=None, bas=None, basyazi=None, z=0, led=False, noktalar=True, alt=.1):
    """Duvar rafı. (x,y): arka kenar ortası. tur: tek tür ya da kat kat liste (alttan üste)"""
    Y = Yer(x, y, rot, z); e = Y.e; g = M(govde); kb((w, .03, h), (0, -.015, 0), arka or govde, .005, parent=e); kb((w, der, alt), (0, -der / 2, 0), g, .01, parent=e)
    for s in (-1, 1): kb((.045, der, h), (s * (w / 2 - .022), -der / 2, 0), g, .01, parent=e)
    kb((w + .04, der + .03, .05), (0, -der / 2, h), g, .012, parent=e); L = tur if isinstance(tur, (list, tuple)) else [tur]; dz = (h - alt) / kat
    n = max(1, round(w / 1.3))
    for i in range(1, n): kb((.03, der - .02, h), (-w / 2 + i * w / n, -der / 2, 0), g, .006, parent=e)
    for k in range(kat):
        zz = alt + k * dz
        if k: kb((w - .06, der - .01, .028), (0, -der / 2, zz - .028), g, .006, parent=e); kb((w - .08, .012, .045), (0, -der, zz - .045), '#FFFFFF' if k % 2 else SIGN, .002, parent=e)
        if led: kb((w - .1, .02, .012), (0, -der + .04, zz + dz - .045), M('#FFF3D0', .4, 0, 3), 0, parent=e)
        for i in range(n): dolgu(L[k % len(L)], e, -w / 2 + i * w / n + .045, -w / 2 + (i + 1) * w / n - .035, -der / 2 - .01, zz, dz - .05, der - .1)
    if bas:
        kb((w, .06, .26), (0, -der + .01, h + .05), bas, .02, parent=e)
        if basyazi: text(basyazi, .17, (0, -der - .03, h + .175), mat('#FFFFFF', .5, emit=.4), ext=.006, parent=e)
    if noktalar:
        n = max(1, round(w / 1.25))
        for i in range(n): nokta(Y, -w / 2 + (i + .5) * w / n, -der - .38)
    return Y
def ada(x, y, rot, w, tur, h=.72, der=.62, govde='#F3EEE4', kat=2, bas=True, z=0):
    """İki yüzlü alçak reyon adası"""
    Y = Yer(x, y, rot, z); e = Y.e; kb((w, der, .1), (0, 0, 0), DARK, .02, parent=e); kb((w - .06, .04, h), (0, 0, 0), govde, .008, parent=e); L = tur if isinstance(tur, (list, tuple)) else [tur]
    for s in (-1, 1): kb((.05, der, h + .02), (s * (w / 2 - .02), 0, 0), govde, .015, parent=e); kb((.052, der * .7, .12), (s * (w / 2 - .02), 0, h - .16), o.c, .004, parent=e)
    dz = (h - .1) / kat
    for k in range(kat):
        for s in (-1, 1):
            if k: kb((w - .08, der / 2 - .02, .022), (0, s * der / 4, .1 + k * dz - .022), govde, .004, parent=e); kb((w - .1, .012, .04), (0, s * (der / 2 - .008), .1 + k * dz - .045), SIGN, .002, parent=e)
            f = empty((0, s * der / 4, .1 + k * dz), (0, 0, 0 if s < 0 else pi), e); dolgu(L[(k + (s > 0)) % len(L)], f, -w / 2 + .06, w / 2 - .06, 0, 0, dz - .04 if k < kat - 1 else .22, der / 2 - .1)
    n = max(1, round(w / 1.3))
    for i in range(n): nokta(Y, -w / 2 + (i + .5) * w / n, -der / 2 - .36)
    return Y
def masa(x, y, w, d, h=.42, c='#D9A066', ayak='#6B4A2E', rot=0, z=0, ort=None):
    Y = Yer(x, y, rot, z); e = Y.e; kb((w, d, .05), (0, 0, h - .05), c, .015, parent=e)
    for a in (-1, 1):
        for b in (-1, 1): kc(.025, h - .05, (a * (w / 2 - .07), b * (d / 2 - .07), 0), ayak, seg=8, parent=e)
    if ort: kb((w * .5, d + .01, .054), (0, 0, h - .05), ort, .01, parent=e)
    return Y
def yuvarlak(x, y, r, h=.42, c='#D9A066', ayak='#3A4548', z=0): e = empty((x, y, z)); kc(r, .04, (0, 0, h - .04), c, seg=30, parent=e); kc(.03, h - .04, (0, 0, 0), ayak, seg=12, parent=e); kc(r * .55, .025, (0, 0, 0), ayak, seg=24, parent=e); return e
def sandalye(x, y, a, c='#B9603F', ayak='#6B4A2E', z=0, h=.24):
    """a: baktığı yön açısı (0 → -y)"""
    e = empty((x, y, z), (0, 0, a)); kb((.26, .26, .045), (0, 0, h), c, .02, parent=e); o.yumusak.add(kb((.26, .045, .3), (0, .12, h + .03), c, .02, parent=e).name); [kc(.014, h, (p * .1, q * .1, 0), ayak, seg=6, parent=e) for p in (-1, 1) for q in (-1, 1)]; return e
def kasa(x, y, rot=0, w=1.5, c=None, ust='#F6F0E4', h=.5, der=.5, tip='kasa', memur=True, musteri=True, yazi=None, pay=.62, z=0):
    """Tezgâh; müşteri -y yanında, görevli arkada (+y)"""
    Y = Yer(x, y, rot, z); e = Y.e; box((w, der, h), (0, 0, 0), mat(c or o.c, .5), .05, parent=e); kb((w - .12, .02, h - .16), (0, -der / 2, .08), DARK if not c else o.c, .01, parent=e); kb((w + .08, der + .08, .05), (0, 0, h), ust, .018, parent=e)
    for i in range(int(w / .16) - 1 if not yazi else 0): kb((.03, .03, h - .2), (-w / 2 + .2 + i * .16, -der / 2 - .01, .1), M(ust), .006, parent=e)
    q = empty((w * .24, .02, h + .05), parent=e); kb((.2, .16, .03), (0, 0, 0), '#22303E', .01, parent=q); kb((.03, .03, .1), (0, .02, .02), '#22303E', .005, parent=q); kb((.26, .025, .18), (0, .02, .1), '#22303E', .012, (.15, 0, 0), q); kb((.22, .012, .14), (0, .036, .12), M('#7FD6F5', .3, 0, .9), .003, (.15, 0, 0), q); kb((.1, .07, .035), (-.24, -.08, 0), '#39474A', .01, (.3, 0, 0), q)
    if yazi: text(yazi, min(.22, (h - .16) * .7), (0, -der / 2 - .035, h * .5), mat('#FFFFFF', .5, emit=.4), ext=.01, parent=e)
    if musteri: nokta(Y, w * .16, -der / 2 - .36, 'kasa')
    if memur: o.staff.append((*Y.p(-w * .1, der / 2 + pay), Y.yon(0)))
    return Y
def kose_kasa(*a, **k): return kasa(*a, **k)
def galeri(z=2.5, der=1.1, x0=0, x1=None, c='#F6F0E4', merdiven=True):
    """Sol duvar boyunca asma kat + cam korkuluk; merdiven sağ duvara yaslı"""
    x1 = x1 or o.w; w = x1 - x0; X = (x0 + x1) / 2; y0 = o.d - der; o.gal = z + .12
    kb((w, der, .12), (X, o.d - der / 2, z), ahsap(), 0); kb((w + .02, .08, .22), (X, y0 - .02, z - .08), c, .015); kb((w, .02, .03), (X, y0 - .065, z - .02), M('#FFF0C4', .4, 0, 4), 0)
    for i in range(int(w / 1.6) + 1):
        kb((w / int(w / 1.6) * .5, .3, .02), (x0 + min(w - .3, .3 + i * w / int(w / 1.6)), y0 + .45, z - .02), M('#FFF3D0', .4, 0, 2), 0)
    n = round(w / .9); g = M(GOLD, .25, .9)
    ust = 1.0 if merdiven else 0; wk = w - ust; n = round(wk / .9)
    for i in range(n + 1): kc(.018, .42, (x0 + i * wk / n, y0 + .03, z + .12), g, seg=8)
    kb((wk, .04, .035), (x0 + wk / 2, y0 + .03, z + .53), g, .01); kb((wk, .015, .36), (x0 + wk / 2, y0 + .03, z + .15), mat('#CFECF2', .05, alpha=.28), 0)
    k = max(2, round(w / 3.4))
    for i in range(k): X_ = x0 + .12 + i * (w - 1.3) / max(1, k - 1); kc(.07, z, (X_, y0 + .12, 0), c, seg=18); kc(.1, .06, (X_, y0 + .12, 0), GOLD, seg=18)
    if merdiven:
        n = 11; uz = 2.7
        for i in range(n): kb((.86, uz / n + .03, (i + 1) * (z + .12) / n), (o.w - .47, y0 - uz + (i + .5) * uz / n, 0), c if i % 2 else '#EDE3D2', .006); kb((.6, uz / n + .01, .012), (o.w - .47, y0 - uz + (i + .5) * uz / n, (i + 1) * (z + .12) / n), o.c, .003)
        a = math.atan2(z + .12, uz); [kb((.035, math.hypot(uz, z), .035), (o.w - .9, y0 - uz / 2, (z + .12) / 2 + .5 - .02), g, .008, (a, 0, 0))]
        for i in range(0, n, 2): kc(.013, .46, (o.w - .9, y0 - uz + (i + .5) * uz / n, (i + 1) * (z + .12) / n), g, seg=6)
        bak(o.w - .47, y0 - uz - .35, 2, 'git')
def asansor(yer, a, yazi='ASANSÖR'):
    Y = Yer(a, o.d, 0) if yer == 'y' else Yer(o.w, a, 'x'); e = Y.e; g = M(GOLD, .3, .8) if o.t > 1 else M('#C8D0D3', .3, .7); kb((1.12, .1, 1.72), (0, -.05, 0), g, .015, parent=e)
    for s in (-1, 1): kb((.44, .05, 1.52), (s * .225, -.1, 0), M('#DDE4E6', .22, .8), .006, parent=e); kb((.03, .02, 1.3), (s * .035, -.13, .1), '#8D989B', .002, parent=e)
    kb((.5, .03, .16), (0, -.11, 1.54), DARK, .01, parent=e); text(yazi, .1, (0, -.135, 1.62), mat('#FFD25A', .5, emit=1), ext=.003, parent=e); kb((.07, .03, .15), (.66, -.03, .7), DARK, .01, parent=e); kt(.018, (.66, -.05, .8), M('#7BE0B2', .3, 0, 2), parent=e); nokta(Y, 0, -.45, 'git')
def kanepe(x, y, a, w=1.2, c='#2F8F8B', z=0, yast=None, h=.24):
    e = empty((x, y, z), (0, 0, a)); m = mat(c, .8); d = .55; box((w, d, h - .06), (0, 0, .06), m, .06, parent=e); box((w, .16, .34), (0, d / 2 - .08, .12), m, .06, parent=e)
    for s in (-1, 1): box((.15, d, .26), (s * (w / 2 - .075), 0, .1), m, .06, parent=e)
    n = max(1, round((w - .3) / .5)); [box(((w - .32) / n - .015, d - .2, .1), (-(w - .32) / 2 + (i + .5) * (w - .32) / n, -.05, h - .03), mat(c, .9), .035, parent=e) for i in range(n)]
    if yast: [box((.2, .07, .2), (s * (w / 2 - .28), .08, h + .06), mat(yast, .9), .035, (.35, 0, s * .2), e) for s in ((-1, 1) if w > 1 else (1,))]
    [kc(.02, .07, (p * (w / 2 - .08), q * (d / 2 - .06), 0), '#3A2A20', seg=6, parent=e) for p in (-1, 1) for q in (-1, 1)]; return e
def ekran(yer, a, z, w, h, c='#1D3A5F', yazi=None, boy=.2, seri=True):
    Y = Yer(a, o.d, 0, z) if yer == 'y' else Yer(o.w, a, 'x', z); e = Y.e; kb((w, .06, h), (0, -.03, 0), '#14191C', .015, parent=e); kb((w - .07, .02, h - .07), (0, -.06, .035), M(c, .3, 0, .9), .002, parent=e); r = random.Random(a)
    if yazi: text(yazi, boy, (0, -.075, h * (.74 if seri else .5)), mat('#FFFFFF', .5, emit=1.2), ext=.003, parent=e)
    if seri:
        n = int((w - .3) / .13); [kb((.08, .01, h * r.uniform(.1, .45)), (-(n - 1) * .065 + i * .13, -.074, h * .1), M(r.choice(['#7FD6F5', '#FFC42E', '#7BE0B2']), .4, 0, 1.2), 0, parent=e) for i in range(n)]
    return Y
def ip(x0, y0, x1, y1):
    for a, b in ((x0, y0), (x1, y1)): kc(.08, .02, (a, b, 0), GOLD, seg=16); kc(.016, .4, (a, b, 0), M(GOLD, .25, .9), seg=8); kt(.028, (a, b, .41), M(GOLD, .25, .9))
    L = math.hypot(x1 - x0, y1 - y0); kb((L, .03, .03), ((x0 + x1) / 2, (y0 + y1) / 2, .32), '#A33232', .01, (0, 0, math.atan2(y1 - y0, x1 - x0)))
def guvenlik(x, y=.35):
    for s in (-1, 1): kb((.05, .3, .5), (x + s * .72, y, 0), '#E9EDEE', .02); kb((.054, .2, .3), (x + s * .72, y, .12), o.c, .01)
def sepet(x, y, n=4, c=None):
    for i in range(n): kb((.3, .22, .05), (x, y, i * .055), c or o.c, .012)
    kb((.26, .18, .05), (x, y, n * .055 - .02), DARK, .01); torus(.1, .008, (x, y, n * .055 + .03), '#22303E', (pi / 2, 0, 0))

# ---------- otomatik yürüme ağı ----------
AD = .2
def _kutular():
    bpy.context.view_layer.update(); A = []
    for q in bpy.context.scene.objects:
        if q.type not in ('MESH', 'FONT') or q.name in o.aski: continue
        mw = np.array(q.matrix_world); c = np.array([(*v, 1) for v in q.bound_box]) @ mw.T; lo, hi = c[:, :3].min(0), c[:, :3].max(0)
        if hi[2] < .07: continue
        A.append((*lo, *hi, q.name in o.yumusak))
    return np.array(A)
def ag():
    B = _kutular(); w, d, k = o.w, o.d, o.k; nx, ny = int(w / AD), int((d + k) / AD); X = (np.arange(nx) + .5) * AD; Yk = -k + (np.arange(ny) + .5) * AD
    gx, gy = np.meshgrid(X, Yk, indexing='ij'); P = np.stack([gx.ravel(), gy.ravel()], 1); blk = np.zeros(len(P), bool); ort = np.zeros(len(P), bool); cl = np.full(len(P), 9.)
    a, e = math.radians(-45), math.radians(35); D = np.array((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    for b in B:
        if b[2] < 1.05:
            dx = np.maximum(np.maximum(b[0] - P[:, 0], P[:, 0] - b[3]), 0); dy = np.maximum(np.maximum(b[1] - P[:, 1], P[:, 1] - b[4]), 0); ds = np.hypot(dx, dy); cl = np.minimum(cl, ds); blk |= ds < .17
        if b[6]: continue
        for off in ((0, 0), (.09, -.09), (-.09, .09)):
            o3 = np.column_stack([P[:, 0] + off[0], P[:, 1] + off[1], np.full(len(P), .05)]); t1 = (b[:3] - o3) / D; t2 = (b[3:6] - o3) / D; tn = np.minimum(t1, t2).max(1); tf = np.maximum(t1, t2).min(1); ort |= (tf > np.maximum(tn, .0)) & (tf - np.maximum(tn, 0) > .03)
    kapida = (P[:, 1] < .15) & (np.abs(P[:, 0] - o.kapi) < o.kapien / 2 - .15); disar = (P[:, 1] < -.12)
    ok = ~blk & ~ort; ok &= (P[:, 0] > .25) & (P[:, 0] < w - .2) & (P[:, 1] < d - .2) & ((P[:, 1] > .3) | kapida | (disar & (np.abs(P[:, 0] - o.kapi) < 1.4)))
    ok |= kapida & (P[:, 1] > -.7); ok = ok.reshape(nx, ny); cl = cl.reshape(nx, ny); o.ok = ok; o.X, o.Y = X, Yk
    kx = int(np.argmin(abs(X - o.kapi))); ky = int(np.argmin(abs(Yk + min(k - .3, .75)))); ok[kx, ky:int((k + .4) / AD)] = True; kapi = (kx, ky)
    # ulaşılabilir alan
    S = {kapi}; st = [kapi]
    while st:
        i, j = st.pop()
        for a_, b_ in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (i + a_, j + b_)
            if 0 <= q[0] < nx and 0 <= q[1] < ny and ok[q] and q not in S: S.add(q); st.append(q)
    L = np.array(sorted(S)); hedef = []; kul = set()
    for x, y, kind, dr in o.istek:
        ds = np.hypot(X[L[:, 0]] - x, Yk[L[:, 1]] - y); sr = np.argsort(ds); q = None
        for s in sr[:60]:
            c = tuple(int(v) for v in L[s])
            if ds[s] < .62 and all(abs(c[0] - u[0]) + abs(c[1] - u[1]) > 2 for u in kul) and Yk[c[1]] > .2: q = c; break
        if q is None: o.uyari.append((kind, round(x, 1), round(y, 1))); continue
        kul.add(q); hedef.append((q, kind, dr))
    komsu = {}  # kullanılan ağ kenarları
    def bagla(p):
        for a_, b_ in zip(p, p[1:]): komsu.setdefault(a_, set()).add(b_); komsu.setdefault(b_, set()).add(a_)
    def yol(bas, son):
        H = [(0, 0, (c, -1)) for c in bas]; Dd = {(c, -1): 0 for c in bas}; Pr = {}; n = 0; heapq.heapify(H)
        while H:
            g, _, s = heapq.heappop(H)
            if g > Dd.get(s, 1e9): continue
            c, yn = s
            if c == son:
                r = [c]
                while s in Pr: s = Pr[s]; r.append(s[0])
                return r[::-1], g
            for i, (a_, b_) in enumerate(((1, 0), (0, 1), (-1, 0), (0, -1))):
                q = (c[0] + a_, c[1] + b_)
                if q not in S: continue
                m = g + (.55 if q in komsu.get(c, ()) else 1.) + (2.5 if yn >= 0 and yn != i else 0) + max(0, .42 - cl[q]) * 3
                if m < Dd.get((q, i), 1e9): Dd[(q, i)] = m; Pr[(q, i)] = s; n += 1; heapq.heappush(H, (m, n, (q, i)))
        return None, 1e9
    komsu[kapi] = set(); hedef.sort(key=lambda h: h[1] != 'kasa')
    for q, _, _ in hedef: p, _ = yol([kapi], q); bagla(p) if p else None
    # döngüler: birbirine yakın ama ağda uzak noktalar
    def uzak(a_, b_):
        d0 = {a_: 0}; f = [a_]
        for c in f:
            if c == b_: return d0[c]
            for q in komsu[c]:
                if q not in d0: d0[q] = d0[c] + 1; f.append(q)
        return 999
    for i, (a_, _, _) in enumerate(hedef):
        for b_, _, _ in hedef[:i]:
            m = abs(a_[0] - b_[0]) + abs(a_[1] - b_[1])
            if m * AD < 4 and uzak(a_, b_) > 1.9 * m + 6: p, g = yol([a_], b_); bagla(p) if p and len(p) < 1.7 * m + 4 else None
    ozel = {kapi} | {h[0] for h in hedef}
    def duz_(c):
        n = list(komsu[c]); return c not in ozel and len(n) == 2 and (n[0][0] == n[1][0] or n[0][1] == n[1][1])
    dg = [c for c in komsu if not duz_(c)]; no = {c: i for i, c in enumerate(dg)}; kn = set()
    for c in dg:
        for q in komsu[c]:
            on, s = c, q
            while duz_(s): on, s = s, next(z for z in komsu[s] if z != on)
            if s != c: kn.add((min(no[c], no[s]), max(no[c], no[s])))
    o.dugum = [(X[c[0]], Yk[c[1]]) for c in dg]; o.kenar = sorted(kn); o.kapid = no[kapi]; o.spot = [(no[q], kind, dr) for q, kind, dr in hedef]

# ---------- işleme ----------
def canli(im):
    """Hafif kontrast + doygunluk; saydamlık korunur"""
    a = im.getchannel('A'); f = np.asarray(im.convert('RGB')).astype(float) / 255; g = f @ (.3, .59, .11); f = g[..., None] + (f - g[..., None]) * 1.16; f = f + .30 * (f - .5) * np.clip(f, 0, 1) * np.clip(1 - f, 0, 1) * 2 + .012; f *= (1.015, 1., .975)
    r = Image.fromarray((np.clip(f, 0, 1) * 255).astype('uint8')); r.putalpha(a); return r
def isle(n=44, hizli=False, yalnizag=False):
    ag(); w, d, h, k = o.w, o.d, o.h, o.k; a, e = math.radians(-45), math.radians(35)
    D = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); sag = Vector((math.cos(a), math.sin(a), 0)); yuk = D.cross(sag) if D.cross(sag).z > 0 else sag.cross(D)
    ust = h + getattr(o, 'tepe', .85); ko = [Vector(p) for p in ((0, d + .2, ust - .3), (w + .2, d + .2, ust), (w + .2, 0, h + .1), (0, -k, -.35), (w + .2, -k, -.35), (0, d, -.3))]
    if o.yol: ko += [Vector((1.0, -k - 2.4, -.3)), Vector((w * .7, -k - 2.4, -.3))]
    U = [p.dot(sag) for p in ko]; V = [p.dot(yuk) for p in ko]; W = max((max(U) - min(U)) * 1.035, (max(V) - min(V)) * 1.04 * .9); cu, cv = (max(U) + min(U)) / 2, (max(V) + min(V)) / 2
    bx, by = (450, 500) if hizli else (900, 1000); cam = stage_world(10, (0, 0, 0), (bx, by), az=-45, el=35, samples=20 if hizli else n, transparent=True, sun=getattr(o, 'gunes', 2.75), amb=getattr(o, 'ortam', .7))
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = W / .9; cam.location = sag * cu + yuk * cv + D * 60; cam.data.clip_end = 400
    r = bpy.context.scene.render; r.threads_mode = 'FIXED'; r.threads = 2; r.use_persistent_data = False; bpy.context.scene.cycles.max_bounces = 5
    def uv(x, y, z=0): p = Vector((x, y, z)); return [round((p.dot(sag) - cu) / W + .5, 4), round(.5 - (p.dot(yuk) - cv) / (W / .9), 4)]
    p = f'{TMP}/{o.ad}.png'; r.filepath = p; bpy.ops.render.render(write_still=True) if not yalnizag else None; im = canli(Image.open(p).convert('RGBA')); S = Image.new('RGBA', im.size, ARKA + (255,)); S.alpha_composite(im); S = S.convert('RGB')
    K = dict(scale=round(1 / W, 5), nodes=[uv(*q) for q in o.dugum], edges=[list(q) for q in o.kenar], door=o.kapid, spots=[dict(n=i, kind=t, dir=dr) for i, t, dr in o.spot], staff=[dict(p=uv(x, y), dir=dr) for x, y, dr in o.staff])
    if o.drives: K['drives'] = [dict(pts=[uv(*q) for q in pts], kind=t) for pts, t in o.drives]
    K['front'] = False; say = {t: sum(s[1] == t for s in o.spot) for t in ('bak', 'kasa', 'otur', 'git')}
    if not hizli:
        q = 84
        while not yalnizag:
            S.save(f'{IC}/{o.ad}.webp', quality=q, method=6); kbayt = os.path.getsize(f'{IC}/{o.ad}.webp') // 1024
            if kbayt <= 125 or q <= 70: break
            q -= 4
        kbayt = os.path.getsize(f'{IC}/{o.ad}.webp') // 1024
        import fcntl
        with open(TMP + '/kilit', 'w') as f: fcntl.flock(f, fcntl.LOCK_EX); J = json.load(open(JS)) if os.path.exists(JS) else {}; J[o.ad] = K; J = {a: J[a] for a in sorted(J)}; t = JS + '.tmp'; open(t, 'w').write(json.dumps(J, separators=(',', ':')).replace('},"', '},\n"')); os.replace(t, JS)
    else: kbayt = 0
    G = S.copy(); dr = ImageDraw.Draw(G); pt = lambda q: (q[0] * S.width, q[1] * S.height); rk = dict(bak='#ff0', kasa='#0f0', otur='#0ff', git='#f0f'); ok = {0: (1, 1), 1: (-1, 1), 2: (-1, -1), 3: (1, -1)}
    for i, j in K['edges']: dr.line([pt(K['nodes'][i]), pt(K['nodes'][j])], fill='#fff', width=2)
    for s in K['spots']: x, y = pt(K['nodes'][s['n']]); dr.ellipse((x - 5, y - 5, x + 5, y + 5), fill=rk[s['kind']]); q = ok[s['dir']]; dr.line((x, y, x + q[0] * 13, y + q[1] * 8), fill='#f00', width=3)
    for s in K['staff']: x, y = pt(s['p']); dr.rectangle((x - 5, y - 5, x + 5, y + 5), fill='#f60'); q = ok[s['dir']]; dr.line((x, y, x + q[0] * 13, y + q[1] * 8), fill='#f00', width=3)
    for s in K.get('drives', []): dr.line([pt(q) for q in s['pts']], fill='#f0f', width=4)
    x, y = pt(K['nodes'][K['door']]); dr.rectangle((x - 6, y - 6, x + 6, y + 6), outline='#fff', width=3); G.save(f'{TMP}/{o.ad}-nokta.png'); S.save(f'{TMP}/{o.ad}-son.png')
    print(o.ad, 'W', round(W, 1), 'nesne', len(bpy.context.scene.objects), kbayt, 'KB', say, 'dugum', len(K['nodes']), 'UYARI ' + str(o.uyari) if o.uyari else '', flush=True)
