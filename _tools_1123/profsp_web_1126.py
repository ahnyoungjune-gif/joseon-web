# 11/26 사용자: 동식물과 관련된 학자 직업은 동식물 발견에 플러스 효과 — 웹 두 곳 (species1124.js 발견 범위, explore1124.js 발견 보상)
# 생물학자(bio) 모든 생물 ×2 · 범위 ×1.5 / 축산학자(animal) 동물 ×1.5 · 범위 ×1.3 / 농학자(agri) 식물 ×1.5 · 범위 ×1.3 / 생리학자(physio) 모든 생물 ×1.3
import os, shutil
BK = r'C:\이전판_보관\웹코드\1126profsp'; os.makedirs(BK, exist_ok=True)
HELP = ("window.ProfSp1126 = function (kind) {   // 1126: 직업별 생물 발견 보너스 [보상 배율, 발견 범위 배율]\n"
        "  try { const pf = G && G.p && G.p.prof; if (pf === 'bio') return [2, 1.5]; if (pf === 'animal' && kind === 'a') return [1.5, 1.3];\n"
        "    if (pf === 'agri' && kind === 'p') return [1.5, 1.3]; if (pf === 'physio') return [1.3, 1]; } catch (e) { } return [1, 1]; };\n")
SP = [("if (Math.hypot(x[1] - lat, (x[2] - lon) * Math.cos(lat * Math.PI / 180)) > x[3] + extra) continue;",
       "if (Math.hypot(x[1] - lat, (x[2] - lon) * Math.cos(lat * Math.PI / 180)) > x[3] * (window.ProfSp1126 ? ProfSp1126(x[4])[1] : 1) + extra) continue;")]
EX = [("  const nm = itName(it); const hw = L('ex_how_' + how);\n  let gain = '';",
       "  const nm = itName(it); const hw = L('ex_how_' + how);\n  let gain = '';\n"
       "  const _spk = it.k === 'lm' ? null : ((window.Species1124 && Species1124.list().find(x => x[0] === it.sid)) || [])[4];\n"
       "  const pm = it.k === 'lm' || !window.ProfSp1126 ? 1 : ProfSp1126(_spk)[0];   // 1126 직업 보너스(생물학자 등)"),
      ("addResearchMB(it.sc * GAIN_SELF.resMul * SP_MB_MUL)", "addResearchMB(it.sc * GAIN_SELF.resMul * SP_MB_MUL * pm)"),
      ("addResearchMB(it.sc * GAIN_NATION.resMul * SP_MB_MUL)", "addResearchMB(it.sc * GAIN_NATION.resMul * SP_MB_MUL * pm)"),
      ("const au = Math.round(it.sc * (Z.has[it.sid] ? AUTH_SP_ZOO : AUTH_SP) / AUTH_DIV);", "const au = Math.round(it.sc * pm * (Z.has[it.sid] ? AUTH_SP_ZOO : AUTH_SP) / AUTH_DIV);")]
for R in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    for fn, reps, pre in (('species1124.js', SP, HELP), ('explore1124.js', EX, None)):
        p = os.path.join(R, fn); s = open(p, encoding='utf-8', newline='').read(); o = s; nl = '\r\n' if '\r\n' in s else '\n'
        for a, b in reps:
            a2, b2 = a.replace('\n', nl), b.replace('\n', nl)
            if b2 in s: continue
            if a2 not in s: print('NO MATCH', R, fn, a[:50]); continue
            s = s.replace(a2, b2, 1)
        if pre and 'window.ProfSp1126' not in s: s = pre.replace('\n', nl) + s
        if s != o: shutil.copy2(p, os.path.join(BK, R.replace(':', '').replace('\\', '_')[-14:] + '_' + fn)); open(p, 'w', encoding='utf-8', newline='').write(s); print('ok', R, fn)
