// 설계7 12/08: 외부 검토 1-2·1-3 밸런스 모의(전/후). 실행: node balance_sim.js [--md]
// 1-2 산 위 건축(mountain1207)·자연 불가사의(natwonder1207) 를 본편 시설(citypatch1130, 배경 공사) 과 같은 잣대로: 24개월 동안 오르는 고을 수치·명성, 1000냥당 효율, 주인공이 묶이는 날
// 1-3 파천 의병 봉기(joseonfall1207) 해마다 봉기 횟수, 근왕병 병력 복리 · 명분 배틀(yuhak1207) 직접 졌을 때 구제 승률
const fs = require('fs'), path = require('path');
const web = path.join(__dirname, '..');
const src = f => fs.readFileSync(path.join(web, f), 'utf8');
const MD = process.argv.includes('--md');
let seed = 7; const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const f1 = v => (Math.round(v * 10) / 10).toString(), f2 = v => v.toFixed(2);
const out = s => console.log(s);

/* ---------- 1-2 ---------- */
const MONTHS = 24, MT_GAIN = 0.3;
const MT_BEFORE = [['봉수대', 3000, 20, { safe: 1, mind: 0.3 }, 10], ['산성', 9000, 45, { safe: 1.5, wall: 1.2 }, 25], ['산사', 6000, 30, { mind: 1.2, san: 0.8, edu: 0.5 }, 20], ['누정', 4000, 20, { edu: 1, mind: 0.8 }, 12], ['약초원', 3500, 15, { san: 1.2, biz: 0.7 }, 8]];
function mtNow() {   // 지금 파일 값
  const s = src('mountain1207.js'); const m = s.match(/const TYPES = \[([\s\S]*?)\n  \];/); const rows = [];
  for (const r of m[1].split('\n')) { const x = r.match(/\['(mt_\w+)', (\d+), (\d+), (\{[^}]*\}), \{[^}]*\}, (\d+)\]/); if (x) rows.push([x[1], +x[2], +x[3], eval('(' + x[4] + ')'), +x[5]]); }
  return rows;
}
const NAMES = { mt_beacon: '봉수대', mt_fort: '산성', mt_temple: '산사', mt_pavilion: '누정', mt_herb: '약초원' };
const mtBg = () => /consPend|공사를 시작/.test(src('mountain1207.js'));
function cp1130() {   // 본편 시설 기준(배경 공사, 완공 때 수치 한 번)
  const s = src('citypatch1130.js'), re = /\{id:'(\w+)', n:'([^']*)', spr:'\w+', inn:'\w+', cost:(\d+), days:(\d+), fx:\{([^}]*)\}/g; const rows = []; let x;
  while ((x = re.exec(s))) { const pts = x[5].split(',').reduce((a, kv) => a + (+kv.split(':')[1] || 0), 0); rows.push({ n: x[2], cost: +x[3], days: +x[4], pts }); }
  return rows;
}
function nwNow() { const s = src('natwonder1207.js'); return { d: +s.match(/DESIGNATE_COST = (\d+)/)[1], b: +s.match(/BUILD_COST = (\d+)/)[1], fd: +s.match(/FAME_DESIGNATE = (\d+)/)[1], fb: +s.match(/FAME_BUILD = (\d+)/)[1] }; }
function part12() {
  const cp = cp1130(), cpEff = cp.reduce((a, r) => a + r.pts / r.cost * 1000, 0) / cp.length, cpCost = cp.reduce((a, r) => a + r.cost, 0) / cp.length;
  out(`\n### 1-2 산 위 건축 · 자연 불가사의 (${MONTHS}개월 기준)\n본편 시설(citypatch1130) ${cp.length}종 평균: 비용 ${Math.round(cpCost).toLocaleString()}냥 · 배경 공사(주인공 0일) · 1000냥당 수치 ${f2(cpEff)} · 명성 0\n`);
  out('| 건물 | 비용 전→후 | 주인공이 묶이는 날 전→후 | 24개월 수치 | 1000냥당 수치 전→후 (본편 ' + f2(cpEff) + ') | 완공 명성 |\n|---|---|---|---|---|---|');
  const now = mtNow(), bg = mtBg();
  MT_BEFORE.forEach((b, i) => {
    const a = now[i], pts = Object.values(a[3]).reduce((x, y) => x + y, 0) * MT_GAIN * MONTHS;
    out(`| ${b[0]} | ${b[1].toLocaleString()} → ${a[1].toLocaleString()} | ${b[2]} → ${bg ? 1 : a[2]} (${bg ? '공사 ' + a[2] + '일 배경' : '그대로'}) | ${f1(pts)} | ${f2(pts / b[1] * 1000)} → ${f2(pts / a[1] * 1000)} | ${a[4]} |`);
  });
  const nb = { d: 2000, b: 5000, fd: 40, fb: 40 }, nn = nwNow();
  out(`\n| 자연 불가사의(10곳) | 전 | 후 |\n|---|---|---|\n| 지정 비용 · 명성 | ${nb.d.toLocaleString()}냥 · +${nb.fd} (1000냥당 명성 ${f1(nb.fd / nb.d * 1000)}) | ${nn.d.toLocaleString()}냥 · +${nn.fd} (${f1(nn.fd / nn.d * 1000)}) |\n| 개발 비용 · 명성 | ${nb.b.toLocaleString()}냥 · +${nb.fb} (${f1(nb.fb / nb.b * 1000)}) | ${nn.b.toLocaleString()}냥 · +${nn.fb} (${f1(nn.fb / nn.b * 1000)}) |\n| 10곳 모두 | ${((nb.d + nb.b) * 10).toLocaleString()}냥 · 명성 +${(nb.fd + nb.fb) * 10} | ${((nn.d + nn.b) * 10).toLocaleString()}냥 · 명성 +${(nn.fd + nn.fb) * 10} |\n| 견줄 것 | 과거 장원 명성 +50(해마다 1번·하루) · 대회 우승 명성 | |`);
}

