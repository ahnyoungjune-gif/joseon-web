/* 새 나무 6종(소나무·느티·벚·버드·은행·단풍) — 1209 나무 생성기 산출물.
   · 가까이/멀리 LOD(THREE.LOD), 계절별 잎 알파 텍스처(봄·여름·가을, 소나무 겨울), 바람 셰이더(COLOR_0 = 흔들림 가중치)
   · town3d.js 의 t3Tree / t3Forest 가 NT.ready 일 때 이 파일을 쓴다. 실패하면 예전 나무로 되돌아감. */
const NT = { ready: false, M: {}, texs: {}, lmat: {}, bmat: {}, U: { uTime: { value: 0 }, uWind: { value: 0 }, uSnow: { value: 0 }, uWet: { value: 0 } },
  SP: ['pine', 'zelkova', 'cherry', 'willow', 'ginkgo', 'maple'], SEEDS: [3, 11], SEASON: ['spring', 'summer', 'autumn', 'winter'] };
// 흔들림: 줄기(가중치 0)는 거의 안 움직이고 가지 끝·잎이 더 흔들림. 나무마다 위상이 다름.
// 날씨(1210): 눈 = 위를 향한 면만 하얗게(양 uSnow 0~1, 서서히) · 비 = 젖어 어두워지고(uWet) 윗면이 반짝. 둘 다 0 이면 아무 일도 없음.
const NT_WXH = `uniform float uSnow; uniform float uWet; varying float vTop; varying vec3 vOP;
float ntH3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float ntN3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(ntH3(i), ntH3(i + vec3(1,0,0)), f.x), mix(ntH3(i + vec3(0,1,0)), ntH3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(ntH3(i + vec3(0,0,1)), ntH3(i + vec3(1,0,1)), f.x), mix(ntH3(i + vec3(0,1,1)), ntH3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float ntFbm(vec3 p) { return ntN3(p) * 0.55 + ntN3(p * 2.1 + 3.7) * 0.3 + ntN3(p * 4.3 + 9.1) * 0.15; }
`;
// 날씨(1210): 눈 = 위를 향한 면만(세로면 제외) 하얗게, 잡음은 3차원 부드러운 fbm. 비 = 젖어 어두워지고 윗면이 고르게 은은히 반짝. 둘 다 0 이면 아무 일도 없음.
const NT_WX = `#include <normal_fragment_maps>
  { vec3 wUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float wu = dot(normal, wUp);
    float fb = ntFbm(vOP * 16.0), fb2 = ntFbm(vOP * 31.0 + 5.0);
#ifdef USE_ALPHATEST
    float sm = smoothstep(0.25, 0.7, wu) * smoothstep(0.0, 1.0, uSnow * 1.5 - fb * 0.7);
    float tp = max(vTop, 0.55 * smoothstep(0.5, 0.72, fb2));
    sm = max(sm, tp * smoothstep(0.0, 1.0, uSnow * 2.0 - fb * 0.6) * 0.97);
#else
    float sm = smoothstep(0.4, 0.62, wu) * smoothstep(0.0, 1.0, uSnow * 1.6 - fb * 0.5);
#endif
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.97, 1.0), clamp(sm, 0.0, 1.0)); totalEmissiveRadiance += vec3(0.5, 0.54, 0.6) * clamp(sm, 0.0, 1.0);
    diffuseColor.rgb *= 1.0 - 0.5 * uWet * (1.0 - sm);
    totalEmissiveRadiance += vec3(0.11, 0.13, 0.15) * uWet * (0.6 + 0.4 * fb2) * (0.35 + 0.65 * pow(max(wu, 0.0), 1.5)); }`;
