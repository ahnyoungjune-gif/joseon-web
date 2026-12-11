/* ==== antarctic1207.js (12/07 설계2b · 아이디어 대기열 가-3 남극 · 감시 결정): 남극 원정 목적지 5곳 (18개 언어)
   - 세계 지도 격자는 위도 -58.6°S 까지라 남극을 그대로 놓을 수 없다(지도 범위는 넓히지 않기로 결정). 그래서
     각 기지·탐험지를 지도 맨 아래 줄(위도 -58.2°)에 경도대로 늘어놓은 「남극 원정」 아이콘으로 둔다. 이름에 「남극 대륙 →」를 붙인다.
   - 실제 좌표는 c.rlat·c.rlon 에 그대로 저장한다(항해 거리는 실제 좌표로 계산).
   - 가는 법: 해상 원정. 증기선(shipLevel 2) + 「쇄빙선」 연구 또는 대형 철갑선 — 없으면 안내 창만 뜨고 떠날 수 없다.
   - 시대: 세운 해 f 이후에만 보인다(벨기카호 1897 이후 · 첫 기지 1899).
   - 기존 코드는 고치지 않고 voyageDays·wcWin 을 감싼다. 체험판은 제외(시대·범위). 수치는 아래 상수 // 결정 대기(밸런스: 마스터봇). */
