/* ==== share1211.js (12/11 설계4) 작품 나누기 0단계 — 시험 메뉴 전용 「긴 공유 글」 (서버 없음)
   설계: D:\조선입지전_새프로젝트\설계4\지형제작공유_1211\설계서.md §5·§6·§8·§9·§12-1(K2~K5·K10·K11), 판 구분 키 §9-1.
   - 도설 한 장(공학자 설계서 1-5 꼴)을 「나눔 글」로: 머리 1바이트(위 4비트 = 형식 판 1, 아래 4비트 = 0 압축 없음 / 1 deflate-raw) + 본문 + base64url.
   - 압축: 브라우저 CompressionStream('deflate-raw')(Chrome·WebView 103+). 없거나 실패하면 압축 없이 만들고(머리 0x10),
     풀 때는 DecompressionStream 이 없으면 이 파일 안의 작은 inflate 로 푼다(옛 WebView 에서도 받은 글은 읽힘).
   - 판 구분: platform(android|pc|trial)·edition(teen|adult) — 빌드 상수가 정함(window.BUILD_PLATFORM1211, 없으면 이 폴더 = 안드로이드판).
     edition 은 AdultGate1211.verified() 통과 여부. trial 은 만들기·받기 모두 거절. 판이 다르면 거절.
   - 이름 글은 wordfilter1211.js(대기실과 같은 한 파일) 1차 검사.
   - 시험 메뉴 전용: 주소에 ?test=share1211 이 있을 때만 「작품 나누기 (시험)」 단추가 보인다. 정식 메뉴·체험판·19금 화면에는 없다.
   - 받은 도설은 G.p.share1211.recv 에 보관(정식 도설 모듈 BP1211 이 생기면 그쪽 「받은 도설」로 옮김). 팔기 없음.
   - 품질 계산은 공학자 설계서 1-7 식의 시험용 간이판(부품표는 아래 3개 견본에 필요한 만큼만). 정식 BP1211.calc 가 생기면 그것을 쓴다.
   - 1단계(12/11): 로컬 나눔 서버(설계4\지형제작공유_1211\서버, wrangler dev --local)에 올리기 → 8자 코드, 코드로 받기 → 미리보기 → 불러오기.
     시험 주소(?test=share1211)에서만 서버를 부른다. 받은 도설은 품질을 다시 계산하고, 본체가 그대로면 canSell()=false. */
(function () {
'use strict';
if (window.Share1211) return;
const Q0 = (() => { try { return location.search || ''; } catch (e) { return ''; } })();
const TEST = /[?&]test=share1211\b/.test(Q0);
const FMT = 1;                       // 나눔 글 형식 판
const MAXLEN = 20000;                // 받는 글 길이 상한(글자)

/* ---------- 글 ---------- */
const lang = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : (window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || 'ko'); } catch (e) { return 'ko'; } };
function L(k, o) {
  const T = window.SHARE1211_TX || {}, lg = lang();
  let s = (T[lg] && T[lg][k]) || (lg === 'ko' ? null : (T.en && T.en[k])) || (T.ko && T.ko[k]) || k;
  if (o) s = s.replace(/\{(\w+)\}/g, (m, n) => (o[n] != null ? o[n] : m));
  return s;
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
function say(t) { try { if (typeof toast === 'function') return toast(t); } catch (e) { } const el = document.getElementById('toast'); if (el) { el.textContent = t; el.hidden = false; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2400); } }

/* ---------- 판 구분 키(확정 master 12/11) ---------- */
function platform() {
  if (window.DEMO || window.M23_IS_DEMO) return 'trial';
  const b = window.BUILD_PLATFORM1211; return b === 'pc' || b === 'trial' ? b : 'android';
}
function edition() { try { return window.AdultGate1211 && window.AdultGate1211.verified() ? 'adult' : 'teen'; } catch (e) { return 'teen'; } }

/* ---------- 바이트·base64url ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
function b64u(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(str) { const t = str.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/'); const pad = t.length % 4 ? '='.repeat(4 - t.length % 4) : ''; const s = atob(t + pad); const o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o; }

/* ---------- 압축 ---------- */
async function viaStream(bytes, Ctor) { const st = new Blob([bytes]).stream().pipeThrough(new Ctor('deflate-raw')); return new Uint8Array(await new Response(st).arrayBuffer()); }
function canStream(Ctor) { try { if (typeof Ctor !== 'function') return false; new Ctor('deflate-raw'); return true; } catch (e) { return false; } }
const CAN = { comp: canStream(window.CompressionStream), decomp: canStream(window.DecompressionStream) };

