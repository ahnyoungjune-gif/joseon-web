/* ==== transit1209.js (12/09 설계14, 마스터봇·사용자 지시) — 대중교통: 전차·버스 테크, 버스 정류장·전차 궤도 건물, 도시 지도 위 버스·전차·지하철
   ① 테크(tech1207 등록 방식, techs.js 안 고침 · 월남스키부대 안 건드림): 「전차」 tram (개항기, 선행 electric) · 「버스」 bus (산업화, 선행 car).
      지하철은 이미 있는 공학 테크 「지하철」과 건물 「전차·지하철」 subway(선행 rl_elec)를 그대로 쓴다.
   ② 건물(BUILD·BUILD_COST·BUILD_REQ·BUILD_FX·BUILD_DAYS): 「버스 정류장」 busstop(선행 bus) · 「전차 궤도」 tramline(선행 tram). 마을 배치에는 큰 건물로 놓지 않고(townLayout 에서 뺌) 길 위 그림으로만 보인다.
   ③ 도시 지도(assets.js drawTown, haul1209 방식): 정류장이 있으면 사거리 길가 정류장 표지 + 버스가 길 따라 오가며 정류장마다 잠깐 선다. 전차 궤도가 있으면 한 줄 길에 궤도 + 전차 왕복.
      subway 가 있으면 역 입구 표지에 사람이 드나들고, 가끔 땅 밑으로 열차가 지나가는 얕은 그림자 물결이 길을 따라 흐른다.
   상한: 버스 저사양 1 · 보통 2 · 고사양 3, 전차 1(고사양 2). 정지 모드(UIST.reduce)면 멈춤. 화면 글 없음(테크·건물 이름·설명만 18개 언어). 그림 오면 img/transit/<이름>.webp, 없으면 임시 도형.
   유니티 3D(설계10)와 맞추는 값 = 아래 SPEC · window.Transit1209. 수치는 한 곳 // 결정 대기(밸런스: 마스터봇). */
