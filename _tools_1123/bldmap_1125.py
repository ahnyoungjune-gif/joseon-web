import os, re, json
D = r'C:\시간여행조선전데모\체험판'
src = open(os.path.join(D, 'game_ko.js'), encoding='utf-8', errors='replace').read()
names = "관아 시장 주막 대장간 포목점 약방 무술도장 서원 노름판 공방 나루 사냥터 대갓집 자택 빈민가 우물 제중원 신식학당 공장 철도역 비행장 미사일기지 분식집 24시간편의점 공연장 정보부 경찰서 청소서 창고 훈련소 조선소 내농장 목장 빵집 커피전문점 옷공장 금속공장 화약공장 군수공장 오토바이공장 자동차공장 트럭공장 어학당 동물원 온실".split()
res = {}
for n in names:
    ids = set(m.group(1) for m in re.finditer(r"([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*\{\s*n\s*:\s*'" + re.escape(n) + "'", src))
    res[n] = sorted(ids)
img = set(os.listdir(os.path.join(D, 'img')))
out = []
for n in names:
    ids = res[n]
    out.append([n, ids, [i for i in ids if i + '.webp' in img]])
json.dump(out, open(r'C:\Users\Administrator\Downloads\bldmap.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
# 행인 그림이 쓰이는 크기·발 위치 확인용
i = src.find('function sprPerson(')
open(r'C:\Users\Administrator\Downloads\sprPerson.txt', 'w', encoding='utf-8').write(src[i:i+1500])
i = src.find('function sprAt(')
open(r'C:\Users\Administrator\Downloads\sprPerson.txt', 'a', encoding='utf-8').write('\n\n' + src[i:i+1500])
for k in ['townLayout(', 'BLD_VID', 'function bvCycle']:
    i = src.find(k)
    open(r'C:\Users\Administrator\Downloads\sprPerson.txt', 'a', encoding='utf-8').write('\n\n#### ' + k + '\n' + src[i:i+2500])
