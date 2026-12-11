/* ==== wealth1209.js (12/09 설계8c) — 전국민 재산 1단계: 무리 층. 설계: 감시_인계\전국민재산_설계_1209.md · 신분재산_조사_1209.md
   · 조선 고을마다 12칸(양반 3·중인 2·상민 5·천민 2) × 분위 5 × 자산 6(땅 두락·곡식 석·돈 사료냥·집 칸·가축 마리·빚 사료냥), 1인당 값. 인원 = 칸 비율 × c.pop (popCalibrate 가 바꾸면 같은 배수).
   · 매달 한 곳(monthly 덧씌움): 수확·소작 지대(10월) · 먹고 씀 · 세금 · 환곡(3월 대여·10월 회수 1.1배) · 흉년 · 장사 · 땅 팔기 · 상속(1월) · 시대 비율 보간.
   · 내놓는 것: Wealth1209.city(c) → 파산·빈곤·중산·부유 인원 + 지니·굶는 가구·빚 가구·땅 상위 10% 몫·소작 비율. 민심(작게)·민란 위험 표지(c.wl.unrest).
   · 화면: 정보 묶음 「빈부·신분」 창. 저장: 고을 객체 c.wl(평범한 숫자 배열, 소수 둘째 자리) — G 와 함께 저장됨.
   · 결정 대기(문서 6절)는 안으로 가정: 세금 공식 유지 · 노비 매매는 글로만 · 게임 냥 = 사료 냥 × 5. 단추에 괄호·시간 표시 없음, 18언어. */
