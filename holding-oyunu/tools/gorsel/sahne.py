import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from lib import *
COL = dict(gida='#E08A2E', tekstil='#C24178', mobilya='#9A6238', elektronik='#3568DC', otomotiv='#D0402F', kozmetik='#9555CC', tarim='#5B9C33', yapi='#62737D')
WALL, CREAM, DARK, SIGN = '#F6EFE2', '#E9DEC9', '#24403E', '#FFC42E'
pi = math.pi

def emblem(sec, loc, s=1, turn=True):
    """Sektörün çatı heykeli"""
    e = empty(loc, scale=s); c = COL[sec]
    if sec == 'gida':
        b = mat('#D98B3A', .5); ball(.5, (0, 0, .42), b, (1.5, .8, .8), e)
        for i in (-1, 0, 1): box((.09, .62, .1), (i * .34, 0, .74 - abs(i) * .07), mat('#F6D9A6', .7), .04, (0, i * .25, .35), e)
    elif sec == 'tekstil':
        prism(((-.3, 0), (.3, 0), (.3, .55), (.52, .42), (.68, .72), (.3, 1.0), (.14, 1.0), (0, .9), (-.14, 1.0), (-.3, 1.0), (-.68, .72), (-.52, .42), (-.3, .55)), .22, (0, 0, 0), mat(c, .6), .07, parent=e); ball(.13, (0, -.11, .55), mat(SIGN, .5), (1, .4, 1), e)
    elif sec == 'mobilya':
        m = mat('#D9634A', .7); box((1.3, .6, .32), (0, 0, .1), m, .1, parent=e); box((1.3, .22, .75), (0, .26, .1), m, .1, parent=e)
        for x in (-.62, .62): box((.24, .66, .52), (x, 0, .1), m, .1, parent=e)
        for x in (-.28, .28): box((.5, .46, .16), (x, -.05, .4), mat('#F0896F', .8), .06, parent=e)
    elif sec == 'elektronik':
        box((.72, .13, 1.3), (0, 0, 0), mat('#1D2A33', .25, .3), .09, parent=e); box((.6, .02, 1.08), (0, -.068, .1), mat('#4FC3F7', .2, emit=1.3), .01, parent=e)
        for i, k in enumerate(('#FFC42E', '#FF6B6B', '#7BE0B2', '#FFFFFF')): box((.18, .02, .18), (-.13 + .26 * (i % 2), -.08, .35 + .28 * (i // 2)), mat(k, .4, emit=.8), .008, parent=e)
    elif sec == 'otomotiv':
        g = empty((0, 0, .6), (pi / 2, 0, 0), e); cyl(.44, .22, (0, 0, -.11), mat('#C8D0D3', .3, .7), parent=g)
        for i in range(8): box((.2, .24, .22), (.5 * math.cos(i * TAU / 8), .5 * math.sin(i * TAU / 8), -.11), mat('#C8D0D3', .3, .7), .03, (0, 0, i * TAU / 8 + pi / 2), g)
        cyl(.2, .26, (0, 0, -.13), mat(c, .4), parent=g); spin(g, 1 / 8 * 2, 2) ; turn = False
    elif sec == 'kozmetik':
        box((.68, .4, .8), (0, 0, 0), mat('#D9A7F2', .08), .1, parent=e); box((.5, .3, .42), (0, -.06, .1), mat('#F7E6FF', .3), .04, parent=e); cyl(.13, .14, (0, 0, .8), mat('#F1C453', .25, .9), parent=e); cyl(.2, .26, (0, 0, .92), mat('#F1C453', .25, .9), parent=e)
    elif sec == 'tarim':
        cyl(.05, .7, (0, 0, 0), mat('#4F8F2F', .7), parent=e)
        for s_ in (-1, 1): ball(.4, (s_ * .34, 0, .82), mat('#7CC24A', .6), (1, .34, .5), e).rotation_euler = (0, -s_ * .55, 0)
        cyl(.34, .28, (0, 0, 0), mat('#C96F3B', .7), r2=.4, parent=e)
    else:
        b = mat('#C65B3A', .8)
        for r in range(3):
            for i in range(3 - r % 2): box((.42, .34, .2), (-.45 + .45 * i + (r % 2) * .225, 0, r * .23), b, .03, parent=e)
        cyl(.24, .16, (.0, 0, .72), mat(SIGN, .35), r2=.2, parent=e); cyl(.34, .04, (0, 0, .7), mat(SIGN, .35), parent=e)
    if turn: swing(e, .55, 1, 0, 2)
    return e

def goods(sec, x, y, s=1):
    """Kapı önü / avlu eşyası"""
    e = empty((x, y, 0), scale=s); pal = mat('#B98A56', .9)
    box((.8, .6, .1), (0, 0, 0), pal, .02, parent=e)
    if sec == 'gida':
        for i, (a, b, z) in enumerate([(-.2, .1, .1), (.2, .1, .1), (0, -.14, .1), (0, .06, .34)]): ball(.22, (a, b, z + .13), mat('#E8D3A4', .95), (1, .75, .62), e)
    elif sec == 'tekstil':
        for i, c in enumerate(['#E0568F', '#38A3A5', '#F2B632', '#5C6BC0', '#E76F51']): cyl(.11, .7, (-.35, -.2 + (i % 3) * .2 + (i // 3) * .1, .21 + (i // 3) * .19), mat(c, .8), rot=(0, pi / 2, 0), parent=e)
    elif sec == 'mobilya':
        for i in range(9): box((.8, .15, .07), (0, -.2 + (i % 3) * .2, .1 + (i // 3) * .1), mat(['#D9A066', '#C98B50', '#E3B27A'][i % 3], .8), .01, parent=e)
    elif sec == 'elektronik':
        for i, (a, b, z) in enumerate([(-.2, .12, .1), (.2, .12, .1), (-.2, -.14, .1), (.2, -.14, .1), (0, 0, .4)]): box((.34, .24, .28), (a, b, z), mat('#C99C67', .85), .02, parent=e); box((.1, .245, .285), (a, b, z), mat('#3568DC', .5), .004, parent=e)
    elif sec == 'otomotiv':
        for i in range(3): torus(.2, .085, (-.2, 0, .18 + i * .16), mat('#22282B', .9), parent=e); torus(.2, .085, (.24, .05, .18 + i * .16), mat('#22282B', .9), parent=e) if i < 2 else None
    elif sec == 'kozmetik':
        for i, c in enumerate(['#F4A6C6', '#B98AE0', '#8FD3C8', '#F7D070', '#F4A6C6', '#B98AE0']): cyl(.09, .26, (-.26 + (i % 3) * .26, -.12 + (i // 3) * .26, .1), mat(c, .2), parent=e); cyl(.045, .1, (-.26 + (i % 3) * .26, -.12 + (i // 3) * .26, .36), mat('#F1C453', .3, .8), parent=e)
    elif sec == 'tarim':
        for a in (-.2, .2):
            box((.36, .5, .24), (a, 0, .1), mat('#C08D55', .9), .02, parent=e)
            for i in range(6): ball(.09, (a - .09 + (i % 2) * .18, -.16 + (i // 2) * .16, .36), mat('#E5432D' if a < 0 else '#F0A52B', .4), sub=2, parent=e)
    else:
        for i in range(12): box((.24, .17, .12), (-.26 + (i % 3) * .26, -.1 + (i // 3 % 2) * .19, .1 + (i // 6) * .13), mat('#C65B3A' if i % 2 else '#B34F31', .85), .012, parent=e)
    return e

def sidewalk_road(w, y_road, depth_back):
    """Zemin: çim, kaldırım, iki şeritli yol"""
    box((w * 3, w * 3, .5), (0, 0, -.62), mat('#8FC57A', 1.), 0)
    box((w * 3, 2.7, .06), (0, y_road, -.13), mat('#56636A', .95), 0)
    n = int(w * 1.6)
    for i in range(-n, n + 1): box((.5, .06, .01), (i * 1.0, y_road, -.07), mat('#E9EEF0', .8), 0)
    box((w * 3, .75, .1), (0, y_road + 1.72, -.12), mat('#D8D3C8', .9), .02); box((w * 3, .08, .12), (0, y_road + 1.36, -.12), mat('#F4F1EA', .9), .015)
    box((w * 3, .6, .1), (0, y_road - 1.65, -.12), mat('#D8D3C8', .9), .02)

def traffic(sec, stage, y_road, half):
    c = COL[sec]; L = half * 2.1; lanes = [(y_road - .65, 1), (y_road + .65, -1)]; rnd = random.Random(stage * 7 + len(sec))
    fleet = [[('car', '#E9EDEE'), ('car', c)], [('truck', c), ('car', '#F2B632')], [('truck', c), ('truck', SIGN), ('car', '#4B8F8C')], [('truck', c), ('truck', SIGN), ('truck', c), ('car', '#E9EDEE')], [('truck', c), ('car', '#D8574A'), ('truck', SIGN), ('truck', c)], [('truck', c), ('truck', SIGN), ('car', '#4B8F8C'), ('truck', c), ('car', '#F2B632')]][stage]
    for i, (k, col) in enumerate(fleet):
        y, d = lanes[i % 2]; turns = round(L / (TAU * .14) / 2)
        o = car(col, k=turns) if k == 'car' else truck(col, '#FBFBF7' if col != SIGN else '#0D3F3D', k=turns, stripe=c if col != SIGN else SIGN)
        o.rotation_euler[2] = 0 if d > 0 else pi; path_x(o, -d * L / 2, d * L / 2, y, 1, (i // 2) / max(1, math.ceil(len(fleet) / 2)) + (i % 2) * .37 + rnd.random() * .1, face=False); o.location[2] = -.07

def walkers(y, half, n, seed=0):
    rnd = random.Random(seed); cols = ['#E4572E', '#2A9D8F', '#F2B632', '#5C6BC0', '#D65C94', '#F7F3EA']
    for i in range(n):
        x = -half * .8 + 1.6 * half * (i + rnd.random() * .6) / n; d = 1.1 + rnd.random() * .5
        p = person((x, y, -.02), cols[(i + seed) % 6], pants=['#2F4858', '#6B4E3D', '#39424E'][i % 3], skin=i + seed, hair=i, walk=4, ph=rnd.random()); patrol(p, (x - d / 2, y - .08 + rnd.uniform(-.07, .07), 0), (x + d / 2, y - .08, 0), rnd.random())

def awning(x, y, z, w, c, n=9):
    for i in range(n): box((w / n, .75, .05), (x + (i - (n - 1) / 2) * w / n, y - .3, z), mat(c if i % 2 == 0 else '#FFFFFF', .7), .015, (.42, 0, 0)); ball(w / n / 2, (x + (i - (n - 1) / 2) * w / n, y - .64, z - .14), mat(c if i % 2 == 0 else '#FFFFFF', .7), (1, .25, .8), sub=2)

def gable(x, y, z, w, d, h, c):
    o = .18; prism(((-w / 2, 0), (w / 2, 0), (0, h)), d, (x, y, z), mat(WALL, .8), .0)
    L = math.hypot(w / 2 + o, h * (w / 2 + o) / (w / 2)); a = math.atan2(h, w / 2)
    for s in (-1, 1): box((L, d + .3, .1), (x + s * (w / 4 + o / 2), y, z + h / 2 - h * o / w + .02), mat(c, .7), .03, (0, s * a, 0))

def saw(x, y, z, n, w, d, c, h=.7):
    for i in range(n):
        X = x + (i - n / 2) * w; prism(((0, 0), (w, 0), (0, h)), d, (X, y, z), mat(c, .6), .02); box((.06, d * .86, h * .62), (X - .02, y, z + .13), mat('#8CC3D4', .08, .1), .01)

def chimney(x, y, z, h, c, s=1):
    cyl(.24 * s, h, (x, y, z), mat('#D8CBB6', .8), r2=.18 * s); cyl(.205 * s, .22, (x, y, z + h - .42), mat(c, .6)); cyl(.21 * s, .07, (x, y, z + h - .04), mat('#8A7F70', .8)); smoke(x, y, z + h, 1.0 * s)

def belt(x0, x1, y, z, sec, n=5):
    """Yürüyen bant: ürünler kesintisiz kayar"""
    L = x1 - x0; box((L, .5, .14), ((x0 + x1) / 2, y, z), mat('#37464A', .6), .04); box((L, .42, .03), ((x0 + x1) / 2, y, z + .13), mat('#1E2729', .9), .005)
    for i in range(max(2, int(L / 1.1)) + 1): cyl(.035, z + .02, (x0 + .15 + i * (L - .3) / max(2, int(L / 1.1)), y, 0), mat('#7D8A8D', .4, .5), seg=10)
    for i in range(n):
        o = product(sec, (0, y, z + .16)) 
        def f(t, o=o, i=i):
            u = ((t * 2 + i) / n) % 1; o.location[0] = x0 + .12 + (L - .24) * u; k = min(1, u * 12, (1 - u) * 12) * .85; o.scale = (k + .001,) * 3
        anim(f)

def product(sec, loc):
    e = empty(loc); c = COL[sec]
    if sec == 'gida': ball(.17, (0, 0, .1), mat('#D98B3A', .5), (1.35, .85, .75), e)
    elif sec == 'tekstil': box((.34, .3, .1), (0, 0, 0), mat('#E0568F', .8), .03, parent=e); box((.34, .3, .1), (0, 0, .1), mat('#38A3A5', .8), .03, parent=e)
    elif sec == 'mobilya': box((.32, .3, .05), (0, 0, .18), mat('#D9A066', .7), .015, parent=e); box((.32, .05, .3), (0, .13, .2), mat('#D9A066', .7), .015, parent=e); [cyl(.02, .18, (a, b, 0), mat('#8A5A34', .8), seg=8, parent=e) for a in (-.12, .12) for b in (-.1, .1)]
    elif sec == 'elektronik': box((.22, .34, .04), (0, 0, .02), mat('#1D2A33', .2), .015, parent=e); box((.18, .28, .01), (0, 0, .06), mat('#4FC3F7', .2, emit=1), .003, parent=e)
    elif sec == 'otomotiv': torus(.13, .055, (0, 0, .06), mat('#22282B', .9), parent=e); cyl(.07, .1, (0, 0, .01), mat('#C8D0D3', .3, .7), seg=14, parent=e)
    elif sec == 'kozmetik': cyl(.1, .22, (0, 0, 0), mat('#B98AE0', .15), parent=e); cyl(.05, .1, (0, 0, .22), mat('#F1C453', .3, .8), parent=e)
    elif sec == 'tarim': cyl(.11, .24, (0, 0, 0), mat('#D8412F', .3), parent=e); cyl(.112, .1, (0, 0, .07), mat('#F7F3EA', .5), parent=e); cyl(.105, .02, (0, 0, .24), mat('#C8D0D3', .3, .7), parent=e)
    else: [box((.17, .24, .1), (a, 0, z), mat('#C65B3A', .85), .012, parent=e) for a in (-.1, .1) for z in (0, .11)]
    return e

def tower(x, y, w, d, floors, c, seed=0, body=WALL, fh=.62, cols=4, crown=True):
    h = floors * fh; box((w, d, h), (x, y, 0), mat(body, .6), .06); window_wall(x, y - d / 2, .12, w * .9, h - .1, cols, floors, seed=seed); window_wall(x - w / 2, y, .12, d * .9, h - .1, max(2, int(cols * d / w)), floors, seed=seed + 1, face='x')
    if crown: box((w + .12, d + .12, .2), (x, y, h), mat(c, .5), .05)
    return h

def silo(x, y, h, c, r=.45): cyl(r, h, (x, y, 0), mat('#E4E8E6', .35, .3)); cyl(r * 1.02, .4, (x, y, 0), mat('#C6CDCB', .35, .3), r2=.02) if 0 else None; cyl(r * 1.03, .35, (x, y, h), mat('#C6CDCB', .35, .3), r2=.05); cyl(r * 1.015, .2, (x, y, h * .72), mat(c, .5))

def crane(x, y, h, s=1):
    m = mat('#F2B632', .45); e = empty((x, y, 0)); box((.16, .16, h), (0, 0, 0), m, .02, parent=e); top = empty((0, 0, h), (0, 0, .4), e); box((3.2 * s, .14, .16), (.9 * s, 0, 0), m, .02, parent=top); box((.5, .3, .32), (-.62 * s, 0, -.1), mat('#59676B', .7), .04, parent=top); box((.34, .3, .36), (0, -.02, -.36), mat('#22343B', .15), .04, parent=top)
    hook = empty((1.9 * s, 0, 0), parent=top); cyl(.012, 1.2, (0, 0, -1.2), mat('#2C3638'), seg=6, parent=hook); box((.5, .3, .22), (0, 0, -1.42), mat('#C65B3A', .8), .03, parent=hook); swing(top, .5, 1, 0, 2); bob(hook, .25, 1, .25, 2)

def greenhouse(x, y, w, d):
    g = mat('#CDEBF0', .05, alpha=.32); fr = mat('#FFFFFF', .5)
    box((w, d, .85), (x, y, 0), g, .0); prism(((-w / 2, 0), (w / 2, 0), (0, .55)), d, (x, y, .85), g, .0)
    for i in range(5):
        Y = y - d / 2 + i * d / 4
        for s in (-1, 1): box((.05, .05, .85), (x + s * w / 2, Y, 0), fr, .01); box((math.hypot(w / 2, .55), .05, .05), (x + s * w / 4, Y, 1.1), fr, .01, (0, s * math.atan2(.55, w / 2), 0))
    box((.06, d, .06), (x, y, 1.38), fr, .01)
    for i in range(3):
        for j in range(int(d / .4)): X, Y = x - w / 3 + i * w / 3, y - d / 2 + .25 + j * .4; ball(.15, (X, Y, .2), mat('#5FAE43', .8), (1, 1, 1.2), sub=2); ball(.05, (X - .05, Y - .1, .28), mat('#E5432D', .4), sub=1)

def fields(x, y, w, d):
    box((w, d, .06), (x, y, -.1), mat('#8A5F3C', 1.), .02)
    for i in range(int(w / .4)):
        for j in range(int(d / .34)): ball(.12, (x - w / 2 + .22 + i * .4, y - d / 2 + .2 + j * .34, .0), mat('#5FAE43' if i % 2 else '#79BE4E', .9), (1, 1, .8), sub=1)

def shop(sec):
    c = COL[sec]; Y = .6
    box((4.2, 2.6, 2.1), (0, Y + .3, 0), mat(WALL, .8), .06); box((4.4, 2.8, .16), (0, Y + .3, 2.1), mat(c, .6), .05); box((4.2, 2.4, .1), (0, Y + .3, 2.2), mat('#D8CFBD', .9), .03)
    box((4.24, 2.64, .35), (0, Y + .3, 0), mat('#8B7D6B', .85), .03)
    f = Y - 1.0
    box((2.1, .1, 1.05), (-.75, f, .42), mat(DARK, .5), .03); box((1.94, .12, .9), (-.75, f, .5), mat('#FFE3A3', .3, emit=.9), .01)
    for i in range(3): o = product(sec, (-1.35 + i * .6, f - .1, .55)); o.scale = (1.35,) * 3
    box((2.0, .24, .08), (-.75, f - .08, .44), mat('#A87848', .8), .02)
    box((.86, .1, 1.45), (1.15, f, .04), mat(DARK, .5), .03); box((.66, .12, .8), (1.15, f, .56), mat('#7FB4C3', .1), .02); ball(.04, (1.45, f - .07, .72), mat('#F1C453', .3, .9), sub=2)
    awning(0, f, 1.72, 4.0, c, 11); box((2.7, .12, .56), (.55, f - .1, 2.2), mat(DARK, .5), .05); [cyl(.03, .3, (.55 + a, f + .02, 2.1), mat(DARK, .5), seg=8) for a in (-1, 1)]
    text({'gida': 'FIRIN', 'tekstil': 'TERZİ', 'mobilya': 'MARANGOZ', 'elektronik': 'TELEFONCU', 'otomotiv': 'OTO TAMİR', 'kozmetik': 'SABUNCU', 'tarim': 'KÖY SERASI', 'yapi': 'NALBUR'}[sec], .4, (.55, f - .18, 2.47), mat('#FFD25A', .6, emit=.25))
    emblem(sec, (-1.25, Y + .5, 2.3), .95); box((.5, .5, .3), (1.3, Y + .8, 2.28), mat('#9AA5A5', .6), .04)
    if sec == 'gida': chimney(1.7, Y + 1.0, 2.2, 1.0, c, .8)
    w = person((.25, f - .55, 0), '#FFFFFF', .15, skin=0, apron=c, hair=1, wave=True, ph=.1)
    p = person((-1.0, f - .75, 0), '#2A9D8F', pi - .3, skin=2, hair=3, ph=.4); p2 = person((-1.45, f - .72, 0), '#F2B632', pi + .2, skin=1, hair=0, scale=.78, ph=.7)
    goods(sec, 2.6, f - .1, .95); lamp(-2.7, f - .5)
    if sec == 'tarim': greenhouse(4.3, 1.4, 2.2, 3.0); fields(-4.3, 1.0, 2.6, 3.0)
    elif sec == 'otomotiv': o = car('#4B8F8C', k=0); o.location = (3.9, .3, 0); o.rotation_euler[2] = -.9; tree(-3.7, 1.4)
    elif sec == 'yapi': goods('yapi', 3.6, .3, 1.1); goods('mobilya', 3.4, 1.5, 1.1); tree(-3.7, 1.4)
    else: tree(3.7, 1.2, 1.15, ph=.3); tree(-3.7, 1.4, 1.25)
    tree(-5.2, 2.6, 1.3, 1); tree(5.6, 2.9, 1.2, 1); bush(-2.6, .2, 1, flower='#F4A6C6'); bush(3.1, 2.4, 1.2)

def atolye(sec):
    c = COL[sec]; Y = 1.0; f = -.7
    box((6.0, 3.4, 1.9), (0, Y, 0), mat(WALL, .8), .06); gable(0, Y, 1.9, 6.0, 3.4, 1.1, c); box((6.06, 3.46, .35), (0, Y, 0), mat('#8B7D6B', .85), .03)
    chimney(2.1, Y + .9, 2.0, 1.9, c)
    box((2.2, .1, 1.5), (-1.5, f, .02), mat('#3B2F26', .8), .02); box((2.3, .14, .16), (-1.5, f - .01, 1.5), mat(c, .5), .03)
    for i in range(3): box((.66, .05, .05), (-2.2 + i * .7, f - .05, 1.35), mat('#FFE3A3', emit=3), .01)
    belt(-2.35, 1.0, f - .62, .42, sec, 5); sundurma(-2.6, .75, f, c, 1.66, .86)
    window_wall(1.5, f, .7, 2.2, .8, 3, 1, lit=.6, seed=3); emblem(sec, (0, f + .1, 2.95), .8); 
    box((2.0, .1, .5), (0, f - .02, 1.98), mat(DARK, .5), .04); text('İMALATHANE', .32, (0, f - .09, 2.23), mat('#FFD25A', .6, emit=.25))
    person((-1.7, f - .15, 0), '#2A6F97', 0, hat=SIGN, ph=.1); person((-.2, f - .15, 0), '#2A6F97', 0, hat=SIGN, skin=1, ph=.5)
    q = person((0, 0, 0), '#E4572E', hat='#FFFFFF', skin=3, walk=4); patrol(q, (1.75, f - .65, 0), (3.0, f - .45, 0))
    goods(sec, 3.7, -.3, 1.05); goods(sec, 3.8, .7, 1.05); fl = forklift(load='#C99C67'); fl.location = (4.6, .9, 0); swing_move(fl, 1, .45, .0)
    tree(-4.0, .4, 1.2); tree(-4.6, 1.9, 1.4, 1, .4); tree(5.9, 2.7, 1.4, 1); tree(-3.9, 3.0, 1.2, 1); lamp(-3.3, f - .3); bush(-3.4, -.1, 1.1, flower='#F7D070')
    if sec == 'tarim': fields(-6.6, .8, 2.8, 4); greenhouse(7.5, 1.2, 2.4, 3.4)
    if sec == 'yapi': crane(-5.2, 3.4, 4.2)

def swing_move(o, axis, amp, ph): bob(o, amp, 1, ph, axis)

def sundurma(x0, x1, f, c, z=1.62, d=.98):
    """Bandın üstünü örten camlı sundurma: ürün açıkta, yağmur altında kalmaz"""
    w, X = x1 - x0, (x0 + x1) / 2; box((w, d, .05), (X, f - d / 2, z), mat('#CDEBF0', .05, alpha=.4), 0); box((w + .1, .09, .13), (X, f - d, z - .05), mat(c, .5), .02)
    for i in range(4): x = x0 + i * w / 3; box((.06, d, .08), (x, f - d / 2, z - .02), mat('#FFFFFF', .5), .01)
    for x in (x0, x1): cyl(.045, z, (x, f - d + .05, 0), mat('#FFFFFF', .5), seg=10)

def fabrika(sec, x=0, small=False):
    c = COL[sec]; Y = 1.5; f = -.5
    box((8.4, 4.0, 1.9), (x, Y, 0), mat(WALL, .8), .06); box((8.46, 4.06, .22), (x, Y, 1.72), mat(c, .55), .03); box((8.46, 4.06, .35), (x, Y, 0), mat('#8B7D6B', .85), .03); saw(x, Y, 1.92, 6, 1.4, 3.8, c, .85)
    chimney(x + 3.3, Y + 2.6, 0, 4.7, c, 1.25); chimney(x + 2.4, Y + 2.7, 0, 4.1, c, 1.1)
    window_wall(x - 2.6, f, .62, 3.0, .85, 5, 1, seed=1, lit=.6)
    for i in range(2):
        X = x + .6 + i * 1.7; box((1.3, .1, 1.35), (X, f, .02), mat('#3B2F26', .8), .02); box((1.4, .3, .12), (X, f - .12, 1.38), mat(SIGN, .5), .03)
    goods(sec, x + 3.3, f - .5, 1.05)
    return f

def fabrika_sahne(sec):
    f = fabrika(sec); c = COL[sec]
    belt(-3.9, -.3, f - .75, .42, sec, 6); sundurma(-4.1, -.35, f, c); emblem(sec, (-4.9, 1.2, 1.35), 1.15); cyl(.55, 1.35, (-4.9, 1.2, 0), mat('#D8CBB6', .8)); 
    for i in range(3): person((-3.4 + i * 1.2, f - .3, 0), '#2A6F97', 0, hat=SIGN, skin=i, ph=i * .3)
    a = forklift(load='#C99C67'); swing_x(a, 1.3, .7, f - .62)
    q = person((0, 0, 0), '#E4572E', hat='#FFFFFF', skin=3, walk=4); patrol(q, (4.05, f - .75, 0), (5.35, f - .75, 0), .2)
    goods(sec, 5.0, .4, 1.1); goods(sec, 5.1, 1.5, 1.1); silo(-6.6, 2.4, 2.6, c, .6); silo(-5.4, 3.0, 2.6, c, .6)
    tree(-6.9, .4, 1.4); tree(6.6, 1.0, 1.4, ph=.4); tree(7.3, 2.8, 1.6, 1); tree(-8.2, 2.2, 1.6, 1); lamp(-5.9, f - .6); lamp(5.9, f - .6); bush(-5.8, -.2, 1.2, flower='#F4A6C6')
    extras(sec, 9.5)

def swing_x(o, x, amp, y):
    o.location = (x, y, 0)
    def f_(t): o.location[0] = x + amp * math.sin(TAU * t)
    anim(f_)

def extras(sec, X):
    if sec == 'tarim': fields(-X - .6, 1.6, 3.6, 5); greenhouse(X, 1.8, 2.8, 4.4)
    if sec == 'yapi': crane(X - 1.0, 4.0, 5.2, 1.2)
    if sec == 'otomotiv':
        for i in range(3): o = car(['#D0402F', '#3568DC', '#F2B632'][i], k=0); o.location = (X - 1.5, .1 + i * 1.0, 0)

def entegre(sec):
    c = COL[sec]; f = fabrika(sec, -1.5)
    belt(-5.4, -1.8, f - .75, .42, sec, 6); sundurma(-5.6, -1.85, f, c)
    h = tower(5.6, 1.9, 3.0, 2.8, 6, c, 5, body='#E9E2D3'); emblem(sec, (5.6, 1.9, h + .2), 1.35)
    for i in range(3): silo(-7.4, 1.2 + i * 1.35, 3.2, c, .6)
    cyl(.07, 1.4, (-6.8, 1.6, 2.6), mat('#B7C0C2', .3, .6), rot=(0, pi / 2, 0)); cyl(.07, 1.4, (-6.8, 2.6, 2.2), mat('#B7C0C2', .3, .6), rot=(0, pi / 2, 0))
    for i in range(4): person((-5.0 + i * 1.0, f - .3, 0), '#2A6F97', 0, hat=SIGN, skin=i, ph=i * .3)
    a = forklift(load='#C99C67'); swing_x(a, -.2, .7, f - .62); b = forklift(load='#8FB8C4'); swing_x(b, 8.75, .5, .5)
    for i in range(3): goods(sec, 8.4, 1.4 + i * .95, 1.05)
    q = person((0, 0, 0), '#F7F3EA', walk=4, pants='#22303C'); patrol(q, (4.3, -.6, 0), (6.2, -.6, 0), .3)
    containers(2.9, 5.6, 6); tree(3.4, -.2, 1.2); tree(7.2, -.35, 1.1, ph=.5); tree(-9.3, 1.0, 1.6); tree(-9.6, 3.2, 1.8, 1); tree(10.9, .6, 1.5, 1); tree(10.8, 3.6, 1.8, 1); lamp(-6.6, -1.1); lamp(3.0, -1.1); lamp(8.6, -1.1); extras(sec, 13)

def containers(x, y, n, h=2):
    for i in range(n): box((1.5, .66, .62), (x + (i % 3) * 1.62, y, (i // 3) * .64), mat(['#D0402F', '#2A7F9E', '#F2B632', '#3E8E5A', '#E07B39', '#5C6BC0'][i % 6], .6), .02)

def grup(sec):
    c = COL[sec]; f = fabrika(sec, -5.2)
    belt(-9.1, -5.6, f - .75, .42, sec, 6); sundurma(-9.3, -5.55, f, c)
    h = tower(2.4, 2.0, 3.2, 3.0, 11, c, 2, body='#234A4C'); emblem(sec, (2.4, 2.0, h + .2), 1.6); tower(5.9, 2.5, 3.2, 3.4, 6, c, 8, body='#EDE6D8'); tower(9.3, 2.1, 2.8, 2.8, 4, c, 4, body='#D8CBB6')
    box((2.4, 1.2, .12), (2.4, .1, 1.0), mat(c, .5), .04); [cyl(.05, 1.0, (2.4 + s, -.35, 0), mat('#C8D0D3', .3, .7), seg=10) for s in (-1, 1)]
    fountain(5.8, -.35)
    for i in range(4): person((-8.6 + i * 1.0, f - .3, 0), '#2A6F97', 0, hat=SIGN, skin=i, ph=i * .3)
    a = forklift(load='#C99C67'); swing_x(a, -3.9, .7, f - .62)
    for i, (x0, x1) in enumerate([(1.2, 3.4), (7.4, 9.6), (3.8, 4.9)]): q = person((0, 0, 0), ['#F7F3EA', '#D65C94', '#2A9D8F'][i], walk=4, pants='#22303C', skin=i); patrol(q, (x0, -1.2 if i == 1 else -.75, 0), (x1, -1.2 if i == 1 else -.75, 0), i * .3)
    for i in range(3): silo(-11.0, 1.0 + i * 1.35, 3.4, c, .6)
    containers(-9.5, 6.6, 6); containers(-4.5, 6.8, 6)
    for x, y, k in [(-12.8, 1, 0), (-13, 3.4, 1), (11.8, .2, 0), (12.6, 2.4, 1), (12.2, 5, 1), (.2, -.2, 0), (7.7, -.2, 0), (0, 5.6, 1), (4.2, 6, 1), (8, 5.8, 1)]: tree(x, y, 1.45, k, x)
    for x in (-10, -2.0, 4.4, 10.6): lamp(x, -1.15)
    extras(sec, 16.5)

def fountain(x, y):
    cyl(.85, .22, (x, y, 0), mat('#EDE6D8', .7)); cyl(.74, .02, (x, y, .22), mat('#6CC4DA', .05)); cyl(.12, .5, (x, y, .2), mat('#EDE6D8', .7)); w = mat('#D4F3FA', .1, emit=.25)
    for i in range(18):
        o = ball(.045, (x, y, .7), w, sub=1)
        def g(t, o=o, i=i):
            u = (t * 2 + i / 18 * 3) % 1; a = i * 2.4; o.location = (x + .55 * u * math.cos(a), y + .55 * u * math.sin(a), .72 + 1.5 * u - 2.0 * u * u)
        anim(g)

def kuresel(sec):
    c = COL[sec]; f = fabrika(sec, -8.6); belt(-12.4, -9.0, -1.25, .42, sec, 6); sundurma(-12.6, -8.95, f, c)
    h = tower(1.6, 2.6, 3.8, 3.4, 18, c, 2, body='#1D4547'); box((2.6, 2.3, .8), (1.6, 2.6, h + .2), mat('#1D4547', .5), .08); emblem(sec, (1.6, 2.6, h + 1.0), 2.1)
    tower(-2.4, 3.2, 3.0, 3.0, 11, c, 6, body='#EDE6D8'); tower(5.6, 3.0, 3.2, 3.2, 13, c, 9, body='#C9D9DA'); tower(9.3, 2.6, 3.2, 3.2, 8, c, 12, body='#EDE6D8'); tower(12.8, 3.2, 2.6, 3.0, 5, c, 1, body='#D8CBB6'); tower(-4.6, 7.6, 3.0, 3.0, 9, c, 21, body='#C9D9DA'); tower(4.0, 8.0, 3.4, 3.0, 12, c, 23, body='#D8CBB6')
    fountain(1.6, -.05); helipad(9.3, 2.6, 8 * .62 + .2)
    for i in range(7): x = -4.0 + i * 2.1; q = person((0, 0, 0), ['#F7F3EA', '#D65C94', '#2A9D8F', '#F2B632', '#5C6BC0'][i % 5], walk=4, pants='#22303C', skin=i, hair=i); patrol(q, (x, -1.42 + (i % 2) * .1, 0), (x + 1.6, -1.42 + (i % 2) * .1, 0), i * .27)
    for x in (-13, -5.8, -1.4, 4.6, 8, 12): lamp(x, -1.02)
    for x, y, k in [(-14.6, 1, 0), (-15.4, 3.5, 1), (-.8, -.2, 0), (4.0, -.2, 0), (7.4, -.1, 0), (11.2, -.2, 0), (14.8, .4, 0), (15.4, 3, 1), (-4.4, .3, 0)]: tree(x, y, 1.6, k, x)
    containers(-13.2, 6.8, 6); extras(sec, 19)

def helipad(x, y, z):
    cyl(1.2, .06, (x, y, z), mat('#4D5B60', .9)); torus(1.0, .04, (x, y, z + .07), mat('#FFFFFF', .8)); e = empty((x, y, z + 1.0), (0, 0, .7)); ball(.42, (0, 0, .2), mat('#F7F3EA', .25), (1.45, .8, .85), e); ball(.3, (.32, 0, .24), mat('#22343B', .05), (1, .85, .75), e); box((1.0, .1, .12), (-.95, 0, .2), mat('#F7F3EA', .3), .03, parent=e); box((.2, .04, .4), (-1.4, 0, .22), mat('#D0402F', .4), .02, parent=e)
    r = empty((0, 0, .62), parent=e)
    for i in range(3): box((2.4, .09, .02), (0, 0, 0), mat('#39474A', .5), .004, (0, 0, i * pi / 3), r)
    spin(r, 7); bob(e, .18, 1); swing(e, .12, 1, .2, 2)

FRAME = {0: (10.4, (.1, -.35, .95)), 1: (13.4, (.1, -.2, 1.2)), 2: (17.6, (-.3, .1, 1.6)), 3: (22.5, (.2, .3, 2.0)), 4: (27.5, (-.6, .6, 3.0)), 5: (34.5, (0, 1.4, 5.2))}
LOT = {0: (5.4, 4.0, .5), 1: (8.4, 5.4, .9), 2: (12.6, 6.6, 1.2), 3: (19.5, 7.6, 1.8), 4: (25.5, 8.6, 2.4), 5: (31, 11, 3.2)}
def house(x, y, c, s=1):
    e = empty((x, y, 0), scale=s); box((2.2, 2.0, 1.4), (0, 0, 0), mat(WALL if int(x) % 2 else '#F3DFC1', .8), .05, parent=e)
    prism(((-1.3, 0), (1.3, 0), (0, .95)), 2.3, (0, 0, 1.4), mat(c, .7), .04, parent=e)
    for a in (-.6, .55): box((.5, .06, .5), (a, -1.0, .6), mat('#FFFFFF', .6), .01, parent=e); box((.4, .08, .4), (a, -1.0, .65), mat('#FFD98A' if a > 0 else '#76ABBC', .2, emit=.8 if a > 0 else 0), .01, parent=e)
    box((.36, .06, .85), (0, -1.0, 0), mat('#8A5A34', .7), .02, parent=e); box((.26, .26, .7), (.6, .4, 1.7), mat('#B5654A', .8), .02, parent=e)
BUILD = [shop, atolye, fabrika_sahne, entegre, grup, kuresel]
def build(sec, stage):
    reset(); ANIM.clear(); w, target = FRAME[stage]; yr = -3.55
    BUILD[stage](sec); sidewalk_road(w, yr, 8); traffic(sec, stage, yr, w * .62); walkers(yr + 1.72, w * .42, 2 + stage, stage + len(sec))
    lw, ld, ly = LOT[stage]; box((lw, ld, .06), (0, ly - .2, -.1), mat('#DDD3C2', .95), .02)
    for i in range(int(lw) + 1): box((.03, ld, .01), (-lw / 2 + i * lw / int(lw), ly - .2, -.045), mat('#CABFAC', .95), 0)
    hc = ['#C65B4A', '#4B8F8C', '#D9A23B', '#7A6FB0', '#B5654A']; n = 3 + stage
    for i in range(n):
        x = -w * .62 + i * w * 1.24 / (n - 1); house(x, (5.2, 6.6, 8.2, 9.6, 12, 16)[stage] + (i % 2) * 1.3, hc[i % 5], 1 + .12 * (i % 3))
    rnd = random.Random(9)
    for i in range(14): X, Yy = rnd.uniform(-w * .8, w * .8), rnd.choice([rnd.uniform(yr - 6, yr - 2.6), rnd.uniform(3, 14)]); cyl(rnd.uniform(.6, 1.6), .02, (X, Yy, -.13 + i * .0012), mat('#A3D08A' if i % 2 else '#84BC70', 1.), seg=24, bevel=0)
    for i in range(10 + stage * 6):
        x = rnd.uniform(-w, w); y = rnd.uniform((7.4, 9, 11, 13, 15, 19)[stage], 14 + w * .8); tree(x, y, rnd.uniform(1.2, 1.9), rnd.randint(0, 1), rnd.random())
    for i in range(8): bush(rnd.uniform(-w * .7, w * .7), yr - 2.4 - rnd.random(), 1.1, flower=rnd.choice([None, '#F4A6C6', '#F7D070', '#FFFFFF']))
    stage_world(w, target)

if __name__ == '__main__':
    import time
    out = sys.argv[1]
    for a in sys.argv[2:]:
        p = a.split(':'); t = time.time(); build(p[0], int(p[1]))
        if len(p) > 2: render_loop(f'{out}/{p[0]}-{p[1]}', only=[int(x) for x in p[2].split(',')])
        else: render_loop(f'{out}/{p[0]}-{p[1]}')
        print(a, 'sn', round(time.time() - t, 1), flush=True)
