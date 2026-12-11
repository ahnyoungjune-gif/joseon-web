# spsearch1126.js: 소문을 단계(1~3)로 — 도시 도착 자동 소문 끄고(rumor1126.js 가 사람 눌러 듣기), 레이더 ? 는 2단계부터, 확률 보너스는 단계만큼
import re
f = r'C:\ai game\web\spsearch1126.js'
s = open(f, encoding='utf-8').read()
R = [
 ("const failP = () =>", "const rlv = id => +(RS()[id] || 0);   // 소문 단계 0~3 (rumor1126.js)\nconst rmul = id => { const l = rlv(id); return l >= 3 ? RUMOR_MUL : l >= 2 ? 1 + (RUMOR_MUL - 1) / 2 : 1; };\nconst failP = () =>"),
 ("(RS()[s.o.x[0]] ? RUMOR_MUL : 1)", "rmul(s.o.x[0])"),
 ("(RS()[o.x[0]] ? RUMOR_MUL : 1)", "rmul(o.x[0])"),
 ("const nm = Species1124.name(o.x[0]), known = RS()[o.x[0]];", "const nm = Species1124.name(o.x[0]), known = rlv(o.x[0]) >= 3;"),
 ("  RS()[o.x[0]] = 1;\n", "  RS()[o.x[0]] = 3;\n"),
 ("for (const o of W.list) if (rs[o.x[0]]) { const [x, y] = toXY(o.dx, o.dy);",
  "for (const o of W.list) if (rlv(o.x[0]) >= 2) { let [x, y] = toXY(o.dx, o.dy); if (rlv(o.x[0]) < 3) { const a = hsh(o.x[0] + 'z') * 6.28; x += Math.cos(a) * 22; y += Math.sin(a) * 22; g.save(); g.setLineDash([4, 4]); g.strokeStyle = 'rgba(255,225,120,.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 30, 0, 6.28); g.stroke(); g.restore(); g.lineWidth = 3; g.strokeStyle = 'rgba(30,20,10,.8)'; }"),
 ("function arrive(c) {\n  if (!hasG() || !c || typeof c.lat !== 'number') return;",
  "function arrive(c) {\n  return;   // 11/26 08:06 사용자: 소문은 마을 사람을 눌러 들어서 점점 정확해지게 → rumor1126.js\n  if (!hasG() || !c || typeof c.lat !== 'number') return;"),
 ("window.SpSearch1126 = { open, arrive, close };", "window.SpSearch1126 = { open, arrive, close, cands, RS, rlv, dirName, distName, hsh, SEARCH_PAD, RUMOR_PAD };"),
]
for a, b in R:
    assert a in s, a[:50]
    s = s.replace(a, b)
open(f, 'w', encoding='utf-8', newline='\n').write(s)
print('patched')
