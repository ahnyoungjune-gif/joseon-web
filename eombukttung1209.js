/* ==== eombukttung1209.js (12/09 설계6c, 사용자 지시) — 가상 역사 인물 「엄복뚱」: 자전거를 잘 타는 통통한 청년 (사용자가 지은 가상 인물, 실존 인물 이력 없음)
   - 들이는 방법: 기존 역사 인물 체계 HIST_PEOPLE(people.js, {c, from, to, n, job, st}) 에 한 줄을 더한다. 1910년대부터 한양 장터에 나타나고, 친해지면(timeheroes1130 의 등용 해금 · fr 20) 인재 등용에서 가신으로 들인다.
   - 효과(가신이 되면): 탈것 속도 ×1.2 · 탈것 도둑질 발각 확률 ×0.8(음수·중복 없음, 가신 한 명이 한 번만). 자전거만이 아니라 모든 탈것(자전거·오토바이·자동차·수레·증기 수레).
     속도: Eom1209.speedMul() — race1208 탈것 달리기 · 유니티 3D 개인 탈것이 곱한다. 발각: Eom1209.detectMul() — 탈것을 훔치는 쪽의 발각 판정이 곱한다(훔치는 행동은 아직 없음, 생기면 이것만 곱하면 됨).
   - 글은 18개 언어, 이름은 번역·의역 없이 소리대로(en Eom Bok-ttung). 괄호·일수 표시 없음. 효과 설명은 열전 글 한 줄(? 창은 인재 등용 카드 쪽 담당).
   - 초상: img/pt_hero_eombukttung.webp (ally, 목각 반신). 수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇). ==== */
