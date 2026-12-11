import json, zipfile, re, subprocess, os, sys, tempfile
# usage: python3 build_voice4.py <zip> <batch_index>
HERE=os.path.dirname(os.path.abspath(__file__))
P=json.load(open(os.path.join(HERE,'plan4.json'),encoding='utf-8'))
zp=sys.argv[1]; bi=int(sys.argv[2]); B=P['batches'][bi]; L=P['lines']
z=zipfile.ZipFile(zp); files={}
for n in z.namelist():
    m=re.match(r'audio_(\d+)_',os.path.basename(n))
    if m: files[int(m.group(1))]=n
need=sum(len(L[i]) for i in B)
assert len(files)==need,(len(files),need)
OUT=os.path.join(HERE,'voice4'); os.makedirs(OUT,exist_ok=True)
tmp=tempfile.mkdtemp(); k=0; done=[]
for tid in B:
    parts=[]
    for s in L[tid]:
        src=os.path.join(tmp,f'{k}.mp3'); open(src,'wb').write(z.read(files[k])); parts.append(src); k+=1
    dst=os.path.join(OUT,tid+'.wav'); part=dst+'.part.wav'
    args=['ffmpeg','-v','error','-y']
    for p in parts: args+=['-i',p]
    fc=''.join(f'[{i}:a]aresample=44100,aformat=channel_layouts=mono,silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.55[a{i}];' for i in range(len(parts)))
    fc+=''.join(f'[a{i}]' for i in range(len(parts)))+f'concat=n={len(parts)}:v=0:a=1,atrim=0:duration=60[o]'
    subprocess.run(args+['-filter_complex',fc,'-map','[o]','-ar','44100','-ac','1',part],check=True)
    os.replace(part,dst); done.append(tid)
print('batch',bi,'wrote',len(done))
