/* ui1122.js — UI 점검(2~22번) + 전체 화면/메뉴/초상/성곽/타이틀(종료 버튼 포함) 개선 패치 (18개 언어 지원) */
(function () {
  var LG = (window.LANG || document.documentElement.lang || 'ko').replace('_', '-');
  var T = {
    ko: {
      legend: '범례', legT: '지도 표시', port_r: '강 나루', port_s: '바다 나루', res: '특산물', close: '닫기',
      e_ret: '가신이 아직 없다 — 주막에서 인재를 등용하면 쓸 수 있다', e_rep: '첫 결산 보고는 다음 달 1일에 올라온다', e_dip: '영지가 생기면 외교를 할 수 있다',
      e_cou: '영지나 가신이 생기면 월초 회의가 열린다', e_pri: '사로잡은 장수가 없다', e_mis: '맡은 임무가 없다 — 월초 회의에서 받는다',
      d_none: '부대가 없다', d_cap: '이번 달 모을 사람이나 돈이 모자란다', d_money: '돈이 모자란다', more: '눌러서 펼치기',
      demoBadge: '체험판 · 1432~1910', contBtn: '이어하기', loadSlotFmt: '이어하기 ({0}슬롯)',
      exitBtn: '종료',
      exitBlockedMsg: '브라우저 보안 정책으로 탭이 직접 닫히지 않을 수 있습니다. 브라우저 탭(✕)이나 창을 닫아 종료해 주세요.',
      helpBtn: '조작법 · 안내', helpTitle: '체험판 안내 및 조작법',
      helpBody: '<p class="sub">현대의 인물이 조선(1432~1910)으로 떨어져 상업·기술·내정·군사로 역사를 바꾸는 전략 시뮬레이션 체험판입니다.</p>' +
        '<h4>기본 조작 및 단축키</h4>' +
        '<table class="tbl">' +
        '<tr><th>마을 화면</th><td>건물을 눌러 대화·일하기·연구·제조·교역을 진행합니다. 하루 행동 시 체력이 소모되며 주막·자택에서 회복합니다.</td></tr>' +
        '<tr><th>지역지도</th><td>고을을 눌러 이동하거나, 빈 땅(육각 칸)을 눌러 지역 탐사·특산 시설 개발·새 고을 건설을 할 수 있습니다.</td></tr>' +
        '<tr><th>전투 조작</th><td><b>WASD / 방향키</b> 또는 <b>마우스 드래그</b> 이동 · <b>Space</b> 대쉬 · <b>E</b> 점프 내려찍기 · <b>숫자 1~0</b> 진형 변경 · <b>Esc</b> 후퇴</td></tr>' +
        '<tr><th>창 닫기 / 대화</th><td>화면 바깥 클릭 또는 <b>Esc</b>로 창 닫기 · <b>Space / Enter</b>로 대화 넘기기</td></tr>' +
        '</table>',
      creditBtn: '크레딧', creditTitle: '시간여행조선전 — 크레딧',
      creditBody: '<p class="sub"><b>시간여행조선전</b> 체험판</p>' +
        '<table class="tbl">' +
        '<tr><th>기획 · 개발</th><td>1인 인디 역사 전략 시뮬레이션 프로젝트</td></tr>' +
        '<tr><th>시대 배경</th><td>1432년(세종) · 1590년(선조) · 1777년(정조) · 1864년(고종) ~ 1910년</td></tr>' +
        '<tr><th>글꼴</th><td>나눔고딕 (Nanum Gothic) · 도현체 (Do Hyeon) · 고운바탕 · 고운돋움</td></tr>' +
        '</table>',
      viewMap: '성곽 지도', view3D: '3D 성 전경', councilBanner: '월초 정무 회의 · 성주 결재 및 장수 명령'
    },
    en: {
      legend: 'Legend', legT: 'Map symbols', port_r: 'River port', port_s: 'Sea port', res: 'Specialties', close: 'Close',
      e_ret: 'No retainers yet — recruit talent at a tavern', e_rep: 'The first report comes on the 1st of next month', e_dip: 'Diplomacy opens once you hold a territory',
      e_cou: 'The council opens once you have territory or retainers', e_pri: 'No captured generals', e_mis: 'No missions — take them at the monthly council',
      d_none: 'No units', d_cap: 'Not enough people or money this month', d_money: 'Not enough money', more: 'Click to expand',
      demoBadge: 'Demo · 1432–1910', contBtn: 'Continue', loadSlotFmt: 'Continue ({0} saves)',
      exitBtn: 'Exit',
      exitBlockedMsg: 'Your browser may block automatic tab closing. Please close the browser tab or window manually.',
      helpBtn: 'Controls & Guide', helpTitle: 'Demo Guide & Controls',
      helpBody: '<p class="sub">Lead a modern time-traveler across Joseon Korea (1432–1910) through trade, technology, governance, and warfare.</p>' +
        '<h4>Controls & Shortcuts</h4>' +
        '<table class="tbl">' +
        '<tr><th>Town View</th><td>Click buildings to talk, work, research, craft, and trade. Rest at a tavern or home to restore stamina.</td></tr>' +
        '<tr><th>World Map</th><td>Click towns to travel, or click hex tiles to survey resources, build facilities, and found new towns.</td></tr>' +
        '<tr><th>Battle</th><td><b>WASD / Arrows</b> or <b>Drag</b> to move · <b>Space</b> Dash · <b>E</b> Jump Slam · <b>1–0</b> Formations · <b>Esc</b> Retreat</td></tr>' +
        '<tr><th>UI</th><td>Click outside or press <b>Esc</b> to close windows · <b>Space / Enter</b> to advance dialogue</td></tr>' +
        '</table>',
      creditBtn: 'Credits', creditTitle: 'Time Travel Joseon — Credits',
      creditBody: '<p class="sub"><b>Time Travel Joseon</b> Demo</p>' +
        '<table class="tbl">' +
        '<tr><th>Design & Dev</th><td>Solo Indie Historical Strategy Simulation</td></tr>' +
        '<tr><th>Scenarios</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr>' +
        '<tr><th>Fonts</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr>' +
        '</table>',
      viewMap: 'Fortress Map', view3D: '3D Castle View', councilBanner: 'Monthly Council · Governors & Commanders'
    },
    ja: {
      legend: '凡例', legT: '地図の記号', port_r: '川の渡し', port_s: '海の港', res: '特産物', close: '閉じる',
      e_ret: '家臣がまだいない — 酒場で人材を登用しよう', e_rep: '最初の決算報告は来月1日', e_dip: '領地を持つと外交ができる',
      e_cou: '領地か家臣ができると月初会議が開く', e_pri: '捕らえた武将はいない', e_mis: '任務はない — 月初会議で受ける',
      d_none: '部隊がない', d_cap: '今月集められる人か金が足りない', d_money: '金が足りない', more: 'クリックで展開',
      demoBadge: '体験版 · 1432~1910', contBtn: '続きから', loadSlotFmt: '続きから ({0}件)',
      exitBtn: '終了',
      exitBlockedMsg: 'ブラウザの仕様により自動で閉じられない場合があります。タブまたはウィンドウを閉じて終了してください。',
      helpBtn: '操作方法・案内', helpTitle: '体験版案内と操作方法',
      helpBody: '<p class="sub">現代から朝鮮時代(1432~1910)へ渡り、商業・技術・内政・軍事で歴史を動かす戦略シミュレーション体験版です。</p>' +
        '<h4>基本操作・ショートカット</h4>' +
        '<table class="tbl">' +
        '<tr><th>町画面</th><td>建物をクリックして会話・仕事・研究・製造・交易を行います。酒場や自宅で体力を回復できます。</td></tr>' +
        '<tr><th>地域地図</th><td>町をクリックして移動、空きマスで地域探査・施設開発・新都市建設が可能です。</td></tr>' +
        '<tr><th>戦闘操作</th><td><b>WASD / 矢印</b>移動 · <b>Space</b>ダッシュ · <b>E</b>ジャンプ攻撃 · <b>1~0</b>陣形変更 · <b>Esc</b>撤退</td></tr>' +
        '</table>',
      creditBtn: 'クレジット', creditTitle: '時間旅行朝鮮伝 — クレジット',
      creditBody: '<p class="sub"><b>時間旅行朝鮮伝</b> 体験版</p><p>個人制作 歴史時間旅行戦略シミュレーション</p>',
      viewMap: '城郭地図', view3D: '3D城全景', councilBanner: '月初評定 · 城主決裁と武将命令'
    },
    'zh-CN': {
      legend: '图例', legT: '地图符号', port_r: '河港', port_s: '海港', res: '特产', close: '关闭',
      e_ret: '还没有家臣 — 去酒馆招揽人才', e_rep: '第一份结算报告在下月1日', e_dip: '拥有领地后才能外交',
      e_cou: '有领地或家臣后才开月初会议', e_pri: '没有俘获的将领', e_mis: '没有任务 — 在月初会议领取',
      d_none: '没有部队', d_cap: '本月可招的人或钱不够', d_money: '钱不够', more: '点击展开',
      demoBadge: '体验版 · 1432~1910', contBtn: '继续游戏', loadSlotFmt: '继续游戏 ({0}个存档)',
      exitBtn: '退出',
      exitBlockedMsg: '浏览器可能阻止自动关闭页面，请手动关闭当前标签页或窗口。',
      helpBtn: '操作指南', helpTitle: '体验版说明与操作指南',
      helpBody: '<p class="sub">穿越至朝鲜时代(1432~1910)，通过商业、科技、内政与军事改写历史。</p>' +
        '<table class="tbl"><tr><th>战斗快捷键</th><td><b>WASD/方向键</b>移动 · <b>Space</b>冲刺 · <b>E</b>跳斩 · <b>1~0</b>阵型 · <b>Esc</b>撤退</td></tr></table>',
      creditBtn: '制作人员', creditTitle: '时间旅行朝鲜传 — 制作人员',
      creditBody: '<p class="sub"><b>时间旅行朝鲜传</b> 体验版 — 独立历史策略模拟游戏</p>',
      viewMap: '城郭地图', view3D: '3D城池全貌', councilBanner: '月初会议 · 城主批复与武将指令'
    },
    'zh-TW': {
      legend: '圖例', legT: '地圖符號', port_r: '河港', port_s: '海港', res: '特產', close: '關閉',
      e_ret: '還沒有家臣 — 去酒館招攬人才', e_rep: '第一份結算報告在下月1日', e_dip: '擁有領地後才能外交',
      e_cou: '有領地或家臣後才開月初會議', e_pri: '沒有俘獲的將領', e_mis: '沒有任務 — 在月初會議領取',
      d_none: '沒有部隊', d_cap: '本月可招的人或錢不夠', d_money: '錢不夠', more: '點擊展開',
      demoBadge: '體驗版 · 1432~1910', contBtn: '繼續遊戲', loadSlotFmt: '繼續遊戲 ({0}個存檔)',
      exitBtn: '結束',
      exitBlockedMsg: '瀏覽器可能阻擋自動關閉分頁，請手動關閉目前分頁或視窗。',
      helpBtn: '操作指南', helpTitle: '體驗版說明與操作指南',
      helpBody: '<p class="sub">穿越至朝鮮時代(1432~1910)，透過商業、科技、內政與軍事改寫歷史。</p>' +
        '<table class="tbl"><tr><th>戰鬥快捷鍵</th><td><b>WASD/方向鍵</b>移動 · <b>Space</b>衝刺 · <b>E</b>跳斬 · <b>1~0</b>陣型 · <b>Esc</b>撤退</td></tr></table>',
      creditBtn: '製作人員', creditTitle: '時間旅行朝鮮傳 — 製作人員',
      creditBody: '<p class="sub"><b>時間旅行朝鮮傳</b> 體驗版 — 獨立歷史策略模擬遊戲</p>',
      viewMap: '城郭地圖', view3D: '3D城池全貌', councilBanner: '月初會議 · 城主批覆與武將指令'
    },
    'es': {"legend": "Leyenda", "legT": "Símbolos del mapa", "port_r": "Puerto fluvial", "port_s": "Puerto marítimo", "res": "Productos locales", "close": "Cerrar", "e_ret": "Aún no tienes vasallos — recluta talentos en una taberna", "e_rep": "El primer informe llega el día 1 del mes que viene", "e_dip": "La diplomacia se abre cuando tengas un territorio", "e_cou": "El consejo se abre cuando tengas territorio o vasallos", "e_pri": "No hay generales capturados", "e_mis": "No tienes misiones — recíbelas en el consejo mensual", "d_none": "No hay tropas", "d_cap": "No hay gente o dinero suficiente este mes", "d_money": "No hay dinero suficiente", "more": "Pulsa para desplegar", "demoBadge": "Demo · 1432–1910", "contBtn": "Continuar", "loadSlotFmt": "Continuar ({0} partidas)", "exitBtn": "Salir", "exitBlockedMsg": "Es posible que tu navegador impida cerrar la pestaña automáticamente. Cierra la pestaña o la ventana del navegador manualmente.", "helpBtn": "Controles y guía", "helpTitle": "Guía de la demo y controles", "helpBody": "<p class=\"sub\">Guía a un viajero del tiempo moderno por la Corea Joseon (1432–1910) y cambia la historia con el comercio, la tecnología, el gobierno y la guerra.</p><h4>Controles y atajos</h4><table class=\"tbl\"><tr><th>Vista del pueblo</th><td>Pulsa los edificios para hablar, trabajar, investigar, fabricar y comerciar. Descansa en una taberna o en casa para recuperar energía.</td></tr><tr><th>Mapa del mundo</th><td>Pulsa una ciudad para viajar, o una casilla hexagonal para explorar recursos, construir instalaciones y fundar nuevas ciudades.</td></tr><tr><th>Batalla</th><td><b>WASD / Flechas</b> o <b>Arrastrar</b> para moverte · <b>Space</b> Embestida · <b>E</b> Salto y golpe · <b>1–0</b> Formaciones · <b>Esc</b> Retirada</td></tr><tr><th>Interfaz</th><td>Pulsa fuera o <b>Esc</b> para cerrar ventanas · <b>Space / Enter</b> para avanzar el diálogo</td></tr></table>", "creditBtn": "Créditos", "creditTitle": "Viaje en el tiempo a Joseon — Créditos", "creditBody": "<p class=\"sub\">Demo de <b>Viaje en el tiempo a Joseon</b></p><table class=\"tbl\"><tr><th>Diseño y desarrollo</th><td>Simulación de estrategia histórica de un desarrollador indie</td></tr><tr><th>Escenarios</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Fuentes</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Mapa de la fortaleza", "view3D": "Castillo en 3D", "councilBanner": "Consejo mensual · Gobernadores y comandantes"},
    'pt': {"legend": "Legenda", "legT": "Símbolos do mapa", "port_r": "Porto fluvial", "port_s": "Porto marítimo", "res": "Produtos locais", "close": "Fechar", "e_ret": "Ainda não há vassalos — recrute talentos em uma taverna", "e_rep": "O primeiro relatório chega no dia 1º do próximo mês", "e_dip": "A diplomacia se abre quando você tiver um território", "e_cou": "O conselho se abre quando você tiver território ou vassalos", "e_pri": "Nenhum general capturado", "e_mis": "Nenhuma missão — receba-as no conselho mensal", "d_none": "Nenhuma tropa", "d_cap": "Faltam pessoas ou dinheiro este mês", "d_money": "Dinheiro insuficiente", "more": "Clique para expandir", "demoBadge": "Demo · 1432–1910", "contBtn": "Continuar", "loadSlotFmt": "Continuar ({0} jogos salvos)", "exitBtn": "Sair", "exitBlockedMsg": "Seu navegador pode impedir o fechamento automático da aba. Feche a aba ou a janela do navegador manualmente.", "helpBtn": "Controles e guia", "helpTitle": "Guia da demo e controles", "helpBody": "<p class=\"sub\">Conduza um viajante do tempo moderno pela Coreia Joseon (1432–1910) e mude a história com comércio, tecnologia, governo e guerra.</p><h4>Controles e atalhos</h4><table class=\"tbl\"><tr><th>Vila</th><td>Clique nos prédios para conversar, trabalhar, pesquisar, fabricar e negociar. Descanse em uma taverna ou em casa para recuperar a energia.</td></tr><tr><th>Mapa-múndi</th><td>Clique nas cidades para viajar, ou nos hexágonos para explorar recursos, construir instalações e fundar novas cidades.</td></tr><tr><th>Batalha</th><td><b>WASD / Setas</b> ou <b>Arrastar</b> para mover · <b>Space</b> Investida · <b>E</b> Salto e golpe · <b>1–0</b> Formações · <b>Esc</b> Recuar</td></tr><tr><th>Interface</th><td>Clique fora ou aperte <b>Esc</b> para fechar janelas · <b>Space / Enter</b> para avançar o diálogo</td></tr></table>", "creditBtn": "Créditos", "creditTitle": "Viagem no Tempo a Joseon — Créditos", "creditBody": "<p class=\"sub\">Demo de <b>Viagem no Tempo a Joseon</b></p><table class=\"tbl\"><tr><th>Design e desenvolvimento</th><td>Simulação de estratégia histórica de um desenvolvedor indie solo</td></tr><tr><th>Cenários</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Fontes</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Mapa da fortaleza", "view3D": "Castelo em 3D", "councilBanner": "Conselho mensal · Governadores e comandantes"},
    'de': {"legend": "Legende", "legT": "Kartensymbole", "port_r": "Flusshafen", "port_s": "Seehafen", "res": "Spezialitäten", "close": "Schließen", "e_ret": "Noch keine Gefolgsleute — wirb in einer Schenke Talente an", "e_rep": "Der erste Bericht kommt am 1. des nächsten Monats", "e_dip": "Diplomatie ist möglich, sobald du ein Gebiet besitzt", "e_cou": "Der Rat tagt, sobald du Gebiet oder Gefolgsleute hast", "e_pri": "Keine gefangenen Generäle", "e_mis": "Keine Aufträge — hol sie dir beim Monatsrat", "d_none": "Keine Einheiten", "d_cap": "Diesen Monat fehlen Leute oder Geld", "d_money": "Nicht genug Geld", "more": "Klicken zum Aufklappen", "demoBadge": "Demo · 1432–1910", "contBtn": "Fortsetzen", "loadSlotFmt": "Fortsetzen ({0} Spielstände)", "exitBtn": "Beenden", "exitBlockedMsg": "Dein Browser verhindert eventuell das automatische Schließen des Tabs. Bitte schließe den Browser-Tab oder das Fenster selbst.", "helpBtn": "Steuerung & Hilfe", "helpTitle": "Demo-Hilfe & Steuerung", "helpBody": "<p class=\"sub\">Führe einen Zeitreisenden aus der Gegenwart durch Joseon-Korea (1432–1910) – mit Handel, Technik, Verwaltung und Krieg.</p><h4>Steuerung & Tastenkürzel</h4><table class=\"tbl\"><tr><th>Stadtansicht</th><td>Klicke Gebäude an, um zu reden, zu arbeiten, zu forschen, herzustellen und zu handeln. Ruhe in einer Schenke oder zu Hause, um Ausdauer zu erholen.</td></tr><tr><th>Weltkarte</th><td>Klicke Städte an, um zu reisen, oder Hexfelder, um Ressourcen zu erkunden, Anlagen zu bauen und neue Städte zu gründen.</td></tr><tr><th>Kampf</th><td><b>WASD / Pfeiltasten</b> oder <b>Ziehen</b> zum Bewegen · <b>Space</b> Sprint · <b>E</b> Sprungangriff · <b>1–0</b> Formationen · <b>Esc</b> Rückzug</td></tr><tr><th>Oberfläche</th><td>Außerhalb klicken oder <b>Esc</b> drücken schließt Fenster · <b>Space / Enter</b> setzt den Dialog fort</td></tr></table>", "creditBtn": "Mitwirkende", "creditTitle": "Zeitreise nach Joseon — Mitwirkende", "creditBody": "<p class=\"sub\"><b>Zeitreise nach Joseon</b> Demo</p><table class=\"tbl\"><tr><th>Konzept & Entwicklung</th><td>Historische Strategie-Simulation eines Solo-Indie-Entwicklers</td></tr><tr><th>Szenarien</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Schriften</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Festungskarte", "view3D": "3D-Burgansicht", "councilBanner": "Monatsrat · Statthalter & Befehlshaber"},
    'fr': {"legend": "Légende", "legT": "Symboles de la carte", "port_r": "Port fluvial", "port_s": "Port maritime", "res": "Spécialités", "close": "Fermer", "e_ret": "Aucun vassal pour l'instant — recrutez des talents à l'auberge", "e_rep": "Le premier rapport arrive le 1er du mois prochain", "e_dip": "La diplomatie s'ouvre dès que vous possédez un territoire", "e_cou": "Le conseil se réunit dès que vous avez un territoire ou des vassaux", "e_pri": "Aucun général captif", "e_mis": "Aucune mission — recevez-en au conseil mensuel", "d_none": "Aucune unité", "d_cap": "Pas assez d'hommes ou d'argent ce mois-ci", "d_money": "Pas assez d'argent", "more": "Cliquez pour déplier", "demoBadge": "Démo · 1432–1910", "contBtn": "Continuer", "loadSlotFmt": "Continuer ({0} sauvegardes)", "exitBtn": "Quitter", "exitBlockedMsg": "Votre navigateur peut empêcher la fermeture automatique de l'onglet. Veuillez fermer l'onglet ou la fenêtre vous-même.", "helpBtn": "Commandes & Guide", "helpTitle": "Guide de la démo & Commandes", "helpBody": "<p class=\"sub\">Guidez un voyageur temporel moderne à travers la Corée de Joseon (1432–1910) par le commerce, la technique, l'administration et la guerre.</p><h4>Commandes & Raccourcis</h4><table class=\"tbl\"><tr><th>Vue de la ville</th><td>Cliquez sur les bâtiments pour parler, travailler, rechercher, fabriquer et commercer. Reposez-vous à l'auberge ou chez vous pour récupérer votre endurance.</td></tr><tr><th>Carte du monde</th><td>Cliquez sur une ville pour voyager, ou sur une case hexagonale pour prospecter, bâtir des installations et fonder de nouvelles villes.</td></tr><tr><th>Combat</th><td><b>WASD / Flèches</b> ou <b>Glisser</b> pour se déplacer · <b>Space</b> Ruée · <b>E</b> Saut frappé · <b>1–0</b> Formations · <b>Esc</b> Retraite</td></tr><tr><th>Interface</th><td>Cliquez à l'extérieur ou appuyez sur <b>Esc</b> pour fermer · <b>Space / Enter</b> pour faire avancer le dialogue</td></tr></table>", "creditBtn": "Crédits", "creditTitle": "Voyage temporel à Joseon — Crédits", "creditBody": "<p class=\"sub\"><b>Voyage temporel à Joseon</b> Démo</p><table class=\"tbl\"><tr><th>Conception & Dév.</th><td>Simulation de stratégie historique d'un développeur indépendant solo</td></tr><tr><th>Scénarios</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Polices</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Carte de la forteresse", "view3D": "Vue 3D du château", "councilBanner": "Conseil mensuel · Gouverneurs & Commandants"},
    'ru': {"legend": "Легенда", "legT": "Обозначения на карте", "port_r": "Речная пристань", "port_s": "Морской порт", "res": "Особые товары", "close": "Закрыть", "e_ret": "Вассалов пока нет — нанимайте людей в таверне", "e_rep": "Первый отчёт придёт 1-го числа следующего месяца", "e_dip": "Дипломатия откроется, когда у вас появятся владения", "e_cou": "Совет собирается, когда есть владения или вассалы", "e_pri": "Пленных военачальников нет", "e_mis": "Поручений нет — получите их на ежемесячном совете", "d_none": "Нет отрядов", "d_cap": "В этом месяце не хватает людей или денег", "d_money": "Не хватает денег", "more": "Нажмите, чтобы развернуть", "demoBadge": "Демо · 1432–1910", "contBtn": "Продолжить", "loadSlotFmt": "Продолжить (сохранений: {0})", "exitBtn": "Выход", "exitBlockedMsg": "Браузер может запретить автоматически закрыть вкладку. Закройте вкладку или окно браузера вручную.", "helpBtn": "Управление и справка", "helpTitle": "Справка по демо и управление", "helpBody": "<p class=\"sub\">Ведите современного путешественника во времени по Корее эпохи Чосон (1432–1910) — через торговлю, технологии, управление и войну.</p><h4>Управление и горячие клавиши</h4><table class=\"tbl\"><tr><th>Город</th><td>Нажимайте на здания, чтобы говорить, работать, исследовать, изготавливать и торговать. Отдых в таверне или дома восстанавливает силы.</td></tr><tr><th>Карта мира</th><td>Нажмите на город, чтобы отправиться туда, или на шестиугольную клетку, чтобы разведать ресурсы, построить промысел или основать новый город.</td></tr><tr><th>Бой</th><td><b>WASD / стрелки</b> или <b>перетаскивание</b> — движение · <b>Space</b> рывок · <b>E</b> удар в прыжке · <b>1–0</b> построения · <b>Esc</b> отступление</td></tr><tr><th>Интерфейс</th><td>Щелчок вне окна или <b>Esc</b> — закрыть окно · <b>Space / Enter</b> — продолжить диалог</td></tr></table>", "creditBtn": "Авторы", "creditTitle": "Чосон: путешествие во времени — Авторы", "creditBody": "<p class=\"sub\">Демоверсия <b>Чосон: путешествие во времени</b></p><table class=\"tbl\"><tr><th>Дизайн и разработка</th><td>Сольный инди-проект: историческая стратегия</td></tr><tr><th>Сценарии</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Шрифты</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Карта крепости", "view3D": "Крепость в 3D", "councilBanner": "Ежемесячный совет · Наместники и полководцы"},
    'tr': {"legend": "Gösterge", "legT": "Harita işaretleri", "port_r": "Nehir iskelesi", "port_s": "Deniz limanı", "res": "Yöresel ürünler", "close": "Kapat", "e_ret": "Henüz maiyetin yok — handa yetenekli kişileri işe al", "e_rep": "İlk rapor gelecek ayın 1'inde gelir", "e_dip": "Bir toprağın olunca diplomasi açılır", "e_cou": "Toprağın ya da maiyetin olunca meclis toplanır", "e_pri": "Esir alınmış komutan yok", "e_mis": "Görev yok — aylık mecliste alabilirsin", "d_none": "Birlik yok", "d_cap": "Bu ay yeterli insan ya da para yok", "d_money": "Para yetmiyor", "more": "Genişletmek için tıkla", "demoBadge": "Demo · 1432–1910", "contBtn": "Devam Et", "loadSlotFmt": "Devam Et ({0} kayıt)", "exitBtn": "Çıkış", "exitBlockedMsg": "Tarayıcınız sekmenin otomatik kapanmasını engelleyebilir. Lütfen tarayıcı sekmesini veya penceresini elle kapatın.", "helpBtn": "Kontroller ve Rehber", "helpTitle": "Demo Rehberi ve Kontroller", "helpBody": "<p class=\"sub\">Modern bir zaman yolcusunu Joseon Koresi'nde (1432–1910) ticaret, teknoloji, yönetim ve savaşla yönlendirin.</p><h4>Kontroller ve Kısayollar</h4><table class=\"tbl\"><tr><th>Kasaba</th><td>Konuşmak, çalışmak, araştırmak, üretmek ve ticaret yapmak için binalara tıklayın. Handa veya evde dinlenerek dayanıklılığı yenileyin.</td></tr><tr><th>Dünya Haritası</th><td>Yolculuk için kasabalara, kaynak araştırmak, tesis kurmak ve yeni kasaba kurmak için altıgen karelere tıklayın.</td></tr><tr><th>Savaş</th><td><b>WASD / Ok tuşları</b> veya <b>Sürükleme</b> ile hareket · <b>Space</b> Atılma · <b>E</b> Zıplayıp Vuruş · <b>1–0</b> Düzenler · <b>Esc</b> Geri Çekil</td></tr><tr><th>Arayüz</th><td>Pencereleri kapatmak için dışarı tıklayın veya <b>Esc</b> · Diyaloğu ilerletmek için <b>Space / Enter</b></td></tr></table>", "creditBtn": "Emeği Geçenler", "creditTitle": "Zaman Yolcusu Joseon — Emeği Geçenler", "creditBody": "<p class=\"sub\"><b>Zaman Yolcusu Joseon</b> Demo</p><table class=\"tbl\"><tr><th>Tasarım ve Geliştirme</th><td>Tek kişilik bağımsız tarihî strateji simülasyonu</td></tr><tr><th>Senaryolar</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Yazı Tipleri</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Kale Haritası", "view3D": "3D Kale Görünümü", "councilBanner": "Aylık Meclis · Valiler ve Komutanlar"},
    'id': {"legend": "Legenda", "legT": "Simbol peta", "port_r": "Pelabuhan sungai", "port_s": "Pelabuhan laut", "res": "Hasil khas", "close": "Tutup", "e_ret": "Belum ada pengikut — rekrut orang berbakat di kedai", "e_rep": "Laporan pertama datang pada tanggal 1 bulan depan", "e_dip": "Diplomasi terbuka setelah kamu memiliki wilayah", "e_cou": "Dewan bulanan terbuka setelah kamu memiliki wilayah atau pengikut", "e_pri": "Tidak ada jenderal tawanan", "e_mis": "Tidak ada misi — ambil di dewan bulanan", "d_none": "Tidak ada pasukan", "d_cap": "Orang atau uang bulan ini tidak cukup", "d_money": "Uang tidak cukup", "more": "Klik untuk membuka", "demoBadge": "Demo · 1432–1910", "contBtn": "Lanjutkan", "loadSlotFmt": "Lanjutkan ({0} simpanan)", "exitBtn": "Keluar", "exitBlockedMsg": "Peramban mungkin memblokir penutupan tab otomatis. Silakan tutup tab atau jendela peramban secara manual.", "helpBtn": "Kontrol & Panduan", "helpTitle": "Panduan Demo & Kontrol", "helpBody": "<p class=\"sub\">Pimpin seorang penjelajah waktu modern melintasi Joseon Korea (1432–1910) lewat perdagangan, teknologi, pemerintahan, dan peperangan.</p><h4>Kontrol & Pintasan</h4><table class=\"tbl\"><tr><th>Tampilan Kota</th><td>Klik bangunan untuk bicara, bekerja, meneliti, membuat barang, dan berdagang. Beristirahat di kedai atau rumah untuk memulihkan stamina.</td></tr><tr><th>Peta Dunia</th><td>Klik kota untuk bepergian, atau klik petak heksagon untuk menyurvei sumber daya, membangun fasilitas, dan mendirikan kota baru.</td></tr><tr><th>Pertempuran</th><td><b>WASD / Panah</b> atau <b>Seret</b> untuk bergerak · <b>Space</b> Lari cepat · <b>E</b> Lompat hantam · <b>1–0</b> Formasi · <b>Esc</b> Mundur</td></tr><tr><th>UI</th><td>Klik di luar atau tekan <b>Esc</b> untuk menutup jendela · <b>Space / Enter</b> untuk melanjutkan dialog</td></tr></table>", "creditBtn": "Kredit", "creditTitle": "Time Travel Joseon — Kredit", "creditBody": "<p class=\"sub\">Demo <b>Time Travel Joseon</b></p><table class=\"tbl\"><tr><th>Desain & Pengembangan</th><td>Simulasi strategi sejarah indie buatan satu orang</td></tr><tr><th>Skenario</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Fon</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Peta Benteng", "view3D": "Tampilan Kastel 3D", "councilBanner": "Dewan Bulanan · Gubernur & Komandan"},
    'pl': {"legend": "Legenda", "legT": "Symbole mapy", "port_r": "Port rzeczny", "port_s": "Port morski", "res": "Specjały", "close": "Zamknij", "e_ret": "Brak sług — zwerbuj talenty w karczmie", "e_rep": "Pierwszy raport nadejdzie 1. dnia przyszłego miesiąca", "e_dip": "Dyplomacja będzie dostępna, gdy zdobędziesz terytorium", "e_cou": "Rada zbierze się, gdy będziesz mieć terytorium lub sługi", "e_pri": "Brak pojmanych generałów", "e_mis": "Brak misji — otrzymasz je na comiesięcznej radzie", "d_none": "Brak oddziałów", "d_cap": "W tym miesiącu brakuje ludzi lub pieniędzy", "d_money": "Za mało pieniędzy", "more": "Kliknij, aby rozwinąć", "demoBadge": "Demo · 1432–1910", "contBtn": "Kontynuuj", "loadSlotFmt": "Kontynuuj (zapisy: {0})", "exitBtn": "Wyjdź", "exitBlockedMsg": "Przeglądarka może blokować automatyczne zamknięcie karty. Zamknij kartę lub okno przeglądarki ręcznie.", "helpBtn": "Sterowanie i pomoc", "helpTitle": "Przewodnik po demo i sterowanie", "helpBody": "<p class=\"sub\">Poprowadź współczesnego podróżnika w czasie przez Koreę epoki Joseon (1432–1910) – handlem, techniką, zarządzaniem i wojną.</p><h4>Sterowanie i skróty</h4><table class=\"tbl\"><tr><th>Widok miasta</th><td>Klikaj budynki, aby rozmawiać, pracować, badać, wytwarzać i handlować. Odpoczywaj w karczmie lub w domu, aby odzyskać wytrzymałość.</td></tr><tr><th>Mapa świata</th><td>Kliknij miasto, aby podróżować, lub pole heksagonalne, aby badać zasoby, budować obiekty i zakładać nowe miasta.</td></tr><tr><th>Bitwa</th><td><b>WASD / Strzałki</b> lub <b>Przeciąganie</b> – ruch · <b>Space</b> Zryw · <b>E</b> Uderzenie z wyskoku · <b>1–0</b> Szyki · <b>Esc</b> Odwrót</td></tr><tr><th>Interfejs</th><td>Kliknij poza oknem lub naciśnij <b>Esc</b>, aby zamknąć · <b>Space / Enter</b>, aby kontynuować dialog</td></tr></table>", "creditBtn": "Twórcy", "creditTitle": "Podróż w czasie do Joseon — Twórcy", "creditBody": "<p class=\"sub\"><b>Podróż w czasie do Joseon</b> – demo</p><table class=\"tbl\"><tr><th>Projekt i produkcja</th><td>Historyczna symulacja strategiczna jednoosobowego twórcy indie</td></tr><tr><th>Scenariusze</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Czcionki</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Mapa twierdzy", "view3D": "Widok zamku 3D", "councilBanner": "Rada miesięczna · Namiestnicy i dowódcy"},
    'it': {"legend": "Legenda", "legT": "Simboli della mappa", "port_r": "Porto fluviale", "port_s": "Porto marittimo", "res": "Prodotti tipici", "close": "Chiudi", "e_ret": "Ancora nessun vassallo — recluta talenti in una taverna", "e_rep": "Il primo rapporto arriva il 1° del mese prossimo", "e_dip": "La diplomazia si apre quando possiedi un territorio", "e_cou": "Il consiglio si apre quando hai un territorio o dei vassalli", "e_pri": "Nessun generale catturato", "e_mis": "Nessuna missione — ricevile al consiglio mensile", "d_none": "Nessuna truppa", "d_cap": "Mancano uomini o denaro questo mese", "d_money": "Denaro insufficiente", "more": "Clicca per espandere", "demoBadge": "Demo · 1432–1910", "contBtn": "Continua", "loadSlotFmt": "Continua ({0} salvataggi)", "exitBtn": "Esci", "exitBlockedMsg": "Il browser potrebbe impedire la chiusura automatica della scheda. Chiudi manualmente la scheda o la finestra del browser.", "helpBtn": "Comandi e guida", "helpTitle": "Guida alla demo e comandi", "helpBody": "<p class=\"sub\">Guida un viaggiatore nel tempo moderno attraverso la Corea Joseon (1432–1910) e cambia la storia con il commercio, la tecnologia, il governo e la guerra.</p><h4>Comandi e scorciatoie</h4><table class=\"tbl\"><tr><th>Villaggio</th><td>Clicca sugli edifici per parlare, lavorare, ricercare, fabbricare e commerciare. Riposa in una taverna o a casa per recuperare energia.</td></tr><tr><th>Mappa del mondo</th><td>Clicca sulle città per viaggiare, o sulle caselle esagonali per esplorare risorse, costruire strutture e fondare nuove città.</td></tr><tr><th>Battaglia</th><td><b>WASD / Frecce</b> o <b>Trascina</b> per muoverti · <b>Space</b> Scatto · <b>E</b> Salto e schianto · <b>1–0</b> Formazioni · <b>Esc</b> Ritirata</td></tr><tr><th>Interfaccia</th><td>Clicca fuori o premi <b>Esc</b> per chiudere le finestre · <b>Space / Enter</b> per far avanzare il dialogo</td></tr></table>", "creditBtn": "Riconoscimenti", "creditTitle": "Viaggio nel tempo a Joseon — Riconoscimenti", "creditBody": "<p class=\"sub\">Demo di <b>Viaggio nel tempo a Joseon</b></p><table class=\"tbl\"><tr><th>Ideazione e sviluppo</th><td>Simulazione strategica storica di uno sviluppatore indie</td></tr><tr><th>Scenari</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Caratteri</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Mappa della fortezza", "view3D": "Castello in 3D", "councilBanner": "Consiglio mensile · Governatori e comandanti"},
    'uk': {"legend": "Легенда", "legT": "Позначення на мапі", "port_r": "Річкова пристань", "port_s": "Морський порт", "res": "Особливі товари", "close": "Закрити", "e_ret": "Васалів ще немає — наймайте людей у корчмі", "e_rep": "Перший звіт надійде 1-го числа наступного місяця", "e_dip": "Дипломатія відкриється, щойно у вас з'являться володіння", "e_cou": "Рада збирається, коли є володіння або васали", "e_pri": "Полонених воєначальників немає", "e_mis": "Доручень немає — отримайте їх на щомісячній раді", "d_none": "Немає загонів", "d_cap": "Цього місяця бракує людей або грошей", "d_money": "Бракує грошей", "more": "Натисніть, щоб розгорнути", "demoBadge": "Демо · 1432–1910", "contBtn": "Продовжити", "loadSlotFmt": "Продовжити (збережень: {0})", "exitBtn": "Вихід", "exitBlockedMsg": "Браузер може заборонити автоматично закрити вкладку. Закрийте вкладку або вікно браузера вручну.", "helpBtn": "Керування й довідка", "helpTitle": "Довідка про демо та керування", "helpBody": "<p class=\"sub\">Ведіть сучасного мандрівника в часі Кореєю доби Чосон (1432–1910) — через торгівлю, технології, урядування й війну.</p><h4>Керування та гарячі клавіші</h4><table class=\"tbl\"><tr><th>Місто</th><td>Натискайте на будівлі, щоб говорити, працювати, досліджувати, виготовляти й торгувати. Відпочинок у корчмі чи вдома відновлює сили.</td></tr><tr><th>Мапа світу</th><td>Натисніть на місто, щоб вирушити туди, або на шестикутну клітинку, щоб розвідати ресурси, збудувати промисел чи заснувати нове місто.</td></tr><tr><th>Бій</th><td><b>WASD / стрілки</b> або <b>перетягування</b> — рух · <b>Space</b> ривок · <b>E</b> удар у стрибку · <b>1–0</b> шикування · <b>Esc</b> відступ</td></tr><tr><th>Інтерфейс</th><td>Клацання поза вікном або <b>Esc</b> — закрити вікно · <b>Space / Enter</b> — далі в діалозі</td></tr></table>", "creditBtn": "Автори", "creditTitle": "Чосон: подорож у часі — Автори", "creditBody": "<p class=\"sub\">Демоверсія <b>Чосон: подорож у часі</b></p><table class=\"tbl\"><tr><th>Дизайн і розробка</th><td>Сольний інді-проєкт: історична стратегія</td></tr><tr><th>Сценарії</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Шрифти</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Мапа фортеці", "view3D": "Фортеця в 3D", "councilBanner": "Щомісячна рада · Намісники й полководці"},
    'th': {"legend": "คำอธิบาย", "legT": "สัญลักษณ์แผนที่", "port_r": "ท่าเรือแม่น้ำ", "port_s": "ท่าเรือทะเล", "res": "สินค้าพิเศษ", "close": "ปิด", "e_ret": "ยังไม่มีขุนนางในสังกัด — รับคนเก่งเข้าทำงานได้ที่โรงเตี๊ยม", "e_rep": "รายงานสรุปครั้งแรกจะมาถึงในวันที่ 1 ของเดือนหน้า", "e_dip": "เมื่อมีดินแดนของตนเองจึงจะทำการทูตได้", "e_cou": "เมื่อมีดินแดนหรือขุนนางในสังกัด จะมีการประชุมต้นเดือน", "e_pri": "ไม่มีแม่ทัพที่ถูกจับเป็นเชลย", "e_mis": "ไม่มีภารกิจที่ได้รับ — รับได้ที่การประชุมต้นเดือน", "d_none": "ไม่มีกองทหาร", "d_cap": "คนหรือเงินที่จะรวบรวมในเดือนนี้ไม่พอ", "d_money": "เงินไม่พอ", "more": "คลิกเพื่อขยาย", "demoBadge": "ฉบับทดลอง · 1432–1910", "contBtn": "เล่นต่อ", "loadSlotFmt": "เล่นต่อ ({0} ช่องบันทึก)", "exitBtn": "ออก", "exitBlockedMsg": "นโยบายความปลอดภัยของเบราว์เซอร์อาจไม่อนุญาตให้ปิดแท็บโดยอัตโนมัติ โปรดปิดแท็บ (✕) หรือหน้าต่างเบราว์เซอร์เองเพื่อออก", "helpBtn": "การควบคุม · คู่มือ", "helpTitle": "คู่มือฉบับทดลองและการควบคุม", "helpBody": "<p class=\"sub\">เกมจำลองกลยุทธ์ฉบับทดลอง ที่คนยุคปัจจุบันย้อนเวลาไปยังโชซอน (1432–1910) แล้วเปลี่ยนประวัติศาสตร์ด้วยการค้า เทคโนโลยี การปกครอง และการทหาร</p><h4>การควบคุมพื้นฐานและปุ่มลัด</h4><table class=\"tbl\"><tr><th>หน้าจอเมือง</th><td>คลิกอาคารเพื่อสนทนา ทำงาน วิจัย ผลิต และค้าขาย การกระทำแต่ละวันจะใช้พลังกาย ฟื้นฟูได้ที่โรงเตี๊ยมหรือบ้าน</td></tr><tr><th>แผนที่ภูมิภาค</th><td>คลิกเมืองเพื่อเดินทาง หรือคลิกพื้นที่ว่าง (ช่องหกเหลี่ยม) เพื่อสำรวจ พัฒนาแหล่งผลิตพิเศษ หรือสร้างเมืองใหม่</td></tr><tr><th>การต่อสู้</th><td><b>WASD / ปุ่มลูกศร</b> หรือ <b>ลากเมาส์</b> เพื่อเคลื่อนที่ · <b>Space</b> พุ่งตัว · <b>E</b> กระโดดฟาด · <b>1–0</b> เปลี่ยนกระบวนทัพ · <b>Esc</b> ถอยทัพ</td></tr><tr><th>ปิดหน้าต่าง / บทสนทนา</th><td>คลิกนอกหน้าต่างหรือกด <b>Esc</b> เพื่อปิด · กด <b>Space / Enter</b> เพื่อเลื่อนบทสนทนา</td></tr></table>", "creditBtn": "เครดิต", "creditTitle": "ย้อนเวลาสู่โชซอน — เครดิต", "creditBody": "<p class=\"sub\"><b>ย้อนเวลาสู่โชซอน</b> ฉบับทดลอง</p><table class=\"tbl\"><tr><th>ออกแบบ · พัฒนา</th><td>โปรเจกต์เกมจำลองกลยุทธ์ประวัติศาสตร์อินดี้ที่ทำคนเดียว</td></tr><tr><th>ฉากยุคสมัย</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>แบบอักษร</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "แผนที่ป้อมปราการ", "view3D": "ภาพปราสาท 3 มิติ", "councilBanner": "ประชุมราชการต้นเดือน · เจ้าเมืองและแม่ทัพ"},
    'ar': {"legend": "مفتاح الخريطة", "legT": "رموز الخريطة", "port_r": "ميناء نهري", "port_s": "ميناء بحري", "res": "منتجات مميزة", "close": "إغلاق", "e_ret": "لا أتباع بعد — جنّد أصحاب المواهب في الحانة", "e_rep": "يصل أول تقرير ختامي في اليوم الأول من الشهر القادم", "e_dip": "تُتاح الدبلوماسية عندما تمتلك إقليمًا", "e_cou": "يُعقد مجلس أول الشهر عندما يكون لديك إقليم أو أتباع", "e_pri": "لا يوجد قادة أسرى", "e_mis": "لا مهام مُسندة — تُستلم في مجلس أول الشهر", "d_none": "لا توجد وحدات", "d_cap": "لا يكفي الرجال أو المال لهذا الشهر", "d_money": "المال لا يكفي", "more": "انقر للتوسيع", "demoBadge": "نسخة تجريبية · 1432–1910", "contBtn": "متابعة", "loadSlotFmt": "متابعة ({0} حفظ)", "exitBtn": "خروج", "exitBlockedMsg": "قد تمنع سياسة الأمان في المتصفح إغلاق علامة التبويب تلقائيًا. يُرجى إغلاق علامة التبويب (✕) أو نافذة المتصفح يدويًا للخروج.", "helpBtn": "التحكم · الدليل", "helpTitle": "دليل النسخة التجريبية والتحكم", "helpBody": "<p class=\"sub\">نسخة تجريبية من لعبة محاكاة استراتيجية، يسقط فيها شخص من العصر الحديث في مملكة جوسون (1432–1910) ليغيّر التاريخ بالتجارة والتقنية والحكم والحرب.</p><h4>التحكم الأساسي والاختصارات</h4><table class=\"tbl\"><tr><th>شاشة البلدة</th><td>انقر على المباني للحديث والعمل والبحث والتصنيع والتجارة. يستهلك كل يوم من النشاط القدرة على التحمل، وتستعيدها في الحانة أو المنزل.</td></tr><tr><th>الخريطة الإقليمية</th><td>انقر على البلدات للانتقال إليها، أو على أرض خالية (خلية سداسية) لاستكشاف المنطقة أو تطوير منشأة إنتاج أو بناء بلدة جديدة.</td></tr><tr><th>المعركة</th><td><b>WASD / الأسهم</b> أو <b>السحب بالفأرة</b> للتحرك · <b>Space</b> اندفاع · <b>E</b> قفزة وضربة · <b>1–0</b> تغيير التشكيل · <b>Esc</b> انسحاب</td></tr><tr><th>النوافذ / الحوار</th><td>انقر خارج النافذة أو اضغط <b>Esc</b> لإغلاقها · <b>Space / Enter</b> لمتابعة الحوار</td></tr></table>", "creditBtn": "الشكر والتقدير", "creditTitle": "رحلة عبر الزمن إلى جوسون — الشكر والتقدير", "creditBody": "<p class=\"sub\">النسخة التجريبية من <b>رحلة عبر الزمن إلى جوسون</b></p><table class=\"tbl\"><tr><th>التصميم · التطوير</th><td>مشروع مستقل فردي لمحاكاة استراتيجية تاريخية</td></tr><tr><th>الحقب</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>الخطوط</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "خريطة الحصن", "view3D": "منظر القلعة ثلاثي الأبعاد", "councilBanner": "مجلس أول الشهر · الولاة والقادة"},
    'vi': {"legend": "Chú giải", "legT": "Ký hiệu bản đồ", "port_r": "Bến sông", "port_s": "Bến biển", "res": "Đặc sản", "close": "Đóng", "e_ret": "Chưa có gia thần — hãy chiêu mộ nhân tài ở quán trọ", "e_rep": "Báo cáo đầu tiên sẽ đến vào ngày 1 tháng sau", "e_dip": "Có lãnh địa rồi mới có thể ngoại giao", "e_cou": "Có lãnh địa hoặc gia thần thì hội nghị đầu tháng mới được mở", "e_pri": "Không có tướng bị bắt", "e_mis": "Chưa có nhiệm vụ — hãy nhận ở hội nghị đầu tháng", "d_none": "Không có binh đoàn", "d_cap": "Tháng này không đủ người hoặc tiền", "d_money": "Không đủ tiền", "more": "Nhấn để mở rộng", "demoBadge": "Bản dùng thử · 1432–1910", "contBtn": "Tiếp tục", "loadSlotFmt": "Tiếp tục ({0} bản lưu)", "exitBtn": "Thoát", "exitBlockedMsg": "Trình duyệt có thể chặn việc tự đóng thẻ. Vui lòng tự đóng thẻ hoặc cửa sổ trình duyệt.", "helpBtn": "Điều khiển & Hướng dẫn", "helpTitle": "Hướng dẫn bản dùng thử & Điều khiển", "helpBody": "<p class=\"sub\">Dẫn dắt một người du hành thời gian hiện đại qua Joseon Triều Tiên (1432–1910) bằng thương mại, kỹ thuật, nội chính và chiến tranh.</p><h4>Điều khiển & Phím tắt</h4><table class=\"tbl\"><tr><th>Màn hình làng</th><td>Nhấn vào công trình để trò chuyện, làm việc, nghiên cứu, chế tạo và buôn bán. Nghỉ ở quán trọ hoặc nhà để hồi thể lực.</td></tr><tr><th>Bản đồ</th><td>Nhấn vào thị trấn để di chuyển, hoặc nhấn ô lục giác để khảo sát tài nguyên, xây cơ sở và lập thị trấn mới.</td></tr><tr><th>Chiến đấu</th><td><b>WASD / Phím mũi tên</b> hoặc <b>Kéo chuột</b> để di chuyển · <b>Space</b> Lướt · <b>E</b> Nhảy dập · <b>1–0</b> Đội hình · <b>Esc</b> Rút lui</td></tr><tr><th>Giao diện</th><td>Nhấn ra ngoài hoặc bấm <b>Esc</b> để đóng cửa sổ · <b>Space / Enter</b> để chuyển lời thoại</td></tr></table>", "creditBtn": "Danh đề", "creditTitle": "Time Travel Joseon — Danh đề", "creditBody": "<p class=\"sub\">Bản dùng thử <b>Time Travel Joseon</b></p><table class=\"tbl\"><tr><th>Thiết kế & Phát triển</th><td>Game mô phỏng chiến lược lịch sử indie do một người làm</td></tr><tr><th>Kịch bản</th><td>1432 · 1590 · 1777 · 1864 – 1910</td></tr><tr><th>Phông chữ</th><td>Nanum Gothic · Do Hyeon · Gowun Batang</td></tr></table>", "viewMap": "Bản đồ thành", "view3D": "Toàn cảnh thành 3D", "councilBanner": "Hội nghị đầu tháng · Thành chủ & Tướng lĩnh"}
  };
  var L = T[LG] || T.en;
  var RTL = /^ar/.test(LG);

  var LANGS = [
    ['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh-CN', '简体中文'], ['zh-TW', '繁體中文'],
    ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'], ['fr', 'Français'], ['ru', 'Русский'],
    ['vi', 'Tiếng Việt'], ['id', 'Bahasa Indonesia'], ['tr', 'Türkçe'], ['pl', 'Polski'],
    ['it', 'Italiano'], ['uk', 'Українська'], ['th', 'ไทย'], ['ar', 'العربية']
  ];

  /* ---------- 1. 통합 개선 스타일 (타이틀 · 고을정보 · 초상화 · 연구 · 명령메뉴) ---------- */
  var css = [
    '#topbar>span:not(.seal),#topbar>button,#tb-sta>span,#tb-sta>b,#viewlabel,#map-tools button,#cmd .command-children button,#cmd details>summary,#cmd .dynamic-commands button,.mini-btn,.btn.sm,.tbl tr.hd th,.win-body h4{font-family:var(--body)!important;font-weight:700}',
    '#topbar>span:not(.seal){font-size:14.5px}',
    '#viewlabel{font-size:13.5px!important;background:rgba(20,12,6,.88)!important;color:#f3e6c6!important;padding:5px 10px!important;border:1px solid rgba(201,162,74,.55)!important}',
    '.win-body h4{font-size:14.5px}',
    '.tbl.corps{table-layout:fixed;width:100%}',
    '.tbl.corps tr>:nth-child(1){width:38%}.tbl.corps tr>:nth-child(2){width:16%}.tbl.corps tr>:nth-child(3){width:22%}.tbl.corps tr>:nth-child(4){width:24%}',
    '.tbl.corps td:nth-child(1) small{display:block;margin-top:3px;line-height:1.45}',
    '.tbl.corps td:nth-child(2){font-size:17px;font-weight:700;color:var(--ink)}',
    '.tbl.corps td:nth-child(2) small{display:block;font-size:11px;font-weight:400;color:var(--ink2);line-height:1.4}',
    '.tbl.corps td:nth-child(3) small{font-size:11.5px;line-height:1.5}.tbl.corps td:nth-child(3) b{font-size:13.5px;color:var(--red)}',
    '.tbl.corps .tb .tb-row{display:flex;gap:3px;flex-wrap:wrap;justify-content:stretch}.tbl.corps .tb .tb-row>button{flex:1 1 auto;min-width:0;max-width:100%;white-space:normal!important;overflow-wrap:anywhere}',
    '.tbl.corps .tb .tb-row:not(:has([data-go],[data-go2]))+.tb-row:has([data-go],[data-go2]){border-top:1px dashed #b9a57c;margin-top:6px;padding-top:6px}',
    '.tbl.corps .tb [data-go],.tbl.corps .tb [data-go2]{text-align:' + (RTL ? 'right' : 'left') + '}',
    '.tbl button:disabled,.mini-btn:disabled,.act:disabled,.btn:disabled,#win button:disabled{opacity:.4;border-style:dashed!important;filter:grayscale(.85);cursor:not-allowed}',
    '#win .win-body>p.sub.ui-clamp{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer}',
    '#win .win-body>p.sub.ui-clamp::after{content:""}',
    '#win .win-body>p.sub.ui-clamp:hover{background:rgba(201,162,74,.08)}',
    '#cmd button.ui-empty{opacity:.5}',
    '#cmd button.ui-cur{box-shadow:inset ' + (RTL ? '-' : '') + '4px 0 0 var(--gold2);color:var(--gold2)!important;background:linear-gradient(#5f3b26,#46291a)!important}',
    '#cmd details.ui-cur-g>summary{color:var(--gold2)!important}',
    '#ui-legend{position:absolute;z-index:6;top:44px;' + (RTL ? 'left' : 'right') + ':12px;background:rgba(36,22,15,.94);color:var(--hanji);border:1px solid var(--gold);padding:10px 12px;font:13px/1.5 var(--body);max-width:280px;max-height:60vh;overflow:auto}',
    '#ui-legend h5{margin:0 0 6px;font:700 14px var(--body);color:var(--gold2)}#ui-legend .r{display:flex;align-items:center;gap:8px;margin:3px 0}',
    '#ui-legend i{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:rgba(40,26,14,.9);border:1.5px solid #e8c45a;color:#f6e7b8;font:700 13px "Gowun Batang",serif;font-style:normal;flex:none}',
    '#ui-legend i.port{background:#2c5f8a;color:#fff;border-color:#f4e3b0}#ui-legend i.port.r{background:#3a8a7a}',
    '#ui-legend .cols{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}',

    /* 타이틀 화면 개편: 한 줄 타이틀 + 중복 버튼 제거 + 이어하기/크레딧/종료 배치 */
    '#title-top-bar{position:fixed;top:14px;' + (RTL ? 'left' : 'right') + ':16px;z-index:10;display:flex;align-items:center;gap:8px;background:rgba(28,16,10,.88);border:1px solid var(--golddim);padding:6px 10px;border-radius:3px;box-shadow:0 4px 16px rgba(0,0,0,.5)}',
    '#title-top-bar .demo-seal{background:var(--red);color:#fff6dc;font-family:var(--display);font-size:12px;padding:3px 8px;border:1px solid var(--gold2);letter-spacing:.05em}',
    '#title-top-bar select{background:var(--lacquer2);color:var(--hanji);border:1px solid var(--golddim);padding:3px 6px;font-size:12.5px;border-radius:2px}',
    '#title-top-bar button{background:var(--lacquer3);color:var(--gold2);border:1px solid var(--golddim);padding:3px 9px;font-size:12.5px;border-radius:2px}',
    '#title-top-bar button:hover{border-color:var(--gold2);background:#5c3a26}',
    '#title .title-card{background:rgba(28,16,10,.86)!important;border:2px solid var(--golddim);outline:1px solid rgba(230,199,110,.35);box-shadow:0 14px 44px rgba(0,0,0,.72);border-radius:4px;padding:32px 44px 28px!important;max-width:min(760px,94vw)!important;backdrop-filter:blur(3px)}',
    '#title .title-hanja{font-size:clamp(36px,6.2vw,74px)!important;white-space:nowrap}',
    '#title .title-card p{background:rgba(18,10,6,.62);border:1px solid rgba(201,162,74,.28);padding:12px 16px;border-radius:3px;color:#f5ebd4!important;font-size:14.5px;line-height:1.72;margin:14px auto 20px!important;text-shadow:0 1px 2px #000}',
    '#title .title-btns{width:100%;max-width:360px;margin:0 auto;gap:10px}',
    '#title #t-new{width:100%;font-size:18px;padding:.72em 1.4em;letter-spacing:.12em;box-shadow:0 4px 14px rgba(0,0,0,.45)}',
    '#title-sub-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}',
    '#title-sub-row .btn{width:100%;padding:.55em .8em;font-size:14px;text-align:center}',
    '#title #t-exit-btn{width:100%;padding:.48em .8em;font-size:13.5px;opacity:.9}',
    '#title-slots{display:none!important}',
    '#title-modal{position:fixed;inset:0;z-index:25;background:rgba(12,7,4,.78);display:grid;place-items:center;padding:16px}',
    '#title-modal[hidden]{display:none!important}',
    '#title-modal .tm-box{background:var(--hanji);color:var(--ink);border:3px solid var(--lacquer3);outline:2px solid var(--gold);width:min(540px,100%);max-height:80vh;display:flex;flex-direction:column;box-shadow:0 12px 36px rgba(0,0,0,.65)}',

    /* 고을 정보 창 성곽 지도 / 3D 성 뷰 전환 탭 */
    '.ci8-tabs{display:flex;gap:4px;margin-bottom:6px}',
    '.ci8-tab{background:var(--lacquer2);color:var(--hanji);border:1px solid var(--golddim);padding:3px 9px;font-size:12px;cursor:pointer;border-radius:2px}',
    '.ci8-tab.on{background:var(--red);color:#fff6dc;border-color:var(--gold2)}',

    /* 가신 관리 / 장수 등용 미니 초상화 */
    '.ret-pt{width:38px;height:46px;border:1.5px solid var(--golddim);border-radius:2px;background:#e9dcbc;flex:none;vertical-align:middle}',
    '.ret-cell{display:flex;align-items:center;gap:8px}',

    /* 연구 목표 아이콘 & 월초 회의 상단 배너 */
    '.rt-ic-box{width:54px;height:40px;border:1.5px solid var(--gold);border-radius:3px;background:#e6d9b8;flex:none;overflow:hidden;position:relative}',
    '.council-banner{height:84px;margin:-12px -14px 10px;background:linear-gradient(90deg,rgba(36,22,15,.85),rgba(36,22,15,.35)),url(img/in_gwana.webp) center/cover no-repeat;border-bottom:2px solid var(--gold);display:flex;align-items:flex-end;padding:8px 14px;color:var(--gold2);font-family:var(--display);font-size:15px;text-shadow:0 1px 3px #000}',

    /* 우측 명령 메뉴(#cmd) 기본 펼침 */
    '#cmd summary{display:flex;justify-content:space-between;align-items:center}'
  ].join('\n');

  var st = document.createElement('style');
  st.id = 'ui1122-css';
  st.textContent = css;
  document.head.appendChild(st);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  function g(name) {
    try {
      if (window[name] !== undefined) return window[name];
      if (name === 'G' && typeof G !== 'undefined') return G;
      if (name === 'owned' && typeof owned === 'function') return owned;
      if (name === 'RES_GLYPH' && typeof RES_GLYPH !== 'undefined') return RES_GLYPH;
    } catch (e) {}
    return undefined;
  }

  /* ---------- 타이틀 화면 개편 (이어하기 / 크레딧 / 종료 버튼 포함) ---------- */
  function openTitleModal(title, bodyHtml) {
    var m = document.getElementById('title-modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'title-modal';
      m.hidden = true;
      m.addEventListener('click', function (e) { if (e.target === m) m.hidden = true; });
      document.body.appendChild(m);
    }
    m.innerHTML = '<div class="tm-box"><div class="win-title"><span>' + title + '</span><button class="x" id="tm-close">✕</button></div><div class="win-body">' + bodyHtml + '</div></div>';
    m.hidden = false;
    m.querySelector('#tm-close').addEventListener('click', function () { m.hidden = true; });
  }

  function cleanLegacyTitleExtras(titleEl) {
    var btns = titleEl.querySelector('.title-btns');
    if (btns) {
      Array.from(btns.children).forEach(function (el) {
        if (el.id !== 't-new' && el.id !== 'title-sub-row' && el.id !== 't-exit-btn' && el.id !== 'title-slots') {
          el.style.display = 'none';
        }
      });
    }
    var card = titleEl.querySelector('.title-card');
    if (card) {
      Array.from(card.children).forEach(function (el) {
        if (!el.classList.contains('title-hanja') && !el.classList.contains('title-ko') && !el.classList.contains('title-btns') && el.tagName !== 'P') {
          el.style.display = 'none';
        }
      });
    }
  }

  function triggerExit() {
    try { window.close(); } catch (e) {}
    setTimeout(function () {
      if (!window.closed) {
        openTitleModal(L.exitBtn, '<p class="sub">' + L.exitBlockedMsg + '</p>');
      }
    }, 120);
  }

  function enhanceTitle() {
    var titleEl = document.getElementById('title');
    if (!titleEl) return;

    if (!document.getElementById('title-top-bar')) {
      var bar = document.createElement('div');
      bar.id = 'title-top-bar';
      var opts = LANGS.map(function (pair) {
        return '<option value="' + pair[0] + '"' + (pair[0] === LG ? ' selected' : '') + '>' + pair[1] + '</option>';
      }).join('');
      bar.innerHTML = '<span class="demo-seal">' + L.demoBadge + '</span>' +
        '<select id="t-lang-sel" aria-label="Language">' + opts + '</select>' +
        '<button type="button" id="t-help-btn">? ' + L.helpBtn + '</button>';
      titleEl.appendChild(bar);

      bar.querySelector('#t-lang-sel').addEventListener('change', function (e) {
        var next = e.target.value;
        try { localStorage.setItem('tj_lang', next); } catch (err) {}
        location.href = 'index_' + next + '.html' + location.hash;
      });
      bar.querySelector('#t-help-btn').addEventListener('click', function () {
        openTitleModal(L.helpTitle, L.helpBody);
      });
    }

    var btns = titleEl.querySelector('.title-btns');
    if (btns && !document.getElementById('title-sub-row')) {
      var row = document.createElement('div');
      row.id = 'title-sub-row';
      row.innerHTML = '<button type="button" class="btn" id="t-cont-btn">' + L.contBtn + '</button>' +
        '<button type="button" class="btn" id="t-cred-btn">' + L.creditBtn + '</button>';
      btns.appendChild(row);

      var exitBtn = document.createElement('button');
      exitBtn.type = 'button';
      exitBtn.className = 'btn';
      exitBtn.id = 't-exit-btn';
      exitBtn.textContent = L.exitBtn;
      btns.appendChild(exitBtn);

      row.querySelector('#t-cont-btn').addEventListener('click', function () {
        if (typeof slotsHtml === 'function') {
          var h = slotsHtml('load');
          var body = h.indexOf('data-l') >= 0 ? h : '<p class="sub">저장된 진행이 없습니다.</p>';
          openTitleModal(L.contBtn, body);
          var m = document.getElementById('title-modal');
          if (m) m.querySelectorAll('[data-l]').forEach(function (b) {
            b.addEventListener('click', function () {
              m.hidden = true;
              if (typeof loadSlot === 'function') loadSlot(+b.dataset.l);
            });
          });
        }
      });
      row.querySelector('#t-cred-btn').addEventListener('click', function () {
        openTitleModal(L.creditTitle, L.creditBody);
      });
      exitBtn.addEventListener('click', triggerExit);
    }

    cleanLegacyTitleExtras(titleEl);

    var contBtn = document.getElementById('t-cont-btn');
    if (contBtn && typeof saveKeys === 'function') {
      var cnt = saveKeys().length;
      contBtn.textContent = cnt > 0 ? L.loadSlotFmt.replace('{0}', cnt) : L.contBtn;
      contBtn.disabled = cnt === 0;
    }
  }

  try {
    if (typeof renderTitle === 'function') {
      var _rt = renderTitle;
      window.renderTitle = renderTitle = function () {
        var r = _rt.apply(this, arguments);
        enhanceTitle();
        return r;
      };
    }
  } catch (e) {}

  /* ---------- 고을 정보 창 성곽 지도 / 3D 성 뷰 전환 ---------- */
  function enhanceCityWin() {
    var w = $('#win');
    if (!w || w.hidden) return;
    var ci8 = w.querySelector('.ci8');
    if (!ci8 || ci8.dataset.enhanced || ci8.querySelector('.ci8-view-switch')) return; /*S4FIX*/
    ci8.dataset.enhanced = '1';
    var img = ci8.querySelector('img');
    if (!img || !img.src) return;
    var mapSrc = img.src;
    var viewSrc = mapSrc.replace('_map.jpg', '_view.jpg');
    if (mapSrc === viewSrc) return;

    var tabs = document.createElement('div');
    tabs.className = 'ci8-tabs';
    tabs.innerHTML = '<button type="button" class="ci8-tab on" data-v="map">' + L.viewMap + '</button>' +
      '<button type="button" class="ci8-tab" data-v="view">' + L.view3D + '</button>';
    img.parentElement.insertBefore(tabs, img);

    tabs.querySelectorAll('.ci8-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        tabs.querySelectorAll('.ci8-tab').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        img.src = b.dataset.v === 'view' ? viewSrc : mapSrc;
      });
    });
  }

  /* ---------- 가신 관리 / 장수 등용 미니 초상화 ---------- */
  function attachPortraitToRow(td, personObj) {
    if (!td || !personObj || td.dataset.hasPt) return;
    td.dataset.hasPt = '1';
    var cv = document.createElement('canvas');
    cv.width = 100;
    cv.height = 122;
    cv.className = 'ret-pt';
    var wrap = document.createElement('div');
    wrap.className = 'ret-cell';
    var info = document.createElement('div');
    while (td.firstChild) info.appendChild(td.firstChild);
    wrap.appendChild(cv);
    wrap.appendChild(info);
    td.appendChild(wrap);
    if (typeof drawPortrait === 'function') {
      try { drawPortrait(cv, personObj); } catch (e) {}
    }
  }

  function enhancePortraits() {
    var w = $('#win');
    if (!w || w.hidden) return;
    var title = w.dataset.title || '';
    var GG = g('G');
    if (!GG) return;

    if (/장수 등용|인재 등용/.test(title) && Array.isArray(GG.met)) {
      var rows = w.querySelectorAll('table.tbl tr');
      rows.forEach(function (tr, i) {
        if (GG.met[i]) attachPortraitToRow(tr.children[0], GG.met[i]);
      });
    } else if (/가신|장수 관리/.test(title) && Array.isArray(GG.ret)) {
      var rows2 = w.querySelectorAll('table.tbl tr');
      rows2.forEach(function (tr, i) {
        if (GG.ret[i]) attachPortraitToRow(tr.children[0], GG.ret[i]);
      });
    }
  }

  /* ---------- 연구 목표 아이콘 & 월초 회의 상단 배너 ---------- */
  function enhanceWindows() {
    var w = $('#win');
    if (!w || w.hidden) return;
    var title = w.dataset.title || '';
    var GG = g('G');

    if (/연구/.test(title) && GG && GG.rt && typeof TECH_ICON !== 'undefined' && TECH_ICON[GG.rt] != null) {
      var rtBox = w.querySelector('.rt-target');
      if (rtBox && !rtBox.querySelector('.rt-ic-box')) {
        var idx = TECH_ICON[GG.rt];
        var ic = document.createElement('div');
        ic.className = 'rt-ic-box';
        ic.style.background = 'url(img/tech_atlas.webp) no-repeat';
        ic.style.backgroundSize = (22 * 54) + 'px ' + (22 * 40) + 'px';
        ic.style.backgroundPosition = (-(idx % 22) * 54) + 'px ' + (-Math.floor(idx / 22) * 40) + 'px';
        rtBox.prepend(ic);
      }
    }

    if (/월초 회의/.test(title)) {
      var body = w.querySelector('.win-body');
      if (body && !body.querySelector('.council-banner')) {
        var b = document.createElement('div');
        b.className = 'council-banner';
        b.textContent = L.councilBanner;
        body.prepend(b);
      }
    }
  }

  /* ---------- 우측 명령 메뉴(#cmd) 기본 펼침 ---------- */
  var cmdInitialized = false;
  function enhanceCmdMenu() {
    var nav = document.getElementById('cmd');
    if (!nav) return;
    var groups = nav.querySelectorAll('details.command-group');
    if (!groups.length) return;

    groups.forEach(function (d) {
      var grp = d.dataset.group;
      if (!cmdInitialized && (grp === 'city' || grp === 'work')) {
        d.open = true;
      }
      var badge = d.querySelector('.cmd-cnt');
      if (badge) badge.remove();
    });
    cmdInitialized = true;
  }

  /* ---------- 기존 ui1122 기능 ---------- */
  function keyOf(fn) {
    var s = String(fn || '');
    var m = s.match(/(diplo|council|prison|mission|report)Win\(/);
    return m ? m[1] : null;
  }
  try {
    if (typeof addCmd === 'function') {
      var _ac = addCmd;
      window.addCmd = addCmd = function (label, fn) {
        var r = _ac.apply(this, arguments);
        try {
          var k = keyOf(fn);
          if (k) {
            var host = document.getElementById('cmd');
            var bs = host ? host.querySelectorAll('button') : [];
            var b = bs[bs.length - 1];
            for (var i = bs.length - 1; i >= 0; i--) {
              if (bs[i].textContent === label) { b = bs[i]; break; }
            }
            if (b) b.dataset.k = k;
          }
        } catch (e) {}
        return r;
      };
    }
  } catch (e) {}
  try {
    if (typeof commandButton === 'function') {
      var _cb = commandButton;
      window.commandButton = commandButton = function (text, fn) {
        var b = _cb.apply(this, arguments);
        try { var k = keyOf(fn); if (k && b) b.dataset.k = k; } catch (e) {}
        return b;
      };
    }
  } catch (e) {}

  function emptyState() {
    try {
      var GG = g('G');
      if (!GG || !GG.p) return;
      var ow = g('owned');
      var own = typeof ow === 'function' ? ow().length : 1;
      var ret = (GG.ret || []).length;
      var E = {
        ret: !ret,
        report: !(GG.p.reports || []).length,
        diplo: !own,
        council: !own && !ret,
        prison: !(GG.p.pris || []).length,
        mission: !Object.keys((GG.p.mis && GG.p.mis.cur) || {}).length
      };
      var M = { ret: L.e_ret, report: L.e_rep, diplo: L.e_dip, council: L.e_cou, prison: L.e_pri, mission: L.e_mis };
      var set = function (b, k) {
        if (!b) return;
        var on = !!E[k];
        b.classList.toggle('ui-empty', on);
        if (on) { b.title = M[k]; b.dataset.uiT = '1'; }
        else if (b.dataset.uiT) { b.removeAttribute('title'); delete b.dataset.uiT; }
      };
      set(document.getElementById('btn-ret'), 'ret');
      document.querySelectorAll('#cmd button[data-k]').forEach(function (b) { set(b, b.dataset.k); });
    } catch (e) {}
  }

  var cur = null, curTitle = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#cmd button');
    if (!b) return;
    if (b.dataset.mode) { cur = null; mark(); return; }
    cur = b; curTitle = null;
    setTimeout(function () { var w = $('#win'); curTitle = w && !w.hidden ? w.dataset.title : null; mark(); }, 60);
  }, true);

  function mark() {
    document.querySelectorAll('#cmd .ui-cur').forEach(function (x) { x.classList.remove('ui-cur'); });
    document.querySelectorAll('#cmd details.ui-cur-g').forEach(function (x) { x.classList.remove('ui-cur-g'); });
    var w = $('#win');
    if (!w || w.hidden || !cur || !document.contains(cur)) return;
    if (curTitle && w.dataset.title !== curTitle) {
      var a = (curTitle || '').split(' · ')[0], c = (w.dataset.title || '').split(' · ')[0];
      if (a !== c) { cur = null; return; }
    }
    cur.classList.add('ui-cur');
    var d = cur.closest('details');
    if (d) d.classList.add('ui-cur-g');
  }

  /* A-X: 시장 비활성 버튼 사유 (18개 언어) — 순서 = LANGS */
  var NOSTOCK_BUY = ['장터에 재고가 없다','No stock at the market','市場に在庫がない','集市没有存货','集市沒有存貨','No hay existencias en el mercado','Sem estoque no mercado','Kein Bestand auf dem Markt','Pas de stock au marché','На рынке нет товара','Chợ hết hàng','Stok pasar habis','Pazarda stok yok','Brak towaru na targu','Nessuna scorta al mercato','На ринку немає товару','ตลาดไม่มีสินค้า','لا يوجد مخزون في السوق'];
  var NOSTOCK_SELL = ['팔 물건이 없다','Nothing to sell','売る物がない','没有可卖的货','沒有可賣的貨','No tienes nada que vender','Nada para vender','Nichts zu verkaufen','Rien à vendre','Нечего продавать','Không có hàng để bán','Tidak ada barang untuk dijual','Satacak mal yok','Nie masz czego sprzedać','Niente da vendere','Немає що продавати','ไม่มีของขาย','لا شيء للبيع'];
  function tx(a) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === LG) return a[i]; return a[1]; }

  function winTouch() {
    var w = $('#win');
    if (!w || w.hidden) return;
    w.querySelectorAll('button:disabled:not([title])').forEach(function (b) {
      var d = b.dataset, t = '';
      if ((d.x || d.m || d.tr === '-1') && !d.n) t = L.d_none;
      else if (d.h) t = L.d_cap;
      /* A-X: 시장 버튼 사유 분리 — 재고 0 이면 「돈이 모자란다」가 아니라 재고·내 짐 없음 */
      else if (d.b !== undefined) t = tx(NOSTOCK_BUY);
      else if (d.s !== undefined || d.pl !== undefined || d.ps !== undefined) t = tx(NOSTOCK_SELL);
      else if (d.rt || d.g || d.n) t = L.d_money; /*S4FIX*/
      if (t) b.title = t;
    });
    var p = w.querySelector('.win-body>p.sub');
    /* 12/09 설계7c: 게임 첫 화면 「이 시대에 일어날 큰 사건」 안내 글은 접지 않는다(외국어에서 두 줄로 잘려 읽을 수 없었음) */
    if (p && !p.dataset.uiC && window.__eraBriefOpen) { p.dataset.uiC = '1'; window.__eraBriefOpen = 0; }
    if (p && !p.dataset.uiC && (p.textContent || '').length > 150 && !p.querySelector('button,input,select,a')) {
      p.dataset.uiC = '1'; p.classList.add('ui-clamp'); p.title = L.more;
      p.addEventListener('click', function () {
        p.classList.toggle('ui-clamp');
        p.title = p.classList.contains('ui-clamp') ? L.more : '';
      });
    }
    enhanceCityWin();
    enhancePortraits();
    enhanceWindows();
  }

  function legend() {
    var mt = document.getElementById('map-tools');
    if (!mt || document.getElementById('mt-legend')) return;
    var b = document.createElement('button');
    b.id = 'mt-legend'; b.textContent = L.legend; b.title = L.legT;
    mt.appendChild(b);
    b.addEventListener('click', function () {
      var box = document.getElementById('ui-legend');
      if (box) { box.remove(); b.classList.remove('on'); return; }
      box = document.createElement('div');
      box.id = 'ui-legend';
      var rg = g('RES_GLYPH') || {};
      var rows = Object.keys(rg).map(function (k) {
        return '<div class="r"><i>' + rg[k] + '</i><span>' + k + '</span></div>';
      }).join('');
      box.innerHTML = '<h5>' + L.legT + '</h5><div class="r"><i class="port">津</i><span>' + L.port_s + '</span></div><div class="r"><i class="port r">江</i><span>' + L.port_r + '</span></div>' +
        (rows ? '<h5 style="margin-top:8px">' + L.res + '</h5><div class="cols">' + rows + '</div>' : '');
      box.querySelectorAll('.cols i').forEach(function (badge) {
        var art = typeof mapResourceArt !== 'undefined' && mapResourceArt[badge.textContent];
        if (!art) return;
        var icon = document.createElement('canvas');
        icon.width = icon.height = 48;
        icon.style.cssText = 'width:20px;height:20px;vertical-align:middle';
        icon.setAttribute('aria-hidden', 'true');
        paintMapResource(icon.getContext('2d'), 24, 24, 22, art);
        badge.replaceWith(icon);
      });
      mt.parentElement.appendChild(box);
      b.classList.add('on');
    });
  }

  function legendHide1203() {
    var box = document.getElementById('ui-legend'); if (!box) return;
    var md = (typeof UI !== 'undefined' && UI) ? UI.mode : null;
    if (md === 'map') return;
    box.remove(); var b = document.getElementById('mt-legend'); if (b) b.classList.remove('on');
  }

  function tick() {
    emptyState();
    mark();
    winTouch();
    legend();
    legendHide1203();
    enhanceCmdMenu();
  }

  try {
    if (typeof refresh === 'function') {
      var _rf = refresh;
      window.refresh = refresh = function () {
        var r = _rf.apply(this, arguments);
        try { tick(); } catch (e) {}
        return r;
      };
    }
  } catch (e) {}

  var mo = new MutationObserver(function () {
    try { mark(); winTouch(); } catch (e) {}
  });
  function hook() {
    var w = document.getElementById('win');
    if (w && !w._ui1122) {
      w._ui1122 = 1;
      mo.observe(w, { attributes: true, attributeFilter: ['hidden', 'data-title'], childList: true });
    }
  }

  /* 12/09 설계7c: 「이 시대에 일어날 큰 사건」(eraBriefing) 창을 열 때 표시 → winTouch 가 그 안내 글을 접지 않음 */
  function hookEra() {
    if (typeof eraBriefing !== 'function' || eraBriefing._nc1209) return !!(typeof eraBriefing === 'function');
    var _eb = eraBriefing;
    var f = function () {
      window.__eraBriefOpen = 1; setTimeout(function () { window.__eraBriefOpen = 0; }, 1500);
      var r = _eb.apply(this, arguments);
      try { var p = document.querySelector('#win .win-body>p.sub'); if (p) { p.dataset.uiC = '1'; p.classList.remove('ui-clamp'); p.title = ''; } } catch (e) {}
      return r;
    };
    f._nc1209 = 1; window.eraBriefing = eraBriefing = f; return true;
  }
  if (!hookEra()) { var nEra = 0, ivEra = setInterval(function () { if (hookEra() || ++nEra > 80) clearInterval(ivEra); }, 250); }

  enhanceTitle();
  hook();
  setTimeout(function () { enhanceTitle(); hook(); tick(); }, 250);
  setInterval(function () { try { enhanceTitle(); emptyState(); enhanceCmdMenu(); } catch (e) {} }, 1500);
})();


