/* ==== noads1210.js (12/10 오너): 안드로이드판 광고 띠 자리(가짜) + "광고 없애기" 7,000원(한 번 결제) 가짜 결제 ====
   지금 이 판에는 광고가 들어 있지 않다(광고 SDK·배너 없음). 여기서는 화면 맨 밑 메뉴 줄 아래에 가짜 광고 띠 자리만 만든다.
   광고 없앰 표시는 게임 저장 칸과 따로: localStorage 'joseon-noads1210'.  실제 결제·로그인 없음.
   시험: 주소 ?test=noads(처음부터 광고 없는 상태) · ?test=ad(광고 띠 강제 켬) */
(function () {
  'use strict';
  const KEY = 'joseon-noads1210', N = window.NOADS1210 = { price: '7,000원', h: 56 };
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  N.owned = () => /[?&]test=noads/.test(location.search) || ls.get(KEY) === '1';
  const st = document.createElement('style');
  st.textContent = '#toast{width:max-content!important;max-width:84vw!important;min-width:min(64vw,280px)!important;box-sizing:border-box;text-align:center!important;word-break:keep-all!important;overflow-wrap:break-word!important;z-index:9500!important;white-space:pre-line!important}#adbar{display:none}html.ad-on #adbar{display:flex;align-items:center;justify-content:center;height:' + N.h + 'px;background:#9a9a9a;color:#3a3a3a;font:13px/1.2 sans-serif;border-top:1px solid #777;letter-spacing:.05em}'
    + 'html.ad-on #game{grid-template-rows:auto minmax(0,1fr) ' + N.h + 'px}'
    + '@media (max-height:520px) and (orientation:landscape){#lq1209,#qs1209{top:84px !important;bottom:auto !important;max-height:calc(100% - 92px);overflow-y:auto}#qs1209{display:none !important}html.qs-show #lq1209{display:none !important}html.qs-show #qs1209{display:block !important}#qtog1210{display:flex !important}}'
    + '#qtog1210{display:none;position:absolute;left:18px;top:50px;z-index:30;gap:0;border:1px solid #8a6a3a;border-radius:6px;overflow:hidden}#qtog1210 button{padding:4px 10px;background:#3b2a1d;color:#f3e7c9;border:0;font-size:12px}#qtog1210 button.on{background:#a8452f}'
    + '#noads-row{margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--golddim,#8a6a3a);border-radius:6px}#noads-row small{display:block;opacity:.75}';
  document.head.appendChild(st);
  function apply() {
    const g = document.getElementById('game'); if (!g) return;
    let bar = document.getElementById('adbar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'adbar'; bar.textContent = 'AD · 시험용 자리'; g.appendChild(bar); }
    document.documentElement.classList.toggle('ad-on', !N.owned() || /[?&]test=ad\b/.test(location.search));
    try { window.dispatchEvent(new Event('resize')); } catch (e) { }
  }
  N.apply = apply;
  function modal(title, body, buttons, note) {
    return new Promise(res => {
      const o = document.createElement('div'); o.className = 'bangja-modal';
      o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,6,3,.62);display:flex;align-items:center;justify-content:center;font-family:"Gowun Batang",serif';
      o.innerHTML = '<div style="width:min(400px,88vw);background:#2a1a10;border:2px solid #c9a24a;border-radius:10px;padding:22px 20px;color:#f3e7c9;text-align:center"><div style="font-size:20px;font-weight:700;margin-bottom:8px">' + title + '</div><div style="font-size:15px;line-height:1.5;margin-bottom:12px">' + body + '</div>' + (note ? '<div style="font-size:12px;opacity:.7;margin-bottom:14px">' + note + '</div>' : '') + '<div style="display:flex;justify-content:space-between;gap:12px">' + buttons.map((b, i) => '<button data-k="' + b.key + '" style="flex:1;padding:11px;background:' + (i === buttons.length - 1 ? '#a8452f' : '#3b2a1d') + ';color:#f3e7c9;border:1px solid ' + (i === buttons.length - 1 ? '#e9c46a' : '#8a6a3a') + ';border-radius:6px;font-size:16px;cursor:pointer">' + b.label + '</button>').join('') + '</div></div>';
      document.body.appendChild(o); o.querySelectorAll('button').forEach(b => b.onclick = () => { o.remove(); res(b.dataset.k); });
    });
  }
  N.buy = async function () {
    if (N.owned()) return;
    if (window.NoAdsBilling && typeof NoAdsBilling.buy === 'function') { try { if ((await NoAdsBilling.buy()) !== 'ok') return; } catch (e) { return; } }
    else { const k = await modal('광고 없애기', '<div style="font-size:26px;color:#e9c46a;font-weight:700">' + N.price + '</div><div>한 번만 결제하면 광고가 사라집니다.</div>', [{ key: 'no', label: '닫기' }, { key: 'ok', label: '결제하기' }], '※ 시험용 가짜 결제 화면입니다. 실제 결제·로그인은 없습니다.'); if (k !== 'ok') return; }
    ls.set(KEY, '1'); apply(); const r = document.getElementById('noads-row'); if (r) r.remove();
    await (window.say ? say('광고가 사라졌습니다. 고맙습니다.') : 0);
  };
  // 설정 창(#win)에 상품 자리: 열릴 때마다 한 번 붙인다
  new MutationObserver(() => {
    const w = document.getElementById('win'); if (!w || w.hidden || N.owned() || w.querySelector('#noads-row')) return;
    const vb = w.querySelector('.vol-box'); if (!vb) return;
    const r = document.createElement('div'); r.id = 'noads-row'; r.innerHTML = '<span><b>광고 없애기</b><small>한 번 결제 · ' + N.price + '</small></span><button class="mini-btn" id="noads-buy">구매</button>';
    vb.insertAdjacentElement('afterend', r); r.querySelector('#noads-buy').onclick = () => N.buy();
  }).observe(document.documentElement, { childList: true, subtree: true });
  // 폰 가로: 할 일 / 시대 퀘스트를 한 자리에서 번갈아 본다(겹침 0)
  function qtog() { const c = document.getElementById('center'); if (!c || document.getElementById('qtog1210')) return; const d = document.createElement('div'); d.id = 'qtog1210'; d.innerHTML = '<button data-q="0" class="on">할 일</button><button data-q="1">시대 퀘스트</button>'; d.onclick = e => { const b = e.target.closest('button'); if (!b) return; const on = b.dataset.q === '1'; document.documentElement.classList.toggle('qs-show', on); d.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }; c.appendChild(d); }
  setInterval(qtog, 700);
  // 떠 있는 '건설 잠김/파괴·철거 잠김' 알약: 지도 칸(#center) 바로 위에 붙여 메뉴 줄·광고 띠를 가리지 않게
  setInterval(() => { try { const b = document.getElementById('town-act-bar'), c = document.getElementById('center'); if (!b || !c) return; const r = c.getBoundingClientRect(); b.style.setProperty('bottom', Math.max(8, Math.round(innerHeight - r.bottom + 8)) + 'px', 'important'); } catch (e) { } }, 300);
  // 일대기 알약: 윗줄 글자(명사·민심·소리 켬)를 가리지 않게 윗줄 맨 오른쪽 빈 칸에 둔다. 자리가 없으면 날짜·돈 줄 아래 오른쪽.
  setInterval(() => { try { const lc = document.getElementById('lifeChip'); if (!lc || lc.hidden) return; const w = lc.offsetWidth || 100, snd = document.getElementById('snd-btn'); let right = 0, top = 6;
    document.querySelectorAll('#topbar *, #game > header *').forEach(e => { if (e === lc || e.children.length) return; const b = e.getBoundingClientRect(); if (b.top < 60 && b.width > 0 && b.right > right && b.right < innerWidth - 2) right = b.right; });
    if (snd) right = Math.max(right, snd.getBoundingClientRect().right);
    let left = right + 8; if (left + w > innerWidth - 6) { left = innerWidth - 6 - w; top = innerWidth < 500 ? 146 : 120; }
    lc.style.setProperty('left', Math.round(left) + 'px', 'important'); lc.style.setProperty('transform', 'none', 'important'); lc.style.setProperty('right', 'auto', 'important'); lc.style.setProperty('top', top + 'px', 'important');
    // 12/11: 큰 창(#win)이 열려 있고 알약이 그 위에 겹치면 창이 닫힐 때까지 숨김(폰 세로에서 건설·연구·도감 창 윗줄을 덮던 것)
    const wn = document.getElementById('win'); let ov = false; if (wn && !wn.hidden && wn.offsetWidth) { const a = lc.getBoundingClientRect(), r = wn.getBoundingClientRect(); ov = a.right > r.left && a.left < r.right && a.bottom > r.top && a.top < r.bottom; }
    lc.style.setProperty('visibility', ov ? 'hidden' : 'visible', 'important'); } catch (e) { } }, 300);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
