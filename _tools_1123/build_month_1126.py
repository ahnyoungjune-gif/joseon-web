# -*- coding: utf-8 -*-
# 11/26 16:42 사용자: 「건물 하나가 건설되는데 한 달 정도로. 건설 기술 개발될수록 적어지고 고테크 건물은 좀 더 느리게」
# papercraft1126 의 공사 날수(옛: 건설비 400냥마다 하루, 3~12일)를 바꾼다. 웹 두 곳 + 체험판(evnote1126.js 덩어리).
import os, re, shutil
BK = r'C:\이전판_보관\웹코드\1126buildmonth'; os.makedirs(BK, exist_ok=True)
FILES = [r'C:\ai game\web\papercraft1126.js', r'C:\game project\조선입지전\papercraft1126.js', r'C:\시간여행조선전데모\체험판\evnote1126.js']
OLD_C = "const MIN_DAYS = 3, MAX_DAYS = 12, COST_PER_DAY = 400;   // 건설비 400냥마다 하루"
NEW_C = ("const BASE_DAYS = 30, MIN_DAYS = 5;   // 11/26: 기본 한 달\n"
         "const ARCH_CUT = 0.04, CRANE_CUT = 0.08, MIN_RATE = 0.35;   // 건축 연구 하나마다 4%, 거중기 8% 빨라짐(최대 65%)\n"
         "const HI_STEPS = [[8000, 2.0], [5000, 1.6], [2000, 1.25]], ERA_SLOW = 0.15;   // 비싼·늦은 시대 건물일수록 느리게")
OLD_F = re.compile(r"function durOf\(b\) \{[^\n]*\}")
NEW_F = ("function durOf(b) {\n"
         "  let c = 0, mult = 1, rate = 1;\n"
         "  try { c = (BUILD_COST && BUILD_COST[b]) || (BUILD && BUILD[b] && BUILD[b].cost) || 0; } catch (e) {}\n"
         "  for (const [lim, m] of HI_STEPS) if (c >= lim) { mult = m; break; }\n"
         "  try { const rq = typeof BUILD_REQ !== 'undefined' && BUILD_REQ[b]; const era = rq ? +((String(rq).match(/_(\\d+)_\\d+$/) || [])[1] || 0) : 0; if (rq) mult = Math.max(mult, 1 + ERA_SLOW * era); } catch (e) {}\n"
         "  try { const t = (G && G.p && G.p.techs) || []; const arch = t.filter(x => /^arch_/.test(x)).length; rate = Math.max(MIN_RATE, 1 - ARCH_CUT * arch - (t.includes('eng_2_2') ? CRANE_CUT : 0)); } catch (e) {}\n"
         "  return Math.max(MIN_DAYS, Math.round(BASE_DAYS * mult * rate));\n"
         "}")
for f in FILES:
    t = open(f, encoding='utf-8').read()
    n1 = t.count(OLD_C); n2 = len(OLD_F.findall(t))
    if n1 != 1 or n2 != 1: print('skip', f, n1, n2); continue
    shutil.copy2(f, os.path.join(BK, os.path.basename(f) + '_' + str(abs(hash(f)) % 1000)))
    t = t.replace(OLD_C, NEW_C); t = OLD_F.sub(lambda m: NEW_F, t)
    t = t.replace('공사 날수: 건설비에 따라 3~12일.', '공사 날수: 기본 한 달(30일). 건축 연구·거중기로 줄고, 비싼·늦은 시대 건물은 더 걸림(11/26).')
    open(f, 'w', encoding='utf-8', newline='').write(t); print('ok', f)
