/* ==== airborne1126.js — 공수부대 (Airborne troops)
   - 비행장에서 수송기(airms1126.js 의 'cargo')를 처음 개발하면 기술 「공수부대」(id 'airborne', 군사 갈래, 「공군 창설」 다음)를 연구할 수 있다.
   - 연구하면 비행장 창에 「공수 작전」: 내 비행장 도시들 가운데 가장 가까운 곳에서 반경 안의 도시를 골라
     게임에 원래 있는 고을 공격(seize)으로 들어간다. 반경 밖 도시는 「사거리 밖」.
   - 공수 반경 = 수송기 단계(개발한 단계)로만 정해진다. 수송기를 몇 대 만들었는지(제작 수)는 반경과 상관없다.
     1단계 = 첫 수송기 개발, 2단계부터는 비행장 「비행기 개발」 창의 「수송기 개량」으로 끝없이 올린다.
   - 기술 영상 video/tech/airborne.mp4 · 해설 snd/nar6/<언어>/t_airborne.mp3 : 파일이 있을 때만 쓰고, 없으면 아무 일도 없다.
   - 상태: G.p.air1126.cargoLv (끝낸 가장 높은 단계), G.p.air1126.prog.cargo_up (진행 중) — airms1126 과 같은 저장 자리.
   - 반드시 airms1126.js 다음에 불러온다. 18개 언어. */
