/* ==== cheattag1211.js — 치트 꼬리표 (12/11 설계2 공통시스템 코딩 1차 · 공통시스템_설계서.md 5-5 · master 12/11 「켠 순간 기준」) ====
   - 꼬리표는 치트를 **실제로 켠 순간**에만 붙음: 설정 치트 칸 #st-cheat 을 켬, 치트 상자 안 단추를 실제로 누름.
     치트 상자가 보이기만 해서는 붙지 않음(memo1123.js 227줄을 같이 고침: 보이기만 해서는 cheatAll 을 안 부름).
   - 처음 켤 때 정중앙 확인 창 1번: 취소 왼쪽 · 치트 쓰기 오른쪽. 취소하면 그 치트는 안 켜지고 꼬리표도 없음.
   - G.cheatTag = { at, by } — 그 저장에 영구(끄더라도 안 지움). G 통째로 저장되므로 저장 파일에 남음. 새 게임은 G 가 새로 생겨 꼬리표 없음.
   - 빠지는 곳: 그 저장 데이터를 쓰는 대전(전투실험실 붕괴전 등)·순위·실물 상. 계정은 안 막음(균형전·미니게임 대전·대전 지갑은 그대로).
   - 서버 자리(가짜): saveId 꼬리표 표 — 한 번 받으면 안 지움. 저장 파일을 고쳐 cheat 0 을 보내도 거절(localStorage 'cheatsrv1211').
   - 예전 저장(이 파일 전에 G.settings.cheat 를 켠 채 저장된 것)은 처음 읽을 때 꼬리표를 붙임(by 'old-save').
   - 치트 효과는 지금처럼 cheatOn(), 꼬리표는 cheatTagged() 로 따로 읽음.
   - 글 ko·en(26개 언어 파이프 형식). 이모지·괄호 없음. 소리 없음.
   - 브라우저: window.markCheat · window.cheatTagged · window.saveId1211 · window.CheatTag1211 / node: module.exports */
