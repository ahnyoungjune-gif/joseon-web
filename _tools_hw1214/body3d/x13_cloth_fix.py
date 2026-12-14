# x13_cloth_fix.py — 185kg 옷 뚫림 고침 (item 401 b, 12/14)
#  여 기생·주모: 저고리 아랫단에서 치마 안쪽으로 이음 천(속자락)을 한 겹 잇는다. 위 = 저고리, 아래 = 치마와 똑같이 움직이므로(가중치·모양 키를 이어 섞음) 어떤 몸무게·동작에서도 틈이 없다. 그 밑 몸통 살은 가림에 넣는다.
#  남 포졸: 허리띠(더그레 단)를 바지·더그레 밖으로 — 실제로 쓰는 끝값 조합(체중 2.5 + 배 2)에서 겹침을 재서 모양 키를 고친다(전에는 키 하나씩 1.0 에서만 맞춰 더하면 바지가 비쳤다).
# 사용: blender -b outfit_final\outfits_<sex>.blend -P x13_cloth_fix.py -- <나갈 blend>
import bpy, bmesh, sys, json
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
OUT = sys.argv[sys.argv.index('--') + 1]; SEX = 'f' if 'female' in bpy.data.filepath else 'm'
rig = bpy.data.objects['Armature']; body = bpy.data.objects['body']; bones = {b.name for b in rig.data.bones if b.use_deform}
def arr(ob, kb): a = np.empty(len(ob.data.vertices) * 3); ob.data.shape_keys.key_blocks[kb].data.foreach_get('co', a); M = np.array(ob.matrix_world); return a.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
def put(ob, kb, W):
    M = np.array(ob.matrix_world); L = ((W - M[:3, 3]) @ np.linalg.inv(M[:3, :3]).T).ravel(); ob.data.shape_keys.key_blocks[kb].data.foreach_set('co', L)
    if kb == 'Basis': ob.data.vertices.foreach_set('co', L)
def at(ob, w, b): B = arr(ob, 'Basis'); return B + w * (arr(ob, 'weight_up') - B) + b * (arr(ob, 'belly') - B)
def faces(ob): return [list(p.vertices) for p in ob.data.polygons]
def tree(C, F): return BVHTree.FromPolygons([Vector(x) for x in C.tolist()], F)
def vw(ob): g = {x.index: x.name for x in ob.vertex_groups}; return [{g[x.group]: x.weight for x in v.groups if g[x.group] in bones and x.weight > 0} for v in ob.data.vertices]
def bary(C, F, t, p):   # 가장 가까운 면의 정점 섞기 값
    loc, nr, fi, dd = t.find_nearest(Vector(p)); f = F[fi]; d = np.array([np.linalg.norm(C[i] - np.array(loc)) for i in f]); w = 1 / (d + 1e-4) ** 2; return f, w / w.sum(), np.array(loc), np.array(nr)
