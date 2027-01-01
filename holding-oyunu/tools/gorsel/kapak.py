import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from sahne import *
def sky_world():
    w = bpy.context.scene.world; nt = w.node_tree; n = nt.nodes; L = nt.links; bg = next(x for x in n if x.type == 'BACKGROUND'); out = next(x for x in n if x.type == 'OUTPUT_WORLD')
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); mp = n.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -.02; mp.inputs[2].default_value = .34; r = n.new('ShaderNodeValToRGB')
    e = r.color_ramp.elements; e[0].color = srgb('#FFD98A'); e[1].color = srgb('#2F7F86'); e[1].position = 1; k = e.new(.3); k.color = srgb('#FFB27A'); k = e.new(.62); k.color = srgb('#8FB9A8')
    L.new(tc.outputs['Generated'], sep.inputs[0]); L.new(sep.outputs[2], mp.inputs[0]); L.new(mp.outputs[0], r.inputs[0])
    b2 = n.new('ShaderNodeBackground'); L.new(r.outputs[0], b2.inputs[0]); b2.inputs[1].default_value = 1.0; lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader'); L.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); L.new(bg.outputs[0], mx.inputs[1]); L.new(b2.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])
def go(out, only=None):
    build('kozmetik', 5)
    for o in list(bpy.context.scene.collection.objects):
        if o.type in ('CAMERA', 'LIGHT'): bpy.data.objects.remove(o)
    rnd = random.Random(4)
    for i in range(26):
        x = -34 + i * 2.8 + rnd.random(); h = rnd.randint(4, 12); y = 26 + rnd.random() * 9; b = rnd.choice(['#6E9CA0', '#7FA9A6', '#8CB2A8', '#5F9096']); box((2.2, 2.2, h * .75), (x, y, 0), mat(b, .9), .05); window_wall(x, y - 1.1, .2, 2.0, h * .72, 3, h, seed=i, lit=.55, frame=b)
    for i in range(3): ball(1, (-30 + i * 32, 60, -3), mat('#6FA58A', 1.), (26, 8, 11 + i % 2 * 4))
    stage_world(35, (.6, 2.5, 11.6), (600, 660), -16, 7.5, 12, False, 3.6, .8); bpy.context.scene.world.node_tree.nodes; sky_world()
    s = next(o for o in bpy.context.scene.collection.objects if o.type == 'LIGHT'); s.data.color = (1, .72, .42); s.data.energy = 4.2; s.rotation_euler = (math.radians(66), math.radians(0), math.radians(-48))
    render_loop(out, N, only)
if __name__ == '__main__': go(sys.argv[1], None if sys.argv[2] == 'hepsi' else [int(sys.argv[2])])