/* ---------- 연구 창 확장·우측 정렬·무술/도술 순서·굵고 1.5배 글자 ---------- */
(function () {
  var extraCss = [
    '#win.ui-research-wide{left:12px!important;right:12px!important;width:auto!important;max-width:none!important}',
    '#win.ui-research-wide .win-body{display:flex;flex-direction:column;gap:10px}',
    '#win.ui-research-wide .techs{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:10px!important}',
    '#win.ui-research-wide .rgrid{grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:8px!important;max-height:52vh!important}',

    '#win.ui-research-wide, #win.ui-research-wide .win-body, #win.ui-research-wide p, #win.ui-research-wide div, #win.ui-research-wide span, #win.ui-research-wide button, #win.ui-research-wide small, #win.ui-research-wide b, #win.ui-research-wide i{font-weight:700!important}',
    '#win.ui-research-wide .win-title{font-size:25.5px!important}',
    '#win.ui-research-wide .win-body{font-size:21px!important;line-height:1.5!important}',
    '#win.ui-research-wide .sub{font-size:19.5px!important}',
    '#win.ui-research-wide .rt-target{font-size:21px!important;padding:12px!important}',
    '#win.ui-research-wide .rtab{font-size:18.75px!important;padding:6px 11px!important}',
    '#win.ui-research-wide .rtab small{font-size:15px!important}',
    '#win.ui-research-wide .tech .tn{font-size:21px!important}',
    '#win.ui-research-wide .tech .tn i{font-size:16.5px!important}',
    '#win.ui-research-wide .tech small{font-size:16.5px!important}',
    '#win.ui-research-wide .rchip{font-size:18px!important;padding:8px 9px!important}',
    '#win.ui-research-wide .rchip small{font-size:15px!important}',
    '#win.ui-research-wide .known, #win.ui-research-wide .pill{font-size:18.75px!important}',

    '#win.ui-research-wide .ui-arts-after-society{order:99;margin-top:8px;padding-top:8px;border-top:2px solid var(--golddim)}'
  ].join('\n');

  var st2 = document.createElement('style');
  st2.id = 'ui-research-patch-css';
  st2.textContent = extraCss;
  document.head.appendChild(st2);

  function reorderArtsAfterSociety(body) {
    if (!body) return;
    var children = Array.from(body.children);
    var societyIdx = -1;
    var artsNodes = [];

    children.forEach(function (el, idx) {
      var txt = (el.textContent || '').trim();
      if (/사회/.test(txt) && !/무술|도술/.test(txt)) {
        societyIdx = idx;
      }
      if (/무술|도술/.test(txt) && !el.classList.contains('rt-target') && !el.classList.contains('rtabs')) {
        artsNodes.push(el);
      }
    });

    if (artsNodes.length && artsNodes.every(function (n) { return n.classList.contains('ui-arts-after-society'); })) return; // 이미 옮김
    if (societyIdx >= 0 && artsNodes.length > 0) {
      var anchor = children[societyIdx];
      var ref = anchor ? anchor.nextSibling : null;
      artsNodes.forEach(function (node) {
        node.classList.add('ui-arts-after-society');
        body.insertBefore(node, ref);
      });
    } else if (artsNodes.length > 0) {
      artsNodes.forEach(function (node) {
        node.classList.add('ui-arts-after-society');
        body.appendChild(node);
      });
    }
  }

  function applyResearchWindowTweaks() {
    var w = document.getElementById('win');
    if (!w) return;
    var title = (w.dataset && w.dataset.title) || '';
    var hText = (w.querySelector('.win-title') && w.querySelector('.win-title').textContent) || '';
    var isResearch = !w.hidden && (/연구/.test(title) || /연구/.test(hText));

    w.classList.toggle('ui-research-wide', isResearch);
    if (!isResearch) return;

    w.style.left = '12px';
    w.style.right = '12px';
    w.style.transform = 'none';

    var body = w.querySelector('.win-body');
    reorderArtsAfterSociety(body);
  }

  // 1123 고침: 고치는 동안 지켜보기를 멈춘다 (노드를 옮기고 style 을 바꾸면 다시 불려 끝없이 돌며 연구 창이 멈췄다)
  var targetWin = document.getElementById('win');
  var OBS_OPT = { attributes: true, attributeFilter: ['hidden', 'data-title', 'style'], childList: true, subtree: true };
  var obs = new MutationObserver(function () {
    obs.disconnect();
    try { applyResearchWindowTweaks(); } catch (e) {}
    if (targetWin) obs.observe(targetWin, OBS_OPT);
  });
  if (targetWin) {
    obs.observe(targetWin, OBS_OPT);
  }
  setInterval(function () {
    try { applyResearchWindowTweaks(); } catch (e) {}
  }, 500);
})();


