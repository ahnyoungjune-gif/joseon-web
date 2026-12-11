# -*- coding: utf-8 -*-
# 1회용: qsys.src.js 에 행동 재기·직업 전용 틀·특기 수입·직업 43개를 더한다
import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qsys.src.js'); s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a)); s = s.replace(a, b)
# 1) 직업 목록 43 + 명사 별칭 + 전용 행동 표
rep("const JOBS = ['chem',", "const JOBS = ['singer', 'painter', 'shaman', 'thief', 'police', 'monk', 'haenyeo', 'cook', 'interp', 'trainer', 'swordsman', 'chem',")
rep("const r10 = x =>", """/* 새 직업 11개는 글을 새로 만들지 않고 비슷한 직업의 명사 8개를 빌려 쓴다 */
const NOUN_ALIAS = { singer: 'hostess', painter: 'craft', shaman: 'taoist', thief: 'conman', police: 'memory', monk: 'taoist', haenyeo: 'sailor', interp: 'memory', trainer: 'animal', cook: 'barowner', swordsman: 'sword' };
/* 이미 있는 직업 전용 행동으로 재는 직업: pAct(전용 일) · hunt(사냥) · voyage(뱃길). 이런 직업은 장마다 절반을 이 틀로 */
const SPECIAL = { singer: 'pact', painter: 'pact', shaman: 'pact', thief: 'pact', police: 'pact', monk: 'pact', haenyeo: 'pact', cook: 'pact', interp: 'pact', trainer: 'hunt', tiger: 'hunt', sailor: 'voyage', captain: 'voyage' };
const r10 = x =>""")
rep("    default: return 1 + (c >= 7 ? 1 : 0) + t;   // ret\n", "    case 'pact': case 'hunt': case 'voyage': return 1 + Math.floor(c * 0.9) + t;\n    default: return 1 + (c >= 7 ? 1 : 0) + t;   // ret\n")
rep("    const c = Math.floor(q / CH_LEN), j = q % CH_LEN, metric = cat[(j + c) % 8];\n", "    const c = Math.floor(q / CH_LEN), j = q % CH_LEN, sp = SPECIAL[job];\n    const metric = sp && j % 2 === 0 ? sp : cat[(j + c) % 8];\n")
rep("function nounOf(job, idx) { const L = String(raw('jn_' + (JOBS.includes(job) ? job : 'none'))).split('|');", "function nounOf(job, idx) { const jk = NOUN_ALIAS[job] || job; const L = String(raw('jn_' + (JOBS.includes(jk) ? jk : 'none'))).split('|');")
# 2) 첫걸음 목록과 글 키
a = s.index("const INTRO = ["); b = s.index("\n", a)
s = s[:a] + "const INTRO = [['talk', 1], ['work', 1], ['earn', 20], ['moves', 1], ['ask', 1], ['met', 1], ['build', 1], ['solved', 1], ['earn', 60], ['talk', 3], ['work', 3], ['fame', 3], ['tech', 1], ['moves', 3], ['met', 2], ['earn', 150], ['build', 2], ['ret', 1], ['hunt', 1], ['solved', 2], ['tech', 2], ['talk', 6], ['earn', 400], ['fame', 10], ['met', 4], ['work', 8], ['build', 3], ['battles', 1], ['earn', 1000], ['ret', 2]];" + s[b:]
rep("if (a.lane === 'intro') return tx('iq' + (a.k + 1));", "if (a.lane === 'intro') return tx('iq_' + a.metric + '_' + a.n);")
rep("if (a.lane === 'intro') return tx('id' + (a.k + 1));", "if (a.lane === 'intro') return tx('id_' + a.metric + '_' + a.n);")
# 3) 행동 재기
rep("case 'solved': return +p.solved || 0;", "case 'talk': case 'work': case 'ask': case 'hunt': case 'pact': case 'voyage': return (S().cnt || {})[k] || 0;\n    case 'solved': return +p.solved || 0;")
rep("const REL = { earn: 1,", "const REL = { talk: 1, work: 1, ask: 1, hunt: 1, pact: 1, voyage: 1, earn: 1,")
rep("lastCity: null, lastM: null, townD: 0, ach: {} };", "lastCity: null, lastM: null, townD: 0, ach: {}, cnt: {} };")
rep("  return s;\n}\nconst prof =", "  if (!s.cnt) s.cnt = {};\n  return s;\n}\nconst prof =")
# 4) 특기 수입
rep("const perkPct = () =>", "const specialPct = () => { const s = S(), j = prof(); return s.sp[j + '10'] ? 0.5 : s.sp[j + '5'] ? 0.25 : 0; };\nconst perkPct = () =>")
# 5) 감싸기: 행동 세기 + 특기 수입
a = s.index("      if (typeof fight === 'function' && !fight.__lq1209) {")
add = """      const wrapAct = (name, key, bonus) => {
        const f = window[name]; if (typeof f !== 'function' || f.__lq1209) return;
        const w = async function () {
          let m0 = 0; try { m0 = +G.p.money || 0; } catch (e) {}
          const r = await f.apply(this, arguments);
          try { if (hasG()) { const c = S().cnt; c[key] = (c[key] || 0) + 1; if (bonus) { const g = (+G.p.money || 0) - m0, sp = specialPct(); if (g > 0 && sp > 0) G.p.money += Math.round(g * sp); } } } catch (e) {}
          return r;
        };
        for (const k of Object.keys(f)) { try { w[k] = f[k]; } catch (e) {} }
        w.__lq1209 = true; window[name] = w;
      };
      wrapAct('talk', 'talk', false); wrapAct('work', 'work', true); wrapAct('hunt', 'hunt', false); wrapAct('pAct', 'pact', true); wrapAct('tradeVoyage', 'voyage', false);
      try { const H = window.Helper1209; if (H && typeof H.open === 'function' && !H.open.__lq1209) { const o = H.open; const w = function () { try { if (hasG()) { const c = S().cnt; c.ask = (c.ask || 0) + 1; } } catch (e) {} return o.apply(this, arguments); }; w.__lq1209 = true; H.open = w; } } catch (e) {}
"""
s = s[:a] + add + s[a:]
# 6) 아이콘 몇 개
rep("  town: '<path d=\"M12 20s-7", "  talk: '<path d=\"M4 5h16v11H9l-5 4z\"/><path d=\"M8 9h8M8 12h5\"/>', work: '<path d=\"M14 4l6 6-3 3-6-6zM13 8L4 17l3 3 9-9\"/>', ask: '<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.7M12 17v.5\"/>', hunt: '<path d=\"M5 19L19 5M14 5h5v5M4 14c4-1 6 1 6 5\"/>', pact: '<path d=\"M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z\"/>', voyage: '<path d=\"M3 15h18l-3 4H6zM12 4v11M12 5l6 8h-6\"/>',\n  town: '<path d=\"M12 20s-7")
open(p, 'w', encoding='utf-8').write(s); print('ok')
