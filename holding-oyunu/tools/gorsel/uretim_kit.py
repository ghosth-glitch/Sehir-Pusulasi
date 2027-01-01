"""Üretim odası kiti: kabuk, bantlar, tünel makineler, donanım, işleme + ön katman + JSON + önizleme.
Oda x∈[0,W], y∈[0,D]; arka duvarlar y=D (solda) ve x=W (sağda). Kamera -x,-y'den bakar.
Yön: 0=-y (sağ-aşağı) 1=-x (sol-aşağı) 2=+y (sol-yukarı) 3=+x (sağ-yukarı)."""
import arac
from arac import *
from arac import _kabin
import random
from PIL import Image, ImageDraw
import numpy as np
JS = KOK + '/src/ui/sim/rooms-uretim.json'; ARKA = (0x0F, 0x44, 0x42)
S35, C35, K = math.sin(math.radians(35)), math.cos(math.radians(35)), math.sqrt(.5)

def _bake(key, fn):
    k = ('u',) + key
    if k not in lib._mesh:
        bm = bmesh.new(); fn(bm); me = bpy.data.meshes.new('u'); bm.to_mesh(me); bm.free(); lib._mesh[k] = me
    return lib._mesh[k]
def M(c, r=.55, me=0., em=0.): return c() if callable(c) else c if isinstance(c, bpy.types.Material) else mat(c, r, me, em)
def kb(s, loc, m, b=.015, rot=(0, 0, 0), parent=None, on=False):
    s = tuple(max(.002, round(v, 3)) for v in s); b = min(b, min(s) * .4)
    def f(bm):
        bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, s[2] / 2), verts=bm.verts)
        if b > .003: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=2, affect='EDGES', profile=.5)
    q = link('kb', _bake(('b', s, round(b, 3)), f), M(m), loc, rot, parent=parent)
    if on: o.on.append(q)
    return q
def kc(r, h, loc, m, r2=None, seg=20, rot=(0, 0, 0), parent=None, on=False):
    r2 = r if r2 is None else r2
    def g(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=max(r2, .0005), depth=h); bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
        for p in bm.faces: p.smooth = len(p.verts) == 4
        for e in bm.edges: e.smooth = all(len(p.verts) == 4 for p in e.link_faces)
    q = link('kc', _bake(('c', round(r, 3), round(r2, 3), round(h, 3), seg), g), M(m), loc, rot, parent=parent)
    if on: o.on.append(q)
    return q
def kt(r, loc, m, s=(1, 1, 1), parent=None, sub=2): return ball(r, loc, M(m), s, parent, sub)
def yatay(r, L, loc, m, parent=None, eks='x', seg=16, on=False):
    """loc ortalı yatay silindir"""
    x, y, z = loc; return kc(r, L, (x - L / 2, y, z) if eks == 'x' else (x, y + L / 2, z), m, seg=seg, rot=(0, pi / 2, 0) if eks == 'x' else (pi / 2, 0, 0), parent=parent, on=on)

# ---------- dokular
def _doku(ad, kur):
    k = ('doku', ad)
    if k in lib._m: return lib._m[k]
    m = bpy.data.materials.new(str(ad)); m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); kur(nt, b); lib._m[k] = m; return m
def _koor(nt, eks):
    g = nt.nodes.new('ShaderNodeNewGeometry'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); c = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(g.outputs['Position'], s.inputs[0])
    for i, a in enumerate(eks): nt.links.new(s.outputs[a], c.inputs[i])
    c.inputs[2].default_value = .5; return c.outputs[0]