function ntWindPatch(mat, H) {
  mat.vertexColors = false;
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = NT.U.uTime; sh.uniforms.uWind = NT.U.uWind; sh.uniforms.uH = { value: H }; sh.uniforms.uSnow = NT.U.uSnow; sh.uniforms.uWet = NT.U.uWet;
    sh.fragmentShader = NT_WXH + sh.fragmentShader.replace('#include <normal_fragment_maps>', NT_WX);
    sh.vertexShader = 'attribute vec3 color; attribute float aTop; varying float vTop; varying vec3 vOP; uniform float uTime; uniform float uWind; uniform float uH;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       vTop = aTop; vOP = position / uH;
       float sw = color.r; sw = sw * sw;
       #ifdef USE_INSTANCING
         vec3 iw = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
       #else
         vec3 iw = vec3(modelMatrix[3][0], modelMatrix[3][1], modelMatrix[3][2]);
       #endif
       float ph = iw.x * 0.37 + iw.z * 0.53 + position.x * 0.9 + position.z * 0.8 + position.y * 0.45;
       transformed.x += sin(uTime * 1.6 + ph) * uWind * sw * 0.035 * uH;
       transformed.z += cos(uTime * 1.3 + ph * 1.3) * uWind * sw * 0.025 * uH;`);
  };
  mat.customProgramCacheKey = () => 'ntwind';
  return mat;
}
// 멀리서 잎 알파가 밉맵에 묻혀 사라지는 것을 막음: 멀수록(밉 레벨↑) 알파 기준을 낮춤
function ntLeafAlpha(mat) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = sh => { prev(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>',
      `#ifdef USE_MAP
         float mipL = max(0.0, log2(max(length(dFdx(vUv * 1024.0)), length(dFdy(vUv * 1024.0)))));
         float thr = mix(0.5, 0.07, clamp(mipL / 4.0, 0.0, 1.0));
         if (diffuseColor.a < thr) discard;
       #endif`); };
  const snow = !!mat.userData.snow;
  if (snow) { const p2 = mat.onBeforeCompile; mat.onBeforeCompile = sh => { p2(sh); sh.fragmentShader = sh.fragmentShader.replace('if (diffuseColor.a < thr) discard;', 'if (diffuseColor.a < thr) discard;\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.94, 0.97, 1.0), 0.55 + 0.25 * fract(sin(dot(floor(vUv * 160.0), vec2(12.9, 78.2))) * 4375.5));'); }; }
  mat.customProgramCacheKey = () => snow ? 'ntwindleafsnow' : 'ntwindleaf';
  return mat;
}
function ntTex(sp, se) {
  const k = sp + '_' + se; if (NT.texs[k]) return NT.texs[k];
  const t = new THREE.TextureLoader().load('models/ntex/leaf_' + k + '.png');
  t.flipY = true; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.generateMipmaps = true; return NT.texs[k] = t;
}
function ntLeafMat(sp, se, H) {   // 종·계절별 잎 재질(공유)
  const si = sp === 'pine' && se === 'winter' ? 'winter' : se === 'winter' ? 'summer' : se, k = sp + '_' + si; if (NT.lmat[k]) return NT.lmat[k];
  const m = new THREE.MeshLambertMaterial({ map: ntTex(sp, si), alphaTest: 0.5, side: THREE.DoubleSide, color: sp === 'pine' && se === 'winter' ? 0xdfe8ee : 0xffffff });
  if (sp === 'pine' && se === 'winter') m.userData.snow = true;
  return NT.lmat[k] = ntLeafAlpha(ntWindPatch(m, H));
}
async function ntInit() {
  if (NT.ready) return;
  await Promise.all(NT.SP.map(s => t3Script('models/nt_' + s + '.js')));
  const L = new THREE.GLTFLoader();
  for (const sp of NT.SP) for (const sd of NT.SEEDS) for (const lod of ['near', 'far']) {
    const key = 'nt_' + sp + '_' + sd + '_' + lod, b64 = window.GLB[key]; if (!b64) continue;
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer, g = await new Promise((ok, no) => L.parse(bin, '', ok, no)), sc = g.scene;
    const bb = new THREE.Box3().setFromObject(sc), sz = bb.getSize(new THREE.Vector3()); sc.position.y = -bb.min.y;   // 줄기 밑동을 원점에 둠
    const root = new THREE.Group(); root.add(sc); const H = sz.y;
    sc.traverse(o => { if (!o.isMesh) return;
      if (o.name === 'bark') { const bk = sp; if (!NT.bmat[bk]) { const om = o.material; NT.bmat[bk] = ntWindPatch(new THREE.MeshLambertMaterial({ map: om.map }), H); } o.material = NT.bmat[bk]; o.userData.kind = 'bark'; }
      else if (o.name === 'leaf') o.userData.kind = 'leaf'; else o.visible = false; });   // 눈 덩어리는 쓰지 않음
    NT.M[sp + '_' + sd + '_' + lod] = { obj: root, h: H, w: Math.max(sz.x, sz.z) }; delete window.GLB[key];
  }
  if (NT.M && Object.keys(NT.M).length) await ntLoadExt();   // 그림봇 GLB 가 있으면 덮어씀(없으면 아무 일 없음)
  NT.ready = Object.keys(NT.M).length > 0;
  (function tick() { { const nw = performance.now() / 1000; const dt = Math.min(0.1, nw - (NT._t || nw)); NT._t = nw; NT.U.uTime.value = nw; if (NT.U.uWet.value > 0.05 || NT.U.uSnow.value > 0.05 || NT.drip) NT.dripTick(dt); }
    if (NT.lods && window.T3 && T3.cam) { const c = T3.cam.position; for (const l of NT.lods) { if (!l.parent) continue; const dx = l.position.x - c.x, dz = l.position.z - c.z, dy = l.position.y + 3 - c.y; l.visible = dx * dx + dy * dy + dz * dz > 100; } } /* 카메라 바로 밑 나무는 숨김 */ requestAnimationFrame(tick); })();
}
/* 12/10 그림봇 나무 GLB 파일 로더(항목 212 대기, 기본 꺼짐): models/trees/manifest.json = {"종":{"near":"파일.glb","far":"파일.glb"}} 가 있을 때만 NT.M 에 같은 키로 끼움. 재질은 GLB 것 그대로, 흔들림 없음 */
async function ntLoadExt() {
  let man; try { const r = await fetch('models/trees/manifest.json', { cache: 'no-cache' }); if (!r.ok) return 0; man = await r.json(); } catch (e) { return 0; }
  const L = new THREE.GLTFLoader(); let n = 0;
  for (const sp of Object.keys(man)) for (const lod of ['near', 'far']) {
    const f = man[sp][lod] || man[sp].near; if (!f) continue;
    try {
      const g = await new Promise((ok, no) => L.load('models/trees/' + f, ok, undefined, no)), sc = g.scene;
      const bb = new THREE.Box3().setFromObject(sc), sz = bb.getSize(new THREE.Vector3()); sc.position.y = -bb.min.y;
      const root = new THREE.Group(); root.add(sc);
      sc.traverse(o => { if (o.isMesh) { o.userData.kind = 'ext'; if (o.material && (o.material.alphaTest > 0 || o.material.transparent)) { o.material.alphaTest = o.material.alphaTest || 0.5; o.material.side = THREE.DoubleSide; } } });
      NT.M[sp + '_' + NT.SEEDS[0] + '_' + lod] = { obj: root, h: sz.y, w: Math.max(sz.x, sz.z), ext: true }; n++;
    } catch (e) { console.warn('ntLoadExt', sp, lod, e); }
  }
  return n;
}
function ntPick(pine, v, season) {   // 소나무=산, 느티=마을·정자, 벚·단풍·은행·버드 섞기
  if (pine) return 'pine';
  const u = (v * 9.7) % 1; return u < 0.38 ? 'zelkova' : u < 0.52 ? 'cherry' : u < 0.66 ? 'maple' : u < 0.82 ? 'ginkgo' : 'willow';
}
function ntBuild(sp, sd, lod, season) {
  const m = NT.M[sp + '_' + sd + '_' + lod]; if (!m) return null; const o = m.obj.clone();
  if (m.ext) { o.traverse(q => { if (q.isMesh) { q.castShadow = lod === 'near'; q.receiveShadow = false; } }); return { o, m }; }
  o.traverse(q => { if (!q.isMesh) return; if (q.userData.kind === 'leaf') { q.material = ntLeafMat(sp, NT.SEASON[season] || 'summer', m.h); if (season === 3 && sp !== 'pine') q.visible = false; q.castShadow = lod === 'near'; }
    else if (q.userData.kind === 'bark') q.castShadow = lod === 'near'; q.receiveShadow = false; });
  return { o, m };
}
function ntPlant(par, x, z, pine, h, SE, season, v) {
  const sp = ntPick(pine, v, season), sd = NT.SEEDS[Math.floor(v * 31) % NT.SEEDS.length], se = NT.SEASON[season] || 'summer';
  const a = ntBuild(sp, sd, 'near', season), b = ntBuild(sp, sd, 'far', season); if (!a || !b) return false;
  const s = (h * 1.25 * (0.9 + (v * 7 % 1) * 0.25)) / a.m.h, lod = new THREE.LOD();
  a.o.scale.setScalar(1); b.o.scale.setScalar(1); lod.addLevel(a.o, 0); lod.addLevel(b.o, 70 / s);
  lod.scale.setScalar(s); lod.position.set(x, (T3._hfn || t3Height)(x, z), z); lod.rotation.y = v * 6;
  lod.userData.size = [a.m.w * s, a.m.h * s, a.m.w * s]; par.add(lod); (NT.lods = NT.lods || []).push(lod); return true;
}
function ntForest(W, SE, season, rnd, half) {   // 먼 숲: 멀리용 GLB 를 인스턴스로
  const mix = [['pine', 0.58], ['zelkova', 0.14], ['maple', 0.1], ['cherry', 0.06], ['ginkgo', 0.06], ['willow', 0.06]], cnt = 520, groups = {};
  for (const [sp, f] of mix) { const m = NT.M[sp + '_' + NT.SEEDS[0] + '_far']; if (!m) continue; const parts = [];
    m.obj.traverse(q => { if (q.isMesh && q.userData.kind) parts.push(q); });
    groups[sp] = { m, n: Math.round(cnt * f), k: 0, meshes: parts.map(q => { const mat = q.userData.kind === 'leaf' ? ntLeafMat(sp, NT.SEASON[season] || 'summer', m.h) : q.material; const im = new THREE.InstancedMesh(q.geometry, mat, Math.round(cnt * f)); im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; return { im, leaf: q.userData.kind === 'leaf' }; }) }; }
  const dm = new THREE.Object3D(), names = Object.keys(groups); let placed = 0;
  for (let i = 0; i < cnt * 3 && placed < cnt; i++) {
    const a = rnd() * Math.PI * 2, r = half + 28 + rnd() * 230, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 9 || Math.abs(z) < 9) continue;
    if (T3.cur.port && x > T3.cur.seaX - 6) continue; const h = t3Height(x, z); if (h < 0.5 && r < half + 70 && rnd() < 0.7) continue;
    let pick = rnd(), g = null; for (const sp of names) { const f = groups[sp].n / cnt; if (pick < f) { g = groups[sp]; break; } pick -= f; } if (!g) g = groups[names[0]]; if (g.k >= g.n) continue;
    const s = (7 + rnd() * 6) / g.m.h; dm.position.set(x, h - 0.2, z); dm.rotation.y = rnd() * 6; dm.scale.setScalar(s * (0.9 + rnd() * 0.2)); dm.updateMatrix();
    g.meshes.forEach(p => p.im.setMatrixAt(g.k, dm.matrix)); g.k++; placed++;
  }
  for (const sp of names) { const g = groups[sp]; g.meshes.forEach(p => { p.im.count = g.k; if (p.leaf && season === 3 && sp !== 'pine') p.im.count = 0; p.im.instanceMatrix.needsUpdate = true; W.add(p.im); }); }
}

