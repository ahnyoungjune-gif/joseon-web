/* 전투 키 설정 (2026-11-20, 사용자 요청)
   - 기본: 멈춤 = Space · 느리게 = ← · 조금 빠르게 = → · 점프·타기/내리기 = C  (예전 End · Del · PgDn 도 그대로 된다)
   - 오른쪽 메뉴의 「전투 시작」 바로 위 「전투 키 설정」 단추 → 단축키 바꾸기 + 멈춤·느리게·조금 빠르게를 바로 누르는 단추
   - 바꾼 키는 이 컴퓨터에 저장된다(localStorage arena_keys) */
(function () {
  'use strict';
  const STORE_KEY = 'arena_keys';
  const JUMP_CODE = 'Space';                 // 본 코드가 점프·타기/내리기로 읽는 키 (다른 키를 눌러도 이 키로 바꿔 넘긴다)
  const DEFAULTS = { pause: 'Space', slow: 'ArrowLeft', fast: 'ArrowRight', jump: 'KeyC' };
  const ACTIONS = [['pause', '멈춤 / 다시 싸움'], ['slow', '느리게 켜고 끄기'], ['fast', '조금 빠르게'], ['jump', '점프 · 탈것 타기/내리기']];
  // 다른 일에 쓰는 키는 고르지 못하게 한다
  const RESERVED = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyZ', 'KeyR', 'KeyF', 'KeyV', 'KeyG', 'KeyI', 'Digit1', 'Digit2', 'Tab', 'Escape', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight']);
  const NAMES = { Space: 'Space', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', PageDown: 'PgDn', PageUp: 'PgUp', Delete: 'Del', Insert: 'Ins', Enter: 'Enter', Backspace: 'Backspace' };
  const keyName = c => NAMES[c] || (c || '').replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ');
  const el = id => document.getElementById(id);

  let bind = Object.assign({}, DEFAULTS);
  try { const j = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); if (j) for (const k in DEFAULTS) if (typeof j[k] === 'string' && j[k] && !RESERVED.has(j[k])) bind[k] = j[k]; } catch (e) { }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(bind)); } catch (e) { } };

  let waiting = null;      // 키를 새로 받는 중인 동작
  let synthetic = false;   // 내가 만들어 보낸 Space 인지
  const isTyping = t => t && ((t.tagName === 'INPUT' && t.type !== 'checkbox' && t.type !== 'range') || t.tagName === 'TEXTAREA');
  function sendJump(type) { synthetic = true; try { window.dispatchEvent(new KeyboardEvent(type, { code: JUMP_CODE, key: ' ', bubbles: true })); } finally { synthetic = false; } }
  function act(a) {
    if (a === 'pause') { if (typeof togglePause === 'function') togglePause(); }
    else if (a === 'slow') { const b = el('b_slow'); if (b) b.click(); }
    else if (a === 'fast') { if (typeof setSpd === 'function') setSpd(1); }
  }
  // 창(window)에서 먼저 잡는다(capture) → 본 코드의 키 처리보다 앞선다
  addEventListener('keydown', e => {
    if (synthetic) return;
    if (waiting) {      // 새 키 받기
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.code === 'Escape') { waiting = null; render(); return; }
      if (RESERVED.has(e.code)) { note(`${keyName(e.code)} 키는 다른 일에 쓰고 있어 고를 수 없다`); return; }
      for (const k in bind) if (k !== waiting && bind[k] === e.code) bind[k] = bind[waiting];   // 겹치면 서로 바꾼다
      bind[waiting] = e.code; waiting = null; save(); render(); foot(); return;
    }
    if (isTyping(e.target)) return;
    const a = Object.keys(bind).find(k => bind[k] === e.code);
    if (!a) { if (e.code === JUMP_CODE) { e.preventDefault(); e.stopImmediatePropagation(); } return; }   // Space 가 아무 동작도 아니면 삼킨다
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.target && e.target.blur && (e.target.tagName === 'BUTTON' || e.target.tagName === 'SELECT')) e.target.blur();
    if (a === 'jump') { if (!e.repeat) sendJump('keydown'); return; }
    if (!e.repeat) act(a);
  }, true);
  addEventListener('keyup', e => {
    if (synthetic) return;
    const a = Object.keys(bind).find(k => bind[k] === e.code);
    if (a === 'jump') { e.stopImmediatePropagation(); sendJump('keyup'); }
    else if (a || e.code === JUMP_CODE) e.stopImmediatePropagation();
  }, true);

  // ----- 화면 -----
  const st = document.createElement('style');
  st.textContent = '#keydlg .krow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0}' +
    '#keydlg .krow span{flex:1}#keydlg .kbtn{min-width:96px}#keydlg .kbtn.wait{outline:2px solid var(--gold)}' +
    '#keydlg .quick{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}#keydlg .note{min-height:1.4em;font-size:13px;opacity:.85}' +
    '#b_keys{width:100%;margin-bottom:8px}';
  document.head.appendChild(st);
  const dlg = document.createElement('div'); dlg.className = 'dlg'; dlg.id = 'keydlg'; dlg.hidden = true;
  dlg.innerHTML = '<div class="box"><button class="x" aria-label="닫기">✕</button><h3>전투 키 설정</h3>' +
    '<div class="quick"><button data-q="pause">멈춤</button><button data-q="slow">느리게</button><button data-q="fast">조금 빠르게</button><button data-q="normal">보통 속도</button></div>' +
    '<div class="rows"></div><p class="note"></p><div class="quick"><button data-q="reset">기본값으로</button></div></div>';
  document.body.appendChild(dlg);
  function note(t) { dlg.querySelector('.note').textContent = t || ''; }
  function render() {
    dlg.querySelector('.rows').innerHTML = ACTIONS.map(([k, n]) =>
      `<div class="krow"><span>${n}</span><button class="kbtn${waiting === k ? ' wait' : ''}" data-k="${k}">${waiting === k ? '키를 누르세요…' : keyName(bind[k])}</button></div>`).join('');
    note(waiting ? '바꿀 키를 누르세요 (Esc = 그만두기)' : '단추를 누른 뒤 새 키를 누르면 바뀐다');
  }
  function foot() {   // 화면 아래 도움말 줄의 키 이름을 지금 설정에 맞춘다
    const f = document.querySelector('.hud.foot'); if (!f) return;
    if (!f.dataset.base) f.dataset.base = f.textContent;
    f.textContent = f.dataset.base.replace('Space 점프', `${keyName(bind.jump)} 점프`)
      .replace('End 멈춤 · Del 느리게 · PgDn 빠르게', `${keyName(bind.pause)} 멈춤 · ${keyName(bind.slow)} 느리게 · ${keyName(bind.fast)} 조금 빠르게`);
  }
  dlg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) { if (e.target === dlg) { waiting = null; dlg.hidden = true; } return; }
    if (b.classList.contains('x')) { waiting = null; dlg.hidden = true; return; }
    if (b.dataset.k) { waiting = b.dataset.k; render(); return; }
    const q = b.dataset.q;
    if (q === 'reset') { bind = Object.assign({}, DEFAULTS); waiting = null; save(); render(); foot(); }
    else if (q === 'normal') { try { if (typeof SPD !== 'undefined') { SPD = 1; } if (typeof slow !== 'undefined' && slow) el('b_slow').click(); if (typeof flash === 'function') flash('전투 속도 ×1'); } catch (er) { } }
    else act(q);
  });
  const open = document.createElement('button'); open.id = 'b_keys'; open.textContent = '전투 키 설정';
  open.addEventListener('click', () => { waiting = null; render(); dlg.hidden = false; });
  const start = el('b_start'); if (start && start.parentNode) start.parentNode.insertBefore(open, start);   // 「전투 시작」 바로 위
  foot();
  // 멈춤 알림 글의 키 이름도 맞춘다
  if (typeof togglePause === 'function') {
    const _tp = togglePause;
    togglePause = function () { const r = _tp.apply(this, arguments); try { if (paused && typeof flash === 'function') flash(`멈춤 (${keyName(bind.pause)} 키로 다시)`); } catch (e) { } return r; };
  }
})();
