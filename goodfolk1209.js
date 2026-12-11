/* ==== goodfolk1209.js (12/09 설계14, 마스터봇 지시 · 설계6b 와 경계 합의) — 착한 일 하는 백성: 도시 지도에 섞여 다니기 + 칭찬·하사·효자문
   행실 사건 자체(착한 일 8종·달 처리·근처 만족도·포상·관직 추천·정책 「선행 포상」·업적 「선행 포상」)는 설계6b 의 conduct1209.js 가 맡는다. 이 파일은 그 위에 얹는다:
   ① 지금 고을의 착한 일 사건 인물(c.cd1209.cases, kind 'good')을 도시 지도 걷는 사람(UIST.walkers)에 섞는다. 직업에 맞는 마을 인물 그림을 쓰고, 알려진 인물이면 머리 위에 작은 별.
      누르면(talkWalker 감쌈) 그 인물의 개인 창 행동 탭(Conduct1209.open)이 열린다. 알려지지 않은 인물도 누르면 알게 된다.
   ② 착한 인물 행동 추가(Conduct1209.actHtml·act 감쌈, kind 'good' 일 때만): 칭찬하기(무료, 한 번) · 쌀과 비단 하사 · 효자문 세워 주기(효행 인물, 정책 「선행 포상」이 켜져 있을 때).
      하사·효자문은 G.p.cdGood(업적 「선행 포상」 누적)에 더한다. 효자문은 고을에 남는다(c.jr1209 = 세운 수).
   설계6b 의 못된 백성(kind 'bad')은 건드리지 않는다(KINDS 에 'bad' 를 넣으면 같은 방식으로 걷게 할 수 있음 — 지금은 good 만).
   읽힘: policy1209.js 로더가 conduct1209.js 바로 뒤에 읽는다(index 안 고침). 글 18개 언어, 단추에 괄호·시간 표시 없음. 수치는 아래 상수 // 결정 대기(밸런스: 마스터봇). */
