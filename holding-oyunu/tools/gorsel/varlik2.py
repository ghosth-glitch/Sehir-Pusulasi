"""İkinci kuşak yatırım simgeleri: python varlik2.py <çıktı> hepsi|ad ad"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from olay import *
W = '#FFFFFF'; K = '#0F5A55'; R = '#D0402F'; Y = '#FFC42E'; N = '#1D2A33'; TL = '#2A9D8F'; BL = '#3568DC'
def damla(r, h, loc, m, p=None): cyl(r, h, loc, m, r2=.01, parent=p, bevel=0); ball(r, loc, m, (1, 1, .8), p)
def dogalgaz(): cyl(.5, .3, (0, 0, 0), mat('#3B5F5C', .35, .5)); torus(.36, .05, (0, 0, .32), mat('#C8D0D3', .3, .7)); [damla(.13, .75 if i % 2 else .55, (.34 * math.cos(i * TAU / 8), .34 * math.sin(i * TAU / 8), .42), mat('#4FA8FF', .3, emit=.8)) for i in range(8)]; damla(.22, .95, (0, 0, .45), mat('#8FD0FF', .3, emit=.9))
def kahve():
    cyl(.4, .75, (-.1, 0, .12), mat(W, .3), r2=.55); cyl(.75, .1, (-.1, 0, 0), mat(W, .3)); cyl(.49, .03, (-.1, 0, .85), mat('#4A2A17', .3), bevel=0); torus(.24, .065, (.5, 0, .5), mat(W, .3), (pi / 2, 0, 0))
    for i, (x, y) in enumerate(((.75, -.45), (.5, -.72), (.95, -.05))): ball(.15, (x, y, .1), mat('#6B3F22', .4), (1.3, .9, .7)); box((.3, .02, .02), (x, y, .195), mat('#2E190D', .6), 0)
def pamuk():
    cyl(.045, .9, (0, 0, 0), mat('#7A5230', .8)); [ball(.3, (.25 * math.cos(i * TAU / 5), .25 * math.sin(i * TAU / 5), 1.05), mat(W, .95)) for i in range(5)]; ball(.32, (0, 0, 1.28), mat(W, .95))
    for i in range(5): a = i * TAU / 5 + .5; ball(.2, (.4 * math.cos(a), .4 * math.sin(a), .8), mat('#6E9B3C', .8), (1.2, .9, .35))
def para_yuzu(s, renk): coin((0, 0, .85), .8, (pi / 2, 0, 0), h=.18); text(s, 1.05, (0, -.2, .85), mat(renk, .3, .3), ext=.05)
def eur(): para_yuzu('€', '#FFF1C2')
def eth():
    a = mat('#8EA2F5', .25, .2); b = mat('#5468D8', .25, .2)
    cyl(.55, .85, (0, 0, .75), a, r2=.01, seg=4, bevel=0); o = cyl(.01, .42, (0, 0, .33), b, r2=.55, seg=4, bevel=0); cyl(.55, .32, (0, 0, .0), b, r2=.01, seg=4, bevel=0) if 0 else None; cyl(.7, .12, (0, 0, 0), mat(N, .4, .4))
def tahvil():
    for i in range(3): box((1.5, 1.0, .03), (0, 0, .05 + i * .05), mat('#F7F0DC', .8), .01, (0, 0, .12 * i))
    o = empty((0, .1, .3), (.5, 0, 0)); box((1.5, .06, 1.1), (0, 0, 0), mat('#FBF5E2', .8), .03, parent=o); box((1.34, .03, .94), (0, -.03, .08), mat(K, .6), .01, parent=o); box((1.24, .03, .84), (0, -.045, .13), mat('#FBF5E2', .8), .01, parent=o); [box((.8, .03, .06), (-.1, -.065, .75 - j * .16), mat('#8A9A94', .8), .003, parent=o) for j in range(3)]; cyl(.17, .06, (.38, -.05, .35), mat(R, .4), rot=(pi / 2, 0, 0), parent=o)
def dunya():
    ball(.72, (0, 0, .95), mat('#3E8FD6', .3), sub=4); rnd = [(-.4, -.55, 1.2, .3), (.3, -.6, 1.05, .26), (.1, -.62, .65, .22), (-.6, -.3, .75, .2), (.55, -.35, 1.35, .22), (-.1, -.35, 1.5, .24)]
    for x, y, z, r in rnd: ball(r, (x * .88, y * .88, .95 + (z - .95) * .88), mat('#5DBB63', .6), (1, 1, .9))
    torus(.86, .035, (0, 0, .95), G(), (0, .4, 0)); cyl(.42, .12, (0, 0, 0), mat(N, .4))
def ruzgar():
    cyl(.09, 1.25, (0, .1, 0), mat(W, .4), r2=.055); box((.2, .4, .18), (0, 0, 1.18), mat(W, .4), .05); ball(.1, (0, -.24, 1.27), mat(R, .4))
    for i in range(3): e = empty((0, -.24, 1.27), (0, i * TAU / 3 + .3, 0)); prism(((-.09, .05), (.17, .2), (.06, .8), (-.05, .8)), .06, (0, 0, 0), mat('#B9CBD3', .35), .01, parent=e)
    ball(.75, (0, .1, -.05), mat('#7FBF6A', .9), (1.1, .9, .3))
def denizci():
    prism(((-.95, .45), (.95, .45), (.72, 0), (-.8, 0)), .62, (0, 0, .1), mat(R, .45), .04); box((1.6, .56, .08), (0, 0, .52), mat('#E9EDEE', .5), .02)
    for i in range(4):
        for j in range(2 if i in (0, 3) else 3): box((.32, .46, .2), (-.42 + i * .35, 0, .6 + j * .21), mat([BL, Y, TL, '#E57A3C'][(i + j * 2) % 4], .5), .015)
    box((.24, .46, .75), (-.76, 0, .56), mat(W, .4), .03); box((.26, .48, .1), (-.76, 0, 1.12), mat(N, .2), .01); box((2.3, 1.3, .1), (0, 0, 0), mat('#4BA9DB', .2), .05)
def sigorta():
    u = [R, W]
    e = empty((0, 0, .75), (.12, .12, 0)); [prism(((0, .55), (.86 * math.sin(.39), .0), (-.86 * math.sin(.39), .0)), .03, (0, 0, 0), mat(u[i % 2], .5), .005, parent=empty((0, 0, 0), (0, 0, i * TAU / 8), e)) for i in range(0)]
    for i in range(8): s = empty((0, 0, 0), (0, 0, i * TAU / 8), e); o = prism(((0, 0), (.36, .86), (-.36, .86)), .04, (0, 0, .62), mat(u[i % 2], .5), .01, (-pi / 2 - .45, 0, 0), s)
    cyl(.03, 1.35, (0, 0, -.72), mat('#6B4226', .4), parent=e); torus(.12, .03, (.12, 0, -.72), mat('#6B4226', .4), (pi / 2, 0, 0), e); ball(.06, (0, 0, .68), G(), parent=e)
def cip():
    box((1.3, 1.3, .16), (0, 0, .05), mat('#24324A', .4, .3), .04); [box((.4, .4, .1), (x, y, .2), mat(c, .3, emit=.25), .03) for x, y, c in ((-.3, -.3, BL), (.3, .3, BL), (-.3, .3, Y), (.3, -.3, TL))]; text('M', .7, (-.0, -.1, .34), mat(W, .3), rot=(0, 0, 0)) if 0 else None
    for i in range(6): [box((.09, .22, .06), (-.5 + i * .2, s * .72, .08), mat('#D7DDE0', .3, .7), .01) for s in (-1, 1)]; [box((.22, .09, .06), (s * .72, -.5 + i * .2, .08), mat('#D7DDE0', .3, .7), .01) for s in (-1, 1)]
def oyun():
    e = empty((0, 0, .72), (.18, 0, -.12)); g = mat(R, .35)
    box((1.25, .3, .62), (0, 0, -.2), g, .13, parent=e); [ball(.36, (s * .62, 0, -.14), g, (.85, .5, 1.25), e) for s in (-1, 1)]
    [box(q, (-.42, -.2, z), mat(W, .4), .02, parent=e) for q, z in (((.36, .08, .12), .06), ((.12, .08, .36), -.06))]; [ball(.08, (.42 + .16 * math.cos(i * pi / 2), -.19, .12 + .16 * math.sin(i * pi / 2)), mat([Y, TL, BL, W][i], .3), (1, .6, 1), e) for i in range(4)]
    ball(.26, (.5, .45, 1.55), mat('#FF5A4D', .15), (1, 1, 1.15)); cyl(.01, .5, (.5, .45, .8), mat(N, .6), seg=6)
def telekom():
    [cyl(.035, 1.55, (.4 * math.cos(a), .4 * math.sin(a), 0), mat(R, .4), rot=(.24 * math.sin(a), -.24 * math.cos(a), 0)) for a in (pi / 4, 3 * pi / 4, 5 * pi / 4, 7 * pi / 4)]; [box((.62 - i * .16, .62 - i * .16, .04), (0, 0, .35 + i * .42), mat(W, .4), .01) for i in range(3)]; ball(.1, (0, 0, 1.58), mat(Y, .3, emit=.8))
    for i in range(3):
        for s in (-1, 1):
            for j in range(7): a = (j - 3) * .2; ball(.035, (s * (.28 + i * .2) * math.cos(a), 0, 1.5 + (.28 + i * .2) * math.sin(a)), mat('#4FC3F7', .3, emit=.6), sub=2)
def medya():
    box((1.45, .14, .9), (0, 0, .15), mat(N, .4), .05); e = empty((-.7, 0, 1.1), (0, -.28, 0)); box((1.45, .14, .22), (.7, 0, 0), mat(N, .4), .03, parent=e); [box((.17, .15, .23), (.18 + i * .34, 0, 0), mat(W, .4), .01, (0, .35, 0), e) for i in range(4)]; prism(((-.14, -.18), (.2, 0), (-.14, .18)), .06, (0, -.1, .6), mat(Y, .3), .01)
def cimento():
    for i in range(3): box((.95, .62, .3), ((-.05, .1, 0)[i], 0, i * .31), mat('#CFC7B6', .9), .1, (0, 0, (.1, -.12, .05)[i])); 
    box((.5, .02, .16), (0, -.32, .7), mat(R, .5), .005); [box((.34, .2, .17), (-.7 + i * .38, -.62, .0), mat('#C8613F', .8), .02) for i in range(4)]; box((.34, .2, .17), (-.5, -.62, .18), mat('#C8613F', .8), .02)
def celik():
    for x, z in ((-.42, .42), (.42, .42), (0, 1.08)): cyl(.4, .7, (x, .35, z), mat('#B9C6CE', .22, .8), rot=(pi / 2, 0, 0), seg=40); cyl(.17, .72, (x, .36, z), mat(N, .6), rot=(pi / 2, 0, 0)); [torus(r, .008, (x, -.355, z), mat('#7F8E97', .3, .6), (pi / 2, 0, 0)) for r in (.23, .29, .35)]
def maden():
    ball(.6, (0, .1, .3), mat('#6F6A66', .95), (1.25, .9, .8), sub=2); [ball(r, p, G(), sub=1) for r, p in ((.17, (-.3, -.42, .4)), (.14, (.25, -.42, .25)), (.12, (.05, -.36, .62)), (.1, (.5, -.25, .5)))]; e = empty((.15, -.1, .85), (0, .7, .3)); cyl(.05, 1.2, (0, 0, -.6), mat('#9B6A3C', .6), parent=e); prism(((-.55, -.12), (-.2, .1), (.2, .1), (.55, -.12), (.2, -.03), (-.2, -.03)), .1, (0, 0, .55), mat('#C2CDD3', .25, .8), .015, parent=e)
def oto(): c = car(R, k=0); c.scale = (2.0,) * 3; c.rotation_euler[2] = -.25
def savunma():
    prism(((0, 0), (.62, .55), (.62, 1.3), (0, 1.5), (-.62, 1.3), (-.62, .55)), .18, (0, 0, 0), mat('#4B5F3A', .4), .05); prism(((0, .14), (.5, .62), (.5, 1.2), (0, 1.36), (-.5, 1.2), (-.5, .62)), .06, (0, -.11, 0), mat('#6B8552', .4), .02); star((0, -.2, .78), .3)
def ilac():
    e = empty((0, 0, .75), (0, .75, 0)); cyl(.3, .5, (0, 0, 0), mat(R, .25), parent=e); ball(.3, (0, 0, .5), mat(R, .25), parent=e); cyl(.3, .5, (0, 0, -.5), mat(W, .25), parent=e); ball(.3, (0, 0, -.5), mat(W, .25), parent=e); [cyl(.16, .1, p, mat(c, .4)) for p, c in (((-.6, -.5, 0), '#8FD3C8'), ((-.25, -.68, 0), W), ((.55, .3, 0), '#F7D070'))]
def market():
    g = mat('#C8D0D3', .3, .7); prism(((-.55, 0), (.45, 0), (.68, .6), (-.68, .6)), .8, (0, 0, .5), mat(R, .45), .04); box((1.2, .68, .04), (0, 0, 1.07), mat('#7A1F15', .6), 0); [cyl(.09, .07, (x, y, .09), mat(N, .5), rot=(pi / 2, 0, 0)) for x in (-.4, .35) for y in (-.28, .35)]; [cyl(.025, .42, (x, 0, .1), g, seg=8) for x in (-.4, .35)]; cyl(.03, .8, (.88, .4, 1.25), g, rot=(pi / 2, 0, 0)); [box((.3, .03, .03), (.76, y, 1.17), g, 0, (0, -.6, 0)) for y in (-.36, .36)]
    [ball(.18, (x, y, 1.15), mat(c, .4)) for x, y, c in ((-.35, -.1, '#6EBB4B'), (0, -.15, Y), (-.1, .2, '#E57A3C'))]; box((.22, .16, .45), (.32, .05, 1.05), mat('#EFE3C4', .7), .02)
def besin():
    cyl(.62, .14, (.05, .1, 0), mat(W, .3), r2=.72); [cyl(.3, .1, (x, y, z), mat('#C98A4A', .8)) or [ball(.035, (x + .15 * math.cos(k * 1.3), y + .15 * math.sin(k * 1.3), z + .11), mat('#4A2A17', .5), sub=1) for k in range(5)] for x, y, z in ((-.22, 0, .15), (.3, .12, .15), (.02, -.05, .27), (.05, .02, .39))]
    e = empty((.55, .45, .15), (0, .15, 0)); box((.5, .2, 1.05), (0, 0, 0), mat(R, .4), .05, parent=e); cyl(.16, .02, (0, -.11, .6), mat(Y, .4), rot=(pi / 2, 0, 0), parent=e)
def dokuma():
    for i, c in enumerate(('#D65C94', TL, Y)): x = -.55 + i * .55; cyl(.2, 1.1, (x, .1, .1), mat(c, .85)); cyl(.26, .08, (x, .1, .03), mat('#9B6A3C', .6)); cyl(.26, .08, (x, .1, 1.18), mat('#9B6A3C', .6)); [torus(.2, .013, (x, .1, .2 + j * .115), mat(c, .7)) for j in range(9)]
    e = empty((0, -.45, .12), (0, 1.35, .2)); cyl(.025, 1.3, (0, 0, -.65), mat('#D7DDE0', .25, .8), r2=.012, parent=e)
def otel():
    ball(.9, (0, 0, -.1), mat('#F2DDA4', .95), (1.1, .8, .28)); cyl(.03, 1.25, (-.1, .1, .1), mat(W, .4)); [prism(((0, 0), (.33, .8), (-.33, .8)), .03, (0, 0, .33), mat([R, W][i % 2], .6), .005, (-pi / 2 - .4, 0, 0), empty((-.1, .1, 1.05), (0, 0, i * TAU / 8))) for i in range(8)]; e = empty((.45, -.35, .15), (0, 0, .5)); box((.85, .3, .06), (0, 0, .05), mat(BL, .5), .02, parent=e); box((.4, .3, .06), (.48, 0, .05), mat(BL, .5), .02, (0, -.8, 0), e); ball(.15, (-.7, -.4, .22), mat(R, .4))
def _para(renk, ic):
    cyl(.8, .2, (0, .1, .85), mat(renk, .3, .3), rot=(pi / 2, 0, 0), seg=48, bevel=.03); cyl(.64, .06, (0, -.08, .85), mat(ic, .4), rot=(pi / 2, 0, 0), seg=48)
def sol():
    _para('#14F1B2', '#1B1B2F'); [prism(((-.34, -.07), (.24, -.07), (.34, .07), (-.24, .07)) if i != 1 else ((-.24, -.07), (.34, -.07), (.24, .07), (-.34, .07)), .06, (0, -.17, .62 + i * .23), mat(c, .3, emit=.3), .01) for i, c in enumerate(('#B06CFF', '#6FA8FF', '#14F1B2'))]
def pati():
    _para('#F2A93B', '#FFE3B0'); ball(.24, (0, -.16, .74), mat('#6B3F22', .5), (1.15, .35, .9)); [ball(.105, (x, -.17, z), mat('#6B3F22', .5), (1, .4, 1.2)) for x, z in ((-.33, .95), (-.12, 1.15), (.12, 1.15), (.33, .95))]
def simit():
    _para('#D9822B', '#FFF1D6'); torus(.33, .13, (0, -.2, .85), mat('#B5651D', .6), (pi / 2, 0, 0)); [ball(.026, (.33 * math.cos(i * TAU / 16) * (1 + .12 * (i % 2)), -.33, .85 + .33 * math.sin(i * TAU / 16) * (1 + .12 * (i % 2))), mat('#FFF3D0', .5), (1, .5, 1.6), sub=1) for i in range(16)]
def roket():
    cyl(.55, .1, (0, 0, 0), mat('#C9D2DA', .9), r2=.5); e = empty((0, 0, .3), (0, .3, 0)); cyl(.24, .75, (0, 0, .15), mat(W, .3), r2=.22, parent=e); cyl(.22, .4, (0, 0, .9), mat(R, .35), r2=.01, parent=e, bevel=0); ball(.11, (0, -.21, .62), mat('#4FC3F7', .2, emit=.3), (1, .5, 1), e); [prism(((0, 0), (.24, -.14), (.05, .4)), .06, (s * .2, 0, .15), mat(R, .4), .01, (0, 0, 0 if s > 0 else pi), e) for s in (-1, 1)]; cyl(.17, .35, (0, 0, -.18), mat('#FF9A2E', .5, emit=1), r2=.17, parent=e); ball(.2, (0, 0, -.22), mat('#FFE27A', .5, emit=1), (.8, .8, 1), e)
def dedem():
    ball(.55, (0, 0, .75), mat('#EDBB94', .55), (1, .92, 1.05)); [ball(.2, (s * .5, .05, .85), mat('#E3E6E8', .8), (.7, 1, 1.2)) for s in (-1, 1)]; [torus(.17, .03, (s * .2, -.5, .85), mat(N, .3), (pi / 2, 0, 0)) or ball(.05, (s * .2, -.5, .84), mat(N, .2)) for s in (-1, 1)]; box((.1, .04, .04), (0, -.54, .84), mat(N, .3), .01); ball(.09, (0, -.55, .7), mat('#E2A67E', .5)); [ball(.15, (s * .13, -.5, .55), mat('#E3E6E8', .8), (1.3, .6, .6)) for s in (-1, 1)]; cyl(.52, .13, (0, 0, 1.13), mat('#6B7F4A', .8), r2=.46); cyl(.62, .05, (0, -.12, 1.11), mat('#5B6E3D', .8))
def uzayli():
    ball(.55, (0, 0, .95), mat('#7ED957', .4), (1.05, .85, 1.1)); cyl(.2, .5, (0, 0, .1), mat('#5BB53A', .5), r2=.14); cyl(.42, .12, (0, 0, 0), mat('#5468D8', .4)); [ball(.19, (s * .23, -.41, .95), mat('#14141F', .12), (.75, .4, 1.2)) or ball(.045, (s * .23 + .04, -.5, 1.05), mat(W, .2, emit=1), sub=2) for s in (-1, 1)]; [cyl(.02, .35, (s * .2, 0, 1.45), mat('#5BB53A', .5), rot=(0, s * .3, 0)) or ball(.08, (s * .31, 0, 1.8), mat(Y, .3, emit=.6)) for s in (-1, 1)]
# Araçlar ve internet siteleri
def _arac(o, boy=2.5, rz=pi + .35):
    """Aracı kadraja sığdırır: önü kameraya dönük, tekerleri yerde"""
    from mathutils import Vector
    o.rotation_euler = (0, 0, rz); bpy.context.view_layer.update()
    def kutu():
        n = [m.matrix_world @ Vector(c) for m in o.children_recursive if m.type == 'MESH' for c in m.bound_box]
        return [min(v[i] for v in n) for i in range(3)], [max(v[i] for v in n) for i in range(3)]
    lo, hi = kutu(); k = boy / max(hi[i] - lo[i] for i in range(3)); o.scale = [s * k for s in o.scale]; bpy.context.view_layer.update()
    lo, hi = kutu(); o.location.x -= (lo[0] + hi[0]) / 2; o.location.y -= (lo[1] + hi[1]) / 2; o.location.z -= lo[2] - max(0, (1.1 - hi[2] + lo[2]) / 2)
def _a(): import arac; return arac
def arac_panelvan(): _arac(truck(R, '#9DB8D9', k=0, stripe=W), 1.75)
def arac_kamyonet(): _arac(truck(TL, W, k=0, stripe=Y), 2.0)
def arac_kamyon(): _arac(_a().kamyon('#E8A317', W), 2.2)
def arac_agir(): _arac(_a().kamyon('#3568DC', '#DCE6FA'), 2.35)
def arac_tir(): _arac(_a().tir('#1D2A33', '#F4F6F6'), 2.6)
def arac_mega(): _arac(_a().tir('#D0402F', '#F4F6F6', serit='#D0402F'), 2.7)
def arac_pervane(): _arac(_a().ucak('#2A9D8F'), 2.2)
def arac_orta(): _arac(_a().ucak('#E8A317'), 2.5)
def arac_jumbo(): _arac(_a().ucak('#3568DC'), 2.8)
def arac_yeni(): _arac(_a().ucak('#D0402F'), 2.7)
def _ekran(renk):
    box((1.5, .1, 1.05), (0, 0, .55), mat('#26333C', .35), .06); box((1.36, .03, .9), (0, -.06, .62), mat(renk, .4, emit=.25), .03); box((1.36, .035, .13), (0, -.065, 1.4), mat(W, .4), .02); [ball(.035, (-.58 + i * .11, -.09, 1.465), mat(c, .4), sub=2) for i, c in enumerate((R, Y, '#3DBB6C'))]; cyl(.09, .5, (0, .05, .05), mat('#C8D0D3', .3, .6)); cyl(.42, .06, (0, .05, 0), mat('#C8D0D3', .3, .6))
def site_forum(): _ekran('#C98A4A'); [box((.7, .06, .24), (x, -.1, z), mat(c, .5), .08) for x, z, c in ((-.2, 1.08, W), (.2, .72, '#FFE3B0'))]
def site_haber(): _ekran('#D0402F'); box((.5, .04, .5), (-.35, -.09, .75), mat(W, .5), .02); [box((.52, .04, .07), (.33, -.09, .78 + i * .15), mat(W, .5), .02) for i in range(4)]
def site_pazar(): _ekran('#2A9D8F'); box((.62, .32, .55), (0, -.25, .66), mat(Y, .5), .05); torus(.17, .035, (0, -.25, 1.22), mat('#7A5230', .6), (pi / 2, 0, 0))
def site_oyun(): _ekran('#8E5BD0'); box((.75, .16, .34), (0, -.18, .86), mat('#26333C', .4), .12); [ball(.055, (x, -.28, z), mat(c, .3), sub=2) for x, z, c in ((.24, 1.1, R), (.33, 1.01, Y), (.15, 1.01, '#3DBB6C'), (.24, .92, '#4FA8FF'))]; box((.2, .05, .06), (-.22, -.27, .98), mat(W, .4), .01); box((.06, .05, .2), (-.22, -.27, .91), mat(W, .4), .01)
def site_video(): _ekran('#E4572E'); cyl(.32, .08, (0, -.06, 1.05), mat(W, .4), rot=(pi / 2, 0, 0)); prism(((-.1, -.16), (.18, 0), (-.1, .16)), .06, (0, -.17, 1.05), mat('#E4572E', .4), .01)
def site_sosyal():
    _ekran('#3568DC'); [ball(.12, (x, -.2, z + .16), mat(W, .4)) or ball(.21, (x, -.2, z - .1), mat(W, .4), (1, .6, .6)) for x, z in ((0, 1.0), (-.4, .88), (.4, .88))]
Y2 = [f for f in 'dogalgaz kahve pamuk eur eth tahvil dunya ruzgar denizci sigorta cip oyun telekom medya cimento celik maden oto savunma ilac market besin dokuma otel sol pati simit roket dedem uzayli arac_panelvan arac_kamyonet arac_kamyon arac_agir arac_tir arac_mega arac_pervane arac_orta arac_jumbo arac_yeni site_forum site_haber site_pazar site_oyun site_video site_sosyal gbp lityum hastane kurye icecek uzay baklava kedi benim'.split()]
# Üçüncü kuşak
def gbp(): para_yuzu('£', '#FFF1C2')
def lityum():
    box((.8, .8, 1.15), (0, 0, .1), mat('#3E8F6B', .3), .1); box((.82, .82, .3), (0, 0, .42), mat(W, .4), .02); cyl(.2, .14, (0, 0, 1.25), mat('#C8D0D3', .25, .8)); box((.84, .84, .1), (0, 0, .06), mat(N, .5), .03); prism(((.02, .5), (-.2, .08), (-.02, .08), (-.06, -.28), (.2, .16), (.02, .16)), .05, (0, -.43, .78), mat(Y, .3, emit=.6), .01)
    [ball(r, p_, mat('#E3E9EE', .25, .5), (1.2, .9, .8), sub=1) for r, p_ in ((.2, (-.72, -.35, .12)), (.15, (.68, -.45, .1)), (.12, (-.45, -.66, .08)))]
def hastane():
    box((1.35, .8, 1.05), (0, .1, 0), mat(W, .5), .05); box((1.42, .87, .12), (0, .1, 1.05), mat('#17A398', .4), .04); [box((.2, .03, .2), (x, -.31, z), mat('#7CC4DA', .1), .01) for x in (-.45, .45) for z in (.3, .68)]; box((.34, .04, .42), (0, -.31, .02), mat('#0D5C56', .4), .02)
    cyl(.34, .12, (0, 0, 1.52), mat('#17A398', .3), rot=(pi / 2, 0, 0), seg=40); box((.42, .05, .14), (0, -.14, 1.45), mat(W, .4, emit=.3), .01); box((.14, .052, .42), (0, -.14, 1.31), mat(W, .4, emit=.3), .01)
def kurye():
    box((1.0, .8, .72), (.05, 0, .28), mat('#C99C67', .8), .04); box((.2, .81, .73), (.05, 0, .28), mat(R, .5), .01); box((.3, .02, .22), (.36, -.41, .4), mat(W, .6), .004); [box((.5 - .1 * i, .07, .07), (-.85 + .05 * i, -.2, .4 + i * .2), mat('#4FC3F7', .3, emit=.6), .02) for i in range(3)]; [cyl(.15, .1, (x, -.36, .15), mat(N, .6), rot=(pi / 2, 0, 0)) for x in (-.28, .38)]
def icecek():
    cyl(.4, 1.1, (-.2, 0, .1), mat('#2F9ED8', .2, .3), seg=36, bevel=.06); cyl(.36, .05, (-.2, 0, 1.2), mat('#D7DDE0', .25, .8), seg=36); cyl(.41, .34, (-.2, 0, .45), mat(W, .4), seg=36, bevel=0); damla(.13, .3, (-.2, -.4, .56), mat('#2F9ED8', .2)); cyl(.26, .72, (.52, -.25, .05), mat('#DDF3FA', .05, alpha=.55), r2=.32); cyl(.25, .5, (.52, -.25, .08), mat('#F2A93B', .15), r2=.29); [box((.13, .13, .13), (.46 + i * .1, -.28, .5 + i * .06), mat(W, .05), .02, (.3, .4, i)) for i in range(2)]; cyl(.025, .7, (.6, -.2, .4), mat(R, .4), rot=(0, .25, 0))
def uzay():
    e = empty((0, 0, .85), (.25, .3, .3)); box((.5, .5, .62), (0, 0, -.3), mat('#E3B341', .3, .6), .05, parent=e); [box((.75, .04, .42), (s * .72, 0, -.2), mat('#2B4C9A', .2, .3), .01, parent=e) for s in (-1, 1)]; [box((.02, .045, .42), (s * (.45 + i * .18), 0, -.2), mat(W, .4), 0, parent=e) for s in (-1, 1) for i in range(4)]; cyl(.05, .16, (0, 0, .32), mat('#C8D0D3', .3, .7), parent=e); cyl(.05, .14, (0, 0, .46), mat(W, .3), r2=.36, parent=e)
    ball(.62, (.2, .3, -.15), mat('#3E8FD6', .4), sub=3); [ball(.03, p_, mat('#FFF3C9', emit=2), sub=1) for p_ in ((-.8, .2, 1.5), (.85, .1, 1.55), (-.95, 0, .5))]
def baklava():
    _para('#3E8F4E', '#FFE9A8'); [prism(((0, -.2), (.24, 0), (0, .2), (-.24, 0)), .1, (x, -.18, z), mat('#C97A2C', .4), .02) or prism(((0, -.09), (.11, 0), (0, .09), (-.11, 0)), .05, (x, -.25, z), mat('#7CB342', .6), .01) for x, z in ((0, 1.08), (-.25, .84), (.25, .84), (0, .6))]
def kedi():
    _para('#F28FB0', '#FFF0F4'); ball(.3, (0, -.17, .8), mat('#5A5F6E', .6), (1.1, .4, .9)); [prism(((-.12, 0), (.12, 0), (s * .05, .26)), .08, (s * .2, -.18, .98), mat('#5A5F6E', .6), .01) for s in (-1, 1)]; [ball(.055, (s * .12, -.29, .84), mat('#FFE45C', .2, emit=.4), (.8, .4, 1.1), sub=2) for s in (-1, 1)]; ball(.03, (0, -.3, .73), mat('#F28FB0', .4), (1.2, .5, .8), sub=2); [box((.26, .012, .012), (s * .3, -.28, .74 + d), mat(W, .5), 0, (0, s * d * 3, 0)) for s in (-1, 1) for d in (-.03, .03)]
def benim():
    _para('#17A398', '#FFF6DC'); star((0, -.2, .86), .42)
if __name__ == '__main__':
    for n in (Y2 if sys.argv[2] == 'hepsi' else sys.argv[2:]):
        reset(); ANIM.clear(); globals()[n](); stage_world(2.75, (0, 0, .68), (200, 200), -30, 24, 32, True, 3.4, 1.0); render_loop(f'{sys.argv[1]}/varlik-{n}', 1); print(n, flush=True)
