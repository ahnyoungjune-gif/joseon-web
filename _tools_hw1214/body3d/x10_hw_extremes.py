# x10_hw_extremes.py — item 401 키 150·230 cm × 몸무게 35·185 kg 극단 4몸 시험 (키몸무게_계획.md 2.6)
# 사용: blender -b outfit_final\outfits_<sex>.blend -P x10_hw_extremes.py -- measure|render <출력 폴더>
# 막대 = 계획 2.2 BMI 식(게임 JBody1208 · body1208.js 와 같음), 몸 배율 = 키 ÷ 기준 키(남 161.3 · 여 152.6)
import bpy, sys, os, json, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
a = sys.argv[sys.argv.index('--') + 1:]; MODE, OUT = a[0], a[1]; os.makedirs(OUT, exist_ok=True)
SEX = 'f' if 'female' in bpy.data.filepath else 'm'; BASE, B0 = (152.6, 18.0) if SEX == 'f' else (161.3, 20.1)
JOBS = ['기생', '주모'] if SEX == 'f' else ['포졸', '양반', '무관', '현대인남']
WSW = False   # 시트에 허리 칼도 그림
if MODE == 'render' and len(a) > 2: JOBS = a[2].split(',') if a[2] != '-' else JOBS; WSW = len(a) > 3 and a[3] == '칼'
NOHAIR = {'승려', '평민여', '과부', '양반부인', '주모', '왕비', '무당', '기생'}
CLIPS = ['Idle', 'Walk', 'Run', 'Guard', 'Hit', 'Death', 'Jump', 'Roll']
def shape(cm, kg):
    b = kg / (cm / 100) ** 2; up = min(1, (b - B0) / (32 - B0)) if b >= B0 else 0; dn = min(1, (B0 - b) / (B0 - 13)) if b < B0 else 0; be = max(0, min(1, (b - 32) / 13))
    return round(b, 1), {'weight_up': up * 2.5, 'weight_down': dn * 2.0, 'belly': be * 2.0}
BODIES = [('C0_기본', None, None)] + [(n, h, w) for n, h, w in (('A_150cm_35kg', 150, 35), ('B_150cm_185kg', 150, 185), ('C_230cm_35kg', 230, 35), ('D_230cm_185kg', 230, 185))]
rig = bpy.data.objects['Armature']; body = bpy.data.objects['body']; sc = bpy.context.scene
rig.animation_data_create()
for t in rig.animation_data.nla_tracks: t.mute = True
KEYM = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys]
acts = {}
for c in CLIPS:
    hit = [x for x in bpy.data.actions if x.name == c] or sorted((x for x in bpy.data.actions if x.name.startswith(c)), key=lambda x: x.name)
    if hit: acts[c] = hit[0]
print('X10 sex', SEX, '동작', {c: x.name for c, x in acts.items()}, '없음', [c for c in CLIPS if c not in acts], flush=True)
def setbody(h, w):
    bmi, v = shape(h, w) if h else (None, {}); k = h / BASE if h else 1.0; rig.scale = (k, k, k)
    for o in KEYM:
        for kb in o.data.shape_keys.key_blocks:
            if kb.name != 'Basis': kb.slider_max = 3.0; kb.value = v.get(kb.name, 0.0)
    return k, bmi, v
def evco(o, dg):
    ev = o.evaluated_get(dg); me = ev.to_mesh(); n = len(me.vertices); co = np.empty(n * 3); me.vertices.foreach_get('co', co); no = np.empty(n * 3); me.vertices.foreach_get('normal', no)
    fs = [list(p.vertices) for p in me.polygons]; ev.to_mesh_clear(); M = np.array(o.matrix_world); no = no.reshape(-1, 3) @ M[:3, :3].T
    return co.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3], no / (np.linalg.norm(no, axis=1, keepdims=True) + 1e-9), fs
SWORD_ONLY = MODE == 'sword'   # 게임(wear1208.js weaponStep)과 같은 허리 칼 보정을 넣고 칼 관통만 다시 잼
# 허리 칼 규칙(12/14 새 식): x11_rule 과 같은 식에 게임이 읽는 weapon_key_offsets.json 값을 그대로 넣음
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import x11_rule as RL
def rule_x():
    o = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'engine_1208', 'weapon_key_offsets.json'), encoding='utf-8'))['female' if SEX == 'f' else 'male']['Sword']
    A, B_, F, G, N = (o[q] for q in ('weight_up', 'belly', 'flex', 'ext', 'bend')); c = 100.0
    return np.array([A['out'] * c, B_['out'] * c, A['fwd'] * c, B_['fwd'] * c, A['up'] * c, B_['up'] * c, A['splay'], B_['splay'], A['pitch'], B_['pitch'], F['pitch'], F['splay'], F['out'] * c, F['pitch_fat'], F['out_fat'] * c,
                     G['pitch'], G['splay'], G['out'] * c, G['out_fat'] * c, N['pitch'], N['out'] * c, o['credit']]), np.array([o['rest_out'], 0, 0])
