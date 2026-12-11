/* ==== techvet1211.js (12/11 설계2, 오너·마스터 결정 — 생리학자가 연구하는 가축 전염병·인수공통감염병 분야 테크 12개)
   설계표: D:\조선입지전_새프로젝트\설계2\생리학자_테크_1211\생리학자_연구분야_테크표.md (실제 사건·연도·출처는 표의 ◎ 만 글에 씀)
   설계4 파일(techs.js·tech_v3_1210.js·techtree.js·techcost1211.js)은 고치지 않는다. tech_v3_1210.js 와 같은 방식: TECHS·TECH·CHAINS 에 더하기만 하고 이미 있는 id 는 건드리지 않는다.
   없는 선행 기술은 건너뛰고 콘솔에 알린다. 연구비는 techcost1211.js 가 연구점(techCost)×시대 단가로 정한다(여기서 값을 따로 두지 않음).
   효과: 기존 키(city{agri,san,biz,road,edu,mind,safe} · mil · trade · tax · rs · sci)만 쓰고, 가축 전염병 사건용 vet(0~1, 피해 줄이는 몫)·vetKind 를 덧붙여 사건 모듈(사건 B안)이 읽는다.
   글: 이름|한 줄. ko·en 은 직접 썼고 나머지 언어는 번역 봇 몫이라 영어로 넘어간다(한글이 새 언어에 보이지 않게). 체험판에는 넣지 않는다(DEMO years≤2). 소리 없음. */
