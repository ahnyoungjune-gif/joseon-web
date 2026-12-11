f = r'C:\ai game\web\airms1126.js'
t = open(f, encoding='utf-8').read()
R = [
 ("good: '전투기', free: 'mil_7_1' }", "good: 1, free: 'mil_7_1' }"),
 ("good: '폭격기' }", "good: 1 }"),
 ("good: '제트 전투기' }", "good: 1 }"),
 ("// dev: 개발비, days: 개발 날수, make: 1대 값, req: 먼저 개발해야 할 기종, tech: 필요한 연구, good: 만든 것이 들어갈 짐 이름(부대 편성용), free: 이 연구가 있으면 개발 없이 바로",
  "// dev: 개발비, days: 개발 날수, make: 1대 값, req: 먼저 개발해야 할 기종, tech: 필요한 연구, good: 만든 것이 짐(부대 편성용)으로 들어감, free: 이 연구가 있으면 개발 없이 바로"),
 ("const planeMake = {\n  count: d => d.good ? (G.p.goods[d.good] || 0) : ((AIR().own || {})[d.k] || 0),\n  add: (d, n) => { if (d.good) G.p.goods[d.good] = (G.p.goods[d.good] || 0) + n;",
  "// 짐 이름은 언어마다 다르다: 전투기는 기존 「공군 비행대」가 쓰는 짐 이름, 폭격기·제트는 그 언어의 기종 이름\nconst goodOf = d => !d.good ? null : d.k === 'fighter' ? ((typeof UNIT !== 'undefined' && UNIT.air && UNIT.air.prod) || L('fighter')) : L(d.k);\nconst planeMake = {\n  count: d => d.good ? (G.p.goods[goodOf(d)] || 0) : ((AIR().own || {})[d.k] || 0),\n  add: (d, n) => { if (d.good) G.p.goods[goodOf(d)] = (G.p.goods[goodOf(d)] || 0) + n;"),
 ("if (!c || !G || !G.p || c.owner !== 'player' && !(G.p.home || []).includes(c.id) && !(c.bld || []).includes(id)) return A;",
  "if (!c || !G || !G.p || c.owner !== 'player') return A;   // 내 고을의 비행장·기지에서만"),
 ("UNITS.push({ k: 'bomber', c: 'bow', n: '폭격 비행대', pow: 55, cost: 40, prod: '폭격기', per: 4, air: 1, d: '궁병 계열 · 폭격기 1대에 4명 · 적진에 폭탄을 떨군다' },\n               { k: 'jetair', c: 'bow', n: '제트 비행대', pow: 70, cost: 50, prod: '제트 전투기', per: 1, air: 1, d: '궁병 계열 · 제트 전투기 1대에 조종사 1명 · 가장 빠르고 세다' });",
  "UNITS.push({ k: 'bomber', c: 'bow', n: L('bomber'), pow: 55, cost: 40, prod: L('bomber'), per: 4, air: 1, d: `${L('bomber')} ×1 = 4` },\n               { k: 'jetair', c: 'bow', n: L('jet'), pow: 70, cost: 50, prod: L('jet'), per: 1, air: 1, d: `${L('jet')} ×1 = 1` });"),
]
for a, b in R:
    assert t.count(a) == 1, a[:60]
    t = t.replace(a, b)
open(f, 'w', encoding='utf-8', newline='').write(t); print('ok')
