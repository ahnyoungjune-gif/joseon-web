/* ==== fist1211.js — 맨손 격투 미니게임 (안드로이드판 2D 옆모습) — 12/11 설계2 지시 · 오너 확정 12/11 ====
   설계서: D:\조선입지전_새프로젝트\설계2\격투미니게임_1211\맨손격투_미니게임_설계서.md (오너 수정 12/11 이 설계서보다 먼저)
   - 「단오 격투 대회」(contest1207 종목 'fist', 옛 'ssi')의 한 대결 = 이 장면. mgscene1208 SCENES.fist → Fist1211.play(s, o).
     돌려주는 값 = 0~1 점수, 그리고 s.vsResult = { me: 이긴 판, opp: 진 판, win } (contest 가 vsTake 로 승패를 읽음). 건너뛰기 = null.
   - 자동 기술이 기본: 내 인물도 배운 기술로 저절로 싸운다. 플레이어는 마우스로 끼어든다.
       왼쪽 클릭 = 손 · 오른쪽 클릭 = 발 · 휠 위 = 잡기(맞힌 직후면 연계) · 휠 아래 = 가드(상대 기술이 닿기 직전이면 피하기)
       모바일 = 같은 네 동작 화면 단추 4개. 키보드 J·K·L·B 도 같다(보조).
   - 규칙: 한 판 60초(시간 끝 → 체력 많은 쪽, 같으면 연장 10초) · 3판 2선승 · KO(체력 0) · 링아웃(가로 링 선 가장자리 밖). 반칙 없음.
   - 판정: 60fps 프레임 — 시작(st)→활성(ac)→회복(rc). 높이 상·중·하: 서 가드 = 상·중, 앉아 가드 = 하(가드 높이는 저절로 맞춤).
     잡기는 가드를 뚫고, 같은 때 잡으면 풀림. 맞힌 뒤 0.35초 안 다음 기술 = 연계(피해 -10%씩, 최소 50%). 같은 기술 거듭 = 피해↓, 상대 가드↑.
   - AI 3단계(대회 급수): 입문(반응 0.5초·가드 40%) · 숙련(0.3초·65%·연계) · 명인(0.15초·75%·잡기 풀기·가장자리 밀기·피하기) + 버릇 하나.
   - 표현: 이 파일은 청소년판(빛·먼지만). 19금판 표현은 19금판 빌드에만 들어가는 별도 파일(19금 확장 파일(_adult19 폴더))이 Fist1211.useExt 로 붙인다(격투 3차 —
     빌드 분리: 설계2\격투미니게임_1211\계획_19금빌드분리_1211.md). 청소년판 빌드에는 그 파일·그림이 없다.
   - 격투 2차(12/11): 무술 20개(연구창 「무술」 탭 = skills.js 16 + navy.js 도술 hm_* 4) 모두 맨손 변형으로 — 배운 것만 쓴다.
     참고표 §5 프레임 값 · 잡기 시작 12f · 잡힌 뒤 풀기 창 16f · 메치기 16. 철피공·기혈공·화상 값은 TUNE(시험으로 정함).
   - 그림(격투 3차): 코덱스 얼굴층 시트(남 m_yangban·여 f_common, 층 body→face→band→foreground, 18칸 384×512, 발선 y=491)를 FIST_ART_DIR 에서 읽어 겹쳐 그린다.
     시트 판이 바뀌면 FIST_ART_DIR 한 줄만 바꾼다(설계2\격투미니게임_1211\sync_fist_art.py 가 복사·이 줄 바꿈). 시트가 없으면 fi_me·fi_opp(MGART1208) → 임시 몸(뼈대).
     배경은 단오 마당 그림 ss_bg 가 있으면 그것.
   - 기술 표 GEN 블록은 도구(설계2\격투미니게임_1211\fist_extract.py)가 skills.js·전투실험실 SKL 의 맨손(권법) 기술을 뽑아 채운다(무기 기술 제외). 손으로 고치지 말 것.
   글 26개 언어(18개 직접, 새 8개 hi ms nl sv cs hu fil ro 는 영어). minigame1207.js·mgscene1208.js 뒤에 불러야 한다. */
