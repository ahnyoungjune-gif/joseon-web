/* ==== mgrhythm1208.js (12/08 설계2b → 설계7 연결): 공연 리듬게임(K-POP·공연) + 사물놀이 대결 미니게임 (18개 언어)
   - window.MGRhythm1208 = { ready(kind) → Promise<bool>, play(s, o) → Promise<0~1 | null> }   kind = 'kpop' | 'pungmul'
     s = Minigame1207 세션(창은 이미 열림, s.body 에 그린다, s.onAbort 로 건너뛰기 → null), o = { kind, grade:0~3, seconds, label }
   - window.Pungmul1208 = { round(s, 판번호) → 0~1 | null, last }   (play 가 3판을 이어서 부른다 — 설계7 연결용)
   - ready 는 그 종목 그림이 모두 불러와질 때만 true (하나라도 없으면 false → 호출 쪽이 옛 순서 맞추기로 떨어뜨림).
   - 그림(직접 그리지 않음, 이름 고정): web/img/mg1208/ 의 .webp 먼저, 없으면 .png.
     공연 st_bg · st_dancer_0~3 · st_crowd_0/1 / 사물놀이 pm_bg · pm_me_0/1 · pm_foe_0/1 · pm_ribbon · nt_buk · nt_janggu · nt_kkwaeng · nt_jing
   - 리듬: 내려오는 노트 → 판정선, 퍼펙트·굿·미스 + 콤보. 점수 = (퍼펙트1·굿0.5·미스0)/노트수 → 콤보 가산 약간.
     노트 표는 BPM 에서 자동 생성. 공연 음악 = snd/bgm_t10.mp3(박자 약 123 BPM, 12/08 측정 123.05 — 사용자 Suno 곡 JS m10 alt) — 위상은 음악 시작 시각에 맞춘 근사.
     사물놀이 악기 소리는 WebAudio 합성(북=둥·장구=덩쿵덕·꽹과리=갠지갱·징=징), 상모돌리기=마우스 원 그리기/←→ 회전으로 가산점.
   - 키 D F J K(+화살표) · 터치 지원. 소리는 게임 볼륨(없으면 작게)을 따르며, 시험은 소리 0 으로 함.
   - 수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇). 저장 키 없음. */
