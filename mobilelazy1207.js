/* ==== mobilelazy1207.js (12/07 설계5, 대기열 25 안드로이드판 실내 애니메이션 — 1차: 영상·미디어 부담 줄이기) ====
   기존 파일(bldvid.js·index 로더·memo1123.js)은 고치지 않고 브라우저 기본 객체(HTMLMediaElement)를 감싸서 동작한다. 모바일(안드로이드·아이폰)에서만 켜지고 PC 는 그대로.
   켜는 법: 모바일 userAgent 이면 자동. 주소에 ?lazy=1 이면 PC 에서도 강제(시험용), ?lazy=0 이면 끔.
   하는 일
     ① preload: 'auto'(영상 5편을 미리 받음)를 'metadata' 로 낮춘다 — 실내 창이 실제로 재생할 때만 받는다.
     ② 영상 주소 바꿔치기: 안드로이드용 480p 영상 폴더 video/bld_m/ 이 있으면(재인코딩 뒤 만들어지는 표식 파일 video/bld_m/_ok.txt 로 확인) video/bld/ → video/bld_m/. 없으면 그대로.
     ③ 자동재생이 막히면(NotAllowedError) 조용히 넘기고, 첫 터치 때 한 번 다시 시도한다(포스터 정지 화면은 그대로 보인다).
     ④ 화면 밖·창이 닫힌 영상은 멈추고 비운다(IntersectionObserver + 제거 감지) — 디코더·메모리 해제. 앱이 백그라운드로 가면 모두 일시정지.
     ⑤ 저사양(RAM 3GB 이하·CPU 4코어 이하·데이터 절약): 겹침 전환용 둘째 영상을 만들지 않는 쪽으로 가기 어려우니, 대신 영상 높이를 줄이는 CSS 한 줄(.bv image-rendering)과 동시에 재생되는 영상 수를 MAX_PLAYING 으로 제한.
   바깥 지연 로딩(이미지 535장·3D 모델 19개·18개 언어 합본·음성·폰트)은 index 로더·memo1123 을 건드려야 해서 _INDEX_LOCK/_CORE_LOCK 뒤 2차(계획 문서 4장).
   Mobilelazy1207.stats() 로 얼마나 줄였는지 센다. 수치는 아래 상수 한 곳 // 결정 대기 */
(function () {
'use strict';
if (window.__MOBILELAZY1207) return; window.__MOBILELAZY1207 = true;
const UA_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test((navigator.userAgent || '')) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const q = (location.search || '');
const FORCE = /[?&]lazy=1\b/.test(q), OFF = /[?&]lazy=0\b/.test(q);
if (OFF || !(UA_MOBILE || FORCE)) return;
const MAX_PLAYING = 2;                 // 동시에 재생하는 영상 수 상한(저사양 디코더 보호)
const LOW_MEM_GB = 3, LOW_CPU = 4;     // 저사양 기준
const M_DIR = 'video/bld_m/', M_FROM = 'video/bld/', M_MARK = M_DIR + '_ok.txt';
const conn = navigator.connection || {};
const LOW = (navigator.deviceMemory && navigator.deviceMemory <= LOW_MEM_GB) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= LOW_CPU) || !!conn.saveData;
const stat = { preloadLowered: 0, srcRedirected: 0, playBlocked: 0, released: 0, paused: 0, low: LOW };
let mDirOk = null;
(function probe() { try { fetch(M_MARK, { method: 'HEAD' }).then(r => { mDirOk = r.ok; }).catch(() => { mDirOk = false; }); } catch (e) { mDirOk = false; } })();
const P = HTMLMediaElement.prototype;
/* ① preload */
(function () {
  const d = Object.getOwnPropertyDescriptor(P, 'preload'); if (!d || !d.set) return;
  Object.defineProperty(P, 'preload', { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { if (v === 'auto') { v = 'metadata'; stat.preloadLowered++; } return d.set.call(this, v); } });
})();
/* ② 영상 주소 바꿔치기 */
const redirect = u => { try { if (mDirOk && typeof u === 'string' && u.indexOf(M_FROM) >= 0 && u.indexOf(M_DIR) < 0) { stat.srcRedirected++; return u.replace(M_FROM, M_DIR); } } catch (e) {} return u; };
(function () {
  const d = Object.getOwnPropertyDescriptor(P, 'src'); if (d && d.set) Object.defineProperty(P, 'src', { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { return d.set.call(this, redirect(v)); } });
  const sa = P.setAttribute || Element.prototype.setAttribute; const _sa = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (n, v) { if (this instanceof HTMLMediaElement && String(n).toLowerCase() === 'src') v = redirect(v); return _sa.call(this, n, v); };
})();
/* ③ 자동재생이 막혀도 에러로 안 끝나게 + 첫 터치 때 재시도 */
const blocked = new Set();
(function () {
  const _play = P.play;
  P.play = function () {
    let r; try { r = _play.apply(this, arguments); } catch (e) { return Promise.resolve(); }
    if (r && typeof r.catch === 'function') r = r.catch(err => { if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) { if (err.name === 'NotAllowedError') { stat.playBlocked++; blocked.add(this); } } return undefined; });
    return r;
  };
  const retry = () => { for (const v of Array.from(blocked)) { blocked.delete(v); try { if (v.isConnected) v.play(); } catch (e) {} } };
  window.addEventListener('touchstart', retry, { passive: true }); window.addEventListener('pointerdown', retry, { passive: true });
})();
/* ④ 화면 밖·제거된 영상은 멈추고 비운다 + 동시 재생 수 제한 */
const vis = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => { for (const e of es) { const v = e.target; if (!e.isIntersecting) { try { if (!v.paused) { v.pause(); stat.paused++; } } catch (er) {} } else if (v.dataset.mlPaused === '1') { v.dataset.mlPaused = ''; try { v.play(); } catch (er) {} } if (!e.isIntersecting) v.dataset.mlPaused = '1'; } }, { threshold: 0.01 }) : null;
function release(v) { try { v.pause(); v.removeAttribute('src'); v.load(); stat.released++; } catch (e) {} if (vis) try { vis.unobserve(v); } catch (e) {} }
function limitPlaying() {
  const vs = Array.from(document.querySelectorAll('video')).filter(v => !v.paused && !v.ended);
  for (let i = MAX_PLAYING; i < vs.length; i++) { try { vs[i].pause(); vs[i].dataset.mlPaused = '1'; stat.paused++; } catch (e) {} }
}
function start() {
  if (!document.body) return;
  new MutationObserver(ms => {
    for (const m of ms) {
      for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; const vs = n.tagName === 'VIDEO' ? [n] : Array.from(n.querySelectorAll ? n.querySelectorAll('video') : []); for (const v of vs) { if (vis) vis.observe(v); } }
      for (const n of m.removedNodes) { if (n.nodeType !== 1) continue; const vs = n.tagName === 'VIDEO' ? [n] : Array.from(n.querySelectorAll ? n.querySelectorAll('video') : []); for (const v of vs) release(v); }
    }
    if (LOW) limitPlaying();
  }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('visibilitychange', () => { const hide = document.hidden; for (const v of document.querySelectorAll('video')) { try { if (hide) { if (!v.paused) { v.pause(); v.dataset.mlPaused = '1'; stat.paused++; } } else if (v.dataset.mlPaused === '1') { v.dataset.mlPaused = ''; v.play(); } } catch (e) {} } });
}
if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
/* ⑥ (2차) 3D 모델·three.js: 3D 마을이 꺼져 있으면(모바일 기본 2D) models/*.js(14MB+)·lib/three 를 받지 않는다. 3D 를 켜면(view3d()) 그대로 받는다.
      town3d.js 의 t3Script 가 <script> 를 만들어 src 를 넣는 순간 빈 스크립트(data:)로 바꿔 onload 만 불리게 한다. */
