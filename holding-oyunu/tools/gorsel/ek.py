import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import olay
from olay import *
def kira():
    disc('#F2DDB9'); house(-.35, .35, '#4B8F8C', .72); sign('KİRALIK', (1.0, -.05, .75), '#D0402F', w=1.0, h=.4, size=.26); cyl(.03, .8, (1.0, 0, 0), mat('#A87848'), seg=8)
    k = empty((.75, -.6, .75), (0, .3, 0)); torus(.17, .05, (0, 0, .2), G(), (pi / 2, 0, 0), k); box((.08, .08, .5), (0, 0, -.45), G(), .02, parent=k); box((.16, .07, .07), (.1, 0, -.42), G(), .015, parent=k); box((.12, .07, .07), (.09, 0, -.26), G(), .015, parent=k); swing(k, .35, 2, 0, 1); person((-1.15, -.45, 0), '#22405C', .4, wave=True)
def cirak():
    disc('#CFE0F0'); desk((0, .1)); 
    for i, x in enumerate((-.9, -.3, .35)): person((x, -.5, 0), ['#F2B632', '#2A9D8F', '#E4572E'][i], pi - .2, skin=i, hair=i, scale=.95, ph=i * .3)
    p = person((.0, .75, 0), '#2A6F97', 0, hat=SIGN, scale=1.2, wave=True); b = box((1.7, .06, .9), (0, 1.15, .9), mat('#245A4B', .9), .03); g = empty((.45, 1.05, 1.45), (pi / 2, 0, 0)); cyl(.17, .05, (0, 0, 0), mat('#FFFFFF', .6), parent=g); [box((.08, .1, .05), (.18 * math.cos(i * TAU / 6), .18 * math.sin(i * TAU / 6), 0), mat('#FFFFFF', .6), .01, (0, 0, i * TAU / 6 + pi / 2), g) for i in range(6)]; spin(g, 1 / 3, 1) if 0 else None; text('2+2', .36, (-.35, 1.1, 1.4), mat('#FFFFFF', .7))
def iade():
    disc('#F1CDBD')
    for i, (x, y, z) in enumerate([(-.6, .3, 0), (0, .45, 0), (.6, .3, 0), (-.3, .35, .52), (.3, .38, .52)]): box((.55, .5, .5), (x, y, z), mat('#C99C67', .85), .02); box((.12, .51, .505), (x, y, z), mat('#E8D3A4', .7), .004)
    c = empty((.05, -.05, 1.25)); m = mat('#D0402F', .4); [box((.75, .1, .16), (0, 0, -.08), m, .03, (0, a, 0), c) for a in (pi / 4, -pi / 4)]; swing(c, .25, 2, 0, 1); person((-1.1, -.45, 0), '#5C6BC0', .5, hair=2); person((1.0, -.45, 0), '#F2B632', -.5, skin=2, hair=3, wave=True)
def kres():
    disc('#F7D9E5'); house(0, .65, '#E4572E', .6); s = empty((.0, -.45, .3)); box((1.5, .22, .07), (0, 0, 0), mat('#3568DC', .4), .03, parent=s); prism(((-.18, 0), (.18, 0), (0, .3)), .26, (0, -.45, 0), mat(SIGN, .4)); [person((x, 0, .05), c, pi / 2 * (-1 if x > 0 else 1), scale=.6, skin=i, hair=i, parent=s) for i, (x, c) in enumerate([(-.6, '#F2B632'), (.6, '#D65C94')])]; swing(s, .2, 1, 0, 1); [box((.26, .26, .26), (x, y, z), mat(c, .5), .04) for x, y, z, c in [(-1.2, -.1, 0, '#2A9D8F'), (-.92, .02, 0, '#F2B632'), (-1.06, -.05, .26, '#D0402F')]]; person((1.15, .1, 0), '#9555CC', -.4, wave=True, hair=3)
def akraba():
    disc('#DDE6C8'); desk((.35, .3)); person((.35, .85, 0), '#22405C', 0, scale=1.25, pants='#1B2A3A'); p = person((-.75, -.25, 0), '#E07B39', .6, scale=1.35, wave=True, hair=3, pants='#6B4E3D'); q = text('?', .75, (-.7, -.2, 1.85), mat('#D0402F', .4, emit=.2), ext=.05); swing(q, .35, 1, 0, 1); bob(q, .06, 2); paper((.35, .2, .67), (0, 0, .1), .9)
