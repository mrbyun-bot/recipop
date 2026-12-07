# Blender 스크립트: Recipop 아이콘 시안을 3D로 렌더한다.
# 실행: blender -b -P tools/icon3d.py -- <출력폴더>
import bpy, sys, math, os
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/out'
os.makedirs(OUT, exist_ok=True)

YEL = ((1.0, 0.80, 0.10), (1.0, 0.55, 0.0))
RED = ((1.0, 0.22, 0.20), (0.75, 0.04, 0.08))
GRN = ((0.30, 0.90, 0.35), (0.05, 0.55, 0.15))
BLU = ((0.20, 0.62, 1.0), (0.02, 0.30, 0.85))
PNK = ((1.0, 0.45, 0.75), (0.85, 0.12, 0.50))


def reset():
    global BLACK, WHITE, CHEEK
    BLACK = WHITE = CHEEK = None
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 96
    s.cycles.use_denoising = True
    s.cycles.device = 'CPU'
    s.render.resolution_x = s.render.resolution_y = 1024
    s.render.film_transparent = False
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    s.view_settings.gamma = 1.0
    s.view_settings.exposure = 0.0
    return s


def mat(name, base, rough=0.25, coat=0.6, sss=0.0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*base, 1)
    b.inputs['Roughness'].default_value = rough
    for k in ('Coat Weight', 'Clearcoat'):
        if k in b.inputs: b.inputs[k].default_value = coat
    if sss and 'Subsurface Weight' in b.inputs:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (0.3, 0.2, 0.1)
    if emit and 'Emission Color' in b.inputs:
        b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    return m


def grad_mat(name, top, bot):
    """위는 밝고 아래는 진한 색 (젤리 느낌)"""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*bot, 1); ramp.color_ramp.elements[1].color = (*top, 1)
    ramp.color_ramp.elements[0].position = 0.15; ramp.color_ramp.elements[1].position = 0.85
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.18
    for k in ('Coat Weight', 'Clearcoat'):
        if k in b.inputs: b.inputs[k].default_value = 0.8
    if 'Subsurface Weight' in b.inputs:
        b.inputs['Subsurface Weight'].default_value = 0.15
    return m


def spin(o, rot):
    o.rotation_euler = [math.radians(a) for a in rot]
    bpy.context.view_layer.update()


def bevel_cube(loc, size, rot=(0, 0, 0), m=None, name='cube'):
    bpy.ops.mesh.primitive_cube_add(size=size, location=loc, rotation=[math.radians(a) for a in rot])
    o = bpy.context.object; o.name = name
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = size * 0.22; bv.segments = 8; bv.limit_method = 'NONE'
    sub = o.modifiers.new('sub', 'SUBSURF'); sub.levels = 1; sub.render_levels = 2
    bpy.ops.object.shade_smooth()
    if m: o.data.materials.append(m)
    return o


def sphere(loc, r, scale=(1, 1, 1), m=None, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=48, ring_count=24)
    o = bpy.context.object; o.scale = scale; bpy.ops.object.shade_smooth()
    if m: o.data.materials.append(m)
    if parent: o.parent = parent; o.matrix_parent_inverse = parent.matrix_world.inverted()
    return o


BLACK = None; WHITE = None; CHEEK = None


def face(cube, size, mood='happy'):
    """큐브 앞면(-Y)에 눈·입·볼. 큐브 회전을 따라가도록 부모로 묶는다."""
    global BLACK, WHITE, CHEEK
    BLACK = BLACK or mat('eye', (0.03, 0.02, 0.02), rough=0.1, coat=1)
    WHITE = WHITE or mat('hl', (1, 1, 1), emit=((1, 1, 1), 2.0))
    CHEEK = CHEEK or mat('cheek', (1.0, 0.35, 0.45), rough=0.6, coat=0)
    s = size; c = Vector(cube.location); f = -s * 0.5 - 0.005
    objs = []
    for dx in (-0.2, 0.2):
        e = sphere(c + Vector((dx * s, f, 0.07 * s)), 0.13 * s, (1, 0.45, 1.3), BLACK); objs.append(e)
        objs.append(sphere(c + Vector((dx * s - 0.035 * s, f - 0.045 * s, 0.13 * s)), 0.035 * s, (1, 1, 1), WHITE))
    for dx in (-0.33, 0.33):
        objs.append(sphere(c + Vector((dx * s, f + 0.01 * s, -0.1 * s)), 0.075 * s, (1, 0.2, 0.6), CHEEK))
    # 입: 웃는 입(어두운 반구) + 혀
    mo = sphere(c + Vector((0, f, -0.15 * s)), 0.13 * s, (1.15, 0.35, 0.75), BLACK)
    bpy.ops.mesh.primitive_cube_add(size=0.4 * s, location=c + Vector((0, f, -0.15 * s + 0.2 * s)))
    cut = bpy.context.object; cut.hide_render = True; cut.hide_viewport = True
    bo = mo.modifiers.new('cut', 'BOOLEAN'); bo.object = cut; bo.operation = 'DIFFERENCE'
    objs.append(mo)
    tongue = sphere(c + Vector((0, f - 0.01 * s, -0.22 * s)), 0.06 * s, (1.2, 0.4, 0.6), mat('tongue', (1, 0.3, 0.35), rough=0.4)); objs.append(tongue)
    for o in objs:
        o.parent = cube; o.matrix_parent_inverse = cube.matrix_world.inverted()
    cut.parent = cube; cut.matrix_parent_inverse = cube.matrix_world.inverted()


