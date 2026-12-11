/* city3d.js — 11/21 웹·체험판 말랑 전투에도 고을 3D 성 (유니티 CityMap 과 같은 자료: citymap/<id>.json)
   사용자 01:18: 「전투시에 쓸려고 3d모델링을 무조건 하라는 소리야」 → 그림만이 아니라 성벽·성문·치성·관아·민가·숲을 3D 로 세우고,
   성벽(TWALL)·건물·나무(TTREE)에 병사가 부딪혀 뚫고 지나가지 않는다. 고을 1080m 를 웹 전장(±270m)에 0.5배로 줄여 놓는다. */
(function(){
'use strict';
// 1121h 공·수 교대 (아래 W2C·C2W·전투실험실 칸에서 쓴다)
let FLIP = 1; const EMBED = /[?&]embed=1/.test(location.search);
let SIDE = 'att'; try { if (!EMBED && localStorage.getItem('arena_side') === 'def') SIDE = 'def'; } catch (e) {}
const SC = 0.5;                 // 고을 1m → 웹 0.5m (유니티 1080m 전장을 웹 540m 에 담기)
let HALF_W = 270;               // 웹 고을 전장 반폭(m) — 11/21 고을마다 (유니티 half × SC)
const N = 181; let STEP = 3;    // TER 칸 수(그대로)·칸 간격 (큰 전장은 칸만 넓게)
const WALL_PIECE = 4, WALL_H = 2.6, WALL_T = 1.0, WEAK_H = 1.3, GATE_GAP = 3.2, TOWER_S = 3;
const HOUSE_H = 1.4, GOV_H = 2.2, ROOF_H = 0.9, TREE_R = 0.5, MAX_TREES = 2200;
const COL = {stone: 0xbab4a8, thatch: 0xb89a5a, tile: 0x4a4e58, body: 0xd8cfb8, govBody: 0xe2d8c0, pillar: 0x8a2a1a, trunk: 0x5a4028, leaf: 0x2e5a26, water: 0x3a7a9a};
const CITIES = [
 ['dongnae','고을: 동래 (인구 8천 · 성벽 3.8km · 온천천)'],['gimhae','고을: 김해 (인구 6천 · 성벽 1.95km · 해반천)'],['gyeongju','고을: 경주 (인구 1만2천 · 성벽 2.4km · 북천)'],['ulsan','고을: 울산 (인구 5천 · 관아 담 · 태화강)'],
 ['jeonju','고을: 전주 (인구 1만5천 · 성벽 2.7km · 전주천)'],['daegu','고을: 대구 (인구 1만5천 · 성벽 2.7km · 신천)'],['naju','고을: 나주 (인구 1만 · 성벽 3.7km · 영산강)'],['cheongju','고을: 청주 (인구 8천 · 성벽 1.8km · 무심천)'],
 ['gongju','고을: 공주 (인구 7천 · 성벽 2.7km · 금강)'],['chungju','고을: 충주 (인구 8천 · 성벽 1.2km · 달천)'],['sangju','고을: 상주 (인구 9천 · 성벽 2.6km · 남천)'],['andong','고을: 안동 (인구 8천 · 성벽 1.4km · 낙동강)'],
 ['gwangju','고을: 광주 (인구 7천 · 성벽 2.6km · 광주천)'],['namwon','고을: 남원 (인구 8천 · 성벽 2.5km · 요천)'],['gangneung','고을: 강릉 (인구 7천 · 성벽 1.5km · 남대천)'],['wonju','고을: 원주 (인구 5천 · 관아 담 · 원주천)'],
 ['hongju','고을: 홍주 (인구 5천 · 성벽 1.8km · 여하정)'],['suncheon','고을: 순천 (인구 5천 · 성벽 1.6km · 동천)'],['jeju','고을: 제주 (인구 6천 · 성벽 1.8km · 산지천)'],['ganghwa','고을: 강화 (인구 6천 · 성벽 7km · 고려궁지)'],
 ['jinju','고을: 진주성 (인구 1만6천 · 성벽 1.6km · 남강)'],['yeongwol','고을: 영월 (인구 2천4백 · 관아 담 · 동강)'],['suwon','고을: 수원 화성 (1796~ · 0.6배로 줄임)'],
 ['hanyang','고을: 한양 (인구 4만 · 궁궐 담 · 청계천)'],['gaeseong','고을: 개성 (인구 1만 · 성벽 11km · 송악산)'],['chuncheon','고을: 춘천 (인구 5천 · 관아 담 · 소양강)'],['haeju','고을: 해주 (인구 9천 · 성벽 2.8km · 수양산)'],['hwangju','고을: 황주 (인구 5천 · 성벽 2km · 황주천)'],['pyeongyang','고을: 평양 (인구 3만 · 내성 · 대동강)'],['anju','고을: 안주 (인구 6천 · 성벽 3.5km · 청천강)'],['uiju','고을: 의주 (인구 8천 · 성벽 3km · 압록강)'],['ganggye','고을: 강계 (인구 5천 · 성벽 2km · 독로강)'],['hamheung','고을: 함흥 (인구 1만 · 성벽 3km · 성천강)'],['gyeongseong','고을: 경성 (인구 5천 · 성벽 2.5km · 북병영)'],['hoeryong','고을: 회령 (인구 4천 · 성벽 2km · 두만강)'],['yeonggwang','고을: 영광 (인구 5천 · 성벽 2km · 넓은 논)'],['seongju','고을: 성주 (인구 5천 · 성벽 2km · 이천)'],['samcheok','고을: 삼척 (인구 4천 · 성벽 1.5km · 오십천)'],['yangju','고을: 양주 (인구 4천 · 관아 담 · 불곡산)'],['yeoju','고을: 여주 (인구 4천 · 관아 담 · 남한강)'],['gilju','고을: 길주 (인구 4천 · 성벽 2km · 남대천)'],['bukcheong','고을: 북청 (인구 5천 · 성벽 2.5km · 남대천)'],['samsu','고을: 삼수 (인구 1천5백 · 성벽 1km · 산골)'],['jeongju','고을: 정주 (인구 5천 · 성벽 2.5km · 홍경래의 난)']];
const FOREIGN = [["beijing", "고을: 북경 (청 · 인구 4만 · 성벽 2.3km)"], ["tianjin", "고을: 천진 (청 · 인구 8천 · 성벽 3.3km)"], ["shanhai", "고을: 산해관 (청 · 인구 4천 · 성벽 2.1km)"], ["dengzhou", "고을: 등주 (청 · 인구 5천 · 성벽 2.4km)"], ["jinan", "고을: 제남 (청 · 인구 8천 · 성벽 2.5km)"], ["nanjing", "고을: 남경 (청 · 인구 2만 · 성벽 3.5km)"], ["hangzhou", "고을: 항주 (청 · 인구 1.5만 · 성벽 2.9km)"], ["ningbo", "고을: 영파 (청 · 인구 8천 · 성벽 2.5km)"], ["shenyang", "고을: 심양 (청 · 인구 1.2만 · 성벽 3.5km)"], ["liaoyang", "고을: 요양 (청 · 인구 5천 · 성벽 2.7km)"], ["hetuala", "고을: 건주 (만주 · 인구 2천 · 성벽 1.8km)"], ["jilin", "고을: 길림 (만주 · 인구 2천 · 성벽 1.1km)"], ["ningguta", "고을: 영고탑 (만주 · 인구 1천 · 성벽 1.6km)"], ["haesamwi", "고을: 해삼위 (만주 · 인구 0천 · 성벽 1.2km)"], ["tsushima", "고을: 쓰시마 (일본 · 인구 2천 · 성벽 0.8km)"], ["hakata", "고을: 하카타 (일본 · 인구 8천 · 성벽 1.5km)"], ["nagasaki", "고을: 나가사키 (일본 · 인구 6천 · 성벽 0.5km)"], ["kagoshima", "고을: 가고시마 (일본 · 인구 6천 · 성벽 1.1km)"], ["osaka", "고을: 오사카 (일본 · 인구 2만 · 성벽 1.7km)"], ["kyoto", "고을: 교토 (일본 · 인구 1.5만 · 성벽 1.1km)"], ["nagoya", "고을: 나고야 (일본 · 인구 1만 · 성벽 1.6km)"], ["edo", "고을: 에도 (일본 · 인구 3만 · 성벽 2.0km)"], ["sendai", "고을: 센다이 (일본 · 인구 6천 · 성벽 1.1km)"], ["shuri", "고을: 슈리 (류큐 · 인구 4천 · 성벽 1.5km)"], ["xian", "고을: 서안 (청 · 인구 2만 · 성벽 4.0km)"], ["luoyang", "고을: 낙양 (청 · 인구 6천 · 성벽 2.6km)"], ["kaifeng", "고을: 개봉 (청 · 인구 1만 · 성벽 3.6km)"], ["taiyuan", "고을: 태원 (청 · 인구 8천 · 성벽 3.8km)"], ["datong", "고을: 대동 (청 · 인구 6천 · 성벽 3.4km)"], ["xuanfu", "고을: 선부 (청 · 인구 5천 · 성벽 2.5km)"], ["baoding", "고을: 보정 (청 · 인구 6천 · 성벽 2.2km)"], ["linqing", "고을: 임청 (청 · 인구 6천 · 성벽 2.1km)"], ["xuzhou", "고을: 서주 (청 · 인구 6천 · 성벽 2.4km)"], ["laizhou", "고을: 래주 (청 · 인구 5천 · 성벽 2.0km)"], ["huaian", "고을: 회안 (청 · 인구 7천 · 성벽 2.2km)"], ["yangzhoufu", "고을: 양주부 (청 · 인구 1만 · 성벽 2.3km)"], ["suzhou", "고을: 소주 (청 · 인구 1.5만 · 성벽 4.0km)"], ["anqing", "고을: 안경 (청 · 인구 6천 · 성벽 1.9km)"], ["wuchang", "고을: 무창 (청 · 인구 1만 · 성벽 4.1km)"], ["nanchang", "고을: 남창 (청 · 인구 8천 · 성벽 2.5km)"], ["changsha", "고을: 장사 (청 · 인구 8천 · 성벽 1.7km)"], ["fuzhou", "고을: 복주 (청 · 인구 8천 · 성벽 2.4km)"], ["quanzhou", "고을: 천주 (청 · 인구 6천 · 성벽 2.0km)"], ["guangdong", "고을: 광동 (청 · 인구 1.5만 · 성벽 3.0km)"], ["guilin", "고을: 계림 (청 · 인구 5천 · 성벽 2.4km)"], ["chengdu", "고을: 성도 (청 · 인구 1.2만 · 성벽 3.6km)"], ["chongqing", "고을: 중경 (청 · 인구 8천 · 성벽 2.1km)"], ["guiyang", "고을: 귀양 (청 · 인구 5천 · 성벽 2.3km)"], ["kunming", "고을: 곤명 (청 · 인구 6천 · 성벽 1.9km)"], ["lanzhou", "고을: 난주 (청 · 인구 5천 · 성벽 2.0km)"], ["ningxia", "고을: 영하 (청 · 인구 5천 · 성벽 2.4km)"], ["jinzhou", "고을: 금주 (청 · 인구 4천 · 성벽 2.2km)"], ["kaiyuan", "고을: 개원 (청 · 인구 3천 · 성벽 2.1km)"], ["lushun", "고을: 여순 (청 · 인구 3천 · 성벽 2.6km)"], ["hainan", "고을: 해남도 (청 · 인구 4천 · 성벽 3.2km)"], ["tainan", "고을: 대원 (대만 · 인구 5천 · 성벽 2.6km)"], ["huhhot", "고을: 귀화성 (몽골 · 인구 4천 · 성벽 2.8km)"], ["karakorum", "고을: 카라코룸 (몽골 · 인구 1천 · 성벽 0.4km)"], ["xilin", "고을: 차하르 (몽골 · 인구 0천 · 성벽 0.3km)"], ["hanoi", "고을: 승룡 (안남 · 인구 8천 · 성벽 2.1km)"], ["kumamoto", "고을: 구마모토 (일본 · 인구 8천 · 성벽 2.2km)"], ["funai", "고을: 후나이 (일본 · 인구 4천 · 성벽 0.9km)"], ["shimonoseki", "고을: 시모노세키 (일본 · 인구 4천 · 성벽 0.3km)"], ["hiroshima", "고을: 히로시마 (일본 · 인구 8천 · 성벽 1.3km)"], ["matsue", "고을: 마쓰에 (일본 · 인구 5천 · 성벽 0.9km)"], ["okayama", "고을: 오카야마 (일본 · 인구 6천 · 성벽 1.1km)"], ["himeji", "고을: 히메지 (일본 · 인구 6천 · 성벽 2.3km)"], ["kochi", "고을: 고치 (일본 · 인구 4천 · 성벽 1.3km)"], ["matsuyama", "고을: 마쓰야마 (일본 · 인구 4천 · 성벽 1.0km)"], ["wakayama", "고을: 와카야마 (일본 · 인구 5천 · 성벽 1.2km)"], ["nara", "고을: 나라 (일본 · 인구 4천 · 성벽 0.4km)"], ["kanazawa", "고을: 가나자와 (일본 · 인구 8천 · 성벽 1.5km)"], ["fukui", "고을: 후쿠이 (일본 · 인구 5천 · 성벽 1.9km)"], ["gifu", "고을: 기후 (일본 · 인구 4천 · 성벽 2.3km)"], ["sunpu", "고을: 슨푸 (일본 · 인구 5천 · 성벽 0.2km)"], ["kofu", "고을: 고후 (일본 · 인구 4천 · 성벽 1.1km)"], ["odawara", "고을: 오다와라 (일본 · 인구 5천 · 성벽 0.2km)"], ["mito", "고을: 미토 (일본 · 인구 5천 · 성벽 0.1km)"], ["niigata", "고을: 니가타 (일본 · 인구 4천 · 성벽 0.5km)"], ["aizu", "고을: 아이즈 (일본 · 인구 6천 · 성벽 1.5km)"], ["yamagata", "고을: 야마가타 (일본 · 인구 5천 · 성벽 1.4km)"], ["morioka", "고을: 모리오카 (일본 · 인구 4천 · 성벽 0.9km)"], ["akita", "고을: 아키타 (일본 · 인구 4천 · 성벽 0.9km)"], ["hirosaki", "고을: 히로사키 (일본 · 인구 4천 · 성벽 0.9km)"], ["matsumae", "고을: 마쓰마에 (일본 · 인구 2천 · 성벽 0.1km)"], ["fenghuangcheng", "고을: 봉황성 (청 · 인구 2천 · 성벽 2.6km)"], ["guangning", "고을: 광녕 (청 · 인구 5천 · 성벽 4.2km)"], ["ningyuan", "고을: 영원 (청 · 인구 5천 · 성벽 2.2km)"], ["fushun", "고을: 무순 (청 · 인구 2천 · 성벽 2.2km)"], ["sarhu", "고을: 사르후 (만주 · 인구 2천 · 성벽 1.9km)"], ["tieling", "고을: 철령 (청 · 인구 2천 · 성벽 2.1km)"], ["hunchun", "고을: 혼춘 (만주 · 인구 2천 · 성벽 1.4km)"], ["sanxing", "고을: 삼성 (만주 · 인구 2천 · 성벽 1.5km)"], ["qiqihar", "고을: 치치하얼 (청 · 인구 5천 · 성벽 1.2km)"], ["chengde", "고을: 승덕 (청 · 인구 8천 · 성벽 4.7km)"], ["yulin", "고을: 유림 (청 · 인구 5천 · 성벽 3.8km)"], ["jining", "고을: 제녕 (청 · 인구 8천 · 성벽 3.3km)"], ["zhenjiang", "고을: 진강 (청 · 인구 8천 · 성벽 5.4km)"], ["songjiang", "고을: 송강 (청 · 인구 8천 · 성벽 3.4km)"], ["shanghai", "고을: 상해 (청 · 인구 1.5만 · 성벽 3.4km)"], ["jingdezhen", "고을: 경덕진 (청 · 인구 8천 · 성벽 0.7km)"], ["xiamen", "고을: 하문 (청 · 인구 8천 · 성벽 1.9km)"], ["danshui", "고을: 담수 (대만 · 인구 2천 · 성벽 0.8km)"], ["karatsu", "고을: 가라쓰 (일본 · 인구 2천 · 성벽 0.6km)"], ["saga", "고을: 사가 (일본 · 인구 5천 · 성벽 2.0km)"], ["kokura", "고을: 고쿠라 (일본 · 인구 5천 · 성벽 1.0km)"], ["hagi", "고을: 하기 (일본 · 인구 5천 · 성벽 1.1km)"], ["tottori", "고을: 돗토리 (일본 · 인구 5천 · 성벽 2.1km)"], ["takamatsu", "고을: 다카마쓰 (일본 · 인구 5천 · 성벽 1.2km)"], ["sakai", "고을: 사카이 (일본 · 인구 8천 · 성벽 2.8km)"], ["hikone", "고을: 히코네 (일본 · 인구 5천 · 성벽 2.2km)"], ["matsumoto", "고을: 마쓰모토 (일본 · 인구 5천 · 성벽 1.7km)"], ["yonezawa", "고을: 요네자와 (일본 · 인구 5천 · 성벽 0.1km)"], ["hakodate", "고을: 하코다테 (일본 · 인구 5천 · 성벽 1.2km)"]];   // 11/21 외국 고을 (웹판·유니티만, 체험판 X) — patch_foreign_web.py 가 다시 쓴다
if (!window.MB_DEMO) for (const c of FOREIGN) CITIES.push(c);   /* 1124b 체험판(MB_DEMO=1)은 외국 고을 뺌 */
const FILE = {suwon: 'suwon_hw'};
// 성이 없는 까닭 (사용자 11/21 07:27: 처음 브리핑 화면에) — 글은 i18n 사전이 옮긴다
const HIST = {ulsan: '1597년 정유재란 때 왜군이 읍성 돌을 뜯어 울산왜성(학성)을 쌓으면서 읍성이 사라졌다 — 그 뒤로는 성 없이 관아 담만 남았다', wonju: '강원감영이 있던 큰 고을이지만 읍성은 쌓지 않았다 — 감영·관아를 두른 담만 있었다', hanyang: '도성(둘레 18.6km)은 이 전장보다 훨씬 커서 경복궁 궁성 담을 성벽으로 삼았다', chuncheon: '춘천은 큰 읍성을 쌓지 않았다 — 관아(동헌·조양루)를 두른 담만 있었다', yangju: '양주목은 큰 읍성을 쌓지 않았다 — 불곡산 기슭 관아를 두른 담만 있었다', yeoju: '여주목은 큰 읍성을 쌓지 않았다 — 남한강 가 관아를 두른 담만 있었다'};   // 본게임 고을 id → 자료 파일
const DATA = {}, LOADING = {}; let PACK = null;
for (const [id, n] of CITIES) TERRS['city_' + id] = {n};
// 전장 고르기 칸에 고을을 더한다 (이미 만들어진 select)
const ts = document.getElementById('o_terr');
if (ts) for (const [id, n] of CITIES) { const o = document.createElement('option'); o.value = 'city_' + id; o.textContent = '전장: ' + n; ts.appendChild(o); }
try { const sv = localStorage.getItem('arena_terr'); if (sv && sv.startsWith('city_') && TERRS[sv]) { TERK = sv; if (ts) ts.value = sv; } } catch (e) {}
// 1121h 전투실험실: 고을을 나라별로 묶고(optgroup) 찾기 칸 · 공격/수비 고르기 · 공수 교대 (본게임 전투에서는 mb-cheat 로 숨김)
if (ts && !EMBED) {
  const NAT = (n) => { const m = /\((청|일본|만주|몽골|류큐|안남|대만) · /.exec(n); return m ? m[1] : '조선'; };
  const ORDER = ['조선', '청', '일본', '만주', '몽골', '류큐', '안남', '대만'], grp = {};
  for (const [id, n] of CITIES) { const o = ts.querySelector('option[value="city_' + id + '"]'); if (!o) continue; const g = NAT(n); if (!grp[g]) { grp[g] = document.createElement('optgroup'); grp[g].label = g; } grp[g].appendChild(o); }
  for (const g of ORDER) if (grp[g]) ts.appendChild(grp[g]);
  try { const sv = localStorage.getItem('arena_terr'); if (sv && TERRS[sv]) ts.value = sv; } catch (e) {}
  const host = ts.closest('label') || ts, box = document.createElement('div');
  box.id = 'lab-city'; box.className = 'mb-cheat'; box.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin:4px 0';
  box.innerHTML = '<input id="o_csearch" type="search" placeholder="고을 찾기" style="flex:1 1 100%;min-width:0;padding:3px 6px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(240,239,230,.25);border-radius:4px">'
    + '<select id="o_side" style="flex:1 1 60%;min-width:0;max-width:100%"><option value="att">편: 공격 (성 밖에서 친다)</option><option value="def">편: 수비 (성문을 지킨다)</option></select>'
    + '<button id="b_swap" type="button" style="flex:1 1 30%;min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.2">⇄ 공수 교대</button>';
  host.parentNode.insertBefore(box, host.nextSibling);
  const q = box.querySelector('#o_csearch'), sd = box.querySelector('#o_side'), sw = box.querySelector('#b_swap');
  sd.value = SIDE;
  q.addEventListener('input', () => {   // 이름(번역된 글)·로마자 id 로 찾는다. 맞는 것이 하나면 바로 고른다
    const s = q.value.trim().toLowerCase(); let hit = [];
    for (const o of ts.options) { if (!o.value.startsWith('city_')) { o.hidden = !!s; continue; } const ok = !s || o.textContent.toLowerCase().includes(s) || o.value.slice(5).includes(s); o.hidden = !ok; if (ok && s) hit.push(o); }
    for (const g of ts.querySelectorAll('optgroup')) g.hidden = ![...g.children].some(o => !o.hidden);
    if (hit.length === 1 && ts.value !== hit[0].value) { ts.value = hit[0].value; ts.dispatchEvent(new Event('change')); }
  });
  q.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { const o = [...ts.options].find(o => !o.hidden && o.value.startsWith('city_')); if (o) { ts.value = o.value; ts.dispatchEvent(new Event('change')); } } });
  q.addEventListener('keyup', e => e.stopPropagation());
  const apply = (v, msg) => { SIDE = v; sd.value = v; try { localStorage.setItem('arena_side', v); } catch (e) {}
    if (!SIEGE && !(TERK || '').startsWith('city_')) { try { flash('공·수 교대는 고을 전장이나 공성전에서 된다'); } catch (e) {} return; }   /* 1121k 공성전도 된다 (index.html PS) */
    try { if (typeof running !== 'undefined' && running) { running = false; } } catch (e) {}
    try { setup(); const b = document.getElementById('b_start'); if (b) b.textContent = '전투 시작'; } catch (e) { console.warn(e); }
    if (msg) try { flash(SIEGE ? (v === 'def' ? '공수 교대 — 이번엔 수비: 성벽 위에서 성을 지킨다' : '공수 교대 — 이번엔 공격: 성을 친다') : (v === 'def' ? '공수 교대 — 이번엔 수비: 성문 앞에서 지킨다' : '공수 교대 — 이번엔 공격: 성 밖에서 친다')); } catch (e) {} };
  sd.addEventListener('change', () => apply(sd.value, true));
  sw.addEventListener('click', () => apply(SIDE === 'def' ? 'att' : 'def', true));
  window.LAB_SIDE = () => SIDE; window.LAB_SWAP = () => sw.click();
}

function load(id) {
  if (DATA[id]) return Promise.resolve(DATA[id]);
  if (LOADING[id]) return LOADING[id];
  const fn = FILE[id] || id;
  // 고을마다 한 파일, 없으면 묶음(_pack.json: 체험판 파일 수 1,000개 한도용)에서 꺼낸다
  const one = () => fetch('citymap/' + fn + '.json?v=1121').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const pack = () => (PACK || (PACK = fetch('citymap/_pack.json?v=1124b').then(r => r.json()))).then(P => { if (!P[fn]) throw new Error('no ' + fn); return P[fn]; });
  return LOADING[id] = pack().catch(one)   /* 1124b 묶음 먼저 (낱개는 도구가 새로 쓴 것만) */.then(d => {
    const b = atob(d.h.b64), n = d.h.n, a = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) a[i] = d.h.lo + (b.charCodeAt(i * 2) | (b.charCodeAt(i * 2 + 1) << 8)) * d.h.sc;
    d.H = a; let cx = 0, cz = 0; for (const p of d.wall) { cx += p[0]; cz += p[1]; } d.cx = d.wall.length ? cx / d.wall.length : 0; d.cz = d.wall.length ? cz / d.wall.length : 0; if (d.site) { d.cx = 0; d.cz = 0; }   /* 11/21 battle_site 가 옮긴 자료: 원점 = 성문 밖 들판(성은 북쪽) */
    return DATA[id] = d; });
}
// 고을 높이 (고을 m 좌표, 첫 줄 = 남쪽)
function cityH(d, x, z) {
  const n = d.h.n, span = d.h.span, half = span / 2; let fx = (x + half) / span * (n - 1), fz = (z + half) / span * (n - 1);
  fx = Math.max(0, Math.min(n - 1.001, fx)); fz = Math.max(0, Math.min(n - 1.001, fz));
  const ix = fx | 0, iz = fz | 0, tx = fx - ix, tz = fz - iz, o = iz * n + ix, H = d.H;
  return (H[o] * (1 - tx) + H[o + 1] * tx) * (1 - tz) + (H[o + n] * (1 - tx) + H[o + n + 1] * tx) * tz;
}

