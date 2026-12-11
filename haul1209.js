/* ==== haul1209.js (12/09 설계14, 마스터봇·사용자 승인) — 도시 지도 위 짐 운반꾼 + 「수레 길」 테크
   ① 2D 도시 지도(assets.js drawTown)에 생산 건물 → 판매·관청 건물로 짐을 나르는 운반꾼이 사거리 길을 따라 오간다.
      탈것은 테크에 따라 바뀐다: 지게 → 수레 길(손수레·소달구지) → 자전거 → 오토바이 → 자동차 → 트럭. 새 것이 나와도 옛 것이 조금 섞인다.
      자전거가 있으면 운반 20번에 1번 꼴로 짐을 산더미처럼 쌓은 자전거가 지나간다.
   ② 새 테크 「수레 길」 cartroad (공학·조선 후기, 선행 = 수레 제작 cart + 실학 edu_3_0): 교역 +0.01 · 운송부대 이동 일수 ×0.92 · 손수레·소달구지 등장.
      등록은 tech1207.js 와 같은 방식(Tech1207.register) — techs.js 는 고치지 않는다(월남스키부대 mil_ski 안 건드림). 옛 저장: 모르는 id 정리는 tech1207 이 이미 함.
   ③ 성능: 동시 운반꾼 상한 저사양 2 · 보통 5 · 고사양 10 (petsfollow1207 과 같은 기준), 프레임이 느리면 하나씩 줄임. UIST.reduce(정지 모드)면 멈춤.
   ④ 그림: img/haul/<종류>_<f|b>_<0..3>.webp 가 있으면 쓰고, 없으면 임시 도형. 목록 = 감시_인계/운반_1209/그림목록_운반_1209.md
   유니티(설계10)와 맞추는 값·API = 아래 SPEC · window.Haul1209 (cargoTier·cargoFlows·cargoCap·cargoPick). 스펙 문서 = 감시_인계/운반_1209/운반_스펙_1209.md
   화면 글 없음(테크 이름·설명만 18개 언어). 수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇) */
