# -*- coding: utf-8 -*-
"""1123: 시작 영상을 게임에 연결 — VM(device_bash)에서 python3 로 돌린다.
1) intro1123.js 만들기(시간표·17개 언어 자막·제목)  2) 영상 복사(video/film/cinematic.mp4)  3) game*.js intro() 고치기  4) index*.html 에 스크립트 붙이기
5) 유니티 Resources/film/cinematic.mp4 · cine_subs.txt"""
import json, os, re, shutil, sys
C = 'D:/'
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.join(C, 'game project/조선입지전/_port/cozy/film')
OUT = os.path.join(FILM, 'out')
DIRS = [os.path.join(C, d) for d in ('ai game/web', '시간여행조선전데모/체험판') if os.path.isdir(os.path.join(C, d))]
UNI = os.path.join(C, 'ai game/unity/JoseonArenaUnity/Assets/MallangPort/Resources/film')
SKIP = {'ko': '건너뛰기', 'en': 'Skip', 'ja': 'スキップ', 'zh-CN': '跳过', 'zh-TW': '跳過', 'es': 'Saltar', 'pt': 'Pular', 'de': 'Überspringen', 'fr': 'Passer',
        'ru': 'Пропустить', 'vi': 'Bỏ qua', 'id': 'Lewati', 'tr': 'Geç', 'pl': 'Pomiń', 'it': 'Salta', 'uk': 'Пропустити', 'th': 'ข้าม', 'ar': 'تخطٍّ'}

times = json.load(open(os.path.join(OUT, 'cinematic_subs.json'), encoding='utf-8'))
times_en = json.load(open(os.path.join(OUT, 'cinematic_subs_en.json'), encoding='utf-8'))   # 1127 영어 음성판
keys = []
ko = {}
for l in open(os.path.join(FILM, 'wood1122/narration_ko.txt'), encoding='utf-8'):
    if l.startswith('n') and '|' in l:
        k, _, t = l.rstrip('\n').split('|', 2); ko[k] = t; keys.append(k)
tr = json.load(open(os.path.join(HERE, 'narr_i18n.json'), encoding='utf-8'))
text = {'ko': ko}
for lg, arr in tr.items():
    assert len(arr) == len(keys), lg
    text[lg] = dict(zip(keys, arr))
# 끝 제목: 각 언어 index 의 첫 화면 제목(.title-hanja), 한국어는 한글 제목
title = {'ko': '시간여행조선전'}
web = DIRS[0]
for lg in tr:
    h = open(os.path.join(web, f'index_{lg}.html'), encoding='utf-8').read()
    m = re.search(r'class="title-hanja">([^<]+)<', h)
    title[lg] = m.group(1).strip() if m else 'Time Travel Joseon'

js = open(os.path.join(HERE, 'intro1123.tmpl.js'), encoding='utf-8').read()
js = js.replace("video/film/cinematic.mp4'", "video/film/cinematic.mp4?v=1201'").replace("video/film/cinematic_en.mp4'", "video/film/cinematic_en.mp4?v=1201'")
J = lambda o: json.dumps(o, ensure_ascii=False)
js = js.replace('__TIMES_EN__', J(times_en)).replace('__TIMES__', J(times)).replace('__TEXT__', J(text)).replace('__TITLE__', J(title)).replace('__SKIP__', J(SKIP))
# 1125: 끝 제목 그림(금빛 붓글씨, 한국어)을 js 안에 data URI 로 — 체험판 파일 수(≤1000)를 늘리지 않게
import base64
TITLE_WEBP = os.path.join(HERE, 'film_title_ko.webp')
if os.path.exists(TITLE_WEBP):
    js = js.replace("'img/film_title_ko.png'", "'data:image/webp;base64," + base64.b64encode(open(TITLE_WEBP, 'rb').read()).decode() + "'")