/* 작은 inflate(RFC 1951, 저장·고정·동적 허프만) — DecompressionStream 이 없는 옛 WebView 용 */
const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEXT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DEXT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const CLORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
function inflateRaw(src) {
  let pos = 0, buf = 0, cnt = 0; let out = new Uint8Array(Math.max(1024, src.length * 4)), op = 0;
  const need = n => { if (op + n > out.length) { const o = new Uint8Array(Math.max(out.length * 2, op + n)); o.set(out); out = o; } };
  const bits = n => { while (cnt < n) { if (pos >= src.length) throw new Error('eof'); buf |= src[pos++] << cnt; cnt += 8; } const v = buf & ((1 << n) - 1); buf >>>= n; cnt -= n; return v; };
  const build = lens => { const count = new Uint16Array(16), offs = new Uint16Array(16), sym = new Uint16Array(lens.length); for (const l of lens) count[l]++; count[0] = 0; for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1]; for (let i = 0; i < lens.length; i++) if (lens[i]) sym[offs[lens[i]]++] = i; return { count, sym }; };
  const decode = h => { let code = 0, first = 0, index = 0; for (let len = 1; len < 16; len++) { code |= bits(1); const c = h.count[len]; if (code - c < first) return h.sym[index + (code - first)]; index += c; first += c; first <<= 1; code <<= 1; } throw new Error('code'); };
  let FL = null, FD = null;
  for (;;) {
    const last = bits(1), type = bits(2);
    if (type === 0) {
      buf = 0; cnt = 0; if (pos + 4 > src.length) throw new Error('eof');
      const len = src[pos] | (src[pos + 1] << 8); pos += 4; if (pos + len > src.length) throw new Error('eof');
      need(len); out.set(src.subarray(pos, pos + len), op); op += len; pos += len;
    } else if (type === 1 || type === 2) {
      let lit, dst;
      if (type === 1) {
        if (!FL) { const l = new Array(288); for (let i = 0; i < 288; i++) l[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8; FL = build(l); FD = build(new Array(30).fill(5)); }
        lit = FL; dst = FD;
      } else {
        const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
        const cl = new Array(19).fill(0); for (let i = 0; i < hclen; i++) cl[CLORD[i]] = bits(3);
        const ch = build(cl), lens = [];
        while (lens.length < hlit + hdist) {
          const s = decode(ch);
          if (s < 16) lens.push(s);
          else if (s === 16) { if (!lens.length) throw new Error('rep'); const p = lens[lens.length - 1]; for (let r = 3 + bits(2); r > 0; r--) lens.push(p); }
          else if (s === 17) { for (let r = 3 + bits(3); r > 0; r--) lens.push(0); }
          else { for (let r = 11 + bits(7); r > 0; r--) lens.push(0); }
        }
        lit = build(lens.slice(0, hlit)); dst = build(lens.slice(hlit, hlit + hdist));
      }
      for (;;) {
        const s = decode(lit);
        if (s < 256) { need(1); out[op++] = s; }
        else if (s === 256) break;
        else {
          const li = s - 257; if (li >= 29) throw new Error('len');
          const len = LBASE[li] + bits(LEXT[li]); const di = decode(dst); if (di >= 30) throw new Error('dist');
          const d = DBASE[di] + bits(DEXT[di]); if (d > op) throw new Error('far');
          need(len); for (let i = 0; i < len; i++, op++) out[op] = out[op - d];
        }
      }
    } else throw new Error('type');
    if (last) break;
  }
  return out.subarray(0, op);
}
async function deflateRaw(bytes) { return viaStream(bytes, window.CompressionStream); }
async function unzip(bytes) { if (CAN.decomp) { try { return await viaStream(bytes, window.DecompressionStream); } catch (e) { } } return inflateRaw(bytes); }

