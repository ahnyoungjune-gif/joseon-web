/* ==== weather1207.js (12/07 설계3, 아이디어 대기열 가-5): 위도·경도별 계절·날씨 (세계지도·도시 안 2D)
   기존 world2.js 의 날씨(WX·wxRoll·wxNow)는 한반도 한 가지 기후였다. 여기서는 도시의 위도·경도로 기후대를 가르고
   - 계절: 남반구는 6개월 뒤집기, 적도 근처는 우기/건기
   - 날씨: 기후대·달별 확률(도시·날짜로 정해져 같은 날 같은 도시는 늘 같음) — 한반도(monsoon-korea)는 기존 wxRoll 그대로
   - 보이기: 위 띠에 계절 이름, 비·눈·안개·모래폭풍 화면 덮개, 세계지도 고을 창에 그 고을의 오늘 날씨
   를 한다. 기존 코드는 고치지 않고 seasonIdx·wxRoll·wxNow·cityWin·refresh 를 감싼다. 저장 키 없음(날씨는 날짜·도시로 매번 계산).
   수치는 상수 한 곳 // 결정 대기(밸런스: 마스터봇). 글은 18개 언어. 체험판도 같은 파일을 game_XX 끝에 붙인다(IS_DEMO 는 구별 안 함). */
(function () {
  'use strict';
  if (window.__WX1207) return; window.__WX1207 = true;

  /* ---- 상수 ---- */
  const TROPIC_LAT = 15;            // |위도| 이하면 열대(우기/건기)
  const POLAR_LAT = 66, COLD_LAT = 55;
  const KOREA_BOX = { lat: [33, 43.5], lon: [124, 132] };  // 이 안은 기존 wxRoll(장마·태풍 한국 기후) 그대로
  const WET_NORTH = [5, 10];        // 북반구 열대 우기(달 범위)
  const TYPHOON_BOX = { lat: [5, 28], lon: [100, 165], months: [7, 10], p: 0.06 };
  const DESERT_BOXES = [            // [위도 최소, 최대, 경도 최소, 최대] 사막·건조대
    [15, 35, -17, 60], [-35, -20, 115, 145], [-30, -18, -72, -68], [24, 29, 69, 73], [36, 46, 55, 112], [31, 37, -118, -106], [-30, -17, 12, 25], [8, 16, 35, 52]];
  const MED_BOX = { lat: [30, 45], lon: [-10, 40] };       // 지중해성(여름 건조·겨울 비)
  const OVERLAY_MAX = 130;          // 비·눈 입자 수 상한
  const OVERLAY_MAX_MOBILE = 60;    // 12/09 설계15: 휴대폰(터치·좁은 화면) 상한
  const OVERLAY_FPS_MS = 50;        // 12/09 설계15: 25→20fps
  const IS_MOBILE = () => { try { return (window.matchMedia && matchMedia('(pointer:coarse)').matches) || innerWidth < 820; } catch (e) { return false; } };
  /* 12/09 설계15: 날씨 효과(가볍게) — 수확: 지난달 내 고을 날씨(5일 표본)로 농업 세금 몫 ± · 전투: 그날 날씨로 적 세기 × */
  const HV_BAD = { typhoon: 0.04, storm: 0.015, jang: 0.01, blizzard: 0.025, sandstorm: 0.03, heat: 0.02 };   // 표본 하루당 수확 손실(농업 몫 기준)
  const HV_MAX = 0.08, HV_GOOD_AUTUMN = 0.03, HV_GOOD_CLEAR_MIN = 4;
  const HV_DAYS = [3, 9, 15, 21, 27];
  const FIGHT_MUL = { blizzard: 1.10, sandstorm: 1.10, typhoon: 1.10, storm: 1.06, snow: 1.05, heat: 1.04, fog: 0.95 };
  const KEYS = ['clear', 'cloud', 'rain', 'storm', 'snow', 'blizzard', 'typhoon', 'jang', 'fog', 'heat', 'sandstorm'];

  /* ---- 글: 18개 언어 (계절 6 + 새 날씨 3) — [봄, 여름, 가을, 겨울, 우기, 건기, 안개, 폭염, 모래폭풍] ---- */
  const TXT = {
    ko: ['봄', '여름', '가을', '겨울', '우기', '건기', '안개', '폭염', '모래폭풍'],
    en: ['Spring', 'Summer', 'Autumn', 'Winter', 'Wet season', 'Dry season', 'Fog', 'Heat wave', 'Sandstorm'],
    ja: ['春', '夏', '秋', '冬', '雨季', '乾季', '霧', '猛暑', '砂嵐'],
    'zh-CN': ['春', '夏', '秋', '冬', '雨季', '旱季', '雾', '酷热', '沙尘暴'],
    'zh-TW': ['春', '夏', '秋', '冬', '雨季', '旱季', '霧', '酷熱', '沙塵暴'],
    ar: ['الربيع', 'الصيف', 'الخريف', 'الشتاء', 'موسم الأمطار', 'موسم الجفاف', 'ضباب', 'موجة حر', 'عاصفة رملية'],
    de: ['Frühling', 'Sommer', 'Herbst', 'Winter', 'Regenzeit', 'Trockenzeit', 'Nebel', 'Hitzewelle', 'Sandsturm'],
    es: ['Primavera', 'Verano', 'Otoño', 'Invierno', 'Temporada de lluvias', 'Temporada seca', 'Niebla', 'Ola de calor', 'Tormenta de arena'],
    fr: ['Printemps', 'Été', 'Automne', 'Hiver', 'Saison des pluies', 'Saison sèche', 'Brouillard', 'Canicule', 'Tempête de sable'],
    id: ['Musim semi', 'Musim panas', 'Musim gugur', 'Musim dingin', 'Musim hujan', 'Musim kemarau', 'Kabut', 'Gelombang panas', 'Badai pasir'],
    it: ['Primavera', 'Estate', 'Autunno', 'Inverno', 'Stagione delle piogge', 'Stagione secca', 'Nebbia', 'Ondata di caldo', 'Tempesta di sabbia'],
    pl: ['Wiosna', 'Lato', 'Jesień', 'Zima', 'Pora deszczowa', 'Pora sucha', 'Mgła', 'Upał', 'Burza piaskowa'],
    pt: ['Primavera', 'Verão', 'Outono', 'Inverno', 'Estação chuvosa', 'Estação seca', 'Névoa', 'Onda de calor', 'Tempestade de areia'],
    ru: ['Весна', 'Лето', 'Осень', 'Зима', 'Сезон дождей', 'Сухой сезон', 'Туман', 'Жара', 'Песчаная буря'],
    th: ['ฤดูใบไม้ผลิ', 'ฤดูร้อน', 'ฤดูใบไม้ร่วง', 'ฤดูหนาว', 'ฤดูฝน', 'ฤดูแล้ง', 'หมอก', 'คลื่นความร้อน', 'พายุทราย'],
    tr: ['İlkbahar', 'Yaz', 'Sonbahar', 'Kış', 'Yağmur mevsimi', 'Kurak mevsim', 'Sis', 'Sıcak hava dalgası', 'Kum fırtınası'],
    uk: ['Весна', 'Літо', 'Осінь', 'Зима', 'Сезон дощів', 'Сухий сезон', 'Туман', 'Спека', 'Піщана буря'],
    vi: ['Mùa xuân', 'Mùa hè', 'Mùa thu', 'Mùa đông', 'Mùa mưa', 'Mùa khô', 'Sương mù', 'Nắng nóng', 'Bão cát']
  };
  const tx = i => { const g = (window.LANG || 'ko'); const lg = TXT[g] ? g : 'en'; return TXT[lg][i]; };   // 한국어판은 LANG 이 비어 있음 → ko
  /* 새 날씨(WX 에 없는 것)를 WX 표에 넣는다. 이름은 언어를 따라간다 */
  function installWx() {
    try {
      if (typeof WX === 'undefined' || !WX) return;
      if (!WX.fog) WX.fog = { n: tx(6), ic: '🌫', land: 1.1, sea: 1.15 };
      if (!WX.heat) WX.heat = { n: tx(7), ic: '🔥', land: 1.15, sea: 1 };
      if (!WX.sandstorm) WX.sandstorm = { n: tx(8), ic: '🌪', land: 1.7, sea: 1.2 };
      WX.fog.n = tx(6); WX.heat.n = tx(7); WX.sandstorm.n = tx(8);
    } catch (e) {}
  }

  /* ---- 위치 → 기후대 ---- */
  const inBox = (la, lo, b) => la >= b[0] && la <= b[1] && lo >= b[2] && lo <= b[3];
  function climateOf(c) {
    const la = +c.lat, lo = +c.lon; if (!isFinite(la) || !isFinite(lo)) return 'temperate';
    const a = Math.abs(la);
    if (a >= POLAR_LAT) return 'polar';
    if (la >= KOREA_BOX.lat[0] && la <= KOREA_BOX.lat[1] && lo >= KOREA_BOX.lon[0] && lo <= KOREA_BOX.lon[1]) return 'korea';
    if (DESERT_BOXES.some(b => inBox(la, lo, b))) return 'desert';
    if (a <= TROPIC_LAT) return 'tropical';
    if (a >= COLD_LAT) return 'cold';
    if (lo >= 70 && lo <= 150 && la >= 8 && la <= 42) return 'monsoon';
    if (a >= 30 && a <= 45 && ((la > 0 && lo >= MED_BOX.lon[0] && lo <= MED_BOX.lon[1] && la >= MED_BOX.lat[0] && la <= MED_BOX.lat[1]) || (la < 0 && lo >= 110 && lo <= 120))) return 'med';
    return a >= 40 ? (lo > 20 || lo < -90 ? 'continental' : 'oceanic') : 'subtropical';
  }
  /* 남반구는 달을 6개월 뒤집어 북반구 기준표를 쓴다 */
  const mShift = (m, la) => la < 0 ? ((m + 5) % 12) + 1 : m;

  /* ---- 계절 ---- */
  function seasonOf(c, m) {
    const cl = climateOf(c);
    const la = +c.lat, mm = mShift(m, la);
    if (cl === 'tropical' || (cl === 'desert' && Math.abs(la) <= TROPIC_LAT)) return { idx: -1, wet: mm >= WET_NORTH[0] && mm <= WET_NORTH[1] };
    return { idx: mm <= 3 ? 0 : mm <= 6 ? 1 : mm <= 9 ? 2 : 3 };   // 기존 seasonIdx 와 같은 달 나눔
  }
  function seasonName(c, m) { const s = seasonOf(c, m); return s.idx >= 0 ? tx(s.idx) : (s.wet ? tx(4) : tx(5)); }

  /* ---- 날씨: 도시·날짜로 정해진 난수 ---- */
  function hash01(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return ((h >>> 0) % 1000003) / 1000003; }
  const pick = (r, table) => { let acc = 0; for (const [k, p] of table) { acc += p; if (r < acc) return k; } return table.length ? 'clear' : 'clear'; };
  /* 12/09 설계15: 조사봇 고증(감시_인계\지역기후_고증_1209.md, 출처 2곳)으로 다시 짬. 게임 달(음력) N월 ≈ 양력 N+1월 → solar() 로 바꿔 양력 달로 본다.
     계절풍대는 일본·화북만주·화남·인도로, 온대는 미국 동부를 따로 본다. 남반구는 양력 달을 6개월 뒤집는다 */
  const solar = m => (m % 12) + 1;
  const sMon = (m, la) => { const s0 = solar(m); return la < 0 ? ((s0 + 5) % 12) + 1 : s0; };
  const isIn = (x, a, b) => a <= b ? (x >= a && x <= b) : (x >= a || x <= b);   // 12→2 처럼 해를 넘는 범위도
  function tableFor(cl, c, m) {
    const la = +c.lat, lo = +c.lon, sm = sMon(m, la);
    switch (cl) {
      case 'polar': return [['blizzard', 0.12], ['snow', 0.3], ['fog', 0.08], ['cloud', 0.25]];
      case 'cold':   // 모스크바·시베리아: 눈 10월 말~4월, 12~2월 얼음안개
        if (isIn(sm, 12, 2)) return [['blizzard', 0.08], ['snow', 0.35], ['fog', la >= 58 ? 0.1 : 0.04], ['cloud', 0.3]];
        if (sm === 11 || sm === 3 || sm === 4 || (sm === 10 && la >= 58)) return [['snow', 0.25], ['rain', 0.08], ['cloud', 0.3]];
        return sm >= 6 && sm <= 8 ? [['rain', 0.25], ['storm', 0.03], ['cloud', 0.3]] : [['rain', 0.25], ['fog', 0.05], ['cloud', 0.3]];
      case 'desert': {   // 중동 샤말 5~8월 · 북사하라 함신 3~5월 · 하붑 5~8월 · 여름 비 0
        const north = la >= 27;
        if (sm >= 6 && sm <= 8) return [['heat', 0.4], ['sandstorm', 0.08], ['cloud', 0.03]];
        if (sm >= 3 && sm <= 5) return [['sandstorm', north ? 0.08 : 0.05], ['heat', sm === 5 ? 0.2 : 0.05], ['cloud', 0.06]];
        if (sm === 9) return [['heat', 0.2], ['sandstorm', 0.03], ['cloud', 0.04]];
        return [['rain', north ? 0.05 : 0.01], ['sandstorm', 0.02], ['cloud', 0.1]];
      }
      case 'tropical': {   // 방콕 우기 5~10월·폭염 3~5월 · 마닐라 우기 6~10월(7~8월 비 22~27일)
        const east = lo >= 115, wet = east ? (sm >= 6 && sm <= 10) : (sm >= 5 && sm <= 10), peak = sm === 7 || sm === 8;
        if (wet) return [['storm', peak ? 0.15 : 0.1], ['rain', peak ? 0.6 : 0.45], ['cloud', 0.15]];
        return [['heat', sm >= 3 && sm <= 5 ? 0.3 : 0.05], ['rain', 0.06], ['cloud', 0.15]];
      }
      case 'monsoon': {
        if (lo >= 129 && la >= 30) {   // 일본: 쓰유 6~7월, 태풍 8~9월(아래 rollFor), 동해 쪽 설국 12~2월
          if (sm === 6 || sm === 7) return [['rain', 0.5], ['storm', 0.06], ['cloud', 0.2]];
          if (isIn(sm, 12, 2)) { const yuki = lo < 140.5 && la >= 37; return [['snow', yuki ? 0.45 : lo < 140 && la >= 35 ? 0.15 : 0.06], ['blizzard', yuki ? 0.1 : 0], ['cloud', 0.25]]; }   // 동해 쪽 설국(니가타 등)
          if (sm === 8) return [['heat', 0.15], ['rain', 0.2], ['cloud', 0.2]];
          return [['rain', 0.25], ['fog', 0.04], ['cloud', 0.25]];
        }
        if (lo < 100) {   // 인도: 델리 폭염 4~6월·안디 5~6월·몬순 7~9월·겨울 안개 / 뭄바이 몬순 6~9월·12~4월 비 0·사이클론 5~6·10~11월
          if (la < 22) {
            if (sm >= 6 && sm <= 9) return [['storm', 0.15], ['rain', sm === 7 ? 0.65 : 0.5], ['cloud', 0.15]];
            if (sm === 5 || sm === 10 || sm === 11) return [['storm', 0.04], ['rain', 0.08], ['heat', sm === 5 ? 0.2 : 0.05], ['cloud', 0.15]];
            return [['heat', sm >= 3 && sm <= 4 ? 0.15 : 0.03], ['cloud', 0.08]];
          }
          if (sm >= 4 && sm <= 6) return [['heat', 0.35], ['sandstorm', sm >= 5 ? 0.06 : 0.02], ['cloud', 0.06]];
          if (sm >= 7 && sm <= 9) return [['storm', 0.1], ['rain', 0.45], ['cloud', 0.2]];
          if (isIn(sm, 12, 1)) return [['fog', 0.2], ['cloud', 0.2]];
          return [['rain', 0.05], ['cloud', 0.15], ['fog', 0.04]];
        }
        if (la >= 34) {   // 화북·만주: 7~8월 집중호우, 겨울 아주 메마름(선양은 혹한 적설), 황사 3~4월
          if (sm === 7 || sm === 8) return [['storm', 0.1], ['rain', 0.35], ['heat', 0.06], ['cloud', 0.2]];
          if (sm === 3 || sm === 4) return [['sandstorm', 0.08], ['cloud', 0.2], ['rain', 0.05]];
          if (sm === 11 || isIn(sm, 12, 2) || sm === 3) return [['snow', la >= 40 ? 0.14 : 0.05], ['blizzard', la >= 40 && isIn(sm, 12, 1) ? 0.02 : 0], ['cloud', 0.2]];
          return [['rain', 0.15], ['cloud', 0.25], ['fog', 0.03]];
        }
        // 화남: 우기 4~9월(5~6월 고비), 2~4월 봄 해무
        if (sm >= 4 && sm <= 9) return [['storm', sm === 5 || sm === 6 ? 0.14 : 0.08], ['rain', 0.45], ['cloud', 0.2]];
        if (sm >= 2 && sm <= 3) return [['fog', 0.12], ['rain', 0.2], ['cloud', 0.3]];
        return [['rain', 0.1], ['cloud', 0.25]];
      }
      case 'med': {   // 로마·이스탄불: 6~8월 건조·폭염, 10~2월 비 · 이스탄불 12~3월 눈, 봄·가을 해협 안개
        const ist = lo >= 25;
        if (sm >= 6 && sm <= 8) return [['heat', 0.18], ['rain', 0.02], ['cloud', 0.08]];
        if (isIn(sm, 10, 2)) return [['storm', 0.06], ['rain', 0.32], ['snow', ist && isIn(sm, 12, 2) ? 0.06 : 0], ['cloud', 0.25]];
        return [['rain', 0.15], ['fog', ist ? 0.08 : 0.03], ['cloud', 0.2], ['snow', ist && sm === 3 ? 0.04 : 0]];
      }
      case 'continental': {   // 미국 동부·내륙: 눈 12~3월, 허리케인 8~10월(대서양 쪽)
        const usEast = lo >= -100 && lo <= -60;
        if (isIn(sm, 12, 3)) return [['snow', 0.2], ['blizzard', 0.03], ['fog', 0.04], ['cloud', 0.25]];
        if (usEast && sm >= 8 && sm <= 10) return [['storm', 0.06], ['rain', 0.25], ['cloud', 0.2]];
        return sm >= 6 && sm <= 8 ? [['storm', 0.06], ['rain', 0.25], ['heat', 0.08], ['cloud', 0.2]] : [['rain', 0.3], ['fog', 0.04], ['cloud', 0.25]];
      }
      case 'oceanic': {   // 런던·파리: 매달 비 10~15일, 10~2월 안개, 한겨울 눈 조금 · 미국 동부 해안도 여기로 오면 같은 손질
        const usEast = lo >= -100 && lo <= -60;
        if (usEast) { if (isIn(sm, 12, 3)) return [['snow', 0.15], ['rain', 0.15], ['cloud', 0.25]]; if (sm >= 8 && sm <= 10) return [['storm', 0.06], ['rain', 0.3], ['cloud', 0.2]]; return [['rain', 0.35], ['cloud', 0.25]]; }
        return [['rain', 0.4], ['fog', isIn(sm, 10, 2) ? 0.12 : 0.03], ['snow', isIn(sm, 12, 2) ? 0.04 : 0], ['cloud', 0.3]];
      }
      case 'korea': {   // 날씨 효과 표본용(실제 한반도 날씨는 기존 wxRoll): 장마 6월 말~7월(북부 7~8월 초) · 태풍 8~9월 · 눈 11월 말~3월(북쪽 길게) · 황사 3~5월 · 폭염 7월 말~8월
        const north = la >= 39;
        if (sm === 7 || (sm === 8 && north)) return [['jang', 0.5], ['storm', 0.06], ['cloud', 0.2]];
        if (sm === 8 || sm === 9) return [['heat', sm === 8 ? 0.15 : 0.03], ['rain', 0.2], ['cloud', 0.2]];
        if (isIn(sm, 12, 2) || (north && (sm === 11 || sm === 3))) return [['snow', la < 35.5 ? 0.03 : north ? 0.25 : 0.15], ['blizzard', north && isIn(sm, 12, 1) ? 0.03 : 0], ['cloud', 0.25]];
        if (sm >= 3 && sm <= 5) return [['sandstorm', sm <= 4 ? 0.05 : 0.02], ['rain', 0.15], ['fog', 0.05], ['cloud', 0.2]];
        return [['rain', 0.18], ['fog', 0.04], ['cloud', 0.25]];
      }
      default: {   /* 아열대·온대(남반구 시드니·리우 포함 — 달은 뒤집힘): 여름 폭염·소나기, 리우는 여름 우기, 겨울 안개 */
        if (sm >= 6 && sm <= 8) return [['storm', 0.08], ['rain', la < 0 && Math.abs(la) < 30 ? 0.4 : 0.25], ['heat', 0.12], ['cloud', 0.2]];
        if (isIn(sm, 12, 2)) return [['rain', 0.15], ['fog', 0.08], ['snow', Math.abs(la) >= 30 && la > 0 ? 0.03 : 0], ['cloud', 0.25]];
        return [['rain', 0.22], ['fog', 0.05], ['cloud', 0.25]];
      }
    }
  }
  /** 도시 c(객체 또는 id) 의 y년 m월 d일 날씨 키. 한반도 기후대는 기존 wxRoll 로 위임(장마·태풍 유지). */
  function rollFor(cityOrId, y, m, d, orig) {
    const c = (typeof cityOrId === 'object') ? cityOrId : (G && G.cities ? G.cities[cityOrId] : null);
    if (!c) return orig ? orig() : 'clear';
    const cl = climateOf(c);
    if (cl === 'korea' && orig) return orig();
    const r = hash01(c.id + ':' + y + ':' + m + ':' + d);
    // 서태평양 태풍: 열대·아열대 해안 도시 7~10월
    const smT = solar(m);   // 12/09 설계15: 태풍은 양력 달로 · 일본 남쪽 바다 8~9월 · 인도 사이클론 5~6·10~11월
    if (c.port && ((inBox(+c.lat, +c.lon, [TYPHOON_BOX.lat[0], TYPHOON_BOX.lat[1], TYPHOON_BOX.lon[0], TYPHOON_BOX.lon[1]]) && smT >= TYPHOON_BOX.months[0] && smT <= TYPHOON_BOX.months[1])
        || (inBox(+c.lat, +c.lon, [28, 36, 125, 146]) && (smT === 8 || smT === 9))
        || (inBox(+c.lat, +c.lon, [8, 23, 68, 93]) && (smT === 5 || smT === 6 || smT === 10 || smT === 11))) && hash01('ty' + c.id + y + m + d) < TYPHOON_BOX.p) return 'typhoon';
    return pick(r, tableFor(cl, c, m));
  }

  /* ---- 감싸기: 계절 · 날씨 ---- */
  const curCity = () => { try { return G && G.p && G.cities ? G.cities[G.p.city] : null; } catch (e) { return null; } };
  if (typeof seasonIdx === 'function' && !seasonIdx.__wx1207) {
    const _si = seasonIdx;
    const w = function (m) { try { const c = curCity(); if (c) { const s = seasonOf(c, m); if (s.idx >= 0) return s.idx; return s.wet ? 1 : 2; } } catch (e) {} return _si(m); };
    w.__wx1207 = true; window.seasonIdx = seasonIdx = w;
  }
  const _wxRollOrig = (typeof wxRoll === 'function') ? wxRoll : null;
  if (_wxRollOrig && !_wxRollOrig.__wx1207) {
    const w = function () { try { const c = curCity(); if (c) return rollFor(c, G.y, G.m, G.d, _wxRollOrig); } catch (e) { console.error(e); } return _wxRollOrig(); };
    w.__wx1207 = true; window.wxRoll = wxRoll = w;
  }
  if (typeof wxNow === 'function' && !wxNow.__wx1207) {   // 도시를 옮기면 그 도시의 오늘 날씨로 다시 굴린다
    const _wn = wxNow;
    const w = function () { try { if (G && G.wx && G.p && G.wx.city !== G.p.city) { G.wx = null; } } catch (e) {} const r = _wn.apply(this, arguments); try { if (G && G.wx && G.p) G.wx.city = G.p.city; } catch (e) {} return r; };
    w.__wx1207 = true; window.wxNow = wxNow = w;
  }

  /* ---- 위 띠: 계절 이름 덧붙이기 ---- */
  if (typeof refresh === 'function' && !refresh.__wx1207) {
    const _rf = refresh;
    const w = function () { const r = _rf.apply(this, arguments); try { installWx(); const c = curCity(); const el = document.getElementById('tb-season'); if (c && el && G) { const nm = seasonName(c, G.m); if (el.textContent.indexOf(nm) < 0) el.textContent = nm + ' · ' + el.textContent; } overlayTick(); } catch (e) {} return r; };
    w.__wx1207 = true; window.refresh = refresh = w;
  }

  /* ---- 세계지도 고을 창: 그 고을의 오늘 날씨 ---- */
  if (typeof cityWin === 'function' && !cityWin.__wx1207) {
    const _cw = cityWin;
    const w = function (ct) { const r = _cw.apply(this, arguments); try { installWx(); if (ct && ct.lat != null && G) { const k = rollFor(ct, G.y, G.m, G.d, _wxRollOrig); const wx = (typeof WX !== 'undefined' && WX[k]) || null; const win = document.querySelector('#win'); const sub = win && win.querySelector('.sub');
          if (sub && wx && !win.querySelector('.wx1207')) sub.insertAdjacentHTML('afterend', '<p class="wx1207" style="margin:4px 0">' + seasonName(ct, G.m) + ' · ' + wx.ic + ' ' + wx.n + '</p>'); } } catch (e) {} return r; };
    w.__wx1207 = true; window.cityWin = cityWin = w;
  }

  /* ---- 화면 덮개: 비·눈 입자, 안개·모래·폭염 색 ---- */
  let cv = null, ctx = null, parts = [], timer = 0, mode = '';
  const TINT = { fog: 'rgba(220,220,225,.28)', sandstorm: 'rgba(200,150,70,.34)', heat: 'rgba(255,150,40,.10)', storm: 'rgba(30,40,60,.22)', blizzard: 'rgba(240,245,255,.22)' };
  function ensureCv() {
    if (cv) return true; if (typeof document === 'undefined' || !document.body) return false;
    cv = document.createElement('canvas'); cv.id = 'wx1207-overlay';
    cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2;display:none';
    document.body.appendChild(cv); ctx = cv.getContext('2d'); return true;
  }
  function overlayTick() {
    try {
      if (!ensureCv() || !G || !G.p) return; try { const _c = document.getElementById('center'); if (_c) { const _r = _c.getBoundingClientRect(); cv.style.clipPath = 'inset(' + Math.max(0, Math.round(_r.top)) + 'px ' + Math.max(0, Math.round(innerWidth - _r.right)) + 'px ' + Math.max(0, Math.round(innerHeight - _r.bottom)) + 'px ' + Math.max(0, Math.round(_r.left)) + 'px)'; } } catch (e) {}
      const g = document.getElementById('game'), tt = document.getElementById('title'), en = document.getElementById('ending');
      if ((g && g.hidden) || (tt && !tt.hidden) || (en && !en.hidden)) { setMode(''); return; }
      const k = (typeof wxNow === 'function') ? (wxNow().k || 'clear') : 'clear';
      setMode(k);
    } catch (e) {}
  }
  function setMode(k) {
    if (k === mode) return; mode = k;
    const rainy = k === 'rain' || k === 'storm' || k === 'jang' || k === 'typhoon', snowy = k === 'snow' || k === 'blizzard';
    if (!rainy && !snowy && !TINT[k]) { cv.style.display = 'none'; if (timer) { clearInterval(timer); timer = 0; } parts = []; return; }
    cv.width = innerWidth; cv.height = innerHeight; cv.style.display = 'block'; parts = [];
    const cap = IS_MOBILE() ? OVERLAY_MAX_MOBILE : OVERLAY_MAX;   // 12/09 설계15: 휴대폰 상한
    const n = Math.min(cap, k === 'blizzard' || k === 'storm' || k === 'typhoon' ? cap : Math.round(cap * 0.7));
    if (rainy || snowy) for (let i = 0; i < n; i++) parts.push({ x: Math.random() * cv.width, y: Math.random() * cv.height, v: rainy ? 14 + Math.random() * 8 : 2 + Math.random() * 3, s: Math.random() * 1.5 + 0.8 });
    if (timer) clearInterval(timer);
    timer = setInterval(() => { try { if (!document.hidden) draw(rainy, snowy, k); } catch (e) {} }, OVERLAY_FPS_MS);
  }
  function draw(rainy, snowy, k) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (TINT[k]) { ctx.fillStyle = TINT[k]; ctx.fillRect(0, 0, cv.width, cv.height); }
    if (rainy) { ctx.strokeStyle = 'rgba(180,200,230,.55)'; ctx.lineWidth = 1; ctx.beginPath(); for (const p of parts) { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 2, p.y + p.v); p.y += p.v; p.x -= 1.5; if (p.y > cv.height) { p.y = -10; p.x = Math.random() * cv.width; } } ctx.stroke(); }
    if (snowy) { ctx.fillStyle = 'rgba(255,255,255,.85)'; for (const p of parts) { ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.3); ctx.fill(); p.y += p.v; p.x += Math.sin(p.y / 30) * 0.8; if (p.y > cv.height) { p.y = -5; p.x = Math.random() * cv.width; } } }
  }
  window.addEventListener('resize', () => { if (cv && cv.style.display !== 'none') { cv.width = innerWidth; cv.height = innerHeight; } });

  /* ---- 12/09 설계15: 날씨 효과 — 수확 · 전투 (18개 언어) ---- */
  const TX3 = {
    ko: ['날씨가 사나워 고을 {n}곳의 수확이 줄었다. 세금이 {m}냥 덜 걷혔다.', '가을 날씨가 좋아 풍년이다. 고을 {n}곳에서 {m}냥을 더 거뒀다.', '{w} 속의 싸움이다. 적을 상대하기가 더 버겁다.', '안개를 틈타 적을 덮친다.'],
    en: ['Harsh weather cut the harvest in {n} towns. Taxes fell by {m} nyang.', 'Fine autumn weather brought a bumper crop. {n} towns yielded {m} nyang more.', 'Fighting in {w}. The enemy is harder to face.', 'You strike under cover of fog.'],
    ja: ['荒天で{n}つの町の収穫が減った。税が{m}両少なかった。', '秋の天気に恵まれ豊作だ。{n}つの町で{m}両多く取れた。', '{w}の中の戦いだ。敵を相手にするのがより厳しい。', '霧に紛れて敵を襲う。'],
    'zh-CN': ['天气恶劣，{n}座城的收成减少，少收了{m}两税。', '秋高气爽，喜获丰收。{n}座城多收了{m}两。', '{w}中作战，敌人更难对付。', '趁着大雾突袭敌人。'],
    'zh-TW': ['天氣惡劣，{n}座城的收成減少，少收了{m}兩稅。', '秋高氣爽，喜獲豐收。{n}座城多收了{m}兩。', '{w}中作戰，敵人更難對付。', '趁著大霧突襲敵人。'],
    es: ['El mal tiempo redujo la cosecha en {n} pueblos. Los impuestos bajaron {m} nyang.', 'El buen tiempo otoñal trajo una gran cosecha. {n} pueblos dieron {m} nyang más.', 'Combate bajo {w}. El enemigo es más duro.', 'Atacas al amparo de la niebla.'],
    pt: ['O mau tempo reduziu a colheita em {n} cidades. Os impostos caíram {m} nyang.', 'O bom tempo de outono trouxe fartura. {n} cidades renderam {m} nyang a mais.', 'Luta sob {w}. O inimigo fica mais difícil.', 'Você ataca sob a névoa.'],
    de: ['Unwetter schmälerte die Ernte in {n} Orten. Die Steuern sanken um {m} Nyang.', 'Schönes Herbstwetter brachte eine reiche Ernte. {n} Orte brachten {m} Nyang mehr.', 'Kampf bei {w}. Der Feind ist schwerer zu fassen.', 'Du schlägst im Schutz des Nebels zu.'],
    fr: ['Le mauvais temps a réduit la récolte de {n} villes. Les impôts ont baissé de {m} nyang.', 'Un bel automne a donné une récolte abondante. {n} villes ont rapporté {m} nyang de plus.', 'Combat sous {w}. L’ennemi est plus coriace.', 'Tu frappes à la faveur du brouillard.'],
    ru: ['Непогода урезала урожай в {n} городах. Налогов собрано на {m} нянов меньше.', 'Добрая осень дала богатый урожай. {n} городов принесли на {m} нянов больше.', 'Бой в {w}. С врагом справиться труднее.', 'Ты нападаешь под покровом тумана.'],
    vi: ['Thời tiết xấu làm giảm mùa màng ở {n} thành. Thuế thu ít đi {m} nyang.', 'Trời thu đẹp, được mùa lớn. {n} thành thu thêm {m} nyang.', 'Giao chiến trong {w}. Đối phó với địch khó hơn.', 'Lợi dụng sương mù đánh úp quân địch.'],
    id: ['Cuaca buruk mengurangi panen di {n} kota. Pajak turun {m} nyang.', 'Cuaca musim gugur yang baik membawa panen raya. {n} kota menghasilkan {m} nyang lebih.', 'Bertempur di tengah {w}. Musuh lebih sulit dihadapi.', 'Kau menyerang di balik kabut.'],
    tr: ['Sert hava {n} kentte hasadı düşürdü. Vergi {m} nyang az toplandı.', 'Güzel güz havası bereket getirdi. {n} kent {m} nyang fazla verdi.', '{w} altında savaş. Düşmanla başa çıkmak daha zor.', 'Sisten yararlanıp düşmana baskın yapıyorsun.'],
    pl: ['Zła pogoda zmniejszyła plony w {n} miastach. Podatki spadły o {m} nyang.', 'Piękna jesień dała obfite plony. {n} miast dało {m} nyang więcej.', 'Walka w {w}. Wróg jest trudniejszy.', 'Uderzasz pod osłoną mgły.'],
    it: ['Il maltempo ha ridotto il raccolto in {n} città. Le tasse sono calate di {m} nyang.', 'Un bel autunno ha dato un raccolto abbondante. {n} città hanno reso {m} nyang in più.', 'Battaglia sotto {w}. Il nemico è più duro.', 'Colpisci col favore della nebbia.'],
    uk: ['Негода зменшила врожай у {n} містах. Податків зібрано на {m} нянів менше.', 'Гарна осінь дала щедрий урожай. {n} міст дали на {m} нянів більше.', 'Бій у {w}. З ворогом упоратися важче.', 'Ти нападаєш під покровом туману.'],
    th: ['อากาศเลวร้ายทำให้ผลผลิตใน {n} เมืองลดลง ภาษีเก็บได้น้อยลง {m} นยาง', 'อากาศฤดูใบไม้ร่วงดี ได้ผลผลิตอุดม {n} เมืองเก็บได้เพิ่ม {m} นยาง', 'สู้รบท่ามกลาง{w} รับมือศัตรูยากขึ้น', 'อาศัยหมอกจู่โจมศัตรู'],
    ar: ['قلّص الطقس القاسي الحصاد في {n} مدن. نقصت الضرائب {m} نيانغ.', 'جاء خريف طيب بمحصول وفير. أعطت {n} مدن {m} نيانغ زيادة.', 'قتال وسط {w}. صار العدو أصعب.', 'تهاجم العدو متخفيًا بالضباب.'],
  };
  const t3 = (i, o) => { const g = window.LANG || 'ko'; const s = (TX3[g] || TX3.en)[i]; return String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m)); };
  let hvCalls = 0;
  function harvestMonth() {
    hvCalls++;
    if (!G || !G.p || !G.cities) return null;
    const pm = G.m === 1 ? 12 : G.m - 1, py = G.m === 1 ? G.y - 1 : G.y;   // 지난달
    let lossM = 0, gainM = 0, nl = 0, ng = 0;
    for (const c of Object.values(G.cities)) {
      if (!c || c.owner !== 'player' || c.lat == null) continue;
      const agri = (c.pop || 0) / (typeof POPK === 'number' ? POPK : 30) / 65 * ((+c.agri || 0) / 120);
      if (agri <= 0) continue;
      let bad = 0, clear = 0;
      for (const d of HV_DAYS) { const k = rollFor(c, py, pm, d, null); if (HV_BAD[k] && !(k === 'heat' && seasonOf(c, pm).idx !== 1)) bad += HV_BAD[k]; if (k === 'clear') clear++; }
      if (bad > 0) { const v = Math.round(agri * Math.min(HV_MAX, bad)); if (v > 0) { lossM += v; nl++; } }
      else if (seasonOf(c, pm).idx === 2 && clear >= HV_GOOD_CLEAR_MIN) { const v = Math.round(agri * HV_GOOD_AUTUMN); if (v > 0) { gainM += v; ng++; } }
    }
    if (lossM > 0) { G.p.money = Math.max(0, (G.p.money || 0) - lossM); if (Array.isArray(G.news)) G.news.push(t3(0, { n: nl, m: lossM })); }
    if (gainM > 0) { G.p.money = (G.p.money || 0) + gainM; if (Array.isArray(G.news)) G.news.push(t3(1, { n: ng, m: gainM })); }
    return { lossM, gainM, nl, ng };
  }
  if (typeof monthly === 'function' && !monthly.__wx1209) {
    const _mo = monthly;
    const w = function () { const r = _mo.apply(this, arguments); const go = () => { try { harvestMonth(); } catch (e) { console.error('[wx]', e); } };
      if (r && typeof r.then === 'function') return r.then(v => { go(); return v; }); go(); return r; };
    for (const k of Object.keys(_mo)) { try { w[k] = _mo[k]; } catch (e) {} }   // 다른 모듈의 감싸기 표식(__po1207 등) 유지
    w.__wx1209 = true; window.monthly = monthly = w;
  }
  function fightMul() { try { const k = (typeof wxNow === 'function') ? wxNow().k : 'clear'; return { k, mul: FIGHT_MUL[k] || 1 }; } catch (e) { return { k: 'clear', mul: 1 }; } }
  if (typeof fight === 'function' && !fight.__wx1209) {
    const _f = fight;
    const w = async function (power) {
      const args = Array.prototype.slice.call(arguments);
      try {
        const f = fightMul();
        if (f.mul !== 1 && typeof power === 'number') {
          args[0] = Math.round(power * f.mul);
          const wx = (typeof WX !== 'undefined' && WX[f.k]) || null;
          if (typeof toast === 'function') toast(f.mul < 1 ? t3(3) : t3(2, { w: wx ? wx.n : f.k }), 2600);
        }
      } catch (e) {}
      return _f.apply(this, args);
    };
    for (const k of Object.keys(_f)) { try { w[k] = _f[k]; } catch (e) {} }
    w.__wx1209 = true; window.fight = fight = w;
  }
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { try { if (document.hidden) { if (timer) { clearInterval(timer); timer = 0; } if (cv) cv.style.display = 'none'; mode = ''; } else overlayTick(); } catch (e) {} });

  window.Weather1207 = { climateOf, seasonOf, seasonName, roll: (c, y, m, d) => rollFor(c, y, m, d, _wxRollOrig), install: installWx, overlay: overlayTick, harvestMonth, fightMul, hvCalls: () => hvCalls, consts: { KEYS, DESERT_BOXES, KOREA_BOX, HV_BAD, FIGHT_MUL } };
  installWx();
})();
