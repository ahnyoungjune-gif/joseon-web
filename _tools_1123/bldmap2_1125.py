import os, re, json
D = r'C:\시간여행조선전데모\체험판'
src = open(os.path.join(D, 'game_ko.js'), encoding='utf-8', errors='replace').read()
img = sorted(f[:-5] for f in os.listdir(os.path.join(D, 'img')) if f.endswith('.webp'))
# 건물 표처럼 보이는 모든 id:{n:'…'} 줄과 그 이름
pairs = re.findall(r"\b([a-z][a-zA-Z0-9_]{1,14})\s*:\s*\{\s*n\s*:\s*'([^']{1,12})'", src)
seen = {}
for i, n in pairs:
    if i in img and i not in seen: seen[i] = n
# 건물 안에서 할 수 있는 일(단추) 정의를 찾을 단서: in_ 그림이 있는 건물 목록
inb = sorted(f[3:] for f in img if f.startswith('in_'))
out = {'id_name_with_img': seen, 'in_imgs': inb, 'img_all': img}
open(r'C:\Users\Administrator\Downloads\bldmap2.json', 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=0))
print(len(seen))