COMB = [(0, 0), (1.25, 0), (2.5, 0), (0, 2), (2.5, 1), (2.5, 2)]
def bridge(job):
    je, ch = bpy.data.objects[f'{job}_jeogori'], bpy.data.objects[f'{job}_chima']; keys = [k.name for k in je.data.shape_keys.key_blocks]; J = {k: arr(je, k) for k in keys}; H = {k: arr(ch, k) for k in keys}; FH = faces(ch); tH = tree(H['Basis'], FH); wj, wh = vw(je), vw(ch)
    cnt = {}
    for p in je.data.polygons:
        for e in p.edge_keys: cnt[e] = cnt.get(e, 0) + 1
    adj = {}
    for (a, b), n in cnt.items():
        if n == 1: adj.setdefault(a, []).append(b); adj.setdefault(b, []).append(a)
    loops = []; seen = set()
    for v in adj:
        if v in seen: continue
        L = [v]; seen.add(v); cur = v
        while True:
            nx = [x for x in adj[cur] if x not in seen]
            if not nx: break
            cur = nx[0]; L.append(cur); seen.add(cur)
        loops.append(L)
    lp = min((L for L in loops if J['Basis'][L][:, 2].max() < 1.2), key=lambda L: abs(J['Basis'][L][:, 0].mean()) + (0 if len(L) > 40 else 1)); n0 = len(J['Basis']); nl = len(lp); NR = 5; top = J['Basis'][lp]; zt = H['Basis'][:, 2].max(); zb = zt - 0.085
    # 치마 안쪽 면 6 mm 안 자리(높이 z 에서) — 모양 키마다
    cen = top.mean(0)
    def inner(z, dep=0.006):
        R_, Wt, over = {k: np.zeros((nl, 3)) for k in keys}, [], np.zeros(nl, bool)
        for i, p in enumerate(top):
            f, w, loc, nr = bary(H['Basis'], FH, tH, np.array([p[0], p[1], z])); out = loc[:2] - cen[:2]; out = np.array([*(out / (np.linalg.norm(out) + 1e-9)), 0]); c0 = sum(H['Basis'][v] * x for v, x in zip(f, w)); over[i] = (p - loc) @ out > -0.006
            for k in keys: R_[k][i] = sum(H[k][v] * x for v, x in zip(f, w)) + (loc - c0) - out * dep
            a = {}
            for v, x in zip(f, w):
                for g, y in wh[v].items(): a[g] = a.get(g, 0) + x * y
            Wt.append(a)
        return R_, Wt, over
    z1 = float(top[:, 2].mean()) - 0.004; low, lw, _ = inner(zb, 0.018); mid, mw, over = inner(z1, 0.014); outd = top - cen; outd[:, 2] = 0; outd /= np.linalg.norm(outd, axis=1, keepdims=True) + 1e-9; print('X13 등 쪽처럼 저고리가 치마 밖인 고리 점', int(over.sum()), '/', nl)
    # 첫 고리: 저고리가 치마 밖이면 바로 치마 안으로 접어 넣음(아랫단 줄이 곧게), 안이면 4 mm 아래로
    r1 = {k: np.where(over[:, None], mid[k], J[k][lp] + np.array([0, 0, -0.004])) for k in keys}
    # 새 정점: 고리 r = 1..NR, t = r/NR (첫 고리는 치마 윗단 바로 안쪽으로 빨리 들어가게)
    bm = bmesh.new(); bm.from_mesh(je.data); bm.verts.ensure_lookup_table(); sl = {k: bm.verts.layers.shape[k] for k in keys}; dl = bm.verts.layers.deform.verify(); Mi = np.linalg.inv(np.array(je.matrix_world)); gi = {}
    for nm in {g for a in lw + mw for g in a}: gi[nm] = (je.vertex_groups.get(nm) or je.vertex_groups.new(name=nm)).index
    for g in je.vertex_groups: gi[g.name] = g.index
    rings = [[bm.verts[v] for v in lp]]; uv = bm.loops.layers.uv.active; uvs = {v: None for v in lp}
    for v in lp:
        if uv: uvs[v] = np.array(bm.verts[v].link_loops[0][uv].uv)
    for r in range(1, NR + 1):
        t = (r - 1) / (NR - 1); s = 0.75 if r == 1 else 1.0; ring = []; lim, rw, _ = inner(z1 * (1 - t) + zb * t, 0.014 + 0.004 * t)   # 줄인 치마(게임 파일은 삼각형 반)에서도 안 비치게 14~18 mm 안. 몸은 가림이라 파고들어도 안 보임
        for i, v in enumerate(lp):
            P = {k: r1[k][i] * (1 - t) + low[k][i] * t for k in keys}
            P = {k: P[k] - outd[i] * max(0.0, float((P[k] - lim[k][i]) @ outd[i])) for k in keys}   # 어느 모양 키에서도 치마 면보다 안쪽
            nv = bm.verts.new((Mi @ np.append(P['Basis'], 1))[:3])
            for k in keys: nv[sl[k]] = Vector((Mi @ np.append(P[k], 1))[:3])
            a = {}
            for g, y in wj[v].items(): a[g] = a.get(g, 0) + y * (1 - s)
            for g, y in rw[i].items(): a[g] = a.get(g, 0) + y * s
            a = dict(sorted(a.items(), key=lambda x: -x[1])[:4]); tot = sum(a.values())
            for g, y in a.items(): nv[dl][gi[g]] = y / tot
            ring.append(nv)
        rings.append(ring)
    e0 = next(e for e in bm.edges if {e.verts[0].index, e.verts[1].index} == {lp[0], lp[1]}); ref = e0.link_faces[0]; vs = [x.index for x in ref.verts]; flip = vs[(vs.index(lp[0]) + 1) % len(vs)] == lp[1]; mi = ref.material_index
    for r in range(NR):
        for i in range(nl):
            j = (i + 1) % nl; q = [rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]]; q = q[::-1] if flip else q; f = bm.faces.new(q); f.material_index = mi; f.smooth = True
            if uv:
                for l in f.loops:
                    k = i if l.vert in (rings[r][i], rings[r + 1][i]) else j; rr = r if l.vert in rings[r][i:i + 1] + rings[r][j:j + 1] else r + 1; u = uvs[lp[k]]; l[uv].uv = (u[0], u[1] - 0.012 * rr)
    bm.to_mesh(je.data); bm.free(); je.data.update()
    # 그 밑 몸통 살 숨김: 이음 천 높이 안(위는 저고리 속 3 cm 까지)의 몸통 정점
    g = body.vertex_groups['cover_' + job]; bg = {x.index: x.name for x in body.vertex_groups}; M = body.matrix_world; add = []
    for v in body.data.vertices:
        gs = [x for x in v.groups if bg[x.group] in bones]
        if not gs: continue
        d = bg[max(gs, key=lambda x: x.weight).group]; z = (M @ v.co).z
        if zb + 0.01 < z < zt + 0.03 and not any(x in d for x in ('Arm', 'Hand', 'Leg')): add.append(v.index)
    g.add(add, 1.0, 'REPLACE'); print('X13 bridge', job, '새 정점', nl * NR, '가린 살 정점', len(add), '고리', nl, 'z', round(zb, 3), round(zt, 3), flush=True)
