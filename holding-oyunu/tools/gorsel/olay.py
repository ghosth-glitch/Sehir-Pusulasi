import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from sahne import *
G = lambda: mat('#FFC02E', .28, .35)
def coin(loc, r=.3, rot=(0, 0, 0), parent=None, h=.09):
    e = empty(loc, rot, parent); cyl(r, h, (0, 0, 0), G(), seg=36, bevel=.02, parent=e); cyl(r * .74, h * 1.12, (0, 0, -h * .06), mat('#F0A41C', .35, .3), seg=36, bevel=.01, parent=e); return e
def cash(loc, rot=0, parent=None, s=1):
    e = empty(loc, (0, 0, rot), parent, s); box((.8, .4, .2), (0, 0, 0), mat('#69B578', .8), .03, parent=e); box((.2, .41, .21), (0, 0, -.004), mat('#F4F1E4', .7), .01, parent=e); cyl(.1, .01, (.27, 0, .2), mat('#3E8E5A', .8), parent=e, bevel=0); cyl(.1, .01, (-.27, 0, .2), mat('#3E8E5A', .8), parent=e, bevel=0); return e
def disc(c, r=1.75): cyl(r, .16, (0, 0, -.16), mat(c, .8), seg=64, bevel=.06); cyl(r * .93, .02, (0, 0, 0), mat(c, .9), seg=64, bevel=0)
def desk(loc, parent=None): box((1.6, .7, .1), (loc[0], loc[1], .55), mat('#A8683C', .5), .03, parent=parent); box((.12, .6, .55), (loc[0] - .65, loc[1], 0), mat('#7F4C2A', .6), .02, parent=parent); box((.12, .6, .55), (loc[0] + .65, loc[1], 0), mat('#7F4C2A', .6), .02, parent=parent)
def paper(loc, rot=(0, 0, 0), s=1, red=False, parent=None):
    e = empty(loc, rot, parent, s); box((.44, .6, .02), (0, 0, 0), mat('#FFFFFF', .8), .004, parent=e)
    for i in range(5): box((.3 if i else .2, .035, .022), (-.02, .2 - i * .09, 0), mat('#9AA9AD' if i else DARK, .8), .002, parent=e)
    if red: cyl(.08, .024, (.1, -.2, 0), mat('#D0402F', .6), parent=e, bevel=.002)
    return e
def flame(x, y, z, s=1, ph=0):
    for i, (c, r) in enumerate([('#F0552B', .3), ('#FF9A2E', .21), ('#FFE27A', .12)]):
        o = cyl(r, r * 3.4, (x, y - i * .06, z), mat(c, .6, emit=1.1), r2=.01, seg=14); o.scale = (s,) * 3
        def f(t, o=o, i=i): k = 1 + .22 * math.sin(TAU * (3 * t + ph + i * .2)); o.scale = (s * (1.12 - .12 * k), s, s * k); o.rotation_euler[1] = .14 * math.sin(TAU * (2 * t + ph))
        anim(f)
def sign(s, loc, c=DARK, fg='#FFFFFF', w=1.3, h=.5, parent=None, size=.26, rot=0):
    e = empty(loc, (0, 0, rot), parent); box((w, .07, h), (0, 0, 0), mat(c, .5), .04, parent=e); text(s, size, (0, -.05, h / 2), mat(fg, .6, emit=.2), parent=e); return e
def laptop(loc, scr='#4FC3F7', rot=0, parent=None, s=1):
    e = empty(loc, (0, 0, rot), parent, s); box((.6, .4, .04), (0, 0, 0), mat('#C8D0D3', .3, .5), .015, parent=e); b = empty((0, .2, .03), (-.25, 0, 0), e); box((.6, .03, .4), (0, 0, 0), mat('#39474A', .4), .015, parent=b); box((.54, .02, .34), (0, -.012, .03), mat(scr, .3, emit=1), .003, parent=b); return e