(function () {
  'use strict';
  if (window.__TR1209) return; window.__TR1209 = true;
  const SPEC = {
    tech: { tram: { era: 4, lane: 'eng', req: ['phys_4_1'], fx: { city: { road: 2 }, trade: 0.005 } }, bus: { era: 6, lane: 'eng', req: ['car'], fx: { city: { road: 2, biz: 1 } } } },
    bld: { busstop: { req: 'bus', cost: 3000, days: 8, fx: { road: 4, biz: 3, mind: 2 } }, tramline: { req: 'tram', cost: 20000, days: 30, fx: { road: 8, biz: 6 } } },
    busCap: { low: 1, mid: 2, high: 3 }, tramCap: { low: 1, mid: 1, high: 2 },
    busSpd: 1.0, tramSpd: 0.75, dwellS: 2.5, stops: [-4.2, 3.6], stopSide: 0.62, lane: 0.26,
    rumbleEvery: [14, 28], rumbleS: 2.4, subwayPeopleEvery: [1.2, 3.0]
  };
  /* ---------- 글 (ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar) ---------- */
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TX = {
    t_tram: '전차|Streetcars|路面電車|有轨电车|路面電車|Tranvía|Elétrico|Straßenbahn|Tramway|Трамвай|Xe điện|Trem listrik|Tramvay|Tramwaje|Tram|Трамвай|รถราง|الترام|ट्राम|Streetcars|Streetcars|Streetcars|Streetcars|Streetcars|Streetcars|Streetcars',
    d_tram: '궤도를 깔고 전기로 달리는 차를 들인다. 1899년 서대문과 청량리 사이에 처음 전차가 달렸다. 고을 안 이동이 빨라진다.|Lay rails and bring in cars that run on electricity. The first streetcar ran between Seodaemun and Cheongnyangni in 1899. Getting around town becomes faster.|線路を敷き、電気で走る車両を導入する。1899年、西大門と清凉里の間に最初の電車が走った。町の中の移動が速くなる。|铺设轨道，引进电力驱动的车辆。1899年，西大门至清凉里之间开出了第一辆电车。城内往来变快。|鋪設軌道，引進電力驅動的車輛。1899年，西大門至清涼里之間開出了第一輛電車。城內往來變快。|Se tienden vías y llegan vehículos eléctricos. El primer tranvía circuló entre Seodaemun y Cheongnyangni en 1899. Moverse por la ciudad es más rápido.|Assentam-se carris e chegam veículos elétricos. O primeiro elétrico circulou entre Seodaemun e Cheongnyangni em 1899. Andar pela cidade fica mais rápido.|Schienen werden verlegt und elektrische Wagen fahren. 1899 fuhr die erste Straßenbahn zwischen Seodaemun und Cheongnyangni. In der Stadt kommt man schneller voran.|On pose des rails et des voitures électriques circulent. Le premier tramway roula entre Seodaemun et Cheongnyangni en 1899. On se déplace plus vite en ville.|Прокладывают рельсы и пускают электрические вагоны. Первый трамвай пошёл между Содэмуном и Чхоннянни в 1899 году. По городу ездить быстрее.|Đặt đường ray và đưa xe chạy bằng điện vào. Năm 1899 chuyến xe điện đầu tiên chạy giữa Seodaemun và Cheongnyangni. Đi lại trong thành nhanh hơn.|Rel dipasang dan kereta bertenaga listrik mulai berjalan. Trem pertama melaju antara Seodaemun dan Cheongnyangni pada 1899. Bepergian di kota jadi lebih cepat.|Raylar döşenir, elektrikle giden arabalar gelir. İlk tramvay 1899’da Seodaemun ile Cheongnyangni arasında işledi. Şehir içinde ulaşım hızlanır.|Kładzie się tory i wprowadza wagony na prąd. Pierwszy tramwaj kursował w 1899 roku między Seodaemun a Cheongnyangni. Po mieście jeździ się szybciej.|Si posano i binari e arrivano vetture elettriche. Il primo tram corse tra Seodaemun e Cheongnyangni nel 1899. In città ci si sposta più in fretta.|Прокладають рейки й пускають електричні вагони. Перший трамвай пішов між Содемуном і Чхоннянні 1899 року. Містом їздити швидше.|วางรางและนำรถที่วิ่งด้วยไฟฟ้าเข้ามา รถรางคันแรกวิ่งระหว่างซอแดมุนกับช็องนยังนีในปี 1899 การเดินทางในเมืองเร็วขึ้น|تُمدّ القضبان وتدخل عربات تسير بالكهرباء. سار أول ترام بين سودايمون وتشونغنيانغني عام 1899. يصبح التنقل في المدينة أسرع.|पटरियाँ बिछाकर बिजली से चलने वाली गाड़ियाँ लाएँ। 1899 में सॉदेमुन और चॉंगन्यांगनी के बीच पहली ट्राम चली थी। नगर में आवागमन तेज़ होता है।|Lay rails and bring in cars that run on electricity. The first streetcar ran between Seodaemun and Cheongnyangni in 1899. Getting around town becomes faster.|Lay rails and bring in cars that run on electricity. The first streetcar ran between Seodaemun and Cheongnyangni in 1899. Getting around town becomes faster.|Lay rails and bring in cars that run on electricity. The first streetcar ran between Seodaemun and Cheongnyangni in 1899. Getting around town becomes faster.|Lay rails and bring in cars that run on electricity. The first streetcar ran between Seodaemun and Cheongnyangni in 1899. Getting around town becomes faster.|Lay rails and bring in cars that run on electricity. The first streetcar ran between Seodaemun and Cheongnyangni in 1899. Getting around town becomes faster.|Lay rails and bring in cars that run on electricity. The first streetcar ran between Seodaemun and Cheongnyangni in 1899. Getting around town becomes faster.|Lay rails and bring in cars that run on electricity. The first streetcar ran between Seodaemun and Cheongnyangni in 1899. Getting around town becomes faster.',
    t_bus: '버스|Buses|バス|公共汽车|公車|Autobuses|Autocarros|Busse|Autobus|Автобусы|Xe buýt|Bus|Otobüsler|Autobusy|Autobus|Автобуси|รถเมล์|الحافلات|बस|Buses|Buses|Buses|Buses|Buses|Buses|Buses',
    d_bus: '많은 사람을 함께 태우는 승합자동차가 정해진 길을 돈다. 1928년 경성에 부영버스가 다니기 시작했다. 출퇴근이 편해진다.|Shared motor coaches run on fixed routes. Municipal buses began running in Gyeongseong in 1928. Commuting gets easier.|大勢を乗せる乗合自動車が決まった道を回る。1928年、京城で府営バスが走り始めた。通勤が楽になる。|载很多人的公共汽车沿固定线路行驶。1928年京城开始运行府营公共汽车。上下班更方便。|載很多人的公共汽車沿固定路線行駛。1928年京城開始運行府營公車。上下班更方便。|Coches colectivos recorren rutas fijas. En 1928 empezaron a circular autobuses municipales en Gyeongseong. Ir al trabajo es más fácil.|Carros coletivos percorrem rotas fixas. Em 1928 começaram a circular autocarros municipais em Gyeongseong. Ir para o trabalho fica mais fácil.|Gemeinschaftswagen fahren feste Strecken. 1928 begannen in Gyeongseong städtische Busse zu fahren. Der Weg zur Arbeit wird leichter.|Des voitures collectives suivent des lignes fixes. En 1928, des autobus municipaux circulèrent à Gyeongseong. Aller au travail devient plus facile.|Общие автомобили ходят по постоянным маршрутам. В 1928 году в Кёнсоне пошли городские автобусы. Ездить на работу легче.|Xe chở khách đi theo tuyến cố định. Năm 1928 xe buýt thành phố bắt đầu chạy ở Gyeongseong. Đi làm dễ hơn.|Kendaraan umum melaju di rute tetap. Pada 1928 bus kota mulai beroperasi di Gyeongseong. Pergi bekerja jadi mudah.|Toplu araçlar belli güzergâhlarda gider. 1928’de Gyeongseong’da belediye otobüsleri çalışmaya başladı. İşe gidip gelmek kolaylaşır.|Wspólne pojazdy jeżdżą stałymi trasami. W 1928 roku w Gyeongseong ruszyły autobusy miejskie. Dojazd do pracy jest łatwiejszy.|Vetture collettive percorrono linee fisse. Nel 1928 a Gyeongseong cominciarono a circolare gli autobus municipali. Andare al lavoro è più facile.|Спільні машини їздять сталими маршрутами. 1928 року в Кьонсоні пішли міські автобуси. Їздити на роботу легше.|รถโดยสารวิ่งตามเส้นทางประจำ ปี 1928 รถเมล์ของเมืองเริ่มวิ่งในคย็องซ็อง การเดินทางไปทำงานสะดวกขึ้น|تسير مركبات جماعية في خطوط ثابتة. بدأت حافلات البلدية العمل في كيونغسونغ عام 1928. يصبح الذهاب إلى العمل أسهل.|कई यात्रियों को एक साथ ले जाने वाली मोटरगाड़ियाँ तय मार्गों पर चलती हैं। 1928 में ग्योंगसॉंग में नगर बसें शुरू हुई थीं। काम पर आना-जाना आसान होता है।|Shared motor coaches run on fixed routes. Municipal buses began running in Gyeongseong in 1928. Commuting gets easier.|Shared motor coaches run on fixed routes. Municipal buses began running in Gyeongseong in 1928. Commuting gets easier.|Shared motor coaches run on fixed routes. Municipal buses began running in Gyeongseong in 1928. Commuting gets easier.|Shared motor coaches run on fixed routes. Municipal buses began running in Gyeongseong in 1928. Commuting gets easier.|Shared motor coaches run on fixed routes. Municipal buses began running in Gyeongseong in 1928. Commuting gets easier.|Shared motor coaches run on fixed routes. Municipal buses began running in Gyeongseong in 1928. Commuting gets easier.|Shared motor coaches run on fixed routes. Municipal buses began running in Gyeongseong in 1928. Commuting gets easier.',
    b_busstop: '버스 정류장|Bus stops|バス停|公交车站|公車站|Paradas de autobús|Paragens de autocarro|Bushaltestellen|Arrêts de bus|Автобусные остановки|Trạm xe buýt|Halte bus|Otobüs durakları|Przystanki autobusowe|Fermate dell’autobus|Автобусні зупинки|ป้ายรถเมล์|مواقف الحافلات|बस स्टॉप|Bus stops|Bus stops|Bus stops|Bus stops|Bus stops|Bus stops|Bus stops',
    bd_busstop: '길가 여러 곳에 정류장을 세워 버스가 서게 한다. 고을 안 길과 장사가 좋아지고 출퇴근하는 백성이 반긴다.|Stops along the roads let buses pick people up. Roads and trade improve, and commuters are pleased.|道端のあちこちに停留所を立て、バスが止まるようにする。町の道と商いがよくなり、通勤する民が喜ぶ。|在路边多处设站让公交停靠。城内道路与商业变好，通勤百姓很高兴。|在路邊多處設站讓公車停靠。城內道路與商業變好，通勤百姓很高興。|Paradas a lo largo de las calles para que suba la gente. Mejoran calles y comercio, y quienes van al trabajo se alegran.|Paragens ao longo das ruas para as pessoas subirem. Melhoram ruas e comércio e quem vai trabalhar fica contente.|Haltestellen an den Straßen lassen Busse halten. Straßen und Handel werden besser, Pendler freuen sich.|Des arrêts le long des rues permettent aux bus de s’arrêter. Rues et commerce s’améliorent, les travailleurs sont contents.|Остановки вдоль улиц, чтобы автобусы забирали людей. Улучшаются дороги и торговля, рады те, кто ездит на работу.|Dựng trạm dọc đường để xe buýt dừng đón khách. Đường sá và buôn bán tốt hơn, người đi làm vui mừng.|Halte di sepanjang jalan agar bus berhenti. Jalan dan perdagangan membaik, para pekerja senang.|Yol boyunca duraklar kurulur, otobüsler durur. Yollar ve ticaret iyileşir, işe gidenler sevinir.|Przystanki przy drogach, by autobusy zabierały ludzi. Drogi i handel się poprawiają, dojeżdżający są zadowoleni.|Fermate lungo le strade per far salire la gente. Strade e commercio migliorano, i pendolari sono contenti.|Зупинки вздовж вулиць, щоб автобуси забирали людей. Кращають дороги й торгівля, радіють ті, хто їздить на роботу.|ตั้งป้ายรถเมล์ตามถนนหลายแห่ง ถนนและการค้าดีขึ้น คนเดินทางไปทำงานพอใจ|مواقف على طول الطرق لتتوقف الحافلات. تتحسن الطرق والتجارة ويسعد الذاهبون إلى العمل.|सड़कों पर जगह-जगह बसों के रुकने के लिए स्टॉप बनाएँ। नगर की सड़कें और कारोबार सुधरते हैं, रोज़ काम पर आने-जाने वाली प्रजा प्रसन्न होती है।|Stops along the roads let buses pick people up. Roads and trade improve, and commuters are pleased.|Stops along the roads let buses pick people up. Roads and trade improve, and commuters are pleased.|Stops along the roads let buses pick people up. Roads and trade improve, and commuters are pleased.|Stops along the roads let buses pick people up. Roads and trade improve, and commuters are pleased.|Stops along the roads let buses pick people up. Roads and trade improve, and commuters are pleased.|Stops along the roads let buses pick people up. Roads and trade improve, and commuters are pleased.|Stops along the roads let buses pick people up. Roads and trade improve, and commuters are pleased.',
    b_tramline: '전차 궤도|Streetcar line|電車の軌道|电车轨道|電車軌道|Línea de tranvía|Linha de elétrico|Straßenbahnlinie|Ligne de tramway|Трамвайная линия|Tuyến xe điện|Jalur trem|Tramvay hattı|Linia tramwajowa|Linea del tram|Трамвайна лінія|เส้นทางรถราง|خط الترام|ट्राम पटरी|Streetcar line|Streetcar line|Streetcar line|Streetcar line|Streetcar line|Streetcar line|Streetcar line',
    bd_tramline: '큰길 한가운데 궤도를 깔아 전차가 오간다. 고을 안 이동이 빨라지고 장사가 활기를 띤다.|Rails down the main road carry streetcars back and forth. Moving around town is faster and trade picks up.|大通りの真ん中に軌道を敷き、電車が行き交う。町の中の移動が速くなり、商いが活気づく。|在大路中间铺设轨道，电车往来。城内往来更快，商业兴旺。|在大路中間鋪設軌道，電車往來。城內往來更快，商業興旺。|Vías por el centro de la avenida para que circule el tranvía. Moverse es más rápido y el comercio se anima.|Carris no meio da avenida para o elétrico circular. Andar é mais rápido e o comércio anima-se.|Schienen in der Hauptstraße, die Straßenbahn fährt hin und her. Man kommt schneller voran, der Handel lebt auf.|Des rails au milieu de la grand-rue font circuler le tramway. On circule plus vite et le commerce s’anime.|Рельсы посреди главной улицы, трамвай ходит туда и обратно. Передвигаться быстрее, торговля оживает.|Đặt ray giữa đường lớn cho xe điện chạy qua lại. Đi lại nhanh hơn, buôn bán sôi nổi.|Rel di tengah jalan utama, trem hilir mudik. Bepergian lebih cepat dan perdagangan bergairah.|Ana caddenin ortasına ray döşenir, tramvay gidip gelir. Ulaşım hızlanır, ticaret canlanır.|Tory środkiem głównej ulicy, tramwaj jeździ tam i z powrotem. Szybciej się jeździ, handel się ożywia.|Binari al centro del corso, il tram va e viene. Ci si muove più in fretta e il commercio si anima.|Рейки посеред головної вулиці, трамвай ходить туди й назад. Пересуватися швидше, торгівля пожвавлюється.|วางรางกลางถนนใหญ่ให้รถรางวิ่งไปมา เดินทางเร็วขึ้น การค้าคึกคัก|قضبان وسط الشارع الرئيسي يتردد عليها الترام. يصبح التنقل أسرع وتنشط التجارة.|मुख्य सड़क के बीच पटरियाँ बिछाकर ट्राम चलाएँ। नगर में आवागमन तेज़ होता है और कारोबार में रौनक आती है।|Rails down the main road carry streetcars back and forth. Moving around town is faster and trade picks up.|Rails down the main road carry streetcars back and forth. Moving around town is faster and trade picks up.|Rails down the main road carry streetcars back and forth. Moving around town is faster and trade picks up.|Rails down the main road carry streetcars back and forth. Moving around town is faster and trade picks up.|Rails down the main road carry streetcars back and forth. Moving around town is faster and trade picks up.|Rails down the main road carry streetcars back and forth. Moving around town is faster and trade picks up.|Rails down the main road carry streetcars back and forth. Moving around town is faster and trade picks up.'
  };
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : (typeof LANG === 'string' && LANG ? LANG : 'ko'); } catch (e) { return 'ko'; } };
  const IDX = () => { const i = LANGS.indexOf(lang0()); return i < 0 ? 1 : i; };
  function L(k) { const row = TX[k]; if (!row) return k; const a = row.split('|'); return a[IDX()] || a[1] || a[0]; }
  const hasTech = id => { try { return !!(G && G.p && Array.isArray(G.p.techs) && G.p.techs.indexOf(id) >= 0); } catch (e) { return false; } };

  /* ---------- ① 테크 ---------- */
  function regTech() {
    try {
      if (typeof TECH === 'undefined') return false; if (TECH.tram && TECH.bus) return true;
      if (!(window.Tech1207 && typeof Tech1207.register === 'function')) return false;
      const T = SPEC.tech;
      Tech1207.register([['tram', T.tram.lane, T.tram.era, T.tram.req, T.tram.fx, TX.t_tram, TX.d_tram], ['bus', T.bus.lane, T.bus.era, T.bus.req, T.bus.fx, TX.t_bus, TX.d_bus]]);
      if (typeof CHAINS !== 'undefined' && CHAINS.eng) for (const id of ['tram', 'bus']) { const A = CHAINS.eng, i = A.indexOf(id); if (i < 0 || !TECH[id]) continue; A.splice(i, 1); let at = A.findIndex(x => TECH[x] && TECH[x].t > TECH[id].t); if (at < 0) at = A.length; A.splice(at, 0, id); }
      return !!(TECH.tram && TECH.bus);
    } catch (e) { console.warn('transit1209 tech', e); return true; }
  }
  /* ---------- ② 건물 ---------- */
  const MY_BLD = ['busstop', 'tramline'];
  function regBld() {
    try {
      if (typeof BUILD === 'undefined' || typeof BUILD_COST === 'undefined') return false; if (BUILD.busstop && BUILD.tramline) return true;
      for (const id of MY_BLD) {
        const b = SPEC.bld[id];
        BUILD[id] = { n: L('b_' + id), spr: 'station', inn: 'station', d: L('bd_' + id), w: 1.2, h: 16, wall: '#b07a5a', rc: '#4a3a36' };
        BUILD_COST[id] = b.cost; if (typeof BUILD_FX !== 'undefined') BUILD_FX[id] = b.fx; if (typeof BUILD_DAYS !== 'undefined') BUILD_DAYS[id] = b.days;
        if (typeof BUILD_REQ !== 'undefined') BUILD_REQ[id] = b.req;
      }
      return true;
    } catch (e) { console.warn('transit1209 bld', e); return true; }
  }
  /* 마을 배치: 정류장·궤도는 큰 건물로 놓지 않는다(길 위 그림으로만) */
  function hookLayout() {
    if (typeof townLayout !== 'function') return false; if (townLayout.__tr1209) return true;
    const _tl = townLayout; const f = function (city) { const L0 = _tl.apply(this, arguments); try { const objs = Array.isArray(L0) ? L0 : L0 && L0.objs; if (objs) for (let i = objs.length - 1; i >= 0; i--) if (objs[i].type === 'b' && MY_BLD.indexOf(objs[i].id) >= 0) objs.splice(i, 1); } catch (e) { } return L0; };
    f.__tr1209 = true; window.townLayout = townLayout = f; return true;
  }

  /* ---------- ③ 도시 지도 ---------- */
  function tier() { let t = 3; try { if (window.PetsFollow1207 && PetsFollow1207.baseTier) t = PetsFollow1207.baseTier(); } catch (e) { } return t <= 1 ? 'low' : t <= 3 ? 'mid' : 'high'; }
  const S = { L: null, buses: [], trams: [], stops: [], subway: null, ppl: [], rumble: null, nextRumble: 0, nextPpl: 0, last: 0 };
  const nowMs = () => performance.now();
  const R = (a, b) => a + Math.random() * (b - a);
  function setup(c, L0) {
    S.L = L0; S.buses = []; S.trams = []; S.stops = []; S.subway = null; S.ppl = []; S.rumble = null;
    const N = (typeof TOWN !== 'undefined' && TOWN.N) || 15, m = L0.mid + 0.5, has = id => c.bld && c.bld.indexOf(id) >= 0, T = tier();
    if (has('busstop')) {
      for (const ax of [true, false]) for (const off of SPEC.stops) { const p = m + off; if (p < 1 || p > N - 1) continue; S.stops.push({ ax, pos: p, gx: ax ? p : m + SPEC.stopSide, gy: ax ? m + SPEC.stopSide : p }); }
      const nb = SPEC.busCap[T]; for (let i = 0; i < nb; i++) { const ax = i % 2 === 0; S.buses.push({ ax, pos: R(1, N - 1), dir: Math.random() < 0.5 ? 1 : -1, dwell: 0, ph: Math.random() * 6, lastStop: null }); }
    }
    if (has('tramline')) { const nt = SPEC.tramCap[T]; for (let i = 0; i < nt; i++) S.trams.push({ pos: R(1, N - 1), dir: i % 2 ? 1 : -1, ph: 0 }); }
    if (has('subway')) { const sb = (L0.objs || []).find(o => o.type === 'b' && o.id === 'subway'); if (sb) { const ax = Math.abs(sb.gx - m) > Math.abs(sb.gy - m); /* 역에서 가까운 길가 */ S.subway = ax ? { gx: sb.gx, gy: m + (sb.gy > m ? 1 : -1) * 0.75, ax: true } : { gx: m + (sb.gx > m ? 1 : -1) * 0.75, gy: sb.gy, ax: false }; } else { S.subway = { gx: m + 2.2, gy: m + 0.78, ax: true }; } S.nextRumble = nowMs() + R(4, 9) * 1000; }
  }
  function step(c, UIST) {
    const L0 = UIST.layout; if (!L0) return; const key = L0; if (S.L !== key || S.key !== (c.bld || []).join()) { S.key = (c.bld || []).join(); setup(c, L0); }
    const t = nowMs(), dt = S.last ? Math.min(0.1, (t - S.last) / 1000) : 0; S.last = t; if (UIST.reduce) return;
    const N = (typeof TOWN !== 'undefined' && TOWN.N) || 15, lo = 0.4, hi = N - 0.4;
    for (const b of S.buses) {
      if (b.dwell > 0) { b.dwell -= dt; continue; }
      b.pos += b.dir * SPEC.busSpd * dt; if (b.pos < lo || b.pos > hi) { b.dir *= -1; b.pos = Math.max(lo, Math.min(hi, b.pos)); b.lastStop = null; }
      for (const s of S.stops) if (s.ax === b.ax && s !== b.lastStop && Math.abs(s.pos - b.pos) < 0.08) { b.dwell = SPEC.dwellS; b.lastStop = s; b.pos = s.pos; s.busAt = t; }
    }
    for (const tr of S.trams) { tr.pos += tr.dir * SPEC.tramSpd * dt; if (tr.pos < lo || tr.pos > hi) { tr.dir *= -1; tr.pos = Math.max(lo, Math.min(hi, tr.pos)); } }
    if (S.subway) {
      if (t >= S.nextRumble) { S.rumble = { t0: t }; S.nextRumble = t + R(SPEC.rumbleEvery[0], SPEC.rumbleEvery[1]) * 1000; }
      if (S.rumble && t - S.rumble.t0 > SPEC.rumbleS * 1000) S.rumble = null;
      if (t >= S.nextPpl && S.ppl.length < (tier() === 'low' ? 2 : 4)) { S.nextPpl = t + R(SPEC.subwayPeopleEvery[0], SPEC.subwayPeopleEvery[1]) * 1000; const out = Math.random() < 0.5; S.ppl.push({ out, t0: t, k: ['p_merchant', 'p_woman', 'p_yangban', 'p_porter', 'p_child'][Math.floor(Math.random() * 5)], side: Math.random() < 0.5 ? -1 : 1 }); }
      S.ppl = S.ppl.filter(p => t - p.t0 < 2600);
    }
  }
  function objs() {
    const out = [], m = S.L.mid + 0.5;
    for (const s of S.stops) out.push({ type: 'p', gx: s.gx, gy: s.gy, w: { tr: 'stop', s } });
    for (const b of S.buses) out.push({ type: 'p', gx: b.ax ? b.pos : m + SPEC.lane * b.dir * -1, gy: b.ax ? m + SPEC.lane * b.dir : b.pos, w: { tr: 'bus', b } });
    if (S.trams.length) { const N = (typeof TOWN !== 'undefined' && TOWN.N) || 15; for (let i = 0.25; i < N; i += 0.5) out.push({ type: 'p', gx: m - 0.02, gy: i, w: { tr: 'rail' } }); for (const tr of S.trams) out.push({ type: 'p', gx: m, gy: tr.pos, w: { tr: 'tram', tm: tr } }); }
    if (S.subway) { out.push({ type: 'p', gx: S.subway.gx, gy: S.subway.gy, w: { tr: 'exit' } }); for (const p of S.ppl) out.push({ type: 'p', gx: S.subway.gx + 0.01, gy: S.subway.gy + 0.01, w: { tr: 'sp', p } }); if (S.rumble) { const f = (nowMs() - S.rumble.t0) / (SPEC.rumbleS * 1000), N = (typeof TOWN !== 'undefined' && TOWN.N) || 15; out.push({ type: 'p', gx: S.subway.ax ? -1 + f * (N + 2) : m + 0.05, gy: S.subway.ax ? m + 0.05 : -1 + f * (N + 2), w: { tr: 'rumble', f } }); } }
    return out;
  }
  /* 그림(임시 도형) — 오른쪽 아래(+gx)를 향해 그리고, 방향은 좌우 뒤집기 */
  const imgs = {}; function spr(k) { let e = imgs[k]; if (!e) { e = imgs[k] = { im: new Image(), ok: false }; e.im.onload = () => { e.ok = true; }; e.im.onerror = () => { e.ok = false; }; e.im.src = 'img/transit/' + k + '.webp'; } return e.ok ? e.im : null; }
  const modern = () => { try { return (G.y || 0) >= 1960; } catch (e) { return false; } };
  function wheel(g, x, y, r) { g.fillStyle = '#222'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#888'; g.beginPath(); g.arc(x, y, r * 0.4, 0, 7); g.fill(); }
  function drawBus(g, x, y, hh, flip, open) {
    const u = hh * 2.5, im = spr(modern() ? 'bus_new' : 'bus_old'); g.save(); g.translate(x, y); if (flip) g.scale(-1, 1);
    g.fillStyle = 'rgba(30,20,10,0.25)'; g.beginPath(); g.ellipse(0, 0, u * 0.95, hh * 0.32, 0, 0, 7); g.fill();
    if (im) { const dh = u * 0.95, dw = dh * im.naturalWidth / im.naturalHeight; g.drawImage(im, -dw / 2, -dh, dw, dh); g.restore(); return; }
    const body = modern() ? '#3b6ea5' : '#d9c98a', band = modern() ? '#e8eef4' : '#3f6b4a';
    g.fillStyle = body; g.strokeStyle = '#3a2a1a'; g.lineWidth = Math.max(1, u * 0.02); g.beginPath(); g.moveTo(-u * 0.85, -u * 0.12); g.lineTo(u * 0.85, -u * 0.12); g.lineTo(u * 0.85, -u * 0.62); g.quadraticCurveTo(u * 0.85, -u * 0.72, u * 0.72, -u * 0.72); g.lineTo(-u * 0.75, -u * 0.72); g.quadraticCurveTo(-u * 0.85, -u * 0.72, -u * 0.85, -u * 0.6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = band; g.fillRect(-u * 0.85, -u * 0.3, u * 1.7, u * 0.07);
    g.fillStyle = '#cfe0ea'; for (let i = 0; i < 5; i++) g.fillRect(-u * 0.72 + i * u * 0.3, -u * 0.62, u * 0.22, u * 0.2);
    g.fillStyle = open ? '#2a1d14' : '#9aa8b0'; g.fillRect(u * 0.55, -u * 0.5, u * 0.16, u * 0.36);
    wheel(g, -u * 0.5, -u * 0.12, u * 0.11); wheel(g, u * 0.5, -u * 0.12, u * 0.11); g.restore();
  }
  function drawTram(g, x, y, hh, flip) {
    const u = hh * 2.5, im = spr('tram'); g.save(); g.translate(x, y); if (flip) g.scale(-1, 1);
    g.fillStyle = 'rgba(30,20,10,0.25)'; g.beginPath(); g.ellipse(0, 0, u * 0.8, hh * 0.3, 0, 0, 7); g.fill();
    if (im) { const dh = u * 1.05, dw = dh * im.naturalWidth / im.naturalHeight; g.drawImage(im, -dw / 2, -dh, dw, dh); g.restore(); return; }
    g.strokeStyle = '#3a2a1a'; g.lineWidth = Math.max(1, u * 0.025); g.beginPath(); g.moveTo(0, -u * 0.78); g.lineTo(-u * 0.2, -u * 1.0); g.stroke();   // 집전봉
    g.fillStyle = '#7a3a2a'; g.fillRect(-u * 0.7, -u * 0.78, u * 1.4, u * 0.08); g.fillStyle = '#3f6b4a'; g.beginPath(); g.rect(-u * 0.68, -u * 0.7, u * 1.36, u * 0.56); g.fill(); g.stroke();
    g.fillStyle = '#efe3c2'; g.fillRect(-u * 0.68, -u * 0.36, u * 1.36, u * 0.06); g.fillStyle = '#cfe0ea'; for (let i = 0; i < 4; i++) g.fillRect(-u * 0.58 + i * u * 0.3, -u * 0.62, u * 0.22, u * 0.22);
    wheel(g, -u * 0.42, -u * 0.12, u * 0.08); wheel(g, u * 0.42, -u * 0.12, u * 0.08); g.restore();
  }
  function drawStop(g, x, y, hh, busNear) {
    const u = hh * 2.5, im = spr('stop'); if (im) { const dh = u * 0.7, dw = dh * im.naturalWidth / im.naturalHeight; g.drawImage(im, x - dw / 2, y - dh, dw, dh); return; }
    g.save(); g.strokeStyle = '#5a4a3a'; g.lineWidth = Math.max(1.5, u * 0.04); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - u * 0.62); g.stroke();
    g.fillStyle = modern() ? '#3b6ea5' : '#3f6b4a'; g.beginPath(); g.arc(x, y - u * 0.66, u * 0.12, 0, 7); g.fill(); g.fillStyle = '#f3e7c9'; g.beginPath(); g.arc(x, y - u * 0.66, u * 0.06, 0, 7); g.fill();
    g.fillStyle = '#8a5a32'; g.fillRect(x - u * 0.2, y - u * 0.16, u * 0.4, u * 0.05); g.restore();   // 나무 의자
  }
  function drawRail(g, x, y, hh) {   // 궤도는 gy 축 길을 따라: 화면 방향 (-2,1), 두 줄은 gx 방향(2,1)으로 벌림
    g.save(); const d = hh * 1.0, o = hh * 0.3; g.strokeStyle = 'rgba(90,70,50,.55)'; g.lineWidth = Math.max(1, hh * 0.14); g.beginPath(); g.moveTo(x - o * 1.6, y - o * 0.8); g.lineTo(x + o * 1.6, y + o * 0.8); g.stroke();   // 침목
    g.strokeStyle = 'rgba(60,56,52,.85)'; g.lineWidth = Math.max(1, hh * 0.09); for (const sd of [-1, 1]) { const cx = x + sd * o, cy = y + sd * o * 0.5; g.beginPath(); g.moveTo(cx + d, cy - d * 0.5); g.lineTo(cx - d, cy + d * 0.5); g.stroke(); } g.restore(); }
  function drawExit(g, x, y, hh) {
    const u = hh * 2.5, im = spr('subway_exit'); if (im) { const dh = u * 0.8, dw = dh * im.naturalWidth / im.naturalHeight; g.drawImage(im, x - dw / 2, y - dh, dw, dh); return; }
    g.save(); g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(x - u * 0.3, y); g.lineTo(x + u * 0.3, y); g.lineTo(x + u * 0.22, y - u * 0.16); g.lineTo(x - u * 0.22, y - u * 0.16); g.closePath(); g.fill();
    g.fillStyle = '#6b6f75'; g.fillRect(x - u * 0.34, y - u * 0.5, u * 0.06, u * 0.5); g.fillRect(x + u * 0.28, y - u * 0.5, u * 0.06, u * 0.5); g.fillStyle = '#3b6ea5'; g.fillRect(x - u * 0.36, y - u * 0.56, u * 0.72, u * 0.1);
    g.fillStyle = '#f3e7c9'; g.beginPath(); g.arc(x, y - u * 0.51, u * 0.035, 0, 7); g.fill(); g.restore();
  }
  function drawRumble(g, x, y, hh, f) { const a = Math.sin(Math.min(1, f) * Math.PI) * 0.35; g.save(); g.fillStyle = 'rgba(40,30,20,' + a + ')'; g.beginPath(); g.ellipse(x, y, hh * 3.2, hh * 0.45, Math.atan2(1, 2), 0, 7); g.fill(); g.strokeStyle = 'rgba(40,30,20,' + a * 0.8 + ')'; g.lineWidth = Math.max(1, hh * 0.06); for (const r of [0.55, 0.8]) { g.beginPath(); g.ellipse(x, y, hh * 3.2 * r + hh, hh * 0.45 * r + hh * 0.2, Math.atan2(1, 2), 0, 7); g.stroke(); } g.restore(); }
  let origSp = null;
  function hookDraw() {
    if (typeof drawTown !== 'function' || typeof sprPerson !== 'function') return false; if (window.__tr1209hooked) return true; window.__tr1209hooked = 1;
    const _sp = sprPerson; origSp = _sp;
    window.sprPerson = sprPerson = function (g, w, x, y, hh, t, still) {
      if (w && w.tr) {
        try {
          if (w.tr === 'bus') drawBus(g, x, y, hh, (w.b.ax ? w.b.dir : -w.b.dir) < 0, w.b.dwell > 0);
          else if (w.tr === 'tram') drawTram(g, x, y, hh, w.tm.dir < 0);
          else if (w.tr === 'stop') drawStop(g, x, y, hh);
          else if (w.tr === 'rail') drawRail(g, x, y, hh);
          else if (w.tr === 'exit') drawExit(g, x, y, hh);
          else if (w.tr === 'rumble') drawRumble(g, x, y, hh, w.f);
          else if (w.tr === 'sp') { const p = w.p, f = Math.min(1, (nowMs() - p.t0) / 2600), k = p.out ? f : 1 - f; const a = p.out ? Math.min(1, f * 3) : Math.min(1, (1 - f) * 3); const pa = g.globalAlpha; g.globalAlpha = pa * a; try { _sp.call(this, g, { k: p.k, ph: p.t0 % 6, c: 0.005, sp: p.side }, x + p.side * hh * 1.6 * k, y + hh * 0.6 * k, hh * (0.8 + 0.2 * k), t, still); } finally { g.globalAlpha = pa; } }
        } catch (e) { }
        return;
      }
      return _sp.apply(this, arguments);
    };
    const _dt = drawTown;
    window.drawTown = drawTown = function (cv, G2, UIST, t) {
      let L0 = null, add = null;
      try { const c = G2 && G2.cities && G2.p && G2.cities[G2.p.city]; if (c && UIST && UIST.layout) { step(c, UIST); if (S.L === UIST.layout) { L0 = UIST.layout; add = objs(); for (const o of add) L0.objs.push(o); } } } catch (e) { console.warn('transit1209', e); }
      try { return _dt.apply(this, arguments); } finally { if (L0 && add && add.length) { const Sx = new Set(add); L0.objs = L0.objs.filter(o => !Sx.has(o)); } }
    };
    return true;
  }
  function tryAll() { const a = regTech(), b = regBld(), c = hookLayout(), d = hookDraw(); return a && b && c && d; }
  if (!tryAll()) { document.addEventListener('DOMContentLoaded', tryAll); let n = 0; const iv = setInterval(() => { if (tryAll() || ++n > 120) clearInterval(iv); }, 100); }
  window.__TRANSIT1209_DEFS = [['tram', 'eng', SPEC.tech.tram.era, SPEC.tech.tram.req, SPEC.tech.tram.fx, TX.t_tram, TX.d_tram], ['bus', 'eng', SPEC.tech.bus.era, SPEC.tech.bus.req, SPEC.tech.bus.fx, TX.t_bus, TX.d_bus]];
  window.Transit1209 = { SPEC, S, L, setup, version: 1 };
})();
