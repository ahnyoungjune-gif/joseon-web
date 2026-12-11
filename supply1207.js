/* ==== supply1207.js (12/07 설계4 · 시스템 6): 보급선·후반 경제 — 1차 (18개 언어)
   ① 보급선 거리 손실(체감의 중심): 군(주인공)이 내 고을에서 멀수록 식량·탄약 수송이 새서 전투력이 깎이고(supplyMult 감쌈),
      매달 수송 손실이 국고에서 나간다. 내 고을에서 SUPPLY_RANGE 칸을 넘으면 「단절」: 7일마다 사기 -10(모아 두었다가 이어지면 돌려줌)·전투력 ×CUT_POWER.
      「공성 -40%」 는 공성 진입점을 몰라 1차에서는 같은 배율로 반영(보류).
   ② 병종별 추가 유지비(사병 p.army 8종 + 맨손 + 미사일 G.p.ms1126.stock) — 기존 월급(ARMY_WAGE)과 별개. 상수표로 열어 둠. 비행기는 보유 수 필드가 없어 보류.
   ③ 누진 유지비: 총 병력이 단계(5천·2만·5만)를 넘을 때마다 ×1.2.
   ④ 국책 사업: 도로 정비(보급 거리 +1)·상설 창고(유지비 -10%)·화폐 개혁(유지비 -15%).
   저장: G.supply (옛 저장에 없으면 기본값). game.js 는 고치지 않고 monthly·passDays·supplyMult 를 감싼다. 글은 window.LANG 으로 고른다. */
