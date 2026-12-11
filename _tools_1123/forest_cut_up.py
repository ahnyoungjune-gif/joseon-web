# 11/24 사용자: 「나무하기를 하면 숲이 늘어나야지」 — 나무하기 = 솎아베기·가지치기로 숲을 가꾸는 일
# 웹 forest1123.js (네 폴더) + 유니티 ENG_Forest1123.cs : 나무하기 → 숲 +0.5 (나무꾼 +1)
import os, shutil, glob, sys
sys.stdout.reconfigure(encoding='utf-8')
BAK = r"C:\ai game\web\_bak_1123b\forest_cut_up"; os.makedirs(BAK, exist_ok=True)
def rep(p, pairs, tag):
    t = open(p, encoding='utf-8-sig').read()
    for a, b in pairs:
        if a not in t: print('MISS', p, a[:50]); return
        t = t.replace(a, b)
    shutil.copy2(p, os.path.join(BAK, tag + '_' + os.path.basename(p)))
    open(p, 'w', encoding='utf-8').write(t); print('ok', p)

JS = [
 ("나무하기: 숲 −1 (나무꾼은 골라 베어 −0.5).", "나무하기: 솎아베기·가지치기라 숲 +0.5 (나무꾼은 +1) — 11/24 사용자."),
 ("const LOG_CUT = 1, LOG_CUT_WOOD = 0.5;                      // 나무하기로 줄어드는 숲",
  "const LOG_CUT = 0.5, LOG_CUT_WOOD = 1;                      // 나무하기(솎아베기)로 늘어나는 숲"),
 ("c.m23forest = Math.max(5, forest(c) - (hasProf('wood') ? LOG_CUT_WOOD : LOG_CUT));",
  "c.m23forest = Math.min(100, forest(c) + (hasProf('wood') ? LOG_CUT_WOOD : LOG_CUT));"),
]
srcs = [r"C:\ai game\web\_tools_1123\forest1123.js", r"C:\ai game\web\forest1123.js", r"C:\game project\조선입지전\forest1123.js",
        r"C:\시간여행조선전데모\체험판\forest1123.js", r"C:\ai game\web\체험판_18개언어_1120\forest1123.js"]
for i, p in enumerate(srcs):
    if os.path.exists(p): rep(p, JS, 'w%d' % i)

cs = glob.glob(r"C:\game project\JoseonArenaUnity\Assets\**\ENG_Forest1123.cs", recursive=True)[0]
rep(cs, [
 ("//  · 나무하기: 숲 -1 (나무꾼은 -0.5)", "//  · 나무하기: 솎아베기·가지치기라 숲 +0.5 (나무꾼은 +1) — 11/24 사용자"),
 ("const double CUT_LOSS = 1, CUT_LOSS_WOOD = 0.5;", "const double CUT_GAIN = 0.5, CUT_GAIN_WOOD = 1;   // 나무하기(솎아베기)로 늘어나는 숲"),
 ("/// <summary>나무하기를 하면 숲이 조금 준다</summary>", "/// <summary>나무하기(솎아베기)를 하면 숲이 조금 늘어난다</summary>"),
 ("c.m23forest = Math.Max(0, Of(c) - (TOWN.hasProf(p, \"wood\") ? CUT_LOSS_WOOD : CUT_LOSS));",
  "c.m23forest = Math.Min(FOREST_MAX, Of(c) + (TOWN.hasProf(p, \"wood\") ? CUT_GAIN_WOOD : CUT_GAIN));"),
], 'u')