# ---- karakterler
def mentor_model(e, happy=False):
    """Nermin Usta: kır topuzlu, gözlüklü, önlüklü, elinde defter"""
    sk = mat('#EDBB94', .55); hair = mat('#B9BEC4', .7); sh = mat('#0F5A55', .7); ap = mat('#FFC42E', .7)
    cyl(.62, 1.15, (0, 0, 0), sh, r2=.42, seg=32, bevel=.12, parent=e); box((.72, .1, .82), (0, -.5, .08), ap, .05, (-.14, 0, 0), e); box((.36, .06, .24), (0, -.6, .2), mat('#E5A71C', .7), .03, (-.14, 0, 0), e)
    cyl(.2, .16, (0, 0, 1.1), sk, parent=e); torus(.25, .07, (0, -.02, 1.15), mat('#F7F3EA', .7), parent=e)
    h = empty((0, 0, 1.22), parent=e); ball(.5, (0, 0, .42), sk, (1, .94, 1), h)
    ball(.53, (0, .09, .52), hair, (1.02, .92, .95), h); ball(.24, (0, .2, 1.05), hair, parent=h); torus(.15, .035, (0, .18, .9), mat('#D0402F', .6), parent=h)
    for s in (-1, 1): ball(.17, (s * .3, -.32, .76), hair, (1.2, .6, .7), h); ball(.1, (s * .5, 0, .4), sk, parent=h, sub=2); ball(.035, (s * .52, -.04, .3), G(), parent=h, sub=2)
    eyes = []
    for s in (-1, 1):
        eyes.append(ball(.062, (s * .18, -.445, .45), mat('#20150F', .2), (1, .6, 1.15), h)); ball(.02, (s * .18 + .02, -.487, .48), mat('#FFFFFF', .2, emit=1), parent=h, sub=2)
        torus(.13, .017, (s * .18, -.48, .45), mat('#7A2E2E', .3), (pi / 2, 0, 0), h); box((.17, .035, .03), (s * .19, -.45, .63), mat('#8F959B', .7), .012, (0, s * (.18 if happy else .08), 0), h)
        ball(.075, (s * .29, -.405, .27), mat('#E88F7C', .7), (1.1, .4, .7), h)
    box((.1, .02, .018), (0, -.5, .45), mat('#7A2E2E', .3), .006, parent=h); ball(.065, (0, -.5, .35), mat('#E2A67E', .55), (1, .9, .9), h)
    mw = .16 if happy else .11
    if happy: prism(tuple((mw * math.cos(pi + a * pi / 10), .13 * math.sin(pi + a * pi / 10)) for a in range(11)), .05, (0, -.455, .25), mat('#7A2A2A', .5), .008, parent=h)
    else:
        for i in range(7): a = pi + (i + .5) * pi / 7; ball(.018, (mw * math.cos(a), -.47, .24 + .06 * math.sin(a)), mat('#9A3B36', .5), parent=h, sub=1)
    def blink(t):
        k = .1 if abs(t - .62) < .035 else 1
        for o in eyes: o.scale[2] = .062 * 1.15 * k
    anim(blink); swing(h, .05, 1, 0, 1); swing(h, .06, 1, .3, 2); bob(h, .02, 1, .1)
    arms = []
    for s in (-1, 1): a = empty((s * .46, 0, .92), (0, 0, 0), e); cyl(.13, .62, (0, 0, -.6), sh, r2=.12, seg=18, bevel=.05, parent=a); ball(.13, (0, 0, -.66), sk, parent=a, sub=3); arms.append(a)
    return h, arms
def mentor():
    e = empty(); h, a = mentor_model(e); a[0].rotation_euler = (-1.15, .0, .5); a[1].rotation_euler = (.1, -2.2, 0); swing(a[1], .22, 2, 0, 1)
    b = empty((-.3, -.66, .62), (1.0, 0, .3), e); box((.42, .56, .06), (0, 0, 0), mat('#A8432F', .6), .03, parent=b); box((.36, .5, .03), (0, 0, .05), mat('#FFFFFF', .8), .01, parent=b); return (3.15, (.05, 0, 1.3), -14, 9)
def mentor_mutlu():
    e = empty(); h, a = mentor_model(e, True); bob(e, .07, 2)
    for i, s in enumerate((-1, 1)): a[i].rotation_euler = (0, s * -2.15, 0); a[i].location[0] = s * .44; swing(a[i], .2, 2, i * .5, 1)
    cs = ['#FFC42E', '#D0402F', '#2A9D8F', '#5C6BC0']
    for i in range(26):
        o = box((.09, .02, .06), (0, 0, 0), mat(cs[i % 4], .6), .004); x = -1.3 + 2.6 * ((i * .618) % 1); y = .5 - ((i * .37) % 1) * 1.2
        def f(t, o=o, i=i, x=x, y=y): u = (t + i * .137) % 1; o.location = (x + .08 * math.sin(9 * u + i), y, 2.75 - 2.9 * u); o.rotation_euler = (TAU * 2 * t + i, TAU * t + i, i)
        anim(f)
    return (3.15, (.05, 0, 1.3), -14, 9)

