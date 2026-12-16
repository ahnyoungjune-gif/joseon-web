// node _tools_gbo1213/job_table.js <out.md> — 55직업 비교표(직업 일 원고가 있는 직업). 직업 표는 profs_rt_1213.json(헤드리스로 게임을 열어 뽑은 PROFS, ko·en)
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const P = JSON.parse(fs.readFileSync(path.join(__dirname, 'profs_rt_1213.json'), 'utf8'));
const qs = fs.readFileSync(path.join(ROOT, 'quest_sys1209.js'), 'utf8');
const JOBS = JSON.parse(qs.match(/const JOBQ_JOBS = (\[[^\]]*\])/)[1]);
const HAVE = JSON.parse(qs.match(/const QJ_HAVE = (\{[^;]*\});/)[1]);
const BUNDLE = vm.runInNewContext('(' + qs.match(/const BUNDLE = (\{[^}]*\})/)[1] + ')');
const BN = { pro: '전문', fight: '무예', labor: '노동', trade: '장사', art: '예능' };
const ST = { int: '지력', cra: '제조', hp: '체력', biz: '장사', spe: '속도', tac: '전술', cha: '말솜씨', str: '힘' };
const FL = { chem: '화학', phys: '물리', eng: '공학', craft: '공예', med: '의학', bio: '생물', animal: '축산', agri: '농학', mil: '군사', biz: '상업', sea: '바다', all: '모두' };
function qstat(job) {
  const f = path.join(ROOT, 'qjobs', 'ko', job + '.js'); if (!fs.existsSync(f)) return null;
  const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
  const D = ctx.window.__QJ1209['ko/' + job]; const T = D.templates || [];
  const lad = T.reduce((a, t) => a + (t.ladder || []).length, 0);
  const setup = T.reduce((a, t) => a + ((t.scene && t.scene.setup) || '').length, 0) / Math.max(1, T.length);
  const opt = T.reduce((a, t) => a + ((t.scene && t.scene.opts) || []).reduce((b, o) => b + (o.ok || '').length + (o.ko || '').length, 0), 0) / Math.max(1, T.length * 6);
  return { n: T.length, ch: (D.chapters || []).length, kb: Math.round(fs.statSync(f).size / 1024), lad, setup: Math.round(setup), opt: Math.round(opt), chapters: D.chapters || [] };
}
const en = Object.fromEntries(P.en.map(p => [p.id, p]));
const fx = o => Object.entries(o || {}).map(([k, v]) => (ST[k] || k) + ' ' + v).join(', ') || '—';
const fl = a => (a || []).map(x => FL[x] || x).join('·') || '—';
const langs = j => ['ko'].concat(Object.keys(HAVE).filter(l => HAVE[l].includes(j))).join(' ');
const esc = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const rows = [], extra = [];
const byId = Object.fromEntries(P.ko.map(p => [p.id, p]));
JOBS.forEach((j, i) => { const p = byId[j] || { id: j, n: '?' }; rows.push({ i: i + 1, p, q: qstat(j) }); });
for (const p of P.ko) if (!JOBS.includes(p.id)) extra.push(p);
const L = [];
L.push('# 55직업 비교표 (2026-12-13, 공방 주인 포함)', '');
L.push('- 대상: 안드로이드판 `D:\\ai game\\web` (브랜치 umibozu → main). 직업 일(퀘스트) 원고가 있는 직업 55개 = `quest_sys1209.js` 의 `JOBQ_JOBS`.');
L.push('- 직업 표(이름·무리·고정 능력치·연구 분야·설명)는 헤드리스 크롬으로 게임을 열어 뽑은 실제 `PROFS` 값(다른 파일이 더한 직업·공방 주인 고침 포함). 만든 도구: `_tools_gbo1213/job_table.js`.');
L.push('- 직업 일 칸: 템플릿 수 / 장 수 · 파일 크기 · ladder 낱말 수 · 장면 머리글(setup) 평균 글자 · 결과 글(ok·ko) 평균 글자. 「번역」은 한국어 말고 직업 일 파일이 있는 언어(없는 언어는 영어 → 없으면 직업 일 줄기를 닫음).', '');
L.push('| # | id | 이름 | 영어 이름 | 무리 | 묶음 | 고정 능력치 | 연구 분야 | 직업 효과(게임 설명) | 직업 일 | 크기 | ladder | 머리글 | 결과 글 | 직업 일 언어 |');
L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of rows) {
  const p = r.p, q = r.q || {}, star = p.id === 'lender' ? '**' : '';
  L.push(`| ${r.i} | ${star}${p.id}${star} | ${star}${esc(p.n)}${star} | ${esc((en[p.id] || {}).n)} | ${esc(p.g)} | ${BN[BUNDLE[p.id]] || '—'} | ${fx(p.fixed)}${p.moneyMul ? ' · 시작 돈×' + p.moneyMul : ''} | ${fl(p.fields)} | ${esc(p.d)} | ${q.n || 0}/${q.ch || 0}장 | ${q.kb || 0}KB | ${q.lad || 0} | ${q.setup || 0} | ${q.opt || 0} | ${langs(p.id)} |`);
}
L.push('', '## 무리별 수', '');
const g = {}; rows.forEach(r => g[r.p.g] = (g[r.p.g] || 0) + 1);
L.push('| 무리 | 직업 수 |', '|---|---|'); for (const k in g) L.push(`| ${k} | ${g[k]} |`);
L.push('', '## 공방 주인(lender)과 비슷한 직업 견줌', '');
const pick = ['lender', 'craft', 'blacksmith', 'carpenter', 'seamstress', 'shop', 'peddler', 'barowner'];
L.push('| 직업 | 고정 능력치 | 효과 | 회사·월 생산 | 직업 일 |', '|---|---|---|---|---|');
const co = { lender: '공방 회사(일꾼 0~30명, 단계 6개) · 주문 받기 · 자재 흥정 · 이름난 장인 — 두 판 모두(12/13)', shop: '점포 수익 +30%', barowner: '주막 2배 · 점포 +20%', peddler: '교역 +15%' };
for (const id of pick) { const r = rows.find(x => x.p.id === id); if (!r) continue; const q = r.q || {}; L.push(`| ${r.p.n} | ${fx(r.p.fixed)} | ${esc(r.p.d)} | ${co[id] || '—'} | ${q.n}개 · ${q.kb}KB |`); }
L.push('', '## 공방 주인 직업 일 장 이름', '');
const lq = rows.find(x => x.p.id === 'lender').q; lq.chapters.forEach((c, i) => L.push(`${i + 1}. ${c}`));
L.push('', '## 55개 밖의 직업(직업 일 원고 없음)', '');
L.push('| id | 이름 | 무리 | 고정 능력치 | 설명 |', '|---|---|---|---|---|');
for (const p of extra) L.push(`| ${p.id} | ${esc(p.n)} | ${esc(p.g)} | ${fx(p.fixed)} | ${esc(p.d)} |`);
fs.writeFileSync(process.argv[2], L.join('\n') + '\n');
console.log('rows', rows.length, 'extra', extra.length, '→', process.argv[2]);
