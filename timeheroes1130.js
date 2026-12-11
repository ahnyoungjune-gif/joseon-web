/* ============================================================================
 * timeheroes_patch.js — 《시간여행 조선전》 역사 인물 대확장 통합 플러그인 v2.0
 * ----------------------------------------------------------------------------
 * [적용 방법]
 * 1. 이 파일을 '시간여행 조선전 데모' 폴더(game_ko.js와 같은 위치)에 복사합니다.
 * 2. index_ko.html 맨 하단(<script src="ui1122.js"> 다음)에 아래 한 줄을 추가합니다:
 *    <script src="timeheroes_patch.js" charset="utf-8"></script>
 *
 * [포함 기능]
 * 1. 기존 HIST_PEOPLE(96명) + 신규 TIME_HEROES(46명) 전원 가신 등용 해금
 * 2. 역사 인물로 직접 플레이 (캐릭터 생성 화면 '역사 인물로 시작하기')
 * 3. 5회차부터(metaGet().runs+1>=5, 테스트 모드 포함) 신규 시나리오(만세군웅/시공의 틈) & 플레이어블 해금
 *    (1130 설계4 수정: 헬 해금→5회차 · 왕 등용 불가 · 가신 thId 연결 · 연구 보너스 0 수정 · 웹판 마법사 대응)
 *    (1201 설계4: 오너 46인 팩 병합 — 여성 위인 5인 · 초상 스킨 선택(HERO_SKINS) · 3D 평상복/전투복 옷 번호 자동 매핑 ·
 *     컷신 더빙(snd/herodub) · 왕 직업 무력/전술 70 상한(특별한 왕 제외) · 도감 근대·여걸 탭)
 * 4. 군사 특화(상업·제조 하향) vs 문치·경제 특화(상업·제조 상향) 46명 스탯 전면 개편
 * 5. 인물 첫 등장 / 각성 / 주인공 시작 시 고유 풀스크린 컷신 연출(showHeroCutscene)
 * 6. 장터·주막 소문 주입 + 도시 진입/분기별 강제 안내·조우 이벤트
 * 7. 인물 열전 도감(수집률·실루엣 힌트·열전·특기·인연 시너지)
 * ============================================================================ */