def sari(o): return o
def buyuk_siparis():
    disc('#F3D9A4'); t = truck('#E08A2E', stripe='#E08A2E', k=0); t.location = (-.35, .5, 0); t.scale = (1.15,) * 3; bob(t, .02, 4)
    for i in range(5):
        o = box((.36, .36, .32), (0, 0, 0), mat('#C99C67', .85), .02)
        def f(tt, o=o, i=i): u = (tt + i / 5) % 1; o.location = (1.25 - 1.5 * u, -.75 + .2 * u, .05 + 1.0 * math.sin(pi * u)); k = min(1, u * 8, (1 - u) * 8) + .001; o.scale = (k,) * 3
        anim(f)
    person((1.15, -.3, 0), '#2A6F97', -.5, hat=SIGN, wave=True, scale=1.05)
def grev():
    disc('#F2C1B2')
    for i, (x, y) in enumerate([(-.95, .1), (-.32, -.35), (.36, -.25), (.98, .2), (-.75, .75)]):
        p = person((x, y, 0), ['#2A6F97', '#D0402F', '#2A9D8F', '#5C6BC0', '#E07B39'][i], .1 * (2 - i), hat=SIGN if i % 2 == 0 else None, skin=i, hair=i, scale=1.1, wave=True, ph=i * .23); bob(p, .08, 2, i * .2)
        if i in (1, 3, 4): cyl(.025, 1.1, (.38, 0, .5), mat('#A87848', .8), seg=8, parent=p); sign(['', 'ZAM!', '', 'HAK!', 'GREV'][i], (.38, 0, [0, 1.25, 0, 1.3, 1.35][i]), '#FFFFFF', '#D0402F', .8, .42, p, .27)
def yangin():
    disc('#F3C39B'); box((1.9, 1.0, 1.0), (.1, .5, 0), mat(WALL, .8), .05); saw(.1, .5, 1.0, 3, .63, 1.0, '#C24178', .45); box((.5, .08, .7), (.1, 0, 0), mat('#3B2F26'), .02)
    for x, y, s, p in [(-.45, .1, .8, 0), (.65, .1, .95, .3), (.15, .4, 1.1, .6)]: flame(x, y, .75, s, p)
    smoke(.2, .6, 1.7, 1.1, 6, '#6B7074'); p = person((-1.15, -.55, 0), '#D0402F', 1.0, hat='#D0402F', pants='#39424E', scale=1.15); w = mat('#8FDCF5', .1, emit=.4)
    for i in range(16):
        o = ball(.05, (0, 0, 0), w, sub=1)
        def f(t, o=o, i=i): u = (t * 2 + i / 16) % 1; o.location = (-1.0 + 1.0 * u, -.6 + .6 * u, .75 + 1.9 * u - 1.75 * u * u)
        anim(f)
def vergi():
    disc('#CFE0DA'); desk((0, .1)); e = person((0, .75, 0), '#39424E', 0, pants='#22303C', scale=1.2); 
    for i in range(6): paper((-.5, .12, .66 + i * .025), (0, 0, .05 * (i % 3)), .8)
    paper((.35, .02, .67), (0, 0, -.1), .8, True); g = empty((.35, -.02, 1.0), (.5, .3, 0)); torus(.2, .035, (0, 0, 0), mat('#39474A', .3, .6), parent=g); cyl(.18, .02, (0, 0, -.01), mat('#CDEBF0', .05, alpha=.35), parent=g); cyl(.035, .35, (.2, -.2, -.02), mat('#8A5A34'), rot=(pi / 2, 0, .8), parent=g); swing_x2(g, .16)