/* ---------- v2 패치: 성곽 지도/3D 성 전경 탭 확실히 표시 + 화면 드래그 선택 방지 ---------- */
(function () {
  var lg = (window.LANG || document.documentElement.lang || 'ko').replace('_', '-');
  var isKo = /^ko/.test(lg);
  var lblMap = isKo ? '성곽 지도' : 'Fortress Map';
  var lblView = isKo ? '3D 성 전경' : '3D Castle View';

  var v2Css = [
    /* 화면 드래그로 글자/영역이 긁히는 현상 방지 (입력창/선택박스 제외) */
    'html, body, #title, #create, #game, #main, #center, #win, #msg, #cmd, #topbar, #ui-legend, .panel, .win-body, .ci8 { -webkit-user-select: none !important; -moz-user-select: none !important; -ms-user-select: none !important; user-select: none !important; -webkit-touch-callout: none !important; }',
    'input, textarea, select, [contenteditable="true"] { -webkit-user-select: text !important; -moz-user-select: text !important; -ms-user-select: text !important; user-select: text !important; }',

    /* 성곽 지도 | 3D 성 전경 탭 스타일 */
    '.ci8-view-switch { display: inline-flex; align-items: center; gap: 4px; margin: 6px 0 8px; padding: 3px; background: rgba(36,22,15,.92); border: 1px solid #c9a24a; border-radius: 3px; }',
    '.ci8-view-btn { background: transparent; color: #efe3c8; border: 1px solid transparent; padding: 4px 10px; font-size: 13px; font-weight: 700; border-radius: 2px; cursor: pointer; }',
    '.ci8-view-btn.on { background: #a8402e; color: #fff6dc; border-color: #e6c76e; }',
    '.ci8-view-btn:hover:not(.on) { background: rgba(201,162,74,.18); color: #e6c76e; }'
  ].join('\n');

  var stV2 = document.createElement('style');
  stV2.id = 'ui-v2-fix-css';
  stV2.textContent = v2Css;
  document.head.appendChild(stV2);

  // 마우스 드래그 시 브라우저 기본 텍스트/이미지 선택 방지
  document.addEventListener('selectstart', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]')) return;
    e.preventDefault();
  }, true);

  document.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]')) return;
    e.preventDefault();
  }, true);

  function buildViewSrc(mapSrc) {
    if (!mapSrc) return '';
    if (mapSrc.indexOf('_map.jpg') !== -1) return mapSrc.replace('_map.jpg', '_view.jpg');
    if (mapSrc.indexOf('_map.') !== -1) return mapSrc.replace('_map.', '_view.');
    return '';
  }

  function ensureCityViewSwitch() {
    var winEl = document.getElementById('win');
    if (!winEl || winEl.hidden) return;

    var ci8 = winEl.querySelector('.ci8');
    if (!ci8) return;

    var img = ci8.querySelector('img');
    if (!img) return;

    // 초기 지도 URL 기록
    if (!img.dataset.origMapSrc && img.src) {
      img.dataset.origMapSrc = img.src;
    }
    var mapSrc = img.dataset.origMapSrc || img.src || '';
    var viewSrc = buildViewSrc(mapSrc);

    // 기존 .ci8-tabs가 있거나 새로 만든 .ci8-view-switch가 이미 있으면 중복 생성 방지
    if (ci8.querySelector('.ci8-view-switch') || ci8.querySelector('.ci8-tabs')) return; /*S4FIX*/

    var bar = document.createElement('div');
    bar.className = 'ci8-view-switch';
    bar.innerHTML =
      '<button type="button" class="ci8-view-btn on" data-mode="map">' + lblMap + '</button>' +
      '<button type="button" class="ci8-view-btn" data-mode="view">' + lblView + '</button>';

    img.parentElement.insertBefore(bar, img);

    var btnMap = bar.querySelector('[data-mode="map"]');
    var btnView = bar.querySelector('[data-mode="view"]');

    btnMap.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      btnMap.classList.add('on');
      btnView.classList.remove('on');
      if (mapSrc) img.src = mapSrc;
    });

    btnView.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      btnView.classList.add('on');
      btnMap.classList.remove('on');
      if (viewSrc) {
        img.src = viewSrc;
      }
    });
  }

  var moCity = new MutationObserver(function () {
    try { ensureCityViewSwitch(); } catch (e) {}
  });
  var winNode = document.getElementById('win');
  if (winNode) {
    moCity.observe(winNode, { attributes: true, attributeFilter: ['hidden', 'data-title'], childList: true, subtree: true });
  }
  setInterval(function () {
    try { ensureCityViewSwitch(); } catch (e) {}
  }, 400);
})();
