# quest1209.src.js: 「수도로 돌아가기」 → 「수도를 맡길 사람 정하기」(누르면 고르기 창)
import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'quest1209.src.js')
s = open(p, encoding='utf-8').read()
rep = [
("const CAP_WARN_DAYS = 10, CAP_RISK_DAYS = 30;", "/* 수도를 맡길 사람: 왕이 수도를 비웠는데 아직 안 정했으면 띠에 — 누르면 politics1207 의 고르기 창 */"),
("""   · 수도 비움(왕): 10일 넘게 비우면 「수도로 돌아가기」, 위험 시작(30일)까지 남은 날. 돌아가면 사라짐.""",
 """   · 수도 비움(왕): 원정 중 수도를 맡길 사람을 안 정했으면 「수도를 맡길 사람 정하기」, 누르면 고르기 창. 정하면 사라짐."""),
]
for a, b in rep:
    assert a in s, a[:40]; s = s.replace(a, b)
# 줄 바꾸기
i = s.index("  if (P && G.king && (+P.away || 0) >= CAP_WARN_DAYS)")
j = s.index('\n', i)
s = s[:i] + "  if (P && G.king && (+P.away || 0) > 0 && window.Politics1207 && typeof window.Politics1207.regentDecided === 'function' && !window.Politics1207.regentDecided()) out.push({ id: 'ev_regent', ic: 'ret', t: QT('ev_regent'), n: '', left: null, tip: QD('ev_regent'), act: 'regent' });" + s[j:]
a = "    const r = ev.target.closest('.qs-row'); if (r) { showPop(r.dataset.id, r.dataset.tip || ''); ev.stopPropagation(); }"
b = """    const r = ev.target.closest('.qs-row'); if (!r) return; ev.stopPropagation();
    if (r.dataset.act === 'regent' && window.Politics1207 && typeof window.Politics1207.pickRegent === 'function' && !busyNow()) { openId = null; if (pop) pop.hidden = true; window.Politics1207.pickRegent().then(() => render()).catch(() => {}); return; }
    showPop(r.dataset.id, r.dataset.tip || '');"""
assert a in s; s = s.replace(a, b)
a = """'<div class="qs-row" data-id="' + esc(r.id) + '" data-tip="' + esc(r.tip) + '">"""
b = """'<div class="qs-row' + (r.act ? ' qs-act' : '') + '" data-id="' + esc(r.id) + '" data-tip="' + esc(r.tip) + '"' + (r.act ? ' data-act="' + esc(r.act) + '"' : '') + '>"""
assert a in s; s = s.replace(a, b)
a = "#qs1209 .qs-d.warn{background:#c2361b}"
assert a in s; s = s.replace(a, a + "\n#qs1209 .qs-row.qs-act{border-color:#b8432f;box-shadow:0 2px 0 rgba(58,36,20,.55),inset 0 0 0 1px rgba(184,67,47,.45)}\n#qs1209 .qs-row.qs-act .qs-t{color:#8a2a1a}")
# sig 에 act 포함되게 그대로 두어도 id 로 구분됨
open(p, 'w', encoding='utf-8', newline='\n').write(s); print('ok')
