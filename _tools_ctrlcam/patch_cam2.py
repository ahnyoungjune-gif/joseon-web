# -*- coding: utf-8 -*-
"""patch_ctrlcam.py 를 넣은 파일에 시험장식 시점 조작을 더한다:
오른쪽·휠 버튼 끌기 = 화면 이동, 더블클릭 = 장수에게 되돌아옴, R = 시점 되돌리기 (Ctrl+마우스 돌리기는 그대로).
사용: python3 patch_cam2.py <파일...>"""
import sys, json
H1 = {'ko':'Ctrl+마우스: 시점 돌리기','en':'Ctrl+mouse: rotate view','ja':'Ctrl+マウス: 視点回転','zh-CN':'Ctrl+鼠标：旋转视角','zh-TW':'Ctrl+滑鼠：旋轉視角',
 'es':'Ctrl+ratón: girar la vista','pt':'Ctrl+mouse: girar a visão','de':'Strg+Maus: Ansicht drehen','fr':'Ctrl+souris : tourner la vue','ru':'Ctrl+мышь: поворот обзора',
 'vi':'Ctrl+chuột: xoay góc nhìn','id':'Ctrl+mouse: putar pandangan','tr':'Ctrl+fare: görüşü döndür','pl':'Ctrl+mysz: obrót widoku','it':'Ctrl+mouse: ruota la visuale',
 'uk':'Ctrl+миша: поворот огляду','th':'Ctrl+เมาส์: หมุนมุมมอง','ar':'Ctrl+الفأرة: تدوير المنظور'}
H2 = {'ko':'Ctrl+마우스 시점 돌리기 · 오른쪽 끌기 화면 이동 · 더블클릭 장수에게 · R 시점 되돌리기',
 'en':'Ctrl+mouse rotate view · right-drag pan · double-click back to hero · R reset view',
 'ja':'Ctrl+マウス 視点回転 · 右ドラッグ 画面移動 · ダブルクリック 主人公へ · R 視点リセット',
 'zh-CN':'Ctrl+鼠标 旋转视角 · 右键拖动 平移 · 双击 回到主角 · R 重置视角',
 'zh-TW':'Ctrl+滑鼠 旋轉視角 · 右鍵拖曳 平移 · 雙擊 回到主角 · R 重設視角',
 'es':'Ctrl+ratón girar vista · arrastrar con botón derecho mover · doble clic volver al héroe · R restablecer vista',
 'pt':'Ctrl+mouse girar visão · arrastar com botão direito mover · duplo clique voltar ao herói · R redefinir visão',
 'de':'Strg+Maus Ansicht drehen · Rechtsziehen verschieben · Doppelklick zurück zum Helden · R Ansicht zurücksetzen',
 'fr':'Ctrl+souris tourner la vue · glisser clic droit déplacer · double-clic retour au héros · R réinitialiser la vue',
 'ru':'Ctrl+мышь поворот обзора · правая кнопка — сдвиг · двойной щелчок — к герою · R сброс обзора',
 'vi':'Ctrl+chuột xoay góc nhìn · kéo chuột phải di chuyển · nhấp đúp về nhân vật · R đặt lại góc nhìn',
 'id':'Ctrl+mouse putar pandangan · seret klik kanan geser · klik ganda kembali ke tokoh · R atur ulang pandangan',
 'tr':'Ctrl+fare görüşü döndür · sağ tuşla sürükle kaydır · çift tık kahramana dön · R görüşü sıfırla',
 'pl':'Ctrl+mysz obrót widoku · przeciąganie prawym przesuwa · dwuklik powrót do bohatera · R reset widoku',
 'it':'Ctrl+mouse ruota la visuale · trascina col destro sposta · doppio clic torna all\'eroe · R ripristina visuale',
 'uk':'Ctrl+миша поворот огляду · права кнопка — зсув · подвійний клік — до героя · R скинути огляд',
 'th':'Ctrl+เมาส์ หมุนมุมมอง · ลากคลิกขวา เลื่อนจอ · ดับเบิลคลิก กลับไปที่ตัวเอก · R รีเซ็ตมุมมอง',
 'ar':'Ctrl+الفأرة تدوير المنظور · السحب بالزر الأيمن تحريك · نقر مزدوج عودة إلى البطل · R إعادة ضبط المنظور'}