(function () {
'use strict';
if (window.Fist1211) return;
const MG = () => window.Minigame1207;
const W = 1280, H = 720, STEP = 1000 / 60;
// 표현 판 구분(격투 3차): window 변수로는 안 켜진다. 19금판 빌드의 19금 확장 파일(_adult19 폴더) 가 useExt 로 붙고, 그 파일의 빌드 상수 + 성인 인증 계정일 때만 ext() 가 살아 있다.
let EXT = null;
const ext = () => { try { return EXT && EXT.on() ? EXT : null; } catch (e) { return null; } };
const RATING = () => (ext() ? 'adult' : 'teen');
const RULE = { roundSec: 60, otSec: 10, needWins: 2, maxRounds: 3, hp: 100 };
const HITSTOP_F = 6;   // 12/11 공통시스템 E6: 정타 히트스톱 0.1초 = 60fps 고정 걸음 6개
// 시험으로 정한 값(격투 2차 12/11, 근거는 설계2\격투미니게임_1211\보고_격투2차_1211.md):
//   ironHp  철피공 = 판 시작 최대 체력 + ironHp × 성취 배율(0.7+0.6·m/100)
//   vital   기혈공 = 싸우는 중 초당 회복 체력 × 성취 배율(판 사이는 어차피 체력이 다 참)
//   burn    화염권 화상 = 맞힌 뒤 burnSec 초 동안 합 burn 피해(× 성취 배율) · grabBreak 잡힌 뒤 풀기 창(프레임, 메치기 16f째 던짐과 맞춤)
//   armorHits·armorDmg·armorWin  호조권 「범의 버팀」(격투 3차) = 활성 직전 armorWin 프레임~활성 동안 armorHits 대까지 끊기지 않음, 그 피해 × armorDmg
const TUNE = { ironHp: 5, vital: 0.12, burn: 4, burnSec: 3, grabBreak: 16, armorHits: 1, armorDmg: 1, armorWin: 3 };
const RING = { L: 155, R: 1125, G: 600, warn: 120 };   // 2D 가로 링 선(3D 링 지름 50m 는 체험판·Unity) · 4차: 배경 모래판 돌 테두리 안쪽 끝에 맞춤(전 110~1170 은 테두리 바깥·구경꾼 자리)
const NOTE = { round: 1.0, start: 0.8, end: 1.2, ot: 1.0, final: 1.5 };   // 정중앙 알림(초) — 그동안 입력 잠금
const CH_WIN = 21, BUF = 14, DODGE_WIN = 8, GHOST_DELAY = 24, HOLD_AUTO = 50;
const WALK_F = 3.4, WALK_B = 2.6, MIN_GAP = 66;
// 키 배율(오너 12/11, 스펙 9항): 몸 크기 = 정한 키 ÷ 기준 키. 기준 남 161.3·여 152.6cm, 범위 ±10%(남 145~177·여 137~168, body1208.js RANGE).
//   2D 그림(fi_me·fi_opp 18칸 384×512)은 남 기준 몸(몸공통값.md 4절: 남 161.3cm = 354px, 발 기준선 y=491) → 배율 = 키 ÷ 161.3, 발 기준선 491 을 바닥에 고정.
//   임시 몸(뼈대)도 남 161.3cm 기준으로 같은 배율. 판정 상자(닿는 거리·몸 사이·맞는 높이)도 같은 배율.
//   오너 12/11: 키 범위 150~230cm(남녀 공통). 2D 칸은 원래 규격(384×512, 발선 491) 그대로 — 배율은 칸 안에 서 있는 키가 들어가는 데까지만, 그 위는 끝값.
//   끝값(실측): fi_me 준비 칸 머리 꼭대기 y=138 → 353px → ×491/353 = 1.391 (남 그림 224.4cm). 여 그림(아직 없음)은 몸공통값.md 4절 321px → ×1.530 (233.4cm).
//   1211 키몸무게 오너 확정 7번: 끝값은 준비 칸이 아니라 「모든 칸」 기준 — 남 208cm(가장 큰 칸 메치기 380px: 491/380 × 161.3 = 208.4) · 여 196cm.
//   어떤 동작(메치기·승리·던져져 날 때)에서도 머리가 잘리지 않게 그림·판정 모두 이 끝값에서 멈춘다. 3D 는 끝값 없이 150~230 전 범위.
const BODY_CM = { m: 161.3, f: 152.6 }, H_MIN = 150, H_MAX = 230, STAND_PX = { m: 353, f: 321 }, CAP_CM = { m: 208, f: 196 }, SHEET_SEX = 'm', CELL_W = 384, CELL_H = 512, FOOT_Y = 491, SHEET_W = 300, BODY_HALF = 26;
const kOf = (cm, art) => { art = art || SHEET_SEX; const h = clamp(+cm || BODY_CM[art], H_MIN, H_MAX); return Math.min(h, CAP_CM[art]) / BODY_CM[art]; };
/* 오너 재정정 12/11 「속도는 키가 아니라 체격(BMI)」(앞의 제곱근·키 규칙 취소): BMI = kg ÷ m². BMI 22 에서 1.0,
   낮으면 BMI 1마다 +1%(최대 1.1, BMI 12 이하), 높으면 1마다 −2%(최소 0.7, BMI 37 이상). 키는 속도와 무관. 몸무게를 모르면(상대 NPC) 1.0.
   앞뒤 걷기에만 쓴다(공격 속도 불변). 3D 걷기·뛰기도 같은 식. */
const spdOf = (cm, kg) => { if (!kg) return 1; const h = clamp(+cm || BODY_CM.m, H_MIN, H_MAX), bmi = clamp(+kg, 35, 185) / Math.pow(h / 100, 2);
  return bmi <= 22 ? Math.min(1.1, 1 + 0.01 * (22 - bmi)) : Math.max(0.7, 1 - 0.02 * (bmi - 22)); };
const kCm = (k, art) => +(k * BODY_CM[art || SHEET_SEX]).toFixed(1);   // 배율 → 실제로 그린 키(cm)
// 격투 3차: 코덱스 얼굴층 시트 — 판(수정10e 등)이 바뀌면 이 한 줄만 바꾼다(sync_fist_art.py --set). 층 파일 이름 = <SHEET_NAME>_<층>.png
const FIST_ART_DIR = 'img/fist1211/r10e/';
const SHEET_NAME = { m: 'm_yangban', f: 'f_common' }, LAYERS = ['body', 'face', 'band', 'foreground'];
const HELP_KEY = 'fist1211_help';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clamp01 = v => clamp(v, 0, 1);
const lerp = (a, b, t) => a + (b - a) * t;
/* 1211 대전: 계산용 시드 난수(mulberry32) — 같은 시드 + 같은 입력(걸음 번호) = 같은 결과(리플레이·검증·AI 판 재현).
   판마다 play(o.seed) 로 정함(없으면 새 시드를 뽑아 S.seed 에 적음). 그리기 흔들림·19금 확장(api)은 화면 전용 Math.random(vrnd). */
const mulberry32 = a => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let _rng = mulberry32((Math.random() * 4294967296) >>> 0);
const R01 = () => _rng();
const rnd = (a, b) => a + R01() * (b - a);
const pick = a => a[Math.floor(R01() * a.length)];
const vrnd = (a, b) => a + Math.random() * (b - a);
const vpick = a => a[Math.floor(Math.random() * a.length)];
const D2R = Math.PI / 180;

/* ---------- 글 (ko|en|ja|zh-CN|zh-TW|es|pt|de|fr|ru|vi|id|tr|pl|it|uk|th|ar + 새 8개 영어) ---------- */
const P = a => a.concat(Array(8).fill(a[1])).join('|');
const TXT = {
  'fist.title': P(['맨손 격투', 'Bare-Hand Fighting', '素手格闘', '徒手格斗', '徒手格鬥', 'Lucha a mano limpia', 'Luta de mãos nuas', 'Faustkampf', 'Combat à mains nues', 'Рукопашный бой', 'Đấu tay không', 'Pertarungan tangan kosong', 'Çıplak el dövüşü', 'Walka wręcz', 'Lotta a mani nude', 'Рукопашний бій', 'การต่อสู้มือเปล่า', 'القتال بالأيدي العارية']),
  'fist.rd.1': P(['1판', 'Round 1', '第1本', '第1局', '第1局', 'Asalto 1', 'Round 1', 'Runde 1', 'Manche 1', 'Раунд 1', 'Hiệp 1', 'Ronde 1', '1. raunt', 'Runda 1', 'Round 1', 'Раунд 1', 'ยกที่ 1', 'الجولة 1']),
  'fist.rd.2': P(['2판', 'Round 2', '第2本', '第2局', '第2局', 'Asalto 2', 'Round 2', 'Runde 2', 'Manche 2', 'Раунд 2', 'Hiệp 2', 'Ronde 2', '2. raunt', 'Runda 2', 'Round 2', 'Раунд 2', 'ยกที่ 2', 'الجولة 2']),
  'fist.rd.3': P(['결승판', 'Final round', '最終本', '决胜局', '決勝局', 'Asalto final', 'Round final', 'Entscheidungsrunde', 'Manche décisive', 'Решающий раунд', 'Hiệp quyết định', 'Ronde penentu', 'Final raundu', 'Runda decydująca', 'Round decisivo', 'Вирішальний раунд', 'ยกตัดสิน', 'الجولة الحاسمة']),
  'fist.start': P(['시작!', 'Fight!', '始め！', '开始！', '開始！', '¡Luchen!', 'Lutem!', 'Kampf!', 'Combattez !', 'Бой!', 'Bắt đầu!', 'Mulai!', 'Başla!', 'Walka!', 'Combattete!', 'Бій!', 'เริ่ม!', 'ابدأ!']),
  'fist.ko': P(['KO', 'KO', 'KO', 'KO', 'KO', 'KO', 'KO', 'K.O.', 'K.-O.', 'Нокаут', 'KO', 'KO', 'Nakavt', 'Nokaut', 'KO', 'Нокаут', 'น็อก', 'ضربة قاضية']),
  'fist.ringout': ['링아웃', 'Ring out', 'リングアウト', '出界', '出界', 'Fuera del ring', 'Fora do ringue', 'Ring-out', 'Sortie de ring', 'Аут за ринг', 'Văng khỏi đài', 'Keluar arena', 'Ring dışı', 'Wypadnięcie z ringu', 'Fuori dal ring', 'Аут за ринг', 'ตกเวที', 'خروج من الحلبة', 'रिंग आउट', 'Keluar gelanggang', 'Uit de ring', 'Utanför ringen', 'Mimo ring', 'Ringen kívül', 'Labas ng ring', 'În afara ringului'].join('|'),   // 4차: 26개 언어 모두 직접
  'fist.time': P(['시간 끝', 'Time up', '時間切れ', '时间到', '時間到', 'Se acabó el tiempo', 'Tempo esgotado', 'Zeit um', 'Temps écoulé', 'Время вышло', 'Hết giờ', 'Waktu habis', 'Süre doldu', 'Koniec czasu', 'Tempo scaduto', 'Час вийшов', 'หมดเวลา', 'انتهى الوقت']),
  'fist.ot': P(['연장', 'Overtime', '延長', '加时', '加時', 'Prórroga', 'Prorrogação', 'Verlängerung', 'Prolongation', 'Овертайм', 'Hiệp phụ', 'Perpanjangan', 'Uzatma', 'Dogrywka', 'Supplementare', 'Овертайм', 'ต่อเวลา', 'وقت إضافي']),
  'fist.win': P(['승리', 'Victory', '勝利', '胜利', '勝利', 'Victoria', 'Vitória', 'Sieg', 'Victoire', 'Победа', 'Chiến thắng', 'Menang', 'Zafer', 'Zwycięstwo', 'Vittoria', 'Перемога', 'ชนะ', 'فوز']),
  'fist.lose': P(['패배', 'Defeat', '敗北', '失败', '失敗', 'Derrota', 'Derrota', 'Niederlage', 'Défaite', 'Поражение', 'Thất bại', 'Kalah', 'Yenilgi', 'Porażka', 'Sconfitta', 'Поразка', 'แพ้', 'هزيمة']),
  'fist.chain': P(['연계 {n}', 'Chain {n}', '連係 {n}', '连击 {n}', '連擊 {n}', 'Combo {n}', 'Combo {n}', 'Kombo {n}', 'Combo {n}', 'Связка {n}', 'Liên hoàn {n}', 'Rantai {n}', 'Kombo {n}', 'Kombo {n}', 'Combo {n}', 'Зв’язка {n}', 'คอมโบ {n}', 'سلسلة {n}']),
  'fist.hud.time': P(['시간', 'Time', '時間', '时间', '時間', 'Tiempo', 'Tempo', 'Zeit', 'Temps', 'Время', 'Giờ', 'Waktu', 'Süre', 'Czas', 'Tempo', 'Час', 'เวลา', 'الوقت']),
  'fist.hud.hp': P(['체력', 'HP', '体力', '体力', '體力', 'Vida', 'Vida', 'LP', 'PV', 'Здоровье', 'Thể lực', 'Tenaga', 'Can', 'Zdrowie', 'Vita', 'Здоров’я', 'พลัง', 'الصحة']),
  'fist.me': P(['나', 'You', '自分', '我', '我', 'Tú', 'Você', 'Du', 'Vous', 'Вы', 'Bạn', 'Anda', 'Sen', 'Ty', 'Tu', 'Ви', 'คุณ', 'أنت']),
  'fist.opp': P(['상대', 'Rival', '相手', '对手', '對手', 'Rival', 'Rival', 'Gegner', 'Adversaire', 'Соперник', 'Đối thủ', 'Lawan', 'Rakip', 'Rywal', 'Avversario', 'Суперник', 'คู่ต่อสู้', 'الخصم']),
  'fist.dodge': P(['피함!', 'Dodged!', '回避！', '闪开！', '閃開！', '¡Esquivado!', 'Esquivou!', 'Ausgewichen!', 'Esquivé !', 'Уклон!', 'Né được!', 'Menghindar!', 'Kaçtı!', 'Unik!', 'Schivato!', 'Ухил!', 'หลบได้!', 'تفادٍ!']),
  'fist.guard': P(['막음', 'Blocked', '防いだ', '挡住', '擋住', 'Bloqueado', 'Bloqueado', 'Geblockt', 'Paré', 'Блок', 'Đỡ được', 'Tertangkis', 'Bloklandı', 'Zablokowano', 'Parato', 'Блок', 'ป้องกัน', 'صدّ']),
  'fist.break': P(['풀기!', 'Break!', '外した！', '挣脱！', '掙脫！', '¡Zafado!', 'Escapou!', 'Gelöst!', 'Dégagé !', 'Вырвался!', 'Gỡ được!', 'Lepas!', 'Kurtuldu!', 'Wyrwał się!', 'Liberato!', 'Вирвався!', 'หลุด!', 'تحرّر!']),
  'fist.b.hand': P(['손', 'Hand', '手', '手', '手', 'Mano', 'Mão', 'Hand', 'Main', 'Рука', 'Tay', 'Tangan', 'El', 'Ręka', 'Mano', 'Рука', 'มือ', 'يد']),
  'fist.b.foot': P(['발', 'Foot', '足', '脚', '腳', 'Pie', 'Pé', 'Fuß', 'Pied', 'Нога', 'Chân', 'Kaki', 'Ayak', 'Noga', 'Piede', 'Нога', 'เท้า', 'قدم']),
  'fist.b.grab': P(['잡기·연계', 'Grab · chain', '掴み・連係', '抓取·连击', '抓取·連擊', 'Agarre · combo', 'Agarrar · combo', 'Griff · Kombo', 'Saisie · combo', 'Захват · связка', 'Túm · liên hoàn', 'Pegang · rantai', 'Tut · kombo', 'Chwyt · kombo', 'Presa · combo', 'Захоплення · зв’язка', 'จับ · คอมโบ', 'إمساك · سلسلة']),
  'fist.b.guard': P(['가드·피하기', 'Guard · dodge', 'ガード・回避', '格挡·闪避', '格擋·閃避', 'Guardia · esquiva', 'Guarda · esquiva', 'Deckung · Ausweichen', 'Garde · esquive', 'Блок · уклон', 'Đỡ · né', 'Tangkis · hindar', 'Gard · kaç', 'Garda · unik', 'Guardia · schivata', 'Блок · ухил', 'ป้องกัน · หลบ', 'صدّ · تفادٍ']),
  'fist.help.1': P(['배운 기술은 저절로 나갑니다 — 때를 맞춰 끼어드세요', 'Your learned moves fire on their own — step in with good timing', '覚えた技は自動で出る — タイミングよく割り込もう', '学会的招式会自动使出——抓准时机介入', '學會的招式會自動使出——抓準時機介入', 'Tus técnicas salen solas: intervén en el momento justo', 'Seus golpes saem sozinhos — intervenha na hora certa', 'Gelernte Techniken kommen von selbst — greif im richtigen Moment ein', 'Vos techniques partent seules — intervenez au bon moment', 'Выученные приёмы идут сами — вмешивайтесь вовремя', 'Chiêu đã học tự ra đòn — hãy chen vào đúng lúc', 'Jurus yang dipelajari keluar sendiri — masuklah tepat waktu', 'Öğrendiğin teknikler kendiliğinden çıkar — doğru anda araya gir', 'Wyuczone techniki wychodzą same — wtrącaj się w porę', 'Le tecniche apprese partono da sole: intervieni al momento giusto', 'Вивчені прийоми йдуть самі — втручайтеся вчасно', 'ท่าที่เรียนจะออกเอง — แทรกให้ถูกจังหวะ', 'تنطلق الحركات المكتسبة وحدها — تدخّل في الوقت المناسب']),
  'fist.help.2': P(['왼쪽 클릭 = 손 (주먹·손바닥)', 'Left click = hand (fist, palm)', '左クリック = 手（拳・掌）', '左键 = 手（拳·掌）', '左鍵 = 手（拳·掌）', 'Clic izquierdo = mano (puño, palma)', 'Clique esquerdo = mão (punho, palma)', 'Linksklick = Hand (Faust, Handballen)', 'Clic gauche = main (poing, paume)', 'Левый щелчок = рука (кулак, ладонь)', 'Nhấp trái = tay (nắm đấm, bàn tay)', 'Klik kiri = tangan (tinju, telapak)', 'Sol tık = el (yumruk, avuç)', 'Lewy klik = ręka (pięść, dłoń)', 'Clic sinistro = mano (pugno, palmo)', 'Лівий клік = рука (кулак, долоня)', 'คลิกซ้าย = มือ (หมัด ฝ่ามือ)', 'النقر الأيسر = اليد (قبضة، كف)']),
  'fist.help.3': P(['오른쪽 클릭 = 발 (발질·택견 발)', 'Right click = foot (kicks)', '右クリック = 足（蹴り）', '右键 = 脚（踢）', '右鍵 = 腳（踢）', 'Clic derecho = pie (patadas)', 'Clique direito = pé (chutes)', 'Rechtsklick = Fuß (Tritte)', 'Clic droit = pied (coups de pied)', 'Правый щелчок = нога (удары ногами)', 'Nhấp phải = chân (đá)', 'Klik kanan = kaki (tendangan)', 'Sağ tık = ayak (tekmeler)', 'Prawy klik = noga (kopnięcia)', 'Clic destro = piede (calci)', 'Правий клік = нога (удари ногами)', 'คลิกขวา = เท้า (เตะ)', 'النقر الأيمن = القدم (ركلات)']),
  'fist.help.4': P(['휠 위 = 잡기 · 맞힌 직후면 연계', 'Wheel up = grab · right after a hit: chain', 'ホイール上 = 掴み・当てた直後なら連係', '滚轮上 = 抓取·刚命中时为连击', '滾輪上 = 抓取·剛命中時為連擊', 'Rueda arriba = agarre · tras acertar: combo', 'Roda para cima = agarrar · logo após acertar: combo', 'Rad hoch = Griff · direkt nach Treffer: Kombo', 'Molette haut = saisie · juste après un coup : combo', 'Колесо вверх = захват · сразу после попадания: связка', 'Cuộn lên = túm · ngay sau khi trúng: liên hoàn', 'Roda atas = pegang · tepat setelah kena: rantai', 'Tekerlek yukarı = tut · isabetten hemen sonra: kombo', 'Kółko w górę = chwyt · tuż po trafieniu: kombo', 'Rotella su = presa · subito dopo un colpo: combo', 'Коліщатко вгору = захоплення · одразу після влучання: зв’язка', 'ล้อขึ้น = จับ · หลังโดนทันที: คอมโบ', 'العجلة لأعلى = إمساك · بعد الإصابة مباشرة: سلسلة']),
  'fist.help.5': P(['휠 아래 = 가드 · 닿기 직전이면 피하기', 'Wheel down = guard · just before impact: dodge', 'ホイール下 = ガード・当たる直前なら回避', '滚轮下 = 格挡·即将命中时为闪避', '滾輪下 = 格擋·即將命中時為閃避', 'Rueda abajo = guardia · justo antes del golpe: esquiva', 'Roda para baixo = guarda · logo antes do golpe: esquiva', 'Rad runter = Deckung · kurz vor dem Treffer: Ausweichen', 'Molette bas = garde · juste avant l’impact : esquive', 'Колесо вниз = блок · перед самым ударом: уклон', 'Cuộn xuống = đỡ · ngay trước khi trúng: né', 'Roda bawah = tangkis · sesaat sebelum kena: hindar', 'Tekerlek aşağı = gard · darbeden hemen önce: kaç', 'Kółko w dół = garda · tuż przed ciosem: unik', 'Rotella giù = guardia · appena prima del colpo: schivata', 'Коліщатко вниз = блок · перед самим ударом: ухил', 'ล้อลง = ป้องกัน · ก่อนโดนนิดเดียว: หลบ', 'العجلة لأسفل = صدّ · قبيل الإصابة: تفادٍ']),
  'fist.help.6': P(['체력 0 = KO · 링 밖 = 링아웃 · 한 판 60초 · 3판 2선승', 'HP 0 = KO · off the ring = ring out · 60 s rounds · best of three', '体力0 = KO・場外 = リングアウト・1本60秒・3本2本先取', '体力0 = KO·出圈 = 出界·每局60秒·三局两胜', '體力0 = KO·出圈 = 出界·每局60秒·三局兩勝', 'Vida 0 = KO · fuera = fuera del ring · asaltos de 60 s · al mejor de tres', 'Vida 0 = KO · fora = fora do ringue · rounds de 60 s · melhor de três', 'LP 0 = K.O. · raus = Ring-out · 60-s-Runden · zwei Gewinnrunden', 'PV 0 = K.-O. · dehors = sortie de ring · manches de 60 s · deux manches gagnantes', 'Здоровье 0 = нокаут · за краем = аут · раунд 60 с · до двух побед', 'Thể lực 0 = KO · ra ngoài = văng đài · hiệp 60 giây · thắng 2 trong 3', 'Tenaga 0 = KO · keluar = keluar arena · ronde 60 dtk · dua dari tiga', 'Can 0 = nakavt · dışarı = ring dışı · 60 sn raunt · üçte iki', 'Zdrowie 0 = nokaut · poza ring = wypadnięcie · rundy 60 s · do dwóch wygranych', 'Vita 0 = KO · fuori = fuori dal ring · round da 60 s · al meglio dei tre', 'Здоров’я 0 = нокаут · за край = аут · раунд 60 с · до двох перемог', 'พลัง 0 = น็อก · ออกนอก = ตกเวที · ยกละ 60 วิ · สามยกชนะสอง', 'الصحة 0 = ضربة قاضية · خارج الحلبة = خروج · جولة 60 ث · الأفضل من ثلاث']),
  'fist.help.tap': P(['화면 단추 넷도 같은 동작 · 누르면 시작', 'The four on-screen buttons do the same · tap to start', '画面の4つのボタンも同じ・押すと開始', '屏幕上四个按钮作用相同·点击开始', '螢幕上四個按鈕作用相同·點擊開始', 'Los cuatro botones en pantalla hacen lo mismo · toca para empezar', 'Os quatro botões na tela fazem o mesmo · toque para começar', 'Die vier Bildschirmknöpfe tun dasselbe · tippen zum Start', 'Les quatre boutons à l’écran font pareil · touchez pour commencer', 'Четыре кнопки на экране делают то же · нажмите, чтобы начать', 'Bốn nút trên màn hình cũng vậy · chạm để bắt đầu', 'Empat tombol layar sama fungsinya · ketuk untuk mulai', 'Ekrandaki dört düğme de aynısını yapar · başlamak için dokun', 'Cztery przyciski na ekranie działają tak samo · dotknij, by zacząć', 'I quattro pulsanti a schermo fanno lo stesso · tocca per iniziare', 'Чотири кнопки на екрані роблять те саме · торкніться, щоб почати', 'ปุ่มบนจอสี่ปุ่มก็เหมือนกัน · แตะเพื่อเริ่ม', 'الأزرار الأربعة على الشاشة تفعل الشيء نفسه · المس للبدء']),
  'fist.sch.subak': P(['수박형', 'Subak style', '手搏型', '手搏型', '手搏型', 'Estilo subak', 'Estilo subak', 'Subak-Stil', 'Style subak', 'Стиль субак', 'Lối thủ bác', 'Gaya subak', 'Subak tarzı', 'Styl subak', 'Stile subak', 'Стиль субак', 'แบบซูบัก', 'أسلوب سوباك']),
  'fist.sch.taek': P(['택견형', 'Taekkyeon style', 'テッキョン型', '跆跟型', '跆跟型', 'Estilo taekkyeon', 'Estilo taekkyeon', 'Taekkyeon-Stil', 'Style taekkyeon', 'Стиль тхэккён', 'Lối taekkyeon', 'Gaya taekkyeon', 'Taekkyeon tarzı', 'Styl taekkyeon', 'Stile taekkyeon', 'Стиль теккьон', 'แบบแท็กกยอน', 'أسلوب تيكيون']),
  'fist.sch.gwon': P(['권법형', 'Fist-arts style', '拳法型', '拳法型', '拳法型', 'Estilo de artes del puño', 'Estilo das artes do punho', 'Faustkunst-Stil', 'Style arts du poing', 'Стиль кулачного искусства', 'Lối quyền thuật', 'Gaya seni tinju', 'Yumruk sanatı tarzı', 'Styl sztuki pięści', 'Stile arti del pugno', 'Стиль мистецтва кулака', 'แบบวิชาหมัด', 'أسلوب فنون القبضة']),
  'fist.sk.h1': P(['곧은손찌름', 'Straight punch', '直突き', '直拳', '直拳', 'Directo', 'Soco direto', 'Gerader Stoß', 'Coup droit', 'Прямой удар', 'Đấm thẳng', 'Pukulan lurus', 'Düz yumruk', 'Prosty cios', 'Diretto', 'Прямий удар', 'หมัดตรง', 'لكمة مستقيمة']),
  'fist.sk.h2': P(['치지르기', 'Rising strike', '突き上げ', '上冲拳', '上衝拳', 'Golpe ascendente', 'Golpe ascendente', 'Aufwärtsschlag', 'Frappe montante', 'Восходящий удар', 'Đấm hất', 'Pukulan naik', 'Yükselen vuruş', 'Cios wznoszący', 'Colpo ascendente', 'Висхідний удар', 'หมัดเสย', 'ضربة صاعدة']),
  'fist.sk.h3': P(['손바닥 밀치기', 'Palm shove', '掌打押し', '推掌', '推掌', 'Empujón de palma', 'Empurrão de palma', 'Handballenstoß', 'Poussée de paume', 'Толчок ладонью', 'Đẩy chưởng', 'Dorongan telapak', 'Avuç itişi', 'Pchnięcie dłonią', 'Spinta di palmo', 'Поштовх долонею', 'ผลักฝ่ามือ', 'دفعة الكف']),
  'fist.sk.f1': P(['걷어차기', 'Low sweep', '足払い蹴り', '扫腿', '掃腿', 'Barrido bajo', 'Rasteira', 'Tiefer Feger', 'Balayage bas', 'Подсечка', 'Quét chân', 'Sapuan rendah', 'Alçak süpürme', 'Niskie podcięcie', 'Spazzata bassa', 'Підсічка', 'เตะกวาด', 'كنسة منخفضة']),
  'fist.sk.f2': P(['곧은발질', 'Front kick', '前蹴り', '正蹬腿', '正蹬腿', 'Patada frontal', 'Chute frontal', 'Vorwärtstritt', 'Coup de pied direct', 'Прямой удар ногой', 'Đá thẳng', 'Tendangan lurus', 'Ön tekme', 'Kopnięcie proste', 'Calcio frontale', 'Прямий удар ногою', 'เตะตรง', 'ركلة أمامية']),
  'fist.sk.f3': P(['돌려차기', 'Spinning kick', '回し蹴り', '回旋踢', '迴旋踢', 'Patada giratoria', 'Chute giratório', 'Drehtritt', 'Coup de pied circulaire', 'Круговой удар ногой', 'Đá xoay', 'Tendangan putar', 'Dönen tekme', 'Kopnięcie obrotowe', 'Calcio rotante', 'Круговий удар ногою', 'เตะหมุน', 'ركلة دائرية']),
  'fist.sk.gr': P(['잡기', 'Grab', '掴み', '抓取', '抓取', 'Agarre', 'Agarrão', 'Griff', 'Saisie', 'Захват', 'Túm', 'Pegangan', 'Tutuş', 'Chwyt', 'Presa', 'Захоплення', 'จับ', 'إمساك']),
  'fist.sk.th': P(['메치기', 'Throw', '投げ', '摔投', '摔投', 'Proyección', 'Projeção', 'Wurf', 'Projection', 'Бросок', 'Quật ngã', 'Bantingan', 'Fırlatma', 'Rzut', 'Proiezione', 'Кидок', 'ทุ่ม', 'رمية']),
  'fist.sk.dn': P(['밟기', 'Stomp', '踏みつけ', '踩踏', '踩踏', 'Pisotón', 'Pisão', 'Stampfer', 'Piétinement', 'Топчущий удар', 'Giẫm', 'Injakan', 'Ezme', 'Nadepnięcie', 'Pestata', 'Тупцювальний удар', 'กระทืบ', 'دوسة'])
};

/* ---------- 기술 표 ----------
   in: H 손 · F 발 · G 잡기 / hi: hi 상 · mid 중 · lo 하 · grab · down(쓰러진 상대) / st·ac·rc: 시작·활성·회복 프레임 / dmg 피해 / hs·bs 맞음·막음 경직
   kb 밀림(px) · ro 링아웃 밀기 가중치(0.5 이상이면 가장자리에서 kb ×1.5) · rg 닿는 거리(px) · kd 쓰러뜨림 · ch 연계 후보 · pose 자세 · sch 계통 */
// 격투 2차(12/11): 격투게임_참고표.md §5 제안 값 적용 — 막혀도 덜 불리하게(hs·bs), 잡기 시작 12f(철권 i12~14·VF 10f 사이), 헛잡기 회복 29f
const BASE = [
  { id: 'h1', in: 'H', hi: 'mid', st: 7, ac: 3, rc: 14, dmg: 5, hs: 22, bs: 17, kb: 14, ro: 0.2, rg: 100, pose: 'hand1', ch: ['h2', 'f1', 'h1'], sch: 'subak' },
  { id: 'h2', in: 'H', hi: 'hi', st: 8, ac: 3, rc: 16, dmg: 8, hs: 24, bs: 16, kb: 24, ro: 0.3, rg: 104, pose: 'hand2', ch: ['f2', 'h3'], sch: 'subak' },
  { id: 'h3', in: 'H', hi: 'mid', st: 12, ac: 4, rc: 20, dmg: 9, hs: 27, bs: 15, kb: 72, ro: 1.0, rg: 106, pose: 'hand3', ch: ['f3'], sch: 'subak', adv: 1 },
  { id: 'f1', in: 'F', hi: 'lo', st: 10, ac: 3, rc: 16, dmg: 6, hs: 16, bs: 8, kb: 16, ro: 0.2, rg: 124, pose: 'foot1', ch: ['h2', 'f2'], sch: 'taek' },
  { id: 'f2', in: 'F', hi: 'mid', st: 13, ac: 4, rc: 20, dmg: 10, hs: 28, bs: 20, kb: 44, ro: 0.6, rg: 134, pose: 'foot2', ch: ['h3', 'f3'], sch: 'taek' },
  { id: 'f3', in: 'F', hi: 'hi', st: 16, ac: 4, rc: 26, dmg: 14, hs: 24, bs: 18, kb: 64, ro: 0.8, rg: 140, pose: 'foot3', kd: 1, ch: [], sch: 'taek', adv: 1 },
  { id: 'gr', in: 'G', hi: 'grab', st: 12, ac: 3, rc: 29, dmg: 0, hs: 0, bs: 0, kb: 0, ro: 0, rg: 86, pose: 'grab', ch: [], sch: 'subak' },
  { id: 'dn', in: 'H', hi: 'down', st: 8, ac: 3, rc: 16, dmg: 4, hs: 0, bs: 0, kb: 0, ro: 0, rg: 120, pose: 'stomp', ch: [], sch: 'subak' }
];
const THROW = { id: 'th', dmg: 16, kb: 150, len: 36, fly: 20, at: 16 };
/*@GEN_TECHS_BEGIN*/
// 도구 fist_extract.py 가 만든 줄(2026-12-11 3차) — 무술 20개(skills.js 16 + navy.js hm_* 4). 손으로 고치지 말 것
const GEN = [
  {"id": "ks_tiger", "in": "H", "hi": "mid", "st": 14, "ac": 4, "rc": 20, "dmg": 15, "hs": 24, "bs": 17, "kb": 72, "ro": 0.72, "rg": 114, "pose": "hand3", "kd": 1, "cdS": 5.0, "ch": ["f2", "h1"], "sch": "gwon", "fx": "#ffa040", "armor": 1, "names": "호조권|Tiger claw|虎爪拳|虎爪拳|虎爪拳|Garra de tigre|Garra de tigre|Tigerkralle|Griffe du tigre|Коготь тигра|Hổ trảo|Cakar harimau|Kaplan pençesi|Pazur tygrysa|Artiglio di tigre|Кіготь тигра|กรงเล็บเสือ|مخلب النمر|Tiger claw|Tiger claw|Tiger claw|Tiger claw|Tiger claw|Tiger claw|Tiger claw|Tiger claw"},
  {"id": "ks_dragon", "in": "F", "hi": "mid", "st": 12, "ac": 4, "rc": 24, "dmg": 8, "hs": 22, "bs": 15, "kb": 108, "ro": 1.0, "rg": 128, "pose": "foot3", "kd": 0, "cdS": 8.0, "ch": ["h2", "h3"], "sch": "taek", "fx": "#80c8ff", "names": "용미각|Dragon tail kick|竜尾脚|龙尾脚|龍尾腳|Patada cola de dragón|Chute cauda de dragão|Drachenschwanztritt|Coup de queue du dragon|Удар хвоста дракона|Long vĩ cước|Tendangan ekor naga|Ejderha kuyruğu tekmesi|Kopnięcie smoczego ogona|Calcio a coda di drago|Удар драконячого хвоста|เตะหางมังกร|ركلة ذيل التنين|Dragon tail kick|Dragon tail kick|Dragon tail kick|Dragon tail kick|Dragon tail kick|Dragon tail kick|Dragon tail kick|Dragon tail kick"},
  {"id": "ks_fire", "in": "H", "hi": "mid", "st": 15, "ac": 4, "rc": 25, "dmg": 9, "hs": 22, "bs": 15, "kb": 65, "ro": 0.65, "rg": 132, "pose": "hand3", "kd": 0, "cdS": 9.0, "ch": ["ar_fire", "f2", "h1"], "sch": "gwon", "fx": "#ff7a20", "burn": 1, "names": "화염권|Flame fist|火炎拳|火焰拳|火焰拳|Puño de llamas|Punho de chamas|Flammenfaust|Poing de flammes|Огненный кулак|Hỏa quyền|Tinju api|Alev yumruğu|Ognista pięść|Pugno di fiamma|Вогняний кулак|หมัดเพลิง|قبضة اللهب|Flame fist|Flame fist|Flame fist|Flame fist|Flame fist|Flame fist|Flame fist|Flame fist"},
  {"id": "ks_phoenix", "in": "H", "hi": "hi", "st": 15, "ac": 4, "rc": 33, "dmg": 12, "hs": 24, "bs": 17, "kb": 85, "ro": 0.85, "rg": 142, "pose": "hand2", "kd": 1, "cdS": 16.0, "ch": ["f2", "h1"], "sch": "gwon", "fx": "#ffb030", "names": "봉황격|Phoenix strike|鳳凰撃|凤凰击|鳳凰擊|Golpe del fénix|Golpe da fênix|Phönixschlag|Frappe du phénix|Удар феникса|Phượng hoàng kích|Serangan phoenix|Anka vuruşu|Uderzenie feniksa|Colpo di fenice|Удар Фенікса|หมัดวิหคเพลิง|ضربة العنقاء|Phoenix strike|Phoenix strike|Phoenix strike|Phoenix strike|Phoenix strike|Phoenix strike|Phoenix strike|Phoenix strike"},
  {"id": "ss_double", "in": "H", "hi": "mid", "st": 9, "ac": 14, "rc": 16, "dmg": 5, "hs": 21, "bs": 15, "kb": 20, "ro": 0.2, "rg": 110, "pose": "hand1", "kd": 0, "cdS": 4.0, "ch": ["f2", "h2"], "sch": "subak", "fx": "#fff3c0", "hits": 2, "gap": 7, "names": "연환참|Double slash|連環斬|连环斩|連環斬|Tajo doble|Corte duplo|Doppelhieb|Double taille|Двойной удар|Song trảm|Tebasan ganda|Çifte kesiş|Podwójne cięcie|Doppio fendente|Подвійний удар|ฟันสองครั้ง|ضربة مزدوجة|Double slash|Double slash|Double slash|Double slash|Double slash|Double slash|Double slash|Double slash"},
  {"id": "ss_whirl", "in": "F", "hi": "mid", "st": 12, "ac": 18, "rc": 22, "dmg": 9, "hs": 20, "bs": 14, "kb": 40, "ro": 0.4, "rg": 120, "pose": "foot3", "kd": 0, "cdS": 9.0, "ch": ["h1", "h3"], "sch": "taek", "fx": "#e8f4ff", "hits": 2, "gap": 9, "names": "회선참|Whirlwind slash|回旋斬|回旋斩|迴旋斬|Tajo torbellino|Corte redemoinho|Wirbelhieb|Taille tourbillon|Вихревой удар|Toàn phong trảm|Tebasan angin puyuh|Kasırga kesişi|Cięcie wichru|Fendente a vortice|Удар-вихор|ฟันลมหมุน|ضربة الزوبعة|Whirlwind slash|Whirlwind slash|Whirlwind slash|Whirlwind slash|Whirlwind slash|Whirlwind slash|Whirlwind slash|Whirlwind slash"},
  {"id": "ss_leap", "in": "F", "hi": "hi", "st": 20, "ac": 4, "rc": 26, "dmg": 13, "hs": 23, "bs": 16, "kb": 70, "ro": 0.7, "rg": 124, "pose": "foot2", "kd": 1, "cdS": 11.0, "ch": [], "sch": "taek", "fx": "#cfe8ff", "dash": 9, "far": 300, "names": "도약참|Leaping slash|跳躍斬|跃斩|躍斬|Tajo en salto|Corte em salto|Sprunghieb|Taille bondissante|Удар в прыжке|Phi thân trảm|Tebasan lompat|Sıçrayarak kesiş|Skokowe cięcie|Fendente in salto|Удар зі стрибка|กระโดดฟัน|ضربة القفز|Leaping slash|Leaping slash|Leaping slash|Leaping slash|Leaping slash|Leaping slash|Leaping slash|Leaping slash"},
  {"id": "ss_berserk", "in": "G", "hi": "buff", "st": 6, "ac": 1, "rc": 10, "dmg": 0, "hs": 0, "bs": 0, "kb": 0, "ro": 0.2, "rg": 999, "pose": "grab", "kd": 0, "cdS": 20.0, "ch": [], "sch": "subak", "fx": "#ff5a3a", "sp": "buff", "buff": "berserk", "dur": 300, "needCombo": 3, "names": "광전|Berserk|狂戦|狂战|狂戰|Furia|Fúria|Raserei|Furie|Ярость|Cuồng chiến|Mengamuk|Çılgınlık|Szał|Furia|Берсерк|คลุ้มคลั่ง|هيجان|Berserk|Berserk|Berserk|Berserk|Berserk|Berserk|Berserk|Berserk"},
  {"id": "ar_multi", "in": "H", "hi": "mid", "st": 11, "ac": 20, "rc": 16, "dmg": 3, "hs": 20, "bs": 14, "kb": 8, "ro": 0.2, "rg": 120, "pose": "hand1", "kd": 0, "cdS": 6.0, "ch": ["h3", "f2"], "sch": "subak", "fx": "#f0e0c0", "hits": 4, "gap": 4, "names": "다중사격|Multishot|多重射撃|多重射击|多重射擊|Disparo múltiple|Disparo múltiplo|Mehrfachschuss|Tir multiple|Множественный выстрел|Đa tiễn|Panah berganda|Çoklu atış|Salwa|Tiro multiplo|Мультипостріл|ยิงหลายดอก|رمية متعددة|Multishot|Multishot|Multishot|Multishot|Multishot|Multishot|Multishot|Multishot"},
  {"id": "ar_fire", "in": "H", "hi": "mid", "st": 8, "ac": 4, "rc": 24, "dmg": 13, "hs": 22, "bs": 15, "kb": 60, "ro": 0.6, "rg": 126, "pose": "hand3", "kd": 1, "cdS": 7.0, "ch": [], "sch": "gwon", "fx": "#ff7020", "chainOnly": 1, "names": "화전|Fire arrow|火箭|火箭|火箭|Flecha de fuego|Flecha de fogo|Feuerpfeil|Flèche de feu|Огненная стрела|Hỏa tiễn|Panah api|Ateş oku|Płonąca strzała|Freccia di fuoco|Вогняна стріла|ลูกธนูไฟ|سهم ناري|Fire arrow|Fire arrow|Fire arrow|Fire arrow|Fire arrow|Fire arrow|Fire arrow|Fire arrow"},
  {"id": "ar_ice", "in": "H", "hi": "mid", "st": 10, "ac": 3, "rc": 20, "dmg": 4, "hs": 21, "bs": 15, "kb": 24, "ro": 0.24, "rg": 118, "pose": "hand2", "kd": 0, "cdS": 8.0, "ch": ["f1", "h1"], "sch": "subak", "fx": "#9ee8ff", "slow": 40, "names": "빙전|Ice arrow|氷箭|冰箭|冰箭|Flecha de hielo|Flecha de gelo|Eispfeil|Flèche de glace|Ледяная стрела|Băng tiễn|Panah es|Buz oku|Lodowa strzała|Freccia di ghiaccio|Крижана стріла|ลูกธนูน้ำแข็ง|سهم جليدي|Ice arrow|Ice arrow|Ice arrow|Ice arrow|Ice arrow|Ice arrow|Ice arrow|Ice arrow"},
  {"id": "sp_impale", "in": "H", "hi": "mid", "st": 14, "ac": 4, "rc": 24, "dmg": 10, "hs": 23, "bs": 16, "kb": 90, "ro": 0.9, "rg": 135, "pose": "hand1", "kd": 0, "cdS": 9.0, "ch": ["f3"], "sch": "subak", "fx": "#e0e8ff", "gpush": 1, "names": "관통창|Piercing spear|貫通槍|贯穿枪|貫穿槍|Lanza perforante|Lança perfurante|Durchbohrender Speer|Lance perçante|Пронзающее копьё|Xuyên thương|Tombak penembus|Delici mızrak|Przeszywająca włócznia|Lancia perforante|Пронизливий спис|หอกทะลวง|رمح خارق|Piercing spear|Piercing spear|Piercing spear|Piercing spear|Piercing spear|Piercing spear|Piercing spear|Piercing spear"},
  {"id": "wc_howl", "in": "D", "hi": "buff", "st": 4, "ac": 1, "rc": 14, "dmg": 0, "hs": 0, "bs": 0, "kb": 0, "ro": 0.2, "rg": 220, "pose": "guard", "kd": 0, "cdS": 14.0, "ch": [], "sch": "gwon", "fx": "#d0b080", "sp": "howl", "dur": 90, "names": "위협의 함성|Intimidating shout|威嚇の喊声|威吓呐喊|威嚇吶喊|Grito intimidante|Grito intimidador|Einschüchternder Schrei|Cri d'intimidation|Устрашающий крик|Uy hiếp hống|Teriakan menggentarkan|Korkutucu nara|Groźny okrzyk|Urlo intimidatorio|Грізний вигук|ตะโกนข่มขวัญ|صيحة مرعبة|Intimidating shout|Intimidating shout|Intimidating shout|Intimidating shout|Intimidating shout|Intimidating shout|Intimidating shout|Intimidating shout"},
  {"id": "wc_order", "in": "D", "hi": "buff", "st": 4, "ac": 1, "rc": 14, "dmg": 0, "hs": 0, "bs": 0, "kb": 0, "ro": 0.2, "rg": 999, "pose": "guard", "kd": 0, "cdS": 22.0, "ch": [], "sch": "gwon", "fx": "#ffd860", "sp": "order", "dur": 480, "names": "전투의 함성|Battle cry|戦闘の喊声|战斗呐喊|戰鬥吶喊|Grito de batalla|Grito de batalha|Schlachtruf|Cri de bataille|Боевой клич|Chiến hống|Seruan perang|Savaş narası|Okrzyk bojowy|Grido di battaglia|Бойовий клич|เสียงโห่ร้องศึก|صيحة المعركة|Battle cry|Battle cry|Battle cry|Battle cry|Battle cry|Battle cry|Battle cry|Battle cry"},
  {"id": "wc_iron", "in": "P", "hi": "none", "st": 0, "ac": 0, "rc": 0, "dmg": 0, "hs": 0, "bs": 0, "kb": 0, "ro": 0.2, "rg": 0, "pose": "idle", "kd": 0, "cdS": 0.0, "ch": [], "sch": "gwon", "fx": "#c0c8d0", "sp": "passive", "names": "철피공|Iron Skin|鉄皮功|铁皮功|鐵皮功|Piel de hierro|Pele de ferro|Eisenhaut|Peau de fer|Железная кожа|Thiết bì công|Kulit Besi|Demir Deri|Żelazna skóra|Pelle di ferro|Залізна шкіра|วิชาผิวเหล็ก|الجلد الحديدي|Iron Skin|Iron Skin|Iron Skin|Iron Skin|Iron Skin|Iron Skin|Iron Skin|Iron Skin"},
  {"id": "wc_vital", "in": "P", "hi": "none", "st": 0, "ac": 0, "rc": 0, "dmg": 0, "hs": 0, "bs": 0, "kb": 0, "ro": 0.2, "rg": 0, "pose": "idle", "kd": 0, "cdS": 0.0, "ch": [], "sch": "gwon", "fx": "#ff6070", "sp": "passive", "names": "기혈공|Vital Flow|気血功|气血功|氣血功|Flujo vital|Fluxo vital|Lebensfluss|Flux vital|Поток жизни|Khí huyết công|Aliran Vital|Yaşam Akışı|Przepływ życia|Flusso vitale|Потік життя|วิชาลมปราณโลหิต|تدفق الحياة|Vital Flow|Vital Flow|Vital Flow|Vital Flow|Vital Flow|Vital Flow|Vital Flow|Vital Flow"},
  {"id": "hm_senpu", "in": "F", "hi": "mid", "st": 12, "ac": 16, "rc": 24, "dmg": 7, "hs": 20, "bs": 14, "kb": 50, "ro": 0.5, "rg": 124, "pose": "foot3", "kd": 1, "cdS": 7.0, "ch": ["h1"], "sch": "taek", "fx": "#e6f2ff", "hits": 2, "gap": 8, "names": "회오리참|Whirlwind Slash|竜巻斬|龙卷斩|龍捲斬|Tajo torbellino|Corte de redemoinho|Wirbelschnitt|Tranche tourbillon|Вихревой разрез|Toàn phong đao|Tebasan Angin Puyuh|Kasırga Kesiği|Wirujące cięcie|Fendente Vorticoso|Удар Вихору|ฟันพายุหมุน|ضربة الإعصار|Whirlwind Slash|Whirlwind Slash|Whirlwind Slash|Whirlwind Slash|Whirlwind Slash|Whirlwind Slash|Whirlwind Slash|Whirlwind Slash"},
  {"id": "hm_kogetsu", "in": "H", "hi": "mid", "st": 10, "ac": 6, "rc": 22, "dmg": 11, "hs": 23, "bs": 16, "kb": 100, "ro": 1.0, "rg": 116, "pose": "hand3", "kd": 0, "cdS": 5.0, "ch": ["f2"], "sch": "gwon", "fx": "#fff0c8", "dash": 3, "names": "회전참|Spinning Slash|回転斬|旋转斩|旋轉斬|Tajo giratorio|Corte giratório|Drehhieb|Taille tournoyante|Вращающийся удар|Toàn chuyển trảm|Tebasan Putar|Dönen Kesik|Cięcie z obrotu|Fendente Rotante|Крутний удар|ฟันหมุนตัว|الضربة الدوّارة|Spinning Slash|Spinning Slash|Spinning Slash|Spinning Slash|Spinning Slash|Spinning Slash|Spinning Slash|Spinning Slash"},
  {"id": "hm_sake", "in": "G", "hi": "mid", "st": 6, "ac": 24, "rc": 20, "dmg": 4, "hs": 20, "bs": 14, "kb": 14, "ro": 0.2, "rg": 120, "pose": "hand2", "kd": 0, "cdS": 18.0, "ch": [], "sch": "subak", "fx": "#ffcf70", "hits": 4, "gap": 6, "needCombo": 3, "names": "오화전신세|Five-Flower Body-Wrap stance|五花纏身勢|五花缠身势|五花纏身勢|Postura de las cinco flores|Postura das cinco flores|Fünf-Blüten-Haltung|Posture des cinq fleurs|Стойка пяти цветков|Ngũ hoa triền thân thế|Jurus lima bunga|Beş çiçek duruşu|Postawa pięciu kwiatów|Postura dei cinque fiori|Стійка п’яти квіток|ท่าห้าบุปผาพันกาย|وضعية الزهور الخمس|Five-Flower Body-Wrap stance|Five-Flower Body-Wrap stance|Five-Flower Body-Wrap stance|Five-Flower Body-Wrap stance|Five-Flower Body-Wrap stance|Five-Flower Body-Wrap stance|Five-Flower Body-Wrap stance|Five-Flower Body-Wrap stance"},
  {"id": "hm_tenha", "in": "G", "hi": "mid", "st": 10, "ac": 4, "rc": 30, "dmg": 18, "hs": 26, "bs": 18, "kb": 110, "ro": 1.0, "rg": 150, "pose": "hand1", "kd": 1, "cdS": 24.0, "ch": [], "sch": "gwon", "fx": "#ffe080", "needCombo": 3, "names": "비결 최종참|Secret Final Slash|秘訣最終斬|秘诀终极斩|秘訣終極斬|Tajo final secreto|Corte final secreto|Geheimer Schlusshieb|Taille finale secrète|Тайный завершающий удар|Bí kíp tuyệt trảm|Tebasan Pamungkas Rahasia|Gizli Son Kesik|Tajemne cięcie ostateczne|Fendente Finale Segreto|Таємний Завершальний Удар|ฟันสุดยอดเคล็ดลับ|الضربة النهائية السرية|Secret Final Slash|Secret Final Slash|Secret Final Slash|Secret Final Slash|Secret Final Slash|Secret Final Slash|Secret Final Slash|Secret Final Slash"}
];
/*@GEN_TECHS_END*/
const MV = {}; BASE.concat(GEN).forEach(m => { MV[m.id] = m; });
GEN.forEach(m => { if (m.names) TXT['fist.sk.' + m.id] = m.names; });
const BASIC5 = ['h1', 'h2', 'f1', 'f2', 'gr'];
// 보통 고르기(자동·손·발 입력)에 들어가는 기술: 연계 전용·연계 n 이상·피하기 뒤·패시브는 뺀다
const isNormal = id => { const m = MV[id]; return !!m && !m.chainOnly && !m.needCombo && m.in !== 'D' && m.in !== 'P' && !m.sp; };
const skPowM = m => 0.7 + 0.6 * (m || 0) / 100;   // 성취도 → 배율(0.7~1.3), 패시브·화상도 같은 배율

/* ---------- AI (설계서 5절) — react: 반응 프레임 · guardP 가드 · hAcc 가드 높이 맞춤 · chainP 연계 · grabBreak 잡기 풀기 · edge 가장자리 밀기 · dodge 피하기 · gap 생각 간격 · rise 일어서기 프레임 ---------- */
const AI = [
  { lv: 0, react: 30, guardP: 0.40, hAcc: 0.6, chainP: 0.15, grabBreak: 0.08, edge: 0.0, dodge: 0.0, gap: [16, 34], rise: 46, dnP: 0.0, grabW: 0.6 },
  { lv: 1, react: 18, guardP: 0.65, hAcc: 0.8, chainP: 0.55, grabBreak: 0.30, edge: 0.35, dodge: 0.05, gap: [10, 24], rise: 34, dnP: 0.25, grabW: 1.0 },
  { lv: 2, react: 9, guardP: 0.75, hAcc: 0.95, chainP: 0.80, grabBreak: 0.65, edge: 0.80, dodge: 0.30, gap: [6, 16], rise: 24, dnP: 0.4, grabW: 1.2 }
];
const AUTO_ME = { lv: 1, react: 22, guardP: 0.30, hAcc: 0.85, chainP: 0.35, grabBreak: 0.10, edge: 0.25, dodge: 0.12, gap: [14, 30], rise: 40, dnP: 0.15, grabW: 0.8 };
const HABITS = ['jabkick', 'lowAfterBlock', 'grabby'];

/* ---------- 도우미 ---------- */
const lang = () => { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
function L(k, o) {
  if (MG() && typeof MG().L === 'function') { const v = MG().L(k, o); if (v !== k) return v; }
  const LANGS = window.TJ_LANG_ORDER1210 || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
  const row = TXT[k]; if (!row) return k; const a = row.split('|'); let s = a[Math.max(0, LANGS.indexOf(lang()))] || a[1] || a[0];
  if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s;
}
const stat = k => { try { return typeof eff === 'function' ? (Number(eff(k)) || 0) : 0; } catch (e) { return 0; } };
const prof = () => { try { return (G && G.p && G.p.prof) || ''; } catch (e) { return ''; } };
// 배운 무술만 쓴다(전투실험실처럼): G.p.skills[id].m > 0. 연구창 「무술」 탭의 20개 = GEN 20개.
// 도술(刀術) hm_* 4개는 본편에서 조선 고을 무술도장(navy.js dojoLearnWin 'senpu')이나 처음 직업 도술가(navy.js 2226)로 배운다 — 같은 규칙.
// override = 시험용 { id: 성취도 }
function learned(override) {
  try { const sk = override ? Object.fromEntries(Object.entries(override).map(([k, v]) => [k, { m: v }])) : ((typeof G !== 'undefined' && G && G.p && G.p.skills) || {});   // G 는 game.js 의 전역 let(window.G 아님)
    return GEN.filter(m => sk[m.id] && (sk[m.id].m || 0) > 0).map(m => ({ id: m.id, m: sk[m.id].m || 0 })); } catch (e) { return []; }
}
const FONT = () => { try { return getComputedStyle(document.body).fontFamily || 'sans-serif'; } catch (e) { return 'sans-serif'; } };
function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
const artUrl = n => { try { const f = window.MGART1208 && window.MGART1208.files && window.MGART1208.files[n]; return f ? 'img/mg1208/' + f : null; } catch (e) { return null; } };
const IMG = {};
// 격투 3차: 얼굴층 시트를 성별·편(나/상대)마다 한 장으로 미리 겹쳐 둠(body→face→band→foreground). 상대는 머리띠만 붉게 덧칠
const SHEETS = {}, LAYER_P = {};
// 시간 제한 없음(느린 폰·첫 실행에 자료가 밀려도 다 받으면 그때부터 시트로 그림). 못 받으면 다음 대결 때 다시 받음
function loadLayers(sex) { return Promise.all(LAYERS.map(l => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = FIST_ART_DIR + SHEET_NAME[sex] + '_' + l + '.png'; }))); }
const sheetKey = (sex, side) => (sex === 'f' ? 'f' : 'm') + (side < 0 ? ':me' : ':opp');
const sheetOf = (sex, side) => { const c = SHEETS[sheetKey(sex, side)]; return c && c.getContext ? c : null; };
async function prepSheet(sex, side) {
  sex = sex === 'f' ? 'f' : 'm'; const key = sheetKey(sex, side); if (SHEETS[key]) return SHEETS[key];
  SHEETS[key] = 'wait';
  const ims = await (LAYER_P[sex] || (LAYER_P[sex] = loadLayers(sex)));
  if (!ims[0]) { delete SHEETS[key]; delete LAYER_P[sex]; return null; }   // 몸 층을 못 받음 → 이번엔 아래 그림으로, 다음 대결 때 다시
  const c = document.createElement('canvas'); c.width = ims[0].width; c.height = ims[0].height; const g = c.getContext('2d');
  ims.forEach((im, i) => {
    if (!im) return;
    if (LAYERS[i] === 'band' && side > 0) {   // 상대 머리띠: 층 모양 그대로 붉게 덧칠(층 색이 거의 무채색이라 색상 돌림은 안 먹음)
      const t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const tg = t.getContext('2d');
      tg.drawImage(im, 0, 0); tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(196,52,40,0.78)'; tg.fillRect(0, 0, t.width, t.height); g.drawImage(t, 0, 0);
    } else g.drawImage(im, 0, 0);
  });
  SHEETS[key] = c; return c;
}
function loadImg(n) { const u = artUrl(n); if (!u) return Promise.resolve(null); if (IMG[n]) return Promise.resolve(IMG[n]); return new Promise(r => { const im = new Image(); im.onload = () => { IMG[n] = im; r(im); }; im.onerror = () => r(null); im.src = u; setTimeout(() => r(null), 5000); }); }

/* ---------- 자세 (임시 몸: 뼈대 각도, 도) — 앞 = 상대 쪽. a* 어깨(0 아래·90 앞), e* 팔꿈치 굽힘, l* 엉덩이, k* 무릎(음수 = 뒤로 굽힘), lean 몸 기울기, sx 앞으로 옮김, rot 몸 통째 회전 ---------- */
const POSE = {
  idle:  { lean: 6, aF: 55, eF: 78, aB: 35, eB: 98, lF: 18, kF: -14, lB: -18, kB: -16, sx: 0, rot: 0 },
  guard: { lean: 2, aF: 42, eF: 128, aB: 30, eB: 132, lF: 16, kF: -18, lB: -20, kB: -20, sx: -4, rot: 0 },
  guardLo: { lean: 16, aF: 34, eF: 110, aB: 22, eB: 120, lF: 62, kF: -100, lB: -12, kB: -112, sx: -4, rot: 0 },
  hit:   { lean: -22, aF: 22, eF: 30, aB: -12, eB: 22, lF: 12, kF: -6, lB: -26, kB: -10, sx: -10, rot: 0 },
  dodge: { lean: -26, aF: 60, eF: 100, aB: 40, eB: 110, lF: 24, kF: -22, lB: -26, kB: -22, sx: -16, rot: 0 },
  down:  { lean: 0, aF: 150, eF: 10, aB: 165, eB: 8, lF: 8, kF: -4, lB: -6, kB: -10, sx: 0, rot: -86 },
  riseMid: { lean: 32, aF: 20, eF: 40, aB: 10, eB: 30, lF: 72, kF: -112, lB: -22, kB: -112, sx: 0, rot: 0 },
  win:   { lean: -6, aF: 172, eF: 6, aB: 22, eB: 40, lF: 8, kF: -2, lB: -8, kB: -2, sx: 0, rot: 0 },
  lose:  { lean: 34, aF: 8, eF: 10, aB: 4, eB: 10, lF: 84, kF: -122, lB: -30, kB: -140, sx: 0, rot: 0 },
  grabbed: { lean: 14, aF: 70, eF: 40, aB: 60, eB: 50, lF: 14, kF: -10, lB: -16, kB: -10, sx: 0, rot: 0 }
};
const ATK = {   // [기 모으기, 때리는 순간(끝까지 뻗음)] — 어깨각+몸기울기 = 90 이면 수평
  hand1: [{ lean: 0, aF: 34, eF: 124, aB: 34, eB: 128, lF: 22, kF: -24, lB: -22, kB: -24 }, { lean: 12, aF: 80, eF: 0, aB: 44, eB: 132, lF: 30, kF: -6, lB: -28, kB: -6, sx: 16 }],
  hand2: [{ lean: -4, aB: 20, eB: 124, aF: 40, eF: 118, lF: 22, kF: -30, lB: -22, kB: -30 }, { lean: 18, aB: 74, eB: 0, aF: 30, eF: 128, lF: 34, kF: -8, lB: -30, kB: -2, sx: 20 }],
  hand3: [{ lean: -6, aF: 24, eF: 100, aB: 24, eB: 100, lF: 20, kF: -26, lB: -20, kB: -26 }, { lean: 22, aF: 70, eF: 2, aB: 66, eB: 6, lF: 44, kF: -6, lB: -36, kB: -2, sx: 30 }],
  foot1: [{ lean: -4, lF: 40, kF: -80, aF: 50, eF: 90 }, { lean: -14, lF: 74, kF: 0, lB: -10, kB: -12, aF: 64, eF: 70, aB: 20, eB: 60 }],
  foot2: [{ lean: -6, lF: 80, kF: -118, aF: 44, eF: 100 }, { lean: -22, lF: 104, kF: 0, lB: -8, kB: -10, aF: 36, eF: 84, aB: 24, eB: 70 }],
  foot3: [{ lean: -10, lB: 44, kB: -104, aF: 70, eF: 60 }, { lean: -40, lB: 136, kB: 0, aF: 24, eF: 40, aB: -24, eB: 30, lF: -6, kF: -4 }],
  grab:  [{ lean: 8, aF: 56, eF: 50, aB: 50, eB: 56 }, { lean: 18, aF: 76, eF: 6, aB: 72, eB: 10, lF: 36, kF: -10, lB: -30, kB: -6, sx: 18 }],
  stomp: [{ lean: -4, lF: 70, kF: -120 }, { lean: 6, lF: 34, kF: -20, sx: 14 }],
  throwUp: [{ lean: 18, aF: 84, eF: 20, aB: 80, eB: 24, sx: 16 }, { lean: -30, aF: 160, eF: 12, aB: 150, eB: 20, lF: 30, kF: -30, lB: -30, kB: -30 }]
};
const KEYS = ['lean', 'aF', 'eF', 'aB', 'eB', 'lF', 'kF', 'lB', 'kB', 'sx', 'rot'];
const mix = (a, b, t) => { const o = {}; for (const k of KEYS) o[k] = lerp(a[k] || 0, b[k] != null ? b[k] : (a[k] || 0), t); return o; };
const over = (base, d) => Object.assign({}, base, d);
const ease = t => t * t * (3 - 2 * t);
const holdOf = m => Math.min(8, Math.round((m.rc || 0) * 0.45));
function atkPose(name, mt, m) {
  const A = ATK[name] || ATK.hand1, w = over(POSE.idle, A[0]), x = over(POSE.idle, A[1]);
  if (mt <= m.st) { const p = mt / Math.max(1, m.st); return p < 0.6 ? mix(POSE.idle, w, ease(p / 0.6)) : mix(w, x, ease((p - 0.6) / 0.4)); }
  const hold = holdOf(m);   // 때리는 순간 자세를 회복 앞 몇 프레임 그대로 둠(판정 시간은 그대로, 그림만)
  if (mt <= m.st + m.ac + hold) return x;
  return mix(x, POSE.idle, ease(clamp01((mt - m.st - m.ac - hold) / Math.max(1, m.rc - hold))));
}
function poseOf(f) {
  switch (f.st) {
    case 'walk': { const ph = f.walkPh || 0, s = Math.sin(ph); return over(POSE.idle, { lF: 18 + 18 * s, kF: -14 - 14 * Math.max(0, -s), lB: -18 + 18 * s, kB: -16 - 14 * Math.max(0, s) }); }
    case 'guard': return f.crouch ? POSE.guardLo : POSE.guard;
    case 'dodge': return mix(POSE.dodge, POSE.idle, clamp01(f.t / 14));
    case 'atk': return atkPose(f.mv.pose, f.mt, f.mv);
    case 'stun': return f.sub === 'block' ? over(f.crouch ? POSE.guardLo : POSE.guard, { lean: -4, sx: -6 }) : mix(POSE.hit, POSE.idle, clamp01(f.t / Math.max(1, f.stT0)) * 0.6);
    case 'throw': { const k = f.t / THROW.len; return k < 0.5 ? mix(over(POSE.idle, ATK.grab[1]), over(POSE.idle, ATK.throwUp[1]), ease(k / 0.5)) : mix(over(POSE.idle, ATK.throwUp[1]), POSE.idle, ease((k - 0.5) / 0.5)); }
    case 'grabbed': return POSE.grabbed;
    case 'thrown': { const k = clamp01(f.t / THROW.fly); return over(mix(POSE.hit, POSE.down, k), { rot: lerp(-30, -86, k) - 90 * Math.sin(Math.PI * k) }); }
    case 'down': case 'ko': return POSE.down;
    case 'rise': { const k = f.t / 18; return k < 0.5 ? mix(POSE.down, POSE.riseMid, ease(k / 0.5)) : mix(POSE.riseMid, POSE.idle, ease((k - 0.5) / 0.5)); }
    case 'win': return mix(POSE.idle, POSE.win, ease(clamp01(f.t / 16)));
    case 'lose': return mix(POSE.idle, POSE.lose, ease(clamp01(f.t / 20)));
    default: { const b = Math.sin((f.anim || 0) * 0.09) * 2; return over(POSE.idle, { lean: POSE.idle.lean + b * 0.5, kF: POSE.idle.kF - b, kB: POSE.idle.kB - b }); }
  }
}
// 스프라이트 시트(그림봇 요청 fi_me·fi_opp: 18칸) 칸 번호
const FRAME = { idle: 0, walk: [1, 2], guard: 3, guardLo: 4, hand1: 5, hand2: 6, hand3: 7, foot1: 8, foot2: 9, foot3: 10, grab: 11, throw: 12, hit: 13, down: 14, rise: 15, win: 16, lose: 17 };
function frameOf(f) {
  switch (f.st) {
    case 'walk': return f.walk < 0 ? FRAME.walk[1] : FRAME.walk[0];   // 얼굴층 시트 1 = 앞으로(advance) · 2 = 뒤로(retreat)
    case 'guard': return f.crouch ? FRAME.guardLo : FRAME.guard;
    case 'dodge': return FRAME.guard;
    case 'atk': { const k = f.mv.pose === 'stomp' ? 'foot1' : f.mv.pose; return f.mt <= f.mv.st * 0.6 ? FRAME.idle : (FRAME[k] != null ? FRAME[k] : FRAME.hand1); }
    case 'stun': return f.sub === 'block' ? FRAME.guard : FRAME.hit;
    case 'throw': return FRAME.throw; case 'grabbed': return FRAME.hit; case 'thrown': return f.t < THROW.fly * 0.6 ? FRAME.hit : FRAME.down;
    case 'down': case 'ko': return FRAME.down; case 'rise': return FRAME.rise;
    case 'win': return FRAME.win; case 'lose': return FRAME.lose; default: return FRAME.idle;
  }
}

/* ---------- 몸 그리기 (임시 몸) ---------- */
const BODY = { thigh: 64, shin: 60, torso: 84, ua: 46, fa: 44, head: 21, wT: 26, wS: 22, wU: 18, wF: 16, wB: 46 };
const LOOK = {
  me:  { top: '#f4ecdc', pants: '#e3d8c4', sash: '#2f66c9', band: '#2f66c9', skin: '#e2b48c', hair: '#1c1410' },
  opp: { top: '#efe2c8', pants: '#7d5a43', sash: '#c43c2c', band: '#c43c2c', skin: '#d6a27a', hair: '#1c1410' }
};
const OUT = '#2b1d10';
function seg(ctx, x1, y1, x2, y2, w, col) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUT; ctx.lineWidth = w + 5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
const dirv = a => [Math.sin(a * D2R), Math.cos(a * D2R)];   // 0 = 아래, 90 = 앞
function skel(p) {
  const B = BODY, lf = dirv(p.lF), sf = dirv(p.lF + p.kF), lb = dirv(p.lB), sb = dirv(p.lB + p.kB);
  const kneeF = [lf[0] * B.thigh, lf[1] * B.thigh], footF = [kneeF[0] + sf[0] * B.shin, kneeF[1] + sf[1] * B.shin];
  const kneeB = [lb[0] * B.thigh, lb[1] * B.thigh], footB = [kneeB[0] + sb[0] * B.shin, kneeB[1] + sb[1] * B.shin];
  const low = Math.max(footF[1], footB[1], kneeF[1] + 6, kneeB[1] + 6);
  const t = [Math.sin(p.lean * D2R), -Math.cos(p.lean * D2R)], neck = [t[0] * B.torso, t[1] * B.torso], sh = [t[0] * B.torso * 0.86, t[1] * B.torso * 0.86];
  const uF = dirv(p.aF + p.lean), fF = dirv(p.aF + p.eF + p.lean), uB = dirv(p.aB + p.lean), fB = dirv(p.aB + p.eB + p.lean);
  const elF = [sh[0] + uF[0] * B.ua, sh[1] + uF[1] * B.ua], hdF = [elF[0] + fF[0] * B.fa, elF[1] + fF[1] * B.fa];
  const elB = [sh[0] + uB[0] * B.ua, sh[1] + uB[1] * B.ua], hdB = [elB[0] + fB[0] * B.fa, elB[1] + fB[1] * B.fa];
  const head = [neck[0] + t[0] * B.head * 1.05, neck[1] + t[1] * B.head * 1.05];
  return { low, kneeF, footF, kneeB, footB, neck, sh, elF, hdF, elB, hdB, head, t };
}
// 한 사람: x = 발밑 가운데, gy = 바닥, face = 1 오른쪽, look = 옷 색, p = 자세, sc = 크기
function drawBody(ctx, x, gy, face, look, p, sc, alpha) {
  const k = skel(p), B = BODY;
  ctx.save(); if (alpha != null) ctx.globalAlpha = alpha;
  ctx.translate(x, gy); ctx.scale(face * (sc || 1), sc || 1);
  if (p.rot) { ctx.translate(0, -14); ctx.rotate(p.rot * D2R); }
  ctx.translate(p.sx || 0, -k.low);
  const dark = c => shade(c, -0.22);
  // 뒤쪽 팔·다리(어둡게)
  seg(ctx, 0, 0, k.kneeB[0], k.kneeB[1], B.wT, dark(look.pants)); seg(ctx, k.kneeB[0], k.kneeB[1], k.footB[0], k.footB[1], B.wS, dark(look.pants));
  foot(ctx, k.footB, dark('#f2efe6'));
  seg(ctx, k.sh[0], k.sh[1], k.elB[0], k.elB[1], B.wU, dark(look.top)); seg(ctx, k.elB[0], k.elB[1], k.hdB[0], k.hdB[1], B.wF, dark(look.top));
  fist(ctx, k.hdB, dark(look.skin));
  // 몸통
  seg(ctx, 0, -4, k.neck[0] * 0.92, k.neck[1] * 0.92, B.wB, look.top);
  ctx.strokeStyle = look.sash; ctx.lineWidth = 9; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(-B.wB / 2 + 2 + k.t[0] * 10, k.t[1] * 10); ctx.lineTo(B.wB / 2 - 2 + k.t[0] * 10, k.t[1] * 10); ctx.stroke();   // 허리띠
  // 앞 다리
  seg(ctx, 0, 0, k.kneeF[0], k.kneeF[1], B.wT, look.pants); seg(ctx, k.kneeF[0], k.kneeF[1], k.footF[0], k.footF[1], B.wS, look.pants);
  foot(ctx, k.footF, '#f2efe6');
  // 머리
  ctx.fillStyle = look.skin; ctx.strokeStyle = OUT; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(k.head[0], k.head[1], B.head, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = look.hair; ctx.beginPath(); ctx.arc(k.head[0], k.head[1], B.head, Math.PI * 0.95 + k.t[0], Math.PI * 2.05 + k.t[0]); ctx.fill();
  ctx.beginPath(); ctx.arc(k.head[0] - 4 + k.t[0] * B.head, k.head[1] + k.t[1] * B.head - 2, 7, 0, Math.PI * 2); ctx.fill();   // 상투
  ctx.strokeStyle = look.band; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(k.head[0], k.head[1], B.head - 2, Math.PI * 1.05 + k.t[0], Math.PI * 1.95 + k.t[0]); ctx.stroke();   // 머리띠
  const ex = k.head[0] + 9 - k.t[0] * 3, ey = k.head[1] + 1;
  ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(ex, ey, 2.4, 0, Math.PI * 2); ctx.fill();   // 눈(앞쪽)
  // 앞 팔
  seg(ctx, k.sh[0], k.sh[1], k.elF[0], k.elF[1], B.wU, look.top); seg(ctx, k.elF[0], k.elF[1], k.hdF[0], k.hdF[1], B.wF, look.top);
  fist(ctx, k.hdF, look.skin);
  ctx.restore();
}
function fist(ctx, p, col) { ctx.fillStyle = col; ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
function foot(ctx, p, col) { ctx.fillStyle = col; ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p[0] + 7, p[1] + 2, 15, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = c => clamp(Math.round(c * (1 + k)), 0, 255); return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); }
function drawFighter(ctx, f, gy, sc, alpha) {
  sc = (sc || 1) * (f.k || 1);   // 키 배율(클립은 f.k 없음 = 1)
  let dy = 0;
  if (f.st === 'thrown') dy = -Math.sin(Math.PI * clamp01(f.t / THROW.fly)) * 120;
  const X = ext();
  // 격투 3차: 얼굴층 시트(성별) → 옛 fi_me·fi_opp → 임시 몸
  const sheet = sheetOf(f.sex, f.side) || IMG[f.side < 0 ? 'fi_me' : 'fi_opp'];
  if (sheet) {   // 18칸, 오른쪽 보기 기준, 발 기준선 y=491 → 바닥
    const n = 18, fw = sheet.width / n, fh = sheet.height, i = frameOf(f), w = SHEET_W * sc, h = w * fh / fw, footY = h * FOOT_Y / CELL_H;
    if (f.st === 'walk') dy -= Math.abs(Math.sin(f.walkPh || 0)) * 4 * sc;   // 걷기: 칸이 앞·뒤 두 장뿐이라 몸만 살짝 들썩
    ctx.save(); if (alpha != null) ctx.globalAlpha = alpha; ctx.translate(f.x, gy + dy); ctx.scale(f.face, 1); ctx.drawImage(sheet, fw * i, 0, fw, fh, -w / 2, -footY, w, h);
    if (X && X.drawSheet) X.drawSheet(ctx, f, { i, w, h, footY });   // 19금판 빌드만: injury19 층(같은 칸·같은 자리)
    ctx.restore();
    return;
  }
  const pz = poseOf(f);
  if (f.st === 'thrown') {   // 1211 키몸무게: 던져져 뒤집힐 때 몸이 발 근처를 축으로 돌아 머리가 바닥 아래(큰 키면 화면 아래 밖)로 가던 것 — 머리 아래 끝이 바닥선 위에 오도록 그만큼 들어 올림
    const kk = skel(pz), s = sc || 1, r = (pz.rot || 0) * D2R, hx = kk.head[0] + (pz.sx || 0), hy = kk.head[1] - kk.low;
    const headLow = gy + dy + s * (-14 + Math.sin(r) * hx + Math.cos(r) * hy + BODY.head);
    if (headLow > gy - 2) dy -= headLow - (gy - 2);
  }
  drawBody(ctx, f.x, gy + dy, f.face, LOOK[f.side < 0 ? 'me' : 'opp'], pz, sc, alpha);
  if (X && X.drawBody) X.drawBody(ctx, f, gy + dy, sc, alpha, pz);   // 19금판 빌드만(시트 없을 때 임시 상처)
}

/* ---------- 효과 (청소년판: 빛·먼지만) ---------- */
function fxSpark(S, x, y, col, big) { S.fx.push({ k: 'spark', x, y, t: 0, dur: big ? 0.32 : 0.22, c: col || '#ffe9a8', s: big ? 1.5 : 1 }); }
function fxDust(S, x, y, s) { for (let i = 0; i < 5; i++) S.fx.push({ k: 'dust', x: x + rnd(-30, 30), y: y - rnd(0, 10), vx: rnd(-1.2, 1.2), t: 0, dur: rnd(0.45, 0.7), s: (s || 1) * rnd(0.7, 1.2) }); }
function fxText(S, x, y, s, col) { S.fx.push({ k: 'txt', x, y, t: 0, dur: 0.9, s, c: col || '#fff7e0' }); }
// 물방울(19금: 침 튐 = 흰 물방울 · 땀 = 엷은 하늘빛) — 피 아님
function fxDrops(S, x, y, dir, n, col) { for (let i = 0; i < n; i++) S.fx.push({ k: 'drop', x, y, vx: dir * rnd(1.5, 4.5), vy: rnd(-4, -1), t: 0, dur: rnd(0.35, 0.6), c: col, r: rnd(1.6, 3.2) }); }
/* 12/11 공통시스템 E6: 동작 3색 궤적 — 타격 붉은 · 잡기 노란 · 흘리기(가드·피하기) 푸른. 난수 안 씀(계산 줄과 무관, 같은 시드 = 같은 결과) */
const TRAIL_COL = { hit: '#ff4a3a', grab: '#ffd23a', parry: '#4aa8ff' };
function fxTrail(S, f, x, y, kind) { const sx = f.x + f.face * 30, sy = y - 70 * (f.k || 1); S.fx.push({ k: 'trail', x0: sx, y0: sy, x, y, cx: (sx + x) / 2, cy: Math.min(sy, y) - 70, t: 0, dur: 0.28, c: TRAIL_COL[kind] || TRAIL_COL.hit, kind }); S.trails = S.trails || { hit: 0, grab: 0, parry: 0 }; S.trails[kind] = (S.trails[kind] || 0) + 1; }
function fxRing(S, x, y, col, r) { S.fx.push({ k: 'ring', x, y, t: 0, dur: 0.6, c: col, r: r || 160 }); }
function drawFx(ctx, S, font) {
  for (const e of S.fx) {
    const k = e.t / e.dur; ctx.save();
    if (e.k === 'spark') {
      const r = (26 + 50 * k) * e.s, g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
      g.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - k)})`); g.addColorStop(0.35, hexA(e.c, 0.8 * (1 - k))); g.addColorStop(1, hexA(e.c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,250,220,${1 - k})`; ctx.lineWidth = 3 * e.s;
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, r1 = r * 0.4, r2 = r * (0.9 + 0.3 * Math.sin(i * 7)); ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * r1, e.y + Math.sin(a) * r1); ctx.lineTo(e.x + Math.cos(a) * r2, e.y + Math.sin(a) * r2); ctx.stroke(); }
    } else if (e.k === 'dust') {
      ctx.fillStyle = `rgba(196,170,130,${0.55 * (1 - k)})`; ctx.beginPath(); ctx.arc(e.x + e.vx * e.t * 60, e.y - 18 * k, (10 + 26 * k) * e.s, 0, Math.PI * 2); ctx.fill();
    } else if (e.k === 'drop') {
      const tt = e.t * 60; ctx.fillStyle = e.c; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(e.x + e.vx * tt, e.y + e.vy * tt + 0.18 * tt * tt, e.r, 0, Math.PI * 2); ctx.fill();
    } else if (e.k === 'trail') {
      const a = 1 - k; ctx.lineCap = 'round'; ctx.shadowColor = e.c; ctx.shadowBlur = 18 * a;
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = hexA(e.c, (0.9 - i * 0.25) * a); ctx.lineWidth = (16 - i * 5) * a + 2; ctx.beginPath(); ctx.moveTo(e.x0, e.y0); ctx.quadraticCurveTo(e.cx, e.cy - i * 8, e.x, e.y); ctx.stroke(); }
    } else if (e.k === 'ring') {
      ctx.strokeStyle = hexA(e.c, 0.85 * (1 - k)); ctx.lineWidth = 8 * (1 - k) + 2; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (0.3 + 0.7 * k), 0, Math.PI * 2); ctx.stroke();
    } else if (e.k === 'txt') {
      ctx.globalAlpha = 1 - k; ctx.font = `bold 30px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,10,0,.85)';
      ctx.strokeText(e.s, e.x, e.y - 40 * k); ctx.fillStyle = e.c; ctx.fillText(e.s, e.x, e.y - 40 * k);
    }
    ctx.restore();
  }
}
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${clamp01(a)})`; }

