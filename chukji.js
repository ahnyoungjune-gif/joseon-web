/* 1121L 축지링 — 반지(축지링)를 가지고 있으면 큰 지도에서 고을을 누르면 걷지 않고 하루 만에 바로 간다.
   웹 본게임·체험판 공통 덧붙임 파일(18개 언어). 얻는 곳: 전투실험실 헬 한양 선조릉(10분의 1). 원본 travel·cityWin 은 감싸기만 한다. */
(function(){
'use strict';
const TR={"ko": ["축지링", "큰 지도에서 고을을 누르면 걷지 않고 하루 만에 바로 간다", "축지링으로 바로 가기 · {0}일", "축지링으로 땅을 접어 {0}에 닿았다. ({1}일)"], "en": ["Shrink-Earth Ring", "Click a town on the world map to arrive there in a single day, without walking.", "Go instantly with the ring · {0} day", "You folded the earth with the ring and reached {0}. ({1} day)"], "ja": ["縮地リング", "大地図で町を押すと、歩かずに一日でそのまま着く", "縮地リングですぐ行く · {0}日", "縮地リングで地を縮め、{0}に着いた。({1}日)"], "zh-CN": ["缩地戒指", "在大地图上点击城镇，无需步行，一天即可直接到达", "用缩地戒指直接前往 · {0}天", "以缩地戒指缩地成寸，抵达{0}。({1}天)"], "zh-TW": ["縮地戒指", "在大地圖上點擊城鎮，無需步行，一天即可直接抵達", "用縮地戒指直接前往 · {0}天", "以縮地戒指縮地成寸，抵達{0}。({1}天)"], "es": ["Anillo de Encoger la Tierra", "Pulsa una ciudad en el mapa grande y llegarás en un solo día, sin caminar.", "Ir al instante con el anillo · {0} día", "Plegaste la tierra con el anillo y llegaste a {0}. ({1} día)"], "fr": ["Anneau de Pliage de la terre", "Cliquez sur une ville de la grande carte pour y arriver en un seul jour, sans marcher.", "Y aller aussitôt avec l'anneau · {0} jour", "Vous avez plié la terre avec l'anneau et atteint {0}. ({1} jour)"], "de": ["Erdfalt-Ring", "Klicke auf der großen Karte auf eine Stadt und du bist ohne Fußmarsch an einem einzigen Tag dort.", "Mit dem Ring sofort hin · {0} Tag", "Mit dem Ring hast du die Erde gefaltet und {0} erreicht. ({1} Tag)"], "it": ["Anello della Contrazione della Terra", "Clicca una città sulla mappa grande e ci arrivi in un solo giorno, senza camminare.", "Vai subito con l'anello · {0} giorno", "Hai piegato la terra con l'anello e sei giunto a {0}. ({1} giorno)"], "pt": ["Anel de Encolher a Terra", "Clique numa cidade no mapa grande e chegue lá num só dia, sem caminhar.", "Ir já com o anel · {0} dia", "Dobrou a terra com o anel e chegou a {0}. ({1} dia)"], "ru": ["Кольцо Сжатия земли", "Нажмите на город на большой карте — и вы окажетесь там за один день, не идя пешком.", "Сразу туда с кольцом · {0} дн.", "Кольцо сжало землю — вы прибыли: {0}. ({1} дн.)"], "pl": ["Pierścień Skrócenia Ziemi", "Kliknij miasto na dużej mapie, a dotrzesz tam w jeden dzień, bez marszu.", "Idź od razu z pierścieniem · {0} dz.", "Pierścień skrócił ziemię — cel osiągnięty: {0}. ({1} dz.)"], "tr": ["Yer Kısaltma Yüzüğü", "Büyük haritada bir kasabaya tıkla; yürümeden tek günde oraya var.", "Yüzükle hemen git · {0} gün", "Yüzükle yeri katladın. Varış: {0}. ({1} gün)"], "id": ["Cincin Lipat Bumi", "Klik kota di peta besar dan tiba di sana dalam sehari, tanpa berjalan.", "Langsung pergi dengan cincin · {0} hari", "Kau melipat bumi dengan cincin dan tiba di {0}. ({1} hari)"], "vi": ["Nhẫn Súc Địa", "Nhấn vào một thành trên bản đồ lớn là tới nơi chỉ trong một ngày, không phải đi bộ.", "Đi ngay bằng nhẫn · {0} ngày", "Nhẫn súc địa rút ngắn đường đất, bạn đã tới {0}. ({1} ngày)"], "th": ["แหวนย่นระยะทาง", "กดเมืองบนแผนที่ใหญ่ แล้วจะไปถึงภายในวันเดียวโดยไม่ต้องเดิน", "ไปทันทีด้วยแหวน · {0} วัน", "แหวนย่นแผ่นดินพาท่านมาถึง {0} แล้ว ({1} วัน)"], "uk": ["Перстень Стиснення землі", "Натисніть місто на великій мапі — і за один день ви там, без пішої ходи.", "Одразу туди з перснем · {0} дн.", "Перстень стиснув землю — ви прибули: {0}. ({1} дн.)"], "ar": ["خاتم طيّ الأرض", "انقر مدينة على الخريطة الكبيرة فتصل إليها في يوم واحد دون سير.", "اذهب فورًا بالخاتم · {0} يوم", "طويتَ الأرض بالخاتم ووصلتَ إلى {0}. ({1} يوم)"]};
const CHUKJI_DAYS=1;
const NOTICE_MS=2000; // 1122d 사용자: 도착 알림은 누를 필요 없이 2초만 잠깐
const L=TR[window.LANG]||TR.ko;
const F=(s,...a)=>String(s).replace(/\{(\d)\}/g,(m,i)=>a[+i]);
// 1122 사용자: 축지링은 상점에서 팔지 않는다 — 전투실험실 헬 난이도 「한양 선조릉」 귀신을 이기면 10분의 1로 떨구는 반지(전투 가방 arena_bag 의 rings.chuk)를 가진 사람만 쓴다.
//   (유니티 Extras2.cs 가 원본: 헬=축지링 chuk · 나이트메어=작은 축지링 chuk2 · 노말=헌 축지링 chuk3 — 큰 지도 바로 가기는 진짜 축지링 chuk 만)
const RING_KEY='chuk';
const has=()=>{try{const b=JSON.parse(localStorage.getItem('arena_bag')||'null');return !!(b&&b.rings&&b.rings[RING_KEY]);}catch(e){return false;}};
window.hasChukji=has;
async function chukji(to){
  const p=G.p,c=G.cities[to];if(!c||to===p.city||UI.busy)return;
  if(p.field&&typeof leaveField==='function'){UI.busy=true;try{await leaveField();}finally{UI.busy=false;}}
  UI.busy=true;
  try{
    if(typeof closeWin==='function')closeWin();if(typeof sfx==='function')sfx('steps');if(typeof syncCarts==='function')syncCarts();
    p.city=to;UI.layout=null;UI.path=null;await passDays(CHUKJI_DAYS);
    UI.mode='town';
    const msg=F(L[3],c.name,CHUKJI_DAYS);
    if(typeof toast==='function')toast(msg,NOTICE_MS);else if(typeof say==='function')await say(msg);
  }catch(e){console.error('[chukji]',e);}finally{UI.busy=false;}
  if(typeof refresh==='function')refresh();
}
window.chukjiTravel=chukji;
if(typeof travel==='function'){const _tr=travel;travel=async function(to){if(has()&&G&&G.cities&&G.cities[to]&&to!==G.p.city)return chukji(to);return _tr.apply(this,arguments);};}
// 1122d 사용자: 「축지링으로 바로 가기」 단추는 없앤다 — 반지가 있으면 큰 지도에서 다른 고을을 누르는 것만으로 고을 창 없이 바로 간다.
//   지금 있는 고을을 누르거나 반지가 없으면 원래처럼 고을 창. (밸런스 제한은 두지 않음 — 사용자 결정)
if(typeof cityWin==='function'){const _cw=cityWin;cityWin=function(ct){
  try{if(ct&&ct.id&&has()&&G&&G.p&&ct.id!==G.p.city&&G.cities[ct.id]&&!UI.busy){chukji(ct.id);return;}}catch(e){console.warn('[chukji] cityWin',e);}
  return _cw.apply(this,arguments);};}
})();
