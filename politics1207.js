/* ==== politics1207.js (12/07 설계3, 아이디어 대기열 다. 정치·인물 15~18)
   15) 왕이 수도(한양)를 1개월 이상 비우면 간첩·역모가 확률적으로 발동
   16) 중국·일본 고을을 하나라도 점령하면 신하가 「제국 선포」를 건의(월 회의 안건)
   17) 식민지(조선 밖 점령 고을) 특산물 본국 반출 비율 · 우리 특산물을 보내 주면 반란 위험↓
   18) 산적 토벌 승리 시 붙잡혀 있던 사람 구출(구출 인원 = 산적 규모 × 0.1~1.0)
   저장: G.butterfly.politics 아래에만(새 루트 키 없음). 옛 저장에 없으면 기본값으로 채운다.
   원칙: 기존 코드는 고치지 않고 passDays·monthly·fight·bActions 를 감싼다. queen1126.js(감시 소유)는 읽지도 건드리지도 않는다.
   수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇). 글은 18개 언어 모두(TX). */
(function () {
  'use strict';
  if (window.__PO1207) return; window.__PO1207 = true;

  /* ---- 상수 ---- */
  const DEMO_MAX_YEARS = 2;   // 체험판은 DEMO.years=2, 웹 외국어판 묶음(game_XX)도 DEMO 객체가 있지만 years=5 → 체험판으로 보지 않는다
  const IS_DEMO = typeof DEMO !== 'undefined' && !!DEMO && +DEMO.years <= DEMO_MAX_YEARS;   // 체험판: 15(수도 비움)·18(산적 구출)만. 16 제국 선포·17 식민지 반출은 뺀다(체험판 넣을것·뺄것 1207)
  const CAPITAL_ID = 'hanyang';
  /* 설계5 조선 점령 규칙: 파천 중이면 행재소가 수도다(Fall1207.courtId). Fall1207 이 없으면 한양 */
  const capitalId = () => { try { if (window.Fall1207 && typeof Fall1207.courtId === 'function') { const c = Fall1207.courtId(); if (c) return c; } } catch (e) {} return CAPITAL_ID; };
  const AWAY_DAYS_MIN = 30;                       // 15) 이 일수 이상 비우면 위험 시작
  const SPY_BASE = 0.10, COUP_BASE = 0.05;        // 15) 첫 달 확률
  const RISK_STEP_PER_MONTH = 0.05;               //     더 비울 때마다 한 달에 더해지는 확률
  const RISK_MAX = 0.6;                           //     확률 상한
  const SPY_MONEY_LOSS = 0.02;                    // 15) 간첩: 소지금 2% 손실
  const COUP_FAME_LOSS = 20, COUP_HOPE_LOSS = 5, COUP_CAPITAL_MIND_LOSS = 15; // 15) 역모
  /* 15) 12/09 설계15 개편(사용자: 원정 중 역모·간첩이 너무 잦으면 피곤) — 불안 게이지 방식. 위 SPY_BASE·COUP_BASE·RISK_* 는 옛 규칙(비교 시험용으로만 남김)
     · 매달 원정 중이면 불안이 오른다: UNREST_BASE × 거리 × 기술 × 맡긴 사람 + 원정 달수 × UNREST_PER_MONTH − 위엄 × UNREST_PER_MAJ
     · 불안이 UNREST_TRIGGER 를 넘을 때만 사건 한 번 → 불안 UNREST_AFTER 로, COOL_MONTHS 달 동안 쉰다. 수도에 있으면 다달이 UNREST_DECAY 씩 줄어든다
     · 수도를 맡길 사람: 세자(감국) 또는 가신(유도대장) — 믿음·능력이 높을수록 불안↓·역모 성공↓, 작은 간첩 일은 그 사람이 처리하고 보고만. 아무도 없으면 더 위험
     · 승전하면 위엄↑, 패전하면 위엄↓. 점령한 큰 고을의 행궁은 임시 수도, 봉수·역참 기술은 거리 벌점을 줄인다 */
  const UNREST_BASE = 7, UNREST_PER_MONTH = 0.5, UNREST_PER_MAJ = 0.4, UNREST_TRIGGER = 60, UNREST_AFTER = 10, UNREST_DECAY = 15, COOL_MONTHS = 4;
  const NO_REGENT_MUL = 1.4, REGENT_CUT = 0.7;         // 맡긴 사람 없음 ×1.4 · 있으면 ×(1 − 0.7 × 자질)
  const DIST_DAYS_FULL = 30;                           // 수도·행궁에서 이 길 일수면 거리 벌점 최대(×2)
  const TECH_BEACON = 'mil_1_2', TECH_RELAY = 'adm_yeokcham', TECH_CUT = 0.25;   // 봉수 · 역참·파발: 거리 벌점 각각 25% 줄임
  const MAJ_WIN = 3, MAJ_LOSE = 4, MAJ_MAX = 30;       // 왕의 위엄
  const COUP_SHARE = 0.45;                             // 사건이 날 때 역모일 몫(맡긴 사람 없으면 더 큼)
  const HAENGGUNG = 'haenggung', HG_MIN_SIZE = 3, HG_COST = 20000, HG_DAYS = 24;   // 행궁: 점령한 크기 3 이상 고을
  const HEIR_MIN_AGE = 12;
  const EMPIRE_NATIONS = ['china', 'japan'];      // 16) 이 나라 고을을 가지면 안건이 올라온다
  const EMPIRE_FAME = 300, EMPIRE_HOPE = 10;      // 16) 선포 보상
  const EMPIRE_AGENDA_COOLDOWN_MONTHS = 3;        // 16) 거절하면 다시 올라오기까지
  const EXPORT_STEPS = [0, 10, 25, 50];           // 17) 반출 비율(%) 선택지
  const EXPORT_MONEY_PER_SIZE = 40;               // 17) 고을 크기 1 당 월 수입(100% 반출 기준)
  const EXPORT_MIND_PER_PCT = 0.12;               // 17) 반출 1% 당 월 민심 하락
  const GIFT_COST_PER_COLONY = 60;                // 17) 우리 특산물을 보내는 월 비용(고을당)
  const GIFT_RELIEF = 0.6;                        // 17) 특산물을 보내면 민심 하락이 줄어드는 비율
  const MIND_FLOOR = 5;                           // 17) 민심 최저
  const BANDIT_SIZE_PER_POWER = 2;                // 18) 산적 전투 세기 → 산적 규모(명)
  const RESCUE_MIN = 0.1, RESCUE_MAX = 1.0;       // 18) 구출 비율 범위
  const RESCUE_FAME_PER_10 = 1, RESCUE_FAME_CAP = 15; // 18) 구출 10명당 명성(상한)

  /* ---- 글: 18개 언어(ko en ja zh-CN zh-TW ar de es fr id it pl pt ru th tr uk vi). {n} {loss} {pct} {m} {s} 는 자리표시자 ---- */
  const TX = {
    ko: { spy: '수도를 비운 지 {n}일째. 간첩이 궁궐을 드나든다는 보고가 올라왔다. 금고에서 {loss}냥이 새어 나갔다.', coupOk: '수도를 오래 비운 틈에 역모가 일어났으나 충신들이 막아 냈다.', coupBad: '수도를 오래 비운 틈에 역모가 일어났다! 한양 민심이 흔들리고 명성이 떨어졌다.', agenda: '신하가 아뢴다. "이웃 나라 땅을 얻었으니 이제 황제의 이름으로 다스리소서. 제국을 선포하시겠습니까?"', yes: '제국을 선포한다', later: '나중에 하겠다', empire: '조선이 제국을 선포했다! 백성들의 기대가 높아지고 명성이 오른다.', colonyBtn: '식민지 특산물 반출 · 현재 {pct}%', colonyAsk: '식민지에서 특산물을 얼마나 본국으로 거둘까? 많이 거둘수록 돈은 되지만 민심이 떨어진다.', giftOn: '우리 특산물도 보낸다 · 월 비용, 민심 하락 완화', giftOff: '특산물은 보내지 않는다', colonySet: '식민지 반출 {pct}% · {s}', sent: '특산물 보냄', notSent: '특산물 안 보냄', exportNews: '식민지 {n}곳에서 특산물을 거둬 {m}냥을 벌었다.', rescue: '붙잡혀 있던 {n}명을 구출했다! 사람들이 눈물로 감사를 전한다.' },
    en: { spy: 'Day {n} away from the capital. Spies are slipping through the palace. {loss} nyang drained from the treasury.', coupOk: 'A coup broke out while you were away from the capital, but loyal officials crushed it.', coupBad: 'A coup broke out while you were away from the capital! Hanyang is shaken and your fame drops.', agenda: 'A minister proposes: "You now hold land of a neighboring realm. Shall you proclaim an empire?"', yes: 'Proclaim the empire', later: 'Maybe later', empire: 'Joseon proclaims an empire! Hope rises and your fame grows.', colonyBtn: 'Colony exports · now {pct}%', colonyAsk: 'How much of the colonies\' specialty goods should be sent home? More income, lower morale.', giftOn: 'Also send our own specialties · monthly cost, softens unrest', giftOff: 'Send no specialties', colonySet: 'Colony exports {pct}% · {s}', sent: 'specialties sent', notSent: 'no specialties sent', exportNews: '{n} colonies shipped specialties home: +{m} nyang.', rescue: 'You rescued {n} captives! They thank you in tears.' },
    ja: { spy: '都を離れて{n}日目。宮中に間者が出入りしているとの報せ。金庫から{loss}両が消えた。', coupOk: '都を長く空けた隙に謀反が起きたが、忠臣たちが食い止めた。', coupBad: '都を長く空けた隙に謀反が起きた！漢陽の民心が揺らぎ、名声が下がった。', agenda: '家臣が進言する。「隣国の地を得た今、皇帝の名で治められますよう。帝国を宣言なさいますか？」', yes: '帝国を宣言する', later: 'また今度', empire: '朝鮮が帝国を宣言した！民の期待が高まり、名声が上がる。', colonyBtn: '植民地の特産物搬出 · 現在{pct}%', colonyAsk: '植民地の特産物をどれだけ本国へ集めるか？多いほど稼げるが民心は下がる。', giftOn: '自国の特産物も送る · 毎月の費用、不満を和らげる', giftOff: '特産物は送らない', colonySet: '植民地搬出{pct}%・{s}', sent: '特産物を送る', notSent: '特産物は送らない', exportNews: '植民地{n}か所から特産物を集め、{m}両を稼いだ。', rescue: '捕らわれていた{n}人を救い出した！人々は涙で感謝した。' },
    'zh-CN': { spy: '离开都城已{n}天。传来间谍出入宫廷的报告，国库流失了{loss}两。', coupOk: '您久离都城，趁机发生了叛乱，但忠臣们将其平定。', coupBad: '您久离都城，趁机发生了叛乱！汉阳民心动摇，声望下降。', agenda: '大臣进言：“既已得邻国之地，请以皇帝之名治理。是否宣布建立帝国？”', yes: '宣布建立帝国', later: '以后再说', empire: '朝鲜宣布建立帝国！百姓的期待升高，声望上升。', colonyBtn: '殖民地特产输出 · 当前{pct}%', colonyAsk: '要从殖民地向本国征收多少特产？征得越多收入越高，但民心会下降。', giftOn: '也送去本国特产 · 每月花费，缓解不满', giftOff: '不送特产', colonySet: '殖民地输出{pct}%·{s}', sent: '已送特产', notSent: '不送特产', exportNews: '从{n}处殖民地征收特产，赚得{m}两。', rescue: '救出了{n}名被俘的人！他们含泪道谢。' },
    'zh-TW': { spy: '離開都城已{n}天。傳來間諜出入宮廷的報告，國庫流失了{loss}兩。', coupOk: '您久離都城，趁機發生了叛亂，但忠臣們將其平定。', coupBad: '您久離都城，趁機發生了叛亂！漢陽民心動搖，聲望下降。', agenda: '大臣進言：「既已得鄰國之地，請以皇帝之名治理。是否宣布建立帝國？」', yes: '宣布建立帝國', later: '以後再說', empire: '朝鮮宣布建立帝國！百姓的期待升高，聲望上升。', colonyBtn: '殖民地特產輸出 · 目前{pct}%', colonyAsk: '要從殖民地向本國徵收多少特產？徵得越多收入越高，但民心會下降。', giftOn: '也送去本國特產 · 每月花費，緩解不滿', giftOff: '不送特產', colonySet: '殖民地輸出{pct}%·{s}', sent: '已送特產', notSent: '不送特產', exportNews: '從{n}處殖民地徵收特產，賺得{m}兩。', rescue: '救出了{n}名被俘的人！他們含淚道謝。' },
    ar: { spy: 'مرّ {n} يومًا على مغادرة العاصمة. وردت تقارير عن جواسيس يتسللون إلى القصر، وتسرّب {loss} نيانغ من الخزينة.', coupOk: 'اندلع انقلاب أثناء غيابك الطويل عن العاصمة، لكن الموالين أحبطوه.', coupBad: 'اندلع انقلاب أثناء غيابك الطويل عن العاصمة! اهتزّ شعب هانيانغ وتراجعت شهرتك.', agenda: 'يقترح وزير: «لقد ملكتَ أرضًا من مملكة مجاورة. هل تعلن الإمبراطورية؟»', yes: 'إعلان الإمبراطورية', later: 'لاحقًا', empire: 'أعلنت جوسون الإمبراطورية! ارتفع أمل الناس وزادت شهرتك.', colonyBtn: 'تصدير منتجات المستعمرات · الآن {pct}%', colonyAsk: 'كم من منتجات المستعمرات تُرسل إلى الوطن؟ كلما زاد زاد الدخل وانخفضت المعنويات.', giftOn: 'أرسل أيضًا منتجاتنا · تكلفة شهرية، يخفف الاستياء', giftOff: 'لا ترسل منتجات', colonySet: 'تصدير المستعمرات {pct}% · {s}', sent: 'تُرسل منتجات', notSent: 'لا تُرسل منتجات', exportNews: 'شحنت {n} مستعمرات منتجاتها إلى الوطن: +{m} نيانغ.', rescue: 'أنقذتَ {n} من الأسرى! شكروك بالدموع.' },
    de: { spy: 'Tag {n} fern der Hauptstadt. Spione schleichen durch den Palast. {loss} Nyang sind aus der Schatzkammer verschwunden.', coupOk: 'Während Eurer langen Abwesenheit brach ein Putsch aus, doch treue Beamte schlugen ihn nieder.', coupBad: 'Während Eurer langen Abwesenheit brach ein Putsch aus! Hanyang ist erschüttert und Euer Ruf sinkt.', agenda: 'Ein Minister schlägt vor: „Ihr haltet nun Land eines Nachbarreichs. Wollt Ihr ein Kaiserreich ausrufen?“', yes: 'Kaiserreich ausrufen', later: 'Vielleicht später', empire: 'Joseon ruft ein Kaiserreich aus! Die Hoffnung steigt und Euer Ruf wächst.', colonyBtn: 'Kolonial-Exporte · jetzt {pct}%', colonyAsk: 'Wie viele Spezialitäten der Kolonien sollen in die Heimat gehen? Mehr Einnahmen, aber geringere Moral.', giftOn: 'Auch eigene Spezialitäten senden · Monatskosten, mildert Unruhe', giftOff: 'Keine Spezialitäten senden', colonySet: 'Kolonial-Exporte {pct}% · {s}', sent: 'Spezialitäten gesendet', notSent: 'keine Spezialitäten gesendet', exportNews: '{n} Kolonien schickten Spezialitäten heim: +{m} Nyang.', rescue: 'Ihr habt {n} Gefangene befreit! Sie danken Euch unter Tränen.' },
    es: { spy: 'Día {n} lejos de la capital. Hay espías en el palacio y se han esfumado {loss} nyang del tesoro.', coupOk: 'Estalló un golpe mientras estabas lejos de la capital, pero los leales lo aplastaron.', coupBad: '¡Estalló un golpe mientras estabas lejos de la capital! Hanyang está sacudida y tu fama cae.', agenda: 'Un ministro propone: «Ahora posees tierras de un reino vecino. ¿Proclamarás un imperio?»', yes: 'Proclamar el imperio', later: 'Quizá más tarde', empire: '¡Joseon proclama un imperio! La esperanza sube y tu fama crece.', colonyBtn: 'Exportación de colonias · ahora {pct}%', colonyAsk: '¿Cuánto de las especialidades de las colonias se envía a la metrópoli? Más ingresos, menos moral.', giftOn: 'Enviar también nuestras especialidades · coste mensual, calma el descontento', giftOff: 'No enviar especialidades', colonySet: 'Exportación de colonias {pct}% · {s}', sent: 'se envían especialidades', notSent: 'no se envían especialidades', exportNews: '{n} colonias enviaron especialidades a casa: +{m} nyang.', rescue: '¡Rescataste a {n} cautivos! Te lo agradecen con lágrimas.' },
    fr: { spy: 'Jour {n} loin de la capitale. Des espions rôdent dans le palais et {loss} nyang ont disparu du trésor.', coupOk: 'Un coup d\'État a éclaté pendant votre absence de la capitale, mais les loyaux l\'ont écrasé.', coupBad: 'Un coup d\'État a éclaté pendant votre absence de la capitale ! Hanyang est ébranlée et votre renommée chute.', agenda: 'Un ministre propose : « Vous tenez désormais des terres d\'un royaume voisin. Proclamerez-vous un empire ? »', yes: 'Proclamer l\'empire', later: 'Peut-être plus tard', empire: 'Joseon proclame un empire ! L\'espoir monte et votre renommée grandit.', colonyBtn: 'Exportations des colonies · actuel {pct} %', colonyAsk: 'Quelle part des spécialités des colonies envoyer en métropole ? Plus de revenus, moins de moral.', giftOn: 'Envoyer aussi nos spécialités · coût mensuel, apaise la grogne', giftOff: 'Ne pas envoyer de spécialités', colonySet: 'Exportations des colonies {pct} % · {s}', sent: 'spécialités envoyées', notSent: 'pas de spécialités envoyées', exportNews: '{n} colonies ont expédié leurs spécialités : +{m} nyang.', rescue: 'Vous avez libéré {n} captifs ! Ils vous remercient en larmes.' },
    id: { spy: 'Hari ke-{n} jauh dari ibu kota. Mata-mata menyusup ke istana dan {loss} nyang lenyap dari kas.', coupOk: 'Kudeta meletus saat Anda jauh dari ibu kota, tetapi para pejabat setia menumpasnya.', coupBad: 'Kudeta meletus saat Anda jauh dari ibu kota! Hanyang goyah dan ketenaran Anda turun.', agenda: 'Seorang menteri mengusulkan: "Anda kini menguasai tanah kerajaan tetangga. Maukah Anda memproklamasikan kekaisaran?"', yes: 'Proklamasikan kekaisaran', later: 'Mungkin nanti', empire: 'Joseon memproklamasikan kekaisaran! Harapan rakyat naik dan ketenaran Anda bertambah.', colonyBtn: 'Ekspor koloni · kini {pct}%', colonyAsk: 'Berapa banyak hasil khas koloni yang dikirim ke negeri induk? Pendapatan naik, moral turun.', giftOn: 'Kirim juga hasil khas kita · biaya bulanan, meredakan keresahan', giftOff: 'Jangan kirim hasil khas', colonySet: 'Ekspor koloni {pct}% · {s}', sent: 'hasil khas dikirim', notSent: 'hasil khas tidak dikirim', exportNews: '{n} koloni mengirim hasil khas pulang: +{m} nyang.', rescue: 'Anda menyelamatkan {n} tawanan! Mereka berterima kasih sambil menangis.' },
    it: { spy: 'Giorno {n} lontano dalla capitale. Spie si aggirano nel palazzo e {loss} nyang sono spariti dal tesoro.', coupOk: 'È scoppiato un colpo di stato mentre eri lontano dalla capitale, ma i fedeli lo hanno schiacciato.', coupBad: 'È scoppiato un colpo di stato mentre eri lontano dalla capitale! Hanyang è scossa e la tua fama cala.', agenda: 'Un ministro propone: «Ora possiedi terre di un regno vicino. Proclamerai un impero?»', yes: 'Proclama l\'impero', later: 'Forse più tardi', empire: 'Joseon proclama un impero! La speranza cresce e la tua fama aumenta.', colonyBtn: 'Esportazioni delle colonie · ora {pct}%', colonyAsk: 'Quante specialità delle colonie inviare in patria? Più entrate, morale più basso.', giftOn: 'Invia anche le nostre specialità · costo mensile, calma il malcontento', giftOff: 'Non inviare specialità', colonySet: 'Esportazioni delle colonie {pct}% · {s}', sent: 'specialità inviate', notSent: 'specialità non inviate', exportNews: '{n} colonie hanno spedito specialità in patria: +{m} nyang.', rescue: 'Hai liberato {n} prigionieri! Ti ringraziano in lacrime.' },
    pl: { spy: 'Dzień {n} z dala od stolicy. Szpiedzy kręcą się po pałacu, a ze skarbca zniknęło {loss} nyang.', coupOk: 'Podczas Twojej nieobecności w stolicy wybuchł zamach stanu, ale wierni urzędnicy go stłumili.', coupBad: 'Podczas Twojej nieobecności w stolicy wybuchł zamach stanu! Hanyang jest wstrząśnięte, a Twoja sława spada.', agenda: 'Minister proponuje: „Posiadasz teraz ziemie sąsiedniego królestwa. Czy ogłosisz cesarstwo?”', yes: 'Ogłoś cesarstwo', later: 'Może później', empire: 'Joseon ogłasza cesarstwo! Nadzieja rośnie, a Twoja sława wzrasta.', colonyBtn: 'Eksport z kolonii · teraz {pct}%', colonyAsk: 'Ile specjałów z kolonii wysłać do kraju? Większy dochód, niższy duch.', giftOn: 'Wyślij też nasze specjały · koszt miesięczny, łagodzi niepokoje', giftOff: 'Nie wysyłaj specjałów', colonySet: 'Eksport z kolonii {pct}% · {s}', sent: 'specjały wysyłane', notSent: 'specjały niewysyłane', exportNews: '{n} kolonii odesłało specjały do kraju: +{m} nyang.', rescue: 'Uwolniłeś {n} jeńców! Dziękują Ci ze łzami.' },
    pt: { spy: 'Dia {n} longe da capital. Espiões circulam pelo palácio e {loss} nyang sumiram do tesouro.', coupOk: 'Um golpe estourou enquanto você estava longe da capital, mas os leais o esmagaram.', coupBad: 'Um golpe estourou enquanto você estava longe da capital! Hanyang está abalada e sua fama cai.', agenda: 'Um ministro propõe: "Você agora possui terras de um reino vizinho. Proclamará um império?"', yes: 'Proclamar o império', later: 'Talvez depois', empire: 'Joseon proclama um império! A esperança sobe e sua fama cresce.', colonyBtn: 'Exportações das colônias · agora {pct}%', colonyAsk: 'Quanto das especialidades das colônias enviar à metrópole? Mais renda, menos moral.', giftOn: 'Enviar também nossas especialidades · custo mensal, acalma a insatisfação', giftOff: 'Não enviar especialidades', colonySet: 'Exportações das colônias {pct}% · {s}', sent: 'especialidades enviadas', notSent: 'especialidades não enviadas', exportNews: '{n} colônias enviaram especialidades: +{m} nyang.', rescue: 'Você resgatou {n} cativos! Eles agradecem em lágrimas.' },
    ru: { spy: 'День {n} вдали от столицы. Шпионы проникают во дворец, из казны пропало {loss} нянов.', coupOk: 'Пока вы были вдали от столицы, вспыхнул мятеж, но верные чиновники его подавили.', coupBad: 'Пока вы были вдали от столицы, вспыхнул мятеж! Ханян потрясён, ваша слава падает.', agenda: 'Министр предлагает: «Вы владеете землями соседнего государства. Провозгласите ли вы империю?»', yes: 'Провозгласить империю', later: 'Возможно, позже', empire: 'Чосон провозглашает империю! Надежда растёт, слава увеличивается.', colonyBtn: 'Вывоз из колоний · сейчас {pct}%', colonyAsk: 'Сколько местных товаров колоний отправлять в метрополию? Больше дохода — ниже боевой дух.', giftOn: 'Отправлять и наши товары · ежемесячные траты, смягчает недовольство', giftOff: 'Не отправлять товары', colonySet: 'Вывоз из колоний {pct}% · {s}', sent: 'товары отправляются', notSent: 'товары не отправляются', exportNews: '{n} колоний отправили товары домой: +{m} нянов.', rescue: 'Вы освободили {n} пленных! Они благодарят со слезами.' },
    th: { spy: 'วันที่ {n} ที่ไม่อยู่ในเมืองหลวง มีสายลับแอบเข้าออกในวัง และเงิน {loss} นยางหายไปจากคลัง', coupOk: 'เกิดกบฏขณะที่ท่านไม่อยู่ในเมืองหลวง แต่ข้าราชการผู้ภักดีปราบได้', coupBad: 'เกิดกบฏขณะที่ท่านไม่อยู่ในเมืองหลวง! ฮันยางสั่นคลอนและชื่อเสียงลดลง', agenda: 'อัครมหาเสนาบดีทูลว่า "บัดนี้ท่านครอบครองดินแดนของอาณาจักรเพื่อนบ้านแล้ว จะประกาศเป็นจักรวรรดิหรือไม่?"', yes: 'ประกาศจักรวรรดิ', later: 'ไว้ก่อน', empire: 'โชซอนประกาศเป็นจักรวรรดิ! ความหวังของประชาชนสูงขึ้นและชื่อเสียงเพิ่มขึ้น', colonyBtn: 'ส่งออกของเมืองขึ้น · ตอนนี้ {pct}%', colonyAsk: 'จะเก็บของพิเศษจากเมืองขึ้นส่งกลับประเทศเท่าไร? ยิ่งมากรายได้ยิ่งเพิ่ม แต่ขวัญกำลังใจลดลง', giftOn: 'ส่งของพิเศษของเราไปด้วย · ค่าใช้จ่ายรายเดือน ลดความไม่พอใจ', giftOff: 'ไม่ส่งของพิเศษ', colonySet: 'ส่งออกของเมืองขึ้น {pct}% · {s}', sent: 'ส่งของพิเศษ', notSent: 'ไม่ส่งของพิเศษ', exportNews: 'เมืองขึ้น {n} แห่งส่งของพิเศษกลับบ้าน: +{m} นยาง', rescue: 'ท่านช่วยเชลยได้ {n} คน! พวกเขาขอบคุณทั้งน้ำตา' },
    tr: { spy: 'Başkentten uzakta {n}. gün. Saraya casuslar sızıyor ve hazineden {loss} nyang kayboldu.', coupOk: 'Başkentten uzaktayken bir darbe patlak verdi ama sadık memurlar onu bastırdı.', coupBad: 'Başkentten uzaktayken bir darbe patlak verdi! Hanyang sarsıldı ve şöhretiniz düştü.', agenda: 'Bir bakan öneriyor: "Artık komşu bir krallığın topraklarına sahipsiniz. İmparatorluk ilan edecek misiniz?"', yes: 'İmparatorluk ilan et', later: 'Belki sonra', empire: 'Joseon imparatorluk ilan etti! Umut yükseliyor ve şöhretiniz artıyor.', colonyBtn: 'Koloni ihracatı · şu an %{pct}', colonyAsk: 'Kolonilerin yöresel ürünlerinden ne kadarı ana vatana gönderilsin? Daha çok gelir, daha düşük moral.', giftOn: 'Kendi ürünlerimizi de gönder · aylık maliyet, huzursuzluğu yumuşatır', giftOff: 'Ürün gönderme', colonySet: 'Koloni ihracatı %{pct} · {s}', sent: 'ürünler gönderiliyor', notSent: 'ürün gönderilmiyor', exportNews: '{n} koloni ürünlerini ana vatana gönderdi: +{m} nyang.', rescue: '{n} esiri kurtardınız! Gözyaşlarıyla teşekkür ediyorlar.' },
    uk: { spy: 'День {n} поза столицею. Шпигуни проникають до палацу, з казни зникло {loss} нянів.', coupOk: 'Поки ви були поза столицею, спалахнув заколот, але вірні чиновники його придушили.', coupBad: 'Поки ви були поза столицею, спалахнув заколот! Ханян вражений, ваша слава падає.', agenda: 'Міністр пропонує: «Ви володієте землями сусідньої держави. Чи проголосите ви імперію?»', yes: 'Проголосити імперію', later: 'Можливо, пізніше', empire: 'Чосон проголошує імперію! Надія зростає, слава збільшується.', colonyBtn: 'Вивіз із колоній · зараз {pct}%', colonyAsk: 'Скільки місцевих товарів колоній відправляти до метрополії? Більше доходу — нижчий бойовий дух.', giftOn: 'Відправляти й наші товари · щомісячні витрати, пом\'якшує невдоволення', giftOff: 'Не відправляти товари', colonySet: 'Вивіз із колоній {pct}% · {s}', sent: 'товари відправляються', notSent: 'товари не відправляються', exportNews: '{n} колоній відправили товари додому: +{m} нянів.', rescue: 'Ви звільнили {n} полонених! Вони дякують зі сльозами.' },
    vi: { spy: 'Ngày thứ {n} xa kinh đô. Gián điệp lẻn vào cung và {loss} nyang biến mất khỏi ngân khố.', coupOk: 'Một cuộc đảo chính nổ ra khi bạn xa kinh đô, nhưng các quan trung thành đã dẹp yên.', coupBad: 'Một cuộc đảo chính nổ ra khi bạn xa kinh đô! Hanyang rúng động và danh tiếng của bạn giảm.', agenda: 'Một đại thần tâu: "Nay ngài đã nắm đất của nước láng giềng. Ngài có xưng đế không?"', yes: 'Xưng đế', later: 'Để sau', empire: 'Joseon xưng đế! Hy vọng dâng cao và danh tiếng tăng.', colonyBtn: 'Xuất khẩu thuộc địa · hiện {pct}%', colonyAsk: 'Thu bao nhiêu đặc sản thuộc địa về chính quốc? Thu nhiều thì giàu hơn nhưng dân tâm giảm.', giftOn: 'Gửi cả đặc sản của ta · tốn phí hằng tháng, giảm bất mãn', giftOff: 'Không gửi đặc sản', colonySet: 'Xuất khẩu thuộc địa {pct}% · {s}', sent: 'có gửi đặc sản', notSent: 'không gửi đặc sản', exportNews: '{n} thuộc địa gửi đặc sản về nước: +{m} nyang.', rescue: 'Bạn đã giải cứu {n} người bị bắt! Họ cảm tạ trong nước mắt.' }
  };
  const LANGS = Object.keys(TX);
  /* 12/09 설계15: 수도를 맡길 사람·행궁 글(18개 언어) */
  const TX2 = {
    ko: { regentAsk: '원정 동안 수도를 누구에게 맡길까? 믿음과 능력이 높은 사람일수록 역모와 간첩 걱정이 줄어든다.', regentHeir: '{n} · 세자 감국', regentRet: '{n} · 유도대장', regentNone: '아무도 남기지 않는다', regentSet: '수도를 {n}에게 맡겼다.', regentNoneSet: '수도를 맡은 사람이 없다. 역모 위험이 커진다.', spyHandled: '수도를 맡은 {n}의 보고: 궁궐에 숨어든 간첩을 붙잡았다.', hgName: '행궁', hgDesc: '점령한 큰 고을에 짓는 임금의 임시 거처. 이곳에 머물면 수도에 있는 것으로 친다.' },
    en: { regentAsk: 'Who will hold the capital while you campaign? The more loyal and able the steward, the fewer plots and spies.', regentHeir: '{n} · Crown Prince as regent', regentRet: '{n} · Capital warden', regentNone: 'Leave no one in charge', regentSet: 'You entrusted the capital to {n}.', regentNoneSet: 'No one holds the capital. The risk of a coup grows.', spyHandled: 'Report from {n}, holding the capital: a spy in the palace was caught.', hgName: 'Detached palace', hgDesc: 'A royal residence built in a large conquered town. Staying here counts as being in the capital.' },
    ja: { regentAsk: '遠征の間、都を誰に任せようか。信頼と才覚のある者ほど、謀反や間者の心配が減る。', regentHeir: '{n} · 世子の監国', regentRet: '{n} · 留都大将', regentNone: '誰も残さない', regentSet: '都を{n}に任せた。', regentNoneSet: '都を預かる者がいない。謀反の危険が高まる。', spyHandled: '都を預かる{n}の報告：宮中に潜んだ間者を捕らえた。', hgName: '行宮', hgDesc: '占領した大きな町に建てる王の仮の御所。ここに留まれば都にいるものとみなす。' },
    'zh-CN': { regentAsk: '远征期间把都城托付给谁？越忠诚能干的人，谋反与间谍之忧越少。', regentHeir: '{n} · 世子监国', regentRet: '{n} · 留都大将', regentNone: '不留任何人', regentSet: '已将都城托付给{n}。', regentNoneSet: '都城无人镇守，谋反风险上升。', spyHandled: '镇守都城的{n}禀报：抓获了潜入宫中的间谍。', hgName: '行宫', hgDesc: '在占领的大城修建的君王临时居所。停留于此即视为身在都城。' },
    'zh-TW': { regentAsk: '遠征期間把都城託付給誰？越忠誠能幹的人，謀反與間諜之憂越少。', regentHeir: '{n} · 世子監國', regentRet: '{n} · 留都大將', regentNone: '不留任何人', regentSet: '已將都城託付給{n}。', regentNoneSet: '都城無人鎮守，謀反風險上升。', spyHandled: '鎮守都城的{n}稟報：抓獲了潛入宮中的間諜。', hgName: '行宮', hgDesc: '在佔領的大城修建的君王臨時居所。停留於此即視為身在都城。' },
    ar: { regentAsk: 'لمن تترك العاصمة أثناء الحملة؟ كلما كان أكثر ولاءً وكفاءة قلّت المؤامرات والجواسيس.', regentHeir: '{n} · ولي العهد وصيًّا', regentRet: '{n} · حارس العاصمة', regentNone: 'لا تترك أحدًا', regentSet: 'عهدتَ بالعاصمة إلى {n}.', regentNoneSet: 'لا أحد يتولى العاصمة. يزداد خطر الانقلاب.', spyHandled: 'تقرير من {n} متولي العاصمة: قُبض على جاسوس في القصر.', hgName: 'قصر مؤقت', hgDesc: 'مقر ملكي يُبنى في مدينة كبيرة مفتوحة. الإقامة فيه تُحسب إقامة في العاصمة.' },
    de: { regentAsk: 'Wem vertraust du die Hauptstadt während des Feldzugs an? Je treuer und fähiger, desto weniger Verschwörungen und Spione.', regentHeir: '{n} · Kronprinz als Regent', regentRet: '{n} · Hauptstadtwächter', regentNone: 'Niemanden zurücklassen', regentSet: 'Du hast die Hauptstadt {n} anvertraut.', regentNoneSet: 'Niemand hält die Hauptstadt. Die Putschgefahr steigt.', spyHandled: 'Meldung von {n}, der die Hauptstadt hält: Ein Spion im Palast wurde gefasst.', hgName: 'Nebenpalast', hgDesc: 'Königliche Residenz in einer großen eroberten Stadt. Wer hier weilt, gilt als in der Hauptstadt.' },
    es: { regentAsk: '¿A quién confías la capital durante la campaña? Cuanto más leal y capaz, menos conjuras y espías.', regentHeir: '{n} · Príncipe heredero como regente', regentRet: '{n} · Guardián de la capital', regentNone: 'No dejar a nadie', regentSet: 'Confiaste la capital a {n}.', regentNoneSet: 'Nadie custodia la capital. Crece el riesgo de golpe.', spyHandled: 'Informe de {n}, a cargo de la capital: se atrapó a un espía en el palacio.', hgName: 'Palacio de campaña', hgDesc: 'Residencia real construida en una gran ciudad conquistada. Quedarse aquí cuenta como estar en la capital.' },
    fr: { regentAsk: 'À qui confier la capitale pendant la campagne ? Plus il est loyal et capable, moins il y a de complots et d’espions.', regentHeir: '{n} · Prince héritier régent', regentRet: '{n} · Gardien de la capitale', regentNone: 'Ne laisser personne', regentSet: 'Tu as confié la capitale à {n}.', regentNoneSet: 'Personne ne tient la capitale. Le risque de coup d’État grandit.', spyHandled: 'Rapport de {n}, qui tient la capitale : un espion a été pris au palais.', hgName: 'Palais d’étape', hgDesc: 'Résidence royale bâtie dans une grande ville conquise. Y séjourner compte comme être à la capitale.' },
    id: { regentAsk: 'Kepada siapa ibu kota dititipkan selama ekspedisi? Makin setia dan cakap, makin sedikit makar dan mata-mata.', regentHeir: '{n} · Putra mahkota sebagai wali', regentRet: '{n} · Penjaga ibu kota', regentNone: 'Tidak menitipkan siapa pun', regentSet: 'Ibu kota dititipkan kepada {n}.', regentNoneSet: 'Tak ada yang menjaga ibu kota. Risiko kudeta naik.', spyHandled: 'Laporan {n}, penjaga ibu kota: mata-mata di istana tertangkap.', hgName: 'Istana singgah', hgDesc: 'Kediaman raja di kota besar yang ditaklukkan. Tinggal di sini dihitung berada di ibu kota.' },
    it: { regentAsk: 'A chi affidi la capitale durante la campagna? Più è leale e capace, meno congiure e spie.', regentHeir: '{n} · Principe ereditario reggente', regentRet: '{n} · Custode della capitale', regentNone: 'Non lasciare nessuno', regentSet: 'Hai affidato la capitale a {n}.', regentNoneSet: 'Nessuno regge la capitale. Il rischio di colpo di stato cresce.', spyHandled: 'Rapporto di {n}, che regge la capitale: una spia è stata presa a palazzo.', hgName: 'Palazzo di campagna', hgDesc: 'Residenza reale costruita in una grande città conquistata. Restarvi vale come stare nella capitale.' },
    pl: { regentAsk: 'Komu powierzyć stolicę na czas wyprawy? Im wierniejszy i zdolniejszy, tym mniej spisków i szpiegów.', regentHeir: '{n} · Następca tronu jako regent', regentRet: '{n} · Strażnik stolicy', regentNone: 'Nikogo nie zostawiać', regentSet: 'Powierzono stolicę: {n}.', regentNoneSet: 'Nikt nie pilnuje stolicy. Rośnie ryzyko przewrotu.', spyHandled: 'Raport od {n}, strażnika stolicy: schwytano szpiega w pałacu.', hgName: 'Pałac polowy', hgDesc: 'Królewska siedziba w dużym zdobytym mieście. Pobyt tutaj liczy się jak pobyt w stolicy.' },
    pt: { regentAsk: 'A quem confiar a capital durante a campanha? Quanto mais leal e capaz, menos conspirações e espiões.', regentHeir: '{n} · Príncipe herdeiro como regente', regentRet: '{n} · Guardião da capital', regentNone: 'Não deixar ninguém', regentSet: 'Você confiou a capital a {n}.', regentNoneSet: 'Ninguém guarda a capital. O risco de golpe aumenta.', spyHandled: 'Relatório de {n}, que guarda a capital: um espião foi preso no palácio.', hgName: 'Palácio de campanha', hgDesc: 'Residência real erguida numa grande cidade conquistada. Ficar aqui conta como estar na capital.' },
    ru: { regentAsk: 'Кому доверить столицу на время похода? Чем вернее и способнее человек, тем меньше заговоров и шпионов.', regentHeir: '{n} · наследник-регент', regentRet: '{n} · хранитель столицы', regentNone: 'Никого не оставлять', regentSet: 'Столица доверена: {n}.', regentNoneSet: 'Столицу никто не держит. Риск переворота растёт.', spyHandled: 'Донесение от {n}, хранителя столицы: во дворце пойман шпион.', hgName: 'Путевой дворец', hgDesc: 'Королевская резиденция в крупном завоёванном городе. Пребывание здесь считается пребыванием в столице.' },
    th: { regentAsk: 'ระหว่างออกศึก จะฝากเมืองหลวงไว้กับใคร ยิ่งภักดีและเก่ง ยิ่งลดการกบฏและสายลับ', regentHeir: '{n} · รัชทายาทผู้สำเร็จราชการ', regentRet: '{n} · ผู้รักษาเมืองหลวง', regentNone: 'ไม่ฝากใคร', regentSet: 'ฝากเมืองหลวงไว้กับ {n} แล้ว', regentNoneSet: 'ไม่มีใครดูแลเมืองหลวง ความเสี่ยงการกบฏสูงขึ้น', spyHandled: 'รายงานจาก {n} ผู้รักษาเมืองหลวง: จับสายลับในวังได้แล้ว', hgName: 'พระราชวังชั่วคราว', hgDesc: 'ที่ประทับของกษัตริย์ในเมืองใหญ่ที่ยึดได้ อยู่ที่นี่ถือว่าอยู่ในเมืองหลวง' },
    tr: { regentAsk: 'Sefer boyunca başkenti kime emanet edeceksin? Ne kadar sadık ve yetenekliyse o kadar az komplo ve casus olur.', regentHeir: '{n} · Naip veliaht', regentRet: '{n} · Başkent muhafızı', regentNone: 'Kimseyi bırakma', regentSet: 'Başkent {n} adlı kişiye emanet edildi.', regentNoneSet: 'Başkenti tutan kimse yok. Darbe riski artıyor.', spyHandled: 'Başkenti tutan {n} bildiriyor: sarayda bir casus yakalandı.', hgName: 'Sefer sarayı', hgDesc: 'Fethedilmiş büyük bir kentte kurulan kraliyet konutu. Burada kalmak başkentte olmak sayılır.' },
    uk: { regentAsk: 'Кому довірити столицю на час походу? Що вірніша й здібніша людина, то менше змов і шпигунів.', regentHeir: '{n} · спадкоємець-регент', regentRet: '{n} · охоронець столиці', regentNone: 'Нікого не залишати', regentSet: 'Столицю довірено: {n}.', regentNoneSet: 'Столицю ніхто не тримає. Ризик перевороту зростає.', spyHandled: 'Донесення від {n}, охоронця столиці: у палаці спіймано шпигуна.', hgName: 'Похідний палац', hgDesc: 'Королівська резиденція у великому завойованому місті. Перебування тут вважається перебуванням у столиці.' },
    vi: { regentAsk: 'Trong lúc viễn chinh, giao kinh đô cho ai? Người càng trung thành tài giỏi, càng ít mưu phản và gián điệp.', regentHeir: '{n} · Thế tử giám quốc', regentRet: '{n} · Lưu thủ kinh đô', regentNone: 'Không để ai ở lại', regentSet: 'Đã giao kinh đô cho {n}.', regentNoneSet: 'Không ai giữ kinh đô. Nguy cơ đảo chính tăng.', spyHandled: 'Báo cáo của {n}, người giữ kinh đô: đã bắt được gián điệp trong cung.', hgName: 'Hành cung', hgDesc: 'Chốn ở tạm của nhà vua dựng tại thành lớn chiếm được. Ở đây được tính như ở kinh đô.' },
  };
  const T2 = k => { const l = TX2[window.LANG || 'ko'] || TX2.en; return l[k] || TX2.en[k] || k; };
  const fmtT = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));
  /* 지금 언어(window.LANG)의 글 묶음. 없으면 영어 */
  const L = () => TX[TX[(window.LANG || 'ko')] ? (window.LANG || 'ko') : 'en'] || TX.en;   // 한국어판은 LANG 이 비어 있음 → ko
  const TK = () => ({
    spy: n => fmtT(L().spy, { n }), coupOk: L().coupOk, coupBad: L().coupBad, agenda: L().agenda, yes: L().yes, later: L().later, empire: L().empire,
    colonyBtn: pct => fmtT(L().colonyBtn, { pct }), colonyAsk: L().colonyAsk, giftOn: L().giftOn, giftOff: L().giftOff,
    colonySet: (pct, gift) => fmtT(L().colonySet, { pct, s: gift ? L().sent : L().notSent }),
    exportNews: (n, m) => fmtT(L().exportNews, { n, m }), rescue: n => fmtT(L().rescue, { n })
  });

  /* ---- 상태 ---- */
  function st() {
    if (typeof G === 'undefined' || !G) return null;
    if (!G.butterfly || typeof G.butterfly !== 'object') G.butterfly = {};
    const b = G.butterfly;
    if (!b.politics || typeof b.politics !== 'object') b.politics = {};
    const s = b.politics;
    if (typeof s.away !== 'number') s.away = 0;
    if (typeof s.empire !== 'number') s.empire = 0;
    if (typeof s.exportPct !== 'number') s.exportPct = 0;
    if (typeof s.gift !== 'number') s.gift = 0;
    if (typeof s.agendaAt !== 'number') s.agendaAt = -999;
    if (typeof s.rescued !== 'number') s.rescued = 0;
    if (typeof s.agendaPending !== 'number') s.agendaPending = 0;
    if (typeof s.unrest !== 'number') s.unrest = 0;           // 12/09 설계15: 수도 불안 0~100
    if (typeof s.cool !== 'number') s.cool = 0;               //   사건 뒤 쉬는 달
    if (typeof s.maj !== 'number') s.maj = 0;                 //   왕의 위엄 −30~30
    if (typeof s.campM !== 'number') s.campM = 0;             //   이번 원정 달수
    if (s.regent && typeof s.regent !== 'object') s.regent = null;   // {k:'heir'|'ret', id, n} · none:1 이면 일부러 아무도 안 남김
    return s;
  }
  const rnd = () => Math.random();
  const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const monthIdx = () => (G.y || 0) * 12 + (G.m || 0);
  const news = s => { try { if (G && Array.isArray(G.news)) G.news.push(s); } catch (e) {} };
  const sayS = async s => { try { if (typeof say === 'function') await say(s); } catch (e) {} };
  const hope = (v, why) => { try { if (typeof addHope === 'function') addHope(v, why); } catch (e) {} };
  function colonies() {
    try { return Object.values(G.cities || {}).filter(c => c && c.owner === 'player' && c.nation && c.nation !== 'joseon'); } catch (e) { return []; }
  }

  /* ---- 15) 12/09 설계15: 수도를 맡길 사람 · 행궁 · 위엄 · 불안 게이지 ---- */
  const hasTech = id => { try { return !!(G.p && Array.isArray(G.p.techs) && G.p.techs.indexOf(id) >= 0); } catch (e) { return false; } };
  const avgSt = o => { const st0 = (o && o.st) || {}; const v = ['int', 'tac', 'cha'].map(k => +st0[k] || 0); return v.reduce((a, b) => a + b, 0) / v.length; };
  function heirRec() { try { const d = G.dynasty; if (!d || d.heir == null || !Array.isArray(d.children)) return null; const c = d.children.find(x => x && x.id === d.heir && !x.dead); if (!c) return null; return (G.y - (c.by || G.y)) >= HEIR_MIN_AGE ? c : null; } catch (e) { return null; } }
  /* 수도를 맡길 후보: 세자(나이 12 이상) + 가신 믿음·능력 높은 4명 → [{k,id,n,q}] q=자질 0~1 */
  function regentCands() {
    const out = []; const h = heirRec();
    if (h) out.push({ k: 'heir', id: h.id, n: h.name, q: Math.min(0.95, 0.6 + Math.min(0.25, Math.max(0, (G.y - (h.by || G.y)) - HEIR_MIN_AGE) * 0.02)) });
    for (const r of (G.ret || [])) if (r && r.id != null) out.push({ k: 'ret', id: r.id, n: r.n, q: Math.max(0, Math.min(1, 0.6 * (+r.loy || 0) / 100 + 0.4 * avgSt(r) / 100)) });
    return out.sort((a, b) => (a.k === 'heir' ? -1 : 0) - (b.k === 'heir' ? -1 : 0) || b.q - a.q).slice(0, 5);
  }
  /* 지금 맡긴 사람(살아 있고 아직 곁에 있으면) → {k,id,n,q} · 없으면 null */
  function regentNow(s) {
    const R = s && s.regent; if (!R || R.none) return null;
    const c = regentCands().concat((G.ret || []).filter(r => r && r.id === R.id).map(r => ({ k: 'ret', id: r.id, n: r.n, q: Math.max(0, Math.min(1, 0.6 * (+r.loy || 0) / 100 + 0.4 * avgSt(r) / 100)) })));
    return c.find(x => x.k === R.k && x.id === R.id) || null;
  }
  const regentDecided = s => !!(s && s.regent && (s.regent.none || regentNow(s)));
  /* 행궁: 내 고을·크기 3 이상·행궁 있음 → 임시 수도 */
  const hgCities = () => { try { return Object.values(G.cities || {}).filter(c => c && c.owner === 'player' && (c.size || 1) >= HG_MIN_SIZE && Array.isArray(c.bld) && c.bld.indexOf(HAENGGUNG) >= 0); } catch (e) { return []; } };
  const atCapitalLike = () => { try { const id = G.p.city; return id === capitalId() || hgCities().some(c => c.id === id); } catch (e) { return false; } };
  /* 거리 벌점: 수도·행궁 중 가까운 곳까지 길 일수 → ×1~2, 봉수·역참 기술마다 25% 줄임 */
  function distMul() {
    let days = DIST_DAYS_FULL;
    try { if (typeof findPath === 'function') for (const id of [capitalId()].concat(hgCities().map(c => c.id))) { const r = findPath(G.p.city, id); if (r && r.days < days) days = r.days; } } catch (e) {}
    let pen = Math.min(1, days / DIST_DAYS_FULL);
    if (hasTech(TECH_BEACON)) pen *= 1 - TECH_CUT; if (hasTech(TECH_RELAY)) pen *= 1 - TECH_CUT;
    return 1 + pen;
  }
  function addMaj(v) { const s = st(); if (!s) return; s.maj = Math.max(-MAJ_MAX, Math.min(MAJ_MAX, (s.maj || 0) + v)); }
  /* 한 달: 불안 쌓기 → 넘으면 사건 한 번 → 쉬기 */
  function capitalMonth(s) {
    if (s.cool > 0) s.cool--;
    if (!G.king) { s.unrest = 0; s.campM = 0; return; }
    if (s.away < AWAY_DAYS_MIN) { s.unrest = Math.max(0, s.unrest - UNREST_DECAY); s.campM = 0; return; }
    s.campM++;
    const R = regentNow(s), rMul = R ? (1 - REGENT_CUT * R.q) : NO_REGENT_MUL;
    const coupMul = (window.Yuhak1207 && typeof Yuhak1207.coupMult === 'function') ? (+Yuhak1207.coupMult() || 1) : 1;   // 설계5 유학: 공포 군주면 역모↓
    const inc = UNREST_BASE * distMul() * rMul + s.campM * UNREST_PER_MONTH - (s.maj || 0) * UNREST_PER_MAJ;
    s.unrest = Math.max(0, Math.min(100, s.unrest + inc));
    if (s.unrest < UNREST_TRIGGER || s.cool > 0) return;
    s.unrest = UNREST_AFTER; s.cool = COOL_MONTHS; s.events = (s.events || 0) + 1;
    const coupShare = Math.min(0.8, COUP_SHARE * (R ? (1 - 0.6 * R.q) : 1.3) * coupMul);
    if (rnd() < coupShare) {
      const defend = (G.p.hope || 0) + (G.p.fear || 0) * 0.5 + (R ? R.q * 40 : 0) + Math.max(0, s.maj || 0);
      const ok = rnd() * 100 < Math.min(95, 30 + defend / 2);
      if (ok) { news('!' + TK().coupOk); s.report = { key: monthIdx(), text: TK().coupOk }; }
      else { s.coups = (s.coups || 0) + 1; G.p.fame = Math.max(0, (G.p.fame || 0) - COUP_FAME_LOSS); hope(-COUP_HOPE_LOSS, ''); const cap = G.cities && G.cities[capitalId()]; if (cap) cap.mind = Math.max(0, (cap.mind || 50) - COUP_CAPITAL_MIND_LOSS); news('!' + TK().coupBad); s.report = { key: monthIdx(), text: TK().coupBad }; }
    } else if (R) {   // 작은 간첩 일은 맡긴 사람이 처리하고 보고만
      const t = fmtT(T2('spyHandled'), { n: R.n }); news(t); s.report = { key: monthIdx(), text: t };
    } else {
      const loss = Math.round((G.p.money || 0) * SPY_MONEY_LOSS); G.p.money = Math.max(0, (G.p.money || 0) - loss);
      const _sp = fmtT(L().spy, { n: s.away, loss }); news('!' + _sp); s.report = { key: monthIdx(), text: _sp };
    }
  }
  /* 옛 규칙 한 달(비교 시험 전용, 게임에선 안 씀): 사건 종류 'coup'|'spy'|null */
  function oldMonthSim(away) {
    if (away < AWAY_DAYS_MIN) return null; const months = Math.floor((away - AWAY_DAYS_MIN) / 30);
    const spyP = Math.min(RISK_MAX, SPY_BASE + months * RISK_STEP_PER_MONTH), coupP = Math.min(RISK_MAX, COUP_BASE + months * RISK_STEP_PER_MONTH);
    if (rnd() < coupP) return 'coup'; if (rnd() < spyP) return 'spy'; return null;
  }
  /* 수도를 맡길 사람 고르기(원정 떠날 때 한 번 · 퀘스트 띠에서 다시) */
  let regentAsking = false;
  async function pickRegent() {
    const s = st(); if (!s || !G.king || regentAsking || typeof ask !== 'function') return false;
    regentAsking = true;
    try {
      const C = regentCands();
      const labels = C.map(c => fmtT(T2(c.k === 'heir' ? 'regentHeir' : 'regentRet'), { n: c.n })).concat([T2('regentNone')]);
      const k = await ask(T2('regentAsk'), labels);
      if (typeof k !== 'number' || k < 0) return false;
      if (k < C.length) { s.regent = { k: C[k].k, id: C[k].id, n: C[k].n }; await sayS(fmtT(T2('regentSet'), { n: C[k].n })); }
      else { s.regent = { none: 1 }; await sayS(T2('regentNoneSet')); }
      return true;
    } finally { regentAsking = false; }
  }
  /* 행궁 건물 등록(citypatch1130 NEW_BLDS 와 같은 방식, 이 페이지 언어로 이름) */
  function regHaenggung() {
    try {
      if (typeof BUILD === 'undefined' || BUILD[HAENGGUNG]) return;
      BUILD[HAENGGUNG] = { n: T2('hgName'), spr: 'mansion', inn: 'mansion', d: T2('hgDesc') };
      if (typeof BUILD_COST !== 'undefined') BUILD_COST[HAENGGUNG] = HG_COST;
      if (typeof BUILD_FX !== 'undefined') BUILD_FX[HAENGGUNG] = { mind: 3 };
      if (typeof BUILD_DAYS !== 'undefined') BUILD_DAYS[HAENGGUNG] = HG_DAYS;
      if (typeof BSPAN !== 'undefined') BSPAN[HAENGGUNG] = 2.2;
    } catch (e) {}
  }
  regHaenggung();

  /* ---- 15) 수도 비움: 날짜를 센다(passDays 감싸기). 행궁이 있는 내 큰 고을은 수도로 친다 ---- */
  if (typeof passDays === 'function' && !passDays.__po1207) {
    const _pd = passDays;
    const w = async function (n) {
      const r = await _pd.apply(this, arguments);
      let leaving = false;
      try { const s = st(); if (s) { if (G.king && G.p && !atCapitalLike()) { leaving = s.away === 0; s.away += (typeof n === 'number' ? n : 1); } else s.away = 0; if (leaving && regentDecided(s)) leaving = false; } } catch (e) {}
      if (leaving) { try { await pickRegent(); } catch (e) {} }
      try { await agendaIfAny(); } catch (e) {}
      return r;
    };
    w.__po1207 = true; window.passDays = passDays = w;
  }

  /* ---- 달마다: 15 판정 · 16 안건 · 17 반출 ---- */
  function monthlyPo() {
    const s = st(); if (!s || !G.p) return;
    // 15) 12/09 설계15 개편: 불안 게이지가 넘을 때만 사건 한 번, 그 뒤 쉼
    capitalMonth(s);
    if (IS_DEMO) return;
    // 16) 중국·일본 고을 보유 → 안건(쿨다운)
    if (!s.empire && Object.values(G.cities || {}).some(c => c && c.owner === 'player' && EMPIRE_NATIONS.indexOf(c.nation) >= 0)
        && monthIdx() - s.agendaAt >= EMPIRE_AGENDA_COOLDOWN_MONTHS) s.agendaPending = 1;
    // 17) 식민지 반출
    const col = colonies();
    if (col.length && s.exportPct > 0) {
      let money = 0, giftCost = 0;
      const gift = s.gift && (G.p.money || 0) >= GIFT_COST_PER_COLONY * col.length;
      if (gift) giftCost = GIFT_COST_PER_COLONY * col.length; else s.gift = s.gift && gift ? 1 : 0;
      for (const c of col) {
        money += Math.round((c.size || 1) * EXPORT_MONEY_PER_SIZE * s.exportPct / 100);
        const drop = EXPORT_MIND_PER_PCT * s.exportPct * (gift ? (1 - GIFT_RELIEF) : 1);
        c.mind = Math.max(MIND_FLOOR, (c.mind || 50) - drop);
      }
      G.p.money = (G.p.money || 0) + money - giftCost;
      news(TK().exportNews(col.length, money - giftCost));
    }
  }
  if (typeof monthly === 'function' && !monthly.__po1207) {
    const _mo = monthly;
    const w = function () { const r = _mo.apply(this, arguments); const go = () => { try { monthlyPo(); } catch (e) { console.error(e); } };
      if (r && typeof r.then === 'function') return r.then(v => { go(); return v; }); go(); return r; };
    w.__po1207 = true; window.monthly = monthly = w;
  }

  /* ---- 16) 제국 선포 안건 (passDays 가 끝난 뒤 한 번 묻는다) ---- */
  async function agendaIfAny() {
    if (IS_DEMO || typeof councilWin === 'function') return; const s = st(); if (!s || !s.agendaPending || (typeof UI !== 'undefined' && UI && UI._poBusy)) return;
    s.agendaPending = 0; s.agendaAt = monthIdx(); if (typeof UI !== 'undefined' && UI) UI._poBusy = true;
    try {
      const t = TK(); const k = (typeof ask === 'function') ? await ask(t.agenda, [t.yes, t.later]) : 1;
      if (k === 0) { s.empire = 1; if (G.p) G.p.fame = (G.p.fame || 0) + EMPIRE_FAME; hope(EMPIRE_HOPE, ''); news('!' + t.empire); await sayS(t.empire); }
    } finally { if (typeof UI !== 'undefined' && UI) UI._poBusy = false; }
  }

  /* ---- 17) 식민지 반출 창: 관아 행동에 붙인다 ---- */
  async function colonyWin() {
    const s = st(); if (!s || typeof ask !== 'function') return;
    const t = TK();
    const k = await ask(t.colonyAsk, EXPORT_STEPS.map(p => p + '%'));
    if (typeof k === 'number' && k >= 0 && k < EXPORT_STEPS.length) s.exportPct = EXPORT_STEPS[k];
    const g = await ask(t.colonyAsk, [t.giftOn, t.giftOff]);
    s.gift = g === 0 ? 1 : 0;
    news(t.colonySet(s.exportPct, s.gift));
  }
  if (typeof bActions === 'function' && !bActions.__po1207) {
    const _ba = bActions;
    const w = function (id, c) {
      const A = _ba.apply(this, arguments);
      try { if (!IS_DEMO && id === 'gwana' && Array.isArray(A) && colonies().length) A.push({ l: TK().colonyBtn(st().exportPct), fn: colonyWin }); } catch (e) {}
      return A;
    };
    w.__po1207 = true; window.bActions = bActions = w;
  }

  /* ---- 18) 산적 토벌 승리 → 구출 ---- */
  if (typeof fight === 'function' && !fight.__po1207) {
    const _f = fight;
    const w = async function (enemy, label) {
      const win = await _f.apply(this, arguments);
      try { if (win && label === '산적') await rescue(enemy); } catch (e) { console.error(e); }
      try { if (G.king && label !== '산적') addMaj(win ? MAJ_WIN : -MAJ_LOSE); } catch (e) {}   // 12/09 설계15: 승전 위엄↑ · 패전↓
      return win;
    };
    w.__po1207 = true; window.fight = fight = w;
  }
  async function rescue(enemy) {
    const s = st(); if (!s || !G.p) return 0;
    const size = Math.max(1, Math.round((+enemy || 0) * BANDIT_SIZE_PER_POWER));
    const n = Math.max(1, Math.round(size * (RESCUE_MIN + rnd() * (RESCUE_MAX - RESCUE_MIN))));
    s.rescued += n; G.p.fame = (G.p.fame || 0) + Math.min(RESCUE_FAME_CAP, Math.ceil(n / 10) * RESCUE_FAME_PER_10);
    news(TK().rescue(n)); await sayS(TK().rescue(n));
    return n;
  }


  /* ---- 월초 회의 안건 (estate.js councilWin 에 「조정 안건」 구역을 끼운다) ---- */
  const AGENDA_HEAD = {"ko": "조정 안건 — 신하들의 건의", "en": "Court agenda — petitions from officials", "ja": "朝廷の議題 — 家臣の建議", "zh-CN": "朝议事项 — 臣下建议", "zh-TW": "朝議事項 — 臣下建議", "ar": "جدول أعمال البلاط — مقترحات المسؤولين", "de": "Hofagenda — Eingaben der Beamten", "es": "Agenda de la corte — peticiones de los funcionarios", "fr": "Ordre du jour de la cour — requêtes des ministres", "id": "Agenda istana — usulan para pejabat", "it": "Ordine del giorno della corte — richieste dei ministri", "pl": "Porządek dworu — wnioski urzędników", "pt": "Pauta da corte — petições dos ministros", "ru": "Повестка двора — предложения чиновников", "th": "วาระท้องพระโรง — ข้อเสนอของขุนนาง", "tr": "Saray gündemi — memurların önerileri", "uk": "Порядок денний двору — пропозиції урядовців", "vi": "Chương trình triều nghị — kiến nghị của các quan"};
  const agendaHead = () => { const g = window.LANG || 'ko'; return AGENDA_HEAD[g] || AGENDA_HEAD.en; };
  const CA = window.CouncilAgenda1207 = window.CouncilAgenda1207 || { providers: [], add(fn) { if (typeof fn === 'function' && this.providers.indexOf(fn) < 0) this.providers.push(fn); return this; } };
  const escH = x => (typeof esc === 'function') ? esc(String(x)) : String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function acceptEmpire() { const s = st(); if (!s) return; s.empire = 1; s.agendaPending = 0; s.agendaAt = monthIdx(); if (G.p) G.p.fame = (G.p.fame || 0) + EMPIRE_FAME; hope(EMPIRE_HOPE, ''); news('!' + TK().empire); }
  function politicsAgenda() {
    const s = st(); if (!s || !G.p) return []; const t = TK(); const items = [];
    if (!IS_DEMO && s.agendaPending && !s.empire) items.push({ id: 'empire', body: t.agenda, buttons: [{ label: t.yes, fn: acceptEmpire }, { label: t.later, fn: () => { s.agendaPending = 0; s.agendaAt = monthIdx(); } }] });
    if (s.report && s.report.key === monthIdx()) items.push({ id: 'report', body: s.report.text, buttons: [] });
    if (!IS_DEMO && colonies().length) items.push({ id: 'colony', body: t.colonyAsk + ' ' + t.colonyBtn(s.exportPct), buttons: EXPORT_STEPS.map(p => ({ label: p + '%', fn: () => { s.exportPct = p; } })).concat([{ label: s.gift ? t.giftOff : t.giftOn, fn: () => { s.gift = s.gift ? 0 : 1; } }]) });
    return items;
  }
  CA.add(politicsAgenda);
  function injectAgenda() {
    const win = document.querySelector('#win'); if (!win || win.querySelector('.po-agenda')) return;   // 호출하는 쪽이 월초 회의 창일 때만 부른다
    const items = []; for (const f of CA.providers) { try { (f() || []).forEach(x => items.push(x)); } catch (e) { console.error(e); } }
    if (!items.length) return;
    const wrap = document.createElement('div'); wrap.className = 'po-agenda';
    wrap.innerHTML = '<div class="po-ag-head" style="font-weight:bold;margin:8px 0 4px">' + escH(agendaHead()) + '</div>' + items.map((it, i) => '<div style="margin:6px 0"><p style="margin:2px 0">' + escH(it.body) + '</p>' + (it.buttons || []).map((b, j) => '<button data-ag="' + i + '-' + j + '" style="margin-right:6px">' + escH(b.label) + '</button>').join('') + '</div>').join('');
    const h = win.querySelector('h4'); if (h && h.parentNode) h.parentNode.insertBefore(wrap, h); else (win.querySelector('.win-body') || win).appendChild(wrap);
    wrap.querySelectorAll('[data-ag]').forEach(btn => btn.addEventListener('click', async () => {
      const [i, j] = btn.dataset.ag.split('-').map(Number); const b = items[i] && items[i].buttons && items[i].buttons[j];
      try { if (b && typeof b.fn === 'function') await b.fn(); } catch (e) { console.error(e); }   // 비동기 안건(명분 배틀 등)은 끝난 뒤에 회의를 다시 그린다
      try { if (typeof refresh === 'function') refresh(); if (typeof councilWin === 'function') { if (typeof UI !== 'undefined' && UI) UI.busy = false; councilWin(); } } catch (e) {}
    }));
  }
  if (typeof openWin === 'function' && !openWin.__po1207) {
    const _ow = openWin;
    const w = function () { const r = _ow.apply(this, arguments); try { if (inCouncil && !councilTitle) councilTitle = arguments[0]; if (councilTitle && arguments[0] === councilTitle) injectAgenda(); } catch (e) {} return r; };
    w.__po1207 = true; window.openWin = openWin = w;
  }
  /* 월초 회의 창 판별: councilWin 이 처음 창을 열 때의 제목(그 언어의 「월초 회의」)을 기억해 두고, 같은 제목의 창(버튼 뒤 다시 그림 포함)에만 끼운다 */
  let inCouncil = false, councilTitle = null;
  if (typeof councilWin === 'function' && !councilWin.__po1207) {
    const _cw = councilWin;
    const wc = function () { inCouncil = true; try { return _cw.apply(this, arguments); } finally { inCouncil = false; } };
    wc.__po1207 = true; window.councilWin = councilWin = wc;
  }
  window.Politics1207 = { state: st, colonies, monthly: monthlyPo, rescue, colonyWin, pickRegent, regentNow: () => regentNow(st()), regentDecided: () => regentDecided(st()), regentCands, capitalMonth, oldMonthSim, distMul, addMaj, atCapitalLike, consts: { AWAY_DAYS_MIN, RISK_MAX, EXPORT_STEPS, RESCUE_MIN, RESCUE_MAX } };
})();
