import os,json
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps
import psutil
psutil.Process().nice(psutil.BELOW_NORMAL_PRIORITY_CLASS)
ROOT=Path(__file__).resolve().parents[1];BASE=Path(os.environ['TEMP'])/'techvid'/'real_animals_v6'
FONT=Path('C:/Windows/Fonts/malgun.ttf');BOLD=Path('C:/Windows/Fonts/malgunbd.ttf')
def font(n,b=False):return ImageFont.truetype(str(BOLD if b else FONT),n)
W=2560;canvas=Image.new('RGB',(W,2560),'#eeeFEb');d=ImageDraw.Draw(canvas)
d.rectangle((0,0,W,130),fill='#24342e');d.text((34,20),'동물 모델 v6  |  1단계 검토',font=font(46,True),fill='white')
d.text((36,82),'전투 모델 작업 사본 변형 · 소 / 말 / 검은 재래돼지 / 닭 · 기존 영상 재제작 없음',font=font(25),fill='#d7dfd7')
def panel(file,label,x,y,w,h):
    im=Image.open(BASE/(file+'.png')).convert('RGB');im=ImageOps.contain(im,(w-12,h-50),Image.Resampling.LANCZOS)
    d.rectangle((x+3,y+3,x+w-3,y+h-3),fill='#fafaf6');d.text((x+18,y+10),label,font=font(25,True),fill='#24342e')
    canvas.paste(im,(x+(w-im.width)//2,y+46+(h-50-im.height)//2))
y=138
for row in [
 [('cattle_side','소 · 옆면 | r_ox'),('cattle_front','소 · 3/4 앞'),('horse_side','말 · 옆면 | r_horse'),('horse_front','말 · 3/4 앞')],
 [('pig_side','검은 재래돼지 · 옆면 | r_rhino'),('pig_front','검은 재래돼지 · 3/4 앞'),('hen_side','닭 · 옆면 | r_hawk'),('hen_front','닭 · 3/4 앞')]]:
    for j,(f,label) in enumerate(row):panel(f,label,j*640,y,640,446)
    y+=446
panel('cattle_grazing','소 · 풀 뜯기 / 목·머리 뼈대',0,y,1280,448)
panel('cattle_walking','소 · 걷기 자세 / 네 다리 뼈대',1280,y,1280,448);y+=448
for j,(f,label) in enumerate([('silkworm_detail','누에 · 마디 / 기문 / 가슴다리·배다리'),('bee_detail','벌 · 6개 다리 / 4개 날개 / 더듬이'),('fish_detail','물고기 · 아가미 / 지느러미 / 비늘')]):panel(f,label,j*853,y,853,520)
y+=532;d.text((28,y),'원본 전투 모델 → 장비 제거 및 동물 변형',font=font(30,True),fill='#24342e');y+=48
for j,(orig,edited,label) in enumerate([('r_ox','cattle','소'),('r_horse','horse','말'),('r_rhino','pig','검은 재래돼지'),('r_hawk','hen','닭')]):
    x=j*640;d.text((x+18,y),f'{orig}  →  {label}',font=font(24,True),fill='#6d4928')
    for k,file in enumerate([orig+'_original',edited+'_front']):
        im=ImageOps.contain(Image.open(BASE/(file+'.png')).convert('RGB'),(310,200),Image.Resampling.LANCZOS);canvas.paste(im,(x+k*320+(320-im.width)//2,y+40+(200-im.height)//2))
y+=256
d.text((32,y),'2단계 대상 28개 · 작업 사본은 %TEMP%\\techvid\\real_animals_v6 · 원본 GLB·원화·영상·게임 파일 보존',font=font(24),fill='#34473c')
canvas=canvas.crop((0,0,W,y+62));target=ROOT/'_review'/'real_animals_v6.png';canvas.save(target)
preview=ImageOps.contain(canvas,(1600,1600),Image.Resampling.LANCZOS);preview.save(ROOT/'_review'/'v413'/'real_animals_v6_preview.jpg',quality=93)
print(target,canvas.size)