/* ---------- 시험용 간이 품질 계산(공학자 설계서 1-7) ---------- */
const GQ = [0.62, 0.82, 1.0, 1.0];
const CATW = { ride: { dur: 0.5, use: 0.3, bea: 0.2 }, mach: { dur: 0.4, use: 0.5, bea: 0.1 }, chem: { dur: 0.2, use: 0.6, bea: 0.2 } };   // mach = steam 틀 값, chem 은 [가정]
const PW = { body: { dur: 1, use: 1, bea: 1 }, wheel: { dur: 1, use: 2, bea: 0.5 }, rim: { dur: 2, use: 0.5, bea: 0.5 }, wrap: { dur: 0.5, use: 1, bea: 1 }, axle: { dur: 2, use: 1, bea: 0 } };   // 1-5 ride 표. 없으면 1
function calc(bp, intel) {
  const cw = CATW[bp.cat] || { dur: 1 / 3, use: 1 / 3, bea: 1 / 3 };
  const num = { dur: 0, use: 0, bea: 0 }, den = { dur: 0, use: 0, bea: 0 }; let lvSum = 0, lvN = 0;
  for (const [k, lv, n, ops] of bp.pt || []) {
    let mul = 1; for (const o of ops || []) { const t = +String(o).split('@')[1] || 0; mul *= 1 + 0.05 * t; }
    const p = GQ[Math.max(0, Math.min(3, lv | 0))] * Math.min(1.15, mul), w = PW[k] || { dur: 1, use: 1, bea: 1 };
    for (const d of ['dur', 'use', 'bea']) { num[d] += w[d] * p * n; den[d] += w[d] * n; }
    lvSum += lv * n; lvN += n;
  }
  const v = {}; for (const d of ['dur', 'use', 'bea']) v[d] = den[d] ? num[d] / den[d] * 100 : 0;
  const S = (cw.dur * v.dur + cw.use * v.use + cw.bea * v.bea) / 100;
  const q = Math.max(10, Math.min(100, Math.round(70 * S + (intel == null ? 90 : intel) / 10 + 4 * (lvN ? lvSum / lvN : 0) + (bp.sim && bp.sim.mini || 0))));
  return { q, dur: Math.round(v.dur), use: Math.round(v.use), bea: Math.round(v.bea) };
}
const grade = q => (q >= 80 ? 2 : q >= 50 ? 1 : 0);

/* ---------- 시험 견본 3개(K2) — 공학자 설계서 1-5 꼴 ---------- */
function samples() {
  const mk = (o) => { const c = calc(o); o.q = c.q; o.gr = grade(c.q); o.sim = Object.assign({ cost: 0, days: 0, mini: 0 }, o.sim || {}, { dur: c.dur, use: c.use, bea: c.bea }); return o; };
  return [
    mk({ id: 'bp_cart_t1', t: 'cart', nm: L('sh_t_cart'), cat: 'ride', sub: null, form: null, wheel: 'iron', color: 'plain', deco: 'none', from: null, y: 1795, m: 4, sold: 0, excl: null,
      pt: [['body', 1, 1, ['saw@0', 'plane@0'], 'a2', 0], ['wheel', 1, 2, ['saw@0', 'adze@0'], 'a1', 0], ['rim', 1, 2, ['forge@0'], 'a1', 0], ['axle', 1, 1, ['saw@0', 'plane@0'], 'a2', 0]],
      as: [['a1', 'asm@0', 'a2'], ['a2', 'asm@0', null]], sim: { days: 2 } }),
    mk({ id: 'bp_eng_4_0_1', t: 'eng_4_0', nm: L('sh_t_pump'), cat: 'mach', sub: 'steam', form: 'pump', wheel: null, color: 'plain', deco: 'none', from: null, y: 1885, m: 3, sold: 0, excl: null,
      pt: [['boiler', 1, 1, ['forge@1', 'fire@0'], 'a2', 0], ['cyl', 1, 1, ['cast@1', 'bore@0'], 'a1', 0], ['piston', 1, 1, ['forge@1', 'wind@0'], 'a1', 0], ['valve', 1, 1, ['cast@1'], 'a1', 0],
        ['pipe', 1, 3, ['forge@1'], 'a2', 0], ['frame', 1, 1, ['saw@0', 'plane@0'], 'a3', 0], ['beam', 1, 1, ['saw@0'], 'a3', 0], ['pumprod', 1, 1, ['forge@1'], 'a3', 0]],
      as: [['a1', 'asm@0', 'a2'], ['a2', 'asm@0', 'a3'], ['a3', 'asm@0', null]], sim: { days: 4 } }),
    mk({ id: 'bp_soap_1', t: 'soap', nm: L('sh_t_soap'), cat: 'chem', sub: null, form: null, wheel: null, color: 'plain', deco: 'none', from: null, y: 1890, m: 6, sold: 0, excl: null,
      pt: [['flask', 2, 1, ['boil@1'], 'a1', 0], ['bowl', 1, 1, ['fire@0'], 'a1', 0], ['lid', 0, 1, ['saw@0', 'plane@0'], 'a1', 0]],
      as: [['a1', 'asm@0', null]], sim: { days: 2 } })
  ];
}

