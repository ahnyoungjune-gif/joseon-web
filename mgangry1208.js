/* ==== mgangry1208.js — 설계7 12/08 사용자 「방해가 성공하면 상대가 화를 내는 걸 효과음으로 넣어 줘」: 모든 미니게임 공통 틀
   MGAngry.play(portraitEl, gender)  — DOM 초상(img·div·canvas 아무거나): 붉어짐·흔들림·💢 + 투덜거림 소리(말 없는 「으으!」「에잇!」 — 언어 상관없음)
   MGAngry.sound(gender)             — 소리만 (gender 'm' | 'f')
   MGAngry.canvas(ctx, x, y, w, h, k) — 캔버스에 그린 초상 위 효과(k = 0~1 진행, 1 이상이면 안 그림) · MGAngry.shake(k) = 흔들림 px
   소리 파일: snd/angry1208/ 의 FILES 목록(남 m·여 f 각 3~4개 — 설계4 Chatterbox 무언 투덜거림 생성 대기). 목록이 비면 기존 효과음 hurt 로 대신.
   게임 소리 설정을 따른다(AUD.play 가 AUD.on 확인, 크기 SND.vol.sfx). 시험은 소리 0. */
(function () {
  'use strict';
  const FILES = { m: [], f: [] };   // 파일이 오면 이름만 채운다 예) m: ['m1.mp3', 'm2.mp3', 'm3.mp3']
  const DUR_MS = 900, FALLBACK = 'hurt';
  let styled = false;
  function css() {
    if (styled) return; styled = true;
    const st = document.createElement('style');
    st.textContent = '@keyframes mgang1208{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px) rotate(-2deg)}40%{transform:translateX(5px) rotate(2deg)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}'
      + '.mgang1208{animation:mgang1208 .45s 2;filter:sepia(.6) saturate(3) hue-rotate(-30deg) brightness(1.05)!important}'
      + '.mgang1208-mark{position:absolute;right:-6px;top:-12px;font-size:28px;line-height:1;pointer-events:none;animation:mgang1208 .45s 2;z-index:5}';
    document.head.appendChild(st);
  }
  function sound(g) {
    try {
      if (typeof AUD === 'undefined' || !AUD.play) return;
      const L = FILES[g === 'f' ? 'f' : 'm'], vol = (typeof SND !== 'undefined' && SND.vol && SND.vol.sfx != null) ? SND.vol.sfx : 1;
      if (L.length) AUD.play('snd/angry1208/' + L[Math.floor(Math.random() * L.length)], vol);
      else if (typeof sfx === 'function') sfx(FALLBACK);
    } catch (e) {}
  }
  function play(el, g) {
    sound(g); if (!el) return; css();
    el.classList.remove('mgang1208'); void el.offsetWidth; el.classList.add('mgang1208');
    let mk = null; const host = el.parentElement;
    if (host) { if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; mk = document.createElement('div'); mk.className = 'mgang1208-mark'; mk.textContent = '💢'; host.appendChild(mk); }
    setTimeout(() => { el.classList.remove('mgang1208'); if (mk) mk.remove(); }, DUR_MS);
  }
  function canvas(ctx, x, y, w, h, k) {
    if (!(k >= 0 && k < 1)) return;
    ctx.save(); ctx.globalAlpha = 0.45 * (1 - k); ctx.fillStyle = '#e53935'; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.save(); ctx.globalAlpha = 1 - 0.6 * k; ctx.font = Math.round(w * 0.34) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💢', x + w * 0.82, y + h * 0.12); ctx.restore();
  }
  const shake = k => (k >= 0 && k < 1 ? Math.sin(k * 40) * 6 * (1 - k) : 0);
  window.MGAngry = { play, sound, canvas, shake, FILES, DUR_MS };
})();
