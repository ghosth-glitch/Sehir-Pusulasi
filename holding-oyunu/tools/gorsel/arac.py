"""Araç / ürün / robot / işçi sprite'ları → assets/ic/sprite + src/ui/sim/sprites-arac.json
Kullanım: python arac.py [ad ...]   (ad yoksa hepsi)"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib
from bpy_extras.object_utils import world_to_camera_view as w2c
pi = math.pi
KOK = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
TMP = os.environ.get('IC_TMP', '/tmp/ic-uretim'); os.makedirs(TMP, exist_ok=True)
COL = dict(gida='#D9822B', tekstil='#B23A6B', mobilya='#8A5A34', elektronik='#2F5FD0', otomotiv='#C23B2E', kozmetik='#8E4FC2', tarim='#4B8B2B', yapi='#5F6B73', lojistik='#1F7A8C', turizm='#D9577A', restoran='#B5541C', yazilim='#5B4BC4', saglik='#17A398')
KARTON, STEEL, KOYU, CAM, SARI = '#C99C67', '#C3CCD0', '#2B373B', '#22343B', '#FFC42E'

def ortho_cam(width, target, size, samples=48, transparent=True, amb=.75, sun=3.6):
    co = stage_world(10, target, size, -45, 35, samples, transparent, sun, amb)
    c = co.data; c.type = 'ORTHO'; c.sensor_fit = 'HORIZONTAL'; c.ortho_scale = width; c.clip_end = 300
    T = Vector(target); d = (co.location - T).normalized(); co.location = T + d * 60
    bpy.data.lights['s'].angle = .16
    r = bpy.context.scene.render; r.threads_mode = 'FIXED'; r.threads = 2; bpy.context.scene.cycles.denoising_quality = 'BALANCED'
    bpy.context.view_layer.update(); return co

# ------------------------------------------------------------ otomobil
def teker(x, y, r, e, w=.17):
    s = 1 if y > 0 else -1
    cyl(r, w, (x, y + w / 2 * 1, r), mat('#1B2022', .9), rot=(pi / 2, 0, 0), seg=28, bevel=.035, parent=e)
    cyl(r * .64, .02, (x, y + s * (w / 2 + .012) + .01, r), mat('#D7DDE0', .25, .7), rot=(pi / 2, 0, 0), seg=22, bevel=.006, parent=e)
    for i in range(5):
        a = i * TAU / 5; box((r * .5, .012, .035), (x + r * .32 * math.cos(a), y + s * (w / 2 + .022), r + r * .32 * math.sin(a) - .017), mat('#8D989C', .3, .7), .004, (0, -a, 0), e)
    cyl(r * .16, .03, (x, y + s * (w / 2 + .02) + .015, r), mat('#49565A', .3, .7), rot=(pi / 2, 0, 0), seg=12, bevel=.004, parent=e)

# tür: gövde profili (x,z), cam profili, tavan (x0,x1,z), boy
TIP = {
    'sedan': dict(g=((-1.02, .2), (-1.04, .5), (-.98, .62), (-.6, .66), (.42, .64), (.92, .54), (1.03, .42), (1.03, .2)), c=((-.78, .62), (-.42, .96), (.16, .96), (.56, .62)), t=(-.42, .16), w=.9),
    'hatch': dict(g=((-.88, .2), (-.92, .5), (-.88, .66), (.42, .65), (.84, .55), (.93, .42), (.93, .2)), c=((-.86, .64), (-.72, 1.0), (.1, 1.0), (.52, .63)), t=(-.72, .1), w=.9),
    'suv': dict(g=((-1.0, .24), (-1.03, .55), (-.99, .74), (.5, .73), (.95, .66), (1.02, .5), (1.02, .24)), c=((-.97, .72), (-.86, 1.14), (.22, 1.14), (.58, .72)), t=(-.86, .22), w=.98),
    'spor': dict(g=((-1.0, .17), (-1.05, .46), (-1.0, .6), (-.55, .6), (.38, .54), (.94, .42), (1.06, .3), (1.06, .17)), c=((-.82, .57), (-.38, .84), (.02, .84), (.5, .52)), t=(-.38, .02), w=.94),
}
def otomobil(renk, tip='sedan', asama=2, parent=None):
    """burnu +X, boy ~2.05. asama 0 şasi, 1 boyasız gövde, 2 boyalı"""
    q = TIP[tip]; W = q['w']; e = empty(parent=parent); r = .2 if tip != 'suv' else .23; ax = .62; dk = mat('#232B2E', .6)
    if asama == 0:
        ch = mat('#5C6B72', .4, .5); 
        for s in (-1, 1): box((1.86, .09, .1), (0, s * .27, .2), ch, .02, parent=e)
        for x in (-.85, -.3, .2, .86): box((.08, .62, .08), (x, 0, .21), ch, .02, parent=e)
        for x in (-ax, ax): cyl(.035, W - .1, (x, W / 2 - .05, r), mat('#9AA5AA', .3, .7), rot=(pi / 2, 0, 0), seg=12, parent=e)
        for x in (-ax, ax):
            for s in (-1, 1): teker(x, s * (W / 2 - .06), r, e)
        box((.42, .4, .26), (.62, 0, .28), mat('#AEB8BC', .35, .6), .04, parent=e); box((.3, .3, .09), (.62, 0, .54), mat('#D0402F', .4), .03, parent=e)
        for i in range(4): cyl(.03, .07, (.5 + i * .08, 0, .62), dk, seg=8, parent=e)
        box((.9, .56, .035), (-.2, 0, .28), mat('#7D8A90', .5, .4), .01, parent=e)
        for s in (-1, 1): box((.26, .22, .1), (-.02, s * .17, .31), mat('#39474D', .8), .03, parent=e); box((.08, .22, .34), (-.17, s * .17, .34), mat('#39474D', .8), .03, (0, -.2, 0), e)
        torus(.09, .016, (.24, .17, .56), dk, (0, 1.1, 0), e); cyl(.012, .22, (.36, .17, .4), dk, rot=(0, -.6, 0), seg=8, parent=e); box((.3, .5, .16), (-.72, 0, .28), mat('#39474D', .5, .3), .04, parent=e)
        return e
    ham = asama == 1; c = mat('#AEB9BE', .42, .35) if ham else mat(renk, .22); g = mat('#39454A', .8) if ham else mat('#1D2E36', .06)
    prism(q['g'], W, (0, 0, 0), c, .07, parent=e)
    box((1.7, W - .1, .1), (0, 0, .14), dk, .02, parent=e)
    prism(q['c'], W - .16, (0, 0, 0), g, .03, parent=e)
    x0, x1 = q['t']; zt = q['c'][1][1]; cb = q['c']
    box((x1 - x0 + .12, W - .15, .06), ((x0 + x1) / 2, 0, zt - .03), c, .028, parent=e)
    def direk(a, b, w=.06):
        dx, dz = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dz)
        for s in (-1, 1): box((w, .03, L), (a[0], s * (W / 2 - .078), a[1]), c, .008, (0, math.atan2(dx, dz), 0), e)
    direk(cb[0], cb[1], .09); direk(cb[3], cb[2], .06); xm = (x0 + x1) / 2 + .03; direk((xm, cb[0][1]), (xm, zt))
    for x in (-ax, ax):
        for s in (-1, 1): cyl(r + .05, .02, (x, s * (W / 2 + .001) + .01, r + .01), dk, rot=(pi / 2, 0, 0), seg=28, bevel=.004, parent=e)
    xf, xb = q['g'][-1][0], q['g'][1][0]
    if ham:
        for x in (-ax, ax):
            for s in (-1, 1): teker(x, s * (W / 2 - .05), r, e)
        for s in (-1, 1): box((.03, .2, .1), (xf - .02, s * .28, .36), dk, .01, parent=e); box((.02, .16, .1), (xb - .0, s * .3, .46), dk, .01, parent=e)
        box((.03, .36, .09), (xf - .01, 0, .32), dk, .01, parent=e)
    else:
        for x in (-ax, ax):
            for s in (-1, 1): teker(x, s * (W / 2 - .05), r, e)
        for s in (-1, 1):
            box((.06, .22, .1), (xf - .035, s * .3, .38), mat('#FFF6D8', .1, emit=1.6), .03, parent=e); box((.05, .2, .09), (xb + .0, s * .32, .47), mat('#E0281E', .2, emit=.8), .02, parent=e)
            box((.09, .1, .07), (cb[3][0] - .1, s * (W / 2 + .03), cb[3][1] + .03), c, .025, parent=e)
        box((.04, .4, .1), (xf - .005, 0, .31), mat('#171D20', .3), .02, parent=e); box((.02, .3, .015), (xf + .016, 0, .35), mat('#D9E0E3', .2, .8), .004, parent=e)
        box((.05, .2, .06), (xf + .0, 0, .22), mat('#FFFFFF', .5), .006, parent=e); box((.05, .22, .07), (xb - .005, 0, .35), mat('#FFFFFF', .5), .006, parent=e)
    ln = mat('#59656B' if ham else '#1B1512', .7)
    zb = q['g'][3 if tip != 'hatch' else 2][1] - .03
    for s in (-1, 1):
        for x in (xm, x1 + .24, x0 - .02 if tip != 'spor' else xm): box((.012, .012, zb - .24), (x, s * W / 2, .24), ln, .001, parent=e)
        for x in (xm - .12, x1 + .06): box((.1, .025, .022), (x, s * (W / 2 + .006), .54 if tip != 'spor' else .47), mat('#DDE3E6', .2, .8) if not ham else ln, .006, parent=e)
    if tip == 'suv' and not ham:
        for s in (-1, 1): box((.9, .03, .03), (-.32, s * .33, zt + .04), mat('#C9D1D4', .2, .8), .008, parent=e)
    if tip == 'spor' and not ham:
        box((.16, .84, .03), (-.93, 0, .72), dk, .01, parent=e); [box((.05, .03, .14), (-.92, s * .3, .59), dk, .005, parent=e) for s in (-1, 1)]
        for s in (-.1, .1): box((.7, .09, .012), (.66, s, .505), mat('#FFFFFF', .3), .002, (0, .2, 0), e)
    return e

# ------------------------------------------------------------ kamyon, tır, moto, uçak
def _kabin(e, x, renk, h=1.0, w=.98, l=.78):
    c = mat(renk, .22); g = mat('#1D2E36', .06)
    prism(((-l / 2, 0), (-l / 2, h), (l * .22, h), (l / 2 - .02, h * .5), (l / 2, 0)), w, (x, 0, .3), c, .06, parent=e)
    prism(((l * .235, h * .93), (l / 2 - .012, h * .52), (l / 2 + .02, h * .52), (l * .27, h * .93)), w - .14, (x, 0, .3), g, .01, parent=e)
    for s in (-1, 1):
        prism(((-l * .2, h * .52), (-l * .2, h * .88), (l * .17, h * .88), (l * .38, h * .52)), .02, (x, s * w / 2, .3), g, .006, parent=e); box((.14, .03, .03), (x - .1, s * (w / 2 + .01), .3 + h * .42), mat('#DDE3E6', .2, .8), .008, parent=e)
        box((.05, .1, .22), (x + l / 2 - .06, s * (w / 2 + .1), .3 + h * .62), mat('#20292C', .4), .02, parent=e); box((.06, .22, .12), (x + l / 2 - .0, s * .33, .42), mat('#FFF6D8', .1, emit=1.6), .03, parent=e)
    box((.05, .4, .2), (x + l / 2, 0, .5), mat('#171D20', .3), .02, parent=e); box((.12, w + .02, .15), (x + l / 2 - .01, 0, .22), mat('#20292C', .5), .04, parent=e)
    for s in (-.25, 0, .25): ball(.03, (x + l * .16, s, .3 + h + .015), mat('#FFB43A', .3, emit=1.4), parent=e, sub=2)
def kamyon(renk='#E8A317', kasa='#FBFAF4', parent=None, serit=None, yazi='KARGO'):
    e = empty(parent=parent); sh = mat('#333F43', .6); serit = serit or renk
    box((2.9, .5, .14), (-.05, 0, .28), sh, .03, parent=e); _kabin(e, 1.05, renk)
    box((2.1, 1.06, 1.22), (-.5, 0, .42), mat(kasa, .45), .05, parent=e); box((2.11, 1.07, .2), (-.5, 0, .56), mat(serit, .45), .01, parent=e)
    for x in (-1.5, .5): box((.05, 1.09, 1.24), (x, 0, .41), mat('#C9CFD0', .4, .4), .015, parent=e)
    for s, rz in ((-1, 0), (1, pi)): text(yazi, .36, (-.5, s * .54, 1.12), mat(KOYU, .5), (pi / 2, 0, rz), parent=e)
    box((.02, .03, 1.1), (-1.56, 0, .47), sh, .004, parent=e); [box((.04, .16, .1), (-1.54, s * .42, .3), mat('#E0281E', .2, emit=.8), .02, parent=e) for s in (-1, 1)]
    for x in (-1.05, .95):
        for s in (-1, 1): teker(x, s * .43, .25, e, .2)
    return e
def tir(renk='#1F7A8C', kasa='#F4F6F6', parent=None, serit='#E8A317', yazi='LOJİSTİK'):
    e = empty(parent=parent); sh = mat('#333F43', .6)
    _kabin(e, 2.0, renk, 1.25, 1.02, .85); box((1.3, .5, .14), (1.6, 0, .28), sh, .03, parent=e); box((3.5, .5, .12), (-.65, 0, .36), sh, .03, parent=e)
    box((3.6, 1.1, 1.4), (-.45, 0, .46), mat(kasa, .45), .05, parent=e); box((3.61, 1.11, .2), (-.45, 0, .62), mat(serit, .45), .01, parent=e)
    for i in range(9): box((.02, 1.115, .75), (-2.1 + i * .41, 0, 1.0), mat('#DDE2E3', .5), .003, parent=e)
    for s, rz in ((-1, 0), (1, pi)): box((2.0, .02, .5), (-.45, s * .555, 1.05), mat(kasa, .45), .01, parent=e); text(yazi, .44, (-.45, s * .57, 1.3), mat(KOYU, .5), (pi / 2, 0, rz), parent=e)
    [box((.04, .16, .1), (-2.26, s * .42, .4), mat('#E0281E', .2, emit=.8), .02, parent=e) for s in (-1, 1)]
    for x in (-1.85, -1.33, 1.2, 2.02):
        for s in (-1, 1): teker(x, s * .44, .25, e, .2)
    return e
def moto(renk='#E8A317', parent=None):
    e = empty(parent=parent); c = mat(renk, .25); d = mat('#20292C', .6)
    for x in (-.42, .45): cyl(.17, .1, (x, .05, .17), mat('#1B2022', .9), rot=(pi / 2, 0, 0), seg=24, bevel=.03, parent=e); cyl(.09, .11, (x, .055, .17), mat('#D7DDE0', .25, .7), rot=(pi / 2, 0, 0), seg=16, bevel=.004, parent=e)
    box((.62, .22, .1), (-.02, 0, .2), c, .04, parent=e); box((.44, .24, .24), (-.36, 0, .28), c, .08, parent=e); box((.46, .22, .08), (-.24, 0, .5), d, .035, parent=e)
    box((.1, .28, .52), (.27, 0, .26), c, .045, (0, -.22, 0), e); cyl(.03, .5, (.45, 0, .2), d, rot=(0, -.32, 0), seg=10, parent=e); box((.24, .14, .05), (.45, 0, .33), c, .02, parent=e)
    cyl(.02, .5, (.25, .25, .78), d, rot=(pi / 2, 0, 0), seg=10, parent=e); box((.1, .16, .12), (.31, 0, .68), c, .04, parent=e); ball(.05, (.37, 0, .74), mat('#FFF6D8', .1, emit=1.8), parent=e)
    box((.42, .46, .42), (-.52, 0, .56), mat('#F7F3EA', .4), .05, parent=e); box((.43, .47, .1), (-.52, 0, .66), c, .02, parent=e)
    # sürücü
    p = empty((-.12, 0, .3), parent=e); sh = mat('#24403E', .7)
    cyl(.17, .42, (-.02, 0, .24), sh, r2=.14, bevel=.05, rot=(0, .1, 0), parent=p); ball(.19, (.04, 0, .84), mat(renk, .25), parent=p); box((.12, .24, .1), (.17, 0, .8), mat('#1D2E36', .06), .035, parent=p)
    for s in (-1, 1):
        cyl(.055, .36, (.02, s * .17, .58), sh, rot=(0, 2.1, 0), seg=12, parent=p); ball(.055, (.35, s * .19, .43), mat('#F2C9A5', .6), sub=2, parent=p)
        cyl(.07, .3, (-.0, s * .1, .24), mat('#2F4858', .8), rot=(0, 1.5, 0), seg=12, parent=p); cyl(.06, .3, (.27, s * .11, .25), mat('#2F4858', .8), rot=(0, 2.9, 0), seg=12, parent=p); box((.17, .1, .07), (.26, s * .11, -.05), d, .02, parent=p)
    return e
def ucak(renk='#1F7A8C', parent=None, kapak=False):
    """Kargo uçağı, burnu +X; boy ~8, kanat açıklığı ~7.6"""
    e = empty(parent=parent); w = mat('#F6F7F5', .25); c = mat(renk, .3); g = mat('#1D2E36', .06); st = mat('#B9C2C6', .3, .5); Z = 1.25
    def govde(bm):
        prof = [(-4.1, .16, .36), (-3.4, .37, .22), (-2.6, .54, .09), (-1.8, .61, .01), (0, .62, 0), (2.2, .62, 0), (2.9, .56, -.03), (3.4, .42, -.09), (3.75, .22, -.15), (3.9, .04, -.18)]; rs = []
        for x, r, dz in prof: rs.append([bm.verts.new((x, r * math.cos(a * TAU / 32), r * math.sin(a * TAU / 32) + dz)) for a in range(32)])
        for a, b in zip(rs, rs[1:]):
            for i in range(32): bm.faces.new((a[i], a[(i + 1) % 32], b[(i + 1) % 32], b[i]))
        bm.faces.new(rs[0][::-1]); bm.faces.new(rs[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    link('govde', lib._get('ucakgovde', govde), w, (0, 0, Z), parent=e, smooth=True)
    def kanat(pts, th, loc, m, rot=(0, 0, 0)):
        def f(bm):
            a = [bm.verts.new((x, y, 0)) for x, y in pts]; b = [bm.verts.new((x, y, th)) for x, y in pts]; bm.faces.new(a[::-1]); bm.faces.new(b); n = len(pts)
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return link('kanat', lib._get(('kanat', tuple(pts)), f), m, loc, rot, parent=e, bevel=.03)
    for s in (-1, 1):
        kanat(((1.0, s * .4), (-.9, s * .4), (-1.35, s * 3.7), (-.75, s * 3.8)), .09, (0, 0, Z - .3), st, (s * .07, 0, 0))
        kanat(((-2.9, s * .1), (-3.7, s * .1), (-4.05, s * 1.45), (-3.6, s * 1.5)), .07, (0, 0, Z + .35), c, (s * .06, 0, 0))
        kanat(((-.72, s * 3.72), (-1.3, s * 3.65), (-1.45, s * 3.75), (-1.1, s * 3.8)), .4, (0, 0, Z - .06), c)
        for x, y in ((.55, 1.45),): cyl(.27, .95, (x - .5, s * y, Z - .55), w, rot=(0, pi / 2, 0), r2=.3, seg=24, bevel=.05, parent=e); cyl(.25, .03, (x + .44, s * y, Z - .55), mat('#1B2325', .4), rot=(0, pi / 2, 0), seg=24, parent=e); cyl(.305, .12, (x + .3, s * y, Z - .55), c, rot=(0, pi / 2, 0), seg=24, bevel=.02, parent=e); ball(.07, (x + .48, s * y, Z - .55), st, parent=e, sub=2); box((.5, .06, .22), (x - .1, s * y, Z - .36), w, .02, parent=e)
        for i in range(4): box((.12, .05, .13), (3.05 - i * .16, s * (.5 + i * .025), Z + .13), g, .02, parent=e)
        box((5.2, .03, .1), (0, s * .54, Z - .33), c, .01, parent=e) if s else None
    prism(((-4.05, .15), (-2.75, .1), (-3.75, 2.0), (-4.4, 2.0)), .12, (0, 0, Z + .2), c, .03, parent=e); box((.42, .135, .34), (-3.85, 0, Z + 1.45), mat('#FFFFFF', .3), .02, parent=e)
    box((.2, .5, .16), (3.3, 0, Z + .19), g, .05, (0, .55, 0), e)
    for s, rz in ((-1, 0), (1, pi)): text('HAVA KARGO', .46, (.75, s * .628, Z + .06), mat(KOYU, .5), (pi / 2, 0, rz), .008, e)
    if not kapak: box((.8, .04, .8), (-1.35, -.6, Z - .34), mat('#E2E6E6', .4), .02, parent=e)
    for x, y in ((2.7, 0), (-.55, .5), (-.55, -.5)):
        cyl(.05, .6, (x, y, .2), st, seg=10, parent=e)
        for s in (-.1, .1): cyl(.2, .12, (x, y + s + .06, .2), mat('#1B2022', .9), rot=(pi / 2, 0, 0), seg=20, bevel=.03, parent=e)
    return e
def istif(parent=None, yuk=True):
    """Forklift, burnu +X"""
    e = empty(parent=parent); y = mat('#FFB81C', .3); d = mat('#2C3638', .5); k = mat('#20292C', .6)
    box((.95, .6, .34), (-.05, 0, .14), y, .08, parent=e); box((.3, .58, .3), (-.42, 0, .42), y, .09, parent=e); box((.24, .4, .1), (-.16, 0, .48), k, .03, parent=e); box((.08, .4, .3), (-.27, 0, .52), k, .03, parent=e)
    for a, b in ((-.45, .24), (.24, .24), (-.45, -.24), (.24, -.24)): cyl(.022, .72, (a, b, .5), d, seg=8, parent=e)
    box((.78, .56, .04), (-.1, 0, 1.2), y, .015, parent=e); ball(.045, (-.4, 0, 1.27), mat('#FF9A1F', .2, emit=2.5), parent=e, sub=2)
    for b in (-.16, .16): box((.05, .06, 1.35), (.5, b, .05), d, .01, parent=e); box((.55, .08, .035), (.78, b, .09), k, .008, parent=e)
    for z in (.3, .75, 1.3): box((.05, .34, .06), (.5, 0, z), d, .01, parent=e)
    p = person((-.12, 0, .26), '#E4572E', pi / 2, scale=.78, hat='#FFFFFF', parent=e)
    if yuk:
        box((.6, .66, .08), (.85, 0, .12), mat('#B98A56', .9), .015, parent=e)
        for a, b, z in ((-.14, -.16, 0), (.14, -.16, 0), (-.14, .16, 0), (.14, .16, 0), (0, 0, .28)): box((.27, .3, .27), (.85 + a, b, .2 + z), mat(KARTON, .85), .02, parent=e); box((.06, .305, .275), (.85 + a, b, .2 + z), mat('#E8D3A4', .7), .003, parent=e)
    for x in (-.36, .3):
        for s in (-1, 1): cyl(.15, .13, (x, s * .28 + .065, .15), mat('#1B2022', .9), rot=(pi / 2, 0, 0), seg=20, bevel=.03, parent=e); cyl(.07, .14, (x, s * .28 + .07, .15), y, rot=(pi / 2, 0, 0), seg=12, bevel=.004, parent=e)
    return e

# ------------------------------------------------------------ robot kol (yüzü -Y = yön 0)
def robot(parent=None, renk='#FF7A1A'):
    e = empty(parent=parent); c = mat(renk, .3); d = mat('#2C3638', .5); s = mat('#C3CCD0', .3, .6)
    box((.72, .72, .1), (0, 0, 0), mat('#3A474B', .5), .03, parent=e); [cyl(.03, .03, (a, b, .1), s, seg=8, parent=e) for a in (-.29, .29) for b in (-.29, .29)]
    cyl(.27, .24, (0, 0, .1), d, r2=.24, parent=e); y = empty((0, 0, .34), parent=e); cyl(.25, .16, (0, 0, 0), c, parent=y); box((.34, .3, .34), (0, 0, .1), c, .07, parent=y)
    o = empty((0, 0, .34), parent=y); cyl(.17, .44, (-.22, 0, 0), d, rot=(0, pi / 2, 0), seg=22, parent=o); box((.2, .22, .92), (0, 0, 0), c, .07, parent=o); box((.21, .1, .5), (0, -.08, .2), mat('#FFFFFF', .4), .02, parent=o) 
    k = empty((0, 0, .92), parent=o); cyl(.14, .36, (-.18, 0, 0), d, rot=(0, pi / 2, 0), seg=22, parent=k); box((.17, .17, .74), (0, 0, 0), c, .05, parent=k); cyl(.03, .7, (.11, .05, -.05), mat('#171D20', .7), seg=8, parent=k)
    b = empty((0, 0, .74), parent=k); cyl(.09, .24, (-.12, 0, 0), d, rot=(0, pi / 2, 0), seg=18, parent=b); cyl(.07, .16, (0, 0, 0), s, seg=14, parent=b); box((.22, .1, .05), (0, 0, .15), d, .015, parent=b); [box((.035, .08, .16), (x, 0, .19), s, .01, parent=b) for x in (-.085, .085)]
    def f(t):
        u = .5 - .5 * math.cos(TAU * t); v = .5 - .5 * math.cos(2 * TAU * t)
        y.rotation_euler[2] = .55 * math.sin(TAU * t); o.rotation_euler[0] = .18 + .42 * u; k.rotation_euler[0] = 1.35 + .32 * u + .1 * v; b.rotation_euler[0] = pi - o.rotation_euler[0] - k.rotation_euler[0]
        b.rotation_euler[2] = .6 * math.sin(TAU * t)
    anim(f); return e

# ------------------------------------------------------------ işçiler (yüzü -Y = yön 0), 8 kare çalışma
ISCI = [dict(g='#2F6FA8', p='#2F4858', y='#FF8A1F', b=SARI, s=0, a='anahtar'), dict(g='#D0402F', p='#39424E', y='#C9E34B', b='#FFFFFF', s=1, a='cekic'), dict(g='#4B8F6A', p='#5B4A3D', y='#FF8A1F', b='#3E8FD0', s=2, a='matkap'),
        dict(g='#FFFFFF', p='#DDE3E6', o='#FFFFFF', bone='#FFFFFF', s=0, a='el'), dict(g='#6C7BC4', p='#3B4352', o='#F2E3C6', s=2, sac=1, topuz=1, a='el'), dict(g='#3B8D99', p='#2B3340', s=3, sac=2, a='tablet')]
def isci(i, parent=None):
    q = ISCI[i]; e = empty(parent=parent); sk = mat(SKIN[q['s']], .6); g = mat(q['g'], .7); p = mat(q['p'], .8); st = mat('#C3CCD0', .3, .6)
    for s in (-1, 1): cyl(.065, .3, (s * .08, 0, .02), p, seg=14, parent=e); box((.12, .19, .07), (s * .08, -.03, 0), mat('#2A211C'), .025, parent=e)
    t = empty((0, 0, .29), parent=e); cyl(.17, .4, (0, 0, 0), g, r2=.135, seg=20, bevel=.05, parent=t)
    if q.get('y'):
        cyl(.178, .3, (0, 0, .07), mat(q['y'], .6), r2=.15, seg=20, bevel=.03, parent=t); cyl(.18, .045, (0, 0, .14), mat('#F3F6D2', .3, emit=.25), r2=.176, seg=20, bevel=.005, parent=t)
        for s in (-1, 1): box((.04, .02, .27), (s * .07, -.158, .09), mat('#F3F6D2', .3, emit=.25), .004, (-.09, 0, 0), t)
    if q.get('o'): box((.25, .05, .36), (0, -.145, -.03), mat(q['o'], .8), .02, parent=t); cyl(.176, .035, (0, 0, .12), mat('#D9C49A' if i == 4 else '#C9D3D6', .8), seg=20, bevel=.004, parent=t)
    h = empty((0, 0, .57), parent=t); ball(.175, (0, 0, 0), sk, parent=h)
    for s in (-1, 1): ball(.02, (s * .06, -.167, 0), mat('#1B1512'), parent=h, sub=1); ball(.03, (s * .175, 0, -.01), sk, parent=h, sub=2)
    if q.get('b'): ball(.19, (0, 0, .045), mat(q['b'], .3), (1, 1, .85), parent=h); cyl(.215, .028, (0, -.035, .05), mat(q['b'], .3), seg=24, bevel=.01, parent=h); box((.05, .34, .03), (0, 0, .195), mat(q['b'], .3), .012, parent=h)
    elif q.get('bone'): ball(.2, (0, .02, .08), mat(q['bone'], .8), (1, 1, .8), parent=h); cyl(.186, .05, (0, 0, .045), mat('#DCE8EC', .8), seg=22, parent=h)
    else: ball(.186, (0, .035, .05), mat(HAIR[q['sac']], .7), (1.02, .97, .88), parent=h)
    if q.get('topuz'): ball(.08, (0, .16, .15), mat(HAIR[q['sac']], .7), parent=h)
    kol = []
    for s in (-1, 1):
        a = empty((s * .175, 0, .34), parent=t); cyl(.052, .19, (0, 0, -.19), g, seg=12, parent=a); d = empty((0, 0, -.18), parent=a); cyl(.042, .17, (0, 0, -.17), g if not q.get('o') else g, seg=12, parent=d); ball(.055, (0, 0, -.2), mat('#E9B84A', .8) if q.get('y') else sk, parent=d, sub=2); kol.append((a, d))
    el = kol[1][1]; al = q['a']
    if al == 'anahtar': box((.035, .3, .03), (0, -.1, -.22), st, .01, parent=el); torus(.045, .018, (0, -.27, -.205), st, parent=el)
    elif al == 'cekic': cyl(.018, .3, (0, .05, -.21), mat('#A8672F', .7), rot=(pi / 2, 0, 0), seg=8, parent=el); box((.06, .07, .17), (0, -.25, -.3), mat('#58666B', .3, .6), .015, parent=el)
    elif al == 'matkap': box((.07, .22, .08), (0, -.1, -.24), mat(SARI, .4), .02, parent=el); cyl(.015, .16, (0, -.2, -.2), st, rot=(pi / 2, 0, 0), seg=8, parent=el); box((.05, .06, .1), (0, .0, -.32), mat('#2C3638', .5), .015, parent=el)
    elif al == 'tablet': box((.26, .03, .2), (-.14, -.03, -.3), mat('#20292C', .4), .015, (.5, 0, 0), el); box((.22, .012, .16), (-.14, -.048, -.275), mat('#7FE0F2', .2, emit=.9), .004, (.5, 0, 0), el)
    def f(u):
        w = math.sin(TAU * u); v = math.sin(TAU * u + 1.2)
        t.rotation_euler[0] = .1 + .05 * w; t.rotation_euler[2] = .1 * v; h.rotation_euler[0] = .16 + .05 * w
        (a0, d0), (a1, d1) = kol
        if al == 'cekic': a1.rotation_euler[0] = -.95 - .55 * max(-.6, w); d1.rotation_euler[0] = -.75 - .5 * w; a0.rotation_euler[0] = -.65; d0.rotation_euler[0] = -.9
        elif al == 'el': a1.rotation_euler[0] = -.75 - .3 * w; d1.rotation_euler[0] = -.75 + .15 * w; a0.rotation_euler[0] = -.75 + .3 * w; d0.rotation_euler[0] = -.75 - .15 * w; a0.rotation_euler[1] = -.15 * v; a1.rotation_euler[1] = .15 * v
        elif al == 'tablet': a1.rotation_euler[0] = -.6; d1.rotation_euler[0] = -.95; a0.rotation_euler[0] = -.65 - .12 * w; d0.rotation_euler[0] = -1.1 - .2 * v; a0.rotation_euler[1] = .25
        else: a1.rotation_euler[0] = -.95 - .22 * w; d1.rotation_euler[0] = -.55 + .3 * v; a0.rotation_euler[0] = -.8 + .1 * w; d0.rotation_euler[0] = -.7
    anim(f); return e

# ------------------------------------------------------------ ürünler: 0 ham, 1 yarı, 2 bitmiş (taban z=0)
def koli(e, s=(.44, .44, .34), loc=(0, 0, 0), bant='#E8D3A4', renk=KARTON): box(s, loc, mat(renk, .85), .025, parent=e); box((s[0] * .2, s[1] + .006, s[2] + .006), loc, mat(bant, .7), .003, parent=e)
def urun(sec, k):
    e = empty(); c = COL[sec]
    if sec == 'otomotiv': o = otomobil('#D0402F', 'sedan', k, e)
    elif sec == 'gida':
        if k == 0: ball(.24, (0, 0, .11), mat('#F3E4C4', .9), (1.25, .95, .55), e); [ball(.03, (x, y, .24 - abs(x) * .25), mat('#FFFFFF', 1), parent=e, sub=1) for x, y in ((-.1, .05), (.06, -.06), (.13, .06))]
        else:
            b = mat('#D98B3A' if k == 1 else '#C97A2C', .5)
            if k == 1: ball(.25, (0, 0, .15), b, (1.35, .9, .72), e); [box((.05, .28, .04), (i * .14, 0, .3 - abs(i) * .035), mat('#F6D9A6', .7), .018, (0, i * .3, .35), e) for i in (-1, 0, 1)]
            else:
                box((.5, .36, .1), (0, 0, 0), mat('#B98A56', .9), .02, parent=e); [ball(.13, (-.13 + .26 * (i % 2), -.09 + .18 * (i // 2), .16), b, (1.1, .8, .8), e) for i in range(4)]; ball(.13, (0, 0, .28), b, (1.2, .85, .8), e); box((.51, .37, .045), (0, 0, .025), mat(c, .6), .01, parent=e)
    elif sec == 'tekstil':
        if k == 0: cyl(.14, .5, (-.25, 0, .14), mat('#E9DEC9', .9), rot=(0, pi / 2, 0), parent=e); cyl(.05, .56, (-.28, 0, .14), mat('#A8672F', .8), rot=(0, pi / 2, 0), seg=14, parent=e)
        elif k == 1: box((.52, .42, .03), (0, 0, 0), mat('#D65C94', .9), .012, parent=e); box((.2, .42, .035), (.05, 0, .02), mat('#E98DB6', .9), .012, (0, 0, .2), e); box((.1, .1, .04), (-.18, -.1, .03), mat('#FFFFFF', .8), .01, parent=e)
        else:
            T = mat(c, .8); box((.32, .36, .1), (0, 0, 0), T, .035, parent=e); [box((.16, .16, .08), (s * .2, .1, 0), T, .03, (0, 0, s * -.5), e) for s in (-1, 1)]; box((.3, .34, .05), (0, 0, .1), mat('#E98DB6', .8), .02, parent=e); box((.12, .05, .06), (0, .14, .12), mat('#FFFFFF', .8), .015, parent=e); box((.07, .09, .012), (.08, -.1, .15), mat(SARI, .5), .003, parent=e)
    elif sec == 'mobilya':
        w = mat('#D9A066', .7); z = mat('#B9783F', .7)
        if k == 0: [box((.56, .11, .06), (0, -.13 + i * .13, .065 * j), mat(['#D9A066', '#C98B50', '#E3B27A'][(i + j) % 3], .8), .01, parent=e) for i in range(3) for j in range(2)]
        elif k == 1: box((.4, .4, .05), (0, 0, .24), w, .015, parent=e); [box((.05, .05, .25), (a, b, 0), w, .01, parent=e) for a in (-.17, .17) for b in (-.17, .17)]
        else:
            m = mat('#D9634A', .75); [box((.05, .05, .16), (a, b, 0), z, .01, parent=e) for a in (-.22, .22) for b in (-.18, .18)]; box((.54, .46, .14), (0, 0, .14), m, .05, parent=e); box((.12, .46, .44), (.22, 0, .16), m, .05, parent=e); [box((.46, .1, .26), (0, s * .2, .15), m, .045, parent=e) for s in (-1, 1)]
    elif sec == 'elektronik':
        if k < 2:
            box((.5, .36, .035), (0, 0, 0), mat('#1F8A5B', .5), .01, parent=e); [box((.03, .03, .01), (-.2 + .4 * a, -.14 + .28 * b, .032), mat('#E9C46A', .3, .8), .002, parent=e) for a in (0, 1) for b in (0, 1)]; [box((.42, .012, .006), (0, -.1 + i * .05, .034), mat('#59C08C', .5), .001, parent=e) for i in range(5)]
            if k: box((.15, .15, .05), (-.05, 0, .035), mat('#20292C', .4), .01, parent=e); box((.09, .09, .015), (-.05, 0, .085), mat('#C3CCD0', .3, .7), .004, parent=e); [cyl(.03, .09, (.13 + .07 * (i % 2), -.09 + .09 * (i // 2), .035), mat(['#3568DC', '#C3CCD0'][i % 2], .4), seg=12, parent=e) for i in range(4)]; box((.05, .24, .07), (-.2, 0, .035), mat('#F4F1EA', .5), .01, parent=e)
        else: box((.34, .54, .06), (0, 0, 0), mat('#1D2A33', .2, .3), .025, parent=e); box((.29, .47, .012), (0, 0, .057), mat('#4FC3F7', .2, emit=1.0), .004, parent=e); [box((.07, .07, .008), (-.08 + .08 * (i % 3), -.12 + .1 * (i // 3), .068), mat(['#FFC42E', '#FF6B6B', '#7BE0B2', '#FFFFFF'][i % 4], .4, emit=.7), .003, parent=e) for i in range(9)]
    elif sec == 'kozmetik':
        gl = mat('#EADFF5', .1); r = .115
        for a in (-.14, .14):
            for b in ((0,) if 0 else (-.13, .13)):
                cyl(r, .24, (a, b, 0), gl if k == 0 else mat('#B06BE0' if (a > 0) == (b > 0) else '#F08DB5', .15), seg=22, bevel=.03, parent=e); cyl(r * .45, .05, (a, b, .24), gl, seg=14, parent=e)
                if k == 2: cyl(r * .6, .12, (a, b, .27), mat('#F1C453', .25, .85), seg=16, bevel=.015, parent=e); cyl(r * 1.02, .1, (a, b, .07), mat('#FFFFFF', .5), seg=22, bevel=.004, parent=e)
    elif sec == 'tarim':
        if k == 0: [ball(.1, (-.16 + .16 * (i % 3), -.09 + .18 * (i // 3), .1), mat(['#C9452F', '#8FA83A', '#B5542E'][i % 3], .7), parent=e, sub=2) for i in range(6)]; [ball(.05, (x, y, .17), mat('#5B8F3A', .9), (1.6, .6, .3), e, 2) for x, y in ((-.1, 0), (.12, .06))]
        else:
            b = mat('#C08D55', .9); box((.54, .42, .05), (0, 0, 0), b, .01, parent=e); [box((.54, .03, .18), (0, s * .2, 0), b, .01, parent=e) for s in (-1, 1)]; [box((.03, .42, .18), (s * .26, 0, 0), b, .01, parent=e) for s in (-1, 1)]
            [ball(.092, (-.16 + .16 * (i % 3), -.09 + .18 * (i // 3), .14), mat('#E5432D', .25), parent=e, sub=2) for i in range(6)]
            if k == 2: [ball(.09, (-.08 + .16 * i, 0, .26), mat('#F0532F', .2), parent=e, sub=2) for i in range(2)]; [box((.03, .06, .02), (-.16 + .16 * (i % 3), -.09 + .18 * (i // 3), .225), mat('#4E9B4A', .8), .006, (0, 0, i), e) for i in range(6)]; box((.3, .012, .1), (0, -.222, .04), mat(COL['tarim'], .5), .003, parent=e); box((.012, .24, .1), (-.282, 0, .04), mat(COL['tarim'], .5), .003, parent=e)
    elif sec == 'yapi':
        if k == 0: ball(.24, (0, 0, .07), mat('#A9826A', 1), (1.15, .95, .62), e); ball(.13, (.18, -.08, .05), mat('#94705A', 1), parent=e, sub=2)
        elif k == 1: [box((.24, .4, .05), (-.13 + .26 * i, 0, 0), mat('#D8C4AE', .9), .008, parent=e) for i in (0, 1)]; [box((.24, .4, .05), (-.13 + .26 * i, 0, .055), mat('#C9B29A', .9), .008, parent=e) for i in (0, 1)]
        else: [box((.25, .42, .05), (-.135 + .27 * i, 0, .056 * j), mat(['#3E8FA6', '#F4F1EA'][(i + j) % 2], .12), .008, parent=e) for i in (0, 1) for j in range(4)]; box((.56, .05, .235), (0, 0, 0), mat(SARI, .5), .004, parent=e)
    elif sec == 'lojistik':
        if k == 0: koli(e)
        elif k == 1: koli(e); box((.17, .2, .008), (.1, -.08, .34), mat('#FFFFFF', .6), .002, parent=e); [box((.012 + .008 * (i % 2), .1, .004), (.045 + i * .026, -.08, .348), mat('#20292C', .6), .001, parent=e) for i in range(5)]
        else: koli(e, bant=c); box((.17, .2, .008), (.12, -.1, .34), mat('#FFFFFF', .6), .002, parent=e); box((.012, .2, .15), (-.222, .06, .1), mat(c, .5), .002, parent=e); box((.2, .012, .15), (.08, -.222, .1), mat('#3FA35B', .5), .002, parent=e)
    elif sec == 'turizm':
        def araba():
            m = mat('#B8C2C6', .3, .7); box((.6, .42, .04), (0, 0, .1), m, .01, parent=e); [cyl(.045, .04, (a, b + .02, .05), mat('#20292C', .8), rot=(pi / 2, 0, 0), seg=12, parent=e) for a in (-.24, .24) for b in (-.17, .17)]; [cyl(.014, .5, (a, b, .1), m, seg=8, parent=e) for a in (-.28, .28) for b in (-.19, .19)]
        araba()
        if k == 0: box((.52, .36, .34), (0, 0, .15), mat('#E9DEC9', .9), .07, parent=e); [ball(.13, (x, y, .5), mat(cc, .95), (1.2, 1, .6), e) for x, y, cc in ((-.12, .05, '#D9D3C4'), (.12, -.04, '#C9BFA8'), (0, .1, '#E6E0D2'))]
        elif k == 1: [box((.46, .34, .07), (0, 0, .15 + i * .078), mat(['#FFFFFF', '#E4F1F3'][i % 2], .9), .03, parent=e) for i in range(5)]
        else: [box((.24, .34, .06), (-.13, 0, .15 + i * .066), mat(['#FFFFFF', c][i % 2], .9), .025, parent=e) for i in range(5)]; box((.24, .34, .2), (.14, 0, .15), mat(c, .7), .03, parent=e); [cyl(.03, .12, (.08 + .06 * i, -.05 + .08 * (i % 2), .35), mat(['#F1C453', '#F08DB5', '#7BE0B2'][i], .3), seg=10, parent=e) for i in range(3)]; ball(.06, (.14, .12, .4), mat('#E0568F', .7), parent=e, sub=2)
    elif sec == 'restoran':
        cyl(.26, .025, (0, 0, 0), mat('#C3CCD0' if k < 2 else '#FFFFFF', .3, .5 if k < 2 else 0), r2=.28, parent=e)
        if k == 0: [box((.1, .08, .06), (a, b, .03), mat(q, .6), .02, (0, 0, a * 9), e) for a, b, q in ((-.1, .06, '#C4574A'), (.02, .1, '#D06A5A'), (-.06, -.08, '#C4574A'))]; [ball(.05, (a, b, .07), mat(q, .4), parent=e, sub=2) for a, b, q in ((.12, -.03, '#E5432D'), (.1, .08, '#6BB24A'), (.06, -.12, '#F0A52B'))]
        elif k == 1: cyl(.18, .05, (0, 0, .025), mat('#E8C98F', .8), parent=e); [box((.2, .05, .035), (-.02 + .02 * i, -.09 + .06 * i, .075), mat(['#9A5230', '#B4663A'][i % 2], .6), .014, (0, 0, .2 * i), e) for i in range(4)]
        else: cyl(.18, .05, (0, 0, .025), mat('#E8C98F', .8), parent=e); [box((.2, .05, .04), (-.05, -.08 + .055 * i, .075), mat(['#8A4425', '#A5562E'][i % 2], .5), .014, (0, 0, .12 * i), e) for i in range(4)]; ball(.075, (.1, .09, .1), mat('#FFFFFF', .5), (1, 1, .6), e, 2); ball(.05, (.13, -.05, .1), mat('#E5432D', .3), parent=e, sub=2); [ball(.045, (.06 + .04 * i, -.12, .09), mat('#58A83F', .8), (1.4, .8, .5), e, 2) for i in range(2)]
    elif sec == 'saglik':  # tüp standı → tahlil → sonuç raporu
        if k < 2:
            box((.5, .26, .05), (0, 0, 0), mat('#FFFFFF', .5), .015, parent=e); box((.5, .26, .025), (0, 0, .16), mat(c, .5), .01, parent=e); [box((.03, .24, .16), (s * .235, 0, .02), mat('#FFFFFF', .5), .008, parent=e) for s in (-1, 1)]
            for i in range(4):
                for j in (-.06, .06): cyl(.036, .26, (-.165 + i * .11, j, .05), mat('#DDF3FA' if k == 0 else ['#E5484D', '#F2B632', '#E5484D', '#8E6BBF'][i], .12), seg=12, parent=e); cyl(.04, .045, (-.165 + i * .11, j, .3), mat(['#E5484D', '#3568DC', '#F2B632', '#17A398'][i], .5), seg=12, parent=e)
        else: box((.4, .52, .03), (0, 0, 0), mat('#0D7A70', .6), .015, parent=e); box((.35, .45, .015), (0, -.015, .03), mat('#FFFFFF', .7), .005, parent=e); box((.14, .05, .04), (0, .225, .03), mat('#C3CCD0', .3, .7), .01, parent=e); [box((.25 - .05 * (i % 2), .025, .006), (-.02, .06 - .07 * i, .045), mat('#7E8B90', .6), .002, parent=e) for i in range(4)]; box((.12, .035, .012), (.08, .14, .045), mat('#17A398', .4), .003, parent=e); box((.035, .12, .0125), (.08, .1425 - .0425, .045), mat('#17A398', .4), .003, parent=e) if 0 else box((.035, .11, .0125), (.08, .14, .045), mat('#17A398', .4), .003, parent=e)
    else:  # yazılım: görev kartı
        q = ['#FFD666', '#7CC4F5', '#7BE0A8'][k]; box((.5, .4, .05), (0, 0, 0), mat(q, .6), .025, parent=e); box((.5, .09, .055), (0, .155, 0), mat(['#E8A317', '#2F7FD0', '#2FA362'][k], .5), .015, parent=e)
        [box((.34 - .08 * i, .035, .01), (-.05 - .04 * i, .05 - .075 * i, .05), mat('#33424A', .6), .003, parent=e) for i in range(2 + (k > 0))]
        if k == 1: torus(.06, .016, (.14, -.08, .06), mat('#2F5FD0', .4), parent=e)
        if k == 2: cyl(.085, .02, (.13, -.07, .05), mat('#FFFFFF', .5), seg=20, parent=e); box((.03, .11, .015), (.15, -.06, .07), mat('#2FA362', .4), .004, (0, 0, -.6), e); box((.03, .06, .015), (.1, -.085, .07), mat('#2FA362', .4), .004, (0, 0, .7), e)
    return e

# ------------------------------------------------------------ işleme
def isle(ad, kur, n=1, upp=100, W=3.2, H=3.2, tz=.5, samples=40, kareler=None, golge=True):
    """kur(k): sahneyi kurar. kareler verilirse her kare ayrı kurulur; yoksa anim ile n kare."""
    from PIL import Image
    pngs = []; px = (int(W * upp) // 2 * 2, int(H * upp) // 2 * 2); anc = None
    for k in range(n):
        if k == 0 or kareler:
            reset(); lib.ANIM.clear(); co = ortho_cam(px[0] / upp, (0, 0, tz), px, samples); kur(k)
            if golge:
                g = box((14, 14, .02), (0, 0, -.021), mat('#FFFFFF', 1), 0); g.is_shadow_catcher = True
        apply(k / n); bpy.context.view_layer.update(); p = f'{TMP}/{ad}-{k}.png'; bpy.context.scene.render.filepath = p; bpy.ops.render.render(write_still=True); pngs.append(p)
        a = w2c(bpy.context.scene, co, Vector((0, 0, 0))); anc = (a.x * px[0], (1 - a.y) * px[1])
    im = [Image.open(p).convert('RGBA') for p in pngs]
    def temiz(i):
        import numpy as np
        v = np.array(i).astype(np.float32); A = v[..., 3]; g = v[..., :3].max(2) < 14   # gölge pikselleri: yumuşat, ortam karartmasını kes
        A = np.where(g, np.clip((A - 20) * 255 / 235, 0, 255) * .62, np.where(A < 8, 0, A)); A[:3] = 0; A[-3:] = 0; A[:, :3] = 0; A[:, -3:] = 0; v[..., 3] = A; v[A == 0] = 0
        return Image.fromarray(v.clip(0, 255).astype(np.uint8), 'RGBA')
    im = [temiz(i) for i in im]; bb = [i.getbbox() for i in im]; x0, y0, x1, y1 = min(b[0] for b in bb) - 2, min(b[1] for b in bb) - 2, max(b[2] for b in bb) + 2, max(b[3] for b in bb) + 2
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(px[0], x1), min(px[1], y1); w, h = x1 - x0, y1 - y0
    if x0 == 0 or y0 == 0 or x1 == px[0] or y1 == px[1]: print('UYARI kesildi', ad)
    o = Image.new('RGBA', (w * n, h)); [o.paste(i.crop((x0, y0, x1, y1)), (k * w, 0)) for k, i in enumerate(im)]
    d = KOK + '/assets/ic/sprite'; os.makedirs(d, exist_ok=True); o.save(f'{d}/{ad}.webp', quality=86, method=6, alpha_quality=92)
    j = dict(w=w, h=h, n=n, ax=round((anc[0] - x0) / w, 4), ay=round((anc[1] - y0) / h, 4), upp=upp); yaz(KOK + '/src/ui/sim/sprites-arac.json', ad, j); print(ad, j, os.path.getsize(f'{d}/{ad}.webp') // 1024, 'KB', flush=True)

def yaz(p, ad, j):
    import fcntl; os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(TMP + '/kilit', 'w') as l:
        fcntl.flock(l, fcntl.LOCK_EX); d = json.load(open(p)) if os.path.exists(p) else {}; d[ad] = j
        t = p + '.tmp'; open(t, 'w').write('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k, v in sorted(d.items())) + '\n}\n'); os.replace(t, p)

ARABA = [('#D0402F', 'sedan'), ('#2F6FD0', 'hatch'), ('#F1F3F2', 'suv'), ('#F2B21C', 'spor')]
IS = {}
def _yon(ad, f, **k):
    for y, r in (('a', -pi / 2), ('y', 0)):
        def kur(_, r=r): setattr(f(), 'rotation_euler', (0, 0, r))
        IS[f'{ad}-{y}'] = (kur, k)
for i, (c, t) in enumerate(ARABA): _yon(f'araba-{i}', lambda c=c, t=t: otomobil(c, t), upp=110, W=3.4, H=3.2)
_yon('kamyon-0', lambda: kamyon(), upp=80, W=5.4, H=5); _yon('kamyon-1', lambda: tir(), upp=60, W=8, H=7); _yon('moto-0', lambda: moto(), upp=110, W=2.6, H=2.8); _yon('ucak-0', lambda: ucak(), upp=44, W=15, H=13, tz=1); _yon('forklift', lambda: istif(), upp=100, W=3.2, H=3.2)
for i in range(6):
    for y, r in (('a', 0), ('y', pi / 2)):
        def kur(_, i=i, r=r): setattr(isci(i), 'rotation_euler', (0, 0, r))
        IS[f'isci-{i}-{y}'] = (kur, dict(n=8, upp=100, W=1.7, H=2, samples=32))
IS['robot'] = (lambda _: setattr(robot(), 'scale', (1.25,) * 3), dict(n=12, upp=80, W=5, H=5, tz=.9, samples=32))
for s in COL: IS[f'urun-{s}'] = ((lambda k, s=s: setattr(urun(s, k), 'rotation_euler', (0, 0, -pi / 2 if s == 'otomotiv' else 0))), dict(n=3, kareler=True, upp=110 if s == 'otomotiv' else 130, W=3.4 if s == 'otomotiv' else 1.5, H=3.2 if s == 'otomotiv' else 1.6, tz=.5 if s == 'otomotiv' else .2))
IS['urun-otomotiv-y'] = (lambda k: urun('otomotiv', k), dict(n=3, kareler=True, upp=110, W=3.4, H=3.2))
if __name__ == '__main__':
    for ad in (sys.argv[1:] or IS):
        k, a = IS[ad]; isle(ad, k, **a)
