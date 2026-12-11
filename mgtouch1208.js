/* ==== mgtouch1208.js — 설계7 12/08 사용자 「안드로이드판에서는 핸드폰에서만 되는 키로」: 미니게임 손가락 조작 공통 틀
   터치 기기(pointer:coarse 또는 터치 가능)면 미니게임 창 아래에 큰 단추를 띄우고, 누르면 그 키를 누른 것처럼 문서에 키 사건을 보낸다(게임 코드는 그대로).
   MGTouch.show(defs, host)  defs = ['jam','block','shoot','hit','left','right','up','down'] 또는 { id, icon, key, hold, label } 목록 · host = 붙일 요소(없으면 열린 미니게임 창)
     → 지우는 함수를 돌려줌. MGTouch.hide() 로도 지움. 같은 창에 한 벌만.
   기본 뜻: jam = Space(방해) · block = B(막기) · shoot/hit = Enter(쏘기·치기, 누르는 동안 누름 유지) · left/right/up/down = 방향키(누르는 동안 유지)
   MGTouch.swipe(el, onUp, onDown)  휠 대신 위/아래 밀기 · MGTouch.halves(el, onLeft, onRight)  오른쪽 절반 두드리기 = 우클릭 대신, 두 손가락 번갈아 연타
   MGTouch.isTouch()  · 단추 글 18언어(아이콘 + 한 낱말, 괄호 없음). 마우스 화면에선 아무것도 안 함. */
(function () {
  'use strict';
  if (window.MGTouch) return;
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TX = {
    jam: '방해|Jam|妨害|干扰|干擾|Molestar|Atrapalhar|Stören|Gêner|Помеха|Phá|Ganggu|Engelle|Przeszkoda|Disturba|Завада|กวน|إزعاج|बाधा डालें|Jam|Jam|Jam|Jam|Jam|Jam|Jam',
    block: '막기|Block|防ぐ|挡住|擋住|Bloquear|Bloquear|Abwehr|Parer|Блок|Chặn|Tangkis|Kesmek|Blok|Para|Блок|กัน|صدّ|रोकें|Block|Block|Block|Block|Block|Block|Block',
    shoot: '쏘기|Shoot|撃つ|射|射|Disparar|Atirar|Schuss|Tirer|Выстрел|Bắn|Tembak|Atış|Strzał|Tira|Постріл|ยิง|إطلاق|गोली चलाएँ|Shoot|Shoot|Shoot|Shoot|Shoot|Shoot|Shoot',
    hit: '치기|Hit|打つ|击|擊|Golpe|Golpe|Schlag|Frapper|Удар|Đánh|Pukul|Vur|Uderz|Colpo|Удар|ตี|ضرب|मारें|Hit|Hit|Hit|Hit|Hit|Hit|Hit'
  };
  const DEF = {
    jam: { icon: '📣', key: ' ', code: 'Space' }, block: { icon: '🛡', key: 'b', code: 'KeyB' },
    shoot: { icon: '🎯', key: 'Enter', code: 'Enter', hold: true }, hit: { icon: '👊', key: 'Enter', code: 'Enter', hold: true },
    left: { icon: '◀', key: 'ArrowLeft', code: 'ArrowLeft', hold: true }, right: { icon: '▶', key: 'ArrowRight', code: 'ArrowRight', hold: true },
    up: { icon: '▲', key: 'ArrowUp', code: 'ArrowUp', hold: true }, down: { icon: '▼', key: 'ArrowDown', code: 'ArrowDown', hold: true }
  };
  const lang = () => { let l = ''; try { const M = window.Minigame1207; l = (M && M.lang && M.lang()) || window.LANG || ''; } catch (e) {} return LANGS.indexOf(l) >= 0 ? l : (l ? 'en' : 'ko'); };
  const T = k => { const a = String(TX[k] || '').split('|'); return a[LANGS.indexOf(lang())] || a[1] || a[0] || ''; };
  function isTouch() { try { if (window.__mgTouchForce) return true; return matchMedia('(pointer:coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0); } catch (e) { return false; } }
  function key(type, d) { try { document.dispatchEvent(new KeyboardEvent(type, { key: d.key, code: d.code, bubbles: true, cancelable: true })); } catch (e) {} }
  let cur = null;
  function hide() { if (cur) { try { cur.remove(); } catch (e) {} cur = null; } }
  function show(defs, host) {
    if (!isTouch()) return () => {};
    hide();
    host = host || document.querySelector('.mg1207 .mg-body') || document.querySelector('.mg1207') || document.body;
    const bar = document.createElement('div'); bar.className = 'mgtouch1208';
    bar.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:8px 0 2px;user-select:none;-webkit-user-select:none;touch-action:none';
    (defs || []).forEach(x => {
      const d = typeof x === 'string' ? Object.assign({ id: x }, DEF[x]) : Object.assign({}, DEF[x.id] || {}, x);
      const b = document.createElement('button'); b.type = 'button';
      const lab = d.label != null ? d.label : (TX[d.id] ? T(d.id) : '');
      b.textContent = d.icon + (lab ? ' ' + lab : '');
      b.style.cssText = 'min-width:84px;min-height:64px;padding:8px 14px;font-size:22px;font-weight:bold;border-radius:14px;border:3px solid #f3d27a;background:#5a2410;color:#ffe9b0;touch-action:none;font-family:inherit';
      let down = false;
      const on = e => { e.preventDefault(); e.stopPropagation(); if (down) return; down = true; b.style.background = '#8a3a1a'; key('keydown', d); if (!d.hold) { key('keyup', d); } };
      const off = e => { if (e) { e.preventDefault(); e.stopPropagation(); } if (!down) return; down = false; b.style.background = '#5a2410'; if (d.hold) key('keyup', d); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
      b.addEventListener('contextmenu', e => e.preventDefault());
      bar.appendChild(b);
    });
    host.appendChild(bar); cur = bar;
    const mo = new MutationObserver(() => { if (!document.body.contains(host)) { hide(); mo.disconnect(); } }); mo.observe(document.body, { childList: true, subtree: true });
    return () => { if (cur === bar) hide(); mo.disconnect(); };
  }
  function swipe(el, onUp, onDown, min) {
    let y0 = null; min = min || 30;
    const s = e => { y0 = e.clientY; }, m = e => { if (y0 == null) return; const dy = e.clientY - y0; if (dy <= -min) { y0 = e.clientY; onUp && onUp(); } else if (dy >= min) { y0 = e.clientY; onDown && onDown(); } }, u = () => { y0 = null; };
    el.addEventListener('pointerdown', s); el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u);
    return () => { el.removeEventListener('pointerdown', s); el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); el.removeEventListener('pointercancel', u); };
  }
  function halves(el, onLeft, onRight) {
    const f = e => { if (e.pointerType !== 'touch') return; const r = el.getBoundingClientRect(); (e.clientX - r.left < r.width / 2 ? onLeft : onRight) && (e.clientX - r.left < r.width / 2 ? onLeft() : onRight()); };
    el.addEventListener('pointerdown', f); return () => el.removeEventListener('pointerdown', f);
  }
  window.MGTouch = { isTouch, show, hide, swipe, halves, TX, DEF };
})();
