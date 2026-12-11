/* ==== mgmodern1208.js (12/08 설계2b → 설계7 연결): 현대 생산 건물 5종 미니게임 — 발전소·공장·비행장·미사일 기지·CCTV (18개 언어)
   - window.MGModern1208 = { ready(bid) → Promise<bool>, play(s, o) → Promise<0~1 | null>, text }
     o = 옛 틀 입력 그대로 { bid, kind, rounds, speed, zoneW, windowMs, seconds, target, steps, label } — 점수 0~1(옛 것과 비슷한 뜻)
   - 건물: power(발전소: 압력 바늘을 붉은 칸에 두기) · factory(공장: 조립 순서 1→N) · airfield(비행장: 정비 순서) · missile(미사일: 발사 신호 반응) · cctv(CCTV: 화면 여럿 중 수상한 사람)
   - 배경은 기존 img/in_<bid>.webp (없으면 어두운 바탕). 새 그림은 필요 없음(손동작은 코드로 그린 도형) — 그래서 ready 는 건물 id 만 맞으면 true.
     (설계7 의 「있는 그림 목록」 MGART1208 이 있으면 md_<bid> 그림은 목록에 있을 때만 불러 콘솔 404 를 막는다.)
   - 건너뛰기(s.onAbort) → null. 저장 키 없음. 수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇). 시험은 소리 0(소리 없음). */
