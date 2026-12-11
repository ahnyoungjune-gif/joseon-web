# -*- coding: utf-8 -*-
# 공사 중인 건물을 누르면 「아직 짓는 중」 글 대신 그 건물의 페이퍼크래프트 공사 영상(video/pcb/<id>.mp4)을 띄운다. 영상이 없으면 예전처럼 글.
# 웹 두 곳 papercraft1126.js + 체험판 evnote1126.js 덩어리.
import os, shutil
BK = r'C:\이전판_보관\웹코드\1126pcbhook'; os.makedirs(BK, exist_ok=True)
FILES = [r'C:\ai game\web\papercraft1126.js', r'C:\game project\조선입지전\papercraft1126.js', r'C:\시간여행조선전데모\체험판\evnote1126.js']
OLD = "openBuilding = function (id) { try { const c = G.cities[G.p.city]; if (c && c.bc && c.bc[id] && progress(c, id) < 1) { toast(L('shut')); return; } } catch (e) {} return _ob.apply(this, arguments); };"
NEW = "openBuilding = function (id) { try { const c = G.cities[G.p.city]; if (c && c.bc && c.bc[id] && progress(c, id) < 1) { pcbShow(id, c); return; } } catch (e) {} return _ob.apply(this, arguments); };"
FN = r"""
// 11/26: 공사 중 건물 → 페이퍼크래프트 공사 영상 (video/pcb/<id>.mp4, 소리 없음). 영상이 없거나 안 열리면 글만.
const PCB_W = 'min(720px,86vw)';
function pcbShow(id, c) {
  const old = document.getElementById('pcbv'); if (old) old.remove();
  const bc = c.bc[id], d = Math.min(bc.dur, Math.max(0, Math.floor(today() - bc.d0)));
  const nm = (BUILD[id] && BUILD[id].n) || id;
  const o = document.createElement('div'); o.id = 'pcbv';
  o.style.cssText = `position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:${PCB_W};z-index:9000;background:#1d140c;border:2px solid #b0773a;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.6);overflow:hidden;visibility:hidden`;
  o.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;color:#f3e2b8;font-size:15px"><b></b><button style="background:none;border:0;color:#f3e2b8;font-size:18px;cursor:pointer">✕</button></div><video style="display:block;width:100%;background:#000" muted playsinline></video>`;
  o.querySelector('b').textContent = `${nm} · ${L('wip')} ${d}/${bc.dur}${L('day')}`;
  document.body.appendChild(o);
  const v = o.querySelector('video'), close = () => o.remove();
  o.querySelector('button').addEventListener('click', e => { e.stopPropagation(); close(); });
  v.addEventListener('loadeddata', () => { o.style.visibility = 'visible'; v.play().catch(() => {}); }, { once: true });
  v.addEventListener('error', () => { close(); try { toast(L('shut')); } catch (e) {} }, { once: true });
  v.src = `video/pcb/${id}.mp4`;
}
"""
ANCHOR = "const ease = v =>"
for f in FILES:
    t = open(f, encoding='utf-8').read()
    if 'function pcbShow' in t: print('already', f); continue
    if t.count(OLD) != 1 or t.count(ANCHOR) != 1: print('skip', f, t.count(OLD), t.count(ANCHOR)); continue
    shutil.copy2(f, os.path.join(BK, os.path.basename(f) + '_' + str(abs(hash(f)) % 1000)))
    t = t.replace(OLD, NEW).replace(ANCHOR, FN.strip('\n') + '\n' + ANCHOR)
    open(f, 'w', encoding='utf-8', newline='').write(t); print('ok', f)