def chef_hat(cube, size):
    wm = mat('hat', (0.82, 0.84, 0.9), rough=0.6, coat=0.1, sss=0.1)
    c = Vector(cube.location); top = c.z + size * 0.5
    bpy.ops.mesh.primitive_cylinder_add(radius=size * 0.36, depth=size * 0.26, location=(c.x, c.y, top + size * 0.1), vertices=64)
    band = bpy.context.object; bpy.ops.object.shade_smooth(); band.data.materials.append(wm)
    bv = band.modifiers.new('bv', 'BEVEL'); bv.width = size * 0.04; bv.segments = 4
    puffs = [band]
    for (x, z, r) in ((-0.22, 0.42, 0.24), (0.22, 0.42, 0.24), (0, 0.52, 0.28), (-0.1, 0.36, 0.2), (0.12, 0.36, 0.2)):
        puffs.append(sphere((c.x + x * size, c.y + 0.02 * size, top + z * size), r * size, (1, 0.9, 1), wm))
    for o in puffs:
        o.parent = cube; o.matrix_parent_inverse = cube.matrix_world.inverted()


def world_bg(top, bot, ray=None):
    """카메라에 꽉 차는 판 + 그라디언트 (아이콘 배경)"""
    s = bpy.context.scene
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.25
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 12, 0), rotation=(math.radians(90), 0, 0))
    p = bpy.context.object
    m = bpy.data.materials.new('bg'); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission')
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    gr = nt.nodes.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
    mp.inputs['Location'].default_value = (0, 0.1, 0); mp.inputs['Scale'].default_value = (0.16, 0.16, 0.16)
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*bot, 1); ramp.color_ramp.elements[1].color = (*top, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], gr.inputs[0])
    nt.links.new(gr.outputs['Fac'], ramp.inputs[0])
    col = ramp.outputs['Color']
    if ray:  # 햇살 무늬
        wave = nt.nodes.new('ShaderNodeTexGradient'); wave.gradient_type = 'RADIAL'
        mth = nt.nodes.new('ShaderNodeMath'); mth.operation = 'MULTIPLY'; mth.inputs[1].default_value = 18
        fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'
        gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.5
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs['Factor'].default_value = 0.0
        mx2 = nt.nodes.new('ShaderNodeMath'); mx2.operation = 'MULTIPLY'; mx2.inputs[1].default_value = 0.22
        nt.links.new(tc.outputs['Object'], wave.inputs[0]); nt.links.new(wave.outputs['Fac'], mth.inputs[0])
        nt.links.new(mth.outputs[0], fr.inputs[0]); nt.links.new(fr.outputs[0], gt.inputs[0]); nt.links.new(gt.outputs[0], mx2.inputs[0])
        nt.links.new(mx2.outputs[0], mix.inputs['Factor'])
        nt.links.new(ramp.outputs['Color'], mix.inputs['A']); mix.inputs['B'].default_value = (1, 1, 0.85, 1)
        col = mix.outputs['Result']
    nt.links.new(col, em.inputs['Color']); em.inputs['Strength'].default_value = 1.0
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    p.data.materials.append(m)
    p.visible_shadow = False


def lights_camera(target=(0, 0, 0), dist=9, lens=60, elev=8):
    s = bpy.context.scene
    bpy.ops.object.camera_add(location=(0, -dist, math.tan(math.radians(elev)) * dist + target[2]))
    cam = bpy.context.object; cam.data.lens = lens; s.camera = cam
    tr = cam.constraints.new('TRACK_TO'); bpy.ops.object.empty_add(location=target); tr.target = bpy.context.object
    tr.track_axis = 'TRACK_NEGATIVE_Z'; tr.up_axis = 'UP_Y'
    def area(loc, e, size, color=(1, 1, 1)):
        bpy.ops.object.light_add(type='AREA', location=loc); l = bpy.context.object
        l.data.energy = e; l.data.size = size; l.data.color = color
        t = l.constraints.new('TRACK_TO'); t.target = tr.target; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'
    area((-4, -6, 6), 450, 5)            # key
    area((5, -4, 2), 160, 4, (1, 0.95, 0.9))  # fill
    area((0, 4, 6), 600, 3)              # rim
    area((0, -6, -3), 60, 6)            # bounce


