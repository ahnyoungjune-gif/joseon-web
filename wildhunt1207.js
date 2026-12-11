/* ==== wildhunt1207.js (12/07 사용자): 고을 근처 짐승 사냥 → 전리품 → 장터 판매
   짐승: 설계3 숫자층 BioLayer1207 에서 이 고을 칸의 종류·수를 받아 오늘 보이는 짐승(sample, 날마다 같은 표본)을 보여 준다.
   종류별 미니게임(공통 틀): 꿩·토끼·여우 = 활 타이밍 / 사슴 = 움직이는 과녁(추적) / 멧돼지 = 반응(실패하면 받힘) / 곰·범·표범 = 일기토(전투실험실 1:1, 실패하면 크게 다침).
   잡으면 take(고을, id, 1) — 남획하면 다음 달 그 고을 짐승이 줄어든다(숫자층 로지스틱이 처리).
   전리품 표 LOOT: 가죽은 기존 사냥 가죽(PELTS) 이름으로(늑대·삵 같은 털짐승은 여우 털가죽 품목으로, 표에 없는 작은 새·물고기·쥐 따위는 사냥 목록에 안 나온다), 고기·꿩 깃털·녹용·웅담은 PELTS 에 새 품목으로 더해 장터 교역 창·사냥꾼 매입에 그대로 나온다(흥정 미니게임도 그대로).
   값: 기존 가죽 값(고을 수요·물량) × 계절(겨울 털가죽↑ · 여름 고기↓) × 희귀도(이 고을에 그 종류가 적을수록↑).
   금렵: 두루미·황새·수달·산양·사향노루 같은 귀한 짐승은 「금렵」 표시, 잡으면 악명. 범은 착호(捉虎) — 잡으면 명성(조선 착호갑사 제도).
   마을 2D 화면에 짐승 그림을 그리는 것은 아직(목록 창으로 보여 줌). minigame1207 · chase1207 · bio1207 뒤에서 동작(부르는 때 확인). */
