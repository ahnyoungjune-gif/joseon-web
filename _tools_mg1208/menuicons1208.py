# menuicons1208.py — 설계7 12/08: 오른쪽 명령 메뉴(#cmd) 단추·묶음 제목 글 앞에 작은 목각 아이콘(ally 그림 img/icon1208/*.png)
#   python menuicons1208.py            미리보기
#   python menuicons1208.py --apply    작은 그림(48px) 만들기 + 웹 title1126.js · 체험판 evnote1126.js 끝에 블록 넣기(백업 뒤)
#   python menuicons1208.py --remove   되돌리기: 두 파일에서 블록만 빼기(백업 뒤). 체험판은 그 뒤 build_trial_bundle.py
# 단추 크기·배치·순서·글자는 그대로. 아이콘 그림이 없으면 그 단추는 비워 둠(img onerror → 지움).
import io, os, sys, time, shutil
from PIL import Image
WEB = 'D:/ai game/web/'; TRIAL = 'D:/시간여행조선전데모/체험판/'
FILES = [WEB + 'title1126.js', TRIAL + 'evnote1126.js']
NAMES = ['mode_town', 'mode_map', 'mode_world', 'grp_personal', 'grp_manage', 'grp_city', 'grp_nation', 'grp_issues', 'grp_work', 'grp_health', 'grp_develop', 'cmd_corps', 'cmd_save']
BAK = 'D:/이전판_보관/설계7_1208/menuicons_bak_' + time.strftime('%H%M') + '/'
MARK = '/* ==== menuicon1208'
END = '/* ==== menuicon1208 끝 ==== */'
BLOCK = MARK + r""" (설계7 12/08): 오른쪽 명령 메뉴 단추·묶음 제목 글 앞에 작은 목각 아이콘. 크기·배치·순서·글자 그대로. 빼려면 _tools_mg1208/menuicons1208.py --remove ==== */
(function () {
  'use strict';
  if (window.__menuicon1208) return; window.__menuicon1208 = 1;
  const DIR = 'img/icon1208/s48/';
  const MAP = [['#cmd > button[data-mode=town]', 'mode_town'], ['#cmd > button[data-mode=map]', 'mode_map'], ['#cmd > button[data-mode=world]', 'mode_world'],
    ['#cmd details[data-group=personal] > summary', 'grp_personal'], ['#cmd details[data-group=manage] > summary', 'grp_manage'], ['#cmd details[data-group=city] > summary', 'grp_city'],
    ['#cmd details[data-group=nation] > summary', 'grp_nation'], ['#cmd details[data-group=issues] > summary', 'grp_issues'], ['#cmd details[data-group=work] > summary', 'grp_work'],
    ['#cmd details[data-group=health] > summary', 'grp_health'], ['#cmd details[data-group=develop] > summary', 'grp_develop'], ['#cmd #btn-corps-top', 'cmd_corps'], ['#cmd #btn-save', 'cmd_save']];
  const st = document.createElement('style');
  st.textContent = '.mi1208{pointer-events:none;object-fit:contain;filter:drop-shadow(0 1px 1px rgba(0,0,0,.45))}'
    + '#cmd .mi1208{position:absolute;left:8px;top:50%;width:22px;height:22px;margin-top:-11px}'   /* 단추 안 왼쪽에 겹쳐 둠 → 단추 크기·글 자리 그대로 */
    + '#t3menu .mi1208{width:20px;height:20px;vertical-align:middle;margin:-6px 6px -6px 0}';   /* 줄 높이를 늘리지 않게 위아래 음수 여백 */
  document.head.appendChild(st);
  const bad = {};
  function put() {
    for (const [sel, name] of MAP) {
      if (bad[name]) continue;
      const el = document.querySelector(sel); if (!el || el.querySelector(':scope > img.mi1208')) continue;
      const im = document.createElement('img'); im.className = 'mi1208'; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.draggable = false;
      im.onerror = () => { bad[name] = 1; im.remove(); };
      im.src = DIR + name + '.png';
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.insertBefore(im, el.firstChild);
    }
    // 글이 길어 아이콘과 겹치면 그 단추는 아이콘을 비움(글·크기 우선)
    for (const [sel] of MAP) {
      const el = document.querySelector(sel), im = el && el.querySelector(':scope > img.mi1208'); if (!im || !el.offsetWidth) continue;
      let left = Infinity; for (const n of el.childNodes) { if (n.nodeType !== 3 || !n.nodeValue.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect(); if (q.width) left = Math.min(left, q.left); }
      const ir = im.getBoundingClientRect(); im.style.visibility = (left !== Infinity && left < ir.right + 3) ? 'hidden' : '';
    }
  }
  // 체험판 3D 마을: 오른쪽 메뉴가 숨고 우클릭 메뉴(#t3menu)가 그 단추 글을 그대로 옮겨 씀 → 글이 같은 단추의 아이콘을 붙임
  function deco(m) {
    const byText = {};
    for (const [sel, name] of MAP) { if (bad[name]) continue; const el = document.querySelector(sel); if (el) byText[el.textContent.replace(/\s+/g, ' ').trim()] = name; }
    for (const b of m.querySelectorAll('button')) {
      if (b.querySelector('img.mi1208')) continue; const name = byText[b.textContent.replace(/\s+/g, ' ').trim()]; if (!name) continue;
      const im = document.createElement('img'); im.className = 'mi1208'; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.draggable = false;
      im.onerror = () => im.remove(); im.src = DIR + name + '.png'; b.insertBefore(im, b.firstChild);
    }
  }
  let mo = null;
  function watchMenu() { const m = document.getElementById('t3menu'); if (!m || m.__mi1208) return; m.__mi1208 = 1; mo = new MutationObserver(() => deco(m)); mo.observe(m, { childList: true }); deco(m); }
  put(); watchMenu(); setInterval(() => { put(); watchMenu(); }, 1000);
})();
""" + END + '\n'

def small():
    for root in (WEB, TRIAL):
        d = root + 'img/icon1208/s48/'; os.makedirs(d, exist_ok=True); n = 0
        for nm in NAMES:
            src = WEB + 'img/icon1208/' + nm + '.png'
            if not os.path.exists(src): print('  그림 없음(비워 둠):', nm); continue
            Image.open(src).convert('RGBA').resize((48, 48), Image.LANCZOS).save(d + nm + '.png', optimize=True); n += 1
        print('작은 그림', n, '→', d)

def edit(remove):
    for f in FILES:
        t = io.open(f, encoding='utf-8', newline='').read(); o = t
        k = t.find(MARK)
        if k >= 0:
            e = t.find(END, k); t = t[:k].rstrip('\n') + '\n' + t[e + len(END):].lstrip('\n') if e > 0 else t
        if not remove: t = t.rstrip('\n') + '\n' + BLOCK
        if t == o: print('그대로', f); continue
        if APPLY:
            os.makedirs(BAK, exist_ok=True); shutil.copy2(f, BAK + ('web_' if f.startswith(WEB) else 'trial_') + os.path.basename(f))
            io.open(f, 'w', encoding='utf-8', newline='').write(t)
        print(('뺌' if remove else '넣음') if APPLY else '(미리보기) 바뀜', f)

APPLY = '--apply' in sys.argv or '--remove' in sys.argv
if '--apply' in sys.argv: small()
edit('--remove' in sys.argv)
print('백업', BAK if APPLY else '-')
