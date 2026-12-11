/* workshop_policy1210.js — 공방 주인 전용: 「공방정책」(공방 연구 트리) · 「경영 장부」(경제 통계) · 파산.
   나라 테크·관아 정책과 별개. 상태는 모두 G.p.ws1210 안(세이브에 같이 저장):
     xp(남은 공방 경험) · xpAll(모은 경험 합) · pol{칸id:1} · ledger[최근 60건] · staff{app,wk,mas,carry,tech}(있으면 사용)
   workshop1210.js 가 부르는 곳: 납품 뒤 WSPOL1210.gain(out) · WSPOL1210.record(rec) · WSPOL1210.checkBankrupt(out).
   아이콘은 임시(색 타일+글자). 그림봇이 NODES[i].ic 자리를 그림으로 바꾸면 된다. 문자열은 L 한 곳(번역용). */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.WSPOL1210) return;

  // ---------- 문자열(번역은 여기만) ----------
  const L = {
    polTitle: '공방정책', polSub: '공방 경험으로 공방 운영 방식을 하나씩 고친다. 윗단을 열어야 아랫단이 열린다.',
    xp: '공방 경험', pt: '점', xpUnit: '경험', close: '닫기', research: '연구하기', opened: '연구 끝', back: '닫기',
    need: '필요', needTech: '필요한 나라 기술', needUp: '윗단을 먼저 열어야 한다', needXp: '공방 경험이 모자란다', techMiss: '나라 기술이 없다',
    effNow: '지금', effAfter: '연구 뒤', history: '고증', risk: '위험', okDone: '연구했다', tier: '단',
    gainHint: '공방 경험은 물건을 납품할 때마다 쌓인다 — 기본 8 + 만든 개수×2 + 경쟁에서 이긴 수×6.',
    statTitle: '경영 장부', statSub: '최근 납품 기록으로 셈한 공방 살림',
    prod: '작업자 생산성', prodU: '시간/일', effAvg: '평균 작업 효율', obst: '작업자 장애물', obstU: '실수·막힘', idle: '작업자 비노동 시간',
    est: '추정', estTotal: '예상 총합·손익', estMat: '예상 자재 비용', estRev: '예상 수령액', avg: '일일 평균', today: '오늘',
    cur: '현재', workers: '작업자', rent: '임대·땅세', cells: '칸', stock: '새 재고·자재', revL: '수령액·판매', other: '기타·사 온 부품', net: '하루 손익',
    noData: '아직 납품 기록이 없다. 물건을 납품하면 장부가 채워진다.', people: '명', perH: '냥/시간',
    bkTitle: '공방이 파산했습니다!',
    bkText: '감당 못 할 만큼 일을 벌였거나 셈을 소홀히 한 탓에, 이제는 되돌릴 수 없는 고개를 넘고 말았소. 일꾼들에게 품삯을 치르지 못하고 맡은 주문마저 지키지 못하니, 이 공방은 더 버틸 길이 없구려. 오늘의 잘못을 거울삼아 다시 일어서시오!',
    bkLoad: '불러오기', bkExit: '나가기', bkMoney: '소지금', bkFixed: '하루 고정비', bkLoss: '최근 손익',
    bkWhy: { neg: '소지금이 바닥을 뚫고 빚만 남았다.', fixed: '하루 고정비도 못 낼 만큼 돈이 말랐는데 장사마저 연달아 밑졌다.', test: '시험용 파산 화면' },
    rumor: '관아 아전과 너무 가깝다는 뇌물 소문이 장터에 돈다.',
    W: { app: '도제', wk: '일꾼', mas: '장인', carry: '운반꾼', tech: '기술자' },
    K: { zone: '가공 초록 칸', matM: '자재값', wageM: '품삯', hrsM: '작업 시간', tradeM: '사 오는 값', daysM: '도착일', revM: '판매값', wallM: '벽 넓히기 값', rentM: '땅세', speedM: '일꾼 걸음', planSlots: '계획 칸', attr: '속성 보정', rest: '피로 회복', mood: '일꾼 기분' }
  };

  // ---------- 갈래 · 칸 ----------
  const BR = [
    { id: 'work', n: '일꾼', c: '#9a5b34' }, { id: 'mach', n: '기계', c: '#5d6b7a' }, { id: 'mat', n: '자재', c: '#7d6a3a' }, { id: 'carry', n: '운반', c: '#4f7a4a' },
    { id: 'land', n: '땅·건물', c: '#8a4a4a' }, { id: 'plan', n: '계획', c: '#3f5f86' }, { id: 'rest', n: '쉼', c: '#6a4f86' }, { id: 'sell', n: '판매', c: '#a07a1e' }
  ];
  const COST = [2, 3, 3, 4, 5];   // 단별 점수
  const XPP = 20;                  // 1점 = 공방 경험 20
  // [갈래, 단, id, 이름, 아이콘 글자, 효과, 필요 테크, 설명, 고증, 위험]
  const RAW = [
    ['work', 0, 'w_appr', '도제 제도', '도제', { hrsM: -0.05 }, null, '어린 도제를 들여 잔일을 맡기고 장인은 손이 많이 가는 일에 집중한다.', '조선 장인은 스승 밑에서 잔심부름부터 배우며 기술을 대물림했다 . 경공장 장인 아래에는 조역이 붙었다.'],
    ['work', 1, 'w_honor', '장인 우대', '우대', { attr: 3, mood: 5 }, null, '솜씨 좋은 장인에게 이름과 대우를 주어 물건 품질을 올린다.', '경국대전 공전은 서울 관청 경공장·지방 외공장을 장부에 올려 대우하였다.'],
    ['work', 2, 'w_div', '분업', '분업', { hrsM: -0.10 }, null, '흙 고르기·빚기·굽기처럼 공정을 나눠 사람마다 한 가지만 맡긴다.', '사옹원 분원 사기소는 수비·성형·번조를 장인마다 나누어 맡았다.'],
    ['work', 3, 'w_roll', '공장안 정비', '공안', { wageM: -0.08 }, null, '일꾼 명부를 정리해 놀고 먹는 품을 줄인다.', '관청은 공장안「工匠案」에 장인 이름·솜씨를 적어 부역과 품삯을 관리했다.'],
    ['work', 4, 'w_free', '납포장 독립', '독립', { hrsM: -0.10, wageM: -0.05 }, null, '관청 부역 대신 베를 바치고 자유롭게 주문을 받아 일한다.', '17세기 뒤 장인은 장인가포라는 베를 내고 사사로이 물건을 만들어 파는 납포장이 늘었다.'],

    ['mach', 0, 'm_tool', '연장 손질', '연장', { zone: 2 }, null, '날을 벼리고 자루를 갈아 끼워 가공 손맛을 좋게 한다.', '대장간은 호미·낫·끌을 담금질해 날을 되살려 주었다.'],
    ['mach', 1, 'm_bell', '풀무 개량', '풀무', { zone: 3, hrsM: -0.05 }, 'furnace', '큰 발풀무로 불을 세게 일으켜 쇠·가마 일이 빨라진다.', '조선 야장은 발풀무·골풀무로 바람을 넣어 쇠를 녹였다.'],
    ['mach', 2, 'm_water', '물레방아 동력', '수차', { hrsM: -0.10, zone: 2 }, 'waterwheel', '물레방아 힘으로 톱질·방아질을 돌린다.', '박지원은 열하일기에서 수차·물레방아를 들여와 쓰자고 주장했다.'],
    ['mach', 3, 'm_steam', '증기 기계', '증기', { hrsM: -0.15, zone: 3 }, 'steam', '증기기관으로 망치·톱·방직기를 쉼 없이 돌린다.', '1883년 기기창이 세워져 서양식 증기 기계로 무기를 만들었다.'],
    ['mach', 4, 'm_elec', '전동기', '전동', { hrsM: -0.15, zone: 4 }, 'electric', '전기 모터로 작업대마다 따로 동력을 건다.', '1898년 한성전기회사가 세워져 서울에 전기가 들어왔다.'],

    ['mat', 0, 'a_scrap', '자투리 모으기', '자투', { matM: -0.05 }, null, '남은 나뭇조각·쇳조각을 모아 작은 부품에 다시 쓴다.', '목수는 자투리 나무로 소반 다리·쐐기 같은 소품을 만들었다.'],
    ['mat', 1, 'a_direct', '산지 직거래', '산지', { matM: -0.07 }, null, '나무·흙·쇠를 나는 곳에서 바로 사 와 중간 값을 뺀다.', '분원 사기장은 양구·광주 백토를 직접 실어 와 썼다.'],
    ['mat', 2, 'a_gye', '계「契」 자금', '계', { matM: -0.05, tradeM: -0.05 }, null, '장인들끼리 계를 모아 자재를 한꺼번에 싸게 들인다.', '조선 후기 상인·장인은 계를 짜서 돈을 모으고 물건을 함께 사들였다.'],
    ['mat', 3, 'a_iron', '헌 쇠 되살리기', '헌쇠', { matM: -0.08 }, 'furnace', '깨진 솥·헌 연장을 녹여 쇠를 다시 뽑는다.', '조선은 헌 쇠붙이를 거두어 무기·농기구로 다시 벼려 썼다.'],
    ['mat', 4, 'a_measure', '도량형 통일', '도량', { matM: -0.05, attr: 2 }, null, '자·되·저울을 하나로 맞춰 재료 낭비와 치수 틀림을 줄인다.', '1902년 평식원을 두어 도량형을 새로 정비했다.'],

    ['carry', 0, 'c_jige', '지게꾼', '지게', { speedM: 0.10, daysM: -0.05 }, null, '지게꾼을 두어 무거운 자재를 날라 일꾼 걸음을 아낀다.', '지게는 조선 사람이 가장 널리 쓴 짐 나르는 연장이다.'],
    ['carry', 1, 'c_cow', '소달구지', '달구', { speedM: 0.10, daysM: -0.10 }, 'road', '소달구지로 한 번에 많이 실어 나른다.', '길이 닦인 고을에서는 소달구지로 곡식·장작·옹기를 날랐다.'],
    ['carry', 2, 'c_bobu', '보부상 연줄', '보부', { tradeM: -0.05, daysM: -0.10 }, null, '보부상 길을 빌려 먼 장의 부품을 빨리 받는다.', '봇짐·등짐 장수 보부상은 전국 장시를 이어 물건을 돌렸다.'],
    ['carry', 3, 'c_sangdan', '상단', '상단', { daysM: -0.15, tradeM: -0.05 }, null, '큰 상단과 손잡아 원거리 자재를 싸고 빠르게 들인다.', '개성 송상·의주 만상 같은 상단이 청나라와 먼 길 무역을 했다.'],
    ['carry', 4, 'c_rail', '철도 화물', '철도', { daysM: -0.25, speedM: 0.05 }, 'railroad', '기차 화물칸으로 자재와 물건을 실어 나른다.', '1899년 경인선이 열려 제물포와 노량진 사이로 화물이 오갔다.'],

    ['land', 0, 'l_site', '집터 고르기', '터', { rentM: -0.05 }, null, '장터 가깝고 땅세 싼 자리를 골라 옮긴다.', '조선 사람은 풍수와 장터 길목을 따져 집터·가게 터를 골랐다.'],
    ['land', 1, 'l_ajeon', '관아 아전과 친해지기', '아전', { rentM: -0.20, wallM: -0.40 }, null, '관아 연줄로 땅세를 깎고 땅을 넓힐 허가를 싸게 받는다.', '아전·향리는 토지 장부를 맡았고, 일을 봐주는 대가로 인정전「人情錢」을 받는 관행이 있었다.', '열면 뇌물 소문이 날 수 있다 — 관아 연줄.'],
    ['land', 2, 'l_haeng', '행랑 공방', '행랑', { wallM: -0.15 }, null, '큰길가 행랑을 빌려 공방을 늘리기 쉽게 한다.', '종로 시전 행랑은 나라가 지어 상인에게 빌려주었다.'],
    ['land', 3, 'l_giwa', '기와 공방', '기와', { rest: 5, mood: 5 }, null, '초가 대신 기와를 올려 비 새는 날 없이 일한다.', '조선 후기 부유한 장인·상인 집부터 기와지붕이 늘었다.'],
    ['land', 4, 'l_buy', '공방 터 사들이기', '매입', { rentM: -0.25 }, null, '빌린 땅을 아예 사서 땅세를 크게 줄인다.', '조선 후기에는 문기「文記」를 써서 땅과 집을 사고팔았다.'],

    ['plan', 0, 'p_log', '작업 일지', '일지', { attr: 2 }, null, '날마다 한 일을 적어 같은 실수를 줄인다.', '관청 공사는 날마다 공정과 인원을 적어 두었다.'],
    ['plan', 1, 'p_draw', '설계 도면', '도면', { planSlots: 1 }, null, '도면을 한 장 더 그려 둘 수 있다 — 계획 칸 +1.', '화성성역의궤에는 거중기·건물 도설「圖說」이 실려 있다.'],
    ['plan', 2, 'p_sagae', '사개치부법', '치부', { tradeM: -0.03, revM: 0.03, attr: 1 }, 'abacus', '들고 나는 돈을 두 줄로 적어 새는 돈을 막는다.', '개성 상인은 복식 부기인 사개치부법으로 장부를 적었다.'],
    ['plan', 3, 'p_uigwe', '의궤식 기록', '의궤', { planSlots: 1, attr: 2 }, 'printing', '공정·인원·품삯을 책으로 묶어 다음 주문에 그대로 쓴다 — 계획 칸 +1.', '의궤는 나라 공사의 장인 이름·품삯·도구까지 낱낱이 기록했다.'],
    ['plan', 4, 'p_clock', '시계로 공정 재기', '시계', { hrsM: -0.05, attr: 3 }, 'clock', '공정마다 걸린 시간을 재어 군더더기를 덜어낸다.', '자격루·혼천시계처럼 조선도 시간을 재는 기계를 만들었다.'],

    ['rest', 0, 'r_saecham', '새참', '새참', { rest: 5, mood: 3 }, null, '한낮에 새참을 내어 기운을 북돋운다.', '들일·공사 때 오전·오후에 새참을 먹였다.'],
    ['rest', 1, 'r_maru', '쉼터 마루', '마루', { rest: 8 }, null, '그늘진 마루를 두어 짬짬이 쉬게 한다.', '공방 한켠 툇마루는 일꾼의 쉼터였다.'],
    ['rest', 2, 'r_holiday', '명절 쉬기', '명절', { mood: 8 }, null, '설·단오·추석에 일을 쉬고 떡을 돌린다.', '관청도 명절에는 일을 쉬게 하는 날을 두었다.'],
    ['rest', 3, 'r_chukseo', '척서단', '척서', { rest: 10 }, null, '더위 먹지 않게 약을 나눠 준다.', '1794년 정조는 화성 공사 일꾼들에게 더위약 척서단을 내렸다.'],
    ['rest', 4, 'r_pay', '품삯 제때 주기', '품삯', { mood: 10, hrsM: -0.05 }, null, '품삯을 미루지 않아 일꾼이 떠나지 않고 손이 빨라진다.', '화성 축성은 부역 대신 품삯을 주고 사람을 써서 공사가 빨랐다.'],

    ['sell', 0, 's_jang', '장시 자리', '장시', { revM: 0.05 }, null, '5일장 좋은 자리를 맡아 물건을 더 비싸게 판다.', '18세기 조선 장시는 1,000곳이 넘었다.'],
    ['sell', 1, 's_gaekju', '객주 거래', '객주', { revM: 0.07, tradeM: -0.05 }, null, '포구 객주에게 맡겨 팔고, 부품도 그 편에 산다.', '객주·여각은 포구에서 물건을 맡아 팔고 숙박·돈놀이까지 했다.'],
    ['sell', 2, 's_name', '이름 새기기', '각명', { revM: 0.05, attr: 1 }, null, '물건에 공방 이름을 새겨 믿고 사게 한다.', '조선 그릇·유기에는 만든 곳·장인 이름을 새기는 일이 있었다 — 물륵공명.'],
    ['sell', 3, 's_sijeon', '시전 납품', '시전', { revM: 0.08 }, null, '서울 시전 상인에게 큰 물량을 넘긴다.', '종로 육의전은 나라에서 독점 판매권을 받은 큰 시전이었다.'],
    ['sell', 4, 's_port', '개항장 수출', '수출', { revM: 0.12 }, 'steamship', '개항장 무역선에 실어 외국에 판다.', '1876년 강화도 조약 뒤 부산·원산·인천이 차례로 열렸다.']
  ];
  const NODES = RAW.map(r => ({ id: r[2], br: r[0], tier: r[1], n: r[3], ic: r[4], eff: r[5], tech: r[6], d: r[7], h: r[8], risk: r[9] || null, cost: COST[r[1]], xp: COST[r[1]] * XPP }));
  const BYID = {}; NODES.forEach(n => BYID[n.id] = n);
  const BASE = { zone: 0, matM: 1, wageM: 1, hrsM: 1, tradeM: 1, daysM: 1, revM: 1, wallM: 1, rentM: 1, speedM: 1, planSlots: 0, attr: 0, rest: 0, mood: 0 };
  const WAGE = { app: 4, wk: 5, mas: 9, carry: 3, tech: 7 };   // 냥/시간 (설계3 기준값)
  const RENT_CELL = 3;                                         // 바닥 한 칸 하루 땅세(냥)
  const HOURS_DAY = 8;                                         // 상시 품삯 셈에 쓰는 하루 일 시간

  // ---------- 상태 ----------
  const gp = () => { try { return G && G.p; } catch (e) { return null; } };
  function st() {
    const p = gp(); if (!p) return { xp: 0, xpAll: 0, pol: {}, ledger: [], cols: 6, rows: 4 };
    if (!p.ws1210 || typeof p.ws1210 !== 'object') p.ws1210 = { cols: 6, rows: 4, items: [], tier: {}, orders: 0, sold: 0 };
    const o = p.ws1210; o.xp = +o.xp || 0; o.xpAll = +o.xpAll || 0; if (!o.pol || typeof o.pol !== 'object') o.pol = {}; if (!Array.isArray(o.ledger)) o.ledger = []; return o;
  }
  const techs = () => { try { return gp().techs || []; } catch (e) { return []; } };
  const techName = id => { try { const t = (typeof TECH !== 'undefined' && TECH[id]) || null; return t ? t.n : id; } catch (e) { return id; } };
  const fm = n => { try { return typeof fmt === 'function' ? fmt(n) : Math.round(n).toLocaleString('ko-KR'); } catch (e) { return String(Math.round(n)); } };
  const has = id => !!st().pol[id];
  const xp = () => st().xp;
  function effOf(pol) { const o = Object.assign({}, BASE); NODES.forEach(n => { if (pol[n.id]) for (const k in n.eff) o[k] = +(o[k] + n.eff[k]).toFixed(4); }); for (const k in o) if (/M$/.test(k)) o[k] = Math.max(0.3, o[k]); return o; }
  const eff = () => effOf(st().pol);
  function why(id) {   // 열 수 없는 이유 (없으면 '')
    const n = BYID[id]; if (!n) return '?'; if (has(id)) return L.opened;
    if (n.tier > 0) { const up = NODES.find(m => m.br === n.br && m.tier === n.tier - 1); if (up && !has(up.id)) return L.needUp + ` — ${up.n}`; }
    if (n.tech && !techs().includes(n.tech)) return `${L.techMiss}: ${techName(n.tech)}`;
    if (xp() < n.xp) return `${L.needXp} — ${xp()}/${n.xp}`;
    return '';
  }
  function research(id) {
    if (why(id)) return false; const n = BYID[id], s = st(); s.xp -= n.xp; s.pol[id] = 1;
    if (n.risk && Math.random() < 0.35) { s.rumor = (s.rumor || 0) + 1; try { G.news.push(L.rumor); } catch (e) {} }
    try { refresh(); } catch (e) {} return true;
  }
  function gain(out) {
    out = out || {}; const amt = Math.max(0, Math.round(8 + (+out.made || 0) * 2 + (+out.wins || 0) * 6)); const s = st(); s.xp += amt; s.xpAll += amt; return amt;
  }

  // ---------- 장부 ----------
  function staff() {
    const s = st(); if (s.staff && typeof s.staff === 'object') return Object.assign({ app: 0, wk: 0, mas: 0, carry: 0, tech: 0 }, s.staff);
    const tiers = Object.values(s.tier || {}).reduce((a, b) => a + (b | 0), 0);
    const lr = s.ledger.slice(-5), paid = k => lr.some(r => (r[k] || 0) > 0);
    return { app: 1, wk: 0, mas: 1, carry: (has('c_jige') || has('c_cow') || paid('wageCarry')) ? 1 : 0, tech: (tiers > 0 || paid('wageTech')) ? 1 : 0 };
  }
  const rent = () => { const s = st(); return Math.round((s.cols || 6) * (s.rows || 4) * RENT_CELL * eff().rentM); };
  function dailyFixed() { const sf = staff(), e = eff(); let w = 0; for (const k in WAGE) w += (sf[k] || 0) * WAGE[k] * HOURS_DAY; return Math.round(rent() + w * e.wageM); }
  const costOf = r => (r.wageApp || 0) + (r.wageMas || 0) + (r.wageCarry || 0) + (r.wageTech || 0) + (r.rent || 0) + (r.mat || 0) + (r.trade || 0) + (r.other || 0);
  const profitOf = r => (r.rev || 0) - costOf(r);
  function record(rec) {
    const s = st(); rec = Object.assign({}, rec || {}); rec.day = +rec.day || 0; rec.t = Date.now(); rec.profit = profitOf(rec);
    s.ledger.push(rec); if (s.ledger.length > 60) s.ledger.splice(0, s.ledger.length - 60); return rec;
  }
  function byDay() {
    const g = {}; st().ledger.forEach(r => { (g[r.day] = g[r.day] || []).push(r); });
    return Object.keys(g).map(Number).sort((a, b) => a - b).map(d => ({ day: d, L: g[d] }));
  }
  function stats() {
    const D = byDay(), e = eff(); if (!D.length) return null;
    const hrsOf = r => ((r.wageApp || 0) / WAGE.app + (r.wageMas || 0) / WAGE.mas + (r.wageCarry || 0) / WAGE.carry + (r.wageTech || 0) / WAGE.tech) / e.wageM;
    const sum = (L0, f) => L0.reduce((a, r) => a + (f(r) || 0), 0), mean = (L0, f) => L0.length ? sum(L0, f) / L0.length : 0;
    const day = x => ({
      prod: sum(x.L, r => hrsOf(r) * (1 - (r.walkPct || 0) / 100)), eff: mean(x.L, r => r.eff), obst: sum(x.L, r => (r.mist || 0) + (r.block || 0)), idle: mean(x.L, r => r.walkPct),
      app: sum(x.L, r => r.wageApp), mas: sum(x.L, r => r.wageMas), carry: sum(x.L, r => r.wageCarry), tech: sum(x.L, r => r.wageTech),
      rent: sum(x.L, r => r.rent), mat: sum(x.L, r => r.mat), other: sum(x.L, r => (r.trade || 0) + (r.other || 0)), rev: sum(x.L, r => r.rev), n: sum(x.L, r => r.n)
    });
    const days = D.map(day); days.forEach(d => { d.cost = d.app + d.mas + d.carry + d.tech + d.rent + d.mat + d.other; d.net = d.rev - d.cost; });
    const avg = {}; Object.keys(days[0]).forEach(k => avg[k] = days.reduce((a, d) => a + d[k], 0) / days.length);
    const today = days[days.length - 1];
    const w = days.slice(-3), ws = [1, 2, 3].slice(-w.length), wsum = ws.reduce((a, b) => a + b, 0), est = {};   // 최근 3일 가중 평균 = 다음 날 추정
    ['rev', 'mat', 'net', 'cost'].forEach(k => est[k] = w.reduce((a, d, i) => a + d[k] * ws[i], 0) / wsum);
    return { avg, today, est, nDays: days.length, nRec: st().ledger.length, todayDay: D[D.length - 1].day };
  }

  // ---------- 공통 꾸밈 ----------
  const CSS = `
    .wsp{position:fixed;inset:2vh 2vw;z-index:9700;background:#f3e7c9;border:4px solid #6b4423;border-radius:12px;display:flex;flex-direction:column;color:#2b1d0e;font-family:inherit;box-shadow:0 0 0 100vmax rgba(0,0,0,.55),inset 0 0 0 3px #c89a54}
    .wsp .hd{display:flex;align-items:baseline;gap:16px;padding:10px 18px;background:#6b4423;color:#f6e6c0;border-radius:7px 7px 0 0;flex-wrap:wrap}
    .wsp .hd b{font-size:24px} .wsp .hd .sub{font-size:15px;color:#e5cf9f;flex:1} .wsp .hd .xpb{font-size:19px;background:#f0d9a4;color:#2b1d0e;border-radius:14px;padding:3px 14px;font-weight:bold}
    .wsp .bd{flex:1;min-height:0;overflow:auto;padding:10px 14px;background:repeating-linear-gradient(0deg,rgba(120,90,40,.035) 0 2px,transparent 2px 6px),#f3e7c9}
    .wsp .ft{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 16px;background:#6b4423;border-radius:0 0 7px 7px;color:#f6e6c0;font-size:15px}
    .wsp button{font-size:19px;padding:9px 24px;border-radius:8px;border:2px solid #7a5a2a;background:#f0d9a4;color:#2b1d0e;cursor:pointer;font-family:inherit} .wsp button:disabled{opacity:.45;cursor:default} .wsp button.go{background:#e8b84a;font-weight:bold}
    .wsp .tree{display:grid;grid-template-columns:repeat(8,minmax(108px,1fr));gap:8px;min-width:900px}
    .wsp .col{background:rgba(107,68,35,.07);border:2px solid #c9ad78;border-radius:10px;padding:6px 4px 8px;display:flex;flex-direction:column;align-items:center}
    .wsp .colh{font-weight:bold;font-size:18px;color:#fff;border-radius:6px;padding:2px 0;width:100%;text-align:center;margin-bottom:4px}
    .wsp .nd{display:flex;flex-direction:column;align-items:center;cursor:pointer;width:100%;padding:3px 0;border-radius:8px}
    .wsp .nd:hover{background:rgba(232,184,74,.25)} .wsp .nd.sel{background:rgba(232,184,74,.45)}
    .wsp .tile{width:58px;height:58px;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;font-size:20px;border:3px solid #6b4423;position:relative;box-shadow:0 2px 0 rgba(0,0,0,.25)}
    .wsp .nd.lock .tile{filter:grayscale(1) brightness(.85);opacity:.6} .wsp .nd.can .tile{border-color:#e8b84a;box-shadow:0 0 0 3px rgba(232,184,74,.55)} .wsp .nd.on .tile{border-color:#2e6b2e}
    .wsp .tile .ck{position:absolute;right:-7px;bottom:-7px;background:#2e6b2e;color:#fff;border-radius:50%;width:22px;height:22px;font-size:14px;line-height:22px;text-align:center}
    .wsp .tile .lk{position:absolute;right:-7px;bottom:-7px;font-size:15px}
    .wsp .tile .cs{position:absolute;left:-7px;top:-7px;background:#f6e6c0;color:#2b1d0e;border:2px solid #6b4423;border-radius:50%;width:24px;height:24px;font-size:14px;line-height:20px;text-align:center}
    .wsp .nm{font-size:14px;text-align:center;line-height:1.15;margin-top:3px;min-height:32px;padding:0 2px;word-break:keep-all}
    .wsp .ln{width:4px;height:10px;background:#bfa774;margin:0 auto} .wsp .ln.on{background:#2e6b2e}
    .wsp .dt{position:absolute;inset:0;background:rgba(40,25,10,.55);display:flex;align-items:center;justify-content:center;border-radius:8px;z-index:3}
    .wsp .dbox{background:#fbf3dc;border:4px solid #6b4423;border-radius:12px;width:min(640px,94%);max-height:94%;overflow:auto;display:flex;flex-direction:column}
    .wsp .dbox .in{padding:14px 18px;font-size:17px} .wsp .dbox .bt{display:flex;justify-content:space-between;padding:10px 16px;border-top:2px solid #d6c498}
    .wsp table{border-collapse:collapse;width:100%} .wsp td,.wsp th{padding:5px 8px;border-bottom:1px solid #d6c498;text-align:left}
    .wsp .good{color:#2e6b2e;font-weight:bold} .wsp .bad{color:#a33;font-weight:bold} .wsp .sm{font-size:15px;color:#5a4a2a} .wsp .warn{color:#a33;font-weight:bold}
    .wsp .card{background:#fbf3dc;border:2px solid #b89a63;border-radius:10px;padding:8px 12px}
    .wsp .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap} .wsp .up{font-size:13px} .wsp h3{margin:10px 0 6px;font-size:20px;border-bottom:3px double #8a6a3a;padding-bottom:2px}
    .wsp .kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px} .wsp .kp .v{font-size:26px;font-weight:bold} .wsp .kp .t{font-size:15px;color:#5a4a2a}
    .wsbk{position:fixed;inset:0;z-index:9800;background:rgba(30,8,4,.72);display:flex;align-items:center;justify-content:center;font-family:inherit;animation:wsbkF .5s ease-out}@keyframes wsbkF{from{opacity:0}to{opacity:1}}@keyframes wsbkP{from{transform:translateY(40px) scale(.94);opacity:0}to{transform:none;opacity:1}}@keyframes wsbkS{0%{transform:rotate(-30deg) scale(3);opacity:0}60%{transform:rotate(-8deg) scale(.9);opacity:1}100%{transform:rotate(-8deg) scale(1)}}
    .wsbk .pp{width:min(820px,94vw);max-height:94vh;overflow:auto;background:#f3e7c9;border:6px solid #9b1c1c;outline:3px solid #e3b4a4;outline-offset:-12px;border-radius:12px;padding:30px 36px 22px;color:#2b1d0e;box-shadow:0 10px 60px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:14px;animation:wsbkP .6s ease-out}
    .wsbk h1{margin:0;text-align:center;color:#9b1c1c;font-size:40px;letter-spacing:2px} .wsbk .seal{align-self:center;width:84px;height:84px;border:5px solid #9b1c1c;border-radius:12px;color:#9b1c1c;font-size:30px;font-weight:bold;display:flex;align-items:center;justify-content:center;transform:rotate(-8deg);animation:wsbkS .8s .5s both ease-out}
    .wsbk p{font-size:20px;line-height:1.7;margin:0} .wsbk .why{font-size:17px;color:#7a1e1e;text-align:center} .wsbk .nums{font-size:16px;color:#5a4a2a;text-align:center}
    .wsbk .bt{display:flex;justify-content:space-between;margin-top:8px} .wsbk button{font-size:22px;padding:12px 34px;border-radius:9px;border:2px solid #7a2a2a;background:#f0d9a4;color:#2b1d0e;cursor:pointer;font-family:inherit} .wsbk button.go{background:#c0392b;color:#fff;font-weight:bold}`;
  function css() { if (document.getElementById('wsp-css')) return; const s = document.createElement('style'); s.id = 'wsp-css'; s.textContent = CSS; document.head.appendChild(s); }
  function shell(parentEl, title, sub, right) {
    css(); const ov = document.createElement('div'); ov.className = 'wsp';
    ov.innerHTML = `<div class="hd"><b>${title}</b><span class="sub">${sub}</span>${right || ''}</div><div class="bd" style="position:relative"></div><div class="ft"></div>`;
    (parentEl || document.body).appendChild(ov); return ov;
  }
  const fmtEff = (k, v) => /M$/.test(k) ? Math.round(v * 100) + '%' : (k === 'planSlots' ? (v >= 0 ? '+' : '') + v + '칸' : (v >= 0 ? '+' : '') + v);
  const effLine = e => Object.keys(e).map(k => { const v = e[k]; const s = /M$/.test(k) ? (v > 0 ? '+' : '') + Math.round(v * 100) + '%' : (v > 0 ? '+' : '') + v + (k === 'planSlots' ? '칸' : ''); return `${L.K[k]} ${s}`; }).join(' · ');

  // ---------- 공방정책 창 ----------
  function open(parentEl, onClose) {
    const ov = shell(parentEl, L.polTitle, L.polSub, `<span class="xpb" id="wsp-xp"></span>`); ov.id = 'wspol1210';
    const bd = ov.querySelector('.bd'), ft = ov.querySelector('.ft'); let sel = null;
    ft.innerHTML = `<button id="wsp-x">${L.close}</button><span>${L.gainHint}</span><span></span>`;
    const close = () => { try { ov.remove(); } catch (e) {} try { onClose && onClose(); } catch (e) {} };
    ft.querySelector('#wsp-x').onclick = close;
    function draw() {
      ov.querySelector('#wsp-xp').textContent = `${L.xp} ${xp()} · ${Math.floor(xp() / XPP)}${L.pt}`;
      bd.innerHTML = `<div class="tree">${BR.map(b => `<div class="col"><div class="colh" style="background:${b.c}">${b.n}</div>${NODES.filter(n => n.br === b.id).sort((a, c) => a.tier - c.tier).map((n, i) => {
        const on = has(n.id), w = why(n.id), can = !on && !w, lock = !on && !can && !/경험/.test(w);
        return `${i ? `<div class="ln${on ? ' on' : ''}"></div>` : ''}<div class="nd${on ? ' on' : can ? ' can' : lock ? ' lock' : ''}${sel === n.id ? ' sel' : ''}" data-n="${n.id}" title="${n.n}"><div class="tile" style="background:${b.c}" data-ic="${n.id}">${n.ic}<span class="cs">${n.cost}</span>${on ? '<span class="ck">✓</span>' : (lock ? '<span class="lk">🔒</span>' : '')}</div><div class="nm">${n.n}${n.tech ? `<br><span class="sm" style="font-size:12px">[${techName(n.tech)}]</span>` : ''}</div></div>`;
      }).join('')}</div>`).join('')}</div>`;
      bd.querySelectorAll('[data-n]').forEach(e => e.onclick = () => { sel = e.dataset.n; detail(sel); });
    }
    function detail(id) {
      draw(); const n = BYID[id], b = BR.find(x => x.id === n.br), on = has(id), w = why(id);
      const e0 = eff(), p2 = Object.assign({}, st().pol); p2[id] = 1; const e1 = effOf(p2);
      const rows = Object.keys(n.eff).map(k => `<tr><td>${L.K[k]}</td><td class="num">${fmtEff(k, on ? effOf(Object.assign({}, st().pol, { [id]: 0 }))[k] : e0[k])}</td><td>→</td><td class="num good">${fmtEff(k, on ? e0[k] : e1[k])}</td></tr>`).join('');
      const d = document.createElement('div'); d.className = 'dt';
      d.innerHTML = `<div class="dbox"><div class="in"><div style="display:flex;gap:14px;align-items:center"><div class="tile" style="background:${b.c};width:70px;height:70px;font-size:24px">${n.ic}</div><div><div style="font-size:26px;font-weight:bold">${n.n}</div><div class="sm">${b.n} · ${n.tier + 1}${L.tier} · ${L.need} ${n.cost}${L.pt} · ${L.xpUnit} ${n.xp}</div></div></div>
        <p>${n.d}</p><table><tr><th></th><th class="num">${L.effNow}</th><th></th><th class="num">${L.effAfter}</th></tr>${rows}</table>
        <p class="sm">📜 ${L.history}: ${n.h}</p>${n.risk ? `<p class="warn">⚠ ${L.risk}: ${n.risk}</p>` : ''}
        <p class="sm">${L.needTech}: ${n.tech ? `${techName(n.tech)} ${techs().includes(n.tech) ? '<span class="good">✓</span>' : '<span class="bad">✗</span>'}` : '-'} · ${L.xp} ${xp()}/${n.xp}</p>
        ${on ? `<p class="good">✓ ${L.opened}</p>` : w ? `<p class="bad">🔒 ${w}</p>` : ''}</div>
        <div class="bt"><button id="wsp-dx">${L.back}</button><button id="wsp-go" class="go"${on || w ? ' disabled' : ''}>${L.research}</button></div></div>`;
      bd.appendChild(d);
      d.querySelector('#wsp-dx').onclick = () => { d.remove(); };
      d.onclick = ev => { if (ev.target === d) d.remove(); };
      d.querySelector('#wsp-go').onclick = () => { if (research(id)) { try { typeof toast === 'function' && toast(`${n.n} — ${L.okDone}`); } catch (e) {} detail(id); } };
    }
    draw();
    return { el: ov, close, detail, draw };
  }

  // ---------- 경영 장부 창 ----------
  function openStats(parentEl, onClose) {
    const ov = shell(parentEl, L.statTitle, L.statSub, ''); ov.id = 'wsstat1210';
    const bd = ov.querySelector('.bd'), ft = ov.querySelector('.ft');
    ft.innerHTML = `<button id="wsp-x">${L.close}</button><span class="sm" style="color:#e5cf9f"></span><span></span>`;
    const close = () => { try { ov.remove(); } catch (e) {} try { onClose && onClose(); } catch (e) {} };
    ft.querySelector('#wsp-x').onclick = close;
    const S = stats(), sf = staff(), e = eff(), s = st();
    if (!S) { bd.innerHTML = `<p style="font-size:20px">${L.noData}</p>`; return { el: ov, close }; }
    ft.querySelector('span').textContent = `기록 ${S.nRec}건 · ${S.nDays}일 · 오늘 = ${S.todayDay}일째 · 하루 고정비 ${fm(dailyFixed())}냥`;
    // good: 오늘이 평균보다 클 때 좋은 값이면 1, 나쁜 값이면 -1
    const arrow = (a, t, good) => { if (Math.abs(t - a) < 0.5) return '<span class="sm">–</span>'; const up = t > a, ok = good * (up ? 1 : -1) > 0; return `<span class="up ${ok ? 'good' : 'bad'}">${up ? '▲' : '▼'}</span>`; };
    const kp = (t, a, td, u, good, dec) => `<div class="card"><div class="t">${t}</div><div class="v">${(+a).toFixed(dec || 0)}<span class="sm"> ${u}</span></div><div class="sm">${L.today} ${(+td).toFixed(dec || 0)} ${arrow(a, td, good)}</div></div>`;
    const row = (name, a, t, good, bold, cls) => `<tr${bold ? ' style="font-weight:bold"' : ''}><td>${name}</td><td class="num ${cls ? (a >= 0 ? 'good' : 'bad') : ''}">${fm(a)}냥</td><td class="num ${cls ? (t >= 0 ? 'good' : 'bad') : ''}">${fm(t)}냥 ${arrow(a, t, good)}</td></tr>`;
    const A = S.avg, T = S.today, wage = k => `${WAGE[k] * e.wageM % 1 ? (WAGE[k] * e.wageM).toFixed(1) : WAGE[k] * e.wageM}${L.perH}`;
    bd.innerHTML = `<div class="kp">${kp(L.prod, A.prod, T.prod, L.prodU, 1, 1)}${kp(L.effAvg, A.eff, T.eff, '%', 1)}${kp(L.obst, A.obst, T.obst, L.obstU, -1)}${kp(L.idle, A.idle, T.idle, '%', -1)}</div>
      <h3>${L.est}</h3><table><tr><th></th><th class="num">${L.avg}</th><th class="num">${L.today} 추정</th></tr>
        ${row(L.estTotal, A.net, S.est.net, 1, 1, 1)}${row(L.estMat, A.mat, S.est.mat, -1)}${row(L.estRev, A.rev, S.est.rev, 1)}</table>
      <h3>${L.cur}</h3><table><tr><th></th><th class="num">${L.avg}</th><th class="num">${L.today}</th></tr>
        <tr><td colspan="3" style="font-weight:bold;background:rgba(107,68,35,.08)">${L.workers}</td></tr>
        ${row(`　${L.W.app} ${sf.app}${L.people} <span class="sm">· ${wage('app')}</span>`, A.app, T.app, -1)}
        ${row(`　${L.W.mas} ${sf.mas}${L.people} <span class="sm">· ${wage('mas')}</span>`, A.mas, T.mas, -1)}
        ${row(`　${L.W.carry} ${sf.carry}${L.people} <span class="sm">· ${wage('carry')}</span>`, A.carry, T.carry, -1)}
        ${row(`　${L.W.tech} ${sf.tech}${L.people} <span class="sm">· ${wage('tech')}</span>`, A.tech, T.tech, -1)}
        ${row(`${L.rent} <span class="sm">· ${s.cols || 6}×${s.rows || 4}=${(s.cols || 6) * (s.rows || 4)}${L.cells}</span>`, A.rent, T.rent, -1)}
        ${row(L.stock, A.mat, T.mat, -1)}${row(L.revL, A.rev, T.rev, 1)}${row(L.other, A.other, T.other, -1)}
        <tr><td colspan="3" style="border-bottom:3px double #8a6a3a;padding:0"></td></tr>${row(L.net, A.net, T.net, 1, 1, 1)}</table>
      <p class="sm">품삯 기준: ${Object.keys(WAGE).map(k => `${L.W[k]} ${wage(k)}`).join(' · ')} · 공방정책 품삯 ${Math.round(e.wageM * 100)}% 반영 · 땅세 한 칸 ${RENT_CELL}냥/일 × ${Math.round(e.rentM * 100)}%</p>`;
    return { el: ov, close };
  }

  // ---------- 파산 ----------
  let BK = null;
  function checkBankrupt(out) {
    const p = gp(); if (!p || BK) return false; const L0 = st().ledger, last2 = L0.slice(-2), money = +p.money || 0;
    if (money < 0) { bankrupt('neg'); return true; }
    if (money < dailyFixed() && last2.length === 2 && last2.every(r => profitOf(r) < 0)) { bankrupt('fixed'); return true; }
    return false;
  }
  function bankrupt(reason) {
    css(); if (BK) try { BK.remove(); } catch (e) {}
    const p = gp() || {}, last2 = st().ledger.slice(-2);
    const ov = document.createElement('div'); ov.className = 'wsbk'; ov.id = 'wsbk1210'; BK = ov;
    ov.innerHTML = `<div class="pp"><div class="seal">破産</div><h1>${L.bkTitle}</h1><p>${L.bkText}</p>
      <div class="why">${L.bkWhy[reason] || reason || ''}</div>
      <div class="nums">${L.bkMoney} ${fm(+p.money || 0)}냥 · ${L.bkFixed} ${fm(dailyFixed())}냥${last2.length ? ` · ${L.bkLoss} ${last2.map(r => fm(profitOf(r)) + '냥').join(', ')}` : ''}</div>
      <div class="bt"><button id="bk-load">${L.bkLoad}</button><button id="bk-exit" class="go">${L.bkExit}</button></div></div>`;
    document.body.appendChild(ov);
    const clear = () => { try { ov.remove(); } catch (e) {} BK = null; ['ws1210', 'wspol1210', 'wsstat1210'].forEach(i => { const x = document.getElementById(i); if (x) try { x.remove(); } catch (e) {} }); };
    ov.querySelector('#bk-load').onclick = () => { clear(); try { if (typeof loadWin === 'function') return loadWin(); } catch (e) {} location.reload(); };
    ov.querySelector('#bk-exit').onclick = () => { clear(); try { if (typeof showScreen === 'function') return showScreen('title'); if (typeof renderTitle === 'function') return renderTitle(); } catch (e) {} location.reload(); };
    try { if (typeof G !== 'undefined' && G.news) G.news.push(L.bkTitle); } catch (e) {}
    return ov;
  }
  const testBankrupt = () => bankrupt('test');

  window.WSPOL1210 = { open, openStats, eff, xp, gain, has, NODES, BR, record, checkBankrupt, bankrupt, testBankrupt, research, why, staff, rent, dailyFixed, stats, WAGE, RENT_CELL, XPP, L, version: 1 };
})();