/* ---------- 나눔 글 만들기·읽기 ---------- */
function canon(o) { if (Array.isArray(o)) return '[' + o.map(canon).join(',') + ']'; if (o && typeof o === 'object') return '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + canon(o[k])).join(',') + '}'; return JSON.stringify(o); }
function hash(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }
function nick() { try { return (G && G.p && (G.p.name || G.p.nm)) || ''; } catch (e) { return ''; } }

async function encode(bp, opt) {
  opt = opt || {};
  const pf = platform(); if (pf === 'trial') return { ok: false, why: 'sh_trial' };
  const wf = window.WordFilter1211; if (wf && !wf.check(bp.nm || '', { teen: edition() === 'teen' }).ok) return { ok: false, why: 'sh_word' };
  const env = { v: FMT, k: 'bp', pf, ed: edition(), by: opt.by != null ? opt.by : nick(), d: bp };
  const raw = enc.encode(JSON.stringify(env));
  let body = raw, flag = 0, note = null;
  if (!opt.noZip && CAN.comp) { try { body = await deflateRaw(raw); flag = 1; } catch (e) { body = raw; flag = 0; note = 'sh_nozip'; } }
  else if (!opt.noZip) note = 'sh_nozip';
  const all = new Uint8Array(body.length + 1); all[0] = (FMT << 4) | flag; all.set(body, 1);
  const text = b64u(all);
  return { ok: true, text, rawBytes: raw.length, bodyBytes: body.length, zip: flag === 1, note };
}
async function decode(text, opt) {
  opt = opt || {};
  if (platform() === 'trial') return { ok: false, why: 'sh_trial' };
  if (!text || typeof text !== 'string' || text.length > MAXLEN) return { ok: false, why: 'sh_bad' };
  let all; try { all = unb64u(text.trim()); } catch (e) { return { ok: false, why: 'sh_bad' }; }
  if (all.length < 2) return { ok: false, why: 'sh_bad' };
  const ver = all[0] >> 4, flag = all[0] & 15;
  if (ver > FMT && ver <= 3) return { ok: false, why: 'sh_newer' };   // 가까운 다음 판만 「더 새 판」, 나머지는 못 읽는 글
  if (ver !== FMT || flag > 1) return { ok: false, why: 'sh_bad' };
  let raw; try { raw = flag ? (opt.jsInflate ? inflateRaw(all.subarray(1)) : await unzip(all.subarray(1))) : all.subarray(1); } catch (e) { return { ok: false, why: 'sh_bad' }; }
  let env; try { env = JSON.parse(dec.decode(raw)); } catch (e) { return { ok: false, why: 'sh_bad' }; }
  if (!env || env.k !== 'bp' || !env.d || typeof env.d !== 'object' || !Array.isArray(env.d.pt)) return { ok: false, why: 'sh_bad' };
  if (env.pf === 'trial' || env.pf !== platform() || env.ed !== edition()) return { ok: false, why: 'sh_other_ed' };
  const wf = window.WordFilter1211; if (wf && !wf.check(String(env.d.nm || '') + ' ' + String(env.by || ''), { teen: edition() === 'teen' }).ok) return { ok: false, why: 'sh_word' };
  return { ok: true, env, bp: env.d, q: calc(env.d).q, hash: hash(canon(env.d)) };
}