(function () {
'use strict';
const MG = () => window.Minigame1207;
const L = (k, o) => (MG() ? MG().L(k, o) : k);

/* ---------- 상수표 ---------- */
const STA = 15, DAYS = 1;
const SHOW_MAX = 40, LIST_MAX = 8;
const PASS_SCORE = 0.5;
const NOT_HUNT = /whale|seal|dolphin|porpoise|shark|fish|turtle|crab|octopus|squid|salmon|eel|frog|snake|lizard|insect|butterfly|bee|beetle|moth|ant$|spider|coral|jelly|shell|clam|oyster/i;
const PROTECTED = /crane|stork|ibis|spoonbill|swan|eagle|owl/i;   // 제미나이 검토 3-3(12/08): 수달·산양·사향노루는 현대 보호종이지 조선의 금렵종이 아니었다(수달피·사향은 오히려 진상품)
const NOTOR_PROTECTED = 5;
const TIGER_FAME = 8;
const COUNTER_STA = { boar: 20, big: 40 };
const STR_GROW = { bird: 0.3, small: 0.4, deer: 0.6, boar: 0.8, big: 1.5, other: 0.4 };
// 종류 분류 (생물 id 로) · 미니게임 · 전리품(가죽은 PELTS 순서 번호: 0 토끼 1 여우 2 사슴 3 멧돼지 4 곰 5 범)
const KINDS = [
  { id: 'small', re: /otter/i, game: 'bar', pelt: 1, loot: [['meat', 1]] },   // 수달: 모피(가죽 1종)
  { id: 'deer',  re: /goral/i, game: 'track', pelt: 2, loot: [['meat', 2]] },   // 산양: 가죽+고기
  { id: 'deer',  re: /musk/i, game: 'track', pelt: 2, loot: [['musk', 1], ['meat', 1]] },   // 사향노루: 사향+가죽(+고기)
  { id: 'rare',  re: PROTECTED, game: 'bar', loot: [['feather', 1]] },
  { id: 'bird',  re: /pheasant|quail|grouse|partridge|pigeon|dove|mallard|duck|goose|teal|bustard/i, game: 'bar', loot: [['meat', 1], ['feather', 2]] },
  { id: 'small', re: /hare$|rabbit/i, game: 'bar', pelt: 0, loot: [['meat', 1]] },
  { id: 'small', re: /fox$/i, game: 'bar', pelt: 1, loot: [] },
  { id: 'deer',  re: /deer$|^roe|elk$|muntjac|moose|wapiti|chital|damadama|waterdeer/i, game: 'track', pelt: 2, loot: [['meat', 3], ['antler', 1]] },
  { id: 'boar',  re: /boar$|warthog/i, game: 'react', pelt: 3, loot: [['meat', 4]] },
  { id: 'big',   re: /bear$/i, game: 'duel', pelt: 4, loot: [['meat', 4], ['gall', 1]] },
  { id: 'big',   re: /tiger$|leopard$/i, game: 'duel', pelt: 5, loot: [], tiger: true },
  { id: 'other', re: /wolf$|leopardcat|badger|marten|weasel|sable|lynx|raccoon|civet|mink|dhole|jackal/i, game: 'bar', pelt: 1, loot: [['meat', 1]] }
];
const LOOT_BASE = { meat: 20, feather: 8, antler: 300, gall: 500, musk: 800 };   // 사향: 약재(웅담 500·녹용 300 보다 비쌈)
const SEASON = { fur: [1.0, 0.85, 1.05, 1.3], meat: [1.0, 0.85, 1.0, 1.1], other: [1, 1, 1, 1] };
const RARITY_K = 0.6, RARITY_MAX = 1.6;
const GAME_CFG = { bar: { rounds: 2, speed: 1.0, zoneW: 0.12 }, track: { rounds: 3, speed: 0.85, zoneW: 0.13, zoneAmp: 0.3, zoneSpeed: 0.4 }, react: { rounds: 2, windowMs: 420 } };
const DUEL_POW = { bear: 70, tiger: 85 };
const AUTO = { base: 0.35, statDiv: 250 };
const PCT = 100;

/* ---------- 도우미 ---------- */
const P = () => (typeof G !== 'undefined' && G ? G.p : null);
const stat = k => { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const kindOf = id => KINDS.find(k => k.re.test(id));
const spName = id => { try { const k = 'an_' + id; if (MG() && FB_NAMES[k]) return L(k); return (window.Species1124 && Species1124.name && Species1124.name(id)) || id; } catch (e) { return id; } };
const peltKey = i => { try { return Object.keys(PELTS)[i]; } catch (e) { return null; } };
function lootKey(k) { return L('loot_' + k); }
function seasonIdx() { const m = (G && G.m) || 1; return m <= 3 ? 0 : m <= 6 ? 1 : m <= 9 ? 2 : 3; }
// 새 전리품을 PELTS 에 품목으로 더한다 (언어마다 그 언어 이름으로 — 기존 가죽도 번들마다 그 언어 이름이다)
function ensureLoot() { try { for (const k in LOOT_BASE) { const n = lootKey(k); if (PELTS && !(n in PELTS)) PELTS[n] = LOOT_BASE[k]; } } catch (e) {} }


// 숫자층이 없는 판(체험판 등): 조선 산에 흔한 짐승 표에서 날마다 같은 표본을 낸다 (기대 마릿수)
const FALLBACK = [['pheasant', 5], ['koreanhare', 4], ['fox', 2], ['waterdeer', 3], ['wildboar', 2], ['asiaticblackbear', 0.4], ['tiger', 0.2]];
const FB_NAMES = {
 an_pheasant:'꿩|Pheasant|キジ|雉鸡|雉雞|Faisán|Faisão|Fasan|Faisan|Фазан|Gà lôi|Burung pegar|Sülün|Bażant|Fagiano|Фазан|ไก่ฟ้า|تدرج|तीतर',
 an_koreanhare:'멧토끼|Korean hare|チョウセンノウサギ|高丽兔|高麗兔|Liebre coreana|Lebre-coreana|Koreahase|Lièvre de Corée|Корейский заяц|Thỏ rừng Triều Tiên|Kelinci Korea|Kore tavşanı|Zając koreański|Lepre coreana|Корейський заєць|กระต่ายป่าเกาหลี|أرنب كوري|कोरियाई खरहा',
 an_fox:'여우|Fox|キツネ|狐狸|狐狸|Zorro|Raposa|Fuchs|Renard|Лиса|Cáo|Rubah|Tilki|Lis|Volpe|Лисиця|สุนัขจิ้งจอก|ثعلب|लोमड़ी',
 an_waterdeer:'고라니|Water deer|キバノロ|獐子|獐子|Ciervo acuático|Veado-d’água|Wasserreh|Hydropote|Водяной олень|Hoẵng nước|Rusa air|Su geyiği|Jelonek błotny|Idropote|Водяний олень|กวางน้ำ|غزال الماء|जल हिरण',
 an_wildboar:'멧돼지|Wild boar|イノシシ|野猪|野豬|Jabalí|Javali|Wildschwein|Sanglier|Кабан|Lợn rừng|Babi hutan|Yaban domuzu|Dzik|Cinghiale|Кабан|หมูป่า|خنزير بري|जंगली सूअर',
 an_asiaticblackbear:'반달가슴곰|Asiatic black bear|ツキノワグマ|亚洲黑熊|亞洲黑熊|Oso negro asiático|Urso-negro-asiático|Kragenbär|Ours à collier|Гималайский медведь|Gấu ngựa|Beruang hitam Asia|Asya kara ayısı|Niedźwiedź himalajski|Orso dal collare|Гімалайський ведмідь|หมีควาย|الدب الأسود الآسيوي|एशियाई काला भालू',
 an_tiger:'범|Tiger|トラ|老虎|老虎|Tigre|Tigre|Tiger|Tigre|Тигр|Hổ|Harimau|Kaplan|Tygrys|Tigre|Тигр|เสือ|نمر|बाघ'
};
function fallbackSeen() {
  const seed = [G.y, G.m, G.d, G.p && G.p.city].join(':'); let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296; };
  const out = [];
  for (const [id, mean] of FALLBACK) { let n = 0; const tries = Math.ceil(mean * 2) + 1; for (let i = 0; i < tries; i++) if (rnd() < mean / tries) n++; if (n > 0) out.push({ id, n, role: 'prey', kind: kindOf(id), prot: PROTECTED.test(id), fb: true }); }
  return out;
}
/* ---------- 오늘 보이는 짐승 ---------- */
function seen(city) {
  try { if (FLED && FLED === fledKey()) return []; } catch (e) {}
  const B = window.BioLayer1207; if (!B) return fallbackSeen();
  let smp = []; try { smp = B.sample(city, 'hunt', SHOW_MAX) || []; } catch (e) { smp = []; }
  const cnt = {};
  for (const s of smp) { if (NOT_HUNT.test(s.id)) continue; const k = kindOf(s.id); if (!k) continue; cnt[s.id] = (cnt[s.id] || 0) + 1; }
  let cell = null; try { cell = B.cell(city); } catch (e) {}
  return Object.keys(cnt).map(id => { const e = cell && cell.species ? cell.species.find(x => x.id === id) : null; return { id, n: cnt[id], role: e ? e.role : 'prey', kind: kindOf(id), prot: PROTECTED.test(id) }; })
    .filter(x => x.role !== 'plant').sort((a, b) => b.n - a.n).slice(0, LIST_MAX);
}

/* ---------- 12/09 설계7c(사용자): 사냥 무기 고르기 ----------
   활은 늘 있음. 조총 = 조총 테크(mil_3_0) 또는 조총을 가짐 · 연노 = 연노 테크(crossbow) 또는 연노를 가짐. 없으면 그 선택지를 안 보여 주고, 활뿐이면 묻지 않는다.
   겨누는 짐승(새·작은 짐승·사슴 따위 bar/track)만 — 멧돼지(창)·곰·범(일기토)은 그대로. 조총을 쏘면 총소리에 그날 이 고을 사냥터 짐승이 모두 달아난다. */
const WEAPONS = [{ k: 'bow' }, { k: 'gun', tech: 'mil_3_0', item: '조총' }, { k: 'xbow', tech: 'crossbow', item: '연노' }];
const WP_DICT = {
 wh_wpick:'무엇으로 사냥할까?|What will you hunt with?|何で狩ろうか？|用什么打猎？|用什麼打獵？|¿Con qué vas a cazar?|Com o que vais caçar?|Womit willst du jagen?|Avec quoi chasser ?|Чем будешь охотиться?|Săn bằng gì đây?|Berburu dengan apa?|Neyle avlanacaksın?|Czym zapolujesz?|Con cosa vuoi cacciare?|Чим полюватимеш?|จะล่าด้วยอะไรดี|بماذا ستصطاد؟|किससे शिकार करेंगे?',
 wp_bow:'활|Bow|弓|弓|弓|Arco|Arco|Bogen|Arc|Лук|Cung|Busur|Yay|Łuk|Arco|Лук|ธนู|قوس|धनुष',
 wp_gun:'조총|Matchlock|火縄銃|鸟铳|鳥銃|Arcabuz|Arcabuz|Luntenflinte|Arquebuse|Фитильное ружьё|Súng hỏa mai|Senapan sumbu|Fitilli tüfek|Arkebuz|Archibugio|Ґнотова рушниця|ปืนคาบชุด|بندقية فتيل|तोड़ेदार बंदूक',
 wp_xbow:'연노|Repeating crossbow|連弩|连弩|連弩|Ballesta de repetición|Besta de repetição|Repetierarmbrust|Arbalète à répétition|Многозарядный арбалет|Liên nỏ|Busur silang beruntun|Tekrarlı arbalet|Kusza powtarzalna|Balestra a ripetizione|Багатозарядний арбалет|หน้าไม้ยิงรัว|قوس نشّاب متكرر|दोहरावदार आड़ी कमान',
 wd_bow:'당겼다 놓아 쏜다 · 바람을 읽는다|Draw and loose · read the wind|引いて放つ · 風を読む|拉弓放箭 · 留意风向|拉弓放箭 · 留意風向|Tensa y suelta · lee el viento|Puxa e solta · lê o vento|Spannen und loslassen · Wind beachten|Bander puis lâcher · lire le vent|Натяни и отпусти · учитывай ветер|Kéo rồi buông · để ý hướng gió|Tarik lalu lepas · baca arah angin|Ger ve bırak · rüzgârı oku|Napnij i puść · uważaj na wiatr|Tendi e scocca · leggi il vento|Натягни й відпусти · зважай на вітер|ง้างแล้วปล่อย · ดูทิศลม|اشدُد ثم أطلِق · راقب الريح|खींचकर छोड़ें और तीर चलाएँ · हवा का रुख देखें',
 wd_gun:'한 발 · 강하다 · 총소리에 짐승이 달아난다|One shot · powerful · the bang scares the game away|一発 · 強い · 銃声で獣が逃げる|只有一发 · 威力大 · 枪声会吓跑野兽|只有一發 · 威力大 · 槍聲會嚇跑野獸|Un disparo · potente · el estruendo ahuyenta a las presas|Um tiro · potente · o estrondo espanta a caça|Ein Schuss · stark · der Knall vertreibt das Wild|Un seul coup · puissant · la détonation fait fuir le gibier|Один выстрел · мощно · грохот распугивает зверя|Một phát · mạnh · tiếng nổ làm thú bỏ chạy|Satu tembakan · kuat · letusannya mengusir buruan|Tek atış · güçlü · patlama avı kaçırır|Jeden strzał · mocny · huk płoszy zwierzynę|Un colpo · potente · lo sparo fa fuggire la selvaggina|Один постріл · потужно · гуркіт розполохує звіра|นัดเดียว · แรง · เสียงปืนทำให้สัตว์หนี|طلقة واحدة · قوية · الدويّ يُفزع الطرائد|एक गोली · शक्तिशाली · गोली की आवाज़ से जानवर भाग जाते हैं',
 wd_xbow:'누를 때마다 한 발 · 여러 발 · 한 발은 약하다|A bolt per click · many bolts · each one weak|押すたびに一発 · 何発も · 一発は弱い|每按一下射一发 · 连发 · 每发较弱|每按一下射一發 · 連發 · 每發較弱|Un virote por clic · muchos virotes · cada uno débil|Um virote por clique · muitos virotes · cada um fraco|Ein Bolzen pro Klick · viele Bolzen · jeder schwach|Un carreau par clic · plusieurs carreaux · chacun faible|Болт за щелчок · много болтов · каждый слабый|Mỗi lần bấm một mũi · nhiều mũi · mỗi mũi yếu|Satu anak panah per klik · banyak anak panah · tiap satu lemah|Her tıklamada bir cıvata · çok cıvata · her biri zayıf|Bełt na kliknięcie · wiele bełtów · każdy słaby|Un dardo per clic · molti dardi · ciascuno debole|Болт за клік · багато болтів · кожен слабкий|กดครั้งละดอก · ยิงหลายดอก · ดอกเดียวเบา|سهم بكل نقرة · سهام كثيرة · كل سهم ضعيف|हर बार दबाने पर एक तीर · कई तीर · हर तीर कमज़ोर',
 wh_fled:'총소리에 사냥터 짐승들이 모두 달아났다|The gunshot sent all the game in the hunting grounds fleeing|銃声で狩り場の獣がみな逃げた|枪声把猎场的野兽都吓跑了|槍聲把獵場的野獸都嚇跑了|El disparo hizo huir a todos los animales del coto|O tiro pôs em fuga toda a caça do terreno|Der Schuss hat alles Wild im Jagdgebiet vertrieben|Le coup de feu a fait fuir tout le gibier du terrain de chasse|Выстрел распугал всех зверей в угодьях|Tiếng súng làm mọi con thú trong bãi săn bỏ chạy|Suara tembakan membuat semua buruan di area berburu kabur|Silah sesi av sahasındaki bütün hayvanları kaçırdı|Strzał rozpłoszył całą zwierzynę z łowiska|Lo sparo ha fatto fuggire tutta la selvaggina della riserva|Постріл розполохав усіх звірів в угіддях|เสียงปืนทำให้สัตว์ในเขตล่าหนีไปหมด|أفزع صوتُ الطلقة كل طرائد أرض الصيد فهربت|गोली की आवाज़ से शिकार क्षेत्र के सभी जानवर भाग गए'
};
const AIM_GAMES = ['bar', 'track'];
function techItemName(tid, ko) { try { const t = (typeof TECHS !== 'undefined' ? TECHS : []).find(x => x.id === tid); return (t && t.prod && t.prod.n) || ko; } catch (e) { return ko; } }
function hasWeapon(w) {
  if (!w.tech) return true;
  const p = P(); if (!p) return false;
  if ((p.techs || []).includes(w.tech)) return true;
  for (const n of [techItemName(w.tech, w.item), w.item]) if (((p.prods || {})[n] || 0) > 0 || ((p.goods || {})[n] || 0) > 0) return true;
  return false;
}
function weaponsOwned() { return WEAPONS.filter(hasWeapon); }
const fledKey = () => [G.y, G.m, G.d, G.p && G.p.city].join(':');
let FLED = null;   // 총을 쏜 날·고을 — 그날은 짐승이 안 보임

/* ---------- 사냥 한 판 ---------- */
async function play(s, a, wk) {
  const k = a.kind;
  if (k.game === 'duel') {
    s.box.parentNode.style.display = 'none';
    let w = false;
    try { w = window.Chase1207 && Chase1207.duel ? await Chase1207.duel(spName(a.id), k.tiger ? 'champion' : 'expert') : false; } catch (e) { w = false; }
    s.box.parentNode.style.display = '';
    return w ? 1 : 0;
  }
  const c = GAME_CFG[k.game] || GAME_CFG.bar;
  const label = L('wh_aim', { n: spName(a.id) });
  const scn = 'hunt', animal = a.id, ease = 1 + 0.6 * clamp(stat('str') / PCT, 0, 1);   // 종목 무대(설계7 12/08): 숲·짐승 그림 — 그림 없으면 옛 화면
  if (k.game === 'react') return MG().reaction(s, { label, rounds: c.rounds, windowMs: c.windowMs * (1 + 0.5 * clamp(stat('str') / PCT, 0, 1)), scene: scn, animal, kind: k.id });
  // 무기: 조총 = 한 발(그림 없는 옛 막대 화면이면 넓은 칸 한 번) · 연노 = 여러 발(좁은 칸) · 활 = 그대로
  const wo = wk === 'gun' ? { rounds: 1, zoneW: c.zoneW * ease * 1.6, ins: L('wd_gun') } : wk === 'xbow' ? { rounds: 4, zoneW: c.zoneW * ease * 0.8, ins: L('wd_xbow') } : { rounds: c.rounds, zoneW: c.zoneW * ease, ins: L(k.game === 'track' ? 'wh_track' : 'wh_bow') };
  return MG().timingBar(s, { label, ins: wo.ins, rounds: wo.rounds, speed: c.speed, zoneW: wo.zoneW, zoneAmp: c.zoneAmp, zoneSpeed: c.zoneSpeed, scene: scn, animal, kind: k.id, ease, weapon: wk || 'bow' });
}
function giveLoot(p, a) {
  const k = a.kind, got = [];
  p.goods = p.goods || {};
  const add = (name, n) => { if (!name || n <= 0) return; p.goods[name] = (p.goods[name] || 0) + n; got.push(name + ' ' + n); };
  if (k.pelt != null) add(peltKey(k.pelt), 1);
  for (const [lk, n] of k.loot) add(lootKey(lk), n);
  return got;
}
async function wildHunt(preset) {
  const p = P(); if (!p || !MG()) return;
  const city = p.city;
  ensureLoot();
  const list = preset ? [preset] : seen(city);
  if (!list.length) { await say(L('wh_none')); return; }
  const s = MG().session({ title: L('wh_title') });
  let a = null, sc = null, wk = 'bow';
  if (s) {
    const i = preset ? 0 : await MG().choice(s, { text: L('wh_pick'), options: list.map(x => ({ label: spName(x.id) + ' ×' + x.n + (x.prot ? ' · ' + L('wh_prot') : ''), desc: L('wh_kind_' + x.kind.id) })) });
    if (i === null) { try { s.close(); } catch (e) {} return; }   // 12/08 R-16: 선택창을 닫으면(취소) 하루·체력을 쓰지 않고 사냥도 하지 않는다
    a = list[i];
    // 12/09 설계7c: 겨누는 짐승이면 가진 무기 중에서 고른다(활뿐이면 묻지 않음, 닫으면 취소)
    const ws = AIM_GAMES.includes(a.kind.game) ? weaponsOwned() : [];
    if (ws.length > 1) {
      const j = await MG().choice(s, { text: L('wh_wpick'), options: ws.map(w => ({ label: L('wp_' + w.k), desc: L('wd_' + w.k) })) });
      if (j === null) { try { s.close(); } catch (e) {} return; }
      wk = ws[j].k;
    }
    if (typeof useDay === 'function' && !(await useDay(STA))) { try { s.close(); } catch (e) {} return; }   // 고른 뒤에만 하루·체력 사용
    sc = await play(s, a, wk);
  } else if (typeof useDay === 'function' && !(await useDay(STA))) return;   // 창이 없으면(건너뛰기 환경) 옛 순서 그대로
  if (!a) a = list[0];
  if (sc === null) sc = Math.random() < clamp(AUTO.base + (stat('str') + stat('tac')) / AUTO.statDiv, 0.05, 0.95) ? 1 : 0;
  const ok = sc >= PASS_SCORE, lines = [];
  if (ok) {
    try { if (window.BioLayer1207) window.BioLayer1207.take(city, a.id, 1); } catch (e) {}
    const got = giveLoot(p, a);
    lines.push(L('wh_got', { n: spName(a.id), g: got.join(', ') }));
    if (a.prot) { p.notor = (p.notor || 0) + NOTOR_PROTECTED; lines.push(L('wh_notor', { v: NOTOR_PROTECTED })); }
    if (a.kind.tiger) { p.fame = (p.fame || 0) + TIGER_FAME; lines.push(L('wh_tiger', { v: TIGER_FAME })); }
    if (typeof grow === 'function') grow('str', STR_GROW[a.kind.id] || STR_GROW.other);
  } else {
    lines.push(L('wh_miss', { n: spName(a.id) }));
    const hurt = a.kind.id === 'big' ? COUNTER_STA.big : a.kind.id === 'boar' ? COUNTER_STA.boar : 0;
    if (hurt) { p.sta = Math.max(0, (p.sta || 0) - hurt); lines.push(L('wh_hurt', { v: hurt })); }
  }
  if (wk === 'gun') lines.push(L('wh_fled'));   // 총소리: 사냥에 쓴 하루가 지난 다음 날까지 이 고을 사냥터 짐승이 모두 달아남(아래 spend 뒤 기록)
  if (s) { await MG().result(s, { head: ok ? L('bg_win') : L('bg_lose'), lines }); s.close(); }
  if (G.news) G.news.push(lines.join(' '));
  if (preset && preset.onDone) preset.onDone(ok);
  if (typeof spend === 'function') await spend(DAYS, STA);
  if (wk === 'gun') { try { FLED = fledKey(); ROAM = null; } catch (e) {} }
}

/* ---------- 값: 계절 · 희귀도 ---------- */
function priceMult(g) {
  const si = seasonIdx(); let m = 1, cat = null;
  const lootNames = {}; for (const k in LOOT_BASE) lootNames[lootKey(k)] = k;
  const pi = Object.keys(PELTS || {}).indexOf(g);
  if (lootNames[g] === 'meat') m *= SEASON.meat[si];
  else if (pi >= 0 && pi < 6) { m *= SEASON.fur[si]; cat = KINDS.find(k => k.pelt === pi); }
  else if (lootNames[g] === 'antler') cat = KINDS.find(k => k.id === 'deer');
  else if (lootNames[g] === 'gall') cat = KINDS.find(k => k.pelt === 4);
  try {
    const c = cat && window.BioLayer1207 && G.p && BioLayer1207.cell(G.p.city);
    if (c && c.species) { const sp = c.species.filter(e => cat.re.test(e.id)); const n = sp.reduce((a, e) => a + e.n, 0), K = sp.reduce((a, e) => a + e.K, 0); if (K > 0) m *= clamp(1 + RARITY_K * (1 - n / K), 1, RARITY_MAX); else m *= RARITY_MAX; }
  } catch (e) {}
  return m;
}
function installPrice() {
  if (typeof peltPrice !== 'function' || peltPrice.__wh1207) return false;
  const _pp = peltPrice;
  const w = function (c, g) { const v = _pp.apply(this, arguments); try { return Math.max(1, Math.round(v * priceMult(g))); } catch (e) { return v; } };
  w.__wh1207 = true; peltPrice = w; return true;
}
function installMenu() {
  if (typeof bActions !== 'function' || bActions.__wh1207) return false;
  const _ba = bActions;
  const w = function (id, c) { const A = _ba.apply(this, arguments) || []; try { if (id === 'hunt' && G && G.p) { ensureLoot(); A.splice(1, 0, { l: L('wh_btn'), fn: wildHunt, day: 1, __lf1207: true }); } } catch (e) {} return A; };
  w.__wh1207 = true; bActions = w; return true;
}

/* ---------- 2D 고을 화면에 돌아다니는 짐승 ----------
   오늘 표본(seen)에서 최대 ROAM_MAX 마리를 고을 바깥쪽 빈 땅에 놓고 느리게 배회시킨다. 밤엔 수가 줄고 밤짐승(여우·멧돼지·삵·올빼미 등) 위주.
   누르면 바로 그 짐승 사냥 미니게임. 그림이 오기 전엔 이모지 실루엣(ROAM_ICON). 3D 마을(설계4)은 건드리지 않는다 — 큰 화면(#view)에 2D 를 그릴 때만. */
const ROAM_MAX = 6, NIGHT_MULT = 0.5;
const ROAM_KIND_MAX = { big: 1, rare: 1, boar: 2 };   // 마을 가에 맹수가 떼로 서성이지 않게
const NOCTURNAL = /fox|boar|leopardcat|badger|owl|raccoon|marten|weasel|tiger|leopard|deer/i;
const ROAM_SPEED = 0.35, ROAM_PAUSE = [1.5, 4], EDGE = 0.25;
const ROAM_ICON = { bird: '🐦', small: '🐇', deer: '🦌', boar: '🐗', big: '🐻', rare: '🦢', other: '🐺' };
const ROAM_ICON_ID = [[/fox$/i, '🦊'], [/tiger$|leopard$/i, '🐅'], [/pheasant/i, '🐓']];
const HIT_R = 1.1;
const SWALLOW_MS = 500;
let swallowUntil = 0;
const night = () => { try { return typeof isNightT === 'function' && isNightT(); } catch (e) { return false; } };
const icon = a => { for (const [re, ch] of ROAM_ICON_ID) if (re.test(a.id)) return ch; return ROAM_ICON[a.kind.id] || '🐾'; };
let ROAM = null;
function roamKey() { return [G.y, G.m, G.d, G.p.city, night() ? 'n' : 'd'].join(':'); }
function roamBuild(N, road) {
  const list = seen(G.p.city).filter(x => !night() || NOCTURNAL.test(x.id));
  const pool = []; for (const x of list) for (let i = 0; i < x.n; i++) pool.push(x);
  const cap = Math.round(ROAM_MAX * (night() ? NIGHT_MULT : 1));
  const out = [];
  for (let i = 0; i < pool.length * 2 && out.length < cap; i++) { const x = pool[(i * 7) % pool.length]; if (out.filter(o => o.a === x).length >= x.n) continue; const km = ROAM_KIND_MAX[x.kind.id]; if (km != null && out.filter(o => o.a.kind.id === x.kind.id).length >= km) continue; const [gx, gy] = spot(N, road); out.push({ a: x, gx, gy, tx: gx, ty: gy, wait: Math.random() * ROAM_PAUSE[1], face: 1 }); }
  return out;
}
/* 12/08 사용자: 짐승은 마을 안(길·건물 사이)에 두지 말고 「사냥터」 둘레에서만 돌아다니게. 사냥터 건물(id hunt)의 칸 둘레 ZONE_R 안, 길·다른 건물·나무 자리는 피한다. */
const ZONE_R = 2.6, ZONE_CLEAR = 1.3;   // 사냥터 건물 뒤·옆 숲(판 가장자리)만, 다른 건물·나무에서 1.3칸 이상
function huntZone(L2) { const o = L2 && L2.objs && L2.objs.find(x => x.id === 'hunt'); return o ? { cx: o.gx, cy: o.gy } : { cx: 1.2, cy: 1.2 }; }
function zoneOk(L2, N, gx, gy, clr) {
  const Z = huntZone(L2); if (gx < 0.3 || gy < 0.3 || gx > 2.0 || gy > 2.0 || gx + gy > 1.9 ||   /* 12/08: 사냥터 산 쪽(건물 뒤·옆)만 — 합이 크면 화면에서 포목점 지붕까지 내려옴 */  Math.hypot(gx - Z.cx, gy - Z.cy) > ZONE_R) return false;
  if (Math.hypot(gx - Z.cx, gy - Z.cy) < 0.5) return false;   // 건물 바로 자리
  if (L2.road && L2.road.has(Math.floor(gx) + ',' + Math.floor(gy))) return false;
  for (const o of (L2.objs || [])) if (o.id !== 'hunt' && o.gx != null && Math.hypot(gx - o.gx, gy - o.gy) < (clr || ZONE_CLEAR)) return false;
  return true;
}
function spot(N, L2) { const Z = huntZone(L2); for (const clr of [ZONE_CLEAR, 1.0, 0.75]) for (let k = 0; k < 80; k++) { const a = Math.random() * Math.PI * 2, r = 0.4 + Math.random() * (ZONE_R - 0.4), gx = Z.cx + Math.cos(a) * r, gy = Z.cy + Math.sin(a) * r; if (zoneOk(L2, N, gx, gy, clr)) return [gx, gy]; } return [Math.max(0.4, Z.cx - 0.6), Math.max(0.4, Z.cy - 0.6)]; }
const SPR = { pheasant: 'pheasant', hare: 'rabbit', fox: 'fox', deer: 'deer', boar: 'boar', crane: 'crane', bear: 'bear', tiger: 'tiger', wolf: 'wolf' }, SPR_IMG = {}, ROAM_FR = 3;   // 12/09 설계7c: 토끼 = ally 목각 img/roam/rabbit(옛 hare 그림 대신) · 12/08 ally 배회 짐승 9종 × 걷기 3프레임(img/roam/<종>.webp, 오른쪽 보기)
function sprKey(a) { const id = String(a.id || ''), k = (a.kind && a.kind.id) || '';
  if (/crane|stork|ibis|spoonbill|swan|goose|duck|teal|egret|heron/i.test(id)) return 'crane';
  if (/pheasant|quail|partridge|grouse|owl|eagle|hawk|bird/i.test(id) || k === 'bird') return 'pheasant';
  if (/hare|rabbit|squirrel|marmot/i.test(id) || k === 'small') return 'hare';
  if (/tiger|leopard|lynx/i.test(id)) return 'tiger';
  if (/bear/i.test(id)) return 'bear';
  if (/wolf|jackal|dhole/i.test(id)) return 'wolf';
  if (/fox|raccoon|badger|marten|sable|weasel|cat/i.test(id)) return 'fox';
  if (/deer|goral|elk|antelope/i.test(id) || k === 'deer') return 'deer';
  return 'boar'; }
function sprite(name) { let e = SPR_IMG[name]; if (e) return e.ok ? e.im : null; e = SPR_IMG[name] = { ok: false, im: new Image(), tried: 0 }; e.im.onload = () => { e.ok = true; }; e.im.onerror = () => { if (e.tried++ === 0) e.im.src = 'img/roam/' + SPR[name] + '.png'; }; e.im.src = 'img/roam/' + SPR[name] + '.webp'; return null; }
function roamBuild(N, L2) {
  const list = seen(G.p.city).filter(x => !night() || NOCTURNAL.test(x.id));
  const pool = []; for (const x of list) for (let i = 0; i < x.n; i++) pool.push(x);
  const cap = Math.round(ROAM_MAX * (night() ? NIGHT_MULT : 1));
  const out = [];
  for (let i = 0; i < pool.length * 2 && out.length < cap; i++) { const x = pool[(i * 7) % pool.length]; if (out.filter(o => o.a === x).length >= x.n) continue; const km = ROAM_KIND_MAX[x.kind.id]; if (km != null && out.filter(o => o.a.kind.id === x.kind.id).length >= km) continue; const [gx, gy] = spot(N, L2); out.push({ a: x, gx, gy, tx: gx, ty: gy, wait: Math.random() * ROAM_PAUSE[1], face: 1, moving: false }); }
  return out;
}
let lastT = 0;
function roamDraw(cv, UIST, t) {
  if (!cv || cv.id !== 'view' || typeof UI === 'undefined' || UI.mode !== 'town' || !G || !G.p) return;
  const L2 = UIST.layout; if (!L2 || typeof TOWN === 'undefined') return;
  const N = TOWN.N, key = roamKey();
  if (!ROAM || ROAM.key !== key) ROAM = { key, list: roamBuild(N, L2) };
  const now = performance.now(), dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0; lastT = now;
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const sc = Math.min(W / (N * 64 + 30), H / (N * 32 + 110)), hw = 32 * sc, hh = 16 * sc, ox = W / 2, oy = (H - N * 2 * hh) / 2 + 30 * sc;
  const Pp = (gx, gy) => [ox + (gx - gy) * hw, oy + (gx + gy) * hh];
  for (const r of ROAM.list) {
    if (r.wait > 0) { r.wait -= dt; r.moving = false; }
    else { const dx = r.tx - r.gx, dy = r.ty - r.gy, d = Math.hypot(dx, dy); if (d < 0.05) { let q = null; for (let k = 0; k < 12 && !q; k++) { const a = Math.random() * Math.PI * 2, len = 0.6 + Math.random() * 1.6, nx = r.gx + Math.cos(a) * len, ny = r.gy + Math.sin(a) * len; if (zoneOk(L2, N, nx, ny, 0.75)) q = [nx, ny]; } if (!q) q = spot(N, L2); r.tx = q[0]; r.ty = q[1]; r.wait = ROAM_PAUSE[0] + Math.random() * (ROAM_PAUSE[1] - ROAM_PAUSE[0]); r.moving = false; } else { r.moving = true; const st = Math.min(d, ROAM_SPEED * dt), nx = r.gx + dx / d * st, ny = r.gy + dy / d * st; if (zoneOk(L2, N, nx, ny, 0.75)) { r.gx = nx; r.gy = ny; } else { r.tx = r.gx; r.ty = r.gy; } r.face = (dx - dy) >= 0 ? 1 : -1; } }
    const [x, y] = Pp(r.gx, r.gy); r.sx = x; r.sy = y; r.sr = hh * HIT_R * 2;
    g.save(); g.globalAlpha = 0.25; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, hh * 0.9, hh * 0.35, 0, 0, Math.PI * 2); g.fill(); g.restore();
    const im = sprite(sprKey(r.a)); if (im && im.naturalWidth) { const fw = im.naturalWidth / ROAM_FR, fh = im.naturalHeight, sw = hh * 3.4, sh = sw * fh / fw, fr = r.moving ? Math.floor(now / 170 + r.gx * 3) % ROAM_FR : 0; g.save(); g.translate(x, y); g.scale(r.face, 1); g.drawImage(im, fr * fw, 0, fw, fh, -sw / 2, -sh * 0.92, sw, sh); g.restore(); r.sr = sh * 0.6; r.hy = sh * 0.45; continue; }
    r.hy = hh * 0.9;
    g.save(); g.translate(x, y - hh * 0.9); g.scale(r.face, 1); g.font = Math.round(hh * 1.8) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon(r.a), 0, Math.sin(now / 250 + r.gx) * hh * 0.08); g.restore();
  }
}
function roamHit(e) {
  if (!ROAM || typeof UI === 'undefined' || UI.mode !== 'town' || UI.busy) return;
  const cv = document.getElementById('view'); if (!cv || e.target !== cv) return;
  const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) * cv.width / rc.width, y = (e.clientY - rc.top) * cv.height / rc.height;
  const r = ROAM.list.find(o => o.sx != null && Math.hypot(o.sx - x, o.sy - (o.hy || o.sr / 2) - y) < Math.max(o.sr, 24));
  if (!r) return;
  e.stopImmediatePropagation(); e.preventDefault(); swallowUntil = performance.now() + SWALLOW_MS;
  UI.busy = true;
  wildHunt(Object.assign({}, r.a, { onDone: ok => { if (ok && ROAM) ROAM.list = ROAM.list.filter(o => o !== r); } })).finally(() => { UI.busy = false; try { if (typeof refresh === 'function') refresh(); } catch (e2) {} });
}
function installRoam() {
  if (typeof drawTown !== 'function' || drawTown.__wh1207) return false;
  const _dt = drawTown;
  const w = function (cv, G2, UIST, t) { const r = _dt.apply(this, arguments); try { roamDraw(cv, UIST, t); } catch (e) {} return r; };
  w.__wh1207 = true; drawTown = w;
  document.addEventListener('pointerdown', roamHit, true);
  // 짐승을 누른 뒤 따라오는 click 은 건물 누르기로 넘어가지 않게 막는다
  document.addEventListener('click', e => { if (performance.now() < swallowUntil && e.target && e.target.id === 'view') { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  return true;
}

function install() { if (MG()) { MG().addDict(FB_NAMES); MG().addDict(WP_DICT); } const a = installMenu(), b = installPrice(), d = installRoam(); return a && b && d; }

window.WildHunt1207 = { wildHunt, seen, priceMult, KINDS, LOOT_BASE, PROTECTED, roam: () => ROAM, weaponsOwned, fled: () => FLED };
if (!install()) window.addEventListener('load', install);
})();
