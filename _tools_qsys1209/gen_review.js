// 검수용 뽑기: 직업마다 퀘스트 전부(첫걸음·직업 줄기·인연·큰 줄기)를 한국어 완성 문장+목표+보상으로 파일 하나씩, 직업 사이 비교표 _비교.md
const fs = require('fs'), path = require('path');
global.window = { LANG: 'ko', Achv1207: { register: () => 0, unlock: () => 0 } };
global.setInterval = () => 0; global.setTimeout = () => 0;
global.G = { y: 1500, m: 1, d: 1, met: [], ret: [], p: { prof: 'doctor', money: 1, fame: 0, techs: [], home: [], shops: {} }, cities: {} };
const _fs = require('fs'), _p = require('path'); const _qd = _p.join(__dirname, '..', 'qjobs', 'ko');
function loadQJ(w) { if (_fs.existsSync(_qd)) for (const f of _fs.readdirSync(_qd)) new Function('window', _fs.readFileSync(_p.join(_qd, f), 'utf8'))(w); }
loadQJ(window);
require('../quest_sys1209.js');
const L = window.LifeQuest1209, T = L.T().ko, names = JSON.parse(fs.readFileSync(path.join(__dirname, 'jobnames_ko.json'), 'utf8'));
const OUT = 'D:/조선입지전_새프로젝트/감시_인계/퀘스트검수_1209'; fs.mkdirSync(OUT, { recursive: true });
const ALIAS = { singer: 'hostess', painter: 'craft', shaman: 'taoist', thief: 'conman', police: 'memory', monk: 'taoist', haenyeo: 'sailor', interp: 'memory', trainer: 'animal', cook: 'barowner', swordsman: 'sword' };
const SPECIAL = { singer: 'pact', painter: 'pact', shaman: 'pact', thief: 'pact', police: 'pact', monk: 'pact', haenyeo: 'pact', cook: 'pact', interp: 'pact', trainer: 'hunt', tiger: 'hunt', sailor: 'voyage', captain: 'voyage' };
const nf = n => Math.round(n).toLocaleString('en-US');
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const nounOf = (job, i) => { const L8 = T['jn_' + (ALIAS[job] || job)].split('|'); return L8[i % L8.length]; };
const jobText = (job, q) => fill(T['jf_' + q.metric], { noun: nounOf(job, q.noun), n: nf(q.n) });
const METRIC_KO = { earn: '돈 번 수', solved: '푼 문제 수', fame: '명성 오른 만큼', met: '새로 만난 사람 수', battles: '치른 싸움 수', build: '지은 건물 수', tech: '익힌 기술 수', ret: '들인 가신 수', pact: '직업 전용 일 횟수', hunt: '사냥 횟수', voyage: '뱃길 횟수', talk: '말 건 횟수', work: '일한 횟수', ask: '도우미에게 물은 횟수', moves: '고을 옮긴 횟수', fameAbs: '명성 총량' };
const jobs = L.JOBS, seqs = {}, JQ = L.JOBQ || {};
for (const job of jobs) seqs[job] = L.jobqSeq(job) || Array.from({ length: L.TOTAL.job }, (_, q) => L.jobQuest(job, q));
const BN = { pro: '학자·전문', fight: '싸움꾼', labor: '일꾼', trade: '장사꾼', art: '예인' };
const jqTitle = (job, x) => { const t = JQ[job].templates[x.tpl]; return t.title.replace('{a}', t.ladder[Math.min(9, x.c)]); };
const STAT_KO = { int: '지식', str: '힘', cha: '설득', tac: '요령', biz: '장사', spe: '말재주', cra: '손재주' };
// ---- 파일 ----
for (const job of jobs) {
  const o = [], nm = names[job] || job;
  o.push(`# ${nm} (${job}) 퀘스트 전부 — 검수용 (12/09 설계15b)`, `직업 줄기 ${L.TOTAL.job}개(22개 x 10장) · 첫걸음 30 · 인연 50 · 큰 줄기 25. 고을 일 40종은 직업과 무관(_고을일.txt). 명사 8개: ${T['jn_' + (ALIAS[job] || job)]}${ALIAS[job] ? '  (빌려 온 명사: ' + (names[ALIAS[job]] || ALIAS[job]) + ')' : ''}`,
    SPECIAL[job] ? `직업 전용 행동으로 재는 틀: ${SPECIAL[job]} (장마다 짝수 번째 칸)` : '직업 전용 행동 없음 — 공통 재는 값 틀만', '');
  o.push('## 첫걸음 30 (모든 직업 같음)');
  L.INTRO.forEach(([m, n], k) => o.push(`${k + 1}. ${T['iq_' + m + '_' + n]} — 목표: ${METRIC_KO[m]} ${n}  | 보상: ${15 + k * 8}냥 · 명성 ${1 + Math.floor(k / 6)}  | 귀띔: ${T['id_' + m + '_' + n]}`));
  o.push('', '## 직업 줄기 220');
  for (let q = 0; q < L.TOTAL.job; q++) {
    const x = seqs[job][q], ch = Math.floor(q / L.CH_LEN) + 1, j = q % L.CH_LEN;
    if (j === 0) { o.push('', `### ${ch}장 ${JQ[job] ? JQ[job].chapters[ch - 1] : T['r' + (ch - 1)] + ' ' + nm}`); }
    if (x.kind === 'jobq' && x.ct) o.push(`${q + 1}. [장 마무리 과제] ${fill(T['ch_' + x.metric], { n: nf(x.n) })} — 목표: ${METRIC_KO[x.metric]} ${nf(x.n)}  | 보상: ${x.rm}냥 · 명성 ${x.rf}`);
    else if (x.kind === 'jobq') {
      const t = JQ[job].templates[x.tpl], ar = t.ladder[Math.min(9, x.c)];
      if ((t.m || 'scene') === 'scene') { o.push(`${q + 1}. ${jqTitle(job, x)}  | 보상: ${x.rm}냥 · 명성 ${x.rf}  · 실패해도 이야기는 끝나고 보상 4할만`, `   상황: ${t.scene.setup.split('{a}').join(ar)}`); t.scene.opts.forEach((p, k) => o.push(`   선택${k + 1} [${STAT_KO[p.stat]}] ${p.t.split('{a}').join(ar)}`, `      성공: ${p.ok.split('{a}').join(ar)}`, `      실패: ${p.ko.split('{a}').join(ar)}`)); }
      else o.push(`${q + 1}. ${jqTitle(job, x)} — 목표: ${METRIC_KO[x.metric]} ${x.n}  | 보상: ${x.rm}냥 · 명성 ${x.rf}`);
    } else o.push(`${q + 1}. ${jobText(job, x)} — 목표: ${METRIC_KO[x.metric]} ${nf(x.n)}  | 보상: ${x.rm}냥 · 명성 ${x.rf}`);
    if (j === L.CH_LEN - 1) o.push(`   [장 마무리] 보너스 ${200 * ch}냥 · 명성 ${10 * ch} · 수입·싸움 몫 +${3 * ch}퍼센트${ch === 5 ? ' · 특기 열림(직업 일 수입 +25퍼센트) · 명성 +30' : ''}${ch === 10 ? ' · 정점(직업 일 수입 +50퍼센트) · 명성 +80 · 업적 ACH_QJ_' + job : ''}`);
  }
  o.push('', '## 인연 50 (묶음별: ' + (BN[L.bundleOf(job)] || '') + ')');
  for (let i = 0; i < 50; i++) { const t = L.tieQuest(i); o.push(`${i + 1}. ${fill(T['tie_' + t.metric + '_' + L.bundleOf(job)] || T['tie_' + t.metric], { n: nf(t.n) })} — 목표: ${METRIC_KO[t.metric]} ${nf(t.n)}  | 보상: ${t.rm}냥 · 명성 ${t.rf}`); }
  o.push('', '## 큰 줄기 25 (묶음별)');
  for (let i = 0; i < 25; i++) { const t = L.mainQuest(i); o.push(`${i + 1}. ${fill(T['main_fame_' + L.bundleOf(job)] || T.main_fame, { n: nf(t.n) })} — 목표: ${METRIC_KO.fameAbs} ${nf(t.n)}  | 보상: ${t.rm}냥 · 명성 ${t.rf}`); }
  fs.writeFileSync(path.join(OUT, job + '.txt'), o.join('\n') + '\n', 'utf8');
}
// 고을 일 40종(직업과 무관)
{ const o = ['# 고을 일 40종 (직업과 무관, 고을 상태에서 자동 발생) — 검수용', '']; for (const d of L.TD) { const [id, grp, met, trig, goal, opt, rw] = d; const how = met ? `나타남 ${trig} → 풀림 ${goal}  (재는 값 ${met})` : `돈으로 풀기 ${opt.pay}냥(시대·고을 크기 따라 늘어남), 달마다 확률 ${opt.p}`; const st = Object.entries(rw.st || {}).map(([k, v]) => `${k}+${v}`).join(' ') + (rw.f ? ` · 명성 ${rw.f}` : '') + (rw.m ? ` · ${rw.m}냥` : '') + (rw.bf ? ` · 몇 달 보너스 ${rw.bf[0]}+${rw.bf[1]}x${rw.bf[2]}달` : '') + (rw.pop ? ` · 인구 +${rw.pop}퍼센트` : ''); o.push(`- ${T['tq_' + id]}  | ${how}${opt.mo ? '  | 달 ' + opt.mo.join(',') : ''}${opt.big ? '  | 큰 고을만' : ''}  | 보상: ${st}  | 귀띔: ${T['td_' + id]}`); } fs.writeFileSync(path.join(OUT, '_고을일.txt'), o.join('\n') + '\n', 'utf8'); }
// ---- 비교표 ----
const jobOf = new Map(); const key = x => x.kind === 'jobq' ? (x.ct ? 'ct|' + x.metric + '|' + x.n : 'T|' + (x._k || '')) : x.metric + '|' + x.n, full = (job, x) => x.metric + '|' + x.n + '|' + x.noun;
for (const job of jobs) if (JQ[job]) for (const x of seqs[job]) if (x.kind === 'jobq' && !x.ct) x._k = JQ[job].templates[x.tpl].title.replace('{a}', '') + '|' + (JQ[job].templates[x.tpl].m || 'scene');
const N = jobs.length, same = Array.from({ length: N }, () => Array(N).fill(0)), same2 = Array.from({ length: N }, () => Array(N).fill(0));
for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { let s1 = 0, s2 = 0; for (let q = 0; q < L.TOTAL.job; q++) { const x = seqs[jobs[a]][q], y = seqs[jobs[b]][q]; if (key(x) === key(y)) s1++; if (key(x) === key(y) && x.noun === y.noun) s2++; } same[a][b] = s1 / L.TOTAL.job * 100; same2[a][b] = s2 / L.TOTAL.job * 100; }
const nmj = j => names[j] || j;
const o = ['# 직업 사이 비교 (12/09 설계15b)', '', '비교 기준: 같은 번호(1~220) 퀘스트끼리 「틀(재는 값)과 목표 수치가 같은가」. 명사만 다르면 같은 것으로 셈. 직업 줄기 220개만(첫걸음·인연·큰 줄기는 모든 직업이 100퍼센트 같음).', ''];
const catOf = j => { const A = ['chem', 'phys', 'eng', 'craft', 'physio', 'bio', 'animal', 'agri', 'natural', 'memory'], B = ['thug', 'martial', 'tiger', 'sword', 'boxer', 'fighter']; return A.includes(j) ? 'A(학자)' : B.includes(j) ? 'B(싸움)' : 'C(생활)'; };
o.push('## 직업별 요약', '| 직업 | 묶음 | 전용 행동 틀 | 전용 행동 퀘스트 비율 | 돈 벌기 비율 | 다른 직업과 틀·수치가 같은 평균 | 가장 비슷한 직업(%) |', '|---|---|---|---|---|---|---|');
for (let a = 0; a < N; a++) {
  const job = jobs[a], sp = seqs[job].filter(x => ['pact', 'hunt', 'voyage'].includes(x.metric)).length, earn = seqs[job].filter(x => x.metric === 'earn').length;
  let sum = 0, best = -1, bi = -1; for (let b = 0; b < N; b++) { if (b === a) continue; sum += same[a][b]; if (same[a][b] > best) { best = same[a][b]; bi = b; } }
  o.push(`| ${nmj(job)} | ${catOf(job)} | ${SPECIAL[job] || '없음'} | ${(sp / 2.2).toFixed(0)}퍼센트 (${sp}/220) | ${(earn / 2.2).toFixed(0)}퍼센트 | ${(sum / (N - 1)).toFixed(0)}퍼센트 | ${nmj(jobs[bi])} ${best.toFixed(0)}퍼센트 |`);
}
let tot = 0, cnt = 0, hi = 0; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) { tot += same[a][b]; cnt++; if (same[a][b] >= 90) hi++; }
o.push('', `전체 직업 쌍 ${cnt}개 평균 ${(tot / cnt).toFixed(1)}퍼센트 · 90퍼센트 이상 같은 쌍 ${hi}개`, '');
const pairs = [['doctor', 'wood'], ['doctor', 'shop'], ['wood', 'shop'], ['doctor', 'chem'], ['thug', 'martial'], ['singer', 'painter'], ['sailor', 'captain'], ['tiger', 'trainer'], ['housewife', 'parttime'], ['doctor', 'singer']];
o.push('## 대표 쌍 (틀·수치 같음 / 명사까지 완전 같음)', '| 쌍 | 틀·목표 같음 | 문장 완전 같음 |', '|---|---|---|');
for (const [x, y] of pairs) { const a = jobs.indexOf(x), b = jobs.indexOf(y); o.push(`| ${nmj(x)} vs ${nmj(y)} | ${same[a][b].toFixed(0)}퍼센트 | ${same2[a][b].toFixed(0)}퍼센트 |`); }
o.push('', '## 전체 쌍 표 (틀·목표 같음 퍼센트, 행·열 모두 직업 순서)', '| |' + jobs.map(nmj).join('|') + '|', '|' + '---|'.repeat(N + 1));
for (let a = 0; a < N; a++) o.push('|' + nmj(jobs[a]) + '|' + jobs.map((_, b) => same[a][b].toFixed(0)).join('|') + '|');
fs.writeFileSync(path.join(OUT, '_비교.md'), o.join('\n') + '\n', 'utf8');
console.log('files', jobs.length + 2, '평균', (tot / cnt).toFixed(1), '90이상 쌍', hi, '/', cnt);
