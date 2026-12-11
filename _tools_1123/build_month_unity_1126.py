# -*- coding: utf-8 -*-
# 11/26 공사 한 달 규칙 — 유니티(Town_Paper1126.cs + JTown.cs 연결)
import os, shutil
BK = r'C:\이전판_보관\유니티코드\1126buildmonth'; os.makedirs(BK, exist_ok=True)
S = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Scripts'
TP = os.path.join(S, 'Town_Paper1126.cs'); JT = os.path.join(S, r'JoseonMain\View\JTown.cs')
for f in (TP, JT): shutil.copy2(f, os.path.join(BK, os.path.basename(f)))

t = open(TP, encoding='utf-8-sig').read()
old_c = "const int PAPER_MIN = 3, PAPER_MAX = 12, PAPER_COST_DAY = 400;"
new_c = ("public static Func<IList<string>> PaperTechs;                      // 연구한 기술 (웹의 p.techs)\n"
         "const int PAPER_BASE = 30, PAPER_MIN = 5;                           // 11/26: 기본 한 달, 최소 5일\n"
         "const float ARCH_CUT = 0.04f, CRANE_CUT = 0.08f, MIN_RATE = 0.35f;  // 건축 연구마다 4%, 거중기 8% 빨라짐\n"
         "static readonly (float lim, float mul)[] HI_STEPS = { (8000, 2.0f), (5000, 1.6f), (2000, 1.25f) };   // 비싼(고테크) 건물일수록 느리게\n")
old_l = "Mathf.Clamp(Mathf.RoundToInt(c / PAPER_COST_DAY), PAPER_MIN, PAPER_MAX)"
new_l = "PaperDur(c)"
assert t.count(old_c) == 1 and t.count(old_l) == 1
t = t.replace(old_c, new_c).replace(old_l, new_l)
fn = ("\n// 공사 날수: 30일 × 고테크 배율 × 건축 기술 속도 (웹 papercraft1126.js durOf 와 같은 식)\n"
      "static int PaperDur(float cost)\n{\n"
      "    float mul = 1f, rate = 1f;\n"
      "    foreach (var (lim, m) in HI_STEPS) if (cost >= lim) { mul = m; break; }\n"
      "    var t = PaperTechs?.Invoke();\n"
      "    if (t != null) { int arch = 0; foreach (var x in t) if (x != null && x.StartsWith(\"arch_\")) arch++; rate = Math.Max(MIN_RATE, 1f - ARCH_CUT * arch - (t.Contains(\"eng_2_2\") ? CRANE_CUT : 0f)); }\n"
      "    return Math.Max(PAPER_MIN, Mathf.RoundToInt(PAPER_BASE * mul * rate));\n}\n")
i = t.find("static readonly HashSet<string> PAPER_SKIP")
j = t.find("\n", i) + 1
t = t[:j] + fn + t[j:]
open(TP, 'w', encoding='utf-8-sig', newline='').write(t)

j_ = open(JT, encoding='utf-8-sig').read()
o = "MallangPort.Town.PaperStore = () => G?.p?.bc1126;"
assert j_.count(o) == 1
j_ = j_.replace(o, o + " MallangPort.Town.PaperTechs = () => G?.p?.techs;")
open(JT, 'w', encoding='utf-8-sig', newline='').write(j_)
print('ok')
