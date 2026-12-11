/* ==== herobond1207.js (12/07 설계3, 미구현 시스템 1): 영웅 인연(Bond) 집계기 — window.HeroMod1207.get(ctx)
   ctx: 'battle' | 'research' | 'town' | 'diplomacy' | 'trade'
   원칙
   - 상태를 저장하지 않고 호출 때마다 계산 → 배치/해제 즉시 반영, 해제 시 원복, 불러오기 뒤 중복 적용 없음.
   - heroperk1203.js(특기 9개)·timeheroes1130.js §13(연구 세종1.4 등)은 다시 곱하지 않는다. 여기는 「인연」 효과만 더한다.
   - 수치는 아래 BOND_TABLE 한 곳에만 둔다. // 결정 대기(GAP-02/03): 설계서 예시값. 결정이 오면 표만 교체.
   - 저장 키는 G.synergy 만(활성 인연 id 목록, 표시용). 옛 저장에 없으면 기본값으로 채운다.
   - 연결: 연구(nationalResearch)는 여기서 감쌈. 전투 한 줄은 vsbattle.js 주인(설계1), 외교는 설계4가 get() 을 부른다. */
(function () {
  'use strict';
  if (window.__HB1207) return; window.__HB1207 = true;

  const CTXS = ['battle', 'research', 'town', 'diplomacy', 'trade'];

  /* 결정 대기(GAP-02/03): 설계서 예시값 — 곱셈은 mul(1=변화 없음), 더하기는 add(0=변화 없음) */
  const BOND_TABLE = {
    genius:   { research: { mul: 1.25 }, inventLuck: 0.15 },                   // 성군과 천재: 연구 +25%, 발명 대성공 +15%p
    imjin:    { battle: { mul: 1.20 }, supplyUse: 0.85 },                      // 임진 구국: 합동 전투력 +20%, 보급 소모 -15%
    conflict: { battle: { moraleAdd: -15 }, eventKey: 'bond_conflict' },       // 충신과 갈등: 사기 -15, 갈등 이벤트
    sayuk:    { town: { kingStabAdd: 20 }, antiCoup: 1.30 },                   // 사육신 절의: 왕권 +20, 반정 저지 +30%
    flame:    { battle: { critAdd: 0.20 }, town: { recruitMul: 1.40 } },       // 독립의 불꽃: 의병 모집 +40%, 치명타 +20%p
    silhak:   { town: { buildCostMul: 0.85 }, techUnlockMul: 0.80 }            // 실학의 여명: 건설비 -15%, 서양기술 해금 -20%
  };

  /* 인연 정의. members: 각 항목은 영웅 id 또는 인물 이름(가신 이름 일치). need = 필요 인원(기본 전체 필수 그룹 충족).
     groups: [[후보들...], ...] — 각 그룹에서 1명 이상 있어야 함(예: 세종 + (장영실|정인지)). */
  const BONDS = [
    { id: 'genius',   name: '성군과 천재',   neg: false, groups: [['sejong', '세종'], ['장영실', '정인지', 'jangyeongsil', 'jeonginji']] },
    { id: 'imjin',    name: '임진 구국',     neg: false, groups: [['yisunsin', '이순신'], ['권율', '유성룡', 'gwonyul', 'yuseongryong']] },
    { id: 'conflict', name: '충신과 갈등',   neg: true,  groups: [['yisunsin', '이순신'], ['원균', 'wongyun']] },
    { id: 'sayuk',    name: '사육신 절의',   neg: false, groups: [['danjong', '단종'], ['성삼문', '박팽년', 'seongsammun', 'parkpaengnyeon']] },
    { id: 'flame',    name: '독립의 불꽃',   neg: false, pool: ['anjunggeun', '안중근', 'kimgu', '김구', 'yunbonggil', '윤봉길', 'hongbeomdo', '홍범도'], need: 2 },
    { id: 'silhak',   name: '실학의 여명',   neg: false, pool: ['정약용', '박지원', '홍대용', 'jeongyakyong', 'parkjiwon', 'hongdaeyong'], need: 2 }
  ];
  // 풀 방식은 사람 단위로 센다(같은 사람의 id·이름 둘 다 있어도 1명). 아래 PERSON 이 id↔이름 묶음.
  const PERSON = {
    anjunggeun: ['anjunggeun', '안중근'], kimgu: ['kimgu', '김구'], yunbonggil: ['yunbonggil', '윤봉길'], hongbeomdo: ['hongbeomdo', '홍범도'],
    jeongyakyong: ['jeongyakyong', '정약용'], parkjiwon: ['parkjiwon', '박지원'], hongdaeyong: ['hongdaeyong', '홍대용']
  };

  /* 내가 그 영웅이거나 가신으로 둠. heroperk1203 의 판정을 먼저 쓰고, 없으면 이름으로 가신 대조(null 검사) */
  function has(key) {
    try {
      if (window.HeroPerk1203 && HeroPerk1203.hasHero && HeroPerk1203.hasHero(key)) return true;
      if (typeof G === 'undefined' || !G) return false;
      if (G.p && (G.p.heroId === key || G.p.name === key)) return true;
      const ret = Array.isArray(G.ret) ? G.ret : [];
      return ret.some(rt => rt && (rt.thId === key || rt.rid === 'th_' + key || rt.id === key || rt.n === key || rt.name === key));
    } catch (e) { return false; }
  }
  const anyOf = list => list.some(has);
  function countPool(b) {
    const seen = new Set(); let n = 0;
    for (const k of b.pool) {
      const person = Object.keys(PERSON).find(p => PERSON[p].indexOf(k) >= 0) || k;
      if (seen.has(person)) continue;
      if (has(k)) { seen.add(person); n++; }
    }
    return n;
  }
  function isActive(b) {
    if (b.groups) return b.groups.every(anyOf);
    return countPool(b) >= (b.need || 2);
  }
  /* 지금 켜진 인연 목록(매번 계산). 긍정 = 금색 배지, 부정 = 적색 경고 배지 */
  function activeBonds() { try { return BONDS.filter(isActive); } catch (e) { return []; } }

  /* ctx 별 집계: { mul:{…}, add:{…}, bonds:[{id,name,neg}] } — 해당 ctx 효과가 없으면 mul 1, add 0 */
  function get(ctx) {
    const out = { ctx, mul: { power: 1, research: 1, supply: 1, recruit: 1, buildCost: 1, techUnlock: 1 }, add: { morale: 0, crit: 0, kingStab: 0 }, bonds: [] };
    if (CTXS.indexOf(ctx) < 0) return out;
    for (const b of activeBonds()) {
      const t = BOND_TABLE[b.id] || {}; const c = t[ctx];
      out.bonds.push({ id: b.id, name: b.name, neg: !!b.neg });
      if (ctx === 'battle' && c) {
        if (c.mul) out.mul.power *= c.mul;
        if (c.moraleAdd) out.add.morale += c.moraleAdd;
        if (c.critAdd) out.add.crit += c.critAdd;
        if (t.supplyUse) out.mul.supply *= t.supplyUse;
      }
      if (ctx === 'research') {
        if (c && c.mul) out.mul.research *= c.mul;
        if (t.techUnlockMul) out.mul.techUnlock *= t.techUnlockMul;
      }
      if (ctx === 'town' && c) {
        if (c.buildCostMul) out.mul.buildCost *= c.buildCostMul;
        if (c.recruitMul) out.mul.recruit *= c.recruitMul;
        if (c.kingStabAdd) out.add.kingStab += c.kingStabAdd;
      }
    }
    return out;
  }


  /* ---- 배지(금색 긍정 / 적색 부정) 이름: 18개 언어 ---- */
  const BOND_LABEL = {"ko": {"genius": "성군과 천재", "imjin": "임진 구국", "conflict": "충신과 갈등", "sayuk": "사육신 절의", "flame": "독립의 불꽃", "silhak": "실학의 여명", "_head": "인연 효과"}, "en": {"genius": "Wise King & Genius", "imjin": "Saving the Nation (Imjin)", "conflict": "Loyal Rivals", "sayuk": "Loyalty of the Six Martyrs", "flame": "Flame of Independence", "silhak": "Dawn of Practical Learning", "_head": "Bond effects"}, "ja": {"genius": "聖君と天才", "imjin": "壬辰救国", "conflict": "忠臣の不和", "sayuk": "死六臣の節義", "flame": "独立の炎", "silhak": "実学の夜明け", "_head": "縁の効果"}, "zh-CN": {"genius": "圣君与天才", "imjin": "壬辰救国", "conflict": "忠臣不和", "sayuk": "死六臣气节", "flame": "独立之火", "silhak": "实学的黎明", "_head": "因缘效果"}, "zh-TW": {"genius": "聖君與天才", "imjin": "壬辰救國", "conflict": "忠臣不和", "sayuk": "死六臣氣節", "flame": "獨立之火", "silhak": "實學的黎明", "_head": "因緣效果"}, "ar": {"genius": "الملك الحكيم والعبقري", "imjin": "إنقاذ الوطن (إمجين)", "conflict": "ولاء متنازع", "sayuk": "وفاء الشهداء الستة", "flame": "شعلة الاستقلال", "silhak": "فجر العلم العملي", "_head": "تأثيرات الروابط"}, "de": {"genius": "Weiser König & Genie", "imjin": "Rettung des Landes (Imjin)", "conflict": "Zwist der Getreuen", "sayuk": "Treue der Sechs Märtyrer", "flame": "Flamme der Unabhängigkeit", "silhak": "Morgenröte der Praktischen Gelehrsamkeit", "_head": "Bindungseffekte"}, "es": {"genius": "Rey sabio y genio", "imjin": "Salvación de la patria (Imjin)", "conflict": "Lealtades en conflicto", "sayuk": "Lealtad de los Seis Mártires", "flame": "Llama de la independencia", "silhak": "Amanecer del saber práctico", "_head": "Efectos de vínculos"}, "fr": {"genius": "Roi sage et génie", "imjin": "Salut de la patrie (Imjin)", "conflict": "Fidèles en conflit", "sayuk": "Loyauté des Six Martyrs", "flame": "Flamme de l'indépendance", "silhak": "Aube du savoir pratique", "_head": "Effets des liens"}, "id": {"genius": "Raja Bijak & Jenius", "imjin": "Penyelamat Negara (Imjin)", "conflict": "Pengabdi yang Berseteru", "sayuk": "Kesetiaan Enam Martir", "flame": "Api Kemerdekaan", "silhak": "Fajar Ilmu Praktis", "_head": "Efek ikatan"}, "it": {"genius": "Re saggio e genio", "imjin": "Salvezza della patria (Imjin)", "conflict": "Fedeli in conflitto", "sayuk": "Lealtà dei Sei Martiri", "flame": "Fiamma dell'indipendenza", "silhak": "Alba del sapere pratico", "_head": "Effetti dei legami"}, "pl": {"genius": "Mądry król i geniusz", "imjin": "Ocalenie ojczyzny (Imjin)", "conflict": "Skłóceni wierni", "sayuk": "Wierność Sześciu Męczenników", "flame": "Płomień niepodległości", "silhak": "Jutrzenka praktycznej nauki", "_head": "Efekty więzi"}, "pt": {"genius": "Rei sábio e gênio", "imjin": "Salvação da pátria (Imjin)", "conflict": "Leais em conflito", "sayuk": "Lealdade dos Seis Mártires", "flame": "Chama da independência", "silhak": "Aurora do saber prático", "_head": "Efeitos de vínculos"}, "ru": {"genius": "Мудрый король и гений", "imjin": "Спасение страны (Имджин)", "conflict": "Раздор верных", "sayuk": "Верность шести мучеников", "flame": "Пламя независимости", "silhak": "Рассвет практической науки", "_head": "Эффекты связей"}, "th": {"genius": "กษัตริย์ผู้ทรงปัญญากับอัจฉริยะ", "imjin": "กอบกู้ชาติ (อิมจิน)", "conflict": "ขุนนางภักดีขัดแย้ง", "sayuk": "ความภักดีของหกผู้พลีชีพ", "flame": "เปลวไฟแห่งเอกราช", "silhak": "รุ่งอรุณแห่งศาสตร์ปฏิบัติ", "_head": "ผลของสายสัมพันธ์"}, "tr": {"genius": "Bilge Kral ve Dahi", "imjin": "Vatanın Kurtuluşu (Imjin)", "conflict": "Sadıklar Çekişmesi", "sayuk": "Altı Şehidin Sadakati", "flame": "Bağımsızlık Alevi", "silhak": "Pratik İlimlerin Şafağı", "_head": "Bağ etkileri"}, "uk": {"genius": "Мудрий король і геній", "imjin": "Порятунок країни (Імджін)", "conflict": "Розбрат вірних", "sayuk": "Вірність шести мучеників", "flame": "Полум'я незалежності", "silhak": "Світанок практичної науки", "_head": "Ефекти зв'язків"}, "vi": {"genius": "Minh quân và thiên tài", "imjin": "Cứu quốc Imjin", "conflict": "Trung thần bất hòa", "sayuk": "Khí tiết Tử lục thần", "flame": "Ngọn lửa độc lập", "silhak": "Bình minh thực học", "_head": "Hiệu ứng nhân duyên"}};
  const GOLD = '#d4a017', RED = '#cc3333';
  const label = id => { const lg = BOND_LABEL[(window.LANG || 'ko')] ? (window.LANG || 'ko') : 'en'; return (BOND_LABEL[lg] && BOND_LABEL[lg][id]) || BOND_LABEL.en[id] || id; };
  const headLabel = () => { const lg = BOND_LABEL[(window.LANG || 'ko')] ? (window.LANG || 'ko') : 'en'; return BOND_LABEL[lg]._head; };
  /* 배지 툴팁: 개발용 JSON 대신 효과 요약문(18개 언어) — 제미나이 검토 R-13 */
  const EFF_TXT = {
    research:  { ko: '연구', en: 'Research', ja: '研究', 'zh-CN': '研究', 'zh-TW': '研究', es: 'Investigación', fr: 'Recherche', de: 'Forschung', it: 'Ricerca', pt: 'Pesquisa', ru: 'Исследования', uk: 'Дослідження', pl: 'Badania', tr: 'Araştırma', ar: 'البحث', th: 'การวิจัย', vi: 'Nghiên cứu', id: 'Penelitian' },
    inventLuck:{ ko: '발명 대성공', en: 'Invention jackpot', ja: '発明大成功', 'zh-CN': '发明大成功', 'zh-TW': '發明大成功', es: 'Gran éxito de invención', fr: "Grande réussite d'invention", de: 'Erfindungsdurchbruch', it: "Grande successo d'invenzione", pt: 'Grande sucesso de invenção', ru: 'Прорывное изобретение', uk: 'Прорив у винаході', pl: 'Przełom wynalazku', tr: 'Büyük buluş başarısı', ar: 'نجاح اختراع كبير', th: 'สิ่งประดิษฐ์ยอดเยี่ยม', vi: 'Phát minh đại thành công', id: 'Sukses besar penemuan' },
    moraleAdd: { ko: '사기', en: 'Morale', ja: '士気', 'zh-CN': '士气', 'zh-TW': '士氣', es: 'Moral', fr: 'Moral', de: 'Moral', it: 'Morale', pt: 'Moral', ru: 'Боевой дух', uk: 'Бойовий дух', pl: 'Morale', tr: 'Moral', ar: 'المعنويات', th: 'ขวัญกำลังใจ', vi: 'Sĩ khí', id: 'Moral' },
    critAdd:   { ko: '치명타', en: 'Critical hits', ja: '会心', 'zh-CN': '暴击', 'zh-TW': '暴擊', es: 'Golpes críticos', fr: 'Coups critiques', de: 'Kritische Treffer', it: 'Colpi critici', pt: 'Críticos', ru: 'Критические удары', uk: 'Критичні удари', pl: 'Trafienia krytyczne', tr: 'Kritik vuruş', ar: 'ضربات حاسمة', th: 'คริติคอล', vi: 'Chí mạng', id: 'Serangan kritis' },
    recruitMul:{ ko: '의병 모집', en: 'Militia recruiting', ja: '義兵募集', 'zh-CN': '义兵招募', 'zh-TW': '義兵招募', es: 'Reclutamiento de milicias', fr: 'Recrutement de milices', de: 'Milizrekrutierung', it: 'Reclutamento milizie', pt: 'Recrutamento de milícias', ru: 'Набор ополчения', uk: 'Набір ополчення', pl: 'Werbunek milicji', tr: 'Milis toplama', ar: 'تجنيد الميليشيا', th: 'รับสมัครทหารอาสา', vi: 'Chiêu mộ nghĩa binh', id: 'Rekrut milisi' }
  };
  function bondTip(id) {
    try {
      const lg = String(window.LANG || 'ko'), t = BOND_TABLE[id]; if (!t) return '';
      const nm = k => (EFF_TXT[k] && (EFF_TXT[k][lg] || EFF_TXT[k].en)) || '', pct = v => (v >= 0 ? '+' : '') + Math.round(v * 100) + '%', out = [];
      const walk = o => { for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === 'object') { if (k === 'research' && typeof v.mul === 'number') out.push(nm('research') + ' ' + pct(v.mul - 1)); else walk(v); }
        else if (k === 'inventLuck' || k === 'critAdd') out.push(nm(k) + ' ' + pct(v) + 'p'); else if (k === 'moraleAdd') out.push(nm(k) + ' ' + (v >= 0 ? '+' : '') + v); else if (k === 'recruitMul') out.push(nm(k) + ' ' + pct(v - 1)); } };
      walk(t); return out.filter(Boolean).join(' · ').replace(/"/g, '');
    } catch (e) { return ''; }
  }
  /* 배지 한 줄 HTML: 긍정 ★ 금색, 부정 ⚠ 적색. 효과 요약은 마우스를 올리면 title 로 */
  function badgesHtml() {
    const bs = activeBonds(); if (!bs.length) return '';
    const eff = ctx => get(ctx).mul;
    const tip = b => bondTip(b.id);
    return '<div class="bond-badges" style="margin:6px 0"><b>' + headLabel() + '</b> ' + bs.map(b => '<span title="' + tip(b) + '" style="color:' + (b.neg ? RED : GOLD) + ';font-weight:bold;margin-right:8px">' + (b.neg ? '⚠ ' : '★ ') + label(b.id) + '</span>').join('') + '</div>';
  }
  /* 표시용(배지·툴팁): 금색/적색 */
  function badges() {
    return activeBonds().map(b => ({ id: b.id, name: label(b.id), neg: !!b.neg, color: b.neg ? 'red' : 'gold' }));
  }

  /* 저장 키 G.synergy: 표시용 목록만. 없으면 기본값 */
  function sync() {
    try { if (typeof G === 'undefined' || !G) return; if (!G.synergy || typeof G.synergy !== 'object') G.synergy = { active: [] }; G.synergy.active = activeBonds().map(b => b.id); } catch (e) {}
  }

  window.HeroMod1207 = { get, badges, badgesHtml, active: () => activeBonds().map(b => b.id), table: BOND_TABLE, bonds: BONDS, tip: bondTip };

  /* 연구 창 위쪽에 활성 인연 배지를 붙인다(창이 열린 직후 한 번) */
  if (typeof researchWin === 'function' && !researchWin.__hb1207b) {
    const _rw = researchWin;
    const w = function () { const r = _rw.apply(this, arguments); try { const win = document.querySelector('#win'); const h = badgesHtml(); if (win && h && !win.querySelector('.bond-badges')) { const sub = win.querySelector('.sub'); if (sub) sub.insertAdjacentHTML('afterend', h); } } catch (e) {} return r; };
    w.__hb1207b = true; window.researchWin = researchWin = w;
  }
  /* 연구: 인연 배율만 더 곱한다(세종 1.4 등 §13 값은 이미 들어간 v 에 있음 → 다시 곱하지 않음) */
  if (typeof nationalResearch === 'function' && !nationalResearch.__hb1207) {
    const _nr = nationalResearch;
    const wrapped = function () {
      let v = _nr.apply(this, arguments);
      try { const m = get('research').mul.research; if (m !== 1 && typeof v === 'number') v = Math.round(v * m); sync(); } catch (e) {}
      return v;
    };
    wrapped.__hb1207 = true; window.nationalResearch = nationalResearch = wrapped;
  }
})();
