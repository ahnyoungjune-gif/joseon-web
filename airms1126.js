/* ==== airms1126.js (11/26 18:01 사용자)
   「비행장 — 비행기 제작 추가, 비행기 종류 없으면 비행기 종류 개발 메뉴도 비행장에 넣어 주고,
     미사일 기지는 미사일 제작 넣고 방어적 사용인지 공격적 사용인지 골라서 어느 나라를 대비할지 정하고 어느 도시에 쏠지 정할 수 있게, 미사일 개발도 되게」
   - 비행장: 기종 개발(돈 + 며칠) → 제작(대수만큼 돈) → 만든 비행기는 짐(goods)으로 들어가 부대 편성에 쓴다(전투기·폭격기·제트 전투기). 정찰기는 정찰 비행.
   - 미사일 기지: 미사일 개발 → 제작(재고) → 운용 방침(방어/공격 + 대비할 나라) → 공격이면 그 나라 도시를 골라 발사.
     방어: 대비국과 싸우는 동안 기지 둘레(사거리) 내 고을 수비 병력에 요격 미사일 1기당 +2% (최대 +60%), 재고는 쓰지 않음.
     공격: 사거리 안 도시에 발사 → 그 도시 병사·성벽·인구가 깎이고, 그 나라와 관계 -25 · 전쟁.
   18개 언어. 상태는 G.p.air1126 · G.p.ms1126 (저장 파일에 같이 들어감). */
