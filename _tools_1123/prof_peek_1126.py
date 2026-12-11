import re, json
s = open(r'C:\ai game\web\game_en.js', encoding='utf-8').read()
i = s.find("{id:'agri',n:"); print(s[i:i+400])
j = s.find("'agri'", s.find('unlock')) ; 
for m in list(re.finditer(r".{0,120}(unlockAt|PROF_ROUND|profRound).{0,200}", s))[:4]: print('>>', m.group(0)[:320])
d = open(r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\jmain\engine_data.json', encoding='utf-8').read()
k = d.find('"agri"'); print('UNITY', d[k-200:k+400])