def render(name):
    bpy.context.scene.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)


def concept_hero():
    """1. 셰프 모자 쓴 커다란 노란 젤리 큐브 (클로즈업)"""
    reset(); world_bg((1.0, 0.55, 0.35), (0.85, 0.12, 0.18))
    c = bevel_cube((0, 0, -0.55), 3.1, (0, 0, 0), grad_mat('y', *YEL)); face(c, 3.1); chef_hat(c, 3.1); spin(c, (4, 0, -10))
    bevel_cube((-1.9, -0.6, 1.4), 0.7, (20, 10, 30), grad_mat('g', *GRN))
    bevel_cube((1.95, -0.4, 1.1), 0.6, (-15, 20, -20), grad_mat('b', *BLU))
    bevel_cube((1.7, -0.8, -1.9), 0.55, (10, -25, 15), grad_mat('p', *PNK))
    lights_camera((0, 0, 0.1), 9.5, 58, 6); render('icon_hero')


def concept_pot():
    """2. 빨간 냄비에서 튀어나오는 젤리 큐브들"""
    reset(); world_bg((1.0, 0.92, 0.45), (1.0, 0.6, 0.05), ray=True)
    potm = mat('pot', (0.9, 0.08, 0.08), rough=0.2, coat=0.8)
    bpy.ops.mesh.primitive_cylinder_add(radius=2.0, depth=1.6, location=(0, 0, -1.6), vertices=96)
    pot = bpy.context.object; bpy.ops.object.shade_smooth(); pot.data.materials.append(potm)
    sol = pot.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.12
    bv = pot.modifiers.new('bv', 'BEVEL'); bv.width = 0.12; bv.segments = 6
    bpy.ops.mesh.primitive_torus_add(major_radius=2.02, minor_radius=0.14, location=(0, 0, -0.8))
    rim = bpy.context.object; bpy.ops.object.shade_smooth(); rim.data.materials.append(mat('rim', (1, 0.35, 0.3), rough=0.2, coat=0.8))
    for x in (-2.25, 2.25):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.32, minor_radius=0.11, location=(x, 0, -1.2), rotation=(math.radians(90), 0, 0))
        bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(potm)
    a = bevel_cube((-0.95, -0.2, 0.1), 1.35, (0, 0, 0), grad_mat('y', *YEL)); face(a, 1.35); spin(a, (8, 10, -18))
    b = bevel_cube((0.85, -0.1, 0.35), 1.35, (0, 0, 0), grad_mat('r', *RED)); face(b, 1.35); spin(b, (-6, -8, 16))
    g = bevel_cube((0.0, 0.3, 1.45), 1.25, (0, 0, 0), grad_mat('g', *GRN)); face(g, 1.25); spin(g, (4, 0, 4))
    bevel_cube((-1.9, -0.3, 1.7), 0.5, (30, 20, 10), grad_mat('b', *BLU))
    bevel_cube((1.9, -0.3, 1.9), 0.45, (-20, 30, 10), grad_mat('p', *PNK))
    lights_camera((0, 0, 0.0), 10, 55, 14); render('icon_pot')


def concept_board():
    """3. 기울어진 블록판 위로 튀어나오는 큐브 캐릭터"""
    reset(); world_bg((0.45, 0.85, 1.0), (0.12, 0.35, 0.95))
    bm = mat('board', (0.17, 0.12, 0.35), rough=0.35, coat=0.4)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.6, -0.9), rotation=(math.radians(62), 0, math.radians(-8)))
    bd = bpy.context.object; bd.scale = (4.6, 4.6, 0.4); bd.data.materials.append(bm)
    bv = bd.modifiers.new('bv', 'BEVEL'); bv.width = 0.35; bv.segments = 8; bpy.ops.object.shade_smooth()
    cols = [YEL, RED, GRN, BLU, PNK]; layout = ['RR.Y', 'R.YY', 'GG.Y', 'GBBB']
    cm = {k: grad_mat(k, *v) for k, v in zip('YRGBP', cols)}
    rot = bd.rotation_euler.to_matrix()
    for r, row in enumerate(layout):
        for k, ch in enumerate(row):
            if ch == '.': continue
            local = Vector(((k - 1.5) * 1.02, (1.5 - r) * 1.02, 0.42))
            p = Vector(bd.location) + rot @ local
            bevel_cube(p, 0.92, (62, 0, -8), cm[ch])
    h = bevel_cube((0.1, -1.2, 0.55), 1.9, (0, 0, 0), grad_mat('hp', *PNK)); face(h, 1.9); spin(h, (10, -6, 10))
    lights_camera((0, 0, -0.1), 10, 52, 10); render('icon_board')


concept_hero(); concept_pot(); concept_board()
print('done')
