/* blueprint1211.js (설계4, 2026-12-11) — 공학자 도설(圖說) 설계도: 안드로이드판 1차. 체험판에는 넣지 않는다(오너 정정 1211m: 공학자는 2회차 직업).
   설계: D:\조선입지전_새프로젝트\설계4\공학자설계도_1211\설계서.md (1·4·6·7·8·9·16·17절) · 시안 v4 · 질문목록(답 없는 것은 추천안).
   - 만들기(리틀 빅 워크숍식 7단계): 제품(연구한 것 + 시대 상한 안 견본) → 부품 → 소재 → 공정 → 순서도 잇기 → 조립·시험(제도판 미니게임, 건너뛰기 = 확률) → 저장·넘기기.
     안드로이드판은 편집(변형) 없음(master 답 Q8·Q27) — 저장한 도설은 읽기 전용.
   - 넘기기·월 정산(7절): 넘길 땐 돈 없음, 그 도설로 만든 물건 판매 수익의 몫(초안 5%·정본 7%·명품 9%, +독점·흥정, 상한 10%)을 달마다. 낡음 곡선(15년 1 → 30년 0.4 → ×0.8/년, 0.1 밑 끝).
     NPC 공방·도가는 추정 판매, 플레이어(공방 주인 등)가 받은 도설은 장터 판매(addPress '#물건') 실제 수익.
   - 산 뒤(8절 U3): 연구 안 한 물건 해금(craftWin·invList) + 수율 보너스 q/1000(초안 없음, 30년 뒤 0, 해금은 남음).
   - 소재 연구·가공 연구(6절, 공학자만): 지수형 비용·성공률·실패하면 돈 6할·원자재 전부, 큰 실패 수리비, 실패 배움, 끝 뒤 다지기, 수입 연동 하한.
   - 입문(9절): R2 셈 시험(E1) 합격 = 초안 도설 자격(품질 49까지) · R1 실학 루트 4개 중 3개 = 메타 engOpen(다음 판 공학자 열림).
   - 건축 의뢰(16절): 의뢰 저장·정산은 eng_bld1211.js(G.p.bp1211.jobs) 그대로. 여기는 공학자 「의뢰 목록」 화면(받기·거절·흥정·착공)과 장부 표시만.
   - 대학원생(17절): grad1211.js GRAD1211 — 연구 일수 ÷ speed, 성공률 + research, 실패 손실 × safe, 일한 날 work('eng').
   - 설계3 몫(연결점만): WS1210.hooks.bp(값만 줌, 설계3이 부를 곳 3군데) · WS1210.on('result') 수율 보너스 · 결과 pay·t·bp 는 설계3_부탁.md.
   - 저장 G.p.bp1211 = {v, book[], lic{}, matLv{}, npc{}, ct[], acc{}, led[](eng_bld 와 같이 씀, 도설은 달마다 1줄), sum{}, lastSet, frac, seq, entry{}, rs{}, grad{}, rev{}, jobx{}, jobs(eng_bld)}.
   - 소리 없음. 그림 새로 안 그림(기존 기술 아이콘 TECH_ICON, 없으면 무늬 없는 단색 판 + 첫 글자). 끄기 ?bp1211=0 · 시험용 조정 ?test=bp1211 */
