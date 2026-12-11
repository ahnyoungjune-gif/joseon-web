# -*- coding: utf-8 -*-
# 1회용 3차: 직업 고유 일감 틀(JOBQ, jobdraft/*.json) + 일감 장면(선택 2~3개 능력치 판정) + 묶음별 인연·큰 줄기 글
import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qsys.src.js'); s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:70], s.count(a)); s = s.replace(a, b)

# 1) 자료 자리 + 묶음 + txb
rep("const I = /*I18N*/null;", "const I = /*I18N*/null;\nconst JOBQ = /*JOBQ*/null;   // 직업 고유 일감 틀(조사봇 초안 jobdraft/<직업>.json). 없는 직업은 옛 생성기\nconst BUNDLE = { chem: 'pro', phys: 'pro', eng: 'pro', craft: 'pro', physio: 'pro', bio: 'pro', animal: 'pro', agri: 'pro', natural: 'pro', doctor: 'pro', memory: 'pro', thug: 'fight', martial: 'fight', tiger: 'fight', sword: 'fight', boxer: 'fight', fighter: 'fight', swordsman: 'fight', police: 'fight', thief: 'fight', wood: 'labor', porter: 'labor', parttime: 'labor', sailor: 'labor', captain: 'labor', haenyeo: 'labor', trainer: 'labor', peddler: 'trade', shop: 'trade', barowner: 'trade', gambler: 'trade', lender: 'trade', conman: 'trade', housewife: 'trade', none: 'trade', singer: 'art', painter: 'art', shaman: 'art', hostess: 'art', monk: 'art', taoist: 'art', interp: 'art', cook: 'art' };")
rep("const nf = n =>", "const bundleOf = j => BUNDLE[j] || 'trade';\nconst txb = (k, o) => { const bk = k + '_' + bundleOf(prof()), g = lang(); return tx(I[g] && I[g][bk] ? bk : k, o); };   // 묶음별 글이 그 언어에 있으면 그것, 없으면 공통 글\nconst nf = n =>")
# prof() 가 const 로 뒤에 정의돼 있어 함수 선언 순서 문제 없음(화살표 호출 시점에 참조)

