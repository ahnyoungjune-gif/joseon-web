import re
p = r'C:\ai game\web\_tools_1123\pack_cards2.py'
t = open(p, encoding='utf-8').read()
a = t.index('# Gemini 표시(✦)는'); b = t.index("LAYOUTS = ")
t = t[:a] + ("# Gemini 표시(✦)는 gem\\unmark.py 로 찾아 주변 색으로 메운다\n"
             "CROP = (0.0, 0.0, 1.0, 1.0)\n"
             "sys.path.insert(0, os.path.join(T, 'gem')); from unmark import unmark\n") + t[b:]
t = t.replace('그림: _tools_1123\\gem', '그림: _tools_1123/gem').replace('\\<lm|ach>\\<id>.png', '/<lm|ach>/<id>.png')
open(p, 'w', encoding='utf-8').write(t)
u = r'C:\ai game\web\_tools_1123\gem\unmark.py'
s = open(u, encoding='utf-8').read().replace('MIN_GAIN = 8 ', 'MIN_GAIN = 3 ')
open(u, 'w', encoding='utf-8').write(s)
print('ok')
