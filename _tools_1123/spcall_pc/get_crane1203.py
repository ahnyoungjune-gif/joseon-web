# 1203 학(crane) 울음소리가 게임에 없음(sp_call/crane.mp3 없음) → Commons 「Red Crowned Crane (Antti Luode).mp3」 받기
import urllib.request as u, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
r = u.Request('https://upload.wikimedia.org/wikipedia/commons/a/a1/Red_Crowned_Crane_(Antti_Luode).mp3', headers={'User-Agent': 'JoseonGameDev/1.0 (game sound credits)'})
d = u.urlopen(r, timeout=60).read(); open('raw/crane.mp3', 'wb').write(d); print(len(d))
