"""Ülkelerden alınan işletmelerin sahneleri (petrol, gaz, maden, elektrik, otoyol, telekom, liman, havayolu) ve rüşvet."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import olay
from olay import *
CE = lambda: mat('#C8D0D3', .3, .7)
KOYU = lambda: mat('#2C3638', .5)
def cubuk(a, b, r, m, parent=None):
    a, b = Vector(a), Vector(b); d = b - a; o = cyl(r, d.length, a, m, seg=8, bevel=0, parent=parent); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o
def pompa(x, y, ph, c='#E8A317', s=1.):
    """At başı pompa: kiriş ortadan sallanır, baş kuyu ağzının tam üstündedir"""
    e = empty((x, y, 0), scale=s); m = mat(c, .45); k = KOYU(); box((1.5, .4, .06), (.1, 0, 0), mat('#9AA3A5', .8), .02, parent=e)
    [cubuk((-.18 + .05, j * .13, .06), (0, j * .03, .8), .025, k, e) or cubuk((.2, j * .13, .06), (0, j * .03, .8), .025, k, e) for j in (-1, 1)]
    b = empty((0, 0, .82), parent=e); box((1.05, .09, .1), (.02, 0, -.05), m, .02, parent=b); prism(((-.62, -.2), (-.48, -.22), (-.46, .16), (-.55, .17)), .13, (0, 0, 0), m, .02, parent=b)
    cyl(.05, .16, (-.6, 0, .06), CE(), seg=14, parent=e); t = cyl(.012, .56, (-.6, 0, .1), k, seg=6, bevel=0, parent=e)
    w = empty((.52, 0, .34), parent=e); [cyl(.17, .05, (0, j * .13 + .025, 0), k, seg=20, rot=(pi / 2, 0, 0), parent=w) for j in (-1, 1)]; box((.14, .3, .16), (.12, 0, -.08), m, .03, parent=w); box((.34, .24, .22), (.62, 0, .06), mat('#0F5A55', .5), .04, parent=e); spin(w, 1, 1)
    kol = [cyl(.018, .5, (.52, j * .16, .4), CE(), seg=8, bevel=0, parent=e) for j in (-1, 1)]
    def f(u):
        a = .24 * math.sin(TAU * (u + ph)); b.rotation_euler[1] = a; h = .62 * math.sin(a); t.location[2] = .1 + h * .8; r = TAU * u
        for o in kol: o.location[2] = .42; o.scale[2] = max(.3, (.82 - .5 * math.sin(a) - .42) / .5)
    anim(f)
def petrol_():
    disc('#D9BE86'); pompa(-.35, -.75, 0); pompa(.55, -.05, .4, '#C9493A', .8)
    k = mat('#D0402F', .5); T = (-.75, .75)
    for a in (0, 1, 2, 3):
        q = pi / 4 + a * pi / 2; cubuk((T[0] + .38 * math.cos(q), T[1] + .38 * math.sin(q), 0), (T[0] + .09 * math.cos(q), T[1] + .09 * math.sin(q), 1.75), .028, k)
        for i in range(6):
            r0, r1 = .38 - i * .048, .38 - (i + 1) * .048; q2 = q + pi / 2; z0, z1 = i * .29, (i + 1) * .29
            cubuk((T[0] + r0 * math.cos(q), T[1] + r0 * math.sin(q), z0), (T[0] + r1 * math.cos(q2), T[1] + r1 * math.sin(q2), z1), .014, k)
    box((.26, .26, .08), (*T, 1.74), KOYU(), .02); cyl(.3, .5, (.65, .95, 0), mat('#F7F3EA', .5), seg=30); cyl(.3, .06, (.65, .95, .5), mat('#C9493A', .5), r2=.05, seg=30); cyl(.24, .4, (1.2, .55, 0), mat('#F7F3EA', .5), seg=30); cubuk((.65, .65, .1), (.0, .3, .1), .03, CE())
    person((1.2, -.65, 0), '#E4572E', -.6, hat='#FFC42E', scale=.8); person((-1.3, -.2, 0), '#3568DC', .8, hat='#FFFFFF', scale=.8, ph=.4)
def gaz_():
    disc('#CFD9C6'); w = mat('#F4F6F6', .35)
    for x, y, r in ((-.75, .55, .48), (.35, .75, .48)):
        ball(r, (x, y, r + .28), w); torus(r + .005, .03, (x, y, r + .28), mat('#3568DC', .5)); [cubuk((x + r * .8 * math.cos(a * TAU / 6), y + r * .8 * math.sin(a * TAU / 6), 0), (x + r * .88 * math.cos(a * TAU / 6), y + r * .88 * math.sin(a * TAU / 6), r + .15), .03, CE()) for a in range(6)]
    sr = mat('#FFC42E', .4)
    [cubuk((-1.35, y, .16), (1.35, y, .16), .055, sr) for y in (-.35, -.6)]; [box((.1, .5, .13), (x, -.475, 0), KOYU(), .02) for x in (-1.1, -.35, .4, 1.1)]
    for x in (-.7, .75): e = empty((x, -.35, .3), (0, 0, 0)); cyl(.025, .16, (0, 0, -.1), CE(), seg=8, parent=e); torus(.12, .022, (0, 0, .07), mat('#D0402F', .4), parent=e); [box((.22, .02, .02), (0, 0, .06), mat('#D0402F', .4), .005, (0, 0, a), e) for a in (0, pi / 2)]; spin(e, 1, 2)
    cyl(.05, 1.35, (1.2, .5, 0), CE(), seg=12); cyl(.075, .12, (1.2, .5, 1.33), KOYU(), seg=12); flame(1.2, .5, 1.42, .55)
    person((-.35, -1.15, 0), '#3568DC', .3, hat='#FFFFFF', scale=.85); person((.55, -1.1, 0), '#E4572E', -.5, hat='#FFC42E', scale=.85, wave=True, ph=.3)
def maden_():
    disc('#B98A5E'); K = ['#A87848', '#946640', '#7F5636']
    for i in range(3):  # arkaya yaslanan basamaklı ocak duvarı
        h = [box((w, 1.0 - i * .28, .3), (x, .84 + i * .14, i * .3), mat(K[i], .95), .035) for w, x in ((2.3 - i * .5, -.1),)]; [box((.5, .3, .24), (-.1 + k * (1.05 - i * .25), .5 + i * .27, i * .3), mat(K[(i + 1) % 3], .95), .06, (0, 0, k * .5)) for k in (-1, 1)]; box((2.0 - i * .5, .02, .05), (-.1, .335 + i * .28, .12 + i * .3), mat('#E0B070', .8), .005)
    [ball(.1 + .03 * (i % 3), (-.95 + i * .36, .28 + .03 * (i % 2), .07), mat('#8A8F92' if i % 2 else '#E8A317', .6, .2 if i % 2 else .5), sub=1) for i in range(6)]
    # kazıcı
    e = empty((-.75, -.35, 0)); y = mat('#FFB81C', .4); [box((.8, .16, .18), (0, j * .24, 0), KOYU(), .07, parent=e) for j in (-1, 1)]; g = empty((0, 0, .2), parent=e); cyl(.2, .06, (0, 0, -.03), KOYU(), seg=20, parent=g); box((.62, .5, .28), (-.06, 0, .03), y, .06, parent=g); box((.28, .26, .3), (.08, -.1, .3), mat('#22343B', .1), .04, parent=g)
    k1 = empty((.24, .12, .26), (0, -.75, 0), g); box((.72, .1, .12), (.34, 0, -.06), y, .03, parent=k1); k2 = empty((.68, 0, 0), (0, 1.85, 0), k1); box((.5, .08, .1), (.24, 0, -.05), y, .025, parent=k2); box((.2, .26, .2), (.52, 0, -.08), KOYU(), .04, parent=k2)
    swing(g, .55, 1, 0, 2); swing(k1, .1, 2, .2, 1); swing(k2, .16, 2, .45, 1)
    # kaya kamyonu
    d = empty((.72, -.72, 0), (0, 0, -.25)); box((1.05, .5, .12), (0, 0, .2), KOYU(), .03, parent=d); box((.3, .5, .36), (.4, 0, .3), y, .06, parent=d); box((.06, .4, .16), (.54, 0, .44), mat('#22343B', .1), .02, parent=d); prism(((-.62, .5), (-.5, .3), (.18, .3), (.3, .66), (.22, .66), (.12, .5)), .6, (0, 0, 0), y, .03, parent=d)
    [ball(.13, (-.36 + i * .2, (-1) ** i * .1, .56), mat('#8A8F92', .8), parent=d, sub=1) for i in range(3)]; [wheel(x, j * .27, .19, d) for x in (-.32, .36) for j in (-1, 1)]; bob(d, .012, 3)
    person((-.1, -1.25, 0), '#E4572E', .2, hat='#FFC42E', scale=.8)
def elektrik_():
    disc('#BFD9A8'); P = [(-1.05, -.35), (0, .35), (1.05, 1.0)]; m = mat('#8D999D', .4, .6); u = []
    for x, y in P:
        [cubuk((x + a * .22, y + b * .22, 0), (x + a * .05, y + b * .05, 1.75), .024, m) for a in (-1, 1) for b in (-1, 1)]
        for i in range(5):
            r0, r1 = .22 - i * .034, .22 - (i + 1) * .034; z0, z1 = i * .35, (i + 1) * .35
            [cubuk((x + a * r0, y - r0, z0), (x - a * r1, y - r1, z1), .012, m) for a in (-1, 1)]
        for z, w in ((1.2, .48), (1.6, .36)):
            n = Vector((-.52, .85, 0)).normalized(); cubuk(Vector((x, y, z)) - n * w, Vector((x, y, z)) + n * w, .025, m)
            for k in (-1, 1): q = Vector((x, y, z)) + n * w * k; cyl(.028, .13, q - Vector((0, 0, .14)), mat('#D0402F', .4), seg=10, bevel=.005)
        u.append((x, y))
    n = Vector((-.52, .85, 0)).normalized(); tel = mat('#2C3638', .6)
    for z, w in ((1.2, .48), (1.6, .36)):
        for k in (-1, 1):
            for a, b in zip(u, u[1:]):
                p, q = [Vector((c[0], c[1], z - .14)) + n * w * k for c in (a, b)]; L = [p.lerp(q, i / 6) - Vector((0, 0, .5 * (i / 6) * (1 - i / 6))) for i in range(7)]; [cubuk(s, t, .009, tel) for s, t in zip(L, L[1:])]
                o = ball(.05, p, mat('#FFE07A', .3, emit=4), sub=2)
                def f(t, o=o, L=L, h=k * .2 + z): v = (2 * t + h) % 1 * 6; i = min(5, int(v)); o.location = L[i].lerp(L[i + 1], v - i)
                anim(f)
    for x, y, c in ((.55, -.75, '#F7F3EA'), (1.1, -.25, '#F2D9B0')): box((.42, .4, .34), (x, y, 0), mat(c, .7), .02); prism(((-.27, 0), (.27, 0), (0, .24)), .46, (x, y, .34), mat('#C9493A', .7), .02); box((.12, .03, .12), (x - .08, y - .2, .14), mat('#FFD98A', .3, emit=2.2), .005)
    tree(-.5, -1.1, .55, 1); tree(.05, -1.0, .45, 1, .3)
def otoyol_():
    disc('#A9CF97'); box((3.3, 1.0, .05), (0, -.3, 0), mat('#4A5559', .9), .01); [box((3.3, .05, .1), (0, -.3 + j * .52, .0), mat('#E9E4D6', .8), .01) for j in (-1, 1)]; [box((.26, .035, .012), (-1.4 + i * .47, -.3, .05), mat('#FFFFFF', .7), .003) for i in range(7)]
    # gişe köprüsü
    m = mat('#F7F3EA', .5); [box((.16, .14, 1.05), (0, y, 0), m, .03) for y in (-.92, .32)]; box((.44, 1.6, .16), (0, -.3, 1.02), mat('#0F7A6B', .5), .03); [box((.02, .34, .1), (-.225, -.3 + k * .27, 1.05), mat('#7CFFB0', .3, emit=2.5), .005) for k in (-1, 1)]
    for c, y, a, b, ph in (('#D0402F', -.55, -2.6, 2.6, 0), ('#3568DC', -.55, -2.6, 2.6, .5), ('#FFC42E', -.05, 2.6, -2.6, .25), ('#FFFFFF', -.05, 2.6, -2.6, .75)):
        e = car(c, k=6 if b > a else -6); e.scale = (.62,) * 3; e.rotation_euler[2] = 0 if b > a else pi
        def f(t, e=e, y=y, a=a, b=b, ph=ph):
            v = (t + ph) % 1; x = a + (b - a) * v; k = .62 * min(1, max(.0001, (1.62 - abs(x)) * 5)); e.location = (x, y, .05); e.scale = (k,) * 3
        anim(f)
    [tree(x, y, s, 0, p) for x, y, s, p in ((-1.0, .85, .8, 0), (-.35, 1.2, .65, .3), (.6, .95, .8, .5), (1.15, .6, .55, .7))]; [bush(x, -1.2, .8, flower='#FFC42E') for x in (-.6, .5)]
def telekom_():
    disc('#C6D8E6'); m = mat('#D0402F', .5); b = mat('#FFFFFF', .5); X, Y = -.35, .35
    for i in range(5):
        r0, r1 = .34 - i * .055, .34 - (i + 1) * .055; q = m if i % 2 == 0 else b
        for a in range(4): t0 = pi / 4 + a * pi / 2; cubuk((X + r0 * math.cos(t0), Y + r0 * math.sin(t0), i * .4), (X + r1 * math.cos(t0), Y + r1 * math.sin(t0), (i + 1) * .4), .03, q); t1 = t0 + pi / 2; cubuk((X + r0 * math.cos(t0), Y + r0 * math.sin(t0), i * .4), (X + r1 * math.cos(t1), Y + r1 * math.sin(t1), (i + 1) * .4), .014, q)
    cyl(.03, .4, (X, Y, 2.0), CE(), seg=10); [box((.1, .06, .34), (X + .2 * math.cos(a), Y + .2 * math.sin(a), 1.62), b, .02, (0, 0, a + pi / 2)) for a in (-pi / 2, pi / 6, 5 * pi / 6)]
    isik = ball(.06, (X, Y, 2.42), mat('#FF5A4A', .3, emit=4), sub=2); anim(lambda t: setattr(isik, 'scale', (.075 if (t * 2) % 1 < .5 else .03,) * 3))
    for i in range(3):
        o = torus(.3, .018, (X, Y, 2.3), mat('#3B9BD6', .4, emit=1.2), (pi / 2, 0, .38))
        def f(t, o=o, i=i): v = (t + i / 3) % 1; k = (.5 + 1.7 * v) * min(1, (1 - v) * 4) + .001; o.scale = (k, k, max(.001, min(1, (1 - v) * 4)))
        anim(f)
    box((.6, .45, .4), (.55, .55, 0), mat('#F7F3EA', .6), .03); box((.14, .03, .26), (.5, .32, 0), mat('#0F5A55', .5), .01); cyl(.03, .15, (.72, .55, .4), CE(), seg=8); d = empty((.72, .55, .62), (.9, 0, -.5)); cyl(.05, .1, (0, 0, -.05), mat('#FFFFFF', .4), r2=.24, seg=24, parent=d); swing(d, .5, 1, 0, 2)
    a = person((.35, -.75, 0), '#8E5BD0', -.2, scale=1.05, hair=1); c = person((-.75, -.75, 0), '#E8A317', .5, scale=1.05, hair=2, skin=1, wave=True); e = phone((.98, -.62, .02), '#4FC3F7', s=.45); bob(e, .04, 1, .2)
def liman_():
    disc('#3E8FB8'); box((3.0, .95, .16), (0, .95, -.02), mat('#C9C3B4', .9), .03)
    # gemi suda, vinç rıhtımda
    e = empty((-.1, -.42, 0)); prism(((-1.15, .34), (-.98, 0), (.95, 0), (1.3, .38)), .62, (0, 0, .0), mat('#D0402F', .5), .05, parent=e); box((2.1, .56, .05), (0, 0, .33), mat('#F2EBDD', .7), .01, parent=e); box((.3, .5, .5), (-.88, 0, .37), mat('#FFFFFF', .5), .03, parent=e); box((.31, .42, .1), (-.87, 0, .68), mat('#22343B', .1), .01, parent=e)
    R = ['#FFC42E', '#3568DC', '#2A9D8F', '#E4572E']; [box((.36, .22, .17), (-.42 + i * .39, k * .125, .38 + z * .18), mat(R[(i + z + (k > 0)) % 4], .6), .012, parent=e) for i in range(4) for k in (-1, 1) for z in range(2) if not (z and i == 3)]; bob(e, .025, 1)
    for i in range(3): box((.5, .03, .012), (-.9 + i * .75, -1.15 - .1 * (i % 2), .02), mat('#BFE3F2', .4), .004) and None
    v = mat('#FFB81C', .45); [box((.09, .09, 1.35), (x, y, .13), v, .015) for x in (.2, .85) for y in (.62, 1.12)]; [box((.74, .09, .1), (.525, y, 1.4), v, .015) for y in (.62, 1.12)]; [box((.08, 2.0, .1), (x, .3, 1.5), v, .015) for x in (.38, .68)]; box((.3, .3, .24), (.53, 1.05, 1.58), mat('#F7F3EA', .5), .03)
    h = empty((.53, 0, 0)); box((.38, .16, .1), (0, 0, 1.42), KOYU(), .02, parent=h); y = empty((0, 0, 0), parent=h); box((.36, .22, .17), (0, 0, -.17), mat('#2A9D8F', .6), .012, parent=y); [cyl(.008, .5, (x, 0, 0), KOYU(), seg=6, bevel=0, parent=y) for x in (-.13, .13)]
    def f(t): u = .5 - .5 * math.cos(TAU * t); h.location[1] = .95 - 1.3 * u; y.location[2] = 1.0 + .06 * math.sin(2 * TAU * t)
    anim(f); [box((.36, .22, .17), (-1.0 + i * .4, .95, .14 + z * .18), mat(R[(i * 2 + z) % 4], .6), .012) for i in range(3) for z in range(2)]
    person((1.3, 1.0, .14), '#E4572E', -.5, hat='#FFFFFF', scale=.7)
def havayolu_():
    import arac
    arac.mat = mat; disc('#B7CDA8'); box((3.3, .8, .03), (0, -.55, 0), mat('#59656A', .9), .01, (0, 0, 0)); [box((.3, .05, .01), (-1.3 + i * .52, -.55, .03), mat('#FFFFFF', .7), .003) for i in range(6)]
    p = empty((0, -.55, .03), scale=.27); arac.ucak('#D0402F', p)
    def f(t):  # pistte hızlanır, kalkar, uzaklaşınca küçülüp başa döner
        v = t; x = -1.15 + 2.3 * v ** 1.6; z = .03 + max(0, v - .45) ** 1.5 * 2.6; k = .27 * min(1, v * 9, (1 - v) * 7) + .0001; p.location = (x, -.55, z); p.rotation_euler[1] = -.3 * min(1, max(0, (v - .38) * 5)); p.scale = (k,) * 3
    anim(f)
    box((1.5, .5, .42), (-.35, .85, 0), mat('#F7F3EA', .6), .04); box((1.4, .52, .2), (-.35, .85, .12), mat('#5E93A6', .1, .1), .02); box((1.6, .62, .06), (-.35, .85, .42), mat('#0F7A6B', .5), .02)
    cyl(.12, 1.1, (.85, .85, 0), mat('#F7F3EA', .6), seg=20); cyl(.2, .24, (.85, .85, 1.1), mat('#5E93A6', .1, .1), r2=.28, seg=20); cyl(.3, .06, (.85, .85, 1.34), mat('#D0402F', .5), seg=20); r = empty((.85, .85, 1.46)); cyl(.015, .12, (0, 0, -.06), KOYU(), seg=8, parent=r); box((.3, .03, .08), (0, 0, .04), KOYU(), .01, parent=r); spin(r, 1, 2); tree(1.25, .35, .4, 1); tree(-1.35, .5, .4, 1)
def rusvet():
    disc('#5B5470'); lamp(-1.05, .55); box((1.5, .35, .1), (0, .62, .36), mat('#A8683C', .6), .03); [box((.1, .3, .36), (x, .62, 0), KOYU(), .02) for x in (-.6, .6)]; box((1.5, .08, .4), (0, .82, .46), mat('#A8683C', .6), .03)
    a = person((-.72, -.25, 0), '#2B2F3A', 1.35, pants='#1D2028', scale=1.25, hair=2); b = person((.72, -.25, 0), '#7A2E3A', -1.35, pants='#2B2F3A', scale=1.25, hair=0, skin=1); box((.5, .5, .03), (-.72, -.25, 1.27), mat('#1D2028', .6), .01).scale = (.0001,) * 3
    z = empty((0, -.4, .62)); box((.44, .05, .3), (0, 0, -.15), mat('#F2D9A0', .7), .012, parent=z); prism(((-.22, .15), (.22, .15), (0, -.02)), .06, (0, 0, 0), mat('#E5C684', .7), .008, parent=z); [box((.3, .02, .16), (0, .012 * i, .02 + .02 * i), mat('#6FBF73', .6), .004, parent=z) for i in range(3)]
    def f(t): u = .5 - .5 * math.cos(TAU * t); z.location = (-.3 + .6 * u, -.42, .62 + .1 * math.sin(pi * u)); z.rotation_euler[2] = .15 - .3 * u
    anim(f); tree(1.15, .75, .8, 1); [coin((.95 + .14 * (i % 2), -.95 + .05 * i, .02 + i * .09), .15) for i in range(3)]
olay.OLAY.update(saha_petrol=petrol_, saha_gaz=gaz_, saha_maden=maden_, saha_elektrik=elektrik_, saha_otoyol=otoyol_, saha_telekom=telekom_, saha_liman=liman_, saha_havayolu=havayolu_, rusvet=rusvet)
if __name__ == '__main__':
    only = None if sys.argv[2] == 'hepsi' else [int(x) for x in sys.argv[2].split(',')]
    for n in sys.argv[3:]:
        try: olay.run(n, sys.argv[1], only); print(n, 'tamam', flush=True)
        except Exception: import traceback; traceback.print_exc(); print('HATA', n, flush=True)
