# x14_gap_count.py — 옷 뚫림 숫자 (item 401 b): 포졸 = 띠가 바지·더그레에 덮여 끊겨 보이는 넓이 %, 여 = 저고리·치마 사이로 보이는 몸통 살(바깥 사방 16줄 빛이 몸에 먼저 닿는 수)
# 사용: blender -b <blend> -P x14_gap_count.py -- <출력 json>
import bpy, sys, os, json, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
OUT = sys.argv[sys.argv.index('--') + 1]
MODE = 'look'; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'x10_hw_extremes.py'), encoding='utf-8').read().split("SWORD_ONLY = MODE")[0].replace("a = sys.argv[sys.argv.index('--') + 1:]; MODE, OUT = a[0], a[1]; os.makedirs(OUT, exist_ok=True)", ''); exec(src)
JOBS = ['기생', '주모'] if SEX == 'f' else ['포졸']; rep = {}
bones = {b.name for b in rig.data.bones}; gn = {g.index: g.name for g in body.vertex_groups}
def dom(v): g = [x for x in v.groups if gn[x.group] in bones]; return gn[max(g, key=lambda x: x.weight).group] if g else ''
TV = np.array([not any(k in dom(v) for k in ('Arm', 'Hand', 'Leg', 'Foot', 'Toe', 'Head', 'Neck', 'Shoulder')) for v in body.data.vertices])
for m in body.modifiers:
    if m.type == 'MASK': m.show_viewport = False
for jb in JOBS:
    setbody(None, None); bpy.context.view_layer.update(); cv = body.vertex_groups['cover_' + jb].index; hid = np.array([any(x.group == cv for x in v.groups) for v in body.data.vertices]); pb = [list(p.vertices) for p in body.data.polygons]; vis = [f for f in pb if not all(hid[i] for i in f)]
    tor = [f for f in vis if all(TV[i] for i in f)]; parts = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith(jb + '_')]; B0z = np.array([(body.matrix_world @ v.co).z for v in body.data.vertices]); tor = [f for f in tor if max(B0z[i] for i in f) < 1.21] if SEX == 'f' else tor
    for nm, h, w in BODIES:
        k, bmi, v = setbody(h, w); row = {}
        for c, act in acts.items():
            rig.animation_data.action = act; f0, f1 = [int(round(x)) for x in act.frame_range]; mx = 0; tot = 0
            for f in range(f0, f1 + 1, 6):
                sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); n = 0
                if SEX == 'm':
                    bo, bn, bf = evco(bpy.data.objects[jb + '_deogeure_hem'], dg); vs, fs, off = [], [], 0; cen = bo.mean(0)
                    for q in ('_baji', '_deogeure'): a, _, g = evco(bpy.data.objects[jb + q], dg); vs.append(a); fs += [[off + i for i in r] for r in g]; off += len(a)
                    t = BVHTree.FromPolygons([Vector(x) for x in np.concatenate(vs)], fs); ar = 0; cvd = 0; H = np.array(rig.matrix_world @ rig.pose.bones['mixamorig:Hips'].matrix)[:3, 1]
                    for r in bf:   # 띠 면마다 바깥쪽으로 4 cm 안에 바지·겉옷이 있으면 = 덮였다(그 자리 띠가 끊겨 보임)
                        P = bo[r]; c_ = P.mean(0); u = np.cross(P[1] - P[0], P[-1] - P[0]); A = np.linalg.norm(u); u = u / (A + 1e-12); o = c_ - cen; o = o - H * (o @ H); o /= np.linalg.norm(o) + 1e-9
                        if abs(u @ o) < 0.5: continue   # 두께 옆면
                        if u @ o < 0: continue
                        ar += A; hit = t.ray_cast(Vector(c_ + o * 0.0005), Vector(o), 0.04 * k)[0]; cvd += A * (hit is not None)
                    n = round(100 * cvd / max(ar, 1e-9))
                else:
                    co, no, _ = evco(body, dg); vs, fs, off = [], [], 0
                    for o in parts: a, _, g = evco(o, dg); vs.append(a); fs += [[off + i for i in q] for q in g]; off += len(a)
                    arm = [q for q in vis if not all(TV[i] for i in q)]; t = BVHTree.FromPolygons([Vector(x) for x in np.concatenate(vs + [co])], fs + [[off + i for i in q] for q in arm])
                    up = np.array((rig.matrix_world @ rig.pose.bones['mixamorig:Spine2'].head) - (rig.matrix_world @ rig.pose.bones['mixamorig:Hips'].head)); up /= np.linalg.norm(up)
                    for q in tor:   # 살 면 가운데에서 바깥으로(위아래 빼고 8방향) 아무것도 안 막으면 보이는 살
                        p = co[q].mean(0); nn = no[q].mean(0); nn /= np.linalg.norm(nn) + 1e-9; a = np.cross(up, nn); a /= np.linalg.norm(a) + 1e-9; seen = 0
                        for ang in (-60, -30, 0, 30, 60):
                            d = nn * math.cos(math.radians(ang)) + a * math.sin(math.radians(ang)); d -= up * (d @ up); d /= np.linalg.norm(d) + 1e-9
                            if t.ray_cast(Vector(p + nn * 0.002), Vector(d), 3.0)[0] is None: seen = 1; break
                        n += seen
                mx = max(mx, int(n)); tot += int(n)
            row[c] = [mx, tot]
        rep[f'{jb}|{nm}'] = row; print('X14', jb, nm, {c: r[0] for c, r in row.items()}, flush=True)
json.dump(rep, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('X14_DONE')