(function () {
  'use strict';
  if (window.__HAUL1209) return; window.__HAUL1209 = true;

  /* ---------- 상수 (유니티와 같은 값) ---------- */
  const SPEC = {
    // 탈것 단계: [종류, 필요 테크(null=처음부터), 속도(칸/초, 2D) , 속도(m/s, 3D 참고)]
    tiers: [
      { id: 'jige', tech: null, era: 1, spd: 0.35, ms: 1.2 },
      { id: 'cart', tech: 'cartroad', era: 3, spd: 0.28, ms: 1.0, split: { handcart: 0.6, oxcart: 0.4 } },
      { id: 'bike', tech: 'bicycle', era: 1, spd: 0.7, ms: 3.5 },
      { id: 'moto', tech: 'motorbike', era: 6, spd: 1.2, ms: 8 },
      { id: 'car', tech: 'car', era: 6, spd: 1.5, ms: 10 },
      { id: 'truck', tech: 'truck', era: 6, spd: 1.1, ms: 7 }
    ],
    kindSpd: { jige: 0.35, handcart: 0.3, oxcart: 0.22, bike: 0.7, bikeheap: 0.4, moto: 1.2, car: 1.5, truck: 1.1 },
    kindMs: { jige: 1.2, handcart: 1.0, oxcart: 0.8, bike: 3.5, bikeheap: 1.5, moto: 8, car: 10, truck: 7 },
    mixW: [50, 25, 12, 6],          // 가장 새 단계 50 · 그 앞 25 · 12 · 나머지 각 6 (합으로 나눠 확률)
    vehBoost: 50,                   // vehicle1209 보급률 c.veh[bike|moto|car] % → 가중치 ×(1 + pct/50)
    heapEvery: 20,                  // 자전거가 있으면 운반 20번에 1번 산더미 자전거
    capTier: { low: 2, mid: 5, high: 10 },
    slowDt: 0.034, sampleS: 3,      // 3초 평균 프레임 0.034초 넘으면 상한 -1 (최소 1, 다시 늘리지 않음)
    spawnS: { base: 9, perBiz: 1 / 15, perProd: 0.4, min: 2, max: 9 },   // 다음 출발까지 초 = clamp(9 - 상업/15 - 생산건물수×0.4, 2, 9)
    producers: ['smith', 'workshop', 'cloth', 'clothworks', 'factory', 'motorworks', 'carworks', 'truckworks', 'metalworks', 'powderworks', 'arsenal', 'myfarm', 'ranch', 'bakery', 'greenhouse', 'shipyard', 'hunt', 'pharmacy'],
    consumers: ['market', 'store', 'conv', 'port', 'gwana', 'snack', 'cafe', 'tavern', 'station', 'myshop1', 'myshop2', 'myshop3', 'camp'],
    cartTradeAdd: 0.01, cartConvoyMul: 0.92
  };
  const hasTech = id => { try { return !!(G && G.p && Array.isArray(G.p.techs) && G.p.techs.indexOf(id) >= 0); } catch (e) { return false; } };

  /* ---------- 「수레 길」 테크 ---------- */
  /*HAUL1209_DEFS_START — 유니티 생성기(_tmp_설계5/gen_cs.js)가 이 사이만 읽어 ENG_Tech1207Data.cs 에 넣는다. 이 안은 순수 데이터만 */
  const NAME = '수레 길|Cart Roads|荷車の道|行车之路|行車之路|Caminos de carros|Caminhos de carroças|Karrenwege|Chemins de charrettes|Тележные дороги|Đường xe kéo|Jalan gerobak|Araba yolları|Drogi wozów|Strade dei carri|Возові дороги|ทางเกวียน|طرق العربات|गाड़ी के रास्ते';
  const FLAVOR = '실학자들이 수레를 쓰자고 했다. 길을 닦아 손수레와 소달구지로 짐을 나르니 교역이 조금 빨라진다.|Practical-learning scholars urged the use of carts. Roads are mended, handcarts and ox carts haul goods, and trade gets a little faster.|実学者たちは車を使おうと説いた。道を整え、手押し車と牛車で荷を運ぶので交易が少し速くなる。|实学者主张使用车辆。修整道路，用手推车和牛车运货，贸易稍稍加快。|實學者主張使用車輛。修整道路，用手推車和牛車運貨，貿易稍稍加快。|Los sabios del saber práctico pidieron usar carros. Se arreglan los caminos, carretillas y carretas de bueyes llevan la carga y el comercio se agiliza un poco.|Os sábios do saber prático defenderam o uso de carroças. As estradas são consertadas, carrinhos de mão e carros de boi levam a carga e o comércio fica um pouco mais rápido.|Gelehrte der praktischen Lehre forderten den Einsatz von Karren. Wege werden ausgebessert, Handkarren und Ochsenkarren bringen Waren, und der Handel wird etwas schneller.|Les lettrés du savoir pratique prônaient la charrette. On répare les chemins, charrettes à bras et chars à bœufs portent les marchandises et le commerce s’accélère un peu.|Учёные практической школы призывали пользоваться повозками. Дороги чинят, ручные тележки и воловьи повозки возят грузы, и торговля немного ускоряется.|Các học giả Thực học kêu gọi dùng xe. Đường được sửa, xe đẩy tay và xe bò chở hàng, thương mại nhanh hơn một chút.|Para cendekiawan ilmu praktis menyerukan pemakaian gerobak. Jalan diperbaiki, gerobak tangan dan pedati sapi mengangkut barang, dan perdagangan sedikit lebih cepat.|Pratik bilgi âlimleri araba kullanılmasını savundu. Yollar onarılır, el arabaları ve öküz arabaları yük taşır, ticaret biraz hızlanır.|Uczeni nauk praktycznych wzywali do używania wozów. Drogi się naprawia, taczki i wozy z wołami wożą towary, a handel trochę przyspiesza.|Gli studiosi del sapere pratico invocavano l’uso dei carri. Si sistemano le strade, carretti a mano e carri trainati da buoi portano le merci e il commercio accelera un po’.|Учені практичної школи закликали користуватися возами. Дороги лагодять, ручні візки й волові вози возять вантажі, і торгівля трохи пришвидшується.|นักปราชญ์สายวิชาปฏิบัติเรียกร้องให้ใช้เกวียน ซ่อมทางให้ดี รถเข็นมือและเกวียนวัวขนสินค้า การค้าจึงเร็วขึ้นเล็กน้อย|دعا علماء المعرفة العملية إلى استعمال العربات. تُصلح الطرق وتنقل عربات اليد وعربات الثيران البضائع، فتسرع التجارة قليلًا.|सिल्हाक विद्वानों ने गाड़ियों के उपयोग पर ज़ोर दिया। रास्ते सुधारने और ठेलों व बैलगाड़ियों से माल ढोने पर व्यापार थोड़ा तेज़ होता है।';
  const HAUL_DEFS = [['cartroad', 'eng', 3, ['cart', 'edu_3_0'], { trade: 0.01 }, NAME, FLAVOR]];   // [id, 분야, 시대, 선행, 효과, 이름, 한 줄] — tech1207 DEFS 와 같은 모양
  window.__HAUL1209_DEFS = HAUL_DEFS;
  /*HAUL1209_DEFS_END*/
  function regTech() {                                  // tech1207.js 가 이 파일보다 뒤에 읽히므로, 준비될 때 등록
    try {
      if (typeof TECH === 'undefined') return false; if (TECH.cartroad) return true;
      if (!(window.Tech1207 && typeof Tech1207.register === 'function')) return false;
      Tech1207.register(HAUL_DEFS);
      if (TECH.cartroad && typeof CHAINS !== 'undefined' && CHAINS.eng) {   // 공학 줄에서 같은 시대 자리로
        const A = CHAINS.eng, i = A.indexOf('cartroad'); if (i >= 0) { A.splice(i, 1); let at = A.findIndex(id => TECH[id] && TECH[id].t > 3); if (at < 0) at = A.length; A.splice(at, 0, 'cartroad'); }
      }
      return !!TECH.cartroad;
    } catch (e) { console.warn('haul1209 tech', e); return true; }
  }
  if (!regTech()) { document.addEventListener('DOMContentLoaded', regTech); let n = 0; const iv = setInterval(() => { if (regTech() || ++n > 120) clearInterval(iv); }, 100); }
  // 운송부대: 수레 길이 있으면 이동 일수 ×0.92
  if (typeof cvSpd === 'function' && !cvSpd.__h1209) {
    const _s = cvSpd; cvSpd = function (v) { const r = _s.apply(this, arguments); return hasTech('cartroad') ? r * SPEC.cartConvoyMul : r; }; cvSpd.__h1209 = true;
  }

  /* ---------- 탈것 고르기 ---------- */
  function cargoTier() {                                  // 지금 쓸 수 있는 단계 id 목록(옛 → 새)
    return SPEC.tiers.filter(t => !t.tech || hasTech(t.tech)).map(t => t.id);
  }
  function weights(city) {
    const av = cargoTier(), n = av.length, W = {};
    av.forEach((id, i) => { const r = n - 1 - i; W[id] = SPEC.mixW[Math.min(r, SPEC.mixW.length - 1)]; });
    const v = city && city.veh; if (v) for (const k of ['bike', 'moto', 'car']) if (W[k] && v[k] > 0) W[k] *= 1 + v[k] / SPEC.vehBoost;
    return W;
  }
  let haulCount = Math.floor(Math.random() * SPEC.heapEvery);
  function cargoPick(city, rnd) {                         // 운반 하나의 종류
    rnd = rnd || Math.random; haulCount++;
    if (hasTech('bicycle') && haulCount % SPEC.heapEvery === 0) return 'bikeheap';
    const W = weights(city); let sum = 0; for (const k in W) sum += W[k]; let r = rnd() * sum, pick = 'jige';
    for (const k in W) { r -= W[k]; if (r <= 0) { pick = k; break; } }
    if (pick === 'cart') pick = rnd() < SPEC.tiers[1].split.handcart ? 'handcart' : 'oxcart';
    return pick;
  }
  /* 출발·도착 짝: 생산 → 판매·관청. 생산이 없으면 아무 건물 → 장터·관아, 그것도 없으면 아무 두 건물 */
  function cargoFlows(city, objs) {
    const B = (objs || []).filter(o => o.type === 'b'); const P = B.filter(o => SPEC.producers.includes(o.id)), C = B.filter(o => SPEC.consumers.includes(o.id));
    const out = [];
    if (P.length && C.length) { for (const a of P) for (const b of C) if (a !== b) out.push([a, b]); }
    else if (C.length) { for (const a of B) for (const b of C) if (a !== b) out.push([a, b]); }
    else for (const a of B) for (const b of B) if (a !== b) out.push([a, b]);
    return { pairs: out, nProd: P.length };
  }

  /* ---------- 성능 상한 ---------- */
  function baseCap() {
    let tier = 3; try { if (window.PetsFollow1207 && PetsFollow1207.baseTier) tier = PetsFollow1207.baseTier(); else { const mem = +navigator.deviceMemory || 0, cores = +navigator.hardwareConcurrency || 0; tier = (mem && mem <= 2) || (cores && cores <= 2) ? 1 : (mem && mem <= 4) || (cores && cores <= 4) || (!mem && !cores) ? 3 : 14; } } catch (e) { }
    return tier <= 1 ? SPEC.capTier.low : tier <= 3 ? SPEC.capTier.mid : SPEC.capTier.high;
  }
  let perfCap = baseCap(), acc = 0, accN = 0, accT = 0;
  function observe(dt) {
    if (!(dt > 0) || dt > 0.5) return; acc += dt; accN++; accT += dt;
    if (accT >= SPEC.sampleS) { if (acc / accN > SPEC.slowDt && perfCap > 1) perfCap--; acc = 0; accN = 0; accT = 0; }
  }
  function cargoCap(nBld) { return Math.max(0, Math.min(perfCap, 2 + (nBld || 0))); }

  /* ---------- 길 ---------- */
  function route(a, b, c, lane) {                         // a,b = 건물 {gx,gy}, c = 사거리 중심선 좌표
    const proj = o => Math.abs(o.gx - c) <= Math.abs(o.gy - c) ? { gx: c, gy: o.gy, ax: 'x' } : { gx: o.gx, gy: c, ax: 'y' };
    const door = (o, p) => { const dx = o.gx - p.gx, dy = o.gy - p.gy, d = Math.hypot(dx, dy) || 1, k = Math.min(d, 1.1) / d; return { gx: p.gx + dx * k, gy: p.gy + dy * k }; };
    const pa = proj(a), pb = proj(b), pts = [door(a, pa), pa];
    if (pa.ax !== pb.ax) pts.push({ gx: c, gy: c });
    pts.push(pb, door(b, pb));
    // 오른쪽 통행: 진행 방향 기준 옆으로 lane 만큼(길 위 구간만)
    for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], n = pts[i + 1], q = pts[i - 1]; const dx = (n.gx - q.gx), dy = (n.gy - q.gy), d = Math.hypot(dx, dy) || 1; pts[i] = { gx: p.gx - dy / d * lane, gy: p.gy + dx / d * lane }; }
    let len = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].gx - pts[i - 1].gx, pts[i].gy - pts[i - 1].gy); seg.push(l); len += l; }
    return { pts, seg, len };
  }
  function at(r, s) {
    let rem = Math.max(0, Math.min(r.len, s));
    for (let i = 0; i < r.seg.length; i++) { if (rem <= r.seg[i] || i === r.seg.length - 1) { const a = r.pts[i], b = r.pts[i + 1], f = r.seg[i] ? Math.min(1, rem / r.seg[i]) : 0; return { gx: a.gx + (b.gx - a.gx) * f, gy: a.gy + (b.gy - a.gy) * f, dgx: b.gx - a.gx, dgy: b.gy - a.gy }; } rem -= r.seg[i]; }
    const l = r.pts[r.pts.length - 1]; return { gx: l.gx, gy: l.gy, dgx: 1, dgy: 0 };
  }

  /* ---------- 상태 ---------- */
  const H = { L: null, list: [], next: 0, lastT: 0, flows: null };
  function reset(L) { H.L = L; H.list.length = 0; H.next = 0; H.flows = null; }
  function step(city, UIST, t) {
    const L = UIST.layout; if (!L || !L.objs) return;
    if (H.L !== L) reset(L);
    const dt = H.lastT ? Math.min(0.1, (t - H.lastT) / 1000) : 0; H.lastT = t; observe(dt);
    if (UIST.reduce) return;                               // 정지 모드: 그대로 멈춤
    if (!H.flows) H.flows = cargoFlows(city, L.objs);
    for (const c of H.list) { c.s += SPEC.kindSpd[c.kind] * dt; if (c.s >= c.r.len) c.done = 1; }
    for (let i = H.list.length - 1; i >= 0; i--) if (H.list[i].done) H.list.splice(i, 1);
    const nB = L.objs.filter(o => o.type === 'b').length, cap = cargoCap(nB);
    while (H.list.length > cap) H.list.pop();
    H.next -= dt;
    if (H.next <= 0 && H.list.length < cap && H.flows.pairs.length) {
      const sp = SPEC.spawnS, biz = +city.biz || 50;
      H.next = Math.max(sp.min, Math.min(sp.max, sp.base - biz * sp.perBiz - H.flows.nProd * sp.perProd)) * (0.7 + Math.random() * 0.6);
      const [a, b] = H.flows.pairs[Math.floor(Math.random() * H.flows.pairs.length)];
      const kind = cargoPick(city);
      const lane = (kind === 'car' || kind === 'truck' || kind === 'oxcart') ? 0.32 : 0.22;
      H.list.push({ kind, r: route(a, b, L.mid + 0.5, lane), s: 0, ph: Math.random() * 6, haul: 1 });
    }
  }

  /* ---------- 그리기 ---------- */
  const imgs = {}; let origSp = null;
  function spr(kind, view, fr) {
    const k = `${kind}_${view}_${fr}`; let e = imgs[k];
    if (!e) { e = imgs[k] = { im: new Image(), ok: false }; e.im.onload = () => { e.ok = true; }; e.im.onerror = () => { e.ok = false; }; e.im.src = `img/haul/${k}.webp`; }
    return e.ok ? e.im : null;
  }
  const C = { wood: '#8a5a32', woodD: '#5e3b1f', cloth: '#eee6d2', skin: '#d9a77a', hair: '#2a1d14', sack: '#cdb88c', sackD: '#a68f62', box: '#b98a52', boxD: '#8a6236', ox: '#7a4e2c', oxD: '#5a3820', metal: '#5b6670', tire: '#22201e' };
  function person(g, u, bob, opt) {                     // u = 키 단위(px), 발이 (0,0). 갓 없음(머리띠)
    const legA = Math.sin(bob) * u * 0.06;
    g.strokeStyle = '#4a3a2a'; g.lineWidth = u * 0.06; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-u * 0.05, -u * 0.42); g.lineTo(-u * 0.06 + legA, 0); g.moveTo(u * 0.05, -u * 0.42); g.lineTo(u * 0.06 - legA, 0); g.stroke();
    g.fillStyle = (opt && opt.coat) || C.cloth; g.beginPath(); g.moveTo(-u * 0.13, -u * 0.4); g.lineTo(u * 0.13, -u * 0.4); g.lineTo(u * 0.1, -u * 0.78); g.lineTo(-u * 0.1, -u * 0.78); g.closePath(); g.fill();
    g.fillStyle = C.skin; g.beginPath(); g.arc(0, -u * 0.88, u * 0.1, 0, 7); g.fill();
    g.fillStyle = C.hair; g.beginPath(); g.arc(0, -u * 0.91, u * 0.1, Math.PI, 0); g.fill();
    g.fillStyle = '#f4f0e6'; g.fillRect(-u * 0.1, -u * 0.93, u * 0.2, u * 0.035);   // 머리띠
  }
  function wheel(g, x, y, r, spin, col) { g.strokeStyle = col || C.tire; g.lineWidth = Math.max(1, r * 0.28); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineWidth = Math.max(0.6, r * 0.1); g.beginPath(); for (let i = 0; i < 3; i++) { const a = spin + i * Math.PI / 3; g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); }
  function sack(g, x, y, w, h, col) { g.fillStyle = col || C.sack; g.beginPath(); g.ellipse(x, y - h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); g.strokeStyle = C.sackD; g.lineWidth = Math.max(0.6, w * 0.06); g.stroke(); }
  function box(g, x, y, w, h, col) { g.fillStyle = col || C.box; g.fillRect(x - w / 2, y - h, w, h); g.strokeStyle = C.boxD; g.lineWidth = Math.max(0.6, w * 0.05); g.strokeRect(x - w / 2, y - h, w, h); }
  // 모든 도형은 오른쪽을 보고 그린다(왼쪽은 좌우 뒤집기). 발 = (0,0)
  const SHAPE = {
    jige(g, u, ph) { person(g, u, ph); g.strokeStyle = C.wood; g.lineWidth = u * 0.045; g.beginPath(); g.moveTo(-u * 0.14, -u * 0.25); g.lineTo(-u * 0.2, -u * 1.0); g.moveTo(-u * 0.24, -u * 0.25); g.lineTo(-u * 0.3, -u * 1.0); g.stroke(); sack(g, -u * 0.27, -u * 0.62, u * 0.34, u * 0.42); sack(g, -u * 0.25, -u * 0.98, u * 0.26, u * 0.28, '#b9a070'); },
    handcart(g, u, ph) { box(g, -u * 0.55, -u * 0.25, u * 0.6, u * 0.12, C.wood); sack(g, -u * 0.7, -u * 0.37, u * 0.26, u * 0.26); sack(g, -u * 0.45, -u * 0.37, u * 0.26, u * 0.3, '#c4ad7d'); wheel(g, -u * 0.55, -u * 0.13, u * 0.13, ph, C.woodD); g.strokeStyle = C.wood; g.lineWidth = u * 0.04; g.beginPath(); g.moveTo(-u * 0.25, -u * 0.3); g.lineTo(u * 0.02, -u * 0.5); g.stroke(); person(g, u, ph); },
    oxcart(g, u, ph) { // 소 + 달구지 + 옆에 걷는 몰이꾼
      g.save(); g.translate(u * 0.45, 0); g.fillStyle = C.ox; g.beginPath(); g.ellipse(0, -u * 0.42, u * 0.32, u * 0.17, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(u * 0.33, -u * 0.5, u * 0.11, u * 0.09, 0.3, 0, 7); g.fill(); g.strokeStyle = '#e8dcc0'; g.lineWidth = u * 0.025; g.beginPath(); g.moveTo(u * 0.3, -u * 0.58); g.lineTo(u * 0.26, -u * 0.66); g.moveTo(u * 0.37, -u * 0.58); g.lineTo(u * 0.41, -u * 0.66); g.stroke(); g.strokeStyle = C.oxD; g.lineWidth = u * 0.05; const l = Math.sin(ph) * u * 0.05; g.beginPath(); for (const x of [-0.2, -0.1, 0.12, 0.22]) { g.moveTo(x * u, -u * 0.3); g.lineTo(x * u + l * (x > 0 ? 1 : -1), 0); } g.stroke(); g.restore();
      g.strokeStyle = C.wood; g.lineWidth = u * 0.04; g.beginPath(); g.moveTo(-u * 0.05, -u * 0.4); g.lineTo(u * 0.4, -u * 0.48); g.stroke();
      box(g, -u * 0.35, -u * 0.32, u * 0.7, u * 0.16, C.wood); for (let i = 0; i < 3; i++) sack(g, -u * 0.6 + i * u * 0.24, -u * 0.48, u * 0.26, u * 0.28, i % 2 ? '#c4ad7d' : C.sack); wheel(g, -u * 0.35, -u * 0.2, u * 0.2, ph * 0.6, C.woodD);
      g.save(); g.translate(u * 0.3, u * 0.08); g.scale(0.85, 0.85); person(g, u, ph); g.restore(); },
    bike(g, u, ph) { wheel(g, -u * 0.25, -u * 0.17, u * 0.17, ph * 2); wheel(g, u * 0.25, -u * 0.17, u * 0.17, ph * 2); g.strokeStyle = C.metal; g.lineWidth = u * 0.035; g.beginPath(); g.moveTo(-u * 0.25, -u * 0.17); g.lineTo(0, -u * 0.17); g.lineTo(u * 0.18, -u * 0.45); g.lineTo(-u * 0.08, -u * 0.45); g.lineTo(0, -u * 0.17); g.moveTo(u * 0.25, -u * 0.17); g.lineTo(u * 0.18, -u * 0.5); g.stroke(); box(g, -u * 0.27, -u * 0.36, u * 0.24, u * 0.18); g.save(); g.translate(-u * 0.04, -u * 0.12); g.scale(0.9, 0.82); person(g, u, ph * 2); g.restore(); },
    bikeheap(g, u, ph) { const wob = Math.sin(ph * 0.7) * 0.05; wheel(g, -u * 0.25, -u * 0.17, u * 0.17, ph * 2); wheel(g, u * 0.25, -u * 0.17, u * 0.17, ph * 2); g.strokeStyle = C.metal; g.lineWidth = u * 0.035; g.beginPath(); g.moveTo(-u * 0.25, -u * 0.17); g.lineTo(0, -u * 0.17); g.lineTo(u * 0.18, -u * 0.45); g.lineTo(-u * 0.08, -u * 0.45); g.lineTo(0, -u * 0.17); g.moveTo(u * 0.25, -u * 0.17); g.lineTo(u * 0.18, -u * 0.5); g.stroke();
      g.save(); g.translate(-u * 0.3, -u * 0.32); g.rotate(wob); const cols = ['#b98a52', '#cdb88c', '#a5603a', '#d8c79a', '#8f6a3e', '#c9a46a', '#e0d2ae', '#9e7444']; let y = 0; for (let i = 0; i < 11; i++) { const w = u * (0.42 + ((i * 37) % 5) * 0.07), h = u * (0.13 + (i % 3) * 0.03), x = ((i * 53) % 7 - 3) * u * 0.025; if (i % 3 === 1) sack(g, x, y, w, h * 1.2, cols[i % cols.length]); else box(g, x, y, w, h, cols[i % cols.length]); y -= h * 0.95; } g.strokeStyle = '#6b4a2a'; g.lineWidth = u * 0.02; g.beginPath(); g.moveTo(-u * 0.2, 0); g.lineTo(u * 0.05, y); g.moveTo(u * 0.2, 0); g.lineTo(-u * 0.05, y); g.stroke(); g.restore();
      g.save(); g.translate(-u * 0.04, -u * 0.12); g.scale(0.9, 0.82); person(g, u, ph * 2); g.restore(); },
    moto(g, u, ph) { wheel(g, -u * 0.27, -u * 0.17, u * 0.17, ph * 3); wheel(g, u * 0.27, -u * 0.17, u * 0.17, ph * 3); g.fillStyle = '#7a2e24'; g.beginPath(); g.moveTo(-u * 0.3, -u * 0.3); g.lineTo(u * 0.2, -u * 0.3); g.lineTo(u * 0.3, -u * 0.45); g.lineTo(-u * 0.1, -u * 0.45); g.closePath(); g.fill(); g.fillStyle = C.metal; g.fillRect(-u * 0.1, -u * 0.3, u * 0.2, u * 0.12); box(g, -u * 0.32, -u * 0.42, u * 0.26, u * 0.22); g.save(); g.translate(0, -u * 0.18); g.scale(0.9, 0.8); person(g, u, 0, { coat: '#6a7a8a' }); g.restore(); },
    car(g, u, ph) { g.fillStyle = '#2f4a5e'; g.beginPath(); g.moveTo(-u * 0.6, -u * 0.12); g.lineTo(u * 0.62, -u * 0.12); g.lineTo(u * 0.6, -u * 0.38); g.lineTo(u * 0.3, -u * 0.42); g.lineTo(u * 0.15, -u * 0.65); g.lineTo(-u * 0.35, -u * 0.65); g.lineTo(-u * 0.5, -u * 0.42); g.lineTo(-u * 0.6, -u * 0.38); g.closePath(); g.fill(); g.fillStyle = '#cfe0ea'; g.fillRect(-u * 0.3, -u * 0.6, u * 0.18, u * 0.16); g.fillRect(-u * 0.07, -u * 0.6, u * 0.18, u * 0.16); g.fillStyle = '#f1d27a'; g.fillRect(u * 0.55, -u * 0.34, u * 0.06, u * 0.06); wheel(g, -u * 0.35, -u * 0.12, u * 0.13, ph * 3); wheel(g, u * 0.38, -u * 0.12, u * 0.13, ph * 3); },
    truck(g, u, ph) { g.fillStyle = '#556b3a'; g.fillRect(-u * 0.9, -u * 0.38, u * 1.05, u * 0.12); for (let i = 0; i < 4; i++) box(g, -u * 0.78 + i * u * 0.24, -u * 0.38, u * 0.22, u * 0.22 + (i % 2) * u * 0.08); g.fillStyle = '#3e5a2c'; g.beginPath(); g.moveTo(u * 0.2, -u * 0.18); g.lineTo(u * 0.65, -u * 0.18); g.lineTo(u * 0.65, -u * 0.45); g.lineTo(u * 0.5, -u * 0.72); g.lineTo(u * 0.2, -u * 0.72); g.closePath(); g.fill(); g.fillStyle = '#cfe0ea'; g.fillRect(u * 0.28, -u * 0.66, u * 0.2, u * 0.17); g.fillStyle = '#2b2b2b'; g.fillRect(-u * 0.9, -u * 0.26, u * 1.55, u * 0.08); wheel(g, -u * 0.6, -u * 0.14, u * 0.14, ph * 3); wheel(g, -u * 0.3, -u * 0.14, u * 0.14, ph * 3); wheel(g, u * 0.45, -u * 0.14, u * 0.14, ph * 3); }
  };
  const SIZE = { jige: 1, handcart: 1, oxcart: 1.05, bike: 1, bikeheap: 1, moto: 1, car: 0.95, truck: 1.05 };
  function drawHaul(g, c, x, y, hh, t, still) {
    const p = at(c.r, c.s), u = hh * 2.5 * (SIZE[c.kind] || 1);
    // 화면 방향: +gx = 오른쪽 아래, +gy = 왼쪽 아래
    const sdx = p.dgx - p.dgy, sdy = p.dgx + p.dgy, flip = sdx < 0, view = sdy >= 0 ? 'f' : 'b';
    const ph = still ? 0 : (c.s * 9 + c.ph);
    // 길 끝에서 서서히 나타나고 사라짐
    const fade = Math.max(0, Math.min(1, c.s / 0.5, (c.r.len - c.s) / 0.5));
    // 지게: 그림이 아직 없으면 마을에 이미 있는 짐꾼(p_porter) 그림을 빌려 씀
    if (c.kind === 'jige' && !spr('jige', view, 0) && origSp && typeof IMG !== 'undefined' && IMG.p_porter && IMG.p_porter.complete && IMG.p_porter.naturalWidth) { g.save(); g.globalAlpha *= fade; try { origSp(g, { k: 'p_porter', ph: c.ph, sp: flip ? -1 : 1 }, x, y, hh, t, still); } catch (e) { } g.restore(); return; }
    g.save(); g.globalAlpha *= fade;
    g.fillStyle = 'rgba(30,20,10,0.22)'; g.beginPath(); g.ellipse(x, y, u * (c.kind === 'truck' || c.kind === 'oxcart' ? 0.6 : 0.36), hh * 0.24, 0, 0, 7); g.fill();
    const fr = Math.floor(((ph % 6.283) + 6.283) % 6.283 / 6.283 * 4) % 4;
    const im = spr(c.kind, view, fr) || spr(c.kind, view, fr % 2);
    g.translate(x, y); if (flip) g.scale(-1, 1);
    if (im) {   /* 걷기 프레임이 거의 같은 자세라 코드로 걸음 느낌: 사람은 위아래 통통·좌우 기울임, 바퀴 탈것은 덜컹·살짝 기울임 */
      if (!still) { const walker = c.kind === 'jige' || c.kind === 'handcart', k = walker ? 1 : 0.4, bb = Math.abs(Math.sin(ph * 1.6)) * hh * 0.16 * k; g.translate(0, -bb); g.rotate(Math.sin(ph * 1.6) * (walker ? 0.06 : 0.025)); }
      const dh = u * (c.kind === 'bikeheap' ? 2.2 : 1.1), dw = dh * im.naturalWidth / im.naturalHeight; g.drawImage(im, -dw / 2, -dh, dw, dh); }
    else { const bob = still ? 0 : Math.abs(Math.sin(ph)) * hh * 0.05; g.translate(0, -bob); (SHAPE[c.kind] || SHAPE.jige)(g, u, ph); }
    g.restore();
  }

  /* ---------- 끼우기: drawTown 이 정렬하는 L.objs 에 잠깐 넣고, sprPerson 이 우리 것을 그리게 ---------- */
  function hook() {
    if (typeof drawTown !== 'function' || typeof sprPerson !== 'function') return false;
    if (window.__haul1209hooked) return true; window.__haul1209hooked = 1;
    const _sp = sprPerson; origSp = _sp;
    window.sprPerson = sprPerson = function (g, w, x, y, hh, t, still) { if (w && w.haul) { try { drawHaul(g, w, x, y, hh, t, still); } catch (e) { } return; } return _sp.apply(this, arguments); };
    const _dt = drawTown;
    window.drawTown = drawTown = function (cv, G2, UIST, t) {
      let L = null, added = null;
      try {
        const city = G2 && G2.cities && G2.p && G2.cities[G2.p.city];
        if (city && UIST && UIST.layout) { step(city, UIST, t || performance.now()); L = UIST.layout; added = H.list.map(c => { const p = at(c.r, c.s); return { type: 'p', gx: p.gx, gy: p.gy, w: c }; }); for (const o of added) L.objs.push(o); }
      } catch (e) { console.warn('haul1209', e); }
      try { return _dt.apply(this, arguments); }
      finally { if (L && added && added.length) { const s = new Set(added); L.objs = L.objs.filter(o => !s.has(o)); } }
    };
    return true;
  }
  if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 80) clearInterval(iv); }, 250); }

  window.Haul1209 = { SPEC, cargoTier, cargoFlows, cargoCap, cargoPick, weights, route, at, perfCap: () => perfCap, state: H, drawHaul, _setCap: v => { perfCap = v; } };
})();
