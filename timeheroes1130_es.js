/* timeheroes1130_es.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: 'Gwanggaeto el Grande', realName: 'Go Dam-deok', hj: '廣開土大王', title: 'Gran Rey Yeongnak',
      era: 'Goguryeo', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: 'Cazador de caballos del norte', trueJob: 'Gran Rey Yeongnak de Goguryeo',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: 'Formación de Caballería de Hierro', desc: 'Poder de combate de caballería +30%, velocidad de marcha al norte +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Corre el rumor de que un jinete gigante mira con furia al otro lado del río Amnok desde los mercados de Pyongyang y Hoeryong.',
      rumor: 'Ha aparecido cerca de Pyongyang y Hoeryong un gigante que expulsa a la caballería yurchen con un solo caballo. Sus ojos son los de un emperador.',
      quote: '¡Cómo es posible que las vastas tierras de Goguryeo se hayan reducido tanto! ¡Abramos Liaodong una vez más!',
      cutsceneLine: 'Atravesando mil años, el estandarte de Yeongnak ondea de nuevo en el viento del norte.',
      bio: '19.º rey de Goguryeo. Entronizado a los dieciocho años, sometió a Baekje, a los kitán, a los sushen y a los Yan Posteriores, rescató a Silla y reinó como hegemón del Noreste de Asia. Su pesar por morir a los treinta y nueve abrió una grieta en el tiempo, y descendió sobre el norte de Joseon.',
      chron: [[391, 'Entronizado como 19.º rey de Goguryeo, proclama la era Yeongnak'], [396, 'Somete 58 fortalezas y 700 aldeas de Baekje'], [400, 'Rescata a Silla y repele a los piratas wa'], [412, 'Fallece; se erige la Estela de Gwanggaeto']]
    },
    {
      id: 'eulji', n: 'Eulji Mundeok', realName: 'Eulji Mundeok', hj: '乙支文德', title: 'Estratega del Salsu',
      era: 'Goguryeo', reign: 'Batalla de Salsu de 612', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: 'Barquero del río Cheongcheon', trueJob: 'Gran Primer Ministro de Goguryeo',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: 'Táctica de inundación del Salsu', desc: 'Pérdidas enemigas en defensa y defensa de asedio +35%, oratoria diplomática +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Un extraño anciano barquero que recita poemas de cinco caracteres se aloja en el embarcadero del río Cheongcheon, en Anju.',
      rumor: 'Cuentan que el viejo barquero del embarcadero de Cheongcheon, en Anju, recita planes para aniquilar a un gran ejército con solo mirar la profundidad del río.',
      quote: 'Tu divina estrategia ha atravesado los cielos; ahora, conociendo la satisfacción, ¿por qué no retirarte?',
      cutsceneLine: 'Sobre las olas del Cheongcheon resuena el poema que engulló al ejército Sui hace mil años.',
      bio: 'Famoso general y ministro bajo el rey Yeongyang de Goguryeo. En 612 aplastó la invasión Sui de 1,13 millones de hombres con retiradas fingidas y la Batalla de Salsu. Mil años después se sienta de nuevo en el embarcadero de Cheongcheon, vigilando los movimientos del enemigo.',
      chron: [[612, 'Aplasta en el Salsu (río Cheongcheon) al destacamento Sui de 300 000 hombres de Yu Zhongwen'], [612, 'Escribe el poema al general Sui Yu Zhongwen']]
    },
    {
      id: 'gyebaek', n: 'Gyebaek', realName: 'Gyebaek', hj: '階伯', title: 'General jurado de Hwangsanbeol',
      era: 'Baekje', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: 'Maestro de artes marciales de Gongsanseong', trueJob: 'Gran General Dalsol de Baekje',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: 'Cinco Mil Juramentados', desc: 'Ataque aliado +40% en inferioridad numérica, inmune a la pérdida de moral' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: 'Un maestro taciturno del dojo de Gongju pule una espada manchada de sangre cada noche.',
      rumor: 'En el dojo del yamen de Gongju hay un espadachín que pelea cada combate como si le fuera la vida. Parece tener una historia profunda.',
      quote: 'En esta vida no lucharé para morir, sino para vivir y proteger al pueblo.',
      cutsceneLine: 'Dándole la espalda al rojo atardecer de Hwangsanbeol, el último general jurado de Baekje desenvaina de nuevo su espada.',
      bio: 'Dalsol de Baekje bajo el rey Uija. En 660, con 5000 hombres jurados, rechazó cuatro veces a los 50 000 soldados de Silla de Kim Yu-sin en Hwangsanbeol, luchando hasta el final. Guerrero indomable que descendió a orillas del río Geum cargando con el dolor de un reino caído.',
      chron: [[660, 'Dirige a 5000 hombres jurados, gana 4 batallas en Hwangsanbeol y cae gloriosamente']]
    },
    {
      id: 'kimyusin', n: 'Kim Yu-sin', realName: 'Kim Yu-sin', hj: '金庾信', title: 'Gran Rey Heungmu',
      era: 'Silla', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: 'Gran maestro del dojo de Gyeongju', trueJob: 'Gran Gakgan de Silla',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: 'Yonghwa Hyangdo', desc: 'Entrenamiento de unidades +5 automático cada mes, éxito en alianzas diplomáticas +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: 'Un digno general anciano enseña la disciplina de los Hwarang en la academia y el dojo de Gyeongju.',
      rumor: 'En Gyeongju ha aparecido un viejo general cuya esgrima podría partir las rocas de Danseoksan. Los jóvenes guerreros acuden a él como nubes.',
      quote: 'Para lograr una gran obra, primero hay que cortar los propios deseos. La ley militar es la columna vertebral de la nación.',
      cutsceneLine: 'Mientras resuena la espada de Danseoksan, avanza el general de Silla que unió los Tres Reinos.',
      bio: 'Famoso general que llevó a los Hwarang Yonghwa Hyangdo a la victoria en Hwangsanbeol, la fortaleza de Maeso y Gibeolpo, completando la unificación de los Tres Reinos. Honrado póstumamente como Gran Rey Heungmu, busca restaurar la disciplina de una Joseon vacilante.',
      chron: [[609, 'Se convierte en Hwarang a los 15 años y forma el Yonghwa Hyangdo'], [660, 'Victoria en la Batalla de Hwangsanbeol'], [668, 'Conquista Goguryeo y lidera la unificación de los Tres Reinos'], [673, 'Fallece; honrado póstumamente como Gran Rey Heungmu']]
    },
    {
      id: 'gungye', n: 'Gungye', realName: 'Gungye', hj: '弓裔', title: 'Buda Maitreya · Señor de Taebong',
      era: 'Taebong', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: 'Monje tuerto de la montaña (taoísta)', trueJob: 'Maitreya, Señor de Taebong',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: 'Lectura de la Mente Gwansim', desc: 'Espionaje e inteligencia +40%, detección temprana de fraudes y conspiraciones de rebelión' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: 'Un monje con un parche dorado que ve el interior de las personas se aloja en una taberna de Chuncheon o Gaeseong.',
      rumor: 'En el mercado de Chuncheon hay un monje tuerto; con una sola mirada suya, los funcionarios corruptos confiesan sus crímenes. Un asunto extraño.',
      quote: '¡Quién ha tosido! ...Pero en tus ojos no hay mentira.',
      cutsceneLine: 'Tras el parche dorado destella la mirada de Maitreya que ve a través de toda mentira bajo el cielo.',
      bio: 'Hijo desechado de la casa real de Silla que fundó Goguryeo Posterior (Taebong). Inauguró una era turbulenta con brillante oratoria y reformas, pero su locura tardía hizo que Wang Geon lo derrocara. Tras cruzar el tiempo, que sea salvador o tirano depende de su señor.',
      chron: [[901, 'Funda Goguryeo Posterior'], [904, 'Cambia el nombre del estado a Majin y traslada la capital a Cheorwon'], [911, 'Cambia el nombre del estado a Taebong'], [918, 'Derrocado por el golpe de Wang Geon y muere']]
    },
    {
      id: 'ganggamchan', n: 'Gang Gam-chan', realName: 'Gang Gam-chan', hj: '姜邯贊', title: 'Encarnación de la Estrella Literaria',
      era: 'Goryeo', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: 'Fisonomista de Nakseongdae · viejo maestro de aldea', trueJob: 'Comandante Supremo de Goryeo',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: 'Tormenta de Gwiju', desc: 'Investigación +25%, pérdidas aliadas en lluvia y defensa de asedio -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: 'Un viejo maestro pequeño pero erudito, conocedor del cielo nocturno y del arte de la guerra, vive en una academia de Hanyang o Uiju.',
      rumor: 'El pequeño viejo maestro de la academia de Hanyang predijo un aguacero tres días antes solo por el viento. No es un erudito común.',
      quote: 'Un general debe leer los vientos del cielo y los cauces de la tierra antes que su espada.',
      cutsceneLine: 'Mientras la Estrella Literaria cae del cielo nocturno, sonríe el viejo ministro que derrotó a cien mil kitán.',
      bio: 'Famoso ministro y general de Goryeo, llamado la encarnación de la Estrella Literaria. Pasados los setenta marchó como comandante supremo y aniquiló a los 100 000 soldados kitán de Xiao Paiya en la Batalla de Gwiju en 1019.',
      chron: [[983, 'Queda primero en el examen civil'], [1018, 'Nombrado comandante de campo del Noroeste'], [1019, 'Táctica de inundación en Heunghwajin y gran victoria en Gwiju'], [1031, 'Muere a los 84 años']]
    },
    {
      id: 'cheok', n: 'Cheok Jun-gyeong', realName: 'Cheok Jun-gyeong', hj: '拓俊京', title: 'Santo de la Espada de Goryeo',
      era: 'Goryeo', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: 'Cazador de tigres de Hamheung', trueJob: 'Oficial militar del noreste de Goryeo',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: 'Grito de Guerra Solitario', desc: 'Tasa de victoria en duelos +40%, velocidad de brecha en muros en asedios x2' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: 'Un cazador de fuerza monstruosa que abate a la caballería yurchen con las manos desnudas ronda los cotos de caza de Hamheung y Gyeongseong.',
      rumor: 'Dicen que en los cotos de Hamheung vive un espadachín loco que descuartiza a tigres e incursores yurchen por igual, él solo.',
      quote: 'No necesito la dulzura del poder. ¡Solo señálame la puerta enemiga que debo derribar!',
      cutsceneLine: 'Una sola espada salta el muro y parte el corazón de las filas enemigas.',
      bio: 'Legendario santo de la espada de mediados de Goryeo que se unió a Yun Gwan en la fundación de las Nueve Fortalezas del Noreste, cargando solo contra las líneas enemigas para abrir las puertas en Yeongju y Gilju. Tras la agitación política y el exilio, regresa como un guerrero puro.',
      chron: [[1107, 'Sirve como teniente en el Byeolmuban de Yun Gwan en la campaña yurchen'], [1108, 'Irrumpe solo en las fortalezas de Yeongju y Gilju'], [1126, 'Sofoca la revuelta de Yi Ja-gyeom y luego cae del poder']]
    },
    {
      id: 'gongmin', n: 'Rey Gongmin', realName: 'Wang Jeon', hj: '恭愍王', title: 'Reformador antiYuan · Pintor genial',
      era: 'Goryeo', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: 'Pintor recluso de Gaeseong', trueJob: '31.º rey de Goryeo',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: 'Cacería en las Montañas Celestiales', desc: 'Investigación de cultura y artes +35%, penalización por rechazar exigencias extranjeras reducida a la mitad' },
      synergy: ['gungye'], unlockFr: 30,
      hint: 'En las ruinas de Manwoldae, en Gaeseong, un pintor noble llora mientras pinta el retrato de su reina.',
      rumor: 'En el mercado de Gaeseong hay un joven señor cuyo único pincel hace cobrar vida a montañas y ríos. No es un pintor común.',
      quote: 'Rompí las cadenas Yuan y recuperé el norte... esta vez llevaré la reforma independiente hasta el final.',
      cutsceneLine: 'Entre la bruma del color del celadón de Goryeo aparece el rey reformador, con un pincel y el espíritu de la independencia.',
      bio: '31.º rey de Goryeo. Purgó a la facción proyuan, retomó por la fuerza la Comandancia de Ssangseong y fue un dotado pintor y calígrafo. Sus reformas flaquearon tras la muerte de la princesa Noguk; en la Gaeseong de Joseon las sueña de nuevo.',
      chron: [[1351, 'Entronizado como 31.º rey de Goryeo'], [1356, 'Purga a Gi Cheol y retoma la Comandancia de Ssangseong'], [1366, 'Establece la Dirección de Reforma de Tierras y Esclavos'], [1374, 'Asesinado']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: 'Príncipe Heredero Sado', realName: 'Yi Seon', hj: '思悼世子', title: 'Príncipe Guerrero Desventurado',
      era: 'Joseon', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: 'Instructor de artes marciales enmascarado', trueJob: 'Príncipe Heredero Jangheon de Joseon',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: 'Dieciocho Artes Marciales', desc: 'Ataque de unidades cuerpo a cuerpo +25%, eficacia del entrenamiento marcial x2' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: 'Un guerrero enmascarado que blande una espada de madera aparece cada noche en un dojo de Hanyang o Suwon.',
      rumor: 'En el dojo de Suwon, un hombre enmascarado practica cada noche las dieciocho artes marciales de Joseon. Tiene ojos tristes.',
      quote: '¡Se acabó la oscuridad del arcón de arroz! Con mi espada y mi espíritu guardaré el mundo con el que soñó mi hijo San.',
      cutsceneLine: 'Más allá del arcón de arroz roto, el espíritu de espada reprimido del príncipe guerrero parte el cielo nocturno.',
      bio: 'Hijo de Yeongjo y padre de Jeongjo. Dotado para las artes marciales y las artes, murió en un arcón de arroz en el Incidente Imo entre luchas de facciones y el conflicto con su padre. Al cruzar el tiempo, ha recuperado su espíritu guerrero.',
      chron: [[1735, 'Nace'], [1749, 'Comienza la regencia'], [1762, 'Muere a los 28 años en el Incidente Imo']]
    },
    {
      id: 'sohyeon', n: 'Príncipe Heredero Sohyeon', realName: 'Yi Wang', hj: '昭顯世子', title: 'Príncipe Reformista Desventurado',
      era: 'Joseon', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: 'Intérprete del saber occidental · comerciante de Pekín', trueJob: 'Príncipe Heredero Sohyeon de Joseon',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'Globo Celeste de Adam Schall', desc: 'Beneficio del comercio de ultramar +35%, tiempo de investigación de tecnología occidental y moderna -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: 'Un joven intérprete con libros de astronomía occidental y un mapa del mundo frecuenta los mercados de Uiju y Hanyang.',
      rumor: 'En el mercado de Uiju hay un intérprete que aprendió astronomía de un sacerdote occidental en Pekín. Su olfato para los negocios también es genial.',
      quote: '¡No es momento de maldecirlos como bárbaros! ¡Con la ciencia occidental debemos adelantar a Joseon 100 años!',
      cutsceneLine: 'Mientras gira el globo celeste de latón, la puerta cerrada de la reforma de Joseon se abre de nuevo.',
      bio: 'Hijo mayor de Injo. Como rehén en Shenyang tras la invasión Qing, dirigió una gran granja para liberar a los cautivos de Joseon y aprendió ciencia occidental del padre Adam Schall. Cargando con el dolor de su misteriosa muerte poco después de volver a casa, se une al viajero del tiempo.',
      chron: [[1612, 'Nace'], [1637, 'Comienza su vida como rehén en Shenyang tras la invasión Qing'], [1644, 'Conoce a Adam Schall en Pekín'], [1645, 'Muere de repente dos meses después de volver a casa']]
    },
    {
      id: 'yisunsin', n: 'Yi Sun-sin', realName: 'Yi Sun-sin', hj: '李舜臣', title: 'Lord Chungmu · Dios de la guerra del mar',
      era: 'Joseon', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: 'Yi Sun-sin',
      cities: ['suncheon', 'naju'], disguiseJob: 'Comandante naval de Jeolla Izquierdo · maestro carpintero de astillero', trueJob: 'Comandante Naval de las Tres Provincias',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: 'Formación Ala de Grulla · Barco Tortuga', desc: 'Poder de combate naval +50%, costo de construcción de buques -30%, consumo de provisiones -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un comandante íntegro que inspecciona planos de barcos tortuga se aloja en el embarcadero y el yamen de Suncheon.',
      rumor: 'Un comandante construye un extraño buque de guerra blindado en el puerto de Suncheon. El pueblo lo sigue como si fuera el cielo mismo.',
      quote: 'Este servidor aún tiene doce naves. Quienes buscan la muerte vivirán; quienes buscan la vida morirán.',
      cutsceneLine: 'Los tambores resuenan sobre una flota extendida como alas de grulla, surcando las olas bravas del Mar del Sur.',
      bio: 'Héroe santo de la Guerra Imjin que dejó la leyenda de 23 victorias en 23 batallas. Destruyó a la armada japonesa en Okpo, Hansando, Myeongnyang y Noryang para salvar la nación, logrando una defensa autosuficiente con barcos tortuga y granjas militares.',
      chron: [[1545, 'Nace en Hanyang'], [1591, 'Nombrado Comandante Naval de Jeolla Izquierdo'], [1592, 'Grandes victorias en Okpo y Hansando'], [1597, 'Gran victoria en Myeongnyang con 13 naves'], [1598, 'Muere en la Batalla de Noryang']]
    },
    {
      id: 'nami', n: 'Nam I', realName: 'Nam I', hj: '南怡', title: 'Joven General de Baekdusan',
      era: 'Joseon', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: 'Joven oficial del norte', trueJob: 'Ministro de Guerra de Joseon',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: 'Espíritu del Canto de la Campaña del Norte', desc: 'Ataque de combate en el norte y Manchuria +30%, recompensas por sofocar rebeliones x1,5' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'En las tabernas de Gyeongseong y Hoeryong se encuentra a un joven guerrero fogoso que recita poemas de Baekdusan.',
      rumor: 'En una taberna de Hoeryong apareció un joven general de veintiséis años que abatió a decenas de yurchen de una vez y luego recitó poesía.',
      quote: '¡Desgastaré las piedras de Baekdusan afilando mi espada y secaré el río Duman abrevando mis caballos!',
      cutsceneLine: 'En el viento del norte destella la espada larga del joven general que lleva el espíritu de Baekdusan.',
      bio: 'General genio que quedó primero en el examen militar a los diecisiete y fue Ministro de Guerra a los veintiséis, sofocando la revuelta de Yi Si-ae y a los yurchen de Jianzhou. Liberado del dolor de morir a los veintiocho por la falsa acusación de Yu Ja-gwang, se dirige de nuevo al norte.',
      chron: [[1441, 'Nace'], [1457, 'Queda primero en el examen militar a los 17 años'], [1467, 'Sofoca la revuelta de Yi Si-ae y a los yurchen de Jianzhou'], [1468, 'Ejecutado a los 28 años por una falsa acusación de traición']]
    },
    {
      id: 'kimdeokryeong', n: 'Kim Deok-ryeong', realName: 'Kim Deok-ryeong', hj: '金德齡', title: 'Lord Chungjang · Teniente de Mudeungsan',
      era: 'Joseon', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: 'Cazador de tigres de Mudeungsan', trueJob: 'Líder del ejército justiciero de Honam, Chungyongjang',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: 'Teniente de la Aldea de Seokjeo', desc: 'Costo de reclutamiento del ejército justiciero -40% · reclutas +50%, combate en montaña +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un joven de fuerza monstruosa que atrapa tigres de montaña con las manos desnudas vive en los cotos de caza de Gwangju.',
      rumor: 'En el Mudeungsan de Gwangju hay un cazador de tigres que blande una maza de hierro de cien geun como un bastón. Los japoneses tiemblan solo con oír su nombre.',
      quote: '¡Aunque la corte dude de mí, cuando el pueblo llama yo simplemente corro! ¡Ejércitos justicieros de Honam, seguidme!',
      cutsceneLine: 'Con un rugido que resuena por los valles de Mudeungsan, desciende el líder alado del ejército justiciero.',
      bio: 'Legendario líder del ejército justiciero del Mudeungsan de Gwangju. Sus artes marciales sobrenaturales helaron a los japoneses, pero murió en prisión a los veintinueve, falsamente implicado en la revuelta de Yi Mong-hak.',
      chron: [[1567, 'Nace en Gwangju'], [1593, 'Levanta un ejército justiciero; Seonjo le concede el título de Chungyongjang'], [1596, 'Encarcelado por falsos cargos y muere en prisión']]
    },
    {
      id: 'imkyeongeop', n: 'Im Gyeong-eop', realName: 'Im Gyeong-eop', hj: '林慶業', title: 'Lord Chungmin · Tigre de Baengmasanseong',
      era: 'Joseon', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: 'Im Gyeong-eop',
      cities: ['uiju', 'ganggye'], disguiseJob: 'Magistrado de Uiju · capitán de la guardia del noroeste', trueJob: 'Defensor de Baengmasanseong',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: 'Muralla de Hierro de Baengmasanseong', desc: 'Defensa de asedio +45%, poder de combate contra Qing y yurchen +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: 'Un general robusto vigila el norte desde el yamen y las murallas de Uiju.',
      rumor: 'Dicen que ni cien mil soldados Qing se atrevieron a atacar y dieron media vuelta ante el general Im de Baengmasanseong, en Uiju.',
      quote: '¡Mientras yo respire, ni un solo soldado enemigo cruzará esta puerta!',
      cutsceneLine: 'En el viento cortante del Amnok se yergue el guardián de Baengmasanseong, a quien incluso el ejército Qing evitaba.',
      bio: 'Famoso general que defendió Baengmasanseong, en Uiju, con tanta firmeza durante la invasión Qing que el ejército Qing tuvo que rodearlo. Nunca se inclinó ni ante Hong Taiji, pero tras volver a casa murió en prisión por la calumnia de Kim Ja-jeom.',
      chron: [[1594, 'Nace en Chungju'], [1633, 'Construye Baengmasanseong en Uiju'], [1636, 'Defiende Baengmasanseong durante la invasión Qing'], [1646, 'Muere en prisión por una calumnia']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: 'Taejo Yi Seong-gye', realName: 'Yi Seong-gye', hj: '太祖', title: 'Arquero Divino, Fundador de Joseon',
      era: 'Joseon', reign: '1392~1398', roleType: 'drifter_king', kingName: 'Taejo',
      cities: ['hamheung', 'jeonju'], disguiseJob: 'Maestro arquero cazador de Hamheung', trueJob: 'Taejo, 1.er rey de Joseon',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: 'Arquero Divino que Nunca Falla', desc: 'Combate de arqueros y caballería +30%, bono de victoria contra piratas wa y yurchen' },
      synergy: ['taejong'], unlockFr: 30,
      hint: 'Un maestro arquero de cabello blanco que atraviesa piñas a cien pasos vive en los cotos de caza de Hamheung.',
      rumor: 'Ha aparecido en Hamheung un viejo general que puede cortar la correa del yelmo de un capitán de incursores con una sola flecha.',
      quote: 'Si el corazón vacila al tensar el arco, la nación también vacila. ¿Abrirás una nueva era?',
      cutsceneLine: 'El arquero divino de Hwangsan, el monarca fundador que abrió Joseon, tensa la cuerda de su arco.',
      bio: '1.er rey que derrotó a los Turbantes Rojos, a los piratas wa y a los yurchen a finales de Goryeo y fundó Joseon tras la retirada de Wihwado.',
      chron: [[1380, 'Gran victoria en Hwangsan'], [1388, 'Retirada de Wihwado'], [1392, 'Funda Joseon']]
    },
    {
      id: 'jeongjong', n: 'Jeongjong', realName: 'Yi Bang-gwa', hj: '定宗', title: 'Rey Audaz del Gyeokgu',
      era: 'Joseon', reign: '1398~1400', roleType: 'drifter_king', kingName: 'Jeongjong',
      cities: ['gaeseong'], disguiseJob: 'Instructor de gyeokgu de Gaeseong', trueJob: 'Jeongjong, 2.º rey de Joseon',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'Mediación Flexible', desc: 'Evita la pérdida de lealtad de los vasallos, velocidad de entrenamiento de caballería +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: 'Un guerrero jovial que disfruta jugar al gyeokgu a caballo se aloja en un patio de Gaeseong.',
      rumor: 'En Gaeseong hay un noble jovial que juega al gyeokgu como un demonio y hace reír a todos.',
      quote: 'Cegado por el poder, uno pierde incluso a sus hermanos. Dando un paso atrás, el mundo entero está en calma.',
      cutsceneLine: 'Esquivando la tormenta de sangre, el 2.º rey que eligió la paz de Gaeseong ríe de buena gana.',
      bio: 'Feroz general que se distinguió contra los piratas wa, cedió el trono a su hermano Taejong tras la Lucha de los Príncipes y vivió sus días como el 2.º rey.',
      chron: [[1398, 'Entronizado como 2.º rey de Joseon'], [1399, 'Traslada la capital de vuelta a Gaegyeong'], [1400, 'Abdica en favor de Taejong']]
    },
    {
      id: 'taejong', n: 'Taejong Yi Bang-won', realName: 'Yi Bang-won', hj: '太宗', title: 'Rey de Sangre de Hierro',
      era: 'Joseon', reign: '1400~1418', roleType: 'drifter_king', kingName: 'Taejong',
      cities: ['hanyang', 'gaeseong'], disguiseJob: 'Espadachín de sangre de hierro · intrigante tras bambalinas', trueJob: 'Taejong, 3.er rey de Joseon',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: 'Autoridad Real de Sangre de Hierro', desc: 'Sofocar rebeldes y clanes poderosos +40%, eficiencia de recaudación de impuestos +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: 'Un intrigante de mirada gélida bebe en una taberna cerca de Seonjukgyo, en Gaeseong, o en Hanyang.',
      rumor: 'En una taberna de Gaeseong, un hombre que recitaba "¿Qué importa que sea así o asá?" congeló a tres funcionarios corruptos con una sola palabra.',
      quote: 'Cargaré con toda la infamia y la sangre. ¡Tú solo abre una era de paz!',
      cutsceneLine: 'Yi Bang-won, el rey de sangre de hierro que cargó solo con el peso de una corona manchada de sangre, abre los ojos.',
      bio: '3.er rey que, a través de dos Luchas de los Príncipes, abolió los ejércitos privados, instauró el gobierno directo de los Seis Ministerios y el sistema hopae, estableciendo el marco de 500 años de gobierno de Joseon.',
      chron: [[1400, 'Entronizado como 3.er rey de Joseon'], [1401, 'Instala el tambor de peticiones Sinmungo'], [1413, 'Implementa el sistema de placas de identidad hopae'], [1418, 'Abdica en favor de Sejong']]
    },
    {
      id: 'sejong', n: 'Sejong el Grande', realName: 'Yi Do', hj: '世宗大王', title: 'Rey Sabio del Este',
      era: 'Joseon', reign: '1418~1450', roleType: 'drifter_king', kingName: 'Sejong',
      cities: ['hanyang'], disguiseJob: 'Gran erudito confuciano retirado en el Salón de los Sabios', trueJob: 'Sejong, 4.º rey de Joseon',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: 'Salón de los Sabios y Hunminjeongeum', desc: 'Velocidad de investigación en todos los campos +40%, la educación y la opinión pública de la ciudad aumentan cada mes' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: 'Un gentil gran erudito investiga nuevas letras e instrumentos astronómicos en la academia y los talleres de Hanyang.',
      rumor: 'Dicen que un erudito asombroso de la academia de Hanyang debate ciencia toda la noche de igual a igual incluso con un artesano de origen esclavo.',
      quote: 'No importa de dónde venga tu saber. Si puede salvar a gente hambrienta y analfabeta, trabajemos juntos.',
      cutsceneLine: 'Bajo las lámparas que nunca se apagan del Salón de los Sabios, sonríe el rey sabio que abrió la luz de las veintiocho letras.',
      bio: '4.º rey que condujo la mayor edad de oro de Joseon con la creación del Hunminjeongeum, innovaciones científicas como el pluviómetro y el reloj de agua, y los Cuatro Condados y Seis Guarniciones. Débil con las armas pero sin igual en intelecto, encanto, artesanía y comercio.',
      chron: [[1418, 'Entronizado como 4.º rey'], [1434, 'Completa el reloj de agua Jagyeongnu y los tipos Gabinja'], [1443, 'Crea el Hunminjeongeum'], [1446, 'Promulga el Hunminjeongeum']]
    },
    {
      id: 'munjong', n: 'Munjong', realName: 'Yi Hyang', hj: '文宗', title: 'Diseñador del Hwacha',
      era: 'Joseon', reign: '1450~1452', roleType: 'drifter_king', kingName: 'Munjong',
      cities: ['hanyang'], disguiseJob: 'Artesano diseñador de hwacha de Hanyang', trueJob: 'Munjong, 5.º rey de Joseon',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: 'Hwacha de Munjong', desc: 'Eficiencia de fabricación del taller +35%, poder de cañones y hwacha +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: 'Un delicado artesano tose mientras dibuja planos de hwacha en un taller de Hanyang.',
      rumor: 'En un taller de Hanyang hay un erudito enfermizo diseñando un carro que dispara cien flechas a la vez.',
      quote: 'Mientras mi cuerpo lo permita, diseñaré un escudo para proteger al pueblo y a mi hijo.',
      cutsceneLine: 'Sobre un plano de hwacha finamente dibujado brilla el intelecto del 5.º rey, breve pero brillante.',
      bio: 'Hijo mayor de Sejong, monarca genio que lideró el desarrollo del pluviómetro y del hwacha de Munjong y compiló el Dongguk Byeonggam, pero murió joven por su frágil salud.',
      chron: [[1442, 'Lidera la invención del pluviómetro como príncipe heredero'], [1450, 'Entronizado como 5.º rey'], [1451, 'Construye el hwacha y completa la Historia de Goryeo']]
    },
    {
      id: 'danjong', n: 'Danjong', realName: 'Yi Hong-wi', hj: '端宗', title: 'Joven Rey Desventurado',
      era: 'Joseon', reign: '1452~1455', roleType: 'prince', kingName: 'Danjong',
      cities: ['wonju'], disguiseJob: 'Joven erudito de Cheongnyeongpo', trueJob: 'Danjong, 6.º rey de Joseon',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: 'Alma Pura de Cheongnyeongpo', desc: 'Recuperación de opinión pública +50%, lealtad de vasallos +3 al mes, evita rebeliones' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: 'En noches de luna, un joven erudito toca la flauta y recita poemas del cuco en la orilla del río en Wonju.',
      rumor: 'A orillas del río de Wonju, un joven señor de unos diecisiete años recita poemas lastimeros, y todo el que lo oye llora.',
      quote: 'Esta vez no seré marioneta de nadie y viviré con orgullo junto al pueblo.',
      cutsceneLine: 'De la bruma iluminada por la luna de Cheongnyeongpo sale el joven rey de ojos claros.',
      bio: '6.º rey, entronizado a los doce años, que perdió el trono ante su tío Sejo en el Golpe Gyeyu y recibió veneno a los diecisiete en Yeongwol.',
      chron: [[1452, 'Entronizado a los 12 años como 6.º rey'], [1453, 'Golpe Gyeyu'], [1455, 'Cede el trono como rey retirado'], [1457, 'Ejecutado con veneno en Cheongnyeongpo, Yeongwol']]
    },
    {
      id: 'sejo', n: 'Sejo', realName: 'Yi Yu', hj: '世祖', title: 'Gran Príncipe Suyang · Rey de Puño de Hierro',
      era: 'Joseon', reign: '1455~1468', roleType: 'drifter_king', kingName: 'Sejo',
      cities: ['chungju', 'hanyang'], disguiseJob: 'Guerrero en peregrinación a un templo', trueJob: 'Sejo, 7.º rey de Joseon',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: 'Ley Jikjeon y Gobierno Directo', desc: 'Velocidad de entrenamiento militar y reclutamiento +25%, gobierno central más fuerte' },
      synergy: ['danjong'], unlockFr: 30,
      hint: 'Un imponente guerrero viaja entre los templos de montaña y las tabernas de Chungju, ordenando textos militares.',
      rumor: 'Un hombre cubierto de cicatrices se aloja en un templo de montaña de Chungju, pero emana el aire de quien podría comandar a decenas de generales.',
      quote: '¿Tengo cara de rey? ...No, por ahora solo construiré contigo la ley y la disciplina militar.',
      cutsceneLine: 'El Gran Príncipe Suyang, que se alzó sobre la tormenta de sangre de Gyeyu, aparece con pesado arrepentimiento y ambición.',
      bio: '7.º rey que tomó el trono mediante el Golpe Gyeyu y construyó un fuerte poder real restaurando el gobierno directo de los Seis Ministerios, promulgando la Ley Jikjeon e iniciando el Gyeongguk Daejeon.',
      chron: [[1453, 'Golpe Gyeyu'], [1455, 'Entronizado como 7.º rey'], [1460, 'Comienza la compilación del Gyeongguk Daejeon'], [1467, 'Sofoca la revuelta de Yi Si-ae']]
    },
    {
      id: 'yejong', n: 'Yejong', realName: 'Yi Hwang', hj: '睿宗', title: 'Joven Rey de Catorce Meses',
      era: 'Joseon', reign: '1468~1469', roleType: 'drifter_king', kingName: 'Yejong',
      cities: ['hanyang'], disguiseJob: 'Corrector del código de leyes de Hanyang', trueJob: 'Yejong, 8.º rey de Joseon',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: 'Reforma del Código de Leyes', desc: 'Costo de mantenimiento de seguridad y orden de la ciudad -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: 'Un joven erudito corrige toda la noche los artículos del Gyeongguk Daejeon en una academia de Hanyang.',
      rumor: 'En la academia de Hanyang hay un joven funcionario que se angustia toda la noche por el caso del general Nam I mientras revisa el código de leyes.',
      quote: 'Enmendaré las manchas de mi breve reinado y no dejaré que ningún súbdito leal sea agraviado.',
      cutsceneLine: 'Al pasar la última página del Gyeongguk Daejeon, el joven 8.º rey templa su determinación.',
      bio: '8.º rey que murió a los veinte años tras solo catorce meses en el trono, con el Gyeongguk Daejeon casi completo.',
      chron: [[1468, 'Entronizado como 8.º rey'], [1469, 'Muere justo antes de completarse el Gyeongguk Daejeon']]
    },
    {
      id: 'seongjong', n: 'Seongjong', realName: 'Yi Hyeol', hj: '成宗', title: 'Quien completó el Gyeongguk Daejeon',
      era: 'Joseon', reign: '1469~1494', roleType: 'drifter_king', kingName: 'Seongjong',
      cities: ['hanyang'], disguiseJob: 'Gran erudito del Hongmungwan', trueJob: 'Seongjong, 9.º rey de Joseon',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: 'Promulgación del Gyeongguk Daejeon', desc: 'Eficiencia de desarrollo interno en todas las ciudades +25%, la educación aumenta' },
      synergy: [], unlockFr: 25,
      hint: 'Un erudito pulcro discute códigos de leyes e imprenta en la academia y el yamen de Hanyang.',
      rumor: 'Ha aparecido cerca del Hongmungwan de Hanyang un joven gran erudito versado en leyes y estudios.',
      quote: 'Solo cuando la ley se mantiene recta y los eruditos hablan con verdad, una nación dura cien años.',
      cutsceneLine: 'Sosteniendo el Gyeongguk Daejeon, la columna vertebral del gobierno de Joseon, avanza el sabio rey de la consolidación.',
      bio: '9.º rey que por fin promulgó el Gyeongguk Daejeon y completó las instituciones y la cultura de Joseon fundando el Hongmungwan y empleando a los Sarim.',
      chron: [[1469, 'Entronizado como 9.º rey'], [1485, 'Promulgación final del Gyeongguk Daejeon']]
    },
    {
      id: 'yeonsan', n: 'Yeonsangun', realName: 'Yi Yung', hj: '燕山君', title: 'Bohemio Loco',
      era: 'Joseon', reign: '1494~1506', roleType: 'drifter_king', kingName: 'Yeonsangun',
      cities: ['ganghwa'], disguiseJob: 'Bohemio loco de la isla de Ganghwa', trueJob: 'Yeonsangun, 10.º rey de Joseon',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: 'Jolgorio Prohibido', desc: 'Ingresos de teatro y cultura +40%, bono de intimidación del hampa' },
      synergy: [], unlockFr: 30,
      hint: 'Un hombre inclina una copa de vino tinto y recita apasionados poemas en una taberna de la isla de Ganghwa.',
      rumor: 'En una taberna de Ganghwa hay un joven señor que escribe poesía asombrosa pero vuelca la mesa cuando se le agria el humor.',
      quote: 'Convertí al mundo entero en mi enemigo tratando de vengar las lágrimas de sangre de mi madre... ¿No me abandonarás?',
      cutsceneLine: 'Entre pétalos rojos que se dispersan y versos locos, se revela el trágico tirano.',
      bio: '10.º rey, depuesto en la Restauración Jungjong tras las purgas Muo y Gapja y su tiranía. Dotado para el arte y la poesía, se desbocó por profundas heridas.',
      chron: [[1494, 'Entronizado como 10.º rey'], [1498, 'Purga de Letrados Muo'], [1504, 'Purga de Letrados Gapja'], [1506, 'Depuesto en la Restauración Jungjong']]
    },
    {
      id: 'jungjong', n: 'Jungjong', realName: 'Yi Yeok', hj: '中宗', title: 'Rey Reformista Angustiado',
      era: 'Joseon', reign: '1506~1544', roleType: 'drifter_king', kingName: 'Jungjong',
      cities: ['hanyang'], disguiseJob: 'Funcionario moderado de Hanyang', trueJob: 'Jungjong, 11.º rey de Joseon',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: 'Recomendación Hyeollyanggwa', desc: 'Aparición de talentos sobresalientes y éxito de reclutamiento en tabernas y pueblos +20%' },
      synergy: [], unlockFr: 25,
      hint: 'Un erudito de mediana edad, angustiado entre la reforma y la estabilidad, se encuentra ante el yamen de Hanyang.',
      rumor: 'En Hanyang hay un noble cauteloso que lamenta las reformas de Jo Gwang-jo y busca talentos.',
      quote: 'La reforma radical invita a la sangre; la complacencia invita a la corrupción. ¿Puedes encontrar el equilibrio?',
      cutsceneLine: 'A través de la turbulencia de los Hungu y los Sarim, se acerca el 11.º rey que buscó el camino medio.',
      bio: '11.º rey, entronizado por la Restauración Jungjong, que intentó reformas con Jo Gwang-jo como el Hyeollyanggwa y la abolición del Sogyeokseo.',
      chron: [[1506, 'Entronizado por la Restauración Jungjong'], [1519, 'Purga de Letrados Gimyo']]
    },
    {
      id: 'injong', n: 'Injong', realName: 'Yi Ho', hj: '仁宗', title: 'Ocho Meses de Primavera',
      era: 'Joseon', reign: '1544~1545', roleType: 'drifter_king', kingName: 'Injong',
      cities: ['hanyang'], disguiseJob: 'Hijo devoto de una botica de Hanyang', trueJob: 'Injong, 12.º rey de Joseon',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: 'Brisa Benévola de Primavera', desc: 'Efecto sanitario de clínicas y boticas +40%, recuperación natural de la opinión pública mayor' },
      synergy: [], unlockFr: 25,
      hint: 'Un erudito amable paga la medicina de pacientes pobres en una botica de Hanyang.',
      rumor: 'En una botica de Hanyang hay un erudito angelical que, aunque frágil, paga todas las cuentas de medicinas de los pobres.',
      quote: 'La primavera que duró solo ocho meses... ahora deseo alargarla mucho, junto a ti.',
      cutsceneLine: 'Con una cálida brisa de primavera, sonríe el benévolo 12.º rey que apreció al pueblo.',
      bio: '12.º rey, amable y profundamente devoto, que despertó grandes esperanzas entre los Sarim pero murió tras solo ocho meses en el trono.',
      chron: [[1544, 'Entronizado como 12.º rey'], [1545, 'Muere tras ocho meses en el trono']]
    },
    {
      id: 'myeongjong', n: 'Myeongjong', realName: 'Yi Hwan', hj: '明宗', title: 'Rey en la Tormenta',
      era: 'Joseon', reign: '1545~1567', roleType: 'drifter_king', kingName: 'Myeongjong',
      cities: ['haeju'], disguiseJob: 'Inspector secreto de la provincia de Hwanghae', trueJob: 'Myeongjong, 13.º rey de Joseon',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: 'Purga de Seguridad de Hwanghae', desc: 'Menos ladrones y bandidos, efecto de inversión en seguridad +30%' },
      synergy: [], unlockFr: 25,
      hint: 'Un joven erudito anota en secreto los agravios del pueblo en el mercado de Haeju.',
      rumor: 'Ha aparecido en Haeju un erudito meticuloso que indaga los rumores de Im Kkeok-jeong y rebusca en los libros de cuentas de funcionarios corruptos.',
      quote: 'Libre por fin de la sombra de la parentela de mi madre, ahora veo con mis propios ojos las lágrimas del pueblo.',
      cutsceneLine: 'Sacudiéndose la sombra de la regencia, avanza el 13.º rey que se alzó por sí mismo.',
      bio: '13.º rey que buscó el gobierno personal en tiempos turbulentos: la regencia de la reina Munjeong, la Purga Eulsa y la revuelta de Im Kkeok-jeong.',
      chron: [[1545, 'Entronizado como 13.º rey; Purga de Letrados Eulsa'], [1555, 'Incursión japonesa Eulmyo; el Consejo de Defensa Fronteriza se hace permanente'], [1559, 'Revuelta de Im Kkeok-jeong']]
    },
    {
      id: 'seonjo', n: 'Seonjo', realName: 'Yi Yeon', hj: '宣祖', title: 'Cazatalentos de una Era Turbulenta',
      era: 'Joseon', reign: '1567~1608', roleType: 'drifter_king', kingName: 'Seonjo',
      cities: ['uiju', 'hanyang'], disguiseJob: 'Erudito refugiado de Uiju', trueJob: 'Seonjo, 14.º rey de Joseon',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: 'Ojo para el Talento', desc: 'Costo y dificultad de reclutar talentos -25%, eficiencia de enviados diplomáticos +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: 'Un erudito sensible mira con ansiedad hacia el sur desde el embarcadero de Uiju.',
      rumor: 'En una taberna de Uiju hay un noble que detecta el talento de una persona como un fantasma, pero está lleno de sospechas.',
      quote: 'Esta vez no huiré a Uiju. Si tú abres el camino, reuniré para ti a los talentos del reino.',
      cutsceneLine: 'De la bruma del Amnok alza la cabeza el 14.º rey que reunió a los talentos de una era turbulenta.',
      bio: 'Primer rey de línea colateral, eligió a los mejores talentos de su época como Yi Sun-sin, Ryu Seong-ryong y Heo Jun, pero soportó la Guerra Imjin y las luchas de facciones.',
      chron: [[1567, 'Entronizado como 14.º rey'], [1592, 'Estalla la Guerra Imjin; huida a Uiju'], [1598, 'Fin de las invasiones japonesas']]
    },
    {
      id: 'gwanghae', n: 'Gwanghaegun', realName: 'Yi Hon', hj: '光海君', title: 'Diplomático Neutral Pragmático',
      era: 'Joseon', reign: '1608~1623', roleType: 'drifter_king', kingName: 'Gwanghaegun',
      cities: ['jeju', 'ganghwa'], disguiseJob: 'Diplomático exiliado en Jeju', trueJob: 'Gwanghaegun, 15.º rey de Joseon',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: 'Diplomacia Neutral Pragmática', desc: 'Costo diplomático -30%, ingresos comerciales de la Ley Daedong +25%, velocidad de recuperación de posguerra x2' },
      synergy: [], unlockFr: 30,
      hint: 'Un agudo exiliado en un puerto de Jeju discute la situación de Ming, Jin Posterior y Japón al otro lado del mar.',
      rumor: 'Un excéntrico exiliado en Jeju ve de inmediato el plan para salvar la nación entre Ming y Jin Posterior.',
      quote: '¿Acaso los principios llenan el estómago del pueblo? ¡Sobrevivir ya es la mayor causa!',
      cutsceneLine: 'Frente al bravo viento marino de Jeju, el rey pragmático adelantado a su tiempo destella con la mirada.',
      bio: '15.º rey que reconstruyó la Joseon de posguerra con la Ley Daedong, el Dongui Bogam y la diplomacia neutral entre Ming y Jin Posterior, pero fue depuesto en la Restauración Injo.',
      chron: [[1608, 'Entronizado como 15.º rey; Ley Daedong promulgada en Gyeonggi'], [1613, 'Publica el Dongui Bogam'], [1619, 'Envía las tropas de Gang Hong-rip; diplomacia neutral'], [1623, 'Depuesto en la Restauración Injo']]
    },
    {
      id: 'injo', n: 'Injo', realName: 'Yi Jong', hj: '仁祖', title: 'Angustia de Namhansanseong',
      era: 'Joseon', reign: '1623~1649', roleType: 'drifter_king', kingName: 'Injo',
      cities: ['ganghwa', 'hanyang'], disguiseJob: 'Erudito que patrulla Namhansanseong', trueJob: 'Injo, 16.º rey de Joseon',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: 'Edicto de Reparación de Murallas', desc: 'Costo de construcción y reparación de murallas -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un noble profundamente atribulado recorre las murallas de la isla de Ganghwa, vigilando el norte.',
      rumor: 'En Ganghwa hay un noble que inspecciona las murallas diciendo que nunca más sufrirá la vergüenza de Samjeondo.',
      quote: 'Quizá Sohyeon tenía razón... Esta vez, por favor, ayuda a construir la fuerza para proteger la nación.',
      cutsceneLine: 'Atravesando el frío de Namhansanseong cubierta de nieve, el 16.º rey templa de nuevo su determinación.',
      bio: '16.º rey, entronizado por la Restauración Injo, que soportó la revuelta de Yi Gwal y las invasiones Jeongmyo y Byeongja.',
      chron: [[1623, 'Entronizado por la Restauración Injo'], [1627, 'Invasión manchú Jeongmyo'], [1636, 'Invasión Qing Byeongja']]
    },
    {
      id: 'hyojong', n: 'Hyojong', realName: 'Yi Ho', hj: '孝宗', title: 'Rey Mosquetero de la Expedición al Norte',
      era: 'Joseon', reign: '1649~1659', roleType: 'drifter_king', kingName: 'Hyojong',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Instructor de mosquetes de Eoyeongcheong', trueJob: 'Hyojong, 17.º rey de Joseon',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: 'Ejército del Norte de Eoyeongcheong', desc: 'Potencia de fuego de unidades de mecha y fusil +25%, moral de la expedición al norte aumenta' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: 'Un instructor robusto entrena a mosqueteros de élite en el cuartel y las tabernas de Pyongyang.',
      rumor: 'En Pyongyang hay un oficial robusto que enseña mosquetería como un fantasma. Dicen que se muere por atacar al norte.',
      quote: '¡No he olvidado el dolor de Shenyang! ¡Recuperemos el espíritu del norte con mosqueteros de élite!',
      cutsceneLine: 'Más allá del campo de instrucción cargado de humo de pólvora, el 17.º rey que sueña con la expedición al norte da órdenes.',
      bio: '17.º rey que superó el dolor de sus años de rehén en Shenyang, fortaleció el Eoyeongcheong para preparar una expedición al norte y venció en las expediciones contra Rusia.',
      chron: [[1649, 'Entronizado como 17.º rey'], [1654, 'Victoria en la 1.ª expedición contra los rusos'], [1658, 'Victoria en la 2.ª expedición contra los rusos']]
    },
    {
      id: 'hyeonjong', n: 'Hyeonjong', realName: 'Yi Yeon', hj: '顯宗', title: 'Rey del Socorro en la Hambruna',
      era: 'Joseon', reign: '1659~1674', roleType: 'drifter_king', kingName: 'Hyeonjong',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Funcionario de socorro de la Hambruna Gyeongsin', trueJob: 'Hyeonjong, 18.º rey de Joseon',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: 'Socorro de Jinhyulcheong', desc: 'Daños por sequía y hambruna -50%, velocidad de recuperación agrícola y de población x2' },
      synergy: [], unlockFr: 25,
      hint: 'Un funcionario reparte grano a la gente hambrienta en los mercados de Hanyang o Cheongju.',
      rumor: 'En el mercado de Cheongju hay un amable funcionario de socorro que abrió los graneros para alimentar a los hambrientos.',
      quote: '¡Si el pueblo muere de hambre, de qué sirve el debate sobre los ritos de luto! Primero sembremos cultivos para la hambruna.',
      cutsceneLine: 'Se acerca el 18.º rey que repartió grano como lluvia dulce sobre campos azotados por la sequía.',
      bio: '18.º rey que se esforzó por socorrer al pueblo y ampliar la Ley Daedong entre los debates Yesong y el peor desastre de Joseon, la Hambruna Gyeongsin.',
      chron: [[1659, 'Entronizado como 18.º rey'], [1670, 'Dirige el socorro en la Hambruna Gyeongsin']]
    },
    {
      id: 'sukjong', n: 'Sukjong', realName: 'Yi Sun', hj: '肅宗', title: 'Jugador de mesa del Sangpyeong Tongbo',
      era: 'Joseon', reign: '1674~1720', roleType: 'drifter_king', kingName: 'Sukjong',
      cities: ['dongnae', 'hanyang'], disguiseJob: 'Cambista de Sangpyeong Tongbo', trueJob: 'Sukjong, 19.º rey de Joseon',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: 'Circulación del Sangpyeong Tongbo', desc: 'Ingresos de todas las tiendas y mercados +30%, margen comercial +20%' },
      synergy: [], unlockFr: 30,
      hint: 'Un gran comerciante habla de la circulación de monedas y la defensa de Ulleungdo en los mercados de Dongnae y Hanyang.',
      rumor: 'Ha aparecido en el mercado de Dongnae un gran comerciante que mueve los precios de las ocho provincias con una sola sarta de Sangpyeong Tongbo.',
      quote: '¡El dinero debe fluir para que la nación viva, y los mojones deben alzarse para conservar el territorio!',
      cutsceneLine: 'Con el sonido claro de las monedas Sangpyeong Tongbo, avanza el 19.º rey de fuerte poder real.',
      bio: '19.º rey que ejerció un fuerte poder real mediante cambios de facción, hizo circular el Sangpyeong Tongbo por todo el país, erigió la estela fronteriza de Baekdusan y respaldó la defensa de Ulleungdo de An Yong-bok.',
      chron: [[1674, 'Entronizado como 19.º rey'], [1678, 'Circulación nacional del Sangpyeong Tongbo'], [1712, 'Erige la estela fronteriza de Baekdusan']]
    },
    {
      id: 'gyeongjong', n: 'Gyeongjong', realName: 'Yi Yun', hj: '景宗', title: 'Rey Calígrafo Gentil',
      era: 'Joseon', reign: '1720~1724', roleType: 'drifter_king', kingName: 'Gyeongjong',
      cities: ['hanyang'], disguiseJob: 'Calígrafo de la botica de Hanyang', trueJob: 'Gyeongjong, 20.º rey de Joseon',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: 'Gobierno Gentil de Virtud', desc: 'Alivia el conflicto entre vasallos, ingresos de talleres de cultura y caligrafía +25%' },
      synergy: [], unlockFr: 25,
      hint: 'Un gentil erudito escribe caligrafía en silencio junto a una botica de Hanyang.',
      rumor: 'Un erudito se aloja en la botica de Hanyang; de cuerpo frágil, pero su escritura y su carácter son claros como el jade.',
      quote: 'En lugar de la hoja de la lucha de facciones, quisiera calmar los corazones con una cálida dosis de medicina y caligrafía.',
      cutsceneLine: 'Con el sereno aroma de la tinta, te saluda el 20.º rey que conservó su gentileza en medio de la turbulencia.',
      bio: '20.º rey, hijo de Jang Hui-bin, que mantuvo una naturaleza gentil a pesar de su frágil salud y el torbellino de la Purga Sinim.',
      chron: [[1720, 'Entronizado como 20.º rey'], [1724, 'Fallece']]
    },
    {
      id: 'yeongjo', n: 'Yeongjo', realName: 'Yi Geum', hj: '英祖', title: 'Viejo Rey de Tangpyeong y Gyunyeok',
      era: 'Joseon', reign: '1724~1776', roleType: 'drifter_king', kingName: 'Yeongjo',
      cities: ['hanyang'], disguiseJob: 'Supervisor de dragado del Cheonggyecheon', trueJob: 'Yeongjo, 21.º rey de Joseon',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: 'Política Tangpyeong · Ley Gyunyeok', desc: 'Costo de obras civiles, caminos y alcantarillado -35%, ingresos fiscales estables y mayor opinión pública' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: 'Un anciano meticuloso inspecciona personalmente el cauce del Cheonggyecheon en Hanyang y apremia a los obreros.',
      rumor: 'Junto al arroyo de Hanyang hay un viejo supervisor que truena que el impuesto en tela militar debe reducirse a la mitad y los cauces despejarse.',
      quote: 'Goberné 52 años y alimenté al pueblo... pero solo a mi propio hijo Seon no pude ser padre.',
      cutsceneLine: 'Sobre el nuevo canal del Cheonggyecheon se yergue, apoyado en su bastón, Yeongjo, el restaurador de más largo reinado de Joseon.',
      bio: '21.º rey que reinó 52 años y lideró el resurgimiento de Joseon con la política Tangpyeong, la Ley Gyunyeok y el dragado del Cheonggyecheon, pero dejó la tragedia del príncipe heredero Sado.',
      chron: [[1724, 'Entronizado como 21.º rey'], [1750, 'Promulga la Ley Gyunyeok'], [1760, 'Completa el dragado del Cheonggyecheon']]
    },
    {
      id: 'jeongjo', n: 'Jeongjo', realName: 'Yi San', hj: '正祖', title: 'Rey Reformista · Arquitecto de Hwaseong',
      era: 'Joseon', reign: '1776~1800', roleType: 'drifter_king', kingName: 'Jeongjo',
      cities: ['suwon', 'hanyang'], disguiseJob: 'Maestro constructor de Hwaseong, Suwon · erudito del Gyujanggak', trueJob: 'Jeongjo, 22.º rey de Joseon',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: 'Sinhae Tonggong · Construcción de Hwaseong', desc: 'Costo de construcción -25%, ingresos del comercio +25%, precisión y poder de arqueros +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: 'Un digno maestro constructor extiende planos de grúa y revisa cuerdas de arco en la obra de la fortaleza de Suwon.',
      rumor: 'Ha aparecido en Suwon un extraño maestro constructor que quiere levantar la fortaleza con una grúa y abrir el libre comercio a los mercaderes.',
      quote: '¡Soy hijo del príncipe heredero Sado! ¡Abriré el nuevo amanecer de Joseon por capacidad, no por cuna!',
      cutsceneLine: 'Sobre las grandes murallas de Suwon Hwaseong resuena la voz decidida del rey reformista Jeongjo.',
      bio: '22.º rey que lideró el renacimiento de finales de Joseon fundando el Gyujanggak, promulgando el Sinhae Tonggong, construyendo Suwon Hwaseong y creando el Jangyongyeong. Versado por igual en comercio, artesanía y estudios.',
      chron: [[1776, 'Entronizado como 22.º rey; funda el Gyujanggak'], [1791, 'Promulga el Sinhae Tonggong'], [1796, 'Completa Suwon Hwaseong']]
    },
    {
      id: 'sunjo', n: 'Sunjo', realName: 'Yi Gong', hj: '純祖', title: 'Rey que Liberó a los Esclavos Públicos',
      era: 'Joseon', reign: '1800~1834', roleType: 'drifter_king', kingName: 'Sunjo',
      cities: ['jeongju', 'hanyang'], disguiseJob: 'Erudito cronista de la reforma', trueJob: 'Sunjo, 23.º rey de Joseon',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: 'Emancipación de los Esclavos Públicos', desc: 'Crecimiento natural de población de las ciudades +30%, mayores ingresos laborales' },
      synergy: [], unlockFr: 25,
      hint: 'Un joven erudito en Jeongju y Hanyang lamenta la discriminación contra el noroeste y el dominio de los clanes políticos.',
      rumor: 'En el mercado de Jeongju hay un joven erudito que quema registros de esclavos públicos y clama por la igualdad de todas las personas.',
      quote: 'El dolor de no haber roto el muro de los clanes políticos: esta vez deseo resolverlo con tu fuerza.',
      cutsceneLine: 'Más allá de las cenizas de los registros de esclavos que arden, el 23.º rey contempla una nueva era.',
      bio: '23.º rey que liberó a 66 000 esclavos públicos pero sufrió bajo el dominio de los clanes políticos Kim de Andong y la revuelta de Hong Gyeong-rae.',
      chron: [[1800, 'Entronizado como 23.º rey'], [1801, 'Emancipación de los Esclavos Públicos'], [1811, 'Revuelta de Hong Gyeong-rae']]
    },
    {
      id: 'heonjong', n: 'Heonjong', realName: 'Yi Hwan', hj: '憲宗', title: 'Rey Amante del Arte de Nakseonjae',
      era: 'Joseon', reign: '1834~1849', roleType: 'drifter_king', kingName: 'Heonjong',
      cities: ['hanyang'], disguiseJob: 'Coleccionista de libros de Nakseonjae', trueJob: 'Heonjong, 24.º rey de Joseon',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: 'Biblioteca Nakseonjae', desc: 'Costo de investigación de libros, imprenta y cultura -30%' },
      synergy: [], unlockFr: 25,
      hint: 'Un joven erudito pulcro colecciona libros y pinturas raros en una librería de Hanyang.',
      rumor: 'Un joven señor de ojo agudo que tasa libros antiguos raros de un vistazo visita a menudo una librería de Hanyang.',
      quote: 'Incluso bajo la sombra del dominio de los clanes políticos, nunca dejé que se apagara la chispa de los libros y el arte.',
      cutsceneLine: 'Entre el aroma de libros antiguos de Nakseonjae, sonríe el joven 24.º rey amante del arte.',
      bio: '24.º rey, entronizado a los ocho años, que mostró un profundo dominio de la caligrafía, la pintura y los estudios a pesar del dominio de los clanes políticos.',
      chron: [[1834, 'Entronizado a los 8 años como 24.º rey'], [1847, 'Construye Nakseonjae en Changdeokgung']]
    },
    {
      id: 'cheoljong', n: 'Cheoljong', realName: 'Yi Byeon', hj: '哲宗', title: 'Soltero de Ganghwa',
      era: 'Joseon', reign: '1849~1863', roleType: 'drifter_king', kingName: 'Cheoljong',
      cities: ['ganghwa'], disguiseJob: 'Leñador · agricultor de Ganghwa', trueJob: 'Cheoljong, 25.º rey de Joseon',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: 'Arado del Soltero de Ganghwa', desc: 'Producción agrícola +30%, bono por resolver pacíficamente levantamientos campesinos' },
      synergy: [], unlockFr: 25,
      hint: 'Un joven agricultor ara y corta leña sin pretensiones en los campos de la isla de Ganghwa.',
      rumor: 'En Ganghwa hay un joven excelente en la agricultura y la carpintería, de quien se rumorea que tiene sangre real.',
      quote: 'Aun siendo rey, lo que más cómodo me resulta es el olor de la tierra y el sudor del pueblo. ¡Revivamos primero la agricultura!',
      cutsceneLine: 'Con el olor terroso de los campos de Ganghwa, el amigo del pueblo, el Soltero de Ganghwa, se echa el arado al hombro.',
      bio: '25.º rey que trabajó la tierra en Ganghwa hasta ser rey a los diecinueve años, y comprendió las penurias del pueblo más hondamente que nadie.',
      chron: [[1849, 'Entronizado como 25.º rey'], [1862, 'Levantamiento campesino Imsul; se crea la Oficina para Rectificar las Tres Administraciones']]
    },
    {
      id: 'gojong', n: 'Gojong', realName: 'Yi Myeong-bok', hj: '高宗', title: 'Emperador Gwangmu del Imperio Coreano',
      era: 'Joseon', reign: '1863~1907', roleType: 'drifter_king', kingName: 'Gojong',
      cities: ['hanyang'], disguiseJob: 'Diplomático modernizador · reformista Gwangmu', trueJob: 'Gojong, Primer Emperador del Imperio Coreano',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: 'Reforma Gwangmu · Modernización', desc: 'Costo de construcción de electricidad, ferrocarril e instalaciones modernas -30%, negociación diplomática +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: 'Un reformista de mediana edad en Hanyang revisa tranvías, electricidad y documentos diplomáticos modernos.',
      rumor: 'En el mercado de Hanyang hay un ministro que sostiene que debemos traer luces eléctricas y ferrocarriles occidentales y construir un imperio independiente.',
      quote: '¡Esta vez no me dejaré arrinconar por las grandes potencias; con nuestras propias manos construiremos un orgulloso imperio moderno!',
      cutsceneLine: 'Con el borde de la túnica de dragón dorado del Imperio Coreano, el Emperador Gwangmu Gojong abre una nueva era.',
      bio: '26.º rey y primer emperador, que proclamó el Imperio Coreano en medio de la intromisión extranjera y luchó por mantener la independencia mediante la Reforma Gwangmu, las instalaciones modernas y los enviados secretos a La Haya.',
      chron: [[1863, 'Entronizado como 26.º rey'], [1897, 'Proclama el Imperio Coreano; Reforma Gwangmu'], [1907, 'Envía enviados secretos a La Haya; obligado a abdicar']]
    },
    {
      id: 'sunjong', n: 'Sunjong', realName: 'Yi Cheok', hj: '純宗', title: 'Último Emperador del Imperio Coreano',
      era: 'Joseon', reign: '1907~1910', roleType: 'drifter_king', kingName: 'Sunjong',
      cities: ['hanyang'], disguiseJob: 'Último cronista de Changdeokgung', trueJob: 'Sunjong, 2.º Emperador del Imperio Coreano',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: 'Sello que Hace Retroceder la Historia', desc: 'Opinión pública y voluntad de independencia +35% en crisis nacionales, bono de educación y cultura' },
      synergy: ['gojong'], unlockFr: 25,
      hint: 'Una figura silenciosa cerca de Changdeokgung, en Hanyang, lleva registros para preservar la historia de Joseon.',
      rumor: 'En una librería de Hanyang hay un noble huésped que se enrojece los ojos al decir que quiere ver una nueva historia en la que la nación no se pierda.',
      quote: 'En este lugar donde abrí los ojos de nuevo... por favor, que esta sea una Joseon cuya soberanía nunca sea arrebatada.',
      cutsceneLine: 'La luz del último sello real corre hacia atrás en el tiempo, iluminando una nueva Joseon que no será arrebatada.',
      bio: 'Último emperador del Imperio Coreano, que sufrió el dolor de una nación perdida, ahora revivido en la encrucijada del tiempo para ser testigo de una nueva historia.',
      chron: [[1907, 'Entronizado como 2.º emperador del Imperio Coreano'], [1910, 'Humillación Nacional de 1910']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: 'Kim Man-deok', realName: 'Kim Man-deok', hj: '金萬德', title: 'Gran Comerciante del Socorro de Jeju',
      era: 'Joseon', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: 'Kim Man-deok',
      cities: ['jeju', 'hanyang'], disguiseJob: 'Corredora de posadas de Jeju (mujer comerciante)', trueJob: 'Mayor comerciante de Joseon',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: 'Comerciante del Socorro de Jeju', desc: 'Ingresos de comercio y tiendas +40%, la opinión pública se dispara durante la hambruna' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Una gran mujer comerciante en un puerto de Jeju abre sus graneros para alimentar al pueblo.',
      rumor: 'La fama de Kim Man-deok, la mujer comerciante de Jeju que gastó toda su fortuna para salvar a los hambrientos, ha llegado hasta Hanyang.',
      quote: 'La riqueza no es para acumularla; solo brilla cuando salva a los hambrientos.',
      cutsceneLine: 'Más allá del viento marino de Jeju, sonríe la gran comerciante que sostuvo el comercio del reino y salvó al pueblo.',
      bio: 'Mujer comerciante de Jeju que, durante la gran hambruna de Jeju de 1795, gastó toda su fortuna en comprar arroz del continente y salvó a incontables personas; convocada por Jeongjo, recorrió Geumgangsan.',
      chron: [[1739, 'Nace'], [1795, 'Socorro en la hambruna de Jeju'], [1796, 'Audiencia con Jeongjo y recorrido por Geumgangsan'], [1812, 'Fallece']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: 'Nongae', realName: 'Ju Non-gae', hj: '論介', title: 'Mujer Justa de Chokseongnu',
      era: 'Joseon', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: 'Nongae',
      cities: ['jinju'], disguiseJob: 'Gisaeng del gobierno de Jinju', trueJob: 'Nongae, Mujer Justa de Jinju',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: 'Determinación de los Anillos', desc: 'Moral del comandante enemigo -30% contra japoneses e invasores, defensa contra emboscadas' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Una mujer resuelta con anillos de jade en los diez dedos se yergue junto al río Nam, en Chokseongnu, Jinju.',
      rumor: 'En Chokseongnu, Jinju, hay una mujer valiente que ni parpadea ante un general japonés.',
      quote: 'He apretado los anillos de ambas manos. Protegeré Jinju aunque deba arrojarme a este río con el enemigo.',
      cutsceneLine: 'Mientras brillan la bruma del río Nam y diez anillos de jade, la mujer justa de Jinju toma su decisión.',
      bio: 'Mujer justa de Jinju que, tras caer la fortaleza de Jinju en la segunda batalla de la Guerra Imjin, abrazó a un general enemigo en Chokseongnu y se arrojó al río Nam.',
      chron: [[1574, 'Nace en Jangsu'], [1593, 'Muere por la causa en Chokseongnu, fortaleza de Jinju']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: 'Nam Ja-hyeon', realName: 'Nam Ja-hyeon', hj: '南慈賢', title: 'Madre del Ejército de Independencia · General de la Carta de Sangre',
      era: 'Moderna', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: 'Nam Ja-hyeon',
      cities: ['shenyang', 'andong'], disguiseJob: 'Mensajera del ejército de independencia de Manchuria', trueJob: 'Mujer general de la Administración Militar del Oeste',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: 'General de la Carta de Sangre', desc: 'Combate en el norte y del ejército de independencia +30%, espionaje e infiltración +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: 'Una heroína dura con un abrigo negro reúne al ejército de independencia en Andong y Shenyang.',
      rumor: 'Dicen que una mujer general viaja entre Manchuria y Andong, cortándose el dedo para escribir cartas con sangre y cargando contra las líneas enemigas.',
      quote: '¡La independencia se escribe con sangre! ¡Si es necesario me cortaré el dedo y lo clamaré al mundo en una carta de sangre!',
      cutsceneLine: 'A través de la feroz ventisca de Manchuria, Nam Ja-hyeon, madre del ejército de independencia, alza su fusil.',
      bio: 'Mujer activista por la independencia que, tras perder a su esposo en el ejército justiciero Eulmi, se exilió en Manchuria, luchó con la Administración Militar del Oeste y envió una carta de sangre a la comisión de la Sociedad de Naciones.',
      chron: [[1872, 'Nace en Andong'], [1919, 'Exilio en Manchuria; se une a la Administración Militar del Oeste'], [1932, 'Entrega una carta de sangre a la comisión de la Sociedad de Naciones'], [1933, 'Muere por la causa en Harbin']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: 'Yu Gwan-sun', realName: 'Yu Gwan-sun', hj: '柳寬順', title: 'Llama de Aunae',
      era: 'Moderna', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: 'Yu Gwan-sun',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Estudiante de Ewha Haktang', trueJob: 'Yu Gwan-sun, Llama del Movimiento del 1 de Marzo',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: '¡Viva la Independencia de Corea!', desc: 'Recuperación de opinión pública y moral +50%, reclutamiento de ejército justiciero y milicias x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: 'Una joven fogosa con el Taegukgi difunde la voluntad de independencia en los mercados de Hanyang y Cheongju.',
      rumor: 'En los mercados de Cheongju y Aunae ha aparecido una joven que conmueve los corazones de miles.',
      quote: '¡Aunque me arranquen las uñas y me rompan las piernas, eso no se compara con el dolor de perder mi país!',
      cutsceneLine: 'Entre los vítores de "Manse" que llenan el mercado de Aunae, arde una llama inquebrantable.',
      bio: 'Heroína nacional que, como estudiante de Ewha Haktang, se unió al Movimiento del 1 de Marzo, lideró la manifestación de Manse en el mercado de Aunae de su ciudad natal, Cheonan, y murió en la prisión de Seodaemun.',
      chron: [[1902, 'Nace en Cheonan'], [1916, 'Ingresa en Ewha Haktang'], [1919, 'Lidera la manifestación de Manse en el mercado de Aunae el 1 de abril'], [1920, 'Muere en la prisión de Seodaemun']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: 'Kwon Ki-ok', realName: 'Kwon Ki-ok', hj: '權基玉', title: 'Primera Mujer Aviadora de Corea',
      era: 'Moderna', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: 'Kwon Ki-ok',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Joven activista por la independencia · aviadora', trueJob: 'Kwon Ki-ok, Combatiente de la Independencia del Cielo',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: 'Ejército de Independencia del Cielo', desc: 'Fuerza aérea y potencia de fuego a distancia +35%, visión de exploración x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: 'Una mujer fogosa dibuja planos de aviones mientras contempla los cielos de Pyongyang y Hanyang.',
      rumor: 'En Pyongyang hay una audaz mujer aviadora que grita que pilotará ella misma un avión y golpeará al enemigo desde el cielo.',
      quote: '¡Mirando mi patria desde el cielo, sin duda extenderé las alas de la independencia!',
      cutsceneLine: 'Con el rugido de las hélices y una bufanda blanca ondeando, la primera mujer aviadora de Corea surca el cielo.',
      bio: 'Tras unirse al Movimiento del 1 de Marzo en Pyongyang, se graduó en la Escuela Militar de Aviación de Yunnan, en China, se convirtió en la primera mujer aviadora de Corea y se dedicó a la independencia y a la fundación de una fuerza aérea.',
      chron: [[1901, 'Nace en Pyongyang'], [1919, 'Se une al Movimiento Manse de Pyongyang'], [1925, 'Se gradúa en la Escuela Militar de Aviación de Yunnan, China'], [1988, 'Fallece']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: 'Ahn Jung-geun', realName: 'Ahn Jung-geun', hj: '安重根', title: 'Hazaña Justiciera de Harbin',
      era: 'Moderna', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: 'Ahn Jung-geun',
      cities: ['haeju', 'haesamwi'], disguiseJob: 'Joven cazador de Haeju', trueJob: 'Ahn Jung-geun, Teniente General del Ejército Justiciero de Corea',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'Disparo de Harbin', desc: 'Puntería de francotirador y a distancia +40%, tasa de victoria en duelos contra generales enemigos +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Un joven cazador con un rifle de caza al hombro, que alberga la voluntad del ejército justiciero, está en el mercado de Haeju.',
      rumor: 'Dicen que en Haeju hay un joven famoso por no fallar nunca un tiro. No puede dormir de preocupación por la nación.',
      quote: 'Cuando el clamor de la independencia coreana llegue al cielo, sin duda bailaré y gritaré "Manse".',
      cutsceneLine: 'Entre el silbato de la estación de Harbin, la punta de un dedo inquebrantable aprieta el gatillo de la historia.',
      bio: 'Líder del ejército justiciero de Haeju, provincia de Hwanghae. Dirigió al Ejército Justiciero de Corea en Primorie, disparó a Ito Hirobumi en la estación de Harbin en 1909 y murió en la prisión de Lushun, donde escribió "Sobre la paz en Oriente".',
      chron: [[1879, 'Nace en Haeju'], [1907, 'Exilio en Primorie; actividades del ejército justiciero'], [1909, 'Hazaña justiciera en Harbin'], [1910, 'Muere en la prisión de Lushun']]
    },
    {
      id: 'kimgu', n: 'Kim Gu', realName: 'Kim Gu', hj: '金九', title: 'Baekbeom · Presidente del Gobierno Provisional',
      era: 'Moderna', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: 'Kim Gu',
      cities: ['haeju', 'hanyang'], disguiseJob: 'Líder del distrito Donghak de Haeju', trueJob: 'Kim Gu, Presidente del Gobierno Provisional de Corea',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'Mi Deseo', desc: 'Sin pérdida de lealtad de vasallos, eficiencia de sociedades secretas y espionaje +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Un joven famoso como líder de distrito Donghak reúne a hombres fuertes en Haeju.',
      rumor: 'Dicen que el líder del distrito Palbong de Haeju comanda a cientos de hombres con solo diecinueve años. Su espíritu es como el de un tigre.',
      quote: 'Mi primer deseo es la independencia, mi segundo es la independencia, y mi tercero es la independencia completa de nuestra nación.',
      cutsceneLine: 'El estandarte Donghak se alza en las laderas de Haeju, y comienza el largo viaje de Baekbeom.',
      bio: 'Nacido en Haeju, provincia de Hwanghae. Tras servir como líder de distrito Donghak se dedicó a la independencia, se convirtió en Presidente del Gobierno Provisional de Corea y organizó la Organización Patriótica Coreana que lideró las hazañas de Yi Bong-chang y Yun Bong-gil.',
      chron: [[1876, 'Nace en Haeju'], [1894, 'Se une a la Revolución Campesina Donghak (líder del distrito Palbong)'], [1919, 'Se une al Gobierno Provisional en Shanghái'], [1931, 'Organiza la Organización Patriótica Coreana'], [1940, 'Presidente del Gobierno Provisional']]
    },
    {
      id: 'yunbonggil', n: 'Yun Bong-gil', realName: 'Yun Bong-gil', hj: '尹奉吉', title: 'Maeheon · Hazaña Justiciera de Hongkou',
      era: 'Moderna', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: 'Yun Bong-gil',
      cities: ['hongju', 'hanyang'], disguiseJob: 'Maestro de escuela nocturna de Hongju', trueJob: 'Yun Bong-gil de la Organización Patriótica Coreana',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: 'Bomba en la Fiambrera', desc: 'Daño por emboscadas y explosivos +50%, opinión pública de la ciudad +20 mediante la ilustración rural' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: 'Un joven enseña a leer a los campesinos cada noche en Hongju.',
      rumor: 'En Hongju hay un joven que abrió una escuela nocturna para enseñar a leer a los campesinos. Dicen que sus ojos no son los de cualquiera.',
      quote: 'Cuando un hombre sale de casa, no regresa con vida.',
      cutsceneLine: 'En un parque lleno de luz primaveral, los pasos de un joven que lleva una cantimplora cambian la historia.',
      bio: 'Nacido en Yesan, provincia de Chungcheong. Dirigió escuelas nocturnas y un movimiento de ilustración campesina en su tierra, luego fue a Shanghái, se unió a la Organización Patriótica Coreana y murió por la causa tras el ataque al parque Hongkou en 1932.',
      chron: [[1908, 'Nace en Yesan'], [1926, 'Abre una escuela nocturna; ilustración rural'], [1931, 'Se une a la Organización Patriótica Coreana'], [1932, 'Hazaña en el parque Hongkou; muere por la causa']]
    },
    {
      id: 'hongbeomdo', n: 'Hong Beom-do', realName: 'Hong Beom-do', hj: '洪範圖', title: 'Hong Beom-do Volador · General de Bongodong',
      era: 'Moderna', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: 'Hong Beom-do',
      cities: ['hoeryong', 'ganggye'], disguiseJob: 'Cazador de montaña de Gapsan', trueJob: 'Hong Beom-do, Comandante en Jefe del Ejército de Independencia de Corea',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: 'Bongodong · Cheongsanri', desc: 'Combate en montaña y emboscadas +40%, reclutamiento de cazadores (fusileros) x2' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: 'Un capitán de cazadores de montaña, de quien se dice que atrapa hasta tigres, reúne cazadores en las montañas del norte.',
      rumor: 'En las colinas de Gapsan y Samsu hay un capitán cazador de quien se dice que acorta las distancias al caminar. Los japoneses tiemblan solo de oír su nombre.',
      quote: 'Las montañas están de nuestro lado. En cada valle, los cazadores esperan.',
      cutsceneLine: 'Los disparos resuenan por el valle de Bongodong, y la emboscada de los cazadores engulle al enemigo.',
      bio: 'Cazador de montaña de Pyongyang. Levantó un ejército justiciero de cazadores en Gapsan y Samsu y, como Comandante en Jefe del Ejército de Independencia de Corea, aplastó a los japoneses en Bongodong en 1920 y combatió en Cheongsanri.',
      chron: [[1868, 'Nace en Pyongyang'], [1907, 'Ejército justiciero de cazadores de Gapsan y Samsu'], [1920, 'Gran victoria en Bongodong · Batalla de Cheongsanri'], [1943, 'Muere en Kazajistán']]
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
    { id: 'syn_3gen', n: 'Reconciliación de Tres Generaciones', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: 'Opinión pública en todos los ámbitos +, administración y cultura +20%' },
    { id: 'syn_dad_son', n: 'Sangre de Hierro y el Rey Sabio', members: ['taejong', 'sejong'], need: 2, desc: 'Velocidad de investigación +20%, seguridad e impuestos +20%' },
    { id: 'syn_gyeyu', n: 'Expiación por Gyeyu', members: ['danjong', 'sejo'], need: 2, desc: 'La lealtad de ambos personajes se mantiene siempre en 100' },
    { id: 'syn_hwangsan', n: 'Más Allá de Hwangsanbeol', members: ['gyebaek', 'kimyusin'], need: 2, desc: 'Ataque y defensa en batalla +15%' },
    { id: 'syn_north4', n: 'Cuatro Reyes Celestiales del Norte', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: 'Combate en el norte y Manchuria +30%' },
    { id: 'syn_joseon4', n: 'Generales Invictos de Joseon', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: 'Defensa de asedio y combate naval +25%, más reclutas del ejército justiciero' },
    { id: 'syn_modern3', n: 'Modernización 100 Años Antes', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: 'Tiempo de investigación de tecnología moderna -25%' },
    { id: 'syn_songak', n: 'Sueño de Taebong y Goryeo', members: ['gungye', 'gongmin'], need: 2, desc: 'Eficiencia de comercio y espionaje +30%' },
    { id: 'syn_heroines', n: 'Heroínas que Salvaron la Nación', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: 'Opinión pública +25 en todos los ámbitos, reclutamiento de comercio y ejército justiciero +20%' },
    { id: 'syn_indep', n: 'Estrella de la Independencia de Corea', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: 'Reclutamiento de ejército justiciero x2, moral de batalla +25%, espionaje +30%' }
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
        id: 'allstar', n: 'Crónica de los Reyes de Joseon', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: 'desde la partida 4 · Elige a uno de los 27 reyes de Joseon, vuelve al año de su entronización y gobierna la nación como ese rey.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: 'Crónica de los Salvadores', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: 'desde la partida 5 · 1894. Todos los héroes de Corea, de Yi Sun-sin a Yu Gwan-sun, despiertan a la vez. ¡Encuéntralos y defiende la nación!'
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
      {"idx": 1, "label": "Armadura laminar de Goguryeo · gorro de plumas", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "Joven Gran Rey · yelmo alado", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "Campaña del norte en la nieve · armadura de pieles", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "Tinta china · corona de plumas", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "Emperador en la corte · túnica de dragón", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "Conquistador rugiente", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "Disfraz · cazador del norte", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "Armadura de coronación frontal", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "Señor del campo de batalla", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "Rey Arquero al atardecer", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: 'Retrato principal', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['Túnica roja de funcionario', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['Ropas de erudito', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['Armadura de general', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['Armadura de tachuelas de oficial militar', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['Túnica de monje', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['Jeogori y baji de plebeyo', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['Ropas de arquero', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['Hanbok de noble', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', 'Jeogori amarillo · falda escarlata'], ['#c8e6c9', '#ad1457', 'Jeogori verde claro · falda morada'], ['#ffffff', '#1a3a6e', 'Jeogori blanco · falda azul marino'],
    ['#f8bbd0', '#5d4037', 'Jeogori rosa · falda castaña'], ['#bbdefb', '#c2185b', 'Jeogori azul cielo · falda rosa intenso'], ['#ffe0b2', '#2e7d32', 'Jeogori albaricoque · falda verde']];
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
    gwanggaeto: 'Bajo profundo y majestuoso; la voz imponente de un gran rey fogoso', eulji: 'Tono sereno, pausado y digno de estratega', gyebaek: 'Guerrero solemne y resuelto; entonación grave y firme',
    gungye: 'Primera mitad de locura aguda y gritos, segunda mitad de sonrisa susurrante y siniestra', cheok: 'General rudo, jovial y feroz; decisión poderosa', taejong: 'Rey de sangre de hierro, sereno y de peso; carisma contenido',
    sejong: 'Voz cálida y benévola pero firme de un rey sabio', danjong: 'Voz clara y frágil de un adolescente; determinación que florece tras el dolor',
    jeongjo: 'Rey reformista de voz clara y decidida, joven a mediana edad; declaraciones poderosas', yisunsin: 'Dignidad inquebrantable y contenida; bajo profundo y confiable'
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
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === 'Moderna' ? 'f_modern' : 'f_common')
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
      const label = mode === 'start' ? 'Renacimiento de un Personaje Histórico' : mode === 'awaken' ? 'Identidad Verdadera Despertada' : 'Encuentro con un Héroe del Tiempo';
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
              <div class="th-perk">★ Ventaja única: <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">Continuar ▶</button>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [Rey]' : ''} — ${h.title} · Fue${h.st.str}/Int${h.st.int}/Tác${h.st.tac}/Com${h.st.biz}/Fab${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ Jugar directamente como un personaje histórico</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? 'desbloqueado' : `${UNLOCK_RUN}+ partidas`}</div>
            <label style="margin-bottom:6px">Elige el personaje jugable
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">Viajero del tiempo moderno · héroe predeterminado</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>46 héroes a la deriva en el tiempo también aparecen en las eras normales · incl. rumores de mercado y encuentros forzados</span>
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
      + (o ? `<div class="th-outfit">Ropa casual 3D: ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · Ropa de batalla: ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}+ partidas)`, '') + ` (bloqueado — ${UNLOCK_RUN}+ partidas)`; }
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
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}+ partidas para desbloquear`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '+ partidas</b></div>');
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
            L.push({ id, n: hp.n, job: hp.job, place: 'Mercado · Vínculo a través del tiempo', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            job: isReigning ? `${h.trueJob} (en el trono)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? 'Gyeongbokgung (sala del trono)' : 'Mercado · Vínculo a través del tiempo',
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
    if (G.news) G.news.push(`!${r.realN || r.n}, cuya confianza has ganado; ahora puedes tomarlo como vasallo mediante 'Reclutar talento'.`);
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
  const kingRefusal = h => `${h.n}: "Fui un rey que gobernó una nación. Ahora no puedo ser súbdito de nadie. ...Pero si tu determinación no cambia, vuelve a pedírmelo otro día."`;
  const kingAccept = h => `${h.n}: "Me negué durante dos meses, pero tu determinación no se ha doblegado. Muy bien: dejo la corona y prestaré mi fuerza a tu camino."`;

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
          const c2 = await ask(`${h.n}(${h.title}) — los buscaste de nuevo.`,
            [left ? `Pedirle de nuevo que sea tu vasallo (${left} mes(es) más de rechazo)` : 'Pedirle de nuevo que sea tu vasallo', 'Rendirse'],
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
            `${h.n}: "${h.quote}"\nTras revelar su verdadera identidad, ${h.n}(${h.title}) pregunta qué piensas hacer.`,
            [KING_IDS.has(h.id) ? `Pedirle que sea tu vasallo (los reyes se niegan durante más de ${KING_REFUSE_MONTHS} meses)` : 'Pedirle que logren juntos una gran obra (desbloquea el reclutamiento de vasallos)', 'Tomarlo como maestro y pedirle consejo (atributos +3 · fama +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: "¡Muy bien! Llámame de nuevo en una taberna o mediante Reclutar talento. Te prestaré mi fuerza."`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`[Rumor del mercado] ${pickH.rumor}`, 'hero_rumor'];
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
        `Un buhonero llega corriendo sin aliento desde el mercado y te agarra de la manga.\n"¡Señor, espere un momento! ¡Ahora mismo en este ${curCity.name} pueblo ha aparecido una persona extraordinaria!\n『${hereUnfound.rumor}』\n¿Irás a conocerlos tú mismo?"`,
        [`Ir a buscarlo ahora mismo (${hereUnfound.disguiseJob} encuentro)`, 'Los buscaré más tarde entre la gente de la ciudad'],
        { n: 'Buhonero del mercado', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>Aparece en: ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? 'Despertado' : 'Descubierto'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? 'Rey · Especial' : 'Rey'} · no puede ser vasallo</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>Fue${h.st.str} Int${h.st.int} Tác${h.st.tac} Car${h.st.cha} Com${h.st.biz} Fab${h.st.cra}</small><small><b>Ventaja:</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>Ver biografía · crónica</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`Códice Biográfico de Personajes (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', 'Todos'], ['king', 'Reyes de Joseon'], ['hero', 'Príncipes · Generales'], ['ancient', 'Tres Reinos · Goryeo'], ['heroine', 'Heroínas']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← Info del personaje</button>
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
          btn.textContent = `★ Códice Biográfico (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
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