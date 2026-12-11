/* policymove1210.js — 정책이동 2단계 (2026-12-10, 설계4)
   「나라를 어떻게 운영하느냐」에 해당하는 테크 77개를 테크 트리에서 빼서 관아 정책 창(policy1209)에서 고르게 한다.
   - 테크 트리: TECHS·CHAINS 에서 빼고, 남는 테크의 선행 중 옮긴 것은 그 테크의 「남는 가장 가까운 선행」으로 다시 잇는다. TECH[id] 는 남긴다(저장·다른 코드가 TECH[id] 를 읽음).
   - 다리 함수(하나): 정책을 시행 중이면 그 테크 id 를 G.p.techs 에 넣어 두고, 폐지하면 뺀다(sync).
     그래서 다른 코드의 p.techs.includes('adm_1_0') · has('n_philking') 같은 물음이 「테크 있음 또는 정책 시행 중」으로 그대로 맞다
     (경찰서 건설·경찰부대 보너스·명성 100 고정 등 63개 id 를 쓰는 곳을 고치지 않아도 된다). PolicyMove1210.has(id) 도 같은 답.
   - 옮긴 테크의 고을 수치(city)·세수·교역·연구 보너스는 정책의 매달 효과로 바뀐다(두 번 붙지 않게 0). 군사력·뱃길은 테크 값을 그대로 둔다.
   - 옛 저장: 이미 연구한 옮긴 테크는 그 정책을 「고를 수 있음」으로 열고, 같은 칸과 부딪치지 않으면 시행 중으로 켠다(단계형은 가장 높은 단계).
   - 체험판은 다루지 않는다(DEMO.years ≤ 2 면 아무것도 안 함). */
