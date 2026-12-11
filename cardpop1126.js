/* ==== cardpop1126.js (11/26): 명소·생물 카드를 얻으면 화면 한가운데에 카드를 1.5초 보여 주고 사라짐
   사용자: 「획득 시 화면 정중앙에 1.5초간 보여주고 사라져야」 — 예전엔 글 알림(toast)만 떴음.
   CardPop1126(kind, name, artStyle) : kind 'lm' | 'sp' , artStyle = 카드 그림 CSS(background…). 여러 장이면 차례로. */
(function () {
  'use strict';
  const SHOW_MS = 1500;           // 보여 주는 시간(사라지는 것 포함)
  const IN_MS = 220, OUT_MS = 300;
  const CARD_W = 360;             // 카드 폭(px), 좁은 화면이면 80vw
  const LABEL = {
    lm: { ko: '명소 카드', en: 'Landmark Card', ja: '名所カード', 'zh-CN': '名胜卡', 'zh-TW': '名勝卡' },
    sp: { ko: '생물 카드', en: 'Species Card', ja: '生き物カード', 'zh-CN': '生物卡', 'zh-TW': '生物卡' } };
  const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
  const st = document.createElement('style');
  st.textContent = `#cpop1126{position:fixed;left:50%;top:50%;z-index:9500;pointer-events:none;width:min(${CARD_W}px,80vw);transform:translate(-50%,-50%) scale(.85);opacity:0;
transition:transform ${IN_MS}ms cubic-bezier(.2,.9,.3,1.2),opacity ${IN_MS}ms;background:#f3e6c4;border:3px solid #8a5a10;border-radius:14px;box-shadow:0 0 0 9999px rgba(0,0,0,.25),0 12px 40px #000a;overflow:hidden;font-family:var(--display,serif);color:#2a1e14}
#cpop1126.on{transform:translate(-50%,-50%) scale(1);opacity:1}#cpop1126.off{transition:opacity ${OUT_MS}ms;opacity:0}
#cpop1126 .im{aspect-ratio:16/9;background:#3a2a1a center/cover no-repeat}#cpop1126 .k{font-size:13px;color:#8a5a10;padding:8px 14px 0;letter-spacing:.08em}
#cpop1126 .n{font-size:24px;font-weight:700;padding:2px 14px 12px}`;
  document.head.appendChild(st);
  const Q = []; let busy = false;
  let holdT = 0;
  function next() {
    if (busy || !Q.length) return;
    if (window.CORON_HOLD1208) { if (!holdT) holdT = setTimeout(() => { holdT = 0; next(); }, 500); return; }   // 12/08 설계8: 즉위 화면 동안 미룸
    busy = true;
    const [kind, name, art, onClick] = Q.shift(); const L = lang();
    const el = document.createElement('div'); el.id = 'cpop1126';
    let gone = false;
    const done = () => { if (gone) return; gone = true; el.remove(); busy = false; next(); };
    // 11/26 사용자: 카드를 누르면 바로 영상(카드 보기 화면: 영상 + 6번 해설)
    if (typeof onClick === 'function') { el.style.pointerEvents = 'auto'; el.style.cursor = 'pointer'; el.addEventListener('click', e => { e.stopPropagation(); done(); try { onClick(); } catch (er) {} }); }
    const lab = (LABEL[kind] || LABEL.lm); const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    el.innerHTML = `<div class="im" style="${art || ''}"></div><div class="k">${esc(lab[L] || lab.en)}</div><div class="n">${esc(name)}</div>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    setTimeout(() => { if (!gone) el.classList.add('off'); }, SHOW_MS - OUT_MS);
    setTimeout(done, SHOW_MS);
  }
  window.CardPop1126 = function (kind, name, art, onClick) { try { Q.push([kind, name, art, onClick]); next(); } catch (e) {} };
})();