def fuar():
    disc('#C9E1EE'); g = empty((0, .4, 1.0)); ball(.55, (0, 0, 0), mat('#3E8FD0', .4), parent=g, sub=4)
    for a, b, r in [(.2, .3, .3), (1.6, -.2, .28), (2.9, .4, .33), (4.2, -.4, .24), (5.2, .5, .26), (.9, -.7, .2)]: v = (.36 * math.cos(a) * math.cos(b), .36 * math.sin(a) * math.cos(b), .36 * math.sin(b)); ball(r, v, mat('#69B55B', .7), parent=g)
    spin(g, 1); cyl(.3, .12, (0, .4, 0), mat('#8A5A34', .5)); cyl(.06, .4, (0, .4, .1), G())
    for i, (x, c) in enumerate([(-1.1, '#D0402F'), (-.8, '#F2B632'), (.8, '#2A9D8F'), (1.1, '#5C6BC0')]): cyl(.022, 1.2, (x, .5, 0), mat('#C8D0D3', .3, .7), seg=8); f = empty((x, .5, .9)); box((.36, .03, .24), (.18, 0, 0), mat(c, .6), .01, parent=f); swing(f, .3, 2, i * .2, 2)
    person((-.8, -.45, 0), '#22405C', .3, pants='#1B2A3A'); person((-.1, -.65, 0), '#D65C94', 0, wave=True, skin=1); person((.75, -.4, 0), '#0F5A55', -.4, skin=3)
