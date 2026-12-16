/* ==== bangja_chat1214.js (12/14) 방자·방년이에게 말 걸기 — 글자 입력창 ====
   「말 걸기」 단추 → 입력창. Enter → BangjaAgent.run({cmd:'chat',args:{text}}) (bangja_agent1213.js 1213c).
   2단계(음성조작 이용권·주 1시간 무료 체험 포함: BangjaAgent.tier() >= 2)이고 게임 화면일 때만 보임.
   대답은 기존 알림 말풍선(speakT). 창이 열려 있으면 알림이 밀리므로 입력창 위에도 같은 말을 한 줄 보여 줌.
   글 이름표는 bangja_agent1213.js 의 TXT(26개 언어). 소리 내지 않음. */
(function () {
  'use strict';
  const A = window.BangjaAgent; if (!A || !A.label) { console.warn('[bangja_chat1214] BangjaAgent 없음'); return; }
  const $ = s => document.querySelector(s), shown = e => !!e && !e.hidden && e.offsetParent !== null;
  const st = document.createElement('style');
  st.textContent = `
    #bjchat{position:fixed;right:14px;bottom:90px;z-index:31;width:min(320px,calc(100vw - 24px));display:flex;flex-direction:column;align-items:flex-end;gap:6px;font-family:"Gowun Batang",serif;pointer-events:none}
    #bjchat[hidden],#bjchat [hidden]{display:none}
    #bjchat>*{pointer-events:auto}
    #bjchat button{background:#3b2a1d;color:#f3e7c9;border:1px solid #c9a24a;border-radius:6px;padding:8px 12px;font:700 14px "Gowun Batang",serif;cursor:pointer;white-space:nowrap}
    #bjchat form{display:flex;gap:6px;width:100%;margin:0}
    #bjchat input{flex:1;min-width:0;padding:8px 10px;border-radius:6px;border:1px solid #8a6a3a;background:#1d140c;color:#f3e7c9;font:16px "Gowun Batang",serif}
    #bjchat-say{max-width:100%;box-sizing:border-box;background:rgba(34,22,14,.94);color:#f3e7c9;border:1px solid #c9a24a;border-radius:8px;padding:7px 10px;font-size:14px;line-height:1.4}`;
  document.head.appendChild(st);

  const box = document.createElement('div'); box.id = 'bjchat'; box.hidden = true;
  box.innerHTML = '<div id="bjchat-say" role="status" hidden></div><form hidden><input type="text" maxlength="80" autocomplete="off" enterkeyhint="send"><button type="button" data-x>✕</button></form><button type="button" id="bjchat-open"></button>';
  document.body.appendChild(box);
  const say = box.querySelector('#bjchat-say'), form = box.querySelector('form'), inp = box.querySelector('input'), open = box.querySelector('#bjchat-open');
  const name = () => A.get('names.' + (A.get('companion') || 'bangja'));

  let waiting = 0, hideT = 0;
  function toggle(on) { form.hidden = !on; open.hidden = on; if (on) inp.focus(); else { say.hidden = true; inp.blur(); } }
  async function send() {
    const text = inp.value.trim(); if (!text) return; inp.value = '';
    waiting++; try { await A.run({ cmd: 'chat', args: { text } }); } finally { waiting--; }
  }
  // 말하는 즉시 보여 줌(길 떠나기는 run 이 도착 뒤에야 끝남). 자동 진행의 혼잣말은 받지 않음
  window.addEventListener('bangja:say', e => {
    if (!waiting || form.hidden) return; say.textContent = name() + ': ' + e.detail.text; say.hidden = false;
    clearTimeout(hideT); hideT = setTimeout(() => { say.hidden = true; }, 8000);
  });
  open.addEventListener('click', () => toggle(true));
  box.querySelector('[data-x]').addEventListener('click', () => toggle(false));
  form.addEventListener('submit', e => e.preventDefault());
  inp.addEventListener('keydown', e => {
    e.stopPropagation();   // 게임 단축키·말풍선 넘기기로 새지 않게
    if (e.isComposing || e.keyCode === 229) return;   // 한글 조합을 끝내는 Enter 는 보내기가 아님
    if (e.key === 'Enter') { e.preventDefault(); send(); } else if (e.key === 'Escape') toggle(false);
  });
  // 단계·화면에 맞춰 보이기. 자리: 오른쪽 아래, 대화 상자(#msg) > (겹치면) 마을 단추 줄 > 아이콘 줄 바로 위
  function sync() {
    const on = shown($('#game')) && !shown($('#battle')) && !shown($('#ending')) && A.tier() >= 2;
    if (box.hidden === on) box.hidden = !on; if (!on) return;
    const l = A.label('chat'); if (open.textContent !== l) { open.textContent = l; inp.placeholder = A.label('chat_ph'); inp.setAttribute('aria-label', l); }
    const act = $('#town-act-bar'), wide = Math.min(320, innerWidth - 24) + 22, under = shown($('#msg')) ? $('#msg') : act && act.offsetHeight && act.getBoundingClientRect().right > innerWidth - wide ? act : $('#ib1209');
    const r = under && under.getBoundingClientRect(), up = r && r.height ? Math.round(innerHeight - r.top + 8) + 'px' : '';
    if (box.style.bottom !== up) box.style.bottom = up;
  }
  setInterval(() => { try { sync(); } catch (e) { } }, 300);
  window.BangjaChat = { version: 'bc1214a', toggle, send };
})();
