/* ==== polar1207.js (12/07 설계2b · 아이디어 대기열 가-3): 북극권 도시 — 세계 도시(WCITIES) 체계에 14곳 추가 (18개 언어)
   - 이누이트·사미 마을(처음부터), 유럽 식민 거점(세운 해 f 이후에야 보임), 탐험 기지(1894 플로라 곶), 광산 도시(1906 롱위에아르뷔엔).
   - 주인 연표 o 는 그 시대 실제 지배를 따른다(예: 누크는 1728 덴마크령). 없는 나라(덴마크·노르웨이·캐나다·이누이트·사미)는 WN 에 더한다.
   - 남극: 세계 지도 격자가 위도 80°N~-58.6°S 까지라 남극 기지는 지도에 놓을 수 없다 → 지도 범위 확장이 필요(결정 필요, 이 파일은 북극권만).
   - 체험판은 제외(시대·범위). 수치(인구 pop, 물산)는 아래 표 한 곳 // 결정 대기(밸런스: 마스터봇). */
(function () {
  'use strict';
  if (window.__POLAR1207 || window.M23_IS_DEMO) return; window.__POLAR1207 = true;
  if (typeof WCITIES === 'undefined' || typeof WN === 'undefined' || typeof WRG === 'undefined') return;

  /* 언어 순서: ko,en,ja,zh-CN,zh-TW,es,pt,de,fr,ru,vi,id,tr,pl,it,uk,th,ar */
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const LG = ((window.LANG || document.documentElement.lang || 'ko') + '').replace('_', '-');
  const IDX = Math.max(0, LANGS.indexOf(LG) >= 0 ? LANGS.indexOf(LG) : LANGS.indexOf(LG.split('-')[0]));
  // 이름 줄임말: 라틴 글자 언어(en·es·pt·de·fr·vi·id·tr·pl·it)는 같은 이름 하나를 쓴다 → 9칸 [ko,en(라틴),ja,zh-CN,zh-TW,ru,uk,th,ar]
  const pick9 = a => { const i = IDX; const m = [0, 1, 2, 3, 4, 1, 1, 1, 1, 5, 1, 1, 1, 1, 1, 6, 7, 8]; return a[m[i]] || a[1]; };
  const pickN = a => a[IDX] || a[1];   // 나라 이름은 18칸 전부

  const REGION = ['북극권', 'Arctic', '北極圏', '北极圈', '北極圈', 'Ártico', 'Ártico', 'Arktis', 'Arctique', 'Арктика', 'Bắc Cực', 'Arktik', 'Arktik', 'Arktyka', 'Artico', 'Арктика', 'อาร์กติก', 'القطب الشمالي'];
  WRG.arctic = pickN(REGION);

  // 없는 나라만 더한다
  const NATS = {
    den: [['덴마크', 'Denmark', 'デンマーク', '丹麦', '丹麥', 'Dinamarca', 'Dinamarca', 'Dänemark', 'Danemark', 'Дания', 'Đan Mạch', 'Denmark', 'Danimarka', 'Dania', 'Danimarca', 'Данія', 'เดนมาร์ก', 'الدنمارك'], '#c8453a'],
    nor: [['노르웨이', 'Norway', 'ノルウェー', '挪威', '挪威', 'Noruega', 'Noruega', 'Norwegen', 'Norvège', 'Норвегия', 'Na Uy', 'Norwegia', 'Norveç', 'Norwegia', 'Norvegia', 'Норвегія', 'นอร์เวย์', 'النرويج'], '#3a5fa8'],
    can: [['캐나다', 'Canada', 'カナダ', '加拿大', '加拿大', 'Canadá', 'Canadá', 'Kanada', 'Canada', 'Канада', 'Canada', 'Kanada', 'Kanada', 'Kanada', 'Canada', 'Канада', 'แคนาดา', 'كندا'], '#b83a3a'],
    inu: [['이누이트', 'Inuit', 'イヌイット', '因纽特人', '因紐特人', 'Inuit', 'Inuit', 'Inuit', 'Inuit', 'Инуиты', 'Inuit', 'Inuit', 'İnuitler', 'Inuici', 'Inuit', 'Інуїти', 'อินูอิต', 'الإنويت'], '#6aa0b0'],
    sam: [['사미', 'Sámi', 'サーミ', '萨米人', '薩米人', 'Sami', 'Sami', 'Samen', 'Samis', 'Саамы', 'Sami', 'Sami', 'Sami', 'Saamowie', 'Sami', 'Саами', 'ซามิ', 'الصامي'], '#a07a4a']
  };
  for (const k of Object.keys(NATS)) if (!WN[k]) { const nm = pickN(NATS[k][0]); WN[k] = { n: () => nm, c: NATS[k][1] }; }

  /* 도시: [id, 이름 9칸, 경도, 위도, 인구, 세운 해(0=처음부터), 항구, 주인연표, 물산, 수요] */
  const C = [
    ['nuuk', ['고트호프(누크)', 'Nuuk (Godthåb)', 'ヌーク', '努克', '努克', 'Нуук', 'Нуук', 'นุก', 'نوك'], -51.72, 64.18, 2, 0, 1, [[0, 'inu'], [1728, 'den']], ['모피', '건어물'], ['철', '소금']],
    ['ilulissat', ['일룰리삿', 'Ilulissat', 'イルリサット', '伊卢利萨特', '伊盧利薩特', 'Илулиссат', 'Ілулісат', 'อิลูลิสสัต', 'إيلوليسات'], -51.1, 69.22, 1, 0, 1, [[0, 'inu'], [1741, 'den']], ['건어물', '모피'], ['철', '쌀']],
    ['thule', ['툴레(카낙)', 'Thule (Qaanaaq)', 'トゥーレ', '图勒', '圖勒', 'Туле', 'Туле', 'ทูเล', 'ثولي'], -69.23, 77.47, 1, 1910, 0, [[0, 'den']], ['모피'], ['철', '소금']],
    ['reykjavik', ['레이캬비크', 'Reykjavík', 'レイキャビク', '雷克雅未克', '雷克雅維克', 'Рейкьявик', 'Рейк\u2019явік', 'เรคยาวิก', 'ريكيافيك'], -21.94, 64.15, 3, 1786, 1, [[0, 'den']], ['건어물', '모피'], ['목재', '철']],
    ['tromso', ['트롬쇠', 'Tromsø', 'トロムソ', '特罗姆瑟', '特羅姆瑟', 'Тромсё', 'Тромсе', 'ทรอมเซอ', 'ترومسو'], 18.96, 69.65, 2, 1794, 1, [[0, 'den'], [1814, 'swe'], [1905, 'nor']], ['건어물', '모피'], ['철', '쌀']],
    ['hammerfest', ['함메르페스트', 'Hammerfest', 'ハンメルフェスト', '哈默菲斯特', '哈默菲斯特', 'Хаммерфест', 'Гаммерфест', 'ฮัมเมอร์เฟสต์', 'هامرفست'], 23.68, 70.66, 1, 1789, 1, [[0, 'den'], [1814, 'swe'], [1905, 'nor']], ['건어물'], ['철', '쌀']],
    ['karasjok', ['카라쇼크(사미 마을)', 'Karasjok (Sámi)', 'カラショーク', '卡拉斯约克', '卡拉斯約克', 'Карасйок', 'Карасйок', 'คารัสยก', 'كاراشيوك'], 25.5, 69.47, 1, 0, 0, [[0, 'sam']], ['모피', '고기'], ['소금', '철']],
    ['utqiagvik', ['우트키아그비크(배로)', 'Utqiaġvik (Barrow)', 'ウトキアグヴィク', '乌特恰维克', '烏特恰維克', 'Уткиагвик', 'Утчагвік', 'อุตเกียวิก', 'أوتكياغفيك'], -156.79, 71.29, 1, 0, 1, [[0, 'inu'], [1867, 'usa']], ['모피', '고기'], ['철', '담배']],
    ['tuktoyaktuk', ['툭토야툭', 'Tuktoyaktuk', 'トゥクトヤクトゥク', '图克托亚图克', '圖克托亞圖克', 'Туктояктук', 'Туктояктук', 'ตุกโตยักตุก', 'توكتوياكتوك'], -133.03, 69.45, 1, 0, 1, [[0, 'inu'], [1870, 'can']], ['모피', '건어물'], ['철', '담배']],
    ['igloolik', ['이글루릭', 'Igloolik', 'イグルーリク', '伊格卢利克', '伊格盧利克', 'Иглулик', 'Іглулік', 'อิกลูลิก', 'إيغلوليك'], -81.8, 69.38, 1, 0, 1, [[0, 'inu'], [1880, 'can']], ['고기', '모피'], ['철', '소금']],
    ['longyearbyen', ['롱위에아르뷔엔(탄광 도시)', 'Longyearbyen', 'ロングイェールビーン', '朗伊尔城', '朗伊爾城', 'Лонгйир', 'Лонгйїр', 'ลองเยียร์เบียน', 'لونغييربين'], 15.65, 78.22, 1, 1906, 1, [[0, 'kar'], [1920, 'nor']], ['철', '구리'], ['쌀', '고기']],
    ['verkhoyansk', ['베르호얀스크', 'Verkhoyansk', 'ベルホヤンスク', '上扬斯克', '上揚斯克', 'Верхоянск', 'Верхоянськ', 'เวียร์โฮยานสก์', 'فيرخويانسك'], 133.4, 67.55, 1, 1638, 0, [[0, 'rus']], ['모피', '고기'], ['쌀', '면포']],
    ['capeflora', ['플로라 곶 탐험 기지', 'Cape Flora Expedition Base', 'フローラ岬探検基地', '弗洛拉角考察站', '弗洛拉角考察站', 'База на мысе Флора', 'База на мисі Флора', 'ฐานสำรวจแหลมฟลอรา', 'قاعدة رأس فلورا'], 50.1, 79.95, 1, 1894, 1, [[0, 'kar']], ['고기'], ['철', '쌀']],
    ['anadyr', ['아나디리', 'Anadyr', 'アナディリ', '阿纳德尔', '阿納德爾', 'Анадырь', 'Анадир', 'อานาดีร์', 'أنادير'], 177.5, 64.73, 1, 1889, 1, [[0, 'kar'], [1889, 'rus']], ['모피', '고기'], ['철', '쌀']]
  ];
  const have = (typeof WC !== 'undefined' && WC) ? WC : null;
  for (const r of C) {
    if (have ? have[r[0]] : WCITIES.some(x => x.id === r[0])) continue;
    const c = { id: r[0], n: pick9(r[1]), lon: r[2], lat: r[3], pop: r[4], rg: 'arctic', o: r[7], g: r[8].filter(x => typeof GOODS === 'undefined' || GOODS[x]), dm: r[9].filter(x => typeof GOODS === 'undefined' || GOODS[x]) };
    if (r[5]) c.f = r[5];
    if (r[6]) c.port = 1;
    WCITIES.push(c); if (have) have[c.id] = c;
  }
  /* 제미나이 검토 R-04(12/08): 북극권은 WX_RG(탐험부대 파견 지역)에 없어 안개가 영구히 안 걷히고 탐험 승리가 불가능했다.
     북쪽 이웃 지역(러시아·유럽·북아메리카) 중 하나라도 열리면 북극권도 열린다 */
  try { if (typeof rgExplored === 'function' && !rgExplored.__polar1207) { const _rx = rgExplored; const w = function (rg) { if (_rx.apply(this, arguments)) return true; return rg === 'arctic' && (_rx('russia') || _rx('europe') || _rx('namerica')); }; w.__polar1207 = true; rgExplored = w; try { window.rgExplored = w; } catch (e) { } } } catch (e) { }
  window.Polar1207 = { count: C.length };
})();
