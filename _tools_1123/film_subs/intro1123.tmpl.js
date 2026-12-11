/* 1123 사용자: 주인공 설정 뒤 내레이션 대신 시작 영상(video/film/cinematic.mp4)을 보여 준다.
   영상은 자막·제목 없는 깨끗한 판 하나 — 고른 언어의 자막·제목을 이 스크립트가 위에 얹는다(18개 언어, 파일 하나).
   game*.js 의 intro() 가 FILM1123() 을 기다렸다가, 영상이 제대로 돌았으면 옛 내레이션 세 줄을 건너뛴다.
   (이 파일은 _tools_1123/film_subs/deploy_film.py 가 만든다 — 직접 고치지 말 것) */
(function () {
  'use strict';
  const FILM_SRC = 'video/film/cinematic.mp4';
  const TIMES = __TIMES__;           // { total, title, subs:[[시작초, 끝초, 줄키]] }
  // 1127: 영어는 영어 음성판(영상 길이·자막 시각이 다름). 없는 언어는 한국어 음성판 + 그 언어 자막
  const FILMS = { en: { src: 'video/film/cinematic_en.mp4', times: __TIMES_EN__ } };
  const TEXT = __TEXT__;             // { 언어: { 줄키: 자막 } }
  const TITLE = __TITLE__;           // { 언어: 끝 제목 }
  const SKIP = __SKIP__;             // { 언어: 건너뛰기 글 }
  const FILM_VOL = 0.85;             // 영상 소리 크기 (게임 소리 끔이면 0)
  const SKIP_SHOW_SEC = 1.5;         // 이 시간 뒤부터 건너뛰기 단추를 보인다
  const LOAD_TIMEOUT_MS = 8000;      // 영상을 못 읽으면 옛 내레이션으로

  function curLang() {
    for (const s of document.scripts) { const m = (s.src || '').match(/game_([A-Za-z-]+)\.js/); if (m) return m[1]; }
    return 'ko';
  }
  const TITLE_TOP = '24%';                          // 1125: 영상 속 제목 자리와 같게(화면 높이 24%, 주인공 머리 위)
  const TITLE_IMG = 'img/film_title_ko.png';        // 1125: 금빛 붓글씨 제목 그림(mk_title_1125.py)
  const TITLE_IMG_W = 'min(61.5vw,1180px)';
  const TITLE_TXT_CSS = "display:inline-block;font-family:'Noto Serif KR','Noto Serif',serif;font-weight:900;font-size:clamp(30px,6vw,96px);letter-spacing:.04em;"
    + 'background:linear-gradient(180deg,#fff6d6 0%,#f0d496 38%,#d6aa60 55%,#be8c46 75%,#ebc887 100%);-webkit-background-clip:text;background-clip:text;color:transparent;'
    + '-webkit-text-stroke:2px #34200e;filter:drop-shadow(0 5px 6px rgba(20,10,4,.85)) drop-shadow(0 0 14px rgba(255,200,120,.25))';
  function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  window.FILM1123 = function () {
    return new Promise(resolve => {
      const L = TEXT[curLang()] ? curLang() : 'ko';
      const F = FILMS[L] || { src: FILM_SRC, times: TIMES };
      const rtl = L === 'ar';
      const box = document.createElement('div');
      box.id = 'film1123';
      box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;cursor:default';
      box.innerHTML = '<video playsinline preload="auto" style="width:100%;height:100%;object-fit:contain;background:#000"></video>'
        + '<div class="f-sub" dir="' + (rtl ? 'rtl' : 'ltr') + '" style="position:absolute;left:8%;right:8%;bottom:7%;text-align:center;color:#f6f2ea;font-size:clamp(16px,2.6vw,34px);font-weight:700;line-height:1.45;text-shadow:0 2px 4px #000,0 0 12px #000;pointer-events:none;opacity:0;transition:opacity .35s"></div>'
        // 1125: 끝 제목 = 첫 화면(L-6)처럼 금빛 붓글씨. 한국어는 그림(img/film_title_ko.png), 다른 언어는 같은 색 글자
        + '<div class="f-title" dir="' + (rtl ? 'rtl' : 'ltr') + '" style="position:absolute;left:0;right:0;top:' + TITLE_TOP + ';transform:translateY(-50%);text-align:center;pointer-events:none;opacity:0;transition:opacity .9s"></div>'
        + '<button class="f-skip" style="position:absolute;right:2.5%;bottom:4%;padding:.5em 1.1em;font-size:clamp(13px,1.4vw,18px);color:#f1e6cc;background:rgba(20,12,6,.55);border:1px solid rgba(241,230,204,.5);border-radius:6px;cursor:pointer;opacity:0;transition:opacity .4s">' + esc(SKIP[L] || SKIP.en) + ' ▶▶</button>';
      document.body.appendChild(box);
      const v = box.querySelector('video'), sub = box.querySelector('.f-sub'), ttl = box.querySelector('.f-title'), skip = box.querySelector('.f-skip');
      const aud = (typeof AUD !== 'undefined') ? AUD : null;
      const soundOn = !aud || aud.on !== false;
      try { if (aud && aud.cur) aud.cur.pause(); if (aud && aud.voiceEl) aud.voiceEl.pause(); } catch (e) { }
      v.volume = soundOn ? FILM_VOL : 0; v.muted = !soundOn;
      let done = false, played = false, curKey = null;
      function finish(ok) {
        if (done) return; done = true;
        document.removeEventListener('keydown', onKey, true);
        try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { }
        box.remove();
        try { if (aud && aud.on && aud.want) aud.bgm(aud.want, true); } catch (e) { }
        resolve(ok);
      }
      function onKey(e) { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); finish(true); } }
      document.addEventListener('keydown', onKey, true);
      skip.addEventListener('click', e => { e.stopPropagation(); finish(true); });
      v.addEventListener('timeupdate', () => {
        const t = v.currentTime;
        if (t > SKIP_SHOW_SEC) skip.style.opacity = '1';
        const s = F.times.subs.find(x => t >= x[0] && t < x[1]);
        const k = s ? s[2] : null;
        if (k !== curKey) { curKey = k; if (k) { sub.textContent = (TEXT[L] && TEXT[L][k]) || TEXT.ko[k] || ''; sub.style.opacity = '1'; } else sub.style.opacity = '0'; }
        if (t >= F.times.title && !ttl.dataset.on) {
          ttl.dataset.on = '1';
          if (L === 'ko') ttl.innerHTML = '<img src="' + TITLE_IMG + '" alt="" style="width:' + TITLE_IMG_W + ';height:auto;filter:drop-shadow(0 4px 10px rgba(0,0,0,.6))">';
          else { const sp = document.createElement('span'); sp.textContent = TITLE[L] || TITLE.ko; sp.style.cssText = TITLE_TXT_CSS; ttl.appendChild(sp); }
          ttl.style.opacity = '1';
        }
      });
      v.addEventListener('playing', () => { played = true; });
      v.addEventListener('ended', () => finish(true));
      v.addEventListener('error', () => finish(played));
      setTimeout(() => { if (!played) finish(false); }, LOAD_TIMEOUT_MS);
      v.src = F.src;
      const p = v.play();
      if (p && p.catch) p.catch(() => {   // 자동 재생 막힘(소리 있는 영상): 소리 끄고 다시, 그래도 안 되면 옛 내레이션
        v.muted = true; v.play().catch(() => finish(false));
      });
    });
  };
})();
