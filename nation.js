/* 조선입지전 — 정책 (사용자 추가사항 1차)
   희망·공포 명성 · 배고픔 · 유민·외국인 · 학교·도장 인재 · 감옥 갱생 · 질서 · 전기·송전선 · 인공위성 통신
   자연재해 · 사회 기술(감시·복지·경제) · 먹거리 · 로봇·사이보그 · 시민계급제·무인도 유폐 · 반민특위 */
'use strict';
(function(){
const NP=()=>G.p;
function nInit(){const p=NP();if(p.hope==null)p.hope=Math.round((p.fame||0)/4);if(p.fear==null)p.fear=Math.round((p.notor||0)/4);
  for(const c of Object.values(G.cities)){if(c.order==null)c.order=c.owner==='player'?40:R(25,45);if(c.foreign==null)c.foreign=0;}
  if(!G.islands)G.islands=ISLANDS.map(x=>({...x,held:0}));}
function cEnsure(c){if(c&&c.order==null)c.order=R(25,45);if(c&&c.foreign==null)c.foreign=0;}
const has=id=>NP().techs.includes(id);
// 켜고 끌 수 있는 기술(법꾸라지 멸절 연구회 · 수호자 유비쿼터스): 꺼 두면 효과도 유지비도 없다
const on=id=>has(id)&&!((NP().techOff||{})[id]);window.techOn=on;
const nbld=k=>owned().filter(c=>c.bld&&c.bld.includes(k)).length;
function addHope(v,why){const p=NP();p.hope=Math.max(0,Math.round((p.hope+v)*10)/10);if(p.techs&&p.techs.includes('n_philking'))p.hope=Math.max(100,p.hope);if(why&&Math.abs(v)>=1)G.news.push(`${v>0?'희망':'!희망'} 명성 ${v>0?'+':''}${Math.round(v)} · ${why}`);}
function addFear(v,why){const p=NP();p.fear=Math.max(0,Math.round((p.fear+v)*10)/10);if(p.techs&&p.techs.includes('n_caste'))p.fear=Math.max(100,p.fear);if(why&&Math.abs(v)>=1)G.news.push(`공포 명성 ${v>0?'+':''}${Math.round(v)} · ${why}`);}
window.addHope=addHope;window.addFear=addFear;

/* ---------- 유폐용 무인도 (해안가 3곳 이상) ---------- */
const ISLANDS=[{id:'isl_w',n:'서해 외딴섬 (격렬비열도 앞)',cap:20000,lon:125.45,lat:36.55},{id:'isl_s',n:'남해 외딴섬 (거문도 바깥)',cap:20000,lon:127.45,lat:33.85},{id:'isl_e',n:'동해 외딴섬 (울릉 앞바다)',cap:15000,lon:131.25,lat:37.35},{id:'isl_j',n:'제주 바깥 외딴섬 (마라도 남쪽)',cap:10000,lon:126.2,lat:32.95}];

/* ---------- 기술 추가 ---------- */
const T=(o)=>Object.assign({lv:0,f:[o.lane],cat:FIELD_CAT[o.lane]||'soc',req:[]},o);
const NEW=[
 // 사회: 법·질서
 T({id:'n_hammurabi',n:'함무라비 법전',lane:'adm',t:1,req:[],city:{order:4},d:'조선 · 사회 — "눈에는 눈, 이에는 이". 지은 죄만큼 벌을 받는다는 원칙을 내세워 고을의 질서를 바로 세운다. 질서 +4.'}),
 T({id:'n_fire',n:'소방대',lane:'adm',t:4,req:['adm_3_0'],city:{order:2,safe:2},d:'개항기 · 사회 — 물지게와 수총기로 불을 끄는 소방대. 큰불(화재)이 났을 때 인명 피해가 크게 준다.'}),
 T({id:'n_weather',n:'기상 관측',lane:'phys',t:5,req:['phys_4_2'],d:'근대 · 물리 — 기압계와 측후소로 날씨를 미리 안다. 태풍·홍수·냉해를 미리 알려 피해가 준다.'}),
 T({id:'n_lie',n:'거짓말 탐지기',lane:'adm',t:6,req:['adm_5_2'],city:{order:4},d:'산업화 · 사회 — 맥박·땀·숨을 재어 거짓을 가려낸다. 억울한 옥살이가 줄고 질서가 오른다.'}),
 T({id:'n_forensic',n:'과학 수사',lane:'adm',t:7,req:['n_lie'],city:{order:6,safe:3},d:'현대 · 사회 — 지문·혈흔·유전자로 범인을 잡는다. 범죄가 크게 준다.'}),
 T({id:'n_banmin',n:'반민특위',lane:'adm',t:5,req:['adm_4_0'],colonialOnly:true,d:'일제강점기에만 연구할 수 있다 · 반민족행위 특별조사위원회. 일제에 협력한 자들을 붙잡아 처단·투옥한다. 국민의 울분이 풀려 희망과 공포 명성이 함께 오른다. (관아 · 「반민특위 활동」)'}),
 T({id:'n_equal',n:'무전유죄 유전무죄 퇴출',lane:'adm',t:7,req:['adm_6_0'],city:{order:6,mind:4},d:'현대 · 사회 — 돈 있는 자도 똑같이 벌을 받는다. 백성이 법을 믿게 되어 질서와 민심이 오른다. 희망 +'}),
 T({id:'n_anticorr',n:'행정 부패 감시',lane:'adm',t:6,req:['adm_5_1'],city:{order:4},d:'산업화 · 사회 — 탐관오리를 감시한다. 세금이 새지 않고 질서가 오른다.',tax:0.03}),
 T({id:'n_cctv',n:'CCTV',lane:'adm',t:7,req:['n_forensic'],city:{order:4,safe:4},d:'현대 · 사회 — 거리마다 감시 카메라. 고을에 「CCTV 관제소」를 세울 수 있다.'}),
 T({id:'n_crimenet',n:'범죄 감시망',lane:'adm',t:8,req:['n_cctv'],city:{order:8,safe:6},d:'미래 · 사회 — 카메라·통신을 하나로 묶은 범죄 감시망. 범죄 사건이 거의 없어진다.'}),
 T({id:'n_cctvall',n:'전국 감시 (CCTV 과밀)',lane:'adm',t:8,req:['n_crimenet','n_sat'],city:{order:10,safe:8},d:'미래 · 사회 — 골목·지붕·산길까지 빈틈없이 카메라를 촘촘히 박는다. 모든 내 고을 질서가 매달 크게 오르고, 범죄·사이비가 숨을 곳이 줄어든다. 공포 명성 +.'}),
 T({id:'n_guardian',n:'수호자 유비쿼터스',lane:'adm',t:8,req:['n_cctvall','n_borgarmy'],city:{order:20,safe:20},d:'미래 · 사회 — 초고도지능 AI를 단 수호자 유비쿼터스 로봇이 적외선·고주파·저주파·양자 관찰로 집 안·거리·사각지대까지 모든 곳에 늘 있다. 경찰부대를 대신하며(어느 고을이든 경찰이 가득 있는 것과 같다) 사각지대가 사라진다(질서 바닥 +15). 질서 기술을 모두 갖추면 모든 내 고을 질서가 100이 되어 범죄·폭동·사이비가 사라진다. ※ 유지비: 매달 나라 재정(가진 돈)의 50%를 쓴다. (정책 창에서 켜고 끌 수 있다)'}),
 T({id:'n_sch_guard',n:'학폭 보안관',lane:'edu',t:7,req:['edu_6_0'],city:{order:3,edu:3,mind:2},d:'현대 · 교육 — 학교 폭력을 막는 보안관. 아이들이 안심하고 배운다. 희망 +'}),
 T({id:'n_job_guard',n:'직장 보안관',lane:'adm',t:7,req:['adm_6_2'],city:{order:3,biz:2,mind:2},d:'현대 · 사회 — 직장 내 괴롭힘을 막는 보안관. 일터가 편해져 상업·민심이 오른다. 희망 +'}),
 T({id:'n_mind_guard',n:'우울 보안관',lane:'med',t:7,req:['med_6_2'],city:{mind:5,san:2},d:'현대 · 의학 — 마음이 아픈 이를 찾아가 돌보는 보안관. 민심이 오른다. 희망 +'}),
 T({id:'n_fraud',n:'사기 박멸국',lane:'adm',t:7,req:['n_anticorr'],city:{order:4,biz:2},d:'현대 · 사회 — 사기꾼을 뿌리 뽑는다. 장사가 믿음직해져 상업이 오른다.',trade:0.02}),
 T({id:'n_cult',n:'종교 분별 · 이단 박멸',lane:'cul',t:6,req:['adm_5_1'],city:{order:5,mind:3},d:'산업화 · 문화 — 바른 종교와 사이비를 가려내고, 재산을 빼앗고 가정을 깨뜨리는 사이비 교주를 붙잡는다. 질서·민심이 오르고 희망 명성 +, 공포 명성 +. 매달 사이비가 퍼지던 고을의 질서가 회복된다.'}),
 T({id:'n_price',n:'물가 안정국',lane:'biz',t:6,req:['biz_5_0'],city:{mind:3},d:'산업화 · 상업 — 쌀·생필품 값이 치솟지 않게 다스린다. 백성 살림이 편해진다. 희망 +'}),
 T({id:'n_econ',n:'경제 감시국',lane:'biz',t:7,req:['n_price'],city:{biz:3,order:2},d:'현대 · 상업 — 시장 조작·담합을 감시한다. 세금이 더 걷힌다.',tax:0.03}),
 T({id:'n_income',n:'소득 도움국',lane:'adm',t:7,req:['adm_6_2'],city:{mind:5},d:'현대 · 사회 — 벌이가 적은 집에 돈을 보태 준다. 배고픔이 줄고 희망이 오른다.'}),
 T({id:'n_stock',n:'주식 시장',lane:'biz',t:5,req:['biz_4_1'],city:{biz:3},d:'근대 · 상업 — 회사 지분을 사고판다. 매달 내 돈의 일부가 배당으로 불어난다 (돈이 많을수록 크게).'}),
 T({id:'n_4ins',n:'4대 보험',lane:'adm',t:6,req:['biz_4_2','adm_5_0'],city:{mind:4,san:2},d:'산업화 · 사회 — 국민연금·건강보험·고용보험·산재보험. 다치고 늙어도 살 길이 있다. 희망 +'}),
 T({id:'n_medins',n:'의료보험',lane:'med',t:6,req:['med_5_1'],city:{san:5,mind:3},d:'산업화 · 의학 — 병원비를 나라가 나눠 낸다. 병이 나도 치료받아 위생이 오른다. 역병 피해가 준다. 희망 +'}),
 T({id:'n_transit',n:'대중교통',lane:'eng',t:6,req:['eng_5_0'],city:{road:5,biz:3},d:'산업화 · 공학 — 버스와 전차가 고을을 잇는다. 도로·상업이 오른다.'}),
 T({id:'n_tcard',n:'교통 통합카드',lane:'eng',t:7,req:['n_transit'],city:{road:3,biz:3,mind:2},d:'현대 · 공학 — 카드 한 장으로 버스·전철을 갈아탄다. 사람이 더 오가 상업이 오른다.'}),
 T({id:'n_lunch',n:'학교 급식',lane:'edu',t:6,req:['edu_4_0'],city:{edu:3,mind:3},d:'산업화 · 교육 — 학교에서 아이들에게 밥을 먹인다. 굶는 아이가 없어 배고픔 피해가 준다. 희망 +'}),
 // 먹거리: 식재료 개발 → 분식집·편의점 메뉴
 T({id:'n_ingred',n:'식재료 개발',lane:'food',t:6,req:['food_5_1'],cat:'prod',d:'산업화 · 먹거리 — 닭·김·고기·밀가루·탄산을 대량으로 가공한다. 공방에서 치킨·김밥·비빔밥·피자·콜라 같은 먹거리를 만들어 분식집·편의점에서 판다.'}),
 // 전기
 T({id:'n_grid',n:'송전선',lane:'eng',t:6,req:['eng_6_1'],cat:'prod',d:'산업화 · 공학 — 발전소의 전기를 고을마다 보낸다. 「발전소」를 세운 고을은 밤에도 불이 켜져 가게가 늦게까지 열고(수입 +30%), 도적과 호랑이가 영영 얼씬 못 한다.'}),
 // 망원경 · 현미경 (사용자 요청)
 T({id:'n_scope',n:'망원경',lane:'phys',t:2,req:['phys_1_0'],city:{order:1},d:'조선 중기 · 물리 — 렌즈 두 개로 먼 곳을 끌어당겨 본다 (정두원이 들여온 천리경). 왜구·도적이 내 고을이나 내가 머무는 고을로 다가오면 망루에서 망원경으로 정찰해 그 수와 무기를 미리 알고, 미리 대비해 고을 방어가 1.25배가 된다.'}),
 T({id:'n_micro',n:'병균 검사',lane:'bio',t:3,req:['bio_2_0','n_scope'],city:{san:3},d:'조선 후기 · 생물 — 의원이 현미경으로 앓는 이의 피와 우물물을 살펴 병균을 찾는다. 병균 나온 우물은 막고 앓는 집은 따로 돌봐 고을 위생 +3, 역병 피해가 준다.'}),
 // 인공위성
 T({id:'n_sat',n:'인공위성 통신',lane:'phys',t:8,req:['phys_8_1'],d:'미래 · 물리 — 하늘 위 인공위성으로 온 세상을 본다. 정보부대가 보는 범위와 깊이가 두 배가 되고, 매달 영지 위협과 할 일을 자세히 알려 준다.'}),
 // 다문화
 T({id:'n_multi',n:'다문화민 교육센터',lane:'edu',t:6,req:['edu_5_0'],d:'산업화 · 교육 — 이주해 온 외국인에게 말과 법을 가르친다. 고을에 「다문화민 교육센터」를 세우면 외국인 유민이 질서를 해치지 않고 일꾼이 된다.'}),
 // 자연재해 대비
 T({id:'n_quake',n:'내진 설계',lane:'arch',t:7,req:['arch_6_0'],cat:'prod',d:'현대 · 건축 — 땅이 흔들려도 무너지지 않게 짓는다. 지진 인명 피해가 크게 준다.'}),
 // 로봇·사이보그
 T({id:'n_rehab',n:'장애인 로봇 재활',lane:'biz',t:8,req:['biz_8_3'],city:{mind:6},d:'미래 · 사회 — 로봇 팔다리와 외골격으로 몸이 불편한 이들이 다시 걷고 일한다. 희망 명성이 크게 오른다.'}),
 T({id:'n_philking',n:'철인 정치',lane:'adm',t:8,req:['n_income','n_medins','n_4ins','n_equal','n_rehab'],city:{mind:15,order:5},d:'미래 · 정치 — 지혜와 덕을 갖춘 철인이 나라를 다스린다(플라톤). 희망 기술의 끝 — 연구하면 희망 명성이 100이 되고 다시 식지 않는다. 유민·외국인이 끊임없이 몰려오고 모든 고을 민심이 크게 오른다.'}),
 T({id:'n_foodmass',n:'식량 대량생산',lane:'biz',t:8,req:['biz_8_3','agri_8_2'],cat:'soc',d:'미래 · 사회 — 로봇 농장이 밤낮없이 식량을 만든다. 고을에 「식량 허브」를 세우면 매달 쌀·먹거리가 대량으로 쏟아진다.'}),
 T({id:'n_bioborg',n:'생체 사이보그화',lane:'mil',t:8,req:['mil_robot'],mil:0.6,d:'미래 · 군사 — 병사의 몸에 기계를 심는다. 군대의 무력·방어력이 2배가 된다. 부대를 만들 때 「생체 사이보그」 병사를 고를 수 있다.'}),
 T({id:'n_borgarmy',n:'사이보그 군단',lane:'mil',t:8,req:['n_bioborg'],mil:1.0,d:'미래 · 군사 — 사람이 아닌 완전한 기계 병사 군단. 무력·방어력 3배. 부대 창에서 「생체 사이보그」(군인 개조)와 「사이보그 군단」(금속 병사) 가운데 골라 만든다.'}),
 // 시민계급제·무인도
 T({id:'n_caste',n:'시민 계급제',lane:'adm',t:8,req:['n_island','n_cctvall','n_borgarmy'],city:{order:6},d:'미래 · 사회 — 공포 기술의 끝: 연구하면 공포 명성이 100이 되고 다시 식지 않는다. 인공위성으로 모든 시민의 행실을 점수로 매긴다. 시민을 1~10등급으로 나눈다 — 10등급은 범죄자와 사이비(이단) 교주·간부, 9등급은 사이비에 속은 신도. 9·10등급은 시설 출입이, 10등급은 고을 이동도 막힌다. 질서가 낮은 고을일수록 범죄·반란이 잦다.'}),
 T({id:'n_lawbane',n:'법꾸라지 멸절 연구회',lane:'adm',t:8,req:['n_forensic','n_equal'],needHF:90,noOrderList:true,city:{order:8,mind:4},d:'미래 · 사회 — 연구 조건: 희망 명성과 공포 명성이 모두 90 이상. 모든 악인을 연구하고, 악인의 입장에서 법망을 빠져나가며 악을 저지르는 자들의 심리를 파고들어 사회 안의 모든 악을 처단하는 조직. 모든 내 고을 질서가 80 아래로 떨어지지 않고 범죄·사이비가 뿌리째 뽑힌다. 희망·공포 명성이 함께 오른다. ※ 유지비: 매달 나라 재정(가진 돈)의 10%를 가져간다. 악인들의 돈을 회수하고 있습니다. 그래서 이 정도의 재정만 사용하고 있습니다. (정책 창에서 켜고 끌 수 있다)'}),
 T({id:'n_island',n:'무인도 활용',lane:'adm',t:8,req:['n_sat'],d:'미래 · 사회 — 해안가 외딴 무인도에 질서를 어지럽히는 시민을 대량으로 유폐한다. (정책 창 · 「무인도 유폐」) 모든 고을 인구가 조금 줄고 질서가 크게 오르며 희망·공포 명성이 함께 오른다.'}),
];
for(const t of NEW){if(TECH[t.id])continue;TECHS.push(t);TECH[t.id]=t;if(CHAINS[t.lane]&&!CHAINS[t.lane].includes(t.id))CHAINS[t.lane].push(t.id);}
// 먹거리 발명품 (식재료 개발 뒤) — 공방에서 만들고 분식집·편의점이 판다
const FOODS=[['n_chicken','치킨',12,60],['n_gim','김',3,15],['n_bibim','비빔밥',6,30],['n_jeyuk','제육덮밥',7,34],['n_pizza','피자',14,70],['n_cola','콜라',2,12],['n_cider','사이다',2,12],['n_snack','과자',2,10],['n_kimbap2','김밥',3,18]];
for(const[id,n,cost,price]of FOODS){if(TECH[id])continue;const t=T({id,n:n+' 조리',lane:'food',t:6,req:['n_ingred'],cat:'prod',d:`산업화 · 먹거리 — ${n}. 공방에서 만들어 분식집·편의점에서 판다. 굶주린 고을의 배고픔도 덜어 준다.`,prod:{n,cost,price}});TECHS.push(t);TECH[id]=t;if(CHAINS.food)CHAINS.food.push(id);if(typeof SNACK_FOOD!=='undefined')SNACK_FOOD.add(n);}
if(typeof TT!=='undefined'&&TT.cache)TT.cache={};

// 반민특위는 일제강점기에만 연구
{const _ta=techAvailable;techAvailable=function(p,t){if(t&&t.colonialOnly&&!(typeof colonial==='function'&&colonial()))return false;if(t&&t.needHF&&p&&(((p.hope||0)<t.needHF)||((p.fear||0)<t.needHF)))return false;return _ta(p,t);};}

/* ---------- 건물 추가 ---------- */
Object.assign(BUILD,{
 cctv:{n:'CCTV 관제소',spr:'police',inn:'police',d:'화면 수십 개로 거리를 지켜본다'},
 power:{n:'발전소',spr:'factory',d:'굴뚝 아래 발전기가 웅웅 돈다. 밤에도 고을에 불이 환하다'},
 multicul:{n:'다문화민 교육센터',spr:'school',d:'온갖 나라 말이 들리는 교실'},
 foodhub:{n:'식량 허브',spr:'factory',d:'로봇 농장과 식품 공장이 붙은 거대한 식량 창고'}});
Object.assign(BUILD_COST,{cctv:3000,power:8000,multicul:2500,foodhub:12000});
Object.assign(BUILD_FX,{cctv:{safe:6},power:{biz:5},multicul:{edu:3},foodhub:{agri:10}});
if(typeof BUILD_REQ!=='undefined')Object.assign(BUILD_REQ,{cctv:'n_cctv',power:'n_grid',multicul:'n_multi',foodhub:'n_foodmass'});
if(typeof BSPAN!=='undefined')Object.assign(BSPAN,{cctv:2,power:2.6,multicul:2.2,foodhub:2.8});
const BLD_ORDER={prison:8,cctv:10,multicul:3,gwana:2};
// 발전소: 밤에도 불 → 가게 수입 +30%
for(const k of Object.keys(DAILY)){const f=DAILY[k];DAILY[k]=c=>f(c)*(c&&c.bld&&c.bld.includes('power')?1.3:1)*(c&&lowAccess(c)?0.85:1);}
function lowAccess(c){return has('n_caste')&&((c.order||0)<35||cultShare(c)>0.05);}
function cultShare(c){const n=c.pop/POPK;return n>0?((c.cult||0)+(c.cultL||0))/n:0;}
/* 시민 계급제 1~10등급: 10등급 = 범죄자 · 사이비 교주·간부, 9등급 = 사이비에 속은 신도, 1~8등급 = 질서·행실 점수 */
function citizenGrades(c){const n=Math.round(c.pop/POPK),o=c.order||50;const crim=Math.round(n*Math.max(0,(40-o))/800);const g10=crim+(c.cultL||0),g9=c.cult||0;let rest=Math.max(0,n-g10-g9);const g=new Array(11).fill(0);g[10]=g10;g[9]=g9;
  const ctr=Math.max(1.5,Math.min(7.5,8.5-o/12));let w=[],sw=0;for(let k=1;k<=8;k++){const v=Math.exp(-((k-ctr)**2)/4);w[k]=v;sw+=v;}for(let k=1;k<=8;k++)g[k]=Math.round(rest*w[k]/sw);return g;}// 시민계급제: 질서 낮은 시민은 시설 출입 금지 → 수입 감소

/* ---------- 관아·건물 행동 ---------- */
{const _ba=bActions;bActions=function(id,c){const A=_ba(id,c);const mine=c.owner==='player';
  if(id==='gwana'&&mine&&has('n_banmin')&&typeof colonial==='function'&&colonial())A.push({l:'반민특위 활동',note:'친일 부역자 처단·투옥',fn:()=>banminAct(c)});
  if(id==='multicul')A.push({l:'교실 둘러보기',note:'온갖 나라 말',fn:()=>multiVisit(c)});
  if(id==='prison'&&mine)A.push({l:'기득권층 갱생 교육',note:'질서 +',fn:async()=>{if(!(await useDay()))return;c.order=clamp((c.order||0)+3,0,100);for(const g of (G.p.pris||[]))g.loy=Math.max(0,(g.loy||50)-5);await say('옥에 갇힌 탐관오리와 패장들에게 갱생 교육을 했다. 고을 질서가 오르고, 사로잡은 장수들의 고집이 꺾였다 (설득이 쉬워진다).');refresh();}});
  return A;};}
async function banminAct(c){const p=NP();if(!(await useDay()))return;const n=R(3,12);p.collab=Math.max(0,(p.collab||0)-10);addHope(4+n/3);addFear(3+n/3);for(const x of owned())x.order=clamp((x.order||0)+2,0,100);
  await say(`반민특위가 ${c.name}에서 친일 부역자 ${n}명을 붙잡았다. 일부는 처단하고 나머지는 옥에 가두었다. 백성들의 울분이 풀렸다. (희망·공포 명성 +, 모든 고을 질서 +2)`);refresh();}
const MULTI=['ja','zh','en','ru','vi','fr','de','es']; // 오프라인 음성 파일 (snd/multi_*.mp3 · 출처는 snd/CREDITS_multi.txt)
let multiAud=null;
function multiPlay(){try{if(multiAud)multiAud.pause();let i=0;const next=()=>{if(i>=MULTI.length)return;const a=new Audio('snd/multi_'+MULTI[i++]+'.mp3');multiAud=a;a.volume=(typeof SND!=='undefined'&&SND.vol!=null)?SND.vol:0.8;a.onended=()=>setTimeout(next,250);a.onerror=next;a.play().catch(()=>{});};next();}catch(e){}}
async function multiVisit(c){multiPlay();
  await say(`${c.name} 다문화민 교육센터. 일본말·중국말·영어·러시아말·베트남말·프랑스말·독일말·태국말… 온갖 나라 말이 들린다. 외국인 ${fmt(Math.round(c.foreign||0))}명이 우리말과 법을 배우고 있다.`);}

/* ---------- 기술을 마치면: 생활 → 희망 · 군사 → 공포 · 사회 → 질서 ---------- */
const HOPE_TECH=new Set(['n_cult','n_equal','n_sch_guard','n_job_guard','n_mind_guard','n_price','n_income','n_4ins','n_medins','n_lunch','n_rehab']);
{const _ft=finishTech;finishTech=function(t,quiet){const p=NP();const had=p.techs.includes(t.id);nInit();for(const c of Object.values(G.cities))cEnsure(c);_ft.apply(this,arguments);if(had||!p.techs.includes(t.id))return;
  const f=t.lane||(t.f||[])[0];const cat=t.cat||FIELD_CAT[f];
  if(['agri','animal','food','arch'].includes(f)||cat==='prod')addHope(0.5+t.t*0.5);
  if(cat==='mil'||f==='mil'||f==='sea')addFear(0.5+t.t*0.6);
  if(cat==='soc')for(const c of owned())c.order=clamp((c.order||0)+1.5,0,100);
  if(t.id==='n_cult')addFear(3,'사이비 교주를 붙잡았다');
  if(t.id==='n_caste'){NP().fear=100;G.news.push('!시민 계급제가 시행되었다 — 모든 시민이 등급으로 매겨진다. 온 나라가 두려움에 숨을 죽인다. 공포 명성 100');}
  if(t.id==='n_philking'){NP().hope=100;for(const c of owned())c.mind=clamp(c.mind+10,0,100);G.news.push('!철인 정치가 시작되었다 — 온 백성이 희망을 품는다. 희망 명성 100');}
  if(HOPE_TECH.has(t.id))addHope(t.id==='n_rehab'?15:5,`${t.n}`);
  if(t.id==='n_cctvall'){addFear(4,'전국 감시망');G.news.push('!온 나라 골목골목에 감시 카메라가 빽빽이 들어섰다');}
  if(t.id==='n_lawbane'){addHope(5,'법꾸라지 멸절 연구회');addFear(5,'법꾸라지 멸절 연구회');G.news.push('!법꾸라지 멸절 연구회가 세워졌다 — 법망을 빠져나가던 악인들이 하나둘 처단된다 (유지비: 매달 나라 재정의 10%)');}
  if(t.id==='n_guardian'){addFear(6,'수호자 유비쿼터스');G.news.push('!수호자 유비쿼터스 로봇이 집·거리·사각지대 어디에나 선다 — 경찰부대가 필요 없어졌다');}
  if(ORDER_TECHS().includes(t.id)){const o=orderProg();orderFloorApply();G.news.push(o.done===o.all?'!질서 기술을 모두 갖추었다 — 온 나라 질서가 100이 되었다! 범죄·폭동·사이비가 사라진다':`질서 기술 ${o.done}/${o.all} — 내 고을 질서가 ${o.floor} 밑으로 떨어지지 않는다`);}
  if(t.id==='n_sat')G.news.push('!인공위성이 우주로 올라갔다! 정보부대의 눈이 온 세상에 닿는다');};}
{const _at=applyTech;applyTech=function(c){cEnsure(c);return _at(c);};}

/* ---------- 싸움에서 이기면 공포 명성 ---------- */
if(typeof seize==='function'){const _sz=seize;seize=async function(dst){const before=dst.owner;const r=await _sz.apply(this,arguments);if(dst.owner==='player'&&before!=='player'){nInit();addFear(3+(dst.size||1)*2,`${dst.name} 함락 — 적을 많이 쓰러뜨렸다`);cEnsure(dst);dst.order=Math.min(dst.order,30);}return r;};}
if(typeof fightThreat==='function'){const _fth=fightThreat;fightThreat=async function(th){const n0=threats().length;const r=await _fth.apply(this,arguments);if(threats().length<n0){nInit();addFear(1+Math.min(4,(th.str||10)/100),`${(THREATS[th.k]||{}).n||'적'} 소탕`);}return r;};}

/* ---------- 구휼하면 희망 명성 (쌀·생필품) ---------- */
if(typeof riceWin==='function'){const _rw=riceWin;riceWin=async function(c){nInit();const r0=stockHave(c.id,'쌀'),n0=NEC.reduce((s,g)=>s+stockHave(c.id,g),0);const m0=c.mind;const res=await _rw.apply(this,arguments);
  // 창을 닫을 때가 아니라 버튼을 누를 때마다 민심이 오르므로, 창이 열려 있는 동안 민심 변화로 셈한다
  const watch=setInterval(()=>{const w=document.querySelector('#win');const gain=c.mind-(c._hm||m0);if(gain>0.5){addHope(gain*0.3);c._hm=c.mind;}if(!w||w.hidden||!(w.dataset.title||'').includes('구휼')){clearInterval(watch);c._hm=null;}},400);return res;};}

/* ---------- 매달: 배고픔·유민·외국인·질서·범죄·인재·감옥·전기·위성·자연재해 ---------- */
/* 질서 기술 단계: 질서 기술을 하나씩 갖출수록 모든 내 고을의 「최저 질서」가 오르고, 모두 갖추면 질서 100 */
function ORDER_TECHS(){return NEW.filter(t=>!t.colonialOnly&&!t.noOrderList&&((t.city&&t.city.order>0)||['n_island','n_mind_guard','n_guardian','n_cctvall'].includes(t.id))).map(t=>t.id);}
function orderProg(){const L=ORDER_TECHS();const done=L.filter(has).length;const all=L.length;let floor=done===all?100:Math.round(85*done/all);if(on('n_guardian')&&done<all)floor=Math.min(95,floor+15);return{done,all,floor,left:L.filter(id=>!has(id)).map(id=>TECH[id]?TECH[id].n:id)};}
function orderFloorApply(){const o=orderProg();for(const c of owned()){if(c.order<o.floor)c.order=o.floor;if(o.floor>=100){c.order=100;c.safe=Math.max(c.safe||0,95);if(c.cultL||c.cult){NP()._cultJail=(NP()._cultJail||0)+(c.cultL||0);c.cultL=0;c.cult=0;}}}}
/* 법꾸라지 멸절 연구회(나라 재정 10%) · 수호자 유비쿼터스(나라 재정 50%) 매달 유지비 */
function upkeepHF(){const p=NP();if(!p||!(p.money>0))return;
  if(on('n_guardian')){const k=Math.floor(p.money*0.5);if(k>0){p.money-=k;G.news.push(`!수호자 유비쿼터스 유지비 −${fmt(k)}냥 (나라 재정의 50%)`);}}
  if(on('n_lawbane')){const k=Math.floor(p.money*0.1);if(k>0){p.money-=k;G.news.push(`법꾸라지 멸절 연구회 운영비 −${fmt(k)}냥 (나라 재정의 10%)`);}
    let caught=0;for(const c of owned()){cEnsure(c);if(c.order<80)c.order=80;if(c.cultL||c.cult){caught+=c.cultL||0;p._cultJail=(p._cultJail||0)+(c.cultL||0);c.cultL=0;c.cult=0;}}
    addHope(0.5);addFear(0.5);if(caught)G.news.push(`법꾸라지 멸절 연구회가 숨어 있던 악인 ${fmt(caught)}명을 처단했다`);}}
function monthly(){orderFloorApply();try{upkeepHF();}catch(e){console.error(e);}if(has('n_cctvall'))for(const c of owned())c.order=clamp(c.order+3,0,100);const p=NP();nInit();const own=owned();if(!own.length)return;
  // 1) 배고픔: 쌀·생필품 공급이 60% 아래면 빈민이 죽어 나간다
  const dead=[];for(const c of own){cEnsure(c);const f=(c.supply!=null?c.supply:100)/100;
    // 식량 허브: 매달 쌀·먹거리 대량 생산
    if(c.bld.includes('foodhub')){const w=wareOf(c.id);const k=Math.round(cityNeed(c).rice*3+500);w['쌀']=(w['쌀']||0)+k;for(const g of['치킨','김밥','비빔밥','라면'])p.prods[g]=(p.prods[g]||0)+Math.round(k/20);}
    if(f<0.6){const relief=(has('n_lunch')?0.3:0)+(has('n_income')?0.3:0)+(noFamineOK(c)?0.3:0);const rate=(0.6-f)*0.06*(1-Math.min(0.8,relief));const n=Math.round(c.pop*rate);if(n>0){c.pop=Math.max(200,c.pop-n);c.san=clamp(c.san-2,0,100);c.order=clamp(c.order-2,0,100);addHope(-0.5);addFear(0.5);dead.push(`${c.name} ${fmt(Math.round(n/POPK))}명`);}}}
  if(dead.length)G.news.push(`!굶주림으로 빈민이 죽어 나갔다: ${dead.join(', ')} · 위생·희망이 깎이고 공포가 오른다. 쌀·생필품을 채우자`);
  // 2) 희망이 높으면 유민이 몰려온다 (나라 안 → 밖에서도)
  if(p.hope>=50){const others=Object.values(G.cities).filter(c=>c.owner!=='player'&&c.pop>2000);const want=Math.min(0.02,(p.hope-50)/4000);let moved=0;
    for(const s of others){if(Math.random()>0.25)continue;const k=Math.round(s.pop*want*Math.random());if(k<=0)continue;if(has('n_caste')&&(s.order||50)<35)continue;s.pop-=k;const d=pick(own);d.pop+=k;moved+=k;}
    if(moved>0)G.news.push(`희망 명성(${Math.round(p.hope)})을 듣고 이웃 고을 유민 ${fmt(Math.round(moved/POPK))}명이 내 영지로 몰려왔다`);
    if(p.hope>=80){const k=Math.round(R(50,300)*p.hope/80);const d=pick(own);d.foreign=(d.foreign||0)+k;d.pop+=k*POPK;G.news.push(`바다 건너 외국인 ${fmt(k)}명이 ${d.name}에 살겠다고 찾아왔다${nbld('multicul')?'':' — 「다문화민 교육센터」가 없으면 말이 안 통해 질서가 흔들린다'}`);}}
  // 3) 질서: 시설·외국인·공포
  for(const c of own){let d=0;for(const[k,v]of Object.entries(BLD_ORDER))if(c.bld.includes(k))d+=v*0.08;if((c.foreign||0)>0)d+=c.bld.includes('multicul')?0.2:-Math.min(1.5,c.foreign/2000);d+=Math.min(1,p.fear/200);d+=(c.safe-50)/200;c.order=clamp(c.order+d,0,100);
    if(c.bld.includes('multicul')&&c.foreign>0){const k=Math.min(c.foreign,50+c.foreign*0.05);c.foreign-=k;c.biz=clamp(c.biz+k/2000,0,100);}}
  // 4) 범죄·반란: 질서가 낮을수록 (시민계급제면 더 잦지만 감시로 잡힌다)
  const crime=[];for(const c of own){const pr=Math.max(0,(40-c.order)/120)*(has('n_crimenet')?0.2:has('n_cctv')?0.5:1);if(Math.random()<pr){const loss=Math.round(R(50,300)*(c.size||1));p.money=Math.max(0,p.money-loss);c.mind=clamp(c.mind-2,0,100);crime.push(`${c.name}(도둑·패싸움 ${fmt(loss)}냥)`);}
    if(c.order<15&&Math.random()<0.08){c.mind=clamp(c.mind-6,0,100);c.safe=clamp(c.safe-5,0,100);G.news.push(`!${c.name}에서 질서가 무너져 폭동이 일어났다! (민심·치안 크게 하락) 감옥·CCTV·사회 기술로 질서를 세우자`);}}
  if(crime.length)G.news.push(`!질서가 낮은 고을에서 범죄: ${crime.join(', ')}`);
  // 사이비(이단): 질서가 낮은 고을에 퍼진다 — 교주·간부(10등급)와 속은 신도(9등급)
  for(const c of own){c.cult=c.cult||0;c.cultL=c.cultL||0;const ppl=c.pop/POPK;
    if(!has('n_cult')){if(c.order<45&&Math.random()<(c.cult>0?0.5:0.05)){const k=Math.round(ppl*R(0.002,0.008)*(c.order<25?2:1));c.cult+=k;if(c.cultL<Math.max(1,c.cult/150))c.cultL+=Math.max(1,Math.round(k/150));}
      if(c.cult>0){const loss=Math.round(c.cult*R(2,5));p.money=Math.max(0,p.money-loss);c.mind=clamp(c.mind-Math.min(3,c.cult/ppl*60),0,100);c.order=clamp(c.order-Math.min(2,c.cult/ppl*40),0,100);if(Math.random()<0.35)G.news.push(`!${c.name}에 사이비가 퍼졌다 — 교주·간부 ${fmt(c.cultL)}명이 신도 ${fmt(c.cult)}명의 재산 ${fmt(loss)}냥을 빼앗았다 · 「종교 분별 · 이단 박멸」을 연구하자`);}}
    else if(c.cult>0||c.cultL>0){const cau=c.cultL,fr=Math.ceil(c.cult*0.3);c.cultL=0;c.cult=Math.max(0,c.cult-fr);if(cau>0){p._cultJail=(p._cultJail||0)+cau;addFear(Math.min(4,cau/10),'사이비 교주 체포');}if(fr>0)addHope(Math.min(3,fr/400),'속은 신도가 가정으로 돌아왔다');c.order=clamp(c.order+1.5,0,100);if(cau>0||Math.random()<0.3)G.news.push(`${c.name}: 사이비 교주·간부 ${fmt(cau)}명을 붙잡고, 속았던 신도 ${fmt(fr)}명이 집으로 돌아갔다`);}}
  // 5) 학교·도장 → 새 인재 지력·무력
  const sch=nbld('school')+nbld('academy')*0.5,doj=nbld('dojo');for(const r of (G.ret||[])){if(r._nb)continue;r._nb=1;if(!p._nbInit)continue;if(r.st){if(sch)r.st.int=Math.min(100,(r.st.int||0)+Math.min(15,Math.round(sch*3)));if(doj)r.st.str=Math.min(100,(r.st.str||0)+Math.min(15,doj*3));}}p._nbInit=1;
  // 6) 감옥: 사로잡은 장수가 매달 조금씩 꺾인다
  const prn=nbld('prison');if(prn)for(const g of (p.pris||[]))g.loy=Math.max(0,(g.loy||50)-prn);
  // 7) 발전소 고을 근처 도적·호랑이 퇴치
  const lit=own.filter(c=>c.bld.includes('power'));if(lit.length&&has('n_grid')){const ths=threats();let k=0;for(const th of ths.slice())if(['bandit','tiger','cbandit'].includes(th.k)&&lit.some(c=>c.id===th.to||c.id===th.from)){ths.splice(ths.indexOf(th),1);k++;}if(k)G.news.push(`발전소 불빛이 밤을 밝혀 도적·호랑이 ${k}무리가 영영 물러갔다`);}
  // 8) 주식 시장 배당
  if(has('n_stock')&&p.money>1000){const d=Math.round(Math.min(5000,p.money*0.01));p.money+=d;G.news.push(`주식 시장 배당 +${fmt(d)}냥`);}
  // 9) 인공위성 정보 브리핑
  if(has('n_sat'))satBrief();
  // 10) 자연재해
  try{disasters();}catch(e){console.error(e);}
  // 희망·공포는 아주 천천히 식는다
  p.hope=has('n_philking')?100:Math.max(0,p.hope*0.995);p.fear=has('n_caste')?100:Math.max(0,p.fear*0.995);}
function noFamineOK(c){return typeof noFamine==='function'&&noFamine(c);}
function satBrief(){const own=owned();const ths=threats().filter(th=>G.cities[th.to]&&G.cities[th.to].owner==='player');const low=own.filter(c=>c.order<30).map(c=>c.name);const hun=own.filter(c=>(c.supply||100)<60).map(c=>c.name);
  const L=[];if(ths.length)L.push(`위협 ${ths.length}곳 (${ths.slice(0,3).map(t=>`${THREATS[t.k].n}→${G.cities[t.to].name} ${fmt(t.str)}`).join(', ')}) — 경찰·군을 미리 보내자`);if(low.length)L.push(`질서 낮음: ${low.join('·')} — 감옥·CCTV를 세우자`);if(hun.length)L.push(`굶주림: ${hun.join('·')} — 쌀·생필품을 보내자`);
  G.news.push(`인공위성 정보 브리핑: ${L.length?L.join(' / '):'영지가 평온하다'}`);}
{const _il=intelLv;intelLv=function(){return _il()*(has('n_sat')?2:1);};}

/* ---------- 자연재해 (조선 역사 바탕) ---------- */
// 경신대기근(1670~71 가뭄·냉해), 을병대기근(1695~96), 1821 괴질(콜레라), 을축년 대홍수(1925), 1518 한양 지진, 정조 때 한성 대화재 등
const DIS=[
 {id:'drought',n:'가뭄',mon:[5,6,7],p:0.035,loss:0.03,fx:{agri:-6,mind:-3},guard:['agri_2_0','agri_3_0'],tip:'수리 관개·저수지 축조',line:'논바닥이 거북 등처럼 갈라졌다. 물을 찾아 헤매던 노인과 아이들이 길에서 쓰러졌다…'},
 {id:'flood',n:'홍수',mon:[7,8],p:0.035,loss:0.025,fx:{agri:-4,road:-5,san:-4},guard:['eng_3_1','n_weather'],tip:'제방 축조·기상 관측',line:'장맛비에 강둑이 터졌다. 초가집이 통째로 떠내려가고, 지붕 위에서 살려 달라던 목소리가 물소리에 묻혔다…'},
 {id:'typhoon',n:'태풍',mon:[8,9],p:0.025,loss:0.02,coast:true,fx:{biz:-4,road:-3},guard:['n_weather','sea_4_2'],tip:'기상 관측·항만 축조',line:'바다에서 몰아친 바람이 배와 집을 부쉈다. 고기잡이 나간 아버지들은 돌아오지 않았다…'},
 {id:'plague',n:'역병',mon:[1,2,3,4,5,6,7,8,9,10,11,12],p:0.02,loss:0.04,fx:{san:-8,mind:-4},guard:['med_2_1','med_4_0','n_medins'],tip:'검역·위생학·의료보험',line:'괴질이 돌았다. 아침에 멀쩡하던 이가 저녁이면 숨을 거뒀다. 상여가 고을 밖으로 줄지어 나갔다…'},
 {id:'cold',n:'냉해',mon:[4,9,10],p:0.025,loss:0.015,fx:{agri:-5},guard:['agri_2_2','n_weather'],tip:'구황작물 보급·기상 관측',line:'여름이 오지 않았다. 이삭이 패지 않은 논을 보며 농부들이 주저앉아 울었다…'},
 {id:'fire',n:'대화재',mon:[12,1,2,3],p:0.02,loss:0.01,fx:{biz:-5,mind:-3},guard:['n_fire','arch_5_1'],tip:'소방대·상수도',line:'마른 바람을 타고 불길이 초가지붕을 건너뛰었다. 잠든 채 빠져나오지 못한 이들이 있었다…'},
 {id:'quake',n:'지진',mon:[1,2,3,4,5,6,7,8,9,10,11,12],p:0.006,loss:0.03,fx:{road:-6,wall:-8},guard:['n_quake'],tip:'내진 설계',line:'땅이 울리며 담과 집이 무너져 내렸다. 무너진 벽 아래 사람들이 깔렸다…'},
];
window.DISASTERS=DIS;
function disasters(){const p=NP();const own=owned();const hit=[];for(const c of own){for(const d of DIS){if(!d.mon.includes(G.m))continue;if(d.coast&&!(c.port||c.bld.includes('port')||c.coast))continue;if(Math.random()>d.p)continue;
    const g=d.guard.filter(id=>has(id)).length/d.guard.length;const prep=g*0.85;const n=Math.round(c.pop*d.loss*(1-prep));c.pop=Math.max(200,c.pop-n);for(const[k,v]of Object.entries(d.fx))c[k]=clamp((c[k]||0)+v*(1-prep),0,100);
    const people=Math.round(n/POPK);hit.push({c,d,people,prep});if(prep<0.5){addHope(-Math.min(5,people/500));}break;}}
  for(const h of hit){G.news.push(`!${h.d.n} — ${h.c.name}: 백성 ${fmt(h.people)}명이 목숨을 잃었다${h.prep>=0.5?' (미리 대비해 피해가 줄었다)':` · 「${h.d.tip}」${pp(h.d.tip,'을')} 미리 연구·설치했다면 막을 수 있었다`}`);}
  if(hit.length&&!UI.busy){const h=hit.sort((a,b)=>b.people-a.people)[0];if(h.prep<0.5&&h.people>0)setTimeout(()=>{try{disasterScene(h);}catch(e){}},50);}}
// 재해 영상 (video/disaster/<id>.mp4, 권일 내레이션) — 기술 영상 창과 같은 모양
function disVidShow(d){try{if(location.protocol!=='file:')return;if(typeof techVidClose==='function')techVidClose();const o=document.createElement('div');o.id='techvid';
  o.style.cssText='position:fixed;right:24px;bottom:24px;width:min(560px,46vw);z-index:9000;background:#1d140c;border:2px solid #a8402a;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.6);overflow:hidden;visibility:hidden';
  o.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;color:#f3e2b8;font-family:'Gowun Batang',serif;font-size:15px"><b>재해 · ${d.n}</b><button id="techvid-x" style="background:none;border:0;color:#f3e2b8;font-size:18px;cursor:pointer">✕</button></div><video style="display:block;width:100%;background:#000" playsinline controls></video>`;
  document.body.appendChild(o);const v=o.querySelector('video');o.querySelector('#techvid-x').addEventListener('click',e=>{e.stopPropagation();if(typeof techVidClose==='function')techVidClose();else o.remove();});
  v.addEventListener('loadeddata',()=>{o.style.visibility='visible';v.play().catch(()=>{});},{once:true});if(typeof tvDuckOn==='function'){v.addEventListener('play',tvDuckOn);v.addEventListener('ended',tvDuckOff);}
  v.addEventListener('error',()=>{o.remove();});v.src=`video/disaster/${d.id}.mp4`;}catch(e){}}
async function disasterScene(h){if(UI.busy)return;UI.busy=true;try{disVidShow(h.d);
  await say(`【${h.d.n}】 ${h.c.name}\n${h.d.line}\n\n백성 ${fmt(h.people)}명이 목숨을 잃었다. 「${h.d.tip}」${pp(h.d.tip,'을')} 미리 갖췄더라면…`);}finally{UI.busy=false;}}

/* ---------- 무인도 유폐 (무인도 활용) ---------- */
async function exileWin(){const p=NP();if(!has('n_island')){await say('「무인도 활용」을 연구해야 한다.');return;}const own=owned();const low=own.filter(c=>c.order<60);
  const k=await ask(`질서가 낮은 시민을 해안가 무인도(${G.islands.map(i=>i.n.split(' ')[0]).join('·')})에 유폐할까? 모든 내 고을 인구가 3%쯤 줄고 질서가 크게 오른다.`,['유폐한다','그만둔다']);if(k)return;
  let tot=0,cl=0;for(const c of own){cl+=(c.cultL||0);c.cultL=0;}cl+=(p._cultJail||0);p._cultJail=0;for(const c of own){const n=Math.round(c.pop*0.03);c.pop-=n;tot+=n;c.order=clamp(c.order+(c.order<40?25:12),0,100);c.foreign=Math.max(0,(c.foreign||0)*0.9);}
  const per=Math.round((tot/POPK+cl)/G.islands.length);for(const i of G.islands)i.held+=per;addFear(10,'무인도 유폐');addHope(4,'질서가 바로 섰다');G.news.push(`!10등급 시민 — 질서를 어지럽힌 범죄자와 사이비 교주·간부 ${fmt(Math.round(tot/POPK)+cl)}명을 무인도에 유폐했다`);refresh();}

/* ---------- 정책 창 ---------- */
function nationWin(){const p=NP();nInit();const own=owned();
  const rows=own.map(c=>`<tr><td>${c.name}</td><td>${fmt(Math.round(c.pop/POPK))}</td><td>${Math.round(c.order)}</td><td>${c.supply!=null?c.supply+'%':'-'}</td><td>${fmt(Math.round(c.foreign||0))}</td><td>${(c.cult||c.cultL)?`<span style="color:#e07a5f">교주·간부 ${fmt(c.cultL||0)} / 신도 ${fmt(c.cult||0)}</span>`:'-'}</td><td>${['power','cctv','prison','multicul','foodhub'].filter(b=>c.bld.includes(b)).map(b=>BUILD[b].n).join(' · ')||'-'}</td></tr>`).join('');
  openWin('정책 · 희망과 공포',`<p class="sub">희망 명성 <b>${Math.round(p.hope)}</b> (구휼·생활 기술·복지) · 공포 명성 <b>${Math.round(p.fear)}</b> (적 섬멸·군사 기술·유폐). 희망이 50을 넘으면 유민이, 80을 넘으면 외국인이 몰려온다. 질서가 40 아래면 범죄, 15 아래면 폭동이 난다.</p>
   <table class="tbl"><tr><th>고을</th><th>인구</th><th>질서</th><th>먹거리 공급</th><th>외국인</th><th>사이비</th><th>시설</th></tr>${rows}</table>
   <p class="sub">${has('n_philking')?'철인 정치: 희망 100 고정':'희망의 최종 기술 「철인 정치」를 연구하면 희망이 100이 되고 식지 않는다'} · ${has('n_caste')?'시민 계급제: 공포 100 고정':'공포의 최종 기술 「시민 계급제」를 연구하면 공포가 100이 되고 식지 않는다'}</p>
   ${(()=>{const o=orderProg();return `<p class="sub">질서 기술 <b>${o.done}/${o.all}</b> — 최저 질서 <b>${o.floor}</b>${o.done===o.all?' · 모든 질서 기술 완성: 질서 100':` · 남은 기술: ${o.left.join(', ')}`}</p>`;})()}
   ${has('n_caste')?gradeTbl(own):''}
   ${(has('n_lawbane')||has('n_guardian'))?`<h4>켜고 끄는 기술</h4><div class="acts">${[['n_lawbane','법꾸라지 멸절 연구회','매달 나라 재정의 10% · 질서 80 아래로 안 떨어짐 · 악인 처단'],['n_guardian','수호자 유비쿼터스','매달 나라 재정의 50% · 경찰 가득 · 최저 질서 +15']].filter(x=>has(x[0])).map(([id,n,d])=>`<button class="act" data-toff="${id}"><span>${n}: <b>${on(id)?'켜짐':'꺼짐'}</b></span><small>${d} · 누르면 ${on(id)?'끕니다':'켭니다'}${on(id)?'':' (꺼 두면 효과·유지비 모두 없음)'}</small></button>`).join('')}</div>`:''}
   ${has('n_island')?`<p>유폐 무인도: ${G.islands.map(i=>`${i.n} ${fmt(i.held)}명`).join(' · ')}</p><div class="acts"><button class="act" id="n-exile"><span>무인도 유폐</span><small>질서 ++ · 인구 -3%</small></button></div>`:''}`,w=>{const b=w.querySelector('#n-exile');if(b)b.addEventListener('click',()=>exileWin());w.querySelectorAll('[data-toff]').forEach(x=>x.addEventListener('click',()=>{const id=x.dataset.toff;const P=NP();P.techOff=P.techOff||{};P.techOff[id]=!P.techOff[id];G.news.push(`${TECH[id]?TECH[id].n:id} ${P.techOff[id]?'끔 — 다음 달부터 유지비도 효과도 없다':'켬 — 다음 달부터 다시 유지비를 쓴다'}`);if(typeof toast==='function')toast(`${TECH[id]?TECH[id].n:id}: ${P.techOff[id]?'꺼짐':'켜짐'}`);nationWin();}));});}

/* ---------- 사이보그 부대 (생체 사이보그 · 사이보그 군단) — 사용자 요청: 부대를 만들 때 둘 중 고른다 · 얼굴은 하나로 통일 ---------- */
function borg(){const p=NP();if(!p.borg)p.borg={bio:0,mech:0};return p.borg;}
const BORG={bio:{n:'생체 사이보그',tech:'n_bioborg',cost:30000,wage:160,pow:3.2,img:'u_borg_bio',d:'사람 몸에 기계를 심은 남녀 특수부대 — 홀로그램 바이저·기계 팔, 자동소총 연사. 무력·방어 2배. 군인 100명을 개조한다'},
  mech:{n:'사이보그 군단',tech:'n_borgarmy',cost:80000,wage:220,pow:5.0,img:'u_borg_mech',d:'팔다리·몸을 거의 기계로 바꾼 정예 사이보그 남녀 — 자동소총 연사, 무력·방어 3배. 사람을 쓰지 않고 공장에서 찍어 낸다'}};
if(typeof loadImg==='function')for(const b of Object.values(BORG))loadImg(b.img,'img/'+b.img+'.webp');
async function borgMake(k){const p=NP();const B=BORG[k];if(!has(B.tech)){await say(`「${TECH[B.tech].n}」을 연구해야 한다.`);return;}
  if(p.money<B.cost){await say(`돈이 모자란다. (${fmt(B.cost)}냥)`);return;}
  if(k==='bio'){const a=army();const keys=['raw',...UNITS.map(u=>u.k)];const have=keys.reduce((t,x)=>t+(a[x]||0),0);if(have<100){await say('개조할 군인이 100명 모자란다. (「부대」 › 군인을 먼저 모으자)');return;}let need=100;for(const x of keys){const d=Math.min(need,a[x]||0);a[x]-=d;need-=d;if(!need)break;}}
  p.money-=B.cost;borg()[k]+=100;sfx&&sfx('coins');await say(k==='bio'?'군인 100명이 수술대에 올랐다… 금속 팔다리와 눈을 단 생체 사이보그 100명이 일어섰다.':'공장에서 금속 병사 100기가 줄지어 걸어 나왔다. 사이보그 군단이 늘었다.');refresh();}
if(typeof corpsWin==='function'){const _cw=corpsWin;corpsWin=function(){_cw.apply(this,arguments);try{if(!has('n_bioborg'))return;const w=document.querySelector('#win');if(!w||w.querySelector('#borg-box'))return;const b=borg();
  const html=`<div id="borg-box" style="margin-top:10px;padding:10px;border:1px solid #6a8aa8;border-radius:6px;background:rgba(40,70,100,.12)"><b>사이보그 부대</b> <small>— 둘 가운데 골라 만든다 · 얼굴은 모두 같은 얼굴(하나로 통일)</small><div class="acts">${Object.entries(BORG).map(([k,B])=>`<button class="act" data-borg="${k}" ${has(B.tech)?'':'disabled'}><span>${B.n} 100${k==='bio'?'명':'기'} (${fmt(B.cost)}냥)</span><small>${B.d} · 지금 ${fmt(b[k])} · 월 ${B.wage}냥/100</small></button>`).join('')}</div></div>`;
  (w.querySelector('.win-body')||w).insertAdjacentHTML('beforeend',html);w.querySelectorAll('[data-borg]').forEach(x=>x.addEventListener('click',async()=>{closeWin();await borgMake(x.dataset.borg);corpsWin();}));}catch(e){console.error(e);}};}
if(typeof ourSquads==='function'){const _os=ourSquads;ourSquads=function(){const sq=_os.apply(this,arguments);try{const b=borg();for(const[k,B]of Object.entries(BORG))if(b[k]>0)sq.push({key:'borg_'+k,n:B.n,cls:k==='bio'?'spear':'shield',men:b[k],pow:B.pow*(typeof supplyMult==='function'?supplyMult():1),img:B.img});}catch(e){}return sq;};}
if(typeof applyOurLosses==='function'){const _al=applyOurLosses;applyOurLosses=function(ours){_al.apply(this,arguments);try{const b=borg();for(const s of ours){if(s.key==='borg_bio')b.bio=Math.max(0,Math.round(s.men));if(s.key==='borg_mech')b.mech=Math.max(0,Math.round(s.men));}}catch(e){}};}
// 월급: 사이보그 정비비
{const _ms2=monthlyStock;monthlyStock=function(){_ms2.apply(this,arguments);try{if(G&&G.p&&G.p.borg){const b=borg();const w=Math.round(b.bio/100*BORG.bio.wage+b.mech/100*BORG.mech.wage);if(w>0){G.p.money=Math.max(0,G.p.money-w);}}}catch(e){}};}

/* ---------- 시나리오 「대재난」 — 경신대기근 (1670~1671, 현종 11~12년) ---------- */
if(typeof ERAS!=='undefined'&&!ERAS.some(e=>e.id==='famine')){const i=ERAS.findIndex(e=>e.id==='late');ERAS.splice(i<0?ERAS.length:i,0,{id:'famine',n:'대재난',y:1670,m:3,desc:'현종 11년 경술년. 가뭄에 서리·우박, 메뚜기와 역병까지 — 경신대기근이 시작된다. 한 사람이라도 더 살려 내라.'});}
function famineOn(){return G&&G.y>=1670&&G.y<=1671&&!(G.flags&&G.flags.famineDone);}
const FAMINE_STEP={'1670-5':['drought','가뭄이 석 달째 이어진다. 모내기를 하지 못한 논이 쩍쩍 갈라진다.'],'1670-7':['cold','한여름에 서리와 우박이 내렸다. 겨우 자란 벼이삭이 얼어 죽는다.'],'1670-8':['flood','늦장마에 강이 넘쳐 남은 논밭마저 쓸려 갔다.'],'1670-10':['cold','흉년이 확정되었다. 나라 곳곳에서 굶주린 백성이 길에 쓰러진다.'],
  '1671-1':['plague','굶주린 몸에 역병이 번진다. 장례를 치를 사람조차 없다.'],'1671-3':['plague','보릿고개 — 역병과 굶주림이 겹쳐 고을이 텅 비어 간다.'],'1671-5':['drought','두 해째 가뭄. 소마저 역병으로 쓰러져 밭을 갈 수 없다.'],'1671-8':['cold','다시 서리. 그러나 구휼을 받은 고을부터 조금씩 숨을 돌린다.']};
function famineMonthly(){if(!famineOn())return;const st=FAMINE_STEP[`${G.y}-${G.m}`];if(!st)return;const d=(typeof DIS!=='undefined'?DIS:[]).find(x=>x.id===st[0]);if(!d)return;
  const js=Object.values(G.cities).filter(c=>c.nation==='joseon'||c.owner==='player');const p=NP();let dead=0;const hit=[];
  for(const c of js){if(Math.random()<0.35)continue;const g=d.guard.filter(id=>has(id)).length/d.guard.length;const relief=(c.bld&&c.bld.includes('foodhub')?0.5:0)+(has('n_foodmass')?0.3:0)+(c.supply!=null&&c.supply>=80?0.2:0);
    const prep=Math.min(0.9,g*0.6+relief);const n=Math.round(c.pop*d.loss*1.8*(1-prep));c.pop=Math.max(200,c.pop-n);for(const[k,v]of Object.entries(d.fx))c[k]=clamp((c[k]||0)+v*1.5*(1-prep),0,100);if(c.supply!=null)c.supply=Math.max(0,c.supply-15);dead+=n;hit.push(c);}
  const people=Math.round(dead/POPK);addHope(-Math.min(8,people/2000));
  G.news.push(`!【경신대기근】 ${st[1]} 조선 ${hit.length}개 고을에서 백성 ${fmt(people)}명이 쓰러졌다. 관아에서 구휼(창고 열기)·식량 허브·기상 관측으로 백성을 살리자`);
  if(!UI.busy&&people>0)setTimeout(async()=>{try{if(UI.busy)return;UI.busy=true;disVidShow(d);await say(`【경신대기근 · ${G.y}년 ${G.m}월】\n${st[1]}\n\n이번 달에만 조선 백성 ${fmt(people)}명이 목숨을 잃었다.`);}catch(e){}finally{UI.busy=false;}},60);
  if(G.y===1671&&G.m===8){G.flags.famineDone=1;G.news.push('!경신대기근이 마침내 끝났다. 살아남은 백성들이 다시 논밭으로 나간다');}}
{const _msf=monthlyStock;monthlyStock=function(){_msf.apply(this,arguments);try{if(G&&G.p)famineMonthly();}catch(e){console.error(e);}};}
if(typeof startGame==='function'){const _sgf=startGame;startGame=function(...a){const r=_sgf.apply(this,a);try{if(G&&G.era==='famine'){G.news.push('!【대재난】 현종 11년. 하늘이 심상치 않다 — 봄 가뭄이 시작되었다. 곡식을 모으고 구휼을 준비하라');}}catch(e){}return r;};}
window.nationWin=nationWin;window.borgMake=borgMake;window.orderProg=orderProg;window.ORDER_TECHS=ORDER_TECHS;
function gradeTbl(own){const T=new Array(11).fill(0);for(const c of own){const g=citizenGrades(c);for(let k=1;k<=10;k++)T[k]+=g[k];}const tot=T.reduce((a,b)=>a+b,0)||1;
  const NM={1:'모범',2:'우수',3:'양호',4:'보통',5:'보통',6:'주의',7:'경고',8:'불량',9:'사이비에 속은 신도',10:'범죄자 · 사이비 교주·간부'};
  return `<p class="sub">시민 계급제 — 9등급은 시설 출입이 막히고, 10등급은 고을 이동도 막히며 「무인도 유폐」 때 먼저 끌려간다. ${has('n_cult')?'':'(「종교 분별 · 이단 박멸」을 연구하면 교주를 붙잡고 신도를 집으로 돌려보낸다)'}</p><table class="tbl"><tr><th>등급</th><th>뜻</th><th>시민</th><th>비율</th></tr>${[...Array(10)].map((_,i)=>{const k=i+1;return `<tr${k>=9?' style="color:#e07a5f"':''}><td>${k}등급</td><td>${NM[k]}</td><td>${fmt(T[k])}</td><td>${(T[k]/tot*100).toFixed(1)}%</td></tr>`;}).join('')}</table>`;}
function nationMenu(){if(typeof COMMAND_DOM==='undefined'||!COMMAND_DOM.nation)return;const nat=COMMAND_DOM.nation;if(!nat.querySelector('.nh-btn')){const b=commandButton('정책 (희망·공포·질서)',()=>nationWin());b.classList.add('nh-btn');nat.prepend(b);}}
{const _rf=refresh;refresh=function(){_rf();try{nationMenu();}catch(e){}};}
setTimeout(()=>{try{nationMenu();}catch(e){}},120);
// 인물 창에 희망·공포 표시
if(typeof statusWin==='function'){const _sw=statusWin;statusWin=function(){_sw.apply(this,arguments);try{nInit();const dl=document.querySelector('#win dl');if(dl&&!dl.querySelector('.nh-dd')){dl.insertAdjacentHTML('beforeend',`<dt>희망/공포</dt><dd class="nh-dd">${Math.round(G.p.hope)} / ${Math.round(G.p.fear)}</dd>`);}}catch(e){}};}


/* ---------- 지도: 유폐 무인도 · 발전소 고을의 불빛 ---------- */
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);try{if(!G||!G.p||UI.mode==='world')return r;const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;const k=1/CAM.z;g.save();g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);
  // 발전소 불빛: 밤처럼 노란 빛무리가 고을을 감싼다
  const t=performance.now()/900;for(const c of Object.values(G.cities)){if(!c.bld||!c.bld.includes('power'))continue;const[x,y]=cityXY(c);const R0=(34+c.size*8)*Math.min(1.6,Math.max(0.55,CAM.z/6))*k*(1+0.06*Math.sin(t+c.lon));
    const gr=g.createRadialGradient(x,y,0,x,y,R0);gr.addColorStop(0,'rgba(255,236,150,0.55)');gr.addColorStop(0.5,'rgba(255,210,90,0.22)');gr.addColorStop(1,'rgba(255,200,60,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R0,0,7);g.fill();}
  // 무인도 (무인도 활용을 연구하면 지도에 나타난다)
  if(G.p.techs.includes('n_island')){nInit();for(const i of G.islands){const d=ISLANDS.find(x=>x.id===i.id)||i;if(d.lon==null)continue;const x=wx(d.lon),y=wy(d.lat);const s=9*k;
    g.fillStyle='#7d8a5a';g.strokeStyle='#e8dcb0';g.lineWidth=1.2*k;g.beginPath();g.ellipse(x,y,s*1.4,s*0.8,0.3,0,7);g.fill();g.stroke();g.fillStyle='#4a5a32';g.beginPath();g.ellipse(x-s*0.3,y-s*0.2,s*0.5,s*0.35,0,0,7);g.fill();
    const txt=`유폐섬${i.held?` ${fmt(i.held)}명`:''}`;g.font=`700 ${10.5*k}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='top';const tw=g.measureText(txt).width;g.fillStyle='rgba(20,14,10,.8)';g.fillRect(x-tw/2-3*k,y+s*0.9,tw+6*k,13*k);g.fillStyle='#e8dcb0';g.fillText(txt,x,y+s*0.9+1.5*k);}}
  g.restore();}catch(e){console.error(e);}return r;};}
{const _ms=monthlyStock;monthlyStock=function(){_ms();if(G&&G.p)try{monthly();orderFloorApply();}catch(e){console.error(e);}};}
// 수호자 유비쿼터스: 경찰부대를 대신한다 — 어느 고을이든 경찰이 가득
if(typeof corpsIn==='function'){const _ci=corpsIn;corpsIn=function(k,cid){const v=_ci.apply(this,arguments);if(k==='police'&&G&&G.p&&on('n_guardian'))return Math.max(v,cid?10000:10000*owned().length);return v;};}
})();
