/* ==== techcost1211.js (12/11 설계4, 오너 결정 — 테크 연구에 냥이 든다)
   설계: D:\조선입지전_새프로젝트\설계4\테크비용_1211\ (설계서.md · 비용표.md/.csv · 시험결과.md).
   목적: 연구비가 0이라 한 판에 테크가 거의 다 열려 값어치가 떨어졌다. 무엇을 먼저 열지 고르게, 한 판(1590.3 ~ 1910, 3,840달)에 30~50%만 열리게 한다.
   방식(시뮬로 고름): 나라 연구·서원 맡긴 연구 = 「매달 쓴 연구점만큼」 낸다(그 달 몫이 모자라면 가진 만큼만 진척 = 느려짐).
                      직접 연구(서원 「연구하기」) = 시작할 때 남은 값을 한 번에 낸다(모자라면 가진 만큼만 일부 연구).
   값: 기술 값(냥) = 연구점(techCost) × 시대 단가 PPP[시대] × 나라 살림 배수 W × (처음 2년 0.1).
       W = clamp((월 수입 평균 / IREF)^ALPHA, 1, WMAX) — 고을 세수가 큰 나라일수록 연구를 온 고을에 퍼뜨리는 값이 든다(게임 가정). 품팔이만 하는 사람은 W = 1.
   고치지 않는 파일: game.js·techs.js·techtree.js·estate.js·jiphyeon1203.js·game_xx.js(읽기만). monthlyResearch·acadAuto·doResearch·monthly 를 감싼다.
   저장: G.tc1211 (없으면 기본값 — 비용 0 이 아니라 보통 값. 옛 저장은 p.days 가 730 넘으면 할인 없음). savever1207 SCHEMA 3.
   글: 26개 언어 키(아래 TX). 새 8개 언어(hi·ms·nl·sv·cs·hu·fil·ro)는 영어. 소리 없음(효과음 호출 안 함). */
