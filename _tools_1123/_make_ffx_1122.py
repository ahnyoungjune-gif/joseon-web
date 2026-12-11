# 1122 더블클릭(file://)으로 열어도 다 되게: fetch·WebGL 그림으로 읽는 파일들의 '쌍둥이'를 script 묶음(ffx/bNN.js)으로 만든다.
# 웹(itch, https)에선 ffx.js 가 아무것도 안 함 → 원래 파일 그대로 씀. file:// 일 때만 fetch 와 <img>.src 를 묶음에서 꺼내 줌.
# 쓰는 법: python make_ffx_1122.py [체험판폴더]   (다시 돌리면 ffx/ 를 새로 만듦)
import os, re, io, sys, glob, json, base64, shutil
ROOT = sys.argv[1] if len(sys.argv) > 1 else r"C:\시간여행조선전데모\체험판"
CHUNK = 6 * 1024 * 1024          # 묶음 하나에 원본 6MB 까지
MIME = {".wasm": "application/octet-stream", ".glb": "model/gltf-binary", ".json": "application/json", ".mp3": "audio/mpeg",
        ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg"}
LABDIR = "전투실험실"            # 1124c 체험판 안 전투 폴더 이름(웹 본게임과 같음). 옛 이름 mallang
J = lambda *a: os.path.join(ROOT, *a)
rel = lambda p: os.path.relpath(p, ROOT).replace("\\", "/")
pick = []
def g(pat): pick.extend(sorted(glob.glob(J(pat), recursive=True)))
# 1) 3D 모형(.wasm 이름의 glb): 탈것·배·장수·갑옷
g(LABDIR + "/rides/*.wasm"); g(LABDIR + "/ships/*.wasm"); g(LABDIR + "/*.wasm"); g(LABDIR + "/armor/*.wasm")
# 2) json: 전투 번역·도시 3D 묶음·더빙 박자표
g(LABDIR + "/i18n/*.json"); g(LABDIR + "/citymap/*.json"); g("snd/vo/*.json"); g("snd/evdub/*.json"); g("snd/techdub/*.json")
# 3) 전투 소리 (WebAudio 로 풀어 쓰는 것)
g(LABDIR + "/snd/**/*.mp3"); g(LABDIR + "/vo/*.mp3"); g("snd/cmd/*.mp3")
mi = io.open(J(LABDIR, "index.html"), encoding="utf-8").read()
m = re.search(r"MB_SND_SH=new Set\((\[[^\]]*\])\)", mi)
for k in (json.loads(m.group(1)) if m else []):
    p = J("snd", k + ".mp3")
    if os.path.exists(p): pick.append(p)
# 4) WebGL 그림(TextureLoader 로 읽는 것) + 사용자가 그림판 처리(getImageData)하는 그림
g(LABDIR + "/hfx/*.webp"); g(LABDIR + "/fx/*.webp"); g("img/hfx_*.webp")
for extra in (sys.argv[2:] if len(sys.argv) > 2 else []): g(extra)
seen, files = set(), []
for p in pick:
    r = rel(p)
    if r in seen or not os.path.isfile(p): continue
    seen.add(r); files.append(p)
# 묶기: 같은 폴더끼리, 6MB 씩
out = J("ffx")
if os.path.isdir(out): shutil.rmtree(out)
os.makedirs(out)
IDX, cur, size, bn, tot = {}, {}, 0, 0, 0
def flush():
    global cur, size, bn
    if not cur: return
    io.open(os.path.join(out, "b%02d.js" % bn), "w", encoding="utf-8", newline="\n").write("__FFX.put(" + json.dumps(cur, separators=(",", ":")) + ");\n")
    bn += 1; cur = {}; size = 0
last_dir = None
for p in files:
    r = rel(p); d = os.path.dirname(r); n = os.path.getsize(p)
    if cur and (size + n > CHUNK or d != last_dir): flush()
    cur[r] = [MIME.get(os.path.splitext(p)[1].lower(), "application/octet-stream"), base64.b64encode(open(p, "rb").read()).decode("ascii")]
    IDX[r] = bn; size += n; tot += n; last_dir = d
flush()
tpl = io.open(os.path.join(os.path.dirname(__file__), "ffx_template.js"), encoding="utf-8").read()
io.open(J("ffx.js"), "w", encoding="utf-8", newline="\n").write(tpl.replace("/*IDX*/{}", json.dumps(IDX, ensure_ascii=False, separators=(",", ":"))))
print("files", len(files), "bundles", bn, "raw MB", round(tot / 1048576, 1), "out MB", round(sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) / 1048576, 1))
# 5) html 에 ffx.js 를 맨 먼저 넣기 (index_*.html, index.html, 전투실험실/index.html)
TAG = '<script src="%sffx.js?v=1122"></script>'
for h in glob.glob(J("index*.html")) + [J(LABDIR, "index.html")]:
    s = io.open(h, encoding="utf-8", newline="").read()
    pre = "../" if h.endswith(os.path.join(LABDIR, "index.html")) else ""
    if "ffx.js" in s: continue
    m = re.search(r"<head[^>]*>", s, re.I)
    if m:
        # <meta charset> 뒤에 (있으면)
        mc = re.search(r"<meta[^>]*charset[^>]*>", s[m.end():m.end() + 400], re.I)
        at = m.end() + (mc.end() if mc else 0)
    else:
        at = s.lower().find("<script")
    s = s[:at] + TAG % pre + s[at:]
    io.open(h, "w", encoding="utf-8", newline="").write(s)
    print("넣음", rel(h))
