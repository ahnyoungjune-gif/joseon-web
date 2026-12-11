/* timeheroes1130_de.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: 'Gwanggaeto der Große', realName: 'Go Dam-deok', hj: '廣開土大王', title: 'Großkönig Yeongnak',
      era: 'Goguryeo', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: 'Nördlicher Reiterjäger', trueJob: 'Großkönig Yeongnak von Goguryeo',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: 'Eiserne Reiterformation', desc: 'Kavallerie-Kampfkraft +30 %, Marschtempo im Norden +25 %' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Es heißt, ein riesenhafter Reiter starre von den Märkten in Pjöngjang und Hoeryong über den Amnok-Fluss hinweg.',
      rumor: 'Bei Pjöngjang und Hoeryong ist ein Riese aufgetaucht, der mit einem einzigen Pferd Jurchen-Reiter vertreibt. Sein Blick ist der eines Kaisers.',
      quote: 'Wie konnte Goguryeos weites Land nur so klein werden! Öffnen wir Liaodong wieder!',
      cutsceneLine: 'Durch tausend Jahre hindurch weht das Banner von Yeongnak erneut im Nordwind.',
      bio: '19. König von Goguryeo. Mit achtzehn gekrönt, unterwarf er Baekje, die Khitan, die Sushen und Spät-Yan, rettete Silla und herrschte als Hegemon Nordostasiens. Sein Groll über den Tod mit neununddreißig riss einen Spalt in der Zeit auf, und er stieg in Joseons Norden herab.',
      chron: [[391, 'Besteigt als 19. König von Goguryeo den Thron, verkündet die Ära Yeongnak'], [396, 'Unterwirft 58 Festungen und 700 Dörfer von Baekje'], [400, 'Rettet Silla und schlägt Wa-Piraten zurück'], [412, 'Stirbt; die Gwanggaeto-Stele wird errichtet']]
    },
    {
      id: 'eulji', n: 'Eulji Mundeok', realName: 'Eulji Mundeok', hj: '乙支文德', title: 'Stratege des Salsu',
      era: 'Goguryeo', reign: 'Schlacht am Salsu 612', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: 'Fährmann vom Cheongcheon', trueJob: 'Großpremier von Goguryeo',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: 'Salsu-Flutlist', desc: 'Gegnerverluste bei Verteidigung und Belagerungsverteidigung +35 %, diplomatische Redekunst +20 %' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'An der Furt des Cheongcheon in Anju hält sich ein seltsamer alter Fährmann auf, der Gedichte mit fünf Zeichen rezitiert.',
      rumor: 'Man sagt, der alte Fährmann an der Cheongcheon-Furt in Anju rezitiere Pläne, ein ganzes Heer zu vernichten, nur beim Blick auf die Flusstiefe.',
      quote: 'Eure göttliche List hat den Himmel durchdrungen; wie wäre es nun, im Wissen um Genügsamkeit zurückzutreten?',
      cutsceneLine: 'Über den Wellen des Cheongcheon hallt das Gedicht, das vor tausend Jahren das Heer der Sui verschlang.',
      bio: 'Berühmter General und Minister unter König Yeongyang von Goguryeo. 612 vernichtete er die 1,13 Millionen Mann starke Invasion der Sui durch Scheinrückzüge und die Schlacht am Salsu. Tausend Jahre später sitzt er wieder an der Cheongcheon-Furt und beobachtet die Bewegungen des Feindes.',
      chron: [[612, 'Schlägt Yu Zhongwens 300.000 Mann starke Sui-Sonderabteilung am Salsu (Cheongcheon) vernichtend'], [612, 'Verfasst das Gedicht an den Sui-General Yu Zhongwen']]
    },
    {
      id: 'gyebaek', n: 'Gyebaek', realName: 'Gyebaek', hj: '階伯', title: 'Todgeweihter General von Hwangsanbeol',
      era: 'Baekje', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: 'Kampfkunstmeister von Gongsanseong', trueJob: 'Dalsol-Großgeneral von Baekje',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: 'Fünftausend Todgeweihte', desc: 'Bei Unterzahl Angriff der Verbündeten +40 %, immun gegen Moralverlust' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: 'Im Dojo von Gongju putzt ein wortkarger Meister jede Nacht ein blutbeflecktes Schwert.',
      rumor: 'Im Dojo des Amtssitzes von Gongju gibt es einen Schwertkämpfer, der jeden Übungskampf führt, als ginge es um sein Leben. Er scheint eine tiefe Geschichte zu tragen.',
      quote: 'In diesem Leben werde ich nicht kämpfen, um zu sterben, sondern um zu leben und das Volk zu schützen.',
      cutsceneLine: 'Vor der roten Sonne von Hwangsanbeol zieht Baekjes letzter todgeweihter General noch einmal sein Schwert.',
      bio: 'Dalsol von Baekje unter König Uija. 660 schlug er bei Hwangsanbeol mit 5.000 Todgeweihten Kim Yu-sins 50.000 Silla-Soldaten viermal zurück und kämpfte bis zum Ende. Ein unbeugsamer Krieger, der mit der Trauer um ein gefallenes Reich am Ufer des Geum niederging.',
      chron: [[660, 'Führt 5.000 Todgeweihte, gewinnt 4 Schlachten bei Hwangsanbeol und fällt dann ruhmreich']]
    },
    {
      id: 'kimyusin', n: 'Kim Yu-sin', realName: 'Kim Yu-sin', hj: '金庾信', title: 'Großkönig Heungmu',
      era: 'Silla', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: 'Großmeister des Dojo von Gyeongju', trueJob: 'Großer Gakgan von Silla',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: 'Yonghwa Hyangdo', desc: 'Einheitentraining jeden Monat automatisch +5, Erfolg diplomatischer Bündnisse +20 %' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: 'Ein würdevoller alter General lehrt in Akademie und Dojo von Gyeongju die Disziplin der Hwarang.',
      rumor: 'In Gyeongju ist ein alter General aufgetaucht, dessen Schwertkunst die Felsen des Danseoksan spalten könnte. Junge Krieger strömen ihm wie Wolken zu.',
      quote: 'Um ein großes Werk zu vollbringen, muss man zuerst die eigenen Begierden niederhauen. Das Kriegsrecht ist das Rückgrat der Nation.',
      cutsceneLine: 'Während das Schwert des Danseoksan erklingt, schreitet der Silla-General vor, der die Drei Reiche einte.',
      bio: 'Berühmter General, der die Hwarang des Yonghwa Hyangdo bei Hwangsanbeol, der Festung Maeso und Gibeolpo zum Sieg führte und die Einigung der Drei Reiche vollendete. Postum als Großkönig Heungmu geehrt, will er einem schwankenden Joseon die Disziplin zurückgeben.',
      chron: [[609, 'Wird mit 15 Hwarang und gründet das Yonghwa Hyangdo'], [660, 'Sieg in der Schlacht von Hwangsanbeol'], [668, 'Erobert Goguryeo und führt die Einigung der Drei Reiche an'], [673, 'Stirbt; postum als Großkönig Heungmu geehrt']]
    },
    {
      id: 'gungye', n: 'Gungye', realName: 'Gungye', hj: '弓裔', title: 'Maitreya-Buddha · Herr von Taebong',
      era: 'Taebong', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: 'Einäugiger Bergmönch (Taoist)', trueJob: 'Maitreya, Herr von Taebong',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: 'Gwansim-Gedankenlesen', desc: 'Spionage und Informationsbeschaffung +40 %, frühe Entdeckung von Betrug und Aufstandsplänen' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: 'Ein Mönch mit goldener Augenklappe, der den Menschen ins Herz sieht, hält sich in einer Schenke in Chuncheon oder Gaeseong auf.',
      rumor: 'Auf dem Markt von Chuncheon gibt es einen einäugigen Mönch; ein Blick von ihm, und korrupte Beamte gestehen ihre Verbrechen von selbst. Seltsame Sache.',
      quote: 'Wer hat da gehustet! ... Doch in deinen Augen liegt keine Lüge.',
      cutsceneLine: 'Hinter der goldenen Augenklappe blitzt der Blick des Maitreya, der jede Lüge unter dem Himmel durchschaut.',
      bio: 'Verstoßener Sohn des Königshauses von Silla, der Spät-Goguryeo (Taebong) gründete. Mit glänzender Rhetorik und Reformen leitete er ein stürmisches Zeitalter ein, doch sein Wahnsinn im Alter ließ ihn von Wang Geon stürzen. Nun, da er die Zeit durchquert hat, hängt es von seinem Herrn ab, ob er Retter oder Tyrann wird.',
      chron: [[901, 'Gründet Spät-Goguryeo'], [904, 'Benennt den Staat in Majin um, verlegt die Hauptstadt nach Cheorwon'], [911, 'Benennt den Staat in Taebong um'], [918, 'Wird durch Wang Geons Putsch gestürzt und stirbt']]
    },
    {
      id: 'ganggamchan', n: 'Gang Gam-chan', realName: 'Gang Gam-chan', hj: '姜邯贊', title: 'Inkarnation des Literaturgestirns',
      era: 'Goryeo', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: 'Physiognomiker von Nakseongdae · alter Dorflehrer', trueJob: 'Oberbefehlshaber von Goryeo',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: 'Sturm von Gwiju', desc: 'Forschung +25 %, Verluste der Verbündeten bei Regen und Belagerungsverteidigung -25 %' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: 'Ein kleiner, aber gelehrter alter Lehrer, Meister des Nachthimmels und der Kriegskunst, lebt an einer Akademie in Hanyang oder Uiju.',
      rumor: 'Der kleine alte Lehrer an der Akademie von Hanyang sagte drei Tage im Voraus allein am Wind einen Wolkenbruch voraus. Kein gewöhnlicher Gelehrter.',
      quote: 'Ein General muss die Winde des Himmels und die Wasserwege der Erde lesen, bevor er die Klinge zieht.',
      cutsceneLine: 'Während das Literaturgestirn vom Nachthimmel fällt, lächelt der alte Minister, der hunderttausend Khitan brach.',
      bio: 'Berühmter Minister und General von Goryeo, als Inkarnation des Literaturgestirns bezeichnet. Mit über siebzig zog er als Oberbefehlshaber aus und vernichtete 1019 in der Schlacht von Gwiju Xiao Paiyas 100.000 Khitan-Soldaten.',
      chron: [[983, 'Besteht die Staatsprüfung als Bester'], [1018, 'Wird zum Feldkommandeur des Nordwestens ernannt'], [1019, 'Flutlist bei Heunghwajin und großer Sieg bei Gwiju'], [1031, 'Stirbt mit 84']]
    },
    {
      id: 'cheok', n: 'Cheok Jun-gyeong', realName: 'Cheok Jun-gyeong', hj: '拓俊京', title: 'Schwertheiliger von Goryeo',
      era: 'Goryeo', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: 'Tigerjäger von Hamheung', trueJob: 'Militäroffizier des Nordostens von Goryeo',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: 'Einsamer Kriegsschrei', desc: 'Duellsiegesquote +40 %, Mauerbruchtempo bei Belagerungen x2' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: 'Ein Jäger von monströser Kraft, der Jurchen-Reiter mit bloßen Händen niedermäht, streift durch die Jagdgründe von Hamheung und Gyeongseong.',
      rumor: 'Man sagt, auf den Jagdgründen von Hamheung lebe ein verrückter Schwertkämpfer, der ganz allein Tiger und Jurchen-Räuber gleichermaßen zerlegt.',
      quote: 'Ich brauche die Süße der Macht nicht. Zeigt mir nur das feindliche Tor, das ich niederhauen muss!',
      cutsceneLine: 'Ein einziges Schwert springt über die Mauer und spaltet das Herz der feindlichen Reihen.',
      bio: 'Legendärer Schwertheiliger des mittleren Goryeo, der mit Yun Gwan die Neun Festungen des Nordostens gründete und allein in die feindlichen Linien stürmte, um bei Yeongju und Gilju die Tore zu öffnen. Nach politischem Umsturz und Verbannung kehrt er als reiner Krieger zurück.',
      chron: [[1107, 'Dient als Leutnant in Yun Gwans Byeolmuban im Jurchen-Feldzug'], [1108, 'Dringt allein in die Festungen Yeongju und Gilju ein'], [1126, 'Schlägt Yi Ja-gyeoms Aufstand nieder und verliert dann die Macht']]
    },
    {
      id: 'gongmin', n: 'König Gongmin', realName: 'Wang Jeon', hj: '恭愍王', title: 'Anti-Yuan-Reformer · Genialer Maler',
      era: 'Goryeo', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: 'Zurückgezogener Maler von Gaeseong', trueJob: '31. König von Goryeo',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: 'Jagd in den Himmlischen Bergen', desc: 'Kultur- und Kunstforschung +35 %, Strafe für Ablehnung ausländischer Forderungen halbiert' },
      synergy: ['gungye'], unlockFr: 30,
      hint: 'Bei den Ruinen von Manwoldae in Gaeseong weint ein edler Maler, während er das Porträt seiner Königin malt.',
      rumor: 'Auf dem Markt von Gaeseong gibt es einen jungen Herrn, dessen Pinsel Berge und Flüsse zum Leben erweckt. Kein gewöhnlicher Maler.',
      quote: 'Ich habe die Ketten der Yuan gesprengt und den Norden zurückgeholt ... diesmal werde ich die unabhängige Reform bis zum Ende führen.',
      cutsceneLine: 'Durch Nebel in der Farbe von Goryeo-Seladon erscheint der Reformkönig, mit Pinsel und Geist der Unabhängigkeit.',
      bio: '31. König von Goryeo. Er säuberte die pro-yuanische Fraktion, eroberte die Kommandantur Ssangseong mit Gewalt zurück und war ein begabter Maler und Kalligraph. Nach dem Tod von Prinzessin Noguk gerieten seine Reformen ins Stocken; im Gaeseong von Joseon träumt er sie neu.',
      chron: [[1351, 'Besteigt als 31. König von Goryeo den Thron'], [1356, 'Säubert Gi Cheol und erobert die Kommandantur Ssangseong zurück'], [1366, 'Richtet die Behörde für Land- und Sklavenreform ein'], [1374, 'Ermordet']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: 'Kronprinz Sado', realName: 'Yi Seon', hj: '思悼世子', title: 'Kriegerprinz mit unseligem Schicksal',
      era: 'Joseon', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: 'Maskierter Kampfkunstlehrer', trueJob: 'Kronprinz Jangheon von Joseon',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: 'Achtzehn Kampfkünste', desc: 'Angriff der Nahkampfeinheiten +25 %, Effizienz des Kampftrainings x2' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: 'Jede Nacht erscheint ein maskierter Krieger mit Holzschwert in einem Dojo in Hanyang oder Suwon.',
      rumor: 'Im Dojo von Suwon führt jede Nacht ein Maskierter Joseons achtzehn Kampfkünste vor. Er hat traurige Augen.',
      quote: 'Die Finsternis der Reiskiste ist vorbei! Mit Schwert und Geist werde ich die Welt beschützen, von der mein Sohn San träumte.',
      cutsceneLine: 'Jenseits der zerbrochenen hölzernen Reiskiste spaltet der unterdrückte Schwertgeist des Kriegerprinzen den Nachthimmel.',
      bio: 'Sohn von Yeongjo und Vater von Jeongjo. Begabt in Kampfkunst und Künsten, starb er im Imo-Zwischenfall in einer Reiskiste, zwischen Fraktionskämpfen und dem Konflikt mit seinem Vater. Durch die Zeit gereist, hat er seinen Kriegergeist zurückgewonnen.',
      chron: [[1735, 'Geboren'], [1749, 'Beginnt die Regentschaft'], [1762, 'Stirbt mit 28 im Imo-Zwischenfall']]
    },
    {
      id: 'sohyeon', n: 'Kronprinz Sohyeon', realName: 'Yi Wang', hj: '昭顯世子', title: 'Kronprinz-Reformer mit unseligem Schicksal',
      era: 'Joseon', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: 'Dolmetscher des Westlichen Wissens · Händler in Peking', trueJob: 'Kronprinz Sohyeon von Joseon',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'Adam Schalls Himmelsglobus', desc: 'Gewinn aus Überseehandel +35 %, Forschungszeit für westliche und moderne Technik -30 %' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: 'Ein junger Dolmetscher mit westlichen Astronomiebüchern und einer Weltkarte verkehrt auf den Märkten von Uiju und Hanyang.',
      rumor: 'Auf dem Markt von Uiju gibt es einen Dolmetscher, der in Peking bei einem westlichen Priester Astronomie lernte. Sein Geschäftssinn ist ebenfalls genial.',
      quote: 'Jetzt ist nicht die Zeit, sie nur als Barbaren zu verfluchen. Mit westlicher Wissenschaft müssen wir Joseon um 100 Jahre voranbringen!',
      cutsceneLine: 'Während sich der Himmelsglobus aus Messing dreht, öffnet sich Joseons verschlossene Tür der Reform erneut.',
      bio: 'Ältester Sohn von Injo. Als Geisel in Shenyang nach der Qing-Invasion betrieb er einen großen Hof, um gefangene Joseoner freizukaufen, und lernte bei Pater Adam Schall westliche Wissenschaft. Mit der Trauer um seinen rätselhaften Tod kurz nach der Heimkehr reicht er dem Zeitreisenden die Hand.',
      chron: [[1612, 'Geboren'], [1637, 'Beginnt sein Leben als Geisel in Shenyang nach der Qing-Invasion'], [1644, 'Trifft Adam Schall in Peking'], [1645, 'Stirbt plötzlich zwei Monate nach der Heimkehr']]
    },
    {
      id: 'yisunsin', n: 'Yi Sun-sin', realName: 'Yi Sun-sin', hj: '李舜臣', title: 'Fürst Chungmu · Kriegsgott des Meeres',
      era: 'Joseon', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: 'Yi Sun-sin',
      cities: ['suncheon', 'naju'], disguiseJob: 'Linker Marinekommandant von Jeolla · Werftmeister', trueJob: 'Marinekommandant der Drei Provinzen',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: 'Kranichflügel-Formation · Schildkrötenschiff', desc: 'Seekampfkraft +50 %, Baukosten für Kriegsschiffe -30 %, Proviantverbrauch -40 %' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Ein aufrechter Kommandant, der Pläne für Schildkrötenschiffe prüft, hält sich an der Fähre und im Amtssitz von Suncheon auf.',
      rumor: 'Im Hafen von Suncheon baut ein Kommandant ein seltsames eisengepanzertes Kriegsschiff. Das Volk folgt ihm wie dem Himmel selbst.',
      quote: 'Euer Diener hat noch zwölf Schiffe. Wer den Tod sucht, wird leben; wer das Leben sucht, wird sterben.',
      cutsceneLine: 'Trommeln hallen über eine Flotte, die sich wie Kranichflügel ausbreitet und die raue Südsee durchpflügt.',
      bio: 'Heiliger Held des Imjin-Krieges, der die Legende von 23 Siegen in 23 Schlachten schuf. Er vernichtete die japanische Flotte bei Okpo, Hansando, Myeongnyang und Noryang, rettete die Nation und schuf durch den Bau von Schildkrötenschiffen und Militärfarmen eigenständige Verteidigung.',
      chron: [[1545, 'Geboren in Hanyang'], [1591, 'Wird zum Linken Marinekommandanten von Jeolla ernannt'], [1592, 'Große Siege bei Okpo und Hansando'], [1597, 'Großer Sieg bei Myeongnyang mit 13 Schiffen'], [1598, 'Fällt in der Schlacht von Noryang']]
    },
    {
      id: 'nami', n: 'Nam I', realName: 'Nam I', hj: '南怡', title: 'Junger General vom Baekdusan',
      era: 'Joseon', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: 'Junger Offizier des Nordens', trueJob: 'Kriegsminister von Joseon',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: 'Geist des Nordfeldzug-Liedes', desc: 'Angriff im Norden und in der Mandschurei +30 %, Belohnungen für Aufstandsniederschlagung x1,5' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Ein feuriger junger Krieger, der Gedichte des Baekdusan rezitiert, findet sich in den Schenken von Gyeongseong und Hoeryong.',
      rumor: 'In einer Schenke von Hoeryong tauchte ein sechsundzwanzigjähriger junger General auf, der Dutzende Jurchen auf einmal niedermähte und dann Gedichte rezitierte.',
      quote: 'Ich werde die Steine des Baekdusan am Schwert wetzen und den Duman-Fluss leertrinken lassen von meinen Pferden!',
      cutsceneLine: 'Im Nordwind blitzt das lange Schwert des jungen Generals, der den Geist des Baekdusan trägt.',
      bio: 'Geniegeneral, der mit siebzehn die Militärprüfung als Bester bestand und mit sechsundzwanzig Kriegsminister wurde, Yi Si-ae-Aufstand und die Jianzhou-Jurchen niederschlug. Von der Trauer befreit, mit achtundzwanzig durch Yu Ja-gwangs Verleumdung zu sterben, zieht er wieder nach Norden.',
      chron: [[1441, 'Geboren'], [1457, 'Besteht mit 17 die Militärprüfung als Bester'], [1467, 'Schlägt Yi Si-aes Aufstand und die Jianzhou-Jurchen nieder'], [1468, 'Mit 28 wegen falscher Hochverratsanklage hingerichtet']]
    },
    {
      id: 'kimdeokryeong', n: 'Kim Deok-ryeong', realName: 'Kim Deok-ryeong', hj: '金德齡', title: 'Fürst Chungjang · Leutnant vom Mudeungsan',
      era: 'Joseon', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: 'Tigerjäger vom Mudeungsan', trueJob: 'Anführer der Chungyongjang-Volksarmee von Honam',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: 'Leutnant des Dorfes Seokjeo', desc: 'Rekrutierungskosten der Volksarmee -40 % · Rekruten +50 %, Bergkampf +35 %' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: 'Ein junger Mann von monströser Kraft, der Bergtiger mit bloßen Händen fängt, lebt in den Jagdgründen von Gwangju.',
      rumor: 'Auf dem Mudeungsan bei Gwangju gibt es einen Tigerjäger, der eine hundert Geun schwere Eisenkeule wie einen Spazierstock schwingt. Die Japaner zittern allein bei seinem Namen.',
      quote: 'Auch wenn der Hof an mir zweifelt, wenn das Volk ruft, laufe ich einfach los! Volksarmeen von Honam, folgt mir!',
      cutsceneLine: 'Mit einem Brüllen, das durch die Täler des Mudeungsan hallt, steigt der geflügelte Anführer der Volksarmee herab.',
      bio: 'Legendärer Anführer der Volksarmee vom Mudeungsan bei Gwangju. Seine unheimliche Kampfkunst ließ die Japaner erschauern, doch er starb mit neunundzwanzig im Gefängnis, fälschlich in Yi Mong-haks Aufstand verwickelt.',
      chron: [[1567, 'Geboren in Gwangju'], [1593, 'Stellt eine Volksarmee auf; von Seonjo mit dem Titel Chungyongjang geehrt'], [1596, 'Wird auf falsche Anschuldigungen hin inhaftiert und stirbt im Gefängnis']]
    },
    {
      id: 'imkyeongeop', n: 'Im Gyeong-eop', realName: 'Im Gyeong-eop', hj: '林慶業', title: 'Fürst Chungmin · Tiger von Baengmasanseong',
      era: 'Joseon', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: 'Im Gyeong-eop',
      cities: ['uiju', 'ganggye'], disguiseJob: 'Magistrat von Uiju · Wachhauptmann des Nordwestens', trueJob: 'Verteidiger von Baengmasanseong',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: 'Eiserne Mauer von Baengmasanseong', desc: 'Belagerungsverteidigung +45 %, Kampfkraft gegen Qing und Jurchen +30 %' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: 'Ein standhafter General hält vom Amtssitz und den Mauern von Uiju aus Wache nach Norden.',
      rumor: 'Man sagt, selbst hunderttausend Qing-Soldaten hätten nicht gewagt anzugreifen und seien vor General Ims Baengmasanseong in Uiju umgekehrt.',
      quote: 'Solange ich atme, wird kein einziger feindlicher Soldat dieses Tor passieren!',
      cutsceneLine: 'Im messerscharfen Wind des Amnok steht der Wächter von Baengmasanseong aufrecht, den selbst die Qing-Armee mied.',
      bio: 'Berühmter General, der Uijus Baengmasanseong während der Qing-Invasion so fest hielt, dass die Qing-Armee einen Umweg machen musste. Nicht einmal vor Hong Taiji beugte er sich, starb aber nach der Heimkehr durch Kim Ja-jeoms Verleumdung im Gefängnis.',
      chron: [[1594, 'Geboren in Chungju'], [1633, 'Baut Baengmasanseong in Uiju'], [1636, 'Hält Baengmasanseong während der Qing-Invasion'], [1646, 'Stirbt durch Verleumdung im Gefängnis']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: 'Taejo Yi Seong-gye', realName: 'Yi Seong-gye', hj: '太祖', title: 'Göttlicher Bogenschütze, Gründer von Joseon',
      era: 'Joseon', reign: '1392~1398', roleType: 'drifter_king', kingName: 'Taejo',
      cities: ['hamheung', 'jeonju'], disguiseJob: 'Meisterbogenschütze und Jäger aus Hamheung', trueJob: 'Taejo, 1. König von Joseon',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: 'Göttlicher Bogenschütze, der nie fehlt', desc: 'Bogenschützen- und Kavalleriekampf +30 %, Siegbonus gegen Wa-Piraten und Jurchen' },
      synergy: ['taejong'], unlockFr: 30,
      hint: 'Ein weißhaariger Meisterbogenschütze, der auf hundert Schritt Tannenzapfen durchbohrt, lebt in den Jagdgründen von Hamheung.',
      rumor: 'In Hamheung ist ein alter General aufgetaucht, der mit einem einzigen Pfeil den Helmriemen eines Räuberhauptmanns durchtrennt.',
      quote: 'Wenn das Herz beim Spannen des Bogens wankt, wankt auch die Nation. Werdet Ihr ein neues Zeitalter eröffnen?',
      cutsceneLine: 'Der göttliche Bogenschütze von Hwangsan, der Gründerkönig, der Joseon eröffnete, spannt seine Sehne.',
      bio: '1. König, der im späten Goryeo die Roten Turbane, Wa-Piraten und Jurchen besiegte und nach dem Rückzug von Wihwado Joseon gründete.',
      chron: [[1380, 'Großer Sieg bei Hwangsan'], [1388, 'Rückzug von Wihwado'], [1392, 'Gründet Joseon']]
    },
    {
      id: 'jeongjong', n: 'Jeongjong', realName: 'Yi Bang-gwa', hj: '定宗', title: 'Kühner König des Gyeokgu',
      era: 'Joseon', reign: '1398~1400', roleType: 'drifter_king', kingName: 'Jeongjong',
      cities: ['gaeseong'], disguiseJob: 'Gyeokgu-Lehrer von Gaeseong', trueJob: 'Jeongjong, 2. König von Joseon',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'Flexible Vermittlung', desc: 'Verhindert Loyalitätsverlust der Gefolgsleute, Tempo des Kavallerietrainings +20 %' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: 'Ein herzlicher Krieger, der gern zu Pferd Gyeokgu spielt, hält sich in einem Hof von Gaeseong auf.',
      rumor: 'In Gaeseong gibt es einen herzlichen Edelmann, der Gyeokgu wie ein Dämon spielt und alle zum Lachen bringt.',
      quote: 'Von der Macht geblendet, verliert man selbst die Brüder. Tritt man zurück, ist die ganze Welt im Frieden.',
      cutsceneLine: 'Dem Sturm des Blutes ausgewichen, lacht der 2. König herzhaft, der den Frieden von Gaeseong wählte.',
      bio: 'Ein wilder General, der sich gegen Wa-Piraten auszeichnete, übergab nach dem Prinzenkampf den Thron seinem Bruder Taejong und verbrachte seine Tage als 2. König.',
      chron: [[1398, 'Besteigt als 2. König von Joseon den Thron'], [1399, 'Verlegt die Hauptstadt zurück nach Gaegyeong'], [1400, 'Dankt zugunsten von Taejong ab']]
    },
    {
      id: 'taejong', n: 'Taejong Yi Bang-won', realName: 'Yi Bang-won', hj: '太宗', title: 'Eisenblütiger König',
      era: 'Joseon', reign: '1400~1418', roleType: 'drifter_king', kingName: 'Taejong',
      cities: ['hanyang', 'gaeseong'], disguiseJob: 'Eisenblütiger Schwertkämpfer · Intrigant im Hintergrund', trueJob: 'Taejong, 3. König von Joseon',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: 'Eisenblütige Königsmacht', desc: 'Niederschlagung von Rebellen und mächtigen Sippen +40 %, Effizienz der Steuererhebung +20 %' },
      synergy: ['sejong'], unlockFr: 35,
      hint: 'Ein Intrigant mit eiskaltem Blick trinkt in einer Schenke nahe Seonjukgyo in Gaeseong oder in Hanyang.',
      rumor: 'In einer Schenke in Gaeseong ließ ein Mann, der „Was kommt es darauf an, so oder so" rezitierte, drei korrupte Beamte mit einem einzigen Wort erstarren.',
      quote: 'Ich werde alle Schande und alles Blut tragen. Ihr müsst nur ein Zeitalter des Friedens eröffnen!',
      cutsceneLine: 'Yi Bang-won, der eisenblütige König, der allein das Gewicht einer blutbefleckten Krone trug, öffnet die Augen.',
      bio: '3. König, der in zwei Prinzenkämpfen die Privatarmeen abschaffte, die direkte Herrschaft der Sechs Ministerien und das Hopae-System einführte und so den Rahmen für 500 Jahre Joseon-Herrschaft schuf.',
      chron: [[1400, 'Besteigt als 3. König von Joseon den Thron'], [1401, 'Richtet die Sinmungo-Petitionstrommel ein'], [1413, 'Führt das Hopae-Ausweismarkensystem ein'], [1418, 'Dankt zugunsten von Sejong ab']]
    },
    {
      id: 'sejong', n: 'Sejong der Große', realName: 'Yi Do', hj: '世宗大王', title: 'Weiser König des Ostens',
      era: 'Joseon', reign: '1418~1450', roleType: 'drifter_king', kingName: 'Sejong',
      cities: ['hanyang'], disguiseJob: 'Großer Konfuzianer in Zurückgezogenheit in der Halle der Würdigen', trueJob: 'Sejong, 4. König von Joseon',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: 'Halle der Würdigen und Hunminjeongeum', desc: 'Forschungstempo in allen Bereichen +40 %, Bildung und Volksstimmung der Städte steigen monatlich' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: 'Ein sanfter großer Gelehrter erforscht in Hanyangs Akademie und Werkstätten neue Schriftzeichen und astronomische Instrumente.',
      rumor: 'Man sagt, ein erstaunlicher Gelehrter an der Akademie von Hanyang debattiere die ganze Nacht auf Augenhöhe über Wissenschaft, sogar mit einem Handwerker von Sklavengeburt.',
      quote: 'Es spielt keine Rolle, woher dein Wissen stammt. Wenn es hungernde, des Lesens unkundige Menschen retten kann, lass uns zusammenarbeiten.',
      cutsceneLine: 'Unter den nie erlöschenden Lampen der Halle der Würdigen lächelt der weise König, der das Licht der achtundzwanzig Schriftzeichen eröffnete.',
      bio: '4. König, der Joseons größtes goldenes Zeitalter anführte mit der Schaffung des Hunminjeongeum, wissenschaftlichen Neuerungen wie Regenmesser und Wasseruhr sowie den Vier Kreisen und Sechs Garnisonen. Schwach an Waffen, aber unvergleichlich an Verstand, Charme, Handwerk und Handel.',
      chron: [[1418, 'Besteigt als 4. König den Thron'], [1434, 'Vollendet die Wasseruhr Jagyeongnu und die Gabinja-Drucktypen'], [1443, 'Erschafft das Hunminjeongeum'], [1446, 'Verkündet das Hunminjeongeum']]
    },
    {
      id: 'munjong', n: 'Munjong', realName: 'Yi Hyang', hj: '文宗', title: 'Entwerfer des Hwacha',
      era: 'Joseon', reign: '1450~1452', roleType: 'drifter_king', kingName: 'Munjong',
      cities: ['hanyang'], disguiseJob: 'Hwacha-Konstrukteur von Hanyang', trueJob: 'Munjong, 5. König von Joseon',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: 'Munjongs Hwacha', desc: 'Herstellungseffizienz der Werkstätten +35 %, Kraft von Kanonen und Hwacha +25 %' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: 'Ein zarter Handwerker hustet, während er in einer Werkstatt von Hanyang Hwacha-Pläne zeichnet.',
      rumor: 'In einer Werkstatt in Hanyang entwirft ein kränklicher Gelehrter einen Wagen, der hundert Pfeile auf einmal abfeuert.',
      quote: 'Solange mein Körper es zulässt, werde ich einen Schild entwerfen, um das Volk und meinen Sohn zu schützen.',
      cutsceneLine: 'Über einem fein gezeichneten Hwacha-Plan leuchtet der Verstand des 5. Königs, kurz, aber brillant.',
      bio: 'Ältester Sohn von Sejong, ein genialer Monarch, der die Entwicklung des Regenmessers und von Munjongs Hwacha anführte und den Dongguk Byeonggam zusammenstellte, aber wegen schwacher Gesundheit jung starb.',
      chron: [[1442, 'Leitet als Kronprinz die Erfindung des Regenmessers'], [1450, 'Besteigt als 5. König den Thron'], [1451, 'Baut das Hwacha und vollendet die Geschichte von Goryeo']]
    },
    {
      id: 'danjong', n: 'Danjong', realName: 'Yi Hong-wi', hj: '端宗', title: 'König-Knabe mit unseligem Schicksal',
      era: 'Joseon', reign: '1452~1455', roleType: 'prince', kingName: 'Danjong',
      cities: ['wonju'], disguiseJob: 'Junger Gelehrter von Cheongnyeongpo', trueJob: 'Danjong, 6. König von Joseon',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: 'Reine Seele von Cheongnyeongpo', desc: 'Erholung der Volksstimmung +50 %, Loyalität der Gefolgsleute monatlich +3, verhindert Rebellion' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: 'In mondhellen Nächten spielt ein junger Gelehrter am Flussufer bei Wonju die Flöte und rezitiert Kuckucksgedichte.',
      rumor: 'Am Flussufer von Wonju rezitiert ein junger Herr von etwa siebzehn Jahren klagende Gedichte, und alle, die zuhören, weinen.',
      quote: 'Diesmal werde ich niemandes Marionette sein und stolz an der Seite des Volkes leben.',
      cutsceneLine: 'Aus dem mondhellen Nebel von Cheongnyeongpo tritt der klaräugige König-Knabe hervor.',
      bio: '6. König, mit zwölf gekrönt, der beim Gyeyu-Putsch den Thron an seinen Onkel Sejo verlor und mit siebzehn in Yeongwol Gift erhielt.',
      chron: [[1452, 'Mit 12 als 6. König gekrönt'], [1453, 'Gyeyu-Putsch'], [1455, 'Tritt als abgedankter König zurück'], [1457, 'Durch Gift in Cheongnyeongpo, Yeongwol, hingerichtet']]
    },
    {
      id: 'sejo', n: 'Sejo', realName: 'Yi Yu', hj: '世祖', title: 'Großprinz Suyang · König mit eiserner Faust',
      era: 'Joseon', reign: '1455~1468', roleType: 'drifter_king', kingName: 'Sejo',
      cities: ['chungju', 'hanyang'], disguiseJob: 'Krieger auf Tempelpilgerreise', trueJob: 'Sejo, 7. König von Joseon',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: 'Jikjeon-Gesetz und direkte Herrschaft', desc: 'Tempo von Militärtraining und Aushebung +25 %, stärkere Zentralherrschaft' },
      synergy: ['danjong'], unlockFr: 30,
      hint: 'Ein imposanter Krieger zieht zwischen den Bergtempeln und Schenken von Chungju umher und ordnet Militärschriften.',
      rumor: 'In einem Bergtempel von Chungju hält sich ein narbenübersäter Mann auf, der dennoch die Aura eines Mannes ausstrahlt, der Dutzende Generäle befehligen könnte.',
      quote: 'Habe ich das Gesicht eines Königs? ... Nein, vorerst will ich mit euch nur Gesetz und Militärdisziplin aufbauen.',
      cutsceneLine: 'Großprinz Suyang, der auf dem Blutsturm von Gyeyu stand, erscheint mit schwerer Reue und Ehrgeiz.',
      bio: '7. König, der durch den Gyeyu-Putsch den Thron erlangte und starke Königsmacht aufbaute, indem er die direkte Herrschaft der Sechs Ministerien wiederherstellte, das Jikjeon-Gesetz erließ und den Gyeongguk Daejeon begann.',
      chron: [[1453, 'Gyeyu-Putsch'], [1455, 'Besteigt als 7. König den Thron'], [1460, 'Beginnt die Abfassung des Gyeongguk Daejeon'], [1467, 'Schlägt Yi Si-aes Aufstand nieder']]
    },
    {
      id: 'yejong', n: 'Yejong', realName: 'Yi Hwang', hj: '睿宗', title: 'Junger König von vierzehn Monaten',
      era: 'Joseon', reign: '1468~1469', roleType: 'drifter_king', kingName: 'Yejong',
      cities: ['hanyang'], disguiseJob: 'Korrektor des Gesetzbuchs von Hanyang', trueJob: 'Yejong, 8. König von Joseon',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: 'Reform des Gesetzbuchs', desc: 'Unterhalt für Sicherheit und Ordnung der Städte -25 %' },
      synergy: ['nami'], unlockFr: 25,
      hint: 'Ein junger Gelehrter korrigiert die ganze Nacht an einer Akademie in Hanyang die Artikel des Gyeongguk Daejeon.',
      rumor: 'An der Akademie von Hanyang grübelt ein junger Beamter die ganze Nacht über den Fall von General Nam I, während er das Gesetzbuch überarbeitet.',
      quote: 'Ich werde die Flecken meiner kurzen Herrschaft tilgen und keinen treuen Untertan Unrecht erleiden lassen.',
      cutsceneLine: 'Beim Umblättern der letzten Seite des Gyeongguk Daejeon festigt der junge 8. König seinen Entschluss.',
      bio: '8. König, der mit zwanzig nach nur vierzehn Monaten auf dem Thron starb, als der Gyeongguk Daejeon fast vollendet war.',
      chron: [[1468, 'Besteigt als 8. König den Thron'], [1469, 'Stirbt kurz vor der Fertigstellung des Gyeongguk Daejeon']]
    },
    {
      id: 'seongjong', n: 'Seongjong', realName: 'Yi Hyeol', hj: '成宗', title: 'Vollender des Gyeongguk Daejeon',
      era: 'Joseon', reign: '1469~1494', roleType: 'drifter_king', kingName: 'Seongjong',
      cities: ['hanyang'], disguiseJob: 'Großer Gelehrter der Hongmungwan', trueJob: 'Seongjong, 9. König von Joseon',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: 'Verkündung des Gyeongguk Daejeon', desc: 'Effizienz der inneren Entwicklung in allen Städten +25 %, Bildung steigt' },
      synergy: [], unlockFr: 25,
      hint: 'Ein gepflegter Gelehrter erörtert in der Akademie und im Amtssitz von Hanyang Gesetzbücher und Buchdruck.',
      rumor: 'In der Nähe der Hongmungwan in Hanyang ist ein junger großer Gelehrter aufgetaucht, bewandert in Recht und Wissenschaft.',
      quote: 'Nur wenn das Gesetz aufrecht steht und Gelehrte die Wahrheit sprechen, besteht eine Nation hundert Jahre.',
      cutsceneLine: 'Den Gyeongguk Daejeon haltend, das Rückgrat von Joseons Herrschaft, tritt der weise König der Festigung vor.',
      bio: '9. König, der schließlich den Gyeongguk Daejeon verkündete und Joseons Institutionen und Kultur durch die Gründung der Hongmungwan und die Anstellung der Sarim vollendete.',
      chron: [[1469, 'Besteigt als 9. König den Thron'], [1485, 'Endgültige Verkündung des Gyeongguk Daejeon']]
    },
    {
      id: 'yeonsan', n: 'Yeonsangun', realName: 'Yi Yung', hj: '燕山君', title: 'Verrückter Bohemien',
      era: 'Joseon', reign: '1494~1506', roleType: 'drifter_king', kingName: 'Yeonsangun',
      cities: ['ganghwa'], disguiseJob: 'Verrückter Bohemien der Insel Ganghwa', trueJob: 'Yeonsangun, 10. König von Joseon',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: 'Verbotenes Gelage', desc: 'Einnahmen aus Theater und Kultur +40 %, Einschüchterungsbonus in der Unterwelt' },
      synergy: [], unlockFr: 30,
      hint: 'Ein Mann neigt einen Becher Rotwein und rezitiert in einer Schenke auf der Insel Ganghwa leidenschaftliche Gedichte.',
      rumor: 'In einer Schenke auf Ganghwa gibt es einen jungen Herrn, der erstaunliche Gedichte schreibt, aber den Tisch umwirft, wenn seine Laune kippt.',
      quote: 'Ich machte die ganze Welt zu meinem Feind, um die Blutstränen meiner Mutter zu rächen ... Werdet Ihr mich nicht verlassen?',
      cutsceneLine: 'Zwischen verstreuten roten Blütenblättern und irren Versen offenbart sich der tragische Tyrann.',
      bio: '10. König, der nach den Säuberungen von Muo und Gapja und wegen seiner Tyrannei in der Jungjong-Restauration abgesetzt wurde. Begabt in Kunst und Dichtung, tobte er aus tiefen Wunden heraus.',
      chron: [[1494, 'Besteigt als 10. König den Thron'], [1498, 'Literatensäuberung von Muo'], [1504, 'Literatensäuberung von Gapja'], [1506, 'In der Jungjong-Restauration abgesetzt']]
    },
    {
      id: 'jungjong', n: 'Jungjong', realName: 'Yi Yeok', hj: '中宗', title: 'Gequälter Reformkönig',
      era: 'Joseon', reign: '1506~1544', roleType: 'drifter_king', kingName: 'Jungjong',
      cities: ['hanyang'], disguiseJob: 'Gemäßigter Beamter von Hanyang', trueJob: 'Jungjong, 11. König von Joseon',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: 'Hyeollyanggwa-Empfehlung', desc: 'Erscheinen herausragender Talente und Rekrutierungserfolg in Schenken und Städten +20 %' },
      synergy: [], unlockFr: 25,
      hint: 'Ein Gelehrter mittleren Alters, hin- und hergerissen zwischen Reform und Stabilität, steht vor dem Amtssitz von Hanyang.',
      rumor: 'In Hanyang gibt es einen vorsichtigen Edelmann, der Jo Gwang-jos Reformen bereut und nach Talenten sucht.',
      quote: 'Radikale Reform ruft Blut hervor; Selbstzufriedenheit ruft Korruption hervor. Könnt Ihr das Gleichgewicht finden?',
      cutsceneLine: 'Durch die Wirren von Hungu und Sarim naht der 11. König, der den Mittelweg suchte.',
      bio: '11. König, durch die Jungjong-Restauration auf den Thron gelangt, der mit Jo Gwang-jo Reformen wie das Hyeollyanggwa und die Abschaffung des Sogyeokseo versuchte.',
      chron: [[1506, 'Durch die Jungjong-Restauration auf den Thron gelangt'], [1519, 'Literatensäuberung von Gimyo']]
    },
    {
      id: 'injong', n: 'Injong', realName: 'Yi Ho', hj: '仁宗', title: 'Acht Monate Frühling',
      era: 'Joseon', reign: '1544~1545', roleType: 'drifter_king', kingName: 'Injong',
      cities: ['hanyang'], disguiseJob: 'Pietätvoller Gelehrter einer Apotheke in Hanyang', trueJob: 'Injong, 12. König von Joseon',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: 'Wohlwollender Frühlingswind', desc: 'Hygienewirkung von Kliniken und Apotheken +40 %, natürlichere Erholung der Volksstimmung' },
      synergy: [], unlockFr: 25,
      hint: 'Ein gütiger Gelehrter bezahlt in einer Apotheke in Hanyang die Medizin armer Patienten.',
      rumor: 'In einer Apotheke in Hanyang gibt es einen engelsgleichen Gelehrten, der, obwohl selbst gebrechlich, alle Arzneirechnungen der Armen bezahlt.',
      quote: 'Der Frühling, der nur acht Monate dauerte, den möchte ich nun gemeinsam mit dir lang ausdehnen.',
      cutsceneLine: 'Mit einem warmen Frühlingswind lächelt der wohlwollende 12. König, der das Volk hegte.',
      bio: '12. König, gütig und zutiefst pietätvoll, der bei den Sarim große Hoffnungen weckte, aber nach nur acht Monaten auf dem Thron starb.',
      chron: [[1544, 'Besteigt als 12. König den Thron'], [1545, 'Stirbt nach acht Monaten auf dem Thron']]
    },
    {
      id: 'myeongjong', n: 'Myeongjong', realName: 'Yi Hwan', hj: '明宗', title: 'König im Sturm',
      era: 'Joseon', reign: '1545~1567', roleType: 'drifter_king', kingName: 'Myeongjong',
      cities: ['haeju'], disguiseJob: 'Geheimer Inspektor der Provinz Hwanghae', trueJob: 'Myeongjong, 13. König von Joseon',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: 'Sicherheitssäuberung von Hwanghae', desc: 'Weniger Diebe und Banditen, Wirkung der Sicherheitsinvestitionen +30 %' },
      synergy: [], unlockFr: 25,
      hint: 'Ein junger Gelehrter notiert heimlich die Klagen des Volkes auf dem Markt von Haeju.',
      rumor: 'In Haeju ist ein akribischer Gelehrter aufgetaucht, der Gerüchten um Im Kkeok-jeong nachgeht und die Bücher korrupter Beamter durchsucht.',
      quote: 'Endlich frei vom Schatten der Verwandten meiner Mutter, sehe ich die Tränen des Volkes mit eigenen Augen.',
      cutsceneLine: 'Den Schatten der Regentschaft abwerfend, tritt der 13. König vor, der auf eigenen Füßen steht.',
      bio: '13. König, der in turbulenten Zeiten nach persönlicher Herrschaft strebte: Königin Munjeongs Regentschaft, die Eulsa-Säuberung und Im Kkeok-jeongs Aufstand.',
      chron: [[1545, 'Besteigt als 13. König den Thron; Eulsa-Literatensäuberung'], [1555, 'Japanischer Überfall von Eulmyo; Grenzverteidigungsrat wird dauerhaft'], [1559, 'Im Kkeok-jeongs Aufstand']]
    },
    {
      id: 'seonjo', n: 'Seonjo', realName: 'Yi Yeon', hj: '宣祖', title: 'Talentspäher eines turbulenten Zeitalters',
      era: 'Joseon', reign: '1567~1608', roleType: 'drifter_king', kingName: 'Seonjo',
      cities: ['uiju', 'hanyang'], disguiseJob: 'Geflüchteter Gelehrter aus Uiju', trueJob: 'Seonjo, 14. König von Joseon',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: 'Auge für Talente', desc: 'Kosten und Schwierigkeit der Talentrekrutierung -25 %, Effizienz diplomatischer Gesandter +20 %' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: 'Ein feinfühliger Gelehrter blickt von der Fähre von Uiju besorgt nach Süden.',
      rumor: 'In einer Schenke von Uiju gibt es einen Edelmann, der das Talent eines Menschen wie ein Geist erkennt, aber voller Misstrauen ist.',
      quote: 'Diesmal fliehe ich nicht nach Uiju. Wenn Ihr vorangeht, sammle ich die Talente des Reiches für Euch.',
      cutsceneLine: 'Aus dem Nebel des Amnok erhebt der 14. König sein Haupt, der die Talente eines turbulenten Zeitalters versammelte.',
      bio: 'Erster König aus einer Seitenlinie, der die besten Talente seiner Zeit wie Yi Sun-sin, Ryu Seong-ryong und Heo Jun wählte, aber den Imjin-Krieg und Fraktionskämpfe ertragen musste.',
      chron: [[1567, 'Besteigt als 14. König den Thron'], [1592, 'Imjin-Krieg bricht aus; Flucht nach Uiju'], [1598, 'Ende der japanischen Invasionen']]
    },
    {
      id: 'gwanghae', n: 'Gwanghaegun', realName: 'Yi Hon', hj: '光海君', title: 'Pragmatischer neutraler Diplomat',
      era: 'Joseon', reign: '1608~1623', roleType: 'drifter_king', kingName: 'Gwanghaegun',
      cities: ['jeju', 'ganghwa'], disguiseJob: 'Verbannter Diplomat auf Jeju', trueJob: 'Gwanghaegun, 15. König von Joseon',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: 'Pragmatische neutrale Diplomatie', desc: 'Diplomatiekosten -30 %, Handelseinnahmen des Daedong-Gesetzes +25 %, Erholungstempo nach dem Krieg x2' },
      synergy: [], unlockFr: 30,
      hint: 'Ein scharfsinniger Verbannter im Hafen von Jeju erörtert die Lage von Ming, Spät-Jin und Japan jenseits des Meeres.',
      rumor: 'Ein auf Jeju verbannter Exzentriker durchschaut den Plan, die Nation zwischen Ming und Spät-Jin zu retten.',
      quote: 'Füllt Prinzip den Bauch des Volkes? Das Überleben selbst ist die größte Sache!',
      cutsceneLine: 'Dem rauen Meereswind von Jeju zugewandt, lässt der pragmatische König, seiner Zeit voraus, die Augen aufblitzen.',
      bio: '15. König, der das Joseon der Nachkriegszeit mit dem Daedong-Gesetz, dem Dongui Bogam und neutraler Diplomatie zwischen Ming und Spät-Jin wiederaufbaute, aber in der Injo-Restauration abgesetzt wurde.',
      chron: [[1608, 'Besteigt als 15. König den Thron; Daedong-Gesetz in Gyeonggi erlassen'], [1613, 'Veröffentlicht den Dongui Bogam'], [1619, 'Entsendet Gang Hong-rips Truppen; neutrale Diplomatie'], [1623, 'In der Injo-Restauration abgesetzt']]
    },
    {
      id: 'injo', n: 'Injo', realName: 'Yi Jong', hj: '仁祖', title: 'Qual von Namhansanseong',
      era: 'Joseon', reign: '1623~1649', roleType: 'drifter_king', kingName: 'Injo',
      cities: ['ganghwa', 'hanyang'], disguiseJob: 'Gelehrter auf Patrouille in Namhansanseong', trueJob: 'Injo, 16. König von Joseon',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: 'Mauerreparaturedikt', desc: 'Kosten für Mauerbau und -reparatur -30 %' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: 'Ein tief besorgter Edelmann schreitet die Mauern der Insel Ganghwa ab und beobachtet den Norden.',
      rumor: 'Auf Ganghwa inspiziert ein Edelmann die Mauern und sagt, er werde die Schande von Samjeondo nie wieder erleiden.',
      quote: 'Vielleicht hatte Sohyeon recht ... Hilf diesmal bitte, die Stärke zum Schutz der Nation aufzubauen.',
      cutsceneLine: 'Die Kälte des verschneiten Namhansanseong durchdringend, festigt der 16. König erneut seinen Entschluss.',
      bio: '16. König, durch die Injo-Restauration auf den Thron gelangt, der Yi Gwals Aufstand sowie die Invasionen von Jeongmyo und Byeongja ertrug.',
      chron: [[1623, 'Durch die Injo-Restauration auf den Thron gelangt'], [1627, 'Mandschu-Invasion von Jeongmyo'], [1636, 'Qing-Invasion von Byeongja']]
    },
    {
      id: 'hyojong', n: 'Hyojong', realName: 'Yi Ho', hj: '孝宗', title: 'Musketenkönig des Nordfeldzugs',
      era: 'Joseon', reign: '1649~1659', roleType: 'drifter_king', kingName: 'Hyojong',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Musketenausbilder der Eoyeongcheong', trueJob: 'Hyojong, 17. König von Joseon',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: 'Nordarmee der Eoyeongcheong', desc: 'Feuerkraft von Luntenschloss- und Gewehreinheiten +25 %, Moral des Nordfeldzugs steigt' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: 'Ein kräftiger Ausbilder trainiert in der Kaserne und in den Schenken von Pjöngjang Elitemusketiere.',
      rumor: 'In Pjöngjang gibt es einen kräftigen Offizier, der Musketenschießen wie ein Geist lehrt. Man sagt, er brenne darauf, im Norden zuzuschlagen.',
      quote: 'Ich habe das Leid von Shenyang nicht vergessen! Holen wir uns mit Elitemusketieren den Geist des Nordens zurück!',
      cutsceneLine: 'Jenseits des vom Pulverdampf dichten Exerzierplatzes gibt der 17. König Befehle, der vom Nordfeldzug träumt.',
      bio: '17. König, der das Leid seiner Geiseljahre in Shenyang überwand, die Eoyeongcheong für einen Nordfeldzug aufbaute und die Russland-Expeditionen gewann.',
      chron: [[1649, 'Besteigt als 17. König den Thron'], [1654, 'Sieg in der 1. Expedition gegen die Russen'], [1658, 'Sieg in der 2. Expedition gegen die Russen']]
    },
    {
      id: 'hyeonjong', n: 'Hyeonjong', realName: 'Yi Yeon', hj: '顯宗', title: 'Hungerhilfe-König',
      era: 'Joseon', reign: '1659~1674', roleType: 'drifter_king', kingName: 'Hyeonjong',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Hungerhilfebeamter der Gyeongsin-Hungersnot', trueJob: 'Hyeonjong, 18. König von Joseon',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: 'Jinhyulcheong-Hilfe', desc: 'Schäden durch Dürre und Hungersnot -50 %, Erholungstempo von Landwirtschaft und Bevölkerung x2' },
      synergy: [], unlockFr: 25,
      hint: 'Ein Beamter verteilt auf den Märkten von Hanyang oder Cheongju Getreide an Hungernde.',
      rumor: 'Auf dem Markt von Cheongju gibt es einen gütigen Hilfsbeamten, der die Kornspeicher öffnete, um die Hungernden zu speisen.',
      quote: 'Wenn das Volk verhungert, was nützt dann die Debatte um die Trauerriten! Pflanzen wir zuerst Notfruchtsorten.',
      cutsceneLine: 'Der 18. König nähert sich, der Getreide wie süßen Regen über dürre Felder verteilte.',
      bio: '18. König, der sich inmitten der Yesong-Debatten und Joseons schlimmster Katastrophe, der Gyeongsin-Hungersnot, um die Linderung der Not des Volkes und die Ausweitung des Daedong-Gesetzes bemühte.',
      chron: [[1659, 'Besteigt als 18. König den Thron'], [1670, 'Leitet die Hilfe in der Gyeongsin-Hungersnot']]
    },
    {
      id: 'sukjong', n: 'Sukjong', realName: 'Yi Sun', hj: '肅宗', title: 'Spieler des Sangpyeong Tongbo',
      era: 'Joseon', reign: '1674~1720', roleType: 'drifter_king', kingName: 'Sukjong',
      cities: ['dongnae', 'hanyang'], disguiseJob: 'Sangpyeong-Tongbo-Geldhändler', trueJob: 'Sukjong, 19. König von Joseon',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: 'Umlauf des Sangpyeong Tongbo', desc: 'Einnahmen aller Läden und Märkte +30 %, Handelsspanne +20 %' },
      synergy: [], unlockFr: 30,
      hint: 'Ein großer Händler erörtert auf den Märkten von Dongnae und Hanyang den Münzumlauf und die Verteidigung von Ulleungdo.',
      rumor: 'Auf dem Markt von Dongnae ist ein großer Händler aufgetaucht, der mit einer einzigen Schnur Sangpyeong Tongbo die Preise in den acht Provinzen bewegt.',
      quote: 'Geld muss fließen, damit die Nation lebt, und Grenzsteine müssen stehen, damit das Gebiet bewahrt wird!',
      cutsceneLine: 'Mit dem hellen Klang der Sangpyeong-Tongbo-Münzen tritt der 19. König starker Königsmacht vor.',
      bio: '19. König, der durch Fraktionswechsel hindurch starke Königsmacht ausübte, das Sangpyeong Tongbo landesweit in Umlauf brachte, die Grenzstele am Baekdusan errichtete und An Yong-boks Verteidigung von Ulleungdo unterstützte.',
      chron: [[1674, 'Besteigt als 19. König den Thron'], [1678, 'Landesweiter Umlauf des Sangpyeong Tongbo'], [1712, 'Errichtet die Grenzstele am Baekdusan']]
    },
    {
      id: 'gyeongjong', n: 'Gyeongjong', realName: 'Yi Yun', hj: '景宗', title: 'Sanfter Kalligraphenkönig',
      era: 'Joseon', reign: '1720~1724', roleType: 'drifter_king', kingName: 'Gyeongjong',
      cities: ['hanyang'], disguiseJob: 'Kalligraph einer Apotheke in Hanyang', trueJob: 'Gyeongjong, 20. König von Joseon',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: 'Sanfte Herrschaft der Tugend', desc: 'Mildert Konflikte zwischen Gefolgsleuten, Einnahmen der Kultur- und Kalligraphiewerkstätten +25 %' },
      synergy: [], unlockFr: 25,
      hint: 'Ein sanfter Gelehrter schreibt still Kalligraphie neben einer Apotheke in Hanyang.',
      rumor: 'Ein Gelehrter hält sich in der Apotheke von Hanyang auf; schwach von Körper, aber seine Schrift und sein Wesen sind klar wie Jade.',
      quote: 'Statt der Klinge des Fraktionsstreits möchte ich Herzen mit einer warmen Dosis Medizin und Kalligraphie besänftigen.',
      cutsceneLine: 'Mit dem leisen Duft von Tusche grüßt dich der 20. König, der inmitten der Wirren seine Sanftmut bewahrte.',
      bio: '20. König, Sohn von Jang Hui-bin, der trotz schwacher Gesundheit und dem Wirbelsturm der Sinim-Säuberung ein sanftes Wesen bewahrte.',
      chron: [[1720, 'Besteigt als 20. König den Thron'], [1724, 'Stirbt']]
    },
    {
      id: 'yeongjo', n: 'Yeongjo', realName: 'Yi Geum', hj: '英祖', title: 'Alter König von Tangpyeong und Gyunyeok',
      era: 'Joseon', reign: '1724~1776', roleType: 'drifter_king', kingName: 'Yeongjo',
      cities: ['hanyang'], disguiseJob: 'Aufseher der Baggerung des Cheonggyecheon', trueJob: 'Yeongjo, 21. König von Joseon',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: 'Tangpyeong-Politik · Gyunyeok-Gesetz', desc: 'Kosten für Tiefbau, Straßen- und Kanalbau -35 %, stabile Steuereinnahmen und höhere Volksstimmung' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: 'Ein akribischer alter Mann vermisst persönlich den Wasserlauf des Cheonggyecheon in Hanyang und treibt die Arbeiter an.',
      rumor: 'Am Bach von Hanyang steht ein alter Aufseher, der donnert, die Militärtuchsteuer müsse halbiert und die Wasserwege geräumt werden.',
      quote: 'Ich herrschte 52 Jahre und speiste das Volk ... doch meinem eigenen Sohn Seon allein konnte ich kein Vater sein.',
      cutsceneLine: 'Über dem neuen Kanal des Cheonggyecheon steht Yeongjo, Joseons am längsten regierender Restaurationskönig, auf seinen Stab gestützt.',
      bio: '21. König, der 52 Jahre regierte und Joseons Wiederaufstieg mit der Tangpyeong-Politik, dem Gyunyeok-Gesetz und der Baggerung des Cheonggyecheon anführte, aber die Tragödie von Kronprinz Sado hinterließ.',
      chron: [[1724, 'Besteigt als 21. König den Thron'], [1750, 'Erlässt das Gyunyeok-Gesetz'], [1760, 'Vollendet die Baggerung des Cheonggyecheon']]
    },
    {
      id: 'jeongjo', n: 'Jeongjo', realName: 'Yi San', hj: '正祖', title: 'Reformerkönig · Architekt von Hwaseong',
      era: 'Joseon', reign: '1776~1800', roleType: 'drifter_king', kingName: 'Jeongjo',
      cities: ['suwon', 'hanyang'], disguiseJob: 'Baumeister von Hwaseong in Suwon · Gelehrter des Gyujanggak', trueJob: 'Jeongjo, 22. König von Joseon',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: 'Sinhae Tonggong · Bau von Hwaseong', desc: 'Baukosten -25 %, Handelseinnahmen +25 %, Treffsicherheit und Kraft der Bogenschützen +25 %' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: 'Ein würdevoller Baumeister breitet auf der Baustelle der Festung Suwon Kranpläne aus und prüft Bogensehnen.',
      rumor: 'In Suwon ist ein seltsamer Baumeister aufgetaucht, der die Festung mit einem Kran bauen und den Händlern freien Handel eröffnen will.',
      quote: 'Ich bin der Sohn von Kronprinz Sado! Ich werde Joseons neuen Morgen durch Fähigkeit, nicht durch Geburt eröffnen!',
      cutsceneLine: 'Über den gewaltigen Mauern von Suwon Hwaseong erklingt die entschlossene Stimme des Reformerkönigs Jeongjo.',
      bio: '22. König, der die Renaissance des späten Joseon anführte, indem er das Gyujanggak gründete, das Sinhae Tonggong erließ, Suwon Hwaseong baute und das Jangyongyeong schuf. Bewandert in Handel, Handwerk und Gelehrsamkeit gleichermaßen.',
      chron: [[1776, 'Besteigt als 22. König den Thron; gründet das Gyujanggak'], [1791, 'Erlässt das Sinhae Tonggong'], [1796, 'Vollendet Suwon Hwaseong']]
    },
    {
      id: 'sunjo', n: 'Sunjo', realName: 'Yi Gong', hj: '純祖', title: 'König, der die öffentlichen Sklaven befreite',
      era: 'Joseon', reign: '1800~1834', roleType: 'drifter_king', kingName: 'Sunjo',
      cities: ['jeongju', 'hanyang'], disguiseJob: 'Gelehrter und Chronist der Reform', trueJob: 'Sunjo, 23. König von Joseon',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: 'Befreiung der öffentlichen Sklaven', desc: 'Natürliches Bevölkerungswachstum der Städte +30 %, höhere Arbeitseinnahmen' },
      synergy: [], unlockFr: 25,
      hint: 'Ein junger Gelehrter in Jeongju und Hanyang beklagt die Diskriminierung des Nordwestens und die Herrschaft der angeheirateten Sippen.',
      rumor: 'Auf dem Markt von Jeongju gibt es einen jungen Gelehrten, der Register öffentlicher Sklaven verbrennt und die Gleichheit aller Menschen ausruft.',
      quote: 'Die Trauer, die Mauer der angeheirateten Sippen nicht gebrochen zu haben — diesmal möchte ich sie mit deiner Kraft lösen.',
      cutsceneLine: 'Jenseits der Asche brennender Sklavenregister blickt der 23. König auf ein neues Zeitalter.',
      bio: '23. König, der 66.000 öffentliche Sklaven befreite, aber unter der Schwägerherrschaft der Andong-Kim-Sippe und Hong Gyeong-raes Aufstand litt.',
      chron: [[1800, 'Besteigt als 23. König den Thron'], [1801, 'Befreiung der öffentlichen Sklaven'], [1811, 'Hong Gyeong-raes Aufstand']]
    },
    {
      id: 'heonjong', n: 'Heonjong', realName: 'Yi Hwan', hj: '憲宗', title: 'Kunstliebender König von Nakseonjae',
      era: 'Joseon', reign: '1834~1849', roleType: 'drifter_king', kingName: 'Heonjong',
      cities: ['hanyang'], disguiseJob: 'Büchersammler von Nakseonjae', trueJob: 'Heonjong, 24. König von Joseon',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: 'Bibliothek von Nakseonjae', desc: 'Forschungskosten für Bücher, Druck und Kultur -30 %' },
      synergy: [], unlockFr: 25,
      hint: 'Ein gepflegter junger Gelehrter sammelt in einer Buchhandlung in Hanyang seltene Bücher und Gemälde.',
      rumor: 'Ein junger Herr mit scharfem Auge, der seltene alte Bücher auf einen Blick schätzt, kehrt oft in einer Buchhandlung in Hanyang ein.',
      quote: 'Selbst im Schatten der Schwägerherrschaft ließ ich den Funken von Büchern und Kunst nie erlöschen.',
      cutsceneLine: 'Im Duft alter Bücher in Nakseonjae lächelt der junge kunstliebende 24. König.',
      bio: '24. König, mit acht gekrönt, der trotz der Schwägerherrschaft tiefe Meisterschaft in Kalligraphie, Malerei und Gelehrsamkeit zeigte.',
      chron: [[1834, 'Mit 8 als 24. König gekrönt'], [1847, 'Baut Nakseonjae im Changdeokgung']]
    },
    {
      id: 'cheoljong', n: 'Cheoljong', realName: 'Yi Byeon', hj: '哲宗', title: 'Junggeselle von Ganghwa',
      era: 'Joseon', reign: '1849~1863', roleType: 'drifter_king', kingName: 'Cheoljong',
      cities: ['ganghwa'], disguiseJob: 'Holzfäller · Bauer von Ganghwa', trueJob: 'Cheoljong, 25. König von Joseon',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: 'Pflug des Junggesellen von Ganghwa', desc: 'Ernteertrag +30 %, Bonus für friedliche Beilegung von Bauernaufständen' },
      synergy: [], unlockFr: 25,
      hint: 'Ein junger Bauer pflügt und fällt schlicht Holz auf den Feldern der Insel Ganghwa.',
      rumor: 'Auf Ganghwa gibt es einen jungen Mann, der hervorragend in Ackerbau und Zimmerei ist; man munkelt, er habe königliches Blut.',
      quote: 'Selbst als König ist der Geruch der Erde und der Schweiß des Volkes das, was mir am angenehmsten ist. Beleben wir zuerst den Ackerbau!',
      cutsceneLine: 'Mit dem erdigen Geruch der Felder von Ganghwa schultert der Freund des Volkes, der Junggeselle von Ganghwa, seinen Pflug.',
      bio: '25. König, der bis zu seiner Thronbesteigung mit neunzehn auf Ganghwa Ackerbau betrieb und die Nöte des Volkes tiefer verstand als jeder andere.',
      chron: [[1849, 'Besteigt als 25. König den Thron'], [1862, 'Imsul-Bauernaufstand; Amt zur Neuordnung der Drei Verwaltungen eingerichtet']]
    },
    {
      id: 'gojong', n: 'Gojong', realName: 'Yi Myeong-bok', hj: '高宗', title: 'Gwangmu-Kaiser des Koreanischen Kaiserreichs',
      era: 'Joseon', reign: '1863~1907', roleType: 'drifter_king', kingName: 'Gojong',
      cities: ['hanyang'], disguiseJob: 'Modernisierender Diplomat · Gwangmu-Reformer', trueJob: 'Gojong, erster Kaiser des Koreanischen Kaiserreichs',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: 'Gwangmu-Reform · Modernisierung', desc: 'Baukosten für Elektrizität, Eisenbahn und moderne Einrichtungen -30 %, diplomatische Verhandlung +20 %' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: 'Ein Reformer mittleren Alters in Hanyang prüft Straßenbahnen, Elektrizität und moderne diplomatische Papiere.',
      rumor: 'Auf dem Markt von Hanyang gibt es einen Minister, der dafür plädiert, westliches elektrisches Licht und Eisenbahnen einzuführen und ein unabhängiges Kaiserreich zu errichten.',
      quote: 'Diesmal lasse ich mich nicht von den Großmächten herumschubsen; mit eigenen Händen bauen wir ein stolzes modernes Kaiserreich!',
      cutsceneLine: 'Mit dem Saum des goldenen Drachengewands des Koreanischen Kaiserreichs eröffnet der Gwangmu-Kaiser Gojong ein neues Zeitalter.',
      bio: '26. König und erster Kaiser, der inmitten ausländischer Übergriffe das Koreanische Kaiserreich ausrief und durch die Gwangmu-Reform, moderne Einrichtungen und die geheimen Gesandten nach Den Haag um die Unabhängigkeit rang.',
      chron: [[1863, 'Besteigt als 26. König den Thron'], [1897, 'Ruft das Koreanische Kaiserreich aus; Gwangmu-Reform'], [1907, 'Entsendet geheime Gesandte nach Den Haag; zur Abdankung gezwungen']]
    },
    {
      id: 'sunjong', n: 'Sunjong', realName: 'Yi Cheok', hj: '純宗', title: 'Letzter Kaiser des Koreanischen Kaiserreichs',
      era: 'Joseon', reign: '1907~1910', roleType: 'drifter_king', kingName: 'Sunjong',
      cities: ['hanyang'], disguiseJob: 'Letzter Chronist des Changdeokgung', trueJob: 'Sunjong, 2. Kaiser des Koreanischen Kaiserreichs',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: 'Siegel, das die Geschichte zurückdreht', desc: 'Volksstimmung und Unabhängigkeitswille +35 % in nationalen Krisen, Bonus für Bildung und Kultur' },
      synergy: ['gojong'], unlockFr: 25,
      hint: 'Eine stille Gestalt in der Nähe des Changdeokgung in Hanyang führt Aufzeichnungen, um Joseons Geschichte zu bewahren.',
      rumor: 'In einer Buchhandlung in Hanyang gibt es einen edlen Gast, dem die Augen rot werden, wenn er sagt, er wolle eine neue Geschichte sehen, in der die Nation nicht verloren geht.',
      quote: 'An diesem Ort, an dem ich erneut die Augen öffnete ... bitte, lass dies ein Joseon sein, dessen Souveränität nie genommen wird.',
      cutsceneLine: 'Das Licht des letzten königlichen Siegels läuft durch die Zeit zurück und scheint auf ein neues Joseon, das nicht genommen wird.',
      bio: 'Letzter Kaiser des Koreanischen Kaiserreichs, der den Schmerz einer verlorenen Nation erlitt und nun am Scheideweg der Zeit wiederbelebt wurde, um Zeuge einer neuen Geschichte zu werden.',
      chron: [[1907, 'Besteigt als 2. Kaiser des Koreanischen Kaiserreichs den Thron'], [1910, 'Nationale Demütigung von 1910']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: 'Kim Man-deok', realName: 'Kim Man-deok', hj: '金萬德', title: 'Große Hilfskauffrau von Jeju',
      era: 'Joseon', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: 'Kim Man-deok',
      cities: ['jeju', 'hanyang'], disguiseJob: 'Gasthausmaklerin auf Jeju (Kauffrau)', trueJob: 'Größte Kaufmannsfrau von Joseon',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: 'Hilfskauffrau von Jeju', desc: 'Handels- und Ladeneinnahmen +40 %, Volksstimmung steigt bei Hungersnot sprunghaft' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Eine große Kauffrau in einem Hafen von Jeju öffnet ihre Kornspeicher, um das Volk zu speisen.',
      rumor: 'Der Ruhm von Kim Man-deok, der Kauffrau von Jeju, die ihr ganzes Vermögen opferte, um die Hungernden zu retten, ist sogar bis nach Hanyang gedrungen.',
      quote: 'Reichtum ist nicht zum Horten da; er glänzt nur, wenn er die Hungernden rettet.',
      cutsceneLine: 'Jenseits des Meereswindes von Jeju lächelt die große Kauffrau, die den Handel des Reiches hielt und das Volk rettete.',
      bio: 'Kauffrau von Jeju, die während der großen Hungersnot auf Jeju 1795 ihr gesamtes Vermögen für den Kauf von Festlandreis aufbrauchte und unzählige Menschen rettete; von Jeongjo einbestellt, bereiste sie den Geumgangsan.',
      chron: [[1739, 'Geboren'], [1795, 'Hungerhilfe auf Jeju'], [1796, 'Audienz bei Jeongjo und Reise zum Geumgangsan'], [1812, 'Stirbt']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: 'Nongae', realName: 'Ju Non-gae', hj: '論介', title: 'Gerechte Frau von Chokseongnu',
      era: 'Joseon', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: 'Nongae',
      cities: ['jinju'], disguiseJob: 'Gisaeng der Regierung von Jinju', trueJob: 'Nongae, gerechte Frau von Jinju',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: 'Entschlossenheit der Ringe', desc: 'Moral feindlicher Kommandanten -30 % gegen Japaner und Eindringlinge, Hinterhaltsverteidigung' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Eine entschlossene Frau mit Jaderingen an allen zehn Fingern steht am Nam-Fluss beim Chokseongnu von Jinju.',
      rumor: 'Am Chokseongnu von Jinju gibt es eine mutige Frau, die vor einem japanischen General nicht einmal mit der Wimper zuckt.',
      quote: 'Ich habe die Ringe an beiden Händen geballt. Ich werde Jinju beschützen, auch wenn ich mit dem Feind in diesen Fluss springen muss.',
      cutsceneLine: 'Während der Nebel des Nam-Flusses und zehn Jaderinge glänzen, fasst die gerechte Frau von Jinju ihren Entschluss.',
      bio: 'Gerechte Frau von Jinju, die nach dem Fall der Festung Jinju in der zweiten Schlacht des Imjin-Krieges am Chokseongnu einen feindlichen General umarmte und in den Nam-Fluss sprang.',
      chron: [[1574, 'Geboren in Jangsu'], [1593, 'Stirbt für die Sache am Chokseongnu der Festung Jinju']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: 'Nam Ja-hyeon', realName: 'Nam Ja-hyeon', hj: '南慈賢', title: 'Mutter der Unabhängigkeitsarmee · Blutbrief-Generalin',
      era: 'Moderne', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: 'Nam Ja-hyeon',
      cities: ['shenyang', 'andong'], disguiseJob: 'Bote der Unabhängigkeitsarmee in der Mandschurei', trueJob: 'Generalin der Westlichen Militärverwaltung',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: 'Blutbrief-Generalin', desc: 'Kampf von Nord- und Unabhängigkeitsarmee +30 %, Spionage und Infiltration +35 %' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: 'Eine zähe Heldin im schwarzen Mantel sammelt in Andong und Shenyang die Unabhängigkeitsarmee.',
      rumor: 'Man sagt, eine Generalin ziehe zwischen der Mandschurei und Andong umher, schneide sich in den Finger, um Briefe mit Blut zu schreiben, und stürme in die feindlichen Linien.',
      quote: 'Unabhängigkeit wird mit Blut geschrieben! Ich schneide mir den Finger ab und rufe sie, wenn nötig, in einem Blutbrief in die Welt hinaus!',
      cutsceneLine: 'Durch den heftigen Schneesturm der Mandschurei erhebt Nam Ja-hyeon, Mutter der Unabhängigkeitsarmee, ihr Gewehr.',
      bio: 'Unabhängigkeitsaktivistin, die nach dem Verlust ihres Mannes in der Eulmi-Volksarmee ins Exil in die Mandschurei ging, mit der Westlichen Militärverwaltung kämpfte und einen Blutbrief an die Kommission des Völkerbundes sandte.',
      chron: [[1872, 'Geboren in Andong'], [1919, 'Exil in die Mandschurei; schließt sich der Westlichen Militärverwaltung an'], [1932, 'Überbringt der Kommission des Völkerbundes einen Blutbrief'], [1933, 'Stirbt für die Sache in Harbin']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: 'Yu Gwan-sun', realName: 'Yu Gwan-sun', hj: '柳寬順', title: 'Flamme von Aunae',
      era: 'Moderne', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: 'Yu Gwan-sun',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Schülerin der Ewha Haktang', trueJob: 'Yu Gwan-sun, Flamme der Bewegung vom 1. März',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: 'Es lebe die koreanische Unabhängigkeit', desc: 'Erholung von Volksstimmung und Moral +50 %, Rekrutierung von Volksarmee und Miliz x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: 'Ein mutiges Mädchen mit dem Taegukgi verbreitet auf den Märkten von Hanyang und Cheongju den Willen zur Unabhängigkeit.',
      rumor: 'Auf den Märkten von Cheongju und Aunae ist ein junges Mädchen aufgetaucht, das die Herzen von Tausenden bewegt.',
      quote: 'Selbst wenn mir die Fingernägel ausgerissen und die Beine gebrochen werden, ist das nichts im Vergleich zum Schmerz, mein Land zu verlieren!',
      cutsceneLine: 'Inmitten der „Manse"-Rufe, die den Markt von Aunae erfüllen, lodert eine unbezwingbare Flamme.',
      bio: 'Nationalheldin, die als Schülerin der Ewha Haktang an der Bewegung vom 1. März teilnahm, in ihrer Heimatstadt Cheonan die Manse-Demonstration auf dem Markt von Aunae anführte und im Gefängnis Seodaemun starb.',
      chron: [[1902, 'Geboren in Cheonan'], [1916, 'Tritt in die Ewha Haktang ein'], [1919, 'Führt am 1. April die Manse-Demonstration auf dem Markt von Aunae an'], [1920, 'Stirbt im Gefängnis Seodaemun']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: 'Kwon Ki-ok', realName: 'Kwon Ki-ok', hj: '權基玉', title: 'Koreas erste Pilotin',
      era: 'Moderne', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: 'Kwon Ki-ok',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Junge Unabhängigkeitsaktivistin · Pilotin', trueJob: 'Kwon Ki-ok, Unabhängigkeitskämpferin des Himmels',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: 'Unabhängigkeitsarmee des Himmels', desc: 'Luftwaffe und Fernkampffeuerkraft +35 %, Aufklärungssicht x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: 'Eine mutige Frau zeichnet Flugzeugpläne und blickt dabei zum Himmel über Pjöngjang und Hanyang.',
      rumor: 'In Pjöngjang gibt es eine kühne Pilotin, die ruft, sie werde selbst ein Flugzeug fliegen und den Feind vom Himmel aus schlagen.',
      quote: 'Wenn ich vom Himmel auf meine Heimat hinabblicke, werde ich ganz gewiss die Flügel der Unabhängigkeit ausbreiten!',
      cutsceneLine: 'Mit dem Dröhnen der Propeller und einem wehenden weißen Schal durchschneidet Koreas erste Pilotin den Himmel.',
      bio: 'Nach ihrer Teilnahme an der Bewegung vom 1. März in Pjöngjang schloss sie die Militärfliegerschule von Yunnan in China ab, wurde Koreas erste Pilotin und widmete sich der Unabhängigkeit und dem Aufbau einer Luftwaffe.',
      chron: [[1901, 'Geboren in Pjöngjang'], [1919, 'Schließt sich der Manse-Bewegung in Pjöngjang an'], [1925, 'Schließt die Militärfliegerschule von Yunnan, China, ab'], [1988, 'Stirbt']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: 'Ahn Jung-geun', realName: 'Ahn Jung-geun', hj: '安重根', title: 'Gerechte Tat von Harbin',
      era: 'Moderne', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: 'Ahn Jung-geun',
      cities: ['haeju', 'haesamwi'], disguiseJob: 'Junger Jäger aus Haeju', trueJob: 'Ahn Jung-geun, Generalleutnant der Koreanischen Volksarmee',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'Schuss von Harbin', desc: 'Scharfschützen- und Fernkampfpräzision +40 %, Duellsiegesquote gegen feindliche Generäle +30 %' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Ein junger Jäger mit Jagdgewehr auf der Schulter, der den Willen der Volksarmee in sich trägt, ist auf dem Markt von Haeju.',
      rumor: 'Man sagt, in Haeju lebe ein junger Mann, berühmt dafür, nie danebenzuschießen. Er kann vor Sorge um die Nation nicht schlafen.',
      quote: 'Wenn der Ruf nach koreanischer Unabhängigkeit den Himmel erreicht, werde ich ganz gewiss tanzen und „Manse" rufen.',
      cutsceneLine: 'Im Pfiff des Bahnhofs von Harbin drückt eine unbeirrbare Fingerspitze den Abzug der Geschichte.',
      bio: 'Anführer der Volksarmee aus Haeju, Provinz Hwanghae. Er führte die Koreanische Volksarmee in Primorje an, erschoss 1909 am Bahnhof von Harbin Ito Hirobumi und starb im Gefängnis von Lüshun, wo er „Über den Frieden im Osten" schrieb.',
      chron: [[1879, 'Geboren in Haeju'], [1907, 'Exil nach Primorje; Aktivitäten in der Volksarmee'], [1909, 'Gerechte Tat in Harbin'], [1910, 'Stirbt im Gefängnis von Lüshun']]
    },
    {
      id: 'kimgu', n: 'Kim Gu', realName: 'Kim Gu', hj: '金九', title: 'Baekbeom · Präsident der Provisorischen Regierung',
      era: 'Moderne', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: 'Kim Gu',
      cities: ['haeju', 'hanyang'], disguiseJob: 'Donghak-Bezirksführer von Haeju', trueJob: 'Kim Gu, Präsident der Provisorischen Regierung Koreas',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'Mein Wunsch', desc: 'Kein Loyalitätsverlust der Gefolgsleute, Effizienz von Geheimbünden und Spionage +40 %' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Ein junger Mann, berühmt als Donghak-Bezirksführer, sammelt in Haeju wehrfähige Männer.',
      rumor: 'Man sagt, der Palbong-Bezirksführer von Haeju befehlige mit nur neunzehn Jahren Hunderte von Männern. Sein Geist ist wie der eines Tigers.',
      quote: 'Mein erster Wunsch ist Unabhängigkeit, mein zweiter ist Unabhängigkeit, und mein dritter ist die vollständige Unabhängigkeit unserer Nation.',
      cutsceneLine: 'Das Donghak-Banner erhebt sich an den Hängen von Haeju, und Baekbeoms lange Reise beginnt.',
      bio: 'Geboren in Haeju, Provinz Hwanghae. Nach seiner Zeit als Donghak-Bezirksführer widmete er sich der Unabhängigkeit, wurde Präsident der Provisorischen Regierung Koreas und organisierte die Koreanische Patriotische Organisation, die die Taten von Yi Bong-chang und Yun Bong-gil anführte.',
      chron: [[1876, 'Geboren in Haeju'], [1894, 'Schließt sich der Donghak-Bauernrevolution an (Palbong-Bezirksführer)'], [1919, 'Schließt sich der Provisorischen Regierung in Shanghai an'], [1931, 'Organisiert die Koreanische Patriotische Organisation'], [1940, 'Präsident der Provisorischen Regierung']]
    },
    {
      id: 'yunbonggil', n: 'Yun Bong-gil', realName: 'Yun Bong-gil', hj: '尹奉吉', title: 'Maeheon · Gerechte Tat von Hongkou',
      era: 'Moderne', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: 'Yun Bong-gil',
      cities: ['hongju', 'hanyang'], disguiseJob: 'Nachtschullehrer aus Hongju', trueJob: 'Yun Bong-gil von der Koreanischen Patriotischen Organisation',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: 'Bento-Bombe', desc: 'Hinterhalt- und Sprengschaden +50 %, Volksstimmung in Städten +20 durch ländliche Aufklärung' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: 'Ein junger Mann bringt in Hongju jeden Abend Bauern das Lesen bei.',
      rumor: 'In Hongju gibt es einen jungen Mann, der eine Nachtschule eröffnete, um Bauern lesen zu lehren. Man sagt, seine Augen seien keine gewöhnlichen Augen.',
      quote: 'Wenn ein Mann das Haus verlässt, kehrt er nicht lebend zurück.',
      cutsceneLine: 'In einem Park voller Frühlingssonne verändern die Schritte eines jungen Mannes mit einer Wasserflasche die Geschichte.',
      bio: 'Geboren in Yesan, Provinz Chungcheong. Er betrieb in der Heimat Nachtschulen und eine bäuerliche Aufklärungsbewegung, ging dann nach Shanghai, schloss sich der Koreanischen Patriotischen Organisation an und starb nach dem Anschlag im Hongkou-Park 1932 für die Sache.',
      chron: [[1908, 'Geboren in Yesan'], [1926, 'Eröffnet eine Nachtschule; ländliche Aufklärung'], [1931, 'Schließt sich der Koreanischen Patriotischen Organisation an'], [1932, 'Tat im Hongkou-Park; stirbt für die Sache']]
    },
    {
      id: 'hongbeomdo', n: 'Hong Beom-do', realName: 'Hong Beom-do', hj: '洪範圖', title: 'Fliegender Hong Beom-do · General von Bongodong',
      era: 'Moderne', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: 'Hong Beom-do',
      cities: ['hoeryong', 'ganggye'], disguiseJob: 'Bergjäger aus Gapsan', trueJob: 'Hong Beom-do, Oberbefehlshaber der Koreanischen Unabhängigkeitsarmee',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: 'Bongodong · Cheongsanri', desc: 'Berg- und Hinterhaltkampf +40 %, Rekrutierung von Jägern (Schützen) x2' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: 'Ein Hauptmann der Bergjäger, der angeblich sogar Tiger fängt, sammelt in den Nordbergen Jäger.',
      rumor: 'In den Hügeln von Gapsan und Samsu gibt es einen Jägerhauptmann, der angeblich beim Gehen die Entfernungen schrumpfen lässt. Die Japaner zittern schon bei seinem Namen.',
      quote: 'Die Berge stehen auf unserer Seite. In jedem Tal warten die Jäger.',
      cutsceneLine: 'Gewehrfeuer hallt durch das Tal von Bongodong, und der Hinterhalt der Jäger verschlingt den Feind.',
      bio: 'Bergjäger aus Pjöngjang. Er stellte in Gapsan und Samsu eine Jäger-Volksarmee auf und schlug als Oberbefehlshaber der Koreanischen Unabhängigkeitsarmee 1920 die Japaner bei Bongodong und kämpfte bei Cheongsanri.',
      chron: [[1868, 'Geboren in Pjöngjang'], [1907, 'Jäger-Volksarmee von Gapsan und Samsu'], [1920, 'Großer Sieg bei Bongodong · Schlacht von Cheongsanri'], [1943, 'Stirbt in Kasachstan']]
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
    { id: 'syn_3gen', n: 'Versöhnung dreier Generationen', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: 'Volksstimmung in allen Bereichen steigt + Verwaltung und Kultur +20 %' },
    { id: 'syn_dad_son', n: 'Eisenblut und der weise König', members: ['taejong', 'sejong'], need: 2, desc: 'Forschungstempo +20 %, Sicherheit und Steuern +20 %' },
    { id: 'syn_gyeyu', n: 'Sühne für Gyeyu', members: ['danjong', 'sejo'], need: 2, desc: 'Die Loyalität beider Figuren bleibt stets bei 100' },
    { id: 'syn_hwangsan', n: 'Jenseits von Hwangsanbeol', members: ['gyebaek', 'kimyusin'], need: 2, desc: 'Angriff und Verteidigung in Schlachten +15 %' },
    { id: 'syn_north4', n: 'Vier Himmelskönige des Nordens', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: 'Kampf im Norden und in der Mandschurei +30 %' },
    { id: 'syn_joseon4', n: 'Unbesiegte Generäle von Joseon', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: 'Belagerungsverteidigung und Seekampf +25 %, mehr Rekruten der Volksarmee' },
    { id: 'syn_modern3', n: 'Modernisierung 100 Jahre früher', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: 'Forschungszeit für moderne Technik -25 %' },
    { id: 'syn_songak', n: 'Traum von Taebong und Goryeo', members: ['gungye', 'gongmin'], need: 2, desc: 'Effizienz von Handel und Spionage +30 %' },
    { id: 'syn_heroines', n: 'Heldinnen, die die Nation retteten', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: 'Volksstimmung in allen Bereichen +25, Handel und Rekrutierung der Volksarmee +20 %' },
    { id: 'syn_indep', n: 'Stern der koreanischen Unabhängigkeit', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: 'Rekrutierung der Volksarmee x2, Schlachtmoral +25 %, Spionage +30 %' }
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
        id: 'allstar', n: 'Chronik der Könige von Joseon', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: 'ab Durchlauf 4 · Wähle einen der 27 Könige von Joseon, kehre in das Jahr seiner Thronbesteigung zurück und regiere die Nation als dieser König.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: 'Chronik der Retter', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: 'ab Durchlauf 5 · 1894. Alle Helden Koreas, von Yi Sun-sin bis Yu Gwan-sun, erwachen zugleich. Finde sie und verteidige die Nation!'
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
      {"idx": 1, "label": "Goguryeo-Lamellenpanzer · Federhut", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "Junger Großkönig · Flügelhelm", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "Schneefeld-Nordfeldzug · Pelzrüstung", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "Tuschmalerei · Federkrone", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "Kaiser bei Hof · Drachengewand", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "Brüllender Eroberer", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "Verkleidung · Nordjäger", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "Frontale Krönungsrüstung", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "Herrscher des Schlachtfelds", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "Bogenkönig bei Sonnenuntergang", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: 'Hauptporträt', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['Rotes Gewand des Beamten', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['Gelehrtengewand', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['Rüstung des Generals', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['Nietenrüstung des Militäroffiziers', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['Mönchsgewand', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['Jeogori und Baji des einfachen Volkes', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['Bogenschützenkleidung', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['Hanbok der Edeldame', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', 'Gelbes Jeogori · scharlachroter Rock'], ['#c8e6c9', '#ad1457', 'Hellgrünes Jeogori · violetter Rock'], ['#ffffff', '#1a3a6e', 'Weißes Jeogori · marineblauer Rock'],
    ['#f8bbd0', '#5d4037', 'Rosa Jeogori · kastanienbrauner Rock'], ['#bbdefb', '#c2185b', 'Himmelblaues Jeogori · tiefrosa Rock'], ['#ffe0b2', '#2e7d32', 'Aprikosenfarbenes Jeogori · grüner Rock']];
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
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · Farbe ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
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
    gwanggaeto: 'Tiefer, majestätischer Bass; die gebietende Stimme eines feurigen Großkönigs', eulji: 'Ruhiger, gelassener, würdevoller Stratege im Ton', gyebaek: 'Ernster, entschlossener Krieger; tiefe, feste Intonation',
    gungye: 'Erste Hälfte scharfer Wahnsinn und Geschrei, zweite Hälfte ein flüsterndes, unheimliches Lächeln', cheok: 'Rauer, herzlicher, wilder General; kraftvolle Entschlossenheit', taejong: 'Kühler, gewichtiger eisenblütiger König; zurückhaltende Ausstrahlung',
    sejong: 'Warme und wohlwollende, doch feste Stimme eines weisen Königs', danjong: 'Klare, zerbrechliche Stimme eines Jungen; nach dem Leid aufblühende Entschlossenheit',
    jeongjo: 'Klarer, entschlossener junger bis mittelalter Reformerkönig; kraftvolle Verkündungen', yisunsin: 'Unerschütterliche, zurückhaltende Würde; tiefer, vertrauenswürdiger Bass'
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
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === 'Moderne' ? 'f_modern' : 'f_common')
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
      const label = mode === 'start' ? 'Wiedergeburt einer historischen Gestalt' : mode === 'awaken' ? 'Wahre Identität erwacht' : 'Begegnung mit einem Helden der Zeit';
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
              <div class="th-perk">★ Einzigartiger Vorteil: <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">Weiter ▶</button>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [König]' : ''} — ${h.title} · Stä${h.st.str}/Int${h.st.int}/Tak${h.st.tac}/Han${h.st.biz}/Her${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ Direkt als historische Figur spielen</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? 'freigeschaltet' : `${UNLOCK_RUN}+ Durchläufe`}</div>
            <label style="margin-bottom:6px">Spielbare Figur wählen
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">Moderner Zeitreisender · Standardheld</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>46 zeitdriftende Helden erscheinen auch in normalen Epochen · inkl. Marktgerüchten und erzwungenen Begegnungen</span>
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
      + (o ? `<div class="th-outfit">3D-Freizeitkleidung: ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · Kampfkleidung: ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}+ Durchläufe)`, '') + ` (gesperrt — ${UNLOCK_RUN}+ Durchläufe)`; }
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
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}+ Durchläufe zum Freischalten`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '+ Durchläufe</b></div>');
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
            L.push({ id, n: hp.n, job: hp.job, place: 'Markt · Band über die Zeit hinweg', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            job: isReigning ? `${h.trueJob} (amtierend)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? 'Gyeongbokgung (Thronhalle)' : 'Markt · Band über die Zeit hinweg',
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
    if (G.news) G.news.push(`!${r.realN || r.n}: Das Herz ist gewonnen; Ihr könnt diese Person nun über 'Talent anwerben' als Gefolgsmann aufnehmen.`);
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
  const kingRefusal = h => `${h.n}: "Ich war ein König, der eine Nation regierte. Ich kann nun niemandes Untertan sein. ...Doch wenn Euer Wille sich nicht ändert, fragt mich an einem anderen Tag erneut."`;
  const kingAccept = h => `${h.n}: "Ich habe zwei Monate lang abgelehnt, doch Euer Wille hat sich nicht gebeugt. Nun gut — ich lege die Krone nieder und leihe Eurem Weg meine Kraft."`;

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
          const c2 = await ask(`${h.n}(${h.title}) — Ihr habt sie erneut aufgesucht.`,
            [left ? `Bittet sie erneut, Euer Gefolgsmann zu werden (${left} weitere Monat(e) der Ablehnung)` : 'Bittet sie erneut, Euer Gefolgsmann zu werden', 'Aufgeben'],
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
            `${h.n}: "${h.quote}"\nNachdem sie ihre wahre Identität offenbart hat, ${h.n}(${h.title}) fragt, was Ihr vorhabt.`,
            [KING_IDS.has(h.id) ? `Bittet sie, Euer Gefolgsmann zu werden (Könige lehnen über ${KING_REFUSE_MONTHS} Monate ab)` : 'Bittet sie, gemeinsam ein großes Werk zu vollbringen (schaltet die Rekrutierung als Gefolgsmann frei)', 'Nehmt sie als Lehrer an und bittet um Rat (Werte +3 · Ruhm +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: "Nun gut! Besucht mich wieder in einer Schenke oder über Talent anwerben. Ich leihe Euch meine Kraft."`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`[Marktgerücht] ${pickH.rumor}`, 'hero_rumor'];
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
        `Ein Händler kommt atemlos vom Markt gerannt und packt Euch am Ärmel.\n"Herr, wartet einen Moment! Gerade jetzt ist in dieser ${curCity.name} Stadt eine außergewöhnliche Person aufgetaucht!\n『${hereUnfound.rumor}』\nWollt Ihr selbst hingehen und sie treffen?"`,
        [`Jetzt gleich suchen gehen (${hereUnfound.disguiseJob} Begegnung)`, 'Ich suche sie später unter den Bewohnern der Stadt'],
        { n: 'Markthändler', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>Erscheint in: ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? 'Erwacht' : 'Entdeckt'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? 'König · Spezial' : 'König'} · kann kein Gefolgsmann sein</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>Stä${h.st.str} Int${h.st.int} Tak${h.st.tac} Cha${h.st.cha} Han${h.st.biz} Her${h.st.cra}</small><small><b>Vorteil:</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>Biografie · Chronik ansehen</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`Biografischer Kodex der Gestalten (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', 'Alle'], ['king', 'Könige von Joseon'], ['hero', 'Prinzen · Generäle'], ['ancient', 'Drei Reiche · Goryeo'], ['heroine', 'Heldinnen']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← Charakterinfo</button>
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
          btn.textContent = `★ Biografischer Kodex (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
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