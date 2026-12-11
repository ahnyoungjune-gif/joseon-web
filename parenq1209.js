/* ==== parenq1209.js (설계13 12/09 — 사용자 지시: 화면 글 괄호 없애기, 설명은 ? 단추를 누르면 말풍선) ====
   규칙: ① 숫자·단위 괄호 「금 (1천 냥)」 → 「금 · 1천 냥」  ② 시간 글 「(10분)」 → 빼기(행동 소요 시간 표시 금지)
        ③ 짧은 글(단추·메뉴·제목·표 머리·이름) 속 설명 괄호 → 빼고 작은 「?」 단추(누르면 말풍선)
        ④ 긴 글(사건 글·대화·설명문) 속 괄호 → ? 없이 쉼표·「 — 」로 풀기, 한자 병기는 그냥 뺌
   DOM 글 마디 + 캔버스 글(fillText) + alert/confirm 에 같은 규칙. 괄호가 없으면 아무것도 안 함. 코드·데이터는 안 건드림(화면에 나올 때만). ==== */
(function (root) {
  'use strict';
  if (!root.document) return;
  const doc = root.document;
  const OPEN = /[(（【]/;
  const RX = /[(（【]([^()（）【】]{1,200})[)）】]/;
  const RXG = new RegExp(RX.source, 'g');
  const TIME = /(^|[\d\s])(분|초|일|시간|개월|달|주일|주|년|턴|mins?|minutes?|secs?|seconds?|hrs?|hours?|days?|weeks?|months?|h|d|s|мин|сек|ч|дн|час\S*|分钟?|分間|秒|時間|时间|小时|天|日|週|周|ヶ月|个月|個月|ngày|phút|giờ|giây|นาที|ชั่วโมง|วัน|วินาที|dakika|saat|gün|saniye|godz\S*|dni|dzień|min|jours?|heures?|Std\.?|Tage?n?|Minuten|dias?|horas?|giorni|ore|días|ساعة|دقيقة|يوم)\.?\s*$/i;
  const NUMISH = /^[\s\d.,~\-–+×x*%\/:·]*\d[\s\d.,~\-–+×x*%\/:·]*[^\d]{0,14}$/;
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1, NOSCRIPT: 1, SELECT: 1, OPTION: 1, TITLE: 1 };
  const SHORT_TAG = { BUTTON: 1, TH: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, SUMMARY: 1, LABEL: 1, LEGEND: 1, CAPTION: 1 };
  const CJK = /[぀-ヿ㐀-鿿가-힯]/;
  const HANJA_ONLY = /^[㐀-鿿぀-ヿ\s,··]+$/;
  function isShort(base, el) {
    for (let e = el, k = 0; e && k < 4; e = e.parentElement, k++) if (SHORT_TAG[e.tagName] || (e.classList && (e.classList.contains('btn') || e.classList.contains('title') || e.classList.contains('menu-btn')))) return true;
    const n = base.replace(/\s+/g, ' ').trim().length;
    return CJK.test(base) ? n <= 14 : n <= 26;
  }
  function kind(inner) {
    const s = inner.trim();
    if (/\d/.test(s) && TIME.test(s) && s.length <= 18) return 'time';
    if (s.length <= 22 && NUMISH.test(s)) return 'num';
    if (HANJA_ONLY.test(s)) return 'hanja';
    return 'expl';
  }
  // 한 글 마디 처리 → [{t:글}, {q:설명}] 조각 목록, 바꿀 것 없으면 null
  function lead0(pre) { return pre.trim().length >= 12; } // 긴 문장 속 숫자 괄호는 문장으로 풀기
  function split(text, short) {
    const t0 = text; text = josaFix(text);
    if (!OPEN.test(text)) return text !== t0 ? [{ t: text }] : null;
    let out = [], last = 0, m, changed = false; RXG.lastIndex = 0;
    const base = text.replace(RXG, '');
    while ((m = RXG.exec(text))) {
      const inner = m[1].trim(), k = kind(inner);
      let pre = text.slice(last, m.index), post = text.slice(m.index + m[0].length);
      changed = true;
      if (k === 'time') { pre = pre.replace(/\s+$/, ''); out.push({ t: pre }); last = m.index + m[0].length; if (/^\s*$/.test(post.slice(0, 1)) && !pre) last++; continue; }
      if (k === 'num' && (short || !lead0(pre))) { out.push({ t: pre.replace(/\s+$/, '') + (pre.trim() ? ' · ' : '') + inner }); last = m.index + m[0].length; continue; }
      if (k === 'hanja' && !short) { out.push({ t: pre.replace(/\s+$/, '') }); last = m.index + m[0].length; continue; }
      if (short && !base.trim()) { out.push({ t: pre + inner }); last = m.index + m[0].length; continue; }
      if (short) { out.push({ t: pre.replace(/\s+$/, '') }); out.push({ q: inner }); last = m.index + m[0].length; continue; }
      // 긴 글: 쉼표·「 — 」로 풀기
      const atEnd = /^\s*[.!?。！？…,，、」』"')\]]/.test(post) || /^\s*$/.test(post);
      const lead = pre.replace(/\s+$/, '');
      if (!lead) out.push({ t: inner }); else if (atEnd) out.push({ t: lead + ' — ' + inner.replace(/[.。]$/, '') }); else out.push({ t: lead + ', ' + inner + ',' });
      last = m.index + m[0].length;
      if (!atEnd && post && !/^[\s,.。、，!?)]/.test(post)) out.push({ t: ' ' });
    }
    if (!changed) return null;
    out.push({ t: text.slice(last) });
    // 남은 짝 없는 괄호 글자는 그대로 둠
    // 합치기
    const res = []; for (const o of out) { if (o.t !== undefined && res.length && res[res.length - 1].t !== undefined) res[res.length - 1].t += o.t; else res.push(o); }
    return res.filter(o => o.q !== undefined || (o.t !== undefined && o.t !== ''));
  }
  // 조사 괄호 「이(가)·을(를)·은(는)·와(과)·으로(로)」는 앞 글자 받침에 맞는 조사 하나로 바꾼다(1210: 「안동을, 룰,」로 깨지던 것)
  const JOSA = /([가-힣0-9A-Za-z])([」』”’"'>]?)(이\(가\)|가\(이\)|을\(를\)|를\(을\)|은\(는\)|는\(은\)|와\(과\)|과\(와\)|으로\(로\)|로\(으로\))/g;
  function josaFix(text) {
    if (text.indexOf('(') < 0) return text;
    return text.replace(JOSA, function (m, ch, q, j) {
      const c = ch.charCodeAt(0); let has, rieul = false;
      if (c >= 0xAC00 && c <= 0xD7A3) { const f = (c - 0xAC00) % 28; has = f !== 0; rieul = f === 8; }
      else if (/[0-9]/.test(ch)) { has = '013678'.indexOf(ch) >= 0; rieul = ch === '1' || ch === '8' || ch === '3' ? false : false; if (ch === '1' || ch === '8') rieul = true; }
      else has = /[lmnLMN]/.test(ch) ? true : false;
      if (/^이\(가\)|^가\(이\)/.test(j)) return ch + q + (has ? '이' : '가');
      if (/^을\(를\)|^를\(을\)/.test(j)) return ch + q + (has ? '을' : '를');
      if (/^은\(는\)|^는\(은\)/.test(j)) return ch + q + (has ? '은' : '는');
      if (/^와\(과\)|^과\(와\)/.test(j)) return ch + q + (has ? '과' : '와');
      return ch + q + (has && !rieul ? '으로' : '로');
    });
  }
  function plain(text) { // 캔버스·alert 용: 단추도 ? 를 못 붙이니 규칙 ③ 은 그냥 뺌
    text = josaFix(text); if (!OPEN.test(text)) return text;
    const r = split(text, false); if (!r) return text;
    return r.map(o => o.t !== undefined ? o.t : '').join('').replace(/\s{2,}/g, ' ').trim();
  }
  function ok(node) {
    for (let e = node.parentElement; e; e = e.parentElement) { if (SKIP[e.tagName]) return false; if (e.isContentEditable) return false; if (e.classList && e.classList.contains('pq1209-q') || e.classList.contains('nopq1210')) return false; }
    return true;
  }
  const THOUGHT = /^\s*[(（]([^()（）]{6,}|[\s\S]{6,})[)）]\s*$/;
  function optText(t) { return t.replace(RXG, function (m, i, off) { const k = kind(i); if (k === 'time') return ''; return (k === 'num' ? ' · ' : (off === 0 ? '' : ' — ')) + i.trim(); }).replace(/\s{2,}/g, ' ').trim(); }
  const EMO_T = /[\u{1F4E6}\u{1F4CA}\u{1F3AF}\u{1F4B0}]/u;
  const EMO = /[\u{1F4E6}\u{1F4CA}\u{1F3AF}\u{1F4B0}]\uFE0F?\s*/gu; // 건물 창 설명줄 이모지(설계8d 요청 12/09)
  function fixNode(tn) {
    let text = tn.nodeValue; if (!text) return;
    if (EMO_T.test(text) && tn.parentElement && tn.parentElement.closest && tn.parentElement.closest('#tvn')) { const nv = text.replace(EMO, ''); if (nv !== text) { tn.nodeValue = text = nv; } }
    if (OPEN.test(text) && tn.parentElement && tn.parentElement.tagName === 'OPTION') { const nv = optText(text); if (nv !== text) tn.nodeValue = nv; return; }
    if (!ok(tn)) return;
    const el0 = tn.parentElement; if (!el0) return;
    if (el0.classList.contains('pq1209-th') && el0.__pqv !== text) { try { el0.replaceWith(tn); } catch (e) { } if (!OPEN.test(text)) return; }
    if (!OPEN.test(text)) return;
    const el = tn.parentElement; if (!el) return;
    // 속마음: 글 전체가 괄호 하나로 싸인 줄 → 괄호 빼고 기울임·흐린 글씨
    const tm = THOUGHT.exec(text);
    if (tm && !/[)）]\s*[(（]/.test(text) && (el.textContent || '').trim() === text.trim() && !SHORT_TAG[el.tagName]) {
      const inner = tm[1].trim(); if (kind(inner) === 'expl' && inner.length >= 8) {
        const sp = doc.createElement('span'); sp.className = 'pq1209-th'; sp.textContent = inner; sp.__pqv = inner; try { tn.parentNode.replaceChild(sp, tn); } catch (e) { } return;
      }
    }
    // 같은 요소 안 전체 글(다른 마디 포함)로 짧은지 판정
    const full = (el.textContent || '');
    const short = isShort(full.replace(RXG, ''), el);
    const parts = split(text, short); if (!parts) return;
    const frag = doc.createDocumentFragment();
    for (const p of parts) {
      if (p.t !== undefined) frag.appendChild(doc.createTextNode(p.t));
      else { const b = doc.createElement('span'); b.className = 'pq1209-q'; b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); b.setAttribute('aria-label', '?'); b.dataset.q = p.q; b.textContent = '?'; frag.appendChild(b); }
    }
    try { tn.parentNode.replaceChild(frag, tn); } catch (e) { }
  }
  // 괄호가 글 마디 여럿에 걸친 경우(「… (<b>0</b>개 · …)」): 여는 마디의 「(」→ 「 — 」, 닫는 마디의 「)」 빼기
  function fixSplit(container) {
    try {
      const w = doc.createTreeWalker(container, 4, null), nodes = []; let n;
      while ((n = w.nextNode())) nodes.push(n);
      let open = -1, len = 0;
      for (let i = 0; i < nodes.length; i++) {
        const t = nodes[i].nodeValue; if (!t) continue;
        if (open >= 0) { len += t.length; if (i - open > 8 || len > 220) open = -1; }
        const ci = t.search(/[)\uff09\u3011]/), oi = t.search(/[(\uff08\u3010]/);
        if (open >= 0 && ci >= 0 && (oi < 0 || ci < oi) && ok(nodes[i])) {
          const o = nodes[open], ot = o.nodeValue, k = ot.search(/[(\uff08\u3010]/);
          if (k >= 0 && ok(o)) {
            const pre = ot.slice(0, k).replace(/\s+$/, ''); o.nodeValue = pre + (pre ? ' \u2014 ' : '') + ot.slice(k + 1).replace(/^\s+/, '');
            nodes[i].nodeValue = t.slice(0, ci) + t.slice(ci + 1).replace(/^\s*([.,。、])/, '$1');
          }
          open = -1; continue;
        }
        if (oi >= 0 && !/[)\uff09\u3011]/.test(t.slice(oi))) { open = i; len = t.length - oi; }
      }
    } catch (e) { }
  }
  function scan(rootNode) {
    try {
      if (rootNode.nodeType === 3) { fixNode(rootNode); return; }
      if (rootNode.nodeType !== 1 && rootNode.nodeType !== 9 && rootNode.nodeType !== 11) return;
      const w = doc.createTreeWalker(rootNode, 4, null), list = []; let n;
      while ((n = w.nextNode())) if (OPEN.test(n.nodeValue) || EMO_T.test(n.nodeValue)) list.push(n);
      for (const t of list) fixNode(t);
      if (rootNode.nodeType === 1 && OPEN.test(rootNode.textContent || '')) fixSplit(rootNode);
      if (rootNode.querySelectorAll) rootNode.querySelectorAll('[title]').forEach(e => { const v = e.getAttribute('title'); if (v && OPEN.test(v)) e.setAttribute('title', plain(v)); });
    } catch (e) { }
  }
  // ---- 말풍선 ----
  let pop = null;
  function css() {
    const s = doc.createElement('style'); s.id = 'pq1209-css';
    s.textContent = '.pq1209-q{display:inline-flex;align-items:center;justify-content:center;width:1.15em;height:1.15em;min-width:15px;min-height:15px;margin-left:.3em;border-radius:50%;background:rgba(120,90,40,.85);color:#fff6dd;font:700 .8em/1 sans-serif;cursor:pointer;vertical-align:middle;user-select:none;-webkit-user-select:none}.pq1209-th{font-style:italic;opacity:.78}.pq1209-q:hover{background:#a8782a}#pq1209-pop{position:fixed;z-index:2147483000;max-width:min(300px,86vw);padding:8px 11px;border-radius:8px;background:#2b2118;color:#f6ead2;border:1px solid #c9a050;font:400 13px/1.45 sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.5);pointer-events:auto;white-space:normal;word-break:keep-all}';
    (doc.head || doc.documentElement).appendChild(s);
  }
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  function openPop(q) {
    const r = q.getBoundingClientRect(); closePop();
    pop = doc.createElement('div'); pop.id = 'pq1209-pop'; pop.textContent = q.dataset.q || ''; doc.body.appendChild(pop);
    const pw = pop.offsetWidth, ph = pop.offsetHeight, vw = root.innerWidth, vh = root.innerHeight;
    let x = Math.min(Math.max(6, r.left + r.width / 2 - pw / 2), vw - pw - 6), y = r.bottom + 6; if (y + ph > vh - 6) y = Math.max(6, r.top - ph - 6);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  function onHit(e) {
    const q = e.target && e.target.closest && e.target.closest('.pq1209-q');
    if (!q) { if (e.type === 'click' && pop && !(e.target.closest && e.target.closest('#pq1209-pop'))) closePop(); return; }
    e.stopPropagation(); e.preventDefault();
    if (e.type === 'click') { if (pop && pop.__q === q) closePop(); else { openPop(q); pop.__q = q; } }
  }
  function init() {
    if (doc.getElementById('pq1209-css')) return; css();
    ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend'].forEach(t => doc.addEventListener(t, onHit, true));
    doc.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('pq1209-q')) { e.preventDefault(); openPop(e.target); } if (e.key === 'Escape') closePop(); }, true);
    let pend = new Set(), raf = 0;
    const flush = () => { raf = 0; const p = pend; pend = new Set(); p.forEach(n => { if (n.isConnected !== false) scan(n); }); };
    const mo = new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'characterData') { if (OPEN.test(m.target.nodeValue || '') || (m.target.parentElement && m.target.parentElement.classList.contains('pq1209-th'))) pend.add(m.target); }
        else m.addedNodes.forEach(n => { if (n.nodeType === 3 ? (OPEN.test(n.nodeValue || '') || EMO_T.test(n.nodeValue || '')) : n.nodeType === 1) pend.add(n); });
      }
      if (pend.size && !raf) raf = root.requestAnimationFrame ? root.requestAnimationFrame(flush) : setTimeout(flush, 30);
    });
    mo.observe(doc.documentElement, { childList: true, subtree: true, characterData: true });
    scan(doc.body || doc.documentElement);
  }
  // ---- 캔버스 글·알림창 ----
  try {
    const P = root.CanvasRenderingContext2D && root.CanvasRenderingContext2D.prototype;
    if (P && !P.__pq1209) {
      ['fillText', 'strokeText', 'measureText'].forEach(k => { const o = P[k]; if (typeof o !== 'function') return; P[k] = function (t) { if (typeof t === 'string' && OPEN.test(t)) { arguments[0] = plain(t); } return o.apply(this, arguments); }; });
      P.__pq1209 = 1;
    }
    ['alert', 'confirm'].forEach(k => { const o = root[k]; if (typeof o === 'function') root[k] = function (m) { return o.call(root, typeof m === 'string' ? plain(m) : m); }; });
  } catch (e) { }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
  root.ParenQ1209 = { split, plain, scan, kind };
})(typeof window !== 'undefined' ? window : globalThis);
