/* timeheroes1130_fr.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: 'Gwanggaeto le Grand', realName: 'Go Dam-deok', hj: '廣開土大王', title: 'Grand Roi Yeongnak',
      era: 'Goguryeo', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: 'Chasseur cavalier du Nord', trueJob: 'Grand Roi Yeongnak de Goguryeo',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: 'Formation de cavalerie cuirassée', desc: 'Puissance de combat de la cavalerie +30 %, vitesse de marche vers le nord +25 %' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'La rumeur court qu\'un cavalier géant fixe l\'autre rive de l\'Amnok depuis les marchés de Pyongyang et de Hoeryong.',
      rumor: 'Un géant qui chasse la cavalerie jurchen avec un seul cheval est apparu près de Pyongyang et de Hoeryong. Son regard est celui d\'un empereur.',
      quote: 'Comment les vastes terres de Goguryeo ont-elles pu devenir si petites ! Rouvrons le Liaodong !',
      cutsceneLine: 'À travers mille ans, la bannière de Yeongnak flotte de nouveau dans le vent du nord.',
      bio: '19e roi de Goguryeo. Couronné à dix-huit ans, il soumit Baekje, les Khitan, les Sushen et les Yan postérieurs, secourut Silla et régna en hégémon de l\'Asie du Nord-Est. Le regret de sa mort à trente-neuf ans a déchiré le temps, et il est descendu dans le nord de Joseon.',
      chron: [[391, 'Couronné 19e roi de Goguryeo, proclame l\'ère Yeongnak'], [396, 'Soumet 58 forteresses et 700 villages de Baekje'], [400, 'Secourt Silla et repousse les pirates wa'], [412, 'Meurt ; la stèle de Gwanggaeto est érigée']]
    },
    {
      id: 'eulji', n: 'Eulji Mundeok', realName: 'Eulji Mundeok', hj: '乙支文德', title: 'Stratège du Salsu',
      era: 'Goguryeo', reign: 'Bataille du Salsu de 612', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: 'Passeur de la rivière Cheongcheon', trueJob: 'Grand Premier ministre de Goguryeo',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: 'Tactique d\'inondation du Salsu', desc: 'Pertes ennemies en défense et en défense de siège +35 %, éloquence diplomatique +20 %' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Un étrange vieux passeur qui récite des poèmes de cinq caractères séjourne au gué de la Cheongcheon à Anju.',
      rumor: 'On dit que le vieux passeur du gué de la Cheongcheon à Anju récite des stratagèmes pour anéantir une grande armée rien qu\'en regardant la profondeur du fleuve.',
      quote: 'Votre stratégie divine a percé les cieux ; connaissant désormais la mesure, pourquoi ne pas vous retirer ?',
      cutsceneLine: 'Sur les vagues de la Cheongcheon résonne le poème qui engloutit l\'armée Sui il y a mille ans.',
      bio: 'Célèbre général et ministre sous le roi Yeongyang de Goguryeo. En 612, il écrasa l\'invasion Sui de 1,13 million d\'hommes par des retraites feintes et la bataille du Salsu. Mille ans plus tard, il siège de nouveau au gué de la Cheongcheon, guettant les mouvements de l\'ennemi.',
      chron: [[612, 'Écrase au Salsu (Cheongcheon) le détachement Sui de 300 000 hommes de Yu Zhongwen'], [612, 'Compose le poème au général Sui Yu Zhongwen']]
    },
    {
      id: 'gyebaek', n: 'Gyebaek', realName: 'Gyebaek', hj: '階伯', title: 'Général voué à la mort de Hwangsanbeol',
      era: 'Baekje', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: 'Maître d\'arts martiaux de Gongsanseong', trueJob: 'Grand général Dalsol de Baekje',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: 'Cinq mille hommes voués à la mort', desc: 'Attaque alliée +40 % en infériorité numérique, immunisé contre la perte de moral' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: 'Au dojo de Gongju, un maître taciturne astique chaque nuit un sabre taché de sang.',
      rumor: 'Au dojo du yamen de Gongju, il y a un bretteur qui livre chaque combat comme si sa vie était en jeu. Il semble porter une lourde histoire.',
      quote: 'Dans cette vie, je ne combattrai pas pour mourir, mais pour vivre et protéger le peuple.',
      cutsceneLine: 'Devant le soleil rouge de Hwangsanbeol, le dernier général voué à la mort de Baekje tire de nouveau son épée.',
      bio: 'Dalsol de Baekje sous le roi Uija. En 660, il repoussa quatre fois à Hwangsanbeol les 50 000 soldats de Silla de Kim Yu-sin avec 5 000 hommes voués à la mort, combattant jusqu\'au bout. Guerrier indomptable tombé sur les rives du Geum, portant le deuil d\'un royaume déchu.',
      chron: [[660, 'Mène 5 000 hommes voués à la mort, remporte 4 batailles à Hwangsanbeol, puis tombe glorieusement']]
    },
    {
      id: 'kimyusin', n: 'Kim Yu-sin', realName: 'Kim Yu-sin', hj: '金庾信', title: 'Grand Roi Heungmu',
      era: 'Silla', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: 'Grand maître du dojo de Gyeongju', trueJob: 'Grand Gakgan de Silla',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: 'Yonghwa Hyangdo', desc: 'Entraînement des unités +5 automatique chaque mois, réussite des alliances diplomatiques +20 %' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: 'Un vieux général digne enseigne la discipline des Hwarang à l\'académie et au dojo de Gyeongju.',
      rumor: 'Un vieux général dont l\'escrime pourrait fendre les rochers du Danseoksan est apparu à Gyeongju. De jeunes guerriers affluent vers lui comme des nuées.',
      quote: 'Pour accomplir une grande œuvre, il faut d\'abord trancher ses propres désirs. La loi militaire est l\'épine dorsale de la nation.',
      cutsceneLine: 'Tandis que résonne l\'épée du Danseoksan, le général de Silla qui unifia les Trois Royaumes s\'avance.',
      bio: 'Célèbre général qui mena les Hwarang du Yonghwa Hyangdo à la victoire à Hwangsanbeol, à la forteresse de Maeso et à Gibeolpo, achevant l\'unification des Trois Royaumes. Honoré à titre posthume comme Grand Roi Heungmu, il cherche à rendre la discipline à un Joseon vacillant.',
      chron: [[609, 'Devient Hwarang à 15 ans et fonde le Yonghwa Hyangdo'], [660, 'Victoire à la bataille de Hwangsanbeol'], [668, 'Conquiert Goguryeo et mène l\'unification des Trois Royaumes'], [673, 'Meurt ; honoré à titre posthume comme Grand Roi Heungmu']]
    },
    {
      id: 'gungye', n: 'Gungye', realName: 'Gungye', hj: '弓裔', title: 'Bouddha Maitreya · Seigneur de Taebong',
      era: 'Taebong', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: 'Moine de montagne borgne (taoïste)', trueJob: 'Maitreya, Seigneur de Taebong',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: 'Lecture des cœurs de Gwansim', desc: 'Espionnage et collecte de renseignements +40 %, détection précoce des fraudes et complots de rébellion' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: 'Un moine au bandeau d\'or sur l\'œil, qui lit dans les cœurs, séjourne dans une taverne de Chuncheon ou de Gaeseong.',
      rumor: 'Au marché de Chuncheon, il y a un moine borgne ; un seul de ses regards, et les fonctionnaires corrompus avouent d\'eux-mêmes leurs crimes. Étrange affaire.',
      quote: 'Qui vient de tousser ! ... Pourtant, dans tes yeux, il n\'y a aucun mensonge.',
      cutsceneLine: 'Derrière le bandeau d\'or brille le regard de Maitreya, qui perce tous les mensonges sous le ciel.',
      bio: 'Fils rejeté de la maison royale de Silla, fondateur de Goguryeo postérieur (Taebong). Il ouvrit une époque tumultueuse par une éloquence brillante et des réformes, mais sa folie tardive le fit chasser par Wang Geon. Ayant traversé le temps, qu\'il devienne sauveur ou tyran dépend de son seigneur.',
      chron: [[901, 'Fonde Goguryeo postérieur'], [904, 'Renomme l\'État Majin, déplace la capitale à Cheorwon'], [911, 'Renomme l\'État Taebong'], [918, 'Chassé par le coup d\'État de Wang Geon et meurt']]
    },
    {
      id: 'ganggamchan', n: 'Gang Gam-chan', realName: 'Gang Gam-chan', hj: '姜邯贊', title: 'Incarnation de l\'Étoile des Lettres',
      era: 'Goryeo', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: 'Physionomiste de Nakseongdae · vieux maître de village', trueJob: 'Commandant suprême de Goryeo',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: 'Tempête de Gwiju', desc: 'Recherche +25 %, pertes alliées sous la pluie et en défense de siège -25 %' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: 'Un petit vieux maître savant, expert du ciel nocturne et de l\'art de la guerre, vit dans une académie de Hanyang ou d\'Uiju.',
      rumor: 'Le petit vieux maître de l\'académie de Hanyang a prédit une averse trois jours à l\'avance rien qu\'au vent. Pas un lettré ordinaire.',
      quote: 'Un général doit lire les vents du ciel et les cours d\'eau de la terre avant de tirer sa lame.',
      cutsceneLine: 'Tandis que l\'Étoile des Lettres tombe du ciel nocturne, le vieux ministre qui brisa cent mille Khitan sourit.',
      bio: 'Célèbre ministre et général de Goryeo, dit incarnation de l\'Étoile des Lettres. Passé soixante-dix ans, il partit en commandant suprême et anéantit à la bataille de Gwiju, en 1019, les 100 000 soldats khitan de Xiao Paiya.',
      chron: [[983, 'Se classe premier à l\'examen civil'], [1018, 'Nommé commandant de campagne du Nord-Ouest'], [1019, 'Tactique d\'inondation à Heunghwajin et grande victoire à Gwiju'], [1031, 'Meurt à 84 ans']]
    },
    {
      id: 'cheok', n: 'Cheok Jun-gyeong', realName: 'Cheok Jun-gyeong', hj: '拓俊京', title: 'Saint de l\'épée de Goryeo',
      era: 'Goryeo', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: 'Chasseur de tigres de Hamheung', trueJob: 'Officier militaire du Nord-Est de Goryeo',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: 'Cri de guerre solitaire', desc: 'Taux de victoire en duel +40 %, vitesse de brèche dans les murs en siège x2' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: 'Un chasseur d\'une force monstrueuse, qui taille en pièces la cavalerie jurchen à mains nues, parcourt les terrains de chasse de Hamheung et de Gyeongseong.',
      rumor: 'On dit qu\'un bretteur fou vit sur les terrains de chasse de Hamheung, qui dépèce seul tigres et pillards jurchen sans distinction.',
      quote: 'Je n\'ai que faire de la douceur du pouvoir. Montrez-moi seulement la porte ennemie que je dois abattre !',
      cutsceneLine: 'Une seule épée bondit par-dessus le mur et fend le cœur des rangs ennemis.',
      bio: 'Légendaire saint de l\'épée du milieu de Goryeo qui fonda avec Yun Gwan les Neuf Forteresses du Nord-Est, chargeant seul dans les lignes ennemies pour ouvrir les portes de Yeongju et de Gilju. Après bouleversements politiques et exil, il revient en guerrier pur.',
      chron: [[1107, 'Sert comme lieutenant dans le Byeolmuban de Yun Gwan lors de la campagne contre les Jurchen'], [1108, 'Pénètre seul dans les forteresses de Yeongju et de Gilju'], [1126, 'Réprime la révolte de Yi Ja-gyeom, puis tombe en disgrâce']]
    },
    {
      id: 'gongmin', n: 'Roi Gongmin', realName: 'Wang Jeon', hj: '恭愍王', title: 'Réformateur anti-Yuan · Peintre génial',
      era: 'Goryeo', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: 'Peintre reclus de Gaeseong', trueJob: '31e roi de Goryeo',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: 'Chasse dans les Monts Célestes', desc: 'Recherche culturelle et artistique +35 %, pénalité de refus des exigences étrangères réduite de moitié' },
      synergy: ['gungye'], unlockFr: 30,
      hint: 'Aux ruines de Manwoldae à Gaeseong, un peintre noble pleure en peignant le portrait de sa reine.',
      rumor: 'Au marché de Gaeseong, il y a un jeune seigneur dont un seul pinceau fait vivre montagnes et rivières. Pas un peintre ordinaire.',
      quote: 'J\'ai brisé les chaînes des Yuan et repris le nord... cette fois, je mènerai la réforme indépendante jusqu\'au bout.',
      cutsceneLine: 'À travers une brume de la couleur du céladon de Goryeo apparaît le roi réformateur, portant un pinceau et l\'esprit d\'indépendance.',
      bio: '31e roi de Goryeo. Il purgea la faction pro-Yuan, reprit de force la commanderie de Ssangseong et fut un peintre et calligraphe doué. Ses réformes faiblirent après la mort de la princesse Noguk ; dans le Gaeseong de Joseon, il les rêve à nouveau.',
      chron: [[1351, 'Couronné 31e roi de Goryeo'], [1356, 'Purge Gi Cheol et reprend la commanderie de Ssangseong'], [1366, 'Établit la Direction de la réforme des terres et des esclaves'], [1374, 'Assassiné']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: 'Prince héritier Sado', realName: 'Yi Seon', hj: '思悼世子', title: 'Prince guerrier au destin funeste',
      era: 'Joseon', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: 'Instructeur d\'arts martiaux masqué', trueJob: 'Prince héritier Jangheon de Joseon',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: 'Dix-huit arts martiaux', desc: 'Attaque des unités de mêlée +25 %, efficacité de l\'entraînement martial x2' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: 'Un guerrier masqué brandissant un sabre de bois apparaît chaque nuit dans un dojo de Hanyang ou de Suwon.',
      rumor: 'Au dojo de Suwon, un homme masqué exécute chaque nuit les dix-huit arts martiaux de Joseon. Il a des yeux tristes.',
      quote: 'Les ténèbres du coffre à riz sont finies ! Avec mon épée et mon esprit, je garderai le monde dont rêvait mon fils San.',
      cutsceneLine: 'Au-delà du coffre à riz de bois brisé, l\'esprit d\'épée réprimé du prince guerrier fend le ciel nocturne.',
      bio: 'Fils de Yeongjo et père de Jeongjo. Doué pour les arts martiaux et les arts, il mourut dans un coffre à riz lors de l\'incident Imo, entre luttes de factions et conflit avec son père. Ayant traversé le temps, il a retrouvé son esprit de guerrier.',
      chron: [[1735, 'Naissance'], [1749, 'Début de la régence'], [1762, 'Meurt à 28 ans lors de l\'incident Imo']]
    },
    {
      id: 'sohyeon', n: 'Prince héritier Sohyeon', realName: 'Yi Wang', hj: '昭顯世子', title: 'Prince réformateur au destin funeste',
      era: 'Joseon', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: 'Interprète du savoir occidental · marchand de Pékin', trueJob: 'Prince héritier Sohyeon de Joseon',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'Globe céleste d\'Adam Schall', desc: 'Profit du commerce outre-mer +35 %, temps de recherche des techniques occidentales et modernes -30 %' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: 'Un jeune interprète portant des livres d\'astronomie occidentaux et une carte du monde fréquente les marchés d\'Uiju et de Hanyang.',
      rumor: 'Au marché d\'Uiju, il y a un interprète qui a appris l\'astronomie auprès d\'un prêtre occidental à Pékin. Son sens des affaires est lui aussi génial.',
      quote: 'Ce n\'est pas le moment de les maudire comme des barbares. Avec la science occidentale, nous devons faire avancer Joseon de 100 ans !',
      cutsceneLine: 'Tandis que tourne le globe céleste en laiton, la porte fermée de la réforme de Joseon s\'ouvre de nouveau.',
      bio: 'Fils aîné d\'Injo. Otage à Shenyang après l\'invasion Qing, il géra une grande ferme pour racheter les captifs de Joseon et apprit la science occidentale auprès du père Adam Schall. Portant le deuil de sa mort mystérieuse peu après son retour, il joint ses mains à celles du voyageur du temps.',
      chron: [[1612, 'Naissance'], [1637, 'Commence sa vie d\'otage à Shenyang après l\'invasion Qing'], [1644, 'Rencontre Adam Schall à Pékin'], [1645, 'Meurt soudainement deux mois après son retour']]
    },
    {
      id: 'yisunsin', n: 'Yi Sun-sin', realName: 'Yi Sun-sin', hj: '李舜臣', title: 'Seigneur Chungmu · Dieu de la guerre des mers',
      era: 'Joseon', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: 'Yi Sun-sin',
      cities: ['suncheon', 'naju'], disguiseJob: 'Commandant naval de Jeolla gauche · maître charpentier de chantier naval', trueJob: 'Commandant naval des Trois Provinces',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: 'Formation en aile de grue · Navire-tortue', desc: 'Puissance navale +50 %, coût de construction des navires de guerre -30 %, consommation de vivres -40 %' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un commandant intègre qui inspecte les plans de navires-tortues séjourne au bac et au yamen de Suncheon.',
      rumor: 'Un commandant construit un étrange navire de guerre cuirassé de fer au port de Suncheon. Le peuple le suit comme le ciel lui-même.',
      quote: 'Votre serviteur a encore douze navires. Ceux qui cherchent la mort vivront ; ceux qui cherchent la vie mourront.',
      cutsceneLine: 'Des tambours résonnent sur une flotte déployée comme des ailes de grue, fendant les vagues rudes de la mer du Sud.',
      bio: 'Héros saint de la guerre d\'Imjin qui forgea la légende de 23 victoires en 23 batailles. Il détruisit la flotte japonaise à Okpo, Hansando, Myeongnyang et Noryang pour sauver la nation, réalisant une défense autonome grâce à la construction de navires-tortues et de fermes militaires.',
      chron: [[1545, 'Naissance à Hanyang'], [1591, 'Nommé commandant naval de Jeolla gauche'], [1592, 'Grandes victoires à Okpo et Hansando'], [1597, 'Grande victoire à Myeongnyang avec 13 navires'], [1598, 'Tué à la bataille de Noryang']]
    },
    {
      id: 'nami', n: 'Nam I', realName: 'Nam I', hj: '南怡', title: 'Jeune général du Baekdusan',
      era: 'Joseon', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: 'Jeune officier du Nord', trueJob: 'Ministre de la Guerre de Joseon',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: 'Esprit du Chant de la campagne du Nord', desc: 'Attaque dans le Nord et en Mandchourie +30 %, récompenses de répression de rébellion x1,5' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un jeune guerrier fougueux qui récite des poèmes du Baekdusan se trouve dans les tavernes de Gyeongseong et de Hoeryong.',
      rumor: 'Dans une taverne de Hoeryong est apparu un jeune général de vingt-six ans qui abattit des dizaines de Jurchen d\'un seul coup avant de réciter des vers.',
      quote: 'J\'userai les pierres du Baekdusan à aiguiser mon épée et je viderai le Duman en y abreuvant mes chevaux !',
      cutsceneLine: 'Dans le vent du nord brille la longue épée du jeune général qui porte l\'esprit du Baekdusan.',
      bio: 'Général prodige, premier à l\'examen militaire à dix-sept ans et ministre de la Guerre à vingt-six, qui réprima la révolte de Yi Si-ae et les Jurchen de Jianzhou. Libéré du deuil de sa mort à vingt-huit ans par la fausse accusation de Yu Ja-gwang, il remonte vers le nord.',
      chron: [[1441, 'Naissance'], [1457, 'Premier à l\'examen militaire à 17 ans'], [1467, 'Réprime la révolte de Yi Si-ae et les Jurchen de Jianzhou'], [1468, 'Exécuté à 28 ans sur une fausse accusation de trahison']]
    },
    {
      id: 'kimdeokryeong', n: 'Kim Deok-ryeong', realName: 'Kim Deok-ryeong', hj: '金德齡', title: 'Seigneur Chungjang · Lieutenant du Mudeungsan',
      era: 'Joseon', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: 'Chasseur de tigres du Mudeungsan', trueJob: 'Chef de l\'armée de justice Chungyongjang du Honam',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: 'Lieutenant du village de Seokjeo', desc: 'Coût de recrutement de l\'armée de justice -40 % · recrues +50 %, combat en montagne +35 %' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un jeune homme d\'une force monstrueuse qui attrape des tigres de montagne à mains nues vit sur les terrains de chasse de Gwangju.',
      rumor: 'Sur le Mudeungsan de Gwangju, il y a un chasseur de tigres qui manie une masse de fer de cent geun comme une canne. Les Japonais tremblent à son seul nom.',
      quote: 'Même si la cour doute de moi, quand le peuple appelle, je cours simplement ! Armées de justice du Honam, suivez-moi !',
      cutsceneLine: 'Avec un rugissement qui résonne dans les vallées du Mudeungsan, le chef ailé de l\'armée de justice descend.',
      bio: 'Légendaire chef d\'armée de justice du Mudeungsan de Gwangju. Ses arts martiaux surnaturels glaçaient les Japonais, mais il mourut en prison à vingt-neuf ans, faussement impliqué dans la révolte de Yi Mong-hak.',
      chron: [[1567, 'Naissance à Gwangju'], [1593, 'Lève une armée de justice ; reçoit de Seonjo le titre de Chungyongjang'], [1596, 'Emprisonné sur de fausses accusations et meurt en prison']]
    },
    {
      id: 'imkyeongeop', n: 'Im Gyeong-eop', realName: 'Im Gyeong-eop', hj: '林慶業', title: 'Seigneur Chungmin · Tigre de Baengmasanseong',
      era: 'Joseon', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: 'Im Gyeong-eop',
      cities: ['uiju', 'ganggye'], disguiseJob: 'Magistrat d\'Uiju · capitaine de garde du Nord-Ouest', trueJob: 'Défenseur de Baengmasanseong',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: 'Mur de fer de Baengmasanseong', desc: 'Défense de siège +45 %, puissance de combat contre les Qing et les Jurchen +30 %' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: 'Un général robuste monte la garde vers le nord depuis le yamen et les murs d\'Uiju.',
      rumor: 'On dit que même cent mille soldats Qing n\'osèrent attaquer et firent demi-tour devant Baengmasanseong du général Im à Uiju.',
      quote: 'Tant que je respire, pas un seul soldat ennemi ne franchira cette porte !',
      cutsceneLine: 'Dans le vent tranchant de l\'Amnok se dresse le gardien de Baengmasanseong, que même l\'armée Qing évitait.',
      bio: 'Célèbre général qui tint si fermement Baengmasanseong d\'Uiju pendant l\'invasion Qing que l\'armée Qing dut le contourner. Il ne s\'inclina jamais, pas même devant Hong Taiji, mais mourut en prison après son retour, victime de la calomnie de Kim Ja-jeom.',
      chron: [[1594, 'Naissance à Chungju'], [1633, 'Construit Baengmasanseong à Uiju'], [1636, 'Tient Baengmasanseong pendant l\'invasion Qing'], [1646, 'Meurt en prison à cause d\'une calomnie']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: 'Taejo Yi Seong-gye', realName: 'Yi Seong-gye', hj: '太祖', title: 'Archer divin, fondateur de Joseon',
      era: 'Joseon', reign: '1392~1398', roleType: 'drifter_king', kingName: 'Taejo',
      cities: ['hamheung', 'jeonju'], disguiseJob: 'Maître archer chasseur de Hamheung', trueJob: 'Taejo, 1er roi de Joseon',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: 'Archer divin qui ne rate jamais', desc: 'Combat d\'archers et de cavalerie +30 %, bonus de victoire contre les pirates wa et les Jurchen' },
      synergy: ['taejong'], unlockFr: 30,
      hint: 'Un maître archer aux cheveux blancs qui transperce des pommes de pin à cent pas vit sur les terrains de chasse de Hamheung.',
      rumor: 'Un vieux général est apparu à Hamheung, capable de couper d\'une seule flèche la jugulaire du casque d\'un chef de pillards.',
      quote: 'Si le cœur vacille en tirant l\'arc, la nation vacille aussi. Ouvrirez-vous une nouvelle ère ?',
      cutsceneLine: 'L\'archer divin de Hwangsan, le monarque fondateur qui ouvrit Joseon, bande la corde de son arc.',
      bio: '1er roi qui vainquit les Turbans rouges, les pirates wa et les Jurchen à la fin de Goryeo et fonda Joseon après le retrait de Wihwado.',
      chron: [[1380, 'Grande victoire à Hwangsan'], [1388, 'Retrait de Wihwado'], [1392, 'Fonde Joseon']]
    },
    {
      id: 'jeongjong', n: 'Jeongjong', realName: 'Yi Bang-gwa', hj: '定宗', title: 'Roi audacieux du gyeokgu',
      era: 'Joseon', reign: '1398~1400', roleType: 'drifter_king', kingName: 'Jeongjong',
      cities: ['gaeseong'], disguiseJob: 'Instructeur de gyeokgu de Gaeseong', trueJob: 'Jeongjong, 2e roi de Joseon',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'Médiation souple', desc: 'Empêche la perte de loyauté des vassaux, vitesse d\'entraînement de la cavalerie +20 %' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: 'Un guerrier jovial qui aime jouer au gyeokgu à cheval séjourne dans une cour de Gaeseong.',
      rumor: 'Il y a à Gaeseong un noble jovial qui joue au gyeokgu comme un démon et fait rire tout le monde.',
      quote: 'Aveuglé par le pouvoir, on perd jusqu\'à ses frères. En se retirant, le monde entier est en paix.',
      cutsceneLine: 'Évitant la tempête de sang, le 2e roi qui choisit la paix de Gaeseong rit de bon cœur.',
      bio: 'Général féroce qui se distingua contre les pirates wa, il céda le trône à son frère Taejong après la querelle des princes et finit ses jours comme 2e roi.',
      chron: [[1398, 'Couronné 2e roi de Joseon'], [1399, 'Ramène la capitale à Gaegyeong'], [1400, 'Abdique en faveur de Taejong']]
    },
    {
      id: 'taejong', n: 'Taejong Yi Bang-won', realName: 'Yi Bang-won', hj: '太宗', title: 'Roi au sang de fer',
      era: 'Joseon', reign: '1400~1418', roleType: 'drifter_king', kingName: 'Taejong',
      cities: ['hanyang', 'gaeseong'], disguiseJob: 'Bretteur au sang de fer · stratège dans l\'ombre', trueJob: 'Taejong, 3e roi de Joseon',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: 'Autorité royale au sang de fer', desc: 'Répression des rebelles et des clans puissants +40 %, efficacité de la collecte des impôts +20 %' },
      synergy: ['sejong'], unlockFr: 35,
      hint: 'Un stratège au regard glacial boit dans une taverne près de Seonjukgyo à Gaeseong ou à Hanyang.',
      rumor: 'Dans une taverne de Gaeseong, un homme récitant « Qu\'importe ainsi ou autrement » a glacé trois fonctionnaires corrompus d\'un seul mot.',
      quote: 'Je porterai toute l\'infamie et tout le sang. Il vous suffit d\'ouvrir une ère de paix !',
      cutsceneLine: 'Yi Bang-won, le roi au sang de fer qui porta seul le poids d\'une couronne tachée de sang, ouvre les yeux.',
      bio: '3e roi qui, au travers de deux querelles des princes, abolit les armées privées, instaura le gouvernement direct des Six Ministères et le système des hopae, établissant le cadre de 500 ans de règne de Joseon.',
      chron: [[1400, 'Couronné 3e roi de Joseon'], [1401, 'Installe le tambour de pétition Sinmungo'], [1413, 'Met en œuvre le système d\'identification hopae'], [1418, 'Abdique en faveur de Sejong']]
    },
    {
      id: 'sejong', n: 'Sejong le Grand', realName: 'Yi Do', hj: '世宗大王', title: 'Roi sage de l\'Est',
      era: 'Joseon', reign: '1418~1450', roleType: 'drifter_king', kingName: 'Sejong',
      cities: ['hanyang'], disguiseJob: 'Grand érudit confucéen en retraite au Pavillon des Sages', trueJob: 'Sejong, 4e roi de Joseon',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: 'Pavillon des Sages et Hunminjeongeum', desc: 'Vitesse de recherche dans tous les domaines +40 %, éducation et opinion publique des villes en hausse chaque mois' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: 'Un grand érudit doux étudie de nouvelles lettres et des instruments astronomiques à l\'académie et dans les ateliers de Hanyang.',
      rumor: 'On dit qu\'un érudit stupéfiant de l\'académie de Hanyang débat de science toute la nuit d\'égal à égal, même avec un artisan de naissance servile.',
      quote: 'Peu importe d\'où vient ton savoir. S\'il peut sauver des gens affamés et illettrés, travaillons ensemble.',
      cutsceneLine: 'Sous les lampes jamais éteintes du Pavillon des Sages, le roi sage qui ouvrit la lumière des vingt-huit lettres sourit.',
      bio: '4e roi qui mena le plus grand âge d\'or de Joseon avec la création du Hunminjeongeum, des innovations scientifiques comme le pluviomètre et l\'horloge à eau, et les Quatre Districts et Six Garnisons. Faible aux armes mais sans égal en intellect, en charme, en artisanat et en commerce.',
      chron: [[1418, 'Couronné 4e roi'], [1434, 'Achève l\'horloge à eau Jagyeongnu et les caractères Gabinja'], [1443, 'Crée le Hunminjeongeum'], [1446, 'Promulgue le Hunminjeongeum']]
    },
    {
      id: 'munjong', n: 'Munjong', realName: 'Yi Hyang', hj: '文宗', title: 'Concepteur du hwacha',
      era: 'Joseon', reign: '1450~1452', roleType: 'drifter_king', kingName: 'Munjong',
      cities: ['hanyang'], disguiseJob: 'Artisan concepteur de hwacha de Hanyang', trueJob: 'Munjong, 5e roi de Joseon',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: 'Hwacha de Munjong', desc: 'Efficacité de fabrication des ateliers +35 %, puissance des canons et des hwacha +25 %' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: 'Un artisan délicat tousse en dessinant des plans de hwacha dans un atelier de Hanyang.',
      rumor: 'Dans un atelier de Hanyang, il y a un érudit maladif qui conçoit un chariot tirant cent flèches d\'un coup.',
      quote: 'Tant que mon corps le permet, je concevrai un bouclier pour protéger le peuple et mon fils.',
      cutsceneLine: 'Sur un plan de hwacha finement tracé brille l\'intelligence du 5e roi, brève mais brillante.',
      bio: 'Fils aîné de Sejong, monarque génial qui dirigea le développement du pluviomètre et du hwacha de Munjong et compila le Dongguk Byeonggam, mais mourut jeune de faible santé.',
      chron: [[1442, 'Dirige l\'invention du pluviomètre comme prince héritier'], [1450, 'Couronné 5e roi'], [1451, 'Construit le hwacha et achève l\'Histoire de Goryeo']]
    },
    {
      id: 'danjong', n: 'Danjong', realName: 'Yi Hong-wi', hj: '端宗', title: 'Roi enfant au destin funeste',
      era: 'Joseon', reign: '1452~1455', roleType: 'prince', kingName: 'Danjong',
      cities: ['wonju'], disguiseJob: 'Jeune érudit de Cheongnyeongpo', trueJob: 'Danjong, 6e roi de Joseon',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: 'Âme pure de Cheongnyeongpo', desc: 'Rétablissement de l\'opinion publique +50 %, loyauté des vassaux +3 par mois, empêche la rébellion' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: 'Les nuits de lune, un jeune érudit joue de la flûte et récite des poèmes du coucou sur la berge à Wonju.',
      rumor: 'Sur la berge de Wonju, un jeune seigneur d\'environ dix-sept ans récite des poèmes plaintifs, et tous ceux qui l\'entendent pleurent.',
      quote: 'Cette fois, je ne serai la marionnette de personne et je vivrai fièrement auprès du peuple.',
      cutsceneLine: 'De la brume lunaire de Cheongnyeongpo sort le roi enfant au regard clair.',
      bio: '6e roi, couronné à douze ans, qui perdit le trône au profit de son oncle Sejo lors du coup d\'État de Gyeyu et reçut le poison à dix-sept ans à Yeongwol.',
      chron: [[1452, 'Couronné à 12 ans comme 6e roi'], [1453, 'Coup d\'État de Gyeyu'], [1455, 'Se retire comme roi retiré'], [1457, 'Exécuté par le poison à Cheongnyeongpo, Yeongwol']]
    },
    {
      id: 'sejo', n: 'Sejo', realName: 'Yi Yu', hj: '世祖', title: 'Grand prince Suyang · Roi à la poigne de fer',
      era: 'Joseon', reign: '1455~1468', roleType: 'drifter_king', kingName: 'Sejo',
      cities: ['chungju', 'hanyang'], disguiseJob: 'Guerrier en pèlerinage de temples', trueJob: 'Sejo, 7e roi de Joseon',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: 'Loi Jikjeon et gouvernement direct', desc: 'Vitesse d\'entraînement militaire et de conscription +25 %, gouvernement central renforcé' },
      synergy: ['danjong'], unlockFr: 30,
      hint: 'Un guerrier imposant circule entre les temples de montagne et les tavernes de Chungju, mettant en ordre des textes militaires.',
      rumor: 'Un homme couvert de cicatrices séjourne dans un temple de montagne de Chungju, mais il dégage l\'air de pouvoir commander des dizaines de généraux.',
      quote: 'Ai-je le visage d\'un roi ? ... Non, pour l\'instant, je bâtirai simplement avec vous la loi et la discipline militaire.',
      cutsceneLine: 'Le grand prince Suyang, qui se tint sur la tempête de sang de Gyeyu, apparaît, chargé de lourds remords et d\'ambition.',
      bio: '7e roi qui prit le trône par le coup d\'État de Gyeyu et bâtit un pouvoir royal fort en rétablissant le gouvernement direct des Six Ministères, en promulguant la loi Jikjeon et en commençant le Gyeongguk Daejeon.',
      chron: [[1453, 'Coup d\'État de Gyeyu'], [1455, 'Couronné 7e roi'], [1460, 'Commence la compilation du Gyeongguk Daejeon'], [1467, 'Réprime la révolte de Yi Si-ae']]
    },
    {
      id: 'yejong', n: 'Yejong', realName: 'Yi Hwang', hj: '睿宗', title: 'Jeune roi de quatorze mois',
      era: 'Joseon', reign: '1468~1469', roleType: 'drifter_king', kingName: 'Yejong',
      cities: ['hanyang'], disguiseJob: 'Correcteur du code de lois de Hanyang', trueJob: 'Yejong, 8e roi de Joseon',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: 'Réforme du code de lois', desc: 'Coût d\'entretien de la sécurité et de l\'ordre des villes -25 %' },
      synergy: ['nami'], unlockFr: 25,
      hint: 'Un jeune érudit relit toute la nuit les articles du Gyeongguk Daejeon dans une académie de Hanyang.',
      rumor: 'À l\'académie de Hanyang, il y a un jeune fonctionnaire qui se tourmente toute la nuit sur l\'affaire du général Nam I en révisant le code de lois.',
      quote: 'Je redresserai les taches de mon court règne et ne laisserai aucun sujet loyal être lésé.',
      cutsceneLine: 'Tournant la dernière page du Gyeongguk Daejeon, le jeune 8e roi affermit sa résolution.',
      bio: '8e roi, mort à vingt ans après seulement quatorze mois de règne, alors que le Gyeongguk Daejeon était presque achevé.',
      chron: [[1468, 'Couronné 8e roi'], [1469, 'Meurt juste avant l\'achèvement du Gyeongguk Daejeon']]
    },
    {
      id: 'seongjong', n: 'Seongjong', realName: 'Yi Hyeol', hj: '成宗', title: 'Achèvement du Gyeongguk Daejeon',
      era: 'Joseon', reign: '1469~1494', roleType: 'drifter_king', kingName: 'Seongjong',
      cities: ['hanyang'], disguiseJob: 'Grand érudit du Hongmungwan', trueJob: 'Seongjong, 9e roi de Joseon',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: 'Promulgation du Gyeongguk Daejeon', desc: 'Efficacité du développement intérieur de toutes les villes +25 %, éducation en hausse' },
      synergy: [], unlockFr: 25,
      hint: 'Un érudit soigné discute de codes de lois et d\'imprimerie à l\'académie et au yamen de Hanyang.',
      rumor: 'Un jeune grand érudit versé dans le droit et le savoir est apparu près du Hongmungwan à Hanyang.',
      quote: 'Ce n\'est que lorsque la loi se tient droite et que les lettrés disent la vérité qu\'une nation dure cent ans.',
      cutsceneLine: 'Tenant le Gyeongguk Daejeon, l\'épine dorsale du gouvernement de Joseon, le sage roi de la consolidation s\'avance.',
      bio: '9e roi qui promulgua enfin le Gyeongguk Daejeon et acheva les institutions et la culture de Joseon en fondant le Hongmungwan et en employant les Sarim.',
      chron: [[1469, 'Couronné 9e roi'], [1485, 'Promulgation définitive du Gyeongguk Daejeon']]
    },
    {
      id: 'yeonsan', n: 'Yeonsangun', realName: 'Yi Yung', hj: '燕山君', title: 'Bohème fou',
      era: 'Joseon', reign: '1494~1506', roleType: 'drifter_king', kingName: 'Yeonsangun',
      cities: ['ganghwa'], disguiseJob: 'Bohème fou de l\'île de Ganghwa', trueJob: 'Yeonsangun, 10e roi de Joseon',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: 'Festin interdit', desc: 'Revenus du théâtre et de la culture +40 %, bonus d\'intimidation du milieu' },
      synergy: [], unlockFr: 30,
      hint: 'Un homme penche une coupe de vin rouge et récite des poèmes passionnés dans une taverne de l\'île de Ganghwa.',
      rumor: 'Dans une taverne de Ganghwa, il y a un jeune seigneur qui écrit une poésie stupéfiante mais renverse la table quand son humeur tourne.',
      quote: 'J\'ai fait du monde entier mon ennemi en voulant venger les larmes de sang de ma mère... Ne m\'abandonnerez-vous pas ?',
      cutsceneLine: 'Parmi les pétales rouges dispersés et les vers fous se révèle le tyran tragique.',
      bio: '10e roi, déposé lors de la Restauration de Jungjong après les purges de Muo et de Gapja et sa tyrannie. Doué pour l\'art et la poésie, il se déchaîna sous le poids de profondes blessures.',
      chron: [[1494, 'Couronné 10e roi'], [1498, 'Purge des lettrés de Muo'], [1504, 'Purge des lettrés de Gapja'], [1506, 'Déposé lors de la Restauration de Jungjong']]
    },
    {
      id: 'jungjong', n: 'Jungjong', realName: 'Yi Yeok', hj: '中宗', title: 'Roi réformateur tourmenté',
      era: 'Joseon', reign: '1506~1544', roleType: 'drifter_king', kingName: 'Jungjong',
      cities: ['hanyang'], disguiseJob: 'Fonctionnaire modéré de Hanyang', trueJob: 'Jungjong, 11e roi de Joseon',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: 'Recommandation Hyeollyanggwa', desc: 'Apparition de talents exceptionnels et réussite du recrutement dans les tavernes et les villes +20 %' },
      synergy: [], unlockFr: 25,
      hint: 'Un érudit d\'âge mûr déchiré entre réforme et stabilité se tient devant le yamen de Hanyang.',
      rumor: 'À Hanyang, il y a un noble prudent qui regrette les réformes de Jo Gwang-jo et cherche des talents.',
      quote: 'Une réforme radicale appelle le sang ; la complaisance appelle la corruption. Saurez-vous trouver l\'équilibre ?',
      cutsceneLine: 'À travers la turbulence des Hungu et des Sarim approche le 11e roi qui chercha la voie du milieu.',
      bio: '11e roi, intronisé par la Restauration de Jungjong, qui tenta des réformes avec Jo Gwang-jo comme le Hyeollyanggwa et l\'abolition du Sogyeokseo.',
      chron: [[1506, 'Intronisé par la Restauration de Jungjong'], [1519, 'Purge des lettrés de Gimyo']]
    },
    {
      id: 'injong', n: 'Injong', realName: 'Yi Ho', hj: '仁宗', title: 'Huit mois de printemps',
      era: 'Joseon', reign: '1544~1545', roleType: 'drifter_king', kingName: 'Injong',
      cities: ['hanyang'], disguiseJob: 'Érudit filial d\'une pharmacie de Hanyang', trueJob: 'Injong, 12e roi de Joseon',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: 'Brise bienveillante du printemps', desc: 'Effet d\'hygiène des dispensaires et pharmacies +40 %, rétablissement plus naturel de l\'opinion publique' },
      synergy: [], unlockFr: 25,
      hint: 'Un érudit bienveillant paie les médicaments des patients pauvres dans une pharmacie de Hanyang.',
      rumor: 'Dans une pharmacie de Hanyang, il y a un érudit angélique qui, bien que frêle lui-même, paie toutes les factures de médicaments des pauvres.',
      quote: 'Le printemps qui n\'a duré que huit mois... je souhaite maintenant l\'étirer longtemps, avec toi.',
      cutsceneLine: 'Avec une chaude brise de printemps, le 12e roi bienveillant qui chérissait le peuple sourit.',
      bio: '12e roi, bon et profondément filial, qui suscita de grands espoirs chez les Sarim mais mourut après seulement huit mois de règne.',
      chron: [[1544, 'Couronné 12e roi'], [1545, 'Meurt après huit mois de règne']]
    },
    {
      id: 'myeongjong', n: 'Myeongjong', realName: 'Yi Hwan', hj: '明宗', title: 'Roi dans la tempête',
      era: 'Joseon', reign: '1545~1567', roleType: 'drifter_king', kingName: 'Myeongjong',
      cities: ['haeju'], disguiseJob: 'Inspecteur secret de la province de Hwanghae', trueJob: 'Myeongjong, 13e roi de Joseon',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: 'Purge sécuritaire de Hwanghae', desc: 'Moins de voleurs et de bandits, effet de l\'investissement sécuritaire +30 %' },
      synergy: [], unlockFr: 25,
      hint: 'Un jeune érudit note en secret les doléances du peuple au marché de Haeju.',
      rumor: 'Un érudit méticuleux est apparu à Haeju, fouillant les rumeurs sur Im Kkeok-jeong et les registres des fonctionnaires corrompus.',
      quote: 'Enfin libre de l\'ombre de la parenté de ma mère, je vois enfin de mes propres yeux les larmes du peuple.',
      cutsceneLine: 'Rejetant l\'ombre de la régence, le 13e roi qui se tient sur ses propres pas s\'avance.',
      bio: '13e roi qui chercha le pouvoir personnel en des temps troublés : régence de la reine Munjeong, purge d\'Eulsa et révolte d\'Im Kkeok-jeong.',
      chron: [[1545, 'Couronné 13e roi ; purge des lettrés d\'Eulsa'], [1555, 'Raid japonais d\'Eulmyo ; le Conseil de défense des frontières devient permanent'], [1559, 'Révolte d\'Im Kkeok-jeong']]
    },
    {
      id: 'seonjo', n: 'Seonjo', realName: 'Yi Yeon', hj: '宣祖', title: 'Dénicheur de talents d\'une époque troublée',
      era: 'Joseon', reign: '1567~1608', roleType: 'drifter_king', kingName: 'Seonjo',
      cities: ['uiju', 'hanyang'], disguiseJob: 'Érudit réfugié d\'Uiju', trueJob: 'Seonjo, 14e roi de Joseon',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: 'Œil pour les talents', desc: 'Coût et difficulté du recrutement de talents -25 %, efficacité des émissaires diplomatiques +20 %' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: 'Un érudit sensible regarde avec inquiétude vers le sud depuis le bac d\'Uiju.',
      rumor: 'Dans une taverne d\'Uiju, il y a un noble qui repère le talent d\'une personne comme un spectre, mais qui est plein de soupçons.',
      quote: 'Cette fois, je ne fuirai pas vers Uiju. Si vous ouvrez la voie, je rassemblerai pour vous les talents du royaume.',
      cutsceneLine: 'De la brume de l\'Amnok, le 14e roi qui rassembla les talents d\'une époque troublée relève la tête.',
      bio: 'Premier roi issu d\'une branche collatérale, il choisit les meilleurs talents de son temps comme Yi Sun-sin, Ryu Seong-ryong et Heo Jun, mais endura la guerre d\'Imjin et les luttes de factions.',
      chron: [[1567, 'Couronné 14e roi'], [1592, 'Éclatement de la guerre d\'Imjin ; fuite vers Uiju'], [1598, 'Fin des invasions japonaises']]
    },
    {
      id: 'gwanghae', n: 'Gwanghaegun', realName: 'Yi Hon', hj: '光海君', title: 'Diplomate neutre pragmatique',
      era: 'Joseon', reign: '1608~1623', roleType: 'drifter_king', kingName: 'Gwanghaegun',
      cities: ['jeju', 'ganghwa'], disguiseJob: 'Diplomate exilé à Jeju', trueJob: 'Gwanghaegun, 15e roi de Joseon',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: 'Diplomatie neutre pragmatique', desc: 'Coût de la diplomatie -30 %, revenus commerciaux de la loi Daedong +25 %, vitesse de redressement d\'après-guerre x2' },
      synergy: [], unlockFr: 30,
      hint: 'Un exilé perspicace dans un port de Jeju discute de la situation des Ming, des Jin postérieurs et du Japon au-delà de la mer.',
      rumor: 'Un excentrique exilé à Jeju perce à jour le plan pour sauver la nation entre les Ming et les Jin postérieurs.',
      quote: 'Les principes remplissent-ils le ventre du peuple ? La survie elle-même est la plus grande cause !',
      cutsceneLine: 'Face au rude vent marin de Jeju, le roi pragmatique en avance sur son temps fait briller ses yeux.',
      bio: '15e roi qui reconstruisit le Joseon d\'après-guerre avec la loi Daedong, le Dongui Bogam et la diplomatie neutre entre les Ming et les Jin postérieurs, mais fut déposé lors de la Restauration d\'Injo.',
      chron: [[1608, 'Couronné 15e roi ; loi Daedong promulguée au Gyeonggi'], [1613, 'Publie le Dongui Bogam'], [1619, 'Envoie les troupes de Gang Hong-rip ; diplomatie neutre'], [1623, 'Déposé lors de la Restauration d\'Injo']]
    },
    {
      id: 'injo', n: 'Injo', realName: 'Yi Jong', hj: '仁祖', title: 'Angoisse de Namhansanseong',
      era: 'Joseon', reign: '1623~1649', roleType: 'drifter_king', kingName: 'Injo',
      cities: ['ganghwa', 'hanyang'], disguiseJob: 'Érudit en patrouille à Namhansanseong', trueJob: 'Injo, 16e roi de Joseon',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: 'Édit de réparation des murailles', desc: 'Coût de construction et de réparation des murailles -30 %' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un noble profondément troublé arpente les murs de l\'île de Ganghwa en surveillant le nord.',
      rumor: 'À Ganghwa, il y a un noble qui inspecte les murailles en disant qu\'il ne subira plus jamais la honte de Samjeondo.',
      quote: 'Sohyeon avait peut-être raison... Cette fois, aidez-moi, je vous prie, à bâtir la force de protéger la nation.',
      cutsceneLine: 'Perçant le froid de Namhansanseong sous la neige, le 16e roi raffermit une fois de plus sa résolution.',
      bio: '16e roi, intronisé par la Restauration d\'Injo, qui endura la révolte de Yi Gwal et les invasions de Jeongmyo et de Byeongja.',
      chron: [[1623, 'Intronisé par la Restauration d\'Injo'], [1627, 'Invasion mandchoue de Jeongmyo'], [1636, 'Invasion Qing de Byeongja']]
    },
    {
      id: 'hyojong', n: 'Hyojong', realName: 'Yi Ho', hj: '孝宗', title: 'Roi mousquet de l\'expédition du Nord',
      era: 'Joseon', reign: '1649~1659', roleType: 'drifter_king', kingName: 'Hyojong',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Instructeur de mousquet de l\'Eoyeongcheong', trueJob: 'Hyojong, 17e roi de Joseon',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: 'Armée du Nord de l\'Eoyeongcheong', desc: 'Puissance de feu des unités à mèche et à fusil +25 %, moral de l\'expédition du Nord en hausse' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: 'Un instructeur robuste entraîne des mousquetaires d\'élite à la caserne et dans les tavernes de Pyongyang.',
      rumor: 'À Pyongyang, il y a un officier robuste qui enseigne le tir au mousquet comme un spectre. On dit qu\'il brûle de frapper le nord.',
      quote: 'Je n\'ai pas oublié le chagrin de Shenyang ! Reprenons l\'esprit du Nord avec des mousquetaires d\'élite !',
      cutsceneLine: 'Au-delà du terrain d\'exercice épais de fumée de poudre, le 17e roi qui rêve de l\'expédition du Nord donne ses ordres.',
      bio: '17e roi qui surmonta le chagrin de ses années d\'otage à Shenyang, bâtit l\'Eoyeongcheong pour préparer une expédition du Nord et remporta les expéditions contre les Russes.',
      chron: [[1649, 'Couronné 17e roi'], [1654, 'Victoire à la 1re expédition contre les Russes'], [1658, 'Victoire à la 2e expédition contre les Russes']]
    },
    {
      id: 'hyeonjong', n: 'Hyeonjong', realName: 'Yi Yeon', hj: '顯宗', title: 'Roi des secours en famine',
      era: 'Joseon', reign: '1659~1674', roleType: 'drifter_king', kingName: 'Hyeonjong',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Responsable des secours de la famine de Gyeongsin', trueJob: 'Hyeonjong, 18e roi de Joseon',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: 'Secours du Jinhyulcheong', desc: 'Dégâts de sécheresse et de famine -50 %, vitesse de redressement de l\'agriculture et de la population x2' },
      synergy: [], unlockFr: 25,
      hint: 'Un fonctionnaire distribue du grain aux affamés sur les marchés de Hanyang ou de Cheongju.',
      rumor: 'Au marché de Cheongju, il y a un bon responsable des secours qui a ouvert les greniers pour nourrir les affamés.',
      quote: 'Si le peuple meurt de faim, à quoi sert le débat sur les rites de deuil ! Plantons d\'abord des cultures de famine.',
      cutsceneLine: 'Le 18e roi, qui partagea le grain comme une douce pluie sur des champs desséchés, approche.',
      bio: '18e roi qui œuvra pour soulager le peuple et étendre la loi Daedong au milieu des débats de Yesong et de la pire catastrophe de Joseon, la famine de Gyeongsin.',
      chron: [[1659, 'Couronné 18e roi'], [1670, 'Dirige les secours lors de la famine de Gyeongsin']]
    },
    {
      id: 'sukjong', n: 'Sukjong', realName: 'Yi Sun', hj: '肅宗', title: 'Joueur du Sangpyeong Tongbo',
      era: 'Joseon', reign: '1674~1720', roleType: 'drifter_king', kingName: 'Sukjong',
      cities: ['dongnae', 'hanyang'], disguiseJob: 'Changeur de monnaie Sangpyeong Tongbo', trueJob: 'Sukjong, 19e roi de Joseon',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: 'Circulation du Sangpyeong Tongbo', desc: 'Revenus de toutes les boutiques et de tous les marchés +30 %, marge commerciale +20 %' },
      synergy: [], unlockFr: 30,
      hint: 'Un grand marchand discute de circulation monétaire et de la défense d\'Ulleungdo sur les marchés de Dongnae et de Hanyang.',
      rumor: 'Un grand marchand est apparu au marché de Dongnae, qui fait bouger les prix des huit provinces avec une seule ligature de Sangpyeong Tongbo.',
      quote: 'L\'argent doit circuler pour que la nation vive, et les bornes doivent se dresser pour que le territoire soit gardé !',
      cutsceneLine: 'Au son clair des pièces Sangpyeong Tongbo s\'avance le 19e roi au pouvoir royal fort.',
      bio: '19e roi qui exerça un pouvoir royal fort à travers les changements de faction, fit circuler le Sangpyeong Tongbo dans tout le pays, érigea la stèle frontière du Baekdusan et soutint la défense d\'Ulleungdo par An Yong-bok.',
      chron: [[1674, 'Couronné 19e roi'], [1678, 'Circulation nationale du Sangpyeong Tongbo'], [1712, 'Érige la stèle frontière du Baekdusan']]
    },
    {
      id: 'gyeongjong', n: 'Gyeongjong', realName: 'Yi Yun', hj: '景宗', title: 'Doux roi calligraphe',
      era: 'Joseon', reign: '1720~1724', roleType: 'drifter_king', kingName: 'Gyeongjong',
      cities: ['hanyang'], disguiseJob: 'Calligraphe d\'une pharmacie de Hanyang', trueJob: 'Gyeongjong, 20e roi de Joseon',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: 'Doux gouvernement de la vertu', desc: 'Apaise les conflits entre vassaux, revenus des ateliers de culture et de calligraphie +25 %' },
      synergy: [], unlockFr: 25,
      hint: 'Un doux érudit pratique tranquillement la calligraphie près d\'une pharmacie de Hanyang.',
      rumor: 'Un érudit séjourne à la pharmacie de Hanyang ; frêle de corps, mais son écriture et son caractère sont clairs comme le jade.',
      quote: 'Au lieu de la lame des luttes de factions, j\'aimerais apaiser les cœurs avec une chaude dose de remède et de calligraphie.',
      cutsceneLine: 'Avec le parfum discret de l\'encre, le 20e roi qui garda sa douceur dans la tourmente vous salue.',
      bio: '20e roi, fils de Jang Hui-bin, qui garda un caractère doux malgré sa santé fragile et le tourbillon de la purge de Sinim.',
      chron: [[1720, 'Couronné 20e roi'], [1724, 'Meurt']]
    },
    {
      id: 'yeongjo', n: 'Yeongjo', realName: 'Yi Geum', hj: '英祖', title: 'Vieux roi de Tangpyeong et de Gyunyeok',
      era: 'Joseon', reign: '1724~1776', roleType: 'drifter_king', kingName: 'Yeongjo',
      cities: ['hanyang'], disguiseJob: 'Superviseur du curage du Cheonggyecheon', trueJob: 'Yeongjo, 21e roi de Joseon',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: 'Politique de Tangpyeong · Loi Gyunyeok', desc: 'Coût des travaux publics, routes et égouts -35 %, recettes fiscales stables et opinion publique en hausse' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: 'Un vieillard méticuleux inspecte en personne le cours d\'eau du Cheonggyecheon à Hanyang et presse les ouvriers.',
      rumor: 'Au ruisseau de Hanyang, il y a un vieux superviseur qui tonne qu\'il faut réduire de moitié l\'impôt en toile militaire et dégager les cours d\'eau.',
      quote: 'J\'ai régné 52 ans et nourri le peuple... pourtant, à mon propre fils Seon seul, je n\'ai pas pu être un père.',
      cutsceneLine: 'Sur le nouveau chenal du Cheonggyecheon se tient Yeongjo, le roi restaurateur au plus long règne de Joseon, appuyé sur sa canne.',
      bio: '21e roi qui régna 52 ans et mena le renouveau de Joseon avec la politique de Tangpyeong, la loi Gyunyeok et le curage du Cheonggyecheon, mais laissa la tragédie du prince héritier Sado.',
      chron: [[1724, 'Couronné 21e roi'], [1750, 'Promulgue la loi Gyunyeok'], [1760, 'Achève le curage du Cheonggyecheon']]
    },
    {
      id: 'jeongjo', n: 'Jeongjo', realName: 'Yi San', hj: '正祖', title: 'Roi réformateur · Architecte de Hwaseong',
      era: 'Joseon', reign: '1776~1800', roleType: 'drifter_king', kingName: 'Jeongjo',
      cities: ['suwon', 'hanyang'], disguiseJob: 'Maître bâtisseur de Hwaseong à Suwon · érudit du Gyujanggak', trueJob: 'Jeongjo, 22e roi de Joseon',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: 'Sinhae Tonggong · Construction de Hwaseong', desc: 'Coût de construction -25 %, revenus du commerce +25 %, précision et puissance des archers +25 %' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: 'Un maître bâtisseur digne déploie des plans de grue et vérifie des cordes d\'arc sur le chantier de la forteresse de Suwon.',
      rumor: 'Un étrange maître bâtisseur est apparu à Suwon, qui veut bâtir la forteresse avec une grue et ouvrir le libre commerce aux marchands.',
      quote: 'Je suis le fils du prince héritier Sado ! J\'ouvrirai la nouvelle aube de Joseon par le mérite, non par la naissance !',
      cutsceneLine: 'Sur les grandes murailles de Suwon Hwaseong résonne la voix résolue du roi réformateur Jeongjo.',
      bio: '22e roi qui mena la renaissance de la fin de Joseon en fondant le Gyujanggak, en promulguant le Sinhae Tonggong, en bâtissant Suwon Hwaseong et en créant le Jangyongyeong. Versé aussi bien dans le commerce que dans l\'artisanat et le savoir.',
      chron: [[1776, 'Couronné 22e roi ; fonde le Gyujanggak'], [1791, 'Promulgue le Sinhae Tonggong'], [1796, 'Achève Suwon Hwaseong']]
    },
    {
      id: 'sunjo', n: 'Sunjo', realName: 'Yi Gong', hj: '純祖', title: 'Roi qui libéra les esclaves publics',
      era: 'Joseon', reign: '1800~1834', roleType: 'drifter_king', kingName: 'Sunjo',
      cities: ['jeongju', 'hanyang'], disguiseJob: 'Érudit chroniqueur de la réforme', trueJob: 'Sunjo, 23e roi de Joseon',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: 'Émancipation des esclaves publics', desc: 'Croissance démographique naturelle des villes +30 %, revenus du travail en hausse' },
      synergy: [], unlockFr: 25,
      hint: 'Un jeune érudit de Jeongju et de Hanyang déplore la discrimination envers le nord-ouest et le règne des clans alliés par mariage.',
      rumor: 'Au marché de Jeongju, il y a un jeune érudit qui brûle les registres d\'esclaves publics et proclame l\'égalité de tous les hommes.',
      quote: 'Le chagrin de n\'avoir pu briser le mur des clans alliés par mariage... cette fois, je souhaite le résoudre avec votre force.',
      cutsceneLine: 'Au-delà des cendres des registres d\'esclaves en flammes, le 23e roi contemple une ère nouvelle.',
      bio: '23e roi qui libéra 66 000 esclaves publics mais souffrit du règne par alliance du clan Kim d\'Andong et de la révolte de Hong Gyeong-rae.',
      chron: [[1800, 'Couronné 23e roi'], [1801, 'Émancipation des esclaves publics'], [1811, 'Révolte de Hong Gyeong-rae']]
    },
    {
      id: 'heonjong', n: 'Heonjong', realName: 'Yi Hwan', hj: '憲宗', title: 'Roi amateur d\'art de Nakseonjae',
      era: 'Joseon', reign: '1834~1849', roleType: 'drifter_king', kingName: 'Heonjong',
      cities: ['hanyang'], disguiseJob: 'Collectionneur de livres de Nakseonjae', trueJob: 'Heonjong, 24e roi de Joseon',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: 'Bibliothèque de Nakseonjae', desc: 'Coût de recherche en livres, imprimerie et culture -30 %' },
      synergy: [], unlockFr: 25,
      hint: 'Un jeune érudit soigné collectionne livres rares et peintures dans une librairie de Hanyang.',
      rumor: 'Un jeune seigneur au regard acéré, qui estime d\'un coup d\'œil de rares livres anciens, passe souvent dans une librairie de Hanyang.',
      quote: 'Même à l\'ombre du règne par alliance, je n\'ai jamais laissé s\'éteindre l\'étincelle des livres et de l\'art.',
      cutsceneLine: 'Dans le parfum des vieux livres de Nakseonjae, le jeune 24e roi amateur d\'art sourit.',
      bio: '24e roi, couronné à huit ans, qui montra une profonde maîtrise de la calligraphie, de la peinture et du savoir malgré le règne par alliance.',
      chron: [[1834, 'Couronné à 8 ans comme 24e roi'], [1847, 'Construit Nakseonjae au Changdeokgung']]
    },
    {
      id: 'cheoljong', n: 'Cheoljong', realName: 'Yi Byeon', hj: '哲宗', title: 'Célibataire de Ganghwa',
      era: 'Joseon', reign: '1849~1863', roleType: 'drifter_king', kingName: 'Cheoljong',
      cities: ['ganghwa'], disguiseJob: 'Bûcheron · paysan de Ganghwa', trueJob: 'Cheoljong, 25e roi de Joseon',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: 'Charrue du célibataire de Ganghwa', desc: 'Production agricole +30 %, bonus pour la résolution pacifique des soulèvements paysans' },
      synergy: [], unlockFr: 25,
      hint: 'Un jeune paysan laboure et coupe du bois sans prétention dans les champs de l\'île de Ganghwa.',
      rumor: 'À Ganghwa, il y a un jeune homme excellent en agriculture et en menuiserie, dont on murmure qu\'il a du sang royal.',
      quote: 'Même roi, l\'odeur de la terre et la sueur du peuple sont ce qu\'il y a de plus confortable pour moi. Relançons d\'abord l\'agriculture !',
      cutsceneLine: 'Avec l\'odeur de terre des champs de Ganghwa, l\'ami du peuple, le célibataire de Ganghwa, charge sa charrue sur l\'épaule.',
      bio: '25e roi qui cultiva la terre à Ganghwa jusqu\'à devenir roi à dix-neuf ans, et comprit les peines du peuple plus profondément que quiconque.',
      chron: [[1849, 'Couronné 25e roi'], [1862, 'Soulèvement paysan d\'Imsul ; création du Bureau de rectification des Trois Administrations']]
    },
    {
      id: 'gojong', n: 'Gojong', realName: 'Yi Myeong-bok', hj: '高宗', title: 'Empereur Gwangmu de l\'Empire coréen',
      era: 'Joseon', reign: '1863~1907', roleType: 'drifter_king', kingName: 'Gojong',
      cities: ['hanyang'], disguiseJob: 'Diplomate modernisateur · réformateur de Gwangmu', trueJob: 'Gojong, premier empereur de l\'Empire coréen',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: 'Réforme de Gwangmu · Modernisation', desc: 'Coût de construction d\'électricité, de chemin de fer et d\'installations modernes -30 %, négociation diplomatique +20 %' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: 'Un réformateur d\'âge mûr à Hanyang examine tramways, électricité et documents diplomatiques modernes.',
      rumor: 'Au marché de Hanyang, il y a un ministre qui soutient qu\'il faut importer l\'éclairage électrique et les chemins de fer occidentaux et bâtir un empire indépendant.',
      quote: 'Cette fois, je ne me laisserai pas bousculer par les grandes puissances ; de nos propres mains, nous bâtirons un empire moderne et fier !',
      cutsceneLine: 'Avec le pan de la robe de dragon d\'or de l\'Empire coréen, l\'empereur Gwangmu Gojong ouvre une nouvelle ère.',
      bio: '26e roi et premier empereur, qui proclama l\'Empire coréen au milieu de l\'empiètement étranger et lutta pour préserver l\'indépendance par la réforme de Gwangmu, les installations modernes et les envoyés secrets à La Haye.',
      chron: [[1863, 'Couronné 26e roi'], [1897, 'Proclame l\'Empire coréen ; réforme de Gwangmu'], [1907, 'Envoie des émissaires secrets à La Haye ; contraint d\'abdiquer']]
    },
    {
      id: 'sunjong', n: 'Sunjong', realName: 'Yi Cheok', hj: '純宗', title: 'Dernier empereur de l\'Empire coréen',
      era: 'Joseon', reign: '1907~1910', roleType: 'drifter_king', kingName: 'Sunjong',
      cities: ['hanyang'], disguiseJob: 'Dernier chroniqueur du Changdeokgung', trueJob: 'Sunjong, 2e empereur de l\'Empire coréen',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: 'Sceau qui renverse l\'histoire', desc: 'Opinion publique et volonté d\'indépendance +35 % lors des crises nationales, bonus d\'éducation et de culture' },
      synergy: ['gojong'], unlockFr: 25,
      hint: 'Une silhouette discrète près du Changdeokgung à Hanyang tient des registres pour préserver l\'histoire de Joseon.',
      rumor: 'Dans une librairie de Hanyang, il y a un hôte noble dont les yeux rougissent quand il dit vouloir voir une histoire nouvelle où la nation n\'est pas perdue.',
      quote: 'En ce lieu où j\'ai rouvert les yeux... je vous en prie, que ce soit un Joseon dont la souveraineté ne sera jamais prise.',
      cutsceneLine: 'La lumière du dernier sceau royal remonte le temps et brille sur un nouveau Joseon qui ne sera pas pris.',
      bio: 'Dernier empereur de l\'Empire coréen, qui souffrit la douleur d\'une nation perdue, ressuscité maintenant au carrefour du temps pour témoigner d\'une histoire nouvelle.',
      chron: [[1907, 'Couronné 2e empereur de l\'Empire coréen'], [1910, 'Humiliation nationale de 1910']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: 'Kim Man-deok', realName: 'Kim Man-deok', hj: '金萬德', title: 'Grande marchande de secours de Jeju',
      era: 'Joseon', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: 'Kim Man-deok',
      cities: ['jeju', 'hanyang'], disguiseJob: 'Courtière d\'auberge de Jeju (marchande)', trueJob: 'Plus grande marchande de Joseon',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: 'Marchande de secours de Jeju', desc: 'Revenus du commerce et des boutiques +40 %, opinion publique en forte hausse pendant la famine' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Une grande marchande dans un port de Jeju ouvre ses greniers pour nourrir le peuple.',
      rumor: 'La renommée de Kim Man-deok, la marchande de Jeju qui dépensa toute sa fortune pour sauver les affamés, est parvenue jusqu\'à Hanyang.',
      quote: 'La richesse n\'est pas faite pour être thésaurisée ; elle ne brille que lorsqu\'elle sauve les affamés.',
      cutsceneLine: 'Au-delà du vent marin de Jeju, la grande marchande qui tint le commerce du royaume et sauva le peuple sourit.',
      bio: 'Marchande de Jeju qui, pendant la grande famine de Jeju de 1795, dépensa toute sa fortune à acheter du riz du continent et sauva d\'innombrables personnes ; convoquée par Jeongjo, elle visita le Geumgangsan.',
      chron: [[1739, 'Naissance'], [1795, 'Secours de la famine à Jeju'], [1796, 'Audience auprès de Jeongjo et visite du Geumgangsan'], [1812, 'Meurt']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: 'Nongae', realName: 'Ju Non-gae', hj: '論介', title: 'Femme vertueuse de Chokseongnu',
      era: 'Joseon', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: 'Nongae',
      cities: ['jinju'], disguiseJob: 'Gisaeng du gouvernement de Jinju', trueJob: 'Nongae, femme vertueuse de Jinju',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: 'Résolution des bagues', desc: 'Moral des commandants ennemis -30 % contre les Japonais et les envahisseurs, défense contre les embuscades' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Une femme résolue portant des bagues de jade à chacun de ses dix doigts se tient au bord du Nam, au Chokseongnu de Jinju.',
      rumor: 'Au Chokseongnu de Jinju, il y a une femme fière qui ne cille même pas devant un général japonais.',
      quote: 'J\'ai serré les bagues de mes deux mains. Je protégerai Jinju même s\'il me faut plonger dans ce fleuve avec l\'ennemi.',
      cutsceneLine: 'Tandis que la brume du Nam et dix bagues de jade scintillent, la femme vertueuse de Jinju prend sa résolution.',
      bio: 'Femme vertueuse de Jinju qui, après la chute de la forteresse de Jinju lors de la seconde bataille de la guerre d\'Imjin, étreignit un général ennemi au Chokseongnu et sauta dans le Nam.',
      chron: [[1574, 'Naissance à Jangsu'], [1593, 'Meurt pour la cause au Chokseongnu de la forteresse de Jinju']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: 'Nam Ja-hyeon', realName: 'Nam Ja-hyeon', hj: '南慈賢', title: 'Mère de l\'armée de l\'indépendance · Générale de la lettre de sang',
      era: 'Époque moderne', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: 'Nam Ja-hyeon',
      cities: ['shenyang', 'andong'], disguiseJob: 'Messagère de l\'armée d\'indépendance de Mandchourie', trueJob: 'Générale de l\'Administration militaire de l\'Ouest',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: 'Générale de la lettre de sang', desc: 'Combat de l\'armée du Nord et de l\'indépendance +30 %, espionnage et infiltration +35 %' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: 'Une héroïne coriace en manteau noir rallie l\'armée de l\'indépendance à Andong et à Shenyang.',
      rumor: 'On dit qu\'une générale circule entre la Mandchourie et Andong, se coupant le doigt pour écrire des lettres avec son sang et chargeant les lignes ennemies.',
      quote: 'L\'indépendance s\'écrit avec le sang ! Je me couperai le doigt et la crierai au monde dans une lettre de sang s\'il le faut !',
      cutsceneLine: 'À travers le féroce blizzard de Mandchourie, Nam Ja-hyeon, mère de l\'armée de l\'indépendance, lève son fusil.',
      bio: 'Militante indépendantiste qui, après avoir perdu son mari dans l\'armée de justice d\'Eulmi, s\'exila en Mandchourie, combattit avec l\'Administration militaire de l\'Ouest et envoya une lettre de sang à la commission de la Société des Nations.',
      chron: [[1872, 'Naissance à Andong'], [1919, 'Exil en Mandchourie ; rejoint l\'Administration militaire de l\'Ouest'], [1932, 'Remet une lettre de sang à la commission de la Société des Nations'], [1933, 'Meurt pour la cause à Harbin']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: 'Yu Gwan-sun', realName: 'Yu Gwan-sun', hj: '柳寬順', title: 'Flamme d\'Aunae',
      era: 'Époque moderne', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: 'Yu Gwan-sun',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Élève de l\'Ewha Haktang', trueJob: 'Yu Gwan-sun, flamme du Mouvement du 1er mars',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: 'Vive l\'indépendance coréenne', desc: 'Rétablissement de l\'opinion publique et du moral +50 %, recrutement d\'armée de justice et de milice x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: 'Une jeune fille fougueuse portant le Taegukgi répand la volonté d\'indépendance sur les marchés de Hanyang et de Cheongju.',
      rumor: 'Sur les marchés de Cheongju et d\'Aunae est apparue une jeune fille qui émeut le cœur de milliers de personnes.',
      quote: 'Même si l\'on m\'arrache les ongles et me brise les jambes, cela se compare-t-il à la douleur de perdre mon pays !',
      cutsceneLine: 'Parmi les acclamations de « Manse » qui remplissent le marché d\'Aunae, une flamme indomptable embrase tout.',
      bio: 'Héroïne nationale qui, élève de l\'Ewha Haktang, rejoignit le Mouvement du 1er mars, mena la manifestation Manse au marché d\'Aunae dans sa ville natale de Cheonan et mourut à la prison de Seodaemun.',
      chron: [[1902, 'Naissance à Cheonan'], [1916, 'Entre à l\'Ewha Haktang'], [1919, 'Mène la manifestation Manse au marché d\'Aunae le 1er avril'], [1920, 'Meurt à la prison de Seodaemun']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: 'Kwon Ki-ok', realName: 'Kwon Ki-ok', hj: '權基玉', title: 'Première aviatrice de Corée',
      era: 'Époque moderne', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: 'Kwon Ki-ok',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Jeune militante de l\'indépendance · aviatrice', trueJob: 'Kwon Ki-ok, combattante de l\'indépendance du ciel',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: 'Armée de l\'indépendance du ciel', desc: 'Armée de l\'air et puissance de feu à distance +35 %, vision de reconnaissance x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: 'Une femme fougueuse dessine des plans d\'avion en contemplant le ciel de Pyongyang et de Hanyang.',
      rumor: 'À Pyongyang, il y a une audacieuse aviatrice qui clame qu\'elle pilotera elle-même un avion et frappera l\'ennemi depuis le ciel.',
      quote: 'En contemplant ma patrie depuis le ciel, je déploierai assurément les ailes de l\'indépendance !',
      cutsceneLine: 'Avec le rugissement des hélices et un foulard blanc qui flotte, la première aviatrice de Corée fend le ciel.',
      bio: 'Après avoir rejoint le Mouvement du 1er mars à Pyongyang, elle sortit diplômée de l\'école d\'aviation militaire du Yunnan en Chine, devint la première aviatrice de Corée et se consacra à l\'indépendance et à la fondation d\'une armée de l\'air.',
      chron: [[1901, 'Naissance à Pyongyang'], [1919, 'Rejoint le mouvement Manse de Pyongyang'], [1925, 'Diplômée de l\'école d\'aviation militaire du Yunnan, Chine'], [1988, 'Meurt']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: 'Ahn Jung-geun', realName: 'Ahn Jung-geun', hj: '安重根', title: 'Acte de justice de Harbin',
      era: 'Époque moderne', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: 'Ahn Jung-geun',
      cities: ['haeju', 'haesamwi'], disguiseJob: 'Jeune chasseur de Haeju', trueJob: 'Ahn Jung-geun, lieutenant général de l\'armée de justice coréenne',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'Coup de feu de Harbin', desc: 'Précision de tir d\'élite et à distance +40 %, taux de victoire en duel contre les généraux ennemis +30 %' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Un jeune chasseur, fusil de chasse à l\'épaule, portant la volonté de l\'armée de justice, se trouve au marché de Haeju.',
      rumor: 'On dit qu\'il y a à Haeju un jeune homme réputé pour ne jamais manquer sa cible. Il ne peut dormir tant il s\'inquiète pour la nation.',
      quote: 'Quand le cri de l\'indépendance coréenne atteindra le ciel, je danserai assurément et crierai « Manse ».',
      cutsceneLine: 'Dans le sifflement de la gare de Harbin, un bout de doigt inébranlable presse la détente de l\'histoire.',
      bio: 'Chef d\'armée de justice de Haeju, province de Hwanghae. Il dirigea l\'armée de justice coréenne dans le Primorié, abattit Ito Hirobumi à la gare de Harbin en 1909 et mourut à la prison de Lüshun, où il écrivit « De la paix en Orient ».',
      chron: [[1879, 'Naissance à Haeju'], [1907, 'Exil dans le Primorié ; activités dans l\'armée de justice'], [1909, 'Acte de justice à Harbin'], [1910, 'Meurt à la prison de Lüshun']]
    },
    {
      id: 'kimgu', n: 'Kim Gu', realName: 'Kim Gu', hj: '金九', title: 'Baekbeom · Président du gouvernement provisoire',
      era: 'Époque moderne', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: 'Kim Gu',
      cities: ['haeju', 'hanyang'], disguiseJob: 'Chef de district donghak de Haeju', trueJob: 'Kim Gu, président du gouvernement provisoire de Corée',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'Mon souhait', desc: 'Aucune perte de loyauté des vassaux, efficacité des sociétés secrètes et de l\'espionnage +40 %' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Un jeune homme réputé chef de district donghak rassemble des hommes valides à Haeju.',
      rumor: 'On dit que le chef du district de Palbong à Haeju commande des centaines d\'hommes à dix-neuf ans seulement. Son esprit est celui d\'un tigre.',
      quote: 'Mon premier souhait est l\'indépendance, mon deuxième est l\'indépendance, et mon troisième est l\'indépendance complète de notre nation.',
      cutsceneLine: 'La bannière donghak se lève sur les pentes de Haeju, et le long voyage de Baekbeom commence.',
      bio: 'Né à Haeju, province de Hwanghae. Après avoir été chef de district donghak, il se consacra à l\'indépendance, devint président du gouvernement provisoire de Corée et organisa l\'Organisation patriotique coréenne qui mena les actes de Yi Bong-chang et de Yun Bong-gil.',
      chron: [[1876, 'Naissance à Haeju'], [1894, 'Rejoint la révolution paysanne donghak (chef du district de Palbong)'], [1919, 'Rejoint le gouvernement provisoire à Shanghai'], [1931, 'Organise l\'Organisation patriotique coréenne'], [1940, 'Président du gouvernement provisoire']]
    },
    {
      id: 'yunbonggil', n: 'Yun Bong-gil', realName: 'Yun Bong-gil', hj: '尹奉吉', title: 'Maeheon · Acte de justice de Hongkou',
      era: 'Époque moderne', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: 'Yun Bong-gil',
      cities: ['hongju', 'hanyang'], disguiseJob: 'Instituteur d\'école du soir de Hongju', trueJob: 'Yun Bong-gil de l\'Organisation patriotique coréenne',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: 'Bombe de la boîte-repas', desc: 'Dégâts d\'embuscade et d\'explosifs +50 %, opinion publique des villes +20 grâce aux Lumières rurales' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: 'Un jeune homme apprend à lire aux paysans chaque soir à Hongju.',
      rumor: 'À Hongju, il y a un jeune homme qui a ouvert une école du soir pour apprendre à lire aux paysans. On dit que ses yeux ne sont pas des yeux ordinaires.',
      quote: 'Quand un homme quitte sa maison, il ne revient pas vivant.',
      cutsceneLine: 'Dans un parc plein de soleil de printemps, les pas d\'un jeune homme portant une gourde changent l\'histoire.',
      bio: 'Né à Yesan, province de Chungcheong. Il tint des écoles du soir et un mouvement d\'éveil paysan dans son pays, puis alla à Shanghai, rejoignit l\'Organisation patriotique coréenne et mourut pour la cause après l\'attentat du parc de Hongkou en 1932.',
      chron: [[1908, 'Naissance à Yesan'], [1926, 'Ouvre une école du soir ; éveil rural'], [1931, 'Rejoint l\'Organisation patriotique coréenne'], [1932, 'Acte du parc de Hongkou ; meurt pour la cause']]
    },
    {
      id: 'hongbeomdo', n: 'Hong Beom-do', realName: 'Hong Beom-do', hj: '洪範圖', title: 'Hong Beom-do volant · Général de Bongodong',
      era: 'Époque moderne', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: 'Hong Beom-do',
      cities: ['hoeryong', 'ganggye'], disguiseJob: 'Chasseur de montagne de Gapsan', trueJob: 'Hong Beom-do, commandant en chef de l\'armée coréenne de l\'indépendance',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: 'Bongodong · Cheongsanri', desc: 'Combat en montagne et en embuscade +40 %, recrutement de chasseurs (tireurs) x2' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: 'Un capitaine de chasseurs de montagne, dit capable d\'attraper même des tigres, rassemble des chasseurs dans les montagnes du nord.',
      rumor: 'Dans les collines de Gapsan et de Samsu, il y a un capitaine chasseur dit raccourcir les distances en marchant. Les Japonais tremblent rien qu\'à entendre son nom.',
      quote: 'Les montagnes sont de notre côté. Dans chaque vallée, les chasseurs attendent.',
      cutsceneLine: 'Des coups de feu résonnent dans la vallée de Bongodong, et l\'embuscade des chasseurs engloutit l\'ennemi.',
      bio: 'Chasseur de montagne de Pyongyang. Il leva une armée de justice de chasseurs à Gapsan et à Samsu et, comme commandant en chef de l\'armée coréenne de l\'indépendance, écrasa les Japonais à Bongodong en 1920 et combattit à Cheongsanri.',
      chron: [[1868, 'Naissance à Pyongyang'], [1907, 'Armée de justice des chasseurs de Gapsan et de Samsu'], [1920, 'Grande victoire à Bongodong · Bataille de Cheongsanri'], [1943, 'Meurt au Kazakhstan']]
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
    { id: 'syn_3gen', n: 'Réconciliation de trois générations', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: 'Opinion publique en hausse dans tous les domaines + administration et culture +20 %' },
    { id: 'syn_dad_son', n: 'Sang de fer et roi sage', members: ['taejong', 'sejong'], need: 2, desc: 'Vitesse de recherche +20 %, sécurité et impôts +20 %' },
    { id: 'syn_gyeyu', n: 'Expiation de Gyeyu', members: ['danjong', 'sejo'], need: 2, desc: 'La loyauté des deux figures reste toujours à 100' },
    { id: 'syn_hwangsan', n: 'Au-delà de Hwangsanbeol', members: ['gyebaek', 'kimyusin'], need: 2, desc: 'Attaque et défense en bataille +15 %' },
    { id: 'syn_north4', n: 'Quatre Rois célestes du Nord', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: 'Combat dans le Nord et en Mandchourie +30 %' },
    { id: 'syn_joseon4', n: 'Généraux invaincus de Joseon', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: 'Défense de siège et combat naval +25 %, plus de recrues de l\'armée de justice' },
    { id: 'syn_modern3', n: 'Modernisation avec 100 ans d\'avance', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: 'Temps de recherche des techniques modernes -25 %' },
    { id: 'syn_songak', n: 'Rêve de Taebong et de Goryeo', members: ['gungye', 'gongmin'], need: 2, desc: 'Efficacité du commerce et de l\'espionnage +30 %' },
    { id: 'syn_heroines', n: 'Héroïnes qui sauvèrent la nation', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: 'Opinion publique +25 dans tous les domaines, commerce et recrutement de l\'armée de justice +20 %' },
    { id: 'syn_indep', n: 'Étoile de l\'indépendance coréenne', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: 'Recrutement de l\'armée de justice x2, moral de bataille +25 %, espionnage +30 %' }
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
        id: 'allstar', n: 'Chronique des rois de Joseon', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: 'dès la partie 4 · Choisissez l\'un des 27 rois de Joseon, revenez à l\'année de son intronisation et gouvernez la nation en tant que ce roi.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: 'Chronique des Sauveurs', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: 'dès la partie 5 · 1894. Tous les héros de Corée, de Yi Sun-sin à Yu Gwan-sun, s’éveillent à la fois. Retrouve-les et défends la nation !'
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
      {"idx": 1, "label": "Cuirasse lamellaire de Goguryeo · bonnet à plumes", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "Jeune Grand Roi · casque ailé", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "Campagne du Nord en plaine enneigée · armure de fourrure", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "Lavis à l'encre · couronne à plumes", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "Empereur en cour · robe au dragon", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "Conquérant rugissant", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "Déguisement · chasseur du Nord", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "Armure de couronnement de face", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "Seigneur du champ de bataille", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "Roi archer au crépuscule", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: 'Portrait principal', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['Robe rouge de fonctionnaire', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['Tenue d\'érudit', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['Armure de général', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['Armure clouetée d\'officier militaire', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['Robe de moine', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['Jeogori et baji du peuple', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['Tenue d\'archer', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['Hanbok de noble dame', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', 'Jeogori jaune · jupe écarlate'], ['#c8e6c9', '#ad1457', 'Jeogori vert clair · jupe violette'], ['#ffffff', '#1a3a6e', 'Jeogori blanc · jupe bleu marine'],
    ['#f8bbd0', '#5d4037', 'Jeogori rose · jupe châtaigne'], ['#bbdefb', '#c2185b', 'Jeogori bleu ciel · jupe rose vif'], ['#ffe0b2', '#2e7d32', 'Jeogori abricot · jupe verte']];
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
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · couleur ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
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
    gwanggaeto: 'Basse profonde et majestueuse ; la voix de commandement d\'un Grand Roi fougueux', eulji: 'Ton calme, posé et digne de stratège', gyebaek: 'Guerrier solennel et résolu ; intonation grave et ferme',
    gungye: 'Première moitié folie tranchante et cris, seconde moitié sourire étrange et chuchoté', cheok: 'Général féroce, rude et jovial ; résolution puissante', taejong: 'Roi au sang de fer, froid et imposant ; charisme contenu',
    sejong: 'Voix chaleureuse et bienveillante mais ferme d\'un roi sage', danjong: 'Voix claire et fragile d\'un adolescent ; résolution qui éclôt après le chagrin',
    jeongjo: 'Roi réformateur jeune à d\'âge mûr, clair et décidé ; déclarations puissantes', yisunsin: 'Dignité inébranlable et contenue ; basse profonde et digne de confiance'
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
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === 'Époque moderne' ? 'f_modern' : 'f_common')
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
      const label = mode === 'start' ? 'Renaissance d\'une figure historique' : mode === 'awaken' ? 'Véritable identité éveillée' : 'Rencontre avec un héros du temps';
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
              <div class="th-perk">★ Atout unique : <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">Continuer ▶</button>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [Roi]' : ''} — ${h.title} · For${h.st.str}/Int${h.st.int}/Tac${h.st.tac}/Com${h.st.biz}/Fab${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ Jouer directement une figure historique</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? 'débloqué' : `${UNLOCK_RUN}+ parties`}</div>
            <label style="margin-bottom:6px">Choisir la figure jouable
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">Voyageur du temps moderne · héros par défaut</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>46 héros à la dérive dans le temps apparaissent aussi dans les époques normales · dont rumeurs de marché et rencontres forcées</span>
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
      + (o ? `<div class="th-outfit">Tenue décontractée 3D : ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · Tenue de combat : ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}+ parties)`, '') + ` (verrouillé — ${UNLOCK_RUN}+ parties)`; }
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
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}+ parties pour débloquer`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '+ parties</b></div>');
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
            L.push({ id, n: hp.n, job: hp.job, place: 'Marché · Lien à travers le temps', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            job: isReigning ? `${h.trueJob} (au pouvoir)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? 'Gyeongbokgung (salle du trône)' : 'Marché · Lien à travers le temps',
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
    if (G.news) G.news.push(`!${r.realN || r.n}, son cœur est conquis ; vous pouvez désormais l'engager comme vassal via 'Recruter un talent'.`);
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
  const kingRefusal = h => `${h.n}: "J'étais un roi qui gouvernait une nation. Je ne peux plus être le sujet de personne. ...Pourtant, si votre volonté ne change pas, demandez-le-moi à nouveau un autre jour."`;
  const kingAccept = h => `${h.n}: "J'ai refusé pendant deux mois, et pourtant votre volonté n'a pas fléchi. Fort bien — je dépose la couronne et prêterai ma force à votre voie."`;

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
          const c2 = await ask(`${h.n}(${h.title}) — vous l'avez cherché de nouveau.`,
            [left ? `Lui demander à nouveau de devenir votre vassal (${left} mois de refus restant(s))` : 'Lui demander à nouveau de devenir votre vassal', 'Abandonner'],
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
            `${h.n}: "${h.quote}"\nAyant révélé sa véritable identité, ${h.n}(${h.title}) demande ce que vous comptez faire.`,
            [KING_IDS.has(h.id) ? `Lui demander de devenir votre vassal (les rois refusent pendant plus de ${KING_REFUSE_MONTHS} mois)` : 'Lui demander d\'accomplir ensemble une grande œuvre (débloque le recrutement de vassal)', 'La prendre pour maître et lui demander conseil (stats +3 · renommée +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: "Fort bien ! Rendez-moi visite de nouveau dans une taverne ou via Recruter un talent. Je vous prêterai ma force."`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`[Rumeur de marché] ${pickH.rumor}`, 'hero_rumor'];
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
        `Un colporteur accourt du marché, essoufflé, et vous attrape par la manche.\n"Monsieur, attendez un instant ! En ce moment même, dans cette ${curCity.name} ville, une personne extraordinaire est apparue !\n『${hereUnfound.rumor}』\nIrez-vous la rencontrer vous-même ?"`,
        [`Aller la chercher tout de suite (${hereUnfound.disguiseJob} rencontre)`, 'Je la chercherai plus tard parmi les habitants de la ville'],
        { n: 'Colporteur du marché', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>Apparaît à : ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? 'Éveillé' : 'Découvert'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? 'Roi · Spécial' : 'Roi'} · ne peut être vassal</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>For${h.st.str} Int${h.st.int} Tac${h.st.tac} Cha${h.st.cha} Com${h.st.biz} Fab${h.st.cra}</small><small><b>Atout :</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>Voir la biographie · chronique</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`Codex biographique des figures (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', 'Tous'], ['king', 'Rois de Joseon'], ['hero', 'Princes · Généraux'], ['ancient', 'Trois Royaumes · Goryeo'], ['heroine', 'Héroïnes']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← Infos du personnage</button>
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
          btn.textContent = `★ Codex biographique (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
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