V1_BLOCK = ("{const CAM_ROT_X=0.006,CAM_ROT_Y=0.005,CAM_PITCH_MIN=0.25,CAM_PITCH_MAX=1.45;"
  "wrap.addEventListener('pointermove',e=>{if(!e.ctrlKey)return;st.yaw-=(e.movementX||0)*CAM_ROT_X;st.pitch=clamp(st.pitch+(e.movementY||0)*CAM_ROT_Y,CAM_PITCH_MIN,CAM_PITCH_MAX);});}")
V2_BLOCK = ("{const CAM_ROT_X=0.006,CAM_ROT_Y=0.005,CAM_PITCH_MIN=0.25,CAM_PITCH_MAX=1.45,CAM_PAN_K=0.0022,CAM_PAN_MAX=80,CAM_PAN_BTN=6;st.ox=0;st.oz=0;"
  "wrap.addEventListener('pointermove',e=>{const dx=e.movementX||0,dy=e.movementY||0;"
  "if(e.buttons&CAM_PAN_BTN){const k=st.dist*CAM_PAN_K,c=Math.cos(st.yaw),s=Math.sin(st.yaw);st.ox=clamp(st.ox-(dx*c+dy*s)*k,-CAM_PAN_MAX,CAM_PAN_MAX);st.oz=clamp(st.oz+(dx*s-dy*c)*k,-CAM_PAN_MAX,CAM_PAN_MAX);return;}"
  "if(!e.ctrlKey)return;st.yaw-=dx*CAM_ROT_X;st.pitch=clamp(st.pitch+dy*CAM_ROT_Y,CAM_PITCH_MIN,CAM_PITCH_MAX);});"
  "wrap.addEventListener('contextmenu',e=>e.preventDefault());wrap.addEventListener('dblclick',()=>{st.ox=0;st.oz=0;});}")
P = [
 (V1_BLOCK, V2_BLOCK),
 ("const[hx,hz]=W2(h.x,h.y);const tgt=new THREE.Vector3(hx,1.2,hz);",
  "const[hx0,hz0]=W2(h.x,h.y);const hx=hx0+(st.ox||0),hz=hz0+(st.oz||0);const tgt=new THREE.Vector3(hx,1.2,hz);"),
 ("yaw(){return st.yaw;},\n    pxScale(){", "yaw(){return st.yaw;},resetView(){st.yaw=0;st.pitch=SEA?0.62:0.82;st.dist=SEA?48:21;st.ox=0;st.oz=0;},\n    pxScale(){"),
 ("cv.addEventListener('pointerdown',e=>{if(e.ctrlKey)return;ptr=", "cv.addEventListener('pointerdown',e=>{if(e.ctrlKey||e.button!==0)return;ptr="),
 ("if(k==='e'){hero.jumpReq=true;e.preventDefault();}", "if(k==='e'){hero.jumpReq=true;e.preventDefault();}if(k==='r'&&!e.ctrlKey&&R3&&R3.resetView){R3.resetView();e.preventDefault();}"),
 (json.dumps(H1, ensure_ascii=False), json.dumps(H2, ensure_ascii=False)),
]
for f in sys.argv[1:]:
    t = open(f, encoding='utf-8').read(); n = 0
    for old, new in P:
        if new in t: continue
        c = t.count(old)
        if c == 1: t = t.replace(old, new); n += 1
        elif c > 1: sys.exit('두 번 넘게 나옴: %s / %s' % (f, old[:40]))
    if n: open(f, 'w', encoding='utf-8', newline='').write(t)
    print('고침 %d곳' % n, f)
