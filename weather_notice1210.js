/* weather_notice1210.js — 전장 날씨 알림 (설계봇1, 2026-12-10)
   오너 지시: 날씨 효과가 생길 때 전장에 알림. 새 창 모양 없음 — 본게임과 같은 정중앙 #toast + toast 함수 방식 그대로
   (msgcenter1126.js: #toast 정중앙, 대사 상자(#msg) 떠 있으면 120px 위로).
   * 날씨가 바뀔 때·처음 효과가 생길 때만 알림. 같은 id 는 날씨 한 번(바뀌기 전까지)에 1회 — 반복 금지.
   * 전투 실험실 주소에 ?weather=rain|storm|snow|clear 가 있을 때만 켜진다. 없으면 아무것도 안 함(기본 꺼짐, 기존 동작 불변).
     덧붙임(시험용): ?raindays=N 연속 비 온 날 수, ?woodbow=1 목궁 알림.
   * 소리 없음. 저장 없음. NT.setWeather·나무에는 연결 안 함. 전투 코드 값은 바꾸지 않고 window.WeatherBattle1210 에 올려 두기만.
   * 문장: D:\조선입지전_새프로젝트\설계봇1\계절날씨연구_1210\전장알림_1210\ (원문_한국어.tsv + 번역결과\<언어>.tsv) 에서 변환.
   * 언어 키: 전투 실험실 src/i18n.js 의 mbLang 이 정하는 document.documentElement.lang → 주소 ?lang= → 본게임 localStorage 'tj_lang' → 'ko'. */
