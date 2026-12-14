# x11_fit.py — 허리 칼집 보정 값 맞추기 (item 401 b, 12/14): x11_dump 자료에서 값 20개를 CMA-ES 로 찾음
# 사용: blender -b -P x11_fit.py -- <m|f> <세대 수> [시작 json]
import sys, os, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np; from x11_lib import *; import x11_rule as R
a = sys.argv[sys.argv.index('--') + 1:]; SEX, GEN = a[0], int(a[1]); BIG = 1.507 if SEX == 'f' else 1.426
KEYS = {'base': (0, 0), 'w1': (1.25, 0), 'w2': (2.5, 0), 'w2b1': (2.5, 1), 'w2b2': (2.5, 2), 'b2': (0, 2)}
W = ['Idle', 'Walk', 'Run', 'Guard', 'Hit', 'Death', 'Jump', 'Roll_Left', 'Roll_Right', 'Dodge_Back', 'Attack_JumpSlash', 'Cast_Magic', 'Roar_Command', 'Idle_Yawn', 'Ride_Horse', 'Ride_Vehicle']
P = None; items = []   # (몸, 동작, 나무, 칼점(엉덩이 축), 프레임 축, 특징)
base0 = {}
for nm in KEYS:
    d = load(SEX, nm); P = P or [[i for i in p if i >= 0] for p in d['polys'].tolist()]
    for act in W:
        Ms = d[act + '|M']; n = len(Ms); step = 1 if act in ('Death', 'Roll_Left', 'Roll_Right') else 4 if act in ('Idle', 'Idle_Yawn', 'Guard', 'Ride_Vehicle', 'Cast_Magic', 'Roar_Command') else 2
        for i in range(0, n, step):
            E, o = R.frame(Ms[i]); s = d[act + '|sword'][i]
            if not R.worn(Ms[i], E): continue
            body = (d[act + '|body'][i] - o) @ E; loc = (s - o) @ E; near = np.linalg.norm(body - np.array([0.16, -0.1, -0.1]), axis=1) < 0.95
            t = tree(body, P); pv = (Ms[i][0][:3, 3] - o) @ E; items.append((nm, act, t, loc[::2], pv, R.feat(Ms[i], E, o)))
            if nm == 'base': base0[act] = max(base0.get(act, 0), depth(t, loc[::2])[0] * 100)
print('X11F', SEX, 'n', len(items), '기본 cm', {k: round(v, 1) for k, v in base0.items()}, flush=True)
def evalx(x, full=False):
    per = {}; gap = {}
    for nm, act, t, sp, pv, ft in items:
        q = R.apply(x, KEYS[nm], ft, sp, pv, R.REST[SEX]); dp = depth(t, q)[0] * 100; k = (nm, act); per[k] = max(per.get(k, 0), dp)
        if dp == 0:
            g = min(t.find_nearest(Vector(p))[3] for p in q[::3]) * 100; gap[k] = max(gap.get(k, 0), g)
    c = 0
    for (nm, act), dp in per.items():
        lim = base0[act] + 0.5; s = 1.0 if nm == 'base' else BIG; c += max(0, dp * s - min(lim, 3.0)) ** 2 * 2 + 0.15 * dp ** 2
    c += sum(max(0, g - 2.0) ** 2 for g in gap.values()) * 0.5 + 0.02 * float(np.sum((np.asarray(x) / R.SCALE) ** 2))
    return (c, per, gap) if full else c
n = len(R.SCALE); rng = np.random.default_rng(1); m = np.array(json.load(open(a[2]))['x'] if len(a) > 2 else R.X0, float) / R.SCALE
lam = 14; mu = 7; w = np.log(mu + .5) - np.log(np.arange(1, mu + 1)); w /= w.sum(); me = 1 / (w ** 2).sum(); cc = 4 / (n + 4); cs = (me + 2) / (n + me + 3); c1 = 2 / ((n + 1.3) ** 2 + me); cm = min(1 - c1, 2 * (me - 2 + 1 / me) / ((n + 2) ** 2 + me)); ds = 1 + cs; pc = np.zeros(n); ps = np.zeros(n); C = np.eye(n); sg = 0.3; ch = n ** .5 * (1 - 1 / (4 * n) + 1 / (21 * n * n))
best = (evalx(m * R.SCALE), m.copy()); print('X11F 시작', round(best[0], 2), flush=True); t0 = time.time(); OUT = os.path.join(D, f'fit_{SEX}.json')
for g in range(GEN):
    ev, Bm = np.linalg.eigh(C); ev = np.sqrt(np.maximum(ev, 1e-12)); Z = rng.standard_normal((lam, n)); Y = Z * ev @ Bm.T; X = m + sg * Y; f = np.array([evalx(x * R.SCALE) for x in X]); od = np.argsort(f)
    if f[od[0]] < best[0]: best = (f[od[0]], X[od[0]].copy())
    yw = w @ Y[od[:mu]]; m = m + sg * yw; ps = (1 - cs) * ps + (cs * (2 - cs) * me) ** .5 * (Bm @ ((Bm.T @ yw) / ev)); hs = np.linalg.norm(ps) / (1 - (1 - cs) ** (2 * (g + 1))) ** .5 < (1.4 + 2 / (n + 1)) * ch
    pc = (1 - cc) * pc + hs * (cc * (2 - cc) * me) ** .5 * yw; C = (1 - c1 - cm) * C + c1 * np.outer(pc, pc) + cm * (Y[od[:mu]].T * w) @ Y[od[:mu]]; sg *= np.exp(cs / ds * (np.linalg.norm(ps) / ch - 1))
    if g % 10 == 9 or g == GEN - 1:
        json.dump({'x': (best[1] * R.SCALE).tolist(), 'cost': best[0]}, open(OUT, 'w')); print('X11F', SEX, g + 1, round(best[0], 2), 'sg', round(sg, 3), f'{time.time() - t0:.0f}s', flush=True)
c, per, gap = evalx(best[1] * R.SCALE, True); print('X11F_DONE', SEX, round(c, 2), {k: round(float(v), 3) for k, v in zip(R.NAMES, best[1] * R.SCALE)})
for act in W: print(SEX, act, '기본(전)', round(base0.get(act, 0), 1), ' '.join(f"{nm}:{per.get((nm, act), 0):.1f}/틈{gap.get((nm, act), 0):.1f}" for nm in KEYS))