def kara_para():
    disc('#C2C0CC'); b = empty((.35, -.1, .1)); box((1.2, .75, .28), (0, 0, 0), mat('#3A2A22', .5), .05, parent=b); l = empty((0, .37, .28), (-.35, 0, 0), b); box((1.2, .1, .72), (0, 0, 0), mat('#3A2A22', .5), .04, parent=l); [cash((-.29 + (i % 2) * .58, -.17 + (i // 2) * .34, .22), 0, b, .68) for i in range(4)]; bob(l, .0, 1); p = person((-.85, .2, 0), '#171E22', .5, hat='#171E22', pants='#171E22', scale=1.5); box((.3, .05, .07), (-.79, -.08, 1.28), mat('#050708', .2), .02, (0, 0, .5))
    c = person((1.25, .55, 0), '#22405C', -.6, scale=1.1)
def iflas():
    disc('#D9A79F'); box((1.9, 1.2, 1.25), (0, .45, 0), mat('#CFC6B6', .9), .05); box((2.05, 1.35, .14), (0, .45, 1.25), mat('#7D7A78', .8), .03); [box((.5, .06, .5), (x, -.16, .4), mat('#39474A', .4), .01) for x in (-.6, .6)]; box((.42, .06, .85), (0, -.16, 0), mat('#5A3A2A', .8), .02)
    [box((.85, .05, .11), (x, -.21, .6), mat('#A87848', .9), .01, (0, a, 0)) for x in (-.6, .6) for a in (.6, -.6)]; s = sign('KAPANDI', (0, -.3, 1.02), '#D0402F', w=1.1, h=.36, size=.25); swing(s, .08, 1, 0, 1); person((-.95, -.6, 0), '#8A9296', .5, hair=1); box((.35, .28, .25), (-.55, -.75, 0), mat('#C99C67', .85), .02)
    for i in range(5):
        o = box((.09, .06, .012), (0, 0, 0), mat('#C47B3A', .9), .004)
        def f(t, o=o, i=i): u = (t + i / 5) % 1; o.location = (1.5 - 2.9 * u, -.6 - .1 * i % .5, .25 + .35 * math.sin(6 * u + i) ** 2); o.rotation_euler = (9 * u + i, 5 * u, i)
        anim(f)
def hedef():
    e = empty((0, .1, .95), (-.12, 0, 0)); [cyl(r, .1 + i * .03, (0, 0, 0), mat(c, .5), rot=(pi / 2, 0, 0), seg=48, parent=e) for i, (r, c) in enumerate([(.85, '#D0402F'), (.65, '#FFFFFF'), (.45, '#D0402F'), (.24, SIGN)])]; [cyl(.05, .9, (x, .25, 0), mat('#8A5A34'), rot=(-.1, x * .2, 0)) for x in (-.45, .45)]
    a = empty((0, 0, 0), parent=e); cyl(.03, .9, (0, -.15, 0), mat('#8A5A34'), rot=(pi / 2, 0, 0), parent=a); cyl(.07, .16, (0, -.12, 0), mat('#39474A', .3, .6), r2=.01, rot=(-pi / 2, 0, 0), parent=a); box((.24, .2, .02), (0, -.98, 0), mat('#2A9D8F'), .005, parent=a); box((.02, .2, .24), (0, -.98, -.12), mat('#2A9D8F'), .005, parent=a)
    def f(t): u = min(1, t * 4); a.location[1] = -1.3 * (1 - u) ** 2 ; a.rotation_euler[0] = .1 * math.sin(40 * t) * max(0, 1 - max(0, t - .25) * 4) if t > .25 else 0
    anim(f)
def kutlama():
    disc('#F9E2A0'); tower(0, .4, .9, .8, 4, '#0F5A55', 3, fh=.32, cols=3); star((0, .4, 1.78), .3)
    for i, x in enumerate((-1.1, -.65, .7, 1.15)): p = person((x, -.35 + .15 * (i % 2), 0), ['#D0402F', '#2A9D8F', '#F2B632', '#9555CC'][i], .1, wave=True, skin=i, hair=i, ph=i * .25, hat=SIGN if i == 1 else None); bob(p, .1, 2, i * .25)
    cs = ['#FFC42E', '#D0402F', '#2A9D8F', '#5C6BC0']
    for i in range(30):
        o = box((.09, .02, .06), (0, 0, 0), mat(cs[i % 4], .6), .004); x = -1.4 + 2.8 * ((i * .618) % 1); y = .8 - ((i * .37) % 1) * 1.4
        def f(t, o=o, i=i, x=x, y=y): u = (t + i * .137) % 1; o.location = (x, y, 2.3 * (1 - u)); o.rotation_euler = (TAU * 2 * t + i, TAU * t + i, i); k = min(1, u * 8, (1 - u) * 8) + .001; o.scale = (k,) * 3
        anim(f)
# yaşam tarzı
def araba():
    e = empty((0, 0, 0), (0, 0, -.5)); o = car('#C0282A', parent=e, k=0); o.scale = (1.35,) * 3; box((.9, .8, .04), (.0, 0, .0), mat('#C0282A'), .01, parent=e).scale = (.001,) * 3; [cyl(.17, .06, (.85, s * .22, .3), mat('#E7ECEE', .2, .6), rot=(0, pi / 2, 0), parent=e) for s in (-1, 1)]; box((.05, .3, .18), (.86, 0, .2), mat('#E7ECEE', .2, .6), .02, parent=e)
def daire(): tower(0, 0, 1.0, .9, 6, SIGN, 5, fh=.27, cols=3); box((1.3, .25, .06), (0, -.5, 1.05), mat('#FFFFFF'), .02); tree(.75, -.3, .55); tree(-.75, -.2, .5, 1)
def yali():
    box((2.4, .9, .1), (0, -.45, -.12), mat('#4FA9D0', .1), .03); box((1.7, .8, .8), (0, .35, 0), mat('#C8553D', .7), .04); box((1.3, .7, .5), (0, .35, .8), mat('#C8553D', .7), .04); prism(((-.85, 0), (.85, 0), (0, .38)), .95, (0, .35, 1.3), mat('#7A3B2B', .8)); [box((.2, .05, .36), (x, -.06, z), mat('#FFFFFF'), .01) for z, xs in ((.25, (-.6, -.2, .2, .6)), (.88, (-.4, 0, .4))) for x in xs]; [box((.13, .07, .28), (x, -.07, z + .04), mat('#FFE3A3', emit=.6), .008) for z, xs in ((.25, (-.6, -.2, .2, .6)), (.88, (-.4, 0, .4))) for x in xs]; tree(1.05, .5, .8); box((1.9, .3, .1), (0, -.15, 0), mat('#E9DEC9'), .02)
def yat():
    cyl(1.15, .08, (0, 0, -.1), mat('#4FA9D0', .1), seg=48); e = empty((0, 0, .02), (0, 0, -.5)); prism(((-.95, .42), (1.2, .5), (.75, 0), (-.8, 0)), .55, (0, 0, 0), mat('#FFFFFF', .2), .07, parent=e); prism(((-.7, 0), (.45, 0), (.15, .28), (-.7, .28)), .42, (0, 0, .46), mat('#FFFFFF', .2), .05, parent=e); box((.72, .44, .11), (-.22, 0, .54), mat('#22343B', .1), .02, parent=e); prism(((-.6, 0), (.05, 0), (-.12, .22), (-.6, .22)), .36, (0, 0, .74), mat('#FFFFFF', .2), .04, parent=e); cyl(.02, .45, (-.4, 0, .95), mat('#C8D0D3', .3, .6), seg=8, parent=e); box((1.7, .56, .05), (0, 0, .28), mat('#0F5A55'), .01, parent=e)
def jet():
    e = empty((0, 0, .75), (0, -.2, -.5)); w = mat('#F7F3EA', .2); ball(.24, (0, 0, 0), w, (4, 1, 1), e); prism(((.15, 0), (-.3, 0), (-.55, 0), (-.2, 0)), .1, (0, 0, 0), w, 0, parent=e) if 0 else None; [box((.36, 1.0, .05), (-.12, s * .5, -.06), mat('#0F5A55', .3), .02, (0, 0, -s * .38), e) for s in (-1, 1)]; [cyl(.1, .36, (-.72, s * .28, .1), mat('#C8D0D3', .3, .6), rot=(0, pi / 2, 0), parent=e) for s in (-1, 1)]; prism(((-.98, 0), (-.62, 0), (-.95, .48), (-1.12, .48)), .06, (0, 0, .1), mat('#0F5A55', .3), .02, parent=e); box((.2, .75, .04), (-1.02, 0, .56), mat('#FFC42E', .3), .02, parent=e); [ball(.04, (.45 - i * .19, -.22, .07), mat('#22343B', .1), parent=e, sub=2) for i in range(5)]; box((1.6, .02, .035), (0, -.24, -.03), mat('#FFC42E', .3), .005, parent=e)
def ada():
    cyl(1.25, .1, (0, 0, 0), mat('#4FB9D6', .1), seg=48); ball(.8, (0, 0, .06), mat('#F0D9A0', .95), (1, .85, .28)); ball(.55, (-.1, .1, .16), mat('#69B55B', .95), (1, .9, .4))
    for x, y, h, r in [(-.25, .1, 1.1, .16), (.15, .2, .85, -.25)]:
        t = empty((x, y, .2), (0, r, 0)); cyl(.06, h, (0, 0, 0), mat('#9A6A3E', .9), r2=.04, parent=t); [ball(.3, (.24 * math.cos(a), .24 * math.sin(a), h - .02), mat('#3F9A4C', .8), (1.05, .3, .14), t, 2).__setattr__('rotation_euler', (0, .35, a)) for a in [k * TAU / 6 for k in range(6)]]; [ball(.055, (.07 * k, -.06, h - .1), mat('#6B4226'), parent=t, sub=2) for k in (-1, 1)]
    cyl(.02, .5, (.5, -.25, .2), mat('#FFFFFF'), seg=8); cyl(.34, .18, (.5, -.25, .65), mat('#E4572E', .6), r2=.02, seg=16)
def kulup():
    ico = ball(.62, (-.1, -.1, .62), mat('#FFFFFF', .35), sub=4); import bmesh as B
    ph = (1 + 5 ** .5) / 2
    for v in [(0, s, t * ph) for s in (-1, 1) for t in (-1, 1)] + [(s, t * ph, 0) for s in (-1, 1) for t in (-1, 1)] + [(t * ph, 0, s) for s in (-1, 1) for t in (-1, 1)]:
        d = Vector(v).normalized(); c = cyl(.2, .05, tuple(Vector((-.1, -.1, .62)) + d * .575), mat('#1D2A33', .4), seg=5, bevel=.01); c.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    e = empty((.7, .4, 0), (0, 0, -.2), scale=.8); cyl(.2, .12, (0, 0, 0), mat('#5A3520'), parent=e); cyl(.06, .4, (0, 0, .1), G(), parent=e); cyl(.16, .5, (0, 0, .45), G(), r2=.36, parent=e)
olay.OLAY.update(kira=kira, cirak=cirak, iade=iade, kres=kres, akraba=akraba, fuar=fuar, kara_para=kara_para)
YAS = dict(araba=araba, daire=daire, yali=yali, yat=yat, jet=jet, ada=ada, kulup=kulup)
KUT = ('iflas', 'kutlama', 'hedef')
def run(name, out, only):
    if name in olay.OLAY: return olay.run(name, out, only)
    reset(); ANIM.clear()
    if name in YAS: YAS[name](); stage_world(2.95, (0, 0, .62), (240, 240), -28, 22, 32, True, 3.4, 1.0); return render_loop(f'{out}/yasam-{name}', 1, [0] if only else None)
    globals()[name](); stage_world(4.35 if name != 'hedef' else 2.7, (0, 0, .78 if name != 'hedef' else .85), (360, 360), -22, 22 if name != 'hedef' else 12, 20, True, 3.4, .85); render_loop(f'{out}/{name}', 24, only)
if __name__ == '__main__':
    only = None if sys.argv[2] == 'hepsi' else [int(x) for x in sys.argv[2].split(',')]
    for n in sys.argv[3:]:
        try: run(n, sys.argv[1], only); print(n, 'tamam', flush=True)
        except Exception:
            import traceback; traceback.print_exc(); print('HATA', n)