(function () {
  'use strict';

  /* ---------- 1. 조선 27대 국왕 + 초시대/핵심 인물 14인 + 여성 위인 5인 = 총 46명 데이터 ----------
   * 스탯 원칙:
   * - 군사 특화(str/tac 높음) → biz(25~52), cra(35~55) 하향 (단, 이순신은 거북선 고증으로 cra 78)
   * - 문치·경제·예술 특화(str/tac 낮음) → biz(82~99), cra(84~100) 대폭 상향
   */
  const TIME_HEROES = [
    /* ===== [A] 삼국 · 후삼국 · 고려 초시대 영웅 (8명) ===== */
    {
      id: 'gwanggaeto', n: '광개토대왕', realName: '고담덕', hj: '廣開土大王', title: '영락태왕',
      era: '고구려', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: '북방 기마 사냥꾼', trueJob: '고구려 영락태왕',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: '철갑기마진', desc: '기병 전투력 +30%, 북방 행군 속도 +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: '평양이나 회령 장터에서 압록강 너머를 노려보는 기마 거한의 소문이 돈다.',
      rumor: '평양과 회령 쪽에 말 한 필로 여진 기병을 몰아내는 거한이 나타났소. 눈빛이 제왕 같더군.',
      quote: '어찌 고구려의 드넓은 강토가 이리 좁아졌단 말인가! 요동을 다시 열자!',
      cutsceneLine: '천년의 세월을 뚫고 영락의 깃발이 다시 북방의 바람에 나부낀다.',
      bio: '고구려 제19대 국왕. 열여덟에 즉위하여 백제·거란·숙신·후연을 굴복시키고 신라를 구원하며 동북아의 패자로 군림했다. 서른아홉에 요절한 한이 시공의 틈을 열어 조선의 북방에 강림했다.',
      chron: [[391, '고구려 제19대 국왕 즉위, 연호 영락(永樂) 선포'], [396, '백제 58성 700촌 복속'], [400, '신라 구원 및 왜구 격퇴'], [412, '승하, 광개토대왕릉비 건립']]
    },
    {
      id: 'eulji', n: '을지문덕', realName: '을지문덕', hj: '乙支文德', title: '살수의 지장',
      era: '고구려', reign: '612년 살수대첩', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: '청천강 뱃사공', trueJob: '고구려 대막리지',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: '살수 수공', desc: '방어전·수성전 적군 피해 +35%, 외교 화술 +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: '안주 청천강 나루터에 오언시를 읊는 기이한 뱃사공 노인이 머문다.',
      rumor: '안주 청천강 나루터의 늙은 뱃사공이 강물 깊이만 보고도 대군을 몰살시킬 계책을 읊더랍니다.',
      quote: '그대의 신묘한 계책은 하늘을 꿰뚫었으나, 이제 만족을 알고 물러남이 어떠하오.',
      cutsceneLine: '청천강 물결 위로 천 년 전 수나라 대군을 삼킨 오언시가 울려 퍼진다.',
      bio: '고구려 영양왕 때의 명장이자 재상. 612년 수나라 113만 대군의 침공을 유인전과 살수대첩으로 궤멸시켰다. 천 년 뒤 다시 청천강 나루터에 앉아 외적의 동태를 살핀다.',
      chron: [[612, '수나라 우중문의 30만 별동대를 살수(청천강)에서 대파'], [612, '여수장 우중문시 저술']]
    },
    {
      id: 'gyebaek', n: '계백', realName: '계백', hj: '階伯', title: '황산벌의 결사장',
      era: '백제', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: '공산성 무예 사범', trueJob: '백제 달솔 대장군',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: '오천 결사대', desc: '열세 전투 시 아군 공격력 +40%, 사기 저하 면역' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: '공주 무술도장에 밤마다 피 묻은 환도를 닦는 과묵한 사범이 있다.',
      rumor: '공주 관아 무술도장에 대련할 때마다 목숨을 건 것처럼 싸우는 검객이 있소. 사연이 깊어 보이더군.',
      quote: '이번 생에는 죽으러 가는 싸움이 아니라, 살아서 백성을 지키는 싸움을 하겠소.',
      cutsceneLine: '황산벌의 붉은 노을을 등지고, 백제 최후의 결사장이 다시 검을 뽑는다.',
      bio: '백제 의자왕 때의 달솔. 660년 5천 결사대로 김유신의 5만 신라군을 황산벌에서 네 차례 격퇴하며 끝까지 항전했다. 망국의 한을 품고 금강 기슭에 내려앉은 불굴의 무인이다.',
      chron: [[660, '5천 결사대를 이끌고 황산벌에서 4전 4승 후 장렬히 전사']]
    },
    {
      id: 'kimyusin', n: '김유신', realName: '김유신', hj: '金庾信', title: '흥무대왕',
      era: '신라', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: '경주 도장 대사범', trueJob: '신라 태대각간',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: '용화향도', desc: '부대 훈련도 매달 자동 +5, 외교 동맹 성공률 +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: '경주 서원과 도장에서 화랑의 규율을 가르치는 위엄 있는 노장이 있다.',
      rumor: '경주에 단석산 바위를 가를 듯한 검술을 쓰는 노장이 나타났소. 젊은 무사들이 구름처럼 몰린답니다.',
      quote: '대업을 이루려면 먼저 스스로의 욕망을 베어야 하오. 군율이 곧 나라의 뼈대요.',
      cutsceneLine: '단석산의 검명이 울리며 삼한을 하나로 묶은 신라의 대장군이 걸어 나온다.',
      bio: '신라 화랑 용화향도를 이끌고 황산벌·매소성·기벌포 전투를 승리로 이끌어 삼국통일을 완수한 명장. 사후 흥무대왕으로 추존되었으며, 흔들리는 조선의 기강을 세우려 한다.',
      chron: [[609, '15세에 화랑이 되어 용화향도 조직'], [660, '황산벌 전투 승리'], [668, '고구려 평정 및 삼국통일 주도'], [673, '사망, 흥무대왕 추존']]
    },
    {
      id: 'gungye', n: '궁예', realName: '궁예', hj: '弓裔', title: '미륵불 · 태봉국주',
      era: '태봉', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: '애꾸눈 산승 (도사)', trueJob: '태봉국주 미륵불',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: '관심법', desc: '첩보·정보 수집 +40%, 사기·반란 음모 조기 적발' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: '춘천이나 개성 주막에 황금 안대를 쓰고 사람 속마음을 꿰뚫는 승려가 있다.',
      rumor: '춘천 장터에 애꾸눈 스님이 한 번 쳐다보면 탐관오리가 제 발로 죄를 고백한다오. 기이한 노릇이지.',
      quote: '누가 지금 기침 소리를 내었는가! ...허나 그대의 눈에는 거짓이 없구나.',
      cutsceneLine: '황금 안대 너머로 천하의 거짓을 꿰뚫는 미륵의 눈빛이 번뜩인다.',
      bio: '신라 왕실의 버림받은 서자에서 후고구려(태봉)를 세운 풍운아. 탁월한 웅변과 개혁 정치로 난세를 열었으나 말년의 광기로 왕건에게 축출되었다. 시공을 넘어온 지금, 구원자가 될지 폭군이 될지는 주군에게 달렸다.',
      chron: [[901, '후고구려 건국'], [904, '국호 마진, 철원 천도'], [911, '국호 태봉으로 개칭'], [918, '왕건의 정변으로 축출 및 사망']]
    },
    {
      id: 'ganggamchan', n: '강감찬', realName: '강감찬', hj: '姜邯贊', title: '문곡성의 화신',
      era: '고려', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: '낙성대 관상가 · 노훈장', trueJob: '고려 상원수',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: '귀주의 폭풍', desc: '연구력 +25%, 우천·수성전 아군 피해 -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: '한양이나 의주 서원에 체구는 작으나 밤하늘과 병법에 통달한 노훈장이 있다.',
      rumor: '한양 서원의 작은 노훈장이 바람 방향만 보고도 사흘 뒤 큰비를 맞혔다오. 예사 선비가 아니오.',
      quote: '장수는 칼보다 하늘의 바람과 땅의 물길을 먼저 읽어야 하는 법이오.',
      cutsceneLine: '밤하늘에서 문곡성이 떨어지며, 거란 십만 대군을 꺾은 노재상이 미소 짓는다.',
      bio: '문곡성의 화신이라 불린 고려의 명재상이자 명장. 일흔을 넘긴 나이에 상원수로 출정해 1019년 귀주 대첩에서 거란 소배압의 10만 대군을 궤멸시켰다.',
      chron: [[983, '문과 장원 급제'], [1018, '서북면 행영도통사 임명'], [1019, '흥화진 수공 및 귀주 대첩 대승'], [1031, '향년 84세로 사망']]
    },
    {
      id: 'cheok', n: '척준경', realName: '척준경', hj: '拓俊京', title: '고려의 검성',
      era: '고려', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: '함흥 호랑이 사냥꾼', trueJob: '고려 동북면 무신',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: '단신 함성', desc: '일기토 승률 +40%, 공성전 성벽 돌파 속도 2배' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: '함흥과 경성 사냥터에 맨몸으로 여진 기병을 베는 괴력의 사냥꾼이 있다.',
      rumor: '함흥 사냥터에 호랑이는 물론 여진 약탈자까지 단신으로 썰어 버리는 미친 검객이 산다더군.',
      quote: '권력의 단맛 따윈 필요 없소. 내가 베어야 할 적의 성문만 가리켜 주시오!',
      cutsceneLine: '성벽 위로 뛰어오른 단 한 자루의 검이 적진 한가운데를 가른다.',
      bio: '고려 중기 윤관과 동북 9성 개척에 나서 영주·길주 전투마다 단신으로 적진에 뛰어들어 성문을 연 전설의 검성. 정치적 격변 끝에 유배된 한을 안고 순수한 무인으로 돌아왔다.',
      chron: [[1107, '윤관의 별무반 부장으로 여진 정벌 참전'], [1108, '영주·길주성 단신 돌파 전공'], [1126, '이자겸의 난 진압 후 실각']]
    },
    {
      id: 'gongmin', n: '공민왕', realName: '왕전', hj: '恭愍王', title: '반원 개혁군주 · 천재 화가',
      era: '고려', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: '개성 은거 화원', trueJob: '고려 제31대 국왕',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: '천산대렵도', desc: '문화·예술 연구 +35%, 외세 요구 거절 패널티 절반' },
      synergy: ['gungye'], unlockFr: 30,
      hint: '개성 만월대 터에서 왕비의 초상화를 그리며 눈물짓는 고귀한 화가가 있다.',
      rumor: '개성 장터에 붓 한 자루로 산천을 살아 움직이게 그리는 귀공자가 있소. 보통 화원이 아니오.',
      quote: '원나라의 쇠사슬을 끊고 북방을 되찾았건만... 이번엔 자주 개혁을 끝까지 완수하리라.',
      cutsceneLine: '고려 청자빛 안개 사이로, 붓과 자주독립의 기개를 든 개혁군주가 나타난다.',
      bio: '고려 제31대 국왕. 친원 세력을 숙청하고 쌍성총관부를 무력 수복했으며, 뛰어난 서화가이기도 했다. 노국공주의 죽음 이후 좌절된 개혁을 조선의 개성에서 다시 꿈꾼다.',
      chron: [[1351, '고려 제31대 국왕 즉위'], [1356, '기철 숙청 및 쌍성총관부 수복'], [1366, '전민변정도감 설치'], [1374, '시해']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: '사도세자', realName: '이선', hj: '思悼世子', title: '비운의 무인 세자',
      era: '조선', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: '가면 쓴 무예 교관', trueJob: '조선 장헌세자',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: '무예 18기', desc: '근접 부대 공격력 +25%, 무예 훈련 효율 2배' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: '한양이나 수원 무술도장에 밤마다 목검을 휘두르는 가면 쓴 무인이 나타난다.',
      rumor: '수원 도장에 밤마다 가면을 쓰고 조선 18기 무예를 펼치는 사내가 있소. 슬픈 눈을 가졌더군.',
      quote: '뒤주의 어둠은 이제 끝났소! 내 검과 기개로 아들 산이가 꿈꾼 세상을 지키겠소.',
      cutsceneLine: '부서진 나무 뒤주 너머로, 억눌렸던 무인 세자의 검기가 밤하늘을 가른다.',
      bio: '영조의 아들이자 정조의 아버지. 뛰어난 무예와 예술적 감각을 지녔으나 당쟁과 부왕과의 갈등 속에 임오화변으로 뒤주에서 생을 마감했다. 시공을 넘어 무인의 기개를 되찾았다.',
      chron: [[1735, '출생'], [1749, '대리청정 시작'], [1762, '임오화변으로 향년 28세에 사망']]
    },
    {
      id: 'sohyeon', n: '소현세자', realName: '이왕', hj: '昭顯世子', title: '비운의 개혁 세자',
      era: '조선', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: '서학 역관 · 북경 상인', trueJob: '조선 소현세자',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: '아담 샬의 천구의', desc: '해외 교역 이익 +35%, 서양·근대 기술 연구 기간 -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: '의주와 한양 장터에 서양 천문서와 세계지도를 들고 다니는 젊은 역관이 있다.',
      rumor: '의주 장터에 북경에서 서양 신부에게 천문학을 배워 왔다는 역관이 있소. 장사 수완도 천재급이오.',
      quote: '오랑캐라 욕만 할 때가 아니오. 서양의 과학으로 조선을 100년 앞당겨야 하오!',
      cutsceneLine: '황동 천구의가 회전하며, 닫혀 있던 조선 개혁의 문이 다시 열린다.',
      bio: '인조의 장남. 병자호란 뒤 청나라 심양 볼모 시절 대농장을 경영해 조선 포로를 구했고, 아담 샬 신부에게 서양 과학을 배웠다. 귀국 직후 의문사한 한을 안고 시간여행자와 손을 잡는다.',
      chron: [[1612, '출생'], [1637, '병자호란 후 심양 볼모 생활 시작'], [1644, '북경에서 아담 샬과 교류'], [1645, '귀국 두 달 만에 급서']]
    },
    {
      id: 'yisunsin', n: '이순신', realName: '이순신', hj: '李舜臣', title: '충무공 · 바다의 군신',
      era: '조선', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: '이순신',
      cities: ['suncheon', 'naju'], disguiseJob: '전라좌수사 · 조선소 도편수', trueJob: '삼도수군통제사',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: '학익진 · 거북선', desc: '해전 전투력 +50%, 전함 건조비 -30%, 군량 소모 -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: '순천 나루와 관아에서 거북선 도면을 점검하는 강직한 무장이 있다.',
      rumor: '순천 포구에 철갑을 두른 기이한 전함을 짓는 장수가 있소. 백성들이 하늘처럼 따른다더군.',
      quote: '신에게는 아직 열두 척의 배가 있사옵니다. 죽고자 하면 살 것이요, 살고자 하면 죽을 것입니다.',
      cutsceneLine: '남해의 거친 파도를 가르며 학의 날개처럼 펼쳐진 함대 위로 북소리가 울린다.',
      bio: '임진왜란 당시 23전 23승의 불패 신화를 세운 성웅. 옥포·한산도·명량·노량에서 왜 수군을 격멸해 나라를 지켰으며, 거북선 건조와 둔전 경영으로 자립 국방을 이뤘다.',
      chron: [[1545, '한양 출생'], [1591, '전라좌수사 부임'], [1592, '옥포·한산도 대첩'], [1597, '명량 해전 13척 대승'], [1598, '노량 해전 전사']]
    },
    {
      id: 'nami', n: '남이', realName: '남이', hj: '南怡', title: '백두산의 청년 명장',
      era: '조선', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: '북방 청년 장교', trueJob: '조선 병조판서',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: '북정가의 기개', desc: '북방·만주 전투 공격력 +30%, 반란 토벌 보상 1.5배' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: '경성과 회령 주막에서 백두산 시를 읊는 기개 넘치는 청년 무사가 있다.',
      rumor: '회령 주막에 스물여섯 나이에 여진 수십을 단숨에 베고 시를 읊는 젊은 장수가 나타났소.',
      quote: '백두산 돌은 칼을 갈아 다 없애고, 두만강 물은 말에게 먹여 다 없애리라!',
      cutsceneLine: '북풍 속에 백두산 정기를 품은 청년 장수의 장검이 번쩍인다.',
      bio: '열일곱에 무과 장원, 스물여섯에 병조판서에 올라 이시애의 난과 건주여진을 평정한 천재 무장. 유자광의 무고로 스물여덟에 요절한 한을 풀고 다시 북방을 향한다.',
      chron: [[1441, '출생'], [1457, '17세 무과 장원 급제'], [1467, '이시애의 난 및 건주여진 토벌'], [1468, '역모 무고로 28세에 처형']]
    },
    {
      id: 'kimdeokryeong', n: '김덕령', realName: '김덕령', hj: '金德齡', title: '충장공 · 무등산의 비장',
      era: '조선', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: '무등산 호랑이 사냥꾼', trueJob: '호남 충용장 의병장',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: '석저촌의 비장', desc: '의병 모집비 -40% · 모집량 +50%, 산악 전투력 +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: '광주 사냥터에 맨손으로 산호랑이를 잡는 괴력의 청년이 산다.',
      rumor: '광주 무등산에 백 근 철퇴를 지팡이처럼 휘두르는 호랑이 사냥꾼이 있소. 왜군도 이름만 듣고 떤다오.',
      quote: '조정이 나를 의심해도 백성이 부르면 달려갈 뿐! 호남의 의병이여, 나를 따르라!',
      cutsceneLine: '무등산 골짜기를 울리는 포효와 함께 날개 달린 의병장이 내려선다.',
      bio: '광주 무등산 출신의 전설적 의병장. 신출귀몰한 무예로 왜군의 간담을 서늘하게 했으나 이몽학의 난 연루 누명으로 스물아홉에 옥사했다.',
      chron: [[1567, '광주 출생'], [1593, '의병 봉기, 선조로부터 충용장 칭호 수여'], [1596, '무고로 투옥되어 옥사']]
    },
    {
      id: 'imkyeongeop', n: '임경업', realName: '임경업', hj: '林慶業', title: '충민공 · 백마산성의 호랑이',
      era: '조선', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: '임경업',
      cities: ['uiju', 'ganggye'], disguiseJob: '의주 부윤 · 서북 호위대장', trueJob: '백마산성 수성장',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: '백마산성 철벽', desc: '수성 방어력 +45%, 청·여진 전투력 +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: '의주 관아와 성벽 위에서 북쪽을 경계하는 강인한 무장이 있다.',
      rumor: '의주 백마산성의 임 장군 앞에서는 청나라 십만 대군도 감히 성을 못 치고 돌아간다더군.',
      quote: '내가 살아 숨 쉬는 한, 적병 단 한 놈도 이 성문을 넘지 못할 것이오!',
      cutsceneLine: '압록강 칼바람 속, 청나라 대군마저 피해 간 백마산성의 수호자가 우뚝 선다.',
      bio: '병자호란 당시 의주 백마산성을 철통같이 지켜 청군이 우회하게 만든 명장. 청 태종 앞에서도 굴하지 않았으나 귀국 후 김자점의 모함으로 옥사했다.',
      chron: [[1594, '충주 출생'], [1633, '의주 백마산성 축성'], [1636, '병자호란 시 백마산성 사수'], [1646, '모함으로 옥사']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: '태조 이성계', realName: '이성계', hj: '太祖', title: '조선 개국 신궁',
      era: '조선', reign: '1392~1398', roleType: 'drifter_king', kingName: '태조',
      cities: ['hamheung', 'jeonju'], disguiseJob: '함흥 명궁 사냥꾼', trueJob: '조선 제1대 국왕 태조',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: '백발백중 신궁', desc: '궁병·기병 전투력 +30%, 왜구·여진전 승리 보너스' },
      synergy: ['taejong'], unlockFr: 30,
      hint: '함흥 사냥터에 백 보 밖 솔방울을 꿰뚫는 백발의 명궁이 있다.',
      rumor: '함흥에 활 한 발로 왜구 장수의 투구 끈을 끊어 버린다는 노장수가 나타났소.',
      quote: '활시위를 당길 때 마음이 흔들리면 나라도 흔들리는 법. 새 시대를 열겠는가?',
      cutsceneLine: '황산대첩의 신궁이자 조선을 연 창업 군주가 활시위를 당긴다.',
      bio: '고려 말 홍건적·왜구·여진을 격파하고 위화도 회군으로 조선을 개국한 제1대 국왕.',
      chron: [[1380, '황산대첩 대승'], [1388, '위화도 회군'], [1392, '조선 건국']]
    },
    {
      id: 'jeongjong', n: '정종', realName: '이방과', hj: '定宗', title: '격구의 호걸 군주',
      era: '조선', reign: '1398~1400', roleType: 'drifter_king', kingName: '정종',
      cities: ['gaeseong'], disguiseJob: '개성 격구 사범', trueJob: '조선 제2대 국왕 정종',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: '유연한 중재', desc: '가신 충성도 하락 방지, 기병 훈련 속도 +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: '개성 마당에서 말 타고 격구를 즐기는 호탕한 무인이 있다.',
      rumor: '개성에서 격구를 귀신같이 치며 사람들을 웃기는 호탕한 양반이 있소.',
      quote: '권력에 눈이 멀면 형제도 잃는 법. 한 걸음 물러서니 천하가 편하구려.',
      cutsceneLine: '피바람을 피해 개성의 평온을 택한 2대 국왕이 호탕하게 웃는다.',
      bio: '왜구 토벌에 공을 세운 맹장이었으나 왕자의 난 이후 동생 태종에게 왕위를 넘기고 천수를 누린 제2대 국왕.',
      chron: [[1398, '조선 제2대 국왕 즉위'], [1399, '개경 환도'], [1400, '태종에게 양위']]
    },
    {
      id: 'taejong', n: '태종 이방원', realName: '이방원', hj: '太宗', title: '철혈의 군주',
      era: '조선', reign: '1400~1418', roleType: 'drifter_king', kingName: '태종',
      cities: ['hanyang', 'gaeseong'], disguiseJob: '철혈 검객 · 막후 모사', trueJob: '조선 제3대 국왕 태종',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: '철혈 왕권', desc: '반란·세도가 진압 +40%, 세금 징수 효율 +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: '개성 선죽교 인근 주막이나 한양에서 서늘한 눈빛의 모사가 술을 마신다.',
      rumor: '개성 주막에서 "이런들 어떠하며 저런들 어떠하리"를 읊던 사내가 탐관오리 셋을 말 한마디로 얼어붙게 했소.',
      quote: '모든 악명과 피는 내가 짊어지겠다. 그대는 태평성대만 열어라!',
      cutsceneLine: '피 묻은 왕관의 무게를 홀로 견딘 철혈 군주 이방원이 눈을 뜬다.',
      bio: '두 차례 왕자의 난을 거쳐 사병 혁파·6조 직계제·호패법을 정비하며 조선 500년 통치 기틀을 확립한 제3대 국왕.',
      chron: [[1400, '조선 제3대 국왕 즉위'], [1401, '신문고 설치'], [1413, '호패법 실시'], [1418, '세종에게 양위']]
    },
    {
      id: 'sejong', n: '세종대왕', realName: '이도', hj: '世宗大王', title: '해동요순 · 성군',
      era: '조선', reign: '1418~1450', roleType: 'drifter_king', kingName: '세종',
      cities: ['hanyang'], disguiseJob: '집현전 은거 대유학자', trueJob: '조선 제4대 국왕 세종',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: '집현전과 훈민정음', desc: '전 분야 연구 속도 +40%, 도시 교육·민심 매달 상승' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: '한양 서원과 공방에서 새 글자와 천문 기구를 연구하는 온화한 대유학자가 있다.',
      rumor: '한양 서원에 노비 출신 장인과도 밤새 격의 없이 과학을 논하는 놀라운 학자가 있답니다.',
      quote: '그대의 지식이 어디서 왔든 상관없소. 굶주리고 글 모르는 백성을 살릴 수 있다면 함께합시다.',
      cutsceneLine: '집현전의 꺼지지 않는 등불 아래, 스물여덟 자의 빛을 연 성군이 미소 짓는다.',
      bio: '훈민정음 창제, 측우기·자격루 등 과학 혁신, 4군 6진 개척으로 조선 최고의 황금기를 이끈 제4대 국왕. 무력은 낮으나 지력·매력·제조·상업이 정점에 달한다.',
      chron: [[1418, '제4대 국왕 즉위'], [1434, '자격루·갑인자 완성'], [1443, '훈민정음 창제'], [1446, '훈민정음 반포']]
    },
    {
      id: 'munjong', n: '문종', realName: '이향', hj: '文宗', title: '화차의 설계자',
      era: '조선', reign: '1450~1452', roleType: 'drifter_king', kingName: '문종',
      cities: ['hanyang'], disguiseJob: '한양 화차 설계 장인', trueJob: '조선 제5대 국왕 문종',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: '문종 화차', desc: '공방 제조 효율 +35%, 화포·화차 위력 +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: '한양 공방에서 화차 도면을 그리며 기침하는 섬세한 장인이 있다.',
      rumor: '한양 공방에 화살 백 발을 한 번에 쏘는 수레를 설계하는 병약한 선비가 있소.',
      quote: '몸이 허락하는 날까지 백성과 아들을 지킬 방패를 설계하겠소.',
      cutsceneLine: '정교한 화차 설계도 위로, 짧지만 찬란했던 제5대 국왕의 지성이 빛난다.',
      bio: '세종의 장남으로 측우기와 문종 화차 개발, 동국병감 편찬을 주도한 천재적 군주였으나 병약해 단명했다.',
      chron: [[1442, '세자 시절 측우기 발명 주도'], [1450, '제5대 국왕 즉위'], [1451, '화차 제작 및 고려사 완성']]
    },
    {
      id: 'danjong', n: '단종', realName: '이홍위', hj: '端宗', title: '비운의 어린 임금',
      era: '조선', reign: '1452~1455', roleType: 'prince', kingName: '단종',
      cities: ['wonju'], disguiseJob: '청령포의 어린 선비', trueJob: '조선 제6대 국왕 단종',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: '청령포의 맑은 넋', desc: '민심 회복 +50%, 가신 충성도 매달 +3, 반란 방지' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: '원주 강변에서 달밤마다 피리를 불며 두견새 시를 읊는 소년 선비가 있다.',
      rumor: '원주 강가에서 열일곱쯤 된 귀공자가 서글픈 시를 읊는데, 듣는 이마다 눈물을 쏟는다오.',
      quote: '이번에는 누구의 꼭두각시도 되지 않고, 백성 곁에서 당당히 살아가겠소.',
      cutsceneLine: '달빛 어린 청령포 물안개 속에서 맑은 눈빛의 어린 임금이 걸어 나온다.',
      bio: '열두 살에 즉위했으나 계유정난으로 숙부 세조에게 왕위를 잃고 영월에서 열일곱에 사약을 받은 제6대 국왕.',
      chron: [[1452, '12세로 제6대 국왕 즉위'], [1453, '계유정난'], [1455, '상왕으로 물러남'], [1457, '영월 청령포에서 사사']]
    },
    {
      id: 'sejo', n: '세조', realName: '이유', hj: '世祖', title: '수양대군 · 강권의 군주',
      era: '조선', reign: '1455~1468', roleType: 'drifter_king', kingName: '세조',
      cities: ['chungju', 'hanyang'], disguiseJob: '산사 순례 무인', trueJob: '조선 제7대 국왕 세조',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: '직전법과 6조 직계', desc: '군사 훈련·징병 속도 +25%, 중앙 통치력 강화' },
      synergy: ['danjong'], unlockFr: 30,
      hint: '충주 산사와 주막을 오가며 병서를 정리하는 위압적인 무인이 있다.',
      rumor: '충주 산사에 온몸에 상처가 있으나 장수 수십을 호령할 기세를 뿜는 사내가 머무오.',
      quote: '내가 왕이 될 상인가? ...아니, 지금은 그대와 함께 법과 군기를 세울 뿐이오.',
      cutsceneLine: '계유의 피바람을 딛고 선 수양대군이 무거운 참회와 야망을 품고 나타난다.',
      bio: '계유정난으로 즉위해 6조 직계제 부활, 직전법 시행, 경국대전 편찬 착수 등 강력한 왕권을 구축한 제7대 국왕.',
      chron: [[1453, '계유정난'], [1455, '제7대 국왕 즉위'], [1460, '경국대전 편찬 착수'], [1467, '이시애의 난 진압']]
    },
    {
      id: 'yejong', n: '예종', realName: '이황', hj: '睿宗', title: '14개월의 젊은 왕',
      era: '조선', reign: '1468~1469', roleType: 'drifter_king', kingName: '예종',
      cities: ['hanyang'], disguiseJob: '한양 법전 교정관', trueJob: '조선 제8대 국왕 예종',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: '법전 정비', desc: '도시 치안·질서 관리 비용 -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: '한양 서원에서 밤새 경국대전 조문을 교정하는 젊은 선비가 있다.',
      rumor: '한양 서원에 남이 장군 사건을 두고 밤새 번민하며 법전을 고치는 젊은 관원이 있소.',
      quote: '짧은 치세에 남긴 오점을 바로잡고, 억울한 충신이 없게 하겠소.',
      cutsceneLine: '경국대전의 마지막 장을 넘기며 젊은 제8대 국왕이 결의를 다진다.',
      bio: '경국대전 완성을 목전에 두고 재위 14개월 만에 스무 살로 승하한 제8대 국왕.',
      chron: [[1468, '제8대 국왕 즉위'], [1469, '경국대전 완성 직전 승하']]
    },
    {
      id: 'seongjong', n: '성종', realName: '이혈', hj: '成宗', title: '경국대전의 완성자',
      era: '조선', reign: '1469~1494', roleType: 'drifter_king', kingName: '성종',
      cities: ['hanyang'], disguiseJob: '홍문관 대선비', trueJob: '조선 제9대 국왕 성종',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: '경국대전 반포', desc: '모든 도시 내정 개발 효율 +25%, 교육 상승' },
      synergy: [], unlockFr: 25,
      hint: '한양 서원과 관아에서 법전과 인쇄술을 논하는 단정한 선비가 있다.',
      rumor: '한양 홍문관 터 근처에 법도와 학문에 통달한 젊은 대선비가 나타났소.',
      quote: '법이 바로 서고 선비가 바른말을 할 때 나라는 비로소 백 년을 갑니다.',
      cutsceneLine: '조선 통치의 뼈대인 경국대전을 품에 안고 수성(守成)의 명군이 나선다.',
      bio: '경국대전을 최종 반포하고 홍문관 설치와 사림 등용으로 조선의 제도·문화를 완성한 제9대 국왕.',
      chron: [[1469, '제9대 국왕 즉위'], [1485, '경국대전 최종 반포']]
    },
    {
      id: 'yeonsan', n: '연산군', realName: '이융', hj: '燕山君', title: '광기의 풍류객',
      era: '조선', reign: '1494~1506', roleType: 'drifter_king', kingName: '연산군',
      cities: ['ganghwa'], disguiseJob: '강화도 광기의 풍류객', trueJob: '조선 제10대 국왕 연산군',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: '금단의 풍류', desc: '공연장·문화 수익 +40%, 암흑가 위압 보너스' },
      synergy: [], unlockFr: 30,
      hint: '강화도 주막에서 붉은 술잔을 기울이며 격정적인 시를 읊는 사내가 있다.',
      rumor: '강화도 주막에 시를 기가 막히게 짓지만 기분이 틀어지면 상을 엎는 귀공자가 있소.',
      quote: '어머니의 피눈물을 갚으려다 세상 모두를 적으로 돌렸지... 너는 나를 버리지 않을 텐가?',
      cutsceneLine: '흩날리는 붉은 꽃잎과 광기 어린 시구 속에 비극의 폭군이 모습을 드러낸다.',
      bio: '무오·갑자사화와 폭정으로 중종반정에 의해 폐위된 제10대 국왕. 예술과 시문에 뛰어났으나 깊은 상처로 폭주했다.',
      chron: [[1494, '제10대 국왕 즉위'], [1498, '무오사화'], [1504, '갑자사화'], [1506, '중종반정으로 폐위']]
    },
    {
      id: 'jungjong', n: '중종', realName: '이역', hj: '中宗', title: '고뇌하는 개혁 군주',
      era: '조선', reign: '1506~1544', roleType: 'drifter_king', kingName: '중종',
      cities: ['hanyang'], disguiseJob: '한양 중도 관료', trueJob: '조선 제11대 국왕 중종',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: '현량과 천거', desc: '주막·고을 우수 인재 출현율 및 등용 성공률 +20%' },
      synergy: [], unlockFr: 25,
      hint: '한양 관아 앞에서 개혁과 안정 사이를 고뇌하는 중년 선비가 있다.',
      rumor: '한양에 조광조의 개혁을 아쉬워하며 인재를 찾는 신중한 양반이 있소.',
      quote: '급진 개혁은 피를 부르고, 안주는 부패를 부르오. 그대라면 균형을 잡을 수 있겠소?',
      cutsceneLine: '훈구와 사림의 격랑 속에서 중용의 길을 찾던 제11대 국왕이 다가온다.',
      bio: '중종반정으로 즉위해 조광조와 현량과·소격서 혁파 등 개혁을 시도한 제11대 국왕.',
      chron: [[1506, '중종반정으로 즉위'], [1519, '기묘사화']]
    },
    {
      id: 'injong', n: '인종', realName: '이호', hj: '仁宗', title: '8개월의 봄날',
      era: '조선', reign: '1544~1545', roleType: 'drifter_king', kingName: '인종',
      cities: ['hanyang'], disguiseJob: '한양 약방의 효자 선비', trueJob: '조선 제12대 국왕 인종',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: '어진 봄바람', desc: '의원·약방 위생 효과 +40%, 민심 자연 회복 증가' },
      synergy: [], unlockFr: 25,
      hint: '한양 약방에서 가난한 병자들을 대신 약값 내주는 어진 선비가 있다.',
      rumor: '한양 약방에 제 몸도 약하면서 가난한 백성 약값을 다 대주는 천사 같은 선비가 있소.',
      quote: '단 여덟 달뿐이었던 봄날을, 이제 그대와 함께 길게 이어 보고 싶소.',
      cutsceneLine: '따스한 봄바람과 함께 백성을 아끼던 어진 제12대 국왕이 미소 짓는다.',
      bio: '성품이 어질고 효성이 지극해 사림의 큰 기대를 받았으나 재위 8개월 만에 요절한 제12대 국왕.',
      chron: [[1544, '제12대 국왕 즉위'], [1545, '재위 8개월 만에 승하']]
    },
    {
      id: 'myeongjong', n: '명종', realName: '이환', hj: '明宗', title: '폭풍 속의 군주',
      era: '조선', reign: '1545~1567', roleType: 'drifter_king', kingName: '명종',
      cities: ['haeju'], disguiseJob: '황해도 암행 순찰관', trueJob: '조선 제13대 국왕 명종',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: '황해도 치안 숙정', desc: '도적·산적 출현 감소, 치안 투자 효과 +30%' },
      synergy: [], unlockFr: 25,
      hint: '해주 장터에서 백성들의 원성을 몰래 적고 다니는 젊은 선비가 있다.',
      rumor: '해주에 임꺽정 소문을 캐며 탐관오리 장부를 뒤지는 깐깐한 선비가 나타났소.',
      quote: '외척의 그늘에서 벗어나 이제야 내 눈으로 백성의 눈물을 보게 되었소.',
      cutsceneLine: '수렴청정의 그늘을 걷어내고 스스로 일어선 제13대 국왕이 나선다.',
      bio: '문정왕후 섭정과 을사사화, 임꺽정의 난 등 혼란기를 겪으며 친정을 모색한 제13대 국왕.',
      chron: [[1545, '제13대 국왕 즉위, 을사사화'], [1555, '을묘왜변, 비변사 상설화'], [1559, '임꺽정의 난']]
    },
    {
      id: 'seonjo', n: '선조', realName: '이연', hj: '宣祖', title: '난세의 인재 감별사',
      era: '조선', reign: '1567~1608', roleType: 'drifter_king', kingName: '선조',
      cities: ['uiju', 'hanyang'], disguiseJob: '의주 피란 학자', trueJob: '조선 제14대 국왕 선조',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: '인재 발탁안', desc: '인재 등용 비용·난이도 -25%, 외교 사절 효율 +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: '의주 나루터에서 남쪽을 걱정스레 바라보는 예민한 학자가 있다.',
      rumor: '의주 주막에 사람 재주 하나는 귀신같이 알아보면서도 의심이 많은 양반이 있소.',
      quote: '이번에는 의주로 도망치지 않겠소. 그대가 앞장선다면 내가 천하의 인재를 모아 주리다.',
      cutsceneLine: '압록강 안개 속에서 난세의 인재들을 불러 모으던 제14대 국왕이 고개를 든다.',
      bio: '방계 최초의 국왕으로 이순신·류성룡·허준 등 당대 최고 인재들을 발탁했으나 임진왜란과 당쟁의 시련을 겪었다.',
      chron: [[1567, '제14대 국왕 즉위'], [1592, '임진왜란 발발 및 의주 파천'], [1598, '왜란 종결']]
    },
    {
      id: 'gwanghae', n: '광해군', realName: '이혼', hj: '光海君', title: '실리 중립 외교관',
      era: '조선', reign: '1608~1623', roleType: 'drifter_king', kingName: '광해군',
      cities: ['jeju', 'ganghwa'], disguiseJob: '제주 유배 외교관', trueJob: '조선 제15대 국왕 광해군',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: '실리 중립 외교', desc: '외교 비용 -30%, 대동법 교역 수익 +25%, 전후 복구 속도 2배' },
      synergy: [], unlockFr: 30,
      hint: '제주 포구에서 바다 건너 명·후금·일본 정세를 논하는 예리한 유배객이 있다.',
      rumor: '제주에 명나라와 후금 사이에서 나라 살릴 계책을 꿰뚫고 있는 기인이 유배 와 있소.',
      quote: '명분으로 백성이 배부른가? 살아남는 것이 곧 최고의 대의요!',
      cutsceneLine: '거친 제주 바닷바람을 맞으며 시대를 앞서간 실리 외교 군주가 눈빛을 번뜩인다.',
      bio: '대동법 시행, 동의보감 간행, 명·후금 사이 중립 외교로 전후 조선을 재건했으나 인조반정으로 폐위된 제15대 국왕.',
      chron: [[1608, '제15대 국왕 즉위, 경기도 대동법 시행'], [1613, '동의보감 간행'], [1619, '강홍립 파병 및 중립 외교'], [1623, '인조반정으로 폐위']]
    },
    {
      id: 'injo', n: '인조', realName: '이종', hj: '仁祖', title: '남한산성의 고뇌',
      era: '조선', reign: '1623~1649', roleType: 'drifter_king', kingName: '인조',
      cities: ['ganghwa', 'hanyang'], disguiseJob: '남한산성 순찰 선비', trueJob: '조선 제16대 국왕 인조',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: '성곽 보수령', desc: '성벽 건설·보수 비용 -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: '강화도 성벽을 서성이며 북쪽을 경계하는 수심 깊은 양반이 있다.',
      rumor: '강화도에서 "다시는 삼전도의 치욕을 겪지 않겠다"며 성벽을 살피는 양반이 있더군.',
      quote: '소현의 말이 옳았을지도 모르오... 이번엔 부디 나라를 지킬 힘을 길러 주시오.',
      cutsceneLine: '눈 덮인 남한산성의 한기를 뚫고 제16대 국왕이 다시 결의를 다진다.',
      bio: '인조반정으로 즉위했으나 이괄의 난과 정묘·병자호란의 시련을 겪은 제16대 국왕.',
      chron: [[1623, '인조반정으로 즉위'], [1627, '정묘호란'], [1636, '병자호란']]
    },
    {
      id: 'hyojong', n: '효종', realName: '이호', hj: '孝宗', title: '북벌의 조총 군주',
      era: '조선', reign: '1649~1659', roleType: 'drifter_king', kingName: '효종',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: '어영청 조총 교관', trueJob: '조선 제17대 국왕 효종',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: '어영청 북벌군', desc: '조총·소총 부대 화력 +25%, 북방 원정 사기 상승' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: '평양 병영과 주막에서 정예 조총병을 키우는 건장한 교관이 있다.',
      rumor: '평양에 조총 사격을 귀신같이 가르치는 건장한 무관이 있소. 북쪽을 치겠다고 벼른다더군.',
      quote: '심양의 설움을 잊지 않았소! 정예 조총군으로 북방의 기상을 되찾읍시다!',
      cutsceneLine: '화약 연기 자욱한 연병장 너머, 북벌의 꿈을 품은 제17대 국왕이 호령한다.',
      bio: '심양 볼모 시절의 설움을 딛고 어영청을 육성해 북벌을 준비하고 나선정벌에서 승리한 제17대 국왕.',
      chron: [[1649, '제17대 국왕 즉위'], [1654, '1차 나선정벌 승리'], [1658, '2차 나선정벌 승리']]
    },
    {
      id: 'hyeonjong', n: '현종', realName: '이연', hj: '顯宗', title: '대기근의 구휼 군주',
      era: '조선', reign: '1659~1674', roleType: 'drifter_king', kingName: '현종',
      cities: ['hanyang', 'cheongju'], disguiseJob: '경신대기근 구휼관', trueJob: '조선 제18대 국왕 현종',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: '진휼청 구휼', desc: '가뭄·기근 피해 -50%, 농업·인구 회복 속도 2배' },
      synergy: [], unlockFr: 25,
      hint: '한양이나 청주 시장에서 굶주린 백성에게 곡식을 나눠 주는 관원이 있다.',
      rumor: '청주 장터에 창고를 열어 굶주린 백성을 먹여 살리는 어진 구휼관이 있소.',
      quote: '백성이 굶어 죽는다면 예송 논쟁이 무슨 소용이오! 구황작물부터 심읍시다.',
      cutsceneLine: '가뭄 든 들판에 단비처럼 곡식을 나누던 제18대 국왕이 다가온다.',
      bio: '예송논쟁과 조선 최악의 경신대기근 속에서 백성 구휼과 대동법 확대에 힘쓴 제18대 국왕.',
      chron: [[1659, '제18대 국왕 즉위'], [1670, '경신대기근 구휼 지휘']]
    },
    {
      id: 'sukjong', n: '숙종', realName: '이순', hj: '肅宗', title: '상평통보의 승부사',
      era: '조선', reign: '1674~1720', roleType: 'drifter_king', kingName: '숙종',
      cities: ['dongnae', 'hanyang'], disguiseJob: '상평통보 화폐상', trueJob: '조선 제19대 국왕 숙종',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: '상평통보 유통', desc: '모든 점포·장터 수익 +30%, 무역 차익 +20%' },
      synergy: [], unlockFr: 30,
      hint: '동래와 한양 장터에서 엽전 유통과 울릉도 수호를 논하는 대거상이 있다.',
      rumor: '동래 장터에 상평통보 한 꿰미로 팔도 물가를 쥐락펴락하는 대거상이 나타났소.',
      quote: '돈이 돌아야 나라가 살고, 국경에 비석을 세워야 영토가 지어지는 법이오!',
      cutsceneLine: '상평통보의 맑은 동전 소리와 함께 강력한 왕권의 제19대 국왕이 나선다.',
      bio: '환국 정치로 강력한 왕권을 행사하고 상평통보 전국 유통, 백두산정계비 건립, 안용복의 울릉도 수호를 이끈 제19대 국왕.',
      chron: [[1674, '제19대 국왕 즉위'], [1678, '상평통보 전국 유통'], [1712, '백두산정계비 건립']]
    },
    {
      id: 'gyeongjong', n: '경종', realName: '이윤', hj: '景宗', title: '온화한 서예 군주',
      era: '조선', reign: '1720~1724', roleType: 'drifter_king', kingName: '경종',
      cities: ['hanyang'], disguiseJob: '한양 약방 서예가', trueJob: '조선 제20대 국왕 경종',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: '온화한 덕치', desc: '가신 간 갈등 완화, 문화·서화 공방 수익 +25%' },
      synergy: [], unlockFr: 25,
      hint: '한양 약방 옆에서 묵묵히 붓글씨를 쓰는 온화한 선비가 있다.',
      rumor: '한양 약방에 몸은 약해도 글씨와 인품이 옥처럼 맑은 선비가 머무오.',
      quote: '당쟁의 칼날 대신, 따뜻한 약 한 첩과 글씨로 마음을 달래고 싶구려.',
      cutsceneLine: '고요한 먹향과 함께 격랑 속에서도 온화함을 지킨 제20대 국왕이 인사한다.',
      bio: '장희빈의 아들로 병약함과 신임사화의 소용돌이 속에서도 온화한 성품을 지킨 제20대 국왕.',
      chron: [[1720, '제20대 국왕 즉위'], [1724, '승하']]
    },
    {
      id: 'yeongjo', n: '영조', realName: '이금', hj: '英祖', title: '탕평과 균역의 노군주',
      era: '조선', reign: '1724~1776', roleType: 'drifter_king', kingName: '영조',
      cities: ['hanyang'], disguiseJob: '청계천 준설 감독관', trueJob: '조선 제21대 국왕 영조',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: '탕평책 · 균역법', desc: '토목·도로·하수 공사비 -35%, 세수 안정 및 민심 상승' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: '한양 청계천 물길을 직접 측량하며 인부들을 독려하는 깐깐한 노인이 있다.',
      rumor: '한양 개천가에서 군포를 반으로 줄이고 물길을 뚫어야 한다며 호통치는 노감독관이 있소.',
      quote: '52년을 다스리며 백성을 먹여 살렸건만... 내 아들 선이에게만은 아비 노릇을 못 했구나.',
      cutsceneLine: '청계천의 새 물길 위로, 조선 최장 재위 중흥 군주 영조가 지팡이를 짚고 선다.',
      bio: '52년간 재위하며 탕평책·균역법·청계천 준설로 조선 중흥을 이끌었으나 사도세자의 비극을 남긴 제21대 국왕.',
      chron: [[1724, '제21대 국왕 즉위'], [1750, '균역법 시행'], [1760, '청계천 준설 완료']]
    },
    {
      id: 'jeongjo', n: '정조', realName: '이산', hj: '正祖', title: '개혁 군주 · 화성의 설계자',
      era: '조선', reign: '1776~1800', roleType: 'drifter_king', kingName: '정조',
      cities: ['suwon', 'hanyang'], disguiseJob: '수원 화성 도편수 · 규장각 학사', trueJob: '조선 제22대 국왕 정조',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: '신해통공 · 화성 축조', desc: '건설비 -25%, 상업 수익 +25%, 궁병 명중·위력 +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: '수원 성터에서 거중기 도면을 펼치고 활시위를 점검하는 기품 있는 도편수가 있다.',
      rumor: '수원에 거중기로 성을 쌓고 상인들에게 자유 장사를 열어 주자는 기이한 도편수가 나타났소.',
      quote: '나는 사도세자의 아들이다! 신분이 아닌 실력으로 조선의 새 아침을 열겠다!',
      cutsceneLine: '수원 화성의 장대한 성벽 위로 개혁 군주 정조의 결연한 음성이 울려 퍼진다.',
      bio: '규장각 설치, 신해통공, 수원 화성 축조, 장용영 창설로 조선 후기 문예부흥기를 이끈 제22대 국왕. 상업과 제조, 학문에 모두 정통하다.',
      chron: [[1776, '제22대 국왕 즉위, 규장각 설치'], [1791, '신해통공 단행'], [1796, '수원 화성 완공']]
    },
    {
      id: 'sunjo', n: '순조', realName: '이공', hj: '純祖', title: '공노비 해방의 군주',
      era: '조선', reign: '1800~1834', roleType: 'drifter_king', kingName: '순조',
      cities: ['jeongju', 'hanyang'], disguiseJob: '개혁 기록관 선비', trueJob: '조선 제23대 국왕 순조',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: '공노비 해방', desc: '도시 인구 자연 증가 +30%, 노동 수입 증가' },
      synergy: [], unlockFr: 25,
      hint: '정주와 한양에서 서북 차별과 세도정치를 한탄하는 젊은 선비가 있다.',
      rumor: '정주 장터에 공노비 문서를 불태우며 만민 평등을 외치는 젊은 선비가 있소.',
      quote: '세도가의 벽을 깨지 못한 한을, 이번에는 그대의 힘으로 풀어 보고 싶소.',
      cutsceneLine: '불타는 노비 문서의 재 너머로 제23대 국왕이 새로운 시대를 응시한다.',
      bio: '6만 6천 명의 공노비를 해방했으나 안동 김씨 세도정치와 홍경래의 난으로 고통받은 제23대 국왕.',
      chron: [[1800, '제23대 국왕 즉위'], [1801, '공노비 해방'], [1811, '홍경래의 난']]
    },
    {
      id: 'heonjong', n: '헌종', realName: '이환', hj: '憲宗', title: '낙선재의 예술 군주',
      era: '조선', reign: '1834~1849', roleType: 'drifter_king', kingName: '헌종',
      cities: ['hanyang'], disguiseJob: '낙선재 서책 수집가', trueJob: '조선 제24대 국왕 헌종',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: '낙선재 서고', desc: '서책·인쇄·문화 연구 비용 -30%' },
      synergy: [], unlockFr: 25,
      hint: '한양 서점에서 희귀 서책과 서화를 수집하는 단정한 청년 선비가 있다.',
      rumor: '한양 책방에 희귀 고서를 척척 감정해 내는 안목 높은 청년 귀공자가 자주 들르오.',
      quote: '세도정치의 그늘 속에서도 책과 예술의 불씨만큼은 꺼뜨리지 않았소.',
      cutsceneLine: '낙선재의 고서 향기 속에서 예술을 사랑한 젊은 제24대 국왕이 미소 짓는다.',
      bio: '여덟 살에 즉위해 세도정치 속에서도 서화와 학문에 깊은 조예를 보인 제24대 국왕.',
      chron: [[1834, '8세로 제24대 국왕 즉위'], [1847, '창덕궁 낙선재 건립']]
    },
    {
      id: 'cheoljong', n: '철종', realName: '이변', hj: '哲宗', title: '강화도령',
      era: '조선', reign: '1849~1863', roleType: 'drifter_king', kingName: '철종',
      cities: ['ganghwa'], disguiseJob: '강화도 나무꾼 · 농부', trueJob: '조선 제25대 국왕 철종',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: '강화도령의 쟁기', desc: '농업 생산량 +30%, 농민 민란 평화 해결 보너스' },
      synergy: [], unlockFr: 25,
      hint: '강화도 들판에서 소탈하게 쟁기질하고 나무를 패는 청년 농부가 있다.',
      rumor: '강화도에 농사도 목공도 솜씨가 일품인 데다 왕족 혈통이라는 소문이 도는 청년이 있소.',
      quote: '임금이 되어도 난 흙냄새와 백성 땀냄새가 제일 편하오. 농사부터 살립시다!',
      cutsceneLine: '강화도 들판의 구수한 흙냄새와 함께 백성의 벗 강화도령이 쟁기를 멘다.',
      bio: '강화도에서 농사를 짓다 열아홉에 왕이 되어 백성의 고단함을 누구보다 깊이 이해했던 제25대 국왕.',
      chron: [[1849, '제25대 국왕 즉위'], [1862, '임술농민봉기 및 삼정이정청 설치']]
    },
    {
      id: 'gojong', n: '고종', realName: '이명복', hj: '高宗', title: '대한제국 광무황제',
      era: '조선', reign: '1863~1907', roleType: 'drifter_king', kingName: '고종',
      cities: ['hanyang'], disguiseJob: '근대화 외교관 · 광무 개혁가', trueJob: '대한제국 초대 황제 고종',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: '광무개혁 · 근대화', desc: '전기·철도·근대 시설 건설비 -30%, 외교 교섭 +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: '한양에서 전차·전기·근대 외교 문서를 검토하는 중년 개혁가가 있다.',
      rumor: '한양 장터에 서양 전등과 철도를 들여와 자주 제국을 세우자고 역설하는 대감이 있소.',
      quote: '이번에는 열강에 휘둘리지 않고, 우리 손으로 당당한 근대 제국을 세우겠소!',
      cutsceneLine: '황금빛 대한제국 황룡포 자락과 함께 광무황제 고종이 새 시대를 연다.',
      bio: '열강의 침탈 속에서 대한제국을 선포하고 광무개혁과 근대 시설 도입, 헤이그 특사 파견으로 자주독립을 지키려 분투한 제26대 국왕이자 초대 황제.',
      chron: [[1863, '제26대 국왕 즉위'], [1897, '대한제국 선포 및 광무개혁'], [1907, '헤이그 특사 파견 및 강제 퇴위']]
    },
    {
      id: 'sunjong', n: '순종', realName: '이척', hj: '純宗', title: '대한제국 마지막 황제',
      era: '조선', reign: '1907~1910', roleType: 'drifter_king', kingName: '순종',
      cities: ['hanyang'], disguiseJob: '창덕궁의 마지막 기록자', trueJob: '대한제국 제2대 황제 순종',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: '역사를 되돌리는 어새', desc: '국가 위기 시 민심·독립 의지 +35%, 교육·문화 보너스' },
      synergy: ['gojong'], unlockFr: 25,
      hint: '한양 창덕궁 인근에서 조선의 역사를 지키기 위해 기록을 남기는 조용한 인물이 있다.',
      rumor: '한양 서책방에 "나라를 잃지 않는 새 역사를 보고 싶다"며 눈시울을 붉히는 귀인이 있소.',
      quote: '내가 다시 눈을 뜬 이곳에서는... 제발 국권을 빼앗기지 않는 조선이 되게 해 주시오.',
      cutsceneLine: '마지막 어새의 빛이 시간을 거슬러, 빼앗기지 않을 새로운 조선을 비춘다.',
      bio: '대한제국 마지막 황제로 망국의 아픔을 겪었으나, 시공의 교차로에서 되살아나 새로운 역사의 증인이 되려 한다.',
      chron: [[1907, '대한제국 제2대 황제 즉위'], [1910, '경술국치']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: '김만덕', realName: '김만덕', hj: '金萬德', title: '제주 구휼 대거상',
      era: '조선', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: '김만덕',
      cities: ['jeju', 'hanyang'], disguiseJob: '제주 객주 (여성 상인)', trueJob: '조선 최고의 거상',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: '제주 구휼 거상', desc: '무역·점포 수익 +40%, 기근 시 민심 급상승' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: '제주 포구에서 곡식 창고를 열어 백성을 먹여 살리는 여거상이 있다.',
      rumor: '제주에 전 재산을 털어 굶주린 백성을 살린 여거상 김만덕의 명성이 한양까지 자자하오.',
      quote: '재물은 쌓아 두는 것이 아니라, 굶주린 백성을 살릴 때 비로소 빛나는 법이오.',
      cutsceneLine: '제주 바닷바람 너머로, 천하의 상권을 쥐고 백성을 살린 대거상이 미소 짓는다.',
      bio: '제주도의 여성 거상으로 1795년 제주 대기근 때 전 재산으로 육지 쌀을 사들여 수많은 백성을 살렸으며, 정조의 부름을 받아 금강산을 유람했다.',
      chron: [[1739, '출생'], [1795, '제주 대기근 구휼'], [1796, '정조 알현 및 금강산 유람'], [1812, '사망']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: '논개', realName: '주논개', hj: '論介', title: '촉석루의 의녀',
      era: '조선', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: '논개',
      cities: ['jinju'], disguiseJob: '진주 관기', trueJob: '진주 의녀 논개',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: '가락지의 결의', desc: '왜군·침략군 상대 적장 사기 -30%, 기습 방어' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: '진주 촉석루 남강 가에서 열 손가락에 옥가락지를 낀 결연한 여인이 있다.',
      rumor: '진주 촉석루에 왜군 장수 앞에서도 눈 하나 깜짝 않는 기개 넘치는 여인이 있소.',
      quote: '두 손의 가락지를 꽉 쥐었소. 이 강물에 원수와 함께 빠져서라도 진주를 지키겠소.',
      cutsceneLine: '남강의 물안개와 열 개의 옥가락지가 빛나며, 진주의 의녀가 결의를 세운다.',
      bio: '임진왜란 제2차 진주성 전투 함락 뒤 촉석루에서 적장을 껴안고 남강에 투신해 절개를 지킨 진주의 의녀.',
      chron: [[1574, '장수 출생'], [1593, '진주성 촉석루 의거 순국']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: '남자현', realName: '남자현', hj: '南慈賢', title: '독립군의 어머니 · 혈서의 여장군',
      era: '근대', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: '남자현',
      cities: ['shenyang', 'andong'], disguiseJob: '만주 독립군 연락원', trueJob: '서로군정서 여장군',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: '혈서의 여장군', desc: '북방·독립군 전투력 +30%, 첩보·침투 +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: '안동과 심양에서 검은 두루마기를 두르고 독립군을 규합하는 강인한 여걸이 있다.',
      rumor: '만주와 안동을 오가며 손가락을 잘라 혈서를 쓰고 적진에 뛰어드는 여장군이 있답니다.',
      quote: '독립은 피로 쓰는 것! 내 손가락을 잘라 혈서로라도 세상에 외치리라!',
      cutsceneLine: '만주의 매서운 눈보라를 뚫고 독립군의 어머니 남자현이 총을 들어 올린다.',
      bio: '을미의병으로 남편을 잃은 뒤 만주로 망명해 서로군정서에서 무장 투쟁을 펼치고, 국제연맹 조사단에 혈서를 보낸 여성 독립운동가.',
      chron: [[1872, '안동 출생'], [1919, '만주 망명, 서로군정서 활동'], [1932, '국제연맹 조사단에 혈서 전달'], [1933, '하얼빈에서 순국']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: '유관순', realName: '유관순', hj: '柳寬順', title: '아우내의 불꽃',
      era: '근대', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: '유관순',
      cities: ['hanyang', 'cheongju'], disguiseJob: '이화학당 학생', trueJob: '3·1 운동의 불꽃 유관순',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: '대한독립 만세', desc: '민심·사기 회복 +50%, 의병·민중 모집량 2배' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: '한양과 청주 장터에서 태극기를 품고 독립의 뜻을 전하는 당찬 소녀가 있다.',
      rumor: '청주와 아우내 장터에 어린 나이에도 수천 백성의 마음을 울리는 소녀가 나타났소.',
      quote: '내 손톱이 빠져 나가고 다리가 부러져도, 나라를 잃은 고통만 하겠습니까!',
      cutsceneLine: '아우내 장터를 가득 메운 만세 함성 속에서 꺾이지 않는 불꽃이 타오른다.',
      bio: '이화학당 학생으로 3·1 운동에 참여한 뒤 고향 천안 아우내 장터 만세 시위를 주도하다 서대문 형무소에서 순국한 민족의 영웅.',
      chron: [[1902, '천안 출생'], [1916, '이화학당 입학'], [1919, '4월 1일 아우내 장터 만세 시위 주도'], [1920, '서대문 형무소에서 순국']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: '권기옥', realName: '권기옥', hj: '權基玉', title: '한국 최초 여성 비행사',
      era: '근대', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: '권기옥',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: '청년 독립운동가 · 비행사', trueJob: '창공의 독립군 권기옥',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: '창공의 독립군', desc: '공군·원거리 화력 +35%, 정찰 시야 2배' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: '평양과 한양 하늘을 올려다보며 비행기 설계도를 그리는 당찬 여성이 있다.',
      rumor: '평양에 비행기를 직접 몰아 하늘에서 적을 치겠다고 외치는 대담한 여성 비행사가 있소.',
      quote: '하늘 위에서 조국의 땅을 내려다보며, 반드시 자주독립의 날개를 펼치겠소!',
      cutsceneLine: '프로펠러 굉음과 흰 목도리가 휘날리며 한국 최초 여성 비행사가 창공을 가른다.',
      bio: '평양에서 3·1 운동에 참여한 뒤 중국 운남 육군항공학교를 졸업해 한국 최초의 여성 비행사가 되어 독립운동과 공군 창설에 헌신했다.',
      chron: [[1901, '평양 출생'], [1919, '평양 만세 운동 참여'], [1925, '중국 운남 육군항공학교 졸업'], [1988, '사망']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: '안중근', realName: '안중근', hj: '安重根', title: '하얼빈의 의거',
      era: '근대', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: '안중근',
      cities: ['haeju', 'haesamwi'], disguiseJob: '해주 청년 포수', trueJob: '대한의군 참모중장 안중근',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: '하얼빈의 총성', desc: '저격·원거리 명중 +40%, 적 장수 일기토 승률 +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: '해주 장터에서 사냥총을 메고 의병의 뜻을 품은 청년 포수가 있다.',
      rumor: '해주에 백발백중 총 솜씨로 이름난 청년이 있다 하오. 나라 걱정에 잠을 못 이룬다더군.',
      quote: '대한 독립의 소리가 천국에 들려오면, 나는 마땅히 춤을 추며 만세를 부를 것이다.',
      cutsceneLine: '하얼빈역 기적 소리 속에서 흔들림 없는 손끝이 역사의 방아쇠를 당긴다.',
      bio: '황해도 해주 출신 의병장. 연해주에서 대한의군을 이끌었고 1909년 하얼빈역에서 이토 히로부미를 저격한 뒤 뤼순 감옥에서 순국했다. 옥중에서 「동양평화론」을 썼다.',
      chron: [[1879, '해주 출생'], [1907, '연해주 망명, 의병 활동'], [1909, '하얼빈 의거'], [1910, '뤼순 감옥에서 순국']]
    },
    {
      id: 'kimgu', n: '김구', realName: '김구', hj: '金九', title: '백범 · 임시정부의 주석',
      era: '근대', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: '김구',
      cities: ['haeju', 'hanyang'], disguiseJob: '해주 동학 접주', trueJob: '대한민국 임시정부 주석 김구',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: '나의 소원', desc: '가신 충성도 하락 없음, 비밀 결사·첩보 효율 +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: '해주에서 동학 접주로 이름난 젊은이가 장정들을 모으고 있다.',
      rumor: '해주 팔봉 접주가 열아홉 나이에 수백 장정을 거느린다 하오. 기개가 범 같다더군.',
      quote: '나의 소원은 첫째도 독립이요, 둘째도 독립이요, 셋째도 우리나라의 완전한 자주독립이오.',
      cutsceneLine: '해주 산자락에 동학의 깃발이 오르고, 백범의 긴 여정이 시작된다.',
      bio: '황해도 해주 출신. 동학 접주로 활동한 뒤 독립운동에 투신해 대한민국 임시정부 주석이 되었고, 한인애국단을 조직해 이봉창·윤봉길 의거를 이끌었다.',
      chron: [[1876, '해주 출생'], [1894, '동학 농민 운동 참여(팔봉 접주)'], [1919, '상하이 임시정부 참여'], [1931, '한인애국단 조직'], [1940, '임시정부 주석']]
    },
    {
      id: 'yunbonggil', n: '윤봉길', realName: '윤봉길', hj: '尹奉吉', title: '매헌 · 훙커우의 의거',
      era: '근대', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: '윤봉길',
      cities: ['hongju', 'hanyang'], disguiseJob: '홍주 야학 선생', trueJob: '한인애국단 윤봉길',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: '도시락 폭탄', desc: '기습·폭약 피해 +50%, 농촌 계몽으로 고을 민심 +20' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: '홍주 고을에서 밤마다 농민들에게 글을 가르치는 청년이 있다.',
      rumor: '홍주에 야학을 열어 농사꾼들에게 글을 가르치는 청년이 있소. 눈빛이 예사롭지 않다더군.',
      quote: '장부가 집을 나가면 살아서 돌아오지 않는다.',
      cutsceneLine: '봄볕 가득한 공원, 물통 하나를 든 청년의 걸음이 역사를 바꾼다.',
      bio: '충청도 예산 출신. 고향에서 야학과 농민 계몽 운동을 하다 상하이로 건너가 한인애국단에 들어갔고, 1932년 훙커우 공원 의거로 순국했다.',
      chron: [[1908, '예산 출생'], [1926, '야학 열고 농촌 계몽'], [1931, '한인애국단 가입'], [1932, '훙커우 공원 의거, 순국']]
    },
    {
      id: 'hongbeomdo', n: '홍범도', realName: '홍범도', hj: '洪範圖', title: '날으는 홍범도 · 봉오동의 장군',
      era: '근대', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: '홍범도',
      cities: ['hoeryong', 'ganggye'], disguiseJob: '갑산 산포수', trueJob: '대한독립군 총사령관 홍범도',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: '봉오동 · 청산리', desc: '산악·매복 전투력 +40%, 포수(총병) 모집 2배' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: '북쪽 산골에서 호랑이도 잡는다는 산포수 대장이 포수들을 모으고 있다.',
      rumor: '갑산·삼수 산골에 축지법을 쓴다는 포수 대장이 있소. 왜군도 그 이름만 들으면 벌벌 떤다더군.',
      quote: '산은 우리 편이다. 골짜기마다 포수들이 기다리고 있다.',
      cutsceneLine: '봉오동 골짜기에 총성이 울리고, 산포수들의 매복이 적을 삼킨다.',
      bio: '평양 출신 산포수. 갑산·삼수에서 포수 의병을 일으켰고, 대한독립군 총사령관으로 1920년 봉오동 전투에서 일본군을 크게 이겼으며 청산리 전투에도 참여했다.',
      chron: [[1868, '평양 출생'], [1907, '갑산·삼수 포수 의병'], [1920, '봉오동 전투 대승 · 청산리 전투'], [1943, '카자흐스탄에서 사망']]
    }
  ];

  const HERO_BY_ID = Object.fromEntries(TIME_HEROES.map(h => [h.id, h]));
  window.TIME_HEROES = TIME_HEROES;
  window.HERO_BY_ID = HERO_BY_ID;

  /* ---------- 1-1. 3D 평상복(casual) + 전투복(battle) 돌려막기 기본 매핑 (오너 팩 1129 원문) ---------- */
  // 나머지 남성 인물 41명에도 3D 평상복(casual) + 전투복(battle) 돌려막기 기본 매핑 자동 부여
  TIME_HEROES.forEach(h => {
    if (h.model3d) return;
    const isKing = !!h.kingName || h.id === 'gongmin';
    const isAnc = h.roleType === 'ancient_hero';
    const isHeavy = h.st.str >= 85 || h.st.tac >= 90;
    h.model3d = {
      casual: h.id === 'gungye' ? 'base_m_monk' : isKing ? 'base_m_king' : 'base_m_scholar',
      battle: isAnc ? 'base_m_armor_anc' : 'base_m_armor_jos',
      topCol: isKing ? 0x9c2424 : 0x3b4d63,
      botCol: 0x2c241d,
      armorCol: isHeavy ? 0x6b2020 : 0x2e4a6b,
      headPart: h.id === 'gungye' ? 'eyepatch' : isKing ? 'ikseon' : isAnc ? 'jougwan' : 'dujung',
      weapon: h.id === 'taejo' || h.id === 'jeongjo' ? 'bow' : h.id === 'kimdeokryeong' ? 'mace' : 'sword',
      scale: h.st.str >= 96 ? [1.06, 1.06, 1.06] : h.age <= 20 ? [0.92, 0.93, 0.92] : [1.0, 1.0, 1.0]
    };
  });

  /* ---------- 2. 인연 시너지 정의 (9종: 원래 8 + 오너 팩 「구국의 여걸들」) ---------- */
  const HERO_SYNERGIES = [
    { id: 'syn_3gen', n: '삼대의 화해', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: '전 영지 민심 상승 + 행정·문화 +20%' },
    { id: 'syn_dad_son', n: '철혈과 성군', members: ['taejong', 'sejong'], need: 2, desc: '연구 속도 +20%, 치안·세금 +20%' },
    { id: 'syn_gyeyu', n: '계유의 속죄', members: ['danjong', 'sejo'], need: 2, desc: '두 인물의 충성도 항상 100 유지' },
    { id: 'syn_hwangsan', n: '황산벌을 넘어', members: ['gyebaek', 'kimyusin'], need: 2, desc: '전투 공격·방어 +15%' },
    { id: 'syn_north4', n: '북방의 사천왕', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: '북방·만주 전투력 +30%' },
    { id: 'syn_joseon4', n: '조선의 불패 명장', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: '수성·해전 전투력 +25%, 의병 모집 증가' },
    { id: 'syn_modern3', n: '100년 앞선 근대화', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: '근대 기술 연구 기간 -25%' },
    { id: 'syn_songak', n: '태봉과 고려의 꿈', members: ['gungye', 'gongmin'], need: 2, desc: '상업·첩보 효율 +30%' },
    { id: 'syn_heroines', n: '구국의 여걸들', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: '전 영지 민심 +25, 상업·의병 모집 +20%' },
    { id: 'syn_indep', n: '대한독립의 별', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: '의병 모집 2배, 전투 사기 +25%, 첩보 +30%' }
  ];
  window.HERO_SYNERGIES = HERO_SYNERGIES;

  /* ---------- 3. 회차 해금 판정: 5회차부터 (게임의 직업 회차 규칙과 같은 셈법 m.runs+1) · 테스트 모드는 바로 ---------- */
  const UNLOCK_RUN = 5, KINGS_RUN = 4;   // 1201 오너: 4회차 조선국왕전(옛 만세군웅) · 5회차 구국영웅전(옛 시공의 틈)
  const ERA_RUN = { allstar: KINGS_RUN, rift: UNLOCK_RUN };
  function runOpen(n) {
    try {
      if (typeof metaGet === 'function') { const m = metaGet(); if (m.all || (m.runs || 0) + 1 >= n) return true; }
      if (typeof ccCheat === 'function' && ccCheat()) return true;
      if (window.DEMO_DEV) return true;
    } catch (e) {}
    return false;
  }
  const eraOpen = id => runOpen(ERA_RUN[id] || 1);
  window.thEraOpen = eraOpen;
  function isHellUnlocked() {
    try {
      if (typeof metaGet === 'function') { const m = metaGet(); if (m.all || (m.runs || 0) + 1 >= UNLOCK_RUN) return true; }
      if (typeof ccCheat === 'function' && ccCheat()) return true;
      if (window.DEMO_DEV) return true; // 체험판은 회차·테스트 모드를 1회차로 고정 → 개발자 시험(Ctrl+Alt+Shift+`)만 연다
    } catch (e) {}
    return false;
  }
  window.isTimeHeroesUnlocked = isHellUnlocked;

  /* ---------- 3-1. 왕의 신분(조선 국왕 27 + 광개토·궁예·공민왕)은 가신 등용 불가. 세자·장수는 가능 ---------- */
  // 12/03 설계2 WEB-17: 조선국왕전 고르기 목록 = 표류 왕 26 + 단종(roleType 은 비극 왕족 prince 로 두고 여기서만 왕으로) = 27명
  const KING_PICK_EXTRA = new Set(['danjong']);
  const thKingPick = h => !!h && (h.roleType === 'drifter_king' || KING_PICK_EXTRA.has(h.id));
  window.thKingPick = thKingPick;
  // 12/03 설계2 WEB-03: 조선국왕전은 즉위한 왕으로 시작 — game.js becomeKing 과 같은 상태(국왕 권한·관직·조선 고을 = 내 영지)를 말·소리 없이 맞춘다
  const KING_START_RANK = 8;
  function kingStart1203() {
    G.king = true; G.kingYear = G.y; G.p.rank = KING_START_RANK; G.p.prof = 'king';
    if (G.wars) G.wars.joseon = false; G.rebel = false;
    for (const c of Object.values(G.cities || {})) if (c && c.owner === 'joseon') { c.owner = 'player'; try { if (typeof applyTech === 'function') applyTech(c); } catch (e) {} }
    try { if (G.cities.hanyang && G.cities.hanyang.owner === 'player') G.p.city = 'hanyang'; } catch (e) {}
  }
  const KING_IDS = new Set(TIME_HEROES.filter(h => h.roleType === 'drifter_king').map(h => h.id).concat(['gwanggaeto', 'gungye', 'gongmin']));
  const KING_NAMES = new Set(TIME_HEROES.filter(h => KING_IDS.has(h.id)).flatMap(h => [h.n, h.kingName].filter(Boolean)));
  const isKingHero = r => !!r && (KING_IDS.has(r.thId) || KING_NAMES.has(String(r.realN || r.n || '').replace(/\s*\(\?\)$/, '')));
  window.isTimeHeroKing = isKingHero;
  // 게임의 등용 처리(G.ret.push)는 thId 를 옮기지 않는다 → rid('th_<id>')로도 찾는다
  const retHas = id => !!(G && G.ret && G.ret.some(rt => rt.thId === id || rt.rid === 'th_' + id));

  /* ---------- 3-2. (1201 오너 결정) 왕 직업 인물은 무력·전술 70 상한. 단 「특별한 왕」은 그대로 ----------
   * 특별한 왕 = 기획서 3-2 표의 유형이 「군사」(태조·세조·효종)·「군정」(태종)인 왕 + 정복 군주 광개토대왕(3-1 표 무력98·전술99,
   * 명세서 3-1 에서 전투복 base_m_armor_anc 를 입는 왕). 나머지 왕(궁예·공민왕 포함)은 70 으로 깎는다. */
  const SPECIAL_KINGS = new Set(['taejo', 'taejong', 'sejo', 'hyojong', 'gwanggaeto']);
  const KING_CAP = 70;
  TIME_HEROES.forEach(h => {
    if (!KING_IDS.has(h.id)) return;
    h.isKing = true;
    if (SPECIAL_KINGS.has(h.id)) { h.specialKing = true; return; }
    for (const k of ['str', 'tac']) if (h.st[k] > KING_CAP) { (h.stOrig = h.stOrig || {})[k] = h.st[k]; h.st[k] = KING_CAP; }
  });
  // 기획서 3-2 표의 ★ 표시(태종·세종·단종·정조) — 선택 목록·도감에 ★ 로 보인다
  ['taejong', 'sejong', 'danjong', 'jeongjo'].forEach(id => { if (HERO_BY_ID[id]) HERO_BY_ID[id].star = true; });
  window.TH_SPECIAL_KINGS = SPECIAL_KINGS;

  /* ---------- 4. 신규 시나리오 등록 (ERAS) — 체험판(DEMO.era 로 한 시대 고정)에는 넣지 않는다 ---------- */
  const DEMO_ERA = !!(window.DEMO && window.DEMO.era);
  if (!DEMO_ERA && typeof ERAS !== 'undefined' && Array.isArray(ERAS)) {
    if (!ERAS.some(e => e.id === 'allstar')) {
      ERAS.push({
        id: 'allstar', n: '조선국왕전', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: '4회차부터 · 조선 27대 국왕 가운데 한 분을 골라, 그 왕이 즉위한 해로 돌아가 왕으로서 나라를 다스린다.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: '구국영웅전', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: '5회차부터 · 1894년 조선 말기. 이순신부터 유관순까지 한국의 모든 영웅이 한꺼번에 깨어난다. 찾아내 나라를 지켜라!'
      });
    }
  }

  /* ---------- 5. 초상화 프리로드 + 폴백 ----------
   * 1201: 초상을 실제로 그리는 곳은 하나 — hero_pt(웹 heropt1130.js · 체험판 forest1123.js 의 「역사 인물 초상」 덧씌우기)가
   * drawPortrait 의 가장 바깥에서 이름/pt 로 영웅을 찾아 그린다(내 영웅이면 고른 스킨). 아래 loadImg 는 게임이 IMG 를 직접 쓰는 곳 대비. */
  if (typeof loadImg === 'function') {
    TIME_HEROES.forEach(h => {
      try { loadImg('pt_' + h.pt, 'img/pt_' + h.pt + '.webp'); } catch (e) {}
    });
  }
  if (typeof drawCards === 'function') {
    const _dc = drawCards;
    window.drawCards = function (w, L) {
      _dc.apply(this, arguments);
      try {
        w.querySelectorAll('[data-face]').forEach(cv => {
          const r = L.find(x => String(x.id) === cv.dataset.face);
          if (!r || !r.pt) return;
          const k = 'pt_' + r.pt;
          if (window.HERO_PT || (typeof IMG !== 'undefined' && IMG[k] && IMG[k].complete && IMG[k].naturalWidth > 0)) {
            drawPortrait(cv, { n: r.n, pt: r.pt, seed: r.seed || shash(String(r.id)), sex: r.sex || 'm', age: r.age || 35 });
          }
        });
      } catch (e) {}
    };
  }

  /* ---------- 5-1. 초상 스킨 (명세 2: 인물당 최대 20종, img/heroes/<id>/NN.webp) ----------
   * 아래 표는 build_skins.py 가 img 폴더를 보고 다시 쓴다(파일이 없는 번호는 표에 없음 = UI 에 안 나옴).
   * 01 이 대표 초상(img/pt_hero_<id>.webp)과 같은 그림이면 01 은 대표 초상 파일을 가리킨다(같은 그림을 두 번 싣지 않음).
   * style = 3D 옷 자동 매핑 꼬리표(5-2), cape = 망토·포인트 색. 표에 없는 인물은 대표 초상 1장이 기본 스킨. */
  /* @@HERO_SKINS_BEGIN */
  const HERO_SKINS = {
    gwanggaeto: [
      {"idx": 1, "label": "고구려 찰갑·조우관", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "젊은 태왕·날개 투구", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "설원 북벌·모피갑", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "수묵 담채·깃털 관", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "어전 제왕·곤룡포", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "포효하는 정복왕", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "위장·북방 사냥꾼", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "정면 대관 갑주", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "전장의 패왕", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "석양의 궁수왕", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: '대표 초상', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['관리 홍포', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['선비 옷', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['장수 갑옷', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['무관 두정갑', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['승복', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['평민 저고리·바지', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['궁수 옷', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['양반 여인 한복', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', '노랑 저고리·다홍 치마'], ['#c8e6c9', '#ad1457', '연두 저고리·자주 치마'], ['#ffffff', '#1a3a6e', '흰 저고리·남색 치마'],
    ['#f8bbd0', '#5d4037', '분홍 저고리·밤색 치마'], ['#bbdefb', '#c2185b', '하늘 저고리·진분홍 치마'], ['#ffe0b2', '#2e7d32', '살구 저고리·초록 치마']];
  // 명세 베이스 8종 → 기존 옷. 근대 여성복·여성 갑옷은 목록에 없다 → 한복 / 남자 두정갑을 0.88 로 줄여 입힘(명세 3-1 의 허용안)
  const BASE_OUTFIT = { base_m_king: 'npc_official', base_m_scholar: 'npc_seonbi', base_m_armor_anc: 'npc_general', base_m_armor_jos: 'm_armor',
    base_m_monk: 'npc_monk', base_f_hanbok: 'f_hanbok', base_f_modern: 'f_hanbok', base_f_warrior: 'm_armor' };
  // 스킨 style 꼬리표 → 그 스킨에서 바꿔 입는 옷 (없는 쪽은 인물 기본 model3d)
  const STYLE_OUTFIT = { armor_gold: { battle: 'npc_general' }, armor_iron: { battle: 'm_armor' }, armor_fur: { battle: 'npc_general', casual: 'm_jeogori_baji' },
    king_gold: { casual: 'npc_official' }, hunter: { casual: 'm_jeogori_baji', battle: 'npc_soldier_bow' }, scholar: { casual: 'npc_seonbi' },
    monk: { casual: 'npc_monk' }, hanbok: { casual: 'f_hanbok' } };
  const hsl = c => { const n = typeof c === 'number' ? c : parseInt(String(c).slice(1), 16); const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l];
    const s = d / (1 - Math.abs(2 * l - 1)); const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  const cdist = (a, b) => { const A = hsl(a), B = hsl(b); const dh = Math.min(Math.abs(A[0] - B[0]), 360 - Math.abs(A[0] - B[0])) / 180;
    return (Math.min(A[1], B[1]) > 0.2 ? dh * 1.5 : 0) + Math.abs(A[1] - B[1]) * 0.6 + Math.abs(A[2] - B[2]); };
  // 색이 거의 없는 원래 색(#ffffff)은 「색을 고르지 않음」이라 따로 두고, 그 밖의 색 변형 중 가장 가까운 것
  function pickOutfit(base, top, bot) {
    const C = OUTFIT_CAT[base]; if (!C) return null;
    const cands = C[2].map((t, k) => ({ key: `${base}#${k}`, tint: t, d: k ? cdist(t, top) + (C[3] ? cdist(t, bot) : 0) : 9 }))
      .concat(C[3] ? OUTFIT_COMBOS.map(([t, b, nm], k) => ({ key: `${base}#s${k}`, tint: '#ffffff', top: t, bottom: b, nm, d: cdist(t, top) + cdist(b, bot) })) : []);
    const o = cands.reduce((a, b) => (b.d < a.d ? b : a));
    const k = o.key.split('#')[1];
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · 색 ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
  }
  function heroOutfit(id, idx) {
    const h = HERO_BY_ID[id]; if (!h || !h.model3d) return null;
    const m = h.model3d, sk = skinsOf(id).find(s => s.idx === idx) || null, st = (sk && STYLE_OUTFIT[sk.style]) || {};
    const cape = sk && sk.cape ? sk.cape : null;
    const casual = pickOutfit(st.casual || BASE_OUTFIT[m.casual], st.casual && cape ? cape : m.topCol, m.botCol);
    const battle = pickOutfit(st.battle || BASE_OUTFIT[m.battle], cape || m.armorCol, m.armorCol);
    const fem = m.battle === 'base_f_warrior';
    return { hero: id, skin: sk ? sk.idx : 1, style: sk ? sk.style || null : null, casual, battle, spec: { casual: m.casual, battle: m.battle },
      scale: m.scale, battleScale: fem ? [0.88, 0.94, 0.88] : m.scale, headPart: m.headPart, weapon: sk && sk.style === 'hunter' ? 'bow' : m.weapon,
      topCol: m.topCol, botCol: m.botCol, armorCol: m.armorCol };
  }
  window.heroOutfit = heroOutfit;
  window.HERO_OUTFIT_CAT = OUTFIT_CAT;
  // 웹판 옛 3D 마을(town3d.js t3HeroLook)이 주인공을 그릴 때 평상복 색·관을 따른다. 게임이 쓰지 않으면 아무 일도 없음.
  if (typeof t3HeroLook === 'function') {
    const _hl = t3HeroLook;
    window.t3HeroLook = function () {
      const L = _hl.apply(this, arguments);
      try {
        const o = G && G.p && G.p.heroId && heroOutfit(G.p.heroId, G.p.heroSkin);
        if (!o) return L;
        const num = c => parseInt(String(c).slice(1), 16), c = o.casual;
        const top = c.top ? num(c.top) : c.tint !== '#ffffff' ? num(c.tint) : o.topCol, bot = c.bottom ? num(c.bottom) : o.botCol;
        const hat = { ikseon: 'ikseon', jougwan: 'jeonrip', dujung: 'jeonrip' }[o.headPart] || L.hat;
        return { ...L, top, bot, hat, skirt: /^f_/.test(c.base) ? 1 : L.skirt, robe: /npc_official|npc_seonbi|npc_monk/.test(c.base) ? 1 : L.robe };
      } catch (e) { return L; }
    };
  }

  /* ---------- 5-3. 컷신 더빙 (더빙 전달표 2: 기존 evdub 방식) ----------
   * A) snd/herodub/<언어>.mp3 + <언어>.json ({id:{o,d}} 또는 {t:{id:{o,d}}}) 합본 — 있으면 이것을 쓴다
   * B) 없으면 snd/herodub/<heroId>.mp3 개별 파일. 파일이 없으면 조용히 건너뜀(징 소리만). 파일만 넣으면 자동 인식.
   * 징(sfx gong) 0.4초 뒤 재생 · 배경음 낮춤(AUD.duck) · 컷신 닫으면 바로 줄이고 멈춤 · 소리 끔/음성 음량(SND.vol.vo) 따름. */
  const DUB_TONE = { // 더빙 전달표 1 의 연기 톤 (대사는 각 인물 quote 와 같다)
    gwanggaeto: '굵고 웅장한 저음, 패기 넘치는 대왕의 호령', eulji: '차분하고 여유로운 중후한 지략가 톤', gyebaek: '비장하고 결연한 무인, 낮고 단단한 억양',
    gungye: '전반부는 날카로운 광기·호통, 후반부는 속삭이듯 기묘한 미소', cheok: '거칠고 호탕한 맹장, 힘 있는 단호함', taejong: '서늘하고 묵직한 철혈 군주, 감정 절제된 카리스마',
    sejong: '따뜻하고 인자하면서도 단단한 성군의 목소리', danjong: '맑고 여린 10대 소년 목소리, 슬픔 뒤에 피어나는 결의',
    jeongjo: '맑고 단호한 청년·중년 개혁군주, 힘 있는 선언', yisunsin: '흔들림 없는 절제된 위엄, 깊은 신뢰감의 저음'
  };
  const HERO_DUB = Object.fromEntries(TIME_HEROES.map(h => [h.id, { line: h.quote, tone: DUB_TONE[h.id] || '', file: `snd/herodub/${h.id}.mp3` }]));
  window.HERO_DUB = HERO_DUB;
  const DUB = {}; let dubCur = null;
  const dubLang = () => window.LANG || 'ko';
  const dubGet = lang => {
    if (!DUB[lang]) {
      const S = DUB[lang] = { t: null };
      S.p = fetch(`snd/herodub/${lang}.json`).then(r => (r.ok ? r.json() : null)).catch(() => null).then(J => { S.t = J ? (J.t || J) : null; });
    }
    return DUB[lang];
  };
  function dubStop() {
    const me = dubCur; dubCur = null; if (!me) return;
    clearTimeout(me.tm); clearInterval(me.iv);
    const a = me.a; if (!a) return;
    try { if (typeof AUD !== 'undefined' && AUD.fade) AUD.fade(a, 0, 150, () => a.pause()); else a.pause(); } catch (e) { try { a.pause(); } catch (e2) {} }
    setTimeout(() => { try { a.pause(); } catch (e) {} }, 220);
  }
  function dubPlay(h) {
    dubStop();
    const me = { tm: 0, iv: 0, a: null }; dubCur = me;
    me.tm = setTimeout(() => {
      const lang = dubLang(), S = dubGet(lang);
      S.p.then(() => {
        if (dubCur !== me || typeof AUD === 'undefined' || typeof SND === 'undefined') return;
        const T = S.t && S.t[h.id];
        const sprite = T && typeof T.o === 'number';
        const a = AUD.play(sprite ? `snd/herodub/${lang}.mp3#t=${T.o},${T.o + T.d}` : HERO_DUB[h.id].file, SND.vol.vo);
        me.a = a; window.__thDub = { id: h.id, src: a ? a.src : null };
        if (!a) return;
        try { AUD.duck(a, 200, SND.duckVo); } catch (e) {}
        if (sprite) me.iv = setInterval(() => { if (a.paused || a.ended) { clearInterval(me.iv); return; } if (a.currentTime >= T.o + T.d) { clearInterval(me.iv); a.pause(); } }, 50);
      });
    }, 400);
  }
  window.heroDubStop = dubStop;

  /* ---------- 5-4. 지도 위 내 말(travelToken)은 전신 그림 tk_fig_<pt> 를 찾는다 → 영웅 pt(hero_<id>)엔 그 그림이 없어 404 ----------
   * 같은 신분의 기존 전신 그림을 빌려 준다(새 그림 없음). */
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === '근대' ? 'f_modern' : 'f_common')
    : h.roleType === 'prince' ? 'm_yangban' : 'm_general';
  if (typeof travelToken === 'function') {
    const _tt = travelToken;
    window.travelToken = function () {
      try {
        const h = G && G.p && HERO_BY_ID[G.p.heroId], f = h && 'tk_fig_' + h.pt;
        if (f && typeof IMG !== 'undefined' && !IMG[f] && typeof loadImg === 'function') { const b = 'tk_fig_' + figOf(h); IMG[f] = IMG[b] || loadImg(b, 'img/' + b + '.webp'); }
      } catch (e) {}
      return _tt.apply(this, arguments);
    };
  }

  /* ---------- 6. 인물 등장 고유 풀스크린 컷신 (showHeroCutscene) ---------- */
  (function injectCutsceneCSS() {
    if (document.getElementById('th-cutscene-css')) return;
    const st = document.createElement('style');
    st.id = 'th-cutscene-css';
    st.textContent = `
      #th-cs{position:fixed;inset:0;z-index:9200;display:flex;align-items:center;justify-content:center;background:rgba(12,7,4,.92);backdrop-filter:blur(3px);font-family:"Gowun Batang",var(--body),serif;animation:thFadeIn .35s ease-out}
      #th-cs .th-stage{position:relative;width:min(92vw,860px);border:3px solid #c9a24a;box-shadow:0 18px 60px rgba(0,0,0,.85),inset 0 0 60px rgba(0,0,0,.55);background:radial-gradient(circle at 25% 40%,var(--th-col,#6b241c) 0%,#1a110b 72%);color:#f6ebd2;padding:28px 30px;overflow:hidden}
      #th-cs .th-stage::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(120deg,rgba(255,232,175,.04) 0 2px,transparent 2px 14px);pointer-events:none}
      #th-cs .th-row{position:relative;display:grid;grid-template-columns:190px 1fr;gap:24px;align-items:center;z-index:2}
      @media(max-width:640px){#th-cs .th-row{grid-template-columns:1fr;text-align:center}}
      #th-cs .th-port-wrap{position:relative;display:flex;flex-direction:column;align-items:center;animation:thSlideIn .6s cubic-bezier(.2,.8,.2,1)}
      #th-cs canvas{width:176px;height:212px;border:3px solid #e6c76e;box-shadow:0 8px 28px rgba(0,0,0,.7),0 0 24px rgba(230,199,110,.35);background:#e9dcbc}
      #th-cs .th-seal{position:absolute;top:-10px;left:-6px;writing-mode:vertical-rl;background:#a8321f;color:#fff4dc;border:1px solid #f2d58b;padding:7px 5px;font-weight:900;font-size:15px;letter-spacing:.18em;box-shadow:0 4px 12px #0008;animation:thPop .45s .2s both}
      #th-cs .th-sub{font-size:13px;color:#e6c76e;letter-spacing:.14em;margin-bottom:4px;opacity:0;animation:thFadeUp .5s .25s forwards}
      #th-cs .th-name{font-family:"Do Hyeon","Gowun Batang",serif;font-size:clamp(30px,5vw,46px);line-height:1.1;color:#fff7e0;text-shadow:0 3px 16px rgba(0,0,0,.85);margin:0 0 8px;opacity:0;animation:thFadeUp .55s .35s forwards}
      #th-cs .th-name span{font-size:20px;color:#e6c76e;margin-left:8px;font-weight:400}
      #th-cs .th-nar{font-size:14.5px;color:#e4d3b0;line-height:1.6;margin:0 0 12px;opacity:0;animation:thFadeUp .55s .55s forwards}
      #th-cs .th-quote{background:linear-gradient(90deg,rgba(243,231,204,.95),rgba(230,211,168,.92));color:#2a1a10;border-left:5px solid #a8321f;padding:12px 16px;font-size:16px;font-weight:700;line-height:1.55;margin-bottom:12px;box-shadow:0 6px 18px rgba(0,0,0,.45);opacity:0;animation:thFadeUp .5s .75s forwards}
      #th-cs .th-perk{display:inline-block;background:rgba(201,162,74,.2);border:1px solid #c9a24a;color:#ffe6a3;padding:5px 11px;font-size:12.5px;border-radius:2px;margin-bottom:14px;opacity:0;animation:thFadeUp .5s .95s forwards}
      #th-cs .th-go{display:block;margin-left:auto;background:linear-gradient(#b5482f,#8a2f20);color:#fff6dc;border:1px solid #e6c76e;padding:8px 22px;font-family:var(--display);font-size:15px;cursor:pointer;opacity:0;animation:thFadeUp .4s 1.05s forwards}
      #th-cs .th-go:hover{filter:brightness(1.12)}
      @keyframes thFadeIn{from{opacity:0}to{opacity:1}}
      @keyframes thSlideIn{from{opacity:0;transform:translateX(-28px) scale(.94)}to{opacity:1;transform:none}}
      @keyframes thPop{from{opacity:0;transform:scale(1.6)}to{opacity:1;transform:none}}
      @keyframes thFadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
      .th-badge{display:inline-block;padding:1px 5px;font-size:10.5px;background:#7a2b18;color:#fff3d6;border-radius:2px;margin-left:4px}
      .th-box{background:#f7eed9;border:2px solid #b8860b;padding:10px;margin:8px 0;color:#2a1e14}
      .th-box h4{margin:0 0 6px;font-size:14px;color:#7a2b18}
      .th-skins{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 4px}
      .th-skin{width:54px;padding:2px;border:2px solid #c9b48a;background:#fffaf0;cursor:pointer;display:flex;flex-direction:column;align-items:center;font:10px/1.2 sans-serif;color:#3a2a18}
      .th-skin img{width:46px;height:46px;object-fit:cover;display:block}
      .th-skin.on{border-color:#a8321f;box-shadow:0 0 0 2px #e6c76e}
      .th-skin small{display:block;max-width:50px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      .th-outfit{font-size:11.5px;color:#5a4630}
      #th-cs .th-fx{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}
      #th-cs.fx-war .th-fx::before{content:"";position:absolute;left:-20%;top:46%;width:140%;height:6px;background:linear-gradient(90deg,transparent,#fff,#ffe9b0,transparent);transform:rotate(-24deg);box-shadow:0 0 18px #fff;animation:thSlash .5s .15s both}
      #th-cs.fx-war .th-stage{animation:thShake .35s .3s 2}
      #th-cs.fx-war .th-fx{background:radial-gradient(circle at 80% 20%,rgba(190,30,20,.35),transparent 60%)}
      #th-cs.fx-sea .th-fx{background:repeating-radial-gradient(ellipse at 50% 120%,rgba(150,200,230,.16) 0 10px,transparent 10px 26px);animation:thWave 3s linear infinite}
      #th-cs.fx-jamo .th-fx span{position:absolute;bottom:-30px;color:rgba(240,200,110,.55);font-size:24px;font-weight:900;animation:thJamo 4.5s linear infinite}
      #th-cs.fx-mystic .th-fx{background:radial-gradient(circle at 22% 42%,rgba(255,215,120,.55),rgba(120,40,160,.45) 30%,transparent 62%);animation:thFlare 1.6s ease-in-out infinite alternate}
      #th-cs.fx-mystic .th-quote{animation:thFadeUp .5s .75s forwards,thJitter .12s 1.3s 6}
      @keyframes thSlash{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
      @keyframes thShake{0%,100%{transform:none}25%{transform:translate(-6px,3px)}75%{transform:translate(5px,-3px)}}
      @keyframes thWave{from{background-position:0 0}to{background-position:0 -52px}}
      @keyframes thJamo{from{transform:translateY(0);opacity:0}15%{opacity:1}to{transform:translateY(-560px) rotate(25deg);opacity:0}}
      @keyframes thFlare{from{opacity:.55}to{opacity:1}}
      @keyframes thJitter{0%,100%{transform:none}50%{transform:translateX(2px)}}
    `;
    document.head.appendChild(st);
  })();

  // 확장기획서 프롬프트1 의 인물별 컷신 연출 (가벼운 CSS 판): 군사형 검광·흔들림 / 해전 물결 / 문치 금빛 자모 / 기인 보랏빛 섬광
  const CS_FX = { war: ['gwanggaeto', 'cheok', 'gyebaek', 'nami', 'kimdeokryeong', 'imkyeongeop', 'taejo', 'namjahyeon'], sea: ['yisunsin'],
    jamo: ['sejong', 'jeongjo', 'sohyeon', 'gongmin', 'seongjong'], mystic: ['gungye', 'yeonsan'] };
  const fxOf = id => Object.keys(CS_FX).find(k => CS_FX[k].includes(id)) || '';
  function showHeroCutscene(h, mode) {
    return new Promise(resolve => {
      try { if (typeof sfx === 'function') sfx('gong'); } catch (e) {}
      try { dubPlay(h); } catch (e) {}
      const old = document.getElementById('th-cs');
      if (old) old.remove();
      const el = document.createElement('div');
      el.id = 'th-cs';
      if (fxOf(h.id)) el.className = 'fx-' + fxOf(h.id);
      const label = mode === 'start' ? '역사 인물 환생 시작' : mode === 'awaken' ? '진정한 정체 각성' : '시공의 영웅 조우';
      el.innerHTML = `
        <div class="th-fx">${fxOf(h.id) === 'jamo' ? 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split('').map((c, i) => `<span style="left:${(i * 7 + 3) % 96}%;animation-delay:${(i * 0.31) % 4}s">${c}</span>`).join('') : ''}</div>
        <div class="th-stage" style="--th-col:${h.theme || '#6b241c'}">
          <div class="th-row">
            <div class="th-port-wrap">
              <div class="th-seal">${esc(h.era)}</div>
              <canvas id="th-cs-cv" width="176" height="212"></canvas>
            </div>
            <div>
              <div class="th-sub">${esc(label)} · ${esc(h.title)} (${esc(h.reign)})</div>
              <h2 class="th-name">${esc(h.n)}<span>${esc(h.hj)}</span></h2>
              <p class="th-nar">${esc(h.cutsceneLine || h.bio)}</p>
              <div class="th-quote">“${esc(h.quote)}”</div>
              <div class="th-perk">★ 고유 특기: <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">계속 ▶</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(el);
      const cv = el.querySelector('#th-cs-cv');
      try {
        const hasCustom = !!window.HERO_PT || typeof IMG !== 'undefined' && IMG['pt_' + h.pt] && IMG['pt_' + h.pt].complete && IMG['pt_' + h.pt].naturalWidth > 0;
        drawPortrait(cv, { n: `${h.n} (${h.trueJob})`, pt: hasCustom ? h.pt : null, seed: shash('th_' + h.id), sex: h.sex || 'm', age: h.age || 35 });
      } catch (e) {}
      const done = () => { try { dubStop(); } catch (e) {} document.removeEventListener('keydown', kd, true); el.remove(); resolve(); };
      const kd = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); done(); } };
      document.addEventListener('keydown', kd, true);
      el.querySelector('#th-cs-ok').addEventListener('click', done);
    });
  }
  window.showHeroCutscene = showHeroCutscene;

  /* ---------- 7. 캐릭터 생성 패치: 5회차 시나리오 해금 + 역사 인물로 직접 플레이 ---------- */
  const isNewEra = id => id === 'allstar' || id === 'rift';
  function makePlayBox(unlocked) {
    const box = document.createElement('div');
    box.id = 'th-play-box';
    box.className = 'th-box';
    const opts = TIME_HEROES.map(h =>
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [왕]' : ''} — ${h.title} · 무${h.st.str}/지${h.st.int}/전${h.st.tac}/상${h.st.biz}/제${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ 역사 인물로 직접 플레이</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? '해금됨' : `${UNLOCK_RUN}회차부터`}</div>
            <label style="margin-bottom:6px">플레이어블 인물 선택
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">현대 시간여행자 · 기본 주인공</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>일반 시대에서도 시공 표류 영웅 46명 등장 · 장터 소문·강제 조우 포함</span>
            </label>`;
    box.querySelector('#cc-hero-pick').addEventListener('change', e => {
      const id = e.target.value;
      CC.heroId = id || null;
      if (id && HERO_BY_ID[id]) {
        const h = HERO_BY_ID[id];
        CC.name = h.n;
        CC.sex = h.sex || 'm';
        CC.age = h.age || 32;
        CC.start = h.cities[0] || 'hanyang';
        CC.base = { ...h.st };
        Object.keys(CC.bonus || {}).forEach(k => { CC.bonus[k] = 0; });
        CC.heroSkin = skinOk(id, CC.heroSkin);
      }
      fillSkins(box);
      renderCreate();
    });
    box.querySelector('#cc-rift-on').addEventListener('change', e => {
      CC.timeRiftOn = e.target.checked;
    });
    fillSkins(box);
    return box;
  }
  // 명세 5-1: 고른 인물의 스킨 썸네일(있는 파일만) → 고르면 CC.heroSkin, 아래에 3D 평상복/전투복 옷 번호
  function fillSkins(box) {
    const wrap = box.querySelector('.th-skin-wrap'); if (!wrap) return;
    const id = CC.heroId;
    if (!id || !HERO_BY_ID[id]) { wrap.innerHTML = ''; return; }
    CC.heroSkin = skinOk(id, CC.heroSkin);
    const o = heroOutfit(id, CC.heroSkin);
    wrap.innerHTML = `<div class="th-skins">${skinsOf(id).map(s => `<button type="button" class="th-skin${s.idx === CC.heroSkin ? ' on' : ''}" data-sk="${s.idx}" title="${esc(s.label)}"><img src="${esc(s.img)}" alt="" loading="lazy"><small>${String(s.idx).padStart(2, '0')} ${esc(s.label)}</small></button>`).join('')}</div>`
      + (o ? `<div class="th-outfit">3D 평상복: ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · 전투복: ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
    wrap.querySelectorAll('.th-skin img').forEach(im => im.addEventListener('error', () => { im.closest('.th-skin').style.display = 'none'; }, { once: true }));
    wrap.querySelectorAll('.th-skin').forEach(b => b.addEventListener('click', () => { CC.heroSkin = +b.dataset.sk; fillSkins(box); }));
  }
  if (typeof renderCreate === 'function') {
    const _rc = renderCreate;
    window.renderCreate = function () {
      const unlocked = isHellUnlocked();
      if (isNewEra(CC.era) && !eraOpen(CC.era)) CC.era = 'early';
      if (!unlocked && CC.heroId && !(CC.era === 'allstar' && eraOpen('allstar') && HERO_BY_ID[CC.heroId] && thKingPick(HERO_BY_ID[CC.heroId]))) CC.heroId = null;
      const ret = _rc.apply(this, arguments);
      try {
        // 7-1) #cc-era 잠금 표시 (체험판)
        const eraSel = document.getElementById('cc-era');
        if (eraSel && !unlocked) {
          Array.from(eraSel.options).forEach(op => {
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}회차부터)`, '') + ` (잠김 — ${UNLOCK_RUN}회차부터 개방)`; }
          });
        }
        // 7-2) 기본 설정 패널(체험판) 또는 웹판 마법사 3단계 그림판에 '역사 인물로 시작하기' 삽입
        const basic = document.querySelector('.cr-basic');
        if (basic && !document.getElementById('th-play-box')) basic.appendChild(makePlayBox(unlocked));
        placeWizardBox();
        // 역사 인물 선택 중이면 능력치를 해당 인물 스탯으로 유지
        if (CC.heroId && HERO_BY_ID[CC.heroId]) {
          const h = HERO_BY_ID[CC.heroId];
          CC.base = { ...h.st };
        }
      } catch (e) { console.error('th renderCreate', e); }
      return ret;
    };
  }
  // 기본 설정이 마법사 3단계 그림판에 가려진다(웹판 title1126.js #m27-pt[data-s="3"] · 체험판 evnote1126.js #m27-st[data-step="3"])
  // → 그 위에 상자를 띄운다. 그림판은 renderCreate 없이도 다시 그려지므로 DOM 을 지켜보다 다시 붙인다.
  function placeWizardBox() {
    const st = document.querySelector('#m27-pt[data-s="3"]') || document.querySelector('#m27-st[data-step="3"]');
    if (!st || st.querySelector('#th-play-box')) return;
    const old = document.getElementById('th-play-box'); if (old) old.remove();
    const box = makePlayBox(isHellUnlocked());
    box.style.cssText = 'position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:5;width:min(92%,560px);font-size:13px';
    if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
    st.appendChild(box);
  }
  // (12/01 00:50 웹판 timeheroes1130.js 에 다른 작업자가 넣은 시대 카드 잠김 꾸밈 — 그대로 옮김)
  const ERA_CSS = `.m26-ov .m26-era h4{color:#fff6d6!important;font-weight:900!important;font-size:clamp(17px,1.7vw,24px)!important;text-shadow:0 2px 2px #000,0 0 6px rgba(0,0,0,.6);letter-spacing:.03em}
.m26-ov .m26-era .y{font-size:clamp(18px,1.55vw,24px)!important;line-height:1.1!important;font-weight:900!important;color:#ffe9a8!important;background:rgba(14,8,4,.9)!important;padding:1px 10px!important;top:6px!important;bottom:auto!important;border-width:2px!important;text-shadow:0 1px 2px #000}
.m26-ov .m26-era.lock h4{opacity:1!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.15;font-size:clamp(15px,1.4vw,20px)!important;min-height:2.3em;display:flex;align-items:center;justify-content:center;color:#ffe9a8!important}
.m26-ov .m26-era.lock p{opacity:.9!important;color:#efe2c2}
.m26-ov .m26-era.lock .im i{filter:blur(2.5px) grayscale(.55) brightness(.62)!important;transform:scale(1.08)}
.m26-ov .m26-era .sil{position:absolute;inset:0;pointer-events:none}.m26-ov.era .m26-era .y{position:relative!important;z-index:2}.m26-ov .m26-era .sil svg{width:100%;height:100%}
.m26-ov .m26-era .lk{position:absolute;left:0;right:0;top:4px;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;padding-left:6px;gap:6px;color:#ffe9a8}
.m26-ov .m26-era .lk svg{width:clamp(18px,1.6vw,26px);height:clamp(18px,1.6vw,26px);fill:#ffe9a8;filter:drop-shadow(0 2px 3px #000)}
.m26-ov .m26-era .lk b{font-size:clamp(12px,1.05vw,16px);line-height:1.2;padding:1px 8px;background:rgba(20,12,6,.88);border:1px solid #c9a24a;border-radius:3px;font-weight:900}`;
  // 웹판 첫 화면 「새로 시작」 시대 카드(.m26-era)에도 잠금 표시
  function lockEraCards() {
    const cards = [...document.querySelectorAll('.m26-era[data-e="allstar"]:not(.lock),.m26-era[data-e="rift"]:not(.lock)')].filter(c => !eraOpen(c.dataset.e));
    if (!cards.length) return;
    if (!document.getElementById('th-eracss')) { const st = document.createElement('style'); st.id = 'th-eracss'; st.textContent = ERA_CSS; document.head.appendChild(st); }
    const SIL = '<svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax slice"><path d="M50 8c-9 0-15 7-15 16 0 7 4 13 9 15-14 3-24 10-26 21h64c-2-11-12-18-26-21 5-2 9-8 9-15 0-9-6-16-15-16z" fill="#120c08" opacity=".78"/></svg>';
    const LK = '<svg viewBox="0 0 24 24"><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3z"/></svg>';
    cards.forEach(c => {
      const RN = ERA_RUN[c.dataset.e] || UNLOCK_RUN;
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}회차부터 열린다`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '회차부터</b></div>');
    });
  }
  try {
    // 1201: 열린 조선국왕전·구국영웅전 카드에도 그림(조선 중기·조선 말기 그림을 빌림)
    const eraImgFill = () => document.querySelectorAll('.m26-era[data-e="allstar"] .im i,.m26-era[data-e="rift"] .im i').forEach(i => { if (/url\(["']?[^"')]/.test(i.style.backgroundImage)) return; const c = i.closest('.m26-era'); const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i'); if (src) i.style.backgroundImage = src.style.backgroundImage; });
    new MutationObserver(() => { try { placeWizardBox(); lockEraCards(); eraImgFill(); } catch (e) {} })
      .observe(document.body || document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  /* ---------- 8. startGame / intro 패치 ---------- */
  if (typeof startGame === 'function') {
    const _sg = startGame;
    window.startGame = function () {
      // 판정은 시작 전에: 게임의 startGame 이 회차(runs)를 올리기 전 값으로 본다
      const unlocked = isHellUnlocked();
      if (isNewEra(CC.era) && !eraOpen(CC.era)) CC.era = 'early';
      const kingRun = CC.era === 'allstar' && eraOpen('allstar') && CC.heroId && HERO_BY_ID[CC.heroId] && thKingPick(HERO_BY_ID[CC.heroId]);
      if (kingRun) { const h = HERO_BY_ID[CC.heroId], y = parseInt(String(h.reign), 10), e = ERAS.find(x => x.id === 'allstar'); if (e && y) { e.y = y; e.m = 1; } CC.prof = 'king'; }   // 조선국왕전: 그 왕 즉위한 해에서 왕으로 시작
      const heroId = (unlocked || kingRun) && CC.heroId && HERO_BY_ID[CC.heroId] ? CC.heroId : null;
      if (heroId && !kingRun && ERAS.some(x => x.id === 'rift')) { CC.era = 'rift'; const e = ERAS.find(x => x.id === 'rift'); e.y = 1894; e.m = 1; const tg = window.TRAGIC1202 && window.TRAGIC1202[heroId]; if (tg) { e.y = tg.y; e.m = tg.m; } }   // 1202: 비극의 왕족은 자기 비극의 해에서 시작   // 1201 오너: 모든 인물은 조선 말기(1894) 시작
      const heroSkin = heroId ? skinOk(heroId, CC.heroSkin) : null;
      const r = _sg.apply(this, arguments);
      try {
        G.timeRiftOn = G.era === 'rift' || (unlocked && G.era !== 'allstar' && CC.timeRiftOn !== false);   // 1201: 조선국왕전은 표류 영웅 없이, 구국영웅전은 모두
        G.thFound = G.thFound || {};
        G.thAwake = G.thAwake || {};
        G.thForced = G.thForced || {};
        if (heroId) {
          const h = HERO_BY_ID[heroId];
          G.p.heroId = h.id;
          G.p.heroPerk = h.perk;
          G.p.st = { ...h.st };
          G.p.pt = h.pt;
          G.p.heroSkin = heroSkin; // 명세 5-4 세이브 호환: G 통째로 저장되므로 그대로 남는다
          G.p.outfit = heroOutfit(h.id, heroSkin); // {casual:{key,glb,..}, battle:{..}} — 3D(유니티 2단계)가 읽을 옷 번호
          G.thFound[h.id] = 1;
          if (kingRun && G.era === 'allstar') kingStart1203();   // 12/03 설계2 WEB-03
          G.thAwake[h.id] = 1;
          try { const tg = window.TRAGIC1202 && window.TRAGIC1202[h.id]; if (tg && G.era === 'rift' && tg.city && G.cities[tg.city]) G.p.city = tg.city; } catch (e) {}   // 1202: 시작 고을
        }
      } catch (e) { console.error('th startGame', e); }
      return r;
    };
  }
  if (typeof intro === 'function') {
    const _in = intro;
    window.intro = async function () {
      await _in.apply(this, arguments);
      try {
        if (G && G.p && G.p.heroId && HERO_BY_ID[G.p.heroId]) {
          if (G.era === 'rift' && window.DRAMA1202 && window.DRAMA1202[G.p.heroId] && window.DRAMA1202play) await window.DRAMA1202play(G.p.heroId);   // 1202: 하늘의 부름 드라마(약 5분)
          else await showHeroCutscene(HERO_BY_ID[G.p.heroId], 'start');
        }
      } catch (e) {}
    };
  }

  /* ---------- 9. 도시 주민에 46명 주입 (중복 제거 + 당대 왕/표류 왕 분리) ---------- */
  if (typeof residents === 'function') {
    const _res = residents;
    window.residents = function (c) {
      let L = _res.apply(this, arguments);
      try {
        if (!c || !G || !G.timeRiftOn) return L;
        const curKing = typeof kingNow === 'function' ? kingNow().n : '';
        const myHeroId = G.p && G.p.heroId;
        const replacedNames = new Set(TIME_HEROES.filter(h => h.replacesHist).map(h => h.replacesHist));
        L = L.filter(x => !(x.hist && replacedNames.has(x.n)));
        if (G.era === 'rift') L = L.filter(x => !(x.n === curKing || x.realN === curKing || /^고종/.test(String(x.n || ''))));   // 1201 오너: 고종은 4회차 조선국왕전 인물 — 구국영웅전엔 안 나옴
        if (G.era === 'rift' && typeof HIST_PEOPLE !== 'undefined') {   // 1201 오너: 구국영웅전 = 한국의 모든 영웅 — 살던 시대와 상관없이 자기 고을에
          const have = new Set(L.map(x => x.n));
          for (const hp of HIST_PEOPLE) { if (hp.c !== c.id || have.has(hp.n) || /이완용|Yi Wan-yong/.test(hp.n) || replacedNames.has(hp.n)) continue;
            const id = 'h_' + hp.n, st = typeof mkStats === 'function' ? mkStats(typeof srng === 'function' ? srng(id) : Math.random, {}) : {}; for (const [k, v] of Object.entries(hp.st || {})) st[k] = v;
            L.push({ id, n: hp.n, job: hp.job, place: '장터 · 시공의 인연', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
        }
        for (const h of TIME_HEROES) {
          if (h.id === myHeroId) continue; // 내가 플레이 중인 인물은 NPC 중복 방지
          if (G.era === 'rift' && h.roleType === 'drifter_king') continue;   // 1201: 구국영웅전에는 표류 왕 없음(왕은 4회차 조선국왕전)
          if (retHas(h.id)) continue; // 이미 내 가신이면 제외
          if (!h.cities.includes(c.id)) continue;
          const isReigning = h.kingName && curKing === h.kingName;
          const awake = !!(G.thAwake && G.thAwake[h.id]);
          L.push({
            id: 'th_' + h.id,
            thId: h.id,
            n: awake || isReigning ? h.n : `${h.n} (?)`,
            realN: h.n,
            job: isReigning ? `${h.trueJob} (재위 중)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? '경복궁 (어전)' : '장터 · 시공의 인연',
            sex: h.sex || 'm',
            age: h.age || 35,
            seed: shash('th_' + h.id),
            pt: awake || isReigning ? h.pt : null,
            st: { ...h.st },
            hist: true,
            isTimeHero: true,
            isReigning: !!isReigning,
            city: c.id
          });
        }
      } catch (e) { console.error('th residents', e); }
      return L;
    };
  }

  /* ---------- 10. 기존 96명 HIST_PEOPLE + 신규 46명 전원 등용 해금 + 고유 컷신/각성 ---------- */
  function registerMetForRecruit(r, prideVal) {
    if (!G || !G.met) return false;
    if (isKingHero(r) && !kingReady(r)) return false; // 1203: 왕은 처음 청한 달부터 KING_REFUSE_MONTHS 이상 거절
    if (G.met.some(x => x.rid === r.id) || (G.ret && G.ret.some(x => x.rid === r.id)) || (r.thId && retHas(r.thId))) return false;
    G.met.push({
      id: shash(r.id), rid: r.id, thId: r.thId || null, pt: r.pt || null,
      n: r.realN || r.n, job: r.job, sex: r.sex || 'm', age: r.age || 35,
      seed: r.seed || shash(r.id), st: { ...r.st }, pride: prideVal, city: r.city
    });
    if (G.news) G.news.push(`!${r.realN || r.n}의 마음을 얻어 이제 '인재 등용'에서 가신으로 들일 수 있다.`);
    return true;
  }
  /* 1203: 왕도 등용 가능(인연 조건용). 처음 청한 달을 G.thKingAsk에 기록, KING_REFUSE_MONTHS가 지나야 허락 */
  const KING_REFUSE_MONTHS = 2;
  const monthNo = () => (G && G.y ? G.y * 12 + (G.m || 1) : 0);
  const kingKey = r => r.thId || String(r.realN || r.n || '').replace(/\s*\(\?\)$/, '');
  function kingLeft(r) {
    if (!G) return KING_REFUSE_MONTHS;
    G.thKingAsk = G.thKingAsk || {};
    const k = kingKey(r);
    if (G.thKingAsk[k] == null) G.thKingAsk[k] = monthNo();
    return Math.max(0, KING_REFUSE_MONTHS - (monthNo() - G.thKingAsk[k]));
  }
  function kingReady(r) { return kingLeft(r) === 0; }
  window.TH_KING_REFUSE_MONTHS = KING_REFUSE_MONTHS;
  window.thRegisterMet = (r, p) => registerMetForRecruit(r, p);   // 시험·다른 모듈용
  const kingRefusal = h => `${h.n}: "과인은 한 나라를 다스린 임금이었소. 지금은 누구의 신하도 될 수 없소. ...허나 그대의 뜻이 변치 않는다면, 훗날 다시 묻도록 하시오."`;
  const kingAccept = h => `${h.n}: "두 달을 거절했건만 그대의 뜻은 꺾이지 않는구려. 좋소, 임금의 자리를 내려놓고 그대의 길에 힘을 보태겠소."`;

  if (typeof meetResident === 'function') {
    const _mr = meetResident;
    window.meetResident = async function (r) {
      if (!r) return;
      // 10-1) 신규 46명(TIME_HEROES) 만남 처리
      if (r.isTimeHero && HERO_BY_ID[r.thId]) {
        const h = HERO_BY_ID[r.thId];
        G.thFound = G.thFound || {};
        G.thAwake = G.thAwake || {};
        const firstTime = !G.thFound[h.id];
        G.thFound[h.id] = 1;
        if (firstTime) await showHeroCutscene(h, 'meet');
        await _mr.apply(this, arguments);
        const m = pmet()[r.id];
        // 1203: 각성은 끝났고 아직 가신이 아닌 왕 → 다시 청할 수 있다
        if (G.thAwake[h.id] && KING_IDS.has(h.id) && G.thKingAsk && G.thKingAsk[kingKey(r)] != null && !retHas(h.id) && !G.met.some(x => x.rid === r.id)) {
          const left = kingLeft(r);
          const c2 = await ask(`${h.n}(${h.title})을 다시 찾았다.`,
            [left ? `다시 신하가 되어 달라고 청한다 (${left}달 더 거절)` : '다시 신하가 되어 달라고 청한다', '그만둔다'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age });
          if (c2 === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, 90)) await say(kingAccept(h), { n: h.n, seed: r.seed, sex: h.sex });
            else await say(kingRefusal(h), { n: h.n, seed: r.seed, sex: h.sex });
          }
          return;
        }
        if (m && m.fr >= h.unlockFr && !G.thAwake[h.id]) {
          G.thAwake[h.id] = 1;
          await showHeroCutscene(h, 'awaken');
          const choice = await ask(
            `${h.n}: "${h.quote}"\n진정한 정체를 밝힌 ${h.n}(${h.title})이 그대의 뜻을 묻는다.`,
            [KING_IDS.has(h.id) ? `신하가 되어 달라고 청한다 (왕은 ${KING_REFUSE_MONTHS}달 넘게 거절)` : '함께 대업을 이루자고 청한다 (가신 등용 해금)', '스승으로 모시고 가르침을 청한다 (능력치 +3 · 명성 +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: "좋소! 주막이나 인재 등용에서 다시 부르시오. 내 힘을 보태겠소."`, { n: h.n, seed: r.seed, sex: h.sex });
            else if (KING_IDS.has(h.id))
              await say(kingRefusal(h), { n: h.n, seed: r.seed, sex: h.sex });
          } else {
            if (typeof grow === 'function') { grow('int', 3); grow('tac', 3); }
            if (G.p) G.p.fame = (G.p.fame || 0) + 15;
            registerMetForRecruit(r, 75);
          }
        }
        return;
      }
      // 10-2) 기존 96명 HIST_PEOPLE도 등용 가능하게 해금!
      await _mr.apply(this, arguments);
      try {
        if (r.hist && !r.gov) {
          const m = pmet()[r.id];
          if (m && m.fr >= 20) {
            registerMetForRecruit(r, 60);
          }
        }
      } catch (e) {}
    };
  }

  /* ---------- 11. 장터 소문 주입 + 강제 안내/조우 이벤트 (플레이어 발견 보장) ---------- */
  if (typeof rumor === 'function') {
    const _ru = rumor;
    window.rumor = function (c, npc) {
      try {
        if (G && G.timeRiftOn && Math.random() < 0.35) {
          const unfound = TIME_HEROES.filter(h => !(G.thFound && G.thFound[h.id]) && h.id !== (G.p && G.p.heroId));
          if (unfound.length) {
            const pickH = unfound.find(h => c && h.cities.includes(c.id)) || unfound[Math.floor(Math.random() * unfound.length)];
            return [`[장터 소문] ${pickH.rumor}`, 'hero_rumor'];
          }
        }
      } catch (e) {}
      return _ru.apply(this, arguments);
    };
  }

  // 매달/이동 후 미발견 영웅 강제 안내 이벤트 (최소 2개월마다 1회 또는 영웅이 있는 고을 첫 진입 시)
  async function checkForcedHeroDiscovery() {
    if (!G || !G.p || !G.timeRiftOn || (typeof UI !== 'undefined' && UI.busy)) return;
    G.thForced = G.thForced || {};
    const curCity = G.cities && G.cities[G.p.city];
    if (!curCity) return;
    const hereUnfound = TIME_HEROES.find(h =>
      h.cities.includes(curCity.id) &&
      !(G.thFound && G.thFound[h.id]) &&
      !G.thForced[h.id] &&
      h.id !== G.p.heroId
    );
    if (!hereUnfound) return;
    G.thForced[hereUnfound.id] = 1;
    UI.busy = true;
    try {
      const k = await ask(
        `장터에서 헐레벌떡 달려온 보부상이 소매를 붙잡는다.\n"나리, 잠깐만요! 지금 이 ${curCity.name} 고을에 예사롭지 않은 인물이 나타났답니다!\n『${hereUnfound.rumor}』\n직접 가서 만나 보시겠습니까?"`,
        [`지금 바로 찾아간다 (${hereUnfound.disguiseJob} 조우)`, '나중에 도시 내 인물에서 찾아보겠다'],
        { n: '장터 보부상', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
      );
      if (k === 0) {
        G.thFound = G.thFound || {};
        G.thFound[hereUnfound.id] = 1;
        await showHeroCutscene(hereUnfound, 'meet');
        const list = residents(curCity);
        const target = list.find(x => x.thId === hereUnfound.id);
        if (target) {
          const M = pmet();
          M[target.id] = M[target.id] || { n: target.n, job: target.job, city: curCity.id, fr: 15, times: 1, seed: target.seed, sex: target.sex, age: target.age, st: target.st, hist: true };
          registerMetForRecruit(target, 70);
        }
      }
    } catch (e) { console.error('th forced', e); }
    finally { UI.busy = false; if (typeof refresh === 'function') refresh(); }
  }

  if (typeof passDays === 'function') {
    const _pd = passDays;
    window.passDays = async function () {
      const r = await _pd.apply(this, arguments);
      try { await checkForcedHeroDiscovery(); } catch (e) {}
      return r;
    };
  }

  /* ---------- 12. 인물 열전 도감 UI (peopleWin 탭 확장) ---------- */
  function openChronicleWin(filter) {
    filter = filter || 'all';
    const found = (G && G.thFound) || {};
    const awake = (G && G.thAwake) || {};
    const total = TIME_HEROES.length;
    const fCnt = TIME_HEROES.filter(h => found[h.id]).length;
    const inF = (h, f) => f === 'king' ? !!h.kingName : f === 'ancient' ? h.roleType === 'ancient_hero'
      : f === 'hero' ? (h.roleType === 'prince' || h.roleType === 'general') && h.sex !== 'f' : f === 'heroine' ? h.sex === 'f' : true;
    const list = TIME_HEROES.filter(h => inF(h, filter));
    const cards = list.map(h => {
      const isF = !!found[h.id];
      const isA = !!awake[h.id];
      const cityNames = h.cities.map(cid => (G && G.cities && G.cities[cid]) ? G.cities[cid].name : cid).join('·');
      if (!isF) {
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>출현 지역: ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? '각성' : '발견'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? '왕 · 특별' : '왕'} · 가신 불가</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>무${h.st.str} 지${h.st.int} 전${h.st.tac} 매${h.st.cha} 상${h.st.biz} 제${h.st.cra}</small><small><b>특기:</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>열전 · 연대기 보기</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}년: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`인물 열전 도감 (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', '전체'], ['king', '조선 국왕'], ['hero', '세자·명장'], ['ancient', '삼국·고려'], ['heroine', '여성 위인']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← 인물정보</button>
      </div>
      <div class="pp-grid">${cards}</div>`, w => {
      w.classList.add('wide');
      w.querySelectorAll('canvas[data-thpt]').forEach(cv => { const h = HERO_BY_ID[cv.dataset.thpt]; try { drawPortrait(cv, { n: h.n, pt: h.pt, seed: shash('th_' + h.id), sex: h.sex || 'm', age: h.age || 35 }); } catch (e) {} });
      w.querySelectorAll('[data-cf]').forEach(b => b.addEventListener('click', () => openChronicleWin(b.dataset.cf)));
      w.querySelector('#th-back-pp').addEventListener('click', () => peopleWin('hist'));
    });
  }

  if (typeof peopleWin === 'function') {
    const _pw = peopleWin;
    window.peopleWin = function () {
      const r = _pw.apply(this, arguments);
      try {
        const top = document.querySelector('#win .tt-top');
        if (top && !top.querySelector('#th-open-chron')) {
          const btn = document.createElement('button');
          btn.id = 'th-open-chron';
          btn.className = 'tt-cat';
          btn.textContent = `★ 열전 도감 (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
          btn.addEventListener('click', () => openChronicleWin('all'));
          top.appendChild(btn);
        }
      } catch (e) {}
      return r;
    };
  }

  /* ---------- 13. 가신 보유 시 연구력·특기 보너스 연동 ---------- */
  if (typeof nationalResearch === 'function') {
    const _nr = nationalResearch;
    window.nationalResearch = function () {
      let v = _nr.apply(this, arguments);
      try {
        const has = id => (G.p && G.p.heroId === id) || retHas(id);
        let mul = 1;
        if (has('sejong')) mul *= 1.4;
        if (has('ganggamchan')) mul *= 1.25;
        if (has('taejong') && has('sejong')) mul *= 1.2;
        // 배율만 곱하면 영지가 없을 때(기본 0) 보너스도 0 → 배율만큼 기본 연구력(10 기준)도 더한다
        if (mul > 1) v = Math.round(v * mul + 10 * (mul - 1));
      } catch (e) {}
      return v;
    };
  }
})();