def _benek(nt, v, col, guc=.1, olcek=2., esnet=(1, 1, 1)):
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = olcek; n.inputs['Detail'].default_value = 5
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = esnet; nt.links.new(v, mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = 1 - guc; r.inputs['To Max'].default_value = 1 + guc * .6; nt.links.new(n.outputs[0], r.inputs['Value'])
    x = nt.nodes.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; nt.links.new(col, x.inputs[0]); nt.links.new(r.outputs[0], x.inputs[1]); return x.outputs[0]
def tugla(a, b, derz, en, boy, ara=.012, rough=.5, eks=('X', 'Y'), kay=.5, benek=.1, esnet=(1, 1, 1)):
    def kur(nt, bs):
        v = _koor(nt, eks); t = nt.nodes.new('ShaderNodeTexBrick'); t.offset = kay; t.squash = 1; nt.links.new(v, t.inputs['Vector'])
        for n, c in (('Color1', a), ('Color2', b), ('Mortar', derz)): t.inputs[n].default_value = srgb(c)
        for n, c in (('Scale', 1), ('Mortar Size', ara), ('Mortar Smooth', .1), ('Brick Width', en), ('Row Height', boy)): t.inputs[n].default_value = c
        nt.links.new(_benek(nt, v, t.outputs[0], benek, 3, esnet), bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = rough
    return lambda: _doku(('tugla', a, b, derz, en, boy, ara, rough, eks, kay, benek), kur)
def epoksi(a, rough=.28): return tugla(a, a, _koyu(a, .82), 2.2, 2.2, .012, rough, kay=0, benek=.07)
def _koyu(h, k): h = h.lstrip('#'); return '#' + ''.join(f'{max(0, min(255, int(int(h[i:i + 2], 16) * k))):02X}' for i in (0, 2, 4))
def _karis(a, b, t): a, b = a.lstrip('#'), b.lstrip('#'); return '#' + ''.join(f'{int(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t):02X}' for i in (0, 2, 4))
ahsap = lambda a='#C9935A', b='#B67F48': tugla(a, b, '#7E552F', 1.5, .22, .007, .45, ('X', 'Y'), .37, .14, (.6, 5, 1))
karo = lambda a, b, derz, boy=.5, r=.2: tugla(a, b, derz, boy, boy, .012, r, kay=0, benek=.05)
def ikaz(p=.28, a='#FFC42E', b='#22292B'):
    """Sarı-siyah çapraz uyarı şeridi"""
    def kur(nt, bs):
        g = nt.nodes.new('ShaderNodeNewGeometry'); d = nt.nodes.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = (1 / p, 1 / p, 1 / p); nt.links.new(g.outputs['Position'], d.inputs[0])
        f = nt.nodes.new('ShaderNodeMath'); f.operation = 'FRACT'; nt.links.new(d.outputs['Value'], f.inputs[0]); c = nt.nodes.new('ShaderNodeMath'); c.operation = 'GREATER_THAN'; c.inputs[1].default_value = .5; nt.links.new(f.outputs[0], c.inputs[0])
        m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; nt.links.new(c.outputs[0], m.inputs[0]); m.inputs[6].default_value = srgb(a); m.inputs[7].default_value = srgb(b); nt.links.new(m.outputs[2], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .5
    return _doku(('ikaz', p, a, b), kur)

# ---------- oda durumu
class Oda: pass
o = Oda()
def yeni(ad, W, D, H):
    reset(); lib.ANIM.clear(); o.__dict__.clear(); o.ad = ad; o.sec, o.t = ad.split('-u')[0], int(ad[-1]); o.c = COL[o.sec]; o.W, o.D, o.H = W, D, H
    o.on = []; o.lines = []; o.workers = []; o.fx = []; o.loop = None; o.load = None; o.k = None; o.R = random.Random(ad)
def yer(x, y, yon=0, z=0):
    """yon 0: ön yüz -y (sol duvara yaslı eşya); 'x': ön yüz -x (sağ duvara yaslı)"""
    return empty((x, y, z), (0, 0, -pi / 2 if yon == 'x' else 0 if yon in (0, 'y') else yon))
def isciler(*l, k=None):
    for i, w in enumerate(l): x, y, d = w[:3]; o.workers.append((x, y, d, w[3] if len(w) > 3 else k[(i + len(o.workers)) % len(k)] if k else (i + len(o.workers)) % 3))
def efekt(kind, x, y, z=0, dir=0): o.fx.append((kind, x, y, z, dir))
def tur(x0, y0, x1, y1): o.loop = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

# ---------- kabuk
def kabuk(zemin, duvar='#EDE7DA', kusak=None, tabela=None, pencere=True, kolon='#6E7D83', kol=2.4, duvar_dok=None, tabx=None, serit=True, pz=None, pren='#9CCFE2', bos=((), ())):
    W, D, H = o.W, o.D, o.H; t = .16; kusak = kusak or o.c
    kb((W + t, D + t, .34), ((W + t) / 2, (D + t) / 2, -.37), '#4C5659', .03); kb((W, D, .03), (W / 2, D / 2, -.03), zemin, 0)
    if serit: kb((W, .13, .05), (W / 2, .065, -.045), ikaz(), 0); kb((.13, D - .131, .05), (.065, D / 2 + .066, -.046), ikaz(), 0)
    m1 = duvar_dok(('X', 'Z')) if duvar_dok else duvar; m2 = duvar_dok(('Y', 'Z')) if duvar_dok else duvar
    kb((W + t, t, H + .33), ((W + t) / 2, D + t / 2, -.33), m1, 0); kb((t, D, H + .33), (W + t / 2, D / 2, -.33), m2, 0)
    kb((W, .02, .95), (W / 2, D - .01, 0), kusak, 0); kb((.02, D, .95), (W - .01, D / 2, 0), kusak, 0)
    kb((W, .03, .07), (W / 2, D - .015, .95), '#F7F4EC', 0); kb((.03, D, .07), (W - .015, D / 2, .95), '#F7F4EC', 0)
    kb((W + t + .1, t + .1, .12), ((W + t) / 2, D + t / 2, H), kolon, .02); kb((t + .1, D + .05, .12), (W + t / 2, D / 2, H), kolon, .02)
    n, k = max(2, round(W / kol)), max(2, round(D / kol)); cm = mat(kolon, .45, .3)
    for i in range(n + 1):
        x = min(max(i * W / n, .08), W - .1); kb((.05, .16, H), (x, D - .08, 0), cm, .008); kb((.17, .05, H), (x, D - .15, 0), cm, .008); kb((.17, .04, H), (x, D - .02, 0), cm, .008); kb((.24, .2, .06), (x, D - .1, 0), cm, .008)
    for i in range(k + 1):
        y = min(max(i * D / k, .1), D - .1); kb((.16, .05, H), (W - .08, y, 0), cm, .008); kb((.05, .17, H), (W - .15, y, 0), cm, .008); kb((.2, .24, .06), (W - .1, y, 0), cm, .008)
    # çelik kiriş
    for z in (H - .1, H - .48): kb((W, .07, .07), (W / 2, D - .2, z), cm, .01); kb((.07, D, .07), (W - .2, D / 2, z), cm, .01)
    L = math.hypot(.5, .32)
    for i in range(int(W / .5)): kb((.035, .035, L), (.0 + i * .5 + (.5 if i % 2 else 0), D - .2, H - .44), cm, 0, (0, (-1 if i % 2 else 1) * math.atan2(.5, .32), 0))
    for i in range(int(D / .5)): kb((.035, .035, L), (W - .2, i * .5 + (.5 if i % 2 else 0), H - .44), cm, 0, ((1 if i % 2 else -1) * math.atan2(.5, .32), 0, 0))
    if pencere:
        z = pz or max(1.35, H - 1.75); h = H - .62 - z; g = mat(pren, .1, 0, .5)
        def pen(q, w):
            kb((w, .04, h), (0, -.02, z), '#F7F4EC', .01, parent=q); c = max(2, round(w / .55)); r = max(1, round(h / .5)); a, b = (w - .06) / c, (h - .06) / r
            for i in range(c):
                for j in range(r): kb((a - .05, .05, b - .05), (-w / 2 + .03 + a * (i + .5), -.022, z + .055 + b * j), g, 0, parent=q)
        for i in range(n): pen(yer((i + .5) * W / n, D), W / n - .55) if i not in bos[0] else None
        for i in range(k): pen(yer(W, (i + .5) * D / k, 'x'), D / k - .55) if i not in bos[1] else None
    # sarkıt lambalar
    lm = mat('#FFF3CF', .4, emit=3.2)
    for i in range(n): x = (i + .5) * W / n; kc(.012, .5, (x, D - .75, H - .5), KOYU, seg=6); kc(.22, .14, (x, D - .75, H - .62), KOYU, r2=.06); kc(.19, .02, (x, D - .75, H - .635), lm); kb((.03, .6, .03), (x, D - .45, H - .03), cm, 0)
    for i in range(k): y = (i + .5) * D / k; kc(.012, .5, (W - .75, y, H - .5), KOYU, seg=6); kc(.22, .14, (W - .75, y, H - .62), KOYU, r2=.06); kc(.19, .02, (W - .75, y, H - .635), lm); kb((.6, .03, .03), (W - .45, y, H - .03), cm, 0)
    if tabela: tabela_(tabela, 0, tabx)
def tabela_(s, yon=0, a=None, z=None, boy=None, renk='#FFD25A', zem='#1F3436'):
    boy = boy or (.42 + .1 * o.t); w = len(s) * boy * .47 + .5; h = boy * 1.5; z = o.H + .1 if z is None else z
    q = yer(o.W / 2 if a is None else a, o.D + .06, 0, z) if yon == 0 else yer(o.W + .06, o.D / 2 if a is None else a, 'x', z)
    kb((w, .14, h), (0, 0, 0), zem, .05, parent=q); kb((w - .1, .02, h - .1), (0, -.072, .05), o.c, .004, parent=q); kb((w - .18, .02, h - .18), (0, -.078, .09), zem, .004, parent=q); text(s, boy, (0, -.1, h / 2 - .01), mat(renk, .5, emit=.75), ext=.02, parent=q); return q
def afis(yon, a, z, s, renk='#FFFFFF', yz='#22343B', boy=.2, w=None):
    """Duvar levhası (tek ya da çok satır)"""
    l = s.split('\n'); w = w or max(map(len, l)) * boy * .48 + .22; h = len(l) * boy * 1.15 + .16; q = yer(a, o.D - .02, 0, z) if yon == 0 else yer(o.W - .02, a, 'x', z)
    kb((w, .04, h), (0, 0, 0), renk, .01, parent=q)
    for i, x in enumerate(l): text(x, boy, (0, -.03, h - .1 - boy * .55 - i * boy * 1.15), mat(yz, .6), ext=.004, parent=q)
def saat(yon, a, z, r=.24): q = yer(a, o.D - .03, 0, z) if yon == 0 else yer(o.W - .03, a, 'x', z); kc(r, .05, (0, 0, 0), KOYU, rot=(pi / 2, 0, 0), seg=28, parent=q); kc(r * .86, .06, (0, 0, 0), '#FFFFFF', rot=(pi / 2, 0, 0), seg=28, parent=q); kb((.025, .02, r * .5), (0, -.065, 0), KOYU, 0, (0, .9, 0), q); kb((.02, .02, r * .7), (0, -.065, 0), '#D0402F', 0, (0, -.5, 0), q)
def ekran(yon, a, z, w=1.5, h=.85, baslik='GÜNLÜK ÜRETİM', renkler=None):
    """Canlı üretim panosu"""
    q = yer(a, o.D - .2, 0, z) if yon == 0 else yer(o.W - .2, a, 'x', z); kb((w, .07, h), (0, 0, 0), '#141C1F', .02, parent=q); kb((w - .09, .02, h - .09), (0, -.035, .045), mat('#123B47', .3, emit=.5), 0, parent=q); text(baslik, h * .15, (0, -.055, h * .84), mat('#E8F7FA', .5, emit=1), ext=.002, parent=q)
    n = 7
    for i in range(n): v = (.18 + .42 * ((i * .37 + .2 * i * i * .13) % 1) + .03 * i) * h; kb((w * .075, .02, min(v, h * .6)), (-w * .36 + i * w * .12, -.045, h * .11), mat((renkler or ['#5FE0A0', '#FFC42E'])[i % 2 if renkler else 1 if i == 4 else 0], .4, emit=.9), 0, parent=q)
def kepenk(yon, a, w=2., h=1.9, acik=0., ic=None, no=None):
    """Yükleme kapısı"""
    q = yer(a, o.D - .02, 0) if yon == 0 else yer(o.W - .02, a, 'x'); kb((w + .24, .1, h + .14), (0, 0, 0), ikaz(), .01, parent=q); kb((w, .12, h), (0, 0, 0), '#141B1D' if not ic else mat(ic, .5, emit=.35), 0, parent=q)
    n = round(h * (1 - acik) / .16)
    for i in range(n): kb((w, .15, .145), (0, 0, h - (i + 1) * .16), mat('#C2CBCE' if i % 2 else '#B2BDC1', .4, .4), .015, parent=q)
    kb((w + .1, .24, .26), (0, -.02, h), '#7E8B90', .04, parent=q)
    if no: kc(.17, .03, (0, -.13, h + .13), SARI, rot=(pi / 2, 0, 0), seg=20, parent=q); text(str(no), .2, (0, -.17, h + .13), mat(KOYU, .5), ext=.004, parent=q)
    for s in (-1, 1): kt(.05, (s * (w / 2 + .06), -.08, h + .02), mat('#5FE08A' if acik else '#FF5A45', .3, emit=2), parent=q)
    return q
def boru(pts, r=.06, m='#B9C4C8', parent=None):
    mm = mat(m, .35, .5) if isinstance(m, str) else m
    for a, b in zip(pts, pts[1:]):
        a, b = Vector(a), Vector(b); d = b - a; link('boru', _bake(('boru', round(r, 3), round(d.length, 3)), lambda bm: (bmesh.ops.create_cone(bm, cap_ends=False, segments=14, radius1=r, radius2=r, depth=d.length), bmesh.ops.translate(bm, vec=(0, 0, d.length / 2), verts=bm.verts))), mm, a, d.to_track_quat('Z', 'Y').to_euler(), parent=parent, smooth=True)
    for p in pts[1:-1]: kt(r * 1.28, p, mm, parent=parent)
def cizgi(x0, y0, x1, y1, w=.07, c=SARI, kesik=False):
    """Zemin çizgisi (eksene paralel)"""
    L = abs(x1 - x0) + abs(y1 - y0); h = abs(x1 - x0) > abs(y1 - y0); n = max(1, int(L / .5)) if kesik else 1
    for i in range(n):
        u = (i + .5) / n; l = L / n * (.55 if kesik else 1); kb((l, w, .005) if h else (w, l, .005), (x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, .0005), mat(c, .5), 0)
def cerceve(x0, y0, x1, y1, w=.07, c=SARI):
    cizgi(x0, y0, x1, y0, w, c); cizgi(x0, y1, x1, y1, w, c); cizgi(x0, y0, x0, y1, w, c); cizgi(x1, y0, x1, y1, w, c)
def yol(x0, y0, x1, y1, c='#7FA7A0'):
    """Forklift/yürüme yolu"""
    kb((x1 - x0, y1 - y0, .004), ((x0 + x1) / 2, (y0 + y1) / 2, 0), mat(c, .4), 0); cizgi(x0, y0, x1, y0) if y1 - y0 < x1 - x0 else cizgi(x0, y0, x0, y1); cizgi(x0, y1, x1, y1) if y1 - y0 < x1 - x0 else cizgi(x1, y0, x1, y1)
def ok(x, y, yon, c='#FFFFFF', s=1):
    e = empty((x, y, .006), (0, 0, {0: -pi / 2, 1: pi, 2: pi / 2, 3: 0}[yon]), scale=s); kb((.4, .09, .002), (-.1, 0, 0), mat(c, .5), 0, parent=e)
    link('ok', _bake(('ok',), lambda bm: bm.faces.new([bm.verts.new(v) for v in ((.1, -.17, .003), (.36, 0, .003), (.1, .17, .003))])), mat(c, .5), parent=e)

# ---------- hatlar
D4 = {0: (0, -1), 1: (-1, 0), 2: (0, 1), 3: (1, 0)}
class Hat:
    """pts: dünya köşeleri (eksene paralel). z: ürün tabanı yüksekliği"""
    def __init__(s, pts, st, z=.36, en=.62, tip='bant', c=None):
        s.pts = [Vector((p[0], p[1])) for p in pts]; s.st = st; s.z = z; s.en = en; s.L = [(b - a).length for a, b in zip(s.pts, s.pts[1:])]; s.T = sum(s.L); o.lines.append(s); c = c or o.c
        kenar = mat('#DDE4E6', .35, .3); renk = mat(c, .4); ust = mat('#2A3437', .75)
        if tip == 'yok': return
        if tip == 'masa': s.masa(); return
        for i, (a, b) in enumerate(zip(s.pts, s.pts[1:])):
            m = (a + b) / 2; L = s.L[i]; h = abs((b - a).x) > .01; q = yer(m.x, m.y, 0 if h else 'x'); ek = en if i < len(s.pts) - 2 else 0; bas = en if i > 0 else 0
            if tip == 'araba':   # zemine gömülü paletli araç konveyörü
                kb((L, en, .02), (0, 0, 0), ikaz(.36), 0, parent=q); kb((L, en - .2, z - .02), (0, 0, 0), '#39474C', .01, parent=q); n = int(L / .34)
                for k in range(n): kb((L / n - .05, en - .3, .025), (-L / 2 + (k + .5) * L / n, 0, z - .022), mat('#7C8B91' if k % 4 else '#A7B3B8', .45, .4), .006, parent=q)
                for sg in (-1, 1): kb((L, .06, .02), (0, sg * .3, z - .006), mat('#1C2325', .6), 0, parent=q)
                continue
            sgn = 1 if (h and b.x > a.x) or (not h and b.y < a.y) else -1; x0, x1 = -L / 2 + (bas / 2 if sgn > 0 else ek / 2), L / 2 - (ek / 2 if sgn > 0 else bas / 2); l = x1 - x0; cx = (x0 + x1) / 2
            for sg in (-1, 1): kb((l, .05, .17), (cx, sg * (en / 2 - .025), z - .15), kenar, .012, parent=q); kb((l, .012, .06), (cx, sg * (en / 2 + .001), z - .11), renk, 0, parent=q)
            kb((l, en - .1, .1), (cx, 0, z - .125), ust, .0, parent=q)
            if tip == 'makara':
                n = int(l / .15); [yatay(.045, en - .1, (x0 + (k + .5) * l / n, 0, z - .045), mat('#C3CCD0', .25, .7), q, 'y', 10) for k in range(n)]
            else:
                kb((l, en - .1, .02), (cx, 0, z - .02), ust, 0, parent=q); n = int(l / .3); [kb((.018, en - .11, .004), (x0 + (k + .5) * l / n, 0, z), mat('#46545A', .8), 0, parent=q) for k in range(n)]
            n = max(2, round(l / 1.1) + 1)
            for k in range(n):
                x = x0 + .14 + k * (l - .28) / (n - 1)
                for sg in (-1, 1): kb((.06, .06, z - .14), (x, sg * (en / 2 - .05), 0), '#7E8B90', .008, parent=q); kb((.12, .1, .02), (x, sg * (en / 2 - .05), 0), '#59666B', .005, parent=q)
                kb((.04, en - .1, .04), (x, 0, .1), '#7E8B90', .005, parent=q)
            for u in ((x0,) if i == 0 else ()) + ((x1,) if i == len(s.pts) - 2 else ()) if sgn > 0 else ((x1,) if i == 0 else ()) + ((x0,) if i == len(s.pts) - 2 else ()): yatay(.075, en - .1, (u, 0, z - .08), mat('#8D999E', .35, .5), q, 'y')
        if tip != 'araba':
            for p in s.pts[1:-1]:
                kb((en, en, .17), (p.x, p.y, z - .15), kenar, .012); kc(en / 2 - .05, .02, (p.x, p.y, z - .02), ust, seg=32); kc(.05, .024, (p.x, p.y, z - .02), kenar); [kb((.06, .06, z - .14), (p.x + a * (en / 2 - .06), p.y + b * (en / 2 - .06), 0), '#7E8B90', .008) for a in (-1, 1) for b in (-1, 1)]
    def masa(s):
        """Dokunmatik iş panosu masası: iş kartları ekranın üstünde kayar (yazılım; bant değil)"""
        for a, b, L in zip(s.pts, s.pts[1:], s.L):
            m = (a + b) / 2; h = abs((b - a).x) > .01; q = yer(m.x, m.y, 0 if h else 'x'); en, z = s.en, s.z; kb((L, en + .1, .07), (0, 0, z - .08), '#F4F1EA', .03, parent=q); kb((L - .1, en, .012), (0, 0, z - .012), mat('#27264F', .25, emit=.35), 0, parent=q)
            n = max(2, round(L / 1.2)); [kb((.02, en - .1, .003), (-L / 2 + L * k / n, 0, z), mat('#6E6AD0', .4, emit=.8), 0, parent=q) for k in range(1, n)]
            for sg in (-1, 1): kb((L - .2, .02, .003), (0, sg * (en / 2 - .04), z), mat('#7CC4F5', .4, emit=1.), 0, parent=q); [kb((.07, .07, z - .08), (x, sg * (en / 2 - .06), 0), '#C9935A', .012, parent=q) for x in [-L / 2 + .16 + k * (L - .32) / max(1, round(L / 2.4)) for k in range(max(1, round(L / 2.4)) + 1)]]
    def at(s, u):
        d = u * s.T
        for a, b, l in zip(s.pts, s.pts[1:], s.L):
            if d <= l + 1e-6: v = (b - a) / l; p = a + v * d; return p.x, p.y, {(0, -1): 0, (-1, 0): 1, (0, 1): 2, (1, 0): 3}[(round(v.x), round(v.y))]
            d -= l
        raise ValueError(u)
    def cer(s, u): x, y, d = s.at(u); return yer(x, y, 0 if d in (1, 3) else 'x')
    def isci(s, u, uzak=False, k=0, mes=None):
        """Bandın yakın (kameraya bakan) ya da uzak yanında çalışan"""
        x, y, d = s.at(u); e = s.en / 2 + ((mes or max(.42, s.z * .82 / .4056 + .02)) if uzak else (mes or .3))
        if d in (0, 2): o.workers.append((x + (e if uzak else -e), y, 1 if uzak else 3, k))
        else: o.workers.append((x, y + (e if uzak else -e), 0 if uzak else 2, k))
    def robot(s, u, mes=1.0):
        x, y, d = s.at(u); e = s.en / 2 + mes
        if d in (0, 2): efekt('robot', x + e, y, 0, 1); cx, cy = x + e, y
        else: efekt('robot', x, y + e, 0, 0); cx, cy = x, y + e
        kc(.62, .008, (cx, cy, 0), ikaz(.2), seg=32); kc(.52, .012, (cx, cy, 0), '#59666B', seg=32)

def tunel(h, u, L=1.1, H=.75, en=None, c=None, etiket=None, tip='makine', baca=False, isik=True):
    """Ürünün içinden geçtiği makine; yakın yan + çatı ön katmana girer. tip: makine|firin|cam|boya"""
    q = h.cer(u); W = (en or h.en) + .16; z = h.z; c = c or '#EEF1F0'; m = M(c, .35); t = .1; Hh = z + H; ic = {'firin': mat('#FF8A2A', .5, emit=1.6), 'boya': mat('#DDF3FA', .4, emit=.7)}.get(tip, mat('#1A2224', .8)); acc = mat(o.c, .4)
    kb((L, t, Hh), (0, W / 2 + t / 2, 0), m, .02, parent=q); kb((L - .1, .02, H), (0, W / 2 - .006, z), ic, 0, parent=q)
    if tip in ('cam', 'boya'):
        a = z + H * .22; kb((L, t, a), (0, -W / 2 - t / 2, 0), m, .02, parent=q, on=True); kb((L, t, .12), (0, -W / 2 - t / 2, Hh - .14), m, .02, parent=q, on=True); n = max(1, round(L / 1.0))
        for i in range(n + 1): kb((.1, t, Hh - .02), (-L / 2 + .05 + i * (L - .1) / n, -W / 2 - t / 2, 0), m, .02, parent=q, on=True)
        kb((L - .1, .02, Hh - a - .12), (0, -W / 2 - t / 2, a), mat('#BFE9F5', .05, alpha=.28), 0, parent=q, on=True)
    else:
        kb((L, t, Hh), (0, -W / 2 - t / 2, 0), m, .02, parent=q, on=True); g = mat('#FF9A3A', .3, emit=1.8) if tip == 'firin' else mat('#1E3A44', .1)
        n = max(1, int(L / .5)); w = (L - .24) / n
        for i in range(n): kb((w - .08, .02, H * .34), (-L / 2 + .12 + w * (i + .5), -W / 2 - t - .004, z + H * .3), g, .004, parent=q, on=True)
        kb((L - .12, .02, z * .62), (0, -W / 2 - t - .004, .06), _kc2(c, .88), .004, parent=q, on=True)
    kb((L + .04, W + 2 * t + .04, .1), (0, 0, Hh), acc, .025, parent=q, on=True); kb((L + .01, .03, .06), (0, -W / 2 - t - .004, z - .06), acc, .004, parent=q, on=True)
    for s in (-1, 1): kb((.05, W - .02, H * .18), (s * (L / 2 - .05), 0, Hh - H * .18), ikaz(.16), 0, parent=q, on=True)
    kb((min(L * .6, .7), W * .55, .16), (0, .02, Hh + .1), '#C3CCD0', .03, parent=q, on=True); kb((min(L * .5, .6), W * .4, .02), (0, .02, Hh + .255), '#59666B', .004, parent=q, on=True)
    if isik: kc(.025, .2, (L / 2 - .1, W / 2, Hh + .1), '#59666B', seg=8, parent=q, on=True); [kc(.045, .07, (L / 2 - .1, W / 2, Hh + .27 + i * .07), mat(a, .3, emit=b), seg=12, parent=q, on=True) for i, (a, b) in enumerate((('#46D27A', 2.2), ('#FFC42E', .5), ('#FF5A45', .5)))]; v = q.matrix_basis @ Vector((L / 2 - .1, W / 2, Hh + .33)); efekt('isik', *v)
    if etiket:
        bw = min(L * .96, len(etiket) * .115 + .24); by = min(.22, (bw - .14) / len(etiket) / .5); kb((bw, .05, by * 1.5), (0, -W / 2 - t * .3, Hh + .09), '#1F3436', .01, parent=q, on=True)
        text(etiket, by, (0, -W / 2 - t * .3 - .035, Hh + .09 + by * .74), mat('#FFFFFF', .5, emit=.5), ext=.004, parent=q); o.on.append(bpy.context.scene.collection.objects[-1])
    if baca:
        b = kc(.13, .5, (-L * .28, .05, Hh + .1), mat('#B9C4C8', .35, .5), parent=q, on=True); kc(.17, .06, (-L * .28, .05, Hh + .58), '#59666B', parent=q, on=True); efekt('duman', *(q.matrix_basis @ Vector((-L * .28, .05, Hh + .66))))
    return q
def durak(h, u, L, etiket):
    """Masanın uzak yanında duran geniş ekran: önünden geçen iş kartı bir sonraki aşamaya geçer"""
    q = h.cer(u); y = h.en / 2 + .16; z = h.z + .22; w = min(L, 1.15); [kb((.05, .05, z + .05), (s * w * .3, y + .03, 0), '#59666B', .008, parent=q) for s in (-1, 1)]; kb((.5, .3, .03), (0, y + .03, 0), '#59666B', .01, parent=q)
    kb((w, .06, .56), (0, y, z), '#20292C', .02, parent=q); kb((w - .07, .02, .49), (0, y - .03, z + .035), mat('#241F4A', .3, emit=.5), 0, parent=q); by = min(.17, (w - .16) / len(etiket) / .5); text(etiket, by, (0, y - .046, z + .42), mat('#FFFFFF', .5, emit=.8), ext=.002, parent=q)
    for j in range(4): e = (w - .3) * (.5 + .16 * ((j * 2 + len(etiket)) % 4)); kb((e, .01, .032), (-(w - .3 - e) / 2, y - .043, z + .08 + j * .064), mat(['#7BE0A8', '#7CC4F5', '#FFD666', '#FF8FA3'][(j + len(etiket)) % 4], .4, emit=1.2), 0, parent=q)
def _kc2(c, k): return _koyu(c, k) if isinstance(c, str) else c
def kemer(h, u, H=1.5, en=None, c=SARI, yuk=None, etiket=None):
    """Hat üstünden geçen vinç kemeri (ön katman)"""
    q = h.cer(u); W = (en or h.en) + .5; m = mat(c, .35)
    kb((.14, .14, H), (0, W / 2, 0), m, .02, parent=q); kb((.14, .14, H), (0, -W / 2, 0), m, .02, parent=q, on=True); kb((.18, W + .3, .16), (0, 0, H), m, .025, parent=q, on=True)
    for s in (-1, 1): kb((.3, .3, .04), (0, s * W / 2, 0), '#59666B', .008, parent=q, on=s < 0); kb((.145, .145, .3), (0, s * W / 2, .1), ikaz(.16), 0, parent=q, on=s < 0)
    kb((.26, .3, .2), (0, 0, H - .2), KOYU, .03, parent=q, on=True); kc(.015, .2, (0, 0, H - .38), KOYU, seg=6, parent=q, on=True)
    if etiket: text(etiket, .13, (-.1, 0, H + .08), mat(KOYU, .5), (pi / 2, 0, -pi / 2), .004, q); o.on.append(bpy.context.scene.collection.objects[-1])
    return q

# ---------- donanım (yerel çerçeve: ön -y)
def pano(x, y, yon=0, h=1.35, w=.62): q = yer(x, y, yon); kb((w, .34, h), (0, 0, 0), '#C9D2D5', .025, parent=q); kb((w - .08, .02, h - .3), (0, -.172, .1), '#DDE4E6', .008, parent=q); kb((.3, .02, .16), (0, -.18, h - .42), mat('#7FE0F2', .2, emit=.9), .004, parent=q); [kc(.025, .02, (-.12 + i * .12, -.185, h - .55), mat(c, .3, emit=1.4), rot=(pi / 2, 0, 0), seg=10, parent=q) for i, c in enumerate(('#46D27A', '#FFC42E', '#FF5A45'))]; kb((.14, .012, .13), (0, -.186, .3), SARI, .002, parent=q)
def raf(x, y, yon=0, w=1.6, kat=3, dolu=None, d=.5, kh=.58, c='#2F6FA8'):
    """Palet rafı; dolu(q, x, z, i) her göze eşya koyar"""
    q = yer(x, y, yon); m = mat(c, .45)
    for a in (-w / 2, w / 2):
        for b in (-d / 2, d / 2): kb((.06, .06, kat * kh + .12), (a, b, 0), m, .008, parent=q)
    n = max(1, round(w / .52))
    for k in range(kat):
        z = .08 + k * kh; [kb((w, .05, .07), (0, b, z), '#F08A24', .008, parent=q) for b in (-d / 2, d / 2)]; kb((w, d - .04, .03), (0, 0, z + .04), '#B9C4C8', 0, parent=q)
        for i in range(n):
            px = -w / 2 + (i + .5) * w / n
            if dolu: dolu(q, px, z + .07, k * n + i)
            elif (i + k * 2) % 5 != 4: kolix(q, px, 0, z + .07, .4, o.R.choice([.26, .32, .38]), .36)
    return q
def kolix(q, x, y, z, w=.4, h=.32, d=.36, bant='#E8D3A4', c=KARTON): kb((w, d, h), (x, y, z), mat(c, .85), .02, parent=q); kb((w * .2, d + .006, h + .006), (x, y, z), mat(bant, .7), 0, parent=q)
def palet(x, y, q=None, w=.95, d=.8):
    q = q or yer(x, y); a = mat('#B98A56', .9); [kb((w, .1, .03), (0, -d / 2 + .05 + i * (d - .1) / 4, .1), a, .005, parent=q) for i in range(5)]; [kb((.09, d, .1), (i * (w / 2 - .05), 0, 0), _koyu('#B98A56', .85), .005, parent=q) for i in (-1, 0, 1)]; return q
def urunler(x, y, sec=None, nx=2, ny=2, kat=2, k=2, ar=.5, ard=None, h=.3, pal=True, z=0, olc=1.):
    """Palet üstünde bitmiş ürün yığını (sprite ile aynı model)"""
    sec = sec or o.sec; ard = ard or ar
    if pal: palet(x, y, w=nx * ar + .1, d=ny * ard + .1); z += .13
    for a in range(nx):
        for b in range(ny):
            for t in range(kat):
                if t == kat - 1 and kat > 1 and (a + b) % 3 == 2: continue
                e = arac.urun(sec, k); e.location = (x + (a - (nx - 1) / 2) * ar, y + (b - (ny - 1) / 2) * ard, z + t * h); e.scale = (olc,) * 3
def varil(x, y, c='#3E7FB0', h=.62, r=.22): kc(r, h, (x, y, 0), mat(c, .4), seg=24); [kc(r + .012, .03, (x, y, z), mat(c, .4), seg=24) for z in (h * .33, h * .66)]; kc(r - .03, .012, (x, y, h), _koyu(c, .75), seg=24); kc(.04, .03, (x + .1, y, h), '#DDE3E6', seg=10)
def tank(x, y, r=.5, h=1.7, c='#DDE4E6', kus=None, ayak=.3, seviye=None, koni=True):
    m = mat(c, .25, .45); z = ayak
    for i in range(4): a = i * pi / 2 + pi / 4; kb((.07, .07, ayak + .15), (x + r * .72 * math.cos(a), y + r * .72 * math.sin(a), 0), '#7E8B90', .01)
    if koni: kc(r * .25, ayak * .6, (x, y, z - ayak * .4), m, r2=r * .98, seg=32); z += ayak * .2
    kc(r, h, (x, y, z), m, seg=36); kc(r, r * .35, (x, y, z + h), m, r2=r * .3, seg=36); kc(r * .3, .08, (x, y, z + h + r * .33), '#59666B')
    kc(r + .012, .1, (x, y, z + h * .62), mat(kus or o.c, .4), seg=36); [kc(r + .008, .02, (x, y, z + h * k), '#9AA6AB', seg=36) for k in (.15, .9)]
    if seviye: kb((.09, .06, h * .5), (x - r * .72, y - r * .72, z + .1), '#FFFFFF', .01, (0, 0, -pi / 4)); kb((.06, .07, h * .32), (x - r * .73, y - r * .73, z + .12), mat(seviye, .3, emit=.8), 0, (0, 0, -pi / 4))
    kb((.12, .03, h), (x - r - .02, y, z), '#8D999E', 0)
def tezgah(x, y, yon=0, w=1.6, d=.6, h=.62, ust='#C9935A', ayak='#59666B', alt=True):
    q = yer(x, y, yon); kb((w, d, .06), (0, 0, h - .06), ust, .012, parent=q); [kb((.06, .06, h - .06), (a * (w / 2 - .06), b * (d / 2 - .06), 0), ayak, .008, parent=q) for a in (-1, 1) for b in (-1, 1)]
    if alt: kb((w - .1, d - .1, .03), (0, 0, .14), ayak, .005, parent=q)
    return q
def takim(yon, a, z=1.05, w=1.5, h=.75):
    """Takım panosu"""
    q = yer(a, o.D - .03, 0, z) if yon == 0 else yer(o.W - .03, a, 'x', z); kb((w, .04, h), (0, 0, 0), '#3E5963', .01, parent=q); st = mat('#D7DDE0', .3, .6)
    for i in range(int(w / .17)):
        x = -w / 2 + .12 + i * .17; c = ['#D0402F', '#FFC42E', '#2F6FD0', '#22292B'][i % 4]
        if i % 3 == 0: kb((.035, .02, .24), (x, -.03, h * .5), st, .005, parent=q); kc(.045, .02, (x, -.02, h * .5 + .26), st, rot=(pi / 2, 0, 0), seg=10, parent=q)
        elif i % 3 == 1: kb((.04, .03, .15), (x, -.03, h * .5 + .12), c, .008, parent=q); kb((.018, .02, .16), (x, -.03, h * .5 - .04), st, 0, parent=q)
        else: kb((.03, .025, .24), (x, -.03, h * .45), '#A8672F', .005, parent=q); kb((.13, .04, .06), (x, -.03, h * .45 + .23), '#58666B', .01, parent=q)
        if i % 2: kb((.1, .03, .1), (x, -.03, .08), c, .01, parent=q)
def lastik(x, y, n=4, r=.24): [torus(r * .72, r * .3, (x, y, r * .3 + i * r * .58), mat('#22282B', .9)) for i in range(n)]
def kumanda(x, y, yon=0): q = yer(x, y, yon); kb((.7, .34, .55), (0, 0, 0), '#DDE4E6', .03, parent=q); kb((.74, .4, .05), (0, -.02, .56), KOYU, .015, (.3, 0, 0), q); kb((.3, .02, .012), (-.12, -.1, .585), mat('#7FE0F2', .2, emit=1), 0, (.3, 0, 0), q); [kc(.03, .03, (.12 + .09 * i, -.08, .585), mat(c, .3, emit=1), seg=10, parent=q) for i, c in enumerate(('#46D27A', '#FF5A45'))]
def sondurucu(yon, a): q = yer(a, o.D - .28, 0, .3) if yon == 0 else yer(o.W - .28, a, 'x', .3); kc(.075, .32, (0, 0, 0), '#D8281E', parent=q); kc(.03, .08, (0, 0, .32), KOYU, seg=10, parent=q); kb((.05, .12, .03), (0, -.04, .39), KOYU, .008, parent=q)
def saksi(x, y, s=1.): kc(.16 * s, .26 * s, (x, y, 0), '#E8E2D4', r2=.21 * s); [kt(.17 * s, (x + a * s, y + b * s, z * s), mat(c, .9), (1, 1, 1.25)) for a, b, z, c in ((0, 0, .55, '#3F8F56'), (.12, -.06, .42, '#52A567'), (-.11, .05, .45, '#4A9A5E'))]
def bariyer(x0, y0, x1, y1, c=SARI):
    h = abs(x1 - x0) > abs(y1 - y0); L = abs(x1 - x0) + abs(y1 - y0); n = max(1, round(L / 1.1))
    for i in range(n + 1): u = i / n; kc(.045, .42, (x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 0), c, seg=12); kc(.05, .05, (x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, .34), KOYU, seg=12)
    for z in (.18, .34): kb((L, .04, .05) if h else (.04, L, .05), ((x0 + x1) / 2, (y0 + y1) / 2, z), c, .01)
def kanal(yon, a, b, z, r=.17, inis=()):
    """Duvar boyunca havalandırma kanalı"""
    m = '#C6CFD2'; f = (lambda t, d=.42, zz=z: (t, o.D - d, zz)) if yon == 0 else (lambda t, d=.42, zz=z: (o.W - d, t, zz)); boru([f(a), f(b)], r, m); n = int(abs(b - a) / .8)
    for i in range(n + 1): p = f(a + (b - a) * i / n); (yatay(r + .02, .04, p, '#8D999E', eks='x' if yon == 0 else 'y', seg=20))
    for t in inis: boru([f(t), f(t, .42, z - .6)], r * .7, m)

# ---------- işleme
def uv(x, y, z=0):
    a = w2c(bpy.context.scene, o.k, Vector((x, y, z))); return [round(a.x, 4), round(1 - a.y, 4)]
def isle_oda(px=(900, 1000), ornek=64, ustpay=.55, on_iz=True):
    W, D, H = o.W, o.D, o.H; gen = (W + D + .32) * K * 1.02
    # dikey ortala: alt köşe (0,0,-.37) ile üst (W,D,H+pay)
    alt = -.4 * C35; ust = (W + D) * K * S35 + (H + ustpay) * C35; or_v = (alt + ust) / 2; or_h = (W - D) * K / 2
    # hedef nokta: ekran sağ=(K,-K,0), ekran yukarı=(K*S35,K*S35,C35)
    T = Vector((K, -K, 0)) * or_h + Vector((K * S35, K * S35, C35)) * or_v
    co = ortho_cam(gen, T, px, ornek, True, amb=.8, sun=3.3); o.k = co; bpy.data.lights['s'].angle = .12; sc = bpy.context.scene
    d = KOK + '/assets/ic'; hed = f'{d}/{o.ad}.webp'; onf = f'{d}/{o.ad}-on.webp'; mask = None
    if os.environ.get('SADECE_JSON'):   # görselleri yeniden işlemeden koordinatları yaz
        if os.path.exists(onf): mask = Image.open(onf).convert('RGBA').split()[3]
    else:
        f = f'{TMP}/{o.ad}.png'; sc.render.filepath = f; bpy.ops.render.render(write_still=True)
        im = Image.open(f).convert('RGBA'); arka = Image.new('RGBA', px, ARKA + (255,)); arka.alpha_composite(im); bg = arka.convert('RGB'); d = KOK + '/assets/ic'
        a = np.array(bg); dis = np.array(im)[..., 3] < 3; a[dis] = ARKA; bg = Image.fromarray(a); hed = f'{d}/{o.ad}.webp'
        for q in (84, 80, 76, 72, 68, 62):
            bg.save(hed, quality=q, method=6)
            if os.path.getsize(hed) < 112 * 1024: break
        mask = None; onf = f'{d}/{o.ad}-on.webp'
        if o.on:
            s = set(o.on)
            for q in bpy.data.objects:
                if q.type in ('MESH', 'FONT') and q not in s: q.is_holdout = True
            c = sc.cycles; c.samples = 20; c.use_denoising = False; c.max_bounces = 0; c.use_adaptive_sampling = False; c.transparent_max_bounces = 8; g = f'{TMP}/{o.ad}-on.png'; sc.render.filepath = g; bpy.ops.render.render(write_still=True)
            mask = Image.open(g).convert('RGBA').split()[3]; mk = np.array(mask); r = np.array(bg.convert('RGBA')); r[..., 3] = mk; r[mk == 0] = 0; Image.fromarray(r).save(onf, quality=80, method=6, alpha_quality=80)
        elif os.path.exists(onf): os.remove(onf)
    if mask is not None:   # makinenin örttüğü işçiyi hat boyunca kaydır
        mk = np.array(mask) > 128; sc_ = px[0] / gen
        def ort(x, y): u, v = uv(x, y); X, Y = int(u * px[0]), int(v * px[1]); a = mk[max(0, int(Y - .85 * sc_)):Y, max(0, int(X - .2 * sc_)):int(X + .2 * sc_)]; return a.mean() if a.size else 0
        for i, (x, y, d_, k_) in enumerate(o.workers):
            ad_ = []
            for s_ in sorted(np.arange(-1.2, 1.21, .06), key=abs):
                a, b = (x, y + s_) if d_ in (1, 3) else (x + s_, y)
                if .4 < a < W - .4 and .4 < b < D - .4 and all(math.hypot(a - p[0], b - p[1]) > .6 for j_, p in enumerate(o.workers) if j_ != i): ad_.append((max(0, ort(a, b) - .05) + abs(s_) * .004, a, b))
            if ad_: _, a, b = min(ad_); o.workers[i] = (a, b, d_, k_)
    z = lambda h: [uv(p.x, p.y, h.z) for p in h.pts]
    j = dict(scale=round(1 / gen, 5), lines=[dict(pts=z(h), stations=[round(x, 3) for x in h.st]) for h in o.lines], workers=[dict(p=uv(x, y), dir=d_, k=k) for x, y, d_, k in o.workers], fx=[dict(p=uv(x, y, zz), kind=k, dir=dd) for k, x, y, zz, dd in o.fx])
    if o.loop: j['loop'] = [uv(*p) for p in o.loop]
    if o.load: j['load'] = uv(*o.load)
    j['front'] = bool(o.on); yaz(JS, o.ad, j); print(o.ad, os.path.getsize(hed) // 1024, 'KB', 'on', os.path.getsize(onf) // 1024 if o.on else 0, 'hat', len(o.lines), 'işçi', len(o.workers), 'robot', sum(x[0] == 'robot' for x in o.fx), flush=True)
    if on_iz: onizle(o.ad)
    # işçi önünde durduğu tünelin altında kalıyor mu?
    if mask is not None:
        mk = np.array(mask)
        for x, y, d_, k in o.workers:
            u, v = uv(x, y); X, Y = int(u * px[0]), int(v * px[1]); s = px[0] / gen; kes = mk[max(0, int(Y - .8 * s)):Y, max(0, int(X - .15 * s)):int(X + .15 * s)]
            if kes.size and (kes > 128).mean() > .1: print('  örtülü işçi', o.ad, round(x, 2), round(y, 2), round(float((kes > 128).mean()), 2))

def onizle(ad, buyut=1.3, isaret=False):
    """Çalışma anını taklit eden bileşik önizleme"""
    j = json.load(open(JS))[ad]; sp = json.load(open(KOK + '/src/ui/sim/sprites-arac.json')); sec, t = ad.split('-u'); d = KOK + '/assets/ic'; bg = Image.open(f'{d}/{ad}.webp').convert('RGBA'); W, H = bg.size; bg = bg.resize((int(W * buyut), int(H * buyut)), Image.LANCZOS); W, H = bg.size; L = []
    def ekle(s, k, p, ayna=False):
        if s not in sp: return
        q = sp[s]; r = Image.open(f'{d}/sprite/{s}.webp').convert('RGBA').crop((k * q['w'], 0, (k + 1) * q['w'], q['h'])); f = j['scale'] * W / q['upp']; r = r.resize((max(1, int(q['w'] * f)), max(1, int(q['h'] * f))), Image.LANCZOS); ax = q['ax']
        if ayna: r = r.transpose(Image.FLIP_LEFT_RIGHT); ax = 1 - ax
        L.append((p[1], r, int(p[0] * W - ax * r.width), int(p[1] * H - q['ay'] * r.height)))
    for h, l in enumerate(j['lines']):
        P = l['pts']; S = [math.hypot((b[0] - a[0]) * W, (b[1] - a[1]) * H) for a, b in zip(P, P[1:])]; T = sum(S); ar = (2.6 if sec == 'otomotiv' else .95) * j['scale'] * W * (K ** 2 + (K * S35) ** 2) ** .5; n = max(1, int(T / ar))
        for i in range(n):
            u = (i + .35) / n; x = u * T; k = 0 if u < l['stations'][0] else 2 if u > l['stations'][-1] else 1
            for a, b, s in zip(P, P[1:], S):
                if x <= s: r = x / s; ekle('urun-' + sec, k, (a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r)); break
                x -= s
    for i, w in enumerate(j['workers']): ekle(f"isci-{w['k']}-{'a' if w['dir'] in (0, 1) else 'y'}", i % 8, w['p'], w['dir'] in (1, 2))
    for i, f in enumerate(j['fx']):
        if f['kind'] == 'robot': ekle('robot', i * 5 % 12, f['p'], f['dir'] == 1)
    if j.get('loop'): a, b = j['loop'][:2]; ekle('forklift-y' if b[1] < a[1] else 'forklift-a', 0, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))
    for _, r, x, y in sorted(L, key=lambda q: q[0]): bg.alpha_composite(r, (max(0, x), max(0, y))) if x >= 0 and y >= 0 else None
    if j['front']: bg.alpha_composite(Image.open(f'{d}/{ad}-on.webp').convert('RGBA').resize((W, H), Image.LANCZOS))
    if isaret:
        g = ImageDraw.Draw(bg)
        for l in j['lines']: g.line([(p[0] * W, p[1] * H) for p in l['pts']], fill='#00FFFF', width=2)
        for f in j['fx']: x, y = f['p'][0] * W, f['p'][1] * H; g.ellipse((x - 5, y - 5, x + 5, y + 5), fill={'robot': '#FF00FF', 'duman': '#FFFFFF', 'kivilcim': '#FFFF00', 'isik': '#00FF00'}[f['kind']])
        if j.get('loop'): g.polygon([(p[0] * W, p[1] * H) for p in j['loop']], outline='#FF0000')
        if j.get('load'): x, y = j['load'][0] * W, j['load'][1] * H; g.rectangle((x - 6, y - 6, x + 6, y + 6), outline='#FF0000', width=3)
    bg.convert('RGB').save(f'{TMP}/on-{ad}.png')
