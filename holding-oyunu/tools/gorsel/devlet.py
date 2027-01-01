"""Devlet kredisi, cephe ve barış masası sahneleri."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import olay
from olay import *
W = '#F7F3EA'
def bayrak(x, y, h, c1, c2, ph=0, parent=None):
    cyl(.025, h, (x, y, 0), mat('#C8D0D3', .3, .7), seg=10, parent=parent)
    for j in range(6):
        o = box((.085, .025, .34), (x + .055 + j * .078, y, h - .36), mat(c1 if j < 3 else c2, .7), .004, parent=parent)
        def f(t, o=o, j=j): o.location[1] = y + .013 * j * math.sin(TAU * (2 * t - j * .12 + ph))
        anim(f)
def kredi():
    disc('#D8E2D3'); m = mat(W, .6); [box((2.1 - i * .12, 1.0 - i * .1, .09), (0, .5, i * .09), m, .02) for i in range(3)]; box((1.7, .7, .8), (0, .55, .27), mat('#E6DFCF', .7), .02)
    [cyl(.075, .8, (-.75 + i * .3, .12, .27), m, seg=18) for i in range(6)]; box((1.9, .95, .12), (0, .5, 1.07), m, .02); prism(((-.95, 0), (.95, 0), (0, .42)), .8, (0, .5, 1.19), m, .02); bayrak(0, .5, .0 + 1.0, '#D0402F', '#FFFFFF', 0, empty((0, 0, 1.35)))
    a = person((-.62, -.65, 0), '#22405C', 1.15, scale=1.15, hair=1); b = person((.35, -.65, 0), '#0F5A55', -1.15, scale=1.15, hair=2, skin=1, wave=True); bob(a, .02, 2)
    e = empty((-.13, -.68, .5)); box((.36, .14, .26), (0, 0, 0), mat('#6B4226', .4), .04, parent=e); torus(.07, .018, (0, 0, .29), mat('#3B2F26', .4), (pi / 2, 0, 0), e); bob(e, .3, 1, 0, 0)
    [coin((1.15, -.45, i * .1), .24) for i in range(6)]; cash((-1.25, -.35, 0), .3); cash((-1.22, -.35, .2), .1); c = coin((1.15, -.45, 1.05), .22, (pi / 2, 0, 0)); spin(c, 1, 2); bob(c, .1, 2)
def tank(x, y, c, rot, ph):
    e = empty((x, y, 0), (0, 0, rot)); m = mat(c, .7); box((.72, .46, .2), (0, 0, .13), m, .06, parent=e); [box((.8, .13, .2), (0, k, .02), mat('#2C332E', .8), .08, parent=e) for k in (-.23, .23)]; t = empty((-.04, 0, .33), parent=e); cyl(.19, .15, (0, 0, 0), m, seg=20, parent=t); cyl(.035, .5, (.12, 0, .08), m, rot=(0, pi / 2, 0), parent=t); swing(t, .18, 1, ph); bob(e, .09, 1, ph, 0)
    k = ball(.12, (.68, 0, .41), mat('#FFC42E', .5, emit=2), parent=e, sub=2)
    def f(u): z = .14 if (u * 2 + ph) % 1 < .1 else .0001; k.scale = (z,) * 3
    anim(f)
def cephe():
    disc('#B9A77E'); cyl(1.62, .02, (0, 0, .01), mat('#8FA873', .9), seg=64, bevel=0).scale = (1, 1, 1)
    for i in range(9):
        a = -.95 + i * .24; o = box((.16, .24, .13), (.09 * math.sin(i * 1.7), a, .02), mat('#C9B27C', .95), .05); box((.16, .2, .11), (.09 * math.sin(i * 1.7), a + .1, .13), mat('#BBA36C', .95), .05)
    tank(-.95, .3, '#5F7F58', 0, 0); tank(.95, .1, '#A9764A', pi, .5); bayrak(-1.2, -.6, 1.1, '#3568DC', '#FFFFFF'); bayrak(.95, -.75, 1.1, '#D0402F', '#FFC42E', .3); tree(-.6, 1.1, .8); tree(1.0, .95, .7, ph=.4); tree(-1.25, .95, .6, ph=.2)
    [smoke(x, .9, .3, .42, 5, '#8A8F92') for x in (.3,)]; person((-.6, -.85, 0), '#5F7F58', .9, pants='#3D5239', hat='#3D5239', scale=.95); person((.42, -.95, 0), '#A9764A', -.9, pants='#6B4A2E', hat='#6B4A2E', scale=.95)
def baris():
    disc('#CFE3F2'); cyl(.62, .08, (0, 0, .5), mat('#A8683C', .5), seg=40); cyl(.12, .5, (0, 0, 0), mat('#7F4C2A', .6)); paper((0, -.12, .6), (0, 0, .1), .8); bayrak(-1.15, .55, 1.4, '#3568DC', '#FFFFFF'); bayrak(.85, .55, 1.4, '#D0402F', '#FFC42E', .4)
    person((-.85, .05, 0), '#22405C', 1.3, scale=1.2, hair=1, wave=True); person((.85, .05, 0), '#6B2F3A', -1.3, scale=1.2, hair=0, skin=1, wave=True, ph=.5); person((0, .8, 0), '#0F5A55', 0, scale=1.2, hair=3, skin=2)
    for i in range(3):
        e = empty((0, 0, 0)); m = mat('#FFFFFF', .5, emit=.15); ball(.1, (0, 0, 0), m, (1.5, .8, .8), e, 2); ball(.065, (.15, 0, .06), m, parent=e, sub=2); w = [empty((0, k * .05, .04), parent=e) for k in (-1, 1)]; [box((.14, .24, .02), (0, k * .13, 0), m, .01, parent=x) for k, x in zip((-1, 1), w)]
        def f(t, e=e, i=i, w=w):
            a = TAU * (t + i / 3); e.location = (.95 * math.cos(a), .1 + .45 * math.sin(a), 1.75 + .12 * math.sin(2 * a)); e.rotation_euler = (0, 0, a + pi / 2); z = .6 * math.sin(TAU * (6 * t + i / 3)); w[0].rotation_euler[0] = -z; w[1].rotation_euler[0] = z
        anim(f)
olay.OLAY.update(devlet_kredi=kredi, devlet_cephe=cephe, devlet_baris=baris)
if __name__ == '__main__':
    only = None if sys.argv[2] == 'hepsi' else [int(x) for x in sys.argv[2].split(',')]
    for n in sys.argv[3:]: olay.run(n, sys.argv[1], only); print(n, 'tamam', flush=True)
