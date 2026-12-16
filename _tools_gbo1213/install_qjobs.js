// node _tools_gbo1213/install_qjobs.js — 공방 주인(lender) 직업 일 원고를 qjobs/<언어>/lender.js 로 넣는다.
// ko·en: 설계4 공방주인_1210/도구/qnew/x/<l>_1..4.json (글 늘린 판, ladder 10개, [c] 가 원래 장소)
// es ja pt ru zh-CN zh-TW: qnew/tr/<l>.json (늘리기 전 판의 번역, ladder 1개)
const fs = require('fs'), path = require('path');
const Q = 'D:/조선입지전_새프로젝트/설계4/공방주인_1210/도구/qnew/';
const ROOT = path.join(__dirname, '..');
const write = (l, D) => {
  const f = path.join(ROOT, 'qjobs', l, 'lender.js');
  fs.writeFileSync(f, '(window.__QJ1209=window.__QJ1209||{})["' + l + '/lender"]=' + JSON.stringify(D) + ';\n');
  const by = {}; D.templates.forEach(t => by[t.c] = (by[t.c] || 0) + 1);
  console.log(l, D.name, D.templates.length, JSON.stringify(by), fs.statSync(f).size);
};
for (const l of ['ko', 'en']) {
  const src = JSON.parse(fs.readFileSync(Q + 'src_' + l + '.json', 'utf8'));
  let T = []; for (const k of [1, 2, 3, 4]) T = T.concat(JSON.parse(fs.readFileSync(Q + 'x/' + l + '_' + k + '.json', 'utf8')));
  const by = new Map(T.map(t => [t.id, t]));
  if (by.size !== src.templates.length) throw new Error(l + ' count ' + by.size);
  const out = { job: 'lender', name: src.name, chapters: src.chapters, templates: src.templates.map(s => {
    const t = by.get(s.id); if (!t || t.c !== s.c) throw new Error(l + ' ' + s.id);
    if (t.ladder[s.c] !== s.ladder[0]) throw new Error(l + ' ' + s.id + ' ladder[c]');
    return { c: s.c, id: s.id, ladder: t.ladder, m: s.m || 'scene', title: t.title, scene: { setup: t.scene.setup, opts: t.scene.opts.map((o, i) => ({ stat: s.scene.opts[i].stat, t: o.t, ok: o.ok, ko: o.ko })) } };
  }) };
  write(l, out);
}
for (const l of ['es', 'ja', 'pt', 'ru', 'zh-CN', 'zh-TW']) {
  const D = JSON.parse(fs.readFileSync(Q + 'tr/' + l + '.json', 'utf8'));
  if (D.templates.length !== 100 || !D.name || D.chapters.length !== 10) throw new Error(l);
  fs.mkdirSync(path.join(ROOT, 'qjobs', l), { recursive: true });
  write(l, D);
}
