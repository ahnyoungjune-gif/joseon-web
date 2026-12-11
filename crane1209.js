/* ==== crane1209.js (설계7c 12/09, 사용자): 항구 고을 나루에 「거중기」 설치
   - 조건: 나루(port)가 있는 고을 · 거중기 연구(eng_2_2 — 정약용 거중기 1792, 수원 화성 1794) 또는 발명품 「거중기」를 가짐 · 비용 COST 냥.
     조건이 안 되면 단추를 보여 주지 않는다. 설치는 그 자리에서 끝(하루 안 씀), 행동 소요 시간 표시 없음.
   - 효과: 이 고을에서 떠나는 운송부대 길 날수 ×FROM_MUL, 이 고을로 가는 길 ×TO_MUL(길삯·도적 위험이 날수에 따라 줄어듦),
           이 고을에 닿아 파는 값 ×SELL_MUL(빨리 부려 신선한 값), 이 고을 새 건물 공사 날수 ×BUILD_MUL(papercraft1126.js track 이 부름).
   - 설치 장면: 페이퍼크래프트 조립(바닥틀 → 기둥 → 가로대 → 도르래 → 물레 → 밧줄 → 돌 들어 올림). img/crane1209/cr_*.png 가 있으면 그 그림, 없으면 코드로 그린 종이 부품.
   - 저장: G.p.crane1209 = [고을 id…]. 18개 언어. 단추 괄호 없음. ==== */
