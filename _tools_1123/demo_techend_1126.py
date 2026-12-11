# 체험판 대표 기술 영상: 6번 해설이 영상보다 길어서 영상이 끝나면 해설이 끊김 → 영상이 끝나도 해설은 끝까지, 자막은 해설 시각으로 이어 감.
import glob, os, shutil
D = r'C:\시간여행조선전데모\체험판'; BK = r'C:\이전판_보관\체험판코드\1126techend'; os.makedirs(BK, exist_ok=True)
OLD = "v.addEventListener('pause',()=>a.pause());v.addEventListener('ended',()=>a.pause());"
NEW = ("v.addEventListener('pause',()=>{if(!v.ended)a.pause();});v.addEventListener('ended',()=>{if(!a||!T)return;"
       "const tk=setInterval(()=>{const t=a.currentTime-T.o;if(!box.isConnected||a.paused||t>T.d+0.2){clearInterval(tk);a.pause();cap.textContent='';return;}"
       "let s='';for(const c of T.c){if(t>=c[0]&&t<c[1]){s=c[2];break;}}if(cap.textContent!==s)cap.textContent=s;},120);});")
n = 0
for f in sorted(glob.glob(os.path.join(D, 'game_*.js'))):
    s = open(f, encoding='utf-8', newline='').read()
    if NEW in s: continue
    if OLD not in s: print('no match', f); continue
    shutil.copy2(f, os.path.join(BK, os.path.basename(f)))
    open(f, 'w', encoding='utf-8', newline='').write(s.replace(OLD, NEW, 1)); n += 1
print('patched', n)
