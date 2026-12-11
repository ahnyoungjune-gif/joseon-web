# -*- coding: utf-8 -*-
"""1123: 세계 도시 1,157곳·명소 1,066장·업적/도시 카드 18개 언어를 웹 네 곳에 붙인다 (PC 파이썬). 여러 번 돌려도 같은 결과.
1) ach1123.js (틀 ../ach/ach1123.tmpl.js + ach_cards.tsv) · 유니티 ach_cards.txt
2) index*: world1123.js 를 memo1123.js 앞에, lm1123.js·ach1123.js 를 cards1123.js 뒤에
3) memo1123.js·cards1123.js: 명소 이름·설명을 I18N1123 에서, 그림은 그린 것(img/lmcard, 원래 84곳) 없으면 지도 조각(img/lmmap)
4) world.js·game_*.js: 작은 새 도시(sm)는 가까이 볼 때만 그림 · 지역 정복은 원래 도시만 셈
원본은 C:\\ai game\\web\\_bak_world1123\\<폴더>\\ 에 한 번만 둔다."""
import csv, json, os, re, shutil, sys
sys.stdout.reconfigure(encoding='utf-8')
H = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(H); WEB = os.path.dirname(T)
DIRS = [WEB, r'C:\game project\조선입지전', r'C:\시간여행조선전데모\체험판', os.path.join(WEB, '체험판_18개언어_1120')]
BAK = os.path.join(WEB, '_bak_world1123')
UNI = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\jmain\ach_cards.txt'
SM_ZOOM = 0.6   # 이 배율보다 멀리 보면 작은 새 도시는 안 그린다 (이름은 0.55 부터)
CAT_EN = {'사건': 'Events', '시대': 'Eras', '직업': 'Jobs', '인물': 'People', '출세': 'Rank', '전투': 'Battle', '바다': 'Sea', '기술': 'Tech', '재물': 'Wealth', '탐험': 'Explore', '엔딩': 'Endings'}
def rd(p): return open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
def bak(d, f):
    o = os.path.join(BAK, os.path.basename(d) or 'web'); os.makedirs(o, exist_ok=True)
    if not os.path.exists(os.path.join(o, f)): shutil.copyfile(os.path.join(d, f), os.path.join(o, f))
