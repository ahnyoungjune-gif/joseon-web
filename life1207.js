/* ==== life1207.js (12/07 사용자): 미니게임 2차 — 주막 손님 정보 · 공방 생산 · 직접 생산 건물
   주막: 「손님 골라 이야기」 — 손님(보부상·아전·떠돌이 무사·기생·말판꾼·탁발승)마다 말투·믿을 만함·술값·잘 아는 소문이 다르다.
         다가가는 법(술 사기=매력 · 말로 구슬리기=화술 · 엽전 찔러주기=돈)마다 성공률. 얻는 정보는 기존 rumor()(민원·시세·세도가·임금·전쟁 소문)에서 나오고,
         민원 소문이면 의뢰 게시판에 이어진다. 믿을 만함이 낮으면 반신반의한 이야기(쓸모 적은 소문)로 바뀔 수 있다.
   생산: 아래 BUILD_GAMES 표의 건물에서 직접 하는 일(일·제작·캐기·감독)마다 공통 미니게임(연타·타이밍·반응·순서)을 먼저 한다.
         점수 → 결과 배율 PROD_MIN~PROD_MAX(돈·짐·발명품 늘어난 만큼에만 곱함). 「건너뛰기」 = 배율 1(기존 판정).
         공방·자택 「제조」는 창을 열 때가 아니라 만들기 버튼을 누를 때 한다. 가신에게 맡긴 일(위임)은 미니게임 없이 그대로.
   minigame1207.js · mgtext2_1207.js 뒤에 불러야 한다. */
