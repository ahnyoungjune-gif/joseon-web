# logo18_1208.py — 설계7 12/08 (사용자 승인): 시작 화면 제목 로고를 언어별 그림으로(ko·없는 언어 = 지금 한글 그림)
#   python logo18_1208.py            미리보기
#   python logo18_1208.py --apply    D:\이전판_보관\설계7_1208\logo18\logo_<lang>.png → img/logo1208/logo_<lang>.webp(웹·체험판) + title1126.js·체험판 evnote1126.js 끝에 블록(백업 뒤)
#   python logo18_1208.py --remove   되돌리기: 두 파일에서 블록만 뺌(그림 파일은 둠). 체험판은 그 뒤 build_trial_bundle.py
# 로고 자리·크기·배치는 원래 코드(LOGO_C1208 676×118 비율) 그대로 — 그림 주소만 바꿈. 그림을 못 불러오면 한글 그림으로 되돌림.
import io, os, sys, time, shutil
from PIL import Image
SRC = 'D:/이전판_보관/설계7_1208/logo18/'
WEB = 'D:/ai game/web/'; TRIAL = 'D:/시간여행조선전데모/체험판/'
FILES = [WEB + 'title1126.js', TRIAL + 'evnote1126.js']
LANGS = ['en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']
BAK = 'D:/이전판_보관/설계7_1208/logo18_bak_' + time.strftime('%H%M') + '/'
MARK = '/* ==== logo18_1208'; END = '/* ==== logo18_1208 끝 ==== */'
BLOCK = MARK + r""" (설계7 12/08, 사용자 승인): 시작 화면 제목 로고 = 언어별 그림 img/logo1208/logo_<lang>.webp (ko·없는 언어는 원래 한글 그림). 자리·크기·배치 그대로. 빼려면 _tools_mg1208/logo18_1208.py --remove ==== */
(function () {
  'use strict';
  if (window.__logo18_1208) return; window.__logo18_1208 = 1;
  const HAVE = %s;
  const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
  function fix() {
    const lg = document.getElementById('t26-logo'); if (!lg || lg.__l18) return; lg.__l18 = 1;
    const l = lang(); if (HAVE.indexOf(l) < 0) return;
    const orig = lg.src; lg.onerror = () => { lg.onerror = null; lg.src = orig; };
    lg.src = 'img/logo1208/logo_' + l + '.webp'; lg.alt = document.title || '';
  }
  fix(); const iv = setInterval(fix, 300); let mo = null;
  try { mo = new MutationObserver(fix); mo.observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  setTimeout(() => { clearInterval(iv); if (mo) mo.disconnect(); }, 90000);   // 시작 화면은 처음 잠깐만 — 게임 중엔 안 지켜봄
})();
""" % repr(LANGS).replace("'", '"') + END + '\n'
APPLY = '--apply' in sys.argv or '--remove' in sys.argv
if '--apply' in sys.argv:
    for root in (WEB, TRIAL):
        d = root + 'img/logo1208/'; os.makedirs(d, exist_ok=True)
        for l in LANGS: Image.open(SRC + f'logo_{l}.png').convert('RGBA').save(d + f'logo_{l}.webp', 'WEBP', quality=90, method=6)
        print('그림', len(LANGS), '→', d, sum(os.path.getsize(d + f'logo_{l}.webp') for l in LANGS) // 1024, 'KB')
for f in FILES:
    t = io.open(f, encoding='utf-8', newline='').read(); o = t
    k = t.find(MARK)
    if k >= 0:
        e = t.find(END, k)
        if e > 0: t = t[:k].rstrip('\n') + '\n' + t[e + len(END):].lstrip('\n')
    if '--remove' not in sys.argv: t = t.rstrip('\n') + '\n' + BLOCK
    if t == o: print('그대로', f); continue
    if APPLY:
        os.makedirs(BAK, exist_ok=True); shutil.copy2(f, BAK + ('web_' if f.startswith(WEB) else 'trial_') + os.path.basename(f))
        io.open(f, 'w', encoding='utf-8', newline='').write(t)
    print(('뺌' if '--remove' in sys.argv else '넣음') if APPLY else '(미리보기) 바뀜', f)
print('백업', BAK if APPLY else '-')
