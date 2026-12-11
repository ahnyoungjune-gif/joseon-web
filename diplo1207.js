/* ==== diplo1207.js (12/07 설계4 · 시스템 4): 외교·조약 — 1차 (18개 언어)
   기존 rel()/addRel()/G.wars 위에 ① 신뢰도·경계도 ② 8대 행동(선물·사절·무역 협정·불가침·동맹·위협·첩보·선전포고) ③ 전쟁 점수 0~100% ④ 강화 협상(배상금·할양)을 얹는다.
   저장: G.diplomacy (옛 저장에 없으면 기본값). game.js 는 고치지 않는다. diplo2.js 에는 hostMult(경계도 배율)·warMonthly(조약국 제외)·siegeDefense(전쟁 점수) 연결만.
   설계3 나비효과용 API: window.Diplo1207 = { get, act, peace, declare, addWarScore, onBattle, alertMul, blocks, list }. 체험판은 조약 조회만(연결 안 함). */
(function () {
  'use strict';
  if (window.__DIP1207) return; window.__DIP1207 = true;

  /* ---- 상수 ---- */
  const TRUST_START = 50, ALERT_START = 20, SC_MIN = 0, SC_MAX = 100, WS_START = 50;   // 신뢰도·경계도·전쟁 점수 범위
  const TRUST_DRIFT = 1, ALERT_DECAY = 1;                  // 매달 신뢰도 중심(50)으로 ±1, 경계도 -1
  const ALERT_ARMY_STEP = 5000, ALERT_ARMY_MAX = 3;        // 내 병력 5천당 경계도 +1 (월 최대 3)
  const ALERT_MUL_DIV = 200;                               // 외국 군대 규모 배율 = 1 + 경계도/200
  const ACT = {
    gift:    { cost: 500,  rel: 4,  trust: 6 },
    envoy:   { cost: 200,  trust: 3, alert: -3 },
    trade:   { cost: 1000, needTrust: 30, needRel: 0,  years: 5 },
    nonaggr: { cost: 1500, needTrust: 45, needRel: 10, years: 5 },
    alliance:{ cost: 3000, needTrust: 70, needRel: 40, years: 10 },
    threat:  { cost: 0,    rel: -8, trust: -10, alert: 10, warP: 0.15 },   // 경계도가 높을수록 전쟁으로 번질 확률 (warP × 경계도/100)
    spy:     { cost: 800,  okP: 0.7, failRel: -5, failTrust: -8 },
    declare: { cost: 0,    rel: -20, trust: -30 }
  };
  const ACTS = ['gift', 'envoy', 'trade', 'nonaggr', 'alliance', 'threat', 'spy', 'declare'];
  const WS_WIN = 10, WS_LOSE = -10;                        // 방어전 승패에 따른 전쟁 점수 변화
  const PEACE_WHITE_MIN = 40, PEACE_WHITE_MAX = 60;        // 이 사이면 백지 휴전
  const REPARATION_PER_POINT = 400;                        // 점수 차이 1당 배상금(냥)
  const CESSION_MIN = 80, REPARATION_MIN = 60;             // 할양·배상금을 받을 수 있는 최소 점수
  const TRUCE_YEARS = 1, PEACE_REL = 10;                   // 강화 뒤 휴전 기간(해)·관계 상승
  const BTN_CHECK_MS = 2000, REPORT_MS = 5000;
  const TRIAL_MAX_YEARS = 2;   // 체험판 = window.DEMO.years 가 2 이하 (웹판 번들도 window.DEMO 가 있어 years 로 가름)
  const isDemo = () => { try { return !!(window.DEMO && window.DEMO.years <= TRIAL_MAX_YEARS); } catch (e) { return false; } };   // 체험판(window.DEMO): 조약 조회만

  /* ---- 글 (18개 언어) ---- */
  const K = ['btn', 'title', 'sub', 'rel', 'trust', 'alert', 'ws', 'war', 'go', 'peace', 'none', 'a_gift', 'a_envoy', 'a_trade', 'a_nonaggr', 'a_alliance', 'a_threat', 'a_spy', 'a_declare', 't_trade', 't_nonaggr', 't_alliance', 'ok', 'noMoney', 'needs', 'hasTreaty', 'warNow', 'spyOk', 'spyFail', 'threatWar', 'declared', 'peWhite', 'peGet', 'peCede', 'pePay', 'peNo', 'peFall', 'u'];
  const RAW = {
    ko: ['외교', '외교·조약', '신뢰도와 경계도를 보며 조약을 맺거나 전쟁·강화를 합니다. 신뢰도가 높아야 조약을 맺을 수 있고, 경계도가 높으면 그 나라 군대가 더 크게 몰려옵니다. 전쟁 점수가 높을수록 강화에서 배상금·할양을 받습니다.', '관계', '신뢰도', '경계도', '전쟁 점수', '전쟁 중', '실행', '강화 협상', '교류할 나라가 없다', '선물 ({m})', '사절 파견 ({m})', '무역 협정 ({m})', '불가침 조약 ({m})', '동맹 ({m})', '위협', '첩보 ({m})', '선전포고', '무역', '불가침', '동맹', '{n}: {a} 완료', '돈이 모자란다 ({m})', '{n}: 조건 부족 — 신뢰도 {t}↑·관계 {r}↑ 필요', '{n}: 이미 맺은 조약이다', '{n}과 이미 전쟁 중이다', '{n}의 경계도는 {a}, 신뢰도 {t}', '{n}에 정탐이 들켰다 (관계 -5·신뢰도 -8)', '{n}이(가) 위협에 격분해 전쟁을 선포했다!', '{n}에 선전포고했다', '{n}와 휴전했다 (전쟁 점수 {s}%)', '{n}와 강화: 배상금 {m}{u}를 받았다', '{n}와 강화: {c}을(를) 할양받았다', '{n}에 배상금 {m}{u}를 내고 강화했다', '{n}: 아직 강화할 수 없다 (점수 {s}%)', '{n}: 조선은 파천해 항전 중이다 — 한양을 잃어도 강화를 강요할 수 없다 (행재소 {c})', '냥'],
    en: ['Diplomacy', 'Diplomacy & Treaties', 'Watch trust and alert to sign treaties, wage war, or negotiate peace. Treaties need trust; high alert makes that nation send bigger armies. A higher war score earns reparations and ceded land at peace.', 'Relation', 'Trust', 'Alert', 'War score', 'At war', 'Do', 'Peace talks', 'No nations to deal with', 'Gift ({m})', 'Send envoy ({m})', 'Trade pact ({m})', 'Non-aggression pact ({m})', 'Alliance ({m})', 'Threaten', 'Spy ({m})', 'Declare war', 'Trade', 'Non-aggr.', 'Alliance', '{n}: {a} done', 'Not enough money ({m})', '{n}: requirements unmet — trust {t}+ and relation {r}+ needed', '{n}: treaty already in place', 'Already at war with {n}', '{n}: alert {a}, trust {t}', 'Our spies were caught by {n} (relation -5, trust -8)', '{n} was enraged by the threat and declared war!', 'Declared war on {n}', 'Truce with {n} (war score {s}%)', 'Peace with {n}: received {m}{u} in reparations', 'Peace with {n}: {c} was ceded to us', 'Peace with {n}: paid {m}{u} in reparations', '{n}: cannot make peace yet (score {s}%)', '{n}: the court has fled and resists on — losing the capital does not force peace (court at {c})', ' nyang'],
    ja: ['外交', '外交・条約', '信頼度と警戒度を見ながら条約・戦争・講和を行います。条約には信頼度が必要で、警戒度が高いとその国はより大軍で攻めてきます。戦争点数が高いほど講和で賠償金・割譲を得られます。', '関係', '信頼度', '警戒度', '戦争点数', '交戦中', '実行', '講和交渉', '交流できる国がない', '贈り物（{m}）', '使節派遣（{m}）', '貿易協定（{m}）', '不可侵条約（{m}）', '同盟（{m}）', '威嚇', '諜報（{m}）', '宣戦布告', '貿易', '不可侵', '同盟', '{n}：{a}完了', '資金が足りない（{m}）', '{n}：条件不足 ― 信頼度{t}以上・関係{r}以上が必要', '{n}：すでに結んでいる', '{n}とはすでに交戦中', '{n}の警戒度{a}、信頼度{t}', '{n}に諜報が露見した（関係-5・信頼度-8）', '{n}が威嚇に激怒して宣戦した！', '{n}に宣戦布告した', '{n}と休戦した（戦争点数{s}%）', '{n}と講和：賠償金{m}{u}を受け取った', '{n}と講和：{c}を割譲された', '{n}に賠償金{m}{u}を払い講和した', '{n}：まだ講和できない（点数{s}%）', '{n}：朝廷は遷都して抗戦中 — 都を失っても講和は強いられない（行在所 {c}）', '両'],
    'zh-CN': ['外交', '外交·条约', '观察信任度与警戒度，缔结条约、开战或议和。缔约需要信任度；警戒度越高，该国派来的军队越庞大。战争分数越高，议和时越能获得赔款和割地。', '关系', '信任度', '警戒度', '战争分数', '交战中', '执行', '议和', '没有可往来的国家', '赠礼（{m}）', '遣使（{m}）', '贸易协定（{m}）', '互不侵犯条约（{m}）', '结盟（{m}）', '威胁', '间谍（{m}）', '宣战', '贸易', '互不侵犯', '同盟', '{n}：{a}完成', '资金不足（{m}）', '{n}：条件不足——需信任度{t}以上、关系{r}以上', '{n}：已缔结', '已与{n}交战', '{n}的警戒度{a}，信任度{t}', '间谍在{n}被识破（关系-5、信任度-8）', '{n}被威胁激怒，宣战了！', '已对{n}宣战', '与{n}休战（战争分数{s}%）', '与{n}议和：获赔款{m}{u}', '与{n}议和：获割让{c}', '向{n}赔款{m}{u}后议和', '{n}：尚不能议和（分数{s}%）', '{n}：朝廷已迁驻抗战 — 失去都城也不能逼其议和（行在所 {c}）', '两'],
    'zh-TW': ['外交', '外交·條約', '觀察信任度與警戒度，締結條約、開戰或議和。締約需要信任度；警戒度越高，該國派來的軍隊越龐大。戰爭分數越高，議和時越能獲得賠款和割地。', '關係', '信任度', '警戒度', '戰爭分數', '交戰中', '執行', '議和', '沒有可往來的國家', '贈禮（{m}）', '遣使（{m}）', '貿易協定（{m}）', '互不侵犯條約（{m}）', '結盟（{m}）', '威脅', '間諜（{m}）', '宣戰', '貿易', '互不侵犯', '同盟', '{n}：{a}完成', '資金不足（{m}）', '{n}：條件不足——需信任度{t}以上、關係{r}以上', '{n}：已締結', '已與{n}交戰', '{n}的警戒度{a}，信任度{t}', '間諜在{n}被識破（關係-5、信任度-8）', '{n}被威脅激怒，宣戰了！', '已對{n}宣戰', '與{n}休戰（戰爭分數{s}%）', '與{n}議和：獲賠款{m}{u}', '與{n}議和：獲割讓{c}', '向{n}賠款{m}{u}後議和', '{n}：尚不能議和（分數{s}%）', '{n}：朝廷已遷駐抗戰 — 失去都城也不能逼其議和（行在所 {c}）', '兩'],
    es: ['Diplomacia', 'Diplomacia y tratados', 'Vigila la confianza y la alerta para firmar tratados, hacer la guerra o negociar la paz. Los tratados exigen confianza; con alerta alta esa nación envía ejércitos mayores. Mayor puntuación de guerra da reparaciones y tierras en la paz.', 'Relación', 'Confianza', 'Alerta', 'Puntos de guerra', 'En guerra', 'Hacer', 'Negociar la paz', 'No hay naciones con las que tratar', 'Regalo ({m})', 'Enviar emisario ({m})', 'Pacto comercial ({m})', 'Pacto de no agresión ({m})', 'Alianza ({m})', 'Amenazar', 'Espiar ({m})', 'Declarar la guerra', 'Comercio', 'No agresión', 'Alianza', '{n}: {a} hecho', 'Dinero insuficiente ({m})', '{n}: requisitos no cumplidos — confianza {t}+ y relación {r}+', '{n}: el tratado ya existe', 'Ya estamos en guerra con {n}', '{n}: alerta {a}, confianza {t}', 'Nuestros espías fueron descubiertos por {n} (relación -5, confianza -8)', '¡{n} se enfureció por la amenaza y declaró la guerra!', 'Guerra declarada a {n}', 'Tregua con {n} (puntos de guerra {s}%)', 'Paz con {n}: recibimos {m}{u} de reparaciones', 'Paz con {n}: nos cedió {c}', 'Paz con {n}: pagamos {m}{u} de reparaciones', '{n}: aún no se puede pactar la paz (puntos {s}%)', '{n}: la corte huyó y sigue resistiendo — perder la capital no fuerza la paz (corte en {c})', ' nyang'],
    pt: ['Diplomacia', 'Diplomacia e tratados', 'Observe a confiança e o alerta para assinar tratados, fazer guerra ou negociar a paz. Tratados exigem confiança; alerta alto faz essa nação enviar exércitos maiores. Mais pontos de guerra rendem reparações e terras na paz.', 'Relação', 'Confiança', 'Alerta', 'Pontos de guerra', 'Em guerra', 'Fazer', 'Negociar a paz', 'Nenhuma nação para negociar', 'Presente ({m})', 'Enviar emissário ({m})', 'Pacto comercial ({m})', 'Pacto de não agressão ({m})', 'Aliança ({m})', 'Ameaçar', 'Espionar ({m})', 'Declarar guerra', 'Comércio', 'Não agressão', 'Aliança', '{n}: {a} concluído', 'Dinheiro insuficiente ({m})', '{n}: requisitos não atendidos — confiança {t}+ e relação {r}+', '{n}: o tratado já existe', 'Já estamos em guerra com {n}', '{n}: alerta {a}, confiança {t}', 'Nossos espiões foram descobertos por {n} (relação -5, confiança -8)', '{n} se enfureceu com a ameaça e declarou guerra!', 'Guerra declarada a {n}', 'Trégua com {n} (pontos de guerra {s}%)', 'Paz com {n}: recebemos {m}{u} em reparações', 'Paz com {n}: cedeu-nos {c}', 'Paz com {n}: pagamos {m}{u} em reparações', '{n}: ainda não é possível a paz (pontos {s}%)', '{n}: a corte fugiu e continua resistindo — perder a capital não força a paz (corte em {c})', ' nyang'],
    de: ['Diplomatie', 'Diplomatie & Verträge', 'Beobachten Sie Vertrauen und Alarmbereitschaft, um Verträge zu schließen, Krieg zu führen oder Frieden zu verhandeln. Verträge brauchen Vertrauen; hohe Alarmbereitschaft lässt die Nation größere Heere schicken. Mehr Kriegspunkte bringen Reparationen und Land im Frieden.', 'Beziehung', 'Vertrauen', 'Alarm', 'Kriegspunkte', 'Im Krieg', 'Ausführen', 'Friedensverhandlung', 'Keine Nationen zum Verhandeln', 'Geschenk ({m})', 'Gesandten schicken ({m})', 'Handelsabkommen ({m})', 'Nichtangriffspakt ({m})', 'Bündnis ({m})', 'Drohen', 'Spionieren ({m})', 'Krieg erklären', 'Handel', 'Nichtangriff', 'Bündnis', '{n}: {a} erledigt', 'Nicht genug Geld ({m})', '{n}: Voraussetzungen fehlen — Vertrauen {t}+ und Beziehung {r}+', '{n}: Vertrag besteht bereits', 'Mit {n} bereits im Krieg', '{n}: Alarm {a}, Vertrauen {t}', 'Unsere Spione wurden von {n} entdeckt (Beziehung -5, Vertrauen -8)', '{n} war über die Drohung erzürnt und erklärte den Krieg!', '{n} den Krieg erklärt', 'Waffenruhe mit {n} (Kriegspunkte {s} %)', 'Frieden mit {n}: {m}{u} Reparationen erhalten', 'Frieden mit {n}: {c} wurde uns abgetreten', 'Frieden mit {n}: {m}{u} Reparationen gezahlt', '{n}: Frieden noch nicht möglich (Punkte {s} %)', '{n}: Der Hof ist geflohen und kämpft weiter — der Verlust der Hauptstadt erzwingt keinen Frieden (Hof in {c})', ' Nyang'],
    fr: ['Diplomatie', 'Diplomatie et traités', "Surveillez la confiance et l'alerte pour signer des traités, faire la guerre ou négocier la paix. Les traités exigent de la confiance ; une alerte élevée pousse cette nation à envoyer de plus grandes armées. Plus de points de guerre donnent réparations et terres à la paix.", 'Relation', 'Confiance', 'Alerte', 'Points de guerre', 'En guerre', 'Agir', 'Négocier la paix', 'Aucune nation avec qui traiter', 'Cadeau ({m})', 'Envoyer un émissaire ({m})', 'Pacte commercial ({m})', 'Pacte de non-agression ({m})', 'Alliance ({m})', 'Menacer', 'Espionner ({m})', 'Déclarer la guerre', 'Commerce', 'Non-agression', 'Alliance', '{n} : {a} fait', 'Argent insuffisant ({m})', '{n} : conditions non remplies — confiance {t}+ et relation {r}+', '{n} : le traité existe déjà', 'Déjà en guerre avec {n}', '{n} : alerte {a}, confiance {t}', 'Nos espions ont été démasqués par {n} (relation -5, confiance -8)', '{n} a été enragé par la menace et a déclaré la guerre !', 'Guerre déclarée à {n}', 'Trêve avec {n} (points de guerre {s} %)', 'Paix avec {n} : {m}{u} de réparations reçus', 'Paix avec {n} : {c} nous a été cédé', 'Paix avec {n} : {m}{u} de réparations versés', '{n} : paix impossible pour l’instant (points {s} %)', '{n} : la cour a fui et résiste — perdre la capitale n’impose pas la paix (cour à {c})', ' nyang'],
    ru: ['Дипломатия', 'Дипломатия и договоры', 'Следите за доверием и тревогой, чтобы заключать договоры, воевать или вести мирные переговоры. Договоры требуют доверия; высокая тревога заставляет державу слать более крупные армии. Чем больше очков войны, тем больше репараций и земель при мире.', 'Отношения', 'Доверие', 'Тревога', 'Очки войны', 'На войне', 'Выполнить', 'Мирные переговоры', 'Нет держав для переговоров', 'Подарок ({m})', 'Отправить посла ({m})', 'Торговое соглашение ({m})', 'Договор о ненападении ({m})', 'Союз ({m})', 'Угрожать', 'Разведка ({m})', 'Объявить войну', 'Торговля', 'Ненападение', 'Союз', '{n}: {a} выполнено', 'Не хватает денег ({m})', '{n}: условия не выполнены — нужно доверие {t}+ и отношения {r}+', '{n}: договор уже заключён', 'Уже воюем с {n}', '{n}: тревога {a}, доверие {t}', 'Наши шпионы раскрыты державой {n} (отношения -5, доверие -8)', '{n} взбешена угрозой и объявила войну!', 'Война объявлена: {n}', 'Перемирие с {n} (очки войны {s}%)', 'Мир с {n}: получены репарации {m}{u}', 'Мир с {n}: нам передан {c}', 'Мир с {n}: выплачены репарации {m}{u}', '{n}: мир пока невозможен (очки {s}%)', '{n}: двор бежал и продолжает сопротивление — потеря столицы не вынудит к миру (двор в {c})', ' нян'],
    vi: ['Ngoại giao', 'Ngoại giao & hiệp ước', 'Theo dõi độ tin cậy và mức cảnh giác để ký hiệp ước, khai chiến hoặc đàm phán hòa bình. Hiệp ước cần độ tin cậy; cảnh giác cao khiến nước đó đưa quân đông hơn. Điểm chiến tranh càng cao càng nhận được bồi thường và đất khi hòa.', 'Quan hệ', 'Tin cậy', 'Cảnh giác', 'Điểm chiến tranh', 'Đang giao chiến', 'Thực hiện', 'Đàm phán hòa', 'Không có nước nào để giao thiệp', 'Tặng quà ({m})', 'Cử sứ giả ({m})', 'Hiệp ước thương mại ({m})', 'Hiệp ước bất xâm phạm ({m})', 'Liên minh ({m})', 'Đe dọa', 'Do thám ({m})', 'Tuyên chiến', 'Thương mại', 'Bất xâm phạm', 'Liên minh', '{n}: {a} xong', 'Không đủ tiền ({m})', '{n}: chưa đủ điều kiện — cần tin cậy {t}+ và quan hệ {r}+', '{n}: hiệp ước đã có', 'Đã giao chiến với {n}', '{n}: cảnh giác {a}, tin cậy {t}', 'Gián điệp bị {n} phát hiện (quan hệ -5, tin cậy -8)', '{n} nổi giận vì bị đe dọa và tuyên chiến!', 'Đã tuyên chiến với {n}', 'Đình chiến với {n} (điểm chiến tranh {s}%)', 'Hòa với {n}: nhận bồi thường {m}{u}', 'Hòa với {n}: được nhượng {c}', 'Hòa với {n}: đã trả bồi thường {m}{u}', '{n}: chưa thể hòa (điểm {s}%)', '{n}: triều đình đã dời đi và vẫn kháng cự — mất kinh đô không buộc được hòa (hành tại {c})', ' 兩'],
    id: ['Diplomasi', 'Diplomasi & perjanjian', 'Pantau kepercayaan dan kewaspadaan untuk menandatangani perjanjian, berperang, atau berunding damai. Perjanjian butuh kepercayaan; kewaspadaan tinggi membuat negara itu mengirim pasukan lebih besar. Skor perang tinggi memberi ganti rugi dan wilayah saat damai.', 'Hubungan', 'Kepercayaan', 'Kewaspadaan', 'Skor perang', 'Sedang perang', 'Lakukan', 'Perundingan damai', 'Tidak ada negara untuk berurusan', 'Hadiah ({m})', 'Kirim utusan ({m})', 'Pakta dagang ({m})', 'Pakta non-agresi ({m})', 'Aliansi ({m})', 'Mengancam', 'Memata-matai ({m})', 'Menyatakan perang', 'Dagang', 'Non-agresi', 'Aliansi', '{n}: {a} selesai', 'Uang tidak cukup ({m})', '{n}: syarat belum terpenuhi — butuh kepercayaan {t}+ dan hubungan {r}+', '{n}: perjanjian sudah ada', 'Sudah berperang dengan {n}', '{n}: kewaspadaan {a}, kepercayaan {t}', 'Mata-mata kita ketahuan oleh {n} (hubungan -5, kepercayaan -8)', '{n} murka karena ancaman dan menyatakan perang!', 'Menyatakan perang pada {n}', 'Gencatan senjata dengan {n} (skor perang {s}%)', 'Damai dengan {n}: menerima ganti rugi {m}{u}', 'Damai dengan {n}: {c} diserahkan kepada kita', 'Damai dengan {n}: membayar ganti rugi {m}{u}', '{n}: belum bisa damai (skor {s}%)', '{n}: istana mengungsi dan terus melawan — kehilangan ibu kota tidak memaksa damai (istana di {c})', ' nyang'],
    tr: ['Diplomasi', 'Diplomasi ve anlaşmalar', 'Güven ve teyakkuzu izleyerek anlaşma yapın, savaşın ya da barış görüşün. Anlaşmalar güven ister; yüksek teyakkuz o ulusun daha büyük ordular göndermesine yol açar. Savaş puanı yükseldikçe barışta tazminat ve toprak kazanırsınız.', 'İlişki', 'Güven', 'Teyakkuz', 'Savaş puanı', 'Savaşta', 'Yap', 'Barış görüşmesi', 'İlişki kurulacak ulus yok', 'Hediye ({m})', 'Elçi gönder ({m})', 'Ticaret anlaşması ({m})', 'Saldırmazlık paktı ({m})', 'İttifak ({m})', 'Tehdit et', 'Casusluk ({m})', 'Savaş ilan et', 'Ticaret', 'Saldırmazlık', 'İttifak', '{n}: {a} tamam', 'Para yetersiz ({m})', '{n}: şartlar yetersiz — güven {t}+ ve ilişki {r}+ gerekli', '{n}: anlaşma zaten var', '{n} ile zaten savaştayız', '{n}: teyakkuz {a}, güven {t}', 'Casuslarımız {n} tarafından yakalandı (ilişki -5, güven -8)', '{n} tehdide öfkelenip savaş ilan etti!', '{n} ulusuna savaş ilan edildi', '{n} ile ateşkes (savaş puanı %{s})', '{n} ile barış: {m}{u} tazminat alındı', '{n} ile barış: {c} bize devredildi', '{n} ile barış: {m}{u} tazminat ödendi', '{n}: henüz barış yapılamaz (puan %{s})', '{n}: saray kaçtı ve direniyor — başkenti kaybetmek barışı zorlamaz (saray {c})', ' nyang'],
    pl: ['Dyplomacja', 'Dyplomacja i traktaty', 'Obserwuj zaufanie i czujność, by zawierać traktaty, prowadzić wojnę lub negocjować pokój. Traktaty wymagają zaufania; wysoka czujność sprawia, że państwo wysyła większe armie. Więcej punktów wojny daje odszkodowania i ziemie w pokoju.', 'Stosunki', 'Zaufanie', 'Czujność', 'Punkty wojny', 'W stanie wojny', 'Wykonaj', 'Negocjacje pokojowe', 'Brak państw do rozmów', 'Dar ({m})', 'Wyślij posła ({m})', 'Pakt handlowy ({m})', 'Pakt o nieagresji ({m})', 'Sojusz ({m})', 'Grozić', 'Szpiegować ({m})', 'Wypowiedz wojnę', 'Handel', 'Nieagresja', 'Sojusz', '{n}: {a} wykonano', 'Za mało pieniędzy ({m})', '{n}: brak warunków — potrzeba zaufania {t}+ i stosunków {r}+', '{n}: traktat już istnieje', 'Już walczymy z {n}', '{n}: czujność {a}, zaufanie {t}', 'Nasi szpiedzy zostali wykryci przez {n} (stosunki -5, zaufanie -8)', '{n} wpadło w gniew z powodu groźby i wypowiedziało wojnę!', 'Wypowiedziano wojnę państwu {n}', 'Rozejm z {n} (punkty wojny {s}%)', 'Pokój z {n}: otrzymano {m}{u} odszkodowania', 'Pokój z {n}: odstąpiono nam {c}', 'Pokój z {n}: zapłacono {m}{u} odszkodowania', '{n}: pokój jeszcze niemożliwy (punkty {s}%)', '{n}: dwór uciekł i dalej walczy — utrata stolicy nie wymusza pokoju (dwór w {c})', ' nyang'],
    it: ['Diplomazia', 'Diplomazia e trattati', 'Osserva fiducia e allerta per firmare trattati, fare guerra o negoziare la pace. I trattati richiedono fiducia; un’allerta alta fa inviare a quella nazione eserciti più grandi. Più punti guerra danno riparazioni e terre alla pace.', 'Relazione', 'Fiducia', 'Allerta', 'Punti guerra', 'In guerra', 'Esegui', 'Negoziati di pace', 'Nessuna nazione con cui trattare', 'Dono ({m})', 'Invia emissario ({m})', 'Patto commerciale ({m})', 'Patto di non aggressione ({m})', 'Alleanza ({m})', 'Minaccia', 'Spia ({m})', 'Dichiara guerra', 'Commercio', 'Non aggressione', 'Alleanza', '{n}: {a} fatto', 'Denaro insufficiente ({m})', '{n}: requisiti non soddisfatti — servono fiducia {t}+ e relazione {r}+', '{n}: il trattato esiste già', 'Siamo già in guerra con {n}', '{n}: allerta {a}, fiducia {t}', 'Le nostre spie sono state scoperte da {n} (relazione -5, fiducia -8)', '{n} si è infuriata per la minaccia e ha dichiarato guerra!', 'Guerra dichiarata a {n}', 'Tregua con {n} (punti guerra {s}%)', 'Pace con {n}: ricevuti {m}{u} di riparazioni', 'Pace con {n}: ci ha ceduto {c}', 'Pace con {n}: pagati {m}{u} di riparazioni', '{n}: pace non ancora possibile (punti {s}%)', '{n}: la corte è fuggita e resiste — perdere la capitale non impone la pace (corte a {c})', ' nyang'],
    uk: ['Дипломатія', 'Дипломатія та договори', 'Стежте за довірою й тривогою, щоб укладати договори, воювати чи вести мирні переговори. Договори потребують довіри; висока тривога змушує державу слати більші армії. Чим більше очок війни, тим більше репарацій і земель при мирі.', 'Відносини', 'Довіра', 'Тривога', 'Очки війни', 'На війні', 'Виконати', 'Мирні переговори', 'Немає держав для переговорів', 'Подарунок ({m})', 'Відправити посла ({m})', 'Торгова угода ({m})', 'Договір про ненапад ({m})', 'Союз ({m})', 'Погрожувати', 'Розвідка ({m})', 'Оголосити війну', 'Торгівля', 'Ненапад', 'Союз', '{n}: {a} виконано', 'Не вистачає грошей ({m})', '{n}: умови не виконано — потрібні довіра {t}+ і відносини {r}+', '{n}: договір уже укладено', 'Вже воюємо з {n}', '{n}: тривога {a}, довіра {t}', 'Наших шпигунів викрито державою {n} (відносини -5, довіра -8)', '{n} розлютилась через погрозу й оголосила війну!', 'Оголошено війну: {n}', 'Перемир’я з {n} (очки війни {s}%)', 'Мир з {n}: отримано репарації {m}{u}', 'Мир з {n}: нам передано {c}', 'Мир з {n}: виплачено репарації {m}{u}', '{n}: мир поки неможливий (очки {s}%)', '{n}: двір втік і триває опір — втрата столиці не змусить до миру (двір у {c})', ' нян'],
    th: ['การทูต', 'การทูตและสนธิสัญญา', 'ดูความไว้วางใจและความระแวดระวังเพื่อทำสนธิสัญญา ทำสงคราม หรือเจรจาสันติภาพ สนธิสัญญาต้องอาศัยความไว้วางใจ ความระแวดระวังสูงทำให้ชาตินั้นส่งทัพใหญ่ขึ้น คะแนนสงครามยิ่งสูงยิ่งได้ค่าชดเชยและดินแดนเมื่อสงบศึก', 'ความสัมพันธ์', 'ความไว้วางใจ', 'ความระแวดระวัง', 'คะแนนสงคราม', 'กำลังรบ', 'ดำเนินการ', 'เจรจาสันติภาพ', 'ไม่มีชาติให้ติดต่อ', 'ของขวัญ ({m})', 'ส่งทูต ({m})', 'ข้อตกลงการค้า ({m})', 'สนธิสัญญาไม่รุกราน ({m})', 'พันธมิตร ({m})', 'ข่มขู่', 'สายลับ ({m})', 'ประกาศสงคราม', 'การค้า', 'ไม่รุกราน', 'พันธมิตร', '{n}: {a} เสร็จ', 'เงินไม่พอ ({m})', '{n}: เงื่อนไขไม่ครบ — ต้องไว้วางใจ {t}+ และความสัมพันธ์ {r}+', '{n}: มีสนธิสัญญาอยู่แล้ว', 'อยู่ในสงครามกับ {n} แล้ว', '{n}: ระแวดระวัง {a}, ไว้วางใจ {t}', 'สายลับถูก {n} จับได้ (ความสัมพันธ์ -5, ไว้วางใจ -8)', '{n} โกรธคำข่มขู่และประกาศสงคราม!', 'ประกาศสงครามกับ {n}', 'พักรบกับ {n} (คะแนนสงคราม {s}%)', 'สงบศึกกับ {n}: ได้รับค่าชดเชย {m}{u}', 'สงบศึกกับ {n}: ได้รับยกให้ {c}', 'สงบศึกกับ {n}: จ่ายค่าชดเชย {m}{u}', '{n}: ยังสงบศึกไม่ได้ (คะแนน {s}%)', '{n}: ราชสำนักย้ายหนีและยังสู้ต่อ — เสียเมืองหลวงก็บังคับให้สงบศึกไม่ได้ (ที่ประทับ {c})', ' นยัง'],
    ar: ['الدبلوماسية', 'الدبلوماسية والمعاهدات', 'راقب الثقة والتأهب لإبرام المعاهدات أو إعلان الحرب أو التفاوض على السلام. المعاهدات تتطلب ثقة؛ والتأهب المرتفع يجعل الدولة ترسل جيوشًا أكبر. كلما ارتفعت نقاط الحرب نلت تعويضات وأراضي عند السلام.', 'العلاقات', 'الثقة', 'التأهب', 'نقاط الحرب', 'في حرب', 'تنفيذ', 'مفاوضات السلام', 'لا توجد دول للتعامل معها', 'هدية ({m})', 'إرسال مبعوث ({m})', 'اتفاق تجاري ({m})', 'معاهدة عدم اعتداء ({m})', 'تحالف ({m})', 'تهديد', 'تجسس ({m})', 'إعلان الحرب', 'تجارة', 'عدم اعتداء', 'تحالف', '{n}: تم {a}', 'المال غير كافٍ ({m})', '{n}: الشروط غير مستوفاة — يلزم ثقة {t}+ وعلاقات {r}+', '{n}: المعاهدة قائمة بالفعل', 'نحن في حرب مع {n} بالفعل', '{n}: التأهب {a}، الثقة {t}', 'كُشف جواسيسنا لدى {n} (العلاقات -5، الثقة -8)', 'غضبت {n} من التهديد وأعلنت الحرب!', 'أُعلنت الحرب على {n}', 'هدنة مع {n} (نقاط الحرب {s}%)', 'سلام مع {n}: استلمنا تعويضات {m}{u}', 'سلام مع {n}: تنازلت لنا عن {c}', 'سلام مع {n}: دفعنا تعويضات {m}{u}', '{n}: لا يمكن السلام بعد (النقاط {s}%)', '{n}: انتقل البلاط ويواصل المقاومة — فقدان العاصمة لا يفرض السلام (البلاط في {c})', ' نيانغ']
  };
  const TX = {}; for (const l of Object.keys(RAW)) { const o = {}; K.forEach((k, i) => { o[k] = RAW[l][i]; }); TX[l] = o; }
  const lang = () => { let l = 'ko'; try { l = window.LANG || document.documentElement.lang || 'ko'; } catch (e) { } return TX[l] ? l : 'en'; };
  const tx = () => TX[lang()] || TX.en;
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : ''));
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const toastMsg = m => { try { if (typeof toast === 'function') toast(m, REPORT_MS); } catch (e) { } };

  /* ---- 저장 기본값 (null 검사) ---- */
  function ensure() {
    if (typeof G === 'undefined' || !G || !G.p) return null;
    let d = G.diplomacy; if (!d || typeof d !== 'object') d = G.diplomacy = {};
    if (!d.n || typeof d.n !== 'object') d.n = {};
    return d;
  }
  function get(n) {
    const d = ensure(); if (!d) return null;
    let s = d.n[n]; if (!s || typeof s !== 'object') s = d.n[n] = {};
    if (typeof s.trust !== 'number') s.trust = TRUST_START;
    if (typeof s.alert !== 'number') s.alert = ALERT_START;
    if (typeof s.ws !== 'number') s.ws = WS_START;
    if (!s.treaties || typeof s.treaties !== 'object') s.treaties = {};     // {trade|nonaggr|alliance: 만료 연도}
    if (typeof s.truce !== 'number') s.truce = 0;                           // 이 해까지 선전포고 금지
    return s;
  }
  const nations = () => { try { return Object.keys(NATIONS).filter(n => n !== 'player' && n !== 'joseon' && n !== 'neutral' && (typeof natCities !== 'function' || natCities(n).length)); } catch (e) { return []; } };
  const relOf = n => { try { return typeof rel === 'function' ? rel(n) : 0; } catch (e) { return 0; } };
  const addR = (n, v) => { try { if (typeof addRel === 'function') addRel(n, v); } catch (e) { } };
  const nm = n => { try { return typeof nationName === 'function' ? nationName(n) : n; } catch (e) { return n; } };
  const atWar = n => !!(G.wars && G.wars[n]);
  const has = (n, t) => { const s = get(n); return !!(s && s.treaties[t] && s.treaties[t] >= G.y); };
  const blocks = n => has(n, 'nonaggr') || has(n, 'alliance');      // diplo2.js warMonthly 가 이 나라를 건너뜀
  const alertMul = n => { const s = get(n); return 1 + (s ? s.alert : 0) / ALERT_MUL_DIV; };   // diplo2.js hostMult 에 곱함
  const armyN = () => { try { return typeof armyTotal === 'function' ? armyTotal() : 0; } catch (e) { return 0; } };

  /* ---- 8대 행동. 결과 문장을 돌려준다 ---- */
  function act(n, id) {
    const d = ensure(), p = G.p, T = tx(), A = ACT[id]; if (!d || !A || nations().indexOf(n) < 0) return '';
    const s = get(n), N = nm(n), label = (T['a_' + id] || id).replace(/\s*\(.*\)$/, '');
    if (A.cost && p.money < A.cost) return fill(T.noMoney, { m: A.cost + T.u });
    if (id === 'declare') { if (atWar(n)) return fill(T.warNow, { n: N }); }
    if (['trade', 'nonaggr', 'alliance'].indexOf(id) >= 0) {
      if (atWar(n)) return fill(T.warNow, { n: N });
      if (has(n, id)) return fill(T.hasTreaty, { n: N });
      if (s.trust < A.needTrust || relOf(n) < A.needRel) return fill(T.needs, { n: N, t: A.needTrust, r: A.needRel });
      p.money -= A.cost; s.treaties[id] = G.y + A.years; if (id === 'alliance') s.treaties.nonaggr = G.y + A.years; addR(n, 3); s.trust = clamp(s.trust + 4, SC_MIN, SC_MAX);
      return fill(T.ok, { n: N, a: label });
    }
    if (id === 'gift') { p.money -= A.cost; addR(n, A.rel); s.trust = clamp(s.trust + A.trust, SC_MIN, SC_MAX); return fill(T.ok, { n: N, a: label }); }
    if (id === 'envoy') { p.money -= A.cost; s.trust = clamp(s.trust + A.trust, SC_MIN, SC_MAX); s.alert = clamp(s.alert + A.alert, SC_MIN, SC_MAX); return fill(T.ok, { n: N, a: label }); }
    if (id === 'threat') {
      addR(n, A.rel); s.trust = clamp(s.trust + A.trust, SC_MIN, SC_MAX); s.alert = clamp(s.alert + A.alert, SC_MIN, SC_MAX);
      if (!atWar(n) && !blocks(n) && s.truce < G.y && Math.random() < A.warP * s.alert / 100) { startWar(n); return fill(T.threatWar, { n: N }); }
      return fill(T.ok, { n: N, a: label });
    }
    if (id === 'spy') {
      p.money -= A.cost;
      if (Math.random() < A.okP) return fill(T.spyOk, { n: N, a: Math.round(s.alert), t: Math.round(s.trust) });
      addR(n, A.failRel); s.trust = clamp(s.trust + A.failTrust, SC_MIN, SC_MAX); return fill(T.spyFail, { n: N });
    }
    if (id === 'declare') { declare(n); return fill(T.declared, { n: N }); }
    return '';
  }
  function startWar(n) { const s = get(n); G.wars = G.wars || {}; G.wars[n] = true; if (s) { s.ws = WS_START; s.treaties = {}; } }
  function declare(n) {
    const s = get(n), A = ACT.declare; if (!s) return false;
    if (blocks(n)) s.trust = clamp(s.trust - 20, SC_MIN, SC_MAX);   // 조약을 깨면 신뢰 추가 하락
    addR(n, A.rel); s.trust = clamp(s.trust + A.trust, SC_MIN, SC_MAX); startWar(n); return true;
  }

  /* ---- 전쟁 점수·강화 협상 ---- */
  function addWarScore(n, delta) { const s = get(n); if (!s) return 0; s.ws = clamp(s.ws + delta, SC_MIN, SC_MAX); return s.ws; }
  const CAPITAL_ID = 'hanyang';   // 조선 수도: 파천(joseonfall1207) 중에는 한양 함락만으로 전쟁 점수를 얻지 못한다
  const fallActive = () => { try { return !!(window.Fall1207 && Fall1207.isActive()); } catch (e) { return false; } };
  function onBattle(n, win, cityId) { if (!n || !atWar(n)) return; if (fallActive() && n === 'joseon' && cityId === CAPITAL_ID) return; addWarScore(n, win ? WS_WIN : WS_LOSE); }
  function nearestCity(n) {      // 내 고을에서 가장 가까운 그 나라 고을
    let best = null, bd = Infinity; const mine = Object.values(G.cities).filter(c => c.owner === 'player');
    for (const c of Object.values(G.cities)) { if (c.owner !== n) continue; for (const m of mine) { const dd = Math.hypot((c.lon || 0) - (m.lon || 0), (c.lat || 0) - (m.lat || 0)); if (dd < bd) { bd = dd; best = c; } } }
    return best;
  }
  function peace(n) {
    const s = get(n), p = G.p, T = tx(), N = nm(n); if (!s || !atWar(n)) return '';
    if (fallActive() && n === 'joseon') { let court = ''; try { court = Fall1207.courtId() || ''; } catch (e) { } return fill(T.peFall, { n: N, c: court }); }   // 파천 중: 행재소 왕과만 — 한양 함락만으로 강화를 강요할 수 없다
    const S = Math.round(s.ws); let msg = '';
    if (S >= CESSION_MIN) {
      const c = nearestCity(n), m = (S - PEACE_WHITE_MAX) * REPARATION_PER_POINT; p.money += m;
      if (c) { c.owner = 'player'; try { if (typeof hexOwners === 'function' && typeof HEX !== 'undefined' && HEX) hexOwners(true); } catch (e) { } msg = fill(T.peCede, { n: N, c: c.name }); } else msg = fill(T.peGet, { n: N, m, u: T.u });
    } else if (S >= REPARATION_MIN) { const m = (S - PEACE_WHITE_MAX) * REPARATION_PER_POINT; p.money += m; msg = fill(T.peGet, { n: N, m, u: T.u }); }
    else if (S >= PEACE_WHITE_MIN) { msg = fill(T.peWhite, { n: N, s: S }); }
    else { const m = (PEACE_WHITE_MIN - S) * REPARATION_PER_POINT; if (p.money < m) return fill(T.peNo, { n: N, s: S }) + ' (' + fill(T.noMoney, { m: m + T.u }) + ')'; p.money -= m; msg = fill(T.pePay, { n: N, m, u: T.u }); }
    G.wars[n] = false; s.ws = WS_START; s.truce = G.y + TRUCE_YEARS; addR(n, PEACE_REL); return msg;
  }

  /* ---- 월간: 신뢰도 중심 회귀·경계도(내 병력)·조약 만료 ---- */
  function monthlyTick() {
    const d = ensure(); if (!d) return;
    const grow = Math.min(ALERT_ARMY_MAX, Math.floor(armyN() / ALERT_ARMY_STEP));
    for (const n of nations()) {
      const s = get(n);
      s.trust += s.trust > TRUST_START ? -TRUST_DRIFT : s.trust < TRUST_START ? TRUST_DRIFT : 0;
      s.alert = clamp(s.alert - ALERT_DECAY + grow, SC_MIN, SC_MAX);
      for (const t of Object.keys(s.treaties)) if (s.treaties[t] < G.y) delete s.treaties[t];
    }
  }
  if (typeof monthly === 'function') {
    const _mo = monthly;
    window.monthly = monthly = function () {
      const out = _mo.apply(this, arguments);
      const post = () => { try { monthlyTick(); } catch (e) { console.error('diplo1207', e); } };
      if (out && typeof out.then === 'function') return out.then(v => { post(); return v; });
      post(); return out;
    };
  }
  if (typeof fightThreat === 'function' && !isDemo()) {    // 들판 전투가 끝나 그 위협이 사라졌으면 승리로 친다
    const _ft = fightThreat;
    fightThreat = async function (th) {
      const r = await _ft.apply(this, arguments);
      try { const n = th && th.war; if (n && typeof threats === 'function') onBattle(n, threats().indexOf(th) < 0 && armyN() > 0); } catch (e) { }
      return r;
    };
  }

  /* ---- 창·단추 ---- */
  const list = () => nations().map(n => { const s = get(n); return { id: n, name: nm(n), rel: Math.round(relOf(n)), trust: Math.round(s.trust), alert: Math.round(s.alert), ws: Math.round(s.ws), war: atWar(n), treaties: Object.keys(s.treaties).filter(t => s.treaties[t] >= G.y) }; });
  function open(msg) {
    const d = ensure(); if (!d || typeof openWin !== 'function') return;
    const T = tx(), rows = list().map(o => {
      const tags = o.treaties.map(t => `<i class="tag hi">${esc(T['t_' + t] || t)}</i>`).join(' ');
      const opts = ACTS.map(a => `<option value="${a}">${esc(fill(T['a_' + a], { m: ACT[a].cost + T.u }))}</option>`).join('');
      return `<tr><td><b>${esc(o.name)}</b> ${o.war ? `<i class="tag lo">${esc(T.war)}</i>` : ''} ${tags}</td><td>${esc(T.rel)} ${o.rel}</td><td>${esc(T.trust)} ${o.trust}</td><td>${esc(T.alert)} ${o.alert}</td><td>${o.war ? esc(T.ws) + ' ' + o.ws + '%' : ''}</td><td>${isDemo() ? '' : `<select data-a="${o.id}">${opts}</select> <button data-g="${o.id}">${esc(T.go)}</button>${o.war ? ` <button data-p="${o.id}">${esc(T.peace)}</button>` : ''}`}</td></tr>`;
    }).join('') || `<tr><td>${esc(T.none)}</td></tr>`;
    openWin(T.title, `<p class="sub">${esc(T.sub)}</p>${msg ? `<p><b>${esc(msg)}</b></p>` : ''}<table class="tbl">${rows}</table>`, w => {
      w.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => { const sel = w.querySelector(`[data-a="${b.dataset.g}"]`); const r = act(b.dataset.g, sel ? sel.value : ''); if (r) toastMsg(r); open(r); if (typeof refresh === 'function') refresh(); }));
      w.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { const r = peace(b.dataset.p); if (r) toastMsg(r); open(r); if (typeof refresh === 'function') refresh(); }));
    });
  }
  function mountButton() {
    if (!document.body) return;
    const b = document.createElement('button'); b.id = 'dip1207-btn'; b.textContent = tx().btn;
    b.style.cssText = 'position:fixed;left:8px;top:208px;z-index:40;display:none;padding:4px 10px;font-size:12px;opacity:.9;cursor:pointer';
    b.addEventListener('click', () => open()); document.body.appendChild(b);
    setInterval(() => { let show = false; try { show = typeof G !== 'undefined' && !!G && !!G.p && typeof NATIONS !== 'undefined'; } catch (e) { } b.style.display = show ? '' : 'none'; b.textContent = tx().btn; }, BTN_CHECK_MS);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountButton); else mountButton();
  window.Diplo1207 = { open, get, act, peace, declare, addWarScore, onBattle, alertMul, blocks, list, monthlyTick, TX, ACT };
})();