def push(O, FO, I, FI, minc, it=1):   # 바깥 옷 O 를 안쪽 I 면 밖 minc 로 미는 양
    tI = tree(I, FI); U = np.zeros_like(O); z0, z1 = O[:, 2].min() - .03, O[:, 2].max() + .03; near = np.where((I[:, 2] > z0) & (I[:, 2] < z1))[0]
    for i, p in enumerate(O):
        loc, nr, fi, dd = tI.find_nearest(Vector(p), 0.12)
        if loc is None: continue
        h = np.array([nr.x, nr.y, 0.0]); h /= np.linalg.norm(h) + 1e-9; sd = float((Vector(p) - loc).dot(nr))
        if sd < minc and abs(p[2] - loc.z) < 0.012: U[i] = h * (minc - sd)   # 안쪽 옷 윗단보다 위에 있는 점은 안 밈(턱이 생김)
    tO = tree(O, FO)
    for q in near:   # 안쪽 정점이 바깥 면을 뚫고 나온 곳 → 그 면 정점들을 밈
        loc, nr, fi, dd = tO.find_nearest(Vector(I[q]), 0.05)
        if loc is None: continue
        n = np.array([nr.x, nr.y, 0.0]); n /= np.linalg.norm(n) + 1e-9; c = I.mean(0)
        if n @ (np.array(loc) - c) < 0: n = -n
        sd = float(n @ (I[q] - np.array(loc)))
        if sd > -minc * 0.6 and abs(I[q][2] - loc.z) < 0.004:
            for v in FO[fi]:
                a = minc * 0.6 + sd
                if a > U[v] @ n: U[v] = n * a
    return U
