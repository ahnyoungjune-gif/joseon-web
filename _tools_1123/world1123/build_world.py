# -*- coding: utf-8 -*-
"""1123 사용자: 세계 도시 1,000곳+ · 도시 카드(정복하면) · 명소 카드 ~1,000장 · 카드 18개 언어
입력(같은 폴더): sel_cities.json·lab_cities.json·sel_lm.json·lab_lm.json·lm84_q.json·lab_lm84.json, ../ach/ach_i18n.json·../ach/tr/ui.json, ../harvest/*
출력(웹 네 곳): world1123.js · lm1123.js · i18n1123/<언어>.js · img/citycard/sheet_n.jpg · img/lmmap/sheet_n.jpg
       + 유니티 Resources/jmain/world1123.txt · lm1123.txt · i18n1123_<언어>.txt · citycard/ · lmmap/
python build_world.py [--no-img]"""
import json, math, os, re, sys
from PIL import Image, ImageDraw
sys.stdout.reconfigure(encoding='utf-8')
H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H); WEB = os.path.dirname(T)
DIRS = [WEB, r'C:\game project\조선입지전', r'C:\시간여행조선전데모\체험판', os.path.join(WEB, '체험판_18개언어_1120')]
UNI = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\jmain'
LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']
NO_IMG = '--no-img' in sys.argv
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
ld = lambda p: json.load(open(os.path.join(H, p), encoding='utf-8'))
# ---------- 이름 고르기: 그 언어 → 영어 → 아무 것이나 ----------
def name_of(lab, lang):
    n = lab['n'] if lab else {}
    return n.get(lang) or n.get('en') or next((v for v in n.values() if v), None)
def desc_of(lab, lang):
    d = lab['d'] if lab else {}
    return d.get(lang) or d.get('en') or ''
# ---------- 도시 ----------
sel = ld('sel_cities.json'); labC = ld('lab_cities.json')
W = json.load(open(os.path.join(T, 'harvest', 'wcities_full.json'), encoding='utf-8'))['W']
CD = json.load(open(os.path.join(T, 'harvest', 'citydef_full.json'), encoding='utf-8'))
WID = {w['id']: w for w in W}
def g_src(c):   # 물산은 같은 지역에서 가장 가까운 원래 도시
    L = [w for w in W if w['rg'] == c['rg']] or W
    return min(L, key=lambda w: math.hypot(w['lat'] - c['lat'], (w['lon'] - c['lon']) * math.cos(math.radians(c['lat']))))['id']
ADD = []
for c in sel:
    if not name_of(labC.get(c['q']), 'en'): continue
    ADD.append(['w' + c['q'], c['lat'], c['lon'], c['pop'], c['port'], c['rg'], c['f'], c['from'], g_src(c)])
print('new cities', len(ADD))
# ---------- 명소 ----------
js = open(os.path.join(WEB, 'memo1123.js'), encoding='utf-8').read(); m = js[js.index('const LM = ['):]; m = m[:m.index('];')]
LM84 = re.findall(r"\['([a-z0-9]+)','([^']*)',(-?[\d.]+),(-?[\d.]+),(-?\d+)\]", m)
q84 = {x['id']: x['q'] for x in ld('lm84_q.json')}; lab84 = ld('lab_lm84.json') if os.path.exists(os.path.join(H, 'lab_lm84.json')) else {}
cd = open(os.path.join(WEB, 'cards1123.js'), encoding='utf-8').read(); DESC84 = json.loads(re.search(r'const DESC = (\{.*?\});', cd, re.S).group(1))
selL = ld('sel_lm.json'); labL = ld('lab_lm.json')
LMADD = []
for c in selL:
    lab = labL.get(c['q'])
    if not name_of(lab, 'en'): continue
    LMADD.append(['h' + c['q'], c['lat'], c['lon'], c['y'] if c['y'] and -3000 < c['y'] <= 1910 else 0])
print('new landmarks', len(LMADD), 'existing', len(LM84))
# ---------- 18개 언어 묶음 ----------
ACH = json.load(open(os.path.join(T, 'ach', 'ach_i18n.json'), encoding='utf-8'))
UI = json.load(open(os.path.join(T, 'ach', 'tr', 'ui.json'), encoding='utf-8'))
LI4 = {'ko': 0, 'en': 1, 'ja': 2, 'zh-CN': 3, 'zh-TW': 3}
def bundle(lang):
    wc = {a[0]: name_of(labC.get(a[0][1:]), lang) for a in ADD}
    lm = {}
    for id_, names, *_ in LM84:
        v = names.split('|'); lab = lab84.get(q84.get(id_) or '')
        nm = v[LI4[lang]] if lang in LI4 and LI4[lang] < len(v) else (name_of(lab, lang) if lab else v[1])
        dd = DESC84.get(id_, ['', ''])
        ds = dd[0] if lang == 'ko' else dd[1] if lang == 'en' else (desc_of(lab, lang) if lab and lab['d'].get(lang) else dd[1])
        lm[id_] = [nm, ds]
    for a in LMADD:
        lab = labL.get(a[0][1:]); lm[a[0]] = [name_of(lab, lang), desc_of(lab, lang)]
    ach = {k: v[lang] for k, v in ACH.items()}
    return {'wc': wc, 'lm': lm, 'ach': ach, 'ui': UI['ui'][lang], 'cat': UI['cat'][lang], 'catKo': UI['cat']['ko'], 'grade': UI['grade'][lang]}
