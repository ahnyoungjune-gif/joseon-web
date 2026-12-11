/* timeheroes1130_it.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: 'Gwanggaeto il Grande', realName: 'Go Dam-deok', hj: '廣開土大王', title: 'Grande Re Yeongnak',
      era: 'Goguryeo', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: 'Cacciatore di cavalli del nord', trueJob: 'Grande Re Yeongnak di Goguryeo',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: 'Formazione della Cavalleria di Ferro', desc: 'Potenza di combattimento della cavalleria +30%, velocità di marcia verso nord +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Si dice che un gigantesco cavaliere scruti oltre il fiume Amnok dai mercati di Pyongyang e Hoeryong.',
      rumor: 'Un gigante che con un solo cavallo mette in fuga la cavalleria Jurchen è apparso presso Pyongyang e Hoeryong. I suoi occhi sono quelli di un imperatore.',
      quote: 'Come hanno potuto le vaste terre di Goguryeo ridursi tanto! Riapriamo ancora una volta il Liaodong!',
      cutsceneLine: 'Trafiggendo mille anni, lo stendardo di Yeongnak sventola di nuovo nel vento del nord.',
      bio: '19º re di Goguryeo. Salito al trono a diciotto anni, sottomise Baekje, i Khitan, i Sushen e i Later Yan, soccorse Silla e regnò come egemone dell\'Asia nord-orientale. Il rimpianto di essere morto a trentanove anni squarciò il tempo, ed egli discese nel nord di Joseon.',
      chron: [[391, 'Sale al trono come 19º re di Goguryeo, proclama l\'era Yeongnak'], [396, 'Sottomette 58 fortezze e 700 villaggi di Baekje'], [400, 'Soccorre Silla e respinge i predoni Wa'], [412, 'Muore; viene eretta la Stele di Gwanggaeto']]
    },
    {
      id: 'eulji', n: 'Eulji Mundeok', realName: 'Eulji Mundeok', hj: '乙支文德', title: 'Stratega del Salsu',
      era: 'Goguryeo', reign: 'Battaglia del Salsu del 612', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: 'Traghettatore del fiume Cheongcheon', trueJob: 'Gran Primo Ministro di Goguryeo',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: 'Tattica dell\'Inondazione del Salsu', desc: 'Perdite nemiche in difesa e difesa d\'assedio +35%, eloquenza diplomatica +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Uno strano vecchio traghettatore che recita poesie di cinque caratteri alloggia al guado del Cheongcheon ad Anju.',
      rumor: 'Si dice che il vecchio traghettatore al guado del Cheongcheon di Anju recitasse piani per annientare un grande esercito solo guardando la profondità del fiume.',
      quote: 'Il tuo piano divino ha trafitto i cieli; ora, conoscendo la misura, perché non ritirarti?',
      cutsceneLine: 'Sulle onde del Cheongcheon riecheggia la poesia che mille anni fa inghiottì l\'esercito Sui.',
      bio: 'Celebre generale e ministro sotto re Yeongyang di Goguryeo. Nel 612 schiacciò l\'invasione Sui di 1,13 milioni di uomini con finte ritirate e la battaglia del Salsu. Mille anni dopo siede di nuovo al guado del Cheongcheon, osservando le mosse del nemico.',
      chron: [[612, 'Annienta il distaccamento Sui di 300.000 uomini di Yu Zhongwen al Salsu (fiume Cheongcheon)'], [612, 'Scrive la poesia al generale Sui Yu Zhongwen']]
    },
    {
      id: 'gyebaek', n: 'Gyebaek', realName: 'Gyebaek', hj: '階伯', title: 'Generale Giurato alla Morte di Hwangsanbeol',
      era: 'Baekje', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: 'Maestro di arti marziali di Gongsanseong', trueJob: 'Grande Generale Dalsol di Baekje',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: 'Cinquemila Giurati alla Morte', desc: 'Attacco alleato +40% quando in inferiorità numerica, immune alla perdita di morale' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: 'Un taciturno maestro del dojo di Gongju lucida ogni notte una spada macchiata di sangue.',
      rumor: 'Nel dojo dello yamen di Gongju c\'è uno spadaccino che combatte ogni incontro come se ne andasse della vita. Pare custodire una storia profonda.',
      quote: 'In questa vita non combatterò per morire, ma per vivere e proteggere il popolo.',
      cutsceneLine: 'Contro il tramonto rosso di Hwangsanbeol, l\'ultimo generale giurato alla morte di Baekje sguaina di nuovo la spada.',
      bio: 'Dalsol di Baekje sotto re Uija. Nel 660, con 5.000 uomini giurati alla morte, respinse quattro volte a Hwangsanbeol i 50.000 soldati di Silla di Kim Yu-sin, combattendo fino alla fine. Guerriero indomito giunto sulle rive del fiume Geum portando il lutto di un regno caduto.',
      chron: [[660, 'Guida 5.000 uomini giurati alla morte, vince 4 battaglie a Hwangsanbeol, poi cade gloriosamente']]
    },
    {
      id: 'kimyusin', n: 'Kim Yu-sin', realName: 'Kim Yu-sin', hj: '金庾信', title: 'Grande Re Heungmu',
      era: 'Silla', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: 'Gran maestro del dojo di Gyeongju', trueJob: 'Gran Gakgan di Silla',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: 'Yonghwa Hyangdo', desc: 'Addestramento delle unità +5 automatico ogni mese, successo delle alleanze diplomatiche +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: 'Un dignitoso vecchio generale insegna la disciplina degli Hwarang nell\'accademia e nel dojo di Gyeongju.',
      rumor: 'A Gyeongju è apparso un vecchio generale la cui spada spaccherebbe le rocce del Danseoksan. I giovani guerrieri accorrono a lui a frotte.',
      quote: 'Per compiere una grande opera, bisogna prima recidere i propri desideri. La legge militare è la spina dorsale della nazione.',
      cutsceneLine: 'Mentre la spada del Danseoksan risuona, avanza il generale di Silla che unificò i Tre Regni.',
      bio: 'Celebre generale che guidò gli Hwarang Yonghwa Hyangdo alla vittoria a Hwangsanbeol, alla fortezza di Maeso e a Gibeolpo, completando l\'unificazione dei Tre Regni. Onorato postumo come Grande Re Heungmu, cerca di restituire disciplina a un Joseon vacillante.',
      chron: [[609, 'Diventa Hwarang a 15 anni e forma gli Yonghwa Hyangdo'], [660, 'Vittoria nella battaglia di Hwangsanbeol'], [668, 'Conquista Goguryeo e guida l\'unificazione dei Tre Regni'], [673, 'Muore; onorato postumo come Grande Re Heungmu']]
    },
    {
      id: 'gungye', n: 'Gungye', realName: 'Gungye', hj: '弓裔', title: 'Buddha Maitreya · Signore di Taebong',
      era: 'Taebong', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: 'Monaco di montagna con un occhio solo (taoista)', trueJob: 'Maitreya, Signore di Taebong',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: 'Lettura del Cuore Gwansim', desc: 'Spionaggio e raccolta di informazioni +40%, individuazione precoce di frodi e complotti di ribellione' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: 'Un monaco con una benda dorata sull\'occhio, che vede nei cuori delle persone, alloggia in una taverna di Chuncheon o Gaeseong.',
      rumor: 'Al mercato di Chuncheon c\'è un monaco con un occhio solo; basta un suo sguardo e i funzionari corrotti confessano da soli i propri crimini. Strana faccenda.',
      quote: 'Chi ha tossito! ...Eppure nei tuoi occhi non c\'è menzogna.',
      cutsceneLine: 'Oltre la benda dorata balena lo sguardo di Maitreya che vede attraverso ogni menzogna sotto il cielo.',
      bio: 'Figlio ripudiato della casa reale di Silla che fondò il Later Goguryeo (Taebong). Aprì un\'epoca turbolenta con brillante oratoria e riforme, ma la follia di fine vita lo fece cacciare da Wang Geon. Dopo aver attraversato il tempo, se diventerà salvatore o tiranno dipende dal suo signore.',
      chron: [[901, 'Fonda il Later Goguryeo'], [904, 'Rinomina lo stato Majin, sposta la capitale a Cheorwon'], [911, 'Rinomina lo stato Taebong'], [918, 'Deposto dal colpo di stato di Wang Geon e muore']]
    },
    {
      id: 'ganggamchan', n: 'Gang Gam-chan', realName: 'Gang Gam-chan', hj: '姜邯贊', title: 'Incarnazione della Stella della Letteratura',
      era: 'Goryeo', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: 'Fisionomista di Nakseongdae · vecchio maestro di villaggio', trueJob: 'Comandante Supremo di Goryeo',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: 'Tempesta di Gwiju', desc: 'Ricerca +25%, perdite alleate sotto la pioggia e in difesa d\'assedio -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: 'Un piccolo ma dotto vecchio maestro, esperto del cielo notturno e dell\'arte della guerra, vive in un\'accademia di Hanyang o Uiju.',
      rumor: 'Il piccolo vecchio maestro dell\'accademia di Hanyang ha previsto un acquazzone con tre giorni d\'anticipo solo dal vento. Non è un semplice studioso.',
      quote: 'Un generale deve leggere i venti del cielo e le vie d\'acqua della terra prima della sua lama.',
      cutsceneLine: 'Mentre la Stella della Letteratura cade dal cielo notturno, il vecchio ministro che spezzò centomila Khitan sorride.',
      bio: 'Celebre ministro e generale di Goryeo, detto l\'incarnazione della Stella della Letteratura. Oltre i settant\'anni marciò come comandante supremo e annientò nel 1019 i 100.000 soldati Khitan di Xiao Paiya nella battaglia di Gwiju.',
      chron: [[983, 'Primeggia all\'esame per funzionari'], [1018, 'Nominato comandante sul campo del Nord-Ovest'], [1019, 'Tattica dell\'inondazione a Heunghwajin e grande vittoria a Gwiju'], [1031, 'Muore a 84 anni']]
    },
    {
      id: 'cheok', n: 'Cheok Jun-gyeong', realName: 'Cheok Jun-gyeong', hj: '拓俊京', title: 'Santo della Spada di Goryeo',
      era: 'Goryeo', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: 'Cacciatore di tigri di Hamheung', trueJob: 'Ufficiale nord-orientale di Goryeo',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: 'Grido di Guerra Solitario', desc: 'Percentuale di vittorie nei duelli +40%, velocità di sfondamento delle mura negli assedi x2' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: 'Un cacciatore di forza mostruosa che abbatte a mani nude la cavalleria Jurchen vaga per le riserve di caccia di Hamheung e Gyeongseong.',
      rumor: 'Si dice che nelle riserve di caccia di Hamheung viva uno spadaccino folle che squarta da solo tigri e predoni Jurchen.',
      quote: 'Non ho bisogno della dolcezza del potere. Mostrami solo la porta nemica che devo abbattere!',
      cutsceneLine: 'Una sola spada balza oltre il muro e fende il cuore delle file nemiche.',
      bio: 'Leggendario santo della spada del medio Goryeo che si unì a Yun Gwan nella fondazione delle Nove Fortezze del Nord-Est, lanciandosi da solo tra le linee nemiche per aprire le porte di Yeongju e Gilju. Dopo sconvolgimenti politici ed esilio, ritorna come puro guerriero.',
      chron: [[1107, 'Serve come tenente nel Byeolmuban di Yun Gwan nella campagna contro i Jurchen'], [1108, 'Irrompe da solo nelle fortezze di Yeongju e Gilju'], [1126, 'Sopprime la rivolta di Yi Ja-gyeom, poi cade dal potere']]
    },
    {
      id: 'gongmin', n: 'Re Gongmin', realName: 'Wang Jeon', hj: '恭愍王', title: 'Riformatore anti-Yuan · Pittore geniale',
      era: 'Goryeo', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: 'Pittore eremita di Gaeseong', trueJob: '31º re di Goryeo',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: 'Caccia nei Monti Celesti', desc: 'Ricerca di cultura e arti +35%, penalità per il rifiuto di richieste straniere dimezzata' },
      synergy: ['gungye'], unlockFr: 30,
      hint: 'Tra le rovine di Manwoldae a Gaeseong, un nobile pittore piange mentre dipinge il ritratto della sua regina.',
      rumor: 'Al mercato di Gaeseong c\'è un giovane signore il cui solo pennello fa rivivere monti e fiumi. Non è un pittore comune.',
      quote: 'Ho spezzato le catene Yuan e ripreso il nord... stavolta porterò a termine la riforma indipendente fino in fondo.',
      cutsceneLine: 'Nella nebbia del colore del celadon di Goryeo appare il re riformatore, con un pennello e lo spirito dell\'indipendenza.',
      bio: '31º re di Goryeo. Epurò la fazione filo-Yuan, riconquistò con la forza il Comando di Ssangseong ed era un dotato pittore e calligrafo. Le sue riforme vacillarono dopo la morte della principessa Noguk; nella Gaeseong di Joseon le sogna di nuovo.',
      chron: [[1351, 'Sale al trono come 31º re di Goryeo'], [1356, 'Epura Gi Cheol e riconquista il Comando di Ssangseong'], [1366, 'Istituisce la Direzione per la Riforma delle Terre e degli Schiavi'], [1374, 'Assassinato']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: 'Principe Ereditario Sado', realName: 'Yi Seon', hj: '思悼世子', title: 'Principe Guerriero Sfortunato',
      era: 'Joseon', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: 'Istruttore di arti marziali mascherato', trueJob: 'Principe Ereditario Jangheon di Joseon',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: 'Diciotto Arti Marziali', desc: 'Attacco delle unità da mischia +25%, efficienza dell\'addestramento marziale x2' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: 'Un guerriero mascherato che brandisce una spada di legno appare ogni notte in un dojo di Hanyang o Suwon.',
      rumor: 'Nel dojo di Suwon un uomo mascherato esegue ogni notte le diciotto arti marziali di Joseon. Ha occhi tristi.',
      quote: 'L\'oscurità del cassa del riso è finita! Con spada e spirito proteggerò il mondo sognato da mio figlio San.',
      cutsceneLine: 'Oltre il cassa di legno del riso spezzato, lo spirito represso della spada del principe guerriero fende il cielo notturno.',
      bio: 'Figlio di Yeongjo e padre di Jeongjo. Dotato nelle arti marziali e nelle arti, morì in un cassa del riso nell\'Incidente Imo tra lotte di fazione e conflitto con il padre. Attraversando il tempo, ha ritrovato il suo spirito guerriero.',
      chron: [[1735, 'Nasce'], [1749, 'Inizia la reggenza'], [1762, 'Muore a 28 anni nell\'Incidente Imo']]
    },
    {
      id: 'sohyeon', n: 'Principe Ereditario Sohyeon', realName: 'Yi Wang', hj: '昭顯世子', title: 'Principe Riformista Sfortunato',
      era: 'Joseon', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: 'Interprete di studi occidentali · mercante di Pechino', trueJob: 'Principe Ereditario Sohyeon di Joseon',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'Globo Celeste di Adam Schall', desc: 'Profitto del commercio d\'oltremare +35%, tempo di ricerca delle tecnologie occidentali e moderne -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: 'Un giovane interprete con libri di astronomia occidentale e una mappa del mondo frequenta i mercati di Uiju e Hanyang.',
      rumor: 'Al mercato di Uiju c\'è un interprete che ha appreso l\'astronomia da un sacerdote occidentale a Pechino. Anche il suo fiuto per gli affari è geniale.',
      quote: 'Non è il momento di maledirli soltanto come barbari. Con la scienza occidentale dobbiamo portare Joseon avanti di 100 anni!',
      cutsceneLine: 'Mentre il globo celeste di ottone gira, la porta chiusa delle riforme di Joseon si riapre.',
      bio: 'Primogenito di Injo. Come ostaggio a Shenyang dopo l\'invasione Qing gestì una grande fattoria per riscattare i prigionieri di Joseon e apprese la scienza occidentale da padre Adam Schall. Portando il dolore della sua misteriosa morte poco dopo il ritorno in patria, stringe la mano al viaggiatore del tempo.',
      chron: [[1612, 'Nasce'], [1637, 'Inizia la vita di ostaggio a Shenyang dopo l\'invasione Qing'], [1644, 'Incontra Adam Schall a Pechino'], [1645, 'Muore improvvisamente due mesi dopo il ritorno in patria']]
    },
    {
      id: 'yisunsin', n: 'Yi Sun-sin', realName: 'Yi Sun-sin', hj: '李舜臣', title: 'Lord Chungmu · Dio della Guerra del Mare',
      era: 'Joseon', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: 'Yi Sun-sin',
      cities: ['suncheon', 'naju'], disguiseJob: 'Comandante Navale della Jeolla Sinistra · maestro carpentiere di cantiere', trueJob: 'Comandante Navale delle Tre Province',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: 'Formazione ad Ala di Gru · Nave Tartaruga', desc: 'Potenza di combattimento navale +50%, costo di costruzione delle navi da guerra -30%, consumo di provviste -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un comandante integro che ispeziona i piani della nave tartaruga alloggia al guado e allo yamen di Suncheon.',
      rumor: 'Nel porto di Suncheon un comandante costruisce una strana nave da guerra rivestita di ferro. Il popolo lo segue come se fosse il cielo stesso.',
      quote: 'Il vostro servitore ha ancora dodici navi. Chi cerca la morte vivrà; chi cerca la vita morirà.',
      cutsceneLine: 'I tamburi riecheggiano su una flotta dispiegata come ali di gru, fendendo le onde agitate del Mare del Sud.',
      bio: 'Santo eroe della guerra Imjin che stabilì la leggenda di 23 vittorie in 23 battaglie. Distrusse la marina giapponese a Okpo, Hansando, Myeongnyang e Noryang per salvare la nazione, ottenendo una difesa autosufficiente con la costruzione di navi tartaruga e fattorie militari.',
      chron: [[1545, 'Nato a Hanyang'], [1591, 'Nominato Comandante Navale della Jeolla Sinistra'], [1592, 'Grandi vittorie a Okpo e Hansando'], [1597, 'Grande vittoria a Myeongnyang con 13 navi'], [1598, 'Ucciso nella battaglia di Noryang']]
    },
    {
      id: 'nami', n: 'Nam I', realName: 'Nam I', hj: '南怡', title: 'Giovane Generale del Baekdusan',
      era: 'Joseon', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: 'Giovane ufficiale del nord', trueJob: 'Ministro della Guerra di Joseon',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: 'Spirito del Canto della Campagna del Nord', desc: 'Attacco nei combattimenti del nord e della Manciuria +30%, ricompense per la soppressione di ribellioni x1.5' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un giovane guerriero focoso che recita poesie del Baekdusan si trova nelle taverne di Gyeongseong e Hoeryong.',
      rumor: 'In una taverna di Hoeryong è apparso un giovane generale di ventisei anni che abbatté decine di Jurchen in un colpo solo e poi recitò poesie.',
      quote: 'Consumerò le pietre del Baekdusan affilando la spada e prosciugherò il fiume Duman abbeverando i cavalli!',
      cutsceneLine: 'Nel vento del nord balena la lunga spada del giovane generale che porta lo spirito del Baekdusan.',
      bio: 'Generale geniale che primeggiò all\'esame militare a diciassette anni e divenne Ministro della Guerra a ventisei, sopprimendo la rivolta di Yi Si-ae e i Jurchen di Jianzhou. Liberato dal dolore di morire a ventotto anni per la falsa accusa di Yu Ja-gwang, si dirige di nuovo a nord.',
      chron: [[1441, 'Nasce'], [1457, 'Primeggia all\'esame militare a 17 anni'], [1467, 'Sopprime la rivolta di Yi Si-ae e i Jurchen di Jianzhou'], [1468, 'Giustiziato a 28 anni con la falsa accusa di tradimento']]
    },
    {
      id: 'kimdeokryeong', n: 'Kim Deok-ryeong', realName: 'Kim Deok-ryeong', hj: '金德齡', title: 'Lord Chungjang · Tenente del Mudeungsan',
      era: 'Joseon', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: 'Cacciatore di tigri del Mudeungsan', trueJob: 'Capo dell\'esercito volontario Chungyongjang di Honam',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: 'Tenente del villaggio di Seokjeo', desc: 'Costo di reclutamento dell\'esercito volontario -40% · reclute +50%, combattimento in montagna +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un giovane di forza mostruosa che cattura a mani nude le tigri di montagna vive nelle riserve di caccia di Gwangju.',
      rumor: 'Sul Mudeungsan di Gwangju c\'è un cacciatore di tigri che brandisce una mazza di ferro da cento geun come un bastone da passeggio. I giapponesi tremano al solo suo nome.',
      quote: 'Anche se la corte dubita di me, quando il popolo chiama io corro! Eserciti volontari di Honam, seguitemi!',
      cutsceneLine: 'Con un ruggito che riecheggia nelle valli del Mudeungsan, scende il capo alato dell\'esercito volontario.',
      bio: 'Leggendario capo dell\'esercito volontario del Mudeungsan di Gwangju. Le sue arti marziali sovrannaturali gelarono i giapponesi, ma morì in prigione a ventinove anni, falsamente coinvolto nella rivolta di Yi Mong-hak.',
      chron: [[1567, 'Nato a Gwangju'], [1593, 'Leva un esercito volontario; riceve da Seonjo il titolo di Chungyongjang'], [1596, 'Imprigionato con false accuse e muore in carcere']]
    },
    {
      id: 'imkyeongeop', n: 'Im Gyeong-eop', realName: 'Im Gyeong-eop', hj: '林慶業', title: 'Lord Chungmin · Tigre di Baengmasanseong',
      era: 'Joseon', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: 'Im Gyeong-eop',
      cities: ['uiju', 'ganggye'], disguiseJob: 'Magistrato di Uiju · capitano della guardia nord-occidentale', trueJob: 'Difensore di Baengmasanseong',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: 'Muro di Ferro di Baengmasanseong', desc: 'Difesa d\'assedio +45%, potenza di combattimento contro Qing e Jurchen +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: 'Un robusto generale monta la guardia a nord dallo yamen e dalle mura di Uiju.',
      rumor: 'Si dice che nemmeno centomila soldati Qing osarono attaccare e tornarono indietro davanti al Baengmasanseong del generale Im di Uiju.',
      quote: 'Finché respiro, nemmeno un soldato nemico passerà questa porta!',
      cutsceneLine: 'Nel vento tagliente dell\'Amnok si erge il guardiano di Baengmasanseong, che persino l\'esercito Qing evitò.',
      bio: 'Celebre generale che durante l\'invasione Qing tenne il Baengmasanseong di Uiju così saldamente che l\'esercito Qing dovette aggirarlo. Non si piegò nemmeno davanti a Hong Taiji, ma dopo il ritorno in patria morì in prigione per la calunnia di Kim Ja-jeom.',
      chron: [[1594, 'Nato a Chungju'], [1633, 'Costruisce il Baengmasanseong a Uiju'], [1636, 'Tiene il Baengmasanseong durante l\'invasione Qing'], [1646, 'Muore in prigione per calunnia']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: 'Taejo Yi Seong-gye', realName: 'Yi Seong-gye', hj: '太祖', title: 'Arciere Divino, Fondatore di Joseon',
      era: 'Joseon', reign: '1392~1398', roleType: 'drifter_king', kingName: 'Taejo',
      cities: ['hamheung', 'jeonju'], disguiseJob: 'Maestro arciere e cacciatore di Hamheung', trueJob: 'Taejo, 1º re di Joseon',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: 'Arciere Divino che Non Sbaglia Mai', desc: 'Combattimento di arcieri e cavalleria +30%, bonus vittoria contro predoni Wa e Jurchen' },
      synergy: ['taejong'], unlockFr: 30,
      hint: 'Un maestro arciere dai capelli bianchi che trafigge le pigne a cento passi vive nelle riserve di caccia di Hamheung.',
      rumor: 'A Hamheung è apparso un vecchio generale capace di tagliare con una sola freccia il sottogola dell\'elmo di un capo dei predoni.',
      quote: 'Se il cuore vacilla quando tendi l\'arco, vacilla anche la nazione. Aprirai una nuova era?',
      cutsceneLine: 'L\'arciere divino di Hwangsan, il monarca fondatore che aprì Joseon, tende la corda dell\'arco.',
      bio: 'Primo re che sconfisse i Turbanti Rossi, i predoni Wa e i Jurchen nel tardo Goryeo e fondò Joseon dopo la ritirata da Wihwado.',
      chron: [[1380, 'Grande vittoria a Hwangsan'], [1388, 'Ritirata da Wihwado'], [1392, 'Fonda Joseon']]
    },
    {
      id: 'jeongjong', n: 'Jeongjong', realName: 'Yi Bang-gwa', hj: '定宗', title: 'Audace Re del Gyeokgu',
      era: 'Joseon', reign: '1398~1400', roleType: 'drifter_king', kingName: 'Jeongjong',
      cities: ['gaeseong'], disguiseJob: 'Istruttore di gyeokgu di Gaeseong', trueJob: 'Jeongjong, 2º re di Joseon',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'Mediazione Flessibile', desc: 'Impedisce la perdita di lealtà dei seguaci, velocità di addestramento della cavalleria +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: 'Un cordiale guerriero che ama giocare a gyeokgu a cavallo alloggia in un cortile di Gaeseong.',
      rumor: 'A Gaeseong c\'è un cordiale nobile che gioca a gyeokgu come un demone e fa ridere tutti.',
      quote: 'Accecati dal potere si perdono persino i fratelli. Facendo un passo indietro, tutto il mondo è in pace.',
      cutsceneLine: 'Evitando la tempesta di sangue, il 2º re che scelse la pace di Gaeseong ride di gusto.',
      bio: 'Feroce generale distintosi contro i predoni Wa, cedette il trono al fratello Taejong dopo la Lotta dei Principi e visse i suoi giorni come 2º re.',
      chron: [[1398, 'Sale al trono come 2º re di Joseon'], [1399, 'Riporta la capitale a Gaegyeong'], [1400, 'Abdica a favore di Taejong']]
    },
    {
      id: 'taejong', n: 'Taejong Yi Bang-won', realName: 'Yi Bang-won', hj: '太宗', title: 'Re dal Sangue di Ferro',
      era: 'Joseon', reign: '1400~1418', roleType: 'drifter_king', kingName: 'Taejong',
      cities: ['hanyang', 'gaeseong'], disguiseJob: 'Spadaccino dal sangue di ferro · stratega dietro le quinte', trueJob: 'Taejong, 3º re di Joseon',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: 'Autorità Reale dal Sangue di Ferro', desc: 'Soppressione di ribelli e clan potenti +40%, efficienza della riscossione delle tasse +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: 'Uno stratega dallo sguardo gelido beve in una taverna vicino a Seonjukgyo a Gaeseong o a Hanyang.',
      rumor: 'In una taverna di Gaeseong, un uomo che recitava «Che importa di qua o di là» ha gelato tre funzionari corrotti con una sola parola.',
      quote: 'Mi prenderò tutta l\'infamia e il sangue. A te basta aprire un\'era di pace!',
      cutsceneLine: 'Yi Bang-won, il re dal sangue di ferro che da solo portò il peso di una corona insanguinata, apre gli occhi.',
      bio: '3º re che, con due Lotte dei Principi, abolì gli eserciti privati, istituì il governo diretto dei Sei Ministeri e il sistema hopae, stabilendo l\'ossatura di 500 anni di governo Joseon.',
      chron: [[1400, 'Sale al trono come 3º re di Joseon'], [1401, 'Installa il tamburo delle petizioni Sinmungo'], [1413, 'Attua il sistema di targhette d\'identità hopae'], [1418, 'Abdica a favore di Sejong']]
    },
    {
      id: 'sejong', n: 'Sejong il Grande', realName: 'Yi Do', hj: '世宗大王', title: 'Re Saggio dell\'Oriente',
      era: 'Joseon', reign: '1418~1450', roleType: 'drifter_king', kingName: 'Sejong',
      cities: ['hanyang'], disguiseJob: 'Grande studioso confuciano in ritiro nella Sala dei Saggi', trueJob: 'Sejong, 4º re di Joseon',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: 'Sala dei Saggi e Hunminjeongeum', desc: 'Velocità di ricerca in tutti i campi +40%, istruzione e umore popolare delle città aumentano ogni mese' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: 'Un mite grande studioso ricerca nuove lettere e strumenti astronomici nell\'accademia e nei laboratori di Hanyang.',
      rumor: 'Si dice che uno straordinario studioso dell\'accademia di Hanyang discuta di scienza tutta la notte alla pari persino con un artigiano nato schiavo.',
      quote: 'Non importa da dove venga la tua conoscenza. Se può salvare persone affamate e analfabete, lavoriamo insieme.',
      cutsceneLine: 'Sotto le lampade mai spente della Sala dei Saggi sorride il re saggio che aprì la luce delle ventotto lettere.',
      bio: '4º re che guidò la più grande età dell\'oro di Joseon con la creazione dell\'Hunminjeongeum, innovazioni scientifiche come il pluviometro e l\'orologio ad acqua, e i Quattro Distretti e le Sei Guarnigioni. Debole nelle armi ma impareggiabile per intelletto, fascino, artigianato e commercio.',
      chron: [[1418, 'Sale al trono come 4º re'], [1434, 'Completa l\'orologio ad acqua Jagyeongnu e i caratteri mobili Gabinja'], [1443, 'Crea l\'Hunminjeongeum'], [1446, 'Promulga l\'Hunminjeongeum']]
    },
    {
      id: 'munjong', n: 'Munjong', realName: 'Yi Hyang', hj: '文宗', title: 'Progettista dell\'Hwacha',
      era: 'Joseon', reign: '1450~1452', roleType: 'drifter_king', kingName: 'Munjong',
      cities: ['hanyang'], disguiseJob: 'Artigiano progettista di hwacha di Hanyang', trueJob: 'Munjong, 5º re di Joseon',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: 'L\'Hwacha di Munjong', desc: 'Efficienza di lavorazione dei laboratori +35%, potenza di cannoni e hwacha +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: 'Un delicato artigiano tossisce mentre disegna i piani dell\'hwacha in un laboratorio di Hanyang.',
      rumor: 'In un laboratorio di Hanyang c\'è uno studioso malaticcio che progetta un carro che scaglia cento frecce in una volta.',
      quote: 'Finché il mio corpo me lo permette, progetterò uno scudo per proteggere il popolo e mio figlio.',
      cutsceneLine: 'Sopra un piano di hwacha finemente disegnato risplende l\'intelletto del 5º re, breve ma brillante.',
      bio: 'Primogenito di Sejong, geniale monarca che guidò lo sviluppo del pluviometro e dell\'hwacha di Munjong e compilò il Dongguk Byeonggam, ma morì giovane per la salute fragile.',
      chron: [[1442, 'Guida l\'invenzione del pluviometro da principe ereditario'], [1450, 'Sale al trono come 5º re'], [1451, 'Costruisce l\'hwacha e completa la Storia di Goryeo']]
    },
    {
      id: 'danjong', n: 'Danjong', realName: 'Yi Hong-wi', hj: '端宗', title: 'Re Bambino Sfortunato',
      era: 'Joseon', reign: '1452~1455', roleType: 'prince', kingName: 'Danjong',
      cities: ['wonju'], disguiseJob: 'Giovane studioso di Cheongnyeongpo', trueJob: 'Danjong, 6º re di Joseon',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: 'Anima Pura di Cheongnyeongpo', desc: 'Recupero dell\'umore popolare +50%, lealtà dei seguaci +3 al mese, previene le ribellioni' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: 'Nelle notti di luna un ragazzo studioso suona il flauto e recita poesie sul cuculo sulla riva del fiume a Wonju.',
      rumor: 'Sulla riva di Wonju un giovane signore di circa diciassette anni recita poesie struggenti, e chiunque le ascolti piange.',
      quote: 'Questa volta non sarò il burattino di nessuno e vivrò con fierezza accanto al popolo.',
      cutsceneLine: 'Dalla nebbia lunare di Cheongnyeongpo esce il re ragazzo dagli occhi limpidi.',
      bio: '6º re, salito al trono a dodici anni, che perse il trono a favore dello zio Sejo nel Colpo di Stato Gyeyu e a diciassette anni ricevette il veleno a Yeongwol.',
      chron: [[1452, 'Sale al trono a 12 anni come 6º re'], [1453, 'Colpo di Stato Gyeyu'], [1455, 'Lascia il trono come re emerito'], [1457, 'Giustiziato con il veleno a Cheongnyeongpo, Yeongwol']]
    },
    {
      id: 'sejo', n: 'Sejo', realName: 'Yi Yu', hj: '世祖', title: 'Gran Principe Suyang · Re dal Pugno di Ferro',
      era: 'Joseon', reign: '1455~1468', roleType: 'drifter_king', kingName: 'Sejo',
      cities: ['chungju', 'hanyang'], disguiseJob: 'Guerriero in pellegrinaggio ai templi', trueJob: 'Sejo, 7º re di Joseon',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: 'Legge Jikjeon e Governo Diretto', desc: 'Velocità di addestramento militare e coscrizione +25%, governo centrale più forte' },
      synergy: ['danjong'], unlockFr: 30,
      hint: 'Un guerriero imponente si sposta tra i templi di montagna e le taverne di Chungju, riordinando testi militari.',
      rumor: 'Un uomo coperto di cicatrici alloggia in un tempio di montagna di Chungju, eppure emana l\'aria di chi potrebbe comandare decine di generali.',
      quote: 'Ho forse la faccia di un re? ...No, per ora costruirò semplicemente con voi legge e disciplina militare.',
      cutsceneLine: 'Il Gran Principe Suyang, che stette sulla tempesta di sangue di Gyeyu, appare portando pesante pentimento e ambizione.',
      bio: '7º re che prese il trono con il Colpo di Stato Gyeyu e costruì un forte potere reale ripristinando il governo diretto dei Sei Ministeri, promulgando la Legge Jikjeon e avviando il Gyeongguk Daejeon.',
      chron: [[1453, 'Colpo di Stato Gyeyu'], [1455, 'Sale al trono come 7º re'], [1460, 'Inizia la compilazione del Gyeongguk Daejeon'], [1467, 'Sopprime la rivolta di Yi Si-ae']]
    },
    {
      id: 'yejong', n: 'Yejong', realName: 'Yi Hwang', hj: '睿宗', title: 'Giovane Re dei Quattordici Mesi',
      era: 'Joseon', reign: '1468~1469', roleType: 'drifter_king', kingName: 'Yejong',
      cities: ['hanyang'], disguiseJob: 'Correttore del codice di leggi di Hanyang', trueJob: 'Yejong, 8º re di Joseon',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: 'Riforma del Codice di Leggi', desc: 'Costo di mantenimento di sicurezza e ordine in città -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: 'Un giovane studioso rivede tutta la notte gli articoli del Gyeongguk Daejeon in un\'accademia di Hanyang.',
      rumor: 'Nell\'accademia di Hanyang c\'è un giovane funzionario che si tormenta tutta la notte sul caso del generale Nam I mentre rivede il codice di leggi.',
      quote: 'Raddrizzerò le macchie del mio breve regno e non lascerò che nessun suddito leale subisca torto.',
      cutsceneLine: 'Voltando l\'ultima pagina del Gyeongguk Daejeon, il giovane 8º re rafforza la propria determinazione.',
      bio: '8º re che morì a vent\'anni dopo soli quattordici mesi sul trono, con il Gyeongguk Daejeon quasi completo.',
      chron: [[1468, 'Sale al trono come 8º re'], [1469, 'Muore poco prima del completamento del Gyeongguk Daejeon']]
    },
    {
      id: 'seongjong', n: 'Seongjong', realName: 'Yi Hyeol', hj: '成宗', title: 'Completatore del Gyeongguk Daejeon',
      era: 'Joseon', reign: '1469~1494', roleType: 'drifter_king', kingName: 'Seongjong',
      cities: ['hanyang'], disguiseJob: 'Grande studioso dell\'Hongmungwan', trueJob: 'Seongjong, 9º re di Joseon',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: 'Promulgazione del Gyeongguk Daejeon', desc: 'Efficienza dello sviluppo interno in tutte le città +25%, l\'istruzione cresce' },
      synergy: [], unlockFr: 25,
      hint: 'Un ordinato studioso discute di codici di leggi e stampa nell\'accademia e nello yamen di Hanyang.',
      rumor: 'Un giovane grande studioso versato in legge e dottrina è apparso vicino all\'Hongmungwan a Hanyang.',
      quote: 'Solo quando la legge sta dritta e gli studiosi dicono la verità una nazione dura cent\'anni.',
      cutsceneLine: 'Con in mano il Gyeongguk Daejeon, la spina dorsale del governo di Joseon, avanza il saggio re del consolidamento.',
      bio: '9º re che promulgò infine il Gyeongguk Daejeon e completò le istituzioni e la cultura di Joseon fondando l\'Hongmungwan e impiegando i Sarim.',
      chron: [[1469, 'Sale al trono come 9º re'], [1485, 'Promulgazione definitiva del Gyeongguk Daejeon']]
    },
    {
      id: 'yeonsan', n: 'Yeonsangun', realName: 'Yi Yung', hj: '燕山君', title: 'Folle Bohémien',
      era: 'Joseon', reign: '1494~1506', roleType: 'drifter_king', kingName: 'Yeonsangun',
      cities: ['ganghwa'], disguiseJob: 'Folle bohémien dell\'isola di Ganghwa', trueJob: 'Yeonsangun, 10º re di Joseon',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: 'Baldoria Proibita', desc: 'Entrate di teatro e cultura +40%, bonus di intimidazione della malavita' },
      synergy: [], unlockFr: 30,
      hint: 'Un uomo inclina una coppa di vino rosso e recita poesie appassionate in una taverna dell\'isola di Ganghwa.',
      rumor: 'In una taverna di Ganghwa c\'è un giovane signore che scrive poesie sorprendenti ma rovescia il tavolo quando gli gira male.',
      quote: 'Ho reso nemico il mondo intero cercando di vendicare le lacrime di sangue di mia madre... Non mi abbandonerai?',
      cutsceneLine: 'Tra petali rossi che si spargono e versi folli, il tragico tiranno si rivela.',
      bio: '10º re, deposto nella Restaurazione di Jungjong dopo le purghe Muo e Gapja e la sua tirannia. Dotato nell\'arte e nella poesia, impazzì per le ferite profonde.',
      chron: [[1494, 'Sale al trono come 10º re'], [1498, 'Purga dei Letterati Muo'], [1504, 'Purga dei Letterati Gapja'], [1506, 'Deposto nella Restaurazione di Jungjong']]
    },
    {
      id: 'jungjong', n: 'Jungjong', realName: 'Yi Yeok', hj: '中宗', title: 'Re Riformatore Tormentato',
      era: 'Joseon', reign: '1506~1544', roleType: 'drifter_king', kingName: 'Jungjong',
      cities: ['hanyang'], disguiseJob: 'Funzionario moderato di Hanyang', trueJob: 'Jungjong, 11º re di Joseon',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: 'Raccomandazione Hyeollyanggwa', desc: 'Comparsa di talenti eccezionali e successo del reclutamento in taverne e città +20%' },
      synergy: [], unlockFr: 25,
      hint: 'Uno studioso di mezza età, tormentato tra riforma e stabilità, sta davanti allo yamen di Hanyang.',
      rumor: 'A Hanyang c\'è un nobile cauto che rimpiange le riforme di Jo Gwang-jo e cerca talenti.',
      quote: 'La riforma radicale attira il sangue; la compiacenza attira la corruzione. Sai trovare l\'equilibrio?',
      cutsceneLine: 'Attraverso le turbolenze degli Hungu e dei Sarim si avvicina l\'11º re che cercò la via di mezzo.',
      bio: '11º re, salito al trono con la Restaurazione di Jungjong, che tentò riforme con Jo Gwang-jo come l\'Hyeollyanggwa e l\'abolizione del Sogyeokseo.',
      chron: [[1506, 'Sale al trono con la Restaurazione di Jungjong'], [1519, 'Purga dei Letterati Gimyo']]
    },
    {
      id: 'injong', n: 'Injong', realName: 'Yi Ho', hj: '仁宗', title: 'Otto Mesi di Primavera',
      era: 'Joseon', reign: '1544~1545', roleType: 'drifter_king', kingName: 'Injong',
      cities: ['hanyang'], disguiseJob: 'Studioso devoto di una farmacia di Hanyang', trueJob: 'Injong, 12º re di Joseon',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: 'Benevola Brezza di Primavera', desc: 'Effetto igienico di cliniche e farmacie +40%, ripresa dell\'umore popolare più naturale' },
      synergy: [], unlockFr: 25,
      hint: 'Un gentile studioso paga le medicine dei pazienti poveri in una farmacia di Hanyang.',
      rumor: 'In una farmacia di Hanyang c\'è uno studioso angelico che, pur fragile lui stesso, paga tutti i conti delle medicine dei poveri.',
      quote: 'La primavera durata solo otto mesi — ora desidero allungarla a lungo, insieme a te.',
      cutsceneLine: 'Con una tiepida brezza primaverile sorride il benevolo 12º re che amò il popolo.',
      bio: '12º re, gentile e profondamente devoto, che suscitò grandi speranze tra i Sarim ma morì dopo soli otto mesi sul trono.',
      chron: [[1544, 'Sale al trono come 12º re'], [1545, 'Muore dopo otto mesi sul trono']]
    },
    {
      id: 'myeongjong', n: 'Myeongjong', realName: 'Yi Hwan', hj: '明宗', title: 'Re nella Tempesta',
      era: 'Joseon', reign: '1545~1567', roleType: 'drifter_king', kingName: 'Myeongjong',
      cities: ['haeju'], disguiseJob: 'Ispettore segreto della provincia di Hwanghae', trueJob: 'Myeongjong, 13º re di Joseon',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: 'Purga di Sicurezza di Hwanghae', desc: 'Meno ladri e banditi, effetto degli investimenti nella sicurezza +30%' },
      synergy: [], unlockFr: 25,
      hint: 'Un giovane studioso annota in segreto i lamenti del popolo al mercato di Haeju.',
      rumor: 'A Haeju è apparso uno studioso meticoloso che indaga sulle voci riguardo a Im Kkeok-jeong e cerca nei registri dei funzionari corrotti.',
      quote: 'Finalmente libero dall\'ombra dei parenti di mia madre, vedo infine con i miei occhi le lacrime del popolo.',
      cutsceneLine: 'Scrollandosi di dosso l\'ombra della reggenza, avanza il 13º re che si è rimesso in piedi da solo.',
      bio: '13º re che cercò il governo personale in tempi turbolenti: la reggenza della regina Munjeong, la Purga di Eulsa e la rivolta di Im Kkeok-jeong.',
      chron: [[1545, 'Sale al trono come 13º re; Purga dei Letterati Eulsa'], [1555, 'Incursione giapponese Eulmyo; il Consiglio di Difesa dei Confini diventa permanente'], [1559, 'Rivolta di Im Kkeok-jeong']]
    },
    {
      id: 'seonjo', n: 'Seonjo', realName: 'Yi Yeon', hj: '宣祖', title: 'Cacciatore di Talenti di un\'Epoca Turbolenta',
      era: 'Joseon', reign: '1567~1608', roleType: 'drifter_king', kingName: 'Seonjo',
      cities: ['uiju', 'hanyang'], disguiseJob: 'Studioso rifugiato di Uiju', trueJob: 'Seonjo, 14º re di Joseon',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: 'Occhio per i Talenti', desc: 'Costo e difficoltà del reclutamento di talenti -25%, efficienza degli inviati diplomatici +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: 'Un sensibile studioso guarda con ansia a sud dal guado di Uiju.',
      rumor: 'In una taverna di Uiju c\'è un nobile che sa scorgere il talento di una persona come un fantasma, ma è pieno di sospetti.',
      quote: 'Questa volta non fuggirò a Uiju. Se guidi tu, raccoglierò per te i talenti del regno.',
      cutsceneLine: 'Dalla nebbia dell\'Amnok alza il capo il 14º re che raccolse i talenti di un\'epoca turbolenta.',
      bio: 'Primo re di linea collaterale, scelse i migliori talenti dell\'epoca come Yi Sun-sin, Ryu Seong-ryong e Heo Jun, ma dovette sopportare la guerra Imjin e le lotte di fazione.',
      chron: [[1567, 'Sale al trono come 14º re'], [1592, 'Scoppia la guerra Imjin; fuga a Uiju'], [1598, 'Fine delle invasioni giapponesi']]
    },
    {
      id: 'gwanghae', n: 'Gwanghaegun', realName: 'Yi Hon', hj: '光海君', title: 'Diplomatico Neutrale Pragmatico',
      era: 'Joseon', reign: '1608~1623', roleType: 'drifter_king', kingName: 'Gwanghaegun',
      cities: ['jeju', 'ganghwa'], disguiseJob: 'Diplomatico in esilio a Jeju', trueJob: 'Gwanghaegun, 15º re di Joseon',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: 'Diplomazia Neutrale Pragmatica', desc: 'Costo della diplomazia -30%, entrate commerciali della Legge Daedong +25%, velocità di ripresa postbellica x2' },
      synergy: [], unlockFr: 30,
      hint: 'Un acuto esiliato in un porto di Jeju discute della situazione di Ming, Later Jin e Giappone al di là del mare.',
      rumor: 'Un eccentrico esiliato a Jeju vede subito attraverso il piano per salvare la nazione tra Ming e Later Jin.',
      quote: 'I principi riempiono forse la pancia del popolo? La sopravvivenza stessa è la più grande causa!',
      cutsceneLine: 'Di fronte al vento rude del mare di Jeju, il re pragmatico in anticipo sui tempi lampeggia con gli occhi.',
      bio: '15º re che ricostruì Joseon dopo la guerra con la Legge Daedong, il Dongui Bogam e la diplomazia neutrale tra Ming e Later Jin, ma fu deposto nella Restaurazione di Injo.',
      chron: [[1608, 'Sale al trono come 15º re; Legge Daedong promulgata a Gyeonggi'], [1613, 'Pubblica il Dongui Bogam'], [1619, 'Invia le truppe di Gang Hong-rip; diplomazia neutrale'], [1623, 'Deposto nella Restaurazione di Injo']]
    },
    {
      id: 'injo', n: 'Injo', realName: 'Yi Jong', hj: '仁祖', title: 'Angoscia di Namhansanseong',
      era: 'Joseon', reign: '1623~1649', roleType: 'drifter_king', kingName: 'Injo',
      cities: ['ganghwa', 'hanyang'], disguiseJob: 'Studioso di ronda a Namhansanseong', trueJob: 'Injo, 16º re di Joseon',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: 'Editto di Riparazione delle Mura', desc: 'Costo di costruzione e riparazione delle mura -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: 'Un nobile profondamente turbato cammina sulle mura dell\'isola di Ganghwa, guardando verso nord.',
      rumor: 'A Ganghwa c\'è un nobile che ispeziona le mura, dicendo che non subirà mai più la vergogna di Samjeondo.',
      quote: 'Forse Sohyeon aveva ragione... Questa volta, ti prego, aiutami a costruire la forza per proteggere la nazione.',
      cutsceneLine: 'Trafiggendo il gelo di Namhansanseong coperta di neve, il 16º re rafforza ancora la propria determinazione.',
      bio: '16º re, salito al trono con la Restaurazione di Injo, che sopportò la rivolta di Yi Gwal e le invasioni Jeongmyo e Byeongja.',
      chron: [[1623, 'Sale al trono con la Restaurazione di Injo'], [1627, 'Invasione manciù Jeongmyo'], [1636, 'Invasione Qing Byeongja']]
    },
    {
      id: 'hyojong', n: 'Hyojong', realName: 'Yi Ho', hj: '孝宗', title: 'Re Moschettiere della Spedizione al Nord',
      era: 'Joseon', reign: '1649~1659', roleType: 'drifter_king', kingName: 'Hyojong',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Istruttore di moschetti dell\'Eoyeongcheong', trueJob: 'Hyojong, 17º re di Joseon',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: 'Esercito del Nord dell\'Eoyeongcheong', desc: 'Potenza di fuoco di unità con archibugi e fucili +25%, morale della spedizione al nord in aumento' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: 'Un robusto istruttore addestra moschettieri scelti nella caserma e nelle taverne di Pyongyang.',
      rumor: 'A Pyongyang c\'è un robusto ufficiale che insegna il tiro con il moschetto come un demone. Dicono che non veda l\'ora di colpire il nord.',
      quote: 'Non ho dimenticato il dolore di Shenyang! Riprendiamoci lo spirito del nord con moschettieri scelti!',
      cutsceneLine: 'Oltre il campo di addestramento denso di fumo di polvere, il 17º re che sogna la spedizione al nord impartisce ordini.',
      bio: '17º re che superò il dolore degli anni da ostaggio a Shenyang, potenziò l\'Eoyeongcheong per preparare una spedizione al nord e vinse le spedizioni contro i russi.',
      chron: [[1649, 'Sale al trono come 17º re'], [1654, 'Vittoria nella 1ª spedizione contro i russi'], [1658, 'Vittoria nella 2ª spedizione contro i russi']]
    },
    {
      id: 'hyeonjong', n: 'Hyeonjong', realName: 'Yi Yeon', hj: '顯宗', title: 'Re del Soccorso nella Carestia',
      era: 'Joseon', reign: '1659~1674', roleType: 'drifter_king', kingName: 'Hyeonjong',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Funzionario dei soccorsi della Carestia Gyeongsin', trueJob: 'Hyeonjong, 18º re di Joseon',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: 'Soccorso Jinhyulcheong', desc: 'Danni di siccità e carestia -50%, velocità di ripresa di agricoltura e popolazione x2' },
      synergy: [], unlockFr: 25,
      hint: 'Un funzionario distribuisce grano agli affamati nei mercati di Hanyang o Cheongju.',
      rumor: 'Al mercato di Cheongju c\'è un gentile funzionario dei soccorsi che ha aperto i granai per sfamare gli affamati.',
      quote: 'Se il popolo muore di fame, a cosa serve la disputa sui riti del lutto! Piantiamo prima le colture per la carestia.',
      cutsceneLine: 'Si avvicina il 18º re che condivise il grano come dolce pioggia sui campi aridi.',
      bio: '18º re che si adoperò per soccorrere il popolo ed estendere la Legge Daedong tra le dispute Yesong e il peggior disastro di Joseon, la Carestia Gyeongsin.',
      chron: [[1659, 'Sale al trono come 18º re'], [1670, 'Dirige i soccorsi nella Carestia Gyeongsin']]
    },
    {
      id: 'sukjong', n: 'Sukjong', realName: 'Yi Sun', hj: '肅宗', title: 'Giocatore del Sangpyeong Tongbo',
      era: 'Joseon', reign: '1674~1720', roleType: 'drifter_king', kingName: 'Sukjong',
      cities: ['dongnae', 'hanyang'], disguiseJob: 'Cambiavalute di Sangpyeong Tongbo', trueJob: 'Sukjong, 19º re di Joseon',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: 'Circolazione del Sangpyeong Tongbo', desc: 'Entrate di tutti i negozi e mercati +30%, margine commerciale +20%' },
      synergy: [], unlockFr: 30,
      hint: 'Un grande mercante discute della circolazione delle monete e della difesa di Ulleungdo nei mercati di Dongnae e Hanyang.',
      rumor: 'Al mercato di Dongnae è apparso un grande mercante che con un solo filo di Sangpyeong Tongbo muove i prezzi delle otto province.',
      quote: 'Il denaro deve scorrere perché la nazione viva, e le pietre di confine devono stare in piedi perché il territorio sia mantenuto!',
      cutsceneLine: 'Con il limpido tintinnio delle monete Sangpyeong Tongbo avanza il 19º re dal forte potere reale.',
      bio: '19º re che esercitò un forte potere reale tra i cambi di fazione, fece circolare il Sangpyeong Tongbo in tutto il paese, eresse la stele di confine del Baekdusan e sostenne la difesa di Ulleungdo di An Yong-bok.',
      chron: [[1674, 'Sale al trono come 19º re'], [1678, 'Circolazione nazionale del Sangpyeong Tongbo'], [1712, 'Erige la stele di confine del Baekdusan']]
    },
    {
      id: 'gyeongjong', n: 'Gyeongjong', realName: 'Yi Yun', hj: '景宗', title: 'Mite Re Calligrafo',
      era: 'Joseon', reign: '1720~1724', roleType: 'drifter_king', kingName: 'Gyeongjong',
      cities: ['hanyang'], disguiseJob: 'Calligrafo della farmacia di Hanyang', trueJob: 'Gyeongjong, 20º re di Joseon',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: 'Mite Governo della Virtù', desc: 'Allenta i conflitti tra i seguaci, entrate dei laboratori di cultura e calligrafia +25%' },
      synergy: [], unlockFr: 25,
      hint: 'Un mite studioso scrive in silenzio calligrafia accanto a una farmacia di Hanyang.',
      rumor: 'Uno studioso alloggia nella farmacia di Hanyang; fragile di corpo, ma la sua scrittura e il suo carattere sono limpidi come giada.',
      quote: 'Invece della lama della lotta di fazione, vorrei lenire i cuori con una calda dose di medicina e calligrafia.',
      cutsceneLine: 'Con il quieto profumo dell\'inchiostro ti saluta il 20º re che mantenne la sua mitezza tra le turbolenze.',
      bio: '20º re, figlio di Jang Hui-bin, che mantenne una natura mite nonostante la salute fragile e il vortice della Purga Sinim.',
      chron: [[1720, 'Sale al trono come 20º re'], [1724, 'Muore']]
    },
    {
      id: 'yeongjo', n: 'Yeongjo', realName: 'Yi Geum', hj: '英祖', title: 'Vecchio Re di Tangpyeong e Gyunyeok',
      era: 'Joseon', reign: '1724~1776', roleType: 'drifter_king', kingName: 'Yeongjo',
      cities: ['hanyang'], disguiseJob: 'Sovrintendente al dragaggio del Cheonggyecheon', trueJob: 'Yeongjo, 21º re di Joseon',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: 'Politica Tangpyeong · Legge Gyunyeok', desc: 'Costo di opere civili, strade e fognature -35%, gettito fiscale stabile e umore popolare più alto' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: 'Un meticoloso vecchio ispeziona di persona il canale del Cheonggyecheon a Hanyang e incalza i lavoratori.',
      rumor: 'Presso il ruscello di Hanyang c\'è un vecchio sovrintendente che tuona che la tassa sul tessuto militare va dimezzata e i canali ripuliti.',
      quote: 'Ho regnato 52 anni e ho nutrito il popolo... eppure a mio figlio Seon non ho saputo essere padre.',
      cutsceneLine: 'Sul nuovo canale del Cheonggyecheon sta, appoggiato al bastone, Yeongjo, il re restauratore dal regno più lungo di Joseon.',
      bio: '21º re che regnò 52 anni e guidò la rinascita di Joseon con la politica Tangpyeong, la Legge Gyunyeok e il dragaggio del Cheonggyecheon, ma lasciò la tragedia del Principe Ereditario Sado.',
      chron: [[1724, 'Sale al trono come 21º re'], [1750, 'Promulga la Legge Gyunyeok'], [1760, 'Completa il dragaggio del Cheonggyecheon']]
    },
    {
      id: 'jeongjo', n: 'Jeongjo', realName: 'Yi San', hj: '正祖', title: 'Re Riformatore · Architetto di Hwaseong',
      era: 'Joseon', reign: '1776~1800', roleType: 'drifter_king', kingName: 'Jeongjo',
      cities: ['suwon', 'hanyang'], disguiseJob: 'Maestro costruttore di Suwon Hwaseong · studioso del Gyujanggak', trueJob: 'Jeongjo, 22º re di Joseon',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: 'Sinhae Tonggong · Costruzione di Hwaseong', desc: 'Costo di costruzione -25%, entrate commerciali +25%, precisione e potenza degli arcieri +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: 'Un dignitoso maestro costruttore stende i piani della gru e controlla le corde degli archi nel cantiere della fortezza di Suwon.',
      rumor: 'A Suwon è apparso uno strano maestro costruttore che vuole costruire la fortezza con una gru e aprire il libero commercio ai mercanti.',
      quote: 'Sono il figlio del Principe Ereditario Sado! Aprirò la nuova alba di Joseon con la capacità, non con la nascita!',
      cutsceneLine: 'Sulle grandiose mura di Suwon Hwaseong risuona la voce risoluta del re riformatore Jeongjo.',
      bio: '22º re che guidò il rinascimento del tardo Joseon fondando il Gyujanggak, promulgando il Sinhae Tonggong, costruendo Suwon Hwaseong e creando il Jangyongyeong. Versato nel commercio, nell\'artigianato e nel sapere.',
      chron: [[1776, 'Sale al trono come 22º re; fonda il Gyujanggak'], [1791, 'Promulga il Sinhae Tonggong'], [1796, 'Completa Suwon Hwaseong']]
    },
    {
      id: 'sunjo', n: 'Sunjo', realName: 'Yi Gong', hj: '純祖', title: 'Re che Liberò gli Schiavi Pubblici',
      era: 'Joseon', reign: '1800~1834', roleType: 'drifter_king', kingName: 'Sunjo',
      cities: ['jeongju', 'hanyang'], disguiseJob: 'Studioso cronista della riforma', trueJob: 'Sunjo, 23º re di Joseon',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: 'Emancipazione degli Schiavi Pubblici', desc: 'Crescita naturale della popolazione cittadina +30%, redditi da lavoro più alti' },
      synergy: [], unlockFr: 25,
      hint: 'Un giovane studioso a Jeongju e Hanyang deplora la discriminazione contro il nord-ovest e il governo dei clan imparentati.',
      rumor: 'Al mercato di Jeongju c\'è un giovane studioso che brucia i registri degli schiavi pubblici e grida l\'uguaglianza di tutti gli uomini.',
      quote: 'Il dolore di non aver spezzato il muro dei clan imparentati — questa volta desidero risolverlo con la tua forza.',
      cutsceneLine: 'Oltre le ceneri dei registri degli schiavi in fiamme, il 23º re guarda a una nuova era.',
      bio: '23º re che liberò 66.000 schiavi pubblici ma soffrì sotto il governo dei clan imparentati dei Kim di Andong e la rivolta di Hong Gyeong-rae.',
      chron: [[1800, 'Sale al trono come 23º re'], [1801, 'Emancipazione degli Schiavi Pubblici'], [1811, 'Rivolta di Hong Gyeong-rae']]
    },
    {
      id: 'heonjong', n: 'Heonjong', realName: 'Yi Hwan', hj: '憲宗', title: 'Re Amante dell\'Arte di Nakseonjae',
      era: 'Joseon', reign: '1834~1849', roleType: 'drifter_king', kingName: 'Heonjong',
      cities: ['hanyang'], disguiseJob: 'Collezionista di libri di Nakseonjae', trueJob: 'Heonjong, 24º re di Joseon',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: 'Biblioteca di Nakseonjae', desc: 'Costo di ricerca di libri, stampa e cultura -30%' },
      synergy: [], unlockFr: 25,
      hint: 'Un ordinato giovane studioso raccoglie libri rari e dipinti in una libreria di Hanyang.',
      rumor: 'Un giovane signore dall\'occhio acuto che valuta a colpo d\'occhio rari libri antichi passa spesso in una libreria di Hanyang.',
      quote: 'Anche all\'ombra del governo dei parenti, non ho mai lasciato spegnere la scintilla dei libri e dell\'arte.',
      cutsceneLine: 'Tra il profumo dei vecchi libri di Nakseonjae sorride il giovane 24º re amante dell\'arte.',
      bio: '24º re, salito al trono a otto anni, che mostrò profonda maestria nella calligrafia, nella pittura e nel sapere nonostante il governo dei parenti.',
      chron: [[1834, 'Sale al trono a 8 anni come 24º re'], [1847, 'Costruisce Nakseonjae a Changdeokgung']]
    },
    {
      id: 'cheoljong', n: 'Cheoljong', realName: 'Yi Byeon', hj: '哲宗', title: 'Scapolo di Ganghwa',
      era: 'Joseon', reign: '1849~1863', roleType: 'drifter_king', kingName: 'Cheoljong',
      cities: ['ganghwa'], disguiseJob: 'Boscaiolo · contadino di Ganghwa', trueJob: 'Cheoljong, 25º re di Joseon',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: 'Aratro dello Scapolo di Ganghwa', desc: 'Produzione agricola +30%, bonus per la risoluzione pacifica delle rivolte contadine' },
      synergy: [], unlockFr: 25,
      hint: 'Un giovane contadino ara e taglia legna senza pretese nei campi dell\'isola di Ganghwa.',
      rumor: 'A Ganghwa c\'è un giovane bravo nell\'agricoltura e nella falegnameria, che si dice abbia sangue reale.',
      quote: 'Anche da re, l\'odore della terra e il sudore del popolo sono ciò che mi mette più a mio agio. Rilanciamo prima l\'agricoltura!',
      cutsceneLine: 'Con l\'odore terroso dei campi di Ganghwa, l\'amico del popolo, lo Scapolo di Ganghwa, si carica l\'aratro in spalla.',
      bio: '25º re che coltivò la terra a Ganghwa fino a diventare re a diciannove anni e comprese le difficoltà del popolo più a fondo di chiunque altro.',
      chron: [[1849, 'Sale al trono come 25º re'], [1862, 'Rivolta contadina Imsul; istituito l\'Ufficio per la Rettifica delle Tre Amministrazioni']]
    },
    {
      id: 'gojong', n: 'Gojong', realName: 'Yi Myeong-bok', hj: '高宗', title: 'Imperatore Gwangmu dell\'Impero Coreano',
      era: 'Joseon', reign: '1863~1907', roleType: 'drifter_king', kingName: 'Gojong',
      cities: ['hanyang'], disguiseJob: 'Diplomatico modernizzatore · riformatore Gwangmu', trueJob: 'Gojong, Primo Imperatore dell\'Impero Coreano',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: 'Riforma Gwangmu · Modernizzazione', desc: 'Costo di costruzione di elettricità, ferrovie e strutture moderne -30%, negoziazione diplomatica +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: 'Un riformatore di mezza età a Hanyang esamina tram, elettricità e documenti diplomatici moderni.',
      rumor: 'Al mercato di Hanyang c\'è un ministro che sostiene di portare le luci elettriche e le ferrovie occidentali e costruire un impero indipendente.',
      quote: 'Questa volta non mi lascerò spingere dalle grandi potenze; con le nostre mani costruiremo un orgoglioso impero moderno!',
      cutsceneLine: 'Con l\'orlo della veste di drago dorato dell\'Impero Coreano, l\'Imperatore Gwangmu Gojong apre una nuova era.',
      bio: '26º re e primo imperatore, che proclamò l\'Impero Coreano tra le ingerenze straniere e lottò per mantenere l\'indipendenza con la Riforma Gwangmu, le strutture moderne e gli inviati segreti all\'Aia.',
      chron: [[1863, 'Sale al trono come 26º re'], [1897, 'Proclama l\'Impero Coreano; Riforma Gwangmu'], [1907, 'Invia inviati segreti all\'Aia; costretto ad abdicare']]
    },
    {
      id: 'sunjong', n: 'Sunjong', realName: 'Yi Cheok', hj: '純宗', title: 'Ultimo Imperatore dell\'Impero Coreano',
      era: 'Joseon', reign: '1907~1910', roleType: 'drifter_king', kingName: 'Sunjong',
      cities: ['hanyang'], disguiseJob: 'Ultimo cronista di Changdeokgung', trueJob: 'Sunjong, 2º Imperatore dell\'Impero Coreano',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: 'Sigillo che Inverte la Storia', desc: 'Umore popolare e volontà di indipendenza +35% nelle crisi nazionali, bonus a istruzione e cultura' },
      synergy: ['gojong'], unlockFr: 25,
      hint: 'Una figura silenziosa presso Changdeokgung a Hanyang tiene registri per preservare la storia di Joseon.',
      rumor: 'In una libreria di Hanyang c\'è un ospite nobile che arrossa gli occhi dicendo di voler vedere una nuova storia in cui la nazione non vada perduta.',
      quote: 'In questo luogo dove ho riaperto gli occhi... ti prego, che sia un Joseon la cui sovranità non venga mai tolta.',
      cutsceneLine: 'La luce dell\'ultimo sigillo reale corre indietro nel tempo, illuminando un nuovo Joseon che non sarà portato via.',
      bio: 'Ultimo imperatore dell\'Impero Coreano, che soffrì il dolore di una nazione perduta, ora risorto al crocevia del tempo per diventare testimone di una nuova storia.',
      chron: [[1907, 'Sale al trono come 2º imperatore dell\'Impero Coreano'], [1910, 'Umiliazione Nazionale del 1910']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: 'Kim Man-deok', realName: 'Kim Man-deok', hj: '金萬德', title: 'Grande Mercante dei Soccorsi di Jeju',
      era: 'Joseon', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: 'Kim Man-deok',
      cities: ['jeju', 'hanyang'], disguiseJob: 'Intermediaria di locanda di Jeju (donna mercante)', trueJob: 'Più grande mercante di Joseon',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: 'Mercante dei Soccorsi di Jeju', desc: 'Entrate di commercio e negozi +40%, l\'umore popolare schizza in carestia' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Una grande donna mercante in un porto di Jeju apre i suoi granai per sfamare il popolo.',
      rumor: 'La fama di Kim Man-deok, la donna mercante di Jeju che spese tutta la sua fortuna per salvare gli affamati, è arrivata persino a Hanyang.',
      quote: 'La ricchezza non serve ad accumulare; brilla solo quando salva gli affamati.',
      cutsceneLine: 'Oltre il vento marino di Jeju sorride la grande mercante che tenne il commercio del regno e salvò il popolo.',
      bio: 'Donna mercante di Jeju che, durante la grande carestia di Jeju del 1795, spese tutta la sua fortuna per comprare riso dalla terraferma e salvò innumerevoli persone; convocata da Jeongjo, visitò il Geumgangsan.',
      chron: [[1739, 'Nasce'], [1795, 'Soccorso nella carestia a Jeju'], [1796, 'Udienza con Jeongjo e visita al Geumgangsan'], [1812, 'Muore']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: 'Nongae', realName: 'Ju Non-gae', hj: '論介', title: 'Donna Giusta di Chokseongnu',
      era: 'Joseon', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: 'Nongae',
      cities: ['jinju'], disguiseJob: 'Gisaeng governativa di Jinju', trueJob: 'Nongae, Donna Giusta di Jinju',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: 'Risolutezza degli Anelli', desc: 'Morale dei comandanti nemici -30% contro giapponesi e invasori, difesa dalle imboscate' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Una donna risoluta con anelli di giada su tutte e dieci le dita sta presso il fiume Nam a Chokseongnu di Jinju.',
      rumor: 'A Chokseongnu di Jinju c\'è una donna di carattere che non batte ciglio davanti a un generale giapponese.',
      quote: 'Ho stretto gli anelli su entrambe le mani. Difenderò Jinju anche se dovrò gettarmi in questo fiume con il nemico.',
      cutsceneLine: 'Mentre la nebbia del fiume Nam e dieci anelli di giada brillano, la donna giusta di Jinju prende la sua decisione.',
      bio: 'Donna giusta di Jinju che, dopo la caduta della fortezza di Jinju nella seconda battaglia della guerra Imjin, abbracciò un generale nemico a Chokseongnu e si gettò nel fiume Nam.',
      chron: [[1574, 'Nata a Jangsu'], [1593, 'Muore per la causa a Chokseongnu, fortezza di Jinju']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: 'Nam Ja-hyeon', realName: 'Nam Ja-hyeon', hj: '南慈賢', title: 'Madre dell\'Esercito d\'Indipendenza · Generale della Lettera di Sangue',
      era: 'Epoca moderna', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: 'Nam Ja-hyeon',
      cities: ['shenyang', 'andong'], disguiseJob: 'Messaggera dell\'esercito d\'indipendenza della Manciuria', trueJob: 'Donna generale dell\'Amministrazione Militare Occidentale',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: 'Generale della Lettera di Sangue', desc: 'Combattimento del nord e dell\'esercito d\'indipendenza +30%, spionaggio e infiltrazione +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: 'Una tenace eroina in cappotto nero raduna l\'esercito d\'indipendenza ad Andong e Shenyang.',
      rumor: 'Si dice che una donna generale viaggi tra la Manciuria e Andong, tagliandosi il dito per scrivere lettere di sangue e lanciandosi tra le linee nemiche.',
      quote: 'L\'indipendenza si scrive col sangue! Mi taglierò il dito e la griderò al mondo con una lettera di sangue, se necessario!',
      cutsceneLine: 'Nel feroce blizzard della Manciuria, Nam Ja-hyeon, madre dell\'esercito d\'indipendenza, alza il fucile.',
      bio: 'Attivista indipendentista che, dopo aver perso il marito nell\'esercito volontario Eulmi, andò in esilio in Manciuria, combatté con l\'Amministrazione Militare Occidentale e inviò una lettera di sangue alla commissione della Società delle Nazioni.',
      chron: [[1872, 'Nata ad Andong'], [1919, 'Esilio in Manciuria; si unisce all\'Amministrazione Militare Occidentale'], [1932, 'Consegna una lettera di sangue alla commissione della Società delle Nazioni'], [1933, 'Muore per la causa a Harbin']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: 'Yu Gwan-sun', realName: 'Yu Gwan-sun', hj: '柳寬順', title: 'Fiamma di Aunae',
      era: 'Epoca moderna', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: 'Yu Gwan-sun',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Studentessa dell\'Ewha Haktang', trueJob: 'Yu Gwan-sun, Fiamma del Movimento del 1º Marzo',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: 'Lunga Vita all\'Indipendenza Coreana', desc: 'Recupero di umore popolare e morale +50%, reclutamento di esercito volontario e milizie x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: 'Una ragazza focosa con il Taegukgi diffonde la volontà d\'indipendenza nei mercati di Hanyang e Cheongju.',
      rumor: 'Nei mercati di Cheongju e Aunae è apparsa una giovane ragazza che muove i cuori di migliaia di persone.',
      quote: 'Anche se mi strappassero le unghie e mi spezzassero le gambe, potrebbe mai eguagliare il dolore di perdere il mio paese!',
      cutsceneLine: 'Tra le grida di «Manse» che riempiono il mercato di Aunae, arde una fiamma indomabile.',
      bio: 'Eroina nazionale che, come studentessa dell\'Ewha Haktang, aderì al Movimento del 1º Marzo, guidò la dimostrazione Manse nel mercato di Aunae nella sua città natale Cheonan e morì nella prigione di Seodaemun.',
      chron: [[1902, 'Nata a Cheonan'], [1916, 'Entra all\'Ewha Haktang'], [1919, 'Guida la dimostrazione Manse al mercato di Aunae il 1º aprile'], [1920, 'Muore nella prigione di Seodaemun']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: 'Kwon Ki-ok', realName: 'Kwon Ki-ok', hj: '權基玉', title: 'Prima Aviatrice della Corea',
      era: 'Epoca moderna', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: 'Kwon Ki-ok',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Giovane attivista indipendentista · aviatrice', trueJob: 'Kwon Ki-ok, Combattente del Cielo per l\'Indipendenza',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: 'Esercito d\'Indipendenza del Cielo', desc: 'Aviazione e potenza di fuoco a distanza +35%, visione di ricognizione x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: 'Una donna focosa disegna piani di aeroplani guardando i cieli di Pyongyang e Hanyang.',
      rumor: 'A Pyongyang c\'è un\'audace aviatrice che grida che volerà lei stessa su un aereo e colpirà il nemico dal cielo.',
      quote: 'Guardando la mia patria dal cielo, spiegherò di certo le ali dell\'indipendenza!',
      cutsceneLine: 'Con il rombo delle eliche e una sciarpa bianca che sventola, la prima aviatrice della Corea fende il cielo.',
      bio: 'Dopo aver aderito al Movimento del 1º Marzo a Pyongyang, si diplomò alla Scuola di Aviazione Militare dello Yunnan in Cina, divenne la prima aviatrice della Corea e si dedicò all\'indipendenza e alla fondazione di un\'aeronautica.',
      chron: [[1901, 'Nata a Pyongyang'], [1919, 'Aderisce al Movimento Manse di Pyongyang'], [1925, 'Si diploma alla Scuola di Aviazione Militare dello Yunnan, Cina'], [1988, 'Muore']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: 'Ahn Jung-geun', realName: 'Ahn Jung-geun', hj: '安重根', title: 'Atto Giusto di Harbin',
      era: 'Epoca moderna', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: 'Ahn Jung-geun',
      cities: ['haeju', 'haesamwi'], disguiseJob: 'Giovane cacciatore di Haeju', trueJob: 'Ahn Jung-geun, Tenente Generale dell\'Esercito Volontario Coreano',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'Colpo di Pistola di Harbin', desc: 'Tiro da cecchino e precisione a distanza +40%, vittorie nei duelli contro generali nemici +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Un giovane cacciatore con un fucile da caccia in spalla, che custodisce la volontà dell\'esercito volontario, è al mercato di Haeju.',
      rumor: 'Si dice che a Haeju ci sia un giovane famoso per non sbagliare mai un colpo. Non riesce a dormire per la preoccupazione per la nazione.',
      quote: 'Quando il grido dell\'indipendenza coreana raggiungerà il cielo, danzerò di certo e griderò «Manse».',
      cutsceneLine: 'Tra il fischio della stazione di Harbin, la punta di un dito incrollabile preme il grilletto della storia.',
      bio: 'Capo dell\'esercito volontario di Haeju, provincia di Hwanghae. Guidò l\'Esercito Volontario Coreano nel Primorye, sparò a Ito Hirobumi alla stazione di Harbin nel 1909 e morì nella prigione di Lushun, dove scrisse «Sulla pace in Oriente».',
      chron: [[1879, 'Nato a Haeju'], [1907, 'Esilio nel Primorye; attività nell\'esercito volontario'], [1909, 'Atto giusto a Harbin'], [1910, 'Muore nella prigione di Lushun']]
    },
    {
      id: 'kimgu', n: 'Kim Gu', realName: 'Kim Gu', hj: '金九', title: 'Baekbeom · Presidente del Governo Provvisorio',
      era: 'Epoca moderna', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: 'Kim Gu',
      cities: ['haeju', 'hanyang'], disguiseJob: 'Capo distretto Donghak di Haeju', trueJob: 'Kim Gu, Presidente del Governo Provvisorio della Corea',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'Il Mio Desiderio', desc: 'Nessuna perdita di lealtà dei seguaci, efficienza di società segrete e spionaggio +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Un giovane famoso come capo distretto Donghak sta radunando uomini validi a Haeju.',
      rumor: 'Si dice che il capo distretto Palbong di Haeju comandi centinaia di uomini a soli diciannove anni. Il suo spirito è come quello di una tigre.',
      quote: 'Il mio primo desiderio è l\'indipendenza, il secondo è l\'indipendenza e il terzo è la completa indipendenza della nostra nazione.',
      cutsceneLine: 'Lo stendardo Donghak si alza sui pendii di Haeju e inizia il lungo viaggio di Baekbeom.',
      bio: 'Nato a Haeju, provincia di Hwanghae. Dopo aver servito come capo distretto Donghak si dedicò all\'indipendenza, divenne Presidente del Governo Provvisorio della Corea e organizzò l\'Organizzazione Patriottica Coreana che guidò le gesta di Yi Bong-chang e Yun Bong-gil.',
      chron: [[1876, 'Nato a Haeju'], [1894, 'Si unisce alla Rivoluzione Contadina Donghak (capo distretto Palbong)'], [1919, 'Si unisce al Governo Provvisorio a Shanghai'], [1931, 'Organizza l\'Organizzazione Patriottica Coreana'], [1940, 'Presidente del Governo Provvisorio']]
    },
    {
      id: 'yunbonggil', n: 'Yun Bong-gil', realName: 'Yun Bong-gil', hj: '尹奉吉', title: 'Maeheon · Atto Giusto di Hongkou',
      era: 'Epoca moderna', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: 'Yun Bong-gil',
      cities: ['hongju', 'hanyang'], disguiseJob: 'Insegnante di scuola serale di Hongju', trueJob: 'Yun Bong-gil dell\'Organizzazione Patriottica Coreana',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: 'Bomba nel Portapranzo', desc: 'Danni da imboscata ed esplosivi +50%, umore popolare delle città +20 grazie all\'illuminazione rurale' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: 'Un giovane insegna a leggere ai contadini ogni notte a Hongju.',
      rumor: 'A Hongju c\'è un giovane che ha aperto una scuola serale per insegnare a leggere ai contadini. Si dice che i suoi occhi non siano occhi comuni.',
      quote: 'Quando un uomo lascia casa, non vi ritorna vivo.',
      cutsceneLine: 'In un parco pieno di sole primaverile, i passi di un giovane che porta una borraccia cambiano la storia.',
      bio: 'Nato a Yesan, provincia di Chungcheong. Gestì scuole serali e un movimento di illuminazione contadina in patria, poi andò a Shanghai, si unì all\'Organizzazione Patriottica Coreana e morì per la causa dopo l\'attentato al parco di Hongkou del 1932.',
      chron: [[1908, 'Nato a Yesan'], [1926, 'Apre una scuola serale; illuminazione rurale'], [1931, 'Si unisce all\'Organizzazione Patriottica Coreana'], [1932, 'Atto al parco di Hongkou; muore per la causa']]
    },
    {
      id: 'hongbeomdo', n: 'Hong Beom-do', realName: 'Hong Beom-do', hj: '洪範圖', title: 'Hong Beom-do il Volante · Generale di Bongodong',
      era: 'Epoca moderna', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: 'Hong Beom-do',
      cities: ['hoeryong', 'ganggye'], disguiseJob: 'Cacciatore di montagna di Gapsan', trueJob: 'Hong Beom-do, Comandante Supremo dell\'Esercito d\'Indipendenza Coreano',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: 'Bongodong · Cheongsanri', desc: 'Combattimento in montagna e da imboscata +40%, reclutamento di cacciatori (fucilieri) x2' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: 'Un capitano di cacciatori di montagna, che si dice catturi persino le tigri, sta radunando cacciatori sui monti del nord.',
      rumor: 'Sulle colline di Gapsan e Samsu c\'è un capitano di cacciatori che si dice accorci le distanze camminando. I giapponesi tremano al solo sentirne il nome.',
      quote: 'Le montagne sono dalla nostra parte. In ogni valle i cacciatori sono in attesa.',
      cutsceneLine: 'Gli spari riecheggiano nella valle di Bongodong e l\'imboscata dei cacciatori inghiotte il nemico.',
      bio: 'Cacciatore di montagna di Pyongyang. Levò un esercito volontario di cacciatori a Gapsan e Samsu e, come Comandante Supremo dell\'Esercito d\'Indipendenza Coreano, sconfisse i giapponesi a Bongodong nel 1920 e combatté a Cheongsanri.',
      chron: [[1868, 'Nata a Pyongyang'], [1907, 'Esercito volontario dei cacciatori di Gapsan e Samsu'], [1920, 'Grande vittoria a Bongodong · Battaglia di Cheongsanri'], [1943, 'Muore in Kazakistan']]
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
    { id: 'syn_3gen', n: 'Riconciliazione di Tre Generazioni', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: 'Umore popolare in aumento in tutti i campi + amministrazione e cultura +20%' },
    { id: 'syn_dad_son', n: 'Sangue di Ferro e il Re Saggio', members: ['taejong', 'sejong'], need: 2, desc: 'Velocità di ricerca +20%, sicurezza e tasse +20%' },
    { id: 'syn_gyeyu', n: 'Espiazione per Gyeyu', members: ['danjong', 'sejo'], need: 2, desc: 'La lealtà di entrambe le figure resta sempre a 100' },
    { id: 'syn_hwangsan', n: 'Oltre Hwangsanbeol', members: ['gyebaek', 'kimyusin'], need: 2, desc: 'Attacco e difesa in battaglia +15%' },
    { id: 'syn_north4', n: 'Quattro Re Celesti del Nord', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: 'Combattimento del nord e della Manciuria +30%' },
    { id: 'syn_joseon4', n: 'Generali Imbattuti di Joseon', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: 'Difesa d\'assedio e combattimento navale +25%, più reclute dell\'esercito volontario' },
    { id: 'syn_modern3', n: 'Modernizzazione con 100 Anni di Anticipo', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: 'Tempo di ricerca delle tecnologie moderne -25%' },
    { id: 'syn_songak', n: 'Sogno di Taebong e Goryeo', members: ['gungye', 'gongmin'], need: 2, desc: 'Efficienza di commercio e spionaggio +30%' },
    { id: 'syn_heroines', n: 'Eroine che Salvarono la Nazione', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: 'Umore popolare +25 in tutti i campi, reclutamento di commercio ed esercito volontario +20%' },
    { id: 'syn_indep', n: 'Stella dell\'Indipendenza Coreana', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: 'Reclutamento dell\'esercito volontario x2, morale in battaglia +25%, spionaggio +30%' }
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
        id: 'allstar', n: 'Cronaca dei Re di Joseon', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: 'dalla Partita 4 · Scegli uno dei 27 re di Joseon, torna all\'anno della sua ascesa al trono e governa la nazione come quel re.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: 'Cronaca dei Salvatori', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: 'dalla Partita 5 · 1894. Tutti gli eroi della Corea, da Yi Sun-sin a Yu Gwan-sun, si risvegliano insieme. Trovali e difendi la nazione!'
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
      {"idx": 1, "label": "Lamellare di Goguryeo · cappello piumato", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "Giovane Grande Re · elmo alato", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "Campagna del nord sui campi di neve · armatura di pelliccia", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "Inchiostro · corona piumata", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "Imperatore a corte · veste del drago", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "Conquistatore ruggente", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "Travestimento · cacciatore del nord", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "Armatura d'incoronazione frontale", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "Signore del campo di battaglia", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "Re Arciere al tramonto", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: 'Ritratto principale', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['Veste rossa da funzionario', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['Abiti da studioso', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['Armatura da generale', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['Armatura borchiata da ufficiale', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['Veste da monaco', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['Jeogori e baji da popolano', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['Abiti da arciere', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['Hanbok da nobildonna', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', 'Jeogori giallo · gonna scarlatta'], ['#c8e6c9', '#ad1457', 'Jeogori verde chiaro · gonna viola'], ['#ffffff', '#1a3a6e', 'Jeogori bianco · gonna blu scuro'],
    ['#f8bbd0', '#5d4037', 'Jeogori rosa · gonna castagna'], ['#bbdefb', '#c2185b', 'Jeogori azzurro cielo · gonna rosa intenso'], ['#ffe0b2', '#2e7d32', 'Jeogori albicocca · gonna verde']];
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
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · colore ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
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
    gwanggaeto: 'Basso profondo e maestoso; la voce autoritaria di un focoso grande re', eulji: 'Tono calmo, pacato e dignitoso da stratega', gyebaek: 'Guerriero solenne e risoluto; intonazione bassa e ferma',
    gungye: 'Prima metà follia tagliente e grida, seconda metà un sorriso sussurrato e inquietante', cheok: 'Generale ruvido, cordiale e fiero; potente decisione', taejong: 'Re dal sangue di ferro, freddo e solenne; carisma trattenuto',
    sejong: 'Voce calda e benevola ma ferma di un re saggio', danjong: 'Voce limpida e fragile di ragazzo adolescente; determinazione che sboccia dopo il dolore',
    jeongjo: 'Re riformatore limpido e deciso, da giovane a mezza età; dichiarazioni potenti', yisunsin: 'Dignità incrollabile e trattenuta; basso profondo e affidabile'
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
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === 'Epoca moderna' ? 'f_modern' : 'f_common')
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
      const label = mode === 'start' ? 'Rinascita di un Personaggio Storico' : mode === 'awaken' ? 'Vera Identità Risvegliata' : 'Incontro con un Eroe del Tempo';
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
              <div class="th-perk">★ Vantaggio unico: <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">Continua ▶</button>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [Re]' : ''} — ${h.title} · For${h.st.str}/Int${h.st.int}/Tat${h.st.tac}/Com${h.st.biz}/Prod${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ Gioca direttamente come personaggio storico</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? 'sbloccato' : `${UNLOCK_RUN}+ partite`}</div>
            <label style="margin-bottom:6px">Scegli il personaggio giocabile
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">Viaggiatore del tempo moderno · eroe predefinito</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>46 eroi alla deriva nel tempo compaiono anche nelle epoche normali · comprese voci di mercato e incontri forzati</span>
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
      + (o ? `<div class="th-outfit">Abito casual 3D: ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · Abito da battaglia: ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}+ partite)`, '') + ` (bloccato — ${UNLOCK_RUN}+ partite)`; }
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
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}+ partite per sbloccare`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '+ partite</b></div>');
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
            L.push({ id, n: hp.n, job: hp.job, place: 'Mercato · Legame attraverso il tempo', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            job: isReigning ? `${h.trueJob} (regnante)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? 'Gyeongbokgung (sala del trono)' : 'Mercato · Legame attraverso il tempo',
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
    if (G.news) G.news.push(`!${r.realN || r.n}: il cuore è conquistato; ora puoi accogliere questa figura come seguace tramite «Recluta Talenti».`);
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
  const kingRefusal = h => `${h.n}: «Ero un re che governava una nazione. Ora non posso essere suddito di nessuno. ...Ma se la tua volontà non cambia, chiedimelo di nuovo un altro giorno.»`;
  const kingAccept = h => `${h.n}: «Ho rifiutato per due mesi, eppure la tua volontà non si è piegata. Molto bene — depongo la corona e presterò la mia forza al tuo cammino.»`;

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
          const c2 = await ask(`${h.n}(${h.title}) — l'hai cercato di nuovo.`,
            [left ? `Chiedigli di nuovo di diventare tuo seguace (${left} mes(i) di rifiuto in più)` : 'Chiedigli di nuovo di diventare tuo seguace', 'Rinuncia'],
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
            `${h.n}: "${h.quote}"\nAvendo rivelato la sua vera identità, ${h.n}(${h.title}) ti chiede quali siano le tue intenzioni.`,
            [KING_IDS.has(h.id) ? `Chiedigli di diventare tuo seguace (i re rifiutano per oltre ${KING_REFUSE_MONTHS} mesi)` : 'Chiedigli di compiere insieme una grande opera (sblocca il reclutamento di seguaci)', 'Prendilo come maestro e chiedi consigli (statistiche +3 · fama +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: «Molto bene! Chiamami di nuovo in una taverna o tramite Recluta Talenti. Ti presterò la mia forza.»`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`[Voce di Mercato] ${pickH.rumor}`, 'hero_rumor'];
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
        `Un venditore ambulante arriva correndo senza fiato dal mercato e ti afferra per la manica.\n«Signore, aspetti un momento! In questa ${curCity.name} città è appena apparsa una persona straordinaria!\n『${hereUnfound.rumor}』\nVuole andare a incontrarla di persona?»`,
        [`Vai a cercarlo subito (${hereUnfound.disguiseJob} incontro)`, 'Lo cercherò più tardi tra la gente della città'],
        { n: 'Venditore ambulante del mercato', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>Compare in: ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? 'Risvegliato' : 'Scoperto'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? 'Re · Speciale' : 'Re'} · non può essere seguace</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>For${h.st.str} Int${h.st.int} Tat${h.st.tac} Car${h.st.cha} Com${h.st.biz} Prod${h.st.cra}</small><small><b>Vantaggio:</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>Vedi biografia · cronaca</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`Codice Biografico dei Personaggi (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', 'Tutti'], ['king', 'Re di Joseon'], ['hero', 'Principi · Generali'], ['ancient', 'Tre Regni · Goryeo'], ['heroine', 'Eroine']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← Info personaggio</button>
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
          btn.textContent = `★ Codice Biografico (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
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