/* ---------- 싸움꾼 ---------- */
function mkF(side, o) {
  return { side, name: o.name, look: side < 0 ? 'me' : 'opp', x: side < 0 ? 470 : 810, face: side < 0 ? 1 : -1, hp: RULE.hp, ghost: RULE.hp, ghostT: 0,
    st: 'idle', t: 0, mv: null, mt: 0, atkId: 0, landed: false, chainWin: 0, combo: 0, comboT: 0, rep: 0, lastMv: '', cds: {}, inv: 0, vx: 0, walk: 0, walkPh: 0,
    stT: 0, stT0: 1, sub: '', crouch: false, guardT: 0, guardAt: -99, thinkT: 0, seen: -1, wins: 0, hits: 0, req: null, hold: 0, lastG: -99, anim: 0,
    moves: o.moves, pow: o.pow || {}, dmul: o.dmul || 1, ai: o.ai, habit: o.habit || '', sch: o.sch || 'gwon', job: o.job || '', rot: { H: 0, F: 0 }, blocked: false, dnDone: false,
    hpMax: o.hpMax || RULE.hp, regen: o.regen || 0, k: o.k || 1, hcm: o.hcm || 0, spd: o.spd || 1, buf: {}, fearT: 0, slowT: 0, burn: null, dodgeAt: -99, sex: o.sex === 'f' ? 'f' : 'm' };
}
// 판마다 되돌림(19금판 확장이 f 에 단 것은 한 대결 동안 남음)
function resetF(f) {
  Object.assign(f, { x: f.side < 0 ? 470 : 810, face: f.side < 0 ? 1 : -1, hp: f.hpMax || RULE.hp, ghost: f.hpMax || RULE.hp, ghostT: 0, st: 'idle', t: 0, mv: null, mt: 0, landed: false, chainWin: 0, combo: 0, comboT: 0, rep: 0, lastMv: '',
    cds: {}, inv: 0, vx: 0, walk: 0, stT: 0, sub: '', crouch: false, guardT: 0, guardAt: -99, thinkT: 20, seen: -1, req: null, hold: 0, blocked: false, dnDone: false,
    buf: {}, fearT: 0, slowT: 0, burn: null, dodgeAt: -99, grabAt: -99, brkAt: -1, hitN: 0 });
}

