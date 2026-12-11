/* common1211_test.js — 공통 시스템 코딩 1차 1단계 단위 시험(node, 브라우저 없음)
   공통시스템_설계서.md 2절 짝짓기 시험 · 3절 B1 AI 냥·대전 지갑 시험 · 5-5 치트 꼬리표 시험(저장·서버 표 부분)
   node _tools_labvs1211/common1211_test.js  → 마지막 줄 「PASS n/n」 */
'use strict';
const path = require('path');
const W = path.join(__dirname, '..');
let pass = 0, fail = 0; const out = [];
function ok(name, cond, info) { if (cond) pass++; else fail++; out.push((cond ? 'ok   ' : 'FAIL ') + name + (info != null ? '  · ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); }

/* ---------- 브라우저 흉내(최소) ---------- */
const mem = {};
global.window = global;
global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
global.location = { search: '', pathname: '/index.html' };
global.document = { readyState: 'complete', addEventListener() { }, getElementById() { return null; }, querySelector() { return null; } };
global.addEventListener = () => { };
window.LANG = 'ko';

const MQ = require(path.join(W, 'matchq1211.js'));
require(path.join(W, 'labvs1211_txt.js'));
const WW = require(path.join(W, 'warwallet1211.js'));
const CT = require(path.join(W, 'cheattag1211.js'));
require(path.join(W, 'labvs1211.js'));
const LV = window.LabVs1211;

/* ---------- 2절 짝짓기 ---------- */
const base = { platform: 'android', rating: 'teen', speed: 1, game: 'labvs1211:balance' };
const E = (elo, t0, o) => Object.assign({}, base, { elo, t0 }, o || {});
ok('폭 0초 ±100', MQ.span(0) === 100); ok('폭 14.9초 ±100', MQ.span(14.9) === 100); ok('폭 15초 ±200', MQ.span(15) === 200);
ok('폭 30초 ±300', MQ.span(30) === 300); ok('폭 45초 ±400', MQ.span(45) === 400); ok('폭 600초 ±400 상한', MQ.span(600) === 400);
/* 첫 잡히는 초(0.25초 간격으로 0~120초) */
function firstPair(a, b) { for (let t = 0; t <= 120; t += 0.25) if (MQ.canPair(a, b, t)) return t; return null; }
{
  const me = E(1000, 0);
  const res = [1000, 1150, 1350, 1500].map(v => firstPair(me, E(v, 0)));
  ok('가짜 대기열 1000 → 0초', res[0] === 0, res[0]); ok('1150 → 15초', res[1] === 15, res[1]); /* 설계서 2절 시험 줄은 「30초에 1350」이지만 30초 폭 ±300 < 차 350 → 규칙대로면 45초 ±400 에 잡힘(설계서 예시 계산 어긋남, 보고서에 적음) */
  ok('1350 → 45초 · 30초엔 차 350 > ±300', res[2] === 45, res[2]); ok('1300 이면 30초', firstPair(me, E(1300, 0)) === 30);
  ok('1500 → 끝까지 안 잡힘 ±400 상한', res[3] === null, res[3]);
  /* 대기열에서 pick: 0초엔 1000, 다음 차례들 */
  const q = [1000, 1150, 1350, 1500].map(v => E(v, 0));
  ok('pick 0초 = 1000', MQ.pick(me, q, 0).elo === 1000);
  q[0].gone = 1; ok('pick 14초 = 없음', MQ.pick(me, q, 14) === null); ok('pick 15초 = 1150', (MQ.pick(me, q, 15) || {}).elo === 1150);
  q[1].gone = 1; ok('pick 30초 = 없음 · 44초 없음', MQ.pick(me, q, 30) === null && MQ.pick(me, q, 44) === null); ok('pick 45초 = 1350', (MQ.pick(me, q, 45) || {}).elo === 1350);
  q[2].gone = 1; ok('pick 120초 = 없음 1500', MQ.pick(me, q, 120) === null);
  ok('6등급 안 씀: 1000·1099 등급 달라도 0초 잡힘', MQ.canPair(E(1000, 0), E(1099, 0), 0));
}
ok('다른 속도는 끝까지 안 잡힘', firstPair(E(1000, 0), E(1000, 0, { speed: 0.7 })) === null);
ok('다른 판 android·pc 안 잡힘', firstPair(E(1000, 0), E(1000, 0, { platform: 'pc' })) === null);
ok('다른 연령판 안 잡힘', firstPair(E(1000, 0), E(1000, 0, { rating: 'adult' })) === null);
ok('다른 모드 균형전·붕괴전 안 잡힘', firstPair(E(1000, 0), E(1000, 0, { game: 'labvs1211:collapse' })) === null);
{
  /* 서로의 폭: 45초 기다린 1000(±400) 과 막 들어온 1350(±100) */
  const a = E(1000, -45), b = E(1350, 0);
  ok('서로의 폭: 들어온 순간 안 잡힘', !MQ.canPair(a, b, 0));
  const t = firstPair(a, b);
  ok('서로의 폭: 1350 쪽 폭이 350 이상 될 때 = 45초 ±400', t === 45, t);
  const t2 = firstPair(E(1000, -45), E(1300, 0));
  ok('서로의 폭: 1300 은 30초 ±300 에 잡힘', t2 === 30, t2);
}
{
  const A = { elos: [900, 1000, 1100], t0: 0, platform: 'pc', rating: 'teen', speed: 1, game: 'seokjeon:3v3' };
  const B = { elos: [1120, 1000, 1240], t0: 0, platform: 'pc', rating: 'teen', speed: 1, game: 'seokjeon:3v3' };
  ok('팀 평균 1000 대 1120 → 15초', firstPair(A, B) === 15, [MQ.teamElo(A.elos), MQ.teamElo(B.elos), firstPair(A, B)]);
  const C = { elo: 1000, t0: 0, platform: 'pc', rating: 'teen', speed: 1, game: 'seokjeon:captain' }, D = Object.assign({}, C, { elo: 1300 });
  ok('석전 대장전 1000 대 1300 → 0초 안 잡힘 · 30초 잡힘', !MQ.canPair(C, D, 0) && firstPair(C, D) === 30, firstPair(C, D));
}

/* ---------- 3절 B1: AI 냥 · 하루 5판 · 순위 점수 0 ---------- */
{
  const R = LV.Rank, KST0 = Date.UTC(2026, 11, 11, 3, 0, 0);   // 12/11 12:00 KST
  window.LABVS_NOW1211 = KST0;
  const games = [[0, 1], [2, 0], [2, 1], [0, 0], [1, 0.5], [2, 1]];   // [단계, 결과 1이김 0짐 0.5무]
  const want = [30, 30, 100, 10, 20, 0];
  const got = [], elo0 = R.load().bal.elo, n0 = R.load().bal.n;
  for (const [lv, res] of games) got.push(R.apply('balance', null, res, { ai: true, lv }));
  ok('AI 1~5판 냥 30·30·100·10·20, 6판째 0', JSON.stringify(got.map(r => r.nyang)) === JSON.stringify(want), got.map(r => r.nyang));
  ok('6판째 연습', got[5].practice === true && got.slice(0, 5).every(r => !r.practice));
  ok('AI 판 순위 점수 0', got.every(r => r.delta === 0) && R.load().bal.elo === elo0 && R.load().bal.n === n0, [R.load().bal.elo, R.load().bal.n]);
  ok('대전 지갑 190냥', WW.balance() === 190, WW.balance());
  window.LABVS_NOW1211 = Date.UTC(2026, 11, 11, 14, 59, 30);   // 12/11 23:59:30 KST
  ok('자정 전 오늘 6판', R.aiToday(R.load()) === 6);
  window.LABVS_NOW1211 = Date.UTC(2026, 11, 11, 15, 0, 30);    // 12/12 00:00:30 KST
  ok('KST 자정 뒤 초기화 0판', R.aiToday(R.load()) === 0);
  const r7 = R.apply('balance', null, 1, { ai: true, lv: 1 });
  ok('자정 뒤 첫 판 냥 60', r7.nyang === 60 && !r7.practice && r7.aiN === 1, r7);
  ok('지갑 250냥', WW.balance() === 250, WW.balance());
  const h = R.apply('balance', 1000, 1, { ai: false });
  ok('사람 판은 순위 점수 변동', h.delta > 0 && h.after === elo0 + h.delta, h);
  ok('붕괴전 AI 판도 냥·점수 0', (() => { const c0 = R.load().col.elo; const r = R.apply('collapse', null, 0, { ai: true, lv: 2 }); return r.nyang === 30 && R.load().col.elo === c0; })());
  ok('글: 결과 문구 냥', LV.L('lv.r.ai', { y: 60, n: 1 }) === 'AI 대전 — 순위 점수 없음 · 냥 +60 · 오늘 1/5', LV.L('lv.r.ai', { y: 60, n: 1 }));
  delete window.LABVS_NOW1211;
}

/* ---------- 3절 대전 지갑: 꺼내기 한 저장만 ---------- */
{
  const smem = { v: null }, store = { get: () => smem.v, set: v => { smem.v = v; } };
  let cur = null; const w = WW.make(store, () => cur);
  const A = { p: { money: 500 } }, B = { p: { money: 700 } };
  w.add(30, 'x'); w.add(100, 'y');
  cur = A; const ga = w.take();
  ok('저장 A 꺼내기 130', ga === 130 && A.p.money === 630, [ga, A.p.money]);
  ok('지갑 0', w.balance() === 0);
  cur = B; const gb = w.take();
  ok('저장 B 에 안 보임', gb === 0 && B.p.money === 700, [gb, B.p.money]);
  const saveA = JSON.parse(JSON.stringify(A));
  ok('A 저장 파일에 꺼낸 냥 남음', saveA.p.money === 630 && saveA.warWalletIn1211 === 130);
  cur = null; ok('저장 없으면 못 꺼냄', w.take() === 0);
}

/* ---------- 5-5 치트 꼬리표(저장·서버 표) ---------- */
{
  const smem = { v: null }, srv = { get: () => smem.v, set: v => { smem.v = v; } };
  let cur = { p: { money: 0 }, settings: { cheat: false } };
  const c = CT.make(() => cur, srv);
  ok('처음 꼬리표 없음', !c.cheatTagged() && c.canEnterSaveMatch());
  c.markCheat('st-cheat'); cur.settings.cheat = true;
  ok('켜면 꼬리표', c.cheatTagged() && cur.cheatTag.by === 'st-cheat');
  cur.settings.cheat = false;
  ok('끄더라도 그대로', c.cheatTagged());
  cur = JSON.parse(JSON.stringify(cur));
  ok('저장·다시 불러오기 뒤 그대로', c.cheatTagged() && !c.canEnterSaveMatch());
  const sid = cur.saveId;
  delete cur.cheatTag;
  ok('저장 파일에서 꼬리표 지우고 cheat 0 → 서버 saveId 표로 거절', c.matchReq().cheat === 0 && !c.canEnterSaveMatch() && c.Srv.check({ saveId: sid, cheat: 0 }).why === 'cheat-table');
  cur = { p: { money: 0 }, settings: {} };
  ok('새 게임 저장 → 붕괴전 됨', !c.cheatTagged() && c.canEnterSaveMatch() && cur.saveId !== sid);
  cur = { p: {}, settings: { cheat: true } };
  ok('이 파일 전 치트 켠 저장 → old-save 꼬리표', c.cheatTagged() && cur.cheatTag.by === 'old-save');
  const txt = Object.values(CT.TXT).concat(Object.values(WW.TXT));
  ok('새 글 26칸 · ko·en 괄호 없음', txt.every(r => r.split('|').length === 26 && !/[()（）]/.test(r.split('|').slice(0, 2).join(''))));
}

/* ---------- labvs1211 글 26칸 ---------- */
{
  const T = window.LABVS_TXT1211, bad = Object.keys(T).filter(k => T[k].split('|').length !== 26);
  ok('labvs1211_txt 26칸', bad.length === 0, bad);
  ok('labvs1211_txt ko·en 괄호 없음', Object.keys(T).every(k => !/[()（）]/.test(T[k].split('|').slice(0, 2).join(''))));
  ok('「점수 절반」 문구 없음', !Object.values(T).some(r => /절반|half ranking/.test(r)));
}

/* ---------- 2단계 · 10절 A8 싱글 전용 ---------- */
{
  const VG = require(path.join(W, 'vsgames1211.js')), fs = require('fs');
  ok('대전 목록에 싱글 전용 넷 없음', VG.SINGLE_ONLY.every(s => !VG.isVsGame(s.id)) && !VG.ids().some(id => /haggle|gwageo|mugwa|hunt/.test(id)), VG.ids());
  ok('싱글 전용은 add 거절', ['market_haggle', 'gwageo', 'mugwa', 'hunt', 'mugwa_bow', 'mugwa_gun'].every(id => VG.add({ id }) === false));
  ok('대전 목록 11종 · 붕괴전만 저장 데이터 씀', VG.LIST.length === 11 && VG.LIST.filter(x => x.usesSave).map(x => x.id).join() === 'labvs1211:collapse');
  const noMulti = VG.SINGLE_ONLY.map(s => { const f = path.join(W, s.file); if (!fs.existsSync(f)) return s.file + ':없음'; const t = fs.readFileSync(f, 'utf8'); return /멀티|multiplayer|['"]multi['"]/i.test(t) ? s.file + ':멀티 글자 있음' : ''; }).filter(Boolean);
  ok('싱글 전용 4개 파일에 멀티 단추·글 없음', noMulti.length === 0, noMulti);
}

/* ---------- 3단계 · E2 AI 세 사람 · E4 정해진 문구(글·칸 수) ---------- */
{
  const NPC = require(path.join(W, 'ainpc1211.js')), TN = require(path.join(W, 'taunt1211_txt.js'));
  ok('E2 이름 세 사람', [0, 1, 2].map(NPC.name).join('/') === '주막 술꾼 춘삼/훈련원 교관 박첨지/암행어사 이몽룡');
  ok('E2 표시 「AI · 고수 · 암행어사 이몽룡」', NPC.tag(2) === 'AI · 고수 · 암행어사 이몽룡', NPC.tag(2));
  ok('E2 고수 대사 「한 수 배워 보시게!」', NPC.start(2) === '한 수 배워 보시게!');
  ok('E4 문구 8개 · 대전 중', TN.LIST.length === 8 && TN.LIST.every(x => x.where === 'match') && TN.valid(1) && !TN.valid(9));
  const rows = Object.values(NPC.TXT).concat(Object.values(TN.TXT));
  ok('E2·E4 글 26칸', rows.every(r => r.split('|').length === 26));
  ok('E2·E4 ko·en 괄호·이모지 없음', rows.every(r => !/[()（）]|[\u{1F300}-\u{1FAFF}]/u.test(r.split('|').slice(0, 2).join(''))));
  ok('E4 욕설 낱말 없음', !Object.values(TN.TXT).some(r => /씨발|개새|병신|fuck|shit|bitch/i.test(r)));
  const fs = require('fs'), fsrc = fs.readFileSync(path.join(W, 'fist1211.js'), 'utf8');
  ok('E6 히트스톱 6걸음(60fps 0.1초) · 궤적 3색', /const HITSTOP_F = 6;/.test(fsrc) && /hit: '#ff4a3a', grab: '#ffd23a', parry: '#4aa8ff'/.test(fsrc));
  ok('E6 궤적은 계산 난수를 안 씀', !/function fxTrail[^\n]*(rnd|R01)\(/.test(fsrc));
}

/* ---------- 4단계 · D2 금지어 필터(우회 목록 통과율) · 신고 누적 · D1 무효+경고 · 재계산 정지 ---------- */
const STEP4 = {};
{
  const CFm = require(path.join(W, 'chatfilter1211.js'));
  /* 막아야 하는 말(우회 변형) */
  const BAD = ['씨발', '시발', '씨 발', '씨.발', '씨1발', '시~발', 'ㅅㅂ', 'ㅅ ㅂ', 'ㅆㅂ', 'ㅂㅅ', 'ㅄ', 'ㅈㄹ', 'ㄱㅅㄲ', 'tlqkf', 'qudtls', '병신', '병 신', '븅신', '개새끼', '개 새 끼', '개.새.끼', '개색기', '지랄', '존나', '졸라',
    '좆', '씹', '썅', '니애미', '느금마', '섹스', '섹 스', '야동', 'sex', 's e x', '5ex', 'fuck', 'f u c k', 'fuuuuck', 'f*ck'.replace('*', 'u'), 'shit', 'sh1t', 'b1tch', 'asshole', 'stfu', 'ㅗㅗ', '씨바', '씨팔', '시팔놈', '개새기야'];
  /* 막으면 안 되는 말(오탐) */
  const GOOD = ['안녕하세요', '한 판 하시겠소?', '좋은 싸움이었소', '조직을 꾸렸다', '옷보다 갑옷', '병신년 겨울', '시발점에서 출발', '보지 못했다', '그건 보지 마', 'essex 출신', '시간이 없소', '활을 쏘자', '씨름 한 판', '십자 진형',
    '수고하셨습니다', 'good game', 'grape', 'therapist', '지라프', '존경합니다', '조심하시오', '개나리', '새끼줄', '세 번째 판', '병사 신발', '발목', '아버지', 'class assessment', 'pass 1v1', 'nice shot'];
  /* 알려진 오탐(글자 그대로 같아 기기 표로는 못 가림 — 서버 사람 확인 몫) */
  STEP4.knownFalse = ['밤새 자지 않고', '감자지짐'].map(t => t + ' → ' + (CFm.check(t).ok ? '통과' : '막힘'));
  const badHit = BAD.filter(t => !CFm.check(t).ok), badMiss = BAD.filter(t => CFm.check(t).ok);
  const goodFalse = GOOD.filter(t => !CFm.check(t).ok);
  STEP4.bypass = { total: BAD.length, caught: badHit.length, rate: Math.round(badHit.length / BAD.length * 1000) / 10, missed: badMiss };
  STEP4.falsePos = { total: GOOD.length, blocked: goodFalse.length, list: goodFalse.map(t => t + ' → ' + CFm.check(t).hits.map(h => h.w + '/' + h.via).join(',')) };
  ok('D2 우회 목록 통과율 95% 이상', STEP4.bypass.rate >= 95, STEP4.bypass);
  ok('D2 오탐 0', goodFalse.length === 0, STEP4.falsePos.list);
  ok('D2 청소년판 연락처·링크 막음', !CFm.check('카톡 아이디 줘', { teen: true }).ok && !CFm.check('010-1234-5678', { teen: true }).ok && CFm.check('010-1234-5678', { teen: false }).ok);
  /* 신고 누적 */
  let t = Date.UTC(2026, 11, 11, 12); const smem = { v: null }, st = { get: () => smem.v, set: v => { smem.v = v; } };
  const M = CFm.makeMod(st, () => t);
  M.report('X', 'A'); M.report('X', 'A'); const r3 = M.report('X', 'A');
  ok('같은 계정 3번 신고 → 안 막힘', !r3.muted && r3.n === 1, r3);
  M.report('X', 'B'); const r5 = M.report('X', 'C');
  ok('서로 다른 3명 → 24시간 채팅 금지', r5.muted && r5.n === 3 && r5.until === t + 24 * 3600e3, r5);
  t += 24 * 3600e3 - 1000; ok('24시간 안 여전히 금지', M.muted('X'));
  t += 2000; ok('24시간 뒤 풀림', !M.muted('X'));
  t = Date.UTC(2026, 11, 20); const M2 = CFm.makeMod({ get: () => null, set() { } }, () => t);
  ok('24시간 넘게 흩어진 신고는 안 쌓임', (() => { const sm = { v: null }, s2 = { get: () => sm.v, set: v => { sm.v = v; } }; let tt = 0; const m = CFm.makeMod(s2, () => tt); m.report('Y', 'A'); tt += 13 * 3600e3; m.report('Y', 'B'); tt += 13 * 3600e3; return !m.report('Y', 'C').muted; })());
  ok('자기 신고는 안 셈', M2.report('Z', 'Z').n === 0);
}
{
  const F = require(path.join(W, 'fair1211.js')), SIM = require(path.join(W, 'labvs1211_sim.js'));
  const cfg = { seed: 4242, mode: 'balance', sides: [{ comp: [30, 30, 30, 30, 30], form: 0 }, { comp: SIM.aiComp(1, SIM.mulberry32(4242 ^ 0x5bd1e995)), form: 0, ai: 1 }] };
  const base = { cfg, sideN: SIM.SIDE_N, cavMax: Math.floor(SIM.SIDE_N * SIM.CAV_MAX), steps: 900, hz: SIM.HZ, wallMs: 30000, speed: 1, manual: false };
  ok('D1 정상 판 → 통과', F.deviceCheck(base).ok, F.deviceCheck(base));
  const badVal = F.deviceCheck(Object.assign({}, base, { cfg: { mode: 'balance', sides: [{ comp: [60, 30, 30, 30, 30] }] } }));
  ok('D1 값 검사 실패 흉내 → 걸림', !badVal.ok && badVal.why.indexOf('value:sum') >= 0, badVal);
  ok('D1 기병 상한 넘김 → 걸림', !F.deviceCheck(Object.assign({}, base, { cfg: { mode: 'balance', sides: [{ comp: [20, 20, 30, 30, 50] }] } })).ok);
  ok('D1 붕괴전 배율 범위 밖 → 걸림', !F.deviceCheck(Object.assign({}, base, { cfg: { mode: 'collapse', sides: [{ comp: [30, 30, 30, 30, 30], pow: 9 }] } })).ok);
  ok('D1 속도핵: 30초에 90초어치 → 걸림', !F.deviceCheck(Object.assign({}, base, { steps: SIM.HZ * 90 })).ok);
  ok('D1 탭 뒤로 가 늦어짐은 통과', F.deviceCheck(Object.assign({}, base, { steps: SIM.HZ * 10, wallMs: 60000 })).ok);
  ok('D1 0.7배속 정상', F.deviceCheck(Object.assign({}, base, { steps: Math.round(SIM.HZ * 21), wallMs: 30000, speed: 0.7 })).ok);
  ok('D1 무결성 fail → 걸림', !F.deviceCheck(Object.assign({}, base, { integrity: 'fail' })).ok);
  /* 경고 누적 */
  let tt = Date.UTC(2026, 11, 1); const sm = { v: null }, lg = F.makeLog({ get: () => sm.v, set: v => { sm.v = v; } }, () => tt);
  const w1 = lg.warn(['value:sum']); tt += 5 * 86400e3; const w2 = lg.warn(['time:fast']);
  ok('경고 2번 → 검토 아님 · 정지 아님', w2.n === 2 && !w2.review && !w2.banned);
  tt += 5 * 86400e3; const w3 = lg.warn(['integrity']);
  ok('30일 안 3번 → 검토 우선만 · 정지 없음', w3.n === 3 && w3.review && !lg.banned(), w3);
  tt += 31 * 86400e3; ok('30일 지나면 30일 경고 수 줄어듦', lg.count30() === 0);
  /* 서버 재계산 */
  const replayFn = (c, ins) => { const r = SIM.replay(c, ins); return { result: r.result, hash: SIM.stateHash(r.S) }; };
  const real = replayFn(cfg, []);
  const goodRp = { cfg, inputs: [], res: real.result, hash: real.hash };
  ok('재계산 같음 → 정지 없음', F.serverVerify(goodRp, replayFn, lg).ok && !lg.banned());
  const badRp = Object.assign({}, goodRp, { res: Object.assign({}, real.result, { win: real.result.win === 0 ? 1 : 0 }) });
  const v = F.serverVerify(badRp, replayFn, lg);
  ok('재계산 어긋남 흉내 → 멀티 정지', !v.ok && v.banned && lg.banned());
  lg.unban(); ok('이의 받아들임 → 해제', !lg.banned());
  const rows = Object.values(F.TXT); ok('D1 글 26칸 · ko·en 괄호 없음', rows.every(r => r.split('|').length === 26 && !/[()]/.test(r.split('|').slice(0, 2).join(''))));
}
try { require('fs').writeFileSync(path.join(__dirname, 'common1211_step4.json'), JSON.stringify(STEP4, null, 1)); } catch (e) { }

/* ---------- 5단계 · 승경도 싱글(승경도_설계서.md): 엔진 규칙 · 판 길이 · 돈 계산 · 26칸 ---------- */
const STEP5 = {};
{
  const E = require(path.join(W, 'seunggyeong1211.js'));
  ok('승경도 관직 34칸', E.IDS.length === 34);
  /* 이동표가 모두 판 안 칸을 가리킴 · 단은 오르거나 같음(양사 칸 3은 그대로) */
  const badMv = []; for (const id of E.IDS) for (const r of [3, 4, 5]) { const to = E.C[id][2][r]; if (to && (!E.C[to] || E.dan(to) < E.dan(id))) badMv.push(id + r); }
  ok('이동표: 모든 갈 칸이 판 안 · 내려가지 않음', badMv.length === 0, badMv);
  ok('양사 칸은 3이 그대로', E.IDS.filter(id => E.C[id][1] === 'ys').every(id => !E.C[id][2][3]));
  ok('윤목 1~5 고르게(10만 번, 각 19~21%)', (() => { const c = [0, 0, 0, 0, 0, 0]; for (let n = 0; n < 1e5; n++) c[E.roll(1211, n)]++; return c[0] === 0 && c.slice(1).every(v => v > 19000 && v < 21000); })());
  /* 같은 시드 = 같은 판 */
  const a = E.simulate(777, { humans: 1 }), b = E.simulate(777, { humans: 1 });
  ok('같은 시드 = 같은 판(굴림·탄핵·결과)', JSON.stringify(a.S.log) === JSON.stringify(b.S.log) && a.t === b.t);
  /* 모든 칸 밟힘(자동 1000판, 시간 제한 없이) */
  const seen = new Set(); for (let k = 0; k < 1000; k++) { const S = E.create(99 + k, [0, 1, 2, 3].map(i => ({ name: 'p' + i, ai: true, lv: 1 }))); let t = 0; for (let g = 0; g < 400 && !S.over && !E.allOut(S); g++) for (let i = 0; i < 4; i++) { if (!E.alive(S.P[i])) continue; const e = E.turn(S, i, 999); if (e.k === 'tanhaek' && e.need) E.tanhaek(S, i, E.aiPick(S, i, 1, e.need, 999)); if (S.P[i].c && E.C[S.P[i].c]) seen.add(S.P[i].c); if (S.over) break; } }
  ok('자동 1000판에 관직 34칸 모두 밟힘', seen.size === 34, 34 - seen.size);
  /* 판 길이 2만 판(계산기와 같은 가정 사람 3.0초·AI 2.0초) */
  const lens = (h, N) => { const T = [], how = {}; let early = 0; for (let k = 0; k < N; k++) { const r = E.simulate(1211000 + k, { humans: h }); T.push(r.t); how[r.how] = (how[r.how] || 0) + 1; if (r.how === 'chisa' && r.t < 120) early++; } T.sort((x, y) => x - y); const q = x => T[Math.floor(T.length * x)]; return { mean: Math.round(T.reduce((x, y) => x + y) / T.length), med: q(0.5), p5: q(0.05), p95: q(0.95), min: T[0], max: T[T.length - 1], how, early }; };
  STEP5.len1 = lens(1, 20000); STEP5.len4 = lens(4, 20000);
  ok('싱글 중앙 2분 47초 둘레(160~175초) · 계산기와 같음', STEP5.len1.med >= 160 && STEP5.len1.med <= 175, STEP5.len1);
  ok('사람 4명 중앙 3분 42초 둘레(215~230초)', STEP5.len4.med >= 215 && STEP5.len4.med <= 230, STEP5.len4);
  ok('치사로 끝난 판은 모두 2분 이상', STEP5.len1.early === 0 && STEP5.len4.early === 0);
  ok('모든 판 4분 53초 이하', STEP5.len1.max <= 293 && STEP5.len4.max <= 293);
  /* 규칙 낱낱 */
  const one = (seat, set) => { const S = E.create(1, [0, 1, 2, 3].map(i => ({ name: 'p' + i, ai: i > 0, lv: 1 }))); S.P.forEach(p => { p.origin = 'mungwa'; p.c = 'chambong'; }); Object.assign(S.P[seat], set); return S; };
  const withRoll = (S, r) => { for (let n = 0; n < 1e5; n++) if (E.roll(S.seed, n) === r) { S.n = n; return S; } };
  { const S = withRoll(one(0, { c: 'yeonguijeong' }), 4); const e = E.turn(S, 0, 100); ok('2분 전 치사 막기 → 아직 윤허가 없습니다', e.k === 'chisa_wait' && !S.over); }
  { const S = withRoll(one(0, { c: 'yeonguijeong' }), 4); const e = E.turn(S, 0, 121); ok('2분 뒤 영의정 4 → 치사 봉조하', e.k === 'chisa' && S.over && S.over.winner === 0); }
  { const S = withRoll(one(0, { c: 'dowonsu' }), 4); const e = E.turn(S, 0, 200); ok('도원수 4 → 좌찬성(5만 치사)', e.k === 'up' && S.P[0].c === 'jwachanseong'); }
  { const S = withRoll(one(0, { c: 'chambong', p1: true }), 1); const e = E.turn(S, 0, 50); ok('1이 두 번 이어지면 파직', e.k === 'pajik' && S.P[0].st === 'pajik' && S.P[0].back === 'chambong'); }
  { const S = withRoll(one(0, { st: 'yubae', back: 'gunsu' }), 1); const e = E.turn(S, 0, 50); ok('유배에서 1 → 사약 탈락', e.k === 'sayak' && S.P[0].st === 'out'); }
  { const S = withRoll(one(0, { st: 'pajik', back: 'gunsu' }), 5); E.turn(S, 0, 50); ok('파직에서 5 → 원래 칸 복직', S.P[0].st === 'n' && S.P[0].c === 'gunsu'); }
  { const S = withRoll(one(0, { c: 'jangnyeong' }), 2); S.P[2].c = 'panseo'; const e = E.turn(S, 0, 50); E.tanhaek(S, 0, E.aiPick(S, 0, 1, e.need, 50)); ok('양사 칸 2 → 탄핵, 중수는 단 가장 높은 상대', e.k === 'tanhaek' && S.P[2].skip === 1); const e2 = E.turn(S, 2, 52); ok('탄핵 받은 사람 한 차례 쉼', e2.k === 'skip' && S.P[2].skip === 0); }
  { const S = withRoll(one(0, { c: 'seungji' }), 2); S.P[3].c = 'panseo'; E.turn(S, 0, 50); ok('승지 2 → 은대법: 당하관 2명이 공 1씩', S.P[0].gong === 2 && S.P[1].gong === -1 && S.P[3].gong === 0); }
  { const S = withRoll(one(0, { c: 'uuijeong' }), 2); E.turn(S, 0, 50); ok('우의정 2 → 성은 영의정', S.P[0].c === 'yeonguijeong'); }
  { const S = one(0, {}); S.P[0].c = 'panseo'; S.P[1].c = 'panseo'; S.P[1].gong = 2; S.P[2].st = 'pajik'; S.P[2].back = 'panseo'; S.P[3].st = 'out'; S.P[3].outAt = 1; const R = E.rank(S); ok('순위: 같은 단은 공 많은 순 · 파직은 한 단 아래 · 사약 맨 아래', R.map(x => x.i).join() === '1,0,2,3', R.map(x => x.i).join()); }
  { const S = one(0, {}); S.P[1].c = 'panseo'; S.P[2].c = 'yeonguijeong'; S.P[2].p1 = true; S.P[3].c = 'jwauijeong'; ok('고수 2분 전: 경고 받은 영의정을 피하고 좌의정', E.aiPick(S, 0, 2, [1, 2, 3], 60) === 3); ok('고수 2분 뒤: 영의정', E.aiPick(S, 0, 2, [1, 2, 3], 130) === 2); }
  /* 시간 표시(12/11 master: 「2분 60초」) — 경계값 */
  { const f = t => E.mmss(t); const g = t => E.mmss(t, 'ceil');
    ok('시간 59.5초 → 1분 0초', f(59.5).m === 1 && f(59.5).s === 0 && f(59.5).text === '1:00');
    ok('시간 119.6초 → 2분 0초', f(119.6).m === 2 && f(119.6).s === 0);
    ok('시간 179.6초 → 3분 0초 · 2분 60초 없음', f(179.6).m === 3 && f(179.6).s === 0);
    ok('시간 59.4초 → 0분 59초 · 180.4초 → 3분 0초', f(59.4).m === 0 && f(59.4).s === 59 && f(180.4).text === '3:00');
    ok('남은 시간 올림: 0.2초 → 0:01 · 60초 → 1:00 · 0 → 0:00 · 음수 → 0:00', g(0.2).text === '0:01' && g(60).text === '1:00' && g(0).text === '0:00' && g(-3).text === '0:00');
    let bad = 0; for (let t = 0; t < 400; t += 0.05) { const a = f(t), b2 = g(t); if (a.s > 59 || b2.s > 59 || a.s < 0) bad++; } ok('0~400초 0.05초 간격 모두 초 0~59', bad === 0, bad); }
  /* 돈 계산(6절) */
  ok('돈: 1등 판돈 40·120·200 · 2등 0 · 무승부 참가비 돌려줌', E.payout(10, { place: 1 }) === 40 && E.payout(30, { place: 1 }) === 120 && E.payout(50, { place: 1 }) === 200 && E.payout(50, { place: 2 }) === 0 && E.payout(30, { draw: true, place: 1 }) === 30 && E.payout(10, null) === 0);
  /* 글 26칸 */
  require(path.join(W, 'mgyuram1208.js'));
  const TX = window.Seunggyeong1211 && window.Seunggyeong1211.TX;
  const rows = TX ? Object.entries(TX) : [];
  STEP5.keys = rows.length; STEP5.cells = rows.length * 26;
  ok('승경도 글 26칸 · 빈칸 0', rows.length >= 76 && rows.every(([, v]) => v.split('|').length === 26 && v.split('|').every(x => x.trim())), rows.filter(([, v]) => v.split('|').length !== 26).map(([k]) => k));
  ok('승경도 새 글 ko·en 괄호·이모지 없음', rows.filter(([k]) => /^sg_/.test(k)).every(([, v]) => { const t = v.split('|').slice(0, 2).join(''); return !/[()（）]/.test(t) && !/\p{Extended_Pictographic}/u.test(t); }));
  ok('관직 칸 이름 34 + 출신·특수 9 = 43키', rows.filter(([k]) => /^sg_c_/.test(k)).length === 43);
}
try { require('fs').writeFileSync(path.join(__dirname, 'common1211_step5.json'), JSON.stringify(STEP5, null, 1)); } catch (e) { }

/* ---------- 6단계: 대국 5종 멀티 틀(boardmp1211.js) — 수 기록 재생 = 같은 판, 불법 수 거부, 시간 초과 패, 시드 AI 같은 수 ---------- */
const STEP6 = { games: {}, timing: {} };
let step6async = Promise.resolve();
{
  require(path.join(W, 'board1207.js'));
  const BM = require(path.join(W, 'boardmp1211.js')), BD = window.Board1207;
  const fake = () => { let t = 0; const f = () => t; f.add = ms => { t += ms; }; return f; };
  const CAP = { omok: 225, othello: 80, chess: 160, janggi: 160, baduk: 24 };
  const LVL = { omok: [2, 1], othello: [2, 1], chess: [2, 1], janggi: [1, 1], baduk: [1, 1] };
  /* AI 대 AI(시드 둘) 한 판을 가짜 서버 방에서: 수마다 가짜 시간 1~4초 */
  const playRoom = (key, seeds, lv) => {
    const now = fake(), room = BM.createRoom(key, { now }); room.start();
    const rng = BD.mulberry32(seeds[0] ^ 0x51ED), times = [];
    while (!room.rec.result && room.rec.moves.length < CAP[key]) {
      const st = room.state(), side = st.turn, n = room.rec.moves.length;
      const t0 = Date.now(), m = BD.aiMoveSeeded(key, st, lv[side], seeds[side], n); times.push(Date.now() - t0);
      now.add(1000 + Math.floor(rng() * 3000));
      if (m === null || m === undefined) { room.resign(side); break; }
      const r = room.submit(side, m); if (!r.ok) return { room, err: r.err, times };
    }
    if (!room.rec.result) room.resign(room.state().turn);   // 수 상한(시험 시간) — 차례인 쪽이 돌을 던짐
    return { room, times };
  };
  for (const key of ['chess', 'janggi', 'omok', 'othello', 'baduk']) {
    const { room, err, times } = playRoom(key, [1211, 2026], LVL[key]);
    const rec = JSON.parse(JSON.stringify(room.rec)), rp = BM.replay(rec);
    const sameEnd = rp.ok && rp.key === BM.stKey(room.state()) && JSON.stringify(rp.result) === JSON.stringify(room.rec.result);
    ok(`6단계 ${key}: AI 대 AI 한 판 서버 수 검사 통과`, !err, err);
    ok(`6단계 ${key}: 수 기록 재생 = 같은 판(수 ${rec.moves.length} · ${rec.result && rec.result.reason})`, sameEnd, rp.ok ? null : rp);
    STEP6.games[key] = { moves: rec.moves.length, result: rec.result, recBytes: JSON.stringify(rec).length, sameEnd };
    STEP6.timing[key] = { maxMs: Math.max(...times), meanMs: Math.round(times.reduce((a, b) => a + b, 0) / times.length) };
    const again = playRoom(key, [1211, 2026], LVL[key]);
    ok(`6단계 ${key}: 같은 시드 두 번 = 같은 수`, JSON.stringify(again.room.rec.moves.map(x => x.m)) === JSON.stringify(room.rec.moves.map(x => x.m)));
  }
  /* 고수(등급 3) 시드 고정 두 번 → 같은 수(체스·장기 앞 10수) */
  for (const key of ['chess', 'janggi', 'othello']) {
    const run = () => { let st = BD.ENGINES[key].init(); const ms = [], t = []; for (let n = 0; n < 10 && BD.ENGINES[key].result(st) === null; n++) { const t0 = Date.now(); const m = BD.aiMoveSeeded(key, st, 3, 777 + st.turn, n); t.push(Date.now() - t0); ms.push(m); st = BD.ENGINES[key].play(st, m); } return { ms, t }; };
    const a = run(), b = run();
    ok(`6단계 ${key}: AI 고수 시드 고정 두 번 → 같은 수`, JSON.stringify(a.ms) === JSON.stringify(b.ms));
    STEP6.timing[key + '_hard'] = { maxMs: Math.max(...a.t, ...b.t) };
  }
  { const st = BD.ENGINES.baduk.init(); const t0 = Date.now(); const a = BD.aiMoveSeeded('baduk', st, 3, 5, 0), b = BD.aiMoveSeeded('baduk', st, 3, 5, 0); STEP6.timing.baduk_hard = { maxMs: Math.round((Date.now() - t0) / 2) }; ok('6단계 baduk: AI 고수 시드 고정 두 번 → 같은 수', a === b); }
  ok('6단계 시드 AI 한 수 생각 시간 상한 1.5초 안(node)', Object.values(STEP6.timing).every(x => x.maxMs <= 1500), STEP6.timing);
  /* 불법 수 · 차례 · 끝난 뒤 → 서버 거부(판·기록 그대로) */
  {
    const now = fake(), room = BM.createRoom('chess', { now }); room.start();
    const before = BM.stKey(room.state());
    const r1 = room.submit(0, { f: 52, t: 20, pr: '' });   // e2 폰이 e6으로(세 칸) — 불법
    const r2 = room.submit(1, { f: 12, t: 28, pr: '' });   // 흑이 먼저 — 차례 아님
    ok('6단계 불법 수 서버 거부', !r1.ok && r1.err === 'illegal' && room.flags.length === 1, r1);
    ok('6단계 차례 아닌 수 서버 거부', !r2.ok && r2.err === 'turn', r2);
    ok('6단계 거부 뒤 판·기록·시계 그대로', BM.stKey(room.state()) === before && room.rec.moves.length === 0 && room.clock.turn() === 0);
    const good = BD.ENGINES.chess.moves(room.state())[0]; now.add(2000);
    ok('6단계 맞는 수는 받음', room.submit(0, good).ok && room.rec.moves.length === 1 && room.rec.moves[0].ms === 2000);
    room.resign(1);
    ok('6단계 끝난 판에 수 → 거부', room.submit(0, BD.ENGINES.chess.moves(room.state())[0]).err === 'over' && room.rec.result.reason === 'resign' && room.rec.result.winner === 0);
    /* 고친 기록(불법 수 끼움) → 재생이 그 자리에서 거부 */
    const { room: r3 } = playRoom('chess', [5, 6], [1, 1]);
    const bad = JSON.parse(JSON.stringify(r3.rec)); bad.moves[4].m = { f: 0, t: 63, pr: '' };
    const rb = BM.replay(bad);
    ok('6단계 고친 수 기록 → 재생 거부(불법 수 자리)', !rb.ok && rb.err === 'illegal' && rb.at === 4, rb);
    const sw = JSON.parse(JSON.stringify(r3.rec)); sw.moves[3].side = 1 - sw.moves[3].side;
    ok('6단계 차례 바꾼 기록 → 재생 거부', !BM.replay(sw).ok);
  }
  /* 시간 초과 패 · 더함 시간 */
  {
    const now = fake(), room = BM.createRoom('omok', { now }); room.start();
    now.add(1000); room.submit(0, 112); now.add(2000); room.submit(1, 113);
    ok('6단계 오목 시계: 3분 - 1초', room.clock.remaining(0) === 179000 && room.clock.remaining(1) === 178000);
    now.add(179000 - 1); ok('6단계 남은 1ms 전엔 안 짐', room.tick() === null && !room.rec.result);
    now.add(2); room.tick();
    ok('6단계 시간 다 쓰면 짐(흑 시간패 → 백 승)', room.rec.result && room.rec.result.reason === 'time' && room.rec.result.winner === 1, room.rec.result);
    ok('6단계 시간패 뒤 수 → 거부', room.submit(0, 114).ok === false);
    const rp = BM.replay(JSON.parse(JSON.stringify(room.rec)));
    ok('6단계 시간패 기록 재생 = 같은 결과', rp.ok && rp.result.reason === 'time' && rp.result.winner === 1, rp);
    const fakeT = JSON.parse(JSON.stringify(room.rec)); fakeT.flagMs = 5000;
    ok('6단계 시간 안 됐는데 시간패라 우긴 기록 → 거부', BM.replay(fakeT).err === 'time-claim');
    const now2 = fake(), r2 = BM.createRoom('chess', { now: now2 }); r2.start(); now2.add(3000); r2.submit(0, BD.ENGINES.chess.moves(r2.state())[0]);
    ok('6단계 체스 한 수마다 5초 더함(10분 - 3초 + 5초)', r2.clock.remaining(0) === 602000);
    const c = BM.makeClock('chess', now2); c.start(0); ok('6단계 같은 쪽 두 번 눌러도 한 번만', c.press(0) === true && c.press(0) === false && c.turn() === 1);
    ok('6단계 시간표: 오목 3분 · 오델로 5분 · 장기·체스 10분+5초 · 바둑 10분', BM.TC.omok.base === 180 && BM.TC.othello.base === 300 && BM.TC.janggi.base === 600 && BM.TC.janggi.inc === 5 && BM.TC.chess.inc === 5 && BM.TC.baduk.base === 600 && BM.TC.baduk.inc === 0);
  }
  /* 글 */
  {
    const rows = Object.entries(BM.TX);
    ok('6단계 글 26칸 · 괄호·이모지 없음', rows.every(([, v]) => v.split('|').length === 26 && !/[()（）]/.test(v.split('|').slice(0, 2).join('')) && !/\p{Extended_Pictographic}/u.test(v)));
    STEP6.keys = rows.length;
    ok('6단계 기권 글 종목별: 바둑·오목 돌을 던져, 체스·장기·오델로 기권', BM.resultKey({ winner: 1, reason: 'resign' }, 0, 'chess') === 'bm_r_resign_lose' && BM.resultKey({ winner: 1, reason: 'resign' }, 0, 'janggi') === 'bm_r_resign_lose' && BM.resultKey({ winner: 1, reason: 'resign' }, 0, 'baduk') === 'bm_r_resign_lose_stone' && BM.resultKey({ winner: 0, reason: 'resign' }, 0, 'omok') === 'bm_r_resign_win_stone' && BM.resultKey({ winner: 1, reason: 'resign' }, 0, 'othello') === 'bm_r_resign_lose' && !/돌/.test(BM.TX.bm_r_resign_lose.split('|')[0]) && /돌을 던져/.test(BM.TX.bm_r_resign_lose_stone.split('|')[0]));
    ok('6단계 결과 글 고르기', BM.resultKey({ winner: 1, reason: 'time' }, 0) === 'bm_r_time_lose' && BM.resultKey({ winner: 0, reason: 'time' }, 0) === 'bm_r_time_win' && BM.resultKey({ winner: 'draw', reason: 'draw' }, 0) === 'bm_r_draw');
  }
  /* 비동기: 시드 AI 손님(seatAI) + 내 쪽 mp 묶음(mpForRoom) — playGame 과 같은 순서로 */
  step6async = (async () => {
    const room = BM.createRoom('othello', {}); BM.seatAI(room, 1, 2, 99, 0); room.start();
    const mp = BM.mpForRoom(room), g = BD.ENGINES.othello; let st = g.init(), n = 0;
    while (g.result(st) === null && n < 200) {
      if (st.turn === 0) { const m = BD.aiMoveSeeded('othello', st, 1, 3, n); const r = mp.mine(m); if (!r.ok) throw new Error(r.err); st = g.play(st, m); }
      else { const m = await mp.opp(); if (m === null) break; st = g.play(st, m); }
      n++;
    }
    await new Promise(r => setTimeout(r, 10));
    const rp = BM.replay(JSON.parse(JSON.stringify(room.rec)));
    ok('6단계 시드 AI 손님과 오델로 한 판(비동기) → 같은 판, 결과 같음', rp.ok && rp.key === BM.stKey(st) && room.rec.result && JSON.stringify(rp.result) === JSON.stringify(room.rec.result), { n, res: room.rec.result });
    STEP6.async = { moves: room.rec.moves.length, result: room.rec.result };
    /* 두 창 흉내(BroadcastChannel) */
    if (typeof BroadcastChannel === 'function') {
      const room2 = BM.createRoom('omok', {}); const host = BM.hostChannel(room2, 'bm-test'); room2.start();
      const a = BM.joinChannel('bm-test', 0), b = BM.joinChannel('bm-test', 1);
      const ra = await a.submit(112), rbad = await b.submit(112), rb = await b.submit(113), rturn = await b.submit(114);
      ok('6단계 두 창(BroadcastChannel) 가짜 서버: 받음·자리 겹침 거부·차례 거부', ra.ok && !rbad.ok && rbad.err === 'illegal' && rb.ok && !rturn.ok && rturn.err === 'turn', { ra, rbad, rb, rturn });
      a.close(); b.close(); host.close();
    }
  })();
}
step6async.catch(e => ok('6단계 비동기', false, String(e && e.stack || e))).then(() => {
  try { require('fs').writeFileSync(path.join(__dirname, 'common1211_step6.json'), JSON.stringify(STEP6, null, 1)); } catch (e) { }
  console.log(out.join('\n'));
  console.log((fail ? 'FAIL' : 'PASS') + ' ' + pass + '/' + (pass + fail));
});
process.exitCode = fail ? 1 : 0;
