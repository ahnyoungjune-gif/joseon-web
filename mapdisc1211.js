/* ==== mapdisc1211.js (12/11 설계2 item 328, 2차 12/11): 안드로이드판 2D 지도에서 칸 단위 발견 — 생물 · 과일나무 6종 · 명소
   계획·보고: D:\조선입지전_새프로젝트\설계2\지도발견_1211\
   - 칸을 옮길 때마다(같은 칸은 한 달에 한 번) 지금 칸 + 둘레 6칸을 보고 갈래마다 한 번 굴린다: 명소 3% · 과일나무 5% · 생물 8%.
     학자(과학자 줄 직업)·사냥꾼(호랑이사냥꾼)은 1.5배. 이미 발견한 것은 다시 나오지 않는다(EX1124.found). 「지역 탐사」를 마친 칸은 한 번 더(×2).
   - 발견은 explore1124.js 의 EX1124.discover(id, 'map') → 저장 G.p.ex1124.d[id].how = 'map'. 보상·알림·카드·동물원은 그쪽 그대로.
   - 과일나무 6종(감·대추·밤·배·복숭아·살구, species1124 SP 에 12/10 에 들어옴)은 따로 한 갈래.
   - 학자·사냥꾼만: 지금 칸과 둘레 6칸 가운데 못 찾은 것이 자리한 칸(명소 = 그 좌표 칸, 생물 = 사는 곳 가운데 칸) 오른쪽 위 모서리에 작은 반짝임(캔버스 그림, 반투명).
     지도를 많이 줄이면 숨김. 반짝임을 눌렀을 때만 정중앙 창(say → msgcenter1126)으로 무엇이 있을 것 같은지. 학자는 명소·식물·과일나무, 사냥꾼은 짐승.
   - 새 저장 키는 G.p.ex1124.mapc(칸 → 년*12+월) 하나. 옛 저장은 없으면 그때 만든다.
   - 숫자는 TUNE 에서만. 글은 26개 언어(memo1123 파이프 순서). 이모지 없음.
   - explore1124.js · arch1211.js 뒤에 불러야 한다. 체험판 제외. */
