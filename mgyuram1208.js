/* ==== mgyuram1208.js — 놀이판(gamble) 메뉴의 「승경도」·「투호」
   12/11 공통 12절 5단계: 「팔도 유람 말판」을 진짜 승경도 놀이로(오너 확정 A7-1, 승경도_설계서.md). 투호는 그대로.
   - 규칙·윤목·순위는 seunggyeong1211.js(window.SG1211) — 시드 하나로 같은 판. 이 파일은 판 그림·차례 진행·참가비 정산.
   - 싱글: 나 + AI 3 네 자리 고정, 참가비 10·30·50냥(상한 50), 1등만 판돈 참가비 × 4, 모두 사약이면 무승부·참가비 돌려줌, 하루 1판.
     AI 실력 = 참가비(10 하수 · 30 중수 · 50 고수, 탄핵 고르기만 다름). AI 이름 = 공통 E2 세 사람.
   - 판 안 「공」은 순위 가르기에만(냥으로 안 바꿈). 실물 상 대상 아님(확정 12/11).
   - 새 글은 ko·en, 나머지 24칸은 en 임시(P2). 이모지·괄호 없음. 소리는 게임 소리 설정을 따르는 합성음 자리만(시험은 소리 0). */
(function () {
'use strict';
const MG = () => window.Minigame1207;
const SG = () => window.SG1211;
const NPC = () => window.AINpc1211;
const L = (k, o) => (MG() ? MG().L(k, o) : k);
/* ---------- 상수 ---------- */
const FEES = [10, 30, 50];       // 참가비(진짜 냥) — 상한 50 (사행성 방지)
const SEATS = 4;                 // 나 + AI 3 고정
const AI_MS = 350, ROLL_MS = 1200, MOVE_ME = 800, MOVE_AI = 450, PICK_SEC = 5;   // 설계 5-1 한 차례 가정(사람 3.0초 · AI 2.0초)
const STA = 5;
const SEAT_COL = ['#2f6fd6', '#c0392b', '#2e8b57', '#8e44ad'];
/* 판 줄(3-3 배치): d = 단, L = 외직·무관, R = 경직 */
const ROWS = [
  { d: 13, L: [], R: ['bongjoha'] },
  { d: 12, L: [], R: ['yeonguijeong'] },
  { d: 11, L: [], R: ['jwauijeong'] },
  { d: 10, L: [], R: ['uuijeong'] },
  { d: 9, L: [], R: ['jwachanseong'] },
  { d: 8, L: ['dowonsu'], R: ['panseo'] },
  { d: 7, L: ['byeongma', 'gwanchalsa'], R: ['champan', 'daesaheon'] },
  { d: 6, L: ['moksa'], R: ['seungji', 'chamui', 'daesagan'] },
  { d: 5, L: ['cheomjeoljesa', 'dohobusa'], R: ['jibui', 'sagan'] },
  { d: 4, L: ['manho', 'gunsu'], R: ['jangnyeong'] },
  { d: 3, L: ['hyeollyeong', 'pangwan'], R: ['jeongnang', 'jipyeong', 'heonnap'] },
  { d: 2, L: ['hyeongam'], R: ['jwarang', 'gamchal', 'jeongeon'] },
  { d: 1, L: ['gwongwan'], R: ['chambong', 'bongsa'] },
  { d: 0, L: ['gunjol'], R: [] }
];
const ROW_PUM = { 12: 'p1', 11: 'p1', 10: 'p1', 9: 'j1', 8: 'p2', 7: 'j2', 6: 'p3', 5: 'j3', 4: 'p4', 3: 'p5', 2: 'p6', 1: 'j8' };
const BOTTOM_L = ['yuhak', 'mungwa', 'mugwa', 'euniil', 'namhaeng'], BOTTOM_R = ['pajik', 'yubae', 'sayak'];
/* ---------- 글: 새 키는 ko·en(26칸 파이프, 나머지 en 임시), 남긴 yr_* 는 19개 언어 + 빈 7칸 en ---------- */
const P2 = (ko, en) => [ko, en].concat(Array(24).fill(en)).join('|');
const PAD = s => { const a = s.split('|'); while (a.length < 26) a.push(a[1]); return a.join('|'); };
const CELL_TX = {
  gunjol: ['군졸', 'Gunjol · Common soldier'], chambong: ['참봉', 'Chambong · Junior clerk'], bongsa: ['봉사', 'Bongsa · Junior official'], gwongwan: ['권관', 'Gwongwan · Border post officer'],
  jeongeon: ['정언', 'Jeongeon · Junior remonstrator'], gamchal: ['감찰', 'Gamchal · Inspector'], jwarang: ['좌랑', 'Jwarang · Assistant section chief'], hyeongam: ['현감', 'Hyeongam · County magistrate'],
  jeongnang: ['정랑', 'Jeongnang · Section chief'], jipyeong: ['지평', 'Jipyeong · Censorate officer'], heonnap: ['헌납', 'Heonnap · Remonstrance officer'], hyeollyeong: ['현령', 'Hyeollyeong · County governor'], pangwan: ['판관', 'Pangwan · Deputy magistrate'],
  jangnyeong: ['장령', 'Jangnyeong · Senior censor'], gunsu: ['군수', 'Gunsu · District magistrate'], manho: ['만호', 'Manho · Garrison commander'],
  jibui: ['집의', 'Jibui · Deputy inspector-general'], sagan: ['사간', 'Sagan · Deputy chief remonstrator'], dohobusa: ['도호부사', 'Dohobusa · Protectorate governor'], cheomjeoljesa: ['첨절제사', 'Cheomjeoljesa · Fortress commander'],
  seungji: ['승지', 'Seungji · Royal secretary'], chamui: ['참의', 'Chamui · Ministry councillor'], daesagan: ['대사간', 'Daesagan · Chief remonstrator'], moksa: ['목사', 'Moksa · City governor'],
  champan: ['참판', 'Champan · Vice minister'], daesaheon: ['대사헌', 'Daesaheon · Inspector-general'], gwanchalsa: ['관찰사', 'Gwanchalsa · Provincial governor'], byeongma: ['병마절도사', 'Byeongma jeoldosa · Army commander'],
  panseo: ['판서', 'Panseo · Minister'], dowonsu: ['도원수', 'Dowonsu · Supreme commander'], jwachanseong: ['좌찬성', 'Jwachanseong · Associate state councillor'],
  uuijeong: ['우의정', 'Uuijeong · Right state councillor'], jwauijeong: ['좌의정', 'Jwauijeong · Left state councillor'], yeonguijeong: ['영의정', 'Yeonguijeong · Chief state councillor'],
  yuhak: ['유학', 'Yuhak · Scholar'], mungwa: ['문과', 'Mungwa · Civil exam'], mugwa: ['무과', 'Mugwa · Military exam'], euniil: ['은일', 'Eunil · Recluse scholar'], namhaeng: ['남행', 'Namhaeng · Lineage post'],
  pajik: ['파직', 'Pajik · Dismissed'], yubae: ['유배', 'Yubae · Exile'], sayak: ['사약', 'Sayak · Poison decree'], bongjoha: ['봉조하', 'Bongjoha · Honored retiree']
};
const PUM_TX = { p1: ['정1품', 'Senior 1st rank'], j1: ['종1품', 'Junior 1st rank'], p2: ['정2품', 'Senior 2nd rank'], j2: ['종2품', 'Junior 2nd rank'], p3: ['정3품', 'Senior 3rd rank'], j3: ['종3품', 'Junior 3rd rank'], p4: ['정4품', 'Senior 4th rank'], j4: ['종4품', 'Junior 4th rank'], p5: ['정5품', 'Senior 5th rank'], j5: ['종5품', 'Junior 5th rank'], p6: ['정6품', 'Senior 6th rank'], j6: ['종6품', 'Junior 6th rank'], p7: ['정7품', 'Senior 7th rank'], j7: ['종7품', 'Junior 7th rank'], p8: ['정8품', 'Senior 8th rank'], j8: ['종8품', 'Junior 8th rank'], p9: ['정9품', 'Senior 9th rank'], j9: ['종9품', 'Junior 9th rank'] };
const TX = {
  sg_title: P2('승경도', 'Seunggyeongdo'),
  sg_ins: P2('윤목을 굴려 벼슬을 오른다. 3·4·5는 이동표대로 한 단 위, 2는 그대로, 1이 두 번 이어지면 파직. 사헌부·사간원 칸은 4·5라야 나가고 2면 탄핵. 영의정이나 도원수에서 치사하면 봉조하로 1등. 치사는 판 2분 뒤부터, 4분 45초면 판을 마친다. 1등이 판돈을 모두 받는다.', 'Roll the yunmok to climb the offices. 3, 4 or 5 moves you one step up by the move table, 2 stays, two 1s in a row means dismissal. Censorate cells need a 4 or 5 to leave, and a 2 impeaches a rival. Retire from Chief State Councillor or Supreme Commander to become Bongjoha and win. Retirement opens after 2 minutes and the game ends at 4:45. First place takes the whole pot.'),
  sg_roll: P2('윤목 굴리기', 'Roll the yunmok'),
  sg_fast: P2('빨리 보기', 'Fast forward'),
  sg_origin: P2('{o} 출신 · {c}에서 시작', '{o} origin · starts at {c}'),
  sg_up: P2('{c}에 올랐다', 'Promoted to {c}'),
  sg_move: P2('{c}로 옮겼다', 'Moved to {c}'),
  sg_stay: P2('그대로', 'Stays'),
  sg_warn: P2('상소가 올라왔다 · 다음에 또 1이면 파직', 'A complaint is filed · another 1 means dismissal'),
  sg_pajik: P2('파직되었다', 'Dismissed from office'),
  sg_yubae: P2('유배를 갔다', 'Sent into exile'),
  sg_sayak: P2('사약을 받았다 · 이번 판은 구경', 'Poison decree · out for this game'),
  sg_bokjik: P2('{c}로 복직', 'Reinstated as {c}'),
  sg_bangmyeon: P2('유배에서 풀려 파직 칸으로', 'Released from exile, back to Dismissed'),
  sg_tanhaek: P2('탄핵 · {b} 한 차례 쉼', 'Impeachment · {b} skips a turn'),
  sg_tanhaek_none: P2('탄핵할 상대가 없다', 'No one to impeach'),
  sg_tanhaek_pick: P2('탄핵할 상대를 고르세요 · {n}초', 'Choose whom to impeach · {n}s'),
  sg_skip: P2('탄핵을 받아 한 차례 쉰다', 'Impeached · skips this turn'),
  sg_eundae: P2('은대법 · 당하관이 공을 바쳤다 +{n}', 'Royal Secretariat rule · junior officials pay merit +{n}'),
  sg_seongeun: P2('성은을 입어 영의정으로', 'Royal favor · straight to Chief State Councillor'),
  sg_chisa: P2('치사 · 봉조하에 올랐다', 'Retires with honor · becomes Bongjoha'),
  sg_chisa_wait: P2('아직 윤허가 없습니다', 'The king has not yet granted retirement'),
  sg_timeup: P2('시간이 다 되어 판을 마칩니다', 'Time is up · the game ends'),
  sg_gong: P2('공 {n}', 'Merit {n}'),
  sg_result: P2('{p}등', 'Place {p}'),
  sg_len: P2('판 길이 {m}분 {s}초', 'Game length {m}m {s}s'),
  sg_draw: P2('모두 사약 · 무승부 · 참가비를 돌려받습니다', 'All out · draw · entry fee returned'),
  sg_refund: P2('참가비 돌려받음 +{n}냥', 'Entry fee returned +{n} nyang'),
  sg_pot: P2('판돈 {n}냥', 'Pot {n} nyang'),
  sg_fee_btn: P2('참가비 {f} · 판돈 {p} · 상대 {l}', 'Fee {f} · pot {p} · rivals {l}'),
  sg_me: P2('나', 'You'),
  sg_ai: P2('AI', 'AI'),
  sg_npc_0: P2('춘삼', 'Chunsam'), sg_npc_1: P2('박첨지', 'Bak Cheomji'), sg_npc_2: P2('이몽룡', 'Yi Mongryong'),   // 판 옆 칸에 들어갈 짧은 이름(공통 E2 세 사람)
  sg_turn: P2('{n} 차례', "{n}'s turn"),
  sg_mp_pts: P2('실력 점수 {n}', 'Rating {n}'),
  sg_rank: P2('순위', 'Ranking'),
  sg_help: P2('{c} · {p} · 3이면 {a} · 4이면 {b} · 5이면 {d}', '{c} · {p} · on 3 {a} · on 4 {b} · on 5 {d}'),
  sg_help_sp: P2('{c} · 2이면 {x}', '{c} · on 2 {x}'),
  sg_x_ys: P2('탄핵, 3이면 그대로', 'impeach, 3 stays'),
  sg_x_ed: P2('은대법', 'Secretariat rule'),
  sg_x_sj: P2('성은', 'royal favor'),
  sg_lvnote: P2('AI 실력은 탄핵 고르기만 다릅니다', 'AI skill only changes whom it impeaches'),
  sg_st_n: P2('재직', 'In office'), sg_st_pajik: P2('파직 중', 'Dismissed'), sg_st_yubae: P2('유배 중', 'In exile'), sg_st_out: P2('탈락', 'Out'), sg_st_done: P2('봉조하', 'Bongjoha'),
  yr_fee: PAD('참가비|Entry fee|参加費|报名费|報名費|Cuota|Inscrição|Startgeld|Inscription|Взнос|Lệ phí|Biaya masuk|Katılım ücreti|Wpisowe|Quota|Внесок|ค่าสมัคร|رسم الدخول|प्रवेश शुल्क'),
  yr_once: PAD('오늘은 이미 한 판 했다|You already played today|今日はもう一局遊んだ|今天已经玩过一局|今天已經玩過一局|Ya jugaste hoy|Você já jogou hoje|Heute schon gespielt|Vous avez déjà joué aujourd’hui|Сегодня вы уже играли|Hôm nay đã chơi một ván rồi|Hari ini sudah main|Bugün zaten oynadın|Dziś już grałeś|Oggi hai già giocato|Сьогодні ви вже грали|วันนี้เล่นไปแล้ว|لعبت اليوم بالفعل|आज एक बाज़ी खेल चुके हैं'),
  yr_money: PAD('참가비가 모자란다|Not enough for the entry fee|参加費が足りない|报名费不够|報名費不夠|No te alcanza la cuota|Falta dinheiro para a inscrição|Zu wenig fürs Startgeld|Pas assez pour l’inscription|Не хватает на взнос|Không đủ lệ phí|Biaya masuk tidak cukup|Katılım ücretine para yetmiyor|Brak na wpisowe|Non basta per la quota|Не вистачає на внесок|ค่าสมัครไม่พอ|لا يكفي المال لرسم الدخول|प्रवेश शुल्क के लिए पैसे कम हैं'),
  yr_won: PAD('상금 +{n}냥|Prize +{n} nyang|賞金 +{n}両|奖金 +{n}两|獎金 +{n}兩|Premio +{n} nyang|Prêmio +{n} nyang|Preis +{n} Nyang|Prix +{n} nyang|Приз +{n} нян|Giải +{n} 兩|Hadiah +{n} nyang|Ödül +{n} nyang|Nagroda +{n} nyang|Premio +{n} nyang|Приз +{n} нян|รางวัล +{n} นยัง|الجائزة +{n} نيانغ|इनाम +{n} न्यांग'),
  yr_lost: PAD('참가비 −{n}냥|Entry fee −{n} nyang|参加費 −{n}両|报名费 −{n}两|報名費 −{n}兩|Cuota −{n} nyang|Inscrição −{n} nyang|Startgeld −{n} Nyang|Inscription −{n} nyang|Взнос −{n} нян|Lệ phí −{n} 兩|Biaya masuk −{n} nyang|Katılım ücreti −{n} nyang|Wpisowe −{n} nyang|Quota −{n} nyang|Внесок −{n} нян|ค่าสมัคร −{n} นยัง|رسم الدخول −{n} نيانغ|प्रवेश शुल्क −{n} न्यांग'),
  tuho_title: PAD('투호|Tuho|投壺|投壶|投壺|Tuho|Tuho|Tuho|Tuho|Тухо|Đầu hồ|Tuho|Tuho|Tuho|Tuho|Тухо|ทูโฮ|توهو|तुहो')
};
for (const k in CELL_TX) TX['sg_c_' + k] = P2(CELL_TX[k][0], CELL_TX[k][1]);
for (const k in PUM_TX) TX['sg_pum_' + k] = P2(PUM_TX[k][0], PUM_TX[k][1]);
for (const k in PUM_TX) TX['sg_pums_' + k] = P2(PUM_TX[k][0], (k[0] === 'p' ? 'Sr ' : 'Jr ') + k.slice(1));   // 품계 띠용 짧은 글
if (MG()) MG().addDict(TX); else addEventListener('load', () => { if (MG()) MG().addDict(TX); });
/* ---------- 도우미 ---------- */
const el = (t, css, txt) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const P = () => (typeof G !== 'undefined' && G && G.p) ? G.p : null;
function dayKey() { try { return [G.y, G.m, G.d].join('-'); } catch (e) { return ''; } }
const cName = id => L('sg_c_' + id);
const cShort = id => String(cName(id)).split(' · ')[0];
const npcName = k => (NPC() ? NPC().name(k) : 'AI ' + (k + 1));
const lvName = lv => (NPC() ? NPC().L('npc.lv.' + lv) : String(lv));
/* 소리: 게임 소리 설정을 따르는 합성음(남의 소리 파일 안 씀). 시험은 AudioContext 를 막아 소리 0 */
let AC = null;
function sndOK() { try { return typeof AUD === 'undefined' || AUD.on !== false; } catch (e) { return true; } }
function vol() { try { return (typeof SND !== 'undefined' && SND.vol && SND.vol.sfx != null) ? SND.vol.sfx : 0.8; } catch (e) { return 0.8; } }
function tone(freq, dur, type, gain, when) {
  if (!sndOK()) return;
  try {
    const AX = window.AudioContext || window.webkitAudioContext; if (!AX) return;
    AC = AC || new AX(); if (AC.state === 'suspended') AC.resume();
    const t0 = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, (gain || 0.1) * vol()), t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  } catch (e) {}
}
const SFX = { roll: () => { for (let i = 0; i < 5; i++) tone(160 + i * 25, 0.04, 'triangle', 0.12, i * 0.07); }, up: () => { tone(784, 0.1, 'square', 0.07); tone(1047, 0.16, 'square', 0.07, 0.1); }, down: () => tone(330, 0.3, 'sawtooth', 0.06) };

/* ---------- 판 ---------- */
/* opts: seed · auto(내 차례 자동, 시험) · autoMs(누르기 흉내, 기본 1000) · clockScale(시험만: 판 시계·연출을 빨리) · fee 없이도 됨 */
async function play(s, fee, opts) {
  opts = opts || {}; const E = SG(); if (!E || !s) return null;
  fee = FEES.indexOf(fee) >= 0 ? fee : FEES[0];
  const lv = FEES.indexOf(fee);
  const seed = opts.seed != null ? (opts.seed >>> 0) : (Math.floor(Math.random() * 4294967296) >>> 0);
  const seats = [{ name: L('sg_me'), ai: false }].concat([0, 1, 2].map(k => ({ name: npcName(k), short: L('sg_npc_' + k), ai: true, lv })));
  const S = E.create(seed, seats); S.P.forEach((p, k) => { p.short = seats[k].short || p.name; });
  const scale = opts.clockScale || 1;
  let fast = 1;
  const wait = ms => sleep(ms / scale / fast);
  s.clear();
  try { s.box.style.width = 'min(1040px,calc(100% - 16px))'; s.box.style.padding = '10px 12px'; } catch (e) {}
  const narrow = () => (s.box.clientWidth || window.innerWidth) < 720;
  const ins = el('div', 'font-size:13px;opacity:.85;margin:2px 0'); ins.className = 'mg-ins'; ins.textContent = L('sg_ins') + ' ' + L('sg_lvnote'); s.body.appendChild(ins);
  const wrap = el('div', 'display:flex;gap:10px;align-items:stretch;user-select:none'); s.body.appendChild(wrap);
  const boardH = narrow() ? '520px' : innerHeight < 520 ? 'calc(100vh - 70px)' : 'max(420px,calc(100vh - 150px))';   // 폰 가로(창 낮음): 판 안 세로 스크롤   // 14px 글이 들어가게: 판은 창 높이만큼(줄 15개 × 26px 이상)
  const board = el('div', `flex:1 1 auto;min-width:0;height:${boardH};min-height:240px;position:relative;display:flex;flex-direction:column;gap:2px;padding:6px;border:2px solid #7a2a1a;border-radius:8px;background:#3a2414 linear-gradient(#4a2e18,#2a1a0e)`);
  const side = el('div', 'flex:0 0 230px;display:flex;flex-direction:column;gap:6px;color:#2b1d10');
  wrap.append(board, side);
  if (narrow()) { wrap.style.flexDirection = 'column'; side.style.flex = 'none'; }
  /* 판 줄: 관직 줄은 판 안 세로 스크롤(sc), 맨 아래 출발 줄(bot)은 판 아래 고정. 위·아래 더 있으면 옅은 그림자 */
  const sw = el('div', 'flex:1 1 0;min-height:0;position:relative;display:flex');
  const sc = el('div', 'flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior:contain;position:relative;display:flex;flex-direction:column;gap:2px;scrollbar-width:thin'); sc.dataset.sg = 'scroll';
  const SHADE = 'position:absolute;left:0;right:0;height:18px;pointer-events:none;opacity:0;transition:opacity .2s;';
  const shT = el('div', SHADE + 'top:0;background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,0))'), shB = el('div', SHADE + 'bottom:0;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.55))');
  shT.dataset.sg = 'shadeT'; shB.dataset.sg = 'shadeB';
  sw.append(sc, shT, shB); board.appendChild(sw);
  const shade = () => { shT.style.opacity = sc.scrollTop > 2 ? '1' : '0'; shB.style.opacity = sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2 ? '1' : '0'; };
  sc.addEventListener('scroll', shade, { passive: true });
  const cellEl = {}, rowEl = {};
  const KIND_BORDER = { ys: '#a8322a', ed: '#2f5fae', sj: '#c9a24a', top: '#e8c25a', dw: '#e8c25a', n: '#a07850' };
  const mkCell = id => {
    const k = E.C[id] ? E.C[id][1] : 'n';
    const c = el('div', `flex:1 1 0;min-width:0;max-width:170px;display:flex;align-items:center;justify-content:space-between;gap:2px;padding:0 4px;border-radius:5px;background:rgba(244,232,206,.95);border:2px solid ${id === 'bongjoha' ? '#e8c25a' : KIND_BORDER[k]};font-size:14px;line-height:1;color:#2b1d10;cursor:pointer;overflow:hidden`);
    if (id === 'sayak') c.style.background = 'rgba(120,110,100,.9)';
    if (id === 'pajik' || id === 'yubae') c.style.background = 'rgba(214,196,160,.95)';
    if (E.ORIGIN_COL[id]) { c.style.background = E.ORIGIN_COL[id]; c.style.color = id === 'gunjol' || id === 'namhaeng' || id === 'euniil' ? '#2b1d10' : '#fff'; if (id === 'euniil') c.style.boxShadow = 'inset 0 0 0 2px #c0392b'; }
    const nm = el('b', 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700', cShort(id));
    const pcs = el('span', 'display:flex;gap:1px;flex:none');
    c.append(nm, pcs); c.dataset.c = id; cellEl[id] = { c, pcs };
    c.onclick = () => help(id);
    return c;
  };
  for (const r of ROWS) {
    const row = el('div', 'flex:1 0 28px;display:flex;align-items:stretch;gap:4px;border-radius:4px;padding:1px 2px');
    const lab = el('div', 'flex:0 0 48px;font-size:14px;color:#f3e2b8;display:flex;align-items:center;justify-content:flex-end;white-space:nowrap' + (narrow() ? ';display:none' : ''), ROW_PUM[r.d] ? L('sg_pums_' + ROW_PUM[r.d]) : '');   // 품계 열은 짧은 글(정1품 · Sr 1), 칸 풍선은 긴 글
    const lg = el('div', 'flex:2 1 0;min-width:0;display:flex;gap:3px;justify-content:flex-end'), rg = el('div', 'flex:3 1 0;min-width:0;display:flex;gap:3px;justify-content:flex-start');
    r.L.forEach(id => lg.appendChild(mkCell(id))); r.R.forEach(id => rg.appendChild(mkCell(id)));
    if (r.d === 13) { rg.style.justifyContent = 'flex-start'; }
    row.append(lab, lg, rg); sc.appendChild(row); rowEl[r.d] = row;
  }
  const bot = el('div', (narrow() ? 'flex:none;height:64px;flex-direction:column;' : 'flex:none;height:32px;') + 'display:flex;gap:4px;margin-top:4px;padding-top:4px;border-top:1px solid #c9a24a88');
  const bl = el('div', 'flex:5 1 0;min-width:0;display:flex;gap:3px'), br = el('div', 'flex:3 1 0;min-width:0;display:flex;gap:3px');
  BOTTOM_L.forEach(id => bl.appendChild(mkCell(id))); BOTTOM_R.forEach(id => br.appendChild(mkCell(id)));
  bot.append(bl, br); board.appendChild(bot);
  /* 옆 칸: 시계 · 판돈 · 사람들 · 윤목 · 글 · 단추 */
  const top = el('div', 'display:flex;justify-content:space-between;font-weight:700');
  const clockEl = el('span', 'font-size:20px;color:#7a2a1a'), potEl = el('span', 'font-size:14px;align-self:center', L('sg_pot', { n: fee * SEATS }));
  top.append(clockEl, potEl);
  const list = el('div', 'display:flex;flex-direction:column;gap:3px');
  const yun = el('div', 'display:flex;align-items:center;justify-content:center;gap:4px;height:46px;border-radius:8px;background:#5a3a1e');
  const yunFaces = [1, 2, 3, 4, 5].map(n => { const f = el('div', 'width:30px;height:30px;border-radius:5px;background:#d9b77c;color:#3a2414;font-weight:800;font-size:18px;display:flex;align-items:center;justify-content:center;opacity:.45;transition:all .08s', String(n)); yun.appendChild(f); return f; });
  const msg = el('div', 'min-height:58px;font-size:14px;font-weight:700;line-height:1.35;text-align:center;word-break:keep-all');
  const btns = el('div', 'display:flex;flex-wrap:wrap;gap:6px;justify-content:center');
  const B = (txt, main) => { const b = el('button', `padding:8px 14px;font-size:16px;font-weight:700;font-family:inherit;border-radius:9px;border:2px solid ${main ? '#f3d27a' : '#a07850'};background:${main ? '#7a2a1a' : '#fbf4e2'};color:${main ? '#ffe9b0' : '#2b1d10'};cursor:pointer`, txt); b.type = 'button'; return b; };
  const rollB = B(L('sg_roll'), true), fastB = B(L('sg_fast'));
  rollB.dataset.sg = 'roll'; fastB.dataset.sg = 'fast'; rollB.style.display = 'none'; fastB.style.display = 'none';
  fastB.onclick = () => { fast = 6; fastB.style.display = 'none'; };
  const pickBox = el('div', 'display:none;flex-wrap:wrap;gap:6px;justify-content:center');
  btns.append(rollB, fastB);
  side.append(top, list, yun, msg, pickBox, btns);
  const say = (t, col) => { msg.textContent = t; msg.style.color = col || '#2b1d10'; };
  function help(id) {
    const c = E.C[id]; if (!c) { say(cName(id)); return; }
    const to = r => { if ((c[1] === 'top' && r >= 3) || (c[1] === 'dw' && r === 5)) return cShort('bongjoha'); if (c[1] === 'ys' && r === 3) return L('sg_stay'); return c[2][r] ? cShort(c[2][r]) : L('sg_stay'); };
    let t = L('sg_help', { c: cName(id), p: E.PUM[id] ? L('sg_pum_' + E.PUM[id]) : '', a: to(3), b: to(4), d: to(5) });
    const x = c[1] === 'ys' ? L('sg_x_ys') : c[1] === 'ed' ? L('sg_x_ed') : c[1] === 'sj' ? L('sg_x_sj') : null;
    if (x) t += ' · ' + L('sg_help_sp', { c: '', x }).replace(/^ · /, '');
    say(t);
  }
  const locOf = p => (!p.origin ? 'yuhak' : p.st === 'pajik' ? 'pajik' : p.st === 'yubae' ? 'yubae' : p.st === 'out' ? 'sayak' : p.st === 'done' ? 'bongjoha' : p.c);
  const piece = (p) => { const d = el('span', `width:15px;height:15px;border-radius:50%;border:3px solid ${SEAT_COL[p.i]};background:${p.origin ? E.ORIGIN_COL[p.origin] : '#fff'};box-shadow:${p.origin === 'euniil' ? 'inset 0 0 0 2px #c0392b' : 'none'};flex:none`); d.title = p.name; return d; };
  let cur = -1, meAt = null;
  /* 내 말이 움직이면 그 칸이 판 안에 보이게 자동 스크롤(출발 줄은 늘 보이므로 그대로) */
  const follow = () => {
    const me = S.P.find(p => !p.ai), id = me ? locOf(me) : null;
    if (id && id !== meAt && cellEl[id] && sc.contains(cellEl[id].c)) {
      const row = cellEl[id].c.parentNode.parentNode, top = row.offsetTop, h = row.offsetHeight;
      if (top < sc.scrollTop || top + h > sc.scrollTop + sc.clientHeight) sc.scrollTo({ top: Math.max(0, top - (sc.clientHeight - h) / 2), behavior: meAt === null ? 'auto' : 'smooth' });
    }
    else if (meAt === null) sc.scrollTop = sc.scrollHeight;   // 처음: 출발 칸이 있는 아래쪽부터
    meAt = id; shade();
  };
  const draw = () => {
    for (const id in cellEl) cellEl[id].pcs.innerHTML = '';
    const lit = new Set();
    S.P.forEach(p => { const id = locOf(p); if (cellEl[id]) cellEl[id].pcs.appendChild(piece(p)); if (p.st === 'n' && p.origin) lit.add(E.dan(p.c)); if (p.st === 'done') lit.add(13); });
    follow();
    for (const d in rowEl) rowEl[d].style.background = lit.has(+d) ? 'rgba(243,210,122,.18)' : '';
    list.innerHTML = '';
    S.P.forEach((p, i) => {
      const r = el('div', `display:flex;align-items:center;gap:6px;padding:3px 6px;border-radius:7px;background:${SEAT_COL[i]};color:#fff;font-size:13px;${i === cur ? 'outline:3px solid #ffe9b0' : ''};${p.st === 'out' ? 'opacity:.5' : ''}`);
      const nm = p.ai ? L('sg_ai') + ' · ' + p.short : L('sg_me');
      const where = p.st === 'n' ? cShort(locOf(p)) : L('sg_st_' + p.st);
      r.append(el('b', 'flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', nm), el('span', 'white-space:nowrap', where), el('span', 'white-space:nowrap;opacity:.9', L('sg_gong', { n: p.gong })));
      r.title = p.ai ? (NPC() ? NPC().tag(lv) : p.name) : '';
      list.appendChild(r);
    });
  };
  /* 판 시계: 판 시작부터 흐른 초(시험만 clockScale 로 빠르게) */
  const T0 = performance.now(), now = () => (performance.now() - T0) / 1000 * scale;
  const clock = () => { clockEl.textContent = E.mmss(E.CAP - now(), 'ceil').text; };   // 시간 글은 모두 SG1211.mmss 한 곳
  const clockIv = setInterval(clock, 250); clock(); s.onAbort(() => clearInterval(clockIv));
  /* 내 누르기(또는 시험 자동) */
  const press = () => new Promise(res => {
    if (opts.auto) { setTimeout(() => res(true), (opts.autoMs == null ? 1000 : opts.autoMs) / scale); return; }
    rollB.style.display = '';
    const kd = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); done(true); } };
    const ab = s.onAbort(() => done(null));
    function done(v) { rollB.style.display = 'none'; rollB.onclick = null; document.removeEventListener('keydown', kd, true); ab(); res(v); }
    rollB.onclick = () => done(true); document.addEventListener('keydown', kd, true);
  });
  /* 탄핵 고르기(나): 5초 안에 누르지 않으면 단이 가장 높은 상대 */
  const pickTarget = (i, cand) => new Promise(res => {
    const dflt = E.aiPick(S, i, 1, cand, now());
    if (opts.auto) { setTimeout(() => res(dflt), 300 / scale); return; }
    pickBox.innerHTML = ''; pickBox.style.display = 'flex';
    let left = PICK_SEC; const lab = el('div', 'width:100%;text-align:center;font-size:13px'); pickBox.appendChild(lab);
    const upd = () => { lab.textContent = L('sg_tanhaek_pick', { n: left }); };
    cand.forEach(j => { const b = B(S.P[j].short); b.style.borderColor = SEAT_COL[j]; b.dataset.tg = j; b.onclick = () => done(j); pickBox.appendChild(b); });
    upd(); const iv = setInterval(() => { left--; upd(); if (left <= 0) done(dflt); }, 1000 / scale);
    const ab = s.onAbort(() => done(dflt));
    function done(v) { clearInterval(iv); ab(); pickBox.style.display = 'none'; pickBox.innerHTML = ''; res(v); }
  });
  const who = i => (S.P[i].ai ? S.P[i].short : L('sg_me'));
  const showFace = r => yunFaces.forEach((f, k) => { const on = k + 1 === r; f.style.opacity = on ? '1' : '.45'; f.style.transform = on ? 'scale(1.25)' : ''; f.style.background = on ? '#f3d27a' : '#d9b77c'; });
  const describe = e => {
    switch (e.k) {
      case 'origin': return L('sg_origin', { o: cShort(e.origin), c: cShort(e.to) });
      case 'up': return E.dan(e.to) > E.dan(e.from) ? L('sg_up', { c: cShort(e.to) }) : L('sg_move', { c: cShort(e.to) });
      case 'stay': return L('sg_stay');
      case 'warn': return L('sg_warn');
      case 'pajik': return L('sg_pajik');
      case 'yubae': return L('sg_yubae');
      case 'sayak': return L('sg_sayak');
      case 'bokjik': return L('sg_bokjik', { c: cShort(e.to) });
      case 'bangmyeon': return L('sg_bangmyeon');
      case 'tanhaek': return e.target != null ? L('sg_tanhaek', { b: who(e.target) }) : L('sg_tanhaek_none');
      case 'eundae': return L('sg_eundae', { n: (e.pay || []).length });
      case 'seongeun': return L('sg_seongeun');
      case 'chisa': return L('sg_chisa');
      case 'chisa_wait': return L('sg_chisa_wait');
      case 'skip': return L('sg_skip');
      default: return '';
    }
  };
  const BAD = { warn: 1, pajik: 1, yubae: 1, sayak: 1, skip: 1, chisa_wait: 1 };
  async function doTurn(i) {
    const p = S.P[i]; cur = i; draw();
    if (!p.skip && p.st !== 'out' && p.st !== 'done') {
      if (!p.ai) { say(L('sg_turn', { n: L('sg_me') })); const v = await press(); if (v === null || s.aborted()) return 'abort'; }
      else await wait(AI_MS);
      SFX.roll(); const t1 = performance.now(); while ((performance.now() - t1) * scale * fast < ROLL_MS) { showFace(1 + Math.floor(Math.random() * 5)); await sleep(60); if (s.aborted()) return 'abort'; }   // 굴림 연출(그림만 — 결과는 엔진 시드)
    }
    const e = E.turn(S, i, now());
    if (e.r) showFace(e.r);
    if (e.k === 'tanhaek' && e.need) E.tanhaek(S, i, p.ai ? E.aiPick(S, i, p.lv, e.need, now()) : await pickTarget(i, e.need));
    if (e.k === 'up' || e.k === 'seongeun' || e.k === 'chisa' || e.k === 'bokjik') SFX.up(); else if (BAD[e.k]) SFX.down();
    say(who(i) + ' · ' + describe(e), BAD[e.k] ? '#a8322a' : e.k === 'chisa' ? '#7a2a1a' : '#2b1d10');
    draw();
    if (!p.ai && p.st === 'out') fastB.style.display = '';
    await wait(e.k === 'skip' || e.k === 'out' ? AI_MS : p.ai ? MOVE_AI : MOVE_ME);
    return e;
  }
  draw();
  if (typeof window !== 'undefined') window.__sg1211 = { S, now, get fast() { return fast; } };
  let how = null;
  for (let i = 0; i < SEATS && !how; i++) { if (await doTurn(i) === 'abort') { clearInterval(clockIv); return null; } }   // 출신 굴림 한 바퀴
  while (!how) {
    for (let i = 0; i < SEATS; i++) {
      if (s.aborted()) { clearInterval(clockIv); return null; }
      if (!E.alive(S.P[i])) continue;
      if (now() >= E.CAP) { how = 'time'; break; }
      if (await doTurn(i) === 'abort') { clearInterval(clockIv); return null; }
      if (S.over) { how = 'chisa'; break; }
    }
    if (!how && E.allOut(S)) how = 'draw';
  }
  const tEnd = now();
  clearInterval(clockIv); clock(); cur = -1; draw();
  if (how === 'time') say(L('sg_timeup'), '#7a2a1a');
  const ranks = E.rank(S), me = ranks.find(x => x.i === 0);
  const draw0 = how === 'draw';
  await wait(900);
  return { place: me.place, n: SEATS, win: !draw0 && me.place === 1, draw: draw0, pot: fee * SEATS, fee, lv, t: Math.round(tEnd * 10) / 10, how, seed, ranks, ev: S.ev, log: S.log, rolls: S.n };
}
/* ---------- 놀이판 메뉴 「승경도」: 참가비 고르기 → 판 → 냥 정산 ---------- */
async function start(o) {
  o = o || {};
  const p = P(); if (!p || !MG()) return;
  if (p.sgDay === dayKey() && !o.again) { try { toast(L('yr_once')); } catch (e) {} return; }
  const s = MG().session({ title: L('sg_title') }); if (!s) return;
  const ins = el('div', 'font-size:13px;opacity:.85;margin:4px 0', L('sg_ins')); ins.className = 'mg-ins'; s.body.appendChild(ins);
  const row = el('div', 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px 0'); s.body.appendChild(row);
  const fee = await new Promise(res => {
    FEES.forEach((f, k) => { const b = el('button', 'padding:10px 16px;font-size:17px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;color:#2b1d10;font-weight:700;cursor:pointer;white-space:nowrap', L('sg_fee_btn', { f, p: f * SEATS, l: lvName(k) })); b.type = 'button'; b.dataset.fee = f; b.disabled = (p.money || 0) < f; b.onclick = () => res(f); row.appendChild(b); });
    s.onAbort(() => res(null));
  });
  if (fee === null) { s.close(); return null; }
  if ((p.money || 0) < fee) { s.close(); try { toast(L('yr_money')); } catch (e) {} return null; }
  p.money -= fee; p.sgDay = dayKey();
  const r = await play(s, fee, o);
  if (r) {
    p.money += SG().payout(fee, r);   // 1등만 판돈 · 모두 사약이면 참가비 돌려줌(seunggyeong1211.js payout)
    r.money = p.money;
    const { m, s: sec } = SG().mmss(r.t);   // 「2분 60초」 막기: 총 초를 먼저 반올림
    await MG().result(s, { head: r.draw ? L('sg_draw') : L('sg_result', { p: r.place }), lines: [r.win ? L('yr_won', { n: r.pot }) : r.draw ? L('sg_refund', { n: fee }) : L('yr_lost', { n: fee }), L('sg_len', { m, s: sec })] });
  }   // 판 도중 건너뛰면 참가비는 돌려주지 않음(예전 말판과 같음 — 질 때 나가는 꾀 막기)
  s.close();
  try { if (typeof G !== 'undefined' && G && G.p) G.p.sta = Math.max(0, (G.p.sta || 0) - STA); if (typeof addMinutes === 'function') addMinutes(20); if (typeof refresh === 'function') refresh(); } catch (e) {}   /* 12/09 사용자: 하루 대신 게임 시간 20분·같은 날 */
  return r || null;
}

/* ---------- 투호(12/08 사용자 「투전은 투호로」): 놀이판 메뉴 → 참가비(10·30·50냥) → 1:1 번갈아(mgscene1208 'tuho' 무대) → 이기면 참가비 두 배 ---------- */
const TUHO_OPP = [0.45, 0.6, 0.75];   // 참가비가 클수록 상대가 잘 던진다
async function tuhoStart() {
  const p = P(); if (!p || !MG()) return;
  if (p.tuhoDay === dayKey()) { try { toast(L('yr_once')); } catch (e) {} return; }
  const s = MG().session({ title: L('tuho_title') }); if (!s) return;
  const row = el('div', 'display:flex;gap:10px;justify-content:center;margin:14px 0');
  s.body.appendChild(row);
  const fee = await new Promise(res => {
    FEES.forEach((f, k) => { const b = el('button', 'padding:10px 18px;font-size:18px;font-family:inherit;border-radius:10px;border:2px solid #a07850;background:#fbf4e2;cursor:pointer', `${L('yr_fee')} ${f}`); b.type = 'button'; b.disabled = (p.money || 0) < f; b.onclick = () => res(f); row.appendChild(b); });
    s.onAbort(() => res(null));
  });
  if (fee === null) { s.close(); return null; }
  p.money -= fee; p.tuhoDay = dayKey(); s.clear();
  if (MG().vsReset) MG().vsReset(s);
  const sc = await MG().timingBar(s, { label: L('tuho_title'), rounds: 4, speed: 0.9, zoneW: 0.18, scene: 'tuho', oppSkill: TUHO_OPP[Math.max(0, FEES.indexOf(fee))] });
  let out = null;
  if (sc !== null) {
    const vr = MG().vsTake ? MG().vsTake(s) : null, win = vr ? vr.win : sc >= 0.5;
    if (win) p.money += fee * 2; out = { win, score: sc };
    await MG().result(s, { head: L(win ? 'sc_win' : 'sc_lose'), lines: [win ? L('yr_won', { n: fee * 2 }) : L('yr_lost', { n: fee })] });
  } else p.money += fee;   // 건너뛰면 참가비 돌려줌
  s.close();
  try { if (typeof G !== 'undefined' && G && G.p) G.p.sta = Math.max(0, (G.p.sta || 0) - STA); if (typeof addMinutes === 'function') addMinutes(20); if (typeof refresh === 'function') refresh(); } catch (e) {}   /* 12/09 사용자: 하루 대신 게임 시간 20분·같은 날 */
  return out;   // 12/08: 놀이터·시험이 결과를 읽게(건너뛰면 null)
}

/* ---------- 놀이판(gamble) 메뉴에 「승경도」「투호」 — 「홀짝」은 그대로(사용자 12/08, 승경도는 12/11 팔도 유람 말판 자리) ---------- */
function install() {
  /* 12/11: 뒤에 불리는 모듈이 bActions 를 다시 만들며 이 감싸개가 빠지는 일이 있어(놀이판에 승경도·투호가 안 보였음) — 걸렸는지 사슬을 직접 시험해 보고 빠졌으면 다시 감쌈. 같은 단추가 두 번 들어가지 않게 sg1211 표시로 막음 */
  if (typeof bActions !== 'function' || inChain()) return false;
  const _ba = bActions;
  const w = function (id, c) {
    if (id === '__yr1208_probe') { window.__yr1208Hit = true; }
    const A = _ba.apply(this, arguments) || [];
    try { if (id === 'gamble' && typeof G !== 'undefined' && G && G.p && Array.isArray(A) && !A.some(a => a && a.sg1211)) { A.push({ l: L('sg_title'), fn: start, sg1211: 1 }); A.push({ l: L('tuho_title'), fn: tuhoStart, sg1211: 2 }); } } catch (e) {}
    return A;
  };
  for (const k in _ba) try { w[k] = _ba[k]; } catch (e) {}
  w.__yr1208 = true; bActions = w; return true;
}
function inChain() { window.__yr1208Hit = false; try { bActions('__yr1208_probe', {}); } catch (e) {} return !!window.__yr1208Hit; }
install();
addEventListener('load', () => { install(); setTimeout(install, 1500); setTimeout(install, 5000); });
try { document.addEventListener('click', () => { if (!inChain()) install(); }, true); } catch (e) {}   // 게임 시작 뒤 다시 만들어진 경우(첫 누름에서 한 번 더 확인)
window.Seunggyeong1211 = { play, start, ROWS, FEES, TX, get CELLS() { return SG() ? SG().IDS : []; }, roll: (a, b) => (SG() ? SG().roll(a, b) : 0) };
window.Yuram1208 = { play, start, tuhoStart, FEES };   // 놀이터 페이지·예전 시험 고리(start = 승경도)
})();
