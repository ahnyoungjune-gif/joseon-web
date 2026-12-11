# 1123 메모: 먼 곳 값 목록 고치기 + memo1123.js 를 모든 index*.html 에 붙이기
import re, glob, os, sys
ROOTS = [r'C:\ai game\web', r'C:\ai game\web\체험판_18개언어_1120', r'C:\game project\조선입지전', r'C:\시간여행조선전데모\체험판']
PAT = re.compile(r"(\[(?:'[a-z]+',?)*'(?:america|africa|russia)'(?:,?'[a-z]+')*\])\.includes\(c\.rg\)")
REP = r"\1.includes(window.M23P?M23P(c.rg):c.rg)"
TAG = '<script src="memo1123.js?v=1123"></script>'
for root in ROOTS:
    if not os.path.isdir(root):
        print('없음', root); continue
    for f in glob.glob(os.path.join(root, '*.js')):
        if os.path.basename(f) == 'memo1123.js': continue
        s = open(f, encoding='utf8').read()
        n = len(PAT.findall(s))
        if n:
            open(f, 'w', encoding='utf8', newline='').write(PAT.sub(REP, s)); print('far', f, n)
    for f in glob.glob(os.path.join(root, 'index*.html')):
        if 'before' in os.path.basename(f): continue
        s = open(f, encoding='utf8').read()
        if 'memo1123.js' in s: continue
        i = s.rfind('</script>')
        if i < 0: print('script 없음', f); continue
        i += len('</script>')
        s = s[:i] + '\n' + TAG + s[i:]
        open(f, 'w', encoding='utf8', newline='').write(s); print('tag', f)
