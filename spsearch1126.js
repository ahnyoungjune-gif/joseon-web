/* ==== spsearch1126.js (11/26): 생물은 도시 둘레를 「주변 탐색」해야 찾는다
   사용자 11/26: 「생물발견을 도시에서 쉽게하는게 아니라 도시주변을 탐색해야지만 발견할수있게 해줘. 탐색시 탐색레이다표시를 주인공주변에 표시해주고
     수동탐색(발견확률 더 높고), 자동탐색(시간이 더 걸리지만 편하게 발견할수있음). 마을에서는 소문을 얻게 해주고」
     「박물학자가 아닐경우 탐색실패확률을 넣어주고」
   - 도시에 들어가면 카드가 바로 생기지 않는다(species1124.js 가 SpSearch1126.arrive 를 부른다) → 주막 소문만 듣는다.
   - 주변 탐색 창: 주인공을 가운데 둔 레이더. 수동 = 레이더를 눌러 그쪽 부채꼴을 뒤짐(하루, 확률 높음). 자동 = 바늘이 돌며 하루씩 저절로(확률 낮음).
   - 찾았어도 박물학자가 아니면 놓칠 수 있다(FAIL). 소문 들은 짐승은 찾기 쉽다(RUMOR_MUL).
   - 숫자는 맨 위 상수에서만 고친다. species1124.js 뒤에 불러야 한다. 체험판 제외(species1124 가 체험판에서 꺼짐). */