def swing_x2(o, a): bob(o, a, 1, 0, 0); bob(o, a * .6, 1, .25, 1)
def phone(loc, scr, parent=None, s=1): e = empty(loc, (-.12, 0, 0), parent, s); box((.95, .1, 1.75), (0, 0, 0), mat('#1D2A33', .3, .3), .1, parent=e); box((.83, .03, 1.55), (0, -.045, .1), mat(scr, .3, emit=.75), .02, parent=e); return e
def heart(loc, s, c='#F0436A'):
    o = empty(loc, scale=s); m = mat(c, .3); [ball(.2, (sx * .13, 0, .34), m, (1, .6, 1), o) for sx in (-1, 1)]; prism(((-.31, .28), (0, -.08), (.31, .28), (0, .42)), .18, (0, 0, 0), m, .05, parent=o); return o
def influencer():
    disc('#E9CDF2'); phone((0, .2, 0), '#F7A8C9', s=1.15); p = person((0, .02, .32), '#9555CC', 0, hair=3, wave=True, scale=1.15)
    for i in range(6):
        o = heart((0, 0, 0), .6)
        def f(t, o=o, i=i): u = (t + i / 6) % 1; o.location = (.75 + .3 * (i % 3) + .1 * math.sin(8 * u + i), -.3, .3 + 1.7 * u); k = .65 * min(1, u * 5, (1 - u) * 4) + .001; o.scale = (k,) * 3
        anim(f)
    for i in range(3): o = box((.5, .08, .28), (-1.0, -.2, .35 + i * .5), mat('#FFFFFF', .5), .08); bob(o, .05, 1, i * .3)
def saadet():
    disc('#D9CDE6'); p = person((-.5, .2, 0), '#22303C', .2, pants='#22303C', hat='#22303C', scale=1.45, wave=True); box((.5, .2, .36), (-1.15, -.2, .0), mat('#6B4226', .4), .05)
    for i in range(5):
        for j in range(5 - i): coin((.25 + j * .3 + i * .15, -.1, i * .3 + .16), .15, (pi / 2, 0, 0))
    q = text('%20', .42, (.85, -.5, 1.75), mat('#D0402F', .4, emit=.3), ext=.05); bob(q, .08, 2); swing(q, .15, 1, 0, 1)
def rocket(e):
    cyl(.3, .95, (0, 0, .35), mat('#FFFFFF', .3), r2=.24, parent=e, bevel=.05); cyl(.245, .5, (0, 0, 1.28), mat('#D0402F', .35), r2=.02, parent=e); cyl(.13, .05, (0, -.29, .95), mat('#3568DC', .2), rot=(pi / 2, 0, 0), parent=e); torus(.14, .03, (0, -.3, .95), mat('#C8D0D3', .3, .7), (pi / 2, 0, 0), e)
    for i in range(3): a = i * TAU / 3 + .5; prism(((.24, 0), (.6, -.12), (.24, .5)), .07, (0, 0, .35), mat('#D0402F', .35), .02, (0, 0, a), e)
def girisim():
    disc('#C6D8F2'); e = empty((.2, .1, .55), (0, .12, 0)); rocket(e); bob(e, .13, 1); bob(e, .02, 6, 0, 0)
    for i in range(12):
        o = ball(.1, (0, 0, 0), mat('#FFC42E' if i % 3 == 0 else '#FF8A3C' if i % 3 == 1 else '#FFFFFF', .7, emit=.6 if i % 3 < 2 else 0), sub=2)
        def f(t, o=o, i=i): u = (t * 2 + i / 12) % 1; a = i * 2.4; o.location = (.2 + math.cos(a) * u * .7, .1 + math.sin(a) * u * .4, .8 - .75 * u + e.location[2] * .0); k = .06 + .16 * u * (1 - u) * 3; o.scale = (k,) * 3
        anim(f)
    for i, x in enumerate((-1.15, -.75, 1.2)): person((x, -.35 + .2 * (i % 2), 0), ['#2A9D8F', '#F2B632', '#D65C94'][i], .2, wave=True, skin=i, hair=i, ph=i * .3)
def hammadde():
    disc('#E6D3B3'); [goods(s, x, y, 1.0) for s, x, y in [('mobilya', -.75, .55), ('yapi', .3, .75), ('gida', -.8, -.4)]]; a = forklift(load='#C99C67'); a.location = (.65, -.45, 0); bob(a, .4, 1, 0, 0); s_ = sign('%40', (.95, .5, 1.0), '#D0402F', w=.8, h=.5, size=.4); swing(s_, .25, 1)