(function () {
  'use strict';
  if (window.__GF1209) return; window.__GF1209 = true;
  /* ---------- 상수 ---------- */
  const KINDS = ['good'];
  const GIFT_COST = 100, JEONG_COST = 500, BOKHO_COST = 300;
  const BOKHO_GAIN = 2, BOKHO_FAME = 0.8;
  const JEONG_TYPES = ['filial', 'meal'];             // 정문: 효행 · 굶는 이 구휼(경국대전 장권의 효자·환난 구휼자)
  const GATE_MAX = 3;                                  // 도시 지도에 그리는 효자문 수 최대
  const PRAISE_GAIN = 0.5, PRAISE_MIND = 0.2, PRAISE_FAME = 0.2;
  const GIFT_GAIN = 1.0, GIFT_FAME = 0.3;
  const JEONG_GAIN = 3, JEONG_ALL = 1, JEONG_MIND = 2, JEONG_FAME = 2;
  const ACH_N = 100, MOD_MAX = 35;
  const JOB_SPR = { 농부: 'p_porter', 머슴: 'p_porter', 목수: 'p_porter', 도공: 'p_porter', 어부: 'p_porter', 대장장이: 'p_porter', 상인: 'p_merchant', 보부상: 'p_merchant', 주모: 'p_woman', 과부: 'p_woman', 포졸: 'p_police', 선비: 'p_yangban', 훈장: 'p_yangban', 유생: 'p_yangban' };
  /* ---------- 글 (ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar) ---------- */
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TX = {
    ca_praise: '칭찬하기|Praise them|褒める|称赞|稱讚|Elogiar|Elogiar|Loben|Féliciter|Похвалить|Khen ngợi|Memuji|Övmek|Pochwalić|Lodare|Похвалити|ชมเชย|الثناء عليه|प्रशंसा करें|Praise them|Praise them|Praise them|Praise them|Praise them|Praise them|Praise them',
    ca_gift: '쌀과 면포 하사|Bestow rice and cotton cloth|米と木綿を下賜する|赏赐米和棉布|賞賜米和棉布|Otorgar arroz y tela de algodón|Conceder arroz e pano de algodão|Reis und Baumwolltuch schenken|Offrir riz et toile de coton|Пожаловать рис и хлопковую ткань|Ban gạo và vải bông|Menganugerahkan beras dan kain katun|Pirinç ve pamuklu bez bağışla|Nadać ryż i płótno bawełniane|Donare riso e tela di cotone|Подарувати рис і бавовняне полотно|มอบข้าวและผ้าฝ้าย|منح الأرز وقماش القطن|चावल और सूती कपड़ा दें|Bestow rice and cotton cloth|Bestow rice and cotton cloth|Bestow rice and cotton cloth|Bestow rice and cotton cloth|Bestow rice and cotton cloth|Bestow rice and cotton cloth|Bestow rice and cotton cloth',
    ca_bokho: '복호 내려 부역 면제|Grant exemption from labour duty|復戸を与え賦役を免除する|赐复户免除徭役|賜復戶免除徭役|Eximir de las prestaciones de trabajo|Isentar do trabalho obrigatório|Vom Frondienst befreien|Exempter de corvée|Освободить от трудовой повинности|Miễn lao dịch cho gia đình|Membebaskan dari kerja wajib|Angaryadan muaf tut|Zwolnić z pańszczyzny|Esentare dalle corvée|Звільнити від трудової повинності|ยกเว้นการเกณฑ์แรงงาน|الإعفاء من السخرة|बोखो देकर श्रम-कर से छूट दें|Grant exemption from labour duty|Grant exemption from labour duty|Grant exemption from labour duty|Grant exemption from labour duty|Grant exemption from labour duty|Grant exemption from labour duty|Grant exemption from labour duty',
    ca_jeong: '효자문 세워 주기|Raise a filial-piety gate|孝子門を建てる|为其立孝子门|為其立孝子門|Erigir una puerta de piedad filial|Erguer um portão de piedade filial|Ein Tor der Kindespietät errichten|Ériger une porte de piété filiale|Поставить врата сыновней почтительности|Dựng cổng hiếu tử|Mendirikan gerbang bakti anak|Evlat sadakati kapısı dik|Wznieść bramę synowskiej czci|Erigere una porta della pietà filiale|Поставити ворота синівської шани|สร้างประตูเกียรติลูกกตัญญู|إقامة بوابة البرّ بالوالدين|मातृ-पितृ भक्ति का सम्मान-द्वार बनवाएँ|Raise a filial-piety gate|Raise a filial-piety gate|Raise a filial-piety gate|Raise a filial-piety gate|Raise a filial-piety gate|Raise a filial-piety gate|Raise a filial-piety gate',
    r_praise: '칭찬을 건네자 {n}, 고개 숙여 기뻐한다. 이웃들도 흐뭇해한다.|{n} bows, beaming at the praise. The neighbours are pleased too.|褒められた{n}は頭を下げて喜んだ。近所の人々もほほえましく見ている。|{n}听到称赞，低头欢喜。邻居们也很欣慰。|{n}聽到稱讚，低頭歡喜。鄰居們也很欣慰。|{n} se inclina, radiante por el elogio. Los vecinos también se alegran.|{n} se curva, radiante com o elogio. Os vizinhos também ficam contentes.|{n} verneigt sich strahlend über das Lob. Auch die Nachbarn freuen sich.|{n} s’incline, ravi du compliment. Les voisins sont contents aussi.|{n} кланяется, сияя от похвалы. Соседи тоже довольны.|{n} cúi đầu, rạng rỡ vì lời khen. Hàng xóm cũng vui lây.|{n} membungkuk, berseri karena pujian. Para tetangga pun senang.|{n} övgüyle ışıl ışıl eğiliyor. Komşular da memnun.|{n} kłania się, rozpromieniony pochwałą. Sąsiedzi też są zadowoleni.|{n} si inchina, raggiante per l’elogio. Anche i vicini sono contenti.|{n} вклоняється, сяючи від похвали. Сусіди теж задоволені.|{n} ก้มศีรษะด้วยความยินดีที่ได้รับคำชม เพื่อนบ้านก็พลอยปลื้มใจ|انحنى {n} مبتهجًا بالثناء، وسُرّ الجيران أيضًا.|प्रशंसा सुनकर {n} ने खुशी से सिर झुकाया। पड़ोसी भी प्रसन्न हैं।|{n} bows, beaming at the praise. The neighbours are pleased too.|{n} bows, beaming at the praise. The neighbours are pleased too.|{n} bows, beaming at the praise. The neighbours are pleased too.|{n} bows, beaming at the praise. The neighbours are pleased too.|{n} bows, beaming at the praise. The neighbours are pleased too.|{n} bows, beaming at the praise. The neighbours are pleased too.|{n} bows, beaming at the praise. The neighbours are pleased too.',
    r_gift: '나라에서 내린 쌀과 면포를 받고 {n}의 집안이 크게 기뻐한다.|{n}’s family rejoices at the rice and cotton cloth bestowed by the state.|国から下された米と木綿を受け、{n}の家は大いに喜んだ。|收到朝廷赏赐的米和棉布，{n}一家欢天喜地。|收到朝廷賞賜的米和棉布，{n}一家歡天喜地。|La familia de {n} celebra el arroz y la tela de algodón que otorgó el Estado.|A família de {n} celebra o arroz e o pano de algodão concedidos pelo Estado.|{n}s Familie freut sich über Reis und Baumwolltuch vom Staat.|La famille de {n} se réjouit du riz et de la toile de coton offerts par l’État.|Семья {n} радуется рису и хлопковой ткани от государства.|Gia đình {n} mừng rỡ nhận gạo và vải bông triều đình ban.|Keluarga {n} bergembira menerima beras dan kain katun dari negara.|{n} ailesi devletin bağışladığı pirinç ve pamuklu beze çok seviniyor.|Rodzina {n} cieszy się z ryżu i płótna od państwa.|La famiglia di {n} gioisce per il riso e la tela di cotone donati dallo Stato.|Родина {n} радіє рису й бавовняному полотну від держави.|ครอบครัวของ {n} ยินดีอย่างยิ่งที่ได้รับข้าวและผ้าฝ้ายจากทางการ|تبتهج عائلة {n} بالأرز وقماش القطن الممنوحين من الدولة.|राज्य से मिले चावल और सूती कपड़े पाकर {n} का परिवार बहुत प्रसन्न है।|{n}’s family rejoices at the rice and cotton cloth bestowed by the state.|{n}’s family rejoices at the rice and cotton cloth bestowed by the state.|{n}’s family rejoices at the rice and cotton cloth bestowed by the state.|{n}’s family rejoices at the rice and cotton cloth bestowed by the state.|{n}’s family rejoices at the rice and cotton cloth bestowed by the state.|{n}’s family rejoices at the rice and cotton cloth bestowed by the state.|{n}’s family rejoices at the rice and cotton cloth bestowed by the state.',
    r_bokho: '{n}의 집안에 복호를 내려 부역을 덜어 주었다. 이웃들이 본받으려 한다.|{n}’s household is freed from labour duty. The neighbours want to follow the example.|{n}の家に復戸を与え、賦役を免じた。近所の人々も見習おうとしている。|赐{n}家复户，免其徭役。邻里都想效仿。|賜{n}家復戶，免其徭役。鄰里都想效仿。|La casa de {n} queda libre de prestaciones de trabajo. Los vecinos quieren seguir el ejemplo.|A casa de {n} fica livre do trabalho obrigatório. Os vizinhos querem seguir o exemplo.|{n}s Haushalt ist vom Frondienst befreit. Die Nachbarn wollen dem Beispiel folgen.|Le foyer de {n} est exempté de corvée. Les voisins veulent suivre l’exemple.|Семью {n} освободили от трудовой повинности. Соседи хотят брать пример.|Gia đình {n} được miễn lao dịch. Hàng xóm muốn noi theo.|Keluarga {n} dibebaskan dari kerja wajib. Para tetangga ingin meneladaninya.|{n} hanesi angaryadan muaf tutuldu. Komşular örnek almak istiyor.|Dom {n} zwolniono z pańszczyzny. Sąsiedzi chcą brać przykład.|La famiglia di {n} è esentata dalle corvée. I vicini vogliono seguirne l’esempio.|Родину {n} звільнили від трудової повинності. Сусіди хочуть брати приклад.|ครอบครัวของ {n} ได้รับการยกเว้นการเกณฑ์แรงงาน เพื่อนบ้านต่างอยากเอาเป็นแบบอย่าง|أُعفيت أسرة {n} من السخرة، ويريد الجيران الاقتداء بها.|{n} के परिवार को बोखो देकर श्रम-कर में राहत दी गई। पड़ोसी भी इस उदाहरण का अनुसरण करना चाहते हैं।|{n}’s household is freed from labour duty. The neighbours want to follow the example.|{n}’s household is freed from labour duty. The neighbours want to follow the example.|{n}’s household is freed from labour duty. The neighbours want to follow the example.|{n}’s household is freed from labour duty. The neighbours want to follow the example.|{n}’s household is freed from labour duty. The neighbours want to follow the example.|{n}’s household is freed from labour duty. The neighbours want to follow the example.|{n}’s household is freed from labour duty. The neighbours want to follow the example.',
    r_jeong: '{n}의 집 앞에 붉은 효자문이 섰다. 고을 사람들이 본받으려 한다.|A red filial-piety gate now stands before {n}’s home. The townsfolk want to follow the example.|{n}の家の前に赤い孝子門が建った。町の人々は見習おうとしている。|{n}家门前立起了红色的孝子门，乡里人都想效仿。|{n}家門前立起了紅色的孝子門，鄉里人都想效仿。|Una puerta roja de piedad filial se alza ante la casa de {n}. El pueblo quiere seguir su ejemplo.|Um portão vermelho de piedade filial ergue-se diante da casa de {n}. O povo quer seguir o exemplo.|Vor {n}s Haus steht nun ein rotes Tor der Kindespietät. Die Leute wollen dem Beispiel folgen.|Une porte rouge de piété filiale se dresse devant la maison de {n}. Les habitants veulent suivre l’exemple.|Перед домом {n} встали красные врата сыновней почтительности. Горожане хотят брать пример.|Cổng hiếu tử màu đỏ đã dựng trước nhà {n}. Dân làng muốn noi theo.|Gerbang merah bakti anak kini berdiri di depan rumah {n}. Warga ingin meneladaninya.|{n}’in evinin önüne kırmızı bir evlat sadakati kapısı dikildi. Kasaba halkı örnek almak istiyor.|Przed domem {n} stanęła czerwona brama synowskiej czci. Mieszkańcy chcą brać przykład.|Davanti alla casa di {n} ora sorge una porta rossa della pietà filiale. Il paese vuole seguirne l’esempio.|Перед домом {n} постали червоні ворота синівської шани. Містяни хочуть брати приклад.|ประตูเกียรติลูกกตัญญูสีแดงตั้งขึ้นหน้าบ้านของ {n} ชาวเมืองต่างอยากเอาเป็นแบบอย่าง|أُقيمت بوابة حمراء للبرّ بالوالدين أمام بيت {n}، ويريد أهل البلدة الاقتداء به.|{n} के घर के सामने मातृ-पितृ भक्ति का लाल सम्मान-द्वार बना। नगरवासी भी इस उदाहरण का अनुसरण करना चाहते हैं।|A red filial-piety gate now stands before {n}’s home. The townsfolk want to follow the example.|A red filial-piety gate now stands before {n}’s home. The townsfolk want to follow the example.|A red filial-piety gate now stands before {n}’s home. The townsfolk want to follow the example.|A red filial-piety gate now stands before {n}’s home. The townsfolk want to follow the example.|A red filial-piety gate now stands before {n}’s home. The townsfolk want to follow the example.|A red filial-piety gate now stands before {n}’s home. The townsfolk want to follow the example.|A red filial-piety gate now stands before {n}’s home. The townsfolk want to follow the example.'
  };
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : (typeof LANG === 'string' && LANG ? LANG : 'ko'); } catch (e) { return 'ko'; } };
  const IDX = () => { const i = LANGS.indexOf(lang0()); return i < 0 ? 1 : i; };
  function L(k, o) { const row = TX[k]; if (!row) return k; const a = row.split('|'); let s = a[IDX()] || a[1] || a[0]; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }
  const CD = () => window.Conduct1209 || null;
  const polOn = id => { try { return !!(G && Array.isArray(G.policies) && G.policies.indexOf(id) >= 0); } catch (e) { return false; } };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const news = s => { try { if (G && G.news) G.news.push(s); } catch (e) { } };
  const toast0 = s => { try { if (typeof toast === 'function') toast(s); } catch (e) { } };
  const curCity = () => { try { return G && G.cities && G.p ? G.cities[G.p.city] : null; } catch (e) { return null; } };
  const cases = c => { try { return c && c.cd1209 && Array.isArray(c.cd1209.cases) ? c.cd1209.cases : []; } catch (e) { return []; } };
  const findCase = (c, id) => cases(c).find(x => x.id === id) || null;
  function bump(c, g, d) { c.t5_mod = c.t5_mod || {}; c.t5_mod[g] = cl((c.t5_mod[g] || 0) + d, -MOD_MAX, MOD_MAX); }
  function groupOf(cs) { const C = CD(); try { const def = C && C.GOOD ? C.GOOD.find(x => x[0] === cs.type) : null; return def ? def[1] : 'farmer'; } catch (e) { return 'farmer'; } }
  function checkAch() { try { if ((G.p.cdGood || 0) >= ACH_N && !G.p.cdGoodAch) { G.p.cdGoodAch = 1; if (window.Achv1207 && window.Achv1207.unlock) window.Achv1207.unlock('ACH_GOOD_DEEDS'); } } catch (e) { } }

  /* ---------- ① 도시 지도에 섞여 다니기 ---------- */
  function sprOf(cs) { if (cs.sex === 'f') return 'p_woman'; if ((cs.age || 30) < 13) return 'p_child'; return JOB_SPR[cs.job] || 'p_porter'; }
  function seedRnd(s) { let a = (s | 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function sync(UIST) {
    const c = curCity(); if (!c || !UIST || !Array.isArray(UIST.walkers)) return;
    const want = cases(c).filter(x => KINDS.indexOf(x.kind) >= 0), ids = new Set(want.map(x => x.id));
    for (let i = UIST.walkers.length - 1; i >= 0; i--) { const w = UIST.walkers[i]; if (w && w.cdId && (w.cdCity !== c.id || !ids.has(w.cdId))) UIST.walkers.splice(i, 1); }
    const have = new Set(UIST.walkers.filter(w => w && w.cdId).map(w => w.cdId));
    const N = (typeof TOWN !== 'undefined' && TOWN.N) || 15;
    for (const cs of want) {
      if (have.has(cs.id)) continue; const r = seedRnd(cs.seed);
      // c: 밤에도 다니는 행인 값(navy.js walkerAlpha) — 착한 백성은 늘 보이게
      UIST.walkers.push({ axis: r() < 0.5, pos: 0.5 + r() * (N - 1), lane: (r() - 0.5) * 0.5, sp: (0.2 + r() * 0.25) * (r() < 0.5 ? -1 : 1), k: sprOf(cs), ph: r() * 6, c: 0.005, cdId: cs.id, cdCity: c.id, cdKind: cs.kind, pp: { n: cs.name || '', job: cs.job, sex: cs.sex, age: cs.age, seed: cs.seed, city: c.id } });
    }
  }
  function drawMark(g, x, y, hh, t, kind) {       // 머리 위 작은 별(글자 없음)
    const r = Math.max(3, hh * 0.32), cy = y - hh * 2.5 * 1.18 - r, tw = 1 + Math.sin(t / 300) * 0.12;
    g.save(); g.translate(x, cy); g.scale(tw, tw);
    g.fillStyle = kind === 'bad' ? '#c0392b' : '#f2c94c'; g.strokeStyle = kind === 'bad' ? '#5e1a12' : '#6b4a12'; g.lineWidth = Math.max(1, r * 0.22);
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  function drawGate(g, x, y, hh) {                // 붉은 홍살문: 기둥 둘 · 가로대 · 홍살 · 가운데 태극 자리 둥근 판
    const H = hh * 4.2, W = hh * 2.6, red = '#a8322a', dark = '#5e1a12';
    g.save(); g.fillStyle = 'rgba(30,20,10,0.22)'; g.beginPath(); g.ellipse(x, y, W * 0.7, hh * 0.3, 0, 0, 7); g.fill();
    g.fillStyle = red; g.strokeStyle = dark; g.lineWidth = Math.max(1, hh * 0.08);
    for (const sx of [-1, 1]) { g.fillRect(x + sx * W / 2 - hh * 0.14, y - H, hh * 0.28, H); g.strokeRect(x + sx * W / 2 - hh * 0.14, y - H, hh * 0.28, H); }
    g.fillRect(x - W / 2 - hh * 0.3, y - H * 0.92, W + hh * 0.6, hh * 0.22); g.fillRect(x - W / 2, y - H * 0.7, W, hh * 0.16);
    g.lineWidth = Math.max(1, hh * 0.07); g.strokeStyle = red; g.beginPath(); for (let i = 1; i < 8; i++) { const xx = x - W / 2 + W * i / 8; g.moveTo(xx, y - H * 0.7); g.lineTo(xx, y - H * 1.08); } g.stroke();
    g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(x, y - H * 1.0, hh * 0.22, 0, 7); g.fill(); g.restore();
  }
  function hookDraw() {
    if (typeof drawTown !== 'function' || typeof sprPerson !== 'function') return false;
    if (window.__gf1209hooked) return true; window.__gf1209hooked = 1;
    const _sp = sprPerson;
    window.sprPerson = sprPerson = function (g, w, x, y, hh, t, still) {
      if (w && w.gate1209) { try { drawGate(g, x, y, hh); } catch (e) { } return; }
      const r = _sp.apply(this, arguments);
      try { if (w && w.gate1209) return; if (w && w.cdId) { const cs = findCase(curCity(), w.cdId); if (cs && cs.seen) drawMark(g, x, y, hh, t, w.cdKind); } } catch (e) { }
      return r;
    };
    const _dt = drawTown;
    window.drawTown = drawTown = function (cv, G2, UIST, t) {
      try { sync(UIST); } catch (e) { }
      let L0 = null, add = null;
      try { const c = curCity(), n = Math.min(GATE_MAX, (c && c.jr1209) || 0); if (n > 0 && UIST && UIST.layout && UIST.layout.objs) { L0 = UIST.layout; const m = L0.mid + 0.5; add = []; for (let i = 0; i < n; i++) add.push({ type: 'p', gx: m, gy: ((typeof TOWN !== 'undefined' && TOWN.N) || 15) - 0.45 - i * 1.1, w: { gate1209: 1 } }); /* 앞쪽 마을 어귀, 길 위에 걸쳐 */ for (const o of add) L0.objs.push(o); } } catch (e) { }
      try { return _dt.apply(this, arguments); } finally { if (L0 && add) { const S = new Set(add); L0.objs = L0.objs.filter(o => !S.has(o)); } }
    };
    return true;
  }
  function hookTalk() {
    if (typeof talkWalker !== 'function') return false;
    if (talkWalker.__gf1209) return true;
    const _tw = talkWalker;
    const w2 = async function (w) {
      try {
        if (w && w.cdId) { const c = curCity(), cs = findCase(c, w.cdId), C = CD(); if (c && cs && C && C.open) { cs.seen = true; C.open(c, cs.id); return; } }
      } catch (e) { console.warn('goodfolk1209', e); }
      return _tw.apply(this, arguments);
    };
    w2.__gf1209 = true; window.talkWalker = talkWalker = w2; return true;
  }

  /* ---------- ② 착한 인물 행동 추가 ---------- */
  const MINE = ['praise', 'gift', 'bokho', 'jeong'];
  function myActs(cs) {
    const a = []; if (!cs.praised) a.push('praise'); a.push('gift');
    if (polOn('p_sunhaeng')) { a.push('bokho'); if (JEONG_TYPES.indexOf(cs.type) >= 0) a.push('jeong'); }   // 복호·정문은 정책 「선행 포상」이 있을 때
    return a;
  }
  function hookActs() {
    const C = CD(); if (!C || !C.actHtml || !C.act) return false; if (C.__gf1209) return true; C.__gf1209 = true;
    const _html = C.actHtml, _act = C.act;
    C.actHtml = function (rec, c) {
      const base = _html.apply(this, arguments);
      try {
        const cs = C.caseOf ? C.caseOf(c, rec.seed) : null; if (!cs || cs.kind !== 'good') return base;
        const btn = myActs(cs).map(a => '<button class="act" data-cact="' + a + '" style="display:block;width:100%;text-align:left;margin:3px 0"><span>' + L('ca_' + a) + '</span></button>').join('');
        return base + '<div class="acts">' + btn + '</div>';
      } catch (e) { return base; }
    };
    C.act = function (rec, c, a) {
      if (MINE.indexOf(a) < 0) return _act.apply(this, arguments);
      try {
        const cs = C.caseOf ? C.caseOf(c, rec.seed) : null; if (!cs || cs.kind !== 'good') return false; const p = G.p, nm = cs.name || '', g = groupOf(cs);
        const poor = () => { toast0(C.L ? C.L('poor') : ''); return false; };
        if (a === 'praise') {
          if (cs.praised) return false; cs.praised = 1; bump(c, g, PRAISE_GAIN); c.mind = cl((c.mind || 50) + PRAISE_MIND, 0, 100); p.fame = (p.fame || 0) + PRAISE_FAME;
          toast0(L('r_praise', { n: nm })); return true;
        }
        if (a === 'gift') {
          if (p.money < GIFT_COST) return poor(); p.money -= GIFT_COST; bump(c, g, GIFT_GAIN); p.fame = (p.fame || 0) + GIFT_FAME;
          p.cdGood = (p.cdGood || 0) + 1; c.cd1209.cases = c.cd1209.cases.filter(x => x !== cs); news(L('r_gift', { n: nm })); toast0(L('r_gift', { n: nm })); checkAch(); return true;
        }
        if (a === 'bokho') {
          if (!polOn('p_sunhaeng')) return false; if (p.money < BOKHO_COST) return poor(); p.money -= BOKHO_COST; bump(c, g, BOKHO_GAIN); p.fame = (p.fame || 0) + BOKHO_FAME;
          p.cdGood = (p.cdGood || 0) + 1; c.cd1209.cases = c.cd1209.cases.filter(x => x !== cs); news(L('r_bokho', { n: nm })); toast0(L('r_bokho', { n: nm })); checkAch(); return true;
        }
        if (a === 'jeong') {
          if (JEONG_TYPES.indexOf(cs.type) < 0 || !polOn('p_sunhaeng')) return false; if (p.money < JEONG_COST) return poor(); p.money -= JEONG_COST;
          bump(c, g, JEONG_GAIN); for (const k of ['farmer', 'merchant', 'worker', 'scholar', 'unemp']) if (k !== g) bump(c, k, JEONG_ALL);
          c.mind = cl((c.mind || 50) + JEONG_MIND, 0, 100); p.fame = (p.fame || 0) + JEONG_FAME; c.jr1209 = (c.jr1209 || 0) + 1;
          p.cdGood = (p.cdGood || 0) + 1; c.cd1209.cases = c.cd1209.cases.filter(x => x !== cs); news(L('r_jeong', { n: nm })); toast0(L('r_jeong', { n: nm })); checkAch(); return true;
        }
      } catch (e) { console.warn('goodfolk1209', e); }
      return false;
    };
    return true;
  }

  function tryAll() { const a = hookDraw(), b = hookTalk(), d = hookActs(); return a && b && d; }
  if (!tryAll()) { let n = 0; const iv = setInterval(() => { if (tryAll() || ++n > 120) clearInterval(iv); }, 250); }
  window.GoodFolk1209 = { KINDS, L, sync, myActs, hookActs, version: 1 };
})();