(function () {
'use strict';
if (typeof window === 'undefined' || window.BP1211) return;
try { if (/[?&]bp1211=0/.test(location.search)) return; } catch (e) { }
if (window.DEMO || window.EB1211_DEMO) return;   // 체험판 제외
const TEST = (() => { try { return /[?&]test=bp1211\b/.test(location.search); } catch (e) { return false; } })();

/* ---------- 데이터(bp_parts1211.json 그대로 — bp_build1211.cjs 가 넣음, 손으로 고치지 말 것) ---------- */
const DATA = /*BP_DATA*/{"v":1,"mats":{"iron":{"n":"쇠","lv":["무쇠","강철","대량 강철","합금강"],"gate":[null,"furnace","chem_steel","v3_arcfurn"],"raw":[["철",5],["철",10],["철",20,"니켈",20]],"base":1500,"crit":1,"bench":"smith"},"wood":{"n":"나무","lv":["소나무","참나무","박달나무","증기로 휜 목재"],"gate":[null,null,null,"steam"],"raw":[["목재",5],["목재",10],["목재",20,"석탄",20]],"base":800,"crit":0,"bench":"carp"},"clay":{"n":"흙","lv":["보통 흙","백토","고령토","내화 흙"],"gate":[null,null,null,"arch_3_0"],"raw":[["석탄",5],["석탄",10],["석탄",20]],"base":800,"crit":1,"bench":"kiln"},"fiber":{"n":"실","lv":["삼실","무명실","명주실","합성 염색 명주"],"gate":[null,null,null,"chem_5_1"],"raw":[[],[],[]],"base":1300,"crit":0,"bench":"loom"},"hide":{"n":"가죽","lv":["날가죽","무두질 가죽","기름 먹인 가죽"],"gate":[null,"animal_4_2",null],"raw":[["소금",5],["소금",10]],"base":1000,"crit":0,"bench":"loom"},"rubber":{"n":"고무","lv":["생고무","가황 고무","합성 고무"],"gate":[null,null,"chem_7_1"],"raw":[["생고무",5,"유황",5],["생고무",10,"유황",10,"원유",10]],"base":2500,"crit":1,"bench":"pot"}},"benches":{"carp":{"n":"목공대","h":0,"mach":[["손대패·톱 작업대",null],["수력 제재기","waterwheel"],["증기 제재기","steam"]],"line":"wood"},"smith":{"n":"대장간","h":1,"mach":[["화로와 모루",null],["발풀무 개량 화로","furnace"],["증기 망치","steam"]],"line":"iron"},"kiln":{"n":"가마","h":1,"mach":[["흙가마",null],["벽돌 굴뚝 가마","furnace"],["석탄 가마","steam"]],"line":"clay"},"loom":{"n":"베틀","h":1,"mach":[["베틀",null],["수력 방직기","waterwheel"],["증기 방직기","steam"]],"line":"fiber"},"pot":{"n":"가마솥","h":0,"mach":[["가마솥",null],["증류 솥","distill"],["증기 솥","steam"]],"line":null},"asm":{"n":"조립대","h":0,"mach":[["조립대",null],["조립 틀·지그","industry"],["전동 공구대","electric"]],"line":null}},"ops":{"saw":{"n":"켜기","b":"carp","h":1},"plane":{"n":"대패질","b":"carp","h":1},"adze":{"n":"자귀질","b":"carp","h":1},"bellow":{"n":"풀무질","b":"smith","h":1},"forge":{"n":"메질","b":"smith","h":1},"quench":{"n":"담금질","b":"smith","h":1},"cast":{"n":"쇳물 붓기","b":"smith","h":2,"minTier":1},"bore":{"n":"속 깎기","b":"smith","h":2,"needTech":"eng_4_1"},"throw":{"n":"물레 성형","b":"pot","h":1},"glaze":{"n":"시유","b":"pot","h":1},"boil":{"n":"달이기","b":"pot","h":0},"dye":{"n":"물들이기","b":"pot","h":0},"fire":{"n":"초벌·재벌","b":"kiln","h":1},"hearth":{"n":"화덕 쌓기","b":"kiln","h":0},"spin":{"n":"실 잣기","b":"loom","h":1},"weave":{"n":"짜기","b":"loom","h":1},"wind":{"n":"감기","b":"loom","h":0}},"cats":{"ride":{"n":"탈것","w":{"dur":0.5,"use":0.3,"bea":0.2},"parts":[{"k":"body","n":"몸체·짐칸","m":["wood"],"ops":["saw","plane"],"req":1,"cost":0.35,"size":60},{"k":"wheel","n":"바퀴","m":["wood"],"ops":["saw","adze"],"req":1,"cnt":[2,4],"step":2,"cost":0.25,"w":{"dur":1,"use":2,"bea":0.5},"wheel":1,"size":36},{"k":"rim","n":"바퀴 쇠테","m":["iron"],"ops":["bellow","forge"],"when":["iron","tire"],"cost":0.15,"w":{"dur":2,"use":0.5,"bea":0.5}},{"k":"wrap","n":"감은 테","m":["hide"],"ops":["wind"],"when":["wrap"],"cost":0.1,"w":{"dur":0.5,"use":1,"bea":1},"g":1},{"k":"axle","n":"굴대·채","m":["wood"],"ops":["saw","plane"],"req":1,"cost":0.15,"w":{"dur":2,"use":1,"bea":0},"size":50}],"asm":[["wheel","rim","wrap"],["body","axle","@0"]]},"tool":{"n":"연장·철물","w":{"dur":0.5,"use":0.4,"bea":0.1},"parts":[{"k":"blade","n":"몸","m":["iron"],"ops":["bellow","forge","quench"],"req":1,"cost":0.6,"size":12},{"k":"stick","n":"손잡이","m":["wood"],"ops":["plane"],"req":1,"cost":0.4,"w":{"dur":0.5,"use":1,"bea":0.5},"size":15}],"asm":[["blade","stick"]]},"farm":{"n":"농기구","w":{"dur":0.5,"use":0.4,"bea":0.1},"parts":[{"k":"blade","n":"쇠날","m":["iron"],"ops":["forge","quench"],"req":1,"cost":0.6,"size":9},{"k":"stick","n":"자루","m":["wood"],"ops":["plane"],"req":1,"cost":0.25,"size":15},{"k":"axle","n":"이음쇠","m":["iron"],"ops":["forge"],"req":1,"cost":0.15,"size":2}],"asm":[["blade","stick","axle"]]},"arms":{"n":"병기","w":{"dur":0.4,"use":0.5,"bea":0.1},"parts":[{"k":"blade","n":"날·통","m":["iron"],"ops":["forge","quench"],"req":1,"cost":0.55,"size":30},{"k":"stick","n":"자루·개머리","m":["wood"],"ops":["saw","plane"],"req":1,"cost":0.3,"size":40},{"k":"flask","n":"화약","m":[],"ops":["boil"],"req":1,"cost":0.15,"form":"gun","g":1},{"k":"sheath","n":"칼집·장식","m":["wood"],"ops":["plane"],"req":1,"cost":0.15,"form":"blade"}],"asm":[["blade","stick","flask","sheath"]]},"pot":{"n":"그릇·자기","w":{"dur":0.3,"use":0.3,"bea":0.4},"parts":[{"k":"lump","n":"흙 빚기","m":["clay"],"ops":["throw"],"req":1,"cost":0.5,"size":24},{"k":"flask","n":"유약","m":["clay"],"ops":["glaze"],"req":1,"cost":0.2},{"k":"bowl","n":"굽기","m":["clay"],"ops":["fire"],"req":1,"cost":0.3,"size":30}],"asm":[["lump","flask","bowl"]]},"chem":{"n":"약재·잡화","w":{"dur":0.2,"use":0.6,"bea":0.2},"parts":[{"k":"flask","n":"달인 물","m":[],"ops":["boil"],"req":1,"cost":0.5,"g":1},{"k":"bowl","n":"담을 그릇","m":["clay"],"ops":["fire"],"req":1,"cost":0.3,"size":12},{"k":"lid","n":"뚜껑","m":["wood"],"ops":["plane"],"req":1,"cost":0.2,"size":8}],"asm":[["flask","bowl","lid"]]},"cloth":{"n":"옷감","w":{"dur":0.3,"use":0.3,"bea":0.4},"parts":[{"k":"thread","n":"실 뽑기","m":["fiber"],"ops":["spin"],"req":1,"cost":0.4},{"k":"flask","n":"물들이기","m":[],"ops":["dye"],"req":1,"cost":0.2,"g":1},{"k":"cloth","n":"짜기","m":["fiber"],"ops":["weave"],"req":1,"cost":0.4,"size":70}],"asm":[["thread","flask","cloth"]]}},"mach":{"steam":{"n":"증기 기계","w":{"dur":0.4,"use":0.5,"bea":0.1},"west":1,"parts":[{"k":"boiler","n":"보일러·가마","m":["iron","clay"],"ops":["forge","hearth"],"req":1,"cost":0.25,"size":42},{"k":"cyl","n":"실린더","m":["iron"],"ops":["cast","bore"],"req":1,"cost":0.2,"size":18},{"k":"piston","n":"피스톤","m":["iron","hide"],"ops":["forge","wind"],"req":1,"cost":0.1,"size":12},{"k":"valve","n":"밸브 묶음","m":["iron"],"ops":["cast","forge"],"req":1,"cost":0.1},{"k":"pipe","n":"관","m":["iron"],"ops":["forge"],"req":1,"cnt":[2,3],"cost":0.05,"size":25},{"k":"frame","n":"받침틀","m":["wood"],"ops":["saw","plane"],"req":1,"cost":0.1,"size":50},{"k":"beam","n":"큰 들보","m":["wood"],"ops":["saw"],"req":1,"cost":0.1,"form":"pump"},{"k":"pumprod","n":"펌프 막대","m":["iron"],"ops":["forge"],"req":1,"cost":0.1,"form":"pump"},{"k":"crank","n":"크랭크","m":["iron"],"ops":["cast"],"req":1,"cost":0.1,"form":"rot"},{"k":"flywheel","n":"관성 바퀴","m":["iron"],"ops":["cast"],"req":1,"cost":0.1,"form":"rot"},{"k":"gov","n":"속도 조절기","m":["iron"],"ops":["forge"],"cost":0.05,"minT":5}],"asm":[["cyl","piston","valve"],["boiler","pipe","@0"],["frame","beam","pumprod","@1"],["crank","flywheel","gov","@2"]]},"lift":{"n":"들어올리는 기계","w":{"dur":0.5,"use":0.4,"bea":0.1},"parts":[{"k":"post","n":"기둥","m":["wood"],"ops":["saw","adze"],"req":1,"cnt":[4,4],"cntSmall":[1,1],"cost":0.2,"size":120},{"k":"beam","n":"가로 들보","m":["wood"],"ops":["saw","plane"],"req":1,"cost":0.15,"form":"big","size":100},{"k":"ylbeam","n":"유량","m":["wood"],"ops":["plane"],"req":1,"cnt":[2,2],"cost":0.1,"form":"big"},{"k":"pulley","n":"도르래","m":["wood","iron"],"ops":["adze","forge"],"req":1,"cnt":[8,8],"cntSmall":[1,1],"cost":0.2,"size":6},{"k":"winch","n":"물레","m":["wood"],"ops":["saw","adze"],"req":1,"cnt":[2,2],"cost":0.15,"form":"big"},{"k":"rope","n":"굵은 삼줄","m":["fiber"],"ops":["spin","wind"],"req":1,"cost":0.1}],"asm":[["pulley","rope","ylbeam"],["post","beam","winch","@0"]]},"water":{"n":"물 기계","w":{"dur":0.5,"use":0.4,"bea":0.1},"g":1,"parts":[{"k":"wwheel","n":"큰 바퀴","m":["wood"],"ops":["saw","plane"],"req":1,"cost":0.3,"size":80},{"k":"paddle","n":"물받이 날개","m":["wood"],"ops":["plane"],"req":1,"cost":0.15},{"k":"axle","n":"굴대","m":["wood","iron"],"ops":["saw","forge"],"req":1,"cost":0.2,"size":40},{"k":"frame","n":"받침틀","m":["wood"],"ops":["saw","plane"],"req":1,"cost":0.2},{"k":"lifter","n":"물 퍼 올리는 사슬","m":["wood","iron"],"ops":["plane","forge"],"req":1,"cost":0.15,"form":"lifter"}],"asm":[["wwheel","paddle","axle"],["frame","lifter","@0"]]},"lathe":{"n":"공작 기계","w":{"dur":0.4,"use":0.5,"bea":0.1},"west":1,"parts":[{"k":"bed","n":"바닥 들보","m":["iron","wood"],"ops":["cast","saw"],"req":1,"cost":0.25,"size":60},{"k":"head","n":"머리틀·주축","m":["iron"],"ops":["cast","forge"],"req":1,"cost":0.25},{"k":"tail","n":"꼬리틀","m":["iron"],"ops":["cast"],"req":1,"cost":0.15},{"k":"rest","n":"공구대","m":["iron"],"ops":["forge"],"req":1,"cost":0.1},{"k":"belt","n":"피대·단 바퀴","m":["hide"],"ops":["wind"],"req":1,"cost":0.1}],"asm":[["head","tail","rest"],["bed","belt","@0"]]}},"byTech":{"eng_4_0":{"cat":"mach","sub":"steam","form":"pump"},"steam":{"cat":"mach","sub":"steam","form":"rot"},"eng_2_2":{"cat":"mach","sub":"lift","form":"big"},"eng_1_1":{"cat":"mach","sub":"lift","form":"small"},"eng_1_2":{"cat":"mach","sub":"water"},"waterwheel":{"cat":"mach","sub":"water","form":"lifter"},"eng_4_1":{"cat":"mach","sub":"lathe"}},"wheel":{"solid":{"n":"통바퀴","dur":0},"spoke":{"n":"살바퀴","dur":0,"gate":"road"},"iron":{"n":"쇠테 살바퀴","dur":8,"gate":"furnace"},"wrap":{"n":"감은 테 바퀴","dur":-12,"gate":"road","g":1},"tire":{"n":"고무 바퀴","dur":2,"gate":"industry"}},"colors":[{"id":"plain","n":"무색","v":0,"bea":0},{"id":"ink","n":"먹색","v":0.02,"bea":2},{"id":"red","n":"붉은 칠","v":0.04,"bea":4,"gate":"chem_2_1"},{"id":"indigo","n":"쪽빛","v":0.04,"bea":4,"gate":"chem_1_1"}],"decos":[{"id":"none","n":"없음","v":0,"c":0,"bea":0},{"id":"najeon","n":"나전","v":0.1,"c":0.2,"bea":8,"gate":"craft_1_1"},{"id":"sanggam","n":"상감","v":0.08,"c":0.15,"bea":6,"gate":"craft_1_0"},{"id":"brass","n":"놋 장식","v":0.05,"c":0.1,"bea":4,"gate":"craft_3_0"}]}/*END_BP_DATA*/;
const DATA_HASH = 'yxpdlo';
if (!DATA || !DATA.cats) { console.error('[bp1211] DATA 없음'); return; }

/* ---------- 조정값(설계서 1-7 BP_TUNE 확정 기본값 + 16-10 job 일부 + 17-2 grad) ---------- */
const T0 = {
  make:  { mode: 'LBW', scope: 'B2', eraPlus: 1, sampleBuyMul: 1.5, sampleDaysMul: 2, sampleOkPen: 15, sampleQCap: 79, revBonus: 0.20, mini: 'B3', miniSkip: true, miniQ: [-10, 10], asmMaxIn: 4, maxNodes: 40, opsPerPart: 3, drawPerTier: 20, okBase: 40, okIntDiv: 2, okChap: 2, okEng: 10, okTier: 5, sta: 10, bookMax: 60, perTech: 5 },
  share: { mode: 'monthly', every: 1, pct: [0.05, 0.07, 0.09], excl: 0.01, haggle: 0.01, min: 0.05, max: 0.10, bonusKindMul: 0.5, npcDays: 2, wishMul: 1.3, coMul: 4, keepMonths: 24, maxCt: 30, minPay: 1, oweMonths: 3, otherJobMul: 1.3, haggleFav: -10, coSize: 4, co5Size: 5, villSize: 2 },
  use:   { mode: 'U3', yieldDiv: 1000, draftNoBonus: 50, wearFlatY: 15, wearYears: 30, wearAt30: 0.40, wearAfter: 0.80, wearEnd: 0.10 },
  mat:   { mode: 'M2', qPerLv: 4, priceLv: 0.06, costLv: 0.10, capMul: 1.6, costK: 4, eraK: 0.3, days: 3, pBase: 75, pStep: 20, pMin: 15, pMax: 95, intDiv: 10,
           failLoss: 0.6, failRaw: 1.0, critShare: 0.2, critRepair: 0.2, failLearn: 5, failLearnMax: 15, afterMax: { on: true, mul: 1.5, cap: 5 }, incomeFloor: 0.35, floorMonths: 6, spendTarget: [0.40, 0.70] },
  proc:  { base: 600, k: 3, max: 5, days: 2, pBase: 80, pStep: 10, pMin: 20, pMax: 95, rawBase: 3, opPer: 0.03, opCap: 0.15, costPer: 0.02, costCap: 0.10, matPBonus: 2 },
  entry: { paths: ['R1', 'R2'], exam: 'E1', need: 3, of: 4, r2QCap: 49, retryDays: 7, fee: 50, n: 5, pass: 3, sec: 120 },
  calc:  { gq: [0.62, 0.82, 1.0, 1.0], gc: [1, 1.4, 2], opStep: 0.05, opCap: 1.15, lowMach: 0.95, sK: 70, intDiv: 10, qAddCap: 10 },
  lead:  { from: 50, div: 500, max: 0.10 },
  job:   { hag: [0.8, 1.3], hagTries: 2, hagBase: 50, hagWithdraw: 0.25, maxTaken: 3 },
  grad:  { on: true, shareEffect: 0 }
};
function merge(a, b) { for (const k of Object.keys(b || {})) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') merge(a[k], b[k]); else a[k] = b[k]; } return a; }
const TUNE = merge(JSON.parse(JSON.stringify(T0)), window.BP_TUNE || {});
window.BP_TUNE = TUNE;

/* ---------- 글(26개 언어: blueprint1211_txt.js 의 BP1211_TX — ko·en 전부, 그 밖은 있는 만큼, 없으면 영어) ---------- */
const lang = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : (window.LANG || 'ko'); } catch (e) { return 'ko'; } };
const isKo = () => String(lang()).slice(0, 2) === 'ko';
function L(k, o) {
  const T = window.BP1211_TX || {}, lg = lang();
  let s = T[lg] && T[lg][k];
  if (s == null && !isKo()) s = T.en && T.en[k];
  if (s == null) s = T.ko && T.ko[k];
  if (s == null) s = k;
  if (o) s = String(s).replace(/\{(\w+)\}/g, (m, n) => (o[n] != null ? o[n] : m));
  return s;
}
const LX = (k, fb) => { const s = L(k); return s === k ? fb : s; };   // 이름표: 한국어판은 데이터 이름, 그 밖은 표 → 없으면 데이터 이름
const NMK = (k, ko) => isKo() ? ko : LX(k, ko);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const fm = v => { try { return Math.round(v).toLocaleString(isKo() ? 'ko-KR' : 'en-US'); } catch (e) { return String(Math.round(v)); } };
const NY = v => L('bp_nyang', { v: fm(v) });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pctTxt = p => (Math.round(p * 1000) / 10) + '%';

/* ---------- 게임 값 읽기 ---------- */
const TECHX = id => { try { return (typeof TECH !== 'undefined' && TECH[id]) || null; } catch (e) { return null; } };
const has = id => { try { return !!(G && G.p && G.p.techs && G.p.techs.includes(id)); } catch (e) { return false; } };
const gateOk = id => !id || !TECHX(id) || has(id);   // 이 판에 없는 기술은 문턱으로 치지 않음
const stat = k => { try { return typeof eff === 'function' ? eff(k) : ((G.p.st && G.p.st[k]) || 0); } catch (e) { return 0; } };
const isEng = () => { try { return G.p.prof === 'eng'; } catch (e) { return false; } };
/* 연구했거나 직업 퀘스트로 도설 초안을 받은 물건(10-2: 설계도만, 기술 해금 아님) */
const known = id => has(id) || !!(G && G.p && G.p.bp1211 && G.p.bp1211.qd && G.p.bp1211.qd[id]);
const isOwner = () => { try { if (window.WS1210 && typeof WS1210.isOwner === 'function' && WS1210.isOwner()) return true; return G.p.prof === 'lender'; } catch (e) { return false; } };
const city = () => { try { return G.cities[G.p.city]; } catch (e) { return null; } };
const ymNow = () => G.y * 12 + (G.m - 1);
const ymTxt = ym => L('bp_ym', { y: Math.floor(ym / 12), m: (ym % 12) + 1 });
const isFactory = t => { try { return typeof FACTORY_ONLY !== 'undefined' && FACTORY_ONLY.has(t.prod.n); } catch (e) { return false; } };
const news = t => { try { G.news && G.news.push(t); } catch (e) { } };
const toastT = t => { try { typeof toast === 'function' && toast(t, 3600); } catch (e) { } };
const doRefresh = () => { try { typeof refresh === 'function' && refresh(); } catch (e) { } };
function eraStep() { let m = 1; try { for (const id of G.p.techs || []) { const t = TECHX(id); if (t && (t.t | 0) > m) m = t.t | 0; } } catch (e) { } return Math.min(8, m); }
function chapters() { try { return Math.floor(((G.lq1209 && G.lq1209.jq && G.lq1209.jq.eng) | 0) / 11); } catch (e) { return 0; } }
function hashStr(s) { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
function rng(seed) { let x = hashStr(seed) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return (x >>> 0) / 4294967296; }; }
const GR = () => { try { return TUNE.grad.on && window.GRAD1211 ? window.GRAD1211 : null; } catch (e) { return null; } };
const gradN = () => { try { const g = GR(); return g && G.p.prof === 'eng' ? (g.S().list || []).length : 0; } catch (e) { return 0; } };
const gSpeed = () => { try { const g = GR(); return g ? Math.max(1, g.mul('speed', 'eng')) : 1; } catch (e) { return 1; } };
const gAdd = () => { try { const g = GR(); return g ? g.add('research', 'eng') : 0; } catch (e) { return 0; } };
const gSafe = () => { try { const g = GR(); return g ? clamp(g.mul('safe', 'eng'), 0.4, 1) : 1; } catch (e) { return 1; } };
const gWork = d => { try { const g = GR(); g && g.work && g.work('eng', d); } catch (e) { } };

/* ---------- 저장 ---------- */
function st() {
  const p = G.p; let b = p.bp1211; if (!b || typeof b !== 'object') b = p.bp1211 = {};
  if (!b.v) b.v = 1;
  const A = k => { if (!Array.isArray(b[k])) b[k] = []; };
  const O = (k, d) => { if (!b[k] || typeof b[k] !== 'object' || Array.isArray(b[k])) b[k] = d; };
  A('book'); O('lic', {}); O('matLv', {}); O('npc', {}); A('ct'); O('acc', {}); A('led'); O('sum', {}); O('rev', {}); O('jobx', {}); O('pq', {}); O('qd', {}); O('tut', {}); O('pqg', {});
  for (const k of Object.keys(DATA.mats)) if (!(b.matLv[k] >= 0)) b.matLv[k] = 0;
  if (!(b.lastSet >= 0)) b.lastSet = 0; if (!(b.frac >= 0)) b.frac = 0; if (!(b.seq >= 0)) b.seq = 0;
  O('entry', {}); for (const k of ['tech', 'exam', 'sch', 'pass', 'tries', 'next', 'open']) if (!(b.entry[k] >= 0)) b.entry[k] = 0;
  O('rs', {}); const r = b.rs; if (r.cur === undefined) r.cur = null;
  if (!r.proc || typeof r.proc !== 'object') r.proc = {}; for (const k of Object.keys(DATA.benches)) if (!(r.proc[k] >= 0)) r.proc[k] = 0;
  for (const k of ['tries', 'after', 'spent']) if (!r[k] || typeof r[k] !== 'object' || Array.isArray(r[k])) r[k] = {};
  if (!Array.isArray(r.log)) r.log = [];
  O('grad', { draw: [], rs: [] });
  return b;
}
window.BP1211_DEFAULT = () => ({ v: 1, book: [], lic: {}, matLv: { iron: 0, wood: 0, clay: 0, fiber: 0, hide: 0, rubber: 0 }, npc: {}, ct: [], acc: {}, led: [], sum: {}, lastSet: 0, frac: 0, seq: 0,
  entry: { tech: 0, exam: 0, sch: 0, pass: 0, tries: 0, next: 0, open: 0 }, rs: { cur: null, proc: { carp: 0, smith: 0, kiln: 0, loom: 0, pot: 0, asm: 0 }, tries: {}, after: {}, log: [], spent: {} }, grad: { draw: [], rs: [] }, rev: {}, jobx: {}, pq: {}, qd: {}, tut: {}, pqg: {} });

/* ---------- 분류·부품 ---------- */
function catOf(t) {
  try { if (window.WS1210 && typeof WS1210.catOf === 'function') return WS1210.catOf(t); } catch (e) { }
  const s = (t.prod ? t.prod.n : '') + ' ' + t.id;   // 설계3 catOf 와 같은 규칙(조립 공방이 없을 때만)
  if (/약과|냉면|라면/.test(s)) return 'tool';
  if (/수레|마차|자전거|오토바이|자동차|트럭|기차|철도|cart|train|bike|truck|motorbike/.test(s)) return 'ride';
  if (/화약|진천뢰|gunpowder/.test(s)) return 'arms';
  if (/비누|염|주정|약|소독|잿물|비료|성냥|페니실린|백신|soap|salt|match|compost|fertil|vaccin|penic|distill/.test(s)) return 'chem';
  if (/옷|면포|무명|직물|직조|비단|모직|명주|재봉|cloth|cotton|loom/.test(s)) return 'cloth';
  if (/자기|도자|유리|그릇|세공|장신구|jewel|glass/.test(s)) return 'pot';
  if (/총|포|칼|검|창|갑옷|무기|소총|화약|gun|rifle|mg|gunpowder/.test(s)) return 'arms';
  if (/쟁기|호미|농기구|물레방아|양수|송아지|가축|well|waterwheel|breed/.test(s)) return 'farm';
  return 'tool';
}
function infoOf(t) {
  const b = DATA.byTech[t.id]; if (b) return { cat: 'mach', sub: b.sub, form: b.form || null };
  const cat = DATA.cats[catOf(t)] ? catOf(t) : 'tool';
  return { cat, sub: null, form: cat === 'arms' ? (/총|포|화약|gun|rifle|mg|cannon|musket|pistol|진천뢰/i.test(t.prod.n + ' ' + t.id) ? 'gun' : 'blade') : null };
}
const defOf = info => info.cat === 'mach' ? DATA.mach[info.sub] : DATA.cats[info.cat];
const ckey = info => info.sub || info.cat;
const partsOf = info => defOf(info).parts.filter(p => !p.form || p.form === info.form);
const pName = (p, info) => NMK('bp_k_' + ckey(info) + '_' + p.k, p.n);
const opName = o => NMK('bp_op_' + o, (DATA.ops[o] || {}).n || o);
const bName = b => NMK('bp_b_' + b, DATA.benches[b].n);
const mcName = (b, i) => NMK('bp_mc_' + b + '_' + i, DATA.benches[b].mach[i][0]);
const mName = (line, Lv) => NMK('bp_m_' + line + '_' + Lv, DATA.mats[line].lv[Lv]);
const lineName = line => NMK('bp_ln_' + line, DATA.mats[line].n);
const catName = info => info.cat === 'mach' ? NMK('bp_sub_' + info.sub, DATA.mach[info.sub].n) : NMK('bp_cat_' + info.cat, DATA.cats[info.cat].n);
const wName = id => NMK('bp_w_' + id, DATA.wheel[id].n);
const colName = c => NMK('bp_c_' + c.id, c.n), decoName = d => NMK('bp_d_' + d.id, d.n);
const GRN = g => L('bp_gr' + g);
const gradeOf = q => q >= 80 ? 2 : q >= 50 ? 1 : 0;
const np = s => String(s == null ? '' : s).replace(/\s*[(（]([^()（）]*)[)）]/g, ' · $1');   // 바깥 이름의 괄호 → 가운뎃점(괄호 도움말 모듈이 작은 ? 를 만들지 않게)
const rawName = id => { const t = TECHX(id); return t && t.prod ? t.prod.n : id; };
const prodName = id => np(rawName(id));

function machMax(b) { const M = DATA.benches[b].mach; let m = 0; for (let i = 1; i < M.length; i++) if (gateOk(M[i][1]) && (M[i][1] ? has(M[i][1]) : true)) m = i; return m; }
function opBest(o) { const O = DATA.ops[o]; if (!O) return -1; if (O.needTech && !has(O.needTech)) return -1; const mx = machMax(O.b); if (O.minTier && mx < O.minTier) return -1; return mx; }
function matAllow(line) { const b = st(); if (isEng()) return b.matLv[line] | 0; return 0; }   // M2: 공학자는 연구한 단계까지, 초안 자격(R2)은 0단계만
const wheelOk = id => { const w = DATA.wheel[id]; return !!w && (!w.gate || has(w.gate)); };
function wheelList() { return Object.keys(DATA.wheel).filter(id => id === 'solid' || wheelOk(id)); }
function defWheel() { return has('industry') ? 'tire' : has('furnace') ? 'iron' : has('road') ? 'spoke' : 'solid'; }

/* ---------- 도설 설정·계산 (설계서 1-7) ---------- */
function newCfg(t) {
  const info = infoOf(t), c = { t: t.id, info, parts: {}, wheel: info.cat === 'ride' ? defWheel() : null, color: 'plain', deco: 'none', sample: !known(t.id) };
  for (const p of partsOf(info)) {
    const cr = info.form === 'small' && p.cntSmall ? p.cntSmall : p.cnt;
    c.parts[p.k] = { on: p.req ? 1 : 0, cnt: cr ? cr[0] : 1, lv: (p.m || []).map(line => Math.min(1, matAllow(line))), op: p.ops.map(opBest), to: 0 };
  }
  autoLink(c); return c;
}
function cntRange(c, p) { return c.info.form === 'small' && p.cntSmall ? p.cntSmall : p.cnt; }
function active(c, p) { if (p.when) return !!c.wheel && p.when.includes(c.wheel); if (p.minT && eraStep() < p.minT) return false; return !!(p.req || (c.parts[p.k] && c.parts[p.k].on)); }
const acts = c => partsOf(c.info).filter(p => active(c, p));
function nodes(c) {
  const d = defOf(c.info), n = d.asm.length, out = []; let prev = -1;
  for (let i = 0; i < n; i++) {
    const ins = acts(c).filter(p => c.parts[p.k].to === i);
    const cnt = ins.length + (ins.length && prev >= 0 ? 1 : 0);
    out.push({ i, parts: ins, prev: ins.length ? prev : -1, count: cnt });
    if (ins.length) prev = i;
  }
  const live = out.filter(x => x.parts.length); if (live.length) live[live.length - 1].fin = 1;
  return out;
}
const nodeName = (c, i) => { const ns = nodes(c); return ns[i] && ns[i].fin ? L('bp_final') : L('bp_asm', { a: L('bp_asmL').split(',')[i] || String(i + 1) }); };
function autoLink(c) {
  const d = defOf(c.info), n = d.asm.length, mx = TUNE.make.asmMaxIn;
  for (const p of acts(c)) { const g = d.asm.findIndex(x => x.includes(p.k)); c.parts[p.k].to = g < 0 ? n - 1 : g; }
  for (let guard = 0; guard < 30; guard++) {
    const ns = nodes(c), live = ns.filter(x => x.parts.length);
    const over = live.find(x => x.count > mx);
    if (over) { const room = live.find(x => x.i !== over.i && x.count < mx); if (!room) break; c.parts[over.parts[over.parts.length - 1].k].to = room.i; continue; }
    const single = live.find(x => !x.fin && x.count < 2);   // 들어오는 것이 하나뿐인 조립대는 다음 조립대로 합침
    if (single && live.length > 1) { const nx = live.find(x => x.i > single.i); if (nx && nx.count < mx) { for (const p of single.parts) c.parts[p.k].to = nx.i; continue; } }
    break;
  }
}
function procP(b) { try { return st().rs.proc[b] | 0; } catch (e) { return 0; } }
function opMul(p, pc) {
  const C = TUNE.calc; let m = 1;
  pc.op.forEach(t => { if (t >= 0) m *= 1 + C.opStep * t; });
  m = Math.min(C.opCap, m);
  pc.op.forEach(t => { if (t < 0) m *= C.lowMach; });
  const P = Math.max(0, ...p.ops.map(o => procP((DATA.ops[o] || {}).b)));
  return m * (1 + Math.min(TUNE.proc.opCap, TUNE.proc.opPer * P));
}
function calc(c, mini) {
  const t = TECHX(c.t), C = TUNE.calc, M = TUNE.mat, d = defOf(c.info), a = acts(c);
  const val = { dur: 0, use: 0, bea: 0 }, den = { dur: 0, use: 0, bea: 0 }; let Ls = 0, Ln = 0, costSum = 0; const used = new Set();
  for (const p of a) {
    const pc = c.parts[p.k], cnt = p.cnt ? pc.cnt : 1, w = p.w || { dur: 1, use: 1, bea: 1 };
    const lvs = pc.lv.length ? pc.lv : [0];
    const pv = lvs.reduce((s, x) => s + C.gq[x], 0) / lvs.length * opMul(p, pc);
    for (const x in val) { val[x] += w[x] * pv * cnt; den[x] += w[x] * cnt; }
    pc.lv.forEach((x, i) => { Ls += x; Ln++; used.add(p.m[i]); });
    const avgLp = lvs.reduce((s, x) => s + x, 0) / lvs.length;
    const b0 = (DATA.ops[p.ops[0]] || {}).b, disc = Math.min(TUNE.proc.costCap, TUNE.proc.costPer * procP(b0));
    costSum += p.cost * C.gc[Math.min(Math.round(avgLp), 2)] * (1 + M.costLv * avgLp) * cnt * (1 - disc);
  }
  for (const x in val) val[x] = den[x] ? val[x] / den[x] * 100 : 0;
  const col = DATA.colors.find(x => x.id === c.color) || DATA.colors[0], dec = DATA.decos.find(x => x.id === c.deco) || DATA.decos[0];
  if (c.info.cat === 'ride' && c.wheel) val.dur += (DATA.wheel[c.wheel] || {}).dur || 0;
  val.bea = Math.min(100, val.bea + (col.bea || 0) + (dec.bea || 0));
  const cw = d.w, S = (cw.dur * val.dur + cw.use * val.use + cw.bea * val.bea) / 100;
  const avgL = Ln ? Ls / Ln : 0;
  let aft = 0; if (used.size) { let s = 0; for (const ln of used) s += st().rs.after[ln] | 0; aft = s / used.size; }
  const matCost = Math.round(((t && t.prod && t.prod.cost) || 30) * costSum * (1 + dec.c));
  const vmRaw = (1 + M.priceLv * avgL) * (1 + col.v + dec.v), vm = Math.min(M.capMul, vmRaw);
  const qRaw = clamp(Math.round(C.sK * S + stat('int') / C.intDiv + M.qPerLv * avgL + (mini || 0) + aft), 10, 100);
  const capQ = !isEng() ? TUNE.entry.r2QCap : c.sample ? TUNE.make.sampleQCap : 100, q = Math.min(qRaw, capQ);
  const tt = (t && t.t) || 1, days0 = (1 + Math.ceil(tt / 2) + Math.floor(a.length / 5)) * (c.sample ? TUNE.make.sampleDaysMul : 1), days = Math.max(1, Math.ceil(days0 / gSpeed()));
  const MK = TUNE.make, engF = t && Array.isArray(t.f) && t.f.includes('eng');
  const rate = clamp(Math.round(MK.okBase + stat('int') / MK.okIntDiv + chapters() * MK.okChap + (engF ? MK.okEng : 0) - tt * MK.okTier - (c.sample ? MK.sampleOkPen : 0)), 10, 95);
  const fee = Math.round(MK.drawPerTier * tt + matCost);
  let smp = 0; if (c.sample) { const have = (G.p.prods && G.p.prods[t.prod.n]) || 0; smp = have > 0 ? 0 : Math.round((t.prod.price || 50) * MK.sampleBuyMul); }
  return { val, S, avgL, matCost, vm, vmRaw, q, qRaw, capped: qRaw > q, capQ, days, rate, fee, smp, aft };
}
function checks(c) {
  const ns = nodes(c), live = ns.filter(x => x.parts.length), mx = TUNE.make.asmMaxIn, a = acts(c);
  const req = partsOf(c.info).filter(p => p.req && !p.when && (!p.minT || eraStep() >= p.minT)).every(p => active(c, p));
  const cnt = a.every(p => { const r = cntRange(c, p); return !r || (c.parts[p.k].cnt >= r[0] && c.parts[p.k].cnt <= r[1]); });
  const lvOk = a.every(p => c.parts[p.k].lv.every((x, i) => x <= matAllow(p.m[i])));
  const opsOk = a.every(p => p.ops.length >= 1 && p.ops.length <= TUNE.make.opsPerPart);
  const sum = a.length + live.length;
  const nodeOk = live.length >= 1 && live.every(x => x.count <= mx && (x.count >= 2 || a.length === 1 || (x.fin && live.length === 1))) && sum <= TUNE.make.maxNodes;
  return [{ id: 2, ok: req && cnt }, { id: 3, ok: lvOk }, { id: 4, ok: opsOk }, { id: 5, ok: nodeOk }];
}
const checksOk = c => checks(c).every(x => x.ok);
function weakest(c) { let w = null, wv = 9; for (const p of acts(c)) { const pc = c.parts[p.k], lvs = pc.lv.length ? pc.lv : [0]; const v = lvs.reduce((s, x) => s + TUNE.calc.gq[x], 0) / lvs.length * opMul(p, pc); if (v < wv) { wv = v; w = p; } } return w; }
function toBp(c, k, nm) {
  const b = st(), ns = nodes(c), live = ns.filter(x => x.parts.length), asmT = machMax('asm');
  const pt = acts(c).map(p => { const pc = c.parts[p.k]; return [p.k, pc.lv[0] != null ? pc.lv[0] : 0, p.cnt ? pc.cnt : 1, p.ops.map((o, i) => o + '@' + pc.op[i]), 'a' + (pc.to + 1), pc.lv[1] != null ? pc.lv[1] : null]; });
  const as = live.map((x, j) => ['a' + (x.i + 1), 'asm@' + asmT, live[j + 1] ? 'a' + (live[j + 1].i + 1) : null]);
  b.seq++;
  return { id: 'bp_' + c.t + '_' + b.seq, t: c.t, nm, cat: c.info.cat, sub: c.info.sub, form: c.info.form, q: k.q, gr: gradeOf(k.q), wheel: c.wheel, color: c.color, deco: c.deco, from: null, y: G.y, m: G.m, sold: 0, excl: null,
    smp: c.sample ? 1 : 0, r2: isEng() ? 0 : 1, vm: Math.round(k.vm * 1000) / 1000, pt, as, sim: { dur: Math.round(k.val.dur), use: Math.round(k.val.use), bea: Math.round(k.val.bea), cost: k.matCost, days: k.days, mini: k.mini || 0 } };
}
/* 다른 모듈(작품 나누기 share1211)이 부르는 계산: 저장 꼴 도설 한 장 → {q,dur,use,bea,cost} */
function calcBp(bp, intel) {
  try {
    const t = TECHX(bp.t); if (!t) return null;
    const c = newCfg(t); c.wheel = bp.wheel || c.wheel; c.color = bp.color || 'plain'; c.deco = bp.deco || 'none'; c.sample = !!bp.smp;
    for (const k in c.parts) c.parts[k].on = 0;
    for (const r of bp.pt || []) { const pc = c.parts[r[0]]; if (!pc) continue; pc.on = 1; pc.cnt = r[2] || 1; pc.lv = pc.lv.map((x, i) => i === 0 ? (r[1] | 0) : (r[5] != null ? r[5] | 0 : x)); pc.op = (r[3] || []).map(s => +(String(s).split('@')[1]) | 0); pc.to = Math.max(0, (+(String(r[4]).slice(1)) || 1) - 1); }
    const k = calc(c, bp.sim ? bp.sim.mini : 0);
    return { q: k.q, dur: Math.round(k.val.dur), use: Math.round(k.val.use), bea: Math.round(k.val.bea), cost: k.matCost };
  } catch (e) { return null; }
}

/* ---------- 몫·낡음·정산 (7절) ---------- */
function wear(a) {
  const U = TUNE.use; if (a <= U.wearFlatY) return 1;
  if (a <= U.wearYears) return 1 - (1 - U.wearAt30) * (a - U.wearFlatY) / (U.wearYears - U.wearFlatY);
  const w = U.wearAt30 * Math.pow(U.wearAfter, a - U.wearYears); return w < U.wearEnd ? 0 : w;
}
function sharePct(gr, o) { const H = TUNE.share; let p = H.pct[gr] || H.pct[0]; if (o && o.excl) p += H.excl; if (o && o.hag) p += H.haggle; return Math.round(clamp(p, H.min, H.max) * 1000) / 1000; }
const CATS8 = ['ride', 'tool', 'farm', 'arms', 'pot', 'chem', 'cloth', 'mach'];
function wishOf(c) {
  try { if (window.WSCLI1210 && typeof WSCLI1210.wish === 'function') { const w = WSCLI1210.wish(c); const k = w && (w.cat || w); if (typeof k === 'string' && CATS8.includes(k)) return k; } } catch (e) { }
  return CATS8[hashStr((c && c.id) + ':' + ymNow()) % CATS8.length];
}
function estUnits(t, co, c) { const H = TUNE.share; let k = 3; try { k = typeof craftK === 'function' ? craftK(t, 4) : 3; } catch (e) { } const dm = c && infoOf(t).cat === wishOf(c) ? H.wishMul : 1; return Math.max(1, Math.round(k * H.npcDays * dm * (co ? H.coMul : 1))); }
function estPrice(t, c, vm) { const sz = (c && c.size) || 2; return Math.round((t.prod.price || 50) * (0.75 + sz * 0.1) * (vm || 1)); }
const activeCt = () => st().ct.filter(x => !x.end);
function ctAge(ct, ym) { return Math.max(0, ((ym == null ? ymNow() : ym) - ct.ym) / 12); }
function settleMonth() {
  const b = st(), p = G.p, ended = ymNow() - 1;
  if (b.lastSet && ended <= b.lastSet) return null;
  const rows = []; let inA = 0, outA = 0;
  for (const ct of b.ct) {
    if (ct.end || ct.ym > ended) continue;
    const w = wear(ctAge(ct, ended));
    if (w <= 0) { ct.end = ended; ct.why = 'worn'; news('!' + L('bp_ct_worn', { n: prodName(ct.t), w: ct.wn })); continue; }
    ct.old = w < 1 ? 1 : 0;
    let rev = 0, n = 0, est = 0;
    if (ct.dir === 'out') {
      const t = TECHX(ct.t), c = G.cities[ct.cid]; if (!t) continue;
      const frac = ct.ym === ended ? clamp((31 - (ct.dd || 1)) / 30, 0, 1) : 1;
      n = Math.round(estUnits(t, ct.co, c) * frac); rev = n * estPrice(t, c, ct.vm); est = 1;
    } else { const a = b.acc[ct.id] || { n: 0, rev: 0 }; n = a.n | 0; rev = Math.round(a.rev || 0); }
    let pay = Math.round(rev * ct.pct * w); if (pay < TUNE.share.minPay) pay = 0;
    if (ct.dir === 'out') { p.money += pay; inA += pay; }
    else {
      const due = pay + (ct.owe || 0), can = Math.min(due, Math.max(0, Math.floor(p.money)));
      p.money -= can; outA += can; ct.owe = due - can; ct.oweN = ct.owe > 0 ? (ct.oweN | 0) + 1 : 0;
      if (ct.owe > 0) news('!' + L('bp_owe', { v: fm(ct.owe), n: prodName(ct.t) }));
      if (ct.oweN >= TUNE.share.oweMonths) { ct.end = ended; ct.why = 'owe'; delete b.lic[ct.t]; news('!' + L('bp_ct_owe_end', { n: prodName(ct.t) })); }
    }
    rows.push([ct.id, n, rev, ct.pct, Math.round(w * 100) / 100, pay, est]);
  }
  for (const k in b.npc) if (b.npc[k].fav < 0) b.npc[k].fav = Math.min(0, b.npc[k].fav + 5);   // 흥정으로 상한 마음은 달마다 풀림
  b.acc = {}; b.lastSet = ended;
  if (rows.length) {
    const net = inA - outA;
    b.led.push({ type: 'bp', dir: net >= 0 ? 'in' : 'out', amt: Math.abs(net), y: Math.floor(ended / 12), m: ended % 12 + 1, ym: ended, inA, outA, rows });
    settleNews(inA, rows.filter(r => r[5] > 0 && b.ct.find(c => c.id === r[0] && c.dir === 'out')).length, outA);
  }
  /* 24달 넘은 도설 장부 줄은 해마다 합계로 */
  const keep = ended - TUNE.share.keepMonths;
  b.led = b.led.filter(x => { if (x.type !== 'bp' || !(x.ym < keep)) return true; b.sum[x.y] = (b.sum[x.y] || 0) + (x.inA || 0) - (x.outA || 0); return false; });
  return { inA, outA, rows };
}
/* 정산 알림: 한 번의 소식 묶음(여러 달을 한꺼번에 넘겨도) 안에서는 「도설 몫 1,872냥 · 3건」 한 줄로 합친다.
   괄호는 parenq1209 가 ? 단추로 바꾸므로 「(3건)」 대신 「 · 3건」. 다시 보는 곳 안내는 게임 달 알림 끝 ⓘ 줄(toast 감싸개). */
let SETL = null;
function settleNews(inA, n, outA) {
  const ns = G && G.news; if (!ns) return;
  if (SETL && SETL.arr === ns) { const i = ns.indexOf(SETL.line); if (i >= 0) { ns.splice(i, 1); inA += SETL.inA; n += SETL.n; outA += SETL.outA; } }
  const parts = [];
  if (inA > 0) parts.push(L('bp_settle', { v: fm(inA), n }));
  if (outA > 0) parts.push(L('bp_settle_out', { v: fm(outA) }));
  if (!parts.length) { SETL = null; return; }
  const line = parts.join(' · '); ns.push(line); SETL = { arr: ns, line, inA, n, outA };
}
/* 게임 달 알림(flushNews)의 「  (개인정보 › 결산 보고에서 다시 볼 수 있다)」 꼬리를 끝 줄 「ⓘ …」 로 */
const TIP_RE = /\s{2}[(（]([^()（）]*›[^()（）]*)[)）]\s*$/;
function tipToast(t) { if (typeof t !== 'string') return t; const m = t.match(TIP_RE); return m ? t.slice(0, m.index) + '\nⓘ ' + m[1].trim() : t; }
function accNow() {   // 이번 달 쌓는 중(장부 화면)
  const b = st(), ym = ymNow(); const out = [];
  for (const ct of activeCt()) {
    let n, rev, est = 0;
    if (ct.dir === 'out') { const t = TECHX(ct.t), c = G.cities[ct.cid]; if (!t) continue; const frac = ct.ym === ym ? clamp((31 - (ct.dd || 1)) / 30, 0, 1) : 1; n = Math.round(estUnits(t, ct.co, c) * frac); rev = n * estPrice(t, c, ct.vm); est = 1; }
    else { const a = b.acc[ct.id] || { n: 0, rev: 0 }; n = a.n | 0; rev = Math.round(a.rev || 0); }
    const w = wear(ctAge(ct)); out.push({ ct, n, rev, w, pay: Math.round(rev * ct.pct * w), est });
  }
  return out;
}
function incomeOf(y) { let s = 0; for (const x of st().led) { if (x.y !== y) continue; if (x.type === 'bp') s += x.inA || 0; else if (x.type === 'job' && x.dir === 'in') s += x.amt || 0; } return s; }
function avgIncome(nm) { const b = st(), now = ymNow(), a = {}; for (const x of b.led) { const ym = x.ym != null ? x.ym : x.y * 12 + x.m - 1; if (ym < now - nm) continue; const v = x.type === 'bp' ? (x.inA || 0) : (x.type === 'job' && x.dir === 'in' ? x.amt || 0 : 0); a[ym] = (a[ym] || 0) + v; } let s = 0; for (const k in a) s += a[k]; return s / nm; }

/* ---------- 산 뒤 효과(8절 U3): 해금 + 수율 보너스 ---------- */
function licAdd() { try { const lic = st().lic; return Object.keys(lic).filter(id => { const t = TECHX(id); return t && t.prod && !has(id) && !isFactory(t); }); } catch (e) { return []; } }
function bpBonus(n, t) {
  if (!t || !(n > 0)) return 0; const b = st(), lic = b.lic[t.id];
  if (!lic || lic.q < TUNE.use.draftNoBonus) return 0;
  if ((ymNow() - (lic.y * 12 + lic.m - 1)) / 12 >= TUNE.use.wearYears) return 0;
  const x = Math.floor(n) * lic.q + (b.frac | 0) % TUNE.use.yieldDiv, add = Math.floor(x / TUNE.use.yieldDiv); b.frac = x % TUNE.use.yieldDiv;
  if (add > 0) news(L('bp_bonus', { n: add, p: np(t.prod.n) }));
  return add;
}

/* ---------- 값 배율 장부 pq (5-4, Q10 추천안): 짐은 바탕 이름 그대로, 도설 값 배율은 따로 들고 있다가 팔 때 곱함 ---------- */
function vmFor(t) {
  const b = st(); let vm = 1;
  for (const x of b.book) if (x.t === t.id && x.vm > vm) vm = x.vm;
  const lic = b.lic[t.id]; if (lic && lic.vm > vm) vm = lic.vm;
  return Math.min(TUNE.mat.capMul, vm);
}
function pqAdd(t, n) {
  if (!t || !t.prod || !(n > 0)) return; const vm = vmFor(t); if (vm <= 1.001) return;
  const b = st(), nm = t.prod.n, e = b.pq[nm] || (b.pq[nm] = { n: 0, s: 0 });
  e.n += Math.floor(n); e.s = Math.round((e.s + Math.floor(n) * vm) * 1000) / 1000;
}
function pqSell(c, nm, k) {
  const b = st(), e = b.pq[nm]; if (!e || !(e.n > 0) || !(k > 0)) return 0;
  const stock = (((G.p.prods || {})[nm]) || 0) + k; if (e.n > stock) { e.s = e.s * stock / e.n; e.n = stock; }
  const u = Math.min(k, e.n); if (!(u > 0)) return 0;
  const avg = e.s / e.n, t = (typeof TECHS !== 'undefined' ? TECHS : []).find(x => x && x.prod && x.prod.n === nm); if (!t) return 0;
  const pr = typeof prodPrice === 'function' && c ? prodPrice(c, t) : (t.prod.price || 0);
  const extra = Math.max(0, Math.round(pr * u * (avg - 1)));
  e.n -= u; e.s = Math.max(0, Math.round((e.s - avg * u) * 1000) / 1000); if (e.n <= 0) delete b.pq[nm];
  if (extra > 0) { G.p.money += extra; const ym = ymNow(); b.pqg[ym] = (b.pqg[ym] || 0) + extra; for (const k2 of Object.keys(b.pqg)) if (+k2 < ym - 24) delete b.pqg[k2]; }
  return extra;
}

/* ---------- 직업 퀘스트 잇기(10-2, Q4 추천안): quest_sys1209 finish 끝 한 줄이 부름 ---------- */
const QGIVE = { eg004: 'phys_1_2', eg007: 'furnace', eg011: 'waterwheel', eg016: 'craft_5_2', eg027: 'cart', eg029: 'printing', eg051: 'eng_2_2', eg072: 'eng_4_1', eg076: 'eng_4_0', eg078: 'eng_4_2', eg080: 'steam' };
function questTplId(a) {
  try { const Q = window.__QJ1209 || {}; for (const k of Object.keys(Q)) { if (!/\/eng$/.test(k)) continue; const T = Q[k] && Q[k].templates; if (T && T[a.tpl] && T[a.tpl].id) return T[a.tpl].id; } } catch (e) { }
  return null;
}
function onQuest(a) {
  try {
    if (!a || a.lane !== 'job' || !isEng() || !G || !G.p) return null;
    if (a.res && !(a.rf > 0)) return null;   // 장면 실패(보상 줄어든 것)는 주지 않음
    const id = a.tpl != null ? questTplId(a) : null, tid = id && QGIVE[id]; if (!tid) return null;
    const t = TECHX(tid), b = st(); if (!t || !t.prod || b.qd[tid] || has(tid)) return null;
    b.qd[tid] = { y: G.y, m: G.m, q: id };
    const s = L('bp_qd_got', { n: np(t.prod.n) }); news(s); toastT(s); return tid;
  } catch (e) { console.error('[bp1211] quest', e); return null; }
}

/* ---------- 공방 회사 월 표 「도설 값」 칸(Q3 추천안): gongbang_owner1210 표에 칸만 덧붙임(그 파일은 안 고침) ---------- */
function coRowMark(before, outA) {
  try { const c = G.p.wsCo; if (!c || !Array.isArray(c.months) || !c.months.length) return; const row = c.months[c.months.length - 1]; if (row !== before) row.bp = Math.round(outA || 0); } catch (e) { }
}
function coTable(ov) {
  try {
    if (!ov || ov.__bp1211) return; const c = G && G.p && G.p.wsCo; if (!c) return;
    const tb = [...ov.querySelectorAll('table')].find(x => x.querySelectorAll('tr:first-child th').length === 6); if (!tb) return;
    ov.__bp1211 = 1; const rows = [...tb.querySelectorAll('tr')], data = (c.months || []).slice(-6).reverse();
    const th = document.createElement('th'); th.textContent = L('bp_co_col'); rows[0].appendChild(th);
    rows.slice(1).forEach((tr, i) => { const one = tr.querySelector('td[colspan]'); if (one) { one.colSpan = 7; return; } const td = document.createElement('td'); const v = data[i] && data[i].bp; td.textContent = v > 0 ? '−' + fm(v) : '0'; if (v > 0) td.style.color = '#a33'; tr.appendChild(td); });
    const note = document.createElement('p'); note.style.cssText = 'font-size:15px;color:#5a4a2a;margin:4px 0'; note.textContent = 'ⓘ ' + L('bp_co_col_why'); tb.after(note);
  } catch (e) { }
}

/* ---------- 소재 연구·가공 연구 (6절) ---------- */
const eraMul = () => 1 + TUNE.mat.eraK * (eraStep() - 1);
function rawTxt(raw) { return raw.length ? raw.map(([k, v]) => L('bp_raw', { k: NMK('bp_rw_' + k, k), v })).join(' + ') : L('bp_raw_none'); }
function rawPairs(arr) { const o = []; for (let i = 0; i + 1 < (arr || []).length; i += 2) o.push([arr[i], arr[i + 1]]); return o; }
const haveRaw = k => { try { return typeof matHave === 'function' ? matHave(k) : (((G.p.mats || {})[k] || 0) + ((G.p.goods || {})[k] || 0)); } catch (e) { return 0; } };
function takeRaw(k, v) { try { if (typeof matTake === 'function') return matTake(k, v); } catch (e) { } const p = G.p; let left = v; for (const box of [p.mats || (p.mats = {}), p.goods || (p.goods = {})]) { const a = Math.min(left, box[k] || 0); box[k] = (box[k] || 0) - a; left -= a; } }
function matNext(line) {
  const M = DATA.mats[line], b = st(), Lv = b.matLv[line] | 0, top = M.lv.length - 1, MT = TUNE.mat;
  const after = Lv >= top, aN = b.rs.after[line] | 0;
  if (after && (!MT.afterMax.on || aN >= MT.afterMax.cap)) return { line, max: 1, Lv };
  const L0 = after ? top - 1 : Lv, to = after ? top : Lv + 1;
  let cost = Math.round(M.base * Math.pow(MT.costK, L0) * eraMul() * (after ? Math.pow(MT.afterMax.mul, aN + 1) : 1));
  cost = Math.max(cost, Math.round(avgIncome(MT.floorMonths) * MT.incomeFloor * (L0 + 1)));
  const raw = rawPairs(M.raw[L0]), gate = after ? null : M.gate[to];
  const tries = b.rs.tries[line + ':' + to] | 0;
  const pct = clamp(Math.round(MT.pBase - MT.pStep * L0 + stat('int') / MT.intDiv + Math.min(MT.failLearnMax, MT.failLearn * tries) + TUNE.proc.matPBonus * procP(M.bench) + gAdd()), MT.pMin, MT.pMax);
  const days = Math.max(1, Math.ceil(MT.days * (L0 + 1) / gSpeed()));
  return { kind: after ? 'after' : 'mat', line, Lv, to, after, aN, cost, raw, gate, lock: !!(gate && !gateOk(gate)), pct, days, crit: M.crit && to >= 2 };
}
function procNext(bn) {
  const P = procP(bn), PT = TUNE.proc; if (P >= PT.max) return { bench: bn, max: 1, P };
  const line = DATA.benches[bn].line, base = line ? (rawPairs(DATA.mats[line].raw[0])[0] || [])[0] : null;
  const raw = base ? [[base, PT.rawBase * Math.pow(2, P)]] : [];
  const pct = clamp(Math.round(PT.pBase - PT.pStep * P + stat('int') / TUNE.mat.intDiv + gAdd()), PT.pMin, PT.pMax);
  return { kind: 'proc', bench: bn, P, to: P + 1, cost: Math.round(PT.base * Math.pow(PT.k, P) * eraMul()), raw, pct, days: Math.max(1, Math.ceil(PT.days * (P + 1) / gSpeed())), crit: false };
}
const procNm = P => L('bp_pr' + clamp(P, 0, 5));
function resLabel(n) { return n.kind === 'proc' ? L('bp_rs_proc_t', { b: bName(n.bench), a: procNm(n.P), z: procNm(n.to) }) : n.after ? L('bp_rs_after_t', { l: lineName(n.line), a: mName(n.line, n.Lv), n: n.aN + 1 }) : L('bp_rs_mat_t', { l: lineName(n.line), a: mName(n.line, n.Lv), z: mName(n.line, n.to) }); }
async function runRes(n) {
  const b = st(), p = G.p, r = b.rs;
  if (!isEng()) return msg(L('bp_only_eng'), 1);
  if (r.cur) return msg(L('bp_rs_busy'), 1);
  if (n.lock) return msg(L('bp_need_tech', { t: (TECHX(n.gate) || {}).n || n.gate }), 1);
  if (p.money < n.cost) return msg(L('bp_no_money', { v: fm(n.cost) }), 1);
  const short = n.raw.filter(([k, v]) => haveRaw(k) < v);
  if (short.length) return msg(L('bp_no_raw', { r: rawTxt(short.map(([k, v]) => [k, v - haveRaw(k)])) }), 1);
  if ((p.sta | 0) < TUNE.make.sta) return msg(L('bp_tired'), 1);
  if (!(await confirmBox(L('bp_rs_ask', { t: resLabel(n), v: fm(n.cost), d: n.days, p: n.pct })))) return;
  p.money -= n.cost; for (const [k, v] of n.raw) takeRaw(k, v);
  const key = n.kind === 'proc' ? n.bench : n.line;
  r.cur = { kind: n.kind, line: key, to: n.to, d0: p.days | 0, days: n.days, paid: n.cost, raw: n.raw, pct: n.pct, crit: n.crit ? 1 : 0 };
  await passTime(n.days);
  resolveRes();
}
function resolveRes() {
  const b = st(), r = b.rs, cur = r.cur; if (!cur) return;
  const p = G.p, MT = TUNE.mat, tk = cur.line + ':' + cur.to;
  const R = rng(ymNow() + ':' + tk + ':' + (r.tries[tk] | 0) + ':' + r.log.length), ok = R() * 100 < cur.pct;
  const y = G.y; let lost = 0, repair = 0, crit = 0;
  if (ok) {
    if (cur.kind === 'mat') b.matLv[cur.line] = cur.to; else if (cur.kind === 'after') r.after[cur.line] = (r.after[cur.line] | 0) + 1; else r.proc[cur.line] = cur.to;
    r.tries[tk] = 0; r.spent[y] = (r.spent[y] || 0) + cur.paid;
    const txt = cur.kind === 'mat' ? L('bp_rs_ok_mat', { a: mName(cur.line, cur.to - 1), z: mName(cur.line, cur.to) }) : cur.kind === 'after' ? L('bp_rs_ok_after', { l: lineName(cur.line) }) : L('bp_rs_ok_proc', { b: bName(cur.line), z: procNm(cur.to) });
    news('!' + txt); msg(txt);
  } else {
    lost = Math.round(cur.paid * MT.failLoss * gSafe()); p.money += cur.paid - lost;
    if (cur.crit && R() < MT.critShare) { crit = 1; repair = Math.min(Math.max(0, Math.floor(p.money)), Math.round(cur.paid * MT.critRepair)); p.money -= repair; }
    r.tries[tk] = (r.tries[tk] | 0) + 1; r.spent[y] = (r.spent[y] || 0) + lost + repair;
    const txt = L('bp_rs_fail', { v: fm(lost), r: cur.raw.length ? rawTxt(cur.raw) : '' }) + (crit ? ' ' + L('bp_rs_crit', { v: fm(repair) }) : '');
    news('!' + txt); msg(txt, 1);
  }
  r.log.push({ ym: ymNow(), kind: cur.kind, line: cur.line, to: cur.to, ok: ok ? 1 : 0, cost: cur.paid, lost, crit, rep: repair });
  while (r.log.length > 40) r.log.shift();
  r.cur = null; gWork(cur.days); doRefresh();
}

/* ---------- 공학자 NPC 도설(공방 주인·다른 직업이 받음) ---------- */
function prodPool(range) {
  const seen = new Set(), out = [], e = eraStep() + TUNE.make.eraPlus;
  for (const t of (typeof TECHS !== 'undefined' ? TECHS : [])) {
    if (!t || !t.prod || !t.prod.n || seen.has(t.id)) continue; seen.add(t.id);
    const r = known(t.id); if (!r && (t.t | 0 || 1) > (range || e)) continue;
    out.push(t);
  }
  return out;
}
function offersAt(c) {
  if (!c) return [];
  const R = rng('bpoff:' + c.id + ':' + ymNow()), pool = prodPool().filter(t => !isFactory(t));
  const n = Math.min(5, 3 + ((c.size | 0) >= 4 ? 2 : (c.size | 0) >= 3 ? 1 : 0)), out = [], used = new Set();
  /* 해금(연구 안 한 것) 먼저 — 공방 주인만 수율 보너스(연구한 것)도 절반까지 */
  const un = pool.filter(t => !has(t.id)), re = pool.filter(t => has(t.id)), nB = isOwner() ? Math.floor(n / 2) : 0;
  const take = (arr, k, kind) => { for (let i = 0; i < 40 && k > 0 && arr.length; i++) { const t = arr[Math.floor(R() * arr.length)]; if (used.has(t.id)) continue; used.add(t.id); k--; const q = 45 + Math.floor(R() * 44); out.push({ id: 'npc_' + c.id + '_' + t.id + '_' + ymNow(), t: t.id, q, gr: gradeOf(q), kind }); } };
  take(un, n - nB, 'unlock'); if (isOwner()) take(re, n - out.length, 'bonus');
  return out;
}
function inPct(o) { const H = TUNE.share; let p = sharePct(o.gr); if (o.kind === 'bonus') p *= H.bonusKindMul; if (!isOwner()) p *= H.otherJobMul; return Math.min(H.max, Math.round(p * 1000) / 1000); }
function offerBlock(o) { const b = st(); if (b.lic[o.t]) return L('bp_off_have'); if (o.kind === 'bonus' && !isOwner()) return L('bp_off_unlock_only'); if (activeCt().length >= TUNE.share.maxCt) return L('bp_ct_full'); return ''; }
async function takeOffer(o) {
  const why = offerBlock(o); if (why) return msg(why, 1);
  const c = city(), b = st(), p = G.p, pct = inPct(o);
  if (!(await confirmBox(L('bp_off_ask', { n: prodName(o.t), g: GRN(o.gr), p: pctTxt(pct), k: L(o.kind === 'unlock' ? 'bp_kind_unlock' : 'bp_kind_bonus') })))) return;
  b.lic[o.t] = { bp: o.id, q: o.q, kind: o.kind, from: 'eng:' + c.id, y: G.y, m: G.m };
  b.seq++;
  b.ct.push({ id: 'ct_' + b.seq, bp: o.id, t: o.t, who: 'eng:' + c.id, wn: L('bp_npc_eng', { c: c.name }), cid: c.id, dir: 'in', pct, kind: o.kind, excl: 0, y: G.y, m: G.m, ym: ymNow(), dd: G.d | 0, base: (p.prods && p.prods[rawName(o.t)]) || 0, old: 0, owe: 0, end: null, q: o.q });
  const t = TECHX(o.t); msg(L(o.kind === 'unlock' ? 'bp_unlock' : 'bp_bonus_got', { n: np(t.prod.n), p: pctTxt(pct) }));
  news(L('bp_off_got', { n: np(t.prod.n), w: c.name })); doRefresh();
}

/* ---------- 넘기기(공학자 → 마을 공방·도가) ---------- */
function targetsAt(c, bp) {
  if (!c) return []; const H = TUNE.share, out = [], t = TECHX(bp.t), fac = t && isFactory(t);
  if ((c.size | 0) >= H.villSize) out.push({ who: 'npc:' + c.id, wn: L('bp_npc_ws', { c: c.name }), co: 0, ok: !fac, why: fac ? L('bp_factory_only') : '' });
  if ((c.size | 0) >= H.coSize) { const s5 = (c.size | 0) >= H.co5Size; out.push({ who: 'co:' + c.id, wn: L('bp_npc_co', { c: c.name }), co: 1, ok: !fac || s5, why: fac && !s5 ? L('bp_factory_only') : '' }); }
  for (const x of out) {
    const dup = st().ct.some(ct => !ct.end && ct.bp === bp.id && ct.who === x.who);
    if (dup) { x.ok = false; x.why = L('bp_dup_ct'); }
    if (bp.excl && bp.excl !== x.who) { x.ok = false; x.why = L('bp_excl_other'); }
  }
  return out;
}
function npcFav(c) { const n = st().npc; const o = n[c.id] || (n[c.id] = { fav: 0, has: [] }); if (!Array.isArray(o.has)) o.has = []; return o; }
async function sellTo(bp, x, opt) {
  const c = city(), b = st(), p = G.p, t = TECHX(bp.t);
  if (!isEng() && !bp.r2) return msg(L('bp_only_eng'), 1);
  if (!x || !x.ok) return msg((x && x.why) || L('bp_pick_target'), 1);
  if (activeCt().length >= TUNE.share.maxCt) return msg(L('bp_ct_full'), 1);
  const nf = npcFav(c); if (nf.fav < 0) return msg(L('bp_npc_cold'), 1);
  let pct = sharePct(bp.gr, { excl: opt.excl && x.co });
  const est = Math.round(estUnits(t, x.co, c) * estPrice(t, c, bp.vm) * pct);
  if (!(await confirmBox(L('bp_sell_ask', { n: bp.nm, w: x.wn, p: pctTxt(pct), v: fm(est) })))) return;
  const wish = infoOf(t).cat === wishOf(c);
  const accept = wish || Math.random() * 100 < clamp(30 + stat('cha') / 2 + bp.q / 3, 15, 95);
  if (!accept) { nf.fav = Math.max(-20, nf.fav - 5); return msg(L('bp_sell_no', { w: x.wn }), 1); }
  let hagTxt = '';
  if (opt.hag) {
    if (Math.random() * 100 < clamp(50 + (stat('cha') + stat('biz')) / 4 - 10, 10, 90)) { pct = sharePct(bp.gr, { excl: opt.excl && x.co, hag: 1 }); hagTxt = ' ' + L('bp_hag_ok'); }
    else { nf.fav += TUNE.share.haggleFav; hagTxt = ' ' + L('bp_hag_no'); }
  }
  b.seq++;
  b.ct.push({ id: 'ct_' + b.seq, bp: bp.id, t: bp.t, who: x.who, wn: x.wn, cid: c.id, co: x.co, dir: 'out', pct, kind: 'unlock', excl: opt.excl && x.co ? 1 : 0, y: G.y, m: G.m, ym: ymNow(), dd: G.d | 0, base: 0, old: 0, owe: 0, end: null, vm: bp.vm, q: bp.q });
  if (opt.excl && x.co) bp.excl = x.who;
  bp.sold = (bp.sold | 0) + 1; if (!nf.has.includes(bp.t)) nf.has.push(bp.t);
  const t2 = L('bp_sold', { w: x.wn, n: bp.nm, p: pctTxt(pct) }) + hagTxt;
  news(t2); msg(t2); doRefresh(); return true;
}

/* ---------- 입문(9절): R2 셈 시험 · R1 실학 루트 ---------- */
/* Q48 실제 키(master 1211: 코드에서 직접 찾음)
   - 실학 기술: TECH id 'edu_3_0' 「실학」 = G.p.techs (haul1209·arch1211 이 같은 id 로 판정)
   - 셈 시험: 이 모듈 E1 합격 G.p.bp1211.entry.pass(=entry.exam). 실학전시(gwageo1207)는 합격 기록 키가 없음(G.p.silhak = 본 해, G.flags.gwPass = 문·무 공통) → 없는 키
   - 학자 3명: science.js sciOf → G.p.sci[고을].scholars(숫자) 합
   - 인연: herobond1207 HeroMod1207.active() 에 'silhak'(실학의 여명) 또는 G.synergy.active · 시대 퀘스트 quest1209 G.qs1209.done.l2 === 'ok'(「실학자들 만나기」, 조선 후기) → 한 번 켜지면 entry.bond 로 남김 */
function silhakCount() {
  const b = st(), e = b.entry; let sch = 0;
  try { const S = G.p.sci || {}; for (const k in S) sch += (S[k] && +S[k].scholars) || 0; } catch (x) { }
  e.tech = has('edu_3_0') ? 1 : 0; e.sch = sch >= 3 ? 1 : 0;
  if (e.pass) e.exam = 1;
  let bond = 0;
  try { const A = window.HeroMod1207 && typeof HeroMod1207.active === 'function' ? HeroMod1207.active() : ((G.synergy && G.synergy.active) || []); if (Array.isArray(A) && A.includes('silhak')) bond = 1; } catch (x) { }
  try { if (G.qs1209 && G.qs1209.done && G.qs1209.done.l2 === 'ok') bond = 1; } catch (x) { }
  if (bond) e.bond = 1;
  bond = e.bond ? 1 : 0;
  return { n: e.tech + (e.exam ? 1 : 0) + e.sch + bond, tech: e.tech, exam: e.exam ? 1 : 0, sch: e.sch, bond, schN: sch };
}
function metaOpen() { try { return typeof metaGet === 'function' && !!metaGet().engOpen; } catch (e) { return false; } }
function checkR1() {
  if (isEng() || metaOpen()) return; const s = silhakCount(); if (s.n < TUNE.entry.need) return;
  try { const m = metaGet(); m.engOpen = 1; localStorage.setItem(typeof META_KEY !== 'undefined' ? META_KEY : 'joseon_meta', JSON.stringify(m)); st().entry.open = 1; news('!' + L('bp_entry_ok')); toastT(L('bp_entry_ok')); } catch (e) { }
}
function mkQs() {
  const R = Math.random, out = [], pick = a => a[Math.floor(R() * a.length)];
  const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const make = (q, right, wrong) => { const ch = sh([right, ...wrong.filter(w => w !== right).slice(0, 2)]); return { q, ch, ans: ch.indexOf(right), pick: null }; };
  const kinds = sh(['scale', 'pulley', 'gear', 'pct', 'calc']);
  for (const k of kinds.slice(0, TUNE.entry.n)) {
    if (k === 'scale') { const d = 2 + Math.floor(R() * 8), s = pick([10, 20, 50]); out.push(make(L('bp_q_scale', { d, s }), d * s / 10, [d * s, d * s / 100, d * s / 5].map(v => +v.toFixed(2)))); }
    else if (k === 'pulley') { const w = pick([120, 240, 360, 480]), n = pick([2, 3, 4]); out.push(make(L('bp_q_pulley', { w, n }), w / n, [w * n, w / (n + 1), w - n].map(v => +v.toFixed(1)))); }
    else if (k === 'gear') { const a = pick([12, 18, 24]), m = pick([2, 3]); const bb = a * m; out.push(make(L('bp_q_gear', { a, b: bb }), m, [1 / m, m + 1, bb - a].map(v => +v.toFixed(2)))); }
    else if (k === 'pct') { const v = pick([200, 400, 800]), p = pick([5, 7, 9]); out.push(make(L('bp_q_pct', { v, p }), v * p / 100, [v * p / 10, v * p, v / p].map(v2 => +v2.toFixed(1)))); }
    else { const a = 10 + Math.floor(R() * 40), bb = 3 + Math.floor(R() * 9); out.push(make(L('bp_q_calc', { a, b: bb }), a * bb, [a * bb + bb, a * bb - a, a + bb])); }
  }
  return out;
}

/* ---------- 건축 의뢰(16절) — eng_bld1211 의 의뢰를 공학자 목록으로 ---------- */
const EBX = () => window.EngBld1211 || null;
function jobRows(tab) {
  const E = EBX(); if (!E) return [];
  const J = E.jobs(), x = st().jobx;
  if (tab === 'new') return J.list.filter(j => j.by && j.by.who !== 'me' && j.st === 'open' && !(x[j.id] && x[j.id].hide));
  if (tab === 'mine') return J.list.filter(j => j.eng === 'me' && ['taken', 'building'].includes(j.st));
  if (tab === 'posted') return J.list.filter(j => j.by && j.by.who === 'me');
  return (J.hist || []).filter(j => j.eng === 'me' || (j.by && j.by.who === 'me')).slice(-20).reverse();
}
function jobName(j) { const E = EBX(); try { const e = E.BY[j.what]; if (!e) return j.what; const pt = j.part ? (e.parts || []).find(q => q.id === j.part) : null; if (pt) return np(isKo() ? pt.ko : (pt.en || pt.ko)); return np(isKo() ? e.name.ko : (e.name.en || e.name.ko)); } catch (e) { return j.what; } }
function jobNeedOk(j) { const E = EBX(); try { return E.myLv() >= (j.need | 0 || 1); } catch (e) { return true; } }
async function haggleJob(j, mul) {
  const x = st().jobx, r = x[j.id] || (x[j.id] = { hag: 0 }), H = TUNE.job;
  if ((r.hag | 0) >= H.hagTries) return msg(L('bp_hag_max'), 1);
  const base = (j.fee && (j.fee.base || j.fee.offer)) || 0, cur = j.fee.offer || base;
  const pct = clamp(Math.round(H.hagBase + (stat('cha') + stat('biz')) / 4 - (mul - 1) * 100), 10, 90);
  if (Math.random() * 100 < pct) { j.fee.offer = Math.min(Math.round(base * H.hag[1]), Math.round(cur * mul)); msg(L('bp_jhag_ok', { w: jobBy(j), p: Math.round((mul - 1) * 100) })); }
  else { r.hag = (r.hag | 0) + 1; if (r.hag >= H.hagTries && Math.random() < H.hagWithdraw) { r.hide = 1; msg(L('bp_jhag_gone', { w: jobBy(j) }), 1); } else msg(L('bp_jhag_no', { w: jobBy(j) }), 1); }
}
function jobBy(j) { const c = G.cities[j.city] || {}; const role = (j.by && j.by.role) || 'other'; return L('bp_by_' + (['satto', 'lord', 'merchant', 'gbo'].includes(role) ? role : 'other'), { c: c.name || j.city }); }

/* =====================================================================
   화면 — 화면 정중앙 판 하나(#bp1211). 단추: 다음·확인·시작·예·받기·넘기기 = 오른쪽 / 이전·취소·아니오·닫기·건너뛰기·거절 = 왼쪽
   ===================================================================== */
const UI = { view: 'hub', tab: 'book', step: 0, cfg: null, mini: null, res: null, msg: null, bad: 0, cat: 'all', sel: null, pop: null, modal: null, sub: 'mat', jtab: 'new', exam: null, bpv: null, sell: null, info: [] };
let ROOT = null;
const CSS = `
#bp1211{position:fixed;inset:0;z-index:65;background:rgba(24,16,8,.55);display:flex;align-items:center;justify-content:center;font-family:inherit}
#bp1211[hidden]{display:none}
#bp1211 .bpw{position:relative;width:min(1000px,96vw);max-height:min(94vh,94dvh);display:flex;flex-direction:column;background:#f4ecd9;color:#2a1b0c;border:2px solid #8a6a3a;border-radius:14px;box-shadow:0 18px 60px rgba(0,0,0,.6);overflow:hidden;font-size:16px;line-height:1.4}
#bp1211 .bph{display:flex;align-items:center;gap:10px;padding:8px 14px;background:#e7d8b6;border-bottom:1px solid #c9b48a;flex:none}
#bp1211 .bph h2{margin:0;font-size:18px;font-weight:800;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#bp1211 .dots{display:flex;gap:6px;flex:none}#bp1211 .dots i{width:11px;height:11px;border-radius:50%;background:#cbb994;display:block}#bp1211 .dots i.on{background:#8a3b1a}#bp1211 .dots i.done{background:#a98a5a}
#bp1211 .money{font-size:14px;color:#5a4428;flex:none}
#bp1211 .bpb{flex:1;overflow:auto;padding:10px 14px;min-height:0}
#bp1211 .bpf{flex:none;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px;border-top:1px solid #c9b48a;background:#eadcbc}
#bp1211 .bpf .l,#bp1211 .bpf .r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#bp1211 button{font:inherit;cursor:pointer}
#bp1211 .btn{min-height:44px;padding:6px 16px;border-radius:10px;border:1px solid #8a6a3a;background:#fffaf0;color:#2a1b0c;font-size:16px;font-weight:700}
#bp1211 .btn.pri{background:#8a3b1a;color:#fff8ee;border-color:#6a2a10}
#bp1211 .btn:disabled{opacity:.45;cursor:default}
#bp1211 .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}
#bp1211 .tab{min-height:40px;padding:4px 14px;border-radius:20px;border:1px solid #a98a5a;background:#fffaf0;color:#2a1b0c;font-size:15px;font-weight:700}
#bp1211 .tab.on{background:#5a3a1a;color:#fff;border-color:#5a3a1a}
#bp1211 .chips{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}
#bp1211 .chip{min-height:38px;padding:4px 12px;border-radius:18px;border:1px solid #a98a5a;background:#fffaf0;color:#2a1b0c;font-size:15px}
#bp1211 .chip.on{background:#2d5f7f;color:#fff;border-color:#2d5f7f}
#bp1211 .chip:disabled{opacity:.5}
#bp1211 .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
#bp1211 .card{background:#fffaf0;color:#2a1b0c;border:1px solid #c9b48a;border-radius:10px;padding:8px 10px;text-align:left;display:flex;gap:8px;align-items:flex-start;color:inherit;font-size:15px}
#bp1211 button.card{width:100%}
#bp1211 .card.sel{outline:3px solid #2d5f7f}
#bp1211 .card.off{opacity:.55}
#bp1211 .card b{font-size:16px}
#bp1211 .card .cb{flex:1;min-width:0}
#bp1211 small,#bp1211 .sm{font-size:14px;color:#5a4428;display:block;font-weight:400}
#bp1211 .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#bp1211 .row.sb{justify-content:space-between}
#bp1211 .tg{display:inline-block;font-size:14px;padding:1px 8px;border-radius:9px;background:#e6d9b8;color:#5a3a1a;margin-left:4px}
#bp1211 .tg.g0{background:#ddd2bb}#bp1211 .tg.g1{background:#cfe0c8}#bp1211 .tg.g2{background:#f0d48a}
#bp1211 .tile{flex:none;width:42px;height:31px;border-radius:4px;background:var(--tc,#6b665e);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:16px}
#bp1211 .tci{flex:none}
#bp1211 .bars{display:grid;grid-template-columns:auto 1fr auto;gap:2px 8px;align-items:center;font-size:14px;max-width:420px}
#bp1211 .bar{height:9px;background:#e2d5b6;border-radius:5px;overflow:hidden}#bp1211 .bar i{display:block;height:100%;background:#2d5f7f}
#bp1211 .msg{padding:8px 10px;border-radius:8px;margin:0 0 8px;background:#e3eedc;border:1px solid #9bbb8a;font-weight:700}
#bp1211 .msg.bad{background:#f6dcd4;border-color:#c98a74}
#bp1211 .note{font-size:14px;color:#5a4428;margin:6px 0}
#bp1211 .lab{font-size:14px;font-weight:800;color:#5a3a1a;margin:6px 0 2px}
#bp1211 .pcard{border:1px solid #c9b48a;border-radius:10px;padding:8px 10px;margin:0 0 8px;background:#fffaf0}
#bp1211 .pcard.guide{border-left:5px solid #8a5a1e;background:#fbf1dc}
#bp1211 .ib{border:0;background:#5a3a1a;color:#fff;border-radius:50%;width:26px;height:26px;font-size:14px;font-weight:800;line-height:26px;padding:0;margin-left:4px;vertical-align:middle}
#bp1211 .fb{position:relative;display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:10px 30px;align-items:start}
#bp1211 .fb svg{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}
#bp1211 .fcol{display:flex;flex-direction:column;gap:8px;position:relative;z-index:1}
#bp1211 .fcol h4{margin:0;font-size:14px;color:#5a3a1a}
#bp1211 .fn{border:2px solid var(--nc,#8a6a3a);border-radius:10px;background:#fffaf0;color:#2a1b0c;padding:6px 8px;text-align:left;font-size:14px;min-height:44px}
#bp1211 .fn b{font-size:15px;display:block}
#bp1211 .fn.bench{display:flex;gap:6px;align-items:center;border-color:#7d6a55}
#bp1211 .fn.asm.over{background:#f6dcd4}
#bp1211 .fn.sel{box-shadow:0 0 0 3px #2d5f7f}
#bp1211 .alist .acard{display:block;width:100%;text-align:left;border:1px solid #c9b48a;border-radius:8px;background:#fffaf0;color:#2a1b0c;padding:6px 8px;margin:0 0 6px;font-size:14px}
#bp1211 .slots{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
#bp1211 .slot{min-width:110px;min-height:40px;border:2px dashed #a98a5a;border-radius:8px;padding:6px 8px;font-size:14px}
#bp1211 .slot.fill{border-style:solid;background:#e3eedc}
#bp1211 .shake{animation:bpshake .3s}
@keyframes bpshake{0%,100%{transform:none}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
#bp1211 .seal{flex:none;width:86px;height:86px;border-radius:50%;border:3px double #8a3b1a;color:#8a3b1a;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;font-size:15px;line-height:1.2}
#bp1211 .kv{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;font-size:15px}
#bp1211 .kv dt{color:#5a4428}#bp1211 .kv dd{margin:0;font-weight:700}
#bp1211 table.tb{border-collapse:collapse;width:100%;font-size:14px}#bp1211 table.tb td,#bp1211 table.tb th{border-bottom:1px solid #ddcfae;padding:4px 6px;text-align:left}
#bp1211 details{margin:6px 0}#bp1211 summary{cursor:pointer;font-weight:800;min-height:36px;line-height:36px}
#bp1211 input.nm{font:inherit;font-size:16px;padding:6px 8px;border:1px solid #a98a5a;border-radius:8px;width:min(360px,100%)}
#bp1211 .modal{position:absolute;inset:0;background:rgba(30,20,10,.45);display:flex;align-items:center;justify-content:center;z-index:5}
#bp1211 .modal .mb{width:min(520px,92%);max-height:88%;overflow:auto;background:#fffaf0;border:2px solid #8a6a3a;border-radius:12px;padding:12px 14px}
#bp1211 .modal .mb p{white-space:pre-line;margin:0 0 10px}
#bp1211 .modal .row.sb{margin-top:10px}
#bp1211 .dev{font-size:13px;color:#555;border-top:1px dashed #aaa;margin-top:10px}
@media (max-height:460px){#bp1211 .bph{padding:4px 10px}#bp1211 .bph h2{font-size:16px}#bp1211 .bpf{padding:4px 10px}#bp1211 .btn{min-height:40px;padding:4px 12px}#bp1211 .bpb{padding:6px 10px}}
@media (max-width:620px){#bp1211 .fb{grid-template-columns:1fr}}
`;
function ensureRoot() {
  if (ROOT && ROOT.isConnected) return ROOT;
  if (!document.getElementById('bp1211css')) { const s = document.createElement('style'); s.id = 'bp1211css'; s.textContent = CSS; document.head.appendChild(s); }
  ROOT = document.createElement('div'); ROOT.id = 'bp1211'; ROOT.hidden = true; document.body.appendChild(ROOT);
  ROOT.addEventListener('click', onClick); ROOT.addEventListener('input', onInput);
  window.addEventListener('resize', () => { if (ROOT && !ROOT.hidden) requestAnimationFrame(drawLines); });
  return ROOT;
}
const TCOL = { carp: '#86684a', smith: '#5d636b', kiln: '#94604a', loom: '#9a8c70', pot: '#7a5a40', asm: '#6b665e', iron: '#5d636b', wood: '#86684a', clay: '#94604a', fiber: '#9a8c70', hide: '#7a5a40', rubber: '#3e3e3e' };
function techIc(id) { try { if (typeof TECH_ICON === 'undefined') return ''; const i = TECH_ICON[id]; if (i == null) return ''; return `<i class="tci" style="background-position:${-(i % TECH_ICON_C) * 42}px ${-Math.floor(i / TECH_ICON_C) * 31}px"></i>`; } catch (e) { return ''; } }
function tile(name, col) { const ch = (String(name).match(/[가-힣A-Za-z]/) || ['?'])[0]; return `<span class="tile" style="--tc:${TCOL[col] || col || '#6b665e'}" aria-hidden="true">${esc(ch)}</span>`; }
function prodIc(id, nm) { return techIc(id) || tile(nm || prodName(id), '#6b665e'); }
function ib(text) { UI.info.push(text); return `<button type="button" class="ib" data-a="info" data-v="${UI.info.length - 1}" aria-label="${esc(L('bp_info'))}">i</button>`; }
const hTxt = h => h === 1 ? L('bp_i_h') : h === 2 ? L('bp_i_west') : L('bp_i_game');

/* ---- 열기·닫기 ---- */
function open(view, arg) {
  if (!G || !G.p) return; st(); ensureRoot();
  if (st().rs.cur) resolveRes();
  UI.view = view || 'hub'; UI.msg = null; UI.modal = null;
  if (view === 'draw') { UI.step = 0; UI.cfg = null; UI.mini = null; UI.res = null; }
  if (view === 'hub' && arg) UI.tab = arg;
  if (view === 'bp') UI.bpv = arg;
  if (view === 'sell') UI.sell = { bp: arg, sel: null, hag: 0, excl: 0 };
  if (view === 'exam') UI.exam = null;
  ROOT.hidden = false; render();
}
function close() { if (ROOT) { ROOT.hidden = true; ROOT.innerHTML = ''; } UI.modal = null; doRefresh(); }
function msg(t, bad) { UI.msg = { t, bad: !!bad }; if (ROOT && !ROOT.hidden) render(); return false; }
async function passTime(days) {
  const wasOpen = ROOT && !ROOT.hidden; if (wasOpen) ROOT.hidden = true;
  try { if (typeof spend === 'function') await spend(days, TUNE.make.sta); else { G.p.days = (G.p.days | 0) + days; } } catch (e) { console.error('[bp1211] spend', e); }
  if (wasOpen && ROOT) { ROOT.hidden = false; render(); }
}
let modalRes = null;
function confirmBox(text) { return new Promise(res => { modalRes = res; UI.modal = { text }; render(); }); }
function modalHtml() {
  if (!UI.modal) return '';
  if (UI.modal.info != null) return `<div class="modal"><div class="mb" role="dialog"><p>${esc(UI.modal.info)}</p><div class="row sb"><button class="btn" data-a="mclose">${esc(L('bp_close'))}</button><span></span></div></div></div>`;
  if (UI.modal.hag) return `<div class="modal"><div class="mb" role="dialog"><p>${esc(L('bp_jhag_t'))}</p><div class="chips">${[1.1, 1.2, 1.3].map(m => `<button class="chip ${UI.modal.mul === m ? 'on' : ''}" data-a="hmul" data-v="${m}">+${Math.round((m - 1) * 100)}%</button>`).join('')}</div><div class="row sb"><button class="btn" data-a="mclose">${esc(L('bp_cancel'))}</button><button class="btn pri" data-a="hgo" ${UI.modal.mul ? '' : 'disabled'}>${esc(L('bp_propose'))}</button></div></div></div>`;
  return `<div class="modal"><div class="mb" role="dialog"><p>${esc(UI.modal.text)}</p><div class="row sb"><button class="btn" data-a="mno">${esc(L('bp_no'))}</button><button class="btn pri" data-a="myes">${esc(L('bp_yes'))}</button></div></div></div>`;
}

/* ---- 그리기 공통 ---- */
function render() {
  if (!ROOT) return; UI.info = [];
  let o; try { o = VIEWS[UI.view](); } catch (e) { console.error('[bp1211] render', e); o = { title: L('bp_title'), body: `<div class="msg bad">${esc(String(e && e.message || e))}</div>`, l: btn('close', L('bp_close')), r: '' }; }
  const m = UI.msg ? `<div class="msg ${UI.msg.bad ? 'bad' : ''}" role="status">${esc(UI.msg.t)}</div>` : '';
  ROOT.innerHTML = `<div class="bpw" role="dialog" aria-label="${esc(o.title)}"><div class="bph"><h2>${esc(o.title)}</h2>${o.dots || ''}<span class="money">${esc(NY(G.p.money))}</span></div>
    <div class="bpb" id="bpbody">${m}${o.body}${devHtml()}</div><div class="bpf"><div class="l">${o.l || ''}</div><div class="r">${o.r || ''}</div></div>${modalHtml()}</div>`;
  requestAnimationFrame(drawLines);
}
const btn = (a, t, v, pri, dis) => `<button type="button" class="btn ${pri ? 'pri' : ''}" data-a="${a}"${v != null ? ` data-v="${esc(v)}"` : ''}${dis ? ' disabled' : ''}>${esc(t)}</button>`;
function bars(v) { const r = (k, n) => `<span>${esc(L(n))}</span><span class="bar"><i style="width:${clamp(Math.round(v[k]), 0, 100)}%"></i></span><b>${Math.round(v[k])}</b>`; return `<div class="bars">${r('dur', 'bp_dur')}${r('use', 'bp_use')}${r('bea', 'bp_bea')}</div>`; }
function devHtml() {
  if (!TEST) return '';
  return `<details class="dev"><summary>${esc(L('bp_dev'))}</summary><div>C10 ${esc(selfCheck().ok ? 'OK' : 'NG')} · era ${eraStep()} · ym ${ymNow()} · matLv ${esc(JSON.stringify(st().matLv))} · proc ${esc(JSON.stringify(st().rs.proc))}</div><pre style="white-space:pre-wrap;font-size:12px">${esc(JSON.stringify({ make: TUNE.make, share: TUNE.share, use: TUNE.use }, null, 0))}</pre>
    <div class="row"><button class="btn" data-a="devEng">eng</button><button class="btn" data-a="devMoney">+50000</button><button class="btn" data-a="devMonth">monthly</button><button class="btn" data-a="devGates">techs</button></div></details>`;
}

/* ---- 허브 ---- */
const VIEWS = {};
function hubTabs() {
  const t = ['book', 'ledger']; if (isEng()) t.push('research', 'jobs'); else { t.push('offers', 'jobs'); if (!st().entry.pass) t.push('exam'); }
  return t;
}
VIEWS.hub = function () {
  const tabs = hubTabs(); if (!tabs.includes(UI.tab)) UI.tab = tabs[0];
  const tb = `<div class="tabs" role="tablist">${tabs.map(k => `<button class="tab ${UI.tab === k ? 'on' : ''}" data-a="tab" data-v="${k}" role="tab">${esc(L('bp_tab_' + k))}</button>`).join('')}</div>`;
  const body = tb + (HUB[UI.tab] || HUB.book)();
  const can = isEng() || st().entry.pass;
  return { title: L('bp_title'), body, l: btn('close', L('bp_close')), r: can ? btn('draw', L('bp_new_draw'), null, 1) : '' };
};
const HUB = {};
HUB.book = function () {
  const b = st(), list = b.book.slice().reverse();
  let h = '';
  if (!isEng()) h += `<p class="note">${esc(st().entry.pass ? L('bp_r2_note') : L('bp_not_eng_note'))}</p>`;
  else if (!b.tut.q1) h += `<div class="pcard guide"><b>${esc(L('bp_q1_h'))}</b><small>${esc(L('bp_q1_body'))}</small></div>`;
  if (isEng() && gradN()) h += `<p class="note">${esc(L('bp_grad_help', { n: gradN() }))}</p>`;
  const lic = Object.keys(b.lic);
  if (!list.length) h += `<p>${esc(L('bp_book_empty'))}</p>`;
  else h += `<div class="lab">${esc(L('bp_book_h', { n: list.length, m: TUNE.make.bookMax }))}</div><div class="grid">${list.map(bp => {
    const nct = activeCt().filter(x => x.bp === bp.id).length;
    return `<div class="card">${prodIc(bp.t)}<div class="cb"><b>${esc(bp.nm)}</b><span class="tg g${bp.gr}">${esc(GRN(bp.gr))} ${bp.q}</span><small>${esc(L('bp_book_line', { y: bp.y, n: nct }))}${bp.excl ? ' · ' + esc(L('bp_excl_tag')) : ''}</small>
      <div class="row sb" style="margin-top:4px">${btn('viewBp', L('bp_view'), bp.id)}${(isEng() || bp.r2) ? btn('sellBp', L('bp_sell'), bp.id, 1) : ''}</div></div></div>`;
  }).join('')}</div>`;
  if (lic.length) h += `<div class="lab" style="margin-top:10px">${esc(L('bp_lic_h'))}</div><div class="grid">${lic.map(id => { const x = b.lic[id]; const age = Math.floor((ymNow() - (x.y * 12 + x.m - 1)) / 12); return `<div class="card">${prodIc(id)}<div class="cb"><b>${esc(prodName(id))}</b><span class="tg g${gradeOf(x.q)}">${esc(GRN(gradeOf(x.q)))} ${x.q}</span><small>${esc(L(x.kind === 'unlock' ? 'bp_kind_unlock' : 'bp_kind_bonus'))} · ${esc(L('bp_age', { y: age }))}${age >= TUNE.use.wearYears ? ' · ' + esc(L('bp_old_tag')) : ''}</small></div></div>`; }).join('')}</div>`;
  return h;
};
HUB.ledger = function () {
  const b = st(), now = accNow(), y = G.y;
  const row = x => `<tr><td>${esc(x.ct.wn)}</td><td>${esc(prodName(x.ct.t))}</td><td>${esc(L('bp_n_sold', { n: fm(x.n) }))}</td><td>${esc(NY(x.rev))}${x.est ? ' ' + esc(L('bp_est')) : ''}</td><td>${esc(L('bp_share', { p: pctTxt(x.ct.pct) }))}${x.w < 1 ? ' · ' + esc(L('bp_worn')) : ''}</td><td><b>${x.ct.dir === 'out' ? '+' : '−'}${esc(NY(x.pay))}</b></td></tr>`;
  let h = `<div class="lab">${esc(L('bp_led_now', { m: G.m }))}</div>`;
  h += now.length ? `<div style="overflow:auto"><table class="tb">${now.map(row).join('')}</table></div>` : `<p class="note">${esc(L('bp_led_empty'))}</p>`;
  const inc = incomeOf(y), sp = (st().rs.spent[y] || 0);
  const pqk = Object.keys(b.pq || {}).filter(k => b.pq[k].n > 0), pg = (b.pqg || {})[ymNow()] || 0;
  if (pqk.length || pg) h += `<div class="pcard"><b>${esc(L('bp_pq_h'))}</b>${ib(L('bp_pq_why'))}<small>${pqk.map(k => esc(L('bp_pq_row', { n: np(k), c: fm(b.pq[k].n), m: (b.pq[k].s / b.pq[k].n).toFixed(2) }))).join('<br>')}${pg ? (pqk.length ? '<br>' : '') + esc(L('bp_pq_gain', { v: fm(pg) })) : ''}</small></div>`;
  if (isEng()) h += `<div class="pcard"><b>${esc(L('bp_year_card', { y, i: fm(inc), s: fm(sp), p: inc ? Math.round(sp / inc * 100) : 0 }))}</b>${ib(L('bp_year_why'))}</div>`;
  const past = b.led.filter(x => x.type === 'bp').slice().reverse();
  const jobs = b.led.filter(x => x.type === 'job').slice(-12).reverse();
  h += `<details><summary>${esc(L('bp_led_past'))}</summary>${past.length ? past.map(x => `<div class="pcard"><b>${esc(ymTxt(x.ym))}</b> · +${esc(NY(x.inA || 0))}${x.outA ? ' · −' + esc(NY(x.outA)) : ''}<small>${x.rows.map(r => { const ct = b.ct.find(c => c.id === r[0]); return esc((ct ? ct.wn + ' · ' + prodName(ct.t) : '') + ' · ' + L('bp_n_sold', { n: fm(r[1]) }) + ' · ' + NY(r[2]) + ' · ' + L('bp_share', { p: pctTxt(r[3]) }) + ' → ' + NY(r[5]) + (r[6] ? ' ' + L('bp_est') : '')); }).join('<br>')}</small></div>`).join('') : `<p class="note">${esc(L('bp_led_empty'))}</p>`}
    ${Object.keys(b.sum).length ? `<div class="note">${Object.keys(b.sum).map(k => esc(L('bp_sum_y', { y: k, v: fm(b.sum[k]) }))).join(' · ')}</div>` : ''}</details>`;
  if (jobs.length) h += `<details><summary>${esc(L('bp_led_jobs'))}</summary>${jobs.map(x => `<div class="sm">${esc(L('bp_ym', { y: x.y, m: x.m }))} · ${x.dir === 'in' ? '+' : '−'}${esc(NY(x.amt))}</div>`).join('')}</details>`;
  const cts = b.ct.slice().reverse();
  h += `<details ${UI.sel === 'ct' ? 'open' : ''}><summary>${esc(L('bp_ct_h', { n: activeCt().length }))}</summary>${cts.length ? cts.map(ct => `<div class="pcard"><div class="row sb"><div><b>${esc(prodName(ct.t))}</b> · ${esc(ct.wn)}<small>${esc(L(ct.dir === 'out' ? 'bp_ct_out' : 'bp_ct_in'))} · ${esc(L('bp_share', { p: pctTxt(ct.pct) }))} · ${esc(L('bp_age', { y: Math.floor(ctAge(ct)) }))}${ct.excl ? ' · ' + esc(L('bp_excl_tag')) : ''}${ct.end ? ' · ' + esc(L('bp_ct_closed')) : ct.old ? ' · ' + esc(L('bp_worn')) : ''}${ct.owe ? ' · ' + esc(L('bp_owe_tag', { v: fm(ct.owe) })) : ''}</small></div>${!ct.end && ct.dir === 'in' ? btn('ctEnd', L('bp_ct_end'), ct.id) : ''}</div></div>`).join('') : `<p class="note">${esc(L('bp_led_empty'))}</p>`}${ib(L('bp_why_share'))}</details>`;
  return h;
};
HUB.research = function () {
  const sub = UI.sub || 'mat', b = st();
  let h = `<div class="chips">${['mat', 'proc', 'log'].map(k => `<button class="chip ${sub === k ? 'on' : ''}" data-a="sub" data-v="${k}">${esc(L('bp_rs_' + k))}</button>`).join('')}</div>`;
  if (gradN()) h += `<p class="note">${esc(L('bp_grad_help', { n: gradN() }))}</p>`;
  h += `<p class="note">${esc(L('bp_rs_note'))}${ib(L('bp_why_rs'))}</p>`;
  if (sub === 'mat') h += `<div class="grid">${Object.keys(DATA.mats).map(line => {
    const n = matNext(line), Lv = b.matLv[line] | 0;
    if (n.max) return `<div class="card off">${tile(lineName(line), line)}<div class="cb"><b>${esc(lineName(line))}</b><small>${esc(L('bp_rs_now', { a: mName(line, Lv) }))} · ${esc(L('bp_rs_done'))}</small></div></div>`;
    return `<div class="card ${n.lock ? 'off' : ''}">${tile(lineName(line), line)}<div class="cb"><b>${esc(lineName(line))}</b><small>${esc(resLabel(n))}</small><small>${esc(NY(n.cost))} · ${esc(rawTxt(n.raw))} · ${esc(L('bp_days', { d: n.days }))} · ${esc(L('bp_ok_est', { p: n.pct }))}</small>${n.lock ? `<small>${esc(L('bp_need_tech', { t: np((TECHX(n.gate) || {}).n || n.gate) }))}</small>` : ''}
      <div class="row sb" style="margin-top:4px"><span></span>${btn('rsGo', L('bp_rs_start'), 'mat:' + line, 1, n.lock || !!b.rs.cur)}</div></div></div>`;
  }).join('')}</div>`;
  else if (sub === 'proc') h += `<div class="grid">${Object.keys(DATA.benches).map(bn => {
    const n = procNext(bn);
    if (n.max) return `<div class="card off">${tile(bName(bn), bn)}<div class="cb"><b>${esc(bName(bn))}</b><small>${esc(procNm(n.P))} · ${esc(L('bp_rs_done'))}</small></div></div>`;
    return `<div class="card">${tile(bName(bn), bn)}<div class="cb"><b>${esc(bName(bn))}</b><small>${esc(resLabel(n))}</small><small>${esc(NY(n.cost))} · ${esc(rawTxt(n.raw))} · ${esc(L('bp_days', { d: n.days }))} · ${esc(L('bp_ok_est', { p: n.pct }))}</small>
      <div class="row sb" style="margin-top:4px"><span></span>${btn('rsGo', L('bp_rs_start'), 'proc:' + bn, 1, !!b.rs.cur)}</div></div></div>`;
  }).join('')}</div>`;
  else h += b.rs.log.length ? `<table class="tb">${b.rs.log.slice().reverse().map(x => `<tr><td>${esc(ymTxt(x.ym))}</td><td>${esc(x.kind === 'proc' ? bName(x.line) + ' ' + procNm(x.to) : x.kind === 'after' ? lineName(x.line) + ' ' + L('bp_rs_after') : mName(x.line, x.to))}</td><td>${esc(L(x.ok ? 'bp_ok_s' : 'bp_fail_s'))}</td><td>${esc(NY(x.ok ? x.cost : x.lost + (x.rep || 0)))}</td></tr>`).join('')}</table>` : `<p class="note">${esc(L('bp_led_empty'))}</p>`;
  return h;
};
HUB.offers = function () {
  const c = city(); if (!c) return '';
  const os = offersAt(c);
  let h = `<p class="note">${esc(L('bp_off_note', { c: c.name }))}${ib(L('bp_why_share'))}</p>`;
  h += `<div class="grid">${os.map(o => { const t = TECHX(o.t), why = offerBlock(o), pct = inPct(o); return `<div class="card ${why ? 'off' : ''}">${prodIc(o.t)}<div class="cb"><b>${esc(np(t.prod.n))}</b><span class="tg g${o.gr}">${esc(GRN(o.gr))} ${o.q}</span><small>${esc(L(o.kind === 'unlock' ? 'bp_kind_unlock' : 'bp_kind_bonus'))} · ${esc(L('bp_share', { p: pctTxt(pct) }))}</small>${why ? `<small>${esc(why)}</small>` : ''}
    <div class="row sb" style="margin-top:4px"><span></span>${btn('takeOff', L('bp_take'), o.id, 1, !!why)}</div></div></div>`; }).join('')}</div>`;
  return h;
};
HUB.jobs = function () {
  const E = EBX(); if (!E) return `<p class="note">${esc(L('bp_job_none_mod'))}</p>`;
  if (!isEng()) {
    const mine = jobRows('posted');
    return `<p class="note">${esc(L('bp_job_post_note'))}</p><div class="row">${btn('openBuild', L('bp_open_build'), null, 1)}</div>
      <div class="lab">${esc(L('bp_job_posted'))}</div>${mine.length ? mine.map(j => `<div class="pcard"><b>${esc(jobName(j))}</b> · ${esc((G.cities[j.city] || {}).name || '')}<small>${esc(L('bp_jst_' + j.st))} · ${esc(L('bp_fee', { v: fm(j.fee.offer) }))}</small></div>`).join('') : `<p class="note">${esc(L('bp_led_empty'))}</p>`}`;
  }
  const tab = UI.jtab || 'new', rows = jobRows(tab);
  let h = `<div class="chips">${['new', 'mine', 'done'].map(k => `<button class="chip ${tab === k ? 'on' : ''}" data-a="jtab" data-v="${k}">${esc(L('bp_jtab_' + k, { n: jobRows(k).length }))}</button>`).join('')}</div>`;
  h += `<p class="note">${esc(L('bp_job_lv', { lv: E.lvName(E.myLv()) }))}${ib(L('bp_why_job'))}</p>`;
  if (!rows.length) return h + `<p class="note">${esc(L('bp_job_empty'))}</p>`;
  const taken = jobRows('mine').length;
  h += rows.map(j => {
    const c = G.cities[j.city] || {}, okLv = jobNeedOk(j), here = G.p.city === j.city, x = st().jobx[j.id] || {};
    const info = `${esc(L('bp_fee', { v: fm(j.fee.offer) }))} · ${esc(L('bp_days', { d: j.days || '?' }))} · ${esc(L('bp_need_lv', { lv: E.lvName(j.need || 1) }))} ${okLv ? '' : '· ' + esc(L('bp_lv_short'))}${j.st === 'open' ? ' · ' + esc(L('bp_job_due', { d: Math.max(0, (j.due0 | 0) - (G.p.days | 0)) })) : ''}`;
    let act = '';
    if (tab === 'new') act = `${btn('jRef', L('bp_refuse'), j.id)}${btn('jHag', L('bp_haggle') + ((x.hag | 0) ? ` ${x.hag}/${TUNE.job.hagTries}` : ''), j.id, 0, (x.hag | 0) >= TUNE.job.hagTries)}${btn('jTake', L('bp_take'), j.id, 1, !okLv || taken >= TUNE.job.maxTaken)}`;
    else if (tab === 'mine') act = `<span></span>${j.st === 'taken' ? btn('jStart', L('bp_job_start'), j.id, 1, !here) : `<small>${esc(L('bp_jst_building'))}</small>`}`;
    return `<div class="pcard"><div class="row"><b>${esc(jobName(j))}</b><span class="tg">${esc(c.name || j.city)}</span></div><small>${esc(jobBy(j))} · ${info}${tab === 'mine' && j.st === 'taken' && !here ? ' · ' + esc(L('bp_job_go', { c: c.name || '' })) : ''}${tab === 'done' ? ' · ' + esc(L('bp_jst_' + j.st)) : ''}</small>${act ? `<div class="row sb" style="margin-top:4px">${act}</div>` : ''}</div>`;
  }).join('');
  return h;
};
HUB.exam = function () {
  try { checkR1(); } catch (x) { }
  const e = st().entry, s = silhakCount();
  let h = `<p>${esc(L('bp_exam_intro', { f: fm(TUNE.entry.fee), n: TUNE.entry.n, k: TUNE.entry.pass }))}</p>`;
  h += `<div class="pcard"><b>${esc(L('bp_silhak_h', { n: s.n, k: TUNE.entry.need }))}</b>${ib(L('bp_why_silhak'))}<small>${['tech', 'exam', 'sch', 'bond'].map(k => (s[k] ? '[v] ' : '[ ] ') + L('bp_silhak_' + k)).map(esc).join('<br>')}</small><small>${esc(metaOpen() ? L('bp_r1_open') : L('bp_r1_note'))}</small></div>`;
  const wait = (e.next | 0) > (G.p.days | 0);
  h += `<div class="row sb">${wait ? `<small>${esc(L('bp_exam_wait', { d: (e.next | 0) - (G.p.days | 0) }))}</small>` : '<span></span>'}${btn('examGo', L('bp_exam_start'), null, 1, wait || e.pass)}</div>`;
  return h;
};

/* ---- 만들기 7단계 ---- */
const STEPS = 7;
function dots(i) { return `<span class="dots" aria-label="${esc(L('bp_step_of', { i: i + 1, n: STEPS }))}">${Array.from({ length: STEPS }, (_, k) => `<i class="${k === i ? 'on' : k < i ? 'done' : ''}"></i>`).join('')}</span>`; }
VIEWS.draw = function () {
  const s = UI.step, title = L('bp_draw') + ' · ' + L('bp_st' + (s + 1));
  const o = DRAW[s](); o.title = title; o.dots = dots(s); if (guideOn()) o.body = guideHtml(s) + o.body; return o;
};
const DRAW = [];
/* 길잡이(튜토리얼, engbp_q01 첫 도설): 공학자가 첫 도설을 넣을 때까지 단계마다 한 줄 */
const guideOn = () => { try { const u = st().tut; return isEng() && !u.done && !u.off; } catch (e) { return false; } };
function guideHtml(s) { return `<div class="pcard guide"><b>${esc(L('bp_guide_h', { i: s + 1, n: STEPS }))}</b><small>${esc(L('bp_guide_' + (s + 1)))}</small><div class="row" style="margin-top:4px">${btn('tutOff', L('bp_guide_off'))}</div></div>`; }
const backBtns = () => btn('close', L('bp_close')) + (UI.step > 0 && !UI.res ? btn('prev', L('bp_prev')) : '');
DRAW[0] = function () {
  const CAT = ['all', 'ride', 'tool', 'farm', 'arms', 'pot', 'chem', 'cloth', 'mach'];
  const list = prodPool().filter(t => UI.cat === 'all' || infoOf(t).cat === UI.cat).sort((a, b) => ((!has(b.id) && known(b.id)) - (!has(a.id) && known(a.id))) || (known(b.id) - known(a.id)) || ((a.t | 0) - (b.t | 0)));   // 퀘스트로 받은 초안을 맨 앞에
  const c0 = city(), wish = c0 ? wishOf(c0) : null;
  let h = `<p class="note">${esc(L('bp_pick_note', { e: eraStep() + TUNE.make.eraPlus }))}${ib(L('bp_why_reverse'))}</p>`;
  if (wish) h += `<p class="note">${esc(L('bp_wish', { c: c0.name, k: L('bp_cat_' + wish) }))}</p>`;
  h += `<div class="chips">${CAT.map(k => `<button class="chip ${UI.cat === k ? 'on' : ''}" data-a="cat" data-v="${k}">${esc(L('bp_cat_' + k))}</button>`).join('')}</div>`;
  const bk = st().book;
  h += `<div class="grid">${list.slice(0, 80).map(t => {
    const r = known(t.id), have = (G.p.prods && G.p.prods[t.prod.n]) || 0, nv = bk.filter(x => x.t === t.id).length;
    const sub = r ? L(has(t.id) ? 'bp_researched' : 'bp_qd_tag') : have > 0 ? L('bp_sample_have', { n: have }) : L('bp_sample_buy', { v: fm(Math.round((t.prod.price || 50) * TUNE.make.sampleBuyMul)) });
    const full = nv >= TUNE.make.perTech;
    return `<button class="card ${UI.cfg && UI.cfg.t === t.id ? 'sel' : ''} ${full ? 'off' : ''}" data-a="pick" data-v="${t.id}" ${full ? 'disabled' : ''}>${prodIc(t.id, t.prod.n)}<span class="cb"><b>${esc(np(t.prod.n))}</b><small>${esc(catName(infoOf(t)))} · ${esc(sub)}${isFactory(t) ? ' · ' + esc(L('bp_factory_tag')) : ''}${full ? ' · ' + esc(L('bp_per_tech_full')) : ''}</small></span></button>`;
  }).join('')}</div>`;
  if (!list.length) h += `<p>${esc(L('bp_pick_none'))}</p>`;
  return { body: h, l: btn('close', L('bp_close')), r: btn('next', L('bp_next'), null, 1, !UI.cfg) };
};
DRAW[1] = function () {
  const c = UI.cfg, t = TECHX(c.t), k = calc(c), inf = c.info;
  let h = `<div class="row">${prodIc(c.t)}<b>${esc(np(t.prod.n))}</b><span class="tg">${esc(catName(inf))}</span>${defOf(inf).west ? ib(L('bp_i_west')) : defOf(inf).g ? ib(L('bp_i_game')) : ''}</div>`;
  if (inf.cat === 'ride') h += `<div class="lab">${esc(L('bp_wheel'))}</div><div class="chips">${Object.keys(DATA.wheel).map(id => { const ok = id === 'solid' || wheelOk(id); return `<button class="chip ${c.wheel === id ? 'on' : ''}" data-a="wheel" data-v="${id}" ${ok ? '' : 'disabled'}>${esc(wName(id))}${ok ? '' : ' · ' + esc(L('bp_locked'))}</button>`; }).join('')}</div>`;
  h += partsOf(inf).map(p => {
    const pc = c.parts[p.k], on = active(c, p), r = cntRange(c, p);
    if (p.when && !on) return '';
    if (p.minT && eraStep() < p.minT) return '';
    const tog = p.req || p.when ? `<span class="tg">${esc(L('bp_req'))}</span>` : btn('togPart', on ? L('bp_part_off') : L('bp_part_on'), p.k, !on);
    const cnt = r && r[1] > r[0] ? `<span class="row">${btn('cnt', '−', p.k + ':-', 0, pc.cnt <= r[0])}<b>×${pc.cnt}</b>${btn('cnt', '+', p.k + ':+', 0, pc.cnt >= r[1])}</span>` : r ? `<b>×${pc.cnt}</b>` : '';
    return `<div class="pcard ${on ? '' : 'off'}"><div class="row sb"><div><b>${esc(pName(p, inf))}</b>${p.g ? ib(L('bp_i_game')) : ''}<small>${esc((p.m || []).map(lineName).join(' + ') || L('bp_no_mat'))} · ${esc(p.ops.map(opName).join(' → '))}</small></div><div class="row">${cnt}${tog}</div></div></div>`;
  }).join('');
  h += `<div class="lab">${esc(L('bp_finish'))}${ib(L('bp_finish_why'))}</div><div class="chips">${DATA.colors.map(x => { const ok = !x.gate || has(x.gate); return `<button class="chip ${c.color === x.id ? 'on' : ''}" data-a="color" data-v="${x.id}" ${ok ? '' : 'disabled'}>${esc(colName(x))}</button>`; }).join('')}</div>
    <div class="chips">${DATA.decos.map(x => { const ok = !x.gate || has(x.gate); return `<button class="chip ${c.deco === x.id ? 'on' : ''}" data-a="deco" data-v="${x.id}" ${ok ? '' : 'disabled'}>${esc(decoName(x))}</button>`; }).join('')}</div>`;
  h += `<div class="lab">${esc(L('bp_preview'))}</div>${bars(k.val)}`;
  return { body: h, l: backBtns(), r: btn('next', L('bp_next'), null, 1, !checks(c)[0].ok) };
};
DRAW[2] = function () {
  const c = UI.cfg, k = calc(c), inf = c.info;
  let h = `<p class="note">${esc(isEng() ? L('bp_mat_note') : L('bp_mat_note_r2'))}</p>`;
  h += acts(c).map(p => {
    const pc = c.parts[p.k]; if (!(p.m || []).length) return `<div class="pcard"><b>${esc(pName(p, inf))}</b><small>${esc(L('bp_no_mat'))}</small></div>`;
    return `<div class="pcard"><b>${esc(pName(p, inf))}</b>${p.m.map((line, si) => { const al = matAllow(line), M = DATA.mats[line];
      return `<div class="lab">${esc(lineName(line))}</div><div class="chips">${M.lv.map((_, Lv) => Lv > al + 1 ? '' : `<button class="chip ${pc.lv[si] === Lv ? 'on' : ''}" data-a="lv" data-v="${p.k}:${si}:${Lv}" ${Lv > al ? 'disabled' : ''}>${esc(mName(line, Lv))}${Lv > al ? ' · ' + esc(L('bp_need_rs')) : ''}</button>`).join('')}</div>`; }).join('')}</div>`;
  }).join('');
  h += `<div class="lab">${esc(L('bp_preview'))}</div>${bars(k.val)}<p class="note">${esc(L('bp_prev_line', { q: k.q, g: GRN(gradeOf(k.q)), c: fm(k.matCost), m: k.vm.toFixed(2) }))}</p>`;
  return { body: h, l: backBtns(), r: btn('next', L('bp_next'), null, 1, !checks(c)[1].ok) };
};
DRAW[3] = function () {
  const c = UI.cfg, inf = c.info, k = calc(c);
  let h = `<p class="note">${esc(L('bp_op_note'))}</p>`;
  h += acts(c).map(p => { const pc = c.parts[p.k];
    return `<div class="pcard"><b>${esc(pName(p, inf))}</b>${p.ops.map((o, oi) => { const O = DATA.ops[o], b = O.b, mx = machMax(b), best = opBest(o);
      const why = best < 0 ? (O.needTech ? L('bp_op_need', { t: (TECHX(O.needTech) || {}).n || O.needTech }) : L('bp_op_tier', { m: mcName(b, O.minTier || 1) })) : '';
      return `<div class="lab">${esc(opName(o))}${ib(hTxt(O.h))} · ${esc(bName(b))}${ib(hTxt(DATA.benches[b].h))}</div>${best < 0 ? `<div class="sm">${esc(L('bp_hand'))} — ${esc(why)}</div>` : `<div class="chips">${Array.from({ length: mx + 1 }, (_, ti) => `<button class="chip ${pc.op[oi] === ti ? 'on' : ''}" data-a="op" data-v="${p.k}:${oi}:${ti}" ${O.minTier && ti < O.minTier ? 'disabled' : ''}>${esc(mcName(b, ti))}</button>`).join('')}</div>`}`; }).join('')}</div>`;
  }).join('');
  h += `<div class="lab">${esc(L('bp_preview'))}</div>${bars(k.val)}`;
  return { body: h, l: backBtns(), r: btn('next', L('bp_next'), null, 1) };
};
function benchesUsed(c) { const out = []; for (const p of acts(c)) p.ops.forEach((o, oi) => { const b = (DATA.ops[o] || {}).b; if (!b) return; let x = out.find(y => y.b === b); if (!x) out.push(x = { b, top: 0 }); x.top = Math.max(x.top, c.parts[p.k].op[oi]); }); return out; }
const NCOL = ['#2d5f7f', '#8a5a2b', '#3b7a4c', '#8a3b6b'];
DRAW[4] = function () {
  const c = UI.cfg, inf = c.info, ns = nodes(c), live = ns.filter(x => x.parts.length), k = calc(c), ck = checks(c);
  const narrow = (ROOT && ROOT.querySelector('.bpw') ? ROOT.querySelector('.bpw').clientWidth : innerWidth) < 560;
  let h = `<p class="note">${esc(L('bp_flow_note'))}</p>`;
  if (narrow) {
    h += `<div class="alist">${acts(c).map(p => { const pc = c.parts[p.k]; return `<button class="acard" data-a="nodePart" data-v="${p.k}"><b>${esc(pName(p, inf))}${p.cnt ? ' ×' + pc.cnt : ''}</b> ${esc(pc.lv.map((x, i) => mName(p.m[i], x)).join(' + ') || L('bp_no_mat'))} · ${esc(p.ops.map(opName).join(' → '))} → <b>${esc(nodeName(c, pc.to))}</b></button>`; }).join('')}
      ${live.map(n => `<div class="acard"><b>${esc(nodeName(c, n.i))}</b> ← ${esc(n.parts.map(p => pName(p, inf)).join(' · '))}${n.prev >= 0 ? ' · ' + esc(nodeName(c, n.prev)) : ''} · ${n.count}/${TUNE.make.asmMaxIn}</div>`).join('')}</div>`;
  } else {
    const parts = acts(c).map(p => { const pc = c.parts[p.k]; return `<button class="fn part ${UI.pop === p.k ? 'sel' : ''}" data-a="nodePart" data-v="${p.k}" data-pk="${p.k}" style="--nc:${NCOL[pc.to % NCOL.length]}"><b>${esc(pName(p, inf))}${p.cnt ? ' ×' + pc.cnt : ''}</b>${esc(pc.lv.map((x, i) => mName(p.m[i], x)).join(' + ') || L('bp_no_mat'))}</button>`; }).join('');
    const bs = benchesUsed(c).map(x => `<div class="fn bench" data-bn="${x.b}">${tile(bName(x.b), x.b)}<span><b>${esc(bName(x.b))}</b>${esc(x.top >= 0 ? mcName(x.b, x.top) : L('bp_hand'))}</span></div>`).join('');
    const as = live.map(n => `<button class="fn asm ${n.count > TUNE.make.asmMaxIn ? 'over' : ''}" data-a="nodeAsm" data-v="${n.i}" data-ai="${n.i}" style="--nc:${NCOL[n.i % NCOL.length]}"><b>${esc(nodeName(c, n.i))}</b>${n.count}/${TUNE.make.asmMaxIn}</button>`).join('') + `<div class="fn" data-test="1"><b>${esc(L('bp_test'))}</b>${esc(L(inf.cat === 'ride' ? 'bp_test_ride' : inf.cat === 'mach' ? 'bp_test_mach' : 'bp_test_use'))}</div>`;
    h += `<div class="fb" id="bpfb"><svg id="bpfl" aria-hidden="true"></svg><div class="fcol"><h4>${esc(L('bp_col_parts'))}</h4>${parts}</div><div class="fcol"><h4>${esc(L('bp_col_bench'))}</h4>${bs}</div><div class="fcol"><h4>${esc(L('bp_col_asm'))}</h4>${as}</div></div>`;
  }
  if (UI.pop) { const p = partsOf(inf).find(x => x.k === UI.pop), pc = c.parts[UI.pop]; if (p && pc) h += `<div class="pcard"><b>${esc(pName(p, inf))}</b> · ${esc(L('bp_sendto'))}<div class="chips">${live.concat(ns.filter(n => !n.parts.length && defOf(inf).asm[n.i].includes(p.k))).map(n => `<button class="chip ${pc.to === n.i ? 'on' : ''}" data-a="sendTo" data-v="${p.k}:${n.i}">${esc(nodeName(c, n.i))}</button>`).join('')}</div></div>`; }
  h += `<div class="lab">${esc(L('bp_checks'))}</div><div class="sm">${ck.map(x => (x.ok ? '[v] ' : '[x] ') + esc(L('bp_chk_' + x.id))).join('<br>')}</div>`;
  h += `<p class="note">${esc(L('bp_prev_line', { q: k.q, g: GRN(gradeOf(k.q)), c: fm(k.matCost), m: k.vm.toFixed(2) }))}</p>`;
  h += `<details><summary>${esc(L('bp_detail'))}</summary><table class="tb">${acts(c).map(p => { const pc = c.parts[p.k]; return `<tr><td>${esc(pName(p, inf))}</td><td>${esc(pc.lv.map((x, i) => mName(p.m[i], x)).join(' + ') || '—')}</td><td>${esc(p.ops.map((o, i) => opName(o) + ' @' + (pc.op[i] >= 0 ? mcName(DATA.ops[o].b, pc.op[i]) : L('bp_hand'))).join(' → '))}</td><td>${esc(nodeName(c, pc.to))}</td></tr>`; }).join('')}</table></details>`;
  return { body: h, l: backBtns(), r: btn('autoLink', L('bp_autolink')) + btn('next', L('bp_next'), null, 1, !checksOk(c)) };
};
function drawLines() {
  const svg = ROOT && ROOT.querySelector('#bpfl'), fb = ROOT && ROOT.querySelector('#bpfb'); if (!svg || !fb) return;
  const c = UI.cfg; if (!c) return; const br = fb.getBoundingClientRect();
  svg.setAttribute('width', br.width); svg.setAttribute('height', br.height); svg.setAttribute('viewBox', `0 0 ${br.width} ${br.height}`);
  const pt = (el, side) => { const r = el.getBoundingClientRect(); return { x: (side === 'r' ? r.right : side === 'l' ? r.left : r.left + r.width / 2) - br.left, y: (side === 'b' ? r.bottom : side === 't' ? r.top : r.top + r.height / 2) - br.top }; };
  const curve = (a, b, col, w) => { const mx = (a.x + b.x) / 2; return `<path d="M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}" stroke="${col}" stroke-width="${w}" fill="none" marker-end="url(#bpah${NCOL.indexOf(col)})" opacity=".85"/>`; };
  let out = ''; const seen = new Set();
  for (const p of acts(c)) {
    const pc = c.parts[p.k], col = NCOL[pc.to % NCOL.length], pe = fb.querySelector(`[data-pk="${p.k}"]`); if (!pe) continue;
    const bs = []; p.ops.forEach(o => { const b = (DATA.ops[o] || {}).b; if (b && !bs.includes(b)) bs.push(b); });
    const be = fb.querySelector(`[data-bn="${bs[0]}"]`); if (be) out += curve(pt(pe, 'r'), pt(be, 'l'), col, 1.6);
    const last = fb.querySelector(`[data-bn="${bs[bs.length - 1]}"]`), ae = fb.querySelector(`[data-ai="${pc.to}"]`);
    if (bs.length > 1 && be && last && be !== last) { const a = pt(be, 'b'), b2 = pt(last, 't'); out += `<path d="M${a.x + 14},${a.y} L${b2.x + 14},${b2.y}" stroke="#7d6a55" stroke-width="1.4" stroke-dasharray="3 3" fill="none" marker-end="url(#bpahg)"/>`; }
    const key = bs[bs.length - 1] + '>' + pc.to;
    if (last && ae && !seen.has(key)) { seen.add(key); out += curve(pt(last, 'r'), pt(ae, 'l'), col, 2.2); }
  }
  const live = nodes(c).filter(x => x.parts.length);
  live.forEach((n, j) => { const a = fb.querySelector(`[data-ai="${n.i}"]`), b = live[j + 1] ? fb.querySelector(`[data-ai="${live[j + 1].i}"]`) : fb.querySelector('[data-test]'); if (a && b) { const p1 = pt(a, 'b'), p2 = pt(b, 't'); out += `<path d="M${p1.x},${p1.y} L${p2.x},${p2.y}" stroke="#2a2119" stroke-width="2" marker-end="url(#bpahk)"/>`; } });
  const mk = NCOL.map((col, i) => `<marker id="bpah${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`).join('') + `<marker id="bpahk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2a2119"/></marker><marker id="bpahg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#7d6a55"/></marker>`;
  svg.innerHTML = `<defs>${mk}</defs>${out}`;
}
/* ⑥ 조립·시험: 제도판(B3) — 분해도 카드를 조립 차례대로 + 축척 3문제 */
function miniNew(c) {
  const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const order = nodes(c).flatMap(n => n.parts.map(p => p.k));
  const sized = acts(c).filter(p => p.size).slice(0, 3);
  return { on: 0, order, pool: sh(order), placed: [], miss: 0, shake: null, qs: sized.map(p => { const real = p.size, right = +(real / 10).toFixed(1); const ch = sh([right, real, +(real / 100).toFixed(2)]); return { k: p.k, real, ch, ans: ch.indexOf(right), pick: null }; }) };
}
function miniScore(m) { const ord = m.placed.length === m.order.length ? Math.max(0, 50 - 10 * m.miss) : 0; const sc = m.qs.length ? m.qs.filter(q => q.pick === q.ans).length * (50 / m.qs.length) : 50; return Math.round(ord + sc); }
const miniBonus = s => clamp(Math.round(s / 5 - 10), TUNE.make.miniQ[0], TUNE.make.miniQ[1]);
const chi = v => { const ja = Math.floor(v / 10), c = +(v - ja * 10).toFixed(2); return isKo() ? (ja ? ja + '자 ' : '') + (c ? c + '치' : '') : L('bp_chi', { v }); };
DRAW[5] = function () {
  const c = UI.cfg, inf = c.info, k = calc(c), m = UI.mini || (UI.mini = miniNew(c));
  const cost = k.fee + k.smp;
  let h = `<dl class="kv"><dt>${esc(L('bp_fee_l'))}</dt><dd>${esc(NY(k.fee))}${k.smp ? ' + ' + esc(L('bp_sample_cost', { v: fm(k.smp) })) : ''}</dd><dt>${esc(L('bp_days_l'))}</dt><dd>${esc(L('bp_days', { d: k.days }))}</dd><dt>${esc(L('bp_skip_rate'))}</dt><dd>${k.rate}%</dd></dl>`;
  if (isEng() && gradN()) h += `<p class="note">${esc(L('bp_grad_help', { n: gradN() }))}</p>`;
  if (c.sample) h += `<p class="note">${esc(L('bp_sample_note', { q: TUNE.make.sampleQCap }))}${ib(L('bp_why_reverse'))}</p>`;
  if (!m.on) {
    h += `<p>${esc(L('bp_mini_intro'))}</p>`;
    return { body: h, l: backBtns() + btn('skipMini', L('bp_skip'), null, 0, G.p.money < cost), r: btn('miniOn', L('bp_start'), null, 1, G.p.money < cost) };
  }
  const pn = kk => pName(partsOf(inf).find(p => p.k === kk), inf);
  const done = m.placed.length === m.order.length;
  h += `<div class="lab">${esc(L('bp_mini_a'))}</div><div class="slots">${m.order.map((kk, i) => `<div class="slot ${m.placed[i] ? 'fill' : ''}">${i + 1}. ${m.placed[i] ? esc(pn(m.placed[i])) : ''}</div>`).join('')}</div>
    <div class="chips">${m.pool.map(kk => `<button class="chip ${m.shake === kk ? 'shake' : ''}" data-a="place" data-v="${kk}" ${m.placed.includes(kk) ? 'disabled' : ''}>${esc(pn(kk))}</button>`).join('')}</div><div class="sm">${esc(L('bp_miss', { n: m.miss }))}</div>`;
  if (m.qs.length) h += `<div class="lab">${esc(L('bp_mini_b'))}</div>${done ? '' : `<div class="sm">${esc(L('bp_mini_b_lock'))}</div>`}${m.qs.map((q, qi) => `<div class="sm">${qi + 1}. ${esc(L('bp_scale_q', { p: pn(q.k), r: chi(q.real) }))}</div><div class="chips">${q.ch.map((v, ci) => `<button class="chip ${q.pick === ci ? 'on' : ''}" data-a="scale" data-v="${qi}:${ci}" ${done ? '' : 'disabled'}>${esc(L('bp_chi', { v }))}</button>`).join('')}</div>`).join('')}`;
  const sc = miniScore(m), mb = miniBonus(sc), qp = calc(c, mb).q, all = m.qs.every(q => q.pick != null);
  h += `<p><b>${esc(L('bp_mini_score', { s: sc, b: (mb >= 0 ? '+' : '') + mb, q: qp, g: GRN(gradeOf(qp)) }))}</b></p>`;
  return { body: h, l: backBtns() + btn('skipMini', L('bp_skip'), null, 0, G.p.money < cost), r: btn('finishMini', L('bp_finish_draw'), null, 1, !(done && all) || G.p.money < cost) };
};
DRAW[6] = function () {
  const c = UI.cfg, r = UI.res, t = TECHX(c.t); if (!r) { UI.step = 5; return DRAW[5](); }
  if (!r.ok) return { body: `<div class="row"><div class="seal">${esc(L('bp_fail_s'))}</div><div><b>${esc(L('bp_fail'))}</b><small>${esc(L('bp_weak', { p: r.weak || '—' }))}</small><small>${esc(L('bp_lost', { v: fm(r.cost) }))}</small></div></div>`, l: btn('close', L('bp_close')), r: btn('redraw', L('bp_redraw'), null, 1) };
  const bp = r.bp, test = L(c.info.cat === 'ride' ? 'bp_test_ride_ok' : c.info.cat === 'mach' ? 'bp_test_mach_ok' : 'bp_test_use_ok');
  let h = `<div class="row"><div class="seal">${esc(GRN(bp.gr))}<br>${bp.q}</div><div class="cb"><b>${esc(L('bp_ok', { n: np(t.prod.n), q: bp.q }))}</b><small>${esc(test)}</small>
    <dl class="kv"><dt>${esc(L('bp_cost_l'))}</dt><dd>${esc(NY(r.cost))}</dd><dt>${esc(L('bp_days_l'))}</dt><dd>${esc(L('bp_days', { d: r.days }))}</dd>${r.how === 'mini' ? `<dt>${esc(L('bp_mini_l'))}</dt><dd>${r.score} → ${(r.mb >= 0 ? '+' : '') + r.mb}</dd>` : `<dt>${esc(L('bp_skip_rate'))}</dt><dd>${r.rate}%</dd>`}${r.rev ? `<dt>${esc(L('bp_rev_l'))}</dt><dd>${esc(L('bp_rev_v'))}</dd>` : ''}</dl>${r.capped ? `<small>${esc(L('bp_capped', { q: bp.q }))}</small>` : ''}</div></div>`;
  h += `<div class="lab">${esc(L('bp_name_l'))}</div><input class="nm" data-a="nm" maxlength="24" value="${esc(bp.nm)}" ${r.saved ? 'disabled' : ''}>`;
  h += `<div class="lab">${esc(L('bp_preview'))}</div>${bars(bp.sim)}`;
  if (r.saved) h += `<p class="note">${esc(L('bp_saved', { n: bp.nm }))}</p>`;
  return { body: h, l: btn('close', L('bp_close')), r: r.saved ? btn('sellBp', L('bp_sell_go'), bp.id, 1) : btn('saveBp', L('bp_save'), null, 1) };
};
async function finishDraw(how) {
  const c = UI.cfg, t = TECHX(c.t), p = G.p, m = UI.mini || miniNew(c);
  const sc = how === 'mini' ? miniScore(m) : 0, mb = how === 'mini' ? miniBonus(sc) : 0, k = calc(c, mb);
  if (!checksOk(c)) return msg(L('bp_chk_bad'), 1);
  if (p.money < k.fee + k.smp) return msg(L('bp_no_money', { v: fm(k.fee + k.smp) }), 1);
  if ((p.sta | 0) < TUNE.make.sta) return msg(L('bp_tired'), 1);
  if (c.sample) { if ((p.prods[t.prod.n] || 0) > 0) p.prods[t.prod.n]--; else p.money -= k.smp; }
  p.money -= k.fee;
  const ok = how === 'mini' ? true : Math.random() * 100 < k.rate;
  await passTime(k.days); gWork(k.days);
  if (!ok) { const w = weakest(c); UI.res = { ok: 0, weak: w ? pName(w, c.info) : '', cost: k.fee + k.smp }; UI.step = 6; news(L('bp_fail')); render(); return; }
  const cn = (city() || {}).name || '';
  k.mini = mb; const bp = toBp(c, k, L('bp_auto_nm', { c: cn, n: np(t.prod.n) }));
  let rev = 0;
  if (c.sample && !st().rev[t.id]) { st().rev[t.id] = 1; try { if (p.research && typeof techCost === 'function') { p.research[t.id] = (p.research[t.id] || 0) + Math.round(techCost(t) * TUNE.make.revBonus); rev = 1; } } catch (e) { } }
  UI.res = { ok: 1, bp, cost: k.fee + k.smp, fee: k.fee, days: k.days, how, score: sc, mb, rate: k.rate, capped: k.capped, rev };
  UI.step = 6; news(L('bp_ok', { n: np(t.prod.n), q: bp.q })); render();
}
function saveBp() {
  const r = UI.res, b = st(); if (!r || !r.ok || r.saved) return;
  if (b.book.length >= TUNE.make.bookMax) return msg(L('bp_book_full', { m: TUNE.make.bookMax }), 1);
  const inp = ROOT.querySelector('input.nm'); const nm = (inp && inp.value.trim()) || r.bp.nm;
  r.bp.nm = nm.slice(0, 24); b.book.push(r.bp); r.saved = 1;
  /* 첫 도설 의뢰(engbp_q01, 10-4): 공학자 첫 저장이면 종이·먹 값을 돌려받고 길잡이를 마침 */
  if (isEng() && !b.tut.q1) { b.tut.q1 = 1; b.tut.done = 1; const v = r.fee | 0; if (v > 0) G.p.money += v; news(L('bp_q1_done', { v: fm(v) })); return msg(L('bp_saved', { n: r.bp.nm }) + ' ' + L('bp_q1_done', { v: fm(v) })); }
  msg(L('bp_saved', { n: r.bp.nm }));
}

/* ---- 읽기 전용 도설 ---- */
VIEWS.bp = function () {
  const bp = st().book.find(x => x.id === UI.bpv); if (!bp) { UI.view = 'hub'; return VIEWS.hub(); }
  const t = TECHX(bp.t), info = { cat: bp.cat, sub: bp.sub, form: bp.form }, P = partsOf(info);
  const lines = (bp.pt || []).map(r => { const p = P.find(x => x.k === r[0]) || { k: r[0], n: r[0], m: [] }; const lv = [r[1], r[5]].filter((x, i) => i < (p.m || []).length); return `<div class="acard"><b>${esc(pName(p, info))}${r[2] > 1 ? ' ×' + r[2] : ''}</b> ${esc(lv.map((x, i) => mName(p.m[i], x | 0)).join(' + ') || L('bp_no_mat'))} · ${esc((r[3] || []).map(s => { const [o, ti] = String(s).split('@'); const O = DATA.ops[o]; return opName(o) + (O ? ' @' + (+ti >= 0 ? mcName(O.b, +ti) : L('bp_hand')) : ''); }).join(' → '))} → ${esc(L('bp_asm', { a: L('bp_asmL').split(',')[(+(String(r[4]).slice(1)) || 1) - 1] || r[4] }))}</div>`; }).join('');
  const h = `<div class="row">${prodIc(bp.t)}<b>${esc(bp.nm)}</b><span class="tg g${bp.gr}">${esc(GRN(bp.gr))} ${bp.q}</span></div><p class="note">${esc(L('bp_ro_note'))}</p>${bars(bp.sim || { dur: 0, use: 0, bea: 0 })}
    <div class="lab">${esc(L('bp_col_parts'))}</div><div class="alist">${lines}</div><p class="note">${esc(L('bp_ro_meta', { y: bp.y, m: bp.m, n: activeCt().filter(x => x.bp === bp.id).length, c: fm((bp.sim || {}).cost || 0) }))}</p>`;
  return { title: L('bp_title') + ' · ' + (t ? np(t.prod.n) : bp.t), body: h, l: btn('back', L('bp_prev')), r: (isEng() || bp.r2) ? btn('sellBp', L('bp_sell_go'), bp.id, 1, !!bp.excl) : '' };
};
/* ---- 넘기기 ---- */
VIEWS.sell = function () {
  const S = UI.sell, bp = st().book.find(x => x.id === S.bp), c = city();
  if (!bp) { UI.view = 'hub'; return VIEWS.hub(); }
  const t = TECHX(bp.t), ts = targetsAt(c, bp);
  let h = `<div class="row">${prodIc(bp.t)}<b>${esc(bp.nm)}</b><span class="tg g${bp.gr}">${esc(GRN(bp.gr))} ${bp.q}</span></div><p class="note">${esc(L('bp_sell_note'))}${ib(L('bp_why_share'))}</p>`;
  if (!ts.length) h += `<p>${esc(L('bp_sell_none', { c: (c || {}).name || '' }))}</p>`;
  h += `<div class="grid">${ts.map((x, i) => { const pct = sharePct(bp.gr, { excl: S.excl && x.co }); const est = Math.round(estUnits(t, x.co, c) * estPrice(t, c, bp.vm) * pct); return `<button class="card ${S.sel === i ? 'sel' : ''} ${x.ok ? '' : 'off'}" data-a="tgt" data-v="${i}" ${x.ok ? '' : 'disabled'}>${tile(x.wn, x.co ? '#76674f' : '#66744e')}<span class="cb"><b>${esc(x.wn)}</b><small>${esc(L('bp_share', { p: pctTxt(pct) }))} · ${esc(L('bp_est_month', { v: fm(est) }))}</small>${x.why ? `<small>${esc(x.why)}</small>` : ''}</span></button>`; }).join('')}</div>`;
  const selT = ts[S.sel];
  h += `<div class="chips"><button class="chip ${S.hag ? 'on' : ''}" data-a="hagT">${esc(L('bp_hag_t'))}</button>${selT && selT.co ? `<button class="chip ${S.excl ? 'on' : ''}" data-a="exclT">${esc(L('bp_excl_t'))}</button>` : ''}</div><p class="note">${esc(L('bp_hag_note'))}</p>`;
  return { title: L('bp_sell') + ' · ' + bp.nm, body: h, l: btn('back', L('bp_cancel')), r: btn('sellGo', L('bp_sell'), null, 1, !(selT && selT.ok)) };
};
/* ---- 셈 시험(E1) ---- */
let examTimer = null;
VIEWS.exam = function () {
  const E = UI.exam;
  if (!E) return { title: L('bp_exam_t'), body: HUB.exam(), l: btn('back', L('bp_prev')), r: '' };
  if (E.done) return { title: L('bp_exam_t'), body: `<div class="msg ${E.pass ? '' : 'bad'}">${esc(L(E.pass ? 'bp_exam_pass' : 'bp_exam_fail', { n: E.right, k: TUNE.entry.pass, d: TUNE.entry.retryDays }))}</div>`, l: btn('back', L('bp_prev')), r: E.pass ? btn('draw', L('bp_new_draw'), null, 1) : '' };
  const left = Math.max(0, Math.ceil((E.end - Date.now()) / 1000));
  const h = `<p class="note">${esc(L('bp_exam_time', { s: left }))}</p>${E.qs.map((q, i) => `<div class="pcard"><b>${i + 1}. ${esc(q.q)}</b><div class="chips">${q.ch.map((v, ci) => `<button class="chip ${q.pick === ci ? 'on' : ''}" data-a="eAns" data-v="${i}:${ci}">${esc(String(v))}</button>`).join('')}</div></div>`).join('')}`;
  return { title: L('bp_exam_t'), body: h, l: btn('examQuit', L('bp_quit')), r: btn('examDone', L('bp_exam_submit'), null, 1, !E.qs.every(q => q.pick != null)) };
};
function examGrade() {
  const E = UI.exam; if (!E || E.done) return; clearInterval(examTimer); examTimer = null;
  const right = E.qs.filter(q => q.pick === q.ans).length, b = st().entry; b.tries++;
  E.done = 1; E.right = right; E.pass = right >= TUNE.entry.pass;
  if (E.pass) { b.pass = 1; b.exam = 1; news('!' + L('bp_exam_pass_n')); checkR1(); } else b.next = (G.p.days | 0) + TUNE.entry.retryDays;
  render();
}

/* ---- 누르기 ---- */
async function onClick(e) {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const a = el.dataset.a, v = el.dataset.v;
  if (a === 'nm') return;
  if (UI.modal && !['myes', 'mno', 'mclose', 'hmul', 'hgo'].includes(a)) return;
  try { await ACT[a] && ACT[a](v, el); } catch (x) { console.error('[bp1211]', a, x); msg(String(x && x.message || x), 1); }
}
function onInput() { }
const ACT = {
  close: () => close(),
  info: v => { UI.modal = { info: UI.info[+v] }; render(); },
  mclose: () => { UI.modal = null; render(); },
  myes: () => { UI.modal = null; const f = modalRes; modalRes = null; render(); f && f(true); },
  mno: () => { UI.modal = null; const f = modalRes; modalRes = null; render(); f && f(false); },
  tab: v => { UI.tab = v; UI.msg = null; render(); },
  sub: v => { UI.sub = v; render(); },
  jtab: v => { UI.jtab = v; render(); },
  tutOff: () => { st().tut.off = 1; render(); },
  draw: () => { if (!(isEng() || st().entry.pass)) return msg(L('bp_only_eng'), 1); open('draw'); },
  back: () => { UI.view = 'hub'; UI.msg = null; render(); },
  cat: v => { UI.cat = v; render(); },
  pick: v => { const t = TECHX(v); if (!t) return; UI.cfg = newCfg(t); UI.mini = null; UI.res = null; render(); },
  next: () => { if (UI.step === 0 && !UI.cfg) return; UI.step = Math.min(5, UI.step + 1); UI.pop = null; UI.msg = null; if (UI.step === 5) UI.mini = null; render(); const b = ROOT.querySelector('#bpbody'); if (b) b.scrollTop = 0; },
  prev: () => { UI.step = Math.max(0, UI.step - 1); UI.pop = null; UI.msg = null; render(); },
  wheel: v => { UI.cfg.wheel = v; autoLink(UI.cfg); render(); },
  togPart: v => { const pc = UI.cfg.parts[v]; pc.on = pc.on ? 0 : 1; autoLink(UI.cfg); render(); },
  cnt: v => { const [k, d] = v.split(':'), p = partsOf(UI.cfg.info).find(x => x.k === k), r = cntRange(UI.cfg, p), pc = UI.cfg.parts[k]; pc.cnt = clamp(pc.cnt + (d === '+' ? (p.step || 1) : -(p.step || 1)), r[0], r[1]); render(); },
  color: v => { UI.cfg.color = v; render(); },
  deco: v => { UI.cfg.deco = v; render(); },
  lv: v => { const [k, si, Lv] = v.split(':'); UI.cfg.parts[k].lv[+si] = +Lv; render(); },
  op: v => { const [k, oi, ti] = v.split(':'); UI.cfg.parts[k].op[+oi] = +ti; render(); },
  nodePart: v => { UI.pop = UI.pop === v ? null : v; render(); },
  nodeAsm: v => { const n = nodes(UI.cfg)[+v]; UI.pop = n && n.parts[0] ? n.parts[0].k : null; render(); },
  sendTo: v => { const [k, i] = v.split(':'); UI.cfg.parts[k].to = +i; render(); },
  autoLink: () => { autoLink(UI.cfg); UI.pop = null; msg(L('bp_autolinked')); },
  miniOn: () => { UI.mini = miniNew(UI.cfg); UI.mini.on = 1; render(); },
  place: v => { const m = UI.mini; const want = m.order[m.placed.length]; if (v === want || (UI.cfg.parts[v] && UI.cfg.parts[want] && UI.cfg.parts[v].to === UI.cfg.parts[want].to && m.order.indexOf(v) >= m.placed.length && m.order.slice(m.placed.length).every((x, i, arr) => UI.cfg.parts[x].to >= UI.cfg.parts[want].to))) { if (v !== want) { const i = m.order.indexOf(v); m.order[i] = want; m.order[m.placed.length] = v; } m.placed.push(v); m.shake = null; } else { m.miss++; m.shake = v; } render(); },
  scale: v => { const [qi, ci] = v.split(':'); UI.mini.qs[+qi].pick = +ci; render(); },
  skipMini: async () => { if (!(await confirmBox(L('bp_skip_ask', { p: calc(UI.cfg).rate })))) return; await finishDraw('skip'); },
  finishMini: () => finishDraw('mini'),
  redraw: () => { UI.res = null; UI.mini = null; UI.step = 5; render(); },
  saveBp: () => saveBp(),
  viewBp: v => open('bp', v),
  sellBp: v => open('sell', v),
  tgt: v => { UI.sell.sel = +v; render(); },
  hagT: () => { UI.sell.hag = UI.sell.hag ? 0 : 1; render(); },
  exclT: () => { UI.sell.excl = UI.sell.excl ? 0 : 1; render(); },
  sellGo: async () => { const S = UI.sell, bp = st().book.find(x => x.id === S.bp); const x = targetsAt(city(), bp)[S.sel]; const ok = await sellTo(bp, x, { hag: S.hag, excl: S.excl }); if (ok) { UI.view = 'hub'; UI.tab = 'ledger'; render(); } },
  ctEnd: async v => { const ct = st().ct.find(x => x.id === v); if (!ct) return; if (!(await confirmBox(L('bp_ct_end_ask', { n: prodName(ct.t) })))) return; ct.end = ymNow(); ct.why = 'me'; if (ct.dir === 'in') delete st().lic[ct.t]; msg(L('bp_ct_ended', { n: prodName(ct.t) })); },
  rsGo: async v => { const [kd, key] = v.split(':'); await runRes(kd === 'proc' ? procNext(key) : matNext(key)); render(); },
  takeOff: async v => { const o = offersAt(city()).find(x => x.id === v); if (o) await takeOffer(o); render(); },
  jRef: async v => { if (!(await confirmBox(L('bp_jref_ask')))) return; const x = st().jobx; (x[v] = x[v] || {}).hide = 1; msg(L('bp_jref_done')); },
  jHag: v => { UI.modal = { hag: v, mul: null }; render(); },
  hmul: v => { UI.modal.mul = +v; render(); },
  hgo: async () => { const id = UI.modal.hag, mul = UI.modal.mul; UI.modal = null; const j = EBX().jobs().list.find(x => x.id === id); if (j) await haggleJob(j, mul); render(); },
  jTake: async v => { const E = EBX(); const j = E.jobs().list.find(x => x.id === v); if (!j) return; if (!(await confirmBox(L('bp_jtake_ask', { n: jobName(j), v: fm(j.fee.offer) })))) return; const ok = E.take(v); msg(ok ? L('bp_jtake_ok', { n: jobName(j) }) : L('bp_jtake_no'), !ok); },
  jStart: async v => { const E = EBX(); const ok = E.engStart(v); msg(ok ? L('bp_jstart_ok') : L('bp_jstart_no'), !ok); doRefresh(); },
  openBuild: () => { const c = city(); close(); try { typeof buildWin === 'function' && buildWin(c); } catch (e) { } },
  examGo: async () => {
    const e = st().entry; if (e.pass) return; if ((e.next | 0) > (G.p.days | 0)) return;
    if (G.p.money < TUNE.entry.fee) return msg(L('bp_no_money', { v: fm(TUNE.entry.fee) }), 1);
    if (!(await confirmBox(L('bp_exam_ask', { f: fm(TUNE.entry.fee) })))) return;
    G.p.money -= TUNE.entry.fee; UI.view = 'exam'; UI.exam = { qs: mkQs(), end: Date.now() + TUNE.entry.sec * 1000 };
    clearInterval(examTimer); examTimer = setInterval(() => { if (!UI.exam || UI.exam.done || UI.view !== 'exam' || !ROOT || ROOT.hidden) { clearInterval(examTimer); examTimer = null; return; } if (Date.now() >= UI.exam.end) examGrade(); else { const n = ROOT.querySelector('.bpb .note'); if (n) n.textContent = L('bp_exam_time', { s: Math.max(0, Math.ceil((UI.exam.end - Date.now()) / 1000)) }); } }, 1000);
    render();
  },
  eAns: v => { const [i, ci] = v.split(':'); UI.exam.qs[+i].pick = +ci; render(); },
  examDone: () => examGrade(),
  examQuit: async () => { if (!(await confirmBox(L('bp_exam_quit_ask')))) return; UI.exam.qs.forEach(q => { if (q.pick == null) q.pick = -1; }); examGrade(); },
  devEng: () => { G.p.prof = 'eng'; render(); }, devMoney: () => { G.p.money += 50000; render(); }, devMonth: () => { try { monthly(); } catch (e) { } render(); },
  devGates: () => { for (const id of ['furnace', 'road', 'industry', 'steam', 'eng_4_1', 'waterwheel', 'chem_steel', 'animal_4_2', 'distill']) if (TECHX(id) && !has(id)) G.p.techs.push(id); render(); }
};

/* =====================================================================
   게임에 붙이기 — 감싸기만(게임 파일 줄 고치기 없음)
   ===================================================================== */
const W = (name, mk0) => { const mk = f => { const g = mk0(f); try { g.__bp1211 = 1; } catch (e) { } return g; }; try { if (window.M23 && M23.wrap) return M23.wrap(name, mk); const f = window[name]; if (typeof f !== 'function') return false; const nf = mk(f); window[name] = nf; try { (0, eval)(name + '=window["' + name + '"]'); } catch (e) { } return true; } catch (e) { console.error('[bp1211] wrap', name, e); return false; } };
const HOOK = {};
function hookAll() {
  /* 건물 단추 */
  if (!HOOK.bAct) HOOK.bAct = W('bActions', f => function (id, c) {
    const A = f.apply(this, arguments);
    try {
      if (!Array.isArray(A) || !G || !G.p) return A;
      const eng = isEng(), r2 = !eng && st().entry.pass, aca = ['academy', 'gwana', 'school'].includes(id), shop = ['workshop', 'smith', 'metalworks', 'factory'].includes(id);
      if (!aca && !shop) return A;
      if (eng || r2) A.push({ l: L('bp_draw'), fn: () => open('draw'), note: eng ? L('bp_note_draw') : L('bp_note_draw_r2') });
      if (eng && shop) A.push({ l: L('bp_sell'), fn: () => open('hub', 'book'), note: L('bp_note_sell') });
      if (eng && (id === 'academy' || shop)) A.push({ l: L('bp_note_rs'), fn: () => open('hub', 'research'), note: L('bp_title') });
      if (eng && aca) A.push({ l: L('bp_tab_jobs'), fn: () => open('hub', 'jobs'), note: L('bp_note_jobs', { n: jobRows('new').length }) });
      if (!eng) A.push({ l: L('bp_take_bp'), fn: () => open('hub', 'offers'), note: L('bp_note_take') });
      if (!eng && aca && !st().entry.pass) A.push({ l: L('bp_exam_t'), fn: () => open('hub', 'exam'), note: L('bp_note_exam', { f: fm(TUNE.entry.fee) }) });
      if (st().ct.length || eng) A.push({ l: L('bp_ledger'), fn: () => open('hub', 'ledger'), note: L('bp_note_ledger', { n: activeCt().length }) });
    } catch (e) { console.error('[bp1211] bActions', e); }
    return A;
  });
  /* 옛 공방: 받은 도설로 연구 안 한 물건도 목록에(조립 공방 주인은 invList 로 받음) */
  if (!HOOK.craft) HOOK.craft = W('craftWin', f => function (c, home) {
    let add = []; try { const own = window.WS1210 && typeof WS1210.isOwner === 'function' && WS1210.isOwner(); if (!own) add = licAdd(); } catch (e) { }
    if (!add.length) return f.apply(this, arguments);
    const p = G.p, orig = p.techs; p.techs = orig.concat(add);
    try { return f.apply(this, arguments); } finally { p.techs = orig; }
  });
  if (!HOOK.inv) HOOK.inv = W('invList', f => function () { const a = f.apply(this, arguments); try { if (Array.isArray(a)) { const ids = new Set(a.map(t => t && t.id)); for (const id of licAdd()) if (!ids.has(id)) { const t = TECHX(id); t.__bp = 1; a.push(t); } } } catch (e) { } return a; });
  /* 수율 보너스: 만들기 확정 줄이 부르는 jobCraftBonus 를 감싸 도설 보너스를 따로 더함(+15% 와 서로 곱하지 않음) */
  if (!HOOK.bonus) { const prev = window.jobCraftBonus; window.jobCraftBonus = function (n, t) { let r = 0; try { r = typeof prev === 'function' ? (prev(n, t) | 0) : 0; } catch (e) { } try { r += bpBonus(n, t); } catch (e) { } try { pqAdd(t, (n | 0) + r); } catch (e) { } return r; }; HOOK.bonus = 1; }
  /* 장터 판매 → 받은 도설 계약의 이번 달 판매 수익(실제 받은 값) */
  if (!HOOK.press) HOOK.press = W('addPress', f => function (c, k, n) {
    try {
      if (typeof k === 'string' && k[0] === '#' && n > 0 && G && G.p && G.p.bp1211) {
        const nm = k.slice(1), b = st(); pqSell(c, nm, n); const cts = activeCt().filter(ct => ct.dir === 'in' && rawName(ct.t) === nm);
        for (const ct of cts) { const t = TECHX(ct.t); let cnt = n; if (ct.base > 0) { const u = Math.min(ct.base, cnt); ct.base -= u; cnt -= u; } if (cnt > 0) { const pr = typeof prodPrice === 'function' ? prodPrice(c, t) : t.prod.price; const a = b.acc[ct.id] || (b.acc[ct.id] = { n: 0, rev: 0 }); a.n += cnt; a.rev += pr * cnt; } }
      }
    } catch (e) { console.error('[bp1211] press', e); }
    return f.apply(this, arguments);
  });
  /* 월 정산: 원래 monthly(공방 회사 장부·의뢰 보수 정산 포함)가 끝난 뒤 */
  if (!HOOK.month) HOOK.month = W('monthly', f => function () { let before = null; try { const cm = G && G.p && G.p.wsCo && G.p.wsCo.months; before = cm && cm.length ? cm[cm.length - 1] : null; } catch (e) { } const r = f.apply(this, arguments); const go = () => { try { if (G && G.p) { st(); const s = settleMonth(); coRowMark(before, s ? s.outA : 0); checkR1(); } } catch (e) { console.error('[bp1211] month', e); } }; if (r && typeof r.then === 'function') r.then(go); else go(); return r; });
  /* R1: 실학 루트를 마치면 다음 판에 공학자 열림 */
  /* 달 알림 꼬리 「(개인정보 › 결산 보고…)」 → 끝 줄 ⓘ (master 1211 검수 1) */
  if (!HOOK.toast && typeof window.toast === 'function') {
    const f0 = window.toast;
    const w = function (t, ms) { const t2 = tipToast(t); const r = f0.call(this, t2, ms); try { const el = document.getElementById('toast'); if (el && t2 !== t) el.style.whiteSpace = 'pre-line'; } catch (e) { } return r; };   // noticeq1210 이 알림을 줄 세워 늦게 띄우므로 되돌리지 않음(줄바꿈 없는 알림은 그대로 보임)
    for (const k in f0) try { w[k] = f0[k]; } catch (e) { }
    w.__bp1211 = true; window.toast = w; HOOK.toast = 1;
  }
  if (!HOOK.unlock) HOOK.unlock = W('profUnlocked', f => function (id) { try { if (id === 'eng' && metaOpen()) return true; } catch (e) { } return f.apply(this, arguments); });
  /* 조립 공방(설계3): 납품 결과로 수율 보너스 + 설계3 훅 자리(설계3 이 부를 때만 효과) */
  try {
    const WS = window.WS1210;
    if (WS && !HOOK.ws) {
      HOOK.ws = 1;
      if (typeof WS.on === 'function') WS.on('result', out => { try { if (!out || !out.product || !(out.made > 0)) return; const t = (typeof TECHS !== 'undefined' ? TECHS : []).find(x => x && x.prod && x.prod.n === out.product); if (!t || has(t.id) && !st().lic[t.id]) return; if (out.pay > 0) { const b = st(); for (const ct of activeCt().filter(x => x.dir === 'in' && x.t === t.id)) { const a = b.acc[ct.id] || (b.acc[ct.id] = { n: 0, rev: 0 }); a.n += out.made; a.rev += out.pay; } }   /* 설계3 부탁 2: 납품 결과 pay 가 생기면 그 돈을 몫 셈에(장터 판매는 addPress 로 따로) */ const add = bpBonus(out.made, t); if (add > 0) { G.p.prods[out.product] = (G.p.prods[out.product] || 0) + add; out.bpBonus = add; } pqAdd(t, out.made + add); } catch (e) { } });
      if (WS.hooks && !WS.hooks.bp) WS.hooks.bp = S => { try { const t = S && S.t; const lic = t && st().lic[t.id]; if (!lic) return null; return { bp: lic.bp, q: lic.q, k: 1 + lic.q / 1000, matM: 1, qAdd: Math.min(TUNE.calc.qAddCap, lic.q >= 80 ? 3 : 0), plan: null }; } catch (e) { return null; } };
    }
  } catch (e) { }
}
/* 개인 메뉴 「도설」 */
function addBtn() {
  try {
    if (!G || !G.p || typeof COMMAND_DOM === 'undefined' || !COMMAND_DOM.personal || typeof commandButton !== 'function') return;
    const per = COMMAND_DOM.personal, have = per.querySelector('.bp1211b');
    const show = isEng() || isOwner() || st().entry.pass || st().ct.length > 0;
    if (!show) { if (have) have.remove(); return; }
    if (have) return; const b = commandButton(L('bp_title'), () => open('hub')); b.classList.add('bp1211b'); per.appendChild(b);
  } catch (e) { }
}
/* 공학자 지휘(1-12): 그 고을 기계 도설 품질 보정 값만 — 곱하는 곳은 eng1211 한 곳 */
function lead(c) {
  try {
    if (!isEng() || !c) return { bp: null, q: 0, bpMul: 1 };
    const here = window.ENG1211 && typeof ENG1211.engHere === 'function' ? ENG1211.engHere(c) : G.p.city === c.id; if (!here) return { bp: null, q: 0, bpMul: 1 };
    const best = st().book.filter(b => b.cat === 'mach' && (b.sub === 'lift' || b.sub === 'steam')).sort((a, b) => b.q - a.q)[0];
    if (!best) return { bp: null, q: 0, bpMul: 1 };
    return { bp: best.id, q: best.q, bpMul: 1 + clamp((best.q - TUNE.lead.from) / TUNE.lead.div, 0, TUNE.lead.max) };
  } catch (e) { return { bp: null, q: 0, bpMul: 1 }; }
}
function selfCheck() {
  let h = ''; try { h = hashStr(JSON.stringify(DATA)).toString(36); } catch (e) { }
  const miss = Object.keys(DATA.byTech).filter(id => !TECHX(id));
  return { ok: !DATA_HASH || h === DATA_HASH, hash: h, want: DATA_HASH, missTech: miss };
}

hookAll();
/* 공방 회사 창(#gbo-co)이 열리면 월 표에 「도설 값」 칸 */
(function coObs() { const go = () => { try { new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n && n.id === 'gbo-co') coTable(n); }).observe(document.body, { childList: true }); } catch (e) { } }; if (document.body) go(); else addEventListener('DOMContentLoaded', go); })();
if (window.M23 && Array.isArray(M23.after)) M23.after.push(addBtn); else setInterval(addBtn, 1500);
setTimeout(hookAll, 0);

window.BP1211 = {
  DATA, TUNE, L, st, open, close, calc, calcBp, newCfg, nodes, autoLink, checks, toBp, settleMonth, accNow, wear, sharePct, offersAt, takeOffer, targetsAt, sellTo,
  matNext, procNext, runRes, resolveRes, licAdd, bpBonus, lead, onQuest, known, vmFor, pqAdd, pqSell, coTable, settleNews, tipToast, selfCheck, silhakCount, checkR1, mkQs, jobRows, haggleJob, infoOf, partsOf, eraStep, prodPool,
  get book() { return st().book; }, version: 'bp1211b',
  _ui: UI, _act: ACT, _render: () => render()
};
})();
