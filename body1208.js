/* ==== body1208.js (설계3c, 12/08 밤 — 사용자 「얼굴을 고른 뒤 신체 비율 화면에서 몸을 자유롭게」 결정 §8) ====
   캐릭터 만들기 ③ 기본 정보 단계(새 화면 없음)에 「신체」 막대: 체격·근육(−100~100) · 나이 느낌·어깨·배·가슴(0~100) + 키(cm)·몸무게(kg) 막대(범위는 아래 12/11).
   저장: G.p.body = { v:2, sex, h, w, bmi, speedFactor, build, muscle, age, shoulder, belly, bellyUser, chest } (설계10 tpsbody1208 · 유니티 ExtTpsPlayer 가 읽음). 안드로이드판은 2D 라 미리보기 없이 막대만.
   막대 → 모양 키 값은 읽는 쪽이 bar_max.json 으로 변환(가슴은 청소년 이용가 원칙으로 여자 0.5·남 1.5 상한이 거기 들어 있음) — 여기선 막대 값만 저장.
   title1126.js s3() 가 Body1208.html(mob) 을 부르고, 이 파일이 renderCreate(키 범위)·startGame(G.p.body 저장)을 감싼다. 글은 18개 언어, 단추·막대 글에 괄호 없음.
   12/11 키몸무게(프로젝트_결정_기록 2026-12-11 · 키몸무게_계획.md 6절 오너 답):
     키 150~230cm · 몸무게 35~185kg 남녀 공통(옛 남 145~177·여 137~168 폐기), 범위 밖은 가까운 끝값.
     몸무게 막대 추가. 몸무게 ↔ 체격 막대 연동: 체격 = BMI(kg÷m²) 띠 13 / B0 / 32 로 펼침(B0 기준 몸 남 20.1·여 18.0), 32~45 는 배 막대에 덧(snapshot 에서 더함),
     띠 밖은 모양이 끝값에서 멈춤(kg·cm 숫자는 그대로). 체격 막대를 움직이면 그 BMI 의 kg 으로 몸무게가 바뀐다.
     주사위(randomizeCC): 남 158~190cm·50~95kg, 여 150~178cm·40~80kg. 옛 세이브: 불러온 뒤 늘 끝값으로 자름(잘려 저장된 키는 되살리지 않음).
     이동 속도 배율 speedFactor(item 401): BMI 만 — 22 에서 1.0, 낮으면 1마다 +1%(최대 1.1), 높으면 1마다 −2%(최소 0.7). 키 무관, 공격 속도 불변. fist1211 spdOf · 유니티 JBody1208.SpeedMul 과 같은 식. */