rows = [r for r in csv.reader(open(os.path.join(T, 'ach', 'ach_cards.tsv'), encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE, escapechar='\\') if r and not r[0].startswith('#')]
data = [r[:8] for r in rows]
ACH = rd(os.path.join(T, 'ach', 'ach1123.tmpl.js')).replace('__DATA__', json.dumps(data, ensure_ascii=False)).replace('__CATEN__', json.dumps(CAT_EN, ensure_ascii=False))
with open(UNI, 'w', encoding='utf-8') as f:
    f.write('# 업적 카드 (integrate_1123.py) id|분류|등급|ko|en|조건ko|조건en|trig\n')
    for r in data: f.write('|'.join(x.replace('|', '/') for x in r) + '\n')
    f.write('#CATEN|' + json.dumps(CAT_EN, ensure_ascii=False) + '\n')
LMNAME_OLD = "const lmName = x => { const v = x[1].split('|');"
LMNAME_NEW = "const lmName = x => { const t18 = window.I18N1123 && window.I18N1123.lm && window.I18N1123.lm[x[0]]; if (t18 && t18[0]) return t18[0]; const v = x[1].split('|');"
CNAME_OLD = "const name = x => { const v = x[1].split('|');"
CNAME_NEW = "const name = x => { const t18 = window.I18N1123 && window.I18N1123.lm && window.I18N1123.lm[x[0]]; if (t18 && t18[0]) return t18[0]; const v = x[1].split('|');"
CDESC_OLD = "const d = DESC[x[0]] || ['', ''];"
CDESC_NEW = "const t18 = window.I18N1123 && window.I18N1123.lm && window.I18N1123.lm[x[0]]; const d = t18 ? [t18[1] || (DESC[x[0]] || [''])[0], t18[1] || (DESC[x[0]] || ['', ''])[1]] : (DESC[x[0]] || ['', '']);"
CIMG_RE = re.compile(r"\$\{has \? `background-image:url\(img/lmcard/sheet_.*?` : ''\}", re.S)
CIMG_NEW = "${has ? lmArt1123(x[0], i) : ''}"
LMART = """
// 1123: 그린 그림(img/lmcard, 원래 84곳 · 12장씩 4×3)이 있으면 그것, 없으면 위에서 내려다본 지도 조각(img/lmmap, LM1123_ORDER 순 · 24장씩 6×4)
let lmPainted1123 = null; { const im = new Image(); im.onload = () => lmPainted1123 = true; im.onerror = () => lmPainted1123 = false; im.src = 'img/lmcard/sheet_0.jpg'; }
const LM84_N = 84;
function lmArt1123(id, i) {
  const pos = (per, cols, rows, k) => `background-size:${cols * 100}% ${rows * 100}%;background-position:${(k % per) % cols * 100 / (cols - 1)}% ${Math.floor((k % per) / cols) * 100 / (rows - 1)}%`;
  if (lmPainted1123 && i < LM84_N) return `background-image:url(img/lmcard/sheet_${Math.floor(i / 12)}.jpg);` + pos(12, 4, 3, i);
  const k = (window.LM1123_ORDER || []).indexOf(id); if (k < 0) return '';
  return `background-image:url(img/lmmap/sheet_${Math.floor(k / 24)}.jpg);` + pos(24, 6, 4, k);
}
"""
DRAW_OLD = "for(const c of WCITIES){if(!wExists(c))continue;const x=wx2(c.lon),y=wy2(c.lat);"
DRAW_NEW = "for(const c of WCITIES){if(!wExists(c))continue;if(c.sm&&WCAM.z<%s&&wOwner(c)!=='player')continue;/*1123 작은 새 도시는 가까이 볼 때만*/const x=wx2(c.lon),y=wy2(c.lat);" % SM_ZOOM
REG_OLD = "WCITIES.filter(x=>x.rg===rg&&wExists(x)).every("
REG_NEW = "WCITIES.filter(x=>x.rg===rg&&wExists(x)&&!x.sm).every("
rep = {}
for d in DIRS:
    wr(os.path.join(d, 'ach1123.js'), ACH)
    c = rep.setdefault(d, {'index': 0, 'world': 0, 'region': 0, 'memo': 0, 'cards': 0})
    for f in sorted(os.listdir(d)):
        p = os.path.join(d, f)
        if re.fullmatch(r'index(_[A-Za-z-]+)?\.html', f) or f == '조선입지전_실행.html':
            h = rd(p); h0 = h
            if 'cards1123.js' not in h: continue
            if 'world1123.js' not in h: h = re.sub(r'(<script src="memo1123\.js[^"]*"></script>)', r'<script src="world1123.js?v=1123b"></script>\n\1', h, count=1)
            # (lm1123.js 는 slim_web.py 가 world1123.js 안으로 합침 — 여기서 다시 넣지 않는다)
            if 'ach1123.js' not in h: h = re.sub(r'(<script src="cards1123\.js[^"]*"></script>)', r'\1\n<script src="ach1123.js?v=1123c"></script>', h, count=1)
            h = re.sub(r'ach1123\.js\?v=1123b?"', 'ach1123.js?v=1123c"', h)
            if h != h0: bak(d, f); wr(p, h); c['index'] += 1
        elif f == 'world.js' or re.fullmatch(r'game(_[A-Za-z-]+)?\.js', f):
            s = rd(p); s0 = s
            if DRAW_OLD in s and 'c.sm&&WCAM.z' not in s: s = s.replace(DRAW_OLD, DRAW_NEW); c['world'] += 1
            if REG_OLD in s: s = s.replace(REG_OLD, REG_NEW); c['region'] += 1
            if s != s0: bak(d, f); wr(p, s)
        elif f == 'memo1123.js':
            s = rd(p)
            if LMNAME_OLD in s and 't18' not in s.split(LMNAME_OLD)[0][-10:]: bak(d, f); s = s.replace(LMNAME_OLD, LMNAME_NEW); wr(p, s); c['memo'] += 1
        elif f == 'cards1123.js':
            s = rd(p); s0 = s
            if 'lmArt1123' not in s:
                s = s.replace(CNAME_OLD, CNAME_NEW).replace(CDESC_OLD, CDESC_NEW)
                s, n = CIMG_RE.subn(CIMG_NEW, s)
                s = s.replace("window.m23CardView = view;", LMART + "window.m23CardView = view;")
                if n: bak(d, f); wr(p, s); c['cards'] += 1
                else: print('!! cards1123 image pattern not found in', d)
print(json.dumps(rep, ensure_ascii=False, indent=1))
