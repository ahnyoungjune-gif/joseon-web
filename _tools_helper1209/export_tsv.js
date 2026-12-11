// 설계16: 도우미 더빙 대본 뽑기 — helper1209.js 글표(18언어)에서 인물별로 소리 낼 줄만 TSV 로
// 열: id · 인물 · 언어 · 글 · 파일. 파일 = snd/helper1209/<인물>/<언어>/<id>.mp3 (화면 글 id 와 1:1, 바뀌는 값은 글표에 없음)
// 사용: node export_tsv.js [출력 경로]
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'helper1209.js');
global.window = { addEventListener() {} }; global.document = { readyState: 'loading', addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return null; } };
global.setInterval = () => 0; global.localStorage = { getItem() { return null; }, setItem() {} };
eval(fs.readFileSync(SRC, 'utf8').replace("if (window.__HP1209) return;", ""));
const H = window.Helper1209, K = H.K, RAW = H.RAW;
const SHARED = ['money', 'mood', 'moodDrop', 'unrest', 'inv', 'invNow', 'workers', 'bldIssue', 'quest', 'sta', 'res'];
const OWN = ['intro', 'picked', 'ok', 'ack', 'call'];
const ERAS = ['early', 'mid', 'famine', 'late', 'end', 'colonial', 'rift', 'allstar'];
const WHO = { bangja: '방자', bangnyeon: '방년이' };
const rows = [['id', '인물', '언어', '글', '파일']];
for (const who of Object.keys(WHO)) {
  const ids = SHARED.concat(OWN.map(o => o + '_' + who), ERAS.map(e => 'g_' + who + '_' + e));
  for (const lg of Object.keys(RAW)) for (const id of ids) {
    const i = K.indexOf(id); if (i < 0) throw new Error('no key ' + id);
    const s = RAW[lg][i]; if (/\{\w\}/.test(s)) throw new Error('variable in voiced line ' + lg + ' ' + id);
    rows.push([id, who, lg, s.replace(/\t|\n/g, ' '), `snd/helper1209/${who}/${lg}/${id}.mp3`]);
  }
}
const out = process.argv[2] || path.join(__dirname, 'helper_dub1209.tsv');
fs.writeFileSync(out, '﻿' + rows.map(r => r.join('\t')).join('\n') + '\n', 'utf8');
console.log('rows', rows.length - 1, '→', out);
