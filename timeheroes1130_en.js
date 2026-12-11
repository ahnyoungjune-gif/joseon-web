/* timeheroes1130_en.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: 'Gwanggaeto the Great', realName: 'Go Dam-deok', hj: '廣開土大王', title: 'Great King Yeongnak',
      era: 'Goguryeo', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: 'Northern horse hunter', trueJob: 'Great King Yeongnak of Goguryeo',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: 'Iron Cavalry Formation', desc: 'Cavalry combat power +30%, northern march speed +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Rumor has it a giant horseman glares across the Amnok River from the markets of Pyongyang and Hoeryong.',
      rumor: 'A giant who drives off Jurchen cavalry with a single horse has appeared near Pyongyang and Hoeryong. His eyes look like an emperor\'s.',
      quote: 'How did the vast lands of Goguryeo shrink so small! Let us open Liaodong once more!',
      cutsceneLine: 'Piercing a thousand years, the banner of Yeongnak flutters again in the northern wind.',
      bio: '19th king of Goguryeo. Enthroned at eighteen, he subdued Baekje, the Khitan, the Sushen and Later Yan, rescued Silla, and reigned as hegemon of Northeast Asia. His regret at dying at thirty-nine tore open a rift in time, and he descended upon Joseon\'s north.',
      chron: [[391, 'Enthroned as 19th king of Goguryeo, proclaims the era name Yeongnak'], [396, 'Subjugates 58 fortresses and 700 villages of Baekje'], [400, 'Rescues Silla and repels Wa raiders'], [412, 'Dies; the Gwanggaeto Stele is erected']]
    },
    {
      id: 'eulji', n: 'Eulji Mundeok', realName: 'Eulji Mundeok', hj: '乙支文德', title: 'Strategist of the Salsu',
      era: 'Goguryeo', reign: '612 Battle of Salsu', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: 'Cheongcheon River ferryman', trueJob: 'Great Prime Minister of Goguryeo',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: 'Salsu Flood Tactic', desc: 'Enemy losses in defense and siege defense +35%, diplomatic speech +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'A strange old ferryman who recites five-character poems stays at the Cheongcheon River crossing in Anju.',
      rumor: 'They say the old ferryman at Anju\'s Cheongcheon crossing recites schemes to wipe out a great army just by looking at the river\'s depth.',
      quote: 'Your divine strategy has pierced the heavens; now, knowing contentment, why not withdraw?',
      cutsceneLine: 'Over the waves of the Cheongcheon echoes the poem that swallowed the Sui army a thousand years ago.',
      bio: 'Famed general and minister under King Yeongyang of Goguryeo. In 612 he crushed the 1.13-million-strong Sui invasion with feigned retreats and the Battle of Salsu. A thousand years later he sits again at the Cheongcheon crossing, watching the enemy\'s moves.',
      chron: [[612, 'Crushes Yu Zhongwen\'s 300,000-man Sui detachment at the Salsu (Cheongcheon River)'], [612, 'Writes the poem to the Sui general Yu Zhongwen']]
    },
    {
      id: 'gyebaek', n: 'Gyebaek', realName: 'Gyebaek', hj: '階伯', title: 'Death-Sworn General of Hwangsanbeol',
      era: 'Baekje', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: 'Gongsanseong martial arts master', trueJob: 'Dalsol Grand General of Baekje',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: 'Five Thousand Death-Sworn', desc: 'Allied attack +40% when outnumbered, immune to morale loss' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: 'A taciturn master at the Gongju dojo polishes a blood-stained sword every night.',
      rumor: 'At the Gongju yamen dojo there\'s a swordsman who fights every bout as if his life were at stake. He seems to carry a deep story.',
      quote: 'In this life I will not fight to die, but to live and protect the people.',
      cutsceneLine: 'Against the red sunset of Hwangsanbeol, Baekje\'s last death-sworn general draws his sword once more.',
      bio: 'Dalsol of Baekje under King Uija. In 660 he repelled Kim Yu-sin\'s 50,000 Silla troops four times at Hwangsanbeol with 5,000 death-sworn men, fighting to the end. An indomitable warrior who alighted on the banks of the Geum River bearing the grief of a fallen kingdom.',
      chron: [[660, 'Leads 5,000 death-sworn men, wins 4 battles at Hwangsanbeol, then falls gloriously']]
    },
    {
      id: 'kimyusin', n: 'Kim Yu-sin', realName: 'Kim Yu-sin', hj: '金庾信', title: 'Great King Heungmu',
      era: 'Silla', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: 'Grand master of the Gyeongju dojo', trueJob: 'Grand Gakgan of Silla',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: 'Yonghwa Hyangdo', desc: 'Unit training +5 automatically each month, diplomatic alliance success +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: 'A dignified old general teaches the discipline of the Hwarang at the Gyeongju academy and dojo.',
      rumor: 'An old general whose swordsmanship could split the rocks of Danseoksan has appeared in Gyeongju. Young warriors flock to him like clouds.',
      quote: 'To achieve a great work, one must first cut down one\'s own desires. Military law is the backbone of the nation.',
      cutsceneLine: 'As the sword of Danseoksan rings out, the Silla general who united the Three Kingdoms strides forth.',
      bio: 'Famed general who led the Hwarang Yonghwa Hyangdo to victory at Hwangsanbeol, Maeso Fortress and Gibeolpo, completing the unification of the Three Kingdoms. Posthumously honored as Great King Heungmu, he seeks to restore discipline to a faltering Joseon.',
      chron: [[609, 'Becomes a Hwarang at 15 and forms the Yonghwa Hyangdo'], [660, 'Victory at the Battle of Hwangsanbeol'], [668, 'Conquers Goguryeo and leads the unification of the Three Kingdoms'], [673, 'Dies; posthumously honored as Great King Heungmu']]
    },
    {
      id: 'gungye', n: 'Gungye', realName: 'Gungye', hj: '弓裔', title: 'Maitreya Buddha · Lord of Taebong',
      era: 'Taebong', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: 'One-eyed mountain monk (Taoist)', trueJob: 'Maitreya Lord of Taebong',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: 'Gwansim Mind-Reading', desc: 'Espionage and intelligence gathering +40%, early detection of fraud and rebellion plots' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: 'A monk wearing a golden eyepatch who sees into people\'s hearts stays at a tavern in Chuncheon or Gaeseong.',
      rumor: 'At the Chuncheon market there\'s a one-eyed monk; one look from him and corrupt officials confess their crimes on their own. Strange business.',
      quote: 'Who just coughed! ...Yet in your eyes there is no lie.',
      cutsceneLine: 'Beyond the golden eyepatch flashes the gaze of Maitreya that sees through every lie under heaven.',
      bio: 'Cast-off son of Silla\'s royal house who founded Later Goguryeo (Taebong). He opened a turbulent age with brilliant oratory and reform, but his late-life madness got him ousted by Wang Geon. Having crossed time, whether he becomes savior or tyrant depends on his lord.',
      chron: [[901, 'Founds Later Goguryeo'], [904, 'Renames the state Majin, moves the capital to Cheorwon'], [911, 'Renames the state Taebong'], [918, 'Ousted by Wang Geon\'s coup and dies']]
    },
    {
      id: 'ganggamchan', n: 'Gang Gam-chan', realName: 'Gang Gam-chan', hj: '姜邯贊', title: 'Incarnation of the Literary Star',
      era: 'Goryeo', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: 'Nakseongdae physiognomist · old village teacher', trueJob: 'Supreme Commander of Goryeo',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: 'Storm of Gwiju', desc: 'Research +25%, allied losses in rain and siege defense -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: 'A small but learned old teacher, master of the night sky and the art of war, lives at an academy in Hanyang or Uiju.',
      rumor: 'The little old teacher at the Hanyang academy predicted a downpour three days ahead just from the wind. No ordinary scholar.',
      quote: 'A general must read the winds of heaven and the waterways of earth before his blade.',
      cutsceneLine: 'As the Literary Star falls from the night sky, the old minister who broke a hundred thousand Khitan smiles.',
      bio: 'Famed minister and general of Goryeo, called the incarnation of the Literary Star. Past seventy he marched as supreme commander and annihilated Xiao Paiya\'s 100,000 Khitan troops at the Battle of Gwiju in 1019.',
      chron: [[983, 'Tops the civil service exam'], [1018, 'Appointed field commander of the Northwest'], [1019, 'Flood tactic at Heunghwajin and great victory at Gwiju'], [1031, 'Dies at 84']]
    },
    {
      id: 'cheok', n: 'Cheok Jun-gyeong', realName: 'Cheok Jun-gyeong', hj: '拓俊京', title: 'Sword Saint of Goryeo',
      era: 'Goryeo', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: 'Hamheung tiger hunter', trueJob: 'Northeastern military officer of Goryeo',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: 'Lone War Cry', desc: 'Duel win rate +40%, wall breach speed in sieges x2' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: 'A hunter of monstrous strength who cuts down Jurchen cavalry bare-handed roams the hunting grounds of Hamheung and Gyeongseong.',
      rumor: 'They say a mad swordsman lives on the Hamheung hunting grounds who carves up tigers and Jurchen raiders alike, all alone.',
      quote: 'I have no need for the sweetness of power. Just point me to the enemy gate I must cut down!',
      cutsceneLine: 'A single sword leaps over the wall and cleaves the heart of the enemy ranks.',
      bio: 'Legendary sword saint of mid-Goryeo who joined Yun Gwan in founding the Nine Fortresses of the Northeast, charging alone into enemy lines to open the gates at Yeongju and Gilju. After political upheaval and exile, he returns as a pure warrior.',
      chron: [[1107, 'Serves as lieutenant in Yun Gwan\'s Byeolmuban on the Jurchen campaign'], [1108, 'Breaks alone into Yeongju and Gilju fortresses'], [1126, 'Suppresses Yi Ja-gyeom\'s revolt, then falls from power']]
    },
    {
      id: 'gongmin', n: 'King Gongmin', realName: 'Wang Jeon', hj: '恭愍王', title: 'Anti-Yuan Reformer · Genius Painter',
      era: 'Goryeo', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: 'Gaeseong recluse painter', trueJob: '31st King of Goryeo',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: 'Hunting in the Heavenly Mountains', desc: 'Culture and arts research +35%, penalty for refusing foreign demands halved' },
      synergy: ['gungye'], unlockFr: 30,
      hint: 'At the ruins of Manwoldae in Gaeseong, a noble painter weeps as he paints his queen\'s portrait.',
      rumor: 'At the Gaeseong market there\'s a young lord whose single brush makes mountains and rivers come alive. No ordinary painter.',
      quote: 'I broke the Yuan chains and reclaimed the north... this time I will see independent reform through to the end.',
      cutsceneLine: 'Through mist the color of Goryeo celadon appears the reformer king, bearing a brush and the spirit of independence.',
      bio: '31st king of Goryeo. He purged the pro-Yuan faction, retook the Ssangseong Commandery by force, and was a gifted painter and calligrapher. His reforms faltered after Princess Noguk\'s death; in Joseon\'s Gaeseong he dreams them anew.',
      chron: [[1351, 'Enthroned as 31st king of Goryeo'], [1356, 'Purges Gi Cheol and retakes the Ssangseong Commandery'], [1366, 'Establishes the Directorate for Land and Slave Reform'], [1374, 'Assassinated']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: 'Crown Prince Sado', realName: 'Yi Seon', hj: '思悼世子', title: 'Ill-Fated Warrior Prince',
      era: 'Joseon', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: 'Masked martial arts instructor', trueJob: 'Crown Prince Jangheon of Joseon',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: 'Eighteen Martial Arts', desc: 'Melee unit attack +25%, martial training efficiency x2' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: 'A masked warrior swinging a wooden sword appears every night at a dojo in Hanyang or Suwon.',
      rumor: 'At the Suwon dojo a masked man performs Joseon\'s eighteen martial arts every night. He has sad eyes.',
      quote: 'The darkness of the rice chest is over! With my sword and spirit I will guard the world my son San dreamed of.',
      cutsceneLine: 'Beyond the broken wooden rice chest, the suppressed sword spirit of the warrior prince splits the night sky.',
      bio: 'Son of Yeongjo and father of Jeongjo. Gifted in martial arts and the arts, he died in a rice chest in the Imo Incident amid factional strife and conflict with his father. Crossing time, he has reclaimed his warrior spirit.',
      chron: [[1735, 'Born'], [1749, 'Begins regency'], [1762, 'Dies at 28 in the Imo Incident']]
    },
    {
      id: 'sohyeon', n: 'Crown Prince Sohyeon', realName: 'Yi Wang', hj: '昭顯世子', title: 'Ill-Fated Reformist Prince',
      era: 'Joseon', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: 'Western-learning interpreter · Beijing merchant', trueJob: 'Crown Prince Sohyeon of Joseon',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'Adam Schall\'s Celestial Globe', desc: 'Overseas trade profit +35%, Western and modern tech research time -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: 'A young interpreter carrying Western astronomy books and a world map frequents the markets of Uiju and Hanyang.',
      rumor: 'At the Uiju market there\'s an interpreter who learned astronomy from a Western priest in Beijing. His business sense is genius-level too.',
      quote: 'This is no time to just curse them as barbarians. With Western science we must bring Joseon 100 years forward!',
      cutsceneLine: 'As the brass celestial globe turns, the closed door of Joseon\'s reform opens again.',
      bio: 'Eldest son of Injo. As a hostage in Shenyang after the Qing invasion he ran a great farm to free Joseon captives and learned Western science from Father Adam Schall. Bearing the grief of his mysterious death soon after returning home, he joins hands with the time traveler.',
      chron: [[1612, 'Born'], [1637, 'Begins life as a hostage in Shenyang after the Qing invasion'], [1644, 'Meets Adam Schall in Beijing'], [1645, 'Dies suddenly two months after returning home']]
    },
    {
      id: 'yisunsin', n: 'Yi Sun-sin', realName: 'Yi Sun-sin', hj: '李舜臣', title: 'Lord Chungmu · War God of the Sea',
      era: 'Joseon', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: 'Yi Sun-sin',
      cities: ['suncheon', 'naju'], disguiseJob: 'Left Jeolla Naval Commander · shipyard master carpenter', trueJob: 'Naval Commander of the Three Provinces',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: 'Crane Wing Formation · Turtle Ship', desc: 'Naval combat power +50%, warship build cost -30%, provision use -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'An upright commander inspecting turtle ship plans stays at the Suncheon ferry and yamen.',
      rumor: 'A commander is building a strange iron-clad warship at Suncheon harbor. The people follow him as if he were heaven itself.',
      quote: 'Your servant still has twelve ships. Those who seek death shall live; those who seek life shall die.',
      cutsceneLine: 'Drums echo over a fleet spread like a crane\'s wings, cleaving the rough waves of the South Sea.',
      bio: 'Saintly hero of the Imjin War who set the legend of 23 victories in 23 battles. He destroyed the Japanese navy at Okpo, Hansando, Myeongnyang and Noryang to save the nation, achieving self-reliant defense through turtle ship construction and military farms.',
      chron: [[1545, 'Born in Hanyang'], [1591, 'Appointed Left Jeolla Naval Commander'], [1592, 'Great victories at Okpo and Hansando'], [1597, 'Great victory at Myeongnyang with 13 ships'], [1598, 'Killed in the Battle of Noryang']]
    },
    {
      id: 'nami', n: 'Nam I', realName: 'Nam I', hj: '南怡', title: 'Young General of Baekdusan',
      era: 'Joseon', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: 'Young northern officer', trueJob: 'Minister of War of Joseon',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: 'Spirit of the Northern Campaign Song', desc: 'Northern and Manchurian combat attack +30%, rebellion suppression rewards x1.5' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'A spirited young warrior who recites poems of Baekdusan is found at the taverns of Gyeongseong and Hoeryong.',
      rumor: 'At a Hoeryong tavern appeared a young general of twenty-six who cut down dozens of Jurchen in one go and then recited poetry.',
      quote: 'I will wear away Baekdusan\'s stones sharpening my sword, and drain the Duman River watering my horses!',
      cutsceneLine: 'In the north wind flashes the long sword of the young general who carries the spirit of Baekdusan.',
      bio: 'Genius general who topped the military exam at seventeen and became Minister of War at twenty-six, suppressing Yi Si-ae\'s revolt and the Jianzhou Jurchen. Freed from the grief of dying at twenty-eight through Yu Ja-gwang\'s false accusation, he heads north again.',
      chron: [[1441, 'Born'], [1457, 'Tops the military exam at 17'], [1467, 'Suppresses Yi Si-ae\'s revolt and the Jianzhou Jurchen'], [1468, 'Executed at 28 on a false charge of treason']]
    },
    {
      id: 'kimdeokryeong', n: 'Kim Deok-ryeong', realName: 'Kim Deok-ryeong', hj: '金德齡', title: 'Lord Chungjang · Lieutenant of Mudeungsan',
      era: 'Joseon', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: 'Mudeungsan tiger hunter', trueJob: 'Chungyongjang righteous army leader of Honam',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: 'Lieutenant of Seokjeo Village', desc: 'Righteous army recruit cost -40% · recruits +50%, mountain combat +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: 'A young man of monstrous strength who catches mountain tigers bare-handed lives on the Gwangju hunting grounds.',
      rumor: 'On Gwangju\'s Mudeungsan there\'s a tiger hunter who swings a hundred-geun iron mace like a walking stick. The Japanese tremble at his name alone.',
      quote: 'Even if the court doubts me, when the people call I simply run! Righteous armies of Honam, follow me!',
      cutsceneLine: 'With a roar echoing through the valleys of Mudeungsan, the winged righteous army leader descends.',
      bio: 'Legendary righteous army leader from Gwangju\'s Mudeungsan. His uncanny martial arts chilled the Japanese, but he died in prison at twenty-nine, falsely implicated in Yi Mong-hak\'s revolt.',
      chron: [[1567, 'Born in Gwangju'], [1593, 'Raises a righteous army; granted the title Chungyongjang by Seonjo'], [1596, 'Imprisoned on false charges and dies in prison']]
    },
    {
      id: 'imkyeongeop', n: 'Im Gyeong-eop', realName: 'Im Gyeong-eop', hj: '林慶業', title: 'Lord Chungmin · Tiger of Baengmasanseong',
      era: 'Joseon', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: 'Im Gyeong-eop',
      cities: ['uiju', 'ganggye'], disguiseJob: 'Uiju magistrate · northwestern guard captain', trueJob: 'Defender of Baengmasanseong',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: 'Iron Wall of Baengmasanseong', desc: 'Siege defense +45%, combat power vs Qing and Jurchen +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: 'A stalwart general keeps watch to the north from the Uiju yamen and the walls.',
      rumor: 'They say even a hundred thousand Qing troops dared not attack and turned back before General Im of Uiju\'s Baengmasanseong.',
      quote: 'As long as I breathe, not a single enemy soldier shall pass this gate!',
      cutsceneLine: 'In the knife-edged wind of the Amnok, the guardian of Baengmasanseong, whom even the Qing army avoided, stands tall.',
      bio: 'Famed general who held Uiju\'s Baengmasanseong so firmly during the Qing invasion that the Qing army had to go around. He never bowed even before Hong Taiji, but after returning home he died in prison through Kim Ja-jeom\'s slander.',
      chron: [[1594, 'Born in Chungju'], [1633, 'Builds Baengmasanseong at Uiju'], [1636, 'Holds Baengmasanseong during the Qing invasion'], [1646, 'Dies in prison through slander']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: 'Taejo Yi Seong-gye', realName: 'Yi Seong-gye', hj: '太祖', title: 'Divine Archer, Founder of Joseon',
      era: 'Joseon', reign: '1392~1398', roleType: 'drifter_king', kingName: 'Taejo',
      cities: ['hamheung', 'jeonju'], disguiseJob: 'Hamheung master archer hunter', trueJob: 'Taejo, 1st King of Joseon',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: 'Never-Missing Divine Archer', desc: 'Archer and cavalry combat +30%, victory bonus vs Wa raiders and Jurchen' },
      synergy: ['taejong'], unlockFr: 30,
      hint: 'A white-haired master archer who pierces pinecones at a hundred paces lives on the Hamheung hunting grounds.',
      rumor: 'An old general has appeared in Hamheung who can cut a raider captain\'s helmet strap with a single arrow.',
      quote: 'If the heart wavers when drawing the bow, the nation wavers too. Will you open a new age?',
      cutsceneLine: 'The divine archer of Hwangsan, the founding monarch who opened Joseon, draws his bowstring.',
      bio: '1st king who defeated the Red Turbans, Wa raiders and Jurchen in late Goryeo and founded Joseon after the retreat from Wihwado.',
      chron: [[1380, 'Great victory at Hwangsan'], [1388, 'Retreat from Wihwado'], [1392, 'Founds Joseon']]
    },
    {
      id: 'jeongjong', n: 'Jeongjong', realName: 'Yi Bang-gwa', hj: '定宗', title: 'Bold King of Gyeokgu',
      era: 'Joseon', reign: '1398~1400', roleType: 'drifter_king', kingName: 'Jeongjong',
      cities: ['gaeseong'], disguiseJob: 'Gaeseong gyeokgu instructor', trueJob: 'Jeongjong, 2nd King of Joseon',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'Flexible Mediation', desc: 'Prevents retainer loyalty loss, cavalry training speed +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: 'A hearty warrior who enjoys playing gyeokgu on horseback stays in a Gaeseong courtyard.',
      rumor: 'There\'s a hearty nobleman in Gaeseong who plays gyeokgu like a demon and makes everyone laugh.',
      quote: 'Blinded by power, one loses even brothers. Stepping back, the whole world is at ease.',
      cutsceneLine: 'Avoiding the storm of blood, the 2nd king who chose the peace of Gaeseong laughs heartily.',
      bio: 'A fierce general who distinguished himself against Wa raiders, he handed the throne to his brother Taejong after the Princes\' Strife and lived out his days as the 2nd king.',
      chron: [[1398, 'Enthroned as 2nd king of Joseon'], [1399, 'Moves the capital back to Gaegyeong'], [1400, 'Abdicates to Taejong']]
    },
    {
      id: 'taejong', n: 'Taejong Yi Bang-won', realName: 'Yi Bang-won', hj: '太宗', title: 'Iron-Blooded King',
      era: 'Joseon', reign: '1400~1418', roleType: 'drifter_king', kingName: 'Taejong',
      cities: ['hanyang', 'gaeseong'], disguiseJob: 'Iron-blooded swordsman · schemer behind the scenes', trueJob: 'Taejong, 3rd King of Joseon',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: 'Iron-Blooded Royal Authority', desc: 'Suppressing rebels and powerful clans +40%, tax collection efficiency +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: 'A schemer with a chilling gaze drinks at a tavern near Seonjukgyo in Gaeseong or in Hanyang.',
      rumor: 'At a Gaeseong tavern, a man reciting "What does it matter this way or that" froze three corrupt officials with a single word.',
      quote: 'I will bear all the infamy and blood. You need only open an age of peace!',
      cutsceneLine: 'Yi Bang-won, the iron-blooded king who alone bore the weight of a blood-stained crown, opens his eyes.',
      bio: '3rd king who, through two Princes\' Strifes, abolished private armies, set up direct rule of the Six Ministries and the hopae system, establishing the framework of 500 years of Joseon rule.',
      chron: [[1400, 'Enthroned as 3rd king of Joseon'], [1401, 'Installs the Sinmungo petition drum'], [1413, 'Implements the hopae ID tag system'], [1418, 'Abdicates to Sejong']]
    },
    {
      id: 'sejong', n: 'Sejong the Great', realName: 'Yi Do', hj: '世宗大王', title: 'Sage King of the East',
      era: 'Joseon', reign: '1418~1450', roleType: 'drifter_king', kingName: 'Sejong',
      cities: ['hanyang'], disguiseJob: 'Great Confucian scholar in seclusion at the Hall of Worthies', trueJob: 'Sejong, 4th King of Joseon',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: 'Hall of Worthies and Hunminjeongeum', desc: 'Research speed in all fields +40%, city education and public sentiment rise monthly' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: 'A gentle great scholar researches new letters and astronomical instruments at Hanyang\'s academy and workshops.',
      rumor: 'They say an amazing scholar at the Hanyang academy debates science all night as an equal even with an artisan of slave birth.',
      quote: 'It doesn\'t matter where your knowledge came from. If it can save starving, illiterate people, let us work together.',
      cutsceneLine: 'Beneath the never-dimming lamps of the Hall of Worthies, the sage king who opened the light of twenty-eight letters smiles.',
      bio: '4th king who led Joseon\'s greatest golden age with the creation of Hunminjeongeum, scientific innovations like the rain gauge and water clock, and the Four Counties and Six Garrisons. Weak in arms but peerless in intellect, charm, crafting and commerce.',
      chron: [[1418, 'Enthroned as 4th king'], [1434, 'Completes the Jagyeongnu water clock and Gabinja type'], [1443, 'Creates Hunminjeongeum'], [1446, 'Promulgates Hunminjeongeum']]
    },
    {
      id: 'munjong', n: 'Munjong', realName: 'Yi Hyang', hj: '文宗', title: 'Designer of the Hwacha',
      era: 'Joseon', reign: '1450~1452', roleType: 'drifter_king', kingName: 'Munjong',
      cities: ['hanyang'], disguiseJob: 'Hanyang hwacha design artisan', trueJob: 'Munjong, 5th King of Joseon',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: 'Munjong\'s Hwacha', desc: 'Workshop crafting efficiency +35%, cannon and hwacha power +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: 'A delicate artisan coughs as he draws hwacha plans in a Hanyang workshop.',
      rumor: 'At a Hanyang workshop there\'s a sickly scholar designing a cart that fires a hundred arrows at once.',
      quote: 'As long as my body allows, I will design a shield to protect the people and my son.',
      cutsceneLine: 'Over a finely drawn hwacha plan shines the intellect of the 5th king, brief but brilliant.',
      bio: 'Eldest son of Sejong, a genius monarch who led the development of the rain gauge and Munjong\'s hwacha and compiled the Dongguk Byeonggam, but died young from frail health.',
      chron: [[1442, 'Leads the invention of the rain gauge as crown prince'], [1450, 'Enthroned as 5th king'], [1451, 'Builds the hwacha and completes the History of Goryeo']]
    },
    {
      id: 'danjong', n: 'Danjong', realName: 'Yi Hong-wi', hj: '端宗', title: 'Ill-Fated Boy King',
      era: 'Joseon', reign: '1452~1455', roleType: 'prince', kingName: 'Danjong',
      cities: ['wonju'], disguiseJob: 'Young scholar of Cheongnyeongpo', trueJob: 'Danjong, 6th King of Joseon',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: 'Pure Soul of Cheongnyeongpo', desc: 'Public sentiment recovery +50%, retainer loyalty +3 monthly, prevents rebellion' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: 'On moonlit nights a boy scholar plays the flute and recites cuckoo poems on the riverbank at Wonju.',
      rumor: 'On the Wonju riverside a young lord of about seventeen recites mournful poems, and everyone who hears weeps.',
      quote: 'This time I will be no one\'s puppet, and will live proudly beside the people.',
      cutsceneLine: 'From the moonlit mist of Cheongnyeongpo, the clear-eyed boy king walks out.',
      bio: '6th king, enthroned at twelve, who lost the throne to his uncle Sejo in the Gyeyu Coup and was given poison at seventeen in Yeongwol.',
      chron: [[1452, 'Enthroned at 12 as 6th king'], [1453, 'Gyeyu Coup'], [1455, 'Steps down as retired king'], [1457, 'Executed by poison at Cheongnyeongpo, Yeongwol']]
    },
    {
      id: 'sejo', n: 'Sejo', realName: 'Yi Yu', hj: '世祖', title: 'Grand Prince Suyang · Iron-Fisted King',
      era: 'Joseon', reign: '1455~1468', roleType: 'drifter_king', kingName: 'Sejo',
      cities: ['chungju', 'hanyang'], disguiseJob: 'Warrior on a temple pilgrimage', trueJob: 'Sejo, 7th King of Joseon',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: 'Jikjeon Law and Direct Rule', desc: 'Military training and conscription speed +25%, stronger central rule' },
      synergy: ['danjong'], unlockFr: 30,
      hint: 'An imposing warrior travels between Chungju\'s mountain temples and taverns, organizing military texts.',
      rumor: 'A man covered in scars stays at a Chungju mountain temple, yet he gives off the air of one who could command dozens of generals.',
      quote: 'Do I have the face of a king? ...No, for now I will simply build law and military discipline with you.',
      cutsceneLine: 'Grand Prince Suyang, who stood upon the storm of blood of Gyeyu, appears bearing heavy repentance and ambition.',
      bio: '7th king who took the throne through the Gyeyu Coup and built strong royal power by restoring direct rule of the Six Ministries, enacting the Jikjeon Law and beginning the Gyeongguk Daejeon.',
      chron: [[1453, 'Gyeyu Coup'], [1455, 'Enthroned as 7th king'], [1460, 'Begins compiling the Gyeongguk Daejeon'], [1467, 'Suppresses Yi Si-ae\'s revolt']]
    },
    {
      id: 'yejong', n: 'Yejong', realName: 'Yi Hwang', hj: '睿宗', title: 'Young King of Fourteen Months',
      era: 'Joseon', reign: '1468~1469', roleType: 'drifter_king', kingName: 'Yejong',
      cities: ['hanyang'], disguiseJob: 'Hanyang law code proofreader', trueJob: 'Yejong, 8th King of Joseon',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: 'Law Code Reform', desc: 'City security and order upkeep -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: 'A young scholar proofreads the articles of the Gyeongguk Daejeon all night at a Hanyang academy.',
      rumor: 'At the Hanyang academy there\'s a young official who agonizes all night over General Nam I\'s case while revising the law code.',
      quote: 'I will right the stains of my short reign and let no loyal subject be wronged.',
      cutsceneLine: 'Turning the last page of the Gyeongguk Daejeon, the young 8th king steels his resolve.',
      bio: '8th king who died at twenty after only fourteen months on the throne, with the Gyeongguk Daejeon nearly complete.',
      chron: [[1468, 'Enthroned as 8th king'], [1469, 'Dies just before the Gyeongguk Daejeon is completed']]
    },
    {
      id: 'seongjong', n: 'Seongjong', realName: 'Yi Hyeol', hj: '成宗', title: 'Completer of the Gyeongguk Daejeon',
      era: 'Joseon', reign: '1469~1494', roleType: 'drifter_king', kingName: 'Seongjong',
      cities: ['hanyang'], disguiseJob: 'Great scholar of the Hongmungwan', trueJob: 'Seongjong, 9th King of Joseon',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: 'Promulgation of the Gyeongguk Daejeon', desc: 'Domestic development efficiency in all cities +25%, education rises' },
      synergy: [], unlockFr: 25,
      hint: 'A neat scholar discusses law codes and printing at the academy and yamen in Hanyang.',
      rumor: 'A young great scholar versed in law and learning has appeared near the Hongmungwan in Hanyang.',
      quote: 'Only when the law stands upright and scholars speak truth does a nation last a hundred years.',
      cutsceneLine: 'Holding the Gyeongguk Daejeon, the backbone of Joseon\'s rule, the wise king of consolidation steps forward.',
      bio: '9th king who finally promulgated the Gyeongguk Daejeon and completed Joseon\'s institutions and culture by founding the Hongmungwan and employing the Sarim.',
      chron: [[1469, 'Enthroned as 9th king'], [1485, 'Final promulgation of the Gyeongguk Daejeon']]
    },
    {
      id: 'yeonsan', n: 'Yeonsangun', realName: 'Yi Yung', hj: '燕山君', title: 'Mad Bohemian',
      era: 'Joseon', reign: '1494~1506', roleType: 'drifter_king', kingName: 'Yeonsangun',
      cities: ['ganghwa'], disguiseJob: 'Mad bohemian of Ganghwa Island', trueJob: 'Yeonsangun, 10th King of Joseon',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: 'Forbidden Revelry', desc: 'Theater and culture income +40%, underworld intimidation bonus' },
      synergy: [], unlockFr: 30,
      hint: 'A man tilts a red wine cup and recites passionate poems at a Ganghwa Island tavern.',
      rumor: 'At a Ganghwa tavern there\'s a young lord who writes astonishing poetry but flips the table when his mood sours.',
      quote: 'I turned the whole world into my enemy trying to avenge my mother\'s tears of blood... Will you not abandon me?',
      cutsceneLine: 'Amid scattering red petals and mad verses, the tragic tyrant reveals himself.',
      bio: '10th king, deposed in the Jungjong Restoration after the Muo and Gapja purges and his tyranny. Gifted in art and poetry, he ran amok from deep wounds.',
      chron: [[1494, 'Enthroned as 10th king'], [1498, 'Muo Literati Purge'], [1504, 'Gapja Literati Purge'], [1506, 'Deposed in the Jungjong Restoration']]
    },
    {
      id: 'jungjong', n: 'Jungjong', realName: 'Yi Yeok', hj: '中宗', title: 'Anguished Reformer King',
      era: 'Joseon', reign: '1506~1544', roleType: 'drifter_king', kingName: 'Jungjong',
      cities: ['hanyang'], disguiseJob: 'Moderate Hanyang official', trueJob: 'Jungjong, 11th King of Joseon',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: 'Hyeollyanggwa Recommendation', desc: 'Outstanding talent appearance and recruit success at taverns and towns +20%' },
      synergy: [], unlockFr: 25,
      hint: 'A middle-aged scholar agonizing between reform and stability stands before the Hanyang yamen.',
      rumor: 'In Hanyang there\'s a cautious nobleman who regrets Jo Gwang-jo\'s reforms and seeks out talent.',
      quote: 'Radical reform invites blood; complacency invites corruption. Can you strike the balance?',
      cutsceneLine: 'Through the turbulence of the Hungu and Sarim, the 11th king who sought the middle way approaches.',
      bio: '11th king, enthroned by the Jungjong Restoration, who attempted reforms with Jo Gwang-jo such as the Hyeollyanggwa and abolishing the Sogyeokseo.',
      chron: [[1506, 'Enthroned by the Jungjong Restoration'], [1519, 'Gimyo Literati Purge']]
    },
    {
      id: 'injong', n: 'Injong', realName: 'Yi Ho', hj: '仁宗', title: 'Eight Months of Spring',
      era: 'Joseon', reign: '1544~1545', roleType: 'drifter_king', kingName: 'Injong',
      cities: ['hanyang'], disguiseJob: 'Filial scholar of a Hanyang pharmacy', trueJob: 'Injong, 12th King of Joseon',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: 'Benevolent Spring Breeze', desc: 'Clinic and pharmacy sanitation effect +40%, more natural public sentiment recovery' },
      synergy: [], unlockFr: 25,
      hint: 'A kind scholar pays for the medicine of poor patients at a Hanyang pharmacy.',
      rumor: 'At a Hanyang pharmacy there\'s an angelic scholar who, though frail himself, pays all the poor people\'s medicine bills.',
      quote: 'The spring that lasted only eight months — now I wish to stretch it out long, together with you.',
      cutsceneLine: 'With a warm spring breeze, the benevolent 12th king who cherished the people smiles.',
      bio: '12th king, kind and deeply filial, who raised great hopes among the Sarim but died after only eight months on the throne.',
      chron: [[1544, 'Enthroned as 12th king'], [1545, 'Dies after eight months on the throne']]
    },
    {
      id: 'myeongjong', n: 'Myeongjong', realName: 'Yi Hwan', hj: '明宗', title: 'King in the Storm',
      era: 'Joseon', reign: '1545~1567', roleType: 'drifter_king', kingName: 'Myeongjong',
      cities: ['haeju'], disguiseJob: 'Secret inspector of Hwanghae Province', trueJob: 'Myeongjong, 13th King of Joseon',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: 'Hwanghae Security Purge', desc: 'Fewer thieves and bandits, security investment effect +30%' },
      synergy: [], unlockFr: 25,
      hint: 'A young scholar secretly notes down the people\'s grievances at the Haeju market.',
      rumor: 'A meticulous scholar has appeared in Haeju, digging into rumors of Im Kkeok-jeong and searching corrupt officials\' ledgers.',
      quote: 'Free at last from the shadow of my mother\'s kin, I finally see the people\'s tears with my own eyes.',
      cutsceneLine: 'Casting off the shadow of the regency, the 13th king who stood on his own steps forward.',
      bio: '13th king who sought personal rule through turbulent times: Queen Munjeong\'s regency, the Eulsa Purge and Im Kkeok-jeong\'s revolt.',
      chron: [[1545, 'Enthroned as 13th king; Eulsa Literati Purge'], [1555, 'Eulmyo Japanese raid; Border Defense Council made permanent'], [1559, 'Im Kkeok-jeong\'s revolt']]
    },
    {
      id: 'seonjo', n: 'Seonjo', realName: 'Yi Yeon', hj: '宣祖', title: 'Talent Spotter of a Turbulent Age',
      era: 'Joseon', reign: '1567~1608', roleType: 'drifter_king', kingName: 'Seonjo',
      cities: ['uiju', 'hanyang'], disguiseJob: 'Uiju refugee scholar', trueJob: 'Seonjo, 14th King of Joseon',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: 'Eye for Talent', desc: 'Talent recruitment cost and difficulty -25%, diplomatic envoy efficiency +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: 'A sensitive scholar gazes anxiously south from the Uiju ferry.',
      rumor: 'At an Uiju tavern there\'s a nobleman who can spot a person\'s talent like a ghost, yet is full of suspicion.',
      quote: 'This time I won\'t flee to Uiju. If you lead the way, I will gather the talents of the realm for you.',
      cutsceneLine: 'From the Amnok mist, the 14th king who gathered the talents of a turbulent age raises his head.',
      bio: 'First king from a collateral line, he chose the finest talents of the age such as Yi Sun-sin, Ryu Seong-ryong and Heo Jun, yet endured the Imjin War and factional strife.',
      chron: [[1567, 'Enthroned as 14th king'], [1592, 'Imjin War breaks out; flight to Uiju'], [1598, 'End of the Japanese invasions']]
    },
    {
      id: 'gwanghae', n: 'Gwanghaegun', realName: 'Yi Hon', hj: '光海君', title: 'Pragmatic Neutral Diplomat',
      era: 'Joseon', reign: '1608~1623', roleType: 'drifter_king', kingName: 'Gwanghaegun',
      cities: ['jeju', 'ganghwa'], disguiseJob: 'Exiled diplomat on Jeju', trueJob: 'Gwanghaegun, 15th King of Joseon',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: 'Pragmatic Neutral Diplomacy', desc: 'Diplomacy cost -30%, Daedong Law trade income +25%, postwar recovery speed x2' },
      synergy: [], unlockFr: 30,
      hint: 'A sharp exile at a Jeju harbor discusses the state of Ming, Later Jin and Japan across the sea.',
      rumor: 'An eccentric exiled on Jeju sees right through the plan to save the nation between Ming and Later Jin.',
      quote: 'Does principle fill the people\'s bellies? Survival itself is the greatest cause!',
      cutsceneLine: 'Facing the rough Jeju sea wind, the pragmatic king who was ahead of his time flashes his eyes.',
      bio: '15th king who rebuilt postwar Joseon with the Daedong Law, the Dongui Bogam and neutral diplomacy between Ming and Later Jin, but was deposed in the Injo Restoration.',
      chron: [[1608, 'Enthroned as 15th king; Daedong Law enacted in Gyeonggi'], [1613, 'Publishes the Dongui Bogam'], [1619, 'Sends Gang Hong-rip\'s troops; neutral diplomacy'], [1623, 'Deposed in the Injo Restoration']]
    },
    {
      id: 'injo', n: 'Injo', realName: 'Yi Jong', hj: '仁祖', title: 'Anguish of Namhansanseong',
      era: 'Joseon', reign: '1623~1649', roleType: 'drifter_king', kingName: 'Injo',
      cities: ['ganghwa', 'hanyang'], disguiseJob: 'Scholar patrolling Namhansanseong', trueJob: 'Injo, 16th King of Joseon',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: 'Wall Repair Edict', desc: 'Wall construction and repair cost -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: 'A deeply troubled nobleman paces the walls of Ganghwa Island, watching the north.',
      rumor: 'On Ganghwa there\'s a nobleman inspecting the walls, saying he\'ll never again suffer the shame of Samjeondo.',
      quote: 'Perhaps Sohyeon was right... This time, please help build the strength to protect the nation.',
      cutsceneLine: 'Piercing the cold of snow-covered Namhansanseong, the 16th king steels his resolve once more.',
      bio: '16th king, enthroned by the Injo Restoration, who endured Yi Gwal\'s revolt and the Jeongmyo and Byeongja invasions.',
      chron: [[1623, 'Enthroned by the Injo Restoration'], [1627, 'Jeongmyo Manchu invasion'], [1636, 'Byeongja Qing invasion']]
    },
    {
      id: 'hyojong', n: 'Hyojong', realName: 'Yi Ho', hj: '孝宗', title: 'Musket King of the Northern Expedition',
      era: 'Joseon', reign: '1649~1659', roleType: 'drifter_king', kingName: 'Hyojong',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Eoyeongcheong musket instructor', trueJob: 'Hyojong, 17th King of Joseon',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: 'Eoyeongcheong Northern Army', desc: 'Matchlock and rifle unit firepower +25%, northern expedition morale up' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: 'A sturdy instructor trains elite musketeers at the Pyongyang barracks and taverns.',
      rumor: 'In Pyongyang there\'s a sturdy officer who teaches musketry like a ghost. They say he\'s itching to strike the north.',
      quote: 'I have not forgotten the sorrow of Shenyang! Let us reclaim the northern spirit with elite musketeers!',
      cutsceneLine: 'Beyond the drill ground thick with gunsmoke, the 17th king who dreams of the northern expedition gives orders.',
      bio: '17th king who overcame the sorrow of his hostage years in Shenyang, built up the Eoyeongcheong to prepare a northern expedition, and won the Russian expeditions.',
      chron: [[1649, 'Enthroned as 17th king'], [1654, 'Victory in the 1st expedition against the Russians'], [1658, 'Victory in the 2nd expedition against the Russians']]
    },
    {
      id: 'hyeonjong', n: 'Hyeonjong', realName: 'Yi Yeon', hj: '顯宗', title: 'Famine Relief King',
      era: 'Joseon', reign: '1659~1674', roleType: 'drifter_king', kingName: 'Hyeonjong',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Gyeongsin Famine relief officer', trueJob: 'Hyeonjong, 18th King of Joseon',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: 'Jinhyulcheong Relief', desc: 'Drought and famine damage -50%, agriculture and population recovery speed x2' },
      synergy: [], unlockFr: 25,
      hint: 'An official hands out grain to starving people at the markets of Hanyang or Cheongju.',
      rumor: 'At the Cheongju market there\'s a kind relief officer who opened the granaries to feed the starving.',
      quote: 'If the people starve to death, what use is the mourning-rites debate! Let\'s plant famine crops first.',
      cutsceneLine: 'The 18th king who shared grain like sweet rain over drought-stricken fields approaches.',
      bio: '18th king who worked to relieve the people and expand the Daedong Law amid the Yesong debates and Joseon\'s worst disaster, the Gyeongsin Famine.',
      chron: [[1659, 'Enthroned as 18th king'], [1670, 'Directs relief in the Gyeongsin Famine']]
    },
    {
      id: 'sukjong', n: 'Sukjong', realName: 'Yi Sun', hj: '肅宗', title: 'Gambler of the Sangpyeong Tongbo',
      era: 'Joseon', reign: '1674~1720', roleType: 'drifter_king', kingName: 'Sukjong',
      cities: ['dongnae', 'hanyang'], disguiseJob: 'Sangpyeong Tongbo money dealer', trueJob: 'Sukjong, 19th King of Joseon',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: 'Sangpyeong Tongbo Circulation', desc: 'All shop and market income +30%, trade margin +20%' },
      synergy: [], unlockFr: 30,
      hint: 'A great merchant discusses coin circulation and the defense of Ulleungdo at the markets of Dongnae and Hanyang.',
      rumor: 'A great merchant has appeared at the Dongnae market who moves prices across the eight provinces with a single string of Sangpyeong Tongbo.',
      quote: 'Money must flow for the nation to live, and boundary stones must stand for territory to be kept!',
      cutsceneLine: 'With the clear ring of Sangpyeong Tongbo coins, the 19th king of strong royal power steps forward.',
      bio: '19th king who wielded strong royal power through changes of faction, circulated the Sangpyeong Tongbo nationwide, erected the Baekdusan boundary stele and backed An Yong-bok\'s defense of Ulleungdo.',
      chron: [[1674, 'Enthroned as 19th king'], [1678, 'Nationwide circulation of the Sangpyeong Tongbo'], [1712, 'Erects the Baekdusan boundary stele']]
    },
    {
      id: 'gyeongjong', n: 'Gyeongjong', realName: 'Yi Yun', hj: '景宗', title: 'Gentle Calligrapher King',
      era: 'Joseon', reign: '1720~1724', roleType: 'drifter_king', kingName: 'Gyeongjong',
      cities: ['hanyang'], disguiseJob: 'Hanyang pharmacy calligrapher', trueJob: 'Gyeongjong, 20th King of Joseon',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: 'Gentle Rule of Virtue', desc: 'Eases conflict between retainers, culture and calligraphy workshop income +25%' },
      synergy: [], unlockFr: 25,
      hint: 'A gentle scholar quietly writes calligraphy beside a Hanyang pharmacy.',
      rumor: 'A scholar stays at the Hanyang pharmacy; frail in body, but his writing and character are clear as jade.',
      quote: 'Instead of the blade of factional strife, I\'d like to soothe hearts with a warm dose of medicine and calligraphy.',
      cutsceneLine: 'With the quiet scent of ink, the 20th king who kept his gentleness amid the turbulence greets you.',
      bio: '20th king, son of Jang Hui-bin, who kept a gentle nature despite frail health and the whirlwind of the Sinim Purge.',
      chron: [[1720, 'Enthroned as 20th king'], [1724, 'Dies']]
    },
    {
      id: 'yeongjo', n: 'Yeongjo', realName: 'Yi Geum', hj: '英祖', title: 'Old King of Tangpyeong and Gyunyeok',
      era: 'Joseon', reign: '1724~1776', roleType: 'drifter_king', kingName: 'Yeongjo',
      cities: ['hanyang'], disguiseJob: 'Cheonggyecheon dredging supervisor', trueJob: 'Yeongjo, 21st King of Joseon',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: 'Tangpyeong Policy · Gyunyeok Law', desc: 'Civil engineering, road and sewer construction cost -35%, stable tax revenue and higher public sentiment' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: 'A meticulous old man personally surveys the Cheonggyecheon waterway in Hanyang and urges the laborers on.',
      rumor: 'By the Hanyang stream there\'s an old supervisor who thunders that the military cloth tax must be halved and the waterways cleared.',
      quote: 'I ruled for 52 years and fed the people... yet to my own son Seon alone I could not be a father.',
      cutsceneLine: 'Over the new channel of the Cheonggyecheon, Yeongjo, Joseon\'s longest-reigning restorer king, stands leaning on his staff.',
      bio: '21st king who reigned 52 years and led Joseon\'s revival with the Tangpyeong policy, the Gyunyeok Law and the Cheonggyecheon dredging, yet left the tragedy of Crown Prince Sado.',
      chron: [[1724, 'Enthroned as 21st king'], [1750, 'Enacts the Gyunyeok Law'], [1760, 'Completes the Cheonggyecheon dredging']]
    },
    {
      id: 'jeongjo', n: 'Jeongjo', realName: 'Yi San', hj: '正祖', title: 'Reformer King · Architect of Hwaseong',
      era: 'Joseon', reign: '1776~1800', roleType: 'drifter_king', kingName: 'Jeongjo',
      cities: ['suwon', 'hanyang'], disguiseJob: 'Suwon Hwaseong master builder · Gyujanggak scholar', trueJob: 'Jeongjo, 22nd King of Joseon',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: 'Sinhae Tonggong · Building Hwaseong', desc: 'Construction cost -25%, commerce income +25%, archer accuracy and power +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: 'A dignified master builder spreads crane plans and checks bowstrings at the Suwon fortress site.',
      rumor: 'A strange master builder has appeared in Suwon who wants to build the fortress with a crane and open free trade to the merchants.',
      quote: 'I am the son of Crown Prince Sado! I will open Joseon\'s new dawn by ability, not birth!',
      cutsceneLine: 'Over the grand walls of Suwon Hwaseong rings the resolute voice of the reformer king Jeongjo.',
      bio: '22nd king who led the late Joseon renaissance by founding the Gyujanggak, enacting the Sinhae Tonggong, building Suwon Hwaseong and creating the Jangyongyeong. Versed in commerce, crafting and learning alike.',
      chron: [[1776, 'Enthroned as 22nd king; founds the Gyujanggak'], [1791, 'Enacts the Sinhae Tonggong'], [1796, 'Completes Suwon Hwaseong']]
    },
    {
      id: 'sunjo', n: 'Sunjo', realName: 'Yi Gong', hj: '純祖', title: 'King Who Freed the Public Slaves',
      era: 'Joseon', reign: '1800~1834', roleType: 'drifter_king', kingName: 'Sunjo',
      cities: ['jeongju', 'hanyang'], disguiseJob: 'Scholar chronicler of reform', trueJob: 'Sunjo, 23rd King of Joseon',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: 'Emancipation of Public Slaves', desc: 'Natural city population growth +30%, higher labor income' },
      synergy: [], unlockFr: 25,
      hint: 'A young scholar in Jeongju and Hanyang laments the discrimination against the northwest and the rule of in-law clans.',
      rumor: 'At the Jeongju market there\'s a young scholar burning public slave registers and crying out for equality of all people.',
      quote: 'The grief of failing to break the wall of the in-law clans — this time I wish to resolve it with your strength.',
      cutsceneLine: 'Beyond the ashes of burning slave registers, the 23rd king gazes at a new age.',
      bio: '23rd king who freed 66,000 public slaves but suffered under the Andong Kim clan\'s in-law rule and Hong Gyeong-rae\'s revolt.',
      chron: [[1800, 'Enthroned as 23rd king'], [1801, 'Emancipation of Public Slaves'], [1811, 'Hong Gyeong-rae\'s revolt']]
    },
    {
      id: 'heonjong', n: 'Heonjong', realName: 'Yi Hwan', hj: '憲宗', title: 'Art-Loving King of Nakseonjae',
      era: 'Joseon', reign: '1834~1849', roleType: 'drifter_king', kingName: 'Heonjong',
      cities: ['hanyang'], disguiseJob: 'Nakseonjae book collector', trueJob: 'Heonjong, 24th King of Joseon',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: 'Nakseonjae Library', desc: 'Book, printing and culture research cost -30%' },
      synergy: [], unlockFr: 25,
      hint: 'A neat young scholar collects rare books and paintings at a Hanyang bookshop.',
      rumor: 'A young lord with a keen eye who appraises rare old books at a glance often drops by a Hanyang bookshop.',
      quote: 'Even in the shadow of in-law rule, I never let the spark of books and art die out.',
      cutsceneLine: 'Amid the scent of old books at Nakseonjae, the young art-loving 24th king smiles.',
      bio: '24th king, enthroned at eight, who showed deep mastery of calligraphy, painting and learning despite in-law rule.',
      chron: [[1834, 'Enthroned at 8 as 24th king'], [1847, 'Builds Nakseonjae at Changdeokgung']]
    },
    {
      id: 'cheoljong', n: 'Cheoljong', realName: 'Yi Byeon', hj: '哲宗', title: 'Ganghwa Bachelor',
      era: 'Joseon', reign: '1849~1863', roleType: 'drifter_king', kingName: 'Cheoljong',
      cities: ['ganghwa'], disguiseJob: 'Ganghwa woodcutter · farmer', trueJob: 'Cheoljong, 25th King of Joseon',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: 'Plow of the Ganghwa Bachelor', desc: 'Agricultural output +30%, bonus for peacefully resolving peasant uprisings' },
      synergy: [], unlockFr: 25,
      hint: 'A young farmer plows and chops wood unpretentiously in the fields of Ganghwa Island.',
      rumor: 'On Ganghwa there\'s a young man excellent at farming and carpentry, rumored to have royal blood.',
      quote: 'Even as king, the smell of soil and the people\'s sweat is what\'s most comfortable for me. Let\'s revive farming first!',
      cutsceneLine: 'With the earthy smell of Ganghwa\'s fields, the people\'s friend, the Ganghwa Bachelor, shoulders his plow.',
      bio: '25th king who farmed on Ganghwa until he became king at nineteen, and understood the people\'s hardships more deeply than anyone.',
      chron: [[1849, 'Enthroned as 25th king'], [1862, 'Imsul Peasant Uprising; Office for Rectifying the Three Administrations set up']]
    },
    {
      id: 'gojong', n: 'Gojong', realName: 'Yi Myeong-bok', hj: '高宗', title: 'Gwangmu Emperor of the Korean Empire',
      era: 'Joseon', reign: '1863~1907', roleType: 'drifter_king', kingName: 'Gojong',
      cities: ['hanyang'], disguiseJob: 'Modernizing diplomat · Gwangmu reformer', trueJob: 'Gojong, First Emperor of the Korean Empire',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: 'Gwangmu Reform · Modernization', desc: 'Electricity, railway and modern facility build cost -30%, diplomatic negotiation +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: 'A middle-aged reformer in Hanyang reviews streetcars, electricity and modern diplomatic papers.',
      rumor: 'At the Hanyang market there\'s a minister arguing that we should bring in Western electric lights and railways and build an independent empire.',
      quote: 'This time I won\'t be pushed around by the great powers; with our own hands we\'ll build a proud modern empire!',
      cutsceneLine: 'With the hem of the golden dragon robe of the Korean Empire, the Gwangmu Emperor Gojong opens a new age.',
      bio: '26th king and first emperor, who proclaimed the Korean Empire amid foreign encroachment and struggled to keep independence through the Gwangmu Reform, modern facilities and the secret envoys to The Hague.',
      chron: [[1863, 'Enthroned as 26th king'], [1897, 'Proclaims the Korean Empire; Gwangmu Reform'], [1907, 'Sends secret envoys to The Hague; forced to abdicate']]
    },
    {
      id: 'sunjong', n: 'Sunjong', realName: 'Yi Cheok', hj: '純宗', title: 'Last Emperor of the Korean Empire',
      era: 'Joseon', reign: '1907~1910', roleType: 'drifter_king', kingName: 'Sunjong',
      cities: ['hanyang'], disguiseJob: 'Last chronicler of Changdeokgung', trueJob: 'Sunjong, 2nd Emperor of the Korean Empire',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: 'Seal That Turns Back History', desc: 'Public sentiment and will for independence +35% in national crises, education and culture bonus' },
      synergy: ['gojong'], unlockFr: 25,
      hint: 'A quiet figure near Changdeokgung in Hanyang keeps records to preserve Joseon\'s history.',
      rumor: 'At a Hanyang bookshop there\'s a noble guest whose eyes redden as he says he wants to see a new history in which the nation is not lost.',
      quote: 'In this place where I opened my eyes again... please, let this be a Joseon whose sovereignty is never taken.',
      cutsceneLine: 'The light of the last royal seal runs back through time, shining on a new Joseon that will not be taken.',
      bio: 'Last emperor of the Korean Empire, who suffered the pain of a lost nation, now revived at the crossroads of time to become witness to a new history.',
      chron: [[1907, 'Enthroned as 2nd emperor of the Korean Empire'], [1910, 'National Humiliation of 1910']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: 'Kim Man-deok', realName: 'Kim Man-deok', hj: '金萬德', title: 'Great Relief Merchant of Jeju',
      era: 'Joseon', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: 'Kim Man-deok',
      cities: ['jeju', 'hanyang'], disguiseJob: 'Jeju inn broker (woman merchant)', trueJob: 'Greatest merchant of Joseon',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: 'Jeju Relief Merchant', desc: 'Trade and shop income +40%, public sentiment surges during famine' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'A great woman merchant at a Jeju harbor opens her granaries to feed the people.',
      rumor: 'The fame of Kim Man-deok, the woman merchant of Jeju who spent her whole fortune to save the starving, has reached even Hanyang.',
      quote: 'Wealth is not for hoarding; it only shines when it saves the starving.',
      cutsceneLine: 'Beyond the Jeju sea wind, the great merchant who held the realm\'s trade and saved the people smiles.',
      bio: 'Woman merchant of Jeju who, during the great Jeju famine of 1795, spent her entire fortune buying mainland rice and saved countless people; summoned by Jeongjo, she toured Geumgangsan.',
      chron: [[1739, 'Born'], [1795, 'Famine relief on Jeju'], [1796, 'Audience with Jeongjo and tour of Geumgangsan'], [1812, 'Dies']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: 'Nongae', realName: 'Ju Non-gae', hj: '論介', title: 'Righteous Woman of Chokseongnu',
      era: 'Joseon', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: 'Nongae',
      cities: ['jinju'], disguiseJob: 'Jinju government gisaeng', trueJob: 'Nongae, Righteous Woman of Jinju',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: 'Resolve of the Rings', desc: 'Enemy commander morale -30% vs Japanese and invaders, ambush defense' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'A resolute woman wearing jade rings on all ten fingers stands by the Nam River at Jinju\'s Chokseongnu.',
      rumor: 'At Jinju\'s Chokseongnu there\'s a spirited woman who doesn\'t even blink before a Japanese general.',
      quote: 'I\'ve clenched the rings on both hands. I\'ll protect Jinju even if I must plunge into this river with the enemy.',
      cutsceneLine: 'As the Nam River mist and ten jade rings gleam, the righteous woman of Jinju makes her resolve.',
      bio: 'Righteous woman of Jinju who, after Jinju Fortress fell in the second battle of the Imjin War, embraced an enemy general at Chokseongnu and leapt into the Nam River.',
      chron: [[1574, 'Born in Jangsu'], [1593, 'Dies for the cause at Chokseongnu, Jinju Fortress']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: 'Nam Ja-hyeon', realName: 'Nam Ja-hyeon', hj: '南慈賢', title: 'Mother of the Independence Army · Blood-Letter General',
      era: 'Modern', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: 'Nam Ja-hyeon',
      cities: ['shenyang', 'andong'], disguiseJob: 'Manchurian independence army messenger', trueJob: 'Woman general of the Western Military Administration',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: 'Blood-Letter General', desc: 'Northern and independence army combat +30%, espionage and infiltration +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: 'A tough heroine in a black overcoat rallies the independence army in Andong and Shenyang.',
      rumor: 'They say a woman general travels between Manchuria and Andong, cutting her finger to write letters in blood and charging into enemy lines.',
      quote: 'Independence is written in blood! I\'ll cut off my finger and cry it to the world in a blood letter if I must!',
      cutsceneLine: 'Through Manchuria\'s fierce blizzard, Nam Ja-hyeon, mother of the independence army, raises her rifle.',
      bio: 'Woman independence activist who, after losing her husband in the Eulmi righteous army, went into exile in Manchuria, fought with the Western Military Administration and sent a blood letter to the League of Nations commission.',
      chron: [[1872, 'Born in Andong'], [1919, 'Exile to Manchuria; joins the Western Military Administration'], [1932, 'Delivers a blood letter to the League of Nations commission'], [1933, 'Dies for the cause in Harbin']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: 'Yu Gwan-sun', realName: 'Yu Gwan-sun', hj: '柳寬順', title: 'Flame of Aunae',
      era: 'Modern', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: 'Yu Gwan-sun',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Ewha Haktang student', trueJob: 'Yu Gwan-sun, Flame of the March 1st Movement',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: 'Long Live Korean Independence', desc: 'Public sentiment and morale recovery +50%, righteous army and militia recruitment x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: 'A spirited girl carrying the Taegukgi spreads the will for independence at the markets of Hanyang and Cheongju.',
      rumor: 'At the markets of Cheongju and Aunae a young girl has appeared who moves the hearts of thousands.',
      quote: 'Even if my fingernails are torn out and my legs broken, can it compare to the pain of losing my country!',
      cutsceneLine: 'Amid the cheers of \'Manse\' filling the Aunae market, an unbreakable flame blazes.',
      bio: 'National hero who, as an Ewha Haktang student, joined the March 1st Movement, led the Manse demonstration at the Aunae market in her hometown Cheonan, and died in Seodaemun Prison.',
      chron: [[1902, 'Born in Cheonan'], [1916, 'Enters Ewha Haktang'], [1919, 'Leads the Manse demonstration at Aunae market on April 1'], [1920, 'Dies in Seodaemun Prison']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: 'Kwon Ki-ok', realName: 'Kwon Ki-ok', hj: '權基玉', title: 'Korea\'s First Woman Aviator',
      era: 'Modern', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: 'Kwon Ki-ok',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Young independence activist · aviator', trueJob: 'Kwon Ki-ok, Independence Fighter of the Sky',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: 'Independence Army of the Sky', desc: 'Air force and ranged firepower +35%, scouting vision x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: 'A spirited woman draws airplane plans while gazing at the skies of Pyongyang and Hanyang.',
      rumor: 'In Pyongyang there\'s a bold woman aviator who shouts that she\'ll fly a plane herself and strike the enemy from the sky.',
      quote: 'Looking down at my homeland from the sky, I will surely spread the wings of independence!',
      cutsceneLine: 'With the roar of propellers and a fluttering white scarf, Korea\'s first woman aviator cuts through the sky.',
      bio: 'After joining the March 1st Movement in Pyongyang, she graduated from the Yunnan Military Aviation School in China, became Korea\'s first woman aviator and devoted herself to independence and founding an air force.',
      chron: [[1901, 'Born in Pyongyang'], [1919, 'Joins the Pyongyang Manse Movement'], [1925, 'Graduates from the Yunnan Military Aviation School, China'], [1988, 'Dies']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: 'Ahn Jung-geun', realName: 'Ahn Jung-geun', hj: '安重根', title: 'Righteous Deed of Harbin',
      era: 'Modern', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: 'Ahn Jung-geun',
      cities: ['haeju', 'haesamwi'], disguiseJob: 'Young Haeju hunter', trueJob: 'Ahn Jung-geun, Lieutenant General of the Korean Righteous Army',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'Gunshot of Harbin', desc: 'Sniping and ranged accuracy +40%, duel win rate vs enemy generals +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'A young hunter with a hunting rifle on his shoulder, harboring the will of the righteous army, is at the Haeju market.',
      rumor: 'They say there\'s a young man in Haeju famed for never missing a shot. He can\'t sleep for worrying about the nation.',
      quote: 'When the cry of Korean independence reaches heaven, I shall surely dance and shout \'Manse\'.',
      cutsceneLine: 'Amid the whistle of Harbin Station, an unwavering fingertip pulls the trigger of history.',
      bio: 'Righteous army leader from Haeju, Hwanghae Province. He led the Korean Righteous Army in Primorye, shot Ito Hirobumi at Harbin Station in 1909, and died in Lushun Prison, where he wrote \'On Peace in the East\'.',
      chron: [[1879, 'Born in Haeju'], [1907, 'Exile to Primorye; righteous army activities'], [1909, 'Righteous deed at Harbin'], [1910, 'Dies in Lushun Prison']]
    },
    {
      id: 'kimgu', n: 'Kim Gu', realName: 'Kim Gu', hj: '金九', title: 'Baekbeom · President of the Provisional Government',
      era: 'Modern', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: 'Kim Gu',
      cities: ['haeju', 'hanyang'], disguiseJob: 'Haeju Donghak district leader', trueJob: 'Kim Gu, President of the Provisional Government of Korea',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'My Wish', desc: 'No retainer loyalty loss, secret society and espionage efficiency +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'A young man famed as a Donghak district leader is gathering able-bodied men in Haeju.',
      rumor: 'They say the Palbong district leader of Haeju commands hundreds of men at only nineteen. His spirit is like a tiger\'s.',
      quote: 'My first wish is independence, my second is independence, and my third is the complete independence of our nation.',
      cutsceneLine: 'The Donghak banner rises on the slopes of Haeju, and Baekbeom\'s long journey begins.',
      bio: 'Born in Haeju, Hwanghae Province. After serving as a Donghak district leader he devoted himself to independence, became President of the Provisional Government of Korea, and organized the Korean Patriotic Organization that led the deeds of Yi Bong-chang and Yun Bong-gil.',
      chron: [[1876, 'Born in Haeju'], [1894, 'Joins the Donghak Peasant Revolution (Palbong district leader)'], [1919, 'Joins the Provisional Government in Shanghai'], [1931, 'Organizes the Korean Patriotic Organization'], [1940, 'President of the Provisional Government']]
    },
    {
      id: 'yunbonggil', n: 'Yun Bong-gil', realName: 'Yun Bong-gil', hj: '尹奉吉', title: 'Maeheon · Righteous Deed of Hongkou',
      era: 'Modern', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: 'Yun Bong-gil',
      cities: ['hongju', 'hanyang'], disguiseJob: 'Hongju night school teacher', trueJob: 'Yun Bong-gil of the Korean Patriotic Organization',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: 'Lunchbox Bomb', desc: 'Ambush and explosive damage +50%, town public sentiment +20 through rural enlightenment' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: 'A young man teaches farmers to read every night in Hongju.',
      rumor: 'There\'s a young man in Hongju who opened a night school to teach farmers to read. They say his eyes are no ordinary eyes.',
      quote: 'When a man leaves home, he does not return alive.',
      cutsceneLine: 'In a park full of spring sunlight, the steps of a young man carrying a water flask change history.',
      bio: 'Born in Yesan, Chungcheong Province. He ran night schools and a peasant enlightenment movement at home, then went to Shanghai, joined the Korean Patriotic Organization, and died for the cause after the 1932 Hongkou Park attack.',
      chron: [[1908, 'Born in Yesan'], [1926, 'Opens a night school; rural enlightenment'], [1931, 'Joins the Korean Patriotic Organization'], [1932, 'Hongkou Park deed; dies for the cause']]
    },
    {
      id: 'hongbeomdo', n: 'Hong Beom-do', realName: 'Hong Beom-do', hj: '洪範圖', title: 'Flying Hong Beom-do · General of Bongodong',
      era: 'Modern', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: 'Hong Beom-do',
      cities: ['hoeryong', 'ganggye'], disguiseJob: 'Gapsan mountain hunter', trueJob: 'Hong Beom-do, Commander-in-Chief of the Korean Independence Army',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: 'Bongodong · Cheongsanri', desc: 'Mountain and ambush combat +40%, hunter (rifleman) recruitment x2' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: 'A captain of mountain hunters, said to catch even tigers, is gathering hunters in the northern mountains.',
      rumor: 'In the hills of Gapsan and Samsu there\'s a hunter captain said to shrink distances as he walks. The Japanese tremble just hearing his name.',
      quote: 'The mountains are on our side. In every valley, the hunters are waiting.',
      cutsceneLine: 'Gunfire echoes through the Bongodong valley, and the hunters\' ambush swallows the enemy.',
      bio: 'Mountain hunter from Pyongyang. He raised a hunters\' righteous army in Gapsan and Samsu and, as Commander-in-Chief of the Korean Independence Army, crushed the Japanese at Bongodong in 1920 and fought at Cheongsanri.',
      chron: [[1868, 'Born in Pyongyang'], [1907, 'Hunters\' righteous army of Gapsan and Samsu'], [1920, 'Great victory at Bongodong · Battle of Cheongsanri'], [1943, 'Dies in Kazakhstan']]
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
    { id: 'syn_3gen', n: 'Reconciliation of Three Generations', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: 'Public sentiment up in all domains + administration and culture +20%' },
    { id: 'syn_dad_son', n: 'Iron Blood and the Sage King', members: ['taejong', 'sejong'], need: 2, desc: 'Research speed +20%, security and taxes +20%' },
    { id: 'syn_gyeyu', n: 'Atonement for Gyeyu', members: ['danjong', 'sejo'], need: 2, desc: 'Both figures\' loyalty always stays at 100' },
    { id: 'syn_hwangsan', n: 'Beyond Hwangsanbeol', members: ['gyebaek', 'kimyusin'], need: 2, desc: 'Battle attack and defense +15%' },
    { id: 'syn_north4', n: 'Four Heavenly Kings of the North', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: 'Northern and Manchurian combat +30%' },
    { id: 'syn_joseon4', n: 'Undefeated Generals of Joseon', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: 'Siege defense and naval combat +25%, more righteous army recruits' },
    { id: 'syn_modern3', n: 'Modernization 100 Years Early', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: 'Modern tech research time -25%' },
    { id: 'syn_songak', n: 'Dream of Taebong and Goryeo', members: ['gungye', 'gongmin'], need: 2, desc: 'Commerce and espionage efficiency +30%' },
    { id: 'syn_heroines', n: 'Heroines Who Saved the Nation', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: 'Public sentiment +25 in all domains, commerce and righteous army recruitment +20%' },
    { id: 'syn_indep', n: 'Star of Korean Independence', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: 'Righteous army recruitment x2, battle morale +25%, espionage +30%' }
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
        id: 'allstar', n: 'Chronicle of the Joseon Kings', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: 'from Run 4 · Choose one of the 27 kings of Joseon, return to the year of their enthronement, and rule the nation as that king.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: 'Chronicle of the Saviors', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: 'from Run 5 · 1894. Every hero of Korea, from Yi Sun-sin to Yu Gwan-sun, awakens at once. Find them and defend the nation!'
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
      {"idx": 1, "label": "Goguryeo lamellar · feathered cap", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "Young Great King · winged helmet", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "Snowfield northern campaign · fur armor", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "Ink wash · feathered crown", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "Emperor at court · dragon robe", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "Roaring conqueror", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "Disguise · northern hunter", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "Frontal coronation armor", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "Overlord of the battlefield", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "Archer King at sunset", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: 'Main portrait', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['Official\'s red robe', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['Scholar\'s clothes', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['General\'s armor', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['Military officer\'s studded armor', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['Monk\'s robe', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['Commoner\'s jeogori and baji', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['Archer\'s clothes', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['Noblewoman\'s hanbok', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', 'Yellow jeogori · scarlet skirt'], ['#c8e6c9', '#ad1457', 'Light green jeogori · purple skirt'], ['#ffffff', '#1a3a6e', 'White jeogori · navy skirt'],
    ['#f8bbd0', '#5d4037', 'Pink jeogori · chestnut skirt'], ['#bbdefb', '#c2185b', 'Sky blue jeogori · deep pink skirt'], ['#ffe0b2', '#2e7d32', 'Apricot jeogori · green skirt']];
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
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · color ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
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
    gwanggaeto: 'Deep, majestic bass; the commanding voice of a spirited great king', eulji: 'Calm, unhurried, dignified strategist tone', gyebaek: 'Solemn, resolute warrior; low, firm intonation',
    gungye: 'First half sharp madness and shouting, second half a whispering, eerie smile', cheok: 'Rough, hearty fierce general; powerful decisiveness', taejong: 'Cool, weighty iron-blooded king; restrained charisma',
    sejong: 'Warm and benevolent yet firm voice of a sage king', danjong: 'Clear, fragile teenage boy\'s voice; resolve blooming after sorrow',
    jeongjo: 'Clear, decisive young-to-middle-aged reformer king; powerful declarations', yisunsin: 'Unshakable, restrained dignity; deep, trustworthy bass'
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
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === 'Modern' ? 'f_modern' : 'f_common')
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
      const label = mode === 'start' ? 'Rebirth of a Historical Figure' : mode === 'awaken' ? 'True Identity Awakened' : 'Encounter with a Hero of Time';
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
              <div class="th-perk">★ Unique perk: <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">Continue ▶</button>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [King]' : ''} — ${h.title} · Str${h.st.str}/Int${h.st.int}/Tac${h.st.tac}/Biz${h.st.biz}/Mfg${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ Play directly as a historical figure</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? 'unlocked' : `${UNLOCK_RUN}+ runs`}</div>
            <label style="margin-bottom:6px">Choose playable figure
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">Modern time traveler · default hero</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>46 time-drifting heroes also appear in normal eras · incl. market rumors and forced encounters</span>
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
      + (o ? `<div class="th-outfit">3D casual wear: ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · Battle wear: ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}+ runs)`, '') + ` (locked — ${UNLOCK_RUN}+ runs)`; }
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
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}+ runs to unlock`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '+ runs</b></div>');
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
            L.push({ id, n: hp.n, job: hp.job, place: 'Market · Bond across time', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            job: isReigning ? `${h.trueJob} (reigning)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? 'Gyeongbokgung (throne hall)' : 'Market · Bond across time',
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
    if (G.news) G.news.push(`!${r.realN || r.n}'s heart is won; you can now take them as a retainer through 'Recruit Talent'.`);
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
  const kingRefusal = h => `${h.n}: "I was a king who ruled a nation. I cannot be anyone's subject now. ...Yet if your will does not change, ask me again another day."`;
  const kingAccept = h => `${h.n}: "I refused for two months, yet your will has not bent. Very well — I lay down the crown and will lend my strength to your path."`;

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
          const c2 = await ask(`${h.n}(${h.title}) — you sought them out again.`,
            [left ? `Ask them again to become your retainer (${left} more month(s) of refusal)` : 'Ask them again to become your retainer', 'Give up'],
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
            `${h.n}: "${h.quote}"\nHaving revealed their true identity, ${h.n}(${h.title}) asks what you intend.`,
            [KING_IDS.has(h.id) ? `Ask them to become your retainer (kings refuse for over ${KING_REFUSE_MONTHS} months)` : 'Ask them to achieve a great work together (unlocks retainer recruitment)', 'Take them as your teacher and ask for guidance (stats +3 · fame +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: "Very well! Call on me again at a tavern or through Recruit Talent. I will lend you my strength."`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`[Market Rumor] ${pickH.rumor}`, 'hero_rumor'];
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
        `A peddler comes running breathlessly from the market and grabs your sleeve.\n"Sir, wait a moment! Right now in this ${curCity.name} town, an extraordinary person has appeared!\n『${hereUnfound.rumor}』\nWill you go and meet them yourself?"`,
        [`Go find them right now (${hereUnfound.disguiseJob} encounter)`, 'I\'ll look for them later among the city\'s people'],
        { n: 'Market peddler', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>Appears in: ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? 'Awakened' : 'Discovered'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? 'King · Special' : 'King'} · cannot be a retainer</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>Str${h.st.str} Int${h.st.int} Tac${h.st.tac} Cha${h.st.cha} Biz${h.st.biz} Mfg${h.st.cra}</small><small><b>Perk:</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>View biography · chronicle</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`Biographical Codex of Figures (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', 'All'], ['king', 'Kings of Joseon'], ['hero', 'Princes · Generals'], ['ancient', 'Three Kingdoms · Goryeo'], ['heroine', 'Heroines']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← Character info</button>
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
          btn.textContent = `★ Biographical Codex (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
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