// 11/21 나라별 성 모양 (유니티 CityMap 의 c_wall_jp·c_tenshu·c_wall_cn 에 맞춘 상자 모형)
const STY = d => d.nation === 'japan' ? 'jp' : d.nation === 'china' ? 'cn' : null;
const STY_COL = {jp: {stone: 0x8e8a80, plaster: 0xf2efe6, roof: 0x2e3238}, cn: {stone: 0x7d7d80, brick: 0x8a8c90, roof: 0x55585e}};
function tenshu(d, x, z, y, inst) {   // 층층 천수각: 비스듬한 이시가키 기단 + 5층 (위로 갈수록 작게) + 층마다 검은 기와
  const C = STY_COL.jp, base = [], body = [], roof = [];
  base.push([x, y + 2.2, z, 0, 14, 4.4, 14]);
  for (let i = 0; i < 5; i++) { const s = 10 - i * 1.6, h = 2.2, yy = y + 4.4 + i * (h + 0.6);
    body.push([x, yy + h / 2, z, 0, s, h, s * 0.85]); roof.push([x, yy + h + 0.3, z, Math.PI / 4, s * 0.95, 0.9, s * 0.8]); }
  inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({color: C.stone}), base);
  inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({color: C.plaster}), body);
  inst(new THREE.ConeGeometry(0.75, 1, 4), new THREE.MeshLambertMaterial({color: C.roof, flatShading: true}), roof);
  for (let a = 0; a < 8; a++) TTREE.push([x + Math.cos(a * 0.785) * 5, z + Math.sin(a * 0.785) * 5, 2.5]);
}
// 1121h 공·수 교대: FLIP=-1 이면 고을을 180° 돌린다 (성이 아군 뒤 → 아군이 성문을 지키는 쪽)
const W2C = (d, x, z) => [d.cx + FLIP * x / SC, d.cz + FLIP * z / SC];
const C2W = (d, x, z) => [FLIP * (x - d.cx) * SC, FLIP * (z - d.cz) * SC];
const inField = (x, z, m) => Math.abs(x) < HALF_W - (m || 2) && Math.abs(z) < HALF_W - (m || 2);
const keepClear = (x, z) => Math.abs(x) < 80 && ((z > -120 && z < -15) || (z > 15 && z < 60));   // 병사가 서는 자리 (본 파일과 같음)

