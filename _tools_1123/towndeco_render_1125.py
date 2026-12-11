import re, os, shutil
f = r'C:\ai game\web\render.js'
s = open(f, encoding='utf-8').read()
a = "const gc=[['#8fae5a'"; h = "if(typeof townDecoBack==='function')townDecoBack(g,P,N,hw,hh,sc,city);/*1125*/"
if h not in s:
    assert s.count(a) == 1; open(f, 'w', encoding='utf-8').write(s.replace(a, h + a)); print('render ok')
i = r'C:\ai game\web\index.html'; t = open(i, encoding='utf-8').read()
t2 = re.sub(r'src="render\.js(\?v=\w+)?"', 'src="render.js?v=1125d"', t); t2 = re.sub(r'src="memo1123\.js(\?v=\w+)?"', 'src="memo1123.js?v=1125d"', t2)
if t2 != t: open(i, 'w', encoding='utf-8').write(t2); print('index ok')
