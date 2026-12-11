/* ==== jobpt1126 (11/26): 초상 × 직업 그림 — 초상마다 1회차 직업 17개 옷 그림(Gemini, 얼굴 그대로).
   인물 만들기: 고른 초상(자동이면 m_modern/f_modern) + 고른 직업 그림을 초상 카드·직업 칩·직업 설명 창에.
   게임 안 내 초상: 직접 고른 초상이면 그 초상의 직업 그림, 자동이면 기본 차림(m_modern/f_modern)일 때만 직업 그림.
   그림: 웹 = img/jobpt/<초상>_<직업>.webp 파일(JP_LIST 에 있는 것만), 체험판 = 이 파일 안 data URL(JP_DATA). */
(function () {
'use strict';
const JP_LIST = {"bandit": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "daegam": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "cartog", "chem", "clerk", "conman", "cook", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "doctor": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "f_common": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "cartog", "chem", "clerk", "conman", "cook", "courtlady", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "f_modern": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "cartog", "chem", "clerk", "conman", "cook", "courtlady", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "f_noble": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "cartog", "chem", "clerk", "conman", "cook", "courtlady", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "f_queen": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "farmer": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "gisaeng": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "hunjang": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "hunter": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "jumo": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "jurchen": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "m_common": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "cartog", "chem", "clerk", "conman", "cook", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "m_general": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "cartog", "chem", "clerk", "conman", "cook", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "m_king": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "m_modern": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "cartog", "chem", "clerk", "conman", "cook", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "m_yangban": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "cartog", "chem", "clerk", "conman", "cook", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "merchant": ["barowner", "blacksmith", "captain", "carpenter", "chem", "clerk", "cook", "driver", "farmer", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "phys", "porter", "sailor", "seamstress", "shaman", "shop", "singer", "teacher", "wood"], "monk": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "mudang": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "peddler": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "podol": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "chem", "clerk", "conman", "cook", "craft", "doctor", "driver", "eng", "fighter", "gambler", "haenyeo", "hostess", "housewife", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "teacher", "thief", "thug", "tiger", "wood"], "samurai": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "seonbi": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "cartog", "conman", "cook", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "physio", "police", "porter", "sailor", "scholar", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "smith": ["barowner", "captain", "cook", "gambler", "haenyeo", "hostess", "housewife", "lender", "painter", "parttime", "peddler", "porter", "sailor", "shaman", "shop", "singer", "wood"], "western": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "cartog", "chem", "clerk", "conman", "cook", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "x_g_m_common_01": ["agri", "animal", "barowner", "bio", "blacksmith", "boxer", "captain", "carpenter", "cartog", "chem", "clerk", "conman", "cook", "courtlady", "craft", "doctor", "driver", "eng", "explorer", "farmer", "fighter", "gambler", "haenyeo", "hostess", "housewife", "interp", "lender", "martial", "memory", "monk", "natural", "none", "officer", "painter", "parttime", "peddler", "phys", "physio", "police", "porter", "queen", "sailor", "scholar", "seamstress", "shaman", "shop", "singer", "spy", "sword", "swordsman", "taoist", "teacher", "thief", "thug", "tiger", "trainer", "wood"], "x_l_cs_f1": [], "x_l_cs_f2": [], "x_l_cs_m1": [], "x_l_cs_m2": [], "x_l_fil_f1": [], "x_l_fil_f2": [], "x_l_fil_m1": [], "x_l_fil_m2": [], "x_l_hi_f1": [], "x_l_hi_f2": [], "x_l_hi_m1": [], "x_l_hi_m2": [], "x_l_hu_f1": [], "x_l_hu_f2": [], "x_l_hu_m1": [], "x_l_hu_m2": [], "x_l_ms_f1": [], "x_l_ms_f2": [], "x_l_ms_m1": [], "x_l_ms_m2": [], "x_l_nl_f1": [], "x_l_nl_f2": [], "x_l_nl_m1": [], "x_l_nl_m2": [], "x_l_ro_f1": [], "x_l_ro_f2": [], "x_l_ro_m1": [], "x_l_ro_m2": [], "x_l_sv_f1": [], "x_l_sv_f2": [], "x_l_sv_m1": [], "x_l_sv_m2": []};            // { pt: [job, ...] }
const JP_DATA = null;            // { 'pt_job': dataURL } — 체험판만, 웹은 null
const JP_DIR = 'img/jobpt/';
const has = (pt, job) => !!(pt && job && JP_LIST[pt] && JP_LIST[pt].indexOf(job) >= 0);
const src = (pt, job) => JP_DATA ? JP_DATA[pt + '_' + job] : JP_DIR + pt + '_' + job + '.webp';
const CACHE = {};
function img(pt, job) {
  if (!has(pt, job)) return null; const k = pt + '_' + job;
  if (!CACHE[k]) { const im = new Image(); im.decoding = 'async'; im.src = src(pt, job); CACHE[k] = im; }
  return CACHE[k];
}
const isMe = p => { try { return p && typeof G !== 'undefined' && G && p === G.p; } catch (e) { return false; } };
const defPt = sex => sex === 'f' ? 'f_modern' : 'm_modern';
function myPt(p) {
  if (!p) return null; if (p.pt) return p.pt;
  let base = defPt(p.sex); try { if (typeof playerPt === 'function') base = playerPt(p); } catch (e) {}
  return base === defPt(p.sex) ? base : null;          // 자동 초상은 기본 차림일 때만
}
function ccPt() { try { return (typeof CC !== 'undefined') ? (CC.pt || defPt(CC.sex)) : null; } catch (e) { return null; } }
function ccJob() { try { return (typeof CC !== 'undefined') ? CC.prof : null; } catch (e) { return null; } }
function paint(cv, im) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const go = () => {
    g.fillStyle = '#e9dcbc'; g.fillRect(0, 0, W, H);
    // 그림은 정사각(가슴 위). 얼굴이 크게 보이게 위쪽 72% 를 칸에 맞춘다.
    const sw = im.naturalWidth * 0.72, sh = Math.min(im.naturalHeight, sw * H / W), sx = (im.naturalWidth - sw) / 2, sy = 0;
    g.drawImage(im, sx, sy, sw, sh, 0, 0, W, H); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3);
  };
  if (im.complete && im.naturalWidth) go(); else { im.addEventListener('load', go, { once: true }); }
}
function pick(cv, p) {
  if (cv && (cv.id === 'cc-face' || (cv.hasAttribute && cv.hasAttribute('data-me'))) && p && !p.st) {
    const pt = p.pt || ccPt(); const job = ccJob(); return has(pt, job) ? [pt, job] : null;
  }
  if (isMe(p)) { const pt = myPt(p); return has(pt, p.prof) ? [pt, p.prof] : null; }
  return null;
}
function hook() {
  if (typeof drawPortrait !== 'function') return false; if (drawPortrait.__jp) return true;
  const _dp = drawPortrait;
  const dp = function (cv, p, opt) {
    try { const k = pick(cv, p); if (k) { const im = img(k[0], k[1]); if (im) { paint(cv, im); return; } } } catch (e) { console.error(e); }
    return _dp.apply(this, arguments);
  };
  dp.__jp = 1; drawPortrait = dp; return true;
}
function chips() {
  const pt = ccPt();
  document.querySelectorAll('.pbtn[data-prof]').forEach(b => {
    const id = b.dataset.prof; let i = b.querySelector('.jp-th');
    if (!has(pt, id)) { if (i) i.remove(); return; }
    if (!i) { i = document.createElement('i'); i.className = 'jp-th'; b.prepend(i); }
    i.style.backgroundImage = `url("${src(pt, id)}")`;
  });
}
function css() {
  if (document.getElementById('jpcss')) return; const s = document.createElement('style'); s.id = 'jpcss';
  s.textContent = '.pbtn .jp-th{display:inline-block;width:26px;height:26px;border-radius:50%;margin-right:6px;vertical-align:middle;background:#e9dcbc center 12%/150% no-repeat;border:1px solid #c9a24a}';
  document.head.appendChild(s);
}
function hookCreate() {
  if (typeof renderCreate !== 'function' || renderCreate.__jp) return;
  const _rc = renderCreate; renderCreate = function () { const r = _rc.apply(this, arguments); try { css(); chips(); } catch (e) {} return r; }; renderCreate.__jp = 1;
}
let n = 0; const iv = setInterval(() => { const ok = hook(); hookCreate(); if ((ok && typeof renderCreate === 'function' && renderCreate.__jp) || ++n > 80) clearInterval(iv); }, 150);
window.JOBPT = { has, img, src, list: JP_LIST };
})();
