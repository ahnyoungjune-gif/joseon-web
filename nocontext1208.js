/* nocontext1208.js — 마스터봇 12/08 사용자: 우클릭 때 브라우저 메뉴(뒤로·새로고침·다른 이름으로 저장 등)가 안 나오게. 입력칸 안에서는 그대로(붙여넣기 등). */
(function () {
  if (window.__nocontext1208) return; window.__nocontext1208 = true;
  document.addEventListener('contextmenu', function (e) {
    var t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    e.preventDefault();
  }, true);
})();
