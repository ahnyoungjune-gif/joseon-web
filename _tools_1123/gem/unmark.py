# Gemini 그림 오른쪽 아래의 ✦ 표시 지우기 (1024 폭 기준).
# ✦ 는 두 자리 중 하나에 있다: 크롬 화면 그림(가운데 935,483) · 원본 다운로드를 줄인 것(가운데 982,531), 크기 약 36px.
# 두 자리에서 '✦ 모양 안이 둘레보다 밝은 정도'를 재서 더 밝은 쪽을 ✦ 로 보고 주변 색으로 메운다(cv2 inpaint).
import numpy as np, cv2
from PIL import Image
SPOTS = [(935, 483), (982, 531)]   # 1024×572 기준 가운데
R = 19                              # ✦ 반지름(px, 1024 폭 기준)
MIN_GAIN = -99                        # 이만큼도 안 밝으면 표시 없음으로 본다

def star_mask(h, w, cx, cy, r):
    t = np.linspace(0, 2 * np.pi, 120)
    pts = np.stack([cx + r * np.cos(t) ** 3, cy + r * np.sin(t) ** 3], 1).astype(np.int32)   # 아스트로이드 = ✦
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [pts], 255); return m

def unmark(im, debug=False):
    a = np.array(im.convert('RGB')); h, w = a.shape[:2]; k = w / 1024.0
    g = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY).astype(np.float32)
    best = None
    for cx, cy in SPOTS:
        cx, cy, r = cx * k, cy * k, R * k
        inner = star_mask(h, w, cx, cy, r * 0.8)
        ring = cv2.dilate(star_mask(h, w, cx, cy, r), np.ones((9, 9), np.uint8), iterations=2) & ~cv2.dilate(star_mask(h, w, cx, cy, r), np.ones((3, 3), np.uint8))
        if inner.sum() == 0 or ring.sum() == 0: continue
        gain = g[inner > 0].mean() - g[ring > 0].mean()
        if best is None or gain > best[0]: best = (gain, cx, cy, r)
    if best is None or best[0] < MIN_GAIN: return (im, None) if debug else im
    _, cx, cy, r = best
    m = cv2.dilate(star_mask(h, w, cx, cy, r * 1.1), np.ones((5, 5), np.uint8), iterations=2)
    out = Image.fromarray(cv2.inpaint(a, m, 9, cv2.INPAINT_TELEA))
    return (out, (round(cx), round(cy), round(best[0], 1))) if debug else out

if __name__ == '__main__':
    import sys, glob, os
    d = sys.argv[1]; miss = []; got = 0
    for f in sorted(glob.glob(os.path.join(d, '*.png'))):
        if os.path.basename(f).startswith('_'): continue
        _, box = unmark(Image.open(f), True)
        if box is None: miss.append(os.path.basename(f))
        else: got += 1
    print('found', got, 'not found:', len(miss), miss[:30])
