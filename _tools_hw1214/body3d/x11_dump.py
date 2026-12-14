# x11_dump.py — 허리 칼 보정 맞추기용 자료: 동작·몸마다 프레임별 몸/칼 정점과 뼈 행렬을 npz 로 (item 401 b, 12/14)
# 사용: blender -b outfit_final\outfits_<sex>.blend -P x11_dump.py -- <출력 폴더>
import bpy, sys, os, numpy as np
OUT = sys.argv[sys.argv.index('--') + 1]; os.makedirs(OUT, exist_ok=True)
SEX = 'f' if 'female' in bpy.data.filepath else 'm'
rig = bpy.data.objects['Armature']; body = bpy.data.objects['body']; sw = bpy.data.objects['w_hwando']; sc = bpy.context.scene
rig.animation_data_create()
for t in rig.animation_data.nla_tracks: t.mute = True
for m in body.modifiers:
    if m.type == 'MASK': m.show_viewport = False
KEYM = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys]
for o in bpy.data.objects:
    if o.type == 'MESH' and o not in (body, sw): o.hide_viewport = True
def setk(v):
    for o in KEYM:
        for kb in o.data.shape_keys.key_blocks:
            if kb.name != 'Basis': kb.slider_max = 3.0; kb.value = v.get(kb.name, 0.0)
def co(o, dg):
    e = o.evaluated_get(dg); me = e.to_mesh(); a = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', a); e.to_mesh_clear(); M = np.array(o.matrix_world); return (a.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]).astype('f4')
BN = ['Sword'] + ['mixamorig:' + x for x in ('Hips', 'Spine', 'Spine1', 'Spine2', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftHand', 'RightHand')]
print('X11 Sword parent', rig.data.bones['Sword'].parent, 'actions', sorted(a.name for a in bpy.data.actions))
BODIES = {'base': {}, 'w1': {'weight_up': 1.25}, 'w2': {'weight_up': 2.5}, 'w2b1': {'weight_up': 2.5, 'belly': 1.0}, 'w2b2': {'weight_up': 2.5, 'belly': 2.0}, 'b2': {'belly': 2.0}}
polys = np.array([list(p.vertices) + [-1] * (4 - len(p.vertices)) for p in body.data.polygons if len(p.vertices) <= 4], 'i4'); spoly = np.array([list(p.vertices) + [-1] * (4 - len(p.vertices)) for p in sw.data.polygons if len(p.vertices) <= 4], 'i4')
names = [a for a in bpy.data.actions if not a.name.startswith('__') and a.fcurves]
for nm, v in BODIES.items():
    setk(v); d = {'polys': polys, 'spoly': spoly}
    for act in names:
        rig.animation_data.action = act
        if getattr(rig.animation_data, 'action_slot', 1) is None and len(act.slots): rig.animation_data.action_slot = act.slots[0]
        f0, f1 = [int(round(x)) for x in act.frame_range]; st = 2 if act.name in ('Idle', 'Walk', 'Run', 'Guard', 'Hit', 'Death', 'Jump', 'Roll') else 4; B, S, M, F = [], [], [], []
        for f in range(f0, f1 + 1, st):
            sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); B.append(co(body, dg)); S.append(co(sw, dg)); F.append(f)
            M.append([np.array(rig.matrix_world @ rig.pose.bones[b].matrix) for b in BN])
        d[act.name + '|body'] = np.array(B); d[act.name + '|sword'] = np.array(S); d[act.name + '|M'] = np.array(M, 'f4'); d[act.name + '|f'] = np.array(F)
    np.savez(os.path.join(OUT, f'x11_{SEX}_{nm}.npz'), **d); print('X11', SEX, nm, flush=True)
print('X11_DONE')
