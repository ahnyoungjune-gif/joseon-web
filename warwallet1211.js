/* ==== warwallet1211.js — 대전 지갑 · 마을 우체통 꺼내기 (12/11 설계2 공통시스템 코딩 1차 · 공통시스템_설계서.md 3절 B1, 13절 B1-2) ====
   - AI 대전 냥은 저장이 아니라 「공통 고용 계정」의 대전 지갑에 쌓임 → 본편 아무 저장에서나 마을 우체통(장터)으로 꺼냄.
   - 한 번 꺼내면 그 저장의 냥(G.p.money). 지갑에서는 빠지므로 다른 저장에서는 안 보임.
   - 서버 없음: 계정 지갑은 이 기기 localStorage('warwallet1211') 임시 자리. 서버가 생기면 Store 자리만 바꿈(냥이 걸리므로 서버 재계산 — 공통 10절).
   - 치트 꼬리표 저장도 꺼낼 수 있음(5-5 4: 계정·지갑은 안 막음).
   - 글 ko·en(26개 언어 파이프 형식, 나머지 24칸은 영어). 확정 단추 오른쪽 · 취소 왼쪽 · 메시지 정중앙. 소리 없음.
   - 브라우저: window.WarWallet1211 · node: module.exports(시험은 store·game 을 넣어 씀) */
