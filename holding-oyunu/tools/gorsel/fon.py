"""Fon grubu sahneleri: işlem odası ve tahtayı oynatan kukla ipleri."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import olay
from olay import *
UP, DN = '#3DBB6C', '#E5483A'
def oda():
    disc('#C9D8E6'); box((2.5, .12, 1.25), (0, .85, .55), mat('#1D2B36', .4), .04)
    # Duvar ekranında akan mum grafiği
    for i in range(11):
        o = box((.12, .04, .3), (-1.05 + i * .21, .77, .9), mat(UP if i % 3 else DN, .4, emit=.8), .01)
        def f(t, o=o, i=i): k = .55 + .4 * math.sin(TAU * (t - i * .11)) + .15 * math.sin(TAU * (2 * t + i * .3)); o.scale = (1, 1, .45 + .8 * k); o.location[2] = .68 + .5 * k
        anim(f)
    for i, (x, y, c) in enumerate(((-.95, .1, '#22405C'), (0, .1, '#D65C94'), (.95, .1, '#2A9D8F'))):
        box((.8, .42, .06), (x, y - .3, .4), mat('#A8683C', .5), .02); [box((.05, .36, .4), (x + k, y - .3, 0), mat('#7F4C2A', .6), .01) for k in (-.34, .34)]
        for k in (-.18, .18): m = empty((x + k, y - .34, .46), (0, 0, k * 1.2)); box((.32, .03, .24), (0, 0, .05), mat('#26333C', .4), .01, parent=m); box((.28, .02, .19), (0, -.02, .075), mat(('#4FC3F7', UP, '#FFC42E')[i], .3, emit=.9), .003, parent=m)
        p = person((x, y + .12, .1), c, 0, hair=i, skin=i, scale=1.0, wave=i == 1, ph=i * .3); bob(p, .025, 2, i * .3); swing(p, .2, 1, i * .33)
    b = person((-1.05, -.95, 0), '#171717', .7, scale=1.1, hair=1, wave=True); c = coin((1.0, -.95, .3), .24, (pi / 2, 0, 0)); spin(c, 1, 2); bob(c, .08, 1)
def tahta():
    disc('#3A2E4D'); bar = empty((0, .15, 2.0)); box((1.9, .09, .09), (0, 0, 0), mat('#A8683C', .5), .02, parent=bar); box((.09, .7, .09), (0, 0, .01), mat('#A8683C', .5), .02, parent=bar); swing(bar, .12, 1, 0, 1)
    for i in range(5):
        x = -.8 + i * .4; o = box((.22, .22, .5), (x, .15, .1), mat(UP if i != 2 else DN, .4, emit=.35), .03); w = cyl(.02, .3, (x, .15, .6), mat('#FFFFFF', .4), seg=8); ip = cyl(.008, 1, (x, .15, .9), mat('#FFE9B0', .5, emit=.4), seg=6, bevel=0)
        def f(t, o=o, w=w, ip=ip, i=i, x=x):
            z = .12 + .1 * i + .28 * (1 + math.sin(TAU * (t - i * .13))) / 2; top = 2.0 - x * math.sin(.12 * math.sin(TAU * t)); o.location[2] = z; w.location[2] = z + .5; ip.location[2] = z + .8; ip.scale[2] = max(.05, top - z - .8)
        anim(f)
    p = person((-1.2, -.55, 0), '#171717', .6, pants='#171717', hat='#171717', scale=1.25, wave=True); q = person((1.15, -.6, 0), '#8795A1', -.7, scale=1.05, hair=1, skin=1); l = empty((.8, -.95, .85), (0, .5, 0)); torus(.17, .03, (0, 0, 0), G(), (pi / 2, 0, 0), l); cyl(.025, .3, (0, 0, -.46), mat('#5A3520', .5), parent=l); swing(l, .25, 1, 0, 1)
olay.OLAY.update(fon_oda=oda, fon_tahta=tahta)
if __name__ == '__main__':
    only = None if sys.argv[2] == 'hepsi' else [int(x) for x in sys.argv[2].split(',')]
    for n in sys.argv[3:]: olay.run(n, sys.argv[1], only); print(n, 'tamam', flush=True)