/* ---------- 1-3 ---------- */
function fallNow() { const s = src('joseonfall1207.js'); return { p: +s.match(/RISING_P = ([\d.]+)/)[1], mind: +s.match(/RISING_MIND = (\d+)/)[1], cd: +(s.match(/RISING_CD_MONTHS = (\d+)/) || [0, 0])[1], cap: +(s.match(/LOYALIST_CAP = ([\d.]+)/) || [0, 0])[1] }; }
function risingSim(cfg, nCities, years) {   // 점령 직후 민심 30~60, 다스리면 달마다 +1(상한 80), 봉기하면 3개월 뒤 되찾고 민심 35
  let total = 0; const T = 2000;
  for (let t = 0; t < T; t++) {
    const cs = Array.from({ length: nCities }, () => ({ own: true, mind: 30 + rand() * 30, back: 0, cd: -99 }));
    for (let m = 0; m < years * 12; m++) for (const c of cs) {
      if (!c.own) { if (--c.back <= 0) { c.own = true; c.mind = 35; } continue; }
      c.mind = Math.min(80, c.mind + 1);
      if (c.mind < cfg.mind && m - c.cd >= cfg.cd && rand() < cfg.p) { c.own = false; c.back = 3; c.cd = m; total++; }
    }
  }
  return total / T / years;
}
function yuhakTable(capOn) {
  const rows = [];
  for (const lv of [0, 1, 2, 3]) for (const [nm, q] of [['서툰', 0.3], ['보통', 0.55], ['잘함', 0.8]]) {
    const rate = lv >= 3 ? 0.9 : Math.max(0.1, Math.min(0.85, 0.35 + 0.12 * lv + 0.002 * 50)), extra = Math.max(0, Math.min(1, (rate - 0.5) / 0.5));
    const rescue = capOn ? Math.min(0.35, extra * 0.4) : extra;
    rows.push({ lv, nm, before: q + (1 - q) * extra, after: q + (1 - q) * Math.min(0.35, extra * 0.4), skip: rate });
  }
  return rows;
}
function part13() {
  const before = { p: 0.05, mind: 60, cd: 0 }, now = fallNow();
  out(`\n### 1-3 파천 의병 봉기 (점령 직후 민심 30~60, 다스리면 달마다 +1, 봉기하면 3개월 뒤 되찾음 · 2,000번 모의)\n`);
  out(`| 점령한 옛 조선 고을 | 해마다 봉기 — 전 (민심<${before.mind}, ${before.p}, 면역 없음) | 후 (민심<${now.mind}, ${now.p}, 면역 ${now.cd}개월) |\n|---|---|---|`);
  for (const n of [5, 10, 20]) out(`| ${n}곳 | ${f1(risingSim(before, n, 5))}번 | ${f1(risingSim(now, n, 5))}번 |`);
  let s = 1; const steps = []; for (let i = 0; i < 5; i++) { s *= 1.3; steps.push(f2(s)); }
  out(`\n근왕병 병력(행재소 이전 5번까지, 매번 ×1.3): ${steps.join(' → ')} 배 → 후: 처음 병력의 ×${now.cap || '?'} 상한`);
  out(`\n### 1-3 명분 배틀 직접 졌을 때 구제 (q = 직접 이길 확률: 서툰 0.3 · 보통 0.55 · 잘함 0.8, 지력 50)\n`);
  out('| 유학 단계 | 서툰 전→후 | 보통 전→후 | 잘함 전→후 | 건너뛰기 전→후 |\n|---|---|---|---|---|');
  const t = yuhakTable(true);
  for (const lv of [0, 1, 2, 3]) { const r = t.filter(x => x.lv === lv); const resc = Math.min(0.35, Math.max(0, Math.min(1, (r[0].skip - 0.5) / 0.5)) * 0.4), sk2 = Math.min(r[0].skip, 0.55 + 0.45 * resc - 0.08); out(`| ${lv} | ${f2(r[0].before)} → ${f2(r[0].after)} | ${f2(r[1].before)} → ${f2(r[1].after)} | ${f2(r[2].before)} → ${f2(r[2].after)} | ${f2(r[0].skip)} → ${f2(sk2)} |`); }
  for (const mind of [45, 47, 48, 50]) out(`(참고) 봉기 민심 기준 ${mind}·0.05·면역 12개월이면 20곳 해마다 ${f1(risingSim({ p: 0.05, mind, cd: 12 }, 20, 5))}번`);
}
part12(); part13();