(function () {
  'use strict';
  if (window.MGRhythm1208) return;
  /* ---- 상수 ---- */
  const IMG_DIR = 'img/mg1208/';
  const W = 640, H = 360;                       // 그리는 판 크기(창에 맞춰 늘림)
  const LANES = 4, KEYS = [['d', 'arrowleft'], ['f', 'arrowdown'], ['j', 'arrowup'], ['k', 'arrowright']];
  const HIT_Y = 0.82, SPAWN_Y = -0.05;
  const WIN_PERFECT = 0.075, WIN_GOOD = 0.16;   // 판정 창(초)
  const COMBO_BONUS = 0.08, CHEER_COMBO = 10;
  const BPM_KPOP = 123, BPM_PUNGMUL = 96, MUSIC = 'snd/bgm_t10.mp3'   /* 12/08 사용자 Suno 곡(임시, JS m10 alt)으로 교체 — 123.05 BPM 측정 */, CROWD_SFX = 'snd/sfx_crowd.mp3';
  const DEFAULT_SEC = 20, LEAD_SEC = 2.2;       // 첫 노트까지 여유
  const FALL_SEC = [2.2, 1.9, 1.6, 1.35];       // 등급별 낙하 시간
  const SKIP_P = [0.5, 0.3, 0.12, 0.0];         // 등급별 쉬는 박(빈 박 확률)
  const EIGHTH_P = [0, 0.15, 0.35, 0.55];       // 등급별 8분음표 추가 확률
  const FOE_ACC = [0.45, 0.6, 0.75, 0.88];      // 상대 풍물패 등급별 정확도
  const ROUNDS = 3, SANGMO_SEC = 3, SANGMO_MAX_BONUS = 0.1, SANGMO_REV_FULL = 4;
  const VOL = 0.25;
  const NEEDED = {
    kpop: ['st_bg', 'st_dancer_0', 'st_dancer_1', 'st_dancer_2', 'st_dancer_3', 'st_crowd_0', 'st_crowd_1'],
    pungmul: ['pm_bg', 'pm_me_0', 'pm_me_1', 'pm_foe_0', 'pm_foe_1', 'pm_ribbon', 'nt_buk', 'nt_janggu', 'nt_kkwaeng', 'nt_jing']
  };
  /* ---- 글: 18개 언어 ---- */
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TXT = {
    perfect: ['퍼펙트', 'Perfect', 'パーフェクト', '完美', '完美', 'Perfecto', 'Perfeito', 'Perfekt', 'Parfait', 'Идеально', 'Hoàn hảo', 'Sempurna', 'Mükemmel', 'Perfekcyjnie', 'Perfetto', 'Ідеально', 'ยอดเยี่ยม', 'مثالي'],
    good: ['굿', 'Good', 'グッド', '不错', '不錯', 'Bien', 'Bom', 'Gut', 'Bien', 'Хорошо', 'Tốt', 'Bagus', 'İyi', 'Dobrze', 'Bene', 'Добре', 'ดี', 'جيد'],
    miss: ['미스', 'Miss', 'ミス', '失误', '失誤', 'Fallo', 'Erro', 'Daneben', 'Raté', 'Мимо', 'Trượt', 'Meleset', 'Iska', 'Pudło', 'Mancato', 'Мимо', 'พลาด', 'أخطأت'],
    combo: ['콤보', 'Combo', 'コンボ', '连击', '連擊', 'Combo', 'Combo', 'Combo', 'Combo', 'Комбо', 'Combo', 'Kombo', 'Kombo', 'Kombo', 'Combo', 'Комбо', 'คอมโบ', 'كومبو'],
    hint: ['D·F·J·K 또는 화살표 키, 터치도 돼요', 'D·F·J·K or arrow keys; touch works too', 'D·F·J·K か矢印キー、タッチも可', 'D·F·J·K 或方向键，也可触摸', 'D·F·J·K 或方向鍵，也可觸控', 'D·F·J·K o flechas; también táctil', 'D·F·J·K ou setas; toque também', 'D·F·J·K oder Pfeiltasten; Touch geht auch', 'D·F·J·K ou flèches ; tactile aussi', 'D·F·J·K или стрелки; можно касанием', 'D·F·J·K hoặc phím mũi tên; cảm ứng cũng được', 'D·F·J·K atau tombol panah; sentuh juga bisa', 'D·F·J·K veya ok tuşları; dokunmatik de olur', 'D·F·J·K lub strzałki; dotyk też działa', 'D·F·J·K o frecce; anche touch', 'D·F·J·K або стрілки; можна торкатись', 'D·F·J·K หรือปุ่มลูกศร แตะหน้าจอได้', 'D·F·J·K أو الأسهم؛ واللمس مدعوم'],
    foe: ['상대 차례', 'Their turn', '相手の番', '对方回合', '對方回合', 'Turno rival', 'Vez do rival', 'Gegner dran', 'Tour adverse', 'Ход соперника', 'Lượt đối thủ', 'Giliran lawan', 'Rakip sırası', 'Tura rywala', 'Turno avversario', 'Хід суперника', 'ตาคู่แข่ง', 'دور الخصم'],
    you: ['내 차례', 'Your turn', '自分の番', '我方回合', '我方回合', 'Tu turno', 'Sua vez', 'Du bist dran', 'À toi', 'Твой ход', 'Lượt bạn', 'Giliranmu', 'Sıra sende', 'Twoja tura', 'Tocca a te', 'Твій хід', 'ตาคุณ', 'دورك'],
    spin: ['상모를 돌려라! (마우스로 원 그리기 · ←→)', 'Spin the sangmo! (draw circles · ←→)', '象帽を回せ!(円を描く・←→)', '转动象帽!(画圈·←→)', '轉動象帽!(畫圈·←→)', '¡Gira el sangmo! (círculos · ←→)', 'Gire o sangmo! (círculos · ←→)', 'Dreh den Sangmo! (Kreise · ←→)', 'Fais tourner le sangmo ! (cercles · ←→)', 'Крути санмо! (круги · ←→)', 'Xoay sangmo! (vẽ vòng · ←→)', 'Putar sangmo! (lingkaran · ←→)', "Sangmo'yu çevir! (daireler · ←→)", 'Kręć sangmo! (kółka · ←→)', 'Gira il sangmo! (cerchi · ←→)', 'Крути сангмо! (кола · ←→)', 'หมุนซังโม! (วาดวงกลม · ←→)', 'أدر السانغمو! (ارسم دوائر · ←→)'],
    round: ['판 {n}', 'Round {n}', '第{n}局', '第{n}局', '第{n}局', 'Ronda {n}', 'Rodada {n}', 'Runde {n}', 'Manche {n}', 'Раунд {n}', 'Hiệp {n}', 'Ronde {n}', 'Tur {n}', 'Runda {n}', 'Round {n}', 'Раунд {n}', 'รอบ {n}', 'الجولة {n}'],
    block: ['막기 (B)', 'Block (B)', '防ぐ (B)', '格挡 (B)', '格擋 (B)', 'Bloquear (B)', 'Bloquear (B)', 'Abwehren (B)', 'Parer (B)', 'Блок (B)', 'Chặn (B)', 'Tangkis (B)', 'Engelle (B)', 'Zablokuj (B)', 'Para (B)', 'Блок (B)', 'กัน (B)', 'صدّ (B)'],
    blocked: ['막았다!', 'Blocked!', '防いだ!', '挡住了!', '擋住了!', '¡Bloqueado!', 'Bloqueado!', 'Abgewehrt!', 'Paré !', 'Отбито!', 'Đã chặn!', 'Tertangkis!', 'Engellendi!', 'Zablokowane!', 'Parato!', 'Відбито!', 'กันได้!', 'تم الصد!'],
    warnBird: ['새가 날아온다!', 'A bird is coming!', '鳥が飛んでくる!', '有鸟飞来!', '有鳥飛來!', '¡Viene un pájaro!', 'Vem um pássaro!', 'Ein Vogel kommt!', 'Un oiseau arrive !', 'Летит птица!', 'Chim bay tới!', 'Burung datang!', 'Kuş geliyor!', 'Leci ptak!', 'Arriva un uccello!', 'Летить птах!', 'นกบินมา!', 'طائر قادم!'],
    warnPepper: ['후춧가루!', 'Pepper!', '胡椒だ!', '胡椒粉!', '胡椒粉!', '¡Pimienta!', 'Pimenta!', 'Pfeffer!', 'Du poivre !', 'Перец!', 'Hạt tiêu!', 'Lada!', 'Biber!', 'Pieprz!', 'Pepe!', 'Перець!', 'พริกไทย!', 'فلفل!'],
    sneeze: ['에취!', 'Achoo!', 'ハクション!', '阿嚏!', '阿嚏!', '¡Achís!', 'Atchim!', 'Hatschi!', 'Atchoum !', 'Апчхи!', 'Hắt xì!', 'Hatsyi!', 'Hapşu!', 'Apsik!', 'Eccì!', 'Апчхи!', 'ฮัดชิ่ว!', 'عطس!'],
    jam: ['방해! (Space)', 'Jam them! (Space)', '邪魔! (Space)', '干扰! (Space)', '干擾! (Space)', '¡Molestar! (Space)', 'Atrapalhar! (Space)', 'Stören! (Space)', 'Gêner ! (Space)', 'Помеха! (Space)', 'Quấy rối! (Space)', 'Ganggu! (Space)', 'Engelle! (Space)', 'Przeszkodź! (Space)', 'Disturba! (Space)', 'Завада! (Space)', 'กวน! (Space)', 'تشويش! (Space)'],
    jamHit: ['방해 성공!', 'Got them!', '妨害成功!', '干扰成功!', '干擾成功!', '¡Funcionó!', 'Funcionou!', 'Treffer!', 'Réussi !', 'Удалось!', 'Thành công!', 'Berhasil!', 'Başardın!', 'Udało się!', 'Riuscito!', 'Вдалося!', 'สำเร็จ!', 'نجح!'],
    jamBlocked: ['상대가 막았다', 'They blocked it', '相手に防がれた', '对方挡住了', '對方擋住了', 'Lo bloquearon', 'Eles bloquearam', 'Abgewehrt', 'Ils ont paré', 'Соперник отбил', 'Đối thủ chặn', 'Dihalau lawan', 'Rakip engelledi', 'Rywal zablokował', 'Hanno parato', 'Суперник відбив', 'ฝ่ายตรงข้ามกัน', 'صدّ الخصم'],
    gauge: ['방해 게이지', 'Jam gauge', '妨害ゲージ', '干扰条', '干擾條', 'Medidor', 'Medidor', 'Störleiste', 'Jauge', 'Шкала помех', 'Thanh quấy rối', 'Meteran', 'Engel ölçeği', 'Pasek', 'Barra', 'Шкала завад', 'มาตรกวน', 'مقياس التشويش'],
    i0: ['북', 'Buk', '太鼓', '鼓', '鼓', 'Buk', 'Buk', 'Buk', 'Buk', 'Бук', 'Buk', 'Buk', 'Buk', 'Buk', 'Buk', 'Бук', 'บุก', 'بوك'],
    i1: ['장구', 'Janggu', '杖鼓', '杖鼓', '杖鼓', 'Janggu', 'Janggu', 'Janggu', 'Janggu', 'Чангу', 'Janggu', 'Janggu', 'Janggu', 'Janggu', 'Janggu', 'Чангу', 'ชังกู', 'جانغو'],
    i2: ['꽹과리', 'Kkwaenggwari', '鉦', '小锣', '小鑼', 'Kkwaenggwari', 'Kkwaenggwari', 'Kkwaenggwari', 'Kkwaenggwari', 'Кквэнгвари', 'Kkwaenggwari', 'Kkwaenggwari', 'Kkwaenggwari', 'Kkwaenggwari', 'Kkwaenggwari', 'Кквенвари', 'ก้วงกวารี', 'كوانغواري'],
    i3: ['징', 'Jing', '銅鑼', '大锣', '大鑼', 'Jing', 'Jing', 'Jing', 'Jing', 'Чин', 'Jing', 'Jing', 'Jing', 'Jing', 'Jing', 'Чин', 'ชิง', 'جينغ']
  };
  for (const k of ['jam', 'block']) TXT[k] = TXT[k].map(x => x.replace(/ ?\((Space|B)\)/, ' · $1'));   // 12/08 사용자: 단추 글에 괄호 없이 「방해 · Space」
  const LG = ((window.LANG || document.documentElement.lang || 'ko') + '').replace('_', '-');
  const LI = Math.max(0, LANGS.indexOf(LG) >= 0 ? LANGS.indexOf(LG) : LANGS.indexOf(LG.split('-')[0]));
  const tx = (k, n) => String((TXT[k] && (TXT[k][LI] || TXT[k][1])) || k).replace('{n}', n == null ? '' : n);

  /* ---- 그림 불러오기: .webp → .png ---- */
  const cache = {};
  function loadImg(name) {
    if (cache[name]) return cache[name];
    const tryLoad = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
    // 설계7 의 「있는 그림 목록」(mgart1208.js, MGART1208.files)이 있으면 목록에 있는 파일만 불러온다(없는 파일 요청으로 콘솔 404 가 나지 않게)
    const A = window.MGART1208 && window.MGART1208.files;
    if (A && typeof A === 'object') { cache[name] = A[name] ? tryLoad(IMG_DIR + A[name]) : Promise.resolve(null); return cache[name]; }
    cache[name] = tryLoad(IMG_DIR + name + '.webp').then(im => im || tryLoad(IMG_DIR + name + '.png'));
    return cache[name];
  }
  async function ready(kind) {
    const list = NEEDED[kind]; if (!list) return false;
    try { const r = await Promise.all(list.map(loadImg)); return r.every(Boolean); } catch (e) { return false; }
  }
  async function images(kind) { const o = {}; await Promise.all(NEEDED[kind].map(async n => { o[n] = await loadImg(n); })); return o; }

  /* ---- 소리 ---- */
  let AC = null;
  function ac() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; }
  function drum(i, v, delay) {   // 악기별 합성음 — 0 북(둥) 1 장구(덩) 2 꽹과리(쨍) 3 징(웅) · v 소리 크기(기본 1) · delay 초 뒤에 울림 · i<0 = 둔탁한 틀림 소리
    if (window.AUD && AUD.on === false) return;
    const c = ac(); if (!c) return; v = v == null ? 1 : v; const t = c.currentTime + (delay || 0), M = c.createGain(); M.gain.value = VOL * v; M.connect(c.destination);
    const env = (g, a0, len) => { g.gain.setValueAtTime(a0, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); };
    const osc = (type, f0, f1, len, a0) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + len); env(g, a0, len); o.connect(g); g.connect(M); o.start(t); o.stop(t + len + 0.05); };
    const noise = (len, a0, hp) => { const n = Math.max(1, Math.floor(c.sampleRate * len)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / n); const s0 = c.createBufferSource(); s0.buffer = b; const f = c.createBiquadFilter(); f.type = hp ? 'highpass' : 'lowpass'; f.frequency.value = hp || 600; const g = c.createGain(); g.gain.value = a0; s0.connect(f); f.connect(g); g.connect(M); s0.start(t); };
    if (i === 0) { osc('sine', 120, 55, 0.32, 1.3); noise(0.05, 0.5, 0); }                                  // 북: 둥
    else if (i === 1) { osc('triangle', 230, 150, 0.22, 1.0); osc('sine', 340, 300, 0.1, 0.35); noise(0.03, 0.4, 1500); }   // 장구: 덩
    else if (i === 2) { osc('square', 1320, 1300, 0.2, 0.28); osc('square', 1870, 1850, 0.16, 0.22); osc('sine', 2650, 2600, 0.12, 0.18); noise(0.04, 0.3, 4000); }   // 꽹과리: 쨍
    else if (i === 3) { osc('sine', 170, 160, 1.5, 1.1); osc('sine', 255, 245, 1.0, 0.45); osc('sine', 410, 400, 0.6, 0.2); }   // 징: 웅~
    else { osc('sine', 70, 45, 0.1, 0.9); noise(0.06, 0.45, 0); }                                          // 틀림: 둔탁한 소리
  }
  function mkAudio(src, vol) { try { const a = new Audio(src); a.volume = vol; return a; } catch (e) { return null; } }

  /* ---- 노트 표: BPM → 박 격자 ---- */
  function makeNotes(bpm, seconds, grade, lanes, rnd) {
    const beat = 60 / bpm, notes = []; let t = LEAD_SEC, last = -1;
    while (t < seconds - 0.6) {
      if (rnd() >= SKIP_P[grade]) { let l = Math.floor(rnd() * lanes); if (l === last && rnd() < 0.5) l = (l + 1) % lanes; notes.push({ t, lane: l, hit: 0 }); last = l; }
      if (rnd() < EIGHTH_P[grade]) { notes.push({ t: t + beat / 2, lane: Math.floor(rnd() * lanes), hit: 0 }); }
      t += beat;
    }
    return notes;
  }
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };

  /* ---- 공통 판 만들기 ---- */
  function makeStage(s) {
    const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:100%;max-width:' + W + 'px;margin:0 auto;user-select:none;touch-action:none'; if (/^ar/.test(LG)) wrap.dir = 'rtl';
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'display:block;margin:0 auto;width:auto;height:auto;max-width:100%;max-height:calc(100vh - 150px);background:#1a1410;border-radius:6px';
    const hint = document.createElement('div'); hint.style.cssText = 'text-align:center;font-size:13px;opacity:.8;margin-top:4px'; if (/^ar/.test(LG)) hint.dir = 'rtl'; hint.textContent = tx('hint'); hint.className = 'mg-ins';
    wrap.appendChild(cv); s.body.appendChild(wrap); s.body.appendChild(hint);
    return { wrap, cv, g: cv.getContext('2d'), hint };
  }
  function drawImg(g, im, x, y, w, h) { if (im) g.drawImage(im, x, y, w, h); }
  const laneX = i => W * (0.2 + i * 0.2);

  /* ---- 공통: 한 판 노트 진행 (플레이어 직접 치기). cfg: bpm, seconds, grade, lanes, draw(g,t,st), onHit(lane,judge), music ---- */
  function runNotes(s, st, cfg) {
    return new Promise(resolve => {
      const rnd = mulberry((cfg.seed || 1) >>> 0), notes = cfg.notesOverride ? cfg.notesOverride.map(x => ({ t: x.t, lane: x.lane, hit: 0 })) : makeNotes(cfg.bpm, cfg.seconds, cfg.grade, cfg.lanes, rnd), fall = cfg.fall || FALL_SEC[cfg.grade];
      const st0 = { perfect: 0, good: 0, miss: 0, combo: 0, maxCombo: 0, flash: [0, 0, 0, 0], judge: '', judgeT: -9 };
      let raf = 0, t0 = performance.now(), done = false, music = null;
      if (cfg.music) { music = mkAudio(cfg.music, VOL); try { music && music.play && music.play().catch(() => {}); } catch (e) { /* 자동재생 막힘 */ } }
      const now = () => (performance.now() - t0) / 1000; if (window.MGRhythm1208) window.MGRhythm1208._dbg = { notes, now };
      const WM = cfg.winMul > 0 ? cfg.winMul : 1, WG = WIN_GOOD * WM, WP = WIN_PERFECT * WM;   // 12/08 설계9: 능력치·테크 보정(판정 폭 배율)
      function finish(ok) {
        if (done) return; done = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey, true); st.cv.removeEventListener('pointerdown', onPtr); st.cv.removeEventListener('wheel', onWheel); st.cv.removeEventListener('contextmenu', onCtx);
        try { music && music.pause(); } catch (e) { /* 무시 */ } offAbort();
        const n = Math.max(1, notes.length), base = cfg.soft ? 0.25 + 0.75 * (st0.perfect + 0.7 * st0.good) / n : (st0.perfect + 0.5 * st0.good) / n, sc = Math.max(0, Math.min(1, base * (1 - COMBO_BONUS) + COMBO_BONUS * Math.min(1, st0.maxCombo / n)));
        resolve(ok ? { score: sc, st: st0, notes: notes.length } : null);
      }
      const offAbort = s.onAbort(() => finish(false));
      function judge(lane) {
        const t = now(); let best = null;
        for (const n of notes) if (!n.hit && n.lane === lane) { const d = Math.abs(n.t - t); if (d <= WG && (!best || d < Math.abs(best.t - t))) best = n; }
        st0.flash[lane] = 0.15;
        if (cfg.onTap) cfg.onTap(lane);
        if (!best) { if (cfg.onWhiff) cfg.onWhiff(lane); return; }
        const d = Math.abs(best.t - t); best.hit = d <= WP ? 2 : 1;
        if (best.hit === 2) st0.perfect++; else st0.good++;
        st0.combo++; st0.maxCombo = Math.max(st0.maxCombo, st0.combo); st0.judge = best.hit === 2 ? 'perfect' : 'good'; st0.judgeT = t;
        if (cfg.onHit) cfg.onHit(lane, st0.judge, st0);
      }
      const MKEYS = { a: 0, d: 1, w: 2, s: 3 };   // 사물놀이(마우스 판) 키보드 대체 — 칸 순서 = 입력 순서: 1 왼클릭·A 꽹과리 · 2 오른클릭·D 장구 · 3 휠↑·W 북 · 4 휠↓·S 징
      const onKey = e => { const k = (e.key || '').toLowerCase(); if (cfg.mouse) { const ml = MKEYS[k]; if (ml != null && !e.repeat) { e.preventDefault(); e.stopPropagation(); judge(ml); } return; } const li = KEYS.findIndex(a => a.indexOf(k) >= 0); if (li >= 0 && li < cfg.lanes) { e.preventDefault(); e.stopPropagation(); judge(li); } };
      let wheelAt = 0; const onWheel = e => { e.preventDefault(); e.stopPropagation(); const nw = performance.now(); if (!cfg.mouse || nw - wheelAt < 90 || Math.abs(e.deltaY) < 1) return; wheelAt = nw; judge(e.deltaY < 0 ? 2 : 3); };
      const onCtx = e => { e.preventDefault(); };
      const onPtr = e => { if (cfg.mouse && e.pointerType === 'mouse') { if (e.button === 0) judge(0); else if (e.button === 2) judge(1); e.preventDefault(); return; } const r = st.cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; judge(Math.max(0, Math.min(cfg.lanes - 1, Math.floor(x * cfg.lanes)))); };
      document.addEventListener('keydown', onKey, true); st.cv.addEventListener('pointerdown', onPtr); st.cv.addEventListener('wheel', onWheel, { passive: false }); st.cv.addEventListener('contextmenu', onCtx);
      function frame() {
        if (done) return; const t = now(), g = st.g; if (cfg.tick) cfg.tick(t);
        for (const n of notes) if (!n.hit && t - n.t > WG) { n.hit = -1; st0.miss++; st0.combo = 0; st0.judge = 'miss'; st0.judgeT = t; }
        for (let i = 0; i < 4; i++) st0.flash[i] = Math.max(0, st0.flash[i] - 1 / 60);
        cfg.draw(g, t, st0, notes, fall);
        if (t > cfg.seconds + 0.4) { finish(true); return; }
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
    });
  }
  function drawNotes(g, t, notes, fall, lanes, shape, icons, labFn) {
    const hy = H * HIT_Y;
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.08, hy); g.lineTo(W * 0.92, hy); g.stroke();
    for (const n of notes) {
      if (n.hit > 0) continue; const p = 1 - (n.t - t) / fall; if (p < 0 || p > 1.15) continue;
      const y = H * SPAWN_Y + (hy - H * SPAWN_Y) * p, x = lanes === 4 ? laneX(n.lane) : W * (0.2 + n.lane * 0.2);
      if (icons && icons[n.lane]) g.drawImage(icons[n.lane], x - 24, y - 24, 48, 48);
      else { g.fillStyle = ['#ff5d73', '#ffd166', '#06d6a0', '#4cc9f0'][n.lane]; g.beginPath(); g.arc(x, y, 18, 0, 6.2832); g.fill(); }
      if (shape === 'arrow' && !(icons && icons[n.lane])) { g.fillStyle = '#fff'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText(['←', '↓', '↑', '→'][n.lane], x, y + 6); }
    }
    for (let i = 0; i < lanes; i++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.font = '12px sans-serif'; g.textAlign = 'center'; if (labFn) labFn(g, i, laneX(i), hy + 14); else g.fillText('DFJK'[i], laneX(i), hy + 22); }
  }
  function drawHud(g, st0, t, label) {
    g.save(); g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 5; g.shadowOffsetY = 1; g.fillStyle = 'rgba(20,12,4,.5)'; g.fillRect(0, 0, W, 32); /* 12/08 설계7: 밝은 그림 위 글 읽히게 그림자 */
g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.textAlign = 'left';
    if (label) g.fillText(label, 10, 22);
    g.textAlign = 'right'; g.fillText(tx('combo') + ' ' + st0.combo, W - 10, 22);
    if (t - st0.judgeT < 0.45 && st0.judge) { g.textAlign = 'center'; g.font = 'bold 26px sans-serif'; g.fillStyle = st0.judge === 'perfect' ? '#ffd166' : st0.judge === 'good' ? '#7bdff2' : '#ef476f'; g.fillText(tx(st0.judge), W / 2, H * 0.62); }
    g.restore();
  }

  /* ---- K-POP·공연 리듬게임 ---- */
  async function playKpop(s, o) {
    // 12/08 설계9: 번갈아 공연(내 차례 seconds → 상대 차례 foeSeconds). 내 차례엔 경쟁자가 새(화살표 가림)·후춧가루(재채기로 한 박자 놓침)로 방해 — 경고 뒤 Space/단추로 막음.
    // 상대 차례엔 내가 방해 게이지(내 콤보)로 방해. 매력·화술(o.resist)이 높으면 방해가 덜 온다. 돌려주는 점수 = 내 점수 90% + (1 − 상대 점수) 10%.
    const im = await images('kpop'), st = makeStage(s), beat = 60 / BPM_KPOP, grade = Math.max(0, Math.min(3, o.grade | 0)), seconds = +o.seconds > 6 ? +o.seconds : DEFAULT_SEC;
    const foeSeconds = +o.foeSeconds > 3 ? +o.foeSeconds : seconds, resist = Math.max(0, Math.min(0.8, +o.resist || 0)), rr = mulberry((Date.now() & 0xffff) + 99);
    let cheer = 0, curT = 0, curSt0 = null, aborted = false, blockMsgT = -9, sneezeT = -9;
    const offAb = s.onAbort(() => { aborted = true; });
    const WARN = 1.0, BIRD_SEC = 2.2, nEv = o.noJam ? 0 : Math.max(1, Math.round(4 * (1 - resist)));
    const evs = []; for (let i = 0; i < nEv; i++) evs.push({ t: LEAD_SEC + 2.5 + (seconds - LEAD_SEC - 7) * (i + 0.5 + (rr() - 0.5) * 0.4) / nEv, kind: rr() < 0.5 ? 'bird' : 'pepper', st: 0 });
    const tryBlock = () => { for (const ev of evs) if (ev.st === 1 || (ev.st === 2 && curT - ev.t < 0.25)) { ev.st = 3; blockMsgT = curT; break; } };
    const onBlockKey = e => { if (e.key === 'b' || e.key === 'B') { e.preventDefault(); e.stopPropagation(); tryBlock(); } };
    const onBlockPtr = e => { const rc = st.cv.getBoundingClientRect(), x = (e.clientX - rc.left) / rc.width, y = (e.clientY - rc.top) / rc.height; if (x > 0.78 && y < 0.15) tryBlock(); };
    document.addEventListener('keydown', onBlockKey, true); st.cv.addEventListener('pointerdown', onBlockPtr);
    const offT = window.MGTouch ? MGTouch.show(['block', 'jam']) : () => {};   // 12/08 휴대폰 단추(설계7 mgtouch1208): 막기 B · 방해 Space
    const stage = (g, t, st0) => { cheer = Math.max(0, cheer - 1 / 60);
      drawImg(g, im.st_bg, 0, 0, W, H); if (!im.st_bg) { g.fillStyle = '#251b2e'; g.fillRect(0, 0, W, H); }
      const f = Math.floor(Math.max(0, t) / beat) % 4, d = im['st_dancer_' + f]; drawImg(g, d, W * 0.5 - 60, H * 0.12, 120, 180);
      const c = (cheer > 0 || (st0 && st0.combo >= CHEER_COMBO)) ? im.st_crowd_1 : im.st_crowd_0; drawImg(g, c, 0, H - 85, W, 85); };
    const label = (g, txt, x, y, col, size) => { g.save(); g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 5; g.fillStyle = col || '#fff'; g.font = 'bold ' + (size || 18) + 'px sans-serif'; g.textAlign = 'center'; g.fillText(txt, x, y); g.restore(); };
    const cfg = {
      bpm: BPM_KPOP, seconds, grade, lanes: LANES, music: MUSIC, winMul: Math.max(0.7, Math.min(1.6, +o.widen || 1)), seed: (Date.now() & 0xffff) + 7,
      onHit: (l, j, st0) => { if (st0.combo > 0 && st0.combo % CHEER_COMBO === 0) { cheer = 1.2; const a = mkAudio(CROWD_SFX, VOL); try { a && a.play && a.play().catch(() => {}); } catch (e) { /* 무시 */ } } },
      draw: (g, t, st0, notes, fall) => {
        curT = t; curSt0 = st0; stage(g, t, st0);
        for (const ev of evs) {   // 방해 진행: 0 대기 → 1 경고(발동 1초 전) → 2 발동 → 4 끝 (3 = 막음)
          if (ev.st === 0 && t >= ev.t - WARN) ev.st = 1;
          if (ev.st === 1 && t >= ev.t) { ev.st = 2; if (ev.kind === 'pepper') { sneezeT = t; for (const n of notes) if (!n.hit && n.t >= ev.t - 0.05 && n.t <= ev.t + beat) { n.hit = -1; st0.miss++; st0.combo = 0; st0.judge = 'miss'; st0.judgeT = t; } } }
          if (ev.st === 2 && ev.kind === 'bird' && t > ev.t + BIRD_SEC) ev.st = 4; if (ev.st === 2 && ev.kind === 'pepper' && t > ev.t + 1.2) ev.st = 4;
        }
        drawNotes(g, t, notes, fall, LANES, 'arrow', null);
        for (const ev of evs) {
          if (ev.st === 2 && ev.kind === 'bird') { const k = (t - ev.t) / BIRD_SEC; g.save(); g.fillStyle = 'rgba(20,12,30,.55)'; g.fillRect(W * 0.1, H * 0.1, W * 0.8, H * 0.8); g.font = '54px sans-serif'; g.textAlign = 'center'; g.fillText('\uD83D\uDC26', W * (1.1 - 1.2 * k), H * 0.35); g.fillText('\uD83D\uDC26', W * (1.3 - 1.2 * k), H * 0.6); g.restore(); }
          if (ev.st === 1) label(g, (ev.kind === 'bird' ? '\uD83D\uDC26 ' + tx('warnBird') : '\uD83C\uDF36\uFE0F ' + tx('warnPepper')) + '  (' + (ev.t - t).toFixed(1) + ')', W / 2, H * 0.1, '#ffd24a', 20);
        }
        if (t - sneezeT < 0.9) label(g, tx('sneeze'), W / 2, H * 0.45, '#ff8a6a', 40);
        if (t - blockMsgT < 1.0) label(g, tx('blocked'), W / 2, H * 0.3, '#7dff9a', 32);
        g.save(); g.fillStyle = 'rgba(90,40,20,.8)'; g.fillRect(W * 0.78, 6, W * 0.21, 30); g.restore(); label(g, tx('block'), W * 0.885, 27, '#fff', 14);
        drawHud(g, st0, t, o.label || '');
      }
    };
    const r = await runNotes(s, st, cfg); document.removeEventListener('keydown', onBlockKey, true); st.cv.removeEventListener('pointerdown', onBlockPtr);
    let hits = 0;
    if (r && !aborted && !(s.aborted && s.aborted())) {   // 상대 차례
      let gauge = Math.min(1, (r.st.maxCombo || 0) / Math.max(8, r.notes * 0.35));
      hits = await new Promise(res => {
        let done = false, raf = 0, hitN = 0, msg = '', msgT = -9; const t0 = performance.now(), off = s.onAbort(() => { done = true; cancelAnimationFrame(raf); res(0); });
        const nowT = () => (performance.now() - t0) / 1000, shield = t => t >= 3 && ((t - 3) % 5) < 1.3;
        const press = () => { if (done || gauge < 0.34) return; gauge -= 0.34; const t = nowT(); if (shield(t)) { msg = tx('jamBlocked'); } else { hitN++; msg = tx('jamHit'); try { if (window.MGAngry) MGAngry.sound('m'); } catch (e) {} } msgT = t; };
        const onK = e => { if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); e.stopPropagation(); press(); } }, onP = e => { press(); };
        document.addEventListener('keydown', onK, true); st.cv.addEventListener('pointerdown', onP);
        (function fr() {
          if (done) return; const t = nowT(), g = st.g; stage(g, t, null);
          label(g, tx('foe'), W / 2, 26, '#ffd24a', 20);
          g.save(); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(W * 0.2, H * 0.9 - 6, W * 0.6, 14); g.fillStyle = gauge >= 0.34 ? '#7dff9a' : '#9aa'; g.fillRect(W * 0.2, H * 0.9 - 6, W * 0.6 * gauge, 14); g.restore();
          label(g, tx('gauge') + ' · ' + tx('jam'), W / 2, H * 0.9 - 12, '#fff', 14);
          if (shield(t)) label(g, '\uD83D\uDEE1\uFE0F', W * 0.5, H * 0.1, '#fff', 34);
          if (t - msgT < 1.0) label(g, msg, W / 2, H * 0.4, '#ffe08a', 30);
          if (t > foeSeconds) { done = true; off(); document.removeEventListener('keydown', onK, true); st.cv.removeEventListener('pointerdown', onP); res(hitN); return; } raf = requestAnimationFrame(fr);
        })();
      });
    }
    offAb(); if (st.wrap.parentNode) st.wrap.parentNode.removeChild(st.wrap); if (st.hint.parentNode) st.hint.parentNode.removeChild(st.hint);
    if (!r || aborted) { try { offT(); } catch (e) { } return null; }
    const foe = Math.max(0, Math.min(1, FOE_ACC[grade] + (rr() - 0.5) * 0.12 - 0.12 * hits));
    const fin = Math.max(0, Math.min(1, r.score * 0.9 + 0.1 * (1 - foe))); window.MGRhythm1208 && (window.MGRhythm1208.lastKpop = { won: r.score >= foe, my: r.score, foe, hits });   // 12/08 승패(§7): 내 점수가 상대 이상이면 이김
    try { offT(); } catch (e) { }
    return fin;
  }

  /* ---- 사물놀이: 한 판 = 상대 차례(자동) → 내 차례(직접) → 상모돌리기 ---- */
  // 12/08 사용자(너무 어려워): 마우스 왼쪽=꽹과리 · 오른쪽=장구 · 휠 위=북 · 휠 아래=징(키 A D W S, 휴대폰은 네 칸). 판정 ±0.18초, 노트는 장단(8분 8칸 한 마디)에서 뽑고 판마다 느리게→조금씩 빠르게.
  const INST_OF = [2, 1, 0, 3], LANE_OF = [2, 1, 0, 3];   // 칸(왼→오) = 꽹과리·장구·북·징 (입력 순서). 악기 번호: 0 북 1 장구 2 꽹과리 3 징
  const PM_BPM = [80, 88, 96], PM_SEC = 16, PM_PAT = [[0, -1, 2, -1, 1, -1, 2, -1], [0, -1, 2, 2, 1, -1, 2, -1], [0, 2, -1, 2, 1, -1, 3, 2]];   // 칸 = 악기 번호(0 북 1 장구 2 꽹과리 3 징), -1 쉼
  function pmNotes(n, seconds) {
    const bpm = PM_BPM[Math.min(2, n - 1)], beat = 60 / bpm, pat = PM_PAT[Math.min(2, n - 1)], out = [];
    for (let m = 0; ; m++) for (let k = 0; k < 8; k++) { const t = LEAD_SEC + (m * 8 + k) * beat / 2; if (t > seconds - 0.8) return { notes: out, bpm, beat }; if (pat[k] >= 0) out.push({ t, lane: LANE_OF[pat[k]], hit: 0 }); }
  }
  let PM_GAUGE = 0.68;   // 방해 게이지(내 콤보로 참, 한 번에 0.34): 한 판에 2~3번
  const FACE_IMG = {}, faceIm = k => { if (!FACE_IMG[k]) { const im = new Image(); im.decoding = 'async'; im.src = 'img/pt_' + k + '.webp'; FACE_IMG[k] = im; } const im = FACE_IMG[k]; return im.complete && im.naturalWidth > 0 ? im : null; };
  const myFaceKey = () => { try { return typeof playerPt === 'function' ? playerPt(G.p) : (G.p.sex === 'f' ? 'f_common' : 'm_common'); } catch (e) { return 'm_common'; } };
  const OPP_FACE = 'x_g_m_common_01';
  function drawFaces(g, angryK) {   // 12/08 좌우 초상: 왼쪽 위 내 초상 · 오른쪽 위 상대 초상(+이름 띠, 방해 맞으면 붉어지고 흔들림)
    const fw = 72, fh = 90, fy = 38; let myName = '', opName = ''; try { myName = G.p.name || ''; } catch (e) { } try { opName = window.Minigame1207 ? Minigame1207.L('fj_' + OPP_FACE) : ''; } catch (e) { } if (opName === 'fj_' + OPP_FACE) opName = '';
    const one = (k, x, col, label, sh) => { const im = faceIm(k); g.save(); g.fillStyle = 'rgba(20,12,6,.75)'; g.fillRect(x - 3 + sh, fy - 3, fw + 6, fh + 6); if (im) { const sc = Math.max(fw / im.naturalWidth, fh / im.naturalHeight); g.beginPath(); g.rect(x + sh, fy, fw, fh); g.clip(); g.drawImage(im, x + sh + (fw - im.naturalWidth * sc) / 2, fy, im.naturalWidth * sc, im.naturalHeight * sc); } g.restore(); g.lineWidth = 3; g.strokeStyle = col; g.strokeRect(x + sh - 1, fy - 1, fw + 2, fh + 2); g.fillStyle = col; g.fillRect(x + sh - 3, fy + fh + 2, fw + 6, 16); g.fillStyle = '#fff'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.fillText(String(label || '').slice(0, 10), x + sh + fw / 2, fy + fh + 14); };
    const ak = angryK == null ? -1 : angryK, ash = window.MGAngry && ak >= 0 && ak < 1 ? MGAngry.shake(ak) : 0;
    one(myFaceKey(), 8, '#5b8def', myName, 0); one(OPP_FACE, W - 8 - fw, '#e0574a', opName, ash); if (window.MGAngry && ak >= 0 && ak < 1) MGAngry.canvas(g, W - 8 - fw + ash, fy, fw, fh, ak);
  }
  function drawMouse(g, i, x, y) {   // 칸 순서 = 입력 순서: 0 왼클릭 · 1 오른클릭 · 2 휠↑ · 3 휠↓
    g.save(); g.translate(x, y); g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = '#3a2610'; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(-9, -2, 18, 26, 8) : g.rect(-9, -2, 18, 26); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-9, 9); g.lineTo(9, 9); g.moveTo(0, -2); g.lineTo(0, 9); g.stroke();
    g.fillStyle = '#e8352a'; if (i === 0) g.fillRect(-8, -1, 8, 9); else if (i === 1) g.fillRect(0, -1, 8, 9);
    else { g.fillRect(-2, 0, 4, 8); g.fillStyle = '#e8352a'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.fillText(i === 2 ? '▲' : '▼', 0, i === 2 ? -6 : 38); }
    g.restore();
  }
  async function pungmulRound(s, n, o0) {
    const o = o0 || {}, im = await images('pungmul'), st = makeStage(s), grade = Math.max(0, Math.min(3, o.grade | 0)), seconds = PM_SEC;
    const icons = [im.nt_kkwaeng, im.nt_janggu, im.nt_buk, im.nt_jing], PN = pmNotes(n, seconds), beat = PN.beat, bpmN = PN.bpm;
    st.hint.textContent = '';   // 12/08 사용자: 아래 안내 줄 없음(칸 아이콘이 입력 순서)
    let aborted = false; const offA = s.onAbort(() => { aborted = true; });   // 세션 aborted() 가 없어도 건너뛰기를 안다
    const rnd = mulberry((n * 7919 + 13) >>> 0);
    // 장단 반주: 마디마다 징(웅) + 장구·꽹과리 살살 + 노트 악기 소리(작게). t 는 판 시계(초)
    const back = []; { const pat = PM_PAT[Math.min(2, n - 1)]; for (let m = 0; ; m++) { const t0 = LEAD_SEC + m * 8 * beat / 2 - 8 * beat / 2; if (t0 > seconds) break; for (let k = 0; k < 8; k++) { const t = t0 + k * beat / 2; if (t < 0.05) continue; if (k === 0) back.push({ t, lane: 3, v: 0.32 }); if (k === 4) back.push({ t, lane: 1, v: 0.26 }); if (k === 2 || k === 6) back.push({ t, lane: 2, v: 0.12 }); if (pat[k] >= 0 && !(k === 0 && pat[k] === 3)) back.push({ t, lane: pat[k], v: 0.3 }); } } back.sort((a, b) => a.t - b.t); }
    let bi = 0;
    const playBack = (t) => { while (bi < back.length && back[bi].t <= t + 0.3) { drum(back[bi].lane, back[bi].v, Math.max(0, back[bi].t - t)); bi++; } };
    // 1) 상대 차례(7초): 같은 장단을 자동 연주. 내 방해(Space·「방해」 단추) = 엇박 꽹과리 「깨갱!」 → 상대가 다음 두 박을 놓침(상대 점수↓), 소리 파동 + 상대 초상 화냄
    if (n === 1) PM_GAUGE = 0.68;
    const foeN = pmNotes(n, 8.2).notes, FOE_SEC = 7; let foeScore = Math.max(0, Math.min(1, FOE_ACC[grade] + (rnd() - 0.5) * 0.12)); let onBk = null;
    const offT = window.MGTouch ? MGTouch.show(['jam', 'block']) : () => {};   // 휴대폰 단추: 방해 · 막기
    await new Promise(res => {
      let done = false, raf = 0, waveT = -9, angryT = -9; const t0 = performance.now(), played = new Set(), skipSet = new Set();
      const off = s.onAbort(() => { done = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', onK, true); res(); });
      const jam = () => { if (done || PM_GAUGE < 0.34) return; PM_GAUGE -= 0.34; const t = (performance.now() - t0) / 1000; drum(2, 1.7); drum(2, 1.2, 0.08); waveT = t; angryT = t; try { if (window.MGAngry) MGAngry.sound('m'); } catch (e) { } let c = 0; for (const [i, nt] of foeN.entries()) { if (c >= 2) break; if (!played.has(i) && !skipSet.has(i) && nt.t - LEAD_SEC + 0.2 > t + 0.1) { skipSet.add(i); c++; } } foeScore = Math.max(0, foeScore - 0.09 * c); };
      const onK = e => { if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); e.stopPropagation(); jam(); } };
      document.addEventListener('keydown', onK, true);
      (function fr() {
        if (done) return; const t = (performance.now() - t0) / 1000, g = st.g;
        drawImg(g, im.pm_bg, 0, 0, W, H); if (!im.pm_bg) { g.fillStyle = '#2d2a1c'; g.fillRect(0, 0, W, H); }
        drawImg(g, im['pm_foe_' + (Math.floor(t / beat) % 2)], W * 0.1, H * 0.1, W * 0.8, H * 0.7);
        g.save(); g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 5; g.shadowOffsetY = 1; g.fillStyle = 'rgba(20,12,4,.5)'; g.fillRect(0, 0, W, 32); g.fillStyle = '#fff'; g.font = 'bold 16px sans-serif'; g.textAlign = 'center'; g.fillText(tx('round', n) + ' · ' + tx('foe'), W / 2, 22); g.restore();
        drawFaces(g, (t - angryT) / 0.9);
        for (const [i, nt] of foeN.entries()) if (!played.has(i) && t >= nt.t - LEAD_SEC + 0.2) { played.add(i); if (!skipSet.has(i)) drum(INST_OF[nt.lane], 0.8); }
        if (t - waveT < 0.9) { for (let q = 0; q < 3; q++) { const rad = (t - waveT) * 230 + q * 22; g.save(); g.globalAlpha = Math.max(0, 1 - (t - waveT) / 0.9) * (1 - q * 0.25); g.strokeStyle = '#ffd166'; g.lineWidth = 4; g.beginPath(); g.arc(W * 0.5, H * 0.45, rad, 0, 6.2832); g.stroke(); g.restore(); } g.save(); g.font = 'bold 30px sans-serif'; g.fillStyle = '#ffd166'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 5; g.fillText('🔔 쨍!', W / 2, H * 0.35); g.restore(); }
        g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(W / 2 - 60, H - 40, 120, 12); g.fillStyle = PM_GAUGE >= 0.34 ? '#7dff99' : '#99aaaa'; g.fillRect(W / 2 - 60, H - 40, 120 * Math.min(1, PM_GAUGE), 12); g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('📣 ' + tx('jam'), W / 2, H - 46);
        if (t > FOE_SEC) { done = true; off(); document.removeEventListener('keydown', onK, true); res(); return; } raf = requestAnimationFrame(fr);
      })();
    });
    if (aborted || (s.aborted && s.aborted())) { offA(); try { offT(); } catch (e) { } cleanup(); return null; }
    // 2) 내 차례
    let pose = 0, cheerT = -9, tNow = 0, saboUntil = -9, blockMsgT = -9; const sab = []; for (let i = 0; i < 2; i++) sab.push({ t: 4.5 + (seconds - 8) * (i + 0.5) / 2 + (rnd() - 0.5), st: 0 });   // 상대 방해 2번: 경고 1초 → 징 꽝 → 노트 흔들림·반투명, B 로 막음
    const doBlock = () => { for (const e of sab) { if (e.st === 1) { e.st = 3; blockMsgT = tNow; break; } if (e.st === 2 && tNow - e.t < 0.3) { e.st = 3; saboUntil = -9; blockMsgT = tNow; break; } } };
    onBk = e => { if (e.key === 'b' || e.key === 'B') { e.preventDefault(); e.stopPropagation(); doBlock(); } }; document.addEventListener('keydown', onBk, true);
    const cfg = {
      bpm: bpmN, seconds, grade, lanes: 4, seed: n * 101 + 5, music: null, mouse: true, soft: true, fall: 2.4, notesOverride: PN.notes, winMul: 1.125 * Math.max(0.7, Math.min(1.6, +o.widen || 1)),
      tick: t => { playBack(t); tNow = t; for (const e of sab) { if (e.st === 0 && t >= e.t - 1) e.st = 1; if (e.st === 1 && t >= e.t) { e.st = 2; saboUntil = t + 2.5; drum(3, 1.8); } } },
      onTap: l => { pose = 0.18; },
      onHit: (l, j, st0) => { drum(INST_OF[l], j === 'perfect' ? 1.5 : 1.15); if (st0.combo > 0 && st0.combo % 5 === 0) { cheerT = performance.now() / 1000; const a = mkAudio(CROWD_SFX, VOL); try { a && a.play && a.play().catch(() => {}); } catch (e) { /* 무시 */ } } },
      onWhiff: l => { drum(-1, 1); },
      draw: (g, t, st0, notes, fall) => {
        pose = Math.max(0, pose - 1 / 60);
        drawImg(g, im.pm_bg, 0, 0, W, H); if (!im.pm_bg) { g.fillStyle = '#2d2a1c'; g.fillRect(0, 0, W, H); }
        drawImg(g, im['pm_me_' + (pose > 0 ? 1 : 0)], W * 0.62, H * 0.18, W * 0.34, H * 0.6);
        g.save(); if (saboUntil > t) { g.globalAlpha = 0.4; g.translate(Math.sin(t * 40) * 5, 0); } drawNotes(g, t, notes, fall, 4, 'dot', icons, (gg, i, x, y) => drawMouse(gg, i, x, y)); g.restore(); drawHud(g, st0, t, tx('round', n) + ' · ' + tx('you')); drawFaces(g, -1);
        if (sab.some(e => e.st === 1)) { g.save(); g.font = 'bold 18px sans-serif'; g.fillStyle = '#ffd0a0'; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 5; g.textAlign = 'center'; g.fillText('🔊 → ' + tx('block'), W / 2, H * 0.2); g.restore(); } if (t - blockMsgT < 0.9) { g.save(); g.font = 'bold 18px sans-serif'; g.fillStyle = '#9cffb0'; g.textAlign = 'center'; g.fillText('🛡 ✔', W / 2, H * 0.2); g.restore(); }
        g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '12px sans-serif'; g.textAlign = 'center'; for (let i = 0; i < 4; i++) g.fillText(tx('i' + INST_OF[i]), laneX(i), H * HIT_Y + 52);
        if (performance.now() / 1000 - cheerT < 1.2) { g.save(); g.font = 'bold 22px sans-serif'; g.fillStyle = '#ffd166'; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 5; g.fillText('👏 👏 👏', W * 0.5, H * 0.3); g.restore(); }
      }
    };
    const r = await runNotes(s, st, cfg);
    if (!r || aborted) { offA(); cleanup(); return null; }
    PM_GAUGE = Math.min(1, PM_GAUGE + Math.min(1, r.st.maxCombo / 12) * 0.68);   // 내 콤보 → 다음 판 방해 게이지
    // 3) 상모돌리기: 마우스로 원을 그리듯 돌리거나 ←→ 키 — 많이 돌릴수록 가산(최대 SANGMO_MAX_BONUS)
    const bonus = await new Promise(res => {
      let ang = 0, rev = 0, last = null, done = false, raf = 0; const g = st.g, t0 = performance.now();
      const off = s.onAbort(() => end(0));
      function end(v) { if (done) return; done = true; cancelAnimationFrame(raf); st.cv.removeEventListener('pointermove', onMove); document.removeEventListener('keydown', onK, true); off(); res(v); }
      const onMove = e => { const rc = st.cv.getBoundingClientRect(), x = (e.clientX - rc.left) / rc.width - 0.5, y = (e.clientY - rc.top) / rc.height - 0.5, a = Math.atan2(y, x); if (last !== null) { let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; ang += d; rev += Math.abs(d) / 6.2832; } last = a; };
      const onK = e => { const k = (e.key || '').toLowerCase(); if (k === 'arrowleft' || k === 'arrowright') { e.preventDefault(); e.stopPropagation(); const d = (k === 'arrowleft' ? -1 : 1) * 0.5; ang += d; rev += Math.abs(d) / 6.2832; } };
      st.cv.addEventListener('pointermove', onMove); document.addEventListener('keydown', onK, true);
      (function fr() {
        if (done) return; const t = (performance.now() - t0) / 1000;
        drawImg(g, im.pm_bg, 0, 0, W, H); if (!im.pm_bg) { g.fillStyle = '#2d2a1c'; g.fillRect(0, 0, W, H); }
        drawImg(g, im['pm_me_0'], W * 0.4, H * 0.18, W * 0.2, H * 0.6);
        g.save(); g.translate(W * 0.5, H * 0.3); g.rotate(ang); if (im.pm_ribbon) g.drawImage(im.pm_ribbon, -128, -32, 256, 64); else { g.fillStyle = '#fff'; g.fillRect(-120, -4, 240, 8); } g.restore();
        g.fillStyle = '#fff'; g.font = 'bold 16px sans-serif'; g.textAlign = 'center'; g.fillText(tx('spin'), W / 2, H * 0.9);
        if (t >= SANGMO_SEC) { end(SANGMO_MAX_BONUS * Math.min(1, rev / SANGMO_REV_FULL)); return; } raf = requestAnimationFrame(fr);
      })();
    });
    offA(); cleanup();
    if (aborted) return null;
    const mine = Math.max(0, Math.min(1, r.score + bonus));
    window.Pungmul1208.last = { me: mine, foe: foeScore, win: mine >= foeScore, round: n };
    return mine;
    function cleanup() { try { offT(); } catch (e) { } if (onBk) document.removeEventListener('keydown', onBk, true); if (st.wrap.parentNode) st.wrap.parentNode.removeChild(st.wrap); if (st.hint.parentNode) st.hint.parentNode.removeChild(st.hint); }
  }

  /* ---- 진입점 ---- */
  async function play(s, o) {
    const opt = o || {}; if (!s || (s.aborted && s.aborted())) return null;
    if (opt.kind === 'pungmul') {
      let me = 0, foe = 0, done = 0;
      for (let n = 1; n <= ROUNDS; n++) {
        const v = await pungmulRound(s, n, opt); if (v === null) return null;
        const L = window.Pungmul1208.last; me += L.me; foe += L.foe; done++;
      }
      window.Pungmul1208.last = { me: me / done, foe: foe / done, win: me >= foe, round: done };
      return Math.max(0, Math.min(1, me / done));
    }
    return playKpop(s, opt);
  }
  window.Pungmul1208 = { round: (s, n) => pungmulRound(s, n || 1, {}), last: null };
  window.MGRhythm1208 = { ready, play, text: tx, consts: { BPM_KPOP, BPM_PUNGMUL, MUSIC, NEEDED } };
})();
