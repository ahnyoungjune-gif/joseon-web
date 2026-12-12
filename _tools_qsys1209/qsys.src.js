/* ==== quest_sys1209.js (12/09 설계15b, 사용자 지시) — 퀘스트 체계: 첫걸음·직업 줄기·고을 일·인연·큰 줄기
   틀 x 값으로 만든다(손으로 수천 개를 쓰지 않음). 시대 퀘스트(quest1209.js, qs1209)는 그대로 두고 그 위에 띠 하나를 더 얹는다.
   · 발생: 누적 목표 곡선 T(t) — 앞 24달에 100개(첫인상), 그 뒤는 남은 달로 나눠 퍼짐. 해결+진행 중이 T 보다 적으면 새 것을 연다.
   · 화면: 이 띠 3줄 + 대기 수. 동시에 최대 5개 진행. 기한·벌 없음.
   · 직업 장(22개)을 마칠 때마다 그 직업 수입·싸움 몫 +3퍼센트(10장 +30퍼센트). 5장·10장에 특기 표식 + 명성.
   · 저장 G.lq1209 하나(직업 줄기는 직업별 진행 수만 저장). 글은 18개 언어, 괄호·소요시간 글 없음. 소리 없음.
   수치는 이 파일 맨 위 상수에 모음 // 결정 대기(밸런스: 마스터봇) */
