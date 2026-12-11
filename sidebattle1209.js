/* ==== sidebattle1209.js (설계8d 12/09, 사용자 「전투가 나면 화면이 바뀌어 아군 왼쪽·적 오른쪽 옆모습 전투」 · 안드로이드판 2D):
   - 군대 전투 hrBattle 몸통을 옆모습 전용 화면으로. vsbattle.js 디스패처 첫 줄 훅에서 SideBattle1209.on(opt) 이 참이면 run(opt).
   - 결과 {win,ran,ours,theirs,rounds} 모양·피해 계산(상성 edge·의원 medSave·병력×힘, 아군은 armyMult)은 옛 corps.js hrBattle 그대로 → 바깥 감싸기(공성 상한·예측·업적 등) 그대로 돎.
   - 해전(opt.naval)은 arms.js 몫이라 안 받음.
   - 무혈: 피·붉은 숫자 없음. 흙먼지·쇳불꽃·화살·총 연기만. 쓰러진 병사는 기울며 2.5초 뒤 사라짐. BloodAddon 안 씀.
   - 먹 번짐 전환 → 전투 → 결과 → 먹 번짐 → 원래 화면. 휴대폰 가로 화면 기준 16:9 가상 화면(1600×900)을 화면에 맞춤.
   - 성능 상한: 병사 그림 80, 효과 160, 픽셀 배율 1.5.
   - 화면 글 괄호·소요 시간 없음, 18언어. ==== */
