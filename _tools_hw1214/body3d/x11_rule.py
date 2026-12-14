# x11_rule.py — 허리 칼집 보정 규칙(파이썬 판). 게임 쪽 같은 식: engine_1208/wear1208.js weaponStep
# 축 E(엉덩이): x = 오른→왼 엉덩관절, y = 위(엉덩이→척추), z = 앞.  칼집 = 엉덩이에 붙은 것처럼 움직임(동작 자료에서 상대 회전 0)
import numpy as np
NAMES = ['out_w', 'out_b', 'fwd_w', 'fwd_b', 'up_w', 'up_b', 'splay_w', 'splay_b', 'pitch_w', 'pitch_b',
         'flex_pitch', 'flex_splay', 'flex_out', 'flex_fat_pitch', 'flex_fat_out', 'ext_pitch', 'ext_splay', 'ext_out', 'ext_fat_out', 'bend_pitch', 'bend_out', 'credit']
SCALE = np.array([1.5, 1.5, 1, 1, 1, 1, 4, 4, 4, 4, 12, 8, 2, 8, 2, 10, 8, 2, 2, 8, 2.0, 0.4])   # cm 또는 도
X0 = np.array([1.5, .5] + [0] * 19 + [.5], float)
REST = {'m': np.array([0.1605, 0.0497, 0.0899]), 'f': np.array([0.1576, 0.0585, 0.0897])}   # 서 있을 때 칼 뼈 자리(E 축) — 막기·점프처럼 동작 자체가 이미 밖으로 뺀 만큼은 credit 비율로 덜 밈
def unit(v): return v / (np.linalg.norm(v) + 1e-12)
def frame(M):
    hp, sp, lu, ru = M[1][:3, 3], M[2][:3, 3], M[5][:3, 3], M[6][:3, 3]; x = unit(lu - ru); y = sp - hp; y = unit(y - x * (y @ x)); z = np.cross(x, y); return np.stack([x, y, z], 1), hp
BLADE = np.array([0.0, -0.661, -0.751])   # 허리에 찼을 때 칼끝 방향(E 축)
def worn(M, E): return (unit(M[0][:3, 1]) @ E) @ BLADE > 0.5   # 손에 쥔 칼은 방향이 크게 다름(손과의 거리로 보면 걷기·맞음에서 팔이 스칠 때 잘못 꺼짐)
def feat(M, E, o):
    th = (M[7][:3, 3] - M[5][:3, 3]) @ E; tr = (M[4][:3, 3] - o) @ E; ph = np.degrees(np.arctan2(th[2], -th[1])); be = np.degrees(np.arctan2(tr[2], tr[1]))
    return np.array([min(1.2, max(0, ph - 15) / 75), min(1.2, max(0, -ph - 5) / 35), min(1.5, max(0, be - 3) / 15)])
def rot(ax, deg):
    t = np.radians(deg); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K
SPL = np.cross(BLADE, [1, 0, 0]); SPL = SPL / np.linalg.norm(SPL)   # + = 칼끝이 바깥(왼쪽)으로
def coef(x, key, ft):
    w, b = key; fl, ex, be = ft; fat = w / 5 + b / 4; p = dict(zip(NAMES, x))
    out = p['out_w'] * w + p['out_b'] * b + fl * (p['flex_out'] + p['flex_fat_out'] * fat) + ex * (p['ext_out'] + p['ext_fat_out'] * fat) + be * p['bend_out']
    pitch = p['pitch_w'] * w + p['pitch_b'] * b + fl * (p['flex_pitch'] + p['flex_fat_pitch'] * fat) + ex * p['ext_pitch'] + be * p['bend_pitch']
    splay = p['splay_w'] * w + p['splay_b'] * b + fl * p['flex_splay'] + ex * p['ext_splay']
    return np.array([out, p['up_w'] * w + p['up_b'] * b, p['fwd_w'] * w + p['fwd_b'] * b]) / 100, pitch, splay
def apply(x, key, ft, pts, pv, rest):   # pts·pv = E 축 좌표(원점 엉덩이), 몸 배율 1
    T, pitch, splay = coef(x, key, ft); cr = min(1, max(0, x[-1])); T[0] -= cr * min(max(0.0, T[0]), max(0.0, pv[0] - rest[0])); Q = rot(np.array([1.0, 0, 0]), pitch) @ rot(SPL, splay); return (pts - pv) @ Q.T + pv + T
