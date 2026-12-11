# 유니티: 공방의 무기·갑옷 구입 · 풀무질 일 · 병사 무장 → 대장간 (백업 C:\이전판_보관\smith_1125)
import os, shutil, glob, re
R = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Scripts'
BK = r'C:\이전판_보관\smith_1125\unity'; os.makedirs(BK, exist_ok=True)
f = os.path.join(R, r'JoseonMain\Engine\ENG_Town.cs')
s = open(f, encoding='utf-8-sig').read()
old = 'case "workshop": add("제조", "win:craft", true); add("제작 의뢰 (가신)", "win:commission"); add("제작부대 (대량생산)", "win:crew"); add("무기·갑옷 구입", "win:shop_smith"); add("풀무질 일", "bellows", true); add("병사 무장", "win:arm"); addInvest(); break;'
new = ('case "smith": add("무기·갑옷 구입", "win:shop_smith"); add("풀무질 일", "bellows", true); add("병사 무장", "win:arm"); addInvest(); break;   // 11/25 공방에서 옮김\n'
       '                case "workshop": add("제조", "win:craft", true); add("제작 의뢰 (가신)", "win:commission"); add("제작부대 (대량생산)", "win:crew"); addInvest(); break;   // 11/25 발명품 일만')
assert old in s, 'workshop 줄 없음'
s = s.replace(old, new)
s = s.replace('new WorkDef { id = "bellows", b = "workshop"', 'new WorkDef { id = "bellows", b = "smith"')
shutil.copy2(f, os.path.join(BK, 'ENG_Town.cs')); open(f, 'w', encoding='utf-8-sig').write(s); print('ENG_Town.cs 고침')
# 한국어 안내 글·창 제목
FIX = [("공방의 「병사 무장」", "대장간의 「병사 무장」"), ("공방에서 무장시킨다", "대장간에서 무장시킨다"), ("공방 · 병사 무장", "대장간 · 병사 무장")]
for g in glob.glob(os.path.join(R, '**', '*.cs'), recursive=True):
    t = open(g, encoding='utf-8-sig', errors='ignore').read(); n = sum(t.count(a) for a, b in FIX)
    if n:
        shutil.copy2(g, os.path.join(BK, os.path.basename(g)))
        for a, b in FIX: t = t.replace(a, b)
        open(g, 'w', encoding='utf-8-sig').write(t); print('문구', os.path.basename(g), n)