(function () {
  'use strict';
  if (window.__SUP1207) return; window.__SUP1207 = true;

  /* ---- 상수 ---- */
  const PER_UNITS = 100;                  // 유지비 단위: 100명당 월 N냥
  const UPKEEP_PER_100 = { raw: 1, spear: 2, shield: 2, bow: 2, xbow: 2, gun: 2, rifle: 2, cav: 4, cannon: 4 };   // 맨손=의병 1 · 정규 2 · 기병/포병 4
  const MISSILE_UPKEEP = 12;              // 미사일 1발당 월 12냥 (G.p.ms1126.stock 합)
  const TIERS = [{ at: 5000, mul: 1.2 }, { at: 20000, mul: 1.2 }, { at: 50000, mul: 1.2 }];   // 넘을 때마다 곱함
  const SUPPLY_RANGE = 3;                 // 내 고을에서 이 칸 안이면 보급선 연결
  const LOSS_PER_HOP = 0.06;              // 한 칸 멀어질 때마다 전투력 -6% (식량·탄약 수송 손실)
  const LOSS_FLOOR = 0.6;                 // 거리 손실만으로는 이 아래로 안 내려감
  const LOSS_COIN_PER_MAN_HOP = 0.05;     // 한 달·1명·1칸당 수송 손실 냥
  const CUT_DAYS_STEP = 7;                // 단절 시 사기 깎는 주기(일)
  const CUT_MORALE = 10;                  // 한 번에 깎는 사기
  const CUT_POWER = 0.8;                  // 단절 시 추가 전투력 배율
  const MORALE_MIN = 0, MORALE_MAX = 100;
  const PROJECTS = {
    road:    { cost: 8000,  range: 1 },                 // 도로 정비: 보급 거리 +1
    granary: { cost: 6000,  upkeepMul: 0.9 },           // 상설 창고: 유지비 -10%
    reform:  { cost: 20000, upkeepMul: 0.85 }           // 화폐 개혁: 유지비 -15%
  };
  const REPORT_MS = 4800, BTN_CHECK_MS = 2000;
  const TRIAL_MAX_YEARS = 2;   // 체험판 = window.DEMO.years 가 2 이하 (웹판 번들도 window.DEMO 가 있어 years 로 가름)
  const isDemo = () => { try { return !!(window.DEMO && window.DEMO.years <= TRIAL_MAX_YEARS); } catch (e) { return false; } };   // 체험판(window.DEMO): 유지비만 — 보급선·국책 사업은 쓰지 않는다

  /* ---- 글 (18개 언어). 순서: btn,title,sub,army,up,tier,line,ok,cut,hop,proj,done,buy,[road,granary,reform],news,loss,cutNews,backNews,u ---- */
  const K = ['btn', 'title', 'sub', 'army', 'up', 'tier', 'line', 'ok', 'cut', 'hop', 'proj', 'done', 'buy', 'p1', 'p2', 'p3', 'news', 'loss', 'cutN', 'backN', 'u'];
  const RAW = {
    ko: ['보급', '보급·국책 사업', '병종별 추가 유지비와 보급선을 봅니다. 내 고을에서 멀수록 식량·탄약이 새서 전투력이 깎이고, 끊기면 7일마다 사기가 떨어집니다. 이어지면 돌아옵니다.', '병력', '이번 달 추가 유지비', '누진 배율', '보급선', '연결', '단절', '고을에서 떨어진 칸', '국책 사업', '완료', '시행', '도로 정비 (보급 거리 +1)', '상설 창고 (유지비 -10%)', '화폐 개혁 (유지비 -15%)', '보급 유지비 {m}{u} (병종별·누진 {t}배)', '원거리 수송 손실 {m}{u} ({h}칸)', '보급선이 끊겨 군의 사기가 떨어졌다 (-{n})', '보급선이 이어져 군의 사기가 돌아왔다 (+{n})', '냥'],
    en: ['Supply', 'Supply & State Projects', 'Shows per-branch upkeep and the supply line. The farther from your towns, the more food and ammo leak and power drops; when cut, morale falls every 7 days. It returns once reconnected.', 'Troops', 'Extra upkeep this month', 'Progressive multiplier', 'Supply line', 'Connected', 'Cut', 'Hops from your towns', 'State projects', 'Done', 'Enact', 'Road works (supply range +1)', 'Standing granary (upkeep -10%)', 'Currency reform (upkeep -15%)', 'Supply upkeep {m}{u} (per-branch, x{t})', 'Long-haul transport loss {m}{u} ({h} hops)', 'The supply line is cut — morale fell (-{n})', 'The supply line is restored — morale recovered (+{n})', ' nyang'],
    ja: ['補給', '補給・国策事業', '兵種別の追加維持費と補給線を表示します。自領から遠いほど食糧・弾薬が漏れて戦闘力が下がり、断たれると7日ごとに士気が落ちます。つながれば戻ります。', '兵力', '今月の追加維持費', '累進倍率', '補給線', '接続', '断絶', '自領からの距離(マス)', '国策事業', '完了', '実施', '道路整備（補給距離+1）', '常設倉庫（維持費-10%）', '貨幣改革（維持費-15%）', '補給維持費 {m}{u}（兵種別・累進{t}倍）', '遠距離輸送の損失 {m}{u}（{h}マス）', '補給線が断たれ士気が下がった（-{n}）', '補給線がつながり士気が戻った（+{n}）', '両'],
    'zh-CN': ['补给', '补给·国策项目', '查看各兵种额外维持费与补给线。离己方城镇越远，粮草弹药损耗越大，战力下降；补给线断绝时每7天士气下降，恢复连通后返还。', '兵力', '本月额外维持费', '累进倍率', '补给线', '连通', '断绝', '距己方城镇格数', '国策项目', '已完成', '实施', '修筑道路（补给距离+1）', '常设粮仓（维持费-10%）', '货币改革（维持费-15%）', '补给维持费 {m}{u}（分兵种·累进{t}倍）', '远程运输损耗 {m}{u}（{h}格）', '补给线被切断，士气下降（-{n}）', '补给线恢复，士气回升（+{n}）', '两'],
    'zh-TW': ['補給', '補給·國策項目', '查看各兵種額外維持費與補給線。離己方城鎮越遠，糧草彈藥損耗越大，戰力下降；補給線斷絕時每7天士氣下降，恢復連通後返還。', '兵力', '本月額外維持費', '累進倍率', '補給線', '連通', '斷絕', '距己方城鎮格數', '國策項目', '已完成', '實施', '修築道路（補給距離+1）', '常設糧倉（維持費-10%）', '貨幣改革（維持費-15%）', '補給維持費 {m}{u}（分兵種·累進{t}倍）', '遠程運輸損耗 {m}{u}（{h}格）', '補給線被切斷，士氣下降（-{n}）', '補給線恢復，士氣回升（+{n}）', '兩'],
    es: ['Suministro', 'Suministro y obras de Estado', 'Muestra el mantenimiento por arma y la línea de suministro. Cuanto más lejos de tus ciudades, más comida y munición se pierden y baja el poder; si se corta, la moral cae cada 7 días y vuelve al reconectar.', 'Tropas', 'Mantenimiento extra de este mes', 'Multiplicador progresivo', 'Línea de suministro', 'Conectada', 'Cortada', 'Casillas desde tus ciudades', 'Obras de Estado', 'Hecho', 'Aplicar', 'Obras viales (alcance +1)', 'Granero permanente (mantenimiento -10%)', 'Reforma monetaria (mantenimiento -15%)', 'Mantenimiento de suministro {m}{u} (por arma, x{t})', 'Pérdida de transporte a larga distancia {m}{u} ({h} casillas)', 'Se cortó la línea de suministro: la moral cayó (-{n})', 'Se restableció el suministro: la moral se recuperó (+{n})', ' nyang'],
    pt: ['Suprimento', 'Suprimento e obras de Estado', 'Mostra a manutenção por arma e a linha de suprimento. Quanto mais longe das suas cidades, mais comida e munição se perdem e o poder cai; se cortada, a moral cai a cada 7 dias e volta ao reconectar.', 'Tropas', 'Manutenção extra deste mês', 'Multiplicador progressivo', 'Linha de suprimento', 'Conectada', 'Cortada', 'Casas das suas cidades', 'Obras de Estado', 'Feito', 'Executar', 'Obras viárias (alcance +1)', 'Celeiro permanente (manutenção -10%)', 'Reforma monetária (manutenção -15%)', 'Manutenção de suprimento {m}{u} (por arma, x{t})', 'Perda de transporte de longa distância {m}{u} ({h} casas)', 'A linha de suprimento foi cortada: a moral caiu (-{n})', 'O suprimento foi restabelecido: a moral voltou (+{n})', ' nyang'],
    de: ['Nachschub', 'Nachschub & Staatsprojekte', 'Zeigt Unterhalt je Waffengattung und die Nachschublinie. Je weiter von Ihren Städten, desto mehr Verpflegung und Munition gehen verloren und die Kampfkraft sinkt; bei Abriss sinkt die Moral alle 7 Tage und kehrt bei Wiederanschluss zurück.', 'Truppen', 'Zusatzunterhalt diesen Monat', 'Progressiver Faktor', 'Nachschublinie', 'Verbunden', 'Abgeschnitten', 'Felder von Ihren Städten', 'Staatsprojekte', 'Fertig', 'Durchführen', 'Straßenbau (Reichweite +1)', 'Ständiges Lager (Unterhalt -10%)', 'Währungsreform (Unterhalt -15%)', 'Nachschubunterhalt {m}{u} (je Gattung, x{t})', 'Transportverlust auf weite Strecken {m}{u} ({h} Felder)', 'Die Nachschublinie ist abgeschnitten – Moral gesunken (-{n})', 'Nachschub wiederhergestellt – Moral erholt (+{n})', ' Nyang'],
    fr: ['Ravitaillement', 'Ravitaillement et grands travaux', "Affiche l'entretien par arme et la ligne de ravitaillement. Plus on s'éloigne de ses villes, plus vivres et munitions se perdent et la puissance baisse ; si elle est coupée, le moral chute tous les 7 jours et revient une fois reconnectée.", 'Troupes', 'Entretien supplémentaire du mois', 'Multiplicateur progressif', 'Ligne de ravitaillement', 'Connectée', 'Coupée', 'Cases depuis vos villes', "Grands travaux d'État", 'Terminé', 'Lancer', 'Travaux routiers (portée +1)', 'Grenier permanent (entretien -10 %)', 'Réforme monétaire (entretien -15 %)', 'Entretien du ravitaillement {m}{u} (par arme, x{t})', 'Perte de transport longue distance {m}{u} ({h} cases)', 'La ligne de ravitaillement est coupée : le moral baisse (-{n})', 'Ravitaillement rétabli : le moral remonte (+{n})', ' nyang'],
    ru: ['Снабжение', 'Снабжение и государственные проекты', 'Показывает содержание по родам войск и линию снабжения. Чем дальше от ваших городов, тем больше теряется провианта и боеприпасов и падает сила; при разрыве мораль падает каждые 7 дней и возвращается после восстановления.', 'Войска', 'Доп. содержание в этом месяце', 'Прогрессивный множитель', 'Линия снабжения', 'Связана', 'Разорвана', 'Клеток от ваших городов', 'Государственные проекты', 'Готово', 'Провести', 'Строительство дорог (дальность +1)', 'Постоянный склад (содержание -10%)', 'Денежная реформа (содержание -15%)', 'Содержание снабжения {m}{u} (по родам войск, x{t})', 'Потери при дальней перевозке {m}{u} ({h} кл.)', 'Линия снабжения разорвана — мораль упала (-{n})', 'Снабжение восстановлено — мораль вернулась (+{n})', ' нян'],
    vi: ['Tiếp tế', 'Tiếp tế & dự án quốc gia', 'Hiển thị chi phí duy trì theo binh chủng và tuyến tiếp tế. Càng xa thành của bạn, lương thực và đạn dược càng hao hụt, sức mạnh giảm; khi bị cắt, sĩ khí giảm mỗi 7 ngày và hồi lại khi nối lại.', 'Binh lực', 'Chi phí duy trì thêm tháng này', 'Hệ số lũy tiến', 'Tuyến tiếp tế', 'Thông', 'Bị cắt', 'Số ô cách thành của bạn', 'Dự án quốc gia', 'Xong', 'Thực hiện', 'Sửa đường (tầm tiếp tế +1)', 'Kho thường trực (duy trì -10%)', 'Cải cách tiền tệ (duy trì -15%)', 'Chi phí tiếp tế {m}{u} (theo binh chủng, x{t})', 'Hao hụt vận chuyển đường xa {m}{u} ({h} ô)', 'Tuyến tiếp tế bị cắt — sĩ khí giảm (-{n})', 'Tiếp tế được nối lại — sĩ khí hồi phục (+{n})', ' 兩'],
    id: ['Logistik', 'Logistik & proyek negara', 'Menampilkan biaya pemeliharaan per jenis pasukan dan jalur logistik. Makin jauh dari kota Anda, makin banyak makanan dan amunisi hilang dan kekuatan turun; jika terputus, moral turun tiap 7 hari dan pulih saat tersambung kembali.', 'Pasukan', 'Pemeliharaan tambahan bulan ini', 'Pengali progresif', 'Jalur logistik', 'Tersambung', 'Terputus', 'Petak dari kota Anda', 'Proyek negara', 'Selesai', 'Laksanakan', 'Perbaikan jalan (jangkauan +1)', 'Lumbung tetap (pemeliharaan -10%)', 'Reformasi mata uang (pemeliharaan -15%)', 'Biaya logistik {m}{u} (per jenis, x{t})', 'Kerugian angkut jarak jauh {m}{u} ({h} petak)', 'Jalur logistik terputus — moral turun (-{n})', 'Logistik pulih — moral kembali (+{n})', ' nyang'],
    tr: ['İkmal', 'İkmal ve devlet projeleri', 'Sınıf başına bakım giderini ve ikmal hattını gösterir. Şehirlerinizden uzaklaştıkça erzak ve cephane kaybı artar, güç düşer; hat kesilirse moral her 7 günde düşer, yeniden bağlanınca geri gelir.', 'Birlikler', 'Bu ayki ek bakım', 'Kademeli çarpan', 'İkmal hattı', 'Bağlı', 'Kesik', 'Şehirlerinizden uzaklık (kare)', 'Devlet projeleri', 'Tamam', 'Uygula', 'Yol işleri (menzil +1)', 'Kalıcı ambar (bakım -%10)', 'Para reformu (bakım -%15)', 'İkmal bakımı {m}{u} (sınıfa göre, x{t})', 'Uzun mesafe taşıma kaybı {m}{u} ({h} kare)', 'İkmal hattı kesildi — moral düştü (-{n})', 'İkmal yeniden bağlandı — moral toparlandı (+{n})', ' nyang'],
    pl: ['Zaopatrzenie', 'Zaopatrzenie i projekty państwowe', 'Pokazuje koszty utrzymania wg rodzajów wojsk i linię zaopatrzenia. Im dalej od twoich miast, tym więcej żywności i amunicji ginie i spada siła; po przerwaniu morale spada co 7 dni i wraca po ponownym połączeniu.', 'Wojska', 'Dodatkowe utrzymanie w tym miesiącu', 'Mnożnik progresywny', 'Linia zaopatrzenia', 'Połączona', 'Przerwana', 'Pól od twoich miast', 'Projekty państwowe', 'Gotowe', 'Wykonaj', 'Budowa dróg (zasięg +1)', 'Stały spichlerz (utrzymanie -10%)', 'Reforma monetarna (utrzymanie -15%)', 'Utrzymanie zaopatrzenia {m}{u} (wg rodzaju, x{t})', 'Straty transportu na duże odległości {m}{u} ({h} pól)', 'Linia zaopatrzenia przerwana — morale spadło (-{n})', 'Zaopatrzenie przywrócone — morale wróciło (+{n})', ' nyang'],
    it: ['Rifornimenti', 'Rifornimenti e opere di Stato', 'Mostra il mantenimento per arma e la linea di rifornimento. Più si è lontani dalle proprie città, più cibo e munizioni si perdono e cala la forza; se la linea è tagliata il morale scende ogni 7 giorni e torna al ripristino.', 'Truppe', 'Mantenimento extra del mese', 'Moltiplicatore progressivo', 'Linea di rifornimento', 'Collegata', 'Tagliata', 'Caselle dalle tue città', 'Opere di Stato', 'Fatto', 'Attua', 'Opere stradali (raggio +1)', 'Granaio permanente (mantenimento -10%)', 'Riforma monetaria (mantenimento -15%)', 'Mantenimento rifornimenti {m}{u} (per arma, x{t})', 'Perdita di trasporto a lunga distanza {m}{u} ({h} caselle)', 'Linea di rifornimento tagliata: il morale è sceso (-{n})', 'Rifornimenti ripristinati: il morale è tornato (+{n})', ' nyang'],
    uk: ['Постачання', 'Постачання та державні проєкти', 'Показує утримання за родами військ і лінію постачання. Що далі від ваших міст, то більше втрат провіанту й боєприпасів і падає сила; при розриві мораль падає кожні 7 днів і повертається після відновлення.', 'Війська', 'Додаткове утримання цього місяця', 'Прогресивний множник', 'Лінія постачання', 'З’єднана', 'Розірвана', 'Клітинок від ваших міст', 'Державні проєкти', 'Готово', 'Провести', 'Будівництво доріг (дальність +1)', 'Постійний склад (утримання -10%)', 'Грошова реформа (утримання -15%)', 'Утримання постачання {m}{u} (за родами, x{t})', 'Втрати при далекому перевезенні {m}{u} ({h} кл.)', 'Лінію постачання розірвано — мораль впала (-{n})', 'Постачання відновлено — мораль повернулась (+{n})', ' нян'],
    th: ['เสบียง', 'เสบียงและโครงการรัฐ', 'แสดงค่าบำรุงรักษาตามเหล่าและสายเสบียง ยิ่งไกลจากเมืองของคุณ อาหารและกระสุนยิ่งสูญหายและพลังลดลง หากสายขาด ขวัญจะลดทุก 7 วันและกลับคืนเมื่อเชื่อมต่อใหม่', 'กำลังพล', 'ค่าบำรุงเพิ่มเดือนนี้', 'ตัวคูณทวีคูณ', 'สายเสบียง', 'เชื่อมต่อ', 'ขาด', 'ช่องที่ห่างจากเมืองของคุณ', 'โครงการรัฐ', 'เสร็จ', 'ดำเนินการ', 'ปรับปรุงถนน (ระยะเสบียง +1)', 'คลังถาวร (ค่าบำรุง -10%)', 'ปฏิรูปเงินตรา (ค่าบำรุง -15%)', 'ค่าบำรุงเสบียง {m}{u} (ตามเหล่า, x{t})', 'ความสูญเสียการขนส่งระยะไกล {m}{u} ({h} ช่อง)', 'สายเสบียงขาด — ขวัญตก (-{n})', 'สายเสบียงเชื่อมต่อแล้ว — ขวัญกลับคืน (+{n})', ' นยัง'],
    ar: ['الإمداد', 'الإمداد ومشاريع الدولة', 'يعرض تكلفة الصيانة لكل صنف وخط الإمداد. كلما ابتعدت عن مدنك زاد ضياع الطعام والذخيرة وانخفضت القوة؛ وإذا انقطع الخط ينخفض المعنويات كل 7 أيام وتعود عند إعادة الوصل.', 'القوات', 'صيانة إضافية هذا الشهر', 'المضاعف التصاعدي', 'خط الإمداد', 'متصل', 'مقطوع', 'خانات بعيدة عن مدنك', 'مشاريع الدولة', 'تم', 'تنفيذ', 'تحسين الطرق (مدى الإمداد +1)', 'مخزن دائم (الصيانة -10%)', 'إصلاح العملة (الصيانة -15%)', 'صيانة الإمداد {m}{u} (لكل صنف، x{t})', 'خسارة النقل بعيد المدى {m}{u} ({h} خانات)', 'انقطع خط الإمداد — انخفضت المعنويات (-{n})', 'عاد الإمداد — استعادت المعنويات (+{n})', ' نيانغ']
  };
  const TX = {}; for (const l of Object.keys(RAW)) { const o = {}; K.forEach((k, i) => { o[k] = RAW[l][i]; }); TX[l] = o; }
  const lang = () => { let l = 'ko'; try { l = window.LANG || document.documentElement.lang || 'ko'; } catch (e) { } return TX[l] ? l : 'en'; };
  const tx = () => TX[lang()] || TX.en;
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : ''));

  /* ---- 저장 기본값 (null 검사) ---- */
  function ensure() {
    if (typeof G === 'undefined' || !G) return null;
    let s = G.supply; if (!s || typeof s !== 'object') s = G.supply = {};
    if (!s.done || typeof s.done !== 'object') s.done = {};
    if (typeof s.lost !== 'number' || s.lost < 0) s.lost = 0;        // 단절로 깎인 사기 총량(이어지면 돌려줌)
    if (typeof s.cutAcc !== 'number' || s.cutAcc < 0) s.cutAcc = 0;   // 단절 일수 누적(7일마다 깎음)
    if (typeof s.cut !== 'boolean') s.cut = false;
    if (typeof s.hops !== 'number' || s.hops < 0) s.hops = 0;         // 마지막으로 잰 거리(칸)
    return s;
  }
  const armyObj = () => { try { return typeof army === 'function' ? army() : (G.p && G.p.army) || {}; } catch (e) { return {}; } };
  const armyN = () => { try { return typeof armyTotal === 'function' ? armyTotal() : 0; } catch (e) { return 0; } };
  const missileN = () => { try { const st = G.p && G.p.ms1126 && G.p.ms1126.stock; let n = 0; if (st) for (const k of Object.keys(st)) n += +st[k] || 0; return n; } catch (e) { return 0; } };

  /* ---- 유지비 ---- */
  function projMul() { const s = ensure(); let m = 1; if (s) for (const k of Object.keys(s.done)) if (s.done[k] && PROJECTS[k] && PROJECTS[k].upkeepMul) m *= PROJECTS[k].upkeepMul; return m; }
  function tierMul(n) { let m = 1; for (const t of TIERS) if (n > t.at) m *= t.mul; return m; }
  function extraUpkeep() {
    const a = armyObj(); let base = 0;
    for (const k of Object.keys(UPKEEP_PER_100)) { const n = +a[k] || 0; if (n > 0) base += n * UPKEEP_PER_100[k] / PER_UNITS; }
    base += missileN() * MISSILE_UPKEEP;
    const tm = tierMul(armyN());
    return { base, tier: tm, total: Math.round(base * tm * projMul()) };
  }

  /* ---- 보급선: 내 고을까지 칸 수 ---- */
  function range() { const s = ensure(); let r = SUPPLY_RANGE; if (s) for (const k of Object.keys(s.done)) if (s.done[k] && PROJECTS[k] && PROJECTS[k].range) r += PROJECTS[k].range; return r; }
  /* 성능(12/07 100년 진행 점검): 날마다 passDays 에서 내 고을 전부에 대해 findPath(고을 수 제곱 다익스트라)를 돌리면 100년=3만 6천 번 × 영지 수 × N² 라 멈춘다.
     → ① 직선거리로 가까운 내 고을 NEAR_CAND 곳만 경로를 재고 ② 결과를 (군 위치·내 고을 수)가 같고 HOPS_CACHE_DAYS 일이 안 지났으면 다시 쓴다. */
  const NEAR_CAND = 3, HOPS_CACHE_DAYS = 90;
  let hopCache = { key: '', day: -1e9, val: 0 };
  function hopsHome() {      // 군(주인공)이 있는 곳에서 가장 가까운 내 고을까지 칸 수. 내 고을이면 0, 길이 없으면 Infinity
    try {
      const p = G.p; if (!p || !p.city) return 0;
      const here = G.cities[p.city]; if (!here || here.owner === 'player') return 0;
      const mine = (typeof owned === 'function' ? owned() : Object.values(G.cities).filter(c => c.owner === 'player')); const key = p.city + '|' + mine.length, day = +p.days || 0;
      if (hopCache.key === key && day - hopCache.day < HOPS_CACHE_DAYS && day >= hopCache.day) return hopCache.val;
      const d2 = c => { const dx = (c.lon || 0) - (here.lon || 0), dy = (c.lat || 0) - (here.lat || 0); return dx * dx + dy * dy; };
      const cand = mine.slice().sort((a, b) => d2(a) - d2(b)).slice(0, NEAR_CAND);
      let best = Infinity;
      for (const c of cand) {
        const r = typeof findPath === 'function' ? findPath(p.city, c.id) : null;
        if (r && r.path) best = Math.min(best, r.path.length - 1);
      }
      hopCache = { key, day, val: best }; return best;
    } catch (e) { return 0; }
  }
  const effOf = h => Math.max(LOSS_FLOOR, 1 - LOSS_PER_HOP * Math.max(0, Math.min(h, 99)));
  function moraleBox() { const a = armyObj(); if (a.morale == null) a.morale = 60; return a; }
  function tickLine(days) {    // 날이 지날 때: 거리 갱신, 단절이면 일수를 모아 7일마다 사기 깎음, 이어지면 돌려줌
    const s = ensure(); if (!s || !G.p || armyN() <= 0) return;
    const h = hopsHome(), a = moraleBox(), T = tx(); s.hops = isFinite(h) ? h : SUPPLY_RANGE + 99;
    const cut = !(h <= range()); s.cut = cut;
    if (cut) {
      s.cutAcc += Math.max(1, days || 1);
      while (s.cutAcc >= CUT_DAYS_STEP) { s.cutAcc -= CUT_DAYS_STEP; const d = Math.min(CUT_MORALE, a.morale - MORALE_MIN); if (d > 0) { a.morale -= d; s.lost += d; if (typeof toast === 'function') toast(fill(T.cutN, { n: d }), REPORT_MS); } }
    } else {
      s.cutAcc = 0;
      if (s.lost > 0) { const back = Math.min(s.lost, MORALE_MAX - a.morale); a.morale += back; if (typeof toast === 'function' && back > 0) toast(fill(T.backN, { n: back }), REPORT_MS); s.lost = 0; }
    }
  }
  function transportLoss() { if (isDemo()) return 0; const s = ensure(); const h = s ? Math.min(s.hops || 0, 99) : 0; return Math.round(armyN() * LOSS_COIN_PER_MAN_HOP * h); }

  /* ---- 국책 사업 ---- */
  function enact(id) {
    const s = ensure(), P = PROJECTS[id], p = G.p; if (!s || !P || !p || s.done[id] || p.money < P.cost) return false;
    p.money -= P.cost; s.done[id] = 1; return true;
  }

  /* ---- 연결 ---- */
  if (typeof monthly === 'function') {
    const _mo = monthly;
    window.monthly = monthly = function () {
      const out = _mo.apply(this, arguments);
      const post = () => { try {
        const s = ensure(), p = G.p, T = tx(); if (!s || !p) return;
        const e = extraUpkeep(); if (e.total > 0) { p.money = Math.max(0, p.money - e.total); G.news.push(fill(T.news, { m: e.total, u: T.u, t: e.tier.toFixed(2) })); }
        const tl = transportLoss(); if (tl > 0) { p.money = Math.max(0, p.money - tl); G.news.push(fill(T.loss, { m: tl, u: T.u, h: s.hops })); }
      } catch (er) { console.error('supply1207', er); } };
      if (out && typeof out.then === 'function') return out.then(v => { post(); return v; });
      post(); return out;
    };
  }
  if (typeof passDays === 'function') {
    const _pd = passDays;
    passDays = async function (n) { const r = await _pd.apply(this, arguments); try { if (!isDemo()) tickLine(n); } catch (e) { console.error('supply1207', e); } return r; };
  }
  if (typeof supplyMult === 'function') {   // 거리 손실 + 단절 시 전투력 배율 (설계1 은 이 함수를 건드리지 않는다)
    const _sm = supplyMult;
    supplyMult = function () { let m = _sm.apply(this, arguments); try { const s = G && G.supply; if (s && !isDemo()) { m *= effOf(s.hops || 0); if (s.cut) m *= CUT_POWER; } } catch (e) { } return m; };
  }

  /* ---- 창·단추 ---- */
  function open() {
    const s = ensure(); if (!s || typeof openWin !== 'function') return;
    const T = tx(), e = extraUpkeep(), n = armyN(), p = G.p, tl = transportLoss();
    const rows = Object.keys(PROJECTS).map((id, i) => `<tr><td>${T['p' + (i + 1)]}</td><td>${PROJECTS[id].cost.toLocaleString()}${T.u}</td><td>${s.done[id] ? T.done : `<button data-pj="${id}"${p.money < PROJECTS[id].cost ? ' disabled' : ''}>${T.buy}</button>`}</td></tr>`).join('');
    openWin(isDemo() ? T.btn : T.title, `<p class="sub">${isDemo() ? '' : T.sub}</p><table class="tbl"><tr><td>${T.army}</td><td>${n.toLocaleString()}</td></tr><tr><td>${T.up}</td><td>${e.total.toLocaleString()}${T.u}</td></tr><tr><td>${T.tier}</td><td>×${e.tier.toFixed(2)}</td></tr>${isDemo() ? '' : `<tr><td>${T.hop}</td><td>${s.hops || 0} (${tl.toLocaleString()}${T.u})</td></tr><tr><td>${T.line}</td><td>${s.cut ? T.cut : T.ok}</td></tr>`}</table>${isDemo() ? '' : `<h4>${T.proj}</h4><table class="tbl">${rows}</table>`}`, w => {
      w.querySelectorAll('[data-pj]').forEach(b => b.addEventListener('click', () => { if (enact(b.dataset.pj)) { open(); if (typeof refresh === 'function') refresh(); } }));
    });
  }
  function mountButton() {
    if (!document.body) return;
    const b = document.createElement('button'); b.id = 'sup1207-btn'; b.textContent = tx().btn;
    b.style.cssText = 'position:fixed;left:8px;top:152px;z-index:40;display:none;padding:4px 10px;font-size:12px;opacity:.9;cursor:pointer';
    b.addEventListener('click', open); document.body.appendChild(b);
    setInterval(() => { let show = false; try { show = typeof G !== 'undefined' && !!G && !!G.p && armyN() > 0; } catch (e) { } b.style.display = show ? '' : 'none'; b.textContent = tx().btn; }, BTN_CHECK_MS);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountButton); else mountButton();
  window.Supply1207 = { open, ensure, extraUpkeep, hopsHome, tickLine, enact, transportLoss, PROJECTS, UPKEEP_PER_100, tierMul, effOf, TX };
})();
