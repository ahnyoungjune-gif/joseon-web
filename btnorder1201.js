/* btnorder1201.js — 오너 1201 버튼 방향 규칙: 확정(다음·확인·시작·예·구매)=오른쪽, 취소(돌아가기·이전·취소·아니오·닫기·그만둔다)=왼쪽.
   게임 코드는 안 고치고 CSS order 와 클래스만 붙인다. 대상: 말풍선 선택지(ask), 설정 초기화·새로 시작 확인창, 노선 바꾸기 창. */
(function(){
'use strict';
const css=document.createElement('style');
css.textContent='.msg-choices .choice.cancel{order:-1}'+
'#win .menu-list:has(#rs-no),#win .menu-list:has(#ng-no),#win .acts:has(#rt-back){display:flex!important;flex-direction:row!important;flex-wrap:nowrap;justify-content:space-between;align-items:stretch;gap:8px}#win .menu-list:has(#rs-no)>.act,#win .menu-list:has(#ng-no)>.act,#win .acts:has(#rt-back)>.act{flex:1 1 0;width:auto;min-width:0}'+
'#win #rs-no,#win #ng-no,#win #rt-back{order:-1}#win #ng-yes,#win #rs-yes,#win #rt-ok{order:1}';
document.head.appendChild(css);
const CANCEL=/^(그만둔다|그만|취소|아니오|아니|돌아가기|돌아간다|닫기|닫는다|이전|뒤로|나가기|안 ?한다|Cancel|Back|Close|No)(?![A-Za-z가-힣])/;
function tag(box){box.querySelectorAll('.choice').forEach(b=>{const t=(b.firstChild&&b.firstChild.textContent||b.textContent||'').trim();b.classList.toggle('cancel',CANCEL.test(t));});}
function start(){const ch=document.getElementById('msgchoices');if(!ch)return;new MutationObserver(()=>tag(ch)).observe(ch,{childList:true});tag(ch);}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else start();
})();