(function () {
'use strict';
if (window.__TECHVET1211) return;
if (typeof TECHS === 'undefined' || typeof TECH === 'undefined' || typeof CHAINS === 'undefined') return;
if (window.DEMO && +window.DEMO.years <= 2) return;
window.__TECHVET1211 = true;
const curLang = () => { try { return (typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : window.LANG) || 'ko'; } catch (e) { return window.LANG || 'ko'; } };
/* [id, 분야, 시대(1 조선 전기 … 7 현대), 선행, 효과, 빌릴 아이콘] — vet = 가축 전염병 피해를 줄이는 몫, vetKind = 어느 병에 듣는지 */
const DEFS = [
 ['vet_isolate', 'animal', 3, ['animal_2_1'], { city: { agri: 1 }, vet: 0.08, vetKind: ['rinder'] }, 49],
 ['vet_port', 'animal', 5, ['animal_4_1', 'med_2_1'], { city: { agri: 1, safe: 1 }, trade: 0.005, vet: 0.1, vetKind: ['all'] }, 64],
 ['vet_station', 'animal', 5, ['animal_5_0'], { city: { agri: 2, san: 1 }, vet: 0.1, vetKind: ['all'] }, 60],
 ['vet_isolate_virus', 'bio', 6, ['med_5_0', 'bio_4_2'], { city: { san: 1 }, rs: 0.008, sci: 6, vet: 0.05, vetKind: ['all'] }, 92],
 ['vet_vaccine', 'animal', 7, ['animal_5_1', 'vet_station'], { city: { agri: 2, san: 1 }, vet: 0.2, vetKind: ['fmd', 'avian', 'rinder'], vaccine: 1 }, 63],
 ['vet_cull', 'animal', 7, ['vet_port', 'animal_6_2'], { city: { agri: 1, mind: -1 }, vet: 0.25, vetKind: ['fmd', 'avian', 'asf'], cull: 1 }, 78],
 ['vet_clean', 'animal', 7, ['vet_vaccine', 'vet_cull'], { city: { agri: 2, safe: 1 }, vet: 0.15, vetKind: ['fmd', 'avian'], clean: 1 }, 93],
 ['vet_zoonosis', 'med', 7, ['vet_isolate_virus', 'med_7_1'], { city: { san: 3 }, rs: 0.006, vet: 0.1, vetKind: ['avian', 'zoo'], zoo: 1 }, 86],
 ['vet_lab', 'bio', 5, ['bio_4_2', 'zoo'], { city: { edu: 1 }, rs: 0.01, sci: 8, lab: 1 }, 83],
 ['vet_feed', 'animal', 7, ['animal_6_2'], { city: { agri: 1, san: 1 }, vet: 0.1, vetKind: ['bse'] }, 73],
 ['vet_asf', 'animal', 7, ['vet_cull', 'vet_port'], { city: { agri: 1, safe: 1 }, vet: 0.2, vetKind: ['asf'] }, 52],
 ['vet_avian', 'animal', 7, ['vet_isolate_virus', 'vet_cull'], { city: { agri: 1, san: 1 }, vet: 0.2, vetKind: ['avian'] }, 50],
 /* 12/11 광견병 워커(설계2 item 380): 광견병 백신 — 미친 짐승 사건(rabies1211.js)의 물림 치료 성공↑·진행 느림·만남 확률↓. 아이콘 321 = med_7_0(주사기) 칸(위 12개와 겹치지 않음). 연구비는 techcost1211.js 규칙 그대로 */
 ['vet_rabies', 'med', 7, ['vet_isolate_virus', 'vet_station'], { city: { san: 1, safe: 1 }, rs: 0.004, vet: 0.12, vetKind: ['rabies'], rabies: 1 }, 321],
];
const TX = {
 ko: {
  vet_isolate: ['가축 병 기록·격리', '소·말이 앓는 병을 적어 두고 앓는 짐승은 따로 가둔다. (조선 시대 소 전염병 기록은 아직 원문으로 확인하지 못했다 — 전해지는 이야기로 둔다)'],
  vet_port: ['가축 검역', '항구와 국경에서 들어오는 짐승을 먼저 살핀다. 바깥에서 들어오는 가축 병을 막는다.'],
  vet_station: ['가축 방역소', '고을마다 방역소를 두어 소독하고 앓는 짐승을 알아낸다. 가축 병 피해가 줄어든다.'],
  vet_isolate_virus: ['병원체 분리·검사', '앓는 짐승에게서 병을 일으키는 알갱이(바이러스)를 가려내 이름을 알아낸다. (1997년 홍콩 조류독감 때 닭에서 바이러스를 분리해 사람 병과 이어 보았다)'],
  vet_vaccine: ['가축 백신 정책', '병이 번지면 살처분만 하지 않고 백신을 먼저 놓는다. (한국은 2010~2011년 구제역 때 살처분으로 못 막고 2010년 12월 백신 접종을 시작했다)'],
  vet_cull: ['살처분·매몰 지침', '병이 번질 때 앓는 곳 둘레의 짐승을 처분하고 묻는 규칙. 번짐은 막지만 일하는 사람과 마을이 힘들다. (2010~2011년 한국 구제역 때 약 350만 마리)'],
  vet_clean: ['백신 청정국 체계', '정기 접종으로 병을 막아 살처분 일이 드물게 한다. (2011년 2월 한국 정부가 6개월마다 접종하는 방안을 검토했다)'],
  vet_zoonosis: ['인수공통감염병 감시', '짐승에서 사람으로 옮는 병을 살핀다. 의사와 생리학자가 함께 일한다. (1997년 홍콩에서 조류독감이 사람에게 옮아 18명이 입원하고 6명이 숨졌다)'],
  vet_lab: ['동물 실험 연구실', '생리학자가 작은 짐승(쥐·토끼·닭·개구리)으로 몸의 움직임을 살핀다. 동물원 등에서 받아 온다. 보이는 장면 없이 글과 그림 기호로만.'],
  vet_feed: ['소 사료 규제', '소에게 먹이는 사료를 규제해 소의 병을 막는다. (1986년 영국에서 소 해면상뇌증이 확인됐다 — 연도는 확인 대기)'],
  vet_asf: ['아프리카돼지열병 대응', '돼지 이동을 막고 울타리를 치며 멧돼지를 살핀다. (2019년 9월 17일 한국에서 처음 확인)'],
  vet_avian: ['조류독감 방역', '철새와 닭·오리 농장을 살피고 이동을 멈춘다. (한국 첫 고병원성 조류인플루엔자는 2003년 12월)'],
  vet_rabies: ['광견병 백신', '미친 짐승에게 물려도 바로 상처를 씻고 백신을 맞으면 산다. 산길·사냥터에서 만나는 일이 줄고 물림 치료가 잘 되며 병이 천천히 번진다. (1885년 7월 6일 파스퇴르가 처음 사람에게 접종해 알자스 소년이 살았다)'],
 },
 en: {
  vet_isolate: ['Livestock illness records and isolation', 'Keep records of cattle and horse diseases and pen the sick animals apart. (Joseon-era cattle epidemic records are not yet verified in primary sources — treated as folk account.)'],
  vet_port: ['Livestock quarantine', 'Inspect animals arriving at ports and borders first, keeping foreign animal diseases out.'],
  vet_station: ['Animal disease control station', 'Each town gets a station that disinfects and finds sick animals. Livestock disease damage falls.'],
  vet_isolate_virus: ['Pathogen isolation and testing', 'Isolate the virus that causes an animal disease and name it. (In the 1997 Hong Kong avian flu outbreak, the virus was isolated from chickens and linked to human cases.)'],
  vet_vaccine: ['Livestock vaccination policy', 'When disease spreads, vaccinate first instead of only culling. (Korea began vaccinating in December 2010 after culling failed to stop the 2010–2011 foot-and-mouth outbreak.)'],
  vet_cull: ['Culling and burial guidelines', 'Rules for culling and burying animals around an infected site. It stops spread but is hard on workers and villages. (About 3.5 million animals in Korea’s 2010–2011 foot-and-mouth outbreak.)'],
  vet_clean: ['Vaccination-based disease-free status', 'Regular vaccination keeps disease out so culling is rare. (In February 2011 Korea’s government considered vaccinating every six months.)'],
  vet_zoonosis: ['Zoonotic disease surveillance', 'Watch for diseases passing from animals to people; doctors and physiologists work together. (In Hong Kong in 1997, avian flu infected people: 18 hospitalized and 6 died.)'],
  vet_lab: ['Animal research laboratory', 'Physiologists study how bodies work using small animals (mice, rabbits, chickens, frogs) obtained from a zoo or similar. Shown only as text and icons.'],
  vet_feed: ['Cattle feed regulation', 'Regulate cattle feed to prevent cattle disease. (Bovine spongiform encephalopathy was identified in Britain in 1986 — date pending verification.)'],
  vet_asf: ['African swine fever response', 'Stop pig movement, build fences and watch wild boar. (First confirmed in Korea on 17 September 2019.)'],
  vet_avian: ['Avian influenza control', 'Watch migratory birds and chicken and duck farms, and halt movement. (Korea’s first highly pathogenic avian influenza was in December 2003.)'],
  vet_rabies: ['Rabies vaccine', 'Wash a bite at once and vaccinate, and a person bitten by a mad animal can survive. Fewer such encounters on mountain roads and hunting grounds, better bite treatment, slower illness. (On 6 July 1885 Pasteur first vaccinated a person; the Alsatian boy survived.)'],
 },
};
const txt = id => { const l = curLang(); const t = (TX[l] && TX[l][id]) || TX.en[id] || TX.ko[id]; return t; };
const bad = [], ids = [];
for (const [id, lane, era, req, fx, icon] of DEFS) {
  if (TECH[id]) continue;
  const reqOk = req.filter(r => { if (TECH[r] || DEFS.some(d => d[0] === r)) return true; bad.push(id + '←' + r); return false; });
  const [n, flavor] = txt(id);
  const eraN = (typeof ERA_N !== 'undefined' && ERA_N[era]) || '';
  const laneN = (typeof FIELD_N !== 'undefined' && FIELD_N[lane]) || lane;
  const t = Object.assign({ id, n, f: [lane], t: era, lv: 0, lane, cat: (typeof FIELD_CAT !== 'undefined' && FIELD_CAT[lane]) || 'prod', req: reqOk, d: eraN + ' · ' + laneN + ' — ' + flavor, gen: false, vet1211: true }, fx);
  TECHS.push(t); TECH[id] = t; ids.push(id);
  if (CHAINS[lane]) CHAINS[lane].push(id);
  try { if (typeof TECH_ICON !== 'undefined' && TECH_ICON[id] == null) TECH_ICON[id] = (typeof icon === 'number' ? icon : TECH_ICON[icon]); } catch (e) {}
}
if (typeof TT !== 'undefined') TT.cache = {};
/* 긴 이름이 「…」로 잘리지 않게: 노드 안 이름을 세 줄까지 줄바꿈(독일어·러시아어 등 긴 말 포함, 12/11 마스터 검수) */
try { const st = document.createElement('style'); st.textContent = '.tt-node b{white-space:normal;text-overflow:clip;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;line-height:1.1;font-size:11px!important;overflow:hidden;word-break:keep-all;overflow-wrap:break-word;hyphens:auto}'; document.head.appendChild(st); } catch (e) {}
if (bad.length) console.warn('[techvet1211] 없는 선행 기술 건너뜀:', bad.join(', '));
window.TechVet1211 = { ids, DEFS, TX };
})();
