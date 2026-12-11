# -*- coding: utf-8 -*-
# 유니티 명소 비석: LANDMARK.Check 에서 새로 얻으면 JStele1124.Show + 18개 언어 사전
import glob, os, re, shutil, sys
sys.stdout.reconfigure(encoding='utf-8')
R = r'C:\game project\JoseonArenaUnity\Assets'
BAK = r'C:\이전판_보관\유니티\stele1124'; os.makedirs(BAK, exist_ok=True)
f = glob.glob(R + r'\**\JTownMemo1123.cs', recursive=True)[0]
t = open(f, encoding='utf-8-sig').read()
A = 'if (d <= rad) { p.m23lm.Add(x.id); got.Add(Name(x)); }'
B = 'if (d <= rad) { p.m23lm.Add(x.id); got.Add(Name(x)); try { JMain.View.JStele1124.Show(Name(x), p.name, year); } catch (System.Exception) { } }   // 11/24 명소 비석'
if B not in t:
    assert t.count(A) == 1; shutil.copy2(f, os.path.join(BAK, 'JTownMemo1123.cs')); open(f, 'w', encoding='utf-8-sig').write(t.replace(A, B)); print('ok check hook')
# Player.name 있는지
eng = glob.glob(R + r'\**\ENG.cs', recursive=True)[0]
print('Player.name:', bool(re.search(r'public string[^;]*\bname\b', open(eng, encoding='utf-8-sig').read())))
# 사전: 웹 stele1124.js 의 T 표에서
js = open(r'C:\ai game\web\_tools_1123\stele1124.js', encoding='utf-8').read()
T = {}
for m in re.finditer(r"^\s*'?([\w-]+)'?: \[(.*)\],?$", js, re.M):
    T[m.group(1)] = re.findall(r"'((?:[^'\\]|\\.)*)'", m.group(2))
KO = ['{0} {1} 왔다감', '조선', '대한제국', '{0}년', '{0} 비석에 이름을 새겼다']
d = os.path.join(R, r'MallangPort\Resources\jmain_i18n')
for fn in os.listdir(d):
    if not fn.endswith('.txt'): continue
    lg = fn[:-4]
    if lg not in T: print('skip', fn); continue
    v = T[lg]
    # 웹 표: [왔다감, 조선, 대한제국, '{0}년 {1}월', 새겼다] — 유니티는 해만: 웹의 날짜 틀에서 달 부분을 뺀 것 대신 그 나라 말 '해' 표기
    yr = {'ja': '{0}年', 'zh-CN': '{0}年', 'zh-TW': '{0}年', 'vi': 'Năm {0}', 'th': 'ปี {0}', 'ar': 'سنة {0}', 'ru': '{0} г.', 'uk': '{0} р.'}.get(lg, '{0}')
    # 웹 표는 왔다감 틀이 {0}=나라 {1}=이름 — 유니티도 같은 순서
    tr = [v[0], v[1], v[2], yr, v[4]]
    p = os.path.join(d, fn); s = open(p, encoding='utf-8').read()
    have = set(l.split('\t', 1)[0] for l in s.split('\n'))
    add = [KO[i] + '\t' + tr[i] for i in range(5) if KO[i] not in have]
    if add:
        if not s.endswith('\n'): s += '\n'
        open(p, 'w', encoding='utf-8').write(s + '\n'.join(add) + '\n')
    print(fn, len(add))