RX, RREST = rule_x(); RB = ['Sword'] + ['mixamorig:' + q for q in ('Hips', 'Spine', 'Spine1', 'Spine2', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftHand', 'RightHand')]
def fixsword(sco, v, k):   # 칼 정점(월드) → 보정한 자리
    M = np.array([rig.matrix_world @ rig.pose.bones[q].matrix for q in RB], float); E, o = RL.frame(M)
    if not RL.worn(M, E): return sco
    L = lambda q: (q - o) @ E / k
    return RL.apply(RX, (v.get('weight_up', 0), v.get('belly', 0)), RL.feat(M, E, o), L(sco), L(M[0][:3, 3]), RREST) @ E.T * k + o
pos = lambda n: rig.matrix_world @ rig.pose.bones[n].head
if MODE in ('measure', 'sword'):
    cov = [m for m in body.modifiers if m.type == 'MASK']
    for m in cov: m.show_viewport = False   # 몸 전체 닫힌 메시로 잰다
    gn = {g.index: g.name for g in body.vertex_groups}; bones = {b.name for b in rig.data.bones if b.use_deform}
    def reg(v):
        gs = [g for g in v.groups if gn[g.group] in bones]; d = gn[max(gs, key=lambda g: g.weight).group] if gs else ''
        return 'T' if 'Shoulder' in d else 'H' if 'Hand' in d else 'A' if 'Arm' in d else 'T' if not any(x in d for x in ('Leg', 'Foot', 'Toe')) else 'L'
    R = np.array([reg(v) for v in body.data.vertices]); polys = [list(p.vertices) for p in body.data.polygons]; tor = [p for p in polys if R[p[0]] == 'T']; arm = np.where(R == 'A')[0][::5]
    DIRS = [Vector((1, 0, 0)), Vector((0, 1, 0.01)).normalized(), Vector((0.01, 0, 1)).normalized()]
    def hits(t, p, d):
        n = 0; o = p.copy()
        for _ in range(20):
            loc, nr, i, ds = t.ray_cast(o, d)
            if loc is None: break
            n += 1; o = loc + d * 1e-4
        return n
    inside = lambda t, p: sum(hits(t, p, d) % 2 for d in DIRS) >= 2
    sw = bpy.data.objects.get('w_hwando'); rep = {}
    for nm, h, w in BODIES:
        k, bmi, v = setbody(h, w); row = {'키cm': h or BASE, 'kg': w, 'BMI': bmi, '배율': round(k, 3), '모양키': {a_: round(b_, 2) for a_, b_ in v.items() if b_}, '동작': {}}
        for c, act in acts.items():
            rig.animation_data.action = act; f0, f1 = [int(round(x)) for x in act.frame_range]; zmin = []; pct = []; arm_mx = 0.0; sw_mx = 0.0; sw_fr = 0; nf = 0; height = 0
            for f in range(f0, f1 + 1, 4):
                sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); co, no, _ = evco(body, dg); nf += 1; zmin.append(float(co[:, 2].min())); height = max(height, float(np.ptp(co[:, 2])))
                vv = [Vector(x) for x in co]; tb = BVHTree.FromPolygons(vv, polys); tt = BVHTree.FromPolygons(vv, tor); bad = 0
                for i in ([] if SWORD_ONLY else arm):
                    p = Vector(co[i] + no[i] * 0.003 * k)
                    loc, nr, fi, dd = tt.find_nearest(p, 0.10 * k)
                    if loc is None or (p - loc).dot(nr) >= 0 or not inside(tb, p): continue
                    bad += 1; arm_mx = max(arm_mx, dd * 100)
                pct.append(100 * bad / len(arm))
                if sw:
                    sco, _, _ = evco(sw, dg); dp = 0
                    if SWORD_ONLY:
                        sco = fixsword(sco, v, k)
                    for x in sco[::2]:
                        p = Vector(x); loc, nr, fi, dd = tb.find_nearest(p, 0.3)
                        if loc is not None and dd > dp and inside(tb, p): dp = dd
                    sw_mx = max(sw_mx, dp * 100); sw_fr += dp > 0.02
            row['동작'][c] = {'바닥cm': [round(min(zmin) * 100, 2), round(max(zmin) * 100, 2)], '팔묻힘%p95': round(float(np.percentile(pct, 95)), 1), '팔깊이cm': round(arm_mx, 1), '칼관통cm': round(sw_mx, 1), '2cm넘은프레임': f'{sw_fr}/{nf}'}
            print('X10', SEX, nm, c, json.dumps(row['동작'][c], ensure_ascii=False), flush=True)
        rep[nm] = row
        json.dump(rep, open(os.path.join(OUT, f'x10_{SEX}{"_칼보정" if SWORD_ONLY else ""}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('X10_DONE')
else:
    eng = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
    sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in eng else 'BLENDER_EEVEE'; sc.view_settings.view_transform = 'Standard'
    wd = bpy.data.worlds.new('w'); wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (0.78, 0.79, 0.82, 1); sc.world = wd
    for nm, en, rot in (('sun', 3.0, (55, 0, -25)), ('fill', 1.2, (70, 0, 160))):
        l = bpy.data.objects.new(nm, bpy.data.lights.new(nm, 'SUN')); l.data.energy = en; l.rotation_euler = [math.radians(x) for x in rot]; sc.collection.objects.link(l)
    me = bpy.data.meshes.new('floor'); me.from_pydata([(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [], [(0, 1, 2, 3)]); fl = bpy.data.objects.new('floor', me); sc.collection.objects.link(fl)
    fm = bpy.data.materials.new('floor'); fm.use_nodes = True; fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.45, 0.43, 0.40, 1); me.materials.append(fm)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.75   # 모든 몸 같은 잣대(150 과 230 크기 차이가 보이게)
    sc.render.resolution_x, sc.render.resolution_y = 330, 480; sc.render.image_settings.file_format = 'PNG'
    HAIR = [o for o in bpy.data.objects if o.type == 'MESH' and any(x in o.name for x in ('short', 'long', 'bob', 'ponytail'))]; UW = bpy.data.objects.get('underwear'); mk = body.modifiers.get('cover')
    W = ('hero_weapon', 'w_arrow', 'w_bowstring', 'w_gakgung', 'w_hwando', 'w_jochong')
    SHOT = [('Idle', 0.0, 'i')] + [(c, p, 'm') for c, p in (('Walk', .25), ('Run', .3), ('Guard', .5), ('Hit', .4), ('Jump', .5), ('Roll', .45), ('Death', 1.0))]
    SW0 = bpy.data.objects.get('w_hwando'); SW = None
    if WSW and SW0:
        sm = SW0.data.copy(); sm.shape_key_clear() if hasattr(sm, 'shape_key_clear') else None; SW = bpy.data.objects.new('w_sheet', sm); sc.collection.objects.link(SW)
    for jb in JOBS:
        for o in bpy.data.objects:
            if o.type == 'MESH' and o not in (body, fl, UW, SW) and not o.name.startswith('mq_') and o not in HAIR: o.hide_render = (o.name in W) or not o.name.startswith(jb + '_')
        if mk: mk.vertex_group = 'cover_' + jb; mk.show_render = True
        if UW: UW.hide_render = True
        for x in HAIR: x.hide_render = jb in NOHAIR
        for nm, h, w in BODIES[1:]:
            if len(a) > 4 and nm[0] not in a[4].split(','): continue
            k, bmi, v = setbody(h, w)
            for c, ph, kind in SHOT:
                if c not in acts: continue
                act = acts[c]; rig.animation_data.action = act; f0, f1 = act.frame_range; sc.frame_set(int(round(f0 + (f1 - f0) * ph))); bpy.context.view_layer.update()
                if SW: vc, _, _ = evco(SW0, bpy.context.evaluated_depsgraph_get()); SW.data.vertices.foreach_set('co', fixsword(vc, v, k).ravel()); SW.data.update()
                hip = rig.matrix_world @ rig.pose.bones['mixamorig:Hips'].head
                for vn, yaw in ((('앞', 0), ('옆', 90), ('뒤', 180), ('34', 35)) if kind == 'i' else (('34', 35),)):
                    r = math.radians(yaw); c0 = Vector((hip.x, hip.y, 1.2)); cam.location = c0 + Vector((-math.sin(r), -math.cos(r), 0.10)) * 6; cam.rotation_euler = (c0 - cam.location).to_track_quat('-Z', 'Y').to_euler()
                    sc.render.filepath = os.path.join(OUT, f'{SEX}_{jb}_{nm}_{c}_{vn}.png'); bpy.ops.render.render(write_still=True)
            print('X10R', SEX, jb, nm, flush=True)
    print('X10R_DONE')
