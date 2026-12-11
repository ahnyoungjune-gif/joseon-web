/* ==== bldact1126.js (11/26 사용자): 「45개 건물중에 상호작용 안되는 건물 있니? 없으면 있게 하고」
   투자 말고 할 일이 없던 5곳에 건물 행동을 둘씩: 비행장·미사일 기지·CCTV 관제소·발전소·식량 허브.
   일(하루, 돈+능력치 성장)은 기존 work(), 돈을 들이는 일은 고을 수치(치안·산업·민심) 또는 명성을 올린다. 18개 언어. */
(function () {
'use strict';
const LANGS = (window.TJ_LANG_ORDER1210||['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar']);
// 고을 수치를 올리는 행동: [건물, 비용, 고을 수치 키, 오름]  /  일: [건물, 기본 품삯, 성장 능력치]
const BUY = { airfield: [300, 'fame', 3], missile: [500, 'safe', 6], cctv: [800, 'safe', 5], power: [1500, 'biz', 5], foodhub: [1000, 'mind', 5] };
const JOB = { airfield: [40, 'tac'], missile: [45, 'str'], cctv: [35, 'int'], power: [45, 'str'], foodhub: [40, 'str'] };
const T = {
 job_airfield:'비행기 정비 일|Aircraft mechanic work|飛行機整備の仕事|飞机维修工作|飛機維修工作|Mecánico de aviones|Mecânico de aviões|Flugzeugmechaniker|Mécanicien d’avion|Механик самолётов|Thợ sửa máy bay|Kerja mekanik pesawat|Uçak bakım işi|Mechanik samolotów|Meccanico d’aerei|Механік літаків|ช่างซ่อมเครื่องบิน|ميكانيكي طائرات|विमान रखरखाव का काम|Aircraft mechanic work|Aircraft mechanic work|Aircraft mechanic work|Aircraft mechanic work|Aircraft mechanic work|Aircraft mechanic work|Aircraft mechanic work',
 buy_airfield:'유람 비행|Sightseeing flight|遊覧飛行|观光飞行|觀光飛行|Vuelo panorámico|Voo panorâmico|Rundflug|Vol touristique|Обзорный полёт|Bay ngắm cảnh|Penerbangan wisata|Gezi uçuşu|Lot widokowy|Volo panoramico|Оглядовий політ|บินชมวิว|رحلة جوية سياحية|सैर की उड़ान|Sightseeing flight|Sightseeing flight|Sightseeing flight|Sightseeing flight|Sightseeing flight|Sightseeing flight|Sightseeing flight',
 job_missile:'기지 경비 일|Base guard duty|基地警備の仕事|基地警卫工作|基地警衛工作|Guardia de la base|Guarda da base|Wachdienst|Garde de la base|Охрана базы|Canh gác căn cứ|Jaga pangkalan|Üs nöbeti|Warta w bazie|Guardia della base|Охорона бази|เวรยามฐาน|حراسة القاعدة|सैन्य अड्डे की पहरेदारी|Base guard duty|Base guard duty|Base guard duty|Base guard duty|Base guard duty|Base guard duty|Base guard duty',
 buy_missile:'방공 훈련|Air-defense drill|防空訓練|防空演习|防空演習|Simulacro antiaéreo|Exercício antiaéreo|Luftabwehrübung|Exercice de défense aérienne|Учения ПВО|Diễn tập phòng không|Latihan pertahanan udara|Hava savunma tatbikatı|Ćwiczenia OPL|Esercitazione antiaerea|Навчання ППО|ซ้อมป้องกันภัยทางอากาศ|تدريب الدفاع الجوي|वायु रक्षा अभ्यास|Air-defense drill|Air-defense drill|Air-defense drill|Air-defense drill|Air-defense drill|Air-defense drill|Air-defense drill',
 job_cctv:'관제 요원 일|Monitoring shift|監視員の仕事|监控值班|監控值班|Turno de vigilancia|Turno de monitoramento|Überwachungsschicht|Poste de surveillance|Смена наблюдения|Ca giám sát|Shift pemantauan|İzleme vardiyası|Zmiana monitoringu|Turno di sorveglianza|Зміна спостереження|กะเฝ้าจอ|نوبة مراقبة|निगरानी कर्मी का काम|Monitoring shift|Monitoring shift|Monitoring shift|Monitoring shift|Monitoring shift|Monitoring shift|Monitoring shift',
 buy_cctv:'관제망 늘리기|Expand camera network|監視網を広げる|扩大监控网|擴大監控網|Ampliar la red de cámaras|Ampliar a rede de câmeras|Kameranetz erweitern|Étendre le réseau de caméras|Расширить сеть камер|Mở rộng mạng camera|Perluas jaringan kamera|Kamera ağını genişlet|Rozbuduj sieć kamer|Espandi la rete di telecamere|Розширити мережу камер|ขยายเครือข่ายกล้อง|توسيع شبكة الكاميرات|निगरानी नेटवर्क बढ़ाएँ|Expand camera network|Expand camera network|Expand camera network|Expand camera network|Expand camera network|Expand camera network|Expand camera network',
 job_power:'발전소 일|Power plant work|発電所の仕事|发电厂工作|發電廠工作|Trabajo en la central|Trabalho na usina|Arbeit im Kraftwerk|Travail à la centrale|Работа на электростанции|Làm ở nhà máy điện|Kerja di pembangkit|Santral işi|Praca w elektrowni|Lavoro alla centrale|Робота на електростанції|งานโรงไฟฟ้า|العمل في محطة الكهرباء|बिजलीघर का काम|Power plant work|Power plant work|Power plant work|Power plant work|Power plant work|Power plant work|Power plant work',
 buy_power:'전깃줄 늘리기|Extend power lines|送電線を延ばす|延伸输电线|延伸輸電線|Extender el tendido eléctrico|Estender a rede elétrica|Stromleitungen ausbauen|Étendre les lignes électriques|Протянуть линии электропередач|Kéo thêm đường điện|Perluas jaringan listrik|Elektrik hattı uzat|Rozbuduj linie energetyczne|Estendi le linee elettriche|Протягнути лінії електропередач|ขยายสายไฟฟ้า|مد خطوط الكهرباء|बिजली की लाइनें बढ़ाएँ|Extend power lines|Extend power lines|Extend power lines|Extend power lines|Extend power lines|Extend power lines|Extend power lines',
 job_foodhub:'물류 일|Logistics work|物流の仕事|物流工作|物流工作|Trabajo de logística|Trabalho de logística|Logistikarbeit|Travail logistique|Работа на складе|Làm hậu cần|Kerja logistik|Lojistik işi|Praca w logistyce|Lavoro di logistica|Робота на складі|งานโลจิสติกส์|عمل لوجستي|माल ढुलाई का काम|Logistics work|Logistics work|Logistics work|Logistics work|Logistics work|Logistics work|Logistics work',
 buy_foodhub:'식량 나눔|Share food with the town|食料を配る|分发粮食|分發糧食|Repartir comida|Distribuir comida|Lebensmittel verteilen|Distribuer des vivres|Раздать продовольствие|Phát lương thực|Bagikan pangan|Gıda dağıt|Rozdaj żywność|Distribuisci cibo|Роздати продовольство|แจกอาหาร|توزيع الطعام|खाद्य वितरण|Share food with the town|Share food with the town|Share food with the town|Share food with the town|Share food with the town|Share food with the town|Share food with the town',
 safe:'치안|safety|治安|治安|治安|seguridad|segurança|Sicherheit|sécurité|порядок|an ninh|keamanan|asayiş|bezpieczeństwo|sicurezza|порядок|ความปลอดภัย|الأمن|क़ानून-व्यवस्था|safety|safety|safety|safety|safety|safety|safety',
 biz:'산업|industry|産業|产业|產業|industria|indústria|Industrie|industrie|промышленность|công nghiệp|industri|sanayi|przemysł|industria|промисловість|อุตสาหกรรม|الصناعة|उद्योग|industry|industry|industry|industry|industry|industry|industry',
 mind:'민심|public mood|民心|民心|民心|ánimo público|ânimo do povo|Volksstimmung|moral du peuple|настроение народа|lòng dân|suasana rakyat|halkın gönlü|nastroje ludu|umore popolare|настрій людей|ขวัญประชาชน|مزاج الناس|जनभावना|public mood|public mood|public mood|public mood|public mood|public mood|public mood',
 fame:'명성|fame|名声|名声|名聲|fama|fama|Ruhm|renommée|слава|danh tiếng|ketenaran|ün|sława|fama|слава|ชื่อเสียง|الشهرة|प्रतिष्ठा|fame|fame|fame|fame|fame|fame|fame',
 day:'하루|1 day|1日|1天|1天|1 día|1 dia|1 Tag|1 jour|1 день|1 ngày|1 hari|1 gün|1 dzień|1 giorno|1 день|1 วัน|يوم|एक दिन|1 day|1 day|1 day|1 day|1 day|1 day|1 day',
 nomoney:'돈이 모자란다.|Not enough money.|お金が足りない。|钱不够。|錢不夠。|No hay suficiente dinero.|Dinheiro insuficiente.|Nicht genug Geld.|Pas assez d’argent.|Не хватает денег.|Không đủ tiền.|Uang tidak cukup.|Yeterli para yok.|Za mało pieniędzy.|Soldi insufficienti.|Бракує грошей.|เงินไม่พอ|المال لا يكفي.|पैसे पर्याप्त नहीं हैं।|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.',
 cur:'냥|nyang|両|两|兩|nyang|nyang|Nyang|nyang|нян|兩|nyang|nyang|nyang|nyang|нян|นยัง|نيانغ|न्यांग|nyang|nyang|nyang|nyang|nyang|nyang|nyang'
};
const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
const L = k => { const a = T[k].split('|'); return a[Math.max(0, LANGS.indexOf(lang()))] || a[1]; };
const num = n => { try { return fmt(n); } catch (e) { return String(n); } };
if (typeof bActions !== 'function') return;
const _ba = bActions;
bActions = function (id, c) {
  const A = _ba.apply(this, arguments);
  try {
    if (!c || !BUY[id] || !G || !G.p) return A;
    const p = G.p, [cost, key, up] = BUY[id], [base, stat] = JOB[id];
    A.unshift({ l: L('job_' + id), day: 1, fn: () => work(L('job_' + id), base, 1 + (c.size || 1) * 0.1, stat) });
    A.unshift({ l: `${L('buy_' + id)} (${num(cost)}${L('cur')} · ${L(key)} +${up})`, fn: async () => {
      if (p.money < cost) return say(L('nomoney'));
      p.money -= cost; try { sfx('coins'); } catch (e) {}
      if (key === 'fame') p.fame = (p.fame || 0) + up; else c[key] = Math.max(0, Math.min(100, (c[key] || 0) + up));
      await say(`${L('buy_' + id)} · ${L(key)} +${up}`);
    } });
  } catch (e) { console.warn('bldact1126', e); }
  return A;
};
})();