def smooth(ob, U, it=2):
    E = np.array([list(e.vertices) for e in ob.data.edges]); n = len(U); deg = np.maximum(np.bincount(E.ravel(), minlength=n), 1)[:, None]
    for _ in range(it): s = np.zeros_like(U); np.add.at(s, E[:, 0], U[E[:, 1]]); np.add.at(s, E[:, 1], U[E[:, 0]]); m = s / deg; L = np.linalg.norm(U, axis=1, keepdims=True); U = np.where(np.linalg.norm(m, axis=1, keepdims=True) > L, 0.5 * U + 0.5 * m, U)   # 민 곳은 그대로, 옆만 완만하게
    return U
def add(ob, key, U):   # key 이동량에 U 더하기(Basis 면 모든 키가 같이 옮겨짐)
    if key == 'Basis':
        for k in [k.name for k in ob.data.shape_keys.key_blocks]: put(ob, k, arr(ob, k) + U)
    else: put(ob, key, arr(ob, key) + U)
def belt(job, outer, inner, minc):
    O = bpy.data.objects[outer]; I = [bpy.data.objects[x] for x in inner]; FO = faces(O); FI = []; off = 0
    for o in I: FI += [[off + v for v in f] for f in faces(o)]; off += len(o.data.vertices)
    inn = lambda w, b: np.concatenate([at(o, w, b) for o in I]); log = []
    for rnd in range(6):
        mx = 0
        for (w, b), key, dv in (((0, 0), 'Basis', 1), ((2.5, 0), 'weight_up', 2.5), ((0, 2), 'belly', 2), ((2.5, 2), 'belly', 2), ((2.5, 1), 'belly', 1), ((1.25, 0), 'weight_up', 1.25)):
            U = push(at(O, w, b), FO, inn(w, b), FI, minc); mx = max(mx, np.linalg.norm(U, axis=1).max()); add(O, key, smooth(O, U) / dv)
        log.append(round(mx * 1000, 1))
        if mx < 0.0015: break
    print('X13 belt', outer, '회차마다 가장 크게 민 mm', log, flush=True)
def key_even(ob, names, it, zmax):   # 아랫단 모양 키 이동량을 메시 따라 고르게(배 앞 뾰족한 주름 없앰)
    B = arr(ob, 'Basis'); E = np.array([list(e.vertices) for e in ob.data.edges]); n = len(B); deg = np.maximum(np.bincount(E.ravel(), minlength=n), 1)[:, None]; f = np.clip((zmax - B[:, 2]) / 0.06, 0, 1)[:, None]
    for k in names:
        d = arr(ob, k) - B; d0 = d.copy()
        for _ in range(it): s = np.zeros_like(d); np.add.at(s, E[:, 0], d[E[:, 1]]); np.add.at(s, E[:, 1], d[E[:, 0]]); d = 0.5 * d + 0.5 * s / deg
        put(ob, k, B + d0 * (1 - f) + d * f)
def navel(ob, zc, rad=0.05, it=3000):   # 배꼽 둘레(촘촘히 접힌 정점): 자리·모양 키·가중치를 둘레 값에서 매끈하게 메움
    B = arr(ob, 'Basis'); E = np.array([list(e.vertices) for e in ob.data.edges]); n = len(B); deg = np.maximum(np.bincount(E.ravel(), minlength=n), 1)[:, None]; z = np.where((np.hypot(B[:, 0], B[:, 2] - zc) < rad) & (B[:, 1] < -0.05))[0]
    if not len(z): return
    gi = [g.index for g in ob.vertex_groups if g.name in bones]; col = {g: k for k, g in enumerate(gi)}; Wt = np.zeros((n, len(gi)))
    for v in ob.data.vertices:
        for x in v.groups:
            if x.group in col: Wt[v.index, col[x.group]] = x.weight
    ks = [k.name for k in ob.data.shape_keys.key_blocks]; A = np.concatenate([B] + [arr(ob, k) for k in ks if k != 'Basis'] + [Wt], 1)
    for _ in range(it): s = np.zeros_like(A); np.add.at(s, E[:, 0], A[E[:, 1]]); np.add.at(s, E[:, 1], A[E[:, 0]]); A[z] = (s / deg)[z]
    for i, k in enumerate(['Basis'] + [k for k in ks if k != 'Basis']): put(ob, k, A[:, i * 3:i * 3 + 3])
    W2 = A[:, 3 * len(ks):]
    for i in z:
        a = sorted(((W2[i, k], g) for g, k in col.items()), reverse=True)[:4]; tot = sum(x for x, g in a)
        for g in [x.group for x in ob.data.vertices[i].groups]: ob.vertex_groups[g].remove([int(i)])
        for x, g in a:
            if x > 1e-4: ob.vertex_groups[g].add([int(i)], float(x / tot), 'REPLACE')
    print('X13 navel', ob.name, len(z))