/* ---------- 한 대결 ---------- */
function play(s, o) {
  o = o || {};
  return new Promise(resolve => {
    if (!s || !s.body) { resolve(undefined); return; }
    let done = false;
    const SEED = (o.seed != null ? (+o.seed >>> 0) : ((Math.random() * 4294967296) >>> 0)); _rng = mulberry32(SEED);   // 1211 대전: 판 씨앗
    const S = { seed: SEED, frame: 0, phase: 'intro', phT: 0, round: 0, timer: RULE.roundSec * 60, ot: false, notes: [], fx: [], shake: 0, log: [], speed: 1, autoMe: !!(o.auto || window.__fistAuto1211), result: null, edgeFlash: 0 };
    // 싸움꾼 준비
    const grade = clamp(o.grade | 0, 0, 3), lvIdx = grade <= 0 ? 0 : grade <= 2 ? 1 : 2;
    const lr = learned(o.meSkills), str = o.str != null ? o.str : stat('str'), job = o.job != null ? o.job : prof();
    // 내 기술 = 기본 + 배운 무술만(G.p.skills[id].m > 0 — 연구창 「무술」 탭 20개 중). 안 배운 기술은 입력해도 안 나가고 자동으로도 안 고름
    const meMoves = BASIC5.slice();
    if (str >= 40 || lr.length || ['martial', 'boxer', 'fighter'].indexOf(job) >= 0) meMoves.push('h3', 'f3');
    lr.forEach(x => meMoves.push(x.id)); meMoves.push('dn');
    const mePow = {}; lr.forEach(x => { mePow[x.id] = skPowM(x.m); });
    const sch = pick(['subak', 'taek', 'gwon']);
    // 상대: 대회 급수로 목록이 정해짐(배움 조건 없음, 성취도 50으로 봄). o.oppSkills = 시험용 { id: m }
    // 격투 3차: 거울 대전(mirror)은 상대도 나와 같은 기술·성취(전엔 상대만 급수 목록 = 호조권 성취 50을 받아 「왼쪽 60%」 치우침의 진짜 원인)
    const oppL = o.oppSkills ? learned(o.oppSkills) : o.mirror ? lr.slice() : GEN.slice(0, [0, 1, 2, GEN.length][grade]).map(m => ({ id: m.id, m: 50 }));
    const oppMoves = o.mirror && !o.oppSkills ? meMoves.slice() : BASIC5.concat(grade >= 1 || o.oppSkills ? ['h3', 'f3'] : []).concat(oppL.map(x => x.id)).concat(['dn']);
    const oppPow = {}; oppL.forEach(x => { oppPow[x.id] = skPowM(x.m); });
    const bn = o.__bn || 0;
    // 키(cm): 나 = 캐릭터 만들기에서 정한 키(G.p.body.h, 없으면 G.p.height) · 상대 NPC = 자기 키(o.oppHeight, 없으면 이름으로 정해지는 키 — 남 기준 161.3 ± 약 6cm)
    const meCm = o.meHeight || (() => { try { return (G && G.p && ((G.p.body && G.p.body.h) || G.p.height)) || BODY_CM.m; } catch (e) { return BODY_CM.m; } })();
    const seedH = str2 => { let h = 0; for (const c of String(str2 || '')) h = (h * 31 + c.charCodeAt(0)) | 0; const u = ((h >>> 0) % 1000) / 1000, v = (((h >>> 10) >>> 0) % 1000) / 1000; return clamp(BODY_CM.m + 6 * (u + v - 1) * 1.7, H_MIN, H_MAX); };
    const oppCm = o.oppHeight || seedH((o.oppName || '') + '|' + (o.grade | 0) + '|' + (o.__seed || 0));
    // 격투 3차: 성별 = 얼굴층 시트(남 m_yangban·여 f_common). 나 = G.p.sex, 상대 = o.oppSex(대회가 넘김, 없으면 남). 거울 대전은 나와 같음
    const meSex = o.meSex || (() => { try { return (G && G.p && G.p.sex) === 'f' ? 'f' : 'm'; } catch (e) { return 'm'; } })();
    const oppSex = o.oppSex || (o.mirror ? meSex : 'm');
    const meKg = o.meWeight || (() => { try { return (G && G.p && ((G.p.body && G.p.body.w) || G.p.weight)) || 0; } catch (e) { return 0; } })();
    const passive = (moves, pw) => ({ hpMax: Math.round(RULE.hp + (moves.indexOf('wc_iron') >= 0 ? TUNE.ironHp * (pw.wc_iron || 1) : 0)), regen: moves.indexOf('wc_vital') >= 0 ? TUNE.vital * (pw.wc_vital || 1) / 60 : 0 });
    const me = mkF(-1, Object.assign({ k: kOf(meCm, meSex), sex: meSex, hcm: meCm, spd: spdOf(meCm, meKg), name: (() => { try { return (G && G.p && G.p.name) || L('fist.me'); } catch (e) { return L('fist.me'); } })(), moves: meMoves, pow: mePow,
      dmul: o.dmulMe != null ? o.dmulMe : (0.85 + 0.3 * clamp01(str / 100)) * (1 + bn * 0.6), ai: AUTO_ME, habit: '', sch: 'gwon', job }, passive(meMoves, mePow)));
    const opp = mkF(1, Object.assign({ k: kOf(oppCm, oppSex), sex: oppSex, hcm: oppCm, spd: spdOf(oppCm, o.oppWeight || 0), name: o.oppName || L('fist.opp'), moves: oppMoves, pow: oppPow, dmul: o.dmulOpp != null ? o.dmulOpp : 0.9 + 0.08 * grade, ai: o.mirror ? AUTO_ME : AI[lvIdx], habit: o.mirror ? '' : pick(HABITS), sch: o.mirror ? 'gwon' : sch }, passive(oppMoves, oppPow)));
    S.me = me; S.opp = opp; S.lv = lvIdx;
    const other = f => (f === me ? opp : me);

    // 화면
    s.clear();
    const lab = el('div', 'font-size:16px;font-weight:bold;margin:4px 0', o.label || L('fist.title')); s.body.appendChild(lab);
    const insE = el('div', 'font-size:13px;opacity:.85;margin:2px 0', [1, 2, 3, 4, 5, 6].map(i => L('fist.help.' + i)).join(' · ')); insE.className = 'mg-ins'; s.body.appendChild(insE);
    const wrap = el('div', `position:relative;box-sizing:border-box;width:100%;max-width:calc((100vh - 200px) * ${W} / ${H});aspect-ratio:${W}/${H};margin:6px auto 4px;border:2px solid #7a2a1a;border-radius:8px;overflow:hidden;background:#1b140c;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair`);
    wrap.className = 'mg1208-stage fist1211-stage';
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'width:100%;height:100%;display:block'; wrap.appendChild(cv); s.body.appendChild(wrap);
    const ctx = cv.getContext('2d'), font = FONT();
    // 화면 단추 4개(모바일 — 마우스와 같은 네 동작). 막기/피하기 = 왼쪽, 공격 = 오른쪽
    const row = el('div', 'display:flex;gap:8px;justify-content:center;margin:4px 0 2px;flex-wrap:wrap'); row.className = 'fist1211-btns';
    const BTN_CSS = 'flex:1 1 0;min-width:84px;max-width:190px;padding:10px 6px;font-size:17px;font-weight:bold;font-family:inherit;border-radius:12px;border:2px solid #f3d27a;background:rgba(40,22,10,.9);color:#ffe9b0;cursor:pointer;touch-action:manipulation';
    const mk = (k, key) => { const b = el('button', BTN_CSS, L(key)); b.type = 'button'; b.dataset.act = k; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); press(k); }); b.addEventListener('contextmenu', e => e.preventDefault()); row.appendChild(b); return b; };
    mk('D', 'fist.b.guard'); mk('G', 'fist.b.grab'); mk('H', 'fist.b.hand'); mk('F', 'fist.b.foot');
    s.body.appendChild(row);

    // 입력: 왼쪽 클릭 손 · 오른쪽 클릭 발 · 휠 위 잡기/연계 · 휠 아래 가드/피하기 · J K L B
    function press(k) {
      if (S.phase === 'help') { endHelp(); return; }
      if (S.phase !== 'fight') return;
      me.req = { k, f: S.frame }; me.hold = HOLD_AUTO; if (k === 'G') me.lastG = S.frame; if (k === 'D') me.lastD = S.frame;
      S.inputs = (S.inputs || 0) + 1;
    }
    const pd = e => { e.preventDefault(); if (e.button === 2) press('F'); else if (e.button === 0) press('H'); else if (e.button === 1) press('G'); };
    const wh = e => { e.preventDefault(); if (Math.abs(e.deltaY) < 1) return; const now = performance.now(); if (now - (S.lastWheel || 0) < 90) return; S.lastWheel = now; press(e.deltaY < 0 ? 'G' : 'D'); };
    const cm = e => e.preventDefault();
    const kd = e => { if (e.repeat) return; const k = (e.key || '').toLowerCase(), m = { j: 'H', k: 'F', l: 'G', b: 'D' }[k]; if (m) { press(m); e.preventDefault(); e.stopPropagation(); } else if ((k === ' ' || k === 'enter') && S.phase === 'help') { endHelp(); e.preventDefault(); e.stopPropagation(); } };
    wrap.addEventListener('pointerdown', pd); wrap.addEventListener('wheel', wh, { passive: false }); wrap.addEventListener('contextmenu', cm);
    document.addEventListener('keydown', kd, true);
    const offAbort = s.onAbort(() => finish(null));
    let raf = 0;
    function cleanup() { cancelAnimationFrame(raf); document.removeEventListener('keydown', kd, true); try { offAbort(); } catch (e) {} if (window.__fist1211 && window.__fist1211.S === S) window.__fist1211.live = false; }
    function finish(v) { if (done) return; done = true; cleanup(); resolve(v); }

    // 알림(정중앙)
    function note(key, dur, extra) { const text = L(key) + (extra || ''); S.notes.push({ key, text, t: 0, dur }); S.log.push({ key, text, x: W / 2, y: H / 2, frame: S.frame, round: S.round + 1, at: Date.now() }); if (S.pauseOn && S.pauseOn.indexOf(key) >= 0) { S.paused = key; } }
    let helpOn = false; try { helpOn = localStorage.getItem(HELP_KEY) !== '1'; } catch (e) { helpOn = true; }
    if (o.help === false) helpOn = false;
    function endHelp() { if (S.phase !== 'help') return; try { localStorage.setItem(HELP_KEY, '1'); } catch (e) {} startRound(); }
    function startRound() {
      resetF(me); resetF(opp); S.timer = RULE.roundSec * 60; S.ot = false; S.fx = []; S.ro = null;
      S.phase = 'intro'; S.phT = 0; note('fist.rd.' + Math.min(3, S.round + 1), NOTE.round);
    }
    if (helpOn) { S.phase = 'help'; S.phT = 0; } else startRound();
    if (o.art !== false) { prepSheet(meSex, -1); prepSheet(oppSex, 1); ['fi_me', 'fi_opp', 'ss_bg'].forEach(n => loadImg(n)); const X = ext(); if (X && X.prep) X.prep([meSex, oppSex]); }

    // 기술 고르기
    const cdOk = (f, id) => !(f.cds[id] > 0);
    const inMoves = (f, id) => f.moves.indexOf(id) >= 0 && cdOk(f, id);
    function pickType(f, type) {
      const all = f.moves.filter(id => MV[id].in === type && id !== 'dn' && cdOk(f, id) && isNormal(id) && !(MV[id].far && reach(f, other(f)) < MV[id].far * 0.6));
      if (!all.length) return null;
      const gen = all.filter(id => !!MV[id].cdS);
      if (gen.length && R01() < 0.6) return pick(gen);
      const base = all.filter(id => !MV[id].cdS); if (!base.length) return pick(all);
      const id = base[f.rot[type] % base.length]; f.rot[type]++; return id;
    }
    // 연계 n 이상 휠 위 기술(광전·오화전신세·비결 최종참) — 연계 수가 차면 G 연계에서 먼저 고름
    function comboSpecial(f) {
      const n = f.combo || 0, c = f.moves.filter(id => MV[id].needCombo && n >= MV[id].needCombo && cdOk(f, id) && !(MV[id].buff && f.buf[MV[id].buff] > 0));
      if (!c.length) return null; c.sort((a, b) => MV[b].needCombo - MV[a].needCombo); return c[0];
    }
    function chainNext(f, type) {
      const m = f.mv; if (!m) return null;
      if (!type) { const sp = comboSpecial(f); if (sp && (f === me && !S.autoMe ? true : R01() < 0.7)) return sp; }
      let c = (m.ch || []).filter(id => inMoves(f, id) && (!type || MV[id].in === type) && !MV[id].needCombo);
      if (f.moves.indexOf('ar_fire') >= 0 && cdOk(f, 'ar_fire') && (!type || type === 'H') && R01() < (m.id === 'ks_fire' ? 0.9 : 0.3)) return 'ar_fire';   // 불꽃 마무리: 연계로만
      if (!c.length) c = f.moves.filter(id => MV[id].in !== 'G' && id !== 'dn' && id !== m.id && cdOk(f, id) && (isNormal(id) || MV[id].chainOnly) && (!type || MV[id].in === type));
      return c.length ? pick(c) : null;
    }
    function weightPick(f, o2) {
      const ws = [], A = f.ai;
      for (const id of f.moves) {
        const m = MV[id]; if (id === 'dn' || !cdOk(f, id) || !isNormal(id)) continue;
        if (m.far && reach(f, o2) < m.far * 0.6) continue;   // 도약 내려찍기는 먼 거리에서만
        let w = 1;
        if (m.in === 'H' && f.sch === 'subak') w *= 1.5; if (m.in === 'F' && f.sch === 'taek') w *= 1.6; if (m.cdS) w *= f.sch === 'gwon' ? 1.8 : 1.3;
        if (m.in === 'G') w *= A.grabW * (f.habit === 'grabby' ? 2 : 1) * (o2.st === 'guard' ? 2.5 : 0.5);
        if (id === f.lastMv) w *= 0.5;
        ws.push([id, w]);
      }
      let tot = ws.reduce((a, b) => a + b[1], 0), r = R01() * tot;
      for (const [id, w] of ws) { r -= w; if (r <= 0) return id; } return ws.length ? ws[0][0] : 'h1';
    }
    const canChain = f => f.st === 'atk' && f.landed && f.chainWin > 0 && f.mt > f.mv.st + f.mv.ac;
    const free = f => f.st === 'idle' || f.st === 'walk';
    function startMove(f, id) {
      const m = MV[id]; if (!m) return false;
      const chained = canChain(f);
      f.rep = id === f.lastMv ? f.rep + 1 : 0; f.lastMv = id;
      f.prevMv = f.mv ? f.mv.id : ''; f.st = 'atk'; f.mv = m; f.mt = 0; f.t = 0; f.landed = false; f.hitDone = false; f.wantChain = false; f.walk = 0; f.atkId = ++S.atkSeq; f.chained = chained; f.hitN = 0;
      if (m.cdS) f.cds[id] = Math.round(m.cdS * 60);
      mvStat(id, 'use');
      return true;
    }
    S.atkSeq = 0;
    // 시험용 기술 통계(S.mvStat[id] = { use 씀 · hit 맞힘 · block 막힘 · cut 시작 중 맞아 끊김 })
    function mvStat(id, k) { const t = S.mvStat || (S.mvStat = {}); const r = t[id] || (t[id] = { use: 0, hit: 0, block: 0, cut: 0, armor: 0 }); r[k] = (r[k] || 0) + 1; }
    function doGuard(f, frames, crouch) {   // 가드 중 다시 눌러도 피하기 시각(guardAt)은 30프레임 안엔 새로 잡지 않음(휠 연타로 늘 피하기 막기)
      const again = f.st === 'guard' && S.frame - f.guardAt < 30;
      f.st = 'guard'; f.guardT = Math.max(again ? f.guardT : 0, frames); f.crouch = !!crouch; f.walk = 0; if (!again) { f.t = 0; f.guardAt = S.frame; }
    }
    const reach = (a, b) => Math.abs(b.x - a.x);
    const RG = (f, m) => m.rg * f.k + BODY_HALF * (other(f).k - 1);   // 닿는 거리(판정 상자) = 키 배율 + 상대 몸 두께 차
    const edgeBehind = (a, b) => (a.face > 0 ? RING.R - b.x : b.x - RING.L);   // a 가 b 를 밀 때 b 뒤쪽 가장자리까지

    // 생각(자동) — 내 인물(자동 기술)·상대 AI 같은 틀
    function think(f) {
      const o2 = other(f), A = f.ai;
      if (f.st === 'down') { if (f.t >= A.rise - (f.job === 'martial' ? 10 : 0)) rise(f); return; }
      if (!(free(f) || f.st === 'guard' || canChain(f))) return;
      // 피하기 성공 직후: 호통(위협의 함성) — 호통이 쿨이면 기합(전투의 함성). 자동·AI 쪽
      if ((f !== me || S.autoMe || me.hold <= 0) && S.frame - f.dodgeAt < 30 && free(f) && R01() < 0.5) { const sp = dodgeSpecial(f); if (sp) { f.dodgeAt = -99; startMove(f, sp); return; } }
      // 겁먹음(호통 맞음): 물러나고 공격 쉼(가드 반응은 함)
      const feared = f.fearT > 0;
      const berserk = f.buf.berserk > 0;
      // 상대 기술이 오는 중 → 반응 시간 뒤 한 번 굴려 막기
      if (!berserk && o2.st === 'atk' && o2.mv.hi !== 'grab' && o2.mv.hi !== 'down' && !o2.mv.sp && o2.mt <= o2.mv.st + o2.mv.ac && f.st !== 'guard' && !canChain(f)) {
        if (f.seen !== o2.atkId) {   // 처음 본 기술 → 한 번 굴려 막을지 정하고, 반응 프레임(빠른 기술이면 시작 직전)에 막음
          f.seen = o2.atkId;
          const gp = (A.guardP + (o2.rep >= 2 ? 0.3 : 0) + (f.job === 'martial' && f === me ? 0.1 : 0)) * (o2.mv.st >= A.react ? 1 : 0.7);
          f.gPlan = R01() < gp ? { id: o2.atkId, at: Math.max(1, Math.min(A.react, o2.mv.st - 1)) } : null;
        }
        if (f.gPlan && f.gPlan.id === o2.atkId && o2.mt >= f.gPlan.at) {
          f.gPlan = null;
          if (reach(f, o2) <= RG(o2, o2.mv) + 30) {
            const right = R01() < A.hAcc, lo = o2.mv.hi === 'lo';
            doGuard(f, o2.mv.st + o2.mv.ac - o2.mt + 6, right ? lo : !lo);
            if (A.dodge && R01() < A.dodge) f.guardAt = S.frame + (o2.mv.st - o2.mt) - 3;   // 명인: 닿기 직전 피하기
            return;
          }
        }
      }
      if (f.st === 'guard') return;
      if (feared) { f.walk = -1; f.want = null; return; }
      if (f === me && me.hold > 0 && !S.autoMe && !berserk) { f.walk = reach(f, o2) > 150 ? 1 : 0; return; }   // 플레이어가 끼어드는 중엔 자동 공격 쉼(광전 중엔 손 연타 자동)
      if (canChain(f)) { if ((f.wantChain || berserk) && f.chainWin < CH_WIN - 3) { const c = berserk ? (chainNext(f, 'H') || chainNext(f)) : chainNext(f); if (c) startMove(f, c); } return; }
      if (f.thinkT > 0) return;
      const d = reach(f, o2);
      if (berserk && free(f)) { const h = f.moves.filter(id => MV[id].in === 'H' && isNormal(id) && cdOk(f, id)); const w = pick(h.length ? h : ['h1']); if (d > MV[w].rg - 8) { f.walk = 1; f.thinkT = 2; return; } f.walk = 0; startMove(f, w); f.thinkT = 2; return; }
      if (o2.st === 'down' && !f.dnDone && f.moves.indexOf('dn') >= 0 && d < RG(f, MV.dn) && R01() < A.dnP) { f.dnDone = true; startMove(f, 'dn'); f.thinkT = rnd(A.gap[0], A.gap[1]) | 0; return; }
      if (o2.st === 'down' || o2.st === 'rise' || o2.st === 'thrown') { f.walk = d > 180 ? 1 : 0; f.thinkT = 6; return; }
      let want = f.want && inMoves(f, f.want) ? f.want : weightPick(f, o2);
      if (f.habit === 'jabkick' && d > 160) want = 'h1';
      if (f.habit === 'lowAfterBlock' && f.blocked) { want = 'f1'; f.blocked = false; }
      if (A.edge && edgeBehind(f, o2) < 190 && R01() < A.edge) { const pushers = f.moves.filter(id => (MV[id].ro >= 0.6 || id === 'gr') && cdOk(f, id) && isNormal(id) && !MV[id].far); if (pushers.length) want = pick(pushers); }
      if (R01() < 0.06 && d < 200) { f.walk = -1; f.thinkT = 10; f.want = null; return; }   // 간격 재기
      const m = MV[want];
      if (d > (m.far || RG(f, m)) - 8) { f.walk = 1; f.want = want; f.thinkT = 3; return; }
      f.walk = 0; f.want = null; startMove(f, want); f.thinkT = rnd(A.gap[0], A.gap[1]) | 0;
    }
    function rise(f) { f.st = 'rise'; f.t = 0; f.inv = 20; }   // 참고표: 낙법 무적 앞 19~20f → 20
    function dodgeSpecial(f) {
      if (inMoves(f, 'wc_howl') && reach(f, other(f)) <= MV.wc_howl.rg) return 'wc_howl';
      if (inMoves(f, 'wc_order') && !(f.buf.order > 0)) return 'wc_order';
      return null;
    }
    // 플레이어 입력 적용
    function applyReq(f) {
      const r = f.req; if (!r) return;
      if (S.frame - r.f > BUF + (r.walk ? 18 : 0)) { f.req = null; f.walk = 0; return; }
      if (f.st === 'down' && f.t >= 10) { rise(f); f.req = null; return; }   // 참고표: 낙법 입력 창 10f
      if (f.st === 'grabbed') return;   // 잡힌 뒤 풀기는 judge 쪽(던지기 전 TUNE.grabBreak 프레임 안 G)
      if (r.k === 'D' && S.frame - f.dodgeAt < 45 && (free(f) || f.st === 'guard' || f.st === 'dodge')) { const sp = dodgeSpecial(f); if (sp) { f.dodgeAt = -99; f.st = 'idle'; startMove(f, sp); f.req = null; return; } }
      if (r.k === 'D') {
        if (free(f) || f.st === 'guard' || (f.st === 'atk' && f.mt > f.mv.st + f.mv.ac)) { const o2 = other(f), lo = o2.st === 'atk' && o2.mv.hi === 'lo'; doGuard(f, 24, lo); f.req = null; }
        return;
      }
      if (canChain(f)) { const c = r.k === 'G' ? chainNext(f) : chainNext(f, r.k) || chainNext(f); if (c) { startMove(f, c); f.req = null; } return; }
      if (!(free(f) || f.st === 'guard')) return;
      const id = r.k === 'G' ? (inMoves(f, 'gr') ? 'gr' : null) : pickType(f, r.k);
      if (!id) { f.req = null; return; }
      const d = reach(f, other(f)), rgOf = x => MV[x].far || RG(f, MV[x]);
      if (d > rgOf(id) + 6 && !r.walk) { r.walk = true; r.id = id; }
      if (r.walk && d > rgOf(r.id || id) - 6) { f.walk = 1; if (f.st === 'guard') f.st = 'idle'; return; }
      f.walk = 0; startMove(f, r.id || id); f.req = null;
    }

    // 맞힘 판정
    function judge(f) {
      const m = f.mv, t2 = other(f);
      const dx = (t2.x - f.x) * f.face; if (dx < -10 || dx > RG(f, m)) return false;   // 닿는 거리 = 키 배율
      if (m.hi === 'down') { if (t2.st !== 'down' || t2.inv > 0) return false; }
      else if (t2.inv > 0 || ['down', 'rise', 'thrown', 'ko', 'grabbed'].indexOf(t2.st) >= 0) return false;
      if (m.hi === 'grab') {
        if (t2.st === 'stun' && t2.sub === 'hit') return false;   // 맞고 휘청이는 사람은 못 잡음
        const tech = t2.st === 'atk' && t2.mv.hi === 'grab' && t2.mt <= t2.mv.st + t2.mv.ac;
        // 격투 3차: 자동(AI·자동 나) 풀기는 양쪽 같은 조건(서 있거나 가드 중일 때만 굴림). 전엔 나만 어떤 상태에서도 굴려서 거울 대전 왼쪽이 유리했다
        const brk = tech || (t2 === me && S.frame - me.lastG <= BUF) || ((t2 !== me || S.autoMe || me.hold <= 0) && (free(t2) || t2.st === 'guard') && R01() < t2.ai.grabBreak);
        if (brk) { const dir = Math.sign(t2.x - f.x) || 1; f.vx = -dir * 6; t2.vx = dir * 6; f.st = 'stun'; f.sub = 'block'; f.stT = f.stT0 = 12; t2.st = 'stun'; t2.sub = 'block'; t2.stT = t2.stT0 = 12; fxText(S, (f.x + t2.x) / 2, RING.G - 280, L('fist.break'), '#bfe8ff'); fxDust(S, (f.x + t2.x) / 2, RING.G, 0.6); S.breaks = (S.breaks || 0) + 1; return true; }
        // 메치기: 상대 쪽에서 가까운 가장자리로 던짐(링아웃 노림)
        const dir = (t2.x - RING.L) < (RING.R - t2.x) ? -1 : 1;
        f.st = 'throw'; f.t = 0; t2.st = 'grabbed'; t2.t = 0; t2.vx = 0; f.thr = { dir, dist: THROW.kb * (f.job === 'fighter' ? 1.2 : 1) * (edgeNear(t2) ? 1.3 : 1) };
        f.grabAt = S.frame;
        // 잡힌 뒤 풀기 창(참고표: 철권 20f·카운터 14f → 메치기 16f째 던짐에 맞춰 TUNE.grabBreak). AI 는 한 번 굴려 풀 프레임을 정함
        t2.brkAt = -1;
        if (t2 !== me || S.autoMe || me.hold <= 0) { const A2 = t2.ai; if (R01() < A2.grabBreak) t2.brkAt = Math.min(TUNE.grabBreak - 1, Math.max(4, Math.round(A2.react * 0.5))); }
        fxTrail(S, f, t2.x, RING.G - 150 * (t2.k || 1), 'grab');   // E6 잡기 = 노란
        f.landed = true; return true;
      }
      // 피하기: 닿기 직전(가드 누른 지 DODGE_WIN 안)
      // 격투 3차: 피하기는 AI 피하기 값이 있거나 사람이 직접 휠 아래를 눌렀을 때만. 전엔 자동 나(피하기 0)도 늘 피해서 거울 대전 왼쪽 60% 치우침의 큰 원인
      if (t2.st === 'guard' && S.frame - t2.guardAt <= DODGE_WIN && S.frame - t2.guardAt >= 0 && (t2.ai.dodge > 0 || (t2 === me && me.lastD != null && S.frame - me.lastD <= DODGE_WIN + BUF))) {
        S.dodgeBy = S.dodgeBy || [0, 0]; S.dodgeBy[t2 === me ? 0 : 1]++;
        t2.st = 'dodge'; t2.t = 0; t2.inv = 14; t2.vx = -t2.face * 7; t2.dodgeAt = S.frame; fxTrail(S, t2, t2.x - t2.face * 40, RING.G - 150 * (t2.k || 1), 'parry'); fxText(S, t2.x, RING.G - 290, L('fist.dodge'), '#bfe8ff'); S.dodges = (S.dodges || 0) + 1; return true;
      }
      const hy = RING.G - t2.k * (m.hi === 'hi' ? 215 : m.hi === 'lo' ? 60 : m.hi === 'down' ? 20 : 150);   // 맞는 높이 = 맞는 사람 키 배율
      // 가드: 서 가드 = 상·중, 앉아 가드 = 하 (앉으면 상단은 헛침)
      if (t2.st === 'guard' || (t2.st === 'stun' && t2.sub === 'block')) {
        if (t2.crouch && m.hi === 'hi') return false;
        if ((!t2.crouch && m.hi !== 'lo') || (t2.crouch && m.hi === 'lo')) {
          t2.st = 'stun'; t2.sub = 'block'; t2.stT = t2.stT0 = m.bs; t2.t = 0; t2.vx = f.face * m.kb * (m.gpush ? 0.9 : 0.35) / 5; f.blocked = true; mvStat(m.id, 'block');
          fxSpark(S, t2.x - f.face * 22, hy, '#cfe6ff', false); fxTrail(S, t2, t2.x - t2.face * 26, hy, 'parry'); fxText(S, t2.x, RING.G - 290, L('fist.guard'), '#d8ecff'); S.blocks = (S.blocks || 0) + 1; return true;
        }
      }
      // 맞음
      // 호조권 고유 성질(격투 3차) 「범의 버팀」: 시작~활성 중 한 대는 맞아도 끊기지 않고 그대로 내리침(피해는 TUNE.armorDmg 배). 잡기는 못 버팀
      const armor = t2.st === 'atk' && !!t2.mv && !!t2.mv.armor && TUNE.armorHits > 0 && t2.mt >= t2.mv.st - TUNE.armorWin && t2.mt <= t2.mv.st + t2.mv.ac && (t2.armorId !== t2.atkId || (t2.armorN | 0) < TUNE.armorHits);
      mvStat(m.id, 'hit'); if (t2.st === 'atk' && t2.mv && t2.mt <= t2.mv.st + t2.mv.ac) mvStat(t2.mv.id, armor ? 'armor' : 'cut');
      const combo = (t2.st === 'stun' && t2.sub === 'hit') || f.chained ? f.combo + 1 : 1;
      const scale = Math.max(0.5, 1 - 0.1 * (combo - 1)) * Math.max(0.5, 1 - 0.1 * f.rep);
      const jobM = f.job === 'boxer' && m.in === 'H' ? 1.15 : f.job === 'fighter' ? 1.05 : 1;
      const bufM = (f.buf.order > 0 ? 1.2 : 1) * (f.buf.berserk > 0 ? 1.15 : 1) * (m.id === 'ar_fire' && f.prevMv === 'ks_fire' ? 1.3 : 1);
      const dmg = Math.max(1, Math.round(m.dmg * f.dmul * (f.pow[m.id] || 1) * jobM * scale * bufM * (armor ? TUNE.armorDmg : 1)));
      const held = armor && t2.hp - dmg > 0;   // 버팀(이 한 대로 쓰러지면 버팀 없음)
      if (held) { if (t2.armorId !== t2.atkId) { t2.armorId = t2.atkId; t2.armorN = 0; } t2.armorN++; }
      t2.hp = Math.max(0, t2.hp - dmg); t2.ghostT = GHOST_DELAY; f.hits++;
      if (m.slow) t2.slowT = Math.round(m.slow * (f.pow[m.id] || 1));
      if (m.burn && TUNE.burn > 0) t2.burn = { left: TUNE.burn * (f.pow[m.id] || 1), t: Math.round(TUNE.burnSec * 60), acc: 0, by: f };
      const X = ext(); if (X && X.onHit) X.onHit(S, f, t2, m, dmg, hy);   // 19금판 빌드만
      const kb = m.kb * (edgeNear(t2) && m.ro >= 0.5 ? 1.5 : 1);
      t2.vx = f.face * kb / 5 * (held ? 0.25 : 1);
      const knock = !held && (m.kd || t2.hp <= 0 || (dmg >= 12 && t2.hp < 30) || m.hi === 'down');
      if (held) { fxRing(S, t2.x, hy, t2.mv.fx || '#ffa040', 70); S.armors = (S.armors || 0) + 1; }   // 버팀: 상태 그대로(기술 계속)
      else if (knock) { t2.st = 'down'; t2.t = 0; t2.inv = 0; t2.dnHitT = 0; if (m.hi !== 'down') t2.vx *= 1.3; fxDust(S, t2.x, RING.G, 1.2); f.dnDone = false; }
      else { t2.st = 'stun'; t2.sub = 'hit'; t2.stT = t2.stT0 = m.hs; t2.t = 0; }
      if (m.hi === 'down') t2.inv = 30;
      f.landed = true; f.chainWin = CH_WIN + (f.job === 'boxer' ? 6 : 0); f.wantChain = (f !== me || S.autoMe || me.hold <= 0) && R01() < f.ai.chainP;
      f.combo = combo; f.comboT = 70;
      if (f === me && combo >= 2) { S.meCombo = combo; S.meComboT = 60; S.maxCombo = Math.max(S.maxCombo || 0, combo); if (combo === 3 || combo === 5 || combo === 8) fxText(S, f.x - f.face * 10, RING.G - 330, L('fist.chain', { n: combo }), '#ffe082'); }
      fxSpark(S, t2.x - f.face * 18, hy, m.fx || '#ffd36a', dmg >= 12);
      fxTrail(S, f, t2.x - f.face * 18, hy, 'hit');   // E6 타격 = 붉은
      if (!held) { S.hitstop = Math.max(S.hitstop || 0, HITSTOP_F); S.hitstops = (S.hitstops || 0) + 1; }   // E6 정타 0.1초 히트스톱(계산 걸음 멈춤 — 양쪽 같은 걸음에서, 대전 두 기기 같음)
      S.shake = Math.max(S.shake, (dmg >= 12 ? 10 : 5) * (X && X.shake ? X.shake : 1));
      if (m.cdS) fxText(S, f.x, RING.G - 310, L('fist.sk.' + m.id), m.fx || '#ffe082');
      S.hits = (S.hits || 0) + 1; S.lastHitFrame = S.frame; return true;
    }
    const edgeNear = f => f.x - RING.L < RING.warn || RING.R - f.x < RING.warn;

    // 몸에 거는 기술(광전·호통·기합) — 맞힘 판정 없이 바로
    function special(f) {
      const m = f.mv, o2 = other(f);
      if (m.sp === 'buff') { f.buf[m.buff] = m.dur; fxRing(S, f.x, RING.G - 120, '#ff5a3a', 110); fxText(S, f.x, RING.G - 310, L('fist.sk.' + m.id), m.fx); }
      else if (m.sp === 'order') { f.buf.order = m.dur; fxRing(S, f.x, RING.G - 120, '#ffd860', 120); fxText(S, f.x, RING.G - 310, L('fist.sk.' + m.id), m.fx); }
      else if (m.sp === 'howl') {
        fxRing(S, f.x, RING.G - 140, '#d0b080', m.rg); fxText(S, f.x, RING.G - 310, L('fist.sk.' + m.id), m.fx); S.shake = Math.max(S.shake, 4);
        if (reach(f, o2) <= m.rg && ['down', 'thrown', 'grabbed', 'ko'].indexOf(o2.st) < 0) { o2.fearT = Math.round(m.dur * (f.pow[m.id] || 1)); o2.vx = f.face * 5; if (o2.st === 'atk' && o2.mt <= o2.mv.st) { o2.st = 'idle'; o2.mv = null; } S.fears = (S.fears || 0) + 1; }
      }
      S.specials = S.specials || {}; S.specials[m.id] = (S.specials[m.id] || 0) + 1;
    }
    // 한 사람 한 프레임
    function advance(f) {
      f.t++; f.anim++;
      if (f.inv > 0) f.inv--; if (f.chainWin > 0) f.chainWin--; if (f.comboT > 0) f.comboT--; else f.combo = 0;
      if (f.thinkT > 0) f.thinkT--; if (f.hold > 0) f.hold--;
      for (const k in f.cds) if (f.cds[k] > 0) f.cds[k]--;
      for (const k in f.buf) if (f.buf[k] > 0) f.buf[k]--;
      if (f.fearT > 0) f.fearT--; if (f.slowT > 0) f.slowT--;
      if (f.ghostT > 0) f.ghostT--; else if (f.ghost > f.hp) f.ghost = Math.max(f.hp, f.ghost - 0.45);
      // 화상(화염권): 남은 피해를 남은 프레임에 고르게. 체력 1 아래로는 안 깎음(화상으로 KO 없음)
      if (f.burn && S.phase === 'fight') { const b = f.burn, d = b.left / Math.max(1, b.t); b.acc += d; b.left -= d; b.t--; if (b.acc >= 1) { const k2 = Math.floor(b.acc); b.acc -= k2; f.hp = Math.max(Math.min(f.hp, 1), f.hp - k2); f.ghostT = GHOST_DELAY; S.burnDmg = (S.burnDmg || 0) + k2; }
        if (f.anim % 9 === 0) S.fx.push({ k: 'spark', x: f.x + rnd(-20, 20), y: RING.G - rnd(60, 200), t: 0, dur: 0.25, c: '#ff8a30', s: 0.45 }); if (b.t <= 0) f.burn = null; }
      // 기혈공: 싸우는 중 회복(최대 체력까지)
      if (f.regen && S.phase === 'fight' && f.hp > 0 && f.hp < f.hpMax) { f.hp = Math.min(f.hpMax, f.hp + f.regen); S.regenHp = (S.regenHp || 0) + (f === me ? f.regen : 0); }
      switch (f.st) {
        case 'atk': {
          f.mt += f.slowT > 0 ? 0.75 : 1;   // 서리 지르기 맞으면 느려짐
          const a0 = f.mv.st, a1 = f.mv.st + f.mv.ac, m = f.mv;
          if (m.adv && f.mt <= a1) f.x += f.face * 1.6;   // 밀치기·돌려차기: 앞으로 디딤
          if (m.dash && f.mt <= a1 && reach(f, other(f)) > MIN_GAP + 10) { const nx = f.x + f.face * m.dash; if (nx > RING.L + 20 && nx < RING.R - 20) f.x = nx; }   // 도약·회전: 뛰어듦
          if (m.hits > 1 && f.mt > a0 && f.hitN < m.hits && Math.floor((f.mt - a0 - 1) / m.gap) >= f.hitN) { f.hitDone = false; f.hitN++; }   // 여러 번 치기: gap 마다 판정 다시
          if (m.sp && Math.floor(f.mt) === a0 + 1 && !f.hitDone) { f.hitDone = true; special(f); }
          else if (f.mt > a0 && f.mt <= a1 && !f.hitDone && S.phase === 'fight') { if (judge(f)) f.hitDone = true; }
          if (f.st === 'atk' && f.mt >= a1 + f.mv.rc) { f.st = 'idle'; f.t = 0; f.mv = null; }
          break;
        }
        case 'guard': if (--f.guardT <= 0) { f.st = 'idle'; f.t = 0; } break;
        case 'stun': if (--f.stT <= 0) { f.st = 'idle'; f.t = 0; } break;
        case 'dodge': if (f.t >= 14) { f.st = 'idle'; f.t = 0; } break;
        case 'throw': {
          const t2 = other(f);
          // 잡힌 뒤 풀기: 사람은 잡힌 뒤 G(휠 위), AI 는 정해 둔 프레임 — 던지기(THROW.at) 전 TUNE.grabBreak 프레임 안
          if (t2.st === 'grabbed' && f.t < Math.min(THROW.at, TUNE.grabBreak) && ((t2 === me && me.lastG > f.grabAt && !(S.autoMe && t2.brkAt < 0)) || f.t === t2.brkAt)) {
            const dir = Math.sign(t2.x - f.x) || 1; f.vx = -dir * 6; t2.vx = dir * 6; f.st = 'stun'; f.sub = 'block'; f.stT = f.stT0 = 12; f.mv = null; t2.st = 'stun'; t2.sub = 'block'; t2.stT = t2.stT0 = 12;
            fxText(S, (f.x + t2.x) / 2, RING.G - 280, L('fist.break'), '#bfe8ff'); fxDust(S, (f.x + t2.x) / 2, RING.G, 0.6); S.breaks = (S.breaks || 0) + 1; S.lateBreaks = (S.lateBreaks || 0) + 1; break;
          }
          if (f.t === THROW.at && t2.st === 'grabbed') { t2.st = 'thrown'; t2.t = 0; t2.fly = { dir: f.thr.dir, x0: t2.x, x1: t2.x + f.thr.dir * f.thr.dist }; }
          if (f.t >= THROW.len) { f.st = 'idle'; f.t = 0; f.mv = null; }
          break;
        }
        case 'thrown': {
          const k = clamp01(f.t / THROW.fly); f.x = lerp(f.fly.x0, f.fly.x1, ease(k));
          if (f.t >= THROW.fly) {
            const thrower = other(f), dmg = Math.max(1, Math.round(THROW.dmg * thrower.dmul * (thrower.job === 'fighter' ? 1.2 : 1)));
            f.hp = Math.max(0, f.hp - dmg); f.ghostT = GHOST_DELAY; thrower.hits++; S.throws = (S.throws || 0) + 1;
            f.st = 'down'; f.t = 0; f.vx = f.fly.dir * 2; fxDust(S, f.x, RING.G, 1.6); S.shake = Math.max(S.shake, 9); thrower.dnDone = false;
            fxText(S, thrower.x, RING.G - 320, L('fist.sk.th'), '#ffe082');
          }
          break;
        }
        case 'rise': if (f.t >= 18) { f.st = 'idle'; f.t = 0; } break;
        case 'idle': case 'walk': {
          if (f.walk) {
            const sp = (f.walk > 0 ? WALK_F : WALK_B) * (f.slowT > 0 ? 0.6 : 1) * (f.spd || 1), nx = f.x + f.face * f.walk * sp;   // f.spd: 키·몸무게 속도 배율
            if (nx > RING.L + 30 && nx < RING.R - 30) f.x = nx;   // 걸어서는 링 밖으로 안 나감
            f.st = 'walk'; f.walkPh += 0.22 * (f.spd || 1);
          } else if (f.st === 'walk') { f.st = 'idle'; f.t = 0; }
          break;
        }
      }
      // 미끄러짐(밀려남)
      if (f.st !== 'thrown' && f.st !== 'grabbed') { f.x += f.vx; f.vx *= 0.8; if (Math.abs(f.vx) < 0.05) f.vx = 0; }
    }
    function faceEach() {
      for (const f of [me, opp]) if (free(f) || f.st === 'guard' || f.st === 'idle') f.face = other(f).x >= f.x ? 1 : -1;
    }
    function separate() {
      const a = me, b = opp; if (['thrown', 'grabbed', 'down', 'ko'].some(s2 => a.st === s2 || b.st === s2)) return;
      const gap = MIN_GAP * (a.k + b.k) / 2;   // 몸 상자 = 키 배율
      const d = b.x - a.x, ad = Math.abs(d); if (ad >= gap) return;
      const push = (gap - ad) / 2, dir = Math.sign(d) || 1;
      const cl = x => clamp(x, RING.L + 1, RING.R - 1);
      const ax = a.x - dir * push, bx = b.x + dir * push;
      a.x = a.x < RING.L || a.x > RING.R ? ax : cl(ax); b.x = b.x < RING.L || b.x > RING.R ? bx : cl(bx);
    }
    function grabbedFollow() { for (const f of [me, opp]) if (f.st === 'grabbed') { const g = other(f); f.x = g.x + g.face * 70 * (g.k + f.k) / 2; f.face = -g.face; } }

    // 판 끝
    function endRound(reason, loser) {
      if (S.phase !== 'fight') return;
      S.phase = 'end'; S.phT = 0; S.reason = reason;
      const winner = other(loser); S.rWinner = winner; winner.wins++;
      note(reason === 'ko' ? 'fist.ko' : reason === 'ringout' ? 'fist.ringout' : 'fist.time', NOTE.end);
      if (reason === 'ko') { loser.st = 'ko'; loser.t = 0; }
      if (reason === 'ringout') {   // 4차: 링아웃 연출(KO와 따로) — 진 사람이 링 밖으로 휘청이며 밀려 나가고, 넘은 테두리에서 모래가 튀고 그 가장자리가 빛남
        const dir = loser.x < W / 2 ? -1 : 1; S.ro = { x: dir < 0 ? RING.L : RING.R, dir, lo: loser, t: 0 };
        loser.st = 'stun'; loser.sub = 'hit'; loser.stT = loser.stT0 = 60; loser.t = 0; loser.vx = 0;   // 맞은 칸으로 휘청임 fxDust(S, S.ro.x, RING.G, 2.4); fxDust(S, loser.x, RING.G, 1.6); S.shake = Math.max(S.shake || 0, 8);
      }
      S.counts = S.counts || { ko: 0, ringout: 0, time: 0 }; S.counts[reason]++;
      S.rounds = S.rounds || []; S.rounds.push({ reason, win: winner === me, meHp: me.hp, oppHp: opp.hp });
      S.slow = 24;
    }
    function checkEnd() {
      const out = f => f.x < RING.L || f.x > RING.R;
      if (out(me) || out(opp)) { const lo = out(me) && out(opp) ? (Math.abs(me.x - W / 2) > Math.abs(opp.x - W / 2) ? me : opp) : out(me) ? me : opp; endRound('ringout', lo); return; }
      if (me.hp <= 0 || opp.hp <= 0) { endRound('ko', me.hp <= 0 && opp.hp > 0 ? me : opp.hp <= 0 && me.hp > 0 ? opp : (me.hits !== opp.hits ? (me.hits > opp.hits ? opp : me) : (R01() < 0.5 ? me : opp)));   /* 둘 다 KO·맞힌 수 같음 = 반반(전엔 늘 상대 짐) */ return; }
      if (S.timer <= 0) {
        if (me.hp !== opp.hp) { endRound('time', me.hp < opp.hp ? me : opp); return; }
        if (!S.ot) { S.ot = true; S.timer = RULE.otSec * 60; note('fist.ot', NOTE.ot); return; }
        endRound('time', me.hits > opp.hits ? opp : opp.hits > me.hits ? me : (R01() < 0.5 ? me : opp));
      }
    }

    // 프레임(60fps 고정)
    const RNG_S = _rng;
    function step() {
      _rng = RNG_S;   // 1211 대전: 이 판의 난수 줄(다른 판과 섞이지 않게)
      S.frame++; S.phT++;
      for (const n of S.notes) n.t += 1 / 60; S.notes = S.notes.filter(n => n.t < n.dur);
      for (const e of S.fx) e.t += 1 / 60; S.fx = S.fx.filter(e => e.t < e.dur);
      if (S.shake > 0) S.shake *= 0.86; if (S.shake < 0.3) S.shake = 0;
      if (S.meComboT > 0) S.meComboT--;
      if (S.phase === 'help') { me.anim++; opp.anim++; if (S.phT > (S.autoMe ? 90 : 60 * 8)) endHelp(); return; }
      if (S.phase === 'intro') {
        me.anim++; opp.anim++;
        if (S.phT === Math.round(NOTE.round * 60)) note('fist.start', NOTE.start);
        if (S.phT >= Math.round((NOTE.round + NOTE.start) * 60)) { S.phase = 'fight'; S.phT = 0; }
        return;
      }
      if (S.phase === 'fight') {
        if (S.notes.some(n => n.key === 'fist.ot')) { me.anim++; opp.anim++; return; }   // 연장 알림 동안 잠금
        if (S.hitstop > 0) { S.hitstop--; return; }   // 타격 순간 정지 프레임(두 사람·시간 모두 멈춤) — 12/11 E6 정타마다 6걸음(0.1초), 19금판 확장도 씀
        S.timer--;
        applyReq(me);
        // 격투 3차: 판단·진행 순서를 프레임마다 동전 던지기로(전엔 홀짝 번갈아 — 판 시작 프레임 홀짝이 늘 같아 첫 판에서 한쪽이 늘 먼저 판단·먼저 맞힘)
        const order = R01() < 0.5 ? [me, opp] : [opp, me];
        for (const f of order) think(f);
        for (const f of order) advance(f);
        grabbedFollow(); separate(); faceEach();
        S.edgeFlash = (edgeNear(me) || edgeNear(opp)) ? S.edgeFlash + 1 : 0;
        checkEnd(); return;
      }
      if (S.phase === 'end') {
        for (const f of [me, opp]) { if (f.st === 'thrown' || f.st === 'atk' || f.st === 'stun' || f.st === 'rise' || f.st === 'dodge' || f.st === 'throw') advance(f); else { f.t++; f.anim++; if (f.ghostT > 0) f.ghostT--; else if (f.ghost > f.hp) f.ghost = Math.max(f.hp, f.ghost - 0.6); f.x += f.vx; f.vx *= 0.8; } }
        if (S.ro && S.ro.t < 44) { S.ro.lo.x += S.ro.dir * Math.max(0, 6.5 - S.ro.t * 0.15); S.ro.t++; if (S.ro.t % 8 === 0) fxDust(S, S.ro.lo.x, RING.G, 0.8); }   // 링아웃: 밖으로 휘청이며 밀려남
        if (S.phT === Math.round(NOTE.end * 60)) { const wnr = S.rWinner, lsr = other(wnr); wnr.st = 'win'; wnr.t = 0; if (lsr.st !== 'ko') { lsr.st = 'lose'; lsr.t = 0; } }
        if (S.phT >= Math.round((NOTE.end + 0.9) * 60)) {
          if (me.wins >= RULE.needWins || opp.wins >= RULE.needWins || S.round + 1 >= RULE.maxRounds) {
            S.phase = 'final'; S.phT = 0; const win = me.wins > opp.wins; S.win = win;
            me.st = win ? 'win' : 'lose'; me.t = 0; opp.st = win ? 'lose' : 'win'; opp.t = 0;
            note(win ? 'fist.win' : 'fist.lose', NOTE.final);
          } else { S.round++; startRound(); }
        }
        return;
      }
      if (S.phase === 'final') {
        me.t++; opp.t++;
        if (S.phT >= Math.round((NOTE.final + 0.6) * 60)) {
          const win = S.win, hpK = S.rounds.filter(r => r.win).reduce((a, r) => a + r.meHp, 0) / Math.max(1, me.wins) / RULE.hp;
          const sc = win ? clamp01(0.62 + 0.38 * hpK) : clamp01(0.12 * me.wins + 0.1 * (S.maxCombo || 0) / 5);
          s.vsResult = { me: me.wins, opp: opp.wins, win, kind: 'fist' };
          S.result = { score: sc, win, me: me.wins, opp: opp.wins, rounds: S.rounds, counts: S.counts };
          finish(sc);
        }
      }
    }

    // 그리기
    function draw() {
      ctx.save();
      if (S.shake) ctx.translate(vrnd(-S.shake, S.shake), vrnd(-S.shake, S.shake) * 0.6);
      drawStage();
      const order = me.st === 'atk' || me.st === 'throw' ? [opp, me] : [me, opp];
      for (const f of order) { shadow(f); }
      for (const f of order) drawFighter(ctx, f, RING.G, 1, f.inv > 0 && (f.st === 'rise' || f.st === 'dodge') && S.frame % 6 < 3 ? 0.65 : 1);
      drawFx(ctx, S, font);
      ctx.restore();
      drawHud();
      drawNotes();
      if (S.phase === 'help') drawHelp();
    }
    const BG_FIT = { zoom: 1.55, ax: 0.5, ay: 420 / 720 };   // 배경 모래판 맞춤(오너 4차 지적: 발이 앞줄 구경꾼 자리)
    function drawStage() {
      const bg = IMG.ss_bg;
      // 배경 맞춤(4차): 배경 모래 원 안쪽 점(가로 중앙, 세로 0.583)을 발 기준선 RING.G에 맞추고 1.55배 확대 — 발·그림자가 모래판 위, 앞줄 구경꾼은 발 아래 화면 밖/모서리로 밀려남
      if (bg) { const r = Math.max(W / bg.width, H / bg.height) * BG_FIT.zoom, bw = bg.width * r, bh = bg.height * r; ctx.drawImage(bg, W / 2 - bw * BG_FIT.ax, RING.G - bh * BG_FIT.ay, bw, bh); ctx.fillStyle = 'rgba(10,6,2,.30)'; ctx.fillRect(0, 0, W, H); }
      else { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5b7fa8'); g.addColorStop(0.55, '#d8c4a0'); g.addColorStop(1, '#8a6a46'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      // 링 범위 표시(4차): 예전 불투명 베이지 띠(링 바닥·장외 경계 표시) 대신 모래 위 얇은 반투명 선
      ctx.save();
      ctx.strokeStyle = 'rgba(255,244,214,.38)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(RING.L, RING.G + 6); ctx.lineTo(RING.R, RING.G + 6); ctx.stroke();
      // 가장자리 표시: 모래 위 짧은 붉은 금(바닥 표시) — 가까워지면 깜빡이며 세로 점선 경고
      const flash = S.edgeFlash > 0 && Math.floor(S.frame / 6) % 2 === 0;
      for (const x of [RING.L, RING.R]) {
        const near = Math.abs(me.x - x) < RING.warn || Math.abs(opp.x - x) < RING.warn, hot = near && flash;
        ctx.strokeStyle = hot ? 'rgba(255,70,50,.9)' : 'rgba(198,40,40,.55)'; ctx.lineWidth = hot ? 4 : 3;
        ctx.beginPath(); ctx.moveTo(x - 10, RING.G + 16); ctx.lineTo(x + 10, RING.G - 4); ctx.stroke();
        if (near) { ctx.strokeStyle = hot ? 'rgba(255,80,60,.8)' : 'rgba(198,40,40,.45)'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(x, RING.G - 300); ctx.lineTo(x, RING.G + 4); ctx.stroke(); ctx.setLineDash([]); }
      }
      if (S.ro) {   // 링아웃: 넘은 가장자리에 빛 기둥 + 굵은 붉은 금(KO 에는 없음)
        const k = Math.min(1, S.phT / 10) * (S.phase === 'end' ? 1 : 0.5), gx = S.ro.x, gr = ctx.createLinearGradient(gx, RING.G - 360, gx, RING.G + 20);
        gr.addColorStop(0, 'rgba(140,210,255,0)'); gr.addColorStop(1, `rgba(140,210,255,${0.45 * k})`); ctx.fillStyle = gr; ctx.fillRect(gx - 26, RING.G - 360, 52, 380);
        ctx.strokeStyle = `rgba(255,70,50,${0.95 * k})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(gx - 16, RING.G + 22); ctx.lineTo(gx + 16, RING.G - 10); ctx.stroke();
      }
      ctx.restore();
    }
    function shadow(f) { ctx.save(); ctx.fillStyle = 'rgba(60,38,14,.38)'; ctx.beginPath(); ctx.ellipse(f.x, RING.G + 2, (f.st === 'down' || f.st === 'ko' ? 110 : 52) * f.k, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    function txt(t, x, y, size, col, align, a) {
      ctx.save(); ctx.font = `bold ${size}px ${font}`; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; if (a != null) ctx.globalAlpha = clamp01(a);
      ctx.lineWidth = Math.max(4, size / 6); ctx.strokeStyle = 'rgba(20,10,0,.85)'; ctx.strokeText(t, x, y); ctx.fillStyle = col || '#fff7e0'; ctx.fillText(t, x, y); ctx.restore();
    }
    function hpBar(f, x, w, right) {
      const y = 52, h = 26, k = clamp01(f.hp / f.hpMax), g = clamp01(f.ghost / f.hpMax);
      ctx.save(); ctx.fillStyle = 'rgba(20,12,6,.8)'; ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
      ctx.fillStyle = 'rgba(239,227,200,.18)'; ctx.fillRect(x, y, w, h);
      const at = v => (right ? x + w * (1 - v) : x);
      ctx.fillStyle = '#d23a2a'; ctx.fillRect(at(g), y, w * g, h);                      // 붉은 잔상
      const danger = k <= 0.25 && Math.floor(S.frame / 8) % 2 === 0;
      ctx.fillStyle = danger ? '#ff5a3c' : k <= 0.25 ? '#e8a23a' : '#f2c94c'; ctx.fillRect(at(k), y, w * k, h);
      ctx.restore();
      txt(f.name, right ? x + w : x, 26, 24, '#fff7e0', right ? 'right' : 'left');
      for (let i = 0; i < RULE.needWins; i++) { const cx = right ? x + w - 12 - i * 30 : x + 12 + i * 30; ctx.save(); ctx.beginPath(); ctx.arc(cx, 100, 10, 0, Math.PI * 2); ctx.fillStyle = i < f.wins ? '#ffd54f' : 'rgba(20,12,6,.6)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff3c4'; ctx.stroke(); ctx.restore(); }
    }
    function drawHud() {
      hpBar(me, 40, 500, false); hpBar(opp, W - 540, 500, true);
      // 타이머
      ctx.save(); ctx.fillStyle = 'rgba(20,12,6,.85)'; ctx.strokeStyle = '#f3d27a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(590, 18, 100, 78); ctx.fill(); ctx.stroke(); ctx.restore();
      const sec = Math.max(0, Math.ceil(S.timer / 60));
      txt(String(sec), 640, 50, 44, S.ot || sec <= 10 ? '#ff8a6a' : '#fff7e0');
      txt(S.ot ? L('fist.ot') : L('fist.hud.time'), 640, 84, 16, '#f3d27a');
      txt(L('fist.rd.' + Math.min(3, S.round + 1)), 640, 118, 22, '#ffe9b0');
      // 연계(아래 왼쪽)
      if (S.meComboT > 0 && S.meCombo >= 2) txt(L('fist.chain', { n: S.meCombo }) + ' ' + '▸'.repeat(Math.min(8, S.meCombo)), 40, H - 40, 34, '#ffe082', 'left', S.meComboT / 30);
    }
    function drawNotes() {
      const n = S.notes[S.notes.length - 1]; if (!n) return;
      const k = n.t / n.dur, sc = k < 0.15 ? 0.6 + 0.4 * (k / 0.15) : 1, a = k > 0.8 ? (1 - k) / 0.2 : 1;
      const ro = n.key === 'fist.ringout';
      ctx.save(); ctx.globalAlpha = a * (ro ? 0.62 : 0.55); ctx.fillStyle = ro ? '#06172c' : '#120a04'; ctx.fillRect(0, H / 2 - 70, W, 140); ctx.restore();
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(sc, sc);
      const col = ro ? '#8fd8ff' : n.key === 'fist.ko' || n.key === 'fist.lose' ? '#ff8a6a' : '#ffe082';   // 4차: 링아웃은 하늘색(KO 는 붉은 주황)
      ctx.font = `bold 96px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = a; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(20,10,0,.9)'; ctx.strokeText(n.text, 0, 0); ctx.fillStyle = col; ctx.fillText(n.text, 0, 0);
      if (ro && S.ro) {   // 밀려 나간 쪽을 가리키는 화살표(글자 없음 — 26개 언어 공통)
        const d = S.ro.dir, w0 = Math.min(W * 0.42, ctx.measureText(n.text).width / 2 + 60); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(20,10,0,.9)'; ctx.fillStyle = col;
        for (const pass of [0, 1]) { ctx.beginPath(); ctx.moveTo(d * (w0 - 10), 0); ctx.lineTo(d * (w0 + 70), 0); ctx.lineTo(d * (w0 + 40), -24); ctx.moveTo(d * (w0 + 70), 0); ctx.lineTo(d * (w0 + 40), 24); if (pass) { ctx.strokeStyle = col; ctx.lineWidth = 5; } ctx.stroke(); }
      }
      ctx.restore();
    }
    function drawHelp() {
      ctx.save(); ctx.fillStyle = 'rgba(18,10,4,.82)'; ctx.strokeStyle = '#f3d27a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(190, 170, 900, 380); ctx.fill(); ctx.stroke(); ctx.restore();
      txt(L('fist.title'), W / 2, 210, 40, '#ffe082');
      for (let i = 1; i <= 6; i++) txt(L('fist.help.' + i), W / 2, 250 + i * 40, i === 1 ? 24 : 26, i === 1 ? '#bfe8ff' : '#fff7e0');
      txt(L('fist.help.tap'), W / 2, 525, 20, '#f3d27a');
    }

    // 돌리기
    let last = performance.now(), acc = 0;
    function tick() { if (S.slow > 0) { S.slow--; if (S.slow % 2) return; } step(); }
    function loop(now) {
      if (done) return;
      if (!wrap.isConnected) { finish(s.aborted() ? null : undefined); return; }
      const dt = Math.min(100, now - last); last = now; acc += dt * S.speed;
      let n = 0; const cap = Math.max(40, S.speed * 8);
      if (S.paused || S.manual) { acc = 0; const pn = S.notes[S.notes.length - 1]; if (S.paused && pn) pn.t = Math.max(pn.t, pn.dur * 0.2); }   // 시험용 멈춤(알림 정중앙 캡처)·수동 진행(영상) — 그리기만
      else try { while (acc >= STEP && n < cap) { tick(); acc -= STEP; n++; if (done) return; } }
      catch (e) { console.warn('[fist1211]', e); S.err = String(e && e.stack || e); finish(undefined); return; }   // 오류면 옛 화면으로(minigame1207 이 받음)
      if (!o.nodraw && !S.manual) try { draw(); } catch (e) { console.warn('[fist1211]', e); S.err = String(e && e.stack || e); }
      raf = requestAnimationFrame(loop);
    }
    // 영상용 수동 진행: n 프레임 돌리고 그림 → 캔버스 JPEG(크기 w)
    function advFrames(n, w, q) {
      for (let i = 0; i < n && !done; i++) tick();
      draw();
      if (!w) return null; const c2 = document.createElement('canvas'); c2.width = w; c2.height = Math.round(w * H / W); c2.getContext('2d').drawImage(cv, 0, 0, c2.width, c2.height); return c2.toDataURL('image/jpeg', q || 0.85);
    }
    raf = requestAnimationFrame(loop);
    window.__fist1211 = { S, live: true, me, opp, press, dbg: {
      setHp(side, v) { (side < 0 ? me : opp).hp = v; }, setX(side, x) { (side < 0 ? me : opp).x = x; }, setTime(sec) { S.timer = Math.round(sec * 60); },
      speed(v) { S.speed = v; }, auto(v) { S.autoMe = !!v; }, skipHelp() { endHelp(); },
      pauseOn(keys) { S.pauseOn = keys || null; }, resume() { S.paused = false; },
      height(side, cm, kg) { const f = side < 0 ? me : opp; f.hcm = cm; f.k = kOf(cm, f.sex); f.spd = spdOf(cm, kg || 0); return { cm, k: f.k, drawnCm: kCm(f.k), spd: f.spd }; },
      manual(v) { S.manual = !!v; }, adv(n, w, q) { return advFrames(n, w, q); }, done() { return done; }
    } };
  });
}

