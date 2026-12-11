/* ==== policy1209.js (12/09 설계6b, 마스터봇 승인) — 정책 → 계층 만족도 → 소요·민란·반란·도망·보너스
   기존 citypatch1130(.js 와 17개 언어판)의 「왕정 정책 16종」·「민정」이 하는 일을 이어받아 아래를 바꾼다. 기존 코드는 몇 줄(훅)만 덧붙였다.
   A) 계층 만족도를 고을마다 저장(c.sat, 달마다 목표값으로 25% 접근). 목표 = 5대 욕구(식·주·일자리·오락·치안) 평균 + 정책 호불호(지금 켜진 정책 합) + 사건 보정(t5_mod) + 대표 인물 + 기념물.
      → 민정 창(tropicoWin)·월말 이벤트가 같은 값을 본다. 정책은 G.policies 에서 매번 합산(새로 얻은 고을·불러오기 문제 없음).
   B) 정책 문구에만 있던 효과를 월 단위로 실제 적용(EFF 표). 정책 창 문구는 실제 수치로 바뀜(fx 훅).
   C) 만족도 40 아래 소문 · 30 아래 소요(질서-1·수입 -10%) · 20 아래 민란/파업/철시/상소/항명/폭동 선택창 · 10 아래 또는 소요 3개월 반란(병력 이탈, 5개월이면 고을 이탈)
      · 25 아래 계층은 달마다 0.3~1% 도망 · 종합 65 이상 인구 +0.2%/월·세수 ×1.05, 85 이상 ×1.10, 40 아래 ×0.92, 25 아래 ×0.85.
      종합 만족도는 인구 성장·민란 판정에 쓰이는 민심 자리에 절반 합성(민심 = 기존 민심 50% + 종합 만족도 50%). game.js 의 「민심<15 고을 이탈」은 계층 지지율 기준 반란으로 대체.
   저장: 고을 객체에 c.sat / c.unrest / c._pol (G 와 함께 저장됨). 글은 18개 언어. 수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇). */
