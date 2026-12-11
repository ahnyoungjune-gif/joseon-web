/* ==== drain1211.js (12/11 설계4, 오너 질문·master 전달 — 물 빼는 배수 기계 테크 3단계)
   techs.js 의 「수차·양수기」(waterwheel)는 물을 퍼 올려 논에 대는 기계라, 고인 물을 빼는 기계를 시대별로 더한다.
   techs.js·tech_v3_1210.js·nation.js 는 고치지 않는다. tech1207.js·techvet1211.js 와 같은 방식: TECHS·TECH·CHAINS 에 더하기만 하고 이미 있는 id 는 건드리지 않는다.
   연구비는 techcost1211.js 가 연구점(techCost)×시대 단가로 붙인다(여기서 값을 두지 않음). 저장 구조는 바뀌지 않는다(p.techs 에 id 만 들어감, savever SCHEMA 그대로).
   효과
     · city{agri·san·mind} — 엔진 기존 키(낮은 논 개간 = 농업, 도시 침수 줄임 = 위생·민심)
     · drain.flood — 홍수(장마철 7·8월, nation.js DISASTERS 'flood') 피해를 그만큼 되돌림. 공학자 건축물 guard 와 합쳐 TUNE.capAll 까지
     · drain.mine  — 땅 칸 광산·채석 시설(tiles.js IMPS mine·quarry) 달 생산 +
   근거(이름·연도) — 글에는 괄호를 쓰지 않고 여기와 배수테크_보고.md 에만 적는다
     · 용두레: 낮은 곳의 물을 높은 곳으로 퍼 올리는 기구, 『훈민정음해례』에 이 말이 나옴 — 한국민족문화대백과 「용두레」 https://encykorea.aks.ac.kr/Article/E0039442
     · 무자위(답차): 발로 밟아 돌려 물을 자아올림, 조선 후기 또는 일제강점기 이후 농촌·염전에서 널리 씀 — 같은 사전 「무자위」 E0019222 · 「수차」 E0031715
       고인 물을 「빼는」 쓰임은 위 사전 글에 따로 나오지 않음 → 출처 없음(퍼 올리는 기구를 낮은 논 물 빼기에 쓰는 것은 게임 설정)
     · 증기 배수: 뉴커먼 기관 1712년 더들리 성 근처, 광산 물 빼기에 씀 — Britannica 「Thomas Newcomen」 / 크루키우스 증기 양수장 1849년, 하를레메르메이르 호수를 1849~1852년에 말림 — ASME 랜드마크 #153
     · 전기 배수 펌프장: 서울시 빗물펌프장 — 상습 저지대 침수 해소, 신이문 빗물펌프장 2013.11~2015.8 증설 — 서울시 주택분야 누리집 2015-08-25 글. 한국 첫 전기 배수 펌프장 연도는 출처 없음
   체험판: 1단계가 조선 후기(시대 3)라 체험판 두 해 안에 닿지 않음 → 넣지 않는다(DEMO years≤2). 소리 없음. */
