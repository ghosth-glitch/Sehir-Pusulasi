"""İnternet sitesi sahneleri: kurulum, yayın, dünyaya açılma, ajans ve ünlüler."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import olay
from olay import *
W = '#FFFFFF'
def ease(u): u = max(0, min(1, u)); return u * u * (3 - 2 * u)
def ekran(e, w=1.9, h=1.25, c='#EAF1EF'):
    box((w + .16, .12, h + .16), (0, 0, -.08), mat('#26333C', .35), .06, parent=e); box((w, .03, h), (0, -.065, 0), mat(c, .5, emit=.25), .02, parent=e)
    box((w, .035, .17), (0, -.07, h - .17), mat('#FFC42E', .4), .02, parent=e); [ball(.04, (-w / 2 + .12 + i * .13, -.1, h - .085), mat(k, .4), parent=e, sub=2) for i, k in enumerate(('#D0402F', W, '#2A9D8F'))]
def nota(e, i, c='#8E5BD0'):
    o = empty((0, 0, 0), (0, 0, 0), e); ball(.07, (0, 0, 0), mat(c, .4), (1.2, .7, .9), o, 2); box((.025, .03, .26), (.065, 0, 0), mat(c, .4), .005, parent=o); box((.12, .03, .06), (.12, 0, .22), mat(c, .4), .005, parent=o)
    def f(t): u = (t + i / 5) % 1; o.location = (-.75 + .38 * i + .1 * math.sin(7 * u + i), -.15, .7 + 1.35 * u); k = min(1, u * 5, (1 - u) * 4) + .001; o.scale = (k,) * 3; o.rotation_euler = (0, .3 * math.sin(6 * u + i), 0)
    anim(f)
def flas(x, y, z, ph):
    o = ball(.13, (x, y, z), mat(W, .3, emit=4), sub=2)
    def f(t): k = .13 if (t * 2 + ph) % 1 < .12 else .0001; o.scale = (k,) * 3
    anim(f)
def kamera(x, y, rot, ph):
    e = empty((x, y, .0), (0, 0, rot)); person((0, 0, 0), '#39474A', 0, scale=1.0, hair=int(ph * 9), skin=int(ph * 7), parent=e); box((.2, .16, .15), (0, -.24, .78), mat('#171717', .4), .02, parent=e); cyl(.06, .1, (0, -.3, .85), mat('#4FA8FF', .2), rot=(pi / 2, 0, 0), parent=e)
    flas(x - .34 * math.sin(-rot) * .8, y - .36 * math.cos(rot), 1.05, ph)

def kur():
    disc('#CFE3DE'); e = empty((.12, .3, .42)); ekran(e); cyl(.09, .42, (.12, .34, 0), mat('#C8D0D3', .3, .6)); cyl(.42, .06, (.12, .34, 0), mat('#C8D0D3', .3, .6))
    # Sayfanın parçaları tek tek yerine oturur, sonra dağılır
    for i, (w, h, x, z, c) in enumerate(((1.66, .2, 0, .8, '#0D3F3D'), (.76, .42, -.45, .3, '#4FA8FF'), (.76, .18, .45, .54, '#F2B632'), (.76, .18, .45, .3, '#D65C94'), (1.66, .16, 0, .07, '#3DBB6C'))):
        o = box((w, .09, h), (0, 0, 0), mat(c, .45), .03, parent=e)
        def f(t, o=o, i=i, x=x, z=z):
            u = ease((t - .08 * i) / .16) * (1 - ease((t - .86) / .12)); o.location = (x, -.12 - .5 * (1 - u), z + .75 * (1 - u)); o.scale = (max(.001, u),) * 3; o.rotation_euler[1] = (1 - u) * (.6 if i % 2 else -.6)
        anim(f)
    p = person((-1.2, -.35, 0), '#FFC42E', .55, hat='#FFC42E', scale=1.15, wave=True); person((1.32, -.25, 0), '#2A9D8F', -.5, scale=1.1, hair=1, skin=1, wave=True, ph=.4)
    g = empty((.55, -.85, .2)); torus(.17, .06, (0, 0, 0), mat('#8795A1', .3, .6), (pi / 2, 0, 0), g); [box((.09, .1, .09), (.24 * math.cos(a), 0, .24 * math.sin(a) - .045), mat('#8795A1', .3, .6), .01, parent=g) for a in [i * TAU / 8 for i in range(8)]]; spin(g, 1, 1)
def yayin():
    disc('#C6D8F2'); laptop((0, .1, 0), '#2A9D8F', 0, s=2.7); e = empty((0, -.12, .5), scale=.75); rocket(e)
    def f(t): u = ease(t / .85) ** 1.5; e.location = (.04 * math.sin(40 * t) * (1 - u), -.12, .42 + 2.6 * u); 
    anim(f)
    for i in range(16):
        o = ball(.1, (0, 0, 0), mat(('#FFC42E', '#FF8A3C', W, W)[i % 4], .7, emit=(.7, .7, 0, 0)[i % 4]), sub=2)
        def g(t, o=o, i=i): u = (t * 2 + i / 16) % 1; a = i * 2.4; o.location = (math.cos(a) * u * .8, -.12 + math.sin(a) * u * .4, .18 + .28 * u); k = (.05 + .5 * u * (1 - u)) * max(0, 1 - t * 1.05) + .001; o.scale = (k * .8,) * 3
        anim(g)
    for i, x in enumerate((-1.3, 1.3)): person((x, -.25, 0), ('#D65C94', '#F2B632')[i], (.4, -.4)[i], wave=True, skin=i, hair=i, ph=i * .4, scale=1.1)
def kure(loc, r):
    e = empty(loc, (.25, 0, 0)); g = empty((0, 0, 0), parent=e); ball(r, (0, 0, 0), mat('#3B8FD9', .3), parent=g, sub=5)
    rnd = random.Random(5)
    for lat, lon, n, s in ((.75, .2, 9, .2), (.05, .5, 9, .2), (.7, 2.0, 11, .22), (.75, 3.2, 10, .22), (-.4, 3.0, 6, .16), (.55, 4.6, 9, .22), (-.3, 5.1, 8, .18), (-.1, 1.7, 4, .12)):
        for _ in range(n):
            a, b = lat + rnd.uniform(-.28, .28), lon + rnd.uniform(-.36, .36); ball(r * s, (r * .93 * math.cos(a) * math.cos(b), r * .93 * math.cos(a) * math.sin(b), r * .93 * math.sin(a)), mat('#57B26A', .7), parent=g, sub=2)
    return e, g
def dunya():
    disc('#0D5C56'); e, g = kure((0, .1, 1.05), .88); spin(g, 1)
    for i, (a, b, c) in enumerate(((.65, .3, '#D0402F'), (.5, 1.7, '#FFC42E'), (.7, 3.2, '#D0402F'), (-.35, 3.0, '#FFC42E'), (.45, 4.6, '#D0402F'), (-.2, 5.2, '#FFC42E'))):
        d = Vector((math.cos(a) * math.cos(b), math.cos(a) * math.sin(b), math.sin(a))); q = empty(d * .92, d.to_track_quat('Z', 'Y').to_euler(), g); cyl(.02, .2, (0, 0, 0), mat('#F7F3EA', .4), seg=8, parent=q); o = ball(.085, (0, 0, .24), mat(c, .3, emit=.3), parent=q, sub=2)
        def f(t, o=o, i=i): k = .085 * (1 + .3 * math.sin(TAU * (2 * t + i / 6))); o.scale = (k,) * 3
        anim(f)
    r = empty((0, .1, 1.05), (.35, -.25, 0)); torus(1.22, .012, (0, 0, 0), mat('#FFC42E', .4, emit=.5), parent=r); h = empty((0, 0, 0), parent=r)
    for k in range(2): u = empty((1.22 * (1 - 2 * k), 0, 0), (0, 0, pi * k), h, 1.35); box((.09, .3, .08), (0, 0, -.04), mat(W, .4), .03, parent=u); box((.42, .1, .025), (0, 0, 0), mat('#D0402F', .4), .01, parent=u); box((.03, .07, .14), (0, -.13, .02), mat('#D0402F', .4), .01, parent=u)
    spin(h, 1)
def ofis():
    disc('#CADBE8')
    for x, w, h, c, s in ((-.75, .7, 1.25, '#7FA6C9', 1), (.72, .72, 1.5, '#E7A44B', 2), (0, .82, 2.0, '#2A9D8F', 3)): box((w, .6, h), (x, .35, 0), mat(c, .4), .04); window_wall(x, .04, .28, w * .86, h - .4, 3, int(h * 4), seed=s)
    g = sign('GLOBAL', (0, -.02, 1.98), DARK, '#FFC42E', 1.05, .3, size=.22); swing(g, .06, 1)
    for i, c in enumerate(('#D0402F', '#3568DC', '#FFC42E')):
        x = -.95 + i * .95; cyl(.022, 1.15, (x, -.75, 0), mat('#C8D0D3', .3, .7), seg=10)
        for j in range(6):
            o = box((.085, .025, .3), (x + .055 + j * .078, -.75, .83), mat(c if j % 6 not in (2, 3) else W, .7), .004)
            def f(t, o=o, j=j, i=i): o.location[1] = -.75 + .012 * j * math.sin(TAU * (2 * t - j * .12 + i * .3)); o.location[2] = .83 + .008 * j * math.sin(TAU * (2 * t - j * .14 + i * .2))
            anim(f)
    a = person((-.45, -1.05, 0), '#22405C', 1.2, scale=.95, hair=1); b = person((.42, -1.05, 0), '#D65C94', -1.2, scale=.95, hair=3, skin=2, wave=True)
def ajans():
    disc('#E3D6EE'); [cyl(.06, .75, (x, .35, 0), mat('#4A5B63', .4, .5)) for x in (-.7, .7)]; e = empty((0, .35, .72)); box((2.3, .14, 1.15), (0, 0, 0), mat('#26333C', .4), .04, parent=e)
    # Panoda sırayla değişen üç reklam
    for i, (c, k) in enumerate((('#D65C94', 'YENİ'), ('#3568DC', 'TIKLA'), ('#FFC42E', 'HADİ!'))):
        o = empty((0, -.075, 0), parent=e); box((2.14, .03, 1.0), (0, 0, .075), mat(c, .5, emit=.3), .02, parent=o); text(k, .5, (0, -.03, .57), mat(W if i < 2 else DARK, .4, emit=.3), parent=o)
        def f(t, o=o, i=i): u = (t * 3 - i) % 3; o.scale = (1, 1, 1) if u < 1 else (.001,) * 3
        anim(f)
    for i in range(12):
        o = ball(.05, (-1.1 + i * .2, .25, 1.93), mat('#FFE27A', .3, emit=2.5), sub=2)
        def g(t, o=o, i=i): k = .055 if int(t * 12 + i) % 3 else .03; o.scale = (k,) * 3
        anim(g)
    person((-.95, -.55, 0), '#22303C', .5, pants='#22303C', scale=1.1, hair=0, wave=True); b = empty((.75, -.65, 0)); [coin((0, 0, i * .1), .22, parent=b) for i in range(5)]; c = coin((.2, -.9, .3), .2, (pi / 2, 0, 0)); spin(c, 1, 2); bob(c, .08, 1)
def futbolcu():
    disc('#7CC17A'); [box((.06, .06, 1.5), (x, .75, 0), mat(W, .4), .02) for x in (-1.0, 1.0)]; box((2.06, .06, .06), (0, .75, 1.47), mat(W, .4), .02); [box((.012, .012, 1.45), (-.9 + i * .2, .8, 0), mat('#EEF4F2', .6), 0) for i in range(10)]; [box((1.96, .012, .012), (0, .8, .2 + i * .2), mat('#EEF4F2', .6), 0) for i in range(7)]
    p = person((-.3, -.2, 0), '#FFC42E', .25, pants='#3568DC', scale=1.5, hair=2, skin=1, wave=True); bob(p, .05, 2)
    e = empty((.6, -.45, .22)); ball(.21, (0, 0, 0), mat(W, .4), parent=e); [ball(.07, Vector(v).normalized() * .165, mat('#171717', .4), parent=e, sub=2) for v in ((1, 0, .3), (-1, .2, .2), (0, -1, 0), (.2, 1, .1), (0, .1, 1), (.1, 0, -1), (.7, -.7, .8), (-.7, -.7, -.6))]
    def f(t): u = (2 * t) % 1; e.location[2] = .22 + 4 * 1.05 * u * (1 - u); e.rotation_euler = (TAU * t, TAU * t, 0)
    anim(f)
def sarkici():
    disc('#4B2E6B'); cyl(1.05, .16, (0, 0, 0), mat('#E9CDF2', .5), seg=48)
    for i, (x, c) in enumerate(((-1.05, '#FF6FB0'), (1.05, '#4FC3F7'))):
        l = empty((x, .55, 1.95), (0, 0, 0)); cyl(.12, .2, (0, 0, -.1), mat('#26333C', .4), parent=l); cyl(.1, 1.75, (0, 0, -1.85), mat(c, .9, emit=.6, alpha=.22), r2=.05, parent=l).scale = (3.2, 3.2, 1); swing(l, .3, 1, i * .5, 1)
    p = person((0, 0, .16), '#FF4F9A', 0, pants='#FF4F9A', scale=1.5, hair=3, skin=2, wave=True); swing(p, .3, 1); bob(p, .05, 4); cyl(.02, .8, (-.05, -.42, .16), mat('#C8D0D3', .3, .7), seg=10); ball(.075, (-.05, -.42, 1.03), mat('#171717', .4), sub=2)
    [nota(None, i, ('#FFC42E', '#4FC3F7', '#FF6FB0')[i % 3]) for i in range(5)]
def grup():
    disc('#1F2F57'); cyl(1.35, .14, (0, 0, 0), mat('#8FD3FF', .3, emit=.35), seg=48)
    for i, (x, y, c, s) in enumerate(((-.8, .1, '#4FC3F7', 0), (0, -.25, '#FF6FB0', 2), (.8, .1, '#B6F36B', 0))):
        p = person((x, y, .14), c, 0, pants=W, scale=1.25, hair=(3, 1, 0)[i], skin=s, wave=True, ph=.0); swing(p, .55, 2); bob(p, .09, 4, .1 * i); bob(p, .1, 1, 0, 0)
    for i in range(18):
        o = box((.07, .02, .07), (0, 0, 0), mat(('#FFC42E', '#FF6FB0', '#4FC3F7')[i % 3], .4, emit=.4), .005)
        def f(t, o=o, i=i): u = (t + i * .618) % 1; o.location = (-1.3 + 2.6 * ((i * .37) % 1), .4 * math.sin(i), 2.05 * (1 - u) + .1); o.rotation_euler = (9 * u + i, 5 * u, i)
        anim(f)
def oyuncu():
    disc('#E8D9B5'); box((.85, 2.6, .03), (0, -.1, 0), mat('#C0342A', .8), .01); [cyl(.045, .62, (x, y, 0), G(), seg=14) or ball(.08, (x, y, .66), G(), sub=2) for x in (-.62, .62) for y in (-.85, .2)]
    p = person((0, -.25, .03), '#171717', .0, pants='#171717', scale=1.5, hair=0, skin=1, wave=True); swing(p, .25, 1); box((.12, .06, .1), (0, -.5, 1.02), mat('#D0402F', .5), .02)
    e = empty((-.02, .75, 1.05)); box((1.0, .08, .62), (0, 0, 0), mat('#26333C', .4), .03, parent=e); h = empty((-.5, 0, .66), parent=e); [box((.2, .085, .14), (.1 + i * .2, 0, 0), mat(W if i % 2 else '#26333C', .4), .01, parent=h) for i in range(5)]
    def f(t): h.rotation_euler[1] = -.55 * abs(math.sin(TAU * t))
    anim(f)
    kamera(-1.2, -.45, .75, .15); kamera(1.2, -.45, -.75, .6)
SITE = dict(site_kur=kur, site_yayin=yayin, site_dunya=dunya, site_ofis=ofis, site_ajans=ajans, site_futbolcu=futbolcu, site_sarkici=sarkici, site_grup=grup, site_oyuncu=oyuncu)
olay.OLAY.update(SITE)
if __name__ == '__main__':
    only = None if sys.argv[2] == 'hepsi' else [int(x) for x in sys.argv[2].split(',')]
    for n in sys.argv[3:]:
        try: olay.run(n, sys.argv[1], only)
        except Exception:
            import traceback; traceback.print_exc(); print('HATA', n)
        else: print(n, 'tamam', flush=True)