(function () {
  const d = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src'); if (!d || !d.set) return;
  const off3d = () => { try { return typeof view3d === 'function' ? !view3d() : true; } catch (e) { return true; } };
  Object.defineProperty(HTMLScriptElement.prototype, 'src', { configurable: true, enumerable: d.enumerable, get: d.get, set(v) {
    try { if (typeof v === 'string' && /^(\.\/)?(models\/[^/]+\.js|lib\/(three\.min|GLTFLoader|SkeletonUtils)\.js)/.test(v) && off3d()) { stat.blocked3d = (stat.blocked3d || 0) + 1; v = 'data:text/javascript,'; } } catch (e) {}
    return d.set.call(this, v);
  } });
})();
/* ⑦ (2차) 이미지 미리 받기 줄 세우기(저사양·?lazyimg=1 만): 화면에 안 붙은 <img>/new Image() 가 한꺼번에 535장을 받는 것을 처음 FIRST_PASS 장만 바로, 나머지는 동시 IMG_CONC 장씩 로드 끝난 뒤 순서대로.
      늦게 받는 동안 complete 는 false 로 보여, 「complete 면 그린다」 코드가 빈 그림을 영영 쓰지 않게 한다(로드가 끝나면 load 이벤트가 그대로 불린다). */
const IMG_THROTTLE = LOW || /[?&]lazyimg=1/.test(q);
const FIRST_PASS = 40, IMG_CONC = 4;
stat.imgThrottle = !!IMG_THROTTLE;
if (IMG_THROTTLE) try { (function () {
  const sd = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), cd = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'complete');
  if (!sd || !sd.set || !cd || !cd.get) return;
  const queue = []; let active = 0, count = 0, ready = false;
  const pump = () => { while (ready && active < IMG_CONC && queue.length) { const im = queue.shift(); active++; im.__mlWait = false; const done = () => { active--; pump(); }; im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true }); sd.set.call(im, im.__mlSrc); } };
  window.addEventListener('load', () => setTimeout(() => { ready = true; pump(); }, 800));
  Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: sd.enumerable,
    get() { return this.__mlWait ? this.__mlSrc : sd.get.call(this); },
    set(v) { if (typeof v === 'string' && /^(\.\/)?img\//.test(v) && !this.isConnected && ++count > FIRST_PASS) { this.__mlSrc = v; this.__mlWait = true; stat.imgDeferred = (stat.imgDeferred || 0) + 1; queue.push(this); if (ready) pump(); /* 12/08: 로드 800ms 뒤(ready) 게임 도중 새로 만든 그림은 pump 를 불러야 영영 안 멈춘다 — 제미나이 검토 2-3 */ return; } this.__mlWait = false; return sd.set.call(this, v); } });
  Object.defineProperty(HTMLImageElement.prototype, 'complete', { configurable: true, enumerable: cd.enumerable, get() { return this.__mlWait ? false : cd.get.call(this); } });
})(); } catch (e) { stat.imgErr = String(e && e.message); }
window.Mobilelazy1207 = { stats: () => Object.assign({}, stat), low: LOW, mDirOk: () => mDirOk, consts: { MAX_PLAYING, LOW_MEM_GB, LOW_CPU, M_DIR } };
})();
