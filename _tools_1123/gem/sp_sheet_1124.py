import os, json
from PIL import Image, ImageDraw
G=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(G,'harvest','wl')
ids=[s['id'] for s in json.load(open(r'C:\game project\조선입지전\_port\cozy\nar6\sp1124\species1124.json',encoding='utf-8'))['sp']]
TW,TH,C=240,134,8
for p in range(0,len(ids),48):
    part=ids[p:p+48]; sh=Image.new('RGB',(C*TW,6*TH)); d=ImageDraw.Draw(sh)
    for k,i in enumerate(part):
        f=os.path.join(S,'sp_'+i+'.png')
        if os.path.exists(f): sh.paste(Image.open(f).convert('RGB').resize((TW,TH)),((k%C)*TW,(k//C)*TH))
        d.rectangle([(k%C)*TW,(k//C)*TH,(k%C)*TW+110,(k//C)*TH+14],fill='black'); d.text(((k%C)*TW+2,(k//C)*TH+1),i,fill='yellow')
    sh.save(os.path.join(G,f'sp_sheet_{p//48}.jpg'),quality=82)
print('ok')
