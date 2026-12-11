/* timeheroes1130_pt.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: 'Gwanggaeto, o Grande', realName: 'Go Dam-deok', hj: '廣開土大王', title: 'Grande Rei Yeongnak',
      era: 'Goguryeo', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: 'Caçador a cavalo do norte', trueJob: 'Grande Rei Yeongnak de Goguryeo',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: 'Formação de Cavalaria de Ferro', desc: 'Poder de combate da cavalaria +30%, velocidade de marcha ao norte +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Dizem que um gigante a cavalo encara o outro lado do rio Amnok nos mercados de Pyongyang e Hoeryong.',
      rumor: 'Um gigante que expulsa a cavalaria jurchen com um único cavalo apareceu perto de Pyongyang e Hoeryong. Seus olhos parecem os de um imperador.',
      quote: 'Como as vastas terras de Goguryeo encolheram tanto! Vamos reabrir Liaodong!',
      cutsceneLine: 'Atravessando mil anos, o estandarte de Yeongnak tremula de novo ao vento do norte.',
      bio: '19º rei de Goguryeo. Coroado aos dezoito anos, subjugou Baekje, os khitan, os sushen e o Yan Posterior, salvou Silla e reinou como hegemon do Nordeste Asiático. Seu pesar por morrer aos trinta e nove rasgou uma fenda no tempo, e ele desceu ao norte de Joseon.',
      chron: [[391, 'Coroado 19º rei de Goguryeo, proclama a era Yeongnak'], [396, 'Subjuga 58 fortalezas e 700 vilas de Baekje'], [400, 'Salva Silla e repele os piratas wa'], [412, 'Morre; ergue-se a Estela de Gwanggaeto']]
    },
    {
      id: 'eulji', n: 'Eulji Mundeok', realName: 'Eulji Mundeok', hj: '乙支文德', title: 'Estrategista do Salsu',
      era: 'Goguryeo', reign: 'Batalha de Salsu de 612', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: 'Barqueiro do rio Cheongcheon', trueJob: 'Grande Primeiro-Ministro de Goguryeo',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: 'Tática da Inundação de Salsu', desc: 'Baixas inimigas em defesa e defesa de cerco +35%, oratória diplomática +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Um estranho barqueiro idoso que recita poemas de cinco caracteres fica na travessia do Cheongcheon, em Anju.',
      rumor: 'Dizem que o velho barqueiro da travessia do Cheongcheon em Anju recita planos para aniquilar um grande exército só de olhar a profundidade do rio.',
      quote: 'Sua estratégia divina atravessou os céus; agora, conhecendo o contentamento, que tal se retirar?',
      cutsceneLine: 'Sobre as ondas do Cheongcheon ecoa o poema que engoliu o exército Sui há mil anos.',
      bio: 'Famoso general e ministro do rei Yeongyang de Goguryeo. Em 612 esmagou a invasão Sui de 1,13 milhão de soldados com recuos fingidos e a Batalha de Salsu. Mil anos depois, senta-se de novo na travessia do Cheongcheon, vigiando os movimentos do inimigo.',
      chron: [[612, 'Esmaga o destacamento Sui de 300.000 homens de Yu Zhongwen no Salsu (rio Cheongcheon)'], [612, 'Escreve o poema ao general Sui Yu Zhongwen']]
    },
    {
      id: 'gyebaek', n: 'Gyebaek', realName: 'Gyebaek', hj: '階伯', title: 'General Jurado de Morte de Hwangsanbeol',
      era: 'Baekje', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: 'Mestre de artes marciais de Gongsanseong', trueJob: 'Grande General Dalsol de Baekje',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: 'Cinco Mil Jurados de Morte', desc: 'Ataque aliado +40% em desvantagem numérica, imune à perda de moral' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: 'Um mestre taciturno do dojo de Gongju poli uma espada manchada de sangue todas as noites.',
      rumor: 'No dojo do yamen de Gongju há um espadachim que luta cada combate como se sua vida estivesse em jogo. Parece carregar uma história profunda.',
      quote: 'Nesta vida não lutarei para morrer, mas para viver e proteger o povo.',
      cutsceneLine: 'Contra o poente vermelho de Hwangsanbeol, o último general jurado de morte de Baekje saca a espada mais uma vez.',
      bio: 'Dalsol de Baekje sob o rei Uija. Em 660, com 5.000 homens jurados de morte, repeliu quatro vezes os 50.000 soldados de Silla de Kim Yu-sin em Hwangsanbeol, lutando até o fim. Um guerreiro indomável que pousou às margens do rio Geum carregando a mágoa de um reino caído.',
      chron: [[660, 'Lidera 5.000 homens jurados de morte, vence 4 batalhas em Hwangsanbeol e então tomba gloriosamente']]
    },
    {
      id: 'kimyusin', n: 'Kim Yu-sin', realName: 'Kim Yu-sin', hj: '金庾信', title: 'Grande Rei Heungmu',
      era: 'Silla', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: 'Grão-mestre do dojo de Gyeongju', trueJob: 'Grande Gakgan de Silla',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: 'Yonghwa Hyangdo', desc: 'Treinamento da unidade +5 automático por mês, sucesso de aliança diplomática +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: 'Um velho general digno ensina a disciplina dos Hwarang na academia e no dojo de Gyeongju.',
      rumor: 'Um velho general cuja esgrima poderia partir as rochas de Danseoksan apareceu em Gyeongju. Jovens guerreiros acorrem a ele como nuvens.',
      quote: 'Para realizar um grande feito, é preciso antes cortar os próprios desejos. A lei militar é a espinha dorsal da nação.',
      cutsceneLine: 'Enquanto a espada de Danseoksan ressoa, o general de Silla que uniu os Três Reinos avança.',
      bio: 'Famoso general que liderou os Hwarang Yonghwa Hyangdo à vitória em Hwangsanbeol, na Fortaleza de Maeso e em Gibeolpo, completando a unificação dos Três Reinos. Honrado postumamente como Grande Rei Heungmu, busca restaurar a disciplina de uma Joseon vacilante.',
      chron: [[609, 'Torna-se Hwarang aos 15 anos e forma o Yonghwa Hyangdo'], [660, 'Vitória na Batalha de Hwangsanbeol'], [668, 'Conquista Goguryeo e lidera a unificação dos Três Reinos'], [673, 'Morre; honrado postumamente como Grande Rei Heungmu']]
    },
    {
      id: 'gungye', n: 'Gungye', realName: 'Gungye', hj: '弓裔', title: 'Buda Maitreya · Senhor de Taebong',
      era: 'Taebong', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: 'Monge de montanha caolho (taoísta)', trueJob: 'Senhor Maitreya de Taebong',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: 'Leitura da Mente Gwansim', desc: 'Espionagem e coleta de informações +40%, detecção precoce de fraudes e conspirações de rebelião' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: 'Um monge de tapa-olho dourado que enxerga o coração das pessoas fica numa taverna de Chuncheon ou Gaeseong.',
      rumor: 'No mercado de Chuncheon há um monge caolho; basta um olhar dele e funcionários corruptos confessam seus crimes por conta própria. Coisa estranha.',
      quote: 'Quem acabou de tossir! ...Mas em seus olhos não há mentira.',
      cutsceneLine: 'Além do tapa-olho dourado, brilha o olhar de Maitreya, que enxerga todas as mentiras sob o céu.',
      bio: 'Filho renegado da casa real de Silla que fundou o Later Goguryeo (Taebong). Abriu uma era turbulenta com oratória brilhante e reformas, mas sua loucura no fim da vida o fez ser deposto por Wang Geon. Tendo cruzado o tempo, se será salvador ou tirano depende de seu senhor.',
      chron: [[901, 'Funda o Later Goguryeo'], [904, 'Muda o nome do estado para Majin e transfere a capital para Cheorwon'], [911, 'Muda o nome do estado para Taebong'], [918, 'Deposto pelo golpe de Wang Geon e morre']]
    },
    {
      id: 'ganggamchan', n: 'Gang Gam-chan', realName: 'Gang Gam-chan', hj: '姜邯贊', title: 'Encarnação da Estrela Literária',
      era: 'Goryeo', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: 'Fisionomista de Nakseongdae · velho mestre de aldeia', trueJob: 'Comandante Supremo de Goryeo',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: 'Tempestade de Gwiju', desc: 'Pesquisa +25%, baixas aliadas na chuva e na defesa de cerco -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: 'Um velho mestre pequeno mas erudito, conhecedor do céu noturno e da arte da guerra, vive numa academia em Hanyang ou Uiju.',
      rumor: 'O velho mestre baixinho da academia de Hanyang previu um temporal três dias antes só pelo vento. Não é um letrado comum.',
      quote: 'Um general deve ler os ventos do céu e os cursos d\'água da terra antes de sua lâmina.',
      cutsceneLine: 'Quando a Estrela Literária cai do céu noturno, o velho ministro que derrotou cem mil khitan sorri.',
      bio: 'Famoso ministro e general de Goryeo, chamado de encarnação da Estrela Literária. Já passado dos setenta, marchou como comandante supremo e aniquilou os 100.000 soldados khitan de Xiao Paiya na Batalha de Gwiju, em 1019.',
      chron: [[983, 'Tira o primeiro lugar no exame civil'], [1018, 'Nomeado comandante de campo do Noroeste'], [1019, 'Tática de inundação em Heunghwajin e grande vitória em Gwiju'], [1031, 'Morre aos 84 anos']]
    },
    {
      id: 'cheok', n: 'Cheok Jun-gyeong', realName: 'Cheok Jun-gyeong', hj: '拓俊京', title: 'Santo da Espada de Goryeo',
      era: 'Goryeo', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: 'Caçador de tigres de Hamheung', trueJob: 'Oficial militar do Nordeste de Goryeo',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: 'Grito de Guerra Solitário', desc: 'Taxa de vitória em duelos +40%, velocidade de rompimento de muralhas em cercos x2' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: 'Um caçador de força monstruosa que abate a cavalaria jurchen de mãos nuas percorre os campos de caça de Hamheung e Gyeongseong.',
      rumor: 'Dizem que nos campos de caça de Hamheung vive um espadachim louco que retalha tigres e saqueadores jurchen, tudo sozinho.',
      quote: 'Não preciso da doçura do poder. Apenas aponte o portão inimigo que devo derrubar!',
      cutsceneLine: 'Uma única espada salta sobre a muralha e fende o coração das fileiras inimigas.',
      bio: 'Lendário santo da espada do meio de Goryeo que se juntou a Yun Gwan na fundação das Nove Fortalezas do Nordeste, lançando-se sozinho contra as linhas inimigas para abrir os portões em Yeongju e Gilju. Após a turbulência política e o exílio, retorna como guerreiro puro.',
      chron: [[1107, 'Serve como tenente na Byeolmuban de Yun Gwan na campanha contra os jurchen'], [1108, 'Invade sozinho as fortalezas de Yeongju e Gilju'], [1126, 'Reprime a revolta de Yi Ja-gyeom e depois cai em desgraça']]
    },
    {
      id: 'gongmin', n: 'Rei Gongmin', realName: 'Wang Jeon', hj: '恭愍王', title: 'Rei Reformador Anti-Yuan · Pintor Gênio',
      era: 'Goryeo', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: 'Pintor recluso de Gaeseong', trueJob: '31º Rei de Goryeo',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: 'Caça nas Montanhas Celestiais', desc: 'Pesquisa de cultura e artes +35%, penalidade por recusar exigências estrangeiras reduzida à metade' },
      synergy: ['gungye'], unlockFr: 30,
      hint: 'Nas ruínas de Manwoldae, em Gaeseong, um pintor nobre chora enquanto pinta o retrato de sua rainha.',
      rumor: 'No mercado de Gaeseong há um jovem senhor cujo único pincel faz montanhas e rios ganharem vida. Não é um pintor comum.',
      quote: 'Rompi as correntes Yuan e reconquistei o norte... desta vez levarei a reforma independente até o fim.',
      cutsceneLine: 'Entre a névoa da cor do celadon de Goryeo surge o rei reformador, portando um pincel e o espírito da independência.',
      bio: '31º rei de Goryeo. Purgou a facção pró-Yuan, retomou à força o Comando de Ssangseong e foi também um talentoso pintor e calígrafo. Suas reformas fracassaram após a morte da princesa Noguk; na Gaeseong de Joseon, ele as sonha de novo.',
      chron: [[1351, 'Coroado 31º rei de Goryeo'], [1356, 'Expurga Gi Cheol e retoma o Comando de Ssangseong'], [1366, 'Estabelece a Diretoria de Reforma de Terras e Escravos'], [1374, 'Assassinado']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: 'Príncipe Herdeiro Sado', realName: 'Yi Seon', hj: '思悼世子', title: 'Príncipe Guerreiro Mal-Fadado',
      era: 'Joseon', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: 'Instrutor de artes marciais mascarado', trueJob: 'Príncipe Herdeiro Jangheon de Joseon',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: 'Dezoito Artes Marciais', desc: 'Ataque de unidades corpo a corpo +25%, eficiência do treino marcial x2' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: 'Um guerreiro mascarado que brande uma espada de madeira aparece toda noite num dojo em Hanyang ou Suwon.',
      rumor: 'No dojo de Suwon, um homem mascarado executa toda noite as dezoito artes marciais de Joseon. Tem olhos tristes.',
      quote: 'A escuridão do baú de arroz acabou! Com minha espada e meu espírito protegerei o mundo que meu filho San sonhou!',
      cutsceneLine: 'Além do baú de arroz de madeira quebrado, o espírito de espada reprimido do príncipe guerreiro rasga o céu noturno.',
      bio: 'Filho de Yeongjo e pai de Jeongjo. Dotado nas artes marciais e nas artes, morreu num baú de arroz no Incidente Imo, em meio às disputas de facções e ao conflito com o pai. Cruzando o tempo, recuperou seu espírito guerreiro.',
      chron: [[1735, 'Nasce'], [1749, 'Inicia a regência'], [1762, 'Morre aos 28 anos no Incidente Imo']]
    },
    {
      id: 'sohyeon', n: 'Príncipe Herdeiro Sohyeon', realName: 'Yi Wang', hj: '昭顯世子', title: 'Príncipe Reformista Mal-Fadado',
      era: 'Joseon', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: 'Intérprete do saber ocidental · mercador de Pequim', trueJob: 'Príncipe Herdeiro Sohyeon de Joseon',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'Globo Celeste de Adam Schall', desc: 'Lucro do comércio exterior +35%, tempo de pesquisa de tecnologia ocidental e moderna -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: 'Um jovem intérprete com livros de astronomia ocidentais e um mapa-múndi frequenta os mercados de Uiju e Hanyang.',
      rumor: 'No mercado de Uiju há um intérprete que aprendeu astronomia com um padre ocidental em Pequim. Seu tino comercial também é de gênio.',
      quote: 'Não é hora de apenas xingá-los de bárbaros. Com a ciência ocidental devemos adiantar Joseon em 100 anos!',
      cutsceneLine: 'Enquanto o globo celeste de latão gira, a porta fechada da reforma de Joseon se abre de novo.',
      bio: 'Filho mais velho de Injo. Como refém em Shenyang após a invasão Qing, administrou uma grande fazenda para libertar cativos de Joseon e aprendeu ciência ocidental com o padre Adam Schall. Carregando a mágoa de sua morte misteriosa logo após voltar para casa, une-se ao viajante do tempo.',
      chron: [[1612, 'Nasce'], [1637, 'Começa a vida como refém em Shenyang após a invasão Qing'], [1644, 'Encontra Adam Schall em Pequim'], [1645, 'Morre subitamente dois meses após voltar para casa']]
    },
    {
      id: 'yisunsin', n: 'Yi Sun-sin', realName: 'Yi Sun-sin', hj: '李舜臣', title: 'Senhor Chungmu · Deus da Guerra do Mar',
      era: 'Joseon', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: 'Yi Sun-sin',
      cities: ['suncheon', 'naju'], disguiseJob: 'Comandante Naval da Jeolla Esquerda · mestre carpinteiro do estaleiro', trueJob: 'Comandante Naval das Três Províncias',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: 'Formação Asa de Garça · Navio Tartaruga', desc: 'Poder de combate naval +50%, custo de construção de navios de guerra -30%, consumo de provisões -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Um comandante íntegro que inspeciona as plantas do navio tartaruga fica na balsa e no yamen de Suncheon.',
      rumor: 'Um comandante constrói um estranho navio de guerra revestido de ferro no porto de Suncheon. O povo o segue como se fosse o próprio céu.',
      quote: 'Este servo ainda tem doze navios. Quem busca a morte viverá; quem busca a vida morrerá.',
      cutsceneLine: 'Cortando as ondas bravas do Mar do Sul, tambores ecoam sobre uma frota aberta como asas de garça.',
      bio: 'Herói santo da Guerra Imjin que firmou a lenda de 23 vitórias em 23 batalhas. Destruiu a marinha japonesa em Okpo, Hansando, Myeongnyang e Noryang para salvar a nação, alcançando uma defesa autossuficiente com a construção de navios tartaruga e fazendas militares.',
      chron: [[1545, 'Nasce em Hanyang'], [1591, 'Nomeado Comandante Naval da Jeolla Esquerda'], [1592, 'Grandes vitórias em Okpo e Hansando'], [1597, 'Grande vitória em Myeongnyang com 13 navios'], [1598, 'Morto na Batalha de Noryang']]
    },
    {
      id: 'nami', n: 'Nam I', realName: 'Nam I', hj: '南怡', title: 'Jovem General de Baekdusan',
      era: 'Joseon', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: 'Jovem oficial do norte', trueJob: 'Ministro da Guerra de Joseon',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: 'Espírito da Canção da Campanha do Norte', desc: 'Ataque em combate no norte e na Manchúria +30%, recompensas por reprimir rebeliões x1,5' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Um jovem guerreiro cheio de ânimo que recita poemas de Baekdusan é encontrado nas tavernas de Gyeongseong e Hoeryong.',
      rumor: 'Numa taverna de Hoeryong apareceu um jovem general de vinte e seis anos que abateu dezenas de jurchen de uma vez e depois recitou poesia.',
      quote: 'Desgastarei as pedras de Baekdusan afiando minha espada e secarei o rio Duman dando de beber aos meus cavalos!',
      cutsceneLine: 'No vento norte reluz a espada longa do jovem general que carrega o espírito de Baekdusan.',
      bio: 'General gênio que tirou o primeiro lugar no exame militar aos dezessete anos e virou Ministro da Guerra aos vinte e seis, reprimindo a revolta de Yi Si-ae e os jurchen de Jianzhou. Livre da mágoa de morrer aos vinte e oito por uma falsa acusação de Yu Ja-gwang, volta a marchar para o norte.',
      chron: [[1441, 'Nasce'], [1457, 'Tira o primeiro lugar no exame militar aos 17 anos'], [1467, 'Reprime a revolta de Yi Si-ae e os jurchen de Jianzhou'], [1468, 'Executado aos 28 anos sob falsa acusação de traição']]
    },
    {
      id: 'kimdeokryeong', n: 'Kim Deok-ryeong', realName: 'Kim Deok-ryeong', hj: '金德齡', title: 'Senhor Chungjang · Tenente de Mudeungsan',
      era: 'Joseon', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: 'Caçador de tigres de Mudeungsan', trueJob: 'Líder do exército justo Chungyongjang de Honam',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: 'Tenente da Aldeia de Seokjeo', desc: 'Custo de recrutamento do exército justo -40% · recrutas +50%, combate em montanha +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: 'Um jovem de força monstruosa que captura tigres da montanha de mãos nuas vive nos campos de caça de Gwangju.',
      rumor: 'Em Mudeungsan, Gwangju, há um caçador de tigres que balança uma maça de ferro de cem geun como bengala. Até os japoneses tremem só de ouvir seu nome.',
      quote: 'Mesmo que a corte duvide de mim, quando o povo chama eu simplesmente corro! Exércitos justos de Honam, sigam-me!',
      cutsceneLine: 'Com um rugido que ecoa pelos vales de Mudeungsan, o líder alado do exército justo desce.',
      bio: 'Lendário líder de exército justo de Mudeungsan, Gwangju. Suas artes marciais fantásticas gelaram o sangue dos japoneses, mas morreu na prisão aos vinte e nove, falsamente implicado na revolta de Yi Mong-hak.',
      chron: [[1567, 'Nasce em Gwangju'], [1593, 'Levanta um exército justo; recebe de Seonjo o título de Chungyongjang'], [1596, 'Preso por falsas acusações e morre na prisão']]
    },
    {
      id: 'imkyeongeop', n: 'Im Gyeong-eop', realName: 'Im Gyeong-eop', hj: '林慶業', title: 'Senhor Chungmin · Tigre de Baengmasanseong',
      era: 'Joseon', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: 'Im Gyeong-eop',
      cities: ['uiju', 'ganggye'], disguiseJob: 'Magistrado de Uiju · capitão da guarda do noroeste', trueJob: 'Defensor de Baengmasanseong',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: 'Muralha de Ferro de Baengmasanseong', desc: 'Defesa de cerco +45%, poder de combate contra Qing e jurchen +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: 'Um general firme vigia o norte a partir do yamen e das muralhas de Uiju.',
      rumor: 'Dizem que nem cem mil soldados Qing ousaram atacar e voltaram atrás diante de Baengmasanseong, do general Im de Uiju.',
      quote: 'Enquanto eu respirar, nem um único soldado inimigo passará por este portão!',
      cutsceneLine: 'No vento cortante do Amnok, ergue-se o guardião de Baengmasanseong, que até o exército Qing evitava.',
      bio: 'Famoso general que defendeu Baengmasanseong, em Uiju, com tanta firmeza durante a invasão Qing que o exército Qing precisou contorná-la. Nunca se curvou nem diante de Hong Taiji, mas, ao voltar para casa, morreu na prisão por calúnia de Kim Ja-jeom.',
      chron: [[1594, 'Nasce em Chungju'], [1633, 'Constrói Baengmasanseong em Uiju'], [1636, 'Defende Baengmasanseong durante a invasão Qing'], [1646, 'Morre na prisão por calúnia']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: 'Taejo Yi Seong-gye', realName: 'Yi Seong-gye', hj: '太祖', title: 'Arqueiro Divino, Fundador de Joseon',
      era: 'Joseon', reign: '1392~1398', roleType: 'drifter_king', kingName: 'Taejo',
      cities: ['hamheung', 'jeonju'], disguiseJob: 'Mestre arqueiro caçador de Hamheung', trueJob: 'Taejo, 1º Rei de Joseon',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: 'Arqueiro Divino que Nunca Erra', desc: 'Combate de arqueiros e cavalaria +30%, bônus de vitória contra piratas wa e jurchen' },
      synergy: ['taejong'], unlockFr: 30,
      hint: 'Um mestre arqueiro de cabelos brancos que acerta pinhas a cem passos vive nos campos de caça de Hamheung.',
      rumor: 'Apareceu em Hamheung um velho general que corta a correia do elmo de um capitão pirata com uma única flecha.',
      quote: 'Se o coração vacila ao puxar o arco, a nação também vacila. Você abrirá uma nova era?',
      cutsceneLine: 'O arqueiro divino de Hwangsan, o monarca fundador que abriu Joseon, puxa a corda do arco.',
      bio: '1º rei que derrotou os Turbantes Vermelhos, os piratas wa e os jurchen no fim de Goryeo e fundou Joseon após a retirada de Wihwado.',
      chron: [[1380, 'Grande vitória em Hwangsan'], [1388, 'Retirada de Wihwado'], [1392, 'Funda Joseon']]
    },
    {
      id: 'jeongjong', n: 'Jeongjong', realName: 'Yi Bang-gwa', hj: '定宗', title: 'Rei Destemido do Gyeokgu',
      era: 'Joseon', reign: '1398~1400', roleType: 'drifter_king', kingName: 'Jeongjong',
      cities: ['gaeseong'], disguiseJob: 'Instrutor de gyeokgu de Gaeseong', trueJob: 'Jeongjong, 2º Rei de Joseon',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'Mediação Flexível', desc: 'Evita perda de lealdade dos vassalos, velocidade de treino da cavalaria +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: 'Um guerreiro jovial que gosta de jogar gyeokgu a cavalo fica num pátio de Gaeseong.',
      rumor: 'Há em Gaeseong um nobre jovial que joga gyeokgu como um demônio e faz todos rirem.',
      quote: 'Cego pelo poder, perde-se até os irmãos. Dando um passo atrás, o mundo inteiro fica em paz.',
      cutsceneLine: 'Evitando a tempestade de sangue, o 2º rei que escolheu a paz de Gaeseong ri a plenos pulmões.',
      bio: 'Feroz general que se destacou contra os piratas wa, cedeu o trono ao irmão Taejong após a Luta dos Príncipes e viveu seus dias como o 2º rei.',
      chron: [[1398, 'Coroado 2º rei de Joseon'], [1399, 'Transfere a capital de volta para Gaegyeong'], [1400, 'Abdica em favor de Taejong']]
    },
    {
      id: 'taejong', n: 'Taejong Yi Bang-won', realName: 'Yi Bang-won', hj: '太宗', title: 'Rei de Sangue de Ferro',
      era: 'Joseon', reign: '1400~1418', roleType: 'drifter_king', kingName: 'Taejong',
      cities: ['hanyang', 'gaeseong'], disguiseJob: 'Espadachim de sangue de ferro · mentor dos bastidores', trueJob: 'Taejong, 3º Rei de Joseon',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: 'Autoridade Real de Sangue de Ferro', desc: 'Repressão de rebeldes e clãs poderosos +40%, eficiência na cobrança de impostos +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: 'Um intrigante de olhar gélido bebe numa taverna perto de Seonjukgyo, em Gaeseong, ou em Hanyang.',
      rumor: 'Numa taverna de Gaeseong, um homem que recitava "Que importa assim ou assado" congelou três funcionários corruptos com uma única palavra.',
      quote: 'Carregarei toda a infâmia e todo o sangue. Basta você abrir uma era de paz!',
      cutsceneLine: 'Yi Bang-won, o rei de sangue de ferro que carregou sozinho o peso de uma coroa manchada de sangue, abre os olhos.',
      bio: '3º rei que, em duas Lutas dos Príncipes, aboliu os exércitos privados, instituiu o governo direto dos Seis Ministérios e o sistema hopae, estabelecendo a estrutura de 500 anos de governo de Joseon.',
      chron: [[1400, 'Coroado 3º rei de Joseon'], [1401, 'Instala o tambor de petições Sinmungo'], [1413, 'Implementa o sistema de identificação hopae'], [1418, 'Abdica em favor de Sejong']]
    },
    {
      id: 'sejong', n: 'Sejong, o Grande', realName: 'Yi Do', hj: '世宗大王', title: 'Rei Sábio do Oriente',
      era: 'Joseon', reign: '1418~1450', roleType: 'drifter_king', kingName: 'Sejong',
      cities: ['hanyang'], disguiseJob: 'Grande erudito confucionista recluso no Salão dos Dignos', trueJob: 'Sejong, 4º Rei de Joseon',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: 'Salão dos Dignos e Hunminjeongeum', desc: 'Velocidade de pesquisa em todas as áreas +40%, educação e opinião pública das cidades sobem mensalmente' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: 'Um erudito gentil pesquisa novas letras e instrumentos astronômicos na academia e nas oficinas de Hanyang.',
      rumor: 'Dizem que um erudito incrível da academia de Hanyang debate ciência a noite inteira, de igual para igual, até com um artesão de origem escrava.',
      quote: 'Não importa de onde veio seu conhecimento. Se ele puder salvar pessoas famintas e analfabetas, trabalhemos juntos.',
      cutsceneLine: 'Sob as lamparinas nunca apagadas do Salão dos Dignos, sorri o rei sábio que abriu a luz das vinte e oito letras.',
      bio: '4º rei que conduziu a maior era de ouro de Joseon com a criação do Hunminjeongeum, inovações científicas como o pluviômetro e o relógio d\'água, e os Quatro Condados e Seis Guarnições. Fraco nas armas, mas inigualável em intelecto, charme, ofício e comércio.',
      chron: [[1418, 'Coroado 4º rei'], [1434, 'Conclui o relógio d\'água Jagyeongnu e os tipos Gabinja'], [1443, 'Cria o Hunminjeongeum'], [1446, 'Promulga o Hunminjeongeum']]
    },
    {
      id: 'munjong', n: 'Munjong', realName: 'Yi Hyang', hj: '文宗', title: 'Projetista do Hwacha',
      era: 'Joseon', reign: '1450~1452', roleType: 'drifter_king', kingName: 'Munjong',
      cities: ['hanyang'], disguiseJob: 'Artesão projetista de hwacha de Hanyang', trueJob: 'Munjong, 5º Rei de Joseon',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: 'Hwacha de Munjong', desc: 'Eficiência de fabricação nas oficinas +35%, poder de canhões e hwacha +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: 'Um artesão delicado tosse enquanto desenha plantas de hwacha numa oficina de Hanyang.',
      rumor: 'Numa oficina de Hanyang há um erudito doente projetando um carro que dispara cem flechas de uma vez.',
      quote: 'Enquanto meu corpo permitir, projetarei um escudo para proteger o povo e meu filho.',
      cutsceneLine: 'Sobre uma planta de hwacha finamente desenhada brilha o intelecto do 5º rei, breve mas brilhante.',
      bio: 'Filho mais velho de Sejong, monarca gênio que liderou o desenvolvimento do pluviômetro e do hwacha de Munjong e compilou o Dongguk Byeonggam, mas morreu jovem por saúde frágil.',
      chron: [[1442, 'Lidera a invenção do pluviômetro como príncipe herdeiro'], [1450, 'Coroado 5º rei'], [1451, 'Constrói o hwacha e conclui a História de Goryeo']]
    },
    {
      id: 'danjong', n: 'Danjong', realName: 'Yi Hong-wi', hj: '端宗', title: 'Rei Menino Mal-Fadado',
      era: 'Joseon', reign: '1452~1455', roleType: 'prince', kingName: 'Danjong',
      cities: ['wonju'], disguiseJob: 'Jovem erudito de Cheongnyeongpo', trueJob: 'Danjong, 6º Rei de Joseon',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: 'Alma Pura de Cheongnyeongpo', desc: 'Recuperação da opinião pública +50%, lealdade dos vassalos +3 por mês, previne rebelião' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: 'Em noites de luar, um menino erudito toca flauta e recita poemas do cuco à margem do rio em Wonju.',
      rumor: 'À beira do rio em Wonju, um jovem senhor de uns dezessete anos recita poemas pesarosos, e todos que ouvem choram.',
      quote: 'Desta vez não serei marionete de ninguém e viverei com orgulho ao lado do povo.',
      cutsceneLine: 'Da névoa enluarada de Cheongnyeongpo, o rei menino de olhar límpido sai caminhando.',
      bio: '6º rei, coroado aos doze anos, que perdeu o trono para o tio Sejo no Golpe de Gyeyu e recebeu veneno aos dezessete em Yeongwol.',
      chron: [[1452, 'Coroado aos 12 anos como 6º rei'], [1453, 'Golpe de Gyeyu'], [1455, 'Deixa o trono como rei aposentado'], [1457, 'Executado com veneno em Cheongnyeongpo, Yeongwol']]
    },
    {
      id: 'sejo', n: 'Sejo', realName: 'Yi Yu', hj: '世祖', title: 'Grão-Príncipe Suyang · Rei de Punho de Ferro',
      era: 'Joseon', reign: '1455~1468', roleType: 'drifter_king', kingName: 'Sejo',
      cities: ['chungju', 'hanyang'], disguiseJob: 'Guerreiro em peregrinação a templos', trueJob: 'Sejo, 7º Rei de Joseon',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: 'Lei Jikjeon e Governo Direto', desc: 'Velocidade de treino militar e conscrição +25%, governo central mais forte' },
      synergy: ['danjong'], unlockFr: 30,
      hint: 'Um guerreiro imponente viaja entre os templos de montanha e as tavernas de Chungju, organizando textos militares.',
      rumor: 'Um homem coberto de cicatrizes fica num templo de montanha de Chungju, mas tem o ar de quem poderia comandar dezenas de generais.',
      quote: 'Tenho cara de rei? ...Não, por ora apenas construirei com você a lei e a disciplina militar.',
      cutsceneLine: 'O Grão-Príncipe Suyang, que ficou sobre a tempestade de sangue de Gyeyu, aparece carregando pesado arrependimento e ambição.',
      bio: '7º rei que tomou o trono pelo Golpe de Gyeyu e construiu um forte poder real restaurando o governo direto dos Seis Ministérios, promulgando a Lei Jikjeon e iniciando o Gyeongguk Daejeon.',
      chron: [[1453, 'Golpe de Gyeyu'], [1455, 'Coroado 7º rei'], [1460, 'Começa a compilar o Gyeongguk Daejeon'], [1467, 'Reprime a revolta de Yi Si-ae']]
    },
    {
      id: 'yejong', n: 'Yejong', realName: 'Yi Hwang', hj: '睿宗', title: 'Jovem Rei de Catorze Meses',
      era: 'Joseon', reign: '1468~1469', roleType: 'drifter_king', kingName: 'Yejong',
      cities: ['hanyang'], disguiseJob: 'Revisor do código de leis de Hanyang', trueJob: 'Yejong, 8º Rei de Joseon',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: 'Reforma do Código de Leis', desc: 'Custo de manutenção da segurança e ordem da cidade -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: 'Um jovem erudito revisa os artigos do Gyeongguk Daejeon a noite toda numa academia de Hanyang.',
      rumor: 'Na academia de Hanyang há um jovem funcionário que se angustia a noite inteira com o caso do general Nam I enquanto revisa o código de leis.',
      quote: 'Corrigirei as manchas do meu curto reinado e não deixarei nenhum súdito leal ser injustiçado.',
      cutsceneLine: 'Virando a última página do Gyeongguk Daejeon, o jovem 8º rei firma sua resolução.',
      bio: '8º rei que morreu aos vinte anos após apenas catorze meses no trono, com o Gyeongguk Daejeon quase completo.',
      chron: [[1468, 'Coroado 8º rei'], [1469, 'Morre pouco antes da conclusão do Gyeongguk Daejeon']]
    },
    {
      id: 'seongjong', n: 'Seongjong', realName: 'Yi Hyeol', hj: '成宗', title: 'Concluidor do Gyeongguk Daejeon',
      era: 'Joseon', reign: '1469~1494', roleType: 'drifter_king', kingName: 'Seongjong',
      cities: ['hanyang'], disguiseJob: 'Grande erudito do Hongmungwan', trueJob: 'Seongjong, 9º Rei de Joseon',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: 'Promulgação do Gyeongguk Daejeon', desc: 'Eficiência de desenvolvimento interno em todas as cidades +25%, educação sobe' },
      synergy: [], unlockFr: 25,
      hint: 'Um erudito asseado discute códigos de leis e impressão na academia e no yamen de Hanyang.',
      rumor: 'Um jovem grande erudito versado em leis e estudos apareceu perto do Hongmungwan, em Hanyang.',
      quote: 'Só quando a lei se mantém reta e os eruditos falam a verdade uma nação dura cem anos.',
      cutsceneLine: 'Segurando o Gyeongguk Daejeon, a espinha dorsal do governo de Joseon, avança o sábio rei da consolidação.',
      bio: '9º rei que finalmente promulgou o Gyeongguk Daejeon e completou as instituições e a cultura de Joseon fundando o Hongmungwan e empregando os Sarim.',
      chron: [[1469, 'Coroado 9º rei'], [1485, 'Promulgação final do Gyeongguk Daejeon']]
    },
    {
      id: 'yeonsan', n: 'Yeonsangun', realName: 'Yi Yung', hj: '燕山君', title: 'Boêmio Louco',
      era: 'Joseon', reign: '1494~1506', roleType: 'drifter_king', kingName: 'Yeonsangun',
      cities: ['ganghwa'], disguiseJob: 'Boêmio louco da Ilha de Ganghwa', trueJob: 'Yeonsangun, 10º Rei de Joseon',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: 'Festa Proibida', desc: 'Renda de teatro e cultura +40%, bônus de intimidação no submundo' },
      synergy: [], unlockFr: 30,
      hint: 'Um homem inclina uma taça de vinho tinto e recita poemas apaixonados numa taverna da Ilha de Ganghwa.',
      rumor: 'Numa taverna de Ganghwa há um jovem senhor que escreve poesia espantosa, mas vira a mesa quando o humor azeda.',
      quote: 'Fiz do mundo inteiro meu inimigo tentando vingar as lágrimas de sangue de minha mãe... Você não me abandonará?',
      cutsceneLine: 'Entre pétalas vermelhas espalhadas e versos loucos, revela-se o trágico tirano.',
      bio: '10º rei, deposto na Restauração Jungjong após os expurgos Muo e Gapja e sua tirania. Talentoso em arte e poesia, enlouqueceu por feridas profundas.',
      chron: [[1494, 'Coroado 10º rei'], [1498, 'Expurgo dos Literatos Muo'], [1504, 'Expurgo dos Literatos Gapja'], [1506, 'Deposto na Restauração Jungjong']]
    },
    {
      id: 'jungjong', n: 'Jungjong', realName: 'Yi Yeok', hj: '中宗', title: 'Rei Reformador Angustiado',
      era: 'Joseon', reign: '1506~1544', roleType: 'drifter_king', kingName: 'Jungjong',
      cities: ['hanyang'], disguiseJob: 'Funcionário moderado de Hanyang', trueJob: 'Jungjong, 11º Rei de Joseon',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: 'Recomendação Hyeollyanggwa', desc: 'Aparição de talentos excepcionais e sucesso de recrutamento em tavernas e cidades +20%' },
      synergy: [], unlockFr: 25,
      hint: 'Um erudito de meia-idade dividido entre reforma e estabilidade está diante do yamen de Hanyang.',
      rumor: 'Em Hanyang há um nobre cauteloso que lamenta as reformas de Jo Gwang-jo e procura talentos.',
      quote: 'Reforma radical convida sangue; complacência convida corrupção. Você consegue achar o equilíbrio?',
      cutsceneLine: 'Pela turbulência dos Hungu e dos Sarim, aproxima-se o 11º rei que buscou o caminho do meio.',
      bio: '11º rei, coroado pela Restauração Jungjong, que tentou reformas com Jo Gwang-jo, como o Hyeollyanggwa e a abolição do Sogyeokseo.',
      chron: [[1506, 'Coroado pela Restauração Jungjong'], [1519, 'Expurgo dos Literatos Gimyo']]
    },
    {
      id: 'injong', n: 'Injong', realName: 'Yi Ho', hj: '仁宗', title: 'Oito Meses de Primavera',
      era: 'Joseon', reign: '1544~1545', roleType: 'drifter_king', kingName: 'Injong',
      cities: ['hanyang'], disguiseJob: 'Erudito filial de uma farmácia de Hanyang', trueJob: 'Injong, 12º Rei de Joseon',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: 'Brisa Benevolente de Primavera', desc: 'Efeito de higiene em clínicas e farmácias +40%, recuperação natural da opinião pública maior' },
      synergy: [], unlockFr: 25,
      hint: 'Um erudito bondoso paga o remédio de pacientes pobres numa farmácia de Hanyang.',
      rumor: 'Numa farmácia de Hanyang há um erudito angelical que, apesar de frágil, paga todas as contas de remédio dos pobres.',
      quote: 'A primavera que durou apenas oito meses... agora desejo estendê-la por muito tempo, junto com você.',
      cutsceneLine: 'Com uma cálida brisa de primavera, sorri o benevolente 12º rei que estimava o povo.',
      bio: '12º rei, bondoso e profundamente filial, que despertou grandes esperanças nos Sarim, mas morreu após apenas oito meses no trono.',
      chron: [[1544, 'Coroado 12º rei'], [1545, 'Morre após oito meses no trono']]
    },
    {
      id: 'myeongjong', n: 'Myeongjong', realName: 'Yi Hwan', hj: '明宗', title: 'Rei na Tempestade',
      era: 'Joseon', reign: '1545~1567', roleType: 'drifter_king', kingName: 'Myeongjong',
      cities: ['haeju'], disguiseJob: 'Inspetor secreto da província de Hwanghae', trueJob: 'Myeongjong, 13º Rei de Joseon',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: 'Expurgo de Segurança de Hwanghae', desc: 'Menos ladrões e bandidos, efeito de investimento em segurança +30%' },
      synergy: [], unlockFr: 25,
      hint: 'Um jovem erudito anota em segredo as queixas do povo no mercado de Haeju.',
      rumor: 'Um erudito meticuloso apareceu em Haeju, investigando rumores sobre Im Kkeok-jeong e vasculhando os registros de funcionários corruptos.',
      quote: 'Enfim livre da sombra dos parentes de minha mãe, vejo as lágrimas do povo com meus próprios olhos.',
      cutsceneLine: 'Lançando fora a sombra da regência, avança o 13º rei que se firmou nos próprios passos.',
      bio: '13º rei que buscou o governo pessoal em tempos turbulentos: a regência da rainha Munjeong, o Expurgo Eulsa e a revolta de Im Kkeok-jeong.',
      chron: [[1545, 'Coroado 13º rei; Expurgo dos Literatos Eulsa'], [1555, 'Ataque japonês Eulmyo; Conselho de Defesa das Fronteiras torna-se permanente'], [1559, 'Revolta de Im Kkeok-jeong']]
    },
    {
      id: 'seonjo', n: 'Seonjo', realName: 'Yi Yeon', hj: '宣祖', title: 'Descobridor de Talentos de uma Era Turbulenta',
      era: 'Joseon', reign: '1567~1608', roleType: 'drifter_king', kingName: 'Seonjo',
      cities: ['uiju', 'hanyang'], disguiseJob: 'Erudito refugiado de Uiju', trueJob: 'Seonjo, 14º Rei de Joseon',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: 'Olho para Talentos', desc: 'Custo e dificuldade de recrutar talentos -25%, eficiência dos enviados diplomáticos +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: 'Um erudito sensível olha ansioso para o sul da balsa de Uiju.',
      rumor: 'Numa taverna de Uiju há um nobre que enxerga o talento das pessoas como um fantasma, mas é cheio de desconfiança.',
      quote: 'Desta vez não fugirei para Uiju. Se você liderar, reunirei para você os talentos do reino.',
      cutsceneLine: 'Da névoa do Amnok, ergue a cabeça o 14º rei que reuniu os talentos de uma era turbulenta.',
      bio: 'Primeiro rei de linhagem colateral, escolheu os melhores talentos da época, como Yi Sun-sin, Ryu Seong-ryong e Heo Jun, mas suportou a Guerra Imjin e as disputas de facções.',
      chron: [[1567, 'Coroado 14º rei'], [1592, 'Eclode a Guerra Imjin; fuga para Uiju'], [1598, 'Fim das invasões japonesas']]
    },
    {
      id: 'gwanghae', n: 'Gwanghaegun', realName: 'Yi Hon', hj: '光海君', title: 'Diplomata Neutro Pragmático',
      era: 'Joseon', reign: '1608~1623', roleType: 'drifter_king', kingName: 'Gwanghaegun',
      cities: ['jeju', 'ganghwa'], disguiseJob: 'Diplomata exilado em Jeju', trueJob: 'Gwanghaegun, 15º Rei de Joseon',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: 'Diplomacia Neutra Pragmática', desc: 'Custo de diplomacia -30%, renda comercial da Lei Daedong +25%, velocidade de recuperação pós-guerra x2' },
      synergy: [], unlockFr: 30,
      hint: 'Um exilado perspicaz num porto de Jeju discute a situação de Ming, Later Jin e Japão do outro lado do mar.',
      rumor: 'Um excêntrico exilado em Jeju enxerga de longe o plano para salvar a nação entre Ming e Later Jin.',
      quote: 'Princípios enchem a barriga do povo? A própria sobrevivência é a maior das causas!',
      cutsceneLine: 'Diante do vento bravo do mar de Jeju, o rei pragmático, à frente de seu tempo, faísca os olhos.',
      bio: '15º rei que reconstruiu a Joseon do pós-guerra com a Lei Daedong, o Dongui Bogam e a diplomacia neutra entre Ming e Later Jin, mas foi deposto na Restauração Injo.',
      chron: [[1608, 'Coroado 15º rei; Lei Daedong promulgada em Gyeonggi'], [1613, 'Publica o Dongui Bogam'], [1619, 'Envia as tropas de Gang Hong-rip; diplomacia neutra'], [1623, 'Deposto na Restauração Injo']]
    },
    {
      id: 'injo', n: 'Injo', realName: 'Yi Jong', hj: '仁祖', title: 'Angústia de Namhansanseong',
      era: 'Joseon', reign: '1623~1649', roleType: 'drifter_king', kingName: 'Injo',
      cities: ['ganghwa', 'hanyang'], disguiseJob: 'Erudito patrulhando Namhansanseong', trueJob: 'Injo, 16º Rei de Joseon',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: 'Édito de Reparo das Muralhas', desc: 'Custo de construção e reparo de muralhas -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: 'Um nobre profundamente aflito caminha pelas muralhas da Ilha de Ganghwa, vigiando o norte.',
      rumor: 'Em Ganghwa há um nobre inspecionando as muralhas, dizendo que nunca mais sofrerá a vergonha de Samjeondo.',
      quote: 'Talvez Sohyeon tivesse razão... Desta vez, por favor, ajude a construir a força para proteger a nação.',
      cutsceneLine: 'Atravessando o frio de Namhansanseong coberta de neve, o 16º rei firma sua resolução mais uma vez.',
      bio: '16º rei, coroado pela Restauração Injo, que suportou a revolta de Yi Gwal e as invasões Jeongmyo e Byeongja.',
      chron: [[1623, 'Coroado pela Restauração Injo'], [1627, 'Invasão manchu Jeongmyo'], [1636, 'Invasão Qing Byeongja']]
    },
    {
      id: 'hyojong', n: 'Hyojong', realName: 'Yi Ho', hj: '孝宗', title: 'Rei dos Mosquetes da Expedição ao Norte',
      era: 'Joseon', reign: '1649~1659', roleType: 'drifter_king', kingName: 'Hyojong',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Instrutor de mosquetes do Eoyeongcheong', trueJob: 'Hyojong, 17º Rei de Joseon',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: 'Exército do Norte do Eoyeongcheong', desc: 'Poder de fogo de unidades de mosquete e rifle +25%, moral da expedição ao norte sobe' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: 'Um instrutor robusto treina mosqueteiros de elite no quartel e nas tavernas de Pyongyang.',
      rumor: 'Em Pyongyang há um oficial robusto que ensina tiro de mosquete como um fantasma. Dizem que está ansioso para atacar o norte.',
      quote: 'Não esqueci a dor de Shenyang! Vamos recuperar o espírito do norte com mosqueteiros de elite!',
      cutsceneLine: 'Além do campo de treino carregado de fumaça de pólvora, o 17º rei que sonha com a expedição ao norte dá ordens.',
      bio: '17º rei que superou a dor dos anos de refém em Shenyang, fortaleceu o Eoyeongcheong para preparar uma expedição ao norte e venceu as expedições contra os russos.',
      chron: [[1649, 'Coroado 17º rei'], [1654, 'Vitória na 1ª expedição contra os russos'], [1658, 'Vitória na 2ª expedição contra os russos']]
    },
    {
      id: 'hyeonjong', n: 'Hyeonjong', realName: 'Yi Yeon', hj: '顯宗', title: 'Rei do Socorro à Fome',
      era: 'Joseon', reign: '1659~1674', roleType: 'drifter_king', kingName: 'Hyeonjong',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Oficial de socorro da Fome Gyeongsin', trueJob: 'Hyeonjong, 18º Rei de Joseon',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: 'Socorro Jinhyulcheong', desc: 'Danos de seca e fome -50%, velocidade de recuperação agrícola e populacional x2' },
      synergy: [], unlockFr: 25,
      hint: 'Um funcionário distribui grãos a pessoas famintas nos mercados de Hanyang ou Cheongju.',
      rumor: 'No mercado de Cheongju há um bondoso oficial de socorro que abriu os celeiros para alimentar os famintos.',
      quote: 'Se o povo morrer de fome, de que serve o debate sobre os ritos de luto! Plantemos primeiro culturas de fome.',
      cutsceneLine: 'Aproxima-se o 18º rei que repartiu grãos como chuva doce sobre campos secos.',
      bio: '18º rei que se empenhou em socorrer o povo e expandir a Lei Daedong em meio aos debates Yesong e ao pior desastre de Joseon, a Fome Gyeongsin.',
      chron: [[1659, 'Coroado 18º rei'], [1670, 'Dirige o socorro na Fome Gyeongsin']]
    },
    {
      id: 'sukjong', n: 'Sukjong', realName: 'Yi Sun', hj: '肅宗', title: 'Jogador de mesa do Sangpyeong Tongbo',
      era: 'Joseon', reign: '1674~1720', roleType: 'drifter_king', kingName: 'Sukjong',
      cities: ['dongnae', 'hanyang'], disguiseJob: 'Cambista do Sangpyeong Tongbo', trueJob: 'Sukjong, 19º Rei de Joseon',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: 'Circulação do Sangpyeong Tongbo', desc: 'Renda de todas as lojas e mercados +30%, margem comercial +20%' },
      synergy: [], unlockFr: 30,
      hint: 'Um grande mercador discute a circulação de moedas e a defesa de Ulleungdo nos mercados de Dongnae e Hanyang.',
      rumor: 'Um grande mercador apareceu no mercado de Dongnae e move os preços das oito províncias com um único fio de Sangpyeong Tongbo.',
      quote: 'O dinheiro deve fluir para a nação viver, e os marcos de fronteira devem se erguer para o território ser mantido!',
      cutsceneLine: 'Com o tinir claro das moedas Sangpyeong Tongbo, avança o 19º rei de forte poder real.',
      bio: '19º rei que exerceu forte poder real por meio das mudanças de facção, pôs o Sangpyeong Tongbo em circulação nacional, ergueu a estela de fronteira de Baekdusan e apoiou a defesa de Ulleungdo por An Yong-bok.',
      chron: [[1674, 'Coroado 19º rei'], [1678, 'Circulação nacional do Sangpyeong Tongbo'], [1712, 'Ergue a estela de fronteira de Baekdusan']]
    },
    {
      id: 'gyeongjong', n: 'Gyeongjong', realName: 'Yi Yun', hj: '景宗', title: 'Rei Calígrafo Gentil',
      era: 'Joseon', reign: '1720~1724', roleType: 'drifter_king', kingName: 'Gyeongjong',
      cities: ['hanyang'], disguiseJob: 'Calígrafo da farmácia de Hanyang', trueJob: 'Gyeongjong, 20º Rei de Joseon',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: 'Governo Gentil da Virtude', desc: 'Alivia o conflito entre vassalos, renda das oficinas de cultura e caligrafia +25%' },
      synergy: [], unlockFr: 25,
      hint: 'Um erudito gentil escreve caligrafia em silêncio ao lado de uma farmácia de Hanyang.',
      rumor: 'Um erudito fica na farmácia de Hanyang; frágil de corpo, mas sua escrita e seu caráter são límpidos como jade.',
      quote: 'Em vez da lâmina da disputa de facções, gostaria de acalmar os corações com uma dose quente de remédio e caligrafia.',
      cutsceneLine: 'Com o aroma silencioso da tinta, o 20º rei que manteve sua gentileza em meio à turbulência o recebe.',
      bio: '20º rei, filho de Jang Hui-bin, que manteve a natureza gentil apesar da saúde frágil e do turbilhão do Expurgo Sinim.',
      chron: [[1720, 'Coroado 20º rei'], [1724, 'Morre']]
    },
    {
      id: 'yeongjo', n: 'Yeongjo', realName: 'Yi Geum', hj: '英祖', title: 'Velho Rei de Tangpyeong e Gyunyeok',
      era: 'Joseon', reign: '1724~1776', roleType: 'drifter_king', kingName: 'Yeongjo',
      cities: ['hanyang'], disguiseJob: 'Supervisor da dragagem do Cheonggyecheon', trueJob: 'Yeongjo, 21º Rei de Joseon',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: 'Política Tangpyeong · Lei Gyunyeok', desc: 'Custo de obras civis, estradas e esgotos -35%, receita tributária estável e opinião pública maior' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: 'Um velho meticuloso inspeciona pessoalmente o canal do Cheonggyecheon em Hanyang e apressa os trabalhadores.',
      rumor: 'À beira do riacho de Hanyang há um velho supervisor que troveja que o imposto de tecido militar deve ser reduzido à metade e os canais limpos.',
      quote: 'Reinei por 52 anos e alimentei o povo... mas só para meu próprio filho Seon não consegui ser pai.',
      cutsceneLine: 'Sobre o novo canal do Cheonggyecheon, Yeongjo, o restaurador de reinado mais longo de Joseon, ergue-se apoiado em seu cajado.',
      bio: '21º rei que reinou 52 anos e liderou o renascimento de Joseon com a política Tangpyeong, a Lei Gyunyeok e a dragagem do Cheonggyecheon, mas deixou a tragédia do Príncipe Herdeiro Sado.',
      chron: [[1724, 'Coroado 21º rei'], [1750, 'Promulga a Lei Gyunyeok'], [1760, 'Conclui a dragagem do Cheonggyecheon']]
    },
    {
      id: 'jeongjo', n: 'Jeongjo', realName: 'Yi San', hj: '正祖', title: 'Rei Reformador · Arquiteto de Hwaseong',
      era: 'Joseon', reign: '1776~1800', roleType: 'drifter_king', kingName: 'Jeongjo',
      cities: ['suwon', 'hanyang'], disguiseJob: 'Mestre construtor de Hwaseong, Suwon · erudito do Gyujanggak', trueJob: 'Jeongjo, 22º Rei de Joseon',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: 'Sinhae Tonggong · Construção de Hwaseong', desc: 'Custo de construção -25%, renda do comércio +25%, precisão e poder dos arqueiros +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: 'Um mestre construtor digno estende plantas de guindaste e confere cordas de arco no canteiro da fortaleza de Suwon.',
      rumor: 'Um estranho mestre construtor apareceu em Suwon querendo construir a fortaleza com um guindaste e abrir o comércio livre aos mercadores.',
      quote: 'Sou filho do Príncipe Herdeiro Sado! Abrirei a nova aurora de Joseon pela capacidade, não pelo berço!',
      cutsceneLine: 'Sobre as grandiosas muralhas de Hwaseong, Suwon, ressoa a voz resoluta do rei reformador Jeongjo.',
      bio: '22º rei que liderou o renascimento do fim de Joseon fundando o Gyujanggak, promulgando o Sinhae Tonggong, construindo Hwaseong, Suwon, e criando o Jangyongyeong. Versado em comércio, ofício e estudos.',
      chron: [[1776, 'Coroado 22º rei; funda o Gyujanggak'], [1791, 'Promulga o Sinhae Tonggong'], [1796, 'Conclui Hwaseong, Suwon']]
    },
    {
      id: 'sunjo', n: 'Sunjo', realName: 'Yi Gong', hj: '純祖', title: 'Rei que Libertou os Escravos Públicos',
      era: 'Joseon', reign: '1800~1834', roleType: 'drifter_king', kingName: 'Sunjo',
      cities: ['jeongju', 'hanyang'], disguiseJob: 'Erudito cronista da reforma', trueJob: 'Sunjo, 23º Rei de Joseon',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: 'Emancipação dos Escravos Públicos', desc: 'Crescimento populacional natural das cidades +30%, renda do trabalho maior' },
      synergy: [], unlockFr: 25,
      hint: 'Um jovem erudito em Jeongju e Hanyang lamenta a discriminação contra o noroeste e o governo dos clãs de parentes por casamento.',
      rumor: 'No mercado de Jeongju há um jovem erudito queimando registros de escravos públicos e clamando pela igualdade de todos.',
      quote: 'A mágoa de não ter derrubado o muro dos clãs de parentes por casamento — desta vez desejo resolvê-la com a sua força.',
      cutsceneLine: 'Além das cinzas dos registros de escravos em chamas, o 23º rei contempla uma nova era.',
      bio: '23º rei que libertou 66.000 escravos públicos, mas sofreu sob o governo de parentes por casamento do clã Kim de Andong e a revolta de Hong Gyeong-rae.',
      chron: [[1800, 'Coroado 23º rei'], [1801, 'Emancipação dos Escravos Públicos'], [1811, 'Revolta de Hong Gyeong-rae']]
    },
    {
      id: 'heonjong', n: 'Heonjong', realName: 'Yi Hwan', hj: '憲宗', title: 'Rei Amante da Arte de Nakseonjae',
      era: 'Joseon', reign: '1834~1849', roleType: 'drifter_king', kingName: 'Heonjong',
      cities: ['hanyang'], disguiseJob: 'Colecionador de livros de Nakseonjae', trueJob: 'Heonjong, 24º Rei de Joseon',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: 'Biblioteca Nakseonjae', desc: 'Custo de pesquisa de livros, impressão e cultura -30%' },
      synergy: [], unlockFr: 25,
      hint: 'Um jovem erudito asseado coleciona livros e pinturas raros numa livraria de Hanyang.',
      rumor: 'Um jovem senhor de olhar aguçado, que avalia livros antigos raros num relance, costuma passar numa livraria de Hanyang.',
      quote: 'Mesmo à sombra do governo de parentes por casamento, nunca deixei apagar a centelha dos livros e da arte.',
      cutsceneLine: 'Entre o cheiro de livros antigos de Nakseonjae, sorri o jovem 24º rei amante da arte.',
      bio: '24º rei, coroado aos oito anos, que demonstrou profundo domínio da caligrafia, da pintura e dos estudos apesar do governo de parentes por casamento.',
      chron: [[1834, 'Coroado aos 8 anos como 24º rei'], [1847, 'Constrói Nakseonjae em Changdeokgung']]
    },
    {
      id: 'cheoljong', n: 'Cheoljong', realName: 'Yi Byeon', hj: '哲宗', title: 'Solteiro de Ganghwa',
      era: 'Joseon', reign: '1849~1863', roleType: 'drifter_king', kingName: 'Cheoljong',
      cities: ['ganghwa'], disguiseJob: 'Lenhador · lavrador de Ganghwa', trueJob: 'Cheoljong, 25º Rei de Joseon',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: 'Arado do Solteiro de Ganghwa', desc: 'Produção agrícola +30%, bônus por resolver pacificamente levantes camponeses' },
      synergy: [], unlockFr: 25,
      hint: 'Um jovem lavrador ara a terra e corta lenha sem pretensão nos campos da Ilha de Ganghwa.',
      rumor: 'Em Ganghwa há um jovem excelente na lavoura e na carpintaria, dizem que de sangue real.',
      quote: 'Mesmo sendo rei, o cheiro da terra e o suor do povo são o que mais me confortam. Vamos reviver a lavoura primeiro!',
      cutsceneLine: 'Com o cheiro de terra dos campos de Ganghwa, o amigo do povo, o Solteiro de Ganghwa, põe o arado no ombro.',
      bio: '25º rei que lavrou em Ganghwa até se tornar rei aos dezenove anos e entendeu as dificuldades do povo mais profundamente que ninguém.',
      chron: [[1849, 'Coroado 25º rei'], [1862, 'Levante Camponês Imsul; criado o Escritório de Retificação das Três Administrações']]
    },
    {
      id: 'gojong', n: 'Gojong', realName: 'Yi Myeong-bok', hj: '高宗', title: 'Imperador Gwangmu do Império Coreano',
      era: 'Joseon', reign: '1863~1907', roleType: 'drifter_king', kingName: 'Gojong',
      cities: ['hanyang'], disguiseJob: 'Diplomata modernizador · reformador Gwangmu', trueJob: 'Gojong, Primeiro Imperador do Império Coreano',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: 'Reforma Gwangmu · Modernização', desc: 'Custo de construção de eletricidade, ferrovias e instalações modernas -30%, negociação diplomática +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: 'Um reformador de meia-idade em Hanyang analisa bondes, eletricidade e documentos diplomáticos modernos.',
      rumor: 'No mercado de Hanyang há um ministro defendendo trazer luz elétrica e ferrovias do Ocidente e construir um império independente.',
      quote: 'Desta vez não serei empurrado pelas grandes potências; com nossas próprias mãos construiremos um orgulhoso império moderno!',
      cutsceneLine: 'Com a barra do manto de dragão dourado do Império Coreano, o Imperador Gwangmu Gojong abre uma nova era.',
      bio: '26º rei e primeiro imperador, que proclamou o Império Coreano em meio à invasão estrangeira e lutou para manter a independência por meio da Reforma Gwangmu, de instalações modernas e dos enviados secretos a Haia.',
      chron: [[1863, 'Coroado 26º rei'], [1897, 'Proclama o Império Coreano; Reforma Gwangmu'], [1907, 'Envia enviados secretos a Haia; forçado a abdicar']]
    },
    {
      id: 'sunjong', n: 'Sunjong', realName: 'Yi Cheok', hj: '純宗', title: 'Último Imperador do Império Coreano',
      era: 'Joseon', reign: '1907~1910', roleType: 'drifter_king', kingName: 'Sunjong',
      cities: ['hanyang'], disguiseJob: 'Último cronista de Changdeokgung', trueJob: 'Sunjong, 2º Imperador do Império Coreano',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: 'Selo que Faz a História Recuar', desc: 'Opinião pública e vontade de independência +35% em crises nacionais, bônus de educação e cultura' },
      synergy: ['gojong'], unlockFr: 25,
      hint: 'Uma figura quieta perto de Changdeokgung, em Hanyang, mantém registros para preservar a história de Joseon.',
      rumor: 'Numa livraria de Hanyang há um hóspede nobre que, de olhos vermelhos, diz querer ver uma nova história em que a nação não se perde.',
      quote: 'Neste lugar onde abri os olhos de novo... por favor, que seja uma Joseon cuja soberania nunca seja tomada.',
      cutsceneLine: 'A luz do último selo real corre de volta pelo tempo, brilhando sobre uma nova Joseon que não será tomada.',
      bio: 'Último imperador do Império Coreano, que sofreu a dor de uma nação perdida, agora revivido na encruzilhada do tempo para ser testemunha de uma nova história.',
      chron: [[1907, 'Coroado 2º imperador do Império Coreano'], [1910, 'Humilhação Nacional de 1910']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: 'Kim Man-deok', realName: 'Kim Man-deok', hj: '金萬德', title: 'Grande Mercadora de Socorro de Jeju',
      era: 'Joseon', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: 'Kim Man-deok',
      cities: ['jeju', 'hanyang'], disguiseJob: 'Corretora de estalagem de Jeju (mercadora)', trueJob: 'Maior mercadora de Joseon',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: 'Mercadora de Socorro de Jeju', desc: 'Renda de comércio e lojas +40%, opinião pública dispara durante a fome' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Uma grande mercadora num porto de Jeju abre seus celeiros para alimentar o povo.',
      rumor: 'A fama de Kim Man-deok, a mercadora de Jeju que gastou toda a fortuna para salvar os famintos, chegou até Hanyang.',
      quote: 'Riqueza não é para acumular; só brilha quando salva os famintos.',
      cutsceneLine: 'Além do vento do mar de Jeju, sorri a grande mercadora que dominou o comércio do reino e salvou o povo.',
      bio: 'Mercadora de Jeju que, durante a grande fome de Jeju em 1795, gastou toda a fortuna comprando arroz do continente e salvou incontáveis pessoas; convocada por Jeongjo, viajou por Geumgangsan.',
      chron: [[1739, 'Nasce'], [1795, 'Socorro à fome em Jeju'], [1796, 'Audiência com Jeongjo e viagem a Geumgangsan'], [1812, 'Morre']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: 'Nongae', realName: 'Ju Non-gae', hj: '論介', title: 'Mulher Justa de Chokseongnu',
      era: 'Joseon', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: 'Nongae',
      cities: ['jinju'], disguiseJob: 'Gisaeng do governo de Jinju', trueJob: 'Nongae, Mulher Justa de Jinju',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: 'Resolução dos Anéis', desc: 'Moral dos comandantes inimigos -30% contra japoneses e invasores, defesa contra emboscadas' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Uma mulher resoluta com anéis de jade nos dez dedos está junto ao rio Nam, em Chokseongnu, Jinju.',
      rumor: 'Em Chokseongnu, Jinju, há uma mulher de espírito que nem pisca diante de um general japonês.',
      quote: 'Cerrei os anéis nas duas mãos. Protegerei Jinju mesmo que precise mergulhar neste rio com o inimigo.',
      cutsceneLine: 'Enquanto a névoa do rio Nam e dez anéis de jade reluzem, a mulher justa de Jinju firma sua resolução.',
      bio: 'Mulher justa de Jinju que, após a queda da Fortaleza de Jinju na segunda batalha da Guerra Imjin, abraçou um general inimigo em Chokseongnu e saltou no rio Nam.',
      chron: [[1574, 'Nasce em Jangsu'], [1593, 'Morre pela causa em Chokseongnu, Fortaleza de Jinju']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: 'Nam Ja-hyeon', realName: 'Nam Ja-hyeon', hj: '南慈賢', title: 'Mãe do Exército da Independência · General da Carta de Sangue',
      era: 'Moderna', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: 'Nam Ja-hyeon',
      cities: ['shenyang', 'andong'], disguiseJob: 'Mensageira do exército de independência da Manchúria', trueJob: 'Mulher general da Administração Militar Ocidental',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: 'General da Carta de Sangue', desc: 'Combate do norte e do exército de independência +30%, espionagem e infiltração +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: 'Uma heroína durona de sobretudo preto reúne o exército de independência em Andong e Shenyang.',
      rumor: 'Dizem que uma mulher general viaja entre a Manchúria e Andong, cortando o dedo para escrever cartas de sangue e investindo contra as linhas inimigas.',
      quote: 'A independência se escreve com sangue! Cortarei meu dedo e a proclamarei ao mundo numa carta de sangue, se preciso!',
      cutsceneLine: 'Pela feroz nevasca da Manchúria, Nam Ja-hyeon, mãe do exército de independência, ergue seu rifle.',
      bio: 'Ativista da independência que, após perder o marido no exército justo Eulmi, exilou-se na Manchúria, lutou com a Administração Militar Ocidental e enviou uma carta de sangue à comissão da Liga das Nações.',
      chron: [[1872, 'Nasce em Andong'], [1919, 'Exila-se na Manchúria; junta-se à Administração Militar Ocidental'], [1932, 'Entrega uma carta de sangue à comissão da Liga das Nações'], [1933, 'Morre pela causa em Harbin']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: 'Yu Gwan-sun', realName: 'Yu Gwan-sun', hj: '柳寬順', title: 'Chama de Aunae',
      era: 'Moderna', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: 'Yu Gwan-sun',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Estudante da Ewha Haktang', trueJob: 'Yu Gwan-sun, Chama do Movimento de 1º de Março',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: 'Viva a Independência da Coreia', desc: 'Recuperação de opinião pública e moral +50%, recrutamento de exército justo e milícia x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: 'Uma garota de espírito, carregando a Taegukgi, espalha a vontade de independência nos mercados de Hanyang e Cheongju.',
      rumor: 'Nos mercados de Cheongju e Aunae apareceu uma jovem que move o coração de milhares.',
      quote: 'Mesmo que arranquem minhas unhas e quebrem minhas pernas, isso se compara à dor de perder meu país!',
      cutsceneLine: 'Entre os gritos de \'Manse\' que enchem o mercado de Aunae, arde uma chama inquebrável.',
      bio: 'Heroína nacional que, como estudante da Ewha Haktang, participou do Movimento de 1º de Março, liderou a manifestação de Manse no mercado de Aunae, em sua cidade natal Cheonan, e morreu na Prisão de Seodaemun.',
      chron: [[1902, 'Nasce em Cheonan'], [1916, 'Ingressa na Ewha Haktang'], [1919, 'Lidera a manifestação de Manse no mercado de Aunae em 1º de abril'], [1920, 'Morre na Prisão de Seodaemun']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: 'Kwon Ki-ok', realName: 'Kwon Ki-ok', hj: '權基玉', title: 'Primeira Aviadora da Coreia',
      era: 'Moderna', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: 'Kwon Ki-ok',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Jovem ativista da independência · aviadora', trueJob: 'Kwon Ki-ok, Combatente da Independência dos Céus',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: 'Exército da Independência do Céu', desc: 'Força aérea e poder de fogo à distância +35%, visão de reconhecimento x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: 'Uma mulher de espírito desenha plantas de aviões enquanto contempla os céus de Pyongyang e Hanyang.',
      rumor: 'Em Pyongyang há uma ousada aviadora que grita que pilotará um avião e atacará o inimigo do céu.',
      quote: 'Olhando minha terra natal do céu, certamente abrirei as asas da independência!',
      cutsceneLine: 'Com o rugido das hélices e um lenço branco ao vento, a primeira aviadora da Coreia corta o céu.',
      bio: 'Após participar do Movimento de 1º de Março em Pyongyang, formou-se na Escola de Aviação Militar de Yunnan, na China, tornou-se a primeira aviadora da Coreia e dedicou-se à independência e à fundação de uma força aérea.',
      chron: [[1901, 'Nasce em Pyongyang'], [1919, 'Participa do Movimento Manse de Pyongyang'], [1925, 'Forma-se na Escola de Aviação Militar de Yunnan, China'], [1988, 'Morre']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: 'Ahn Jung-geun', realName: 'Ahn Jung-geun', hj: '安重根', title: 'Ato Justo de Harbin',
      era: 'Moderna', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: 'Ahn Jung-geun',
      cities: ['haeju', 'haesamwi'], disguiseJob: 'Jovem caçador de Haeju', trueJob: 'Ahn Jung-geun, Tenente-General do Exército Justo da Coreia',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'Tiro de Harbin', desc: 'Tiro de precisão e acurácia à distância +40%, taxa de vitória em duelos contra generais inimigos +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Um jovem caçador com um rifle de caça no ombro, abrigando a vontade do exército justo, está no mercado de Haeju.',
      rumor: 'Dizem que há em Haeju um jovem famoso por nunca errar um tiro. Não consegue dormir de preocupação com a nação.',
      quote: 'Quando o grito de independência da Coreia alcançar o céu, certamente dançarei e gritarei \'Manse\'.',
      cutsceneLine: 'Entre o apito da Estação de Harbin, uma ponta de dedo inabalável puxa o gatilho da história.',
      bio: 'Líder de exército justo de Haeju, província de Hwanghae. Liderou o Exército Justo da Coreia em Primorye, atirou em Ito Hirobumi na Estação de Harbin em 1909 e morreu na Prisão de Lushun, onde escreveu \'Sobre a Paz no Oriente\'.',
      chron: [[1879, 'Nasce em Haeju'], [1907, 'Exila-se em Primorye; atividades no exército justo'], [1909, 'Ato justo em Harbin'], [1910, 'Morre na Prisão de Lushun']]
    },
    {
      id: 'kimgu', n: 'Kim Gu', realName: 'Kim Gu', hj: '金九', title: 'Baekbeom · Presidente do Governo Provisório',
      era: 'Moderna', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: 'Kim Gu',
      cities: ['haeju', 'hanyang'], disguiseJob: 'Líder de distrito Donghak de Haeju', trueJob: 'Kim Gu, Presidente do Governo Provisório da Coreia',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'Meu Desejo', desc: 'Sem perda de lealdade dos vassalos, eficiência de sociedades secretas e espionagem +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Um jovem famoso como líder de distrito Donghak reúne homens aptos em Haeju.',
      rumor: 'Dizem que o líder de distrito Palbong de Haeju comanda centenas de homens com apenas dezenove anos. Seu espírito é como o de um tigre.',
      quote: 'Meu primeiro desejo é a independência, o segundo é a independência, e o terceiro é a independência completa de nossa nação.',
      cutsceneLine: 'O estandarte Donghak se ergue nas encostas de Haeju, e começa a longa jornada de Baekbeom.',
      bio: 'Nascido em Haeju, província de Hwanghae. Após servir como líder de distrito Donghak, dedicou-se à independência, tornou-se Presidente do Governo Provisório da Coreia e organizou a Organização Patriótica Coreana, que conduziu os feitos de Yi Bong-chang e Yun Bong-gil.',
      chron: [[1876, 'Nasce em Haeju'], [1894, 'Junta-se à Revolução Camponesa Donghak (líder de distrito Palbong)'], [1919, 'Junta-se ao Governo Provisório em Xangai'], [1931, 'Organiza a Organização Patriótica Coreana'], [1940, 'Presidente do Governo Provisório']]
    },
    {
      id: 'yunbonggil', n: 'Yun Bong-gil', realName: 'Yun Bong-gil', hj: '尹奉吉', title: 'Maeheon · Ato Justo de Hongkou',
      era: 'Moderna', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: 'Yun Bong-gil',
      cities: ['hongju', 'hanyang'], disguiseJob: 'Professor da escola noturna de Hongju', trueJob: 'Yun Bong-gil da Organização Patriótica Coreana',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: 'Bomba na Marmita', desc: 'Dano de emboscada e explosivos +50%, opinião pública da cidade +20 por esclarecimento rural' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: 'Um jovem ensina os lavradores a ler todas as noites em Hongju.',
      rumor: 'Há em Hongju um jovem que abriu uma escola noturna para ensinar lavradores a ler. Dizem que seus olhos não são comuns.',
      quote: 'Quando um homem sai de casa, não volta vivo.',
      cutsceneLine: 'Num parque cheio de luz primaveril, os passos de um jovem que carrega um cantil mudam a história.',
      bio: 'Nascido em Yesan, província de Chungcheong. Dirigiu escolas noturnas e um movimento de esclarecimento camponês em casa, depois foi a Xangai, juntou-se à Organização Patriótica Coreana e morreu pela causa após o ataque ao Parque Hongkou em 1932.',
      chron: [[1908, 'Nasce em Yesan'], [1926, 'Abre uma escola noturna; esclarecimento rural'], [1931, 'Junta-se à Organização Patriótica Coreana'], [1932, 'Ato no Parque Hongkou; morre pela causa']]
    },
    {
      id: 'hongbeomdo', n: 'Hong Beom-do', realName: 'Hong Beom-do', hj: '洪範圖', title: 'Hong Beom-do Voador · General de Bongodong',
      era: 'Moderna', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: 'Hong Beom-do',
      cities: ['hoeryong', 'ganggye'], disguiseJob: 'Caçador de montanha de Gapsan', trueJob: 'Hong Beom-do, Comandante em Chefe do Exército da Independência da Coreia',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: 'Bongodong · Cheongsanri', desc: 'Combate em montanha e emboscada +40%, recrutamento de caçadores (fuzileiros) x2' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: 'Um capitão de caçadores de montanha, dito capaz de capturar até tigres, reúne caçadores nas montanhas do norte.',
      rumor: 'Nas colinas de Gapsan e Samsu há um capitão de caçadores que, dizem, encurta distâncias ao caminhar. Os japoneses tremem só de ouvir seu nome.',
      quote: 'As montanhas estão do nosso lado. Em cada vale, os caçadores esperam.',
      cutsceneLine: 'Tiros ecoam pelo vale de Bongodong, e a emboscada dos caçadores engole o inimigo.',
      bio: 'Caçador de montanha de Pyongyang. Formou um exército justo de caçadores em Gapsan e Samsu e, como Comandante em Chefe do Exército da Independência da Coreia, esmagou os japoneses em Bongodong em 1920 e lutou em Cheongsanri.',
      chron: [[1868, 'Nasce em Pyongyang'], [1907, 'Exército justo de caçadores de Gapsan e Samsu'], [1920, 'Grande vitória em Bongodong · Batalha de Cheongsanri'], [1943, 'Morre no Cazaquistão']]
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
    { id: 'syn_3gen', n: 'Reconciliação de Três Gerações', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: 'Opinião pública sobe em todos os domínios + administração e cultura +20%' },
    { id: 'syn_dad_son', n: 'Sangue de Ferro e o Rei Sábio', members: ['taejong', 'sejong'], need: 2, desc: 'Velocidade de pesquisa +20%, segurança e impostos +20%' },
    { id: 'syn_gyeyu', n: 'Expiação de Gyeyu', members: ['danjong', 'sejo'], need: 2, desc: 'A lealdade de ambas as figuras permanece sempre em 100' },
    { id: 'syn_hwangsan', n: 'Além de Hwangsanbeol', members: ['gyebaek', 'kimyusin'], need: 2, desc: 'Ataque e defesa em batalha +15%' },
    { id: 'syn_north4', n: 'Quatro Reis Celestiais do Norte', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: 'Combate no norte e na Manchúria +30%' },
    { id: 'syn_joseon4', n: 'Generais Invictos de Joseon', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: 'Defesa de cerco e combate naval +25%, mais recrutas do exército justo' },
    { id: 'syn_modern3', n: 'Modernização 100 Anos Antes', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: 'Tempo de pesquisa de tecnologia moderna -25%' },
    { id: 'syn_songak', n: 'Sonho de Taebong e Goryeo', members: ['gungye', 'gongmin'], need: 2, desc: 'Eficiência de comércio e espionagem +30%' },
    { id: 'syn_heroines', n: 'Heroínas que Salvaram a Nação', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: 'Opinião pública +25 em todos os domínios, recrutamento de comércio e exército justo +20%' },
    { id: 'syn_indep', n: 'Estrela da Independência da Coreia', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: 'Recrutamento do exército justo x2, moral em batalha +25%, espionagem +30%' }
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
        id: 'allstar', n: 'Crônica dos Reis de Joseon', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: 'a partir da Partida 4 · Escolha um dos 27 reis de Joseon, volte ao ano de sua coroação e governe a nação como esse rei.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: 'Crônica dos Salvadores', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: 'a partir da Partida 5 · 1894. Todos os heróis da Coreia, de Yi Sun-sin a Yu Gwan-sun, despertam de uma vez. Encontre-os e defenda a nação!'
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
      {"idx": 1, "label": "Armadura lamelar de Goguryeo · chapéu de penas", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "Jovem Grande Rei · elmo alado", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "Campanha do norte na neve · armadura de pele", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "Pintura a nanquim · coroa de penas", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "Imperador na corte · manto de dragão", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "Conquistador rugindo", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "Disfarce · caçador do norte", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "Armadura de coroação frontal", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "Soberano do campo de batalha", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "Rei Arqueiro ao pôr do sol", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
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
    npc_official: ['Manto vermelho de funcionário', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['Roupas de erudito', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['Armadura de general', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['Armadura cravejada de oficial militar', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['Hábito de monge', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['Jeogori e baji de plebeu', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['Roupas de arqueiro', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['Hanbok de nobre', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', 'Jeogori amarelo · saia escarlate'], ['#c8e6c9', '#ad1457', 'Jeogori verde-claro · saia roxa'], ['#ffffff', '#1a3a6e', 'Jeogori branco · saia azul-marinho'],
    ['#f8bbd0', '#5d4037', 'Jeogori rosa · saia castanha'], ['#bbdefb', '#c2185b', 'Jeogori azul-celeste · saia rosa-escuro'], ['#ffe0b2', '#2e7d32', 'Jeogori damasco · saia verde']];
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
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · cor ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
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
    gwanggaeto: 'Baixo profundo e majestoso; a voz de comando de um grande rei de espírito', eulji: 'Tom calmo, sem pressa e digno de estrategista', gyebaek: 'Guerreiro solene e resoluto; entonação grave e firme',
    gungye: 'Primeira metade de loucura aguda e gritos, segunda metade de um sorriso sussurrado e sinistro', cheok: 'General feroz, rude e jovial; decisão poderosa', taejong: 'Rei de sangue de ferro, frio e imponente; carisma contido',
    sejong: 'Voz calorosa e benevolente, porém firme, de um rei sábio', danjong: 'Voz clara e frágil de um adolescente; resolução que floresce após a tristeza',
    jeongjo: 'Rei reformador jovem a meia-idade, claro e decidido; declarações poderosas', yisunsin: 'Dignidade inabalável e contida; baixo profundo e confiável'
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
      const label = mode === 'start' ? 'Renascimento de uma Figura Histórica' : mode === 'awaken' ? 'Verdadeira Identidade Despertada' : 'Encontro com um Herói do Tempo';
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
              <div class="th-perk">★ Vantagem única: <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [Rei]' : ''} — ${h.title} · For${h.st.str}/Int${h.st.int}/Tát${h.st.tac}/Com${h.st.biz}/Fab${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ Jogue diretamente como uma figura histórica</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? 'desbloqueado' : `${UNLOCK_RUN}+ partidas`}</div>
            <label style="margin-bottom:6px">Escolha a figura jogável
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">Viajante do tempo moderno · herói padrão</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>46 heróis à deriva no tempo também aparecem nas eras normais · incl. rumores de mercado e encontros forçados</span>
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
      + (o ? `<div class="th-outfit">Roupa casual 3D: ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · Traje de batalha: ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            L.push({ id, n: hp.n, job: hp.job, place: 'Mercado · Laço através do tempo', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            job: isReigning ? `${h.trueJob} (reinante)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? 'Gyeongbokgung (salão do trono)' : 'Mercado · Laço através do tempo',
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
    if (G.news) G.news.push(`!${r.realN || r.n}: o coração foi conquistado; agora é possível recrutá-lo como vassalo em 'Recrutar Talento'.`);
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
  const kingRefusal = h => `${h.n}: "Fui um rei que governou uma nação. Não posso ser súdito de ninguém agora. ...Mas se sua vontade não mudar, peça-me de novo outro dia."`;
  const kingAccept = h => `${h.n}: "Recusei por dois meses, mas sua vontade não se curvou. Muito bem — deponho a coroa e emprestarei minha força ao seu caminho."`;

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
          const c2 = await ask(`${h.n}(${h.title}) — você os procurou de novo.`,
            [left ? `Pedir de novo que se torne seu vassalo (${left} mais mês(es) de recusa)` : 'Pedir de novo que se torne seu vassalo', 'Desistir'],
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
            `${h.n}: "${h.quote}"\nRevelada sua verdadeira identidade, ${h.n}(${h.title}) pergunta o que você pretende.`,
            [KING_IDS.has(h.id) ? `Pedir que se torne seu vassalo (reis recusam por mais de ${KING_REFUSE_MONTHS} meses)` : 'Pedir que realizem juntos um grande feito (desbloqueia o recrutamento de vassalos)', 'Tomá-lo como mestre e pedir orientação (atributos +3 · fama +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: "Muito bem! Procure-me de novo numa taverna ou por Recrutar Talento. Emprestarei minha força a você."`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`[Rumor de Mercado] ${pickH.rumor}`, 'hero_rumor'];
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
        `Um vendedor ambulante vem correndo, ofegante, do mercado e agarra sua manga.\n"Senhor, espere um instante! Agora mesmo, em ${curCity.name} apareceu uma pessoa extraordinária!\n『${hereUnfound.rumor}』\nVai ao encontro dela pessoalmente?"`,
        [`Ir procurá-los agora mesmo (${hereUnfound.disguiseJob} encontro)`, 'Procurarei depois entre o povo da cidade'],
        { n: 'Vendedor ambulante do mercado', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>Aparece em: ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? 'Despertado' : 'Descoberto'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? 'Rei · Especial' : 'Rei'} · não pode ser vassalo</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>For${h.st.str} Int${h.st.int} Tát${h.st.tac} Car${h.st.cha} Com${h.st.biz} Fab${h.st.cra}</small><small><b>Vantagem:</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>Ver biografia · crônica</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`Códice Biográfico de Figuras (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', 'Todos'], ['king', 'Reis de Joseon'], ['hero', 'Príncipes · Generais'], ['ancient', 'Três Reinos · Goryeo'], ['heroine', 'Heroínas']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← Info do personagem</button>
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