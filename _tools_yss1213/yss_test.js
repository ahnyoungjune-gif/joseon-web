// yss1213 시험: 가짜 게임(G) 위에서 1894.1~1910.12 를 달마다 돌려 이순신 100 퀘스트가 다 나오는지 본다
//   node _tools_yss1213/yss_test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const WEB = path.join(__dirname, '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('✘', m); } else console.log('✔', m); };

function makeCtx(mode) {
  const said = [];
  const evRun = [];
  const cities = { hanyang: { n: '한양', owner: 'npc', mind: 50 }, pyeongyang: { n: '평양', owner: 'npc', mind: 50 }, gaeseong: { n: '개성', owner: 'npc', mind: 50 } };
  const TECHS = Array.from({ length: 600 }, (_, i) => ({ id: 't' + i, n: 'tech' + i, t: i, req: i ? ['t' + (i - 1)] : [] }));
  const HEV = [['eulmi', 1895, 10], ['agwan', 1896, 2], ['ruso', 1904, 2], ['eulsa', 1905, 11], ['haeijeok', 1907, 7], ['harbin', 1909, 10]].map(([id, y, m]) => ({ id, y, m, n: id }));
  const sb = {
    console, Math, JSON, Object, Array, String, Number, Promise, Image: function () {},
    setTimeout: (f) => { f(); return 0; }, clearTimeout: () => {}, setInterval: () => 0,
    document: { readyState: 'complete', getElementById: () => null, createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, addEventListener() {} }), head: { appendChild() {} }, addEventListener() {} },
    UI: { busy: false },
    TECHS, HEV, HEV_Q: [],
    G: null,
    say: async (t, w) => { said.push(t); },
    ask: async (t, o) => { said.push(t); return mode === 'pass' ? 0 : o.length - 1; },
    toast: () => {}, openWin: () => {}, refresh: () => {}, showStill: () => {},
    owned: () => Object.values(cities).filter(c => c.owner === 'player'),
    army: () => sb.G.p.army,
    ourSquads: () => [{ key: 'raw', men: 100, pow: 1 }],
    enemySquads: (T, str) => [{ key: 'bow', men: str, pow: T.pow }],
    applyOurLosses: () => {},
    hrBattle: async () => ({ win: mode === 'pass', ours: [] }),
    finishTech: (t) => { if (!sb.G.p.techs.includes(t.id)) sb.G.p.techs.push(t.id); },
    ending: (title, text, cont) => { sb.G.ended = { title, cont }; },
    fmt: v => String(v), esc: s => String(s)
  };
  sb.window = sb;
  sb.monthlyStock = function () { const now = sb.G.y * 12 + sb.G.m - 1; for (const e of HEV) { if (sb.G.hev[e.id]) continue; if (e.y * 12 + e.m - 1 <= now) { sb.G.hev[e.id] = 1; sb.HEV_Q.push(e); } } };
  sb.monthly = function () { sb.monthlyStock(); };
  sb.yearly = function () { if (sb.G.y >= 1910) sb.G.flags.endLost = 1; };
  sb.G = { era: 'rift', y: 1894, m: 1, cities, ret: [], flags: {}, hev: {}, p: { heroId: 'yisunsin', city: 'hanyang', sta: 50, st: { hp: 100 }, fame: 0, money: 0, battles: 0, techs: [], army: { raw: 0 } } };
  vm.createContext(sb);
  for (const f of ['yss1213_data.js', 'yss1213/ko.js', 'yss1213.js']) vm.runInContext(fs.readFileSync(path.join(WEB, f), 'utf8'), sb, { filename: f });
  return { sb, said, evRun, cities };
}

async function play(mode) {
  const { sb, said, cities } = makeCtx(mode);
  const Y = sb.YSS1213; const g = () => sb.G.yss;
  const evSeen = [];
  for (let y = 1894; y <= 1910; y++) for (let m = (y === 1894 ? 2 : 1); m <= 12; m++) {
    if (m === 1) { sb.G.y = y; sb.G.m = 1; sb.yearly(); }
    sb.G.y = y; sb.G.m = m;
    if (mode === 'pass') {   // 조건을 다 채우는 판
      const p = sb.G.p; p.sta = 100; p.fame += 400; p.money += 4000; p.battles += 3;
      for (let k = 0; k < 2; k++) { const t = sb.TECHS.find(t => !p.techs.includes(t.id)); if (t) p.techs.push(t.id); }
      Object.values(cities).forEach(c => c.owner = 'player');
      const q = g() && g().main && sb.YSS1213_DATA.q.find(x => x.id === g().main); if (q && q.g && q.g.city) p.city = q.g.city;
    }
    sb.monthly();
    while (sb.HEV_Q.length) evSeen.push(sb.HEV_Q.shift().id);   // runEvents
    let guard = 0; while (g() && g().pend.length && guard++ < 50) await Y.pump();
    while (sb.HEV_Q.length) evSeen.push(sb.HEV_Q.shift().id);
    if (sb.G.ended) break;
  }
  return { sb, said, g: g(), evSeen };
}

