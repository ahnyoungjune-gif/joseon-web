/* ==== arch1211.js (설계3 워커, 2026-12-11, 오너 승인 「이대로 넣기」) — 새 직업 「고고학자」 ====
   설계: D:\조선입지전_새프로젝트\설계3\고고학자_1211\설계서.md · 근거표.md (그대로). 역사 근거 없는 숫자·규칙 = [게임 설정] → ARCH_TUNE 한 곳.
   - 직업 arch(과학자 묶음 = 2회차). 「고증학 루트」(넷 중 셋) → 메타 archOpen(다음 판 고름). 「초보 발굴 자격」 맛보기는 넣지 않음(오너 1211 설계 변경).
   - 유적 28곳(M23_LM 끝에 숨김으로 붙음) · 속 카드 9장(<원id>_in) · 보물 24점 · 숨은 명소 판정 window.LM_VIS1211(x) (landmark1210·explore1124 가 한 줄로 물음).
   - 발굴 흐름: 단서(주막 소문·서원 옛 기록·농부 제보·탁본) → 가기 → 지표 조사(레이더) → 허가(S = 관아) → 발굴판 3×3×3층 → 수습·기록(EX1124.discover(id,'dig')) → 처리(전시·신고·기증·소장·판매/밀매).
   - 공학자 의뢰(도구·잠수 종·보호각 — 설계4 체계를 읽기만, 없으면 공방 의뢰로 대신) · 상인 판매(C·B만) · 발총·밀매 처벌.
   - 저장 G.p.arch1211 (옛 저장엔 없음 → 처음 쓸 때 기본값). 대학원생은 grad1211.js(G.p.grad1211).
   - 글: ko + en(그 밖 언어는 영어) — 26개 언어 표는 설계3\고고학자_1211\번역목록_고고학자.md. 그림 없음(임시 글 카드) — 그림 124장은 일감 목록.
   - 체험판(window.DEMO)에서는 아무것도 하지 않는다(오너 1211: 체험판은 2회차 직업·속 카드·발굴 없음). 끄기: ?arch1211=0 */
