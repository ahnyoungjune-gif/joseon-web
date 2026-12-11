# -*- coding: utf-8 -*-
"""1123: 체험판 파일 수(itch 1,000개) 때문에 웹 쪽을 줄인다. 여러 번 돌려도 같은 결과.
- 지도 조각 그림(img/citycard·img/lmmap) 대신 세계지도(img/cc_world.webp)를 CSS 로 잘라 보여 준다 → 파일 0
- i18n1123/<언어>.js 18개 → i18n1123.js 하나(world1123.js 앞), lm1123.js → world1123.js 안으로
- 그린 그림 묶음은 96장씩 12×8 (img/achcard·img/lmcard)
옛 파일은 지우지 않고 C:\\ai game\\web\\_bak_world1123\\gen_unused\\<폴더>\\ 로 옮긴다."""
import json, os, re, shutil, sys
sys.stdout.reconfigure(encoding='utf-8')
H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H); WEB = os.path.dirname(T)
DIRS = [WEB, r'C:\game project\조선입지전', r'C:\시간여행조선전데모\체험판', os.path.join(WEB, '체험판_18개언어_1120')]
OUT = os.path.join(WEB, '_bak_world1123', 'gen_unused')
LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']
def rd(p): return open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
def move_out(d, rel):
    src = os.path.join(d, rel)
    if not os.path.exists(src): return
    dst = os.path.join(OUT, os.path.basename(d) or 'web', rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.exists(dst): shutil.rmtree(dst) if os.path.isdir(dst) else os.remove(dst)
    shutil.move(src, dst)
# 1) i18n 하나로 (웹 첫 폴더에서 만든 것을 읽어 합침)
ALL = {}
for l in LANGS:
    p = os.path.join(WEB, 'i18n1123', l + '.js')
    if not os.path.exists(p): p = os.path.join(OUT, 'web', 'i18n1123', l + '.js')
    s = rd(p); m = re.search(r'window\.I18N1123 = (\{.*\});\n', s, re.S); ALL[l] = json.loads(m.group(1))
order = ALL['ko'].pop('cityOrder', None)
for l in LANGS: ALL[l].pop('cityOrder', None)
I_JS = """/* 1123 카드·새 도시·명소 이름 18개 언어 (한 파일 — 체험판 파일 수 때문) — build_world.py → slim_web.py */
(function () {
const ALL = %s;
const lang = (() => { for (const s of document.scripts) { const m = (s.src || '').match(/game_([A-Za-z-]+)\\.js/); if (m) return m[1]; } return 'ko'; })();
window.LANG1123 = lang; window.I18N1123 = ALL[lang] || ALL.en;
})();
""" % json.dumps(ALL, ensure_ascii=False, separators=(',', ':'))
# 2) world1123.js 에 명소 넣기 합치고 document.write 빼기
wsrc = rd(os.path.join(WEB, 'world1123.js')); lsrc = rd(os.path.join(WEB, 'lm1123.js')) if os.path.exists(os.path.join(WEB, 'lm1123.js')) else None
if 'LM_ADD' not in wsrc:
    assert lsrc, 'lm1123.js 없음'
    lm_add = re.search(r'const ADD = (\[.*?\]);', lsrc, re.S).group(1)
    wsrc = '\n'.join(l for l in wsrc.split('\n') if not l.startswith('document.write('))
    wsrc = wsrc.replace("const lang = (() => {", "const LM_ADD = " + lm_add + ";   // 명소 [id, 위도, 경도, 세운 해] — memo1123.js 의 M23_LM 이 생긴 뒤 넣는다\nconst lang0 = (() => {", 1)
    wsrc = wsrc.replace("window.LANG1123 = lang;", "const lang = window.LANG1123 || lang0;", 1)
    wsrc = wsrc.replace("addAll();\n", "addAll();\nfunction addLm() { const L = window.M23_LM; if (!L || L._1123) return; L._1123 = 1; const have = new Set(L.map(x => x[0])); for (const a of LM_ADD) if (!have.has(a[0])) L.push([a[0], a[0], a[1], a[2], a[3]]); }\ndocument.addEventListener('DOMContentLoaded', addLm);\n", 1)
assert 'document.write' not in wsrc
for d in DIRS:
    wr(os.path.join(d, 'world1123.js'), wsrc); wr(os.path.join(d, 'i18n1123.js'), I_JS)
    for rel in ('i18n1123', 'lm1123.js', os.path.join('img', 'citycard'), os.path.join('img', 'lmmap')): move_out(d, rel)
    n = 0
    for f in os.listdir(d):
        if re.fullmatch(r'index(_[A-Za-z-]+)?\.html', f) or f == '조선입지전_실행.html':
            p = os.path.join(d, f); h = rd(p); h0 = h
            h = re.sub(r'\n?<script src="lm1123\.js[^"]*"></script>', '', h)
            if 'i18n1123.js' not in h: h = h.replace('<script src="world1123.js', '<script src="i18n1123.js?v=1123c"></script>\n<script src="world1123.js', 1)
            h = h.replace('world1123.js?v=1123b', 'world1123.js?v=1123c').replace('ach1123.js?v=1123b', 'ach1123.js?v=1123c')
            if h != h0: wr(p, h); n += 1
    print(d, 'index', n)
print('i18n KB', len(I_JS.encode()) // 1024, 'world KB', len(wsrc.encode()) // 1024)
# 3) cards1123.js 명소 그림: 그린 것(img/lmcard, 96장씩 12×8) → 없으면 세계지도를 CSS 로 잘라서(ach1123.js 의 MapBg1123)
NEW_LMART = """// 1123: 그린 그림(img/lmcard, 원래 84곳 · 96장씩 12×8)이 있으면 그것, 없으면 세계지도를 잘라서(ach1123.js MapBg1123 — 체험판 파일 수 때문에 그림 파일 없음)
let lmPainted1123 = null; { const im = new Image(); im.onload = () => lmPainted1123 = true; im.onerror = () => lmPainted1123 = false; im.src = 'img/lmcard/sheet_0.jpg'; }
const LM84_N = 84, LMP_PER = 96, LMP_COLS = 12, LMP_ROWS = 8, LM_SPAN = 7;
function lmArt1123(id, i) {
  if (lmPainted1123 && i < LM84_N) return `background-image:url(img/lmcard/sheet_${Math.floor(i / LMP_PER)}.jpg);background-size:${LMP_COLS * 100}% ${LMP_ROWS * 100}%;background-position:${(i % LMP_PER) % LMP_COLS * 100 / (LMP_COLS - 1)}% ${Math.floor((i % LMP_PER) / LMP_COLS) * 100 / (LMP_ROWS - 1)}%`;
  const x = (window.M23_LM || []).find(v => v[0] === id); if (!x || typeof window.MapBg1123 !== 'function') return '';
  return window.MapBg1123(+x[2], +x[3], LM_SPAN);
}
"""
for d in DIRS:
    p = os.path.join(d, 'cards1123.js'); s = rd(p)
    if 'LMP_PER' in s: continue
    a = s.index('// 1123: 그린 그림(img/lmcard'); b = s.index('window.m23CardView = view;')
    s = s[:a] + NEW_LMART + s[b:]; wr(p, s); print('cards1123', d)
