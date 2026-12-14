# x11_lib.py — x11_dump 자료로 칼 묻힘을 재는 공용 함수 (Blender 파이썬에서 import)
import numpy as np, os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'x11_hw401b')
DIRS = [Vector((1, 0, 0)), Vector((0, 1, 0.01)).normalized(), Vector((0.01, 0, 1)).normalized()]
B = {'Sword': 0, 'Hips': 1, 'Spine': 2, 'Spine1': 3, 'Spine2': 4, 'LUp': 5, 'RUp': 6, 'LLeg': 7, 'RLeg': 8, 'LH': 9, 'RH': 10}
def load(sex, nm): return np.load(os.path.join(D, f'x11_{sex}_{nm}.npz'))
def tree(co, polys): return BVHTree.FromPolygons([Vector(c) for c in co.tolist()], [[i for i in p if i >= 0] for p in polys.tolist()] if not isinstance(polys, list) else polys)
def hits(t, p, d):
    n = 0; o = p.copy()
    for _ in range(20):
        loc, nr, i, ds = t.ray_cast(o, d)
        if loc is None: break
        n += 1; o = loc + d * 1e-4
    return n
def inside(t, p): return sum(hits(t, p, d) % 2 for d in DIRS) >= 2
def depth(t, pts, best=0.0):   # 가장 깊은 묻힘(m)과 그 점·바깥 법선
    r = (best, None, None)
    for x in pts:
        p = Vector(x); loc, nr, fi, dd = t.find_nearest(p, 0.35)
        if loc is not None and dd > r[0] and (p - loc).dot(nr) < 0.0 and inside(t, p): r = (dd, p, nr)
    return r
def atwaist(M, k=1.0):
    s = M[0][:3, 3]; return min(np.linalg.norm(s - M[B['LH']][:3, 3]), np.linalg.norm(s - M[B['RH']][:3, 3])) >= 0.15 * k
