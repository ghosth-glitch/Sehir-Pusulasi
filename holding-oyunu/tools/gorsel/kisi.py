"""Yürüyen insan ve personel sprite'ları (izometrik, şeffaf yatay şerit).
bin/python tools/gorsel/kisi.py [ad-süzgeci]  → assets/ic/sprite/*.webp + src/ui/sim/sprites-kisi.json"""
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib
import bpy
from bpy_extras.object_utils import world_to_camera_view
from PIL import Image, ImageDraw, ImageFilter
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
CIK = KOK + '/assets/ic/sprite'; JS = KOK + '/src/ui/sim/sprites-kisi.json'
TMP = os.environ.get('KARE_KOK', '/tmp') + '/kisi'; os.makedirs(TMP, exist_ok=True); os.makedirs(CIK, exist_ok=True)
W, H, UPP = 136, 176, 126.
pi = math.pi

def kisi(ust='#E4572E', alt='#2F4858', ten=0, sac='#2C1F1A', stil='kisa', ayak='#2A211C', etek=None, ceket=None, yaka=None, kravat=None, canta=None, sirt=None, gozluk=False, sapka=None, onluk=None, atki=None, boy=1., poz=None, elde=None, sakal=None, kulaklik=False, yelek=None):
    """yüzü -Y. poz: None yürür, 'dur', 'calis'"""
    e = empty(scale=boy); sk = mat(SKIN[ten % 4], .55); p = mat(alt, .8); sh = mat(ust, .75); kol = mat(ceket or ust, .75); hr = mat(sac, .75)
    govde = empty((0, 0, 0), parent=e); arms = []
    for sx in (-1, 1):
        hip = empty((sx * .078, 0, .32), parent=e)
        if etek: cyl(.045, .3, (0, 0, -.3), sk, seg=14, parent=hip)
        else: cyl(.066, .32, (0, 0, -.3), p, r2=.078, seg=16, parent=hip)
        box((.115, .19, .07), (0, -.035, -.32), mat(ayak, .5), .03, parent=hip)
        if not poz: swing(hip, .62, 1, 0 if sx < 0 else .5, 0)
        a = empty((sx * .165, 0, .63), (0, sx * -.16, 0), parent=govde)
        ball(.058, (0, 0, 0), kol, parent=a, sub=3); cyl(.044, .2, (0, 0, -.2), kol, r2=.056, seg=14, parent=a)
        on = empty((0, 0, -.19), (-.25 if not poz else -.15, 0, 0), a); cyl(.036, .13, (0, 0, -.13), kol if ceket or poz == 'calis' else sk, r2=.043, seg=14, parent=on); ball(.05, (0, -.005, -.145), sk, parent=on, sub=3)
        arms.append((a, on))
        if not poz: swing(a, .42, 1, .5 if sx < 0 else 0, 0)
    # gövde
    cyl(.15, .2, (0, 0, .3), sh if not etek else mat(etek, .8), r2=.142, seg=24, bevel=.05, parent=govde)
    cyl(.142, .24, (0, 0, .46), sh, r2=.105, seg=24, bevel=.07, parent=govde)
    if etek: cyl(.2, .22, (0, 0, .2), mat(etek, .8), r2=.14, seg=24, parent=govde)
    else: cyl(.15, .07, (0, 0, .28), p, seg=24, parent=govde); cyl(.154, .025, (0, 0, .345), mat('#3A2A20', .5), seg=24, bevel=.005, parent=govde)
    if ceket:
        for sx in (-1, 1):
            o = cyl(.162, .42, (sx * .016, .012, .28), kol, r2=.118, seg=24, bevel=.05, parent=govde)
        box((.07, .05, .34), (0, -.125, .33), sh, .015, (-.1, 0, 0), govde)
    if yelek:
        cyl(.172, .36, (0, .0, .29), mat(yelek, .6), r2=.128, seg=24, bevel=.05, parent=govde); cyl(.164, .04, (0, .0, .4), mat('#F4F4F0', .3, emit=.5), r2=.159, seg=24, bevel=.004, parent=govde)
    if kravat: box((.035, .02, .22), (0, -.15, .4), mat(kravat, .5), .006, (-.14, 0, 0), govde)
    if yaka: torus(.075, .026, (0, -.005, .69), mat(yaka, .7), (.12, 0, 0), govde)
    if atki: torus(.088, .042, (0, -.005, .69), mat(atki, .9), (.12, 0, 0), govde); box((.07, .035, .2), (.05, -.135, .47), mat(atki, .9), .02, (-.1, 0, 0), govde)
    if onluk:
        box((.2, .03, .2), (0, -.142, .44), mat(onluk, .8), .02, (-.12, 0, 0), govde); box((.25, .035, .24), (0, -.158, .22), mat(onluk, .8), .02, parent=govde)
    if sirt: box((.22, .13, .3), (0, .17, .36), mat(sirt, .7), .055, parent=govde); box((.15, .05, .12), (0, .24, .38), mat(sirt, .6), .03, parent=govde)
    # baş
    cyl(.05, .08, (0, 0, .67), sk, seg=14, parent=govde); bas = empty((0, 0, .86), parent=govde); ball(.165, (0, 0, 0), sk, (1, .97, 1.02), bas)
    for sx in (-1, 1):
        ball(.021, (sx * .062, -.152, .012), mat('#1B1512', .2), (1, .6, 1.25), bas, 2); ball(.03, (sx * .165, 0, -.005), sk, (.6, 1, 1.1), bas, 2); ball(.024, (sx * .095, -.132, -.045), mat('#E58C78', .8), (1, .4, .7), bas, 2)
        box((.05, .012, .012), (sx * .062, -.158, .052), hr, .004, (0, sx * -.1, 0), bas)
    ball(.022, (0, -.166, -.022), sk, (1, .8, .9), bas, 2)
    if sakal: ball(.15, (0, -.035, -.05), mat(sakal, .9), (1, .95, .85), bas); ball(.105, (0, -.085, -.005), sk, (1.05, .8, .5), bas)
    if gozluk:
        for sx in (-1, 1): torus(.036, .007, (sx * .062, -.166, .012), mat('#22282B', .3), (pi / 2, 0, 0), bas)
        box((.05, .008, .008), (0, -.17, .014), mat('#22282B', .3), .002, parent=bas)
    if stil not in ('kel', 'ortu') and not sapka or stil in ('uzun', 'topuz', 'at'):
        ball(.174, (0, .022, .032), hr, (1.02, .95, .93), bas)
        o = ball(.1, (-.035, -.09, .122), hr, (1.15, .62, .46), bas); ball(.08, (.075, -.087, .12), hr, (1, .62, .5), bas)
    if stil == 'kel':
        for sx in (-1, 1): ball(.075, (sx * .115, .05, -.02), hr, (.7, 1.1, .8), bas)
        ball(.12, (0, .09, -.03), hr, (1.1, .7, .7), bas)
    if stil == 'uzun': ball(.15, (0, .06, -.09), hr, (1.13, .72, 1.25), bas); [ball(.06, (sx * .14, -.005, -.1), hr, (.75, 1, 1.9), bas) for sx in (-1, 1)]
    if stil == 'topuz': ball(.075, (0, .09, .19), hr, parent=bas)
    if stil == 'at': ball(.07, (0, .2, .05), hr, (.8, .9, 1), bas); ball(.06, (0, .235, -.06), hr, (.75, .8, 1.7), bas)
    if stil == 'ortu':
        ball(.186, (0, .022, .01), mat(sac, .8), (1.03, .95, 1.03), bas); ball(.15, (0, -.045, -.005), sk, (.9, .85, 1), bas); cyl(.15, .12, (0, .0, -.23), mat(sac, .8), r2=.12, seg=24, parent=bas)
    if sapka:
        k, c = sapka
        if k == 'kep': ball(.176, (0, .012, .035), mat(c, .6), (1.02, 1, .9), bas); box((.2, .15, .025), (0, -.19, .05), mat(c, .6), .012, (.12, 0, 0), bas)
        elif k == 'asci': cyl(.13, .1, (0, .01, .1), mat(c, .8), seg=24, parent=bas); ball(.165, (0, .01, .25), mat(c, .85), (1, 1, .62), bas)
        elif k == 'baret': ball(.185, (0, .01, .05), mat(c, .3), (1, 1.05, .85), bas); cyl(.205, .022, (0, -.015, .05), mat(c, .3), seg=26, parent=bas)
        elif k == 'hasir': cyl(.27, .022, (0, 0, .085), mat(c, .9), seg=28, parent=bas); cyl(.155, .12, (0, 0, .09), mat(c, .9), r2=.13, seg=24, parent=bas); cyl(.158, .035, (0, 0, .1), mat('#C23B2E', .8), r2=.153, seg=24, bevel=.004, parent=bas)
        elif k == 'bere': ball(.18, (0, .015, .045), mat(c, .95), (1.02, 1, .95), bas); torus(.162, .03, (0, .005, .06), mat('#FFFFFF', .95), parent=bas); ball(.045, (0, .01, .235), mat('#FFFFFF', .95), parent=bas)
    if kulaklik: torus(.18, .014, (0, .01, .02), mat('#22282B', .4), (pi / 2, 0, 0), bas); [ball(.045, (sx * .175, 0, 0), mat('#22282B', .4), (.6, 1, 1), bas) for sx in (-1, 1)]; box((.012, .13, .012), (-.15, -.1, -.05), mat('#22282B', .4), .003, (0, 0, .5), bas)
    if canta:
        k, c = canta; el = arms[1][1]
        if k == 'el': box((.09, .22, .18), (.02, -.0, -.36), mat(c, .5), .03, parent=el); torus(.05, .009, (.02, 0, -.19), mat(c, .5), (0, pi / 2, 0), el)
        elif k == 'evrak': box((.06, .3, .2), (.02, -.0, -.38), mat(c, .5), .02, parent=el); box((.065, .05, .03), (.02, 0, -.29), mat('#F1C453', .3, .8), .005, parent=el)
        elif k == 'capraz': box((.075, .2, .16), (-.175, .0, .25), mat(c, .6), .035, parent=govde); box((.42, .03, .03), (0, -.128, .48), mat(c, .6), .008, (0, -.75, 0), govde)
        elif k == 'baston': cyl(.012, .36, (0, -.03, -.5), mat('#6B4226', .5), seg=10, parent=el); torus(.035, .012, (0, -.02, -.14), mat('#6B4226', .5), (0, pi / 2, 0), el)
    if not poz:
        bob(govde, .018, 2, .12); swing(govde, .05, 1, .25, 2); swing(bas, .05, 1, .75, 2)
    elif poz == 'dur':
        for i, (a, on) in enumerate(arms): a.rotation_euler[0] = -.06
    else:
        for i, (a, on) in enumerate(arms):
            a.rotation_euler[0] = -.75; on.rotation_euler[0] = -.75; swing(a, .16, 1, i * .5, 0); swing(on, .2, 1, i * .5 + .15, 0)
        bob(govde, .008, 1); swing(bas, .12, 1, .1, 2); swing(bas, .06, 2, .0, 0)
        if elde:
            k, c = elde; t = empty((0, -.33, .5), parent=govde); bob(t, .012, 1, .1)
            if k == 'tablet': box((.24, .03, .17), (0, 0, -.04), mat('#1D2A33', .3), .015, (-.6, 0, 0), t); box((.21, .01, .14), (0, -.012, -.03), mat(c, .3, emit=.7), .003, (-.6, 0, 0), t)
            elif k == 'ekmek': cyl(.17, .025, (0, 0, -.04), mat('#B98A56', .8), parent=t); [ball(.075, (a, b, .03), mat(c, .5), (1.3, .8, .8), t) for a, b in ((-.07, .02), (.07, .03), (0, -.06))]
            elif k == 'tepsi': cyl(.19, .02, (0, 0, -.04), mat('#C8D0D3', .25, .7), parent=t); cyl(.1, .02, (-.05, 0, -.02), mat('#FFFFFF', .3), parent=t); ball(.05, (-.05, 0, .02), mat(c, .5), parent=t, sub=2); cyl(.028, .1, (.1, 0, -.02), mat('#F2B632', .2), parent=t)
            elif k == 'katla': box((.26, .2, .05), (0, 0, -.06), mat(c, .9), .02, parent=t); box((.26, .2, .05), (0, 0, -.01), mat('#F7F3EA', .9), .02, parent=t)
            elif k == 'kutu': box((.27, .22, .18), (0, 0, -.1), mat('#C99C67', .85), .015, parent=t); box((.05, .225, .185), (0, 0, -.1), mat(c, .6), .004, parent=t)
            elif k == 'sise': cyl(.045, .13, (.13, 0, -.04), mat(c, .1), parent=t); cyl(.022, .05, (.13, 0, .09), mat('#F1C453', .3, .8), parent=t); box((.1, .1, .08), (-.12, 0, -.03), mat('#F7E6FF', .5), .015, parent=t)
            elif k == 'kasa': box((.32, .22, .13), (0, 0, -.1), mat('#C08D55', .9), .015, parent=t); [ball(.055, (-.1 + (i % 3) * .1, -.05 + (i // 3) * .1, .05), mat(['#E5432D', '#F0A52B', '#7CB342'][i % 3], .4), parent=t, sub=2) for i in range(6)]
            elif k == 'pano': box((.2, .025, .26), (0, 0, -.08), mat('#8A5A34', .8), .01, (-.6, 0, 0), t); box((.17, .012, .21), (0, -.014, -.055), mat('#FFFFFF', .8), .003, (-.6, 0, 0), t); box((.07, .02, .03), (0, -.03, .16), mat('#C8D0D3', .3, .7), .005, (-.6, 0, 0), t)
            elif k == 'anahtar': cyl(.02, .2, (.1, 0, -.02), mat('#C8D0D3', .3, .8), rot=(0, .5, 0), parent=t); torus(.035, .016, (.21, 0, .18), mat('#C8D0D3', .3, .8), (pi / 2, 0, 0), t)
            elif k == 'laptop': box((.28, .18, .02), (0, 0, -.06), mat('#B9C2C6', .3, .5), .006, parent=t); box((.28, .015, .18), (0, -.1, -.05), mat('#B9C2C6', .3, .5), .006, (.25, 0, 0), t); ball(.02, (0, -.125, .04), mat(c, .4, emit=1), parent=t, sub=2)
    return e

KISI = {
    0: dict(ust='#F7F3EA', alt='#2B3A55', ceket='#34507A', kravat='#C23B2E', canta=('evrak', '#6B4226'), ayak='#1C1512'),
    1: dict(ust='#E0568F', etek='#5A3D8A', ten=2, sac='#5A3520', stil='uzun', canta=('el', '#F2B632'), ayak='#C23B2E'),
    2: dict(ust='#2A9D8F', alt='#C9A66B', ten=1, sac='#171717', stil='kisa', sirt='#E4572E', sakal='#241814', ayak='#F4F4F0'),
    3: dict(ust='#F2B632', alt='#3D5A80', ten=3, sac='#171717', stil='topuz', canta=('capraz', '#C23B2E'), ayak='#F4F4F0'),
    4: dict(ust='#7FA99B', alt='#F0E4CE', ten=0, sac='#D8E2DC', stil='ortu', ceket='#B8735A', canta=('el', '#6B3E2E'), ayak='#5A3520'),
    5: dict(ust='#E4572E', alt='#3D5A80', ten=2, sac='#A8672F', sapka=('kep', '#3568DC'), sirt='#F2B632', boy=.72, ayak='#F4F4F0'),
    6: dict(ust='#EFE6D6', alt='#6B5B4A', ten=0, sac='#E4E4E0', stil='kel', ceket='#7D8A5B', gozluk=True, canta=('baston', ''), sakal='#EDEDE8', boy=.95),
    7: dict(ust='#5C6BC0', alt='#39424E', ten=2, sac='#C98A3A', stil='at', atki='#F28FB0', gozluk=True, ayak='#F4F4F0', canta=('capraz', '#39424E')),
}
PERSONEL = dict(
    gida=dict(ust='#FFFFFF', alt='#4A4A48', onluk='#E08A2E', sapka=('asci', '#FFFFFF'), elde=('ekmek', '#D98B3A')),
    tekstil=dict(ust='#2B2B33', alt='#2B2B33', ten=2, sac='#7A3B22', stil='uzun', yaka='#F2B632', elde=('katla', '#C24178')),
    mobilya=dict(ust='#F0E4CE', alt='#3D4F5C', ten=1, onluk='#9A6238', sac='#2C1F1A', sakal='#2C1F1A', elde=('pano', '')),
    elektronik=dict(ust='#3568DC', alt='#22303E', ten=0, gozluk=True, sac='#171717', elde=('tablet', '#6FD0FA')),
    otomotiv=dict(ust='#FFFFFF', alt='#22303E', ten=2, ceket='#2C3A4A', kravat='#D0402F', sac='#3A2417', elde=('tablet', '#FFC42E')),
    kozmetik=dict(ust='#FFFFFF', alt='#4A3566', etek='#6D3FA0', ceket='#9555CC', ten=2, sac='#2C1F1A', stil='topuz', yaka='#F1C453', elde=('sise', '#D9A7F2')),
    tarim=dict(ust='#D8574A', alt='#3D5A80', ten=1, onluk='#5B9C33', sapka=('hasir', '#E9C877'), elde=('kasa', '')),
    yapi=dict(ust='#3D4F5C', alt='#2F3B42', ten=0, yelek='#FF9A2E', sapka=('baret', '#FFC42E'), sakal='#5A3520', elde=('pano', '')),
    lojistik=dict(ust='#2B3A55', alt='#2F3B42', ten=3, yelek='#E8E23A', sapka=('kep', '#C24A1E'), elde=('kutu', '#E4572E')),
    turizm=dict(ust='#FFFFFF', alt='#22303E', ten=2, ceket='#0F6E78', kravat='#F1C453', sac='#5A3520', stil='kisa', elde=('tablet', '#FFE7A8')),
    restoran=dict(ust='#FFFFFF', alt='#1F2326', ten=0, onluk='#8E2A2A', kravat='#1F2326', sac='#171717', elde=('tepsi', '#7CB342')),
    saglik=dict(ust='#FFFFFF', alt='#2F8F8B', etek=None, ceket='#FFFFFF', ten=1, sac='#3A2417', stil='topuz', yaka='#17A398', elde=('tablet', '#7BE0B2')),
    yazilim=dict(ust='#3E8E7E', alt='#39424E', ten=1, gozluk=True, sac='#2C1F1A', kulaklik=True, sakal='#2C1F1A', elde=('laptop', '#7BE0B2')),
)

def sahne():
    cam = stage_world(1, (0, 0, .5), (W, H), az=-45, el=35, samples=40, transparent=True); cam.data.type = 'ORTHO'
    # ortho_scale büyük kenara (yükseklik) göre
    cam.data.ortho_scale = H / UPP; bpy.context.scene.render.threads_mode = 'FIXED'; bpy.context.scene.render.threads = 2
    a, e = math.radians(-45), math.radians(35); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); T = Vector((0, 0, .53)); cam.location = T + d * 30
    bpy.context.view_layer.update(); return cam

def serit(ad, kw, rot, n, poz=None):
    reset(); lib.reset(); 
    try: lib.ANIM.clear()
    except AttributeError: pass
    o = kisi(poz=poz, **kw); o.rotation_euler[2] = rot; cam = sahne(); sc = bpy.context.scene
    boy = kw.get('boy', 1.); c = world_to_camera_view(sc, cam, Vector((0, 0, 0))); ax, ay = c.x, 1 - c.y
    S = Image.new('RGBA', (W * n, H))
    gol = Image.new('L', (W * 4, H * 4)); r = .21 * boy * UPP * 4; X, Y = ax * W * 4 + 6, ay * H * 4 - 2
    ImageDraw.Draw(gol).ellipse((X - r, Y - r * .574, X + r, Y + r * .574), fill=120); gol = gol.filter(ImageFilter.GaussianBlur(12)).resize((W, H), Image.LANCZOS)
    for i in range(n):
        apply(i / n); p = f'{TMP}/{ad}-{i}.png'; sc.render.filepath = p; bpy.ops.render.render(write_still=True)
        k = Image.new('RGBA', (W, H), (10, 30, 35, 0)); k.putalpha(gol); k.alpha_composite(Image.open(p).convert('RGBA')); S.paste(k, (i * W, 0))
    S.save(f'{CIK}/{ad}.webp', quality=88, method=6, alpha_quality=90)
    return dict(w=W, h=H, n=n, ax=round(ax, 4), ay=round(ay, 4), upp=UPP)

if __name__ == '__main__':
    suz = sys.argv[1] if len(sys.argv) > 1 else ''; J = json.load(open(JS)) if os.path.exists(JS) else {}
    isler = []
    for i, kw in KISI.items(): isler += [(f'kisi-{i}-a', kw, 0, 8, None), (f'kisi-{i}-y', kw, pi / 2, 8, None), (f'kisi-{i}-dur-a', kw, 0, 1, 'dur'), (f'kisi-{i}-dur-y', kw, pi / 2, 1, 'dur')]
    for s, kw in PERSONEL.items(): isler.append((f'personel-{s}-a', kw, 0, 6, 'calis'))
    for ad, kw, r, n, poz in isler:
        if suz in ad:
            k = dict(kw); 
            if poz != 'calis': k.pop('elde', None)
            J[ad] = serit(ad, k, r, n, poz); json.dump(J, open(JS, 'w'), indent=0); print(ad, os.path.getsize(f'{CIK}/{ad}.webp') // 1024, 'KB', flush=True)
