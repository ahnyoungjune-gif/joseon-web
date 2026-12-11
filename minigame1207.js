/* ==== minigame1207.js (12/07 사용자): 미니게임 공통 틀 + 사냥터 무예 연습 + 장터 흥정
   틀: window.Minigame1207 — session(창) · timingBar(타이밍 바) · reaction(반응 속도) · mash(연타) · choice(고르기) · battle(문제 맞히고 공격 고르는 배틀) · result(결과 창)
       게임 함수는 0~1 점수(배틀은 결과 객체)를 Promise 로 돌려준다. 「건너뛰기」를 누르면 null → 부르는 쪽이 기존 확률 판정(자동 결과)을 쓴다.
   무예(무과 종목, 고증): 목전(나무 화살 멀리 쏘기) · 철전(무거운 쇠화살) · 기사(말 달리며 활쏘기) · 기창(말 위 창 찌르기) · 격구(말 타고 공 치기, 간단판=연타)
       무력·전술이 높을수록 판정 칸이 넓고 반응 여유가 길다.
   사냥터: 「무예 연습」 — 상금·명성 없음, 하루·체력 소모, 점수에 따라 무력이 조금 는다.
   장터: 교역 창에 「흥정하기」 — 점수 × 상한(매력·화술·상업으로 5~15%) = 그날 그 장터 할인/웃돈. 실패하면 그날 그 장터 흥정 불가.
         오늘 흥정으로 산 물건은 웃돈 없이 팔리고, 웃돈 받고 판 물건은 할인 없이 산다 (되사고팔기 돈 불리기 막기). 교역 하루 소비 규칙은 그대로.
   game.js(또는 game_xx.js 묶음) 뒤, gwageo1207.js 앞에 불러야 한다. 글은 18개 언어. */