B = {l: bundle(l) for l in LANGS}
# ---------- 카드 그림: 세계지도에서 위에서 내려다본 조각 ----------
IM = Image.open(os.path.join(WEB, 'img', 'cc_world.webp')).convert('RGB'); IW, IH = IM.size
LAT1, LAT0 = 80, -58.5640646055102; PPD = IW / 360
def crop(lat, lon, span_lon, cw, ch, dot=True, others=()):
    w = span_lon * PPD; h = w * ch / cw; cx = (lon + 180) / 360 * IW; cy = (LAT1 - lat) / (LAT1 - LAT0) * IH
    box = (int(cx - w / 2), int(cy - h / 2), int(cx + w / 2), int(cy + h / 2))
    im = IM.crop(box).resize((cw, ch), Image.LANCZOS); d = ImageDraw.Draw(im); k = cw / w
    for (la, lo) in others:   # 둘레 도시 작은 점
        x = ((lo + 180) / 360 * IW - box[0]) * k; y = ((LAT1 - la) / (LAT1 - LAT0) * IH - box[1]) * k
        if 0 <= x < cw and 0 <= y < ch: d.ellipse((x - 2.5, y - 2.5, x + 2.5, y + 2.5), fill=(40, 30, 20))
    if dot:
        r = max(5, cw // 40); x, y = cw / 2, ch / 2
        d.ellipse((x - r * 2.2, y - r * 2.2, x + r * 2.2, y + r * 2.2), outline=(255, 236, 160), width=3)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(196, 52, 36), outline=(255, 246, 220), width=2)
    return im
