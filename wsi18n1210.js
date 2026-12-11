/* 공방 1210 다국어 로더. 문장(템플릿) 키로 찾는다: 사전 wsi18n1210.<언어>.js 가 window.WSI18N[언어]={"한국어 문장 {0}":"번역 {0}"} 를 채움.
   {0} {1} 은 숫자·이름 자리. 화면 글자(DOM 글 노드, 캔버스 fillText)에서 키와 맞는 문장을 찾아 바꾼다. 못 찾으면 영어, 그래도 없으면 한국어 그대로. */
(function () {
  'use strict';
  const LANG = String(window.LANG1123 || (document.documentElement.lang || 'ko')).split('_')[0];
  if (!LANG || LANG === 'ko') return;
  const BASE = (function () { try { const s = document.querySelector('script[src*="wsi18n1210"]'); return s ? s.src.replace(/wsi18n1210\.js.*$/, '') : ''; } catch (e) { return ''; } })();
  // 사전 파일 불러오기: 있는 사전만(없는 언어는 영어 사전 → 한국어). 사전을 새로 만들면 아래 목록에 언어를 더한다.
  (function () { const HAVE = window.WSI18N_HAVE || ['hi', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'tr', 'id', 'pl', 'it', 'uk', 'th', 'ar', 'vi', 'en'].filter(x => x === 'hi' ); window.WSI18N = window.WSI18N || {};
    [LANG, 'en'].forEach((l, i, a) => { if (a.indexOf(l) !== i || !HAVE.includes(l) || (window.WSI18N && window.WSI18N[l])) return; try { document.write('<script src="' + BASE + 'wsi18n1210.' + l + '.js" charset="utf-8"><\/script>'); } catch (e) {} }); })();
  const ROOTS = '#ws1210, #wspol1210, #wsstat1210', HAN = /[가-힣]/;
  window.WSI18N = window.WSI18N || {};
  const esc = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  const comp = {};   // 언어 → { exact:Map, tpl:[[RegExp, 번역]] }
  function build(l) {
    const d = window.WSI18N[l]; if (!d) return null; if (comp[l] && comp[l].n === Object.keys(d).length) return comp[l];
    const exact = new Map(), tpl = [];
    Object.keys(d).forEach(k => { const v = d[k]; if (!v) return; if (!/\{\d+\}/.test(k)) { exact.set(k, v); } else { tpl.push([k, new RegExp('^' + esc(k).replace(/\\?\{(\d+)\}/g, '(.{0,40}?)') + '$'), v]); } });
    tpl.sort((a, b) => b[0].length - a[0].length);
    const keys = [...exact.keys()].sort((a, b) => b.length - a.length);
    return (comp[l] = { n: Object.keys(d).length, exact, tpl, keys });
  }
  const fill = (v, m) => v.replace(/\{(\d+)\}/g, (x, i) => m[+i + 1] != null ? m[+i + 1] : x);
  const cache = new Map();
  function one(t, c) {
    if (!c) return null; const s = t.trim(); if (!s) return null;
    if (c.exact.has(s)) return t.replace(s, c.exact.get(s));
    for (const [, re, v] of c.tpl) { const m = re.exec(s); if (m) return t.replace(s, fill(v, m)); }
    return null;
  }
  function tr(t) {
    if (typeof t !== 'string' || !HAN.test(t)) return t;
    if (cache.has(t)) return cache.get(t);
    let r = one(t, build(LANG)); if (r == null && LANG !== 'en') r = one(t, build('en'));
    if (r == null) {   // 이어 붙여진 글: 키가 글 안에 들어 있으면 그 부분만 바꾼다(긴 것부터)
      let u = t; [LANG, 'en'].forEach(l => { const c = build(l); if (!c) return; for (const k of c.keys) { if (k.length >= 3 && u.indexOf(k) >= 0) u = u.split(k).join(c.exact.get(k)); } }); r = u;
    }
    if (cache.size > 4000) cache.clear(); cache.set(t, r); return r;
  }
  window.WSI18N_tr = tr;
  function walk(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null); let n; const L = [];
    while ((n = w.nextNode())) { if (HAN.test(n.nodeValue)) L.push(n); }
    L.forEach(n => { const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; });
    root.querySelectorAll && root.querySelectorAll('[title],[placeholder]').forEach(e => ['title', 'placeholder'].forEach(a => { const v = e.getAttribute(a); if (v && HAN.test(v)) e.setAttribute(a, tr(v)); }));
  }
  let pend = false, busy = false;
  function run() { pend = false; busy = true; try { document.querySelectorAll(ROOTS).forEach(walk); } catch (e) {} busy = false; }
  const mo = new MutationObserver(() => { if (busy || pend) return; pend = true; requestAnimationFrame(run); });
  function start() { mo.observe(document.body, { childList: true, subtree: true, characterData: true }); run(); }
  try {
    const P = CanvasRenderingContext2D.prototype;
    ['fillText', 'strokeText'].forEach(fn => { const o = P[fn]; P[fn] = function (t) { try { if (typeof t === 'string' && HAN.test(t) && this.canvas && this.canvas.closest && this.canvas.closest(ROOTS)) arguments[0] = tr(t); } catch (e) {} return o.apply(this, arguments); }; });
  } catch (e) {}
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