(function () {
'use strict';
const LANGS = (window.TJ_LANG_ORDER1210||['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar']);
const FALLBACK_IDX = 1;
const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
const IDX = () => Math.max(0, LANGS.indexOf(lang()));
function pickLang(row) { if (!row) return ''; const a = String(row).split('|'); return a[IDX()] || a[FALLBACK_IDX] || a[0]; }
function fill(s, o) { if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }
const DICT = {};
function addDict(d) { if (d) Object.assign(DICT, d); }
/* 12/09 조사 자동 선택: 「꿩을(를)」→「꿩을」·「멧돼지를」 (받침 따라 을/를·이/가·은/는·과/와·으로/로). 한국어 표식이 있을 때만 바뀐다. */
function josa(s) {
  if (typeof s !== 'string' || s.indexOf('(') < 0) return s;
  return s.replace(/([가-힣0-9A-Za-z])(을\(를\)|를\(을\)|이\(가\)|가\(이\)|은\(는\)|는\(은\)|과\(와\)|와\(과\)|으로\(로\)|로\(으로\))/g, (m, c, p) => {
    const code = c.charCodeAt(0); let has = false, rieul = false;
    if (code >= 0xAC00 && code <= 0xD7A3) { const j = (code - 0xAC00) % 28; has = j > 0; rieul = j === 8; }
    else if (c >= '0' && c <= '9') { has = '013678'.indexOf(c) >= 0; rieul = c === '1' || c === '7' || c === '8'; }
    const k = p.slice(0, p.indexOf('(')), base = k === '을' || k === '를' ? 0 : k === '이' || k === '가' ? 1 : k === '은' || k === '는' ? 2 : k === '과' || k === '와' ? 3 : 4;
    return c + (['를을'.charAt(has ? 1 : 0), '가이'.charAt(has ? 1 : 0), '는은'.charAt(has ? 1 : 0), '와과'.charAt(has ? 1 : 0), (has && !rieul) ? '으로' : '로'][base]);
  });
}
function L(k, o) { return josa(fill(pickLang(DICT[k]) || k, o)); }

/* ---------- 상수 ---------- */
const OVERLAY_Z = 9000;
const ROUND_PAUSE_MS = 900;
const ROUND_TIMEOUT_MS = 8000;
const MSG_MS = 1300;
const PCT = 100;
const STAT_MAX = 100;
const TWO_PI = Math.PI * 2;
const BAR_IN_ZONE_MIN = 0.5;
const REACT_WAIT_MIN_MS = 900;
const REACT_WAIT_MAX_MS = 2600;
const REACT_FAST_MS = 220;
const TICK_MS = 100;
const MS_PER_SEC = 1000;
const GUARD_MULT = 0.5;
const MIN_DMG = 1;
const STRUCK_OPACITY = '0.35';
const TIMER_WARN_SEC = 5;
const KEY_PRESS = [' ', 'Enter', 'Spacebar'];

// 무예 종목 (무과 · 사냥터 연습 공통)
const MARTIAL = {
  mok:     { kind: 'bar',   name: 'ev_mok',     rounds: 2, speed: 0.7,  zoneW: 0.14, wind: true },
  cheol:   { kind: 'bar',   name: 'ev_cheol',   rounds: 2, speed: 1.0,  zoneW: 0.11, wind: true },
  jav:     { kind: 'bar',   name: 'ev_jav',     rounds: 3 },   // 12/08 철전 → 창던지기(무대 mgscene1208 jav)
  gisa:    { kind: 'bar',   name: 'ev_gisa',    rounds: 3, speed: 0.8,  zoneW: 0.13, zoneAmp: 0.3, zoneSpeed: 0.35 },
  gichang: { kind: 'react', name: 'ev_gichang', rounds: 10, windowMs: 420 },   // 12/08 사용자 「10번은 해야지」
  gyeokgu: { kind: 'mash',  name: 'ev_gyeokgu', seconds: 5, target: 35 },
  jochong: { kind: 'musket', name: 'jc_ev' }
};
const MARTIAL_ORDER = ['mok', 'jav', 'gisa', 'gichang', 'gyeokgu'];   // 12/08: 철전 → 창던지기
// 조총: 거리별 과녁(12/08 장전 단계 없앰) (갑오개혁 뒤 무과 · 조총 테크/소지 때 사냥터 연습)
const MUSKET_STEPS = ['jc_s1', 'jc_s2', 'jc_s3', 'jc_s4'];
const MUSKET_SHOTS = [
  { label: 'jc_d1', zoneW: 0.16, speed: 0.8, sway: 0.18, swaySpeed: 0.5 },
  { label: 'jc_d2', zoneW: 0.12, speed: 0.95, sway: 0.24, swaySpeed: 0.6 },
  { label: 'jc_d3', zoneW: 0.08, speed: 1.1, sway: 0.3, swaySpeed: 0.7 }
];
const MUSKET_LOAD_W = 0.3;
const MUSKET_LOAD_SEC = 12;
const MUSKET_TECH = 'mil_3_0';
const MUSKET_ITEM = '조총';
const STR_ZONE_BONUS = 0.8;
const STR_WINDOW_BONUS = 0.6;
const STR_MASH_EASE = 0.3;
const MARTIAL_STR_W = 2;
const MARTIAL_TAC_W = 1;
const WIND_MAX = 3;
const WIND_SHIFT_PER = 0.07;
const AUTO_STAT_W = 0.7;
const AUTO_RAND_W = 0.3;

// 사냥터 무예 연습
const PRACTICE_STA = 10;
const PRACTICE_DAYS = 1;
const PRACTICE_GROW_BASE = 0.3;
const PRACTICE_GROW_SCORE = 0.7;

// 장터 흥정
const HG_BASE_CAP = 0.05;
const HG_TOP_CAP = 0.15;
const HG_FAIL_SCORE = 0.3;
const HG_ROUNDS = 2;
const HG_SPEED = 0.9;
const HG_ZONE = 0.16;
const HG_AUTO_STAT = 0.6;
const HG_AUTO_RAND = 0.3;
const HG_PCT_DIGITS = 10;

// 키 → 'ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar'
addDict({
 skip:'건너뛰기|Skip|スキップ|跳过|跳過|Saltar|Pular|Überspringen|Passer|Пропустить|Bỏ qua|Lewati|Atla|Pomiń|Salta|Пропустити|ข้าม|تخطٍّ|छोड़ें|Skip|Skip|Skip|Skip|Skip|Skip|Skip',
 press:'지금! · 엔터|Now! · Enter|今だ！ · エンター|就是现在！ · 回车|就是現在！ · Enter鍵|¡Ya! · Intro|Agora! · Enter|Jetzt! · Eingabetaste|Maintenant ! · Entrée|Сейчас! · Enter|Ngay! · Enter|Sekarang! · Enter|Şimdi! · Enter|Teraz! · Enter|Ora! · Invio|Зараз! · Enter|ตอนนี้! · Enter|الآن! · Enter|अभी! · Enter|Now! · Enter|Now! · Enter|Now! · Enter|Now! · Enter|Now! · Enter|Now! · Enter|Now! · Enter',
 bar_ins:'바늘이 붉은 과녁 칸 가운데 올 때 누른다|Press when the needle is in the middle of the red target|針が赤い的の真ん中に来たら押す|指针到红色靶区中间时按下|指針到紅色靶區中間時按下|Pulsa cuando la aguja esté en el centro del blanco rojo|Aperte quando o ponteiro estiver no meio do alvo vermelho|Drücke, wenn die Nadel mitten im roten Ziel ist|Appuyez quand l’aiguille est au centre de la cible rouge|Жми, когда стрелка в центре красной мишени|Bấm khi kim ở giữa vùng bia đỏ|Tekan saat jarum di tengah sasaran merah|İbre kırmızı hedefin ortasındayken bas|Naciśnij, gdy wskazówka jest na środku czerwonego celu|Premi quando l’ago è al centro del bersaglio rosso|Тисни, коли стрілка в центрі червоної мішені|กดเมื่อเข็มอยู่กลางเป้าสีแดง|اضغط حين تكون الإبرة في وسط الهدف الأحمر|सूई लाल लक्ष्य खाने के बीच आए तो दबाएँ|Press when the needle is in the middle of the red target|Press when the needle is in the middle of the red target|Press when the needle is in the middle of the red target|Press when the needle is in the middle of the red target|Press when the needle is in the middle of the red target|Press when the needle is in the middle of the red target|Press when the needle is in the middle of the red target',
 wind:'바람 {w}|Wind {w}|風 {w}|风 {w}|風 {w}|Viento {w}|Vento {w}|Wind {w}|Vent {w}|Ветер {w}|Gió {w}|Angin {w}|Rüzgâr {w}|Wiatr {w}|Vento {w}|Вітер {w}|ลม {w}|الريح {w}|हवा {w}|Wind {w}|Wind {w}|Wind {w}|Wind {w}|Wind {w}|Wind {w}|Wind {w}',
 calm:'잔잔함|calm|無風|无风|無風|calma|calmo|still|calme|штиль|lặng|tenang|durgun|cisza|calma|штиль|สงบ|هادئة|शांत|calm|calm|calm|calm|calm|calm|calm',
 round:'{i}/{n}회|Try {i}/{n}|{i}/{n}回|第{i}/{n}次|第{i}/{n}次|Intento {i}/{n}|Tentativa {i}/{n}|Versuch {i}/{n}|Essai {i}/{n}|Попытка {i}/{n}|Lượt {i}/{n}|Percobaan {i}/{n}|Deneme {i}/{n}|Próba {i}/{n}|Tentativo {i}/{n}|Спроба {i}/{n}|ครั้งที่ {i}/{n}|المحاولة {i}/{n}|प्रयास {i}/{n}|Try {i}/{n}|Try {i}/{n}|Try {i}/{n}|Try {i}/{n}|Try {i}/{n}|Try {i}/{n}|Try {i}/{n}',
 pts:'{s}점|{s} pts|{s}点|{s}分|{s}分|{s} ptos|{s} pts|{s} Pkt|{s} pts|{s} очк.|{s} điểm|{s} poin|{s} puan|{s} pkt|{s} punti|{s} бал.|{s} คะแนน|{s} نقطة|{s} अंक|{s} pts|{s} pts|{s} pts|{s} pts|{s} pts|{s} pts|{s} pts',
 total:'종합 {s}점|Total {s} pts|総合 {s}点|总分 {s}|總分 {s}|Total {s} ptos|Total {s} pts|Gesamt {s} Pkt|Total {s} pts|Итого {s}|Tổng {s} điểm|Total {s} poin|Toplam {s} puan|Razem {s} pkt|Totale {s} punti|Разом {s}|รวม {s} คะแนน|المجموع {s}|कुल {s} अंक|Total {s} pts|Total {s} pts|Total {s} pts|Total {s} pts|Total {s} pts|Total {s} pts|Total {s} pts',
 wait:'기다려라...|Wait...|待て……|等一等……|等一等……|Espera...|Espere...|Warte...|Attendez...|Жди...|Chờ đã...|Tunggu...|Bekle...|Czekaj...|Aspetta...|Чекай...|รอก่อน...|انتظر...|प्रतीक्षा करें...|Wait...|Wait...|Wait...|Wait...|Wait...|Wait...|Wait...',
 go:'찔러라!|Strike!|突け！|刺！|刺！|¡Ataca!|Golpeie!|Stoß!|Frappez !|Коли!|Đâm!|Tusuk!|Vur!|Pchnij!|Colpisci!|Коли!|แทง!|اطعن!|भोंकें!|Strike!|Strike!|Strike!|Strike!|Strike!|Strike!|Strike!',
 early:'너무 일렀다!|Too early!|早すぎた！|太早了！|太早了！|¡Demasiado pronto!|Cedo demais!|Zu früh!|Trop tôt !|Слишком рано!|Sớm quá!|Terlalu cepat!|Çok erken!|Za wcześnie!|Troppo presto!|Зарано!|เร็วเกินไป!|مبكر جدًا!|बहुत जल्दी!|Too early!|Too early!|Too early!|Too early!|Too early!|Too early!|Too early!',
 react_ins:'「찔러라!」가 뜨면 바로 누른다 · 엔터|Press as soon as Strike! appears · Enter|「突け！」が出たらすぐ押す · エンター|出现「刺！」立刻按下 · 回车|出現「刺！」立刻按下 · Enter鍵|Pulsa en cuanto aparezca ¡Ataca! · Intro|Aperte assim que aparecer Golpeie! · Enter|Drücke sofort, wenn Stoß! erscheint · Eingabetaste|Appuyez dès que Frappez ! s’affiche · Entrée|Жми, как только появится «Коли!» · Enter|Bấm ngay khi hiện Đâm! · Enter|Tekan begitu muncul Tusuk! · Enter|Vur! çıkınca hemen bas · Enter|Naciśnij, gdy pojawi się Pchnij! · Enter|Premi appena compare Colpisci! · Invio|Тисни, щойно з’явиться «Коли!» · Enter|กดทันทีเมื่อขึ้นคำว่า แทง! · Enter|اضغط فور ظهور «اطعن!» · Enter|「भोंकें!」 दिखते ही दबाएँ · Enter|Press as soon as Strike! appears · Enter|Press as soon as Strike! appears · Enter|Press as soon as Strike! appears · Enter|Press as soon as Strike! appears · Enter|Press as soon as Strike! appears · Enter|Press as soon as Strike! appears · Enter|Press as soon as Strike! appears · Enter',
 mash_ins:'시간 안에 최대한 많이 누른다 · 엔터·클릭|Press as many times as you can in time · Enter or click|時間内にできるだけ多く押す · エンター・クリック|限时内尽量多按 · 回车或点击|限時內盡量多按 · Enter鍵或點擊|Pulsa tantas veces como puedas · Intro o clic|Aperte o máximo que puder · Enter ou clique|Drücke so oft du kannst · Eingabetaste oder Klick|Appuyez le plus possible · Entrée ou clic|Жми как можно чаще · Enter или клик|Bấm càng nhiều càng tốt · Enter hoặc nhấp|Tekan sebanyak mungkin · Enter atau klik|Süre içinde olabildiğince çok bas · Enter ya da tık|Naciskaj jak najczęściej · Enter lub klik|Premi più volte che puoi · Invio o clic|Тисни якомога частіше · Enter або клік|กดให้มากที่สุดในเวลาที่กำหนด · Enter หรือคลิก|اضغط أكثر ما يمكن في الوقت · Enter أو نقرة|समय रहते जितनी बार हो सके दबाएँ · Enter·क्लिक|Press as many times as you can in time · Enter or click|Press as many times as you can in time · Enter or click|Press as many times as you can in time · Enter or click|Press as many times as you can in time · Enter or click|Press as many times as you can in time · Enter or click|Press as many times as you can in time · Enter or click|Press as many times as you can in time · Enter or click',
 mash_btn:'친다!|Hit!|打つ！|击球！|擊球！|¡Golpe!|Bater!|Schlag!|Frappe !|Удар!|Đánh!|Pukul!|Vur!|Uderz!|Colpo!|Удар!|ตี!|اضرب!|मारें!|Hit!|Hit!|Hit!|Hit!|Hit!|Hit!|Hit!',
 secs:'{s}초|{s}s|{s}秒|{s}秒|{s}秒|{s} s|{s} s|{s} s|{s} s|{s} с|{s} giây|{s} dtk|{s} sn|{s} s|{s} s|{s} с|{s} วินาที|{s} ث|{s} सेकंड|{s}s|{s}s|{s}s|{s}s|{s}s|{s}s|{s}s',
 ok:'확인|OK|OK|确定|確定|Aceptar|OK|OK|OK|ОК|OK|OK|Tamam|OK|OK|ОК|ตกลง|حسنًا|ठीक है|OK|OK|OK|OK|OK|OK|OK',
 ans:'정답: {a}|Answer: {a}|正解：{a}|正确答案：{a}|正確答案：{a}|Respuesta: {a}|Resposta: {a}|Antwort: {a}|Réponse : {a}|Ответ: {a}|Đáp án: {a}|Jawaban: {a}|Cevap: {a}|Odpowiedź: {a}|Risposta: {a}|Відповідь: {a}|คำตอบ: {a}|الإجابة: {a}|सही उत्तर: {a}|Answer: {a}|Answer: {a}|Answer: {a}|Answer: {a}|Answer: {a}|Answer: {a}|Answer: {a}',
 timeup:'시간이 다 되었다!|Time is up!|時間切れ！|时间到！|時間到！|¡Se acabó el tiempo!|Acabou o tempo!|Zeit abgelaufen!|Temps écoulé !|Время вышло!|Hết giờ!|Waktu habis!|Süre doldu!|Koniec czasu!|Tempo scaduto!|Час вийшов!|หมดเวลา!|انتهى الوقت!|समय समाप्त!|Time is up!|Time is up!|Time is up!|Time is up!|Time is up!|Time is up!|Time is up!',
 right:'맞았다!|Correct!|正解！|答对了！|答對了！|¡Correcto!|Correto!|Richtig!|Exact !|Верно!|Đúng rồi!|Benar!|Doğru!|Dobrze!|Esatto!|Правильно!|ถูกต้อง!|صحيح!|सही!|Correct!|Correct!|Correct!|Correct!|Correct!|Correct!|Correct!',
 me:'나|Me|自分|我|我|Yo|Eu|Ich|Moi|Я|Tôi|Aku|Ben|Ja|Io|Я|ฉัน|أنا|मैं|Me|Me|Me|Me|Me|Me|Me',
 logic:'논리|Logic|論理|论理|論理|Lógica|Lógica|Logik|Logique|Логика|Lý lẽ|Logika|Mantık|Logika|Logica|Логіка|ตรรกะ|المنطق|तर्कशक्ति|Logic|Logic|Logic|Logic|Logic|Logic|Logic',
 bt_pick:'공격할 수를 고른다|Choose your argument|攻めの手を選ぶ|选择进攻方式|選擇進攻方式|Elige tu argumento|Escolha seu argumento|Wähle dein Argument|Choisissez votre argument|Выбери довод|Chọn lý lẽ|Pilih argumen|Argümanını seç|Wybierz argument|Scegli l’argomento|Обери аргумент|เลือกข้อโต้แย้ง|اختر حجتك|हमले का तर्क चुनें|Choose your argument|Choose your argument|Choose your argument|Choose your argument|Choose your argument|Choose your argument|Choose your argument',
 bt_hit:'{foe}의 논리가 {d} 꺾였다!|{foe} loses {d} logic!|{foe}の論理が{d}崩れた！|{foe}的论理被削去{d}！|{foe}的論理被削去{d}！|¡{foe} pierde {d} de lógica!|{foe} perde {d} de lógica!|{foe} verliert {d} Logik!|{foe} perd {d} de logique !|{foe} теряет {d} логики!|{foe} mất {d} lý lẽ!|{foe} kehilangan {d} logika!|{foe} {d} mantık kaybetti!|{foe} traci {d} logiki!|{foe} perde {d} di logica!|{foe} втрачає {d} логіки!|{foe} เสียตรรกะ {d}!|{foe} يخسر {d} من المنطق!|{foe} की तर्कशक्ति {d} घटी!|{foe} loses {d} logic!|{foe} loses {d} logic!|{foe} loses {d} logic!|{foe} loses {d} logic!|{foe} loses {d} logic!|{foe} loses {d} logic!|{foe} loses {d} logic!',
 bt_hurt:'{foe}의 반론! 나의 논리 -{d}|{foe} counters! Your logic -{d}|{foe}の反論！自分の論理 -{d}|{foe}反驳！我的论理 -{d}|{foe}反駁！我的論理 -{d}|¡{foe} replica! Tu lógica -{d}|{foe} rebate! Sua lógica -{d}|{foe} kontert! Deine Logik -{d}|{foe} réplique ! Votre logique -{d}|{foe} возражает! Твоя логика -{d}|{foe} phản bác! Lý lẽ của bạn -{d}|{foe} membantah! Logikamu -{d}|{foe} karşı çıktı! Mantığın -{d}|{foe} ripostuje! Twoja logika -{d}|{foe} ribatte! La tua logica -{d}|{foe} заперечує! Твоя логіка -{d}|{foe} โต้กลับ! ตรรกะของคุณ -{d}|{foe} يردّ! منطقك -{d}|{foe} का प्रतिवाद! अपनी तर्कशक्ति -{d}|{foe} counters! Your logic -{d}|{foe} counters! Your logic -{d}|{foe} counters! Your logic -{d}|{foe} counters! Your logic -{d}|{foe} counters! Your logic -{d}|{foe} counters! Your logic -{d}|{foe} counters! Your logic -{d}',
 bt_win:'{foe}를 말로 이겼다!|You out-argued {foe}!|{foe}を論破した！|驳倒了{foe}！|駁倒了{foe}！|¡Venciste a {foe} con argumentos!|Você venceu {foe} no debate!|Du hast {foe} widerlegt!|Vous avez réfuté {foe} !|Ты переспорил: {foe}!|Bạn đã hùng biện thắng {foe}!|Kau mengalahkan {foe} dalam debat!|{foe} karşısında tartışmayı kazandın!|Pokonałeś {foe} w sporze!|Hai battuto {foe} nel dibattito!|Ти переспорив: {foe}!|คุณโต้ชนะ {foe}!|تفوّقت في الجدال على {foe}!|{foe} को बहस में हराया!|You out-argued {foe}!|You out-argued {foe}!|You out-argued {foe}!|You out-argued {foe}!|You out-argued {foe}!|You out-argued {foe}!|You out-argued {foe}!',
 bt_lost:'논리가 바닥났다...|Your logic is exhausted...|論理が尽きた……|论理耗尽了……|論理耗盡了……|Te quedaste sin argumentos...|Seus argumentos acabaram...|Deine Logik ist erschöpft...|Votre logique est à bout...|Доводы иссякли...|Hết lý lẽ rồi...|Logikamu habis...|Mantığın tükendi...|Zabrakło ci argumentów...|La tua logica è esaurita...|Аргументи вичерпано...|ตรรกะหมดแล้ว...|نفد منطقك...|तर्कशक्ति समाप्त हो गई...|Your logic is exhausted...|Your logic is exhausted...|Your logic is exhausted...|Your logic is exhausted...|Your logic is exhausted...|Your logic is exhausted...|Your logic is exhausted...',
 bt_sum:'이긴 상대 {b}/{n} · 남은 논리 {h}|Beaten {b}/{n} · Logic left {h}|勝った相手 {b}/{n} · 残り論理 {h}|胜 {b}/{n} · 剩余论理 {h}|勝 {b}/{n} · 剩餘論理 {h}|Vencidos {b}/{n} · Lógica restante {h}|Vencidos {b}/{n} · Lógica restante {h}|Besiegt {b}/{n} · Logik übrig {h}|Battus {b}/{n} · Logique restante {h}|Побеждено {b}/{n} · Осталось логики {h}|Thắng {b}/{n} · Lý lẽ còn {h}|Dikalahkan {b}/{n} · Sisa logika {h}|Yenilen {b}/{n} · Kalan mantık {h}|Pokonani {b}/{n} · Pozostała logika {h}|Battuti {b}/{n} · Logica rimasta {h}|Переможено {b}/{n} · Залишок логіки {h}|ชนะ {b}/{n} · ตรรกะเหลือ {h}|هزمت {b}/{n} · المنطق المتبقي {h}|हराए प्रतिद्वंद्वी {b}/{n} · शेष तर्कशक्ति {h}|Beaten {b}/{n} · Logic left {h}|Beaten {b}/{n} · Logic left {h}|Beaten {b}/{n} · Logic left {h}|Beaten {b}/{n} · Logic left {h}|Beaten {b}/{n} · Logic left {h}|Beaten {b}/{n} · Logic left {h}|Beaten {b}/{n} · Logic left {h}',
 ev_mok:'목전|Mokjeon|木箭|木箭|木箭|Mokjeon|Mokjeon|Mokjeon|Mokjeon|Мокчон|Mộc tiễn|Mokjeon|Mokjeon|Mokjeon|Mokjeon|Мокчон|มกจอน|موكجون|मोक्जॉन|Mokjeon|Mokjeon|Mokjeon|Mokjeon|Mokjeon|Mokjeon|Mokjeon',
 ev_jav:'창던지기|Javelin throw|槍投げ|掷枪|擲槍|Lanzamiento de jabalina|Lançamento de dardo|Speerwurf|Lancer du javelot|Метание копья|Ném lao|Lempar lembing|Cirit atma|Rzut oszczepem|Lancio del giavellotto|Метання списа|พุ่งหลาว|رمي الرمح|भाला फेंक|Javelin throw|Javelin throw|Javelin throw|Javelin throw|Javelin throw|Javelin throw|Javelin throw',
 ev_cheol:'철전|Cheoljeon|鉄箭|铁箭|鐵箭|Cheoljeon|Cheoljeon|Cheoljeon|Cheoljeon|Чхольчон|Thiết tiễn|Cheoljeon|Cheoljeon|Cheoljeon|Cheoljeon|Чхольчон|ชอลจอน|تشولجون|छॉल्जॉन|Cheoljeon|Cheoljeon|Cheoljeon|Cheoljeon|Cheoljeon|Cheoljeon|Cheoljeon',
 ev_gisa:'기사|Gisa|騎射|骑射|騎射|Gisa|Gisa|Gisa|Gisa|Киса|Kỵ xạ|Gisa|Gisa|Gisa|Gisa|Кіса|คีซา|غيسا|गीसा|Gisa|Gisa|Gisa|Gisa|Gisa|Gisa|Gisa',
 ev_gichang:'기창|Gichang|騎槍|骑枪|騎槍|Gichang|Gichang|Gichang|Gichang|Кичхан|Kỵ thương|Gichang|Gichang|Gichang|Gichang|Кічхан|คีชัง|غيتشانغ|गीछांग|Gichang|Gichang|Gichang|Gichang|Gichang|Gichang|Gichang',
 ev_gyeokgu:'격구|Gyeokgu|撃毬|击球|擊毬|Gyeokgu|Gyeokgu|Gyeokgu|Gyeokgu|Кёкку|Kích cầu|Gyeokgu|Gyeokgu|Gyeokgu|Gyeokgu|Кьокку|คย็อกกู|غيوكغو|ग्यॉक्गु|Gyeokgu|Gyeokgu|Gyeokgu|Gyeokgu|Gyeokgu|Gyeokgu|Gyeokgu',
 pr_btn:'무예 연습|Martial practice|武芸の稽古|武艺练习|武藝練習|Práctica marcial|Treino marcial|Kampfübung|Entraînement martial|Воинская тренировка|Luyện võ|Latihan bela diri|Dövüş talimi|Trening walki|Allenamento marziale|Військове тренування|ฝึกยุทธ์|تدريب قتالي|युद्धकला अभ्यास|Martial practice|Martial practice|Martial practice|Martial practice|Martial practice|Martial practice|Martial practice',
 pr_title:'사냥터 · 무예 연습|Hunting grounds · Martial practice|狩場 · 武芸の稽古|猎场 · 武艺练习|獵場 · 武藝練習|Coto de caza · Práctica marcial|Campo de caça · Treino marcial|Jagdgebiet · Kampfübung|Terrain de chasse · Entraînement|Охотничьи угодья · Тренировка|Bãi săn · Luyện võ|Tempat berburu · Latihan|Av sahası · Talim|Teren łowiecki · Trening|Riserva di caccia · Allenamento|Мисливські угіддя · Тренування|ลานล่าสัตว์ · ฝึกยุทธ์|أرض الصيد · تدريب|शिकारगाह · युद्धकला अभ्यास|Hunting grounds · Martial practice|Hunting grounds · Martial practice|Hunting grounds · Martial practice|Hunting grounds · Martial practice|Hunting grounds · Martial practice|Hunting grounds · Martial practice|Hunting grounds · Martial practice',
 pr_pick:'연습할 종목을 고른다 (상금·명성 없음)|Choose an event to practice (no prize or fame)|稽古する種目を選ぶ（賞金・名声なし）|选择要练习的项目（无奖金和名声）|選擇要練習的項目（無獎金和名聲）|Elige una prueba (sin premio ni fama)|Escolha uma prova (sem prêmio nem fama)|Wähle eine Disziplin (kein Preis, kein Ruhm)|Choisissez une épreuve (ni prix ni renom)|Выбери дисциплину (без награды и славы)|Chọn môn luyện (không thưởng, không danh tiếng)|Pilih cabang (tanpa hadiah dan ketenaran)|Bir dal seç (ödül ve şöhret yok)|Wybierz konkurencję (bez nagrody i sławy)|Scegli una prova (niente premi né fama)|Обери дисципліну (без нагороди й слави)|เลือกวิชาที่จะฝึก (ไม่มีรางวัลและชื่อเสียง)|اختر فرعًا للتدريب (بلا جائزة ولا شهرة)|अभ्यास का खेल चुनें (इनाम या प्रतिष्ठा नहीं)|Choose an event to practice (no prize or fame)|Choose an event to practice (no prize or fame)|Choose an event to practice (no prize or fame)|Choose an event to practice (no prize or fame)|Choose an event to practice (no prize or fame)|Choose an event to practice (no prize or fame)|Choose an event to practice (no prize or fame)',
 pr_done:'연습을 마쳤다. {ev} {s}점|Practice done. {ev}: {s} pts|稽古を終えた。{ev} {s}点|练习结束。{ev} {s}分|練習結束。{ev} {s}分|Práctica terminada. {ev}: {s} ptos|Treino concluído. {ev}: {s} pts|Übung beendet. {ev}: {s} Pkt|Entraînement terminé. {ev} : {s} pts|Тренировка окончена. {ev}: {s}|Luyện xong. {ev}: {s} điểm|Latihan selesai. {ev}: {s} poin|Talim bitti. {ev}: {s} puan|Trening zakończony. {ev}: {s} pkt|Allenamento finito. {ev}: {s} punti|Тренування завершено. {ev}: {s}|ฝึกเสร็จแล้ว {ev} {s} คะแนน|انتهى التدريب. {ev}: {s}|अभ्यास पूरा। {ev} {s} अंक|Practice done. {ev}: {s} pts|Practice done. {ev}: {s} pts|Practice done. {ev}: {s} pts|Practice done. {ev}: {s} pts|Practice done. {ev}: {s} pts|Practice done. {ev}: {s} pts|Practice done. {ev}: {s} pts',
 hg_btn:'흥정하기|Haggle|値切る|讨价还价|討價還價|Regatear|Pechinchar|Feilschen|Marchander|Торговаться|Mặc cả|Tawar-menawar|Pazarlık et|Targuj się|Contratta|Торгуватися|ต่อราคา|ساوِم|मोलभाव करें|Haggle|Haggle|Haggle|Haggle|Haggle|Haggle|Haggle',
 hg_title:'장터 흥정|Market haggling|市場の値切り|集市讨价还价|市集討價還價|Regateo en el mercado|Pechincha na feira|Feilschen auf dem Markt|Marchandage au marché|Торг на рынке|Mặc cả ở chợ|Tawar-menawar di pasar|Pazar pazarlığı|Targowanie na targu|Contrattazione al mercato|Торг на ринку|ต่อราคาในตลาด|المساومة في السوق|बाज़ार में मोलभाव|Market haggling|Market haggling|Market haggling|Market haggling|Market haggling|Market haggling|Market haggling',
 hg_ins:'상인과 값 줄다리기 — 바늘이 과녁 가운데 올 때 누른다. 상한 {c}% (매력·화술·상업)|Tug-of-war over price: press when the needle is centered. Cap {c}% (charm, speech, commerce)|商人との値段の綱引き — 針が的の真ん中で押す。上限 {c}%（魅力・話術・商業）|与商人拉锯议价——指针到靶心时按下。上限 {c}%（魅力·口才·商业）|與商人拉鋸議價——指針到靶心時按下。上限 {c}%（魅力·口才·商業）|Tira y afloja con el precio: pulsa con la aguja centrada. Tope {c}% (carisma, oratoria, comercio)|Cabo de guerra no preço: aperte com o ponteiro no centro. Limite {c}% (carisma, oratória, comércio)|Preisgerangel: drücke, wenn die Nadel mittig ist. Höchstens {c}% (Charme, Rede, Handel)|Bras de fer sur le prix : appuyez aiguille au centre. Plafond {c} % (charme, éloquence, commerce)|Торг: жми, когда стрелка в центре. Предел {c}% (обаяние, красноречие, торговля)|Giằng co giá: bấm khi kim ở giữa. Tối đa {c}% (sức hút, ăn nói, buôn bán)|Tarik-ulur harga: tekan saat jarum di tengah. Batas {c}% (pesona, bicara, dagang)|Fiyat çekişmesi: ibre ortadayken bas. Üst sınır %{c} (çekicilik, hitabet, ticaret)|Przeciąganie liny o cenę: naciśnij, gdy wskazówka jest na środku. Limit {c}% (urok, wymowa, handel)|Braccio di ferro sul prezzo: premi con l’ago al centro. Tetto {c}% (fascino, parlantina, commercio)|Торг: тисни, коли стрілка в центрі. Межа {c}% (чарівність, красномовство, торгівля)|ชักเย่อราคา: กดเมื่อเข็มอยู่กลาง เพดาน {c}% (เสน่ห์ วาทศิลป์ การค้า)|شدّ وجذب على السعر: اضغط والإبرة في الوسط. الحد {c}% (الجاذبية، الخطابة، التجارة)|व्यापारी से दाम पर रस्साकशी — सूई लक्ष्य के बीच आए तो दबाएँ। अधिकतम {c}% (आकर्षण·वाक्पटुता·वाणिज्य)|Tug-of-war over price: press when the needle is centered. Cap {c}% (charm, speech, commerce)|Tug-of-war over price: press when the needle is centered. Cap {c}% (charm, speech, commerce)|Tug-of-war over price: press when the needle is centered. Cap {c}% (charm, speech, commerce)|Tug-of-war over price: press when the needle is centered. Cap {c}% (charm, speech, commerce)|Tug-of-war over price: press when the needle is centered. Cap {c}% (charm, speech, commerce)|Tug-of-war over price: press when the needle is centered. Cap {c}% (charm, speech, commerce)|Tug-of-war over price: press when the needle is centered. Cap {c}% (charm, speech, commerce)',
 hg_ok:'흥정 성공! 오늘 이 장터에서 살 때 {p}% 덜 내고 팔 때 {p}% 더 받는다|Deal! Today at this market you pay {p}% less and get {p}% more when selling|値切り成功！今日この市場で買う時{p}%安く、売る時{p}%高く|议价成功！今天在此集市买入便宜{p}%，卖出多得{p}%|議價成功！今天在此市集買入便宜{p}%，賣出多得{p}%|¡Trato! Hoy en este mercado pagas un {p}% menos y vendes un {p}% más caro|Negócio fechado! Hoje nesta feira você paga {p}% menos e vende {p}% mais caro|Handel! Heute zahlst du hier {p}% weniger und bekommst beim Verkauf {p}% mehr|Marché conclu ! Aujourd’hui ici vous payez {p} % de moins et vendez {p} % plus cher|Сделка! Сегодня на этом рынке покупаешь на {p}% дешевле и продаёшь на {p}% дороже|Thành công! Hôm nay ở chợ này mua rẻ {p}%, bán đắt {p}%|Berhasil! Hari ini di pasar ini beli {p}% lebih murah dan jual {p}% lebih mahal|Anlaştık! Bugün bu pazarda %{p} ucuza alır, %{p} pahalıya satarsın|Umowa! Dziś na tym targu płacisz {p}% mniej i sprzedajesz {p}% drożej|Affare! Oggi in questo mercato paghi il {p}% in meno e vendi il {p}% in più|Угода! Сьогодні на цьому ринку купуєш на {p}% дешевше й продаєш на {p}% дорожче|ต่อราคาสำเร็จ! วันนี้ที่ตลาดนี้ซื้อถูกลง {p}% ขายได้แพงขึ้น {p}%|اتفقنا! اليوم في هذا السوق تدفع أقل بـ{p}% وتبيع أغلى بـ{p}%|सौदा तय! आज इस बाज़ार में ख़रीदते समय {p}% कम देंगे और बेचते समय {p}% अधिक पाएँगे|Deal! Today at this market you pay {p}% less and get {p}% more when selling|Deal! Today at this market you pay {p}% less and get {p}% more when selling|Deal! Today at this market you pay {p}% less and get {p}% more when selling|Deal! Today at this market you pay {p}% less and get {p}% more when selling|Deal! Today at this market you pay {p}% less and get {p}% more when selling|Deal! Today at this market you pay {p}% less and get {p}% more when selling|Deal! Today at this market you pay {p}% less and get {p}% more when selling',
 hg_fail:'상인이 고개를 젓는다. 오늘은 이 장터에서 더 흥정할 수 없다.|The merchant shakes his head. No more haggling at this market today.|商人が首を振った。今日はこの市場でもう値切れない。|商人摇了摇头。今天不能在此集市再议价了。|商人搖了搖頭。今天不能在此市集再議價了。|El mercader niega con la cabeza. Hoy no se puede regatear más aquí.|O mercador balança a cabeça. Hoje não dá mais para pechinchar aqui.|Der Händler schüttelt den Kopf. Heute kein Feilschen mehr auf diesem Markt.|Le marchand secoue la tête. Plus de marchandage ici aujourd’hui.|Торговец качает головой. Сегодня здесь больше не поторгуешься.|Thương nhân lắc đầu. Hôm nay không mặc cả ở chợ này được nữa.|Pedagang menggeleng. Hari ini tak bisa menawar lagi di pasar ini.|Tüccar başını salladı. Bugün bu pazarda artık pazarlık yok.|Kupiec kręci głową. Dziś już tu nie potargujesz.|Il mercante scuote la testa. Oggi niente più contrattazioni qui.|Торговець хитає головою. Сьогодні тут більше не поторгуєшся.|พ่อค้าส่ายหัว วันนี้ต่อราคาที่ตลาดนี้ไม่ได้อีกแล้ว|هزّ التاجر رأسه. لا مساومة أخرى في هذا السوق اليوم.|व्यापारी ने सिर हिला दिया। आज इस बाज़ार में अब और मोलभाव नहीं कर सकते।|The merchant shakes his head. No more haggling at this market today.|The merchant shakes his head. No more haggling at this market today.|The merchant shakes his head. No more haggling at this market today.|The merchant shakes his head. No more haggling at this market today.|The merchant shakes his head. No more haggling at this market today.|The merchant shakes his head. No more haggling at this market today.|The merchant shakes his head. No more haggling at this market today.',
 hg_on:'흥정 {p}% 적용 중|Haggle {p}% active|値切り {p}% 適用中|议价 {p}% 生效中|議價 {p}% 生效中|Regateo {p}% activo|Pechincha {p}% ativa|Feilschen {p}% aktiv|Marchandage {p} % actif|Торг {p}% действует|Đang áp dụng mặc cả {p}%|Tawaran {p}% berlaku|Pazarlık %{p} geçerli|Targ {p}% aktywny|Contrattazione {p}% attiva|Торг {p}% діє|ต่อราคา {p}% มีผลอยู่|المساومة {p}% مفعّلة|मोलभाव का {p}% लाभ लागू|Haggle {p}% active|Haggle {p}% active|Haggle {p}% active|Haggle {p}% active|Haggle {p}% active|Haggle {p}% active|Haggle {p}% active',
 hg_lock:'오늘은 흥정 불가|No haggling today|今日は値切り不可|今天不能议价|今天不能議價|Hoy sin regateo|Sem pechincha hoje|Heute kein Feilschen|Pas de marchandage aujourd’hui|Сегодня торг невозможен|Hôm nay không mặc cả được|Hari ini tak bisa menawar|Bugün pazarlık yok|Dziś bez targowania|Oggi niente contrattazione|Сьогодні торг неможливий|วันนี้ต่อราคาไม่ได้|لا مساومة اليوم|आज मोलभाव उपलब्ध नहीं|No haggling today|No haggling today|No haggling today|No haggling today|No haggling today|No haggling today|No haggling today',
 hg_save:'흥정으로 {n}냥 덜 냈다|Haggling saved {n} nyang|値切りで{n}両浮いた|议价省下{n}两|議價省下{n}兩|El regateo te ahorró {n} nyang|A pechincha poupou {n} nyang|Durch Feilschen {n} Nyang gespart|Marchandage : {n} nyang économisés|Торг сберёг {n} нян|Mặc cả bớt được {n} 兩|Tawar-menawar hemat {n} nyang|Pazarlıkla {n} nyang kazandın|Targowanie oszczędziło {n} nyangów|La contrattazione ti ha fatto risparmiare {n} nyang|Торг зберіг {n} нян|ต่อราคาประหยัดได้ {n} นยัง|وفّرت المساومة {n} نيانغ|मोलभाव से {n} न्यांग कम दिए|Haggling saved {n} nyang|Haggling saved {n} nyang|Haggling saved {n} nyang|Haggling saved {n} nyang|Haggling saved {n} nyang|Haggling saved {n} nyang|Haggling saved {n} nyang',
 hg_gain:'흥정으로 {n}냥 더 받았다|Haggling earned {n} more nyang|値切りで{n}両多く得た|议价多得{n}两|議價多得{n}兩|El regateo te dio {n} nyang más|A pechincha rendeu {n} nyang a mais|Durch Feilschen {n} Nyang mehr|Marchandage : {n} nyang de plus|Торг принёс ещё {n} нян|Mặc cả được thêm {n} 兩|Tawar-menawar dapat {n} nyang lebih|Pazarlıkla {n} nyang fazla aldın|Targowanie dało {n} nyangów więcej|La contrattazione ti ha fruttato {n} nyang in più|Торг приніс ще {n} нян|ต่อราคาได้เพิ่ม {n} นยัง|ربحت بالمساومة {n} نيانغ إضافية|मोलभाव से {n} न्यांग अधिक मिले|Haggling earned {n} more nyang|Haggling earned {n} more nyang|Haggling earned {n} more nyang|Haggling earned {n} more nyang|Haggling earned {n} more nyang|Haggling earned {n} more nyang|Haggling earned {n} more nyang'
});

/* ---------- 도우미 ---------- */
const clamp01 = v => Math.max(0, Math.min(1, v));
const rnd = (a, b) => a + Math.random() * (b - a);
function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
function stat(k) { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } }
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }
const CSS = {
  ov: `position:fixed;inset:0;z-index:${OVERLAY_Z};background:rgba(20,14,8,.72);display:flex;align-items:center;justify-content:center;font-family:inherit`,
  box: 'width:min(640px,calc(100% - 24px));max-height:calc(100% - 24px);overflow-y:auto;overflow-x:hidden;background:#efe3c8;color:#2b1d10;border:3px solid #7a2a1a;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.5);padding:14px 18px',
  head: 'display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:2px solid #7a2a1a;padding-bottom:6px;margin-bottom:8px',
  title: 'font-size:20px;font-weight:bold;color:#7a2a1a',
  skip: 'padding:5px 10px;font-size:13px;font-family:inherit;background:#d8c7a0;color:#2b1d10;border:1px solid #7a2a1a;border-radius:6px;cursor:pointer',
  sub: 'font-size:13px;opacity:.85;margin:4px 0',
  label: 'font-size:16px;font-weight:bold;margin:6px 0',
  bar: 'position:relative;height:34px;background:#d8c7a0;border:2px solid #7a2a1a;border-radius:6px;overflow:hidden;margin:10px 0;cursor:pointer',
  zone: 'position:absolute;top:0;bottom:0;background:rgba(183,28,28,.55)',
  center: 'position:absolute;top:0;bottom:0;left:50%;width:2px;background:#fff',
  needle: 'position:absolute;top:-2px;bottom:-2px;width:4px;margin-left:-2px;background:#1b1b1b',
  big: 'display:block;margin:12px auto;padding:12px 28px;font-size:18px;font-family:inherit;background:#7a2a1a;color:#fff;border:none;border-radius:8px;cursor:pointer',
  sign: 'margin:16px auto;width:70%;padding:26px 0;text-align:center;font-size:30px;font-weight:bold;border-radius:10px;background:#d8c7a0;user-select:none',
  q: 'font-size:17px;font-weight:bold;margin:8px 0 10px;line-height:1.45',
  opt: 'display:block;width:100%;text-align:left;margin:5px 0;padding:9px 12px;font-size:15px;font-family:inherit;background:#fbf4e2;color:#2b1d10;border:2px solid #a07850;border-radius:8px;cursor:pointer',
  hint: 'margin-top:8px;padding:7px 10px;background:#fff6d6;border-left:4px solid #c8962a;font-size:14px',
  fb: 'min-height:22px;margin-top:8px;font-weight:bold',
  hpW: 'height:10px;background:#d8c7a0;border-radius:5px;overflow:hidden;margin:2px 0 6px',
  res: 'font-size:24px;font-weight:bold;text-align:center;margin:12px 0 6px;color:#7a2a1a'
};
const COLOR_RIGHT = '#2e7d32', COLOR_WRONG = '#b71c1c', COLOR_RIGHT_BG = '#dff0d8', COLOR_WRONG_BG = '#f6d5d5', COLOR_GO = '#c62828', COLOR_ME = '#2e7d32', COLOR_FOE = '#7a2a1a';