(function () {
'use strict';
if (typeof DEMO !== 'undefined' && DEMO && DEMO.years && DEMO.years <= 2) return;
if (typeof TECHS === 'undefined' || typeof TECH === 'undefined' || typeof CHAINS === 'undefined') return;

/* [테크 id 들, 정책 id(없으면 pm_+첫 id), 분야, 효과, 매달 재정(+수입/−지출), 계층 호불호] — 값은 옮길목록표.md 와 같다 */
const D = [
// A 신분·인권 (v3_equal 은 기존 p_equal 과 합침)
[['v3_equal'], 'p_equal'],
[['edu_4_1'], 0, 'soc', { stat: { edu: .2 } }, -300, { worker: 6, merchant: 4, scholar: -8 }],
[['v3_women'], 0, 'soc', { stat: { edu: .2 }, hope: .2 }, -400, { worker: 8, unemp: 6, scholar: -12 }],
[['v3_rights'], 0, 'soc', { hope: .3, petition: 1.5 }, -300, { unemp: 10, worker: 8, soldier: -6 }],
[['v3_assembly'], 0, 'soc', { hope: .2, tax: 2 }, -200, { merchant: 8, scholar: 6, soldier: -8 }],
// B 군제
[['v3_sogo'], 0, 'mil', { stat: { safe: .2 }, army: 5 }, -300, { farmer: 6, soldier: 6, unemp: -4 }],
[['mil_3_1'], 0, 'mil', { stat: { safe: .2 }, army: 10 }, -1000, { soldier: 16, unemp: 8, farmer: -6 }],
[['v3_enlist'], 0, 'mil', { army: 10, flee: { unemp: 1.3 } }, -500, { soldier: 10, farmer: -12, worker: -10 }],
[['mil_4_2'], 0, 'mil', { army: 6 }, -600, { soldier: 6, scholar: -8 }],
[['mil_5_1'], 0, 'mil', { army: 10, stat: { order: .2 } }, -1000, { soldier: 10, worker: 4, scholar: -10 }],
[['mil_5_2'], 0, 'mil', { army: 6 }, -600, { soldier: 8 }],
[['v3_nco'], 0, 'mil', { army: 5 }, -400, { soldier: 8, unemp: 4 }],
[['sea_4_1'], 0, 'mil', { army: 6, stat: { safe: .2 } }, -800, { soldier: 8, farmer: -4 }],
[['v3_warprop'], 0, 'mil', { fear: .2, army: 5 }, -300, { soldier: 10, scholar: -6, merchant: -4 }],
// C 세제·토지 (대동법·균역법 → p_daedong)
[['adm_2_0', 'adm_2_1'], 'p_daedong'],
[['adm_2_2'], 0, 'tax', { tax: 3, corrupt: .8 }, -400, { farmer: -6, scholar: 4 }],
// D 상업 특권
[['biz_sijeon'], 0, 'biz', { tax: 2, stat: { order: .2 } }, 600, { merchant: 10, unemp: -6, worker: -4 }],
[['biz_2_2'], 0, 'biz', { tax: 2, stat: { biz: .2 } }, 400, { merchant: 12, farmer: -4 }],
[['biz_3_0'], 0, 'biz', { stat: { biz: .3 }, corrupt: 1.2 }, 1000, { merchant: 14, unemp: -8, farmer: -6 }],
// E 화폐·금융·도량형
[['biz_2_1'], 0, 'biz', { stat: { biz: .2 }, tax: 2 }, 0, { merchant: 10, worker: 4, farmer: -4 }],
[['v3_coinstd'], 0, 'biz', { tax: 3, stat: { biz: .2 } }, 600, { merchant: 12, farmer: -6 }],
[['biz_6_0'], 0, 'biz', { stat: { biz: .3 }, tax: 2 }, -300, { merchant: 12, worker: 4 }],
[['adm_weights'], 0, 'tax', { tax: 2, corrupt: .9 }, -200, { merchant: 6, unemp: -2 }],
// F 무역
[['biz_5_2'], 0, 'tax', { tax: 3, stat: { biz: -.1 } }, 800, { farmer: 6, worker: 6, merchant: -12 }],
// G 통치 구조
[['adm_3_0'], 0, 'gov', { stat: { order: .3 }, impeach: .7 }, -200, { scholar: -8, unemp: 4, farmer: 4 }],
[['adm_4_0'], 0, 'gov', { tax: 2, corrupt: .8 }, -600, { merchant: 6, worker: 4, scholar: -12 }],
[['adm_6_1'], 0, 'gov', { corrupt: .7, stat: { edu: .2 } }, -300, { worker: 6, merchant: 6, scholar: -14 }],
[['adm_5_0'], 0, 'gov', { stat: { order: .2 }, hope: .2, tax: -2 }, -400, { farmer: 8, merchant: 6, soldier: -6 }],
[['adm_6_0'], 0, 'gov', { hope: .4, petition: 2, tax: 2 }, -600, { merchant: 12, worker: 10, soldier: -10, scholar: -6 }],
// H 법·치안 (향약 → p_hyangyak, 암행어사 → p_amhaeng)
[['n_hammurabi'], 0, 'gov', { stat: { order: .4 }, fear: .2 }, 0, { soldier: 6, unemp: -8, worker: -4 }],
[['adm_1_2'], 0, 'gov', { stat: { order: .3, safe: .2 } }, -200, { scholar: 10, unemp: -4 }],
[['adm_5_1'], 0, 'gov', { stat: { order: .3 }, hope: .2 }, -400, { merchant: 8, worker: 6, scholar: -10 }],
[['adm_1_0'], 0, 'gov', { stat: { order: .3 }, tax: 2, flee: { unemp: 1.2 } }, -200, { soldier: 4, scholar: 4, unemp: -8 }],
[['adm_3_2'], 0, 'gov', { tax: 3, stat: { order: .2 } }, -300, { scholar: 4, unemp: -6 }],
[['m23_jumin'], 0, 'gov', { stat: { order: .4 }, fear: .2 }, -400, { soldier: 6, unemp: -8, worker: -4 }],
[['ownreg'], 0, 'gov', { stat: { safe: .2, order: .2 } }, -200, { merchant: 6, farmer: 4, unemp: -4 }],
[['adm_5_2'], 0, 'gov', { stat: { safe: .4, order: .2 } }, -800, { merchant: 8, soldier: 4, unemp: -10 }],
[['adm_1_1'], 'p_hyangyak'],
[['adm_3_1'], 'p_amhaeng'],
[['n_anticorr'], 0, 'gov', { corrupt: .6, tax: 3 }, -600, { farmer: 6, merchant: 4, scholar: -8 }],
[['n_fraud'], 0, 'gov', { stat: { biz: .2, order: .3 } }, -500, { merchant: 10, unemp: -4 }],
[['n_equal'], 0, 'gov', { stat: { order: .4 }, hope: .3 }, -400, { farmer: 8, unemp: 10, merchant: -10 }],
[['n_cult'], 0, 'gov', { stat: { order: .4 }, fear: .2 }, -300, { scholar: 6, farmer: 4, unemp: -4 }],
[['n_banmin'], 0, 'gov', { hope: .5, stat: { order: -.2 } }, -600, { farmer: 10, unemp: 10, merchant: -8, scholar: -6 }],
// I 민족·이민·이주
[['soc_nation'], 0, 'soc', { stat: { order: .3 }, army: 5 }, -300, { soldier: 10, farmer: 4, merchant: -8 }],
[['soc_multi'], 0, 'soc', { stat: { biz: .3, edu: .2 } }, -300, { merchant: 10, worker: 4, soldier: -8, farmer: -4 }],
[['m23_alien'], 0, 'soc', { stat: { order: .3 } }, -400, { soldier: 6, merchant: -8 }],
[['cul_imp'], 0, 'soc', { stat: { edu: .2, biz: .2 } }, -800, { merchant: 8, scholar: 4, worker: -6, unemp: -6 }],
[['v3_frontier'], 0, 'soc', { stat: { agri: .2 }, tax: 2, flee: { unemp: .7 } }, 0, { unemp: 12, farmer: 6, soldier: -4 }],
// J 노동
[['v3_labor'], 0, 'biz', { hope: .2 }, -300, { worker: 16, unemp: 6, merchant: -12 }],
[['v3_corp'], 0, 'biz', { stat: { biz: .2 }, hope: .2, tax: 2 }, -400, { worker: 10, merchant: 6 }],
// K 복지·교육 (의창·상평창 → p_sangpyeong)
[['adm_sinmun'], 0, 'learn', { hope: .2, petition: 1.5 }, -200, { farmer: 6, unemp: 6, scholar: -4 }],
[['adm_uichang'], 'p_sangpyeong'],
[['n_price'], 0, 'wel', { famine: .7, hope: .2 }, -600, { farmer: 8, unemp: 8, merchant: -8 }],
[['n_econ'], 0, 'biz', { tax: 3, stat: { order: .2 } }, -400, { worker: 6, merchant: -10 }],
[['adm_6_2'], 0, 'wel', { hope: .3, famine: .6 }, -1200, { unemp: 16, worker: 10, merchant: -8 }],
[['n_4ins'], 0, 'wel', { hope: .3, stat: { san: .2 } }, -1500, { worker: 16, unemp: 8, merchant: -10 }],
[['n_medins'], 0, 'wel', { stat: { san: .4 }, hope: .2 }, -1200, { worker: 10, farmer: 8, merchant: -6 }],
[['med_8_2'], 0, 'wel', { stat: { san: .5 }, hope: .3 }, -2000, { farmer: 6, worker: 6, unemp: 6, soldier: 6, scholar: 6, merchant: -8 }],
[['n_income'], 0, 'wel', { hope: .3, famine: .5 }, -1200, { unemp: 18, merchant: -8 }],
[['biz_7_3'], 0, 'wel', { hope: .5, famine: .5, tax: -4 }, -3000, { unemp: 20, worker: 10, merchant: -16 }],
[['adm_8_1'], 0, 'wel', { hope: .5, stat: { order: .3 } }, -2500, { farmer: 8, worker: 8, unemp: 8, soldier: 8, scholar: 8, merchant: -10 }],
[['adm_8_3'], 0, 'wel', { hope: .5, flee: { unemp: .5 } }, -3000, { unemp: 20, worker: 10, merchant: -14 }],
[['n_lunch'], 0, 'learn', { stat: { edu: .3 }, famine: .8 }, -600, { farmer: 8, worker: 8, merchant: -4 }],
[['adm_7_3'], 0, 'learn', { stat: { edu: .3 }, hope: .2 }, -1200, { farmer: 10, worker: 10, merchant: -8 }],
[['edu_5_0'], 0, 'learn', { stat: { edu: .4 } }, -1000, { worker: 8, farmer: 6, scholar: -4 }],
[['n_job_guard'], 0, 'wel', { stat: { biz: .2 }, hope: .2 }, -400, { worker: 12, merchant: -6 }],
[['n_sch_guard'], 0, 'wel', { stat: { edu: .2 }, hope: .2 }, -400, { farmer: 6, worker: 6 }],
[['n_mind_guard'], 0, 'wel', { stat: { san: .2 }, hope: .2 }, -400, { unemp: 10, worker: 6 }],
// L 경제 체제
[['adm_7_0'], 0, 'biz', { tax: 4, stat: { biz: -.3 } }, 0, { worker: 10, unemp: 8, merchant: -20 }],
// M 끝 통치 이념·유폐 (edu_8_3 철인정치 → n_philking 과 한 정책)
[['n_philking', 'edu_8_3'], 0, 'gov', { hope: .5, stat: { order: .3 } }, -2000, { scholar: 18, farmer: 8, soldier: -8 }],
[['n_caste'], 0, 'gov', { fear: .5, stat: { order: .5 } }, -1500, { soldier: 14, unemp: -20, worker: -14 }],
[['n_island'], 0, 'gov', { fear: .4, stat: { order: .4 } }, -600, { soldier: 6, unemp: -16, worker: -8 }],
// N 국가 이념 (유교 통치 = 기존 p_confuc, 자유주의 = 테크 없는 새 정책)
[['v3_social'], 0, 'idea', { hope: .3, tax: 2, stat: { biz: -.2 } }, -600, { worker: 16, unemp: 12, merchant: -16, scholar: -10 }],
[['v3_anarch'], 0, 'idea', { hope: .3, stat: { order: -.3 } }, 0, { unemp: 12, worker: 6, soldier: -16, scholar: -10 }],
[[], 'pm_liberal', 'idea', { stat: { biz: .3 }, hope: .2, tax: 2 }, -300, { merchant: 16, scholar: 4, worker: -6, soldier: -6 }],
];
/* 한 칸에서 하나만 (서로 같이 켤 수 없는 묶음) */
const XGRP = [
  ['pm_edu_4_1', 'pm_v3_women'], ['pm_v3_sogo', 'pm_mil_3_1', 'pm_v3_enlist'], ['pm_mil_4_2', 'pm_mil_5_1'],
  ['pm_biz_sijeon', 'pm_biz_2_2', 'pm_biz_3_0', 'p_freebiz'], ['pm_biz_2_1', 'pm_v3_coinstd'], ['pm_biz_5_2', 'p_openport'],
  ['pm_n_hammurabi', 'pm_adm_1_2', 'pm_adm_5_1'], ['pm_adm_1_0', 'pm_adm_3_2', 'pm_m23_jumin'], ['pm_soc_nation', 'pm_soc_multi'],
  ['pm_m23_alien', 'pm_cul_imp'], ['pm_v3_labor', 'pm_v3_corp'], ['pm_n_medins', 'pm_med_8_2'], ['pm_n_income', 'pm_biz_7_3'],
  ['pm_adm_8_1', 'pm_adm_8_3'], ['pm_n_lunch', 'pm_adm_7_3'], ['pm_adm_7_0', 'p_freebiz'], ['pm_n_philking', 'pm_n_caste'],
  ['p_confuc', 'pm_liberal', 'pm_v3_social', 'pm_v3_anarch'],
  ['pm_v3_anarch', 'p_milit'], ['pm_v3_anarch', 'pm_v3_enlist'], ['pm_v3_anarch', 'pm_n_caste'],
  ['pm_liberal', 'pm_biz_5_2'],        // 자유주의는 보호 관세 대신 개항(p_openport) 쪽 (오너 12/10)
];
/* 18개 언어: ko,en,ja,zh-CN,zh-TW,es,pt,de,fr,ru,vi,id,tr,pl,it,uk,th,ar (policy1209 TX 와 같은 차례) */
const TXA = {
  pm_lock: '잠김|Locked|ロック中|未解锁|未解鎖|Bloqueado|Bloqueado|Gesperrt|Verrouillé|Закрыто|Đang khóa|Terkunci|Kilitli|Zablokowane|Bloccato|Закрито|ล็อก|مقفل|बंद',
  pm_after: '{e} 이후|From {e}|{e}以降|{e}之后|{e}之後|Desde {e}|A partir de {e}|Ab {e}|À partir de {e}|С эпохи «{e}»|Từ {e}|Mulai {e}|{e} döneminden itibaren|Od epoki: {e}|Da {e}|З доби «{e}»|ตั้งแต่ {e}|ابتداءً من {e}|{e} के बाद',
  pm_need: '{t} 필요|Requires {t}|{t}が必要|需要{t}|需要{t}|Requiere {t}|Requer {t}|Benötigt {t}|Nécessite {t}|Нужно: {t}|Cần {t}|Perlu {t}|Gerekli: {t}|Wymaga: {t}|Richiede {t}|Потрібно: {t}|ต้องมี {t}|يتطلب {t}|{t} आवश्यक',
  pm_needpol: '{p} 시행 중이어야 함|Needs {p} in force|{p}の施行中が必要|需正在施行{p}|需正在施行{p}|Requiere {p} vigente|Requer {p} em vigor|Benötigt aktive Politik: {p}|Nécessite {p} en vigueur|Нужна действующая политика: {p}|Cần đang thi hành {p}|Perlu {p} berlaku|{p} yürürlükte olmalı|Wymaga obowiązującej polityki: {p}|Richiede {p} in vigore|Потрібна чинна політика: {p}|ต้องบังคับใช้ {p} อยู่|يتطلب سريان {p}|{p} लागू होना चाहिए',
  pm_colonial: '일제강점기에만|Only under Japanese rule|日本統治期のみ|仅限日据时期|僅限日據時期|Solo bajo dominio japonés|Apenas sob domínio japonês|Nur unter japanischer Herrschaft|Uniquement sous domination japonaise|Только при японском правлении|Chỉ thời Nhật chiếm đóng|Hanya di masa penjajahan Jepang|Yalnızca Japon yönetiminde|Tylko pod rządami japońskimi|Solo sotto il dominio giapponese|Лише за японського правління|เฉพาะสมัยญี่ปุ่นปกครอง|فقط في عهد الحكم الياباني|केवल जापानी शासन में',
  f_gov: '통치·법|Governance & law|統治と法|治理与法律|治理與法律|Gobierno y ley|Governo e lei|Regierung und Recht|Gouvernement et droit|Управление и право|Cai trị và luật pháp|Pemerintahan dan hukum|Yönetim ve hukuk|Rządy i prawo|Governo e legge|Урядування і право|การปกครองและกฎหมาย|الحكم والقانون|शासन·क़ानून',
  f_wel: '복지|Welfare|福祉|福利|福利|Bienestar|Bem-estar|Wohlfahrt|Protection sociale|Соцобеспечение|Phúc lợi|Kesejahteraan|Refah|Opieka społeczna|Stato sociale|Соцзабезпечення|สวัสดิการ|الرعاية الاجتماعية|कल्याण',
  f_idea: '국가 이념|State ideology|国家理念|国家理念|國家理念|Ideología del Estado|Ideologia do Estado|Staatsideologie|Idéologie d’État|Государственная идеология|Hệ tư tưởng quốc gia|Ideologi negara|Devlet ideolojisi|Ideologia państwowa|Ideologia di Stato|Державна ідеологія|อุดมการณ์รัฐ|أيديولوجية الدولة|राज्य की विचारधारा',
  w_san: '위생|Sanitation|衛生|卫生|衛生|Sanidad|Saneamento|Hygiene|Hygiène|Санитария|Vệ sinh|Sanitasi|Sağlık|Higiena|Igiene|Санітарія|สุขอนามัย|الصحة العامة|स्वच्छता',
  n_pm_liberal: '자유주의|Liberalism|自由主義|自由主义|自由主義|Liberalismo|Liberalismo|Liberalismus|Libéralisme|Либерализм|Chủ nghĩa tự do|Liberalisme|Liberalizm|Liberalizm|Liberalismo|Лібералізм|เสรีนิยม|الليبرالية|उदारवाद',
  pm_mig: '옛 연구 {n}개가 정책으로 옮겨졌다 (관아 · 조정 정책)|{n} old research items became policies (magistracy · court policies)|旧研究{n}件が政策に移った(官衙・朝廷の政策)|{n}项旧研究已改为政策(官衙·朝廷政策)|{n}項舊研究已改為政策(官衙·朝廷政策)|{n} investigaciones antiguas pasaron a ser políticas (magistratura · políticas de la corte)|{n} pesquisas antigas viraram políticas (magistratura · políticas da corte)|{n} alte Forschungen wurden zu Richtlinien (Amt · Hofpolitik)|{n} anciennes recherches sont devenues des politiques (yamen · politiques de la cour)|{n} старых исследований стали политикой (управа · политика двора)|{n} nghiên cứu cũ đã thành chính sách (quan nha · chính sách triều đình)|{n} riset lama menjadi kebijakan (kantor magistrat · kebijakan istana)|{n} eski araştırma politikaya dönüştü (valilik · saray politikaları)|{n} dawnych badań stało się politykami (urząd · polityka dworu)|{n} vecchie ricerche sono diventate politiche (magistratura · politiche di corte)|{n} старих досліджень стали політикою (управа · політика двору)|งานวิจัยเก่า {n} รายการกลายเป็นนโยบาย (ที่ว่าการ · นโยบายราชสำนัก)|أصبحت {n} من الأبحاث القديمة سياسات (دار الحكم · سياسات البلاط)|पुराने शोधों में से {n} नीतियों में बदल दिए गए (कचहरी · दरबारी नीतियाँ)',
};

/* ---------- 표 만들기 ---------- */
const PT = {};      // 정책 id → 테크 id 들
const PID = {};     // 테크 id → 정책 id
const DEF = {};     // 새 정책 정의
for (const r of D) {
  const techs = r[0], pid = r[1] || ('pm_' + techs[0]);
  PT[pid] = techs.slice(); for (const t of techs) PID[t] = pid;
  if (r[2]) DEF[pid] = { field: r[2], eff: r[3], upkeep: r[4], pref: r[5] };
}
const MOVED = new Set(Object.keys(PID));
const XG = {};
for (const g of XGRP) for (const a of g) for (const b of g) if (a !== b) { (XG[a] = XG[a] || []); if (XG[a].indexOf(b) < 0) XG[a].push(b); }
const groupOf = pid => XGRP.filter(g => g.indexOf(pid) >= 0);
const sameGroup = (a, b) => groupOf(a).some(g => g.indexOf(b) >= 0);
let REQ0 = {};      // 옮기기 전 선행(옮긴 테크만)
const IMPL = {};    // 테크 id → 같은 칸의 아랫단계 테크 id 들(윗단계를 켜면 아랫단계 테크 표시도 켜 둠)
let ready = false, applied = 0, pendingLoad = false;

function lang() { try { return (typeof LANG !== 'undefined' && LANG) || (document.documentElement.lang || 'ko'); } catch (e) { return 'ko'; } }
function T1(k, o) { const P = window.Policy1209; let s = k; try { s = P && P.L ? P.L(k, o) : k; } catch (e) { } return s; }

/* 테크 트리에서 빼기 + 선행 다시 잇기 */
function treeMove() {
  const kept = id => !MOVED.has(id);
  // 여러 번 불러도 된다: 나중에 들어온 테크(registry1209 의 ownreg 등)도 같은 방법으로 뺀다
  for (const id of MOVED) if (TECH[id] && !REQ0[id]) REQ0[id] = (TECH[id].req || []).slice();
  const memo = {};
  function anc(id, seen) {             // 옮긴 테크의 「남는 가장 가까운 선행」 들
    if (memo[id]) return memo[id]; seen = seen || new Set(); const out = new Set();
    for (const r of (REQ0[id] || [])) { if (seen.has(r)) continue; seen.add(r); if (MOVED.has(r)) { for (const x of anc(r, seen)) out.add(x); } else if (TECH[r]) out.add(r); }
    return (memo[id] = out);
  }
  // 같은 칸 아랫단계(옮긴 선행 그래프를 따라 올라가며 같은 묶음 정책의 테크만)
  for (const id of MOVED) {
    const pid = PID[id], out = new Set(), st = [...(REQ0[id] || [])], seen = new Set();
    while (st.length) { const r = st.pop(); if (seen.has(r) || !MOVED.has(r)) continue; seen.add(r); if (PID[r] !== pid && sameGroup(PID[r], pid)) out.add(r); st.push(...(REQ0[r] || [])); }
    IMPL[id] = [...out];
  }
  for (const t of TECHS) {
    if (!kept(t.id) || !Array.isArray(t.req) || !t.req.some(r => MOVED.has(r))) continue;
    const nr = [];
    for (const r of t.req) { if (!MOVED.has(r)) { if (nr.indexOf(r) < 0) nr.push(r); continue; } for (const a of anc(r)) if (nr.indexOf(a) < 0 && a !== t.id) nr.push(a); }
    t.req = nr;
  }
  for (let i = TECHS.length - 1; i >= 0; i--) if (MOVED.has(TECHS[i].id)) TECHS.splice(i, 1);
  for (const k in CHAINS) if (Array.isArray(CHAINS[k])) CHAINS[k] = CHAINS[k].filter(id => !MOVED.has(id));
  for (const id of MOVED) { const t = TECH[id]; if (!t || t.policy) continue; t.policy = PID[id]; t.city = null; t.tax = 0; t.trade = 0; t.rs = 0; }
  try { if (typeof TT !== 'undefined') TT.cache = {}; } catch (e) { }
}
function lateCheck() {                 // 늦게 들어온 옮긴 테크가 있으면 다시 빼고 정책 이름도 맞춘다
  const late = [...MOVED].some(id => TECH[id] && !TECH[id].policy) || TECHS.some(t => MOVED.has(t.id)) || TECHS.some(t => Array.isArray(t.req) && t.req.some(r => MOVED.has(r)));
  if (!late) return;
  treeMove();
  const P = window.Policy1209;
  if (P && P.TX) for (const pid in DEF) { const t0 = TECH[(PT[pid] || [])[0]]; if (t0 && pid !== 'pm_liberal') P.TX['n_' + pid] = t0.n; }
}

/* 정책을 고를 수 있나: 옛 저장에서 열렸거나, 옮긴 테크의 남는 선행을 모두 가졌고 옮긴 선행의 정책도 고를 수 있을 때 */
function techs() { return ((typeof G !== 'undefined' && G) && G.p && Array.isArray(G.p.techs)) ? G.p.techs : []; }
const pols = () => ((typeof G !== 'undefined' && G) && Array.isArray(G.policies)) ? G.policies : [];
const on = pid => pols().indexOf(pid) >= 0;
/* 따로 붙인 조건: 「이 정책들 가운데 하나가 시행 중」 묶음의 목록(모두 만족해야 함). 이념 연결(오너 12/10) 포함 */
const NEEDPOL = {
  pm_liberal: [['pm_adm_6_0', 'pm_v3_rights']],
  pm_v3_social: [['pm_v3_labor', 'pm_v3_corp']],
  pm_v3_anarch: [['pm_v3_rights']],
  pm_adm_8_1: [['pm_adm_6_2', 'pm_n_4ins'], ['pm_n_medins', 'pm_med_8_2'], ['pm_n_income', 'pm_biz_7_3']],
  pm_adm_7_0: [['pm_v3_social']],      // 계획 경제 ← 사회주의
  pm_v3_corp: [['pm_v3_social']],      // 노사정 협의 ← 사회주의
  pm_adm_6_2: [['pm_v3_social']],      // 사회 보장 ← 사회주의
};
const COLONIAL = { pm_n_banmin: 1 };
// 시대: 게임 연도로 정한다(1432 = 조선 전기). 연도를 모르면 가진 남는 테크 중 가장 늦은 시대
const YEAR_ERA = [[1592, 1], [1700, 2], [1876, 3], [1910, 4], [1945, 5], [1990, 6], [2030, 7]];
function eraNow() {
  if (typeof G !== 'undefined' && G && Number.isFinite(G.y)) { for (const [y, e] of YEAR_ERA) if (G.y < y) return e; return 8; }
  return eraTech();
}
function eraTech() { let era = 1; for (const id of techs()) if (!MOVED.has(id) && TECH[id] && TECH[id].t > era) era = TECH[id].t; return era; }
const polEra = pid => Math.max(0, ...(PT[pid] || []).map(id => (TECH[id] && TECH[id].t) || 0));
/* 조건 살피기: { ok, hide, era(모자란 시대), techs(없는 남는 테크), pols(시행 중이어야 할 정책 묶음), colonial } */
function check(pid, stack) {
  const R = { ok: true, hide: false, era: 0, techs: [], pols: [], colonial: false };
  if (!(typeof G !== 'undefined' && G)) { R.ok = false; R.hide = true; return R; }
  if (G.polUnlock && G.polUnlock[pid]) return R;
  if (!DEF[pid]) return R;                            // 기존 정책(합친 것)은 원래대로 늘 고를 수 있음
  stack = stack || new Set(); if (stack.has(pid)) return R; stack.add(pid);
  const ts = techs(), era = eraNow(), pe = polEra(pid);
  // 시대: 그 정책 시대의 남는 테크를 하나라도 가져야 한다. 두 시대 이상 먼 것은 숨긴다
  if (pe > era) { R.ok = false; R.era = pe; if (pe > era + 1) R.hide = true; }
  for (const id of PT[pid]) for (const r of (REQ0[id] || [])) {
    if (MOVED.has(r)) { const q = PID[r]; if (q === pid) continue; const s = check(q, stack); if (!s.ok) { R.ok = false; for (const x of s.techs) if (R.techs.indexOf(x) < 0) R.techs.push(x); if (s.era > R.era) R.era = s.era; if (s.hide) R.hide = true; } }
    else if (TECH[r] && ts.indexOf(r) < 0) { R.ok = false; if (R.techs.indexOf(r) < 0) R.techs.push(r); }
  }
  for (const grp of (NEEDPOL[pid] || [])) if (!grp.some(on)) { R.ok = false; R.pols.push(grp); }
  if (COLONIAL[pid] && !(typeof colonial === 'function' && colonial())) { R.ok = false; R.colonial = true; }
  return R;
}
const avail = pid => check(pid).ok;
function eraName(t) { try { if (typeof ERA_N !== 'undefined' && Array.isArray(ERA_N) && ERA_N[t]) return ERA_N[t]; } catch (e) { } return ['', '조선 전기', '조선 중기', '조선 후기', '개항기', '근대', '산업화', '현대', '미래'][t] || ''; }
/* 잠김 사유 한 줄 (언어별) — policy1209 정책 창이 회색 줄에 보여 준다 */
function why(pid) {
  const R = check(pid); if (R.ok) return null;
  const P = window.Policy1209, parts = [];
  if (R.era) parts.push(T1('pm_after', { e: eraName(R.era) }));
  if (R.techs.length) parts.push(T1('pm_need', { t: R.techs.slice(0, 3).map(id => TECH[id] ? TECH[id].n : id).join(', ') + (R.techs.length > 3 ? '…' : '') }));
  for (const g of R.pols) parts.push(T1('pm_needpol', { p: g.map(q => P && P.polName ? P.polName(q) : q).join(' / ') }));
  if (R.colonial) parts.push(T1('pm_colonial'));
  return { hide: R.hide, text: T1('pm_lock') + ': ' + parts.join(' · ') };
}

/* 다리 함수: 시행 중인 정책 → 그 테크 id 를 G.p.techs 에 둔다 */
function want() {
  const s = new Set();
  for (const pid of pols()) for (const id of (PT[pid] || [])) { s.add(id); for (const x of (IMPL[id] || [])) s.add(x); }
  return s;
}
function sync(fromLoad) {
  if (!ready || !(typeof G !== 'undefined' && G) || !G.p || !Array.isArray(G.p.techs)) return;
  if (!Array.isArray(G.policies)) G.policies = [];
  if (!Array.isArray(G.polTechs)) G.polTechs = [];
  if (!G.polUnlock || typeof G.polUnlock !== 'object') G.polUnlock = {};
  let W = want(); let mig = 0;
  // 옛 저장(또는 다른 길로 들어온) 옮긴 테크 → 정책으로 옮김
  const foreign = G.p.techs.filter(id => MOVED.has(id) && !W.has(id) && G.polTechs.indexOf(id) < 0);
  if (foreign.length) {
    foreign.sort((a, b) => ((TECH[a] && TECH[a].t) || 0) - ((TECH[b] && TECH[b].t) || 0));
    for (const id of foreign) {
      const pid = PID[id]; if (!G.polUnlock[pid]) mig++; G.polUnlock[pid] = 1;
      if (on(pid)) continue;
      if (!pendingLoad) continue;      // 새 게임의 시작 테크(예: 신문고)는 「고를 수 있음」만. 시행은 플레이어가 정한다
      const clash = (XG[pid] || []).filter(on);
      // 부딪치는 것이 모두 이 테크의 아랫단계면 윗단계로 바꿔 켬, 아니면 고를 수 있게만
      const lower = clash.every(q => (PT[q] || []).length && PT[q].every(t => (IMPL[id] || []).indexOf(t) >= 0));
      if (!clash.length || lower) { for (const q of clash) G.policies.splice(G.policies.indexOf(q), 1); G.policies.push(pid); }
    }
    W = want();
  }
  let changed = false;
  for (let i = G.p.techs.length - 1; i >= 0; i--) { const id = G.p.techs[i]; if (MOVED.has(id) && !W.has(id)) { G.p.techs.splice(i, 1); changed = true; } }
  for (const id of W) if (G.p.techs.indexOf(id) < 0) {
    // 고을 수치는 정책의 매달 효과로 대신하므로, 테크의 한 번 붙는 고을 수치는 붙지 않게 표시만 해 둔다
    for (const c of Object.values(G.cities || {})) if (c && Array.isArray(c.tapplied) && c.tapplied.indexOf(id) < 0) c.tapplied.push(id);
    G.p.techs.push(id); changed = true;
  }
  G.polTechs = [...W];
  if (G.rt && MOVED.has(G.rt)) { G.rt = null; changed = true; }
  if (changed) { try { if (typeof UI !== 'undefined') { UI._tbv = -1; UI._tb = null; } } catch (e) { } }
  const wasLoad = pendingLoad; pendingLoad = false;
  if (mig && wasLoad) { try { if (typeof toast === 'function') toast(T1('pm_mig', { n: mig })); } catch (e) { } }
  return { mig, changed };
}
const has = id => techs().indexOf(id) >= 0 || (MOVED.has(id) && on(PID[id]));

/* policy1209 에 정책 등록 */
function register() {
  const P = window.Policy1209; if (!P || !P.extend || !P.TX) return false;
  for (const k in TXA) P.TX[k] = TXA[k];
  for (const pid in DEF) {
    const d = DEF[pid], t0 = TECH[PT[pid][0]];
    const name = pid === 'pm_liberal' ? TXA.n_pm_liberal : (t0 ? t0.n : pid);
    P.extend({ id: pid, field: d.field, name, upkeep: d.upkeep, pref: d.pref, eff: d.eff, need: () => avail(pid), why: () => why(pid) });
  }
  for (const id in XG) P.XG[id] = XG[id].slice();
  // 새 분야 이름
  for (const f of ['gov', 'wel', 'idea']) P.TX['f_' + f] = TXA['f_' + f];
  if (P.onToggle) P.onToggle(() => sync(false));
  return true;
}
function init() {
  if (ready) return true;
  const P = window.Policy1209; if (!P || !P.TX || !P.XG) return false;
  const missing = [...MOVED].filter(id => !TECH[id]);
  // 정책 엔진이 들어오면 바로 시작한다. 늦게 들어오는 테크(ownreg 등)는 lateCheck 가 매초 처리한다.
  treeMove(); register(); ready = true; applied = MOVED.size - missing.length;
  sync(true);
  return true;
}
const t0 = Date.now();
// 저장 불러오기(migrateTechs) 뒤에 바로 옮김
if (typeof migrateTechs === 'function' && !migrateTechs.__pm1210) {
  const _mg = migrateTechs;
  migrateTechs = function () { const r = _mg.apply(this, arguments); pendingLoad = true; try { if (init()) sync(true); } catch (e) { console.error(e); } return r; };
  migrateTechs.__pm1210 = true;
}
const iv = setInterval(() => { try { if (init()) { lateCheck(); sync(false); } } catch (e) { console.error(e); } }, 1000);

window.PolicyMove1210 = { MOVED, PID, PT, DEF, XG, XGRP, TXA, avail, sync, has, want, isReady: () => ready, stop: () => clearInterval(iv), REQ0: () => REQ0, IMPL };
})();
