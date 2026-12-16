// node _tools_gbo1213/build.js — gbo.src.js + 글 표(gbo_txt_base.json ← tr/*.json 덮어쓰기) → ../gongbang_owner1210.js (CRLF)
// 검사: 26개 언어 모두 ko 의 모든 키가 있고, {자리} 표가 ko 와 같고, 비어 있지 않아야 한다. 하나라도 어긋나면 파일을 쓰지 않는다.
const fs = require('fs'), path = require('path');
const D = __dirname, OUT = path.join(D, '..', 'gongbang_owner1210.js');
const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
const T = JSON.parse(fs.readFileSync(path.join(D, 'gbo_txt_base.json'), 'utf8'));
for (const f of fs.readdirSync(path.join(D, 'tr')).filter(f => f.endsWith('.json')).sort()) {
  const add = JSON.parse(fs.readFileSync(path.join(D, 'tr', f), 'utf8'));
  for (const l in add) { if (!LANGS.includes(l)) throw new Error(f + ': 모르는 언어 ' + l); T[l] = Object.assign(T[l] || {}, add[l]); }
}
const holes = s => (String(s).match(/\{[a-z]+\}/g) || []).sort().join(',');
const bad = [], HG = /[가-힣]/;
const KO_ONLY = new Set([]);
for (const l of LANGS) {
  const a = T[l]; if (!a) { bad.push(l + ' 없음'); continue; }
  for (const k of Object.keys(T.ko)) {
    if (KO_ONLY.has(k)) continue;
    const v = a[k];
    if (typeof v !== 'string' || !v.trim()) { bad.push(l + ' ' + k + ' 빠짐'); continue; }
    if (holes(v) !== holes(T.ko[k])) bad.push(l + ' ' + k + ' 자리 ' + holes(v) + ' ≠ ' + holes(T.ko[k]));
    if (l !== 'ko' && HG.test(v)) bad.push(l + ' ' + k + ' 한글 섞임');
  }
  for (const k of Object.keys(a)) if (!(k in T.ko)) bad.push(l + ' ' + k + ' ko 에 없는 키');
}
const ord = {}; for (const l of LANGS) { ord[l] = {}; for (const k of Object.keys(T.ko)) if (T[l] && k in T[l]) ord[l][k] = T[l][k]; }
console.log('langs', LANGS.length, 'keys', Object.keys(T.ko).length, bad.length ? 'FAIL ' + bad.length : 'OK');
if (bad.length) { console.log(bad.slice(0, 60).join('\n')); if (!process.argv.includes('--force')) process.exit(1); }
const src = fs.readFileSync(path.join(D, 'gbo.src.js'), 'utf8');
if (!src.includes('/*T*/null')) throw new Error('자리 /*T*/null 없음');
const out = src.replace('/*T*/null', JSON.stringify(ord)).replace(/\r?\n/g, '\r\n');
fs.writeFileSync(OUT, out);
console.log('wrote', OUT, out.length);