(function (root) {
'use strict';
const SRV_KEY = 'cheatsrv1211';
const P2 = (ko, en) => [ko, en].concat(Array(24).fill(en)).join('|');
const TXT = {
  'ct.title': P2('치트 쓰기', 'Use cheats'),
  'ct.body': P2('치트를 쓰면 이 저장은 저장 데이터를 쓰는 대전·순위·실물 상에 나갈 수 없습니다. 끄더라도 그대로입니다. 새 게임이나 미니게임 대전은 됩니다.', 'If you use cheats, this save can no longer enter matches, rankings or real prizes that use save data. It stays that way even if you turn cheats off. New games and minigame matches still work.'),
  'ct.ok': P2('치트 쓰기', 'Use cheats'),
  'ct.cancel': P2('취소', 'Cancel'),
  'ct.blocked': P2('이 저장은 치트를 쓴 저장이라 저장 데이터를 쓰는 대전·순위·실물 상에 나갈 수 없습니다. 균형전이나 새 게임 저장으로는 겨룰 수 있습니다.', 'This save has used cheats, so it cannot enter matches, rankings or real prizes that use save data. You can still play Balanced matches, or use a new save.'),
  'ct.close': P2('확인', 'OK')
};
const LANGS = () => (root && root.TJ_LANG_ORDER1210) || ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
const lang = () => { try { return root.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'; } catch (e) { return 'ko'; } };
function L(k) { const row = TXT[k]; if (!row) return k; const a = row.split('|'); return a[Math.max(0, LANGS().indexOf(lang()))] || a[1] || a[0]; }

const lsSrv = { get() { try { return localStorage.getItem(SRV_KEY); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(SRV_KEY, v); } catch (e) { } } };

function make(gameOf, srvStore) {
  gameOf = gameOf || (() => { try { return typeof G !== 'undefined' && G ? G : null; } catch (e) { return null; } });
  srvStore = srvStore || lsSrv;
  /* 저장 만들 때 한 번 정하는 값(없으면 지금 정함 — G 와 함께 저장됨) */
  function saveId(g) { g = g || gameOf(); if (!g) return ''; if (!g.saveId) g.saveId = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); return g.saveId; }
  /* 가짜 서버: saveId 꼬리표 표(지우는 함수 없음) */
  const Srv = {
    list() { try { return JSON.parse(srvStore.get() || '[]'); } catch (e) { return []; } },
    has(id) { return !!id && this.list().indexOf(id) >= 0; },
    add(id) { if (!id) return; const a = this.list(); if (a.indexOf(id) < 0) { a.push(id); srvStore.set(JSON.stringify(a.slice(-5000))); } },
    /* 저장 데이터를 쓰는 대전 요청 검사: { saveId, cheat: 1/0 } → { ok, why } */
    check(req) { req = req || {}; if (req.cheat) { this.add(req.saveId); return { ok: false, why: 'cheat' }; } if (this.has(req.saveId)) return { ok: false, why: 'cheat-table' }; return { ok: true }; }
  };
  function markCheat(by, g) {
    g = g || gameOf(); if (!g) return null;
    if (!g.cheatTag) g.cheatTag = { at: Date.now(), by: String(by || 'cheat') };
    Srv.add(saveId(g));   // 서버가 생기면 여기서 알림(지금은 기기 안 표)
    return g.cheatTag;
  }
  function cheatTagged(g) {
    g = g || gameOf(); if (!g) return false;
    if (!g.cheatTag && g.settings && g.settings.cheat) markCheat('old-save', g);   // 이 파일 전 저장
    return !!g.cheatTag;
  }
  /* 저장 데이터를 쓰는 대전에 낼 요청(붕괴전 등) */
  function matchReq(g) { g = g || gameOf(); return { saveId: saveId(g), cheat: cheatTagged(g) ? 1 : 0 }; }
  /* 저장 데이터를 쓰는 대전에 나갈 수 있나 — 꼬리표 또는 서버 표에 있으면 안 됨 */
  function canEnterSaveMatch(g) { g = g || gameOf(); if (!g) return true; return Srv.check(matchReq(g)).ok; }
  return { saveId, markCheat, cheatTagged, matchReq, canEnterSaveMatch, Srv };
}

const CT = make();
CT.make = make; CT.L = L; CT.TXT = TXT;
if (typeof module !== 'undefined' && module.exports) module.exports = CT;
if (!root || typeof document === 'undefined') return;
if (root.CheatTag1211) return;
root.CheatTag1211 = CT;
root.markCheat = CT.markCheat; root.cheatTagged = CT.cheatTagged; root.saveId1211 = CT.saveId;

/* ---------- 정중앙 확인 창(취소 왼쪽 · 확정 오른쪽) ---------- */
/* will-change:transform = 이 창만 글자를 회색 다듬기로 그림. 윈도 크롬의 LCD 다듬기가 어두운 바탕 가는 명조 글자에 빨강·파랑 테를 남겨 낱자마다 색이 섞여 보이던 것(master 12/11) */
function modal(title, body, btns) {
  return new Promise(res => {
    const o = document.createElement('div'); o.id = 'ct1211-modal';
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483300;background:rgba(10,6,3,.62);display:flex;align-items:center;justify-content:center;font-family:"Gowun Batang","Nanum Myeongjo",serif';
    const btnCss = 'font:inherit;font-weight:700;font-size:16px;color:#f3e7c9;background:#3b2414;border:2px solid #c9a24a;border-radius:9px;padding:.45em 1.1em;cursor:pointer';
    o.innerHTML = '<div style="width:min(540px,90vw);background:#2a1a10;border:2px solid #c9a24a;border-radius:12px;padding:22px 22px 18px;color:#f3e7c9;text-align:center;will-change:transform">' +
      (title ? '<h3 style="margin:0 0 10px;font-size:20px;color:#f3d27a">' + title + '</h3>' : '') + '<p style="margin:6px 0;line-height:1.55">' + body + '</p>' +
      '<div style="display:flex;justify-content:' + (btns.length > 1 ? 'space-between' : 'center') + ';gap:10px;margin-top:16px">' +
      btns.map(b => '<button data-k="' + b.k + '" style="' + btnCss + (b.main ? ';background:#7a4a14;border-color:#f3d27a' : '') + '">' + b.t + '</button>').join('') + '</div></div>';
    o.querySelectorAll('button').forEach(b => b.onclick = () => { o.remove(); res(b.dataset.k); });
    document.body.appendChild(o);
  });
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function confirmCheat() { return modal(esc(L('ct.title')), esc(L('ct.body')), [{ k: 'no', t: esc(L('ct.cancel')) }, { k: 'ok', t: esc(L('ct.ok')), main: 1 }]).then(k => k === 'ok'); }
function showBlocked() { return modal('', esc(L('ct.blocked')), [{ k: 'ok', t: esc(L('ct.close')), main: 1 }]); }
CT.confirmCheat = confirmCheat; CT.showBlocked = showBlocked; CT.modal = modal;

/* ---------- 켠 순간 잡기: 치트 상자 안 입력을 문서 잡기 단계에서 먼저 받음(estate·menu2·testlord·arms·lab·게임 언어판 묶음 모두 같은 id) ---------- */
let passing = false, asking = false;
const hasGame = () => { try { return typeof G !== 'undefined' && !!G && !!G.p; } catch (e) { return false; } };
function runCheatAll() { try { if (typeof root.m23CheatAll === 'function' && hasGame()) root.m23CheatAll(); } catch (e) { } }
/* 설정 치트 칸 켬 */
document.addEventListener('change', e => {
  const el = e.target; if (passing || !el || el.id !== 'st-cheat' || !el.checked || !hasGame()) return;
  if (CT.cheatTagged()) { setTimeout(runCheatAll, 0); return; }   // 이미 꼬리표 → 그대로 켜고 치트 상자 몫(cheatAll)도 이때
  e.stopImmediatePropagation(); el.checked = false; if (asking) return; asking = true;
  confirmCheat().then(ok => {
    asking = false; if (!ok) return;
    CT.markCheat('st-cheat');
    passing = true; try { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); } finally { passing = false; }
    runCheatAll();
  });
}, true);
/* 치트 상자 안 단추를 실제로 누름 */
document.addEventListener('click', e => {
  if (passing || !e.target || !e.target.closest) return;
  const b = e.target.closest('button'); if (!b || !b.closest('#st-cheatbox') || !hasGame()) return;
  if (CT.cheatTagged()) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (asking) return; asking = true;
  confirmCheat().then(ok => {
    asking = false; if (!ok) return;
    CT.markCheat(b.id || 'cheatbox-btn');
    passing = true; try { b.click(); } finally { passing = false; }
  });
}, true);
})(typeof window !== 'undefined' ? window : null);
