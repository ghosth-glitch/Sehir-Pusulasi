import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from sahne import *
from olay import coin
def model():
    box((2.3, 1.5, 1.35), (0, 0, 0), mat('#F6EFE2', .7), .08); box((2.36, 1.56, .2), (0, 0, 0), mat('#8B7D6B', .8), .04)
    saw(0, 0, 1.36, 3, .76, 1.45, '#FFC42E', .62)
    box((.95, .1, .62), (-.45, -.76, .32), mat('#FFE3A3', .3, emit=.9), .03); box((.5, .1, .92), (.68, -.76, .1), mat('#24403E', .5), .03)
    awning(0, -.76, 1.12, 2.3, '#D0402F', 7)
    cyl(.2, 1.7, (.75, .75, .6), mat('#E9DEC9', .7), r2=.16); cyl(.18, .18, (.75, .75, 2.0), mat('#D0402F', .5))
    for x, z, r in [(.85, 2.55, .2), (1.08, 2.85, .27), (1.4, 3.1, .33)]: ball(r, (x, .75, z), mat('#FFFFFF', .9))
    for i in range(4): coin((-1.35 + .05 * (i % 2), -1.0, i * .13), .36, h=.12)
    coin((-.85, -1.3, 0), .36, h=.12)
def go(out, px=1024):
    for name, ort in (('simge', 4.75), ('simge-on', 6.5)):
        reset(); ANIM.clear(); model(); stage_world(ort, (-.12, -.2, 1.42), (px, px), -28, 22, 48 if px > 500 else 16, True, 3.6, .85); render_loop(f'{out}/{name}', 1)
go(sys.argv[1], int(sys.argv[2]))