def siber():
    disc('#B8C7CC'); desk((0, 0)); laptop((0, -.05, .65), '#E5382B', 0, s=1.7); l = empty((0, -.35, 1.05)); box((.36, .14, .3), (0, 0, 0), G(), .05, parent=l); torus(.13, .035, (0, 0, .32), mat('#C8D0D3', .3, .8), (pi / 2, 0, 0), l); cyl(.045, .02, (0, -.07, .17), mat('#3B2F26'), rot=(pi / 2, 0, 0), parent=l); swing(l, .16, 3, 0, 1); person((-1.2, .1, 0), '#2A9D8F', .7, wave=True, scale=1.1); person((1.2, .1, 0), '#22303C', -.7, hat='#22303C', scale=1.1, pants='#171E22')
def mudur():
    disc('#CFE3DE'); p = person((-.45, 0, 0), '#22405C', .35, pants='#1B2A3A', scale=1.5, hair=1); box((.45, .16, .32), (-.9, -.1, .02), mat('#8A5A34', .4), .05); q = person((.55, 0, 0), '#0F5A55', -.35, scale=1.4, hair=2, wave=True); st(1.15, .2)
def st(x, z):
    for i in range(3): o = star((x - .0 + i * .0, .1, 1.6 + i * .0), .3) if i == 0 else None
    if o: pass
def star(loc, r, parent=None): 
    e = empty(loc, parent=parent); prism(tuple(((r if i % 2 == 0 else r * .45) * math.sin(i * pi / 5), (r if i % 2 == 0 else r * .45) * math.cos(i * pi / 5)) for i in range(10)), .12, (0, 0, 0), G(), .03, parent=e); swing(e, .7, 1); return e
def cevre():
    disc('#CBE6C2'); chimney(.35, .4, 0, 1.5, '#5B9C33', 1.3); tree(-.75, .3, 1.35); tree(1.15, .1, 1.0, 1); bush(-.2, -.6, 1.2, flower='#F7D070'); person((-1.2, -.5, 0), '#2A9D8F', .3, wave=True); person((.75, -.65, 0), '#F2B632', -.2, wave=True, skin=2, ph=.4)
def tesvik():
    disc('#F6E3A8'); [cyl(.09, .9, (x, .5, .22), mat('#F4F1EA', .6), seg=16) for x in (-.75, -.25, .25, .75)]; box((2.0, .9, .2), (0, .6, 0), mat('#E9DEC9', .8), .03); box((2.0, .9, .16), (0, .6, 1.1), mat('#E9DEC9', .8), .03); prism(((-1.05, 0), (1.05, 0), (0, .5)), .9, (0, .6, 1.26), mat('#0F5A55', .6)); coin((0, .12, 1.45), .15, (pi / 2, 0, 0))
    for i in range(7):
        o = coin((0, 0, 0), .2)
        def f(t, o=o, i=i): u = (t + i / 7) % 1; o.location = (-1.0 + .33 * i, -.55 + .1 * (i % 2), 2.0 - 1.9 * u * u); o.rotation_euler = (TAU * t + i, .4, 0); k = min(1, (1 - u) * 8, u * 8) + .001; o.scale = (k,) * 3
        anim(f)
def dayanisma():
    disc('#F5CDC6'); t = truck('#D0402F', '#FFFFFF', k=0); t.location = (0, .45, 0); t.scale = (1.15,) * 3; bob(t, .02, 4); h = heart((-.3, .02, .55), .8); swing(h, .1, 2); person((-1.1, -.45, 0), '#D0402F', .4, wave=True); person((-.4, -.65, 0), '#2A9D8F', .1, skin=1, ph=.3); person((.35, -.6, 0), '#F2B632', -.1, skin=3, wave=True, ph=.6); box((.35, .3, .26), (1.0, -.5, 0), mat('#C99C67', .85), .02)
# genel kartlar (yeni karar türleri için)
def anlasma():
    disc('#CFE0DA'); desk((0, 0)); person((-1.0, .15, 0), '#22405C', .9, scale=1.35, pants='#1B2A3A'); person((1.0, .15, 0), '#D0402F', -.9, scale=1.35, hair=2, wave=True); paper((0, 0, .67), (0, 0, .1), 1.1, True); pen = cyl(.025, .5, (.25, -.05, .75), mat('#1D2A33', .3), rot=(.5, .4, 0)); bob(pen, .1, 3, 0, 0)