JSV = '1201'   # intro1123.js 캐시 번호
INTRO_LINES = ("voice('intro1')", "voice('jumo_intro')", "voice('intro2')")
def patch_game(p):
    s = open(p, encoding='utf-8').read()
    if 'FILM1123' in s: return 'already'
    bk = os.path.join(os.path.dirname(p), '_bak_film1123'); os.makedirs(bk, exist_ok=True)
    if not os.path.exists(os.path.join(bk, os.path.basename(p))): shutil.copyfile(p, os.path.join(bk, os.path.basename(p)))
    i = s.find('async function intro(){')
    if i < 0: return 'no intro'
    head = 'UI.busy=true;const c=G.cities[G.p.city];'
    j = s.find(head, i)
    if j < 0 or j - i > 80: return 'no head'
    s = s[:j + len(head)] + "\n  const FILM=(typeof FILM1123==='function')?await FILM1123():false;   // 1123: 내레이션 대신 시작 영상" + s[j + len(head):]
    n = 0
    for key in INTRO_LINES:
        k = s.find('\n  ' + key, i)
        if k < 0: continue
        e = s.find('\n', k + 1)
        line = s[k + 3:e]
        s = s[:k + 3] + 'if(!FILM){' + line + '}' + s[e:]
        n += 1
    open(p, 'w', encoding='utf-8').write(s)
    return f'ok {n}'

src_vid = os.path.join(OUT, 'cinematic_clean_720.mp4')
src_vid_en = os.path.join(OUT, 'cinematic_en_clean_720.mp4')   # 1127: tmp_en1126/video.mp4 + audio.m4a, 자막 없음
for d in DIRS:
    open(os.path.join(d, 'intro1123.js'), 'w', encoding='utf-8').write(js)
    os.makedirs(os.path.join(d, 'video/film'), exist_ok=True)
    shutil.copyfile(src_vid, os.path.join(d, 'video/film/cinematic.mp4'))
    shutil.copyfile(src_vid_en, os.path.join(d, 'video/film/cinematic_en.mp4'))
    res = {}
    for f in sorted(os.listdir(d)):
        if re.fullmatch(r'game(_[A-Za-z-]+)?\.js', f):
            res[f] = patch_game(os.path.join(d, f))
        if re.fullmatch(r'index(_[A-Za-z-]+)?\.html', f) or f == '조선입지전_실행.html':
            p = os.path.join(d, f); h = open(p, encoding='utf-8').read()
            if 'intro1123.js' not in h and 'cards1123.js' in h:
                h = re.sub(r'(<script src="cards1123\.js[^"]*"></script>)', r'\1\n<script src="intro1123.js?v=1123"></script>', h, count=1)
                open(p, 'w', encoding='utf-8').write(h); res[f] = 'tag'
            elif 'intro1123.js?v=' in h and 'intro1123.js?v=' + JSV not in h:   # 1125: 캐시 번호 올림
                h = re.sub(r'intro1123\.js\?v=[0-9a-z]+', 'intro1123.js?v=' + JSV, h)
                open(p, 'w', encoding='utf-8').write(h); res[f] = 'v' + JSV
    print(d, res)

if os.environ.get('NO_UNITY'): print('unity skip'); sys.exit(0)
os.makedirs(UNI, exist_ok=True)
shutil.copyfile(src_vid, os.path.join(UNI, 'cinematic.mp4'))
if os.path.exists(os.path.join(HERE, 'film_title_ko_u.png')): shutil.copyfile(os.path.join(HERE, 'film_title_ko_u.png'), os.path.join(UNI, 'title_gold_ko.png'))   # 1125 유니티 끝 제목 그림
with open(os.path.join(UNI, 'cine_subs.txt'), 'w', encoding='utf-8') as f:
    f.write(f"#total|{times['total']}\n#title|{times['title']}\n")
    for a, b, k in times['subs']: f.write(f"@{k}|{a}|{b}\n")
    for lg in text:
        f.write(f"T|{lg}|{title[lg]}\nS|{lg}|{SKIP[lg]}\n")
        for k in keys: f.write(f"{k}|{lg}|{text[lg][k]}\n")
print('unity ok')