# 2) 직업 줄기 새 생성기
rep("const JSEQ = {};", """const JSEQ = {};
/* 12/09 3차: 직업 고유 일감 — 장마다 템플릿 21개(그 장 순서는 직업·장으로 정해진 섞기) + 장 마무리 과제 1개(공통 재는 값). 대상 {a} 는 장에 따라 ladder 10단계 */
function shuffled(n, seed) { const a = Array.from({ length: n }, (_, i) => i); a.sort((x, y) => hash(seed + '|' + x) - hash(seed + '|' + y)); return a; }
function jobqSeq(job) {
  const D = JOBQ[job], out = [], nt = D.templates.length, CT = ['earn', 'fame', 'build'];
  for (let c = 0; c < 10; c++) {
    const order = shuffled(nt, job + '|' + c).slice(0, CH_LEN - 1);
    order.forEach((ti, j) => {
      const t = D.templates[ti], m = t.m || 'scene', q = out.length;
      const rm = Math.round(20 * Math.pow(1 + c, 1.4) * (1 + 0.06 * (j % 5))), rf = 1 + Math.floor(c / 3);
      out.push({ kind: 'jobq', metric: m, tpl: ti, c, n: m === 'scene' ? 1 : ((t.n && t.n[c]) || 1 + c), rm, rf });
    });
    const cm = CT[c % 3]; out.push({ kind: 'jobq', ct: true, metric: cm, c, n: jobNum(cm, c, 3) * (cm === 'earn' ? 2 : 1), rm: Math.round(40 * Math.pow(1 + c, 1.4)), rf: 2 + c });
  }
  return out;
}""")
rep("function jobSeq(job) {\n  if (JSEQ[job]) return JSEQ[job];", "function jobSeq(job) {\n  if (JSEQ[job]) return JSEQ[job];\n  if (JOBQ && JOBQ[job]) return (JSEQ[job] = jobqSeq(job));")
# open1 job: 새 종류 보존
rep("a = mk('job', { metric: jq.metric, noun: jq.noun, n: jq.n, q, rm: jq.rm, rf: jq.rf }); }", "a = mk('job', { kind: jq.kind, ct: jq.ct, tpl: jq.tpl, c: jq.c, metric: jq.metric, noun: jq.noun, n: jq.n, q, rm: jq.rm, rf: jq.rf }); }")
# 3) 진행·글: scene
rep("function progOf(a) {\n  if (a.lane === 'town') return townProg(a);", "function progOf(a) {\n  if (a.lane === 'town') return townProg(a);\n  if (a.metric === 'scene') return [a.res ? 1 : 0, 1];")
rep("  if (a.lane === 'job') return tx('jf_' + a.metric, { noun: nounOf(prof(), a.noun), n: nf(a.n) });", "  if (a.lane === 'job' && a.kind === 'jobq') return a.ct ? tx('ch_' + a.metric, { n: nf(a.n) }) : jqTitle(a);\n  if (a.lane === 'job') return tx('jf_' + a.metric, { noun: nounOf(prof(), a.noun), n: nf(a.n) });")
rep("  if (a.lane === 'tie') return tx('tie_' + a.metric, { n: nf(a.n) });\n  if (a.lane === 'main') return tx('main_fame', { n: nf(a.n) });", "  if (a.lane === 'tie') return txb('tie_' + a.metric, { n: nf(a.n) });\n  if (a.lane === 'main') return txb('main_fame', { n: nf(a.n) });")
rep("  if (a.lane === 'main') return tx('main_d');\n  return tx('mt_' + a.metric);", "  if (a.lane === 'main') return txb('main_d');\n  if (a.metric === 'scene') return tx('scene_hint');\n  return tx('mt_' + a.metric);")
rep("/* ---- 고을 일 만들기 ---- */", """/* 일감 제목: 템플릿 제목의 {a} 에 이 장의 ladder 값 */
const jqTpl = a => { const D = JOBQ && JOBQ[prof()]; return D ? D.templates[a.tpl] : null; };
function jqTitle(a) { const t = jqTpl(a); if (!t) return '?'; return String(t.title).replace('{a}', t.ladder[Math.min(9, a.c)] || ''); }
/* ---- 일감 장면: 상황 한 줄 + 선택 2~3개(능력치 판정) → 해결 ---- */
const STATK = ['int', 'str', 'cha', 'tac', 'biz', 'spe', 'cra'];
function rollOpt(stat, c) { let e = 50; try { if (typeof eff === 'function') e = +eff(stat) || 0; } catch (x) {} return Math.random() < Math.max(0.15, Math.min(0.92, 0.30 + e / 140 - 0.015 * c)); }
let sceneEl = null;
function closeScene() { if (sceneEl && sceneEl.parentNode) sceneEl.parentNode.removeChild(sceneEl); sceneEl = null; }
function openScene(idx) {
  if (typeof document === 'undefined') return;
  const s = S(), a = s.act[idx]; if (!a || a.metric !== 'scene' || sceneEl) return; const t = jqTpl(a); if (!t || !t.scene) return;
  const ar = String(t.ladder[Math.min(9, a.c)] || ''), fillA = z => String(z).split('{a}').join(ar);
  sceneEl = document.createElement('div'); sceneEl.id = 'lqscene1209';
  sceneEl.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:70;background:rgba(10,14,6,.55);display:flex;align-items:center;justify-content:center;font-family:inherit';
  const box2 = document.createElement('div'); box2.style.cssText = 'width:min(460px,calc(100% - 24px));max-height:88%;overflow:auto;padding:16px 18px;border-radius:8px;border:1px solid #9ac05a;background:linear-gradient(#f3ecd2,#e4d9b4);color:#2b1a0f;box-shadow:0 6px 24px rgba(0,0,0,.5)';
  const h = document.createElement('div'); h.style.cssText = 'font-weight:700;font-size:15px;margin-bottom:8px'; h.textContent = titleOf(a);
  const body = document.createElement('div'); body.style.cssText = 'font-size:13.5px;line-height:1.6;margin-bottom:10px'; body.textContent = fillA(t.scene.setup);
  box2.appendChild(h); box2.appendChild(body);
  const mkBtn = (txt, tag, fn) => { const b = document.createElement('button'); b.type = 'button'; b.style.cssText = 'display:block;width:100%;text-align:left;margin:5px 0;padding:8px 10px;font-size:13px;border-radius:6px;border:1px solid #5d7a3a;background:#f9f5e3;color:#2b1a0f;cursor:pointer;font-family:inherit'; b.textContent = txt; if (tag) { const sp = document.createElement('span'); sp.style.cssText = 'float:right;font-size:11px;color:#6b5a2f'; sp.textContent = tag; b.appendChild(sp); } b.addEventListener('click', fn); return b; };
  t.scene.opts.forEach(o => box2.appendChild(mkBtn(fillA(o.t), tx('stat_' + o.stat), () => {
    const ok = rollOpt(o.stat, a.c); body.textContent = fillA(ok ? o.ok : o.ko); Array.from(box2.querySelectorAll('button')).forEach(b => b.remove());
    const res = document.createElement('div'); res.style.cssText = 'font-weight:700;margin:6px 0;color:' + (ok ? '#2f5a14' : '#8a2a1a'); res.textContent = tx(ok ? 'scene_ok' : 'scene_fail'); box2.appendChild(res);
    box2.appendChild(mkBtn(tx('scene_close'), '', () => { closeScene(); if (!ok) { a.rm = Math.round((a.rm || 0) * 0.4); a.rf = 0; } a.res = 1; finish(a); render(); }));
  })));
  sceneEl.appendChild(box2); document.body.appendChild(sceneEl);
}
/* ---- 고을 일 만들기 ---- */""")
# 4) 줄: scene 표시 + 클릭
rep("tip, pay: a.lane === 'town'", "tip, scene: a.metric === 'scene', pay: a.lane === 'town'")
rep(" + (r.pay != null ? ' data-pay=\"' + r.pay + '\"' : '')", " + (r.pay != null ? ' data-pay=\"' + r.pay + '\"' : '') + (r.scene ? ' data-scene=\"1\"' : '')")
rep("    const r = ev.target.closest('.qs-row'); if (!r) return; ev.stopPropagation(); showPop(r.dataset.id, r.dataset.tip || '', r.dataset.pay);", "    const r = ev.target.closest('.qs-row'); if (!r) return; ev.stopPropagation(); if (r.dataset.scene) { openScene(+String(r.dataset.id).replace('r', '')); return; } showPop(r.dataset.id, r.dataset.tip || '', r.dataset.pay);")
rep("window.LifeQuest1209 = { tick: loop,", "window.LifeQuest1209 = { JOBQ, jobqSeq: job => (JOBQ && JOBQ[job] ? jobSeq(job) : null), openScene, titleOf, tick: loop,")
open(p, 'w', encoding='utf-8').write(s); print('ok')