(function () {
'use strict';
if (window.__DRAIN1211) return;
if (typeof TECHS === 'undefined' || typeof TECH === 'undefined' || typeof CHAINS === 'undefined') return;
if (window.DEMO && +window.DEMO.years <= 2) return;
window.__DRAIN1211 = true;

const TUNE = { capAll: 0.75, on: true };   // 배수 기계 + 공학자 건축물 guard 를 합친 홍수 되돌림 상한
/* [id, 분야, 시대, 선행, 효과, 빌릴 아이콘(기술 id)] */
const DEFS = [
 ['drain_dure', 'agri', 3, ['waterwheel'], { city: { agri: 2 }, drain: { flood: 0.10, mine: 0.10 } }, 'waterwheel'],
 ['drain_steam', 'eng', 5, ['drain_dure', 'steam'], { city: { agri: 1 }, drain: { flood: 0.15, mine: 0.20 } }, 'steam'],
 ['drain_elec', 'eng', 7, ['drain_steam', 'electric'], { city: { san: 2, mind: 1 }, drain: { flood: 0.20, mine: 0.10 } }, 'electric'],
];
const LANG18 = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar'];   // 새 8개 언어(hi·ms·nl·sv·cs·hu·fil·ro)는 영어
/* 이름|한 줄 — 18개 언어 순서 LANG18 */
const TX = {
 drain_dure: [
  '용두레·무자위 물 퍼내기|낮은 논에 고인 물을 용두레로 퍼내고, 무자위를 발로 밟아 돌려 물을 넘긴다.',
  'Scoop and treadwheel drainage|Scoop standing water out of low paddies with a swing scoop, and tread a water wheel to lift it away.',
  '振りつるべ・踏み車の排水|低い田にたまった水を振りつるべで汲み出し、踏み車を踏んで水を外へ送る。',
  '戽斗与踏车排水|用戽斗舀出低洼稻田的积水，再踩水车把水送走。',
  '戽斗與踏車排水|用戽斗舀出低窪稻田的積水，再踩水車把水送走。',
  'Drenaje con cucharón y noria de pedal|Se achica el agua estancada de los arrozales bajos con un cucharón y se pisa una noria para sacarla.',
  'Drenagem com concha e roda de pisar|A água parada dos arrozais baixos é retirada com uma concha e uma roda de pisar a leva para fora.',
  'Entwässerung mit Schaufel und Tretrad|Stehendes Wasser wird mit der Schwingschaufel aus tiefen Reisfeldern geschöpft und mit dem Tretrad weggehoben.',
  'Drainage à l’écope et à la roue à pédales|On écope l’eau stagnante des rizières basses et on la rejette en actionnant une roue à pédales.',
  'Осушение черпаком и ножным колесом|Стоячую воду из низких рисовых полей вычерпывают черпаком и откачивают ножным водяным колесом.',
  'Tát nước bằng gàu dai và guồng đạp|Tát nước đọng ở ruộng trũng bằng gàu dai và đạp guồng nước để đưa nước ra.',
  'Pengeringan dengan gayung dan kincir injak|Air yang menggenang di sawah rendah ditimba dengan gayung ayun dan dialirkan keluar dengan kincir injak.',
  'Kepçe ve ayak çarkıyla su boşaltma|Alçak çeltik tarlalarında biriken su kepçeyle boşaltılır, ayakla çevrilen su çarkıyla dışarı atılır.',
  'Odwadnianie czerpakiem i kołem deptakowym|Stojącą wodę z nisko położonych pól ryżowych wybiera się czerpakiem i odprowadza kołem deptakowym.',
  'Drenaggio a sessola e ruota a pedali|L’acqua stagnante delle risaie basse si toglie con una sessola e si solleva via con una ruota a pedali.',
  'Осушення черпаком і ножним колесом|Стоячу воду з низьких рисових полів вичерпують черпаком і відкачують ножним водяним колесом.',
  'การวิดน้ำด้วยกระบุงโยงและระหัด|วิดน้ำที่ขังในนาลุ่มด้วยกระบุงโยง แล้วถีบระหัดวิดน้ำออกไป',
  'التصريف بالمغرفة والعجلة الدوّاسة|يُغرف الماء الراكد من حقول الأرز المنخفضة بمغرفة متأرجحة ويُرفع بعيدًا بعجلة مائية تُدار بالقدم.'],
 drain_steam: [
  '증기 배수 펌프|증기기관으로 펌프를 돌려 물이 차는 광산과 낮은 땅의 물을 뽑아낸다.',
  'Steam drainage pump|A steam engine drives pumps that drain flooded mines and low-lying land.',
  '蒸気排水ポンプ|蒸気機関でポンプを動かし、水の湧く鉱山や低地の水を汲み出す。',
  '蒸汽排水泵|用蒸汽机带动水泵，抽干进水的矿井和低洼地。',
  '蒸汽排水泵|用蒸汽機帶動水泵，抽乾進水的礦井和低窪地。',
  'Bomba de drenaje a vapor|Una máquina de vapor mueve bombas que desaguan minas inundadas y tierras bajas.',
  'Bomba de drenagem a vapor|Uma máquina a vapor move bombas que drenam minas alagadas e terras baixas.',
  'Dampf-Entwässerungspumpe|Eine Dampfmaschine treibt Pumpen an, die geflutete Gruben und tiefes Land entwässern.',
  'Pompe d’exhaure à vapeur|Une machine à vapeur actionne des pompes qui assèchent les mines noyées et les terres basses.',
  'Паровой водоотливный насос|Паровая машина приводит насосы, откачивающие воду из затопленных рудников и низин.',
  'Bơm thoát nước hơi nước|Máy hơi nước chạy bơm, hút cạn nước ở mỏ ngập và vùng đất trũng.',
  'Pompa drainase uap|Mesin uap menggerakkan pompa yang mengeringkan tambang banjir dan dataran rendah.',
  'Buharlı drenaj pompası|Buhar makinesi, su basmış madenleri ve alçak arazileri boşaltan pompaları çalıştırır.',
  'Parowa pompa odwadniająca|Maszyna parowa napędza pompy, które osuszają zalane kopalnie i niziny.',
  'Pompa di drenaggio a vapore|Una macchina a vapore aziona pompe che prosciugano miniere allagate e terre basse.',
  'Паровий водовідливний насос|Парова машина рухає насоси, що відкачують воду з затоплених копалень і низин.',
  'ปั๊มระบายน้ำไอน้ำ|เครื่องจักรไอน้ำขับปั๊มสูบน้ำออกจากเหมืองที่น้ำท่วมและที่ลุ่มต่ำ',
  'مضخة تصريف بخارية|يدير محرك بخاري مضخات تُفرغ المناجم المغمورة والأراضي المنخفضة من الماء.'],
 drain_elec: [
  '전기 배수 펌프장|큰비가 오면 낮은 동네에 모인 빗물을 전기 펌프로 강에 퍼낸다. 도시 침수가 준다.',
  'Electric drainage pumping station|In heavy rain, electric pumps lift rainwater out of low neighborhoods into the river, so towns flood less.',
  '電動排水機場|大雨のとき、低い町にたまった雨水を電動ポンプで川へ排出し、市街の浸水を減らす。',
  '电力排涝泵站|暴雨时，电动水泵把低洼街区的雨水排进河里，城市内涝减少。',
  '電力排澇泵站|暴雨時，電動水泵把低窪街區的雨水排進河裡，城市淹水減少。',
  'Estación eléctrica de bombeo de drenaje|Con lluvias fuertes, bombas eléctricas sacan el agua de los barrios bajos hacia el río y la ciudad se inunda menos.',
  'Estação elétrica de bombeamento de drenagem|Com chuva forte, bombas elétricas tiram a água dos bairros baixos para o rio e a cidade alaga menos.',
  'Elektrisches Schöpfwerk|Bei Starkregen heben elektrische Pumpen das Regenwasser aus tiefen Vierteln in den Fluss; die Stadt wird seltener überflutet.',
  'Station de pompage électrique|Par fortes pluies, des pompes électriques rejettent au fleuve l’eau des quartiers bas : la ville est moins inondée.',
  'Электрическая дренажная насосная станция|В ливень электрические насосы откачивают дождевую воду из низких кварталов в реку, и город меньше затапливает.',
  'Trạm bơm tiêu nước bằng điện|Khi mưa lớn, bơm điện đẩy nước mưa ở khu phố trũng ra sông, thành phố ít ngập hơn.',
  'Stasiun pompa drainase listrik|Saat hujan lebat, pompa listrik membuang air hujan dari permukiman rendah ke sungai sehingga kota jarang banjir.',
  'Elektrikli drenaj pompa istasyonu|Şiddetli yağmurda elektrikli pompalar alçak mahallelerdeki yağmur suyunu nehre basar; kent daha az su basar.',
  'Elektryczna przepompownia odwadniająca|W ulewę pompy elektryczne przepompowują deszczówkę z nisko położonych dzielnic do rzeki i miasto rzadziej zalewa.',
  'Idrovora elettrica|Con le piogge forti, pompe elettriche sollevano l’acqua dai quartieri bassi verso il fiume: la città si allaga meno.',
  'Електрична дренажна насосна станція|Під час зливи електричні насоси відкачують дощову воду з низьких кварталів у річку, і місто менше затоплює.',
  'สถานีสูบน้ำระบายน้ำไฟฟ้า|เมื่อฝนตกหนัก ปั๊มไฟฟ้าสูบน้ำฝนจากย่านที่ลุ่มลงแม่น้ำ เมืองจึงน้ำท่วมน้อยลง',
  'محطة ضخ كهربائية لتصريف المياه|عند الأمطار الغزيرة ترفع مضخات كهربائية مياه الأمطار من الأحياء المنخفضة إلى النهر فتقل فيضانات المدينة.'],
};
/* 효과 글·소식 — [홍수, 광산, 소식] */
const FX = {
 ko: ['홍수 피해 −{p}%', '광산 생산 +{p}%', '{c}: 물 빼는 기계 덕에 홍수 피해를 {p}% 덜었다'],
 en: ['Flood damage −{p}%', 'Mine output +{p}%', '{c}: drainage machines cut the flood damage by {p}%'],
 ja: ['洪水被害 −{p}%', '鉱山の産出 +{p}%', '{c}：排水の機械のおかげで洪水被害が{p}%減った'],
 'zh-CN': ['洪灾损失 −{p}%', '矿山产量 +{p}%', '{c}：多亏排水机械，洪灾损失减少了{p}%'],
 'zh-TW': ['洪災損失 −{p}%', '礦山產量 +{p}%', '{c}：多虧排水機械，洪災損失減少了{p}%'],
 es: ['Daños por inundación −{p}%', 'Producción minera +{p}%', '{c}: las máquinas de drenaje redujeron los daños de la inundación un {p}%'],
 pt: ['Danos de enchente −{p}%', 'Produção das minas +{p}%', '{c}: as máquinas de drenagem reduziram os danos da enchente em {p}%'],
 de: ['Hochwasserschäden −{p}%', 'Bergwerksertrag +{p}%', '{c}: Entwässerungsmaschinen senkten die Hochwasserschäden um {p}%'],
 fr: ['Dégâts des crues −{p}%', 'Production minière +{p}%', '{c} : les machines d’assèchement ont réduit les dégâts de la crue de {p}%'],
 ru: ['Ущерб от наводнений −{p}%', 'Добыча рудников +{p}%', '{c}: водоотливные машины уменьшили ущерб от наводнения на {p}%'],
 vi: ['Thiệt hại lũ −{p}%', 'Sản lượng mỏ +{p}%', '{c}: nhờ máy thoát nước, thiệt hại lũ giảm {p}%'],
 id: ['Kerugian banjir −{p}%', 'Hasil tambang +{p}%', '{c}: mesin drainase mengurangi kerugian banjir {p}%'],
 tr: ['Sel hasarı −%{p}', 'Maden üretimi +%{p}', '{c}: drenaj makineleri sel hasarını %{p} azalttı'],
 pl: ['Szkody powodziowe −{p}%', 'Wydobycie kopalń +{p}%', '{c}: maszyny odwadniające zmniejszyły szkody powodziowe o {p}%'],
 it: ['Danni da alluvione −{p}%', 'Produzione mineraria +{p}%', '{c}: le macchine di drenaggio hanno ridotto i danni dell’alluvione del {p}%'],
 uk: ['Збитки від повеней −{p}%', 'Видобуток копалень +{p}%', '{c}: водовідливні машини зменшили збитки від повені на {p}%'],
 th: ['ความเสียหายจากน้ำท่วม −{p}%', 'ผลผลิตเหมือง +{p}%', '{c}: เครื่องระบายน้ำช่วยลดความเสียหายจากน้ำท่วมลง {p}%'],
 ar: ['أضرار الفيضانات −{p}%', 'إنتاج المناجم +{p}%', '{c}: خفّضت آلات التصريف أضرار الفيضان بنسبة {p}%'],
};
const curLang = () => { try { return (typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : window.LANG) || 'ko'; } catch (e) { return window.LANG || 'ko'; } };
const li = () => { const i = LANG18.indexOf(curLang()); return i < 0 ? 1 : i; };   // 모르는 언어(새 8개 포함) → 영어
const fxT = (k, o) => { const t = (FX[curLang()] || FX.en)[k]; return t.replace(/\{(\w+)\}/g, (_, x) => (o[x] != null ? o[x] : '')); };
const bad = [], ids = [];
for (const [id, lane, era, req, fx, icon] of DEFS) {
  if (TECH[id]) continue;
  const reqOk = req.filter(r => { if (TECH[r] || DEFS.some(d => d[0] === r)) return true; bad.push(id + '←' + r); return false; });
  const [n, flavor] = TX[id][li()].split('|');
  const eff = [fxT(0, { p: Math.round(fx.drain.flood * 100) }), fxT(1, { p: Math.round(fx.drain.mine * 100) })].join(' · ');
  const eraN = (typeof ERA_N !== 'undefined' && ERA_N[era]) || '';
  const laneN = (typeof FIELD_N !== 'undefined' && FIELD_N[lane]) || lane;
  const t = Object.assign({ id, n, f: [lane], t: era, lv: 0, lane, cat: (typeof FIELD_CAT !== 'undefined' && FIELD_CAT[lane]) || 'prod', req: reqOk, d: eraN + ' · ' + laneN + ' — ' + flavor + ' ' + eff, gen: false, drain1211: true }, fx);
  TECHS.push(t); TECH[id] = t; ids.push(id);
  if (CHAINS[lane]) CHAINS[lane].push(id);
  try { if (typeof TECH_ICON !== 'undefined' && TECH_ICON[id] == null) TECH_ICON[id] = TECH_ICON[icon]; } catch (e) { }
}
if (typeof TT !== 'undefined') TT.cache = {};
if (bad.length) console.warn('[drain1211] 없는 선행 기술 건너뜀:', bad.join(', '));

/* 내가 가진 배수 효과 합 */
const hasT = id => { try { return !!(G && G.p && G.p.techs.includes(id)); } catch (e) { return false; } };
function sum(k) { let v = 0; for (const id of ids) if (hasT(id)) v += (TECH[id].drain || {})[k] || 0; return v; }

/* 홍수 되돌림 — nation.js disasters() 는 닫힌 함수라 공학자 건축물(eng_bld1211.js)과 같이 소식 줄(「!홍수 — 고을」)로 알아낸다 */
function ownedC() { try { return Object.values(G.cities).filter(c => c && c.owner === 'player'); } catch (e) { return []; } }
function afterMonthly(snap, n0) {
  const share0 = sum('flood'); if (!(share0 > 0) || !TUNE.on) return;
  const d = (window.DISASTERS || []).find(x => x.id === 'flood'); if (!d) return;
  const lines = (G.news || []).slice(n0).filter(t => typeof t === 'string' && t[0] === '!');
  for (const c of ownedC()) {
    const sn = snap[c.id]; if (!sn) continue;
    if (!lines.some(t => t.indexOf(d.n) >= 0 && t.indexOf(c.name) > t.indexOf(d.n))) continue;
    let eg = 0; try { if (window.EngBld1211 && typeof EngBld1211.guardOf === 'function') eg = EngBld1211.guardOf(c, 'flood') || 0; } catch (e) { }
    const g = Math.max(0, Math.min(share0, TUNE.capAll - eg)); if (!(g > 0)) continue;
    const prep = (d.guard || []).filter(hasT).length / Math.max(1, (d.guard || []).length) * 0.85;
    const lost = Math.round(sn.pop * d.loss * (1 - prep)), back = Math.round(lost * g);
    c.pop = (c.pop || 0) + back;
    for (const [k, v] of Object.entries(d.fx || {})) c[k] = Math.max(0, Math.min(100, (c[k] || 0) - v * (1 - prep) * g));
    G.news.push(fxT(2, { c: c.name, p: Math.round(g * 100) }));
    st().log.push({ y: G.y, m: G.m, c: c.id, g: +g.toFixed(2), back }); while (st().log.length > 20) st().log.shift();
  }
}
function st() { const g = G; if (!g.drain1211 || typeof g.drain1211 !== 'object') g.drain1211 = { log: [] }; if (!Array.isArray(g.drain1211.log)) g.drain1211.log = []; return g.drain1211; }
let wrapped = false;
function wrapMonthly() {
  if (wrapped) return true; if (typeof window.monthly !== 'function') return false;
  const _m = window.monthly;
  const f = function () {
    let snap = null, n0 = 0;
    try { snap = {}; for (const c of ownedC()) snap[c.id] = { pop: c.pop }; n0 = (G.news || []).length; } catch (x) { }
    const r = _m.apply(this, arguments);
    try { if (G && G.p) afterMonthly(snap || {}, n0); } catch (x) { console.error('[drain1211]', x); }
    return r;
  };
  Object.assign(f, _m); f.__drain = 1; window.monthly = f; wrapped = true; return true;
}
/* 광산 생산 — tiles.js impOut(im, j) 를 감싼다(estate.js 도 같은 방식으로 감쌈) */
let wrappedO = false;
const MINE_K = { mine: 1, quarry: 1 };
function wrapOut() {
  if (wrappedO) return true; if (typeof window.impOut !== 'function') return false;
  const _o = window.impOut;
  window.impOut = function (im, j) {
    const o = _o.apply(this, arguments);
    try { const b = sum('mine'); if (o && im && MINE_K[im.k] && b > 0) { const r = {}; for (const [k, v] of Object.entries(o)) r[k] = typeof v === 'number' ? Math.round(v * (1 + b)) : v; return r; } } catch (e) { }
    return o;
  };
  wrappedO = true; return true;
}
/* 댐 연결(12/11 master 채택): 「수력 발전 (댐)」 eng_hydro 연구 뒤 공학자 건축물 「댐(수력발전)」 eb_dam 효과 ×1.5.
   건축물 데이터(eng_buildings1211.json)는 고치지 않고, 실행 때 그 건물의 특수 목록에 기존 키 techBoost 를 하나 더한다(eng_bld1211.js 가 매달 처리·카드에 글).
   저장 구조 그대로(eng_bld1211 의 건물 기록 r.tb 를 그대로 씀). 기술 설명 끝에 한 줄. */
const DAM_MUL = 1.5;
const DAM_TX = { ko: '공학자 건축물 「{b}」 효과 ×{m}', en: 'Engineer building 「{b}」: effect ×{m}', ja: '技術者の建築物「{b}」の効果 ×{m}', 'zh-CN': '工程师建筑「{b}」效果 ×{m}', 'zh-TW': '工程師建築「{b}」效果 ×{m}',
 es: 'Edificio de ingeniero 「{b}」: efecto ×{m}', pt: 'Edifício de engenheiro 「{b}」: efeito ×{m}', de: 'Ingenieursbau 「{b}」: Wirkung ×{m}', fr: 'Ouvrage d’ingénieur 「{b}」 : effet ×{m}', ru: 'Инженерное сооружение 「{b}」: эффект ×{m}',
 vi: 'Công trình kỹ sư 「{b}」: hiệu ứng ×{m}', id: 'Bangunan insinyur 「{b}」: efek ×{m}', tr: 'Mühendis yapısı 「{b}」: etki ×{m}', pl: 'Budowla inżynierska 「{b}」: efekt ×{m}', it: 'Opera d’ingegnere 「{b}」: effetto ×{m}',
 uk: 'Інженерна споруда 「{b}」: ефект ×{m}', th: 'สิ่งก่อสร้างของวิศวกร 「{b}」: ผล ×{m}', ar: 'منشأة المهندس 「{b}」: التأثير ×{m}' };   // 새 8개 언어는 영어
let damDone = false;
function damLink() {
  if (damDone) return true;
  const t = TECH.eng_hydro; if (!t) { damDone = true; return true; }   // tech1207b 가 없는 판(체험판 등)
  const EB = window.EngBld1211; const e = EB && EB.BY && EB.BY.eb_dam; if (!e) return false;
  if (!Array.isArray(e.special)) e.special = [];
  if (!e.special.some(s => s && s.k === 'techBoost')) e.special.push({ k: 'techBoost', tech: 'eng_hydro', mul: DAM_MUL });
  if (!t.__dam1211) {
    let bn = (e.name && (e.name[curLang()] || e.name.en || e.name.ko)) || 'eb_dam'; try { if (typeof EB.L === 'function' && e.i18n && e.i18n.n) { const x = EB.L(e.i18n.n); if (x && x !== e.i18n.n) bn = x; } } catch (x) { }
    t.d = (t.d || '') + ' · ' + (DAM_TX[curLang()] || DAM_TX.en).replace('{b}', bn).replace('{m}', DAM_MUL);
    t.__dam1211 = true; if (typeof TT !== 'undefined') TT.cache = {};
  }
  damDone = true; return true;
}
let tries = 0;
(function hook() { const a = wrapMonthly(), b = wrapOut(), c = damLink(); if ((!a || !b || !c) && ++tries < 60) setTimeout(hook, 500); })();
window.Drain1211 = { ids, DEFS, TX, FX, TUNE, sum, afterMonthly, damLink, DAM_MUL, get wrapped() { return { monthly: wrapped, impOut: wrappedO, dam: damDone }; } };
})();