/* 눈 덩어리(1210 v3): 잎덩이(k-평균 8개)마다 작은 눈 덩어리 5~10개를 윗면에 흩뿌려 붙임(크기 제각각, 두께 있음, 아래로 늘어지는 줄 없음).
   높이는 주변 잎 꼭짓점 높이의 70% 분위(잎 끝이 눈 위로 삐져나옴), uSnow 가 커질수록 덩어리마다 시간차로 자람. o = ntBuild 결과(스케일 1일 때 부르기). */
NT.snowCapMat = null;
NT.snowCaps = function (o, K) {
  K = K || 8; o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), P = []; let top = 0;
  o.traverse(q => { if (q.isMesh && q.userData.kind === 'leaf') { const a = q.geometry.attributes.position, m = q.matrixWorld.clone().premultiply(inv), v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); P.push([v.x, v.y, v.z]); if (v.y > top) top = v.y; } } });
  if (P.length < K * 6) return null;
  let sd = 12345; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const cen = [P[0].slice()]; while (cen.length < K) { let bi = 0, bd = -1; P.forEach((p, i) => { let d = 1e9; for (const c of cen) d = Math.min(d, (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 * 2.5 + (p[2] - c[2]) ** 2); if (d > bd) { bd = d; bi = i; } }); cen.push(P[bi].slice()); }
  const lab = new Array(P.length).fill(0);
  for (let it = 0; it < 8; it++) { P.forEach((p, i) => { let bd = 1e9; cen.forEach((c, k) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 * 2.5 + (p[2] - c[2]) ** 2; if (d < bd) { bd = d; lab[i] = k; } }); });
    cen.forEach((c, k) => { let n = 0, x = 0, y = 0, z = 0; P.forEach((p, i) => { if (lab[i] === k) { n++; x += p[0]; y += p[1]; z += p[2]; } }); if (n) { c[0] = x / n; c[1] = y / n; c[2] = z / n; } }); }
  const pos = [], aC = [], aD = [], idx = [], rs = top * 0.09, SEG = 12, RING = 7;
  const lump = (x, y, z, ph) => 1 + 0.16 * Math.sin(x * 11 + ph) * Math.cos(z * 9 - ph) + 0.1 * Math.sin(y * 13 + ph * 2);
  for (let k = 0; k < K; k++) {
    const Q = P.filter((p, i) => lab[i] === k); if (Q.length < 12) continue; const c = cen[k], nB = 2 + Math.floor(rnd() * 2);
    let maxR = 0; Q.forEach(p => { maxR = Math.max(maxR, Math.hypot(p[0] - c[0], p[2] - c[2])); });
    for (let n = 0, tries = 0; n < nB && tries < 60; tries++) {
      const an = rnd() * 6.283, rr = Math.sqrt(rnd()) * maxR * 0.45, x = c[0] + Math.cos(an) * rr, z = c[2] + Math.sin(an) * rr;
      const hs = []; for (const p of Q) if ((p[0] - x) ** 2 + (p[2] - z) ** 2 < rs * rs) hs.push(p[1]); if (hs.length < 7) continue; n++;
      hs.sort((a, b) => a - b); const y = hs[Math.floor(hs.length * 0.65)], R = top * (0.03 + rnd() * 0.04), Hh = R * (0.55 + rnd() * 0.25), ph = rnd() * 6, dl = rnd() * 0.45, base = pos.length / 3;
      for (let j = 0; j <= RING; j++) { const th = (j / RING) * Math.PI / 2 * 1.0; for (let i = 0; i < SEG; i++) { const fi = (i / SEG) * 6.283, ux = Math.cos(fi) * Math.sin(th), uz = Math.sin(fi) * Math.sin(th), uy = Math.cos(th), l = lump(ux, uy, uz, ph);
        pos.push(x + ux * R * l, y - Hh * 0.25 + uy * Hh * l - (j === RING ? Hh * 0.25 : 0), z + uz * R * l); aC.push(x, y - Hh * 0.25, z); aD.push(dl); } }
      for (let j = 0; j < RING; j++) for (let i = 0; i < SEG; i++) { const a2 = base + j * SEG + i, b2 = base + j * SEG + (i + 1) % SEG; idx.push(a2, b2, a2 + SEG, b2, b2 + SEG, a2 + SEG); }
    }
  }
  if (!pos.length) return null;
  if (!NT.snowCapMat) { const m = new THREE.MeshLambertMaterial({ color: 0xf8fbff, side: THREE.DoubleSide }); m.onBeforeCompile = sh => { sh.uniforms.uSnow = NT.U.uSnow;
    sh.vertexShader = 'uniform float uSnow; attribute vec3 aC; attribute float aD;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float gr = clamp(uSnow * 1.5 - aD, 0.0, 1.0); transformed = aC + (position - aC) * gr;'); };
    m.customProgramCacheKey = () => 'ntsnowblob3'; NT.snowCapMat = m; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(aC, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(aD, 1)); g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, NT.snowCapMat); mesh.frustumCulled = false; mesh.userData.kind = 'snowcap'; o.add(mesh); return mesh;
};
/* 열매 나무 6종(1210, 모양은 활엽수 본체를 빌림 · 꽃·열매 부분만 계절 따라 바뀜): 감·대추·밤·배·복숭아·살구.
   NT.FRUIT[id] = {host, name, stages:{계절번호:{kind:'flower'|'fruit'|'catkin'|'bur'|'none', col, r(키 대비 반지름), n(개수), sy(세로 배율)}}}
   NT.addFruit(o, id, season, seed): ntBuild 결과 o(스케일 1일 때)의 잎 꼭짓점 바깥껍질에 InstancedMesh 로 꽃·열매를 얹는다(색 개별 변화). 겨울 감: 까치밥 몇 개만 가장 높은 가지에 남음.
   계절 0 봄 · 1 여름 · 2 가을 · 3 겨울. 한 나무 상한 120개. 도감 등록은 NT.FRUIT_CARDS. */