(function () {
  'use strict';
  if (window.__POL1209) return; window.__POL1209 = true;
  const GR = ['farmer', 'worker', 'merchant', 'scholar', 'soldier', 'unemp'];
  /* ---------- 상수 ---------- */
  const SAT_STEP = 0.25;                              // 달마다 목표값으로 다가가는 비율
  const TH_RUMOR = 40, TH_UNREST = 30, TH_RIOT = 20, TH_REVOLT = 10, TH_FLEE = 25;   // 만족도 임계
  const FLEE_MIN = 0.003, FLEE_MAX = 0.01;            // 도망 비율(월, 25 → 0.3%, 0 → 1%)
  const UNREST_REVOLT = 3, UNREST_LOSE = 5, LOSE_P = 0.4, SOLDIER_LEAVE = 0.1;         // 반란
  const UNREST_ORDER = 1, UNREST_INCOME = 0.10;       // 소요: 질서 -1, 해당 계층 업종 수입 -10%
  const RIOT_P = 0.5;                                 // 20 아래일 때 선택창이 뜰 달별 확률(고을당 한 달 한 건)
  const MSG_GAP = 3;                                  // 같은 계층 소문·소요 보도 간격(달)
  const MIX = 0.5;                                    // 민심에 합성하는 만족도 비율
  const MIND_FLOOR = 16;                              // 합성 민심 하한(game.js 의 민심<15 이탈 규칙이 따로 안 터지게)
  const GOOD_AT = 65, GREAT_AT = 85, GROW_BONUS = 0.002;
  const TAX_GREAT = 1.10, TAX_GOOD = 1.05, TAX_LOW = 0.92, TAX_BAD = 0.85;
  const TAX_LOW_AT = 40, TAX_BAD_AT = 25;
  const GROUP_TAX_W = { farmer: 0.45, worker: 0.2, merchant: 0.2, scholar: 0.05, soldier: 0.05, unemp: 0 };   // 소요 때 줄어드는 수입의 계층 비중
  const ACCEPT_COST = 2000, ACCEPT_COST_SIZE = 500, ACCEPT_MOD = 16, CRUSH_MOD = -10, MOD_MAX = 35;
  const SHARE_MIN = 0.03;                             // 인구 비중이 이 값 아래인 계층은 소요 판정에서 뺀다
  const UNREST_SHARE = 0.15, REVOLT_SHARE = 0.10, CALM_SHARE = 0.05;   // 소요 누적: 만족도 30 아래 계층이 인구의 15% 이상(군인은 단독) · 반란: 10 아래가 10% 이상 · 안정: 불만 계층 5% 미만(작은 계층 하나 때문에 고을을 잃지 않게)
  /* ---------- 정책 표(호불호는 citypatch1130 POLICIES 와 같게) + 추가 효과 ---------- */
  const PREF = {
    p_daedong: { farmer: 14, unemp: 10, merchant: 4, scholar: -6 }, p_rent: { farmer: 18, unemp: 10, scholar: -12 }, p_wartax: { soldier: 6, farmer: -15, worker: -12, merchant: -12, unemp: -15 },
    p_labor: { worker: 18, unemp: 8, merchant: -10 }, p_freebiz: { merchant: 18, worker: 6, scholar: -8 }, p_credit: { merchant: 14, worker: 8, farmer: 4 },
    p_openport: { merchant: 16, worker: 8, scholar: -10, farmer: -4 }, p_confuc: { scholar: 18, farmer: -4, merchant: -4 }, p_silhak: { scholar: -8, worker: 8, merchant: 8 },
    p_press: { scholar: 14, merchant: 10, worker: 10, soldier: -6 }, p_milit: { soldier: 18, farmer: -8, unemp: -6 }, p_militia: { soldier: 10, farmer: 8, scholar: 6 },
    p_curfew: { soldier: 10, scholar: 6, worker: -10, merchant: -8, unemp: -8 }, p_relief: { unemp: 20, farmer: 10, merchant: -6 }, p_frugal: { farmer: 8, scholar: 10, unemp: 6, merchant: -14 },
    p_equal: { farmer: 15, worker: 15, unemp: 18, scholar: -20 },
    // 새 정책 9종(12/09, 수치는 설계6b 제안 — 결정 대기: 마스터봇)
    p_hwangok: { farmer: 18, unemp: 18, worker: 4, merchant: -2, scholar: -4 }, p_amhaeng: { farmer: 8, unemp: 8, worker: 4, merchant: 4, scholar: -6 },
    p_bangnap: { farmer: 12, unemp: 4, merchant: -12 }, p_nobi: { unemp: 14, worker: 6, farmer: 4, scholar: -12 }, p_seoeol: { worker: 10, merchant: 6, unemp: 6, scholar: -10 },
    p_hyangyak: { farmer: 6, scholar: 8, soldier: 2, merchant: -8, worker: -2 }, p_sangpyeong: { farmer: 10, unemp: 12, merchant: -4 },
    p_cheonju_ban: { scholar: 8, unemp: -6, worker: -4, merchant: -2 }, p_cheonju_ok: { scholar: -16, unemp: 6, worker: 4, merchant: 4 }
  };
  // stat: 모든 내 고을에 매달 더함 · tax: 세수 배수 가감(%) · hope/fear: 희망·공포 명성 월 가산 · flee: 계층별 도망 배수 · famine: 기아 손실 배수 · army: 군 유지비 가산(%) · strike0: 해당 계층 파업 없음 · petition: 유생 소요 보도 배수
  const EFF = {
    p_daedong: { stat: { agri: 0.3 }, tax: -3 }, p_rent: { tax: -6, flee: { farmer: 0.5 } }, p_labor: { stat: { biz: -0.2 }, strike0: true }, p_credit: { stat: { biz: 0.3 },
    }, p_confuc: { stat: { edu: 0.3 } }, p_silhak: { stat: { edu: 0.2, biz: 0.1 } }, p_press: { hope: 0.3 }, p_milit: { stat: { safe: 0.3 }, army: 10 }, p_militia: { stat: { safe: 0.2 } },
    p_curfew: { stat: { order: 0.5 }, fear: 0.2, flee: { worker: 1.3, unemp: 1.3 } }, p_relief: { famine: 0.7, hope: 0.3 }, p_frugal: { stat: { order: 0.3, biz: -0.2 } }, p_equal: { hope: 0.5, petition: 2 },
    p_hwangok: { tax: -4, flee: { farmer: 0.5, unemp: 0.5 }, corrupt: 1.2 }, p_amhaeng: { stat: { order: 0.3 }, tax: 2, corrupt: 0.5, impeach: 2 }, p_bangnap: { tax: -2, corrupt: 0.9 },
    p_nobi: { flee: { unemp: 0.5 }, petition: 1.5 }, p_seoeol: { stat: { edu: 0.2 }, petition: 1.5 }, p_hyangyak: { stat: { order: 0.4, safe: 0.2 } },
    p_sangpyeong: { famine: 0.8, flee: { unemp: 0.7 } }, p_cheonju_ban: { stat: { order: 0.3 }, crack: 1 }, p_cheonju_ok: { stat: { edu: 0.2 }, hope: 0.2, petition: 2 }
  };
  /* ---------- 글 (ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar) ---------- */
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TX = {
    g_farmer: '농민|farmers|農民|农民|農民|campesinos|camponeses|Bauern|paysans|крестьян|nông dân|petani|köylüler|chłopów|contadini|селян|ชาวนา|الفلاحين|किसान|farmers|farmers|farmers|farmers|farmers|farmers|farmers',
    g_worker: '장인·노동자|artisans|職人|工匠|工匠|artesanos|artesãos|Handwerker|artisans|ремесленников|thợ thủ công|pengrajin|zanaatkârlar|rzemieślników|artigiani|ремісників|ช่างฝีมือ|الحرفيين|कारीगर·मज़दूर|artisans|artisans|artisans|artisans|artisans|artisans|artisans',
    g_merchant: '상인|merchants|商人|商人|商人|mercaderes|comerciantes|Händler|marchands|купцов|thương nhân|pedagang|tüccarlar|kupców|mercanti|купців|พ่อค้า|التجار|व्यापारी|merchants|merchants|merchants|merchants|merchants|merchants|merchants',
    g_scholar: '유생|scholars|儒生|儒生|儒生|letrados|letrados|Gelehrte|lettrés|книжников|nho sinh|cendekiawan|âlimler|uczonych|letterati|книжників|นักปราชญ์|العلماء|कन्फ़्यूशी विद्वान|scholars|scholars|scholars|scholars|scholars|scholars|scholars',
    g_soldier: '군인|soldiers|軍人|军人|軍人|soldados|soldados|Soldaten|soldats|солдат|binh lính|prajurit|askerler|żołnierzy|soldati|солдатів|ทหาร|الجنود|सैनिक|soldiers|soldiers|soldiers|soldiers|soldiers|soldiers|soldiers',
    g_unemp: '빈민|the poor|貧民|贫民|貧民|los pobres|os pobres|Arme|pauvres|беднота|dân nghèo|kaum miskin|yoksullar|biedoty|i poveri|бідняки|คนจน|الفقراء|निर्धन|the poor|the poor|the poor|the poor|the poor|the poor|the poor',
    ev_farmer: '농민 봉기|Peasant uprising|農民の蜂起|农民起义|農民起義|Levantamiento campesino|Revolta camponesa|Bauernaufstand|Soulèvement paysan|Крестьянское восстание|Khởi nghĩa nông dân|Pemberontakan petani|Köylü isyanı|Powstanie chłopskie|Rivolta contadina|Селянське повстання|การลุกฮือของชาวนา|انتفاضة الفلاحين|किसान विद्रोह|Peasant uprising|Peasant uprising|Peasant uprising|Peasant uprising|Peasant uprising|Peasant uprising|Peasant uprising',
    ev_worker: '장인 총파업|Artisans general strike|職人のゼネスト|工匠总罢工|工匠總罷工|Huelga general de artesanos|Greve geral dos artesãos|Generalstreik der Handwerker|Grève générale des artisans|Всеобщая забастовка ремесленников|Tổng đình công của thợ thủ công|Mogok massal pengrajin|Zanaatkârların genel grevi|Strajk generalny rzemieślników|Sciopero generale degli artigiani|Загальний страйк ремісників|การหยุดงานของช่างฝีมือ|إضراب الحرفيين العام|कारीगरों की आम हड़ताल|Artisans general strike|Artisans general strike|Artisans general strike|Artisans general strike|Artisans general strike|Artisans general strike|Artisans general strike',
    ev_merchant: '상인 철시|Merchants shutdown|商人の店じまい|商人罢市|商人罷市|Cierre de tiendas de mercaderes|Fechamento das lojas dos comerciantes|Ladenschließung der Händler|Fermeture des boutiques|Закрытие купеческих лавок|Thương nhân đóng cửa hàng|Penutupan toko pedagang|Tüccarların kepenk kapatması|Zamknięcie sklepów kupców|Chiusura dei negozi dei mercanti|Закриття крамниць купців|พ่อค้าปิดร้าน|إغلاق التجار لمتاجرهم|व्यापारियों का बाज़ार बंद|Merchants shutdown|Merchants shutdown|Merchants shutdown|Merchants shutdown|Merchants shutdown|Merchants shutdown|Merchants shutdown',
    ev_scholar: '유생 상소 시위|Scholars petition protest|儒生の上疏抗議|儒生上疏抗议|儒生上疏抗議|Protesta de memoriales de letrados|Protesto de petições dos letrados|Petitionsprotest der Gelehrten|Protestation des lettrés|Протест книжников|Nho sinh biểu tình thượng sớ|Protes petisi cendekiawan|Âlimlerin dilekçe protestosu|Protest petycyjny uczonych|Protesta dei letterati|Протест книжників|นักปราชญ์ประท้วงยื่นฎีกา|احتجاج العلماء بالعرائض|विद्वानों का निवेदन-प्रदर्शन|Scholars petition protest|Scholars petition protest|Scholars petition protest|Scholars petition protest|Scholars petition protest|Scholars petition protest|Scholars petition protest',
    ev_soldier: '군졸 항명|Soldiers mutiny|兵卒の抗命|军卒抗命|軍卒抗命|Motín de soldados|Motim dos soldados|Soldatenmeuterei|Mutinerie des soldats|Мятеж солдат|Binh lính kháng lệnh|Pembangkangan prajurit|Askerlerin ayaklanması|Bunt żołnierzy|Ammutinamento dei soldati|Заколот солдатів|ทหารขัดคำสั่ง|تمرد الجنود|सैनिकों की अवज्ञा|Soldiers mutiny|Soldiers mutiny|Soldiers mutiny|Soldiers mutiny|Soldiers mutiny|Soldiers mutiny|Soldiers mutiny',
    ev_unemp: '빈민 폭동|Riot of the poor|貧民の暴動|贫民暴动|貧民暴動|Disturbios de los pobres|Tumulto dos pobres|Armenaufstand|Émeute des pauvres|Бунт бедноты|Bạo loạn dân nghèo|Kerusuhan kaum miskin|Yoksulların ayaklanması|Zamieszki biedoty|Tumulto dei poveri|Бунт бідняків|จลาจลของคนจน|شغب الفقراء|निर्धनों का दंगा|Riot of the poor|Riot of the poor|Riot of the poor|Riot of the poor|Riot of the poor|Riot of the poor|Riot of the poor',
    rumor: '{c}: {g} 사이에 불만이 퍼지고 있다.|{c}: Discontent is spreading among {g}.|{c}：{g}の間に不満が広がっている。|{c}：{g}之间不满情绪正在蔓延。|{c}：{g}之間不滿情緒正在蔓延。|{c}: El descontento se extiende entre {g}.|{c}: O descontentamento se espalha entre {g}.|{c}: Unter {g} breitet sich Unzufriedenheit aus.|{c} : Le mécontentement gagne {g}.|{c}: Растёт недовольство среди {g}.|{c}: Sự bất mãn đang lan rộng trong số {g}.|{c}: Ketidakpuasan menyebar di kalangan {g}.|{c}: {g} arasında hoşnutsuzluk yayılıyor.|{c}: Niezadowolenie rośnie wśród {g}.|{c}: Il malcontento si diffonde tra {g}.|{c}: Невдоволення зростає серед {g}.|{c}: ความไม่พอใจกำลังลามในกลุ่ม {g}|{c}: السخط ينتشر بين {g}.|{c}: {g} के बीच असंतोष फैल रहा है।|{c}: Discontent is spreading among {g}.|{c}: Discontent is spreading among {g}.|{c}: Discontent is spreading among {g}.|{c}: Discontent is spreading among {g}.|{c}: Discontent is spreading among {g}.|{c}: Discontent is spreading among {g}.|{c}: Discontent is spreading among {g}.',
    unrest: '!{c}: {g} 사이에서 소요가 일어났다. 질서가 흔들리고 수입이 줄어든다.|!{c}: Unrest among {g}. Order slips and income falls.|!{c}：{g}の間で騒ぎが起きた。秩序が揺らぎ収入が減る。|!{c}：{g}之间发生骚乱。秩序动摇，收入减少。|!{c}：{g}之間發生騷亂。秩序動搖，收入減少。|!{c}: Disturbios entre {g}. El orden flaquea y los ingresos caen.|!{c}: Agitação entre {g}. A ordem vacila e a renda cai.|!{c}: Unruhen unter {g}. Die Ordnung wankt, das Einkommen sinkt.|!{c} : Troubles chez {g}. L’ordre vacille et les revenus baissent.|!{c}: Беспорядки среди {g}. Порядок шатается, доход падает.|!{c}: Bất ổn trong số {g}. Trật tự lung lay, thu nhập giảm.|!{c}: Kerusuhan di kalangan {g}. Ketertiban goyah dan pendapatan turun.|!{c}: {g} arasında karışıklık. Düzen sarsılıyor, gelir düşüyor.|!{c}: Niepokoje wśród {g}. Porządek słabnie, dochód spada.|!{c}: Disordini tra {g}. L’ordine vacilla e il reddito cala.|!{c}: Заворушення серед {g}. Порядок хитається, дохід падає.|!{c}: เกิดความวุ่นวายในกลุ่ม {g} ความสงบสั่นคลอนและรายได้ลดลง|!{c}: اضطرابات بين {g}. يتزعزع النظام وينخفض الدخل.|!{c}: {g} के बीच अशांति भड़की। व्यवस्था डगमगा रही है और आय घट रही है।|!{c}: Unrest among {g}. Order slips and income falls.|!{c}: Unrest among {g}. Order slips and income falls.|!{c}: Unrest among {g}. Order slips and income falls.|!{c}: Unrest among {g}. Order slips and income falls.|!{c}: Unrest among {g}. Order slips and income falls.|!{c}: Unrest among {g}. Order slips and income falls.|!{c}: Unrest among {g}. Order slips and income falls.',
    body: '{g}의 불만이 터져 나왔다. 어떻게 할까?|Anger has erupted among {g}. What will you do?|{g}の不満が爆発した。どうする？|{g}的不满爆发了。怎么办？|{g}的不滿爆發了。怎麼辦？|La ira estalló entre {g}. ¿Qué harás?|A ira explodiu entre {g}. O que fará?|Der Zorn unter {g} ist ausgebrochen. Was tust du?|La colère a éclaté chez {g}. Que faire ?|Гнев {g} прорвался наружу. Что делать?|Cơn giận của {g} đã bùng nổ. Bạn sẽ làm gì?|Amarah {g} meledak. Apa yang akan kamu lakukan?|{g} arasında öfke patladı. Ne yapacaksın?|Gniew {g} wybuchł. Co zrobisz?|La rabbia di {g} è esplosa. Che fare?|Гнів {g} вибухнув. Що робити?|ความโกรธของ {g} ปะทุขึ้น จะทำอย่างไร|انفجر غضب {g}. ماذا ستفعل؟|{g} का असंतोष फूट पड़ा। क्या करेंगे?|Anger has erupted among {g}. What will you do?|Anger has erupted among {g}. What will you do?|Anger has erupted among {g}. What will you do?|Anger has erupted among {g}. What will you do?|Anger has erupted among {g}. What will you do?|Anger has erupted among {g}. What will you do?|Anger has erupted among {g}. What will you do?',
    accept: '요구 수용|Meet their demands|要求を受け入れる|接受要求|接受要求|Aceptar sus demandas|Aceitar as exigências|Forderungen erfüllen|Accéder aux demandes|Принять требования|Chấp nhận yêu cầu|Penuhi tuntutan|Talepleri kabul et|Spełnić żądania|Accettare le richieste|Прийняти вимоги|ยอมรับข้อเรียกร้อง|قبول المطالب|माँगें स्वीकारें|Meet their demands|Meet their demands|Meet their demands|Meet their demands|Meet their demands|Meet their demands|Meet their demands',
    accept_sub: '{g} 지지 크게 상승 · {m}냥|Support among {g} rises sharply · {m} coins|{g}の支持が大きく上昇 · {m}両|{g}支持率大幅上升 · {m}两|{g}支持率大幅上升 · {m}兩|Sube mucho el apoyo de {g} · {m} monedas|O apoio de {g} sobe muito · {m} moedas|Unterstützung der {g} steigt stark · {m} Münzen|Le soutien de {g} bondit · {m} pièces|Поддержка среди {g} резко растёт · {m} монет|Sự ủng hộ của {g} tăng mạnh · {m} đồng|Dukungan {g} naik tajam · {m} koin|{g} desteği çok artar · {m} sikke|Poparcie wśród {g} mocno rośnie · {m} monet|Il sostegno di {g} cresce molto · {m} monete|Підтримка серед {g} різко зростає · {m} монет|ความนิยมของ {g} เพิ่มมาก · {m} เหรียญ|يرتفع تأييد {g} كثيرا · {m} عملة|{g} का समर्थन बहुत बढ़ेगा · {m} न्यांग|Support among {g} rises sharply · {m} coins|Support among {g} rises sharply · {m} coins|Support among {g} rises sharply · {m} coins|Support among {g} rises sharply · {m} coins|Support among {g} rises sharply · {m} coins|Support among {g} rises sharply · {m} coins|Support among {g} rises sharply · {m} coins',
    crush: '강경 진압|Crush it by force|強硬に鎮圧|武力镇压|武力鎮壓|Reprimir por la fuerza|Reprimir à força|Gewaltsam niederschlagen|Réprimer par la force|Подавить силой|Dẹp bằng vũ lực|Tumpas dengan kekerasan|Güçle bastır|Stłumić siłą|Reprimere con la forza|Придушити силою|ปราบด้วยกำลัง|القمع بالقوة|बलपूर्वक दमन|Crush it by force|Crush it by force|Crush it by force|Crush it by force|Crush it by force|Crush it by force|Crush it by force',
    crush_sub: '질서·치안 상승 · {g} 지지 하락 · 공포 상승|Order and security rise · support among {g} falls · fear rises|秩序と治安が上昇 · {g}の支持が低下 · 恐怖が上昇|秩序与治安上升 · {g}支持率下降 · 恐惧上升|秩序與治安上升 · {g}支持率下降 · 恐懼上升|Suben orden y seguridad · baja el apoyo de {g} · sube el miedo|Sobem ordem e segurança · cai o apoio de {g} · sobe o medo|Ordnung und Sicherheit steigen · Unterstützung der {g} sinkt · Furcht steigt|L’ordre et la sécurité montent · le soutien de {g} baisse · la peur monte|Порядок и безопасность растут · поддержка среди {g} падает · страх растёт|Trật tự và an ninh tăng · ủng hộ của {g} giảm · nỗi sợ tăng|Ketertiban dan keamanan naik · dukungan {g} turun · ketakutan naik|Düzen ve güvenlik artar · {g} desteği düşer · korku artar|Rośnie porządek i bezpieczeństwo · spada poparcie wśród {g} · rośnie strach|Salgono ordine e sicurezza · cala il sostegno di {g} · sale la paura|Порядок і безпека зростають · підтримка серед {g} падає · страх зростає|ความสงบและความมั่นคงเพิ่ม · ความนิยมของ {g} ลด · ความกลัวเพิ่ม|ينتظم الأمن والنظام · يقل تأييد {g} · يزداد الخوف|व्यवस्था·सुरक्षा बढ़ेगी · {g} का समर्थन घटेगा · भय बढ़ेगा|Order and security rise · support among {g} falls · fear rises|Order and security rise · support among {g} falls · fear rises|Order and security rise · support among {g} falls · fear rises|Order and security rise · support among {g} falls · fear rises|Order and security rise · support among {g} falls · fear rises|Order and security rise · support among {g} falls · fear rises|Order and security rise · support among {g} falls · fear rises',
    ignore: '방치|Ignore it|放置する|放任不管|放任不管|Ignorarlo|Ignorar|Ignorieren|Ignorer|Не вмешиваться|Mặc kệ|Abaikan|Görmezden gel|Zignorować|Ignorare|Не втручатися|ปล่อยไว้|تجاهل الأمر|अनदेखा करें|Ignore it|Ignore it|Ignore it|Ignore it|Ignore it|Ignore it|Ignore it',
    ignore_sub: '소요가 쌓인다 · 민심 하락|Unrest builds · morale falls|騒ぎが積もる · 民心が下がる|骚乱积累 · 民心下降|騷亂累積 · 民心下降|La agitación crece · baja la moral|A agitação cresce · cai o moral|Die Unruhe wächst · die Stimmung sinkt|Les troubles s’accumulent · le moral baisse|Беспорядки копятся · настроение падает|Bất ổn tích tụ · lòng dân giảm|Kerusuhan menumpuk · semangat turun|Huzursuzluk birikir · moral düşer|Niepokoje narastają · nastroje spadają|I disordini si accumulano · cala il morale|Заворушення накопичуються · настрої падають|ความไม่สงบสะสม · ขวัญลดลง|تتراكم الاضطرابات · تنخفض المعنويات|अशांति बढ़ेगी · जनभावना घटेगी|Unrest builds · morale falls|Unrest builds · morale falls|Unrest builds · morale falls|Unrest builds · morale falls|Unrest builds · morale falls|Unrest builds · morale falls|Unrest builds · morale falls',
    res_accept: '{c}: {g}의 요구를 받아들여 사태가 가라앉았다.|{c}: The demands of {g} were met and the unrest subsided.|{c}：{g}の要求を受け入れ、事態は収まった。|{c}：接受了{g}的要求，事态平息。|{c}：接受了{g}的要求，事態平息。|{c}: Se aceptaron las demandas de {g} y la situación se calmó.|{c}: As exigências de {g} foram aceitas e a situação se acalmou.|{c}: Die Forderungen der {g} wurden erfüllt, die Lage beruhigte sich.|{c} : Les demandes de {g} ont été acceptées, le calme revient.|{c}: Требования {g} приняты, обстановка успокоилась.|{c}: Đã chấp nhận yêu cầu của {g}, tình hình lắng xuống.|{c}: Tuntutan {g} dipenuhi dan keadaan mereda.|{c}: {g} taleplerine boyun eğildi, ortalık yatıştı.|{c}: Spełniono żądania {g}, sytuacja się uspokoiła.|{c}: Le richieste di {g} sono state accolte e la situazione si è calmata.|{c}: Вимоги {g} прийнято, ситуація заспокоїлась.|{c}: ยอมรับข้อเรียกร้องของ {g} เหตุการณ์สงบลง|{c}: تمت تلبية مطالب {g} وهدأت الأوضاع.|{c}: {g} की माँगें मानने से स्थिति शांत हो गई।|{c}: The demands of {g} were met and the unrest subsided.|{c}: The demands of {g} were met and the unrest subsided.|{c}: The demands of {g} were met and the unrest subsided.|{c}: The demands of {g} were met and the unrest subsided.|{c}: The demands of {g} were met and the unrest subsided.|{c}: The demands of {g} were met and the unrest subsided.|{c}: The demands of {g} were met and the unrest subsided.',
    res_crush: '{c}: {g}의 소요를 무력으로 눌렀다.|{c}: The unrest of {g} was put down by force.|{c}：{g}の騒ぎを武力で抑え込んだ。|{c}：用武力镇压了{g}的骚乱。|{c}：用武力鎮壓了{g}的騷亂。|{c}: Se reprimió por la fuerza la agitación de {g}.|{c}: A agitação de {g} foi reprimida à força.|{c}: Die Unruhen der {g} wurden gewaltsam niedergeschlagen.|{c} : Les troubles de {g} ont été réprimés par la force.|{c}: Беспорядки {g} подавлены силой.|{c}: Bất ổn của {g} bị dẹp bằng vũ lực.|{c}: Kerusuhan {g} ditumpas dengan kekerasan.|{c}: {g} karışıklığı güçle bastırıldı.|{c}: Niepokoje {g} stłumiono siłą.|{c}: I disordini di {g} sono stati repressi con la forza.|{c}: Заворушення {g} придушено силою.|{c}: ปราบความวุ่นวายของ {g} ด้วยกำลัง|{c}: تم قمع اضطرابات {g} بالقوة.|{c}: {g} की अशांति बलपूर्वक दबा दी गई।|{c}: The unrest of {g} was put down by force.|{c}: The unrest of {g} was put down by force.|{c}: The unrest of {g} was put down by force.|{c}: The unrest of {g} was put down by force.|{c}: The unrest of {g} was put down by force.|{c}: The unrest of {g} was put down by force.|{c}: The unrest of {g} was put down by force.',
    res_ignore: '!{c}: 사태를 방치해 {g}의 소요가 더 커졌다.|!{c}: The unrest of {g} grew because it was ignored.|!{c}：放置したため{g}の騒ぎが大きくなった。|!{c}：因放任不管，{g}的骚乱扩大了。|!{c}：因放任不管，{g}的騷亂擴大了。|!{c}: La agitación de {g} creció por ignorarla.|!{c}: A agitação de {g} cresceu por ter sido ignorada.|!{c}: Die Unruhen der {g} wuchsen, weil sie ignoriert wurden.|!{c} : Les troubles de {g} ont grandi faute de réaction.|!{c}: Беспорядки {g} усилились из-за бездействия.|!{c}: Bất ổn của {g} lớn thêm vì bị bỏ mặc.|!{c}: Kerusuhan {g} membesar karena diabaikan.|!{c}: Görmezden gelinen {g} karışıklığı büyüdü.|!{c}: Niepokoje {g} narosły, bo je zignorowano.|!{c}: I disordini di {g} sono cresciuti perché ignorati.|!{c}: Заворушення {g} посилились через бездіяльність.|!{c}: ความวุ่นวายของ {g} ใหญ่ขึ้นเพราะถูกปล่อยไว้|!{c}: تفاقمت اضطرابات {g} لأنها أُهملت.|!{c}: अनदेखी करने से {g} की अशांति और बढ़ी।|!{c}: The unrest of {g} grew because it was ignored.|!{c}: The unrest of {g} grew because it was ignored.|!{c}: The unrest of {g} grew because it was ignored.|!{c}: The unrest of {g} grew because it was ignored.|!{c}: The unrest of {g} grew because it was ignored.|!{c}: The unrest of {g} grew because it was ignored.|!{c}: The unrest of {g} grew because it was ignored.',
    nomoney: '돈이 모자라 요구를 받아들일 수 없다.|Not enough money to meet their demands.|資金が足りず要求を受け入れられない。|资金不足，无法接受要求。|資金不足，無法接受要求。|No hay dinero para aceptar sus demandas.|Não há dinheiro para aceitar as exigências.|Nicht genug Geld für die Forderungen.|Pas assez d’argent pour accéder aux demandes.|Не хватает денег, чтобы принять требования.|Không đủ tiền để chấp nhận yêu cầu.|Uang tidak cukup untuk memenuhi tuntutan.|Talepleri kabul etmek için para yetmiyor.|Za mało pieniędzy, by spełnić żądania.|Non ci sono abbastanza soldi per accogliere le richieste.|Не вистачає грошей, щоб прийняти вимоги.|เงินไม่พอที่จะยอมรับข้อเรียกร้อง|لا يكفي المال لتلبية المطالب.|माँगें मानने के लिए पर्याप्त धन नहीं है।|Not enough money to meet their demands.|Not enough money to meet their demands.|Not enough money to meet their demands.|Not enough money to meet their demands.|Not enough money to meet their demands.|Not enough money to meet their demands.|Not enough money to meet their demands.',
    revolt: '!{c}: 반란 기운이 번져 병력 {n}명이 이탈했다.|!{c}: Rebellion is spreading and {n} soldiers deserted.|!{c}：反乱の気配が広がり兵{n}人が離脱した。|!{c}：叛乱气氛蔓延，{n}名士兵脱离。|!{c}：叛亂氣氛蔓延，{n}名士兵脫離。|!{c}: La rebelión se extiende y {n} soldados desertaron.|!{c}: A rebelião se espalha e {n} soldados desertaram.|!{c}: Die Rebellion breitet sich aus, {n} Soldaten desertierten.|!{c} : La rébellion gagne du terrain, {n} soldats ont déserté.|!{c}: Мятеж ширится, {n} солдат дезертировали.|!{c}: Phản loạn lan rộng, {n} binh lính đào ngũ.|!{c}: Pemberontakan meluas dan {n} prajurit membelot.|!{c}: İsyan yayılıyor, {n} asker firar etti.|!{c}: Bunt się szerzy, {n} żołnierzy zdezerterowało.|!{c}: La ribellione dilaga e {n} soldati hanno disertato.|!{c}: Заколот поширюється, {n} солдатів дезертирували.|!{c}: การกบฏลุกลาม ทหาร {n} นายแปรพักตร์|!{c}: يتفشى التمرد وفرّ {n} جنديا.|!{c}: विद्रोह की भावना फैलने से {n} सैनिक भाग गए।|!{c}: Rebellion is spreading and {n} soldiers deserted.|!{c}: Rebellion is spreading and {n} soldiers deserted.|!{c}: Rebellion is spreading and {n} soldiers deserted.|!{c}: Rebellion is spreading and {n} soldiers deserted.|!{c}: Rebellion is spreading and {n} soldiers deserted.|!{c}: Rebellion is spreading and {n} soldiers deserted.|!{c}: Rebellion is spreading and {n} soldiers deserted.',
    lost: '!{c}: 반란이 일어나 고을을 잃었다!|!{c}: A rebellion broke out and the town was lost!|!{c}：反乱が起き、町を失った！|!{c}：发生叛乱，城镇失守！|!{c}：發生叛亂，城鎮失守！|!{c}: ¡Estalló una rebelión y se perdió la ciudad!|!{c}: Estourou uma rebelião e a cidade foi perdida!|!{c}: Ein Aufstand brach aus und die Stadt ging verloren!|!{c} : Une rébellion a éclaté et la ville est perdue !|!{c}: Вспыхнул мятеж, город потерян!|!{c}: Phản loạn nổ ra và thị trấn đã mất!|!{c}: Pemberontakan pecah dan kota hilang!|!{c}: İsyan çıktı ve kasaba elden gitti!|!{c}: Wybuchł bunt i miasto zostało utracone!|!{c}: È scoppiata una ribellione e la città è perduta!|!{c}: Спалахнув заколот, місто втрачено!|!{c}: เกิดกบฏและเสียเมืองไป!|!{c}: اندلع تمرد وضاعت المدينة!|!{c}: विद्रोह हुआ और नगर हाथ से निकल गया!|!{c}: A rebellion broke out and the town was lost!|!{c}: A rebellion broke out and the town was lost!|!{c}: A rebellion broke out and the town was lost!|!{c}: A rebellion broke out and the town was lost!|!{c}: A rebellion broke out and the town was lost!|!{c}: A rebellion broke out and the town was lost!|!{c}: A rebellion broke out and the town was lost!',
    flee: '!{c}: 불만을 품은 {n}명이 고을을 떠났다.|!{c}: {n} discontented people left the town.|!{c}：不満を抱いた{n}人が町を去った。|!{c}：{n}名心怀不满的人离开了城镇。|!{c}：{n}名心懷不滿的人離開了城鎮。|!{c}: {n} personas descontentas abandonaron la ciudad.|!{c}: {n} pessoas descontentes deixaram a cidade.|!{c}: {n} Unzufriedene verließen die Stadt.|!{c} : {n} mécontents ont quitté la ville.|!{c}: {n} недовольных покинули город.|!{c}: {n} người bất mãn đã rời thị trấn.|!{c}: {n} orang yang kecewa meninggalkan kota.|!{c}: {n} hoşnutsuz kişi kasabayı terk etti.|!{c}: {n} niezadowolonych opuściło miasto.|!{c}: {n} persone scontente hanno lasciato la città.|!{c}: {n} невдоволених покинули місто.|!{c}: ผู้ไม่พอใจ {n} คนออกจากเมือง|!{c}: غادر {n} من الساخطين المدينة.|!{c}: असंतुष्ट {n} लोग नगर छोड़ गए।|!{c}: {n} discontented people left the town.|!{c}: {n} discontented people left the town.|!{c}: {n} discontented people left the town.|!{c}: {n} discontented people left the town.|!{c}: {n} discontented people left the town.|!{c}: {n} discontented people left the town.|!{c}: {n} discontented people left the town.',
    jangseung: '!{c}: 백성들이 안녕을 기원하며 마을 어귀에 장승을 세웠다. 위생 +3, 치안 +3|!{c}: The people raised a village guardian post for peace. Sanitation +3, security +3|!{c}：民が安寧を願い村の入り口に長丞を立てた。衛生+3、治安+3|!{c}：百姓祈求平安，在村口立起了长丞。卫生+3，治安+3|!{c}：百姓祈求平安，在村口立起了長丞。衛生+3，治安+3|!{c}: El pueblo erigió un tótem guardián por la paz. Higiene +3, seguridad +3|!{c}: O povo ergueu um totem guardião pela paz. Higiene +3, segurança +3|!{c}: Das Volk stellte einen Wächterpfahl für den Frieden auf. Hygiene +3, Sicherheit +3|!{c} : Le peuple a dressé un poteau gardien pour la paix. Hygiène +3, sécurité +3|!{c}: Люди поставили столб-хранитель ради мира. Гигиена +3, безопасность +3|!{c}: Dân làng dựng cột thần hộ mệnh cầu bình an. Vệ sinh +3, an ninh +3|!{c}: Warga mendirikan tiang penjaga demi kedamaian. Kebersihan +3, keamanan +3|!{c}: Halk barış için bir koruyucu direk dikti. Hijyen +3, güvenlik +3|!{c}: Mieszkańcy wznieśli słup stróżujący dla pokoju. Higiena +3, bezpieczeństwo +3|!{c}: Il popolo ha eretto un totem custode per la pace. Igiene +3, sicurezza +3|!{c}: Люди встановили стовп-охоронець заради миру. Гігієна +3, безпека +3|!{c}: ชาวบ้านตั้งเสาพิทักษ์เพื่อสันติ สุขอนามัย +3 ความมั่นคง +3|!{c}: أقام الناس عمود حراسة طلبا للسلام. النظافة +3 والأمن +3|!{c}: प्रजा ने शांति की कामना से गाँव के प्रवेश पर जांगसुंग रक्षक स्तंभ खड़ा किया। स्वच्छता +3, सुरक्षा +3|!{c}: The people raised a village guardian post for peace. Sanitation +3, security +3|!{c}: The people raised a village guardian post for peace. Sanitation +3, security +3|!{c}: The people raised a village guardian post for peace. Sanitation +3, security +3|!{c}: The people raised a village guardian post for peace. Sanitation +3, security +3|!{c}: The people raised a village guardian post for peace. Sanitation +3, security +3|!{c}: The people raised a village guardian post for peace. Sanitation +3, security +3|!{c}: The people raised a village guardian post for peace. Sanitation +3, security +3',
    songdeok: '!{c}: 백성들이 선정을 기려 송덕비를 세웠다. 민심 +5, 명성 +15|!{c}: The people raised a monument praising good rule. Morale +5, fame +15|!{c}：民が善政を称え頌徳碑を建てた。民心+5、名声+15|!{c}：百姓为颂扬善政立起了颂德碑。民心+5，名声+15|!{c}：百姓為頌揚善政立起了頌德碑。民心+5，名聲+15|!{c}: El pueblo erigió un monumento al buen gobierno. Moral +5, fama +15|!{c}: O povo ergueu um monumento ao bom governo. Moral +5, fama +15|!{c}: Das Volk errichtete ein Denkmal für die gute Herrschaft. Stimmung +5, Ruhm +15|!{c} : Le peuple a érigé un monument au bon gouvernement. Moral +5, renommée +15|!{c}: Люди воздвигли памятник доброму правлению. Настроение +5, слава +15|!{c}: Dân dựng bia ca ngợi chính sự tốt. Lòng dân +5, danh tiếng +15|!{c}: Rakyat mendirikan tugu pujian atas pemerintahan baik. Semangat +5, ketenaran +15|!{c}: Halk iyi yönetimi öven bir anıt dikti. Moral +5, ün +15|!{c}: Mieszkańcy wznieśli pomnik dobrych rządów. Nastroje +5, sława +15|!{c}: Il popolo ha eretto un monumento al buon governo. Morale +5, fama +15|!{c}: Люди звели пам\'ятник доброму правлінню. Настрої +5, слава +15|!{c}: ชาวบ้านสร้างอนุสาวรีย์สรรเสริญการปกครองที่ดี ขวัญ +5 ชื่อเสียง +15|!{c}: أقام الناس نصبا تكريما للحكم الرشيد. المعنويات +5 والسمعة +15|!{c}: प्रजा ने सुशासन के सम्मान में प्रशस्ति-स्तंभ खड़ा किया। जनभावना +5, प्रतिष्ठा +15|!{c}: The people raised a monument praising good rule. Morale +5, fame +15|!{c}: The people raised a monument praising good rule. Morale +5, fame +15|!{c}: The people raised a monument praising good rule. Morale +5, fame +15|!{c}: The people raised a monument praising good rule. Morale +5, fame +15|!{c}: The people raised a monument praising good rule. Morale +5, fame +15|!{c}: The people raised a monument praising good rule. Morale +5, fame +15|!{c}: The people raised a monument praising good rule. Morale +5, fame +15',
    statue: '!{c}: 광장에 위대한 치적을 기리는 청동상이 세워졌다. 민심 +8, 상업 +5, 명성 +30|!{c}: A bronze statue honoring great deeds was raised in the square. Morale +8, commerce +5, fame +30|!{c}：広場に偉大な治績を称える銅像が建った。民心+8、商業+5、名声+30|!{c}：广场上立起了纪念伟大政绩的铜像。民心+8，商业+5，名声+30|!{c}：廣場上立起了紀念偉大政績的銅像。民心+8，商業+5，名聲+30|!{c}: Se alzó en la plaza una estatua de bronce que honra grandes obras. Moral +8, comercio +5, fama +30|!{c}: Uma estátua de bronze em honra de grandes feitos foi erguida na praça. Moral +8, comércio +5, fama +30|!{c}: Auf dem Platz wurde eine Bronzestatue für große Taten errichtet. Stimmung +8, Handel +5, Ruhm +30|!{c} : Une statue de bronze célébrant de grands exploits a été dressée sur la place. Moral +8, commerce +5, renommée +30|!{c}: На площади воздвигли бронзовую статую в честь великих дел. Настроение +8, торговля +5, слава +30|!{c}: Tượng đồng tôn vinh công trạng lớn được dựng ở quảng trường. Lòng dân +8, thương mại +5, danh tiếng +30|!{c}: Patung perunggu penghormatan jasa besar didirikan di alun-alun. Semangat +8, perdagangan +5, ketenaran +30|!{c}: Meydana büyük başarıları anan bir bronz heykel dikildi. Moral +8, ticaret +5, ün +30|!{c}: Na placu stanął brązowy posąg ku czci wielkich czynów. Nastroje +8, handel +5, sława +30|!{c}: In piazza è stata eretta una statua di bronzo in onore delle grandi opere. Morale +8, commercio +5, fama +30|!{c}: На площі звели бронзову статую на честь великих справ. Настрої +8, торгівля +5, слава +30|!{c}: มีการตั้งรูปปั้นสัมฤทธิ์เชิดชูผลงานยิ่งใหญ่ที่ลานกลางเมือง ขวัญ +8 การค้า +5 ชื่อเสียง +30|!{c}: أُقيم في الساحة تمثال برونزي تكريما للإنجازات العظيمة. المعنويات +8 والتجارة +5 والسمعة +30|!{c}: महान उपलब्धियों के सम्मान में चौक में कांस्य प्रतिमा स्थापित हुई। जनभावना +8, वाणिज्य +5, प्रतिष्ठा +30|!{c}: A bronze statue honoring great deeds was raised in the square. Morale +8, commerce +5, fame +30|!{c}: A bronze statue honoring great deeds was raised in the square. Morale +8, commerce +5, fame +30|!{c}: A bronze statue honoring great deeds was raised in the square. Morale +8, commerce +5, fame +30|!{c}: A bronze statue honoring great deeds was raised in the square. Morale +8, commerce +5, fame +30|!{c}: A bronze statue honoring great deeds was raised in the square. Morale +8, commerce +5, fame +30|!{c}: A bronze statue honoring great deeds was raised in the square. Morale +8, commerce +5, fame +30|!{c}: A bronze statue honoring great deeds was raised in the square. Morale +8, commerce +5, fame +30',
    gift: '{c}: 백성들이 태평성대를 기뻐하며 의연금 {m}냥을 바쳤다.|{c}: The people, glad of peaceful times, donated {m} coins.|{c}：民が太平を喜び義援金{m}両を納めた。|{c}：百姓欢庆太平盛世，捐献了{m}两。|{c}：百姓歡慶太平盛世，捐獻了{m}兩。|{c}: El pueblo, feliz con la paz, donó {m} monedas.|{c}: O povo, feliz com a paz, doou {m} moedas.|{c}: Das Volk freute sich über den Frieden und spendete {m} Münzen.|{c} : Heureux de la paix, le peuple a donné {m} pièces.|{c}: Народ, радуясь мирным временам, пожертвовал {m} монет.|{c}: Dân chúng vui mừng vì thái bình và quyên góp {m} đồng.|{c}: Rakyat bergembira atas masa damai dan menyumbang {m} koin.|{c}: Halk barışa sevinip {m} sikke bağışladı.|{c}: Mieszkańcy, radując się pokojem, ofiarowali {m} monet.|{c}: Il popolo, lieto della pace, ha donato {m} monete.|{c}: Народ, радіючи мирним часам, пожертвував {m} монет.|{c}: ชาวเมืองยินดีกับความสงบสุขและบริจาค {m} เหรียญ|{c}: تبرع الناس بـ {m} عملة فرحا بأيام السلام.|{c}: शांति और समृद्धि से प्रसन्न प्रजा ने {m} न्यांग का दान दिया।|{c}: The people, glad of peaceful times, donated {m} coins.|{c}: The people, glad of peaceful times, donated {m} coins.|{c}: The people, glad of peaceful times, donated {m} coins.|{c}: The people, glad of peaceful times, donated {m} coins.|{c}: The people, glad of peaceful times, donated {m} coins.|{c}: The people, glad of peaceful times, donated {m} coins.|{c}: The people, glad of peaceful times, donated {m} coins.',

    f_tax: '세금·재정|Taxes and finance|税と財政|税赋与财政|稅賦與財政|Impuestos y finanzas|Impostos e finanças|Steuern und Finanzen|Impôts et finances|Налоги и финансы|Thuế và tài chính|Pajak dan keuangan|Vergi ve maliye|Podatki i finanse|Tasse e finanze|Податки і фінанси|ภาษีและการคลัง|الضرائب والمالية|कर·वित्त|Taxes and finance|Taxes and finance|Taxes and finance|Taxes and finance|Taxes and finance|Taxes and finance|Taxes and finance',
    f_agri: '농업·구휼|Farming and relief|農業と救恤|农业与赈济|農業與賑濟|Agro y socorro|Lavoura e socorro|Landwirtschaft und Hilfe|Agriculture et secours|Земледелие и помощь|Nông nghiệp và cứu tế|Pertanian dan bantuan|Tarım ve yardım|Rolnictwo i pomoc|Agricoltura e soccorso|Землеробство і допомога|เกษตรและการช่วยเหลือ|الزراعة والإغاثة|कृषि·राहत|Farming and relief|Farming and relief|Farming and relief|Farming and relief|Farming and relief|Farming and relief|Farming and relief',
    f_biz: '상업·교역|Commerce and trade|商業と交易|商业与贸易|商業與貿易|Comercio y tráfico|Comércio e trocas|Handel und Verkehr|Commerce et échanges|Торговля и обмен|Thương mại và giao thương|Dagang dan perniagaan|Ticaret ve alışveriş|Handel i wymiana|Commercio e scambi|Торгівля й обмін|การค้าและการแลกเปลี่ยน|التجارة والتبادل|वाणिज्य·व्यापार|Commerce and trade|Commerce and trade|Commerce and trade|Commerce and trade|Commerce and trade|Commerce and trade|Commerce and trade',
    f_learn: '학문·종교|Learning and faith|学問と宗教|学问与宗教|學問與宗教|Saber y fe|Saber e fé|Gelehrsamkeit und Glaube|Savoir et foi|Наука и вера|Học vấn và tín ngưỡng|Ilmu dan keyakinan|İlim ve inanç|Nauka i wiara|Sapere e fede|Наука і віра|การศึกษาและศาสนา|العلم والدين|विद्या·धर्म|Learning and faith|Learning and faith|Learning and faith|Learning and faith|Learning and faith|Learning and faith|Learning and faith',
    f_mil: '군사·치안|Army and order|軍事と治安|军事与治安|軍事與治安|Ejército y orden|Exército e ordem|Heer und Ordnung|Armée et ordre|Армия и порядок|Quân sự và trị an|Militer dan ketertiban|Ordu ve düzen|Wojsko i porządek|Esercito e ordine|Армія і порядок|ทหารและความสงบ|الجيش والنظام|सेना·क़ानून-व्यवस्था|Army and order|Army and order|Army and order|Army and order|Army and order|Army and order|Army and order',
    f_soc: '신분·사회|Rank and society|身分と社会|身份与社会|身份與社會|Rango y sociedad|Posição e sociedade|Stand und Gesellschaft|Rang et société|Сословия и общество|Thân phận và xã hội|Kedudukan dan masyarakat|Sınıf ve toplum|Stan i społeczeństwo|Rango e società|Стани і суспільство|ฐานะและสังคม|المنزلة والمجتمع|सामाजिक पद·समाज|Rank and society|Rank and society|Rank and society|Rank and society|Rank and society|Rank and society|Rank and society',
    pol_title: '조정 정책 · 왕정 칙령|Court policies and royal decrees|朝廷の政策・王の勅令|朝廷政策与王命|朝廷政策與王命|Políticas de la corte y decretos|Políticas da corte e decretos|Hofpolitik und königliche Erlasse|Politiques de la cour et édits|Политика двора и указы|Chính sách triều đình và chiếu chỉ|Kebijakan istana dan titah|Saray politikaları ve fermanlar|Polityka dworu i dekrety|Politiche di corte e decreti|Політика двору й укази|นโยบายราชสำนักและพระราชโองการ|سياسات البلاط والمراسيم|दरबारी नीतियाँ · राजकीय आदेश|Court policies and royal decrees|Court policies and royal decrees|Court policies and royal decrees|Court policies and royal decrees|Court policies and royal decrees|Court policies and royal decrees|Court policies and royal decrees',
    pol_active: '시행 중 {n}개 · 월 재정 {m}|Active: {n} · monthly budget {m}|施行中 {n}件 · 月の財政 {m}|实施中 {n}项 · 月财政 {m}|實施中 {n}項 · 月財政 {m}|Vigentes: {n} · balance mensual {m}|Em vigor: {n} · saldo mensal {m}|In Kraft: {n} · Monatsbilanz {m}|En vigueur : {n} · solde mensuel {m}|Действует: {n} · баланс за месяц {m}|Đang áp dụng: {n} · cân đối tháng {m}|Berlaku: {n} · saldo bulanan {m}|Yürürlükte: {n} · aylık bakiye {m}|Obowiązuje: {n} · bilans miesięczny {m}|In vigore: {n} · saldo mensile {m}|Діє: {n} · місячний баланс {m}|ใช้อยู่ {n} ข้อ · งบรายเดือน {m}|السارية: {n} · الرصيد الشهري {m}|लागू {n} · मासिक वित्त {m}|Active: {n} · monthly budget {m}|Active: {n} · monthly budget {m}|Active: {n} · monthly budget {m}|Active: {n} · monthly budget {m}|Active: {n} · monthly budget {m}|Active: {n} · monthly budget {m}|Active: {n} · monthly budget {m}',
    enact: '시행|Enact|施行|实施|實施|Decretar|Decretar|Erlassen|Promulguer|Ввести|Ban hành|Berlakukan|Yürürlüğe koy|Wprowadź|Promulgare|Запровадити|ประกาศใช้|إقرار|लागू करें|Enact|Enact|Enact|Enact|Enact|Enact|Enact',
    repeal: '폐지|Repeal|廃止|废止|廢止|Derogar|Revogar|Aufheben|Abroger|Отменить|Bãi bỏ|Cabut|Kaldır|Uchyl|Abrogare|Скасувати|ยกเลิก|إلغاء|रद्द करें|Repeal|Repeal|Repeal|Repeal|Repeal|Repeal|Repeal',
    on_now: '시행 중|In force|施行中|实施中|實施中|Vigente|Em vigor|In Kraft|En vigueur|Действует|Đang áp dụng|Berlaku|Yürürlükte|Obowiązuje|In vigore|Діє|ใช้อยู่|ساري|लागू है|In force|In force|In force|In force|In force|In force|In force',
    free: '무료|Free|無料|免费|免費|Gratis|Grátis|Kostenlos|Gratuit|Бесплатно|Miễn phí|Gratis|Ücretsiz|Bezpłatnie|Gratis|Безкоштовно|ฟรี|مجاني|निःशुल्क|Free|Free|Free|Free|Free|Free|Free',
    w_merchant: '상인|merchants|商人|商人|商人|mercaderes|comerciantes|Händler|marchands|купцы|thương nhân|pedagang|tüccarlar|kupcy|mercanti|купці|พ่อค้า|التجار|व्यापारी|merchants|merchants|merchants|merchants|merchants|merchants|merchants',
    w_scholar: '유생|scholars|儒生|儒生|儒生|letrados|letrados|Gelehrte|lettrés|книжники|nho sinh|cendekiawan|âlimler|uczeni|letterati|книжники|นักปราชญ์|العلماء|कन्फ़्यूशी विद्वान|scholars|scholars|scholars|scholars|scholars|scholars|scholars',
    w_soldier: '군인|soldiers|軍人|军人|軍人|soldados|soldados|Soldaten|soldats|солдаты|binh lính|prajurit|askerler|żołnierze|soldati|солдати|ทหาร|الجنود|सैनिक|soldiers|soldiers|soldiers|soldiers|soldiers|soldiers|soldiers',
    w_corrupt: '빼돌리기|Embezzlement|横領|贪污|貪污|Malversación|Desvio de verba|Veruntreuung|Détournement|Хищения|Biển thủ|Penggelapan|Zimmet|Defraudacje|Appropriazione|Розкрадання|การยักยอก|الاختلاس|गबन|Embezzlement|Embezzlement|Embezzlement|Embezzlement|Embezzlement|Embezzlement|Embezzlement',
    w_impeach: '탄핵 상소|Impeachment petitions|弾劾の上疏|弹劾上疏|彈劾上疏|Memoriales de destitución|Petições de impeachment|Amtsenthebungsgesuche|Requêtes de destitution|Челобитные об импичменте|Thượng sớ đàn hặc|Petisi pemakzulan|Azil dilekçeleri|Petycje o impeachment|Petizioni di impeachment|Клопотання про імпічмент|ฎีกาถอดถอน|عرائض العزل|महाभियोग के निवेदन|Impeachment petitions|Impeachment petitions|Impeachment petitions|Impeachment petitions|Impeachment petitions|Impeachment petitions|Impeachment petitions',
    crack: '{c}: 천주교 신자를 붙잡아 다스렸다는 소문이 돈다.|{c}: Word spreads that Catholic believers were rounded up and punished.|{c}：天主教徒が捕らえられ処罰されたという噂が広がる。|{c}：传闻天主教信徒被抓捕处置。|{c}：傳聞天主教信徒被抓捕處置。|{c}: Corre el rumor de que se detuvo y castigó a creyentes católicos.|{c}: Corre o boato de que fiéis católicos foram presos e punidos.|{c}: Es heißt, katholische Gläubige seien festgenommen und bestraft worden.|{c} : La rumeur court que des fidèles catholiques ont été arrêtés et punis.|{c}: Ходят слухи, что католиков задержали и наказали.|{c}: Tin đồn các tín đồ Thiên Chúa giáo bị bắt và trừng phạt.|{c}: Beredar kabar penganut Katolik ditangkap dan dihukum.|{c}: Katolik inananların yakalanıp cezalandırıldığı söyleniyor.|{c}: Krążą słuchy, że katolików schwytano i ukarano.|{c}: Corre voce che dei fedeli cattolici siano stati arrestati e puniti.|{c}: Ходять чутки, що католиків затримали й покарали.|{c}: มีข่าวลือว่าชาวคาทอลิกถูกจับและลงโทษ|{c}: تنتشر شائعات عن القبض على الكاثوليك ومعاقبتهم.|{c}: ख़बर है कि कैथोलिक श्रद्धालुओं को पकड़कर दंड दिया गया।|{c}: Word spreads that Catholic believers were rounded up and punished.|{c}: Word spreads that Catholic believers were rounded up and punished.|{c}: Word spreads that Catholic believers were rounded up and punished.|{c}: Word spreads that Catholic believers were rounded up and punished.|{c}: Word spreads that Catholic believers were rounded up and punished.|{c}: Word spreads that Catholic believers were rounded up and punished.|{c}: Word spreads that Catholic believers were rounded up and punished.',
    p_hwangok: '환곡 탕감|Grain-loan amnesty|還穀の免除|免除还谷|免除還穀|Condonar préstamos de grano|Perdoar empréstimos de grãos|Getreidedarlehen erlassen|Remise des prêts de grain|Списание зерновых ссуд|Xóa nợ thóc cho vay|Penghapusan utang gabah|Tahıl borçlarını silme|Umorzenie pożyczek zbożowych|Condono dei prestiti di grano|Списання зернових позик|ยกหนี้เมล็ดข้าว|إسقاط قروض الحبوب|अनाज ऋण माफ़ी|Grain-loan amnesty|Grain-loan amnesty|Grain-loan amnesty|Grain-loan amnesty|Grain-loan amnesty|Grain-loan amnesty|Grain-loan amnesty',
    p_amhaeng: '암행어사 상시 파견|Standing secret inspectors|暗行御史の常時派遣|常设暗行御史|常設暗行御史|Inspectores secretos permanentes|Inspetores secretos permanentes|Ständige Geheiminspektoren|Inspecteurs secrets permanents|Постоянные тайные ревизоры|Thường trực ám hành ngự sử|Inspektur rahasia tetap|Sürekli gizli müfettişler|Stali tajni inspektorzy|Ispettori segreti permanenti|Постійні таємні ревізори|ส่งผู้ตรวจการลับประจำ|مفتشون سريون دائمون|गुप्त राजनिरीक्षकों की नियमित तैनाती|Standing secret inspectors|Standing secret inspectors|Standing secret inspectors|Standing secret inspectors|Standing secret inspectors|Standing secret inspectors|Standing secret inspectors',
    p_bangnap: '방납 금지|Ban tribute brokering|防納の禁止|禁止防纳|禁止防納|Prohibir la intermediación del tributo|Proibir a intermediação do tributo|Tributvermittlung verbieten|Interdire le courtage du tribut|Запрет посредничества в дани|Cấm môi giới cống phẩm|Larang calo upeti|Haraç aracılığını yasakla|Zakaz pośrednictwa w daninie|Vietare l’intermediazione del tributo|Заборона посередництва у данині|ห้ามนายหน้าบรรณาการ|حظر وساطة الجزية|कर-भेंट की दलाली पर रोक|Ban tribute brokering|Ban tribute brokering|Ban tribute brokering|Ban tribute brokering|Ban tribute brokering|Ban tribute brokering|Ban tribute brokering',
    p_nobi: '노비 추쇄 완화|Ease the hunt for runaway bondsmen|奴婢の追捕の緩和|放宽追捕逃奴|放寬追捕逃奴|Aliviar la caza de siervos fugados|Aliviar a caça aos servos fugidos|Verfolgung entlaufener Hörigen lockern|Assouplir la chasse aux serfs fugitifs|Смягчить розыск беглых холопов|Nới lỏng truy bắt nô tỳ bỏ trốn|Longgarkan pengejaran budak kabur|Kaçak kölelerin takibini gevşet|Złagodzić pościg za zbiegłymi poddanymi|Allentare la caccia ai servi fuggiti|Пом’якшити розшук біглих холопів|ผ่อนปรนการตามจับทาสหนี|تخفيف ملاحقة العبيد الهاربين|भागे हुए बंधुआ सेवकों की खोज में ढील|Ease the hunt for runaway bondsmen|Ease the hunt for runaway bondsmen|Ease the hunt for runaway bondsmen|Ease the hunt for runaway bondsmen|Ease the hunt for runaway bondsmen|Ease the hunt for runaway bondsmen|Ease the hunt for runaway bondsmen',
    p_seoeol: '서얼 허통|Open office to secondary-line sons|庶孼の許通|准许庶孽仕进|准許庶孽仕進|Abrir cargos a hijos de concubinas|Abrir cargos aos filhos de concubinas|Ämter für Nebenlinien-Söhne öffnen|Ouvrir les charges aux fils de concubines|Открыть службу сыновьям от наложниц|Cho phép con thứ làm quan|Buka jabatan untuk anak selir|Cariyeden doğan oğullara görev aç|Otworzyć urzędy synom z nieprawego łoża|Aprire le cariche ai figli di concubine|Відкрити посади синам від наложниць|เปิดทางรับราชการให้บุตรอนุ|فتح المناصب لأبناء الجواري|उपपत्नी के पुत्रों के लिए सरकारी पद खोलना|Open office to secondary-line sons|Open office to secondary-line sons|Open office to secondary-line sons|Open office to secondary-line sons|Open office to secondary-line sons|Open office to secondary-line sons|Open office to secondary-line sons',
    p_hyangyak: '향약 실시|Village covenants|郷約の実施|实施乡约|實施鄉約|Pactos de aldea|Pactos de aldeia|Dorfordnung einführen|Chartes de village|Сельские уставы|Thực thi hương ước|Terapkan perjanjian desa|Köy sözleşmeleri|Wiejskie umowy samorządowe|Patti di villaggio|Сільські статути|ใช้กติกาหมู่บ้าน|ميثاق القرية|ग्राम आचार-संहिता लागू करना|Village covenants|Village covenants|Village covenants|Village covenants|Village covenants|Village covenants|Village covenants',
    p_sangpyeong: '상평창 운영|Price-stabilizing granaries|常平倉の運営|运营常平仓|運營常平倉|Graneros estabilizadores de precios|Celeiros estabilizadores de preços|Preisstabilisierende Kornspeicher|Greniers régulateurs|Хлебные склады для стабилизации цен|Vận hành kho bình ổn giá|Lumbung penstabil harga|Fiyat dengeleyen ambarlar|Spichlerze stabilizujące ceny|Granai stabilizzatori dei prezzi|Склади для стабілізації цін|ยุ้งฉางพยุงราคา|مخازن استقرار الأسعار|मूल्य स्थिर रखने वाले अन्नागार|Price-stabilizing granaries|Price-stabilizing granaries|Price-stabilizing granaries|Price-stabilizing granaries|Price-stabilizing granaries|Price-stabilizing granaries|Price-stabilizing granaries',
    p_cheonju_ban: '천주교 금지|Ban Catholicism|天主教の禁止|禁止天主教|禁止天主教|Prohibir el catolicismo|Proibir o catolicismo|Katholizismus verbieten|Interdire le catholicisme|Запретить католицизм|Cấm Thiên Chúa giáo|Larang Katolik|Katolikliği yasakla|Zakaz katolicyzmu|Vietare il cattolicesimo|Заборонити католицизм|ห้ามนิกายคาทอลิก|حظر الكاثوليكية|कैथोलिक धर्म पर प्रतिबंध|Ban Catholicism|Ban Catholicism|Ban Catholicism|Ban Catholicism|Ban Catholicism|Ban Catholicism|Ban Catholicism',
    p_cheonju_ok: '천주교 허용|Allow Catholicism|天主教の許容|允许天主教|允許天主教|Permitir el catolicismo|Permitir o catolicismo|Katholizismus erlauben|Autoriser le catholicisme|Разрешить католицизм|Cho phép Thiên Chúa giáo|Izinkan Katolik|Katolikliğe izin ver|Zezwolić na katolicyzm|Consentire il cattolicesimo|Дозволити католицизм|อนุญาตนิกายคาทอลิก|السماح بالكاثوليكية|कैथोलिक धर्म की अनुमति|Allow Catholicism|Allow Catholicism|Allow Catholicism|Allow Catholicism|Allow Catholicism|Allow Catholicism|Allow Catholicism',
    w_agri: '농업|Agriculture|農業|农业|農業|Agricultura|Agricultura|Landwirtschaft|Agriculture|Земледелие|Nông nghiệp|Pertanian|Tarım|Rolnictwo|Agricoltura|Землеробство|เกษตร|الزراعة|कृषि|Agriculture|Agriculture|Agriculture|Agriculture|Agriculture|Agriculture|Agriculture',
    w_biz: '상업|Commerce|商業|商业|商業|Comercio|Comércio|Handel|Commerce|Торговля|Thương mại|Perdagangan|Ticaret|Handel|Commercio|Торгівля|การค้า|التجارة|वाणिज्य|Commerce|Commerce|Commerce|Commerce|Commerce|Commerce|Commerce',
    w_safe: '치안|Security|治安|治安|治安|Seguridad|Segurança|Sicherheit|Sécurité|Безопасность|An ninh|Keamanan|Güvenlik|Bezpieczeństwo|Sicurezza|Безпека|ความมั่นคง|الأمن|सुरक्षा|Security|Security|Security|Security|Security|Security|Security',
    w_order: '질서|Order|秩序|秩序|秩序|Orden|Ordem|Ordnung|Ordre|Порядок|Trật tự|Ketertiban|Düzen|Porządek|Ordine|Порядок|ความสงบ|النظام|व्यवस्था|Order|Order|Order|Order|Order|Order|Order',
    w_edu: '교육|Education|教育|教育|教育|Educación|Educação|Bildung|Éducation|Образование|Giáo dục|Pendidikan|Eğitim|Edukacja|Istruzione|Освіта|การศึกษา|التعليم|शिक्षा|Education|Education|Education|Education|Education|Education|Education',
    w_hope: '희망|Hope|希望|希望|希望|Esperanza|Esperança|Hoffnung|Espoir|Надежда|Hy vọng|Harapan|Umut|Nadzieja|Speranza|Надія|ความหวัง|الأمل|आशा|Hope|Hope|Hope|Hope|Hope|Hope|Hope',
    w_fear: '공포|Fear|恐怖|恐惧|恐懼|Miedo|Medo|Furcht|Peur|Страх|Sợ hãi|Ketakutan|Korku|Strach|Paura|Страх|ความกลัว|الخوف|भय|Fear|Fear|Fear|Fear|Fear|Fear|Fear',
    w_tax: '세수|Tax revenue|税収|税收|稅收|Ingresos fiscales|Receita fiscal|Steuern|Recettes fiscales|Налоги|Thuế thu|Pajak|Vergi geliri|Podatki|Entrate fiscali|Податки|รายได้ภาษี|الضرائب|कर आय|Tax revenue|Tax revenue|Tax revenue|Tax revenue|Tax revenue|Tax revenue|Tax revenue',
    w_flee: '이탈|Flight|流出|外流|外流|Fuga|Fuga|Abwanderung|Exode|Бегство|Bỏ đi|Eksodus|Göç|Ucieczka|Fuga|Втеча|การอพยพ|هجرة|पलायन|Flight|Flight|Flight|Flight|Flight|Flight|Flight',
    w_famine: '기아 손실|Famine losses|飢餓の損失|饥荒损失|飢荒損失|Pérdidas por hambruna|Perdas por fome|Hungerverluste|Pertes par famine|Потери от голода|Thiệt hại do đói|Kerugian kelaparan|Kıtlık kaybı|Straty z głodu|Perdite per carestia|Втрати від голоду|ความเสียหายจากความอดอยาก|خسائر المجاعة|भुखमरी से हानि|Famine losses|Famine losses|Famine losses|Famine losses|Famine losses|Famine losses|Famine losses',
    w_army: '군 유지비|Army upkeep|軍の維持費|军费|軍費|Coste del ejército|Custo do exército|Heeresunterhalt|Coût de l’armée|Расходы на армию|Chi phí quân đội|Biaya tentara|Ordu gideri|Koszt armii|Costo dell’esercito|Витрати на армію|ค่ากองทัพ|تكلفة الجيش|सेना का रखरखाव|Army upkeep|Army upkeep|Army upkeep|Army upkeep|Army upkeep|Army upkeep|Army upkeep',
    w_strike: '파업|Strikes|ストライキ|罢工|罷工|Huelgas|Greves|Streiks|Grèves|Забастовки|Đình công|Mogok|Grevler|Strajki|Scioperi|Страйки|การหยุดงาน|الإضرابات|हड़ताल|Strikes|Strikes|Strikes|Strikes|Strikes|Strikes|Strikes',
    w_petition: '유생 상소|Scholar petitions|儒生の上疏|儒生上疏|儒生上疏|Memoriales de letrados|Petições dos letrados|Petitionen der Gelehrten|Requêtes des lettrés|Челобитные книжников|Thượng sớ nho sinh|Petisi cendekiawan|Âlim dilekçeleri|Petycje uczonych|Petizioni dei letterati|Клопотання книжників|ฎีกานักปราชญ์|عرائض العلماء|विद्वानों के निवेदन|Scholar petitions|Scholar petitions|Scholar petitions|Scholar petitions|Scholar petitions|Scholar petitions|Scholar petitions',
    w_adopt: '보급|spread|普及|普及|普及|adopción|adoção|Verbreitung|diffusion|распространение|phổ cập|penyebaran|yaygınlık|upowszechnienie|diffusione|поширення|การแพร่หลาย|الانتشار|प्रसार|spread|spread|spread|spread|spread|spread|spread',
    w_none: '없음|none|なし|无|無|ninguna|nenhuma|keine|aucune|нет|không|tidak ada|yok|brak|nessuna|немає|ไม่มี|لا شيء|कोई नहीं|none|none|none|none|none|none|none',
    w_mo: '/월|/mo|/月|/月|/月|/mes|/mês|/Mon.|/mois|/мес.|/tháng|/bln|/ay|/mies.|/mese|/міс.|/เดือน|/شهر|/माह|/mo|/mo|/mo|/mo|/mo|/mo|/mo',
    w_farmer: '농민|farmers|農民|农民|農民|campesinos|camponeses|Bauern|paysans|крестьяне|nông dân|petani|köylüler|chłopi|contadini|селяни|ชาวนา|الفلاحون|किसान|farmers|farmers|farmers|farmers|farmers|farmers|farmers',
    w_worker: '장인|artisans|職人|工匠|工匠|artesanos|artesãos|Handwerker|artisans|ремесленники|thợ thủ công|pengrajin|zanaatkârlar|rzemieślnicy|artigiani|ремісники|ช่างฝีมือ|الحرفيون|कारीगर|artisans|artisans|artisans|artisans|artisans|artisans|artisans',
    w_unemp: '빈민|the poor|貧民|贫民|貧民|los pobres|os pobres|Arme|pauvres|беднота|dân nghèo|kaum miskin|yoksullar|biedota|i poveri|бідняки|คนจน|الفقراء|निर्धन|the poor|the poor|the poor|the poor|the poor|the poor|the poor'
  };
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : (typeof LANG === 'string' && LANG ? LANG : 'ko'); } catch (e) { return 'ko'; } };   // 1210: 언어판(lang() 없음)은 LANG 으로
  const IDX = () => { const i = LANGS.indexOf(lang0()); return i < 0 ? 1 : i; };
  function L(k, o) {
    const row = TX[k]; if (!row) return k;
    const a = row.split('|'); let s = a[IDX()] || a[1] || a[0];
    if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]);
    return s;
  }
  /* ---------- 도우미 ---------- */
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(v)));
  const cf = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const mine = () => (G && G.cities ? Object.values(G.cities).filter(c => c.owner === 'player') : []);
  const pols = () => (G && Array.isArray(G.policies) ? G.policies : []);
  const on = id => pols().indexOf(id) >= 0;
  const fm = n => Math.round(n).toLocaleString('en-US');
  const news = s => { try { if (G && G.news) G.news.push(s); } catch (e) { } };
  const hopeAdd = v => { try { if (typeof addHope === 'function') addHope(v); else if (G.p) G.p.hope = Math.max(0, (G.p.hope || 0) + v); } catch (e) { } };
  const fearAdd = v => { try { if (typeof addFear === 'function') addFear(v); else if (G.p) G.p.fear = Math.max(0, (G.p.fear || 0) + v); } catch (e) { } };
  const rnd = () => Math.random();
  function polMod(g) { let s = 0; for (const id of pols()) { const p = PREF[id]; if (p && p[g]) s += p[g]; } return s; }
  function effMul(kind, g) { let m = 1; for (const id of pols()) { const e = EFF[id]; if (e && e[kind] && (g == null ? true : e[kind][g] != null)) m *= (g == null ? e[kind] : e[kind][g]); } return m; }
  const CP = () => (window.__CP1130 && window.__CP1130.calc) || null;
  const ensure = c => { if (!c._pol) c._pol = { rumor: {}, unrest: {} }; if (c.unrest == null) c.unrest = 0; return c._pol; };
  /* ---------- A. 계층 만족도 ---------- */
  const NEED_OFFSET = 0;                              // 5대 욕구 평균에 더하는 값(밸런스 조정용)
  const VIP_SCALE = 0.35;                             // 대표 인물 영향 축소(기존 ×1 은 한 계층이 -48 까지 떨어짐)
  function needs(c, st) {                             // 5대 욕구. 인구 척도: 일자리·주택 표가 인구 5만 안팎 기준이라 실제 인구를 √POPK 로 줄여 비교
    const pop = st.pop, popE = pop / Math.sqrt(typeof POPK === 'number' ? POPK : 30), wfE = popE * 0.65;
    const emp = Math.min(wfE, st.jobs), unempRate = wfE > 0 ? (wfE - emp) / wfE : 0;
    const houseCap = st.satHouse >= 100 ? popE * 2 : st.satHouse / 75 * pop;
    return { food: st.satFood, house: cl(houseCap / popE * 75), job: cl((1 - unempRate) * 100), fun: st.satFun, safe: st.satSafe, unempRate };
  }
  function vipBonus(c) {
    const b = { farmer: 0, worker: 0, merchant: 0, scholar: 0, soldier: 0, unemp: 0 };
    for (const v of (c.t5_vip || [])) { if (v.status === 'bribed') b[v.group] += v.infl * 3 * VIP_SCALE; else if (v.status === 'active' && v.loy < 35) b[v.group] -= v.infl * 2 * VIP_SCALE; }
    return b;
  }
  function target(c) {
    const f = CP(); if (!f) return null;
    const st = f(c, true), nd = needs(c, st), base = (nd.food + nd.house + nd.job + nd.fun + nd.safe) / 5 + NEED_OFFSET;
    const mon = c.monuments ? c.monuments.length * 4 : 0, vip = vipBonus(c), mod = c.t5_mod || {};
    const oldUn = (st.rows.find(r => r.k === 'unemp') || { cnt: 0 }).cnt, others = Math.max(1, st.pop - oldUn);
    const newUn = Math.round(st.pop * 0.65 * nd.unempRate);
    const rows = st.rows.map(r => {
      let sup = base + polMod(r.k) + (mod[r.k] || 0) + (vip[r.k] || 0) + mon + (window.Wealth1209 && window.Wealth1209.satMod ? window.Wealth1209.satMod(c, r.k) : 0) + (window.Well1211 ? window.Well1211.satMod(c, r.k) : 0);   // 설계봇1 1211 우물 +1×개수(최대 +3) · 설계8c 전국민 재산: 굶는 몫·빚·소작 쏠림이 클 때만 −25~+3
      if (r.k === 'unemp') sup -= 18;
      if (r.k === 'scholar') sup += ((c.edu || 40) - 50) * 0.35;
      if (r.k === 'merchant') sup += ((c.biz || 40) - 50) * 0.35;
      if (r.k === 'farmer') sup += ((c.agri || 40) - 50) * 0.35;
      const cnt = r.k === 'unemp' ? newUn : Math.round(r.cnt * (st.pop - newUn) / others);
      return { k: r.k, cnt, sup: cl(sup) };
    });
    return { rows, pop: st.pop, needs: nd, base };
  }
  function approvalOf(c, rows) {
    const s = c.sat; if (!s) return 50; let tot = 0, w = 0;
    for (const r of rows) { tot += (s[r.k] != null ? s[r.k] : r.sup) * r.cnt; w += r.cnt; }
    return w > 0 ? cl(tot / w) : 50;
  }
  function overlay(c, st) {            // 민정 창용: 저장된 만족도·같은 욕구 계산으로 덮어 보여 줌
    if (!c || !st) return; const t = target(c); if (!t) return;
    const s = c.sat || {};
    st.rows = t.rows.map(r => { const o = st.rows.find(x => x.k === r.k) || {}; return Object.assign({}, o, { k: r.k, cnt: r.cnt, sup: cl(s[r.k] != null ? s[r.k] : r.sup) }); });
    st.satHouse = t.needs.house; st.satJob = t.needs.job; st.unempRate = t.needs.unempRate;
    st.approval = approvalOf(c, t.rows);
  }
  function stepSat(c) {
    const t = target(c); if (!t) return null;
    if (!c.sat) { c.sat = {}; for (const r of t.rows) c.sat[r.k] = r.sup; }
    else for (const r of t.rows) { const cur = c.sat[r.k] != null ? c.sat[r.k] : r.sup; c.sat[r.k] = cf(cur + (r.sup - cur) * SAT_STEP, 0, 100); }
    return t;
  }
  /* ---------- 월 처리 ---------- */
  let crisisThisMonth = false, auto = null;      // auto: 헤드리스 시험용('accept'|'crush'|'ignore'), 평소엔 null
  const monthKey = () => (G.y || 0) * 12 + (G.m || 0);
  function crisisWin(c, g) {
    const cost = ACCEPT_COST + (c.size || 2) * ACCEPT_COST_SIZE;
    const gn = L('g_' + g), title = c.name + ' ' + L('ev_' + g);
    const done = (act) => {
      const p = G.p; c.t5_mod = c.t5_mod || {};
      if (act === 'accept') {
        if (p.money < cost) { try { toast(L('nomoney')); } catch (e) { } return false; }
        p.money -= cost; c.t5_mod[g] = cl((c.t5_mod[g] || 0) + ACCEPT_MOD, -MOD_MAX, MOD_MAX); c.mind = cl((c.mind || 50) + 5); c.unrest = 0; hopeAdd(2);
        if (c.sat) c.sat[g] = cf((c.sat[g] || 0) + 12, 0, 100);
        news(L('res_accept', { c: c.name, g: gn }));
      } else if (act === 'crush') {
        c.order = cl((c.order == null ? 50 : c.order) + 6); c.safe = cl((c.safe || 50) + 5); c.t5_mod[g] = cl((c.t5_mod[g] || 0) + CRUSH_MOD, -MOD_MAX, MOD_MAX);
        fearAdd(4); c.unrest = Math.max(0, (c.unrest || 0) - 1);
        news(L('res_crush', { c: c.name, g: gn }));
      } else {
        c.unrest = Math.min(9, (c.unrest || 0) + 1); c.mind = cl((c.mind || 50) - 6);
        news(L('res_ignore', { c: c.name, g: gn }));
      }
      return true;
    };
    if (auto) { done(auto); return; }
    if (typeof openWin !== 'function') { done('ignore'); return; }
    const html = '<p>' + L('body', { g: gn }) + '</p><div class="acts">' +
      '<button class="act" id="pl-1"><span>' + L('accept') + '</span><small>' + L('accept_sub', { g: gn, m: fm(cost) }) + '</small></button>' +
      '<button class="act" id="pl-2"><span>' + L('crush') + '</span><small>' + L('crush_sub', { g: gn }) + '</small></button>' +
      '<button class="act" id="pl-3"><span>' + L('ignore') + '</span><small>' + L('ignore_sub') + '</small></button></div>';
    openWin(title, html, w => {
      const go = a => () => { if (done(a)) { try { closeWin(); } catch (e) { } try { if (typeof refresh === 'function') refresh(); } catch (e) { } } };
      w.querySelector('#pl-1').onclick = go('accept'); w.querySelector('#pl-2').onclick = go('crush'); w.querySelector('#pl-3').onclick = go('ignore');
    });
  }
  function bestHaven(c) {
    let best = null, bs = -1;
    for (const o of mine()) { if (o === c) continue; const a = o.sat ? Object.values(o.sat).reduce((x, y) => x + y, 0) / 6 : 50; if (a > bs) { bs = a; best = o; } }
    if (best) return best;
    const others = Object.values(G.cities).filter(o => o !== c && o.nation === c.nation); return others.length ? others[Math.floor(rnd() * others.length)] : null;
  }
  const stats = { rumor: 0, unrest: 0, riot: 0, revolt: 0, lost: 0, fled: 0, gift: 0, mon: 0 };   // 시험용 집계
  function processCity(c, t) {
    const pp = ensure(c), mk = monthKey(), rows = t.rows, pop = Math.max(1, c.pop || 1);
    const sat = c.sat; let unhappy = 0, revoltShare = 0, soldierBad = false, soldierRevolt = false;
    const taxBase = (c.pop || 0) / (typeof POPK === 'number' ? POPK : 30) / 65 * (0.4 + (c.biz || 50) / 90 + (c.agri || 50) / 120);
    const flee = []; let fleeTot = 0;
    for (const r of rows) {
      const g = r.k, v = sat[g]; if (r.cnt / pop < SHARE_MIN && g !== 'farmer') continue;
      const sh = r.cnt / pop;
      if (v < TH_UNREST) { unhappy += sh; if (g === 'soldier') soldierBad = true; }
      if (v < TH_REVOLT) { revoltShare += sh; if (g === 'soldier') soldierRevolt = true; }
      if (v < TH_RUMOR && (mk - (pp.rumor[g] || -99)) >= MSG_GAP && v >= TH_UNREST) { pp.rumor[g] = mk; stats.rumor++; news(L('rumor', { c: c.name, g: L('g_' + g) })); }
      if (v < TH_UNREST) {
        if ((mk - (pp.unrest[g] || -99)) >= MSG_GAP) { pp.unrest[g] = mk; stats.unrest++; news(L('unrest', { c: c.name, g: L('g_' + g) })); }
        if (c.order != null) c.order = cl(c.order - UNREST_ORDER);
        const loss = taxBase * (GROUP_TAX_W[g] || 0) * UNREST_INCOME; if (loss > 0) G.p.money = Math.max(0, G.p.money - loss);
        if (v < TH_RIOT && !crisisThisMonth && rnd() < RIOT_P && !(g === 'worker' && on('p_labor'))) {
          crisisThisMonth = true; stats.riot++; crisisWin(c, g);
        }
      }
      if (v < TH_FLEE) {
        let rate = FLEE_MIN + (TH_FLEE - v) / TH_FLEE * (FLEE_MAX - FLEE_MIN);
        rate *= effMul('flee', g); const n = Math.round((r.cnt) * rate); if (n > 0) { flee.push(n); fleeTot += n; }
      }
    }
    const anyUnrest = unhappy >= UNREST_SHARE || soldierBad, anyRevolt = revoltShare >= REVOLT_SHARE || soldierRevolt;
    if (anyUnrest) c.unrest = Math.min(9, (c.unrest || 0) + 1);
    else if (unhappy < CALM_SHARE) c.unrest = Math.max(0, (c.unrest || 0) - 1);
    if (fleeTot > 0 && (c.pop || 0) - fleeTot > 200) {
      const dest = bestHaven(c); c.pop -= fleeTot; if (dest) dest.pop += fleeTot; stats.fled += fleeTot; news(L('flee', { c: c.name, n: fm(fleeTot) }));
    }
    if ((anyRevolt || (c.unrest || 0) >= UNREST_REVOLT) && (c.soldiers || 0) > 0) {
      const n = Math.max(1, Math.round(c.soldiers * SOLDIER_LEAVE)); c.soldiers = Math.max(0, c.soldiers - n); stats.revolt++; news(L('revolt', { c: c.name, n: fm(n) }));
    }
    if ((c.unrest || 0) >= UNREST_LOSE && rnd() < LOSE_P) {
      c.owner = (c.nation === 'joseon' && !G.king) ? 'joseon' : (c.founded ? 'player' : c.nation); c.unrest = 0; stats.lost++;
      if (c.owner !== 'player') news(L('lost', { c: c.name }));
      return;
    }
  }
  function monuments(c) {
    c.monuments = c.monuments || []; const s = c.sat; if (!s) return;
    const avg = Math.round(GR.reduce((a, g) => a + (s[g] || 0), 0) / 6);
    if ((avg >= 78 || s.farmer >= 82) && c.monuments.indexOf('jangseung') < 0) { c.monuments.push('jangseung'); c.san = cl((c.san || 50) + 3); c.safe = cl((c.safe || 50) + 3); hopeAdd(3); news(L('jangseung', { c: c.name })); stats.mon++; }
    else if ((avg >= 82 || s.scholar >= 85) && c.monuments.indexOf('songdeok') < 0) { c.monuments.push('songdeok'); c.mind = cl((c.mind || 50) + 5); G.p.fame = (G.p.fame || 0) + 15; hopeAdd(5); news(L('songdeok', { c: c.name })); stats.mon++; }
    else if ((avg >= 88 || s.merchant >= 88) && c.monuments.indexOf('statue') < 0) { c.monuments.push('statue'); c.mind = cl((c.mind || 50) + 8); c.biz = cl((c.biz || 50) + 5); G.p.fame = (G.p.fame || 0) + 30; hopeAdd(8); news(L('statue', { c: c.name })); stats.mon++; }
    else if (avg >= 76 && rnd() < 0.25) { const m = 2000 + (c.size || 2) * 800; G.p.money += m; stats.gift++; news(L('gift', { c: c.name, m: fm(m) })); }
  }
  function applyEff(cs) {
    for (const id of pols()) {
      const e = EFF[id]; if (!e) continue;
      if (e.stat) for (const c of cs) for (const k in e.stat) { if (c[k] == null) continue; c[k] = cf(c[k] + e.stat[k], 0, 100); }
      if (e.hope) hopeAdd(e.hope); if (e.fear) fearAdd(e.fear);
      if (e.crack && rnd() < 0.04) { const c0 = cs[Math.floor(rnd() * cs.length)]; if (c0) { news(L('crack', { c: c0.name })); fearAdd(1); hopeAdd(-1); } }
      if (e.army) for (const c of cs) G.p.money = Math.max(0, G.p.money - (c.soldiers || 0) * 0.02 * e.army / 100);
    }
  }
  function taxCoef(app) { return app >= GREAT_AT ? TAX_GREAT : app >= GOOD_AT ? TAX_GOOD : app < TAX_BAD_AT ? TAX_BAD : app < TAX_LOW_AT ? TAX_LOW : 1; }
  let lastReport = [];
  /* 매달: game.js monthly() 앞뒤로 민심을 합성해 인구 성장·민란 판정에 만족도가 섞이게 하고, 뒤에서 만족도·사건·세수를 처리 */
  function wrapMonthly() {
    if (typeof monthly !== 'function' || monthly.__pol1209) return;
    const _m = monthly;
    const w = function () {
      if (!G || !G.p || !G.cities || (window.Policy1209 && window.Policy1209.off)) return _m.apply(this, arguments);
      const cs = mine(), saved = [], pre = [];
      for (const c of cs) {
        try {
          const t = stepSat(c); if (!t) continue; ensure(c);
          const app = approvalOf(c, t.rows); const m0 = Number.isFinite(c.mind) ? c.mind : 50;
          const eff = cf(m0 * (1 - MIX) + app * MIX, MIND_FLOOR, 100);
          pre.push({ c, t, app }); saved.push([c, m0, eff]); c.mind = eff;
        } catch (e) { console.error(e); }
      }
      let r; crisisThisMonth = false;
      try { r = _m.apply(this, arguments); }
      finally { for (const [c, m0, eff] of saved) { const d = (Number.isFinite(c.mind) ? c.mind : eff) - eff; c.mind = cf(m0 + d, 0, 100); } }
      lastReport = [];
      try {
        const polNet = pols().reduce((s, id) => s + (UPKEEP[id] || 0), 0);
        if (polNet) G.p.money = Math.max(0, G.p.money + polNet);
        applyEff(cs);
        let taxAdj = 0;
        for (const { c, t, app } of pre) {
          if (c.owner !== 'player') continue;
          const base = (c.pop || 0) / (typeof POPK === 'number' ? POPK : 30) / 65 * (0.4 + (c.biz || 50) / 90 + (c.agri || 50) / 120);
          let coef = taxCoef(app); for (const id of pols()) { const e = EFF[id]; if (e && e.tax) coef += e.tax / 100; }
          taxAdj += base * (coef - 1);
          if (app >= GOOD_AT) c.pop = Math.round(c.pop * (1 + GROW_BONUS));
          processCity(c, t); if (c.owner === 'player') monuments(c);
          lastReport.push({ id: c.id, name: c.name, app, sat: Object.assign({}, c.sat), unrest: c.unrest || 0, coef: Math.round(coef * 100) / 100 });
        }
        if (taxAdj) G.p.money = Math.max(0, G.p.money + taxAdj);
        const own = cs.filter(c => c.owner === 'player');
        try { if (window.People1209 && window.People1209.monthly) window.People1209.monthly(own); } catch (e) { console.error(e); }
        try { if (window.Sosang1209) { window.Sosang1209.monthly(own); window.Sosang1209.decay(own); } } catch (e) { console.error(e); }
        try { if (window.Vehicle1209) window.Vehicle1209.monthly(own); } catch (e) { console.error(e); }
        try { if (window.Education1209) window.Education1209.monthly(own); } catch (e) { console.error(e); }
        try { if (window.Conduct1209) window.Conduct1209.monthly(own); } catch (e) { console.error(e); }
      } catch (e) { console.error(e); }
      return r;
    };
    w.__pol1209 = true; monthly = w;
  }
  // 정책 월 재정(citypatch1130 POLICIES.upkeep 의 부호 반대: 수입 +). 문서의 표와 같다.
  const UPKEEP = { p_daedong: 0, p_rent: -400, p_wartax: 3000, p_labor: -500, p_freebiz: 1500, p_credit: -300, p_openport: 1200, p_confuc: -400, p_silhak: -600, p_press: -200, p_milit: -1000, p_militia: -300, p_curfew: -200, p_relief: -1200, p_frugal: 0, p_equal: -800, p_hwangok: -2000, p_amhaeng: -600, p_bangnap: 0, p_nobi: 0, p_seoeol: 0, p_hyangyak: -200, p_sangpyeong: -800, p_cheonju_ban: 0, p_cheonju_ok: 0 };
  function wrapFamine() {
    if (typeof noFamine !== 'function' || noFamine.__pol1209) return;
    // 진휼청 무상 구휼: 기아 손실 ×0.7(nation.js 구호 합이 0.3 늘어난 것과 같다)
    const _n = noFamine; const w = function (c) { return _n.apply(this, arguments) || (on('p_relief') ? true : false); }; w.__pol1209 = true; noFamine = w;
  }
  /* 정책 창 문구: 실제로 적용되는 효과를 수치로 */
  function fx(id) {
    const e = EFF[id]; if (!e) return ''; const mo = L('w_mo'), out = [];
    const sg = v => (v > 0 ? '+' : '') + v;
    if (e.stat) for (const k in e.stat) out.push(L('w_' + k) + ' ' + sg(e.stat[k]) + mo);
    if (e.tax) out.push(L('w_tax') + ' ' + sg(e.tax) + '%');
    if (e.hope) out.push(L('w_hope') + ' ' + sg(e.hope) + mo);
    if (e.fear) out.push(L('w_fear') + ' ' + sg(e.fear) + mo);
    if (e.army) out.push(L('w_army') + ' ' + sg(e.army) + '%');
    if (e.famine) out.push(L('w_famine') + ' x' + e.famine);
    if (e.flee) for (const g in e.flee) out.push(L('w_' + g) + ' ' + L('w_flee') + ' x' + e.flee[g]);
    if (e.strike0) out.push(L('w_strike') + ' ' + L('w_none'));
    if (e.petition) out.push(L('w_petition') + ' x' + e.petition);
    if (e.veh) for (const k in e.veh) out.push(((window.Vehicle1209 && window.Vehicle1209.L) ? window.Vehicle1209.L('v_' + k) : k) + ' ' + L('w_adopt') + ' ' + sg(e.veh[k]) + '%p' + mo);
    if (e.vehMul) out.push(L('w_adopt') + ' x' + e.vehMul);
    if (e.vehAdd) out.push(L('w_adopt') + ' ' + sg(e.vehAdd) + '%p' + mo);
    if (e.text) out.push(typeof e.text === 'function' ? e.text() : e.text);
    if (e.corrupt) out.push(L('w_corrupt') + ' x' + e.corrupt);
    if (e.impeach) out.push(L('w_impeach') + ' x' + e.impeach);
    return out.join(' · ');
  }

  /* ---------- 분야별 정책 창 ---------- */
  const FIELDS = [['tax', ['p_daedong', 'p_wartax', 'p_bangnap', 'p_hwangok']], ['agri', ['p_rent', 'p_relief', 'p_sangpyeong']], ['biz', ['p_freebiz', 'p_openport', 'p_labor', 'p_credit']],
    ['learn', ['p_confuc', 'p_silhak', 'p_press', 'p_cheonju_ban', 'p_cheonju_ok']], ['mil', ['p_milit', 'p_militia', 'p_curfew', 'p_amhaeng']], ['soc', ['p_equal', 'p_frugal', 'p_nobi', 'p_seoeol', 'p_hyangyak']]];
  const NEW_IDS = ['p_hwangok', 'p_amhaeng', 'p_bangnap', 'p_nobi', 'p_seoeol', 'p_hyangyak', 'p_sangpyeong', 'p_cheonju_ban', 'p_cheonju_ok'];
  const EXCL = { p_cheonju_ban: 'p_cheonju_ok', p_cheonju_ok: 'p_cheonju_ban' };
  let curField = 'tax';
  const NEEDS = {};                                    // 정책 id → 나타나려면 참이어야 하는 함수(탈것 정책은 그 탈것 테크가 있어야 함)
  function extend(def) {                               // 다른 모듈(vehicle1209 등)이 정책·분야를 더하는 입구
    if (!def || !def.id) return; PREF[def.id] = def.pref || {}; UPKEEP[def.id] = def.upkeep || 0; EFF[def.id] = def.eff || {}; if (def.name) TX['n_' + def.id] = def.name;
    if (def.need) NEEDS[def.id] = def.need; if (def.why) WHY[def.id] = def.why; let f = FIELDS.find(x => x[0] === def.field); if (!f) { f = [def.field, []]; FIELDS.push(f); } if (f[1].indexOf(def.id) < 0) f[1].push(def.id);
    if (def.fieldName) TX['f_' + def.field] = def.fieldName; if (def.petition === false) NOPET[def.id] = 1;
  }
  const NOPET = {};
  const XG = {}, HOOK = [], WHY = {};                  // WHY[id] = () => 잠김이면 { hide, text } (회색 줄로 사유 표시), 아니면 null                            // 1210 정책이동: XG[id] = 같이 켤 수 없는 정책들, HOOK = 시행·폐지 뒤 부를 함수
  const polName = id => { const o = (window.__POL_OLD || []).find(x => x.id === id); return o && o.n ? o.n : (TX['n_' + id] ? L('n_' + id) : L(id)); };
  function toggle(id) {
    const act = G.policies || (G.policies = []); const i = act.indexOf(id);
    if (i >= 0) { act.splice(i, 1); try { toast(polName(id)); } catch (e) { } for (const f of HOOK) { try { f(id, false); } catch (e) { console.error(e); } } return; }
    if (NEEDS[id] && !NEEDS[id]()) return;              // 1210: 잠긴 정책은 시행 안 됨(창에서도 단추가 꺼져 있음)
    if (EXCL[id]) { const j = act.indexOf(EXCL[id]); if (j >= 0) act.splice(j, 1); }
    if (XG[id]) for (const o of XG[id]) { const j = act.indexOf(o); if (j >= 0) act.splice(j, 1); }   // 1210 정책이동: 한 칸에서 하나만
    act.push(id);
    for (const f of HOOK) { try { f(id, true); } catch (e) { console.error(e); } }
    if (id === 'p_equal') hopeAdd(6); if (id === 'p_press') hopeAdd(3); if (id === 'p_curfew') fearAdd(3);
    try { toast(polName(id)); } catch (e) { }
    for (const ct of mine()) ct.t5_pol = null;
  }
  function win(c, field) {
    if (field) curField = field;
    const sg = v => (v > 0 ? '+' : '') + v, mo = L('w_mo');
    const net = pols().reduce((a, id) => a + (UPKEEP[id] || 0), 0);
    const tabs = FIELDS.map(([k, ids]) => '<button data-f="' + k + '" style="margin:2px;' + (k === curField ? 'background:#7a4a1c;color:#fff' : '') + '">' + L('f_' + k) + ' <small>' + ids.filter(on).length + '/' + ids.filter(id => !NEEDS[id] || NEEDS[id]()).length + '</small></button>').join('');
    const okId = id => !NEEDS[id] || NEEDS[id]();
    const lockOf = id => { if (okId(id) || !WHY[id]) return null; try { const w = WHY[id](); return w && !w.hide ? w : null; } catch (e) { return null; } };
    const all = (FIELDS.find(f => f[0] === curField) || FIELDS[0])[1];
    const ids = all.filter(okId).concat(all.filter(id => !okId(id) && lockOf(id)));   // 고를 수 있는 것 먼저, 잠긴 것(가까운 시대)은 회색으로 뒤에
    const pc = pr => GR.filter(g => pr[g]).map(g => '<span style="color:' + (pr[g] > 0 ? '#1b6b3a' : '#b3261e') + '">' + L('w_' + g) + ' ' + sg(pr[g]) + '</span>').join(' · ');
    const rows = ids.map(id => {
      const o = (window.__POL_OLD || []).find(x => x.id === id), up = UPKEEP[id] || 0, onn = on(id);
      const fxs = fx(id) || (o && o.fx) || '';
      const xg = (XG[id] || []).filter(x => !NEEDS[x] || NEEDS[x]());
      const lk = onn ? null : lockOf(id);
      if (lk) return '<tr style="opacity:.6"><td><b>' + polName(id) + '</b><br><small style="color:#8a6d3b">🔒 ' + lk.text + '</small><br><small>' + (up === 0 ? L('free') : sg(up) + mo) + '</small></td><td><small>' + pc(PREF[id] || {}) + '<br>' + fxs + '</small></td>' +
        '<td><button disabled style="background:#bbb;color:#555;cursor:not-allowed">🔒</button></td></tr>';
      return '<tr><td><b>' + polName(id) + '</b>' + (xg.length ? '<br><small style="color:#7a4a1c">⇄ ' + xg.map(polName).join(' · ') + '</small>' : '') + '<br><small>' + (up === 0 ? L('free') : sg(up) + mo) + (NEW_IDS.indexOf(id) >= 0 ? '' : '') + '</small></td><td><small>' + pc(PREF[id] || {}) + '<br>' + fxs + '</small></td>' +
        '<td><button data-p="' + id + '" style="' + (onn ? 'background:#1b6b3a;color:#fff' : '') + '">' + (onn ? L('repeal') : L('enact')) + '</button></td></tr>';
    }).join('');
    const html = '<p class="sub">' + L('pol_active', { n: pols().length, m: sg(net) }) + '</p><div style="margin:4px 0 8px">' + tabs + '</div><table class="tbl">' + rows + '</table>';
    if (typeof openWin !== 'function') return;
    openWin(L('pol_title'), html, w => {
      w.querySelectorAll('button[data-f]').forEach(b => { b.onclick = () => win(c, b.dataset.f); });
      w.querySelectorAll('button[data-p]').forEach(b => { b.onclick = () => { toggle(b.dataset.p); try { if (typeof refresh === 'function') refresh(); } catch (e) { } win(c); }; });
    });
  }
  const corruptMul = () => effMul('corrupt'), impeachMul = () => effMul('impeach'), petitionMul = () => effMul('petition');
  window.Policy1209 = {
    version: 1, off: false, isAvail: id => !NEEDS[id] || NEEDS[id](), extend, L, PREFS: PREF, polName, win, toggle, FIELDS, corruptMul, impeachMul, petitionMul, polMod, overlay, fx, stepSat, target, needs,
    report: () => lastReport, stats, TX, XG, onToggle: f => { if (typeof f === 'function') HOOK.push(f); }, isOn: on, setAuto: a => { auto = a || null; },
    consts: { TH_RUMOR, TH_UNREST, TH_RIOT, TH_REVOLT, TH_FLEE, FLEE_MIN, FLEE_MAX, MIX }
  };
  wrapMonthly(); wrapFamine();
  // 같은 묶음 모듈(신문고·개인 창·상소함)은 이 파일이 불러온다(index 에 줄을 더하지 않아도 되게)
  ['people1209.js?v=1210lang', 'sosang1209.js?v=1210lang', 'vehicle1209.js?v=1210lang', 'registry1209.js?v=1209e', 'eombukttung1209.js?v=1209c', 'education1209.js?v=1210lang', 'conduct1209.js?v=1210lang2', 'goodfolk1209.js?v=1210lang'].forEach(src => { try { const el = document.createElement('script'); el.src = src; el.async = false; (document.head || document.documentElement).appendChild(el); } catch (e) { } });
})();