/* ---------- 1단계: 나눔 서버(시험 메뉴 전용, 로컬 wrangler dev) ---------- */
/* 서버 주소: ?shsrv=주소 또는 window.SHARE1211_SERVER. 시험 주소가 아니면 서버를 부르지 않는다. */
const SRV = (() => { try { const m = Q0.match(/[?&]shsrv=([^&]+)/); return (m ? decodeURIComponent(m[1]) : (window.SHARE1211_SERVER || 'http://127.0.0.1:8797')).replace(/\/+$/, ''); } catch (e) { return ''; } })();
const AKEY = () => 'share1211_aid_' + platform() + '_' + edition();   // 판마다 다른 계정(서버가 판을 계정에 묶어 보관)
async function api(path, opt) {
  if (!TEST || !SRV) return { ok: false, why: 'sh_srv_off' };
  try { const r = await fetch(SRV + path, opt); const j = await r.json().catch(() => null); return j || { ok: false, why: 'sh_srv_off' }; }
  catch (e) { return { ok: false, why: 'sh_srv_off' }; }
}
async function aid() {
  const pf = platform(); if (pf === 'trial') return null;
  let a = null; try { a = localStorage.getItem(AKEY()); } catch (e) { }
  if (a) return a;
  const r = await api('/share1211/acct', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pf, ed: edition() }) });
  if (!r.ok) return null;
  try { localStorage.setItem(AKEY(), r.aid); } catch (e) { }
  return r.aid;
}
const fmtCode = c => String(c || '').replace(/^(.{4})(.{4})$/, '$1-$2');
async function upload(bp) {
  if (platform() === 'trial') return { ok: false, why: 'sh_trial' };
  const e = await encode(bp); if (!e.ok) return e;
  const a = await aid(); if (!a) return { ok: false, why: 'sh_srv_off' };
  return api('/share1211/up', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aid: a, text: e.text, parent: bp.rcode || null, lang: lang() }) });
}
async function byCode(code) {
  if (platform() === 'trial') return { ok: false, why: 'sh_trial' };
  const a = await aid(); if (!a) return { ok: false, why: 'sh_srv_off' };
  const c = String(code || '').toUpperCase().replace(/[\s-]/g, '');
  const r = await api('/share1211/c/' + encodeURIComponent(c), { headers: { 'X-Share1211-Aid': a } });
  if (!r.ok) return r;
  const d = await decode(r.text); if (!d.ok) return d;                 // 받은 글도 내 쪽에서 판·금칙어·형식 다시 검사
  d.code = r.code; d.parent = r.parent || null; return d;
}
async function reportCode(code, why) { const a = await aid(); if (!a) return { ok: false, why: 'sh_srv_off' }; return api('/share1211/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aid: a, code, why: why || 'other' }) }); }

/* 받은 도설을 그대로 팔 수 없음: 본체(이름·품질·날짜 뺀 것)가 받을 때와 같으면 false. 고치면 true(원작 코드는 rcode 로 남음) */
function coreHash(d) { const c = {}; for (const k of ['t', 'cat', 'sub', 'form', 'wheel', 'color', 'deco', 'pt', 'as']) c[k] = d[k] === undefined ? null : d[k]; return hash(canon(c)); }
function canSell(bp) { return !(bp && bp.recv && bp.rh && bp.rh === coreHash(bp)); }

/* ---------- 받은 도설 보관(G.p.share1211) ---------- */
function store() { const p = G.p; let s = p.share1211; if (!s || typeof s !== 'object') s = p.share1211 = { v: 1, recv: [], made: 0 }; if (!Array.isArray(s.recv)) s.recv = []; return s; }
function keep(r) {
  const s = store(); if (s.recv.some(x => x.h === r.hash)) return 'sh_dup';
  const d = JSON.parse(JSON.stringify(r.bp)); d.recv = 1; d.sold = 0; d.excl = null;   // 받은 도설: 팔기 없음(확정 Q3)
  d.rh = coreHash(d); d.rcode = r.code || null;                                        // 그대로 팔기 막기용 본체 지문 · 원작 코드
  const c = calc(d); d.q = c.q; d.gr = grade(c.q);                                     // 품질은 내 쪽 식으로 다시 계산
  s.recv.push({ h: r.hash, by: String(r.env.by || '').slice(0, 24), y: (G && G.y) || 0, m: (G && G.m) || 0, d });
  while (s.recv.length > 60) s.recv.shift();
  return 'sh_recv';
}

/* ---------- 화면(시험 메뉴 전용, 화면 정중앙) ---------- */
const CSS = `#sh1211{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9400;width:min(560px,92vw);max-height:86vh;overflow:auto;box-sizing:border-box;
 background:#1f1812;color:#f1e6cc;border:1px solid #8a6a3a;border-radius:10px;padding:14px 16px;font:14px/1.5 "Gowun Batang",serif;box-shadow:0 18px 60px rgba(0,0,0,.65)}
#sh1211 h3{margin:0 0 8px;font-size:16px;text-align:center}#sh1211 textarea{width:100%;box-sizing:border-box;height:84px;background:#120d09;color:#f1e6cc;border:1px solid #5a4630;border-radius:6px;font:12px/1.4 monospace;word-break:break-all}
#sh1211 select{width:100%;background:#120d09;color:#f1e6cc;border:1px solid #5a4630;border-radius:6px;padding:4px}
#sh1211 .row{display:flex;justify-content:space-between;gap:8px;margin:8px 0}#sh1211 .row .r{margin-left:auto}#sh1211 button{background:#3a2c1c;color:#f1e6cc;border:1px solid #8a6a3a;border-radius:6px;padding:6px 14px;cursor:pointer}
#sh1211 .card{border:1px solid #5a4630;border-radius:8px;padding:8px 10px;margin:8px 0;background:#2a2016}#sh1211 .dim{opacity:.75;font-size:12px}
#sh1211btn{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:9300;background:#3a2c1c;color:#f1e6cc;border:1px solid #8a6a3a;border-radius:6px;padding:4px 12px;font:13px "Gowun Batang",serif}`;
let pending = null;
function close() { const el = document.getElementById('sh1211'); if (el) el.remove(); pending = null; }
function list() { const out = samples(); try { if (G && G.p && G.p.bp1211 && Array.isArray(G.p.bp1211.book)) for (const b of G.p.bp1211.book) if (b && Array.isArray(b.pt)) out.push(b); } catch (e) { } return out; }
function open() {
  if (platform() === 'trial') { say(L('sh_trial')); return; }
  close(); if (!document.getElementById('sh1211css')) { const s = document.createElement('style'); s.id = 'sh1211css'; s.textContent = CSS; document.head.appendChild(s); }
  const bps = list(); const el = document.createElement('div'); el.id = 'sh1211';
  el.innerHTML = `<h3>${esc(L('sh_title'))}</h3>
  <div class="dim">${esc(L('sh_pick'))}</div><select id="sh1211sel">${bps.map((b, i) => `<option value="${i}">${esc(b.nm)} · ${esc(L('sh_q', { q: b.q }))}</option>`).join('')}</select>
  <div class="row"><button id="sh1211copy">${esc(L('sh_copy'))}</button><button class="r" id="sh1211make">${esc(L('sh_make'))}</button></div>
  <textarea id="sh1211out" readonly></textarea>
  <div class="row"><span id="sh1211code" class="dim"></span><button class="r" id="sh1211up">${esc(L('sh_up'))}</button></div>
  <div class="row"><input id="sh1211cin" maxlength="9" autocomplete="off" spellcheck="false" placeholder="${esc(L('sh_code_in'))}" style="flex:1;background:#120d09;color:#f1e6cc;border:1px solid #5a4630;border-radius:6px;padding:5px 8px;font:14px monospace;text-transform:uppercase"><button id="sh1211get">${esc(L('sh_get'))}</button></div>
  <div class="dim" style="margin-top:10px">${esc(L('sh_paste'))}</div><textarea id="sh1211in"></textarea>
  <div id="sh1211prev"></div>
  <div class="row"><button id="sh1211close">${esc(L('sh_close'))}</button><button class="r" id="sh1211find">${esc(L('sh_find'))}</button></div>`;
  document.body.appendChild(el);
  const $ = id => document.getElementById(id);
  $('sh1211close').onclick = close;
  $('sh1211make').onclick = async () => { const b = bps[+$('sh1211sel').value]; if (!b) { say(L('sh_none')); return; } const r = await encode(b); if (!r.ok) { say(L(r.why)); return; } $('sh1211out').value = r.text; say(L('sh_made', { n: r.text.length }) + (r.note ? '\n' + L(r.note) : '')); try { store().made++; } catch (e) { } };
  $('sh1211copy').onclick = async () => { const t = $('sh1211out').value; if (!t) return; try { await navigator.clipboard.writeText(t); } catch (e) { $('sh1211out').select(); try { document.execCommand('copy'); } catch (e2) { } } say(L('sh_copied')); };
  const show = r => {   // 미리보기 뒤 불러오기(확정: 미리보기 먼저)
    const pv = $('sh1211prev');
    if (!r.ok) { pending = null; pv.innerHTML = ''; say(L(r.why, { c: fmtCode(r.code) })); return; }
    pending = r; const b = r.bp, gr = ['sh_grade0', 'sh_grade1', 'sh_grade2'][grade(r.q)];
    pv.innerHTML = `<div class="card"><b>${esc(L('sh_prev'))}</b> · ${esc(L('sh_kind_bp'))}${r.code ? ' · ' + esc(fmtCode(r.code)) : ''}<br>${esc(b.nm)} · ${esc(L(gr))} · ${esc(L('sh_q', { q: r.q }))} · ${esc(L('sh_parts', { n: (b.pt || []).length }))}<br>
      <span class="dim">${esc(L('sh_by'))}: ${esc(r.env.by || '-')}</span>${r.parent ? `<br><span class="dim">${esc(L('sh_parent', { c: fmtCode(r.parent) }))}</span>` : ''}<br><span class="dim">${esc(L('sh_nosell'))}</span>
      <div class="row"><button id="sh1211no">${esc(L('sh_cancel'))}</button>${r.code ? `<button id="sh1211rep">${esc(L('sh_report'))}</button>` : ''}<button class="r" id="sh1211yes">${esc(L('sh_load'))}</button></div></div>`;
    $('sh1211no').onclick = () => { pending = null; pv.innerHTML = ''; };
    $('sh1211yes').onclick = () => { if (!pending) return; say(L(keep(pending))); pending = null; pv.innerHTML = ''; };
    if (r.code) $('sh1211rep').onclick = async () => { const x = await reportCode(r.code, 'other'); say(L(x.ok ? 'sh_reported' : x.why)); };
  };
  $('sh1211find').onclick = async () => show(await decode($('sh1211in').value));
  $('sh1211up').onclick = async () => {
    const b = bps[+$('sh1211sel').value]; if (!b) { say(L('sh_none')); return; }
    const r = await upload(b);
    if (!r.ok) { say(L(r.why, { c: fmtCode(r.code) })); if (r.code) $('sh1211code').textContent = L('sh_code_out', { c: fmtCode(r.code) }); return; }
    $('sh1211code').textContent = L('sh_code_out', { c: fmtCode(r.code) }); say(L('sh_code_out', { c: fmtCode(r.code) }));
  };
  $('sh1211get').onclick = async () => { const c = $('sh1211cin').value; if (!c.trim()) { say(L('sh_nocode')); return; } show(await byCode(c)); };
}
function addBtn() {
  if (!TEST || platform() === 'trial' || document.getElementById('sh1211btn')) return;
  if (!document.getElementById('sh1211css')) { const s = document.createElement('style'); s.id = 'sh1211css'; s.textContent = CSS; document.head.appendChild(s); }
  const b = document.createElement('button'); b.id = 'sh1211btn'; b.textContent = L('sh_title'); b.onclick = open; document.body.appendChild(b);
}
if (TEST) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBtn); else addBtn(); }

