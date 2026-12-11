# -*- coding: utf-8 -*-
"""전투(3D) 화면에 「Ctrl 을 누른 채 마우스 → 시점 돌리기」 넣기 (유니티판 CameraController 와 같은 조작).
사용: python3 patch_ctrlcam.py <파일...>   (이미 넣은 파일은 건너뜀. 고치기 전 파일은 <파일>.bak_ctrlcam 또는 BAK 폴더)"""
import os, sys, shutil, json
MARK = 'CAM_ROT_X'                       # 이미 넣었는지 보는 표시
HINT = {'ko':'Ctrl+마우스: 시점 돌리기','en':'Ctrl+mouse: rotate view','ja':'Ctrl+マウス: 視点回転','zh-CN':'Ctrl+鼠标：旋转视角','zh-TW':'Ctrl+滑鼠：旋轉視角',
 'es':'Ctrl+ratón: girar la vista','pt':'Ctrl+mouse: girar a visão','de':'Strg+Maus: Ansicht drehen','fr':'Ctrl+souris : tourner la vue','ru':'Ctrl+мышь: поворот обзора',
 'vi':'Ctrl+chuột: xoay góc nhìn','id':'Ctrl+mouse: putar pandangan','tr':'Ctrl+fare: görüşü döndür','pl':'Ctrl+mysz: obrót widoku','it':'Ctrl+mouse: ruota la visuale',
 'uk':'Ctrl+миша: поворот огляду','th':'Ctrl+เมาส์: หมุนมุมมอง','ar':'Ctrl+الفأرة: تدوير المنظور'}
P = [
 # 1) 카메라 자리에 좌우 돌림(yaw) 반영
 ("const want=new THREE.Vector3(hx,1.2+Math.sin(st.pitch)*st.dist,hz+Math.cos(st.pitch)*st.dist);",
  "const _cp=Math.cos(st.pitch)*st.dist;const want=new THREE.Vector3(hx+Math.sin(st.yaw)*_cp,1.2+Math.sin(st.pitch)*st.dist,hz+Math.cos(st.yaw)*_cp);"),
 # 2) Ctrl 을 누른 채 마우스를 움직이면 시점이 돈다 (값은 유니티판과 같게)
 ("wrap.addEventListener('wheel',e=>{e.preventDefault();st.dist=clamp(st.dist*(e.deltaY>0?1.1:0.9),12,SEA?150:70);},{passive:false});",
  "wrap.addEventListener('wheel',e=>{e.preventDefault();st.dist=clamp(st.dist*(e.deltaY>0?1.1:0.9),12,SEA?150:70);},{passive:false});"
  "{const CAM_ROT_X=0.006,CAM_ROT_Y=0.005,CAM_PITCH_MIN=0.25,CAM_PITCH_MAX=1.45;"
  "wrap.addEventListener('pointermove',e=>{if(!e.ctrlKey)return;st.yaw-=(e.movementX||0)*CAM_ROT_X;st.pitch=clamp(st.pitch+(e.movementY||0)*CAM_ROT_Y,CAM_PITCH_MIN,CAM_PITCH_MAX);});}"),
 ("pxScale(){const H=cv.clientHeight||800;", "yaw(){return st.yaw;},\n    pxScale(){const H=cv.clientHeight||800;"),
 # 3) 돌린 시점 기준으로 WASD 가 움직이게
 ("if(keys['a']||keys['arrowleft'])mx--;if(keys['d']||keys['arrowright'])mx++;",
  "if(keys['a']||keys['arrowleft'])mx--;if(keys['d']||keys['arrowright'])mx++;"
  "if(R3&&R3.yaw&&(mx||my)){const _a=R3.yaw(),_c=Math.cos(_a),_s=Math.sin(_a),_x=mx*_c+my*_s,_y=-mx*_s+my*_c;mx=_x;my=_y;}"),
 # 4) Ctrl 을 누른 동안에는 마우스 끌기 이동을 하지 않는다
 ("cv.addEventListener('pointerdown',e=>{ptr=toWorld(e.clientX,e.clientY);cv.setPointerCapture(e.pointerId);});",
  "cv.addEventListener('pointerdown',e=>{if(e.ctrlKey)return;ptr=toWorld(e.clientX,e.clientY);cv.setPointerCapture(e.pointerId);});"),
 ("cv.addEventListener('pointermove',e=>{if(ptr)ptr=toWorld(e.clientX,e.clientY);});",
  "cv.addEventListener('pointermove',e=>{if(ptr&&!e.ctrlKey)ptr=toWorld(e.clientX,e.clientY);});"),
 # 5) 도움말 줄에 안내
 ("{const hh=$('#vs-help');if(hh)hh.textContent+=",
  "{const hh=$('#vs-help');if(hh&&R3&&R3.yaw){const _m=" + json.dumps(HINT, ensure_ascii=False) + ";hh.textContent+=' · '+(_m[window.LANG||document.documentElement.lang||'ko']||_m.en);}}"
  "{const hh=$('#vs-help');if(hh)hh.textContent+="),
 # 6) 전투 중 Ctrl+W 로 탭이 닫히는 사고 막기 (닫기 전에 브라우저가 한 번 묻는다)
 ("window.addEventListener('keydown',kd,true);window.addEventListener('keyup',ku,true);",
  "window.addEventListener('keydown',kd,true);window.addEventListener('keyup',ku,true);"
  "const vsBU=e=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',vsBU);"),
 ("window.removeEventListener('keydown',kd,true);", "window.removeEventListener('keydown',kd,true);window.removeEventListener('beforeunload',vsBU);"),
]
bakdir = os.environ.get('BAK')
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    if MARK in s or 'vsBU' in s:
        if all(n in s for o, n in P if o in s or n in s): print('이미 넣음', f); continue
    n = 0; t = s
    for old, new in P:
        if new in t: continue
        c = t.count(old)
        if c == 1: t = t.replace(old, new); n += 1
        elif c > 1: sys.exit('두 번 넘게 나옴: %s / %s' % (f, old[:40]))
    if n == 0: print('고칠 곳 없음', f); continue
    if bakdir:
        os.makedirs(bakdir, exist_ok=True); b = os.path.join(bakdir, os.path.basename(f))
    else: b = f + '.bak_ctrlcam'
    if not os.path.exists(b): shutil.copy2(f, b)
    open(f, 'w', encoding='utf-8', newline='').write(t)
    print('고침 %d곳' % n, f)