(function () {
'use strict';
/* ---------- 고칠 값은 여기서만 ---------- */
const AB_R0 = 4.5;          // 1단계(첫 수송기) 공수 반경, 위경도 도 (1° ≈ 111km → 약 500km)
const AB_R_STEP = 2.25;     // 단계마다 늘어나는 반경 (2단계 6.75° · 3단계 9° ≈ 1,000km · 4단계 11.25° · 5단계 13.5° · … 끝없음)
const AB_UP_COST0 = 25000;  // 2단계 개량비 (냥)
const AB_UP_COST_GROW = 1.5;// 단계마다 개량비 ×1.5
const AB_UP_DAYS0 = 35;     // 2단계 개량 날수
const AB_UP_DAYS_STEP = 10; // 단계마다 날수 +10
const AB_FLY_DAYS = 1;      // 공수 작전 비행 날수 (행군 대신)
const AB_NEED_PLANES = 1;   // 작전에 필요한 수송기 대수 (제작한 것, 쓰지는 않음 · 0 = 필요 없음)
const AB_LIST_MAX = 200;    // 목표 목록: 반경 안 도시를 가까운 순으로 몇 개까지
const AB_LIST_OUT = 12;     // 목표 목록: 반경 바로 밖 도시 몇 개 (「사거리 밖」 표시)
const DEG_KM = 111;
const abRadius = lv => lv >= 1 ? AB_R0 + AB_R_STEP * (lv - 1) : 0;
const upCost = lv => Math.round(AB_UP_COST0 * Math.pow(AB_UP_COST_GROW, lv - 2));
const upDays = lv => AB_UP_DAYS0 + AB_UP_DAYS_STEP * (lv - 2);
/* ---------- 말 (airms1126.js 와 같은 18개 언어 순서) ---------- */
const LANGS = (window.TJ_LANG_ORDER1210||['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar']);
const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
const pickL = s => { const a = s.split('|'); return a[Math.max(0, LANGS.indexOf(lang()))] || a[1]; };
const num = n => { try { return fmt(Math.round(n)); } catch (e) { return String(Math.round(n)); } };
const T = {
 tn:'공수부대|Airborne troops|空挺部隊|空降部队|空降部隊|Tropas aerotransportadas|Tropas aerotransportadas|Luftlandetruppen|Troupes aéroportées|Воздушно-десантные войска|Lính dù|Pasukan lintas udara|Hava indirme birlikleri|Wojska powietrznodesantowe|Truppe aviotrasportate|Повітряно-десантні війська|ทหารพลร่ม|القوات المحمولة جواً|हवाई दस्ते|Airborne troops|Airborne troops|Airborne troops|Airborne troops|Airborne troops|Airborne troops|Airborne troops',
 td:'수송기로 병사를 실어 날라 비행장 둘레 반경 안의 도시를 친다. 반경은 수송기 개량 단계마다 넓어진다 (비행장에서 수송기를 개발한 뒤 연구할 수 있다)|Transport planes carry troops to strike cities within a radius of your airfields. The radius grows with each transport-plane upgrade (researchable once the transport plane is developed at an airfield)|輸送機で兵を運び、飛行場から一定の半径内の都市を攻める。半径は輸送機の改良段階ごとに広がる（飛行場で輸送機を開発すると研究できる）|用运输机运送士兵，进攻机场半径内的城市。每完成一次运输机改良，半径都会扩大（在机场研发运输机后可研究）|用運輸機運送士兵，進攻機場半徑內的城市。每完成一次運輸機改良，半徑都會擴大（在機場研發運輸機後可研究）|Los aviones de transporte llevan tropas a atacar ciudades dentro del radio de tus aeródromos. El radio crece con cada mejora del avión de transporte (se puede investigar tras desarrollar el avión de transporte)|Aviões de transporte levam tropas para atacar cidades dentro do raio dos seus aeródromos. O raio cresce a cada melhoria do avião de transporte (pode ser pesquisado após desenvolver o avião de transporte)|Transportflugzeuge bringen Truppen zu Städten im Umkreis deiner Flugplätze. Der Radius wächst mit jeder Ausbaustufe des Transportflugzeugs (erforschbar, sobald das Transportflugzeug entwickelt ist)|Des avions de transport emmènent des troupes attaquer les villes dans le rayon de vos aérodromes. Le rayon s’agrandit à chaque amélioration de l’avion de transport (disponible une fois l’avion de transport développé)|Транспортные самолёты доставляют войска к городам в радиусе ваших аэродромов. Радиус растёт с каждым улучшением транспортного самолёта (доступно после разработки транспортного самолёта)|Máy bay vận tải chở quân đánh các thành trong bán kính quanh sân bay. Bán kính tăng theo mỗi cấp cải tiến máy bay vận tải (nghiên cứu được sau khi phát triển máy bay vận tải)|Pesawat angkut membawa pasukan menyerang kota dalam radius lapangan terbang. Radius bertambah setiap peningkatan pesawat angkut (bisa diteliti setelah pesawat angkut dikembangkan)|Nakliye uçakları askerleri hava alanlarının yarıçapı içindeki şehirlere taşır. Yarıçap her nakliye uçağı geliştirmesiyle büyür (nakliye uçağı geliştirildikten sonra araştırılabilir)|Samoloty transportowe przerzucają wojsko do miast w promieniu twoich lotnisk. Promień rośnie z każdym ulepszeniem samolotu transportowego (dostępne po opracowaniu samolotu transportowego)|Gli aerei da trasporto portano truppe ad attaccare città entro il raggio dei tuoi aeroporti. Il raggio cresce a ogni miglioria dell’aereo da trasporto (ricercabile dopo aver sviluppato l’aereo da trasporto)|Транспортні літаки перекидають війська до міст у радіусі ваших аеродромів. Радіус зростає з кожним удосконаленням транспортного літака (доступно після розробки транспортного літака)|เครื่องบินขนส่งพาทหารไปโจมตีเมืองในรัศมีรอบสนามบิน รัศมีกว้างขึ้นทุกครั้งที่ปรับปรุงเครื่องบินขนส่ง (วิจัยได้หลังพัฒนาเครื่องบินขนส่งแล้ว)|تنقل طائرات النقل الجنود لمهاجمة المدن ضمن نطاق مطاراتك. يتسع النطاق مع كل ترقية لطائرة النقل (يمكن بحثه بعد تطوير طائرة النقل في المطار)|परिवहन विमान सैनिकों को लेकर हवाई अड्डों की निर्धारित परिधि में स्थित नगरों पर हमला करते हैं। परिवहन विमान के हर उन्नयन से यह परिधि बढ़ती है (हवाई अड्डे पर परिवहन विमान विकसित करने के बाद शोध उपलब्ध होता है)|Transport planes carry troops to strike cities within a radius of your airfields. The radius grows with each transport-plane upgrade (researchable once the transport plane is developed at an airfield)|Transport planes carry troops to strike cities within a radius of your airfields. The radius grows with each transport-plane upgrade (researchable once the transport plane is developed at an airfield)|Transport planes carry troops to strike cities within a radius of your airfields. The radius grows with each transport-plane upgrade (researchable once the transport plane is developed at an airfield)|Transport planes carry troops to strike cities within a radius of your airfields. The radius grows with each transport-plane upgrade (researchable once the transport plane is developed at an airfield)|Transport planes carry troops to strike cities within a radius of your airfields. The radius grows with each transport-plane upgrade (researchable once the transport plane is developed at an airfield)|Transport planes carry troops to strike cities within a radius of your airfields. The radius grows with each transport-plane upgrade (researchable once the transport plane is developed at an airfield)|Transport planes carry troops to strike cities within a radius of your airfields. The radius grows with each transport-plane upgrade (researchable once the transport plane is developed at an airfield)',
 abtn:'공수 작전|Airborne assault|空挺作戦|空降作战|空降作戰|Asalto aerotransportado|Assalto aerotransportado|Luftlandeangriff|Assaut aéroporté|Воздушный десант|Đổ bộ đường không|Serangan lintas udara|Hava indirme harekâtı|Desant powietrzny|Assalto aviotrasportato|Повітряний десант|ปฏิบัติการพลร่ม|إنزال جوي|हवाई धावा|Airborne assault|Airborne assault|Airborne assault|Airborne assault|Airborne assault|Airborne assault|Airborne assault',
 up:'수송기 개량|Transport plane upgrade|輸送機の改良|运输机改良|運輸機改良|Mejora del avión de transporte|Melhoria do avião de transporte|Transportflugzeug-Ausbau|Amélioration de l’avion de transport|Улучшение транспортника|Cải tiến máy bay vận tải|Peningkatan pesawat angkut|Nakliye uçağı geliştirmesi|Ulepszenie samolotu transportowego|Miglioria dell’aereo da trasporto|Удосконалення транспортника|ปรับปรุงเครื่องบินขนส่ง|ترقية طائرة النقل|परिवहन विमान का उन्नयन|Transport plane upgrade|Transport plane upgrade|Transport plane upgrade|Transport plane upgrade|Transport plane upgrade|Transport plane upgrade|Transport plane upgrade',
 rad:'공수 반경|airborne radius|空挺半径|空降半径|空降半徑|radio aerotransportado|raio aerotransportado|Luftlanderadius|rayon aéroporté|радиус десанта|bán kính đổ bộ|radius lintas udara|indirme yarıçapı|promień desantu|raggio aviotrasportato|радіус десанту|รัศมีพลร่ม|نطاق الإنزال|हवाई धावे की परिधि|airborne radius|airborne radius|airborne radius|airborne radius|airborne radius|airborne radius|airborne radius',
 go:'강하|Drop|降下|空降|空降|Lanzar|Lançar|Absetzen|Larguer|Высадить|Thả quân|Terjunkan|İndir|Zrzuć|Lancia|Висадити|ส่งลง|إنزال|उतारें|Drop|Drop|Drop|Drop|Drop|Drop|Drop',
 needpl:'수송기를 먼저 만들어야 한다 (비행기 제작).|Build a transport plane first (Build aircraft).|先に輸送機を作らなければならない（航空機の製作）。|需要先制造运输机（制造飞机）。|需要先製造運輸機（製造飛機）。|Primero construye un avión de transporte (Construir aviones).|Primeiro construa um avião de transporte (Construir aviões).|Baue zuerst ein Transportflugzeug (Flugzeuge bauen).|Construisez d’abord un avion de transport (Construire des avions).|Сначала постройте транспортный самолёт (Постройка самолётов).|Hãy chế tạo máy bay vận tải trước (Chế tạo máy bay).|Buat pesawat angkut dulu (Buat pesawat).|Önce bir nakliye uçağı üret (Uçak üret).|Najpierw zbuduj samolot transportowy (Budowa samolotów).|Prima costruisci un aereo da trasporto (Costruisci aerei).|Спершу збудуйте транспортний літак (Будування літаків).|ต้องสร้างเครื่องบินขนส่งก่อน (สร้างเครื่องบิน)|اصنع طائرة نقل أولاً (صنع الطائرات).|पहले परिवहन विमान बनाएँ (विमान निर्माण)।|Build a transport plane first (Build aircraft).|Build a transport plane first (Build aircraft).|Build a transport plane first (Build aircraft).|Build a transport plane first (Build aircraft).|Build a transport plane first (Build aircraft).|Build a transport plane first (Build aircraft).|Build a transport plane first (Build aircraft).',
 updone:'개량 완료|upgrade finished|改良完了|改良完成|改良完成|mejora terminada|melhoria concluída|Ausbau abgeschlossen|amélioration terminée|улучшение завершено|cải tiến xong|peningkatan selesai|geliştirme tamamlandı|ulepszenie ukończone|miglioria completata|удосконалення завершено|ปรับปรุงเสร็จแล้ว|اكتملت الترقية|उन्नयन पूरा|upgrade finished|upgrade finished|upgrade finished|upgrade finished|upgrade finished|upgrade finished|upgrade finished',
 // 아래는 airms1126.js 의 말과 똑같다 (그 파일 안에 갇혀 있어 그대로 옮김)
 cargo:'수송기|Transport plane|輸送機|运输机|運輸機|Avión de transporte|Avião de transporte|Transportflugzeug|Avion de transport|Транспортный самолёт|Máy bay vận tải|Pesawat angkut|Nakliye uçağı|Samolot transportowy|Aereo da trasporto|Транспортний літак|เครื่องบินขนส่ง|طائرة نقل|परिवहन विमान|Transport plane|Transport plane|Transport plane|Transport plane|Transport plane|Transport plane|Transport plane',
 adev:'비행기 개발|Develop aircraft|航空機の開発|研发飞机|研發飛機|Desarrollar aviones|Desenvolver aviões|Flugzeuge entwickeln|Développer des avions|Разработка самолётов|Phát triển máy bay|Kembangkan pesawat|Uçak geliştir|Rozwój samolotów|Sviluppa aerei|Розробка літаків|พัฒนาเครื่องบิน|تطوير الطائرات|विमान विकसित करें|Develop aircraft|Develop aircraft|Develop aircraft|Develop aircraft|Develop aircraft|Develop aircraft|Develop aircraft',
 dev:'개발|Develop|開発|研发|研發|Desarrollar|Desenvolver|Entwickeln|Développer|Разработать|Phát triển|Kembangkan|Geliştir|Opracuj|Sviluppa|Розробити|พัฒนา|طوّر|विकसित करें|Develop|Develop|Develop|Develop|Develop|Develop|Develop',
 ing:'개발 중|in development|開発中|研发中|研發中|en desarrollo|em desenvolvimento|in Entwicklung|en développement|в разработке|đang phát triển|sedang dikembangkan|geliştiriliyor|w trakcie|in sviluppo|у розробці|กำลังพัฒนา|قيد التطوير|विकास जारी|in development|in development|in development|in development|in development|in development|in development',
 day:'일|d|日|天|天|d|d|T|j|дн|ngày|hr|g|d|g|дн|วัน|ي|दिन|d|d|d|d|d|d|d',
 have:'보유|owned|保有|持有|持有|en reserva|em estoque|Bestand|en stock|в запасе|đang có|dimiliki|mevcut|zapas|in riserva|в запасі|มีอยู่|المخزون|उपलब्ध|owned|owned|owned|owned|owned|owned|owned',
 nomoney:'돈이 모자란다.|Not enough money.|お金が足りない。|钱不够。|錢不夠。|No hay suficiente dinero.|Dinheiro insuficiente.|Nicht genug Geld.|Pas assez d’argent.|Не хватает денег.|Không đủ tiền.|Uang tidak cukup.|Yeterli para yok.|Za mało pieniędzy.|Soldi insufficienti.|Бракує грошей.|เงินไม่พอ|المال لا يكفي.|पैसे पर्याप्त नहीं हैं।|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.|Not enough money.',
 outr:'사거리 밖|out of range|射程外|超出射程|超出射程|fuera de alcance|fora de alcance|außer Reichweite|hors de portée|вне досягаемости|ngoài tầm|di luar jangkauan|menzil dışı|poza zasięgiem|fuori portata|поза досяжністю|นอกพิสัย|خارج المدى|मारक दूरी से बाहर|out of range|out of range|out of range|out of range|out of range|out of range|out of range'
};
const L = k => T[k] ? pickL(T[k]) : k;
/* ---------- 상태 · 반경 (목록과 발사 확인이 같은 함수를 쓴다) ---------- */
const AIR = () => (G.p.air1126 = G.p.air1126 || { dev: {}, prog: {} });
const today = () => (G && G.p && G.p.days) || 0;
const inTech = t => { try { return (G.p.techs || []).includes(t); } catch (e) { return false; } };
function stage() { try { const A = AIR(); return A.dev && A.dev.cargo ? Math.max(1, A.cargoLv || 1) : 0; } catch (e) { return 0; } }
function range() { return abRadius(stage()); }
const dist = (a, b) => Math.hypot((a.lon || 0) - (b.lon || 0), (a.lat || 0) - (b.lat || 0));   // airms1126.js 와 같은 거리
function bases() { try { return owned().filter(c => (c.bld || []).includes('airfield')); } catch (e) { return []; } }
function baseDist(t) { const B = bases(); return B.length ? Math.min(...B.map(b => dist(b, t))) : Infinity; }
function inRange(t) { return !!t && stage() >= 1 && baseDist(t) <= range(); }
function planes() { try { return (AIR().own || {}).cargo || 0; } catch (e) { return 0; } }
// 목록: 반경 안 도시(가까운 순 AB_LIST_MAX개) + 바로 바깥 도시 AB_LIST_OUT개(「사거리 밖」으로 보여줌)
function targets() {
  const all = Object.values(G.cities).filter(x => x.owner !== 'player').map(x => ({ c: x, d: baseDist(x) })).sort((a, b) => a.d - b.d);
  return [...all.filter(x => inRange(x.c)).slice(0, AB_LIST_MAX), ...all.filter(x => !inRange(x.c)).slice(0, AB_LIST_OUT)];
}
/* ---------- 기술 ---------- */
function addTech() {
  if (typeof TECH === 'undefined' || typeof TECHS === 'undefined' || TECH.airborne) return !!(typeof TECH !== 'undefined' && TECH.airborne);
  const af = TECH.airforce;
  const t = { id: 'airborne', n: L('tn'), d: L('td'), lane: 'mil', f: ['mil'], cat: 'mil', t: af ? af.t : 7, req: ['airforce'], sp: false, lv: 0, needCargo: 1 };
  TECHS.push(t); TECH.airborne = t;
  if (typeof CHAINS !== 'undefined') { const ch = CHAINS.mil = CHAINS.mil || []; const i = ch.indexOf('airforce'); if (i >= 0) ch.splice(i + 1, 0, 'airborne'); else ch.push('airborne'); }
  try { if (typeof TECH_ICON !== 'undefined' && TECH_ICON.airborne == null && TECH_ICON.airforce != null) TECH_ICON.airborne = TECH_ICON.airforce; } catch (e) {}
  try { if (typeof TT !== 'undefined') TT.cache = {}; } catch (e) {}
  return true;
}
/* ---------- 영상 · 해설: 파일이 있을 때만 ---------- */
const VID = 'video/tech/airborne.mp4';
function media() {
  if (window.AB_NO_MEDIA) return;                       // 체험판: 영상·해설 없음
  try {
    fetch(VID, { method: 'HEAD' }).then(r => { if (r.ok && typeof TECHVID_URL !== 'undefined' && !TECHVID_URL.airborne) TECHVID_URL.airborne = VID; }).catch(() => {});
    if (window.NAR6 && NAR6.p) NAR6.p.then(idx => {
      if (!idx || !idx.t || idx.t.airborne != null) return;
      const u = `snd/nar6/${lang()}/t_airborne.mp3`;
      return fetch(u, { method: 'HEAD' }).then(r => { if (r.ok) idx.t.airborne = { d: 0, c: [] }; });
    }).catch(() => {});
  } catch (e) {}
}
function showVid() { if (window.AB_NO_MEDIA) return; try { if (typeof techVidShow === 'function') techVidShow('airborne'); } catch (e) {} }
/* ---------- 수송기 개량 진행 ---------- */
function tick() {
  try {
    if (typeof G === 'undefined' || !G || !G.p || !G.p.air1126) return;
    const A = AIR(), pr = A.prog && A.prog.cargo_up;
    if (pr && today() - pr.d0 >= upDays(pr.lv)) {
      delete A.prog.cargo_up; A.cargoLv = Math.max(stage(), pr.lv);
      const m = `${L('cargo')} Lv${A.cargoLv} ${L('updone')} · ${L('rad')} ${num(range() * DEG_KM)}km`;
      try { G.news.push(m); } catch (e) {} try { toast(m); } catch (e) {}
    }
  } catch (e) { console.warn('airborne1126', e); }
}
function startUp() {
  const p = G.p, A = AIR(), lv = stage() + 1;
  if (stage() < 1 || (A.prog && A.prog.cargo_up)) return false;
  if (p.money < upCost(lv)) { try { say(L('nomoney')); } catch (e) {} return false; }
  p.money -= upCost(lv); A.prog.cargo_up = { d0: today(), lv };
  try { sfx('coins'); } catch (e) {} try { refresh(); } catch (e) {}
  return true;
}
function upRow() {
  const s = stage(); if (s < 1) return '';
  const A = AIR(), pr = A.prog && A.prog.cargo_up, nx = s + 1, km = lv => num(abRadius(lv) * DEG_KM) + 'km';
  const st = pr ? `${L('ing')} ${Math.max(0, Math.min(upDays(pr.lv), today() - pr.d0))}/${upDays(pr.lv)}${L('day')}` : `Lv${s} · ${L('rad')} ${km(s)}`;
  const btn = pr ? '' : `<button data-abup="${nx}"${G.p.money < upCost(nx) ? ' disabled' : ''}>${L('dev')} Lv${nx} (${km(nx)}) · ${num(upCost(nx))} · ${upDays(nx)}${L('day')}</button>`;
  return `<tr data-abrow="1"><td><b>${L('up')}</b><br><small>${L('rad')} ${km(pr ? pr.lv : s)}</small></td><td>${st}</td><td class="tb">${btn}</td></tr>`;
}
function reopenDev() { try { const c = G.cities[G.p.city]; const a = bActions('airfield', c).find(x => x.l === L('adev')); if (a) a.fn(); } catch (e) {} }
/* ---------- 공수 작전 창 ---------- */
function abWin(c) {
  const R = range(), list = targets(), B = bases();
  const head = `<p class="sub">🛫 ${B.map(b => b.name).join('·') || '-'} · ${L('cargo')} Lv${stage()} · ${L('rad')} <b>${num(R * DEG_KM)}km</b> · ${L('cargo')} ${L('have')} ${num(planes())}</p>`;
  const rows = list.map(({ c: x, d }) => `<tr><td><b>${x.name}</b><small> ${(() => { try { return nationName(x.owner); } catch (e) { return x.owner; } })()}</small></td><td>${num(d * DEG_KM)}km</td><td>${num(x.soldiers || 0)}</td><td class="tb">${inRange(x) ? `<button data-ab="${x.id}">${L('go')}</button>` : `<small data-about="${x.id}">${L('outr')}</small>`}</td></tr>`).join('');
  openWin(L('abtn'), `${head}<table class="tbl">${rows}</table>`, w => {
    w.querySelectorAll('[data-ab]').forEach(b => b.addEventListener('click', () => launch(b.dataset.ab)));
  });
}
async function launch(id) {
  const t = G.cities[id], p = G.p;
  if (!t || t.owner === 'player') return false;
  if (!inRange(t)) { await say(`${t.name}: ${L('outr')}`); return false; }          // 목록과 같은 반경 확인
  if (planes() < AB_NEED_PLANES) { await say(L('needpl')); return false; }
  const ca = typeof canAttack === 'function' ? canAttack(t) : { ok: 1 };
  if (!ca.ok) { await say(ca.warn); return false; }
  if (UI.airborne) return false;                         // 이미 작전 중
  UI.airborne = t;
  try { closeWin(); await seize(t); } finally { UI.airborne = null; try { refresh(); } catch (e) {} }
  return true;
}
/* ---------- 끼우기 ---------- */
function hook() {
  if (typeof bActions !== 'function' || typeof G === 'undefined' || typeof seize !== 'function' || typeof openWin !== 'function') return false;
  if (!window.__airms1126) return false;                 // airms1126 이 먼저 끼워져야 한다
  if (window.__airborne1126) return true; window.__airborne1126 = 1;
  addTech(); media();
  // 기술: 수송기(1단계)가 없으면 잠김
  if (typeof techAvailable === 'function') { const _ta = techAvailable; techAvailable = function (p, t) { if (t && t.needCargo && stage() < 1) return false; return _ta.apply(this, arguments); }; }
  // 기술을 끝내면 영상 (기술 나무에서 누를 때는 원래 길로 나온다)
  if (typeof finishTech === 'function') { const _ft = finishTech; finishTech = function (t) { const had = inTech('airborne'); const r = _ft.apply(this, arguments); try { if (!had && t && t.id === 'airborne' && inTech('airborne')) setTimeout(showVid, 0); } catch (e) {} return r; }; }
  // 비행장 행동
  const _ba = bActions;
  bActions = function (id, c) {
    const A = _ba.apply(this, arguments);
    try { if (id === 'airfield' && c && c.owner === 'player' && inTech('airborne') && stage() >= 1) A.push({ l: `${L('abtn')} (${L('rad')} ${num(range() * DEG_KM)}km)`, fn: () => abWin(c) }); } catch (e) { console.warn('airborne1126', e); }
    return A;
  };
  // 비행기 개발 창에 「수송기 개량」 줄
  const _ow = openWin;
  openWin = function (title, html, cb) {
    try {
      if (title === L('adev') && typeof html === 'string' && stage() >= 1 && !html.includes('data-abrow')) {
        const i = html.lastIndexOf('</table>');
        if (i >= 0) { html = html.slice(0, i) + upRow() + html.slice(i); const _cb = cb;
          cb = function (w) { const r = _cb ? _cb.apply(this, arguments) : undefined; try { w.querySelectorAll('[data-abup]').forEach(b => b.addEventListener('click', () => { if (startUp()) reopenDev(); })); } catch (e) {} return r; };
          const a = [...arguments]; a[1] = html; a[2] = cb; return _ow.apply(this, a); }
      }
    } catch (e) { console.warn('airborne1126', e); }
    return _ow.apply(this, arguments);
  };
  // 공수 작전 중: 길 찾기 = 비행 (행군·배 없이), 나머지는 원래 고을 공격 그대로
  if (typeof findPath === 'function') { const _fp = findPath; findPath = function (a, b) { if (UI.airborne && b === UI.airborne.id) return { days: AB_FLY_DAYS, path: [a, b], air: 1 }; return _fp.apply(this, arguments); }; }
  if (typeof fleetCheck === 'function') { const _fc = fleetCheck; fleetCheck = function (pth, dst) { if (UI.airborne) return null; return _fc.apply(this, arguments); }; }
  if (typeof passDays === 'function') { const _pd = passDays; passDays = async function () { const r = await _pd.apply(this, arguments); tick(); return r; }; }
  setInterval(tick, 4000);
  window.AB1126 = { stage, range, inRange, baseDist, targets, launch, abWin, startUp, tick, upCost, upDays, abRadius, planes, VID };
  return true;
}
if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 120) clearInterval(iv); }, 250); }
})();
