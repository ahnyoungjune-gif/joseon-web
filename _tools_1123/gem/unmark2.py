# 11/24 23:35 unmark2: Gemini ✦ 표 자리를 cv2 inpaint(뿌연 별 자국이 남아 영상에서 손·컵으로 자람) 대신
# 왼쪽 옆 무늬를 그대로 옮겨 붙여(가장자리 흐리게) 메운다. 찾기는 unmark 의 자리 판정을 그대로 씀.
import numpy as np, cv2
from PIL import Image
from unmark import SPOTS, R, star_mask, unmark as _unmark_old
SHIFT_R = 3.2      # 몇 r 만큼 왼쪽에서 가져올지
FEATHER = 15       # 가장자리 흐림(px, 1024 기준)
PAD = 1.6          # 메울 범위(r 배)

def find_spot(a):
    h, w = a.shape[:2]; k = w / 1024.0
    g = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY).astype(np.float32); best = None
    for cx, cy in SPOTS:
        cx, cy, r = cx * k, cy * k, R * k
        inner = star_mask(h, w, cx, cy, r * 0.8)
        big = star_mask(h, w, cx, cy, r)
        ring = cv2.dilate(big, np.ones((9, 9), np.uint8), iterations=2) & ~cv2.dilate(big, np.ones((3, 3), np.uint8))
        if inner.sum() == 0 or ring.sum() == 0: continue
        gain = g[inner > 0].mean() - g[ring > 0].mean()
        if best is None or gain > best[0]: best = (gain, cx, cy, r)
    return best

def unmark2(im):
    a = np.array(im.convert('RGB')); h, w = a.shape[:2]; k = w / 1024.0
    b = find_spot(a)
    if b is None: return im
    _, cx, cy, r = b
    dx = int(round(SHIFT_R * r))
    if cx - dx - PAD * r < 0: return _unmark_old(im)
    src = np.roll(a, dx, axis=1)                    # 왼쪽 무늬를 오른쪽으로 밀어 겹침
    m = np.zeros((h, w), np.float32)
    cv2.circle(m, (int(cx), int(cy)), int(PAD * r), 1.0, -1)
    f = int(FEATHER * k) | 1
    m = cv2.GaussianBlur(m, (f * 2 + 1, f * 2 + 1), 0)[..., None]
    out = (a * (1 - m) + src * m).astype(np.uint8)
    return Image.fromarray(out)

if __name__ == '__main__':
    import sys
    unmark2(Image.open(sys.argv[1])).save(sys.argv[2]); print('ok')
