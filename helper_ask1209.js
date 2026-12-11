/* ==== helper_ask1209.js (12/09 설계봇1): 방자·방년이에게 아무거나 물어보기 — 유료 AI 없이 낱말 찾기로 답한다
   - 도우미 상자(#hp1209)에 「물어보기」 입력칸을 붙인다. 질문 속 낱말로 아래 도움말 목록(ASK_KB)을 점수 매겨 가장 맞는 답 하나(+「해 주기」 창 열기)를 방자/방년이 말투로.
   - 지금 상황(돈·체력)과 직업·장 퀘스트 이야기는 게임 값을 읽어 끼워 넣는다. 못 찾으면 말투대로 얼버무리고 물어볼 만한 것을 알려 준다.
   - 읽기만 한다: 게임을 바꾸는 건 「해 주기」(창 열기)뿐. 한국어 기본, 다른 언어는 영어 한 줄로 안내(2차에 번역).
   - Unity판도 같은 KB 를 그대로 옮겨 쓴다(ASK_KB 는 순수 데이터). Claude 앱 연결(MCP)은 이 위에 얹는 선택 기능. */
(function () {
  'use strict';
  if (window.AskHelper1209) return;
  /* ---- 도움말 목록: k=낱말(소문자, 하나라도 들어 있으면 점수), b=방자 말투, n=방년이 말투, go=열 창(선택) ---- */
  const ASK_KB = [
    { id: 'food', w: 4, k: ['배고', '밥', '국밥', '먹', '술', '간식', '야식', '저녁', '점심', '아침', '식사', '허기', '라면', '막걸리', '맛집', '출출', '요기'], b: '', n: '' },
    { id: 'money', w: 3, k: ['돈', '냥', '벌', '수입', '가난', '재산', '부자', '돈줄', '금전', '월급', '장사'], go: 'market',
      b: '돈은 이렇게 법니다요. 장터에서 교역을 하시고, 주막 허드렛일이나 직업에 맞는 건물 일을 하루 한 가지씩 하시고, 퀘스트를 풀면 보상으로 냥이 나옵니다요. 영지가 있으면 달마다 세금도 들어오지요.',
      n: '돈은 이렇게 벌어요. 장터에서 교역하고, 주막 허드렛일이나 직업에 맞는 건물 일을 하루 한 가지씩 하고, 퀘스트를 풀면 보상으로 냥이 나와요. 영지가 있으면 달마다 세금도 들어와요.' },
    { id: 'job', w: 3, k: ['직업', '전직', '직종', '일자리', '바꾸', '바꿀', '업종'], go: 'newgame', label: '새로 시작하러 가기',
      b: '직업은 처음 인물을 만들 때 정하는 것입니다요. 다른 직업을 해 보시려면 새로 시작에서 고르시지요. 직업마다 퀘스트 이야기가 따로 쌓이는 터라 그편이 좋습니다요.',
      n: '직업은 처음 인물을 만들 때 정하는 거예요. 다른 직업을 해 보고 싶으면 새로 시작에서 골라 주세요. 직업마다 퀘스트 이야기가 따로 쌓이니까 그게 좋아요.' },
    { id: 'quest', w: 3, k: ['퀘스트', '임무', '의뢰', '일감', '미션', '할일', '할 일', '과제', '목표'],
      b: '일감은 두 군데서 나옵니다요. 하나는 화면 왼쪽 아래 「시대 퀘스트」 띠인데, 받으러 갈 것 없이 시대에 맞는 퀘스트가 차례로 뜹니다요. 풀면 냥과 명성 보상이 있고, 기한이 달린 것은 남은 날이 띠에 보이며 넘기면 명성이 깎입니다요. 띠의 「?」를 누르면 규칙이 나옵니다요. 다른 하나는 주막 「의뢰 게시판」으로, 가까운 고을에서 들어온 의뢰를 그 고을 관아에서 풀면 사례와 명성이 따릅니다요.{QNOW}',
      n: '일감은 두 군데서 나와요. 하나는 화면 왼쪽 아래 「시대 퀘스트」 띠인데, 받으러 갈 것 없이 시대에 맞는 퀘스트가 차례로 떠요. 풀면 냥과 명성 보상이 있고, 기한이 달린 것은 남은 날이 띠에 보이며 넘기면 명성이 깎여요. 띠의 「?」를 누르면 규칙이 나와요. 다른 하나는 주막 「의뢰 게시판」으로, 가까운 고을에서 들어온 의뢰를 그 고을 관아에서 풀면 사례와 명성이 따라요.{QNOW}' },
    { id: 'gwana', w: 2, k: ['관아', '민원', '정책', '관직', '세금', '관청', '나랏일', '통치'], go: 'gwana',
      b: '관아에서는 민원과 정책과 관직을 보십니다요. 내 영지가 있으면 도시 개발·건설·징병·출병도 관아에서 하지요. 백성 만족이 떨어지거나 소요가 일면 거기부터 살피시지요.',
      n: '관아에서 민원, 정책, 관직을 봐요. 내 영지가 있으면 도시 개발·건설·징병·출병도 관아에서 해요. 백성 만족도가 떨어지거나 소요가 일면 거기부터 살펴보세요.' },
    { id: 'tavern', w: 2, k: ['주막', '소문', '술집', '주모', '정보', '풍문'], go: 'tavern',
      b: '주막에서는 사람들과 대화하고, 5냥 내고 쉬고, 허드렛일로 돈도 벌고, 의뢰 게시판도 봅니다요. 주모가 소문도 전해 주지요.',
      n: '주막에서는 사람들과 대화하고, 5냥 내고 쉬고, 허드렛일로 돈도 벌고, 의뢰 게시판도 봐요. 주모가 소문도 전해 줘요.' },
    { id: 'market', w: 2, k: ['장터', '저잣거리', '시장', '물건', '팔기', '사기', '구매', '판매', '거래', '상점', '교역'], go: 'market',
      b: '장터는 물건이 오가는 저잣거리입니다요. 「교역」으로 팔 건 팔고 살 건 사시되, 돈이 바닥나지 않게만 하시지요.',
      n: '장터는 물건이 오가는 저잣거리예요. 「교역」으로 팔 건 팔고 살 건 사세요. 돈이 바닥나지 않게만 조심하고요.' },
    { id: 'battle', w: 3, k: ['전투', '싸움', '싸우', '전쟁', '난리', '왜적', '적군', '침공', '침략', '병사', '군사', '출전', '공격', '수비', '방어'],
      b: '싸움은 내 영지의 관아에서 「출병」으로 나가십니다요. 싸움판에서는 진형을 고르시고, 위태로우면 후퇴도 하실 수 있지요. 난리가 가까우면 부대를 미리 모아 두시지요.',
      n: '전투는 내 영지의 관아에서 「출병」으로 나가요. 싸움판에서는 진형을 고르고, 위태로우면 후퇴도 할 수 있어요. 난리 조짐이 보이면 미리 부대를 모아 두세요.', go: 'gwana' },
    { id: 'corps', w: 3, k: ['부대', '군대', '모집', '징병', '장수', '병력', '편성'], go: 'corps',
      b: '부대는 아래쪽 「부대」 단추의 부대 창에서 꾸리십니다요. 군인은 모은 뒤 공방 「병사 무장」에서 무장시키지요. 징병은 관아에서 합니다요.',
      n: '부대는 아래쪽 「부대」 단추의 부대 창에서 꾸려요. 군인은 모은 뒤 공방 「병사 무장」에서 무장시켜요. 징병은 관아에서 해요.' },
    { id: 'map', w: 2, k: ['지도', '영지', '고을', '도시', '이동', '여행', '점령', '땅', '성'],
      b: '아래쪽 「지도」 단추로 지도를 보십니다요. 다른 고을로 가시려면 항구의 「바닷길로 떠나기」나 철도역의 「기차로 떠나기」도 있지요.',
      n: '아래쪽 「지도」 단추로 지도를 봐요. 다른 고을로 가려면 항구의 「바닷길로 떠나기」나 철도역의 「기차로 떠나기」도 있어요.' },
    { id: 'rest', w: 3, k: ['체력', '피곤', '쉬', '휴식', '지쳐', '기력', '잠', '아프'],
      b: '쉬시려면 나의 집에서 「휴식(무료)」, 주막에서는 5냥 내고 「휴식」을 하십니다요. 몸이 상하면 일도 싸움도 안 되지요.',
      n: '쉬려면 나의 집에서 「휴식(무료)」, 주막에서는 5냥 내고 「휴식」을 해요. 몸이 상하면 일도 싸움도 안 돼요.' },
    { id: 'save', w: 3, k: ['저장', '불러오기', '세이브', '로드', '이어하기', '이어서'],
      b: '저장은 나의 집의 「저장」이나 설정 창의 「저장」에서 합니다요. 저장 칸은 모두 {SLOTS}입니다요. 불러오기는 설정에서, 처음 화면에서는 「이어하기」로 하시지요. 이 브라우저에 저장됩니다요.',
      n: '저장은 나의 집의 「저장」이나 설정 창의 「저장」에서 해요. 저장 칸은 모두 {SLOTS}예요. 불러오기는 설정에서, 처음 화면에서는 「이어하기」로 해요. 이 브라우저에 저장돼요.' },
    { id: 'research', w: 2, k: ['연구', '학문', '기술', '발명', '서원', '공부', '학당'],
      b: '연구는 서원이나 나의 집에서 「연구」를 고르십니다요. 연구 목표가 비어 있으면 달만 아깝게 갑니다요.',
      n: '연구는 서원이나 나의 집에서 「연구」를 골라요. 연구 목표가 비어 있으면 달만 아깝게 지나가요.' },
    { id: 'family', w: 2, k: ['상속', '대를', '후계', '가문', '세도가', '집안'],
      b: '세도가의 저택에서는 「세도가 방문」을 하십니다요. 대를 이을 때는 재산이 이어집니다요.',
      n: '세도가의 저택에서는 「세도가 방문」을 해요. 대를 이을 때는 재산이 이어져요.' },
    { id: 'who', w: 4, k: ['누구', '이름', '넌', '너는', '정체', '소개'],
      b: '쇤네는 방자올시다요. 심부름은 동네 끝까지, 잔소리는 반만 하지요. 헤헤.',
      n: '저는 방년이예요. 장부든 살림이든 똑 부러지게 챙겨 드려요.' },
    { id: 'help', w: 1, k: ['도움', '뭐해', '뭘', '할 수', '기능', '어떻게', '도와', '모르겠', '막막', '처음', '시작'],
      b: '막막하시면 쇤네가 이렇게 합지요. ① 돈이 바닥인지 보시고 ② 탈 난 건물이 없나 보시고 ③ 시대 퀘스트를 하시면 됩니다요. 위의 말풍선이 그 순서로 알려 드립니다요.',
      n: '막막하면 이렇게 해 보세요. ① 돈이 바닥인지 보고 ② 탈 난 건물이 없나 보고 ③ 시대 퀘스트를 하세요. 위쪽 말풍선이 그 순서대로 알려 줘요.' },
  ];
  const HELLO = { k: ['안녕', '반가', '하이', '헬로', '고마', '감사', '수고'],
    b: '헤헤, 황송합니다요 나리. 궁금하신 걸 물어보십시오.', n: '네, 나리! 궁금하신 걸 물어보세요.' };
  const FALL = {
    b: ['거참, 쇤네는 그건 모릅니다요. 돈·퀘스트·부대·관아·저장 같은 건 자신 있지요. 헤헤.', '그건 쇤네 소관이 아니옵니다요. 살림살이 쪽으로 물어봐 주십시오.', '허, 엉뚱한 말씀이시옵니다. 쇤네는 게임 속 살림만 압니다요. 돈이나 일감 얘기는 어떠신지요?'],
    n: ['어머, 그건 저도 몰라요. 돈·퀘스트·부대·관아·저장 같은 건 자신 있어요.', '그건 제 일이 아니에요. 살림살이 쪽으로 물어봐 주세요.', '음… 엉뚱한 말씀이세요. 저는 게임 속 살림만 알아요. 돈이나 일감 얘기는 어때요?']
  };
  const norm = s => String(s || '').toLowerCase().replace(/[?？!！.,…~]/g, ' ').replace(/\s+/g, ' ').trim();
  function match(q) {
    const t = norm(q); if (!t) return null;
    let best = null, bs = 0;
    for (const e of ASK_KB) {
      let s = 0; for (const w of e.k) if (t.indexOf(w) >= 0) s += e.w + w.length * 0.1;
      if (s > bs) { bs = s; best = e; }
    }
    if (best) return best;
    if (HELLO.k.some(w => t.indexOf(w) >= 0)) return { id: 'hello', b: HELLO.b, n: HELLO.n };
    return null;
  }
  const lang = () => { try { return (window.LANG || window.lang || (window.G && G.lang) || document.documentElement.lang || 'ko').slice(0, 2); } catch (e) { return 'ko'; } };
  function dyn(e, who) {   // 지금 상황 한 줄
    try {
      if (!window.G || !G.p) return '';
      const money = G.p.money, sta = G.p.sta;
      if (e.id === 'money' && typeof money === 'number') return who === 'bangja' ? ` 지금 나리 돈주머니엔 ${Math.round(money)}냥입니다요.` : ` 지금 돈주머니엔 ${Math.round(money)}냥이 있어요.`;
      if (e.id === 'rest' && typeof sta === 'number') return who === 'bangja' ? ` 지금 체력은 ${Math.round(sta)}입니다요.` : ` 지금 체력은 ${Math.round(sta)}이에요.`;
    } catch (x) { }
    return '';
  }

  /* 먹을 것: 지금 고을에 실제로 있는 곳(24시간 편의점 > 주막)만 안내. 가게 이름은 게임의 BUILD[id].n, 음식 이름은 게임의 SNACK_FOOD 에 있을 때만 쓴다(없으면 이름 없이 안내).
     없으면 가장 가까운 고을의 곳을 알려 줌. 근거: BUILD(건물 이름표), SNACK_FOOD(가게가 파는 먹거리), c.bld(그 고을에 지어진 건물) */
  const FOOD = [
    { id: 'conv', dish: '삼각김밥', tail: '이라도 ', at: '에서 ' },
    { id: 'tavern', dish: '국밥', tail: ' 한 그릇 ', at: '에 가서 ' }
  ];
  function bname(id) { try { return String(BUILD[id].n || ''); } catch (e) { return ''; } }
  function dishOf(f) { try { return SNACK_FOOD.has(f.dish) ? f.dish : ''; } catch (e) { return ''; } }
  function foodLine(f, bj) { const n = bname(f.id), d = dishOf(f); if (!n) return ''; return (bj ? '배가 출출하시면 ' : '출출하시면 ') + n + f.at + (d ? d + f.tail : '') + '드시죠.'; }
  function foodAnswer(bj) {
    try {
      const here = G.cities[G.p.city], bl = (here && here.bld) || [];
      for (const f of FOOD) if (bl.includes(f.id)) { const s = foodLine(f, bj); if (s) return { text: s, go: f.id, id: 'food' }; }
      // 이 고을엔 없음 → 가장 가까운 고을
      let best = null, bd = 1e18;
      for (const cid in G.cities) {
        const c = G.cities[cid]; if (!c || c === here || !c.bld) continue;
        const f = FOOD.find(x => c.bld.includes(x.id) && bname(x.id)); if (!f) continue;
        const d = (here && here.x != null && c.x != null) ? Math.hypot(c.x - here.x, c.y - here.y) : 1e9 + (+cid || 0);
        if (d < bd) { bd = d; best = { c, f }; }
      }
      if (best) return { text: (bj ? '이 고을엔 요깃거리 파는 곳이 없습니다요. 가장 가까운 곳은 ' : '이 고을엔 요깃거리 파는 곳이 없어요. 가장 가까운 곳은 ') + (best.c.name || '이웃 고을') + '의 ' + bname(best.f.id) + '이니 거기서 뭐라도 드시죠.', go: null, id: 'food' };
    } catch (e) { }
    return { text: (bj ? '이 근방엔 요깃거리 파는 곳이 없습니다요. ' : '이 근방엔 요깃거리 파는 곳이 없어요. ') + '다른 고을로 가서 뭐라도 드시죠.', go: null, id: 'food' };
  }
  /* 답 속 숫자·이름은 게임에서 읽는다: 저장 칸 수 = 게임의 저장 창(slotsHtml) 칸 수, 퀘스트 = 왼쪽 아래 「시대 퀘스트」 띠에 지금 떠 있는 것 */
  function saveSlots() { try { const n = (String(slotsHtml('save')).match(/data-s="/g) || []).length; return n > 0 ? n + '개' : '여러 개'; } catch (e) { return '여러 개'; } }
  function questNow(bj) {
    try {
      const box = document.getElementById('qs1209'); if (!box || box.hidden) return '';
      const rows = [...box.querySelectorAll('.qs-row')].map(r => { const t = r.querySelector('.qs-t'), d = r.querySelector('.qs-d'); return t ? t.textContent.trim() + (d ? '(' + d.textContent.trim() + ')' : '') : ''; }).filter(Boolean);
      if (!rows.length) return '';
      return (bj ? ' 지금 띠에 뜬 것은 「' : ' 지금 띠에 뜬 것은 「') + rows.join('」, 「') + (bj ? '」입니다요.' : '」예요.');
    } catch (e) { return ''; }
  }
  function fill(s, bj) { return s.indexOf('{') < 0 ? s : s.replace('{SLOTS}', saveSlots()).replace('{QNOW}', questNow(bj)); }
  let rot = 0;
  function answer(q, who) {
    const bj = who !== 'bangnyeon', key = bj ? 'b' : 'n';
    if (lang() !== 'ko') return { text: 'I can answer in Korean for now. / 지금은 한국어로만 답해요.', go: null, id: 'lang' };
    const e = match(q);
    if (!e) return { text: FALL[key][rot++ % FALL[key].length], go: null, id: 'none' };
    if (e.id === 'food') return foodAnswer(bj);
    return { text: fill(e[key], bj) + dyn(e, bj ? 'bangja' : 'bangnyeon'), go: e.go || null, label: e.label || '', id: e.id };
  }
  function openGo(go) {
    try {
      if (go === 'newgame') { if (typeof showScreen === 'function' && window.confirm('저장하지 않은 진행은 사라집니다. 처음 화면으로 갈까요?')) showScreen('title'); return; }
      if (go === 'corps' && typeof corpsWin === 'function') return corpsWin();
      if (typeof openBuilding === 'function') return openBuilding(go, true);
    } catch (e) { console.error('[ask1209]', e); }
  }
  /* ---- 화면: 도우미 상자 맨 아래에 입력칸 ---- */
  function css() {
    if (document.getElementById('ask1209-css')) return;
    const s = document.createElement('style'); s.id = 'ask1209-css';
    s.textContent = '#hp1209 .hp-ask{display:flex;gap:6px;margin-top:8px}#hp1209 .hp-ask input{flex:1;min-width:0;padding:7px 9px;border-radius:6px;border:1px solid #8a6a2a;background:#fffaf0;color:#2b1d0a;font:inherit;font-size:13px}#hp1209 .hp-ask button{padding:7px 12px;border-radius:6px;border:1px solid #b8913a;background:#6b4b1c;color:#fff3d6;font:inherit;font-size:13px;cursor:pointer}#hp1209 .hp-ans{margin:8px 0 0;padding:8px 10px;border-radius:6px;background:rgba(120,80,20,.12);font-size:13.5px;line-height:1.55}#hp1209 .hp-ans button{margin-top:6px;display:block}';
    document.head.appendChild(s);
  }
  function who() { try { return JSON.parse(localStorage.getItem('hp1209') || '{}').who || ''; } catch (e) { return ''; } }
  function attach() {
    const ov = document.getElementById('hp1209');
    if (!ov || ov.hidden || ov.classList.contains('hp-pick') || ov.classList.contains('hp-subov') || ov.classList.contains('hp-auto')) return;
    const box = ov.querySelector('.hp-box'); if (!box || box.querySelector('.hp-ask')) return;
    const w = who(); if (!w) return; css();
    const row = document.createElement('div'); row.className = 'hp-ask';
    row.innerHTML = '<input type="text" maxlength="80" placeholder="' + (w === 'bangja' ? '방자에게 물어보기…' : '방년이에게 물어보기…') + '" aria-label="물어보기"><button type="button">물어보기</button>';
    box.appendChild(row);
    const inp = row.querySelector('input'), btn = row.querySelector('button');
    const go = () => {
      const q = inp.value.trim(); if (!q) return;
      const r = answer(q, w);
      let a = box.querySelector('.hp-ans'); if (!a) { a = document.createElement('div'); a.className = 'hp-ans'; box.appendChild(a); }
      a.innerHTML = ''; const p = document.createElement('div'); p.textContent = r.text; a.appendChild(p);
      if (r.go) { const b = document.createElement('button'); b.type = 'button'; b.className = 'hp-do'; b.textContent = r.label || '해 주기'; b.addEventListener('click', () => { try { Helper1209.close(); } catch (e) { } openGo(r.go); }); a.appendChild(b); }
      a.dataset.id = r.id; inp.value = '';
    };
    btn.addEventListener('click', go); inp.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') go(); });
    ['keyup', 'keypress'].forEach(t => inp.addEventListener(t, ev => ev.stopPropagation()));
  }
  setInterval(() => { try { attach(); } catch (e) { } }, 400);
  window.AskHelper1209 = { ASK_KB, match, answer };
})();