(function () {
  'use strict';
  if (window.__EOM1209) return; window.__EOM1209 = true;
  const SPEED = 1.2, DETECT = 0.8, FROM = 1910, TO = 1960, CITY = 'hanyang', ID = 'eombukttung';
  const ST = { hp: 80, str: 62, spe: 94, cha: 74, biz: 58, int: 50 };   // spe 가 가장 높게(민첩·질주)
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TX = {
    n: '엄복뚱|Eom Bok-ttung|オム・ボクトゥン|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Эом Бок-тун|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Ом Бок-тун|ออม บก-ตุง|أوم بوك-تونغ|ऑम बोक-त्तुंग|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung|Eom Bok-ttung',
    job: '자전거 잘 타는 청년|A young man who rides bikes well|自転車の名手の青年|骑车高手的青年|騎車高手的青年|Joven ciclista hábil|Jovem ciclista habilidoso|Geschickter junger Radfahrer|Jeune cycliste habile|Ловкий молодой велосипедист|Chàng trai đạp xe giỏi|Pemuda lihai bersepeda|Bisiklet ustası genç|Zręczny młody rowerzysta|Giovane ciclista abile|Вправний молодий велосипедист|ชายหนุ่มผู้ปั่นจักรยานเก่ง|شاب بارع في ركوب الدراجة|साइकिल चलाने में निपुण युवक|A young man who rides bikes well|A young man who rides bikes well|A young man who rides bikes well|A young man who rides bikes well|A young man who rides bikes well|A young man who rides bikes well|A young man who rides bikes well',
    bio: '자전거를 좋아하는 가상인물이다.|A fictional character who loves bicycles.|自転車が大好きな架空の人物である。|喜爱自行车的虚构人物。|喜愛自行車的虛構人物。|Es un personaje ficticio al que le encantan las bicicletas.|É um personagem fictício que adora bicicletas.|Eine fiktive Figur, die Fahrräder liebt.|Un personnage fictif qui aime les vélos.|Вымышленный персонаж, который любит велосипеды.|Là nhân vật hư cấu yêu thích xe đạp.|Tokoh fiktif yang menyukai sepeda.|Bisikletleri seven kurgusal bir karakterdir.|To fikcyjna postać, która uwielbia rowery.|Un personaggio immaginario che ama le biciclette.|Вигаданий персонаж, який любить велосипеди.|ตัวละครสมมุติที่ชอบจักรยาน|شخصية خيالية تحب الدراجات.|साइकिलों का शौक़ीन एक काल्पनिक पात्र।|A fictional character who loves bicycles.|A fictional character who loves bicycles.|A fictional character who loves bicycles.|A fictional character who loves bicycles.|A fictional character who loves bicycles.|A fictional character who loves bicycles.|A fictional character who loves bicycles.',
    pn: '두 바퀴의 달인|Master of Two Wheels|二輪の達人|两轮达人|兩輪達人|Maestro de dos ruedas|Mestre das duas rodas|Meister der zwei Räder|Maître des deux roues|Мастер двух колёс|Bậc thầy hai bánh|Ahli Dua Roda|İki Tekerlek Ustası|Mistrz dwóch kółek|Maestro delle due ruote|Майстер двох коліс|ปรมาจารย์สองล้อ|سيد العجلتين|दो पहियों का उस्ताद|Master of Two Wheels|Master of Two Wheels|Master of Two Wheels|Master of Two Wheels|Master of Two Wheels|Master of Two Wheels|Master of Two Wheels',
    pd: '탈것 속도 +20%, 탈것 도둑질 발각 확률 -20%|Vehicle speed +20%, chance of being caught stealing a vehicle -20%|乗り物の速度 +20%、乗り物を盗んだ時に見つかる確率 -20%|载具速度 +20%，盗窃载具时被发现的概率 -20%|載具速度 +20%，盜竊載具時被發現的機率 -20%|Velocidad de vehículos +20%, probabilidad de ser descubierto robando un vehículo -20%|Velocidade de veículos +20%, chance de ser descoberto ao roubar um veículo -20%|Fahrzeuggeschwindigkeit +20 %, Entdeckungsrisiko beim Fahrzeugdiebstahl -20 %|Vitesse des véhicules +20 %, risque d’être pris en volant un véhicule -20 %|Скорость транспорта +20%, шанс быть пойманным при краже транспорта -20%|Tốc độ phương tiện +20%, xác suất bị phát hiện khi trộm phương tiện -20%|Kecepatan kendaraan +20%, peluang ketahuan mencuri kendaraan -20%|Araç hızı +%20, araç çalarken yakalanma ihtimali -%20|Prędkość pojazdów +20%, szansa wykrycia przy kradzieży pojazdu -20%|Velocità dei veicoli +20%, probabilità di essere scoperti rubando un veicolo -20%|Швидкість транспорту +20%, шанс бути впійманим при крадіжці транспорту -20%|ความเร็วยานพาหนะ +20% โอกาสถูกจับได้ตอนขโมยยานพาหนะ -20%|سرعة المركبات +20%، واحتمال اكتشافك عند سرقة مركبة -20%|वाहन गति +20%, वाहन चोरी करते पकड़े जाने की संभावना -20%|Vehicle speed +20%, chance of being caught stealing a vehicle -20%|Vehicle speed +20%, chance of being caught stealing a vehicle -20%|Vehicle speed +20%, chance of being caught stealing a vehicle -20%|Vehicle speed +20%, chance of being caught stealing a vehicle -20%|Vehicle speed +20%, chance of being caught stealing a vehicle -20%|Vehicle speed +20%, chance of being caught stealing a vehicle -20%|Vehicle speed +20%, chance of being caught stealing a vehicle -20%',
    got: '{n}이 가신이 되었다. {p}: {d}|{n} joined you as a retainer. {p}: {d}|{n}が家臣になった。{p}：{d}|{n} 成为了家臣。{p}：{d}|{n} 成為了家臣。{p}：{d}|{n} se unió como vasallo. {p}: {d}|{n} tornou-se seu vassalo. {p}: {d}|{n} ist nun dein Gefolgsmann. {p}: {d}|{n} devient votre vassal. {p} : {d}|{n} стал вашим вассалом. {p}: {d}|{n} đã trở thành gia thần. {p}: {d}|{n} menjadi pengikut Anda. {p}: {d}|{n} adamınız oldu. {p}: {d}|{n} został twoim wasalem. {p}: {d}|{n} è diventato tuo vassallo. {p}: {d}|{n} став вашим васалом. {p}: {d}|{n} เป็นข้าราชบริพารแล้ว {p}: {d}|انضم {n} إليك تابعا. {p}: {d}|{n} आपके अनुचर बने। {p}: {d}|{n} joined you as a retainer. {p}: {d}|{n} joined you as a retainer. {p}: {d}|{n} joined you as a retainer. {p}: {d}|{n} joined you as a retainer. {p}: {d}|{n} joined you as a retainer. {p}: {d}|{n} joined you as a retainer. {p}: {d}|{n} joined you as a retainer. {p}: {d}'
  };
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : (window.LANG || 'ko'); } catch (e) { return 'ko'; } };
  const IDX = () => { const i = LANGS.indexOf(lang0()); return i < 0 ? 1 : i; };
  function L(k, o) { const a = TX[k].split('|'); let s = a[IDX()] || a[1] || a[0]; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }
  const NAMES = () => TX.n.split('|');
  /* 내 가신인가: G.ret 에 이름(어느 언어든)이나 rid h_<이름> 이 있으면 */
  function owned() {
    try {
      const list = (typeof G !== 'undefined' && G && Array.isArray(G.ret)) ? G.ret : []; const ns = NAMES();
      return list.some(x => x && (ns.indexOf(x.n) >= 0 || ns.some(n => x.rid === 'h_' + n)));
    } catch (e) { return false; }
  }
  const speedMul = () => (owned() ? SPEED : 1);
  const detectMul = () => Math.max(0, Math.min(1, owned() ? DETECT : 1));   // 0~1 로 묶음(음수·1 초과 없음)
  function reg() {
    try {
      if (typeof HIST_PEOPLE === 'undefined' || !Array.isArray(HIST_PEOPLE)) return false;
      if (HIST_PEOPLE.some(h => h && h.eom1209)) return true;
      HIST_PEOPLE.push({ c: CITY, from: FROM, to: TO, n: L('n'), job: L('job'), st: Object.assign({}, ST), sex: 'm', eom1209: true, id: ID });
      return true;
    } catch (e) { console.warn('eombukttung1209', e); return true; }
  }
  /* 가신이 된 첫 순간 한 번 알림 */
  function tick() {
    try {
      if (typeof G === 'undefined' || !G || !G.p) return; if (!owned()) return; G.eom1209 = G.eom1209 || {};
      if (!G.eom1209.told) { G.eom1209.told = 1; if (G.news) G.news.push('!' + L('got', { n: L('n'), p: L('pn'), d: L('pd') })); }
    } catch (e) { }
  }
  /* 초상: 기본 초상 그림(img/pt_hero_eombukttung.webp)을 불러 두고 인물 목록·가신·만난 사람에 pt 를 붙인다(안 붙이면 시드로 정해진 임의 초상이 나옴) */
  const PT = 'hero_eombukttung';
  function isMe(x) { return !!x && NAMES().indexOf(x.n) >= 0; }
  function loadPt() { try { if (typeof loadImg === 'function' && !loadPt.done) { loadPt.done = true; loadImg('pt_' + PT, 'img/pt_' + PT + '.webp'); } } catch (e) { loadPt.done = false; } }
  function wrapResidents() {
    try {
      if (typeof residents !== 'function' || residents.__eom) return false; const _r = residents;
      const w = function () { const L = _r.apply(this, arguments); try { loadPt(); if (Array.isArray(L)) for (const x of L) if (isMe(x)) x.pt = PT; } catch (e) { } return L; };
      w.__eom = true; window.residents = residents = w; return true;
    } catch (e) { return false; }
  }
  function syncPt() { try { loadPt(); if (typeof G === 'undefined' || !G) return; for (const k of ['met', 'ret']) if (Array.isArray(G[k])) for (const x of G[k]) if (isMe(x) && x.pt !== PT) x.pt = PT; } catch (e) { } }
  window.Eom1209 = { version: 1, speedMul, detectMul, owned, name: () => L('n'), perk: () => ({ n: L('pn'), d: L('pd') }), bio: () => L('bio'), SPEED, DETECT, tick, L };
  reg(); loadPt(); wrapResidents(); [400, 1500, 4000].forEach(t => setTimeout(() => { reg(); loadPt(); wrapResidents(); }, t)); setInterval(() => { tick(); syncPt(); }, 5000);
})();
