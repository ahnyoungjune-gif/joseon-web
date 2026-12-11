import json,struct,os,io
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
BASE=Path(os.environ['TEMP'])/'techvid'/'real_animals_v6'
for n in ('r_ox','r_horse','r_rhino','r_hawk'):
    b=(BASE/'source'/(n+'.glb')).read_bytes();ln=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+ln]);blob=b[28+ln:]
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];types={5126:'<f4',5125:'<u4',5123:'<u2'};dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        return np.frombuffer(blob,dtype=types[a['componentType']],count=a['count']*dim,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,dim)
    pr=g['meshes'][0]['primitives'][0];p=acc(pr['attributes']['POSITION']);uv=acc(pr['attributes']['TEXCOORD_0']);v=g['bufferViews'][g['images'][0]['bufferView']]
    tex=np.asarray(Image.open(io.BytesIO(blob[v['byteOffset']:v['byteOffset']+v['byteLength']])).convert('RGB'))
    col=tex[np.clip((uv[:,1]*tex.shape[0]).astype(int),0,tex.shape[0]-1),np.clip((uv[:,0]*tex.shape[1]).astype(int),0,tex.shape[1]-1)]
    a=np.stack([p[:,2],p[:,0],p[:,1]-p[:,1].min()],axis=1)*3
    np.savez_compressed(BASE/(n+'_survey.npz'),positions=a,colors=col)
    image=Image.new('RGB',(1350,1000),'#ebeeea');draw=ImageDraw.Draw(image);scale=350;cx=660;cy=920
    order=np.argsort(a[:,1])[::-1]
    for j in order:
        x,y,z=a[j];px=cx+x*scale;py=cy-z*scale;draw.ellipse((px-1.3,py-1.3,px+1.3,py+1.3),fill=tuple(col[j]))
    for x in np.arange(-1.5,1.6,.25):
        px=cx+x*scale;draw.line((px,30,px,940),fill='#a0adb0',width=1);draw.text((px,945),f'{x:.2f}',fill='black')
    for z in np.arange(0,2.6,.25):
        py=cy-z*scale;draw.line((50,py,1300,py),fill='#a0adb0',width=1);draw.text((5,py),f'{z:.2f}',fill='black')
    image.save(BASE/(n+'_survey.png'))