function keys(fn) {
  const h = e => { if (e.repeat) return; if (fn(e) === true) { e.preventDefault(); e.stopPropagation(); } };
  document.addEventListener('keydown', h, true);
  return () => document.removeEventListener('keydown', h, true);
}
const isPress = e => KEY_PRESS.includes(e.key);

/* ---------- 종목 무대 연결 (설계7 12/08) ----------
   mgscene1208.js(window.MGScene1208)가 있고 그 종목 그림이 다 불러와지면, 같은 입력값으로 종목다운 화면(무대)을 돌려 0~1 점수를 받는다.
   그림이 없거나 무대가 없거나 무대에서 오류가 나면 옛 화면(timingBar0 등) 그대로. 점수·결과·건너뛰기 규칙은 같다. */
/* 12/08 설계7: 설명 문장 = mg-ins (평소 숨김 — 창 구석 「설명」 단추·설정 「설명 글 항상 보기」로 보임, mgscene1208.js 끝 mghelp1208) */
function insEl(t) { const d = el('div', CSS.sub, t); d.className = 'mg-ins'; return d; }
function viaScene(kind, s, o, base) {
  const S = window.MGScene1208;
  if (!S || typeof S.take !== 'function' || !s || s.aborted()) return base(s, o);
  return Promise.resolve().then(() => S.take(kind, s, o || {})).catch(() => null)
    .then(run => typeof run === 'function' ? Promise.resolve().then(run).catch(() => undefined).then(v => (v === undefined ? (s.aborted() ? null : base(s, o)) : v)) : base(s, o));
}
function sceneDeco(kind, s, o) { try { const S = window.MGScene1208; if (S && typeof S.deco === 'function' && s) S.deco(kind, s, o || {}); } catch (e) {} }
function sceneEvt(s, type, data) { try { if (s && s.scene && typeof s.scene.evt === 'function') s.scene.evt(type, data); } catch (e) {} }
function sceneEnd(s) { try { if (s && s.scene && typeof s.scene.end === 'function') s.scene.end(); } catch (e) {} }

