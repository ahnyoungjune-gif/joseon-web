/* timeheroes1130_zh-CN.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: '广开土大王', realName: '高谈德', hj: '廣開土大王', title: '永乐太王',
      era: '高句丽', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: '北方骑马猎人', trueJob: '高句丽 永乐太王',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: '铁甲骑马阵', desc: '骑兵战斗力 +30%，北方行军速度 +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: '平壤和会宁的集市上流传着一个骑马巨汉凝望鸭绿江对岸的传闻。',
      rumor: '平壤和会宁一带出现了一个单骑赶走女真骑兵的巨汉。眼神就像帝王一样。',
      quote: '高句丽辽阔的疆土怎会变得如此狭小！让我们再次打开辽东！',
      cutsceneLine: '穿越千年岁月，永乐的旗帜再次在北方的风中飘扬。',
      bio: '高句丽第19代国王。十八岁即位，使百济、契丹、肃慎、后燕屈服，救援新罗，称霸东北亚。三十九岁早逝的遗恨撕开了时空裂缝，降临于朝鲜北方。',
      chron: [[391, '即位为高句丽第19代国王，宣布年号「永乐」'], [396, '使百济58城700村臣服'], [400, '救援新罗，击退倭寇'], [412, '驾崩，建立广开土王碑']]
    },
    {
      id: 'eulji', n: '乙支文德', realName: '乙支文德', hj: '乙支文德', title: '萨水的智将',
      era: '高句丽', reign: '612年 萨水大捷', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: '清川江的船夫', trueJob: '高句丽 大莫离支',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: '萨水水攻', desc: '防御战·守城战敌军损失 +35%，外交口才 +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: '安州清川江渡口住着一位吟诵五言诗的奇怪老船夫。',
      rumor: '听说安州清川江渡口的老船夫，只看一眼江水深浅就能吟出全歼大军的计策。',
      quote: '你的神机妙算已穿透天际，如今知足而退如何？',
      cutsceneLine: '清川江的波涛上，回荡着千年前吞没隋朝大军的五言诗。',
      bio: '高句丽婴阳王时期的名将兼宰相。612年以诱敌战和萨水大捷击溃了隋朝113万大军的入侵。千年之后，他再次坐在清川江渡口，窥视外敌动向。',
      chron: [[612, '在萨水（清川江）大破隋将于仲文的30万别动队'], [612, '作《遗于仲文诗》']]
    },
    {
      id: 'gyebaek', n: '阶伯', realName: '阶伯', hj: '階伯', title: '黄山伐的决死将',
      era: '百济', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: '公山城武艺师范', trueJob: '百济 达率大将军',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: '五千决死队', desc: '劣势战斗时我军攻击力 +40%，免疫士气下降' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: '公州武术道场有一位每晚擦拭染血环刀的沉默师范。',
      rumor: '公州官衙武术道场有个剑客，每次比试都像拼上性命一样。看来背后有很深的故事。',
      quote: '此生我不打赴死之战，而要活着守护百姓。',
      cutsceneLine: '背对黄山伐的血红晚霞，百济最后的决死将再次拔剑。',
      bio: '百济义慈王时期的达率。660年以五千决死队在黄山伐四次击退金庾信的五万新罗军，抗战到底。他是怀着亡国之恨降临锦江之畔的不屈武人。',
      chron: [[660, '率五千决死队在黄山伐四战四胜后壮烈战死']]
    },
    {
      id: 'kimyusin', n: '金庾信', realName: '金庾信', hj: '金庾信', title: '兴武大王',
      era: '新罗', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: '庆州道场大师范', trueJob: '新罗 太大角干',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: '龙华香徒', desc: '部队训练度每月自动 +5，外交结盟成功率 +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: '庆州书院和道场里有一位传授花郎纪律的威严老将。',
      rumor: '庆州出现了一位剑术仿佛能劈开断石山岩石的老将。年轻武士们像云一样聚拢过来。',
      quote: '要成就大业，先要斩断自己的欲望。军律就是国家的脊梁。',
      cutsceneLine: '断石山剑鸣响起，统一三韩的新罗大将军走了出来。',
      bio: '率领新罗花郎龙华香徒，在黄山伐、买肖城、伎伐浦之战中取胜，完成三国统一的名将。死后被追尊为兴武大王，如今想要整顿动摇的朝鲜纲纪。',
      chron: [[609, '15岁成为花郎，组建龙华香徒'], [660, '黄山伐之战获胜'], [668, '平定高句丽，主导三国统一'], [673, '去世，被追尊为兴武大王']]
    },
    {
      id: 'gungye', n: '弓裔', realName: '弓裔', hj: '弓裔', title: '弥勒佛·泰封国主',
      era: '泰封', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: '独眼山僧（道士）', trueJob: '泰封国主 弥勒佛',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: '观心法', desc: '谍报·情报收集 +40%，提早发现欺诈与叛乱阴谋' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: '春川或开城的酒馆里，有一个戴金眼罩、能看穿人心的僧人。',
      rumor: '春川集市有个独眼和尚，他只要看一眼，贪官污吏就会自己招认罪行。真是怪事。',
      quote: '刚才是谁在咳嗽！……不过你的眼中没有谎言。',
      cutsceneLine: '金色眼罩之后，看穿天下谎言的弥勒目光一闪。',
      bio: '从被新罗王室抛弃的庶子到建立后高句丽（泰封）的风云人物。以卓越的口才和改革政治开辟了乱世，却因晚年的疯狂被王建驱逐。如今穿越时空，他会成为救世主还是暴君，全看主公。',
      chron: [[901, '建立后高句丽'], [904, '改国号为摩震，迁都铁原'], [911, '改国号为泰封'], [918, '因王建政变被驱逐并身亡']]
    },
    {
      id: 'ganggamchan', n: '姜邯赞', realName: '姜邯赞', hj: '姜邯贊', title: '文曲星的化身',
      era: '高丽', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: '落星垈相士·老训长', trueJob: '高丽 上元帅',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: '龟州风暴', desc: '研究力 +25%，雨天·守城战我军损失 -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: '汉阳或义州的书院里有一位身材矮小却精通夜空与兵法的老训长。',
      rumor: '汉阳书院的小个子老训长只看风向就猜中了三天后的大雨。不是一般的书生。',
      quote: '为将者，在拔剑之前要先读懂天上的风与地上的水脉。',
      cutsceneLine: '文曲星从夜空坠落，击败契丹十万大军的老宰相露出微笑。',
      bio: '被称为文曲星化身的高丽名相兼名将。年过七十以上元帅之职出征，在1019年龟州大捷中歼灭了契丹萧排押的十万大军。',
      chron: [[983, '文科状元及第'], [1018, '被任命为西北面行营都统使'], [1019, '兴化镇水攻与龟州大捷大胜'], [1031, '享年84岁去世']]
    },
    {
      id: 'cheok', n: '拓俊京', realName: '拓俊京', hj: '拓俊京', title: '高丽剑圣',
      era: '高丽', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: '咸兴猎虎人', trueJob: '高丽东北面武臣',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: '单身呐喊', desc: '单挑胜率 +40%，攻城战突破城墙速度2倍' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: '咸兴和镜城的猎场有一个赤手空拳斩杀女真骑兵的怪力猎人。',
      rumor: '听说咸兴猎场住着一个疯狂的剑客，别说老虎，连女真掠夺者都能单枪匹马砍翻。',
      quote: '我不需要什么权力的甜头。只要告诉我该砍开哪座敌城的城门！',
      cutsceneLine: '跃上城墙的唯一一把剑，劈开敌阵正中央。',
      bio: '高丽中期随尹瓘开拓东北九城，在英州、吉州之战中每次都单身冲入敌阵打开城门的传奇剑圣。在政治剧变后被流放，怀着遗恨回归纯粹的武人。',
      chron: [[1107, '以尹瓘别武班副将身份参加征伐女真'], [1108, '单身突破英州·吉州城的战功'], [1126, '镇压李资谦之乱后失势']]
    },
    {
      id: 'gongmin', n: '恭愍王', realName: '王颛', hj: '恭愍王', title: '反元改革君主·天才画家',
      era: '高丽', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: '开城隐居画员', trueJob: '高丽第31代国王',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: '天山大猎图', desc: '文化·艺术研究 +35%，拒绝外国要求的惩罚减半' },
      synergy: ['gungye'], unlockFr: 30,
      hint: '开城满月台遗址有一位一边画王妃肖像一边落泪的高贵画家。',
      rumor: '开城集市有一位一支笔就能把山河画得栩栩如生的贵公子。不是普通的画员。',
      quote: '我斩断了元朝的锁链，夺回了北方……这一次一定要把自主改革进行到底。',
      cutsceneLine: '在高丽青瓷色的雾霭中，手持画笔、怀着自主独立气概的改革君主出现了。',
      bio: '高丽第31代国王。清洗亲元势力，以武力收复双城总管府，也是一位杰出的书画家。鲁国公主死后改革受挫，他要在朝鲜的开城再次追梦。',
      chron: [[1351, '即位为高丽第31代国王'], [1356, '清洗奇辙，收复双城总管府'], [1366, '设立田民辨整都监'], [1374, '遇弑']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: '思悼世子', realName: '李愃', hj: '思悼世子', title: '悲运的武人世子',
      era: '朝鲜', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: '戴面具的武艺教官', trueJob: '朝鲜 庄献世子',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: '武艺十八技', desc: '近战部队攻击力 +25%，武艺训练效率2倍' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: '汉阳或水原的武术道场里，每晚会出现一个挥舞木剑的面具武人。',
      rumor: '水原道场有个男人每晚戴着面具施展朝鲜十八技武艺。他有一双悲伤的眼睛。',
      quote: '米柜的黑暗已经结束了！我要用我的剑和气概守护儿子祘梦想的世界。',
      cutsceneLine: '在破碎的木米柜之后，被压抑的武人世子的剑气划破夜空。',
      bio: '英祖之子、正祖之父。拥有出色的武艺和艺术感，却在党争和与父王的矛盾中因壬午祸变死于米柜。穿越时空后，他找回了武人的气概。',
      chron: [[1735, '出生'], [1749, '开始代理听政'], [1762, '因壬午祸变享年28岁去世']]
    },
    {
      id: 'sohyeon', n: '昭显世子', realName: '李汪', hj: '昭顯世子', title: '悲运的改革世子',
      era: '朝鲜', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: '西学译官·北京商人', trueJob: '朝鲜 昭显世子',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: '汤若望的天球仪', desc: '海外贸易利润 +35%，西洋·近代技术研究期间 -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: '义州和汉阳的集市上有一位带着西洋天文书和世界地图的年轻译官。',
      rumor: '义州集市有个译官，据说在北京跟西洋神父学过天文学。经商本领也是天才级的。',
      quote: '现在不是只会骂人蛮夷的时候。要用西洋科学让朝鲜提前一百年！',
      cutsceneLine: '黄铜天球仪转动，紧闭的朝鲜改革之门再次打开。',
      bio: '仁祖长子。丙子胡乱后在清朝沈阳当人质期间经营大农场，救出了朝鲜俘虏，并向汤若望神父学习西洋科学。怀着回国后离奇死去的遗恨，与时间旅行者携手。',
      chron: [[1612, '出生'], [1637, '丙子胡乱后开始在沈阳的人质生活'], [1644, '在北京与汤若望交流'], [1645, '回国仅两个月便猝死']]
    },
    {
      id: 'yisunsin', n: '李舜臣', realName: '李舜臣', hj: '李舜臣', title: '忠武公·海上军神',
      era: '朝鲜', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: '李舜臣',
      cities: ['suncheon', 'naju'], disguiseJob: '全罗左水使·造船所都匠', trueJob: '三道水军统制使',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: '鹤翼阵·龟船', desc: '海战战斗力 +50%，战舰建造费 -30%，军粮消耗 -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: '顺天渡口和官衙里有一位检查龟船图纸的刚直武将。',
      rumor: '顺天港有位将军在建造包着铁甲的奇怪战舰。百姓们像敬天一样追随他。',
      quote: '臣还有十二艘船。必死则生，必生则死。',
      cutsceneLine: '划破南海的惊涛骇浪，鹤翼般展开的舰队上鼓声回荡。',
      bio: '壬辰倭乱时创下二十三战二十三胜不败神话的圣雄。在玉浦、闲山岛、鸣梁、露梁歼灭倭国水军保卫国家，并通过建造龟船和经营屯田实现了自立国防。',
      chron: [[1545, '生于汉阳'], [1591, '赴任全罗左水使'], [1592, '玉浦·闲山岛大捷'], [1597, '鸣梁海战以13艘船大胜'], [1598, '露梁海战中战死']]
    },
    {
      id: 'nami', n: '南怡', realName: '南怡', hj: '南怡', title: '白头山的青年名将',
      era: '朝鲜', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: '北方青年军官', trueJob: '朝鲜 兵曹判书',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: '北征歌的气概', desc: '北方·满洲战斗攻击力 +30%，讨伐叛乱奖励1.5倍' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: '镜城和会宁的酒馆里有一位吟诵白头山诗句、气概非凡的青年武士。',
      rumor: '会宁酒馆出现了一位二十六岁就一口气砍倒数十名女真人、然后吟诗的年轻将领。',
      quote: '白头山石磨刀尽，豆满江水饮马无！',
      cutsceneLine: '北风中，怀着白头山精气的青年将领长剑闪光。',
      bio: '十七岁武科状元，二十六岁升任兵曹判书，平定李施爱之乱和建州女真的天才武将。因柳子光诬告二十八岁早逝，如今他要化解遗恨，再次奔赴北方。',
      chron: [[1441, '出生'], [1457, '17岁武科状元及第'], [1467, '讨伐李施爱之乱和建州女真'], [1468, '因谋反诬告28岁被处死']]
    },
    {
      id: 'kimdeokryeong', n: '金德龄', realName: '金德龄', hj: '金德齡', title: '忠壮公·无等山的裨将',
      era: '朝鲜', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: '无等山猎虎人', trueJob: '湖南忠勇将义兵将',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: '石底村的裨将', desc: '义兵招募费 -40%·招募量 +50%，山地战斗力 +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: '光州猎场住着一个徒手捕捉山虎的怪力青年。',
      rumor: '光州无等山有个把百斤铁锤当拐杖挥舞的猎虎人。倭军只听名字就会发抖。',
      quote: '即使朝廷怀疑我，只要百姓呼唤，我就会奔去！湖南的义兵们，随我来！',
      cutsceneLine: '伴随着震动无等山山谷的咆哮，长着翅膀的义兵将从天而降。',
      bio: '出身光州无等山的传奇义兵将。以神出鬼没的武艺令倭军胆寒，却因被诬牵连李梦鹤之乱，二十九岁死于狱中。',
      chron: [[1567, '生于光州'], [1593, '起兵举义，获宣祖授予忠勇将称号'], [1596, '因诬告入狱，死于狱中']]
    },
    {
      id: 'imkyeongeop', n: '林庆业', realName: '林庆业', hj: '林慶業', title: '忠愍公·白马山城之虎',
      era: '朝鲜', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: '林庆业',
      cities: ['uiju', 'ganggye'], disguiseJob: '义州府尹·西北护卫大将', trueJob: '白马山城守城将',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: '白马山城铁壁', desc: '守城防御力 +45%，对清·女真战斗力 +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: '义州官衙和城墙上有一位警戒北方的坚毅武将。',
      rumor: '听说在义州白马山城的林将军面前，清朝十万大军也不敢攻城，只得掉头回去。',
      quote: '只要我还活着，就不会让一个敌兵越过这道城门！',
      cutsceneLine: '鸭绿江刀割般的寒风中，连清朝大军都要绕道而行的白马山城守护者巍然屹立。',
      bio: '丙子胡乱时铁桶般守住义州白马山城、迫使清军绕道的名将。即使在清太宗面前也不屈服，回国后却因金自点陷害死于狱中。',
      chron: [[1594, '生于忠州'], [1633, '在义州修筑白马山城'], [1636, '丙子胡乱时死守白马山城'], [1646, '因陷害死于狱中']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: '太祖 李成桂', realName: '李成桂', hj: '太祖', title: '朝鲜开国神弓',
      era: '朝鲜', reign: '1392~1398', roleType: 'drifter_king', kingName: '太祖',
      cities: ['hamheung', 'jeonju'], disguiseJob: '咸兴神箭猎人', trueJob: '朝鲜第1代国王 太祖',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: '百发百中的神弓', desc: '弓兵·骑兵战斗力 +30%，对倭寇·女真作战胜利奖励' },
      synergy: ['taejong'], unlockFr: 30,
      hint: '咸兴猎场有一位能射穿百步外松果的白发神箭手。',
      rumor: '咸兴出现了一位老将，据说一箭就能射断倭寇将领的头盔带。',
      quote: '拉弓时心若动摇，国家也会动摇。你要开创新时代吗？',
      cutsceneLine: '荒山大捷的神弓、开创朝鲜的创业君主拉开了弓弦。',
      bio: '高丽末年击破红巾军、倭寇、女真，以威化岛回军开创朝鲜的第1代国王。',
      chron: [[1380, '荒山大捷大胜'], [1388, '威化岛回军'], [1392, '建立朝鲜']]
    },
    {
      id: 'jeongjong', n: '定宗', realName: '李芳果', hj: '定宗', title: '击毬豪杰君主',
      era: '朝鲜', reign: '1398~1400', roleType: 'drifter_king', kingName: '定宗',
      cities: ['gaeseong'], disguiseJob: '开城击毬师范', trueJob: '朝鲜第2代国王 定宗',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: '灵活的调停', desc: '防止家臣忠诚度下降，骑兵训练速度 +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: '开城的庭院里有一位喜欢骑马击毬的豪爽武人。',
      rumor: '开城有一位击毬打得出神入化、逗得人们哈哈大笑的豪爽两班。',
      quote: '被权力蒙蔽双眼，连兄弟都会失去。退一步，天下自安。',
      cutsceneLine: '避开血雨腥风、选择开城安宁的第2代国王豪爽大笑。',
      bio: '在讨伐倭寇中立功的猛将，王子之乱后将王位让给弟弟太宗，安享天年的第2代国王。',
      chron: [[1398, '即位为朝鲜第2代国王'], [1399, '还都开京'], [1400, '让位于太宗']]
    },
    {
      id: 'taejong', n: '太宗 李芳远', realName: '李芳远', hj: '太宗', title: '铁血君主',
      era: '朝鲜', reign: '1400~1418', roleType: 'drifter_king', kingName: '太宗',
      cities: ['hanyang', 'gaeseong'], disguiseJob: '铁血剑客·幕后谋士', trueJob: '朝鲜第3代国王 太宗',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: '铁血王权', desc: '镇压叛乱·势道家 +40%，征税效率 +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: '开城善竹桥附近的酒馆或汉阳，有一位眼神冰冷的谋士在喝酒。',
      rumor: '开城酒馆里一个吟诵「如此又如何，如彼又如何」的男人，一句话就让三个贪官噤若寒蝉。',
      quote: '一切恶名与鲜血都由我来背负。你只管开创太平盛世！',
      cutsceneLine: '独自承受血染王冠之重的铁血君主李芳远睁开了双眼。',
      bio: '经过两次王子之乱，革除私兵，整顿六曹直启制和号牌法，奠定朝鲜五百年统治基础的第3代国王。',
      chron: [[1400, '即位为朝鲜第3代国王'], [1401, '设置申闻鼓'], [1413, '实施号牌法'], [1418, '让位于世宗']]
    },
    {
      id: 'sejong', n: '世宗大王', realName: '李祹', hj: '世宗大王', title: '海东尧舜·圣君',
      era: '朝鲜', reign: '1418~1450', roleType: 'drifter_king', kingName: '世宗',
      cities: ['hanyang'], disguiseJob: '隐居集贤殿的大儒', trueJob: '朝鲜第4代国王 世宗',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: '集贤殿与训民正音', desc: '全领域研究速度 +40%，城市教育·民心每月上升' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: '汉阳书院和工坊里有一位研究新文字和天文仪器的温和大儒。',
      rumor: '听说汉阳书院有一位了不起的学者，连奴婢出身的工匠都能与之平等地彻夜讨论科学。',
      quote: '你的知识从何而来并不重要。只要能救活饥饿、不识字的百姓，我们就一起努力。',
      cutsceneLine: '在集贤殿永不熄灭的灯火下，开启二十八字之光的圣君露出微笑。',
      bio: '创制训民正音，推动测雨器、自击漏等科学革新，开拓四郡六镇，带领朝鲜迎来最辉煌黄金时代的第4代国王。武力不高，但智力、魅力、制造、商业皆达巅峰。',
      chron: [[1418, '即位为第4代国王'], [1434, '完成自击漏·甲寅字'], [1443, '创制训民正音'], [1446, '颁布训民正音']]
    },
    {
      id: 'munjong', n: '文宗', realName: '李珦', hj: '文宗', title: '火车的设计者',
      era: '朝鲜', reign: '1450~1452', roleType: 'drifter_king', kingName: '文宗',
      cities: ['hanyang'], disguiseJob: '汉阳火车设计工匠', trueJob: '朝鲜第5代国王 文宗',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: '文宗火车', desc: '工坊制造效率 +35%，火炮·火车威力 +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: '汉阳工坊里有一位边咳嗽边绘制火车图纸的细腻工匠。',
      rumor: '汉阳工坊有个体弱的书生，在设计一种一次能射出一百支箭的车。',
      quote: '只要身体允许，我就要设计出守护百姓和儿子的盾牌。',
      cutsceneLine: '精巧的火车设计图上，闪耀着短暂却灿烂的第5代国王的智慧。',
      bio: '世宗长子，主导测雨器和文宗火车的开发、编纂《东国兵鉴》的天才君主，却因体弱早逝。',
      chron: [[1442, '世子时期主导发明测雨器'], [1450, '即位为第5代国王'], [1451, '制造火车并完成《高丽史》']]
    },
    {
      id: 'danjong', n: '端宗', realName: '李弘暐', hj: '端宗', title: '悲运的少年君主',
      era: '朝鲜', reign: '1452~1455', roleType: 'prince', kingName: '端宗',
      cities: ['wonju'], disguiseJob: '清泠浦的少年书生', trueJob: '朝鲜第6代国王 端宗',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: '清泠浦的纯洁魂魄', desc: '民心恢复 +50%，家臣忠诚度每月 +3，防止叛乱' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: '原州江边有一位每逢月夜吹笛吟诵杜鹃诗的少年书生。',
      rumor: '原州江边有个十七岁左右的贵公子吟诵悲伤的诗，听到的人无不落泪。',
      quote: '这一次我不再做任何人的傀儡，要堂堂正正地活在百姓身边。',
      cutsceneLine: '在月光下清泠浦的水雾中，眼神清澈的少年君主走了出来。',
      bio: '十二岁即位，却在癸酉靖难中被叔父世祖夺去王位，十七岁在宁越被赐毒药的第6代国王。',
      chron: [[1452, '12岁即位为第6代国王'], [1453, '癸酉靖难'], [1455, '退位为上王'], [1457, '在宁越清泠浦被赐死']]
    },
    {
      id: 'sejo', n: '世祖', realName: '李瑈', hj: '世祖', title: '首阳大君·强权君主',
      era: '朝鲜', reign: '1455~1468', roleType: 'drifter_king', kingName: '世祖',
      cities: ['chungju', 'hanyang'], disguiseJob: '山寺巡礼的武人', trueJob: '朝鲜第7代国王 世祖',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: '职田法与六曹直启', desc: '军事训练·征兵速度 +25%，强化中央统治力' },
      synergy: ['danjong'], unlockFr: 30,
      hint: '往来于忠州山寺和酒馆整理兵书的威严武人。',
      rumor: '忠州山寺住着一个浑身伤疤、却散发着能号令数十将领气势的男人。',
      quote: '我有当王的面相吗？……不，现在我只想和你一起树立法度与军纪。',
      cutsceneLine: '踏过癸酉血雨的首阳大君，怀着沉重的忏悔与野心出现。',
      bio: '通过癸酉靖难即位，恢复六曹直启制、实施职田法、着手编纂《经国大典》，建立强大王权的第7代国王。',
      chron: [[1453, '癸酉靖难'], [1455, '即位为第7代国王'], [1460, '着手编纂《经国大典》'], [1467, '镇压李施爱之乱']]
    },
    {
      id: 'yejong', n: '睿宗', realName: '李晄', hj: '睿宗', title: '十四个月的年轻君王',
      era: '朝鲜', reign: '1468~1469', roleType: 'drifter_king', kingName: '睿宗',
      cities: ['hanyang'], disguiseJob: '汉阳法典校正官', trueJob: '朝鲜第8代国王 睿宗',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: '整顿法典', desc: '城市治安·秩序管理费用 -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: '汉阳书院里有一位彻夜校对《经国大典》条文的年轻书生。',
      rumor: '汉阳书院有个年轻官员，为南怡将军一案彻夜苦恼，一边修改法典。',
      quote: '我要纠正短暂治世留下的污点，不让忠臣蒙冤。',
      cutsceneLine: '翻过《经国大典》的最后一页，年轻的第8代国王下定决心。',
      bio: '在《经国大典》即将完成之际，在位仅十四个月、二十岁便驾崩的第8代国王。',
      chron: [[1468, '即位为第8代国王'], [1469, '《经国大典》完成前夕驾崩']]
    },
    {
      id: 'seongjong', n: '成宗', realName: '李娎', hj: '成宗', title: '《经国大典》的完成者',
      era: '朝鲜', reign: '1469~1494', roleType: 'drifter_king', kingName: '成宗',
      cities: ['hanyang'], disguiseJob: '弘文馆大学者', trueJob: '朝鲜第9代国王 成宗',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: '颁布《经国大典》', desc: '全城市内政开发效率 +25%，教育上升' },
      synergy: [], unlockFr: 25,
      hint: '汉阳书院和官衙里有一位讨论法典与印刷术的端正书生。',
      rumor: '汉阳弘文馆旧址附近出现了一位精通法度与学问的年轻大学者。',
      quote: '唯有法纪端正、士人敢言，国家才能延续百年。',
      cutsceneLine: '怀抱朝鲜统治的脊梁《经国大典》，守成的明君挺身而出。',
      bio: '最终颁布《经国大典》，设立弘文馆并起用士林，完善朝鲜制度与文化的第9代国王。',
      chron: [[1469, '即位为第9代国王'], [1485, '最终颁布《经国大典》']]
    },
    {
      id: 'yeonsan', n: '燕山君', realName: '李㦕', hj: '燕山君', title: '疯狂的风流客',
      era: '朝鲜', reign: '1494~1506', roleType: 'drifter_king', kingName: '燕山君',
      cities: ['ganghwa'], disguiseJob: '江华岛的疯狂风流客', trueJob: '朝鲜第10代国王 燕山君',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: '禁断的风流', desc: '演出场所·文化收益 +40%，黑道威慑奖励' },
      synergy: [], unlockFr: 30,
      hint: '江华岛酒馆里有一个举着红酒杯吟诵激昂诗句的男人。',
      rumor: '江华岛酒馆有个贵公子，诗写得绝妙，可一不高兴就掀桌子。',
      quote: '为了报母亲的血泪之仇，我与全世界为敌……你不会抛弃我吧？',
      cutsceneLine: '在纷飞的红色花瓣和疯狂的诗句中，悲剧暴君现出了身影。',
      bio: '因戊午·甲子士祸和暴政，被中宗反正废黜的第10代国王。擅长艺术与诗文，却因深深的伤痛而失控。',
      chron: [[1494, '即位为第10代国王'], [1498, '戊午士祸'], [1504, '甲子士祸'], [1506, '被中宗反正废黜']]
    },
    {
      id: 'jungjong', n: '中宗', realName: '李怿', hj: '中宗', title: '苦恼的改革君主',
      era: '朝鲜', reign: '1506~1544', roleType: 'drifter_king', kingName: '中宗',
      cities: ['hanyang'], disguiseJob: '汉阳中道官僚', trueJob: '朝鲜第11代国王 中宗',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: '贤良科荐举', desc: '酒馆·乡邑优秀人才出现率及录用成功率 +20%' },
      synergy: [], unlockFr: 25,
      hint: '汉阳官衙前有一位在改革与稳定之间苦恼的中年书生。',
      rumor: '汉阳有位谨慎的两班，惋惜赵光祖的改革，四处寻访人才。',
      quote: '激进改革招来流血，安于现状招来腐败。你能把握好平衡吗？',
      cutsceneLine: '在勋旧与士林的激流中寻找中庸之道的第11代国王走了过来。',
      bio: '通过中宗反正即位，与赵光祖一同尝试贤良科、废除昭格署等改革的第11代国王。',
      chron: [[1506, '通过中宗反正即位'], [1519, '己卯士祸']]
    },
    {
      id: 'injong', n: '仁宗', realName: '李峼', hj: '仁宗', title: '八个月的春天',
      era: '朝鲜', reign: '1544~1545', roleType: 'drifter_king', kingName: '仁宗',
      cities: ['hanyang'], disguiseJob: '汉阳药铺的孝子书生', trueJob: '朝鲜第12代国王 仁宗',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: '仁慈春风', desc: '医院·药铺卫生效果 +40%，民心自然恢复增加' },
      synergy: [], unlockFr: 25,
      hint: '汉阳药铺里有一位替贫穷病人付药钱的仁慈书生。',
      rumor: '汉阳药铺有一位天使般的书生，自己身体虚弱，却替穷苦百姓付清所有药钱。',
      quote: '那仅仅八个月的春天，如今我想和你一起让它长久延续。',
      cutsceneLine: '伴着温暖的春风，爱民如子的仁慈第12代国王露出微笑。',
      bio: '品性仁慈、至孝，深受士林期待，却在位八个月便早逝的第12代国王。',
      chron: [[1544, '即位为第12代国王'], [1545, '在位八个月驾崩']]
    },
    {
      id: 'myeongjong', n: '明宗', realName: '李峘', hj: '明宗', title: '风暴中的君主',
      era: '朝鲜', reign: '1545~1567', roleType: 'drifter_king', kingName: '明宗',
      cities: ['haeju'], disguiseJob: '黄海道暗行巡察官', trueJob: '朝鲜第13代国王 明宗',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: '整肃黄海道治安', desc: '盗贼·山贼出现减少，治安投资效果 +30%' },
      synergy: [], unlockFr: 25,
      hint: '海州集市上有一位偷偷记录百姓怨声的年轻书生。',
      rumor: '海州出现了一位一丝不苟的书生，打探林巨正的传闻，翻查贪官的账簿。',
      quote: '摆脱外戚的阴影，如今我终于能亲眼看到百姓的眼泪了。',
      cutsceneLine: '揭开垂帘听政的阴影，自立而起的第13代国王挺身而出。',
      bio: '经历文定王后摄政、乙巳士祸、林巨正之乱等动荡时期，探索亲政之路的第13代国王。',
      chron: [[1545, '即位为第13代国王，乙巳士祸'], [1555, '乙卯倭变，备边司常设化'], [1559, '林巨正之乱']]
    },
    {
      id: 'seonjo', n: '宣祖', realName: '李昖', hj: '宣祖', title: '乱世的人才鉴定师',
      era: '朝鲜', reign: '1567~1608', roleType: 'drifter_king', kingName: '宣祖',
      cities: ['uiju', 'hanyang'], disguiseJob: '义州避难学者', trueJob: '朝鲜第14代国王 宣祖',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: '慧眼识才', desc: '人才录用费用·难度 -25%，外交使节效率 +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: '义州渡口有一位忧心忡忡地望着南方的敏感学者。',
      rumor: '义州酒馆有位两班，识人才能如神，却又疑心很重。',
      quote: '这一次我不会逃往义州。只要你一马当先，我就为你召集天下英才。',
      cutsceneLine: '在鸭绿江的雾中召集乱世英才的第14代国王抬起了头。',
      bio: '首位旁系出身的国王，提拔了李舜臣、柳成龙、许浚等当代顶尖人才，却经历了壬辰倭乱和党争的考验。',
      chron: [[1567, '即位为第14代国王'], [1592, '壬辰倭乱爆发，播迁义州'], [1598, '倭乱结束']]
    },
    {
      id: 'gwanghae', n: '光海君', realName: '李珲', hj: '光海君', title: '务实中立外交家',
      era: '朝鲜', reign: '1608~1623', roleType: 'drifter_king', kingName: '光海君',
      cities: ['jeju', 'ganghwa'], disguiseJob: '济州流放外交家', trueJob: '朝鲜第15代国王 光海君',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: '务实中立外交', desc: '外交费用 -30%，大同法贸易收益 +25%，战后恢复速度2倍' },
      synergy: [], unlockFr: 30,
      hint: '济州港口有一位犀利的流放者，在议论海对岸明、后金、日本的局势。',
      rumor: '济州流放来一位奇人，他看透了在明与后金之间拯救国家的计策。',
      quote: '名分能让百姓吃饱吗？活下去才是最大的大义！',
      cutsceneLine: '迎着济州狂野的海风，超越时代的务实外交君主目光如炬。',
      bio: '实施大同法、刊行《东医宝鉴》，以明与后金之间的中立外交重建战后朝鲜，却被仁祖反正废黜的第15代国王。',
      chron: [[1608, '即位为第15代国王，在京畿道实施大同法'], [1613, '刊行《东医宝鉴》'], [1619, '派遣姜弘立出兵与中立外交'], [1623, '被仁祖反正废黜']]
    },
    {
      id: 'injo', n: '仁祖', realName: '李倧', hj: '仁祖', title: '南汉山城的苦恼',
      era: '朝鲜', reign: '1623~1649', roleType: 'drifter_king', kingName: '仁祖',
      cities: ['ganghwa', 'hanyang'], disguiseJob: '巡察南汉山城的书生', trueJob: '朝鲜第16代国王 仁祖',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: '城郭修缮令', desc: '城墙建设·修缮费用 -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: '江华岛城墙上有一位徘徊警戒北方、忧心忡忡的两班。',
      rumor: '江华岛有个两班一边巡视城墙一边说「绝不再受三田渡之辱」。',
      quote: '也许昭显说的是对的……这一次，请帮我培养守护国家的力量。',
      cutsceneLine: '冲破白雪覆盖的南汉山城的寒气，第16代国王再次下定决心。',
      bio: '通过仁祖反正即位，却经历了李适之乱和丁卯·丙子胡乱考验的第16代国王。',
      chron: [[1623, '通过仁祖反正即位'], [1627, '丁卯胡乱'], [1636, '丙子胡乱']]
    },
    {
      id: 'hyojong', n: '孝宗', realName: '李峼', hj: '孝宗', title: '北伐的鸟铳君主',
      era: '朝鲜', reign: '1649~1659', roleType: 'drifter_king', kingName: '孝宗',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: '御营厅鸟铳教官', trueJob: '朝鲜第17代国王 孝宗',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: '御营厅北伐军', desc: '鸟铳·步枪部队火力 +25%，北方远征士气上升' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: '平壤兵营和酒馆里有一位培养精锐鸟铳兵的魁梧教官。',
      rumor: '平壤有个魁梧武官，鸟铳射击教得出神入化。听说他一心要北伐。',
      quote: '我没有忘记沈阳的屈辱！让我们用精锐鸟铳军夺回北方的气概！',
      cutsceneLine: '在硝烟弥漫的练兵场那头，怀着北伐梦想的第17代国王发号施令。',
      bio: '克服在沈阳当人质的屈辱，培养御营厅准备北伐，并在罗禅征伐中获胜的第17代国王。',
      chron: [[1649, '即位为第17代国王'], [1654, '第1次罗禅征伐胜利'], [1658, '第2次罗禅征伐胜利']]
    },
    {
      id: 'hyeonjong', n: '显宗', realName: '李昖', hj: '顯宗', title: '大饥荒救恤君主',
      era: '朝鲜', reign: '1659~1674', roleType: 'drifter_king', kingName: '显宗',
      cities: ['hanyang', 'cheongju'], disguiseJob: '庚申大饥荒救恤官', trueJob: '朝鲜第18代国王 显宗',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: '赈恤厅救恤', desc: '干旱·饥荒损失 -50%，农业·人口恢复速度2倍' },
      synergy: [], unlockFr: 25,
      hint: '汉阳或清州集市上有一位给饥民分发粮食的官员。',
      rumor: '清州集市有位仁慈的救恤官，打开粮仓养活饥饿的百姓。',
      quote: '百姓若饿死，礼讼之争又有何用！先种救荒作物吧。',
      cutsceneLine: '像甘霖一样把粮食分给干旱田野的第18代国王走了过来。',
      bio: '在礼讼之争和朝鲜最严重的庚申大饥荒中，致力于救济百姓和推广大同法的第18代国王。',
      chron: [[1659, '即位为第18代国王'], [1670, '指挥庚申大饥荒救恤']]
    },
    {
      id: 'sukjong', n: '肃宗', realName: '李焞', hj: '肅宗', title: '常平通宝的棋客',
      era: '朝鲜', reign: '1674~1720', roleType: 'drifter_king', kingName: '肃宗',
      cities: ['dongnae', 'hanyang'], disguiseJob: '常平通宝钱商', trueJob: '朝鲜第19代国王 肃宗',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: '常平通宝流通', desc: '所有店铺·集市收益 +30%，贸易差价 +20%' },
      synergy: [], unlockFr: 30,
      hint: '东莱和汉阳的集市上有一位议论铜钱流通和守护郁陵岛的大商人。',
      rumor: '东莱集市出现了一位大商人，一串常平通宝就能左右八道物价。',
      quote: '钱要流通国家才能活，国境要立碑领土才能守住！',
      cutsceneLine: '伴着常平通宝清脆的铜钱声，王权强大的第19代国王挺身而出。',
      bio: '以换局政治行使强大王权，推动常平通宝全国流通、建立白头山定界碑、支持安龙福守护郁陵岛的第19代国王。',
      chron: [[1674, '即位为第19代国王'], [1678, '常平通宝全国流通'], [1712, '建立白头山定界碑']]
    },
    {
      id: 'gyeongjong', n: '景宗', realName: '李昀', hj: '景宗', title: '温和的书法君主',
      era: '朝鲜', reign: '1720~1724', roleType: 'drifter_king', kingName: '景宗',
      cities: ['hanyang'], disguiseJob: '汉阳药铺书法家', trueJob: '朝鲜第20代国王 景宗',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: '温和德治', desc: '缓和家臣间冲突，文化·书画工坊收益 +25%' },
      synergy: [], unlockFr: 25,
      hint: '汉阳药铺旁有一位默默写书法的温和书生。',
      rumor: '汉阳药铺住着一位书生，身体虽弱，字和人品却像玉一样清澈。',
      quote: '我不想用党争的刀刃，而是想用一帖温暖的汤药和书法抚慰人心。',
      cutsceneLine: '伴着宁静的墨香，在激流中也坚守温和的第20代国王向你问候。',
      bio: '张禧嫔之子，在体弱多病和辛壬士祸的旋涡中依然保持温和品性的第20代国王。',
      chron: [[1720, '即位为第20代国王'], [1724, '驾崩']]
    },
    {
      id: 'yeongjo', n: '英祖', realName: '李昑', hj: '英祖', title: '荡平与均役的老君主',
      era: '朝鲜', reign: '1724~1776', roleType: 'drifter_king', kingName: '英祖',
      cities: ['hanyang'], disguiseJob: '清溪川疏浚监督官', trueJob: '朝鲜第21代国王 英祖',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: '荡平策·均役法', desc: '土木·道路·下水工程费 -35%，税收稳定与民心上升' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: '汉阳有位一丝不苟的老人，亲自测量清溪川水道并鼓励民夫。',
      rumor: '汉阳河边有位老监督官，大声疾呼要把军布减半、疏通水道。',
      quote: '我治国五十二年养活了百姓……却唯独没能给儿子愃当个好父亲。',
      cutsceneLine: '在清溪川的新水道上，朝鲜在位最久的中兴君主英祖拄杖而立。',
      bio: '在位五十二年，以荡平策、均役法、疏浚清溪川带领朝鲜中兴，却留下思悼世子悲剧的第21代国王。',
      chron: [[1724, '即位为第21代国王'], [1750, '实施均役法'], [1760, '完成清溪川疏浚']]
    },
    {
      id: 'jeongjo', n: '正祖', realName: '李祘', hj: '正祖', title: '改革君主·华城的设计者',
      era: '朝鲜', reign: '1776~1800', roleType: 'drifter_king', kingName: '正祖',
      cities: ['suwon', 'hanyang'], disguiseJob: '水原华城都匠·奎章阁学士', trueJob: '朝鲜第22代国王 正祖',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: '辛亥通共·修筑华城', desc: '建设费 -25%，商业收益 +25%，弓兵命中·威力 +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: '水原城址有一位展开举重机图纸、检查弓弦的气度不凡的都匠。',
      rumor: '水原出现了一位奇特的都匠，主张用举重机筑城，并给商人开放自由买卖。',
      quote: '我是思悼世子的儿子！我要凭实力而非出身开启朝鲜的新黎明！',
      cutsceneLine: '在水原华城宏伟的城墙上，回荡着改革君主正祖坚定的声音。',
      bio: '设立奎章阁、实施辛亥通共、修筑水原华城、创建壮勇营，带领朝鲜后期文艺复兴的第22代国王。精通商业、制造和学问。',
      chron: [[1776, '即位为第22代国王，设立奎章阁'], [1791, '推行辛亥通共'], [1796, '水原华城竣工']]
    },
    {
      id: 'sunjo', n: '纯祖', realName: '李玜', hj: '純祖', title: '解放公奴婢的君主',
      era: '朝鲜', reign: '1800~1834', roleType: 'drifter_king', kingName: '纯祖',
      cities: ['jeongju', 'hanyang'], disguiseJob: '改革记录官书生', trueJob: '朝鲜第23代国王 纯祖',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: '解放公奴婢', desc: '城市人口自然增长 +30%，劳动收入增加' },
      synergy: [], unlockFr: 25,
      hint: '定州和汉阳有一位感叹西北歧视与势道政治的年轻书生。',
      rumor: '定州集市有个年轻书生，烧毁公奴婢文书，高喊万民平等。',
      quote: '没能打破势道家之墙的遗恨，这次想借你的力量化解。',
      cutsceneLine: '在燃烧的奴婢文书灰烬之后，第23代国王凝视着新时代。',
      bio: '解放了六万六千名公奴婢，却饱受安东金氏势道政治和洪景来之乱之苦的第23代国王。',
      chron: [[1800, '即位为第23代国王'], [1801, '解放公奴婢'], [1811, '洪景来之乱']]
    },
    {
      id: 'heonjong', n: '宪宗', realName: '李峘', hj: '憲宗', title: '乐善斋的艺术君主',
      era: '朝鲜', reign: '1834~1849', roleType: 'drifter_king', kingName: '宪宗',
      cities: ['hanyang'], disguiseJob: '乐善斋书籍收藏家', trueJob: '朝鲜第24代国王 宪宗',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: '乐善斋书库', desc: '书籍·印刷·文化研究费用 -30%' },
      synergy: [], unlockFr: 25,
      hint: '汉阳书店里有一位收集珍稀书籍和书画的端正青年书生。',
      rumor: '汉阳书铺常有一位眼光极高的青年贵公子光顾，能一眼鉴定珍稀古书。',
      quote: '即便在势道政治的阴影下，我也从未让书与艺术的火种熄灭。',
      cutsceneLine: '在乐善斋的古书香气中，热爱艺术的年轻第24代国王露出微笑。',
      bio: '八岁即位，在势道政治下仍对书画和学问有深厚造诣的第24代国王。',
      chron: [[1834, '8岁即位为第24代国王'], [1847, '在昌德宫建造乐善斋']]
    },
    {
      id: 'cheoljong', n: '哲宗', realName: '李昪', hj: '哲宗', title: '江华道令',
      era: '朝鲜', reign: '1849~1863', roleType: 'drifter_king', kingName: '哲宗',
      cities: ['ganghwa'], disguiseJob: '江华岛樵夫·农夫', trueJob: '朝鲜第25代国王 哲宗',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: '江华道令的犁', desc: '农业产量 +30%，和平解决农民起义奖励' },
      synergy: [], unlockFr: 25,
      hint: '江华岛田野上有一位朴实地犁地劈柴的青年农夫。',
      rumor: '江华岛有个青年，种地和木工都是一流好手，还传闻有王族血统。',
      quote: '就算当了王，泥土味和百姓的汗味才让我最自在。先把农业搞起来吧！',
      cutsceneLine: '伴着江华岛田野上醇厚的泥土气息，百姓之友江华道令扛起了犁。',
      bio: '在江华岛务农，十九岁成为国王，比任何人都更深刻理解百姓疾苦的第25代国王。',
      chron: [[1849, '即位为第25代国王'], [1862, '壬戌农民起义，设立三政厘整厅']]
    },
    {
      id: 'gojong', n: '高宗', realName: '李命福', hj: '高宗', title: '大韩帝国光武皇帝',
      era: '朝鲜', reign: '1863~1907', roleType: 'drifter_king', kingName: '高宗',
      cities: ['hanyang'], disguiseJob: '近代化外交家·光武改革家', trueJob: '大韩帝国首代皇帝 高宗',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: '光武改革·近代化', desc: '电力·铁路·近代设施建设费 -30%，外交谈判 +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: '汉阳有一位审阅电车、电力和近代外交文书的中年改革家。',
      rumor: '汉阳集市有位大监，力主引进西洋电灯和铁路，建立自主帝国。',
      quote: '这一次不再受列强摆布，要用我们自己的双手建立堂堂正正的近代帝国！',
      cutsceneLine: '伴着金色大韩帝国黄龙袍的衣角，光武皇帝高宗开启新时代。',
      bio: '在列强侵夺中宣布成立大韩帝国，通过光武改革、引进近代设施、派遣海牙密使，奋力守护自主独立的第26代国王兼首代皇帝。',
      chron: [[1863, '即位为第26代国王'], [1897, '宣布成立大韩帝国，光武改革'], [1907, '派遣海牙密使，被迫退位']]
    },
    {
      id: 'sunjong', n: '纯宗', realName: '李坧', hj: '純宗', title: '大韩帝国末代皇帝',
      era: '朝鲜', reign: '1907~1910', roleType: 'drifter_king', kingName: '纯宗',
      cities: ['hanyang'], disguiseJob: '昌德宫最后的记录者', trueJob: '大韩帝国第2代皇帝 纯宗',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: '逆转历史的御玺', desc: '国家危机时民心·独立意志 +35%，教育·文化奖励' },
      synergy: ['gojong'], unlockFr: 25,
      hint: '汉阳昌德宫附近有一位为守护朝鲜历史而留下记录的安静人物。',
      rumor: '汉阳书铺有位贵人红着眼眶说「想看到不失去国家的新历史」。',
      quote: '在我再次睁开双眼的这里……请让朝鲜不再被夺去国权。',
      cutsceneLine: '最后一枚御玺的光芒逆流时光，照亮一个不会被夺走的新朝鲜。',
      bio: '作为大韩帝国末代皇帝经历了亡国之痛，如今在时空交叉点复活，想要成为新历史的见证者。',
      chron: [[1907, '即位为大韩帝国第2代皇帝'], [1910, '庚戌国耻']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: '金万德', realName: '金万德', hj: '金萬德', title: '济州救恤大商人',
      era: '朝鲜', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: '金万德',
      cities: ['jeju', 'hanyang'], disguiseJob: '济州客主（女商人）', trueJob: '朝鲜第一大商人',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: '济州救恤大商人', desc: '贸易·店铺收益 +40%，饥荒时民心骤升' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: '济州港口有一位打开粮仓养活百姓的女大商人。',
      rumor: '济州女大商人金万德倾尽家财救活饥民的名声，连汉阳都人尽皆知。',
      quote: '财富不是用来囤积的，只有在救活饥饿的百姓时才会发光。',
      cutsceneLine: '济州海风那头，执掌天下商权、救活百姓的大商人露出微笑。',
      bio: '济州岛女大商人。1795年济州大饥荒时倾尽全部财产购买陆地大米，救活了无数百姓，并受正祖召见游览金刚山。',
      chron: [[1739, '出生'], [1795, '济州大饥荒救恤'], [1796, '拜见正祖，游览金刚山'], [1812, '去世']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: '论介', realName: '朱论介', hj: '論介', title: '矗石楼的义女',
      era: '朝鲜', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: '论介',
      cities: ['jinju'], disguiseJob: '晋州官妓', trueJob: '晋州义女 论介',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: '戒指的决意', desc: '对倭军·侵略军敌将士气 -30%，防御奇袭' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: '晋州矗石楼南江边有一位十指戴着玉戒指、神情决然的女子。',
      rumor: '晋州矗石楼有位气概非凡的女子，在倭军将领面前眼都不眨一下。',
      quote: '我紧握双手的戒指。就算要和仇敌一同坠入这条江，我也要守护晋州。',
      cutsceneLine: '南江水雾和十枚玉戒指闪闪发光，晋州义女立下决心。',
      bio: '壬辰倭乱第二次晋州城之战城陷后，在矗石楼抱住敌将投入南江、坚守节操的晋州义女。',
      chron: [[1574, '生于长水'], [1593, '在晋州城矗石楼义举殉国']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: '南慈贤', realName: '南慈贤', hj: '南慈賢', title: '独立军之母·血书女将军',
      era: '近代', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: '南慈贤',
      cities: ['shenyang', 'andong'], disguiseJob: '满洲独立军联络员', trueJob: '西路军政署女将军',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: '血书女将军', desc: '北方·独立军战斗力 +30%，谍报·潜入 +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: '安东和沈阳有一位披着黑色长袍、联合独立军的坚毅女杰。',
      rumor: '听说有位女将军往来于满洲和安东之间，断指写血书，冲进敌阵。',
      quote: '独立要用鲜血书写！就算断指写血书，我也要向世界呐喊！',
      cutsceneLine: '冲破满洲凛冽的暴风雪，独立军之母南慈贤举起了枪。',
      bio: '在乙未义兵中失去丈夫后流亡满洲，在西路军政署展开武装斗争，并向国际联盟调查团递交血书的女性独立运动家。',
      chron: [[1872, '生于安东'], [1919, '流亡满洲，在西路军政署活动'], [1932, '向国际联盟调查团递交血书'], [1933, '在哈尔滨殉国']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: '柳宽顺', realName: '柳宽顺', hj: '柳寬順', title: '并川的火焰',
      era: '近代', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: '柳宽顺',
      cities: ['hanyang', 'cheongju'], disguiseJob: '梨花学堂学生', trueJob: '三一运动的火焰 柳宽顺',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: '大韩独立万岁', desc: '民心·士气恢复 +50%，义兵·民众招募量2倍' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: '汉阳和清州集市上有一位怀揣太极旗、传播独立意志的坚强少女。',
      rumor: '清州和并川集市出现了一位年纪虽小却能打动数千百姓的少女。',
      quote: '就算指甲被拔、双腿被打断，又怎比得上失去国家的痛苦！',
      cutsceneLine: '在响彻并川集市的万岁呐喊中，不屈的火焰熊熊燃烧。',
      bio: '作为梨花学堂学生参加三一运动后，主导家乡天安并川集市万岁示威，在西大门监狱殉国的民族英雄。',
      chron: [[1902, '生于天安'], [1916, '进入梨花学堂'], [1919, '4月1日主导并川集市万岁示威'], [1920, '在西大门监狱殉国']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: '权基玉', realName: '权基玉', hj: '權基玉', title: '韩国首位女飞行员',
      era: '近代', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: '权基玉',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: '青年独立运动家·飞行员', trueJob: '苍穹独立军 权基玉',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: '苍穹独立军', desc: '空军·远程火力 +35%，侦察视野2倍' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: '有一位仰望平壤和汉阳天空、绘制飞机设计图的坚强女子。',
      rumor: '平壤有位大胆的女飞行员，扬言要亲自驾驶飞机从空中打击敌人。',
      quote: '从天空俯瞰祖国大地，我一定要展开自主独立的翅膀！',
      cutsceneLine: '伴着螺旋桨的轰鸣和飘扬的白围巾，韩国首位女飞行员划破长空。',
      bio: '在平壤参加三一运动后，毕业于中国云南陆军航空学校，成为韩国首位女飞行员，献身于独立运动和空军创建。',
      chron: [[1901, '生于平壤'], [1919, '参加平壤万岁运动'], [1925, '毕业于中国云南陆军航空学校'], [1988, '去世']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: '安重根', realName: '安重根', hj: '安重根', title: '哈尔滨义举',
      era: '近代', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: '安重根',
      cities: ['haeju', 'haesamwi'], disguiseJob: '海州青年猎手', trueJob: '大韩义军参谋中将 安重根',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: '哈尔滨的枪声', desc: '狙击·远程命中 +40%，与敌将单挑胜率 +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: '海州集市上有一位背着猎枪、怀抱义兵志向的青年猎手。',
      rumor: '听说海州有个青年，枪法百发百中。他为国事忧心得睡不着觉。',
      quote: '当大韩独立的声音传到天国时，我一定会跳着舞高呼万岁。',
      cutsceneLine: '哈尔滨站的汽笛声中，毫不动摇的指尖扣动了历史的扳机。',
      bio: '黄海道海州出身的义兵将。在沿海州率领大韩义军，1909年在哈尔滨站狙击伊藤博文后，在旅顺监狱殉国。在狱中写下《东洋和平论》。',
      chron: [[1879, '生于海州'], [1907, '流亡沿海州，从事义兵活动'], [1909, '哈尔滨义举'], [1910, '在旅顺监狱殉国']]
    },
    {
      id: 'kimgu', n: '金九', realName: '金九', hj: '金九', title: '白凡·临时政府主席',
      era: '近代', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: '金九',
      cities: ['haeju', 'hanyang'], disguiseJob: '海州东学接主', trueJob: '大韩民国临时政府主席 金九',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: '我的愿望', desc: '家臣忠诚度不会下降，秘密结社·谍报效率 +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: '海州有个以东学接主闻名的年轻人正在召集壮丁。',
      rumor: '听说海州八峰接主十九岁就统领数百壮丁。气概如虎。',
      quote: '我的愿望，第一是独立，第二是独立，第三也是我国完全的自主独立。',
      cutsceneLine: '海州山麓升起东学的旗帜，白凡漫长的旅程开始了。',
      bio: '黄海道海州出身。以东学接主身份活动后投身独立运动，成为大韩民国临时政府主席，组织韩人爱国团，领导了李奉昌、尹奉吉义举。',
      chron: [[1876, '生于海州'], [1894, '参加东学农民运动（八峰接主）'], [1919, '参加上海临时政府'], [1931, '组织韩人爱国团'], [1940, '临时政府主席']]
    },
    {
      id: 'yunbonggil', n: '尹奉吉', realName: '尹奉吉', hj: '尹奉吉', title: '梅轩·虹口义举',
      era: '近代', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: '尹奉吉',
      cities: ['hongju', 'hanyang'], disguiseJob: '洪州夜校老师', trueJob: '韩人爱国团 尹奉吉',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: '饭盒炸弹', desc: '奇袭·炸药伤害 +50%，农村启蒙使乡邑民心 +20' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: '洪州乡邑有个青年每晚教农民识字。',
      rumor: '洪州有个开夜校教农夫识字的青年。听说他的眼神非同寻常。',
      quote: '丈夫出家，生不还。',
      cutsceneLine: '洒满春光的公园里，一个提着水壶的青年的脚步改变了历史。',
      bio: '忠清道礼山出身。在家乡开办夜校、推动农民启蒙运动，后前往上海加入韩人爱国团，1932年虹口公园义举后殉国。',
      chron: [[1908, '生于礼山'], [1926, '开办夜校，启蒙农村'], [1931, '加入韩人爱国团'], [1932, '虹口公园义举，殉国']]
    },
    {
      id: 'hongbeomdo', n: '洪范图', realName: '洪范图', hj: '洪範圖', title: '飞将军洪范图·凤梧洞将军',
      era: '近代', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: '洪范图',
      cities: ['hoeryong', 'ganggye'], disguiseJob: '甲山山炮手', trueJob: '大韩独立军总司令 洪范图',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: '凤梧洞·青山里', desc: '山地·伏击战斗力 +40%，炮手（枪兵）招募2倍' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: '北方山村里，传说能猎虎的山炮手头领正在召集炮手。',
      rumor: '甲山、三水的山村里有个据说会缩地术的炮手头领。倭军一听他的名字就瑟瑟发抖。',
      quote: '大山是我们的盟友。每一道山谷里都有炮手在等待。',
      cutsceneLine: '枪声响彻凤梧洞山谷，山炮手们的伏击吞没了敌人。',
      bio: '平壤出身的山炮手。在甲山、三水发动炮手义兵，以大韩独立军总司令身份在1920年凤梧洞战斗中大胜日军，并参加了青山里战斗。',
      chron: [[1868, '生于平壤'], [1907, '甲山·三水炮手义兵'], [1920, '凤梧洞战斗大胜·青山里战斗'], [1943, '在哈萨克斯坦去世']]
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
    { id: 'syn_3gen', n: '三代和解', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: '全领地民心上升＋行政·文化 +20%' },
    { id: 'syn_dad_son', n: '铁血与圣君', members: ['taejong', 'sejong'], need: 2, desc: '研究速度 +20%，治安·税收 +20%' },
    { id: 'syn_gyeyu', n: '癸酉的赎罪', members: ['danjong', 'sejo'], need: 2, desc: '两人忠诚度始终保持100' },
    { id: 'syn_hwangsan', n: '越过黄山伐', members: ['gyebaek', 'kimyusin'], need: 2, desc: '战斗攻击·防御 +15%' },
    { id: 'syn_north4', n: '北方四天王', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: '北方·满洲战斗力 +30%' },
    { id: 'syn_joseon4', n: '朝鲜不败名将', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: '守城·海战战斗力 +25%，义兵招募增加' },
    { id: 'syn_modern3', n: '领先百年的近代化', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: '近代技术研究期间 -25%' },
    { id: 'syn_songak', n: '泰封与高丽之梦', members: ['gungye', 'gongmin'], need: 2, desc: '商业·谍报效率 +30%' },
    { id: 'syn_heroines', n: '救国女杰们', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: '全领地民心 +25，商业·义兵招募 +20%' },
    { id: 'syn_indep', n: '大韩独立之星', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: '义兵招募2倍，战斗士气 +25%，谍报 +30%' }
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
        id: 'allstar', n: '朝鲜国王传', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: '第4周目起 · 从朝鲜27代国王中选择一位，回到该王即位之年，以国王身份治理国家。'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: '救国英雄传', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: '第5周目起 · 1894年。从广开土大王、李舜臣到安重根、柳宽顺，韩国历代英雄同时苏醒。找到他们，保卫国家！'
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
      {"idx": 1, "label": "高句丽札甲·鸟羽冠", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "年轻太王·翼盔", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "雪原北伐·毛皮甲", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "水墨淡彩·羽冠", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "御前帝王·衮龙袍", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "咆哮的征服王", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "伪装·北方猎人", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "正面加冕甲胄", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "战场霸王", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "夕阳弓王", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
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
    npc_official: ['官员红袍', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['书生服', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['将帅铠甲', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['武官头钉甲', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['僧衣', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['平民上衣·裤子', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['弓兵服', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['两班女子韩服', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', '黄色上衣·大红裙'], ['#c8e6c9', '#ad1457', '嫩绿上衣·紫裙'], ['#ffffff', '#1a3a6e', '白色上衣·藏青裙'],
    ['#f8bbd0', '#5d4037', '粉色上衣·栗色裙'], ['#bbdefb', '#c2185b', '天蓝上衣·深粉裙'], ['#ffe0b2', '#2e7d32', '杏色上衣·绿裙']];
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
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · 颜色 ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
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
    gwanggaeto: '浑厚雄壮的低音，霸气十足的大王号令', eulji: '沉稳从容、厚重的智将语调', gyebaek: '悲壮坚决的武人，低沉坚实的语调',
    gungye: '前半段尖锐的疯狂与怒喝，后半段低语般诡异的微笑', cheok: '粗犷豪爽的猛将，有力的果断', taejong: '冷峻沉重的铁血君主，克制情感的魅力',
    sejong: '温暖仁慈而坚定的圣君之声', danjong: '清澈柔弱的十几岁少年声音，悲伤后萌生的决意',
    jeongjo: '清澈坚定的青年至中年改革君主，有力的宣言', yisunsin: '不动摇的克制威严，令人深深信赖的低音'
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
      const label = mode === 'start' ? '历史人物转生开始' : mode === 'awaken' ? '觉醒真正身份' : '遭遇时空英雄';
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
              <div class="th-perk">★ 专属特技：<b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">继续 ▶</button>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [王]' : ''} — ${h.title} · 武${h.st.str}/智${h.st.int}/战${h.st.tac}/商${h.st.biz}/制${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ 以历史人物直接游玩</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? '已解锁' : `${UNLOCK_RUN}周目起`}</div>
            <label style="margin-bottom:6px">选择可玩人物
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">现代时间旅行者・默认主角</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>普通时代也会出现46位时空漂流英雄・含集市传闻·强制遭遇</span>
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
      + (o ? `<div class="th-outfit">3D便服：${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · 战斗服：${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}周目起)`, '') + ` （锁定 — ${UNLOCK_RUN}周目起开放）`; }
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
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}周目起开放`;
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
            L.push({ id, n: hp.n, job: hp.job, place: '集市 · 时空之缘', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            place: isReigning ? '景福宫（御前）' : '集市 · 时空之缘',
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
    if (G.news) G.news.push(`!${r.realN || r.n}的心已被打动，现在可以通过「录用人才」收为家臣。`);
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
  const kingRefusal = h => `${h.n}：「朕曾是治理一国的君王。如今不能做任何人的臣子。……不过若你的心意不变，日后再来问吧。」`;
  const kingAccept = h => `${h.n}：「拒绝了两个月，你的心意仍未动摇。好吧，我放下王位，为你的道路助一臂之力。」`;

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
          const c2 = await ask(`${h.n}(${h.title})再次拜访。`,
            [left ? `再次请求成为家臣（还会拒绝${left}个月）` : '再次请求成为家臣', '作罢'],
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
            `${h.n}: "${h.quote}"\n揭示真正身份的 ${h.n}(${h.title})询问你的心意。`,
            [KING_IDS.has(h.id) ? `请求成为家臣（国王会拒绝超过 ${KING_REFUSE_MONTHS}个月）` : '请求一同成就大业（解锁家臣录用）', '拜为师父请求指教（能力值 +3·名声 +15）'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}：「好！在酒馆或人才录用中再叫我吧。我会助你一臂之力。」`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`［集市传闻］ ${pickH.rumor}`, 'hero_rumor'];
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
        `一个从集市气喘吁吁跑来的货郎抓住你的衣袖。\n「老爷，请等一下！听说现在这 ${curCity.name}城里出现了一个不寻常的人物！\n『${hereUnfound.rumor}』\n要亲自去见见吗？」`,
        [`现在就去找（${hereUnfound.disguiseJob}遭遇）`, '以后再在城内人物中寻找'],
        { n: '集市货郎', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>出现地区：${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? '觉醒' : '发现'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? '王·特别' : '王'}·不可为家臣</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>武${h.st.str} 智${h.st.int} 战${h.st.tac} 魅${h.st.cha} 商${h.st.biz} 制${h.st.cra}</small><small><b>特技：</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>查看列传·年表</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}年：${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`人物列传图鉴 (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', '全部'], ['king', '朝鲜国王'], ['hero', '世子·名将'], ['ancient', '三国·高丽'], ['heroine', '女性伟人']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← 人物信息</button>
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
          btn.textContent = `★ 列传图鉴 (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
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