def hang(ob, slope=0.30, z_ap=(0.94, 1.01)):   # 배가 나오면 겉옷 앞 아랫단이 배 밑으로 말려 들어가 뾰족한 턱이 생기던 것 → 배 끝에서 곧게 늘어지게(belly 키)
    B = arr(ob, 'Basis'); C = at(ob, 2.5, 2); ap = np.where((B[:, 2] > z_ap[0]) & (B[:, 2] < z_ap[1]) & (B[:, 1] < 0.02))[0]; U = np.zeros_like(B)
    for i in np.where((B[:, 2] < 1.0) & (B[:, 1] < 0.02))[0]:
        w = np.exp(-((B[ap, 0] - B[i, 0]) / 0.018) ** 2); w = w * np.exp(-(C[ap, 1] - C[ap, 1].min()) * 0 ); near = ap[w > 0.4]
        if not len(near): continue
        j = near[np.argsort(C[near, 1])[:4]]; ya, za = C[j, 1].mean(), C[j, 2].mean(); t = ya + 0.004 + max(0, za - C[i, 2]) * slope
        if C[i, 2] < za and C[i, 1] > t: U[i, 1] = t - C[i, 1]
    put(ob, 'belly', arr(ob, 'belly') + U / 2); print('X13 hang', ob.name, '가장 크게 cm', round(float(-U.min()) * 100, 1))
def hem_weights(outer, inner, z0, z1):   # 더그레 아랫단 가중치를 바지 것으로 이어 섞음(z0 아래 100% → z1 위 0%): 구르기에서 바지가 띠를 뚫지 않게
    O, I = bpy.data.objects[outer], bpy.data.objects[inner]; C = arr(I, 'Basis'); F = faces(I); t = tree(C, F); wi, wo = vw(I), vw(O); P = arr(O, 'Basis'); n = 0
    for i, p in enumerate(P):
        m = float(np.clip((z1 - p[2]) / (z1 - z0), 0, 1)); m = m * m * (3 - 2 * m)
        if m <= 0: continue
        f, w, loc, nr = bary(C, F, t, p); a = {g: y * (1 - m) for g, y in wo[i].items()}
        for v, x in zip(f, w):
            for g, y in wi[v].items(): a[g] = a.get(g, 0) + x * y * m
        a = dict(sorted(a.items(), key=lambda x: -x[1])[:4]); tot = sum(a.values()); n += 1
        for g in [x.group for x in O.data.vertices[i].groups]: O.vertex_groups[g].remove([i])
        for g, y in a.items(): (O.vertex_groups.get(g) or O.vertex_groups.new(name=g)).add([i], y / tot, 'REPLACE')
    print('X13 아랫단 가중치', outer, '<-', inner, n)
