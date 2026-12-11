/* ==== gear3d_preview1210.js (12/10 설계2): 내 장비 창(equip20_1209.js) 옆 3D 미리보기 — 웹 전용 ====
   입은 장비 칸(G.p.equip)을 보고 gear3d_glb/*.glb 부품(같은 뼈대)을 켜고 끈다. 갑옷→두정갑, 도포→도포, 모자→투구(상투 숨김),
   신발→목화, 장갑·팔찌→토시, 근거리 무기→환도(칼집에 꽂음)+칼집. 속옷·몸·상투는 기본. 체험판엔 넣지 않음. */
(function () {
'use strict';
if (window.Gear3DPreview) return;
const BASE = 'gear3d_glb/', W = 250, H = 400;
const BASEPARTS = ['body', 'underwear', 'hair'];
let tmOf = {}, mode = 'walk', loadFn = null, wantSig = '', loadingKeys = {};
let R, S, cam, mixer, actions = {}, parts = {}, boneBy = {}, bodyMesh, ready = false, loading = false, az = 0.35, drag = 0, lx = 0, canvas, curAct = 'Walk', sig = '';
function lib(src) { return new Promise((ok, ng) => { if (document.querySelector('script[data-g3d="' + src + '"]')) return ok(); const s = document.createElement('script'); s.src = src; s.dataset.g3d = src; s.onload = ok; s.onerror = ng; document.head.appendChild(s); }); }
async function needLibs() {
  if (!window.THREE) await lib('lib/three.min.js');
  if (typeof THREE.GLTFLoader !== 'function') await lib('lib/GLTFLoader.js');
  if (!window.MeshoptDecoder) await lib('lib/meshopt_decoder.js');
}
function fixMat(mt) { if (mt.map) { mt.map.encoding = THREE.sRGBEncoding; mt.map.anisotropy = 4; mt.map.needsUpdate = true; } if (mt.metalness > 0.3) { mt.metalness = Math.min(mt.metalness, 0.45); mt.roughness = Math.max(mt.roughness, 0.45); } mt.needsUpdate = true; }
function bind(g, tag) {
  const ms = []; g.scene.traverse(o => { if (o.isSkinnedMesh) ms.push(o); }); const out = [];
  for (const m of ms) {
    const bs = m.skeleton.bones.map(b => boneBy[b.name]); if (bs.some(b => !b)) continue;
    const sk = new THREE.Skeleton(bs, m.skeleton.boneInverses); m.parent && m.parent.remove(m);
    m.position.copy(bodyMesh.position); m.quaternion.copy(bodyMesh.quaternion); m.scale.copy(bodyMesh.scale); m.updateMatrix();
    [].concat(m.material).forEach(fixMat); bodyMesh.parent.add(m); m.bind(sk, bodyMesh.bindMatrix); m.frustumCulled = false; m.visible = false; out.push(m);
  } return out;
}
async function init() {
  if (ready || loading) return; loading = true;
  try {
    await needLibs();
    canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; canvas.style.cssText = 'width:' + W + 'px;height:' + H + 'px;border-radius:8px;display:block;cursor:grab';
    R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.85;
    S = new THREE.Scene(); S.add(new THREE.HemisphereLight(0xffffff, 0x4a4a55, 0.6)); const dl = new THREE.DirectionalLight(0xfff2e0, 0.9); dl.position.set(2, 4, 3); S.add(dl);
    cam = new THREE.PerspectiveCamera(32, W / H, 0.1, 50);
    canvas.onmousedown = e => { drag = 1; lx = e.clientX; canvas.style.cursor = 'grabbing'; }; addEventListener('mouseup', () => { drag = 0; if (canvas) canvas.style.cursor = 'grab'; });
    addEventListener('mousemove', e => { if (drag) { az -= (e.clientX - lx) * 0.012; lx = e.clientX; } });
    const L = new THREE.GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const load = u => new Promise((ok, ng) => L.load(u, ok, undefined, ng));
    const g = await load(BASE + 'body.glb'); S.add(g.scene);
    g.scene.traverse(o => { if (o.isSkinnedMesh && !bodyMesh) bodyMesh = o; if (o.isBone) boneBy[o.name] = o; });
    bodyMesh.skeleton.bones.forEach(b => boneBy[b.name] = b); bodyMesh.frustumCulled = false; [].concat(bodyMesh.material).forEach(fixMat);
    parts.body = [bodyMesh]; mixer = new THREE.AnimationMixer(g.scene); g.animations.forEach(a => actions[a.name] = mixer.clipAction(a));
    loadFn = load; for (const k of BASEPARTS.slice(1)) parts[k] = bind(await load(BASE + k + '.glb'), k);
    ready = true; if (actions[curAct]) { actions[curAct].timeScale = 0.6; actions[curAct].play(); } sig = ''; sync();
    const clk = new THREE.Clock(); (function loop() { requestAnimationFrame(loop); const d = clk.getDelta(); if (canvas && canvas.isConnected) { if (mixer) mixer.update(d); const dist = 5.0, ty = 0.95; cam.position.set(Math.sin(az) * dist, ty + 0.25, -Math.cos(az) * dist * -1); cam.lookAt(0, ty, 0); R.render(S, cam); } })();
  } catch (e) { console.warn('[gear3d]', e); } loading = false;
}
function mapOf(slot, id) { const M = window.GEAR3D_MAP || {}; const e = (M[slot] || {})[id]; if (e) return e; const d = (M.default || {})[slot]; return d ? { p: d } : null; }
function clipName() { let eq = {}; try { eq = G.p.equip || {}; } catch (e) { } const M = window.GEAR3D_MAP || {}; const w = (eq.ranged && (M.ranged || {})[eq.ranged]) || (eq.weapon && (M.weapon || {})[eq.weapon]); return (w && w.clip) || 'Attack'; }
function wanted() {   // { 부품키: 색(없으면 null) }
  let eq = {}; try { eq = G.p.equip || {}; } catch (e) { }
  const M = window.GEAR3D_MAP || {}; const on = { body: null, underwear: null }; tmOf = {};
  const put = (slot) => { if (!eq[slot]) return null; const e = mapOf(slot, eq[slot]); if (e) { on[e.p] = e.t || null; if (e.tm) tmOf[e.p] = e.tm; } return e; };
  if (eq.armor) put('armor'); else if (eq.robe) put('robe');
  if (eq.hat) { const e = put('hat'); if (e && e.hair) on.hair = null; } else on.hair = null;
  put('shoe'); if (eq.glove) put('glove'); else if (eq.brace) put('brace');
  if (eq.weapon) { const w = (M.weapon || {})[eq.weapon] || (M.weapon || {})['*']; if (w) (w[mode] || w.walk).forEach(k => on[k] = null); }
  if (eq.ranged) { const w = (M.ranged || {})[eq.ranged]; if (w) (w[mode] || w.walk).forEach(k => on[k] = null); }
  if (eq.shield) put('shield');
  return on;
}
async function ensure(k) { if (parts[k] || loadingKeys[k] || !loadFn) return; loadingKeys[k] = 1; try { parts[k] = bind(await loadFn(BASE + k + '.glb'), k); sig = ''; } catch (e) { parts[k] = []; console.warn('[gear3d] 부품 없음', k); } }
function tintMesh(m, t, tm) { if (tm && !(m.name || '').includes(tm)) t = null; [].concat(m.material).forEach(mt => { if (!mt.userData.o) mt.userData.o = { c: mt.color.clone(), m: mt.map }; if (t) { mt.map = null; mt.color.set(t); } else { mt.map = mt.userData.o.m; mt.color.copy(mt.userData.o.c); } mt.needsUpdate = true; }); }
function sync() {
  if (!ready) return; const on = wanted(), s = JSON.stringify(on) + mode; if (s === sig) return;
  Object.keys(on).forEach(k => { if (!parts[k]) ensure(k); }); if (Object.keys(on).some(k => !parts[k])) { return; } sig = s;
  for (const k in parts) parts[k].forEach(m => { const v = (k in on); m.visible = v; if (v) tintMesh(m, on[k], tmOf[k]); });
}
function mount() {
  const e20 = document.querySelector('.e20'); if (!e20 || e20.querySelector('.e20-3d')) return;
  const box = document.createElement('div'); box.className = 'e20-3d'; box.style.cssText = 'flex:0 0 ' + W + 'px;order:-1;background:linear-gradient(#5d6063,#3e4044);border:2px solid #8a6d2f;border-radius:10px;padding:4px;box-sizing:content-box;position:relative;min-height:' + H + 'px';
  box.innerHTML = '<div style="position:absolute;left:8px;top:6px;font-size:12px;color:#eadfc8;z-index:2;text-shadow:0 1px 2px #000">3D 미리보기 <small>(끌면 돌림)</small></div><div style="position:absolute;right:6px;top:4px;z-index:2"><button class="mini-btn g3d-w" style="margin-right:3px">걷기</button><button class="mini-btn g3d-a">공격</button></div><div class="g3d-load" style="color:#eadfc8;padding:180px 0;text-align:center;font-size:13px">불러오는 중…</div>';
  e20.insertBefore(box, e20.firstChild);
  const setMode = m => { mode = m; sig = ''; try { Object.values(actions).forEach(a => a.stop()); const a = actions[m === 'walk' ? 'Walk' : clipName()]; if (a) { a.timeScale = m === 'walk' ? 0.6 : 0.5; a.reset().play(); } } catch (e) { } sync(); };
  box.querySelector('.g3d-w').onclick = () => setMode('walk'); box.querySelector('.g3d-a').onclick = () => setMode('attack');
  const put = () => { if (ready && canvas) { const l = box.querySelector('.g3d-load'); if (l) l.remove(); if (canvas.parentNode !== box) box.appendChild(canvas); sig = ''; sync(); } };
  init().then(put); put(); const t = setInterval(() => { if (!box.isConnected) { clearInterval(t); return; } put(); sync(); }, 300);
}
new MutationObserver(() => { try { mount(); } catch (e) { } }).observe(document.documentElement, { childList: true, subtree: true });
window.Gear3DPreview = { mount, init, wanted };
})();
