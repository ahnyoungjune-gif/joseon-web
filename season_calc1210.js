/* season_calc1210.js — 계절·날씨 1단계: 순수 계산 모듈 (설계봇1, 2026-12-10)
   위도·경도·날짜 → 해 적위·일출·일몰·낮 길이·태양 고도 + 연속 계절 인자.
   NOAA 해 계산식. 기본 method:'jc' = NOAA 계산기 본식(율리우스 세기), method:'series' = solareqns.PDF γ급수(조사 문서와 같은 식, 춘·추분 근처 최대 ~3분 어긋남).
   일출·일몰은 사건 시각에서 되풀이 보정.
   * 화면·게임 코드·NT.setWeather·셰이더에 연결하지 않음(오너 승인 전). DOM·저장·소리·난수 없음.
   * 어디에도 <script>로 불러오지 않음. 불러와도 전역 SeasonCalc 하나만 생기고 아무것도 호출하지 않는다.
     (주소에 ?season=1 이 있을 때만 콘솔에 한 줄 출력.)
   사용: SeasonCalc.compute({lat, lon, date, tz})   // date: Date | 'YYYY-MM-DD' | {y,m,d,h?}; tz 시간(기본 9=KST)
   반환: { y,m,d,doy, decl(도), eqt(분), sun:{rise,set,dayLen,noonAlt,alt,polar}, season:{idx,warm,amp,spring,summer,autumn,winter} }
   rise/set = 현지(tz) 시계 '시' 실수(예 5.17), dayLen = 시간, polar = 'day'|'night'|null. */
