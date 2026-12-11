import json,subprocess,re,sys,os
# usage: split_merged.py merged.mp3 lines.json outdir
mp3,lj,out=sys.argv[1:4];S=json.load(open(lj,encoding='utf-8'));lines=[x for k in S for x in S[k]]
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',mp3],capture_output=True,text=True).stdout)
log=subprocess.run(['ffmpeg','-hide_banner','-i',mp3,'-af','silencedetect=noise=-45dB:d=0.2','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([0-9.]+)',log)];en=[float(x) for x in re.findall(r'silence_end: ([0-9.]+)',log)]
gaps=[(s,e) for s,e in zip(st,en)]
w=[len(l)+4 for l in lines];tot=sum(w);cum=0;bounds=[]
for i in range(len(lines)-1):
    cum+=w[i];exp=dur*cum/tot
    g=min(gaps,key=lambda g:abs((g[0]+g[1])/2-exp)+(0 if g[1]-g[0]>0.33 else 0.8));bounds.append((g[0]+g[1])/2)
bounds=[0]+bounds+[dur];os.makedirs(out,exist_ok=True)
for i,l in enumerate(lines):
    a,b=bounds[i],bounds[i+1];print(i,round(b-a,2),round((b-a)/len(l),3),l[:20])
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-to',str(b),'-i',mp3,os.path.join(out,f'audio_{i}_x.mp3')],check=True)
