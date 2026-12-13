/* item1212_more.js (2026-12-12) — 일감·시나리오 글에 나오는 물건을 게임에 넣는 표. item1212.js 보다 먼저 읽힌다.
   ■ 기본 규칙(AGENTS.md): 글에 나오는 물건은 게임에 있어야 하고, 종류에 따라 파는 곳이 정해진다.
      good  → 장터(cat: food herb cloth ore mat gem lux beast book doc)
      med   → 약방(hp 체력, price 값, max 하루에 먹을 수 있는 수)
      tool  → 공방(price 값, req 먼저 끝낼 기술 id)
      prop  → 공방 「살림·소품」(배경 소품: 그릇·솥·빗자루·항아리 등)
      weapon→ 대장간
   ■ 이름은 _tools_item1212/names_more.txt(26개 언어) → make_txt.py → item1212_txt.js 의 it_<id>.
   ■ aka: 글에서 같은 물건을 다르게 부른 이름(한국어). 시험이 의사 일감 글의 이름을 이 표로 찾는다.
   ■ 값은 냥. 기준: 쌀 20 · 약재 50 · 인삼 150 · 쌍화탕 30. */
(function () {
'use strict';
const M = window.ITEM1212_MORE = window.ITEM1212_MORE || { good: {}, med: {}, tool: {}, prop: {}, weapon: {} };
const put = (kind, tbl) => { M[kind] = M[kind] || {}; Object.assign(M[kind], tbl); };

/* ---- 의사 일감 2차(dc101~dc210): 약재 ---- */
put('good', {
  banha:      { price: 40,  cat: 'herb' },  // 반하
  cheonnam:   { price: 45,  cat: 'herb' },  // 천남성
  choo:       { price: 50,  cat: 'herb' },  // 초오(독이 있음)
  baekban:    { price: 30,  cat: 'herb' },  // 백반
  saenggang:  { price: 15,  cat: 'herb' },  // 생강
  nokyong:    { price: 400, cat: 'herb' },  // 녹용
  gamcho:     { price: 30,  cat: 'herb' },  // 감초
  danggwi:    { price: 45,  cat: 'herb' },  // 당귀
  daechu:     { price: 20,  cat: 'herb' },  // 대추
  hwanggi:    { price: 40,  cat: 'herb' },  // 황기
  gyeolmyeong:{ price: 25,  cat: 'herb' },  // 결명자
  jine:       { price: 35,  cat: 'herb' },  // 지네
  ssuk:       { price: 8,   cat: 'herb' },  // 쑥
  jihwang:    { price: 35,  cat: 'herb' },  // 지황
  jakyak:     { price: 35,  cat: 'herb' },  // 작약
  doraji:     { price: 15,  cat: 'herb', aka: ['도라지(뿌리)'] },  // 도라지
  cheongung:  { price: 40,  cat: 'herb' },  // 천궁
  sanjoin:    { price: 45,  cat: 'herb' },  // 산조인
  maeka:      { price: 15,  cat: 'herb' },  // 맥아
  baekchul:   { price: 35,  cat: 'herb' },  // 백출
  yulmu:      { price: 20,  cat: 'herb' },  // 율무
  hwangryeon: { price: 60,  cat: 'herb' },  // 황련
  gyepi:      { price: 40,  cat: 'herb' },  // 계피
  sukjihwang: { price: 45,  cat: 'herb' },  // 숙지황
  sanyak:     { price: 25,  cat: 'herb' },  // 산약
  gukhwa:     { price: 20,  cat: 'herb' },  // 국화
  eoseong:    { price: 15,  cat: 'herb' },  // 어성초
  maekmun:    { price: 35,  cat: 'herb' },  // 맥문동
  deodeok:    { price: 30,  cat: 'herb' },  // 더덕
  cheonma:    { price: 70,  cat: 'herb' },  // 천마
  hwangchil:  { price: 90,  cat: 'herb' },  // 황칠나무
  daehwang:   { price: 40,  cat: 'herb' },  // 대황
  mindeulle:  { price: 10,  cat: 'herb' },  // 민들레
  tongcho:    { price: 30,  cat: 'herb' },  // 통초
  wangbul:    { price: 35,  cat: 'herb' },  // 왕불류행
  haengin:    { price: 30,  cat: 'herb' },  // 행인
  banmyo:     { price: 60,  cat: 'herb' },  // 반묘
  bokryong:   { price: 25,  cat: 'herb' },  // 복룡간
  dunggul:    { price: 20,  cat: 'herb' },  // 둥굴레
  chik:       { price: 12,  cat: 'herb' },  // 칡뿌리
  gugija:     { price: 35,  cat: 'herb' },  // 구기자
  hwangbaek:  { price: 35,  cat: 'herb' },  // 황백
  bakha:      { price: 15,  cat: 'herb' },  // 박하
  changpo:    { price: 20,  cat: 'herb' },  // 창포
  soebireum:  { price: 8,   cat: 'herb' },  // 쇠비름
  jilgyeong:  { price: 8,   cat: 'herb' },  // 질경이
  maesil:     { price: 20,  cat: 'herb' },  // 매실
  bangpung:   { price: 35,  cat: 'herb' },  // 방풍
  baekboksin: { price: 50,  cat: 'herb' },  // 백복신
  ungdam:     { price: 500, cat: 'herb' },  // 웅담
  sahyang:    { price: 600, cat: 'herb' },  // 사향
  uhwang:     { price: 700, cat: 'herb' },  // 우황
});
/* ---- 의사 일감 2차: 먹거리·자재 ---- */
put('good', {
  songjin:    { price: 20, cat: 'mat' },   // 송진
  bori:       { price: 15, cat: 'food' },  // 보리
  nokdu:      { price: 18, cat: 'food' },  // 녹두
  seokhoe:    { price: 12, cat: 'mat' },   // 석회
  sikcho:     { price: 12, cat: 'food' },  // 식초
  jocheong_g: { price: 30, cat: 'food' },  // 조청(물엿)
});
/* ---- 의사 일감 2차: 책 ---- */
put('good', {
  uiseo:         { price: 80,  cat: 'book', aka: ['의서 교본(언문·한문)', '보급판 의서(인쇄본)'] },
  donguibogam:   { price: 300, cat: 'book' },
  bonchogangmok: { price: 250, cat: 'book' },
  hyangyak:      { price: 200, cat: 'book' },
  boncho:        { price: 120, cat: 'book', aka: ['약초 도감', '본초도', '약초 그림'] },
  gugeupbang:    { price: 60,  cat: 'book' },
  sinhyeong:     { price: 150, cat: 'book' },
  haebudo:       { price: 120, cat: 'book', aka: ['서양 해부도(도감)'] },
  wonseo:        { price: 300, cat: 'book', aka: ['영문 해부학 원서'] },
  jongdu_book:   { price: 40,  cat: 'book', aka: ['우두 책'] },
  ankwa:         { price: 200, cat: 'book' },
  bangyeok:      { price: 40,  cat: 'book' },
  ganho:         { price: 40,  cat: 'book', aka: ['간호 지침(교육안)'] },
  bibang:        { price: 250, cat: 'book', aka: ['비방 책자'] },
});
/* ---- 의사 일감 2차: 약(약방). hp 체력, max 최대 체력 덧셈 ---- */
put('med', {
  boyak:          { hp: 60,  price: 70 },                                   // 보약
  yakcheop:       { hp: 25,  price: 20, aka: ['약봉지'] },                  // 약첩
  yakcha:         { hp: 10,  price: 8,  aka: ['보양차', '피로 회복 차'] },   // 약차
  goyak:          { hp: 15,  price: 12 },                                   // 고약
  tteumssuk:      { hp: 12,  price: 10, aka: ['뜸'] },                                 // 뜸쑥
  ansintang:      { hp: 30,  price: 35, aka: ['안신약'] },                  // 안신탕
  sanjointang:    { hp: 30,  price: 35 },                                   // 산조인탕
  yakbegae:       { hp: 8,   price: 40 },                                   // 약베개
  yeongo:         { hp: 15,  price: 15, aka: ['약초 연고'] },               // 연고
  yebangyak:      { hp: 10,  price: 15 },                                   // 예방약
  jjimjil:        { hp: 12,  price: 12, aka: ['약초 주머니', '약초 찜질'] }, // 찜질 주머니
  gongjindan:     { hp: 100, price: 400, max: 1 },                          // 공진단
  bohyeoltang:    { hp: 50,  price: 60 },                                   // 보혈탕
  sangbiyak:      { hp: 20,  price: 25 },                                   // 상비약
  gamgiyak:       { hp: 20,  price: 20 },                                   // 감기약
  sohwaje:        { hp: 15,  price: 15 },                                   // 소화제
  yakjuk:         { hp: 20,  price: 12, aka: ['약선 죽', '약선죽'] },       // 약죽
  saengmaeksan:   { hp: 25,  price: 25 },                                   // 생맥산
  doksamtang:     { hp: 70,  price: 150 },                                  // 독삼탕
  cheongyeoltang: { hp: 25,  price: 25 },                                   // 청열탕
  hwangryeontang: { hp: 25,  price: 25 },                                   // 황련탕
  hunjeungje:     { hp: 10,  price: 12, aka: ['훈증 약(쑥·창포 달인 증기)'] }, // 훈증제
  yangyak:        { hp: 50,  price: 90, aka: ['수입 약품(서양 약품)'] },    // 양약
  jihyeol:        { hp: 20,  price: 18 },                                   // 지혈 가루
  anyak:          { hp: 10,  price: 15 },                                   // 안약
  gwakhyang:      { hp: 25,  price: 25 },                                   // 곽향정기산
  bulsusan:       { hp: 30,  price: 35 },                                   // 불수산
  hyangyusan:     { hp: 20,  price: 20 },                                   // 향유산
});
/* ---- 의사 일감 2차: 도구(공방). req = 먼저 끝낼 기술 ---- */
put('tool', {
  jeoul:       { price: 40 },                                         // 저울
  yakdanji:    { price: 20 },                                         // 약단지
  jipge:       { price: 8 },                                          // 대나무 집게
  geonjodae:   { price: 30 },                                         // 약초 건조대
  jeolgu:      { price: 25, aka: ['절구공이'] },                      // 절구
  yakyeon:     { price: 60, req: 'med_1_1' },                         // 약연 (약초학)
  che:         { price: 10 },                                         // 체
  yakjang:     { price: 200, req: 'med_1_1', aka: ['약장(서랍)'] },   // 약장 (약초학)
  yaktanggi:   { price: 30, aka: ['약주전자'] },                      // 약탕기
  chimtong:    { price: 25, req: 'med_1_0' },                         // 침통 (침구술)
  bumok:       { price: 15, req: 'med_1_2' },                         // 부목 (상처 봉합)
  deulgeot:    { price: 40, req: 'med_1_2' },                         // 들것 (상처 봉합)
  yaksabal:    { price: 10 },                                         // 약사발
  yaksangja:   { price: 50, aka: ['약통'] },                          // 약상자
  yakchokal:   { price: 20 },                                         // 약초 칼
  buhang:      { price: 40, req: 'med_1_0' },                         // 부항 (침구술)
  yakbyeong:   { price: 30, req: 'chem_2_2', aka: ['유리병', '유리 약병'] }, // 약병 (유리 용해)
  yurigwan:    { price: 40, req: 'chem_2_2' },                        // 유리관 (유리 용해)
  myoaek:      { price: 150, req: 'med_4_0' },                        // 묘액 보관 상자 (위생학)
  jongduchim:  { price: 60, req: 'med_4_0', aka: ['종두 칼날'] },     // 종두침 (위생학)
  kalchim:     { price: 30, req: 'med_1_0' },                         // 칼침 (침구술)
  cheongjingi: { price: 300, req: 'med_4_2' },                        // 청진기 (병원 제도)
  model_arm:   { price: 80, req: 'med_4_0' },                         // 모형 팔뚝 (위생학)
  sodoksom:    { price: 10, req: 'med_3_1' },                         // 소독 솜 (소독법)
  susuldae:    { price: 500, req: 'med_4_2' },                        // 수술대 (병원 제도)
  seokgo:      { price: 40, req: 'med_4_2' },                         // 석고 붕대 (병원 제도)
  jusagi:      { price: 120, req: 'med_4_1' },                        // 유리 주사기 (마취법)
  eunsujeo:    { price: 50 },                                         // 은수저(독 가리기)
});
/* ---- 의사 일감 2차: 배경 소품(살림·소품) → 공방 (오너 규칙 2026-12-12 "배경소품은 공방에서 공급") ---- */
put('prop', {
  hangari:     { price: 15, aka: ['물독', '물항아리', '발효 통', '얼음통', '물 거름 항아리'] },
  jaru:        { price: 5,  aka: ['마대', '약재 자루', '약재 포대'] },
  geureut:     { price: 5,  aka: ['질그릇', '사발', '탕약 그릇', '함지박'] },
  gangpan:     { price: 8 },
  chaeban:     { price: 6 },
  deungjan:    { price: 12, aka: ['등불'] },
  cho:         { price: 3,  aka: ['촛불'] },
  hwaetbul:    { price: 2 },
  jaengban:    { price: 8 },
  soban:       { price: 20, aka: ['찻상', '수라상', '제사상'] },
  bitjaru:     { price: 3 },
  jangdae:     { price: 4 },
  jipangi:     { price: 5 },
  seonban:     { price: 10, aka: ['시렁', '나무 시렁'] },
  gamani:      { price: 4 },
  meongseok:   { price: 6,  aka: ['짚자리'] },
  chatjan:     { price: 6 },
  jige:        { price: 12, aka: ['물지게'] },
  muldongi:    { price: 8,  aka: ['물통', '소독 물통'] },
  durebak:     { price: 6 },
  sot:         { price: 40, aka: ['솥뚜껑', '가마솥', '솥단지', '끓이는 솥', '옹기 솥'] },
  jugeok:      { price: 2 },
  gukja:       { price: 3 },
  sutgarak:    { price: 3 },
  bujikkaengi: { price: 2,  aka: ['부젓가락'] },
  haengju:     { price: 2,  aka: ['걸레', '수세미'] },
  sugeon:      { price: 4,  aka: ['물수건', '젖은 수건'] },
  bagaji:      { price: 2 },
  jwapan:      { price: 10 },
  gwejjak:     { price: 25, aka: ['보관함', '서랍'] },
  ham:         { price: 30, aka: ['비단 함'] },
  bottari:     { price: 3,  aka: ['봇짐', '행낭'] },
  bojagi:      { price: 4,  aka: ['삼베 보자기'] },
  but:         { price: 10 },
  gireumjongi: { price: 6 },
  jujeonja:    { price: 15 },
  baguni:      { price: 5 },
  ki:          { price: 5 },
  ibul:        { price: 40 },
  yeonjangtong:{ price: 30, aka: ['연장', '기구함'] },
  daepae:      { price: 20 },
  kkeul:       { price: 12 },
  hwaro:       { price: 25, aka: ['화덕(화로)', '화덕'] },
  tteoksiru:   { price: 12 },
  geoul:       { price: 35 },
  gama:        { price: 150, aka: ['꽃가마'] },
  geomungo:    { price: 120 },
  gayageum:    { price: 120 },
  buk:         { price: 30 },
  jing:        { price: 40 },
  kkwaenggwari:{ price: 25 },
  bangul:      { price: 5 },
  tal:         { price: 15 },
  no:          { price: 10 },
  anjang:      { price: 60, aka: ['가죽끈(말안장)', '말안장'] },
  gonjang:     { price: 8,  aka: ['몽둥이'] },
  nat:         { price: 12 },
  homi:        { price: 8 },
  sap:         { price: 15 },
  gwaengi:     { price: 15 },
  jeondae:     { price: 10 },
  batjul:      { price: 6,  aka: ['끈'] },
  bangseok:    { price: 8 },
  chaeksang:   { price: 30, aka: ['서탁', '진료 탁자', '접종대'] },
  jongiteul:   { price: 20, aka: ['도련질 도구'] },
  bujeok:      { price: 5 },
  mot:         { price: 2,  aka: ['대못'] },
  jamulsoe:    { price: 15, aka: ['빗장'] },
  yeontong:    { price: 15 },
  dojang:      { price: 20, aka: ['관인', '내의원 직인'] },
  chimsang:    { price: 50, aka: ['침대'] },
  daeya:       { price: 8 },
  daenamutong: { price: 3 },
  moru:        { price: 60 },
  suttol:      { price: 8 },
  pulmu:       { price: 40 },
  ja:          { price: 3 },
  mokpan:      { price: 40, aka: ['목판본'] },
  gitbal:      { price: 8,  aka: ['오방기', '검역 깃발'] },
  sadari:      { price: 15 },
  byeongpung:  { price: 80, aka: ['가리개'] },
  hwijang:     { price: 30, aka: ['명주 휘장', '대나무 발'] },
  uija:        { price: 20 },
  buchae:      { price: 5 },
  gawi:        { price: 10, aka: ['엿장수 가위'] },
  cheonmak:    { price: 60, aka: ['격리 천막'] },
  georeumtong: { price: 6 },
  mangtae:     { price: 4,  aka: ['망태기'] },
  baneul:      { price: 2 },
  kal:         { price: 10, aka: ['칼자루'] },
  gigu:        { price: 80, aka: ['의료 기구'] },
});
/* ---- 의사 일감 2차: 무기 → 대장간 ---- */
put('weapon', {
  hwasal:      { price: 10 },
  chang:       { price: 40 },
  naptan:      { price: 15 },
  sinhopo:     { price: 200 },
});
/* ---- 의사 일감 2차: 이야기 속 도구 → 공방 ---- */
put('tool', {
  jejodogu:    { price: 60, aka: ['가짜 약 제조 도구', '약방 기구'] },
});
/* ---- 의사 일감 2차: 옷감·먹거리·기호품·보물·광물·자재·가축·약재 → 장터 갈래별 ---- */
put('good', {
  beoseon:     { price: 6,  cat: 'cloth', aka: ['발싸개'] },
  sinbal:      { price: 10, cat: 'cloth' },
  moja:        { price: 12, cat: 'cloth' },
  gwideopgae:  { price: 8,  cat: 'cloth' },
  ganhobok:    { price: 40, cat: 'cloth', aka: ['간호 복장(개량 치마저고리)'] },
  sil:         { price: 3,  cat: 'cloth' },
  som:         { price: 8,  cat: 'cloth' },
  gajuk:       { price: 40, cat: 'cloth', aka: ['소 가죽'] },
  nurungji:    { price: 3,  cat: 'food', aka: ['숭늉'] },
  boribap:     { price: 4,  cat: 'food' },
  juk:         { price: 3,  cat: 'food', aka: ['흰죽', '미음'] },
  miyeokguk:   { price: 5,  cat: 'food' },
  baechu:      { price: 4,  cat: 'food', aka: ['풋배추'] },
  mu:          { price: 3,  cat: 'food' },
  gamja:       { price: 5,  cat: 'food' },
  goguma:      { price: 6,  cat: 'food', aka: ['구황작물'] },
  gotgam:      { price: 15, cat: 'food' },
  japgok:      { price: 15, cat: 'food' },
  jeotgal:     { price: 15, cat: 'food' },
  dagwa:       { price: 15, cat: 'food' },
  yeot:        { price: 5,  cat: 'food' },
  jansang:     { price: 60, cat: 'food', aka: ['연회상(연회 음식)', '연회상', '연회 음식'] },
  namul:       { price: 4,  cat: 'food', aka: ['산나물', '나물 뿌리'] },
  chogeun:     { price: 1,  cat: 'food', aka: ['나무껍질', '풀뿌리'] },
  deulgireum:  { price: 20, cat: 'food', aka: ['기름'] },
  sul:         { price: 15, cat: 'lux', aka: ['술'] },
  seonmul:     { price: 100, cat: 'lux', aka: ['청탁 선물'] },
  eunbinyeo:   { price: 120, cat: 'gem' },
  nap:         { price: 25, cat: 'ore' },
  jip:         { price: 2,  cat: 'mat' },
  sut:         { price: 10, cat: 'mat', aka: ['숯불'] },
  ssalgyeo:    { price: 3,  cat: 'mat', aka: ['쌀뜨물'] },
  jae:         { price: 1,  cat: 'mat' },
  morae:       { price: 2,  cat: 'mat' },
  jagal:       { price: 2,  cat: 'mat', aka: ['조약돌'] },
  hwangto:     { price: 3,  cat: 'mat', aka: ['진흙'] },
  meok:        { price: 10, cat: 'mat', aka: ['먹물'] },
  millap:      { price: 30, cat: 'mat' },
  daknamu:     { price: 8,  cat: 'mat', aka: ['닥풀', '닥죽', '풀'] },
  georeum:     { price: 2,  cat: 'mat' },
  solgaji:     { price: 2,  cat: 'mat', aka: ['소나무 가지'] },
  soechimmok:  { price: 30, cat: 'mat' },
  so:          { price: 250, cat: 'beast', aka: ['송아지'] },
  gae:         { price: 30, cat: 'beast' },
  dalk:        { price: 10, cat: 'beast' },
  goyangi:     { price: 15, cat: 'beast' },
  dokcho:      { price: 20, cat: 'herb', aka: ['낯선 붉은 뿌리'] },
  yakjjikki:   { price: 2,  cat: 'herb' },
  gajjayak:    { price: 5,  cat: 'herb' },
});
/* ---- 의사 일감 2차: 장면 속 기록 → 장터 문서 탭 ---- */
put('good', {
  cheobangjeon:{ price: 5,  cat: 'doc', aka: ['표준 배합표'] },
  jangbu:      { price: 10, cat: 'doc', aka: ['처방 장부', '출납 장부', '회계 장부', '공납 장부', '땔감 장부', '약재 성미 기록부', '산지 납품 기록', '거래 내역'] },
  girokjang:   { price: 8,  cat: 'doc', aka: ['치료 기록', '병상 일지', '치병 일지', '환기 일지', '시술 기록', '상처 경과 기록', '산모 증세 기록', '탈진 기록', '참상 기록', '병 문서', '기록철', '적바림', '현황표', '위생 순찰표'] },
  myeongbu:    { price: 8,  cat: 'doc', aka: ['환자 명부', '방역 명부', '명단', '접종 대장', '이름표'] },
  gongmun:     { price: 10, cat: 'doc', aka: ['장계', '감결', '감결(공문)', '순찰 보고서', '방역 보고서', '해명 상소', '방', '관아의 방(榜)', '벽보', '방역 첩자', '방역지'] },
  seosin:      { price: 3,  cat: 'doc', aka: ['후원 청원 서한'] },
  jeungseo:    { price: 10, cat: 'doc', aka: ['완치 증서', '외상 증서', '증명 패찰', '무료 진찰권'] },
  pilsabon:    { price: 30, cat: 'doc', aka: ['사본', '고서', '판본', '초안', '초고', '번역 원고', '소책자'] },
  geurim:      { price: 15, cat: 'doc', aka: ['독사 구별 그림', '설명 그림', '구황 식물 그림', '도면'] },
  dapanji:     { price: 2,  cat: 'doc' },
});

/* ---- 이순신 구국영웅전(yss1213, 2026-12-13): 100 퀘스트 글에 나오는 물건 ---- */
put('weapon', {
  hwapo:       { price: 300, aka: ['대포', '야포', '이동식 소형 화포', '총통'] },  // 화포
  jukchang:    { price: 8 },                                                    // 죽창
  sochong:     { price: 250, aka: ['총', '서양식 소총'] },                       // 소총
  hwaseungchong:{ price: 150, aka: ['조총'] },                                  // 화승총
  chonggeom:   { price: 60 },                                                   // 총검
  girwe:       { price: 400 },                                                  // 기뢰
  yeonmaktan:  { price: 40, aka: ['연막 화약'] },                               // 연막탄
  norisoe:     { price: 30 },                                                   // 노리쇠
});
put('good', {
  gokshik:     { price: 18,  cat: 'food',  aka: ['곡물', '식량', '군량미'] },   // 곡식
  notsoe:      { price: 30,  cat: 'ore' },                                      // 놋쇠
  yeomcho:     { price: 25,  cat: 'ore' },                                      // 염초
  cheolpan:    { price: 60,  cat: 'mat' },                                      // 철판
  yangbok:     { price: 80,  cat: 'cloth' },                                    // 양복
  namaksin:    { price: 8,   cat: 'cloth' },                                    // 나막신
  durumagi:    { price: 30,  cat: 'cloth' },                                    // 두루마기
  dopo:        { price: 40,  cat: 'cloth' },                                    // 도포
  sobok:       { price: 20,  cat: 'cloth' },                                    // 소복
  somot:       { price: 25,  cat: 'cloth' },                                    // 솜옷
  satgat:      { price: 6,   cat: 'cloth' },                                    // 삿갓
  dorongi:     { price: 5,   cat: 'cloth' },                                    // 도롱이
  joyakseo:    { price: 50,  cat: 'doc',   aka: ['조약 초안 문서', '조약 초안'] }, // 조약서
  sangso:      { price: 5,   cat: 'doc',   aka: ['상소'] },                     // 상소문
  gyeokmun:    { price: 3,   cat: 'doc' },                                      // 격문
  gigidoseol:  { price: 120, cat: 'book' },                                     // 기기도설
});
put('tool', {
  dat:         { price: 80 },                                                   // 닻(배에 다는 쇠닻)
});
/* 이미 있는 물건을 이순신 글에서 다르게 부른 이름 */
const akaAdd = (kind, id, names) => { const d = M[kind] && M[kind][id]; if (!d) return; d.aka = [...new Set([...(d.aka || []), ...names])]; };
akaAdd('weapon', 'naptan', ['탄환', '탄약', '탄피', '탄약 상자']);
akaAdd('weapon', 'sinhopo', ['신호 불꽃']);
akaAdd('good', 'gongmun', ['보고서', '외교 문서', '서류', '보급 서류']);
akaAdd('good', 'seosin', ['편지']);
akaAdd('good', 'girokjang', ['일기장']);
for (const k of ['prop', 'tool']) { akaAdd(k, 'dojang', ['인장', '어보']); akaAdd(k, 'gitbal', ['태극기']); }
})();