(function () {
  'use strict';
  if (window.__ANTARCTIC1207 || window.M23_IS_DEMO) return; window.__ANTARCTIC1207 = true;
  if (typeof WCITIES === 'undefined' || typeof WRG === 'undefined' || typeof wcWin !== 'function') return;
  /* ---- 상수 ---- */
  const EDGE_LAT = -58.2;        // 지도에 보이는 줄(격자 맨 아래 -58.56 바로 위)
  const VOYAGE_MULT = 1.4;       // 빙해라 항해일 가중
  const NEED_TECH = 'sea_icebrk';// 쇄빙선 연구 id (tech1207b.js)
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const LG = ((window.LANG || document.documentElement.lang || 'ko') + '').replace('_', '-');
  const IDX = Math.max(0, LANGS.indexOf(LG) >= 0 ? LANGS.indexOf(LG) : LANGS.indexOf(LG.split('-')[0]));
  const pickN = a => a[IDX] || a[1];
  const M9 = [0, 1, 2, 3, 4, 1, 1, 1, 1, 5, 1, 1, 1, 1, 1, 6, 7, 8];   // 9칸 이름 → 18개 언어 (라틴 글자 언어는 같은 이름)
  const pick9 = a => a[M9[IDX]] || a[1];

  const REGION = ['남극권', 'Antarctica', '南極圏', '南极圈', '南極圈', 'Antártida', 'Antártida', 'Antarktis', 'Antarctique', 'Антарктика', 'Nam Cực', 'Antartika', 'Antarktika', 'Antarktyda', 'Antartide', 'Антарктида', 'แอนตาร์กติกา', 'القارة القطبية الجنوبية'];
  const ARROW = ['남극 대륙 →', 'Antarctica →', '南極大陸 →', '南极大陆 →', '南極大陸 →', 'Antártida →', 'Antártida →', 'Antarktis →', 'Antarctique →', 'Антарктида →', 'Nam Cực →', 'Antartika →', 'Antarktika →', 'Antarktyda →', 'Antartide →', 'Антарктида →', 'แอนตาร์กติกา →', 'القارة القطبية الجنوبية ←'];
  const NEED = ['남극 원정에는 증기선과 「쇄빙선」 연구(또는 대형 철갑선)가 필요하다. 얼음 바다는 나무배로 건너지 못한다.', 'An Antarctic expedition needs a steamship plus the Icebreaker tech (or a large ironclad). Wooden ships cannot cross the ice.', '南極遠征には蒸気船と「砕氷船」の研究(または大型装甲艦)が必要だ。木造船では氷の海を渡れない。', '南极远征需要蒸汽船并研究“破冰船”(或大型铁甲舰)。木船无法渡过冰海。', '南極遠征需要蒸汽船並研究「破冰船」(或大型鐵甲艦)。木船無法渡過冰海。', 'Una expedición antártica requiere un barco de vapor y la tecnología de rompehielos (o un gran acorazado). Los barcos de madera no cruzan el hielo.', 'Uma expedição antártica exige um navio a vapor e a tecnologia de quebra-gelo (ou um grande encouraçado). Navios de madeira não cruzam o gelo.', 'Eine Antarktis-Expedition braucht einen Dampfer und die Eisbrecher-Technik (oder ein großes Panzerschiff). Holzschiffe kommen nicht durchs Eis.', 'Une expédition antarctique exige un vapeur et la technologie de brise-glace (ou un grand cuirassé). Les navires en bois ne traversent pas la glace.', 'Для антарктической экспедиции нужны пароход и технология «ледокол» (или крупный броненосец). Деревянные корабли не пройдут сквозь лёд.', 'Cuộc thám hiểm Nam Cực cần tàu hơi nước và công nghệ tàu phá băng (hoặc thiết giáp hạm lớn). Tàu gỗ không vượt được băng.', 'Ekspedisi Antartika memerlukan kapal uap dan teknologi pemecah es (atau kapal lapis baja besar). Kapal kayu tak bisa menembus es.', 'Antarktika seferi için buharlı gemi ve buzkıran teknolojisi (veya büyük bir zırhlı) gerekir. Tahta gemiler buzu geçemez.', 'Wyprawa antarktyczna wymaga parowca i technologii lodołamacza (lub dużego pancernika). Drewniane statki nie przebiją lodu.', 'Una spedizione antartica richiede un piroscafo e la tecnologia rompighiaccio (o una grande corazzata). Le navi di legno non attraversano il ghiaccio.', 'Для антарктичної експедиції потрібні пароплав і технологія «криголам» (або великий броненосець). Дерев’яні кораблі не пройдуть крізь лід.', 'การสำรวจแอนตาร์กติกาต้องใช้เรือกลไฟและเทคโนโลยีเรือตัดน้ำแข็ง (หรือเรือรบหุ้มเกราะขนาดใหญ่) เรือไม้ข้ามน้ำแข็งไม่ได้', 'تتطلب رحلة القطب الجنوبي سفينة بخارية وتقنية كاسحة الجليد (أو درعًا حربيًا كبيرًا). السفن الخشبية لا تعبر الجليد.'];
  WRG.antarctic = pickN(REGION);

  /* [id, 이름 9칸(ko,en,ja,zh-CN,zh-TW,ru,uk,th,ar), 실제 경도, 실제 위도, 세운 해, 인구] */
  const D = [
    ['ant_adare', ['애들레어 곶 기지', 'Cape Adare Base', 'アデア岬基地', '阿代尔角基地', '阿代爾角基地', 'База на мысе Адэр', 'База на мисі Адер', 'ฐานแหลมอะแดร์', 'قاعدة رأس أدير'], 170.22, -71.3, 1899, 1],
    ['ant_discovery', ['디스커버리 오두막(맥머도 만)', 'Discovery Hut (McMurdo Sound)', 'ディスカバリー小屋(マクマード湾)', '发现号小屋(麦克默多湾)', '發現號小屋(麥克默多灣)', 'Хижина «Дискавери»', 'Хатина «Діскавері»', 'กระท่อมดิสคัฟเวอรี', 'كوخ ديسكفري'], 166.67, -77.85, 1902, 1],
    ['ant_snowhill', ['스노힐 섬 월동지', 'Snow Hill Island Hut', 'スノーヒル島越冬地', '雪丘岛越冬地', '雪丘島越冬地', 'Зимовье на острове Сноу-Хилл', 'Зимівля на острові Сноу-Гілл', 'ที่พักเกาะสโนว์ฮิลล์', 'كوخ جزيرة سنو هيل'], -57.0, -64.4, 1902, 1],
    ['ant_orcadas', ['오르카다스 기지(남오크니 제도)', 'Orcadas Base (South Orkney)', 'オルカダス基地', '奥尔卡达斯站', '奧爾卡達斯站', 'Станция Оркадас', 'Станція Оркадас', 'สถานีออร์กาดาส', 'محطة أوركاداس'], -44.7, -60.74, 1904, 1],
    ['ant_evans', ['에반스 곶 기지', 'Cape Evans Hut', 'エバンス岬小屋', '埃文斯角小屋', '埃文斯角小屋', 'Хижина на мысе Эванс', 'Хатина на мисі Еванс', 'กระท่อมแหลมอีแวนส์', 'كوخ رأس إيفانز'], 166.4, -77.63, 1911, 1]
  ];
  const arrow = pickN(ARROW);
  for (const r of D) {
    if (WCITIES.some(x => x.id === r[0])) continue;
    const c = { id: r[0], n: pick9(r[1]) + ' · ' + arrow, lon: r[2], lat: EDGE_LAT, rlon: r[2], rlat: r[3], pop: r[5], f: r[4], port: 1, rg: 'antarctic', o: [[0, 'nat']], g: ['모피'], dm: ['철', '고기'].filter(x => typeof GOODS === 'undefined' || GOODS[x]) };
    c.g = c.g.filter(x => typeof GOODS === 'undefined' || GOODS[x]);
    WCITIES.push(c); if (typeof WC !== 'undefined' && WC) WC[c.id] = c;
  }

  /* ---- 항해 거리는 실제 좌표로 (빙해 가중) ---- */
  if (typeof voyageDays === 'function') {
    const _vd = voyageDays;
    voyageDays = function (c) {
      if (c && c.rlat != null) return Math.round(_vd(Object.assign({}, c, { lat: c.rlat, lon: c.rlon })) * VOYAGE_MULT);
      return _vd.apply(this, arguments);
    };
  }
  /* ---- 조건: 증기선 + 쇄빙선 연구 또는 대형 철갑선 — 아니면 안내 창만 ---- */
  function canGo() {
    try {
      const p = G.p, F = typeof fleet === 'function' ? fleet() : {};
      const lv = typeof shipLevel === 'function' ? shipLevel() : 0;
      return lv === 2 && (p.techs.includes(NEED_TECH) || !!F.iron);
    } catch (e) { return false; }
  }
  const _w = wcWin;
  wcWin = function (c) {
    if (c && c.rg === 'antarctic' && !canGo()) {
      openWin('🧊 ' + c.n, '<p class="sub">' + WRG.antarctic + '</p><p>' + pickN(NEED) + '</p>');
      return;
    }
    return _w.apply(this, arguments);
  };
  /* 제미나이 검토 R-04(12/08): 남극도 WX_RG 에 없어 안개가 영구 잠금 — 쇄빙선 조건(canGo)을 갖추면 지역이 열린다 */
  try { if (typeof rgExplored === 'function' && !rgExplored.__ant1207) { const _rx = rgExplored; const w = function (rg) { if (_rx.apply(this, arguments)) return true; if (rg === 'antarctic') { try { return !!canGo(); } catch (e) { return false; } } return false; }; w.__ant1207 = true; rgExplored = w; try { window.rgExplored = w; } catch (e) { } } } catch (e) { }
  window.Antarctic1207 = { canGo, count: D.length };
})();