const TER0 = {N: TER.N, S: TER.S, O: TER.O};
let edgeY = 0;
const _ta = terrApply;
terrApply = function () {
  const k = TERK || '';
  if (!k.startsWith('city_') || SIEGE) { TER.N = TER0.N; TER.S = TER0.S; TER.O = TER0.O; ground.position.y = 0; return _ta.apply(this, arguments); }
  const id = k.slice(5), d = DATA[id];
  if (!d) {   // 자료를 받는 동안은 들판, 받으면 다시 세운다
    load(id).then(() => { if (TERK === k) { try { setup(); } catch (e) { console.warn(e); } } }).catch(e => { console.warn('[city3d]', e); try { flash('고을 자료를 못 읽었다: ' + id); } catch (_) {} });
    const sv = TERK; TERK = 'plain'; try { TER.N = TER0.N; TER.S = TER0.S; TER.O = TER0.O; _ta.apply(this, arguments); } finally { TERK = sv; } return;
  }
  FLIP = !EMBED && SIDE === 'def' ? -1 : 1; build(d);
};

function build(d) {
  HALF_W = (d.half || 540) * SC; STEP = HALF_W * 2 / (N - 1); terrClear(); TER.k = 'city'; TER.N = N; TER.S = STEP; TER.O = HALF_W; TER.flat = false;
  // 높이·느려짐
  let es = 0, en = 0, hmin = 1e9;
  for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) {
    const x = ix * STEP - HALF_W, z = iz * STEP - HALF_W, [qx, qz] = W2C(d, x, z), h = cityH(d, qx, qz) * SC, o = iz * N + ix;
    TER.h[o] = h; TER.sl[o] = h < -0.3 ? 0.45 : 1; if (h < hmin) hmin = h;
    if (ix === 0 || iz === 0 || ix === N - 1 || iz === N - 1) { es += h; en++; }
  }
  edgeY = es / Math.max(1, en);
  scene.background.setHex(0x9fc3d8); scene.fog.color.setHex(0x9fc3d8); scene.fog.near = 160; scene.fog.far = Math.max(520, HALF_W * 1.9);
  ground.visible = true; ground.position.y = Math.min(edgeY, hmin) - 0.6; /* 바깥 땅은 고을 땅보다 낮게 (가리지 않게) */ ground.material.map = ttex('grass'); ground.material.needsUpdate = true;
  // 땅 (높낮이 + 물가 진흙·비탈 바위)
  { const g = new THREE.PlaneGeometry(HALF_W * 2, HALF_W * 2, N - 1, N - 1); g.rotateX(-Math.PI / 2);
    const P = g.attributes.position, C = new Float32Array(P.count * 3), col = new THREE.Color(), rock = new THREE.Color(0x8a8478), mud = new THREE.Color(0x6a5a3a), white = new THREE.Color(1, 1, 1);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), h = TH(x, z); P.setY(i, h); const sl = Math.hypot(TH(x + 1, z) - TH(x - 1, z), TH(x, z + 1) - TH(x, z - 1)) / 2;
      col.copy(white); if (sl > 0.4) col.lerp(rock, Math.min(1, (sl - 0.4) * 1.5)); if (h < 0.1) col.lerp(mud, Math.min(1, (0.1 - h) * 2)); C[i * 3] = col.r; C[i * 3 + 1] = col.g; C[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals();
    const t = ttex('grass').clone(); t.repeat.set(30 * HALF_W / 270, 30 * HALF_W / 270); t.needsUpdate = true;
    INNER = tAdd(new THREE.Mesh(g, new THREE.MeshLambertMaterial({map: t, vertexColors: true}))); INNER.receiveShadow = true; }
  // 물 (땅이 덮지 않은 곳만 보인다)
  { const m = tAdd(new THREE.Mesh(new THREE.PlaneGeometry(HALF_W * 2, HALF_W * 2), new THREE.MeshPhongMaterial({color: COL.water, transparent: true, opacity: 0.85, shininess: 80, depthWrite: false})));
    m.rotation.x = -Math.PI / 2; m.position.y = -0.3; m.renderOrder = 2; }
  const inst = (geo, mat, list) => { if (!list.length) return; const m = tAdd(new THREE.InstancedMesh(geo, mat, list.length)); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
    const o = new THREE.Object3D(); list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(0, p[3] || 0, 0); o.scale.set(p[4] || 1, p[5] || 1, p[6] || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; return m; };
  const st = STY(d); const stone = new THREE.MeshLambertMaterial({color: st === 'jp' ? STY_COL.jp.plaster : st === 'cn' ? STY_COL.cn.brick : COL.stone});
  // 성벽: 고리를 조각으로 나눠 세우고, 성문 자리는 비운다 (TWALL = 부딪힘)
  const gates = (d.gates || []).map(g => C2W(d, g[0], g[1])), ring = d.wall.map(p => C2W(d, p[0], p[1]));
  const kind = d.wall_kind || 'eup', wh = kind === 'weak' ? WEAK_H : WALL_H, wallP = [], crenP = [];
  if (kind !== 'none' && ring.length > 2) for (let i = 0; i < ring.length; i++) {
    const [x0, z0] = ring[i], [x1, z1] = ring[(i + 1) % ring.length], L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.01 || L > 80) continue;   // 너무 긴 이음(열린 성)은 잇지 않는다
    const n = Math.max(1, Math.round(L / WALL_PIECE)), yaw = -Math.atan2(z1 - z0, x1 - x0);
    for (let q = 0; q < n; q++) { const ax = x0 + (x1 - x0) * (q / n), az = z0 + (z1 - z0) * (q / n), bx = x0 + (x1 - x0) * ((q + 1) / n), bz = z0 + (z1 - z0) * ((q + 1) / n), mx = (ax + bx) / 2, mz = (az + bz) / 2;
      if (!inField(mx, mz, 3) || gates.some(g => Math.hypot(g[0] - mx, g[1] - mz) < GATE_GAP)) continue;
      const y = Math.min(TH(ax, az), TH(bx, bz), TH(mx, mz)); wallP.push([mx, y + wh / 2 - 0.3, mz, yaw, L / n + 0.08, wh + 0.6, WALL_T]);
      if (kind !== 'weak' && q % 2 === 0) crenP.push([mx, y + wh + 0.25, mz, yaw, 0.6, 0.5, WALL_T + 0.1]);
      TWALL.push([ax, az, bx, bz]); } }
  inst(new THREE.BoxGeometry(1, 1, 1), stone, wallP); inst(new THREE.BoxGeometry(1, 1, 1), stone, crenP);
  // 성문 (문루: 기둥 둘·도리·지붕) — 고리 접선 방향으로
  const pil = [], lin = [], roofG = [];
  for (const [gx, gz] of gates) { if (!inField(gx, gz, 4)) continue; let best = 0, bd = 1e9; ring.forEach((p, i) => { const dd = Math.hypot(p[0] - gx, p[1] - gz); if (dd < bd) { bd = dd; best = i; } });
    const a = ring[(best + ring.length - 1) % ring.length], b = ring[(best + 1) % ring.length], yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]), y = TH(gx, gz), ux = Math.cos(-yaw), uz = Math.sin(-yaw), hw = GATE_GAP * 0.55;
    for (const s of [-1, 1]) pil.push([gx + ux * hw * s, y + 1.8, gz + uz * hw * s, yaw, 0.35, 3.6, 0.35]);
    lin.push([gx, y + 3.6, gz, yaw, GATE_GAP * 1.3, 0.35, 0.8]); roofG.push([gx, y + 4.4, gz, yaw + Math.PI / 4, GATE_GAP * 0.95, 1.2, GATE_GAP * 0.55]); }
  inst(new THREE.CylinderGeometry(1, 1, 1, 8), new THREE.MeshLambertMaterial({color: COL.pillar}), pil);
  inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({color: COL.pillar}), lin);
  inst(new THREE.ConeGeometry(1, 1, 4), new THREE.MeshLambertMaterial({color: COL.tile}), roofG);
  // 치성
  if (kind !== 'weak' && kind !== 'none') { const tw = []; for (const t of d.towers || []) { const [x, z] = C2W(d, t[0], t[1]); if (inField(x, z, 4)) tw.push([x, TH(x, z) + WALL_H / 2, z, 0, TOWER_S, WALL_H + 0.8, TOWER_S]); } inst(new THREE.BoxGeometry(1, 1, 1), stone, tw); }
  // 관아·민가 (몸채 + 지붕) — 둘레를 원으로 막는다 (TTREE)
  const bodyH = [], roofH = [], bodyG = [], roofGv = [];
  const addB = (q, gov) => { const [x, z] = C2W(d, q[0], q[1]); if (!inField(x, z, 3) || keepClear(x, z)) return; const w = Math.max(1.2, q[2] * SC), dd = Math.max(1.2, q[3] * SC), yaw = (q[4] || 0) * Math.PI / 180, y = TH(x, z), hh = gov ? GOV_H : HOUSE_H;
    (gov ? bodyG : bodyH).push([x, y + hh / 2 - 0.2, z, yaw, w, hh + 0.4, dd]); (gov ? roofGv : roofH).push([x, y + hh + ROOF_H / 2 - 0.2, z, yaw + Math.PI / 4, Math.max(w, dd) * 0.78, ROOF_H, Math.min(w, dd) * 0.78]);
    const r = Math.min(w, dd) * 0.47, L = Math.max(w, dd), ax = w >= dd ? Math.cos(yaw) : Math.sin(yaw), az = w >= dd ? -Math.sin(yaw) : Math.cos(yaw), n = Math.max(1, Math.round(L / (2 * r)));
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n - 0.5; TTREE.push([x + ax * L * t, z + az * L * t, r]); } };
  { let first = true; for (const q of d.gov || []) { if (STY(d) === 'jp' && first) { first = false; const [x, z] = C2W(d, q[0], q[1]); if (inField(x, z, 8) && !keepClear(x, z)) { tenshu(d, x, z, TH(x, z), inst); continue; } } addB(q, true); } } for (const q of d.house || []) addB(q, false);
  inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({color: COL.body}), bodyH); inst(new THREE.ConeGeometry(0.75, 1, 4), new THREE.MeshLambertMaterial({color: COL.thatch, flatShading: true}), roofH);
  inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({color: COL.govBody}), bodyG); inst(new THREE.ConeGeometry(0.75, 1, 4), new THREE.MeshLambertMaterial({color: COL.tile, flatShading: true}), roofGv);
  // 숲
  const trk = [], crn = []; let nt = 0;
  for (const t of d.trees || []) { if (nt >= MAX_TREES) break; const [x, z] = C2W(d, t[0], t[1]); if (!inField(x, z, 2) || keepClear(x, z)) continue; const y = TH(x, z); if (y < -0.1) continue;   // 물 위에는 나무를 두지 않는다
    const s = 0.8 + ((x * 7.13 + z * 3.7) % 1 + 1) % 1 * 0.6; trk.push([x, y + 0.8 * s, z, 0, 0.22 * s, 1.6 * s, 0.22 * s]); crn.push([x, y + 2.6 * s, z, 0, 1.4 * s, 2.8 * s, 1.4 * s]); TTREE.push([x, z, TREE_R]); nt++; }
  const mTrk = inst(new THREE.CylinderGeometry(1, 1, 1, 6), new THREE.MeshLambertMaterial({color: COL.trunk}), trk), mCrn = inst(new THREE.ConeGeometry(1, 1, 7), new THREE.MeshLambertMaterial({color: COL.leaf, flatShading: true}), crn);
  treeImp(mTrk, mCrn, trk);   // 12/01 설계4 항목 195: 먼 나무 판 그림
  if (HIST[d.id]) { try { setTimeout(() => flash(HIST[d.id]), 1200); } catch (e) {} }
  try { console.log('[city3d]', d.id, 'walls', wallP.length, 'gates', gates.length, 'houses', bodyH.length + bodyG.length, 'trees', nt, 'TWALL', TWALL.length, 'TTREE', TTREE.length); } catch (e) {}
}
// 12/01 설계4 항목 195: 카메라에서 80m 밖 나무는 판 그림(../impostor.js — 위쪽 반구 33방향에서 찍어 딱 맞게 자른 그림을 3장 섞음)으로 자동 전환. 나무 자리·TTREE·수는 그대로.
//   줄기·원뿔이 같은 행렬을 쓰도록 모양을 나무 한 그루 기준으로 옮겨 둔다. 끄기: localStorage 'tree_imp'='0'. 확인: window.__cityImp {n, nn(3D), nf(판 그림)}
function treeImp(mT, mC, trk) { try { if (!mT || !mC || localStorage.getItem('tree_imp') === '0' || typeof R === 'undefined') return; } catch (e) { return; }
  const go = () => { try { if (!mT.parent || !window.Impostor) return;   // 그새 전장이 바뀌었거나 못 불러옴 → 지금 그대로
      const o = new THREE.Object3D(); mT.geometry.dispose(); mC.geometry.dispose();
      mT.geometry = new THREE.CylinderGeometry(1, 1, 1, 6).scale(0.22, 1.6, 0.22).translate(0, 0.8, 0); mC.geometry = new THREE.ConeGeometry(1, 1, 7).scale(1.4, 2.8, 1.4).translate(0, 2.6, 0);
      trk.forEach((p, i) => { const s = p[4] / 0.22; o.position.set(p[0], p[1] - 0.8 * s, p[2]); o.rotation.set(0, 0, 0); o.scale.set(s, s, s); o.updateMatrix(); mT.setMatrixAt(i, o.matrix); mC.setMatrixAt(i, o.matrix); });
      mT.instanceMatrix.needsUpdate = true; mC.instanceMatrix.needsUpdate = true;
      window.__cityImp = Impostor.attach(R, scene, [mT, mC], {dist: 80, add: tAdd}); } catch (e) { console.error(e); } };
  if (window.Impostor) go(); else { const s = document.createElement('script'); s.src = '../impostor.js?v=1201b'; s.onload = go; s.onerror = () => {}; document.head.appendChild(s); } }
window.CITY3D = {load, DATA, build};
// 저장된 고을 전장이면 자료를 받은 뒤 다시 세운다
if ((TERK || '').startsWith('city_')) load(TERK.slice(5)).then(() => { try { setup(); } catch (e) {} });
})();