/* ---------- 시험 고리: 왕복 변환·크기 표 ---------- */
async function selfTest() {
  const rows = [];
  for (const b of samples()) {
    const q0 = calc(b).q;
    const z = await encode(b, { by: 'test' }), n = await encode(b, { by: 'test', noZip: true });
    const dz = await decode(z.text), dzj = await decode(z.text, { jsInflate: true }), dn = await decode(n.text);
    rows.push({ nm: b.t, q0, qZip: dz.ok ? dz.q : null, qJs: dzj.ok ? dzj.q : null, qRaw: dn.ok ? dn.q : null,
      same: dz.ok && dzj.ok && dn.ok && canon(dz.bp) === canon(b) && canon(dzj.bp) === canon(b) && canon(dn.bp) === canon(b),
      json: z.rawBytes, zipBytes: z.bodyBytes, zipChars: z.text.length, rawChars: n.text.length, ratio: +(z.bodyBytes / z.rawBytes).toFixed(3), zip: z.zip });
  }
  return { can: Object.assign({}, CAN), platform: platform(), edition: edition(), ua: navigator.userAgent, rows };
}

window.Share1211 = { open, close, encode, decode, calc, samples, selfTest, inflateRaw, platform, edition, CAN, FMT, upload, byCode, reportCode, canSell, coreHash, keep, SRV, v: '1211s1' };
})();
