/* timeheroes1130_pl.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: 'Gwanggaeto Wielki', realName: 'Go Dam-deok', hj: '廣開土大王', title: 'Wielki Król Yeongnak',
      era: 'Goguryeo', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: 'Północny łowca koni', trueJob: 'Wielki Król Yeongnak z Goguryeo',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: 'Szyk Żelaznej Kawalerii', desc: 'Siła bojowa kawalerii +30%, prędkość marszu na północy +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Plotka głosi, że olbrzymi jeździec spogląda ponad rzeką Amnok z targowisk Pjongjangu i Hoeryongu.',
      rumor: 'W okolicach Pjongjangu i Hoeryongu pojawił się olbrzym, który jednym koniem przegania jurcheńską jazdę. Ma oczy jak cesarz.',
      quote: 'Jakże rozległe ziemie Goguryeo skurczyły się tak bardzo! Otwórzmy Liaodong raz jeszcze!',
      cutsceneLine: 'Przebijając tysiąc lat, sztandar Yeongnak znów łopocze na północnym wietrze.',
      bio: '19. król Goguryeo. Wstąpił na tron w wieku osiemnastu lat, podbił Baekje, Kitanów, Sushenów i Późne Yan, uratował Silla i panował jako hegemon Azji Północno-Wschodniej. Żal po śmierci w wieku trzydziestu dziewięciu lat rozdarł szczelinę w czasie, a on zstąpił na północ Joseon.',
      chron: [[391, 'Wstępuje na tron jako 19. król Goguryeo, ogłasza erę Yeongnak'], [396, 'Podbija 58 fortec i 700 wsi Baekje'], [400, 'Ratuje Silla i odpiera najazdy Wa'], [412, 'Umiera; wzniesiono Stelę Gwanggaeto']]
    },
    {
      id: 'eulji', n: 'Eulji Mundeok', realName: 'Eulji Mundeok', hj: '乙支文德', title: 'Strateg znad Salsu',
      era: 'Goguryeo', reign: 'Bitwa nad Salsu w 612', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: 'Przewoźnik z rzeki Cheongcheon', trueJob: 'Wielki Kanclerz Goguryeo',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: 'Taktyka powodzi nad Salsu', desc: 'Straty wroga w obronie i obronie oblężniczej +35%, mowa dyplomatyczna +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Dziwny stary przewoźnik recytujący wiersze pięciosylabowe przebywa na przeprawie Cheongcheon w Anju.',
      rumor: 'Mówią, że stary przewoźnik z przeprawy Cheongcheon w Anju recytuje plany zgładzenia wielkiej armii, patrząc tylko na głębokość rzeki.',
      quote: 'Twój boski plan sięgnął nieba; teraz, znając umiar, czemu się nie wycofać?',
      cutsceneLine: 'Nad falami Cheongcheon rozbrzmiewa wiersz, który tysiąc lat temu pochłonął armię Sui.',
      bio: 'Sławny generał i minister króla Yeongyang z Goguryeo. W 612 rozgromił liczącą 1,13 miliona żołnierzy inwazję Sui pozornymi odwrotami i bitwą nad Salsu. Tysiąc lat później znów siedzi na przeprawie Cheongcheon i obserwuje ruchy wroga.',
      chron: [[612, 'Rozgromuje 300-tysięczny oddział Sui Yu Zhongwena nad Salsu (rzeka Cheongcheon)'], [612, 'Pisze wiersz do generała Sui Yu Zhongwena']]
    },
    {
      id: 'gyebaek', n: 'Gyebaek', realName: 'Gyebaek', hj: '階伯', title: 'Generał Przysięgłych na Śmierć z Hwangsanbeol',
      era: 'Baekje', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: 'Mistrz sztuk walki z Gongsanseong', trueJob: 'Wielki Generał Dalsol z Baekje',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: 'Pięć Tysięcy Przysięgłych na Śmierć', desc: 'Atak sojuszników +40% przy przewadze wroga, odporność na spadek morale' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: 'Małomówny mistrz z dojo w Gongju co noc poleruje zakrwawiony miecz.',
      rumor: 'W dojo przy jamenie w Gongju jest szermierz, który każdą walkę toczy, jakby chodziło o jego życie. Zdaje się nosić w sobie głęboką historię.',
      quote: 'W tym życiu nie będę walczył, by zginąć, lecz by żyć i chronić lud.',
      cutsceneLine: 'Na tle czerwonego zachodu słońca nad Hwangsanbeol ostatni generał Baekje przysięgły na śmierć znów dobywa miecza.',
      bio: 'Dalsol Baekje za króla Uija. W 660 z 5000 przysięgłych na śmierć czterokrotnie odparł pod Hwangsanbeol 50-tysięczne wojska Silla Kim Yu-sina, walcząc do końca. Niezłomny wojownik, który zstąpił nad brzegi rzeki Geum, niosąc żałobę po upadłym królestwie.',
      chron: [[660, 'Dowodzi 5000 przysięgłych na śmierć, wygrywa 4 bitwy pod Hwangsanbeol, po czym ginie w chwale']]
    },
    {
      id: 'kimyusin', n: 'Kim Yu-sin', realName: 'Kim Yu-sin', hj: '金庾信', title: 'Wielki Król Heungmu',
      era: 'Silla', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: 'Wielki mistrz dojo w Gyeongju', trueJob: 'Wielki Gakgan Silla',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: 'Yonghwa Hyangdo', desc: 'Szkolenie jednostek +5 automatycznie co miesiąc, powodzenie sojuszy dyplomatycznych +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: 'Dostojny stary generał naucza dyscypliny Hwarang w akademii i dojo w Gyeongju.',
      rumor: 'W Gyeongju pojawił się stary generał, którego miecz rozłupałby skały Danseoksan. Młodzi wojownicy ciągną do niego tłumnie.',
      quote: 'Aby dokonać wielkiego dzieła, trzeba najpierw ściąć własne żądze. Prawo wojskowe jest kręgosłupem państwa.',
      cutsceneLine: 'Gdy rozbrzmiewa miecz z Danseoksan, wkracza generał Silla, który zjednoczył Trzy Królestwa.',
      bio: 'Sławny generał, który poprowadził Hwarang Yonghwa Hyangdo do zwycięstw pod Hwangsanbeol, w twierdzy Maeso i pod Gibeolpo, dopełniając zjednoczenia Trzech Królestw. Pośmiertnie uhonorowany jako Wielki Król Heungmu, pragnie przywrócić dyscyplinę chwiejącemu się Joseon.',
      chron: [[609, 'Zostaje Hwarangiem w wieku 15 lat i tworzy Yonghwa Hyangdo'], [660, 'Zwycięstwo w bitwie pod Hwangsanbeol'], [668, 'Podbija Goguryeo i przewodzi zjednoczeniu Trzech Królestw'], [673, 'Umiera; pośmiertnie otrzymuje tytuł Wielkiego Króla Heungmu']]
    },
    {
      id: 'gungye', n: 'Gungye', realName: 'Gungye', hj: '弓裔', title: 'Budda Maitreja · Pan Taebong',
      era: 'Taebong', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: 'Jednooki mnich górski (taoista)', trueJob: 'Maitreja, Pan Taebong',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: 'Czytanie w sercach Gwansim', desc: 'Szpiegostwo i zbieranie informacji +40%, wczesne wykrywanie oszustw i spisków buntowniczych' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: 'Mnich w złotej przepasce na oku, który widzi ludziom w serca, przebywa w karczmie w Chuncheon lub Gaeseong.',
      rumor: 'Na targu w Chuncheon jest jednooki mnich; jedno jego spojrzenie i skorumpowani urzędnicy sami wyznają winy. Dziwna sprawa.',
      quote: 'Kto tam zakasłał! ...A jednak w twoich oczach nie ma kłamstwa.',
      cutsceneLine: 'Za złotą przepaską błyska spojrzenie Maitreji, które przenika każde kłamstwo pod niebem.',
      bio: 'Wyrzucony syn rodu królewskiego Silla, który założył Późne Goguryeo (Taebong). Otworzył burzliwą epokę błyskotliwą oratorią i reformami, lecz szaleństwo u schyłku życia sprawiło, że obalił go Wang Geon. Po przekroczeniu czasu to, czy zostanie zbawcą, czy tyranem, zależy od jego pana.',
      chron: [[901, 'Zakłada Późne Goguryeo'], [904, 'Zmienia nazwę państwa na Majin, przenosi stolicę do Cheorwon'], [911, 'Zmienia nazwę państwa na Taebong'], [918, 'Obalony w zamachu Wang Geona i ginie']]
    },
    {
      id: 'ganggamchan', n: 'Gang Gam-chan', realName: 'Gang Gam-chan', hj: '姜邯贊', title: 'Wcielenie Gwiazdy Literatury',
      era: 'Goryeo', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: 'Fizjonomista z Nakseongdae · stary nauczyciel wiejski', trueJob: 'Naczelny Dowódca Goryeo',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: 'Burza Gwiju', desc: 'Badania +25%, straty sojuszników w deszczu i obronie oblężniczej -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: 'Niski, lecz uczony stary nauczyciel, znawca nocnego nieba i sztuki wojennej, mieszka w akademii w Hanyang lub Uiju.',
      rumor: 'Mały stary nauczyciel z akademii w Hanyang przepowiedział ulewę z trzydniowym wyprzedzeniem, patrząc tylko na wiatr. To nie jest zwykły uczony.',
      quote: 'Wódz musi odczytać wiatry nieba i drogi wodne ziemi, zanim dobędzie miecza.',
      cutsceneLine: 'Gdy Gwiazda Literatury spada z nocnego nieba, stary minister, który rozbił sto tysięcy Kitanów, się uśmiecha.',
      bio: 'Sławny minister i generał Goryeo, zwany wcieleniem Gwiazdy Literatury. Po siedemdziesiątce poprowadził wojska jako naczelny dowódca i w 1019 wytępił 100-tysięczną armię Kitanów Xiao Paiyi w bitwie pod Gwiju.',
      chron: [[983, 'Zdobywa pierwsze miejsce na egzaminie urzędniczym'], [1018, 'Mianowany dowódcą polowym Północnego Zachodu'], [1019, 'Taktyka powodzi pod Heunghwajin i wielkie zwycięstwo pod Gwiju'], [1031, 'Umiera w wieku 84 lat']]
    },
    {
      id: 'cheok', n: 'Cheok Jun-gyeong', realName: 'Cheok Jun-gyeong', hj: '拓俊京', title: 'Święty Miecza Goryeo',
      era: 'Goryeo', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: 'Łowca tygrysów z Hamheung', trueJob: 'Oficer północno-wschodni Goryeo',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: 'Samotny Okrzyk Wojenny', desc: 'Wygrane pojedynki +40%, prędkość przebijania murów w oblężeniach x2' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: 'Myśliwy o potwornej sile, który gołymi rękami rąbie jazdę Jurchenów, wędruje po łowiskach Hamheung i Gyeongseong.',
      rumor: 'Mówią, że na łowiskach Hamheung mieszka szalony szermierz, który w pojedynkę rąbie zarówno tygrysy, jak i najeźdźców Jurchenów.',
      quote: 'Nie potrzebuję słodyczy władzy. Wskaż mi tylko wrogą bramę, którą mam zrąbać!',
      cutsceneLine: 'Jeden miecz przeskakuje mur i rozcina serce wrogich szeregów.',
      bio: 'Legendarny święty miecza z połowy Goryeo, który wraz z Yun Gwanem zakładał Dziewięć Fortec Północnego Wschodu, samotnie szarżując w szeregi wroga, by otworzyć bramy Yeongju i Gilju. Po politycznych wstrząsach i wygnaniu powraca jako czysty wojownik.',
      chron: [[1107, 'Służy jako porucznik w Byeolmuban Yun Gwana w wyprawie przeciw Jurchenom'], [1108, 'Samotnie wdziera się do fortec Yeongju i Gilju'], [1126, 'Tłumi bunt Yi Ja-gyeoma, po czym traci władzę']]
    },
    {
      id: 'gongmin', n: 'Król Gongmin', realName: 'Wang Jeon', hj: '恭愍王', title: 'Reformator antyjuański · Genialny malarz',
      era: 'Goryeo', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: 'Malarz-pustelnik z Gaeseong', trueJob: '31. król Goryeo',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: 'Polowanie w Górach Niebiańskich', desc: 'Badania nad kulturą i sztuką +35%, kara za odrzucanie obcych żądań zmniejszona o połowę' },
      synergy: ['gungye'], unlockFr: 30,
      hint: 'Na ruinach Manwoldae w Gaeseong szlachetny malarz płacze, malując portret swojej królowej.',
      rumor: 'Na targu w Gaeseong jest młody pan, którego jeden pędzel ożywia góry i rzeki. To nie jest zwykły malarz.',
      quote: 'Zerwałem łańcuchy Yuan i odzyskałem północ... tym razem doprowadzę niezależne reformy do końca.',
      cutsceneLine: 'Przez mgłę w kolorze celadonu Goryeo wyłania się król-reformator, niosący pędzel i ducha niepodległości.',
      bio: '31. król Goryeo. Oczyścił dwór ze stronnictwa proyuańskiego, siłą odzyskał komanderię Ssangseong i był utalentowanym malarzem i kaligrafem. Jego reformy zachwiały się po śmierci księżniczki Noguk; w Gaeseong za Joseon marzy o nich na nowo.',
      chron: [[1351, 'Wstępuje na tron jako 31. król Goryeo'], [1356, 'Czystka Gi Cheola i odzyskanie komanderii Ssangseong'], [1366, 'Ustanawia Zarząd Reformy Ziemi i Niewolników'], [1374, 'Zamordowany']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: 'Następca Tronu Sado', realName: 'Yi Seon', hj: '思悼世子', title: 'Pechowy Książę-Wojownik',
      era: 'Joseon', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: 'Zamaskowany instruktor sztuk walki', trueJob: 'Następca Tronu Jangheon z Joseon',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: 'Osiemnaście Sztuk Walki', desc: 'Atak jednostek walki wręcz +25%, efektywność treningu bojowego x2' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: 'Zamaskowany wojownik wymachujący drewnianym mieczem pojawia się co noc w dojo w Hanyang lub Suwon.',
      rumor: 'W dojo w Suwon zamaskowany mężczyzna co noc wykonuje osiemnaście sztuk walki Joseon. Ma smutne oczy.',
      quote: 'Mrok skrzyni na ryż dobiegł końca! Mieczem i duchem będę strzegł świata, o którym marzył mój syn San.',
      cutsceneLine: 'Za rozbitą drewnianą skrzynią na ryż stłumiony duch miecza księcia-wojownika rozcina nocne niebo.',
      bio: 'Syn Yeongjo i ojciec Jeongjo. Uzdolniony w sztukach walki i sztukach pięknych, zginął w skrzyni na ryż w Incydencie Imo wśród walk frakcji i konfliktu z ojcem. Po przekroczeniu czasu odzyskał swojego ducha wojownika.',
      chron: [[1735, 'Narodziny'], [1749, 'Rozpoczyna regencję'], [1762, 'Umiera w wieku 28 lat w Incydencie Imo']]
    },
    {
      id: 'sohyeon', n: 'Następca Tronu Sohyeon', realName: 'Yi Wang', hj: '昭顯世子', title: 'Pechowy Książę-Reformator',
      era: 'Joseon', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: 'Tłumacz zachodnich nauk · kupiec z Pekinu', trueJob: 'Następca Tronu Sohyeon z Joseon',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'Globus Niebieski Adama Schalla', desc: 'Zysk z handlu zamorskiego +35%, czas badań nad technologią zachodnią i nowoczesną -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: 'Młody tłumacz niosący zachodnie księgi astronomiczne i mapę świata często bywa na targach w Uiju i Hanyang.',
      rumor: 'Na targu w Uiju jest tłumacz, który poznał astronomię od zachodniego księdza w Pekinie. Jego zmysł do interesów też jest genialny.',
      quote: 'To nie czas, by tylko przeklinać ich jako barbarzyńców. Dzięki zachodniej nauce musimy przesunąć Joseon o 100 lat naprzód!',
      cutsceneLine: 'Gdy mosiężny globus niebieski się obraca, zamknięte drzwi reform Joseon znów się otwierają.',
      bio: 'Najstarszy syn Injo. Jako zakładnik w Shenyang po inwazji Qing prowadził wielką farmę, by wykupić jeńców Joseon, i uczył się zachodniej nauki od ojca Adama Schalla. Niosąc żal po tajemniczej śmierci wkrótce po powrocie do kraju, podaje rękę podróżnikowi w czasie.',
      chron: [[1612, 'Narodziny'], [1637, 'Zaczyna życie zakładnika w Shenyang po inwazji Qing'], [1644, 'Spotyka Adama Schalla w Pekinie'], [1645, 'Umiera nagle dwa miesiące po powrocie do kraju']]
    },
    {
      id: 'yisunsin', n: 'Yi Sun-sin', realName: 'Yi Sun-sin', hj: '李舜臣', title: 'Lord Chungmu · Bóg Wojny Mórz',
      era: 'Joseon', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: 'Yi Sun-sin',
      cities: ['suncheon', 'naju'], disguiseJob: 'Dowódca Marynarki Lewej Jeolla · mistrz cieśla stoczniowy', trueJob: 'Dowódca Marynarki Trzech Prowincji',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: 'Szyk Skrzydeł Żurawia · Żółwi Okręt', desc: 'Siła bojowa floty +50%, koszt budowy okrętów wojennych -30%, zużycie zapasów -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Prawy dowódca oglądający plany żółwiego okrętu przebywa na przeprawie i w jamenie w Suncheon.',
      rumor: 'W porcie Suncheon dowódca buduje dziwny, okuty żelazem okręt wojenny. Lud podąża za nim jak za samym niebem.',
      quote: 'Wasz sługa wciąż ma dwanaście okrętów. Kto szuka śmierci, przeżyje; kto szuka życia, zginie.',
      cutsceneLine: 'Bębny rozbrzmiewają nad flotą rozpostartą jak skrzydła żurawia, rozcinając wzburzone fale Morza Południowego.',
      bio: 'Święty bohater wojny Imjin, który ustanowił legendę 23 zwycięstw w 23 bitwach. Zniszczył japońską flotę pod Okpo, Hansando, Myeongnyang i Noryang, ratując kraj, i osiągnął samodzielną obronę dzięki budowie żółwich okrętów i farm wojskowych.',
      chron: [[1545, 'Urodzony w Hanyang'], [1591, 'Mianowany Dowódcą Marynarki Lewej Jeolla'], [1592, 'Wielkie zwycięstwa pod Okpo i Hansando'], [1597, 'Wielkie zwycięstwo pod Myeongnyang z 13 okrętami'], [1598, 'Ginie w bitwie pod Noryang']]
    },
    {
      id: 'nami', n: 'Nam I', realName: 'Nam I', hj: '南怡', title: 'Młody Generał z Baekdusan',
      era: 'Joseon', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: 'Młody oficer północy', trueJob: 'Minister Wojny Joseon',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: 'Duch Pieśni Wyprawy Północnej', desc: 'Atak w walkach na północy i w Mandżurii +30%, nagrody za tłumienie rebelii x1.5' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Dziarskiego młodego wojownika recytującego wiersze o Baekdusan można spotkać w karczmach Gyeongseong i Hoeryong.',
      rumor: 'W karczmie w Hoeryong pojawił się dwudziestosześcioletni młody generał, który jednym zamachem ściął dziesiątki Jurchenów, a potem recytował poezję.',
      quote: 'Starłbym kamienie Baekdusan, ostrząc miecz, i wypiłbym rzekę Duman, poiąc konie!',
      cutsceneLine: 'W północnym wietrze błyska długi miecz młodego generała niosącego ducha Baekdusan.',
      bio: 'Genialny generał, który w wieku siedemnastu lat zajął pierwsze miejsce na egzaminie wojskowym, a w dwudziestym szóstym został Ministrem Wojny, tłumiąc bunt Yi Si-ae i Jurchenów z Jianzhou. Uwolniony od żalu śmierci w wieku dwudziestu ośmiu lat przez fałszywe oskarżenie Yu Ja-gwanga, znów rusza na północ.',
      chron: [[1441, 'Narodziny'], [1457, 'Zajmuje pierwsze miejsce na egzaminie wojskowym w wieku 17 lat'], [1467, 'Tłumi bunt Yi Si-ae i Jurchenów z Jianzhou'], [1468, 'Stracony w wieku 28 lat pod fałszywym zarzutem zdrady']]
    },
    {
      id: 'kimdeokryeong', n: 'Kim Deok-ryeong', realName: 'Kim Deok-ryeong', hj: '金德齡', title: 'Lord Chungjang · Porucznik z Mudeungsan',
      era: 'Joseon', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: 'Łowca tygrysów z Mudeungsan', trueJob: 'Przywódca ochotniczej armii Chungyongjang z Honam',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: 'Porucznik z wioski Seokjeo', desc: 'Koszt werbunku ochotników -40% · rekruci +50%, walka w górach +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: 'Młodzieniec o potwornej sile, który gołymi rękami łapie górskie tygrysy, mieszka na łowiskach Gwangju.',
      rumor: 'Na Mudeungsan w Gwangju jest łowca tygrysów, który wymachuje stugeunową żelazną maczugą jak laską. Japończycy drżą na sam dźwięk jego imienia.',
      quote: 'Nawet jeśli dwór we mnie wątpi, gdy lud woła, po prostu biegnę! Ochotnicze armie Honam, za mną!',
      cutsceneLine: 'Z rykiem odbijającym się echem po dolinach Mudeungsan zstępuje skrzydlaty przywódca ochotników.',
      bio: 'Legendarny przywódca ochotników z Mudeungsan w Gwangju. Jego niesamowite sztuki walki mroziły Japończyków, lecz zmarł w więzieniu w wieku dwudziestu dziewięciu lat, fałszywie wplątany w bunt Yi Mong-haka.',
      chron: [[1567, 'Urodzony w Gwangju'], [1593, 'Zbiera ochotniczą armię; Seonjo nadaje mu tytuł Chungyongjang'], [1596, 'Uwięziony pod fałszywymi zarzutami i umiera w więzieniu']]
    },
    {
      id: 'imkyeongeop', n: 'Im Gyeong-eop', realName: 'Im Gyeong-eop', hj: '林慶業', title: 'Lord Chungmin · Tygrys z Baengmasanseong',
      era: 'Joseon', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: 'Im Gyeong-eop',
      cities: ['uiju', 'ganggye'], disguiseJob: 'Magistrat Uiju · kapitan straży północno-zachodniej', trueJob: 'Obrońca Baengmasanseong',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: 'Żelazny Mur Baengmasanseong', desc: 'Obrona oblężnicza +45%, siła bojowa przeciw Qing i Jurchenom +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: 'Krzepki generał stoi na straży północy z jamenu i murów w Uiju.',
      rumor: 'Mówią, że nawet sto tysięcy żołnierzy Qing nie ośmieliło się zaatakować i zawróciło przed Baengmasanseong generała Im z Uiju.',
      quote: 'Dopóki oddycham, ani jeden wrogi żołnierz nie przejdzie przez tę bramę!',
      cutsceneLine: 'W ostrym jak nóż wietrze znad Amnok stoi dumnie strażnik Baengmasanseong, którego unikała nawet armia Qing.',
      bio: 'Sławny generał, który podczas inwazji Qing utrzymał Baengmasanseong w Uiju tak mocno, że armia Qing musiała go obejść. Nie ugiął się nawet przed Hong Taijim, lecz po powrocie do kraju zmarł w więzieniu wskutek oszczerstwa Kim Ja-jeoma.',
      chron: [[1594, 'Urodzony w Chungju'], [1633, 'Buduje Baengmasanseong w Uiju'], [1636, 'Utrzymuje Baengmasanseong podczas inwazji Qing'], [1646, 'Umiera w więzieniu wskutek oszczerstwa']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: 'Taejo Yi Seong-gye', realName: 'Yi Seong-gye', hj: '太祖', title: 'Boski Łucznik, Założyciel Joseon',
      era: 'Joseon', reign: '1392~1398', roleType: 'drifter_king', kingName: 'Taejo',
      cities: ['hamheung', 'jeonju'], disguiseJob: 'Mistrz łucznictwa i łowca z Hamheung', trueJob: 'Taejo, 1. król Joseon',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: 'Nigdy Nie Chybiający Boski Łucznik', desc: 'Walka łuczników i kawalerii +30%, premia za zwycięstwo nad piratami Wa i Jurchenami' },
      synergy: ['taejong'], unlockFr: 30,
      hint: 'Siwowłosy mistrz łucznictwa, który przebija szyszki sosny ze stu kroków, mieszka na łowiskach Hamheung.',
      rumor: 'W Hamheung pojawił się stary generał, który jedną strzałą potrafi przeciąć rzemień hełmu dowódcy piratów.',
      quote: 'Gdy serce drży przy naciąganiu łuku, drży i państwo. Czy otworzysz nową epokę?',
      cutsceneLine: 'Boski łucznik z Hwangsan, władca-założyciel, który otworzył Joseon, naciąga cięciwę.',
      bio: 'Pierwszy król, który pokonał Czerwone Turbany, piratów Wa i Jurchenów w późnym Goryeo i założył Joseon po odwrocie z Wihwado.',
      chron: [[1380, 'Wielkie zwycięstwo pod Hwangsan'], [1388, 'Odwrót z Wihwado'], [1392, 'Zakłada Joseon']]
    },
    {
      id: 'jeongjong', n: 'Jeongjong', realName: 'Yi Bang-gwa', hj: '定宗', title: 'Śmiały Król Gyeokgu',
      era: 'Joseon', reign: '1398~1400', roleType: 'drifter_king', kingName: 'Jeongjong',
      cities: ['gaeseong'], disguiseJob: 'Instruktor gyeokgu z Gaeseong', trueJob: 'Jeongjong, 2. król Joseon',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'Elastyczne Pośrednictwo', desc: 'Zapobiega utracie lojalności poddanych, prędkość szkolenia kawalerii +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: 'Jowialny wojownik, który lubi grać w gyeokgu konno, przebywa na dziedzińcu w Gaeseong.',
      rumor: 'W Gaeseong jest jowialny szlachcic, który gra w gyeokgu jak demon i rozśmiesza wszystkich.',
      quote: 'Zaślepiony władzą traci się nawet braci. Cofnąwszy się o krok, cały świat jest spokojny.',
      cutsceneLine: 'Unikając burzy krwi, 2. król, który wybrał pokój Gaeseong, śmieje się serdecznie.',
      bio: 'Zacięty generał zasłużony w walkach z piratami Wa, po Walce Książąt oddał tron bratu Taejongowi i dożył swych dni jako 2. król.',
      chron: [[1398, 'Wstępuje na tron jako 2. król Joseon'], [1399, 'Przenosi stolicę z powrotem do Gaegyeong'], [1400, 'Abdykuje na rzecz Taejonga']]
    },
    {
      id: 'taejong', n: 'Taejong Yi Bang-won', realName: 'Yi Bang-won', hj: '太宗', title: 'Król Żelaznej Krwi',
      era: 'Joseon', reign: '1400~1418', roleType: 'drifter_king', kingName: 'Taejong',
      cities: ['hanyang', 'gaeseong'], disguiseJob: 'Szermierz żelaznej krwi · intrygant zza kulis', trueJob: 'Taejong, 3. król Joseon',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: 'Władza Królewska Żelaznej Krwi', desc: 'Tłumienie buntowników i potężnych klanów +40%, efektywność poboru podatków +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: 'Intrygant o mroźnym spojrzeniu pije w karczmie w pobliżu Seonjukgyo w Gaeseong lub w Hanyang.',
      rumor: 'W karczmie w Gaeseong mężczyzna recytujący „Cóż to za różnica, tak czy siak” jednym słowem zmroził trzech skorumpowanych urzędników.',
      quote: 'Zniosę całą hańbę i krew. Tobie wystarczy otworzyć epokę pokoju!',
      cutsceneLine: 'Yi Bang-won, król żelaznej krwi, który sam dźwigał ciężar skrwawionej korony, otwiera oczy.',
      bio: '3. król, który w dwóch Walkach Książąt zniósł prywatne armie, ustanowił bezpośrednie rządy Sześciu Ministerstw i system hopae, kładąc fundamenty pod 500 lat rządów Joseon.',
      chron: [[1400, 'Wstępuje na tron jako 3. król Joseon'], [1401, 'Ustanawia bęben petycyjny Sinmungo'], [1413, 'Wprowadza system tabliczek tożsamości hopae'], [1418, 'Abdykuje na rzecz Sejonga']]
    },
    {
      id: 'sejong', n: 'Sejong Wielki', realName: 'Yi Do', hj: '世宗大王', title: 'Mędrzec-Król Wschodu',
      era: 'Joseon', reign: '1418~1450', roleType: 'drifter_king', kingName: 'Sejong',
      cities: ['hanyang'], disguiseJob: 'Wielki uczony konfucjański w odosobnieniu w Hali Mędrców', trueJob: 'Sejong, 4. król Joseon',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: 'Hala Mędrców i Hunminjeongeum', desc: 'Prędkość badań we wszystkich dziedzinach +40%, edukacja i nastroje w miastach rosną co miesiąc' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: 'Łagodny wielki uczony bada nowe litery i instrumenty astronomiczne w akademii i warsztatach w Hanyang.',
      rumor: 'Mówią, że wspaniały uczony z akademii w Hanyang całą noc dyskutuje o nauce jak równy z równym nawet z rzemieślnikiem urodzonym w niewoli.',
      quote: 'Nie ma znaczenia, skąd pochodzi twoja wiedza. Jeśli może uratować głodnych, niepiśmiennych ludzi, pracujmy razem.',
      cutsceneLine: 'Pod nigdy niegasnącymi lampami Hali Mędrców uśmiecha się król-mędrzec, który otworzył światło dwudziestu ośmiu liter.',
      bio: '4. król, który poprowadził największy złoty wiek Joseon, tworząc Hunminjeongeum, dokonując naukowych innowacji, jak deszczomierz i zegar wodny, oraz Czterech Powiatów i Sześciu Garnizonów. Słaby w broni, lecz niezrównany w intelekcie, uroku, rzemiośle i handlu.',
      chron: [[1418, 'Wstępuje na tron jako 4. król'], [1434, 'Kończy zegar wodny Jagyeongnu i czcionkę Gabinja'], [1443, 'Tworzy Hunminjeongeum'], [1446, 'Ogłasza Hunminjeongeum']]
    },
    {
      id: 'munjong', n: 'Munjong', realName: 'Yi Hyang', hj: '文宗', title: 'Projektant Hwacha',
      era: 'Joseon', reign: '1450~1452', roleType: 'drifter_king', kingName: 'Munjong',
      cities: ['hanyang'], disguiseJob: 'Rzemieślnik projektant hwacha z Hanyang', trueJob: 'Munjong, 5. król Joseon',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: 'Hwacha Munjonga', desc: 'Wydajność rzemiosła w warsztatach +35%, siła armat i hwacha +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: 'Delikatny rzemieślnik kaszle, rysując plany hwacha w warsztacie w Hanyang.',
      rumor: 'W warsztacie w Hanyang jest chorowity uczony projektujący wóz, który wystrzeliwuje sto strzał naraz.',
      quote: 'Dopóki ciało mi pozwoli, będę projektował tarczę, by chronić lud i mojego syna.',
      cutsceneLine: 'Nad starannie narysowanym planem hwacha lśni intelekt 5. króla, krótko panującego, lecz błyskotliwego.',
      bio: 'Najstarszy syn Sejonga, genialny monarcha, który kierował rozwojem deszczomierza i hwacha Munjonga oraz skompilował Dongguk Byeonggam, lecz zmarł młodo z powodu wątłego zdrowia.',
      chron: [[1442, 'Jako następca tronu kieruje wynalezieniem deszczomierza'], [1450, 'Wstępuje na tron jako 5. król'], [1451, 'Buduje hwacha i kończy Historię Goryeo']]
    },
    {
      id: 'danjong', n: 'Danjong', realName: 'Yi Hong-wi', hj: '端宗', title: 'Pechowy Chłopiec-Król',
      era: 'Joseon', reign: '1452~1455', roleType: 'prince', kingName: 'Danjong',
      cities: ['wonju'], disguiseJob: 'Młody uczony z Cheongnyeongpo', trueJob: 'Danjong, 6. król Joseon',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: 'Czysta Dusza z Cheongnyeongpo', desc: 'Odbudowa nastrojów społecznych +50%, lojalność poddanych +3 miesięcznie, zapobiega buntom' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: 'W księżycowe noce chłopiec-uczony gra na flecie i recytuje wiersze o kukułce na brzegu rzeki w Wonju.',
      rumor: 'Na nabrzeżu w Wonju młody pan w wieku około siedemnastu lat recytuje żałosne wiersze, a każdy, kto słucha, płacze.',
      quote: 'Tym razem nie będę niczyją marionetką i będę żył dumnie obok ludu.',
      cutsceneLine: 'Z księżycowej mgły Cheongnyeongpo wychodzi jasnooki chłopiec-król.',
      bio: '6. król, który wstąpił na tron w wieku dwunastu lat, utracił go na rzecz wuja Sejo w Przewrocie Gyeyu i w wieku siedemnastu lat otrzymał truciznę w Yeongwol.',
      chron: [[1452, 'Wstępuje na tron w wieku 12 lat jako 6. król'], [1453, 'Przewrót Gyeyu'], [1455, 'Ustępuje jako król-emeryt'], [1457, 'Stracony trucizną w Cheongnyeongpo, Yeongwol']]
    },
    {
      id: 'sejo', n: 'Sejo', realName: 'Yi Yu', hj: '世祖', title: 'Wielki Książę Suyang · Król Żelaznej Pięści',
      era: 'Joseon', reign: '1455~1468', roleType: 'drifter_king', kingName: 'Sejo',
      cities: ['chungju', 'hanyang'], disguiseJob: 'Wojownik na pielgrzymce po świątyniach', trueJob: 'Sejo, 7. król Joseon',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: 'Prawo Jikjeon i Rządy Bezpośrednie', desc: 'Szybkość szkolenia wojskowego i poboru +25%, silniejsze rządy centralne' },
      synergy: ['danjong'], unlockFr: 30,
      hint: 'Imponujący wojownik wędruje między górskimi świątyniami i karczmami w Chungju, porządkując teksty wojskowe.',
      rumor: 'W górskiej świątyni w Chungju przebywa mężczyzna pokryty bliznami, a mimo to emanuje aurą kogoś, kto mógłby dowodzić dziesiątkami generałów.',
      quote: 'Czy mam twarz króla? ...Nie, na razie po prostu zbuduję z wami prawo i dyscyplinę wojskową.',
      cutsceneLine: 'Wielki Książę Suyang, który stał w burzy krwi Gyeyu, przybywa, niosąc ciężką skruchę i ambicję.',
      bio: '7. król, który objął tron w Przewrocie Gyeyu i zbudował silną władzę królewską, przywracając bezpośrednie rządy Sześciu Ministerstw, ustanawiając prawo Jikjeon i rozpoczynając Gyeongguk Daejeon.',
      chron: [[1453, 'Przewrót Gyeyu'], [1455, 'Wstępuje na tron jako 7. król'], [1460, 'Rozpoczyna kompilację Gyeongguk Daejeon'], [1467, 'Tłumi bunt Yi Si-ae']]
    },
    {
      id: 'yejong', n: 'Yejong', realName: 'Yi Hwang', hj: '睿宗', title: 'Młody Król Czternastu Miesięcy',
      era: 'Joseon', reign: '1468~1469', roleType: 'drifter_king', kingName: 'Yejong',
      cities: ['hanyang'], disguiseJob: 'Korektor kodeksu praw z Hanyang', trueJob: 'Yejong, 8. król Joseon',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: 'Reforma Kodeksu Praw', desc: 'Koszt utrzymania bezpieczeństwa i porządku w mieście -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: 'Młody uczony całą noc poprawia artykuły Gyeongguk Daejeon w akademii w Hanyang.',
      rumor: 'W akademii w Hanyang jest młody urzędnik, który całą noc zamartwia się sprawą generała Nam I, poprawiając kodeks praw.',
      quote: 'Naprawię plamy mojego krótkiego panowania i nie pozwolę skrzywdzić żadnego wiernego poddanego.',
      cutsceneLine: 'Przewracając ostatnią kartę Gyeongguk Daejeon, młody 8. król umacnia swoją determinację.',
      bio: '8. król, który zmarł w wieku dwudziestu lat po zaledwie czternastu miesiącach na tronie, gdy Gyeongguk Daejeon było prawie ukończone.',
      chron: [[1468, 'Wstępuje na tron jako 8. król'], [1469, 'Umiera tuż przed ukończeniem Gyeongguk Daejeon']]
    },
    {
      id: 'seongjong', n: 'Seongjong', realName: 'Yi Hyeol', hj: '成宗', title: 'Dokończyciel Gyeongguk Daejeon',
      era: 'Joseon', reign: '1469~1494', roleType: 'drifter_king', kingName: 'Seongjong',
      cities: ['hanyang'], disguiseJob: 'Wielki uczony z Hongmungwan', trueJob: 'Seongjong, 9. król Joseon',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: 'Ogłoszenie Gyeongguk Daejeon', desc: 'Efektywność rozwoju wewnętrznego we wszystkich miastach +25%, edukacja rośnie' },
      synergy: [], unlockFr: 25,
      hint: 'Schludny uczony omawia kodeksy praw i druk w akademii i jamenie w Hanyang.',
      rumor: 'W pobliżu Hongmungwan w Hanyang pojawił się młody wielki uczony biegły w prawie i naukach.',
      quote: 'Tylko gdy prawo stoi prosto, a uczeni mówią prawdę, państwo trwa sto lat.',
      cutsceneLine: 'Trzymając Gyeongguk Daejeon, kręgosłup rządów Joseon, wkracza mądry król konsolidacji.',
      bio: '9. król, który ostatecznie ogłosił Gyeongguk Daejeon i dopełnił instytucje i kulturę Joseon, zakładając Hongmungwan i zatrudniając Sarim.',
      chron: [[1469, 'Wstępuje na tron jako 9. król'], [1485, 'Ostateczne ogłoszenie Gyeongguk Daejeon']]
    },
    {
      id: 'yeonsan', n: 'Yeonsangun', realName: 'Yi Yung', hj: '燕山君', title: 'Szalony Bohemista',
      era: 'Joseon', reign: '1494~1506', roleType: 'drifter_king', kingName: 'Yeonsangun',
      cities: ['ganghwa'], disguiseJob: 'Szalony bohemista z wyspy Ganghwa', trueJob: 'Yeonsangun, 10. król Joseon',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: 'Zakazane Biesiady', desc: 'Dochody z teatru i kultury +40%, premia za zastraszanie podziemia' },
      synergy: [], unlockFr: 30,
      hint: 'Mężczyzna przechyla kielich czerwonego wina i recytuje płomienne wiersze w karczmie na wyspie Ganghwa.',
      rumor: 'W karczmie na Ganghwa jest młody pan, który pisze zdumiewającą poezję, ale wywraca stół, gdy zepsuje mu się humor.',
      quote: 'Całemu światu uczyniłem wrogiem, próbując pomścić łzy krwi mojej matki... Czy mnie nie opuścisz?',
      cutsceneLine: 'Wśród rozsypujących się czerwonych płatków i szalonych wersów objawia się tragiczny tyran.',
      bio: '10. król, zdetronizowany w Restauracji Jungjong po czystkach Muo i Gapja oraz swojej tyranii. Utalentowany w sztuce i poezji, szalał z powodu głębokich ran.',
      chron: [[1494, 'Wstępuje na tron jako 10. król'], [1498, 'Czystka Literatów Muo'], [1504, 'Czystka Literatów Gapja'], [1506, 'Zdetronizowany w Restauracji Jungjong']]
    },
    {
      id: 'jungjong', n: 'Jungjong', realName: 'Yi Yeok', hj: '中宗', title: 'Udręczony Król-Reformator',
      era: 'Joseon', reign: '1506~1544', roleType: 'drifter_king', kingName: 'Jungjong',
      cities: ['hanyang'], disguiseJob: 'Umiarkowany urzędnik z Hanyang', trueJob: 'Jungjong, 11. król Joseon',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: 'Rekomendacja Hyeollyanggwa', desc: 'Pojawianie się wybitnych talentów i sukces werbunku w karczmach i miastach +20%' },
      synergy: [], unlockFr: 25,
      hint: 'Uczony w średnim wieku, rozdarty między reformą a stabilnością, stoi przed jamenem w Hanyang.',
      rumor: 'W Hanyang jest ostrożny szlachcic, który żałuje reform Jo Gwang-jo i szuka talentów.',
      quote: 'Radykalna reforma sprowadza krew; samozadowolenie sprowadza korupcję. Czy zachowasz równowagę?',
      cutsceneLine: 'Przez zawirowania Hungu i Sarim zbliża się 11. król, który szukał złotego środka.',
      bio: '11. król wyniesiony na tron przez Restaurację Jungjong, który próbował reform wraz z Jo Gwang-jo, takich jak Hyeollyanggwa i zniesienie Sogyeokseo.',
      chron: [[1506, 'Wyniesiony na tron przez Restaurację Jungjong'], [1519, 'Czystka Literatów Gimyo']]
    },
    {
      id: 'injong', n: 'Injong', realName: 'Yi Ho', hj: '仁宗', title: 'Osiem Miesięcy Wiosny',
      era: 'Joseon', reign: '1544~1545', roleType: 'drifter_king', kingName: 'Injong',
      cities: ['hanyang'], disguiseJob: 'Synowski uczony z apteki w Hanyang', trueJob: 'Injong, 12. król Joseon',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: 'Łagodny Wiosenny Wiatr', desc: 'Efekt higieny w klinikach i aptekach +40%, bardziej naturalna odbudowa nastrojów społecznych' },
      synergy: [], unlockFr: 25,
      hint: 'Dobry uczony płaci za leki ubogich pacjentów w aptece w Hanyang.',
      rumor: 'W aptece w Hanyang jest anielski uczony, który choć sam wątły, płaci wszystkie rachunki za leki ubogich.',
      quote: 'Wiosna, która trwała tylko osiem miesięcy — teraz pragnę przedłużyć ją razem z tobą.',
      cutsceneLine: 'Z ciepłym wiosennym wiatrem uśmiecha się łaskawy 12. król, który otaczał lud troską.',
      bio: '12. król, dobry i głęboko synowski, który wzbudził wielkie nadzieje wśród Sarim, lecz zmarł po zaledwie ośmiu miesiącach na tronie.',
      chron: [[1544, 'Wstępuje na tron jako 12. król'], [1545, 'Umiera po ośmiu miesiącach na tronie']]
    },
    {
      id: 'myeongjong', n: 'Myeongjong', realName: 'Yi Hwan', hj: '明宗', title: 'Król w Burzy',
      era: 'Joseon', reign: '1545~1567', roleType: 'drifter_king', kingName: 'Myeongjong',
      cities: ['haeju'], disguiseJob: 'Tajny inspektor prowincji Hwanghae', trueJob: 'Myeongjong, 13. król Joseon',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: 'Czystka Bezpieczeństwa w Hwanghae', desc: 'Mniej złodziei i bandytów, efekt inwestycji w bezpieczeństwo +30%' },
      synergy: [], unlockFr: 25,
      hint: 'Młody uczony potajemnie notuje skargi ludu na targu w Haeju.',
      rumor: 'W Haeju pojawił się skrupulatny uczony, który zgłębia plotki o Im Kkeok-jeongu i przeszukuje rejestry skorumpowanych urzędników.',
      quote: 'Wreszcie wolny od cienia krewnych matki, w końcu własnymi oczami widzę łzy ludu.',
      cutsceneLine: 'Zrzucając cień regencji, wkracza 13. król, który stanął na własnych nogach.',
      bio: '13. król, który dążył do osobistych rządów w burzliwych czasach: regencji królowej Munjeong, Czystce Eulsa i buncie Im Kkeok-jeonga.',
      chron: [[1545, 'Wstępuje na tron jako 13. król; Czystka Literatów Eulsa'], [1555, 'Japoński najazd Eulmyo; Rada Obrony Granic staje się stała'], [1559, 'Bunt Im Kkeok-jeonga']]
    },
    {
      id: 'seonjo', n: 'Seonjo', realName: 'Yi Yeon', hj: '宣祖', title: 'Łowca Talentów Burzliwej Epoki',
      era: 'Joseon', reign: '1567~1608', roleType: 'drifter_king', kingName: 'Seonjo',
      cities: ['uiju', 'hanyang'], disguiseJob: 'Uczony-uchodźca z Uiju', trueJob: 'Seonjo, 14. król Joseon',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: 'Oko do Talentów', desc: 'Koszt i trudność werbunku talentów -25%, efektywność wysłanników dyplomatycznych +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: 'Wrażliwy uczony z niepokojem spogląda na południe z przeprawy w Uiju.',
      rumor: 'W karczmie w Uiju jest szlachcic, który potrafi dostrzec talent człowieka jak duch, a jest pełen podejrzeń.',
      quote: 'Tym razem nie ucieknę do Uiju. Jeśli poprowadzisz, zgromadzę dla ciebie talenty królestwa.',
      cutsceneLine: 'Z mgły nad Amnok podnosi głowę 14. król, który zgromadził talenty burzliwej epoki.',
      bio: 'Pierwszy król z bocznej linii, wybrał najlepsze talenty epoki, jak Yi Sun-sin, Ryu Seong-ryong i Heo Jun, lecz musiał przetrwać wojnę Imjin i walki frakcji.',
      chron: [[1567, 'Wstępuje na tron jako 14. król'], [1592, 'Wybucha wojna Imjin; ucieczka do Uiju'], [1598, 'Koniec japońskich inwazji']]
    },
    {
      id: 'gwanghae', n: 'Gwanghaegun', realName: 'Yi Hon', hj: '光海君', title: 'Pragmatyczny Neutralny Dyplomata',
      era: 'Joseon', reign: '1608~1623', roleType: 'drifter_king', kingName: 'Gwanghaegun',
      cities: ['jeju', 'ganghwa'], disguiseJob: 'Zesłany dyplomata z Jeju', trueJob: 'Gwanghaegun, 15. król Joseon',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: 'Pragmatyczna Neutralna Dyplomacja', desc: 'Koszt dyplomacji -30%, dochód z handlu na mocy Prawa Daedong +25%, prędkość odbudowy powojennej x2' },
      synergy: [], unlockFr: 30,
      hint: 'Bystry zesłaniec w porcie na Jeju rozprawia o stanie Ming, Późnego Jin i Japonii za morzem.',
      rumor: 'Ekscentryk zesłany na Jeju przejrzał na wylot plan ratowania kraju między Ming a Późnym Jin.',
      quote: 'Czy zasady napełniają brzuchy ludu? Samo przetrwanie jest największą sprawą!',
      cutsceneLine: 'Wobec wzburzonego morskiego wiatru Jeju błyska oczami pragmatyczny król wyprzedzający swoją epokę.',
      bio: '15. król, który odbudował powojenne Joseon dzięki Prawu Daedong, Dongui Bogam i neutralnej dyplomacji między Ming a Późnym Jin, lecz został zdetronizowany w Restauracji Injo.',
      chron: [[1608, 'Wstępuje na tron jako 15. król; Prawo Daedong wprowadzone w Gyeonggi'], [1613, 'Publikuje Dongui Bogam'], [1619, 'Wysyła oddziały Gang Hong-ripa; neutralna dyplomacja'], [1623, 'Zdetronizowany w Restauracji Injo']]
    },
    {
      id: 'injo', n: 'Injo', realName: 'Yi Jong', hj: '仁祖', title: 'Udręka Namhansanseong',
      era: 'Joseon', reign: '1623~1649', roleType: 'drifter_king', kingName: 'Injo',
      cities: ['ganghwa', 'hanyang'], disguiseJob: 'Uczony patrolujący Namhansanseong', trueJob: 'Injo, 16. król Joseon',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: 'Edykt o Naprawie Murów', desc: 'Koszt budowy i naprawy murów -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: 'Głęboko zatroskany szlachcic krąży po murach wyspy Ganghwa, wpatrując się w północ.',
      rumor: 'Na Ganghwa jest szlachcic oglądający mury, który mówi, że nigdy więcej nie zniesie hańby Samjeondo.',
      quote: 'Może Sohyeon miał rację... Tym razem pomóż zbudować siłę do obrony kraju.',
      cutsceneLine: 'Przebijając chłód zaśnieżonego Namhansanseong, 16. król znów umacnia swoją determinację.',
      bio: '16. król, wyniesiony na tron przez Restaurację Injo, który przetrwał bunt Yi Gwala oraz inwazje Jeongmyo i Byeongja.',
      chron: [[1623, 'Wyniesiony na tron przez Restaurację Injo'], [1627, 'Inwazja Mandżurów Jeongmyo'], [1636, 'Inwazja Qing Byeongja']]
    },
    {
      id: 'hyojong', n: 'Hyojong', realName: 'Yi Ho', hj: '孝宗', title: 'Król-Muszkieter Wyprawy Północnej',
      era: 'Joseon', reign: '1649~1659', roleType: 'drifter_king', kingName: 'Hyojong',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Instruktor muszkieterów Eoyeongcheong', trueJob: 'Hyojong, 17. król Joseon',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: 'Armia Północna Eoyeongcheong', desc: 'Siła ognia jednostek z lontowkami i karabinami +25%, morale wyprawy północnej rośnie' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: 'Krzepki instruktor szkoli elitarnych muszkieterów w koszarach i karczmach w Pjongjangu.',
      rumor: 'W Pjongjangu jest krzepki oficer, który uczy strzelectwa jak duch. Mówią, że aż rwie się do uderzenia na północ.',
      quote: 'Nie zapomniałem smutku Shenyang! Odzyskajmy ducha północy z elitarnymi muszkieterami!',
      cutsceneLine: 'Za placem ćwiczeń gęstym od dymu prochowego wydaje rozkazy 17. król, który marzy o wyprawie północnej.',
      bio: '17. król, który przezwyciężył smutek lat zakładnictwa w Shenyang, rozbudował Eoyeongcheong, by przygotować wyprawę północną, i wygrał wyprawy przeciw Rosjanom.',
      chron: [[1649, 'Wstępuje na tron jako 17. król'], [1654, 'Zwycięstwo w 1. wyprawie przeciw Rosjanom'], [1658, 'Zwycięstwo w 2. wyprawie przeciw Rosjanom']]
    },
    {
      id: 'hyeonjong', n: 'Hyeonjong', realName: 'Yi Yeon', hj: '顯宗', title: 'Król Pomocy w Głodzie',
      era: 'Joseon', reign: '1659~1674', roleType: 'drifter_king', kingName: 'Hyeonjong',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Urzędnik pomocy w Głodzie Gyeongsin', trueJob: 'Hyeonjong, 18. król Joseon',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: 'Pomoc Jinhyulcheong', desc: 'Szkody od suszy i głodu -50%, prędkość odbudowy rolnictwa i ludności x2' },
      synergy: [], unlockFr: 25,
      hint: 'Urzędnik rozdaje ziarno głodującym na targach w Hanyang lub Cheongju.',
      rumor: 'Na targu w Cheongju jest dobry urzędnik pomocy, który otworzył spichlerze, by nakarmić głodnych.',
      quote: 'Jeśli lud umrze z głodu, na cóż się zda spór o obrzędy żałobne! Najpierw zasadźmy rośliny na czas głodu.',
      cutsceneLine: 'Zbliża się 18. król, który dzielił się ziarnem jak słodkim deszczem na wyschnięte pola.',
      bio: '18. król, który starał się nieść ulgę ludowi i rozszerzać Prawo Daedong wśród sporów Yesong i najgorszej katastrofy Joseon, Głodu Gyeongsin.',
      chron: [[1659, 'Wstępuje na tron jako 18. król'], [1670, 'Kieruje pomocą w Głodzie Gyeongsin']]
    },
    {
      id: 'sukjong', n: 'Sukjong', realName: 'Yi Sun', hj: '肅宗', title: 'Gracz Sangpyeong Tongbo',
      era: 'Joseon', reign: '1674~1720', roleType: 'drifter_king', kingName: 'Sukjong',
      cities: ['dongnae', 'hanyang'], disguiseJob: 'Handlarz pieniędzmi Sangpyeong Tongbo', trueJob: 'Sukjong, 19. król Joseon',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: 'Obieg Sangpyeong Tongbo', desc: 'Dochód ze wszystkich sklepów i targów +30%, marża handlowa +20%' },
      synergy: [], unlockFr: 30,
      hint: 'Wielki kupiec rozprawia o obiegu monet i obronie Ulleungdo na targach w Dongnae i Hanyang.',
      rumor: 'Na targu w Dongnae pojawił się wielki kupiec, który jednym sznurem Sangpyeong Tongbo porusza ceny w ośmiu prowincjach.',
      quote: 'Pieniądz musi płynąć, by państwo żyło, a kamienie graniczne muszą stać, by zachować terytorium!',
      cutsceneLine: 'Z czystym brzękiem monet Sangpyeong Tongbo wkracza 19. król silnej władzy królewskiej.',
      bio: '19. król, który sprawował silną władzę królewską wśród zmian frakcji, wprowadził Sangpyeong Tongbo do obiegu w całym kraju, wzniósł stelę graniczną na Baekdusan i poparł obronę Ulleungdo przez An Yong-boka.',
      chron: [[1674, 'Wstępuje na tron jako 19. król'], [1678, 'Ogólnokrajowy obieg Sangpyeong Tongbo'], [1712, 'Wznosi stelę graniczną na Baekdusan']]
    },
    {
      id: 'gyeongjong', n: 'Gyeongjong', realName: 'Yi Yun', hj: '景宗', title: 'Łagodny Król-Kaligraf',
      era: 'Joseon', reign: '1720~1724', roleType: 'drifter_king', kingName: 'Gyeongjong',
      cities: ['hanyang'], disguiseJob: 'Kaligraf z apteki w Hanyang', trueJob: 'Gyeongjong, 20. król Joseon',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: 'Łagodne Rządy Cnoty', desc: 'Łagodzi konflikty między poddanymi, dochody z warsztatów kultury i kaligrafii +25%' },
      synergy: [], unlockFr: 25,
      hint: 'Łagodny uczony cicho pisze kaligrafię obok apteki w Hanyang.',
      rumor: 'Uczony przebywa w aptece w Hanyang; wątły ciałem, lecz jego pismo i charakter są czyste jak jadeit.',
      quote: 'Zamiast ostrza walk frakcji chciałbym koić serca ciepłą dawką leku i kaligrafią.',
      cutsceneLine: 'Z cichym zapachem tuszu wita cię 20. król, który zachował łagodność wśród zawirowań.',
      bio: '20. król, syn Jang Hui-bin, który zachował łagodną naturę mimo wątłego zdrowia i wichury Czystki Sinim.',
      chron: [[1720, 'Wstępuje na tron jako 20. król'], [1724, 'Umiera']]
    },
    {
      id: 'yeongjo', n: 'Yeongjo', realName: 'Yi Geum', hj: '英祖', title: 'Stary Król Tangpyeong i Gyunyeok',
      era: 'Joseon', reign: '1724~1776', roleType: 'drifter_king', kingName: 'Yeongjo',
      cities: ['hanyang'], disguiseJob: 'Nadzorca pogłębiania Cheonggyecheon', trueJob: 'Yeongjo, 21. król Joseon',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: 'Polityka Tangpyeong · Prawo Gyunyeok', desc: 'Koszt robót inżynieryjnych, budowy dróg i kanałów -35%, stabilne wpływy z podatków i wyższe nastroje społeczne' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: 'Skrupulatny starzec osobiście bada kanał Cheonggyecheon w Hanyang i poganiając robotników.',
      rumor: 'Nad strumieniem w Hanyang jest stary nadzorca, który grzmi, że podatek od sukna wojskowego trzeba zmniejszyć o połowę, a kanały oczyścić.',
      quote: 'Rządziłem 52 lata i karmiłem lud... a jednak własnemu synowi Seonowi nie potrafiłem być ojcem.',
      cutsceneLine: 'Nad nowym korytem Cheonggyecheon stoi, wsparty na lasce, Yeongjo, najdłużej panujący król-restaurator Joseon.',
      bio: '21. król, który panował 52 lata i poprowadził odrodzenie Joseon polityką Tangpyeong, Prawem Gyunyeok i pogłębieniem Cheonggyecheon, lecz pozostawił tragedię Następcy Tronu Sado.',
      chron: [[1724, 'Wstępuje na tron jako 21. król'], [1750, 'Wprowadza Prawo Gyunyeok'], [1760, 'Kończy pogłębianie Cheonggyecheon']]
    },
    {
      id: 'jeongjo', n: 'Jeongjo', realName: 'Yi San', hj: '正祖', title: 'Król-Reformator · Architekt Hwaseong',
      era: 'Joseon', reign: '1776~1800', roleType: 'drifter_king', kingName: 'Jeongjo',
      cities: ['suwon', 'hanyang'], disguiseJob: 'Mistrz budowniczy z Suwon Hwaseong · uczony Gyujanggak', trueJob: 'Jeongjo, 22. król Joseon',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: 'Sinhae Tonggong · Budowa Hwaseong', desc: 'Koszt budowy -25%, dochód z handlu +25%, celność i siła łuczników +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: 'Dostojny mistrz budowniczy rozkłada plany żurawia i sprawdza cięciwy na budowie twierdzy w Suwon.',
      rumor: 'W Suwon pojawił się dziwny mistrz budowniczy, który chce zbudować twierdzę z pomocą żurawia i otworzyć wolny handel kupcom.',
      quote: 'Jestem synem Następcy Tronu Sado! Otworzę nowy świt Joseon zdolnościami, nie urodzeniem!',
      cutsceneLine: 'Nad potężnymi murami Suwon Hwaseong rozbrzmiewa stanowczy głos króla-reformatora Jeongjo.',
      bio: '22. król, który poprowadził renesans późnego Joseon, zakładając Gyujanggak, wprowadzając Sinhae Tonggong, budując Suwon Hwaseong i tworząc Jangyongyeong. Biegły w handlu, rzemiośle i naukach.',
      chron: [[1776, 'Wstępuje na tron jako 22. król; zakłada Gyujanggak'], [1791, 'Wprowadza Sinhae Tonggong'], [1796, 'Kończy Suwon Hwaseong']]
    },
    {
      id: 'sunjo', n: 'Sunjo', realName: 'Yi Gong', hj: '純祖', title: 'Król, Który Uwolnił Niewolników Państwowych',
      era: 'Joseon', reign: '1800~1834', roleType: 'drifter_king', kingName: 'Sunjo',
      cities: ['jeongju', 'hanyang'], disguiseJob: 'Uczony kronikarz reform', trueJob: 'Sunjo, 23. król Joseon',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: 'Uwolnienie Niewolników Państwowych', desc: 'Naturalny wzrost ludności miast +30%, wyższe dochody z pracy' },
      synergy: [], unlockFr: 25,
      hint: 'Młody uczony w Jeongju i Hanyang ubolewa nad dyskryminacją północnego zachodu i rządami rodów spowinowaconych.',
      rumor: 'Na targu w Jeongju jest młody uczony, który pali rejestry niewolników państwowych i woła o równość wszystkich ludzi.',
      quote: 'Żal z powodu niezdolności przełamania muru rodów spowinowaconych — tym razem pragnę go rozwiązać z twoją siłą.',
      cutsceneLine: 'Za popiołami płonących rejestrów niewolników 23. król spogląda w nową epokę.',
      bio: '23. król, który uwolnił 66 000 niewolników państwowych, lecz cierpiał pod rządami spowinowaconego rodu Kim z Andong i buntem Hong Gyeong-rae.',
      chron: [[1800, 'Wstępuje na tron jako 23. król'], [1801, 'Uwolnienie Niewolników Państwowych'], [1811, 'Bunt Hong Gyeong-rae']]
    },
    {
      id: 'heonjong', n: 'Heonjong', realName: 'Yi Hwan', hj: '憲宗', title: 'Król Miłośnik Sztuki z Nakseonjae',
      era: 'Joseon', reign: '1834~1849', roleType: 'drifter_king', kingName: 'Heonjong',
      cities: ['hanyang'], disguiseJob: 'Kolekcjoner ksiąg z Nakseonjae', trueJob: 'Heonjong, 24. król Joseon',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: 'Biblioteka Nakseonjae', desc: 'Koszt badań nad księgami, drukiem i kulturą -30%' },
      synergy: [], unlockFr: 25,
      hint: 'Schludny młody uczony zbiera rzadkie księgi i obrazy w księgarni w Hanyang.',
      rumor: 'Młody pan o bystrym oku, który ocenia rzadkie stare księgi jednym spojrzeniem, często zagląda do księgarni w Hanyang.',
      quote: 'Nawet w cieniu rządów spowinowaconych rodów nigdy nie pozwoliłem zgasnąć iskrze ksiąg i sztuki.',
      cutsceneLine: 'Wśród zapachu starych ksiąg w Nakseonjae uśmiecha się młody 24. król miłośnik sztuki.',
      bio: '24. król, który wstąpił na tron w wieku ośmiu lat i mimo rządów spowinowaconych rodów wykazał głębokie mistrzostwo kaligrafii, malarstwa i nauk.',
      chron: [[1834, 'Wstępuje na tron w wieku 8 lat jako 24. król'], [1847, 'Buduje Nakseonjae w Changdeokgung']]
    },
    {
      id: 'cheoljong', n: 'Cheoljong', realName: 'Yi Byeon', hj: '哲宗', title: 'Kawaler z Ganghwa',
      era: 'Joseon', reign: '1849~1863', roleType: 'drifter_king', kingName: 'Cheoljong',
      cities: ['ganghwa'], disguiseJob: 'Drwal i rolnik z Ganghwa', trueJob: 'Cheoljong, 25. król Joseon',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: 'Pług Kawalera z Ganghwa', desc: 'Produkcja rolna +30%, premia za pokojowe rozwiązywanie powstań chłopskich' },
      synergy: [], unlockFr: 25,
      hint: 'Młody rolnik bez zadęcia orze i rąbie drewno na polach wyspy Ganghwa.',
      rumor: 'Na Ganghwa jest młodzieniec doskonały w rolnictwie i ciesielstwie, o którym plotkują, że ma królewską krew.',
      quote: 'Nawet jako król najwygodniej czuję się wśród zapachu ziemi i potu ludu. Ożywmy najpierw rolnictwo!',
      cutsceneLine: 'Z ziemistym zapachem pól Ganghwa przyjaciel ludu, Kawaler z Ganghwa, bierze na ramię swój pług.',
      bio: '25. król, który uprawiał ziemię na Ganghwa, aż w wieku dziewiętnastu lat został królem, i rozumiał trudy ludu głębiej niż ktokolwiek.',
      chron: [[1849, 'Wstępuje na tron jako 25. król'], [1862, 'Powstanie Chłopskie Imsul; powołano Urząd Naprawy Trzech Administracji']]
    },
    {
      id: 'gojong', n: 'Gojong', realName: 'Yi Myeong-bok', hj: '高宗', title: 'Cesarz Gwangmu Cesarstwa Koreańskiego',
      era: 'Joseon', reign: '1863~1907', roleType: 'drifter_king', kingName: 'Gojong',
      cities: ['hanyang'], disguiseJob: 'Dyplomata modernizator · reformator Gwangmu', trueJob: 'Gojong, Pierwszy Cesarz Cesarstwa Koreańskiego',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: 'Reforma Gwangmu · Modernizacja', desc: 'Koszt budowy elektryczności, kolei i nowoczesnych obiektów -30%, negocjacje dyplomatyczne +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: 'Reformator w średnim wieku w Hanyang przegląda tramwaje, elektryczność i nowoczesne dokumenty dyplomatyczne.',
      rumor: 'Na targu w Hanyang jest minister przekonujący, że trzeba sprowadzić zachodnie lampy elektryczne i koleje i zbudować niepodległe cesarstwo.',
      quote: 'Tym razem nie dam się pchać wielkim mocarstwom; własnymi rękami zbudujemy dumne nowoczesne cesarstwo!',
      cutsceneLine: 'Z połą złotej smoczej szaty Cesarstwa Koreańskiego Cesarz Gwangmu Gojong otwiera nową epokę.',
      bio: '26. król i pierwszy cesarz, który ogłosił Cesarstwo Koreańskie wśród obcej ekspansji i walczył o zachowanie niepodległości przez Reformę Gwangmu, nowoczesne obiekty i tajnych wysłanników do Hagi.',
      chron: [[1863, 'Wstępuje na tron jako 26. król'], [1897, 'Ogłasza Cesarstwo Koreańskie; Reforma Gwangmu'], [1907, 'Wysyła tajnych wysłanników do Hagi; zmuszony do abdykacji']]
    },
    {
      id: 'sunjong', n: 'Sunjong', realName: 'Yi Cheok', hj: '純宗', title: 'Ostatni Cesarz Cesarstwa Koreańskiego',
      era: 'Joseon', reign: '1907~1910', roleType: 'drifter_king', kingName: 'Sunjong',
      cities: ['hanyang'], disguiseJob: 'Ostatni kronikarz Changdeokgung', trueJob: 'Sunjong, 2. cesarz Cesarstwa Koreańskiego',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: 'Pieczęć Odwracająca Historię', desc: 'Nastroje społeczne i wola niepodległości +35% w kryzysach narodowych, premia do edukacji i kultury' },
      synergy: ['gojong'], unlockFr: 25,
      hint: 'Cicha postać w pobliżu Changdeokgung w Hanyang prowadzi zapiski, by zachować historię Joseon.',
      rumor: 'W księgarni w Hanyang jest szlachetny gość, któremu czerwienieją oczy, gdy mówi, że chce zobaczyć nową historię, w której naród nie zostanie utracony.',
      quote: 'W tym miejscu, gdzie znów otworzyłem oczy... proszę, niech to będzie Joseon, któremu nigdy nie odbiorą suwerenności.',
      cutsceneLine: 'Światło ostatniej pieczęci królewskiej biegnie wstecz przez czas, oświetlając nowe Joseon, którego nikt nie zabierze.',
      bio: 'Ostatni cesarz Cesarstwa Koreańskiego, który zaznał bólu utraty narodu, teraz wskrzeszony na rozdrożu czasu, by stać się świadkiem nowej historii.',
      chron: [[1907, 'Wstępuje na tron jako 2. cesarz Cesarstwa Koreańskiego'], [1910, 'Hańba Narodowa 1910']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: 'Kim Man-deok', realName: 'Kim Man-deok', hj: '金萬德', title: 'Wielka Kupcowa Pomocy z Jeju',
      era: 'Joseon', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: 'Kim Man-deok',
      cities: ['jeju', 'hanyang'], disguiseJob: 'Pośredniczka z zajazdu na Jeju (kobieta-kupiec)', trueJob: 'Największa kupcowa Joseon',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: 'Kupcowa Pomocy z Jeju', desc: 'Dochód z handlu i sklepów +40%, nastroje społeczne gwałtownie rosną w czasie głodu' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Wielka kobieta-kupiec w porcie na Jeju otwiera swoje spichlerze, by nakarmić lud.',
      rumor: 'Sława Kim Man-deok, kobiety-kupca z Jeju, która wydała cały majątek, by ratować głodujących, dotarła nawet do Hanyang.',
      quote: 'Bogactwo nie służy gromadzeniu; lśni tylko wtedy, gdy ratuje głodnych.',
      cutsceneLine: 'Za morskim wiatrem Jeju uśmiecha się wielka kupcowa, która trzymała handel królestwa i ocaliła lud.',
      bio: 'Kobieta-kupiec z Jeju, która podczas wielkiego głodu na Jeju w 1795 wydała cały majątek na zakup ryżu z lądu i uratowała niezliczonych ludzi; wezwana przez Jeongjo, zwiedziła Geumgangsan.',
      chron: [[1739, 'Narodziny'], [1795, 'Pomoc w głodzie na Jeju'], [1796, 'Audiencja u Jeongjo i wycieczka po Geumgangsan'], [1812, 'Umiera']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: 'Nongae', realName: 'Ju Non-gae', hj: '論介', title: 'Sprawiedliwa Kobieta z Chokseongnu',
      era: 'Joseon', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: 'Nongae',
      cities: ['jinju'], disguiseJob: 'Gisaeng rządowa z Jinju', trueJob: 'Nongae, Sprawiedliwa Kobieta z Jinju',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: 'Postanowienie Pierścieni', desc: 'Morale dowódców wroga -30% wobec Japończyków i najeźdźców, obrona przed zasadzkami' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Zdecydowana kobieta z nefrytowymi pierścieniami na wszystkich dziesięciu palcach stoi nad rzeką Nam w Chokseongnu w Jinju.',
      rumor: 'W Chokseongnu w Jinju jest ognista kobieta, która nawet nie mrugnie przed japońskim generałem.',
      quote: 'Zacisnęłam pierścienie na obu dłoniach. Obronię Jinju, nawet jeśli będę musiała skoczyć w tę rzekę razem z wrogiem.',
      cutsceneLine: 'Gdy mgła znad rzeki Nam i dziesięć nefrytowych pierścieni błyszczą, sprawiedliwa kobieta z Jinju podejmuje postanowienie.',
      bio: 'Sprawiedliwa kobieta z Jinju, która po upadku twierdzy Jinju w drugiej bitwie wojny Imjin objęła wrogiego generała w Chokseongnu i skoczyła do rzeki Nam.',
      chron: [[1574, 'Urodzona w Jangsu'], [1593, 'Ginie za sprawę w Chokseongnu, twierdza Jinju']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: 'Nam Ja-hyeon', realName: 'Nam Ja-hyeon', hj: '南慈賢', title: 'Matka Armii Niepodległościowej · Generał Listów Pisanych Krwią',
      era: 'Nowożytność', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: 'Nam Ja-hyeon',
      cities: ['shenyang', 'andong'], disguiseJob: 'Posłaniec mandżurskiej armii niepodległościowej', trueJob: 'Kobieta-generał Zachodniej Administracji Wojskowej',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: 'Generał Listów Pisanych Krwią', desc: 'Walka w armii północnej i niepodległościowej +30%, szpiegostwo i infiltracja +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: 'Twarda bohaterka w czarnym płaszczu zbiera armię niepodległościową w Andong i Shenyang.',
      rumor: 'Mówią, że kobieta-generał wędruje między Mandżurią a Andong, tnąc palec, by pisać listy krwią, i szarżując w szeregi wroga.',
      quote: 'Niepodległość pisze się krwią! Odetnę palec i zakrzyknę o niej światu listem krwi, jeśli trzeba!',
      cutsceneLine: 'Przez ostrą zamieć Mandżurii Nam Ja-hyeon, matka armii niepodległościowej, unosi karabin.',
      bio: 'Niepodległościowa działaczka, która po utracie męża w ochotniczej armii Eulmi poszła na wygnanie do Mandżurii, walczyła z Zachodnią Administracją Wojskową i wysłała list krwi do komisji Ligi Narodów.',
      chron: [[1872, 'Urodzona w Andong'], [1919, 'Wygnanie do Mandżurii; dołącza do Zachodniej Administracji Wojskowej'], [1932, 'Dostarcza list krwi komisji Ligi Narodów'], [1933, 'Ginie za sprawę w Harbinie']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: 'Yu Gwan-sun', realName: 'Yu Gwan-sun', hj: '柳寬順', title: 'Płomień z Aunae',
      era: 'Nowożytność', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: 'Yu Gwan-sun',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Uczennica Ewha Haktang', trueJob: 'Yu Gwan-sun, Płomień Ruchu 1 Marca',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: 'Niech Żyje Niepodległa Korea', desc: 'Odbudowa nastrojów społecznych i morale +50%, werbunek armii ochotniczej i milicji x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: 'Dziarska dziewczyna z Taegukgi szerzy wolę niepodległości na targach w Hanyang i Cheongju.',
      rumor: 'Na targach w Cheongju i Aunae pojawiła się młoda dziewczyna, która porusza serca tysięcy.',
      quote: 'Nawet gdyby wyrwano mi paznokcie i połamano nogi, czy to się równa bólowi utraty ojczyzny!',
      cutsceneLine: 'Wśród okrzyków „Manse” wypełniających targ w Aunae płonie niezłomny płomień.',
      bio: 'Bohaterka narodowa, która jako uczennica Ewha Haktang dołączyła do Ruchu 1 Marca, poprowadziła demonstrację Manse na targu w Aunae w rodzinnym Cheonan i zmarła w więzieniu Seodaemun.',
      chron: [[1902, 'Urodzona w Cheonan'], [1916, 'Wstępuje do Ewha Haktang'], [1919, 'Prowadzi demonstrację Manse na targu w Aunae 1 kwietnia'], [1920, 'Umiera w więzieniu Seodaemun']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: 'Kwon Ki-ok', realName: 'Kwon Ki-ok', hj: '權基玉', title: 'Pierwsza Koreańska Lotniczka',
      era: 'Nowożytność', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: 'Kwon Ki-ok',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Młoda działaczka niepodległościowa · lotniczka', trueJob: 'Kwon Ki-ok, Niebiańska Bojowniczka o Niepodległość',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: 'Niebiańska Armia Niepodległościowa', desc: 'Siła lotnictwa i ogień dystansowy +35%, zasięg widzenia zwiadu x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: 'Dziarska kobieta kreśli plany samolotów, wpatrując się w niebo nad Pjongjangiem i Hanyang.',
      rumor: 'W Pjongjangu jest śmiała lotniczka, która woła, że sama poleci samolotem i uderzy na wroga z nieba.',
      quote: 'Patrząc na ojczyznę z nieba, na pewno rozpostrę skrzydła niepodległości!',
      cutsceneLine: 'Z rykiem śmigieł i powiewającym białym szalikiem pierwsza koreańska lotniczka przecina niebo.',
      bio: 'Po przystąpieniu do Ruchu 1 Marca w Pjongjangu ukończyła Wojskową Szkołę Lotniczą Yunnan w Chinach, została pierwszą koreańską lotniczką i poświęciła się niepodległości oraz tworzeniu sił powietrznych.',
      chron: [[1901, 'Urodzona w Pjongjangu'], [1919, 'Dołącza do Ruchu Manse w Pjongjangu'], [1925, 'Kończy Wojskową Szkołę Lotniczą Yunnan w Chinach'], [1988, 'Umiera']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: 'Ahn Jung-geun', realName: 'Ahn Jung-geun', hj: '安重根', title: 'Czyn Sprawiedliwości w Harbinie',
      era: 'Nowożytność', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: 'Ahn Jung-geun',
      cities: ['haeju', 'haesamwi'], disguiseJob: 'Młody myśliwy z Haeju', trueJob: 'Ahn Jung-geun, Generał Porucznik Koreańskiej Armii Ochotniczej',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'Strzał w Harbinie', desc: 'Snajping i celność dystansowa +40%, wygrane pojedynki z wrogimi generałami +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Młody myśliwy z fuzją myśliwską na ramieniu, noszący w sercu wolę armii ochotniczej, jest na targu w Haeju.',
      rumor: 'Mówią, że w Haeju jest młodzieniec słynący z tego, że nigdy nie chybia. Nie może spać z troski o naród.',
      quote: 'Gdy okrzyk koreańskiej niepodległości dotrze do nieba, na pewno zatańczę i zawołam „Manse”.',
      cutsceneLine: 'Wśród gwizdu dworca w Harbinie niewzruszony palec pociąga za spust historii.',
      bio: 'Przywódca armii ochotniczej z Haeju w prowincji Hwanghae. Dowodził Koreańską Armią Ochotniczą w Przymorzu, w 1909 zastrzelił Ito Hirobumiego na dworcu w Harbinie i zmarł w więzieniu Lushun, gdzie napisał „O pokoju na Wschodzie”.',
      chron: [[1879, 'Urodzony w Haeju'], [1907, 'Wygnanie do Przymorza; działalność w armii ochotniczej'], [1909, 'Czyn sprawiedliwości w Harbinie'], [1910, 'Umiera w więzieniu Lushun']]
    },
    {
      id: 'kimgu', n: 'Kim Gu', realName: 'Kim Gu', hj: '金九', title: 'Baekbeom · Prezydent Rządu Tymczasowego',
      era: 'Nowożytność', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: 'Kim Gu',
      cities: ['haeju', 'hanyang'], disguiseJob: 'Przywódca okręgu Donghak z Haeju', trueJob: 'Kim Gu, Prezydent Rządu Tymczasowego Korei',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'Moje Pragnienie', desc: 'Brak utraty lojalności poddanych, efektywność tajnych stowarzyszeń i szpiegostwa +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Młodzieniec słynny jako przywódca okręgu Donghak zbiera dzielnych mężczyzn w Haeju.',
      rumor: 'Mówią, że przywódca okręgu Palbong z Haeju w wieku zaledwie dziewiętnastu lat dowodzi setkami ludzi. Jego duch jest jak tygrysi.',
      quote: 'Moim pierwszym pragnieniem jest niepodległość, drugim niepodległość, a trzecim pełna niepodległość naszego narodu.',
      cutsceneLine: 'Sztandar Donghak unosi się na stokach Haeju i zaczyna się długa droga Baekbeoma.',
      bio: 'Urodzony w Haeju w prowincji Hwanghae. Po służbie jako przywódca okręgu Donghak poświęcił się niepodległości, został Prezydentem Rządu Tymczasowego Korei i zorganizował Koreańską Organizację Patriotyczną, która kierowała czynami Yi Bong-changa i Yun Bong-gila.',
      chron: [[1876, 'Urodzony w Haeju'], [1894, 'Dołącza do Rewolucji Chłopskiej Donghak (przywódca okręgu Palbong)'], [1919, 'Dołącza do Rządu Tymczasowego w Szanghaju'], [1931, 'Organizuje Koreańską Organizację Patriotyczną'], [1940, 'Prezydent Rządu Tymczasowego']]
    },
    {
      id: 'yunbonggil', n: 'Yun Bong-gil', realName: 'Yun Bong-gil', hj: '尹奉吉', title: 'Maeheon · Czyn Sprawiedliwości w Hongkou',
      era: 'Nowożytność', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: 'Yun Bong-gil',
      cities: ['hongju', 'hanyang'], disguiseJob: 'Nauczyciel szkoły wieczorowej z Hongju', trueJob: 'Yun Bong-gil z Koreańskiej Organizacji Patriotycznej',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: 'Bomba w Pudełku na Lunch', desc: 'Obrażenia z zasadzek i materiałów wybuchowych +50%, nastroje społeczne w miastach +20 dzięki oświacie wsi' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: 'Młodzieniec co noc uczy rolników czytać w Hongju.',
      rumor: 'W Hongju jest młodzieniec, który otworzył szkołę wieczorową, by uczyć rolników czytać. Mówią, że jego oczy nie są zwykłymi oczami.',
      quote: 'Gdy mężczyzna opuszcza dom, nie wraca żywy.',
      cutsceneLine: 'W parku pełnym wiosennego słońca kroki młodzieńca niosącego manierkę zmieniają historię.',
      bio: 'Urodzony w Yesan w prowincji Chungcheong. Prowadził w rodzinnych stronach szkoły wieczorowe i ruch oświaty chłopskiej, po czym udał się do Szanghaju, dołączył do Koreańskiej Organizacji Patriotycznej i zginął za sprawę po zamachu w parku Hongkou w 1932.',
      chron: [[1908, 'Urodzony w Yesan'], [1926, 'Otwiera szkołę wieczorową; oświata wsi'], [1931, 'Dołącza do Koreańskiej Organizacji Patriotycznej'], [1932, 'Czyn w parku Hongkou; ginie za sprawę']]
    },
    {
      id: 'hongbeomdo', n: 'Hong Beom-do', realName: 'Hong Beom-do', hj: '洪範圖', title: 'Latający Hong Beom-do · Generał Bongodong',
      era: 'Nowożytność', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: 'Hong Beom-do',
      cities: ['hoeryong', 'ganggye'], disguiseJob: 'Górski myśliwy z Gapsan', trueJob: 'Hong Beom-do, Naczelny Dowódca Koreańskiej Armii Niepodległościowej',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: 'Bongodong · Cheongsanri', desc: 'Walka w górach i z zasadzek +40%, werbunek myśliwych (strzelców) x2' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: 'Kapitan górskich myśliwych, który podobno łapie nawet tygrysy, zbiera myśliwych w górach północy.',
      rumor: 'Na wzgórzach Gapsan i Samsu jest kapitan myśliwych, który podobno skraca dystans, idąc. Japończycy drżą na sam dźwięk jego imienia.',
      quote: 'Góry są po naszej stronie. W każdej dolinie czekają myśliwi.',
      cutsceneLine: 'Strzały odbijają się echem po dolinie Bongodong, a zasadzka myśliwych pochłania wroga.',
      bio: 'Górski myśliwy z Pjongjangu. Zebrał ochotniczą armię myśliwych w Gapsan i Samsu i jako Naczelny Dowódca Koreańskiej Armii Niepodległościowej rozgromił Japończyków pod Bongodong w 1920 i walczył pod Cheongsanri.',
      chron: [[1868, 'Urodzona w Pjongjangu'], [1907, 'Ochotnicza armia myśliwych z Gapsan i Samsu'], [1920, 'Wielkie zwycięstwo pod Bongodong · Bitwa pod Cheongsanri'], [1943, 'Umiera w Kazachstanie']]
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
    { id: 'syn_3gen', n: 'Pojednanie Trzech Pokoleń', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: 'Nastroje społeczne rosną we wszystkich dziedzinach + administracja i kultura +20%' },
    { id: 'syn_dad_son', n: 'Żelazna Krew i Król-Mędrzec', members: ['taejong', 'sejong'], need: 2, desc: 'Prędkość badań +20%, bezpieczeństwo i podatki +20%' },
    { id: 'syn_gyeyu', n: 'Pokuta za Gyeyu', members: ['danjong', 'sejo'], need: 2, desc: 'Lojalność obu postaci zawsze pozostaje na poziomie 100' },
    { id: 'syn_hwangsan', n: 'Poza Hwangsanbeol', members: ['gyebaek', 'kimyusin'], need: 2, desc: 'Atak i obrona w bitwie +15%' },
    { id: 'syn_north4', n: 'Czterej Niebiańscy Królowie Północy', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: 'Walka na północy i w Mandżurii +30%' },
    { id: 'syn_joseon4', n: 'Niepokonani Generałowie Joseon', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: 'Obrona oblężnicza i walka morska +25%, więcej rekrutów armii ochotniczej' },
    { id: 'syn_modern3', n: 'Modernizacja 100 Lat Wcześniej', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: 'Czas badań nad nowoczesną technologią -25%' },
    { id: 'syn_songak', n: 'Sen o Taebong i Goryeo', members: ['gungye', 'gongmin'], need: 2, desc: 'Efektywność handlu i szpiegostwa +30%' },
    { id: 'syn_heroines', n: 'Bohaterki, Które Ocaliły Naród', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: 'Nastroje społeczne +25 we wszystkich dziedzinach, handel i werbunek armii ochotniczej +20%' },
    { id: 'syn_indep', n: 'Gwiazda Koreańskiej Niepodległości', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: 'Werbunek armii ochotniczej x2, morale w bitwie +25%, szpiegostwo +30%' }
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
        id: 'allstar', n: 'Kronika Królów Joseon', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: 'od Rozgrywki 4 · Wybierz jednego z 27 królów Joseon, wróć do roku jego wstąpienia na tron i rządź narodem jako ten król.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: 'Kronika Zbawców', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: 'od Rozgrywki 5 · 1894. Wszyscy bohaterowie Korei, od Yi Sun-sina po Yu Gwan-sun, budzą się naraz. Odnajdź ich i broń narodu!'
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
      {"idx": 1, "label": "Pancerz lamelkowy Goguryeo · czapka z piórami", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "Młody Wielki Król · hełm ze skrzydłami", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "Wyprawa północna na śniegu · zbroja z futra", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "Tusz · korona z piór", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "Cesarz na dworze · smocza szata", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "Ryczący zdobywca", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "Przebranie · północny myśliwy", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "Zbroja koronacyjna, widok z przodu", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "Władca pola bitwy", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "Król Łucznik o zachodzie słońca", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: 'Portret główny', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['Czerwona szata urzędnika', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['Szaty uczonego', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['Zbroja generała', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['Nabijana zbroja oficera', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['Szata mnicha', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['Jeogori i baji prostego ludu', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['Strój łucznika', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['Hanbok szlachcianki', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', 'Żółte jeogori · szkarłatna spódnica'], ['#c8e6c9', '#ad1457', 'Jasnozielone jeogori · fioletowa spódnica'], ['#ffffff', '#1a3a6e', 'Białe jeogori · granatowa spódnica'],
    ['#f8bbd0', '#5d4037', 'Różowe jeogori · kasztanowa spódnica'], ['#bbdefb', '#c2185b', 'Błękitne jeogori · głęboko różowa spódnica'], ['#ffe0b2', '#2e7d32', 'Morelowe jeogori · zielona spódnica']];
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
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · kolor ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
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
    gwanggaeto: 'Głęboki, majestatyczny bas; władczy głos dziarskiego wielkiego króla', eulji: 'Spokojny, nieśpieszny, dostojny ton stratega', gyebaek: 'Uroczysty, zdecydowany wojownik; niska, stanowcza intonacja',
    gungye: 'Pierwsza połowa ostre szaleństwo i krzyk, druga szepczący, niesamowity uśmiech', cheok: 'Szorstki, serdeczny, zacięty generał; potężna stanowczość', taejong: 'Chłodny, ważki król żelaznej krwi; powściągliwa charyzma',
    sejong: 'Ciepły i łaskawy, a zarazem stanowczy głos króla-mędrca', danjong: 'Czysty, kruchy głos nastoletniego chłopca; determinacja rozkwitająca po smutku',
    jeongjo: 'Czysty, zdecydowany król-reformator w wieku od młodego do średniego; potężne deklaracje', yisunsin: 'Niewzruszona, powściągliwa godność; głęboki, budzący zaufanie bas'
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
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === 'Nowożytność' ? 'f_modern' : 'f_common')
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
      const label = mode === 'start' ? 'Odrodzenie Postaci Historycznej' : mode === 'awaken' ? 'Przebudzenie Prawdziwej Tożsamości' : 'Spotkanie z Bohaterem Czasu';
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
              <div class="th-perk">★ Unikalna zaleta: <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">Dalej ▶</button>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [Król]' : ''} — ${h.title} · Sił${h.st.str}/Int${h.st.int}/Tak${h.st.tac}/Han${h.st.biz}/Wyt${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ Graj bezpośrednio jako postać historyczna</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? 'odblokowane' : `${UNLOCK_RUN}+ rozgrywek`}</div>
            <label style="margin-bottom:6px">Wybierz grywalną postać
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">Współczesny podróżnik w czasie · domyślny bohater</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>46 bohaterów dryfujących w czasie pojawia się też w zwykłych epokach · w tym przez plotki z targów i wymuszone spotkania</span>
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
      + (o ? `<div class="th-outfit">Codzienny strój 3D: ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · Strój bojowy: ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}+ rozgrywek)`, '') + ` (zablokowany — ${UNLOCK_RUN}+ rozgrywek)`; }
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
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}+ rozgrywek, aby odblokować`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '+ rozgrywek</b></div>');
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
            L.push({ id, n: hp.n, job: hp.job, place: 'Targ · Więź przez czas', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            job: isReigning ? `${h.trueJob} (panuje)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? 'Gyeongbokgung (sala tronowa)' : 'Targ · Więź przez czas',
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
    if (G.news) G.news.push(`!${r.realN || r.n}: serce zdobyte; możesz teraz przyjąć tę postać na poddanego przez „Rekrutację Talentów”.`);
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
  const kingRefusal = h => `${h.n}: „Byłem królem, który rządził narodem. Nie mogę być teraz niczyim poddanym. ...Jeśli jednak twoja wola się nie zmieni, zapytaj mnie ponownie innego dnia.”`;
  const kingAccept = h => `${h.n}: „Odmawiałem przez dwa miesiące, lecz twoja wola się nie ugięła. Dobrze — składam koronę i użyczę siły twojej drodze.”`;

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
          const c2 = await ask(`${h.n}(${h.title}) — ponownie ją odnaleziono.`,
            [left ? `Ponów prośbę o wstąpienie na twoją służbę (${left} więcej miesiąc(e) odmowy)` : 'Ponów prośbę o wstąpienie na twoją służbę', 'Zrezygnuj'],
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
            `${h.n}: "${h.quote}"\nPo ujawnieniu prawdziwej tożsamości, ${h.n}(${h.title}) pyta, co zamierzasz.`,
            [KING_IDS.has(h.id) ? `Poproś o wstąpienie na twoją służbę (królowie odmawiają przez ponad ${KING_REFUSE_MONTHS} miesięcy)` : 'Poproś o wspólne dokonanie wielkiego dzieła (odblokowuje rekrutację poddanych)', 'Przyjmij za nauczyciela i poproś o wskazówki (statystyki +3 · sława +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: „Dobrze! Odwiedź mnie ponownie w karczmie lub przez Rekrutację Talentów. Użyczę ci swojej siły.”`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`[Plotka z targu] ${pickH.rumor}`, 'hero_rumor'];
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
        `Z targu biegnie zdyszany handlarz i chwyta cię za rękaw.\n„Panie, chwileczkę! Właśnie w tym ${curCity.name} mieście pojawiła się niezwykła osoba!\n『${hereUnfound.rumor}』\nCzy pójdziesz spotkać ją osobiście?”`,
        [`Idź ją odnaleźć od razu (${hereUnfound.disguiseJob} spotkanie)`, 'Poszukam jej później wśród mieszkańców miasta'],
        { n: 'Handlarz z targu', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>Występuje w: ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? 'Przebudzony' : 'Odkryty'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? 'Król · Specjalny' : 'Król'} · nie może być poddanym</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>Sił${h.st.str} Int${h.st.int} Tak${h.st.tac} Cha${h.st.cha} Han${h.st.biz} Wyt${h.st.cra}</small><small><b>Zaleta:</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>Zobacz biografię · kronikę</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`Kodeks Biograficzny Postaci (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', 'Wszystkie'], ['king', 'Królowie Joseon'], ['hero', 'Książęta · Generałowie'], ['ancient', 'Trzy Królestwa · Goryeo'], ['heroine', 'Bohaterki']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← Informacje o postaci</button>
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
          btn.textContent = `★ Kodeks Biograficzny (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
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