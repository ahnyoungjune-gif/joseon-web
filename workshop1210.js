/* workshop1210.js v2 — 공방 제조를 「부품 조립 한 판」으로 바꾼다 (안드로이드판·체험판, 2D 위에서 내려다본 작업장).
   흐름: 주문(경쟁국 기준선) → 설계도(분해도·작업대·재료) → 작업장 꾸리기(끌어다 놓기) → 가공(일꾼이 부품을 들고 걸어다님) → 조립대에서 합치기 → 납품(경쟁국과 겨루기).
   기존 craftWin 은 craftWin_old 로 남기고 ?ws=0 이면 옛 방식. 보상은 옛 개수(craftK)를 0.6~1.2배로만 움직인다.
   그림은 임시(캔버스로 그린 단순 모양). 필요한 그림 목록: 공방_그림목록_1210.md. */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.WS1210) return;
  try { if (/[?&]ws=0/.test(location.search)) return; } catch (e) {}
  const OLD = window.craftWin;
  if (typeof OLD !== 'function') return;
  window.craftWin_old = OLD;

  // ---------- 데이터 ----------
  const BENCH = {
    carp:  { n: '목공대', mat: ['소나무', '참나무', '박달나무'] },
    smith: { n: '대장간', mat: ['무쇠', '강철', '단련강'] },
    kiln:  { n: '가마',   mat: ['보통 흙', '백토', '고령토'] },
    loom:  { n: '베틀', mat: ['삼실', '무명실', '명주실'] },
    pot:   { n: '가마솥', mat: ['재와 물', '양질 재료', '최상 재료'] }
  };
  const GRADE = [{ q: 0.62, c: 1.0, n: '보통' }, { q: 0.82, c: 1.4, n: '좋음' }, { q: 1.0, c: 2.0, n: '최상' }];
  const techs = () => { try { return G.p.techs || []; } catch (e) { return []; } };
  const has = id => techs().includes(id);
  // 바퀴 방식(오너 12/10): 나무 살바퀴+쇠테 / 가죽·명주 감은 바퀴 / 고무 타이어. 승차감 ride 와 피로 fat 은 설계4 탈것 피로도와 맞춘다.
  // 근거: 쇠테를 달궈 씌워 식히면 조여지는 쇠테 바퀴는 수레 바퀴의 오래된 방식. 날가죽을 물에 불려 감아 마르며 조이는 방법(쇠가죽 테)은 널리 알려진 임시 방식이나 조선 수레에 쓰였다는 직접 문헌은 못 찾음 → [게임 가정]. 고무 타이어는 19세기 후반 공기·고체 타이어(수입품).
  const WHEEL = { solid: { id: 'solid', n: '통바퀴(나무)', ride: 20, fat: 1.15, dur: 0 }, spoke: { id: 'spoke', n: '나무 살바퀴', ride: 25, fat: 1.15, dur: 0 }, iron: { id: 'iron', n: '나무 살바퀴+쇠테', ride: 40, fat: 1.0, dur: 8 }, wrap: { id: 'wrap', n: '가죽·명주 감은 바퀴', ride: 65, fat: 0.75, dur: -12 }, tire: { id: 'tire', n: '고무 타이어', ride: 90, fat: 0.5, dur: 2 } };
  let WOPT = null;
  const wheelOpts = () => { const o = []; if (has('furnace')) o.push('iron'); o.push(has('road') ? 'spoke' : 'solid'); if (has('road')) o.push('wrap'); if (has('industry')) o.push('tire'); return [...new Set(o)]; };
  const wheelKind = () => WOPT || (has('industry') ? 'tire' : has('furnace') ? 'iron' : has('road') ? 'spoke' : 'solid');
  const wheelName = () => ({ tire: '고무 타이어 바퀴', iron: '쇠테 살바퀴', spoke: '살바퀴', solid: '통바퀴' })[wheelKind()];
  const wheelBench = () => 'carp';

  function catOf(t) {
    const s = (t.prod ? t.prod.n : '') + ' ' + t.id;
    // [12/11 정정] 바퀴 달린 탈것만 'ride': 옛 식은 증기·배·함 글자 때문에 증기 펌프·수경 재배기·배합 사료·배양육·잠수함이 수레 부품표로 갔다
    if (/약과|냉면|라면/.test(s)) return 'tool';
    if (/수레|마차|자전거|오토바이|자동차|트럭|기차|철도|cart|train|bike|truck|motorbike/.test(s)) return 'ride';
    if (/화약|진천뢰|gunpowder/.test(s)) return 'arms';
    if (/비누|염|주정|약|소독|잿물|비료|성냥|페니실린|백신|soap|salt|match|compost|fertil|vaccin|penic|distill/.test(s)) return 'chem';
    if (/옷|면포|무명|직물|직조|비단|모직|명주|재봉|cloth|cotton|loom/.test(s)) return 'cloth';
    if (/자기|도자|유리|그릇|세공|장신구|jewel|glass/.test(s)) return 'pot';
    if (/총|포|칼|검|창|갑옷|무기|소총|화약|gun|rifle|mg|gunpowder/.test(s)) return 'arms';
    if (/쟁기|호미|농기구|물레방아|양수|송아지|가축|well|waterwheel|breed/.test(s)) return 'farm';
    return 'tool';
  }
  function partsOf(t) {
    const cat = catOf(t);
    const P = {
      ride:  [{ n: '몸체·짐칸', b: 'carp', k: 'body' }, { n: WOPT === 'solid' ? '통바퀴(나무)' : '나무 살바퀴(참나무)', b: 'carp', k: 'wheel' }]
               .concat(WOPT === 'iron' ? [{ n: '바퀴 쇠테', b: 'smith', k: 'rim' }] : WOPT === 'wrap' ? [{ n: '가죽·명주 감은 테', b: 'loom', k: 'wrap' }] : WOPT === 'tire' ? [{ n: '고무 타이어', b: 'smith', k: 'rim', buyOnly: true }] : [])
               .concat([{ n: '굴대·채', b: 'carp', k: 'axle' }]),
      chem:  [{ n: '달인 물', b: 'pot', k: 'flask' }, { n: '담을 그릇', b: 'kiln', k: 'bowl' }, { n: '뚜껑', b: 'carp', k: 'lid' }],
      cloth: [{ n: '실 뽑기', b: 'loom', k: 'thread' }, { n: '물들이기', b: 'pot', k: 'flask' }, { n: '짜기', b: 'loom', k: 'cloth' }],
      pot:   [{ n: '흙 빚기', b: 'pot', k: 'lump' }, { n: '유약', b: 'pot', k: 'flask' }, { n: '굽기', b: 'kiln', k: 'bowl' }],
      arms:  [{ n: '날·통', b: 'smith', k: 'blade' }, { n: '자루·개머리', b: 'carp', k: 'stick' }, /총|포|화약|gun|rifle|mg|gunpowder/.test(((t.prod && t.prod.n) || '') + ' ' + (t.id || '')) ? { n: '화약', b: 'pot', k: 'flask' } : { n: '칼집·장식', b: 'carp', k: 'stick' }],
      farm:  [{ n: '쇠날', b: 'smith', k: 'blade' }, { n: '자루', b: 'carp', k: 'stick' }, { n: '이음쇠', b: 'smith', k: 'axle' }],
      tool:  [{ n: '몸', b: 'smith', k: 'blade' }, { n: '손잡이', b: 'carp', k: 'stick' }]
    };
    return { cat, parts: P[cat] };
  }

  // 경쟁국 기준선(경쟁국_고증.md, 게임용 가정): q 품질 / v 값(우리 100, 낮을수록 쌈) / s 납기(낮을수록 빠름)
  const RIVAL = {
    pot:   [[0, 1500, '명나라산 청화백자', 90, 160, 90], [1500, 1650, '명나라산 자기', 90, 140, 80], [1650, 1876, '청나라산 자기', 90, 120, 80], [1876, 1945, '일본산 자기', 70, 80, 60], [1945, 9999, '일본산 자기', 80, 90, 60]],
    cloth: [[0, 1650, '명나라산 비단', 88, 150, 100], [1650, 1876, '청나라산 비단', 90, 120, 80], [1876, 1910, '영국산 면포', 80, 75, 40], [1910, 1945, '일본산 면포', 70, 65, 40], [1945, 9999, '일본산 직물', 80, 80, 50]],
    chem:  [[0, 1876, '청나라산 약재', 78, 120, 80], [1876, 1945, '일본산 잡화', 60, 70, 50], [1945, 9999, '일본산 잡화', 70, 80, 50]],
    arms:  [[0, 1500, '명나라산 무기', 75, 120, 90], [1500, 1650, '일본산 조총', 75, 120, 90], [1650, 1876, '청나라산 무기', 75, 115, 85], [1876, 1910, '독일산 무기', 90, 125, 100], [1910, 1945, '일본산 무기', 75, 90, 70], [1945, 9999, '미국산 무기', 88, 120, 80]],
    ride:  [[0, 1876, '청나라산 수레', 72, 115, 85], [1876, 1910, '일본산 인력거·수레', 85, 125, 95], [1910, 1945, '일본산 철제 수레', 75, 90, 70], [1945, 9999, '일본산 철제 수레', 85, 95, 60]],
    farm:  [[0, 1876, '청나라산 농기구', 72, 110, 85], [1876, 1910, '영국산 기계', 90, 130, 100], [1910, 1945, '일본산 철제 농기구', 70, 70, 50], [1945, 9999, '일본산 기계', 85, 95, 60]],
    tool:  [[0, 1876, '청나라산 철물', 75, 110, 80], [1876, 1910, '일본산 잡화', 60, 70, 50], [1910, 1945, '일본산 철제 농기구', 70, 70, 50], [1945, 9999, '일본산 기계', 85, 95, 60]]
  };
  function rivalFor(cat, y) { const L = RIVAL[cat] || RIVAL.tool; const r = L.find(x => y >= x[0] && y < x[1]) || L[L.length - 1]; return { name: r[2], q: r[3], v: r[4], s: r[5] }; }

  // ---------- 그리기(임시 그림: 캔버스 도형) ----------
  const WOOD = '#b98a52', WOOD2 = '#8a6234', IRON = '#6b7078', IRON2 = '#41454c', CLAY = '#c2825a', CLOTH = '#e8dcc0';
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function wheel(c, x, y, r, kind, ang) {
    c.save(); c.translate(x, y); c.rotate(ang || 0);
    if (kind === 'solid') { c.fillStyle = WOOD; c.strokeStyle = WOOD2; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = WOOD2; c.beginPath(); c.arc(0, 0, r * .16, 0, 7); c.fill(); }
    else {
      c.strokeStyle = kind === 'tire' ? '#222' : kind === 'iron' ? IRON2 : kind === 'wrap' ? '#b58a55' : WOOD2; c.lineWidth = kind === 'tire' ? r * .3 : kind === 'iron' ? 5 : kind === 'wrap' ? 8 : 4; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke();
      c.strokeStyle = WOOD; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * r * .2, Math.sin(a) * r * .2); c.lineTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); c.stroke(); }
      c.fillStyle = WOOD2; c.beginPath(); c.arc(0, 0, r * .2, 0, 7); c.fill();
    }
    c.restore();
  }
  // 부품 그림: st 0 = 재료 그대로, 1 = 가공 끝
  function partIcon(c, k, x, y, s, st, wk) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 3;
    if (k === 'wrap') { c.strokeStyle = st ? '#b58a55' : '#cdbb9a'; c.lineWidth = st ? 9 : 6; c.beginPath(); c.arc(0, 0, 24, 0, 7); c.stroke(); if (st) { c.strokeStyle = '#e8dcc0'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.arc(0, 0, 24, 0, 7); c.stroke(); c.setLineDash([]); } }
    else if (k === 'rim') { c.strokeStyle = st ? (wheelKind() === 'tire' ? '#222' : IRON2) : '#8a7e6e'; c.lineWidth = st ? 7 : 5; c.beginPath(); c.arc(0, 0, 24, 0, 7); c.stroke(); }
    else if (k === 'wheel') { if (st) wheel(c, 0, 0, 26, (wk || wheelKind()) === 'solid' ? 'solid' : 'spoke'); else { c.fillStyle = '#cfae7c'; c.strokeStyle = WOOD2; c.beginPath(); c.arc(0, 0, 22, 0, 7); c.fill(); c.stroke(); c.fillStyle = WOOD2; c.fillRect(-10, -2, 20, 4); } }
    else if (k === 'body') { c.fillStyle = st ? WOOD : '#cfae7c'; c.strokeStyle = WOOD2; rr(c, -34, -10, 68, 22, 3); c.fill(); c.stroke(); if (st) { c.beginPath(); c.moveTo(-34, -10); c.lineTo(-34, -24); c.moveTo(34, -10); c.lineTo(34, -24); c.moveTo(-34, -24); c.lineTo(34, -24); c.stroke(); } }
    else if (k === 'axle') { c.strokeStyle = st ? IRON : '#bfb8a8'; c.lineWidth = st ? 7 : 5; c.beginPath(); c.moveTo(-34, 6); c.lineTo(34, 6); c.stroke(); c.strokeStyle = st ? WOOD2 : '#cfae7c'; c.lineWidth = 5; c.beginPath(); c.moveTo(-30, -8); c.lineTo(36, -14); c.stroke(); }
    else if (k === 'blade') { c.fillStyle = st ? '#b9c0c8' : '#7d6a57'; c.strokeStyle = IRON2; c.beginPath(); c.moveTo(-26, 12); c.lineTo(0, -22); c.lineTo(26, 12); c.closePath(); c.fill(); c.stroke(); if (!st) { c.fillStyle = '#9a8670'; c.fillRect(-14, 0, 28, 10); } }
    else if (k === 'stick') { c.strokeStyle = st ? WOOD2 : '#cfae7c'; c.lineWidth = st ? 8 : 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-30, 14); c.lineTo(30, -14); c.stroke(); }
    else if (k === 'bowl' || k === 'lid') { c.fillStyle = st ? (k === 'lid' ? WOOD : '#e7e1d0') : CLAY; c.strokeStyle = WOOD2; c.beginPath(); c.moveTo(-26, -6); c.quadraticCurveTo(-24, 22, 0, 22); c.quadraticCurveTo(24, 22, 26, -6); c.closePath(); c.fill(); c.stroke(); if (st) { c.fillStyle = '#4a6d8c'; c.fillRect(-18, 0, 36, 4); } }
    else if (k === 'lump') { c.fillStyle = st ? '#cdb28a' : CLAY; c.strokeStyle = WOOD2; c.beginPath(); c.ellipse(0, 4, st ? 22 : 26, st ? 18 : 12, 0, 0, 7); c.fill(); c.stroke(); }
    else if (k === 'flask') { c.fillStyle = st ? '#8fc0d9' : '#c9c4b6'; c.strokeStyle = IRON2; rr(c, -12, -6, 24, 26, 6); c.fill(); c.stroke(); c.fillRect(-5, -16, 10, 11); }
    else if (k === 'thread') { c.strokeStyle = st ? '#c0553f' : '#d8cdb0'; c.lineWidth = 3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(0, 0, 20 + i, 14, i * .3, 0, 7); c.stroke(); } }
    else if (k === 'cloth') { c.fillStyle = st ? '#d9a35f' : CLOTH; c.strokeStyle = WOOD2; rr(c, -28, -16, 56, 34, 3); c.fill(); c.stroke(); if (st) { c.strokeStyle = '#a86e2e'; for (let i = -20; i < 28; i += 8) { c.beginPath(); c.moveTo(i, -16); c.lineTo(i, 18); c.stroke(); } } }
    else { c.fillStyle = CLOTH; c.strokeStyle = WOOD2; rr(c, -18, -18, 36, 36, 4); c.fill(); c.stroke(); }
    c.restore();
  }
  function benchIcon(c, b, x, y, w, active) {   // (x,y) = 칸의 왼쪽 위, w = 칸 한 변
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineWidth = 2; const s = w;
    c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, 6, 10, s - 12, s - 14, 8); c.fill();
    if (b === 'carp') { c.fillStyle = WOOD; c.strokeStyle = WOOD2; rr(c, 6, s * .36, s - 12, s * .4, 5); c.fill(); c.stroke(); c.fillStyle = '#d8b988'; c.fillRect(14, s * .28, s * .5, 8); c.strokeStyle = IRON2; c.beginPath(); c.moveTo(s * .62, s * .24); c.lineTo(s * .84, s * .32); c.lineTo(s * .64, s * .36); c.closePath(); c.fillStyle = '#b9c0c8'; c.fill(); c.stroke(); }
    else if (b === 'smith') { c.fillStyle = '#7d756a'; c.strokeStyle = IRON2; rr(c, 8, s * .46, s * .52, s * .22, 4); c.fill(); c.stroke(); c.fillStyle = IRON; c.fillRect(s * .22, s * .66, s * .24, s * .16); c.fillStyle = '#a9553c'; rr(c, s * .62, s * .36, s * .3, s * .42, 6); c.fill(); c.stroke(); c.fillStyle = active ? '#ffcf5a' : '#f08a3c'; c.beginPath(); c.arc(s * .77, s * .56, s * .09, 0, 7); c.fill(); }
    else if (b === 'kiln') { c.fillStyle = '#b4745a'; c.strokeStyle = '#7a4a38'; c.beginPath(); c.moveTo(8, s - 10); c.quadraticCurveTo(8, s * .2, s / 2, s * .2); c.quadraticCurveTo(s - 8, s * .2, s - 8, s - 10); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#2b1a12'; c.beginPath(); c.moveTo(s * .34, s - 10); c.quadraticCurveTo(s * .34, s * .5, s / 2, s * .5); c.quadraticCurveTo(s * .66, s * .5, s * .66, s - 10); c.closePath(); c.fill(); c.fillStyle = active ? '#ffd45a' : '#f2863a'; c.beginPath(); c.ellipse(s / 2, s * .72, s * .09, s * .13, 0, 0, 7); c.fill(); }
    else if (b === 'loom') { c.strokeStyle = WOOD2; c.lineWidth = 5; c.beginPath(); c.moveTo(12, s * .2); c.lineTo(12, s * .82); c.moveTo(s - 12, s * .2); c.lineTo(s - 12, s * .82); c.moveTo(12, s * .24); c.lineTo(s - 12, s * .24); c.stroke(); c.strokeStyle = '#d9c9a0'; c.lineWidth = 1.5; for (let i = 18; i < s - 14; i += 6) { c.beginPath(); c.moveTo(i, s * .26); c.lineTo(i, s * .78); c.stroke(); } c.fillStyle = '#c0553f'; c.fillRect(14, s * .6, s - 28, 8); }
    else if (b === 'pot') { c.fillStyle = '#9a8f80'; c.strokeStyle = IRON2; c.beginPath(); c.ellipse(s / 2, s * .5, s * .36, s * .26, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#3d3a36'; c.beginPath(); c.ellipse(s / 2, s * .44, s * .28, s * .14, 0, 0, 7); c.fill(); c.fillStyle = active ? '#ffd45a' : '#f08a3c'; c.beginPath(); c.moveTo(s * .38, s * .86); c.lineTo(s * .5, s * .66); c.lineTo(s * .62, s * .86); c.closePath(); c.fill(); }
    else if (b === 'asm') { c.fillStyle = '#c99a62'; c.strokeStyle = WOOD2; rr(c, 4, s * .3, s - 8, s * .5, 6); c.fill(); c.stroke(); c.fillStyle = IRON; c.fillRect(s * .1, s * .22, 10, 14); c.fillRect(s * .78, s * .22, 10, 14); }
    c.restore();
  }
  let V3on = false;
  function worker(c, x, y, carry, t, face) {   // 임시 일꾼: 한복·갓, 걸으면 위아래로 흔들
    if (V3on) return;
    const bob = Math.sin(t * 12) * 2;
    c.save(); c.translate(x, y + bob); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 22, 14, 5, 0, 0, 7); c.fill();
    c.fillStyle = '#f2ead8'; rr(c, -11, -4, 22, 26, 6); c.fill(); c.strokeStyle = '#8a7a5a'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#e8c9a0'; c.beginPath(); c.arc(0, -12, 9, 0, 7); c.fill(); c.fillStyle = '#222'; c.fillRect(-12, -18, 24, 4); c.beginPath(); c.ellipse(0, -20, 8, 6, 0, 0, 7); c.fill();
    c.fillStyle = '#5a6f86'; c.fillRect(-11, 8, 22, 4);
    c.restore();
    if (carry) carry(c, x, y - 38);
  }

  // ---------- 알림 줄 세우기: 공방 창이 열려 있는 동안 가운데 알림은 미룬다 ----------
  let OPEN = 0; const Q = []; let flushing = false;
  const toast0 = window.toast;
  if (typeof toast0 === 'function' && !toast0.__ws1210) {
    const wrapped = function (t, ms) { if (OPEN > 0) { Q.push([t, ms]); return; } return toast0.apply(this, arguments); };
    wrapped.__ws1210 = 1; wrapped.orig = toast0; window.toast = wrapped;
  }
  function flushToasts() {
    if (flushing) return; flushing = true;
    const step = () => { if (OPEN > 0) { flushing = false; return; } const x = Q.shift(); if (!x) { flushing = false; return; } try { toast0(x[0], x[1] || 3000); } catch (e) {} setTimeout(step, (x[1] || 3000) + 300); };
    step();
  }

  // ---------- 한 판 ----------
  const W = 1000, H = 620;
  let CELL = 96, GX = 120, GY = 64, COLS = 6, ROWS = 4, DOOR = { c: 0, r: 2 }, EXIT = { c: 5, r: 2 };
  const COLS_MAX = 12, ROWS_MAX = 8;
  function dims(st) { COLS = st.cols; ROWS = st.rows; CELL = Math.floor(Math.min(96, 770 / COLS, 440 / ROWS)); GX = 120 + Math.floor((780 - COLS * CELL) / 2) + 10; GY = 56 + Math.floor((470 - ROWS * CELL) / 2); DOOR = { c: 0, r: Math.floor(ROWS / 2) }; EXIT = { c: COLS - 1, r: Math.floor(ROWS / 2) }; }
  const cx = c => GX + c * CELL + CELL / 2, cy = r => GY + r * CELL + CELL / 2;
  // 공방 상태(저장): 넓힌 바닥·들여놓은 기계는 다음 주문 때도 남는다. 회사 운영(설계4)이 읽고 쓰는 자리: G.p.ws1210
  function wsState() { const p = G.p; if (!p.ws1210 || typeof p.ws1210 !== 'object') p.ws1210 = { cols: 6, rows: 4, items: [], tier: {}, orders: 0, sold: 0 }; const o = p.ws1210; o.cols = Math.max(4, Math.min(COLS_MAX, o.cols | 0 || 6)); o.rows = Math.max(3, Math.min(ROWS_MAX, o.rows | 0 || 4)); o.items = o.items || []; o.tier = o.tier || {};
    if (!o.wmig) { o.wmig = 1; const M = { wood: 'spoke', hide: 'wrap', rubber: 'tire', wheel_wood: 'spoke', wheel_iron: 'iron', wheel_hide: 'wrap', wheel_rubber: 'tire' }; const mv = k => M[k] || k; if (o.vehicles) for (const n in o.vehicles) { const v = o.vehicles[n]; if (v) { v.wheel = mv(v.wheel); v.id = v.wheel; } } if (o.plans) for (const n in o.plans) (o.plans[n] || []).forEach(p => { if (p && p.opt) p.opt = mv(p.opt); }); }
    if (o.vehicles) for (const n in o.vehicles) vehMix(o.vehicles[n]);   // 12/11 mix: 옛 저장(mix 없음)은 wheel 하나를 count 만큼으로
    return o; }
  // 탈것 바퀴 섞임 {바퀴id: 대수}. 옛 키(wood·hide·rubber)는 새 id 로, mix 가 없으면 wheel×count 로 만든다
  const WMAP = { wood: 'spoke', hide: 'wrap', rubber: 'tire', wheel_wood: 'spoke', wheel_iron: 'iron', wheel_hide: 'wrap', wheel_rubber: 'tire' };
  function vehMix(v) { if (!v || typeof v !== 'object') return null; let m = v.mix; if (!m || typeof m !== 'object' || Array.isArray(m)) { const m2 = {}; if (Array.isArray(m)) m.forEach(x => { if (x) { const k = WMAP[x.id || x.wheel] || x.id || x.wheel, c = +(x.count != null ? x.count : x.n) || 0; if (k && c > 0) m2[k] = (m2[k] || 0) + c; } }); else if (v.wheel) { const k = WMAP[v.wheel] || v.wheel; m2[k] = Math.max(1, v.count | 0); } m = v.mix = m2; } else for (const k in m) { const k2 = WMAP[k]; if (k2) { m[k2] = (m[k2] || 0) + (+m[k] || 0); delete m[k]; } } return m; }
  // 피로 배율: mix 가 있으면 대수 가중 평균, 없으면 wheel 값
  function vehFat(v) { if (!v) return 1; const m = vehMix(v) || {}; let s = 0, f = 0; for (const k in m) { const c = +m[k] || 0; if (c > 0 && WHEEL[k]) { s += c; f += c * WHEEL[k].fat; } } if (s) return f / s; const w = WHEEL[WMAP[v.wheel] || v.wheel]; return w ? w.fat : (typeof v.fat === 'number' ? v.fat : 1); }
  function vehAdd(vh, name, wid, cnt) { const old = vh[name] || {}; const m = vehMix(old) || {}; m[wid] = (m[wid] || 0) + cnt; let s = 0, rd = 0, main = wid, best = -1; for (const k in m) { const c = +m[k] || 0; if (!WHEEL[k] || c <= 0) continue; s += c; rd += c * WHEEL[k].ride; if (c > best || (c === best && k === wid)) { best = c; main = k; } } const W0 = WHEEL[main]; const rec = { wheel: main, id: W0.id, n: W0.n, ride: s ? Math.round(rd / s) : W0.ride, fat: 0, count: (old.count || 0) + cnt, year: G.y, mix: m, last: wid }; rec.fat = Math.round(vehFat(rec) * 1000) / 1000; vh[name] = rec; return rec; }
  // 기계: 시대·기술에 따라 들일 수 있는 기계가 바뀐다 (수력·증기 기계의 연결은 일반 산업사 기준, 고증 보강 필요)
  const MACH = {
    carp:  [['손대패·톱 작업대', null, 0], ['수력 제재기', 'waterwheel', 1500], ['증기 제재기', 'steam', 6000]],
    smith: [['화로와 모루', null, 0], ['발풀무 개량 화로', 'furnace', 1500], ['증기 망치', 'steam', 6000]],
    kiln:  [['흙가마', null, 0], ['벽돌 굴뚝 가마', 'furnace', 1500], ['석탄 가마', 'steam', 6000]],
    loom:  [['베틀', null, 0], ['수력 방직기', 'waterwheel', 1500], ['증기 방직기', 'steam', 6000]],
    pot:   [['가마솥', null, 0], ['증류 솥', 'distill', 1500], ['증기 솥', 'steam', 6000]],
    asm:   [['조립대', null, 0], ['조립 틀(지그)', 'industry', 1500], ['전동 공구대', 'electric', 6000]]
  };
  const tierOf = (st, b) => Math.min((st.tier && st.tier[b]) | 0, 2);
  const machName = (st, b) => MACH[b][tierOf(st, b)][0];
  // 공방정책(workshop_policy1210.js, 없으면 기본값)·설계4 훅
  const POL = () => { try { return (window.WSPOL1210 && window.WSPOL1210.eff()) || {}; } catch (e) { return {}; } };
  const pv = (k, d) => { const v = POL()[k]; return v == null ? d : v; };
  const WALL_COST = n => Math.round(400 * n * pv('wallM', 1));
  const HK = { rival: null, speed: null, zone: null, qpen: null, posture: null };   // 설계4 입구: rival(r,S)→r' / speed(S)→배율 / zone(S)→배율 / qpen(S)→깎을 품질 / posture(S)→'walk'|'stagger'|'fall'
  const LST = { result: [] };
  const hk = (k, S0, d) => { try { return HK[k] ? (HK[k](S0) == null ? d : HK[k](S0)) : d; } catch (e) { return d; } };

  function open(c0, home) {
    const p = G.p;
    let av = (typeof invList === 'function' ? invList() : p.techs.map(id => TECH[id]).filter(t => t && t.prod).reverse());
    av = av.slice().sort((a, b) => (catOf(b) === 'ride') - (catOf(a) === 'ride'));   // 바퀴 있는 물건(수레 등)을 맨 위에
    const cra = (typeof eff === 'function') ? eff('cra') : 20;
    const n0 = craftN(home); dims(wsState());
    const S = { tab: null, msel: 0, st: 'order', t: null, k: 0, parts: [], cat: 'tool', rival: null, grade: [], bench: [], tok: [], cell: {}, drag: null, sel: null, wi: 0, hits: [], stroke: 0, mk: 0, mkT0: 0, asm: 0, mist: 0, pile: [], t0: 0, walk: 0, res: null, w: { x: cx(DOOR.c), y: cy(DOOR.r), path: [], carry: null, cb: null }, prod: 0, shake: 0, flash: 0, banner: '' };

    try { const tz = document.getElementById('toast'); if (tz && !tz.hidden && tz.textContent) { Q.push([tz.textContent, 2500]); tz.hidden = true; } } catch (e) {}
    OPEN++;
    const ov = document.createElement('div');
    ov.id = 'ws1210';
    ov.style.cssText = 'position:fixed;inset:2.5vh 2.5vw;z-index:9600;background:#3a2716;border:3px solid #c89a54;border-radius:12px;display:flex;flex-direction:column;color:#2b1d0e;font-family:inherit;box-shadow:0 0 0 100vmax rgba(0,0,0,.55)';
    ov.innerHTML = `<style>
      #ws1210 .hd{display:flex;align-items:center;gap:14px;padding:10px 18px;background:#52381f;color:#f6e6c0;font-size:22px;font-weight:bold;border-radius:9px 9px 0 0}
      #ws1210 .steps{display:flex;gap:6px;font-size:15px;font-weight:normal;flex-wrap:wrap}
      #ws1210 .steps span{padding:3px 10px;border-radius:12px;background:#6d4d2b;color:#cdb98f} #ws1210 .steps span.on{background:#e8b84a;color:#2b1d0e;font-weight:bold}
      #ws1210 .bd{flex:1;min-height:0;overflow:auto;background:#f3e7c9;padding:12px 18px;font-size:19px}
      #ws1210 .ft{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 18px;background:#52381f;border-radius:0 0 9px 9px}
      #ws1210 button{font-size:20px;padding:10px 26px;border-radius:8px;border:2px solid #7a5a2a;background:#f0d9a4;color:#2b1d0e;cursor:pointer;font-family:inherit} #ws1210 button:disabled{opacity:.4;cursor:default}
      #ws1210 button.go{background:#e8b84a;font-weight:bold}
      #ws1210 canvas.big{display:block;margin:0 auto;background:#6e5336;border-radius:8px;touch-action:none;aspect-ratio:1000/620;height:calc(95vh - 250px);width:auto;max-width:100%}#ws1210 canvas.sm2{display:block;margin:0 auto;background:#6e5336;border-radius:8px;width:100%;height:auto}
      #ws1210 .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-top:12px}
      #ws1210 .card{background:#fbf3dc;border:2px solid #b89a63;border-radius:10px;padding:10px 12px}
      #ws1210 .pk{display:inline-block;margin:3px 4px 3px 0;padding:7px 12px;border:2px solid #b89a63;border-radius:8px;background:#f8efd7;cursor:pointer;font-size:17px}
      #ws1210 .pk.on{border-color:#a33;background:#ffe3b8;font-weight:bold}
      #ws1210 table{border-collapse:collapse;width:100%} #ws1210 td,#ws1210 th{padding:8px 10px;border-bottom:1px solid #d6c498;text-align:left}
      #ws1210 .good{color:#2e6b2e;font-weight:bold} #ws1210 .bad{color:#a33;font-weight:bold} #ws1210 .sm{font-size:16px;color:#5a4a2a}
    </style><div class="hd"><span id="ttl">공방</span><span class="steps" id="stp"></span></div><div class="bd" id="bd"></div><div class="ft" id="ft"></div>`;
    document.body.appendChild(ov);
    const $o = q => ov.querySelector(q);
    let raf = 0, last = performance.now(), T = 0, cv = null, ctx = null;
    const STEPS = [['order', '시장'], ['plan', '설계도'], ['build', '작업장'], ['work', '가공'], ['asm', '조립'], ['deliver', '납품']];

    function close() { cancelAnimationFrame(raf); raf = 0; try { V3 && V3.dispose(); } catch (e) {} V3 = null; V3on = false; try { ov.remove(); } catch (e) {} OPEN = Math.max(0, OPEN - 1); if (OPEN === 0) flushToasts(); try { refresh(); } catch (e) {} }
    function setStage(st, title, body, foot, bind) {
      S.st = st; V3on = false; LG++; cancelAnimationFrame(raf); raf = 0; cv = ctx = null;
      $o('#ttl').textContent = title;
      $o('#stp').innerHTML = STEPS.map(s => `<span class="${s[0] === st ? 'on' : ''}">${s[1]}</span>`).join('');
      $o('#bd').innerHTML = body; $o('#ft').innerHTML = foot;
      try { bind && bind(); } catch (e) { console.error('ws1210', e); }
    }
    let V3 = null;
    function mkCanvas(host, want3d) {
      const c = document.createElement('canvas'); c.width = W; c.height = H; c.className = 'big'; cv = c; ctx = c.getContext('2d'); V3on = false;
      if (want3d && window.WS3D1210 && window.WS3D1210.ready) {
        try {
          if (!V3) V3 = window.WS3D1210.create(document.createElement('div'), W, H); S.v3 = V3;
          const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;margin:0 auto;aspect-ratio:1000/620;width:min(100%, calc((100vh - 200px) * 1.613));border-radius:8px;overflow:hidden';
          wrap.appendChild(V3.dom); c.className = ''; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;background:transparent'; wrap.appendChild(c); host.appendChild(wrap); V3on = true;
          return c;
        } catch (e) { console.warn('ws3d', e); V3on = false; }
      }
      host.appendChild(c); return c;
    }
    function v3frame(dt, activeTi, drag) {
      if (!V3on || !V3) return; const L = { GX, GY, CELL, COLS, ROWS, DOOR, EXIT };
      V3.layout(S, L, b => tierOf(wsState(), b), wsState().rest || []);
      const bought = (S.ap && S.src) ? S.ap.filter((q, i) => S.src[i] === 'buy') : [];
      V3.frame(S, L, dt, { mode: S.mode, carry: S.w && S.w.ci, forge: (S.mode === 'forge' && S.parts[S.wi]) ? { k: S.parts[S.wi].k, st: S.stroke >= 2 ? 1 : 0 } : null, pile: S.pile || [], bought, prodN: S.st === 'asm' ? S.prod : null, activeTi, shake: S.shake, drag, wk: wheelKind(), posture: hk('posture', S, null) });
    }
    const pt = e => { const r = cv.getBoundingClientRect(); const t = (e.touches && e.touches[0]) || e; return { x: (t.clientX - r.left) * W / r.width, y: (t.clientY - r.top) * H / r.height }; };
    let LG = 0;   // 장면이 바뀌면 옛 루프가 새 캔버스에 그리지 못하게 세대 번호로 막는다
    function loop(draw) { const my = ++LG; last = performance.now(); const f = tm => { if (my !== LG) return; const dt = Math.min(0.05, (tm - last) / 1000); last = tm; T += dt; try { draw(dt); } catch (e) { console.error('ws1210 draw', e); } if (my !== LG) return; raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
    const costMult = () => S.parts.reduce((a, q, i) => a + GRADE[S.grade[i]].c, 0) / S.parts.length;

    // 바닥·벽·문·출구 공통 그림
    function floor(c) {
      if (V3on) { c.clearRect(0, 0, W, H); return; }
      c.fillStyle = '#5b4228'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#7a5a36'; c.fillRect(GX - 14, GY - 14, COLS * CELL + 28, ROWS * CELL + 28);
      for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) { c.fillStyle = (r + q) % 2 ? '#dcc79a' : '#e6d3a8'; c.fillRect(GX + q * CELL, GY + r * CELL, CELL - 1, CELL - 1); }
      c.fillStyle = '#9ec58a'; c.fillRect(GX - 52, GY + DOOR.r * CELL + 10, 44, CELL - 20); c.fillStyle = '#2b1d0e'; c.font = 'bold 17px sans-serif'; c.textAlign = 'center'; c.fillText('입구', GX - 30, GY + DOOR.r * CELL + CELL / 2 + 5);
      c.fillStyle = '#8fb4dd'; c.fillRect(GX + COLS * CELL + 8, GY + EXIT.r * CELL + 10, 44, CELL - 20); c.fillStyle = '#2b1d0e'; c.fillText('납품', GX + COLS * CELL + 30, GY + EXIT.r * CELL + CELL / 2 + 5);
    }
    const tokenName = t => t.b === 'asm' ? '조립대' : BENCH[t.b].n;
    const cellOf = ti => S.cell[ti];
    function benchAt(cc, rr_) { for (const k in S.cell) { const v = S.cell[k]; if (v && v.c === cc && v.r === rr_) return +k; } return -1; }
    function drawBenches(c, activeTi) {
      if (V3on) { S.tok.forEach((t, i) => { const v = S.cell[i]; if (!v) return; const p = V3.project(v.c * 2 + 1, 2.45, v.r * 2 + 1), q = t.pi >= 0 ? S.parts[t.pi] : null, hrs = t.b === 'asm' ? 2 : PROC[t.b].reduce((a, x) => a + x[2], 0), ef = t.b === 'asm' ? 100 : Math.round(100 * (q && S.bench[t.pi] === q.b ? 1 : .55) * (0.9 + 0.05 * tierOf(wsState(), t.b)) + Math.min(8, cra / 12)); c.fillStyle = i === activeTi ? 'rgba(232,184,74,.95)' : 'rgba(43,29,14,.82)'; rr(c, p.x - 58, p.y - 24, 116, 40, 7); c.fill(); c.fillStyle = i === activeTi ? '#2b1d0e' : '#f6e6c0'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.fillText((t.b === 'asm' ? '조립' : (t.pi + 1) + '. ' + BENCH[t.b].n) + '★'.repeat(tierOf(wsState(), t.b)), p.x, p.y - 8); c.font = '12px sans-serif'; c.fillText(`${hrs}시간 · 효율 ${ef}%`, p.x, p.y + 9); });
        // 작업대 사이 물건 흐름 화살표
        const seq = [DOOR]; S.parts.forEach((q, i) => { if (S.cell[i]) seq.push(S.cell[i]); }); if (S.cell[S.tok.length - 1]) seq.push(S.cell[S.tok.length - 1]); seq.push(EXIT);
        c.strokeStyle = 'rgba(255,240,200,.85)'; c.fillStyle = 'rgba(255,240,200,.85)'; c.lineWidth = 3; c.setLineDash([8, 6]);
        for (let k = 0; k + 1 < seq.length; k++) { const a = V3.project(seq[k].c * 2 + 1, .05, seq[k].r * 2 + 1), b = V3.project(seq[k + 1].c * 2 + 1, .05, seq[k + 1].r * 2 + 1); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
        c.setLineDash([]); return; }
      S.tok.forEach((t, i) => { const v = S.cell[i]; if (!v) return; benchIcon(c, t.b, GX + v.c * CELL, GY + v.r * CELL, CELL, i === activeTi); c.fillStyle = 'rgba(43,29,14,.85)'; c.font = 'bold 17px sans-serif'; c.textAlign = 'center'; c.fillText((t.b === 'asm' ? '조립' : (t.pi + 1) + '. ' + BENCH[t.b].n) + '★'.repeat(tierOf(wsState(), t.b)), GX + v.c * CELL + CELL / 2, GY + v.r * CELL + CELL - 4); });
    }
    function side(c) {   // 오른쪽·아래 정보
      if (S.calc && S.t && (S.st === 'work' || S.st === 'asm')) { const tot = Math.max(1, S.ap.length), done = S.st === 'asm' ? (S.prod || 0) + S.parts.length : (S.pile || []).length; c.fillStyle = 'rgba(40,26,14,.8)'; rr(c, W - 262, 10, 252, 62, 8); c.fill(); c.fillStyle = '#f6e6c0'; c.font = 'bold 15px sans-serif'; c.textAlign = 'left'; c.fillText(`계약 · ${S.t.prod.n} × ${S.k}`, W - 252, 30); c.font = '13px sans-serif'; c.fillText(`도착 ${S.days ? S.days + '일' : '바로'} · 부품 ${Math.min(done, tot * 2)}/${tot * 2}`, W - 252, 48); c.fillStyle = '#6d4d2b'; c.fillRect(W - 252, 55, 232, 8); c.fillStyle = '#e8b84a'; c.fillRect(W - 252, 55, 232 * Math.min(1, done / (tot * 2)), 8); }
      c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 10, H - 46, W - 20, 38, 8); c.fill(); c.fillStyle = '#f6e6c0'; c.font = '17px sans-serif'; c.textAlign = 'left';
      c.fillText(`경쟁: ${S.rival.name} — 품질 ${S.rival.q} · 값 ${S.rival.v} · 납기 ${S.rival.s}`, 22, H - 21);
    }

    // ---- 1 시장: 팔 수 있는 물건 목록 · 수요와 값 그래프 · 「제품 설계」 ----
    const PROC = { carp: [['톱질', '톱', 2], ['대패질', '대패', 3]], smith: [['달구기', '불', 3], ['두드리기', '망치', 3]], kiln: [['빚기', '빚', 3], ['굽기', '불', 4]], loom: [['실 뽑기', '실', 2], ['짜기', '틀', 3]], pot: [['달이기', '솥', 3], ['거르기', '체', 2]] };
    const PROCK = { wrap: [['무두질·불리기', '가죽', 3], ['감기', '감', 3], ['꿰매기', '실', 2]] };
    const procOf = (q, b) => PROCK[q.k] || PROC[b];
    const TRADE = cat => { const r = rivalFor(cat, G.y); return [['장시(5일장)', 1.15, 2, 0.72], ['객주(포구 상인)', 1.3, 4, 0.82], ['상단(원거리 상인)', 1.5, 8, 0.92], [r.name + ' 수입', 1.8, 14, Math.min(1, r.q / 100)]]; };
    const seedOf = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
    function series(name, price) { const sd = seedOf(name + G.y), D = [], P = []; for (let k = 0; k < 14; k++) { D.push(Math.max(8, Math.min(100, 58 + 24 * Math.sin(k * .55 + sd) + 9 * Math.sin(k * 1.7 + sd * 2) + k * .8))); P.push(Math.round(price * (0.9 + 0.12 * Math.sin(k * .45 + sd * 3) + k * .006))); } return { D, P }; }
    function graph(g, w, h, sr) {
      g.fillStyle = '#2f3a4a'; rr(g, 0, 0, w, h, 8); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(34, 12); g.lineTo(34, h - 26); g.lineTo(w - 10, h - 26); g.stroke();
      const mx = Math.max.apply(null, sr.P) * 1.1, mn = Math.min.apply(null, sr.P) * .9, X = k => 40 + k * (w - 56) / 13;
      const line = (arr, col, f) => { g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); arr.forEach((v, k) => { const y = 14 + (h - 44) * (1 - f(v)); k ? g.lineTo(X(k), y) : g.moveTo(X(k), y); }); g.stroke(); g.fillStyle = col; arr.forEach((v, k) => { g.beginPath(); g.arc(X(k), 14 + (h - 44) * (1 - f(v)), 3, 0, 7); g.fill(); }); };
      line(sr.D, '#6fb3ff', v => v / 100); line(sr.P, '#f0c340', v => (v - mn) / (mx - mn));
      g.fillStyle = '#d8e2f0'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.fillText('때 (달)', w / 2, h - 7); g.save(); g.translate(12, h / 2); g.rotate(-Math.PI / 2); g.fillText('수요 · 값', 0, 0); g.restore();
    }
    // ---- 나라 상황·시대에 따른 시장 (게임의 실제 상태값에서 읽는다) ----
    function situation() {
      const o = { tags: [], dm: {}, matM: {}, tradeM: 1, blocked: false, hot: [] };
      let war = '', famine = false, near = '';
      try {
        const st = G.y * 12 + G.m;
        (typeof INVASIONS !== 'undefined' ? INVASIONS : []).forEach(iv => { const s0 = iv.start[0] * 12 + iv.start[1], e0 = iv.end[0] * 12 + iv.end[1]; if (G.inv && G.inv[iv.id] && !G.inv[iv.id].done && st < e0) war = war || iv.n; else if (st >= s0 - 24 && st < s0) near = near || iv.n; });
        const cs = Object.values(G.cities || {}).filter(c => c.owner === 'player');
        cs.forEach(c => { (c.issues || []).forEach(i => { if (i.type === 'raider') near = near || (typeof raiderName === 'function' ? raiderName(c) : '외적') + ' 침입 조짐'; if (i.type === 'famine' || i.type === 'poverty') famine = true; }); });
        if (!war && G.wars) for (const k in G.wars) if (G.wars[k] && k !== 'joseon') war = war || (typeof nationName === 'function' ? nationName(k) : k) + '와의 전쟁';
        if (!war && G.rebel) war = '조정과의 전쟁';
        o.mind = cs.length ? cs.reduce((a, c) => a + (c.mind || 50), 0) / cs.length : 50;
      } catch (e) { o.mind = 50; }
      const mod = G.y >= 1876, add = (id, mul, why) => { o.dm[id] = (o.dm[id] || 1) * mul; };
      if (war) { o.tags.push(['war', `${war} — 관아·병영의 군납 주문이 몰린다 (병기·갑옷·군량 수레 값 ↑, 쇠·화약 재료값 ↑, 먼 무역길이 막힘)`]); add('arms', 1.5); add('ride', 1.25); add('tool', 1.1); o.matM.smith = 1.3; o.matM.pot = 1.2; o.tradeM = 1.25; o.blocked = true; o.hot.push('arms', 'ride'); }
      else if (near) { o.tags.push(['near', `${near} 소문 — 병기 주문이 늘기 시작했다 (병기·갑옷 값 ↑)`]); add('arms', 1.25); add('ride', 1.1); o.matM.smith = 1.1; o.hot.push('arms'); }
      if (famine) { o.tags.push(['famine', '흉년·가난으로 구휼 물자와 농기구를 찾는다 (농기구·약재·옷감 값 ↑)']); add('farm', 1.4); add('chem', 1.2); add('cloth', 1.1); o.hot.push('farm', 'chem'); }
      if (!war && !near && !famine && o.mind >= 55) { o.tags.push(['peace', '태평한 때라 살림살이와 사치품이 잘 팔린다 (자기·옷감·소반 같은 물건 값 ↑)']); add('pot', 1.25); add('cloth', 1.2); add('tool', 1.1); o.hot.push('pot', 'cloth'); }
      if (mod) { o.tags.push(['open', G.y >= 1910 ? '근대 — 일본·서양 물건과 겨루며 새 기계류 수요가 크다' : '개항기 — 외국 물건이 밀려오고 자전거·재봉틀 같은 새 물건을 찾는다']); add('ride', 1.15); add('farm', 1.05); o.hot.push('ride'); }
      if (!o.tags.length) o.tags.push(['calm', '별다른 소문 없이 평범한 장날이다.']);
      return o;
    }
    const CATNAME = { arms: '병기·갑옷', ride: '수레·탈것', farm: '농기구', chem: '약재·구휼 물자', cloth: '옷감', pot: '그릇·자기', tool: '철물·살림' };
    const tierName = ['기본', '중간', '고급'];
    function sOrder() {
      if (!av.length) { setStage('order', '만들 물건이 없다', '<p>만들 수 있는 발명품이 없다. 서원에서 기술을 연구하자.</p>', '<button id="x">닫기</button><span></span>', () => $o('#x').onclick = close); return; }
      const ord = av.map((t, i) => i).sort((a, b) => av[a].prod.price - av[b].prod.price), tr = {};
      ord.forEach((ix, r) => { tr[ix] = Math.min(2, Math.floor(r * 3 / Math.max(3, ord.length))); });
      const ntech = techs().length, lock = [false, ntech < 4 && G.y < 1500, ntech < 9 && G.y < 1700];
      if (S.msel == null) S.msel = 0; if (S.tab == null || !S.tabSet) { S.tab = tr[S.msel]; S.tabSet = 1; }
      setStage('order', '시장 — 팔 수 있는 물건 (한 판 3~4분)',
        `<div id="hot" class="card" style="margin-bottom:10px"></div><div style="display:flex;gap:14px;flex-wrap:wrap"><div style="flex:1 1 430px"><div id="tabs"></div><div id="grid" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"></div></div><div id="dt" style="flex:1 1 380px"></div></div>`,
        '<button id="x">닫기</button><span><button id="pol" style="font-size:16px">공방정책</button> <button id="stt" style="font-size:16px">경영 장부</button> <button id="old" style="font-size:15px">옛 방식으로 바로 만들기</button></span><button id="nx" class="go">제품 설계 ▶</button>', () => {
          $o('#x').onclick = close; $o('#pol').onclick = () => { if (window.WSPOL1210) WSPOL1210.open(ov, () => { try { sOrder(); } catch (e) {} }); else say('공방정책은 아직 이 판에 들어오지 않았다.'); }; $o('#stt').onclick = () => { if (window.WSPOL1210) WSPOL1210.openStats(ov, () => {}); else say('경영 장부는 아직 이 판에 들어오지 않았다.'); }; $o('#old').onclick = () => { close(); setTimeout(() => OLD(c0, home), 0); };
          const SIT = situation(); S.sit = SIT; try { if (window.WSCLI1210) WSCLI1210.apply(SIT); } catch (e) {} const dmOf = t => SIT.dm[catOf(t)] || 1;
          $o('#hot').innerHTML = '<b>요즘 많이 찾는 물건</b><br>' + (SIT.hot.length ? [...new Set(SIT.hot)].map(h => '🔥 ' + CATNAME[h]).join(' · ') : '특별히 몰리는 물건 없음') + SIT.tags.map(t2 => `<div class="sm">· ${t2[1]}</div>`).join(''); try { if (window.WSCLI1210) WSCLI1210.panel($o('#hot'), SIT); } catch (e) {}
          const rd = () => {
            $o('#tabs').innerHTML = tierName.map((n, i) => `<span class="pk${S.tab === i ? ' on' : ''}" data-tab="${i}">${lock[i] ? '🔒 ' : ''}${n}</span>`).join('');
            const list = av.map((t, i) => i).filter(i => tr[i] === S.tab);
            $o('#grid').innerHTML = lock[S.tab] ? '<p class="sm">아직 잠겨 있다. 기술을 더 연구하면 열린다.</p>' : list.map(i => `<div class="card" data-m="${i}" style="width:104px;padding:6px;cursor:pointer;${S.msel === i ? 'border-color:#a33;background:#ffe3b8' : ''}"><canvas width="90" height="56" data-ic="${i}" style="width:90px;height:56px;background:#e9dbb5"></canvas><div class="sm" style="text-align:center">${dmOf(av[i]) > 1.05 ? '🔥' : ''}${av[i].prod.n}</div></div>`).join('');
            ov.querySelectorAll('canvas[data-ic]').forEach(cn => { const t = av[+cn.dataset.ic], pr = partsOf(t), g = cn.getContext('2d'); pr.parts.slice(0, 3).forEach((q, i) => partIcon(g, q.k, 18 + i * 28, 30, .4, 1)); });
            const t = av[S.msel], cat = catOf(t), r = rivalFor(cat, G.y), k0 = craftK(t, n0), pr = partsOf(t);
            $o('#dt').innerHTML = `<div class="card"><b style="font-size:24px">${t.prod.n}</b> <span class="sm">${tierName[tr[S.msel]]} · ${pr.parts.map(q => q.n).join(' · ')}</span><div class="sm">재료 ${t.prod.cost}냥 × ${k0}개 · 시세 ~${Math.round(t.prod.price * dmOf(t))}냥${dmOf(t) > 1.05 ? ' (↑ 요즘 값이 뛰었다)' : ''} · 조립 부품 ${pr.parts.length}개</div><div class="sm">시장의 경쟁: <b>${r.name}</b> — 품질 ${r.q} · 값 ${r.v} · 납기 ${r.s}</div><canvas id="gr" width="400" height="190" style="width:100%;margin-top:6px"></canvas><div class="sm"><span style="color:#2a6fcf">━ 수요</span> <span style="color:#b98a10">━ 값</span> (시장 소식 기준 가정치)</div></div>`;
            graph($o('#gr').getContext('2d'), 400, 190, series(t.prod.n, t.prod.price * dmOf(t)));
            $o('#nx').disabled = lock[S.tab] || tr[S.msel] !== S.tab;
            ov.querySelectorAll('[data-tab]').forEach(e => e.onclick = () => { S.tab = +e.dataset.tab; const f = av.findIndex((x, i) => tr[i] === S.tab); if (f >= 0 && !lock[S.tab]) S.msel = f; rd(); });
            ov.querySelectorAll('[data-m]').forEach(e => e.onclick = () => { S.msel = +e.dataset.m; rd(); });
          };
          rd();
          $o('#nx').onclick = () => { S.t = av[S.msel]; S.ap = null; sBlue(false); };
        });
    }

    // ---- 2 설계도(작업 계획표): 자재 상점 → 가공 → 부품 → 조립 → 완성품. 부품마다 「만들기 / 사 오기」 ----
    function drawProduct(c, x, y, s, n) {   // n: 합쳐진 부품 수(조립 진행)
      const pr = S.ap || S.parts;
      if (S.cat === 'ride') {
        const wk = wheelKind();
        if (n >= 1 || n === -1) partIcon(c, 'body', x, y - 8 * s, s * 1.5, 1);
        if (n >= 3 || n === -1) { partIcon(c, 'axle', x, y + 14 * s, s * 1.5, 1); }
        if (n >= 2 || n === -1) { wheel(c, x - 36 * s, y + 20 * s, 24 * s, wk, T * 2 * (n === -2 ? 1 : 0)); wheel(c, x + 36 * s, y + 20 * s, 24 * s, wk, 0); }
      } else { pr.forEach((q, i) => { if (n === -1 || i < n) partIcon(c, q.k, x + (i - (pr.length - 1) / 2) * 38 * s, y + (i % 2 ? 6 : -6) * s, s * 1.2, 1); }); }
    }
    const plansOf = () => { const st = wsState(); st.plans = st.plans || {}; const n = S.t.prod.n; st.plans[n] = st.plans[n] || []; return st.plans[n]; };
    function blueCalc() {
      const st = wsState(), SIT = situation(), TR = TRADE(S.cat), base = S.t.prod.cost * S.k / S.ap.length;
      const o = { mat: 0, tr: 0, hrs: 0, days: 0, dur: 0, use: 0, bea: 0, made: 0 }, wo = WHEEL[WOPT] || null;
      S.ap.forEach((q, i) => {
        if (S.src[i] === 'buy') { const t = TR[S.trade[i]]; o.tr += base * t[1] * SIT.tradeM; o.days = Math.max(o.days, t[2]); o.dur += t[3] * 95; o.use += t[3] * 90; o.bea += t[3] * 85; }
        else { const g = GRADE[S.grade0[i]], m = S.bench0[i] === q.b ? 1 : .55, ti = tierOf(st, S.bench0[i]); o.made++; o.mat += base * g.c * (SIT.matM[S.bench0[i]] || 1) * (q.k === 'wrap' ? 1.25 : 1); o.hrs += procOf(q, S.bench0[i]).reduce((a, x) => a + x[2], 0); o.dur += (g.q * .8 + .2 * m) * 100 + 3 * ti; o.use += (m * .7 + g.q * .3) * 100 + 3 * ti; o.bea += (g.q * .7 + .3 * m) * 100 + (S.fin ? 10 : 0); }
      });
      const n = S.ap.length; if (S.cat === 'ride' && wo) { o.dur += wo.dur * n; o.com = Math.round(wo.ride + (o.use / n - 70) * .3 + (S.fin ? 3 : 0)); } o.dur = Math.round(o.dur / n); o.use = Math.round(o.use / n); o.bea = Math.round(o.bea / n);
      if (S.fin) { o.mat *= 1.08; o.hrs += 2; } const hMade = o.hrs; o.hrs += 2;
      const P = POL(), M = k => (P[k] == null ? 1 : P[k]);
      o.hrs = Math.max(1, Math.round(o.hrs * M('hrsM'))); o.mat = Math.round(o.mat * M('matM')); o.tr = Math.round(o.tr * M('tradeM')); o.days = Math.round(o.days * M('daysM'));
      const sk = Math.sqrt(S.k); o.wApp = Math.round(hMade * 4 * sk * M('wageM')); o.wMas = Math.round((2 + (S.fin ? 2 : 0)) * 9 * sk * M('wageM')); o.wCar = Math.round(o.made * 3 * sk * M('wageM')); o.wage = o.wApp + o.wMas + o.wCar;
      const st1 = wsState(); o.rent = Math.round(st1.cols * st1.rows * 3 * M('rentM'));
      o.total = o.mat + o.tr + o.wage + o.rent; o.labor = Math.ceil(o.hrs * S.k / 3);
      const at = P.attr || 0; o.dur += at; o.use += at; o.bea += at; if (o.com != null) o.com += at;
      o.rev = Math.round(M('revM') * S.t.prod.price * (SIT.dm[S.cat] || 1) * S.k * 1.05 * (o.com != null ? 1 + (o.com - 50) / 500 : 1)); o.sit = SIT; o.profit = o.rev - o.total;
      const q = S.rival.q; o.tgt = { dur: Math.max(30, q - 8), use: Math.max(30, q - 14), bea: Math.max(30, q - 20), com: Math.max(30, q - 25) };
      return o;
    }
    function savePlan() { const L = plansOf(); L[S.pi] = { opt: WOPT, grade: S.grade0.slice(), src: S.src.slice(), trade: S.trade.slice(), bench: S.bench0.slice(), fin: S.fin, k: S.k }; }
    function loadPlan(i) { const L = plansOf(), p0 = L[i]; S.pi = i; if (S.cat === 'ride') { const ok = wheelOpts(); WOPT = p0 && p0.opt && ok.includes(p0.opt) ? p0.opt : (ok.includes(WOPT) ? WOPT : ok[0]); S.ap = partsOf(S.t).parts; } const n = S.ap.length; S.grade0 = S.ap.map((q, j) => p0 && p0.grade[j] != null ? p0.grade[j] : 0); S.src = S.ap.map((q, j) => q.buyOnly ? 'buy' : (p0 && p0.src[j] ? p0.src[j] : 'make')); S.trade = S.ap.map((q, j) => q.buyOnly ? 3 : (p0 && p0.trade[j] != null ? p0.trade[j] : 0)); S.bench0 = S.ap.map((q, j) => p0 && p0.bench[j] ? p0.bench[j] : q.b); S.fin = !!(p0 && p0.fin); S.k = p0 && p0.k ? p0.k : S.k0; }
    function sBlue(keep) {
      const t = S.t; if (!keep || !S.ap) { WOPT = null; if (catOf(t) === 'ride') WOPT = wheelOpts()[0]; }
      const pr = partsOf(t);
      if (!keep || !S.ap) { S.cat = pr.cat; S.ap = pr.parts; S.rival = (HK.rival ? (HK.rival(rivalFor(pr.cat, G.y), S) || rivalFor(pr.cat, G.y)) : rivalFor(pr.cat, G.y)); S.k0 = craftK(t, n0); S.k = S.k0; S.selRow = 0; if (!plansOf().length) { loadPlan(0); savePlan(); } else loadPlan(0); }
      const TR = TRADE(S.cat), CW = 800, RH = 118, CH = Math.max(430, 70 + S.ap.length * RH);
      setStage('plan', `설계도 — ${t.prod.n} 작업 계획표`,
        `<div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap"><div style="flex:1 1 640px;overflow:auto" id="cvw"></div><div id="pn" style="flex:0 0 340px"></div></div>`,
        '<button id="bk">시장으로</button><span class="sm" style="color:#f6e6c0">부품을 눌러 고르고, 재료 칸·가공 칸·무역 칸을 눌러 바꾼다.</span><button id="nx" class="go">실행! 작업장 꾸리기 ▶</button>', () => {
          const c = document.createElement('canvas'); c.width = CW; c.height = CH; c.style.cssText = 'width:100%;max-width:' + CW + 'px;background:#2c4766;border-radius:8px;touch-action:none;display:block'; $o('#cvw').appendChild(c); const g = c.getContext('2d'); let hz = [];
          const chip = (x, y, w, h, txt, on, fn) => { g.fillStyle = on ? '#e8b84a' : '#44607f'; rr(g, x, y, w, h, 6); g.fill(); g.fillStyle = on ? '#2b1d0e' : '#d9e4f2'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText(txt, x + w / 2, y + h / 2 + 5); hz.push({ x, y, w, h, fn }); };
          const node = (x, y, kind, glyph, top, bot) => { g.fillStyle = '#e9dcb8'; if (kind === 'c') { g.beginPath(); g.arc(x + 27, y + 27, 27, 0, 7); g.fill(); g.strokeStyle = '#c89a54'; g.lineWidth = 3; g.stroke(); } else { rr(g, x, y, 54, 54, 8); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 2; g.stroke(); } g.fillStyle = '#2b1d0e'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText(glyph, x + 27, y + 32); if (top) { g.fillStyle = '#cfe0f5'; g.font = '13px sans-serif'; g.fillText(top, x + 27, y - 6); } if (bot) { g.fillStyle = '#ffe9b5'; g.font = '13px sans-serif'; g.fillText(bot, x + 27, y + 72); } };
          const link = (x1, y1, x2, y2) => { g.strokeStyle = '#f4f0e0'; g.lineWidth = 3; g.setLineDash([9, 7]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); };
          const panel = () => {
            const o = blueCalc(), L = plansOf(), at = (v, tg) => `<td style="background:${v >= tg ? '#9fd88f' : '#e9a0a0'};text-align:center;font-weight:bold">${v}</td><td style="text-align:center">${tg}</td>`;
            $o('#pn').innerHTML = `<div class="card"><b>문서</b><div class="sm">주문: <b>${t.prod.n}</b> × <button data-q="-1" style="padding:2px 10px;font-size:16px">−</button> <b>${S.k}</b> <button data-q="1" style="padding:2px 10px;font-size:16px">＋</button>개</div>
              <div class="sm" style="margin-top:4px">설계 도면: <select id="pl" style="font-size:16px">${L.map((x, i) => `<option value="${i}"${i === S.pi ? ' selected' : ''}>${i + 1}계획</option>`).join('')}</select> <button id="pa" style="padding:2px 8px;font-size:14px"${L.length >= 3 + (pv('planSlots', 0) | 0) ? ' disabled' : ''}>새 계획</button> <button id="pd" style="padding:2px 8px;font-size:14px"${L.length <= 1 ? ' disabled' : ''}>지우기</button></div></div>
              <div class="card" style="margin-top:8px"><b>디자인과 속성</b> <span class="sm">(경쟁: ${S.rival.name})</span><table><tr><th></th><th>현재</th><th>목표</th></tr><tr><td>튼튼함</td>${at(o.dur, o.tgt.dur)}</tr><tr><td>쓰임새</td>${at(o.use, o.tgt.use)}</tr><tr><td>아름다움</td>${at(o.bea, o.tgt.bea)}</tr>${o.com != null ? `<tr><td>승차감</td>${at(o.com, o.tgt.com)}</tr>` : ''}</table>${S.cat === 'ride' ? `<div class="sm" style="margin-top:4px">바퀴 방식: <select id="wo" style="font-size:16px">${wheelOpts().map(k => `<option value="${k}"${k === WOPT ? ' selected' : ''}>${WHEEL[k].n}</option>`).join('')}</select></div><div class="sm">${WOPT === 'wrap' ? '쇠가죽을 무두질해 물에 불려 감고 말리며 조인다 · 승차감↑ 아름다움↑ · 튼튼함↓ 자주 갈아야 함 [게임 가정]' : WOPT === 'tire' ? '고무 타이어는 수입품으로만 들여온다 · 승차감 가장↑' : '나무 살바퀴에 달군 쇠테를 씌워 식히며 조인다 · 튼튼함↑ 승차감 보통'}</div>` : ''}<div style="margin-top:4px"><label class="sm"><input type="checkbox" id="fin"${S.fin ? ' checked' : ''}> 옻칠·마감 (아름다움 +10, 재료 +8%, 2시간)</label></div></div>
              <div class="card" style="margin-top:8px"><table class="sm" style="white-space:nowrap"><tr><td>작업 시간</td><td>${o.hrs}시간</td><td>자재비</td><td>${fmt(o.mat)}냥</td></tr><tr><td>노동 시간</td><td>${o.labor}시간</td><td>급여</td><td>${fmt(o.wage)}냥</td></tr><tr><td>만들 부품</td><td>${o.made}/${S.ap.length}</td><td>사 오는 값</td><td>${fmt(o.tr)}냥</td></tr><tr><td>도착</td><td>${o.days ? o.days + '일 뒤' : '바로'}</td><td><b>대금</b></td><td><b>${fmt(o.total)}냥</b></td></tr><tr><td>예상 판매</td><td>${fmt(o.rev)}냥</td><td>수익</td><td class="${o.profit >= 0 ? 'good' : 'bad'}">${fmt(o.profit)}냥</td></tr></table><div class="sm">소지금 ${fmt(p.money)}냥</div></div>`;
            ov.querySelectorAll('[data-q]').forEach(e => e.onclick = () => { S.k = Math.max(1, Math.min(S.k0 * 2, S.k + +e.dataset.q)); savePlan(); draw(); });
            $o('#pl').onchange = e => { savePlan(); loadPlan(+e.target.value); draw(); };
            $o('#pa').onclick = () => { savePlan(); L.push(null); loadPlan(L.length - 1); savePlan(); draw(); };
            $o('#pd').onclick = () => { L.splice(S.pi, 1); loadPlan(0); draw(); };
            $o('#fin').onchange = e => { S.fin = e.target.checked; savePlan(); draw(); };
            const wo2 = $o('#wo'); if (wo2) wo2.onchange = e => { WOPT = e.target.value; S.ap = partsOf(S.t).parts; const p0 = null; S.grade0 = S.ap.map(() => 0); S.src = S.ap.map(q => q.buyOnly ? 'buy' : 'make'); S.trade = S.ap.map(q => q.buyOnly ? 3 : 0); S.bench0 = S.ap.map(q => q.b); S.selRow = 0; savePlan(); sBlue(true); };
          };
          const draw = () => {
            hz = []; g.fillStyle = '#2c4766'; g.fillRect(0, 0, CW, CH); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; for (let x = 0; x < CW; x += 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, CH); g.stroke(); } for (let y = 0; y < CH; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); }
            const o = blueCalc(), base = S.t.prod.cost * S.k / S.ap.length, mid = CH / 2, ax = 640;
            // 자재 상점 (고른 부품의 재료 3등급)
            const si = S.selRow, sb = S.bench0[si]; g.fillStyle = '#d8c28e'; rr(g, 6, 34, 150, 214, 8); g.fill(); g.fillStyle = '#2b1d0e'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText('자재 상점', 81, 56);
            GRADE.forEach((gr, gi) => { const y = 64 + gi * 60, on = S.grade0[si] === gi && S.src[si] === 'make'; g.fillStyle = on ? '#ffe3a0' : '#efe0b8'; rr(g, 12, y, 138, 54, 6); g.fill(); if (on) { g.strokeStyle = '#a33'; g.lineWidth = 2; g.stroke(); } g.fillStyle = '#2b1d0e'; g.font = 'bold 13px sans-serif'; g.textAlign = 'left'; g.fillText(BENCH[sb].mat[gi], 18, y + 16); g.font = '12px sans-serif'; g.fillText(`${gr.n} · ${fmt(Math.round(base * gr.c))}냥`, 18, y + 33); g.fillText(`품질 ${Math.round(gr.q * 100)}`, 18, y + 48); hz.push({ x: 12, y, w: 138, h: 54, fn: () => { S.src[si] = 'make'; S.grade0[si] = gi; } }); });
            g.fillStyle = '#cfe0f5'; g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillText(`(${S.ap[si].n}의 재료)`, 81, 262);
            S.ap.forEach((q, i) => {
              const y0 = 36 + i * RH, cy0 = y0 + 61, mk = S.src[i] !== 'buy', sel = i === S.selRow;
              if (sel) { g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, 160, y0 - 14, ax - 150, RH - 6, 8); g.fill(); }
              if (q.buyOnly) { g.fillStyle = '#6b6b6b'; rr(g, 172, y0 - 10, 64, 22, 6); g.fill(); g.fillStyle = '#c9c9c9'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('만들 수 없다', 204, y0 + 5); } else chip(172, y0 - 10, 64, 22, '만들기', mk, () => { S.src[i] = 'make'; S.selRow = i; }); chip(240, y0 - 10, 70, 22, '사 오기', !mk, () => { S.src[i] = 'buy'; S.selRow = i; });
              g.fillStyle = '#ffe9b5'; g.font = 'bold 14px sans-serif'; g.textAlign = 'left'; g.fillText(`${i + 1}. ${q.n}`, 322, y0 + 6);
              if (mk) {
                const b = S.bench0[i], pc = procOf(q, b);
                node(180, y0 + 34, 's', BENCH[b].mat[S.grade0[i]].slice(0, 3), '원자재', GRADE[S.grade0[i]].n); hz.push({ x: 180, y: y0 + 34, w: 54, h: 54, fn: () => { S.selRow = i; S.grade0[i] = (S.grade0[i] + 1) % 3; } });
                pc.forEach((pp, k) => { const nx = 270 + k * 84; link(k ? nx - 30 : 234, cy0, nx, cy0); node(nx, y0 + 34, 'c', pp[1], `${pp[2]}시간`, pp[0]); hz.push({ x: nx, y: y0 + 34, w: 54, h: 54, fn: () => { S.selRow = i; const ks = Object.keys(BENCH); S.bench0[i] = ks[(ks.indexOf(S.bench0[i]) + 1) % ks.length]; } }); });
                link(270 + (pc.length - 1) * 84 + 54, cy0, 520, cy0);
              } else {
                if (o.sit.blocked && S.trade[i] >= 2 && !q.buyOnly) S.trade[i] = 0; const t2 = TR[S.trade[i]]; g.fillStyle = '#e9dcb8'; rr(g, 180, y0 + 34, 262, 54, 8); g.fill(); g.strokeStyle = '#c89a54'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#2b1d0e'; g.font = 'bold 15px sans-serif'; g.textAlign = 'left'; g.fillText('🛒 ' + t2[0], 190, y0 + 56); g.font = '13px sans-serif'; g.fillText(`값 ${fmt(Math.round(base * t2[1]))}냥 · 도착 ${t2[2]}일 · 품질 ${Math.round(t2[3] * 100)}`, 190, y0 + 76); hz.push({ x: 180, y: y0 + 34, w: 262, h: 54, fn: () => { S.selRow = i; let nx = S.trade[i]; for (let z = 0; z < TR.length; z++) { nx = (nx + 1) % TR.length; if (q.buyOnly && nx < 2) continue; if (!(o.sit.blocked && nx >= 2)) break; } S.trade[i] = nx; } }); g.fillStyle = '#9ab6d6'; g.font = '12px sans-serif'; g.fillText(o.sit.blocked ? '(전쟁 중이라 먼 상단·외국 길이 막혔다)' : '(누르면 다른 상인으로 바뀐다)', 190, y0 + 102); link(442, cy0, 520, cy0);
              }
              node(520, y0 + 34, 's', q.n.slice(0, 3), '부품', mk ? '직접 만듦' : '사 옴'); hz.push({ x: 520, y: y0 + 34, w: 54, h: 54, fn: () => { S.selRow = i; } });
              link(574, cy0, ax, mid);
            });
            node(ax, mid - 27, 'c', '조립', '조립 2시간', null); link(ax + 54, mid, 710, mid); node(716, mid - 27, 's', S.t.prod.n.slice(0, 3), '완성품', S.k + '개');
            panel();
          };
          c.addEventListener('pointerdown', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) * CW / r.width, y = (e.clientY - r.top) * CH / r.height; const h = hz.slice().reverse().find(z => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h); if (h) { h.fn(); savePlan(); draw(); } });
          S.bluePick = (i, how) => { if (how === 'buy') S.src[i] = 'buy'; else S.src[i] = 'make'; savePlan(); draw(); };
          draw();
          $o('#bk').onclick = () => { savePlan(); sOrder(); };
          $o('#nx').onclick = () => {
            const o = blueCalc(); savePlan();
            if (o.sit.blocked && S.ap.some(q => q.buyOnly)) { say('전쟁 중이라 먼 나라와의 무역길이 막혔다. 고무 타이어는 들여올 수 없다.'); return; }
            if (p.money < o.total) { say(`대금이 모자란다 (필요 ${fmt(o.total)}냥). 재료를 낮추거나 수량을 줄이자.`); return; }
            if (typeof matsShort === 'function') { const sh = matsShort(S.t, S.k); if (sh) { say(`자원이 모자란다: ${sh}. 「자원 창고 · 상단 조달」에서 구해 오자.`); return; } }
            S.mkIdx = []; S.ap.forEach((q, i) => { if (S.src[i] !== 'buy') S.mkIdx.push(i); });
            S.parts = S.mkIdx.map(i => S.ap[i]); S.bench = S.mkIdx.map(i => S.bench0[i]); S.grade = S.mkIdx.map(i => S.grade0[i]);
            S.calc = o; S.total = o.total; S.matTr = o.mat + o.tr; S.days = o.days; S.t0 = Date.now(); S.hits = []; S.res = null; sBuild();
          };
        });
    }
    const sPlan = () => sBlue(true);

    // ---- 3 작업장 꾸리기: 작업대를 끌어다 놓는다 ----
    function saveItems() { const st = wsState(); st.items = []; S.tok.forEach((t, i) => { const v = S.cell[i]; if (v) st.items.push({ b: t.b, c: v.c, r: v.r }); }); }
    function shopPanel() {
      const st = wsState(); const m = document.createElement('div'); m.style.cssText = 'position:absolute;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:5;border-radius:9px';
      const bx = document.createElement('div'); bx.style.cssText = 'background:#f3e7c9;border:3px solid #8a4b2a;border-radius:12px;padding:16px 20px;width:min(760px,94%);max-height:90%;overflow:auto;font-size:18px'; m.appendChild(bx); ov.appendChild(m);
      const draw = () => {
        bx.innerHTML = '<div style="font-weight:bold;font-size:22px;margin-bottom:8px">기계 사기 — 시대와 기술이 오르면 새 기계가 나온다</div><table>' + Object.keys(MACH).map(b => { const t = tierOf(st, b), nx = MACH[b][t + 1]; const okT = nx && (!nx[1] || has(nx[1])); return `<tr><td><b>${b === 'asm' ? '조립대' : BENCH[b].n}</b></td><td>지금: ${MACH[b][t][0]} ${'★'.repeat(t)}</td><td>${nx ? `다음: ${nx[0]} (${nx[2]}냥${nx[1] && !has(nx[1]) ? ' · 기술 필요' : ''})` : '더 없음'}</td><td>${nx ? `<button data-by="${b}"${okT && p.money >= nx[2] ? '' : ' disabled'}>사기</button>` : ''}</td></tr>`; }).join('') + `</table><p class="sm">기계가 좋을수록 가공의 초록 칸이 넓고 품질이 오른다. 소지금 ${fmt(p.money)}냥</p><div style="text-align:right"><button id="shx">닫기</button></div>`;
        bx.querySelectorAll('[data-by]').forEach(e => e.onclick = () => { const b = e.dataset.by, t = tierOf(st, b), nx = MACH[b][t + 1]; if (!nx || (nx[1] && !has(nx[1])) || p.money < nx[2]) return; p.money -= nx[2]; st.tier[b] = t + 1; try { refresh(); } catch (er) {} draw(); });
        bx.querySelector('#shx').onclick = () => { m.remove(); sBuild(); };
      };
      draw();
    }
    function sBuild() {
      const st = wsState(); dims(st);
      S.tok = S.parts.map((q, i) => ({ b: S.bench[i], pi: i })); S.tok.push({ b: 'asm', pi: -1 }); S.cell = S.keepCell || {}; S.keepCell = null; S.drag = null; S.sel = null;
      if (!Object.keys(S.cell).length) { const used = new Set(), taken = new Set(); S.tok.forEach((t, i) => { const k = st.items.findIndex((it, j) => !used.has(j) && it.b === t.b && it.c < COLS && it.r < ROWS && !(it.c === DOOR.c && it.r === DOOR.r) && !(it.c === EXIT.c && it.r === EXIT.r) && !taken.has(it.c + ',' + it.r)); if (k >= 0) { used.add(k); taken.add(st.items[k].c + ',' + st.items[k].r); S.cell[i] = { c: st.items[k].c, r: st.items[k].r }; } }); }
      setStage('build', `작업장 꾸리기 — 바닥 ${COLS}×${ROWS}칸 (벽을 밀어 넓히고, 기계를 사서 들인다)`,
        `<div id="cvh"></div><p class="sm">넓힌 바닥과 들인 기계는 저장되어 다음 주문 때도 남는다. 왼쪽 작업대를 끌어 바닥 칸에 놓는다(눌러서 고른 뒤 칸을 눌러도 된다). 일꾼은 <b>입구 → 1번 → 2번 → … → 조립대 → 납품</b> 순서로 걷는다. 가까이 놓을수록 납기가 빠르다.</p>`,
        `<button id="bk">이전</button><span><button id="w1"${COLS >= COLS_MAX || p.money < WALL_COST(ROWS) ? ' disabled' : ''}>벽 밀기 가로+1 (${fmt(WALL_COST(ROWS))}냥)</button> <button id="w2"${ROWS >= ROWS_MAX || p.money < WALL_COST(COLS) ? ' disabled' : ''}>세로+1 (${fmt(WALL_COST(COLS))}냥)</button> <button id="sh">기계 사기</button> <button id="rs">다시 놓기</button></span><button id="nx" class="go" disabled>일 시작 ▶</button>`, () => {
          const c = mkCanvas($o('#cvh'), true);
          const trayY = i => 20 + i * 96;
          const tokAt = (x, y) => { if (x > 112) return -1; for (let i = 0; i < S.tok.length; i++) if (!S.cell[i] && y >= trayY(i) && y <= trayY(i) + 88) return i; return -1; };
          const cellAt = (x, y) => { if (V3on) { const rc = cv.getBoundingClientRect(), k = V3.cellAt(rc.left + x * rc.width / W, rc.top + y * rc.height / H); return (k && k.c >= 0 && k.c < COLS && k.r >= 0 && k.r < ROWS) ? { c: k.c, r: k.r } : null; } const q = Math.floor((x - GX) / CELL), r = Math.floor((y - GY) / CELL); return (q >= 0 && q < COLS && r >= 0 && r < ROWS) ? { c: q, r } : null; };
          const free = v => v && !(v.c === DOOR.c && v.r === DOOR.r) && !(v.c === EXIT.c && v.r === EXIT.r) && benchAt(v.c, v.r) < 0 && !(wsState().rest || []).some(z => z.c === v.c && z.r === v.r);
          const upd = () => { $o('#nx').disabled = Object.keys(S.cell).length < S.tok.length; };
          c.addEventListener('pointerdown', e => { const m = pt(e); let ti = tokAt(m.x, m.y); if (ti < 0) { const cl = cellAt(m.x, m.y); if (cl) { const b = benchAt(cl.c, cl.r); if (b >= 0) { ti = b; delete S.cell[b]; upd(); } } } if (ti >= 0) { S.drag = { ti, x: m.x, y: m.y, cx: e.clientX, cy: e.clientY }; S.sel = ti; try { c.setPointerCapture(e.pointerId); } catch (er) {} } else if (S.sel != null && !S.cell[S.sel]) { const cl = cellAt(m.x, m.y); if (free(cl)) { S.cell[S.sel] = cl; S.sel = null; upd(); } } });
          c.addEventListener('pointermove', e => { if (S.drag) { const m = pt(e); S.drag.x = m.x; S.drag.y = m.y; S.drag.cx = e.clientX; S.drag.cy = e.clientY; } });
          c.addEventListener('pointerup', e => { if (!S.drag) return; const m = pt(e), d = S.drag; S.drag = null; const cl = cellAt(m.x, m.y); if (free(cl)) { S.cell[d.ti] = cl; S.sel = null; } upd(); });
          if (V3on) V3.setFocus(null);
          loop(dt => {
            const g = ctx; floor(g); v3frame(dt, -1, S.drag ? { ti: S.drag.ti, cx: S.drag.cx, cy: S.drag.cy, ok: !!free(cellAt(S.drag.x, S.drag.y)) } : null); drawBenches(g, -1);
            g.fillStyle = '#3a2716'; g.fillRect(0, 0, 118, H);
            S.tok.forEach((t, i) => { if (S.cell[i]) return; const y = trayY(i); g.fillStyle = S.sel === i ? '#ffe3b8' : '#efe0b8'; rr(g, 8, y, 102, 88, 8); g.fill(); benchIcon(g, t.b, 20, y - 4, 78, false); g.fillStyle = '#2b1d0e'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.fillText((t.b === 'asm' ? '조립대' : `${t.pi + 1}.${BENCH[t.b].n}`) + '★'.repeat(tierOf(wsState(), t.b)), 59, y + 82); });
            if (S.drag && !V3on) { const t = S.tok[S.drag.ti]; g.globalAlpha = .8; benchIcon(g, t.b, S.drag.x - CELL / 2, S.drag.y - CELL / 2, CELL, false); g.globalAlpha = 1; const cl = cellAt(S.drag.x, S.drag.y); if (cl) { g.strokeStyle = free(cl) ? '#3a9a3a' : '#c33'; g.lineWidth = 3; g.strokeRect(GX + cl.c * CELL + 2, GY + cl.r * CELL + 2, CELL - 4, CELL - 4); } }
            const all = Object.keys(S.cell).length === S.tok.length; if (all) { S.walk = walkLen(); g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, 640, 14, 340, 40, 8); g.fill(); g.fillStyle = '#f6e6c0'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText(`걸음 수 ${S.walk}칸 (짧을수록 빠름)`, 810, 40); }
            side(g);
          });
          $o('#bk').onclick = () => { saveItems(); sPlan(); }; $o('#rs').onclick = () => { S.cell = {}; S.sel = null; upd(); };
          $o('#w1').onclick = () => { if (p.money < WALL_COST(ROWS) || st.cols >= COLS_MAX) return; p.money -= WALL_COST(ROWS); st.cols++; S.keepCell = Object.assign({}, S.cell); try { refresh(); } catch (er) {} sBuild(); };
          $o('#w2').onclick = () => { if (p.money < WALL_COST(COLS) || st.rows >= ROWS_MAX) return; p.money -= WALL_COST(COLS); st.rows++; S.keepCell = Object.assign({}, S.cell); S.keepCell && Object.keys(S.keepCell).length; try { refresh(); } catch (er) {} sBuild(); };
          $o('#sh').onclick = () => { S.keepCell = Object.assign({}, S.cell); shopPanel(); };
          upd();
          $o('#nx').onclick = () => { S.walk = walkLen(); saveItems(); sWork(); };
        });
    }
    function route() { const pts = [DOOR]; S.parts.forEach((q, i) => { pts.push(S.cell[i]); pts.push(S.cell[S.tok.length - 1]); pts.push(DOOR); }); return pts; }
    function walkLen() { const A = S.cell[S.tok.length - 1]; let d = 0; const hop = (a, b) => Math.abs(a.c - b.c) + Math.abs(a.r - b.r); S.parts.forEach((q, i) => { const b = S.cell[i]; if (!b || !A) return; d += hop(DOOR, b) + hop(b, A) + (i < S.parts.length - 1 ? hop(A, DOOR) : hop(A, EXIT)); }); return d; }

    // ---- 4·5 가공 + 조립 (같은 작업장 그림 위에서) ----
    const STROKES = 3;
    const zoneW = i => Math.min(46, (16 + cra / 6 + 3 * tierOf(wsState(), S.bench[i]) + pv('zone', 0)) * hk('zone', S, 1));
    function walkTo(c, r, cb) { const w = S.w, x = cx(c), y = cy(r); w.path = [{ x, y: w.y }, { x, y }]; w.cb = cb; }
    function stepWorker(dt) {
      const w = S.w; if (!w.path.length) return;
      const tg = w.path[0], dx = tg.x - w.x, dy = tg.y - w.y, d = Math.hypot(dx, dy), sp = 300 * dt * pv('speedM', 1) * hk('speed', S, 1);
      if (d <= sp) { w.x = tg.x; w.y = tg.y; w.path.shift(); if (!w.path.length && w.cb) { const f = w.cb; w.cb = null; f(); } } else { w.x += dx / d * sp; w.y += dy / d * sp; w.walked = (w.walked || 0) + sp / CELL; w.face = dx; }
    }
    function sWork() {
      S.w = { x: cx(DOOR.c), y: cy(DOOR.r), path: [], carry: null, cb: null, walked: 0 }; S.wi = 0; S.stroke = 0; S.hits = S.parts.map(() => []); S.pile = []; S.asm = 0; S.mist = 0; S.prod = 0; S.t0 = Date.now(); S.mode = 'walk'; S.banner = ''; S.forging = false;
      setStage('work', '가공 — 일꾼이 부품을 들고 작업대를 돈다',
        `<div id="cvh"></div><p class="sm" id="hint"></p>`,
        '<button id="bk">그만두기</button><button id="hit" class="go" disabled>두드리기</button>', () => {
          const c = mkCanvas($o('#cvh'), true); if (V3on) V3.setFocus(null); const A = () => S.cell[S.tok.length - 1];
          const startPart = () => {
            if (S.wi >= S.parts.length) { S.mode = 'asm'; sAsm(); return; }
            const i = S.wi; S.w.carry = (g, x, y) => partIcon(g, S.parts[i].k, x, y, .55, 0); S.w.ci = { k: S.parts[i].k, st: 0 }; S.mode = 'walk'; $o('#hint').textContent = `${i + 1}번 부품 「${S.parts[i].n}」 재료를 들고 ${BENCH[S.bench[i]].n}로 간다…`;
            const b = S.cell[i]; walkTo(b.c, b.r, () => { S.mode = 'forge'; S.stroke = 0; S.mkT0 = T; $o('#hit').disabled = false; $o('#hint').textContent = `${BENCH[S.bench[i]].n}에서 「${S.parts[i].n}」 가공 — 붉은 표시가 초록 칸에 올 때 「두드리기」 (${STROKES}번)`; });
          };
          const afterForge = () => {
            const i = S.wi; $o('#hit').disabled = true; S.flash = 1; S.w.carry = (g, x, y) => partIcon(g, S.parts[i].k, x, y, .6, 1); S.w.ci = { k: S.parts[i].k, st: 1 }; S.mode = 'walk'; $o('#hint').textContent = `「${S.parts[i].n}」 완성 — 조립대로 가져간다`;
            const a = A(); walkTo(a.c, a.r, () => { S.pile.push(i); S.w.carry = null; S.w.ci = null; S.wi++; if (S.wi >= S.parts.length) { S.mode = 'asm'; sAsm(); } else { S.mode = 'walk'; walkTo(DOOR.c, DOOR.r, startPart); } });
          };
          const strike = () => {
            if (S.mode !== 'forge') return; const zw = zoneW(S.wi), pos = markerPos(), d = Math.abs(pos - 50), sc = d <= zw / 2 ? 1 : Math.max(0, 1 - (d - zw / 2) / 30);
            try { sfx('craft'); } catch (e) {} if (V3on && V3.benchPos(S.wi)) { const bp = V3.benchPos(S.wi); V3.spark(bp.x, 1.3, bp.z); } S.hits[S.wi].push(sc); S.stroke++; S.shake = .25; S.fbk = sc >= .8 ? '좋다!' : sc >= .4 ? '보통' : '빗나감'; S.fbT = T;
            if (S.stroke >= STROKES) afterForge();
          };
          const markerPos = () => (Math.sin((T - S.mkT0) / (1.4 - Math.min(.5, cra * .006)) * Math.PI * 2) + 1) / 2 * 100;
          S.mark = markerPos; S.zw = () => zoneW(S.wi); $o('#hit').onclick = strike; c.addEventListener('pointerdown', () => strike());
          $o('#bk').onclick = close;
          startPart();
          loop(dt => {
            const g = ctx; stepWorker(dt); S.shake = Math.max(0, S.shake - dt); S.flash = Math.max(0, S.flash - dt * 2);
            floor(g); v3frame(dt, S.mode === 'forge' ? S.wi : -1, null); drawBenches(g, S.mode === 'forge' ? S.wi : -1);
            // 조립대 위에 쌓인 부품
            const a = A(); if (!V3on) S.pile.forEach((pi, k) => partIcon(g, S.parts[pi].k, GX + a.c * CELL + 20 + k * 20, GY + a.r * CELL + 30, .42, 1)); if (!V3on) S.ap.filter((q, i) => S.src[i] === 'buy').forEach((q, k) => partIcon(g, q.k, GX + a.c * CELL + 20 + (S.pile.length + k) * 20, GY + a.r * CELL + 52, .42, 1));
            // 진행 중인 작업대의 부품: 가공 상태가 바뀌어 보인다
            if (S.mode === 'forge' && !V3on) { const b = S.cell[S.wi]; const stt = S.stroke >= STROKES - 1 ? 1 : 0; partIcon(g, S.parts[S.wi].k, GX + b.c * CELL + CELL / 2 + (S.shake ? Math.sin(T * 60) * 3 : 0), GY + b.r * CELL + 26, .7, S.stroke >= 2 ? 1 : 0); if (S.shake > 0) { g.fillStyle = 'rgba(255,220,120,.7)'; for (let k = 0; k < 4; k++) g.fillRect(GX + b.c * CELL + CELL / 2 + (k - 1.5) * 12, GY + b.r * CELL + 8 - S.shake * 30, 4, 4); } }
            worker(g, S.w.x, S.w.y, S.w.carry, T * (S.w.path.length ? 1 : 0));
            if (S.mode === 'forge') { const b = S.cell[S.wi], zw = zoneW(S.wi), bx = Math.max(10, Math.min(W - 250, GX + b.c * CELL + CELL / 2 - 120)), by = GY + b.r * CELL - 34 < 4 ? GY + b.r * CELL + CELL + 6 : GY + b.r * CELL - 34;
              g.fillStyle = 'rgba(0,0,0,.6)'; rr(g, bx - 6, by - 6, 252, 32, 6); g.fill(); g.fillStyle = '#d9c9a3'; g.fillRect(bx, by, 240, 20); g.fillStyle = '#7bbf6a'; g.fillRect(bx + 240 * (50 - zw / 2) / 100, by, 240 * zw / 100, 20); g.fillStyle = '#c33'; g.fillRect(bx + 240 * markerPos() / 100 - 3, by - 4, 6, 28);
              g.fillStyle = '#f6e6c0'; g.font = 'bold 18px sans-serif'; g.textAlign = 'left'; g.fillText(`${S.stroke}/${STROKES}`, bx + 250, by + 16); if (T - (S.fbT || -9) < .6) { g.fillStyle = '#fff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText(S.fbk, bx + 120, by - 14); } }
            side(g);
          });
        });
    }

    // ---- 조립: 조립대에서 부품이 하나로 합쳐진다 ----
    function sAsm() {
      S.asm = 0; S.mist = 0; S.prod = 0; S.shuf = S.ap.map((q, i) => i).sort(() => Math.random() - 0.5); if (S.shuf.every((v, i) => v === i)) S.shuf.reverse(); S.fly = null;
      setStage('asm', '조립 — 조립대에서 하나로 합친다', `<div id="cvh"></div><p class="sm" id="hint">설계도 번호 순서대로(1번 → ${S.ap.length}번) 부품을 눌러 끼우자. 순서가 틀리면 품질이 깎인다.</p>`,
        '<button id="bk">그만두기</button><span></span>', () => {
          const c = mkCanvas($o('#cvh'), true); $o('#bk').onclick = close; if (V3on) { V3.layout(S, { GX, GY, CELL, COLS, ROWS, DOOR, EXIT }, b => tierOf(wsState(), b), wsState().rest || []); const ab = V3.benchPos(S.tok.length - 1); if (ab) V3.setFocus(ab); }
          const slot = k => ({ x: 120 + k * Math.min(190, 700 / S.ap.length), y: 470 });
          c.addEventListener('pointerdown', e => {
            if (S.fly || S.mode === 'out') return; const m = pt(e);
            S.shuf.forEach((pi, k) => { if (pi < 0) return; const s = slot(k); if (Math.abs(m.x - s.x) < 60 && Math.abs(m.y - s.y) < 60) {
              if (pi === S.asm) { try { sfx('craft'); } catch (er) {} S.fly = { pi, k, t: 0 }; S.shuf[k] = -1; } else { S.mist++; S.shake = .3; try { sfx('craft'); } catch (er) {} S.fbk = '순서가 달라요'; S.fbT = T; } } });
          });
          loop(dt => {
            const g = ctx; S.shake = Math.max(0, S.shake - dt); stepWorker(dt);
            floor(g); v3frame(dt, S.tok.length - 1, null); drawBenches(g, S.tok.length - 1); const a = S.cell[S.tok.length - 1];
            // 큰 조립 장면: 가운데 작업 천 위에서 합쳐진다 (3D 판은 3D 조립대 위에서 합쳐진다)
            if (!V3on) { g.fillStyle = 'rgba(40,26,14,.55)'; rr(g, 160, 120, 680, 250, 14); g.fill(); g.fillStyle = '#c99a62'; rr(g, 200, 300, 600, 36, 8); g.fill();
            drawProduct(g, 500, 230, 2.2, S.prod); }
            if (S.fly) { S.fly.t += dt * 2.2; const s = slot(S.fly.k), q = Math.min(1, S.fly.t), ex = 500, ey = 240; partIcon(g, S.ap[S.fly.pi].k, s.x + (ex - s.x) * q, s.y + (ey - s.y) * q - Math.sin(q * Math.PI) * 60, 1.2 - q * .3, 1); if (S.fly.t >= 1) { S.asm++; S.prod = S.asm; S.fly = null; if (S.asm >= S.ap.length) { S.mode = 'out'; S.w.carry = (gg, x, y) => drawProduct(gg, x, y + 10, .6, -1); S.w.ci = { prod: true }; S.w.x = cx(a.c); S.w.y = cy(a.r); walkTo(EXIT.c, EXIT.r, () => { S.w.carry = null; sDeliver(); }); $o('#hint').textContent = '완성! 일꾼이 납품하러 간다…'; } } }
            g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 392, W, 140);
            S.shuf.forEach((pi, k) => { if (pi < 0) return; const s = slot(k); g.fillStyle = '#efe0b8'; rr(g, s.x - 56, s.y - 56, 112, 100, 10); g.fill(); partIcon(g, S.ap[pi].k, s.x, s.y - 8, 1.2, 1); g.fillStyle = '#2b1d0e'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText(S.ap[pi].n + (S.src[pi] === 'buy' ? ' (사 옴)' : ''), s.x, s.y + 34); });
            if (S.mode === 'out') worker(g, S.w.x, S.w.y, S.w.carry, T * (S.w.path.length ? 1 : 0));
            if (S.mist) { g.fillStyle = '#ffd0c0'; g.font = 'bold 18px sans-serif'; g.textAlign = 'right'; g.fillText(`실수 ${S.mist}번`, W - 16, 112); }
            if (T - (S.fbT || -9) < 1) { g.fillStyle = '#fff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText(S.fbk, 500, 108); }
            side(g);
          });
        });
    }

    // ---- 6 납품 ----
    function judge() {
      const TR = TRADE(S.cat); let qsum = 0, j = 0;
      S.ap.forEach((q, i) => { if (S.src[i] === 'buy') { qsum += (TR[S.trade[i]][3] * 0.9 + 0.08) * 100; } else { const h = S.hits[j].reduce((a, b) => a + b, 0) / Math.max(1, S.hits[j].length), match = S.bench[j] === q.b ? 1 : 0.55; qsum += (h * 0.45 + match * 0.25 + GRADE[S.grade[j]].q * 0.30) * 100 + 3 * tierOf(wsState(), S.bench[j]); j++; } });
      let ourQ = Math.max(5, Math.min(100, Math.round(qsum / S.ap.length - S.mist * 4 + Math.min(8, cra / 12) + (S.fin ? 3 : 0) - hk('qpen', S, 0))));
      const ourV = Math.round(100 * (S.matTr / (S.t.prod.cost * S.k)) / 1.4), secs = (Date.now() - S.t0) / 1000, minWalk = S.parts.length * 2 + 3;
      const ourS = Math.max(20, Math.min(160, Math.round(100 * (0.6 + 0.04 * (S.walk - minWalk) + 0.25 * Math.max(0, secs / 240 - 1)) / 0.9 + S.days * 2.5)));
      const r = S.rival, winQ = ourQ >= r.q, winV = ourV <= r.v, winS = ourS <= r.s, wins = [winQ, winV, winS].filter(Boolean).length;
      return { ourQ, ourV, ourS, winQ, winV, winS, wins, f: [0.6, 0.85, 1.05, 1.2][wins], secs: Math.round(secs) };
    }
    function sDeliver() {
      if (!S.res) S.res = judge(); const R = S.res, r = S.rival; R.n2 = Math.max(1, Math.round(S.k * R.f)); R.cost = S.total;
      const msg = ['경쟁 물건에 밀려 거의 팔리지 않는다. 헐값에 넘긴다.', '경쟁 물건과 비슷해 반쯤만 팔렸다.', '경쟁 물건보다 낫다는 소문이 났다.', '경쟁 물건을 모두 이겼다! 시장에서 불티나게 팔린다.'][R.wins];
      const ax = (nm, a, b, w) => `<tr><td>${nm}</td><td>${a}</td><td>${b}</td><td class="${w ? 'good' : 'bad'}">${w ? '이김' : '짐'}</td></tr>`;
      setStage('deliver', '납품 — 경쟁 물건과 겨루기',
        `<div id="cvh"></div><table><tr><th></th><th>우리 ${S.t.prod.n}</th><th>${r.name}</th><th></th></tr>${ax('품질 (높을수록 좋음)', R.ourQ, r.q, R.winQ)}${ax('값 (낮을수록 쌈)', R.ourV, r.v, R.winV)}${ax('납기 (낮을수록 빠름)', R.ourS, r.s, R.winS)}</table>
         <p><b>${msg}</b></p><p>물건 <b>${R.n2}개</b> (기본 ${S.k}개 × ${R.f}) · 재료비 ${fmt(R.cost)}냥 · 걸린 시간 ${R.secs}초 · 걸음 ${S.walk}칸</p><p class="sm">경쟁 기준선은 시대별 고증을 바탕으로 한 게임용 가정이다.</p>`,
        '<button id="bk">그만두기</button><button id="ok" class="go">납품하기 ▶</button>', () => {
          const c = mkCanvas($o('#cvh')); c.className = 'sm2'; c.height = 200; cv.style.height = 'auto'; const g = ctx;
          loop(() => { g.fillStyle = '#6e5336'; g.fillRect(0, 0, W, 200); drawProduct(g, 170, 112, 1.05, -1); for (let k = 0; k < Math.min(R.n2, 8); k++) drawProduct(g, 420 + k * 74, 130, .42, -1); g.fillStyle = '#f6e6c0'; g.font = 'bold 22px sans-serif'; g.textAlign = 'left'; g.fillText(`× ${R.n2}`, 270, 40); });
          $o('#bk').onclick = close;
          $o('#ok').onclick = async () => {
            if (UI.busy) return; UI.busy = true;
            try {
              if (p.money < R.cost) { await say('재료비가 모자란다.'); return; }
              close();
              if (!(await useDay())) return;
              p.money -= R.cost; p.prods[S.t.prod.n] = (p.prods[S.t.prod.n] || 0) + R.n2;
              if (typeof matsUseT === 'function') matsUseT(S.t, R.n2);
              try { sfx('craft'); } catch (e) {} grow('cra', (home ? 0.8 : 1.2) * (1 + R.wins * 0.15));
              G.news.push(`${S.t.prod.n} ${R.n2}개를 만들었다 (${r.name}과 ${R.wins}/3 승)`); const st0 = wsState(); st0.orders++; st0.sold += R.n2; try { if (window.WSCLI1210) WSCLI1210.deliver({ cat: S.cat, prod: S.t.prod.n, n: R.n2, wins: R.wins }); } catch (e) {} const out = { situation: (S.sit && S.sit.tags.map(t3 => t3[0])) || [], product: S.t.prod.n, target: S.k, made: R.n2, wins: R.wins, quality: R.ourQ, value: R.ourV, speed: R.ourS, rival: r.name, cost: R.cost, plan: { n: S.pi + 1, made: S.parts.map(q => q.n), bought: S.ap.filter((q, i) => S.src[i] === 'buy').map(q => q.n), days: S.days, finish: !!S.fin }, secs: R.secs, walk: S.walk, floor: { cols: st0.cols, rows: st0.rows }, items: st0.items.slice(), tier: Object.assign({}, st0.tier), home: !!home }; if (S.cat === 'ride' && WOPT) { out.wheel = WOPT; out.wheelInfo = WHEEL[WOPT]; const vh = st0.vehicles = st0.vehicles || {}; out.vehicle = vehAdd(vh, S.t.prod.n, WOPT, R.n2); } window.WS1210.last = out; try { window.WS1210.onResult && window.WS1210.onResult(out); } catch (e) {} LST.result.forEach(f => { try { f(out); } catch (e) {} });
              try { if (window.WSPOL1210) { out.xpGain = WSPOL1210.gain(out); const c0 = S.calc || {}; WSPOL1210.record({ day: G.y * 372 + (G.m || 1) * 31 + (G.d || 1), wageApp: c0.wApp || 0, wageMas: c0.wMas || 0, wageCarry: c0.wCar || 0, rent: c0.rent || 0, mat: c0.mat || 0, trade: c0.tr || 0, rev: Math.round(R.n2 * S.t.prod.price * ((S.sit && S.sit.dm[S.cat]) || 1)), eff: Math.round(R.ourQ), mist: S.mist, walkPct: Math.round(100 * S.walk / Math.max(1, S.walk + 12)), n: R.n2, product: S.t.prod.n, wins: R.wins }); WSPOL1210.checkBankrupt(out); } } catch (e) { console.warn('wspol', e); } await spend(1, 10);
            } finally { UI.busy = false; refresh(); }
          };
        });
    }
    S.api = { sOrder, S };
    sOrder();
    return S;
  }

  // 공방 주인 직업만 조립 미니게임을 한다(오너 12/10). 직업 id 는 설계4가 바꾸는 값에 맞춰 WS1210.ownerJobs 로 고친다. 다른 직업은 옛 공방.
  const OWNER = { jobs: ['workshopowner', 'workshop_owner', 'gongbang', 'pawnbroker', 'pawn'], test: /[?&]ws=force/ };
  function isOwner() {
    try {
      if (OWNER.test.test(location.search)) return true;
      if (typeof window.WS1210_OWNER === 'function') return !!window.WS1210_OWNER(G.p);
      const pr = G.p.prof; if (OWNER.jobs.includes(pr)) return true;
      const nm = (typeof profById === 'function' && profById(pr)) ? profById(pr).n : ''; return /공방\s*주인|공방주인|Workshop Owner/i.test(nm || '');
    } catch (e) { return false; }
  }
  window.craftWin = function (c, home) { if (!isOwner()) return OLD(c, home); try { return open(c, home); } catch (e) { console.error('ws1210', e); return OLD(c, home); } };
  window.WS1210 = { OWNER, isOwner, start: (c, home) => open(c, home), state: wsState, MACH, onResult: null, last: null, key: 'ws1210', get L() { return { CELL, GX, GY, COLS, ROWS }; }, open, rivalFor, partsOf, catOf, RIVAL, version: 3, WHEEL, hooks: HK, vehMix, vehFat: n => { const v = (wsState().vehicles || {})[n]; return v ? vehFat(v) : null; }, vehAdd: (n, wid, cnt) => WHEEL[wid] ? vehAdd(wsState().vehicles = wsState().vehicles || {}, n, wid, Math.max(0, cnt | 0)) : null, on: (ev, fn) => { (LST[ev] = LST[ev] || []).push(fn); return () => { LST[ev] = LST[ev].filter(x => x !== fn); }; }, off: (ev, fn) => { LST[ev] = (LST[ev] || []).filter(x => x !== fn); }, rest: { get: () => (wsState().rest || []).slice(), set: l => { wsState().rest = (l || []).map(v => ({ c: v.c | 0, r: v.r | 0, kind: v.kind || 'pyeongsang' })); } } };
})();
