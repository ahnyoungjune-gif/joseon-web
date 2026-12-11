/* ==== 전투실험실/src/uipolish1206.js — 전투 HUD 시각 개편 (18개 언어 i18n.js 호환) ====
   - 1 물약(호리병) · 2 마나(영력 구슬) 일러스트 SVG 아이콘 삽입
   - 장수/병사 기본 흰 말풍선(.bub) → 전통 조선 먹·한지 말풍선 + 꼬리 화살표
   - 하단 조작 안내 줄(.hud.foot) → 깔끔한 키캡(<kbd>) 칩 정렬
   - 핫바(.hotbar) & 체력·마나 막대(.vitals) 전통 금테 정돈
   - 비상 끄기: ?ui1206=0 또는 localStorage.getItem('ui1206')==='0' */
(function () {
  'use strict';

  function isDisabled() {
    try {
      if (/[?&]ui1206=0\b/.test(location.search)) return true;
      if (localStorage.getItem('ui1206') === '0') return true;
      if (window.parent && window.parent !== window && /[?&]ui1206=0\b/.test(window.parent.location.search)) return true;
    } catch (e) {}
    return false;
  }
  if (isDisabled()) return;

  /* ---------- 호리병(HP 물약) & 영력 구슬(MP 마나) 일러스트 SVG ---------- */
  const SVG_POT_HP =
    '<svg class="bp-ico" viewBox="0 0 40 40" aria-hidden="true">' +
    '<defs>' +
    '<radialGradient id="bpHpG" cx="38%" cy="35%" r="65%"><stop offset="0%" stop-color="#ff8a70"/><stop offset="55%" stop-color="#d63b28"/><stop offset="100%" stop-color="#6b150e"/></radialGradient>' +
    '<linearGradient id="bpGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fae095"/><stop offset="100%" stop-color="#9e7023"/></linearGradient>' +
    '</defs>' +
    /* 코르크 마개 & 호리병 주둥이 */
    '<rect x="17" y="4.5" width="6" height="4" rx="1.2" fill="#c79b5b" stroke="#472b12" stroke-width="1"/>' +
    '<rect x="15.5" y="8" width="9" height="2.6" rx="1" fill="url(#bpGold)" stroke="#472b12" stroke-width=".9"/>' +
    /* 호리병 위·아래 둥근 몸체 */
    '<path d="M16.5 10.6C13.8 12.2 13 15.8 15.5 18.2C11.2 20.6 9.8 25.8 11.4 30.2C12.8 34.1 16.2 35.8 20 35.8C23.8 35.8 27.2 34.1 28.6 30.2C30.2 25.8 28.8 20.6 24.5 18.2C27 15.8 26.2 12.2 23.5 10.6Z" fill="url(#bpHpG)" stroke="#f4d482" stroke-width="1.35"/>' +
    /* 허리 금실 매듭 */
    '<path d="M14.8 18.3Q20 20 25.2 18.3" fill="none" stroke="#f7dc8e" stroke-width="1.7" stroke-linecap="round"/>' +
    '<circle cx="20" cy="19.1" r="1.5" fill="#ffe9a6" stroke="#6d4714" stroke-width=".7"/>' +
    /* 유리 광택 */
    '<ellipse cx="16.2" cy="25.5" rx="2.3" ry="4.5" transform="rotate(-14 16.2 25.5)" fill="#fff4e4" fill-opacity=".35"/>' +
    '<circle cx="17.8" cy="14" r="1.3" fill="#fff4e4" fill-opacity=".42"/>' +
    '</svg>';

  const SVG_POT_MP =
    '<svg class="bp-ico" viewBox="0 0 40 40" aria-hidden="true">' +
    '<defs>' +
    '<radialGradient id="bpMpG" cx="36%" cy="32%" r="66%"><stop offset="0%" stop-color="#c2f4ff"/><stop offset="42%" stop-color="#4ea0f5"/><stop offset="82%" stop-color="#1f4da8"/><stop offset="100%" stop-color="#0f2357"/></radialGradient>' +
    '</defs>' +
    /* 외곽 영력 고리 */
    '<circle cx="20" cy="21" r="14.2" fill="none" stroke="#85d0ff" stroke-opacity=".35" stroke-width="1" stroke-dasharray="3 2.5"/>' +
    /* 옥구슬 몸체 */
    '<circle cx="20" cy="21" r="11.2" fill="url(#bpMpG)" stroke="#f0d386" stroke-width="1.4"/>' +
    /* 태극/기운 소용돌이 */
    '<path d="M13.8 22.5C15.8 18.2 21.8 18.2 23.8 15.2" fill="none" stroke="#d8f7ff" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".75"/>' +
    '<path d="M16.2 26.8C19.5 25.8 23.2 23.6 25.5 20.4" fill="none" stroke="#9be3ff" stroke-width="1.3" stroke-linecap="round" stroke-opacity=".65"/>' +
    /* 광택 & 작은 별빛 */
    '<ellipse cx="16.2" cy="16.4" rx="2.8" ry="1.8" transform="rotate(-28 16.2 16.4)" fill="#ffffff" fill-opacity=".65"/>' +
    '<path d="M29.5 9.5v4M27.5 11.5h4" stroke="#ffe79e" stroke-width="1.4" stroke-linecap="round"/>' +
    '</svg>';

  const CSS = `
/* === 전투 HUD: 전통 금테 핫바 + 호리병/영력구슬 아이콘 === */
.hotbar{
  z-index:14!important;
  bottom:calc(env(safe-area-inset-bottom,0px) + 56px)!important;
  background:linear-gradient(180deg,rgba(32,20,13,.94),rgba(17,11,8,.96))!important;
  border:1.5px solid rgba(214,174,88,.72)!important;
  border-radius:11px!important;
  padding:6px 7px!important;
  gap:6px!important;
  box-shadow:0 8px 24px rgba(0,0,0,.58),inset 0 1px 0 rgba(255,240,196,.18)!important;
}
.hotbar>div{
  width:54px!important;height:54px!important;
  border-radius:8px!important;
  border:1.5px solid rgba(201,162,74,.45)!important;
  background:radial-gradient(circle at 50% 35%,rgba(54,36,24,.88),rgba(20,13,9,.94))!important;
  transition:transform .12s ease,border-color .14s ease,box-shadow .14s ease;
}
.hotbar>div:hover{
  border-color:#f4d482!important;
  transform:translateY(-2px);
  box-shadow:0 4px 12px rgba(0,0,0,.5),0 0 0 1px rgba(244,212,130,.3);
}
.hotbar .pot{
  background:radial-gradient(circle at 50% 42%,rgba(165,42,30,.46),rgba(34,14,12,.92))!important;
  border-color:rgba(224,132,96,.68)!important;
  display:block!important;
}
.hotbar .pot.mp{
  background:radial-gradient(circle at 50% 42%,rgba(48,108,214,.46),rgba(12,20,40,.92))!important;
  border-color:rgba(126,184,248,.68)!important;
}
.hotbar .pot .bp-ico{
  position:absolute;left:50%;top:43%;transform:translate(-50%,-50%);
  width:36px;height:36px;pointer-events:none;
  filter:drop-shadow(0 2px 4px rgba(0,0,0,.55));
}
.hotbar .pot span{
  position:absolute;left:3px;bottom:2px;margin:0!important;
  font-size:10px!important;font-weight:700;color:#fae9c4;
  text-shadow:0 1px 2px #000,0 0 4px #000;
  pointer-events:none;
}
.hotbar .pot b,.hotbar .slot b{
  left:4px!important;top:2px!important;
  font-size:11px!important;font-weight:700;
  color:#ffe7a4!important;
  background:rgba(18,11,7,.72);
  padding:0 4px;border-radius:3px;
  border:1px solid rgba(214,174,88,.4);
  line-height:1.35;
}
.hotbar .pot em{
  right:3px!important;bottom:2px!important;
  font-size:10px!important;font-weight:700;
  color:#fff6dc;text-shadow:0 1px 2px #000;
}

/* === 체력/마나 막대 === */
.vitals{
  z-index:14!important;
  bottom:calc(env(safe-area-inset-bottom,0px) + 130px)!important;
  background:rgba(20,13,9,.90);
  border:1px solid rgba(201,162,74,.52);
  border-radius:9px;
  padding:6px 10px 5px;
}
.ctrlname{
  z-index:14!important;
  bottom:calc(env(safe-area-inset-bottom,0px) + 186px)!important;
}
.vb{height:9px!important;border-radius:999px!important;background:rgba(0,0,0,.55)!important;border:1px solid rgba(255,255,255,.12)}
.vb i{border-radius:999px;background:linear-gradient(90deg,#a8291d,#eb5942)!important}
.vb.mp i{background:linear-gradient(90deg,#2a5bc4,#5ea2ff)!important}
#vtx{color:#f5ebd4;font-weight:600;letter-spacing:.01em}

/* === 장수·병사 말풍선(.bub) — 전통 조선 한지·금테 말풍선 + 꼬리 === */
.bub{
  background:linear-gradient(180deg,#fcf5e1 0%,#ecdcb6 100%)!important;
  color:#26170c!important;
  font-family:"Gowun Batang","Noto Sans KR",serif!important;
  font-size:12.5px!important;
  font-weight:700!important;
  padding:4px 11px!important;
  border-radius:8px!important;
  border:1.5px solid #6e4a22!important;
  box-shadow:0 0 0 1px rgba(235,204,118,.68),0 4px 12px rgba(0,0,0,.48)!important;
  letter-spacing:.01em;
  animation:bpBubIn .16s ease-out;
}
.bub::after{
  content:"";
  position:absolute;
  left:50%;bottom:-6px;
  transform:translateX(-50%) rotate(45deg);
  width:9px;height:9px;
  background:#ecdcb6;
  border-right:1.5px solid #6e4a22;
  border-bottom:1.5px solid #6e4a22;
}
@keyframes bpBubIn{from{opacity:0;margin-top:4px}to{opacity:1;margin-top:0}}

/* === 하단 단축키 바(.hud.foot) — 깔끔한 키캡 칩 정렬 === */
.hud.foot{
  z-index:14!important;
  bottom:calc(env(safe-area-inset-bottom,0px) + 6px)!important;
  width:min(1180px,calc(100vw - 24px))!important;
  max-width:calc(100vw - 24px)!important;
  white-space:normal!important;
  display:flex!important;flex-wrap:wrap;justify-content:center;align-items:center;
  gap:3px 7px!important;
  padding:4px 10px!important;
  border-radius:9px!important;
  background:linear-gradient(180deg,rgba(26,17,11,.92),rgba(15,10,7,.95))!important;
  border:1px solid rgba(201,162,74,.5)!important;
  box-shadow:0 4px 14px rgba(0,0,0,.52);
  font-size:10.5px!important;
  line-height:1.25!important;
  color:#dfd2b6!important;
}
.hud.foot .bp-chip{
  display:inline-flex;align-items:center;gap:3px;white-space:nowrap;
}
.hud.foot kbd{
  display:inline-block;
  font-family:var(--f-body),system-ui,sans-serif;
  font-size:10px;font-weight:700;
  color:#fae09a;
  background:linear-gradient(180deg,#4c3120,#2b1a10);
  border:1px solid rgba(214,174,88,.62);
  border-bottom-width:2px;
  border-radius:4px;
  padding:0 4px;
  line-height:1.3;
  box-shadow:0 1px 2px rgba(0,0,0,.45);
}
.hud.foot .bp-sep{color:rgba(201,162,74,.38);font-size:10px}
.hotbar>div,button{touch-action:manipulation;-webkit-tap-highlight-color:rgba(230,199,110,.22);user-select:none}
@media (max-width:720px),(pointer:coarse){
  /* 안드로이드·터치 화면에서는 키보드 단축키 바 숨김 & 핫바/군령/전황판 겹침 없는 엄지 터치 최적화 */
  .hud.foot{display:none!important}
  .board{
    top:calc(env(safe-area-inset-top,0px) + 6px)!important;
    left:8px!important;width:calc(100vw - 16px)!important;
    box-sizing:border-box;padding:7px 10px!important;
  }
  .board h1{font-size:17px!important;margin:0 0 3px!important}
  .board .sub{display:none!important}
  .board .meta{margin-top:4px!important;gap:6px 10px!important;font-size:10.5px!important}
  #showui{
    top:calc(env(safe-area-inset-top,0px) + 10px)!important;
    right:12px!important;min-height:32px!important;
    padding:4px 9px!important;font-size:11px!important;border-radius:7px!important;z-index:20!important;
  }
  #genbtn{
    top:calc(env(safe-area-inset-top,0px) + 10px)!important;
    right:128px!important;min-height:32px!important;
    padding:4px 9px!important;font-size:11px!important;border-radius:7px!important;z-index:20!important;
  }
  #ordbar{
    top:calc(env(safe-area-inset-top,0px) + 136px)!important;
    width:calc(100vw - 16px)!important;max-width:calc(100vw - 16px)!important;
    gap:4px!important;
  }
  #ordbar button{min-height:30px!important;padding:4px 8px!important;font-size:11px!important;border-radius:7px!important}
  .hotbar{
    bottom:calc(env(safe-area-inset-bottom,0px) + 8px)!important;
    padding:4px 4px!important;gap:3px!important;
    max-width:calc(100vw - 8px);
  }
  .hotbar>div{width:clamp(36px,9.4vw,44px)!important;height:44px!important;flex:none}
  .hotbar .pot .bp-ico{width:28px;height:28px;top:46%}
  .hotbar .pot span{display:none!important}
  .vitals{bottom:calc(env(safe-area-inset-bottom,0px) + 64px)!important;padding:5px 9px 4px}
  .ctrlname{bottom:calc(env(safe-area-inset-bottom,0px) + 116px)!important}
  #vetyj{bottom:calc(env(safe-area-inset-bottom,0px) + 122px)!important;left:8px!important;padding:5px 10px!important;font-size:11.5px!important}
  #toggle{min-height:42px!important;padding:8px 14px!important;font-size:13.5px!important;border-radius:9px!important}
  .panel button,.prep button,.dlg .opts button{min-height:42px!important;padding:8px 12px!important}
  .dlg .x{min-width:40px!important;min-height:40px!important;font-size:16px!important}
}
`;

  function injectCss() {
    if (document.getElementById('bp1206-css')) return;
    const st = document.createElement('style');
    st.id = 'bp1206-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function enhanceHotbar() {
    const bar = document.getElementById('hotbar');
    if (!bar) return;
    const hp = bar.querySelector('.pot[data-p="hp"]');
    if (hp && !hp.querySelector('.bp-ico')) {
      hp.insertAdjacentHTML('afterbegin', SVG_POT_HP);
    }
    const mp = bar.querySelector('.pot[data-p="mp"]');
    if (mp && !mp.querySelector('.bp-ico')) {
      mp.insertAdjacentHTML('afterbegin', SVG_POT_MP);
    }
  }

  /* ---------- 하단 .hud.foot 단축키 칩 포맷 (18개 언어 텍스트 보존) ---------- */
  const KEY_RE = /^(WASD|Shift|Space|Tab|End|Del|PgDn|Esc\+[^\s]+|Ctrl\+[^\s]+|Q E Z R F V(?:\s+\S+\s+\S+)?|1\s+\S+\s+2\s+\S+|[A-Z](?=\s))\s+(.+)$/;
  function formatFoot() {
    const foot = document.querySelector('.hud.foot');
    if (!foot || foot.dataset.bpFormatted) return;
    const raw = (foot.textContent || '').trim();
    if (!raw || raw.indexOf('·') === -1) return;
    foot.dataset.bpFormatted = '1';

    const parts = raw.split(/\s*·\s*/).filter(Boolean);
    const frag = document.createDocumentFragment();
    parts.forEach((seg, idx) => {
      if (idx > 0) {
        const sep = document.createElement('span');
        sep.className = 'bp-sep';
        sep.textContent = '·';
        frag.appendChild(sep);
      }
      const chip = document.createElement('span');
      chip.className = 'bp-chip';
      // 자주 쓰이는 "1 물약 2 마나" 쌍 처리
      const mPair = seg.match(/^1\s+(\S+)\s+2\s+(.+)$/);
      if (mPair) {
        const k1 = document.createElement('kbd'); k1.textContent = '1';
        const t1 = document.createElement('span'); t1.textContent = mPair[1];
        const k2 = document.createElement('kbd'); k2.textContent = '2';
        const t2 = document.createElement('span'); t2.textContent = mPair[2];
        chip.append(k1, t1, k2, t2);
      } else {
        const m = seg.match(/^(WASD|Shift|Space|Tab|End|Del|PgDn|Ctrl\+[^\s]+|Esc\+[^\s]+|Q E Z R F V|[IG])\s+(.+)$/);
        if (m) {
          const kbd = document.createElement('kbd'); kbd.textContent = m[1];
          const txt = document.createElement('span'); txt.textContent = m[2];
          chip.append(kbd, txt);
        } else {
          const txt = document.createElement('span'); txt.textContent = seg;
          chip.appendChild(txt);
        }
      }
      frag.appendChild(chip);
    });
    foot.textContent = '';
    foot.appendChild(frag);
  }

  function hookBuildBar() {
    if (typeof window.buildBar === 'function' && !window.buildBar.__bp1206) {
      const _bb = window.buildBar;
      const wrapped = function () {
        const r = _bb.apply(this, arguments);
        try { enhanceHotbar(); } catch (e) {}
        return r;
      };
      wrapped.__bp1206 = true;
      window.buildBar = wrapped;
      try { buildBar = wrapped; } catch (e) {}
    }
  }

  function init() {
    injectCss();
    hookBuildBar();
    enhanceHotbar();
    formatFoot();

    const hb = document.getElementById('hotbar');
    if (hb) {
      new MutationObserver(() => enhanceHotbar()).observe(hb, { childList: true });
    }
    // 다국어 mbLang 호출 뒤에도 핫바/키캡 유지
    if (typeof window.mbLang === 'function' && !window.mbLang.__bp1206) {
      const _ml = window.mbLang;
      const wrapped = function () {
        const p = _ml.apply(this, arguments);
        Promise.resolve(p).then(() => { try { enhanceHotbar(); } catch (e) {} });
        return p;
      };
      wrapped.__bp1206 = true;
      window.mbLang = wrapped;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
