/* ==== cont1126.js (11/26): 명소·생물 카드 창을 대륙별로 묶어 보이기 + 대륙마다 「찾은 수 / 전체」
   사용자 11/26: 「카드에서 명소랑 생물에서 대륙별로 정리되게 해줘」「1/50 이런식으로 표시되서 나머지를 발견하고 싶은 욕구를 느끼게 해줘」
   - openWin 을 감싸서, 창에 .m23-card 가 있으면 카드 순서(명소 = M23_LM, 생물 = Species1124.list())의 위경도로 대륙을 정해 묶는다.
   - 카드 노드를 옮기기만 하므로 이미 붙은 클릭(카드 크게 보기)은 그대로 산다.
   - memo1123.js · cards1123.js · species1124.js 뒤에 불러야 한다. */
(function () {
'use strict';
if (typeof openWin !== 'function') return;
const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
const CN = {   // 대륙 이름 (위 LANGS 순서)
  kr: '조선|Joseon (Korea)|朝鮮|朝鲜|朝鮮|Joseon (Corea)|Joseon (Coreia)|Joseon (Korea)|Joseon (Corée)|Чосон (Корея)|Joseon (Hàn)|Joseon (Korea)|Joseon (Kore)|Joseon (Korea)|Joseon (Corea)|Чосон (Корея)|โชซอน (เกาหลี)|جوسون (كوريا)|जोसॉन|Joseon (Korea)|Joseon (Korea)|Joseon (Korea)|Joseon (Korea)|Joseon (Korea)|Joseon (Korea)|Joseon (Korea)',
  as: '아시아|Asia|アジア|亚洲|亞洲|Asia|Ásia|Asien|Asie|Азия|Châu Á|Asia|Asya|Azja|Asia|Азія|เอเชีย|آسيا|एशिया|Asia|Asia|Asia|Asia|Asia|Asia|Asia',
  eu: '유럽|Europe|ヨーロッパ|欧洲|歐洲|Europa|Europa|Europa|Europe|Европа|Châu Âu|Eropa|Avrupa|Europa|Europa|Європа|ยุโรป|أوروبا|यूरोप|Europe|Europe|Europe|Europe|Europe|Europe|Europe',
  af: '아프리카|Africa|アフリカ|非洲|非洲|África|África|Afrika|Afrique|Африка|Châu Phi|Afrika|Afrika|Afryka|Africa|Африка|แอฟริกา|أفريقيا|अफ़्रीका|Africa|Africa|Africa|Africa|Africa|Africa|Africa',
  na: '북아메리카|North America|北アメリカ|北美洲|北美洲|América del Norte|América do Norte|Nordamerika|Amérique du Nord|Северная Америка|Bắc Mỹ|Amerika Utara|Kuzey Amerika|Ameryka Północna|America del Nord|Північна Америка|อเมริกาเหนือ|أمريكا الشمالية|उत्तरी अमेरिका|North America|North America|North America|North America|North America|North America|North America',
  sa: '남아메리카|South America|南アメリカ|南美洲|南美洲|América del Sur|América do Sul|Südamerika|Amérique du Sud|Южная Америка|Nam Mỹ|Amerika Selatan|Güney Amerika|Ameryka Południowa|America del Sud|Південна Америка|อเมริกาใต้|أمريكا الجنوبية|दक्षिणी अमेरिका|South America|South America|South America|South America|South America|South America|South America',
  oc: '오세아니아|Oceania|オセアニア|大洋洲|大洋洲|Oceanía|Oceania|Ozeanien|Océanie|Океания|Châu Đại Dương|Oseania|Okyanusya|Oceania|Oceania|Океанія|โอเชียเนีย|أوقيانوسيا|ओशिआनिया|Oceania|Oceania|Oceania|Oceania|Oceania|Oceania|Oceania',
  an: '남극|Antarctica|南極|南极洲|南極洲|Antártida|Antártida|Antarktis|Antarctique|Антарктида|Nam Cực|Antartika|Antarktika|Antarktyda|Antartide|Антарктида|แอนตาร์กติกา|القارة القطبية|अंटार्कटिका|Antarctica|Antarctica|Antarctica|Antarctica|Antarctica|Antarctica|Antarctica',
  ar: '북극|Arctic|北極|北极|北極|Ártico|Ártico|Arktis|Arctique|Арктика|Bắc Cực|Arktik|Arktik|Arktyka|Artico|Арктика|อาร์กติก|القطب الشمالي|आर्कटिक|Arctic|Arctic|Arctic|Arctic|Arctic|Arctic|Arctic',
  se: '바다|Oceans|海|海洋|海洋|Océanos|Oceanos|Ozeane|Océans|Океаны|Đại dương|Samudra|Okyanuslar|Oceany|Oceani|Океани|มหาสมุทร|المحيطات|समुद्र|Oceans|Oceans|Oceans|Oceans|Oceans|Oceans|Oceans'
};
const ORDER = ['kr', 'as', 'eu', 'af', 'na', 'sa', 'oc', 'ar', 'an', 'se'];
// 생물: 사는 곳(sphab)으로 정한 대륙 (조선에도 살면 조선) — data/spcont.txt 「id:대륙,…」. 없으면 위경도로.
let SPC = {}; fetch('data/spcont.txt?v=1207ct').then(r => r.ok ? r.text() : '').then(t => { for (const p of t.split(',')) { const [a, b] = p.split(':'); if (a && b) SPC[a] = b; } }).catch(() => { });
const li = () => { const l = String(window.LANG || window.LANG1123 || 'ko'); const i = LANGS.indexOf(l); return i < 0 ? 1 : i; };
const cname = k => { const v = CN[k].split('|'); return v[li()] || v[1]; };
// 위경도 → 대륙 (대략 경계, 바다 생물은 가까운 뭍으로)
function cont(lat, lon) {
  lat = +lat; lon = +lon;
  if (!isFinite(lat) || !isFinite(lon)) return 'as';
  if (lat < -60) return 'an';
  if (lat >= 33 && lat <= 43.6 && lon >= 124 && lon <= 132) return 'kr';
  if (lon >= -170 && lon < -30) return (lat > 13 || (lat > 7 && lon < -77)) ? 'na' : 'sa';
  if (lon < -170 || lon >= 165 || (lon >= 110 && lat < -10)) return 'oc';
  if (lon >= -30 && lon < 60 && lat < 37) {   // 아프리카 / 아라비아
    if (lon >= 34 && lat >= 12) return 'as';
    if (lon >= 32.3 && lat >= 29.5) return 'as';
    return 'af';
  }
  if (lon >= -30 && lon < 45 && lat >= 36) { if (lon >= 26 && lat < 42.2) return 'as'; return 'eu'; }
  if (lon >= 45 && lon < 60 && lat >= 46) return 'eu';   // 우랄 서쪽
  return 'as';
}
const st = document.createElement('style');
st.textContent = `.ct1126{margin:6px 0 10px}.ct1126 h4{margin:8px 4px 2px;display:flex;align-items:baseline;gap:10px;font-size:16px}
.ct1126 h4 .n{font-size:14px;color:#8a5a10}.ct1126 h4 .bar{flex:1;max-width:220px;height:7px;border-radius:4px;background:#d8c79e;overflow:hidden}
.ct1126 h4 .bar i{display:block;height:100%;background:#8a5a10}`;
document.head.appendChild(st);
function regroup() {
  const w = document.getElementById('win'); if (!w || w.querySelector('.ct1126')) return;
  const cards = [...w.querySelectorAll('.m23-card')]; if (cards.length < 8) return;
  let ck;
  if (cards[0].hasAttribute('data-i') && window.Species1124) { const SP = Species1124.list(); ck = c => { const x = SP[+c.dataset.i]; return x ? (SPC[x[0]] || cont(x[1], x[2])) : 'as'; }; }
  else { const LM = window.M23_LM || []; if (LM.length !== cards.length) return; ck = (c, i) => { const x = LM[i]; return cont(x[2], x[3]); }; }
  const G2 = {}; cards.forEach((c, i) => { const k = ck(c, i); (G2[k] = G2[k] || []).push(c); });
  const host = cards[0].parentNode;
  const box = document.createElement('div');
  for (const k of ORDER) {
    const L2 = G2[k]; if (!L2) continue;
    const got = L2.filter(c => !c.classList.contains('off')).length;
    const sec = document.createElement('div'); sec.className = 'ct1126';
    sec.innerHTML = `<h4>${cname(k)}<span class="n">${got} / ${L2.length}</span><span class="bar"><i style="width:${(got / L2.length * 100).toFixed(1)}%"></i></span></h4>`;
    const row = document.createElement('div'); L2.forEach(c => row.appendChild(c)); sec.appendChild(row); box.appendChild(sec);
  }
  host.appendChild(box);
}
// cards1123·species1124 가 openWin 바로 뒤에 「카드 순서 = 목록 순서」로 클릭을 붙이므로, 그 뒤(다음 틀)에 옮긴다
const _ow = openWin;
openWin = function () { const r = _ow.apply(this, arguments); setTimeout(() => { try { regroup(); } catch (e) { console.error('[cont1126]', e); } }, 0); return r; };
window.Cont1126 = { cont };
})();