(async () => {
  const D = JSON.parse(fs.readFileSync(path.join(WEB, 'yss1213_data.js'), 'utf8').replace(/^[^]*?window\.YSS1213_DATA=/, '').replace(/;\s*$/, ''));
  ok(D.q.length === 100 && D.q.every((q, i) => q.id === 'yi_' + String(i + 1).padStart(3, '0')), '퀘스트 100개, 차례대로');
  ok(D.q.every((q, i) => !i || q.y * 12 + q.m >= D.q[i - 1].y * 12 + D.q[i - 1].m), '날짜 차례');
  ok(D.q.every(q => q.img === q.id), '그림 100자리 (퀘스트마다 한 장)');
  const prompts = JSON.parse(fs.readFileSync(path.join(__dirname, 'yi_sun_sin_image_prompts_100.json'), 'utf8')).prompts;
  ok(prompts.length === 100 && prompts.every((p, i) => p.id === D.q[i].id && /^16:9 handmade carved and painted wooden miniature diorama/.test(p.prompt)), '그림 프롬프트 100개가 퀘스트와 맞음');

  // 글 키
  const ko = JSON.parse(fs.readFileSync(path.join(__dirname, 'tx_ko.json'), 'utf8'));
  const need = [];
  for (const q of D.q) {
    need.push(`q.${q.id}.t`, `q.${q.id}.d`);
    (q.dlg || []).forEach((_, k) => need.push(`q.${q.id}.dlg${k}`));
    (q.ch || []).forEach((_, k) => need.push(`q.${q.id}.c${k}`));
    if (q.type === 'battle' || q.type === 'main_quest') need.push(`q.${q.id}.ok`, `q.${q.id}.ng`);
    (q.end || []).forEach(k => need.push(`q.${q.id}.end.${k}`, `ui.end.${k}`));
    (q.bt || []).forEach(f => need.push(`q.${q.id}.bt.${f}`));
    if (q.foe) need.push('en.' + q.foe[0]);
  }
  const miss = need.filter(k => !ko[k]);
  ok(!miss.length, '한국어 글 키 모두 있음 ' + miss.slice(0, 5).join(','));
  // 언어 파일: 같은 키
  const kos = Object.keys(ko).filter(k => !k.startsWith('item.')).sort().join('|');
  for (const L of D.langs) {
    const sb = { window: {} }; sb.window = sb; vm.createContext(sb);
    vm.runInContext(fs.readFileSync(path.join(WEB, 'yss1213', L + '.js'), 'utf8'), sb);
    ok(Object.keys(sb.YSS1213_TX[L]).sort().join('|') === kos, `글 파일 ${L} 키 ${Object.keys(sb.YSS1213_TX[L]).length}`);
  }

  // 판 1: 조건을 다 채움
  const A = await play('pass');
  const heads = D.q.map(q => A.said.findIndex(s => s.startsWith(`【${q.y}.${q.m} · ${ko['q.' + q.id + '.t']}】`) || s.includes(`· ${ko['q.' + q.id + '.t']} ·`)));
  ok(heads.every(i => i >= 0), '100개 모두 보임 ' + D.q.filter((q, i) => heads[i] < 0).map(q => q.id).slice(0, 5).join(','));
  ok(Object.keys(A.g.res).length === 9 && Object.values(A.g.res).every(v => v === 'ok'), '구국 과제 9개 모두 넘김 ' + JSON.stringify(A.g.res));
  ok(['yss_yunhs', 'yss_jyy', 'yss_namjh'].every(id => A.sb.G.ret.some(r => r.id === id)), '윤희순·정약용·남자현 합류');
  ok(A.sb.G.p.army.raw >= 200, '의병 200 합류');
  ok(!['eulmi', 'agwan', 'ruso', 'eulsa', 'haeijeok'].some(e => A.evSeen.includes(e)), '넘긴 과제의 역사 사건은 일어나지 않음 ' + A.evSeen.join(','));
  ok(A.evSeen.includes('harbin'), '연결 안 된 사건(하얼빈)은 그대로');
  ok(A.g.ended === 'true' && A.sb.G.ended && A.sb.G.ended.cont === true, '진엔딩, 계속하기 있음');
  ok(!A.sb.G.flags.endLost, '1910 국권 상실이 막힘');
  ok(A.g.diary.length >= 90, '난중일기 ' + A.g.diary.length);

  // 판 2: 아무것도 못 함
  const B = await play('fail');
  ok(Object.values(B.g.res).length === 9 && Object.values(B.g.res).every(v => v === 'ng'), '구국 과제 9개 모두 놓침');
  ok(['eulmi', 'agwan', 'ruso', 'eulsa', 'haeijeok'].every(e => B.evSeen.includes(e)), '놓친 과제의 역사 사건은 일어남 ' + B.evSeen.join(','));
  const ie = B.evSeen.indexOf('eulmi');
  ok(ie >= 0, '을미사변은 과제가 끝난 뒤에 일어남');
  ok(B.g.ended === 'fail' && B.sb.G.ended && !B.sb.G.ended.cont, '실패 엔딩, 계속하기 없음');
  ok(B.said.some(s => s.includes(ko['ui.ambush'])), '추적 10 → 추적자 매복');

  // 이순신이 아니면 아무 일도 안 함
  const C = makeCtx('pass'); C.sb.G.p.heroId = 'nami'; C.sb.monthly();
  ok(!C.sb.G.yss && !C.said.length, '다른 영웅 판에서는 꺼짐');

  // 언어: 번역이 없는 언어(ja)는 영어 글 파일을 읽고, 영어판은 영어 파일 하나만 읽는다
  for (const [L, want] of [['ja', ['en']], ['en', ['en']], ['ko', []]]) {
    const D2 = makeCtx('pass'), got = [];
    D2.sb.window.LANG = L; D2.sb.LANG = L; D2.sb.document.head.appendChild = el => got.push(String(el.src || '').replace(/^yss1213\/|\.js.*$/g, ''));
    D2.sb.monthly();
    ok(got.join(',') === want.join(','), `${L} 판 글 파일: ${got.join(',') || '없음'}`);
  }
  console.log(fails ? `실패 ${fails}` : '모두 통과');
  process.exit(fails ? 1 : 0);
})();