/* ---------- 상대 목소리 (망설임 도발 · 도망 · 추격 대사) ----------
   상대 종류마다 목소리 id 와 대사 키 `${cat}_${type}_${i}`(cat: tn 도발 · fl 판 엎기 · ch 숨어서 놀림 · nr 가까워져 다급 · cg 잡혀서 빌기 · es 놓쳐서 비웃기 · fb 궁지에 몰려 덤빔).
   음성 파일은 snd/voice1207/{lang}/{cat}_{type}_{i}.mp3 — VOICE_AUDIO1207[lang] 목록에 있는 것만 틀고(없으면 자막만), AUD 목소리 볼륨·끔 설정을 따른다. */
const TAUNT_STEPS_MS = [5000, 10000];
const TAUNT_MAX = 3;
const TAUNT_TICK_MS = 500;
const BUBBLE_MS = 3500;
const RECENT_KEEP = 3;
const VOICE_DIR = 'snd/voice1207/';
const VOICES = {
  rival: 'v_rival', examiner: 'v_examiner', mexam: 'v_mexam', tutor: 'v_tutor',
  gambler1: 'v_gambler1', gambler2: 'v_gambler2', expert: 'v_expert', champion: 'v_champion',
  merchant: 'v_merchant', patron: 'v_patron'
};
const LINE_COUNT = { tn: 7, fl: 5, ch: 5, nr: 4, cg: 4, es: 4, fb: 3 };
// 도망 대사에는 상대마다의 줄 말고 모두 같이 쓰는 줄(사용자 지정)이 함께 섞인다
const COMMON_LINES = { fl: ['fl_common_1', 'fl_common_2'] };
const recent = {};
function lineKeys(cat, type) {
  const own = Array.from({ length: LINE_COUNT[cat] || 0 }, (_, i) => `${cat}_${type}_${i + 1}`).filter(k => DICT[k]);
  return own.concat(COMMON_LINES[cat] || []);
}
function pickLine(cat, type) {
  const ks = lineKeys(cat, type); if (!ks.length) return null;
  const rk = cat + ':' + type, rec = recent[rk] || (recent[rk] = []);
  const pool = ks.filter(k => !rec.includes(k)); const k = (pool.length ? pool : ks)[Math.floor(Math.random() * (pool.length ? pool : ks).length)];
  rec.push(k); while (rec.length > Math.min(RECENT_KEEP, ks.length - 1)) rec.shift();
  return k;
}
function playVoice(key, vol) {
  try {
    const lg = lang(), av = (window.VOICE_AUDIO1207 || {})[lg];
    if (!av || !av.includes(key) || typeof AUD === 'undefined' || !AUD || !AUD.on || typeof AUD.play !== 'function') return null;
    const base = (typeof SND !== 'undefined' && SND.vol && SND.vol.vo != null) ? SND.vol.vo : 1;
    const a = AUD.play(VOICE_DIR + lg + '/' + key + '.mp3', base * (vol == null ? 1 : vol));
    return a || null;
  } catch (e) { return null; }
}
/* 말풍선 옆 상대 얼굴: 상대 종류 → 조합 초상화 입력(설계6). 같은 종류는 늘 같은 얼굴. 부위 그림이 아직 없으면 null(말풍선만). */
const FACE_PX = [56, 70];
const FACE_SPEC = {
  rival: { sex: 'm', age: 24, rank: 'yangban' }, examiner: { sex: 'm', age: 55, rank: 'official' }, mexam: { sex: 'm', age: 50, rank: 'mugwan' }, tutor: { sex: 'm', age: 58, rank: 'jungin' },
  gambler1: { sex: 'm', age: 38, rank: 'cheonmin' }, gambler2: { sex: 'm', age: 45, rank: 'sangmin' }, expert: { sex: 'm', age: 60, rank: 'sangmin' }, champion: { sex: 'm', age: 52, rank: 'yangban' },
  merchant: { sex: 'm', age: 42, rank: 'sangmin' }, patron: { sex: 'f', age: 45, rank: 'sangmin' }
};
/* 전용 상대 얼굴 그림(ally 12/08, 256×256, img/mg1208/opp_<종류>.webp): 있으면 조합 초상보다 먼저. 검수 통과한 종류만(opp_mexam 은 재작업본으로 12/08 통과). 이미지는 처음 부르면 불러오고 다 오면 캔버스에 그림. */
const OPP_OK = { rival: 1, examiner: 1, mexam: 1, tutor: 1, gambler1: 1, gambler2: 1, expert: 1, champion: 1, merchant: 1, patron: 1 };
const OPP_IMG = {};
function oppFace(type) {
  if (!OPP_OK[type]) return null;
  const c = document.createElement('canvas'); c.width = FACE_PX[0]; c.height = FACE_PX[1]; c.style.cssText = 'flex:none;border-radius:6px';
  let im = OPP_IMG[type]; if (!im) { im = OPP_IMG[type] = new Image(); im.src = 'img/mg1208/opp_' + type + '.webp'; }
  const paint = () => { try { const g = c.getContext('2d'), s = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight); g.drawImage(im, (c.width - im.naturalWidth * s) / 2, (c.height - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s); } catch (e) { /* 그릴 수 없음 */ } };
  if (im.complete && im.naturalWidth) paint(); else { im.addEventListener('load', paint, { once: true }); im.addEventListener('error', () => { c.style.display = 'none'; }, { once: true }); }
  return c;
}
function faceFor(type) {
  const oc = oppFace(type); if (oc) return oc;
  try {
    const P = window.Portrait1207, sp = FACE_SPEC[type]; if (!P || !sp || !P.canDraw) return null;
    const o = { seed: P.idOf('mg1207_' + type), sex: sp.sex, age: sp.age, rank: sp.rank, fit: true, size: FACE_PX[0] * 2 }; if (!P.canDraw(o)) return null;     // 필요한 부위 그림이 다 왔을 때만
    const c = document.createElement('canvas'); c.width = FACE_PX[0]; c.height = FACE_PX[1]; c.style.cssText = 'flex:none;border-radius:6px';
    P.draw(c, o); return c;
  } catch (e) { return null; }
}
function bubble(s, text, type) {
  if (!s || !s.box || !text) return;
  let b = s.box.querySelector('.mg1207-bubble');
  if (!b) { b = el('div', 'position:absolute;right:14px;top:52px;max-width:60%;padding:8px 12px;background:#fff;color:#2b1d10;border:2px solid #7a2a1a;border-radius:12px;font-size:14px;box-shadow:0 3px 8px rgba(0,0,0,.3);z-index:2;transition:opacity .3s'); b.className = 'mg1207-bubble'; s.box.appendChild(b); }
  b.dataset.who = type || ''; b.style.opacity = '1';
  try { const stg = s.box.querySelector('.mg1208-stage'); b.style.top = stg ? (stg.offsetTop + 8) + 'px' : '52px'; } catch (e) {}   // 12/08: 종목 무대가 있으면 말풍선을 무대 위 오른쪽으로(안내 글을 덮지 않게)
  const fc = faceFor(type);                                  // 상대 얼굴(조합 초상화, 부위 그림이 도착한 뒤부터)
  if (fc) { b.textContent = ''; b.style.display = 'flex'; b.style.gap = '8px'; b.style.alignItems = 'center'; b.appendChild(fc); const t = el('span', ''); t.textContent = text; b.appendChild(t); }
  else { b.style.display = ''; b.textContent = text; }
  clearTimeout(b._t); b._t = setTimeout(() => { b.style.opacity = '0'; }, BUBBLE_MS);
}
// 공통 줄은 말하는 상대 목소리로 따로 녹음한다: 파일 이름 = 키_상대 (예: fl_common_1_gambler1)
function speak(s, cat, type, vol) { const k = pickLine(cat, type); if (!k) return null; bubble(s, L(k), type); return playVoice(/_common_/.test(k) ? k + '_' + type : k, vol); }

