# Gemini 그림 받아 두기 (v3, 크롬): 페이지가 그림에 이름을 붙여 내려받는다 (lm_cdg.png, ach_xxx.png, wl_xxx.png).
# 다운로드 폴더에서 그 이름 그대로 harvest\<종류>\<id>.png 로 옮긴다.
# 예전 방식(Gemini_Generated_Image_*.png, 내장 브라우저)은 harvest\raw 에 번호로 쌓는다 (나중에 눈으로 짝짓기).
import os, time, shutil, glob, re
DL = r"C:\Users\Administrator\Downloads"
OUT = r"C:\ai game\web\_tools_1123\gem\harvest"
RAW = os.path.join(OUT, "raw")
POLL_S = 2
STABLE_S = 3
NAMED = re.compile(r"(lm|ach|wl)_([\w\-]+?)(?: \(\d+\))?\.png$")

def nxt():
    have = [int(os.path.basename(f)[:5]) for f in glob.glob(os.path.join(RAW, "?????*.png"))]
    return max(have + [0]) + 1

while True:
    now = time.time()
    for f in sorted(glob.glob(os.path.join(DL, "*.png")), key=os.path.getmtime):
        b = os.path.basename(f)
        try: s = os.stat(f)
        except OSError: continue
        if now - s.st_mtime < STABLE_S: continue
        m = NAMED.match(b)
        if m:
            d = os.path.join(OUT, m.group(1)); os.makedirs(d, exist_ok=True)
            dst = os.path.join(d, m.group(2) + ".png")
            if os.path.exists(dst): shutil.move(dst, os.path.join(d, "_old_%s_%d.png" % (m.group(2), int(now))))
        elif b.startswith("Gemini_Generated_Image_"):
            dst = os.path.join(RAW, "%05d.png" % nxt())
        else:
            continue
        shutil.move(f, dst)
        print(time.strftime("%H:%M:%S"), b, "->", os.path.relpath(dst, OUT), s.st_size, flush=True)
    time.sleep(POLL_S)