(function () {
'use strict';
if (window.__TECHCOST1211) return; window.__TECHCOST1211 = true;
if (typeof TECH === 'undefined' || typeof techCost !== 'function') return;

/* ---- 조정값(TUNE) — 시뮬(도구\sim.js)으로 맞춘 값. 바꾸면 설계서 표도 다시 돌린다 ---- */
const TUNE = {
  on: true,                                        // false = 바꾸기 전과 같음(연구비 0)
  ppp: [0, 16, 24, 36, 52, 72, 96, 124, 160],      // 시대별 연구점 1점 값(냥): 1 조선 전기 … 8 미래
  iref: 400, alpha: 1, wmax: 80,                   // 나라 살림 배수 W
  incN: 6,                                         // 월 수입 평균(지수 평균) 기간(달)
  earlyDays: 730, earlyMul: 0.1,                   // 처음 2년(게임 날짜 730일) 90% 할인 — 초반이 막히지 않게
  shortMode: 'slow',                               // 돈이 모자랄 때: 'slow' = 가진 만큼만 진척 / 'stop' = 그 달 몫을 다 못 내면 멈춤
  capOpts: [0, 0.25, 0.5, 1], capDefault: 2,       // 나라 연구비 한 달 한도(가진 돈의 몫): 끔·25%·50%·전부. 기본 50%
  minPartial: 0.05,                                // 직접 연구: 값의 5% 도 없으면 시작 못 함
  acad: true,                                      // 서원 맡긴 연구(estate acadAuto)에도 값을 매긴다
  personal: true,                                  // 직접 연구(doResearch)에도 값을 매긴다
  // 2차(12/11 마스터 결정): 값을 안 내고 기술을 얻는 길(탐험 연구점·사건·퀘스트·왕비 선택 등) → 기술 하나당 연구 진척 freeShare 까지만, 나머지는 연구비
  freeCap: true, freeShare: 0.4, freeMin: 0.3, freeMax: 0.5,
  // 서양 사절 기술값 = max(옛 값 연구점×40, 연구점 × 시대 1점 값 × W × westMul) — 그 시대 연구비보다 싸지 않게(처음 2년 할인은 안 붙음)
  westMul: 1.2,
  // 유학(서원 「유학 연구」) 학비 = max(옛 학비 800·2,500·6,000, 그 단계 기술 연구비(할인 없이) × yuhakMul)
  yuhakMul: 1
};

/* ---- 글 (26개 언어). 순서: KEYS. 새 8개 언어는 없으면 영어 ---- */
const KEYS = ['unit', 'cost', 'rate', 'realm', 'early', 'nat', 'last', 'slow', 'stop', 'cap', 'off', 'all', 'short', 'partial', 'paid', 'news', 'offnews', 'none', 'free', 'freeCap'];
const TX0 = {
 ko: ['냥', '연구비 {c}냥 · 남은 {r}냥', '1점 {u}냥', ' × 나라 살림 {w}배', ' · 처음 2년 90% 할인', '나라 연구 월 지출 약 {x}냥 · 월 연구력 {np}점', '지난달 연구비 {y}냥', '돈이 모자라 연구가 {p}% 속도로 느려졌다', '돈이 모자라 나라 연구가 멈췄다', '한 달 한도', '끔', '전부', '연구비가 모자란다 — 필요 {c}냥 · 가진 돈 {m}냥', '가진 {m}냥으로 일부만 연구한다 — {p}%', '연구비 {c}냥을 냈다', '연구비가 모자라 나라 연구가 느려졌다 — {p}%', '나라 연구비 한도가 「끔」이라 나라 연구가 멈춰 있다', '목표 없음', '「{n}」 연구 진척 {p}%를 얻었다 — 나머지는 연구비를 내고 연구한다', '「{n}」 연구비 없이 얻는 진척은 {p}%까지 — 나머지는 연구비를 내고 연구한다'],
 en: ['nyang', 'Research cost {c} nyang · {r} left', '{u} per point', ' × realm size {w}', ' · first 2 years 90% off', 'National research spends about {x} nyang a month · {np} points a month', 'Last month: {y} nyang', 'Short of money: research slowed to {p}%', 'Short of money: national research stopped', 'Monthly limit', 'Off', 'All', 'Not enough money for research — need {c} · have {m}', 'Researching part of it with your {m} nyang — {p}%', 'Paid {c} nyang for research', 'Short of money: national research slowed — {p}%', 'National research budget is Off — national research is paused', 'No target', 'Gained {p}% research progress on "{n}" — research the rest by paying for it', 'Free progress on "{n}" is capped at {p}% — research the rest by paying for it'],
 ja: ['両', '研究費 {c}両 · 残り {r}両', '1点 {u}両', ' × 国の規模 {w}倍', ' · 最初の2年は90%引き', '国の研究 月の支出 約{x}両 · 月の研究力 {np}点', '先月の研究費 {y}両', '資金不足で研究が{p}%の速さに落ちた', '資金不足で国の研究が止まった', '月の上限', '止める', '全部', '研究費が足りない — 必要 {c}両 · 所持 {m}両', '手持ちの{m}両で一部だけ研究する — {p}%', '研究費 {c}両を払った', '資金不足で国の研究が遅れた — {p}%', '国の研究費の上限が「止める」なので国の研究は止まっている', '目標なし', '「{n}」の研究進度{p}%を得た — 残りは研究費を払って研究する', '「{n}」の無料の進度は{p}%まで — 残りは研究費を払って研究する'],
 'zh-CN': ['两', '研究费 {c}两 · 剩余 {r}两', '每点 {u}两', ' × 国家规模 {w}倍', ' · 前2年减免90%', '国家研究 每月支出约{x}两 · 月研究力 {np}点', '上月研究费 {y}两', '资金不足，研究降到{p}%速度', '资金不足，国家研究停止', '每月上限', '关闭', '全部', '研究费不足 — 需要 {c}两 · 现有 {m}两', '用手头的{m}两只研究一部分 — {p}%', '支付研究费 {c}两', '资金不足，国家研究变慢 — {p}%', '国家研究费上限为「关闭」，国家研究暂停', '无目标', '获得「{n}」研究进度{p}% — 其余需支付研究费研究', '「{n}」免费进度最多{p}% — 其余需支付研究费研究'],
 'zh-TW': ['兩', '研究費 {c}兩 · 剩餘 {r}兩', '每點 {u}兩', ' × 國家規模 {w}倍', ' · 前2年減免90%', '國家研究 每月支出約{x}兩 · 月研究力 {np}點', '上月研究費 {y}兩', '資金不足，研究降到{p}%速度', '資金不足，國家研究停止', '每月上限', '關閉', '全部', '研究費不足 — 需要 {c}兩 · 現有 {m}兩', '用手頭的{m}兩只研究一部分 — {p}%', '支付研究費 {c}兩', '資金不足，國家研究變慢 — {p}%', '國家研究費上限為「關閉」，國家研究暫停', '無目標', '獲得「{n}」研究進度{p}% — 其餘需支付研究費研究', '「{n}」免費進度最多{p}% — 其餘需支付研究費研究'],
 es: ['nyang', 'Coste de investigación {c} nyang · quedan {r}', '{u} por punto', ' × tamaño del reino {w}', ' · 90% menos los 2 primeros años', 'La investigación nacional gasta unos {x} nyang al mes · {np} puntos al mes', 'Mes pasado: {y} nyang', 'Falta dinero: la investigación va al {p}%', 'Falta dinero: la investigación nacional se detuvo', 'Límite mensual', 'Apagado', 'Todo', 'No hay dinero para investigar — hace falta {c} · tienes {m}', 'Investigas solo una parte con tus {m} nyang — {p}%', 'Pagaste {c} nyang de investigación', 'Falta dinero: la investigación nacional se frenó — {p}%', 'El presupuesto de investigación nacional está apagado: la investigación nacional está en pausa', 'Sin objetivo', 'Obtienes un {p}% de progreso en «{n}» — el resto se investiga pagando', 'El progreso gratis en «{n}» llega como mucho al {p}% — el resto se investiga pagando'],
 pt: ['nyang', 'Custo da pesquisa {c} nyang · faltam {r}', '{u} por ponto', ' × tamanho do reino {w}', ' · 90% a menos nos 2 primeiros anos', 'A pesquisa nacional gasta cerca de {x} nyang por mês · {np} pontos por mês', 'Mês passado: {y} nyang', 'Falta dinheiro: a pesquisa caiu para {p}%', 'Falta dinheiro: a pesquisa nacional parou', 'Limite mensal', 'Desligado', 'Tudo', 'Dinheiro insuficiente para pesquisar — precisa {c} · tem {m}', 'Pesquisando só uma parte com seus {m} nyang — {p}%', 'Pagou {c} nyang de pesquisa', 'Falta dinheiro: a pesquisa nacional desacelerou — {p}%', 'O orçamento da pesquisa nacional está desligado: a pesquisa nacional está parada', 'Sem objetivo', 'Ganhou {p}% de progresso em «{n}» — o resto se pesquisa pagando', 'O progresso grátis em «{n}» vai até {p}% — o resto se pesquisa pagando'],
 de: ['Nyang', 'Forschungskosten {c} Nyang · noch {r}', '{u} pro Punkt', ' × Reichsgröße {w}', ' · erste 2 Jahre 90 % günstiger', 'Staatsforschung kostet etwa {x} Nyang im Monat · {np} Punkte im Monat', 'Letzter Monat: {y} Nyang', 'Zu wenig Geld: Forschung auf {p} % verlangsamt', 'Zu wenig Geld: Staatsforschung gestoppt', 'Monatslimit', 'Aus', 'Alles', 'Zu wenig Geld für die Forschung — nötig {c} · vorhanden {m}', 'Du erforschst mit deinen {m} Nyang nur einen Teil — {p} %', '{c} Nyang Forschungskosten bezahlt', 'Zu wenig Geld: Staatsforschung verlangsamt — {p} %', 'Das Budget der Staatsforschung ist aus — die Staatsforschung ruht', 'Kein Ziel', '{p} % Forschungsfortschritt für „{n}“ erhalten — den Rest gegen Bezahlung erforschen', 'Kostenloser Fortschritt für „{n}“ höchstens {p} % — den Rest gegen Bezahlung erforschen'],
 fr: ['nyang', 'Coût de recherche {c} nyang · reste {r}', '{u} par point', ' × taille du royaume {w}', ' · 90 % de remise les 2 premières années', 'La recherche nationale coûte environ {x} nyang par mois · {np} points par mois', 'Mois dernier : {y} nyang', 'Manque d’argent : recherche ralentie à {p} %', 'Manque d’argent : recherche nationale arrêtée', 'Plafond mensuel', 'Arrêt', 'Tout', 'Pas assez d’argent pour la recherche — il faut {c} · vous avez {m}', 'Vous ne recherchez qu’une partie avec vos {m} nyang — {p} %', '{c} nyang de recherche payés', 'Manque d’argent : recherche nationale ralentie — {p} %', 'Le budget de recherche nationale est à l’arrêt : la recherche nationale est en pause', 'Aucun objectif', '{p} % de progrès obtenus sur « {n} » — le reste se recherche en payant', 'Le progrès gratuit sur « {n} » est limité à {p} % — le reste se recherche en payant'],
 ru: ['нян', 'Стоимость исследования {c} нян · осталось {r}', '{u} за очко', ' × размер страны {w}', ' · первые 2 года скидка 90%', 'Государственные исследования тратят около {x} нян в месяц · {np} очков в месяц', 'Прошлый месяц: {y} нян', 'Не хватает денег: исследование замедлилось до {p}%', 'Не хватает денег: государственные исследования остановлены', 'Месячный лимит', 'Выключено', 'Всё', 'Не хватает денег на исследование — нужно {c} · есть {m}', 'Исследуете только часть на свои {m} нян — {p}%', 'Оплачено {c} нян за исследование', 'Не хватает денег: государственные исследования замедлились — {p}%', 'Бюджет государственных исследований выключен — они на паузе', 'Нет цели', 'Получено {p}% прогресса по «{n}» — остальное исследуйте за деньги', 'Бесплатный прогресс по «{n}» — не больше {p}% — остальное исследуйте за деньги'],
 vi: ['兩', 'Chi phí nghiên cứu {c} 兩 · còn {r}', '{u} mỗi điểm', ' × quy mô quốc gia {w}', ' · 2 năm đầu giảm 90%', 'Nghiên cứu quốc gia tốn khoảng {x} 兩 mỗi tháng · {np} điểm mỗi tháng', 'Tháng trước: {y} 兩', 'Thiếu tiền: nghiên cứu chậm còn {p}%', 'Thiếu tiền: nghiên cứu quốc gia dừng lại', 'Hạn mức tháng', 'Tắt', 'Tất cả', 'Không đủ tiền nghiên cứu — cần {c} · có {m}', 'Chỉ nghiên cứu một phần bằng {m} 兩 đang có — {p}%', 'Đã trả {c} 兩 tiền nghiên cứu', 'Thiếu tiền: nghiên cứu quốc gia chậm lại — {p}%', 'Ngân sách nghiên cứu quốc gia đang tắt — nghiên cứu quốc gia tạm dừng', 'Chưa có mục tiêu', 'Được {p}% tiến độ nghiên cứu "{n}" — phần còn lại phải trả tiền nghiên cứu', 'Tiến độ miễn phí cho "{n}" tối đa {p}% — phần còn lại phải trả tiền nghiên cứu'],
 id: ['nyang', 'Biaya riset {c} nyang · sisa {r}', '{u} per poin', ' × ukuran negeri {w}', ' · 2 tahun pertama diskon 90%', 'Riset negara memakan sekitar {x} nyang sebulan · {np} poin sebulan', 'Bulan lalu: {y} nyang', 'Uang kurang: riset melambat ke {p}%', 'Uang kurang: riset negara berhenti', 'Batas bulanan', 'Mati', 'Semua', 'Uang tidak cukup untuk riset — perlu {c} · punya {m}', 'Meriset sebagian saja dengan {m} nyang milikmu — {p}%', 'Membayar {c} nyang untuk riset', 'Uang kurang: riset negara melambat — {p}%', 'Anggaran riset negara mati — riset negara berhenti sementara', 'Tanpa sasaran', 'Mendapat {p}% kemajuan riset "{n}" — sisanya diriset dengan membayar', 'Kemajuan gratis untuk "{n}" paling banyak {p}% — sisanya diriset dengan membayar'],
 tr: ['nyang', 'Araştırma maliyeti {c} nyang · kalan {r}', 'Puan başı {u}', ' × devlet büyüklüğü {w}', ' · ilk 2 yıl %90 indirim', 'Devlet araştırması ayda yaklaşık {x} nyang harcar · ayda {np} puan', 'Geçen ay: {y} nyang', 'Para yetmiyor: araştırma %{p} hıza düştü', 'Para yetmiyor: devlet araştırması durdu', 'Aylık sınır', 'Kapalı', 'Hepsi', 'Araştırma için para yetmiyor — gereken {c} · elde {m}', 'Elindeki {m} nyang ile yalnızca bir kısmını araştırıyorsun — %{p}', 'Araştırma için {c} nyang ödendi', 'Para yetmiyor: devlet araştırması yavaşladı — %{p}', 'Devlet araştırma bütçesi kapalı — devlet araştırması duraklatıldı', 'Hedef yok', '"{n}" için %{p} araştırma ilerlemesi kazanıldı — gerisi parayla araştırılır', '"{n}" için bedava ilerleme en fazla %{p} — gerisi parayla araştırılır'],
 pl: ['nyang', 'Koszt badań {c} nyang · zostało {r}', '{u} za punkt', ' × wielkość państwa {w}', ' · pierwsze 2 lata 90% taniej', 'Badania państwowe kosztują około {x} nyang miesięcznie · {np} punktów miesięcznie', 'Zeszły miesiąc: {y} nyang', 'Brak pieniędzy: badania zwolniły do {p}%', 'Brak pieniędzy: badania państwowe stanęły', 'Limit miesięczny', 'Wyłączone', 'Wszystko', 'Za mało pieniędzy na badania — potrzeba {c} · masz {m}', 'Badasz tylko część za swoje {m} nyang — {p}%', 'Zapłacono {c} nyang za badania', 'Brak pieniędzy: badania państwowe zwolniły — {p}%', 'Budżet badań państwowych jest wyłączony — badania państwowe wstrzymane', 'Brak celu', 'Zdobyto {p}% postępu badań nad „{n}” — resztę trzeba opłacić', 'Darmowy postęp nad „{n}” to najwyżej {p}% — resztę trzeba opłacić'],
 it: ['nyang', 'Costo della ricerca {c} nyang · restano {r}', '{u} per punto', ' × dimensione del regno {w}', ' · primi 2 anni sconto del 90%', 'La ricerca nazionale costa circa {x} nyang al mese · {np} punti al mese', 'Mese scorso: {y} nyang', 'Mancano soldi: ricerca rallentata al {p}%', 'Mancano soldi: ricerca nazionale ferma', 'Limite mensile', 'Spento', 'Tutto', 'Soldi insufficienti per la ricerca — servono {c} · hai {m}', 'Ricerchi solo una parte con i tuoi {m} nyang — {p}%', 'Pagati {c} nyang di ricerca', 'Mancano soldi: ricerca nazionale rallentata — {p}%', 'Il budget della ricerca nazionale è spento: la ricerca nazionale è in pausa', 'Nessun obiettivo', 'Ottenuto il {p}% di progresso su «{n}» — il resto si ricerca pagando', 'Il progresso gratuito su «{n}» arriva al massimo al {p}% — il resto si ricerca pagando'],
 uk: ['нян', 'Вартість дослідження {c} нян · лишилось {r}', '{u} за очко', ' × розмір держави {w}', ' · перші 2 роки знижка 90%', 'Державні дослідження витрачають близько {x} нян на місяць · {np} очок на місяць', 'Минулий місяць: {y} нян', 'Бракує грошей: дослідження сповільнилось до {p}%', 'Бракує грошей: державні дослідження зупинено', 'Місячний ліміт', 'Вимкнено', 'Усе', 'Бракує грошей на дослідження — треба {c} · є {m}', 'Досліджуєте лише частину за свої {m} нян — {p}%', 'Сплачено {c} нян за дослідження', 'Бракує грошей: державні дослідження сповільнились — {p}%', 'Бюджет державних досліджень вимкнено — вони на паузі', 'Немає мети', 'Отримано {p}% поступу з «{n}» — решту досліджуйте за гроші', 'Безкоштовний поступ з «{n}» — не більше {p}% — решту досліджуйте за гроші'],
 th: ['นยาง', 'ค่าวิจัย {c} นยาง · เหลือ {r}', 'แต้มละ {u}', ' × ขนาดแผ่นดิน {w}', ' · 2 ปีแรกลด 90%', 'งานวิจัยของชาติใช้ราว {x} นยาง/เดือน · {np} แต้ม/เดือน', 'เดือนที่แล้ว: {y} นยาง', 'เงินไม่พอ: การวิจัยช้าลงเหลือ {p}%', 'เงินไม่พอ: งานวิจัยของชาติหยุดลง', 'เพดานต่อเดือน', 'ปิด', 'ทั้งหมด', 'เงินไม่พอสำหรับการวิจัย — ต้องใช้ {c} · มี {m}', 'วิจัยได้เพียงบางส่วนด้วยเงิน {m} นยาง — {p}%', 'จ่ายค่าวิจัย {c} นยาง', 'เงินไม่พอ: งานวิจัยของชาติช้าลง — {p}%', 'งบวิจัยของชาติถูกปิด — งานวิจัยของชาติหยุดชั่วคราว', 'ไม่มีเป้าหมาย', 'ได้ความคืบหน้าการวิจัย "{n}" {p}% — ส่วนที่เหลือต้องจ่ายค่าวิจัย', 'ความคืบหน้าฟรีของ "{n}" ได้สูงสุด {p}% — ส่วนที่เหลือต้องจ่ายค่าวิจัย'],
 ar: ['نيانغ', 'تكلفة البحث {c} نيانغ · المتبقي {r}', '{u} لكل نقطة', ' × حجم الدولة {w}', ' · خصم 90% في أول سنتين', 'بحث الدولة ينفق نحو {x} نيانغ شهريًا · {np} نقطة شهريًا', 'الشهر الماضي: {y} نيانغ', 'المال لا يكفي: تباطأ البحث إلى {p}%', 'المال لا يكفي: توقف بحث الدولة', 'الحد الشهري', 'إيقاف', 'الكل', 'المال لا يكفي للبحث — المطلوب {c} · لديك {m}', 'تبحث جزءًا فقط بما لديك من {m} نيانغ — {p}%', 'دفعت {c} نيانغ للبحث', 'المال لا يكفي: تباطأ بحث الدولة — {p}%', 'ميزانية بحث الدولة متوقفة — بحث الدولة متوقف مؤقتًا', 'لا هدف', 'حصلت على {p}% من تقدم بحث «{n}» — ابحث الباقي بالدفع', 'التقدم المجاني في «{n}» حده {p}% — ابحث الباقي بالدفع']
};
const NEW8 = ['hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];   // 새 8개 언어: 영어(번역 목록은 번역키_새8개언어.md)
const TX = {}; for (const l in TX0) { TX[l] = {}; KEYS.forEach((k, i) => { TX[l][k] = TX0[l][i]; }); }
const curLang = () => { try { return (typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : window.LANG) || document.documentElement.lang || 'ko'; } catch (e) { return window.LANG || 'ko'; } };
function L(k, v) {
  const l = curLang(); const tab = TX[l] || TX[String(l).slice(0, 2)] || (l === 'zh-cn' ? TX['zh-CN'] : l === 'zh-tw' ? TX['zh-TW'] : null) || TX.en;
  let s = (tab && tab[k]) || TX.en[k] || k;
  if (v) for (const n in v) s = s.split('{' + n + '}').join(v[n]);
  return s;
}
const fmtN = n => { n = Math.round(+n || 0); try { return n.toLocaleString(curLang() === 'ko' ? 'ko-KR' : 'en-US'); } catch (e) { return String(n); } };
const money = n => { const u = L('unit'); return fmtN(n) + (/^[가-힣両两兩]/.test(u) ? '' : ' ') + u; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---- 저장 칸 ---- */
function defState() { return { v: 1, on: true, cap: TUNE.capDefault, inc: null, lastInc: 0, spent: 0, mSpent: 0, last: null, short: 0, free: {} }; }
function st() {
  if (typeof G === 'undefined' || !G) return defState();
  let s = G.tc1211;
  if (!s || typeof s !== 'object') { s = G.tc1211 = defState(); }
  const d = defState(); for (const k in d) if (!(k in s) || s[k] === undefined) s[k] = d[k];
  if (!(s.cap >= 0 && s.cap < TUNE.capOpts.length)) s.cap = TUNE.capDefault;
  if (!s.free || typeof s.free !== 'object') s.free = {};   // 2차: 기술별 연구비 없이 얻은 진척(옛 저장엔 없음 → 빈 칸, 이미 받은 기술은 그대로)
  if (s.inc == null || !isFinite(s.inc)) s.inc = estIncome();
  return s;
}
function estIncome() {   // 처음 한 번: 영지 세수 공식(game.js monthly 와 같은 식)으로 어림
  try { let s = 0; const tb = typeof techBonus === 'function' ? techBonus().tax : 0; for (const c of (typeof owned === 'function' ? owned() : [])) s += c.pop / (typeof POPK !== 'undefined' ? POPK : 30) / 65 * (0.4 + c.biz / 90 + c.agri / 120) * (1 + tb); return Math.max(0, Math.round(s * 1.2)); } catch (e) { return 0; }
}
const hasG = () => typeof G !== 'undefined' && G && G.p && Array.isArray(G.p.techs);
const active = () => TUNE.on && hasG();

/* ---- 값 ---- */
function era(t) { return Math.max(1, Math.min(8, (t && t.t) | 0 || 1)); }
function realmMul() { const s = st(); return Math.min(TUNE.wmax, Math.max(1, Math.pow(Math.max(0, s.inc) / TUNE.iref, TUNE.alpha))); }
function earlyOn() { const d = hasG() ? G.p.days : null; return typeof d === 'number' && isFinite(d) && d < TUNE.earlyDays; }
function perPt(t) { if (!TUNE.on || !t) return 0; return TUNE.ppp[era(t)] * realmMul() * (earlyOn() ? TUNE.earlyMul : 1); }
function pts(t) { try { return techCost(t); } catch (e) { return 0; } }
function prog(t) { return (hasG() && G.p.research && +G.p.research[t.id]) || 0; }
function fullCost(t) { return Math.round(pts(t) * perPt(t)); }
function leftNat(t) { return Math.max(0, Math.round((pts(t) - prog(t)) * perPt(t))); }
function leftPersonal(t) { const P = pts(t); if (!P) return 0; const left = 1 - Math.min(0.9, prog(t) / P); return Math.max(0, Math.round(fullCost(t) * left)); }
function capShare() { const s = st(); return TUNE.capOpts[s.cap] != null ? TUNE.capOpts[s.cap] : 0.5; }
/* 이 달 나라 연구 예상 지출: 월 연구력 × 목표의 1점 값 */
function natPlan() {
  if (!hasG()) return { np: 0, x: 0, t: null };
  let np = 0; try { np = typeof nationalResearch === 'function' ? nationalResearch() : 0; } catch (e) { }
  const id = G.nrt || G.rt; const t = id && TECH[id] && !G.p.techs.includes(id) ? TECH[id] : null;
  const x = t ? Math.min(np, Math.max(0, pts(t) - prog(t))) * perPt(t) : 0;
  return { np, x: Math.round(x), t };
}

const depth = { mr: 0, aa: 0, dr: 0, mo: 0 };   // 다른 파일이 감싼 뒤 다시 감싸도 두 번 내지 않게
let paidCtx = 0;   // 값을 내는 길(나라 연구·서원·직접 연구·서양 사절 구매) 안이면 > 0

/* ---- 2차: 연구비 없이 얻는 진척 막기 ----
   값을 내는 길 밖에서 연구 진척이 늘면(탐험 연구점·사건·퀘스트·왕비 선택 등) 「공짜 진척」으로 보고 기술 하나당 freeShare(기본 40%)까지만 남긴다.
   finishTech 를 값 안 낸 길에서 부르면(기술을 통째로 주는 사건 등) 진척 freeShare 만 주고 끝내지 않는다. 유학 기술(t.yuhak)은 학비를 냈으므로 그대로.
   옛 저장·새 판: 불러온 때의 진척은 그대로 인정(되돌리지 않음). */
function freeShare() { return Math.min(TUNE.freeMax, Math.max(TUNE.freeMin, +TUNE.freeShare || 0.4)); }
let seen = null, seenFor = null; const told = {};
function remember() { if (!hasG()) return; seen = Object.assign({}, G.p.research || {}); seenFor = G.p; }
function tell(key, t, txt) { const k = key + ':' + t.id + ':' + G.y + ':' + G.m; if (told[k]) return; told[k] = 1; try { G.news.push(txt); } catch (e) { } }
function auditFree() {
  if (!active() || !TUNE.freeCap) { remember(); return; }
  const p = G.p; if (!p.research) return;
  if (!seen || seenFor !== p) { remember(); return; }
  const s = st(); const sh = freeShare();
  for (const id in p.research) {
    const now = +p.research[id] || 0, was = +seen[id] || 0; if (!(now > was + 1e-9)) continue;
    const t = TECH[id]; if (!t || t.yuhak) continue;
    const used = +s.free[id] || 0, allow = Math.max(0, pts(t) * sh - used), g = now - was;
    if (g > allow + 1e-9) { p.research[id] = was + allow; tell('cap', t, L('freeCap', { n: t.n, p: Math.round(sh * 100) })); }
    s.free[id] = used + Math.min(g, allow);
  }
  remember();
}
function wrapFinish() {
  if (typeof finishTech !== 'function' || finishTech.__tc1211) return;
  const _ft = finishTech;
  const w = function (t, quiet) {
    if (!active() || !TUNE.freeCap || paidCtx > 0 || !t || !t.id || !TECH[t.id] || t.yuhak || G.p.techs.includes(t.id)) return _ft.apply(this, arguments);
    const p = G.p; const P = pts(t); const rt0 = G.rt, nrt0 = G.nrt; const n0 = Array.isArray(G.news) ? G.news.length : 0;
    const filled = prog(t) >= P - 1e-9;   // 연구점으로 채워서 부른 것(탐험 등) / 아니면 기술을 통째로 주는 것
    auditFree();
    if (!filled) { const s = st(); const used = +s.free[t.id] || 0; const cur = prog(t); const add = Math.max(0, Math.min(P * freeShare() - used, P - cur)); if (add > 0) { p.research[t.id] = cur + add; s.free[t.id] = used + add; } remember(); }
    if (prog(t) >= P - 1e-9) { paidCtx++; try { return _ft.apply(this, arguments); } finally { paidCtx--; remember(); } }   // 낸 진척 + 허용 몫으로 다 찼으면 끝
    const pct = Math.round(prog(t) / Math.max(1e-9, P) * 100);
    tell('free', t, L('free', { n: t.n, p: pct }));
    // 부른 쪽이 「끝났다」고 바로 알리거나 다음 목표로 넘기면 되돌린다
    Promise.resolve().then(() => { try {
      if (G.p.techs.includes(t.id)) return;
      if (rt0 === t.id && G.rt !== rt0) G.rt = rt0; if (nrt0 === t.id && G.nrt !== nrt0) G.nrt = nrt0;
      if (Array.isArray(G.news)) for (let i = n0; i < G.news.length; i++) { const x = G.news[i]; if (typeof x === 'string' && x.indexOf(t.n) >= 0 && x.indexOf(L('free', { n: t.n, p: pct })) < 0) G.news[i] = (x[0] === '!' ? '!' : '') + L('free', { n: t.n, p: pct }); }
    } catch (e) { } });
    return undefined;
  };
  w.__tc1211 = true; window.finishTech = w;
}
/* ---- 2차: 서양 사절 기술값 = 그 시대 연구비보다 싸지 않게 ---- */
function westPrice(t) { const P = pts(t); const old = Math.round(P * 40); if (!TUNE.on) return old; return Math.max(old, Math.ceil(P * TUNE.ppp[era(t)] * realmMul() * TUNE.westMul)); }
function wrapWest() {
  if (typeof westWin !== 'function' || westWin.__tc1211) return;
  const _ww = westWin;
  const w = function () { const r = _ww.apply(this, arguments); try { if (active()) fixWest(); } catch (e) { console.error('[techcost1211]', e); } return r; };
  w.__tc1211 = true; window.westWin = w;
}
function fixWest() {
  const win = document.getElementById('win'); const tbl = win && win.querySelector('table.tbl'); if (!tbl || tbl.dataset.tc) return;
  const offers = G.westOffer || []; const p = G.p; const F = typeof fmt === 'function' ? fmt : fmtN; let any = false;
  tbl.querySelectorAll('button[data-w]').forEach(b => {
    const o = offers[+b.dataset.w]; const t = o && o.k === 'tech' && o.tid && TECH[o.tid]; if (!t) return; any = true;
    const old = techCost(t) * 40, np = westPrice(t); const td = b.closest('tr') && b.closest('tr').querySelector('td');
    if (td) { const a = String(F(old)); const i = td.innerHTML.lastIndexOf(a); if (i >= 0) td.innerHTML = td.innerHTML.slice(0, i) + String(F(np)) + td.innerHTML.slice(i + a.length); }
    b.disabled = !(p.money >= np); b.dataset.tcPrice = np;
  });
  if (!any) return; tbl.dataset.tc = 1;
  tbl.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('button[data-w]'); if (!b || !b.dataset.tcPrice) return;
    e.stopPropagation(); e.preventDefault();
    const i = +b.dataset.w; const o = (G.westOffer || [])[i]; const t = o && TECH[o.tid]; const np = westPrice(t || {}); if (!t || !(G.p.money >= np)) return;
    G.p.money -= np; const s = st(); s.spent += np; s.mSpent += np;
    paidCtx++; try { await finishTech(t); } finally { paidCtx--; remember(); }
    G.westOffer.splice(i, 1); try { if (typeof toast === 'function') toast(L('paid', { c: fmtN(np) })); } catch (x) { }
    try { refresh(); } catch (x) { } westWin();
  }, true);
}
/* ---- 2차: 유학 학비 (yuhak1207.js 가 부른다) ---- */
function yuhakFee(t, base) { if (!TUNE.on || !t) return base; return Math.max(base || 0, Math.ceil(pts(t) * TUNE.ppp[era(t)] * realmMul() * TUNE.yuhakMul)); }
/* ---- 정산: fn 을 부르기 전후 연구 진척 차이만큼 낸다. 돈이 모자라면 덜 끝난 진척을 되돌린다 ---- */
function snapshot() { const p = G.p; return { r: Object.assign({}, p.research || {}), had: new Set(p.techs) }; }
function settle(snap, kind) {
  const p = G.p; const gains = [];
  const ids = new Set(Object.keys(p.research || {})); for (const id of p.techs) if (!snap.had.has(id)) ids.add(id);
  for (const id of ids) {
    const t = TECH[id]; if (!t) continue;
    const fin = p.techs.includes(id) && !snap.had.has(id);
    const g = fin ? Math.max(0, pts(t) - (+snap.r[id] || 0)) : Math.max(0, (+p.research[id] || 0) - (+snap.r[id] || 0));
    if (g > 0) gains.push({ id, t, g, fin, u: perPt(t) });
  }
  let cost = 0; for (const x of gains) cost += x.g * x.u;
  cost = Math.round(cost); let paid = Math.min(cost, Math.max(0, Math.floor(p.money)));
  let unpaid = cost - paid;
  if (unpaid > 0) {   // 덜 끝난 것부터 되돌린다(끝난 기술은 되돌리지 않음 — 그 몫만큼은 공짜로 남는다, 기록)
    for (const x of gains.filter(z => !z.fin)) { if (unpaid <= 0) break; const back = Math.min(x.g, unpaid / Math.max(1e-9, x.u)); p.research[x.id] = Math.max(0, (+p.research[x.id] || 0) - back); unpaid -= back * x.u; }
    if (unpaid > 0.5) st().short += Math.round(unpaid);
  }
  p.money -= paid;
  const s = st(); s.spent += paid; s.mSpent += paid;
  return paid;
}

/* ---- ① 나라 연구(매달): 그 달 몫을 다 못 내면 가진 만큼만(느려짐) ---- */
function wrapMonthlyResearch() {
  if (typeof monthlyResearch !== 'function' || monthlyResearch.__tc1211) return;
  const _mr = monthlyResearch;
  const w = function () {
    if (!active() || depth.mr) return _mr.apply(this, arguments);
    depth.mr++; paidCtx++; auditFree(); try {
    const p = G.p; const s = st(); const plan = natPlan(); const np0 = plan.np;
    const budget = Math.max(0, Math.floor(p.money * capShare()));
    let f = 1;
    if (capShare() <= 0) f = 0;
    else if (plan.t && plan.x > 0 && budget < plan.x) f = TUNE.shortMode === 'stop' ? 0 : budget / plan.x;
    const snap = snapshot(); const NR = window.nationalResearch; let r;
    if (f < 1) { const cut = Math.max(0, Math.floor(np0 * f)); window.nationalResearch = function () { return cut; }; }
    try { r = _mr.apply(this, arguments); } finally { if (f < 1) window.nationalResearch = NR; }
    const paid = settle(snap, 'nat');
    s.last = { y: G.y, m: G.m, paid, f: +f.toFixed(3), np: np0, t: plan.t ? plan.t.id : null };
    if (plan.t && np0 > 0 && f < 1) { try { G.news.push(capShare() <= 0 ? L('offnews') : L('news', { p: Math.round(f * 100) })); } catch (e) { } }
    return r;
    } finally { depth.mr--; paidCtx--; remember(); }
  };
  w.__tc1211 = true; window.monthlyResearch = w;
}
/* ---- ② 서원 맡긴 연구(estate acadAuto): 한도 안에서 값을 낼 수 있는 기술만 고르게 하고, 쓴 만큼 낸다 ---- */
function wrapAcad() {
  if (typeof acadAuto !== 'function' || acadAuto.__tc1211) return;
  const _aa = acadAuto;
  const w = function () {
    if (!active() || !TUNE.acad || depth.aa) return _aa.apply(this, arguments);
    depth.aa++; paidCtx++; auditFree(); try {
    const p = G.p;
    const budget = capShare() <= 0 ? 0 : Math.max(0, Math.floor(p.money * capShare()));   // 나라 연구가 먼저 낸 뒤 남은 돈의 한도 몫
    const TA = window.techAvailable; const snap = snapshot(); let r;
    window.techAvailable = function (pp, t) { if (!TA.apply(this, arguments)) return false; try { return leftNat(t) <= budget; } catch (e) { return true; } };
    try { r = _aa.apply(this, arguments); } finally { window.techAvailable = TA; }
    settle(snap, 'acad');
    return r;
    } finally { depth.aa--; paidCtx--; remember(); }
  };
  w.__tc1211 = true; window.acadAuto = w;
}
/* ---- ③ 직접 연구(서원 「연구하기」): 시작할 때 남은 값을 한 번에. 모자라면 가진 만큼 일부만 ---- */
function wrapDoResearch() {
  if (typeof doResearch !== 'function' || doResearch.__tc1211) return;
  const _dr = doResearch;
  const w = async function (t) {
    if (!active() || !TUNE.personal || !t || G.p.techs.includes(t.id) || depth.dr) return _dr.apply(this, arguments);
    depth.dr++; paidCtx++; auditFree(); try {
    const p = G.p; const s = st(); const c = leftPersonal(t);
    if (c <= 0) return await _dr.apply(this, arguments);   // await: 끝날 때까지 「값 낸 길」로 둔다(finishTech 가 공짜로 보지 않게)
    if (p.money >= c) {
      p.money -= c; s.spent += c;
      try { if (typeof toast === 'function') toast(L('paid', { c: fmtN(c) })); } catch (e) { }
      return await _dr.apply(this, arguments);
    }
    const sayF = typeof say === 'function' ? say : async () => { };
    const f = Math.max(0, p.money) / c;
    if (TUNE.shortMode === 'stop' || f < TUNE.minPartial) { await sayF(L('short', { c: fmtN(c), m: fmtN(p.money) })); return; }
    const est = typeof estDays === 'function' ? estDays(t) : 10;
    const days = Math.max(1, Math.round(est * f)); const sta = Math.min(60, Math.round(days * 1.5));
    if (typeof useDay === 'function' && !(await useDay(sta))) return;
    const pay = Math.floor(p.money); p.money -= pay; s.spent += pay;
    const P = pts(t), cur = prog(t); const add = Math.max(0, (P - cur) * f * 0.999);
    p.research[t.id] = Math.min(P - 0.5, cur + add);
    await sayF(L('short', { c: fmtN(c), m: fmtN(pay) }) + ' — ' + L('partial', { m: fmtN(pay), p: Math.round(f * 100) }));
    if (typeof spend === 'function') await spend(days, sta);
    } finally { depth.dr--; paidCtx--; remember(); }
  };
  w.__tc1211 = true; window.doResearch = w;
}
/* ---- ④ 월 수입 평균(나라 살림 배수 W 의 바탕): monthly 앞뒤 돈 차이 + 그 달 낸 연구비 ---- */
function wrapMonthly() {
  if (typeof monthly !== 'function' || monthly.__tc1211) return;
  const _mo = monthly;
  const w = function () {
    if (!hasG() || depth.mo) return _mo.apply(this, arguments);
    const s = st(); const m0 = +G.p.money || 0; s.mSpent = 0; depth.mo++;
    const after = () => { depth.mo = Math.max(0, depth.mo - 1); try { auditFree(); } catch (e) { } try { const inc = Math.max(0, (+G.p.money || 0) - m0 + (s.mSpent || 0)); s.lastInc = Math.round(inc); s.inc = s.inc == null ? inc : s.inc + (inc - s.inc) / TUNE.incN; } catch (e) { } };
    let r; try { r = _mo.apply(this, arguments); } catch (e) { after(); throw e; }
    if (r && typeof r.then === 'function') return r.then(v => { after(); return v; }, e => { after(); throw e; });
    after(); return r;
  };
  w.__tc1211 = true; window.monthly = w;
}

/* ---- ⑤ 화면: 연구 창(기술 트리)·집현전 창에 값·월 지출·한도 ---- */
function boxHtml(tree) {
  const s = st(); const plan = natPlan();
  const tgtId = tree ? G.rt : (G.nrt || G.rt); const t = tgtId && TECH[tgtId] && !G.p.techs.includes(tgtId) ? TECH[tgtId] : null;
  const w = realmMul(); const a = [];
  if (t) a.push(`<b>${esc(L('cost', { c: fmtN(fullCost(t)), r: fmtN(tree ? leftPersonal(t) : leftNat(t)) }))}</b> · ${esc(L('rate', { u: fmtN(perPt(t)) }))}${w > 1.05 ? esc(L('realm', { w: w.toFixed(1) })) : ''}${earlyOn() ? esc(L('early')) : ''}`);
  else a.push(esc(L('none')));
  let line2 = esc(L('nat', { x: fmtN(plan.x), np: fmtN(plan.np) }));
  if (s.last) { line2 += ' · ' + esc(L('last', { y: fmtN(s.last.paid) })); if (s.last.f < 1 && s.last.np > 0 && s.last.t) line2 += ` · <span style="color:#a33">${esc(s.last.f <= 0 ? L('stop') : L('slow', { p: Math.round(s.last.f * 100) }))}</span>`; }
  const caps = TUNE.capOpts.map((v, i) => `<button class="mini-btn tc1211-cap${s.cap === i ? ' on' : ''}" data-cap="${i}" style="padding:1px 6px;margin-left:3px${s.cap === i ? ';background:#2f5d8a;color:#fff' : ''}">${v === 0 ? esc(L('off')) : v === 1 ? esc(L('all')) : Math.round(v * 100) + '%'}</button>`).join('');
  return `<div class="tc1211" style="flex:none;font-size:11.5px;line-height:1.35;margin:2px 0 1px;color:var(--ink,#3b2b1a)">${a.join('')}<br>${line2} · <span style="white-space:nowrap">${esc(L('cap'))}${caps}</span></div>`;
}
let busy = false;
function decorate() {
  if (busy || !hasG() || !TUNE.on) return;
  const win = document.getElementById('win'); if (!win || win.hidden) return;
  const tgt = win.querySelector('.rt-target'); if (!tgt || win.querySelector('.tc1211')) return;
  busy = true;
  try {
    auditFree();
    const isNat = typeof Jiphyeon1203 === 'object' && Jiphyeon1203.T && !win.querySelector('.tt-wrap') && (win.textContent || '').indexOf(Jiphyeon1203.T.cur) >= 0 && !win.querySelector('#rt-self');
    const tree = !isNat;
    // 넓은 화면의 연구 창: 목표 줄 오른쪽 빈자리에 넣어 기술 트리 높이를 지킨다 / 좁은 화면·집현전: 목표 줄 아래
    const inl = tree && win.getBoundingClientRect().width >= 900 && getComputedStyle(tgt).display === 'flex';
    if (inl) tgt.insertAdjacentHTML('beforeend', boxHtml(tree).replace('class="tc1211"', 'class="tc1211 tc1211-in"')); else tgt.insertAdjacentHTML('afterend', boxHtml(tree));
    decorateCaps(win, tree);
    // 직접 연구 단추에 값
    const self = win.querySelector('#rt-self'); const t = G.rt && TECH[G.rt];
    if (self && t && !self.dataset.tc) { self.dataset.tc = 1; self.textContent = self.textContent.trim() + ' · ' + money(leftPersonal(t)); }
    // 연구할 수 있는 칸에 값(작게)
    win.querySelectorAll('.tt-node.av, .rchip.av').forEach(n => { const tt = TECH[n.dataset.t]; const sm = n.querySelector('small'); if (tt && sm && !sm.dataset.tc) { sm.dataset.tc = 1; sm.textContent += ' · ' + money(fullCost(tt)); } });
    // 마우스를 올리면 설명 끝에 값
    const info = win.querySelector('#tt-info');
    if (info) win.querySelectorAll('.tt-node').forEach(n => n.addEventListener('mouseenter', () => { const tt = TECH[n.dataset.t]; if (!tt || G.p.techs.includes(tt.id)) return; const sm = info.querySelector('small:last-of-type') || info; sm.insertAdjacentHTML('beforeend', ` · <b>${esc(L('cost', { c: fmtN(fullCost(tt)), r: fmtN(leftPersonal(tt)) }))}</b>`); }));
  } catch (e) { console.error('[techcost1211]', e); }
  finally { busy = false; }
}
/* 나무 칸에서 카드 2줄이 보이는 높이(첫 줄 위치 + 줄 간격 + 카드 높이 + 가로 스크롤 막대) */
function twoRows(tw) {
  try {
    const ns = [...tw.querySelectorAll('.tt-node')]; const tops = [...new Set(ns.map(n => n.offsetTop))].sort((a, b) => a - b); const nh = (ns[0] && ns[0].offsetHeight) || 70;
    const need = tops.length >= 2 ? tops[0] + (tops[1] - tops[0]) + nh + 14 : (tops[0] || 34) + nh + 14;
    return Math.max(110, Math.min(280, need));
  } catch (e) { return 200; }
}
/* 연구 창 배치(2차): 다른 파일이 아래 줄을 다시 그려도 매번 맞춘다 */
function layoutFix() {
  const win = document.getElementById('win'); if (!win || win.hidden || !win.querySelector('.tc1211')) return;
  try {
    const wb = win.querySelector('.win-body'); const top = win.querySelector('.win-body>.tt-top');
    // 아래 분야 줄(분야 단추 · 전체 N · 연구력)은 창 아래에 붙여 스크롤해도 늘 보이게 — 바탕색은 창과 같게
    // 아래 줄인지: DOM 마지막이거나, 다른 CSS(order:99)로 맨 아래에 그려질 때
    const isBottom = top && (top === top.parentElement.lastElementChild || [...top.parentElement.children].every(k => k === top || k.getBoundingClientRect().top <= top.getBoundingClientRect().top));
    if (top) top.classList.toggle('tc1211-row', true);
    // 5차(master): 바탕색은 위·아래 어디에 붙든 쓰므로 먼저 구한다
    if (top && !top.dataset.tcbg) { let e = top.parentElement, bg = ''; while (e && e !== document.body) { const c = getComputedStyle(e).backgroundColor; if (c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)/.test(c)) { bg = c; break; } e = e.parentElement; } bg = bg || '#f1e6cc'; top.dataset.tcbg = bg; top.style.setProperty('--tc1211bg', bg); }
    if (isBottom) {
      top.classList.add('tc1211-stick');
      if (!top.style.background) top.style.background = top.dataset.tcbg;
      if (!top.style.boxShadow) top.style.boxShadow = '0 16px 0 0 ' + top.dataset.tcbg;
    }
    // 4차(master): 작은 화면에서도 기술 카드가 적어도 2줄 보이게.
    //  ① 몸통이 460px 아래면 목표 상자를 줄인다(그림 숨김·글 작게·사이 좁게)
    //  ② 몸통이 넘치면 나무 높이를 줄이되 카드 2줄 밑으로는 안 줄인다
    //  ③ 그래도 넘치면 아래 줄 붙이기를 풀고 창 안 스크롤 — 창을 열 때 한 번, 목표 상자와 나무 2줄이 보이게 내려 둔다
    const tw = win.querySelector('.win-body>.tt-wrap');
    if (wb && tw) {
      const need = twoRows(tw);
      const fit = () => { const over = wb.scrollHeight - wb.clientHeight; if (over > 1) { const h = tw.getBoundingClientRect().height, nh = Math.max(need, Math.floor(h - over)); if (nh < h - 1) { tw.style.height = nh + 'px'; tw.style.flex = 'none'; } } if (tw.getBoundingClientRect().height < need - 1) { tw.style.height = need + 'px'; tw.style.flex = 'none'; } };
      // 목표 상자 줄이기: 몸통이 460px 아래이거나, 나무를 2줄로 줄여도 넘칠 때(한 번 줄이면 이 창 동안 유지 — 오락가락 막음)
      if (wb.clientHeight < 460 || tw.dataset.tcc) wb.classList.add('tc1211-compact'); else wb.classList.remove('tc1211-compact');
      fit();
      if (!wb.classList.contains('tc1211-compact') && wb.scrollHeight - wb.clientHeight > 1) { tw.dataset.tcc = '1'; wb.classList.add('tc1211-compact'); fit(); }
      const short = wb.clientHeight < 220 || wb.scrollHeight - wb.clientHeight > 1;
      wb.classList.toggle('tc1211-short', short);
      // 사용자가 손으로 굴리지 않았으면(지난번에 맞춘 자리 그대로면) 배치가 바뀔 때 다시 맞춘다
      if (short && Math.abs(wb.scrollTop - (+tw.dataset.tcsc || 0)) < 2) {
        // 5차(master): 짧은 창에서는 분야 단추 줄을 위쪽에 붙여 늘 보이게(CSS) — 그 줄 아래에 나무 2줄이 보이게 내린다
        const B = wb.getBoundingClientRect(), T = tw.getBoundingClientRect(), th = top ? top.getBoundingClientRect().height : 0;
        const want = Math.max(0, Math.min(T.bottom - B.bottom + 4, T.top - B.top - th - 4));   // 나무 2줄 끝까지 보이게, 나무 위가 단추 줄 밑으로 숨지 않게
        if (want > 0) wb.scrollTop += want;
        tw.dataset.tcsc = String(wb.scrollTop);
      }
    } else if (wb) wb.classList.toggle('tc1211-short', wb.clientHeight < 220);
  } catch (e) { }
}
function decorateCaps(win, tree) {
  win.querySelectorAll('.tc1211-cap').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); st().cap = +b.dataset.cap; const box = win.querySelector('.tc1211'); if (box) { const inl = box.classList.contains('tc1211-in'); box.outerHTML = inl ? boxHtml(tree).replace('class="tc1211"', 'class="tc1211 tc1211-in"') : boxHtml(tree); } decorateCaps(win, tree); }));
}
let mo = null;
(function () { try { const c = document.createElement('style'); c.textContent = '#win .win-body>.tt-wrap{flex:1 1 auto;min-height:110px}#win .win-body>.tt-top,#win .win-body>.tt-info,#win .win-body>.rt-target,#win .win-body>.tc1211,#win .win-body>.rtabs{flex:none}#win .win-body>.tt-top.tc1211-stick{flex-wrap:wrap!important;row-gap:4px}#win .win-body>.tt-top.tc1211-row .sub,#win .win-body>.tt-top.tc1211-row .sub *,#win .win-body>.tt-top.tc1211-row>:not(.tt-cat),#win .win-body>.tt-top.tc1211-row>:not(.tt-cat) *{line-height:1.4!important;font-size:13px!important;word-break:keep-all!important;overflow-wrap:normal!important;hyphens:manual}#win .win-body>.tt-top.tc1211-row .sub{flex:1 1 300px!important;min-width:240px!important;margin-bottom:0!important}#win .win-body>.tt-top.tc1211-row>.bio1207{flex:1 0 100%!important;width:100%;margin:0!important}#win .tc1211,#win .tc1211 *{word-break:keep-all!important;overflow-wrap:normal!important}#win .rt-target>.tc1211-in{flex:1 1 320px!important;min-width:0;margin:0 0 0 14px!important;align-self:center}#win .win-body.tc1211-compact{gap:6px!important}#win .win-body.tc1211-compact>.rt-target{padding:6px 10px!important;font-size:15px!important;min-height:0!important}#win .win-body.tc1211-compact>.rt-target .rt-ic-box{display:none!important}#win .win-body.tc1211-compact>p.note{margin:0!important;font-size:12px!important}#win .win-body.tc1211-compact>.tt-info{min-height:0!important;margin-top:0!important}body.tc1211-open #town-act-bar{visibility:hidden}body.tc1211-open #win .win-body>.tt-top.tc1211-stick{position:sticky;bottom:0;z-index:3}body.tc1211-open #win .win-body.tc1211-short>.tt-top{position:sticky!important;top:0!important;bottom:auto!important;order:-1!important;z-index:3;background:var(--tc1211bg,#f1e6cc)!important;box-shadow:0 -24px 0 0 var(--tc1211bg,#f1e6cc),0 6px 6px -5px rgba(0,0,0,.35)!important}'; document.head.appendChild(c); } catch (e) { } })();   // 연구비 줄이 들어가도 기술 트리가 납작해지지 않게
function watch() {
  const w = document.getElementById('win'); if (!w) { setTimeout(watch, 600); return; }
  if (mo) mo.disconnect(); mo = new MutationObserver(() => { if (!busy) Promise.resolve().then(() => { decorate(); layoutFix(); requestAnimationFrame(layoutFix); setTimeout(layoutFix, 700); try { document.body.classList.toggle('tc1211-open', !w.hidden && !!w.querySelector('.tc1211')); } catch (e) { } }); });
  mo.observe(w, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
}

function install() { wrapMonthlyResearch(); wrapAcad(); wrapDoResearch(); wrapMonthly(); wrapFinish(); wrapWest(); }
install();
// 뒤에 읽히는 파일이 다시 덮어써도 한 번 더 감싼다(이미 감쌌으면 건너뜀)
window.addEventListener('load', install); setTimeout(install, 3000);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();

window.TechCost1211 = { TUNE, TX, KEYS, NEW8, L, st, perPt, fullCost, leftNat, leftPersonal, realmMul, earlyOn, natPlan, capShare, estIncome, decorate, install, freeShare, auditFree, remember, westPrice, yuhakFee, version: 2 };
})();
