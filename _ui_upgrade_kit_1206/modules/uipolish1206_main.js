/* ==== uipolish1206_main.js — 시간여행조선전 UI·아이콘·대화창·하단독 모듈형 업그레이드 키트 (18개 언어 공용) ====
   - 아래 UI1206_CFG에서 원하는 기능만 true / false 로 켜고 끌 수 있습니다.
   - 비상 끄기 스위치: 주소 끝에 ?ui1206=0 또는 localStorage.setItem('ui1206','0') */
(function () {
  'use strict';

  /* ★ 항목별 ON/OFF 스위치 (원하는 것만 true 로 남겨 두고 나머지는 false 로 바꾸세요) */
  const CFG = Object.assign({
    dialog: true,        // #1 중앙 대화창 & 분기 선택지 + 안드로이드 46px 선택지
    topbar: true,        // #2 상단바 SVG(엽전/날씨/소리) & 일대기 칩 분리
    cityInfo: true,      // #3 고을 정보 픽토그램 & 성곽지도/3D 단일 슬림 탭
    bottomDock: true,    // #4 우측 메뉴 → 하단 독 이동 + 위로 열리는 드로어 + 안드로이드 4×2 터치
    popupFrame: true,    // #5 일반 팝업(#win) 전통 프레임 & 세력 컬러 도트 배지
    townPlaques: true,   // #7 2D/3D 마을 건물 옻칠 나무 현판 & 관아 민원 배지
    townDockSijin: true, // #8 좌하단 자물쇠 SVG & 12시진 해시계/달 위상 칩
    mapThreats: true,    // #9a 지역지도 도적·호랑이 고대비 문장 메달
    worldLabels: true,   // #9b 세계지도 도시 라벨 충돌 회피 + 호버 우선 표시
    endingCard: true     // #10 엔딩 왕실 교지 격상 & 카드 알림 겹침 방지
  }, window.UI1206_CFG || {});

  function isDisabled() {
    try {
      if (/[?&]ui1206=0\b/.test(location.search)) return true;
      if (localStorage.getItem('ui1206') === '0') return true;
    } catch (e) {}
    return false;
  }
  if (isDisabled()) return;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const getLang = () => {
    try {
      return (window.LANG || document.documentElement.lang || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko').replace('_', '-');
    } catch (e) { return 'ko'; }
  };

  /* ---------- 공용 SVG 아이콘 라이브러리 (전통 금선·먹선 스타일) ---------- */
  const SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const ic = body => SVG_OPEN + body + '</svg>';

  const ICONS = {
    // 상단바: 엽전 · 날씨 · 소리 · 일대기
    coin: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="#d9ad48" stroke="#6f4a14" stroke-width="1.5"/><circle cx="12" cy="12" r="6.8" stroke="#f6e09e" stroke-width="1"/><rect x="9.3" y="9.3" width="5.4" height="5.4" rx=".6" fill="#2a190f" stroke="#7d5518" stroke-width="1.1"/></svg>',
    sndOn: ic('<path d="M4 9.5v5h4l5 4.2V5.3L8 9.5H4z" fill="currentColor" fill-opacity=".22"/><path d="M16.5 8.8a4.6 4.6 0 0 1 0 6.4"/><path d="M19 6.3a8.2 8.2 0 0 1 0 11.4"/>'),
    sndOff: ic('<path d="M4 9.5v5h4l5 4.2V5.3L8 9.5H4z" fill="currentColor" fill-opacity=".12"/><path d="M16.2 9.2l5 5.6M21.2 9.2l-5 5.6"/>'),
    scroll: ic('<path d="M6 4h11a2 2 0 0 1 2 2v11a3 3 0 0 1-3 3H7a2 2 0 0 1-2-2V6a2 2 0 0 1 1-2z"/><path d="M9 8h6M9 12h6M9 16h4"/>'),

    // 날씨 아이콘
    wx_clear: '<svg viewBox="0 0 24 24" fill="none" stroke="#f7cf6a" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="#f7cf6a" fill-opacity=".35"/><path d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/></svg>',
    wx_night: '<svg viewBox="0 0 24 24" fill="none" stroke="#f2e4b0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z" fill="#f2e4b0" fill-opacity=".28"/></svg>',
    wx_cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="#d9d5ca" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 18h9.2a4.3 4.3 0 0 0 .8-8.5A5.5 5.5 0 0 0 6.8 10a3.8 3.8 0 0 0 .7 8z" fill="#d9d5ca" fill-opacity=".22"/></svg>',
    wx_rain: '<svg viewBox="0 0 24 24" fill="none" stroke="#9ac6ea" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.8 14.5h10.2a3.7 3.7 0 0 0 .6-7.3A5 5 0 0 0 7.9 7.8a3.3 3.3 0 0 0-1.1 6.7z" stroke="#d5dde6" fill="#9ac6ea" fill-opacity=".18"/><path d="M9 17.5l-1 3M13 17.5l-1 3M17 17.5l-1 3"/></svg>',
    wx_storm: '<svg viewBox="0 0 24 24" fill="none" stroke="#f7cf6a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.8 14h10.2a3.6 3.6 0 0 0 .6-7.1A4.8 4.8 0 0 0 8 7.5 3.2 3.2 0 0 0 6.8 14z" stroke="#cbd4de" fill="#8aa3bd" fill-opacity=".22"/><path d="M12.5 14l-2 4h3l-1.5 3.5" stroke="#ffd86a" stroke-width="2"/></svg>',
    wx_typhoon: '<svg viewBox="0 0 24 24" fill="none" stroke="#a6d6e8" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="2.6"/><path d="M12 4.5c4.8 0 7.5 3.2 7.5 7.5M12 19.5c-4.8 0-7.5-3.2-7.5-7.5M6.5 6.8c2.2-2 6-2.8 9.2-1.2M17.5 17.2c-2.2 2-6 2.8-9.2 1.2"/></svg>',
    wx_snow: '<svg viewBox="0 0 24 24" fill="none" stroke="#e4f2ff" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><circle cx="12" cy="12" r="2.1" fill="#e4f2ff" fill-opacity=".35"/></svg>',

    // 명령 메뉴 (#cmd)
    mode_town: ic('<path d="M3 10.5Q12 4.5 21 10.5"/><path d="M5 10v9h14v-9"/><path d="M9.5 19v-5.5h5V19"/><path d="M2 10.5h20"/>'),
    mode_map: ic('<path d="M3.5 6.5L9 4.5l6 2 5.5-2v13L15 19.5l-6-2-5.5 2v-13z"/><path d="M9 4.5v13M15 6.5v13"/>'),
    mode_world: ic('<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.2" ry="9"/><path d="M3.5 9.2h17M3.5 14.8h17"/>'),
    grp_personal: ic('<circle cx="12" cy="8.2" r="3.6"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/><path d="M7.5 6.2c2.5-1.3 6.5-1.3 9 0"/>'),
    grp_city: ic('<path d="M4 20h16M5 20v-9h14v9"/><path d="M4 11l2-3h12l2 3"/><path d="M9.5 20v-4.5a2.5 2.5 0 0 1 5 0V20"/>'),
    grp_nation: ic('<path d="M6 3.5v17"/><path d="M6 4.5h12l-2.6 4.2L18 13H6z" fill="currentColor" fill-opacity=".2"/>'),
    grp_issues: ic('<path d="M6 4h9l4 4v12H6V4z"/><path d="M12 9.5v4.2M12 16.8h.01"/>'),
    grp_work: ic('<path d="M14.5 6.5l3 3-9.5 9.5-3.5.5.5-3.5 9.5-9.5z"/><path d="M12.5 8.5l3 3"/>'),
    grp_health: ic('<path d="M12 20c-4.5-2.6-7.5-5.6-7.5-9.4A4.4 4.4 0 0 1 12 7.5a4.4 4.4 0 0 1 7.5 3.1c0 3.8-3 6.8-7.5 9.4z" fill="currentColor" fill-opacity=".18"/>'),
    grp_develop: ic('<path d="M12 3v4M5.6 5.6l2.8 2.8M3 12h4M18.4 5.6l-2.8 2.8M21 12h-4"/><path d="M9 17h6M10 20h4"/><path d="M8.5 14a4.5 4.5 0 1 1 7 0c-.8.9-1.2 1.8-1.3 3H9.8c-.1-1.2-.5-2.1-1.3-3z"/>'),
    grp_manage: ic('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.5h16M4 14.5h16M9.5 4v16M14.5 4v16"/>'),
    cmd_corps: ic('<path d="M5 19l5.5-5.5M19 19l-5.5-5.5"/><path d="M5 5l14 14M19 5L5 19"/><path d="M4.5 16l3.5 3.5M19.5 16L16 19.5"/>'),
    cmd_save: ic('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2.8 12h2.6M18.6 12h2.6M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>'),

    // 도시 정보 (cityinfo8.js 한자 배지 대체 픽토그램)
    ci_地: ic('<path d="M3 18.5l5.5-8 4.2 5 3-3.8 5.3 6.8H3z" fill="currentColor" fill-opacity=".18"/>'),
    ci_城: ic('<path d="M4 20V8h3v3h3V8h4v3h3V8h3v12H4z" fill="currentColor" fill-opacity=".18"/><path d="M4 15h16"/>'),
    ci_門: ic('<path d="M3 9.5Q12 4.5 21 9.5"/><path d="M5 10v10h4.5v-5a2.5 2.5 0 0 1 5 0v5H19V10"/>'),
    ci_雉: ic('<path d="M7 20V7h10v13"/><path d="M5 7h14M6 4h3v3H6zM15 4h3v3h-3zM10.5 4h3v3h-3z"/><path d="M10.5 12h3v3h-3z"/>'),
    ci_官: ic('<path d="M3 10Q12 4 21 10"/><path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9M3.5 19h17"/>'),
    ci_家: ic('<path d="M3.5 11.5L12 5l8.5 6.5"/><path d="M6 10.5V19h12v-8.5"/><path d="M10 19v-4.5h4V19"/>'),
    ci_水: ic('<path d="M3 15.5c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0"/><path d="M3 19c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0"/><path d="M5.5 11.5L10.5 5l3.5 4.2 2.5-2.8 3 5.1"/>'),
    ci_人: ic('<circle cx="9.2" cy="8.2" r="2.8"/><path d="M4.2 19a5 5 0 0 1 10 0"/><circle cx="16.2" cy="9.5" r="2.2"/><path d="M15 14.3a4.2 4.2 0 0 1 4.8 4.7"/>'),
    ci_史: ic('<path d="M6 4.5h11a2 2 0 0 1 2 2v11a2.5 2.5 0 0 1-2.5 2.5H6.5A2 2 0 0 1 4.5 18V6.5a2 2 0 0 1 1.5-2z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5"/>'),

    // 성곽 지도 / 3D 탭 미니 아이콘
    tabMap: ic('<path d="M3.5 6.5L9 4.5l6 2 5.5-2v13L15 19.5l-6-2-5.5 2v-13z"/><path d="M9 4.5v13M15 6.5v13"/>'),
    tab3d: ic('<path d="M12 3.5l8 4.5v8l-8 4.5-8-4.5V8l8-4.5z"/><path d="M12 12.5l8-4.5M12 12.5L4 8M12 12.5V20.5"/>'),

    // 좌하단 건설 / 파괴 / 잠금
    lock: ic('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2" fill="currentColor" fill-opacity=".16"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/><circle cx="12" cy="15.2" r="1.1" fill="currentColor"/>'),
    build: ic('<path d="M4 20h16"/><path d="M6 20V9.5L12 5l6 4.5V20"/><path d="M10 20v-5h4v5M9.5 11.5h5"/>'),
    demolish: ic('<path d="M14.5 5.5l4 4-9.8 9.8-4.2.5.5-4.2 9.5-10.1z"/><path d="M12.2 7.8l4 4"/>')
  };

  /* ---------- 18개 언어 탭 라벨 예비 사전 ---------- */
  const TAB_LBL = {
    ko: ['성곽 지도', '3D 성 전경'],
    en: ['Fortress Map', '3D Castle View'],
    ja: ['城郭地図', '3D城全景'],
    'zh-CN': ['城郭地图', '3D城池全貌'],
    'zh-TW': ['城郭地圖', '3D城池全貌'],
    es: ['Mapa de fortaleza', 'Castillo 3D'],
    pt: ['Mapa da fortaleza', 'Castelo 3D'],
    de: ['Festungskarte', '3D-Burgansicht'],
    fr: ['Carte forteresse', 'Château 3D'],
    ru: ['Карта крепости', 'Крепость 3D'],
    tr: ['Kale Haritası', '3D Kale'],
    id: ['Peta Benteng', 'Kastel 3D'],
    pl: ['Mapa twierdzy', 'Zamek 3D'],
    it: ['Mappa fortezza', 'Castello 3D'],
    uk: ['Мапа фортеці', 'Фортеця 3D'],
    th: ['แผนที่ป้อม', 'ปราสาท 3 มิติ'],
    vi: ['Bản đồ thành', 'Thành 3D'],
    ar: ['خريطة القلعة', 'قلعة 3D']
  };
  function tabLabels() {
    const lg = getLang();
    return TAB_LBL[lg] || TAB_LBL[lg.split('-')[0]] || TAB_LBL.en;
  }

  /* ---------- 통합 스타일 시트 (#ui1206-css) ---------- */
  const CSS = `
/* === [공통] 뷰포트 여백 제거 · 안드로이드 터치 반응 + 전통 금선 모서리 장식 === */
html,body{margin:0!important;padding:0!important;overscroll-behavior:none}
button,summary,.choice,.act,.opt,.pbtn,.ctab,.rchip,.rtab,.ci8-view-btn,#tb-face,#lifeChip{
  touch-action:manipulation;-webkit-tap-highlight-color:rgba(230,199,110,.22);user-select:none;
}
.ui1206-c{position:absolute;width:16px;height:16px;pointer-events:none;z-index:2;opacity:.88}
.ui1206-c::before,.ui1206-c::after{content:"";position:absolute;background:linear-gradient(135deg,#f3d88b,#b88930)}
.ui1206-c.tl{left:6px;top:6px}.ui1206-c.tl::before{left:0;top:0;width:14px;height:2px}.ui1206-c.tl::after{left:0;top:0;width:2px;height:14px}
.ui1206-c.tr{right:6px;top:6px}.ui1206-c.tr::before{right:0;top:0;width:14px;height:2px}.ui1206-c.tr::after{right:0;top:0;width:2px;height:14px}
.ui1206-c.bl{left:6px;bottom:6px}.ui1206-c.bl::before{left:0;bottom:0;width:14px;height:2px}.ui1206-c.bl::after{left:0;bottom:0;width:2px;height:14px}
.ui1206-c.br{right:6px;bottom:6px}.ui1206-c.br::before{right:0;bottom:0;width:14px;height:2px}.ui1206-c.br::after{right:0;bottom:0;width:2px;height:14px}
.ui1206-ic{display:inline-flex;align-items:center;justify-content:center;flex:none;line-height:1;vertical-align:middle}
.ui1206-ic svg{width:15px;height:15px;display:block}

/* === [#1] 중앙 대화창 (#msg) & 분기 선택지 === */
#msg{
  background:linear-gradient(180deg,rgba(26,17,11,.92),rgba(16,10,7,.94))!important;
  border:1.5px solid rgba(214,174,88,.78)!important;
  outline:1px solid rgba(40,24,14,.9)!important;
  border-radius:12px!important;
  box-shadow:inset 0 0 0 1px rgba(246,222,158,.18),0 20px 52px rgba(0,0,0,.62)!important;
  padding:22px 28px 24px!important;
  overflow:hidden!important;
  max-height:82vh!important;
}
#msg .msg-face{
  position:relative;
  border-radius:10px;
  padding:3px;
  background:linear-gradient(145deg,#e3be66,#7e581e 52%,#d6ae56);
  box-shadow:0 8px 20px rgba(0,0,0,.55);
}
#msg .msg-face canvas{
  border-radius:7px!important;
  border:1px solid rgba(26,16,10,.7)!important;
  display:block;
}
#msg .msg-body{overflow-y:auto;max-height:calc(82vh - 48px);padding-right:4px}
#msg .msg-name{
  display:inline-flex!important;align-items:center;gap:6px;
  color:#f5d687!important;
  text-shadow:0 1px 2px rgba(0,0,0,.7);
  border-bottom:1px solid rgba(232,201,138,.36);
  padding:0 12px 5px 0!important;
  margin-bottom:10px!important;
}
#msg .msg-name::before{
  content:"";width:7px;height:7px;background:#e6c064;transform:rotate(45deg);display:inline-block;
  box-shadow:0 0 6px rgba(230,192,100,.55);
}
#msg .msg-text{
  word-break:keep-all!important;
  overflow-wrap:break-word!important;
  text-wrap:pretty;
  line-height:1.72!important;
  text-shadow:0 1px 2px rgba(0,0,0,.45);
}
#msg .msg-choices{
  display:flex!important;flex-wrap:wrap;gap:9px!important;margin-top:14px!important;
}
#msg .choice{
  position:relative;
  background:linear-gradient(180deg,rgba(62,41,26,.88),rgba(36,22,14,.94))!important;
  border:1px solid rgba(214,174,88,.5)!important;
  border-left:3.5px solid #d9b256!important;
  border-radius:7px!important;
  padding:9px 15px 9px 14px!important;
  color:#faf0d8!important;
  box-shadow:0 3px 10px rgba(0,0,0,.32);
  transition:transform .12s ease,background .15s ease,border-color .15s ease,box-shadow .15s ease;
  word-break:keep-all;
}
#msg .choice:hover:not(:disabled){
  background:linear-gradient(180deg,rgba(176,68,46,.92),rgba(128,40,26,.96))!important;
  border-color:#f4d584!important;
  border-left-color:#ffe6a0!important;
  color:#fff8e6!important;
  transform:translateY(-1px);
  box-shadow:0 6px 16px rgba(0,0,0,.45),0 0 0 1px rgba(244,213,132,.35);
}
#msg .choice.cancel{
  border-left-color:rgba(168,156,136,.65)!important;
  background:linear-gradient(180deg,rgba(46,35,28,.85),rgba(28,21,16,.92))!important;
  color:#ded2bc!important;
}
#msg .choice.cancel:hover:not(:disabled){
  background:linear-gradient(180deg,rgba(82,58,44,.94),rgba(54,37,28,.96))!important;
  border-color:#cbb48a!important;
  color:#fff5e0!important;
}
#msg .msg-next{
  right:2px!important;bottom:-4px!important;
  text-shadow:0 0 8px rgba(232,201,138,.6);
}

/* === [#2] 상단 상태바 (#topbar) & 일대기 칩 (#lifeChip) === */
#topbar{
  position:relative;z-index:15;
  gap:5px 12px!important;
  padding-block:6px!important;
  background:linear-gradient(180deg,#442b1c 0%,#28180f 65%,#1e120b 100%)!important;
  border-bottom:2px solid #c9a24a!important;
  box-shadow:0 3px 14px rgba(0,0,0,.45),inset 0 -1px 0 rgba(246,222,158,.24);
}
#topbar .seal{
  background:linear-gradient(180deg,#b9422c,#892718)!important;
  border:1.5px solid #e6c76e!important;
  border-radius:4px!important;
  padding:2px 9px!important;
  box-shadow:inset 0 0 0 1px rgba(255,240,200,.22),0 2px 6px rgba(0,0,0,.4);
  text-shadow:0 1px 1px rgba(0,0,0,.45);
}
#tb-face{
  border-radius:4px!important;
  border:1.5px solid #d9b256!important;
  box-shadow:0 2px 6px rgba(0,0,0,.45);
}
#tb-season{
  display:inline-flex;align-items:center;gap:5px;
  padding:2px 9px 2px 7px;
  border-radius:999px;
  background:rgba(12,8,5,.38);
  border:1px solid rgba(201,162,74,.34);
  font-size:13px;
  color:#f2e5c6;
}
#tb-season .ui1206-ic svg{width:16px;height:16px}
#tb-place{
  color:#f3e7ca;
  font-size:13.5px;
}
#tb-sta{
  background:rgba(12,8,5,.36);
  border:1px solid rgba(201,162,74,.32);
  border-radius:999px;
  padding:2px 10px;
}
#tb-sta .bar{border-radius:999px;overflow:hidden;border-color:rgba(218,179,92,.55);background:rgba(0,0,0,.45)}
#tb-sta .bar i{border-radius:999px}
#tb-money{
  display:inline-flex!important;align-items:center;gap:6px;
  padding:3px 11px 3px 8px;
  border-radius:999px;
  background:linear-gradient(180deg,rgba(68,46,20,.62),rgba(34,22,10,.78));
  border:1px solid rgba(230,199,110,.55);
  box-shadow:inset 0 1px 0 rgba(255,240,190,.16);
  font-weight:700;
}
#tb-money::before{content:none!important}
#tb-money .ui1206-ic svg{width:17px;height:17px}
#snd-btn.snd{
  display:inline-flex!important;align-items:center;gap:5px;
  border-radius:999px!important;
  padding:4px 11px 4px 9px!important;
  background:rgba(24,15,10,.65)!important;
  border:1px solid rgba(201,162,74,.55)!important;
  color:#f4e6c4!important;
  transition:background .15s ease,border-color .15s ease,color .15s ease;
}
#snd-btn.snd:hover{background:rgba(82,52,32,.85)!important;border-color:#f2d27b!important;color:#fff7e2!important}
#snd-btn.snd.ui1206-muted{opacity:.78;border-color:rgba(160,135,98,.42)!important;color:#c9bba0!important}
#snd-btn.snd .ui1206-ic svg{width:14px;height:14px}

/* 일대기 칩 (#lifeChip): 상단바 체력 막대 겹침 해소 — #center 상단 중앙에 독립 배치 */
body:not(.tui3d) #lifeChip{
  position:absolute!important;
  top:8px!important;
  left:50%!important;
  transform:translateX(-50%)!important;
  z-index:4!important;
  display:inline-flex!important;align-items:center;gap:6px;
  padding:4px 14px 4px 10px!important;
  border-radius:999px!important;
  border:1px solid rgba(218,179,92,.65)!important;
  background:linear-gradient(180deg,rgba(36,23,14,.9),rgba(20,13,8,.92))!important;
  color:#f7ebd0!important;
  font:600 12.5px/1.35 var(--body),sans-serif!important;
  box-shadow:0 4px 14px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,240,196,.15)!important;
  max-width:min(430px,calc(100% - 420px))!important;
  transition:border-color .15s ease,background .15s ease;
}
body:not(.tui3d) #lifeChip:hover{
  border-color:#f3d684!important;
  background:linear-gradient(180deg,rgba(56,36,22,.94),rgba(32,20,12,.96))!important;
  color:#fff8e4!important;
}
body:not(.tui3d).ui-mode-town #lifeChip{
  left:auto!important;
  right:12px!important;
  transform:none!important;
  max-width:min(360px,40vw)!important;
}
#lifeChip .ui1206-ic{color:#e6c468}
#lifeChip .ui1206-ic svg{width:14px;height:14px}
@media (max-width:1100px){
  body:not(.tui3d) #lifeChip{max-width:min(340px,calc(100% - 260px))!important;top:40px!important}
}

/* === [#3] 고을 정보 창 (cityinfo8.js) 픽토그램 + 단일 슬림 탭 === */
.ci8{
  background:linear-gradient(180deg,rgba(255,250,238,.74),rgba(241,227,194,.62))!important;
  border:1px solid rgba(184,145,58,.7)!important;
  border-radius:7px!important;
  padding:10px 12px!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.55);
}
.ci8 > div:first-child{
  color:#382214;
  border-bottom:1px solid rgba(184,145,58,.35);
  padding-bottom:5px;
  margin-bottom:8px!important;
  letter-spacing:.03em;
}
.ui1206-ci8-row{
  display:flex;align-items:center;gap:8px;margin:4px 0!important;
  padding:2px 0;
  border-bottom:1px dashed rgba(138,109,47,.18);
  font-size:13px;
}
.ui1206-ci8-row:last-child{border-bottom:0}
.ui1206-ci8-ic{
  flex:0 0 24px!important;width:24px!important;height:24px!important;
  border-radius:5px!important;
  background:linear-gradient(180deg,#442b1c,#26170e)!important;
  border:1px solid #c9a24a!important;
  color:#f2d484!important;
  display:inline-flex!important;align-items:center;justify-content:center;
  box-shadow:0 1px 3px rgba(0,0,0,.28);
}
.ui1206-ci8-ic svg{width:14px;height:14px;display:block}
.ui1206-ci8-media{
  flex:0 0 214px;
  width:214px;
  display:flex;
  flex-direction:column;
  gap:6px;
  align-self:flex-start;
}
.ui1206-ci8-media .ci8-view-switch.ui1206-seg{
  display:grid!important;
  grid-template-columns:1fr 1fr!important;
  gap:3px!important;
  margin:0!important;
  padding:3px!important;
  width:100%!important;
  box-sizing:border-box;
  background:linear-gradient(180deg,#332015,#20130c)!important;
  border:1px solid #c9a24a!important;
  border-radius:6px!important;
  box-shadow:0 2px 6px rgba(0,0,0,.28);
}
.ui1206-ci8-media .ci8-view-switch.ui1206-seg .ci8-view-btn{
  display:inline-flex!important;align-items:center;justify-content:center;gap:4px;
  padding:5px 4px!important;
  font-size:12px!important;
  font-weight:700!important;
  line-height:1.15!important;
  border-radius:4px!important;
  border:1px solid transparent!important;
  background:transparent!important;
  color:#e4d5b4!important;
  white-space:nowrap;
  transition:background .14s ease,color .14s ease,border-color .14s ease;
}
.ui1206-ci8-media .ci8-view-switch.ui1206-seg .ci8-view-btn svg{width:13px;height:13px;flex:none}
.ui1206-ci8-media .ci8-view-switch.ui1206-seg .ci8-view-btn.on{
  background:linear-gradient(180deg,#b8462f,#8b2b1a)!important;
  color:#fff8e6!important;
  border-color:#e9c972!important;
  box-shadow:inset 0 1px 0 rgba(255,242,200,.28);
}
.ui1206-ci8-media .ci8-view-switch.ui1206-seg .ci8-view-btn:hover:not(.on){
  background:rgba(201,162,74,.2)!important;
  color:#f8dfa0!important;
}
.ui1206-ci8-media img{
  width:214px!important;
  height:214px!important;
  object-fit:cover;
  border-radius:6px!important;
  border:2px solid #7d5b28!important;
  box-shadow:0 4px 14px rgba(0,0,0,.28);
  display:block;
}

/* === [#4] 하단 독 명령 메뉴 (#cmd) — 웹 & 안드로이드 공용 (위로 열리는 플로팅 드로어) === */
body.ui1206-dock:not(.tui3d) #game:not([hidden]){
  height:100vh;height:100dvh!important;
  display:grid!important;
  grid-template-rows:auto minmax(0,1fr)!important;
  overflow:hidden;
}
body.ui1206-dock:not(.tui3d) #main{
  display:grid!important;
  grid-template-columns:minmax(0,1fr)!important;
  grid-template-rows:minmax(0,1fr) auto!important;
  min-height:0!important;
  height:100%!important;
}
body.ui1206-dock:not(.tui3d) #center{
  order:1!important;
  grid-row:1!important;
  height:auto!important;
  min-height:0!important;
  border-left:none!important;
  border-right:none!important;
  border-bottom:none!important;
}
body.ui1206-dock:not(.tui3d) #cmd{
  order:2!important;
  grid-row:2!important;
  position:relative!important;
  z-index:16!important;
  display:flex!important;
  flex-direction:row!important;
  flex-wrap:nowrap!important;
  align-items:stretch!important;
  justify-content:center!important;
  overflow:visible!important;
  background:linear-gradient(180deg,#3a2417 0%,#22140c 100%)!important;
  border-left:none!important;
  border-top:2px solid #c9a24a!important;
  box-shadow:0 -6px 24px rgba(0,0,0,.55),inset 0 1px 0 rgba(246,222,158,.24)!important;
  padding:7px max(12px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px))!important;
  gap:6px!important;
}
body.ui1206-dock:not(.tui3d) #cmd hr,body.ui1206-dock:not(.tui3d) #cmd > [hidden]{display:none!important}
body.ui1206-dock:not(.tui3d) #cmd > button,
body.ui1206-dock:not(.tui3d) #cmd > details.command-group{
  flex:1 1 0!important;
  max-width:154px;
  min-width:0;
  position:relative!important;
}
body.ui1206-dock:not(.tui3d) #cmd > button{
  display:flex!important;align-items:center;justify-content:center;gap:7px;
  padding:9px 8px!important;
  border-radius:7px!important;
  letter-spacing:.03em!important;
  font-size:13.5px!important;
  text-align:center!important;
  white-space:nowrap;
  background:linear-gradient(180deg,#563724,#392216)!important;
  border:1px solid rgba(196,156,74,.5)!important;
  box-shadow:inset 0 1px 0 rgba(255,236,184,.14),0 2px 6px rgba(0,0,0,.35);
  transition:border-color .14s ease,background .14s ease,color .14s ease,transform .12s ease;
}
body.ui1206-dock:not(.tui3d) #cmd > button:hover{
  border-color:#eccd78!important;
  background:linear-gradient(180deg,#69432b,#472b1b)!important;
  color:#ffeab2!important;
  transform:translateY(-1px);
}
body.ui1206-dock:not(.tui3d) #cmd > button.on{
  background:linear-gradient(180deg,#be4b31,#8c2c1b)!important;
  border-color:#f4d584!important;
  color:#fff8e6!important;
  box-shadow:inset 0 1px 0 rgba(255,240,200,.32),0 3px 10px rgba(0,0,0,.42)!important;
}
#cmd > button .ui1206-ic{color:#e6c468}
#cmd > button.on .ui1206-ic{color:#fff3cc}

body.ui1206-dock:not(.tui3d) #cmd .command-group{
  width:auto!important;
  border:none!important;
  border-radius:7px!important;
  background:transparent!important;
  overflow:visible!important;
  display:flex;
}
body.ui1206-dock:not(.tui3d) #cmd .command-group > summary{
  list-style:none;
  width:100%;
  display:flex!important;align-items:center;justify-content:center;gap:6px;
  padding:9px 8px!important;
  border-radius:7px!important;
  font-size:13.5px!important;
  color:#f4dc96!important;
  white-space:nowrap;
  background:linear-gradient(180deg,#563724,#392216)!important;
  border:1px solid rgba(196,156,74,.5)!important;
  box-shadow:inset 0 1px 0 rgba(255,236,184,.14),0 2px 6px rgba(0,0,0,.35);
  transition:background .14s ease,color .14s ease,border-color .14s ease,transform .12s ease;
  user-select:none;
}
#cmd .command-group > summary::-webkit-details-marker{display:none}
body.ui1206-dock:not(.tui3d) #cmd .command-group > summary:hover{
  border-color:#eccd78!important;
  background:linear-gradient(180deg,#69432b,#472b1b)!important;
  color:#fff2c6!important;
  transform:translateY(-1px);
}
body.ui1206-dock:not(.tui3d) #cmd .command-group[open] > summary{
  background:linear-gradient(180deg,#be4b31,#8c2c1b)!important;
  border-color:#f4d584!important;
  color:#fff8e6!important;
  box-shadow:inset 0 1px 0 rgba(255,240,200,.32),0 3px 10px rgba(0,0,0,.45)!important;
}
#cmd .command-group > summary .ui1206-ic{color:#e2be62}
body.ui1206-dock:not(.tui3d) #cmd .command-group[open] > summary .ui1206-ic{color:#fff4ce}
body.ui1206-dock:not(.tui3d) #cmd .command-group > summary::after{
  content:"";width:5.5px;height:5.5px;flex:none;margin-left:1px;margin-top:2px;
  border-right:1.7px solid currentColor;border-bottom:1.7px solid currentColor;
  transform:rotate(-135deg);transition:transform .16s ease;opacity:.85;
}
body.ui1206-dock:not(.tui3d) #cmd .command-group[open] > summary::after{
  margin-top:-2px;transform:rotate(45deg);
}

/* 하단 독에서 위로 열리는 플로팅 하위 메뉴 드로어 */
body.ui1206-dock:not(.tui3d) #cmd .command-group > .command-children{
  position:absolute!important;
  bottom:calc(100% + 10px)!important;
  left:50%;
  transform:translateX(-50%);
  width:max-content;
  min-width:196px;
  max-width:min(264px,calc(100vw - 20px));
  max-height:min(58vh,430px);
  overflow-y:auto!important;
  z-index:45!important;
  padding:8px!important;
  display:flex!important;flex-direction:column;gap:5px!important;
  background:linear-gradient(180deg,rgba(38,24,15,.97),rgba(20,12,8,.98))!important;
  border:1.5px solid #d9b45b!important;
  border-radius:10px!important;
  box-shadow:0 -12px 34px rgba(0,0,0,.72),0 0 0 1px rgba(246,222,158,.18)!important;
  scrollbar-width:thin;
  scrollbar-color:#9e7a35 #1c110a;
}
body.ui1206-dock:not(.tui3d) #cmd .command-group:not([open]) > .command-children{display:none!important}
body.ui1206-dock:not(.tui3d) #cmd .command-group > .command-children::-webkit-scrollbar{width:6px}
body.ui1206-dock:not(.tui3d) #cmd .command-group > .command-children::-webkit-scrollbar-track{background:#1b1009;border-radius:3px}
body.ui1206-dock:not(.tui3d) #cmd .command-group > .command-children::-webkit-scrollbar-thumb{background:#947131;border-radius:3px}
#cmd .command-children button,#cmd .command-subgroup button{
  width:100%!important;
  text-align:left!important;
  padding:7px 10px!important;
  border-radius:5px!important;
  font-size:12.5px!important;
  line-height:1.3!important;
  background:linear-gradient(180deg,rgba(78,50,34,.88),rgba(52,33,22,.92))!important;
  border:1px solid rgba(176,138,64,.38)!important;
  border-left:3px solid rgba(214,174,88,.62)!important;
  color:#f5e9ce!important;
}
#cmd .command-children button:hover:not(:disabled),#cmd .command-subgroup button:hover:not(:disabled){
  border-color:#eac974!important;
  border-left-color:#ffe598!important;
  background:linear-gradient(180deg,rgba(116,68,42,.95),rgba(80,46,28,.96))!important;
  color:#fff8e4!important;
}
#cmd .command-subgroup{
  border:1px solid rgba(186,147,68,.38)!important;
  border-radius:6px!important;
  padding:4px 5px!important;
  background:rgba(28,17,11,.65)!important;
}
#cmd .command-subgroup > summary{
  list-style:none;display:flex;align-items:center;
  font-size:12.5px!important;padding:5px 6px!important;color:#ebd088!important;
}
#cmd .command-subgroup > summary::-webkit-details-marker{display:none}
#cmd .command-subgroup > summary::after{
  content:"";margin-left:auto;width:5px;height:5px;
  border-right:1.5px solid #d4af59;border-bottom:1.5px solid #d4af59;
  transform:rotate(-45deg);transition:transform .14s ease;
}
#cmd .command-subgroup[open] > summary::after{transform:rotate(45deg)}

/* 안드로이드/모바일 세로·좁은 화면: 4×2 엄지 친화형 하단 그리드 + 전면 터치 최적화 */
@media (max-width:960px),(max-height:500px){
  #snd-btn.snd .ui1206-snd-lbl{display:none!important}
  #snd-btn.snd{padding:5px 9px!important;min-width:34px;justify-content:center}
}
@media (max-width:820px){
  html,body{height:100%!important}
  body.ui1206-dock:not(.tui3d) #game:not([hidden]){height:100dvh!important}
  body.ui1206-dock:not(.tui3d) #main{grid-template-columns:1fr!important;grid-template-rows:minmax(0,1fr) auto!important}
  body.ui1206-dock:not(.tui3d) #center{height:auto!important;min-height:0!important}
  body.ui1206-dock:not(.tui3d) #cmd{
    display:grid!important;
    grid-template-columns:repeat(4,minmax(0,1fr))!important;
    align-items:stretch!important;
    gap:5px!important;
    padding:6px max(8px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px))!important;
  }
  body.ui1206-dock:not(.tui3d) #cmd > button,
  body.ui1206-dock:not(.tui3d) #cmd > details.command-group{
    max-width:none!important;flex:none!important;width:100%!important;
  }
  body.ui1206-dock:not(.tui3d) #cmd > [hidden]{display:none!important}
  body.ui1206-dock:not(.tui3d) #cmd > details.command-group:not([hidden]){position:static!important;display:flex!important}
  body.ui1206-dock:not(.tui3d) #cmd > button,
  body.ui1206-dock:not(.tui3d) #cmd .command-group > summary{
    position:relative!important;
    width:100%!important;height:100%!important;box-sizing:border-box!important;
    flex-direction:column!important;justify-content:center!important;align-items:center!important;
    gap:3px!important;
    padding:7px 4px 6px!important;min-height:54px!important;
    border-radius:9px!important;
    font-size:clamp(10px,2.55vw,11.5px)!important;line-height:1.15!important;
    letter-spacing:-.015em!important;
    white-space:normal!important;word-break:keep-all;overflow-wrap:break-word;hyphens:auto;
    text-align:center!important;overflow:hidden;
  }
  body.ui1206-dock:not(.tui3d) #cmd > button:active,
  body.ui1206-dock:not(.tui3d) #cmd .command-group > summary:active{transform:scale(.96)!important}
  body.ui1206-dock:not(.tui3d) #cmd .command-group > summary::after{
    position:absolute;top:5px;right:5px;margin:0!important;width:4.5px;height:4.5px;
  }
  body.ui1206-dock:not(.tui3d) #cmd .ui1206-ic svg{width:18px;height:18px}
  /* 4×2 그리드 어느 줄을 눌러도 독 전체 바로 위로 깔끔한 2열 터치 시트 전개 */
  body.ui1206-dock:not(.tui3d) #cmd .command-group > .command-children{
    left:8px!important;right:8px!important;
    bottom:calc(100% + 8px)!important;
    transform:none!important;
    width:auto!important;min-width:0!important;max-width:none!important;
    max-height:min(54dvh,420px)!important;
    display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;
    gap:6px!important;padding:9px!important;
    -webkit-overflow-scrolling:touch;
  }
  body.ui1206-dock:not(.tui3d) #cmd .command-children > .dynamic-commands{display:contents!important}
  body.ui1206-dock:not(.tui3d) #cmd .command-children button,
  body.ui1206-dock:not(.tui3d) #cmd .command-subgroup button{
    min-height:44px!important;padding:9px 10px!important;
    font-size:13px!important;line-height:1.22!important;
    display:flex!important;align-items:center!important;justify-content:flex-start!important;
    word-break:keep-all;
  }
  body.ui1206-dock:not(.tui3d) #cmd .command-subgroup{grid-column:1/-1!important;padding:6px!important}
  body.ui1206-dock:not(.tui3d) #cmd .command-subgroup > summary{min-height:40px!important;padding:7px 8px!important;font-size:13px!important}
  body.ui1206-dock:not(.tui3d) #cmd .command-subgroup button{margin-top:5px}

  /* 팝업 창(#win) · 터치 대상 확장 */
  body:not(.tui3d) #win{
    right:6px!important;left:6px!important;width:auto!important;
    top:6px!important;bottom:6px!important;max-height:calc(100% - 12px)!important;
  }
  #win .win-title{padding:8px 12px!important;font-size:15.5px!important}
  #win .win-title .x{width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;font-size:18px!important}
  #win .win-body{padding:10px 12px!important;-webkit-overflow-scrolling:touch}
  #win .act{min-height:44px!important;padding:10px 12px!important;font-size:14px!important}
  #win .opt,#win .tbl button,#win .tb button,#win .mini-btn,#win .rtab,#win .rchip{
    min-height:38px!important;padding:6px 10px!important;font-size:13px!important;
  }
  #map-tools button{min-width:40px!important;min-height:38px!important;font-size:14px!important;border-radius:7px!important}
  #create .btn,#title .btn,#ending .end-btns .btn{min-height:44px!important}
  #create .pbtn,#create .ctab{min-height:36px!important;padding:6px 10px!important}
  #create .mini{width:34px!important;height:34px!important;font-size:16px!important}
}

/* 안드로이드 세로 소형 화면(≤680px): 상단바 2줄 압축 · 대화창 1열 큰 버튼 · 하단 위젯 좌우 분리 */
@media (max-width:680px){
  #topbar{
    padding:4px max(8px,env(safe-area-inset-right,0px)) 5px max(8px,env(safe-area-inset-left,0px))!important;
    gap:4px 6px!important;font-size:12px!important;
  }
  #tb-face{width:28px!important;height:34px!important}
  #topbar .seal{padding:1px 6px!important;font-size:11px!important}
  #tb-date,#tb-place{font-size:12px!important}
  #tb-season,#tb-sta,#tb-money{padding:2px 7px!important;font-size:11.5px!important;gap:4px!important}
  #tb-sta .bar{width:54px!important;height:7px!important}
  #tb-money .ui1206-ic svg,#tb-season .ui1206-ic svg{width:14px;height:14px}
  #viewlabel{
    left:8px!important;top:8px!important;
    box-sizing:border-box!important;
    padding:4px 8px!important;font-size:11.5px!important;
    max-width:calc(100% - 138px)!important;
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  }
  body:not(.tui3d).ui-mode-town #lifeChip{
    top:8px!important;right:8px!important;left:auto!important;transform:none!important;
    padding:4px 10px 4px 8px!important;min-height:30px!important;
    font-size:11.5px!important;max-width:118px!important;
  }
  body:not(.tui3d):not(.ui-mode-town) #lifeChip{
    top:42px!important;left:8px!important;right:auto!important;transform:none!important;
    padding:4px 10px 4px 8px!important;min-height:30px!important;font-size:11.5px!important;
  }
  body.ui1206-dock:not(.tui3d) #center > #town-act-bar{
    bottom:8px!important;left:8px!important;
    padding:4px 6px!important;gap:4px!important;
    max-width:calc(100% - 116px)!important;
  }
  #town-act-bar button{min-height:36px!important;padding:5px 8px!important;font-size:11px!important;gap:4px!important}
  #ui1206-sijin{
    left:8px!important;bottom:8px!important;
    min-width:92px!important;height:40px!important;padding:0 9px 0 6px!important;gap:6px!important;
  }
  #ui1206-sijin.town-stack{bottom:8px!important;right:8px!important;left:auto!important}
  #ui1206-sijin .sj-main{font-size:12px!important}
  #ui1206-sijin .sj-sub{font-size:10px!important}

  /* 대화창(#msg) — 스마트폰 엄지 터치 최적화 (전체 폭 46px 선택지) */
  #msg,#msg.m23-ask,#msg:not(.m23-ask){
    width:calc(100vw - 16px)!important;max-width:none!important;
    padding:14px 14px 16px!important;max-height:78dvh!important;gap:10px!important;
  }
  #msg .msg-face canvas{width:58px!important;height:70px!important}
  #msg .msg-name{font-size:13.5px!important;margin-bottom:7px!important}
  #msg .msg-text{font-size:14.5px!important;line-height:1.62!important;text-align:left!important}
  #msg .msg-choices,#msg.m23-ask #msgchoices{
    flex-direction:column!important;align-items:stretch!important;
    gap:8px!important;margin-top:12px!important;
  }
  #msg .choice,#msg.m23-ask #msgchoices .choice{
    width:100%!important;min-width:0!important;min-height:46px!important;
    padding:10px 14px!important;font-size:14.5px!important;
    justify-content:center;text-align:left!important;
  }
  #msg .choice:active{transform:scale(.98)!important}
}

/* 고을 정보(.ci8) 좁은 화면: 이미지/탭 상단 1열 정렬, 하단 항목은 가로 1줄 유지 */
@media (max-width:600px){
  .ci8 > div[style*="display:flex"],.ci8 > div[style*="display: flex"]{flex-direction:column!important}
  .ui1206-ci8-row{flex-direction:row!important;align-items:center!important}
  .ui1206-ci8-media{width:100%!important;flex:1 1 auto!important;max-width:270px;margin:0 auto 8px;order:-1}
  .ui1206-ci8-media img{width:100%!important;height:auto!important;aspect-ratio:1/1}
  .ui1206-ci8-media .ci8-view-switch.ui1206-seg .ci8-view-btn{min-height:38px!important;font-size:13px!important}
}

/* 안드로이드 가로 모드(높이 ≤500px): 상단바·하단 독 모두 슬림 1줄로 캔버스 극대화 */
@media (max-height:500px) and (min-width:560px){
  #topbar{
    padding:3px max(10px,env(safe-area-inset-right,0px)) 3px max(10px,env(safe-area-inset-left,0px))!important;
    gap:3px 7px!important;font-size:12px!important;
  }
  #tb-face{width:24px!important;height:30px!important}
  #topbar .seal{padding:1px 6px!important;font-size:11px!important}
  #tb-date,#tb-place{font-size:12px!important}
  #tb-season,#tb-sta,#tb-money{padding:2px 7px!important;font-size:11.5px!important}
  #tb-sta .bar{width:64px!important;height:7px!important}
  body.ui1206-dock:not(.tui3d) #cmd{
    display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;
    gap:5px!important;
    padding:4px max(8px,env(safe-area-inset-right,0px)) max(5px,env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px))!important;
  }
  body.ui1206-dock:not(.tui3d) #cmd > button,
  body.ui1206-dock:not(.tui3d) #cmd > details.command-group{
    flex:1 1 0!important;max-width:140px!important;width:auto!important;position:relative!important;
  }
  body.ui1206-dock:not(.tui3d) #cmd > button,
  body.ui1206-dock:not(.tui3d) #cmd .command-group > summary{
    flex-direction:row!important;gap:5px!important;
    min-height:40px!important;padding:6px 5px!important;
    font-size:12px!important;white-space:nowrap!important;border-radius:7px!important;
  }
  body.ui1206-dock:not(.tui3d) #cmd .command-group > summary::after{
    position:static!important;margin-left:1px!important;margin-top:2px!important;
  }
  body.ui1206-dock:not(.tui3d) #cmd .command-group[open] > summary::after{margin-top:-2px!important}
  body.ui1206-dock:not(.tui3d) #cmd .command-group > .command-children{
    left:50%!important;right:auto!important;width:max-content!important;
    min-width:190px!important;max-width:min(280px,calc(100vw - 20px))!important;
    max-height:min(66dvh,250px)!important;
    display:flex!important;flex-direction:column!important;gap:4px!important;padding:7px!important;
  }
  body.ui1206-dock:not(.tui3d) #cmd .command-children button,
  body.ui1206-dock:not(.tui3d) #cmd .command-subgroup button{min-height:38px!important;padding:6px 9px!important;font-size:12px!important}
  body:not(.tui3d).ui-mode-town #lifeChip{top:6px!important;right:10px!important}
  #ui1206-sijin.town-stack{bottom:54px!important;left:10px!important;right:auto!important}
  body.ui1206-dock:not(.tui3d) #center > #town-act-bar{bottom:8px!important;left:10px!important;padding:4px 6px!important}
  #town-act-bar button{padding:4px 9px!important;font-size:11.5px!important}
}

/* === [#5] 일반 팝업 창 (#win) 전통 프레임 통일 & 세력 배지 === */
#win{
  background:linear-gradient(180deg,#f5ebd2 0%,#ebddb9 100%)!important;
  border:3px solid #3c2416!important;
  outline:1.5px solid #d6b159!important;
  border-radius:7px!important;
  box-shadow:0 20px 54px rgba(0,0,0,.64),inset 0 0 0 1px rgba(255,250,232,.72)!important;
  overflow:hidden;
}
#win > .ui1206-c{width:11px;height:11px;opacity:.75}
#win > .ui1206-c.tl{left:3px;top:3px}#win > .ui1206-c.tl::before{width:10px}#win > .ui1206-c.tl::after{height:10px}
#win > .ui1206-c.tr{right:3px;top:3px}#win > .ui1206-c.tr::before{width:10px}#win > .ui1206-c.tr::after{height:10px}
#win > .ui1206-c.bl{left:3px;bottom:3px}#win > .ui1206-c.bl::before{width:10px}#win > .ui1206-c.bl::after{height:10px}
#win > .ui1206-c.br{right:3px;bottom:3px}#win > .ui1206-c.br::before{width:10px}#win > .ui1206-c.br::after{height:10px}
#win .win-title{
  background:linear-gradient(180deg,#523421 0%,#331f13 65%,#28170e 100%)!important;
  border-bottom:2px solid #c9a24a!important;
  padding:10px 18px!important;
  color:#f5d888!important;
  text-shadow:0 1px 2px rgba(0,0,0,.6);
  box-shadow:inset 0 1px 0 rgba(255,236,184,.16);
}
#win .win-title .x{
  border-radius:5px!important;
  border:1px solid rgba(214,174,88,.62)!important;
  background:rgba(22,13,8,.5)!important;
  color:#f3e4c2!important;
  display:grid;place-items:center;
  transition:background .14s ease,border-color .14s ease,color .14s ease;
}
#win .win-title .x:hover{
  background:#a83b28!important;
  border-color:#f6d98a!important;
  color:#fff!important;
}
#win .win-body{
  scrollbar-width:thin;
  scrollbar-color:#b38f47 #e4d4ae;
}
#win .win-body::-webkit-scrollbar{width:7px}
#win .win-body::-webkit-scrollbar-track{background:#e4d4ae;border-radius:4px}
#win .win-body::-webkit-scrollbar-thumb{background:#ad8a45;border-radius:4px}
#win .win-body h4{
  display:flex;align-items:center;gap:7px;
  border-bottom:1px solid rgba(168,64,46,.22);
  padding-bottom:4px;
  margin:14px 0 7px!important;
}
#win .win-body h4::before{
  content:"";width:4px;height:13px;border-radius:2px;background:#a8402e;flex:none;
}
#win .act{
  border-radius:5px!important;
  box-shadow:0 1px 3px rgba(42,30,20,.08);
  transition:background .14s ease,border-color .14s ease,transform .12s ease,box-shadow .14s ease;
}
#win .act:hover:not(:disabled){
  background:#fffdf6!important;
  box-shadow:0 3px 10px rgba(42,30,20,.14);
  transform:translateY(-1px);
}
#win .tbl tr:hover td{background:rgba(201,162,74,.11)}
#win .ui1206-pillbox{
  display:flex!important;flex-wrap:wrap;gap:5px;
  max-height:175px;overflow-y:auto;
  padding:7px;margin:4px 0 8px;
  background:rgba(42,30,20,.05);
  border:1px solid rgba(184,145,58,.36);
  border-radius:6px;
}
#win .pill{
  display:inline-flex!important;align-items:center;gap:6px;
  border-radius:999px!important;
  padding:3px 10px 3px 7px!important;
  margin:0!important;
  background:#fcf6e8!important;
  font-size:12px!important;
  font-weight:600;
  color:#2b1e13;
  box-shadow:0 1px 2px rgba(42,30,20,.09);
}
#win .pill .ui1206-dot{
  width:9px;height:9px;border-radius:50%;flex:none;
  border:1px solid rgba(36,22,15,.4);
  box-shadow:0 0 0 1px rgba(255,250,235,.7);
}
#win .pill.ui1206-war{
  background:#fce8e3!important;
  color:#8f2418!important;
  border-color:#c64330!important;
}

/* === [#7] 3D 마을 이름표(.t3-lab) 현판 통일 === */
.t3-lab{
  background:linear-gradient(180deg,rgba(56,34,21,.94),rgba(30,18,11,.96))!important;
  border:1.5px solid #d4af59!important;
  border-radius:5px!important;
  padding:3px 10px!important;
  box-shadow:0 3px 10px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,238,188,.22);
}
.t3-lab:hover,.t3-lab.near{
  background:linear-gradient(180deg,#e4be64,#b88c32)!important;
  color:#24140a!important;
  border-color:#fff0be!important;
}

/* === [#8] 좌하단 건설/파괴(#town-act-bar) & 12시진 시계(#ui1206-sijin) — #center 안쪽 도킹 === */
body.ui1206-dock:not(.tui3d) #center > #town-act-bar{
  position:absolute!important;
  bottom:12px!important;
  left:12px!important;
  z-index:4!important;
}
#town-act-bar{
  background:linear-gradient(180deg,rgba(34,22,14,.94),rgba(19,12,8,.96))!important;
  border:1.5px solid rgba(214,174,88,.68)!important;
  border-radius:10px!important;
  padding:5px 8px!important;
  gap:6px!important;
  box-shadow:0 6px 20px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,240,196,.16)!important;
  z-index:12!important;
}
#town-act-bar button{
  display:inline-flex!important;align-items:center;gap:6px;
  font-family:var(--display),sans-serif!important;
  font-size:12.5px!important;
  padding:5px 11px!important;
  border-radius:6px!important;
  transition:filter .14s ease,border-color .14s ease,transform .12s ease;
}
#town-act-bar #tb-unified{
  background:linear-gradient(180deg,#356b48,#224930)!important;
  border:1px solid #d9b55c!important;
  color:#fff8e6!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.18);
}
#town-act-bar #tb-unified:hover{filter:brightness(1.1);transform:translateY(-1px)}
#town-act-bar #tb-lock-b,#town-act-bar #tb-lock-d{
  background:linear-gradient(180deg,rgba(52,38,28,.9),rgba(32,22,16,.94))!important;
  border:1px solid rgba(186,154,96,.42)!important;
  color:#cbbca0!important;
}
#town-act-bar .ui1206-ic svg{width:14px;height:14px}

#ui1206-sijin{
  position:absolute;
  left:12px;
  bottom:10px;
  z-index:4;
  pointer-events:none;
  display:none;
  align-items:center;
  gap:8px;
  min-width:116px;
  height:38px;
  padding:0 12px 0 8px;
  box-sizing:border-box;
  border-radius:9px;
  background:linear-gradient(180deg,rgba(34,22,14,.94),rgba(18,11,7,.96));
  border:1.5px solid rgba(214,174,88,.72);
  box-shadow:0 4px 14px rgba(0,0,0,.46),inset 0 1px 0 rgba(255,240,196,.16);
  color:#fae5a8;
  font-family:"Gowun Batang",var(--display),serif;
}
#ui1206-sijin.show{display:inline-flex}
#ui1206-sijin.town-stack{bottom:64px;left:12px}
#ui1206-sijin .sj-dial{
  width:24px;height:24px;border-radius:50%;flex:none;
  display:grid;place-items:center;
  background:radial-gradient(circle at 35% 35%,rgba(255,230,150,.18),rgba(12,8,5,.75));
  border:1px solid rgba(218,179,92,.55);
}
#ui1206-sijin .sj-dial svg{width:20px;height:20px;display:block}
#ui1206-sijin .sj-txt{display:flex;flex-direction:column;line-height:1.15}
#ui1206-sijin .sj-main{font-size:13.5px;font-weight:700;color:#ffe6a0;letter-spacing:.04em}
#ui1206-sijin .sj-sub{font-family:var(--body),sans-serif;font-size:10.5px;color:#cbbba0;white-space:nowrap}

/* === [#8 & #10] 엔딩·전투·타이틀·컷신 중 좌하단 바 / 일대기 자동 숨김 === */
body.ui-scene-hide #town-act-bar,
body.ui-scene-hide #lifeChip,
body.ui-scene-hide #ui1206-sijin,
body.tui3d #ui1206-sijin{
  display:none!important;
}

/* === [#10] 엔딩·대화·팝업 중 카드 알림 겹침 방지 & 엔딩 카드 왕실 교지 격상 === */
body.ui-ending-on .ach-note,
body.msg-on .ach-note,
body.ui-win-on .ach-note,
body.ui-ending-on #cpop1126,
body.msg-on #cpop1126,
body.ui-win-on #cpop1126{
  left:auto!important;
  right:18px!important;
  top:64px!important;
  transform:scale(.72)!important;
  transform-origin:top right!important;
  box-shadow:0 10px 28px rgba(0,0,0,.55)!important;
}
body.ui-ending-on .ach-note,
body.ui-ending-on #cpop1126{
  top:18px!important;
}
body.ui-ending-on #cpop1126.on,
body.msg-on #cpop1126.on,
body.ui-win-on #cpop1126.on{
  transform:scale(.72)!important;
}
#ending .end-card{
  background:radial-gradient(ellipse at top,#faf1db 0%,#efe0bc 70%,#e2cea0 100%)!important;
  border:3px solid #3c2416!important;
  outline:2px solid #d9b45b!important;
  border-radius:10px!important;
  padding:34px 30px 28px!important;
  width:min(560px,94vw)!important;
  box-shadow:0 26px 70px rgba(0,0,0,.78),inset 0 0 0 6px #efe0bc,inset 0 0 0 7.5px rgba(186,144,58,.55)!important;
}
#ending .end-card::before,#ending .end-card::after{
  content:"";position:absolute;left:-10px;right:-10px;height:9px;
  background:linear-gradient(180deg,#6e472c,#2f1c11);
  border:1.5px solid #d4af59;border-radius:4px;
  box-shadow:0 3px 10px rgba(0,0,0,.5);
}
#ending .end-card::before{top:-6px}
#ending .end-card::after{bottom:-6px}
#ending .end-seal{
  right:22px!important;top:20px!important;
  width:52px!important;height:52px!important;
  border:3px solid #a8281c!important;
  border-radius:6px!important;
  background:rgba(168,40,28,.07);
  color:#a8281c!important;
  box-shadow:inset 0 0 0 2px rgba(168,40,28,.35),0 2px 8px rgba(130,30,20,.2);
  font-weight:700;
}
#ending .end-card h2{
  font-size:32px!important;
  letter-spacing:.08em;
  color:#8f2519!important;
  text-shadow:0 1px 0 rgba(255,248,224,.8);
  padding-bottom:10px;
  margin-bottom:12px!important;
  border-bottom:1.5px solid rgba(184,142,58,.55);
}
#ending .end-card p{
  color:#342316;
  font-size:14.5px;
  word-break:keep-all;
  margin:0 0 14px;
}
#ending .end-card dl{
  display:grid!important;
  grid-template-columns:repeat(2,minmax(0,1fr))!important;
  gap:6px 10px!important;
  background:rgba(58,36,20,.055);
  border:1px solid rgba(184,142,58,.42);
  border-radius:6px;
  padding:10px 12px;
  margin:14px 0 20px!important;
}
#ending .end-card dl .ui1206-dl-item{
  display:flex;justify-content:space-between;align-items:baseline;gap:8px;
  padding:4px 8px;
  border-radius:4px;
  background:rgba(255,250,238,.72);
  border:1px solid rgba(184,142,58,.24);
}
#ending .end-card dt{font-size:12px!important;color:#6e5234!important;white-space:nowrap}
#ending .end-card dd{font-size:13.5px!important;font-weight:700;color:#26170d;text-align:right;font-variant-numeric:tabular-nums}
#ending .end-btns .btn{
  padding:.65em 1.5em!important;
  border-radius:6px!important;
  font-size:15px!important;
  box-shadow:0 4px 14px rgba(0,0,0,.28);
}
@media (max-width:560px){
  #ending .end-card dl{grid-template-columns:1fr!important}
}
`;

  function injectCss() {
    if ($('#ui1206-css')) return;
    const s = document.createElement('style');
    s.id = 'ui1206-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function ensureCorners(el) {
    if (!el || el.querySelector(':scope > .ui1206-c')) return;
    for (const pos of ['tl', 'tr', 'bl', 'br']) {
      const sp = document.createElement('span');
      sp.className = 'ui1206-c ' + pos;
      sp.setAttribute('aria-hidden', 'true');
      el.appendChild(sp);
    }
  }

  function setLeadingIcon(el, svgHtml) {
    if (!el) return;
    let span = el.querySelector(':scope > .ui1206-ic');
    if (!span) {
      span = document.createElement('span');
      span.className = 'ui1206-ic';
      el.prepend(span);
    }
    if (span._svg !== svgHtml) {
      span._svg = svgHtml;
      span.innerHTML = svgHtml;
    }
  }

  /* ---------- [#2] 상단바 아이콘 & 일대기 칩 도킹 ---------- */
  function pickWeatherSvg() {
    try {
      const k = typeof wxNow === 'function' ? wxNow().k : 'clear';
      if (k === 'clear') {
        const night = typeof sunAt === 'function' && typeof gH === 'function' && sunAt(gH()).alt < 0;
        return night ? ICONS.wx_night : ICONS.wx_clear;
      }
      if (k === 'cloud') return ICONS.wx_cloud;
      if (k === 'rain' || k === 'jang') return ICONS.wx_rain;
      if (k === 'storm') return ICONS.wx_storm;
      if (k === 'typhoon') return ICONS.wx_typhoon;
      if (k === 'snow' || k === 'blizzard') return ICONS.wx_snow;
    } catch (e) {}
    return ICONS.wx_clear;
  }

  function stripLeadingSymbols(el) {
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === 3) {
        const cleaned = node.nodeValue.replace(/^[\s☀☁☂⛈☔🌀❄🌨🌙🔒🏗️💥]+/u, '');
        if (cleaned !== node.nodeValue) node.nodeValue = cleaned;
        break;
      }
    }
  }

  function decorateTopbar() {
    try {
      const sea = $('#tb-season');
      if (sea) {
        stripLeadingSymbols(sea);
        setLeadingIcon(sea, pickWeatherSvg());
      }
      const mon = $('#tb-money');
      if (mon) {
        setLeadingIcon(mon, ICONS.coin);
      }
      const snd = $('#snd-btn');
      if (snd) {
        let on = true;
        try { if (typeof AUD !== 'undefined' && AUD) on = !!AUD.on; } catch (e) {}
        snd.classList.toggle('ui1206-muted', !on);
        setLeadingIcon(snd, on ? ICONS.sndOn : ICONS.sndOff);
        // 좁은 모바일 화면에서 아이콘 전용으로 압축할 수 있도록 텍스트 노드를 span으로 감싼다
        const textNodes = Array.from(snd.childNodes).filter(n => n.nodeType === 3 && n.nodeValue.trim());
        if (textNodes.length) {
          const txt = textNodes.map(n => n.nodeValue.trim()).join(' ');
          textNodes.forEach(n => n.remove());
          let lbl = snd.querySelector(':scope > .ui1206-snd-lbl');
          if (!lbl) {
            lbl = document.createElement('span');
            lbl.className = 'ui1206-snd-lbl';
            snd.appendChild(lbl);
          }
          lbl.textContent = txt;
          snd.setAttribute('aria-label', txt);
          snd.title = txt;
        }
      }
    } catch (e) {}
  }

  function syncLifeChip() {
    try {
      const lc = $('#lifeChip');
      if (!lc) return;
      setLeadingIcon(lc, ICONS.scroll);
      const cen = $('#center');
      if (!document.body.classList.contains('tui3d') && cen && lc.parentElement !== cen) {
        cen.appendChild(lc);
      } else if (document.body.classList.contains('tui3d') && lc.parentElement !== document.body) {
        document.body.appendChild(lc);
      }
    } catch (e) {}
  }

  /* ---------- [#3 & #5] 팝업 창(#win): 고을 정보 픽토그램 + 탭 교정 + 세력 배지 ---------- */
  function enhanceCityInfo(win) {
    const ci8 = win.querySelector('.ci8');
    if (!ci8) return;

    // 1) 한자 원형 배지 → 전통 금선 픽토그램
    ci8.querySelectorAll('div').forEach(row => {
      if (row.dataset.ui1206Row) return;
      const b0 = row.firstElementChild;
      if (!b0 || b0.tagName !== 'B') return;
      const ch = (b0.textContent || '').trim();
      const svg = ICONS['ci_' + ch];
      if (!svg) return;
      row.dataset.ui1206Row = '1';
      row.classList.add('ui1206-ci8-row');
      b0.className = 'ui1206-ci8-ic';
      b0.removeAttribute('style');
      b0.title = ch;
      b0.innerHTML = svg;
    });

    // 2) 깨진 성곽 지도 / 3D 성 전경 탭 수직 칼럼으로 단일 통합
    const img = ci8.querySelector('img');
    if (!img) return;
    ci8.dataset.enhanced = '1'; // ui1122 enhanceCityWin 중복 생성 차단

    if (!img.dataset.origMapSrc && img.src) img.dataset.origMapSrc = img.src;
    const mapSrc = img.dataset.origMapSrc || img.src || '';
    const viewSrc = mapSrc.indexOf('_map.jpg') !== -1
      ? mapSrc.replace('_map.jpg', '_view.jpg')
      : (mapSrc.indexOf('_map.') !== -1 ? mapSrc.replace('_map.', '_view.') : '');

    // 기존 ui1122 탭 텍스트 확보 후 중복 탭 모두 제거
    let [lblMap, lblView] = tabLabels();
    const oldBars = $$('.ci8-tabs, .ci8-view-switch', ci8).filter(b => !b.classList.contains('ui1206-seg'));
    for (const bar of oldBars) {
      const btns = $$('button', bar);
      if (btns.length >= 2) {
        const a = (btns[0].textContent || '').trim();
        const b = (btns[1].textContent || '').trim();
        if (a) lblMap = a;
        if (b) lblView = b;
      }
      bar.remove();
    }

    let media = ci8.querySelector('.ui1206-ci8-media');
    if (!media) {
      media = document.createElement('div');
      media.className = 'ui1206-ci8-media';
      if (img.parentElement) img.parentElement.insertBefore(media, img);
      media.appendChild(img);
    }

    if (viewSrc && !media.querySelector('.ui1206-seg')) {
      const seg = document.createElement('div');
      seg.className = 'ci8-view-switch ui1206-seg';
      const bMap = document.createElement('button');
      bMap.type = 'button';
      bMap.className = 'ci8-view-btn on';
      bMap.dataset.mode = 'map';
      bMap.innerHTML = ICONS.tabMap + '<span></span>';
      bMap.querySelector('span').textContent = lblMap;

      const bView = document.createElement('button');
      bView.type = 'button';
      bView.className = 'ci8-view-btn';
      bView.dataset.mode = 'view';
      bView.innerHTML = ICONS.tab3d + '<span></span>';
      bView.querySelector('span').textContent = lblView;

      seg.appendChild(bMap);
      seg.appendChild(bView);
      media.prepend(seg);

      const activate = mode => {
        bMap.classList.toggle('on', mode === 'map');
        bView.classList.toggle('on', mode === 'view');
        img.onerror = () => {
          if (mode === 'view' && img.src !== mapSrc) {
            img.onerror = null;
            img.src = mapSrc;
            bMap.classList.add('on');
            bView.classList.remove('on');
          }
        };
        img.src = mode === 'view' ? viewSrc : mapSrc;
      };
      bMap.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); activate('map'); });
      bView.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); activate('view'); });
    }
  }

  function enhancePills(win) {
    const body = win.querySelector('.win-body');
    if (!body) return;
    body.querySelectorAll('p').forEach(p => {
      const pills = p.querySelectorAll(':scope > .pill');
      if (pills.length >= 4) p.classList.add('ui1206-pillbox');
    });
    body.querySelectorAll('.pill').forEach(pill => {
      if (pill.dataset.ui1206Pill) return;
      pill.dataset.ui1206Pill = '1';
      const bc = pill.style && pill.style.borderColor;
      if (bc) {
        const dot = document.createElement('span');
        dot.className = 'ui1206-dot';
        dot.style.background = bc;
        pill.prepend(dot);
      }
      if (/전쟁|War|戦争|战争|戰爭|Guerra|Krieg|Guerre|Война|Savaş|Perang|Wojna|Війна|สงคราม|Chiến|حرب/i.test(pill.textContent || '')) {
        pill.classList.add('ui1206-war');
      }
    });
  }

  function setupWinObserver() {
    const win = $('#win');
    if (!win) return;
    ensureCorners(win);
    let busy = false;
    const run = () => {
      if (busy || win.hidden) return;
      busy = true;
      try {
        ensureCorners(win);
        enhanceCityInfo(win);
        enhancePills(win);
      } catch (e) {} finally {
        busy = false;
      }
    };
    const mo = new MutationObserver(() => {
      mo.disconnect();
      run();
      mo.observe(win, { attributes: true, attributeFilter: ['hidden', 'data-title'], childList: true, subtree: true });
    });
    mo.observe(win, { attributes: true, attributeFilter: ['hidden', 'data-title'], childList: true, subtree: true });
    run();
  }

  /* ---------- [#4] 우측 명령 메뉴 (#cmd) 아이콘 주입 ---------- */
  function decorateCmd() {
    const nav = $('#cmd');
    if (!nav) return;
    nav.querySelectorAll(':scope > button[data-mode]').forEach(btn => {
      const m = btn.dataset.mode;
      const svg = ICONS['mode_' + m];
      if (svg) setLeadingIcon(btn, svg);
    });
    const saveBtn = nav.querySelector('#btn-save');
    if (saveBtn) setLeadingIcon(saveBtn, ICONS.cmd_save);

    // 최상위 추가 버튼(예: 부대 / Corps 등)에도 누락 없이 아이콘 부여
    nav.querySelectorAll(':scope > button').forEach(btn => {
      if (btn.querySelector(':scope > .ui1206-ic')) return;
      if (btn.id === 'btn-save' || btn.dataset.cmd === 'save') {
        setLeadingIcon(btn, ICONS.cmd_save);
      } else {
        setLeadingIcon(btn, ICONS.cmd_corps);
      }
    });

    nav.querySelectorAll('details.command-group').forEach(d => {
      const grp = d.dataset.group;
      const sum = d.querySelector(':scope > summary');
      const svg = ICONS['grp_' + grp];
      if (sum && svg) setLeadingIcon(sum, svg);
    });
  }

  function clampDrawer(details) {
    try {
      const ch = details && details.querySelector(':scope > .command-children');
      if (!ch || !details.open) return;
      const isMobileSheet = window.innerWidth <= 820 && !(window.innerHeight <= 500 && window.innerWidth >= 560);
      if (isMobileSheet) {
        ch.style.left = '';
        ch.style.transform = '';
        return;
      }
      ch.style.left = '50%';
      ch.style.transform = 'translateX(-50%)';
      const r = ch.getBoundingClientRect();
      const pad = 10;
      let shift = 0;
      if (r.right > window.innerWidth - pad) shift = (window.innerWidth - pad) - r.right;
      else if (r.left < pad) shift = pad - r.left;
      if (shift) ch.style.transform = `translateX(calc(-50% + ${Math.round(shift)}px))`;
    } catch (e) {}
  }

  function closeAllCmdDrawers(except) {
    $$('#cmd details.command-group[open]').forEach(d => {
      if (d !== except) d.open = false;
    });
  }

  function setupCmdObserver() {
    const nav = $('#cmd');
    if (!nav) return;
    decorateCmd();
    // 시작 시 하단 독 위로 드로어가 열려 화면을 가리지 않도록 접어 둔다
    closeAllCmdDrawers();

    // 아코디언(한 번에 하나만 열림) + 화면 좌우 경계 클램프 + 버튼 클릭 시 자동 닫힘
    nav.addEventListener('toggle', e => {
      const d = e.target;
      if (!d || !d.matches || !d.matches('details.command-group')) return;
      if (d.open) {
        closeAllCmdDrawers(d);
        requestAnimationFrame(() => clampDrawer(d));
      }
    }, true);

    nav.addEventListener('click', e => {
      const btn = e.target && e.target.closest ? e.target.closest('.command-children button, #cmd > button') : null;
      if (btn) setTimeout(() => closeAllCmdDrawers(), 0);
    });

    document.addEventListener('pointerdown', e => {
      if (!nav.contains(e.target)) closeAllCmdDrawers();
    }, true);

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeAllCmdDrawers();
    });

    window.addEventListener('resize', () => {
      $$('#cmd details.command-group[open]').forEach(clampDrawer);
    });

    const mo = new MutationObserver(() => {
      mo.disconnect();
      try { decorateCmd(); } catch (e) {}
      mo.observe(nav, { childList: true, subtree: false });
    });
    mo.observe(nav, { childList: true, subtree: false });
  }

  /* ---------- [#8] 좌하단 건설/파괴(#town-act-bar) 이모지 → 전통 SVG + #center 안쪽 도킹 ---------- */
  function decorateTownActBar() {
    const bar = $('#town-act-bar');
    if (!bar) return;
    // 하단 독(#cmd)과 겹치지 않도록 #center 안쪽 좌하단에 배치
    const cen = $('#center');
    if (!document.body.classList.contains('tui3d') && cen && bar.parentElement !== cen) {
      cen.appendChild(bar);
    } else if (document.body.classList.contains('tui3d') && bar.parentElement !== document.body) {
      document.body.appendChild(bar);
    }
    const uni = bar.querySelector('#tb-unified');
    if (uni && !uni.dataset.ui1206Btn) {
      uni.dataset.ui1206Btn = '1';
      uni.innerHTML = uni.innerHTML.replace(/[🏗️💥]+/gu, '').replace(/\s{2,}/g, ' ').trim();
      setLeadingIcon(uni, ICONS.build);
    }
    const lb = bar.querySelector('#tb-lock-b');
    if (lb && !lb.dataset.ui1206Btn) {
      lb.dataset.ui1206Btn = '1';
      lb.textContent = (lb.textContent || '').replace(/[🔒]+/gu, '').trim();
      setLeadingIcon(lb, ICONS.lock);
    }
    const ld = bar.querySelector('#tb-lock-d');
    if (ld && !ld.dataset.ui1206Btn) {
      ld.dataset.ui1206Btn = '1';
      ld.textContent = (ld.textContent || '').replace(/[🔒]+/gu, '').trim();
      setLeadingIcon(ld, ICONS.lock);
    }
  }

  /* ---------- [#8] 좌하단 12시진 시계 위젯 (#ui1206-sijin) ---------- */
  function buildMoonSvg(ph) {
    // 0 = 삭(그믐), 0.5 = 보름, 1 = 삭
    const illum = (1 - Math.cos(2 * Math.PI * ph)) / 2;
    if (illum > 0.94) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5" fill="#f7eed0" stroke="#c9a24a" stroke-width="1"/></svg>';
    }
    if (illum < 0.06) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5" fill="#23283d" stroke="#7d87a8" stroke-width="1"/></svg>';
    }
    const off = Math.cos(ph * 2 * Math.PI) * 14 * (ph < 0.5 ? 1 : -1);
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="ui1206m"><circle cx="12" cy="12" r="7.5"/></clipPath></defs>' +
      '<circle cx="12" cy="12" r="7.5" fill="#f7eed0"/>' +
      `<circle cx="${(12 - off).toFixed(1)}" cy="12" r="7.5" fill="#23283d" clip-path="url(#ui1206m)"/>` +
      '<circle cx="12" cy="12" r="7.5" fill="none" stroke="#c9a24a" stroke-width="1"/></svg>';
  }

  function buildSunSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="#ffd870" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="4.8" fill="#f6c756"/>' +
      '<path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>' +
      '</svg>';
  }

  let sijinEl = null;
  function updateSijinWidget() {
    try {
      const cen = $('#center');
      if (!cen) return;
      if (!sijinEl) {
        sijinEl = document.createElement('div');
        sijinEl.id = 'ui1206-sijin';
        sijinEl.innerHTML = '<div class="sj-dial"></div><div class="sj-txt"><span class="sj-main"></span><span class="sj-sub"></span></div>';
        cen.appendChild(sijinEl);
      }
      const inGame = typeof G !== 'undefined' && G && G.p && $('#game') && !$('#game').hidden;
      const mode = typeof UI !== 'undefined' && UI ? UI.mode : '';
      const is3d = document.body.classList.contains('tui3d');
      const show = inGame && !is3d && (mode === 'town' || mode === 'map');

      // 2D 마을에서는 world2.js의 겹치는 원본 시계를 끄고 깔끔한 위젯으로 대체
      if (!is3d && mode === 'town') {
        window.TUI_NOCLOCK = true;
      }

      sijinEl.classList.toggle('show', !!show);
      if (!show) return;

      const bar = $('#town-act-bar');
      const barVis = mode === 'town' && bar && bar.style.display !== 'none';
      sijinEl.classList.toggle('town-stack', !!barVis);

      const h = typeof nowHour === 'function' ? nowHour() : (typeof gH === 'function' ? gH() : 9);
      const fh = Math.floor(h);
      const sj = typeof sijin === 'function' ? sijin(fh) : '';
      const clk = typeof clockStr === 'function' ? clockStr(fh) : '';
      const sun = typeof sunAt === 'function' ? sunAt(h) : { alt: 1 };
      const mi = typeof moonInfo === 'function' ? moonInfo(h) : { ph: 0.5, name: '' };
      const sub = sun.alt > 0 ? clk : (clk + (mi.name ? ' · ' + mi.name : ''));

      const key = `${sj}|${sub}|${sun.alt > 0 ? 1 : Math.round(mi.ph * 20)}`;
      if (sijinEl._k === key) return;
      sijinEl._k = key;
      sijinEl.querySelector('.sj-dial').innerHTML = sun.alt > 0 ? buildSunSvg() : buildMoonSvg(mi.ph);
      sijinEl.querySelector('.sj-main').textContent = sj || clk;
      sijinEl.querySelector('.sj-sub').textContent = sub;
    } catch (e) {}
  }

  /* ---------- [#7] 마을 건물 이름표(현판) & 상태 배지 (drawTown 후처리) ---------- */
  function roundRectPath(g, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rr, y);
    g.arcTo(x + w, y, x + w, y + h, rr);
    g.arcTo(x + w, y + h, x, y + h, rr);
    g.arcTo(x, y + h, x, y, rr);
    g.arcTo(x, y, x + w, y, rr);
    g.closePath();
  }

  function bldCategory(id) {
    if (!id) return 'home';
    if (id === 'gwana' || id === 'mansion' || id === 'police' || id === 'intel') return 'gov';
    if (id === 'market' || id === 'cloth' || id === 'store' || id === 'conv' || id === 'snack' || id === 'bakery' || id === 'cafe' || /^myshop/.test(id)) return 'trade';
    if (id === 'tavern' || id === 'gamble' || id === 'theater') return 'tavern';
    if (id === 'academy' || id === 'school' || id === 'langsch' || id === 'jiphyeon') return 'edu';
    if (id === 'pharmacy' || id === 'hospital' || id === 'hwalinseo' || id === 'pharma') return 'med';
    if (id === 'smith' || id === 'workshop' || id === 'factory' || id === 'shipyard' || /works$/.test(id) || id === 'arsenal') return 'craft';
    if (id === 'dojo' || id === 'camp' || id === 'barracks' || id === 'missile' || id === 'airfield') return 'mil';
    if (id === 'hunt' || id === 'myfarm' || id === 'ranch' || id === 'greenhouse' || id === 'zoo') return 'nature';
    if (id === 'port' || id === 'station') return 'port';
    return 'home';
  }

  function drawBldMiniIcon(g, cat, cx, cy, s, hov) {
    g.save();
    g.translate(cx, cy);
    const ink = hov ? '#24140a' : '#f4d378';
    const acc = hov ? '#7d2616' : {
      gov: '#f2c85b', trade: '#f5d068', tavern: '#ef7b54', edu: '#8cc4e8',
      med: '#82d19a', craft: '#e8a25a', mil: '#eb6c58', nature: '#92cf76',
      port: '#8ad0f0', home: '#e8d8b4'
    }[cat] || '#f4d378';
    g.strokeStyle = acc;
    g.fillStyle = acc;
    g.lineWidth = Math.max(1.2, s * 0.14);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const r = s * 0.48;

    if (cat === 'gov') {
      // 관아 지붕
      g.beginPath();
      g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.95, r, 0);
      g.moveTo(-r * 0.65, 0); g.lineTo(-r * 0.65, r * 0.72);
      g.moveTo(0, -r * 0.1); g.lineTo(0, r * 0.72);
      g.moveTo(r * 0.65, 0); g.lineTo(r * 0.65, r * 0.72);
      g.moveTo(-r * 0.85, r * 0.72); g.lineTo(r * 0.85, r * 0.72);
      g.stroke();
    } else if (cat === 'trade') {
      // 엽전
      g.beginPath(); g.arc(0, 0, r * 0.82, 0, Math.PI * 2); g.stroke();
      g.strokeRect(-r * 0.28, -r * 0.28, r * 0.56, r * 0.56);
    } else if (cat === 'tavern') {
      // 호리병/등불
      g.beginPath();
      g.ellipse(0, r * 0.2, r * 0.58, r * 0.62, 0, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(-r * 0.25, -r * 0.45); g.lineTo(-r * 0.25, -r * 0.85); g.lineTo(r * 0.25, -r * 0.85); g.lineTo(r * 0.25, -r * 0.45); g.stroke();
    } else if (cat === 'edu') {
      // 서책
      g.beginPath();
      g.moveTo(-r * 0.85, -r * 0.55); g.quadraticCurveTo(-r * 0.4, -r * 0.75, 0, -r * 0.45);
      g.quadraticCurveTo(r * 0.4, -r * 0.75, r * 0.85, -r * 0.55);
      g.lineTo(r * 0.85, r * 0.65); g.quadraticCurveTo(r * 0.4, r * 0.42, 0, r * 0.72);
      g.quadraticCurveTo(-r * 0.4, r * 0.42, -r * 0.85, r * 0.65); g.closePath();
      g.moveTo(0, -r * 0.45); g.lineTo(0, r * 0.72);
      g.stroke();
    } else if (cat === 'med') {
      // 약방 십자 잎
      g.beginPath();
      g.moveTo(0, -r * 0.75); g.lineTo(0, r * 0.75);
      g.moveTo(-r * 0.75, 0); g.lineTo(r * 0.75, 0);
      g.stroke();
    } else if (cat === 'craft') {
      // 모루/망치
      g.beginPath();
      g.moveTo(-r * 0.75, -r * 0.45); g.lineTo(r * 0.2, -r * 0.45); g.lineTo(r * 0.2, 0); g.lineTo(-r * 0.75, 0); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-r * 0.25, 0); g.lineTo(r * 0.75, r * 0.8); g.stroke();
    } else if (cat === 'mil') {
      // 교차 검
      g.beginPath();
      g.moveTo(-r * 0.75, -r * 0.75); g.lineTo(r * 0.75, r * 0.75);
      g.moveTo(r * 0.75, -r * 0.75); g.lineTo(-r * 0.75, r * 0.75);
      g.stroke();
    } else if (cat === 'nature') {
      // 소나무
      g.beginPath();
      g.moveTo(0, -r * 0.88); g.lineTo(r * 0.72, r * 0.35); g.lineTo(-r * 0.72, r * 0.35); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(0, r * 0.35); g.lineTo(0, r * 0.88); g.stroke();
    } else if (cat === 'port') {
      // 닻
      g.beginPath();
      g.moveTo(0, -r * 0.75); g.lineTo(0, r * 0.75);
      g.moveTo(-r * 0.45, -r * 0.32); g.lineTo(r * 0.45, -r * 0.32);
      g.arc(0, r * 0.15, r * 0.62, 0.2, Math.PI - 0.2);
      g.stroke();
    } else {
      // 한옥
      g.strokeStyle = ink;
      g.beginPath();
      g.moveTo(-r * 0.85, 0); g.lineTo(0, -r * 0.78); g.lineTo(r * 0.85, 0);
      g.moveTo(-r * 0.6, -r * 0.15); g.lineTo(-r * 0.6, r * 0.72); g.lineTo(r * 0.6, r * 0.72); g.lineTo(r * 0.6, -r * 0.15);
      g.stroke();
    }
    g.restore();
  }

  const _twCache = new Map();
  function paintTownPlaques(cv, Gobj, UIST) {
    if (!CFG.townPlaques) return;
    if (!cv || !Gobj || !Gobj.p || !UIST || !UIST.hits || !UIST.hits.length) return;
    if (document.body.classList.contains('tui3d') || cv.width < 220) return;
    const city = Gobj.cities && Gobj.cities[Gobj.p.city];
    if (!city) return;

    const g = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    let fs = 14;
    try {
      const season = typeof seasonIdx === 'function' ? seasonIdx(Gobj.m) : 0;
      const gk = season === 2 ? 'autumn' : season === 3 ? 'winter' : 'spring';
      if (typeof GROUND !== 'undefined' && GROUND[gk] && typeof TOWN !== 'undefined') {
        const GM = GROUND[gk];
        const M = typeof TOWN_M === 'number' ? TOWN_M : 1.3;
        const NN = TOWN.N + 2 * M;
        const s = Math.min(W * 1.04 / GM.w, H * 0.9 / GM.h);
        const hh = ((GM.left[1] + GM.right[1]) / 2 - GM.top[1]) / NN * s;
        fs = Math.max(12, Math.min(17, hh * 0.75));
      }
    } catch (e) {}

    let isNight = false;
    try { isNight = typeof isNightT === 'function' && isNightT(); } catch (e) {}
    const nightOpen = typeof NIGHT_OPEN !== 'undefined' && Array.isArray(NIGHT_OPEN) ? NIGHT_OPEN : null;
    const issuesN = Array.isArray(city.issues) ? city.issues.length : 0;
    const damaged = Array.isArray(city.damaged) ? city.damaged : [];

    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);

    // 호버된 현판을 맨 마지막(최상단)에 그린다
    const ordered = UIST.hits.slice().sort((a, b) => (a.id === UIST.hover ? 1 : 0) - (b.id === UIST.hover ? 1 : 0));

    for (const h of ordered) {
      const hov = UIST.hover === h.id;
      const closed = isNight && nightOpen && !nightOpen.includes(h.id);
      const hasPet = h.id === 'gwana' && issuesN > 0;
      const isDmg = damaged.includes(h.id);

      const fontStr = `700 ${fs}px "Gowun Batang",serif`;
      g.font = fontStr;
      const ck = fs + '|' + h.n;
      let tw = _twCache.get(ck);
      if (tw === undefined) {
        tw = g.measureText(h.n).width;
        if (_twCache.size > 240) _twCache.clear();
        _twCache.set(ck, tw);
      }
      const lx = h.lx;
      const ly = Math.max(h.ly, fs + 14);

      const iconW = fs * 1.05;
      const gap = 5;
      const padL = 8, padR = 9;
      // 원본 직사각형(tw + 14, fs + 8)을 사방으로 완전히 덮도록 최소 치수 보장
      const pw = Math.max(tw + 18, padL + iconW + gap + tw + padR);
      const ph = fs + 11;
      const bx = lx - pw / 2;
      const by = ly - fs - 7.5;

      // 그림자
      g.fillStyle = hov ? 'rgba(0,0,0,0.52)' : 'rgba(12,6,3,0.44)';
      roundRectPath(g, bx + 1.5, by + 2.5, pw, ph, 5);
      g.fill();

      // 현판 바탕 (성능 최적화 단색+상단 하이라이트)
      g.fillStyle = hov ? '#dca940' : (closed ? 'rgba(24,19,17,0.94)' : 'rgba(40,25,15,0.96)');
      roundRectPath(g, bx, by, pw, ph, 5);
      g.fill();

      // 외곽 금테 + 안쪽 얇은 선
      g.strokeStyle = hov ? '#fff2be' : (closed ? 'rgba(164,142,102,0.62)' : '#d4ae56');
      g.lineWidth = hov ? 1.8 : 1.25;
      roundRectPath(g, bx + 0.5, by + 0.5, pw - 1, ph - 1, 4.5);
      g.stroke();

      g.strokeStyle = hov ? 'rgba(92,54,14,0.35)' : 'rgba(246,222,158,0.22)';
      g.lineWidth = 0.8;
      roundRectPath(g, bx + 2.5, by + 2.5, pw - 5, ph - 5, 3);
      g.stroke();

      // 현판 네 귀퉁이 장식 못
      g.fillStyle = hov ? '#5c3812' : 'rgba(226,192,108,0.62)';
      for (const [rx, ry] of [[bx + 4, by + 4], [bx + pw - 4, by + 4], [bx + 4, by + ph - 4], [bx + pw - 4, by + ph - 4]]) {
        g.beginPath(); g.arc(rx, ry, 1.05, 0, Math.PI * 2); g.fill();
      }

      // 건물 분류 미니 아이콘 + 이름
      const contentW = iconW + gap + tw;
      const startX = lx - contentW / 2;
      const midY = by + ph / 2;
      drawBldMiniIcon(g, bldCategory(h.id), startX + iconW / 2, midY, fs, hov);

      g.fillStyle = hov ? '#24140a' : (closed ? '#bfb39a' : '#f7ebd0');
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(h.n, startX + iconW + gap, midY + 0.5);

      // 상태 배지: 관아 민원(붉은-금 숫자), 파손 경고(!), 밤 휴업 초승달
      if (hasPet) {
        const rx = bx + pw - 2, ry = by + 1;
        const br = Math.max(6.5, fs * 0.48);
        g.fillStyle = '#c43222';
        g.strokeStyle = '#ffe599';
        g.lineWidth = 1.4;
        g.beginPath(); g.arc(rx, ry, br, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#fff8e6';
        g.font = `700 ${Math.round(br * 1.35)}px sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(issuesN > 9 ? '9+' : String(issuesN), rx, ry + 0.5);
      } else if (isDmg) {
        const rx = bx + pw - 2, ry = by + 1;
        const br = Math.max(6, fs * 0.44);
        g.fillStyle = '#d45824';
        g.strokeStyle = '#ffe3a3';
        g.lineWidth = 1.3;
        g.beginPath(); g.arc(rx, ry, br, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#fff';
        g.font = `700 ${Math.round(br * 1.4)}px sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('!', rx, ry + 0.5);
      } else if (closed) {
        const rx = bx + pw - 3, ry = by + 1;
        g.fillStyle = '#252a40';
        g.strokeStyle = '#d4c38e';
        g.lineWidth = 1.1;
        g.beginPath(); g.arc(rx, ry, 5.5, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#f3e5a8';
        g.beginPath(); g.arc(rx - 0.5, ry, 3.2, 0.4, Math.PI * 1.65); g.fill();
      }
    }
    g.restore();
  }

  function hookDrawTown() {
    if (typeof window.drawTown !== 'function' || window.drawTown.__ui1206) return;
    const _dt = window.drawTown;
    const wrapped = function (cv, Gobj, UIST, t) {
      const res = _dt.apply(this, arguments);
      try {
        paintTownPlaques(cv, Gobj, UIST);
      } catch (e) {}
      return res;
    };
    wrapped.__ui1206 = true;
    window.drawTown = wrapped;
    try { drawTown = wrapped; } catch (e) {}
  }

  /* ---------- [#9a] 지역지도 위협 마커(도적·호랑이) 고대비 문장 배지화 ---------- */
  function hookMapThreats() {
    if (typeof window.paintMapResource !== 'function' || window.paintMapResource.__ui1206) return;
    const _pmr = window.paintMapResource;
    const wrapped = function (g, x, y, r, art) {
      const mta = typeof mapThreatArt !== 'undefined' ? mapThreatArt : null;
      if (mta && (art === mta.bandit || art === mta.tiger)) {
        const isTiger = art === mta.tiger;
        g.save();
        g.translate(x, y);
        g.scale(r / 10, r / 10);
        g.lineJoin = 'round';
        g.lineCap = 'round';

        // 어두운 외곽 후광
        g.fillStyle = 'rgba(18, 6, 4, 0.42)';
        g.beginPath(); g.arc(0, 0.8, 12.2, 0, Math.PI * 2); g.fill();

        // 고대비 진홍/호박 방패 메달 바탕
        const bg = g.createRadialGradient(-2, -3, 1, 0, 0, 11.2);
        if (isTiger) {
          bg.addColorStop(0, '#c45b18');
          bg.addColorStop(1, '#5c1f0c');
        } else {
          bg.addColorStop(0, '#a62620');
          bg.addColorStop(1, '#47100e');
        }
        g.fillStyle = bg;
        g.beginPath(); g.arc(0, 0, 10.8, 0, Math.PI * 2); g.fill();

        // 이중 금·상아 테두리
        g.strokeStyle = '#fae4ad';
        g.lineWidth = 1.9;
        g.stroke();
        g.strokeStyle = 'rgba(30, 12, 8, 0.65)';
        g.lineWidth = 0.9;
        g.beginPath(); g.arc(0, 0, 8.8, 0, Math.PI * 2); g.stroke();

        // 선명한 내부 문장 (축소 0.74배로 원형 메달 안에 안정 수납)
        g.scale(0.74, 0.74);
        g.lineWidth = 3.0;
        g.strokeStyle = '#1f0c08';
        g.stroke(art.outline);
        g.fillStyle = isTiger ? '#ffd468' : '#f4d9a6';
        g.fill(art.outline);
        if (art.detail) {
          g.lineWidth = 1.6;
          g.strokeStyle = isTiger ? '#3a1608' : '#7a1c14';
          g.stroke(art.detail);
        }
        g.restore();
        return;
      }
      return _pmr.apply(this, arguments);
    };
    wrapped.__ui1206 = true;
    window.paintMapResource = wrapped;
    try { paintMapResource = wrapped; } catch (e) {}
  }

  /* ---------- [#9b] 세계지도 도시 라벨 충돌 회피 + 호버 우선 표시 ---------- */
  function hookWorldMap() {
    if (typeof window.drawWorldOver !== 'function' || window.drawWorldOver.__ui1206) return;
    const origSrc = String(window.drawWorldOver);
    const mLab = origSrc.match(/const lab\s*=\s*(['"`])(.*?)\1/);
    const eaLab = (mLab && mLab[2]) ? mLab[2] : '동아시아 (지역지도)';

    const wrapped = function (g, k) {
      // 동아시아 금테 상자
      const x0 = wx2(EA.lon0), x1 = wx2(EA.lon1), y0 = wy2(EA.lat1), y1 = wy2(EA.lat0);
      g.fillStyle = 'rgba(255,220,120,.06)';
      g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.strokeStyle = '#f4d36b';
      g.lineWidth = 2.2 * k;
      g.setLineDash([8 * k, 5 * k]);
      g.strokeRect(x0, y0, x1 - x0, y1 - y0);
      g.setLineDash([]);

      g.font = `700 ${13 * k}px "Gowun Batang",serif`;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const eaTw = g.measureText(eaLab).width;
      const eaBox = [x0 + 4 * k, y0 + 4 * k, eaTw + 12 * k, 19 * k];
      g.fillStyle = 'rgba(54,32,12,.90)';
      roundRectPath(g, eaBox[0], eaBox[1], eaBox[2], eaBox[3], 3 * k);
      g.fill();
      g.strokeStyle = 'rgba(244,211,107,.75)';
      g.lineWidth = 1 * k;
      g.stroke();
      g.fillStyle = '#ffe9ac';
      g.fillText(eaLab, x0 + 10 * k, y0 + 6.5 * k);

      // 동아시아 고을 (작은 점)
      for (const c of Object.values(G.cities)) {
        const x = wx2(c.lon), y = wy2(c.lat);
        g.fillStyle = nationColor(c.owner);
        g.beginPath();
        g.arc(x, y, Math.max(0.9, (1.2 + c.size * 0.25)) * Math.min(1, k * 2.2), 0, 7);
        g.fill();
      }
      const pc = G.cities[G.p.city];
      if (pc) {
        const x = wx2(pc.lon), y = wy2(pc.lat);
        g.strokeStyle = '#ffe066';
        g.lineWidth = 2 * k;
        g.beginPath();
        g.arc(x, y, 7 * k, 0, 7);
        g.stroke();
      }

      // 1패스: 모든 세계 고을 점 그리기 & 클릭 영역(UI.wHits) 등록
      const hoverId = UI._wHover || null;
      const cands = [];
      for (const c of WCITIES) {
        if (!wExists(c)) continue;
        const mine = wOwner(c) === 'player';
        if (c.sm && WCAM.z < 0.6 && !mine && c.id !== hoverId) continue;
        const x = wx2(c.lon), y = wy2(c.lat);
        const col = wOwnerColor(c);
        const r = (4 + Math.min(5, Math.sqrt(c.pop) / 3)) * k;
        const isHov = c.id === hoverId;

        g.fillStyle = 'rgba(0,0,0,.38)';
        g.beginPath(); g.arc(x + 1 * k, y + 1 * k, r, 0, 7); g.fill();
        g.fillStyle = col;
        g.strokeStyle = isHov ? '#ffffff' : (mine ? '#ffe066' : '#f6ecd0');
        g.lineWidth = (isHov ? 2.8 : (mine ? 2.4 : 1.4)) * k;
        g.beginPath(); g.arc(x, y, isHov ? r * 1.18 : r, 0, 7); g.fill(); g.stroke();

        if (c.port) {
          g.fillStyle = '#bfe6ff';
          g.beginPath(); g.arc(x + r * 0.8, y - r * 0.8, 1.8 * k, 0, 7); g.fill();
        }
        UI.wHits.push({ c, x, y, r: r + 5 * k });

        if (WCAM.z > 0.55 || mine || isHov) {
          const prio = (isHov ? 100000 : 0) + (mine ? 20000 : 0) + (!c.sm ? 5000 : 0) + (c.pop || 0);
          cands.push({ c, x, y, r, mine, isHov, prio });
        }
      }

      // 2패스: 우선순위 정렬 + AABB 충돌 회피 라벨 배치 (호버 도시는 항상 최상단 표시)
      cands.sort((a, b) => b.prio - a.prio);
      const placed = [eaBox]; // 동아시아 상자 제목과도 겹치지 않게 예약
      const padX = 2.5 * k, padY = 2.0 * k;
      const hitsAny = (ax, ay, aw, ah) => {
        for (let i = 0; i < placed.length; i++) {
          const b = placed[i];
          if (ax < b[0] + b[2] + padX && ax + aw + padX > b[0] && ay < b[1] + b[3] + padY && ay + ah + padY > b[1]) return true;
        }
        return false;
      };

      const fs = 11 * k;
      g.font = `700 ${fs}px "Gowun Batang",serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';

      const toDraw = [];
      for (const it of cands) {
        const tw = g.measureText(it.c.n).width;
        const bw = tw + 8 * k;
        const bh = 15 * k;
        const bx = it.x - bw / 2;
        const byBelow = it.y + it.r + 2 * k;
        const byAbove = it.y - it.r - bh - 2 * k;

        let chosenY = null;
        if (it.isHov) {
          chosenY = byBelow;
        } else if (!hitsAny(bx, byBelow, bw, bh)) {
          chosenY = byBelow;
        } else if (!hitsAny(bx, byAbove, bw, bh)) {
          chosenY = byAbove;
        }
        if (chosenY !== null) {
          placed.push([bx, chosenY, bw, bh]);
          toDraw.push({ it, bx, by: chosenY, bw, bh });
        }
      }

      // 호버된 도시 라벨이 가장 위에 오도록 역순(낮은 우선순위 먼저) 그리기
      for (let i = toDraw.length - 1; i >= 0; i--) {
        const { it, bx, by, bw, bh } = toDraw[i];
        g.fillStyle = it.isHov ? 'rgba(54,32,16,.95)' : (it.mine ? 'rgba(44,28,12,.90)' : 'rgba(20,12,6,.82)');
        roundRectPath(g, bx, by, bw, bh, 3 * k);
        g.fill();
        g.strokeStyle = it.isHov ? '#ffe89c' : (it.mine ? '#e6c45a' : 'rgba(201,162,74,.45)');
        g.lineWidth = (it.isHov || it.mine ? 1.2 : 0.8) * k;
        g.stroke();
        g.fillStyle = it.isHov ? '#fff9e6' : (it.mine ? '#fff2b0' : '#f7edd5');
        g.fillText(it.c.n, it.x, by + bh / 2 + 0.5 * k);
      }
    };
    wrapped.__ui1206 = true;
    window.drawWorldOver = wrapped;
    try { drawWorldOver = wrapped; } catch (e) {}

    // 세계지도 호버 추적 (점 위에 마우스를 올리면 숨겨진 도시 이름도 즉시 표시)
    const cv = $('#view');
    if (cv && !cv.__ui1206WorldHover) {
      cv.__ui1206WorldHover = true;
      cv.addEventListener('pointermove', e => {
        try {
          if (typeof UI === 'undefined' || UI.mode !== 'world' || typeof WCAM === 'undefined' || typeof WM === 'undefined') return;
          const r = cv.getBoundingClientRect();
          const dpr = cv._dpr || 1;
          const z = WCAM.z * dpr;
          const sx = e.clientX - r.left, sy = e.clientY - r.top;
          let wxv = (sx * dpr - cv.width / 2) / z + WCAM.x;
          const wyv = (sy * dpr - cv.height / 2) / z + WCAM.y;
          const totW = WM.cols * WM.W;
          wxv = ((wxv % totW) + totW) % totW;
          const hit = (UI.wHits || []).find(h => Math.hypot(((h.x % totW) + totW) % totW - wxv, h.y - wyv) < h.r * 1.15);
          UI._wHover = hit ? hit.c.id : null;
        } catch (err) {}
      });
    }
  }

  /* ---------- [#10] 엔딩 카드 2열 장부 구조화 + CardPop1126 지연 큐 ---------- */
  function enhanceEndingCard() {
    const end = $('#ending');
    if (!end || end.hidden) return;
    const dl = end.querySelector('.end-card dl');
    if (!dl || dl.dataset.ui1206Dl) return;
    dl.dataset.ui1206Dl = '1';
    const nodes = Array.from(dl.children);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].tagName === 'DT' && nodes[i + 1] && nodes[i + 1].tagName === 'DD') {
        const box = document.createElement('div');
        box.className = 'ui1206-dl-item';
        box.appendChild(nodes[i]);
        box.appendChild(nodes[i + 1]);
        frag.appendChild(box);
        i++;
      } else {
        frag.appendChild(nodes[i]);
      }
    }
    dl.appendChild(frag);
  }

  const deferredCards = [];
  function flushDeferredCards() {
    const end = $('#ending');
    if (end && !end.hidden) return;
    while (deferredCards.length) {
      const args = deferredCards.shift();
      try {
        if (window._origCardPop1126) window._origCardPop1126.apply(null, args);
      } catch (e) {}
    }
  }

  function hookCardPop() {
    if (typeof window.CardPop1126 !== 'function' || window.CardPop1126.__ui1206) return;
    window._origCardPop1126 = window.CardPop1126;
    const wrapped = function () {
      const end = $('#ending');
      if (end && !end.hidden) {
        deferredCards.push(Array.from(arguments));
        return;
      }
      return window._origCardPop1126.apply(this, arguments);
    };
    wrapped.__ui1206 = true;
    window.CardPop1126 = wrapped;
  }

  /* ---------- 오버레이 상태 동기화 (엔딩·전투·타이틀·컷신 시 자동 숨김) ---------- */
  let wasEnding = false;
  function syncState() {
    try {
      const game = $('#game'), title = $('#title'), create = $('#create'),
        battle = $('#battle'), ending = $('#ending'), still = $('#still'), win = $('#win');
      const isEnding = !!(ending && !ending.hidden);
      const isWin = !!(win && !win.hidden);
      const mode = typeof UI !== 'undefined' && UI ? UI.mode : '';
      const isSceneHide = isEnding ||
        !!(battle && !battle.hidden) ||
        !!(title && !title.hidden) ||
        !!(create && !create.hidden) ||
        !!(still && !still.hidden) ||
        !!(game && game.hidden);

      document.body.classList.toggle('ui-ending-on', isEnding);
      document.body.classList.toggle('ui-win-on', isWin);
      document.body.classList.toggle('ui-mode-town', mode === 'town');
      document.body.classList.toggle('ui-scene-hide', isSceneHide);

      if (isEnding) enhanceEndingCard();
      if (wasEnding && !isEnding) setTimeout(flushDeferredCards, 450);
      wasEnding = isEnding;

      if (CFG.topbar) { decorateTopbar(); syncLifeChip(); }
      if (CFG.townDockSijin) { decorateTownActBar(); updateSijinWidget(); }
    } catch (e) {}
  }

  /* ---------- refresh 래핑 ---------- */
  function hookRefresh() {
    if (typeof window.refresh !== 'function' || window.refresh.__ui1206) return;
    const _rf = window.refresh;
    const wrapped = function () {
      const r = _rf.apply(this, arguments);
      try {
        if (CFG.topbar) { decorateTopbar(); syncLifeChip(); }
        if (CFG.bottomDock) decorateCmd();
        if (CFG.townDockSijin) { decorateTownActBar(); updateSijinWidget(); }
      } catch (e) {}
      return r;
    };
    wrapped.__ui1206 = true;
    window.refresh = wrapped;
    try { refresh = wrapped; } catch (e) {}
  }

  /* ---------- 초기화 ---------- */
  function ensureViewportMeta() {
    try {
      if (!document.querySelector('meta[name="viewport"]')) {
        const m = document.createElement('meta');
        m.name = 'viewport';
        m.content = 'width=device-width,initial-scale=1,viewport-fit=cover';
        document.head.prepend(m);
      }
    } catch (e) {}
  }

  function watchCenterResize() {
    const cen = $('#center');
    if (!cen || typeof ResizeObserver !== 'function') return;
    let lastW = 0, lastH = 0, raf = 0;
    const ro = new ResizeObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = cen.getBoundingClientRect();
        const w = Math.round(r.width), h = Math.round(r.height);
        if (w < 60 || h < 60) return;
        if (w === lastW && h === lastH) return;
        lastW = w; lastH = h;
        try {
          if (typeof resizeCanvas === 'function' && $('#game') && !$('#game').hidden) resizeCanvas();
        } catch (e) {}
      });
    });
    ro.observe(cen);
  }

  function init() {
    ensureViewportMeta();
    document.body.classList.toggle('ui1206-dock', !!CFG.bottomDock);
    injectCss();
    if (CFG.dialog) ensureCorners($('#msg'));
    if (CFG.cityInfo || CFG.popupFrame) setupWinObserver();
    if (CFG.bottomDock) setupCmdObserver();
    hookRefresh();
    if (CFG.townPlaques) hookDrawTown();
    if (CFG.mapThreats) hookMapThreats();
    if (CFG.worldLabels) hookWorldMap();
    if (CFG.endingCard) hookCardPop();
    syncState();
    watchCenterResize();

    // 주요 오버레이 hidden 속성 변화 즉시 감지 (게임이 열릴 때만 캔버스 재계산)
    const watchIds = ['game', 'title', 'create', 'battle', 'ending', 'still', 'win'];
    const obs = new MutationObserver(() => {
      syncState();
      const gm = $('#game');
      if (gm && !gm.hidden && typeof resizeCanvas === 'function') {
        requestAnimationFrame(() => { try { resizeCanvas(); } catch (e) {} });
      }
    });
    for (const id of watchIds) {
      const el = document.getElementById(id);
      if (el) obs.observe(el, { attributes: true, attributeFilter: ['hidden'], childList: id === 'ending' });
    }
    // #town-act-bar / #lifeChip 동적 생성 감지
    const bodyObs = new MutationObserver(list => {
      for (const m of list) {
        for (const n of m.addedNodes) {
          if (n && n.id === 'town-act-bar' && CFG.townDockSijin) decorateTownActBar();
          if (n && n.id === 'lifeChip' && CFG.topbar) syncLifeChip();
        }
      }
    });
    bodyObs.observe(document.body, { childList: true });

    // 지연 로드된 스크립트 훅만 최대 10회(5초) 부착 후 자동 종료 (상시 폴링 제거)
    let tries = 0;
    const hookTimer = setInterval(() => {
      tries++;
      if (CFG.townPlaques) hookDrawTown();
      if (CFG.mapThreats) hookMapThreats();
      if (CFG.worldLabels) hookWorldMap();
      if (CFG.endingCard) hookCardPop();
      hookRefresh();
      if (tries >= 10) clearInterval(hookTimer);
    }, 500);
    // 12시진 시계만 4초 간격 경량 갱신 (게임 화면일 때만)
    if (CFG.townDockSijin) {
      setInterval(() => {
        const gm = $('#game');
        if (gm && !gm.hidden) updateSijinWidget();
      }, 4000);
    }

    window.UIPolish1206 = {
      version: '1206c-kit',
      config: CFG,
      refresh: syncState,
      off() { try { localStorage.setItem('ui1206', '0'); } catch (e) {} location.reload(); },
      on() { try { localStorage.removeItem('ui1206'); } catch (e) {} location.reload(); }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