/* ---------- 동작 클립(오너 승인용): 한 동작을 따로 그린 그림 줄 ---------- */
const CLIPS = ['idle', 'walk', 'guard', 'hand1', 'hand2', 'hand3', 'foot1', 'foot2', 'foot3', 'grab', 'throw', 'hit', 'down', 'rise', 'win', 'lose'];
const CLIP_MV = { hand1: 'h1', hand2: 'h2', hand3: 'h3', foot1: 'f1', foot2: 'f2', foot3: 'f3', grab: 'gr' };
const CLIP_KO = { idle: '준비', walk: '걷기', guard: '가드(서·앉)', hand1: '손1 곧은손찌름', hand2: '손2 치지르기', hand3: '손3 손바닥 밀치기', foot1: '발1 걷어차기', foot2: '발2 곧은발질', foot3: '발3 돌려차기', grab: '잡기', throw: '메치기', hit: '맞음', down: '다운', rise: '일어서기', win: '승리', lose: '패배' };
// 무엇을 누르면 나오나(클립 왼쪽 위) — 조작표: 좌클릭 손 · 우클릭 발 · 휠 위 잡기·연계 · 휠 아래 가드·피하기
const CLIP_KEY = {
  idle: ['누르지 않음', '자동 — 기다리는 자세'],
  walk: ['누르지 않음 (자동)', '멀 때 좌클릭·우클릭 하면 다가가서 침'],
  guard: ['휠 아래', '가드 — 낮은 공격이면 앉아 가드, 닿기 직전이면 피하기'],
  hand1: ['좌클릭', '손 기술 1번'],
  hand2: ['좌클릭', '손 기술 2번 · 손1 맞힌 뒤 좌클릭/휠 위 = 연계'],
  hand3: ['좌클릭', '손 기술 3번 · 손2 맞힌 뒤 좌클릭/휠 위 = 연계'],
  foot1: ['우클릭', '발 기술 1번'],
  foot2: ['우클릭', '발 기술 2번 · 발1 맞힌 뒤 우클릭/휠 위 = 연계'],
  foot3: ['우클릭', '발 기술 3번 · 발2 맞힌 뒤 우클릭/휠 위 = 연계'],
  grab: ['휠 위', '잡기 — 가까이 붙었을 때'],
  throw: ['휠 위', '잡기가 들어가면 저절로 메치기'],
  hit: ['누르지 않음', '맞음 — 막으려면 미리 휠 아래'],
  down: ['누르지 않음', '다운 — 세게 맞거나 메쳐졌을 때'],
  rise: ['아무 단추', '다운 중 누르면 빨리 일어남'],
  win: ['누르지 않음', '판을 이겼을 때'],
  lose: ['누르지 않음', '판을 졌을 때']
};
const CLIP_FX = 0.25;
// 클립 한 개의 흐름: T = 시뮬 프레임 수(60fps), K = 때리는 순간(또는 대표 자세) 프레임, set(i) = i 프레임 상태로
function clipPlan(name, cw) {
  const f = mkF(-1, { name: '', moves: [] }), dum = mkF(1, { name: '', moves: [] });
  const base = cw / 2 - (name === 'grab' || name === 'throw' ? 70 : name.startsWith('foot') ? 40 : 30);
  f.x = base; f.face = 1; dum.x = f.x + 120; dum.face = -1;
  const m = CLIP_MV[name] ? MV[CLIP_MV[name]] : null, PRE = 6;
  let T, K, set, dumOn = name === 'grab' || name === 'throw';
  if (m) {
    T = Math.max(40, Math.min(60, m.st + m.ac + m.rc + 14)); K = PRE + m.st + m.ac;
    set = i => { const k = i - PRE; if (k >= 0 && k < m.st + m.ac + m.rc) { f.st = 'atk'; f.mv = m; f.mt = k + 1; } else { f.st = 'idle'; f.anim = i; }
      if (name === 'grab') { dum.st = f.st === 'atk' && f.mt > m.st ? 'grabbed' : 'idle'; dum.x = f.x + 86; } };
  } else if (name === 'walk') { T = 48; K = 7; set = i => { f.st = 'walk'; f.walkPh = i * 0.22; f.x = base - 40 + i * 1.6; }; }
  else if (name === 'guard') { T = 56; K = 20; set = i => { f.st = 'guard'; f.crouch = i >= 30; }; }
  else if (name === 'throw') { T = 60; K = 4 + 18; set = i => { const j = i - 4;
      if (j < 0) { f.st = 'idle'; dum.st = 'grabbed'; dum.x = f.x + 70; return; }
      dum.fly = { x0: f.x + 70, x1: f.x - 110 };
      if (j < THROW.len) { f.st = 'throw'; f.t = j; dum.st = j < 16 ? 'grabbed' : 'thrown'; if (j < 16) dum.x = f.x + 70; dum.t = j - 16; }
      else { f.st = 'idle'; dum.t = j - 16; dum.st = dum.t < THROW.fly ? 'thrown' : 'down'; }
      if (dum.st === 'thrown') dum.x = lerp(dum.fly.x0, dum.fly.x1, ease(clamp01(dum.t / THROW.fly))); else if (dum.st === 'down') dum.x = dum.fly.x1; }; }
  else if (name === 'hit') { T = 40; K = 7; set = i => { if (i < 6) { f.st = 'idle'; f.anim = i; } else { f.st = 'stun'; f.sub = 'hit'; f.stT0 = 24; f.t = i - 6; } }; }
  else if (name === 'down') { T = 44; K = 30; set = i => { if (i < 20) { f.st = 'thrown'; f.t = i; f.fly = { x0: f.x, x1: f.x }; } else f.st = 'down'; }; }
  else if (name === 'rise') { T = 46; K = 21; set = i => { if (i < 12) f.st = 'down'; else if (i - 12 <= 18) { f.st = 'rise'; f.t = i - 12; } else { f.st = 'idle'; f.anim = i; } }; }
  else if (name === 'win') { T = 46; K = 30; set = i => { f.st = 'win'; f.t = i; }; }
  else if (name === 'lose') { T = 46; K = 34; set = i => { f.st = 'lose'; f.t = i; }; }
  else { T = 48; K = 24; set = i => { f.st = 'idle'; f.anim = i; }; }
  return { f, dum, dumOn, T, K, set };
}
function clipDraw(ctx, name, P, cw, ch, seg) {
  const gy = ch - 70, font = FONT();
  const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#6d8db3'); g.addColorStop(1, '#d9c6a2'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = 'rgba(214,190,146,1)'; ctx.fillRect(0, gy - 6, cw, ch - gy + 6);
  if (P.dumOn) drawFighter(ctx, P.dum, gy, 0.9);
  drawFighter(ctx, P.f, gy, 0.9);
  const K2 = CLIP_KEY[name] || ['', ''];
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(20,10,0,.88)';
  // 왼쪽 위: 누를 것(크게) → 기술 이름 → 설명
  ctx.font = `bold 30px ${font}`; ctx.lineWidth = 6; ctx.strokeText('누름: ' + K2[0], 14, 10); ctx.fillStyle = '#ffe082'; ctx.fillText('누름: ' + K2[0], 14, 10);
  ctx.font = `bold 22px ${font}`; ctx.lineWidth = 5; const nm = (CLIP_KO[name] || name) + '  (' + name + ')'; ctx.strokeText(nm, 16, 48); ctx.fillStyle = '#fff7e0'; ctx.fillText(nm, 16, 48);
  ctx.font = `16px ${font}`; ctx.lineWidth = 4; ctx.strokeText(K2[1], 16, 78); ctx.fillText(K2[1], 16, 78);
  // 오른쪽 위: 지금 구간
  if (seg) { ctx.textAlign = 'right'; ctx.font = `bold 20px ${font}`; ctx.lineWidth = 5; ctx.strokeText(seg, cw - 14, 12); ctx.fillStyle = seg.indexOf('정지') >= 0 ? '#ff8a6a' : '#bfe8ff'; ctx.fillText(seg, cw - 14, 12); }
  ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.font = `13px ${font}`; ctx.lineWidth = 3; ctx.fillStyle = '#fff7e0'; ctx.strokeText('임시 몸 — 그림봇 그림 오기 전', cw - 10, ch - 8); ctx.fillText('임시 몸 — 그림봇 그림 오기 전', cw - 10, ch - 8);
}
// 클립: 30fps 그림 줄 = 보통 속도 1번(2프레임마다) + 0.25배(한 프레임을 2장씩 → 1/4 속도) + 때리는 순간 1초 정지
function clip(name, opt) {
  opt = opt || {};
  const cw = opt.w || 640, ch = opt.h || 480, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const ctx = cv.getContext('2d');
  const frames = [], fps = 30, q = opt.q || 0.9, slowRep = Math.round(fps / (60 * CLIP_FX));   // 0.25배: 시뮬 1프레임(1/60초)을 30fps 2장 = 1/15초
  const run = (step, rep, seg) => { const P = clipPlan(name, cw); for (let i = 0; i < P.T; i++) { P.set(i); if (i % step) continue; clipDraw(ctx, name, P, cw, ch, seg); const u = cv.toDataURL('image/jpeg', q); for (let r = 0; r < rep; r++) frames.push(u); } return P; };
  run(2, 1, '보통 속도');
  const slowFrom = frames.length; run(1, slowRep, '0.25배 느리게');
  const P = clipPlan(name, cw); for (let j = 0; j <= P.K; j++) P.set(j);
  clipDraw(ctx, name, P, cw, ch, CLIP_MV[name] && name !== 'grab' ? '때리는 순간 ■ 정지' : '대표 자세 ■ 정지');
  const keyU = cv.toDataURL('image/jpeg', q); for (let r = 0; r < fps; r++) frames.push(keyU);
  clipDraw(ctx, name, P, cw, ch, ''); const still = cv.toDataURL('image/jpeg', 0.92);   // 시트용(구간 글 없음)
  return { name, fps, frames, key: still, K: P.K, T: P.T, sec: +(frames.length / fps).toFixed(2), slowFrom };
}

if (MG()) MG().addDict(TXT); else window.addEventListener('load', () => { if (MG()) MG().addDict(TXT); });
window.Fist1211 = { play, clip, CLIPS, MV, BASE, GEN, RULE, RING, AI, AUTO_ME, TXT, TUNE, THROW, kOf, kCm, spdOf, BODY_CM, STAND_PX, CAP_CM, get RATING() { return RATING(); }, learned, L, version: '1211f4',
  // 격투 3차: 시트 층 · 19금판 확장 고리(19금판 빌드의 19금 확장 파일(_adult19 폴더) 만 부른다)
  ART: { dir: FIST_ART_DIR, name: SHEET_NAME, layers: LAYERS, cellW: CELL_W, cellH: CELL_H, footY: FOOT_Y }, prepSheet, sheetReady: (sex, side) => !!sheetOf(sex, side),
  useExt(x) { EXT = x || null; }, api: { skel, poseOf, frameOf, BODY, LOOK, shade, D2R, lerp, rnd: vrnd, pick: vpick, clamp, clamp01, fxDrops, RING, THROW } };
})();