def rebelt(outer, band, width=0.036, off=0.006):   # 띠를 겉옷 아랫단 고리에서 다시 만듦: 자리·모양 키·가중치가 겉옷과 같아 늘 겉옷 바로 바깥
    O, T = bpy.data.objects[outer], bpy.data.objects[band]; keys = [k.name for k in O.data.shape_keys.key_blocks]; K = {k: arr(O, k) for k in keys}; wo = vw(O); FO = faces(O); tO = tree(K['Basis'], FO); cnt = {}
    for p in O.data.polygons:
        for e in p.edge_keys: cnt[e] = cnt.get(e, 0) + 1
    adj = {}
    for (a, b), n in cnt.items():
        if n == 1: adj.setdefault(a, []).append(b); adj.setdefault(b, []).append(a)
    zmin = K['Basis'][:, 2].min(); st = min(adj, key=lambda v: K['Basis'][v][2]); lp = [st]; prev = None; cur = st
    while True:
        nx = [x for x in adj[cur] if x != prev and x not in lp]
        if not nx: break
        prev, cur = cur, nx[0]; lp.append(cur)
    nl = len(lp); cen = K['Basis'][lp].mean(0); NR = 4; V = {k: [] for k in keys}; W = []
    for r in range(NR):
        for i, v in enumerate(lp):
            p = K['Basis'][v] + np.array([0, 0, width * r / (NR - 1) - 0.004]); f, w, loc, nr = bary(K['Basis'], FO, tO, p)
            if r == 0: f, w = [v], np.array([1.0])
            h = K['Basis'][lp[(i + 1) % nl]] - K['Basis'][lp[i - 1]]; n = np.array([h[1], -h[0], 0]); n /= np.linalg.norm(n) + 1e-9; n = n if n @ (K['Basis'][v] - cen) > 0 else -n
            for k in keys: V[k].append(sum(K[k][q] * x for q, x in zip(f, w)) + (p - sum(K['Basis'][q] * x for q, x in zip(f, w))) * (np.array([0, 0, 1]) if r else 1) + n * off)
            a = {}
            for q, x in zip(f, w):
                for g, y in wo[q].items(): a[g] = a.get(g, 0) + x * y
            W.append(a)
    V = {k: np.array(x) for k, x in V.items()}; F = [[r * nl + i, r * nl + (i + 1) % nl, (r + 1) * nl + (i + 1) % nl, (r + 1) * nl + i] for r in range(NR - 1) for i in range(nl)]
    a0 = V['Basis'][F[0]]; nn = np.cross(a0[1] - a0[0], a0[3] - a0[0]); F = F if nn @ (a0[0] - cen) > 0 else [f[::-1] for f in F]
    M = np.array(T.matrix_world); Mi = np.linalg.inv(M); loc_ = lambda P: P @ Mi[:3, :3].T + Mi[:3, 3]; me = bpy.data.meshes.new(band); me.from_pydata(loc_(V['Basis']).tolist(), [], F); me.materials.append(T.data.materials[0]); me.polygons.foreach_set('use_smooth', [True] * len(F)); uv = me.uv_layers.new(name=(T.data.uv_layers[0].name if T.data.uv_layers else 'UVMap'))
    for l in me.loops: uv.data[l.index].uv = ((l.vertex_index % nl) / nl * 4, (l.vertex_index // nl) / NR * 0.2)
    T.shape_key_clear(); T.data = me; T.vertex_groups.clear()
    for k in keys: kb = T.shape_key_add(name=k, from_mix=False); kb.data.foreach_set('co', loc_(V[k]).ravel())
    for i, a in enumerate(W):
        a = dict(sorted(a.items(), key=lambda x: -x[1])[:4]); tot = sum(a.values())
        for g, y in a.items(): (T.vertex_groups.get(g) or T.vertex_groups.new(name=g)).add([i], y / tot, 'REPLACE')
    print('X13 rebelt', band, '고리', nl, '높이', round(zmin, 3), flush=True)
if SEX == 'f':
    for j in ('기생', '주모'): bridge(j)
else:
    navel(bpy.data.objects['포졸_deogeure'], 0.972); key_even(bpy.data.objects['포졸_deogeure'], ['weight_up', 'belly'], 20, 1.06); hang(bpy.data.objects['포졸_deogeure']); key_even(bpy.data.objects['포졸_deogeure'], ['belly'], 12, 1.06); belt('포졸', '포졸_deogeure', ['포졸_baji'], 0.006); key_even(bpy.data.objects['포졸_deogeure'], ['weight_up', 'belly'], 4, 1.02)
    hem_weights('포졸_deogeure', '포졸_baji', 0.90, 0.98); rebelt('포졸_deogeure', '포졸_deogeure_hem')
bpy.ops.wm.save_as_mainfile(filepath=OUT, copy=True); print('X13_DONE', OUT)
