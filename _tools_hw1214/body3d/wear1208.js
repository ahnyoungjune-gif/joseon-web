/* wear1208.js — 기본 몸 + 직업 옷 입히기 (three.js, 설계1-동작b 12/08)
 * 파일: body_town_<m|f>_<webp|jpg>.glb(뼈대 Armature·mixamorig, 모양 키 8, 맨손 Idle·Walk·Run) / gear/gear_<id>.glb / masks_<m|f>/<id>.bin(옷 밑 몸 정점 위치 int16 mm) / gear_index.json
 *       tex/ 공용 천 텍스처(옷 GLB 가 ../tex/… 로 참조). 모두 EXT_meshopt_compression → GLTFLoader.setMeshoptDecoder(MeshoptDecoder) 필요(체험판 newGL() 이 이미 함).
 * 쓰는 법:
 *   const W = await Wear1208.load(newGL(), 'models/char1208/', 'male', 'webp');   // 몸 읽기(유니티·webp 못 읽는 곳은 'jpg')
 *   await W.wear('podol');                                                   // gear_index.json 의 영문 id                                                    // 옷 입기(전 옷은 벗김) + 옷 밑 몸 숨김
 *   W.shape({weight_up: 0.6, belly: 0.3});                                   // 막대 0~1 → 키 값 = 막대 × BAR_MAX(키별 최대, 남녀 따로)
 *   scene.add(W.root); const mixer = new THREE.AnimationMixer(W.root); mixer.clipAction(W.clips.Walk).play();
 */
