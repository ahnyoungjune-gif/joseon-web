/* item1212_more.js (2026-12-12) — 일감·시나리오 글에 나오는 물건을 게임에 넣는 표. item1212.js 보다 먼저 읽힌다.
   ■ 기본 규칙(AGENTS.md): 글에 나오는 물건은 게임에 있어야 하고, 종류에 따라 파는 곳이 정해진다.
      good  → 장터(cat: food herb cloth ore mat gem lux beast book)
      med   → 약방(hp 체력, price 값, max 하루에 먹을 수 있는 수)
      tool  → 공방(price 값, req 먼저 끝낼 기술 id)
      weapon→ 대장간
   ■ 이름은 _tools_item1212/names_more.txt(26개 언어) → make_txt.py → item1212_txt.js 의 it_<id>.
   ■ aka: 글에서 같은 물건을 다르게 부른 이름(한국어). 시험이 의사 일감 글의 이름을 이 표로 찾는다.
   ■ 값은 냥. 기준: 쌀 20 · 약재 50 · 인삼 150 · 쌍화탕 30. */
(function () {
'use strict';
const M = window.ITEM1212_MORE = window.ITEM1212_MORE || { good: {}, med: {}, tool: {}, weapon: {} };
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
  tteumssuk:      { hp: 12,  price: 10 },                                   // 뜸쑥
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
})();
