/* ==== peoplefx1210.js (12/10 설계2, 오너 지시) — 백성 상호작용: 「호통치기」 · 부탁 「거절하기」
   - 거리·3D 고을에서 사람을 누르면 작은 고르기 창이 먼저 뜬다: 닫기(왼쪽) · 호통치기 · 말 걸기(맨 오른쪽 = 앞으로).
   - 호통치기: 남자 "네 이놈!", 여자 "네 이년!" (모든 언어판에서 우리말 그대로, 번역하지 않는다). 화면 정중앙 대사 상자(msgcenter1126.js) 로 보인다.
     효과: 그 사람 호감 큰 하락 · 움찔·뒷걸음 연출 · 같은 사람에게 연달아 쓰면 효과 줄어듦 · 양반·관리에게 쓰면 내 평판(명성) 하락.
   - 부탁: 말 걸기 중 가끔 사람이 부탁해 온다. [거절하기(왼쪽)] [들어주기(오른쪽)]. 거절하면 그 부탁은 닫히고 호감 조금 하락, "뭔 개소리야"는 더 크게 하락.
   - 호감은 사람(시드)별로 G.flags.pfx1210 한 곳에 저장. 수치는 아래 상수 한 곳 // 임시(밸런스 결정 대기).
   - Unity 용 표: D:\조선입지전_새프로젝트\설계2\백성상호작용_1210\people_interaction_table.json (같은 값) */
