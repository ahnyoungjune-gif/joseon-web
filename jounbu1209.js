/* 1209 설계8b — 조운 부정(세곡 빼돌리기). 설계: 감시_인계\조운부정_설계_1209.md · 고증: 조운부정_조사_1209.md
   해마다 2~5월 각 도 조창의 세곡이 한양 경창으로 오른다. 운송마다 빼돌림 확률(기본 0.38, 0.20~0.60) → 수법 5가지.
   암행어사(새 직책: 관직+명성 → 어명, 한 도 1년)·포졸(police)·영주(내 고을)일 때 단서 → 조사 → 적발 → 보상.
   설계12(관직·탄핵) 연결: window.Jounbu1209.{inspector, cases, bribeLog, addBribe, onBribe, onCatch}. 저장 G.joun. */
(function () {
  'use strict';
  const P_BASE = 0.38, P_MIN = 0.20, P_MAX = 0.60, YEAR_SOK = 300000, END_YEAR = 1894, EXPIRE_M = 8, REC = [0.4, 0.7];
  const SHIPS = { 전라: 7, 경상: 6, 충청: 5, 황해: 3, 강원: 3 };
  const DEPOT = { 전라: ['yeonggwang', 'naju', 'jeonju'], 경상: ['chungju'], 충청: ['hongju'], 황해: ['haeju'], 강원: ['wonju', 'chuncheon'] };
  const FAR = { 전라: 2, 경상: 2, 충청: 1, 황해: 1, 강원: 1 };
  const KINDS = {   // w 몫 · lost 잃는 비율 · mind 출발 고을 민심
    gopae: { w: 20, lost: [0.3, 0.7], mind: [3, 6] }, hwasu: { w: 20, lost: [0.05, 0.12], mind: [1, 2] },
    tusik: { w: 25, lost: [0.08, 0.2], mind: [1, 3] }, maljil: { w: 20, lost: [0.03, 0.08], mind: [2, 4] }, injeong: { w: 15, lost: [0.02, 0.06], mind: [1, 2] } };
  const POLICE_K = ['hwasu', 'injeong', 'tusik'], LORD_K = ['maljil', 'tusik', 'gopae'];
  const ACTS = { ledger: 'int', dive: 'str', measure: 'tac', ask: 'spe', tail: 'str', fence: 'tac', watch: 'int', wealth: 'int', gov: 'int' };

  /* ---- 글 (18개 언어) ---- */
  const K = ['btn', 'note', 'title', 'sub', 'cProv', 'cFrom', 'cSok', 'cSt', 'go', 'arr', 'sunk', 'sus', 'caught', 'missed', 'inv', 'none', 'noRole',
    'k_gopae', 'k_hwasu', 'k_tusik', 'k_maljil', 'k_injeong', 'c_gopae', 'c_hwasu', 'c_tusik', 'c_maljil', 'c_injeong',
    'q', 'a_ledger', 'a_dive', 'a_measure', 'a_ask', 'a_tail', 'a_fence', 'a_watch', 'a_wealth', 'a_gov', 'a_stop', 'ok', 'fail',
    'bq', 'b_take', 'b_ref', 'b_taken', 'b_refd', 'fightL', 'got', 'gotLord', 'fled', 'notyet', 'iq', 'i_yes', 'i_no', 'i_start', 'i_end',
    'r_insp', 'r_police', 'r_lord', 'h1403', 'h1767', 'rumor', 'w_gopae', 'w_hwasu', 'w_tusik', 'w_maljil', 'w_injeong', 'noMoney'];
  const RAW = {
    ko: ['세곡 운송', '조운 장부와 의심 가는 운송', '세곡 운송 · 조운', '해마다 봄, 각 도 조창의 세곡이 배와 수레로 한양 경창에 오른다. 오는 길에 곡식이 새는 일이 잦다.', '도', '조창', '석', '상태', '가는 중', '닿음', '침몰 보고', '의심', '적발', '놓침', '조사한다', '올해 운송이 아직 없다.', '조사는 암행어사·포졸·영주만 할 수 있다.',
      '거짓 난파', '물 타기', '훔치고 모래 섞기', '말질 속이기', '경창 뇌물 사슬',
      '{from} 세곡선이 가라앉았다는데, 죽었다던 사공이 포구 장터에서 보였다는 소문이 돈다.', '한양 경창에 닿은 {prov} 세곡에서 열이 나고 쌀이 썩어 간다.', '{prov} 포구 장터에 출처 모를 싼 쌀이 쏟아진다. 가마니 바닥에 모래가 섞였다.', '{from} 백성들이 이번 세금에 말이 유난히 컸다고 수군댄다.', '경강 포구에서 사공들이 돈을 꾸러 다닌다. 경창 서리 집이 새로 커졌다.',
      '{kind} 의심 — {prov} {from}. 무엇부터 살필까? 지금 증거 {ev}', '장부를 대조한다', '잠수부를 불러 가라앉은 배를 살핀다', '조창 말을 직접 잰다', '백성에게 탐문한다', '사공을 뒤밟는다', '장물 쌀을 쫓는다', '서리 집을 엿본다', '관련자 재산을 살핀다', '대관에게 감시를 맡긴다', '그만둔다', '단서를 잡았다. 증거가 늘었다.', '헛걸음이었다. 상대가 눈치챈 듯하다.',
      '{whoI} 슬며시 돈 꾸러미를 내민다. "{amt}냥이오. 못 본 걸로 해 주시지요."', '받는다', '물리친다', '돈을 받았다. 이 일은 덮였다.', '돈을 물리쳤다. 상대가 당황해 말이 꼬인다.', '빼돌린 무리',
      '{whoO} 붙잡았다! 빼돌린 {lost}석 가운데 {rec}석을 되찾았다. 포상 {pay}냥 · 명성 +{fame}', '되찾은 곡식 일부를 내 창고로 옮겼다.', '놓쳤다. 무리가 달아났다.', '증거가 아직 모자란다. 다음에 다시 살펴야 한다.',
      '어명이오! {prov}에 암행어사로 나가 세곡이 새는 곳을 찾아내라.', '명을 받든다', '사양한다', '{prov} 암행어사가 되었다. 마패를 품고 길을 떠난다.', '암행어사 임기가 끝났다. 적발 {c}건 · 놓침 {m}건',
      '암행어사 · {prov}', '포졸', '영주', '경상도 세곡선 서른네 척이 한꺼번에 가라앉았다! 조군 천여 명이 물에 빠져 죽었다.', '법성창 세곡선 스물두 척 가운데 열아홉 척이 위도 앞바다에서 가라앉았다! 조정이 일부러 가라앉혔는지 의심한다.', '{prov} 세곡이 또 새었다는 소문이 돈다.',
      '감관·사공', '사공 무리', '색리와 사공', '수령의 아전', '경창 서리', '돈이 모자란다.'],
    en: ['Grain tax shipments', 'Tax-grain ledgers and suspicious shipments', 'Grain Tax Shipments', 'Every spring, each province’s granary ships its tax grain by boat and cart to the capital granaries in Hanyang. Grain often goes missing on the way.', 'Province', 'Granary', 'Sacks', 'Status', 'En route', 'Arrived', 'Reported sunk', 'Suspicious', 'Caught', 'Missed', 'Investigate', 'No shipments yet this year.', 'Only a secret royal inspector, a constable or a lord can investigate.',
      'Faked shipwreck', 'Watered grain', 'Theft with sand mixed in', 'Rigged measures', 'Granary bribe chain',
      'A tax boat from {from} reportedly sank, yet the boatman said to have drowned was seen at the harbour market.', 'Tax grain from {prov} that reached the capital granary is heating up and rotting.', 'Cheap rice of unknown origin floods the harbour markets of {prov}. There is sand at the bottom of the sacks.', 'The people of {from} whisper that the tax measures were unusually large this year.', 'Boatmen on the Han River docks are going around borrowing money. A granary clerk’s house has suddenly grown bigger.',
      'Suspected {kind} — {from}, {prov}. What to check first? Evidence so far {ev}', 'Compare the ledgers', 'Hire divers to inspect the sunken boat', 'Measure the granary’s measures yourself', 'Question the villagers', 'Tail the boatmen', 'Trace the stolen rice', 'Watch the clerk’s house', 'Look into the suspects’ wealth', 'Have your steward keep watch', 'Stop', 'You found a lead. The evidence grows.', 'A wasted trip. They seem to have noticed you.',
      '{who} quietly holds out a bundle of coins. "{amt} nyang. Perhaps you saw nothing?"', 'Take it', 'Refuse', 'You took the money. The matter is buried.', 'You refused. They stumble over their words.', 'the grain thieves',
      'You caught {who}! Of the {lost} sacks stolen, {rec} were recovered. Reward {pay} nyang · Fame +{fame}', 'Part of the recovered grain went to your own storehouse.', 'They got away.', 'Not enough evidence yet. You will have to look again later.',
      'By royal command! Go to {prov} as a secret royal inspector and find where the tax grain is leaking.', 'Accept the command', 'Decline', 'You are now the secret royal inspector of {prov}. You set out with the horse tablet hidden on you.', 'Your term as inspector is over. Caught {c} · Missed {m}',
      'Royal inspector · {prov}', 'Constable', 'Lord', 'Thirty-four tax boats from Gyeongsang sank at once! About a thousand crewmen drowned.', 'Nineteen of the twenty-two tax boats from Beopseong granary sank off Wido! The court suspects they were sunk on purpose.', 'Rumour has it tax grain from {prov} leaked again.',
      'the overseer and boatmen', 'the boatmen', 'the clerk and boatmen', 'the magistrate’s clerks', 'the capital granary clerks', 'Not enough money.'],
    ja: ['税穀の運送', '漕運の帳簿と怪しい運送', '税穀の運送・漕運', '毎年春、各道の漕倉の税穀が船と車で漢陽の京倉へ上る。途中で穀物が消えることが多い。', '道', '漕倉', '石', '状態', '運送中', '到着', '沈没報告', '疑わしい', '摘発', '取り逃し', '調べる', '今年の運送はまだない。', '調べられるのは暗行御史・捕卒・領主だけだ。',
      '偽の難破', '水増し', '盗んで砂を混ぜる', '升のごまかし', '京倉の賄賂の鎖',
      '{from}の税穀船が沈んだというが、溺れ死んだはずの船頭が港の市で見かけられたという噂だ。', '漢陽の京倉に着いた{prov}の税穀が熱を持ち、米が腐りかけている。', '{prov}の港の市に出所の分からない安い米があふれている。俵の底に砂が混じっている。', '{from}の民が、今年の税は升がやけに大きかったとささやいている。', '京江の港で船頭たちが金を借り歩いている。京倉の胥吏の家が急に大きくなった。',
      '{kind}の疑い — {prov}{from}。まず何を調べる? 現在の証拠 {ev}', '帳簿を突き合わせる', '潜り手を呼び沈んだ船を調べる', '漕倉の升を自ら測る', '民に聞き込む', '船頭を尾行する', '盗品の米を追う', '胥吏の家を見張る', '関係者の財産を調べる', '代官に見張りを任せる', 'やめる', '手がかりをつかんだ。証拠が増えた。', '無駄足だった。相手に気づかれたようだ。',
      '{who}がそっと銭の包みを差し出す。「{amt}両です。見なかったことにしてくだされ」', '受け取る', '退ける', '金を受け取った。この件はもみ消された。', '金を退けた。相手はうろたえて言葉に詰まる。', '横流しの一味',
      '{who}を捕らえた! 横流しされた{lost}石のうち{rec}石を取り戻した。褒賞{pay}両・名声+{fame}', '取り戻した穀物の一部を自分の倉に移した。', '取り逃がした。一味は逃げた。', 'まだ証拠が足りない。後でまた調べねばならない。',
      '王命である! {prov}へ暗行御史として赴き、税穀が漏れる所を突き止めよ。', '王命を受ける', '辞退する', '{prov}の暗行御史となった。馬牌を懐に旅立つ。', '暗行御史の任期が終わった。摘発{c}件・取り逃し{m}件',
      '暗行御史・{prov}', '捕卒', '領主', '慶尚道の税穀船三十四隻が一度に沈んだ! 漕軍千人余りが溺れ死んだ。', '法聖倉の税穀船二十二隻のうち十九隻が蝟島沖で沈んだ! 朝廷は故意の沈没を疑っている。', '{prov}の税穀がまた漏れたという噂だ。',
      '監官と船頭', '船頭たち', '色吏と船頭', '守令の衙前', '京倉の胥吏', '金が足りない。'],
    'zh-CN': ['税粮漕运', '漕运账簿与可疑运送', '税粮运送·漕运', '每年春天，各道漕仓的税粮由船和车运往汉阳京仓。途中粮食常常不翼而飞。', '道', '漕仓', '石', '状态', '运送中', '已到达', '报称沉没', '可疑', '查获', '错过', '调查', '今年还没有运送。', '只有暗行御史、捕卒或领主才能调查。',
      '假装沉船', '掺水增重', '偷粮掺沙', '斗量作弊', '京仓贿赂链',
      '据说{from}的税粮船沉了，可传闻说那个"淹死"的船夫在港口集市露了面。', '运到汉阳京仓的{prov}税粮发热，米正在腐烂。', '{prov}港口集市涌出来路不明的廉价大米，米袋底下掺着沙子。', '{from}的百姓私下说今年收税的斗特别大。', '京江码头的船夫们四处借钱，京仓胥吏的宅子忽然变大了。',
      '疑似{kind} — {prov}{from}。先查什么？目前证据 {ev}', '核对账簿', '请潜水人查看沉船', '亲自量漕仓的斗', '向百姓打听', '跟踪船夫', '追查赃米', '盯梢胥吏的宅子', '查看相关人的家产', '交给代官监视', '作罢', '找到了线索，证据增加了。', '白跑一趟，对方似乎察觉了。',
      '{who}悄悄递上一包铜钱："{amt}两。就当没看见吧。"', '收下', '拒绝', '收了钱，这事被压下了。', '拒绝了钱，对方慌得语无伦次。', '盗粮团伙',
      '抓住了{who}！被盗的{lost}石中追回{rec}石。赏金{pay}两·名声+{fame}', '追回的粮食有一部分运进了自己的仓库。', '没抓到，团伙逃走了。', '证据还不够，之后得再查。',
      '王命！你以暗行御史身份前往{prov}，查出税粮流失之处。', '领命', '推辞', '你成为{prov}的暗行御史，怀揣马牌启程。', '暗行御史任期结束。查获{c}件·错过{m}件',
      '暗行御史·{prov}', '捕卒', '领主', '庆尚道三十四艘税粮船同时沉没！一千多名漕军溺亡。', '法圣仓二十二艘税粮船中有十九艘在猬岛外海沉没！朝廷怀疑是故意凿沉。', '传闻{prov}的税粮又流失了。',
      '监官和船夫', '船夫们', '色吏和船夫', '守令的衙役', '京仓胥吏', '钱不够。'],
    'zh-TW': ['稅糧漕運', '漕運帳簿與可疑運送', '稅糧運送·漕運', '每年春天，各道漕倉的稅糧由船和車運往漢陽京倉。途中糧食常常不翼而飛。', '道', '漕倉', '石', '狀態', '運送中', '已到達', '報稱沉沒', '可疑', '查獲', '錯過', '調查', '今年還沒有運送。', '只有暗行御史、捕卒或領主才能調查。',
      '假裝沉船', '摻水增重', '偷糧摻沙', '斗量作弊', '京倉賄賂鏈',
      '據說{from}的稅糧船沉了，可傳聞說那個「淹死」的船夫在港口市集露了面。', '運到漢陽京倉的{prov}稅糧發熱，米正在腐爛。', '{prov}港口市集湧出來路不明的廉價白米，米袋底下摻著沙子。', '{from}的百姓私下說今年收稅的斗特別大。', '京江碼頭的船夫們四處借錢，京倉胥吏的宅子忽然變大了。',
      '疑似{kind} — {prov}{from}。先查什麼？目前證據 {ev}', '核對帳簿', '請潛水人查看沉船', '親自量漕倉的斗', '向百姓打聽', '跟蹤船夫', '追查贓米', '盯梢胥吏的宅子', '查看相關人的家產', '交給代官監視', '作罷', '找到了線索，證據增加了。', '白跑一趟，對方似乎察覺了。',
      '{who}悄悄遞上一包銅錢：「{amt}兩。就當沒看見吧。」', '收下', '拒絕', '收了錢，這事被壓下了。', '拒絕了錢，對方慌得語無倫次。', '盜糧團夥',
      '抓住了{who}！被盜的{lost}石中追回{rec}石。賞金{pay}兩·名聲+{fame}', '追回的糧食有一部分運進了自己的倉庫。', '沒抓到，團夥逃走了。', '證據還不夠，之後得再查。',
      '王命！你以暗行御史身分前往{prov}，查出稅糧流失之處。', '領命', '推辭', '你成為{prov}的暗行御史，懷揣馬牌啟程。', '暗行御史任期結束。查獲{c}件·錯過{m}件',
      '暗行御史·{prov}', '捕卒', '領主', '慶尚道三十四艘稅糧船同時沉沒！一千多名漕軍溺亡。', '法聖倉二十二艘稅糧船中有十九艘在蝟島外海沉沒！朝廷懷疑是故意鑿沉。', '傳聞{prov}的稅糧又流失了。',
      '監官和船夫', '船夫們', '色吏和船夫', '守令的衙役', '京倉胥吏', '錢不夠。'],
    es: ['Envíos del grano fiscal', 'Libros del transporte fiscal y envíos sospechosos', 'Envíos del grano fiscal', 'Cada primavera, el granero de cada provincia envía su grano fiscal en barco y carro a los graneros de Hanyang. A menudo el grano desaparece por el camino.', 'Provincia', 'Granero', 'Sacos', 'Estado', 'En camino', 'Llegó', 'Hundido según informe', 'Sospechoso', 'Atrapados', 'Escaparon', 'Investigar', 'Aún no hay envíos este año.', 'Solo un inspector real secreto, un alguacil o un señor puede investigar.',
      'Naufragio fingido', 'Grano mojado', 'Robo con arena mezclada', 'Medidas trucadas', 'Cadena de sobornos del granero',
      'Dicen que un barco fiscal de {from} se hundió, pero al barquero que se ahogó lo vieron en el mercado del puerto.', 'El grano fiscal de {prov} que llegó al granero de la capital se calienta y se pudre.', 'Arroz barato de origen desconocido inunda los mercados portuarios de {prov}. Hay arena en el fondo de los sacos.', 'La gente de {from} murmura que este año las medidas del impuesto eran demasiado grandes.', 'Los barqueros del muelle del río Han andan pidiendo dinero prestado. La casa de un escribano del granero creció de repente.',
      'Sospecha de {kind}: {from}, {prov}. ¿Qué revisar primero? Pruebas: {ev}', 'Comparar los libros', 'Contratar buzos para ver el barco hundido', 'Medir tú mismo las medidas del granero', 'Preguntar a los aldeanos', 'Seguir a los barqueros', 'Rastrear el arroz robado', 'Vigilar la casa del escribano', 'Revisar la riqueza de los sospechosos', 'Encargar la vigilancia a tu mayordomo', 'Dejarlo', 'Encontraste una pista. Las pruebas aumentan.', 'Fue en vano. Parecen haberse dado cuenta.',
      '{who} te tiende en silencio un fajo de monedas. «{amt} nyang. ¿Quizá no viste nada?»', 'Aceptar', 'Rechazar', 'Aceptaste el dinero. El asunto quedó enterrado.', 'Lo rechazaste. Se les traba la lengua.', 'los ladrones de grano',
      '¡Atrapaste a {who}! De {lost} sacos robados se recuperaron {rec}. Recompensa {pay} nyang · Fama +{fame}', 'Parte del grano recuperado fue a tu propio almacén.', 'Se escaparon.', 'Aún faltan pruebas. Tendrás que volver a mirar.',
      '¡Por orden real! Ve a {prov} como inspector real secreto y descubre dónde se pierde el grano fiscal.', 'Aceptar la orden', 'Declinar', 'Ahora eres el inspector real secreto de {prov}. Partes con la tablilla del caballo escondida.', 'Terminó tu mandato de inspector. Atrapados {c} · Escaparon {m}',
      'Inspector real · {prov}', 'Alguacil', 'Señor', '¡Treinta y cuatro barcos fiscales de Gyeongsang se hundieron a la vez! Unos mil tripulantes se ahogaron.', '¡Diecinueve de los veintidós barcos del granero de Beopseong se hundieron frente a Wido! La corte sospecha que fue a propósito.', 'Se rumorea que el grano fiscal de {prov} volvió a perderse.',
      'el capataz y los barqueros', 'los barqueros', 'el escribano y los barqueros', 'los escribanos del magistrado', 'los escribanos del granero', 'No hay suficiente dinero.'],
    pt: ['Remessas do grão fiscal', 'Livros do transporte fiscal e remessas suspeitas', 'Remessas do grão fiscal', 'Toda primavera, o celeiro de cada província envia o grão fiscal de barco e carroça aos celeiros de Hanyang. O grão costuma sumir pelo caminho.', 'Província', 'Celeiro', 'Sacas', 'Estado', 'A caminho', 'Chegou', 'Afundou, diz o relatório', 'Suspeito', 'Pegos', 'Escaparam', 'Investigar', 'Ainda não há remessas este ano.', 'Só um inspetor real secreto, um guarda ou um senhor pode investigar.',
      'Naufrágio forjado', 'Grão molhado', 'Roubo com areia misturada', 'Medidas fraudadas', 'Corrente de subornos do celeiro',
      'Dizem que um barco fiscal de {from} afundou, mas o barqueiro que teria se afogado foi visto na feira do porto.', 'O grão fiscal de {prov} que chegou ao celeiro da capital está esquentando e apodrecendo.', 'Arroz barato de origem desconhecida inunda as feiras portuárias de {prov}. Há areia no fundo das sacas.', 'O povo de {from} cochicha que as medidas do imposto estavam grandes demais este ano.', 'Barqueiros do cais do rio Han andam pedindo dinheiro emprestado. A casa de um escrivão do celeiro cresceu de repente.',
      'Suspeita de {kind}: {from}, {prov}. O que verificar primeiro? Provas: {ev}', 'Comparar os livros', 'Contratar mergulhadores para ver o barco afundado', 'Medir você mesmo as medidas do celeiro', 'Interrogar os aldeões', 'Seguir os barqueiros', 'Rastrear o arroz roubado', 'Vigiar a casa do escrivão', 'Examinar a riqueza dos suspeitos', 'Deixar a vigilância com seu administrador', 'Parar', 'Você achou uma pista. As provas aumentam.', 'Foi em vão. Parecem ter percebido.',
      '{who} estende em silêncio um maço de moedas. «{amt} nyang. Talvez você não tenha visto nada?»', 'Aceitar', 'Recusar', 'Você aceitou o dinheiro. O caso foi abafado.', 'Você recusou. Eles se atrapalham com as palavras.', 'os ladrões de grão',
      'Você pegou {who}! Das {lost} sacas roubadas, {rec} foram recuperadas. Recompensa {pay} nyang · Fama +{fame}', 'Parte do grão recuperado foi para o seu armazém.', 'Eles fugiram.', 'Ainda faltam provas. Será preciso olhar de novo depois.',
      'Por ordem real! Vá a {prov} como inspetor real secreto e descubra onde o grão fiscal está vazando.', 'Aceitar a ordem', 'Recusar', 'Agora você é o inspetor real secreto de {prov}. Parte com a placa do cavalo escondida.', 'Seu mandato de inspetor terminou. Pegos {c} · Escaparam {m}',
      'Inspetor real · {prov}', 'Guarda', 'Senhor', 'Trinta e quatro barcos fiscais de Gyeongsang afundaram de uma vez! Cerca de mil tripulantes morreram afogados.', 'Dezenove dos vinte e dois barcos do celeiro de Beopseong afundaram perto de Wido! A corte suspeita que foi de propósito.', 'Dizem que o grão fiscal de {prov} vazou de novo.',
      'o capataz e os barqueiros', 'os barqueiros', 'o escrivão e os barqueiros', 'os escrivães do magistrado', 'os escrivães do celeiro', 'Dinheiro insuficiente.'],
    de: ['Steuergetreide-Transporte', 'Bücher des Getreidetransports und verdächtige Ladungen', 'Steuergetreide-Transporte', 'Jedes Frühjahr schickt der Speicher jeder Provinz sein Steuergetreide per Schiff und Karren zu den Hauptstadtspeichern in Hanyang. Unterwegs verschwindet oft Getreide.', 'Provinz', 'Speicher', 'Säcke', 'Stand', 'Unterwegs', 'Angekommen', 'Als gesunken gemeldet', 'Verdächtig', 'Gefasst', 'Entkommen', 'Ermitteln', 'Dieses Jahr noch keine Transporte.', 'Ermitteln können nur ein geheimer königlicher Inspektor, ein Büttel oder ein Lehnsherr.',
      'Vorgetäuschter Schiffbruch', 'Gewässertes Getreide', 'Diebstahl mit Sand gestreckt', 'Gefälschte Maße', 'Bestechungskette am Speicher',
      'Ein Steuerschiff aus {from} soll gesunken sein, doch der angeblich ertrunkene Schiffer wurde auf dem Hafenmarkt gesehen.', 'Das Steuergetreide aus {prov} im Hauptstadtspeicher erhitzt sich und verrottet.', 'Billiger Reis unbekannter Herkunft überschwemmt die Hafenmärkte von {prov}. Unten in den Säcken ist Sand.', 'Die Leute in {from} flüstern, die Steuermaße seien dieses Jahr ungewöhnlich groß gewesen.', 'Schiffer an den Han-Docks leihen sich überall Geld. Das Haus eines Speicherschreibers ist plötzlich größer geworden.',
      'Verdacht auf {kind} — {from}, {prov}. Was zuerst prüfen? Beweise bisher {ev}', 'Die Bücher vergleichen', 'Taucher das gesunkene Schiff untersuchen lassen', 'Die Maße des Speichers selbst nachmessen', 'Die Dorfleute befragen', 'Den Schiffern folgen', 'Den gestohlenen Reis verfolgen', 'Das Haus des Schreibers beobachten', 'Das Vermögen der Verdächtigen prüfen', 'Den Verwalter wachen lassen', 'Aufhören', 'Eine Spur! Die Beweise wachsen.', 'Vergeblich. Sie scheinen etwas bemerkt zu haben.',
      '{who} hält dir leise ein Bündel Münzen hin. „{amt} Nyang. Vielleicht hast du nichts gesehen?“', 'Annehmen', 'Ablehnen', 'Du hast das Geld genommen. Die Sache ist begraben.', 'Du lehnst ab. Sie verhaspeln sich.', 'die Getreidediebe',
      'Du hast {who} gefasst! Von {lost} gestohlenen Säcken wurden {rec} zurückgeholt. Belohnung {pay} Nyang · Ruhm +{fame}', 'Ein Teil des zurückgeholten Getreides kam in dein eigenes Lager.', 'Sie sind entkommen.', 'Noch nicht genug Beweise. Du musst später erneut nachsehen.',
      'Auf königlichen Befehl! Geh als geheimer königlicher Inspektor nach {prov} und finde heraus, wo das Steuergetreide verschwindet.', 'Den Befehl annehmen', 'Ablehnen', 'Du bist jetzt geheimer königlicher Inspektor von {prov}. Du brichst mit der versteckten Pferdetafel auf.', 'Deine Amtszeit als Inspektor ist vorbei. Gefasst {c} · Entkommen {m}',
      'Königlicher Inspektor · {prov}', 'Büttel', 'Lehnsherr', 'Vierunddreißig Steuerschiffe aus Gyeongsang sind auf einmal gesunken! Rund tausend Seeleute ertranken.', 'Neunzehn der zweiundzwanzig Schiffe des Speichers Beopseong sanken vor Wido! Der Hof vermutet Absicht.', 'Man munkelt, Steuergetreide aus {prov} sei wieder verschwunden.',
      'der Aufseher und die Schiffer', 'die Schiffer', 'der Schreiber und die Schiffer', 'die Schreiber des Amtmanns', 'die Speicherschreiber der Hauptstadt', 'Nicht genug Geld.'],
    fr: ['Convois de grain fiscal', 'Registres du transport fiscal et convois suspects', 'Convois de grain fiscal', 'Chaque printemps, le grenier de chaque province envoie son grain fiscal par bateau et charrette aux greniers de Hanyang. En route, le grain disparaît souvent.', 'Province', 'Grenier', 'Sacs', 'État', 'En route', 'Arrivé', 'Déclaré coulé', 'Suspect', 'Pris', 'Échappés', 'Enquêter', 'Aucun convoi cette année pour l’instant.', 'Seuls un inspecteur royal secret, un sergent ou un seigneur peuvent enquêter.',
      'Naufrage simulé', 'Grain mouillé', 'Vol coupé de sable', 'Mesures truquées', 'Chaîne de pots-de-vin du grenier',
      'Un bateau fiscal de {from} aurait coulé, mais le batelier qu’on disait noyé a été vu au marché du port.', 'Le grain fiscal de {prov} arrivé au grenier de la capitale chauffe et pourrit.', 'Du riz bon marché d’origine inconnue inonde les marchés portuaires de {prov}. Il y a du sable au fond des sacs.', 'Les gens de {from} murmurent que les mesures de l’impôt étaient anormalement grandes cette année.', 'Les bateliers des quais du fleuve Han empruntent partout. La maison d’un commis du grenier s’est soudain agrandie.',
      'Soupçon de {kind} — {from}, {prov}. Que vérifier d’abord ? Preuves : {ev}', 'Comparer les registres', 'Faire inspecter le bateau coulé par des plongeurs', 'Mesurer soi-même les mesures du grenier', 'Interroger les villageois', 'Filer les bateliers', 'Suivre le riz volé', 'Surveiller la maison du commis', 'Examiner la fortune des suspects', 'Confier la surveillance à votre intendant', 'Arrêter', 'Une piste ! Les preuves s’accumulent.', 'Peine perdue. Ils semblent s’en être aperçus.',
      '{who} vous tend discrètement une liasse de pièces. « {amt} nyang. Peut-être n’avez-vous rien vu ? »', 'Accepter', 'Refuser', 'Vous avez pris l’argent. L’affaire est étouffée.', 'Vous refusez. Ils bafouillent.', 'les voleurs de grain',
      'Vous avez pris {who} ! Sur {lost} sacs volés, {rec} ont été récupérés. Récompense {pay} nyang · Renommée +{fame}', 'Une part du grain récupéré est allée dans votre propre entrepôt.', 'Ils se sont enfuis.', 'Pas encore assez de preuves. Il faudra revenir plus tard.',
      'Par ordre royal ! Partez pour {prov} comme inspecteur royal secret et trouvez où fuit le grain fiscal.', 'Accepter l’ordre', 'Décliner', 'Vous êtes désormais l’inspecteur royal secret de {prov}. Vous partez, la tablette du cheval cachée sur vous.', 'Votre mandat d’inspecteur est terminé. Pris {c} · Échappés {m}',
      'Inspecteur royal · {prov}', 'Sergent', 'Seigneur', 'Trente-quatre bateaux fiscaux du Gyeongsang ont coulé d’un coup ! Un millier de matelots se sont noyés.', 'Dix-neuf des vingt-deux bateaux du grenier de Beopseong ont coulé au large de Wido ! La cour soupçonne un acte délibéré.', 'On dit que le grain fiscal de {prov} a encore fui.',
      'le surveillant et les bateliers', 'les bateliers', 'le commis et les bateliers', 'les commis du magistrat', 'les commis du grenier', 'Pas assez d’argent.'],
    ru: ['Перевозка налогового зерна', 'Книги перевозки зерна и подозрительные отправки', 'Перевозка налогового зерна', 'Каждую весну амбар каждой провинции отправляет налоговое зерно на судах и повозках в столичные амбары Хансона. В пути зерно часто пропадает.', 'Провинция', 'Амбар', 'Мешки', 'Состояние', 'В пути', 'Прибыло', 'Заявлено о гибели', 'Подозрительно', 'Пойманы', 'Ушли', 'Расследовать', 'В этом году отправок пока нет.', 'Расследовать может только тайный королевский ревизор, стражник или владетель.',
      'Мнимое крушение', 'Подмоченное зерно', 'Кража с подмесом песка', 'Подложные меры', 'Цепочка взяток в амбаре',
      'Говорят, налоговое судно из {from} затонуло, но «утонувшего» лодочника видели на портовом рынке.', 'Налоговое зерно из {prov} в столичном амбаре греется и гниёт.', 'На портовые рынки {prov} хлынул дешёвый рис неизвестного происхождения. На дне мешков песок.', 'Жители {from} шепчутся, что меры при сборе налога в этом году были слишком большими.', 'Лодочники на пристанях реки Хан всюду занимают деньги. Дом амбарного писаря вдруг стал больше.',
      'Подозрение: {kind} — {from}, {prov}. Что проверить сначала? Улик: {ev}', 'Сверить книги', 'Нанять ныряльщиков осмотреть затонувшее судно', 'Самому проверить меры амбара', 'Расспросить сельчан', 'Проследить за лодочниками', 'Выследить краденый рис', 'Следить за домом писаря', 'Проверить богатство подозреваемых', 'Поручить надзор управляющему', 'Прекратить', 'Нашлась зацепка. Улик больше.', 'Впустую. Похоже, они что-то заметили.',
      '{who} тихо протягивает связку монет. «{amt} нян. Может, вы ничего не видели?»', 'Взять', 'Отказаться', 'Вы взяли деньги. Дело замяли.', 'Вы отказались. Они путаются в словах.', 'похитители зерна',
      'Вы поймали: {who}! Из {lost} украденных мешков возвращено {rec}. Награда {pay} нян · Слава +{fame}', 'Часть возвращённого зерна ушла в ваш склад.', 'Они ушли.', 'Улик пока мало. Придётся проверить позже.',
      'По королевскому указу! Отправляйтесь в {prov} тайным королевским ревизором и найдите, где утекает налоговое зерно.', 'Принять указ', 'Отказаться', 'Теперь вы тайный королевский ревизор провинции {prov}. Вы отправляетесь в путь с конской табличкой за пазухой.', 'Срок ревизора окончен. Поймано {c} · Упущено {m}',
      'Королевский ревизор · {prov}', 'Стражник', 'Владетель', 'Тридцать четыре налоговых судна из Кёнсана затонули разом! Утонули около тысячи моряков.', 'Девятнадцать из двадцати двух судов амбара Попсон затонули у острова Видо! Двор подозревает умысел.', 'Ходят слухи, что налоговое зерно из {prov} снова утекло.',
      'надзиратель и лодочники', 'лодочники', 'писарь и лодочники', 'писари уездного начальника', 'столичные амбарные писари', 'Недостаточно денег.'],
    vi: ['Vận chuyển thóc thuế', 'Sổ sách tào vận và chuyến hàng đáng ngờ', 'Vận chuyển thóc thuế', 'Mỗi mùa xuân, kho tào của từng đạo chở thóc thuế bằng thuyền và xe lên kho kinh đô ở Hanyang. Trên đường thóc thường thất thoát.', 'Đạo', 'Kho', 'Bao', 'Trạng thái', 'Đang đi', 'Đã đến', 'Báo đắm', 'Đáng ngờ', 'Bắt được', 'Để lọt', 'Điều tra', 'Năm nay chưa có chuyến nào.', 'Chỉ ngự sử bí mật, bộ khoái hoặc lãnh chúa mới điều tra được.',
      'Giả đắm thuyền', 'Ngâm nước thóc', 'Trộm rồi trộn cát', 'Gian lận đấu đong', 'Chuỗi hối lộ kho kinh đô',
      'Nghe nói thuyền thuế từ {from} bị đắm, nhưng gã chèo thuyền được cho là chết đuối lại xuất hiện ở chợ bến.', 'Thóc thuế {prov} đến kho kinh đô đang nóng lên và mục dần.', 'Gạo rẻ không rõ nguồn gốc tràn ngập chợ bến ở {prov}. Đáy bao có lẫn cát.', 'Dân {from} xì xào rằng năm nay đấu thu thuế to bất thường.', 'Người chèo thuyền ở bến sông Hán đi vay tiền khắp nơi. Nhà một thư lại kho bỗng to ra.',
      'Nghi {kind} — {from}, {prov}. Xem gì trước? Chứng cứ hiện có {ev}', 'Đối chiếu sổ sách', 'Thuê thợ lặn xem thuyền đắm', 'Tự đo đấu của kho', 'Hỏi dò dân làng', 'Bám theo người chèo thuyền', 'Lần theo gạo ăn cắp', 'Rình nhà thư lại', 'Xem tài sản kẻ tình nghi', 'Giao quản gia canh chừng', 'Thôi', 'Tìm được manh mối. Chứng cứ tăng lên.', 'Công cốc. Hình như chúng đã đánh hơi thấy.',
      '{who} lặng lẽ chìa ra một xâu tiền. "{amt} lạng. Coi như ngài không thấy gì nhé?"', 'Nhận', 'Từ chối', 'Bạn đã nhận tiền. Chuyện bị ỉm đi.', 'Bạn từ chối. Chúng lúng túng nói không nên lời.', 'bọn trộm thóc',
      'Đã bắt được {who}! Trong {lost} bao bị lấy, thu hồi {rec} bao. Thưởng {pay} lạng · Danh vọng +{fame}', 'Một phần thóc thu hồi được chuyển vào kho của bạn.', 'Chúng đã trốn thoát.', 'Chứng cứ còn thiếu. Phải xem lại sau.',
      'Có chiếu chỉ! Hãy đến {prov} làm ngự sử bí mật và tìm ra chỗ thóc thuế thất thoát.', 'Lĩnh mệnh', 'Từ chối', 'Bạn đã thành ngự sử bí mật của {prov}. Bạn lên đường, giấu mã bài trong người.', 'Hết nhiệm kỳ ngự sử. Bắt được {c} · Để lọt {m}',
      'Ngự sử bí mật · {prov}', 'Bộ khoái', 'Lãnh chúa', 'Ba mươi tư thuyền thuế Gyeongsang chìm cùng lúc! Khoảng một nghìn thủy binh chết đuối.', 'Mười chín trong hai mươi hai thuyền của kho Beopseong chìm ngoài khơi Wido! Triều đình nghi bị cố ý đánh chìm.', 'Có tin đồn thóc thuế {prov} lại thất thoát.',
      'giám quan và người chèo thuyền', 'bọn chèo thuyền', 'thư lại và người chèo thuyền', 'nha lại của quan huyện', 'thư lại kho kinh đô', 'Không đủ tiền.'],
    id: ['Kiriman gabah pajak', 'Buku angkutan pajak dan kiriman mencurigakan', 'Kiriman Gabah Pajak', 'Setiap musim semi, lumbung tiap provinsi mengirim gabah pajak dengan kapal dan gerobak ke lumbung ibu kota di Hanyang. Di jalan gabah sering hilang.', 'Provinsi', 'Lumbung', 'Karung', 'Status', 'Dalam perjalanan', 'Tiba', 'Dilaporkan tenggelam', 'Mencurigakan', 'Tertangkap', 'Lolos', 'Selidiki', 'Belum ada kiriman tahun ini.', 'Hanya inspektur rahasia kerajaan, polisi, atau tuan tanah yang bisa menyelidiki.',
      'Karam palsu', 'Gabah dibasahi', 'Dicuri lalu dicampur pasir', 'Takaran curang', 'Rantai suap lumbung',
      'Katanya kapal pajak dari {from} tenggelam, tetapi tukang perahu yang katanya tenggelam terlihat di pasar pelabuhan.', 'Gabah pajak {prov} di lumbung ibu kota memanas dan membusuk.', 'Beras murah tak jelas asalnya membanjiri pasar pelabuhan {prov}. Ada pasir di dasar karung.', 'Warga {from} berbisik takaran pajak tahun ini luar biasa besar.', 'Tukang perahu di dermaga Sungai Han berkeliling meminjam uang. Rumah seorang juru tulis lumbung tiba-tiba membesar.',
      'Dugaan {kind} — {from}, {prov}. Periksa apa dulu? Bukti sejauh ini {ev}', 'Cocokkan buku', 'Sewa penyelam memeriksa kapal tenggelam', 'Ukur sendiri takaran lumbung', 'Tanyai warga', 'Buntuti tukang perahu', 'Lacak beras curian', 'Awasi rumah juru tulis', 'Periksa kekayaan tersangka', 'Serahkan pengawasan ke pengurus', 'Berhenti', 'Ada petunjuk. Bukti bertambah.', 'Sia-sia. Mereka tampaknya curiga.',
      '{who} diam-diam menyodorkan seikat uang. "{amt} nyang. Anggap saja tidak melihat apa-apa?"', 'Terima', 'Tolak', 'Kamu menerima uangnya. Perkara ini ditutup.', 'Kamu menolak. Mereka tergagap.', 'para pencuri gabah',
      'Kamu menangkap {who}! Dari {lost} karung yang dicuri, {rec} kembali. Hadiah {pay} nyang · Ketenaran +{fame}', 'Sebagian gabah yang kembali masuk gudangmu sendiri.', 'Mereka kabur.', 'Bukti belum cukup. Harus diperiksa lagi nanti.',
      'Titah raja! Pergilah ke {prov} sebagai inspektur rahasia kerajaan dan temukan di mana gabah pajak bocor.', 'Terima titah', 'Tolak', 'Kini kamu inspektur rahasia kerajaan {prov}. Kamu berangkat dengan lempeng kuda tersembunyi.', 'Masa tugas inspektur selesai. Tertangkap {c} · Lolos {m}',
      'Inspektur kerajaan · {prov}', 'Polisi', 'Tuan tanah', 'Tiga puluh empat kapal pajak Gyeongsang tenggelam sekaligus! Sekitar seribu awak tenggelam.', 'Sembilan belas dari dua puluh dua kapal lumbung Beopseong tenggelam di lepas Wido! Istana curiga itu disengaja.', 'Kabarnya gabah pajak {prov} bocor lagi.',
      'pengawas dan tukang perahu', 'para tukang perahu', 'juru tulis dan tukang perahu', 'juru tulis bupati', 'juru tulis lumbung ibu kota', 'Uang tidak cukup.'],
    tr: ['Vergi tahılı sevkiyatı', 'Vergi taşıma defterleri ve şüpheli sevkiyatlar', 'Vergi Tahılı Sevkiyatı', 'Her bahar her eyaletin ambarı vergi tahılını gemi ve arabayla Hanyang başkent ambarlarına gönderir. Yolda tahıl sık sık kaybolur.', 'Eyalet', 'Ambar', 'Çuval', 'Durum', 'Yolda', 'Vardı', 'Batmış bildirildi', 'Şüpheli', 'Yakalandı', 'Kaçırıldı', 'Soruştur', 'Bu yıl henüz sevkiyat yok.', 'Yalnızca gizli kraliyet müfettişi, zaptiye ya da bey soruşturabilir.',
      'Sahte batış', 'Islatılmış tahıl', 'Çalıp kum karıştırma', 'Hileli ölçek', 'Ambar rüşvet zinciri',
      '{from} vergi gemisinin battığı söyleniyor ama boğulduğu söylenen kayıkçı liman pazarında görülmüş.', 'Başkent ambarına varan {prov} vergi tahılı ısınıp çürüyor.', '{prov} liman pazarlarına nereden geldiği belirsiz ucuz pirinç akıyor. Çuvalların dibinde kum var.', '{from} halkı bu yılki vergi ölçeklerinin alışılmadık büyük olduğunu fısıldıyor.', 'Han Nehri iskelesindeki kayıkçılar her yerden borç istiyor. Bir ambar kâtibinin evi birden büyüdü.',
      '{kind} şüphesi — {from}, {prov}. Önce neye bakalım? Şimdiki kanıt {ev}', 'Defterleri karşılaştır', 'Batık gemiye dalgıç yolla', 'Ambarın ölçeğini kendin ölç', 'Köylüleri sorguya çek', 'Kayıkçıları izle', 'Çalıntı pirincin peşine düş', 'Kâtibin evini gözetle', 'Şüphelilerin servetine bak', 'Gözetimi kâhyana bırak', 'Bırak', 'Bir ipucu buldun. Kanıt arttı.', 'Boşuna. Fark etmiş gibiler.',
      '{who} sessizce bir deste para uzatıyor. "{amt} nyang. Belki hiçbir şey görmediniz?"', 'Al', 'Reddet', 'Parayı aldın. Mesele örtbas edildi.', 'Reddettin. Dilleri dolaşıyor.', 'tahıl hırsızları',
      '{who} yakalandı! Çalınan {lost} çuvaldan {rec} tanesi geri alındı. Ödül {pay} nyang · Şöhret +{fame}', 'Geri alınan tahılın bir kısmı kendi ambarına gitti.', 'Kaçtılar.', 'Kanıt henüz yetersiz. Sonra yeniden bakmalı.',
      'Kraliyet emri! {prov} eyaletine gizli kraliyet müfettişi olarak git ve vergi tahılının nereden sızdığını bul.', 'Emri kabul et', 'Reddet', 'Artık {prov} gizli kraliyet müfettişisin. At levhasını saklayıp yola çıkıyorsun.', 'Müfettişlik süren bitti. Yakalanan {c} · Kaçan {m}',
      'Kraliyet müfettişi · {prov}', 'Zaptiye', 'Bey', 'Gyeongsang’ın otuz dört vergi gemisi bir anda battı! Bine yakın tayfa boğuldu.', 'Beopseong ambarının yirmi iki gemisinden on dokuzu Wido açıklarında battı! Saray bunun kasıtlı olduğundan şüpheleniyor.', '{prov} vergi tahılının yine sızdığı söyleniyor.',
      'kâhya ve kayıkçılar', 'kayıkçılar', 'kâtip ve kayıkçılar', 'kaymakamın kâtipleri', 'başkent ambar kâtipleri', 'Para yetmiyor.'],
    pl: ['Transporty zboża podatkowego', 'Księgi transportu zboża i podejrzane ładunki', 'Transporty zboża podatkowego', 'Każdej wiosny spichlerz każdej prowincji wysyła zboże podatkowe łodziami i wozami do spichlerzy stolicy w Hanyang. Po drodze zboże często znika.', 'Prowincja', 'Spichlerz', 'Worki', 'Stan', 'W drodze', 'Dotarł', 'Zgłoszono zatonięcie', 'Podejrzany', 'Schwytani', 'Uciekli', 'Zbadaj', 'W tym roku jeszcze nie ma transportów.', 'Śledztwo może prowadzić tylko tajny inspektor królewski, strażnik lub pan ziemski.',
      'Upozorowana katastrofa', 'Moczone zboże', 'Kradzież z dosypanym piaskiem', 'Fałszywe miary', 'Łańcuch łapówek w spichlerzu',
      'Podobno łódź podatkowa z {from} zatonęła, ale „utopionego” przewoźnika widziano na targu w porcie.', 'Zboże podatkowe z {prov} w spichlerzu stolicy grzeje się i gnije.', 'Na targi portowe {prov} wylewa się tani ryż nieznanego pochodzenia. Na dnie worków jest piasek.', 'Mieszkańcy {from} szepczą, że miary podatkowe były w tym roku podejrzanie duże.', 'Przewoźnicy w dokach rzeki Han pożyczają wszędzie pieniądze. Dom pisarza spichlerza nagle się powiększył.',
      'Podejrzenie: {kind} — {from}, {prov}. Co sprawdzić najpierw? Dowody: {ev}', 'Porównaj księgi', 'Wynajmij nurków do zbadania wraku', 'Sam zmierz miary spichlerza', 'Wypytaj wieśniaków', 'Śledź przewoźników', 'Wytrop kradziony ryż', 'Obserwuj dom pisarza', 'Sprawdź majątek podejrzanych', 'Powierz pilnowanie zarządcy', 'Przerwij', 'Jest trop. Dowodów przybywa.', 'Na próżno. Chyba coś zauważyli.',
      '{who} po cichu podaje sakiewkę monet. „{amt} nyang. Może nic pan nie widział?”', 'Weź', 'Odmów', 'Wziąłeś pieniądze. Sprawę zatuszowano.', 'Odmówiłeś. Plączą się w słowach.', 'złodzieje zboża',
      'Schwytano: {who}! Z {lost} skradzionych worków odzyskano {rec}. Nagroda {pay} nyang · Sława +{fame}', 'Część odzyskanego zboża trafiła do twojego magazynu.', 'Uciekli.', 'Wciąż za mało dowodów. Trzeba będzie sprawdzić później.',
      'Z rozkazu króla! Udaj się do {prov} jako tajny inspektor królewski i znajdź, gdzie wycieka zboże podatkowe.', 'Przyjmij rozkaz', 'Odmów', 'Jesteś teraz tajnym inspektorem królewskim prowincji {prov}. Ruszasz w drogę z ukrytą tabliczką konną.', 'Twoja kadencja inspektora dobiegła końca. Schwytani {c} · Uciekli {m}',
      'Inspektor królewski · {prov}', 'Strażnik', 'Pan ziemski', 'Trzydzieści cztery łodzie podatkowe z Gyeongsang zatonęły naraz! Utonęło około tysiąca wioślarzy.', 'Dziewiętnaście z dwudziestu dwóch łodzi spichlerza Beopseong zatonęło u Wido! Dwór podejrzewa celowe zatopienie.', 'Mówią, że zboże podatkowe z {prov} znów wyciekło.',
      'nadzorca i przewoźnicy', 'przewoźnicy', 'pisarz i przewoźnicy', 'pisarze urzędnika', 'pisarze spichlerza stolicy', 'Za mało pieniędzy.'],
    it: ['Spedizioni del grano fiscale', 'Registri del trasporto fiscale e spedizioni sospette', 'Spedizioni del grano fiscale', 'Ogni primavera il granaio di ogni provincia spedisce il grano fiscale con barche e carri ai granai di Hanyang. Lungo la strada il grano spesso sparisce.', 'Provincia', 'Granaio', 'Sacchi', 'Stato', 'In viaggio', 'Arrivato', 'Dato per affondato', 'Sospetto', 'Presi', 'Sfuggiti', 'Indaga', 'Nessuna spedizione quest’anno per ora.', 'Possono indagare solo un ispettore reale segreto, una guardia o un signore.',
      'Naufragio simulato', 'Grano bagnato', 'Furto con sabbia mescolata', 'Misure truccate', 'Catena di tangenti del granaio',
      'Si dice che una barca fiscale di {from} sia affondata, ma il barcaiolo dato per annegato è stato visto al mercato del porto.', 'Il grano fiscale di {prov} arrivato al granaio della capitale si scalda e marcisce.', 'Riso a buon mercato di origine ignota invade i mercati portuali di {prov}. In fondo ai sacchi c’è sabbia.', 'La gente di {from} mormora che quest’anno le misure della tassa erano insolitamente grandi.', 'I barcaioli dei moli del fiume Han vanno in giro a chiedere prestiti. La casa di uno scrivano del granaio è diventata più grande.',
      'Sospetto di {kind} — {from}, {prov}. Cosa controllare prima? Prove finora {ev}', 'Confrontare i registri', 'Far ispezionare la barca affondata dai sommozzatori', 'Misurare di persona le misure del granaio', 'Interrogare i paesani', 'Pedinare i barcaioli', 'Seguire il riso rubato', 'Sorvegliare la casa dello scrivano', 'Esaminare le ricchezze dei sospetti', 'Affidare la sorveglianza al tuo amministratore', 'Smettere', 'Una pista! Le prove aumentano.', 'Tempo perso. Sembrano essersene accorti.',
      '{who} ti porge in silenzio un rotolo di monete. «{amt} nyang. Forse non hai visto nulla?»', 'Accetta', 'Rifiuta', 'Hai preso il denaro. La faccenda è insabbiata.', 'Hai rifiutato. Si impappinano.', 'i ladri di grano',
      'Hai preso {who}! Dei {lost} sacchi rubati ne sono stati recuperati {rec}. Ricompensa {pay} nyang · Fama +{fame}', 'Parte del grano recuperato è finita nel tuo magazzino.', 'Sono fuggiti.', 'Prove ancora insufficienti. Bisognerà ricontrollare più tardi.',
      'Per ordine del re! Va’ in {prov} come ispettore reale segreto e scopri dove si perde il grano fiscale.', 'Accetta l’ordine', 'Rifiuta', 'Ora sei l’ispettore reale segreto di {prov}. Parti con la tavoletta del cavallo nascosta addosso.', 'Il tuo mandato di ispettore è finito. Presi {c} · Sfuggiti {m}',
      'Ispettore reale · {prov}', 'Guardia', 'Signore', 'Trentaquattro barche fiscali del Gyeongsang sono affondate insieme! Circa mille marinai sono annegati.', 'Diciannove delle ventidue barche del granaio di Beopseong sono affondate al largo di Wido! La corte sospetta un atto volontario.', 'Si dice che il grano fiscale di {prov} sia sparito di nuovo.',
      'il sorvegliante e i barcaioli', 'i barcaioli', 'lo scrivano e i barcaioli', 'gli scrivani del magistrato', 'gli scrivani del granaio della capitale', 'Denaro insufficiente.'],
    uk: ['Перевезення податкового зерна', 'Книги перевезення зерна та підозрілі відправлення', 'Перевезення податкового зерна', 'Щовесни комора кожної провінції відправляє податкове зерно човнами й возами до столичних комор у Ханяні. Дорогою зерно часто зникає.', 'Провінція', 'Комора', 'Мішки', 'Стан', 'У дорозі', 'Прибуло', 'Заявлено про загибель', 'Підозріле', 'Спіймано', 'Втекли', 'Розслідувати', 'Цього року відправлень ще немає.', 'Розслідувати може лише таємний королівський ревізор, стражник або володар.',
      'Удавана аварія', 'Намочене зерно', 'Крадіжка з домішкою піску', 'Підроблені міри', 'Ланцюжок хабарів у коморі',
      'Кажуть, податковий човен з {from} затонув, але «потопленого» човняра бачили на портовому ринку.', 'Податкове зерно з {prov} у столичній коморі гріється й гниє.', 'На портові ринки {prov} хлинув дешевий рис невідомого походження. На дні мішків пісок.', 'Люди в {from} шепочуть, що цього року міри податку були надто великі.', 'Човнярі на пристанях річки Хан усюди позичають гроші. Будинок коморного писаря раптом побільшав.',
      'Підозра: {kind} — {from}, {prov}. Що перевірити спершу? Доказів: {ev}', 'Звірити книги', 'Найняти пірнальників оглянути затонулий човен', 'Самому виміряти міри комори', 'Розпитати селян', 'Стежити за човнярами', 'Вислідити крадений рис', 'Спостерігати за будинком писаря', 'Перевірити статки підозрюваних', 'Доручити нагляд управителю', 'Припинити', 'Є зачіпка. Доказів більшає.', 'Марно. Схоже, вони щось помітили.',
      '{who} тихо простягає в’язку монет. «{amt} нян. Може, ви нічого не бачили?»', 'Взяти', 'Відмовитися', 'Ви взяли гроші. Справу зам’яли.', 'Ви відмовилися. Вони плутаються в словах.', 'крадії зерна',
      'Ви спіймали: {who}! Із {lost} вкрадених мішків повернуто {rec}. Нагорода {pay} нян · Слава +{fame}', 'Частина поверненого зерна пішла до вашого складу.', 'Вони втекли.', 'Доказів поки замало. Доведеться перевірити пізніше.',
      'Королівський наказ! Вирушайте до {prov} таємним королівським ревізором і знайдіть, де витікає податкове зерно.', 'Прийняти наказ', 'Відмовитися', 'Тепер ви таємний королівський ревізор провінції {prov}. Ви вирушаєте з кінською табличкою за пазухою.', 'Строк ревізора скінчився. Спіймано {c} · Упущено {m}',
      'Королівський ревізор · {prov}', 'Стражник', 'Володар', 'Тридцять чотири податкові човни з Кьонсану затонули разом! Потонуло близько тисячі веслярів.', 'Дев’ятнадцять із двадцяти двох човнів комори Попсон затонули біля Відо! Двір підозрює навмисність.', 'Кажуть, податкове зерно з {prov} знову витекло.',
      'наглядач і човнярі', 'човнярі', 'писар і човнярі', 'писарі повітового начальника', 'столичні коморні писарі', 'Недостатньо грошей.'],
    th: ['การขนส่งข้าวภาษี', 'บัญชีขนส่งข้าวภาษีและเที่ยวที่น่าสงสัย', 'การขนส่งข้าวภาษี', 'ทุกฤดูใบไม้ผลิ ยุ้งฉางของแต่ละมณฑลส่งข้าวภาษีทางเรือและเกวียนไปยังยุ้งหลวงที่ฮันยาง ระหว่างทางข้าวมักหายไป', 'มณฑล', 'ยุ้งฉาง', 'กระสอบ', 'สถานะ', 'กำลังเดินทาง', 'ถึงแล้ว', 'รายงานว่าจม', 'น่าสงสัย', 'จับได้', 'หลุดมือ', 'สืบสวน', 'ปีนี้ยังไม่มีการขนส่ง', 'สืบสวนได้เฉพาะผู้ตรวจการลับของราชสำนัก ตำรวจ หรือเจ้าเมือง',
      'แกล้งทำเรือแตก', 'แช่น้ำข้าว', 'ขโมยแล้วผสมทราย', 'โกงตวง', 'สายสินบนยุ้งหลวง',
      'ว่ากันว่าเรือภาษีจาก{from}จม แต่คนแจวเรือที่ว่าจมน้ำตายกลับถูกพบที่ตลาดท่าเรือ', 'ข้าวภาษีจาก{prov}ที่ถึงยุ้งหลวงเริ่มร้อนและเน่า', 'ข้าวราคาถูกไม่ทราบที่มาท่วมตลาดท่าเรือใน{prov} ก้นกระสอบมีทรายปน', 'ชาว{from}กระซิบว่าปีนี้ถังตวงภาษีใหญ่ผิดปกติ', 'คนแจวเรือที่ท่าแม่น้ำฮันเที่ยวยืมเงิน บ้านเสมียนยุ้งหลวงใหญ่ขึ้นทันตา',
      'สงสัยว่า{kind} — {from}, {prov} ตรวจอะไรก่อน? หลักฐานตอนนี้ {ev}', 'เทียบบัญชี', 'จ้างนักดำน้ำตรวจเรือที่จม', 'ตวงถังของยุ้งฉางเอง', 'สอบถามชาวบ้าน', 'สะกดรอยคนแจวเรือ', 'ตามรอยข้าวที่ขโมย', 'เฝ้าบ้านเสมียน', 'ตรวจทรัพย์สินผู้ต้องสงสัย', 'ให้ผู้ดูแลเฝ้าแทน', 'เลิก', 'ได้เบาะแส หลักฐานเพิ่มขึ้น', 'เสียเที่ยว ดูเหมือนพวกนั้นจะรู้ตัว',
      '{who}ยื่นห่อเงินให้อย่างเงียบ ๆ "{amt} นยาง ถือว่าไม่เห็นอะไรเถิด"', 'รับ', 'ปฏิเสธ', 'คุณรับเงิน เรื่องนี้ถูกเก็บเงียบ', 'คุณปฏิเสธ พวกนั้นพูดติดขัด', 'แก๊งขโมยข้าว',
      'จับ{who}ได้! จากข้าวที่ถูกขโมย {lost} กระสอบ ได้คืน {rec} กระสอบ รางวัล {pay} นยาง · ชื่อเสียง +{fame}', 'ข้าวที่ได้คืนส่วนหนึ่งเข้าโกดังของคุณ', 'พวกนั้นหนีไปได้', 'หลักฐานยังไม่พอ ต้องกลับมาดูอีก',
      'มีพระราชโองการ! จงไปยัง{prov}ในฐานะผู้ตรวจการลับ แล้วหาว่าข้าวภาษีรั่วไหลที่ใด', 'รับพระราชโองการ', 'ปฏิเสธ', 'คุณเป็นผู้ตรวจการลับแห่ง{prov}แล้ว ออกเดินทางพร้อมป้ายม้าซ่อนไว้', 'วาระผู้ตรวจการลับจบแล้ว จับได้ {c} · หลุดมือ {m}',
      'ผู้ตรวจการลับ · {prov}', 'ตำรวจ', 'เจ้าเมือง', 'เรือภาษีจากคย็องซังสามสิบสี่ลำจมพร้อมกัน! ฝีพายราวพันคนจมน้ำตาย', 'เรือของยุ้งพ็อบซ็อง 19 จาก 22 ลำจมนอกเกาะวีโด! ราชสำนักสงสัยว่าจงใจจม', 'มีข่าวลือว่าข้าวภาษีจาก{prov}รั่วไหลอีกแล้ว',
      'ผู้คุมและคนแจวเรือ', 'พวกคนแจวเรือ', 'เสมียนและคนแจวเรือ', 'เสมียนของเจ้าเมือง', 'เสมียนยุ้งหลวง', 'เงินไม่พอ'],
    ar: ['شحنات حبوب الضريبة', 'دفاتر نقل الضريبة والشحنات المريبة', 'شحنات حبوب الضريبة', 'في كل ربيع يرسل مخزن كل إقليم حبوب الضريبة بالسفن والعربات إلى مخازن العاصمة في هانيانغ. وكثيرًا ما تختفي الحبوب في الطريق.', 'الإقليم', 'المخزن', 'أكياس', 'الحالة', 'في الطريق', 'وصلت', 'أُبلغ عن غرقها', 'مريبة', 'قُبض عليهم', 'أفلتوا', 'تحقيق', 'لا شحنات هذا العام بعد.', 'لا يحقق إلا مفتش ملكي سري أو شرطي أو سيد إقطاعي.',
      'غرق مزيف', 'حبوب مبللة', 'سرقة مع خلط الرمل', 'مكاييل مزورة', 'سلسلة رشى المخزن',
      'يقال إن سفينة ضريبة من {from} غرقت، لكن البحار الذي قيل إنه غرق شوهد في سوق الميناء.', 'حبوب ضريبة {prov} التي وصلت مخزن العاصمة تسخن وتتعفن.', 'أرز رخيص مجهول المصدر يغمر أسواق موانئ {prov}. في قاع الأكياس رمل.', 'يتهامس أهل {from} بأن مكاييل الضريبة كانت كبيرة على غير العادة هذا العام.', 'بحارة أرصفة نهر هان يقترضون المال في كل مكان. وبيت كاتب المخزن كبر فجأة.',
      'اشتباه في {kind} — {from}، {prov}. بماذا نبدأ؟ الأدلة حتى الآن {ev}', 'مقارنة الدفاتر', 'استئجار غواصين لفحص السفينة الغارقة', 'قياس مكاييل المخزن بنفسك', 'سؤال القرويين', 'تعقب البحارة', 'تتبع الأرز المسروق', 'مراقبة بيت الكاتب', 'فحص ثروة المشتبه بهم', 'تكليف وكيلك بالمراقبة', 'توقف', 'وجدت خيطًا. الأدلة تزداد.', 'ذهب الجهد سدى. يبدو أنهم انتبهوا.',
      'يمد {who} صرة نقود في صمت. «{amt} نيانغ. لعلك لم ترَ شيئًا؟»', 'اقبل', 'ارفض', 'أخذت المال. دُفنت القضية.', 'رفضت. تلعثموا في الكلام.', 'لصوص الحبوب',
      'قبضت على {who}! من {lost} كيسًا مسروقًا استُعيد {rec}. المكافأة {pay} نيانغ · الشهرة +{fame}', 'ذهب جزء من الحبوب المستعادة إلى مخزنك.', 'لقد فروا.', 'الأدلة غير كافية بعد. يجب النظر مجددًا لاحقًا.',
      'بأمر الملك! اذهب إلى {prov} مفتشًا ملكيًا سريًا واكتشف أين تتسرب حبوب الضريبة.', 'قبول الأمر', 'رفض', 'أصبحت المفتش الملكي السري لـ{prov}. تنطلق ولوح الخيل مخبأ معك.', 'انتهت ولايتك مفتشًا. قُبض {c} · أفلت {m}',
      'مفتش ملكي · {prov}', 'شرطي', 'سيد', 'غرقت أربع وثلاثون سفينة ضريبة من غيونغسانغ دفعة واحدة! غرق نحو ألف بحار.', 'غرقت تسع عشرة من اثنتين وعشرين سفينة لمخزن بوبسونغ قرب ويدو! البلاط يشك في أن ذلك متعمد.', 'يقال إن حبوب ضريبة {prov} تسربت مجددًا.',
      'المشرف والبحارة', 'البحارة', 'الكاتب والبحارة', 'كتبة الحاكم', 'كتبة مخزن العاصمة', 'المال لا يكفي.']
  };
  const PROV_T = { 전라: ['전라도', 'Jeolla'], 경상: ['경상도', 'Gyeongsang'], 충청: ['충청도', 'Chungcheong'], 황해: ['황해도', 'Hwanghae'], 강원: ['강원도', 'Gangwon'] };
  const lang = () => { try { return window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  function tx() { const a = RAW[lang()] || RAW.en; const o = {}; K.forEach((k, i) => { o[k] = a[i] != null ? a[i] : RAW.en[i]; }); return o; }
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
  const provN = p => (PROV_T[p] ? (lang() === 'ko' ? PROV_T[p][0] : PROV_T[p][1]) : p);
  const cityN = id => { try { const c = G.cities[id]; return c ? c.name : id; } catch (e) { return id; } };
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1));
  const clampv = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const mIdx = () => G.y * 12 + G.m;
  const fmtN = n => { try { return typeof fmt === 'function' ? fmt(n) : String(Math.round(n)); } catch (e) { return String(Math.round(n)); } };
  const riceP = () => { try { return (typeof GOODS !== 'undefined' && GOODS['쌀']) || 20; } catch (e) { return 20; } };
  const stat = k => { try { return typeof eff === 'function' ? eff(k) : ((G.p.st && G.p.st[k]) || 40); } catch (e) { return 40; } };

  /* ---- 저장 ---- */
  function S() {
    if (typeof G === 'undefined' || !G || !G.p) return null;
    let s = G.joun; if (!s || typeof s !== 'object') s = G.joun = {};
    if (!Array.isArray(s.ships)) s.ships = []; if (!Array.isArray(s.bribes)) s.bribes = [];
    if (!s.last || typeof s.last !== 'object') s.last = {}; if (!s.stats || typeof s.stats !== 'object') s.stats = {};
    if (typeof s.seq !== 'number') s.seq = 1; return s;
  }
  const subs = { bribe: [], catch: [] };
  function emit(k, v) { for (const f of subs[k]) { try { f(v); } catch (e) { console.error('jounbu1209', e); } } }
  function addBribe(from, to, amount, why) { const s = S(); if (!s) return; const e = [G.y, G.m, from, to, Math.round(amount || 0), why || '']; s.bribes.push(e); if (s.bribes.length > 200) s.bribes.shift(); emit('bribe', e); return e; }

  /* ---- 처지 ---- */
  function insp() { const s = S(); return s && s.insp && s.insp.until > mIdx() ? s.insp : null; }
  const isPolice = () => { try { return G.p.prof === 'police'; } catch (e) { return false; } };
  const ownProv = pv => { try { return Object.values(G.cities).some(c => c.owner === 'player' && c.prov === pv); } catch (e) { return false; } };
  function canSee(sh) {
    const i = insp(); if (i && i.prov === sh.prov) return 'insp';
    if (isPolice() && POLICE_K.includes(sh.kind)) return 'police';
    if ((ownProv(sh.prov) || (G.cities[sh.from] && G.cities[sh.from].owner === 'player')) && LORD_K.includes(sh.kind)) return 'lord';
    return null;
  }

  /* ---- 확률 ---- */
  function theftP(pv) {
    const s = S(); let p = P_BASE; const cs = Object.values(G.cities).filter(c => c.prov === pv && c.nation === 'joseon');
    let iss = 0; for (const c of cs) for (const x of (c.issues || [])) if (x && (x.k === 'corrupt' || x.k === 'taxevade' || x.id === 'corrupt' || x.id === 'taxevade' || x.type === 'corrupt' || x.type === 'taxevade')) iss++;
    p += Math.min(0.08, iss * 0.03);
    const mind = cs.length ? cs.reduce((a, c) => a + (c.mind || 50), 0) / cs.length : 50; if (mind < 40) p += 0.04;
    if (G.y >= 1800 && G.y <= 1863) p += 0.08; else if (G.y >= 1700) p += 0.04;
    try { if (typeof has === 'function' && has('n_anticorr')) p -= 0.08; } catch (e) { }
    try { if (typeof corpsList === 'function' && corpsList().some(e => e.k === 'tax')) p -= 0.06; } catch (e) { }
    if (cs.some(c => (c.bld || []).includes('uigeumbu'))) p -= 0.05;
    if (s.last[pv] && mIdx() - s.last[pv] < 12) p -= 0.10;
    return clampv(p, P_MIN, P_MAX);
  }
  function pickKind(pv) { const ks = Object.keys(KINDS).filter(k => !(k === 'gopae' && pv === '경상' && Math.random() < 0.5)); const tot = ks.reduce((a, k) => a + KINDS[k].w, 0); let r = Math.random() * tot; for (const k of ks) { r -= KINDS[k].w; if (r <= 0) return k; } return ks[0]; }

  /* ---- 한 해 운송 만들기 ---- */
  function makeYear() {
    const s = S(); if (!s) return; s.y = G.y;
    const pops = {}; let tot = 0; for (const pv of Object.keys(SHIPS)) { pops[pv] = Object.values(G.cities).filter(c => c.prov === pv && c.nation === 'joseon').reduce((a, c) => a + (c.pop || 0), 0) || 1; tot += pops[pv]; }
    const perShip = G.y < 1500 ? 600 : G.y < 1700 ? 800 : 1000;
    for (const pv of Object.keys(SHIPS)) {
      const n = SHIPS[pv], sok = YEAR_SOK * pops[pv] / tot / n;
      for (let i = 0; i < n; i++) { const dep = ri(Math.max(2, G.m), 5); const from = DEPOT[pv][i % DEPOT[pv].length]; if (!G.cities[from]) continue;
        s.ships.push({ id: s.seq++, y: G.y, prov: pv, from, dep, arr: dep + FAR[pv], sok: Math.round(sok * rnd(0.85, 1.15)), boats: Math.max(1, Math.round(sok / perShip)), st: 'wait' }); }
    }
    s.ships = s.ships.filter(x => x.y >= G.y - 1);
    s.stats[G.y] = s.stats[G.y] || { n: 0, theft: 0, caught: 0, missed: 0, lost: 0, rec: 0 };
  }
  function doTheft(sh, kind, frac) {
    const s = S(); const K0 = KINDS[kind]; sh.kind = kind; sh.lost = Math.round(sh.sok * (frac != null ? frac : rnd(K0.lost[0], K0.lost[1]))); sh.ev = 0; sh.open = mIdx(); sh.st2 = 'sus';
    const c = G.cities[sh.from]; if (c) c.mind = clampv((c.mind || 50) - ri(K0.mind[0], K0.mind[1]), 0, 100);
    try { if (window.Wealth1209 && window.Wealth1209.loot) window.Wealth1209.loot(c, sh.lost, 1); } catch (e) { }   // 빼돌린 곡식 → 그 고을 향리·수령·사공·장물 상인 칸 돈(전국민 재산)
    if (kind === 'maljil') for (const x of Object.values(G.cities)) if (x.prov === sh.prov && x.nation === 'joseon' && x !== c) x.mind = clampv((x.mind || 50) - 1, 0, 100);
    try { if (typeof addHope === 'function') addHope(-0.3, 'joun'); } catch (e) { }
    const st = s.stats[G.y]; if (st) { st.theft++; st.lost += sh.lost; }
    let who = canSee(sh); if (who === 'police' && Math.random() > 0.6) who = null; const T = tx();   // 포졸은 경강 단계 단서만 60%
    if (who) { sh.clue = who; G.news.push('!' + fill(T['c_' + kind], { from: cityN(sh.from), prov: provN(sh.prov) })); }
    else if (Math.random() < 0.12) G.news.push(fill(T.rumor, { prov: provN(sh.prov) }));
  }
  function monthTick() {
    const s = S(); if (!s || !G.cities || G.y > END_YEAR) return; const T = tx();
    if (G.m >= 2 && G.m <= 5 && s.y !== G.y) makeYear();
    for (const sh of s.ships) {
      if (sh.y !== G.y) continue;
      if (sh.st === 'wait' && G.m >= sh.dep) {
        sh.st = 'go'; const st = s.stats[G.y]; if (st) st.n++;
        if (Math.random() < theftP(sh.prov)) doTheft(sh, pickKind(sh.prov));
      } else if (sh.st === 'go' && G.m >= sh.arr) sh.st = sh.kind === 'gopae' ? 'sunk' : 'arr';
    }
    // 역사 사건
    if (G.m === 5 && !s['h' + G.y]) {
      if (G.y === 1403 || G.y === 1767) { s['h' + G.y] = 1; const pv = G.y === 1403 ? '경상' : '전라'; const from = G.y === 1403 ? 'chungju' : 'yeonggwang';
        const sh = { id: s.seq++, y: G.y, prov: pv, from, dep: 5, arr: 5, sok: G.y === 1403 ? 10000 : 15000, boats: G.y === 1403 ? 34 : 22, st: 'sunk' }; s.ships.push(sh);
        const st = s.stats[G.y] || (s.stats[G.y] = { n: 0, theft: 0, caught: 0, missed: 0, lost: 0, rec: 0 }); st.n++;
        G.news.push('!' + T[G.y === 1403 ? 'h1403' : 'h1767']); doTheft(sh, 'gopae', G.y === 1403 ? 0.95 : 0.6);
        if (G.y === 1767 && !insp() && eligible()) Q.push(() => offer('전라')); }
    }
    // 기한 지남
    for (const sh of s.ships) if (sh.st2 === 'sus' && mIdx() - sh.open >= EXPIRE_M) { sh.st2 = 'missed'; const st = s.stats[sh.y]; if (st) st.missed++; const i = s.insp; if (i && i.prov === sh.prov && sh.open < i.until) i.miss = (i.miss || 0) + 1; }
    // 암행어사: 임명·임기 끝
    if (s.insp && !s.insp.done && mIdx() >= s.insp.until) { s.insp.done = 1; const i = s.insp; Q.push(async () => { G.p.fame = (G.p.fame || 0) + (i.caught || 0) * 10 - (i.miss >= 2 ? 5 : 0); try { if (typeof familiesNow === 'function') for (const f of familiesNow()) G.favor[f[0]] = (G.favor[f[0]] || 0) + (i.caught || 0) * 4; } catch (e) { } await say(fill(T.i_end, { c: i.caught || 0, m: i.miss || 0 })); }); }
    if (G.m === 1 && !insp() && eligible() && Math.random() < 0.35) { const ps = Object.keys(SHIPS); Q.push(() => offer(ps[ri(0, ps.length - 1)])); }
  }
  function eligible() { try { const p = G.p; return !G.king && (p.rank || 0) >= 2 && (p.fame || 0) >= 120 && p.prof !== 'king' && p.prof !== 'queen'; } catch (e) { return false; } }
  async function offer(pv) {
    const T = tx(); const k = await ask(fill(T.iq, { prov: provN(pv) }), [T.i_yes, T.i_no], { n: '선전관', seed: 1209, sex: 'm', age: 45 });
    if (k !== 0) return; const s = S(); s.insp = { prov: pv, from: mIdx(), until: mIdx() + 12, caught: 0, miss: 0 }; G.p.fame = (G.p.fame || 0) + 5;
    await say(fill(T.i_start, { prov: provN(pv) }));
  }

  /* ---- 조사 ---- */
  function actsFor(role, sh) {
    const a = role === 'insp' ? ['ledger', sh.kind === 'gopae' ? 'dive' : sh.kind === 'maljil' ? 'measure' : 'wealth', 'ask']
      : role === 'police' ? ['fence', 'tail', 'watch'] : ['ledger', (G.ret && G.ret.length) ? 'gov' : 'measure', 'ask'];
    return a;
  }
  async function investigate(id) {
    const s = S(); const sh = s.ships.find(x => x.id === id); if (!sh || sh.st2 !== 'sus') return; const role = canSee(sh) || sh.clue; const T = tx();
    if (!role) { await say(T.noRole); return; }
    const who = T['w_' + sh.kind]; let bribed = false; const jw = (t) => { try { return typeof jo === 'function' ? jo(who, t) : who; } catch (e) { return who; } }; const whoI = jw('이'), whoO = jw('을');
    for (let step = 0; step < 3 && sh.ev < 60; step++) {
      const acts = actsFor(role, sh); const k = await ask(fill(T.q, { kind: T['k_' + sh.kind], prov: provN(sh.prov), from: cityN(sh.from), ev: sh.ev }), acts.map(a => T['a_' + a]).concat([T.a_stop]));
      if (k == null || k >= acts.length) break; const a = acts[k];
      if (a === 'dive') { if (G.p.money < 200) { await say(T.noMoney); continue; } G.p.money -= 200; }
      try { await spend(1, 10); } catch (e) { }
      const pr = clampv(0.35 + (stat(ACTS[a]) - 40) / 100 + (a === 'gov' ? 0.1 : 0), 0.15, 0.85);
      let wclue = ''; if (a === 'wealth') { try { if (window.Wealth1209 && window.Wealth1209.riseText) wclue = window.Wealth1209.riseText(sh.from); } catch (e) { } }   // 관련자 재산 살피기: 재산 급증한 관리 단서
      if (Math.random() < pr) { sh.ev = Math.min(100, sh.ev + ri(25, 40)); await say(T.ok + (wclue ? ' ' + wclue : '')); if (wclue) sh.ev = Math.min(100, sh.ev + 10); } else { sh.ev = Math.min(100, sh.ev + ri(3, 8)); await say(T.fail); }
      if (step === 0 && sh.ev < 60 && Math.random() < 0.35) {
        const amt = clampv(Math.round(sh.lost * riceP() * 0.02), 100, 3000);
        const b = await ask(fill(T.bq, { who, whoI, amt: fmtN(amt) }), [T.b_take, T.b_ref]);
        if (b === 0) { G.p.money += amt; G.p.fame = Math.max(0, (G.p.fame || 0) - 3); addBribe(who, 'player', amt, '조운 눈감기'); try { if (window.Wealth1209) window.Wealth1209.give(G.cities[sh.from], 'jg2', -amt / 5); } catch (e) { } sh.st2 = 'missed'; const st = s.stats[sh.y]; if (st) st.missed++; bribed = true; await say(T.b_taken); break; }
        sh.ev = Math.min(100, sh.ev + 10); await say(T.b_refd);
      }
    }
    if (bribed) return;
    if (sh.ev < 60) { await say(T.notyet); return; }
    let win = true; try { if (typeof fight === 'function') win = await fight(30 + ri(0, 40), T.fightL); } catch (e) { }
    if (!win) { sh.ev = Math.max(0, sh.ev - 20); await say(T.fled); return; }
    const rec = Math.round(sh.lost * rnd(REC[0], REC[1])); const pay = clampv(Math.round(rec * riceP() * 0.1), 150, 2500); const fame = 5 + Math.min(15, Math.round(rec / 500));
    sh.st2 = 'caught'; sh.rec = rec; try { if (window.Wealth1209 && window.Wealth1209.loot) window.Wealth1209.loot(G.cities[sh.from], rec, -1); } catch (e) { } s.last[sh.prov] = mIdx(); G.p.money += pay; G.p.fame = (G.p.fame || 0) + fame;
    const st = s.stats[sh.y]; if (st) { st.caught++; st.rec += rec; }
    const c = G.cities[sh.from]; if (c) c.mind = clampv((c.mind || 50) + ri(3, 6), 0, 100);
    try { if (typeof addHope === 'function') addHope(0.5, 'joun'); } catch (e) { }
    const i = insp(); if (i && i.prov === sh.prov) { i.caught = (i.caught || 0) + 1; try { if (typeof familiesNow === 'function') for (const f of familiesNow()) G.favor[f[0]] = (G.favor[f[0]] || 0) + 3; } catch (e) { } }
    let lordNote = '';
    if (role === 'lord') { try { const cid = (G.cities[sh.from] && G.cities[sh.from].owner === 'player') ? sh.from : (Object.values(G.cities).find(x => x.owner === 'player' && x.prov === sh.prov) || {}).id;
      if (cid && typeof wareOf === 'function') { const w = wareOf(cid); const room = (typeof wareCap === 'function' ? wareCap(cid) : 9999) - (typeof wareLoad === 'function' ? wareLoad(cid) : 0); const u = Math.max(0, Math.min(room, Math.round(rec / 10))); if (u > 0) { w['쌀'] = (w['쌀'] || 0) + u; lordNote = ' ' + T.gotLord; } } } catch (e) { } }
    emit('catch', { prov: sh.prov, from: sh.from, kind: sh.kind, who, stolen: sh.lost, recovered: rec, y: G.y, m: G.m, role });
    await say(fill(T.got, { who, whoO, lost: fmtN(sh.lost), rec: fmtN(rec), pay: fmtN(pay), fame }) + lordNote);
  }

  /* ---- 창 ---- */
  function open() {
    const s = S(); if (!s) return; const T = tx(); const role = insp() ? fill(T.r_insp, { prov: provN(insp().prov) }) : isPolice() ? T.r_police : Object.values(G.cities).some(c => c.owner === 'player') ? T.r_lord : '';
    const rows = s.ships.filter(x => x.y === G.y || (x.st2 === 'sus' && x.clue)).sort((a, b) => b.id - a.id).map(x => {
      const stt = x.st2 === 'caught' ? T.caught : x.st2 === 'missed' && x.clue ? T.missed : (x.st2 === 'sus' && x.clue) ? T.sus : x.st === 'sunk' ? T.sunk : x.st === 'arr' ? T.arr : x.st === 'go' ? T.go : '';
      const btn = x.st2 === 'sus' && x.clue && canSee(x) ? `<button class="mini-btn" data-jb="${x.id}">${T.inv}</button>` : '';
      return `<tr><td>${provN(x.prov)}</td><td>${cityN(x.from)}</td><td style="text-align:right">${fmtN(x.sok)}</td><td>${stt}${x.clue && x.kind ? ' · ' + T['k_' + x.kind] : ''}</td><td>${btn}</td></tr>`; }).join('');
    const html = `<p class="sub">${T.sub}</p>${role ? `<p><b>${role}</b></p>` : ''}<div class="tscroll" style="max-height:380px"><table class="tbl"><tr><th>${T.cProv}</th><th>${T.cFrom}</th><th>${T.cSok}</th><th>${T.cSt}</th><th></th></tr>${rows || `<tr><td colspan="5">${T.none}</td></tr>`}</table></div>`;
    openWin(T.title, html, w => { w.querySelectorAll('[data-jb]').forEach(b => b.addEventListener('click', async () => { try { closeWin(); } catch (e) { } const ob = UI.busy; UI.busy = true; try { await investigate(+b.dataset.jb); } finally { UI.busy = ob; try { refresh(); } catch (e) { } } })); });
  }

  /* ---- 연결 ---- */
  const Q = [];
  if (typeof monthly === 'function') { const _mo = monthly; window.monthly = monthly = function () { const r = _mo.apply(this, arguments); try { monthTick(); } catch (e) { console.error('jounbu1209', e); } return r; }; }
  if (typeof passDays === 'function') { const _pd = passDays; window.passDays = passDays = async function () { const r = await _pd.apply(this, arguments);
    if (Q.length && !UI._jbBusy && typeof G !== 'undefined' && G && G.p) { UI._jbBusy = true; const ob = UI.busy; UI.busy = true; try { while (Q.length) { const f = Q.shift(); try { await f(); } catch (e) { console.error('jounbu1209', e); } } } finally { UI._jbBusy = false; UI.busy = ob; } }
    return r; }; }
  if (typeof bActions === 'function') { const _ba = bActions; window.bActions = bActions = function (id, c) { const A = _ba.apply(this, arguments); try { if (id === 'gwana' && G && G.p && G.y <= END_YEAR) { const T = tx(); A.push({ l: T.btn, note: T.note, fn: () => open() }); } } catch (e) { console.error('jounbu1209', e); } return A; }; }
  window.Jounbu1209 = { open, investigate, inspector: () => insp(), cases: () => { const s = S(); return s ? s.ships.slice() : []; }, bribeLog: () => { const s = S(); return s ? s.bribes.slice() : []; },
    addBribe, onBribe: f => subs.bribe.push(f), onCatch: f => subs.catch.push(f), stats: () => { const s = S(); return s ? s.stats : {}; }, theftP, monthTick, _offer: offer, K, RAW };
})();