(function (root) {
  'use strict';
  const RAD = Math.PI / 180, DEG = 180 / Math.PI;
  const ZEN = 90.833;            // 일출·일몰 천정각(굴절+해 반지름)
  const COLD_DOY = 15;           // 북반구 가장 추운 날(1/15 무렵): 기상학적 겨울 12~2월 한가운데 — 「근거 약함」 조정값
  const YEAR = 365.2422;

  const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const CUM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const doyOf = (y, m, d) => CUM[m - 1] + d + (m > 2 && isLeap(y) ? 1 : 0);

  /* 입력 날짜 → {y,m,d,h} (tz 기준 현지 달력). Date는 tz 시계로 읽어 실행 환경 시간대와 무관. */
  function parseDate(date, tz) {
    if (date == null) date = new Date();
    if (date instanceof Date) {
      const t = new Date(date.getTime() + tz * 3600000);
      return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours() + t.getUTCMinutes() / 60 };
    }
    if (typeof date === 'string') {
      const a = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(date);
      if (!a) throw new Error('SeasonCalc: bad date ' + date);
      return { y: +a[1], m: +a[2], d: +a[3], h: 12 };
    }
    return { y: +date.y, m: +date.m, d: +date.d, h: date.h == null ? 12 : +date.h };
  }

  /* NOAA: γ(라디안) → 균시차(분), 적위(라디안). hLocalUTC = UTC 시(0~24, 일 경계 넘어도 됨) */
  function gammaOf(y, doy, hUTC) { return 2 * Math.PI / (isLeap(y) ? 366 : 365) * (doy - 1 + (hUTC - 12) / 24); }
  function eqtOf(g) { return 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)); }
  function declOf(g) { return 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g); }

  /* NOAA 계산기 본식(율리우스 세기): 평균황경·이심률·중심차·겉보기황경·균시차. γ급수보다 춘·추분 근처 정확(급수는 최대 ~3분 어긋남).
     hUTCabs = 그날 0시 UTC부터의 시간. 반환 {decl(rad), eqt(분)} */
  function jdOf(y, m, d) { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
  function posJC(jd0, hUTC) {
    const t = (jd0 + hUTC / 24 - 2451545) / 36525;
    const L0 = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360;
    const M = (357.52911 + t * (35999.05029 - 0.0001537 * t)) * RAD, e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
    const C = Math.sin(M) * (1.914602 - t * (0.004817 + 0.000014 * t)) + Math.sin(2 * M) * (0.019993 - 0.000101 * t) + Math.sin(3 * M) * 0.000289;
    const om = 125.04 - 1934.136 * t, app = L0 + C - 0.00569 - 0.00478 * Math.sin(om * RAD);
    const eps = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(om * RAD);
    const decl = Math.asin(Math.sin(eps * RAD) * Math.sin(app * RAD));
    const y = Math.tan(eps * RAD / 2) ** 2, l0 = L0 * RAD;
    const eqt = 4 * DEG * (y * Math.sin(2 * l0) - 2 * e * Math.sin(M) + 4 * e * y * Math.sin(M) * Math.cos(2 * l0) - 0.5 * y * y * Math.sin(4 * l0) - 1.25 * e * e * Math.sin(2 * M));
    return { decl, eqt };
  }
  /* 위치 선택: method 'jc'(기본) | 'series'(NOAA solareqns.PDF γ급수, 조사 문서와 같은 식) */
  function posAt(method, y, m, d, doy, hUTC) {
    if (method === 'series') { const g = gammaOf(y, doy, hUTC); return { decl: declOf(g), eqt: eqtOf(g) }; }
    return posJC(jdOf(y, m, d), hUTC);
  }

  /* 시간각(도). 극야·백야면 null 과 종류 */
  function hourAngle(latR, decl) {
    const c = Math.cos(ZEN * RAD) / (Math.cos(latR) * Math.cos(decl)) - Math.tan(latR) * Math.tan(decl);
    if (c > 1) return { ha: null, polar: 'night' };
    if (c < -1) return { ha: null, polar: 'day' };
    return { ha: Math.acos(c) * DEG, polar: null };
  }

  /* 일출/일몰 UTC 분(그날 0시 기준). 사건 시각에서 γ를 다시 구해 1회 보정 */
  function eventUTC(y, m, d, doy, lat, lon, sign, method) {   // sign: -1 일출, +1 일몰
    let t = 720 - 4 * lon;                         // 첫 추정: 정오 UTC
    let ha = null, polar = null;
    for (let i = 0; i < 3; i++) {
      const p = posAt(method, y, m, d, doy, t / 60);
      const r = hourAngle(lat * RAD, p.decl);
      if (r.ha == null) return { t: null, polar: r.polar };
      ha = r.ha; polar = null;
      t = 720 - 4 * (lon - sign * ha) - p.eqt;  // 일출: lon+ha, 일몰: lon-ha
    }
    return { t, polar };
  }

  /* 태양 고도(도): 현지 시각 hLocal(시), tz */
  function altAt(y, m, d, doy, lat, lon, tz, hLocal, method) {
    const hUTC = hLocal - tz, p = posAt(method, y, m, d, doy, hUTC);
    const eq = p.eqt, dc = p.decl;
    const tst = hLocal * 60 + eq + 4 * lon - 60 * tz;       // 진태양시(분)
    const ha = (tst / 4 - 180) * RAD;
    const la = lat * RAD;
    return Math.asin(Math.sin(la) * Math.sin(dc) + Math.cos(la) * Math.cos(dc) * Math.cos(ha)) * DEG;
  }

  /* 계절 인자. 남반구는 반년 뒤집기. 겹치는 소속도 합 = 1, 경계에서 부드럽게. */
  function seasonOf(y, doy, lat) {
    const cold = lat < 0 ? COLD_DOY + YEAR / 2 : COLD_DOY;
    const fy = isLeap(y) ? 366 : 365;
    const phi = 2 * Math.PI * (doy + 0.5 - cold) / fy;           // 0 = 가장 추운 날(겨울 중심)
    const w = k => { const c = Math.cos(phi - k * Math.PI / 2); return c > 0 ? c * c : 0; };
    const winter = w(0), spring = w(1), summer = w(2), autumn = w(3);
    const warm = 0.5 - 0.5 * Math.cos(phi);                       // 0 가장 추움 ~ 1 가장 더움(기온 곡선 근사)
    const arr = [spring, summer, autumn, winter];
    let idx = 0; for (let i = 1; i < 4; i++) if (arr[i] > arr[idx]) idx = i;
    const amp = Math.min(1, Math.abs(lat) / 23.44);               // 계절 진폭: 적도 0, 회귀선 밖 1 (열대는 따로 다룰 것)
    return { idx, warm, amp, spring, summer, autumn, winter };
  }

  function compute(o) {
    o = o || {};
    const lat = +o.lat, lon = +o.lon;
    if (!isFinite(lat) || !isFinite(lon)) throw new Error('SeasonCalc: lat/lon required');
    const tz = o.tz == null ? 9 : +o.tz;
    const D = parseDate(o.date, tz);
    const doy = doyOf(D.y, D.m, D.d);
    const method = o.method === 'series' ? 'series' : 'jc';
    const pn = posAt(method, D.y, D.m, D.d, doy, 12 - tz);
    const decl = pn.decl * DEG, eqt = pn.eqt;
    const ri = eventUTC(D.y, D.m, D.d, doy, lat, lon, -1, method), se = eventUTC(D.y, D.m, D.d, doy, lat, lon, +1, method);
    let rise = null, set = null, dayLen, polar = null;
    if (ri.t == null) { polar = ri.polar; dayLen = polar === 'day' ? 24 : 0; }
    else {
      const loc = t => (((t / 60 + tz) % 24) + 24) % 24;
      rise = loc(ri.t); set = loc(se.t);
      dayLen = (se.t - ri.t) / 60;
    }
    const noonAlt = 90 - Math.abs(lat - decl);
    return {
      y: D.y, m: D.m, d: D.d, doy, tz, lat, lon, decl, eqt,
      sun: { rise, set, dayLen, noonAlt, alt: altAt(D.y, D.m, D.d, doy, lat, lon, tz, D.h, method), polar },
      season: seasonOf(D.y, doy, lat)
    };
  }

  /* 태양 고도만(시각 지정) */
  function sunAlt(o, hLocal) {
    const tz = o.tz == null ? 9 : +o.tz, D = parseDate(o.date, tz);
    return altAt(D.y, D.m, D.d, doyOf(D.y, D.m, D.d), +o.lat, +o.lon, tz, hLocal, o.method === 'series' ? 'series' : 'jc');
  }

  /* ---- 기존 규칙과 호환(호출 연결 안 함) ----
     기존 seasonIdx(m)·Weather1207.seasonOf: 게임 달 1~3=0 봄, 4~6=1 여름, 7~9=2 가을, 10~12=3 겨울(남반구는 6개월 뒤집기).
     (Town.Season()·WX.seasonIdx 와 달 묶음이 다름 — 조사_설계안 A-1 주의 ①. 여기서는 weather1207.js 규칙만 그대로 옮김.) */
  function idxFromGameMonth(m, lat) {
    const mm = (lat != null && lat < 0) ? ((m + 5) % 12) + 1 : m;
    return mm <= 3 ? 0 : mm <= 6 ? 1 : mm <= 9 ? 2 : 3;
  }
  /* 연속 계절 → 기존 정수 0 봄 1 여름 2 가을 3 겨울 (compute 결과 또는 season 객체) */
  function toIdx(r) { const s = r && r.season ? r.season : r; return s.idx; }
  /* 양력 달(1~12) → 같은 4칸 정수(북반구 3~5 봄…). 연속값 idx 와 거의 같고 경계만 달 단위. */
  function idxFromSolarMonth(m, lat) {
    const mm = (lat != null && lat < 0) ? ((m + 5) % 12) + 1 : m;
    return mm >= 3 && mm <= 5 ? 0 : mm >= 6 && mm <= 8 ? 1 : mm >= 9 && mm <= 11 ? 2 : 3;
  }

  const SeasonCalc = { compute, sunAlt, toIdx, idxFromGameMonth, idxFromSolarMonth, consts: { ZEN, COLD_DOY }, version: '1210.1' };
  root.SeasonCalc = SeasonCalc;
  if (typeof module !== 'undefined' && module.exports) module.exports = SeasonCalc;

  try {
    if (typeof location !== 'undefined' && /[?&]season=1\b/.test(location.search) && typeof console !== 'undefined') {
      const r = compute({ lat: 37.57, lon: 126.98, date: new Date() });
      console.log('[SeasonCalc] 한양 오늘', JSON.stringify({ rise: r.sun.rise, set: r.sun.set, dayLen: r.sun.dayLen, idx: r.season.idx, warm: r.season.warm }));
    }
  } catch (e) {}
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