(function () {
'use strict';
if (window.__LQ1209) return; window.__LQ1209 = true;
const I = /*I18N*/null;
const JOBQ = {};                     // 직업 고유 일감 틀 문서(내려받은 것) — 조사봇 초안 jobdraft/<직업>.json, 언어별 qjobs/<언어>/<직업>.js
const JOBQ_JOBS = /*JOBQJOBS*/[];    // 문서가 있는 직업 목록(빌드가 채움). 없는 직업은 옛 생성기
const QJV = '/*QJV*/';
const QJ = () => (window.__QJ1209 = window.__QJ1209 || {}), QJST = {};
/* 문서 고르기: 지금 언어 → 영어 → 한국어 차례. 파일은 필요할 때 script 로 내려받는다(file:// 에서도 됨). 받는 중이면 기다림 */
function jqLoad(job) {
  if (!JOBQ_JOBS.includes(job)) return;
  const chain = [lang(), 'en', 'ko'].filter((x, i, a) => a.indexOf(x) === i);
  for (const l of chain) {
    const k = l + '/' + job;
    if (QJ()[k]) { JOBQ[job] = QJ()[k]; return; }
    if (QJST[k] === 'no') continue;
    if (QJST[k] === 'load') return;
    if (typeof document === 'undefined') { QJST[k] = 'no'; continue; }
    QJST[k] = 'load'; const sc = document.createElement('script'); sc.src = 'qjobs/' + l + '/' + job + '.js?v=' + QJV; sc.charset = 'utf-8';
    sc.onload = () => { QJST[k] = QJ()[k] ? 'ok' : 'no'; try { render(); } catch (e) {} }; sc.onerror = () => { QJST[k] = 'no'; };
    document.head.appendChild(sc); return;
  }
}
const BUNDLE = { chem: 'pro', phys: 'pro', eng: 'pro', craft: 'pro', physio: 'pro', bio: 'pro', animal: 'pro', agri: 'pro', natural: 'pro', doctor: 'pro', memory: 'pro', thug: 'fight', martial: 'fight', tiger: 'fight', sword: 'fight', boxer: 'fight', fighter: 'fight', swordsman: 'fight', police: 'fight', thief: 'fight', wood: 'labor', porter: 'labor', parttime: 'labor', sailor: 'labor', captain: 'labor', haenyeo: 'labor', trainer: 'labor', peddler: 'trade', shop: 'trade', barowner: 'trade', gambler: 'trade', lender: 'trade', conman: 'trade', housewife: 'trade', none: 'trade', singer: 'art', painter: 'art', shaman: 'art', hostess: 'art', monk: 'art', taoist: 'art', interp: 'art', cook: 'art' };
const LANGS = ['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar'];
/* ---- 수치 ---- */
const POLL_MS = 3000, MAX_ACTIVE = 5, MAX_ROWS = 3;
const CAP = { intro: 2, job: 1, town: 2, tie: 1, main: 1 };
const TOTAL = { intro: 30, job: 220, town: 150, tie: 50, main: 25 };
const CH_LEN = 22, PERK_PER_CH = 0.03, PERK_MAX = 0.30;
const CURVE = [[0, 8], [1, 25], [3, 45], [6, 65], [12, 85], [24, 100]], GOAL_END = 500, EXP = 1.15;
const BOOT_SEC = 600;                  // 처음 이 만큼(실제 초)은 끝나자마자 다음 첫걸음을 바로 연다
const TOWN_MAX_CITIES = 12, TOWN_COOL_M = 8, TOWN_GAP_D = 6;
const ACH_TOTALS = [10, 50, 100, 250, 500, 1000], ACH_TOWN = [50, 100, 250];
/* ---- 글 ---- */
const lang = () => { try { const l = window.LANG || 'ko'; return LANGS.includes(l) ? l : 'en'; } catch (e) { return 'ko'; } };
const raw = k => { const g = lang(); return (I[g] && I[g][k]) || (I.en && I.en[k]) || (I.ko && I.ko[k]) || k; };
const tx = (k, o) => String(raw(k)).replace(/\{(\w+)\}/g, (m, v) => (o && o[v] != null ? o[v] : m));
const bundleOf = j => BUNDLE[j] || 'trade';
const txb = (k, o) => { const bk = k + '_' + bundleOf(prof()), g = lang(); return tx(I[g] && I[g][bk] ? bk : k, o); };   // 묶음별 글이 그 언어에 있으면 그것, 없으면 공통 글
const nf = n => { try { return Math.round(n).toLocaleString(); } catch (e) { return String(Math.round(n)); } };
const hasG = () => typeof G !== 'undefined' && G && G.p && G.cities;
const mi = (y, m) => y * 12 + m;
const dayIdx = () => (G.y * 12 + G.m) * 30 + (G.d || 1);
const cityN = id => { try { return (G.cities[id] && G.cities[id].name) || id; } catch (e) { return id; } };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0); };
const h01 = s => (hash(s) % 1000003) / 1000003;
/* ---- 고을 일 40: [id, 묶음, 재는 값, 나타남, 풀림, 조건, 보상] 나타남<풀림이면 올리기, 아니면 내리기. pay 가 있으면 돈으로 푼다 ---- */
const TD = [
  ['f_empty', 'rice', 'rice', 25, 60, {}, { st: { agri: 3, mind: 3 }, f: 2, bf: ['agri', 0.5, 6] }],
  ['f_lean', 'rice', 'rice', 45, 70, { mo: [3, 4, 5] }, { st: { agri: 2, mind: 2 }, f: 1 }],
  ['f_full', 'stmax', 'stmax', 170, 140, {}, { st: { biz: 3 }, m: 80, f: 1 }],
  ['j_jobless', 'jobs', 'jobs', 60, 100, {}, { st: { biz: 3, mind: 2 }, f: 2, bf: ['biz', 0.5, 6] }],
  ['j_school', 'edu', 'edu', 25, 40, {}, { st: { edu: 3 }, f: 2 }],
  ['j_teacher', 'edu', 'edu', 40, 50, { big: 1 }, { st: { edu: 2, mind: 2 }, f: 1 }],
  ['h_homeless', 'dens', 'dens', 260, 200, {}, { st: { mind: 4, san: 2 }, f: 3 }],
  ['h_crowd', 'dens', 'dens', 200, 150, {}, { st: { san: 2, mind: 3 }, f: 2 }],
  ['h_settle', 'h_settle', null, 0, 0, { p: 0.3, cm: ['foreign', 12], pay: 120 }, { st: { mind: 3, biz: 2 }, f: 2, pop: 1 }],
  ['h_orphan', 'h_orphan', null, 0, 0, { p: 0.35, cm: ['mind', 55, 1], pay: 100 }, { st: { mind: 4 }, f: 3 }],
  ['h_widow', 'h_widow', null, 0, 0, { p: 0.35, cm: ['mind', 55, 1], pay: 90 }, { st: { mind: 4 }, f: 3 }],
  ['h_beggar', 'biz', 'biz', 30, 40, {}, { st: { mind: 2 }, f: 1, bf: ['biz', 0.5, 6] }],
  ['s_plague', 'san', 'san', 28, 45, {}, { st: { san: 4, mind: 3 }, f: 3, bf: ['san', 0.5, 6] }],
  ['s_sick', 'san', 'san', 35, 50, {}, { st: { san: 3, mind: 3 }, f: 3, bf: ['san', 0.5, 6] }],
  ['s_water', 'san', 'san', 40, 55, { mo: [5, 6, 7, 8, 9] }, { st: { san: 3 }, f: 2 }],
  ['s_herb', 'herb', 'herb', 40, 70, {}, { st: { san: 2 }, f: 2 }],
  ['t_thief', 'safe', 'safe', 30, 45, {}, { st: { safe: 3, mind: 2 }, f: 2, bf: ['safe', 0.5, 6] }],
  ['t_bandit', 'safe', 'safe', 40, 50, { cm: ['road', 40, 1] }, { st: { safe: 3, road: 2 }, f: 2 }],
  ['t_watch', 'safe', 'safe', 35, 45, { big: 1 }, { st: { safe: 3 }, f: 2 }],
  ['t_fire', 'safe', 'safe', 45, 55, { mo: [11, 12, 1, 2] }, { st: { safe: 2 }, f: 1 }],
  ['t_wall', 'wall', 'wall', 25, 40, {}, { st: { wall: 3, safe: 2 }, f: 2 }],
  ['r_cut', 'road', 'road', 20, 35, {}, { st: { road: 3, biz: 2 }, f: 2, bf: ['biz', 0.5, 6] }],
  ['r_bridge', 'r_bridge', null, 0, 0, { p: 0.3, cm: ['road', 15, 1], pay: 160 }, { st: { road: 8, biz: 2 }, f: 3 }],
  ['r_mud', 'road', 'road', 40, 50, { mo: [6, 7, 8] }, { st: { road: 2 }, f: 1 }],
  ['w_fire', 'wood', 'wood', 40, 70, { mo: [11, 12, 1, 2] }, { st: { mind: 3, san: 1 }, f: 2 }],
  ['w_wood', 'wood', 'wood', 25, 50, {}, { st: { biz: 2 }, f: 1 }],
  ['w_tool', 'iron', 'iron', 35, 60, {}, { st: { agri: 3 }, f: 2, bf: ['agri', 0.5, 6] }],
  ['w_cloth', 'cloth', 'cloth', 35, 60, { mo: [11, 12, 1, 2] }, { st: { mind: 3 }, f: 2 }],
  ['c_dead', 'biz', 'biz', 25, 40, {}, { st: { biz: 3, mind: 2 }, f: 2, bf: ['biz', 0.5, 6] }],
  ['c_price', 'price', 'price', 135, 115, {}, { st: { biz: 2, mind: 2 }, f: 2 }],
  ['c_tax', 'mind', 'mind', 35, 50, {}, { st: { biz: 2 }, f: 2 }],
  ['m_unrest', 'mind', 'mind', 30, 45, {}, { st: { mind: 3, safe: 2 }, f: 3 }],
  ['m_rumor', 'm_rumor', null, 0, 0, { p: 0.3, cm: ['mind', 50, 1], pay: 70 }, { st: { mind: 4 }, f: 2 }],
  ['m_petty', 'm_petty', null, 0, 0, { p: 0.5, pay: 60 }, { st: { mind: 2 }, f: 1 }],
  ['m_quarrel', 'm_quarrel', null, 0, 0, { p: 0.5, pay: 50 }, { st: { mind: 2, safe: 1 }, f: 1 }],
  ['m_feast', 'm_feast', null, 0, 0, { p: 0.3, cm: ['mind', 70, 1], pay: 200 }, { st: { mind: 6, biz: 2 }, f: 3 }],
  ['a_dry', 'agri', 'agri', 35, 48, { mo: [5, 6, 7, 8] }, { st: { agri: 3 }, f: 2 }],
  ['a_pest', 'agri', 'agri', 40, 48, { p: 0.5 }, { st: { agri: 3 }, f: 2 }],
  ['a_bad', 'agri', 'agri', 30, 45, {}, { st: { agri: 4, mind: 2 }, f: 3, bf: ['agri', 0.5, 6] }],
  ['a_idle', 'agri', 'agri', 45, 53, { big: 1 }, { st: { agri: 3 }, f: 1 }],
];
const TDM = {}; TD.forEach(d => TDM[d[0]] = d);
const MON_GAIN = { agri: 1, biz: 1, san: 1, road: 1, safe: 1, wall: 1, edu: 1, mind: 1 };
/* ---- 직업 줄기 ---- */
const CAT_A = ['tech', 'solved', 'build', 'fame', 'earn', 'ret', 'met', 'earn'], CAT_B = ['battles', 'fame', 'earn', 'met', 'ret', 'battles', 'solved', 'build'], CAT_C = ['earn', 'met', 'build', 'fame', 'solved', 'ret', 'earn', 'tech'];
const JOBCAT = { chem: CAT_A, phys: CAT_A, eng: CAT_A, craft: CAT_A, physio: CAT_A, bio: CAT_A, animal: CAT_A, agri: CAT_A, natural: CAT_A, memory: CAT_A, thug: CAT_B, martial: CAT_B, tiger: CAT_B, sword: CAT_B, boxer: CAT_B, fighter: CAT_B };
const JOBS = ['singer', 'painter', 'shaman', 'thief', 'police', 'monk', 'haenyeo', 'cook', 'interp', 'trainer', 'swordsman', 'chem', 'phys', 'eng', 'craft', 'physio', 'bio', 'animal', 'agri', 'natural', 'doctor', 'memory', 'none', 'thug', 'conman', 'parttime', 'housewife', 'hostess', 'martial', 'tiger', 'sword', 'taoist', 'boxer', 'fighter', 'wood', 'porter', 'peddler', 'sailor', 'captain', 'barowner', 'shop', 'gambler', 'lender'];
/* 새 직업 11개는 글을 새로 만들지 않고 비슷한 직업의 명사 8개를 빌려 쓴다 */
const NOUN_ALIAS = { singer: 'hostess', painter: 'craft', shaman: 'taoist', thief: 'conman', police: 'memory', monk: 'taoist', haenyeo: 'sailor', interp: 'memory', trainer: 'animal', cook: 'barowner', swordsman: 'sword' };
/* 이미 있는 직업 전용 행동으로 재는 직업: pAct(전용 일) · hunt(사냥) · voyage(뱃길). 이런 직업은 장마다 절반을 이 틀로 */
const SPECIAL = { singer: 'pact', painter: 'pact', shaman: 'pact', thief: 'pact', police: 'pact', monk: 'pact', haenyeo: 'pact', cook: 'pact', interp: 'pact', trainer: 'hunt', tiger: 'hunt', sailor: 'voyage', captain: 'voyage' };
const r10 = x => Math.max(10, Math.round(x / 10) * 10);
function jobNum(metric, c, j) {
  const t = Math.floor(j / 8);   // 같은 장 안에서 틀·명사가 다시 돌 때마다 수량을 한 칸 올림
  switch (metric) {
    case 'earn': return r10(40 * Math.pow(1 + c, 1.5) * (1 + 0.12 * (j % 6)) * (1 + 0.2 * t));
    case 'solved': return 1 + Math.floor(c * 0.6) + (j % 3 === 0 ? 1 : 0) + t;
    case 'fame': return 2 + c * 3 + (j % 4) + t * 2;
    case 'met': return 1 + Math.floor(c / 3) + (j % 2) + t;
    case 'battles': return 1 + Math.floor(c / 2) + (j % 3 === 0 ? 1 : 0) + t;
    case 'build': return 1 + (c >= 5 ? 1 : 0) + t;
    case 'tech': return 1 + (c >= 6 ? 1 : 0) + t;
    case 'pact': case 'hunt': case 'voyage': return 1 + Math.floor(c * 0.9) + t;
    default: return 1 + (c >= 7 ? 1 : 0) + t;   // ret
  }
}
const JSEQ = {};
/* 12/09 3차: 직업 고유 일감 — 장마다 템플릿 21개(그 장 순서는 직업·장으로 정해진 섞기) + 장 마무리 과제 1개(공통 재는 값). 대상 {a} 는 장에 따라 ladder 10단계 */
function shuffled(n, seed) { const a = Array.from({ length: n }, (_, i) => i); a.sort((x, y) => hash(seed + '|' + x) - hash(seed + '|' + y)); return a; }
/* 12/09 v2 원고(jobdraft_v2): 템플릿마다 c = 장 번호. 모든 템플릿에 c 가 있으면 그 장의 템플릿만 그 장에서 쓴다(같은 장면이 다른 장에 다시 안 나옴).
   장 길이 = 그 장 템플릿 수 + 마무리 과제 1개(직업마다 달라질 수 있음). 장 끝 번호는 seq.ends 에 둔다. 없으면(v1) 장마다 22개·10장 220개 그대로 */
