/* ==== msgcenter1126.js (11/26 사용자): 「게임 중간에 나오는 메시지는 모두 화면 정중앙에. 화면 밑에 뜨면 집중력이 소모된다」
   - 대사·안내 상자(#msg)를 놀이 화면 한가운데로 (고르기 창 m23-ask 와 같은 자리)
   - 잠깐 뜨는 알림(#toast)도 한가운데. 대사 상자가 떠 있으면 그 위로 비켜 선다. */
(function () {
'use strict';
const MSG_W = 'min(760px, 88%)';      // 대사 상자 너비
const TOAST_LIFT = 120;               // 대사 상자가 떠 있을 때 알림을 위로 올리는 거리(px)
const css = `
#msg:not(.m23-ask){position:absolute!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;
  transform:translate(-50%,-50%)!important;width:${MSG_W}!important;max-height:80%;overflow:auto;z-index:59!important;
  box-shadow:0 18px 60px rgba(0,0,0,.65)!important}
#toast{top:50%!important;transform:translate(-50%,-50%)!important;z-index:60!important;font-size:15px!important;padding:10px 20px!important}
body.msg-on #toast{top:calc(50% - ${TOAST_LIFT}px)!important}
/* 12/11 지도발견4: infohub1209 의 「html body #toast{오른쪽 아래}」가 모든 언어에 걸려 영어판 등은 알림이 오른쪽 아래로 갔다
   (한국어판만 landmark1210.js 가 글자 칸에 직접 가운데를 박아 가운데였음). 더 센 선택자로 모든 언어 같은 자리·같은 크기. */
html body #toast#toast{position:fixed!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;inset:50% auto auto 50%!important;
  transform:translate(-50%,-50%)!important;width:max-content!important;height:auto!important;min-height:0!important;max-width:min(84vw,760px)!important;min-width:min(64vw,280px)!important;
  max-height:none!important;overflow:visible!important;box-sizing:border-box!important;font-size:15px!important;line-height:1.5!important;padding:10px 20px!important;
  text-align:center!important;white-space:pre-line!important;word-break:keep-all!important;overflow-wrap:break-word!important;z-index:9500!important}
html body.msg-on #toast#toast{top:calc(50% - ${TOAST_LIFT}px)!important;inset:calc(50% - ${TOAST_LIFT}px) auto auto 50%!important}`;
function add() { if (document.getElementById('msgc1126')) return; const s = document.createElement('style'); s.id = 'msgc1126'; s.textContent = css; document.head.appendChild(s); }
function watch() {
  const m = document.getElementById('msg'); if (!m) return false;
  const f = () => document.body.classList.toggle('msg-on', !m.hidden);
  new MutationObserver(f).observe(m, { attributes: true, attributeFilter: ['hidden', 'class'] }); f(); return true;
}
add(); if (!watch()) { let n = 0; const t = setInterval(() => { if (watch() || ++n > 40) clearInterval(t); }, 250); }
})();
