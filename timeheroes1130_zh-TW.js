/* timeheroes1130_zh-TW.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: '廣開土大王', realName: '高談德', hj: '廣開土大王', title: '永樂太王',
      era: '高句麗', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: '北方騎馬獵人', trueJob: '高句麗 永樂太王',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: '鐵甲騎馬陣', desc: '騎兵戰鬥力 +30%，北方行軍速度 +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: '平壤和會寧的集市上流傳著一個騎馬巨漢凝望鴨綠江對岸的傳聞。',
      rumor: '平壤和會寧一帶出現了一個單騎趕走女真騎兵的巨漢。眼神就像帝王一樣。',
      quote: '高句麗遼闊的疆土怎會變得如此狹小！讓我們再次開啟遼東！',
      cutsceneLine: '穿越千年歲月，永樂的旗幟再次在北方的風中飄揚。',
      bio: '高句麗第19代國王。十八歲即位，使百濟、契丹、肅慎、後燕屈服，救援新羅，稱霸東北亞。三十九歲早逝的遺恨撕開了時空裂縫，降臨於朝鮮北方。',
      chron: [[391, '即位為高句麗第19代國王，宣佈年號「永樂」'], [396, '使百濟58城700村臣服'], [400, '救援新羅，擊退倭寇'], [412, '駕崩，建立廣開土王碑']]
    },
    {
      id: 'eulji', n: '乙支文德', realName: '乙支文德', hj: '乙支文德', title: '薩水的智將',
      era: '高句麗', reign: '612年 薩水大捷', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: '清川江的船伕', trueJob: '高句麗 大莫離支',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: '薩水水攻', desc: '防禦戰·守城戰敵軍損失 +35%，外交口才 +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: '安州清川江渡口住著一位吟誦五言詩的奇怪老船伕。',
      rumor: '聽說安州清川江渡口的老船伕，只看一眼江水深淺就能吟出全殲大軍的計策。',
      quote: '你的神機妙算已穿透天際，如今知足而退如何？',
      cutsceneLine: '清川江的波濤上，迴盪著千年前吞沒隋朝大軍的五言詩。',
      bio: '高句麗嬰陽王時期的名將兼宰相。612年以誘敵戰和薩水大捷擊潰了隋朝113萬大軍的入侵。千年之後，他再次坐在清川江渡口，窺視外敵動向。',
      chron: [[612, '在薩水（清川江）大破隋將於仲文的30萬別動隊'], [612, '作《遺於仲文詩》']]
    },
    {
      id: 'gyebaek', n: '階伯', realName: '階伯', hj: '階伯', title: '黃山伐的決死將',
      era: '百濟', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: '公山城武藝師範', trueJob: '百濟 達率大將軍',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: '五千決死隊', desc: '劣勢戰鬥時我軍攻擊力 +40%，免疫士氣下降' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: '公州武術道場有一位每晚擦拭染血環刀的沉默師範。',
      rumor: '公州官衙武術道場有個劍客，每次比試都像拼上性命一樣。看來背後有很深的故事。',
      quote: '此生我不打赴死之戰，而要活著守護百姓。',
      cutsceneLine: '背對黃山伐的血紅晚霞，百濟最後的決死將再次拔劍。',
      bio: '百濟義慈王時期的達率。660年以五千決死隊在黃山伐四次擊退金庾信的五萬新羅軍，抗戰到底。他是懷著亡國之恨降臨錦江之畔的不屈武人。',
      chron: [[660, '率五千決死隊在黃山伐四戰四勝後壯烈戰死']]
    },
    {
      id: 'kimyusin', n: '金庾信', realName: '金庾信', hj: '金庾信', title: '興武大王',
      era: '新羅', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: '慶州道場大師範', trueJob: '新羅 太大角幹',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: '龍華香徒', desc: '部隊訓練度每月自動 +5，外交結盟成功率 +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: '慶州書院和道場裡有一位傳授花郎紀律的威嚴老將。',
      rumor: '慶州出現了一位劍術彷彿能劈開斷石山岩石的老將。年輕武士們像雲一樣聚攏過來。',
      quote: '要成就大業，先要斬斷自己的慾望。軍律就是國家的脊樑。',
      cutsceneLine: '斷石山劍鳴響起，統一三韓的新羅大將軍走了出來。',
      bio: '率領新羅花郎龍華香徒，在黃山伐、買肖城、伎伐浦之戰中取勝，完成三國統一的名將。死後被追尊為興武大王，如今想要整頓動搖的朝鮮綱紀。',
      chron: [[609, '15歲成為花郎，組建龍華香徒'], [660, '黃山伐之戰獲勝'], [668, '平定高句麗，主導三國統一'], [673, '去世，被追尊為興武大王']]
    },
    {
      id: 'gungye', n: '弓裔', realName: '弓裔', hj: '弓裔', title: '彌勒佛·泰封國主',
      era: '泰封', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: '獨眼山僧（道士）', trueJob: '泰封國主 彌勒佛',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: '觀心法', desc: '諜報·情報收集 +40%，提早發現欺詐與叛亂陰謀' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: '春川或開城的酒館裡，有一個戴金眼罩、能看穿人心的僧人。',
      rumor: '春川集市有個獨眼和尚，他只要看一眼，貪官汙吏就會自己招認罪行。真是怪事。',
      quote: '剛才是誰在咳嗽！……不過你的眼中沒有謊言。',
      cutsceneLine: '金色眼罩之後，看穿天下謊言的彌勒目光一閃。',
      bio: '從被新羅王室拋棄的庶子到建立後高句麗（泰封）的風雲人物。以卓越的口才和改革政治開闢了亂世，卻因晚年的瘋狂被王建驅逐。如今穿越時空，他會成為救世主還是暴君，全看主公。',
      chron: [[901, '建立後高句麗'], [904, '改國號為摩震，遷都鐵原'], [911, '改國號為泰封'], [918, '因王建政變被驅逐並身亡']]
    },
    {
      id: 'ganggamchan', n: '姜邯贊', realName: '姜邯贊', hj: '姜邯贊', title: '文曲星的化身',
      era: '高麗', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: '落星垈相士·老訓長', trueJob: '高麗 上元帥',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: '龜州風暴', desc: '研究力 +25%，雨天·守城戰我軍損失 -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: '漢陽或義州的書院裡有一位身材矮小卻精通夜空與兵法的老訓長。',
      rumor: '漢陽書院的小個子老訓長只看風向就猜中了三天後的大雨。不是一般的書生。',
      quote: '為將者，在拔劍之前要先讀懂天上的風與地上的水脈。',
      cutsceneLine: '文曲星從夜空墜落，擊敗契丹十萬大軍的老宰相露出微笑。',
      bio: '被稱為文曲星化身的高麗名相兼名將。年過七十以上元帥之職出征，在1019年龜州大捷中殲滅了契丹蕭排押的十萬大軍。',
      chron: [[983, '文科狀元及第'], [1018, '被任命為西北面行營都統使'], [1019, '興化鎮水攻與龜州大捷大勝'], [1031, '享年84歲去世']]
    },
    {
      id: 'cheok', n: '拓俊京', realName: '拓俊京', hj: '拓俊京', title: '高麗劍聖',
      era: '高麗', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: '咸興獵虎人', trueJob: '高麗東北面武臣',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: '單身吶喊', desc: '單挑勝率 +40%，攻城戰突破城牆速度2倍' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: '咸興和鏡城的獵場有一個赤手空拳斬殺女真騎兵的怪力獵人。',
      rumor: '聽說咸興獵場住著一個瘋狂的劍客，別說老虎，連女真掠奪者都能單槍匹馬砍翻。',
      quote: '我不需要什麼權力的甜頭。只要告訴我該砍開哪座敵城的城門！',
      cutsceneLine: '躍上城牆的唯一一把劍，劈開敵陣正中央。',
      bio: '高麗中期隨尹瓘開拓東北九城，在英州、吉州之戰中每次都單身衝入敵陣開啟城門的傳奇劍聖。在政治劇變後被流放，懷著遺恨迴歸純粹的武人。',
      chron: [[1107, '以尹瓘別武班副將身份參加征伐女真'], [1108, '單身突破英州·吉州城的戰功'], [1126, '鎮壓李資謙之亂後失勢']]
    },
    {
      id: 'gongmin', n: '恭愍王', realName: '王顓', hj: '恭愍王', title: '反元改革君主·天才畫家',
      era: '高麗', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: '開城隱居畫員', trueJob: '高麗第31代國王',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: '天山大獵圖', desc: '文化·藝術研究 +35%，拒絕外國要求的懲罰減半' },
      synergy: ['gungye'], unlockFr: 30,
      hint: '開城滿月臺遺址有一位一邊畫王妃肖像一邊落淚的高貴畫家。',
      rumor: '開城集市有一位一支筆就能把山河畫得栩栩如生的貴公子。不是普通的畫員。',
      quote: '我斬斷了元朝的鎖鏈，奪回了北方……這一次一定要把自主改革進行到底。',
      cutsceneLine: '在高麗青瓷色的霧靄中，手持畫筆、懷著自主獨立氣概的改革君主出現了。',
      bio: '高麗第31代國王。清洗親元勢力，以武力收復雙城總管府，也是一位傑出的書畫家。魯國公主死後改革受挫，他要在朝鮮的開城再次追夢。',
      chron: [[1351, '即位為高麗第31代國王'], [1356, '清洗奇轍，收復雙城總管府'], [1366, '設立田民辨整都監'], [1374, '遇弒']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: '思悼世子', realName: '李愃', hj: '思悼世子', title: '悲運的武人世子',
      era: '朝鮮', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: '戴面具的武藝教官', trueJob: '朝鮮 莊獻世子',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: '武藝十八技', desc: '近戰部隊攻擊力 +25%，武藝訓練效率2倍' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: '漢陽或水原的武術道場裡，每晚會出現一個揮舞木劍的面具武人。',
      rumor: '水原道場有個男人每晚戴著面具施展朝鮮十八技武藝。他有一雙悲傷的眼睛。',
      quote: '米櫃的黑暗已經結束了！我要用我的劍和氣概守護兒子祘夢想的世界。',
      cutsceneLine: '在破碎的木米櫃之後，被壓抑的武人世子的劍氣劃破夜空。',
      bio: '英祖之子、正祖之父。擁有出色的武藝和藝術感，卻在黨爭和與父王的矛盾中因壬午禍變死於米櫃。穿越時空後，他找回了武人的氣概。',
      chron: [[1735, '出生'], [1749, '開始代理聽政'], [1762, '因壬午禍變享年28歲去世']]
    },
    {
      id: 'sohyeon', n: '昭顯世子', realName: '李汪', hj: '昭顯世子', title: '悲運的改革世子',
      era: '朝鮮', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: '西學譯官·北京商人', trueJob: '朝鮮 昭顯世子',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: '湯若望的天球儀', desc: '海外貿易利潤 +35%，西洋·近代技術研究期間 -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: '義州和漢陽的集市上有一位帶著西洋天文書和世界地圖的年輕譯官。',
      rumor: '義州集市有個譯官，據說在北京跟西洋神父學過天文學。經商本領也是天才級的。',
      quote: '現在不是隻會罵人蠻夷的時候。要用西洋科學讓朝鮮提前一百年！',
      cutsceneLine: '黃銅天球儀轉動，緊閉的朝鮮改革之門再次開啟。',
      bio: '仁祖長子。丙子胡亂後在清朝瀋陽當人質期間經營大農場，救出了朝鮮俘虜，並向湯若望神父學習西洋科學。懷著回國後離奇死去的遺恨，與時間旅行者攜手。',
      chron: [[1612, '出生'], [1637, '丙子胡亂後開始在瀋陽的人質生活'], [1644, '在北京與湯若望交流'], [1645, '回國僅兩個月便猝死']]
    },
    {
      id: 'yisunsin', n: '李舜臣', realName: '李舜臣', hj: '李舜臣', title: '忠武公·海上軍神',
      era: '朝鮮', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: '李舜臣',
      cities: ['suncheon', 'naju'], disguiseJob: '全羅左水使·造船所都匠', trueJob: '三道水軍統制使',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: '鶴翼陣·龜船', desc: '海戰戰鬥力 +50%，戰艦建造費 -30%，軍糧消耗 -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: '順天渡口和官衙裡有一位檢查龜船圖紙的剛直武將。',
      rumor: '順天港有位將軍在建造包著鐵甲的奇怪戰艦。百姓們像敬天一樣追隨他。',
      quote: '臣還有十二艘船。必死則生，必生則死。',
      cutsceneLine: '劃破南海的驚濤駭浪，鶴翼般展開的艦隊上鼓聲迴盪。',
      bio: '壬辰倭亂時創下二十三戰二十三勝不敗神話的聖雄。在玉浦、閒山島、鳴梁、露梁殲滅倭國水軍保衛國家，並透過建造龜船和經營屯田實現了自立國防。',
      chron: [[1545, '生於漢陽'], [1591, '赴任全羅左水使'], [1592, '玉浦·閒山島大捷'], [1597, '鳴梁海戰以13艘船大勝'], [1598, '露梁海戰中戰死']]
    },
    {
      id: 'nami', n: '南怡', realName: '南怡', hj: '南怡', title: '白頭山的青年名將',
      era: '朝鮮', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: '北方青年軍官', trueJob: '朝鮮 兵曹判書',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: '北征歌的氣概', desc: '北方·滿洲戰鬥攻擊力 +30%，討伐叛亂獎勵1.5倍' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: '鏡城和會寧的酒館裡有一位吟誦白頭山詩句、氣概非凡的青年武士。',
      rumor: '會寧酒館出現了一位二十六歲就一口氣砍倒數十名女真人、然後吟詩的年輕將領。',
      quote: '白頭山石磨刀盡，豆滿江水飲馬無！',
      cutsceneLine: '北風中，懷著白頭山精氣的青年將領長劍閃光。',
      bio: '十七歲武科狀元，二十六歲升任兵曹判書，平定李施愛之亂和建州女真的天才武將。因柳子光誣告二十八歲早逝，如今他要化解遺恨，再次奔赴北方。',
      chron: [[1441, '出生'], [1457, '17歲武科狀元及第'], [1467, '討伐李施愛之亂和建州女真'], [1468, '因謀反誣告28歲被處死']]
    },
    {
      id: 'kimdeokryeong', n: '金德齡', realName: '金德齡', hj: '金德齡', title: '忠壯公·無等山的裨將',
      era: '朝鮮', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: '無等山獵虎人', trueJob: '湖南忠勇將義兵將',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: '石底村的裨將', desc: '義兵招募費 -40%·招募量 +50%，山地戰鬥力 +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: '光州獵場住著一個徒手捕捉山虎的怪力青年。',
      rumor: '光州無等山有個把百斤鐵錘當柺杖揮舞的獵虎人。倭軍只聽名字就會發抖。',
      quote: '即使朝廷懷疑我，只要百姓呼喚，我就會奔去！湖南的義兵們，隨我來！',
      cutsceneLine: '伴隨著震動無等山山谷的咆哮，長著翅膀的義兵將從天而降。',
      bio: '出身光州無等山的傳奇義兵將。以神出鬼沒的武藝令倭軍膽寒，卻因被誣牽連李夢鶴之亂，二十九歲死於獄中。',
      chron: [[1567, '生於光州'], [1593, '起兵舉義，獲宣祖授予忠勇將稱號'], [1596, '因誣告入獄，死於獄中']]
    },
    {
      id: 'imkyeongeop', n: '林慶業', realName: '林慶業', hj: '林慶業', title: '忠愍公·白馬山城之虎',
      era: '朝鮮', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: '林慶業',
      cities: ['uiju', 'ganggye'], disguiseJob: '義州府尹·西北護衛大將', trueJob: '白馬山城守城將',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: '白馬山城鐵壁', desc: '守城防禦力 +45%，對清·女真戰鬥力 +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: '義州官衙和城牆上有一位警戒北方的堅毅武將。',
      rumor: '聽說在義州白馬山城的林將軍面前，清朝十萬大軍也不敢攻城，只得掉頭回去。',
      quote: '只要我還活著，就不會讓一個敵兵越過這道城門！',
      cutsceneLine: '鴨綠江刀割般的寒風中，連清朝大軍都要繞道而行的白馬山城守護者巍然屹立。',
      bio: '丙子胡亂時鐵桶般守住義州白馬山城、迫使清軍繞道的名將。即使在清太宗面前也不屈服，回國後卻因金自點陷害死於獄中。',
      chron: [[1594, '生於忠州'], [1633, '在義州修築白馬山城'], [1636, '丙子胡亂時死守白馬山城'], [1646, '因陷害死於獄中']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: '太祖 李成桂', realName: '李成桂', hj: '太祖', title: '朝鮮開國神弓',
      era: '朝鮮', reign: '1392~1398', roleType: 'drifter_king', kingName: '太祖',
      cities: ['hamheung', 'jeonju'], disguiseJob: '咸興神箭獵人', trueJob: '朝鮮第1代國王 太祖',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: '百發百中的神弓', desc: '弓兵·騎兵戰鬥力 +30%，對倭寇·女真作戰勝利獎勵' },
      synergy: ['taejong'], unlockFr: 30,
      hint: '咸興獵場有一位能射穿百步外松果的白髮神箭手。',
      rumor: '咸興出現了一位老將，據說一箭就能射斷倭寇將領的頭盔帶。',
      quote: '拉弓時心若動搖，國家也會動搖。你要開創新時代嗎？',
      cutsceneLine: '荒山大捷的神弓、開創朝鮮的創業君主拉開了弓弦。',
      bio: '高麗末年擊破紅巾軍、倭寇、女真，以威化島回軍開創朝鮮的第1代國王。',
      chron: [[1380, '荒山大捷大勝'], [1388, '威化島回軍'], [1392, '建立朝鮮']]
    },
    {
      id: 'jeongjong', n: '定宗', realName: '李芳果', hj: '定宗', title: '擊毬豪傑君主',
      era: '朝鮮', reign: '1398~1400', roleType: 'drifter_king', kingName: '定宗',
      cities: ['gaeseong'], disguiseJob: '開城擊毬師範', trueJob: '朝鮮第2代國王 定宗',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: '靈活的調停', desc: '防止家臣忠誠度下降，騎兵訓練速度 +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: '開城的庭院裡有一位喜歡騎馬擊毬的豪爽武人。',
      rumor: '開城有一位擊毬打得出神入化、逗得人們哈哈大笑的豪爽兩班。',
      quote: '被權力矇蔽雙眼，連兄弟都會失去。退一步，天下自安。',
      cutsceneLine: '避開血雨腥風、選擇開城安寧的第2代國王豪爽大笑。',
      bio: '在討伐倭寇中立功的猛將，王子之亂後將王位讓給弟弟太宗，安享天年的第2代國王。',
      chron: [[1398, '即位為朝鮮第2代國王'], [1399, '還都開京'], [1400, '讓位於太宗']]
    },
    {
      id: 'taejong', n: '太宗 李芳遠', realName: '李芳遠', hj: '太宗', title: '鐵血君主',
      era: '朝鮮', reign: '1400~1418', roleType: 'drifter_king', kingName: '太宗',
      cities: ['hanyang', 'gaeseong'], disguiseJob: '鐵血劍客·幕後謀士', trueJob: '朝鮮第3代國王 太宗',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: '鐵血王權', desc: '鎮壓叛亂·勢道家 +40%，徵稅效率 +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: '開城善竹橋附近的酒館或漢陽，有一位眼神冰冷的謀士在喝酒。',
      rumor: '開城酒館裡一個吟誦「如此又如何，如彼又如何」的男人，一句話就讓三個貪官噤若寒蟬。',
      quote: '一切惡名與鮮血都由我來揹負。你只管開創太平盛世！',
      cutsceneLine: '獨自承受血染王冠之重的鐵血君主李芳遠睜開了雙眼。',
      bio: '經過兩次王子之亂，革除私兵，整頓六曹直啟制和號牌法，奠定朝鮮五百年統治基礎的第3代國王。',
      chron: [[1400, '即位為朝鮮第3代國王'], [1401, '設定申聞鼓'], [1413, '實施號牌法'], [1418, '讓位於世宗']]
    },
    {
      id: 'sejong', n: '世宗大王', realName: '李祹', hj: '世宗大王', title: '海東堯舜·聖君',
      era: '朝鮮', reign: '1418~1450', roleType: 'drifter_king', kingName: '世宗',
      cities: ['hanyang'], disguiseJob: '隱居集賢殿的大儒', trueJob: '朝鮮第4代國王 世宗',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: '集賢殿與訓民正音', desc: '全領域研究速度 +40%，城市教育·民心每月上升' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: '漢陽書院和工坊裡有一位研究新文字和天文儀器的溫和大儒。',
      rumor: '聽說漢陽書院有一位了不起的學者，連奴婢出身的工匠都能與之平等地徹夜討論科學。',
      quote: '你的知識從何而來並不重要。只要能救活飢餓、不識字的百姓，我們就一起努力。',
      cutsceneLine: '在集賢殿永不熄滅的燈火下，開啟二十八字之光的聖君露出微笑。',
      bio: '創制訓民正音，推動測雨器、自擊漏等科學革新，開拓四郡六鎮，帶領朝鮮迎來最輝煌黃金時代的第4代國王。武力不高，但智力、魅力、製造、商業皆達巔峰。',
      chron: [[1418, '即位為第4代國王'], [1434, '完成自擊漏·甲寅字'], [1443, '創制訓民正音'], [1446, '頒佈訓民正音']]
    },
    {
      id: 'munjong', n: '文宗', realName: '李珦', hj: '文宗', title: '火車的設計者',
      era: '朝鮮', reign: '1450~1452', roleType: 'drifter_king', kingName: '文宗',
      cities: ['hanyang'], disguiseJob: '漢陽火車設計工匠', trueJob: '朝鮮第5代國王 文宗',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: '文宗火車', desc: '工坊製造效率 +35%，火炮·火車威力 +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: '漢陽工坊裡有一位邊咳嗽邊繪製火車圖紙的細膩工匠。',
      rumor: '漢陽工坊有個體弱的書生，在設計一種一次能射出一百支箭的車。',
      quote: '只要身體允許，我就要設計出守護百姓和兒子的盾牌。',
      cutsceneLine: '精巧的火車設計圖上，閃耀著短暫卻燦爛的第5代國王的智慧。',
      bio: '世宗長子，主導測雨器和文宗火車的開發、編纂《東國兵鑑》的天才君主，卻因體弱早逝。',
      chron: [[1442, '世子時期主導發明測雨器'], [1450, '即位為第5代國王'], [1451, '製造火車並完成《高麗史》']]
    },
    {
      id: 'danjong', n: '端宗', realName: '李弘暐', hj: '端宗', title: '悲運的少年君主',
      era: '朝鮮', reign: '1452~1455', roleType: 'prince', kingName: '端宗',
      cities: ['wonju'], disguiseJob: '清泠浦的少年書生', trueJob: '朝鮮第6代國王 端宗',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: '清泠浦的純潔魂魄', desc: '民心恢復 +50%，家臣忠誠度每月 +3，防止叛亂' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: '原州江邊有一位每逢月夜吹笛吟誦杜鵑詩的少年書生。',
      rumor: '原州江邊有個十七歲左右的貴公子吟誦悲傷的詩，聽到的人無不落淚。',
      quote: '這一次我不再做任何人的傀儡，要堂堂正正地活在百姓身邊。',
      cutsceneLine: '在月光下清泠浦的水霧中，眼神清澈的少年君主走了出來。',
      bio: '十二歲即位，卻在癸酉靖難中被叔父世祖奪去王位，十七歲在甯越被賜毒藥的第6代國王。',
      chron: [[1452, '12歲即位為第6代國王'], [1453, '癸酉靖難'], [1455, '退位為上王'], [1457, '在甯越清泠浦被賜死']]
    },
    {
      id: 'sejo', n: '世祖', realName: '李瑈', hj: '世祖', title: '首陽大君·強權君主',
      era: '朝鮮', reign: '1455~1468', roleType: 'drifter_king', kingName: '世祖',
      cities: ['chungju', 'hanyang'], disguiseJob: '山寺巡禮的武人', trueJob: '朝鮮第7代國王 世祖',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: '職田法與六曹直啟', desc: '軍事訓練·徵兵速度 +25%，強化中央統治力' },
      synergy: ['danjong'], unlockFr: 30,
      hint: '往來於忠州山寺和酒館整理兵書的威嚴武人。',
      rumor: '忠州山寺住著一個渾身傷疤、卻散發著能號令數十將領氣勢的男人。',
      quote: '我有當王的面相嗎？……不，現在我只想和你一起樹立法度與軍紀。',
      cutsceneLine: '踏過癸酉血雨的首陽大君，懷著沉重的懺悔與野心出現。',
      bio: '透過癸酉靖難即位，恢復六曹直啟制、實施職田法、著手編纂《經國大典》，建立強大王權的第7代國王。',
      chron: [[1453, '癸酉靖難'], [1455, '即位為第7代國王'], [1460, '著手編纂《經國大典》'], [1467, '鎮壓李施愛之亂']]
    },
    {
      id: 'yejong', n: '睿宗', realName: '李晄', hj: '睿宗', title: '十四個月的年輕君王',
      era: '朝鮮', reign: '1468~1469', roleType: 'drifter_king', kingName: '睿宗',
      cities: ['hanyang'], disguiseJob: '漢陽法典校正官', trueJob: '朝鮮第8代國王 睿宗',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: '整頓法典', desc: '城市治安·秩序管理費用 -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: '漢陽書院裡有一位徹夜校對《經國大典》條文的年輕書生。',
      rumor: '漢陽書院有個年輕官員，為南怡將軍一案徹夜苦惱，一邊修改法典。',
      quote: '我要糾正短暫治世留下的汙點，不讓忠臣蒙冤。',
      cutsceneLine: '翻過《經國大典》的最後一頁，年輕的第8代國王下定決心。',
      bio: '在《經國大典》即將完成之際，在位僅十四個月、二十歲便駕崩的第8代國王。',
      chron: [[1468, '即位為第8代國王'], [1469, '《經國大典》完成前夕駕崩']]
    },
    {
      id: 'seongjong', n: '成宗', realName: '李娎', hj: '成宗', title: '《經國大典》的完成者',
      era: '朝鮮', reign: '1469~1494', roleType: 'drifter_king', kingName: '成宗',
      cities: ['hanyang'], disguiseJob: '弘文館大學者', trueJob: '朝鮮第9代國王 成宗',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: '頒佈《經國大典》', desc: '全城市內政開發效率 +25%，教育上升' },
      synergy: [], unlockFr: 25,
      hint: '漢陽書院和官衙裡有一位討論法典與印刷術的端正書生。',
      rumor: '漢陽弘文館舊址附近出現了一位精通法度與學問的年輕大學者。',
      quote: '唯有法紀端正、士人敢言，國家才能延續百年。',
      cutsceneLine: '懷抱朝鮮統治的脊樑《經國大典》，守成的明君挺身而出。',
      bio: '最終頒佈《經國大典》，設立弘文館並起用士林，完善朝鮮制度與文化的第9代國王。',
      chron: [[1469, '即位為第9代國王'], [1485, '最終頒佈《經國大典》']]
    },
    {
      id: 'yeonsan', n: '燕山君', realName: '李㦕', hj: '燕山君', title: '瘋狂的風流客',
      era: '朝鮮', reign: '1494~1506', roleType: 'drifter_king', kingName: '燕山君',
      cities: ['ganghwa'], disguiseJob: '江華島的瘋狂風流客', trueJob: '朝鮮第10代國王 燕山君',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: '禁斷的風流', desc: '演出場所·文化收益 +40%，黑道威懾獎勵' },
      synergy: [], unlockFr: 30,
      hint: '江華島酒館裡有一個舉著紅酒杯吟誦激昂詩句的男人。',
      rumor: '江華島酒館有個貴公子，詩寫得絕妙，可一不高興就掀桌子。',
      quote: '為了報母親的血淚之仇，我與全世界為敵……你不會拋棄我吧？',
      cutsceneLine: '在紛飛的紅色花瓣和瘋狂的詩句中，悲劇暴君現出了身影。',
      bio: '因戊午·甲子士禍和暴政，被中宗反正廢黜的第10代國王。擅長藝術與詩文，卻因深深的傷痛而失控。',
      chron: [[1494, '即位為第10代國王'], [1498, '戊午士禍'], [1504, '甲子士禍'], [1506, '被中宗反正廢黜']]
    },
    {
      id: 'jungjong', n: '中宗', realName: '李懌', hj: '中宗', title: '苦惱的改革君主',
      era: '朝鮮', reign: '1506~1544', roleType: 'drifter_king', kingName: '中宗',
      cities: ['hanyang'], disguiseJob: '漢陽中道官僚', trueJob: '朝鮮第11代國王 中宗',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: '賢良科薦舉', desc: '酒館·鄉邑優秀人才出現率及錄用成功率 +20%' },
      synergy: [], unlockFr: 25,
      hint: '漢陽官衙前有一位在改革與穩定之間苦惱的中年書生。',
      rumor: '漢陽有位謹慎的兩班，惋惜趙光祖的改革，四處尋訪人才。',
      quote: '激進改革招來流血，安於現狀招來腐敗。你能把握好平衡嗎？',
      cutsceneLine: '在勳舊與士林的激流中尋找中庸之道的第11代國王走了過來。',
      bio: '透過中宗反正即位，與趙光祖一同嘗試賢良科、廢除昭格署等改革的第11代國王。',
      chron: [[1506, '透過中宗反正即位'], [1519, '己卯士禍']]
    },
    {
      id: 'injong', n: '仁宗', realName: '李峼', hj: '仁宗', title: '八個月的春天',
      era: '朝鮮', reign: '1544~1545', roleType: 'drifter_king', kingName: '仁宗',
      cities: ['hanyang'], disguiseJob: '漢陽藥鋪的孝子書生', trueJob: '朝鮮第12代國王 仁宗',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: '仁慈春風', desc: '醫院·藥鋪衛生效果 +40%，民心自然恢復增加' },
      synergy: [], unlockFr: 25,
      hint: '漢陽藥鋪裡有一位替貧窮病人付藥錢的仁慈書生。',
      rumor: '漢陽藥鋪有一位天使般的書生，自己身體虛弱，卻替窮苦百姓付清所有藥錢。',
      quote: '那僅僅八個月的春天，如今我想和你一起讓它長久延續。',
      cutsceneLine: '伴著溫暖的春風，愛民如子的仁慈第12代國王露出微笑。',
      bio: '品性仁慈、至孝，深受士林期待，卻在位八個月便早逝的第12代國王。',
      chron: [[1544, '即位為第12代國王'], [1545, '在位八個月駕崩']]
    },
    {
      id: 'myeongjong', n: '明宗', realName: '李峘', hj: '明宗', title: '風暴中的君主',
      era: '朝鮮', reign: '1545~1567', roleType: 'drifter_king', kingName: '明宗',
      cities: ['haeju'], disguiseJob: '黃海道暗行巡察官', trueJob: '朝鮮第13代國王 明宗',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: '整肅黃海道治安', desc: '盜賊·山賊出現減少，治安投資效果 +30%' },
      synergy: [], unlockFr: 25,
      hint: '海州集市上有一位偷偷記錄百姓怨聲的年輕書生。',
      rumor: '海州出現了一位一絲不苟的書生，打探林巨正的傳聞，翻查貪官的賬簿。',
      quote: '擺脫外戚的陰影，如今我終於能親眼看到百姓的眼淚了。',
      cutsceneLine: '揭開垂簾聽政的陰影，自立而起的第13代國王挺身而出。',
      bio: '經歷文定王后攝政、乙巳士禍、林巨正之亂等動盪時期，探索親政之路的第13代國王。',
      chron: [[1545, '即位為第13代國王，乙巳士禍'], [1555, '乙卯倭變，備邊司常設化'], [1559, '林巨正之亂']]
    },
    {
      id: 'seonjo', n: '宣祖', realName: '李昖', hj: '宣祖', title: '亂世的人才鑑定師',
      era: '朝鮮', reign: '1567~1608', roleType: 'drifter_king', kingName: '宣祖',
      cities: ['uiju', 'hanyang'], disguiseJob: '義州避難學者', trueJob: '朝鮮第14代國王 宣祖',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: '慧眼識才', desc: '人才錄用費用·難度 -25%，外交使節效率 +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: '義州渡口有一位憂心忡忡地望著南方的敏感學者。',
      rumor: '義州酒館有位兩班，識人才能如神，卻又疑心很重。',
      quote: '這一次我不會逃往義州。只要你一馬當先，我就為你召集天下英才。',
      cutsceneLine: '在鴨綠江的霧中召集亂世英才的第14代國王抬起了頭。',
      bio: '首位旁系出身的國王，提拔了李舜臣、柳成龍、許浚等當代頂尖人才，卻經歷了壬辰倭亂和黨爭的考驗。',
      chron: [[1567, '即位為第14代國王'], [1592, '壬辰倭亂爆發，播遷義州'], [1598, '倭亂結束']]
    },
    {
      id: 'gwanghae', n: '光海君', realName: '李琿', hj: '光海君', title: '務實中立外交家',
      era: '朝鮮', reign: '1608~1623', roleType: 'drifter_king', kingName: '光海君',
      cities: ['jeju', 'ganghwa'], disguiseJob: '濟州流放外交家', trueJob: '朝鮮第15代國王 光海君',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: '務實中立外交', desc: '外交費用 -30%，大同法貿易收益 +25%，戰後恢復速度2倍' },
      synergy: [], unlockFr: 30,
      hint: '濟州港口有一位犀利的流放者，在議論海對岸明、後金、日本的局勢。',
      rumor: '濟州流放來一位奇人，他看透了在明與後金之間拯救國家的計策。',
      quote: '名分能讓百姓吃飽嗎？活下去才是最大的大義！',
      cutsceneLine: '迎著濟州狂野的海風，超越時代的務實外交君主目光如炬。',
      bio: '實施大同法、刊行《東醫寶鑑》，以明與後金之間的中立外交重建戰後朝鮮，卻被仁祖反正廢黜的第15代國王。',
      chron: [[1608, '即位為第15代國王，在京畿道實施大同法'], [1613, '刊行《東醫寶鑑》'], [1619, '派遣姜弘立出兵與中立外交'], [1623, '被仁祖反正廢黜']]
    },
    {
      id: 'injo', n: '仁祖', realName: '李倧', hj: '仁祖', title: '南漢山城的苦惱',
      era: '朝鮮', reign: '1623~1649', roleType: 'drifter_king', kingName: '仁祖',
      cities: ['ganghwa', 'hanyang'], disguiseJob: '巡察南漢山城的書生', trueJob: '朝鮮第16代國王 仁祖',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: '城郭修繕令', desc: '城牆建設·修繕費用 -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: '江華島城牆上有一位徘徊警戒北方、憂心忡忡的兩班。',
      rumor: '江華島有個兩班一邊巡視城牆一邊說「絕不再受三田渡之辱」。',
      quote: '也許昭顯說的是對的……這一次，請幫我培養守護國家的力量。',
      cutsceneLine: '衝破白雪覆蓋的南漢山城的寒氣，第16代國王再次下定決心。',
      bio: '透過仁祖反正即位，卻經歷了李適之亂和丁卯·丙子胡亂考驗的第16代國王。',
      chron: [[1623, '透過仁祖反正即位'], [1627, '丁卯胡亂'], [1636, '丙子胡亂']]
    },
    {
      id: 'hyojong', n: '孝宗', realName: '李峼', hj: '孝宗', title: '北伐的鳥銃君主',
      era: '朝鮮', reign: '1649~1659', roleType: 'drifter_king', kingName: '孝宗',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: '御營廳鳥銃教官', trueJob: '朝鮮第17代國王 孝宗',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: '御營廳北伐軍', desc: '鳥銃·步槍部隊火力 +25%，北方遠征士氣上升' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: '平壤兵營和酒館裡有一位培養精銳鳥銃兵的魁梧教官。',
      rumor: '平壤有個魁梧武官，鳥銃射擊教得出神入化。聽說他一心要北伐。',
      quote: '我沒有忘記瀋陽的屈辱！讓我們用精銳鳥銃軍奪回北方的氣概！',
      cutsceneLine: '在硝煙瀰漫的練兵場那頭，懷著北伐夢想的第17代國王發號施令。',
      bio: '克服在瀋陽當人質的屈辱，培養御營廳準備北伐，並在羅禪征伐中獲勝的第17代國王。',
      chron: [[1649, '即位為第17代國王'], [1654, '第1次羅禪征伐勝利'], [1658, '第2次羅禪征伐勝利']]
    },
    {
      id: 'hyeonjong', n: '顯宗', realName: '李昖', hj: '顯宗', title: '大饑荒救恤君主',
      era: '朝鮮', reign: '1659~1674', roleType: 'drifter_king', kingName: '顯宗',
      cities: ['hanyang', 'cheongju'], disguiseJob: '庚申大饑荒救恤官', trueJob: '朝鮮第18代國王 顯宗',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: '賑恤廳救恤', desc: '乾旱·饑荒損失 -50%，農業·人口恢復速度2倍' },
      synergy: [], unlockFr: 25,
      hint: '漢陽或清州集市上有一位給饑民分發糧食的官員。',
      rumor: '清州集市有位仁慈的救恤官，開啟糧倉養活飢餓的百姓。',
      quote: '百姓若餓死，禮訟之爭又有何用！先種救荒作物吧。',
      cutsceneLine: '像甘霖一樣把糧食分給乾旱田野的第18代國王走了過來。',
      bio: '在禮訟之爭和朝鮮最嚴重的庚申大饑荒中，致力於救濟百姓和推廣大同法的第18代國王。',
      chron: [[1659, '即位為第18代國王'], [1670, '指揮庚申大饑荒救恤']]
    },
    {
      id: 'sukjong', n: '肅宗', realName: '李焞', hj: '肅宗', title: '常平通寶的棋客',
      era: '朝鮮', reign: '1674~1720', roleType: 'drifter_king', kingName: '肅宗',
      cities: ['dongnae', 'hanyang'], disguiseJob: '常平通寶錢商', trueJob: '朝鮮第19代國王 肅宗',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: '常平通寶流通', desc: '所有店鋪·集市收益 +30%，貿易差價 +20%' },
      synergy: [], unlockFr: 30,
      hint: '東萊和漢陽的集市上有一位議論銅錢流通和守護鬱陵島的大商人。',
      rumor: '東萊集市出現了一位大商人，一串常平通寶就能左右八道物價。',
      quote: '錢要流通國家才能活，國境要立碑領土才能守住！',
      cutsceneLine: '伴著常平通寶清脆的銅錢聲，王權強大的第19代國王挺身而出。',
      bio: '以換局政治行使強大王權，推動常平通寶全國流通、建立白頭山定界碑、支援安龍福守護鬱陵島的第19代國王。',
      chron: [[1674, '即位為第19代國王'], [1678, '常平通寶全國流通'], [1712, '建立白頭山定界碑']]
    },
    {
      id: 'gyeongjong', n: '景宗', realName: '李昀', hj: '景宗', title: '溫和的書法君主',
      era: '朝鮮', reign: '1720~1724', roleType: 'drifter_king', kingName: '景宗',
      cities: ['hanyang'], disguiseJob: '漢陽藥鋪書法家', trueJob: '朝鮮第20代國王 景宗',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: '溫和德治', desc: '緩和家臣間衝突，文化·書畫工坊收益 +25%' },
      synergy: [], unlockFr: 25,
      hint: '漢陽藥鋪旁有一位默默寫書法的溫和書生。',
      rumor: '漢陽藥鋪住著一位書生，身體雖弱，字和人品卻像玉一樣清澈。',
      quote: '我不想用黨爭的刀刃，而是想用一帖溫暖的湯藥和書法撫慰人心。',
      cutsceneLine: '伴著寧靜的墨香，在激流中也堅守溫和的第20代國王向你問候。',
      bio: '張禧嬪之子，在體弱多病和辛壬士禍的旋渦中依然保持溫和品性的第20代國王。',
      chron: [[1720, '即位為第20代國王'], [1724, '駕崩']]
    },
    {
      id: 'yeongjo', n: '英祖', realName: '李昑', hj: '英祖', title: '蕩平與均役的老君主',
      era: '朝鮮', reign: '1724~1776', roleType: 'drifter_king', kingName: '英祖',
      cities: ['hanyang'], disguiseJob: '清溪川疏浚監督官', trueJob: '朝鮮第21代國王 英祖',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: '蕩平策·均役法', desc: '土木·道路·下水工程費 -35%，稅收穩定與民心上升' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: '漢陽有位一絲不苟的老人，親自測量清溪川水道並鼓勵民夫。',
      rumor: '漢陽河邊有位老監督官，大聲疾呼要把軍布減半、疏通水道。',
      quote: '我治國五十二年養活了百姓……卻唯獨沒能給兒子愃當個好父親。',
      cutsceneLine: '在清溪川的新水道上，朝鮮在位最久的中興君主英祖拄杖而立。',
      bio: '在位五十二年，以蕩平策、均役法、疏浚清溪川帶領朝鮮中興，卻留下思悼世子悲劇的第21代國王。',
      chron: [[1724, '即位為第21代國王'], [1750, '實施均役法'], [1760, '完成清溪川疏浚']]
    },
    {
      id: 'jeongjo', n: '正祖', realName: '李祘', hj: '正祖', title: '改革君主·華城的設計者',
      era: '朝鮮', reign: '1776~1800', roleType: 'drifter_king', kingName: '正祖',
      cities: ['suwon', 'hanyang'], disguiseJob: '水原華城都匠·奎章閣學士', trueJob: '朝鮮第22代國王 正祖',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: '辛亥通共·修築華城', desc: '建設費 -25%，商業收益 +25%，弓兵命中·威力 +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: '水原城址有一位展開舉重機圖紙、檢查弓弦的氣度不凡的都匠。',
      rumor: '水原出現了一位奇特的都匠，主張用舉重機築城，並給商人開放自由買賣。',
      quote: '我是思悼世子的兒子！我要憑實力而非出身開啟朝鮮的新黎明！',
      cutsceneLine: '在水原華城宏偉的城牆上，迴盪著改革君主正祖堅定的聲音。',
      bio: '設立奎章閣、實施辛亥通共、修築水原華城、建立壯勇營，帶領朝鮮後期文藝復興的第22代國王。精通商業、製造和學問。',
      chron: [[1776, '即位為第22代國王，設立奎章閣'], [1791, '推行辛亥通共'], [1796, '水原華城竣工']]
    },
    {
      id: 'sunjo', n: '純祖', realName: '李玜', hj: '純祖', title: '解放公奴婢的君主',
      era: '朝鮮', reign: '1800~1834', roleType: 'drifter_king', kingName: '純祖',
      cities: ['jeongju', 'hanyang'], disguiseJob: '改革記錄官書生', trueJob: '朝鮮第23代國王 純祖',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: '解放公奴婢', desc: '城市人口自然增長 +30%，勞動收入增加' },
      synergy: [], unlockFr: 25,
      hint: '定州和漢陽有一位感嘆西北歧視與勢道政治的年輕書生。',
      rumor: '定州集市有個年輕書生，燒燬公奴婢文書，高喊萬民平等。',
      quote: '沒能打破勢道家之牆的遺恨，這次想借你的力量化解。',
      cutsceneLine: '在燃燒的奴婢文書灰燼之後，第23代國王凝視著新時代。',
      bio: '解放了六萬六千名公奴婢，卻飽受安東金氏勢道政治和洪景來之亂之苦的第23代國王。',
      chron: [[1800, '即位為第23代國王'], [1801, '解放公奴婢'], [1811, '洪景來之亂']]
    },
    {
      id: 'heonjong', n: '憲宗', realName: '李峘', hj: '憲宗', title: '樂善齋的藝術君主',
      era: '朝鮮', reign: '1834~1849', roleType: 'drifter_king', kingName: '憲宗',
      cities: ['hanyang'], disguiseJob: '樂善齋書籍收藏家', trueJob: '朝鮮第24代國王 憲宗',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: '樂善齋書庫', desc: '書籍·印刷·文化研究費用 -30%' },
      synergy: [], unlockFr: 25,
      hint: '漢陽書店裡有一位收集珍稀書籍和書畫的端正青年書生。',
      rumor: '漢陽書鋪常有一位眼光極高的青年貴公子光顧，能一眼鑑定珍稀古書。',
      quote: '即便在勢道政治的陰影下，我也從未讓書與藝術的火種熄滅。',
      cutsceneLine: '在樂善齋的古書香氣中，熱愛藝術的年輕第24代國王露出微笑。',
      bio: '八歲即位，在勢道政治下仍對書畫和學問有深厚造詣的第24代國王。',
      chron: [[1834, '8歲即位為第24代國王'], [1847, '在昌德宮建造樂善齋']]
    },
    {
      id: 'cheoljong', n: '哲宗', realName: '李昪', hj: '哲宗', title: '江華道令',
      era: '朝鮮', reign: '1849~1863', roleType: 'drifter_king', kingName: '哲宗',
      cities: ['ganghwa'], disguiseJob: '江華島樵夫·農夫', trueJob: '朝鮮第25代國王 哲宗',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: '江華道令的犁', desc: '農業產量 +30%，和平解決農民起義獎勵' },
      synergy: [], unlockFr: 25,
      hint: '江華島田野上有一位樸實地犁地劈柴的青年農夫。',
      rumor: '江華島有個青年，種地和木工都是一流好手，還傳聞有王族血統。',
      quote: '就算當了王，泥土味和百姓的汗味才讓我最自在。先把農業搞起來吧！',
      cutsceneLine: '伴著江華島田野上醇厚的泥土氣息，百姓之友江華道令扛起了犁。',
      bio: '在江華島務農，十九歲成為國王，比任何人都更深刻理解百姓疾苦的第25代國王。',
      chron: [[1849, '即位為第25代國王'], [1862, '壬戌農民起義，設立三政釐整廳']]
    },
    {
      id: 'gojong', n: '高宗', realName: '李命福', hj: '高宗', title: '大韓帝國光武皇帝',
      era: '朝鮮', reign: '1863~1907', roleType: 'drifter_king', kingName: '高宗',
      cities: ['hanyang'], disguiseJob: '近代化外交家·光武改革家', trueJob: '大韓帝國首代皇帝 高宗',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: '光武改革·近代化', desc: '電力·鐵路·近代設施建設費 -30%，外交談判 +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: '漢陽有一位審閱電車、電力和近代外交文書的中年改革家。',
      rumor: '漢陽集市有位大監，力主引進西洋電燈和鐵路，建立自主帝國。',
      quote: '這一次不再受列強擺佈，要用我們自己的雙手建立堂堂正正的近代帝國！',
      cutsceneLine: '伴著金色大韓帝國黃龍袍的衣角，光武皇帝高宗開啟新時代。',
      bio: '在列強侵奪中宣佈成立大韓帝國，透過光武改革、引進近代設施、派遣海牙密使，奮力守護自主獨立的第26代國王兼首代皇帝。',
      chron: [[1863, '即位為第26代國王'], [1897, '宣佈成立大韓帝國，光武改革'], [1907, '派遣海牙密使，被迫退位']]
    },
    {
      id: 'sunjong', n: '純宗', realName: '李坧', hj: '純宗', title: '大韓帝國末代皇帝',
      era: '朝鮮', reign: '1907~1910', roleType: 'drifter_king', kingName: '純宗',
      cities: ['hanyang'], disguiseJob: '昌德宮最後的記錄者', trueJob: '大韓帝國第2代皇帝 純宗',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: '逆轉歷史的御璽', desc: '國家危機時民心·獨立意志 +35%，教育·文化獎勵' },
      synergy: ['gojong'], unlockFr: 25,
      hint: '漢陽昌德宮附近有一位為守護朝鮮歷史而留下記錄的安靜人物。',
      rumor: '漢陽書鋪有位貴人紅著眼眶說「想看到不失去國家的新歷史」。',
      quote: '在我再次睜開雙眼的這裡……請讓朝鮮不再被奪去國權。',
      cutsceneLine: '最後一枚御璽的光芒逆流時光，照亮一個不會被奪走的新朝鮮。',
      bio: '作為大韓帝國末代皇帝經歷了亡國之痛，如今在時空交叉點復活，想要成為新歷史的見證者。',
      chron: [[1907, '即位為大韓帝國第2代皇帝'], [1910, '庚戌國恥']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: '金萬德', realName: '金萬德', hj: '金萬德', title: '濟州救恤大商人',
      era: '朝鮮', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: '金萬德',
      cities: ['jeju', 'hanyang'], disguiseJob: '濟州客主（女商人）', trueJob: '朝鮮第一大商人',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: '濟州救恤大商人', desc: '貿易·店鋪收益 +40%，饑荒時民心驟升' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: '濟州港口有一位開啟糧倉養活百姓的女大商人。',
      rumor: '濟州女大商人金萬德傾盡家財救活饑民的名聲，連漢陽都人盡皆知。',
      quote: '財富不是用來囤積的，只有在救活飢餓的百姓時才會發光。',
      cutsceneLine: '濟州海風那頭，執掌天下商權、救活百姓的大商人露出微笑。',
      bio: '濟州島女大商人。1795年濟州大饑荒時傾盡全部財產購買陸地大米，救活了無數百姓，並受正祖召見遊覽金剛山。',
      chron: [[1739, '出生'], [1795, '濟州大饑荒救恤'], [1796, '拜見正祖，遊覽金剛山'], [1812, '去世']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: '論介', realName: '朱論介', hj: '論介', title: '矗石樓的義女',
      era: '朝鮮', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: '論介',
      cities: ['jinju'], disguiseJob: '晉州官妓', trueJob: '晉州義女 論介',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: '戒指的決意', desc: '對倭軍·侵略軍敵將士氣 -30%，防禦奇襲' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: '晉州矗石樓南江邊有一位十指戴著玉戒指、神情決然的女子。',
      rumor: '晉州矗石樓有位氣概非凡的女子，在倭軍將領面前眼都不眨一下。',
      quote: '我緊握雙手的戒指。就算要和仇敵一同墜入這條江，我也要守護晉州。',
      cutsceneLine: '南江水霧和十枚玉戒指閃閃發光，晉州義女立下決心。',
      bio: '壬辰倭亂第二次晉州城之戰城陷後，在矗石樓抱住敵將投入南江、堅守節操的晉州義女。',
      chron: [[1574, '生於長水'], [1593, '在晉州城矗石樓義舉殉國']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: '南慈賢', realName: '南慈賢', hj: '南慈賢', title: '獨立軍之母·血書女將軍',
      era: '近代', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: '南慈賢',
      cities: ['shenyang', 'andong'], disguiseJob: '滿洲獨立軍聯絡員', trueJob: '西路軍政署女將軍',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: '血書女將軍', desc: '北方·獨立軍戰鬥力 +30%，諜報·潛入 +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: '安東和瀋陽有一位披著黑色長袍、聯合獨立軍的堅毅女傑。',
      rumor: '聽說有位女將軍往來於滿洲和安東之間，斷指寫血書，衝進敵陣。',
      quote: '獨立要用鮮血書寫！就算斷指寫血書，我也要向世界吶喊！',
      cutsceneLine: '衝破滿洲凜冽的暴風雪，獨立軍之母南慈賢舉起了槍。',
      bio: '在乙未義兵中失去丈夫後流亡滿洲，在西路軍政署展開武裝鬥爭，並向國際聯盟調查團遞交血書的女性獨立運動家。',
      chron: [[1872, '生於安東'], [1919, '流亡滿洲，在西路軍政署活動'], [1932, '向國際聯盟調查團遞交血書'], [1933, '在哈爾濱殉國']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: '柳寬順', realName: '柳寬順', hj: '柳寬順', title: '並川的火焰',
      era: '近代', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: '柳寬順',
      cities: ['hanyang', 'cheongju'], disguiseJob: '梨花學堂學生', trueJob: '三一運動的火焰 柳寬順',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: '大韓獨立萬歲', desc: '民心·士氣恢復 +50%，義兵·民眾招募量2倍' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: '漢陽和清州集市上有一位懷揣太極旗、傳播獨立意志的堅強少女。',
      rumor: '清州和並川集市出現了一位年紀雖小卻能打動數千百姓的少女。',
      quote: '就算指甲被拔、雙腿被打斷，又怎比得上失去國家的痛苦！',
      cutsceneLine: '在響徹並川集市的萬歲吶喊中，不屈的火焰熊熊燃燒。',
      bio: '作為梨花學堂學生參加三一運動後，主導家鄉天安並川集市萬歲示威，在西大門監獄殉國的民族英雄。',
      chron: [[1902, '生於天安'], [1916, '進入梨花學堂'], [1919, '4月1日主導並川集市萬歲示威'], [1920, '在西大門監獄殉國']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: '權基玉', realName: '權基玉', hj: '權基玉', title: '韓國首位女飛行員',
      era: '近代', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: '權基玉',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: '青年獨立運動家·飛行員', trueJob: '蒼穹獨立軍 權基玉',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: '蒼穹獨立軍', desc: '空軍·遠端火力 +35%，偵察視野2倍' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: '有一位仰望平壤和漢陽天空、繪製飛機設計圖的堅強女子。',
      rumor: '平壤有位大膽的女飛行員，揚言要親自駕駛飛機從空中打擊敵人。',
      quote: '從天空俯瞰祖國大地，我一定要展開自主獨立的翅膀！',
      cutsceneLine: '伴著螺旋槳的轟鳴和飄揚的白圍巾，韓國首位女飛行員劃破長空。',
      bio: '在平壤參加三一運動後，畢業於中國雲南陸軍航空學校，成為韓國首位女飛行員，獻身於獨立運動和空軍建立。',
      chron: [[1901, '生於平壤'], [1919, '參加平壤萬歲運動'], [1925, '畢業於中國雲南陸軍航空學校'], [1988, '去世']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: '安重根', realName: '安重根', hj: '安重根', title: '哈爾濱義舉',
      era: '近代', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: '安重根',
      cities: ['haeju', 'haesamwi'], disguiseJob: '海州青年獵手', trueJob: '大韓義軍參謀中將 安重根',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: '哈爾濱的槍聲', desc: '狙擊·遠端命中 +40%，與敵將單挑勝率 +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: '海州集市上有一位揹著獵槍、懷抱義兵志向的青年獵手。',
      rumor: '聽說海州有個青年，槍法百發百中。他為國事憂心得睡不著覺。',
      quote: '當大韓獨立的聲音傳到天國時，我一定會跳著舞高呼萬歲。',
      cutsceneLine: '哈爾濱站的汽笛聲中，毫不動搖的指尖扣動了歷史的扳機。',
      bio: '黃海道海州出身的義兵將。在沿海州率領大韓義軍，1909年在哈爾濱站狙擊伊藤博文後，在旅順監獄殉國。在獄中寫下《東洋和平論》。',
      chron: [[1879, '生於海州'], [1907, '流亡沿海州，從事義兵活動'], [1909, '哈爾濱義舉'], [1910, '在旅順監獄殉國']]
    },
    {
      id: 'kimgu', n: '金九', realName: '金九', hj: '金九', title: '白凡·臨時政府主席',
      era: '近代', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: '金九',
      cities: ['haeju', 'hanyang'], disguiseJob: '海州東學接主', trueJob: '大韓民國臨時政府主席 金九',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: '我的願望', desc: '家臣忠誠度不會下降，秘密結社·諜報效率 +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: '海州有個以東學接主聞名的年輕人正在召集壯丁。',
      rumor: '聽說海州八峰接主十九歲就統領數百壯丁。氣概如虎。',
      quote: '我的願望，第一是獨立，第二是獨立，第三也是我國完全的自主獨立。',
      cutsceneLine: '海州山麓升起東學的旗幟，白凡漫長的旅程開始了。',
      bio: '黃海道海州出身。以東學接主身份活動後投身獨立運動，成為大韓民國臨時政府主席，組織韓人愛國團，領導了李奉昌、尹奉吉義舉。',
      chron: [[1876, '生於海州'], [1894, '參加東學農民運動（八峰接主）'], [1919, '參加上海臨時政府'], [1931, '組織韓人愛國團'], [1940, '臨時政府主席']]
    },
    {
      id: 'yunbonggil', n: '尹奉吉', realName: '尹奉吉', hj: '尹奉吉', title: '梅軒·虹口義舉',
      era: '近代', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: '尹奉吉',
      cities: ['hongju', 'hanyang'], disguiseJob: '洪州夜校老師', trueJob: '韓人愛國團 尹奉吉',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: '飯盒炸彈', desc: '奇襲·炸藥傷害 +50%，農村啟蒙使鄉邑民心 +20' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: '洪州鄉邑有個青年每晚教農民識字。',
      rumor: '洪州有個開夜校教農夫識字的青年。聽說他的眼神非同尋常。',
      quote: '丈夫出家，生不還。',
      cutsceneLine: '灑滿春光的公園裡，一個提著水壺的青年的腳步改變了歷史。',
      bio: '忠清道禮山出身。在家鄉開辦夜校、推動農民啟蒙運動，後前往上海加入韓人愛國團，1932年虹口公園義舉後殉國。',
      chron: [[1908, '生於禮山'], [1926, '開辦夜校，啟蒙農村'], [1931, '加入韓人愛國團'], [1932, '虹口公園義舉，殉國']]
    },
    {
      id: 'hongbeomdo', n: '洪範圖', realName: '洪範圖', hj: '洪範圖', title: '飛將軍洪範圖·鳳梧洞將軍',
      era: '近代', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: '洪範圖',
      cities: ['hoeryong', 'ganggye'], disguiseJob: '甲山山炮手', trueJob: '大韓獨立軍總司令 洪範圖',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: '鳳梧洞·青山裡', desc: '山地·伏擊戰鬥力 +40%，炮手（槍兵）招募2倍' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: '北方山村裡，傳說能獵虎的山炮手頭領正在召集炮手。',
      rumor: '甲山、三水的山村裡有個據說會縮地術的炮手頭領。倭軍一聽他的名字就瑟瑟發抖。',
      quote: '大山是我們的盟友。每一道山谷裡都有炮手在等待。',
      cutsceneLine: '槍聲響徹鳳梧洞山谷，山炮手們的伏擊吞沒了敵人。',
      bio: '平壤出身的山炮手。在甲山、三水發動炮手義兵，以大韓獨立軍總司令身份在1920年鳳梧洞戰鬥中大勝日軍，並參加了青山裡戰鬥。',
      chron: [[1868, '生於平壤'], [1907, '甲山·三水炮手義兵'], [1920, '鳳梧洞戰鬥大勝·青山裡戰鬥'], [1943, '在哈薩克去世']]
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
    { id: 'syn_3gen', n: '三代和解', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: '全領地民心上升＋行政·文化 +20%' },
    { id: 'syn_dad_son', n: '鐵血與聖君', members: ['taejong', 'sejong'], need: 2, desc: '研究速度 +20%，治安·稅收 +20%' },
    { id: 'syn_gyeyu', n: '癸酉的贖罪', members: ['danjong', 'sejo'], need: 2, desc: '兩人忠誠度始終保持100' },
    { id: 'syn_hwangsan', n: '越過黃山伐', members: ['gyebaek', 'kimyusin'], need: 2, desc: '戰鬥攻擊·防禦 +15%' },
    { id: 'syn_north4', n: '北方四天王', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: '北方·滿洲戰鬥力 +30%' },
    { id: 'syn_joseon4', n: '朝鮮不敗名將', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: '守城·海戰戰鬥力 +25%，義兵招募增加' },
    { id: 'syn_modern3', n: '領先百年的近代化', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: '近代技術研究期間 -25%' },
    { id: 'syn_songak', n: '泰封與高麗之夢', members: ['gungye', 'gongmin'], need: 2, desc: '商業·諜報效率 +30%' },
    { id: 'syn_heroines', n: '救國女傑們', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: '全領地民心 +25，商業·義兵招募 +20%' },
    { id: 'syn_indep', n: '大韓獨立之星', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: '義兵招募2倍，戰鬥士氣 +25%，諜報 +30%' }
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
        id: 'allstar', n: '朝鮮國王傳', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: '第4周目起 · 從朝鮮27代國王中選擇一位，回到該王即位之年，以國王身份治理國家。'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: '救國英雄傳', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: '第5周目起 · 1894年。從廣開土大王、李舜臣到安重根、柳寬順，韓國歷代英雄同時甦醒。找到他們，保衛國家！'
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
      {"idx": 1, "label": "高句麗札甲·鳥羽冠", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "年輕太王·翼盔", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "雪原北伐·毛皮甲", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "水墨淡彩·羽冠", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "御前帝王·袞龍袍", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "咆哮的征服王", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "偽裝·北方獵人", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "正面加冕甲冑", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "戰場霸王", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "夕陽弓王", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: '代表肖像', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['官員紅袍', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['書生服', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['將帥鎧甲', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['武官頭釘甲', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['僧衣', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['平民上衣·褲子', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['弓兵服', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['兩班女子韓服', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', '黃色上衣·大紅裙'], ['#c8e6c9', '#ad1457', '嫩綠上衣·紫裙'], ['#ffffff', '#1a3a6e', '白色上衣·藏青裙'],
    ['#f8bbd0', '#5d4037', '粉色上衣·栗色裙'], ['#bbdefb', '#c2185b', '天藍上衣·深粉裙'], ['#ffe0b2', '#2e7d32', '杏色上衣·綠裙']];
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
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · 顏色 ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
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
    gwanggaeto: '渾厚雄壯的低音，霸氣十足的大王號令', eulji: '沉穩從容、厚重的智將語調', gyebaek: '悲壯堅決的武人，低沉堅實的語調',
    gungye: '前半段尖銳的瘋狂與怒喝，後半段低語般詭異的微笑', cheok: '粗獷豪爽的猛將，有力的果斷', taejong: '冷峻沉重的鐵血君主，剋制情感的魅力',
    sejong: '溫暖仁慈而堅定的聖君之聲', danjong: '清澈柔弱的十幾歲少年聲音，悲傷後萌生的決意',
    jeongjo: '清澈堅定的青年至中年改革君主，有力的宣言', yisunsin: '不動搖的剋制威嚴，令人深深信賴的低音'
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
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === '近代' ? 'f_modern' : 'f_common')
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
      const label = mode === 'start' ? '歷史人物轉生開始' : mode === 'awaken' ? '覺醒真正身份' : '遭遇時空英雄';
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
              <div class="th-perk">★ 專屬特技：<b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">繼續 ▶</button>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [王]' : ''} — ${h.title} · 武${h.st.str}/智${h.st.int}/戰${h.st.tac}/商${h.st.biz}/制${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ 以歷史人物直接遊玩</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? '已解鎖' : `${UNLOCK_RUN}周目起`}</div>
            <label style="margin-bottom:6px">選擇可玩人物
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">現代時間旅行者・預設主角</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>普通時代也會出現46位時空漂流英雄・含集市傳聞·強制遭遇</span>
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
      + (o ? `<div class="th-outfit">3D便服：${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · 戰鬥服：${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}周目起)`, '') + ` （鎖定 — ${UNLOCK_RUN}周目起開放）`; }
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
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}周目起開放`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '周目起</b></div>');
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
            L.push({ id, n: hp.n, job: hp.job, place: '集市 · 時空之緣', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            job: isReigning ? `${h.trueJob}（在位中）` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? '景福宮（御前）' : '集市 · 時空之緣',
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
    if (G.news) G.news.push(`!${r.realN || r.n}的心已被打動，現在可以透過「錄用人才」收為家臣。`);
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
  const kingRefusal = h => `${h.n}：「朕曾是治理一國的君王。如今不能做任何人的臣子。……不過若你的心意不變，日後再來問吧。」`;
  const kingAccept = h => `${h.n}：「拒絕了兩個月，你的心意仍未動搖。好吧，我放下王位，為你的道路助一臂之力。」`;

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
          const c2 = await ask(`${h.n}(${h.title})再次拜訪。`,
            [left ? `再次請求成為家臣（還會拒絕${left}個月）` : '再次請求成為家臣', '作罷'],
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
            `${h.n}: "${h.quote}"\n揭示真正身份的 ${h.n}(${h.title})詢問你的心意。`,
            [KING_IDS.has(h.id) ? `請求成為家臣（國王會拒絕超過 ${KING_REFUSE_MONTHS}個月）` : '請求一同成就大業（解鎖家臣錄用）', '拜為師父請求指教（能力值 +3·名聲 +15）'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}：「好！在酒館或人才錄用中再叫我吧。我會助你一臂之力。」`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`［集市傳聞］ ${pickH.rumor}`, 'hero_rumor'];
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
        `一個從集市氣喘吁吁跑來的貨郎抓住你的衣袖。\n「老爺，請等一下！聽說現在這 ${curCity.name}城裡出現了一個不尋常的人物！\n『${hereUnfound.rumor}』\n要親自去見見嗎？」`,
        [`現在就去找（${hereUnfound.disguiseJob}遭遇）`, '以後再在城內人物中尋找'],
        { n: '集市貨郎', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>出現地區：${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? '覺醒' : '發現'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? '王·特別' : '王'}·不可為家臣</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>武${h.st.str} 智${h.st.int} 戰${h.st.tac} 魅${h.st.cha} 商${h.st.biz} 制${h.st.cra}</small><small><b>特技：</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>檢視列傳·年表</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}年：${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`人物列傳圖鑑 (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', '全部'], ['king', '朝鮮國王'], ['hero', '世子·名將'], ['ancient', '三國·高麗'], ['heroine', '女性偉人']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← 人物資訊</button>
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
          btn.textContent = `★ 列傳圖鑑 (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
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