(function () {
  'use strict';
  if (window.MGModern1208) return;
  /* ---- 상수 ---- */
  const BUILDINGS = ['power', 'factory', 'airfield', 'missile', 'cctv'];
  const W = 640, H = 360;
  const DEF = { rounds: 3, seconds: 12, speed: 1, zoneW: 0.22, windowMs: 1200, steps: 4, cctvWindowMs: 2600 };
  const POWER_RISE = 0.2, POWER_VENT = 0.13, POWER_BAND_C = 0.62, POWER_NOISE = 0.25;
  const WAIT_MIN = 0.9, WAIT_MAX = 2.6;               // 미사일 신호까지 기다리는 시간(초)
  const CCTV_GRID = [3, 2], CCTV_DELAY_MIN = 0.5, CCTV_DELAY_MAX = 1.5;
  const AIR_ORDER = [0, 1, 2, 3, 4];                  // 정비 순서(라벨 a0~a4)
  const IMG_DIR = 'img/';
  /* ---- 글: 18개 언어 ---- */
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TXT = {
    power: ['스페이스·클릭·터치로 압력을 빼서 바늘을 붉은 칸에 두세요', 'Vent pressure with Space, click or touch to keep the needle in the red band', 'スペース・クリック・タッチで圧を抜き、針を赤い帯に保つ', '用空格、点击或触摸泄压，让指针停在红色区域', '用空白鍵、點擊或觸控洩壓，讓指針停在紅色區域', 'Libera presión con Espacio, clic o toque y mantén la aguja en la franja roja', 'Libere pressão com Espaço, clique ou toque e mantenha a agulha na faixa vermelha', 'Druck ablassen mit Leertaste, Klick oder Touch – Nadel im roten Bereich halten', 'Libère la pression (Espace, clic, toucher) et garde l’aiguille dans la zone rouge', 'Сбрасывайте давление пробелом, кликом или касанием — держите стрелку в красной зоне', 'Xả áp bằng Space, nhấp hoặc chạm để kim nằm trong vùng đỏ', 'Lepas tekanan dengan Spasi, klik, atau sentuh agar jarum tetap di zona merah', 'Boşluk, tık veya dokunmayla basıncı boşalt, ibreyi kırmızı bantta tut', 'Spuszczaj ciśnienie spacją, kliknięciem lub dotykiem — trzymaj wskazówkę w czerwonym polu', 'Scarica la pressione con Spazio, clic o tocco e tieni l’ago nella fascia rossa', 'Скидайте тиск пробілом, кліком або дотиком — тримайте стрілку в червоній зоні', 'ระบายแรงดันด้วย Space คลิก หรือแตะ ให้เข็มอยู่ในแถบสีแดง', 'اخفض الضغط بمفتاح المسافة أو النقر أو اللمس لإبقاء المؤشر في النطاق الأحمر'],
    pressure: ['압력', 'Pressure', '圧力', '压力', '壓力', 'Presión', 'Pressão', 'Druck', 'Pression', 'Давление', 'Áp suất', 'Tekanan', 'Basınç', 'Ciśnienie', 'Pressione', 'Тиск', 'แรงดัน', 'الضغط'],
    factory: ['부품을 1→2→3 순서대로 눌러 조립하세요', 'Tap the parts in order, 1→2→3, to assemble', '部品を1→2→3の順に押して組み立てる', '按 1→2→3 的顺序点击零件进行组装', '按 1→2→3 的順序點擊零件進行組裝', 'Toca las piezas en orden, 1→2→3, para montar', 'Toque nas peças em ordem, 1→2→3, para montar', 'Teile der Reihe nach 1→2→3 antippen und montieren', 'Touche les pièces dans l’ordre 1→2→3 pour assembler', 'Нажимайте детали по порядку 1→2→3, чтобы собрать', 'Chạm các chi tiết theo thứ tự 1→2→3 để lắp ráp', 'Ketuk komponen berurutan 1→2→3 untuk merakit', 'Parçalara 1→2→3 sırasıyla dokunarak monte et', 'Dotykaj części po kolei 1→2→3, aby złożyć', 'Tocca i pezzi in ordine 1→2→3 per assemblare', 'Натискайте деталі по порядку 1→2→3, щоб зібрати', 'แตะชิ้นส่วนตามลำดับ 1→2→3 เพื่อประกอบ', 'المس القطع بالترتيب 1→2→3 للتركيب'],
    airfield: ['정비 순서대로 누르세요: 점검→급유→청소→유도등→이륙 허가', 'Tap in service order: Inspect → Refuel → Clear → Lights → Clearance', '整備の順に押す:点検→給油→清掃→誘導灯→離陸許可', '按整备顺序点击:检查→加油→清理→引导灯→起飞许可', '按整備順序點擊:檢查→加油→清理→引導燈→起飛許可', 'Toca en orden: Revisar → Repostar → Limpiar → Luces → Autorización', 'Toque em ordem: Inspecionar → Abastecer → Limpar → Luzes → Autorização', 'In Wartungsreihenfolge tippen: Prüfen → Tanken → Räumen → Lichter → Freigabe', 'Touche dans l’ordre : Inspecter → Ravitailler → Dégager → Balises → Autorisation', 'Нажимайте по порядку: осмотр → заправка → очистка → огни → разрешение', 'Chạm theo thứ tự: Kiểm tra → Tiếp nhiên liệu → Dọn → Đèn → Cho phép', 'Ketuk berurutan: Periksa → Isi bahan bakar → Bersihkan → Lampu → Izin', 'Sırayla dokun: Kontrol → Yakıt → Temizlik → Işıklar → İzin', 'Dotykaj po kolei: kontrola → tankowanie → sprzątanie → światła → zgoda', 'Tocca in ordine: Controllo → Rifornimento → Pulizia → Luci → Autorizzazione', 'Натискайте по порядку: огляд → заправка → очищення → вогні → дозвіл', 'แตะตามลำดับ: ตรวจ → เติมเชื้อเพลิง → เคลียร์ → ไฟ → อนุญาต', 'اضغط بالترتيب: فحص ← تزويد بالوقود ← تنظيف ← إضاءة ← تصريح'],
    a: [['점검', '급유', '청소', '유도등', '이륙 허가'], ['Inspect', 'Refuel', 'Clear', 'Lights', 'Clearance'], ['点検', '給油', '清掃', '誘導灯', '離陸許可'], ['检查', '加油', '清理', '引导灯', '起飞许可'], ['檢查', '加油', '清理', '引導燈', '起飛許可'], ['Revisar', 'Repostar', 'Limpiar', 'Luces', 'Autorización'], ['Inspecionar', 'Abastecer', 'Limpar', 'Luzes', 'Autorização'], ['Prüfen', 'Tanken', 'Räumen', 'Lichter', 'Freigabe'], ['Inspecter', 'Ravitailler', 'Dégager', 'Balises', 'Autorisation'], ['Осмотр', 'Заправка', 'Очистка', 'Огни', 'Разрешение'], ['Kiểm tra', 'Nhiên liệu', 'Dọn', 'Đèn', 'Cho phép'], ['Periksa', 'Bahan bakar', 'Bersihkan', 'Lampu', 'Izin'], ['Kontrol', 'Yakıt', 'Temizlik', 'Işıklar', 'İzin'], ['Kontrola', 'Tankowanie', 'Sprzątanie', 'Światła', 'Zgoda'], ['Controllo', 'Rifornimento', 'Pulizia', 'Luci', 'Autorizzazione'], ['Огляд', 'Заправка', 'Очищення', 'Вогні', 'Дозвіл'], ['ตรวจ', 'เติมเชื้อเพลิง', 'เคลียร์', 'ไฟ', 'อนุญาต'], ['فحص', 'وقود', 'تنظيف', 'إضاءة', 'تصريح']],
    wait: ['신호를 기다려요…', 'Wait for the signal…', '合図を待って…', '等待信号…', '等待信號…', 'Espera la señal…', 'Espere o sinal…', 'Auf das Signal warten…', 'Attends le signal…', 'Ждите сигнал…', 'Chờ tín hiệu…', 'Tunggu sinyal…', 'Sinyali bekle…', 'Czekaj na sygnał…', 'Aspetta il segnale…', 'Чекайте сигнал…', 'รอสัญญาณ…', 'انتظر الإشارة…'],
    go: ['발사!', 'FIRE!', '発射!', '发射!', '發射!', '¡FUEGO!', 'FOGO!', 'FEUER!', 'FEU !', 'ОГОНЬ!', 'BẮN!', 'TEMBAK!', 'ATEŞ!', 'OGNIA!', 'FUOCO!', 'ВОГОНЬ!', 'ยิง!', 'أطلق!'],
    early: ['너무 빨라요!', 'Too early!', '早すぎ!', '太早了!', '太早了!', '¡Demasiado pronto!', 'Cedo demais!', 'Zu früh!', 'Trop tôt !', 'Слишком рано!', 'Quá sớm!', 'Terlalu cepat!', 'Çok erken!', 'Za wcześnie!', 'Troppo presto!', 'Надто рано!', 'เร็วเกินไป!', 'مبكر جدًا!'],
    cctv: ['수상한 사람(붉게 깜빡)을 눌러요', 'Click the suspicious person (blinking red)', '怪しい人(赤く点滅)を押す', '点击可疑的人(红色闪烁)', '點擊可疑的人(紅色閃爍)', 'Pulsa a la persona sospechosa (parpadea en rojo)', 'Clique na pessoa suspeita (pisca em vermelho)', 'Verdächtige Person anklicken (blinkt rot)', 'Clique sur la personne suspecte (clignote en rouge)', 'Нажмите на подозрительного (мигает красным)', 'Nhấn vào người khả nghi (nhấp nháy đỏ)', 'Klik orang mencurigakan (berkedip merah)', 'Şüpheli kişiye tıkla (kırmızı yanıp söner)', 'Kliknij podejrzaną osobę (miga na czerwono)', 'Clicca la persona sospetta (lampeggia in rosso)', 'Натисніть на підозрілого (блимає червоним)', 'คลิกคนน่าสงสัย (กะพริบสีแดง)', 'انقر على الشخص المشبوه (يومض بالأحمر)']
  };
  const LG = ((window.LANG || document.documentElement.lang || 'ko') + '').replace('_', '-');
  const LI = Math.max(0, LANGS.indexOf(LG) >= 0 ? LANGS.indexOf(LG) : LANGS.indexOf(LG.split('-')[0]));
  const tx = k => String((TXT[k] && (TXT[k][LI] || TXT[k][1])) || k);
  const taskName = i => (TXT.a[LI] || TXT.a[1])[i];

  /* ---- 그림(배경만) ---- */
  const cache = {};
  function loadBg(bid) {
    if (cache[bid]) return cache[bid];
    cache[bid] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = IMG_DIR + 'in_' + bid + '.webp'; });
    return cache[bid];
  }
  async function ready(bid) { return BUILDINGS.indexOf(bid) >= 0; }

  /* ---- 공통 틀 ---- */
  function stage(s, bgIm, hintText) {
    const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:100%;max-width:' + W + 'px;margin:0 auto;user-select:none;touch-action:none'; if (/^ar/.test(LG)) wrap.dir = 'rtl';
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'width:100%;display:block;background:#161a20;border-radius:6px';
    const hint = document.createElement('div'); hint.style.cssText = 'text-align:center;font-size:13px;opacity:.85;margin-top:4px'; if (/^ar/.test(LG)) hint.dir = 'rtl'; hint.textContent = hintText; hint.className = 'mg-ins';
    wrap.appendChild(cv); s.body.appendChild(wrap); s.body.appendChild(hint);
    const g = cv.getContext('2d');
    const bg = () => { if (bgIm) { g.drawImage(bgIm, 0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, 0, W, H); } else { g.fillStyle = '#161a20'; g.fillRect(0, 0, W, H); } };
    return { cv, g, bg, wrap, hint, remove() { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); if (hint.parentNode) hint.parentNode.removeChild(hint); } };
  }
  const ptr = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  const clamp01 = v => Math.max(0, Math.min(1, v));

  /* ---- 발전소: 압력 바늘 ---- */
  function playPower(s, o, bgIm) {
    return new Promise(resolve => {
      const st = stage(s, bgIm, tx('power')), g = st.g, sec = +o.seconds > 3 ? +o.seconds : DEF.seconds, speed = +o.speed > 0 ? +o.speed : DEF.speed, zw = +o.zoneW > 0.05 ? +o.zoneW : DEF.zoneW;
      let v = 0.35, inBand = 0, t0 = performance.now(), last = t0, raf = 0, done = false, drift = 0, flash = 0;
      const lo = POWER_BAND_C - zw / 2, hi = POWER_BAND_C + zw / 2;
      function finish(ok) { if (done) return; done = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey, true); st.cv.removeEventListener('pointerdown', vent); offA(); st.remove(); resolve(ok ? clamp01(inBand / sec) : null); }
      const offA = s.onAbort(() => finish(false));
      const vent = () => { v = Math.max(0, v - POWER_VENT); flash = 0.12; };
      const onKey = e => { const k = (e.key || '').toLowerCase(); if (k === ' ' || k === 'enter') { e.preventDefault(); e.stopPropagation(); vent(); } };
      document.addEventListener('keydown', onKey, true); st.cv.addEventListener('pointerdown', vent);
      (function fr() {
        if (done) return; const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
        drift += (Math.random() - 0.5) * POWER_NOISE * dt * 6; drift *= 0.97; v = clamp01(v + (POWER_RISE * speed + drift) * dt); flash = Math.max(0, flash - dt);
        if (v >= lo && v <= hi) inBand += dt;
        st.bg(); const gx = 150, gy = 70, gw = 60, gh = 220;
        g.fillStyle = '#222'; g.fillRect(gx, gy, gw, gh); g.fillStyle = 'rgba(230,60,60,.85)'; g.fillRect(gx, gy + gh * (1 - hi), gw, gh * zw); g.strokeStyle = '#ddd'; g.lineWidth = 3; g.strokeRect(gx, gy, gw, gh);
        const ny = gy + gh * (1 - v); g.strokeStyle = flash > 0 ? '#7bdff2' : '#ffd166'; g.lineWidth = 6; g.beginPath(); g.moveTo(gx - 20, ny); g.lineTo(gx + gw + 20, ny); g.stroke();
        g.fillStyle = '#fff'; g.font = 'bold 16px sans-serif'; g.textAlign = 'left'; g.fillText(tx('pressure') + ' ' + Math.round(v * 100), gx + gw + 36, ny + 5);
        g.fillText(Math.max(0, Math.ceil(sec - t)) + 's', W - 70, 28); if (o.label) { g.textAlign = 'center'; g.fillText(o.label, W / 2, 28); }
        if (t >= sec) { finish(true); return; } raf = requestAnimationFrame(fr);
      })();
    });
  }

  /* ---- 공장·비행장: 순서 누르기 ---- */
  function playOrder(s, o, bgIm, kind) {
    return new Promise(resolve => {
      const rounds = +o.rounds > 0 ? +o.rounds | 0 : 2, n = kind === 'airfield' ? AIR_ORDER.length : Math.max(3, Math.min(8, (+o.steps | 0) || DEF.steps));
      const st = stage(s, bgIm, tx(kind)), g = st.g; let round = 0, next = 0, ok = 0, bad = 0, total = 0, raf = 0, done = false, btns = [], flashBad = 0;
      function finish(okf) { if (done) return; done = true; cancelAnimationFrame(raf); st.cv.removeEventListener('pointerdown', onPtr); offA(); st.remove(); resolve(okf ? clamp01((ok - 0.5 * bad) / Math.max(1, total)) : null); }
      const offA = s.onAbort(() => finish(false));
      function layout() {
        const ids = []; for (let i = 0; i < n; i++) ids.push(i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
        btns = ids.map((id, k) => ({ id, x: 70 + (k % 4) * 140, y: 110 + Math.floor(k / 4) * 110, w: 112, h: 74 })); next = 0;
      }
      function onPtr(e) {
        const [x, y] = ptr(st.cv, e); const b = btns.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h && !b.done); if (!b) return;
        if (b.id === next) { b.done = true; ok++; next++; if (next >= n) { round++; if (round >= rounds) { finish(true); return; } layout(); } } else { bad++; flashBad = 0.25; }
      }
      st.cv.addEventListener('pointerdown', onPtr); total = rounds * n; layout();
      let last = performance.now();
      (function fr() {
        if (done) return; const now = performance.now(), dt = (now - last) / 1000; last = now; flashBad = Math.max(0, flashBad - dt);
        st.bg(); g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText((o.label ? o.label + ' · ' : '') + (round + 1) + '/' + rounds, W / 2, 28);
        for (const b of btns) {
          g.fillStyle = b.done ? 'rgba(80,200,120,.85)' : (flashBad > 0 ? 'rgba(230,80,80,.85)' : 'rgba(70,110,170,.9)'); g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = '#eee'; g.lineWidth = 2; g.strokeRect(b.x, b.y, b.w, b.h);
          g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 20px sans-serif';
          if (kind === 'factory') g.fillText(String(b.id + 1), b.x + b.w / 2, b.y + b.h / 2 + 7); else { g.font = 'bold 14px sans-serif'; g.fillText(taskName(AIR_ORDER[b.id]), b.x + b.w / 2, b.y + b.h / 2 + 5); }
        }
        raf = requestAnimationFrame(fr);
      })();
    });
  }

  /* ---- 미사일: 발사 신호 반응 ---- */
  function playMissile(s, o, bgIm) {
    return new Promise(resolve => {
      const rounds = +o.rounds > 0 ? +o.rounds | 0 : DEF.rounds, win = +o.windowMs > 100 ? +o.windowMs : DEF.windowMs, st = stage(s, bgIm, tx('wait')), g = st.g;
      let r = 0, scores = [], phase = 'wait', tGo = 0, tStart = performance.now(), waitFor = 0, raf = 0, done = false, msg = '';
      function finish(ok) { if (done) return; done = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey, true); st.cv.removeEventListener('pointerdown', press); offA(); st.remove(); resolve(ok ? clamp01(scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length)) : null); }
      const offA = s.onAbort(() => finish(false));
      function arm() { phase = 'wait'; waitFor = WAIT_MIN + Math.random() * (WAIT_MAX - WAIT_MIN); tStart = performance.now(); msg = ''; }
      function nextRound(sc) { scores.push(sc); r++; if (r >= rounds) { setTimeout(() => finish(true), 450); phase = 'end'; } else setTimeout(arm, 650); phase = 'rest'; }
      function press() {
        const now = performance.now();
        if (phase === 'wait') { msg = tx('early'); nextRound(0); } else if (phase === 'go') { const rt = now - tGo; msg = Math.round(rt) + ' ms'; nextRound(clamp01(1 - rt / win)); }
      }
      const onKey = e => { const k = (e.key || '').toLowerCase(); if (k === ' ' || k === 'enter') { e.preventDefault(); e.stopPropagation(); press(); } };
      document.addEventListener('keydown', onKey, true); st.cv.addEventListener('pointerdown', press); arm();
      (function fr() {
        if (done) return; const now = performance.now();
        if (phase === 'wait' && (now - tStart) / 1000 >= waitFor) { phase = 'go'; tGo = now; }
        if (phase === 'go' && now - tGo > win) { msg = ''; nextRound(0); }
        st.bg(); g.fillStyle = phase === 'go' ? '#3ddc84' : '#b33'; g.beginPath(); g.arc(W / 2, H * 0.45, 70, 0, 6.2832); g.fill();
        g.fillStyle = '#fff'; g.textAlign = 'center'; if (phase === 'go') { g.font = 'bold 28px sans-serif'; g.fillText(tx('go'), W / 2, H * 0.45 + 10); } else { g.font = 'bold 22px sans-serif'; g.fillText(tx('wait'), W / 2, H * 0.17); }   // 기다리는 글은 원 밖(위)에 — 언어마다 길이가 달라 원 안에 안 들어감
        g.font = 'bold 20px sans-serif'; g.fillText(msg, W / 2, H * 0.78); g.font = '15px sans-serif'; g.fillText((o.label ? o.label + ' · ' : '') + Math.min(r + 1, rounds) + '/' + rounds, W / 2, 26);
        raf = requestAnimationFrame(fr);
      })();
    });
  }

  /* ---- CCTV: 화면 여럿 중 수상한 사람 ---- */
  function playCctv(s, o, bgIm) {
    return new Promise(resolve => {
      const rounds = +o.rounds > 0 ? +o.rounds | 0 : DEF.rounds, win = +o.windowMs > 100 ? +o.windowMs : DEF.cctvWindowMs, st = stage(s, bgIm, tx('cctv')), g = st.g;
      const cols = CCTV_GRID[0], rows = CCTV_GRID[1], N = cols * rows; let r = 0, scores = [], sus = 0, tStart = 0, showAt = 0, raf = 0, done = false, rest = 0, shown = false, feedback = '';
      function finish(ok) { if (done) return; done = true; cancelAnimationFrame(raf); st.cv.removeEventListener('pointerdown', onPtr); offA(); st.remove(); resolve(ok ? clamp01(scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length)) : null); }
      const offA = s.onAbort(() => finish(false));
      function arm() { sus = Math.floor(Math.random() * N); tStart = performance.now(); showAt = tStart + (CCTV_DELAY_MIN + Math.random() * (CCTV_DELAY_MAX - CCTV_DELAY_MIN)) * 1000; shown = false; feedback = ''; }
      function endRound(sc) { scores.push(sc); r++; shown = false; if (r >= rounds) { setTimeout(() => finish(true), 450); rest = 1e12; } else { rest = performance.now() + 650; } }
      function cell(i) { const cw = (W - 60) / cols, ch = (H - 90) / rows; return { x: 30 + (i % cols) * cw, y: 50 + Math.floor(i / cols) * ch, w: cw - 10, h: ch - 10 }; }
      function onPtr(e) {
        if (!shown || rest > 0 && performance.now() < rest) return; const [x, y] = ptr(st.cv, e);
        for (let i = 0; i < N; i++) { const c = cell(i); if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) { const rt = performance.now() - showAt; feedback = i === sus ? Math.round(rt) + ' ms' : '✗'; endRound(i === sus ? clamp01(1 - rt / win) : 0); return; } }
      }
      st.cv.addEventListener('pointerdown', onPtr); arm();
      (function fr() {
        if (done) return; const now = performance.now();
        if (rest > 0 && now >= rest && r < rounds) { rest = 0; arm(); }
        if (!shown && rest === 0 && now >= showAt) shown = true;
        if (shown && rest === 0 && now - showAt > win) { feedback = ''; endRound(0); }
        st.bg();
        for (let i = 0; i < N; i++) {
          const c = cell(i); g.fillStyle = '#0c1014'; g.fillRect(c.x, c.y, c.w, c.h);
          g.fillStyle = '#7d8a99'; g.beginPath(); g.arc(c.x + c.w / 2, c.y + c.h * 0.38, 16, 0, 6.2832); g.fill(); g.fillRect(c.x + c.w / 2 - 20, c.y + c.h * 0.5, 40, c.h * 0.4);
          const blink = shown && i === sus && Math.floor(now / 160) % 2 === 0; g.strokeStyle = blink ? '#ff3b30' : '#44505c'; g.lineWidth = blink ? 5 : 2; g.strokeRect(c.x, c.y, c.w, c.h);
        }
        g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText((o.label ? o.label + ' · ' : '') + Math.min(r + 1, rounds) + '/' + rounds + '   ' + feedback, W / 2, 28);
        raf = requestAnimationFrame(fr);
      })();
    });
  }

  /* ---- 진입점 ---- */
  async function play(s, o) {
    const opt = o || {}; const bid = opt.bid || opt.building; if (!s || (s.aborted && s.aborted()) || BUILDINGS.indexOf(bid) < 0) return null;
    const bgIm = await loadBg(bid);
    if (bid === 'power') return playPower(s, opt, bgIm);
    if (bid === 'factory' || bid === 'airfield') return playOrder(s, opt, bgIm, bid);
    if (bid === 'missile') return playMissile(s, opt, bgIm);
    return playCctv(s, opt, bgIm);
  }
  window.MGModern1208 = { ready, play, text: tx, task: taskName, consts: { BUILDINGS } };
})();