/* ---------- 창 ---------- */
function session(o) {
  const opt = o || {};
  if (typeof document === 'undefined' || !document.body) return null;
  const ov = el('div', CSS.ov); ov.className = 'mg1207';
  const box = el('div', CSS.box); ov.appendChild(box);
  const head = el('div', CSS.head); const title = el('div', CSS.title, opt.title || ''); head.appendChild(title);
  const skip = el('button', CSS.skip, L('skip')); skip.className = 'mg1207-skip';
  if (opt.skip !== false) head.appendChild(skip);
  box.appendChild(head);
  const body = el('div'); box.appendChild(body);
  document.body.appendChild(ov);
  const aborters = new Set(); let aborted = false;
  box.style.position = 'relative';
  // 망설임 타이머: 상대가 있는 창에서 입력이 없으면 단계별로 도발한다 (한 창 최대 TAUNT_MAX 번)
  let opp = opt.opp || null, held = false, last = performance.now(), step = 0, taunts = 0;
  const poke = () => { last = performance.now(); step = 0; };
  ov.addEventListener('pointerdown', poke, true);
  const onKey = () => poke();
  document.addEventListener('keydown', onKey, true);
  const tick = setInterval(() => {
    if (!opp || held || aborted || taunts >= TAUNT_MAX || step >= TAUNT_STEPS_MS.length) return;
    if (performance.now() - last >= TAUNT_STEPS_MS[step]) { step++; taunts++; speak(api, 'tn', opp); }
  }, TAUNT_TICK_MS);
  skip.onclick = () => { if (aborted) return; aborted = true; aborters.forEach(f => { try { f(); } catch (e) {} }); aborters.clear(); };
  const api = {
    body, box,
    setTitle(t) { title.textContent = t; },
    clear() { body.innerHTML = ''; },
    onAbort(f) { aborters.add(f); return () => aborters.delete(f); },
    aborted: () => aborted,
    hideSkip() { skip.style.display = 'none'; },
    setOpponent(t) { if (t !== opp) { opp = t; taunts = 0; } poke(); },
    hold(v) { held = !!v; poke(); },
    speak: (cat, type, vol) => speak(api, cat, type || opp, vol),
    close() { aborters.clear(); clearInterval(tick); document.removeEventListener('keydown', onKey, true); if (ov.parentNode) ov.parentNode.removeChild(ov); }
  };
  return api;
}

/* ---------- 종목별 능력치·테크 보정 (설계7 12/08, 사용자 지시 감시_인계/미니게임_능력치보정_1208.md §1) ----------
   한 곳(timingBar·reaction·mash·sequence 입구)에서 종목 키로 보정 — 과하지 않게 최대 BONUS_MAX(35%), 능력치 0 이어도 실력으로 이길 수 있게.
   판정 폭(bar)·반응 시간(react)·연타 목표(mash, 나눗셈)·순서 시간(seq)과 무대 흔들림(ease)에 같은 비율. 무과 쪽 옛 보정(최대 +80%)은 이것으로 바꿈.
   테크(승마술 mil_ride·창술 mil_spear·조총술 mil_musketry·활쏘기 mil_archery)는 techmg1208.js 가 만듦(사용자 결정 「다」) — 익힌 비율이 보정의 BONUS_TECH_W(40%)를 맡음.
   보정 글(「이번 판 보정 +12% · 무력」)은 설명 글(mg-ins)로 넣어 「설명」 단추 안에만 보임. */