(function () {
  'use strict';
  if (window.Crane1209) return;
  const COST = 2000, FROM_MUL = 0.85, TO_MUL = 0.9, SELL_MUL = 1.05, BUILD_MUL = 0.9, TECH = 'eng_2_2', ITEM_KO = '거중기';
  const SCENE_S = 7.5, HOLD_S = 2.2;
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const T = {
    act: '거중기 설치|Install a crane|挙重機を据える|安装举重机|安裝舉重機|Instalar una grúa|Instalar um guindaste|Kran aufstellen|Installer une grue|Установить подъёмный кран|Lắp cần cẩu|Pasang derek|Vinç kur|Postaw dźwig|Installa una gru|Встановити підйомний кран|ติดตั้งปั้นจั่น|تركيب رافعة|गॉजुंग्गी क्रेन लगाएँ|Install a crane|Install a crane|Install a crane|Install a crane|Install a crane|Install a crane|Install a crane',
    has: '거중기|Crane|挙重機|举重机|舉重機|Grúa|Guindaste|Kran|Grue|Подъёмный кран|Cần cẩu|Derek|Vinç|Dźwig|Gru|Підйомний кран|ปั้นจั่น|رافعة|गॉजुंग्गी क्रेन|Crane|Crane|Crane|Crane|Crane|Crane|Crane',
    fx: '수출 짐 싣기가 빨라지고 이 고을 공사도 조금 빨라진다|Faster export loading and slightly faster construction in this town|輸出の積み込みが速くなり、この町の工事も少し速くなる|出口装货加快，本城工程也稍快|出口裝貨加快，本城工程也稍快|Carga de exportaciones más rápida y obras algo más rápidas en esta ciudad|Carga de exportação mais rápida e obras um pouco mais rápidas nesta cidade|Schnelleres Verladen für den Export und etwas schnelleres Bauen in dieser Stadt|Chargement des exportations plus rapide et chantiers un peu plus rapides dans cette ville|Быстрее погрузка на экспорт и чуть быстрее стройка в этом городе|Bốc hàng xuất khẩu nhanh hơn, xây dựng trong thành cũng nhanh hơn một chút|Muat ekspor lebih cepat dan pembangunan di kota ini sedikit lebih cepat|İhracat yüklemesi hızlanır, bu şehirde inşaat da biraz hızlanır|Szybszy załadunek eksportu i nieco szybsza budowa w tym mieście|Carico delle esportazioni più rapido e cantieri un po’ più veloci in questa città|Швидше вантаження на експорт і трохи швидше будівництво в цьому місті|ขนสินค้าส่งออกได้เร็วขึ้น และการก่อสร้างในเมืองนี้เร็วขึ้นเล็กน้อย|تحميل الصادرات أسرع والبناء في هذه المدينة أسرع قليلًا|निर्यात का माल लादना तेज़ होता है और इस नगर में निर्माण भी थोड़ा तेज़ हो जाता है|Faster export loading and slightly faster construction in this town|Faster export loading and slightly faster construction in this town|Faster export loading and slightly faster construction in this town|Faster export loading and slightly faster construction in this town|Faster export loading and slightly faster construction in this town|Faster export loading and slightly faster construction in this town|Faster export loading and slightly faster construction in this town',
    done: '{c} 나루에 거중기를 세웠다|A crane now stands at the {c} harbor|{c}の渡し場に挙重機を据えた|在{c}渡口立起了举重机|在{c}渡口立起了舉重機|Ya se alza una grúa en el puerto de {c}|Um guindaste foi erguido no porto de {c}|Am Hafen von {c} steht nun ein Kran|Une grue se dresse désormais au port de {c}|В гавани {c} установлен подъёмный кран|Đã dựng cần cẩu ở bến {c}|Derek kini berdiri di pelabuhan {c}|{c} limanına vinç kuruldu|W porcie {c} stanął dźwig|Al porto di {c} ora c’è una gru|У гавані {c} встановлено підйомний кран|ตั้งปั้นจั่นที่ท่าเรือ{c}แล้ว|نُصبت رافعة في مرفأ {c}|{c} के घाट पर गॉजुंग्गी क्रेन लगाई गई|A crane now stands at the {c} harbor|A crane now stands at the {c} harbor|A crane now stands at the {c} harbor|A crane now stands at the {c} harbor|A crane now stands at the {c} harbor|A crane now stands at the {c} harbor|A crane now stands at the {c} harbor',
    poor: '돈이 모자란다|Not enough money|お金が足りない|钱不够|錢不夠|No tienes suficiente dinero|Dinheiro insuficiente|Nicht genug Geld|Pas assez d’argent|Не хватает денег|Không đủ tiền|Uang tidak cukup|Yeterli para yok|Za mało pieniędzy|Denaro insufficiente|Бракує грошей|เงินไม่พอ|المال لا يكفي|पैसे पर्याप्त नहीं हैं|Not enough money|Not enough money|Not enough money|Not enough money|Not enough money|Not enough money|Not enough money',
    cur: '냥| nyang|両|两|兩| nyang| nyang| Nyang| nyang| нян| lạng| nyang| nyang| nyang| nyang| нян| นยัง| نيانغ|न्यांग| nyang| nyang| nyang| nyang| nyang| nyang| nyang'
  };
  const li = () => { const i = LANGS.indexOf(String(window.LANG || document.documentElement.lang || 'ko')); return i < 0 ? 1 : i; };
  const L = (k, o) => { const a = T[k].split('|'); let s = a[li()] || a[1]; if (o) for (const q in o) s = s.split('{' + q + '}').join(o[q]); return s; };
  const fm = n => (typeof fmt === 'function' ? fmt(n) : String(n));
  const P = () => (typeof G !== 'undefined' && G ? G.p : null);
  const list = () => { const p = P(); if (!p) return []; if (!Array.isArray(p.crane1209)) p.crane1209 = []; return p.crane1209; };
  const has = cid => { try { return list().includes(cid); } catch (e) { return false; } };
  function itemName() { try { const t = (typeof TECHS !== 'undefined' ? TECHS : []).find(x => x.id === TECH); return (t && t.prod && t.prod.n) || ITEM_KO; } catch (e) { return ITEM_KO; } }
  function canBuild() {
    const p = P(); if (!p) return false;
    if ((p.techs || []).includes(TECH)) return true;
    for (const n of [itemName(), ITEM_KO]) if (((p.prods || {})[n] || 0) > 0 || ((p.goods || {})[n] || 0) > 0) return true;
    return false;
  }
  const isPort = c => !!(c && c.bld && c.bld.includes('port'));

  async function install(c) {
    const p = P(); if (!p || !c || has(c.id)) return;
    if (p.money < COST) { try { if (typeof say === 'function') await say(L('poor')); } catch (e) {} return; }
    p.money -= COST; list().push(c.id);
    try { if (typeof closeWin === 'function') closeWin(); } catch (e) {}
    try { if (typeof sfx === 'function') sfx('anvil'); } catch (e) {}
    await scene(c);
    const msg = L('done', { c: c.name });
    try { if (G.news) G.news.push(msg + ' · ' + L('fx')); } catch (e) {}
    try { if (typeof toast === 'function') toast(msg); } catch (e) {}
    try { if (typeof refresh === 'function') refresh(); } catch (e) {}
  }

  /* ---------- 설치 장면: 페이퍼크래프트 조립 ---------- */
  const PARTS = ['bg', 'base', 'leg', 'beam', 'pulley_top', 'pulley_bot', 'winch', 'rope', 'hook_stone'];
  const IMG = {};
  function loadParts() {
    for (const k of PARTS) if (!IMG[k]) { const e = IMG[k] = { ok: false, im: new Image(), tried: 0 }; e.im.onload = () => { e.ok = true; }; e.im.onerror = () => { if (e.tried++ === 0) e.im.src = `img/crane1209/cr_${k}.webp`; }; e.im.src = `img/crane1209/cr_${k}.png`; }
  }
  const im = k => (IMG[k] && IMG[k].ok ? IMG[k].im : null);
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const ease = v => { v = clamp01(v); return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; };
  const PAPER = '#f3ead6', EDGE = '#8a6a44', FOLD = 'rgba(120,95,60,.45)', WOOD = '#d8b98a';
  // 종이 판 하나(접는 선·풀칠 탭·그림자)
  function card(g, x, y, w, h, fill) {
    g.save(); g.fillStyle = 'rgba(40,25,10,.18)'; g.fillRect(x + 4, y + 5, w, h);
    g.fillStyle = fill || PAPER; g.strokeStyle = EDGE; g.lineWidth = 1.6; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
    g.setLineDash([5, 4]); g.strokeStyle = FOLD; g.beginPath();
    if (w > h) { g.moveTo(x + 6, y + h / 2); g.lineTo(x + w - 6, y + h / 2); } else { g.moveTo(x + w / 2, y + 6); g.lineTo(x + w / 2, y + h - 6); }
    g.stroke(); g.restore();
  }
  function wheel(g, x, y, r, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = 'rgba(40,25,10,.18)'; g.beginPath(); g.arc(3, 4, r, 0, 7); g.fill();
    g.fillStyle = PAPER; g.strokeStyle = EDGE; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
    g.setLineDash([4, 3]); g.strokeStyle = FOLD; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * Math.PI / 2) * r, Math.sin(i * Math.PI / 2) * r); g.stroke(); }
    g.restore();
  }
  function part(g, k, x, y, w, h, alt) { const m = im(k); if (m) g.drawImage(m, x, y, w, h); else alt(); }
  function drawScene(g, W, H, t) {
    // 바닥: 종이 나루터 판
    const bg = im('bg'); if (bg) g.drawImage(bg, 0, 0, W, H);
    else { g.fillStyle = '#cfe0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#a9c4d6'; g.fillRect(0, H * 0.62, W, H * 0.38);
      g.fillStyle = '#e6d3b0'; g.fillRect(0, H * 0.7, W * 0.62, H * 0.3); g.strokeStyle = EDGE; g.setLineDash([6, 5]); g.strokeRect(0, H * 0.7, W * 0.62, H * 0.3); g.setLineDash([]);
      card(g, W * 0.7, H * 0.66, W * 0.2, H * 0.06, '#e9d8b4'); g.fillStyle = PAPER; g.beginPath(); g.moveTo(W * 0.79, H * 0.66); g.lineTo(W * 0.79, H * 0.46); g.lineTo(W * 0.87, H * 0.62); g.closePath(); g.fill(); g.strokeStyle = EDGE; g.stroke(); }
    const cx = W * 0.32, gy = H * 0.74, fw = W * 0.34, fh = H * 0.5, s = k => ease((t - k) / 0.9);
    // ① 바닥틀이 미끄러져 들어온다
    const a = s(0.2), bx = cx - fw / 2 - (1 - a) * W * 0.5; g.globalAlpha = clamp01(a * 2);
    part(g, 'base', bx, gy - fh * 0.08, fw, fh * 0.1, () => card(g, bx, gy - fh * 0.08, fw, fh * 0.1, WOOD)); g.globalAlpha = 1;
    // ② 기둥 4개가 밑에서부터 접혀 일어선다
    for (let i = 0; i < 4; i++) {
      const u = s(1.0 + i * 0.25); if (u <= 0) continue; const lx = cx - fw / 2 + fw * (0.06 + i * 0.29), lw = fw * 0.06, lh = fh * 0.9 * Math.max(0.04, u);
      part(g, 'leg', lx, gy - fh * 0.08 - lh, lw, lh, () => card(g, lx, gy - fh * 0.08 - lh, lw, lh, WOOD));
    }
    const topY = gy - fh * 0.08 - fh * 0.9;
    // ③ 가로대가 위에서 내려앉는다
    const b = s(2.3); if (b > 0) { const yy = topY - fh * 0.08 - (1 - b) * H * 0.3; g.globalAlpha = clamp01(b * 2); part(g, 'beam', cx - fw * 0.55, yy, fw * 1.1, fh * 0.08, () => card(g, cx - fw * 0.55, yy, fw * 1.1, fh * 0.08, WOOD)); g.globalAlpha = 1; }
    // ④ 도르래 위 4·아래 4
    const lift = ease((t - 5.0) / 1.6) * fh * 0.35;
    const pu = s(3.1); if (pu > 0) { g.globalAlpha = clamp01(pu * 2); const pw = fw * 0.36, ph = fh * 0.12; part(g, 'pulley_top', cx - pw / 2, topY + fh * 0.01, pw, ph, () => { for (let i = 0; i < 4; i++) wheel(g, cx - pw * 0.38 + i * pw * 0.25, topY + fh * 0.07, ph * 0.38, t * 2); });
      const py = topY + fh * 0.42 - lift; part(g, 'pulley_bot', cx - pw / 2, py, pw, ph, () => { for (let i = 0; i < 4; i++) wheel(g, cx - pw * 0.38 + i * pw * 0.25, py + ph * 0.5, ph * 0.38, -t * 2); }); g.globalAlpha = 1; }
    // ⑤ 양옆 물레
    const wi = s(3.8); if (wi > 0) { const r = fh * 0.12 * Math.max(0.05, wi); for (const sx of [-1, 1]) { const wx = cx + sx * fw * 0.62; part(g, 'winch', wx - r, gy - fh * 0.32 - r, r * 2, r * 2, () => wheel(g, wx, gy - fh * 0.32, r, t > 5 ? (t - 5) * 3 * sx : 0)); } }
    // ⑥ 밧줄 · ⑦ 갈고리와 성돌
    const ro = s(4.4); if (ro > 0) { g.save(); g.strokeStyle = '#7a5a32'; g.lineWidth = 2.4; g.setLineDash([2, 3]); g.globalAlpha = ro;
      const sy = topY + fh * 0.53 - lift, ey = gy - fh * 0.22 - lift;
      for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * fw * 0.62, gy - fh * 0.32); g.lineTo(cx + sx * fw * 0.14, topY + fh * 0.07); g.stroke(); }
      g.beginPath(); g.moveTo(cx, sy); g.lineTo(cx, ey); g.stroke(); g.restore();
      const sw = fw * 0.3, sh = fh * 0.2; part(g, 'hook_stone', cx - sw / 2, ey, sw, sh, () => { card(g, cx - sw / 2, ey + sh * 0.25, sw, sh * 0.75, '#c9c1b0'); g.strokeStyle = '#7a5a32'; g.lineWidth = 2; g.beginPath(); g.arc(cx, ey + sh * 0.12, sh * 0.12, 0, Math.PI); g.stroke(); }); }
    // 날리는 종이 조각
    if (t < SCENE_S) { g.save(); for (let i = 0; i < 7; i++) { const ph = t * 0.9 + i * 1.7; g.translate(W * (0.1 + 0.12 * i) + Math.sin(ph) * 20, H * (0.15 + 0.5 * ((ph * 0.23) % 1))); g.rotate(ph * 2); g.fillStyle = i % 2 ? '#fbf7ec' : '#efe4cc'; g.fillRect(-5, -4, 10, 8); g.setTransform(1, 0, 0, 1, 0, 0); } g.restore(); }
  }
  function scene(c) {
    loadParts();
    return new Promise(res => {
      const old = document.getElementById('crane1209'); if (old) old.remove();
      const o = document.createElement('div'); o.id = 'crane1209';
      o.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(760px,92vw);z-index:9000;background:#1d140c;border:2px solid #b0773a;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.6);overflow:hidden';
      o.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;color:#f3e2b8;font-size:15px"><b></b><button type="button" style="background:none;border:0;color:#f3e2b8;font-size:18px;cursor:pointer">✕</button></div><canvas width="1280" height="720" style="display:block;width:100%;background:#efe4cc"></canvas>';
      o.querySelector('b').textContent = `${c.name} · ${L('act')}`;
      document.body.appendChild(o);
      const cv = o.querySelector('canvas'), g = cv.getContext('2d'); let t0 = 0, raf = 0, done = false;
      const close = () => { if (done) return; done = true; cancelAnimationFrame(raf); o.remove(); res(); };
      o.querySelector('button').addEventListener('click', e => { e.stopPropagation(); close(); });
      const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const frame = ts => { if (!t0) t0 = ts; const t = reduce ? SCENE_S : (ts - t0) / 1000; g.clearRect(0, 0, cv.width, cv.height); try { drawScene(g, cv.width, cv.height, Math.min(t, SCENE_S)); } catch (e) { console.error('[crane1209]', e); }
        if (t >= SCENE_S + HOLD_S) { close(); return; } raf = requestAnimationFrame(frame); };
      raf = requestAnimationFrame(frame);
    });
  }

  /* ---------- 붙이기 ---------- */
  function installMenu() {
    if (typeof bActions !== 'function' || bActions.__crane1209) return false;
    const _ba = bActions;
    const w = function (id, c) {
      const A = _ba.apply(this, arguments) || [];
      try {
        if (id === 'port' && isPort(c) && G && G.p) {
          if (has(c.id)) A.push({ l: L('has'), note: L('fx'), dis: true, fn: () => {}, __crane1209: true });
          else if (canBuild()) A.push({ l: L('act'), note: `${fm(COST)}${L('cur')} · ${L('fx')}`, dis: G.p.money < COST, fn: () => install(c), __crane1209: true });
        }
      } catch (e) { console.error('[crane1209]', e); }
      return A;
    };
    w.__crane1209 = true; bActions = w; return true;
  }
  function installFx() {
    let ok = true;
    if (typeof cvDays === 'function' && !cvDays.__crane1209) { const _cd = cvDays; const f = function (v) { const d = _cd.apply(this, arguments); try { let m = 1; if (v && has(v.from)) m *= FROM_MUL; if (v && has(v.to)) m *= TO_MUL; return m < 1 ? Math.max(1, Math.round(d * m)) : d; } catch (e) { return d; } }; f.__crane1209 = true; cvDays = f; } else if (typeof cvDays !== 'function') ok = false;
    if (typeof cvRetMult === 'function' && !cvRetMult.__crane1209) { const _cr = cvRetMult; const f = function (v) { const r = _cr.apply(this, arguments); try { return v && has(v.to) ? r * SELL_MUL : r; } catch (e) { return r; } }; f.__crane1209 = true; cvRetMult = f; } else if (typeof cvRetMult !== 'function') ok = false;
    return ok;
  }
  window.Crane1209 = { has, canBuild, install, scene, buildMult: city => (city && has(city.id) ? BUILD_MUL : 1), COST, list };
  function boot() { const a = installMenu(), b = installFx(); return a && b; }
  if (!boot()) { let n = 0; const iv = setInterval(() => { if (boot() || ++n > 80) clearInterval(iv); }, 250); }
})();