(function () {
  'use strict';
  if (window.SideBattle1209) return;
  const LANGS = ['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar','cs','hu','sv','nl','ro'];
  const TX = {
    ours: '아군|Allies|味方|我军|我軍|Aliados|Aliados|Verbündete|Alliés|Свои|Quân ta|Pasukan kita|Bizimkiler|Nasi|Alleati|Наші|ฝ่ายเรา|قواتنا|Spojenci|Szövetségesek|Våra|Onze troepen|Aliații',
    foe: '적|Enemy|敵|敌|敵|Enemigo|Inimigo|Feind|Ennemi|Враг|Địch|Musuh|Düşman|Wróg|Nemico|Ворог|ศัตรู|العدو|Nepřítel|Ellenség|Fiende|Vijand|Inamic',
    run: '후퇴|Retreat|退却|撤退|撤退|Retirada|Recuar|Rückzug|Retraite|Отступить|Rút lui|Mundur|Geri çekil|Odwrót|Ritirata|Відступити|ถอย|انسحاب|Ústup|Visszavonulás|Retirera|Terugtrekken|Retragere',
    fast: '빠르게|Faster|早送り|加速|加速|Más rápido|Mais rápido|Schneller|Plus vite|Быстрее|Nhanh hơn|Lebih cepat|Hızlı|Szybciej|Più veloce|Швидше|เร็วขึ้น|أسرع|तेज़ी से',
    win: '승리|Victory|勝利|胜利|勝利|Victoria|Vitória|Sieg|Victoire|Победа|Chiến thắng|Menang|Zafer|Zwycięstwo|Vittoria|Перемога|ชนะ|نصر|Vítězství|Győzelem|Seger|Overwinning|Victorie',
    lose: '패배|Defeat|敗北|败北|敗北|Derrota|Derrota|Niederlage|Défaite|Поражение|Thất bại|Kalah|Yenilgi|Porażka|Sconfitta|Поразка|แพ้|هزيمة|Porážka|Vereség|Nederlag|Nederlaag|Înfrângere',
    ran: '후퇴했다|Retreated|退却した|已撤退|已撤退|Nos retiramos|Recuamos|Zurückgezogen|Repli|Отступили|Đã rút lui|Mundur|Geri çekildik|Wycofaliśmy się|Ritirati|Відступили|ถอยแล้ว|انسحبنا|Ustoupili jsme|Visszavonultunk|Vi drog oss tillbaka|Teruggetrokken|Ne-am retras',
    lost: '우리 편 잃은 군사 {a}명 · 쓰러뜨린 적 {b}명|Our losses {a} · Enemies felled {b}|味方の損失 {a}人 · 倒した敵 {b}人|我军损失 {a}人 · 击倒敌人 {b}人|我軍損失 {a}人 · 擊倒敵人 {b}人|Bajas propias {a} · Enemigos abatidos {b}|Nossas baixas {a} · Inimigos abatidos {b}|Eigene Verluste {a} · Gefallene Feinde {b}|Nos pertes {a} · Ennemis abattus {b}|Наши потери {a} · Повержено врагов {b}|Quân ta mất {a} · Hạ {b} địch|Kerugian kita {a} · Musuh tumbang {b}|Kaybımız {a} · Düşen düşman {b}|Nasze straty {a} · Pokonani wrogowie {b}|Nostre perdite {a} · Nemici abbattuti {b}|Наші втрати {a} · Повалено ворогів {b}|ฝ่ายเราเสีย {a} · ล้มศัตรู {b}|خسائرنا {a} · أعداء سقطوا {b}|Naše ztráty {a} · Poražení nepřátelé {b}|Veszteségünk {a} · Legyőzött ellenség {b}|Våra förluster {a} · Fällda fiender {b}|Onze verliezen {a} · Verslagen vijanden {b}|Pierderile noastre {a} · Inamici învinși {b}',
    charge: '돌격|Charge|突撃|冲锋|衝鋒|Carga|Investida|Angriff|Charge|В атаку|Xung phong|Serbu|Hücum|Szarża|Carica|В атаку|บุก|هجوم|Útok|Roham|Anfall|Aanval|Atac',
    volley: '활 쏘기|Volley|一斉射撃|齐射|齊射|Descarga|Disparar|Salve|Salve|Залп|Bắn tên|Tembak|Yaylım ateşi|Salwa|Salva|Залп|ยิงธนู|رمي السهام|Salva|Sortűz|Salva|Salvo|Salvă',
    hold: '버티기|Hold|持ちこたえる|坚守|堅守|Resistir|Resistir|Halten|Tenir|Держаться|Giữ vững|Bertahan|Diren|Trzymać|Tenere|Триматися|ตั้งรับ|اثبتوا|डटे रहें',
    form: '진형을 고르시오|Choose a formation|陣形を選べ|选择阵形|選擇陣形|Elige una formación|Escolha uma formação|Wähle eine Formation|Choisissez une formation|Выберите строй|Chọn đội hình|Pilih formasi|Bir düzen seç|Wybierz szyk|Scegli una formazione|Оберіть стрій|เลือกค่ายกล|اختر التشكيل|Vyber sestavu|Válassz harcrendet|Välj formation|Kies een formatie|Alege formația',
    tap: '화면을 누르면 계속|Tap to continue|タップで続ける|点击继续|點擊繼續|Toca para continuar|Toque para continuar|Tippen zum Fortfahren|Touchez pour continuer|Нажмите, чтобы продолжить|Chạm để tiếp tục|Ketuk untuk lanjut|Devam için dokun|Dotknij, aby kontynuować|Tocca per continuare|Торкніться, щоб продовжити|แตะเพื่อไปต่อ|المس للمتابعة|Klepnutím pokračuj|Érintsd meg a folytatáshoz|Tryck för att fortsätta|Tik om door te gaan|Atinge pentru a continua'
  };
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : (window.LANG || 'ko'); } catch (e) { return window.LANG || 'ko'; } };
  function L(k, o) { const a = (TX[k] || k).split('|'); const i = LANGS.indexOf(lang0()); let s = a[i < 0 ? 1 : i] || a[1] || a[0]; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }
  const fm = n => Math.round(n).toLocaleString('en-US');
  const esc0 = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const VW = 1600, VH = 900, MAXFIG = 80, MAXFX = 160, ROUND_MS = 1100, FAST_MS = 420, MAX_ROUNDS = 12, FALL_MS = 2500, APPROACH_MS = 1800;
  const IMGV = '1209e', NEWBG = ['bg_field1', 'bg_field2', 'bg_field3', 'bg_coast', 'bg_siege'];   // 목각 디오라마로 바뀐 배경만 적음. 목록에 없으면 bg_field1 로 대신
  const S = { busy: false, last: null, ic: {} };

  const CSS = `#battle.sb1209{display:block;position:fixed;inset:0;z-index:99990;padding:0;margin:0;background:#120c08;cursor:default}
#sb-wrap{position:absolute;inset:0;overflow:hidden;user-select:none;touch-action:none;background:#120c08}
#sb-cv{position:absolute;left:0;top:0;display:block}
#sb-hud{direction:ltr;position:absolute;left:0;right:0;top:0;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:8px 14px;color:#f3e7c9;font-family:var(--display,serif);pointer-events:none;background:linear-gradient(rgba(20,12,6,.88),rgba(20,12,6,0))}
#sb-hud .sd{display:flex;flex-direction:column;gap:3px;min-width:min(30vw,260px)}#sb-hud .sd.r{align-items:flex-end;text-align:right}
#sb-hud .sd b{font-size:clamp(15px,2.2vw,20px);text-shadow:0 2px 3px #000}#sb-hud .bar{width:100%;height:14px;background:rgba(255,255,255,.15);border:1px solid rgba(255,230,180,.45);position:relative}
#sb-hud .bar i{position:absolute;top:0;bottom:0;left:0;background:#c9a24a}#sb-hud .sd.r .bar i{left:auto;right:0;background:#8a5a3a}
#sb-hud .mid{font-size:clamp(15px,2.4vw,22px);text-align:center;text-shadow:0 2px 4px #000;padding-top:2px}
body.sb-on>div[style*="99998"]{display:none!important}
#sb-btns{direction:ltr;position:absolute;right:12px;bottom:12px;display:flex;gap:8px}
#sb-btns button{font:600 14px var(--display,serif);padding:8px 14px;background:#f1e6c8;color:#3a2414;border:2px solid #8a6438;border-radius:6px;cursor:pointer}
#sb-btns button.on{background:#c9a24a}
#sb-end{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,6,3,.45);cursor:pointer}
#sb-end .card{min-width:min(420px,80vw);padding:18px 26px;background:#f1e6c8;border:3px solid #8a6438;color:#2a1a10;text-align:center;font-family:var(--display,serif);box-shadow:0 10px 40px #000a}
#sb-end h2{margin:0 0 6px;font-size:34px}#sb-end h2.win{color:#2a5a2a}#sb-end h2.lose{color:#6a3a1a}#sb-end p{margin:4px 0}#sb-end small{color:#7a5a36}
#sb-form{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(10,6,3,.5)}
#sb-form h3{margin:0;color:#f3e7c9;font:700 clamp(18px,3vw,26px) var(--display,serif);text-shadow:0 2px 4px #000}
#sb-form .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;max-width:94vw}
#sb-form button{width:min(190px,22vw);min-width:130px;padding:10px 10px 12px;background:#f1e6c8;border:3px solid #8a6438;border-radius:8px;color:#2a1a10;font-family:var(--display,serif);cursor:pointer;text-align:center}
#sb-form button b{display:block;font-size:17px;margin-bottom:4px}#sb-form button small{display:block;font-size:12px;color:#5a3417}#sb-form button.on{border-color:#c9a24a;box-shadow:0 0 0 3px #c9a24a}
#sb-btns button:disabled{opacity:.45}
#sb-ink{position:fixed;inset:0;z-index:100000;pointer-events:none}`;
  function css() { if (document.getElementById('sb1209-css')) return; const s = document.createElement('style'); s.id = 'sb1209-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- 먹 번짐 전환: dir 'in' = 먹이 번져 화면을 덮음, 'out' = 덮인 먹이 걷힘 ---------- */
  function ink(dir, ms) {
    return new Promise(res => {
      const cv = document.createElement('canvas'); cv.id = 'sb-ink'; const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const w = innerWidth, h = innerHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
      document.body.appendChild(cv); const g = cv.getContext('2d'); g.scale(dpr, dpr);
      const blots = []; for (let i = 0; i < 9; i++) blots.push({ x: rnd(0.1, 0.9) * w, y: rnd(0.15, 0.85) * h, r: rnd(0.35, 0.6) * Math.hypot(w, h), d: rnd(0, 0.35), k: Math.floor(rnd(9, 15)), ph: rnd(0, 6) });
      const t0 = performance.now();
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k), cover = dir === 'in' ? e : 1 - e;
        g.clearRect(0, 0, w, h);
        for (const b of blots) {
          const q = Math.max(0, Math.min(1, (cover - b.d) / (1 - b.d))); if (q <= 0) continue; const R = b.r * q;
          g.fillStyle = 'rgba(22,14,8,0.92)'; g.beginPath();
          for (let i = 0; i <= b.k * 4; i++) { const a = i / (b.k * 4) * Math.PI * 2, rr = R * (0.82 + 0.18 * Math.sin(a * b.k + b.ph) * Math.sin(a * 3 + b.ph * 2)); const x = b.x + Math.cos(a) * rr, y = b.y + Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
          g.fill();
        }
        if (cover >= 0.999) { g.fillStyle = 'rgb(22,14,8)'; g.fillRect(0, 0, w, h); }
        if (k < 1) requestAnimationFrame(step); else { if (dir === 'out') cv.remove(); res(cv); }
      };
      step();
    });
  }

  /* ---------- 전투 ---------- */
  function run(opt) {
    return new Promise(async res => {
      css(); S.busy = true;
      const reduce = typeof UI !== 'undefined' && UI && UI.reduce;
      let cover = null; if (!reduce) { try { cover = await ink('in', 520); } catch (e) { } }
      const ov = document.getElementById('battle'); ov.hidden = false; ov.onclick = null; ov.classList.add('sb1209'); document.body.classList.add('sb-on');
      try { AUD.bgm('battle'); } catch (e) { }
      const ours = opt.ours.map(s => ({ ...s, men0: s.men })), theirs = opt.theirs.map(s => ({ ...s, men0: s.men }));
      const am = typeof armyMult === 'function' ? armyMult() : 1;
      ov.innerHTML = `<div id="sb-wrap"><canvas id="sb-cv"></canvas><div id="sb-hud"><div class="sd l"><b>${esc0(L('ours'))} <span id="sb-on"></span></b><div class="bar"><i id="sb-ob"></i></div></div><div class="mid">${esc0(opt.title || '')}</div><div class="sd r"><b><span id="sb-tn"></span> ${esc0(opt.kind || L('foe'))}</b><div class="bar"><i id="sb-tb"></i></div></div></div><div id="sb-btns"><button id="sb-charge" type="button">${esc0(L('charge'))}</button><button id="sb-volley" type="button">${esc0(L('volley'))}</button><button id="sb-run" type="button">${esc0(L('run'))}</button></div></div>`;
      const cv = ov.querySelector('#sb-cv'), g = cv.getContext('2d');
      let sc = 1, ox = 0, oy = 0, dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const fit = () => { const w = ov.clientWidth || innerWidth, h = ov.clientHeight || innerHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; sc = Math.max(w / VW, h / VH); ox = (w - VW * sc) / 2; oy = (h - VH * sc) / 2; };
      fit(); window.addEventListener('resize', fit);

      /* 그림 */
      const img = k => { if (!k) return null; let im = S.ic[k]; if (!im) { im = S.ic[k] = new Image(); im.src = 'img/' + k + '.webp?v=' + IMGV; } return im.complete && im.naturalWidth ? im : null; };   // 캐시 번호 붙여 새 그림 받음
      const atkKey = k => k && k.startsWith('u_') ? 'a_' + k.slice(2) : k && k.startsWith('e_') ? 'ea_' + k.slice(2) : null;
      const bgWant = opt.bg === 'coast' ? 'bg_coast' : opt.bg === 'siege' ? 'bg_siege' : ['bg_field1', 'bg_field2', 'bg_field3'][Math.floor(Math.random() * 3)], bgKey = NEWBG.indexOf(bgWant) >= 0 ? bgWant : 'bg_field1';
      const big = s => /cav|jurchen|mongol|tiger/.test((s.img || '') + s.cls);

      /* 줄 세우기: 근접 앞 · 원거리 뒤 · 주인공 맨 뒤. 병사 그림 수는 병력 비율로 나누되 합 80 이하 */
      const rankOf = s => s.key === 'core' ? 3 : s.cls === 'bow' ? 2 : 0;
      const figs = [];
      function place(list, side) {
        const tot = list.reduce((a, s) => a + s.men, 0) || 1, cap = MAXFIG / 2;
        const order = list.map((s, i) => i).sort((a, b) => rankOf(list[a]) - rankOf(list[b]));
        let col = 0;
        for (const i of order) {
          const s = list[i]; const n = Math.max(s.key === 'core' ? 1 : 2, Math.min(10, Math.round(cap * s.men / tot))); s._n0 = n; s._figs = [];
          const rows = Math.min(5, n), cols = Math.ceil(n / rows);
          for (let j = 0; j < n; j++) {
            const r = j % rows, c = Math.floor(j / rows); const depth = col + c;
            const homeX = side === 'l' ? 640 - depth * 50 - (r % 2) * 18 : 960 + depth * 50 + (r % 2) * 18;
            const y = 540 + (r + 0.5) / rows * 230 + rnd(-8, 8);
            const hero = side === 'l' && s.key === 'core' && j === 0; const f = { s, side, x: side === 'l' ? homeX - 520 : homeX + 520, homeX, y: hero ? 690 : y, ranged: s.cls === 'bow', atk: 0, hit: 0, dead: 0, ph: rnd(0, 6), big: big(s), hero };
            figs.push(f); s._figs.push(f);
          }
          col += cols + 0.4;
        }
      }
      place(ours, 'l'); place(theirs, 'r');
      figs.sort((a, b) => a.y - b.y);

      let CMD = '', FM = null, fx = [], round = 0, done = false, speed = ROUND_MS, t0 = performance.now(), lastSnd = 0;
      const addFx = f => { if (fx.length < MAXFX) fx.push(f); };
      const alive = l => l.filter(s => s.men >= 0.5), tot = l => l.reduce((a, s) => a + Math.max(0, s.men), 0), tot0 = l => l.reduce((a, s) => a + s.men0, 0);
      const front = side => { let x = side === 'l' ? -1e9 : 1e9; for (const f of figs) if (!f.dead && f.side === side && !f.ranged && !f.hero) x = side === 'l' ? Math.max(x, f.homeX) : Math.min(x, f.homeX); return x; };
      /* 근접 앞줄이 가운데서 맞붙도록 목표 x 를 정한다 */
      function targets() {
        const fl = front('l'), fr = front('r'); const meet = 800 + (CMD === 'charge' ? 70 : CMD === 'volley' ? -110 : 0); const dl = fl > -1e8 ? meet - 26 - fl - (CMD === 'volley' ? 90 : 0) : 0, dr = fr < 1e8 ? fr - (meet + 26) : 0;
        for (const f of figs) {
          if (f.dead) continue;
          if (f.hero) { f.tx = CMD === 'charge' ? meet - 40 : (fl > -1e8 ? fl + dl : 640) + 70; continue; }   // 장수는 줄 앞, 돌격이면 맞붙는 자리까지
          f.tx = f.side === 'l' ? f.homeX + (f.ranged ? Math.min(dl, 220) : dl) : f.homeX - (f.ranged ? Math.min(dr, 220) : dr);
        }
      }
      { const fl0 = front('l'); for (const f of figs) f.tx = f.hero ? (fl0 > -1e8 ? fl0 : 640) + 70 : f.homeX; }   // 진형 고르는 동안은 제자리까지만 걸어 들어옴

      /* 한 합: 옛 hrBattle 과 같은 계산 */
      const pickT = (s, foes) => { let fs = alive(foes); if (!fs.length) return null; const fr = Math.min(...fs.map(rankOf)); fs = fs.filter(f => rankOf(f) === fr); return fs.slice().sort((a, b) => (edge(s.cls, b.cls) - edge(s.cls, a.cls)) || (b.men - a.men))[0]; };
      const liveFig = (s) => s._figs.filter(f => !f.dead);
      function strike(s, foes, side) {
        const tg = pickT(s, foes); if (!tg) return 0; const ed = typeof edge === 'function' ? edge(s.cls, tg.cls) : 0; const m = ed > 0 ? 1.6 : ed < 0 ? 0.6 : 1;
        let dmg = s.men * s.pow * m * (0.7 + Math.random() * 0.6) * 0.11;
        if (side === 'l') { dmg *= am * (FM ? FM.atk || 1 : 1); if (CMD === 'charge') dmg *= 1.1; else if (CMD === 'volley') dmg *= s.cls === 'bow' ? 1.3 : 0.9; }   // 진형 효과 그대로 · 명령은 작은 보정
        else { if (typeof medSave === 'function') dmg *= medSave(); dmg *= (FM ? FM.def || 1 : 1) * (CMD === 'charge' ? 1.08 : CMD === 'volley' ? 0.9 : 1); }
        tg.men = Math.max(0, tg.men - dmg);
        const now = performance.now(), af = liveFig(s), tf = liveFig(tg);
        for (const f of af) if (Math.random() < 0.7) f.atk = now + rnd(0, 250);
        const a = af[Math.floor(Math.random() * af.length)], b = tf[Math.floor(Math.random() * tf.length)];
        if (a && b) {
          if (s.cls === 'bow') { const gun = /조총|소총|gun|rifle|cannon/.test((s.key || '') + (s.n || '') + (s.img || '')); const k = Math.min(4, af.length); for (let i = 0; i < k; i++) { const a2 = af[i]; addFx({ k: gun ? 'ball' : 'arrow', x0: a2.x, y0: a2.y - 60, x1: b.x + rnd(-30, 30), y1: b.y - 40, t: now + i * 60, d: gun ? 260 : 620 }); if (gun) addFx({ k: 'smoke', x0: a2.x + (side === 'l' ? 40 : -40), y0: a2.y - 62, t: now + i * 60, d: 1100 }); } }
          else { const mx = (a.x + b.x) / 2; for (let i = 0; i < 3; i++) addFx({ k: 'spark', x0: mx + rnd(-30, 30), y0: (a.y + b.y) / 2 - rnd(30, 70), t: now + rnd(0, 300), d: 260 }); }
        }
        for (const f of tf) if (Math.random() < 0.5) f.hit = now + rnd(120, 360);
        return ed;
      }
      /* 병력이 줄면 그만큼 그림 병사를 쓰러뜨림(뒤에서 사라짐) */
      function fell(list) {
        const now = performance.now();
        for (const s of list) {
          const want = s.men < 0.5 ? 0 : Math.max(1, Math.ceil(s._n0 * s.men / s.men0)); let lf = liveFig(s);
          while (lf.length > want) { const f = lf.splice(Math.floor(Math.random() * lf.length), 1)[0]; f.dead = now; addFx({ k: 'dust', x0: f.x, y0: f.y, t: now, d: 900 }); }
        }
      }
      function hud() {
        const o = tot(ours), t = tot(theirs);
        ov.querySelector('#sb-on').textContent = fm(o); ov.querySelector('#sb-tn').textContent = fm(t);
        ov.querySelector('#sb-ob').style.width = (100 * o / Math.max(1, tot0(ours))) + '%'; ov.querySelector('#sb-tb').style.width = (100 * t / Math.max(1, tot0(theirs))) + '%';
      }
      hud();
      function doRound() {
        if (done) return; round++;
        try { const now = performance.now(); if (now - lastSnd > 700 && typeof sfx === 'function' && typeof unitSound === 'function') { lastSnd = now; const so = alive(ours).sort((a, b) => b.men * b.pow - a.men * a.pow)[0], se = alive(theirs).sort((a, b) => b.men * b.pow - a.men * a.pow)[0]; if (so) sfx(unitSound(so)); if (se) setTimeout(() => { try { sfx(unitSound(se)); } catch (e) { } }, 300); } } catch (e) { }
        for (const s of alive(ours)) strike(s, theirs, 'l');
        for (const s of alive(theirs)) strike(s, ours, 'r');
        fell(ours); fell(theirs); targets(); hud();
        const tr = tot(theirs) / Math.max(1, tot0(theirs)), or = tot(ours) / Math.max(1, tot0(ours));
        if (tr <= 0.2 || !alive(theirs).length) finish(true); else if (or <= 0.2 || !alive(ours).length) finish(false); else if (round >= MAX_ROUNDS) finish(tot(ours) >= tot(theirs));
      }
      let timer = null; const sched = () => { if (done) return; timer = setTimeout(() => { doRound(); sched(); }, speed); };
      let started = false; S.dbg = () => ({ round, done, started, speed, o: tot(ours), t: tot(theirs) }); const start = () => { if (started) return; started = true; targets(); setTimeout(() => { if (!done) { doRound(); sched(); } }, reduce ? 100 : APPROACH_MS); };
      /* 전투 전 진형 고르기: 탑뷰의 진형(VS_FORMS, 언어별 이름·효과)에서 넷. 고른 것은 G.settings.form 에 저장(탑뷰와 같은 칸) */
      const FK = ['bang', 'won', 'chu', 'hak', 'eo'], VF = (typeof VS_FORMS !== 'undefined' && Array.isArray(VS_FORMS)) ? VS_FORMS : [];
      const fl4 = FK.map(k => VF.findIndex(x => x.k === k)).filter(i => i >= 0);
      const noParen = t => String(t || '').replace(/\s*[\(（][^\)）]*[\)）]/g, '').trim();
      if (fl4.length) {
        const cur = (window.G && G.settings && G.settings.form != null && fl4.indexOf(G.settings.form | 0) >= 0) ? (G.settings.form | 0) : fl4[0];
        const pf = document.createElement('div'); pf.id = 'sb-form';
        pf.innerHTML = `<h3>${esc0(L('form'))}</h3><div class="row">${fl4.map(i => `<button type="button" data-f="${i}" class="${i === cur ? 'on' : ''}"><b>${esc0(noParen(VF[i].n))}</b><small>${esc0(noParen(VF[i].fx))}</small></button>`).join('')}</div>`;
        ov.querySelector('#sb-wrap').appendChild(pf); ov.querySelectorAll('#sb-btns button').forEach(b => { if (b.id !== 'sb-run') b.disabled = true; });
        pf.querySelectorAll('button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const i = +b.dataset.f; FM = VF[i]; try { if (G.settings) G.settings.form = i; else G.settings = { form: i }; } catch (er) { } pf.remove(); ov.querySelectorAll('#sb-btns button').forEach(x => x.disabled = false); start(); }));
      } else start();

      /* 그리기 */
      const stopped = () => !ov.isConnected || ov.hidden || !ov.classList.contains('sb1209');
      function drawFig(f, now) {
        const s = f.s; const ak = f.atk > now ? img(atkKey(s.img)) : null; const im = ak || img(s.img);
        let alpha = 1, tilt = 0; if (f.dead) { const k = (now - f.dead) / FALL_MS; if (k >= 1) return; tilt = Math.min(1, k * 4) * (f.side === 'l' ? -1.25 : 1.25); alpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; }
        const h = (f.big ? 150 : 128) * (f.hero ? 1.4 : 1), bob = f.dead ? 0 : Math.sin(now / 150 + f.ph) * 2.5 * (Math.abs(f.tx - f.x) > 4 ? 2 : 1);
        const lunge = f.atk > now ? Math.sin((f.atk - now) / 480 * Math.PI) * 18 * (f.side === 'l' ? 1 : -1) : 0;
        g.globalAlpha = alpha * 0.32; g.fillStyle = '#000'; g.beginPath(); g.ellipse(f.x, f.y + 4, f.big ? 52 : 30, 9, 0, 0, 7); g.fill(); g.globalAlpha = alpha;
        g.save(); g.translate(f.x + lunge, f.y + bob); if (tilt) g.rotate(tilt);
        if (f.side === 'r') g.scale(-1, 1);
        if (im) { const w = h * im.naturalWidth / im.naturalHeight; if (f.hit > now && !f.dead) g.filter = 'brightness(1.6) saturate(0.5)'; g.drawImage(im, -w / 2, -h + 6, w, h); g.filter = 'none'; }
        else { g.fillStyle = f.side === 'l' ? '#2a4a8a' : '#6a4a2a'; g.fillRect(-10, -h + 30, 20, h - 30); }
        g.restore(); g.globalAlpha = 1;
      }
      function drawFx(f, now) {
        const k = (now - f.t) / f.d; if (k < 0) return true; if (k > 1) return false;
        if (f.k === 'arrow' || f.k === 'ball') {
          const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * (f.k === 'arrow' ? 120 : 10);
          const k2 = Math.max(0, k - 0.04), x2 = f.x0 + (f.x1 - f.x0) * k2, y2 = f.y0 + (f.y1 - f.y0) * k2 - Math.sin(k2 * Math.PI) * (f.k === 'arrow' ? 120 : 10);
          g.strokeStyle = f.k === 'arrow' ? '#3a2a18' : '#2a2a2a'; g.lineWidth = f.k === 'arrow' ? 3 : 5; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x, y); g.stroke();
          if (k > 0.92) { g.fillStyle = `rgba(170,150,110,${0.6 * (1 - k) / 0.08})`; g.beginPath(); g.arc(f.x1, f.y1 + 30, 16, 0, 7); g.fill(); }
        } else if (f.k === 'spark') {
          g.strokeStyle = `rgba(255,236,170,${1 - k})`; g.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = i * 1.7 + f.x0; g.beginPath(); g.moveTo(f.x0, f.y0); g.lineTo(f.x0 + Math.cos(a) * (10 + k * 26), f.y0 + Math.sin(a) * (10 + k * 26)); g.stroke(); }
        } else if (f.k === 'smoke') {
          g.fillStyle = `rgba(225,220,205,${0.55 * (1 - k)})`; g.beginPath(); g.arc(f.x0 + k * 30, f.y0 - k * 30, 14 + k * 34, 0, 7); g.fill();
        } else if (f.k === 'dust') {
          g.fillStyle = `rgba(160,135,95,${0.55 * (1 - k)})`; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(f.x0 + (i - 1) * 26 * (0.5 + k), f.y0 - 6 - k * 20, 18 + k * 30, 0, 7); g.fill(); }
        }
        return true;
      }
      let lastT = performance.now();
      function frame() {
        if (stopped()) return; const now = performance.now(), dt = Math.min(50, now - lastT); lastT = now;
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#120c08'; g.fillRect(0, 0, cv.width, cv.height);
        g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
        const bg = img(bgKey); if (bg) { const s2 = Math.max(VW / bg.naturalWidth, VH / bg.naturalHeight); g.drawImage(bg, (VW - bg.naturalWidth * s2) / 2, (VH - bg.naturalHeight * s2) / 2, bg.naturalWidth * s2, bg.naturalHeight * s2); } else { g.fillStyle = '#7d8a52'; g.fillRect(0, 0, VW, VH); }
        const vg = g.createLinearGradient(0, 0, 0, VH); vg.addColorStop(0, 'rgba(20,12,6,.35)'); vg.addColorStop(0.5, 'rgba(20,12,6,0)'); vg.addColorStop(1, 'rgba(20,12,6,.35)'); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
        const sp = (reduce ? 4 : 1) * dt * 0.32;
        for (const f of figs) { if (f.dead) continue; const d = f.tx - f.x; f.x += Math.abs(d) < sp ? d : Math.sign(d) * sp; }
        for (const f of figs) drawFig(f, now);
        fx = fx.filter(f => drawFx(f, now));
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);

      async function finish(win, ran) {
        if (done) return; done = true; clearTimeout(timer);
        try { if (win && typeof sfx === 'function') sfx('victory'); } catch (e) { }
        const lostO = Math.round(tot0(ours) - tot(ours)), lostE = Math.round(tot0(theirs) - tot(theirs));
        const box = document.createElement('div'); box.id = 'sb-end';
        box.innerHTML = `<div class="card"><h2 class="${win ? 'win' : 'lose'}">${esc0(win ? L('win') : ran ? L('ran') : L('lose'))}</h2><p>${esc0(L('lost', { a: fm(Math.max(0, lostO)), b: fm(Math.max(0, lostE)) }))}</p><small>${esc0(L('tap'))}</small></div>`;
        const bt = ov.querySelector('#sb-btns'); if (bt) bt.style.display = 'none';
        setTimeout(() => {
          ov.querySelector('#sb-wrap').appendChild(box);
          setTimeout(() => box.addEventListener('click', async () => {
            let c2 = null; if (!reduce) { try { c2 = await ink('in', 420); } catch (e) { } }
            window.removeEventListener('resize', fit); ov.hidden = true; ov.classList.remove('sb1209'); document.body.classList.remove('sb-on'); ov.innerHTML = '';
            try { AUD.bgm(typeof UI !== 'undefined' && UI.mode === 'map' ? 'map' : 'town'); } catch (e) { }
            S.busy = false; S.last = { win, ran: !!ran, rounds: round };
            res({ win, ran: !!ran, ours, theirs, rounds: round });
            if (c2) { c2.remove(); ink('out', 480); }
          }, { once: true }), 350);
        }, ran ? 50 : 900);
      }
      ov.querySelector('#sb-run').addEventListener('click', e => { e.stopPropagation(); if (done) return; for (const s of ours) s.men *= 0.85; fell(ours); hud(); finish(false, true); });
      const setCmd = k => { CMD = CMD === k ? '' : k; ov.querySelector('#sb-charge').classList.toggle('on', CMD === 'charge'); ov.querySelector('#sb-volley').classList.toggle('on', CMD === 'volley'); targets(); const hf = figs.find(f => f.hero && !f.dead); if (hf) hf.atk = performance.now() + 480; };
      ov.querySelector('#sb-charge').addEventListener('click', e => { e.stopPropagation(); if (!done) setCmd('charge'); });
      ov.querySelector('#sb-volley').addEventListener('click', e => { e.stopPropagation(); if (!done) setCmd('volley'); });
      if (cover) { cover.remove(); if (!reduce) ink('out', 520); }
    });
  }
  /* 받는 전투: 해전 빼고 전부(안드로이드판은 2D 만) */
  function on(opt) { return !!(opt && !opt.naval && Array.isArray(opt.ours) && Array.isArray(opt.theirs) && document.getElementById('battle') && !(window.G && G.settings && G.settings.sideBattleOff)); }
  window.SideBattle1209 = { version: 2, on, run, ink, L, state: S };
})();