(function () {
  'use strict';
  if (window.MapDisc1211) return;
  if (!window.M23 || window.M23_IS_DEMO || !window.EX1124) return;
  const { L, addD } = window.M23;

  const TUNE = {
    P_LM: 0.03,            // 칸 이동마다: 명소 한 곳
    P_FRUIT: 0.05,         // 과일나무 한 그루
    P_SP: 0.08,            // 생물(식물·짐승) 하나
    PROF_MUL: 1.5,         // 학자·사냥꾼
    SURVEY_MUL: 2,         // 「지역 탐사」를 마친 칸
    P_CAP: 0.95,
    SCHOLAR: ['chem', 'phys', 'eng', 'craft', 'physio', 'bio', 'animal', 'agri', 'natural', 'arch'],   // 과학자 줄 직업(+ 같은 줄 새 직업은 profById 로 자동)
    HUNTER: ['tiger'],     // 호랑이사냥꾼
    ICON_MIN_SCR: 9,       // 칸 반지름이 화면에서 이 CSS 픽셀보다 작으면(많이 줄이면) 반짝임을 숨김
    ICON_PX: 6.5,          // 반짝임 반지름(화면 픽셀). 빛무리는 1.6배
    HIT_PX: 16,          // 누름 판정 반경(화면 픽셀)
    FORCE: 0               // 시험용: 1 이면 확률 무시(늘 발견)
  };
  const FRUIT = new Set(['persimmon', 'jujube', 'chestnut', 'pear', 'peach', 'apricot']);

  // 순서: ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar|hi|ms|nl|sv|cs|hu|fil|ro
  addD({
    ex_how_map: '지도 칸에서 발견|found on the map|地図のマスで発見|在地图格中发现|在地圖格中發現|descubierto en el mapa|descoberto no mapa|auf der Karte entdeckt|découvert sur la carte|найдено на карте|phát hiện trên bản đồ|ditemukan di peta|haritada keşfedildi|odkryto na mapie|scoperto sulla mappa|знайдено на мапі|พบบนแผนที่|اكتُشف على الخريطة|नक्शे पर खोजा गया|ditemui di peta|op de kaart ontdekt|upptäckt på kartan|objeveno na mapě|a térképen fedezték fel|natuklasan sa mapa|descoperit pe hartă',
    md_here: '여기 있을 것 같다|Something may be here|何かありそうだ|这里似乎有东西|這裡似乎有東西|Algo puede haber aquí|Pode haver algo aqui|Hier könnte etwas sein|Il y a peut-être quelque chose ici|Здесь что-то может быть|Có thể có gì đó ở đây|Mungkin ada sesuatu di sini|Burada bir şey olabilir|Coś tu może być|Qui potrebbe esserci qualcosa|Тут може щось бути|อาจมีบางอย่างอยู่ที่นี่|قد يكون هنا شيء|यहाँ कुछ हो सकता है|Mungkin ada sesuatu di sini|Hier is misschien iets|Här kan det finnas något|Tady možná něco je|Itt lehet valami|Maaaring may narito|Aici poate fi ceva',
    md_tile: '이 칸 둘레에 아직 찾지 못한 것 — 생물 {0} · 과일나무 {1} · 명소 {2}|Not yet found around this cell — species {0} · fruit trees {1} · landmarks {2}|このマスの周りでまだ見つけていないもの — 生き物 {0}・果樹 {1}・名所 {2}|此格周边尚未发现 — 生物 {0} · 果树 {1} · 名胜 {2}|此格周邊尚未發現 — 生物 {0} · 果樹 {1} · 名勝 {2}|Sin descubrir cerca de esta casilla — especies {0} · frutales {1} · lugares {2}|Ainda não descoberto perto desta casa — espécies {0} · árvores frutíferas {1} · lugares {2}|Noch unentdeckt rund um dieses Feld — Arten {0} · Obstbäume {1} · Sehenswürdigkeiten {2}|Pas encore trouvé autour de cette case — espèces {0} · arbres fruitiers {1} · sites {2}|Ещё не найдено вокруг клетки — виды {0} · плодовые деревья {1} · места {2}|Chưa tìm thấy quanh ô này — sinh vật {0} · cây ăn quả {1} · danh lam {2}|Belum ditemukan di sekitar petak ini — spesies {0} · pohon buah {1} · situs {2}|Bu karenin çevresinde henüz bulunmayan — tür {0} · meyve ağacı {1} · önemli yer {2}|Jeszcze nieodkryte wokół tego pola — gatunki {0} · drzewa owocowe {1} · zabytki {2}|Non ancora trovato attorno a questa casella — specie {0} · alberi da frutto {1} · luoghi {2}|Ще не знайдено довкола клітинки — види {0} · плодові дерева {1} · місця {2}|ยังไม่พบรอบช่องนี้ — สิ่งมีชีวิต {0} · ไม้ผล {1} · สถานที่ {2}|لم يُكتشف بعد حول هذه الخانة — كائنات {0} · أشجار مثمرة {1} · معالم {2}|इस खाने के आसपास अभी न मिली चीज़ें — जीव {0} · फलदार पेड़ {1} · दर्शनीय स्थल {2}|Belum ditemui di sekitar petak ini — spesies {0} · pokok buah {1} · tempat {2}|Nog niet gevonden rond dit vak — soorten {0} · fruitbomen {1} · bezienswaardigheden {2}|Ännu inte hittat runt rutan — arter {0} · fruktträd {1} · sevärdheter {2}|Dosud nenalezeno kolem tohoto pole — druhy {0} · ovocné stromy {1} · památky {2}|Még fel nem fedezett a mező körül — fajok {0} · gyümölcsfák {1} · látnivalók {2}|Hindi pa natatagpuan sa paligid ng kahong ito — uri {0} · punong namumunga {1} · pook {2}|Încă negăsit în jurul acestei căsuțe — specii {0} · pomi fructiferi {1} · locuri {2}',
    md_found: '이 칸에서 찾았다: {0}|Found around this cell: {0}|このマスで見つけた：{0}|在此格发现：{0}|在此格發現：{0}|Hallado en esta casilla: {0}|Encontrado nesta casa: {0}|Auf diesem Feld gefunden: {0}|Trouvé sur cette case : {0}|Найдено здесь: {0}|Tìm thấy ở ô này: {0}|Ditemukan di petak ini: {0}|Bu karede bulundu: {0}|Znaleziono na tym polu: {0}|Trovato in questa casella: {0}|Знайдено тут: {0}|พบในช่องนี้: {0}|وُجد في هذه الخانة: {0}|इस खाने में मिला: {0}|Ditemui di petak ini: {0}|Gevonden op dit vak: {0}|Hittat på rutan: {0}|Nalezeno na tomto poli: {0}|Ezen a mezőn találtad: {0}|Natagpuan sa kahong ito: {0}|Găsit în această căsuță: {0}',
    md_k_lm: '이름난 곳의 자취가 보인다.|Signs of a famous place.|名所の気配がある。|似有名胜的踪迹。|似有名勝的蹤跡。|Hay rastros de un lugar famoso.|Há sinais de um lugar famoso.|Spuren eines berühmten Ortes.|Des traces d’un lieu célèbre.|Следы знаменитого места.|Có dấu vết một danh lam.|Ada jejak tempat terkenal.|Ünlü bir yerin izleri var.|Ślady słynnego miejsca.|Tracce di un luogo famoso.|Сліди відомого місця.|มีร่องรอยของสถานที่ขึ้นชื่อ|آثار مكان مشهور.|किसी प्रसिद्ध स्थान के निशान दिखते हैं।|Ada kesan tempat terkenal.|Sporen van een beroemde plek.|Spår av en berömd plats.|Stopy slavného místa.|Egy híres hely nyomai.|May bakas ng tanyag na pook.|Urme ale unui loc faimos.',
    md_k_fruit: '잘 익은 과일나무 냄새가 난다.|The scent of ripe fruit trees.|熟した果樹の香りがする。|闻到成熟果树的香气。|聞到成熟果樹的香氣。|Huele a frutales maduros.|Cheiro de árvores com fruta madura.|Duft reifer Obstbäume.|Une odeur d’arbres fruitiers mûrs.|Пахнет спелыми плодовыми деревьями.|Thoang mùi cây trái chín.|Tercium aroma pohon buah matang.|Olgun meyve ağaçlarının kokusu var.|Czuć dojrzałe drzewa owocowe.|Profumo di alberi da frutto maturi.|Пахне стиглими плодовими деревами.|ได้กลิ่นไม้ผลสุก|رائحة أشجار مثمرة ناضجة.|पके फलों के पेड़ों की महक आती है।|Bau pokok buah yang masak.|De geur van rijpe fruitbomen.|Doften av mogna fruktträd.|Voní zralé ovocné stromy.|Érett gyümölcsfák illata.|Amoy ng hinog na punong prutas.|Miros de pomi cu fructe coapte.',
    md_k_plant: '보기 드문 풀꽃이 눈에 띈다.|Rare plants catch your eye.|珍しい草花が目に留まる。|有罕见的花草映入眼帘。|有罕見的花草映入眼簾。|Ves plantas poco comunes.|Plantas raras chamam a atenção.|Seltene Pflanzen fallen auf.|Des plantes rares attirent l’œil.|Заметны редкие растения.|Có loài cây cỏ hiếm.|Tampak tumbuhan langka.|Nadir bitkiler göze çarpıyor.|Widać rzadkie rośliny.|Si notano piante rare.|Помітні рідкісні рослини.|เห็นพืชหายาก|نباتات نادرة تلفت النظر.|दुर्लभ पौधे नज़र आते हैं।|Tumbuhan jarang kelihatan.|Zeldzame planten vallen op.|Sällsynta växter syns.|Všimneš si vzácných rostlin.|Ritka növények tűnnek fel.|May bihirang halaman.|Se văd plante rare.',
    md_k_animal: '짐승의 발자국이 남아 있다.|Animal tracks are here.|獣の足跡が残っている。|留有野兽的足迹。|留有野獸的足跡。|Hay huellas de animales.|Há pegadas de animais.|Hier sind Tierspuren.|Des traces d’animaux.|Здесь звериные следы.|Có dấu chân thú.|Ada jejak hewan.|Hayvan izleri var.|Są tu tropy zwierząt.|Ci sono tracce di animali.|Тут звірині сліди.|มีรอยเท้าสัตว์|توجد آثار حيوانات.|जानवरों के पदचिह्न हैं।|Ada jejak haiwan.|Er zijn dierensporen.|Här finns djurspår.|Jsou tu stopy zvířat.|Állatnyomok vannak itt.|May bakas ng hayop.|Sunt urme de animale.',
    md_hint: '이 칸이나 둘레 칸으로 옮겨 가거나 「지역 탐사」를 하면 찾을 수도 있다.|Move onto this cell or next to it, or survey here, and you may find it.|このマスか周りのマスへ移るか、「地域調査」をすれば見つかるかもしれない。|移到此格或周边格，或进行「地区勘察」，也许就能找到。|移到此格或周邊格，或進行「地區勘察」，也許就能找到。|Muévete a esta casilla o a una vecina, o explora la zona, y quizá lo encuentres.|Vá para esta casa ou uma vizinha, ou explore a área, e talvez encontre.|Zieh auf dieses oder ein Nachbarfeld oder erkunde die Gegend, dann findest du es vielleicht.|Va sur cette case ou une voisine, ou explore la zone : tu pourrais le trouver.|Перейди на эту или соседнюю клетку или обследуй местность — может, найдёшь.|Đi tới ô này hoặc ô bên cạnh, hay khảo sát vùng, có thể sẽ tìm thấy.|Pindah ke petak ini atau sebelahnya, atau survei wilayah, mungkin kau menemukannya.|Bu kareye ya da yanındakine geç veya bölgeyi araştır; belki bulursun.|Przejdź na to pole lub obok albo zbadaj okolicę, a może to znajdziesz.|Spostati su questa casella o accanto, oppure esplora la zona: potresti trovarlo.|Перейди на цю чи сусідню клітинку або обстеж місцевість — може, знайдеш.|ย้ายไปช่องนี้หรือช่องข้าง ๆ หรือสำรวจพื้นที่ อาจจะพบ|انتقل إلى هذه الخانة أو المجاورة لها، أو استكشف المنطقة، فقد تجده.|इस खाने या पास वाले खाने पर जाएँ, या क्षेत्र का सर्वेक्षण करें — शायद मिल जाए।|Pergi ke petak ini atau sebelahnya, atau tinjau kawasan, mungkin akan ditemui.|Ga naar dit vak of een buurvak, of verken het gebied, en misschien vind je het.|Gå till rutan eller en granne, eller undersök området, så kanske du hittar det.|Přesuň se na toto nebo sousední pole, nebo prozkoumej okolí, a možná to najdeš.|Lépj erre vagy a szomszéd mezőre, vagy kutasd át a vidéket, és talán megtalálod.|Lumipat sa kahong ito o katabi, o suriin ang lugar, at baka matagpuan mo.|Mergi pe această căsuță sau alături, ori cercetează zona, și poate îl găsești.'
  });

  const hasG = () => typeof G !== 'undefined' && G && G.p;
  const EX = () => window.EX1124;
  const ready = () => {
    try { if (typeof HEX === 'undefined') return false; if (!HEX && typeof buildHex === 'function' && hasG() && G.cities) buildHex(); return !!HEX; } catch (e) { return false; }
  };
  const deg = (a1, o1, a2, o2) => Math.hypot(a2 - a1, (o2 - o1) * Math.cos(a1 * Math.PI / 180));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let SPI = null;
  const spRow = sid => { if (!SPI) { SPI = {}; try { for (const x of (window.Species1124 && Species1124.list()) || []) SPI[x[0]] = x; } catch (e) { } } return SPI[sid]; };
  const kindOf = it => it.k === 'lm' ? 'lm' : FRUIT.has(it.sid) ? 'fruit' : it.plant ? 'plant' : 'animal';
  const sciG = id => { try { const a = typeof profById === 'function' && profById(id), b = typeof profById === 'function' && profById('chem'); return !!(a && b && a.g && a.id === id && a.g === b.g); } catch (e) { return false; } };   // 과학자 줄(ccfocus: 「학자(과학자 줄 직업)」) — 언어판마다 g 글이 달라도 chem 과 같은 줄이면 학자
  const profKind = () => { const p = hasG() ? G.p.prof : ''; return TUNE.HUNTER.includes(p) ? 'hunter' : (TUNE.SCHOLAR.includes(p) || sciG(p)) ? 'scholar' : ''; };
  const sees = (pk, kind) => pk === 'scholar' ? kind !== 'animal' : pk === 'hunter' ? kind === 'animal' : false;
  function alive(it) {
    try {
      if (!EX().avail(it) || EX().found(it)) return false;
      if (it.k === 'sp') { const x = spRow(it.sid); if (x && x[6] && (G.y < x[6][0] || G.y > x[6][1])) return false; }
      return true;
    } catch (e) { return false; }
  }
  const CELL = new Map();   // 항목 → 칸 (명소 = 좌표 칸, 생물 = 사는 곳 가운데 칸). HEX 가 바뀌면 비운다
  let CELL_HEX = null;
  function itemCell(it) {
    if (CELL_HEX !== HEX) { CELL.clear(); CELL_HEX = HEX; }
    let j = CELL.get(it.id); if (j !== undefined) return j;
    try { const [c, r] = hexAt(wx(it.lon), wy(it.lat)); j = hexIdx(c, r); } catch (e) { j = -1; }
    CELL.set(it.id, j); return j;
  }
  const cellLL = j => { const [x, y] = hexXY(j); const [lon, lat] = xyToLonLat(x, y); return { lat, lon }; };
  const ring = j => { const c = j % HEX.cols, r = (j / HEX.cols) | 0, out = [j]; for (let k = 0; k < 6; k++) { const jj = hexIdx(...hexNb(c, r, k)); if (jj >= 0) out.push(jj); } return out; };
  const curCell = () => { try { if (!hasG() || !ready()) return -1; if (typeof hereCell === 'function') return hereCell(); const c = G.cities[G.p.city]; return c ? hexIdx(...cityHex(c)) : -1; } catch (e) { return -1; } };
  // 12/11 지도발견5: 생물 사는 곳(바다·해안·강·산·들)과 칸 지형 · 드문 종(나그네·길 잃은 새·외래종)은 확률 × RARE_MUL
  const HB = () => window.SPHAB1211;
  const habOK = (it, j) => it.k !== 'sp' || !HB() || HB().cellOK(it.sid, j);
  const rareSkip = it => !!(it && it.k === 'sp' && HB() && HB().isRare(it.sid) && Math.random() >= HB().RARE_MUL);
  const ST = () => { const s = EX().state(); if (!s.mapc || typeof s.mapc !== 'object' || Array.isArray(s.mapc)) s.mapc = {}; return s; };
  function nameOf(it) {
    try {
      if (it.k === 'sp') return (window.Species1124 && Species1124.name(it.sid)) || it.sid;
      const t18 = window.I18N1123 && I18N1123.lm && I18N1123.lm[it.id]; if (t18 && t18[0]) return t18[0];
      const v = String(it.raw ? it.raw[1] : it.id).split('|'); return (window.M23.LG === 'ko' ? v[0] : v[1]) || v[0];
    } catch (e) { return it.id; }
  }

  /* ---------- 칸 굴리기: 갈래(명소 · 과일나무 · 생물)마다 한 번, 붙으면 못 찾은 것 하나 ---------- */
  function candidates(j) {
    const cells = ring(j).map(jj => Object.assign({ j: jj, land: !!HEX.land[jj] }, cellLL(jj)));
    const set = new Set(cells.map(o => o.j)), out = { lm: [], fruit: [], sp: [] };
    for (const it of EX().items()) {
      if (!alive(it)) continue; const kind = kindOf(it);
      if (kind === 'lm') { if (set.has(itemCell(it))) out.lm.push(it); continue; }
      const rad = +it.rad || 0.5;
      if (!cells.some(o => (kind === 'animal' || o.land) && habOK(it, o.j) && deg(o.lat, o.lon, it.lat, it.lon) <= rad)) continue;   // 12/11 지도발견5: 칸 지형이 사는 곳(species_hab1211)과 맞을 때만
      (kind === 'fruit' ? out.fruit : out.sp).push(it);
    }
    return out;
  }
  function roll(j, survey) {
    if (!hasG() || !ready() || !(j >= 0)) return [];
    const s = ST(), mk = G.y * 12 + G.m;
    for (const k of Object.keys(s.mapc)) if (s.mapc[k] !== mk) delete s.mapc[k];   // 지난달 것은 쓸모없다(저장이 커지지 않게)
    if (!survey && s.mapc[j] === mk) return [];                                       // 같은 칸은 한 달에 한 번(탐사는 따로)
    s.mapc[j] = mk;
    const C = candidates(j), pk = profKind(), mul = (pk ? TUNE.PROF_MUL : 1) * (survey ? TUNE.SURVEY_MUL : 1);
    const hit = p => TUNE.FORCE || Math.random() < Math.min(TUNE.P_CAP, p * mul);
    const got = [];
    if (C.lm.length && hit(TUNE.P_LM)) { const here = C.lm.filter(it => itemCell(it) === j); got.push(pick(here.length ? here : C.lm)); }
    if (C.fruit.length && hit(TUNE.P_FRUIT)) { const fr = pick(C.fruit); if (!rareSkip(fr)) got.push(fr); }
    if (C.sp.length && hit(TUNE.P_SP)) { const pref = C.sp.filter(it => pk === 'hunter' ? !it.plant : pk === 'scholar' ? !!it.plant : false); const sp = pick(pref.length ? pref : C.sp); if (!rareSkip(sp)) got.push(sp); }
    const ok = [];
    for (const it of got) { try { if (EX().discover(it.id, 'map')) ok.push(it); } catch (e) { console.error('[mapdisc1211]', e); } }
    if (ok.length > 1) { try { toast(L('md_found', ok.map(nameOf).join(', ')), 4500); } catch (e) { } }
    if (ok.length) MK.sig = '';
    return ok.map(it => it.id);
  }

  /* ---------- 칸이 바뀔 때 ---------- */
  let lastCell = null, lastG = null;
  window.M23.after.push(() => {
    if (!hasG()) return;
    const j = curCell(); if (j < 0) return;
    if (lastG !== G) { lastG = G; lastCell = j; return; }   // 새 게임·불러오기 직후 첫 칸은 굴리지 않는다
    if (j === lastCell) return;
    lastCell = j;
    try { roll(j, false); } catch (e) { console.error('[mapdisc1211] arrive', e); }
  });
  // 「지역 탐사」(explore.js survey)를 마치면 그 칸을 한 번 더
  if (typeof survey === 'function' && window.M23.wrap) window.M23.wrap('survey', f => async function (j) {
    const d0 = hasG() ? G.p.days : null;
    const r = await f.apply(this, arguments);
    try { if (hasG() && G.p.days !== d0 && j === curCell()) roll(j, true); } catch (e) { console.error('[mapdisc1211] survey', e); }
    return r;
  });

  /* ---------- 반짝임 (학자 · 사냥꾼만, 지금 칸 + 둘레 6칸) ---------- */
  const MK = { sig: '', list: [], fv: null };
  function icons() {
    const pk = profKind(); if (!pk || !hasG() || !ready()) return [];
    const here = curCell(); if (here < 0) return [];
    const fv = (typeof FOG !== 'undefined' && FOG && FOG.vis) ? FOG.vis : null;   // 안개(fog2.js)에 덮인 칸에는 표시하지 않는다
    const s = EX().state(); const sig = [here, pk, G.y, G.m, Object.keys(s.d || {}).length].join('|');
    if (MK.sig === sig && MK.fv === fv) return MK.list;
    const R = new Set(ring(here)), by = new Map();
    for (const it of EX().items()) {
      const kind = kindOf(it); if (!sees(pk, kind)) continue;
      const ic = itemCell(it); if (!R.has(ic) || (fv && !fv[ic]) || !habOK(it, ic) || !alive(it)) continue;
      if (!by.has(ic)) by.set(ic, { j: ic, kinds: new Set() }); by.get(ic).kinds.add(kind);
    }
    MK.sig = sig; MK.fv = fv; MK.list = [...by.values()];
    return MK.list;
  }
  const iconXY = j => { const [x, y] = hexXY(j); return [x + HX.R * 0.5, y - HX.R * 0.52]; };   // 칸 오른쪽 위 모서리 안쪽
  const showIcons = () => { try { return typeof CAM !== 'undefined' && HX.R * CAM.z >= TUNE.ICON_MIN_SCR; } catch (e) { return false; } };
  function sparkle(g, x, y, s, a) {   // 네 갈래 반짝임: 빛무리 + 별 + 가운데 점 (이모지 아님)
    const gr = g.createRadialGradient(x, y, 0, x, y, s * 1.6);
    gr.addColorStop(0, 'rgba(255,244,190,' + (a * 0.55).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,244,190,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * 1.6, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(255,236,150,' + a.toFixed(3) + ')'; g.beginPath();
    for (let i = 0; i < 4; i++) { const t0 = i * Math.PI / 2, t1 = t0 + Math.PI / 4; g.lineTo(x + Math.cos(t0) * s, y + Math.sin(t0) * s); g.lineTo(x + Math.cos(t1) * s * 0.28, y + Math.sin(t1) * s * 0.28); }
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,' + Math.min(1, a + 0.15).toFixed(3) + ')'; g.beginPath(); g.arc(x, y, s * 0.16, 0, 6.283); g.fill();
  }
  if (typeof drawMap === 'function' && window.M23.wrap) window.M23.wrap('drawMap', f => function (cv) {
    const r0 = f.apply(this, arguments);
    try {
      if (typeof UI !== 'undefined' && UI.mode !== 'map') return r0;
      if (!showIcons()) return r0;
      const ms = icons(); if (!ms.length) return r0;
      const g = cv.getContext('2d'), W = cv.width, H = cv.height, dpr = cv._dpr || 1, z = CAM.z * dpr; g.save();
      g.setTransform(z, 0, 0, z, W / 2 - CAM.x * z, H / 2 - CAM.y * z);
      const k = 1 / CAM.z, t = (typeof performance !== 'undefined' ? performance.now() : 0) / 520;
      const s = TUNE.ICON_PX * k;   // 화면에서 늘 같은 크기(작게)
      for (const m of ms) { const [x, y] = iconXY(m.j); sparkle(g, x, y, s * (0.9 + 0.12 * Math.sin(t * 1.3 + m.j)), 0.55 + 0.2 * Math.sin(t + m.j * 0.7)); }
      g.restore();
    } catch (e) { if (!window.__md1211err) { window.__md1211err = 1; console.error('[mapdisc1211 map]', e); } }
    return r0;
  });
  // 반짝임을 누르면 정중앙 창(say; msgcenter1126 이 가운데로)
  function popup(j) {
    const m = icons().find(o => o.j === j); if (!m) return false;
    const lines = ['lm', 'fruit', 'plant', 'animal'].filter(k => m.kinds.has(k)).map(k => L('md_k_' + k));
    const txt = L('md_here') + '. ' + lines.join(' ') + ' ' + L('md_hint');
    try { if (typeof say === 'function') say(txt); else toast(txt, 5000); } catch (e) { console.error('[mapdisc1211 popup]', e); }
    return true;
  }
  function hitIcon(cv, sx, sy) {
    if (!showIcons() || typeof screenToWorld !== 'function') return null;
    const [wx0, wy0] = screenToWorld(cv, sx, sy), rr = TUNE.HIT_PX / CAM.z; let best = null, bd = rr;
    for (const m of icons()) { const [x, y] = iconXY(m.j), d = Math.hypot(x - wx0, y - wy0); if (d < bd) { bd = d; best = m; } }
    return best;
  }
  function bindMap() {
    const cv = document.getElementById('view'); if (!cv || cv.__md1211) return !!cv; cv.__md1211 = 1; let dn = null;
    cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }, true);
    cv.addEventListener('pointerup', e => {
      try {
        if (!hasG() || typeof UI === 'undefined' || UI.mode !== 'map' || UI.busy || UI.foundMode || !dn) return; if (Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return;
        const rc = cv.getBoundingClientRect(), m = hitIcon(cv, e.clientX - rc.left, e.clientY - rc.top); if (!m) return;
        e.stopImmediatePropagation(); e.preventDefault(); popup(m.j);
      } catch (er) { console.error('[mapdisc1211]', er); }
    }, true);
    return true;
  }
  { let n = 0; const iv = setInterval(() => { if (bindMap() || ++n > 120) clearInterval(iv); }, 500); }

  // 칸 창: 둘레에 못 찾은 것 수 (학자 · 사냥꾼만)
  function countAround(j) {
    const pk = profKind(), n = { sp: 0, fruit: 0, lm: 0 }; if (!pk || !ready() || j < 0) return n;
    const set = new Set(ring(j));
    for (const it of EX().items()) {
      const kind = kindOf(it); if (!sees(pk, kind) || !set.has(itemCell(it)) || !habOK(it, itemCell(it)) || !alive(it)) continue;
      if (kind === 'lm') n.lm++; else if (kind === 'fruit') n.fruit++; else n.sp++;
    }
    return n;
  }
  if (typeof tileWin === 'function' && window.M23.wrap) window.M23.wrap('tileWin', f => function (j) {
    const r = f.apply(this, arguments);
    try {
      const n = countAround(j); if (!(n.sp + n.fruit + n.lm)) return r;
      const body = document.querySelector('#win .win-body'); if (!body || body.querySelector('.md1211')) return r;
      const p = document.createElement('p'); p.className = 'note md1211'; p.style.cssText = 'color:#8a5a10;font-weight:700';
      p.textContent = L('md_tile', n.sp, n.fruit, n.lm); const sub = body.querySelector('.sub'); if (sub) sub.after(p); else body.prepend(p);
    } catch (e) { console.error('[mapdisc1211 tile]', e); }
    return r;
  });

  window.MapDisc1211 = { TUNE, FRUIT, roll, icons, iconXY, popup, candidates, countAround, kindOf, profKind, curCell, itemCell };
})();
