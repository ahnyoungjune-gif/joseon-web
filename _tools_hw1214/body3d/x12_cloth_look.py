# x12_cloth_look.py — 옷 허리 둘레 가까이 보기 + 살 보이는 칸 세기 (item 401 b, 12/14)
# 사용: blender -b <outfits_<sex>.blend> -P x12_cloth_look.py -- <출력 폴더> <직업,…> <몸,…|all> <동작,…> [look|count]
import bpy, sys, os, math, json
import numpy as np
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; OUT, JOBS = a[0], a[1].split(','); os.makedirs(OUT, exist_ok=True); MODE = a[4] if len(a) > 4 else 'look'
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'x10_hw_extremes.py'), encoding='utf-8').read().split("def evco(")[0].replace("a = sys.argv[sys.argv.index('--') + 1:]; MODE, OUT = a[0], a[1]; os.makedirs(OUT, exist_ok=True)", ''); exec(src); JOBS = a[1].split(',')
BD = [b for b in BODIES if a[2] == 'all' or b[0][0] in a[2].split(',') or b[0] in a[2].split(',')]; CL = a[3].split(',')
eng = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]; sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in eng else 'BLENDER_EEVEE'; sc.view_settings.view_transform = 'Standard'
wd = bpy.data.worlds.new('w'); wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (0.78, 0.79, 0.82, 1); sc.world = wd
for nm, en, rot in (('sun', 3.0, (55, 0, -25)), ('fill', 1.2, (70, 0, 160))):
    l = bpy.data.objects.new(nm, bpy.data.lights.new(nm, 'SUN')); l.data.energy = en; l.rotation_euler = [math.radians(x) for x in rot]; sc.collection.objects.link(l)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
sc.render.resolution_x, sc.render.resolution_y = 480, 480; sc.render.image_settings.file_format = 'PNG'
HAIR = [o for o in bpy.data.objects if o.type == 'MESH' and any(x in o.name for x in ('short', 'long', 'bob', 'ponytail'))]; UW = bpy.data.objects.get('underwear'); mk = body.modifiers.get('cover')
if MODE == 'count':   # 몸 = 자홍 빛, 나머지 = 검정 → 허리 둘레에서 자홍 칸만 셈
    def em(n, c):
        m = bpy.data.materials.new(n); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); e = T.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); o = T.nodes.new('ShaderNodeOutputMaterial'); T.links.new(e.outputs[0], o.inputs[0]); return m
    MG, BK = em('mg', (1, 0, 1)), em('bk', (0, 0, 0)); wd.node_tree.nodes['Background'].inputs[0].default_value = (0, 1, 0, 1); sc.render.resolution_x = sc.render.resolution_y = 360; sc.eevee.taa_render_samples = 1
    for o in bpy.data.objects:
        if o.type == 'MESH':
            for i in range(max(1, len(o.data.materials))):
                if len(o.data.materials): o.data.materials[i] = MG if o is body else BK
                else: o.data.materials.append(MG if o is body else BK)
rep = {}
for jb in JOBS:
    for o in bpy.data.objects:
        if o.type == 'MESH' and o not in (body, UW) and not o.name.startswith('mq_') and o not in HAIR: o.hide_render = o.name.startswith(('w_', 'hero_')) or not o.name.startswith(jb + '_')
    if mk: mk.vertex_group = 'cover_' + jb; mk.show_render = True
    if UW: UW.hide_render = True
    for x in HAIR: x.hide_render = jb in NOHAIR
    for nm, h, w in BD:
        k, bmi, v = setbody(h, w); cam.data.ortho_scale = 1.15 * k
        for c in CL:
            act = acts[c]; rig.animation_data.action = act; f0, f1 = act.frame_range
            for ph in ((0.0,) if c == 'Idle' else (0.25, 0.5, 0.75)):
                sc.frame_set(int(round(f0 + (f1 - f0) * ph))); bpy.context.view_layer.update(); hp = rig.matrix_world @ rig.pose.bones['mixamorig:Hips'].head
                for vn, yaw in (('앞', 0), ('옆', 90), ('뒤', 180), ('34', 35)):
                    r = math.radians(yaw); c0 = Vector((hp.x, hp.y, hp.z + 0.06 * k)); cam.location = c0 + Vector((-math.sin(r), -math.cos(r), 0.10)) * 6; cam.rotation_euler = (c0 - cam.location).to_track_quat('-Z', 'Y').to_euler()
                    p = os.path.join(OUT, f'{SEX}_{jb}_{nm}_{c}_{int(ph * 100)}_{vn}.png'); sc.render.filepath = p; bpy.ops.render.render(write_still=True)
                    if MODE == 'count':
                        im = bpy.data.images.load(p); px = np.array(im.pixels).reshape(360, 360, 4); bpy.data.images.remove(im); m = (px[..., 0] > 0.6) & (px[..., 1] < 0.4) & (px[..., 2] > 0.6); rep[f'{jb}|{nm}|{c}{int(ph * 100)}|{vn}'] = int(m.sum())
    print('X12', SEX, jb, flush=True)
if MODE == 'count': json.dump(rep, open(os.path.join(OUT, f'count_{SEX}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('X12_DONE')
