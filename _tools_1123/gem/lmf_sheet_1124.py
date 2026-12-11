import os, json
from PIL import Image, ImageDraw
G=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(G,'harvest','wl')
ids=[x[0][4:] for x in json.load(open(r'C:\game project\조선입지전\_port\cozy\nar6\lm1124\gem_q_lmfirst.json',encoding='utf-8'))]
TW,TH,C=320,179,6
for p in range(0,len(ids),36):
    part=ids[p:p+36]; sh=Image.new('RGB',(C*TW,6*TH)); d=ImageDraw.Draw(sh)
    for k,i in enumerate(part):
        f=os.path.join(S,'lmf_'+i+'.png')
        if os.path.exists(f): sh.paste(Image.open(f).convert('RGB').resize((TW,TH)),((k%C)*TW,(k//C)*TH))
        d.rectangle([(k%C)*TW,(k//C)*TH,(k%C)*TW+40,(k//C)*TH+14],fill='black'); d.text(((k%C)*TW+2,(k//C)*TH+1),i,fill='yellow')
    sh.save(os.path.join(G,f'lmf_sheet_{p//36}.jpg'),quality=82)
print('ok')
