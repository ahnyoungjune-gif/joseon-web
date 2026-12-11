/* 사건 삽화 한 장짜리 카드 (설계3d 12/09). 목각 디오라마 ev_fall_*·ev_bf_* (1280x720) 를 evCard 상자에 꽉 채워 보여 준다.
   EvPic1209.show('fall_fled'|'bf_famine'..., 글) → Promise. 글의 첫 문장은 제목, 나머지는 설명. 실패해도 게임은 계속. */
(function () {
  'use strict';
  if (window.EvPic1209) return;
  const FILES = ['fall_captured', 'fall_fled', 'fall_loyal', 'fall_rising', 'bf_coalition', 'bf_famine', 'bf_imjin', 'bf_industry', 'bf_plague', 'bf_timewarp'];
  window.EV_ATLAS = window.EV_ATLAS || {};
  FILES.forEach(k => { window.EV_ATLAS['pic_' + k] = ['S', k, 0]; });
  if (typeof window.evPic === 'function' && !window.evPic.__s1209) {
    const orig = window.evPic;
    const w2 = function (w, id) {
      const a = window.EV_ATLAS && window.EV_ATLAS[id];
      if (!a || a[0] !== 'S') return orig.apply(this, arguments);
      const el = w.querySelector('.ev-pic'); if (!el) return;
      const bx = w.querySelector('.ev-box');
      const k = Math.max(bx.clientWidth / 800, bx.clientHeight / 600) * 1.001, cw = 800 * k, ch = 600 * k;
      el.style.width = cw + 'px'; el.style.height = ch + 'px'; el.style.transform = 'translate(-50%,-50%)';
      el.style.backgroundImage = 'url(img/ev_' + a[1] + '.webp)'; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center';
    };
    w2.__s1209 = 1; window.evPic = w2; try { evPic = w2; } catch (e) {}
  }
  function split(t) {
    t = String(t || '').replace(/^[!\s]+/, '');
    const m = t.match(/^(.+?[.!?。！？])\s*(.*)$/);
    return m ? { title: m[1], brief: m[2] } : { title: t, brief: '' };
  }
  const seen = {};
  window.EvPic1209 = {
    FILES,
    show: async function (key, text, once) {
      try {
        if (FILES.indexOf(key) < 0 || typeof window.evCard !== 'function') return;
        if (once) { if (seen[key]) return; seen[key] = 1; }
        const s = split(text), y = (window.G && G.y) ? G.y + '년' + (G.m ? ' ' + G.m + '월' : '') : '';
        await window.evCard({ img: 'pic_' + key, title: s.title, brief: s.brief, date: y, snd: 'court' });
      } catch (e) { console.error(e); }
    }
  };
})();