(function (g) {
  const BAR_MAX = {   // bar_max.json 과 같음(막대 100 = 이 값)
    male:   { weight_up: 2.5, weight_down: 2.0, muscle_up: 1.5, muscle_down: 1.5, age_old: 2.5, shoulder_wide: 2.5, belly: 2.0, chest: 1.5 },
    female: { weight_up: 2.5, weight_down: 2.0, muscle_up: 1.5, muscle_down: 1.5, age_old: 1.5, shoulder_wide: 2.5, belly: 2.0, bust: 0.5 } };
  const loadP = (L, url) => new Promise((ok, no) => L.load(url, ok, undefined, no));
  async function load(L, base, sex, tex) {
    const gl = await loadP(L, `${base}body_town_${sex[0]}_${tex || 'webp'}.glb`), root = gl.scene;
    const INDEX = await (await fetch(`${base}gear_index.json`)).json();
    let bodyMesh = null, bones = {}, meshes = [];
    root.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isMesh) { meshes.push(o); o.frustumCulled = false; if (o.name === 'body' || (o.parent && o.parent.name === 'body')) bodyMesh = bodyMesh || o; } });
    const idx0 = bodyMesh.geometry.index.array.slice();       // 원래 삼각형(옷 바꿀 때 되돌림)
    const pos = bodyMesh.geometry.attributes.position, key = (x, y, z) => `${Math.round(x * 500)},${Math.round(y * 500)},${Math.round(z * 500)}`;   // 2 mm 칸
    const grid = new Map(); for (let i = 0; i < pos.count; i++) { const k = key(pos.getX(i), pos.getY(i), pos.getZ(i)); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
    const hairMeshes = meshes.filter(m => /short|long|bob|ponytail/.test(m.name)), underwear = meshes.filter(m => /underwear/.test(m.name) || (m.parent && /underwear/.test(m.parent.name)));
    const clips = {}; for (const c of gl.animations) clips[c.name] = c;
    let worn = [];
    const W = { root, clips, sex, bodyMesh, gear: worn,
      async wear(id) {   // id 없으면 맨몸(속옷)
        worn.forEach(m => m.parent && m.parent.remove(m)); worn.length = 0;
        if (!id) { bodyMesh.geometry.setIndex(Array.from(idx0)); hairMeshes.forEach(h => h.visible = true); underwear.forEach(u => u.visible = true); return worn; }
        const it = INDEX[id]; const gg = await loadP(L, `${base}${it.file}`);
        gg.scene.traverse(o => { if (o.isSkinnedMesh) worn.push(o); });
        for (const m of worn) {   // 옷 뼈 → 몸 뼈(이름으로)
          const sk = m.skeleton, nb = sk.bones.map(b => bones[b.name] || b);
          m.bind(new THREE.Skeleton(nb, sk.boneInverses), m.bindMatrix); m.frustumCulled = false; root.add(m);
        }
        // 옷 밑 몸 숨김: 가림 위치와 2 mm 안에서 맞는 정점이 든 삼각형을 뺌
        const buf = await (await fetch(`${base}${it.mask}`)).arrayBuffer(), P = new Int16Array(buf), hide = new Uint8Array(pos.count);
        for (let i = 0; i < P.length; i += 3) {   // 칸 번호(정수)에 ±1 — 미터에 0.002 를 더해 반올림하면 소수 오차로 칸을 건너뛰어 정점 5% 를 놓쳤음(12/09: 걸을 때 도포 밖 다리 조각)
          const cx = Math.round(P[i] / 2), cy = Math.round(P[i + 1] / 2), cz = Math.round(P[i + 2] / 2);   // mm → 2 mm 칸(= key 와 같은 반올림)
          for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
            const l = grid.get(`${cx + dx},${cy + dy},${cz + dz}`); if (l) l.forEach(j => hide[j] = 1); } }
        const keep = []; for (let t = 0; t < idx0.length; t += 3) if (!(hide[idx0[t]] && hide[idx0[t + 1]] && hide[idx0[t + 2]])) keep.push(idx0[t], idx0[t + 1], idx0[t + 2]);
        bodyMesh.geometry.setIndex(keep);
        hairMeshes.forEach(h => h.visible = !it.nohair); underwear.forEach(u => u.visible = false);   // 옷 입으면 속옷 숨김(청바지 등 밖으로 비치던 것)
        W.shape(W._bars || {}); return worn;
      },
      async weaponFix(weaponRoot) {   // 허리에 찬 칼·조총 보정 준비(전투 몸 body_<sex>.glb + weapons_<sex>.glb 쓸 때). 매 프레임 mixer.update 뒤 W.weaponStep() 부름
        W._woff = (await (await fetch(`${base}weapon_key_offsets.json`)).json())[sex === 'm' ? 'male' : sex === 'f' ? 'female' : sex]; W._wroot = weaponRoot || root;
      },
      weaponStep() {   // 허리에 찬 무기를 몸 크기(체중+·배 키)와 자세(허벅지·윗몸 접힘)에 맞춰 밀고 눕힘. 식·값 = weapon_key_offsets.json (12/14: 배 키 + 칼집 각도)
        const o = W._woff; if (!o) return; const mx = BAR_MAX[sex.length > 1 ? sex : (sex === 'm' ? 'male' : 'female')], bars = W._bars || {}, kv = n => (bars[n] || 0) * (mx[n] || 1);
        const V = THREE.Vector3, sc = new V(); root.getWorldScale(sc); const k = sc.y, at = n => (bones['mixamorig:' + n] || bones['mixamorig' + n]).getWorldPosition(new V());
        const hp = at('Hips'), lp = at('LeftHand'), rp = at('RightHand'), wp = new V();
        for (const [bn, per] of Object.entries(o)) { const b = bones[bn]; if (!b) continue;
          const u = b.userData, l = u.wfix; if (l && b.position.equals(l.p1) && b.quaternion.equals(l.q1)) { b.position.copy(l.p0); b.quaternion.copy(l.q0); }   // 믹서가 다시 안 쓴 프레임: 지난번 보정을 되돌리고 시작(쌓이지 않게)
          const p0 = b.position.clone(), q0 = b.quaternion.clone(); b.updateMatrixWorld(true); b.getWorldPosition(wp);
          const done = (pos, q) => { b.position.copy(b.parent.worldToLocal(pos)); if (q) b.quaternion.copy(b.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); b.updateMatrixWorld(true); u.wfix = { p0, q0, p1: b.position.clone(), q1: b.quaternion.clone() }; };
          if (!per.flex) {   // 조총: 골반→무기 수평 방향으로 Σ(키 값 × m/키1)
            if (Math.min(wp.distanceTo(lp), wp.distanceTo(rp)) < 0.15 * k) continue;
            let d = 0; for (const [key, m] of Object.entries(per)) d += kv(key) * m; if (!d) continue;
            const dir = new V(wp.x - hp.x, 0, wp.z - hp.z); if (dir.lengthSq() < 1e-8) continue; done(wp.clone().addScaledVector(dir.normalize(), d * k)); continue; }
          // 칼: 엉덩이 축 x(오른→왼) y(위) z(앞)
          const lu = at('LeftUpLeg'), X = lu.clone().sub(at('RightUpLeg')).normalize(), Y = at('Spine').sub(hp); Y.addScaledVector(X, -Y.dot(X)).normalize(); const Z = new V().crossVectors(X, Y), E = v => new V(v.dot(X), v.dot(Y), v.dot(Z));
          const wq = b.getWorldQuaternion(new THREE.Quaternion()), tip = E(new V(0, 1, 0).applyQuaternion(wq)), BL = new V(0, -0.661, -0.751); if (tip.dot(BL) < 0.5) continue;   // 손에 쥔 칼은 방향이 크게 다름
          const th = E(at('LeftLeg').sub(lu)), tr = E(at('Spine2').sub(hp)), deg = 180 / Math.PI, cl = (v, m) => Math.min(m, Math.max(0, v)), ph = Math.atan2(th.z, -th.y) * deg;
          const fl = cl((ph - 15) / 75, 1.2), ex = cl((-ph - 5) / 35, 1.2), be = cl((Math.atan2(tr.z, tr.y) * deg - 3) / 15, 1.5), w = kv('weight_up'), bl = kv('belly'), fat = w / 5 + bl / 4, A = per.weight_up, B = per.belly, F = per.flex, G = per.ext, N = per.bend;
          let out = A.out * w + B.out * bl + fl * (F.out + F.out_fat * fat) + ex * (G.out + G.out_fat * fat) + be * N.out; const rel = E(wp.clone().sub(hp)).divideScalar(k);
          out -= per.credit * Math.min(Math.max(0, out), Math.max(0, rel.x - per.rest_out));
          const pitch = A.pitch * w + B.pitch * bl + fl * (F.pitch + F.pitch_fat * fat) + ex * G.pitch + be * N.pitch, splay = A.splay * w + B.splay * bl + fl * F.splay + ex * G.splay;
          const S = new V().crossVectors(BL, new V(1, 0, 0)).normalize(), toW = v => new V().addScaledVector(X, v.x).addScaledVector(Y, v.y).addScaledVector(Z, v.z);
          const Q = new THREE.Quaternion().setFromAxisAngle(X, pitch / deg).multiply(new THREE.Quaternion().setFromAxisAngle(toW(S), splay / deg));
          done(wp.clone().add(toW(new V(out, A.up * w + B.up * bl, A.fwd * w + B.fwd * bl)).multiplyScalar(k)), Q.multiply(wq)); }
      },
      shape(bars) {   // 막대 0~1, 몸·속옷·눈썹·머리카락·옷 모두 같은 키
        W._bars = bars; const mx = BAR_MAX[sex];
        root.traverse(o => { if (!o.isMesh || !o.morphTargetDictionary) return;
          for (const [k, v] of Object.entries(bars)) { const i = o.morphTargetDictionary[k]; if (i !== undefined) o.morphTargetInfluences[i] = v * (mx[k] || 1); } });
      } };
    return W;
  }
  g.Wear1208 = { load, BAR_MAX };   // 설계10 tpsbody1208.js 와 같은 원리
})(typeof window !== 'undefined' ? window : globalThis);