def sheets(items, outsub, cols, rows, cw, ch, span):
    per = cols * rows; n = 0
    allpts = [(w['lat'], w['lon']) for w in W] + [(a[1], a[2]) for a in ADD] + [(c[2], c[3]) for c in CD]
    outs = [os.path.join(d, 'img', outsub) for d in DIRS] + [os.path.join(UNI, outsub)]
    for o in outs: os.makedirs(o, exist_ok=True)
    for s in range(0, len(items), per):
        sh = Image.new('RGB', (cw * cols, ch * rows), (46, 31, 18))
        for i, (lat, lon) in enumerate(items[s:s + per]):
            near = [p for p in allpts if abs(p[0] - lat) < span and abs(p[1] - lon) < span and (p[0], p[1]) != (lat, lon)]
            sh.paste(crop(lat, lon, span, cw, ch, True, near), ((i % cols) * cw, (i // cols) * ch))
        for o in outs: sh.save(os.path.join(o, f'sheet_{n}.jpg'), quality=80)
        n += 1
    print(outsub, 'sheets', n)
CITY_ORDER = [w['id'] for w in W] + [a[0] for a in ADD] + [c[0] for c in CD]   # 카드 그림 순서 (원래 세계 → 새 세계 → 동아시아)
LM_ORDER = [x[0] for x in LM84] + [a[0] for a in LMADD]
if not NO_IMG:
    pts = {w['id']: (w['lat'], w['lon']) for w in W}; pts.update({a[0]: (a[1], a[2]) for a in ADD}); pts.update({c[0]: (c[2], c[3]) for c in CD})
    sheets([pts[i] for i in CITY_ORDER], 'citycard', 6, 4, 320, 180, 9.0)
    lp = {x[0]: (float(x[2]), float(x[3])) for x in LM84}; lp.update({a[0]: (a[1], a[2]) for a in LMADD})
    sheets([lp[i] for i in LM_ORDER], 'lmmap', 6, 4, 320, 180, 7.0)
# ---------- 웹 파일 ----------
W_JS = """/* 1123 사용자: 세계 도시 1,000곳 이상 (그 시대에 맞게: 세운 해 f 전엔 안 보임, 주인 연표·물산은 가까운 원래 도시를 따름)
   자료: 위키데이터(CC0). build_world.py 가 만든다 — 직접 고치지 말 것. 이름은 i18n1123/<언어>.js 가 채운다. */
(function () {
'use strict';
const ADD = %s;   // [id, 위도, 경도, 인구, 항구, 지역, 세운 해, 주인 연표를 따를 도시, 물산을 따를 도시]
const lang = (() => { for (const s of document.scripts) { const m = (s.src || '').match(/game_([A-Za-z-]+)\\.js/); if (m) return m[1]; } return 'ko'; })();
window.LANG1123 = lang;
let n = 0;
// 주인 연표·물산을 따를 도시가 아직 없으면(memo1123.js 가 나중에 넣는 고증 고을 48곳) 페이지를 다 읽은 뒤 다시 넣는다
function addAll() {
  try {
    const N = (window.I18N1123 && window.I18N1123.wc) || {};
    for (const a of ADD) {
      if (WC[a[0]]) continue;
      const o = WC[a[7]], g = WC[a[8]] || o; if (!o) continue;
      const c = { id: a[0], n: N[a[0]] || a[0], lat: a[1], lon: a[2], pop: a[3], port: a[4], rg: a[5], o: o.o, g: (g || o).g, dm: (g || o).dm, sm: 1 };
      if (a[6]) c.f = a[6];
      WCITIES.push(c); WC[c.id] = c; n++;
    }
  } catch (e) { console.error('[world1123]', e); }
  window.W1123_N = n;
}
addAll();
document.addEventListener('DOMContentLoaded', addAll);
window.addEventListener('load', addAll);
document.write('<script src="i18n1123/' + lang + '.js?v=1123b"><\\/script>');
})();
"""
I_JS = """/* 1123 카드·새 도시 이름 (%s) — build_world.py */
window.I18N1123 = %s;
(function () { try { const N = window.I18N1123.wc; for (const id in N) { const c = WC[id]; if (c && N[id]) c.n = N[id]; } } catch (e) { console.error('[i18n1123]', e); } })();
"""
L_JS = """/* 1123 사용자: 명소 카드를 지구 전체로 (~1,000장) — 세계유산(위키데이터 CC0). build_world.py. 이름·설명은 I18N1123.lm */
(function () {
'use strict';
const ADD = %s;   // [id, 위도, 경도, 세운 해]
const LM = window.M23_LM; if (!LM) return;
const have = new Set(LM.map(x => x[0]));
for (const a of ADD) if (!have.has(a[0])) LM.push([a[0], a[0], a[1], a[2], a[3]]);
window.LM1123_ORDER = %s;   // 그림 묶음(img/lmmap) 순서
})();
"""
for d in DIRS:
    open(os.path.join(d, 'world1123.js'), 'w', encoding='utf-8').write(W_JS % J(ADD))
    open(os.path.join(d, 'lm1123.js'), 'w', encoding='utf-8').write(L_JS % (J(LMADD), J(LM_ORDER)))
    os.makedirs(os.path.join(d, 'i18n1123'), exist_ok=True)
    for l in LANGS:
        b = dict(B[l]); b['cityOrder'] = CITY_ORDER
        open(os.path.join(d, 'i18n1123', l + '.js'), 'w', encoding='utf-8').write(I_JS % (l, J(b)))
# ---------- 유니티 ----------
os.makedirs(UNI, exist_ok=True)
with open(os.path.join(UNI, 'world1123.txt'), 'w', encoding='utf-8') as f:
    f.write('# id|위도|경도|인구|항구|지역|세운해|주인연표도시|물산도시\n')
    for a in ADD: f.write('|'.join(str(x) for x in a) + '\n')
with open(os.path.join(UNI, 'lm1123.txt'), 'w', encoding='utf-8') as f:
    f.write('# id|위도|경도|세운해\n')
    for a in LMADD: f.write('|'.join(str(x) for x in a) + '\n')
for l in LANGS:
    with open(os.path.join(UNI, f'i18n1123_{l}.txt'), 'w', encoding='utf-8') as f:
        b = B[l]
        f.write('#ui|' + '|'.join(b['ui']) + '\n#cat|' + '|'.join(b['cat']) + '\n#catKo|' + '|'.join(b['catKo']) + '\n#grade|' + '|'.join(b['grade']) + '\n')
        for k, v in b['wc'].items(): f.write(f'W|{k}|{(v or k).replace("|", "/")}\n')
        for k, v in b['lm'].items(): f.write(f'L|{k}|{(v[0] or k).replace("|", "/")}|{(v[1] or "").replace("|", "/")}\n')
        for k, v in b['ach'].items(): f.write(f'A|{k}|{v[0].replace("|", "/")}|{v[1].replace("|", "/")}\n')
with open(os.path.join(UNI, 'card1123_order.txt'), 'w', encoding='utf-8') as f:
    f.write('#city|' + '|'.join(CITY_ORDER) + '\n#lm|' + '|'.join(LM_ORDER) + '\n')
print('done: cities', len(W) + len(ADD) + len(CD), 'landmarks', len(LM_ORDER))