def adalet():
    disc('#D8D3E8'); cyl(.5, .14, (0, 0, 0), mat('#8A5A34', .5)); cyl(.06, 1.7, (0, 0, .1), G()); ball(.1, (0, 0, 1.85), G()); b = empty((0, 0, 1.72)); cyl(.035, 1.7, (-.85, 0, 0), G(), rot=(0, pi / 2, 0), parent=b)
    for s in (-1, 1):
        p = empty((s * .82, 0, 0), parent=b); cyl(.36, .1, (0, 0, -.85), G(), r2=.42, parent=p); [cyl(.01, .82, (0, 0, -.8), G(), seg=6, rot=(0, .38 * k, 0), parent=p) for k in (-1, 1)]
        def f(t, p=p): p.rotation_euler[1] = -b.rotation_euler[1]
        swing(b, .09, 1, 0, 1) if s < 0 else None; anim(f)
def basin():
    disc('#D3E2EE'); o = empty((0, .2, .95), (-.15, 0, 0)); box((1.6, .08, 1.15), (0, 0, -.5), mat('#FBF8F0', .8), .02, parent=o); box((1.4, .03, .2), (0, -.05, .36), mat(DARK, .6), .005, parent=o); box((.62, .03, .42), (-.38, -.05, -.18), mat('#76ABBC', .5), .005, parent=o); [box((.62, .03, .05), (.36, -.05, .16 - i * .1), mat('#A9B4B8', .8), .003, parent=o) for i in range(5)]; [box((1.4, .03, .05), (0, -.05, -.32 - i * .08), mat('#A9B4B8', .8), .003, parent=o) for i in range(2)]; swing(o, .12, 1); person((-1.2, -.4, 0), '#5C6BC0', .4, wave=True); m = empty((1.2, -.4, .8)); cyl(.03, .8, (0, 0, -.8), mat('#39474A'), parent=m); ball(.14, (0, 0, .1), mat('#1D2A33', .7), parent=m)
def firtina():
    disc('#B9C9D3'); c = mat('#8795A1', .95); e = empty((0, .2, 1.55)); [ball(r, p, c, parent=e) for r, p in [(.45, (0, 0, 0)), (.36, (-.5, 0, -.08)), (.38, (.5, 0, -.05)), (.3, (.2, -.1, .25))]]; bob(e, .06, 1, 0, 0); z = prism(((0, 0), (.18, .32), (.08, .32), (.24, .7), (-.02, .7), (-.14, .28), (-.02, .28)), .08, (.05, -.05, .5), mat('#FFD43B', .4, emit=1.3), .01)
    def f(t): k = 1 if (t * 3) % 1 < .45 else .001; z.scale = (1.2 * k,) * 3
    anim(f)
    for i in range(24):
        o = box((.02, .02, .16), (0, 0, 0), mat('#7FC6E8', .2, emit=.3), .003)
        def g(t, o=o, i=i): u = (t * 3 + i * .37) % 1; o.location = (-.85 + 1.7 * ((i * .618) % 1), -.25 + .7 * ((i * .37) % 1), 1.15 * (1 - u))
        anim(g)
    house(-.7, .3, '#C65B4A', .36); tree(.85, 0, .7)

# ---- yatırım araçları ve ödüller
def altin():
    m = mat('#FFC02E', .25, .35)
    for i, (x, z) in enumerate([(-.5, 0), (.5, 0), (0, .42)]): prism(((-.5, 0), (.5, 0), (.36, .38), (-.36, .38)), .62 * 1.6, (x, 0, z), m, .05)