(function () {
  'use strict';
  if (window.__PFX1210) return; window.__PFX1210 = true;

  /* ---------- 임시 상수 (한 곳) ---------- */
  const TUNE = {                       // 임시
    SCOLD_FAV: -25,                    // 호통 한 번의 호감 변화(임시)
    SCOLD_REPEAT_DECAY: 0.5,           // 같은 사람에게 연달아 쓸 때마다 효과 배율(임시): 1회 100% → 50% → 25% …
    SCOLD_REPEAT_DAYS: 3,              // 이 기간(일) 안에 다시 쓰면 '연달아'(임시)
    SCOLD_MIN_FACTOR: 0.1,             // 감쇠 하한(임시)
    HIGH_JOBS: ['양반', '아전', '관리', '관원', '포졸장'],   // 신분이 높은 상대(임시)
    HIGH_FAME_LOSS: 6,                 // 높은 신분에게 호통 시 내 명성 하락(임시)
    REQUEST_CHANCE: 0.12,              // 말 걸기 때 부탁해 올 확률(임시)
    DECLINE_FAV: -5,                   // 거절 호감 변화(임시)
    DECLINE_BIG_FAV: -15,              // "뭔 개소리야" 호감 변화(임시)
    ACCEPT_FAV: 8,                     // 들어주기 호감(임시)
    ACCEPT_COST: [20, 60],             // 들어주기 비용 냥 범위(임시)
    ACCEPT_FAME: 1,                    // 들어주기 명성(임시)
    FAV_MIN: -100, FAV_MAX: 100
  };
  const SCOLD_M = '네 이놈!', SCOLD_F = '네 이년!';   // 번역하지 않는다(오너 정정 12/10)
  const BIG_DECLINE = '뭔 개소리야';
  const DECLINES = ['싫소.', '내 알 바 아니오.', '다른 사람한테 알아보시오.', '그런 말은 입에도 올리지 마시오.', '염치도 없구려.', '못 들은 걸로 하겠소.',
    '지금 그럴 형편이 아니오.', '거절하겠소.', '됐소, 가 보시오.', '아니, 무슨 그런 부탁을 다 하시오?', '생각할 것도 없소.', BIG_DECLINE];  // 거절대사_ko.json 이 오면 그 목록으로 바뀐다
  const REQUESTS = ['“나리, 쌀값이 올라 살기 어렵소. 몇 냥만 보태 주시면 안 되겠소?”', '“혹시 나리께서 우리 고을 아전에게 말 좀 넣어 주실 수 있소?”',
    '“먼 길 가는데 노잣돈이 모자라오. 도와주시오.”', '“저희 집 지붕이 새는데, 기와 값을 좀 빌려 주시오.”', '“아이가 아픈데 약값이 없소. 한 번만 살려 주시오.”'];

  /* ---------- 저장(고을이 아니라 G.flags 한 곳) ---------- */
  function st() { try { const f = G.flags || (G.flags = {}); const o = f.pfx1210 || (f.pfx1210 = { fav: {}, scold: {}, req: {} }); if (!o.flogged) o.flogged = {}; return o; } catch (e) { return { fav: {}, scold: {}, req: {}, flogged: {} }; } }
  function today() { try { return (G.y || 0) * 372 + (G.m || 1) * 31 + (G.d || 1); } catch (e) { return 0; } }
  function addFav(seed, v) { const s = st(), o = s.fav[seed] || 0; s.fav[seed] = Math.max(TUNE.FAV_MIN, Math.min(TUNE.FAV_MAX, o + v)); return { from: o, to: s.fav[seed] }; }
  function favText(r) { return r.to < r.from ? L('fav_down', { a: r.from, b: r.to }) : r.to > r.from ? L('fav_up', { a: r.from, b: r.to }) : L('fav_same', { b: r.to }); }
  window.PFX1210 = { TUNE, DECLINES, REQUESTS, fav: seed => st().fav[seed] || 0 };

  /* ---------- 거절 대사 목록 (있으면 파일, 없으면 위 기본) ---------- */
  let declineList = null;
  fetch('peoplefx_decline_ko.json?v=1210').then(r => r.ok ? r.json() : null).then(j => {
    const a = j && (Array.isArray(j) ? j : j.lines); if (a && a.length) declineList = a.map(x => typeof x === 'string' ? { t: x } : { t: x.t || x.text || x.ko, big: !!x.extraPenalty, voice: x.id || '' });
  }).catch(() => {});
  function pickDecline() { const L = declineList || DECLINES.map(t => ({ t })); return L[Math.floor(Math.random() * L.length)]; }
  /* 더빙: snd/voice_pfx/<대사id>_<m|f><번호>.wav|mp3 — 주인공 성별(G.p.sex)에 맞는 파일 중 있는 것을 무작위로 재생, 없으면 글만.
     음량은 게임 음성 설정(SND.vol.vo)·소리 끔(AUD.on)을 따른다. 시험 소리 0: window.__MUTE_TEST 가 있으면 재생하지 않는다. */
  const VOICE_DIR = 'snd/voice_pfx/', VOICE_EXT = ['wav', 'mp3'], voiceHit = {};
  async function voiceFiles(id, sex) {
    const key = id + '_' + sex; if (voiceHit[key]) return voiceHit[key]; const out = [];
    for (let n = 1; n <= 4; n++) for (const e of VOICE_EXT) { const u = VOICE_DIR + key + n + '.' + e; try { const r = await fetch(u, { method: 'HEAD' }); if (r.ok) { out.push(u); break; } } catch (er) {} }
    return (voiceHit[key] = out);
  }
  async function playVoice(id) {
    try {
      if (!id || window.__MUTE_TEST) return; if (typeof AUD !== 'undefined' && AUD.on === false) return;
      const sex = (G.p && G.p.sex === 'f') ? 'f' : 'm'; const L = await voiceFiles(id, sex); if (!L.length) return;
      const a = new Audio(L[Math.floor(Math.random() * L.length)]); a.volume = Math.max(0, Math.min(1, (typeof SND !== 'undefined' && SND.vol && typeof SND.vol.vo === 'number') ? SND.vol.vo : 0.5)); a.play().catch(() => {});
    } catch (e) {}
  }

  /* ---------- 연출: 움찔 ---------- */
  (function css() {
    if (document.getElementById('pfx1210css')) return; const s = document.createElement('style'); s.id = 'pfx1210css';
    s.textContent = '@keyframes pfxflinch{0%,100%{transform:translate(-50%,-50%)}20%{transform:translate(calc(-50% - 7px),-50%)}40%{transform:translate(calc(-50% + 7px),-50%)}60%{transform:translate(calc(-50% - 4px),-50%)}80%{transform:translate(calc(-50% + 3px),-50%)}}#msg.pfx-flinch{animation:pfxflinch .45s linear 1}';
    document.head.appendChild(s);
  })();
  function flinch() { try { const m = document.getElementById('msg'); if (!m) return; m.classList.remove('pfx-flinch'); void m.offsetWidth; m.classList.add('pfx-flinch'); setTimeout(() => m.classList.remove('pfx-flinch'), 600); } catch (e) {} }
  function back(w) { try { if (w && w.sp) { const s0 = w.sp; w.sp = -s0; setTimeout(() => { w.sp = s0; }, 1500); } } catch (e) {} }

  /* ---------- 움직임: 걷는 사람(w)의 위치·방향을 짧게 움직인다 ----------
     2D 고을: w.pos 는 매 프레임 += w.sp*0.016(칸). 호통: 두세 걸음(약 0.9칸) 뒷걸음 → 잠깐 멈칫 → 고개(방향)를 돌려 반대로 걸어감. 거절당함: 멈칫 → 돌아서 걸어감.
     3D 고을(town3d iframe): 있으면 T3BR.react(job, idx, kind) 를 부른다(없으면 글·창 흔들림만). */
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function reactMove(w, sp0, kind) { try { if (w && w.t3i != null && window.T3BR && T3BR.react) T3BR.react(w.t3i, kind === 'dragged' || kind === 'flee' || kind === 'flinch' ? kind : 'turn'); } catch (e) { }
    try {
      const dir = (sp0 >= 0 ? 1 : -1), base = Math.max(0.3, Math.abs(sp0) || 0.4); w.talk = true;
      (async () => {
        if (kind === 'dragged') { w.sp = dir * 1.4; await sleep(2200); w.sp = dir * 1e-6; w.talk = true; await sleep(300); w.sp = dir * base; w.talk = false; return; }   // 끌려가듯 빠르게 멀어짐
        if (kind === 'flee') { w.sp = dir * 1.1; await sleep(1800); w.sp = dir * base; w.talk = false; return; }                       // 겁먹고 달아남
        if (kind === 'flinch') { w.sp = -dir * 0.8; await sleep(450); w.sp = dir * 1e-6; await sleep(700); }   // 뒷걸음 0.9칸 ≈ 두세 걸음, 멈칫
        else { w.sp = dir * 1e-6; await sleep(700); }                                                    // 돌아서기 전 멈칫
        w.sp = -dir * base; w.talk = false;                                                              // 고개를 돌려 반대쪽으로 걸어감
      })();
    } catch (e) { w.talk = false; }
  }
  /* ---------- 태형(곤장) 대체판: People1209(people1209.js) 가 없는 판(체험판)에서만 쓴다. people1209 의 태형 글·연출을 그대로 옮김 ---------- */
  const FTX = {
    a_flog: '태형|Flogging|笞刑|笞刑|笞刑|Azotes|Açoitamento|Rutenstrafe|Bastonnade|Порка|Đánh roi|Hukuman cambuk|Değnek cezası|Chłosta|Bastonatura|Покарання різками|โทษเฆี่ยนตี|عقوبة الجلد|बेंत का दंड|Flogging|Flogging|Flogging|Flogging|Flogging|Flogging|Flogging',
    flog_s1: '형틀에 엎드린 죄인 뒤로 포졸이 곤장을 치켜들었다.|Behind the figure laid on the frame, a constable raised the paddle.|形台に伏せた罪人の後ろで捕卒が杖を振り上げた。|趴在刑架上的罪人身后，捕快举起了刑杖。|趴在刑架上的罪人身後，捕快舉起了刑杖。|Tras el reo tendido en el potro, un alguacil alzó la vara.|Atrás do réu deitado no cavalete, um guarda ergueu a vara.|Hinter dem auf dem Gestell Liegenden hob ein Wächter den Stock.|Derrière le condamné couché sur le chevalet, un garde leva le bâton.|Позади лежащего на раме стражник поднял палку.|Sau lưng người nằm trên giá, nha dịch giơ gậy lên.|Di belakang terpidana yang tengkurap, seorang petugas mengangkat tongkat.|Çerçeveye yatırılanın ardında bir muhafız sopayı kaldırdı.|Za leżącym na ławie strażnik uniósł kij.|Dietro il condannato disteso sul cavalletto, una guardia alzò il bastone.|Позаду лежачого на рамі вартовий підняв києм.|ด้านหลังผู้ถูกวางบนแท่น เจ้าหน้าที่ยกไม้ขึ้น|خلف المحكوم المستلقي على الإطار رفع حارس العصا.|दंड-चौकी पर औंधे पड़े अपराधी के पीछे सिपाही ने डंडा उठाया।|Behind the figure laid on the frame, a constable raised the paddle.|Behind the figure laid on the frame, a constable raised the paddle.|Behind the figure laid on the frame, a constable raised the paddle.|Behind the figure laid on the frame, a constable raised the paddle.|Behind the figure laid on the frame, a constable raised the paddle.|Behind the figure laid on the frame, a constable raised the paddle.|Behind the figure laid on the frame, a constable raised the paddle.',
    flog_s2: '딱!|Thwack!|ぱしん！|啪！|啪！|¡Zas!|Tá!|Klack!|Clac !|Хлоп!|Chát!|Tak!|Tak!|Trzask!|Tac!|Ляп!|แปะ!|طَق!|चटाक!|Thwack!|Thwack!|Thwack!|Thwack!|Thwack!|Thwack!|Thwack!',
    flog_s3: '태형을 집행하였다.|The flogging was carried out.|笞刑を執行した。|笞刑已执行。|笞刑已執行。|Se ejecutó la pena de azotes.|A pena de açoites foi executada.|Die Rutenstrafe wurde vollzogen.|La bastonnade a été exécutée.|Наказание порцией ударов исполнено.|Hình phạt đánh roi đã thi hành.|Hukuman cambuk telah dilaksanakan.|Değnek cezası uygulandı.|Wykonano karę chłosty.|La bastonatura è stata eseguita.|Покарання різками виконано.|ลงโทษเฆี่ยนตีเรียบร้อย|نُفذت عقوبة الجلد.|बेंत का दंड दिया गया।|The flogging was carried out.|The flogging was carried out.|The flogging was carried out.|The flogging was carried out.|The flogging was carried out.|The flogging was carried out.|The flogging was carried out.',
    flog_ok: '확인|OK|確認|确定|確定|Aceptar|OK|OK|OK|ОК|OK|OK|Tamam|OK|OK|ОК|ตกลง|حسنًا|ठीक है|OK|OK|OK|OK|OK|OK|OK',
    flog_done: '{n}에게 태형을 내렸다. 곤장 소리와 함께 처벌이 끝났다.|{n} was sentenced to flogging. The punishment ended with the sound of the paddle.|{n}に笞刑を下した。杖の音とともに処罰は終わった。|对{n}处以笞刑。伴随杖声，惩处结束。|對{n}處以笞刑。伴隨杖聲，懲處結束。|{n} recibió la pena de azotes. El castigo terminó con el sonido de la vara.|{n} recebeu a pena de açoites. O castigo terminou com o som da vara.|{n} erhielt die Rutenstrafe. Mit dem Klang des Stocks war die Strafe vorbei.|{n} a reçu la bastonnade. La peine s’est achevée au bruit du bâton.|{n} приговорён к порке. Наказание закончилось под звук палки.|{n} bị phạt đánh roi. Hình phạt kết thúc cùng tiếng gậy.|{n} dijatuhi hukuman cambuk. Hukuman selesai dengan bunyi tongkat.|{n} değnek cezasına çarptırıldı. Ceza sopa sesiyle sona erdi.|{n} skazano na chłostę. Kara skończyła się wraz z odgłosem kija.|{n} è stato condannato alla bastonatura. La pena si è conclusa con il suono del bastone.|{n} засуджено до покарання різками. Кара закінчилась під звук києм.|{n} ถูกลงโทษเฆี่ยนตี การลงโทษจบลงพร้อมเสียงไม้|حُكم على {n} بالجلد وانتهت العقوبة مع صوت العصا.|{n} को बेंत का दंड दिया गया। डंडे की आवाज़ के साथ दंड समाप्त हुआ।|{n} was sentenced to flogging. The punishment ended with the sound of the paddle.|{n} was sentenced to flogging. The punishment ended with the sound of the paddle.|{n} was sentenced to flogging. The punishment ended with the sound of the paddle.|{n} was sentenced to flogging. The punishment ended with the sound of the paddle.|{n} was sentenced to flogging. The punishment ended with the sound of the paddle.|{n} was sentenced to flogging. The punishment ended with the sound of the paddle.|{n} was sentenced to flogging. The punishment ended with the sound of the paddle.',
    // 12/10 설계4: 17개 언어판에 넣으며 화면 문구 번역(호통·거절 대사는 원래대로 우리말)
    fav_down: "그 사람의 호감이 {a}에서 {b}까지 떨어졌다.|Their favor fell from {a} to {b}.|その人の好感度が{a}から{b}に下がった。|此人的好感从{a}降到了{b}。|此人的好感從{a}降到了{b}。|Su aprecio bajó de {a} a {b}.|A estima dessa pessoa caiu de {a} para {b}.|Ihre Zuneigung sank von {a} auf {b}.|Son estime est tombée de {a} à {b}.|Расположение упало с {a} до {b}.|Thiện cảm của người đó giảm từ {a} xuống {b}.|Rasa sukanya turun dari {a} ke {b}.|Bu kişinin sempatisi {a} değerinden {b} değerine düştü.|Sympatia tej osoby spadła z {a} do {b}.|La sua simpatia è scesa da {a} a {b}.|Прихильність знизилася з {a} до {b}.|ความชอบของคนนั้นลดลงจาก {a} เหลือ {b}|انخفض وده من {a} إلى {b}.|Their favor fell from {a} to {b}.|Their favor fell from {a} to {b}.|Their favor fell from {a} to {b}.|Their favor fell from {a} to {b}.|Their favor fell from {a} to {b}.|Their favor fell from {a} to {b}.|Their favor fell from {a} to {b}.|Their favor fell from {a} to {b}.",
    fav_up: "그 사람의 호감이 {a}에서 {b}까지 올랐다.|Their favor rose from {a} to {b}.|その人の好感度が{a}から{b}に上がった。|此人的好感从{a}升到了{b}。|此人的好感從{a}升到了{b}。|Su aprecio subió de {a} a {b}.|A estima dessa pessoa subiu de {a} para {b}.|Ihre Zuneigung stieg von {a} auf {b}.|Son estime est montée de {a} à {b}.|Расположение выросло с {a} до {b}.|Thiện cảm của người đó tăng từ {a} lên {b}.|Rasa sukanya naik dari {a} ke {b}.|Bu kişinin sempatisi {a} değerinden {b} değerine yükseldi.|Sympatia tej osoby wzrosła z {a} do {b}.|La sua simpatia è salita da {a} a {b}.|Прихильність зросла з {a} до {b}.|ความชอบของคนนั้นเพิ่มจาก {a} เป็น {b}|ارتفع وده من {a} إلى {b}.|Their favor rose from {a} to {b}.|Their favor rose from {a} to {b}.|Their favor rose from {a} to {b}.|Their favor rose from {a} to {b}.|Their favor rose from {a} to {b}.|Their favor rose from {a} to {b}.|Their favor rose from {a} to {b}.|Their favor rose from {a} to {b}.",
    fav_same: "그 사람의 호감은 {b} 그대로다.|Their favor stays at {b}.|その人の好感度は{b}のままだ。|此人的好感仍是{b}。|此人的好感仍是{b}。|Su aprecio sigue en {b}.|A estima dessa pessoa continua em {b}.|Ihre Zuneigung bleibt bei {b}.|Son estime reste à {b}.|Расположение осталось на {b}.|Thiện cảm của người đó vẫn là {b}.|Rasa sukanya tetap {b}.|Bu kişinin sempatisi {b} olarak kaldı.|Sympatia tej osoby pozostaje na poziomie {b}.|La sua simpatia resta a {b}.|Прихильність лишилася на {b}.|ความชอบของคนนั้นยังคงเป็น {b}|بقي وده عند {b}.|Their favor stays at {b}.|Their favor stays at {b}.|Their favor stays at {b}.|Their favor stays at {b}.|Their favor stays at {b}.|Their favor stays at {b}.|Their favor stays at {b}.|Their favor stays at {b}.",
    high_rumor: " 신분 높은 이에게 호통을 쳤다는 소문이 돈다.| Word spreads that you shouted down someone of high rank.| 身分の高い者を怒鳴りつけたという噂が広まる。| 有传言说你呵斥了身份高贵的人。| 有傳言說你呵斥了身分高貴的人。| Corre el rumor de que gritaste a alguien de alto rango.| Corre o boato de que você gritou com alguém de alta posição.| Es geht das Gerücht um, du hättest einen Höhergestellten angeschrien.| Le bruit court que vous avez rabroué une personne de haut rang.| Ходят слухи, что вы накричали на знатного человека.| Có lời đồn rằng bạn đã quát mắng người có địa vị cao.| Tersebar kabar bahwa kamu membentak orang berkedudukan tinggi.| Yüksek mevkideki birine bağırdığın dedikodusu yayılıyor.| Krąży plotka, że nakrzyczałeś na kogoś wysokiego stanu.| Gira voce che hai sgridato una persona di alto rango.| Ходять чутки, що ви накричали на знатну людину.| มีข่าวลือว่าคุณตะคอกใส่ผู้มีฐานะสูง| تنتشر شائعة أنك صرخت في وجه شخص رفيع المقام.| Word spreads that you shouted down someone of high rank.| Word spreads that you shouted down someone of high rank.| Word spreads that you shouted down someone of high rank.| Word spreads that you shouted down someone of high rank.| Word spreads that you shouted down someone of high rank.| Word spreads that you shouted down someone of high rank.| Word spreads that you shouted down someone of high rank.| Word spreads that you shouted down someone of high rank.",
    fame_loss: " (평판 -{n})| (Reputation -{n})| (評判 -{n})| (声望 -{n})| (聲望 -{n})| (Reputación -{n})| (Reputação -{n})| (Ansehen -{n})| (Réputation -{n})| (Репутация -{n})| (Danh tiếng -{n})| (Reputasi -{n})| (İtibar -{n})| (Reputacja -{n})| (Reputazione -{n})| (Репутація -{n})| (ชื่อเสียง -{n})| (السمعة -{n})| (Reputation -{n})| (Reputation -{n})| (Reputation -{n})| (Reputation -{n})| (Reputation -{n})| (Reputation -{n})| (Reputation -{n})| (Reputation -{n})",
    re_repeat: "이미 겁을 먹었는지 별 반응 없이 슬금슬금 물러난다.|Already cowed, they just slink away without much reaction.|すでに怯えているのか、大した反応もなくそろそろと退く。|似乎早已吓坏，没什么反应，悄悄退开了。|似乎早已嚇壞，沒什麼反應，悄悄退開了。|Ya asustado, se aparta despacio sin apenas reaccionar.|Já assustado, recua devagar quase sem reagir.|Schon eingeschüchtert, weicht die Person ohne große Regung zurück.|Déjà apeuré, il recule doucement sans vraiment réagir.|Уже напуганный, человек молча пятится прочь.|Có vẻ đã sợ sẵn, người đó lặng lẽ lùi đi không phản ứng gì.|Sepertinya sudah ketakutan, ia mundur perlahan tanpa banyak reaksi.|Zaten korkmuş olmalı, pek tepki vermeden usulca geri çekiliyor.|Już przestraszony, wycofuje się po cichu bez większej reakcji.|Già spaventato, si ritira piano senza quasi reagire.|Уже наляканий, мовчки задкує геть.|ดูเหมือนจะกลัวอยู่แล้ว จึงค่อย ๆ ถอยออกไปโดยไม่ค่อยมีปฏิกิริยา|يبدو أنه خائف أصلًا، فيتراجع بهدوء دون رد فعل يُذكر.|Already cowed, they just slink away without much reaction.|Already cowed, they just slink away without much reaction.|Already cowed, they just slink away without much reaction.|Already cowed, they just slink away without much reaction.|Already cowed, they just slink away without much reaction.|Already cowed, they just slink away without much reaction.|Already cowed, they just slink away without much reaction.|Already cowed, they just slink away without much reaction.",
    re_child: "깜짝 놀라 울상이 되어 도망간다.|Startled, the child bursts into tears and runs off.|びっくりして泣き顔になり、逃げていく。|吓了一跳，哭丧着脸跑开了。|嚇了一跳，哭喪著臉跑開了。|Asustado, el niño hace pucheros y sale corriendo.|Assustada, a criança faz beicinho e foge.|Erschrocken verzieht das Kind das Gesicht und rennt weg.|Surpris, l'enfant fond en larmes et s'enfuit.|Ребёнок вздрагивает, кривится от слёз и убегает.|Đứa trẻ giật mình, mếu máo rồi bỏ chạy.|Anak itu kaget, wajahnya hampir menangis, lalu lari.|Çocuk irkilip ağlamaklı bir yüzle kaçıyor.|Dziecko wzdryga się, wykrzywia buzię do płaczu i ucieka.|Spaventato, il bambino fa il broncio e scappa via.|Дитина здригається, кривиться до сліз і тікає.|เด็กตกใจ หน้าเบ้จะร้องไห้ แล้ววิ่งหนีไป|يفزع الطفل ويوشك على البكاء ثم يهرب.|Startled, the child bursts into tears and runs off.|Startled, the child bursts into tears and runs off.|Startled, the child bursts into tears and runs off.|Startled, the child bursts into tears and runs off.|Startled, the child bursts into tears and runs off.|Startled, the child bursts into tears and runs off.|Startled, the child bursts into tears and runs off.|Startled, the child bursts into tears and runs off.",
    re_flinch: "움찔하며 뒷걸음질 친다.|They flinch and back away.|びくっとして後ずさりする。|吓得一缩，往后退去。|嚇得一縮，往後退去。|Se estremece y retrocede.|Estremece e recua.|Die Person zuckt zusammen und weicht zurück.|Il sursaute et recule.|Человек вздрагивает и пятится.|Người đó giật mình lùi lại.|Ia tersentak dan mundur.|İrkilip geri adım atıyor.|Wzdryga się i cofa.|Sussulta e indietreggia.|Людина здригається й задкує.|สะดุ้งแล้วถอยหลังไป|يجفل ويتراجع إلى الوراء.|They flinch and back away.|They flinch and back away.|They flinch and back away.|They flinch and back away.|They flinch and back away.|They flinch and back away.|They flinch and back away.|They flinch and back away.",
    opt_decline: "거절하기|Refuse|断る|拒绝|拒絕|Rechazar|Recusar|Ablehnen|Refuser|Отказать|Từ chối|Tolak|Reddet|Odmów|Rifiuta|Відмовити|ปฏิเสธ|رفض|Refuse|Refuse|Refuse|Refuse|Refuse|Refuse|Refuse|Refuse",
    opt_accept: "들어주기|Help out|引き受ける|答应|答應|Ayudar|Ajudar|Helfen|Aider|Помочь|Giúp đỡ|Bantu|Yardım et|Pomóż|Aiuta|Допомогти|ช่วยเหลือ|ساعد|Help out|Help out|Help out|Help out|Help out|Help out|Help out|Help out",
    acc_nomoney: "“마음만으로도 고맙소.” 돈이 모자라 도와줄 수 없었다.|“The thought alone is kind of you.” You did not have enough money to help.|「お気持ちだけでもありがたい。」金が足りず助けられなかった。|“有这份心意就够了。”钱不够，没能帮上忙。|「有這份心意就夠了。」錢不夠，沒能幫上忙。|“Con la intención basta.” No tenías dinero suficiente para ayudar.|“A intenção já basta.” Você não tinha dinheiro para ajudar.|„Schon der gute Wille freut mich.“ Du hattest nicht genug Geld, um zu helfen.|« L’intention me suffit. » Vous n’aviez pas assez d’argent pour aider.|«И на том спасибо». Денег не хватило, чтобы помочь.|“Có lòng là quý rồi.” Bạn không đủ tiền để giúp.|“Niatnya saja sudah cukup.” Uangmu tidak cukup untuk membantu.|“Niyetin bile yeter.” Yardım edecek kadar paran yoktu.|„Sama chęć wystarczy.” Nie miałeś dość pieniędzy, by pomóc.|“Basta il pensiero.” Non avevi abbastanza denaro per aiutare.|«І на тому дякую». Грошей не вистачило, щоб допомогти.|“แค่มีน้ำใจก็ขอบคุณแล้ว” คุณมีเงินไม่พอจะช่วย|«تكفيني النية.» لم يكن لديك مال كافٍ للمساعدة.|“The thought alone is kind of you.” You did not have enough money to help.|“The thought alone is kind of you.” You did not have enough money to help.|“The thought alone is kind of you.” You did not have enough money to help.|“The thought alone is kind of you.” You did not have enough money to help.|“The thought alone is kind of you.” You did not have enough money to help.|“The thought alone is kind of you.” You did not have enough money to help.|“The thought alone is kind of you.” You did not have enough money to help.|“The thought alone is kind of you.” You did not have enough money to help.",
    acc_ok: "“고맙소, 나리!” {n}냥을 건넸다. |“Thank you, my lord!” You handed over {n} nyang. |「ありがとうございます、旦那様！」{n}両を渡した。|“多谢老爷！”你递过去{n}两。|「多謝老爺！」你遞過去{n}兩。|“¡Gracias, señor!” Le diste {n} nyang. |“Obrigado, senhor!” Você entregou {n} nyang. |„Danke, Herr!“ Du gabst {n} Nyang. |« Merci, seigneur ! » Vous avez donné {n} nyang. |«Спасибо, господин!» Вы отдали {n} нян. |“Đa tạ đại nhân!” Bạn đưa {n} lượng. |“Terima kasih, Tuan!” Kamu memberikan {n} nyang. |“Sağ olun efendim!” {n} nyang verdin. |„Dziękuję, panie!” Dałeś {n} nyang. |“Grazie, signore!” Hai dato {n} nyang. |«Дякую, пане!» Ви віддали {n} нян. |“ขอบคุณขอรับนายท่าน!” คุณมอบเงิน {n} นยัง |«شكرًا يا سيدي!» أعطيته {n} نيانغ. |“Thank you, my lord!” You handed over {n} nyang. |“Thank you, my lord!” You handed over {n} nyang. |“Thank you, my lord!” You handed over {n} nyang. |“Thank you, my lord!” You handed over {n} nyang. |“Thank you, my lord!” You handed over {n} nyang. |“Thank you, my lord!” You handed over {n} nyang. |“Thank you, my lord!” You handed over {n} nyang. |“Thank you, my lord!” You handed over {n} nyang. ",
    turn_big: "상대가 얼굴을 붉히며 홱 돌아선다.|They flush red and turn sharply away.|相手は顔を赤くしてぷいと背を向ける。|对方涨红了脸，猛地转过身去。|對方漲紅了臉，猛地轉過身去。|Se pone rojo y se da la vuelta de golpe.|A pessoa fica vermelha e vira as costas bruscamente.|Die Person läuft rot an und wendet sich abrupt ab.|Il rougit et se détourne brusquement.|Человек краснеет и резко отворачивается.|Người đó đỏ mặt rồi quay phắt đi.|Wajahnya memerah dan ia berbalik dengan kasar.|Yüzü kızarıp sertçe arkasını dönüyor.|Czerwienieje i gwałtownie się odwraca.|Arrossisce e si volta di scatto.|Людина червоніє й різко відвертається.|อีกฝ่ายหน้าแดงแล้วหันหลังขวับ|يحمرّ وجهه ويستدير فجأة.|They flush red and turn sharply away.|They flush red and turn sharply away.|They flush red and turn sharply away.|They flush red and turn sharply away.|They flush red and turn sharply away.|They flush red and turn sharply away.|They flush red and turn sharply away.|They flush red and turn sharply away.",
    turn_small: "상대가 아쉬운 얼굴로 돌아선다.|They turn away, disappointed.|相手は残念そうな顔で背を向ける。|对方一脸失望地转身离开。|對方一臉失望地轉身離開。|Se da la vuelta con cara de decepción.|A pessoa se afasta com ar desapontado.|Die Person wendet sich enttäuscht ab.|Il se détourne, déçu.|Человек разочарованно отворачивается.|Người đó quay đi với vẻ tiếc nuối.|Ia berbalik dengan wajah kecewa.|Hayal kırıklığıyla arkasını dönüyor.|Odwraca się rozczarowany.|Si volta, deluso.|Людина розчаровано відвертається.|อีกฝ่ายหันหลังไปด้วยสีหน้าผิดหวัง|يستدير بوجه خائب.|They turn away, disappointed.|They turn away, disappointed.|They turn away, disappointed.|They turn away, disappointed.|They turn away, disappointed.|They turn away, disappointed.|They turn away, disappointed.|They turn away, disappointed.",
    flee_txt: "그 사람은 나를 보자 얼굴이 하얗게 질려 고개를 숙이더니 허둥지둥 달아난다.|On seeing you, they turn pale, bow their head and scurry away.|その人は私を見るなり青ざめ、うつむいて慌てて逃げ去る。|那人一见到你便脸色发白，低下头慌忙逃走。|那人一見到你便臉色發白，低下頭慌忙逃走。|Al verte, palidece, agacha la cabeza y huye a toda prisa.|Ao ver você, a pessoa empalidece, baixa a cabeça e foge às pressas.|Bei deinem Anblick erbleicht die Person, senkt den Kopf und flieht hastig.|En vous voyant, il blêmit, baisse la tête et détale.|Увидев вас, человек бледнеет, опускает голову и поспешно убегает.|Vừa thấy bạn, người đó tái mặt, cúi đầu rồi vội vàng bỏ chạy.|Begitu melihatmu, wajahnya pucat, ia menunduk lalu lari terbirit-birit.|Seni görünce benzi atıyor, başını eğip telaşla kaçıyor.|Na twój widok blednie, spuszcza głowę i w pośpiechu ucieka.|Vedendoti impallidisce, abbassa la testa e scappa in fretta.|Побачивши вас, людина блідне, опускає голову й поспіхом тікає.|พอเห็นคุณ คนนั้นก็หน้าซีด ก้มหัวแล้ววิ่งหนีไปอย่างลนลาน|ما إن يراك حتى يشحب وجهه ويطأطئ رأسه ويفرّ مسرعًا.|On seeing you, they turn pale, bow their head and scurry away.|On seeing you, they turn pale, bow their head and scurry away.|On seeing you, they turn pale, bow their head and scurry away.|On seeing you, they turn pale, bow their head and scurry away.|On seeing you, they turn pale, bow their head and scurry away.|On seeing you, they turn pale, bow their head and scurry away.|On seeing you, they turn pale, bow their head and scurry away.|On seeing you, they turn pale, bow their head and scurry away.",
    opt_close: "닫기|Close|閉じる|关闭|關閉|Cerrar|Fechar|Schließen|Fermer|Закрыть|Đóng|Tutup|Kapat|Zamknij|Chiudi|Закрити|ปิด|إغلاق|Close|Close|Close|Close|Close|Close|Close|Close",
    opt_scold: "호통치기|Shout at them|怒鳴りつける|呵斥|呵斥|Gritarle|Gritar com a pessoa|Anschreien|Rabrouer|Прикрикнуть|Quát mắng|Bentak|Azarla|Nakrzycz|Sgrida|Прикрикнути|ตะคอก|انهره|Shout at them|Shout at them|Shout at them|Shout at them|Shout at them|Shout at them|Shout at them|Shout at them",
    opt_talk: "말 걸기|Talk|話しかける|搭话|搭話|Hablar|Conversar|Ansprechen|Parler|Заговорить|Bắt chuyện|Ajak bicara|Konuş|Porozmawiaj|Parla|Заговорити|พูดคุย|تحدّث|Talk|Talk|Talk|Talk|Talk|Talk|Talk|Talk",
    face: "{job} 한 사람이 눈앞에 있다. [호감 {f}]|A {job} stands before you. [Favor {f}]|{job}が一人、目の前にいる。[好感 {f}]|一位{job}站在你面前。[好感 {f}]|一位{job}站在你面前。[好感 {f}]|Un {job} está frente a ti. [Aprecio {f}]|Um {job} está diante de você. [Estima {f}]|Ein {job} steht vor dir. [Zuneigung {f}]|Un {job} se tient devant vous. [Estime {f}]|Перед вами {job}. [Расположение {f}]|Một {job} đang đứng trước mặt bạn. [Thiện cảm {f}]|Seorang {job} berdiri di depanmu. [Rasa suka {f}]|Karşında bir {job} duruyor. [Sempati {f}]|Przed tobą stoi {job}. [Sympatia {f}]|Un {job} è davanti a te. [Simpatia {f}]|Перед вами {job}. [Прихильність {f}]|{job} คนหนึ่งยืนอยู่ตรงหน้า [ความชอบ {f}]|يقف أمامك {job}. [الود {f}]|A {job} stands before you. [Favor {f}]|A {job} stands before you. [Favor {f}]|A {job} stands before you. [Favor {f}]|A {job} stands before you. [Favor {f}]|A {job} stands before you. [Favor {f}]|A {job} stands before you. [Favor {f}]|A {job} stands before you. [Favor {f}]|A {job} stands before you. [Favor {f}]",
    rq0: "“나리, 쌀값이 올라 살기 어렵소. 몇 냥만 보태 주시면 안 되겠소?”|“My lord, rice has grown dear and life is hard. Could you spare a few nyang?”|「旦那様、米が高くなって暮らしが苦しいのです。数両だけ助けていただけませんか？」|“老爷，米价涨了，日子难过。能不能接济几两？”|「老爺，米價漲了，日子難過。能不能接濟幾兩？」|“Señor, el arroz ha subido y la vida es dura. ¿Podría darme unos nyang?”|“Senhor, o arroz encareceu e a vida está difícil. Poderia me dar alguns nyang?”|„Herr, der Reis ist teuer geworden, das Leben ist hart. Könntet Ihr ein paar Nyang erübrigen?“|« Seigneur, le riz a renchéri et la vie est dure. Pourriez-vous me donner quelques nyang ? »|«Господин, рис подорожал, жить тяжело. Не дадите ли несколько нян?»|“Đại nhân, giá gạo tăng, sống khổ quá. Ngài cho tôi vài lượng được không?”|“Tuan, harga beras naik, hidup susah. Bisakah Tuan menyumbang beberapa nyang?”|“Efendim, pirinç pahalandı, geçinmek zor. Birkaç nyang verebilir misiniz?”|„Panie, ryż zdrożał, ciężko żyć. Czy mógłbyś dać kilka nyang?”|“Signore, il riso è rincarato e la vita è dura. Potrebbe darmi qualche nyang?”|«Пане, рис подорожчав, жити важко. Чи не дасте кілька нян?»|“นายท่าน ข้าวแพงขึ้น ชีวิตลำบากเหลือเกิน ช่วยเงินสักไม่กี่นยังได้ไหม”|«يا سيدي، غلا الأرز وصار العيش صعبًا. هل تتكرّم ببعض النيانغ؟»|“My lord, rice has grown dear and life is hard. Could you spare a few nyang?”|“My lord, rice has grown dear and life is hard. Could you spare a few nyang?”|“My lord, rice has grown dear and life is hard. Could you spare a few nyang?”|“My lord, rice has grown dear and life is hard. Could you spare a few nyang?”|“My lord, rice has grown dear and life is hard. Could you spare a few nyang?”|“My lord, rice has grown dear and life is hard. Could you spare a few nyang?”|“My lord, rice has grown dear and life is hard. Could you spare a few nyang?”|“My lord, rice has grown dear and life is hard. Could you spare a few nyang?”",
    rq1: "“혹시 나리께서 우리 고을 아전에게 말 좀 넣어 주실 수 있소?”|“My lord, could you put in a word for me with our town clerk?”|「旦那様、うちの村の役人に口をきいていただけませんか？」|“老爷能不能替我在本地衙吏面前说句话？”|「老爺能不能替我在本地衙吏面前說句話？」|“Señor, ¿podría hablar en mi favor con el escribano del pueblo?”|“Senhor, poderia interceder por mim junto ao escrivão da vila?”|„Herr, könntet Ihr beim Amtsschreiber unseres Ortes ein Wort für mich einlegen?“|« Seigneur, pourriez-vous glisser un mot pour moi au greffier du bourg ? »|«Господин, не замолвите ли словечко за меня перед местным писарем?»|“Đại nhân có thể nói giúp tôi một tiếng với nha lại trong làng không?”|“Tuan, bisakah Tuan membantu bicara dengan juru tulis kota kami?”|“Efendim, kasabamızın kâtibine benim için bir söz söyleyebilir misiniz?”|„Panie, czy mógłbyś wstawić się za mną u miejskiego pisarza?”|“Signore, potrebbe mettere una buona parola per me con lo scrivano del paese?”|«Пане, чи не замовите за мене слівце перед місцевим писарем?»|“นายท่าน ช่วยพูดกับเสมียนประจำเมืองให้หน่อยได้ไหม”|«يا سيدي، هل تشفع لي عند كاتب بلدتنا؟»|“My lord, could you put in a word for me with our town clerk?”|“My lord, could you put in a word for me with our town clerk?”|“My lord, could you put in a word for me with our town clerk?”|“My lord, could you put in a word for me with our town clerk?”|“My lord, could you put in a word for me with our town clerk?”|“My lord, could you put in a word for me with our town clerk?”|“My lord, could you put in a word for me with our town clerk?”|“My lord, could you put in a word for me with our town clerk?”",
    rq2: "“먼 길 가는데 노잣돈이 모자라오. 도와주시오.”|“I have a long road ahead and too little for the journey. Please help.”|「遠くへ旅立つのに路銀が足りません。助けてください。」|“我要出远门，盘缠不够。请帮帮我。”|「我要出遠門，盤纏不夠。請幫幫我。」|“Tengo un largo camino y me falta dinero para el viaje. Ayúdeme.”|“Tenho uma longa viagem e me falta dinheiro. Ajude-me, por favor.”|„Ich habe einen weiten Weg vor mir und zu wenig Reisegeld. Bitte helft mir.“|« J’ai un long voyage et pas assez d’argent pour la route. Aidez-moi. »|«Мне далеко идти, а денег на дорогу не хватает. Помогите.»|“Tôi phải đi đường xa mà thiếu lộ phí. Xin giúp tôi.”|“Saya harus menempuh perjalanan jauh dan kekurangan bekal. Tolonglah.”|“Uzun bir yolum var ve yol param yetmiyor. Lütfen yardım edin.”|„Mam przed sobą daleką drogę i brakuje mi na podróż. Pomóż proszę.”|“Ho un lungo viaggio davanti e mi mancano i soldi. Mi aiuti.”|«Мені далеко йти, а грошей на дорогу бракує. Допоможіть.»|“ข้าต้องเดินทางไกลแต่เงินค่าเดินทางไม่พอ ช่วยด้วยเถิด”|«أمامي طريق طويل ونفقة السفر لا تكفي. ساعدني أرجوك.»|“I have a long road ahead and too little for the journey. Please help.”|“I have a long road ahead and too little for the journey. Please help.”|“I have a long road ahead and too little for the journey. Please help.”|“I have a long road ahead and too little for the journey. Please help.”|“I have a long road ahead and too little for the journey. Please help.”|“I have a long road ahead and too little for the journey. Please help.”|“I have a long road ahead and too little for the journey. Please help.”|“I have a long road ahead and too little for the journey. Please help.”",
    rq3: "“저희 집 지붕이 새는데, 기와 값을 좀 빌려 주시오.”|“Our roof leaks. Could you lend me something for roof tiles?”|「うちの屋根が雨漏りしています。瓦代を少し貸してください。」|“我家屋顶漏雨，借点买瓦的钱吧。”|「我家屋頂漏雨，借點買瓦的錢吧。」|“El tejado de mi casa gotea. ¿Me presta algo para las tejas?”|“O telhado da minha casa tem goteiras. Pode me emprestar para as telhas?”|„Unser Dach ist undicht. Leiht mir doch etwas für Dachziegel.“|« Notre toit fuit. Pourriez-vous me prêter de quoi acheter des tuiles ? »|«У нас протекает крыша. Одолжите немного на черепицу.»|“Mái nhà tôi bị dột, xin cho mượn ít tiền mua ngói.”|“Atap rumah kami bocor. Pinjamkan sedikit uang untuk genteng.”|“Evimizin çatısı akıyor. Kiremit için biraz borç verir misiniz?”|„Przecieka nam dach. Pożycz trochę na dachówki.”|“Il tetto di casa perde. Mi presterebbe qualcosa per le tegole?”|«У нас протікає дах. Позичте трохи на черепицю.»|“หลังคาบ้านข้ารั่ว ขอยืมเงินซื้อกระเบื้องหน่อยเถิด”|«سقف بيتنا يقطر. أقرضني شيئًا لثمن القرميد.»|“Our roof leaks. Could you lend me something for roof tiles?”|“Our roof leaks. Could you lend me something for roof tiles?”|“Our roof leaks. Could you lend me something for roof tiles?”|“Our roof leaks. Could you lend me something for roof tiles?”|“Our roof leaks. Could you lend me something for roof tiles?”|“Our roof leaks. Could you lend me something for roof tiles?”|“Our roof leaks. Could you lend me something for roof tiles?”|“Our roof leaks. Could you lend me something for roof tiles?”",
    rq4: "“아이가 아픈데 약값이 없소. 한 번만 살려 주시오.”|“My child is sick and I cannot pay for medicine. Please, just this once.”|「子どもが病気なのに薬代がありません。どうか一度だけお助けを。」|“孩子病了，却没钱买药。求您救一次吧。”|「孩子病了，卻沒錢買藥。求您救一次吧。」|“Mi hijo está enfermo y no tengo para la medicina. Ayúdeme solo esta vez.”|“Meu filho está doente e não tenho como pagar o remédio. Só desta vez, por favor.”|„Mein Kind ist krank, und ich kann die Arznei nicht bezahlen. Bitte, nur dieses eine Mal.“|« Mon enfant est malade et je n’ai pas de quoi payer les remèdes. Rien que cette fois. »|«Ребёнок болен, а на лекарство денег нет. Выручите хоть раз.»|“Con tôi ốm mà không có tiền thuốc. Xin cứu giúp một lần.”|“Anak saya sakit dan tak ada uang untuk obat. Tolonglah sekali ini saja.”|“Çocuğum hasta, ilaç param yok. Ne olur bir kereliğine yardım edin.”|„Dziecko choruje, a nie mam na lekarstwa. Pomóż ten jeden raz.”|“Mio figlio è malato e non ho soldi per le medicine. Mi aiuti solo questa volta.”|«Дитина хвора, а на ліки грошей немає. Виручіть хоч раз.»|“ลูกข้าป่วยแต่ไม่มีเงินค่ายา ช่วยสักครั้งเถิด”|«طفلي مريض ولا مال لدي للدواء. أنقذني هذه المرة فقط.»|“My child is sick and I cannot pay for medicine. Please, just this once.”|“My child is sick and I cannot pay for medicine. Please, just this once.”|“My child is sick and I cannot pay for medicine. Please, just this once.”|“My child is sick and I cannot pay for medicine. Please, just this once.”|“My child is sick and I cannot pay for medicine. Please, just this once.”|“My child is sick and I cannot pay for medicine. Please, just this once.”|“My child is sick and I cannot pay for medicine. Please, just this once.”|“My child is sick and I cannot pay for medicine. Please, just this once.”",
  };
  const FLANGS = (window.TJ_LANG_ORDER1210||['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar']);
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : (typeof LANG === 'string' && LANG ? LANG : 'ko'); } catch (e) { return 'ko'; } };
  const FIDX = () => { const i = FLANGS.indexOf(lang0()); return i < 0 ? 1 : i; };
  function L(k, o) { const row = FTX[k]; if (!row) return k; const a = row.split('|'); let s = a[FIDX()] || a[1] || a[0]; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }
  function knock(vol) { try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ac = new AC(), n = ac.sampleRate * 0.09, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5); const src = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; g.gain.value = vol || 0.5; src.buffer = buf; src.connect(f); f.connect(g); g.connect(ac.destination); src.start(); setTimeout(() => { try { ac.close(); } catch (e) { } }, 400); } catch (e) { } }
  function drawDoll(g, x, y, k, col, pants) { g.fillStyle = col; g.fillRect(x - 12 * k, y - 36 * k, 24 * k, 36 * k); g.fillStyle = pants; g.fillRect(x - 12 * k, y - 14 * k, 24 * k, 14 * k); g.fillStyle = '#d9b48a'; g.beginPath(); g.arc(x, y - 46 * k, 9 * k, 0, 6.3); g.fill(); g.fillStyle = '#3a2a1a'; g.fillRect(x - 9 * k, y - 56 * k, 18 * k, 5 * k); }
  function paint(cv, mode, img) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
    if (img) g.drawImage(img, 0, 0, W, H); else {
      g.fillStyle = '#8a6a44'; g.fillRect(0, 0, W, H); g.fillStyle = '#6f5334'; g.fillRect(0, H * 0.62, W, H * 0.38); g.fillStyle = '#a07a4e'; g.fillRect(W * 0.1, H * 0.62, W * 0.8, 6);       // 나무 받침대
      const near = mode === 'near', k = near ? 1.6 : 0.8, cx = W * 0.5, by = H * (near ? 0.74 : 0.6);
      g.fillStyle = '#5a4026'; g.fillRect(cx - 90 * k, by - 26 * k, 180 * k, 14 * k); g.fillRect(cx - 80 * k, by - 12 * k, 8 * k, 26 * k); g.fillRect(cx + 72 * k, by - 12 * k, 8 * k, 26 * k);   // 형틀
      g.fillStyle = '#c9b184'; g.fillRect(cx - 60 * k, by - 40 * k, 120 * k, 14 * k);                                                         // 엎드린 인형(바지 입음, 상처·피 없음)
      g.fillStyle = '#d9b48a'; g.beginPath(); g.arc(cx - 70 * k, by - 34 * k, 8 * k, 0, 6.3); g.fill();
      g.fillStyle = '#5b6b86'; g.fillRect(cx + 4 * k, by - 40 * k, 56 * k, 14 * k);
      drawDoll(g, cx + 105 * k, by + 2 * k, k, '#7a2f2f', '#3a3a3a');                                                                        // 포졸 인형
      g.strokeStyle = '#4a321c'; g.lineWidth = 5 * k; g.beginPath(); g.moveTo(cx + 105 * k, by - 40 * k); g.lineTo(cx + 105 * k, by - 100 * k); g.stroke();   // 치켜든 곤장(정지)
    }
  }
  function flogWood(rec) {
    try {
      const old = document.getElementById('flog1209'); if (old) old.remove();
      const ov = document.createElement('div'); ov.id = 'flog1209'; ov.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:rgba(15,10,5,0.86);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:inherit;color:#f3e6c8';
      const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; cv.style.cssText = 'max-width:92vw;border:4px solid #5a4026;border-radius:6px'; const cap = document.createElement('div'); cap.style.cssText = 'margin:14px;font-size:20px;text-align:center;max-width:80vw;min-height:56px';
      const ok = document.createElement('button'); ok.textContent = L('flog_ok'); ok.style.cssText = 'padding:8px 28px;font-size:16px;visibility:hidden'; ov.appendChild(cv); ov.appendChild(cap); ov.appendChild(ok); document.body.appendChild(ov);
      let img = null; const im = new Image(); im.onload = () => { img = im; paint(cv, 'near', img); }; im.src = 'img/flog_scene.webp';
      paint(cv, 'near', img); cap.textContent = L('flog_s1');
      const done = () => { try { ov.remove(); } catch (e) { } const t = L('flog_done', { n: rec.name || '' }); G.news.push(t); };
      ok.onclick = done; const hits = 1 + Math.floor(Math.random() * 2);
      setTimeout(() => { paint(cv, 'far', img); cap.textContent = ''; }, 1800);
      for (let i = 0; i < hits; i++) setTimeout(() => { knock(0.5); cap.textContent = L('flog_s2'); }, 2600 + i * 900);
      setTimeout(() => { cap.textContent = L('flog_s3'); ok.style.visibility = 'visible'; }, 2600 + hits * 900 + 500);
    } catch (e) { flogDefault(rec); }
  }
  function flogDefault(rec) { const t = L('flog_done', { n: rec.name || '' }); try { G.news.push(t); toast(t); } catch (e) { } }

  /* ---------- 곤장치기(태형): 영주·왕·사또 이상만. 기존 People1209 의 doFlog·flogScene 을 그대로 부른다(없는 판은 위 대체판) ---------- */
  function flogLabel() { try { return FLANGS && FLANGS[FIDX()] !== 'ko' ? (FTX.a_flog.split('|')[FIDX()] || '태형') : '곤장치기'; } catch (e) { return '곤장치기'; } }
  function flogOk(c) { try { if (window.People1209 && typeof People1209.flogOk === 'function') return !!People1209.flogOk(c); return !!(G.king || (G.p && G.p.rank >= 3) || (c && c.owner === 'player')); } catch (e) { return false; } }
  async function flog(w, pp, who, c) {
    const rec = { seed: pp.seed, sex: pp.sex, age: pp.age, job: pp.job, name: pp.n, cityId: c.id };
    if (window.People1209 && typeof People1209.flog === 'function') { People1209.flog(rec, c); }
    else { st().fav[pp.seed] = Math.max(TUNE.FAV_MIN, (st().fav[pp.seed] || 0) - 15); try { if (typeof addFear === 'function') addFear(0.8); } catch (e) { } try { G.p.flogN = (G.p.flogN || 0) + 1; } catch (e) { } flogWood(rec); }
    st().flogged[pp.seed] = today();           // 맞은 사람: 끌려가고, 다시 마주치면 피한다
    sceneImg('dragged', pp.sex);
    reactMove(w, w.sp || 0.4, 'dragged');
    await new Promise(r => { const iv = setInterval(() => { if (!document.getElementById('flog1209')) { clearInterval(iv); r(); } }, 300); setTimeout(() => { clearInterval(iv); r(); }, 12000); });
  }
  const FLEE_DAYS = 30;   // 임시: 맞은 사람이 이 기간(일) 동안 마주치면 피한다

  /* ---------- 호통치기 ---------- */
  /* ---------- 장면 그림 칸(12/10): img/pfx/<장면>_<m|f>.webp 가 있으면 잠깐 띄우고, 없으면 아무 일 없이 지나간다 ---------- */
  const SCENE_MS = 1500;   // 임시: 그림이 떠 있는 시간
  function sceneImg(scene, sex) {
    return new Promise(res => {
      try {
        const src = 'img/pfx/' + scene + '_' + (sex === 'f' ? 'f' : 'm') + '.webp'; const im = new Image();
        im.onload = () => { const o = document.createElement('div'); o.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);pointer-events:none';
          im.style.cssText = 'max-width:80vw;max-height:70vh;border-radius:8px;box-shadow:0 4px 24px #000'; o.appendChild(im); document.body.appendChild(o); setTimeout(() => { o.remove(); res(true); }, SCENE_MS); };
        im.onerror = () => res(false); im.src = src;
      } catch (e) { res(false); }
    });
  }
  window.PFX1210_SCENE = sceneImg;

  async function scold(w, pp, who) {
    await sceneImg('scold', pp.sex);
    const s = st(), now = today(), rec = s.scold[pp.seed] || { n: 0, day: -999 };
    const repeat = (now - rec.day) <= TUNE.SCOLD_REPEAT_DAYS ? rec.n : 0;
    const factor = Math.max(TUNE.SCOLD_MIN_FACTOR, Math.pow(TUNE.SCOLD_REPEAT_DECAY, repeat));
    s.scold[pp.seed] = { n: repeat + 1, day: now };
    const shout = pp.sex === 'f' ? SCOLD_F : SCOLD_M;
    try { sfx('crowd'); } catch (e) {}
    playVoice(pp.sex === 'f' ? 'scold_nyeon' : 'scold_nom');   // 호통 더빙(상대 성별: 이놈/이년)
    await say('“' + shout + '”');
    flinch();
    const dv = Math.round(TUNE.SCOLD_FAV * factor), fr = addFav(pp.seed, dv);
    const high = TUNE.HIGH_JOBS.includes(pp.job) || (w && w.k === 'p_yangban');   // 언어판은 직업 이름이 번역돼 있어 걷는 사람 종류(w.k)로도 본다
    let tail = '';
    if (high) { const want = Math.round(TUNE.HIGH_FAME_LOSS * factor) || 1, have = (G.p.fame || 0), loss = Math.min(have, want); try { G.p.fame = have - loss; } catch (e) {} tail = L('high_rumor') + (loss ? L('fame_loss', { n: loss }) : ''); }
    const react = repeat ? L('re_repeat') : ((pp.job === '아이' || (w && w.k === 'p_child')) ? L('re_child') : L('re_flinch'));
    await say(react + ' ' + favText(fr) + tail, who);
    try { sfx('hurt'); } catch (e) {}
  }

  /* ---------- 부탁 · 거절하기 ---------- */
  let declined = false;
  async function request(w, pp, who) {
    const s = st(); if (s.req[pp.seed]) return false;          // 닫힌 부탁은 다시 오지 않는다
    declined = false;
    const ri = Math.floor(Math.random() * REQUESTS.length), txt = FTX['rq' + ri] ? L('rq' + ri) : REQUESTS[ri];
    const k = await ask(txt, [L('opt_decline'), L('opt_accept')], who);      // 거절=왼쪽, 들어주기=오른쪽
    s.req[pp.seed] = 1;                                          // 어느 쪽이든 그 부탁은 닫힌다
    if (k === 1) {
      const cost = TUNE.ACCEPT_COST[0] + Math.floor(Math.random() * (TUNE.ACCEPT_COST[1] - TUNE.ACCEPT_COST[0] + 1));
      if ((G.p.money || 0) < cost) { await say(L('acc_nomoney'), who); return true; }
      G.p.money -= cost; G.p.fame = (G.p.fame || 0) + TUNE.ACCEPT_FAME; const fr = addFav(pp.seed, TUNE.ACCEPT_FAV);
      await say(L('acc_ok', { n: cost }) + favText(fr), who);
    } else {
      declined = true;
      await sceneImg('refuse', pp.sex); const d = pickDecline(), big = d.big || d.t === BIG_DECLINE;
      playVoice(d.voice);
      const dv = big ? TUNE.DECLINE_BIG_FAV : TUNE.DECLINE_FAV, fr = addFav(pp.seed, dv);
      await say('“' + d.t + '”');
      await say((big ? L('turn_big') : L('turn_small')) + ' ' + favText(fr), who);
      if (big) flinch();
    }
    return true;
  }

  /* ---------- 연결: 사람을 누르면 고르기 창 ---------- */
  function hook() {
    if (typeof talkWalker !== 'function' || talkWalker.__pfx1210) return false;
    const _tw = talkWalker;
    const w2 = async function (w) {
      try {
        if (UI.busy) return;
        const c = G.cities[G.p.city]; if (!c) return _tw.apply(this, arguments);
        if (typeof isNightT === 'function' && isNightT()) {          // 밤: 밤 메뉴(말을 건다·보내 준다·약탈한다)에 「호통치기」만 덧붙여 한 창으로
          const pn = walkerPerson(w, c), whon = { n: pn.n + ' (' + pn.job + ')', seed: pn.seed, sex: pn.sex, age: pn.age }; const _ask = ask; let scolded = false, nf = true;
          ask = function (t, o, who) { if (Array.isArray(o) && nf && (o[0] === '말을 건다' || o.length === 3)) { nf = false; return _ask.call(this, t, o.concat([L('opt_scold')]), who).then(async k => { if (k === 3) { scolded = true; UI.busy = true; try { await scold(w, pn, whon); } finally { UI.busy = false; try { refresh(); } catch (e) {} } } return k; }); } return _ask.apply(this, arguments); };
          try { return await _tw.apply(this, arguments); } finally { ask = _ask; }
        }
        const pp = walkerPerson(w, c); const who = { n: pp.n + ' (' + pp.job + ')', seed: pp.seed, sex: pp.sex, age: pp.age };
        { const fd = st().flogged[pp.seed]; if (fd && today() - fd <= FLEE_DAYS) { UI.busy = true; try { await say(L('flee_txt'), who); } finally { UI.busy = false; } reactMove(w, w.sp || 0.4, 'flee'); return; } }
        UI.busy = true; const sp0 = w.sp; w.sp = (sp0 > 0 ? 1 : -1) * 1e-6; w.talk = true; let k;
        try { const canFlog = flogOk(c), opts = canFlog ? [L('opt_close'), flogLabel(), L('opt_scold'), L('opt_talk')] : [L('opt_close'), L('opt_scold'), L('opt_talk')];
          k = await ask(L('face', { job: pp.job, f: st().fav[pp.seed] || 0 }), opts, who); if (!canFlog && k >= 1) k += 1; }   // 닫기 왼쪽 · 말 걸기 맨 오른쪽 (곤장은 권한 있을 때만)   // 닫기 왼쪽, 말 걸기 맨 오른쪽
        finally { w.sp = sp0; w.talk = false; UI.busy = false; }
        if (k === 0) return;
        if (k === 1) { UI.busy = true; w.talk = true; w.sp = (sp0 > 0 ? 1 : -1) * 1e-6; try { await flog(w, pp, who, c); } finally { UI.busy = false; try { refresh(); } catch (e) { } } return; }
        if (k === 2) { UI.busy = true; w.talk = true; w.sp = (sp0 > 0 ? 1 : -1) * 1e-6; try { await scold(w, pp, who); } finally { UI.busy = false; reactMove(w, sp0, 'flinch'); try { refresh(); } catch (e) {} } return; }
        if (Math.random() < TUNE.REQUEST_CHANCE && !st().req[pp.seed]) { UI.busy = true; w.talk = true; w.sp = (sp0 > 0 ? 1 : -1) * 1e-6; let did = false; declined = false; try { did = await request(w, pp, who); } finally { UI.busy = false; if (did && declined) reactMove(w, sp0, 'leave'); else { w.sp = sp0; w.talk = false; } try { refresh(); } catch (e) {} } if (did) return; }
      } catch (e) { console.error('[pfx1210]', e); }
      return _tw.apply(this, arguments);
    };
    w2.__pfx1210 = true; talkWalker = w2; return true;
  }
  if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 60) clearInterval(iv); }, 500); }
})();