(function (root) {
'use strict';
const KEY = 'warwallet1211';
const P2 = (ko, en) => [ko, en].concat(Array(24).fill(en)).join('|');
const TXT = {
  'ww.btn': P2('마을 우체통 · 대전 지갑', 'Village mailbox · Battle wallet'),
  'ww.note': P2('대전 지갑 {n}냥', 'Battle wallet {n} nyang'),
  'ww.title': P2('마을 우체통', 'Village mailbox'),
  'ww.body': P2('대전 지갑에 {n}냥이 있습니다. 이 저장으로 꺼낼까요? 한 번 꺼내면 이 저장의 냥이 되고 다른 저장에서는 보이지 않습니다.', 'Your battle wallet holds {n} nyang. Take it into this save? Once taken it belongs to this save and other saves will not see it.'),
  'ww.empty': P2('대전 지갑이 비어 있습니다. AI 대전을 하면 냥이 쌓입니다.', 'Your battle wallet is empty. AI matches add nyang to it.'),
  'ww.take': P2('꺼내기', 'Take'),
  'ww.cancel': P2('취소', 'Cancel'),
  'ww.ok': P2('확인', 'OK'),
  'ww.done': P2('{n}냥을 꺼냈습니다.', 'You took {n} nyang.')
};
const LANGS = () => (root && root.TJ_LANG_ORDER1210) || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
const lang = () => { try { return root.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
function L(k, o) { const row = TXT[k]; let s; if (!row) s = k; else { const a = row.split('|'); s = a[Math.max(0, LANGS().indexOf(lang()))] || a[1] || a[0]; } if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }
const fmtN = n => Math.round(n).toLocaleString('en-US');

/* 계정 지갑 저장 자리(서버 전: localStorage). 시험은 make(store) 로 다른 자리를 넣음 */
const lsStore = { get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, v); } catch (e) { } } };

function make(store, gameOf) {
  store = store || lsStore;
  gameOf = gameOf || (() => { try { return typeof G !== 'undefined' && G && G.p ? G : null; } catch (e) { return null; } });
  const W = {
    load() { let d = null; try { d = JSON.parse(store.get() || 'null'); } catch (e) { } d = d || {}; d.bal = Math.max(0, +d.bal || 0); d.inLog = Array.isArray(d.inLog) ? d.inLog : []; d.outLog = Array.isArray(d.outLog) ? d.outLog : []; return d; },
    save(d) { d.inLog = d.inLog.slice(-50); d.outLog = d.outLog.slice(-50); store.set(JSON.stringify(d)); },
    balance() { return this.load().bal; },
    /* 냥 넣기(AI 대전 결과 등). src = 'labvs1211:ai1:win' 처럼 어디서 왔는지 */
    add(n, src) { n = Math.max(0, Math.round(+n || 0)); if (!n) return this.balance(); const d = this.load(); d.bal += n; d.inLog.push({ at: Date.now(), n, src: String(src || '') }); this.save(d); return d.bal; },
    /* 지금 저장으로 모두 꺼냄 → 꺼낸 냥(0 이면 저장 없음·빈 지갑) */
    take(g) {
      g = g || gameOf(); if (!g || !g.p) return 0;
      const d = this.load(), n = d.bal; if (n <= 0) return 0;
      const sid = root && typeof root.saveId1211 === 'function' ? root.saveId1211(g) : (g.saveId || '');
      g.p.money = (g.p.money || 0) + n;
      g.warWalletIn1211 = (g.warWalletIn1211 || 0) + n;   // 이 저장으로 꺼낸 합(기록)
      d.bal = 0; d.outLog.push({ at: Date.now(), n, saveId: sid }); this.save(d);
      return n;
    }
  };
  return W;
}

const WW = make();
WW.make = make; WW.L = L; WW.TXT = TXT;
if (typeof module !== 'undefined' && module.exports) module.exports = WW;
if (!root || typeof document === 'undefined') return;
if (root.WarWallet1211 || root.DEMO) return;
root.WarWallet1211 = WW;

/* ---------- 정중앙 확인 창(취소 왼쪽 · 확정 오른쪽) ---------- */
/* will-change:transform = 이 창만 글자를 회색 다듬기로 그림. 윈도 크롬의 LCD 다듬기가 어두운 바탕 가는 명조 글자에 빨강·파랑 테를 남겨 낱자마다 색이 섞여 보이던 것(master 12/11) */
function modal(title, body, btns) {
  return new Promise(res => {
    const o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483200;background:rgba(10,6,3,.62);display:flex;align-items:center;justify-content:center;font-family:"Gowun Batang","Nanum Myeongjo",serif';
    const btnCss = 'font:inherit;font-weight:700;font-size:16px;color:#f3e7c9;background:#3b2414;border:2px solid #c9a24a;border-radius:9px;padding:.45em 1.1em;cursor:pointer';
    o.innerHTML = '<div style="width:min(520px,90vw);background:#2a1a10;border:2px solid #c9a24a;border-radius:12px;padding:22px 22px 18px;color:#f3e7c9;text-align:center;will-change:transform">' +
      (title ? '<h3 style="margin:0 0 10px;font-size:20px;color:#f3d27a">' + title + '</h3>' : '') + '<p style="margin:6px 0;line-height:1.55">' + body + '</p>' +
      '<div style="display:flex;justify-content:' + (btns.length > 1 ? 'space-between' : 'center') + ';gap:10px;margin-top:16px">' +
      btns.map(b => '<button data-k="' + b.k + '" style="' + btnCss + (b.main ? ';background:#7a4a14;border-color:#f3d27a' : '') + '">' + b.t + '</button>').join('') + '</div></div>';
    o.querySelectorAll('button').forEach(b => b.onclick = () => { o.remove(); res(b.dataset.k); });
    document.body.appendChild(o); modal.last = o;
  });
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function openMailbox() {
  const n = WW.balance();
  if (n <= 0) { await modal(esc(L('ww.title')), esc(L('ww.empty')), [{ k: 'ok', t: esc(L('ww.ok')), main: 1 }]); return 0; }
  const k = await modal(esc(L('ww.title')), esc(L('ww.body', { n: fmtN(n) })), [{ k: 'no', t: esc(L('ww.cancel')) }, { k: 'ok', t: esc(L('ww.take')), main: 1 }]);
  if (k !== 'ok') return 0;
  const got = WW.take();
  if (got > 0) { try { if (typeof toast === 'function') toast(L('ww.done', { n: fmtN(got) })); } catch (e) { } try { if (typeof refresh === 'function') refresh(); } catch (e) { } }
  return got;
}
WW.open = openMailbox; WW.modal = modal;

/* ---------- 장터(market) 단추 — labvs1211 병영 단추와 같은 감싸기 방식 ---------- */
function install() {
  if (typeof bActions === 'function' && !bActions.__ww1211) {
    const _ba = bActions;
    const w = function (id) { const A = _ba.apply(this, arguments); try { if (id === 'market' && Array.isArray(A) && !A.some(a => a && a.ww1211)) A.push({ l: L('ww.btn'), note: L('ww.note', { n: fmtN(WW.balance()) }), fn: () => openMailbox(), ww1211: 1 }); } catch (e) { } return A; };
    w.__ww1211 = true; root.bActions = bActions = w;   // eslint-disable-line no-global-assign
  }
}
try { install(); } catch (e) { console.error(e); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { try { install(); } catch (e) { } });
root.addEventListener('load', () => { try { install(); } catch (e) { } setTimeout(() => { try { install(); } catch (e) { } }, 2000); });
})(typeof window !== 'undefined' ? window : null);