def gumus(): m = mat('#DDE3E6', .22, .35); [prism(((-.5, 0), (.5, 0), (.36, .38), (-.36, .38)), 1.0, (x, 0, z), m, .05) for x, z in [(-.5, 0), (.5, 0), (0, .42)]]
def petrol(): cyl(.52, 1.4, (0, 0, 0), mat('#24403E', .35, .4)); [torus(.53, .045, (0, 0, z), mat('#3B5F5C', .35, .4)) for z in (.08, .5, .92, 1.36)]; ball(.2, (0, -.5, .72), mat('#FFC42E', .3), (1, .3, 1.2)); cyl(.1, .06, (.2, .1, 1.4), mat('#C8D0D3', .3, .8))
def bakir(): [cyl(.17, 1.5, (-.42 + (i % 3) * .42 + (i // 3) * .21, .75, .17 + (i // 3) * .36), mat('#E8844A', .3, .4), rot=(pi / 2, 0, 0)) for i in range(5)]; [cyl(.11, 1.52, (-.42 + (i % 3) * .42 + (i // 3) * .21, .76, .17 + (i // 3) * .36), mat('#5A2C14', .6), rot=(pi / 2, 0, 0)) for i in range(5)]
def bugday():
    ball(.5, (0, 0, .42), mat('#E2C58C', .95), (1.1, .85, .95)); cyl(.3, .16, (0, 0, .82), mat('#E2C58C', .95), r2=.36)
    for i in range(5):
        a = (i - 2) * .22; s = empty((a * .6, -.05, .9), (0, a, 0)); cyl(.018, .6, (0, 0, 0), mat('#D9A93B', .7), seg=6, parent=s); [ball(.06, (k * .05, 0, .5 + j * .1), mat('#F0B93A', .6), (.8, .8, 1.4), s, 2) for j in range(4) for k in (-1, 1)]
def usd(): [cash((0, 0, i * .22), .06 * (i % 3 - 1), s=1.5) for i in range(4)]; 
def _usd2(): pass
def btc(): c = coin((0, 0, .85), .8, (pi / 2, 0, 0), h=.18); text('B', 1.05, (0, -.2, .85), mat('#FFF1C2', .3, .3), ext=.05); [box((.07, .06, .16), (x, -.2, z), mat('#FFF1C2', .3, .3), .01) for x in (-.13, .1) for z in (.36, 1.16)]
def endeks():
    box((1.9, .9, .1), (0, 0, 0), mat('#0F5A55', .6), .04); [box((.3, .4, h), (-.66 + i * .44, 0, .1), mat(['#7BE0B2', '#4FB98B', '#2A9D8F', '#FFC42E'][i], .4), .04) for i, h in enumerate((.45, .75, .62, 1.2))]
def enerji(): prism(((-.1, 0), (.5, .85), (.12, .85), (.38, 1.6), (-.3, 1.6), (-.5, .68), (-.1, .68)), .3, (0, 0, 0), mat('#FFC42E', .3, emit=.15), .06)
def havayolu():
    e = empty((0, 0, .75), (0, -.18, -.5)); w = mat('#FFFFFF', .25); ball(.28, (0, 0, 0), w, (3.4, 1, 1), e); box((.42, 2.1, .06), (0, 0, -.06), mat('#D0402F', .35), .03, parent=e); box((.24, .8, .05), (-.8, 0, .06), mat('#D0402F', .35), .02, parent=e); prism(((-.95, 0), (-.6, 0), (-.85, .5), (-1.02, .5)), .07, (0, 0, .1), mat('#D0402F', .35), .02, parent=e); [ball(.045, (.6 - i * .2, -.25, .07), mat('#22343B', .1), parent=e, sub=2) for i in range(6)]; [cyl(.1, .3, (.05, s * .55, -.18), mat('#C8D0D3', .3, .6), rot=(0, pi / 2, 0), parent=e) for s in (-1, 1)]
def banka(): box((1.9, 1.0, .2), (0, 0, 0), mat('#E9DEC9', .8), .03); [cyl(.12, .85, (x, -.28, .2), mat('#F7F3EA', .6), seg=18) for x in (-.7, -.23, .23, .7)]; box((1.6, .5, .85), (0, .2, .2), mat('#CDBF9F', .8), .02); box((1.9, 1.0, .16), (0, 0, 1.05), mat('#E9DEC9', .8), .03); prism(((-1.02, 0), (1.02, 0), (0, .5)), 1.0, (0, 0, 1.21), mat('#0F5A55', .6)); coin((0, -.52, 1.4), .15, (pi / 2, 0, 0))
def tekno():
    box((1.3, 1.3, .16), (0, 0, .1), mat('#0F5A55', .5), .04); box((.76, .76, .14), (0, 0, .26), mat('#1D2A33', .3, .4), .04); box((.34, .34, .02), (0, 0, .4), mat('#4FC3F7', .3, emit=1), .01)
    for i in range(5): [box((.1, .26, .08), (-.48 + i * .24, s * .74, .12), G(), .015) for s in (-1, 1)]; [box((.26, .1, .08), (s * .74, -.48 + i * .24, .12), G(), .015) for s in (-1, 1)]
def gyo(): tower(-.35, .1, .8, .8, 5, '#FFC42E', 3, fh=.32, cols=3); tower(.45, -.05, .7, .7, 3, '#2A9D8F', 5, fh=.32, cols=3)
def kupa():
    e = empty(); cyl(.42, .22, (0, 0, 0), mat('#5A3520', .4), parent=e); cyl(.34, .1, (0, 0, .22), G(), parent=e); cyl(.08, .35, (0, 0, .3), G(), parent=e); cyl(.2, .7, (0, 0, .62), G(), r2=.52, seg=36, parent=e); cyl(.45, .03, (0, 0, 1.31), mat('#C98A14', .4, .3), parent=e, bevel=0); [torus(.24, .05, (s * .52, 0, 1.0), G(), (pi / 2, 0, 0), e) for s in (-1, 1)]; prism(tuple(((.19 if i % 2 == 0 else .085) * math.sin(i * pi / 5), (.19 if i % 2 == 0 else .085) * math.cos(i * pi / 5)) for i in range(10)), .06, (0, -.42, 1.02), mat('#FFFFFF', .3), .01, parent=e); swing(e, .5, 1)
def kasa():
    box((1.5, 1.2, 1.4), (0, 0, .1), mat('#3B5F5C', .35, .5), .08); box((1.24, .1, 1.14), (0, -.6, .23), mat('#4F7F7A', .35, .5), .05); w = empty((0, -.68, .8)); torus(.24, .035, (0, 0, 0), G(), (pi / 2, 0, 0), w); [box((.52, .05, .05), (0, 0, -.025), G(), .01, (0, a, 0), w) for a in (0, pi / 2)]; swing(w, 1.2, 1, 0, 1); [coin((-.95 + i * .1, -.75, i * .09), .22) for i in range(3)]; cash((1.0, -.7, 0), .3, s=.8)
def sebeke(): pass

OLAY = dict(buyuk_siparis=buyuk_siparis, grev=grev, yangin=yangin, vergi=vergi, influencer=influencer, saadet=saadet, girisim=girisim, hammadde=hammadde, siber=siber, mudur=mudur, cevre=cevre, tesvik=tesvik, dayanisma=dayanisma, anlasma=anlasma, adalet=adalet, basin=basin, firtina=firtina)
VAR = dict(altin=altin, gumus=gumus, petrol=petrol, bakir=bakir, bugday=bugday, usd=usd, btc=btc, endeks=endeks, enerji=enerji, havayolu=havayolu, banka=banka, tekno=tekno, gyo=gyo)
def run(name, out, only=None):
    reset(); ANIM.clear()
    if name in OLAY: OLAY[name](); stage_world(4.35, (0, 0, .78), (360, 360), -22, 22, 20, True, 3.4, .8); fr = 24; p = f'olay-{name}'
    elif name in VAR: VAR[name](); stage_world(2.75, (0, 0, .68), (200, 200), -30, 24, 32, True, 3.4, 1.0); fr = 1; p = f'varlik-{name}'
    elif name.startswith('mentor'): w, t, az, el = globals()[name](); stage_world(w, t, (420, 420), az, el, 24, True, 3.0, .85); fr = 30; p = name
    else: globals()[name](); stage_world(2.7, (0, 0, .75), (320, 320), -22, 16, 24, True, 3.2, 1.0); fr = 24; p = name
    render_loop(f'{out}/{p}', fr, only)
if __name__ == '__main__':
    only = None if sys.argv[2] == 'hepsi' else [int(x) for x in sys.argv[2].split(',')]
    for n in sys.argv[3:]:
        try: run(n, sys.argv[1], only if n not in VAR else ([0] if only else None))
        except Exception as ex:
            import traceback; traceback.print_exc(); print('HATA', n)
        else: print(n, 'tamam', flush=True)