(function () {
  'use strict';
  if (window.__WL1209) return; window.__WL1209 = true;
  /* ---------- 상수 (한 곳) ---------- */
  const KEYS = ['yb1', 'yb2', 'yb3', 'jg1', 'jg2', 'sm1', 'sm2', 'sm3', 'sm4', 'sm5', 'cm1', 'cm2'];
  const STAT = { yb: 0, jg: 1, sm: 2, cm: 3 };
  const NA = 6, NQ = 5;                      // 자산 6가지(0땅 1곡식 2돈 3집 4가축 5빚) · 분위 5
  const ERA = [[1392, .07, .02, .55, .36], [1432, .07, .02, .55, .36], [1590, .08, .02, .50, .40], [1670, .09, .02, .49, .40], [1777, .12, .03, .52, .33], [1894, .15, .03, .62, .20], [2000, .15, .03, .62, .20]];
  // 칸 평균 1인당 자산: 땅·곡식·돈·집·가축·빚 (조사 2절 표를 한 사람 값으로)
  const MEAN = {
    yb1: [90, 400, 4000, 40, 8, 0], yb2: [14, 70, 900, 12, 2, 20], yb3: [3, 5, 80, 4, .2, 15], jg1: [3, 30, 1500, 8, .3, 20], jg2: [4, 12, 400, 6, .3, 20],
    sm1: [11, 40, 500, 5, 1.2, 10], sm2: [8, 14, 200, 4, .8, 8], sm3: [1.7, 1.2, 10, 2.5, .25, 6], sm4: [2, 15, 900, 5, .3, 25], sm5: [.5, 1, 10, 2.5, .1, 8], cm1: [1.5, 1, 10, 2, .2, 5], cm2: [0, .3, 2, .5, 0, 0]
  };
  const SHAPE_FARM = [0, .3, .75, 1.35, 2.6], SHAPE = [.3, .6, .9, 1.2, 2.0];   // 분위별 곱(평균 1)
  const PRICE = { land: 15, grain: 4, house: 10, cattle: 25 };                    // 사료 냥 (조사 4절)
  const YIELD = 1.0, EAT = 1.6, TAXR = .1, RENT = .5, WORKCAP = 4.5;                // 두락당 석 · 1인 연 소비 석 · 전세율 · 지대율 · 한 사람이 부칠 수 있는 두락
  const CASH_RATE = 1.0;                                                          // 게임 냥 = 사료 냥 × 5 → 화면 값은 ×5 (아래 GAME_NYANG)
  const GAME_NYANG = 5;
  const SPEND = .005;                                                             // 매달 돈에서 빠지는 몫
  const T_POOR = 100, T_RICH = 2000;                                              // 순재산(사료 냥): ≤0 파산 · ≤100 빈곤 · ≤2000 중산 · 넘으면 부유
  /* ---------- 고을별 비율 ---------- */
  function lerpEra(y) { let i = 0; while (i < ERA.length - 2 && y > ERA[i + 1][0]) i++; const a = ERA[i], b = ERA[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [1, 2, 3, 4].map(k => a[k] + (b[k] - a[k]) * t); }
  function shares(c, y) {
    let [yb, jg, sm, cm] = lerpEra(y); const prov = String(c.prov || ''), id = String(c.id || '');
    if (id === 'hanyang' || /경기/.test(prov)) { yb *= 1.6; jg *= 2; cm *= .8; } else if (/함경|평안/.test(prov)) { yb *= .5; jg *= .8; cm *= .9; }
    const T = yb + jg + sm + cm; yb /= T; jg /= T; sm /= T; cm /= T; const f = Math.max(0, Math.min(1, (y - 1432) / 460));
    const y1 = .012 + .004 * f, y2 = .27 - .07 * f, ybs = [y1, y2, 1 - y1 - y2], sms = [.08 - .01 * f, .20 - .02 * f, .55 + .03 * f, .07, .10], jgs = [.3, .7], cms = [.65, .35];
    return [...ybs.map(v => v * yb), ...jgs.map(v => v * jg), ...sms.map(v => v * sm), ...cms.map(v => v * cm)];
  }
  /* ---------- 상태 ---------- */
  const idx = (k, j, a) => (k * NQ + j) * NA + a;
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  function init(c, y) {
    const v = new Array(KEYS.length * NQ * NA).fill(0), jit = .9 + .2 * hash(String(c.id || c.name));
    KEYS.forEach((key, k) => {
      const m = MEAN[key], farm = key === 'sm1' || key === 'sm2' || key === 'sm3' || key === 'cm1';
      for (let j = 0; j < NQ; j++) for (let a = 0; a < NA; a++) {
        const sh = (a === 0 && farm) ? SHAPE_FARM[j] : SHAPE[j]; let x = m[a] * (a === 5 ? (1.6 - sh * .6) : sh);   // 빚은 가난할수록 많음
        if (a === 0 || a === 1 || a === 2) x *= jit; v[idx(k, j, a)] = x;
      }
    });
    c.wl = { y, sh: shares(c, y).map(x => Math.round(x * 1e5) / 1e5), v, f: 0, u: 0, h: 0, db: 0, g: 0, t10: 0, te: 0, tier: [0, 0, 0, 0], mo: 0 };
    return c.wl;
  }
  function ens(c, y) { const w = c.wl; return w && w.v && w.v.length === KEYS.length * NQ * NA ? w : init(c, y); }
  const net = (v, k, j) => v[idx(k, j, 0)] * PRICE.land + v[idx(k, j, 1)] * PRICE.grain + v[idx(k, j, 2)] + v[idx(k, j, 3)] * PRICE.house + v[idx(k, j, 4)] * PRICE.cattle - v[idx(k, j, 5)];
  /* ---------- 월간 ---------- */
  function famineMul(c, y, m) {
    try { if (y >= 1670 && y <= 1671 && !(G.flags && G.flags.famineDone) && !(y === 1671 && m > 8) && hash(String(c.id) + 'f') < .65) return y === 1670 ? .15 : .25; } catch (e) { }
    return 1;
  }
  function harvest(c, w, y, m) {
    const agri = Math.max(.6, Math.min(1.5, (c.agri || 50) / 50)), fm = famineMul(c, y, m), Y = YIELD * agri * fm, n = w.sh, v = w.v;
    // 빌려 줄 땅(스스로 못 부치는 몫)과 빌릴 사람
    let S = 0, D = 0; const sup = [], dem = [];
    for (let k = 0; k < KEYS.length; k++) for (let j = 0; j < NQ; j++) {
      const land = v[idx(k, j, 0)], w8 = n[k] / NQ, farm = k >= 5 && k <= 7 || k === 10, own = Math.min(land, WORKCAP);
      const rent = (k <= 1 || k === 5 || k === 6) ? Math.max(0, land - WORKCAP) : 0, need = farm ? Math.max(0, WORKCAP - land) : 0;
      sup.push(rent * w8); dem.push(need * w8); S += rent * w8; D += need * w8;
    }
    const PUB = D * .55, al = Math.min(S + PUB, D), fs = S > 0 ? Math.min(1, al * S / (S + PUB) / S) : 0, fd = D > 0 ? al / D : 0; let q = 0;   // 공전·역전·둔전(나라 땅)도 부침 — 땅 빌릴 곳이 지주 땅만은 아님
    for (let k = 0; k < KEYS.length; k++) for (let j = 0; j < NQ; j++, q++) {
      const land = v[idx(k, j, 0)], rent = (k <= 1 || k === 5 || k === 6) ? Math.max(0, land - WORKCAP) : 0, farm = k >= 5 && k <= 7 || k === 10;
      const need = farm ? Math.max(0, WORKCAP - land) : 0; let g = 0;
      const tilled = Math.min(land, WORKCAP) + (land > WORKCAP && !(k <= 1 || k === 5 || k === 6) ? (land - WORKCAP) * .6 : 0);
      g += tilled * Y;                                                       // 스스로 부친 땅
      if (rent > 0) g += rent * (1 - fs) * Y * .3 + rent * fs * Y * RENT;    // 빌려 준 땅: 못 빌린 몫은 놀려 3할, 빌려 준 몫은 지대 절반
      if (need > 0) g += need * fd * Y * (1 - RENT);                         // 소작 몫
      const tax = tilled * Y * TAXR * (k <= 2 ? .6 : 1);
      v[idx(k, j, 1)] += Math.max(0, g - tax);
    }
  }
  function monthTick(c, y, m) {
    const w = ens(c, y), v = w.v, pop = Math.max(200, c.pop || 1000);
    if (w.mo === y * 12 + m) return; w.mo = y * 12 + m;
    if (m === 1 && w.y !== y) { w.y = y; w.sh = shares(c, y).map(x => Math.round(x * 1e5) / 1e5); }   // 시대 비율 해마다 다시 보간
    const fm = famineMul(c, y, m), price = PRICE.grain * (1 + Math.min(1, w.u * 2)) * (fm < 1 ? 4 : 1);   // 흉년엔 쌀값이 뛴다 (경신대기근 쌀값 몇 배)
    if (m === 10) harvest(c, w, y, m);
    // 환곡: 봄 대여(빈농·소농·천민), 가을 1.1배 회수
    if (m === 3) for (const k of [6, 7, 9, 10, 11]) for (let j = 0; j < 3; j++) { v[idx(k, j, 1)] += 1.0; v[idx(k, j, 5)] += 1.0 * PRICE.grain; }
    if (m === 10) for (let k = 0; k < KEYS.length; k++) for (let j = 0; j < NQ; j++) {
      const need = 1.0 * 1.1 * PRICE.grain; const d = v[idx(k, j, 5)]; if (d <= 0) continue; let pay = Math.min(d, need); const cp = Math.min(Math.max(0, v[idx(k, j, 2)]), pay); v[idx(k, j, 2)] -= cp; pay -= cp; const gr = Math.min(v[idx(k, j, 1)], pay / PRICE.grain); v[idx(k, j, 1)] -= gr; pay -= gr * PRICE.grain; v[idx(k, j, 5)] = d - Math.min(d, need) + pay;
    }
    // 군포·장사·먹고 씀
    const biz = Math.max(.5, (c.biz || 40) / 50); let hungryW = 0, debtW = 0;
    for (let k = 0; k < KEYS.length; k++) for (let j = 0; j < NQ; j++) {
      const w8 = w.sh[k] / NQ; const g = idx(k, j, 1), cs = idx(k, j, 2), db = idx(k, j, 5), ld = idx(k, j, 0);
      if (k >= 5 && k <= 9) v[cs] -= .15 / 12 * 4 * (k === 8 ? 2 : 1);                // 군포 (상민, 양반·중인·천민 면제)
      if (k === 8) v[cs] += v[cs] * .008 * biz; if (k === 9) v[cs] += .4 * biz;       // 상인·행상 장사
      if (k <= 2) v[cs] += (k === 0 ? 20 : k === 1 ? 4 : .5) / 12 * Math.min(1.5, biz);   // 양반 지대 말고도 오는 돈(관직·장사)
      if (k === 3 || k === 4) v[cs] += (k === 3 ? 60 : 8) / 12;                         // 역관·향리 수입
      if (k === 11) v[cs] += .5 / 12;
      if (k === 7 || k === 10 || k === 9) v[cs] += fm < 1 ? 0 : .42 * biz / 12;   // 품삯(날품·농사일) — 흉년엔 일거리가 없다
      if (k === 11) v[g] += EAT / 12;                                                // 솔거노비는 주인집이 먹임
      let eat = EAT / 12; v[g] -= eat;
      v[cs] *= (1 - SPEND - (fm < 1 && k >= 5 ? .04 : 0));      // 흉년엔 있던 돈도 곡식 사느라·헐값에 팔려 빠르게 줄어듦
      //                                                         // 입고 쓰고 나누는 몫 (돈이 끝없이 쌓이지 않게)
      if ((m === 11 || m === 12) && v[g] > EAT * .9) { const ex = v[g] - EAT * .9; v[g] -= ex; v[cs] += ex * price * .9; }   // 남는 곡식은 내다 판다
      if (v[g] < 0) {                                                                    // 모자라면 돈으로 사고, 돈도 없으면 빚
        const need = -v[g], cost = need * price; v[g] = 0;
        if (v[cs] >= cost) v[cs] -= cost; else { const short = cost - Math.max(0, v[cs]); v[cs] = Math.max(0, v[cs]); v[db] += short * 1.03; hungryW += w8 * Math.min(1, short / cost); }
      }
      if (v[db] > 0 && v[cs] > v[db] * 2) { const pay = v[db] * .1; v[cs] -= pay; v[db] -= pay; }
      if (v[db] > 0 && v[db] > .4 * (v[ld] * PRICE.land + v[idx(k, j, 3)] * PRICE.house + 30)) debtW += w8;
      // 땅 팔기: 빚이 크면 땅을 판다 → 사는 쪽(부농·재지사족 윗분위)이 산다
      if (v[db] > 80 && v[ld] > 0 && k >= 1) { const sell = Math.min(v[ld], v[ld] * .08 + .05); v[ld] -= sell; v[cs] += sell * PRICE.land * .9; const bk = [1, 5][((j + k) & 1)]; const sellW = sell * w8; v[idx(bk, 4, 0)] += sellW / Math.max(1e-6, w.sh[bk] / NQ); v[idx(bk, 4, 2)] -= sell * PRICE.land * .9 * w8 / Math.max(1e-6, w.sh[bk] / NQ); }
      if (v[cs] < 0) v[cs] = 0;
    }
    // 상속(1월): 전기 균분(분위 평균 쪽으로) → 후기 장자(윗분위로 몰림)
    if (m === 1) {
      const lam = Math.max(-1, Math.min(1, (1750 - y) / 100)), rate = .03 * Math.abs(lam);
      for (let k = 0; k < KEYS.length; k++) for (let a = 0; a < 5; a++) {
        let mean = 0; for (let j = 0; j < NQ; j++) mean += v[idx(k, j, a)]; mean /= NQ;
        if (lam > 0) { for (let j = 0; j < NQ; j++) { const i = idx(k, j, a); v[i] += (mean - v[i]) * rate; } }
        else { let take = 0; for (let j = 0; j < NQ - 1; j++) { const i = idx(k, j, a), t = v[i] * rate * .5; v[i] -= t; take += t; } v[idx(k, NQ - 1, a)] += take; }   // 장자 우대: 아래 분위 몫이 맨 위로 (총량 같음)
      }
    }
    if (w.lt) w.lt = w.lt < 1 ? 0 : Math.round(w.lt * .92);   // 빼돌린 돈 기록은 반년쯤 지나면 반으로
    if (m === 1) { const on = officialNet(w); w.og = w.o ? on / w.o - 1 : 0; w.o = on; }   // 해마다 관리 칸(향리·역관·재지사족) 재산 눈금 — 암행어사 「재산 급증」 단서
    metrics(c, w, y); w.h = Math.max(0, Math.min(1, hungryW));   // 이번 달 굶은(사 먹을 돈이 모자란) 몫
    w.f = Math.round(w.f * 1e3) / 1e3;
    // 반올림(저장 크기) — 소수 둘째 자리
    for (let i = 0; i < v.length; i++) v[i] = Math.round(v[i] * 100) / 100;
    // 민심 · 민란 위험 표지 (기존 규칙 안에서 작게)
    if (typeof c.mind === 'number') { let d = -(Math.max(0, w.h - .05) * 3) - Math.max(0, w.g - .85) * 2 - Math.max(0, w.db - .25) * .6; d = Math.max(-.6, d); if (d < 0) c.mind = Math.max(0, c.mind + d); }
    w.unrest = w.h > .08 ? 1 : 0;   // 한 고을에서 굶는 몫이 8% 넘으면 민란 위험(기존 규칙: 민심 15 아래)
  }
  /* ---------- 지표 ---------- */
  function metrics(c, w, y) {
    const v = w.v, cells = [], land = [], tier = [0, 0, 0, 0]; let tot = 0, farmPop = 0, tenant = 0, hungry = 0, debt = 0;
    for (let k = 0; k < KEYS.length; k++) for (let j = 0; j < NQ; j++) {
      const wt = w.sh[k] / NQ, V = net(v, k, j); cells.push([V, wt]); land.push([v[idx(k, j, 0)], wt]); tot += wt;
      tier[V <= 0 ? 0 : V <= T_POOR ? 1 : V <= T_RICH ? 2 : 3] += wt;
      if (k >= 5 && k <= 7 || k === 10) { farmPop += wt; if (v[idx(k, j, 0)] < 3) tenant += wt; }
      const d = v[idx(k, j, 5)], a = v[idx(k, j, 0)] * PRICE.land + v[idx(k, j, 3)] * PRICE.house + 30; if (d > .4 * a) debt += wt;
      hungry += 0;
    }
    cells.sort((a, b) => a[0] - b[0]); let cum = 0, area = 0, sumV = 0; for (const [V, wt] of cells) sumV += Math.max(0, V) * wt;
    for (const [V, wt] of cells) { const x = Math.max(0, V) * wt; area += wt * (cum + x / 2); cum += x; }
    w.g = sumV > 0 ? Math.max(0, Math.min(1, 1 - 2 * area / (tot * sumV))) : 0;
    land.sort((a, b) => b[0] - a[0]); let pw = 0, lt = 0, lall = 0; for (const [L, wt] of land) lall += L * wt;
    for (const [L, wt] of land) { const take = Math.min(wt, tot * .1 - pw); if (take <= 0) break; lt += L * take; pw += take; }
    w.t10 = lall > 0 ? lt / lall : 0; w.te = farmPop > 0 ? tenant / farmPop : 0; w.h = hungry / tot; w.db = debt / tot; w.tier = tier.map(x => x / tot); w.u = w.h;
  }
  /*I18N-BEGIN*/
  const K = ["grp", "here", "nat", "yb", "jg", "sm", "cm", "bank", "poor", "mid", "rich", "hungry", "debt", "gini", "top10", "tenant", "c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "colPop", "colWealth", "colLand", "note", "unit", "cattle", "house", "pw", "uRak", "uHead", "uKan", "rise", "veh"];
  const RAW = {
    ko: ["빈부 · 신분", "이 고을", "전국", "양반", "중인", "상민", "천민", "파산", "빈곤", "중산", "부유", "굶는 가구", "빚진 가구", "빈부 격차", "땅 상위 10% 몫", "소작 비율", "대지주", "재지사족", "몰락 양반", "역관·경아전", "향리·의관", "부농", "중농", "빈농·소작", "상인", "행상·장인", "외거노비", "솔거노비", "인원", "1인 재산", "땅", "재산은 사료 값을 게임 냥으로 바꾼 어림값이다.", "냥", "소", "집", "재산", "두락", "마리", "칸", "{c} 향리·관리의 재산이 한 해 사이 {p}% 늘었다. 녹봉으로는 설명이 안 된다.", "탈것"],
    en: ["Wealth · Class", "This town", "Whole realm", "Yangban", "Jungin", "Commoners", "Lowborn", "Bankrupt", "Poor", "Middle", "Rich", "Hungry households", "Indebted households", "Wealth gap", "Land share of top 10%", "Tenant share", "Great landlords", "Rural gentry", "Fallen yangban", "Interpreters · capital clerks", "Local clerks · physicians", "Wealthy farmers", "Middle farmers", "Poor farmers · tenants", "Merchants", "Peddlers · artisans", "Bondservants living apart", "Household bondservants", "People", "Wealth each", "Land", "Wealth is an estimate: historical prices converted to game nyang.", " nyang", "Cattle", "House", "Wealth", " durak", " head", " kan", "Officials in {c} grew {p}% richer in a year — more than their stipends explain.", "Vehicles"],
    ja: ["貧富・身分", "この町", "全国", "両班", "中人", "常民", "賤民", "破産", "貧困", "中流", "富裕", "飢える世帯", "借金のある世帯", "貧富の差", "土地の上位10%の割合", "小作の割合", "大地主", "在地士族", "没落両班", "訳官・京衙前", "郷吏・医官", "富農", "中農", "貧農・小作", "商人", "行商・職人", "外居奴婢", "率居奴婢", "人数", "一人あたり財産", "土地", "財産は史料の値段をゲームの両に直した目安です。", "両", "牛", "家", "財産", "斗落", "頭", "間", "{c}の官吏の財産が一年で{p}%増えた。俸禄では説明がつかない。", "乗り物"],
    'zh-CN': ["贫富·身份", "本城", "全国", "两班", "中人", "常民", "贱民", "破产", "贫困", "中产", "富裕", "挨饿的家庭", "负债家庭", "贫富差距", "土地前10%占比", "佃农占比", "大地主", "在地士族", "没落两班", "译官·京衙前", "乡吏·医官", "富农", "中农", "贫农·佃农", "商人", "行商·工匠", "外居奴婢", "率居奴婢", "人数", "人均财产", "土地", "财产是把史料物价换算成游戏两的估算值。", "两", "牛", "房屋", "财产", "斗落", "头", "间", "{c}官吏的财产一年内增加了{p}%，俸禄无法解释。", "交通工具"],
    'zh-TW': ["貧富・身分", "本城", "全國", "兩班", "中人", "常民", "賤民", "破產", "貧困", "中產", "富裕", "挨餓的家庭", "負債家庭", "貧富差距", "土地前10%占比", "佃農占比", "大地主", "在地士族", "沒落兩班", "譯官・京衙前", "鄉吏・醫官", "富農", "中農", "貧農・佃農", "商人", "行商・工匠", "外居奴婢", "率居奴婢", "人數", "人均財產", "土地", "財產是把史料物價換算成遊戲兩的估算值。", "兩", "牛", "房屋", "財產", "斗落", "頭", "間", "{c}官吏的財產一年內增加了{p}%，俸祿無法解釋。", "交通工具"],
    es: ["Riqueza · Clase", "Este pueblo", "Todo el reino", "Yangban", "Jungin", "Plebeyos", "Gente baja", "En quiebra", "Pobres", "Clase media", "Ricos", "Hogares con hambre", "Hogares endeudados", "Brecha de riqueza", "Parte de la tierra del 10% superior", "Proporción de arrendatarios", "Grandes terratenientes", "Nobleza rural", "Yangban caídos", "Intérpretes · escribas de la capital", "Escribas locales · médicos", "Agricultores ricos", "Agricultores medios", "Agricultores pobres · arrendatarios", "Comerciantes", "Buhoneros · artesanos", "Siervos con casa propia", "Siervos domésticos", "Personas", "Riqueza por persona", "Tierra", "La riqueza es una estimación: precios históricos convertidos a nyang del juego.", " nyang", "Ganado", "Casa", "Riqueza", " durak", " cabezas", " kan", "Los funcionarios de {c} se enriquecieron un {p}% en un año, más de lo que explican sus estipendios.", "Vehículos"],
    pt: ["Riqueza · Classe", "Esta vila", "Todo o reino", "Yangban", "Jungin", "Plebeus", "Plebe humilde", "Falidos", "Pobres", "Classe média", "Ricos", "Famílias com fome", "Famílias endividadas", "Desigualdade de riqueza", "Parcela de terra dos 10% mais ricos", "Proporção de arrendatários", "Grandes proprietários", "Fidalguia rural", "Yangban decaídos", "Intérpretes · escrivães da capital", "Escrivães locais · médicos", "Agricultores ricos", "Agricultores médios", "Agricultores pobres · arrendatários", "Comerciantes", "Mascates · artesãos", "Servos com casa própria", "Servos domésticos", "Pessoas", "Riqueza por pessoa", "Terra", "A riqueza é uma estimativa: preços históricos convertidos em nyang do jogo.", " nyang", "Gado", "Casa", "Riqueza", " durak", " cabeças", " kan", "Os funcionários de {c} enriqueceram {p}% em um ano, mais do que seus soldos explicam.", "Veículos"],
    de: ["Wohlstand · Stand", "Diese Stadt", "Ganzes Reich", "Yangban", "Jungin", "Gemeine", "Niederstand", "Bankrott", "Arm", "Mittelschicht", "Reich", "Hungernde Haushalte", "Verschuldete Haushalte", "Wohlstandsgefälle", "Landanteil der obersten 10 %", "Pächteranteil", "Großgrundbesitzer", "Landadel", "Verarmte Yangban", "Dolmetscher · Hauptstadtschreiber", "Ortsschreiber · Ärzte", "Reiche Bauern", "Mittlere Bauern", "Arme Bauern · Pächter", "Kaufleute", "Hausierer · Handwerker", "Hörige mit eigenem Haus", "Hausgesinde", "Personen", "Vermögen je Kopf", "Land", "Das Vermögen ist eine Schätzung: historische Preise in Spiel-Nyang umgerechnet.", " Nyang", "Vieh", "Haus", "Vermögen", " Durak", " Stück", " Kan", "Die Beamten von {c} wurden binnen eines Jahres um {p} % reicher – mehr, als ihr Sold erklärt.", "Fahrzeuge"],
    fr: ["Richesse · Rang", "Cette ville", "Tout le royaume", "Yangban", "Jungin", "Roturiers", "Gens de basse condition", "Ruinés", "Pauvres", "Classe moyenne", "Riches", "Foyers affamés", "Foyers endettés", "Écart de richesse", "Part des terres des 10 % les plus riches", "Part de métayers", "Grands propriétaires", "Noblesse rurale", "Yangban déchus", "Interprètes · scribes de la capitale", "Scribes locaux · médecins", "Riches fermiers", "Fermiers moyens", "Paysans pauvres · métayers", "Marchands", "Colporteurs · artisans", "Serfs hors du domaine", "Serfs domestiques", "Personnes", "Richesse par tête", "Terre", "La richesse est une estimation : prix historiques convertis en nyang du jeu.", " nyang", "Bétail", "Maison", "Richesse", " durak", " têtes", " kan", "Les fonctionnaires de {c} se sont enrichis de {p} % en un an, bien plus que leur solde.", "Véhicules"],
    ru: ["Достаток · Сословие", "Этот город", "Вся страна", "Янбан", "Чунин", "Простолюдины", "Низшее сословие", "Разорённые", "Бедные", "Средний слой", "Богатые", "Голодающие семьи", "Семьи в долгах", "Разрыв в достатке", "Доля земли у верхних 10%", "Доля арендаторов", "Крупные землевладельцы", "Сельская знать", "Обедневшие янбаны", "Переводчики · столичные писцы", "Местные писцы · лекари", "Зажиточные крестьяне", "Середняки", "Бедные крестьяне · арендаторы", "Купцы", "Разносчики · мастера", "Зависимые с собственным двором", "Дворовые люди", "Людей", "Достаток на человека", "Земля", "Достаток — оценка: исторические цены, пересчитанные в игровые нян.", " нян", "Скот", "Дом", "Достаток", " дурак", " гол.", " кан", "Чиновники {c} за год разбогатели на {p}% — жалованьем это не объяснить.", "Транспорт"],
    vi: ["Giàu nghèo · Thân phận", "Thành này", "Toàn quốc", "Lưỡng ban", "Trung nhân", "Thường dân", "Tiện dân", "Phá sản", "Nghèo", "Trung lưu", "Giàu", "Hộ đói", "Hộ mắc nợ", "Chênh lệch giàu nghèo", "Phần ruộng của 10% trên cùng", "Tỷ lệ tá điền", "Đại địa chủ", "Sĩ tộc địa phương", "Lưỡng ban sa sút", "Thông dịch · thư lại kinh đô", "Thư lại địa phương · thầy thuốc", "Phú nông", "Trung nông", "Bần nông · tá điền", "Thương nhân", "Lái buôn · thợ thủ công", "Nô tì ở riêng", "Nô tì trong nhà", "Số người", "Của cải mỗi người", "Ruộng", "Của cải là ước tính: giá thời xưa quy ra nyang trong game.", " nyang", "Gia súc", "Nhà", "Của cải", " durak", " con", " kan", "Quan lại ở {c} giàu thêm {p}% trong một năm, bổng lộc không giải thích nổi.", "Phương tiện"],
    id: ["Kekayaan · Kelas", "Kota ini", "Seluruh negeri", "Yangban", "Jungin", "Rakyat jelata", "Kaum bawah", "Bangkrut", "Miskin", "Menengah", "Kaya", "Keluarga lapar", "Keluarga berutang", "Kesenjangan kekayaan", "Bagian tanah 10% teratas", "Persentase penggarap", "Tuan tanah besar", "Bangsawan desa", "Yangban jatuh miskin", "Penerjemah · juru tulis ibu kota", "Juru tulis daerah · tabib", "Petani kaya", "Petani menengah", "Petani miskin · penggarap", "Pedagang", "Pedagang keliling · pengrajin", "Hamba tinggal sendiri", "Hamba rumah tangga", "Jumlah orang", "Kekayaan per orang", "Tanah", "Kekayaan adalah perkiraan: harga sejarah diubah ke nyang permainan.", " nyang", "Ternak", "Rumah", "Kekayaan", " durak", " ekor", " kan", "Pejabat di {c} bertambah kaya {p}% dalam setahun, gaji tidak cukup menjelaskannya.", "Kendaraan"],
    tr: ["Servet · Sınıf", "Bu şehir", "Bütün ülke", "Yangban", "Jungin", "Halk", "Alt tabaka", "İflas", "Yoksul", "Orta", "Zengin", "Aç haneler", "Borçlu haneler", "Servet farkı", "En üst %10’un toprak payı", "Kiracı oranı", "Büyük toprak sahipleri", "Taşra soyluları", "Yoksullaşmış yangban", "Tercümanlar · başkent katipleri", "Yerel katipler · hekimler", "Zengin çiftçiler", "Orta çiftçiler", "Yoksul çiftçiler · kiracılar", "Tüccarlar", "Seyyar satıcılar · zanaatkârlar", "Ayrı oturan kullar", "Hane kulları", "Kişi", "Kişi başı servet", "Toprak", "Servet bir tahmindir: tarihî fiyatlar oyun nyang’ına çevrilmiştir.", " nyang", "Hayvan", "Ev", "Servet", " durak", " baş", " kan", "{c} memurlarının serveti bir yılda %{p} arttı; maaşları bunu açıklamaz.", "Araçlar"],
    pl: ["Majątek · Stan", "To miasto", "Całe królestwo", "Yangban", "Jungin", "Pospólstwo", "Niższy stan", "Zbankrutowani", "Biedni", "Średni", "Bogaci", "Głodujące domy", "Zadłużone domy", "Różnica majątkowa", "Udział ziemi górnych 10%", "Udział dzierżawców", "Wielcy właściciele ziemscy", "Szlachta wiejska", "Zubożali yangban", "Tłumacze · pisarze stołeczni", "Pisarze lokalni · lekarze", "Zamożni rolnicy", "Średni rolnicy", "Biedni rolnicy · dzierżawcy", "Kupcy", "Wędrowni handlarze · rzemieślnicy", "Poddani mieszkający osobno", "Służba domowa", "Osoby", "Majątek na osobę", "Ziemia", "Majątek to szacunek: ceny historyczne przeliczone na nyang z gry.", " nyang", "Bydło", "Dom", "Majątek", " durak", " szt.", " kan", "Urzędnicy w {c} wzbogacili się o {p}% w rok — pensja tego nie tłumaczy.", "Pojazdy"],
    it: ["Ricchezza · Ceto", "Questa città", "Tutto il regno", "Yangban", "Jungin", "Popolani", "Ceto basso", "In bancarotta", "Poveri", "Ceto medio", "Ricchi", "Famiglie affamate", "Famiglie indebitate", "Divario di ricchezza", "Quota di terra del 10% più ricco", "Quota di mezzadri", "Grandi proprietari", "Nobiltà rurale", "Yangban decaduti", "Interpreti · scribi della capitale", "Scribi locali · medici", "Contadini ricchi", "Contadini medi", "Contadini poveri · mezzadri", "Mercanti", "Ambulanti · artigiani", "Servi con casa propria", "Servi domestici", "Persone", "Ricchezza a testa", "Terra", "La ricchezza è una stima: prezzi storici convertiti in nyang di gioco.", " nyang", "Bestiame", "Casa", "Ricchezza", " durak", " capi", " kan", "I funzionari di {c} si sono arricchiti del {p}% in un anno: lo stipendio non lo spiega.", "Veicoli"],
    uk: ["Статки · Стан", "Це місто", "Уся країна", "Янбан", "Чунін", "Простолюдини", "Нижчий стан", "Збанкрутілі", "Бідні", "Середні", "Заможні", "Голодні родини", "Родини в боргах", "Розрив у статках", "Частка землі у верхніх 10%", "Частка орендарів", "Великі землевласники", "Сільська шляхта", "Збідніли янбани", "Перекладачі · столичні писарі", "Місцеві писарі · лікарі", "Заможні селяни", "Середняки", "Бідні селяни · орендарі", "Купці", "Рознощики · майстри", "Залежні з власним двором", "Дворові люди", "Людей", "Статки на особу", "Земля", "Статки — оцінка: історичні ціни, переведені в ігрові нян.", " нян", "Худоба", "Дім", "Статки", " дурак", " голів", " кан", "Урядники {c} за рік розбагатіли на {p}% — платнею цього не пояснити.", "Транспорт"],
    th: ["ความมั่งคั่ง · ชนชั้น", "เมืองนี้", "ทั้งแผ่นดิน", "ยังบัน", "ชุงอิน", "สามัญชน", "ชนชั้นต่ำ", "ล้มละลาย", "ยากจน", "ชนชั้นกลาง", "ร่ำรวย", "ครัวเรือนที่อดอยาก", "ครัวเรือนที่เป็นหนี้", "ช่องว่างความมั่งคั่ง", "สัดส่วนที่ดินของ 10% บนสุด", "สัดส่วนผู้เช่าไร่นา", "เจ้าที่ดินรายใหญ่", "ผู้ดีหัวเมือง", "ยังบันตกยาก", "ล่าม · เสมียนเมืองหลวง", "เสมียนท้องถิ่น · หมอหลวง", "ชาวนาร่ำรวย", "ชาวนาฐานะกลาง", "ชาวนายากจน · ผู้เช่า", "พ่อค้า", "พ่อค้าเร่ · ช่างฝีมือ", "ทาสที่อยู่แยก", "ทาสในเรือน", "จำนวนคน", "ทรัพย์สินต่อคน", "ที่ดิน", "ทรัพย์สินเป็นค่าประมาณ: ราคาในประวัติศาสตร์แปลงเป็นยางในเกม", " นยัง", "ปศุสัตว์", "บ้าน", "ทรัพย์สิน", " ดูรัก", " ตัว", " คาน", "เจ้าหน้าที่ใน {c} มั่งคั่งขึ้น {p}% ในหนึ่งปี เงินเดือนอธิบายไม่ได้", "ยานพาหนะ"],
    ar: ["الثروة · الطبقة", "هذه المدينة", "المملكة كلها", "يانغبان", "جونغين", "العامة", "الطبقة الدنيا", "مفلسون", "فقراء", "الطبقة الوسطى", "أغنياء", "أسر جائعة", "أسر مدينة", "فجوة الثروة", "حصة الأرض لأعلى 10%", "نسبة المزارعين المستأجرين", "كبار الملاك", "نبلاء الريف", "يانغبان مفلسون", "المترجمون · كتبة العاصمة", "كتبة محليون · أطباء", "مزارعون أثرياء", "مزارعون متوسطون", "مزارعون فقراء · مستأجرون", "التجار", "باعة متجولون · حرفيون", "أقنان يسكنون منفصلين", "أقنان المنزل", "الأشخاص", "الثروة للفرد", "الأرض", "الثروة تقدير: أسعار تاريخية محولة إلى نيانغ اللعبة.", " نيانغ", "ماشية", "بيت", "الثروة", " دوراك", " رأس", " كان", "ازداد ثراء موظفي {c} بنسبة {p}% في سنة، ولا يفسر الراتب ذلك.", "مركبات"]
  };
  /*I18N-END*/
  /* ---------- 화면: 정보 묶음 「빈부 · 신분」 창 ---------- */
  const lang = () => { try { return window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  const TX = () => { const a = RAW[lang()] || RAW.en, o = {}; K.forEach((k, i) => { o[k] = a[i] != null ? a[i] : RAW.en[i]; }); return o; };
  const nf = n => { try { return typeof fmt === 'function' ? fmt(Math.round(n)) : String(Math.round(n)); } catch (e) { return String(Math.round(n)); } };
  const pc = x => Math.round(x * 100) + '%';
  const TCOL = ['#7d2219', '#c98a3a', '#7a9a4a', '#d9b25c'], SCOL = ['#7d2219', '#3f5f7a', '#5e7d4f', '#8a6d3a'];
  function bar(parts) {
    return '<div style="display:flex;height:22px;border:1px solid #8a6438;border-radius:4px;overflow:hidden">' + parts.map(p => `<i style="flex:${Math.max(.001, p[1])};background:${p[2]}"></i>`).join('') + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;margin:5px 0 12px">' + parts.map(p => `<span><b style="color:${p[2]}">■</b> ${p[0]} ${pc(p[1])}</span>`).join('') + '</div>';
  }
  function groups(sh) { return [sh[0] + sh[1] + sh[2], sh[3] + sh[4], sh[5] + sh[6] + sh[7] + sh[8] + sh[9], sh[10] + sh[11]]; }
  function body(c, nat) {
    const T = TX(); let tiers, sh, extra = '', table = '';
    if (nat) { const n = window.Wealth1209.nation(), pop = n.pop || 1; tiers = n.tier.map(x => x / pop); sh = n.shares; extra = `<p style="font-size:14px">${T.hungry} ${pc(n.hungry)}</p>`; }
    else {
      const r = city(c), pop = r.pop || 1; tiers = [r.bank, r.poor, r.mid, r.rich].map(x => x / pop); sh = r.shares;
      extra = `<table class="tbl" style="font-size:14px"><tr><td>${T.hungry}</td><td><b>${pc(r.hungry)}</b></td><td>${T.debt}</td><td><b>${pc(r.debt)}</b></td></tr><tr><td>${T.gini}</td><td><b>${pc(r.gini)}</b></td><td>${T.top10}</td><td><b>${pc(r.top10)}</b></td></tr><tr><td>${T.tenant}</td><td><b>${pc(r.tenancy)}</b></td><td></td><td></td></tr></table>`;
      const v = c.wl.v; let rows = '';
      for (let k = 0; k < KEYS.length; k++) {
        let V = 0, L = 0; for (let j = 0; j < NQ; j++) { V += net(v, k, j); L += v[idx(k, j, 0)]; } V /= NQ; L /= NQ;
        rows += `<tr><td>${T['c' + k]}</td><td style="text-align:right">${nf(sh[k] * pop)}</td><td style="text-align:right">${nf(V * GAME_NYANG)}${T.unit}</td><td style="text-align:right">${L.toFixed(1)}</td></tr>`;
      }
      table = `<table class="tbl" style="font-size:13px;margin-top:8px"><tr class="hd"><th style="text-align:left"></th><th>${T.colPop}</th><th>${T.colWealth}</th><th>${T.colLand}</th></tr>${rows}</table><p class="sub" style="font-size:12px">${T.note}</p>`;
    }
    const g = groups(sh);
    return bar(g.map((x, i) => [T[['yb', 'jg', 'sm', 'cm'][i]], x, SCOL[i]])) + bar(tiers.map((x, i) => [T[['bank', 'poor', 'mid', 'rich'][i]], x, TCOL[i]])) + extra + table;
  }
  let mode = 'here';
  function win(nat) {
    if (typeof G === 'undefined' || !G || !G.p || typeof openWin !== 'function') return; if (nat !== undefined) mode = nat ? 'nat' : 'here'; const T = TX(), c = G.cities[G.p.city]; if (!c) return;
    const isNat = mode === 'nat' || c.nation !== 'joseon'; if (!isNat) ens(c, G.y); if (!isNat && !c.wl.tier[0] && !c.wl.tier[1] && !c.wl.tier[2] && !c.wl.tier[3]) metrics(c, c.wl, G.y);
    openWin(T.grp + (isNat ? '' : ' · ' + c.name), `<div style="display:flex;gap:8px;margin-bottom:8px"><button class="mini-btn${isNat ? '' : ' on'}" data-wm="here">${T.here}</button><button class="mini-btn${isNat ? ' on' : ''}" data-wm="nat">${T.nat}</button></div>` + body(c, isNat), w => { w.querySelectorAll('[data-wm]').forEach(b => b.addEventListener('click', () => win(b.dataset.wm === 'nat'))); });
  }
  function addBtn() {
    try {
      if (typeof COMMAND_DOM === 'undefined' || !COMMAND_DOM.info || typeof commandButton !== 'function') return;
      let b = COMMAND_DOM.info.querySelector('[data-wl1209]'); const t = TX().grp;
      if (!b) { b = commandButton(t, () => win()); b.dataset.wl1209 = '1'; const pop = COMMAND_DOM.info.querySelector('[data-ihp="pop"]'); if (pop && pop.nextSibling) COMMAND_DOM.info.insertBefore(b, pop.nextSibling); else COMMAND_DOM.info.appendChild(b); }
      if (b.textContent !== t) b.textContent = t;
    } catch (e) { }
  }
  setInterval(addBtn, 1500);
  /* ---------- 개인 층: 보이는 사람만 칸 분위에서 뽑음 (저장 없이 씨앗으로 같은 값), 만난 사람·가신·이름 있는 인물만 계속 기록 ---------- */
  const JOBC = [[/선비|유생|양반|진사|생원/, [0, 1, 2]], [/수령|사또|현감|군수|목사|부윤|판윤|판서|대감|관찰사|대신|총리|통감/, [1, 0]], [/역관|훈장/, [3]], [/아전|서리|향리/, [3, 4]], [/의원|의관|약방/, [4]],
    [/농부|농민|농사/, [5, 6, 7]], [/상인|거상|객주|여각/, [8]], [/보부상|행상|장인|대장장이|도공|목수|사냥꾼|어부|뱃사공|주모|기생|무당|승려|스님|광대/, [9]], [/과부/, [7]], [/머슴|노비|종/, [11, 10]], [/백정/, [10]], [/포졸|군인|병사|군사/, [6, 7]]];
  function cohortFor(rec, c, w) {
    const job = String(rec.job || rec.j || ''); let cand = null; for (const [re, ks] of JOBC) if (re.test(job)) { cand = ks; break; }
    if (!cand) cand = [5, 6, 7, 8, 9]; let tot = 0; for (const k of cand) tot += w.sh[k]; let u = hash(String(rec.seed || rec.id || rec.n) + 'k') * (tot || 1);
    for (const k of cand) { u -= w.sh[k]; if (u <= 0) return k; } return cand[cand.length - 1];
  }
  const CAP = (() => { try { return /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.deviceMemory && navigator.deviceMemory <= 4) ? 30000 : 1200000; } catch (e) { return 30000; } })();
  const pwMap = () => { if (!G.pw) G.pw = {}; return G.pw; };
  function cellOf(w, k, j) { const o = []; for (let a = 0; a < NA; a++) o.push(w.v[idx(k, j, a)]); return o; }
  function jitter(seed, a) { return .7 + .6 * hash(seed + 'a' + a); }
  function derive(rec, c, w) {
    const k = cohortFor(rec, c, w), age = Number(rec.age) || 35, seed = String(rec.seed || rec.id || rec.n);
    const u = Math.max(0, Math.min(.999, hash(seed + 'q') + (age - 35) / 220)); return { k, j: Math.floor(u * NQ) };
  }
  function percentile(c, w, V) {   // 이 고을에서 이 사람보다 가난한 사람 몫 0~99
    let lo = 0, tot = 0; for (let k = 0; k < KEYS.length; k++) for (let j = 0; j < NQ; j++) { const wt = w.sh[k] / NQ; tot += wt; if (net(w.v, k, j) < V) lo += wt; } return Math.max(0, Math.min(99, Math.round(lo / (tot || 1) * 100)));
  }
  // 계속 기록 한 사람 = G.pw[id] = [칸, 분위, 본 달, 받은 돈(사료냥)] 네 숫자 — 값은 매번 그 칸 분위의 지금 값 × 씨앗 편차 + 받은 돈이라 칸 변화(흉년·상속)를 같이 겪음
  function ownVeh(rec, c, rank, seed) {   // 탈것(자전거·오토바이·차): 소유물 대장(Registry1209.ledger) 고을 총량에 맞춰 부자일수록 먼저 가짐. 평균 = 대장 비율
    try { const R = window.Registry1209; if (!R || !R.ledger) return 0; const L = R.ledger(c), pop = (c.pop || 0) / (typeof POPK === 'number' ? POPK : 30), hh = pop / 4.5; if (!hh || !L.vehicles) return 0;
      const rate = Math.min(1, L.vehicles / hh); return rank / 100 + (hash(seed + 'v') - .5) * .3 >= 1 - rate ? 1 : 0; } catch (e) { return 0; }
  }
  function person(rec, c) {
    if (!rec || !c || c.nation !== 'joseon') return null; const w = ens(c, G.y), id = rec.id != null ? rec.id : rec.seed, st = id != null && G.pw ? G.pw[id] : null, seed = String(rec.seed || rec.id || rec.n);
    const d = st ? { k: st[0], j: st[1] } : derive(rec, c, w), v = [];
    for (let a = 0; a < NA; a++) v.push(w.v[idx(d.k, d.j, a)] * jitter(seed, a)); if (st && st[3]) v[2] += st[3];
    const V = v[0] * PRICE.land + v[1] * PRICE.grain + v[2] + v[3] * PRICE.house + v[4] * PRICE.cattle - v[5];
    const RK = percentile(c, w, V);
    return { key: KEYS[d.k], k: d.k, q: d.j, land: v[0], grain: v[1], cash: v[2], house: v[3], cattle: v[4], debt: v[5], net: V, gold: Math.max(0, Math.round((v[2] + v[1] * PRICE.grain) * GAME_NYANG)), rank: RK, veh: ownVeh(rec, c, RK, seed), tracked: !!st };
  }
  function track(rec, c) {   // 만난 사람·가신·이름 있는 인물 — 칸·분위를 붙박이로 적어 둠
    if (!rec || !c || c.nation !== 'joseon') return null; const id = rec.id != null ? rec.id : rec.seed; if (id == null) return null; const m = pwMap(), now = G.y * 12 + G.m; if (m[id]) { m[id][2] = now; return m[id]; }
    const d = derive(rec, c, ens(c, G.y)); m[id] = [d.k, d.j, now, 0]; G.pwn = (G.pwn || 0) + 1; if (G.pwn > CAP) trim(); return m[id];
  }
  function trim() {   // 상한: 오래 안 본 평범한 백성부터 무리로 되돌림(가신 보호)
    if ((G.pwn || 0) <= CAP) return; const m = pwMap(), keep = new Set(); try { for (const r of (G.ret || [])) keep.add(String(r.id)); } catch (e) { }
    const ids = Object.keys(m).filter(i => !keep.has(i)).sort((a, b) => m[a][2] - m[b][2]); const n = Math.ceil(CAP * .1); for (let i = 0; i < n && i < ids.length; i++) { delete m[ids[i]]; G.pwn--; }
  }
  function pay(rec, c, gameNyang) {   // 사람에게 주고받은 돈(게임 냥) — 계속 기록으로 바뀜
    const st = track(rec, c); if (!st) return null; st[3] = Math.round((st[3] + gameNyang / GAME_NYANG) * 100) / 100; return person(rec, c);
  }
  function line(rec, c) {
    const p = person(rec, c); if (!p) return ''; const T = TX(), r1 = x => Math.round(x * 10) / 10;
    return `${T.colLand} ${r1(p.land)}${T.uRak} · ${T.cattle} ${r1(p.cattle)}${T.uHead} · ${T.house} ${Math.max(0, Math.round(p.house))}${T.uKan}${p.veh ? ' · ' + T.veh + ' 1' : ''} · ${T.pw} ${nf(Math.max(0, p.net * GAME_NYANG))}${T.unit}`;
  }
  function trackMet() {   // 만난 사람 자동 기록(매달)
    try { const M = G.pmet; if (!M) return; for (const id in M) { const r = M[id], c = G.cities[r.city]; if (c && !(G.pw && G.pw[id])) track({ id, seed: r.seed, job: r.job, age: r.age, n: r.n }, c); } } catch (e) { console.error('wealth1209 met', e); }
  }
  /* ---------- 조운 부정·뇌물·암행어사 연결 (jounbu1209.js 가 부름) ---------- */
  function officialNet(w) { let t = 0, n = 0; for (const k of [1, 3, 4]) { let V = 0; for (let j = 0; j < NQ; j++) V += net(w.v, k, j); t += V / NQ * w.sh[k]; n += w.sh[k]; } return n > 0 ? t / n : 0; }
  const LOOT = [['jg2', .35], ['yb2', .2], ['sm5', .3], ['sm4', .15]];   // 빼돌린 곡식이 흘러드는 칸: 향리·서리 / 수령·재지사족 / 사공·뱃사람 / 장물 거래 상인
  function loot(c, seok, sign) {   // 빼돌린(+)·되찾은(−) 곡식(석)을 그 고을 관련 칸 돈으로 (장물은 시세의 7할)
    if (!c || c.nation !== 'joseon') return 0; const amt = seok * PRICE.grain * .7 * (sign || 1); for (const [k, f] of LOOT) give(c, k, amt * f); const w = ens(c, G.y); w.lt = Math.max(0, (w.lt || 0) + amt); return amt;
  }
  // 급증 = 한 해 관리 재산 변화 + 빼돌린 돈이 열댓 명(SUSPECT_N)에게 몰렸다고 볼 때 1인당 늘어난 몫 — 칸 평균은 수십만 명에 묻히므로 따로 봄
  const SUSPECT_N = 15;
  function rise(c) { const w = c.wl; if (!w) return 0; const pp = Math.max(50, officialNet(w) * 1.5); return Math.max(0, w.og || 0) + (w.lt || 0) / (SUSPECT_N * pp); }
  function risers(prov, n) {   // 그 도에서 관리 재산이 가장 늘어난 고을 순
    const out = []; for (const c of Object.values(G.cities)) { if (c.nation !== 'joseon' || (prov && c.prov !== prov) || !c.wl) continue; out.push([c, rise(c)]); }
    out.sort((a, b) => b[1] - a[1]); return out.slice(0, n || 3);
  }
  function riseText(cityId) {   // 「재산 살피기」 조사 결과 한 줄(18언어)
    const c = G.cities[cityId]; if (!c || !c.wl) return ''; const T = TX(); const pct = Math.round(rise(c) * 100); if (pct < 5) return '';
    return T.rise.replace('{c}', c.name).replace('{p}', pct);
  }
  /* ---------- 바깥 API ---------- */
  function city(c) {
    if (!c) return null; const y = (typeof G !== 'undefined' && G) ? G.y : 1590, w = ens(c, y); if (!w.tier || !w.tier[0] && !w.tier[1] && !w.tier[2] && !w.tier[3]) metrics(c, w, y);
    const pop = Math.max(0, c.pop || 0); const t = w.tier;
    return { bank: pop * t[0], poor: pop * t[1], mid: pop * t[2], rich: pop * t[3], gini: w.g, hungry: w.h, debt: w.db, top10: w.t10, tenancy: w.te, shares: w.sh.slice(), pop };
  }
  function shock(c, f) {   // 전쟁·재난·약탈: 칸 전체에서 비율만큼 깎음 (f = {land,grain,cash,house,cattle} 0~1)
    const w = ens(c, G.y), v = w.v, map = { land: 0, grain: 1, cash: 2, house: 3, cattle: 4 };
    for (let k = 0; k < KEYS.length; k++) for (let j = 0; j < NQ; j++) for (const key in f) v[idx(k, j, map[key])] *= (1 - Math.max(0, Math.min(1, f[key])));
  }
  function give(c, key, cash) {   // 뇌물·빼돌린 곡식 등이 들어갈 칸 (cash: 사료 냥 합계) — 그 칸 윗분위에 나눠 얹음
    const w = ens(c, G.y), k = KEYS.indexOf(key); if (k < 0) return; const per = cash / Math.max(1e-6, c.pop * w.sh[k] / NQ);
    for (let j = 0; j < NQ; j++) w.v[idx(k, j, 2)] += per * (j >= 3 ? 1.5 : .25);
  }
  /* 계층 만족도 보정 — policy1209.js 의 target(c) 가 계층별 목표 만족도에 더함(설계6b 와 한 줄 약속: `+ (window.Wealth1209 ? window.Wealth1209.satMod(c, r.k) : 0)`).
     굶는 몫·빚·소작 쏠림은 농민·노동자·빈민을, 극단 격차는 모두를 깎는다. 범위 −25~+3, 평소(굶는 몫 0)엔 0 근처 → 흉년·빚 폭증 때만 지지도·민란(소요 단계)에 닿는다. */
  function satMod(c, k) {
    const w = c && c.wl; if (!w || !w.v) return 0; let d = 0;
    if (k === 'farmer') d -= w.h * 60 + w.db * 25 + Math.max(0, w.te - .72) * 30;
    else if (k === 'worker' || k === 'unemp') d -= w.h * 45 + w.db * 10;
    else if (k === 'soldier') d -= w.h * 20;
    else if (k === 'merchant') d += Math.max(0, .06 - w.h) * 20;
    d -= Math.max(0, w.g - .8) * 20;
    return Math.max(-25, Math.min(3, d));
  }
  function nationTotals() {
    let pop = 0; const t = [0, 0, 0, 0], sh = new Array(KEYS.length).fill(0); let hung = 0;
    for (const c of Object.values(G.cities)) { if (c.nation !== 'joseon') continue; const r = city(c); if (!r) continue; pop += r.pop; t[0] += r.bank; t[1] += r.poor; t[2] += r.mid; t[3] += r.rich; hung += r.hungry * r.pop; r.shares.forEach((x, i) => { sh[i] += x * r.pop; }); }
    return { pop, tier: t, hungry: pop ? hung / pop : 0, shares: sh.map(x => pop ? x / pop : 0) };
  }
  function cityTick() {
    if (typeof G === 'undefined' || !G || !G.cities) return; const y = G.y, m = G.m;
    for (const c of Object.values(G.cities)) { if (c.nation !== 'joseon') continue; try { monthTick(c, y, m); } catch (e) { console.error('wealth1209', e); } }
    trackMet();
  }
  const monthlyOk = typeof monthly === 'function';
  if (monthlyOk) { const _mo = monthly; window.monthly = monthly = function () { const r = _mo.apply(this, arguments); try { cityTick(); } catch (e) { console.error('wealth1209', e); } return r; }; }

  /* ---------- 매관매직·상납: 관직 상납(gwanjik1209 record)이 그 고을 관리 칸 돈으로 흘러듦 + 암행어사 급증 계산에 잡힘 ---------- */
  function bribe(c, gameNyang) {
    if (!c || c.nation !== 'joseon' || !(gameNyang > 0)) return 0; const amt = gameNyang / GAME_NYANG; give(c, 'yb2', amt * .6); give(c, 'jg2', amt * .4);
    const w = ens(c, G.y); w.lt = Math.max(0, (w.lt || 0) + amt * .5); return amt;   // 사료 냥. 반은 「빼돌린 돈」 쪽에 더해 한 해 급증(rise)에 보임
  }
  /* ---------- 상속: 부모가 죽으면 자식(기록 한 사람)이 칸·분위를 이어받고 재산의 절반쯤 받음. 부모 기록은 비움. 설계12 후손 이어 하기가 부름 ---------- */
  function inherit(parent, heir, c) {
    if (!parent || !heir || !c || c.nation !== 'joseon') return null; const p = person(parent, c); if (!p) return null; const base = person(heir, c), st = track(heir, c); if (!st) return null;
    if (!base || base.net < p.net * .6) { st[0] = p.k; st[1] = Math.max(0, p.q - 1); }   // 자식이 이미 부모만큼 살면 그대로, 아니면 부모 칸·분위(한 칸 아래)를 이어받음
    st[3] = Math.round((st[3] + Math.max(0, p.net) * .5) * 100) / 100;
    const pid = parent.id != null ? parent.id : parent.seed; if (G.pw && G.pw[pid]) { delete G.pw[pid]; G.pwn = Math.max(0, (G.pwn || 1) - 1); }
    return person(heir, c);
  }
  /* ---------- 개인 층 저장: 기록 한 사람이 OFFLOAD 명을 넘으면 저장 칸 글에서 pw 를 빼고 IndexedDB 에 따로(휴대폰 5MB 한도·PC 120만 대비) ---------- */
  const OFFLOAD = 20000, IDBN = 'joseon-wealth1209';
  function idbOpen() { return new Promise((res, rej) => { const r = indexedDB.open(IDBN, 1); r.onupgradeneeded = () => r.result.createObjectStore('pw'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function idbPut(key, val) { const db = await idbOpen(); return new Promise((res, rej) => { const t = db.transaction('pw', 'readwrite'); t.objectStore('pw').put(val, key); t.oncomplete = () => { db.close(); res(true); }; t.onerror = () => rej(t.error); }); }
  async function idbGet(key) { const db = await idbOpen(); return new Promise((res, rej) => { const q = db.transaction('pw', 'readonly').objectStore('pw').get(key); q.onsuccess = () => { db.close(); res(q.result); }; q.onerror = () => rej(q.error); }); }
  function wrapSave() {
    try {
      if (typeof lsSet !== 'function' || typeof loadSlot !== 'function' || typeof indexedDB === 'undefined') return;
      const _set = lsSet, _load = loadSlot;
      window.lsSet = lsSet = function (k, v) {
        try {
          if (typeof SKEY === 'string' && typeof k === 'string' && k.startsWith(SKEY) && !k.endsWith('_bak') && typeof v === 'string' && G && (G.pwn || 0) > OFFLOAD && G.pw) {
            const d = JSON.parse(v); if (d && d.pw && Object.keys(d.pw).length > OFFLOAD) { const pw = d.pw, key = k + '|' + (d.savedAt || Date.now()); d.pw = {}; d.pwIdb = key; idbPut(key, pw).catch(e => console.error('wealth1209 idb put', e)); return _set(k, JSON.stringify(d)); }
          }
        } catch (e) { console.error('wealth1209 save', e); }
        return _set(k, v);
      };
      window.loadSlot = loadSlot = function (i) {
        const ok = _load(i);
        try { if (ok && G && G.pwIdb) { const key = G.pwIdb; delete G.pwIdb; idbGet(key).then(pw => { if (pw && G) { const m = pwMap(); let n = 0; for (const id in pw) { if (!m[id]) { m[id] = pw[id]; } } for (const _ in m) n++; G.pwn = n; } }).catch(e => console.error('wealth1209 idb get', e)); } } catch (e) { console.error('wealth1209 load', e); }
        return ok;
      };
    } catch (e) { console.error('wealth1209 wrapSave', e); }
  }

  wrapSave();
  window.Wealth1209 = { city, win, satMod, loot, risers, riseText, person, line, track, pay, trim, tracked: () => G.pwn || 0, CAP, bribe, inherit, OFFLOAD, shock, give, nation: nationTotals, KEYS, tick: cityTick, T_POOR, T_RICH, GAME_NYANG, _ens: ens };
})();
