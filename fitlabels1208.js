/* ==== fitlabels1208.js (12/08 설계8, 체험판 18개 언어 화면 점검): 캐릭터 만들기 여섯 단계(#m27) 의 이름표 칸이
   확정 그림 위 고정 크기라 독일어·러시아어·프랑스어 등 긴 낱말이 잘렸다(「Geschlecht」「Lebensdauer」「Обаяние」 …).
   + 아래 왼쪽 길잡이·실록 단추 겹침 풀기 + 시대 카드 설명 3줄 넘침(글자만 줄임). 칸 너비를 넘는 글만 글자 크기를 조금씩 줄인다(최소 60%). 화면 순서·구성·다른 화면(시작 메뉴·시대 고르기)은 건드리지 않는다. */
(function () {
  'use strict';
  const MIN = 0.6;
  function ownText(e) { for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true; return false; }
  // 가운데 정렬 flex 칸은 넘친 글이 양쪽으로 잘려 scrollWidth 로 안 보인다 → 실제 글 너비(Range)와 칸 안쪽 너비를 비교(변형 배율 같이 반영)
  const RG = document.createRange();
  function over(e) {
    if (e.scrollWidth > e.clientWidth + 1) return true;
    try { RG.selectNodeContents(e); const tw = RG.getBoundingClientRect().width; const r = e.getBoundingClientRect(); const k = r.width / (e.offsetWidth || r.width || 1);
      const c = getComputedStyle(e); const inner = (e.clientWidth - parseFloat(c.paddingLeft || 0) - parseFloat(c.paddingRight || 0)) * k; return tw > inner + 1; } catch (x) { return false; }
  }
  function fit(root) {
    for (const e of root.querySelectorAll('*')) {
      if (e.children.length > 2 || !ownText(e)) continue;
      if (!e.clientWidth || !over(e)) continue;
      const c = getComputedStyle(e); const base = parseFloat(e.dataset.fit8base || c.fontSize); if (!base) continue;
      e.dataset.fit8base = base;
      let fs = parseFloat(c.fontSize), k = 0;
      while (over(e) && fs > base * MIN && k++ < 14) { fs *= 0.93; e.style.fontSize = fs.toFixed(1) + 'px'; }
      e.dataset.fit8 = 'done';
    }
  }
  // 아래 왼쪽 「길잡이」 묶음(#gd1207: 길잡이·🏮·📖)이 길면(러시아어·독일어) 고정 자리의 「실록」(#ch1207)이 아이콘을 덮었다 → 겹칠 때만 실록을 오른쪽으로
  function unOverlap() {
    const g = document.getElementById('gd1207'), c = document.getElementById('ch1207'); if (!g || !c || !g.getClientRects().length || !c.getClientRects().length) return;   // 고정 위치 요소는 offsetParent 가 늘 null
    const gr = g.getBoundingClientRect(), cr = c.getBoundingClientRect();
    if (cr.left < gr.right + 4 && cr.right > gr.left && Math.abs(cr.top - gr.top) < 30) c.style.left = Math.round(gr.right + 6) + 'px';
  }
  // 시대 고르기(#m26) 카드 설명 <p> 는 3줄 자르기(line-clamp) — 긴 번역은 「…」로 끝이 잘렸다 → 넘칠 때만 글자를 줄임(최소 75%, 내용·제목은 그대로)
  function fitEra() {
    for (const p of document.querySelectorAll('.m26-era p')) {
      if (!p.clientHeight || p.scrollHeight <= p.clientHeight + 1) continue;
      const c = getComputedStyle(p); const base = parseFloat(p.dataset.fit8base || c.fontSize); p.dataset.fit8base = base;
      const H0 = +(p.dataset.fit8h || p.clientHeight); p.dataset.fit8h = H0;   // 칸 높이는 그대로(그림·제목 자리 안 바뀜)
      let fs = parseFloat(c.fontSize), k = 0;
      while (p.scrollHeight > p.clientHeight + 1 && fs > base * 0.72 && k++ < 12) {
        fs *= 0.95; const lh = fs * 1.28, lines = Math.max(3, Math.floor(H0 / lh));
        p.style.fontSize = fs.toFixed(1) + 'px'; p.style.lineHeight = lh.toFixed(1) + 'px'; p.style.webkitLineClamp = String(lines); p.style.maxHeight = H0 + 'px';
      }
    }
  }
  setInterval(() => { try { const r = document.getElementById('m27'); if (r && r.offsetParent !== null) fit(r); unOverlap(); if (document.querySelector('.m26-era')) fitEra(); } catch (e) {} }, 400);
})();