(function (root) {
  'use strict';
  const TEXT = {
    "ko": {"w_rain_start":"비가 내리기 시작했습니다.","w_snow_start":"눈이 내리기 시작했습니다.","w_clear":"날씨가 맑아졌습니다.","w_musket":"비가 내려 조총 화승이 꺼질 수 있습니다. (불발 확률 상승)","w_horn_bow":"비에 각궁 아교가 풀려 활 위력이 떨어졌습니다.","w_horn_bow_rainy":"장마가 이어져 각궁 아교가 더 약해졌습니다.","w_mud":"땅이 질척거려 기병이 미끄러집니다.","w_snow_slip":"눈길이라 병사들이 미끄러집니다.","w_wood_bow":"목궁은 비에도 버팁니다.","w_view":"눈비로 멀리 보이지 않습니다.","w_musket_snow":"눈이 화승과 화약 접시에 내려앉아 조총이 불발할 수 있습니다."},
    "ar": {"w_rain_start":"بدأ هطول المطر.","w_snow_start":"بدأ تساقط الثلج.","w_clear":"أصبح الطقس صافيًا.","w_musket":"قد ينطفئ فتيل المسكيت بسبب المطر. (ارتفاع احتمال إخفاق الإطلاق)","w_horn_bow":"تفكك غراء القوس المركب بفعل المطر، فانخفضت قوة القوس.","w_horn_bow_rainy":"ضعف غراء القوس المركب أكثر مع استمرار موسم الأمطار.","w_mud":"ينزلق الفرسان بسبب الأرض الموحلة.","w_snow_slip":"ينزلق الجنود بسبب الطرق الثلجية.","w_wood_bow":"يصمد القوس الخشبي حتى في المطر.","w_view":"تتعذر الرؤية البعيدة بسبب المطر والثلج.","w_musket_snow":"قد يتسبب تساقط الثلج على الفتيل وطاسة البارود في إخفاق إطلاق المسكيت."},
    "de": {"w_rain_start":"Es hat begonnen zu regnen.","w_snow_start":"Es hat begonnen zu schneien.","w_clear":"Das Wetter ist aufgeklart.","w_musket":"Durch den Regen können die Lunten der Musketen erlöschen. (Erhöhte Fehlzündungsgefahr)","w_horn_bow":"Durch den Regen hat sich der Leim der Hornbögen gelöst und die Bogenkraft ist gesunken.","w_horn_bow_rainy":"Der anhaltende Regen hat den Leim der Hornbögen noch weiter geschwächt.","w_mud":"Auf dem matschigen Boden rutscht die Kavallerie aus.","w_snow_slip":"Auf dem verschneiten Boden rutschen die Soldaten aus.","w_wood_bow":"Holzbögen halten auch dem Regen stand.","w_view":"Schnee und Regen schränken die Fernsicht ein.","w_musket_snow":"Schnee auf Lunte und Zündpfanne kann zu Fehlzündungen bei Musketen führen."},
    "en": {"w_rain_start":"Rain has begun to fall.","w_snow_start":"Snow has begun to fall.","w_clear":"The weather has cleared.","w_musket":"Rain may extinguish matchlock fuses. (Misfire chance increased)","w_horn_bow":"Rain has loosened horn bow glue, reducing bow power.","w_horn_bow_rainy":"Prolonged rain has further weakened horn bow glue.","w_mud":"Cavalry are slipping on the muddy ground.","w_snow_slip":"Soldiers are slipping on the snowy ground.","w_wood_bow":"Wooden bows hold up even in the rain.","w_view":"Rain and snow limit long-range visibility.","w_musket_snow":"Snow on the matchcord and flash pan may cause matchlocks to misfire."},
    "es": {"w_rain_start":"Ha comenzado a llover.","w_snow_start":"Ha comenzado a nevar.","w_clear":"El tiempo se ha despejado.","w_musket":"La lluvia puede apagar la mecha de los arcabuces. (Aumenta la probabilidad de fallo)","w_horn_bow":"La lluvia ha aflojado el pegamento de los arcos de cuerno, reduciendo su potencia.","w_horn_bow_rainy":"Las lluvias prolongadas han debilitado aún más el pegamento de los arcos de cuerno.","w_mud":"El terreno está embarrado y la caballería resbala.","w_snow_slip":"El terreno está nevado y los soldados resbalan.","w_wood_bow":"Los arcos de madera resisten incluso bajo la lluvia.","w_view":"La lluvia y la nieve impiden ver a lo lejos.","w_musket_snow":"La nieve sobre la mecha y la cazoleta puede hacer que los mosquetes fallen."},
    "fr": {"w_rain_start":"Il commence à pleuvoir.","w_snow_start":"Il commence à neiger.","w_clear":"Le temps s'est éclairci.","w_musket":"La pluie peut éteindre la mèche des mousquets. (Probabilité de raté accrue)","w_horn_bow":"La pluie ramollit la colle des arcs en corne, réduisant leur puissance.","w_horn_bow_rainy":"Les pluies persistantes affaiblissent davantage la colle des arcs en corne.","w_mud":"Le sol boueux fait glisser la cavalerie.","w_snow_slip":"Les soldats glissent sur le sol enneigé.","w_wood_bow":"Les arcs en bois résistent à la pluie.","w_view":"La neige et la pluie réduisent la visibilité.","w_musket_snow":"La neige sur la mèche et le bassinet peut provoquer des ratés de mousquet."},
    "id": {"w_rain_start":"Hujan mulai turun.","w_snow_start":"Salju mulai turun.","w_clear":"Cuaca telah cerah.","w_musket":"Hujan dapat memadamkan sumbu senapan sundut. (Peluang gagal tembak meningkat)","w_horn_bow":"Hujan melunakkan perekat busur tanduk sehingga daya busur menurun.","w_horn_bow_rainy":"Hujan berkepanjangan makin melemahkan perekat busur tanduk.","w_mud":"Tanah berlumpur membuat kavaleri tergelincir.","w_snow_slip":"Jalan bersalju membuat prajurit tergelincir.","w_wood_bow":"Busur kayu tetap tahan terhadap hujan.","w_view":"Jarak pandang terbatas karena hujan dan salju.","w_musket_snow":"Salju pada sumbu dan piringan mesiu dapat membuat senapan sundut macet."},
    "it": {"w_rain_start":"Ha iniziato a piovere.","w_snow_start":"Ha iniziato a nevicare.","w_clear":"Il tempo si è schiarito.","w_musket":"La pioggia potrebbe spegnere la miccia del moschetto. (Probabilità di cilecca aumentata)","w_horn_bow":"La pioggia ha sciolto la colla dell'arco composito, riducendone la potenza.","w_horn_bow_rainy":"Le piogge monsoniche persistenti hanno indebolito ulteriormente la colla dell'arco composito.","w_mud":"Il terreno fangoso fa scivolare la cavalleria.","w_snow_slip":"I soldati scivolano sul terreno innevato.","w_wood_bow":"L'arco di legno resiste anche alla pioggia.","w_view":"Neve e pioggia riducono la visibilità a distanza.","w_musket_snow":"La neve sulla miccia e sullo scodellino può causare cilecche ai moschetti."},
    "ja": {"w_rain_start":"雨が降り始めました。","w_snow_start":"雪が降り始めました。","w_clear":"天気が晴れました。","w_musket":"雨で火縄銃の火縄が消える恐れがあります。 (不発確率上昇)","w_horn_bow":"雨で角弓の膠が緩み、弓の威力が低下しました。","w_horn_bow_rainy":"長雨が続き、角弓の膠がさらに弱まりました。","w_mud":"地面がぬかるみ、騎兵が滑ります。","w_snow_slip":"雪道のため、兵士たちが滑ります。","w_wood_bow":"木弓は雨にも耐えます。","w_view":"雪や雨で遠くが見えません。","w_musket_snow":"雪が火縄と火皿に積もり、火縄銃が不発になる恐れがあります。"},
    "pl": {"w_rain_start":"Zaczął padać deszcz.","w_snow_start":"Zaczął padać śnieg.","w_clear":"Pogoda się przejaśniła.","w_musket":"Deszcz może zgasić lonty muszkietów. (Zwiększone ryzyko niewypału)","w_horn_bow":"Klej w łukach rogowych osłabł od deszczu, zmniejszając ich siłę.","w_horn_bow_rainy":"Długotrwałe deszcze jeszcze bardziej osłabiły klej w łukach rogowych.","w_mud":"Ziemia jest błotnista, przez co kawaleria się ślizga.","w_snow_slip":"Żołnierze ślizgają się na śniegu.","w_wood_bow":"Łuki drewniane wytrzymują nawet deszcz.","w_view":"Śnieg i deszcz ograniczają widoczność.","w_musket_snow":"Śnieg na loncie i panewce może powodować niewypały muszkietów."},
    "pt": {"w_rain_start":"Começou a chover.","w_snow_start":"Começou a nevar.","w_clear":"O tempo clareou.","w_musket":"A chuva pode apagar a mecha do mosquete. (Maior risco de falha)","w_horn_bow":"A chuva soltou a cola do arco composto, reduzindo seu poder.","w_horn_bow_rainy":"A chuva contínua enfraqueceu ainda mais a cola do arco composto.","w_mud":"O solo lamacento faz a cavalaria escorregar.","w_snow_slip":"Os soldados escorregam no caminho nevado.","w_wood_bow":"O arco de madeira resiste à chuva.","w_view":"A chuva e a neve reduzem a visibilidade à distância.","w_musket_snow":"A neve na mecha e na caçoleta pode fazer os mosquetes falharem."},
    "ru": {"w_rain_start":"Начался дождь.","w_snow_start":"Начался снег.","w_clear":"Погода прояснилась.","w_musket":"Из-за дождя фитили мушкетов могут погаснуть. (Шанс осечки повышен)","w_horn_bow":"От дождя клей роговых луков размок, их мощь снизилась.","w_horn_bow_rainy":"Из-за затяжных дождей клей роговых луков ослаб ещё сильнее.","w_mud":"Земля раскисла, конница скользит.","w_snow_slip":"На заснеженной дороге солдаты скользят.","w_wood_bow":"Деревянные луки выдерживают дождь.","w_view":"Из-за снега и дождя плохо видно вдаль.","w_musket_snow":"Снег на фитиле и пороховой полке может вызвать осечку мушкетов."},
    "th": {"w_rain_start":"ฝนเริ่มตกแล้ว.","w_snow_start":"หิมะเริ่มตกแล้ว.","w_clear":"อากาศแจ่มใสขึ้นแล้ว.","w_musket":"ฝนตกอาจทำให้สายชนวนปืนคาบศิลาดับได้. (โอกาสยิงด้านเพิ่มขึ้น)","w_horn_bow":"ฝนทำให้กาวของธนูเขาสัตว์คลายตัว พลังยิงจึงลดลง.","w_horn_bow_rainy":"ฝนตกต่อเนื่องทำให้กาวของธนูเขาสัตว์ยิ่งอ่อนตัวลง.","w_mud":"พื้นดินเฉอะแฉะทำให้ทหารม้าลื่นไถล.","w_snow_slip":"ทางมีหิมะปกคลุมทำให้เหล่าทหารลื่นไถล.","w_wood_bow":"ธนูไม้ยังคงทนทานแม้ในยามฝนตก.","w_view":"หิมะและฝนทำให้มองเห็นได้ไม่ไกล.","w_musket_snow":"หิมะที่เกาะสายชนวนและจานดินปืนอาจทำให้ปืนคาบศิลายิงด้านได้."},
    "tr": {"w_rain_start":"Yağmur yağmaya başladı.","w_snow_start":"Kar yağmaya başladı.","w_clear":"Hava açıldı.","w_musket":"Yağmur nedeniyle fitilli tüfeklerin ateşleme fitili sönebilir. (Ateş almama ihtimali arttı)","w_horn_bow":"Yağmurda boynuz yayın tutkalı gevşedi ve yay gücü düştü.","w_horn_bow_rainy":"Yağmur mevsimi devam ettiği için boynuz yayın tutkalı daha da zayıfladı.","w_mud":"Çamurlu zemin nedeniyle süvariler kayıyor.","w_snow_slip":"Karlı zemin nedeniyle askerler kayıyor.","w_wood_bow":"Ahşap yaylar yağmurda bile dayanıyor.","w_view":"Kar ve yağmur nedeniyle uzaklar görülemiyor.","w_musket_snow":"Fitil ve barut tavasına düşen kar, fitilli tüfeklerin ateş almamasına yol açabilir."},
    "uk": {"w_rain_start":"Почався дощ.","w_snow_start":"Почався сніг.","w_clear":"Погода прояснилася.","w_musket":"Через дощ ґніт мушкета може згаснути. (Вища ймовірність осічки)","w_horn_bow":"Під дощем клей рогового лука розм'як, і його сила знизилася.","w_horn_bow_rainy":"Через затяжні дощі клей рогового лука ще більше ослаб.","w_mud":"Земля розмокла, і кіннота ковзає.","w_snow_slip":"На засніженій землі воїни ковзають.","w_wood_bow":"Дерев'яний лук витримує навіть дощ.","w_view":"Через сніг із дощем далеко не видно.","w_musket_snow":"Сніг на ґноті й пороховій полиці може спричинити осічку мушкетів."},
    "vi": {"w_rain_start":"Trời bắt đầu đổ mưa.","w_snow_start":"Tuyết bắt đầu rơi.","w_clear":"Thời tiết đã quang đãng.","w_musket":"Mưa có thể làm tắt dây mồi súng hỏa mai. (Tăng tỷ lệ tịt ngòi)","w_horn_bow":"Nước mưa làm rã keo cung sừng, khiến uy lực cung giảm sút.","w_horn_bow_rainy":"Mưa dầm kéo dài khiến keo cung sừng càng yếu đi.","w_mud":"Mặt đất lầy lội khiến kỵ binh bị trượt ngã.","w_snow_slip":"Đường tuyết khiến binh sĩ bị trượt ngã.","w_wood_bow":"Cung gỗ vẫn chịu được mưa.","w_view":"Không thể nhìn xa do mưa tuyết.","w_musket_snow":"Tuyết đọng trên dây mồi và máng thuốc súng có thể khiến súng hỏa mai bị xịt."},
    "zh-CN": {"w_rain_start":"开始下雨了。","w_snow_start":"开始下雪了。","w_clear":"天气放晴了。","w_musket":"下雨可能导致鸟铳火绳熄灭。（哑火概率上升）","w_horn_bow":"雨水使角弓兽胶松脱，弓力下降。","w_horn_bow_rainy":"梅雨持续，角弓兽胶进一步弱化。","w_mud":"地面泥泞，骑兵容易打滑。","w_snow_slip":"雪地路滑，士兵容易打滑。","w_wood_bow":"木弓在雨中依然耐用。","w_view":"雨雪交加，难以看清远处。","w_musket_snow":"积雪落在火绳和药池上，可能导致鸟铳哑火。"},
    "zh-TW": {"w_rain_start":"開始下雨了。","w_snow_start":"開始下雪了。","w_clear":"天氣放晴了。","w_musket":"下雨可能導致鳥銃的火繩熄滅。（啞火機率上升）","w_horn_bow":"角弓的黏膠因雨鬆脫，弓箭威力下降了。","w_horn_bow_rainy":"梅雨持續，角弓的黏膠變得更加脆弱了。","w_mud":"地面泥濘，騎兵容易打滑。","w_snow_slip":"路面積雪，士兵容易打滑。","w_wood_bow":"木弓在雨中也撐得住。","w_view":"雨雪交加，難以看清遠處。","w_musket_snow":"積雪落在火繩與藥池上，可能導致鳥銃啞火。"}
  };
  const IDS = Object.keys(TEXT.ko);
  const TOAST_MS = 3000, GAP_MS = 3300;   // 한 문장 보이는 시간, 다음 문장까지 간격(겹쳐 덮지 않게 줄 세움)

  function pickLang(l) {
    if (!l) return null;
    if (TEXT[l]) return l;
    const s = String(l).replace('_', '-'), low = s.toLowerCase();
    if (low === 'zh-hant' || low === 'zh-tw' || low === 'zh-hk') return 'zh-TW';
    if (low.indexOf('zh') === 0) return 'zh-CN';
    const base = low.split('-')[0];
    return TEXT[base] ? base : null;
  }
  function textOf(id, lang) { const L = pickLang(lang) || 'ko'; return (TEXT[L] && TEXT[L][id]) || TEXT.ko[id] || id; }

  /* 알림 조절기 (DOM 없음 — node 시험 가능).
     opt.show(text, id) : 실제로 띄우는 함수, opt.lang() : 현재 언어, opt.rules : WeatherRules */
  function create(opt) {
    const rules = opt.rules;
    let cur = null, shown = new Set();
    function emit(id, out) { if (shown.has(id)) return; shown.add(id); out.push(id); opt.show(textOf(id, opt.lang ? opt.lang() : 'ko'), id); }
    /* 날씨 설정(바뀌었거나 같은 날씨의 효과가 늘었을 때만 알림). 반환: 이번에 띄운 id 목록 */
    function set(weather, o) {
      o = o || {};
      const w = rules.KINDS.indexOf(weather) >= 0 ? weather : 'clear';
      const out = [];
      if (w !== cur) {
        const prev = cur; cur = w; shown = new Set();   // 새 날씨 = 새 1회 목록
        if (w === 'clear' && prev && prev !== 'clear') emit('w_clear', out);
      }
      const r = rules.forBattle({ weather: w, rainDays: o.rainDays });
      last = { r, o };
      const defer = opt.defer || [];   // 실제 일이 났을 때 trigger() 로 띄울 id (예: 조총 불발이 실제로 난 순간)
      rules.effectIds(r, { woodBow: !!o.woodBow }).forEach(id => { if (defer.indexOf(id) < 0) emit(id, out); });
      return { ids: out, values: r };
    }
    let last = null;
    /* 실제 효과가 난 순간 알림. 지금 날씨에 맞는 id 이고 이번 날씨에 아직 안 띄웠을 때만 (반복 없음) */
    function trigger(id) {
      if (!last) return false;
      const ok = rules.effectIds(last.r, { woodBow: true }).indexOf(id) >= 0;
      if (!ok || shown.has(id)) return false;
      const out = []; emit(id, out); return out.length > 0;
    }
    return { set, trigger, get weather() { return cur; }, shownIds: () => Array.from(shown) };
  }

  const WeatherNotice = { create, textOf, pickLang, TEXT, IDS, version: '1210.1' };
  root.WeatherNotice1210 = WeatherNotice;
  if (typeof module !== 'undefined' && module.exports) { module.exports = WeatherNotice; return; }

  /* ---------------- 브라우저 연결 (전투 실험실, ?weather= 있을 때만) ---------------- */
  if (typeof document === 'undefined' || typeof location === 'undefined') return;
  const qm = /[?&]weather=(rain|storm|snow|clear)\b/.exec(location.search);
  if (!qm) return;   // 기본 꺼짐
  const me = document.currentScript && document.currentScript.src;
  const base = me ? me.replace(/[^\/]*$/, '') : '../';
  const qn = (k, d) => { const m = new RegExp('[?&]' + k + '=(\\d+)').exec(location.search); return m ? +m[1] : d; };

  function curLang() {
    const h = document.documentElement.lang; if (pickLang(h)) return h;
    const q = (/[?&]lang=([A-Za-z_-]+)/.exec(location.search) || [])[1]; if (pickLang(q)) return q;
    try { const s = localStorage.getItem('tj_lang'); if (pickLang(s)) return s; } catch (e) { }
    return 'ko';
  }
  /* #toast 가 없는 화면(전투 실험실)에서는 본게임 index.html 의 #toast 와 같은 모양을 같은 id 로 하나 만든다(새 모양 아님).
     정중앙·대사상자 비키기는 본게임 msgcenter1126.js 를 그대로 불러 맡긴다. */
  const TOAST_CSS = '#toast{position:fixed;left:50%;transform:translateX(-50%);top:44px;background:rgba(36,22,15,.92);border:1px solid #c9a24a;color:#e6c76e;padding:6px 14px;font-size:13px;z-index:7;max-width:calc(100% - 24px);text-align:center;pointer-events:none}#toast[hidden]{display:none}';
  function ensureToast() {
    let el = document.getElementById('toast');
    if (!el) {
      const st = document.createElement('style'); st.id = 'wn1210css'; st.textContent = TOAST_CSS; document.head.appendChild(st);
      el = document.createElement('div'); el.id = 'toast'; el.hidden = true; el.setAttribute('dir', 'auto'); el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    if (!document.getElementById('msgc1126') && !document.querySelector('script[src*="msgcenter1126"]')) {
      const s = document.createElement('script'); s.src = base + 'msgcenter1126.js?v=mc1126b'; document.head.appendChild(s);
    }
    return el;
  }
  /* 본게임 toast(t,ms) 와 같은 동작. 화면에 전역 toast 가 있으면 그것을 쓴다. */
  function toast(t, ms) {
    if (typeof root.toast === 'function' && root.toast.length >= 1 && document.getElementById('toast')) { try { root.toast(t, ms); return; } catch (e) { } }
    const el = ensureToast(); el.textContent = t; el.hidden = false; clearTimeout(el._t); el._t = setTimeout(() => el.hidden = true, ms || 3600);
  }
  const queue = []; let busy = false;
  function pump() { if (busy || !queue.length) return; busy = true; toast(queue.shift(), TOAST_MS); setTimeout(() => { busy = false; pump(); }, GAP_MS); }
  function show(text) { queue.push(text); pump(); }

  function start() {
    if (!root.WeatherRules) { console.warn('[WeatherNotice1210] weather_rules1210.js 없음'); return; }
    ensureToast();
    /* weather_physics1210.js 가 있으면 효과 알림은 실제로 일어난 순간에 (불발·약해진 화살·느려진 걸음) */
    const DEFER = ['w_musket', 'w_musket_snow', 'w_horn_bow', 'w_horn_bow_rainy', 'w_wood_bow', 'w_mud', 'w_snow_slip', 'w_view'];
    const ctl = create({ rules: root.WeatherRules, show, lang: curLang, defer: root.WeatherPhysics1210 ? DEFER : [] });
    const o = { rainDays: qn('raindays', 1), woodBow: /[?&]woodbow=1\b/.test(location.search) };
    const api = {
      set(w, extra) { const r = ctl.set(w, Object.assign({}, o, extra || {})); root.WeatherBattle1210 = r.values; return r.ids; },
      trigger(id) { return ctl.trigger(id); },
      get weather() { return ctl.weather; }, shownIds: ctl.shownIds, lang: curLang
    };
    root.WeatherNotice1210.live = api;
    api.set(qm[1]);   // 첫 효과 알림 (clear 로 시작하면 효과 없음 → 알림 없음)
  }
  /* 화면(언어 바꿈 · mb-wait 가림)이 풀린 뒤 시작 */
  function whenReady() {
    let n = 0;
    const t = setInterval(() => {
      if ((!document.documentElement.classList.contains('mb-wait') && document.body) || ++n > 60) { clearInterval(t); setTimeout(start, 800); }
    }, 250);
  }
  if (document.readyState === 'complete') whenReady(); else root.addEventListener('load', whenReady);
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
