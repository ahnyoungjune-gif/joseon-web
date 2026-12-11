/* ==== nar6.js (1122): 모든 내레이션을 Fish 6번 「노인」 목소리로 — 웹판 전용(체험판 제외)
   소리: snd/nar6/<언어>/vo_<키>.mp3 · ev_<사건>.mp3 · t_<기술>.mp3 , 목록: snd/nar6/<언어>/index.json
   index.json = { vo:{키:길이초}, ev:{사건:길이초}, t:{기술:{d:길이초, c:[[시작,끝,"자막"],...]}} }
   - 이 언어 목록이 있으면 예전 묶음 더빙(snd/vo|evdub|techdub/<언어>.json)은 읽지 않게 막는다 → 두 목소리가 겹치지 않음.
   - 기술: 기술 나무에서 기술을 누르면 영상(있으면) + 해설, 영상이 없는 기술도 해설 카드로 들려준다.
   반드시 다른 게임 스크립트보다 먼저 불러야 한다(index*.html 의 맨 앞 script). */
(function () {
  'use strict';
  const NAR6_LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'tr', 'id', 'pl', 'it', 'uk', 'th', 'ar', 'vi']);                     // 6번 목소리가 준비된 언어 (늘어나면 여기에 추가)
  const NAR6_DIR = 'snd/nar6';
  const EV_DELAY_MS = 2400;                      // 사건 화면의 해설 상자가 뜰 즈음 재생
  const TECH_CARD_EXTRA_MS = 1200;               // 기술 해설 카드: 해설이 끝난 뒤 남겨 두는 시간
  const OLD_BUNDLE = /(^|\/)snd\/(vo|evdub|techdub)\/[A-Za-z-]+\.(json|mp3)(\?|$)/;

  const langOf = () => {
    try {
      if (window.LANG) return window.LANG;
      const m = location.pathname.match(/index_([A-Za-z-]+)\.html/);
      return m ? m[1] : 'ko';
    } catch (e) { return 'ko'; }
  };
  const LANG0 = langOf(); const NL1210 = ['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','tr','id','pl','it','uk','th','ar','vi'].includes(LANG0) ? LANG0 : 'en';  // 해설 음성이 없는 언어 → 영어 해설
  const ON = NAR6_LANGS.includes(LANG0);
  if (!ON) return;                               // 준비 안 된 언어는 예전 그대로

  // 1) 예전 묶음 더빙 요청 막기 (게임 스크립트가 불러가기 전에 설치)
  const _fetch = window.fetch.bind(window);
  window.fetch = function (u, o) {
    try {
      const url = typeof u === 'string' ? u : (u && u.url) || '';
      if (OLD_BUNDLE.test(url)) return Promise.resolve(new Response('', { status: 404 }));
    } catch (e) { /* 그대로 진행 */ }
    return _fetch(u, o);
  };

  // 2) 목록
  const N6 = { idx: null };
  N6.p = _fetch(`${NAR6_DIR}/${NL1210}/index.json`).then(r => (r.ok ? r.json() : null)).catch(() => null)
    .then(j => { N6.idx = j || { vo: {}, ev: {}, t: {} }; return N6.idx; });
  const src = (kind, id) => `${NAR6_DIR}/${NL1210}/${kind}_${id}.mp3`;
  const has = (kind, id) => !!(N6.idx && N6.idx[kind] && N6.idx[kind][id] != null);
  window.NAR6 = N6;

  // 재생 도우미: AUD(audio.js)가 있으면 그 규칙(소리 끔·잠금 해제·배경음 줄이기)을 따른다
  const playVo = (url) => {
    if (typeof AUD === 'undefined' || typeof SND === 'undefined' || !SND || !SND.vol) return null;
    if (AUD.voiceEl) { try { AUD.voiceEl.pause(); } catch (e) {} }
    const a = AUD.play(url, SND.vol.vo);
    if (!a) return null;
    AUD.voiceEl = a;
    try { AUD.duck(a, 200, SND.duckVo); } catch (e) {}
    return a;
  };

  const install = () => {
    // 3) 게임 안 내레이션 줄
    if (typeof voice === 'function') {
      const _v = voice;
      voice = function (k) {
        if (k && has('vo', k)) { playVo(src('vo', k)); return; }
        if (k && !N6.idx) { N6.p.then(() => { if (has('vo', k)) playVo(src('vo', k)); else _v(k); }); return; }
        return _v.apply(this, arguments);
      };
    }
    // 4) 사건 해설
    if (typeof evsOpen === 'function' && typeof evsClose === 'function') {
      let cur = null;
      const stop = () => { if (cur) { clearTimeout(cur.tm); try { if (cur.a) cur.a.pause(); } catch (e) {} cur = null; } };
      const _o = evsOpen;
      evsOpen = function (o) {
        const E = _o.apply(this, arguments);
        try {
          stop();
          const id = o && o.img;
          if (id) {
            const me = { tm: 0, a: null }; cur = me;
            me.tm = setTimeout(() => N6.p.then(() => {
              if (cur !== me || !has('ev', id)) return;
              if (typeof EVS !== 'undefined' && E && EVS && EVS.w !== E.w) return;   // 그 사이 닫힘
              me.a = playVo(src('ev', id));
            }), EV_DELAY_MS);
          }
        } catch (e) { console.error(e); }
        return E;
      };
      const _c = evsClose;
      evsClose = function () { try { stop(); } catch (e) {} return _c.apply(this, arguments); };
    }
    // 5) 기술 해설
    installTech();
  };

  // ---- 기술 해설 ----
  let techA = null, techTimer = 0;
  const techStop = () => {
    clearInterval(techTimer); techTimer = 0;
    if (techA) { try { techA.pause(); } catch (e) {} techA = null; }
    const c = document.getElementById('n6card'); if (c) c.remove();
  };
  const capStyle = 'position:absolute;left:8px;right:8px;bottom:12px;text-align:center;color:#fff;font:700 15px/1.4 "Malgun Gothic","Gowun Batang",sans-serif;text-shadow:0 0 3px #000,0 0 6px #000,1px 1px 2px #000;pointer-events:none';
  const startTech = (id, box, v) => {
    techStop();
    if (typeof box === 'function') box = box();          // 해설 카드는 앞 것을 지운 뒤에 만든다
    const T = N6.idx.t[id];
    const a = playVo(src('t', id)); if (!a) return;
    techA = a;
    const cap = document.createElement('div'); cap.className = 'n6cap'; cap.style.cssText = capStyle;
    box.appendChild(cap);
    if (v) { v.loop = true; v.muted = true; }      // 영상이 해설보다 짧으면 해설이 끝날 때까지 되풀이
    techTimer = setInterval(() => {
      if (!techA || a.ended) {
        clearInterval(techTimer); techTimer = 0;
        if (v) v.loop = false;
        const c = document.getElementById('n6card');
        if (c) setTimeout(() => { if (!techA || techA === a) { const cc = document.getElementById('n6card'); if (cc) cc.remove(); } }, TECH_CARD_EXTRA_MS);
        cap.textContent = '';
        return;
      }
      const t = a.currentTime; let s = '';
      if (T && T.c) for (const c of T.c) { if (t >= c[0] && t < c[1]) { s = c[2]; break; } }
      if (cap.textContent !== s) cap.textContent = s;
    }, 100);
  };
  const techCard = (id) => {
    const t = (typeof TECH !== 'undefined' && TECH[id]) || { n: id };
    const d = document.createElement('div'); d.id = 'n6card';
    d.style.cssText = 'position:fixed;right:24px;bottom:24px;width:min(520px,44vw);min-height:150px;z-index:9000;background:linear-gradient(#2b1a10f2,#1d140cf2);border:2px solid #b0773a;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.6);overflow:hidden;color:#f3e7cc;font-family:"Gowun Batang",serif';
    d.innerHTML = `<div style="padding:12px 16px 4px;font-size:20px;font-weight:700;color:#e6c98a"></div><button style="position:absolute;right:8px;top:6px;background:none;border:0;color:#e6c98a;font-size:20px;cursor:pointer">×</button><div style="position:relative;height:96px"></div>`;
    d.firstChild.textContent = t.n || id;
    d.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); techStop(); });
    document.body.appendChild(d);
    return d.lastChild;
  };
  const installTech = () => {
    if (typeof techVidShow === 'function') {
      const _tv = techVidShow;
      techVidShow = function (id) {
        const r = _tv.apply(this, arguments);
        try {
          if (!id || /^do_/.test(id)) return r;      // 무예·도술 영상은 해설 없음
          N6.p.then(() => {
            if (!has('t', id)) return;
            const o = document.getElementById('techvid');
            const v = o ? o.querySelector('video') : null;
            if (o && v) startTech(id, o, v);
            else startTech(id, () => techCard(id), null);
          });
        } catch (e) { console.error(e); }
        return r;
      };
    }
    if (typeof techVidClose === 'function') {
      const _tc = techVidClose;
      techVidClose = function () { try { techStop(); } catch (e) {} return _tc.apply(this, arguments); };
    }
  };

  if (document.readyState === 'complete') install();
  else window.addEventListener('load', install, { once: true });
})();