(function () {
'use strict';
const MG = () => window.Minigame1207;
const L = (k, o) => (MG() ? MG().L(k, o) : k);

/* ---------- 상수표 ---------- */
const TAVERN_STA = 5;   // 12/08 외부 검토 1-4(설계7): 0 이면 지쳐도 소문을 무한히 모음 → TAVERN_DAY_STA 와 같게
const TAVERN_DAYS = 1, TAVERN_DAY_STA = 5;
const PATRONS_SHOWN = 3;
const RUMOR_TRIES = 6;
const PERSONAS = [
  { id: 'peddler',   trust: 0.8,  fee: 10, pref: ['money', 'tip'] },
  { id: 'clerk',     trust: 0.75, fee: 30, pref: ['issue', 'power'] },
  { id: 'swordsman', trust: 0.6,  fee: 15, pref: ['war', 'tip', 'self'] },
  { id: 'gisaeng',   trust: 0.85, fee: 40, pref: ['power', 'king'] },
  { id: 'gambler',   trust: 0.4,  fee: 5,  pref: ['tip', 'money'] },
  { id: 'monk',      trust: 0.9,  fee: 0,  pref: ['issue', 'war'] }
];
const APPROACHES = [
  { id: 'drink', base: 0.45, stat: 'cha', per: 1 / 200, feeMult: 1 },
  { id: 'talk',  base: 0.3,  stat: 'spe', per: 1 / 150, feeMult: 0 },
  { id: 'bribe', base: 0.9,  stat: null,  per: 0,       feeMult: 2, feeMin: 20 }
];
const SUCCESS_MAX = 0.97;
const TRUST_HI = 0.8, TRUST_LO = 0.55;
const TAVERN_GROW = { spe: 0.6, cha: 0.2 };
const MET_MAX = 30;
const PCT = 100;

const PROD_MIN = 0.8, PROD_MAX = 1.4;
const PROD_STA_NEED = 10;
const INTRO_MS = 700;
const ARM_TTL_MS = 20000;
const GAME_CFG = {
  mash:  { seconds: 5, target: 48 },
  bar:   { rounds: 2, speed: 0.9, zoneW: 0.17 },
  react: { rounds: 2, windowMs: 480 },
  seq:   { seconds: 10 }
};
// 건물 → 미니게임 종류 · 순서형이면 단계 글 키
const BUILD_GAMES = {
  market: { kind: 'mash' }, port: { kind: 'mash' }, smith: { kind: 'mash' }, station: { kind: 'mash' }, foodhub: { kind: 'mash' }, sawmill: { kind: 'mash' },
  tavern: { kind: 'react' }, missile: { kind: 'react' }, cctv: { kind: 'react' },
  cloth: { kind: 'bar' }, hunt: { kind: 'bar' }, power: { kind: 'bar' }, lumbercamp: { kind: 'bar' }, forestry: { kind: 'bar' },
  workshop: { kind: 'bar', craft: true }, home: { kind: 'bar', craft: true },
  pharmacy: { kind: 'seq', steps: ['ph1', 'ph2', 'ph3', 'ph4'] },
  factory: { kind: 'seq', steps: ['ps1', 'ps2', 'ps3', 'ps4'] }, airfield: { kind: 'seq', steps: ['ps1', 'ps2', 'ps3', 'ps4'] }
};
const KIND_LABEL = { mash: 'pk_mash', bar: 'pk_bar', react: 'pk_react', seq: 'pk_seq' };
// 기존 직접 생산 버튼 이름 (game.js · game_xx.js 18개 언어에서 뽑음: 일·약초 캐기·제조·공장 감독) — memo1123 이 행동 함수를 먼저 감싸 함수 본문으로는 못 가려서 이름으로 찾는다
const PROD_LABELS = new Set(["짐꾼 일","주막 허드렛일","약초 손질 일","제조","풀무질 일","하역 일","나무하기","약초 캐기","소규모 제작","공장 감독 (상업+)","عمل الحِمالة","أعمال الحانة","عمل فرز الأعشاب","الحرفة","العمل على المنفاخ","عمل الرصيف","احتطب","اجمع الأعشاب","صنع على نطاق صغير","أشرِف على المصنع (التجارة+)","Trägerarbeit","Arbeit in der Schenke","Kräutersortieren","Handwerk","Arbeit am Blasebalg","Arbeit am Kai","Holz hacken","Kräuter sammeln","Kleinfertigung","Die Fabrik beaufsichtigen (Handel+)","Porter work","Tavern chores","Herb-sorting work","Crafting","Bellows work","Dock work","Chop wood","Gather herbs","Small-scale crafting","Supervise the factory (commerce+)","Trabajo de porteador","Tareas de la taberna","Trabajo de clasificar hierbas","Artesanía","Trabajo con el fuelle","Trabajo en el muelle","Cortar leña","Recoger hierbas","Fabricación a pequeña escala","Supervisar la fábrica (comercio+)","Travail de porteur","Corvées de la taverne","Tri des herbes","Artisanat","Travail au soufflet","Travail au quai","Couper du bois","Cueillir des herbes","Petite fabrication","Superviser l'usine (commerce+)","Kerja kuli","Pekerjaan kedai","Kerja memilah ramuan","Kerajinan","Kerja pompa udara","Kerja di dermaga","Menebang kayu","Mengumpulkan ramuan","Kerajinan skala kecil","Mengawasi pabrik (perdagangan+)","Lavoro da facchino","Faccende alla locanda","Lavoro di selezione delle erbe","Artigianato","Lavoro al mantice","Lavoro al molo","Taglia legna","Raccogli erbe","Artigianato su piccola scala","Supervisiona la fabbrica (commercio+)","荷運びの仕事","酒幕の雑用","薬草の下ごしらえの仕事","製造","ふいご押しの仕事","荷揚げの仕事","薪取り","薬草採り","小規模製作","工場の監督（商業+）","Praca tragarza","Prace w karczmie","Praca przy sortowaniu ziół","Rzemiosło","Praca przy miechach","Praca w dokach","Rąb drewno","Zbieraj zioła","Drobne rzemiosło","Nadzoruj fabrykę (handel+)","Trabalho de carregador","Tarefas da taberna","Trabalho de separar ervas","Artesanato","Trabalho no fole","Trabalho no cais","Cortar lenha","Colher ervas","Fabricação em pequena escala","Supervisionar a fábrica (comércio+)","Работа носильщика","Работа в трактире","Сортировка трав","Ремесло","Работа у мехов","Работа в порту","Рубить дрова","Собирать травы","Мелкое производство","Надзирать за фабрикой (торговля+)","งานแบกหาม","งานจิปาถะในโรงเตี๊ยม","งานคัดแยกสมุนไพร","งานช่าง","งานสูบลม","งานท่าเรือ","ตัดฟืน","เก็บสมุนไพร","งานช่างขนาดเล็ก","ควบคุมโรงงาน (การค้า+)","Hamallık işi","Meyhane işleri","Ot ayıklama işi","Zanaat","Körük işi","Rıhtım işi","Odun kes","Ot topla","Küçük ölçekli zanaat","Fabrikayı denetle (ticaret+)","Робота носія","Справи в корчмі","Робота з сортування трав","Робота біля міхів","Робота в порту","Рубати дрова","Збирати трави","Дрібне ремесло","Наглядати за фабрикою (торгівля+)","Làm phu khuân vác","Việc vặt ở quán","Làm việc phân loại thuốc","Chế tác","Làm việc kéo bễ","Làm việc ở bến","Chặt củi","Hái thuốc","Chế tác nhỏ","Giám sát nhà máy (buôn bán+)","挑夫活","酒幕打杂","整理草药的活","制造","拉风箱的活","装卸活","砍柴","采草药","小规模制作","监督工厂（商业+）","酒幕打雜","整理草藥的活","拉風箱的活","裝卸活","採草藥","監督工廠（商業+）"]);
// 다른 모듈이 더한 「… 일」 버튼(비행장·발전소·물류 등)은 한국어 이름 끝 「 일」로 찾는다
const EXTRA_WORK_BLD = ['airfield', 'missile', 'cctv', 'power', 'foodhub', 'lumbercamp', 'sawmill', 'forestry', 'factory', 'station', 'smith', 'cloth'];
// 외국어판: 같은 건물들에서 18개 언어 「일·작업」 낱말로 찾는다 (그 모듈들의 글표가 언어마다 따로라 이름을 미리 뽑을 수 없다)
const EXTRA_WORK_RE = / 일( \(|$)|\b(work|job|shift|duty|trabajo|trabalho|arbeit|dienst|travail|lavoro|turno|praca|kerja|tugas)\b|仕事|勤務|工作|作業|работа|робота|служба|việc|iş|görev|งาน|عمل|مناوبة/i;
// 생산이 아닌 행동(쉬기·대화·사냥·노름 등)은 미니게임을 붙이지 않는다 — 함수 본문 낱말로 거른다
const NOT_PROD = ['talk(', 'rest(', 'recruitWin', 'steal(', 'extort', 'con(', 'gambleWin', 'heal(', 'train', 'spar', 'read', 'familyWin', 'claimThrone', 'issuesWin', 'boardWin', 'guardWin', 'rumorRes', 'pelterWin', 'tradeWin', 'caravanWin', 'shopWin', 'medWin', 'commissionWin', 'crewWin', 'buyShop', 'buyHome', 'saveWin', 'mgr', 'invest', 'Invest'];

/* ---------- 도우미 ---------- */
const P = () => (typeof G !== 'undefined' && G ? G.p : null);
const stat = k => { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } };
const clamp01 = v => Math.max(0, Math.min(1, v));
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const bName = id => { try { return (typeof BUILD !== 'undefined' && BUILD[id] && BUILD[id].n) || id; } catch (e) { return id; } };

/* ---------- 주막 손님 ---------- */
function trustWord(t) { return L(t >= TRUST_HI ? 'tr_hi' : t >= TRUST_LO ? 'tr_mid' : 'tr_lo'); }
function apFee(ap, pe) { return ap.feeMult ? Math.max(ap.feeMin || 0, pe.fee * ap.feeMult) : 0; }
function apRate(ap) { return Math.min(SUCCESS_MAX, ap.base + (ap.stat ? stat(ap.stat) * ap.per : 0)); }
async function tavernTalk(c) {
  const p = P(); if (!p || !MG() || !c) return;
  if (typeof useDay === 'function' && !(await useDay(TAVERN_STA))) return;
  const npcs = [];
  const pool = PERSONAS.slice().sort(() => Math.random() - 0.5).slice(0, PATRONS_SHOWN);
  for (const pe of pool) { let npc = null; try { npc = typeof makeNpc === 'function' ? makeNpc(c) : null; } catch (e) { npc = null; } npcs.push({ pe, npc: npc || { n: L('pe_' + pe.id), job: '', seed: 1, sex: 'm', age: 40 } }); }
  const s = MG().session({ title: L('tv_title'), opp: 'patron' });
  let pi = null, ai = null;
  if (s) {
    pi = await MG().choice(s, { text: L('tv_pick'), options: npcs.map(x => ({ label: L('pe_' + x.pe.id) + (x.npc.n ? ' · ' + x.npc.n : ''), desc: L('tv_pe_d', { t: trustWord(x.pe.trust), c: x.pe.fee }) })), scene: 'tavern', faces: npcs.map(x => x.pe.id) });
    if (pi !== null) {
      const pe = npcs[pi].pe;
      ai = await MG().choice(s, { text: L('tv_how'), options: APPROACHES.map(ap => ({ label: L('ap_' + ap.id, { c: apFee(ap, pe) }), desc: L('tv_rate', { p: Math.round(apRate(ap) * PCT) }) })) });
    }
    s.close();
  }
  if (pi === null) pi = 0;
  const { pe, npc } = npcs[pi];
  if (ai === null) ai = APPROACHES.reduce((b, ap, i) => (apRate(ap) > apRate(APPROACHES[b]) && (p.money || 0) >= apFee(ap, pe) ? i : b), 1);
  const ap = APPROACHES[ai], fee = apFee(ap, pe);
  const who = { n: `${npc.n}${npc.job ? ' (' + npc.job + ')' : ''}`, seed: npc.seed, sex: npc.sex, age: npc.age, job: npc.job, jobKey: npc.jobKey, pc1207: 1 };
  if ((p.money || 0) < fee) { await say(L('no_money', { c: fee })); return; }
  p.money -= fee;
  if (Math.random() < apRate(ap)) {
    let r = null;
    for (let k = 0; k < RUMOR_TRIES; k++) { try { r = typeof rumor === 'function' ? rumor(c, npc) : null; } catch (e) { r = null; } if (!r || pe.pref.includes(r[1])) break; }
    if (r && Math.random() > pe.trust && r[1] !== 'tip') { try { const alt = rumor(c, npc); if (alt) r = alt; } catch (e) {} r = [L('tv_vague') + ' ' + r[0], 'tip']; }
    if (r) {
      await say(L('sp_' + pe.id) + r[0], who);
      if (r[1] === 'issue') await say(L('tv_board'));
    } else await say(L('tv_fail'), who);
    if (G.met && npc.n) { if (G.met.length >= MET_MAX) G.met.shift(); G.met.push(npc); }
  } else await say(L('tv_fail'), who);
  if (typeof grow === 'function') for (const k in TAVERN_GROW) grow(k, TAVERN_GROW[k]);
  if (typeof spend === 'function') await spend(TAVERN_DAYS, TAVERN_DAY_STA);
}

/* ---------- 생산 미니게임 ---------- */
async function prodGame(bid, tg) {
  const cfg = BUILD_GAMES[bid] || { kind: 'bar' };
  if (!MG()) return null;
  const s = MG().session({ title: L('pd_title', { b: bName(bid) }), skip: false }); if (!s) return null;   /* 12/10 오너: 건너뛰기 없음, 미니게임을 거쳐야만 생산 */
  const head = el => { const d = document.createElement('div'); d.style.cssText = 'font-size:13px;opacity:.85;margin:4px 0'; d.textContent = el; return d; };
  s.body.appendChild(head(L(KIND_LABEL[cfg.kind]) + ' · ' + L('pd_ins')));
  await MG().wait(INTRO_MS);
  let sc = null;
  const G2 = GAME_CFG[cfg.kind];
  const scn = 'pd_' + bid;   // 종목 무대(설계7 12/08, mgscene1208.js): 건물별 손동작 화면 — 그림 없으면 옛 화면
  if (cfg.kind === 'mash') sc = await MG().mash(s, { label: L(KIND_LABEL.mash), seconds: G2.seconds, target: G2.target, scene: scn });
  else if (cfg.kind === 'react') sc = await MG().reaction(s, { label: L(KIND_LABEL.react), rounds: G2.rounds, windowMs: G2.windowMs, scene: scn });
  else if (cfg.kind === 'seq') sc = await MG().sequence(s, { label: L(KIND_LABEL.seq), ins: L('pd_seq_ins'), steps: (cfg.steps || []).map(k => L(k)), seconds: G2.seconds, scene: scn });
  else sc = await MG().timingBar(s, { label: L(KIND_LABEL.bar), rounds: G2.rounds, speed: G2.speed, zoneW: G2.zoneW, scene: scn });
  const vsr = MG().vsTake ? MG().vsTake(s) : null;   /* 12/08 §7(사용자 확정): 대장간처럼 상대와 겨루는 일은 지면 그 일 실패(보상 없음) */
  let labor = 1; try { const B = window.Contest1207 && Contest1207.bonus ? Contest1207.bonus(P().city) : null; if (B && B.labor > 0) labor = B.labor; } catch (e) {}   // 12/08 외부 검토 R-14(설계7): 민속 대회 열기 노동 ×1.1
  const lost = !!(vsr && !vsr.win);
  const mult = tg ? (lost || sc === null ? 0 : (sc >= 0.7 ? 1.0 : sc >= 0.4 ? 0.8 : 0.5)) : (lost ? 0 : (sc === null ? 1 : PROD_MIN + (PROD_MAX - PROD_MIN) * sc) * labor);   // 공방 제조(목표 N개): 잘함 100% · 보통 80% · 못함 50%, 목표를 넘지 않음
  const tgE = tg ? tg.n * mult : 0, tgM = tg ? (mult > 0 ? Math.floor(tgE + 1e-9) + (Math.random() < (tgE - Math.floor(tgE + 1e-9)) ? 1 : 0) : 0) : 0;   // 소수 개수는 확률로: 0.5개 = 50% 확률로 1개, 아니면 0개 (재료는 이미 나감)
  LAST_TGM = tg ? tgM : null;
  const GR = (typeof LANG !== 'undefined' && LANG !== 'ko') ? ['Poor', 'Fair', 'Great'] : ['못함', '보통', '잘함'], grade = sc === null ? '' : GR[sc >= 0.7 ? 2 : sc >= 0.4 ? 1 : 0] + ' · ';
  if (sc !== null) await MG().result(s, { head: lost ? L('pd_lost') : grade + L('pts', { s: Math.round(sc * PCT) }), lines: [lost ? L('pd_lost_d') : (tg ? ((typeof LANG !== 'undefined' && LANG !== 'ko') ? ('Target ' + tg.n + ' → ' + tgM + ' made (' + Math.round(mult * 100) + '%)') : ('목표 ' + tg.n + '개 중 ' + tgM + '개 (효율 ' + Math.round(mult * 100) + '%)')) : L('pd_res', { m: mult.toFixed(2) }))] });
  s.close();
  return mult;
}
// spend 가로채기: 무장(arm)된 뒤 첫 spend 때, 그 사이 늘어난 돈·짐·발명품에 배율을 곱한다
let ARM = null, LAST_TGM = null;
function snap() { const p = P(); return { money: p.money || 0, goods: Object.assign({}, p.goods || {}), prods: Object.assign({}, p.prods || {}) }; }
function arm(mult) { ARM = { mult, tgM: LAST_TGM, s: snap(), at: performance.now() }; LAST_TGM = null; }
function applyArm() {
  const a = ARM; ARM = null;
  const p = P(); if (!a || !p || (a.mult === 1 && a.tgM == null) || performance.now() - a.at > ARM_TTL_MS) return;
  const adj = (obj, base) => { for (const k of Object.keys(obj || {})) { const d = (obj[k] || 0) - (base[k] || 0); if (d > 0) { const nv = (a.tgM != null && obj === p.prods) ? (base[k] || 0) + Math.min(d, a.tgM) : (a.mult === 0 ? (base[k] || 0) : Math.max((base[k] || 0) + 1, Math.round((base[k] || 0) + d * a.mult))); obj[k] = nv; } } };
  adj(p.goods, a.s.goods); adj(p.prods, a.s.prods);
  const dm = (p.money || 0) - a.s.money; if (dm > 0) p.money = a.mult === 0 ? a.s.money : a.s.money + Math.max(1, Math.round(dm * a.mult));
  if (G.news) G.news.push(L('pd_bonus', { m: a.mult.toFixed(2) }));
}
function installSpend() {
  if (typeof spend !== 'function' || spend.__lf1207) return false;
  const _sp = spend;
  const w = async function () { try { if (ARM) applyArm(); } catch (e) {} return _sp.apply(this, arguments); };
  w.__lf1207 = true; spend = w; return true;
}
function isProd(a, bid) {
  if (!a || !a.day || a.__mg1207 || a.__lf1207) return false;
  if (!BUILD_GAMES[bid]) return false;
  if (bid === 'hunt' && typeof hunt === 'function' && a.fn === hunt) return false;
  if (BUILD_GAMES[bid].craft) return false;
  const l = String(a.l || '');
  if (PROD_LABELS.has(l)) return true;
  if (EXTRA_WORK_BLD.includes(bid) && EXTRA_WORK_RE.test(l)) return true;
  const src = String(a.fn || '');
  return !src.includes('_m23') && /\bwork\(|herb/.test(src) && !NOT_PROD.some(t => src.includes(t));
}
function wrapAct(a, bid) {
  const fn = a.fn;
  a.fn = async function () {
    const p = P();
    if (!p || (typeof UI !== 'undefined' && UI && UI.delegate) || (p.sta || 0) < PROD_STA_NEED) return fn.apply(this, arguments);
    const mult = await prodGame(bid);
    if (mult === null) return;   // 미니게임을 못 했으면 생산 없음(건너뛰기 없음)
    arm(mult);
    try { return await fn.apply(this, arguments); } finally { ARM = null; }
  };
  a.__lf1207 = true;
}


/* ---------- 공방 제조: 만들 개수(목표) 정하기 — 12/10 오너: 먼저 개수를 정하고 미니게임, 성과가 나쁘면 목표보다 적게 나온다 ---------- */
function pickCount(t, nmax) {
  return new Promise(res => {
    const ko = (typeof LANG === 'undefined' || LANG === 'ko'); let n = nmax; const cost = t && t.prod ? t.prod.cost : 0;
    const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:9700;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center';
    const bx = document.createElement('div'); bx.style.cssText = 'background:#f3e7c9;border:3px solid #8a4b2a;border-radius:12px;padding:18px 22px;min-width:300px;max-width:92vw;font-size:18px;color:#2b1d10;text-align:center';
    ov.appendChild(bx); document.body.appendChild(ov);
    const bs = 'font-size:20px;padding:8px 22px;margin:4px;border:2px solid #7a5a2a;border-radius:8px;background:#f0d9a4;cursor:pointer;font-family:inherit';
    const draw = () => {
      bx.innerHTML = '<div style="font-weight:bold;font-size:21px;margin-bottom:8px">' + (ko ? '몇 개를 목표로 만들까?' : 'How many to make?') + '</div>'
        + '<div style="margin:8px 0"><b>' + (t && t.prod ? t.prod.n : '') + '</b></div>'
        + '<div style="margin:10px 0"><button id="pm" style="' + bs + '">−</button><span style="display:inline-block;min-width:70px;font-size:28px;font-weight:bold">' + n + '</span><button id="pp" style="' + bs + '">+</button></div>'
        + '<div style="font-size:15px;opacity:.85;margin-bottom:10px">' + (ko ? '재료비 ' + (cost * n) + '냥은 목표 개수 기준으로 먼저 나간다. 미니게임을 못하면 목표보다 적게 나온다(잘함 100% · 보통 80% · 못함 50%).' : 'Material cost is paid for the target. Poor play yields fewer (Great 100% · Fair 80% · Poor 50%).') + '</div>'
        + '<div style="display:flex;justify-content:space-between"><button id="cn" style="' + bs + '">' + (ko ? '취소' : 'Cancel') + '</button><button id="ok" style="' + bs + ';background:#e8b84a;font-weight:bold">' + (ko ? '미니게임 시작' : 'Start') + '</button></div>';
      bx.querySelector('#pm').onclick = () => { n = Math.max(1, n - 1); draw(); };
      bx.querySelector('#pp').onclick = () => { n = Math.min(nmax, n + 1); draw(); };
      bx.querySelector('#cn').onclick = () => { ov.remove(); res(0); };
      bx.querySelector('#ok').onclick = () => { ov.remove(); res(n); };
    };
    draw();
  });
}
/* ---------- 공방 · 자택 제조: 만들기 버튼을 누를 때 ---------- */
let CRAFT = null, passThrough = false;
function installCraft() {
  if (typeof craftWin !== 'function' || craftWin.__lf1207) return false;
  const _cw = craftWin;
  const w = function (c, home) { const r = _cw.apply(this, arguments); try { const wn = document.getElementById('win'); CRAFT = wn ? { title: wn.dataset.title, bid: home ? 'home' : 'workshop' } : null; } catch (e) {} return r; };
  w.__lf1207 = true; craftWin = w;
  document.addEventListener('click', async e => {
    if (passThrough || !CRAFT) return;
    const b = e.target && e.target.closest ? e.target.closest('[data-c]') : null;
    const wn = document.getElementById('win');
    if (!b || !wn || !wn.contains(b) || wn.dataset.title !== CRAFT.title || b.disabled) return;
    const p = P(); if (!p || (p.sta || 0) < PROD_STA_NEED || (typeof UI !== 'undefined' && UI && UI.busy)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    const home = CRAFT.bid === 'home', tt = (typeof TECH !== 'undefined') ? TECH[b.dataset.c] : null;
    const nmax = (tt && typeof craftK === 'function' && typeof craftN === 'function') ? craftK(tt, craftN(home)) : 1;
    const N = await pickCount(tt, nmax); if (!N) return;
    const mult = await prodGame(CRAFT.bid, { n: N });
    if (mult === null) return;
    arm(mult);
    const _ck = craftK; try { craftK = function () { return N; }; passThrough = true; b.click(); } finally { passThrough = false; craftK = _ck; }

  }, true);
  return true;
}

/* ---------- 메뉴 ---------- */
function installMenu() {
  if (typeof bActions !== 'function' || bActions.__lf1207) return false;
  const _ba = bActions;
  const w = function (id, c) {
    const A = _ba.apply(this, arguments) || [];
    try {
      if (!G || !G.p) return A;
      for (const a of A) if (isProd(a, id)) wrapAct(a, id);
      if (id === 'tavern') A.unshift({ l: L('tv_btn'), fn: () => tavernTalk(c), day: 1, __lf1207: true });
    } catch (e) { console.warn('[life1207]', e); }
    return A;
  };
  w.__lf1207 = true; bActions = w; return true;
}
/* ---------- 사냥 × 생물 숫자층(설계3 BioLayer1207) ----------
   사냥터 「사냥」이 짐승을 고를 때(game.js hunt 의 pick 표: 토끼·여우·사슴·멧돼지·곰·범 순서) 지금 고을의 실제 개체 수 비율로 고르고,
   잡으면 그 종류의 생물 하나를 take(고을, id, 1) 로 숫자에서 뺀다. 숫자층이 없거나 이 고을에 그런 짐승이 없으면 예전처럼 무작위. */
const HUNT_CATS = [/rabbit|hare$/i, /fox$/i, /deer$|^roe|elk$|chital|damadama|muntjac|moose|wapiti/i, /boar$|warthog|^sus/i, /bear$/i, /tiger$|leopard$/i];
const HUNT_TAKE = 1;
let HUNT_ARM = null;
function huntPlan() {
  try {
    const B = window.BioLayer1207, p = P(); if (!B || !p || !p.city) return null;
    const c = B.cell(p.city); if (!c || !c.species) return null;
    const cats = HUNT_CATS.map(re => c.species.filter(e => e.n > 0 && re.test(e.id)));
    const tot = cats.map(a => a.reduce((s, e) => s + e.n, 0)), sum = tot.reduce((a, b) => a + b, 0);
    if (!sum) return null;
    let r = Math.random() * sum, ci = 0; for (; ci < tot.length; ci++) { r -= tot[ci]; if (r <= 0) break; }
    ci = Math.min(ci, tot.length - 1);
    const sp = cats[ci]; let r2 = Math.random() * tot[ci], id = sp[0].id; for (const e of sp) { r2 -= e.n; if (r2 <= 0) { id = e.id; break; } }
    return { ci, id, city: p.city };
  } catch (e) { return null; }
}
// game.js 의 pick 은 const 라 감쌀 수 없다 → hunt 안의 useDay 가 통과된 바로 다음 Math.random 한 번(= 짐승 고르기)만 고른 칸으로 돌려준다
function armRandom(ci) {
  const orig = Math.random; let done = false;
  Math.random = function () { if (done) return orig(); done = true; Math.random = orig; if (HUNT_ARM) HUNT_ARM.used = true; return (ci + 0.5) / HUNT_CATS.length; };
  return () => { if (!done) Math.random = orig; };
}
function installHunt() {
  if (typeof hunt !== 'function' || hunt.__lf1207 || typeof useDay !== 'function') return false;
  const _ud = useDay;
  const uw = async function () { const r = await _ud.apply(this, arguments); if (r && HUNT_ARM && !HUNT_ARM.undo) HUNT_ARM.undo = armRandom(HUNT_ARM.ci); return r; };
  uw.__lf1207 = true; useDay = uw;
  const _h = hunt;
  const hw = async function () {
    const p = P(); const plan = huntPlan(); const g0 = p ? JSON.stringify(p.goods || {}) : '', m0 = p ? p.money : 0;
    HUNT_ARM = plan ? Object.assign({ used: false, undo: null }, plan) : null;
    try { return await _h.apply(this, arguments); }
    finally {
      const a2 = HUNT_ARM; HUNT_ARM = null;
      try { if (a2 && a2.undo) a2.undo(); } catch (e) {}
      try { if (a2 && a2.used && p && (JSON.stringify(p.goods || {}) !== g0 || p.money > m0)) window.BioLayer1207.take(a2.city, a2.id, HUNT_TAKE); } catch (e) {}
    }
  };
  hw.__lf1207 = true; hunt = hw; return true;
}

function install() { const a = installMenu(), b = installSpend(), d = installCraft(); installHunt(); return a && b && d; }

window.Life1207 = { tavernTalk, prodGame, BUILD_GAMES, PERSONAS, APPROACHES, arm, isProd, huntPlan };
if (!install()) window.addEventListener('load', install);
})();