const BONUS_MAX = 0.35, BONUS_TECH_W = 0.4, ZONE_W_MAX = 0.9;
const BONUS_SPEC = {
  mok: { st: [['str', 1]], tech: ['mil_archery'] }, cheol: { st: [['str', 1]], tech: ['mil_archery'] }, jav: { st: [['str', 1]], tech: ['mil_spear'] },   // 12/08 §6: 새 테크(techmg1208.js) 켬
  gisa: { st: [['str', 1]], tech: ['mil_ride', 'mil_archery'] }, gichang: { st: [['str', 1]], tech: ['mil_ride', 'mil_spear'] }, gyeokgu: { st: [['str', 1]], tech: ['mil_ride'] },
  jochong: { st: [['str', 1]], tech: ['mil_musketry'] }, jc_load: { st: [], tech: ['mil_musketry'] },
  fist: { st: [['str', 1]], tech: [] }, forge: { st: [['str', 1], ['cra', 1]], tech: [] }, tuho: { st: [['str', 1]], tech: ['mil_archery'] }
};
addDict({
  bn_line: '이번 판 보정|This round’s bonus|今回の補正|本局加成|本局加成|Bonificación de esta ronda|Bônus desta rodada|Bonus dieser Runde|Bonus de cette manche|Бонус этого раунда|Thưởng ván này|Bonus ronde ini|Bu turun bonusu|Premia w tej rundzie|Bonus di questo turno|Бонус цього раунду|โบนัสรอบนี้|مكافأة هذه الجولة|इस बाज़ी का समायोजन|This round’s bonus|This round’s bonus|This round’s bonus|This round’s bonus|This round’s bonus|This round’s bonus|This round’s bonus',
  bn_str: '무력|Strength|武力|武力|武力|Fuerza|Força|Stärke|Force|Сила|Võ lực|Kekuatan|Güç|Siła|Forza|Сила|พละกำลัง|القوة|युद्धबल|Strength|Strength|Strength|Strength|Strength|Strength|Strength',
  bn_int: '지력|Intellect|知力|智力|智力|Intelecto|Intelecto|Intellekt|Intellect|Интеллект|Trí lực|Kecerdasan|Zekâ|Intelekt|Intelletto|Інтелект|สติปัญญา|الذكاء|बुद्धि|Intellect|Intellect|Intellect|Intellect|Intellect|Intellect|Intellect',
  bn_cra: '제조|Crafting|製造|制造|製造|Artesanía|Artesanato|Handwerk|Artisanat|Ремесло|Chế tạo|Kerajinan|Zanaat|Rzemiosło|Artigianato|Ремесло|งานช่าง|الحرفة|निर्माण|Crafting|Crafting|Crafting|Crafting|Crafting|Crafting|Crafting',
  bn_tech: '기술|Tech|技術|技术|技術|Técnica|Técnica|Technik|Technique|Технологии|Công nghệ|Teknologi|Teknoloji|Technologia|Tecnica|Технології|เทคโนโลยี|التقنية|तकनीक|Tech|Tech|Tech|Tech|Tech|Tech|Tech'
});
function bonusKey(o) {
  try {
    const S = window.MGScene1208; let k = S && typeof S.keyOf === 'function' ? S.keyOf(o || {}) : (o && o.scene);
    if (k && k.indexOf('pd_') === 0) { const f = ((S && S.PD_FAMILY) || {})[k.slice(3)]; k = f === 'forge' ? 'forge' : null; }
    return k || null;
  } catch (e) { return null; }
}
function mgBonus(key) {
  const sp = BONUS_SPEC[key]; if (!sp) return null;
  let sv = 0, sw = 0; for (const [k, w] of sp.st) { sv += clamp01(stat(k) / STAT_MAX) * w; sw += w; }
  sv = sw ? sv / sw : 0;
  const techs = sp.tech.filter(Boolean); let tv = 0;
  if (techs.length) { let have = []; try { have = (G && G.p && G.p.techs) || []; } catch (e) {} tv = techs.filter(t => have.indexOf(t) >= 0).length / techs.length; }
  const v = techs.length ? (sw ? sv * (1 - BONUS_TECH_W) + tv * BONUS_TECH_W : tv) : sv;
  return { key, b: BONUS_MAX * v, names: sp.st.map(x => x[0]).concat(techs.length ? ['tech'] : []) };
}
function bonusNote(s, r) {
  try {
    if (!s || !s.box || !r || !r.names.length) return;
    let e = s.box.querySelector(':scope > .mg-bonus'); if (!e) { e = el('div', 'font-size:12px;opacity:.8;margin:4px 0 0;text-align:right'); e.className = 'mg-ins mg-bonus'; s.box.appendChild(e); }
    e.textContent = L('bn_line') + ' +' + Math.round(r.b * 100) + '% · ' + r.names.map(n => L('bn_' + n)).join('·');
  } catch (e) {}
}
function bonusOpt(kind, s, o) {
  if (!o || o.__bn != null) return o;
  const r = mgBonus(bonusKey(o)); if (!r) return o;
  const b = r.b, q = Object.assign({}, o, { __bn: b });
  if (kind === 'bar') { if (q.zoneW) q.zoneW = Math.min(ZONE_W_MAX, q.zoneW * (1 + b)); q.ease = (q.ease || 1) * (1 + b); }
  else if (kind === 'react') { if (q.windowMs) q.windowMs = q.windowMs * (1 + b); q.ease = (q.ease || 1) * (1 + b); }
  else if (kind === 'mash') { if (q.target) q.target = Math.max(1, Math.round(q.target / (1 + b))); q.ease = (q.ease || 1) * (1 + b); }
  else if (kind === 'seq') { if (q.seconds) q.seconds = q.seconds * (1 + b); }
  bonusNote(s, r); return q;
}
/* ---------- 타이밍 바 ---------- */
function tri(x) { const m = ((x % 2) + 2) % 2; return m < 1 ? m : 2 - m; }
function barScore(pos, c, w) { const d = Math.abs(pos - c), h = w / 2; return d <= h ? 1 - BAR_IN_ZONE_MIN * (d / h) : clamp01(BAR_IN_ZONE_MIN - (d - h) / w); }
function timingBar(s, o) { o = bonusOpt('bar', s, o); return viaScene('bar', s, o, timingBar0); }
function timingBar0(s, o) {
  return new Promise(resolve => {
    if (!s || s.aborted()) { resolve(null); return; }
    const rounds = o.rounds || 1, scores = []; let r = 0, raf = 0, stopKeys = null, to = null, live = true;
    const offAbort = s.onAbort(() => { live = false; cleanup(); resolve(null); });
    function cleanup() { cancelAnimationFrame(raf); if (stopKeys) stopKeys(); stopKeys = null; clearTimeout(to); }
    function round() {
      if (!live) return;
      if (r >= rounds) { offAbort(); resolve(scores.reduce((a, b) => a + b, 0) / rounds); return; }
      s.clear();
      if (o.label) s.body.appendChild(el('div', CSS.label, o.label + '  ·  ' + L('round', { i: r + 1, n: rounds })));
      s.body.appendChild(insEl(o.ins || L('bar_ins')));
      const wind = o.wind ? Math.round(rnd(-WIND_MAX, WIND_MAX)) : 0;
      if (o.wind) s.body.appendChild(el('div', CSS.sub, L('wind', { w: wind ? (wind > 0 ? '→' : '←').repeat(Math.abs(wind)) : L('calm') })));
      const bar = el('div', CSS.bar), zone = el('div', CSS.zone), needle = el('div', CSS.needle);
      zone.appendChild(el('div', CSS.center)); bar.appendChild(zone); bar.appendChild(needle); s.body.appendChild(bar);
      const btn = el('button', CSS.big, L('press')); btn.className = 'mg1207-press'; s.body.appendChild(btn);
      const fb = el('div', CSS.fb); s.body.appendChild(fb);
      const w = o.zoneW, base = 0.5 + wind * WIND_SHIFT_PER, t0 = performance.now(); let pos = 0, c = base, done = false;
      const frame = () => {
        const t = (performance.now() - t0) / MS_PER_SEC;
        pos = tri(t * (o.speed || 1));
        c = Math.max(w / 2, Math.min(1 - w / 2, base + (o.zoneAmp || 0) * Math.sin(TWO_PI * (o.zoneSpeed || 0) * t)));
        zone.style.left = ((c - w / 2) * PCT) + '%'; zone.style.width = (w * PCT) + '%'; needle.style.left = (pos * PCT) + '%';
        if (!done) raf = requestAnimationFrame(frame);
      };
      frame();
      const hit = (timeout) => {
        if (done || !live) return; done = true; cleanup();
        const sc = timeout ? 0 : barScore(pos, c, w); scores.push(sc);
        fb.textContent = L('pts', { s: Math.round(sc * PCT) }); fb.style.color = sc >= BAR_IN_ZONE_MIN ? COLOR_RIGHT : COLOR_WRONG;
        r++; setTimeout(round, ROUND_PAUSE_MS);
      };
      btn.onclick = () => hit(false); bar.onclick = () => hit(false);
      stopKeys = keys(e => { if (isPress(e)) { hit(false); return true; } });
      to = setTimeout(() => hit(true), ROUND_TIMEOUT_MS);
    }
    round();
  });
}

/* ---------- 반응 속도 ---------- */
function reaction(s, o) { o = bonusOpt('react', s, o); return viaScene('react', s, o, reaction0); }
function reaction0(s, o) {
  return new Promise(resolve => {
    if (!s || s.aborted()) { resolve(null); return; }
    const rounds = o.rounds || 1, win = o.windowMs, scores = []; let r = 0, live = true, stopKeys = null, t1 = null, t2 = null;
    const cleanup = () => { if (stopKeys) stopKeys(); stopKeys = null; clearTimeout(t1); clearTimeout(t2); };
    const offAbort = s.onAbort(() => { live = false; cleanup(); resolve(null); });
    function round() {
      if (!live) return;
      if (r >= rounds) { offAbort(); resolve(scores.reduce((a, b) => a + b, 0) / rounds); return; }
      s.clear();
      if (o.label) s.body.appendChild(el('div', CSS.label, o.label + '  ·  ' + L('round', { i: r + 1, n: rounds })));
      s.body.appendChild(insEl(L('react_ins')));
      const sign = el('div', CSS.sign, L('wait')); sign.className = 'mg1207-sign'; s.body.appendChild(sign);
      const fb = el('div', CSS.fb); s.body.appendChild(fb);
      let goAt = 0, done = false;
      const finish = sc => { if (done || !live) return; done = true; cleanup(); scores.push(sc); if (!fb.textContent) fb.textContent = L('pts', { s: Math.round(sc * PCT) }); fb.style.color = sc > 0 ? COLOR_RIGHT : COLOR_WRONG; r++; setTimeout(round, ROUND_PAUSE_MS); };
      const press = () => { if (done) return; if (!goAt) { fb.textContent = L('early'); finish(0); return; } const rt = performance.now() - goAt; finish(rt <= REACT_FAST_MS ? 1 : clamp01(1 - (rt - REACT_FAST_MS) / (win - REACT_FAST_MS))); };
      sign.onclick = press;
      stopKeys = keys(e => { if (isPress(e)) { press(); return true; } });
      t1 = setTimeout(() => { if (done) return; goAt = performance.now(); sign.textContent = L('go'); sign.style.background = COLOR_GO; sign.style.color = '#fff'; t2 = setTimeout(() => { if (!done) { fb.textContent = L('timeup'); finish(0); } }, win); }, rnd(REACT_WAIT_MIN_MS, REACT_WAIT_MAX_MS));
    }
    round();
  });
}

