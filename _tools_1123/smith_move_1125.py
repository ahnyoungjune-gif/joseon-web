"""대장간·공방 정리 (사용자 1번안): 무기·갑옷 구입 · 풀무질 일 · 병사 무장 을 공방에서 대장간으로 옮긴다.
공방에는 제조·제작 의뢰·제작부대(발명품 일)만 남는다.
언어와 상관없이 단추의 동작(fn 소스)으로 골라내므로 각 언어 파일에 같은 덧붙임을 단다.
- 체험판: game_*.js 18개 끝에 덧붙임 (game_ko.js 는 한국어 안내 글도 고침)
- 웹: 외국어 game_*.js 17개 끝에 덧붙임 + 한국어판은 smith1125.js 새 파일을 index.html 끝에 붙임 + army.js 안내 글
인자 없이 = 미리보기, --go = 적용(백업 .bak_1125_smith)."""
import os, sys, glob, shutil
DEMO = r'C:\시간여행조선전데모\체험판'; WEB = r'C:\ai game\web'
MARK = '/* 1125 대장간 정리 */'
BODY = MARK + """
{const _ba1125=bActions;
 // 대장간으로 옮길 단추: 무기·갑옷 상점, 풀무질 일, 병사 무장 (언어마다 이름이 달라 동작으로 찾는다)
 const toSmith=a=>{const s=String(a&&a.fn);return /shopWin\\(\\s*'smith'\\s*\\)/.test(s)||/eff\\(\\s*'cra'\\s*\\)\\s*\\/\\s*12/.test(s)||/armWin\\s*\\(/.test(s);};
 bActions=function(id,c){
  if(id==='smith'){let moved=[];try{moved=_ba1125('workshop',c).filter(toSmith);}catch(e){}const own=_ba1125('smith',c);return moved.concat(own);}
  const A=_ba1125(id,c);return id==='workshop'?A.filter(a=>!toSmith(a)):A;};}
"""
KO_FIX = [("공방의 「병사 무장」", "대장간의 「병사 무장」"), ("공방에서 무장시킨다", "대장간에서 무장시킨다"), ("openWin('공방 · 병사 무장'", "openWin('대장간 · 병사 무장'")]
go = '--go' in sys.argv
def bak(f):
    if not os.path.exists(f + '.bak_1125_smith'): shutil.copy2(f, f + '.bak_1125_smith')
def patch_append(f, ko=False):
    s = open(f, encoding='utf-8').read()
    if MARK in s: print('already', f); return
    n = 0
    if ko:
        for a, b in KO_FIX: n += s.count(a); s = s.replace(a, b)
    s += '\n;' + BODY
    print('패치' if go else '패치 가능', f, 'ko문구', n)
    if go: bak(f); open(f, 'w', encoding='utf-8').write(s)
for f in sorted(glob.glob(os.path.join(DEMO, 'game_*.js'))):
    patch_append(f, ko=f.endswith('game_ko.js'))
for f in sorted(glob.glob(os.path.join(WEB, 'game_*.js'))):
    if 'before' in f: continue
    patch_append(f)
# 웹 한국어판: 새 파일 + index.html 맨 끝 스크립트 뒤에 붙임
sf = os.path.join(WEB, 'smith1125.js'); idx = os.path.join(WEB, 'index.html')
h = open(idx, encoding='utf-8').read()
if 'smith1125.js' not in h:
    i = h.rfind('</script>') + len('</script>')
    h2 = h[:i] + '\n<script src="smith1125.js"></script>' + h[i:]
    print('웹 index.html 에 smith1125.js 붙임' if go else '웹 index.html 붙일 수 있음')
    if go: bak(idx); open(idx, 'w', encoding='utf-8').write(h2); open(sf, 'w', encoding='utf-8').write(BODY)
for f in [os.path.join(WEB, 'army.js'), os.path.join(WEB, 'game.js')]:
    s = open(f, encoding='utf-8').read(); n = sum(s.count(a) for a, b in KO_FIX)
    if n:
        print('한국어 문구', f, n)
        if go:
            bak(f)
            for a, b in KO_FIX: s = s.replace(a, b)
            open(f, 'w', encoding='utf-8').write(s)