(function () {
  'use strict';
  try { if (/[?&]arch1211=0/.test(location.search)) return; } catch (e) { }
  if (window.ARCH1211 || window.DEMO) return;

  /* ================= 숫자 [게임 설정] ================= */
  const ARCH_TUNE = window.ARCH_TUNE = {
    CLUE_R: 4.0, MARK_PX: 9, KM_PER_DAY: 40, STA_PER_DAY: 3, MAX_DAYS: 12, DIG_STA: 2,
    SURVEY_MAN: 0.30, SURVEY_AUTO: 0.10, SURVEY_AUTO_MAX: 20,
    PERMIT_FAME: 30, PERMIT_COST: 200,
    // 한 칸: [흙, 조각C, 유물B, 유물A, 유물S, 무너짐] %
    P: { base: [45, 35, 12, 5, 0, 3], S: [35, 35, 15, 9, 4, 2], sea: [40, 35, 12, 8, 3, 2] },
    CONS0: 70, ARCH_CONS: 10,
    TOOLS: { homi: { cpd: 2, cons: -15 }, trowel: { cpd: 1, cons: 0 }, brush: { cpd: 0.5, cons: 10 }, sieve: { cpd: 1, cons: 5 } },
    TOOL_GRADE: [{ cost: 300, days: 10, cons: 5, cpd: 0 }, { cost: 700, days: 15, cons: 10, cpd: 0 }, { cost: 1500, days: 20, cons: 15, cpd: 1 }],
    SCORE: { B: 30, A: 55, S: 85 }, S_BONUS: 5, FAME_DIV: 8, INT_DIV: 100, MIND_UP: 2,
    GEN_SC: { c: 5, b: 15, a: 30 },
    NET_FEE: 30, DRAIN_COST: 500, DRAIN_DAYS: 10, DRAIN_DAYS_PUMP: 3, BELL_COST: 1500, BELL_DAYS: 20, SHELTER_COST: 800, SHELTER_DAYS: 15,
    DETECT_S: 0.04, DETECT_GRAD: 0.01, FINE_S: 1000, FAME_S: -30, JAIL_S: 30,
    SMUG_P: 0.20, SMUG_MUL: 25, SMUG_FAME: -40, SELL_MUL: 3, SELL_MINQ: 50, REPORT_MUL: 10, CONTACT_COST: 50,
    GIFT_FAME: 3, WORLD_DAYS: 60, WORLD_COST: 600, REPORT_P: 0.03, WORLD_CLUE_P: 0.10,
    BIBONG_Y: [1816, 1830], ROUTE_SCORE: 150, RUB_NEED: 3
  };

  /* ================= 글 (ko, en) ================= */
  const LG = () => { try { return (window.M23 && M23.LG) || window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  const KO = () => LG() === 'ko';
  const T = {
    job_n: ['고고학자', 'Archaeologist'],
    job_d: ['땅밑과 물속의 유적을 찾아 판다. 출토 유물을 박물관에 전시해 명성과 권위를 얻는다.', 'Finds and excavates sites underground and underwater. Exhibits finds in museums for fame and authority.'],
    journal: ['발굴 일지', 'Dig journal'], relics: ['유물함', 'Finds'],
    route: ['고증학 루트 · 넷 중 셋', 'Evidential-learning route · 3 of 4'],
    r1: ['기술 「실학」 연구', 'Research “Silhak”'], r2: ['탁본 {0}/{1}장', 'Rubbings {0}/{1}'], r3: ['시대 사건 「비봉의 비」 판독', 'Era event: read the Bibong stele'], r4: ['박물관 1곳 또는 발견 점수 합 {0}/{1}', 'One museum or discovery score {0}/{1}'],
    routeDone: ['고증학 루트를 마쳤다! 다음 판부터 고고학자를 고를 수 있다.', 'Route complete! You can pick Archaeologist from your next run.'],
    sites: ['단서를 얻은 유적', 'Sites with clues'], noSites: ['아직 단서가 없다. 주막 소문·서원 「옛 기록 읽기」·농부 제보로 찾는다.', 'No clues yet. Rumours at taverns, “Read old records” at academies and farmers’ reports reveal sites.'],
    mound: ['흙무더기', 'Earth mound'], unknown: ['이름 모를 흙무더기', 'Unknown earth mound'],
    go: ['가기', 'Go'], back: ['돌아가기', 'Go back'], cancel: ['취소', 'Cancel'], close: ['닫기', 'Close'], later: ['나중에', 'Later'], toMuseum: ['박물관으로', 'To the museum'],
    goQ: ['{0}에 가시겠습니까? · 체력 {2}', 'Travel to {0}? · stamina {2}'],
    tired: ['몸이 너무 지쳐 갈 수 없다. 쉬어야 한다.', 'Too exhausted to go. Rest first.'],
    atSite: ['발굴 현장', 'Dig site'], real: ['실제 발굴 {0}', 'Real excavation {0}'], realNone: ['실제 발굴 해: 미확인', 'Real excavation year: unverified'],
    early: ['역사보다 {0}년 먼저', '{0} years before history'],
    grade: ['등급 {0}', 'Grade {0}'], pct: ['발굴 {0}%', 'Excavated {0}%'],
    survey: ['지표 조사', 'Surface survey'], surveyMan: ['부채꼴 조사 · {0}%', 'Fan sweep · {0}%'], surveyAuto: ['자동 조사 · 하루 {1}%', 'Auto survey · {1}% a day'],
    surveyOk: ['땅 위에 기와 조각과 흙 색이 다른 자리가 보인다! 유적이다: 「{0}」', 'Roof-tile shards and odd soil colour! A site: {0}'],
    surveyNo: ['오늘은 아무것도 못 찾았다.', 'Nothing found today.'], surveyNoN: ['{0}일 동안 찾지 못했다.', 'Nothing after {0} days.'],
    board: ['발굴판', 'Dig board'], layer: ['층 {0}: {1}', 'Layer {0}: {1}'], layers: ['겉흙|문화층|바닥', 'topsoil|cultural layer|bedrock'],
    nextLayer: ['다음 층으로', 'Next layer'], tool: ['도구', 'Tool'],
    tools: ['호미 · 빠름 · 보존 −15|모종삽|붓 · 느림 · 보존 +10|체 · 보존 +5', 'Hoe · fast · care −15|Trowel|Brush · slow · care +10|Sieve · care +5'],
    c_d: ['흙', 'soil'], c_c: ['조각', 'shard'], c_b: ['유물 B', 'find B'], c_a: ['유물 A', 'find A'], c_s: ['보물 S', 'treasure S'], c_x: ['무너짐', 'collapse'],
    collapse: ['구덩이가 무너졌다! 체력 −8, 이 칸 유물 보존 −30.', 'The pit collapsed! Stamina −8, care −30 here.'],
    found: ['찾았다: 「{0}」 · 보존 {1}', 'Found: {0} · care {1}'],
    siteDone: ['「{0}」 발굴을 마쳤다! 점수 {1} · 명성 +{2} · 학문 +{3}', '{0} fully excavated! Score {1} · fame +{2} · learning +{3}'],
    permit: ['발굴 허가', 'Dig permit'], permitNeed: ['왕릉급 S 유적은 그 고을 관아의 허가가 있어야 한다 · 명성 {0} 이상 · {1}냥', 'Royal-grade S sites need a permit from the local magistracy · fame {0}+ · {1} nyang'],
    permitGet: ['발굴 허가 받기: {0} · {1}냥', 'Get dig permit: {0} · {1} nyang'], permitOk: ['「{0}」 발굴 허가를 받았다.', 'Permit granted for {0}.'], permitFame: ['명성이 모자라 허가가 나지 않는다.', 'Not enough fame for a permit.'],
    permitBan: ['발굴 허가가 {0}년까지 정지되어 있다.', 'Your permits are suspended until {0}.'],
    illegal: ['허가 없이 파기 · 발총, 들키면 처벌', 'Dig without permit · grave robbing, punished if caught'], illegalQ: ['허가 없이 왕릉급 유적을 파면 발총, 곧 도굴이다. 그래도 파겠습니까?', 'Digging a royal-grade site without a permit is grave robbing. Dig anyway?'],
    yes: ['판다', 'Dig'],
    caught: ['포졸들이 들이닥쳤다! 허가 없는 발굴, 발총으로 벌금 {0}냥 · 명성 {1} · 유물 몰수.', 'Constables burst in! Illegal digging: fine {0} nyang · fame {1} · finds confiscated.'],
    jail: ['두 번째 발총이라 옥에 {0}일 갇혔다.', 'Second offence: {0} days in jail.'],
    openBoard: ['발굴판 열기', 'Open the dig board'], noDig: ['이 유적은 팔 수 없다.', 'This site cannot be dug.'],
    sea: ['물속 유적', 'Underwater site'], net: ['어부 그물 인양 의뢰 · 하루 {0}냥 · 조각·B 만', 'Hire fishermen’s nets · {0} nyang a day · shards and B only'],
    dive: ['잠수 발굴', 'Diving excavation'], diveNeed: ['잠수 발굴엔 항해 4단계 잠수 기술이나 잠수 종이 있어야 한다.', 'Diving needs naval tech tier 4 or a diving bell.'],
    pond: ['못 물 빼기 · {0}냥', 'Drain the pond · {0} nyang'], pondNeed: ['못 바닥을 파려면 먼저 물을 빼야 한다.', 'Drain the pond before digging its bed.'],
    drained: ['못 물을 다 뺐다.', 'The pond is drained.'],
    rub: ['탁본 뜨기 · 한지 1', 'Take a rubbing · 1 hanji'], rubOk: ['「{0}」 탁본을 떴다. 탁본 {1}장', 'Rubbing taken: {0} · total {1}'], rubAlready: ['이미 탁본을 떴다.', 'Already rubbed.'],
    rubList: ['탁본 뜰 수 있는 비석', 'Steles you can rub'], rubThere: ['그 자리에 가야 한다', 'You must be there'],
    clueTav: ['주막에서 「어느 밭에서 기와 조각이 자꾸 나온다」는 소문을 들었다. 지도에 흙무더기 표시가 생겼다.', 'At the tavern you hear of a field that keeps turning up tile shards. A mound mark appears on the map.'],
    clueRead: ['옛 기록 읽기', 'Read old records'], clueReadOk: ['옛 기록에서 유적 자리를 찾아냈다: 근처 흙무더기', 'The old records point to a site: a nearby mound'],
    clueReadNo: ['이 둘레 기록에서는 더 찾을 것이 없다.', 'No more sites in the records around here.'],
    clueReport: ['{0} 둘레 농부가 밭을 갈다 이상한 그릇을 캐냈다고 알려 왔다.', 'A farmer near {0} reports digging up strange pottery.'],
    clueWorld: ['먼 나라 옛 기록에서 묻힌 도시 이야기를 찾았다: 「{0}」', 'Foreign records speak of a buried place: {0}'],
    world: ['원정 발굴', 'Expedition'], worldGo: ['원정 발굴 · {1}냥', 'Expedition dig · {1} nyang'], worldOk: ['원정 발굴을 마쳤다: 「{0}」', 'Expedition finished: {0}'],
    bibong: ['비봉의 비 판독 · 5문제 중 3', 'Read the Bibong stele · 3 of 5'], bibongQ: ['비문 글자 「{0}」는 무엇으로 읽는가? · {1}/5', 'How is the character “{0}” read? · {1}/5'],
    bibongOk: ['비문 68자를 살펴 무학대사 비가 아니라 진흥왕 순수비임을 밝혔다! 실제로는 김정희가 1816~1817년에 밝혔다.', 'You show it is King Jinheung’s stele, not Muhak’s! In history Kim Jeong-hui did this in 1816–1817.'],
    bibongNo: ['글자를 다 읽지 못했다. 맞힌 글자 {0}/5', 'You could not read enough: {0}/5'],
    show: ['전시', 'Exhibit'], report: ['관아 신고', 'Report'], gift: ['기증', 'Donate'], sell: ['팔기', 'Sell'], smug: ['뒷골목에 넘기기', 'Sell on the black market'],
    noMuseum: ['박물관이 있는 고을이 없다.', 'No town has a museum.'], shown: ['박물관에 전시했다: 「{0}」', 'Exhibited: {0}'],
    reported: ['관아에 신고했다: 포상금 {0}냥 · 명성 +{1}', 'Reported: reward {0} nyang · fame +{1}'], gifted: ['{0}에 기증했다. 명성 +{1}', 'Donated to {0}. Fame +{1}'],
    sold: ['{0}냥에 팔았다. 학자 체면이 깎였다 · 명성 −1.', 'Sold for {0} nyang. Your scholarly reputation suffers · fame −1.'],
    smugOk: ['뒷골목에서 {0}냥을 받았다.', 'Got {0} nyang on the black market.'], smugCaught: ['밀매가 들통났다! 돈 몰수 · 벌금 {0}냥 · 명성 {1}.', 'Smuggling exposed! Money seized · fine {0} nyang · fame {1}.'],
    contact: ['뒷골목 사람과 안면 트기 · {0}냥', 'Get to know the underworld · {0} nyang'], contactOk: ['뒷골목 거간꾼과 안면을 텄다.', 'You now know a black-market fence.'],
    noSale: ['팔 수 있는 유물이 없다 · C·B 등급, 보존 {0} 이상만.', 'Nothing sellable · grade C/B with care {0}+ only.'],
    st_own: ['소장', 'kept'], st_mus: ['전시 중', 'on display'], st_gov: ['나라에 바침', 'given to the state'], st_gift: ['기증함', 'donated'], st_sold: ['팖', 'sold'], st_conf: ['몰수됨', 'confiscated'],
    q: ['보존 {0}', 'care {0}'], score: ['{0}점', '{0} pts'], src: ['출처 {0}', 'source {0}'], fx: ['효과: {0}', 'Effect: {0}'],
    gameSet: ['게임 설정', 'game setting'], unv: ['미확인', 'unverified'],
    eng: ['공학자에게 의뢰', 'Commission an engineer'], engTool: ['발굴 도구 {0}단계 · {1}냥', 'Dig tools tier {0} · {1} nyang'], engBell: ['잠수 종·인양 틀 · {0}냥', 'Diving bell & lifting frame · {0} nyang'],
    engShelter: ['보호각 의뢰 · {0}냥', 'Commission a shelter · {0} nyang'], engOrdered: ['의뢰했다. {0}에 받는다.', 'Ordered. Ready on {0}.'], engReady: ['공학자가 맡긴 물건을 다 만들었다: 「{0}」', 'The engineer delivered: {0}.'],
    noMoney: ['돈이 모자라다.', 'Not enough money.'], ruinNoDig: ['발굴 불가 · 지금도 파지 않는 왕릉, 파면 발총', 'No digging · royal tombs are not excavated, digging is grave robbing'],
    perk: ['고고학자: 유물 보존 +10 · 사는 고을 박물관 관람료 +20% · 골동품 진짜/가짜를 알아봄', 'Archaeologist: care +10 · +20% museum fees at home · tells real antiques from fakes'],
    appraise: ['골동품 살펴보기', 'Inspect antiques'], appraiseOk: ['장터 골동품 {0}점 가운데 가짜 {1}점을 알아보았다.', 'Of {0} antiques at the market, you spot {1} fakes.'],
    trial: ['정식판 고고학자는 왕릉과 바닷속 보물선까지 판다.', 'Full-game archaeologists dig royal tombs and sunken treasure ships.'],
    ach: ['업적: {0}', 'Achievement: {0}'],
    a_first: ['첫 발굴', 'First dig'], a_sea: ['뱃사람의 벗', 'Friend of sailors'], a_s3: ['국보 셋', 'Three national treasures'], a_exhibit10: ['전시 열 점', 'Ten exhibits'], a_rub: ['탁본 열 장', 'Ten rubbings'], a_clean: ['떳떳한 발굴', 'Clean digs'], a_all_kr: ['조선 고고학의 어버이', 'Parent of Joseon archaeology'],
    ad_first: ['첫 유적 발굴 100% — 명성 +5', 'First site fully dug — fame +5'], ad_sea: ['첫 물속 인양 — 명성 +10, 어촌 그물 의뢰 −30%', 'First underwater recovery — fame +10, nets −30%'], ad_s3: ['S 보물 3점 — 권위 +10', 'Three S treasures — authority +10'], ad_exhibit10: ['박물관 전시 10점 — 관람료 +10%', 'Ten exhibits — museum fees +10%'], ad_rub: ['탁본 10장 — 지력 +2', 'Ten rubbings — intellect +2'], ad_clean: ['발총·밀매 없이 유적 10곳 — 관아 허가 비용 −50%', 'Ten sites with no robbing or smuggling — permit cost −50%'], ad_all_kr: ['조선 땅 유적 전부 — 다음 판 고고학자 시작 명성 +10', 'Every Joseon site — next-run archaeologist starts with fame +10'],
    how_dig: ['직접 발굴', 'Excavated in person']
  };
  const tr = (k, ...a) => { const v = T[k]; if (!v) return k; let s = KO() ? v[0] : v[1]; a.forEach((x, i) => { s = s.split('{' + i + '}').join(x); }); return s; };
  const trA = (k, i) => tr(k).split('|')[i] || '';
  const nm2 = o => KO() ? o.ko : o.en;

  /* ================= 유적 28곳 (설계서 3-1) =================
     [id, ko, en, 위도, 경도, 고을id, 등급, 종류, 실제 발굴 해(없으면 null), 표시 ko, 표시 en, 근거, 제보로 찾은 유적]
     종류: land 땅밑 · tomb 무덤방 · stupa 탑 속 · rock 바위 · pond 못 바닥 · sea 물속 · rub 탁본(파지 않음) */
  const SITE_ROWS = [
    ['ar_ganghwa_dol', '강화 부근리 고인돌', 'Bugeun-ri Dolmen, Ganghwa', 37.774, 126.445, 'ganghwa', 'B', 'land', null, '세계유산 2000', 'World Heritage 2000', '근19'],
    ['ar_gochang_dol', '고창 죽림리 고인돌군', 'Jungnim-ri Dolmens, Gochang', 35.442, 126.651, 'naju', 'B', 'land', null, '세계유산 2000', 'World Heritage 2000', '근19'],
    ['ar_hwasun_dol', '화순 효산리·대신리 고인돌군', 'Hyosan-ri & Daesin-ri Dolmens, Hwasun', 34.979, 126.918, 'naju', 'B', 'land', null, '세계유산 2000', 'World Heritage 2000', '근19'],
    ['ar_amsa', '서울 암사동 유적', 'Amsa-dong Prehistoric Site', 37.561, 127.131, 'hanyang', 'B', 'land', 1925, '1925 홍수로 드러남 · 1967~ 발굴', 'Exposed by the 1925 flood · dug from 1967', '근22', 1],
    ['ar_pungnap', '서울 풍납토성', 'Pungnaptoseong Earthen Fortification, Seoul', 37.533, 127.118, 'hanyang', 'A', 'land', 1925, '1925 홍수 · 근거 약함', '1925 flood · weak source', '근23'],
    ['ar_seokchon', '서울 석촌동 고분군', 'Seokchon-dong Tombs', 37.502, 127.104, 'hanyang', 'A', 'tomb', null, '', '', '미확인'],
    ['ar_jeongok', '연천 전곡리', 'Paleolithic Site in Jeongok-ri, Yeoncheon', 38.013, 127.061, 'gaeseong', 'A', 'land', 1978, '1978 발견 · 1979 발굴', 'Found 1978 · dug 1979', '근17', 1],
    ['ar_bangudae', '울주 반구대 암각화', 'Bangudae Petroglyphs, Ulju', 35.608, 129.175, 'gyeongju', 'A', 'rock', 1971, '1971 발견', 'Found 1971', '근24'],
    ['ar_dongsam', '부산 동삼동 패총', 'Dongsam-dong Shell Mound, Busan', 35.078, 129.068, 'dongnae', 'B', 'land', 1929, '1929 발견 · 1969~71 발굴', 'Found 1929 · dug 1969–71', '근26'],
    ['ar_songguk', '부여 송국리', 'Prehistoric Site in Songguk-ri, Buyeo', 36.234, 126.899, 'gongju', 'A', 'land', 1974, '1974 주민 제보', '1974, reported by villagers', '근27', 1],
    ['ar_muryeong', '공주 무령왕릉', 'Tomb of King Muryeong, Gongju', 36.461, 127.112, 'gongju', 'S', 'tomb', 1971, '1971', '1971', '근12'],
    ['ar_neungsan', '부여 능산리 절터', 'Neungsan-ri Temple Site, Buyeo', 36.275, 126.928, 'gongju', 'S', 'land', 1993, '1993', '1993', '근15'],
    ['ar_mireuk', '익산 미륵사지 서탑', 'West Stone Pagoda of Mireuksa Temple Site, Iksan', 36.012, 127.031, 'jeonju', 'S', 'stupa', 2009, '2009', '2009', '근16'],
    ['ar_wanggung', '익산 왕궁리 유적', 'Wanggung-ri Site, Iksan', 35.971, 127.055, 'jeonju', 'A', 'land', null, '', '', '미확인'],
    ['ar_cheonma', '경주 천마총', 'Cheonmachong Tomb, Gyeongju', 35.838, 129.211, 'gyeongju', 'S', 'tomb', 1973, '1973', '1973', '근13'],
    ['ar_hwangnam', '경주 황남대총', 'Hwangnamdaechong Tomb, Gyeongju', 35.837, 129.212, 'gyeongju', 'S', 'tomb', 1973, '1973~', 'from 1973', '근14'],
    ['ar_hwangnyong', '경주 황룡사지', 'Hwangnyongsa Temple Site', 35.835, 129.234, 'gyeongju', 'A', 'land', 1976, '1976~83', '1976–83', '근25'],
    ['ar_wolji', '경주 동궁과 월지 · 못 바닥', 'Wolji Pond bed, Gyeongju', 35.835, 129.227, 'gyeongju', 'A', 'pond', 1975, '1975~76', '1975–76', '근18'],
    ['ar_daeseong', '김해 대성동 고분군', 'Daeseong-dong Tombs, Gimhae', 35.237, 128.874, 'dongnae', 'A', 'tomb', null, '1990~ 큰 발굴 · 연도 미확인', 'major digs from 1990 · year unverified', '근20'],
    ['ar_jisan', '고령 지산동 44호분', 'Jisan-dong Tomb No. 44, Goryeong', 35.727, 128.265, 'daegu', 'A', 'tomb', 1977, '1977', '1977', '근21'],
    ['ar_sinan', '신안 해저선 · 증도 앞바다', 'Sinan Shipwreck', 35.03, 126.08, 'naju', 'S', 'sea', 1976, '1975 발견 · 1976~84', 'Found 1975 · dug 1976–84', '근10', 1],
    ['ar_mado', '태안 마도 1호선', 'Mado Shipwreck No. 1, Taean', 36.70, 126.13, 'hongju', 'A', 'sea', 2009, '2009', '2009', '근11'],
    ['ar_manwoldae', '개성 만월대', 'Manwoldae, Gaeseong', 37.986, 126.545, 'gaeseong', 'A', 'land', 2007, '2007~ · 활자 2015', 'from 2007 · type 2015', '근28'],
    ['ar_bukhan', '북한산 비봉 진흥왕 순수비 · 탁본', 'Bukhansan Stele of King Jinheung · rubbing', 37.643, 126.979, 'hanyang', 'B', 'rub', 1816, '1816~17 판독', 'read 1816–17', '근1'],
    ['ar_hoeam', '양주 회암사지', 'Hoeamsa Temple Site, Yangju', 37.815, 127.049, 'hanyang', 'A', 'land', null, '', '', '미확인'],
    ['ar_anak', '안악 3호분 · 벽화', 'Anak Tomb No. 3 · murals', 38.50, 125.50, 'hwangju', 'A', 'tomb', null, '연도 미확인 · 세계유산 2004', 'year unverified · World Heritage 2004', '근29'],
    ['ar_gangseo', '강서대묘 · 사신도', 'Great Tomb of Gangseo · Four Guardians', 38.97, 125.49, 'pyeongyang', 'A', 'tomb', null, '세계유산 2004', 'World Heritage 2004', '근29'],
    ['ar_jian', '집안 광개토왕릉비 · 탁본', 'Gwanggaeto Stele, Ji’an · rubbing', 41.157, 126.187, 'ganggye', 'B', 'rub', null, '탁본만', 'rubbing only', '근29']
  ];
  const SITES = SITE_ROWS.map(r => ({ id: r[0], ko: r[1], en: r[2], lat: r[3], lon: r[4], cid: r[5], g: r[6], k: r[7], ry: r[8], lko: r[9], len: r[10], src: r[11], rep: !!r[12] }));
  const SITE = {}; SITES.forEach(s => { SITE[s.id] = s; });

  /* 속 카드 9장: 겉 카드(기존 명소)는 누구나, 속은 고고학자가 연결 유적을 다 파면 */
  const INNER = [
    ['gss_in', 'gss', '무령왕릉 무덤방 (공산성의 속)', 'Inner: tomb chamber of King Muryeong', ['ar_muryeong']],
    ['hQ12597917_in', 'hQ12597917', '송산리 고분 무덤방 (속)', 'Inner: Songsan-ri tomb chambers', ['ar_muryeong']],
    ['drw_in', 'drw', '천마총·황남대총 무덤방 (대릉원의 속)', 'Inner: chambers of Cheonmachong & Hwangnamdaechong', ['ar_cheonma', 'ar_hwangnam']],
    ['dgw_in', 'dgw', '월지 못 바닥 유물 (속)', 'Inner: finds from the Wolji pond bed', ['ar_wolji']],
    ['mrs_in', 'mrs', '미륵사지 석탑 사리장엄 (속)', 'Inner: reliquary of the Mireuksa pagoda', ['ar_mireuk']],
    ['hQ66201394_in', 'hQ66201394', '가야 고분 덧널 (속)', 'Inner: Gaya tomb chambers', ['ar_daeseong', 'ar_jisan']],
    ['hQ277525_in', 'hQ277525', '고구려 고분 벽화 모사 (속)', 'Inner: copies of Goguryeo tomb murals', ['ar_anak', 'ar_gangseo']],
    ['hQ15726137_in', 'hQ15726137', '만월대 터 발굴 (속)', 'Inner: excavation of the Manwoldae site', ['ar_manwoldae']],
    ['hQ16963755_in', 'hQ16963755', '아이가이 왕릉 (속)', 'Inner: royal tombs of Aigai', []]
  ];
  /* 숨은 명소 판정표 (설계서 3-2, 16줄) — split 겉/속 · until 해 이후 보통 · hide 숨김 · keep 지금대로 · nodig 발굴 불가 */
  const HIDE = {
    gss: { m: 'split', in: 'gss_in' }, hQ12597917: { m: 'split', in: 'hQ12597917_in' }, drw: { m: 'split', in: 'drw_in' }, dgw: { m: 'split', in: 'dgw_in' },
    mrs: { m: 'split', in: 'mrs_in' }, hQ66201394: { m: 'split', in: 'hQ66201394_in' }, hQ277525: { m: 'split', in: 'hQ277525_in' }, hQ15726137: { m: 'split', in: 'hQ15726137_in' },
    hQ135335250: { m: 'until', y: 1971, site: 'ar_bangudae' }, tcw: { m: 'until', y: 1974 }, hQ16963755: { m: 'split', in: 'hQ16963755_in' },
    hQ16920958: { m: 'hide' }, hQ27985: { m: 'hide' }, hQ464904: { m: 'hide' },
    ggb: { m: 'keep', site: 'ar_ganghwa_dol' }, hQ495286: { m: 'keep', site: 'ar_gochang_dol' }, hQ495276: { m: 'nodig' }
  };
  /* 원정 발굴(연결 유적이 없는 세계 명소): 다 파면 명소 카드(숨김·해 이후 보통) 또는 속 카드 */
  const WDIG = { tcw: { g: 'A' }, hQ16920958: { g: 'A' }, hQ27985: { g: 'A' }, hQ464904: { g: 'A' }, hQ16963755: { g: 'A', grant: 'hQ16963755_in' } };

  /* ================= 보물 24점 (설계서 6절 — 미확인 줄 뺌) =================
     [id, ko, en, 유적, 등급, 점수, 분야(없으면 ''), 효과 ko, 효과 en, 실제 ko, 실제 해, 근거, 효과 연결 여부(1=이 파일에서 적용, 0=연결 일감)] */
  const TR_ROWS = [
    ['tr_cheonmado', '천마도 장니 · 자작나무 껍질 말다래', 'Cheonmado saddle flap · birch bark', 'ar_cheonma', 'S', 95, 'craft', '기마 부대 사기 +3 · 전시 고을', 'Cavalry morale +3 · exhibit town', '1973 · 국보', 1973, '근13', 0],
    ['tr_cheonma_crown', '천마총 금관', 'Gold crown of Cheonmachong', 'ar_cheonma', 'S', 92, 'craft', '권위 계산 ×1.2 · 전시 중', 'Authority ×1.2 while exhibited', '1973', 1973, '근13', 1],
    ['tr_hwangnam_crown', '황남대총 금관', 'Gold crown of Hwangnamdaechong', 'ar_hwangnam', 'S', 90, 'craft', '외교 상대 관계 +5 · 1회', 'Diplomatic relations +5 · once', '1973~ · 지정 번호 미확인', 1973, '근14', 0],
    ['tr_muryeong_crown', '무령왕 금제관식', 'Gold diadem ornaments of King Muryeong', 'ar_muryeong', 'S', 93, 'craft', '세공 생산 +5% · 전시 고을', 'Craft output +5% · exhibit town', '1971 · 국보 · 옛 154', 1971, '근12', 0],
    ['tr_muryeong_stone', '무령왕릉 지석 · 매지권', 'Epitaph stones of King Muryeong', 'ar_muryeong', 'A', 75, '', '고증학 문제 1개 정답 힌트 · 지력 +2', 'One answer hint for the stele quiz · intellect +2', '1971', 1971, '근12', 1],
    ['tr_incense', '백제 금동대향로', 'Gilt-bronze incense burner of Baekje', 'ar_neungsan', 'S', 98, 'craft', '그 고을 예인 수입 +15%', 'Performer income +15% in that town', '1993 · 국보 · 옛 287', 1993, '근15', 0],
    ['tr_changwang', '창왕명 석조사리감 · 567', 'Stone reliquary inscribed for King Chang · 567', 'ar_neungsan', 'A', 70, '', '절 명소 카드 점수 +5', 'Temple landmark scores +5', '1995 무렵 · 같은 절터 · 연도 미확인', null, '근15', 0],
    ['tr_mireuk_record', '금제 사리봉영기 · 639', 'Gold reliquary record · 639', 'ar_mireuk', 'S', 90, '', '연대 확정 · 이 유적 학문 ×1.5', 'Dates confirmed · learning ×1.5 for this site', '2009 · 국보', 2009, '근16', 1],
    ['tr_sinan_celadon', '신안선 청자', 'Celadon from the Sinan ship', 'ar_sinan', 'A', 70, 'chem', '도자기 생산 품질 +3 · 전시 고을', 'Ceramics quality +3 · exhibit town', '1976~84', 1976, '근10', 0],
    ['tr_sinan_coin', '신안선 동전 무더기', 'Coin hoard of the Sinan ship', 'ar_sinan', 'B', 40, 'biz', '관아 신고 포상 ×3 · 상업 연구', 'Report reward ×3 · commerce research', '약 28톤 · 자료 차이', 1976, '근10', 1],
    ['tr_mado_mokgan', '마도 1호선 목간 · 1208', 'Wooden tablets of the Mado ship · 1208', 'ar_mado', 'A', 72, 'biz', '옛 조운로: 서해 바닷길 이동 −10%', 'Old tax-grain route: West Sea travel −10%', '2009', 2009, '근11', 0],
    ['tr_handaxe', '전곡리 아슐리안형 주먹도끼', 'Acheulean-type hand axe of Jeongok-ri', 'ar_jeongok', 'A', 80, '', '학계 명성: 세계 도시 첫 대면 관계 +3', 'Scholarly fame: first-contact relations +3', '1978', 1978, '근17', 0],
    ['tr_bipa_sword', '송국리 비파형동검 · 33.4cm', 'Mandolin-shaped bronze dagger of Songguk-ri', 'ar_songguk', 'A', 75, 'mil', '군사 연구점 ×1.3', 'Military research ×1.3', '1974', 1974, '근27', 1],
    ['tr_shell_mask', '동삼동 조개가면', 'Shell mask of Dongsam-dong', 'ar_dongsam', 'A', 65, 'sea', '어촌 고을 민심 +3', 'Coastal towns’ morale +3', '1969~71', 1969, '근26', 1],
    ['tr_jurugu', '월지 주령구 · 14면체 주사위', 'Juryeonggu 14-sided die of Wolji', 'ar_wolji', 'A', 60, '', '주막 놀이판 수입 +10% · 원품은 불타 없어짐 · 복제품', 'Tavern games +10% · original burned · replica', '1975 · 원품 소실', 1975, '근18', 0],
    ['tr_chimi', '황룡사 대형 치미 · 1.82m', 'Great ridge-end tile of Hwangnyongsa · 1.82 m', 'ar_hwangnyong', 'A', 78, 'eng', '공학자 지붕·기와 도설 품질 +3', 'Engineer roof/tile designs +3', '1978', 1978, '근25', 0],
    ['tr_choduu', '풍납토성 청동초두', 'Bronze cauldron of Pungnap Fortress', 'ar_pungnap', 'B', 50, '', '— · 근거 약함: 세부 미확인', '— · weak source: details unverified', '1925 홍수', 1925, '근23', 1],
    ['tr_metal_type', '만월대 고려 금속활자', 'Goryeo metal type from Manwoldae', 'ar_manwoldae', 'S', 88, 'craft', '「활판인쇄」 연구 −20% 일수', '“Printing” research −20% time', '2015', 2015, '근28', 1],
    ['tr_bukhan_rub', '북한산비 탁본 · 68자', 'Rubbing of the Bukhansan stele · 68 chars', 'ar_bukhan', 'B', 50, '', '고증학 루트 탁본 1장 · 지력 +1', 'Counts as a route rubbing · intellect +1', '1817 판독', 1817, '근1', 1],
    ['tr_comb_pot', '암사동 빗살무늬토기', 'Comb-pattern pottery of Amsa-dong', 'ar_amsa', 'B', 45, 'agri', '농학 연구점', 'Agriculture research', '1925 노출', 1925, '근22', 1],
    ['tr_bangudae_rub', '반구대 고래 그림 실측도', 'Survey drawing of the Bangudae whales', 'ar_bangudae', 'A', 75, 'sea', '고래·바다 생물 발견 +10%', 'Whale & sea-life discovery +10%', '1971', 1971, '근24', 0],
    ['tr_pagyeong', '대성동 파형동기', 'Bronze shield ornament of Daeseong-dong', 'ar_daeseong', 'A', 65, 'craft', '왜 · 일본 외교 관계 +3', 'Relations with Japan +3', '88·70호분 · 연도 미확인', null, '근20', 0],
    ['tr_gangseo_mural', '강서대묘 사신도 모사', 'Copy of the Four Guardians mural, Gangseo', 'ar_gangseo', 'A', 80, '', '화가에게 의뢰하면 그림 품질 +5 · 벽화는 옮길 수 없어 모사도', 'Painter commissions +5 · murals cannot be moved, so copies', '세계유산 2004', null, '근29', 0],
    ['tr_anak_mural', '안악 3호분 행렬도 모사', 'Copy of the procession mural, Anak No. 3', 'ar_anak', 'A', 80, '', '화가에게 의뢰하면 그림 품질 +5 · 모사도', 'Painter commissions +5 · copy', '연도 미확인', null, '근29', 0],
    ['tr_jisan', '지산동 44호분 순장 기록', 'Record of retainer burials, Jisan-dong No. 44', 'ar_jisan', 'A', 60, 'med', '유물 대신 기록 · 의학 연구점', 'a record, not an object · medicine research', '1977', 1977, '근21', 1]
  ];
  const TRS = TR_ROWS.map(r => ({ id: r[0], ko: r[1], en: r[2], site: r[3], g: r[4], sc: r[5], f: r[6], fko: r[7], fen: r[8], rko: r[9], ry: r[10], src: r[11], live: !!r[12] }));
  const TRB = {}; TRS.forEach(t => { TRB[t.id] = t; });
  // 일반 유물(특정 출토품이 아닌 일반 명사 — 지어낸 「실제 유물」 없음)
  const GEN = { c: [['기와 조각', 'roof-tile shard'], ['토기 조각', 'pottery shard'], ['숯 조각', 'charcoal'], ['짐승 뼈 조각', 'animal bone'], ['뗀석기 조각', 'stone flake']],
    b: [['쇠화살촉', 'iron arrowhead'], ['구슬', 'bead'], ['동전 한 닢', 'single coin'], ['토기 잔', 'pottery cup'], ['청동 고리', 'bronze ring']],
    a: [['토기 항아리', 'pottery jar'], ['쇠칼', 'iron sword'], ['금 귀걸이 한 짝', 'gold earring'], ['청동 거울 조각', 'bronze mirror fragment']] };

  /* ================= 기본 ================= */
  const hasG = () => typeof G !== 'undefined' && G && G.p;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fm = n => (typeof fmt === 'function' ? fmt(Math.round(n)) : String(Math.round(n)));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const km = (la1, lo1, la2, lo2) => Math.hypot((la1 - la2) * 111, (lo1 - lo2) * 111 * Math.cos(la1 * Math.PI / 180));
  const dd = (la1, lo1, la2, lo2) => Math.hypot(la1 - la2, (lo1 - lo2) * Math.cos(la1 * Math.PI / 180));
  const GR = () => window.GRAD1211 || null;
  const gmul = (k) => { try { return GR() ? GR().mul(k, 'arch') : 1; } catch (e) { return 1; } };
  const gadd = (k) => { try { return GR() ? GR().add(k, 'arch') : 0; } catch (e) { return 0; } };
  const gsay = (k, f) => { try { if (GR()) GR().say(k, f); } catch (e) { } };
  const gwork = d => { try { if (GR()) return GR().work('arch', d); } catch (e) { } };
  const gcount = () => { try { return GR() ? GR().S().list.length : 0; } catch (e) { return 0; } };
  const tst = (m, ms) => { try { toast(m, ms || 4000); } catch (e) { } };
  const news = m => { try { G.news.push('!' + m); } catch (e) { } };

  /* ---------- 저장 G.p.arch1211 ---------- */
  function S() {
    const p = G.p; let s = p.arch1211;
    if (!s || typeof s !== 'object') s = p.arch1211 = {};
    if (s.v !== 1) s.v = 1;
    for (const k of ['clue', 'site', 'done', 'tr', 'permit', 'ach', 'eng', 'lmDug', 'wclue']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
    for (const k of ['rub', 'gen', 'log']) if (!Array.isArray(s[k])) s[k] = [];
    if (s.tool == null) s.tool = 'trowel';
    if (s.crime == null) s.crime = 0; if (s.caught == null) s.caught = 0;
    return s;
  }
  const isArch = () => { try { return G.p.prof === 'arch'; } catch (e) { return false; } };
  const canDig = () => isArch();   // 오너 1211: 「초보 발굴 자격」(판 안 맛보기) 넣지 않음 — 고고학자만 판다
  const dug = id => { try { if (!hasG()) return false; const s = G.p.arch1211; if (s && (s.done[id] || s.lmDug[id])) return true; return !!(G.p.m23lm && G.p.m23lm[id]); } catch (e) { return false; } };
  const siteName = (st, known) => known === false ? tr('unknown') : nm2(st);
  const SS = id => { const s = S(); if (!s.site[id]) s.site[id] = { sv: 0, L: 0, cells: Array(27).fill(0), q: {}, dirt: 0, brush: 0, days: 0 }; return s.site[id]; };
  const pctOf = id => { const st = SITE[id]; if (st && st.k === 'rub') return S().done[id] ? 100 : 0; const x = S().site[id]; if (!x) return 0; return Math.round(x.cells.filter(Boolean).length / 27 * 100); };

  /* ================= 숨은 명소 판정 (모든 판이 이 함수 하나만 물음) ================= */
  const ARCH_IDS = new Set(SITES.map(s => s.id)), IN_IDS = new Set(INNER.map(r => r[0]));
  window.LM_VIS1211 = function (x, prof) {
    try {
      if (!x) return true; const id = x[0]; void prof;
      if (ARCH_IDS.has(id) || IN_IDS.has(id)) return dug(id);      // 유적·속 카드는 지도 ?·마을 칸·길가·소문·탐험에 안 뜸 — 발굴로만
      const h = HIDE[id]; if (!h) return true;
      if (h.m === 'hide') return dug(id);
      if (h.m === 'until') return (typeof G !== 'undefined' && G && G.y >= h.y) || dug(id);
      return true;                                                   // split(겉 카드는 누구나) · keep · nodig
    } catch (e) { return true; }
  };
  window.LM_HIDE1211 = HIDE;

  /* ================= 명소 목록에 유적·속 카드 붙이기 (숨김) ================= */
  function addLm() {
    const L = window.M23_LM; if (!Array.isArray(L)) return false; if (L._arch1211 === L.length) return INNER.every(r => L.some(x => x[0] === r[0]));
    const have = new Set(L.map(x => x[0]));
    for (const st of SITES) if (!have.has(st.id)) L.push([st.id, st.ko + '|' + st.en, st.lat, st.lon, 0]);
    for (const r of INNER) { const outer = L.find(x => x[0] === r[1]); if (outer && !have.has(r[0])) L.push([r[0], r[2] + '|' + r[3], +outer[2], +outer[3], 0]); }
    L._arch1211 = L.length;
    try { if (!addLm._d && window.M23 && M23.addD) { M23.addD({ ex_how_dig: '직접 발굴|Excavated in person' }); addLm._d = 1; } } catch (e) { }
    return INNER.every(r => L.some(x => x[0] === r[0]));
  }
  addLm(); { let n = 0; const iv = setInterval(() => { if (addLm() || ++n > 240) clearInterval(iv); }, 500); }   // 늦게 붙는 세계 명소(겉 카드)도 기다림
  if (window.M23 && Array.isArray(M23.after)) M23.after.push(() => { try { addLm(); } catch (e) { } });

  /* ================= 직업 줄 · 해금 ================= */
  function addProf() {
    if (typeof PROFS === 'undefined') return false;
    let p = PROFS.find(x => x.id === 'arch');
    if (!p) { const sci = PROFS.find(x => x.id === 'natural') || PROFS.find(x => x.id === 'chem'); p = { id: 'arch', n: '고고학자', g: sci ? sci.g : '과학자', fixed: { int: 85, hp: 75 }, fields: ['craft'], d: T.job_d[0] }; const i = PROFS.findIndex(x => x.id === 'natural'); if (i >= 0) PROFS.splice(i + 1, 0, p); else PROFS.push(p); }
    if (!KO()) { p.n = T.job_n[1]; p.d = T.job_d[1]; }
    return true;
  }
  addProf();
  const meta = () => { try { return typeof metaGet === 'function' ? metaGet() : {}; } catch (e) { return {}; } };
  if (window.M23 && M23.wrap) {
    M23.wrap('profUnlocked', f => function (id) { if (id === 'arch') { try { if (meta().archOpen) return true; } catch (e) { } } return f.apply(this, arguments); });   // R1: 루트를 마치면 다음 판부터
    M23.wrap('startGame', f => function () { const r = f.apply(this, arguments); try { if (hasG() && G.p.prof === 'arch' && meta().archFame) G.p.fame = (G.p.fame || 0) + 10; } catch (e) { } return r; });
  }

  /* ================= 고증학 루트 ================= */
  function exScoreSum() { try { const st = window.EX1124 && EX1124.state ? EX1124.state() : (G.p.ex1124 || { d: {} }); return Object.values(st.d || {}).reduce((a, d) => a + (+d.sc || 0), 0); } catch (e) { return 0; } }
  const museumTowns = () => hasG() ? Object.values(G.cities).filter(c => c.bld && c.bld.includes('museum')) : [];
  function route() {
    const s = S(), p = G.p;
    const c1 = !!(p.techs && p.techs.includes('edu_3_0'));
    const c2 = s.rub.length >= ARCH_TUNE.RUB_NEED;
    const c3 = !!s.bibong;
    const sc = exScoreSum(); const c4 = museumTowns().length > 0 || sc >= ARCH_TUNE.ROUTE_SCORE;
    const n = [c1, c2, c3, c4].filter(Boolean).length;
    return { c1, c2, c3, c4, n, sc, done: n >= 3 };
  }
  function routeCheck() {
    if (!hasG()) return; const s = S(); if (s.routeDone) return; const r = route(); if (!r.done) return;
    s.routeDone = { y: G.y, m: G.m }; try { const m = meta(); if (typeof metaSet === 'function') { m.archOpen = 1; metaSet(m); } } catch (e) { }
    news(tr('routeDone')); tst(tr('routeDone'), 5000);
  }

  /* ================= 업적 ================= */
  const ACH = [['ar_first', 'a_first', 'ad_first'], ['ar_sea', 'a_sea', 'ad_sea'], ['ar_s3', 'a_s3', 'ad_s3'], ['ar_exhibit10', 'a_exhibit10', 'ad_exhibit10'], ['ar_rub', 'a_rub', 'ad_rub'], ['ar_clean', 'a_clean', 'ad_clean'], ['ar_all_kr', 'a_all_kr', 'ad_all_kr']];
  try { if (window.Achv1207 && Achv1207.register) Achv1207.register(ACH.map(a => ({ api: 'ACH_ARCH_' + a[0].slice(3).toUpperCase(), cat: 'job', name: T[a[1]][0] + '|' + T[a[1]][1], desc: T[a[2]][0] + '|' + T[a[2]][1] }))); } catch (e) { }
  function grantAch(id) {
    const s = S(); if (s.ach[id]) return false; s.ach[id] = { y: G.y, m: G.m }; const a = ACH.find(x => x[0] === id);
    const p = G.p;
    if (id === 'ar_first') p.fame = (p.fame || 0) + 5;
    if (id === 'ar_sea') p.fame = (p.fame || 0) + 10;
    if (id === 'ar_rub') { p.st.int = Math.min(100, (p.st.int || 0) + 2); }
    if (id === 'ar_all_kr') { try { const m = meta(); m.archFame = 1; if (typeof metaSet === 'function') metaSet(m); } catch (e) { } }
    news(tr('ach', tr(a[1])) + ' — ' + tr(a[2])); tst(tr('ach', tr(a[1])), 4000);
    try { const cheat = typeof cheatOn === 'function' && cheatOn(); if (!cheat && window.Achv1207 && Achv1207.unlock) Achv1207.unlock('ACH_ARCH_' + id.slice(3).toUpperCase()); } catch (e) { }
    return true;
  }
  function achCheck() {
    if (!hasG()) return; const s = S();
    const doneSites = Object.keys(s.done).filter(id => SITE[id]);
    if (doneSites.some(id => SITE[id].k !== 'rub')) grantAch('ar_first');
    if (doneSites.some(id => SITE[id].k === 'sea')) grantAch('ar_sea');
    if (TRS.filter(t => t.g === 'S' && s.tr[t.id] && s.tr[t.id].st !== 'conf').length >= 3) grantAch('ar_s3');
    if (Object.values(s.tr).filter(x => x.st === 'mus').length + s.gen.filter(x => x.st === 'mus').length >= 10) grantAch('ar_exhibit10');
    if (s.rub.length >= 10) grantAch('ar_rub');
    if (!s.crime && doneSites.length >= 10) grantAch('ar_clean');
    if (SITES.every(st => s.done[st.id] || st.k === 'rub' && st.id === 'ar_jian')) grantAch('ar_all_kr');
  }

  /* ================= 연구점 (유물 분야의 지금 목표, 없으면 그 분야 쉬운 기술) ================= */
  function addRes(pts, field) {
    const p = G.p; if (!(pts > 0) || typeof TECH === 'undefined' || !p.research) return 0;
    const ok = x => x && !p.techs.includes(x.id) && (typeof techAvailable !== 'function' || techAvailable(p, x));
    const fit = x => x && (!field || (x.f || []).includes(field));
    let t = G.rt && TECH[G.rt];
    if (!(ok(t) && fit(t)) && field) { const pool = Object.values(TECH).filter(x => fit(x) && ok(x)).sort((a, b) => (a.t - b.t)); if (pool[0]) t = pool[0]; }
    if (!ok(t)) return 0;
    p.research[t.id] = (p.research[t.id] || 0) + pts;
    try { if (typeof techCost === 'function' && p.research[t.id] >= techCost(t) && typeof finishTech === 'function') finishTech(t, true); } catch (e) { }
    return pts;
  }

  /* ================= 카드 (임시 글 카드 — 그림은 일감) ================= */
  function grantCard(id) {
    try {
      if (!G.p.m23lm) G.p.m23lm = {}; if (G.p.m23lm[id]) return false; G.p.m23lm[id] = { y: G.y, m: G.m };
      const x = (window.M23_LM || []).find(v => v[0] === id); const nm = x ? String(x[1]).split('|')[KO() ? 0 : 1] || String(x[1]).split('|')[0] : id;
      const L = window.M23 && M23.L; news(L ? L('lmGot', nm) : nm);
      return true;
    } catch (e) { return false; }
  }
  function cardHtml(t, q, extra) {
    const yr = t.ry; const early = yr && hasG() && G.y < yr ? `<div style="font-size:11px;color:#8a2a1a;font-weight:700">${esc(tr('early', yr - G.y))}</div>` : '';
    const realTxt = t.rko ? tr('real', KO() ? t.rko : (t.ry || tr('unv'))) : tr('realNone');
    return `<div class="arch-card" style="border:2px solid #8a6a3a;border-radius:10px;padding:10px;background:linear-gradient(#f6ecd4,#e8d6ae);color:#2a1b0c;font-family:'Gowun Batang',serif;text-align:center;min-width:200px">
      <div style="width:64px;height:64px;margin:0 auto 6px;border-radius:50%;background:${t.g === 'S' ? '#c9a24a' : t.g === 'A' ? '#8aa0b8' : t.g === 'B' ? '#a88a6a' : '#999'};display:flex;align-items:center;justify-content:center;font:800 26px serif;color:#fff">${esc(t.g)}</div>
      <b style="font-size:15px">${esc(nm2(t))}</b><div style="font-size:12px">${esc(SITE[t.site] ? nm2(SITE[t.site]) : '')}</div>
      <div style="font-size:11px;opacity:.8">${esc(realTxt)}</div>${early}
      <div style="font-size:12px;margin-top:4px">${esc(tr('score', t.sc))}${q != null ? ' · ' + esc(tr('q', Math.round(q))) : ''}</div>
      <div style="font-size:12px">${esc(tr('fx', KO() ? t.fko : t.fen))}${t.live ? '' : ' <small>· ' + esc(tr('gameSet')) + '</small>'}</div>
      <div style="font-size:10px;opacity:.7">ⓘ ${esc(tr('src', t.src))}</div>${extra || ''}</div>`;
  }
  function showCard(html, ms) {
    try {
      const o = document.createElement('div'); o.className = 'arch1211-pop'; o.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:9998;pointer-events:none;box-shadow:0 8px 30px #000a;border-radius:12px';
      o.innerHTML = html; document.body.appendChild(o); setTimeout(() => { try { o.remove(); } catch (e) { } }, ms || 2600);
    } catch (e) { }
  }

  /* ================= 단서 ================= */
  function cityOf() { try { return G.cities[G.p.city]; } catch (e) { return null; } }
  function eligible(st) { void st; return isArch(); }
  function clue(id, how) { const s = S(); if (s.clue[id] || s.done[id]) return false; s.clue[id] = { y: G.y, m: G.m, how }; return true; }
  function nearUnclued(c, R) {
    const s = S(); return SITES.filter(st => !s.clue[st.id] && !s.done[st.id] && eligible(st) && dd(st.lat, st.lon, c.lat, c.lon) <= R).sort((a, b) => dd(a.lat, a.lon, c.lat, c.lon) - dd(b.lat, b.lon, c.lat, c.lon));
  }
  function clueR() { return ARCH_TUNE.CLUE_R + (G.p.prof === 'cartog' ? 1 : 0); }
  async function readRecords(c) {
    const s = S(); if (!(await spend(1))) return;
    const L2 = nearUnclued(c, clueR());
    if (L2.length) { clue(L2[0].id, 'read'); tst(tr('clueReadOk')); news(tr('clueReadOk')); }
    else if (isArch() && Math.random() < ARCH_TUNE.WORLD_CLUE_P) { const w = Object.keys(WDIG).filter(id => !s.wclue[id] && !dug(WDIG[id].grant || id)); if (w.length) { const id = w[Math.floor(Math.random() * w.length)]; s.wclue[id] = { y: G.y }; const x = (window.M23_LM || []).find(v => v[0] === id); tst(tr('clueWorld', x ? lmNm(x) : id)); } else tst(tr('clueReadNo')); }
    else tst(tr('clueReadNo'));
    gwork(1);
  }
  function lmNm(x) { const t18 = window.I18N1123 && I18N1123.lm && I18N1123.lm[x[0]]; if (t18 && t18[0]) return t18[0]; const v = String(x[1]).split('|'); return (KO() ? v[0] : v[1]) || v[0]; }
  async function spend(days) {
    const p = G.p; if ((p.sta || 0) < 1) { tst(tr('tired')); return false; }
    UI.busy = true; try { p.sta = Math.max(0, p.sta - days); await passDays(days); } finally { UI.busy = false; }
    try { refresh(); } catch (e) { } return true;
  }

  /* ================= 가기 · 현장 ================= */
  function daysTo(st) { const c = cityOf(); if (!c) return 1; return Math.max(1, Math.min(ARCH_TUNE.MAX_DAYS, Math.ceil(km(c.lat, c.lon, st.lat, st.lon) / ARCH_TUNE.KM_PER_DAY))); }
  async function settleAway() { const s = S(); if (!s.away) return; const b = s.away.back || 0; s.away = null; if (b > 0) { UI.busy = true; try { await passDays(b); } finally { UI.busy = false; } } }
  async function visitSite(id, asked) {
    const st = SITE[id]; if (!st || UI.busy) return false; const s = S();
    if (s.away && s.away.id === id) { siteWin(id); return true; }
    await settleAway();
    const days = daysTo(st), sta = days * ARCH_TUNE.STA_PER_DAY;
    if ((G.p.sta || 0) < sta + 5) { try { await say(tr('tired')); } catch (e) { } return false; }
    if (!asked) { const k = await ask(tr('goQ', siteName(st, SS(id).sv ? true : false), days, sta), [tr('cancel'), tr('go')]); if (k !== 1) return false; }
    try { closeWin(); } catch (e) { }
    UI.busy = true; try { G.p.sta = Math.max(0, G.p.sta - sta); await passDays(days); } finally { UI.busy = false; }
    s.away = { id, back: days };
    try { let nc = null, nd = 1e9; for (const c of Object.values(G.cities)) { const d = dd(st.lat, st.lon, c.lat, c.lon); if (d < nd) { nd = d; nc = c; } } if (nc && typeof fogMark === 'function') fogMark(nc.id); } catch (e) { }
    siteWin(id); return true;
  }
  async function goBack() { try { closeWin(); } catch (e) { } await settleAway(); try { refresh(); } catch (e) { } }
  const hasDiveTech = () => { try { return ['sea_4_0', 'sea_4_1', 'sea_4_2'].some(t => G.p.techs.includes(t)) || G.p.techs.some(t => TECH[t] && /잠수/.test(TECH[t].n || '')); } catch (e) { return false; } };
  const needPermit = st => st.g === 'S';
  const permitCost = () => Math.round(ARCH_TUNE.PERMIT_COST * (S().ach.ar_clean ? 0.5 : 1));
  function siteWin(id) {
    const st = SITE[id], s = S(), x = SS(id), here = s.away && s.away.id === id;
    const known = !!x.sv || st.k === 'rub';
    const pc = pctOf(id), dn = !!s.done[id];
    const real = st.ry ? tr('real', KO() ? st.lko : st.len || st.ry) : (st.lko ? (KO() ? st.lko : st.len) : tr('realNone'));
    const acts = [];
    if (!eligible(st)) acts.push(`<p class="note">${esc(tr('noDig'))}</p>`);
    else if (dn) acts.push(`<p>${esc(tr('pct', 100))}</p>`);
    else if (st.k === 'rub') acts.push(`<button class="act" data-a="rub"${here ? '' : ' disabled'}><span>${esc(tr('rub'))}</span></button>`);
    else if (!x.sv) acts.push(`<button class="act" data-a="sman"><span>${esc(tr('surveyMan', Math.round((ARCH_TUNE.SURVEY_MAN + gadd('find') / 100) * 100)))}</span></button><button class="act" data-a="sauto"><span>${esc(tr('surveyAuto', ARCH_TUNE.SURVEY_AUTO_MAX, Math.round((ARCH_TUNE.SURVEY_AUTO + gadd('find') / 100) * 100)))}</span></button>`);
    else {
      if (st.k === 'pond' && !x.drained) acts.push(`<p class="note">${esc(tr('pondNeed'))}</p><button class="act" data-a="drain"><span>${esc(tr('pond', fm(ARCH_TUNE.DRAIN_COST), G.p.techs.includes('eng_4_0') ? ARCH_TUNE.DRAIN_DAYS_PUMP : ARCH_TUNE.DRAIN_DAYS))}</span></button>`);
      else if (st.k === 'sea') {
        acts.push(`<button class="act" data-a="net"><span>${esc(tr('net', fm(netFee())))}</span></button>`);
        acts.push(`<button class="act" data-a="dive"${hasDiveTech() || s.eng.bell === 'ok' ? '' : ' disabled'}><span>${esc(tr('dive'))}</span>${hasDiveTech() || s.eng.bell === 'ok' ? '' : `<small>${esc(tr('diveNeed'))}</small>`}</button>`);
      } else if (needPermit(st) && !s.permit[id]) {
        acts.push(`<p class="note">${esc(tr('permitNeed', ARCH_TUNE.PERMIT_FAME, fm(permitCost())))}</p><button class="act danger" data-a="illegal"><span>${esc(tr('illegal'))}</span></button>`);
      } else acts.push(`<button class="act" data-a="board"><span>${esc(tr('openBoard'))}</span></button>`);
      if (!x.shelter && st.k !== 'sea') acts.push(`<button class="act" data-a="shelter"><span>${esc(tr('engShelter', fm(ARCH_TUNE.SHELTER_COST), ARCH_TUNE.SHELTER_DAYS))}</span></button>`);
    }
    const head = `<div style="display:flex;gap:10px;align-items:center"><div style="width:58px;height:46px;border-radius:50% 50% 8px 8px;background:radial-gradient(circle at 50% 30%,#a8845a,#6a4a2a);flex:none"></div><div><b>${esc(known ? nm2(st) : tr('unknown'))}</b><br><small>${known ? esc(tr('grade', st.g)) + ' · ' : ''}${esc(tr('pct', pc))}${known ? ' · ' + esc(real) : ''}${known && st.ry && G.y < st.ry ? ' · <b style="color:#8a2a1a">' + esc(tr('early', st.ry - G.y)) + '</b>' : ''}</small></div></div>`;
    openWin(tr('atSite'), `${head}<div class="acts" style="margin-top:8px">${acts.join('')}</div>
      <div style="display:flex;justify-content:flex-start;margin-top:10px"><button class="mini-btn" data-a="back">${esc(tr('back', s.away ? s.away.back : 0))}</button></div>`, w => {
      w.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => siteAct(id, b.dataset.a)));
    });
  }
  async function siteAct(id, a) {
    if (UI.busy) return; const st = SITE[id], s = S(), x = SS(id);
    if (a === 'back') return goBack();
    if (a === 'sman' || a === 'sauto') return survey(id, a === 'sauto');
    if (a === 'rub') return rubSite(id);
    if (a === 'board') return boardWin(id);
    if (a === 'net') { x.method = 'net'; return boardWin(id); }
    if (a === 'dive') { x.method = 'dive'; return boardWin(id); }
    if (a === 'illegal') { const k = await ask(tr('illegalQ'), [tr('cancel'), tr('yes')]); if (k !== 1) return siteWin(id); x.illegal = 1; return boardWin(id); }
    if (a === 'drain') {
      if (G.p.money < ARCH_TUNE.DRAIN_COST) { tst(tr('noMoney')); return; }
      G.p.money -= ARCH_TUNE.DRAIN_COST; await spend(G.p.techs.includes('eng_4_0') ? ARCH_TUNE.DRAIN_DAYS_PUMP : ARCH_TUNE.DRAIN_DAYS); x.drained = 1; tst(tr('drained')); return siteWin(id);
    }
    if (a === 'shelter') { if (G.p.money < ARCH_TUNE.SHELTER_COST) { tst(tr('noMoney')); return; } G.p.money -= ARCH_TUNE.SHELTER_COST; x.shelterAt = (G.p.days || 0) + ARCH_TUNE.SHELTER_DAYS; x.shelter = 'wait'; tst(tr('engOrdered', dateAfter(ARCH_TUNE.SHELTER_DAYS))); return siteWin(id); }
  }
  function dateAfter(d) { let y = G.y, m = G.m, dd2 = (G.d || 1) + d; while (dd2 > 30) { dd2 -= 30; m++; if (m > 12) { m = 1; y++; } } return KO() ? `${y}년 ${m}월 ${dd2}일` : `${m}/${dd2}/${y}`; }
  const netFee = () => Math.round(ARCH_TUNE.NET_FEE * (S().ach.ar_sea ? 0.7 : 1));

  /* ---------- 지표 조사 (안드로이드 = 레이더 창과 같은 꼴) ---------- */
  async function survey(id, auto) {
    const st = SITE[id], x = SS(id); if (x.sv) return siteWin(id);
    const pF = gadd('find') / 100, p = (auto ? ARCH_TUNE.SURVEY_AUTO : ARCH_TUNE.SURVEY_MAN) + pF; const maxD = auto ? ARCH_TUNE.SURVEY_AUTO_MAX : 1;
    let d = 0, ok = false;
    for (; d < maxD && !ok; d++) { if (!(await spend(1))) break; gwork(1); if (Math.random() < p) ok = true; }
    if (ok) { x.sv = 1; if (pF > 0 && Math.random() < pF / p) gsay('grad_l04'); tst(tr('surveyOk', nm2(st)), 4500); news(tr('surveyOk', nm2(st))); }
    else tst(auto ? tr('surveyNoN', d) : tr('surveyNo'));
    siteWin(id);
  }
  /* ---------- 탁본 ---------- */
  async function rubSite(id) {
    const s = S(), st = SITE[id]; if (s.done[id]) { tst(tr('rubAlready')); return; }
    if (!(await useHanji())) return;
    if (!(await spend(1))) return;
    s.done[id] = { y: G.y, m: G.m }; s.lmDug[id] = 1; s.rub.push(id); grantCard(id);
    if (id === 'ar_bukhan') giveTr('tr_bukhan_rub', 90);
    try { if (window.EX1124 && EX1124.discover) { setScore(id); EX1124.discover(id, 'dig'); } } catch (e) { }
    tst(tr('rubOk', nm2(st), s.rub.length)); achCheck(); routeCheck(); siteWin(id);
  }
  async function useHanji() { const g = G.p.goods || (G.p.goods = {}); if ((g['한지'] || 0) > 0) { g['한지']--; return true; } if (G.p.money >= 3) { G.p.money -= 3; return true; } tst(tr('noMoney')); return false; }
  async function rubLm(lmId) {
    const s = S(); if (s.rub.includes(lmId)) { tst(tr('rubAlready')); return; }
    if (!(await useHanji())) return; if (!(await spend(1))) return;
    s.rub.push(lmId); const x = (window.M23_LM || []).find(v => v[0] === lmId);
    tst(tr('rubOk', x ? lmNm(x) : lmId, s.rub.length)); achCheck(); routeCheck(); journalWin();
  }
  const STELE_RE = /비$|비석|비문|순수비|릉비|척화비|비각|stele|stela|inscription/i;
  function rubCands() {
    const own = (G.p.m23lm) || {}, c = cityOf();
    return (window.M23_LM || []).filter(x => own[x[0]] && !ARCH_IDS.has(x[0]) && !IN_IDS.has(x[0]) && STELE_RE.test(String(x[1]))).map(x => ({ x, here: !!c && dd(+x[2], +x[3], c.lat, c.lon) <= 1.0 }));
  }

  /* ================= 발굴판 ================= */
  function cellPlan(id) {   // 이름 있는 보물이 숨은 칸(고정): S = 바닥층, 그 밖 = 문화층
    const plan = {}; let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const list = TRS.filter(t => t.site === id); let usedL1 = new Set(), usedL2 = new Set();
    for (const t of list) { const L = t.g === 'S' ? 2 : 1, used = L === 2 ? usedL2 : usedL1; let c = h % 9; while (used.has(c)) c = (c + 4) % 9; used.add(c); h = (h * 7 + 13) >>> 0; plan[L * 9 + c] = t.id; }
    return plan;
  }
  function cpd(id) {
    const st = SITE[id], s = S(), x = SS(id); let base;
    if (st.k === 'sea') base = x.method === 'dive' ? (s.eng.bell === 'ok' ? 2 : 1) : 1;
    else base = ARCH_TUNE.TOOLS[s.tool] ? ARCH_TUNE.TOOLS[s.tool].cpd : 1;
    const tg = s.eng.tool ? ARCH_TUNE.TOOL_GRADE[s.eng.tool - 1] : null; if (tg && st.k !== 'sea') base += tg.cpd;
    return base * gmul('speed');
  }
  function consBase() {
    const s = S(); const t = ARCH_TUNE.TOOLS[s.tool] || { cons: 0 }; const tg = s.eng.tool ? ARCH_TUNE.TOOL_GRADE[s.eng.tool - 1].cons : 0;
    return ARCH_TUNE.CONS0 + ((G.p.st && G.p.st.cra) || 0) / 10 + t.cons + tg + (isArch() ? ARCH_TUNE.ARCH_CONS : 0);
  }
  function boardWin(id) {
    const st = SITE[id], s = S(), x = SS(id); if (!eligible(st)) { tst(tr('noDig')); return; }
    if (needPermit(st) && !s.permit[id] && !x.illegal) { siteWin(id); return; }
    const L = x.L, cells = x.cells.slice(L * 9, L * 9 + 9), layerDone = cells.every(Boolean);
    const lab = v => v === 0 ? '?' : v === 'd' ? tr('c_d') : v === 'c' ? tr('c_c') : v === 'b' ? tr('c_b') : v === 'a' ? tr('c_a') : v === 'x' ? tr('c_x') : String(v).startsWith('T:') ? (TRB[v.slice(2)] ? nm2(TRB[v.slice(2)]) : '★') : v;
    const col = v => v === 0 ? '#6a4a2a' : v === 'd' ? '#b49a74' : v === 'c' ? '#c8b088' : v === 'b' ? '#a8c0a0' : v === 'a' ? '#9ab0d0' : v === 'x' ? '#b06050' : '#e0c060';
    const grid = cells.map((v, i) => `<button class="arch-cell" data-c="${i}" ${v ? 'disabled' : ''} style="height:64px;border-radius:8px;border:2px solid #4a3018;background:${col(v)};color:${v ? '#2a1b0c' : '#f6ecd4'};font:700 12px 'Gowun Batang',serif;white-space:normal;padding:2px">${esc(lab(v))}</button>`).join('');
    const tools = st.k === 'sea' ? `<p class="sub">${esc(x.method === 'dive' ? tr('dive') : tr('net', fm(netFee())))}</p>` : `<div style="display:flex;gap:4px;flex-wrap:wrap;margin:4px 0"><small>${esc(tr('tool'))}:</small>${['homi', 'trowel', 'brush', 'sieve'].map((k, i) => `<button class="mini-btn" data-t="${k}" style="${s.tool === k ? 'outline:2px solid #c9a24a' : ''}">${esc(trA('tools', i))}</button>`).join('')}</div>`;
    const gr = gcount() ? `<div style="font-size:12px;margin-top:4px">${esc(GR().tr('grad_title'))} ${gcount()} · ${esc(GR().tr('grad_wage'))}</div>` : '';
    openWin(tr('board') + ' · ' + nm2(st), `<div id="arch1211-board"><p class="sub">${esc(tr('layer', L + 1, trA('layers', L)))} · ${esc(tr('pct', pctOf(id)))}${x.illegal ? ' · <b style="color:#b3261e">' + esc(tr('illegal')) + '</b>' : ''}</p>${tools}
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:320px;margin:6px auto">${grid}</div>${gr}
      <div style="display:flex;justify-content:space-between;margin-top:10px"><button class="mini-btn" data-a="site">${esc(tr('atSite'))}</button>${layerDone && L < 2 ? `<button class="act" data-a="next" style="width:auto"><span>${esc(tr('nextLayer'))}</span></button>` : ''}</div></div>`, w => {
      w.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => digCell(id, +b.dataset.c)));
      w.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { s.tool = b.dataset.t; boardWin(id); }));
      const nx = w.querySelector('[data-a="next"]'); if (nx) nx.addEventListener('click', () => { x.L = Math.min(2, x.L + 1); boardWin(id); });
      const bk = w.querySelector('[data-a="site"]'); if (bk) bk.addEventListener('click', () => siteWin(id));
    });
  }
  function roll(st, x) {
    const P = st.k === 'sea' ? ARCH_TUNE.P.sea : st.g === 'S' ? ARCH_TUNE.P.S : ARCH_TUNE.P.base;
    const safe = gmul('safe') * (x.shelter === 'ok' ? 0.5 : 1) * (st.k === 'sea' && S().eng.bell === 'ok' ? 0.5 : 1);
    const w = P.slice(); w[5] = w[5] * safe; const tot = w.reduce((a, b) => a + b, 0); let r = Math.random() * tot;
    const keys = ['d', 'c', 'b', 'a', 's', 'x']; for (let i = 0; i < 6; i++) { if (r < w[i]) return keys[i]; r -= w[i]; } return 'd';
  }
  async function digCell(id, i) {
    if (UI.busy) return; const st = SITE[id], s = S(), x = SS(id); const ci = x.L * 9 + i; if (x.cells[ci]) return;
    const net = st.k === 'sea' && x.method !== 'dive';
    if (net && G.p.money < netFee()) { tst(tr('noMoney')); return; }
    // 하루 예산: 한 칸 = 1/하루 칸 수
    x.acc = (x.acc || 0) + 1 / Math.max(0.25, cpd(id));
    let days = 0; while (x.acc >= 1) { x.acc -= 1; days++; }
    if (days > 0) {
      if ((G.p.sta || 0) < ARCH_TUNE.DIG_STA * days) { x.acc += days; tst(tr('tired')); return; }
      if (net) G.p.money -= netFee() * days;
      UI.busy = true; try { G.p.sta = Math.max(0, G.p.sta - ARCH_TUNE.DIG_STA * days); await passDays(days); } finally { UI.busy = false; }
      x.days += days; await gwork(days);
      if (x.illegal && !s.permit[id]) { for (let k = 0; k < days; k++) if (Math.random() < ARCH_TUNE.DETECT_S + ARCH_TUNE.DETECT_GRAD * gcount()) { await caughtDig(id); return; } }
      try { refresh(); } catch (e) { }
    }
    // 칸 결과
    const plan = cellPlan(id); let v = null, q = consBase();
    if (plan[ci] && !s.tr[plan[ci]]) v = 'T:' + plan[ci];
    else {
      let r = roll(st, x);
      if (net && (r === 'a' || r === 's')) r = 'b';
      if (r === 's') { const t = TRS.find(t2 => t2.site === id && t2.g === 'S' && !s.tr[t2.id]); r = t ? 'T:' + t.id : 'a'; }
      else if (r === 'a') { const t = TRS.find(t2 => t2.site === id && t2.g !== 'S' && !s.tr[t2.id] && Math.random() < 0.5); if (t) r = 'T:' + t.id; }
      v = r;
    }
    if (v === 'x') {
      G.p.sta = Math.max(0, (G.p.sta || 0) - 8); x.q[ci] = -30; tst(tr('collapse')); gsay('grad_l06', true);
      try { if (GR()) GR().injure(); } catch (e) { }
    }
    if (st.k !== 'sea' && s.tool === 'brush') { x.brush = (x.brush || 0) + 1; if (x.brush === 10) gsay('grad_l05'); }
    if (v === 'd') { x.dirt = (x.dirt || 0) + 1; if (x.dirt >= 3) { gsay('grad_l03'); x.dirt = 0; } } else x.dirt = 0;
    x.cells[ci] = v;
    q = clamp(q + (x.q[ci] || 0) + (x.cells[ci - 1] === 'x' ? -30 : 0), 1, 100);
    if (String(v).startsWith('T:')) await gotTreasure(v.slice(2), q);
    else if (v === 'c' || v === 'b' || v === 'a') { const arr = GEN[v], k = Math.floor(Math.random() * arr.length); s.gen.push({ k: v, i: k, site: id, q: Math.round(q), st: 'own', y: G.y }); if (s.gen.length > 300) s.gen.splice(0, s.gen.length - 300); if (v !== 'c') tst(tr('found', arr[k][KO() ? 0 : 1], Math.round(q)), 1800); }
    if (x.cells.every(Boolean)) await siteDone(id);
    if (document.getElementById('arch1211-board') || !document.getElementById('win').hidden) boardWin(id);
  }
  async function caughtDig(id) {
    const s = S(), p = G.p; s.caught++; s.crime++;
    p.money = Math.max(0, (p.money || 0) - ARCH_TUNE.FINE_S); p.fame = (p.fame || 0) + ARCH_TUNE.FAME_S;
    for (const t of TRS) if (t.site === id && s.tr[t.id] && s.tr[t.id].st !== 'conf') s.tr[t.id].st = 'conf';
    for (const g of s.gen) if (g.site === id && g.st === 'own') g.st = 'conf';
    SS(id).illegal = 0; s.log.push({ y: G.y, m: G.m, ev: 'caught', site: id });
    const msg = tr('caught', fm(ARCH_TUNE.FINE_S), ARCH_TUNE.FAME_S); news(msg);
    try { closeWin(); } catch (e) { }
    try { await say(msg); } catch (e) { }
    if (s.caught >= 2) { const jm = tr('jail', ARCH_TUNE.JAIL_S); news(jm); try { await say(jm); } catch (e) { } UI.busy = true; try { await passDays(ARCH_TUNE.JAIL_S); } finally { UI.busy = false; } }
    s.away = null; try { refresh(); } catch (e) { }
  }
  function setScore(id) {
    try {
      if (!window.EX1124 || !EX1124.items) return; const it = EX1124.items().find(v => v.id === id); if (!it) return;
      const st = SITE[id]; if (st) { const nS = TRS.filter(t => t.site === id && t.g === 'S').length; it.sc = Math.min(100, ARCH_TUNE.SCORE[st.g] + ARCH_TUNE.S_BONUS * nS); }
      else { const w = WDIG[id]; if (w) it.sc = ARCH_TUNE.SCORE[w.g]; }
    } catch (e) { }
  }
  async function siteDone(id) {
    const s = S(), st = SITE[id]; if (s.done[id]) return; s.done[id] = { y: G.y, m: G.m }; s.lmDug[id] = 1;
    const nS = TRS.filter(t => t.site === id && t.g === 'S').length, sc = Math.min(100, ARCH_TUNE.SCORE[st.g] + ARCH_TUNE.S_BONUS * nS);
    setScore(id); grantCard(id);
    for (const r of INNER) if (r[4].includes(id) && (window.M23_LM || []).some(v => v[0] === r[0])) { s.lmDug[r[0]] = 1; grantCard(r[0]); try { if (window.EX1124) EX1124.discover(r[0], 'dig'); } catch (e) { } }
    try { if (window.EX1124 && EX1124.discover) EX1124.discover(id, 'dig'); } catch (e) { }
    const fame = Math.max(1, Math.round(sc / ARCH_TUNE.FAME_DIV)); G.p.fame = (G.p.fame || 0) + fame;
    const mainF = (TRS.find(t => t.site === id && t.f) || {}).f || 'craft';
    const mul = s.tr.tr_mireuk_record && id === 'ar_mireuk' ? 1.5 : 1;
    const res = Math.round(addRes(sc * mul, mainF));
    if (Math.random() < sc / ARCH_TUNE.INT_DIV) G.p.st.int = Math.min(100, (G.p.st.int || 0) + 1);
    try { const c = G.cities[st.cid]; if (c) c.mind = clamp((c.mind || 50) + ARCH_TUNE.MIND_UP, 0, 100); } catch (e) { }
    const msg = tr('siteDone', nm2(st), sc, fame, res); news(msg); tst(msg, 5000);
    showCard(`<div style="border:2px solid #8a6a3a;border-radius:10px;padding:12px;background:#f6ecd4;color:#2a1b0c;text-align:center;font-family:'Gowun Batang',serif"><b>${esc(nm2(st))}</b><br><small>${esc(tr('how_dig'))} · ${esc(st.ry ? tr('real', KO() ? st.lko : st.len) : tr('realNone'))}</small></div>`, 2600);
    achCheck(); routeCheck();
  }
  function giveTr(tid, q) {
    const s = S(), t = TRB[tid]; if (!t || s.tr[tid]) return false;
    s.tr[tid] = { q: Math.round(q), st: 'own', y: G.y, m: G.m };
    const p = G.p;
    if (tid === 'tr_muryeong_stone') { p.st.int = Math.min(100, (p.st.int || 0) + 2); s.hint = (s.hint || 0) + 1; }
    if (tid === 'tr_bukhan_rub') { p.st.int = Math.min(100, (p.st.int || 0) + 1); if (!s.rub.includes('ar_bukhan')) s.rub.push('ar_bukhan'); }
    if (tid === 'tr_shell_mask') { try { for (const c of Object.values(G.cities)) if (c.nation === 'joseon' && c.coast) c.mind = clamp((c.mind || 50) + 3, 0, 100); } catch (e) { } }
    if (t.f) addRes(t.sc * (tid === 'tr_bipa_sword' ? 1.3 : 1), t.f);
    return true;
  }
  async function gotTreasure(tid, q) {
    const t = TRB[tid]; if (!giveTr(tid, q)) return; const s = S();
    news(tr('found', nm2(t), Math.round(q)));
    if (t.g === 'S' || t.g === 'A') {
      try { closeWin(); } catch (e) { }
      const k = await ask(`<div style="display:flex;justify-content:center">${cardHtml(t, q)}</div>`, [tr('later'), tr('toMuseum')]);
      if (k === 1) { if (!museumTowns().length) tst(tr('noMuseum')); else { s.tr[tid].st = 'mus'; tst(tr('shown', nm2(t))); } }
    } else showCard(cardHtml(t, q), 2600);
    achCheck();
  }

  /* ================= 원정 발굴 (세계 명소) ================= */
  async function worldDig(id) {
    const s = S(), w = WDIG[id]; if (!w || UI.busy) return; const gid = w.grant || id; if (dug(gid)) return;
    if (G.p.money < ARCH_TUNE.WORLD_COST) { tst(tr('noMoney')); return; }
    const x = (window.M23_LM || []).find(v => v[0] === id); const nm = x ? lmNm(x) : id;
    const k = await ask(tr('worldGo', ARCH_TUNE.WORLD_DAYS, fm(ARCH_TUNE.WORLD_COST)) + ' — ' + nm, [tr('cancel'), tr('go')]); if (k !== 1) return;
    G.p.money -= ARCH_TUNE.WORLD_COST; UI.busy = true; try { await passDays(ARCH_TUNE.WORLD_DAYS); } finally { UI.busy = false; } await gwork(ARCH_TUNE.WORLD_DAYS);
    s.lmDug[gid] = 1; s.done[gid] = { y: G.y, m: G.m, world: 1 }; grantCard(gid); setScore(id);
    try { if (window.EX1124) EX1124.discover(gid, 'dig'); } catch (e) { }
    for (let n = 0; n < 6; n++) { const kk = Math.random() < 0.6 ? 'c' : Math.random() < 0.8 ? 'b' : 'a'; s.gen.push({ k: kk, i: Math.floor(Math.random() * GEN[kk].length), site: id, q: Math.round(consBase()), st: 'own', y: G.y }); }
    G.p.fame = (G.p.fame || 0) + Math.round(ARCH_TUNE.SCORE[w.g] / ARCH_TUNE.FAME_DIV);
    const m = tr('worldOk', nm); news(m); tst(m); achCheck(); journalWin();
  }

  /* ================= 유물함 (처리: 전시·신고·기증·소장·판매·밀매) ================= */
  const genName = g => (GEN[g.k] && GEN[g.k][g.i] ? GEN[g.k][g.i][KO() ? 0 : 1] : '?');
  const genSc = g => ARCH_TUNE.GEN_SC[g.k] || 5;
  function relicsWin(mode) {
    if (!hasG()) return; const s = S(); mode = mode || 'view'; const hasMus = museumTowns().length > 0;
    const trs = TRS.filter(t => s.tr[t.id]); const gens = s.gen.map((g, i) => ({ g, i })).filter(o => o.g.st === 'own' || o.g.st === 'mus');
    const btns = (kind, key, grade, st, q) => {
      const b = []; if (st !== 'own') return `<small>${esc(tr('st_' + st))}</small>`;
      if (mode === 'view' || mode === 'mus') b.push(`<button class="mini-btn" data-x="show" data-k="${kind}" data-id="${key}"${hasMus ? '' : ' disabled'}>${esc(tr('show'))}</button>`);
      if (mode === 'gov') b.push(`<button class="mini-btn" data-x="report" data-k="${kind}" data-id="${key}">${esc(tr('report'))}</button>`);
      if (mode === 'gift') b.push(`<button class="mini-btn" data-x="gift" data-k="${kind}" data-id="${key}">${esc(tr('gift'))}</button>`);
      if (mode === 'sell' && (grade === 'C' || grade === 'B') && q >= ARCH_TUNE.SELL_MINQ) b.push(`<button class="mini-btn" data-x="sell" data-k="${kind}" data-id="${key}">${esc(tr('sell'))}</button>`);
      if (mode === 'smug' && (grade === 'A' || grade === 'S')) b.push(`<button class="mini-btn" data-x="smug" data-k="${kind}" data-id="${key}" style="color:#b3261e">${esc(tr('smug'))}</button>`);
      return b.join(' ');
    };
    const rowsT = trs.map(t => { const o = s.tr[t.id]; return `<tr><td><b>${esc(nm2(t))}</b><br><small>${esc(t.g)} · ${esc(tr('score', t.sc))} · ${esc(tr('q', o.q))}${t.ry ? ' · ' + esc(tr('real', t.ry)) : ''}</small></td><td>${btns('t', t.id, t.g, o.st, o.q)}</td></tr>`; }).join('');
    const rowsG = gens.map(o => `<tr><td>${esc(genName(o.g))}<br><small>${esc(o.g.k.toUpperCase())} · ${esc(tr('score', genSc(o.g)))} · ${esc(tr('q', o.g.q))}</small></td><td>${btns('g', o.i, o.g.k.toUpperCase(), o.g.st, o.g.q)}</td></tr>`).join('');
    const note = mode === 'sell' && !rowsT.includes('data-x="sell"') && !rowsG.includes('data-x="sell"') ? `<p class="note">${esc(tr('noSale', ARCH_TUNE.SELL_MINQ))}</p>` : '';
    openWin(tr('relics') + (mode !== 'view' ? ' · ' + tr(mode === 'gov' ? 'report' : mode === 'gift' ? 'gift' : mode === 'sell' ? 'sell' : mode === 'smug' ? 'smug' : 'show') : ''), `${note}<table class="tbl">${rowsT}${rowsG}</table>${!rowsT && !rowsG ? '<p>—</p>' : ''}`, w => {
      w.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => relicAct(b.dataset.x, b.dataset.k, b.dataset.id, mode)));
    });
  }
  async function relicAct(x, kind, key, mode) {
    const s = S(), p = G.p; let rec, sc, grade, name;
    if (kind === 't') { rec = s.tr[key]; const t = TRB[key]; sc = t.sc; grade = t.g; name = nm2(t); } else { rec = s.gen[+key]; sc = genSc(rec); grade = rec.k.toUpperCase(); name = genName(rec); }
    if (!rec || rec.st !== 'own') return;
    if (x === 'show') { if (!museumTowns().length) { tst(tr('noMuseum')); return; } rec.st = 'mus'; tst(tr('shown', name)); }
    else if (x === 'report') { const pay = sc * ARCH_TUNE.REPORT_MUL * (key === 'tr_sinan_coin' ? 3 : 1), fm2 = Math.max(1, Math.round(sc / 20)); p.money += pay; p.fame = (p.fame || 0) + fm2; rec.st = 'gov'; tst(tr('reported', fm(pay), fm2)); }
    else if (x === 'gift') { const c = cityOf(); rec.st = 'gift'; p.fame = (p.fame || 0) + ARCH_TUNE.GIFT_FAME; try { if (c) c.mind = clamp((c.mind || 50) + 2, 0, 100); } catch (e) { } tst(tr('gifted', c ? c.name : '', ARCH_TUNE.GIFT_FAME)); }
    else if (x === 'sell') { if (!(grade === 'C' || grade === 'B') || rec.q < ARCH_TUNE.SELL_MINQ) return; const pay = sc * ARCH_TUNE.SELL_MUL; p.money += pay; p.fame = (p.fame || 0) - 1; rec.st = 'sold'; tst(tr('sold', fm(pay))); }
    else if (x === 'smug') {
      if (!(grade === 'A' || grade === 'S') || !s.contact) return; const pay = sc * ARCH_TUNE.SMUG_MUL; s.crime++;
      if (Math.random() < ARCH_TUNE.SMUG_P) { const fine = pay * 2; p.money = Math.max(0, p.money - fine); p.fame = (p.fame || 0) + ARCH_TUNE.SMUG_FAME; rec.st = 'conf'; s.log.push({ y: G.y, m: G.m, ev: 'smug' }); const m = tr('smugCaught', fm(fine), ARCH_TUNE.SMUG_FAME); news(m); try { closeWin(); } catch (e) { } try { await say(m); } catch (e) { } return; }
      p.money += pay; rec.st = 'sold'; tst(tr('smugOk', fm(pay)));
    }
    achCheck(); try { refresh(); } catch (e) { } relicsWin(mode);
  }
  /* 박물관·권위 연결 (explore1124 가 한 줄로 부름) */
  function exSum() {
    if (!hasG() || !G.p.arch1211) return 0; const s = G.p.arch1211; let v = 0;
    for (const id in s.tr) { const o = s.tr[id], t = TRB[id]; if (o.st === 'mus' && t) v += t.sc * (o.q / 100); }
    for (const g of s.gen) if (g.st === 'mus') v += genSc(g) * (g.q / 100);
    if (s.tr.tr_cheonma_crown && s.tr.tr_cheonma_crown.st === 'mus') v *= 1.2;
    if (s.ach && s.ach.ar_s3) v += 200;   // 권위 +10 (권위 = 합 ÷ 20)
    return v;
  }
  function musMul(c) { if (!hasG()) return 1; let m = 1; try { if (G.p.prof === 'arch' && c && ((G.p.home || []).includes(c.id) || G.p.city === c.id)) m += 0.2; if (G.p.arch1211 && G.p.arch1211.ach && G.p.arch1211.ach.ar_exhibit10) m += 0.1; } catch (e) { } return m; }

  /* ================= 시험 (비봉의 비) ================= */
  const HANJA = [['眞', '진'], ['興', '흥'], ['王', '왕'], ['巡', '순'], ['狩', '수'], ['碑', '비'], ['新', '신'], ['羅', '라'], ['太', '태'], ['年', '년']];
  async function bibongQuiz() {
    const s = S(); let ok = 0, skip = (s.hint || 0) > 0 || G.p.prof === 'scholar' || G.p.prof === 'teacher' ? 1 : 0; if ((s.hint || 0) > 0) s.hint--;
    if (!(await spend(1))) return;
    const qs = HANJA.slice().sort(() => Math.random() - 0.5).slice(0, 5);
    for (let i = 0; i < 5; i++) {
      const [h, a] = qs[i]; if (skip) { skip--; ok++; continue; }
      const opts = [a, ...HANJA.filter(x => x[1] !== a).sort(() => Math.random() - 0.5).slice(0, 3).map(x => x[1])].sort(() => Math.random() - 0.5);
      const k = await ask(tr('bibongQ', h, i + 1), opts); if (opts[k] === a) ok++;
    }
    if (ok >= 3) { s.bibong = { y: G.y, ok }; tst(tr('bibongOk'), 5000); news(tr('bibongOk')); routeCheck(); }
    else tst(tr('bibongNo', ok));
  }
  /* ================= 발굴 일지 (안드로이드 첫 화면) ================= */
  function journalWin() {
    if (!hasG()) return; const s = S(), r = route();
    const routeHtml = `<h4>${esc(tr('route'))} ${r.done ? '✓' : `· ${r.n}/4`}</h4><ul style="margin:2px 0 8px 6px;padding:0;font-size:13px;list-style:none">
      <li>${r.c1 ? '✓' : '·'} ${esc(tr('r1'))}</li><li>${r.c2 ? '✓' : '·'} ${esc(tr('r2', s.rub.length, ARCH_TUNE.RUB_NEED))}</li><li>${r.c3 ? '✓' : '·'} ${esc(tr('r3'))} <small>· ${ARCH_TUNE.BIBONG_Y[0]}~${ARCH_TUNE.BIBONG_Y[1]} · ${esc(KO() ? '한양 서원' : 'Hanyang academy')}</small></li><li>${r.c4 ? '✓' : '·'} ${esc(tr('r4', Math.round(r.sc), ARCH_TUNE.ROUTE_SCORE))}</li></ul>
      ${isArch() ? `<p class="note" style="font-size:12px">${esc(tr('perk'))}</p>` : ''}`;
    const ids = Object.keys(s.clue).filter(id => SITE[id]);
    const rows = ids.map(id => { const st = SITE[id], x = s.site[id] || {}, known = !!x.sv || st.k === 'rub' || s.done[id];
      return `<tr><td><b>${esc(known ? nm2(st) : tr('unknown'))}</b><br><small>${known ? esc(tr('grade', st.g)) + ' · ' : ''}${esc(tr('pct', pctOf(id)))}${needPermit(st) && known ? ' · ' + esc(tr('permit')) + (s.permit[id] ? ' ✓' : ' ✗') : ''}</small></td><td>${s.done[id] ? '✓' : `<button class="mini-btn" data-go="${id}">${esc(tr('go'))}</button>`}</td></tr>`; }).join('');
    const wl = Object.keys(s.wclue).filter(id => !dug(WDIG[id] && WDIG[id].grant || id)).map(id => { const x = (window.M23_LM || []).find(v => v[0] === id); return `<tr><td>${esc(x ? lmNm(x) : id)} <small>· ${esc(tr('world'))}</small></td><td><button class="mini-btn" data-wd="${id}">${esc(tr('worldGo', ARCH_TUNE.WORLD_DAYS, fm(ARCH_TUNE.WORLD_COST)))}</button></td></tr>`; }).join('');
    const rc = rubCands().filter(o => !s.rub.includes(o.x[0]));
    const rubHtml = rc.length ? `<h4>${esc(tr('rubList'))}</h4><table class="tbl">${rc.map(o => `<tr><td>${esc(lmNm(o.x))}</td><td><button class="mini-btn" data-rub="${o.x[0]}"${o.here ? '' : ' disabled'}>${esc(o.here ? tr('rub') : tr('rubThere'))}</button></td></tr>`).join('')}</table>` : '';
    const roy = (G.p.m23lm || {}).hQ495276 ? `<p class="note">${esc(((window.M23_LM || []).find(v => v[0] === 'hQ495276') || [0, '조선왕릉|Royal Tombs'])[1].split('|')[KO() ? 0 : 1])} — ${esc(tr('ruinNoDig'))}</p>` : '';
    openWin(tr('journal'), `${routeHtml}<h4>${esc(tr('sites'))}</h4>${rows ? `<table class="tbl">${rows}${wl}</table>` : (wl ? `<table class="tbl">${wl}</table>` : `<p>${esc(tr('noSites'))}</p>`)}${rubHtml}${roy}
      <div style="display:flex;justify-content:space-between;gap:6px;margin-top:8px">${GR() && GR().myJob() ? `<button class="mini-btn" data-a="lab">${esc(GR().tr('grad_lab'))}</button>` : '<span></span>'}<button class="act" data-a="relics" style="width:auto"><span>${esc(tr('relics'))}</span></button></div>`, w => {
      w.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => visitSite(b.dataset.go)));
      w.querySelectorAll('[data-wd]').forEach(b => b.addEventListener('click', () => worldDig(b.dataset.wd)));
      w.querySelectorAll('[data-rub]').forEach(b => b.addEventListener('click', () => rubLm(b.dataset.rub)));
      const lb = w.querySelector('[data-a="lab"]'); if (lb) lb.addEventListener('click', () => GR().labWin());
      const rb = w.querySelector('[data-a="relics"]'); if (rb) rb.addEventListener('click', () => relicsWin('view'));
    });
  }

  /* ================= 건물 단추 ================= */
  if (window.M23 && M23.wrap) M23.wrap('bActions', f => function (id, c) {
    const A = f.apply(this, arguments);
    try {
      if (!Array.isArray(A) || !c || !hasG()) return A; const s = S();
      if (id === 'academy') {
        if (canDig()) A.push({ l: tr('clueRead'), fn: () => readRecords(c), day: 1 });
        if (c.id === 'hanyang' && !s.bibong && G.y >= ARCH_TUNE.BIBONG_Y[0] && G.y <= ARCH_TUNE.BIBONG_Y[1]) A.push({ l: tr('bibong'), fn: () => bibongQuiz(), day: 1 });
        if (s.tr && Object.values(s.tr).some(o => o.st === 'own') || s.gen.some(g => g.st === 'own')) A.push({ l: tr('gift') + ' · ' + tr('relics'), fn: () => relicsWin('gift') });
      }
      if (id === 'gwana' && canDig()) {
        for (const st of SITES) if (st.cid === c.id && needPermit(st) && s.clue[st.id] && !s.permit[st.id] && !s.done[st.id] && eligible(st)) {
          const ban = s.ban && s.ban > G.y; A.push({ l: tr('permitGet', nm2(st), fm(permitCost())), fn: () => getPermit(st.id), dis: ban, note: ban ? tr('permitBan', s.ban) : tr('permitNeed', ARCH_TUNE.PERMIT_FAME, fm(permitCost())) });
        }
        if (Object.values(s.tr).some(o => o.st === 'own') || s.gen.some(g => g.st === 'own')) A.push({ l: tr('report') + ' · ' + tr('relics'), fn: () => relicsWin('gov') });
      }
      if (id === 'market' && (s.gen.some(g => g.st === 'own') || Object.values(s.tr).some(o => o.st === 'own'))) A.push({ l: tr('sell') + ' · ' + tr('relics'), fn: () => relicsWin('sell') });
      if (id === 'market' && isArch()) A.push({ l: tr('appraise'), fn: () => { const n = 3 + Math.floor(Math.random() * 5), f2 = Math.floor(Math.random() * (n - 1)); tst(tr('appraiseOk', n, f2)); } });
      if (id === 'gamble' && canDig()) {
        if (!s.contact) A.push({ l: tr('contact', fm(ARCH_TUNE.CONTACT_COST)), fn: async () => { if (G.p.money < ARCH_TUNE.CONTACT_COST) { tst(tr('noMoney')); return; } G.p.money -= ARCH_TUNE.CONTACT_COST; if (await spend(1)) { s.contact = 1; tst(tr('contactOk')); } }, day: 1, danger: 1 });
        else A.push({ l: tr('smug'), fn: () => relicsWin('smug'), danger: 1 });
      }
      if (id === 'workshop' && isArch()) {
        const tg = (s.eng.tool || 0); if (tg < 3 && !s.eng.toolWait) { const g = ARCH_TUNE.TOOL_GRADE[tg]; A.push({ l: tr('eng') + ': ' + tr('engTool', tg + 1, fm(g.cost), g.days), fn: () => engOrder('tool', g.cost, g.days) }); }
        if (!s.eng.bell) A.push({ l: tr('eng') + ': ' + tr('engBell', fm(ARCH_TUNE.BELL_COST), ARCH_TUNE.BELL_DAYS), fn: () => engOrder('bell', ARCH_TUNE.BELL_COST, ARCH_TUNE.BELL_DAYS) });
      }
    } catch (e) { console.error('[arch1211] bActions', e); }
    return A;
  });
  async function getPermit(id) {
    const s = S(), st = SITE[id]; if ((G.p.fame || 0) < ARCH_TUNE.PERMIT_FAME) { tst(tr('permitFame')); return; }
    if (s.ban && s.ban > G.y) { tst(tr('permitBan', s.ban)); return; }
    const cost = permitCost(); if (G.p.money < cost) { tst(tr('noMoney')); return; }
    G.p.money -= cost; s.permit[id] = { y: G.y, m: G.m }; tst(tr('permitOk', nm2(st))); try { refresh(); } catch (e) { }
  }
  function engOrder(kind, cost, days) {
    const s = S(); if (G.p.money < cost) { tst(tr('noMoney')); return; } G.p.money -= cost; const at = (G.p.days || 0) + days;
    if (kind === 'tool') s.eng.toolWait = at; else s.eng.bell = at; tst(tr('engOrdered', dateAfter(days)));
  }
  function engTick() {
    if (!hasG() || !G.p.arch1211) return; const s = S(), d = G.p.days || 0;
    if (s.eng.toolWait && d >= s.eng.toolWait) { s.eng.tool = (s.eng.tool || 0) + 1; s.eng.toolWait = 0; const m = tr('engReady', tr('engTool', s.eng.tool, '').split(' · ')[0]); news(m); tst(m); }
    if (typeof s.eng.bell === 'number' && d >= s.eng.bell) { s.eng.bell = 'ok'; const m = tr('engReady', tr('engBell', '').split(' · ')[0]); news(m); tst(m); }
    for (const id in s.site) { const x = s.site[id]; if (x.shelter === 'wait' && d >= (x.shelterAt || 0)) { x.shelter = 'ok'; const m = tr('engReady', tr('engShelter', '').split(' · ')[0]); news(m); } }
  }

  /* 금속활자: 「활판인쇄」(printing) 연구 −20% 일수 = 연구 속도 ×1.25 */
  if (typeof researchRate === 'function' && window.M23 && M23.wrap) M23.wrap('researchRate', f => function (t) { const v = f.apply(this, arguments); try { const s = G.p.arch1211; if (t && t.id === 'printing' && s && s.tr && s.tr.tr_metal_type && s.tr.tr_metal_type.st !== 'conf' && s.tr.tr_metal_type.st !== 'sold') return v * 1.25; } catch (e) { } return v; });

  /* ================= 주막 소문 · 농부 제보 ================= */
  if (typeof openBuilding === 'function' && window.M23 && M23.wrap) M23.wrap('openBuilding', f => function (id) {
    try {
      if (hasG() && canDig() && /tavern|inn|jumak/.test(String(id))) {
        const s = S(), c = cityOf(), key = (c && c.id) + ':' + G.y + ':' + G.m;
        if (c && s.tavKey !== key) { s.tavKey = key; const L2 = nearUnclued(c, clueR()); if (L2.length) { const st = L2[Math.floor(Math.random() * Math.min(3, L2.length))]; clue(st.id, 'tavern'); tst(tr('clueTav'), 4500); } }
      }
    } catch (e) { }
    return f.apply(this, arguments);
  });
  function monthTick() {
    if (!hasG() || !canDig()) return; const s = S(); const key = G.y * 12 + G.m; if (s._mk === key) return; s._mk = key;
    if (Math.random() < ARCH_TUNE.REPORT_P) { const L2 = SITES.filter(st => st.rep && !s.clue[st.id] && !s.done[st.id] && eligible(st)); if (L2.length) { const st = L2[Math.floor(Math.random() * L2.length)]; clue(st.id, 'report'); const c = G.cities[st.cid]; news(tr('clueReport', c ? c.name : st.cid)); } }
  }
  if (typeof monthly === 'function' && window.M23 && M23.wrap) M23.wrap('monthly', f => function () { const r = f.apply(this, arguments); try { monthTick(); routeCheck(); } catch (e) { console.error('[arch1211]', e); } return r; });
  if (typeof passDays === 'function' && window.M23 && M23.wrap) M23.wrap('passDays', f => async function () { const r = await f.apply(this, arguments); try { engTick(); } catch (e) { } return r; });

  /* ================= 전략 지도: 흙무더기 표식 (고고학자·초보만) ================= */
  const markList = () => { if (!hasG() || !canDig() || !G.p.arch1211) return []; const s = S(); return SITES.filter(st => s.clue[st.id] && !s.done[st.id]); };
  if (typeof drawMap === 'function' && window.M23 && M23.wrap) M23.wrap('drawMap', f => function (cv) {
    const r0 = f.apply(this, arguments);
    try {
      const L2 = markList(); if (!L2.length || typeof CAM === 'undefined' || typeof wx !== 'function') return r0;
      const g = cv.getContext('2d'), W = cv.width, H = cv.height, dpr = cv._dpr || 1, z = CAM.z * dpr; g.save();
      g.setTransform(z, 0, 0, z, W / 2 - CAM.x * z, H / 2 - CAM.y * z); const k = 1 / CAM.z, r = ARCH_TUNE.MARK_PX * k;
      for (const st of L2) {
        const px = wx(st.lon), py = wy(st.lat) - (typeof elevAt === 'function' ? elevAt(st.lon, st.lat) * MAP.EH : 0);
        g.fillStyle = 'rgba(120,80,40,.78)'; g.strokeStyle = 'rgba(255,230,180,.75)'; g.lineWidth = 1 * k;
        g.beginPath(); g.ellipse(px, py, r * 1.2, r * 0.75, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = 'rgba(60,35,15,.9)'; g.fillRect(px - r * 0.15, py - r * 0.9, r * 0.3, r * 0.5);
      }
      g.restore();
    } catch (e) { if (!window.__arch1211err) { window.__arch1211err = 1; console.error('[arch1211 map]', e); } }
    return r0;
  });
  function bindMap() {
    const cv = document.getElementById('view'); if (!cv || cv.__arch1211) return !!cv; cv.__arch1211 = 1; let dn = null;
    cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }, true);
    cv.addEventListener('pointerup', e => {
      try {
        if (!hasG() || UI.mode !== 'map' || UI.busy || !dn || typeof screenToWorld !== 'function') return; if (Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return;
        const rc = cv.getBoundingClientRect(), [wx0, wy0] = screenToWorld(cv, e.clientX - rc.left, e.clientY - rc.top), rr = (ARCH_TUNE.MARK_PX + 6) / CAM.z;
        let best = null, bd = rr; for (const st of markList()) { const px = wx(st.lon), py = wy(st.lat) - (typeof elevAt === 'function' ? elevAt(st.lon, st.lat) * MAP.EH : 0), d = Math.hypot(px - wx0, py - wy0); if (d < bd) { bd = d; best = st; } }
        if (!best) return; e.stopImmediatePropagation(); e.preventDefault(); visitSite(best.id, false);
      } catch (er) { console.error('[arch1211]', er); }
    }, true);
    return true;
  }
  { let n = 0; const iv = setInterval(() => { if (bindMap() || ++n > 120) clearInterval(iv); }, 500); }

  /* ================= 개인 메뉴 「발굴 일지」 ================= */
  function addBtn() {
    try {
      if (!hasG() || typeof COMMAND_DOM === 'undefined' || !COMMAND_DOM.personal || typeof commandButton !== 'function') return;
      const per = COMMAND_DOM.personal, have = per.querySelector('.arch1211'); const s = G.p.arch1211;
      const show = canDig() || (s && (s.rub && s.rub.length || s.bibong || s.routeDone));
      if (!show) { if (have) have.remove(); return; } if (have) return;
      const b = commandButton(tr('journal'), () => journalWin()); b.classList.add('arch1211'); per.appendChild(b);
    } catch (e) { }
  }
  if (window.M23 && Array.isArray(M23.after)) M23.after.push(addBtn); else setInterval(addBtn, 1500);

  window.ARCH1211 = { TUNE: ARCH_TUNE, SITES, TRS, INNER, HIDE, WDIG, S: () => S(), route, routeCheck, clue, visitSite, siteWin, survey, boardWin, digCell, siteDone, giveTr, relicsWin, relicAct, journalWin, worldDig, getPermit, bibongQuiz, readRecords, exSum, musMul, achCheck, grantAch, cardHtml, isArch, canDig, eligible, cellPlan, engTick, monthTick, tr, settleAway, goBack, rubLm, rubCands };
})();