/* ---------- 연타 ---------- */
function mash(s, o) { o = bonusOpt('mash', s, o); return viaScene('mash', s, o, mash0); }
function mash0(s, o) {
  return new Promise(resolve => {
    if (!s || s.aborted()) { resolve(null); return; }
    let live = true, n = 0, stopKeys = null, iv = null;
    const cleanup = () => { if (stopKeys) stopKeys(); stopKeys = null; clearInterval(iv); };
    const offAbort = s.onAbort(() => { live = false; cleanup(); resolve(null); });
    s.clear();
    if (o.label) s.body.appendChild(el('div', CSS.label, o.label));
    s.body.appendChild(insEl(L('mash_ins')));
    const tl = el('div', CSS.sub, L('secs', { s: o.seconds })); s.body.appendChild(tl);
    const cnt = el('div', CSS.res, '0'); s.body.appendChild(cnt);
    const btn = el('button', CSS.big, L('mash_btn')); btn.className = 'mg1207-mash'; s.body.appendChild(btn);
    const t0 = performance.now();
    const tap = () => { if (!live) return; n++; cnt.textContent = String(n); };
    btn.onclick = tap;
    stopKeys = keys(e => { if (isPress(e)) { tap(); return true; } });
    iv = setInterval(() => {
      const left = o.seconds - (performance.now() - t0) / MS_PER_SEC;
      tl.textContent = L('secs', { s: Math.max(0, Math.ceil(left)) });
      if (left <= 0) { live = false; cleanup(); offAbort(); const sc = clamp01(n / o.target); cnt.textContent = n + ' → ' + L('pts', { s: Math.round(sc * PCT) }); setTimeout(() => resolve(sc), ROUND_PAUSE_MS); }
    }, TICK_MS);
  });
}

/* ---------- 고르기 ---------- */
function choice(s, o) { if (!o || !o.scene) return choice0(s, o); sceneDeco('choice', s, o); return choice0(s, o).then(v => { sceneEnd(s); return v; }); }
function choice0(s, o) {
  return new Promise(resolve => {
    if (!s || s.aborted()) { resolve(null); return; }
    let stopKeys = null;
    const offAbort = s.onAbort(() => { if (stopKeys) stopKeys(); resolve(null); });
    if (o.clear !== false) s.clear();
    const wrap = el('div'); s.body.appendChild(wrap);
    if (o.text) wrap.appendChild(el('div', CSS.label, o.text));
    const pick = i => { if (stopKeys) stopKeys(); offAbort(); resolve(i); };
    (o.options || []).forEach((x, i) => {
      const b = el('button', CSS.opt); b.className = 'mg1207-choice';
      b.appendChild(el('b', null, (i + 1) + '. ' + x.label)); if (x.desc) b.appendChild(el('small', 'display:block;opacity:.75', x.desc));
      b.onclick = () => pick(i); wrap.appendChild(b);
    });
    stopKeys = keys(e => { const k = parseInt(e.key, 10); if (k >= 1 && k <= (o.options || []).length) { pick(k - 1); return true; } });
  });
}

/* ---------- 결과 창 ---------- */
function result(s, o) {
  return new Promise(resolve => {
    if (!s) { resolve(); return; }
    s.hideSkip(); s.clear();
    if (o.head) s.body.appendChild(el('div', CSS.res, o.head));
    (o.lines || []).forEach(t => s.body.appendChild(el('div', 'text-align:center;font-size:15px;margin:3px 0', t)));
    const b = el('button', CSS.big, o.btn || L('ok')); b.id = 'mg1207-done';
    let stopKeys = null;
    const fin = () => { if (stopKeys) stopKeys(); resolve(); };
    b.onclick = fin; s.body.appendChild(b);
    stopKeys = keys(e => { if (e.key === 'Enter') { fin(); return true; } });
  });
}

/* ---------- 배틀 (문제 맞히면 공격 고르기, 틀리면 맞음) ---------- */
function hpBar(name, hp, max, color) {
  const w = el('div'); w.appendChild(el('div', 'font-size:13px;display:flex;justify-content:space-between', null));
  w.firstChild.appendChild(el('span', null, name)); w.firstChild.appendChild(el('span', null, L('logic') + ' ' + Math.max(0, Math.round(hp)) + '/' + max));
  const bw = el('div', CSS.hpW), b = el('div', `height:100%;width:${clamp01(hp / max) * PCT}%;background:${color}`); bw.appendChild(b); w.appendChild(bw); return w;
}
function askQuestion(s, item, limit, withHint, hintLabel) {
  return new Promise(resolve => {
    let done = false, stopKeys = null, iv = null;
    const cleanup = () => { if (stopKeys) stopKeys(); stopKeys = null; clearInterval(iv); };
    const offAbort = s.onAbort(() => { done = true; cleanup(); resolve(null); });
    const tl = el('div', 'font-size:13px;text-align:right', L('secs', { s: limit })); s.body.appendChild(tl);
    s.body.appendChild(el('div', CSS.q, item.q));
    const btns = item.opts.map((t, i) => {
      const b = el('button', CSS.opt, (i + 1) + '. ' + t); b.className = 'mg1207-opt'; b.dataset.right = i === item.right ? '1' : '0';
      if (i === item.struck) { b.disabled = true; b.style.opacity = STRUCK_OPACITY; b.style.textDecoration = 'line-through'; b.dataset.struck = '1'; }
      b.onclick = () => answer(i); s.body.appendChild(b); return b;
    });
    if (withHint && item.hint) { const h = el('div', CSS.hint); h.className = 'mg1207-hint'; h.appendChild(el('b', null, (hintLabel || '') + ': ')); h.appendChild(document.createTextNode(item.hint)); s.body.appendChild(h); }
    const t0 = performance.now();
    function answer(i) {
      if (done) return; done = true; cleanup(); offAbort();
      btns.forEach((b, k) => { b.disabled = true; if (k === item.right) { b.style.borderColor = COLOR_RIGHT; b.style.background = COLOR_RIGHT_BG; } else if (k === i) { b.style.borderColor = COLOR_WRONG; b.style.background = COLOR_WRONG_BG; } });
      resolve(i);
    }
    iv = setInterval(() => { const left = limit - (performance.now() - t0) / MS_PER_SEC; tl.textContent = L('secs', { s: Math.max(0, Math.ceil(left)) }); tl.style.color = left <= TIMER_WARN_SEC ? COLOR_WRONG : ''; if (left <= 0) answer(-1); }, TICK_MS);
    stopKeys = keys(e => { const k = parseInt(e.key, 10); if (k >= 1 && k <= btns.length && !btns[k - 1].disabled) { answer(k - 1); return true; } });
  });
}
async function battle(s, o) { sceneDeco('battle', s, o); try { return await battle0(s, o); } finally { sceneEnd(s); } }
async function battle0(s, o) {
  const me = { name: o.me.name || L('me'), hp: o.me.hp, max: o.me.hp, atk: o.me.atk, def: o.me.def || 0 };
  const foes = o.foes.map(f => ({ ...f, max: f.hp }));
  let fi = 0, turns = 0, guard = false;
  const draw = (msg, color) => {
    s.clear();
    if (o.intro && turns === 0) s.body.appendChild(el('div', CSS.sub, o.intro));
    if (o.note) s.body.appendChild(el('div', CSS.sub, o.note));
    s.body.appendChild(hpBar(me.name, me.hp, me.max, COLOR_ME));
    const f = foes[Math.min(fi, foes.length - 1)];
    if (f.opp && s.setOpponent) s.setOpponent(f.opp);
    s.body.appendChild(hpBar(f.name + '  (' + (Math.min(fi, foes.length - 1) + 1) + '/' + foes.length + ')', f.hp, f.max, COLOR_FOE));
    if (msg) { const m = el('div', CSS.fb, msg); m.style.color = color || ''; s.body.appendChild(m); }
    sceneEvt(s, 'draw', { me, foe: f, fi: Math.min(fi, foes.length - 1), n: foes.length, msg, color, hit: color === COLOR_RIGHT, hurt: color === COLOR_WRONG, done: fi >= foes.length || me.hp <= 0 });
  };
  while (fi < foes.length && me.hp > 0 && turns < o.turnLimit) {
    const item = o.nextQ ? o.nextQ() : null; if (!item) break;
    draw(); turns++;
    const a = await askQuestion(s, item, o.limitSec, o.hint, o.hintLabel);
    if (a === null) return null;
    const foe = foes[fi];
    if (a === item.right) {
      const fbm = el('div', CSS.fb, L('right')); fbm.style.color = COLOR_RIGHT; s.body.appendChild(fbm);
      const mi = await choice(s, { clear: false, text: L('bt_pick'), options: o.moves.map(m => ({ label: m.label, desc: m.desc })) });
      if (mi === null) return null;
      const mv = o.moves[mi];
      const d = Math.max(MIN_DMG, Math.round(me.atk * mv.mult + (mv.flat || 0)));
      foe.hp -= d; if (mv.guard) guard = true;
      let msg = L('bt_hit', { foe: foe.name, d });
      if (foe.hp <= 0) { foe.hp = 0; msg += '  ' + L('bt_win', { foe: foe.name }); fi++; }
      draw(msg, COLOR_RIGHT);
    } else {
      const d = Math.max(MIN_DMG, Math.round(foe.atk * (1 - me.def) * (guard ? GUARD_MULT : 1))); guard = false;
      me.hp -= d;
      const rt = item.opts[item.right] || '';
      draw((a < 0 ? L('timeup') + ' ' : '') + L('ans', { a: rt }) + '  ·  ' + L('bt_hurt', { foe: foe.name, d }) + (me.hp <= 0 ? '  ' + L('bt_lost') : ''), COLOR_WRONG);
    }
    await wait(MSG_MS);
    if (s.aborted()) return null;
  }
  return { beaten: fi, foes: foes.length, hpLeft: Math.max(0, Math.round(me.hp)), hpMax: me.max, turns };
}

/* ---------- 문제형 (3지선다 N문항, 맞힌 수) ---------- */
async function quiz(s, o) { sceneDeco('quiz', s, o); try { return await quiz0(s, o); } finally { sceneEnd(s); } }
async function quiz0(s, o) {
  let correct = 0;
  const items = o.items || [];
  for (let i = 0; i < items.length; i++) {
    if (!s || s.aborted()) return null;
    s.clear();
    if (o.intro && i === 0) s.body.appendChild(el('div', CSS.sub, o.intro));
    if (o.note) s.body.appendChild(el('div', CSS.sub, o.note));
    s.body.appendChild(el('div', 'font-size:14px;text-align:right', (i + 1) + '/' + items.length));
    const it = items[i];
    const showHint = typeof o.hintFor === 'function' ? !!o.hintFor(i) : !!o.hint;
    if (!showHint) it.struck = -1;
    const a = await askQuestion(s, it, o.limitSec, showHint, o.hintLabel);
    if (a === null) return null;
    const ok = a === it.right; if (ok) correct++;
    sceneEvt(s, 'answer', { ok, i, n: items.length, correct });
    const fb = el('div', CSS.fb, ok ? L('right') : (a < 0 ? L('timeup') + ' ' : '') + L('ans', { a: it.opts[it.right] || '' }));
    fb.style.color = ok ? COLOR_RIGHT : COLOR_WRONG; s.body.appendChild(fb);
    await wait(MSG_MS);
  }
  return correct;
}

/* ---------- 순서 맞추기 (0~1: 틀린 횟수·시간으로 감점) ---------- */
function sequence(s, o) { o = bonusOpt('seq', s, o); return viaScene('seq', s, o, sequence0); }
function sequence0(s, o) {
  return new Promise(resolve => {
    if (!s || s.aborted()) { resolve(null); return; }
    const steps = o.steps || [], n = steps.length; let next = 0, miss = 0, live = true, iv = null, stopKeys = null;
    const cleanup = () => { clearInterval(iv); if (stopKeys) stopKeys(); stopKeys = null; };
    const offAbort = s.onAbort(() => { live = false; cleanup(); resolve(null); });
    s.clear();
    if (o.label) s.body.appendChild(el('div', CSS.label, o.label));
    s.body.appendChild(insEl(o.ins || ''));
    const tl = el('div', 'font-size:13px;text-align:right', L('secs', { s: o.seconds })); s.body.appendChild(tl);
    const order = steps.map((t, i) => i).sort(() => Math.random() - 0.5);
    const fb = el('div', CSS.fb);
    const btns = order.map((si, k) => {
      const b = el('button', CSS.opt, (k + 1) + '. ' + steps[si]); b.className = 'mg1207-seq'; b.dataset.step = String(si);
      b.onclick = () => press(b, si); s.body.appendChild(b); return b;
    });
    s.body.appendChild(fb);
    const t0 = performance.now();
    const end = () => { if (!live) return; live = false; cleanup(); offAbort(); const sc = clamp01((n - miss) / n) * (next >= n ? 1 : next / n); setTimeout(() => resolve(sc), ROUND_PAUSE_MS); };
    function press(b, si) {
      if (!live || b.disabled) return;
      if (si === next) { b.disabled = true; b.style.borderColor = COLOR_RIGHT; b.style.background = COLOR_RIGHT_BG; next++; if (next >= n) { fb.textContent = L('pts', { s: Math.round(clamp01((n - miss) / n) * PCT) }); fb.style.color = COLOR_RIGHT; end(); } }
      else { miss++; fb.textContent = L('seq_wrong'); fb.style.color = COLOR_WRONG; b.style.background = COLOR_WRONG_BG; setTimeout(() => { if (!b.disabled) b.style.background = ''; }, ROUND_PAUSE_MS / 2); }
    }
    stopKeys = keys(e => { const k = parseInt(e.key, 10); if (k >= 1 && k <= btns.length) { press(btns[k - 1], +btns[k - 1].dataset.step); return true; } });
    iv = setInterval(() => { const left = o.seconds - (performance.now() - t0) / MS_PER_SEC; tl.textContent = L('secs', { s: Math.max(0, Math.ceil(left)) }); if (left <= 0) { fb.textContent = L('timeup'); end(); } }, TICK_MS);
  });
}