function v2Info(D) {
  if (D.__v2 !== undefined) return D.__v2;
  const T = D.templates || [], cs = T.map(t => (t && t.c != null && t.c !== '' ? +t.c : NaN));
  if (!T.length || cs.some(x => !isFinite(x))) return (D.__v2 = null);
  const base = Math.min.apply(null, cs) >= 1 && Math.max.apply(null, cs) >= 10 ? 1 : 0;   // 장 번호가 1~10 이면 0~9 로
  const by = Array.from({ length: 10 }, () => []);
  T.forEach((t, i) => { const c = cs[i] - base; if (c >= 0 && c < 10) by[c].push(i); });
  return (D.__v2 = { by });
}
const DEF_ENDS = Array.from({ length: 10 }, (_, i) => (i + 1) * CH_LEN);
function jobEnds(job) { const sq = JSEQ[job]; return (sq && sq.ends) || DEF_ENDS; }
const jobTotal = job => { const sq = JSEQ[job]; return sq ? sq.length : TOTAL.job; };
function jobqSeq(job) {
  const D = JOBQ[job], out = [], nt = D.templates.length, CT = ['earn', 'fame', 'build'], V = v2Info(D); out.ends = [];
  for (let c = 0; c < 10; c++) {
    const order = V ? V.by[c] : shuffled(nt, job + '|' + c).slice(0, CH_LEN - 1);
    order.forEach((ti, j) => {
      const t = D.templates[ti], m = t.m || 'scene', q = out.length;
      const rm = Math.round(20 * Math.pow(1 + c, 1.4) * (1 + 0.06 * (j % 5))), rf = 1 + Math.floor(c / 3);
      out.push({ kind: 'jobq', metric: m, tpl: ti, c, n: m === 'scene' ? 1 : ((t.n && t.n[c]) || 1 + c), rm, rf });
    });
    const cm = CT[c % 3]; out.push({ kind: 'jobq', ct: true, metric: cm, c, n: jobNum(cm, c, 3) * (cm === 'earn' ? 2 : 1), rm: Math.round(40 * Math.pow(1 + c, 1.4)), rf: 2 + c });
    out.ends.push(out.length);
  }
  return out;
}
/* 직업 하나의 220개를 앞에서부터 만들며 같은 문장(틀·명사·수량)이 다시 나오면 명사를 돌리고, 명사가 다 차면 수량을 올린다 — 같은 직업 안 중복 0 */
function jobSeq(job) {
  if (JSEQ[job]) return JSEQ[job];
  if (JOBQ_JOBS.includes(job)) { jqLoad(job); if (!JOBQ[job]) return null; return (JSEQ[job] = jobqSeq(job)); }
  if (!JOBQ_JOBS.includes(job)) return null;   // 12/09 오너: 클로드 채움 문장(jf_*)은 쓰지 않음 — 원고(jobdraft·jobdraft_v2)가 있는 직업만 직업 줄기를 연다
  const cat = JOBCAT[job] || CAT_C, seen = new Set(), out = [], h0 = hash(job);
  for (let q = 0; q < TOTAL.job; q++) {
    const c = Math.floor(q / CH_LEN), j = q % CH_LEN, sp = SPECIAL[job];
    const metric = sp && j % 2 === 0 ? sp : cat[(j + c) % 8];
    let noun = (q * 3 + Math.floor(q / 8) + h0) % 8, n = jobNum(metric, c, j), tries = 0;
    while (seen.has(metric + '|' + noun + '|' + n)) { noun = (noun + 1) % 8; if (++tries % 8 === 0) n += metric === 'earn' ? 10 : 1; }
    seen.add(metric + '|' + noun + '|' + n);
    out.push({ metric, noun, n, c, rm: Math.round(15 * Math.pow(1 + c, 1.3) * (1 + 0.1 * (j % 4))), rf: 1 + Math.floor(c / 2) });
  }
  return (JSEQ[job] = out);
}
const jobQuest = (job, q) => { const sq = jobSeq(job); return sq ? (sq[q] || sq[sq.length - 1]) : null; };
const TIE_M = ['met', 'ret', 'fame', 'earn', 'solved'];
function tieQuest(i) { const metric = TIE_M[i % 5], s = Math.floor(i / 5); const n = metric === 'earn' ? r10(150 * Math.pow(1 + s, 1.6)) : metric === 'fame' ? 5 + s * 5 : metric === 'solved' ? 1 + Math.floor(s / 2) : 1 + Math.floor(s / 4) + (i % 2); return { metric, n, rm: 30 + s * 30, rf: 1 + Math.floor(s / 3) }; }
const mainQuest = i => ({ metric: 'fameAbs', n: Math.round(30 * Math.pow(i + 1, 1.25)), rm: 100 + i * 60, rf: 5 + i * 2 });
/* 첫걸음 30: [재는 값, 목표] — 글은 iq·id 키. 보상은 번호 따라 조금씩 */
const INTRO = [['talk', 1], ['work', 1], ['earn', 20], ['moves', 1], ['ask', 1], ['met', 1], ['build', 1], ['solved', 1], ['earn', 60], ['talk', 3], ['work', 3], ['fame', 3], ['tech', 1], ['moves', 3], ['met', 2], ['earn', 150], ['build', 2], ['ret', 1], ['hunt', 1], ['solved', 2], ['tech', 2], ['talk', 6], ['earn', 400], ['fame', 10], ['met', 4], ['work', 8], ['build', 3], ['battles', 1], ['earn', 1000], ['ret', 2]];
/* ---- 저장 ---- */
function S() {
  let s = G.lq1209;
  if (!s || s.v !== 1) s = G.lq1209 = { v: 1, m0: mi(G.y, G.m), play: 0, n: 0, kinds: {}, jq: {}, sp: {}, lane: { intro: 0, job: 0, town: 0, tie: 0, main: 0 }, act: [], cd: {}, bf: [], mv: 0, lastCity: null, lastM: null, townD: 0, ach: {}, cnt: {} };
  if (!s.cnt) s.cnt = {};
  return s;
}
const prof = () => (G.p && G.p.prof) || 'none';
function jobName(id) { try { if (typeof PROFS !== 'undefined') { const p = PROFS.find(x => x.id === id); if (p && p.n) return p.n; } } catch (e) {} return id; }
function nounOf(job, idx) { const jk = NOUN_ALIAS[job] || job; const L = String(raw('jn_' + (JOBS.includes(jk) ? jk : 'none'))).split('|'); return L[idx % L.length] || L[0]; }
/* ---- 재기 ---- */
function stockPct(c, g) { try { if (typeof ensureStock === 'function') ensureStock(c); const b = typeof stockBase === 'function' ? stockBase(c, g) : 0; if (!b || !c.stock) return null; return (c.stock[g] || 0) / b * 100; } catch (e) { return null; } }
const GOOD = { rice: '쌀', wood: '목재', iron: '철', cloth: '면포', herb: '약재' };
function cityMetric(c, k) {
  switch (k) {
    case 'rice': case 'wood': case 'iron': case 'cloth': case 'herb': return stockPct(c, GOOD[k]);
    case 'stmax': { let mx = null; for (const g of Object.values(GOOD)) { const v = stockPct(c, g); if (v != null && (mx == null || v > mx)) mx = v; } return mx; }
    case 'price': { try { if (typeof stockMult === 'function') { let mx = 0; for (const g of Object.values(GOOD)) mx = Math.max(mx, stockMult(c, g) * 100); return mx || null; } } catch (e) {} return null; }
    case 'jobs': { const hh = (+c.pop || 0) / (typeof POPK === 'number' ? POPK : 30), need = Math.max(1, hh / 80); return Math.min(200, (Array.isArray(c.bld) ? c.bld.length : 0) / need * 100); }
    case 'dens': { const hh = (+c.pop || 0) / (typeof POPK === 'number' ? POPK : 30), b = Array.isArray(c.bld) ? c.bld.length : 0; return b ? hh / b : hh; }
    case 'foreign': { const hh = (+c.pop || 0) / (typeof POPK === 'number' ? POPK : 30); return hh ? (+c.foreign || 0) / hh * 100 : 0; }
    default: return c[k] == null ? (k === 'mind' ? 50 : null) : +c[k];
  }
}
function builds() { const p = G.p; let n = (p.home || []).length + Object.keys(p.shops || {}).length; try { for (const c of Object.values(G.cities)) if (c && c.owner === 'player' && Array.isArray(c.bld)) n += c.bld.length; } catch (e) {} return n; }
function measure(k) {
  const p = G.p;
  switch (k) {
    case 'met': return (G.met || []).length; case 'ret': return (G.ret || []).length; case 'tech': return (p.techs || []).length;
    case 'talk': case 'work': case 'ask': case 'hunt': case 'pact': case 'voyage': return (S().cnt || {})[k] || 0;
    case 'solved': return +p.solved || 0; case 'battles': return +p.battles || 0; case 'fame': case 'fameAbs': return +p.fame || 0;
    case 'build': return builds(); case 'days': return dayIdx(); case 'moves': return S().mv || 0; case 'earn': return null;
  }
  return 0;
}
const REL = { talk: 1, work: 1, ask: 1, hunt: 1, pact: 1, voyage: 1, earn: 1, met: 1, ret: 1, tech: 1, solved: 1, battles: 1, fame: 1, build: 1, days: 1, moves: 1 };
/* 퀘스트 하나 만들기 */
function mk(lane, o) { const a = Object.assign({ lane }, o); if (REL[a.metric]) { if (a.metric === 'earn') { a.e = 0; a.last = +G.p.money || 0; } else a.b = measure(a.metric); } return a; }
function progOf(a) {
  if (a.lane === 'town') return townProg(a);
  if (a.metric === 'scene') return [a.res ? 1 : 0, 1];
  if (a.metric === 'earn') return [Math.min(a.n, a.e || 0), a.n];
  if (a.metric === 'fameAbs') return [Math.min(a.n, measure('fameAbs')), a.n];
  return [Math.max(0, Math.min(a.n, measure(a.metric) - (a.b || 0))), a.n];
}
function townProg(a) {
  const d = TDM[a.id]; if (!d) return [0, 1]; if (d[2] == null) return [a.paid ? 1 : 0, 1];
  const c = G.cities[a.c]; const v = c ? cityMetric(c, d[2]) : null; if (v == null) return [0, 100];
  const up = d[4] > d[3], v0 = a.v0 == null ? d[3] : a.v0;
  const frac = up ? (v - v0) / Math.max(1, d[4] - v0) : (v0 - v) / Math.max(1, v0 - d[4]);
  return [Math.max(0, Math.min(100, Math.round(frac * 100))), 100];
}
function townSolved(a) {
  const d = TDM[a.id]; if (!d) return true; if (d[2] == null) return !!a.paid;
  const c = G.cities[a.c]; if (!c) return true; const v = cityMetric(c, d[2]); if (v == null) return false;
  return d[4] > d[3] ? v >= d[4] : v <= d[4];
}
/* ---- 곡선 ---- */
function remMonths() {
  let r = Math.max(12, ((+G.p.life || 80) - (+G.p.age || 28)) * 12);
  try { if (window.DEMO && +window.DEMO.years <= 2) { const s = S(); r = Math.max(1, (+window.DEMO.years || 2) * 12 - (mi(G.y, G.m) - s.m0)); } } catch (e) {}
  return r;
}
function target(t, R) {
  if (t <= 0) return CURVE[0][1];
  for (let i = 1; i < CURVE.length; i++) if (t <= CURVE[i][0]) { const a = CURVE[i - 1], b = CURVE[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
  const last = CURVE[CURVE.length - 1], span = Math.max(1, R - last[0]);
  return last[1] + (GOAL_END - last[1]) * Math.pow(Math.min(1, (t - last[0]) / span), EXP);
}
/* ---- 보상 ---- */
function say1(msg) { try { if (typeof toast === 'function') toast(msg, 4200); } catch (e) {} }
function sfx1(n) { try { if (typeof sfx === 'function') sfx(n); } catch (e) {} }
function giveCity(c, rw) {
  if (!c || !rw) return '';
  const parts = [];
  if (rw.st) for (const k of Object.keys(rw.st)) { c[k] = Math.min(100, (c[k] == null ? (k === 'mind' ? 50 : 0) : +c[k]) + rw.st[k]); }
  if (rw.pop) c.pop = Math.round((+c.pop || 0) * (1 + rw.pop / 100));
  if (rw.bf) S().bf.push([c.id, rw.bf[0], rw.bf[1], rw.bf[2]]);
  return parts.join(' ');
}
function give(rm, rf) { const p = G.p, parts = []; if (rm) { p.money = (+p.money || 0) + rm; parts.push(nf(rm) + tx('nyang')); } if (rf) { p.fame = (+p.fame || 0) + rf; parts.push(tx('fame') + ' +' + rf); } return parts.join(' · '); }
function helperWho() { try { const o = JSON.parse(localStorage.getItem('hp1209') || 'null'); if (o && o.on && (o.who === 'bangja' || o.who === 'bangnyeon')) return o.who === 'bangja' ? 'bangja' : 'bang'; } catch (e) {} return null; }
function praise(a) { const w = helperWho(); if (!w) return ''; return tx('nm_' + w) + ': ' + tx('pr' + (1 + hash(a.id || a.lane || 'x') % 3) + '_' + w); }
/* ---- 업적 ---- */
let achReg = false;
function achDefs() {
  const L = LANGS, defs = [];
  const nm = (k, o, g) => { const sv = window.LANG; try { window.LANG = g; return tx(k, o); } finally { window.LANG = sv; } };
  const pack = (kn, kd, o) => ({ name: L.map(g => nm(kn, o, g)).join('|'), desc: L.map(g => nm(kd, o, g)).join('|') });
  for (const n of ACH_TOTALS) defs.push(Object.assign({ api: 'ACH_QS_' + n, cat: 'quest', hidden: false }, pack('ach_total', 'ach_total_d', { n })));
  for (const n of ACH_TOWN) defs.push(Object.assign({ api: 'ACH_QT_' + n, cat: 'quest', hidden: false }, pack('ach_town', 'ach_town_d', { n })));
  defs.push(Object.assign({ api: 'ACH_QS_ALLKIND', cat: 'quest', hidden: false }, pack('ach_all', 'ach_all_d', {})));
  for (const j of JOBS) { defs.push({ api: 'ACH_QJ_' + j, cat: 'quest', hidden: false, name: L.map(g => nm('ach_job', { job: jobName(j) }, g)).join('|'), desc: L.map(g => nm('ach_job_d', { job: jobName(j) }, g)).join('|') }); }
  return defs;
}
function regAch() { if (achReg || !window.Achv1207 || typeof window.Achv1207.register !== 'function') return; try { window.Achv1207.register(achDefs()); achReg = true; } catch (e) {} }
function unlock(api) { regAch(); try { if (window.Achv1207) window.Achv1207.unlock(api); } catch (e) {} }
function checkAch() {
  const s = S(); let tot = s.n; try { const q = window.Quest1209 && window.Quest1209.state && window.Quest1209.state(); if (q && q.done) tot += Object.values(q.done).filter(v => v === 'ok').length; } catch (e) {}
  for (const n of ACH_TOTALS) if (tot >= n && !s.ach['t' + n]) { s.ach['t' + n] = 1; unlock('ACH_QS_' + n); }
  for (const n of ACH_TOWN) if ((s.kinds.town || 0) >= n && !s.ach['town' + n]) { s.ach['town' + n] = 1; unlock('ACH_QT_' + n); }
  const eraOk = (() => { try { const q = window.Quest1209.state(); return q && q.done && Object.values(q.done).some(v => v === 'ok'); } catch (e) { return false; } })();
  if (s.kinds.intro && s.kinds.job && s.kinds.town && s.kinds.tie && s.kinds.main && eraOk && !s.ach.all) { s.ach.all = 1; unlock('ACH_QS_ALLKIND'); }
}
/* ---- 해결 ---- */
const specialPct = () => { const s = S(), j = prof(); return s.sp[j + '10'] ? 0.5 : s.sp[j + '5'] ? 0.25 : 0; };
const perkPct = () => { const s = S(), job = prof(), n = s.jq[job] || 0; return Math.min(PERK_MAX, jobEnds(job).filter(e => e <= n).length * PERK_PER_CH); };
function finish(a) {
  const s = S(); s.n++; s.kinds[a.lane] = (s.kinds[a.lane] || 0) + 1; s.lane[a.lane]++;
  let rm = a.rm || 0, rf = a.rf || 0, extra = '';
  if (a.lane === 'town') { const d = TDM[a.id]; const c = G.cities[a.c]; if (d) { giveCity(c, d[6]); rf = d[6].f || 0; rm = d[6].m || 0; s.cd[a.id + '|' + a.c] = mi(G.y, G.m) + TOWN_COOL_M; } }
  if (a.lane === 'job') {
    const job = prof(), n = (s.jq[job] || 0) + 1; s.jq[job] = n;
    const ci = jobEnds(job).indexOf(n);
    if (ci >= 0) {
      const ch = ci + 1; rm += 200 * ch; rf += 10 * ch;
      say1(tx('chap', { t: tx('r' + Math.min(9, ch - 1)) + ' ' + jobName(job), p: Math.round(perkPct() * 100) }));
      if (ch === 5) { rf += 30; say1(tx('sp5')); s.sp[job + '5'] = 1; }
      if (ch === 10) { rf += 80; say1(tx('sp10')); s.sp[job + '10'] = 1; if (JOBS.includes(job)) unlock('ACH_QJ_' + job); }
    }
  }
  let rtxt = give(rm, rf); sfx1('coin');
  if (a.give) { try { const I = IT(), it = I ? I.give(a.give) : ''; if (it) rtxt = rtxt ? rtxt + ' · ' + it : it; } catch (e) {} delete a.give; }
  say1('✦ ' + tx('done') + ' · ' + titleOf(a) + (rtxt ? '\n' + tx('reward') + ' ' + rtxt : '') + (praise(a) ? '\n' + praise(a) : ''));
  s.act = s.act.filter(x => x !== a);
  try { if (typeof refresh === 'function' && !(window.UI && UI.busy)) refresh(); } catch (e) {}
  checkAch();
}
/* ---- 글 만들기 ---- */
function titleOf(a) {
  if (a.lane === 'intro') return tx('iq_' + a.metric + '_' + a.n);
  if (a.lane === 'job' && a.kind === 'jobq') return a.ct ? tx('ch_' + a.metric, { n: nf(a.n) }) : jqTitle(a);
  if (a.lane === 'job') return tx('jf_' + a.metric, { noun: nounOf(prof(), a.noun), n: nf(a.n) });
  if (a.lane === 'tie') return txb('tie_' + a.metric, { n: nf(a.n) });
  if (a.lane === 'main') return txb('main_fame', { n: nf(a.n) });
  return cityN(a.c) + ': ' + tx('tq_' + a.id);
}
function tipOf(a) {
  if (a.lane === 'intro') return tx('id_' + a.metric + '_' + a.n);
  if (a.lane === 'town') return tx('td_' + a.id);
  if (a.lane === 'main') return txb('main_d');
  if (a.metric === 'scene') return tx('scene_hint');
  return tx('mt_' + a.metric);
}
/* 일감 제목: 템플릿 제목의 {a} 에 이 장의 ladder 값 */
const jqTpl = a => { const D = JOBQ && JOBQ[prof()]; return D ? D.templates[a.tpl] : null; };
const ladderOf = (t, c) => { const L = (t && t.ladder) || []; return String(L[Math.min(c, L.length - 1)] || ''); };
function jqTitle(a) { const t = jqTpl(a); if (!t) return '?'; return String(t.title).split('{a}').join(ladderOf(t, a.c)); }
/* ---- 일감 장면: 상황 한 줄 + 선택 2~3개(능력치 판정) → 해결 ---- */
const STATK = ['int', 'str', 'cha', 'tac', 'biz', 'spe', 'cra'];
function rollOpt(stat, c, bonus) { let e = 50; try { if (typeof eff === 'function') e = +eff(stat) || 0; } catch (x) {} return Math.random() < Math.max(0.15, Math.min(0.92, 0.30 + e / 140 - 0.015 * c + (+bonus || 0))); }
/* 12/12 물건 잇기(item1212.js): 선택지 "tool":[id] 는 가진 도구만큼 확률 덧셈, "give":{id:개수} 는 성공 때 물건 보상 */
const IT = () => (typeof window !== 'undefined' && window.ITEM1212) || null;
function toolBonus(o) { try { const I = IT(); return I && o && o.tool ? I.toolBonus(o.tool) : 0; } catch (e) { return 0; } }
let sceneEl = null;
function closeScene() { if (sceneEl && sceneEl.parentNode) sceneEl.parentNode.removeChild(sceneEl); sceneEl = null; }
function openScene(idx) {
  if (typeof document === 'undefined') return;
  const s = S(), a = s.act[idx]; if (!a || a.metric !== 'scene' || sceneEl) return; const t = jqTpl(a); if (!t || !t.scene) return;
  const ar = ladderOf(t, a.c), fillA = z => String(z).split('{a}').join(ar);
  sceneEl = document.createElement('div'); sceneEl.id = 'lqscene1209';
  sceneEl.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:70;background:rgba(10,14,6,.55);display:flex;align-items:center;justify-content:center;font-family:inherit';
  const box2 = document.createElement('div'); box2.style.cssText = 'width:min(460px,calc(100% - 24px));max-height:88%;overflow:auto;padding:16px 18px;border-radius:8px;border:1px solid #9ac05a;background:linear-gradient(#f3ecd2,#e4d9b4);color:#2b1a0f;box-shadow:0 6px 24px rgba(0,0,0,.5)';
  const h = document.createElement('div'); h.style.cssText = 'font-weight:700;font-size:15px;margin-bottom:8px'; h.textContent = titleOf(a);
  const body = document.createElement('div'); body.style.cssText = 'font-size:13.5px;line-height:1.6;margin-bottom:10px'; body.textContent = fillA(t.scene.setup);
  box2.appendChild(h); box2.appendChild(body);
  const mkBtn = (txt, tag, fn) => { const b = document.createElement('button'); b.type = 'button'; b.style.cssText = 'display:block;width:100%;text-align:left;margin:5px 0;padding:8px 10px;font-size:13px;border-radius:6px;border:1px solid #5d7a3a;background:#f9f5e3;color:#2b1a0f;cursor:pointer;font-family:inherit'; b.textContent = txt; if (tag) { const sp = document.createElement('span'); sp.style.cssText = 'float:right;font-size:11px;color:#6b5a2f'; sp.textContent = tag; b.appendChild(sp); } b.addEventListener('click', fn); return b; };
  t.scene.opts.forEach(o => box2.appendChild(mkBtn(fillA(o.t), tx('stat_' + o.stat), () => {
    const ok = rollOpt(o.stat, a.c, toolBonus(o)); body.textContent = fillA(ok ? o.ok : o.ko); Array.from(box2.querySelectorAll('button')).forEach(b => b.remove());
    const res = document.createElement('div'); res.style.cssText = 'font-weight:700;margin:6px 0;color:' + (ok ? '#2f5a14' : '#8a2a1a'); res.textContent = tx(ok ? 'scene_ok' : 'scene_fail'); box2.appendChild(res);
    box2.appendChild(mkBtn(tx('scene_close'), '', () => { closeScene(); if (!ok) { a.rm = Math.round((a.rm || 0) * 0.4); a.rf = 0; } else if (o.give) a.give = o.give; a.res = 1; finish(a); render(); }));
  })));
  sceneEl.appendChild(box2); document.body.appendChild(sceneEl);
}
/* ---- 고을 일 만들기 ---- */
const ownCities = () => { const cur = G.cities[G.p.city], out = []; if (cur) out.push(cur); for (const c of Object.values(G.cities)) { if (out.length >= TOWN_MAX_CITIES) break; if (c && c !== cur && c.owner === 'player') out.push(c); } return out; };
function townCost(d, c) { const era = G.y >= 1800 ? 3 : G.y >= 1600 ? 1.8 : 1; return Math.round(d[5].pay * era * (1 + 0.15 * (+c.size || 1))); }
function townEligible(c, d, s) {
  const o = d[5], month = G.m;
  if (s.cd[d[0] + '|' + c.id] > mi(G.y, G.m)) return false;
  if (o.mo && !o.mo.includes(month)) return false;
  if (o.big && (+c.pop || 0) / (typeof POPK === 'number' ? POPK : 30) < 400) return false;
  if (o.cm) { const v = cityMetric(c, o.cm[0]); if (v == null) return false; if (o.cm[2] ? !(v < o.cm[1]) : !(v >= o.cm[1])) return false; }
  if (d[2] != null) { const v = cityMetric(c, d[2]); if (v == null) return false; if (d[3] < d[4] ? !(v < d[3]) : !(v > d[3])) return false; }
  if (o.p != null && h01('tp' + d[0] + c.id + G.y + G.m) >= o.p) return false;
  return true;
}
function spawnTown() {
  const s = S(); if (s.n < 6 || dayIdx() - s.townD < TOWN_GAP_D) return null;   // 첫걸음 몇 개를 마친 뒤부터
  const used = new Set(s.act.filter(a => a.lane === 'town').map(a => a.c + '|' + TDM[a.id][1]));
  const cs = ownCities();
  for (const c of cs) for (const d of TD) {
    if (used.has(c.id + '|' + d[1])) continue;
    if (s.act.some(a => a.lane === 'town' && a.id === d[0] && a.c === c.id)) continue;
    if (!townEligible(c, d, s)) continue;
    const a = { lane: 'town', id: d[0], c: c.id }; if (d[2] != null) { a.v0 = cityMetric(c, d[2]); } else a.cost = townCost(d, c);
    s.townD = dayIdx(); return a;
  }
  return null;
}
/* ---- 새 퀘스트 열기 ---- */
function laneCount(l) { return S().act.filter(a => a.lane === l).length; }
function nextLane() {
  const s = S(); const order = ['intro', 'job', 'town', 'tie', 'main']; let best = null, bestR = -1;
  for (const l of order) {
    if (laneCount(l) >= CAP[l]) continue;
    const spawned = s.lane[l] + laneCount(l); if (spawned >= TOTAL[l]) continue;
    const r = (TOTAL[l] - spawned) / TOTAL[l];
    if (r > bestR + 1e-9) { best = l; bestR = r; }
  }
  return best;
}
function open1(l) {
  const s = S(); let a = null;
  if (l === 'intro') { const k = s.lane.intro + laneCount('intro'); const [m, n] = INTRO[k]; a = mk('intro', { k, metric: m, n, rm: 15 + k * 8, rf: 1 + Math.floor(k / 6) }); }
  else if (l === 'job') { const job = prof(), q = s.jq[job] || 0; if (q >= (JSEQ[job] ? JSEQ[job].length : TOTAL.job)) return false; const jq = jobQuest(job, q); if (!jq) return false; a = mk('job', { kind: jq.kind, ct: jq.ct, tpl: jq.tpl, c: jq.c, metric: jq.metric, noun: jq.noun, n: jq.n, q, rm: jq.rm, rf: jq.rf }); }
  else if (l === 'tie') { const i = s.lane.tie + laneCount('tie'); const t = tieQuest(i); a = mk('tie', { metric: t.metric, n: t.n, rm: t.rm, rf: t.rf, i }); }
  else if (l === 'main') { const i = s.lane.main + laneCount('main'); const t = mainQuest(i); a = mk('main', { metric: 'fameAbs', n: t.n, rm: t.rm, rf: t.rf, i }); if (measure('fameAbs') >= t.n) { /* 이미 넘었으면 바로 끝나는 첫 줄기 */ } }
  else if (l === 'town') { a = spawnTown(); if (!a) return false; }
  if (!a) return false; s.act.push(a); return true;
}
function fill() {
  const s = S(); const t = mi(G.y, G.m) - s.m0, R = t + remMonths();
  let want = target(t, R) - (s.n + s.act.length), guard = 8;
  const boot = s.play < BOOT_SEC;
  while (s.act.length < MAX_ACTIVE && guard-- > 0 && (want >= 1 || (boot && s.act.length < 3))) {
    let l = nextLane(); if (boot && s.lane.intro + laneCount('intro') < TOTAL.intro && laneCount('intro') < CAP.intro) l = 'intro';
    if (!l) break; let ok = open1(l);
    if (!ok) { /* 그 갈래가 못 열리면 다른 갈래로 */ const order = ['intro', 'job', 'tie', 'main', 'town'].filter(x => x !== l && laneCount(x) < CAP[x] && s.lane[x] + laneCount(x) < TOTAL[x]); for (const x of order) { if (open1(x)) { ok = true; break; } } }
    if (!ok) break; want--;
  }
}
/* ---- 한 번 돌기 ---- */
let lastTick = 0, shown = [];
function tick() {
  if (!hasG()) return; const s = S(); const now = Date.now();
  if (typeof document !== 'undefined' && document && document.hidden) { lastTick = now; return; }
  if (visible()) s.play += lastTick ? Math.min(10, (now - lastTick) / 1000) : POLL_MS / 1000; lastTick = now;
  const cm = mi(G.y, G.m);
  try { jqLoad(prof()); } catch (e) {}
  if (s.lastCity != null && s.lastCity !== G.p.city) s.mv = (s.mv || 0) + 1; s.lastCity = G.p.city;
  if (s.lastM !== cm) { if (s.lastM != null) monthTick(); s.lastM = cm; }
  for (const a of s.act.slice()) {
    if (a.metric === 'earn') { const m = +G.p.money || 0; if (m > a.last) a.e = (a.e || 0) + (m - a.last); a.last = m; }
    const done = a.lane === 'town' ? townSolved(a) : (() => { const [x, y] = progOf(a); return x >= y; })();
    if (done) finish(a);
  }
  fill(); render();
}
function monthTick() {
  const s = S();
  for (const b of s.bf.slice()) { const c = G.cities[b[0]]; if (c) c[b[1]] = Math.min(100, (+c[b[1]] || 0) + b[2]); b[3]--; if (b[3] <= 0) s.bf.splice(s.bf.indexOf(b), 1); }
}
/* ---- 수입·싸움 몫 (직업 장마다 +3퍼센트) ---- */
(function wrap() {
  const go = () => {
    try {
      if (typeof monthly === 'function' && !monthly.__lq1209) {
        const _mo = monthly;
        const w = function () { let m0 = 0; try { m0 = +G.p.money || 0; } catch (e) {} const r = _mo.apply(this, arguments);
          const after = () => { try { const g = (+G.p.money || 0) - m0, pct = perkPct(); if (g > 0 && pct > 0) G.p.money += Math.round(g * pct); } catch (e) {} };
          if (r && typeof r.then === 'function') return r.then(v => { after(); return v; }); after(); return r; };
        for (const k of Object.keys(_mo)) { try { w[k] = _mo[k]; } catch (e) {} }
        w.__lq1209 = true; window.monthly = monthly = w;
      }
      const wrapAct = (name, key, bonus) => {
        const f = window[name]; if (typeof f !== 'function' || f.__lq1209) return;
        const w = async function () {
          let m0 = 0; try { m0 = +G.p.money || 0; } catch (e) {}
          const r = await f.apply(this, arguments);
          try { if (hasG()) { const c = S().cnt; c[key] = (c[key] || 0) + 1; if (bonus) { const g = (+G.p.money || 0) - m0, sp = specialPct(); if (g > 0 && sp > 0) G.p.money += Math.round(g * sp); } } } catch (e) {}
          return r;
        };
        for (const k of Object.keys(f)) { try { w[k] = f[k]; } catch (e) {} }
        w.__lq1209 = true; window[name] = w;
      };
      wrapAct('talk', 'talk', false); wrapAct('work', 'work', true); wrapAct('hunt', 'hunt', false); wrapAct('pAct', 'pact', true); wrapAct('tradeVoyage', 'voyage', false);
      try { const H = window.Helper1209; if (H && typeof H.open === 'function' && !H.open.__lq1209) { const o = H.open; const w = function () { try { if (hasG()) { const c = S().cnt; c.ask = (c.ask || 0) + 1; } } catch (e) {} return o.apply(this, arguments); }; w.__lq1209 = true; H.open = w; } } catch (e) {}
      if (typeof fight === 'function' && !fight.__lq1209) {
        const _f = fight;
        const w = async function (power) { const args = Array.prototype.slice.call(arguments); try { const pct = hasG() ? perkPct() : 0; if (pct > 0 && typeof power === 'number') args[0] = Math.max(1, Math.round(power / (1 + pct))); } catch (e) {} return _f.apply(this, args); };
        for (const k of Object.keys(_f)) { try { w[k] = _f[k]; } catch (e) {} }
        w.__lq1209 = true; window.fight = fight = w;
      }
    } catch (e) {}
  };
  go(); if (typeof setTimeout === 'function') setTimeout(go, 1500);
})();
/* ---- 그리기 ---- */
const SVG = {
  days: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>', moves: '<path d="M7 21V4M7 4h10l-3 4 3 4H7"/>',
  met: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/>', ret: '<circle cx="8.5" cy="8" r="3"/><circle cx="16" cy="9" r="2.6"/><path d="M3 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6M14 14.5c3 0 6 2 6 5.5"/>',
  tech: '<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 14h6M9 17h4"/>', solved: '<path d="M5 13l4 4 10-10"/>', battles: '<path d="M5 19L17 5M14 5h3v3M19 19L7 5M7 5H4v3M8 16l-2 2M16 16l2 2"/>',
  earn: '<circle cx="12" cy="12" r="8"/><rect x="9.5" y="9.5" width="5" height="5"/>', fame: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  build: '<path d="M2 11l10-6 10 6M4 10c2 1 14 1 16 0M6 11v9h12v-9M10 20v-5h4v5"/>', fameAbs: '<path d="M4 17l2-9 4 4 2-6 2 6 4-4 2 9z"/><path d="M4 20h16"/>',
  talk: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>', work: '<path d="M14 4l6 6-3 3-6-6zM13 8L4 17l3 3 9-9"/>', ask: '<circle cx="12" cy="12" r="8"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.7M12 17v.5"/>', hunt: '<path d="M5 19L19 5M14 5h5v5M4 14c4-1 6 1 6 5"/>', pact: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>', voyage: '<path d="M3 15h18l-3 4H6zM12 4v11M12 5l6 8h-6"/>',
  town: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
};
const icon = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + (SVG[k] || SVG.solved) + '</svg>';
const CSS = `
#lq1209{position:absolute;left:8px;bottom:8px;z-index:4;display:flex;flex-direction:column;gap:3px;width:min(310px,calc(100% - 16px));pointer-events:none;font-family:inherit}
#lq1209[hidden]{display:none}
#lq1209 .qs-hd{display:flex;align-items:center;gap:5px;font-size:11px;letter-spacing:.08em;color:#f0dca6;text-shadow:0 1px 2px #000;padding-left:3px;pointer-events:auto}
#lq1209 .qs-hd b{font-weight:700}#lq1209 .qs-hd i{font-style:normal;opacity:.85;font-size:10.5px}
#lq1209 .qs-help{width:16px;height:16px;border-radius:50%;border:1px solid #c9a24a;background:rgba(36,22,15,.85);color:#e6c76e;font-size:11px;line-height:14px;text-align:center;cursor:pointer;padding:0}
#lq1209 .qs-row{display:flex;align-items:center;gap:7px;min-height:30px;padding:3px 8px 3px 4px;border-radius:6px;cursor:pointer;pointer-events:auto;background:linear-gradient(90deg,rgba(236,240,222,.95),rgba(214,224,190,.93));border:1px solid #5d7a3a;box-shadow:0 2px 0 rgba(30,46,20,.55),inset 0 0 0 1px rgba(250,255,240,.5);color:#1f2b12}
#lq1209 .qs-ic{flex:0 0 24px;height:24px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#5d8a43,#34562a);border:1px solid #1f3818;display:flex;align-items:center;justify-content:center}
#lq1209 .qs-ic svg{width:15px;height:15px;fill:none;stroke:#eef5c8;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#lq1209 .qs-t{flex:1 1 auto;min-width:0;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#lq1209 .qs-n{flex:0 0 auto;font-size:11.5px;font-weight:700;color:#2f5a14;font-variant-numeric:tabular-nums}
#lq1209 .qs-pop{pointer-events:auto;max-width:100%;padding:7px 10px;font-size:12px;line-height:1.45;color:#f3e8cc;background:rgba(24,36,16,.94);border:1px solid #9ac05a;border-radius:6px}
#lq1209 .qs-pop[hidden]{display:none}
#lq1209 .lq-pay{display:block;margin-top:6px;padding:3px 10px;font-size:12px;border-radius:5px;border:1px solid #c9a24a;background:#6b3a14;color:#fff3d6;cursor:pointer}
@media (max-width:520px){#lq1209{width:min(250px,calc(100% - 16px))}#lq1209 .qs-t{font-size:11.5px}}
`;
let box = null, pop = null, openId = null, lastSig = '';
function busyNow() { try { return !!(typeof UI !== 'undefined' && UI && UI.busy); } catch (e) { return false; } }
function visible() { try { if (!hasG()) return false; const g = document.getElementById('game'); if (!g || g.hidden) return false; const tt = document.getElementById('title'); if (tt && !tt.hidden) return false; return true; } catch (e) { return false; } }
function mount() {
  const center = document.getElementById('center'); if (!center) return false;
  if (!document.getElementById('lq1209-css')) { const st = document.createElement('style'); st.id = 'lq1209-css'; st.textContent = CSS; document.head.appendChild(st); }
  box = document.getElementById('lq1209');
  if (!box) { box = document.createElement('div'); box.id = 'lq1209'; box.hidden = true; center.appendChild(box); }
  box.addEventListener('click', ev => {
    const pay = ev.target.closest('.lq-pay'); if (pay) { ev.stopPropagation(); payTown(pay.dataset.i); return; }
    const h = ev.target.closest('.qs-help'); if (h) { showPop('help', tx('help') + ' ' + tx('help_scene')); ev.stopPropagation(); return; }
    const r = ev.target.closest('.qs-row'); if (!r) return; ev.stopPropagation(); if (r.dataset.scene) { openScene(+String(r.dataset.id).replace('r', '')); return; } showPop(r.dataset.id, r.dataset.tip || '', r.dataset.pay);
  });
  document.addEventListener('click', ev => { if (openId && box && !box.contains(ev.target)) { openId = null; if (pop) pop.hidden = true; } }, true);
  return true;
}
function fillPop(id, txt, pay) {
  pop.innerHTML = ''; const d = document.createElement('div'); d.textContent = txt; pop.appendChild(d);
  if (pay != null && pay !== '') { const b = document.createElement('button'); b.type = 'button'; b.className = 'lq-pay'; b.dataset.i = id; b.textContent = tx('pay', { n: nf(+pay) }); pop.appendChild(b); }
  pop.hidden = false;
}
function showPop(id, txt, pay) { if (!pop) return; if (openId === id) { openId = null; pop.hidden = true; return; } openId = id; fillPop(id, txt, pay); }
function payTown(id) {
  const q = S().act[+String(id).replace('r', '')]; const tgt = q && q.lane === 'town' ? q : null; if (!tgt || tgt.paid) return;
  const cost = tgt.cost || 0; if ((+G.p.money || 0) < cost) { say1(tx('noMoney', { n: nf(cost) })); return; }
  G.p.money -= cost; tgt.paid = true; openId = null; if (pop) pop.hidden = true; tick();
}
function placeAbove() {
  if (!box) return; const center = document.getElementById('center'); if (!center) return;
  const cr = center.getBoundingClientRect(); const qs = document.getElementById('qs1209');
  let need = 8;
  if (qs && !qs.hidden && qs.getClientRects().length) { const r = qs.getBoundingClientRect(); need = Math.max(need, cr.bottom - r.top + 4); }
  else { for (const sel of ['#town-act-bar', '#tb-lock-b', '#tb-lock-d', '[data-qs-avoid]']) for (const el of document.querySelectorAll(sel)) { if (!el || el.hidden || !el.getClientRects().length) continue; const r = el.getBoundingClientRect(); if (r.left - cr.left > 300 || r.bottom < cr.bottom - 160) continue; need = Math.max(need, cr.bottom - r.top + 6); } }
  box.style.bottom = Math.round(need) + 'px'; if (qs && !qs.hidden) box.style.left = qs.style.left || '8px';
}
const PRI = { intro: 0, town: 1, job: 2, tie: 3, main: 4 };
function rowsData() {
  const s = S(), list = s.act.map((a, i) => ({ a, i })).sort((x, y) => PRI[x.a.lane] - PRI[y.a.lane]);
  return list.map(({ a, i }) => { const [x, y] = progOf(a); const pct = a.lane === 'town'; const n = a.lane === 'town' && TDM[a.id] && TDM[a.id][2] != null ? x + '%' : (a.metric === 'earn' || a.metric === 'fameAbs' ? nf(x) + '/' + nf(y) : x + '/' + y);
    const tip = titleOf(a) + '\n' + tipOf(a) + '  ' + tx('lane_' + a.lane); return { id: a.lane + (a.id || a.k || a.q || a.i || '') + ':' + i, ic: a.lane === 'town' ? 'town' : a.metric, t: titleOf(a), n: a.lane === 'town' && TDM[a.id] && TDM[a.id][2] == null ? '' : n, tip, scene: a.metric === 'scene', pay: a.lane === 'town' && TDM[a.id] && TDM[a.id][2] == null && !a.paid ? a.cost : null, idx: i }; });
}
function render() {
  if (typeof document === 'undefined') return;
  if (!box && !mount()) return; if (!visible()) { box.hidden = true; return; }
  const all = rowsData(); if (!all.length) { box.hidden = true; return; }
  const rows = all.slice(0, MAX_ROWS), more = all.length - rows.length;
  const sig = lang() + '|' + rows.map(r => r.id + ':' + r.n + ':' + r.t).join('|') + '|' + more;
  box.hidden = false; placeAbove(); if (sig === lastSig) return; lastSig = sig;
  const esc = z => String(z).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  box.innerHTML = '<div class="qs-pop" hidden></div><div class="qs-hd"><b>' + esc(tx('head')) + '</b>' + (more > 0 ? '<i>' + esc(tx('more', { n: more })) + '</i>' : '') + '<button type="button" class="qs-help" aria-label="?">?</button></div>'
    + rows.map(r => '<div class="qs-row" data-id="r' + r.idx + '" data-tip="' + esc(r.tip) + '"' + (r.pay != null ? ' data-pay="' + r.pay + '"' : '') + (r.scene ? ' data-scene="1"' : '') + '><span class="qs-ic">' + icon(r.ic) + '</span><span class="qs-t">' + esc(r.t) + '</span><span class="qs-n">' + esc(r.n) + '</span></div>').join('');
  pop = box.querySelector('.qs-pop');
  if (openId) { const r = rows.find(x => 'r' + x.idx === openId); if (openId === 'help') fillPop('help', tx('help') + ' ' + tx('help_scene')); else if (r) fillPop(openId, r.tip, r.pay); else openId = null; }
}
/* ---- 시작 ---- */
function loop() { try { tick(); } catch (e) { console.error('[lq1209]', e); } }
if (typeof setInterval === 'function') { setInterval(loop, POLL_MS); setInterval(() => { try { if (box && !box.hidden) placeAbove(); else if (visible()) render(); } catch (e) {} }, 1000); }
if (typeof setTimeout === 'function') setTimeout(regAch, 1800);
window.LifeQuest1209 = { bundleOf, JOBQ, jobqSeq: job => (JOBQ_JOBS.includes(job) ? jobSeq(job) : null), JOBQ_JOBS, openScene, titleOf, tick: loop, state: () => (hasG() ? S() : null), render, jobQuest, tieQuest, mainQuest, target, perkPct, TD, INTRO, JOBS, CH_LEN, TOTAL, curve: (t, R) => target(t, R), regAch, achDefs, T: () => I };
})();