(function () {
'use strict';
if (!window.M23 || window.M23_IS_DEMO) return;
const { L, addD } = window.M23;

/* ---------------- 숫자 ---------------- */
const SEARCH_PAD = 0.35;      // 짐승 사는 반경에 더해, 도시에서 이만큼(도) 둘레까지 뒤진다
const P_MAN = 0.24;           // 수동: 누른 부채꼴 안 짐승 하나를 찾을 확률(하루)
const P_AUTO = 0.08;          // 자동: 하루마다 둘레 짐승 하나를 찾을 확률
const CONE_DEG = 70;          // 수동 부채꼴 폭(도)
const RUMOR_MUL = 1.8;        // 소문 들은 짐승은 확률 ×
const STA_MAN = 6, STA_AUTO = 3, STA_MIN = 8;   // 하루 체력 소모 / 이보다 적으면 멈춤
const AUTO_MS = 1100;         // 자동: 바늘 한 바퀴(=하루) 걸리는 실제 시간
const AUTO_MAX_DAYS = 30;     // 자동 한 번에 최대 날수
const RUMOR_PAD = 1.2;        // 소문은 이만큼(도) 더 먼 것까지 들린다
const RUMOR_N = 2;            // 도시에 들를 때 소문 최대 개수
const RUMOR_P = 0.6;          // 소문 하나를 들을 확률
const FAIL = { natural: 0, bio: 0.15, animal: 0.2, agri: 0.25, physio: 0.3 };   // 직업별 놓칠 확률
const FAIL_ELSE = 0.4;
const RADAR = 340;            // 레이더 크기(px)
const KM_PER_DEG = 111, KM_PER_LI = 0.4;

/* ---------------- 글 (ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar) ---------------- */
addD({
  ss_btn: '주변 탐색|Search the area|周辺探索|周边探索|周邊探索|Explorar los alrededores|Explorar arredores|Umgebung erkunden|Explorer les environs|Обследовать округу|Khám phá xung quanh|Jelajahi sekitar|Çevreyi araştır|Przeszukaj okolicę|Esplora i dintorni|Обстежити околиці|สำรวจรอบเมือง|استكشاف المحيط|आसपास खोजें',
  ss_man: '수동 탐색|Manual search|手動探索|手动探索|手動探索|Búsqueda manual|Busca manual|Manuelle Suche|Recherche manuelle|Ручной поиск|Tìm thủ công|Cari manual|Elle arama|Szukaj ręcznie|Ricerca manuale|Ручний пошук|ค้นหาเอง|بحث يدوي|स्वयं खोजें',
  ss_auto: '자동 탐색|Auto search|自動探索|自动探索|自動探索|Búsqueda automática|Busca automática|Automatische Suche|Recherche auto|Автопоиск|Tự động tìm|Cari otomatis|Otomatik arama|Szukaj automatycznie|Ricerca automatica|Автопошук|ค้นหาอัตโนมัติ|بحث تلقائي|अपने आप खोजें',
  ss_stop: '멈춤|Stop|停止|停止|停止|Parar|Parar|Stopp|Arrêter|Стоп|Dừng|Berhenti|Dur|Stop|Ferma|Стоп|หยุด|إيقاف|रोकें',
  ss_close: '닫기|Close|閉じる|关闭|關閉|Cerrar|Fechar|Schließen|Fermer|Закрыть|Đóng|Tutup|Kapat|Zamknij|Chiudi|Закрити|ปิด|إغلاق|बंद करें',
  ss_tag_man: '흔들리는 풀숲 누르기 · 확률 ↑ · 1일|Tap rustling bushes · chance ↑ · 1 day|揺れる茂みを押す・確率↑・1日|点击晃动的草丛·概率↑·1天|點擊晃動的草叢·機率↑·1天|Toca arbustos que se mueven · prob. ↑ · 1 día|Toque nas moitas que mexem · chance ↑ · 1 dia|Raschelnde Büsche antippen · Chance ↑ · 1 Tag|Touchez les buissons qui bougent · chance ↑ · 1 jour|Жми на шуршащие кусты · шанс ↑ · 1 день|Chạm bụi cây lay động · tỉ lệ ↑ · 1 ngày|Ketuk semak bergoyang · peluang ↑ · 1 hari|Kıpırdayan çalılara dokun · şans ↑ · 1 gün|Klikaj szeleszczące krzaki · szansa ↑ · 1 dzień|Tocca i cespugli che si muovono · prob. ↑ · 1 giorno|Тисни на кущі, що шелестять · шанс ↑ · 1 день|แตะพุ่มไม้ที่ไหว · โอกาส ↑ · 1 วัน|انقر الأحراش المتحركة · فرصة ↑ · يوم|हिलती झाड़ी पर दबाएँ · संभावना ↑ · 1 दिन',
  ss_tag_auto: '확률 ↓ · 저절로 · 하루씩|Chance ↓ · hands-free · day by day|確率↓・おまかせ・1日ずつ|概率↓·自动·逐日|機率↓·自動·逐日|Prob. ↓ · solo · día a día|Chance ↓ · sozinho · dia a dia|Chance ↓ · von selbst · Tag für Tag|Chance ↓ · tout seul · jour après jour|Шанс ↓ · само · по дням|Tỉ lệ ↓ · tự chạy · từng ngày|Peluang ↓ · otomatis · per hari|Şans ↓ · kendiliğinden · gün gün|Szansa ↓ · samo · dzień po dniu|Prob. ↓ · da solo · giorno per giorno|Шанс ↓ · само · по днях|โอกาส ↓ · อัตโนมัติ · ทีละวัน|فرصة ↓ · تلقائي · يومًا بيوم|संभावना ↓ · अपने आप · एक-एक दिन',
  ss_fail: '놓칠 확률 {0}%|Miss chance {0}%|見失う確率 {0}%|错失概率 {0}%|錯失機率 {0}%|Prob. de perderlo {0}%|Chance de perder {0}%|Verfehlen {0}%|Risque de rater {0}%|Шанс упустить {0}%|Tỉ lệ để sổng {0}%|Peluang lepas {0}%|Kaçırma şansı %{0}|Szansa zgubienia {0}%|Prob. di perderlo {0}%|Шанс упустити {0}%|โอกาสพลาด {0}%|فرصة الإفلات {0}%|चूकने की संभावना {0}%',
  ss_left: '둘레에 남은 생물 {0}|Species left nearby {0}|周辺の残り {0}|周边剩余 {0}|周邊剩餘 {0}|Especies cerca {0}|Espécies perto {0}|Arten in der Nähe {0}|Espèces proches {0}|Осталось рядом {0}|Còn lại quanh đây {0}|Sisa di sekitar {0}|Yakında kalan {0}|Pozostało w okolicy {0}|Specie vicine {0}|Залишилось поруч {0}|เหลือรอบ ๆ {0}|المتبقي قريبًا {0}|आसपास बचे जीव {0}',
  ss_found: '발견 · {0}|Found · {0}|発見・{0}|发现·{0}|發現·{0}|Hallado · {0}|Achado · {0}|Gefunden · {0}|Trouvé · {0}|Найдено · {0}|Tìm thấy · {0}|Ditemukan · {0}|Bulundu · {0}|Znaleziono · {0}|Trovato · {0}|Знайдено · {0}|พบ · {0}|عُثر على · {0}|मिला · {0}',
  ss_miss: '놓침 · {0}|Lost it · {0}|見失った・{0}|错失·{0}|錯失·{0}|Se escapó · {0}|Escapou · {0}|Entwischt · {0}|Échappé · {0}|Упущено · {0}|Để sổng · {0}|Lepas · {0}|Kaçtı · {0}|Uciekło · {0}|Sfuggito · {0}|Упущено · {0}|พลาด · {0}|أفلت · {0}|चूक गए · {0}',
  ss_trace: '흔적|tracks|痕跡|踪迹|蹤跡|rastro|rastro|Spuren|traces|следы|dấu vết|jejak|iz|ślady|tracce|сліди|ร่องรอย|آثار|निशान',
  ss_none: '둘레에 더 찾을 생물 없음|Nothing more to find here|この辺りにはもういない|附近没有可找的了|附近沒有可找的了|Nada más que hallar aquí|Nada mais a achar aqui|Hier gibt es nichts mehr|Plus rien à trouver ici|Здесь больше нечего искать|Không còn gì để tìm|Tidak ada lagi di sini|Burada bulunacak başka yok|Nic więcej tu nie ma|Niente altro qui|Тут більше нічого шукати|ไม่มีอะไรให้หาแล้ว|لا شيء آخر هنا|आसपास खोजने के लिए कोई जीव नहीं बचा',
  ss_tired: '체력 부족|Too tired|体力不足|体力不足|體力不足|Sin fuerzas|Sem forças|Zu erschöpft|Trop fatigué|Нет сил|Hết sức|Terlalu lelah|Çok yorgun|Zbyt zmęczony|Troppo stanco|Немає сил|เหนื่อยเกินไป|متعب جدًا|शारीरिक क्षमता अपर्याप्त',
  ss_rumor: '소문 · {0} · {1} {2}|Rumor · {0} · {1} {2}|噂・{0}・{1} {2}|传闻·{0}·{1} {2}|傳聞·{0}·{1} {2}|Rumor · {0} · {1} {2}|Boato · {0} · {1} {2}|Gerücht · {0} · {1} {2}|Rumeur · {0} · {1} {2}|Слух · {0} · {1} {2}|Tin đồn · {0} · {1} {2}|Kabar · {0} · {1} {2}|Söylenti · {0} · {1} {2}|Plotka · {0} · {1} {2}|Voce · {0} · {1} {2}|Чутка · {0} · {1} {2}|ข่าวลือ · {0} · {1} {2}|إشاعة · {0} · {1} {2}|अफ़वाह · {0} · {1} {2}',
  ss_here: '고을 둘레|around town|町の周り|城郊|城郊|cerca del pueblo|perto da vila|rund um den Ort|autour du bourg|у города|quanh thành|sekitar kota|kasaba çevresi|wokół miasta|intorno al paese|біля міста|รอบเมือง|حول البلدة|नगर के आसपास',
  ss_dirs: '북,북동,동,남동,남,남서,서,북서|N,NE,E,SE,S,SW,W,NW|北,北東,東,南東,南,南西,西,北西|北,东北,东,东南,南,西南,西,西北|北,東北,東,東南,南,西南,西,西北|N,NE,E,SE,S,SO,O,NO|N,NE,L,SE,S,SO,O,NO|N,NO,O,SO,S,SW,W,NW|N,NE,E,SE,S,SO,O,NO|С,СВ,В,ЮВ,Ю,ЮЗ,З,СЗ|B,ĐB,Đ,ĐN,N,TN,T,TB|U,TL,T,TG,S,BD,B,BL|K,KD,D,GD,G,GB,B,KB|Pn,PnW,W,PdW,Pd,PdZ,Z,PnZ|N,NE,E,SE,S,SO,O,NO|Пн,ПнС,С,ПдС,Пд,ПдЗ,З,ПнЗ|เหนือ,ตอ.เหนือ,ตะวันออก,ตอ.ใต้,ใต้,ตต.ใต้,ตะวันตก,ตต.เหนือ|ش,ش.ق,ق,ج.ق,ج,ج.غ,غ,ش.غ|उत्तर,उत्तर-पूर्व,पूर्व,दक्षिण-पूर्व,दक्षिण,दक्षिण-पश्चिम,पश्चिम,उत्तर-पश्चिम',
  ss_caught: '풀숲 {0}/{1}|Bushes {0}/{1}|茂み {0}/{1}|草丛 {0}/{1}|草叢 {0}/{1}|Arbustos {0}/{1}|Moitas {0}/{1}|Büsche {0}/{1}|Buissons {0}/{1}|Кусты {0}/{1}|Bụi {0}/{1}|Semak {0}/{1}|Çalı {0}/{1}|Krzaki {0}/{1}|Cespugli {0}/{1}|Кущі {0}/{1}|พุ่มไม้ {0}/{1}|الأحراش {0}/{1}|झाड़ी {0}/{1}',
  ss_empty: '허탕|Nothing|空振り|一无所获|一無所獲|Nada|Nada|Nichts|Rien|Пусто|Không có gì|Kosong|Boş|Nic|Niente|Порожньо|ว่างเปล่า|لا شيء|कुछ नहीं मिला',
  ss_day: '{0}일째|Day {0}|{0}日目|第{0}天|第{0}天|Día {0}|Dia {0}|Tag {0}|Jour {0}|День {0}|Ngày {0}|Hari {0}|{0}. gün|Dzień {0}|Giorno {0}|День {0}|วันที่ {0}|اليوم {0}|दिन {0}'
});

/* ---------------- 도움 ---------------- */
const hasG = () => typeof G !== 'undefined' && G && G.p && window.Species1124;
const RS = () => { const p = G.p; if (!p.spr1126) p.spr1126 = {}; return p.spr1126; };   // 소문 들은 짐승 {id: 1}
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rlv = id => +(RS()[id] || 0);   // 소문 단계 0~3 (rumor1126.js)
const rmul = id => { const l = rlv(id); return l >= 3 ? RUMOR_MUL : l >= 2 ? 1 + (RUMOR_MUL - 1) / 2 : 1; };
const failP = () => { const p = G.p.prof; return p in FAIL ? FAIL[p] : FAIL_ELSE; };
const rangeMul = k => (window.ProfSp1126 ? ProfSp1126(k)[1] : 1);
function hsh(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; }
// 도시에서 본 짐승 자리(동쪽 x, 북쪽 y, 도). 도시와 거의 같은 자리면 id 로 정한 둘레 한 점.
function rel(c, x) {
  let dx = (x[2] - c.lon) * Math.cos(c.lat * Math.PI / 180), dy = x[1] - c.lat;
  if (Math.hypot(dx, dy) < 0.08) { const a = hsh(x[0]) * Math.PI * 2, r = 0.12 + hsh(x[0] + 'r') * 0.18; dx = Math.cos(a) * r; dy = Math.sin(a) * r; }
  return [dx, dy];
}
// 고을마다 몇 마리씩 나눠 두기 (사는 자리에서 가장 가까운 고을부터, 넘치면 다음 고을)
const CITY_CAP = 5, ASSIGN_MAX_DEG = 3.0;
function assignNearest(items, cap) {   // items: [{id, lat, lon}] → {cityId: [id…]}
  const cs = Object.values(G.cities).filter(c => typeof c.lat === 'number' && typeof c.lon === 'number');
  const out = {}, n = {};
  for (const it of items) {
    const near = cs.map(c => [Math.hypot(it.lat - c.lat, (it.lon - c.lon) * Math.cos(c.lat * Math.PI / 180)), c]).filter(a => a[0] <= ASSIGN_MAX_DEG).sort((a, b) => a[0] - b[0]);
    for (const [, c] of near) { if ((n[c.id] || 0) >= cap) continue; n[c.id] = (n[c.id] || 0) + 1; (out[c.id] = out[c.id] || []).push(it.id); break; }
  }
  return out;
}
let ASG = null;
function asg() {
  if (ASG && ASG.g === G && ASG.n === Object.keys(G.cities).length) return ASG;
  const sp = Species1124.list().map(x => ({ id: x[0], lat: x[1], lon: x[2] }));
  const lm = (window.M23_LM || []).filter(x => !/^hQ\d+$/.test(x[0])).map(x => ({ id: x[0], lat: +x[2], lon: +x[3] }));
  ASG = { g: G, n: Object.keys(G.cities).length, sp: assignNearest(sp, CITY_CAP), lm: assignNearest(lm, CITY_CAP) };
  return ASG;
}
window.LmFor1126 = c => { try { return new Set((asg().lm[c.id]) || []); } catch (e) { return null; } };
function cands(c, pad) {
  const out = [], mine = new Set(asg().sp[c.id] || []);
  for (const x of Species1124.list()) {
    if (!mine.has(x[0]) || Species1124.has(x[0])) continue;
    const [dx, dy] = rel(c, x), d = Math.hypot(dx, dy);
    out.push({ x, dx, dy, d, ang: Math.atan2(dx, dy) });   // ang: 북=0, 시계 방향
  }
  return out;
}
const dirName = ang => L('ss_dirs').split(',')[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8];
const distName = d => (window.M23.LG === 'ko' ? Math.max(5, Math.round(d * KM_PER_DEG / KM_PER_LI / 5) * 5) + '리' : Math.max(2, Math.round(d * KM_PER_DEG)) + 'km');

/* ---------------- 소문 (도시에 들를 때: species1124.js 가 부름) ---------------- */
function arrive(c) {
  return;   // 11/26 08:06 사용자: 소문은 마을 사람을 눌러 들어서 점점 정확해지게 → rumor1126.js
  if (!hasG() || !c || typeof c.lat !== 'number') return;
  const rs = RS(); let n = 0;
  const cs = cands(c, RUMOR_PAD).filter(o => !rs[o.x[0]]).sort((a, b) => a.d - b.d);
  for (const o of cs) {
    if (n >= RUMOR_N) break;
    if (Math.random() > RUMOR_P) continue;
    rs[o.x[0]] = 1; n++;
    const where = o.d < 0.25 ? L('ss_here') : dirName(o.ang) + ' ' + distName(o.d);
    const msg = L('ss_rumor', Species1124.name(o.x[0]), where, '');
    G.news.push(msg.trim()); try { toast(msg.trim()); } catch (e) { }
  }
}

/* ---------------- 레이더 창 ---------------- */
const st = document.createElement('style');
st.textContent = `#ss1126{position:fixed;inset:0;z-index:9000;background:rgba(10,8,4,.55);display:flex;align-items:center;justify-content:center}
#ss1126 .bx{background:#f3e6c4;border:3px solid #8a5a10;border-radius:14px;padding:12px 14px;color:#2a1e14;font-family:var(--display,serif);box-shadow:0 12px 40px #000a}
#ss1126 .hd{font-weight:700;font-size:18px;text-align:center}
#ss1126 .hd small{display:block;font-weight:400;font-size:13px;color:#6b4a1a;margin-top:2px}
#ss1126 .rd{position:relative;width:${RADAR}px;height:${RADAR}px;margin:8px auto;border-radius:50%;overflow:hidden;background:#2f3a26 center/cover;box-shadow:inset 0 0 0 3px #8a5a10}
#ss1126 canvas{position:absolute;inset:0;cursor:crosshair}
#ss1126 .row{display:flex;gap:12px;align-items:center;justify-content:center}
#ss1126 .sv{width:${RADAR}px;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#2a1e14;box-shadow:0 0 0 3px #8a5a10;opacity:.55;transition:opacity .3s}
#ss1126 .sv.on{opacity:1}@media (max-width:760px){#ss1126 .row{flex-direction:column}}#ss1126 .sv video{width:100%;height:100%;object-fit:cover;display:block}
#ss1126 .bt{display:flex;gap:8px;justify-content:center}
#ss1126 .bt button{flex:1;padding:8px 6px;border:2px solid #8a5a10;border-radius:9px;background:#fff6df;color:#2a1e14;font:inherit;cursor:pointer}
#ss1126 .bt button.on{background:#8a5a10;color:#fff6df}
#ss1126 .bt button small{display:block;font-size:11px;opacity:.8}
#ss1126 .lg{height:44px;overflow:hidden;font-size:13px;margin-top:6px;color:#4a3418}`;
document.head.appendChild(st);

let W = null;   // 열린 창 상태
function open() {
  if (!hasG()) return;
  const c = G.cities[G.p.city]; if (!c || typeof c.lat !== 'number') return;
  close();
  const el = document.createElement('div'); el.id = 'ss1126';
  const fp = Math.round(failP() * 100);
  el.innerHTML = `<div class="bx"><div class="hd"><span>${esc(L('ss_btn'))} · ${esc(c.n || c.name || '')}</span><small class="lf"></small></div>
    <div class="row"><div class="sv"><video muted playsinline loop preload="metadata"></video></div>
    <div class="rd"><canvas width="${RADAR * 2}" height="${RADAR * 2}" style="width:${RADAR}px;height:${RADAR}px"></canvas></div></div>
    <div class="bt"><button data-m="man">${esc(L('ss_man'))}<small>${esc(L('ss_tag_man'))}</small></button>
    <button data-m="auto">${esc(L('ss_auto'))}<small>${esc(L('ss_tag_auto'))}</small></button>
    <button data-m="x">${esc(L('ss_close'))}<small>${esc(L('ss_fail', fp))}</small></button></div><div class="lg"></div></div>`;
  document.body.appendChild(el);
  try { if (typeof window.MapBg1123 === 'function') el.querySelector('.rd').setAttribute('style', el.querySelector('.rd').getAttribute('style') + ';' + window.MapBg1123(c.lat, c.lon, 2.4)); } catch (e) { }
  const cv = el.querySelector('canvas'), g = cv.getContext('2d');
  W = { el, c, cv, g, mode: 'man', busy: false, sweep: 0, cone: null, marks: [], days: 0, auto: false, raf: 0, list: [] };
  W.reach = () => { W.list = cands(c, SEARCH_PAD); W.scale = Math.max(0.6, ...W.list.map(o => o.d * 1.15)); el.querySelector('.lf').textContent = L('ss_left', W.list.length); };
  W.reach();
  el.querySelectorAll('.bt button').forEach(b => b.onclick = e => {
    e.stopPropagation(); const m = b.dataset.m;
    if (m === 'x') return close();
    if (m === 'auto') { if (W.auto) { W.auto = false; } else { W.mode = 'auto'; runAuto(); } }
    else { W.auto = false; W.mode = 'man'; }
    paintBtns();
  });
  cv.addEventListener('pointerdown', e => {
    if (W.mode !== 'man') return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * RADAR / r.width, y = (e.clientY - r.top) * RADAR / r.height;
    if (W.round) tapSign(x, y); else if (!W.busy) manual();
  });
  el.addEventListener('click', e => { if (e.target === el) close(); });
  paintBtns(); W.raf = requestAnimationFrame(draw);
  try { const v = el.querySelector('.sv video'); v.onerror = () => { el.querySelector('.sv').style.visibility = 'hidden'; }; lastSrch = biome(c) + '_1'; v.src = `video/srch/${lastSrch}.mp4`; } catch (e) { }
}
function paintBtns() { if (!W) return; W.el.querySelectorAll('.bt button').forEach(b => { b.classList.toggle('on', b.dataset.m === W.mode); if (b.dataset.m === 'auto') b.firstChild.textContent = W.auto ? L('ss_stop') : L('ss_auto'); }); }
function close() { if (!W) return; W.auto = false; cancelAnimationFrame(W.raf); W.el.remove(); W = null; try { refresh(); } catch (e) { } }
function log(t) { if (!W) return; const d = W.el.querySelector('.lg'); d.innerHTML = `<div>${esc(t)}</div>` + d.innerHTML; }
function toXY(dx, dy) { const s = (RADAR / 2 - 14) / W.scale; return [RADAR / 2 + dx * s, RADAR / 2 - dy * s]; }
function draw(t) {
  if (!W) return; const { g } = W, R = RADAR / 2;
  g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, RADAR, RADAR);
  g.fillStyle = 'rgba(20,40,20,.35)'; g.fillRect(0, 0, RADAR, RADAR);
  g.strokeStyle = 'rgba(160,255,160,.35)'; g.lineWidth = 1;
  for (const k of [1 / 3, 2 / 3, 1]) { g.beginPath(); g.arc(R, R, (R - 14) * k, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(R, 6); g.lineTo(R, RADAR - 6); g.moveTo(6, R); g.lineTo(RADAR - 6, R); g.stroke();
  // 자동: 도는 바늘
  if (W.auto) {
    const a = W.sweep - Math.PI / 2; const gr = g.createConicGradient ? g.createConicGradient(a - 0.6, R, R) : null;
    g.beginPath(); g.moveTo(R, R); g.arc(R, R, R - 14, a - 0.6, a); g.closePath(); g.fillStyle = gr ? (gr.addColorStop(0, 'rgba(120,255,120,0)'), gr.addColorStop(0.1, 'rgba(120,255,120,.35)'), gr) : 'rgba(120,255,120,.25)'; g.fill();
    g.strokeStyle = 'rgba(160,255,160,.9)'; g.beginPath(); g.moveTo(R, R); g.lineTo(R + Math.cos(a) * (R - 14), R + Math.sin(a) * (R - 14)); g.stroke();
  }
  // 수동: 누른 부채꼴
  if (W.cone && t - W.cone.t0 < 700) {
    const a = W.cone.ang - Math.PI / 2, h = CONE_DEG * Math.PI / 360, k = (t - W.cone.t0) / 700;
    g.beginPath(); g.moveTo(R, R); g.arc(R, R, (R - 14) * Math.min(1, k * 1.6), a - h, a + h); g.closePath(); g.fillStyle = `rgba(255,230,120,${0.45 * (1 - k)})`; g.fill();
  }
  // 소문 들은 짐승: 흐린 「?」
  const rs = RS(); g.font = '700 16px serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(30,20,10,.8)';
  const pul = 0.55 + 0.35 * Math.sin(t / 300);
  for (const o of W.list) if (rlv(o.x[0]) >= 2) { let [x, y] = toXY(o.dx, o.dy); if (rlv(o.x[0]) < 3) { const a = hsh(o.x[0] + 'z') * 6.28; x += Math.cos(a) * 22; y += Math.sin(a) * 22; g.save(); g.setLineDash([4, 4]); g.strokeStyle = 'rgba(255,225,120,.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 30, 0, 6.28); g.stroke(); g.restore(); g.lineWidth = 3; g.strokeStyle = 'rgba(30,20,10,.8)'; } g.fillStyle = `rgba(255,225,120,${pul})`; g.strokeText('?', x, y + 5); g.fillText('?', x, y + 5); }
  g.font = '600 13px serif'; g.lineWidth = 1;
  // 찾은 것 / 놓친 것 표시
  W.marks = W.marks.filter(m => t - m.t0 < 4000);
  for (const m of W.marks) {
    const [x, y] = toXY(m.dx, m.dy), k = (t - m.t0) / 4000;
    g.globalAlpha = 1 - k; g.fillStyle = m.ok ? '#7dff7d' : '#ff6a5a';
    g.beginPath(); g.arc(x, y, 5 + 10 * k, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.fillText(m.label, x, y - 12); g.globalAlpha = 1;
  }
  // 수동: 흔들리는 풀숲 (누르면 초록, 놓치면 사라짐)
  if (W.round) for (const s of W.round.signs) {
    const age = t - s.t0; if (!s.hit && (age < 0 || age > SIGN_MS)) continue;
    if (s.hit && t - s.th > 900) continue;
    const k = s.hit ? (t - s.th) / 900 : age / SIGN_MS, sh = Math.sin(t / 40) * 3 * (s.hit ? 0 : 1);
    g.globalAlpha = s.hit ? 1 - k : Math.min(1, (1 - k) * 2);
    g.fillStyle = s.hit ? '#7dff7d' : '#cfe88a'; g.strokeStyle = '#2a3a14'; g.lineWidth = 2;
    for (let j = -1; j <= 1; j++) { g.beginPath(); g.ellipse(s.x + j * 7 + sh, s.y - Math.abs(j) * 2, 6, 10, j * 0.4, 0, Math.PI * 2); g.fill(); g.stroke(); }
    if (!s.hit) { g.strokeStyle = 'rgba(255,240,170,.8)'; g.beginPath(); g.arc(s.x, s.y, HIT_R * (1 - k * 0.5), 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha = 1;
  }
  // 주인공 (수동에서 누른 풀숲으로 달려감)
  let hx = R, hy = R;
  if (W.hero) { const k = Math.min(1, (t - W.hero.t0) / 350); hx = W.hero.x0 + (W.hero.x - W.hero.x0) * k; hy = W.hero.y0 + (W.hero.y - W.hero.y0) * k; if (k >= 1) { W.hero.x0 = W.hero.x; W.hero.y0 = W.hero.y; } }
  W.hero && (W.hero.cx = hx, W.hero.cy = hy);
  g.fillStyle = '#ffd34a'; g.strokeStyle = '#2a1e14'; g.lineWidth = 2; g.beginPath(); g.arc(hx, hy, 7, 0, Math.PI * 2); g.fill(); g.stroke();
  W.raf = requestAnimationFrame(draw);
}
// 한 짐승을 찾았을 때: 박물학자가 아니면 놓칠 수도
function hit(o) {
  const nm = Species1124.name(o.x[0]), known = rlv(o.x[0]) >= 3;
  if (Math.random() < failP()) {
    W.marks.push({ dx: o.dx, dy: o.dy, ok: false, label: known ? nm : L('ss_trace'), t0: performance.now() });
    log(L('ss_miss', known ? nm : L('ss_trace'))); return;
  }
  RS()[o.x[0]] = 3;
  W.marks.push({ dx: o.dx, dy: o.dy, ok: true, label: nm, t0: performance.now() });
  log(L('ss_found', nm));
  try { Species1124.find(o.x[0]); } catch (e) { console.error('[ss1126]', e); }
  W.reach();
}
async function day(sta) {
  if (G.p.sta < STA_MIN) { log(L('ss_tired')); return false; }
  try { await spend(1, sta); } catch (e) { G.p.sta = Math.max(0, G.p.sta - sta); }
  W && W.days++; return !!W;
}
/* 수동 = 「흔들리는 풀숲 잡기」 (11/26 08:02 사용자: 수동은 멍하니 있게 됨 → 동작을 넣어 지루하지 않게)
   하루에 풀숲이 ROUND_SIGNS 번 여기저기서 잠깐 흔들린다(짐승 있는 쪽에서 더 자주). 사라지기 전에 누르면 주인공이 그리로 달려가 뒤진다.
   잡은 풀숲마다 그 자리 짐승을 찾을 확률 P_HIT. 다 지나가면 하루가 간다. */
const ROUND_SIGNS = 6, SIGN_MS = 1150, SIGN_GAP = 420, HIT_R = 24, P_HIT = 0.3, REAL_P = 0.6;
/* 08:04 사용자: 수동 탐색을 누르면 여러 사람이 둘레를 뒤지는 장면 — 지역(바다·산·사막·추운·열대·온대)마다 영상 2편씩 번갈아(video/srch/<지역>_<n>.mp4) */
const SRCH_N = 2;
function biome(c) {
  const la = +c.lat, lo = +c.lon, a = Math.abs(la);
  if (a >= 52) return 'cold';
  if (a <= 23) return 'trop';
  if ((la >= 15 && la <= 35 && lo >= -20 && lo <= 60) || (la >= 36 && la <= 48 && lo >= 75 && lo <= 112) || (la >= -32 && la <= -18 && lo >= 115 && lo <= 145) || (la >= 25 && la <= 38 && lo >= -118 && lo <= -104)) return 'desert';
  if (c.port && Math.random() < 0.6) return 'sea';
  return Math.random() < 0.5 ? 'mtn' : 'temp';
}
let lastSrch = '';
function playSrch() {
  const box = W.el.querySelector('.sv'), v = box && box.querySelector('video'); if (!v) return;
  let k; for (let i = 0; i < 4; i++) { k = biome(W.c) + '_' + (1 + Math.floor(Math.random() * SRCH_N)); if (k !== lastSrch) break; }
  lastSrch = k; v.onerror = () => { box.style.visibility = 'hidden'; }; if (!v.src.endsWith(k + '.mp4')) v.src = `video/srch/${k}.mp4`; box.style.visibility = ''; box.classList.add('on'); try { v.currentTime = 0; } catch (e) { } v.play().catch(() => { });
}
function stopSrch() { const box = W && W.el.querySelector('.sv'); if (!box) return; box.classList.remove('on'); try { box.querySelector('video').pause(); } catch (e) { } }
function signPos() {
  const real = W.list.length && Math.random() < REAL_P ? W.list[Math.floor(Math.random() * W.list.length)] : null;
  if (real) { const [x, y] = toXY(real.dx, real.dy); const j = 14; return { x: x + (Math.random() * 2 - 1) * j, y: y + (Math.random() * 2 - 1) * j, o: real }; }
  const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * (RADAR / 2 - 50);
  return { x: RADAR / 2 + Math.cos(a) * r, y: RADAR / 2 + Math.sin(a) * r, o: null };
}
async function manual() {
  if (!W.list.length) { log(L('ss_none')); return; }
  if (G.p.sta < STA_MIN) { log(L('ss_tired')); return; }
  W.busy = true; W.round = { signs: [] }; playSrch();
  try {
    for (let i = 0; i < ROUND_SIGNS && W; i++) {
      const s = signPos(); s.t0 = performance.now(); W.round.signs.push(s);
      try { if (typeof sfx === 'function') sfx('rustle'); } catch (e) { }
      await new Promise(r => setTimeout(r, SIGN_GAP + Math.random() * 500));
    }
    await new Promise(r => setTimeout(r, SIGN_MS));
    if (!W) return;
    const caught = W.round.signs.filter(s => s.hit);
    if (!(await day(STA_MAN))) return;
    let found = false;
    for (const s of caught) {
      if (!s.o || !W.list.includes(s.o)) continue;
      if (Math.random() < P_HIT * rmul(s.o.x[0])) { hit(s.o); found = true; }
    }
    if (W) log(L('ss_day', W.days) + ' · ' + L('ss_caught', caught.length, ROUND_SIGNS) + (found || caught.length ? '' : ' · ' + L('ss_empty')));
  } finally { if (W) { stopSrch(); W.busy = false; W.round = null; W.hero = null; } }
}
function tapSign(x, y) {
  const now = performance.now();
  const s = W.round.signs.find(s => !s.hit && now - s.t0 < SIGN_MS && Math.hypot(s.x - x, s.y - y) < HIT_R);
  if (!s) return;
  s.hit = true; s.th = now; W.hero = { x0: W.hero ? W.hero.x : RADAR / 2, y0: W.hero ? W.hero.y : RADAR / 2, x: s.x, y: s.y, t0: now };
  try { if (typeof sfx === 'function') sfx('step'); } catch (e) { }
}
async function runAuto() {
  if (!W || W.auto) return; W.auto = true; paintBtns();
  let n = 0;
  while (W && W.auto && n < AUTO_MAX_DAYS) {
    if (!W.list.length) { log(L('ss_none')); break; }
    const t0 = performance.now();
    await new Promise(res => { const step = () => { if (!W || !W.auto) return res(); const k = (performance.now() - t0) / AUTO_MS; W.sweep = k * Math.PI * 2; if (k >= 1) res(); else requestAnimationFrame(step); }; step(); });
    if (!W || !W.auto) break;
    if (!(await day(STA_AUTO))) break;
    n++;
    for (const o of W.list.slice()) if (Math.random() < P_AUTO * rmul(o.x[0])) { hit(o); break; }
  }
  if (W) { W.auto = false; paintBtns(); }
}

window.SpSearch1126 = { open, arrive, close, cands, RS, rlv, dirName, distName, hsh, SEARCH_PAD, RUMOR_PAD };
// 메뉴 단추: 개인(생물 카드 옆)과 도시 메뉴
window.M23.after.push(() => {
  if (typeof COMMAND_DOM === 'undefined' || typeof commandButton !== 'function') return;
  for (const k of []) {   // 11/26 08:09 사용자: 개인정보·도시경영에서 빼고 지역지도 오른쪽 클릭으로(mapctx1126.js)
    const host = COMMAND_DOM[k]; if (!host || host.querySelector('.ss1126')) continue;
    const b = commandButton(L('ss_btn'), () => open()); b.classList.add('ss1126');
    const sp = host.querySelector('.sp1124'); if (sp && sp.nextSibling) host.insertBefore(b, sp.nextSibling); else host.appendChild(b);
  }
});
})();