/* ---------- 무예 종목 ---------- */
function canMusket() { try { const p = G.p; return !!(G.flags && G.flags.noGwageo) || (p.techs || []).includes(MUSKET_TECH) || ((p.prods || {})[MUSKET_ITEM] > 0) || ((p.goods || {})[MUSKET_ITEM] > 0); } catch (e) { return false; } }
/* 12/08 §7 승패: 번갈아 겨루는 종목(활쏘기·조총·기사·기창·대장간)은 세션에 s.vsResult = {me, opp, win} 을 남긴다. 받는 쪽은 vsTake 로 읽고 판마다 vsReset. */
function vsReset(s) { if (s) { delete s.__vsP; delete s.vsResult; } }
function vsTake(s) { const r = s && s.vsResult ? s.vsResult : null; if (s) delete s.vsResult; return r; }
async function musketRun(s, x) {
  x = x || {};
  const k = martialStat();
  // 12/08 사용자: 장전 단계 없앰 — 겨냥·발사만(거리별 3발, 번갈아·부채 바람 방해·조총술 테크/무력 보정은 그대로)
  let sum = 0;
  for (const sh of MUSKET_SHOTS) {
    const r = await timingBar(s, Object.assign({ label: L('jc_ev') + ' · ' + L(sh.label), ins: L('jc_aim'), rounds: 1, speed: sh.speed, zoneW: sh.zoneW, zoneAmp: sh.sway, zoneSpeed: sh.swaySpeed, scene: 'jochong', shot: MUSKET_SHOTS.indexOf(sh) }, x));   // 12/08: 보정은 입구(bonusOpt)에서
    if (r === null) return null;
    sum += r;
  }
  return clamp01(sum / MUSKET_SHOTS.length);
}
function martialStat() { return clamp01((stat('str') * MARTIAL_STR_W + stat('tac') * MARTIAL_TAC_W) / (MARTIAL_STR_W + MARTIAL_TAC_W) / STAT_MAX); }
async function martialRun(s, key, x) {   // x = 더 넘길 값(예: 대회 라운드 상대 실력 { oppSkill })
  const ev = MARTIAL[key]; if (!ev || !s) return null;
  x = x || {};
  const k = martialStat(), label = L(ev.name);
  if (ev.kind === 'musket') return musketRun(s, x);
  if (ev.kind === 'bar') return timingBar(s, Object.assign({ label, rounds: ev.rounds, speed: ev.speed, zoneW: ev.zoneW, zoneAmp: ev.zoneAmp, zoneSpeed: ev.zoneSpeed, wind: ev.wind, scene: key }, x));   // 12/08: 보정은 입구(bonusOpt)에서
  if (ev.kind === 'react') return reaction(s, Object.assign({ label, rounds: ev.rounds, windowMs: ev.windowMs, scene: key }, x));
  if (ev.kind === 'mash') return mash(s, Object.assign({ label, seconds: ev.seconds, target: ev.target, scene: key }, x));
  return null;
}
function martialAuto() { return clamp01(martialStat() * AUTO_STAT_W + Math.random() * AUTO_RAND_W); }

/* ---------- 사냥터 무예 연습 ---------- */
async function practice() {
  if (typeof G === 'undefined' || !G || !G.p) return;
  if (typeof useDay === 'function' && !(await useDay(PRACTICE_STA))) return;
  const s = session({ title: L('pr_title') });
  let key = null, sc = null;
  const list = MARTIAL_ORDER.concat(canMusket() ? ['jochong'] : []);
  if (s) {
    const i = await choice(s, { text: L('pr_pick'), options: list.map(k => ({ label: L(MARTIAL[k].name) })) });
    if (i !== null) { key = list[i]; sc = await martialRun(s, key); }
  }
  if (!key) key = list[Math.floor(Math.random() * list.length)];
  if (sc === null) sc = martialAuto();
  const msg = L('pr_done', { ev: L(MARTIAL[key].name), s: Math.round(sc * PCT) });
  if (s) { await result(s, { head: L('pts', { s: Math.round(sc * PCT) }), lines: [msg] }); s.close(); }
  if (typeof grow === 'function') grow('str', PRACTICE_GROW_BASE + PRACTICE_GROW_SCORE * sc);
  if (G.news) G.news.push(msg);
  if (typeof spend === 'function') await spend(PRACTICE_DAYS, PRACTICE_STA);
}

/* ---------- 장터 흥정 ---------- */
function hgCap() { const avg = (stat('cha') + stat('spe') + stat('biz')) / 3; return HG_BASE_CAP + (HG_TOP_CAP - HG_BASE_CAP) * clamp01(avg / STAT_MAX); }
function dayKey() { const p = G.p || {}; return [G.y, G.m, G.d, p.days].join('|'); }
function hgState(cid) {
  const p = G.p; if (!p) return null;
  const key = dayKey();
  if (!p.hg1207 || p.hg1207.key !== key) p.hg1207 = { key, m: {} };
  return p.hg1207.m[cid] || (p.hg1207.m[cid] = { pct: 0, lock: false, bought: {}, sold: {} });
}
const fmtPct = v => Math.round(v * PCT * HG_PCT_DIGITS) / HG_PCT_DIGITS;
let ACT = null;
async function haggle(c) {
  const st = hgState(c.id); if (!st || st.lock || st.pct > 0) return;
  const cap = hgCap();
  const s = session({ title: L('hg_title'), opp: 'merchant' });
  let sc = s ? await timingBar(s, { ins: L('hg_ins', { c: fmtPct(cap) }), rounds: HG_ROUNDS, speed: HG_SPEED, zoneW: HG_ZONE, scene: 'haggle' }) : null;
  if (sc === null) sc = clamp01((hgCap() - HG_BASE_CAP) / (HG_TOP_CAP - HG_BASE_CAP) * HG_AUTO_STAT + Math.random() * HG_AUTO_RAND);
  let msg;
  if (sc < HG_FAIL_SCORE) { st.lock = true; msg = L('hg_fail'); }
  else { st.pct = sc * cap; msg = L('hg_ok', { p: fmtPct(st.pct) }); }
  if (s) { await result(s, { head: L('pts', { s: Math.round(sc * PCT) }), lines: [msg] }); s.close(); }
  else if (typeof toast === 'function') toast(msg);
  hgBar();
}
function hgBar() {
  if (!ACT) return;
  const w = document.getElementById('win');
  if (!w || w.hidden || w.dataset.title !== ACT.title) { if (w && w.dataset.title !== ACT.title) ACT = null; return; }
  const st = hgState(ACT.c.id); if (!st) return;
  let bar = w.querySelector('#hg1207');
  if (!bar) {
    const sub = w.querySelector('.sub'); if (!sub || !sub.parentNode) return;
    bar = el('div', 'display:flex;gap:8px;align-items:center;margin:4px 0'); bar.id = 'hg1207';
    sub.parentNode.insertBefore(bar, sub.nextSibling);
  }
  const txt = st.lock ? L('hg_lock') : st.pct > 0 ? L('hg_on', { p: fmtPct(st.pct) }) : L('hg_ins', { c: fmtPct(hgCap()) });
  if (bar.dataset.txt === txt) return;
  bar.dataset.txt = txt; bar.innerHTML = '';
  const b = el('button', null, L('hg_btn')); b.id = 'hg1207-btn'; b.disabled = st.lock || st.pct > 0;
  const c = ACT.c; b.onclick = () => haggle(c);
  bar.appendChild(b); bar.appendChild(el('small', null, txt));
}
const TRADE_SEL = '[data-b],[data-s],[data-pl],[data-ps],[data-ms]';
let pend = null;
function onTradeCapture(e) {
  pend = null;
  if (!ACT || !G || !G.p) return;
  const t = e.target && e.target.closest ? e.target.closest(TRADE_SEL) : null;
  const w = document.getElementById('win');
  if (!t || !w || !w.contains(t) || w.dataset.title !== ACT.title) return;
  const st = hgState(ACT.c.id); if (!st) return;
  const buy = t.hasAttribute('data-b');
  const g = t.dataset.b || t.dataset.s || t.dataset.pl || t.dataset.ps || t.dataset.ms || '';
  pend = { m0: G.p.money, buy, g, st };
}
function onTradeBubble() {
  const q = pend; pend = null;
  if (!q || !G || !G.p) return;
  const delta = G.p.money - q.m0, st = q.st, pct = st.pct;
  if (q.buy && delta < 0) {
    if (pct > 0 && !st.sold[q.g]) { const n = Math.round(-delta * pct); if (n > 0) { G.p.money += n; note(L('hg_save', { n })); } }
    st.bought[q.g] = true;
  } else if (!q.buy && delta > 0) {
    if (pct > 0 && !st.bought[q.g]) { const n = Math.round(delta * pct); if (n > 0) { G.p.money += n; note(L('hg_gain', { n })); } }
    st.sold[q.g] = true;
  }
}
function note(msg) {
  try { const t = document.getElementById('toast'); const prev = t && !t.hidden ? t.textContent : ''; if (typeof toast === 'function') toast(prev ? prev + ' · ' + msg : msg); } catch (e) {}
  try { if (typeof refresh === 'function') refresh(); } catch (e) {}
}

/* ---------- 설치 ---------- */
function installHunt() {
  if (typeof bActions !== 'function' || bActions.__mg1207) return false;
  const _ba = bActions;
  const wrapped = function (id, c) {
    const A = _ba.apply(this, arguments) || [];
    try { if (id === 'hunt' && G && G.p && !A.some(a => a && a.__mg1207)) A.push({ l: L('pr_btn'), fn: practice, day: 1, __mg1207: true }); } catch (e) {}
    return A;
  };
  wrapped.__mg1207 = true;
  bActions = wrapped;
  return true;
}
function installTrade() {
  if (typeof tradeWin !== 'function' || tradeWin.__mg1207) return false;
  const _tw = tradeWin;
  const wrapped = function (c) {
    const r = _tw.apply(this, arguments);
    try { const w = document.getElementById('win'); if (c && w) { ACT = { c, title: w.dataset.title }; hgBar(); } } catch (e) {}
    return r;
  };
  wrapped.__mg1207 = true;
  tradeWin = wrapped;
  document.addEventListener('click', onTradeCapture, true);
  document.addEventListener('click', onTradeBubble, false);
  const w = document.getElementById('win');
  if (w && typeof MutationObserver === 'function') new MutationObserver(() => { if (ACT) hgBar(); }).observe(w, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'data-title'] });
  return true;
}
function install() { const a = installHunt(), b = installTrade(); return a && b; }

window.Minigame1207 = { vsReset, vsTake, L, addDict, pickLang, session, speak, bubble, playVoice, pickLine, VOICES, LINE_COUNT, lang, timingBar, reaction, mash, choice, result, battle, quiz, sequence, canMusket, wait, martialRun, martialAuto, martialStat, MARTIAL, MARTIAL_ORDER, practice, haggle, hgCap, hgState };
if (!install()) window.addEventListener('load', install);
})();