(function () {
  'use strict';
  if (window.Body1208) return;
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TX = {
    body: '신체|Body|身体|身体|身體|Cuerpo|Corpo|Körper|Corps|Тело|Cơ thể|Tubuh|Vücut|Ciało|Corpo|Тіло|ร่างกาย|الجسم|शरीर|Body|Body|Body|Body|Body|Body|Body',
    build: '체격|Build|体格|体格|體格|Complexión|Compleição|Statur|Corpulence|Телосложение|Vóc dáng|Perawakan|Yapı|Budowa|Corporatura|Статура|รูปร่าง|البنية|कद-काठी|Build|Build|Build|Build|Build|Build|Build',
    muscle: '근육|Muscle|筋肉|肌肉|肌肉|Músculo|Músculo|Muskeln|Muscles|Мышцы|Cơ bắp|Otot|Kas|Mięśnie|Muscoli|М’язи|กล้ามเนื้อ|العضلات|मांसपेशियाँ|Muscle|Muscle|Muscle|Muscle|Muscle|Muscle|Muscle',
    age: '나이 느낌|Looks age|見た目の年齢|看起来的年龄|看起來的年齡|Edad aparente|Idade aparente|Wirkendes Alter|Âge apparent|Видимый возраст|Tuổi trông|Usia tampak|Görünen yaş|Wygląd wiekowy|Età apparente|Вигляд віку|อายุที่ดูเหมือน|العمر الظاهر|दिखने में उम्र|Looks age|Looks age|Looks age|Looks age|Looks age|Looks age|Looks age',
    shoulder: '어깨|Shoulders|肩幅|肩宽|肩寬|Hombros|Ombros|Schultern|Épaules|Плечи|Vai|Bahu|Omuzlar|Ramiona|Spalle|Плечі|ไหล่|الأكتاف|कंधे|Shoulders|Shoulders|Shoulders|Shoulders|Shoulders|Shoulders|Shoulders',
    belly: '배|Belly|お腹|腹部|腹部|Barriga|Barriga|Bauch|Ventre|Живот|Bụng|Perut|Karın|Brzuch|Pancia|Живіт|พุง|البطن|पेट|Belly|Belly|Belly|Belly|Belly|Belly|Belly',
    chest: '가슴|Chest|胸|胸部|胸部|Pecho|Peito|Brust|Poitrine|Грудь|Ngực|Dada|Göğüs|Klatka|Petto|Груди|หน้าอก|الصدر|छाती|Chest|Chest|Chest|Chest|Chest|Chest|Chest',
    weight: '몸무게|Weight|体重|体重|體重|Peso|Peso|Gewicht|Poids|Вес|Cân nặng|Berat|Kilo|Waga|Peso|Вага|น้ำหนัก|الوزن|वज़न|Berat|Gewicht|Vikt|Váha|Súly|Timbang|Greutate',
    height: '키|Height|身長|身高|身高|Altura|Altura|Größe|Taille|Рост|Chiều cao|Tinggi|Boy|Wzrost|Altezza|Зріст|ส่วนสูง|الطول|ऊँचाई|Height|Height|Height|Height|Height|Height|Height',
    close: '닫기|Close|閉じる|关闭|關閉|Cerrar|Fechar|Schließen|Fermer|Закрыть|Đóng|Tutup|Kapat|Zamknij|Chiudi|Закрити|ปิด|إغلاق|बंद करें|Close|Close|Close|Close|Close|Close|Close'
  };
  const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
  const tr = k => { const a = String(TX[k] || k).split('|'); return a[Math.max(0, LANGS.indexOf(lang()))] || a[1] || a[0]; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const BARS = [['build', -100, 100], ['muscle', -100, 100], ['age', 0, 100], ['shoulder', 0, 100], ['belly', 0, 100], ['chest', 0, 100]];
  const RANGE = { m: [150, 230], f: [150, 230] }, WRANGE = [35, 185];
  const B0 = { m: 20.1, f: 18.0 }, BMI_LO = 13, BMI_HI = 32, BMI_BELLY = 45;   /* 키몸무게_계획.md 2.2 (오너 확정: 13/32/45 펼침) */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const cc = () => { try { return typeof CC !== 'undefined' ? CC : null; } catch (e) { return null; } };
  function state() { const c = cc(); if (!c) return { build: 0, muscle: 0, age: 0, shoulder: 0, belly: 0, chest: 0, ageTouched: false }; if (!c.body || typeof c.body !== 'object') c.body = { build: 0, muscle: 0, age: 0, shoulder: 0, belly: 0, chest: 0, ageTouched: false }; return c.body; }
  function ageAuto() { const c = cc(); const a = c ? +c.age || 28 : 28; return clamp(Math.round((a - 25) / 45 * 100), 0, 100); }
  function heightCm() { const c = cc(); const r = RANGE[c && c.sex === 'f' ? 'f' : 'm']; return clamp(Math.round(+(c && c.height) || 174), r[0], r[1]); }
  function weightKg() { const c = cc(); return clamp(Math.round(+(c && c.weight) || 68), WRANGE[0], WRANGE[1]); }
  /* 몸무게 ↔ 체격(BMI 띠). 모양 키 값 = 막대/100 × bar_max(체중+ 2.5 · 체중− 2.0 · 배 2.0) — 읽는 쪽이 변환 */
  const bmiOf = (cm, kg) => kg / Math.pow(cm / 100, 2);
  /* 이동 속도 배율: BMI 만(키·성별 무관). 몸무게를 모르면(없음·0) 1 */
  function speedOf(cm, kg) {
    if (!(+cm > 0) || !(+kg > 0)) return 1;
    const bmi = bmiOf(clamp(+cm, RANGE.m[0], RANGE.m[1]), clamp(+kg, WRANGE[0], WRANGE[1]));
    const v = bmi <= 22 ? Math.min(1.1, 1 + 0.01 * (22 - bmi)) : Math.max(0.7, 1 - 0.02 * (bmi - 22));
    return Math.round(v * 1000) / 1000;
  }
  function shapeOf(cm, kg, sex) {
    const bmi = bmiOf(clamp(cm, RANGE.m[0], RANGE.m[1]), clamp(kg, WRANGE[0], WRANGE[1])), b0 = B0[sex === 'f' ? 'f' : 'm'];
    const build = bmi >= b0 ? 100 * Math.min(1, (bmi - b0) / (BMI_HI - b0)) : -100 * Math.min(1, (b0 - bmi) / (b0 - BMI_LO));
    const belly = 100 * clamp((bmi - BMI_HI) / (BMI_BELLY - BMI_HI), 0, 1);
    return { bmi: Math.round(bmi * 10) / 10, build: Math.round(build), bellyAdd: Math.round(belly), edge: bmi < BMI_LO || bmi > BMI_BELLY };
  }
  function kgOfBuild(cm, build, sex) {   /* 체격 막대 → 그 키에서 그 BMI 가 되는 kg (35~185 로 자름) */
    const b0 = B0[sex === 'f' ? 'f' : 'm'], t = clamp(+build || 0, -100, 100) / 100;
    const bmi = t >= 0 ? b0 + t * (BMI_HI - b0) : b0 + t * (b0 - BMI_LO);
    return clamp(Math.round(bmi * Math.pow(cm / 100, 2)), WRANGE[0], WRANGE[1]);
  }
  function curSex() { const c = cc(); return c && c.sex === 'f' ? 'f' : 'm'; }
  function val(k) { const b = state(); if (k === 'age' && !b.ageTouched) return ageAuto(); if (k === 'build') return shapeOf(heightCm(), weightKg(), curSex()).build; return +b[k] || 0; }
  function snapshot(sexOverride) {
    const c = cc(); const sex = sexOverride || (c && c.sex) || 'm';
    const sh = shapeOf(heightCm(), weightKg(), sex);
    return { v: 2, sex: sex === 'f' ? 'f' : 'm', h: heightCm(), w: weightKg(), bmi: sh.bmi, speedFactor: speedOf(heightCm(), weightKg()), build: sh.build, muscle: val('muscle'), age: val('age'), shoulder: val('shoulder'), belly: clamp(val('belly') + sh.bellyAdd, 0, 100), bellyUser: val('belly'), chest: val('chest') };
  }
  const row = (k, a, b) => { const v = val(k); return `<div class="b1208-row" data-k="${k}"><label for="b1208-${k}">${esc(tr(k))}</label><input type="range" id="b1208-${k}" data-b1208="${k}" min="${a}" max="${b}" value="${v}"><output id="b1208-${k}-v">${v}</output></div>`; };
  function hrow() { const c = cc(); const r = RANGE[c && c.sex === 'f' ? 'f' : 'm']; const v = heightCm(); return `<div class="b1208-row" data-k="height"><label for="b1208-height">${esc(tr('height'))}</label><input type="range" id="b1208-height" data-b1208h="1" min="${r[0]}" max="${r[1]}" value="${v}"><output id="b1208-height-v">${v}cm</output></div>`; }
  function wrow() { const v = weightKg(); return `<div class="b1208-row" data-k="weight"><label for="b1208-weight">${esc(tr('weight'))}</label><input type="range" id="b1208-weight" data-b1208w="1" min="${WRANGE[0]}" max="${WRANGE[1]}" value="${v}"><output id="b1208-weight-v">${v}kg</output></div>`; }
  function rows() { return hrow() + wrow() + BARS.map(([k, a, b]) => row(k, a, b)).join(''); }
  /* 데스크톱(그림 위 칸) · 휴대폰(접이식) */
  function html(mob, sPos) {
    if (mob) return `<details class="b1208-det"><summary>${esc(tr('body'))}</summary>${rows()}</details>`;
    const pos = typeof sPos === 'function' ? sPos : (b => `left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px`);
    return `<button type="button" class="b1208-open" data-b1208-open="1" style="${pos([452, 148, 120, 46])}">${esc(tr('body'))}</button>` +
      `<div class="b1208-pn" id="b1208-pn" style="${pos([244, 150, 326, 560])}"><div class="b1208-h"><b>${esc(tr('body'))}</b><button type="button" class="b1208-x" data-b1208-x="1">${esc(tr('close'))}</button></div>${rows()}</div>`;
  }
  /* 스타일 */
  (function () {
    const st = document.createElement('style'); st.textContent = `
.b1208-open{position:absolute;z-index:12;font:700 22px/1 "Gowun Batang","Nanum Myeongjo",serif;color:#f6e7c1;background:linear-gradient(#2a3f6b,#1b2a4c);border:2px solid #d9b46a;border-radius:26px;cursor:pointer;box-shadow:0 2px 6px #0008}
.b1208-open:hover{filter:brightness(1.15)}
.b1208-pn{position:absolute;z-index:30;display:none;box-sizing:border-box;padding:14px 16px;background:#efe4c8;color:#2a1d12;border:4px solid #4a2e1a;outline:2px solid #c9a24a;border-radius:6px;box-shadow:0 10px 30px #000a;font-family:"Gowun Batang","Nanum Myeongjo",serif}
.b1208-pn.on{display:block}
.b1208-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.b1208-h b{font-size:26px}
.b1208-x{font:700 16px/1 inherit;padding:6px 12px;color:#f6e7c1;background:#2a3f6b;border:1px solid #c9a24a;border-radius:14px;cursor:pointer}
.b1208-row{display:grid;grid-template-columns:100px 1fr 66px;align-items:center;gap:8px;margin:12px 0;font-size:19px}
.b1208-row input[type=range]{width:100%;accent-color:#8a5a2a}.b1208-row output{text-align:right;font-variant-numeric:tabular-nums}
.b1208-det{margin:8px 0;padding:6px 10px;border:1px solid #b8945f;border-radius:8px;background:#efe4c8aa;color:#2a1d12}.b1208-det summary{font-weight:700;cursor:pointer;padding:4px 0}.b1208-det .b1208-row{grid-template-columns:90px 1fr 58px;font-size:15px;margin:8px 0}`;
    document.head.appendChild(st);
  })();
  /* 이벤트(전달 방식 — 단계가 다시 그려져도 유지) */
  document.addEventListener('click', e => {
    const t = e.target && e.target.closest ? e.target.closest('[data-b1208-open],[data-b1208-x]') : null; if (!t) return;
    const pn = document.getElementById('b1208-pn'); if (!pn) return; e.preventDefault(); e.stopPropagation();
    if (t.hasAttribute('data-b1208-open')) pn.classList.toggle('on'); else pn.classList.remove('on');
  }, true);
  document.addEventListener('input', e => {
    const t = e.target; if (!t || !t.getAttribute) return;
    if (t.getAttribute('data-b1208h')) { setHW('height', t.value, t); return; }
    if (t.getAttribute('data-b1208w')) { setHW('weight', t.value, t); return; }
    const k = t.getAttribute('data-b1208'); if (!k) return;
    const b = state(); const v = Math.round(+t.value);
    if (k === 'build') { const c = cc(); if (c) setHW('weight', kgOfBuild(heightCm(), v, curSex()), null, true); b.build = v; document.querySelectorAll('#b1208-build-v').forEach(o => { o.textContent = v; }); document.querySelectorAll('[data-b1208="build"]').forEach(i => { if (i !== t) i.value = v; }); return; }
    b[k] = v; if (k === 'age') b.ageTouched = true;
    document.querySelectorAll('#b1208-' + k + '-v').forEach(o => { o.textContent = v; });
    document.querySelectorAll('[data-b1208="' + k + '"]').forEach(i => { if (i !== t) i.value = v; });
  }, true);
  /* 키·몸무게 값 하나를 정하고 화면의 모든 표시(신체 창 막대·숫자, ③ 화면 숫자 칸·막대, 옛 숨은 칸)를 맞춘다. 다시 그리지 않는다(막대를 끄는 중이므로). */
  function setHW(k, raw, from, keepBuild) {
    const c = cc(); if (!c) return; const isH = k === 'height'; const r = isH ? RANGE[curSex()] : WRANGE;
    let v = Math.round(+raw); if (!isFinite(v)) v = isH ? heightCm() : weightKg(); v = clamp(v, r[0], r[1]);
    c[k] = v; const unit = isH ? 'cm' : 'kg';
    const hid = document.getElementById('cc-' + k); if (hid) { hid.min = r[0]; hid.max = r[1]; hid.value = v; const lb = hid.parentNode && hid.parentNode.querySelector ? hid.parentNode.querySelector('b') : null; if (lb) lb.textContent = v + unit; }
    document.querySelectorAll('#b1208-' + k + '-v').forEach(o => { o.textContent = v + unit; });
    document.querySelectorAll(isH ? '[data-b1208h]' : '[data-b1208w]').forEach(i => { if (i !== from) i.value = v; });
    document.querySelectorAll('input[data-hwn="' + k + '"]').forEach(i => { if (i !== from && document.activeElement !== i) i.value = v; });
    document.querySelectorAll('input[data-hwr="' + k + '"]').forEach(i => { if (i !== from) i.value = v; });
    try { document.dispatchEvent(new Event('hw1211')); } catch (e) { }
    if (!keepBuild) { const bv = shapeOf(heightCm(), weightKg(), curSex()).build; document.querySelectorAll('#b1208-build-v').forEach(o => { o.textContent = bv; }); document.querySelectorAll('[data-b1208="build"]').forEach(i => { i.value = bv; }); }
    return v;
  }
  /* 키·몸무게 범위 — 옛 칸 #cc-height · #cc-weight 의 min·max 를 새 범위로(title1126 ③ 화면 ± 단추·숫자 칸이 이 min·max 를 읽는다) */
  function fitHeight() {
    const c = cc(); if (!c) return; const r = RANGE[c.sex === 'f' ? 'f' : 'm'];
    c.height = clamp(Math.round(+c.height || 174), r[0], r[1]); c.weight = clamp(Math.round(+c.weight || 68), WRANGE[0], WRANGE[1]);
    [['height', r, 'cm'], ['weight', WRANGE, 'kg']].forEach(([k, rr, u]) => { const e = document.getElementById('cc-' + k); if (e) { e.min = rr[0]; e.max = rr[1]; e.value = c[k]; const b = e.parentNode && e.parentNode.querySelector ? e.parentNode.querySelector('b') : null; if (b) b.textContent = c[k] + u; } });
  }
  /* 옛 세이브 끝값 보정: 범위 안이면 그대로, 밖이면 가까운 끝값(이미 잘려 저장된 키는 되살리지 않음). 몇 번 돌려도 같다. */
  function clampSave(g) {
    try { const p = g && g.p; if (!p) return false; let ch = false; const fx = (o, k, a, b) => { if (o && o[k] != null && isFinite(+o[k])) { const v = clamp(+o[k], a, b); if (v !== +o[k]) { o[k] = v; ch = true; } } };
      fx(p, 'height', RANGE.m[0], RANGE.m[1]); fx(p, 'weight', WRANGE[0], WRANGE[1]); if (p.body && typeof p.body === 'object') { fx(p.body, 'h', RANGE.m[0], RANGE.m[1]); fx(p.body, 'w', WRANGE[0], WRANGE[1]); const sf = speedOf(p.body.h || p.height, p.body.w || p.weight); if (p.body.speedFactor !== sf) { p.body.speedFactor = sf; ch = true; } }
      return ch; } catch (e) { return false; }
  }
  function wrap() {
    try { if (typeof renderCreate === 'function' && !renderCreate.__b1208) { const f = renderCreate; const g = function () { try { fitHeight(); } catch (e) { } const r = f.apply(this, arguments); try { fitHeight(); } catch (e) { } return r; }; g.__b1208 = 1; renderCreate = g; } } catch (e) { }
    try { if (typeof randomizeCC === 'function' && !randomizeCC.__b1208) { const f = randomizeCC; const g = function () { const r = f.apply(this, arguments); try { const c = cc(); if (c) { c.body = { build: 0, muscle: 0, age: 0, shoulder: 0, belly: 0, chest: 0, ageTouched: false }; const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); if (c.sex === 'f') { c.height = R(150, 178); c.weight = R(40, 80); } else { c.height = R(158, 190); c.weight = R(50, 95); } fitHeight(); } } catch (e) { } return r; }; g.__b1208 = 1; randomizeCC = g; } } catch (e) { }
    try { if (typeof loadSlot === 'function' && !loadSlot.__b1208) { const f = loadSlot; const g = function () { const r = f.apply(this, arguments); try { if (r && typeof G !== 'undefined') clampSave(G); } catch (e) { } return r; }; g.__b1208 = 1; loadSlot = g; try { window.loadSlot = g; } catch (e) { } } } catch (e) { }
    try { if (typeof startGame === 'function' && !startGame.__b1208) { const f = startGame; const g = function () { let snap = null; try { fitHeight(); snap = snapshot(); } catch (e) { } const r = f.apply(this, arguments); const put = () => { try { if (G && G.p && snap && !G.p.body) { G.p.body = snap; return true; } } catch (e) { } return false; }; if (!put()) { let n = 0; const iv = setInterval(() => { if (put() || ++n > 80) clearInterval(iv); }, 100); } return r; }; g.__b1208 = 1; startGame = g; } } catch (e) { }
  }
  wrap(); document.addEventListener('DOMContentLoaded', wrap); setTimeout(wrap, 600); setTimeout(wrap, 2500);
  window.Body1208 = { html, snapshot, get: snapshot, range: RANGE, wrange: WRANGE, tx: TX, bars: BARS, shapeOf, kgOfBuild, speedOf, setHW, clampSave };
})();
