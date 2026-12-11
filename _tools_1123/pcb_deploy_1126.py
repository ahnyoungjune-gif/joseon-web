# -*- coding: utf-8 -*-
r"""11/26 공사 영상 · 새 실내 영상 넣기 (10분마다 돌며 새로 끝난 것만 넣음, 다 끝나면 멈춤)
- 공사 영상  cozy\pcbuild1126\pcb\<id>.mp4 → 웹 두 곳 video/pcb/, 체험판 video/pcb/, 유니티 Resources/pcb_vid/
- 실내 영상  cozy\bld\wood\out1126\<id>_1..5.mp4 + in_<id>.webp → 웹 두 곳 video/bld/·img/ (체험판 제외: 사용자 「웹, 유니티에 적용」),
             유니티 Resources/town_vid/<id>_n.mp4, Resources/town/in_<id>.png
- 웹 bldin1126.js 를 다시 씀: 실내 영상이 다 들어간 건물은 자기 실내(inn=자기)·영상 5편·큰 화면 제목.
같은 이름 파일이 있으면 옛것을 C:\이전판_보관\1126pcb 로 옮긴 뒤 넣는다(지우지 않음)."""
import os, json, shutil, time, glob
from PIL import Image
COZY = r'C:\game project\조선입지전\_port\cozy'
PCB = os.path.join(COZY, 'pcbuild1126', 'pcb'); BW = os.path.join(COZY, 'bld', 'wood', 'out1126')
WEBS = [r'C:\ai game\web', r'C:\game project\조선입지전']; DEMO = r'C:\시간여행조선전데모\체험판'
UR = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Resources'
BK = r'C:\이전판_보관\1126pcb'
NEW_IN = ['intel', 'airfield', 'missile', 'langsch', 'zoo', 'cctv', 'power', 'multicul', 'foodhub', 'greenhouse', 'slum', 'prison', 'barracks',
          'clothworks', 'metalworks', 'powderworks', 'arsenal', 'motorworks', 'carworks', 'truckworks']
HJ = {'intel': ['情報部', '探'], 'airfield': ['飛行場', '飛'], 'missile': ['基地', '基'], 'langsch': ['語學堂', '語'], 'zoo': ['動物園', '獸'],
      'cctv': ['管制所', '管'], 'power': ['發電所', '電'], 'multicul': ['敎育院', '敎'], 'foodhub': ['食糧庫', '糧'], 'greenhouse': ['溫室', '溫'],
      'slum': ['貧民街', '貧'], 'prison': ['監獄', '獄'], 'barracks': ['兵營', '兵'], 'clothworks': ['被服廠', '服'], 'metalworks': ['製鐵所', '鐵'],
      'powderworks': ['火藥廠', '火'], 'arsenal': ['軍器廠', '軍'], 'motorworks': ['自轉車廠', '車'], 'carworks': ['自動車廠', '車'], 'truckworks': ['貨物車廠', '車']}
def put(src, dst):
    if os.path.exists(dst):
        if os.path.getsize(dst) == os.path.getsize(src): return False
        b = os.path.join(BK, os.path.relpath(dst, os.path.splitdrive(dst)[0] + os.sep).replace(os.sep, '_')); shutil.move(dst, b)
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy2(src, dst); return True
def once():
    os.makedirs(BK, exist_ok=True); n = 0
    for f in glob.glob(os.path.join(PCB, '*.mp4')):
        b = os.path.basename(f)
        nodemo = {o['id'] + '.mp4' for o in json.load(open(r'C:\game project\조선입지전\_port\cozy\pcb_list.json', encoding='utf-8')) if o.get('demo') is False}   # 11/27: 체험판에 없는 건물은 넣지 않음(1000개 한도)
        for r in WEBS + ([] if b in nodemo else [DEMO]): n += put(f, os.path.join(r, 'video', 'pcb', b))
        n += put(f, os.path.join(UR, 'pcb_vid', b))
    ready = [i for i in NEW_IN if all(os.path.exists(os.path.join(BW, f'{i}_{k}.mp4')) for k in range(1, 6))]
    for i in ready:
        for k in range(1, 6):
            s = os.path.join(BW, f'{i}_{k}.mp4')
            for r in WEBS: n += put(s, os.path.join(r, 'video', 'bld', f'{i}_{k}.mp4'))
            n += put(s, os.path.join(UR, 'town_vid', f'{i}_{k}.mp4'))
        w = os.path.join(BW, f'in_{i}.webp')
        for r in WEBS: n += put(w, os.path.join(r, 'img', f'in_{i}.webp'))
        png = os.path.join(UR, 'town', f'in_{i}.png')
        if not os.path.exists(png): Image.open(w).save(png); n += 1
    js = ("/* bldin1126.js (자동 생성, pcb_deploy_1126.py): 실내 영상이 새로 생긴 건물은 자기 실내 그림·영상 5편·큰 화면을 쓴다 */\n(function(){'use strict';\n"
          f"const R={json.dumps(ready)},HJ={json.dumps({i: HJ[i] for i in ready}, ensure_ascii=False)};\n"
          "const go=()=>{if(typeof BUILD==='undefined'||typeof BLD_VID==='undefined')return false;for(const id of R){if(BUILD[id])BUILD[id].inn=id;if(!BLD_VID.includes(id))BLD_VID.push(id);BLD_VN[id]=5;if(typeof BLD_FULL!=='undefined'&&!BLD_FULL[id])BLD_FULL[id]=HJ[id];}return true;};\n"
          "if(!go()){let n=0;const iv=setInterval(()=>{if(go()||++n>80)clearInterval(iv);},250);}})();\n")
    for r in WEBS:
        p = os.path.join(r, 'bldin1126.js'); old = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
        if old != js: open(p, 'w', encoding='utf-8', newline='').write(js); n += 1
    json.dump(ready, open(os.path.join(COZY, 'bld', 'wood', 'ready1126.json'), 'w'))
    pc = len(glob.glob(os.path.join(PCB, '*.mp4')))
    print(time.strftime('%H:%M'), 'put', n, 'pcb', pc, 'interior', len(ready), flush=True)
    return pc >= 48 and len(ready) == len(NEW_IN)
if __name__ == '__main__':
    import sys
    if '--once' in sys.argv: once()
    else:
        while not once(): time.sleep(600)
        print('all deployed', flush=True)
