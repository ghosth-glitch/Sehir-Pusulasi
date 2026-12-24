"""Küçük oyuncak-diorama modelleme kiti (Blender/bpy)."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix
TAU = math.tau
N = 30  # döngüdeki kare sayısı
_m = {}
_mesh = {}

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

def mat(color, rough=.55, metal=0., emit=0., glass=False, alpha=1.):
    k = (color, rough, metal, emit, glass, alpha)
    if k in _m: return _m[k]
    m = bpy.data.materials.new(str(k)); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(color); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = srgb(color); b.inputs['Emission Strength'].default_value = emit
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    _m[k] = m; return m

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear(); _mesh.clear()

def link(name, me, m, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), parent=None, bevel=0, smooth=False):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot; o.scale = scale
    if parent: o.parent = parent
    if m:
        if not me.materials: me.materials.append(None)
        o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    if smooth or bevel:
        for p in me.polygons: p.use_smooth = True
        if bevel:
            w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    return o

def _get(key, fn):
    if key not in _mesh:
        bm = bmesh.new(); fn(bm); me = bpy.data.meshes.new(str(key)); bm.to_mesh(me); bm.free(); _mesh[key] = me
    return _mesh[key]

def empty(loc=(0, 0, 0), rot=(0, 0, 0), parent=None, scale=1):
    o = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot; o.scale = (scale,) * 3; o.parent = parent; return o

def box(size, loc, m, bevel=.04, rot=(0, 0, 0), parent=None):
    """loc: tabanın ortası"""
    sx, sy, sz = size; k = ('box', round(sx, 3), round(sy, 3), round(sz, 3))
    def f(bm):
        bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, sz / 2), verts=bm.verts)
    return link('box', _get(k, f), m, loc, rot, parent=parent, bevel=min(bevel, min(size) * .45))

def cyl(r, h, loc, m, r2=None, seg=28, bevel=.03, rot=(0, 0, 0), parent=None):
    r2 = r if r2 is None else r2; k = ('cyl', round(r, 3), round(r2, 3), round(h, 3), seg)
    def f(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=max(r2, .0001), depth=h); bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
    return link('cyl', _get(k, f), m, loc, rot, parent=parent, bevel=min(bevel, r * .4, h * .4))

def ball(r, loc, m, scale=(1, 1, 1), parent=None, sub=3):
    def f(bm): bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    return link('ball', _get(('ball', sub), f), m, loc, (0, 0, 0), (r * scale[0], r * scale[1], r * scale[2]), parent, smooth=True)

def torus(R, r, loc, m, rot=(0, 0, 0), parent=None):
    def f(bm):
        a, b = 28, 12; vs = [[bm.verts.new(((R + r * math.cos(j * TAU / b)) * math.cos(i * TAU / a), (R + r * math.cos(j * TAU / b)) * math.sin(i * TAU / a), r * math.sin(j * TAU / b))) for j in range(b)] for i in range(a)]
        for i in range(a):
            for j in range(b): bm.faces.new((vs[i][j], vs[(i + 1) % a][j], vs[(i + 1) % a][(j + 1) % b], vs[i][(j + 1) % b]))
    return link('torus', _get(('torus', R, r), f), m, loc, rot, parent=parent, smooth=True)

def prism(pts, depth, loc, m, bevel=.03, rot=(0, 0, 0), parent=None):
    """XZ düzleminde çokgen, Y boyunca derinlik (ortalanmış)"""
    k = ('prism', tuple(pts), depth)
    def f(bm):
        a = [bm.verts.new((x, -depth / 2, z)) for x, z in pts]; b = [bm.verts.new((x, depth / 2, z)) for x, z in pts]; n = len(pts)
        bm.faces.new(a); bm.faces.new(b[::-1])
        for i in range(n): bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link('prism', _get(k, f), m, loc, rot, parent=parent, bevel=bevel)

def text(s, size, loc, m, rot=(math.pi / 2, 0, 0), ext=.012, parent=None):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.extrude = ext; c.space_character = 1.12; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    try: c.font = bpy.data.fonts.load('' + __import__('os').path.dirname(__file__) + '/../../node_modules/@expo-google-fonts/barlow-condensed/700Bold/BarlowCondensed_700Bold.ttf', check_existing=True)
    except Exception: pass
    c.materials.append(m); o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.parent = parent; return o

# ---- canlandırma: her kare için fonksiyon kaydı (t: 0..1, döngüsel)
ANIM = []
def anim(fn): ANIM.append(fn)
def apply(t):
    for f in ANIM: f(t)

def bob(o, amp, k=1, ph=0, axis=2):
    b = o.location[axis]
    def f(t): o.location[axis] = b + amp * math.sin(TAU * (k * t + ph))
    anim(f)
def swing(o, amp, k=1, ph=0, axis=2):
    b = o.rotation_euler[axis]
    def f(t): o.rotation_euler[axis] = b + amp * math.sin(TAU * (k * t + ph))
    anim(f)
def spin(o, turns=1, axis=2):
    b = o.rotation_euler[axis]
    def f(t): o.rotation_euler[axis] = b + TAU * turns * t
    anim(f)

def smoke(x, y, z, s=1, n=6, color='#FFFFFF'):
    m = mat(color, 1.)
    for i in range(n):
        o = ball(.2 * s, (x, y, z), m, sub=2)
        def f(t, i=i, o=o):
            u = (t + i / n) % 1
            o.location = (x + .9 * s * u ** 1.4 + .06 * math.sin(9 * u + i), y + .15 * s * u, z + 1.9 * s * u)
            r = .2 * s * (0.45 + 1.7 * u) * min(1, (1 - u) * 3.2) + .0001; o.scale = (r, r, r * .92)
        anim(f)

ADIM = {}  # yürüyenin döngü başına adımı; patrol yolu ölçüp ayarlar
SKIN = ['#E9B48C', '#C98A5E', '#F2C9A5', '#8D5A3B']
HAIR = ['#2C1F1A', '#5A3520', '#171717', '#A8672F']
def person(loc, shirt, rot=0, pants='#2F4858', skin=0, hat=None, hair=0, scale=1, parent=None, apron=None, walk=0, ph=0, wave=False):
    """Oyuncak insan. walk: döngü başına adım sayısı"""
    e = empty(loc, (0, 0, rot), parent, scale); sk = mat(SKIN[skin % 4], .6); p = mat(pants, .8); sh = mat(shirt, .7)
    legs, arms = [], []
    for sx in (-1, 1):
        hip = empty((sx * .075, 0, .3), parent=e); cyl(.06, .3, (0, 0, -.3), p, seg=12, parent=hip); box((.11, .2, .065), (0, -.05, -.3), mat('#2A211C'), .025, parent=hip); legs.append(hip)
        a = empty((sx * .19, 0, .62), (0, sx * -.12, 0), parent=e); cyl(.045, .28, (0, 0, -.28), sh, seg=12, parent=a); ball(.052, (0, 0, -.3), sk, parent=a, sub=2); arms.append(a)
    cyl(.165, .4, (0, 0, .28), sh, r2=.13, seg=18, bevel=.05, parent=e)
    if apron: box((.24, .04, .3), (0, -.145, .3), mat(apron, .8), .02, parent=e)
    ball(.17, (0, 0, .86), sk, parent=e)
    if hat: 
        ball(.178, (0, 0, .9), mat(hat, .4), (1, 1, .85), parent=e); cyl(.21, .03, (0, -.04, .9), mat(hat, .4), seg=20, parent=e)
    else:  # saç arkada ve tepede kalır; yüz yandan da görünsün
        hr = mat(HAIR[hair % 4], .7); ball(.176, (0, .05, .915), hr, (1.02, .84, .88), parent=e); ball(.12, (0, -.045, .985), hr, (1.15, .9, .5), parent=e)
    ball(.032, (0, -.172, .835), sk, (.85, 1.15, .9), parent=e, sub=2)
    for sx in (-1, 1): ball(.022, (sx * .07, -.155, .87), mat('#1B1512'), parent=e, sub=1); ball(.032, (sx * .168, .0, .85), sk, (.6, 1, 1.1), parent=e, sub=2)
    if walk:
        adim = ADIM[e.name] = [walk]; z0 = e.location[2]
        def f(t):
            for i, (b, a) in enumerate(zip(legs, arms)):
                q = TAU * (adim[0] * t + ph + i * .5); b.rotation_euler[0] = .55 * math.sin(q); a.rotation_euler[0] = -.45 * math.sin(q)
                b.location[2] = .3 + .055 * max(0, -math.cos(q))  # öne giden ayak yerden kalkar
            e.location[2] = z0 + .012 + .012 * math.cos(2 * TAU * (adim[0] * t + ph))
        anim(f)
    elif wave:
        arms[1].rotation_euler = (0, -2.5, 0); swing(arms[1], .3, 2, ph, 1); bob(e, .01, 1, ph)
    else:
        for i, h in enumerate(arms): swing(h, .12, 1, ph + i * .2, 0)
        bob(e, .008, 1, ph)
    e['arms'] = [a.name for a in arms]
    return e

def path_x(o, x0, x1, y, k=1, ph=0, face=True):
    """Kare döngüsüne sığan düz geçiş: x0'dan x1'e, sonra başa (uçlar kadraj dışında olmalı)"""
    if face: o.rotation_euler[2] = math.pi / 2 if x1 > x0 else -math.pi / 2
    def f(t):
        u = (k * t + ph) % 1; o.location[0] = x0 + (x1 - x0) * u; o.location[1] = y
    anim(f)

def patrol(o, a, b, ph=0):
    """İki nokta arasında gidip gelen yürüyüş"""
    a, b = Vector(a), Vector(b); d = b - a; h = math.atan2(d.y, d.x) + math.pi / 2; D = .045  # uçta dönüş süresi
    if o.name in ADIM: ADIM[o.name][0] = max(2, min(7, round(2 * d.length / (.62 * o.scale[0]))))
    def f(t):
        u = (t + ph) % 1; back = u >= .5; v = (u * 2) % 1; v = min(1, max(0, (v - D) / (1 - 2 * D))); e = 1 - v if back else v
        p = a + d * e; o.location[0], o.location[1] = p.x, p.y
        w = ((u + D) % .5) / (2 * D)  # 0..1: uçta kendi çevresinde döner
        son = u + D >= .5 and u + D < 1; o.rotation_euler[2] = h + (math.pi if son else 0) - (math.pi * (1 - w) if w < 1 else 0)
    anim(f)

def tree(x, y, s=1, kind=0, ph=0):
    e = empty((x, y, 0), scale=s); cyl(.07, .45, (0, 0, 0), mat('#7A5236', .9), r2=.05, seg=10, parent=e)
    if kind == 0:
        for r, p, c in [(.42, (0, 0, .85), '#4E9B4A'), (.3, (.22, -.1, .65), '#5FAE55'), (.28, (-.22, .05, .7), '#439044'), (.26, (.02, -.12, 1.18), '#6BBB5E')]: ball(r, p, mat(c, .9), parent=e)
    else:
        for i, c in enumerate(['#2F7F56', '#378F61', '#41A06D']): cyl(.42 - i * .1, .55, (0, 0, .3 + i * .32), mat(c, .9), r2=.02, seg=14, parent=e)
    swing(e, .03, 1, ph, 1); return e

def bush(x, y, s=1, c='#4E9B4A', flower=None):
    ball(.2 * s, (x, y, .1), mat(c, .9), (1.2, 1, .9), sub=2); ball(.15 * s, (x + .2 * s, y - .04, .08), mat('#62AE57', .9), sub=2)
    if flower:
        for i in range(5): ball(.04, (x + .16 * s * math.cos(i * 1.4), y + .13 * s * math.sin(i * 1.4) - .06, .24 * s), mat(flower, .6), sub=2)

def lamp(x, y):
    cyl(.03, 1.3, (x, y, 0), mat('#2A3B3A', .4, .5), seg=10); box((.3, .09, .05), (x, y - .1, 1.28), mat('#2A3B3A', .4, .5), .02); box((.2, .06, .02), (x, y - .1, 1.26), mat('#FFE7A8', emit=2.5), .005)

def wheel(x, y, r=.13, parent=None, k=0):
    e = empty((x, y, r), (0, 0, 0), parent); cyl(r, .09, (0, .045, 0), mat('#1C2224', .9), rot=(math.pi / 2, 0, 0), seg=20, parent=e); cyl(r * .5, .1, (0, .05, 0), mat('#C9D2D4', .3, .6), rot=(math.pi / 2, 0, 0), seg=14, bevel=.01, parent=e)
    box((r * .8, .102, .03), (0, 0, -.015), mat('#6B777A', .4, .5), .004, parent=e)
    if k: spin(e, k, 1)
    return e

def car(color, parent=None, k=4):
    """burnu +X yönünde, boy ~1.2"""
    e = empty(parent=parent); c = mat(color, .25)
    box((1.25, .56, .24), (0, 0, .13), c, .1, parent=e); box((.68, .5, .24), (-.06, 0, .35), c, .1, parent=e)
    g = mat('#22343B', .1)
    box((.6, .515, .15), (-.06, 0, .39), g, .03, parent=e); box((.7, .4, .14), (-.06, 0, .4), g, .03, parent=e)
    for s in (-1, 1): ball(.05, (.62, s * .18, .27), mat('#FFF3C9', emit=2), sub=2, parent=e); ball(.045, (-.62, s * .18, .27), mat('#D83A2E', emit=1), sub=2, parent=e)
    for x in (-.38, .38):
        for y in (-.27, .27): wheel(x, y, .13, e, k)
    return e

def truck(color, cargo='#FFFFFF', parent=None, k=4, stripe=None):
    e = empty(parent=parent)
    box((2.1, .5, .1), (0, 0, .17), mat('#39474A', .6), .03, parent=e)
    box((.5, .62, .66), (.82, 0, .2), mat(color, .25), .1, parent=e); box((.2, .56, .24), (1.0, 0, .54), mat('#22343B', .1), .03, parent=e); box((.3, .635, .2), (.85, 0, .56), mat('#22343B', .1), .03, parent=e)
    box((1.42, .7, .86), (-.24, 0, .27), mat(cargo, .5), .04, parent=e)
    if stripe: box((1.43, .71, .16), (-.24, 0, .5), mat(stripe, .5), .01, parent=e)
    for s in (-1, 1): ball(.05, (1.08, s * .2, .3), mat('#FFF3C9', emit=2), sub=2, parent=e)
    for x in (-.7, -.4, .72):
        for y in (-.3, .3): wheel(x, y, .15, e, k)
    return e

def forklift(parent=None, load=None, k=3):
    e = empty(parent=parent); y = mat('#FFB81C', .35); d = mat('#2C3638', .5)
    box((.62, .42, .26), (0, 0, .1), y, .06, parent=e); box((.2, .4, .16), (-.24, 0, .34), y, .05, parent=e)
    for a in (-.2, .16):
        for b in (-.17, .17): cyl(.02, .48, (a, b, .34), d, seg=8, parent=e)
    box((.46, .42, .04), (-.02, 0, .82), y, .015, parent=e)
    for b in (-.1, .1): box((.04, .04, .9), (.36, b, .06), d, .01, parent=e); box((.36, .05, .03), (.54, b, .1), d, .008, parent=e)
    person((-.05, 0, .16), '#E4572E', math.pi / 2, scale=.62, hat='#FFFFFF', parent=e)
    if load: box((.36, .4, .32), (.56, 0, .13), mat(load, .7), .03, parent=e)
    for x in (-.2, .2):
        for yy in (-.2, .2): wheel(x, yy, .1, e, k)
    return e

def window_wall(x, y, z, w, h, cols, rows, parent=None, seed=0, face='y', gx=.62, gz=.62, lit=.3, frame='#F7F3EA'):
    """Cam ızgarası; bazı pencereler döngüde yanıp söner"""
    rnd = random.Random(seed); cw, ch = w / cols, h / rows
    for i in range(cols):
        for j in range(rows):
            u, v = x + (i - (cols - 1) / 2) * cw, z + (j + .5) * ch
            on = rnd.random() < lit
            m = mat('#FFD98A', .3, emit=1.6) if on else mat('#5E93A6' if (i + j) % 3 else '#76ABBC', .08, .1)
            a, b = cw * gx, ch * gz
            if face == 'y': box((a + .06, .05, b + .06), (u, y, v - b / 2 - .03), mat(frame, .6), .01, parent=parent); box((a, .07, b), (u, y, v - b / 2), m, .008, parent=parent)
            else: box((.05, a + .06, b + .06), (x, y + (i - (cols - 1) / 2) * cw, v - b / 2 - .03), mat(frame, .6), .01, parent=parent); box((.07, a, b), (x, y + (i - (cols - 1) / 2) * cw, v - b / 2), m, .008, parent=parent)

def stage_world(ortho, target, size=(640, 360), az=-32, el=33, samples=11, transparent=False, sun=3.6, amb=.75):
    sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; c = sc.cycles
    c.samples = samples; c.use_denoising = True; c.denoising_quality = "FAST"; c.denoising_prefilter = "FAST"; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.seed = 3; c.caustics_reflective = c.caustics_refractive = False
    r.use_persistent_data = True; r.resolution_x, r.resolution_y = size; r.film_transparent = transparent; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    r.image_settings.compression = 15
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -.18
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = srgb('#BFDDEE'); bg.inputs[1].default_value = amb
    l = bpy.data.lights.new('s', 'SUN'); l.energy = sun; l.color = (1, .93, .8); l.angle = .05; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); o.rotation_euler = (math.radians(48), math.radians(8), math.radians(-52 + 20))
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    a, e = math.radians(az), math.radians(el); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); T = Vector(target)
    cam.type = 'PERSP'; cam.lens = 85; dist = ortho * 85 / 36; co.location = T + d * dist; co.rotation_euler = (T - co.location).to_track_quat('-Z', 'Y').to_euler(); cam.clip_end = 500
    return co

def render_loop(out, frames=N, only=None):
    import os; os.makedirs(out, exist_ok=True)
    for i in range(frames) if only is None else only:
        p = f'{out}/{i:03d}.png'
        if os.path.exists(p) and only is None: continue
        apply(i / frames); bpy.context.scene.render.filepath = p; bpy.ops.render.render(write_still=True)