(function () {
'use strict';
const LANGS = (window.TJ_LANG_ORDER1210||['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar']);
const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
const pickL = s => { const a = s.split('|'); return a[Math.max(0, LANGS.indexOf(lang()))] || a[1]; };
const num = n => { try { return fmt(Math.round(n)); } catch (e) { return String(Math.round(n)); } };
const DAY = 1, DEG_KM = 111;                  // 위경도 1도 ≈ 111km (사거리 표시용)
/* ---------- 기종 · 미사일 (값은 여기서만 고친다) ---------- */
// dev: 개발비, days: 개발 날수, make: 1대 값, req: 먼저 개발해야 할 기종, tech: 필요한 연구, good: 만든 것이 짐(부대 편성용)으로 들어감, free: 이 연구가 있으면 개발 없이 바로
const PLANES = [
 { k: 'recon',   dev: 5000,  days: 20, make: 800,  req: [],          tech: 'airforce', good: null },
 { k: 'fighter', dev: 12000, days: 30, make: 1500, req: [],          tech: 'airforce', good: 1, free: 'mil_7_1' },
 { k: 'bomber',  dev: 30000, days: 45, make: 4000, req: ['fighter'], tech: 'airforce', good: 1 },
 { k: 'cargo',   dev: 15000, days: 30, make: 3000, req: ['recon'],   tech: 'airforce', good: null },
 { k: 'jet',     dev: 60000, days: 60, make: 9000, req: ['fighter'], tech: 'airforce', good: 1 }];
// range: 사거리(위경도 도), kill: 도시 병사 깎는 비율, wall: 성벽 깎기, pop: 인구 깎는 비율, def: 방어용(요격)
const MISS = [
 { k: 'srbm',   dev: 20000,  days: 30, make: 3000,  req: [],         range: 4.5, kill: 0.12, wall: 6,  pop: 0.01 },
 { k: 'sam',    dev: 25000,  days: 30, make: 2500,  req: [],         def: true },
 { k: 'cruise', dev: 35000,  days: 45, make: 4000,  req: ['srbm'],   range: 9,   kill: 0.10, wall: 12, pop: 0.005 },
 { k: 'irbm',   dev: 60000,  days: 60, make: 8000,  req: ['srbm'],   range: 30,  kill: 0.20, wall: 10, pop: 0.02 },
 { k: 'icbm',   dev: 150000, days: 90, make: 20000, req: ['irbm'],   range: 999, kill: 0.30, wall: 15, pop: 0.04 }];
const DEF_PER = 0.02, DEF_MAX = 0.6, DEF_RANGE = 4.5;   // 요격 미사일 1기당 수비 +2%, 최대 +60%, 기지 둘레 4.5도
const LAUNCH_MAX = 10, REL_HIT = -25;                     // 한 번에 쏠 수 있는 최대 수, 맞은 나라 관계
const T = {
 // 이름
 recon:'정찰기|Recon plane|偵察機|侦察机|偵察機|Avión de reconocimiento|Avião de reconhecimento|Aufklärer|Avion de reconnaissance|Самолёт-разведчик|Máy bay trinh sát|Pesawat intai|Keşif uçağı|Samolot rozpoznawczy|Ricognitore|Літак-розвідник|เครื่องบินลาดตระเวน|طائرة استطلاع|टोही विमान|Recon plane|Recon plane|Recon plane|Recon plane|Recon plane|Recon plane|Recon plane',
 fighter:'전투기|Fighter|戦闘機|战斗机|戰鬥機|Caza|Caça|Jagdflugzeug|Chasseur|Истребитель|Máy bay tiêm kích|Pesawat tempur|Avcı uçağı|Myśliwiec|Caccia|Винищувач|เครื่องบินขับไล่|مقاتلة|लड़ाकू विमान|Fighter|Fighter|Fighter|Fighter|Fighter|Fighter|Fighter',
 bomber:'폭격기|Bomber|爆撃機|轰炸机|轟炸機|Bombardero|Bombardeiro|Bomber|Bombardier|Бомбардировщик|Máy bay ném bom|Pesawat pengebom|Bombardıman uçağı|Bombowiec|Bombardiere|Бомбардувальник|เครื่องบินทิ้งระเบิด|قاذفة|बमवर्षक|Bomber|Bomber|Bomber|Bomber|Bomber|Bomber|Bomber',
 cargo:'수송기|Transport plane|輸送機|运输机|運輸機|Avión de transporte|Avião de transporte|Transportflugzeug|Avion de transport|Транспортный самолёт|Máy bay vận tải|Pesawat angkut|Nakliye uçağı|Samolot transportowy|Aereo da trasporto|Транспортний літак|เครื่องบินขนส่ง|طائرة نقل|परिवहन विमान|Transport plane|Transport plane|Transport plane|Transport plane|Transport plane|Transport plane|Transport plane',
 jet:'제트 전투기|Jet fighter|ジェット戦闘機|喷气战斗机|噴氣戰鬥機|Caza a reacción|Caça a jato|Düsenjäger|Chasseur à réaction|Реактивный истребитель|Tiêm kích phản lực|Jet tempur|Jet avcı|Myśliwiec odrzutowy|Caccia a reazione|Реактивний винищувач|เครื่องบินขับไล่ไอพ่น|مقاتلة نفاثة|जेट लड़ाकू विमान|Jet fighter|Jet fighter|Jet fighter|Jet fighter|Jet fighter|Jet fighter|Jet fighter',
 srbm:'단거리 탄도미사일|Short-range ballistic missile|短距離弾道ミサイル|短程弹道导弹|短程彈道飛彈|Misil balístico de corto alcance|Míssil balístico de curto alcance|Kurzstreckenrakete|Missile balistique courte portée|Ракета малой дальности|Tên lửa đạn đạo tầm ngắn|Rudal balistik jarak pendek|Kısa menzilli balistik füze|Pocisk krótkiego zasięgu|Missile balistico a corto raggio|Ракета малої дальності|ขีปนาวุธพิสัยใกล้|صاروخ باليستي قصير المدى|कम दूरी की बैलिस्टिक मिसाइल|Short-range ballistic missile|Short-range ballistic missile|Short-range ballistic missile|Short-range ballistic missile|Short-range ballistic missile|Short-range ballistic missile|Short-range ballistic missile',
 sam:'요격 미사일|Interceptor missile|迎撃ミサイル|拦截导弹|攔截飛彈|Misil interceptor|Míssil interceptador|Abfangrakete|Missile intercepteur|Ракета-перехватчик|Tên lửa đánh chặn|Rudal pencegat|Önleme füzesi|Pocisk przechwytujący|Missile intercettore|Ракета-перехоплювач|ขีปนาวุธสกัดกั้น|صاروخ اعتراضي|अवरोधक मिसाइल|Interceptor missile|Interceptor missile|Interceptor missile|Interceptor missile|Interceptor missile|Interceptor missile|Interceptor missile',
 cruise:'순항 미사일|Cruise missile|巡航ミサイル|巡航导弹|巡弋飛彈|Misil de crucero|Míssil de cruzeiro|Marschflugkörper|Missile de croisière|Крылатая ракета|Tên lửa hành trình|Rudal jelajah|Seyir füzesi|Pocisk manewrujący|Missile da crociera|Крилата ракета|ขีปนาวุธร่อน|صاروخ كروز|क्रूज़ मिसाइल|Cruise missile|Cruise missile|Cruise missile|Cruise missile|Cruise missile|Cruise missile|Cruise missile',
 irbm:'중거리 탄도미사일|Intermediate-range missile|中距離弾道ミサイル|中程弹道导弹|中程彈道飛彈|Misil de alcance intermedio|Míssil de alcance intermediário|Mittelstreckenrakete|Missile à portée intermédiaire|Ракета средней дальности|Tên lửa tầm trung|Rudal jarak menengah|Orta menzilli füze|Pocisk średniego zasięgu|Missile a medio raggio|Ракета середньої дальності|ขีปนาวุธพิสัยกลาง|صاروخ متوسط المدى|मध्यम दूरी की बैलिस्टिक मिसाइल|Intermediate-range missile|Intermediate-range missile|Intermediate-range missile|Intermediate-range missile|Intermediate-range missile|Intermediate-range missile|Intermediate-range missile',
 icbm:'대륙간 탄도미사일|Intercontinental ballistic missile|大陸間弾道ミサイル|洲际弹道导弹|洲際彈道飛彈|Misil intercontinental|Míssil intercontinental|Interkontinentalrakete|Missile intercontinental|Межконтинентальная ракета|Tên lửa xuyên lục địa|Rudal antarbenua|Kıtalararası füze|Pocisk międzykontynentalny|Missile intercontinentale|Міжконтинентальна ракета|ขีปนาวุธข้ามทวีป|صاروخ عابر للقارات|अंतरमहाद्वीपीय बैलिस्टिक मिसाइल|Intercontinental ballistic missile|Intercontinental ballistic missile|Intercontinental ballistic missile|Intercontinental ballistic missile|Intercontinental ballistic missile|Intercontinental ballistic missile|Intercontinental ballistic missile',
 // 단추
 adev:'비행기 개발|Develop aircraft|航空機の開発|研发飞机|研發飛機|Desarrollar aviones|Desenvolver aviões|Flugzeuge entwickeln|Développer des avions|Разработка самолётов|Phát triển máy bay|Kembangkan pesawat|Uçak geliştir|Rozwój samolotów|Sviluppa aerei|Розробка літаків|พัฒนาเครื่องบิน|تطوير الطائرات|विमान विकसित करें|Develop aircraft|Develop aircraft|Develop aircraft|Develop aircraft|Develop aircraft|Develop aircraft|Develop aircraft',
 amake:'비행기 제작|Build aircraft|航空機の製作|制造飞机|製造飛機|Construir aviones|Construir aviões|Flugzeuge bauen|Construire des avions|Постройка самолётов|Chế tạo máy bay|Buat pesawat|Uçak üret|Budowa samolotów|Costruisci aerei|Будування літаків|สร้างเครื่องบิน|صنع الطائرات|विमान बनाएँ|Build aircraft|Build aircraft|Build aircraft|Build aircraft|Build aircraft|Build aircraft|Build aircraft',
 recfly:'정찰 비행|Reconnaissance flight|偵察飛行|侦察飞行|偵察飛行|Vuelo de reconocimiento|Voo de reconhecimento|Aufklärungsflug|Vol de reconnaissance|Разведывательный полёт|Bay trinh sát|Terbang intai|Keşif uçuşu|Lot rozpoznawczy|Volo di ricognizione|Розвідувальний політ|บินลาดตระเวน|رحلة استطلاع|टोही उड़ान|Reconnaissance flight|Reconnaissance flight|Reconnaissance flight|Reconnaissance flight|Reconnaissance flight|Reconnaissance flight|Reconnaissance flight',
 mdev:'미사일 개발|Develop missiles|ミサイルの開発|研发导弹|研發飛彈|Desarrollar misiles|Desenvolver mísseis|Raketen entwickeln|Développer des missiles|Разработка ракет|Phát triển tên lửa|Kembangkan rudal|Füze geliştir|Rozwój pocisków|Sviluppa missili|Розробка ракет|พัฒนาขีปนาวุธ|تطوير الصواريخ|मिसाइल विकसित करें|Develop missiles|Develop missiles|Develop missiles|Develop missiles|Develop missiles|Develop missiles|Develop missiles',
 mmake:'미사일 제작|Build missiles|ミサイルの製作|制造导弹|製造飛彈|Fabricar misiles|Fabricar mísseis|Raketen bauen|Fabriquer des missiles|Производство ракет|Chế tạo tên lửa|Buat rudal|Füze üret|Produkcja pocisków|Costruisci missili|Виробництво ракет|สร้างขีปนาวุธ|صنع الصواريخ|मिसाइल बनाएँ|Build missiles|Build missiles|Build missiles|Build missiles|Build missiles|Build missiles|Build missiles',
 mpol:'운용 방침|Deployment policy|運用方針|运用方针|運用方針|Política de uso|Política de uso|Einsatzdoktrin|Doctrine d’emploi|Порядок применения|Phương châm sử dụng|Kebijakan penggunaan|Kullanım politikası|Doktryna użycia|Dottrina d’impiego|Порядок застосування|นโยบายการใช้|سياسة الاستخدام|तैनाती नीति|Deployment policy|Deployment policy|Deployment policy|Deployment policy|Deployment policy|Deployment policy|Deployment policy',
 mfire:'미사일 발사|Launch missiles|ミサイル発射|发射导弹|發射飛彈|Lanzar misiles|Lançar mísseis|Raketen abfeuern|Lancer des missiles|Запуск ракет|Phóng tên lửa|Luncurkan rudal|Füze fırlat|Odpal pociski|Lancia missili|Запуск ракет|ยิงขีปนาวุธ|إطلاق الصواريخ|मिसाइल दागें|Launch missiles|Launch missiles|Launch missiles|Launch missiles|Launch missiles|Launch missiles|Launch missiles',
 // 말
 defm:'방어|Defensive|防御|防御|防禦|Defensivo|Defensivo|Defensiv|Défensif|Оборона|Phòng thủ|Bertahan|Savunma|Obronnie|Difensivo|Оборона|ป้องกัน|دفاعي|रक्षात्मक|Defensive|Defensive|Defensive|Defensive|Defensive|Defensive|Defensive',
 offm:'공격|Offensive|攻撃|进攻|進攻|Ofensivo|Ofensivo|Offensiv|Offensif|Нападение|Tấn công|Menyerang|Saldırı|Ofensywnie|Offensivo|Наступ|โจมตี|هجومي|आक्रामक|Offensive|Offensive|Offensive|Offensive|Offensive|Offensive|Offensive',
 foe:'대비할 나라|Nation to guard against|備える国|防备国家|防備國家|País contra el que prepararse|País a vigiar|Gegner|Pays visé|Против какой страны|Đề phòng nước|Negara yang diwaspadai|Hazırlanılan ülke|Przeciw komu|Paese da cui difendersi|Проти якої країни|ประเทศที่เตรียมรับมือ|الدولة المستهدفة|जिस देश से रक्षा करनी है|Nation to guard against|Nation to guard against|Nation to guard against|Nation to guard against|Nation to guard against|Nation to guard against|Nation to guard against',
 target:'목표 도시|Target city|目標都市|目标城市|目標城市|Ciudad objetivo|Cidade alvo|Zielstadt|Ville cible|Город-цель|Thành phố mục tiêu|Kota sasaran|Hedef şehir|Miasto docelowe|Città bersaglio|Місто-ціль|เมืองเป้าหมาย|المدينة المستهدفة|लक्षित नगर|Target city|Target city|Target city|Target city|Target city|Target city|Target city',
 dev:'개발|Develop|開発|研发|研發|Desarrollar|Desenvolver|Entwickeln|Développer|Разработать|Phát triển|Kembangkan|Geliştir|Opracuj|Sviluppa|Розробити|พัฒนา|طوّر|विकसित करें|Develop|Develop|Develop|Develop|Develop|Develop|Develop',
 make:'만들기|Build|作る|制造|製造|Fabricar|Fabricar|Bauen|Fabriquer|Сделать|Chế tạo|Buat|Üret|Zbuduj|Costruisci|Зробити|สร้าง|اصنع|बनाएँ|Build|Build|Build|Build|Build|Build|Build',
 fire:'발사|Launch|発射|发射|發射|Lanzar|Lançar|Abfeuern|Lancer|Пуск|Phóng|Luncurkan|Fırlat|Odpal|Lancia|Пуск|ยิง|أطلق|दागें|Launch|Launch|Launch|Launch|Launch|Launch|Launch',
 done:'개발 완료|developed|開発済み|已研发|已研發|desarrollado|desenvolvido|entwickelt|développé|разработано|đã phát triển|selesai|geliştirildi|opracowano|sviluppato|розроблено|พัฒนาแล้ว|مطوَّر|विकास पूरा|developed|developed|developed|developed|developed|developed|developed',
 ing:'개발 중|in development|開発中|研发中|研發中|en desarrollo|em desenvolvimento|in Entwicklung|en développement|в разработке|đang phát triển|sedang dikembangkan|geliştiriliyor|w trakcie|in sviluppo|у розробці|กำลังพัฒนา|قيد التطوير|विकास जारी|in development|in development|in development|in development|in development|in development|in development',
 need:'먼저|needs|先に|需先|需先|requiere|requer|braucht|nécessite|нужно|cần|perlu|gerekir|wymaga|richiede|потрібно|ต้องมี|يتطلب|पहले आवश्यक|needs|needs|needs|needs|needs|needs|needs',
 day:'일|d|日|天|天|d|d|T|j|дн|ngày|hr|g|d|g|дн|วัน|ي|दिन|d|d|d|d|d|d|d',
 have:'보유|owned|保有|持有|持有|en reserva|em estoque|Bestand|en stock|в запасе|đang có|dimiliki|mevcut|zapas|in riserva|в запасі|มีอยู่|المخزون|उपलब्ध|owned|owned|owned|owned|owned|owned|owned',
 range:'사거리|range|射程|射程|射程|alcance|alcance|Reichweite|portée|дальность|tầm bắn|jangkauan|menzil|zasięg|gittata|дальність|พิสัย|المدى|मारक दूरी|range|range|range|range|range|range|range',
 nomoney:'돈이 모자란다.|Not enough money.|お金が足りない。|钱不够。|錢不夠。|No hay suficiente dinero.|Dinheiro insuficiente.|Nicht genug Geld.|Pas assez d’argent.|Не хватает денег.|Không đủ tiền.|Uang tidak cukup.|Yeterli para yok.|Za mało pieniędzy.|Soldi insufficienti.|Бракує грошей.|เงินไม่พอ|المال لا يكفي.|पैसे पर्याप्त नहीं हैं।|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.',
 none:'없음|none|なし|无|無|ninguno|nenhum|keine|aucun|нет|không có|tidak ada|yok|brak|nessuno|немає|ไม่มี|لا يوجد|कोई नहीं|none|none|none|none|none|none|none',
 nodev:'아직 개발한 것이 없다.|Nothing developed yet.|まだ開発したものがない。|还没有研发成果。|還沒有研發成果。|Aún no hay nada desarrollado.|Nada desenvolvido ainda.|Noch nichts entwickelt.|Rien de développé.|Пока ничего не разработано.|Chưa phát triển gì.|Belum ada yang dikembangkan.|Henüz bir şey geliştirilmedi.|Nic jeszcze nie opracowano.|Ancora nulla di sviluppato.|Ще нічого не розроблено.|ยังไม่ได้พัฒนาอะไร|لم يُطوَّر شيء بعد.|अभी कुछ विकसित नहीं किया गया है।|Nothing developed yet.|Nothing developed yet.|Nothing developed yet.|Nothing developed yet.|Nothing developed yet.|Nothing developed yet.|Nothing developed yet.',
 outr:'사거리 밖|out of range|射程外|超出射程|超出射程|fuera de alcance|fora de alcance|außer Reichweite|hors de portée|вне досягаемости|ngoài tầm|di luar jangkauan|menzil dışı|poza zasięgiem|fuori portata|поза досяжністю|นอกพิสัย|خارج المدى|मारक दूरी से बाहर|out of range|out of range|out of range|out of range|out of range|out of range|out of range',
 hit:'미사일이 떨어졌다|Missiles struck|ミサイルが着弾した|导弹命中|飛彈命中|Los misiles impactaron|Os mísseis atingiram|Raketen schlugen ein|Les missiles ont frappé|Ракеты поразили|Tên lửa đã rơi xuống|Rudal menghantam|Füzeler isabet etti|Pociski trafiły|I missili hanno colpito|Ракети влучили|ขีปนาวุธตกใส่|سقطت الصواريخ على|मिसाइलों ने प्रहार किया|Missiles struck|Missiles struck|Missiles struck|Missiles struck|Missiles struck|Missiles struck|Missiles struck',
 soldier:'병사|soldiers|兵士|士兵|士兵|soldados|soldados|Soldaten|soldats|солдат|binh sĩ|prajurit|asker|żołnierzy|soldati|солдатів|ทหาร|جندي|सैनिक|soldiers|soldiers|soldiers|soldiers|soldiers|soldiers|soldiers',
 wall:'성벽|walls|城壁|城墙|城牆|murallas|muralhas|Mauern|remparts|стены|tường thành|tembok|surlar|mury|mura|стіни|กำแพง|الأسوار|नगरदीवार|walls|walls|walls|walls|walls|walls|walls',
 devdone:'개발이 끝났다|development finished|の開発が完了した|研发完成|研發完成|desarrollo terminado|desenvolvimento concluído|Entwicklung abgeschlossen|développement terminé|разработка завершена|đã phát triển xong|selesai dikembangkan|geliştirme tamamlandı|opracowanie ukończone|sviluppo completato|розробку завершено|พัฒนาเสร็จแล้ว|اكتمل التطوير|विकास पूरा हुआ|development finished|development finished|development finished|development finished|development finished|development finished|development finished',
 scout:'정찰기가 먼 고을 소식을 가져왔다.|The recon plane brought news of distant towns.|偵察機が遠くの町の情報を持ち帰った。|侦察机带回了远方城镇的消息。|偵察機帶回了遠方城鎮的消息。|El avión trajo noticias de ciudades lejanas.|O avião trouxe notícias de cidades distantes.|Der Aufklärer brachte Nachrichten aus fernen Städten.|L’avion a rapporté des nouvelles de villes lointaines.|Разведчик принёс вести о дальних городах.|Máy bay trinh sát mang tin từ các thành xa.|Pesawat intai membawa kabar kota jauh.|Keşif uçağı uzak şehirlerden haber getirdi.|Samolot przywiózł wieści z dalekich miast.|Il ricognitore ha portato notizie di città lontane.|Розвідник приніс вісті з далеких міст.|เครื่องบินนำข่าวเมืองไกลกลับมา|جلبت الطائرة أخبار المدن البعيدة.|टोही विमान दूर के नगरों की ख़बर लाया।|The recon plane brought news of distant towns.|The recon plane brought news of distant towns.|The recon plane brought news of distant towns.|The recon plane brought news of distant towns.|The recon plane brought news of distant towns.|The recon plane brought news of distant towns.|The recon plane brought news of distant towns.',
 defnote:'대비국과 싸우는 동안 사거리 안 내 고을 수비 +|While at war with that nation, my towns in range get defense +|その国と交戦中、射程内の自領の守備 +|与该国交战时，射程内我方城镇守备 +|與該國交戰時，射程內我方城鎮守備 +|En guerra con ese país, mis ciudades en alcance: defensa +|Em guerra com esse país, minhas cidades no alcance: defesa +|Im Krieg mit diesem Land: Verteidigung meiner Städte in Reichweite +|En guerre contre ce pays, défense de mes villes à portée +|При войне с этой страной оборона моих городов в зоне +|Khi giao chiến với nước đó, thủ bị thành trong tầm +|Saat berperang, pertahanan kota dalam jangkauan +|O ülkeyle savaşta menzildeki şehirlerimin savunması +|Podczas wojny obrona moich miast w zasięgu +|In guerra con quel paese, difesa delle mie città in portata +|Під час війни оборона моїх міст у зоні +|ขณะทำสงคราม การป้องกันเมืองในพิสัย +|أثناء الحرب، دفاع مدني ضمن المدى +|चुने गए देश से युद्ध के दौरान सीमा में स्थित अपने नगरों की रक्षा +|While at war with that nation, my towns in range get defense +|While at war with that nation, my towns in range get defense +|While at war with that nation, my towns in range get defense +|While at war with that nation, my towns in range get defense +|While at war with that nation, my towns in range get defense +|While at war with that nation, my towns in range get defense +|While at war with that nation, my towns in range get defense +'
};
const L = k => T[k] ? pickL(T[k]) : k;
const inTech = t => { try { return !t || (G.p.techs || []).includes(t); } catch (e) { return false; } };
const AIR = () => (G.p.air1126 = G.p.air1126 || { dev: {}, prog: {} });
const MS = () => (G.p.ms1126 = G.p.ms1126 || { dev: {}, prog: {}, stock: {}, mode: 'def', foe: null, tgt: null });
const today = () => (G && G.p && G.p.days) || 0;
const hasDev = (S, d) => !!S.dev[d.k] || (d.free && inTech(d.free));
const dist = (a, b) => Math.hypot((a.lon || 0) - (b.lon || 0), (a.lat || 0) - (b.lat || 0));
const myBases = () => { try { return owned().filter(c => (c.bld || []).includes('missile')); } catch (e) { return []; } };
const foes = () => { const s = new Set(); for (const c of Object.values(G.cities)) if (c.owner && !['player', 'neutral'].includes(c.owner)) s.add(c.owner); return [...s]; };
/* ---------- 개발 진행 (날이 지나면 끝난 것을 알림) ---------- */
function tick() {
  try {
    if (!G || !G.p) return;
    for (const [S, list] of [[AIR(), PLANES], [MS(), MISS]])
      for (const d of list) { const pr = S.prog[d.k]; if (pr && today() - pr.d0 >= d.days) { delete S.prog[d.k]; S.dev[d.k] = true; G.news.push(`${L(d.k)} ${L('devdone')}`); try { toast(`${L(d.k)} · ${L('devdone')}`); } catch (e) {} } }
  } catch (e) { console.warn('airms1126', e); }
}
/* ---------- 공통 창: 개발 ---------- */
function devWin(title, S, list) {
  const p = G.p;
  const row = d => {
    const ok = hasDev(S, d), pr = S.prog[d.k], lack = d.req.filter(r => !hasDev(S, list.find(x => x.k === r))), noTech = d.tech && !inTech(d.tech);
    const st = ok ? `<b>${L('done')}</b>` : pr ? `${L('ing')} ${Math.max(0, Math.min(d.days, today() - pr.d0))}/${d.days}${L('day')}`
      : lack.length ? `${L('need')} ${lack.map(L).join('·')}` : noTech ? `${L('need')} ${(TECH[d.tech] && TECH[d.tech].n) || d.tech}` : '';
    const btn = ok || pr || lack.length || noTech ? '' : `<button data-d="${d.k}"${p.money < d.dev ? ' disabled' : ''}>${L('dev')} · ${num(d.dev)} · ${d.days}${L('day')}</button>`;
    return `<tr><td><b>${L(d.k)}</b>${d.range ? `<br><small>${L('range')} ${d.range >= 999 ? '∞' : num(d.range * DEG_KM) + 'km'}</small>` : ''}</td><td>${st}</td><td class="tb">${btn}</td></tr>`;
  };
  openWin(title, `<p class="sub">💰 ${num(p.money)}</p><table class="tbl">${list.map(row).join('')}</table>`, w => {
    w.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => {
      const d = list.find(x => x.k === b.dataset.d); if (!d || p.money < d.dev) return;
      p.money -= d.dev; S.prog[d.k] = { d0: today() }; try { sfx('coins'); } catch (e) {} try { refresh(); } catch (e) {} devWin(title, S, list);
    }));
  });
}
/* ---------- 공통 창: 제작 ---------- */
function makeWin(title, S, list, onMake) {
  const p = G.p, ready = list.filter(d => hasDev(S, d));
  if (!ready.length) return say(L('nodev'));
  const row = d => `<tr><td><b>${L(d.k)}</b><br><small>${L('have')} ${num(onMake.count(d))}</small></td><td>${num(d.make)}</td><td class="tb"><div class="tb-row">${[1, 5, 10].map(n => `<button data-m="${d.k}" data-n="${n}"${p.money < d.make * n ? ' disabled' : ''}>${L('make')} ${n}</button>`).join('')}</div></td></tr>`;
  openWin(title, `<p class="sub">💰 ${num(p.money)}</p><table class="tbl trade">${ready.map(row).join('')}</table>`, w => {
    w.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
      const d = list.find(x => x.k === b.dataset.m), n = +b.dataset.n; if (!d || p.money < d.make * n) return;
      p.money -= d.make * n; onMake.add(d, n); try { sfx('anvil'); } catch (e) {} try { refresh(); } catch (e) {} makeWin(title, S, list, onMake);
    }));
  });
}
// 짐 이름은 언어마다 다르다: 전투기는 기존 「공군 비행대」가 쓰는 짐 이름, 폭격기·제트는 그 언어의 기종 이름
const goodOf = d => !d.good ? null : d.k === 'fighter' ? ((typeof UNIT !== 'undefined' && UNIT.air && UNIT.air.prod) || L('fighter')) : L(d.k);
const planeMake = {
  count: d => d.good ? (G.p.goods[goodOf(d)] || 0) : ((AIR().own || {})[d.k] || 0),
  add: (d, n) => { if (d.good) G.p.goods[goodOf(d)] = (G.p.goods[goodOf(d)] || 0) + n; else { const A = AIR(); A.own = A.own || {}; A.own[d.k] = (A.own[d.k] || 0) + n; } }
};
const missMake = { count: d => MS().stock[d.k] || 0, add: (d, n) => { const S = MS(); S.stock[d.k] = (S.stock[d.k] || 0) + n; } };
/* ---------- 미사일: 운용 방침 · 발사 ---------- */
function policyWin(c) {
  const S = MS(), F = foes();
  const sam = S.stock.sam || 0, bonus = Math.min(DEF_MAX, sam * DEF_PER);
  openWin(L('mpol'), `<div class="acts"><button class="act" data-mode="def"${S.mode === 'def' ? ' disabled' : ''}><span>🛡 ${L('defm')}</span><small>${L('defnote')}${Math.round(bonus * 100)}%</small></button>
    <button class="act" data-mode="off"${S.mode === 'off' ? ' disabled' : ''}><span>🎯 ${L('offm')}</span></button></div>
    <p class="sub">${L('foe')}: <b>${S.foe ? nationName(S.foe) : L('none')}</b></p><div class="acts">${F.map(n => `<button class="act" data-foe="${n}"${S.foe === n ? ' disabled' : ''}><span>${nationName(n)}</span></button>`).join('')}</div>`, w => {
    w.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.mode; S.tgt = null; policyWin(c); }));
    w.querySelectorAll('[data-foe]').forEach(b => b.addEventListener('click', () => { S.foe = b.dataset.foe; S.tgt = null; policyWin(c); }));
  });
}
function reach(d, t) { const B = myBases(); return B.length && Math.min(...B.map(b => dist(b, t))) <= d.range; }
function fireWin(c) {
  const S = MS(), p = G.p;
  if (S.mode !== 'off' || !S.foe) return policyWin(c);
  const targets = Object.values(G.cities).filter(x => x.owner === S.foe).sort((a, b) => dist(c, a) - dist(c, b));
  const kinds = MISS.filter(d => !d.def && (S.stock[d.k] || 0) > 0);
  if (!kinds.length) return say(`${L('mmake')} → ${L('nodev')}`);
  const t = targets.find(x => x.id === S.tgt) || targets[0]; S.tgt = t && t.id;
  openWin(L('mfire'), `<p class="sub">${L('foe')}: <b>${nationName(S.foe)}</b> · ${L('target')}: <b>${t ? t.name : L('none')}</b>${t ? ` · ${L('soldier')} ${num(t.soldiers)} · ${L('wall')} ${num(t.wall)}` : ''}</p>
    <div class="acts">${targets.slice(0, 24).map(x => `<button class="act" data-t="${x.id}"${x.id === S.tgt ? ' disabled' : ''}><span>${x.name}</span><small>${num(dist(c, x) * DEG_KM)}km</small></button>`).join('')}</div>
    <table class="tbl">${kinds.map(d => { const ok = t && reach(d, t); return `<tr><td><b>${L(d.k)}</b><br><small>${L('have')} ${S.stock[d.k]} · ${L('range')} ${d.range >= 999 ? '∞' : num(d.range * DEG_KM) + 'km'}</small></td><td class="tb"><div class="tb-row">${ok ? [1, 3, LAUNCH_MAX].filter(n => n <= S.stock[d.k]).map(n => `<button data-f="${d.k}" data-n="${n}">${L('fire')} ${n}</button>`).join('') : L('outr')}</div></td></tr>`; }).join('')}</table>`, w => {
    w.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { S.tgt = b.dataset.t; fireWin(c); }));
    w.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', async () => {
      const d = MISS.find(x => x.k === b.dataset.f), n = Math.min(+b.dataset.n, S.stock[d.k] || 0); if (!t || !n || !reach(d, t)) return;
      S.stock[d.k] -= n;
      const left = Math.pow(1 - d.kill, n), k0 = t.soldiers;
      t.soldiers = Math.round(t.soldiers * left); t.wall = Math.max(0, (t.wall || 0) - d.wall * n); t.pop = Math.round(t.pop * Math.pow(1 - d.pop, n));
      try { addRel(S.foe, REL_HIT); } catch (e) {} G.wars[S.foe] = true;
      try { sfx('cannon'); } catch (e) {}
      const msg = `${L('hit')}: ${t.name} · ${L('soldier')} -${num(k0 - t.soldiers)} · ${L('wall')} -${d.wall * n}`;
      G.news.push('!' + msg); try { refresh(); } catch (e) {} await say(msg); fireWin(c);
    }));
  });
}
/* ---------- 건물 행동에 넣기 ---------- */
function hook() {
  if (typeof bActions !== 'function' || typeof G === 'undefined') return false;
  if (window.__airms1126) return true; window.__airms1126 = 1;
  const _ba = bActions;
  bActions = function (id, c) {
    const A = _ba.apply(this, arguments);
    try {
      if (!c || !G || !G.p || c.owner !== 'player') return A;   // 내 고을의 비행장·기지에서만
      if (id === 'airfield') {
        const S = AIR();
        A.unshift({ l: L('amake'), fn: () => makeWin(L('amake'), S, PLANES, planeMake) });
        A.unshift({ l: L('adev'), fn: () => devWin(L('adev'), S, PLANES) });
        if (hasDev(S, PLANES[0]) && ((S.own || {}).recon || 0) > 0) A.push({ l: L('recfly'), day: DAY, fn: async () => { try { fogHear(3); } catch (e) {} G.news.push(L('scout')); await say(L('scout')); try { await spend(1, 5); } catch (e) {} } });
      }
      if (id === 'missile') {
        const S = MS();
        A.unshift({ l: `${L('mfire')} (${S.mode === 'off' && S.foe ? nationName(S.foe) : L('defm')})`, fn: () => fireWin(c), dis: S.mode !== 'off' || !S.foe });
        A.unshift({ l: `${L('mpol')} (${L(S.mode === 'off' ? 'offm' : 'defm')}${S.foe ? ' · ' + nationName(S.foe) : ''})`, fn: () => policyWin(c) });
        A.unshift({ l: L('mmake'), fn: () => makeWin(L('mmake'), S, MISS, missMake) });
        A.unshift({ l: L('mdev'), fn: () => devWin(L('mdev'), S, MISS) });
      }
    } catch (e) { console.warn('airms1126', e); }
    return A;
  };
  // 방어 방침: 대비국과 전쟁 중이면 기지 둘레 내 고을 수비 병력 +
  if (typeof garDefMen === 'function') {
    const _gd = garDefMen;
    garDefMen = function (c) {
      const v = _gd.apply(this, arguments);
      try { const S = G.p.ms1126; if (!S || S.mode !== 'def' || !S.foe || !G.wars[S.foe] || !c || c.owner !== 'player') return v;
        const sam = S.stock.sam || 0; if (!sam || !myBases().some(b => dist(b, c) <= DEF_RANGE)) return v;
        return Math.round(v * (1 + Math.min(DEF_MAX, sam * DEF_PER))); } catch (e) { return v; }
    };
  }
  // 새 비행 부대: 폭격기·제트 전투기 (전투기 부대는 기존 「공군 비행대」)
  if (typeof UNITS !== 'undefined' && !UNITS.some(u => u.k === 'bomber')) {
    UNITS.push({ k: 'bomber', c: 'bow', n: L('bomber'), pow: 55, cost: 40, prod: L('bomber'), per: 4, air: 1, d: `${L('bomber')} ×1 = 4` },
               { k: 'jetair', c: 'bow', n: L('jet'), pow: 70, cost: 50, prod: L('jet'), per: 1, air: 1, d: `${L('jet')} ×1 = 1` });
    for (const u of UNITS) UNIT[u.k] = u; try { Object.assign(UIMG, { bomber: 'u_gun', jetair: 'u_gun' }); } catch (e) {}
  }
  if (typeof ourSquads === 'function') { const _os = ourSquads; ourSquads = function () { const sq = _os.apply(this, arguments); for (const s of sq) if (s.key === 'bomber' || s.key === 'jetair') { s.air = 1; s.img = 'u_gun'; if (inTech('airforce')) s.pow *= 1.3; } return sq; }; }
  if (typeof passDays === 'function') { const _pd = passDays; passDays = async function () { const r = await _pd.apply(this, arguments); tick(); return r; }; }
  setInterval(tick, 4000);
  return true;
}
if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 80) clearInterval(iv); }, 250); }
})();