NT.FRUIT = {
  persimmon: { host: 'zelkova', ko: '감나무', sx: 1.2, sy: 0.95, tint: 0x8fb87c, st: { 0: { k: 'flower', c: 0xfff1a8, r: 0.011, n: 80, em: 1 }, 1: { k: 'fruit', c: 0x8fb04d, r: 0.024, n: 70 }, 2: { k: 'fruit', c: 0xe8761c, r: 0.024, n: 120, v: 0.12 }, 3: { k: 'stem', c: 0xe8761c, r: 0.034, n: 6 } } },
  jujube: { host: 'zelkova', ko: '대추나무', sx: 0.8, sy: 0.85, tint: 0xdcf59a, st: { 0: { k: 'flower', c: 0xf5f08a, r: 0.009, n: 110, em: 1 }, 1: { k: 'cluster', c: 0x86b13c, r: 0.011, n: 50, sy: 1.5 }, 2: { k: 'cluster', c: 0x8a1a10, r: 0.013, n: 50, sy: 1.5, v: 0.1 }, 3: { k: 'none' } } },
  chestnut: { host: 'zelkova', ko: '밤나무', sx: 0.9, sy: 1.15, tint: 0xd4e69a, st: { 0: { k: 'catkin', c: 0xf7f3d8, r: 0.006, n: 90, sy: 11 }, 1: { k: 'bur', c: 0x6f9a3a, r: 0.026, n: 60 }, 2: { k: 'bur', c: 0x6b5a2a, r: 0.018, n: 80, v: 0.1, open: 0.3, oc: 0xb98a4c }, 3: { k: 'none' } } },
  pear: { host: 'zelkova', ko: '배나무', sx: 1, sy: 1, tint: 0xffffff, st: { 0: { k: 'flower', c: 0xfffaf5, r: 0.016, n: 160, noLeaf: 1, em: 1 }, 1: { k: 'fruit', c: 0xb0bf4a, r: 0.03, n: 50 }, 2: { k: 'fruit', c: 0xd3a846, r: 0.036, n: 60, v: 0.08 }, 3: { k: 'none' } } },
  peach: { host: 'cherry', ko: '복숭아나무', sx: 1, sy: 1, tint: 0xff7fa6, st: { 0: { k: 'flower', c: 0xe8527a, r: 0.014, n: 120, em: 1 }, 1: { k: 'fruit', c: 0xf0a07a, r: 0.03, n: 60, v: 0.1 }, 2: { k: 'none' }, 3: { k: 'none' } } },
  apricot: { host: 'cherry', ko: '살구나무', sx: 1, sy: 1, tint: 0xffffff, st: { 0: { k: 'flower', c: 0xfdeeed, r: 0.015, n: 160, em: 1, noLeaf: 1 }, 1: { k: 'fruit', c: 0xf2a838, r: 0.026, n: 70, v: 0.1 }, 2: { k: 'none' }, 3: { k: 'none' } } }
};
/* 종마다 잎 색 다르게: 숙주 나무의 잎 재질을 종별 색조로 복제 */
NT.fruitLeafMat = function (id, host, season, H) {
  const F = NT.FRUIT[id], se = NT.SEASON[season] || 'summer', si = se === 'winter' ? 'summer' : se, k = 'f_' + id + '_' + si; if (NT.lmat[k]) return NT.lmat[k];
  const m = new THREE.MeshLambertMaterial({ map: ntTex(host, si), alphaTest: 0.5, side: THREE.DoubleSide, color: si === 'autumn' ? 0xffffff : F.tint });
  return NT.lmat[k] = ntLeafAlpha(ntWindPatch(m, H));
};
NT.addFruit = function (o, id, season, seed) {
  const F = NT.FRUIT[id], st = F && F.st[season]; if (!st || st.k === 'none') return null;
  o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), LP = [], BP = []; let top = 0, cx = 0, cy = 0, cz = 0, cn = 0;
  o.traverse(q => { if (q.isMesh && (q.userData.kind === 'leaf' || q.userData.kind === 'bark')) { const a = q.geometry.attributes.position, m = q.matrixWorld.clone().premultiply(inv), v = new THREE.Vector3(), L = q.userData.kind === 'leaf' ? LP : BP;
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); L.push([v.x, v.y, v.z]); top = Math.max(top, v.y); } } });
  const allP = LP.concat(BP); if (!allP.length) return null; allP.forEach(p => { cx += p[0]; cy += p[1]; cz += p[2]; cn++; }); cx /= cn; cy /= cn; cz /= cn;
  let sd = (seed || 1) * 7919 + 17; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const leafy = LP.length > 20 && !st.noLeaf && st.k !== 'stem', src = leafy ? LP : BP.filter(p => p[1] > top * 0.38);
  /* 후보: 잎(또는 가지) 꼭짓점 중 중심에서 먼 바깥쪽 70%, 열매는 아래쪽 2/3 */
  let C = src.filter(p => p[1] > top * (st.k === 'fruit' || st.k === 'cluster' || st.k === 'bur' ? 0.42 : 0.38));
  if (st.k === 'stem') { C = BP.filter(p => p[1] > top * 0.55 && p[1] < top * 0.9); C = C.sort((x, y) => Math.hypot(y[0] - cx, y[2] - cz) - Math.hypot(x[0] - cx, x[2] - cz)).slice(0, Math.max(12, Math.floor(C.length * 0.3))); }
  else C = C.sort((x, y) => Math.hypot(y[0] - cx, y[2] - cz) - Math.hypot(x[0] - cx, x[2] - cz)).slice(0, Math.max(10, Math.floor(C.length * 0.6)));
  if (st.noLeaf) o.traverse(q => { if (q.isMesh && q.userData.kind === 'leaf') q.visible = false; });
  const per = st.k === 'cluster' ? 4 : 1, n = Math.min(st.n * per, 260), R = st.r * top * (st.k === 'flower' || st.k === 'catkin' ? 1.8 : 1.5);
  const geo = st.k === 'bur' ? new THREE.IcosahedronGeometry(1, 1) : st.k === 'flower' ? new THREE.SphereGeometry(1, 6, 3) : new THREE.SphereGeometry(1, 8, 6);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff }); if (st.em) mat.emissive = new THREE.Color(0x4a4636);
  const im = new THREE.InstancedMesh(geo, mat, n), d = new THREE.Object3D(), col = new THREE.Color(), base = new THREE.Color(st.c), stems = st.k === 'stem' ? [] : null;
  if (st.k === 'bur') { const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), sp = 1 + 0.35 * (((Math.sin(i * 12.9) * 43758.5) % 1 + 1) % 1); pa.setXYZ(i, x * sp, y * sp, z * sp); } geo.computeVertexNormals(); }
  let k = 0, cc = null; for (let i = 0; k < n && i < n * 6; i++) {
    let p; if (st.k === 'cluster' && k % per !== 0 && cc) p = [cc[0] + (rnd() - 0.5) * R * 3, cc[1] + (rnd() - 0.5) * R * 3, cc[2] + (rnd() - 0.5) * R * 3]; else { p = C[Math.floor(rnd() * C.length)]; cc = p; }
    const dx = p[0] - cx, dy = p[1] - cy, dz = p[2] - cz, l = Math.hypot(dx, dy, dz) || 1, out = st.k === 'flower' || st.k === 'catkin' ? 0.25 : 0.55;
    let x = p[0] + dx / l * R * out, y = p[1] + dy / l * R * out, z = p[2] + dz / l * R * out, sz = R * (0.8 + rnd() * 0.4);
    if (st.k === 'catkin') y -= sz * st.sy * 0.5; else if (st.k === 'stem') { y -= sz * 1.1; stems.push([p[0], p[1], p[2], y + sz * 0.9]); } else if (st.k !== 'flower') y -= R * 0.7;
    d.position.set(x, y, z); d.rotation.set(rnd() * 3, rnd() * 6, rnd() * 3);
    d.scale.set(sz * (st.k === 'catkin' ? 0.35 : 1), sz * (st.sy || (st.k === 'flower' ? 0.55 : 1)), sz * (st.k === 'catkin' ? 0.35 : 1)); if (st.k === 'catkin') d.rotation.set(0, rnd() * 6, 0); d.updateMatrix(); im.setMatrixAt(k, d.matrix);
    col.copy(base); if (st.open && rnd() < st.open) col.set(st.oc); if (st.v) col.offsetHSL((rnd() - 0.5) * st.v * 0.3, 0, (rnd() - 0.5) * st.v); im.setColorAt(k, col); k++;
  }
  im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; im.userData.kind = 'fruit'; o.add(im);
  if (stems && stems.length) { const g = new THREE.CylinderGeometry(1, 1, 1, 4), sm = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0x4a3426 }), stems.length), dd = new THREE.Object3D();
    stems.forEach((t, i) => { const h = Math.max(0.001, t[1] - t[3]); dd.position.set(t[0], (t[1] + t[3]) / 2, t[2]); dd.rotation.set(0, 0, 0); dd.scale.set(R * 0.07, h, R * 0.07); dd.updateMatrix(); sm.setMatrixAt(i, dd.matrix); }); sm.frustumCulled = false; sm.userData.kind = 'fruit'; o.add(sm); }
  return im;
};
// 날씨 입자(개수 상한): 비 = 잎 끝에서 물방울이 흘러 떨어짐(최대 240) · 눈 = 가끔 눈덩이가 떨어짐(최대 40). 켜는 곳: NT.setWeather(눈0~1, 젖음0~1)
/* 잎 꼭짓점마다 "잎덩이 윗면에 가까운 정도"(aTop 0~1)를 한 번 계산: 같은 칸(가로 반경) 안 가장 높은 꼭짓점과의 높이 차가 작을수록 1. 눈이 바늘잎 자체를 하얗게 덮는 데 씀(셰이더 NT_WX). */
NT.prepSnow = function (root) {
  root.traverse(q => { if (!q.isMesh || q.userData.kind !== 'leaf' || q.geometry.userData.aTop) return; const g = q.geometry, a = g.attributes.position, n = a.count; let top = -1e9, lo = 1e9; for (let i = 0; i < n; i++) { top = Math.max(top, a.getY(i)); lo = Math.min(lo, a.getY(i)); }
    const cell = Math.max(0.01, (top - lo) * 0.09), grid = new Map(), key = (i, k) => i + ',' + k;
    for (let i = 0; i < n; i++) { const ky = key(Math.floor(a.getX(i) / cell), Math.floor(a.getZ(i) / cell)); grid.set(ky, Math.max(grid.get(ky) ?? -1e9, a.getY(i))); }
    const out = new Float32Array(n), band = (top - lo) * 0.2;
    for (let i = 0; i < n; i++) { const ci = Math.floor(a.getX(i) / cell), ck = Math.floor(a.getZ(i) / cell); let mx = -1e9; for (let di = -1; di <= 1; di++) for (let dk = -1; dk <= 1; dk++) mx = Math.max(mx, grid.get(key(ci + di, ck + dk)) ?? -1e9);
      const d = mx - a.getY(i); out[i] = Math.max(0, Math.min(1, 1 - d / band)); }
    g.setAttribute('aTop', new THREE.BufferAttribute(out, 1)); g.userData.aTop = true; });
};
NT.drip = null;
NT.dot = function () { if (NT._dot) return NT._dot; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 6.3); g.fill(); return NT._dot = new THREE.CanvasTexture(c); };
NT.setWeather = function (snow, wet) { NT.U.uSnow.value = snow || 0; NT.U.uWet.value = wet || 0; if (snow > 0 && !NT._prepped) { NT._prepped = 1; for (const k in NT.M) NT.prepSnow(NT.M[k].obj); } };
NT.dripTick = function (dt) {
  if (!window.T3 || !T3.scene || !NT.lods) return; const wet = NT.U.uWet.value, snow = NT.U.uSnow.value;
  if (!NT.drip) { const mk = (n, c, sz) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-9999), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: c, size: sz, map: NT.dot(), alphaTest: 0.1, transparent: true, opacity: 0.9, depthWrite: false })); p.frustumCulled = false; p.userData.v = new Float32Array(n); T3.scene.add(p); return p; }; NT.drip = { rain: mk(240, 0xd8ecfa, 0.4), snow: mk(40, 0xffffff, 0.5), t: 0 }; }
  const live = NT.lods.filter(l => l.parent && l.visible), c = T3.cam.position;
  const step = (P, on, g, rate) => { const a = P.geometry.attributes.position, v = P.userData.v; if (!live.length) return;
    for (let i = 0; i < a.count; i++) { let y = a.getY(i);
      if (v[i] < 0 && y > -9000) { v[i] += dt; if (v[i] >= 0) v[i] = 0; continue; }
      if (y < -9000) { if (on && Math.random() < rate) { const l = live[(Math.random() * live.length) | 0], s = l.scale.x, h = l.userData.size ? l.userData.size[1] : 8, w = l.userData.size ? l.userData.size[0] * 0.4 : 3, d = (l.position.x - c.x) ** 2 + (l.position.z - c.z) ** 2; if (d < 60 * 60) { const an = Math.random() * 6.283, r = Math.sqrt(Math.random()) * w; a.setXYZ(i, l.position.x + Math.cos(an) * r, l.position.y + h * (0.45 + Math.random() * 0.4), l.position.z + Math.sin(an) * r); v[i] = -(0.4 + Math.random() * 1.1); } } continue; }
      v[i] += g * dt; y -= v[i] * dt; const gy = (T3._hfn || t3Height)(a.getX(i), a.getZ(i)); if (y < gy) y = -9999; a.setY(i, y); }
    a.needsUpdate = true; };
  step(NT.drip.rain, wet > 0.05, 9.8, 0.3 * wet); step(NT.drip.snow, snow > 0.3, 6, 0.012 * snow);
};
window.NT = NT; window.ntInit = ntInit; window.ntPlant = ntPlant; window.ntForest = ntForest;
