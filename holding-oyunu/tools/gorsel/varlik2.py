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
Y2 = [f for f in 'dogalgaz kahve pamuk eur eth tahvil dunya ruzgar denizci sigorta cip oyun telekom medya cimento celik maden oto savunma ilac market besin dokuma otel'.split()]
if __name__ == '__main__':
    for n in (Y2 if sys.argv[2] == 'hepsi' else sys.argv[2:]):
        reset(); ANIM.clear(); globals()[n](); stage_world(2.75, (0, 0, .68), (200, 200), -30, 24, 32, True, 3.4, 1.0); render_loop(f'{sys.argv[1]}/varlik-{n}', 1); print(n, flush=True)
