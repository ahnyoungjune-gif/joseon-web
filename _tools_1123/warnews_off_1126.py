# 11/26 08:11 사용자: 「지도 탐색 중에 누가 어딜 공격했다는 소식 띄우지 말고 한 달 보고에서 하기로 했잖아 — 탐색에 방해돼, 지금 없애」
# navy.js: flushNews 때마다 띄우던 「전쟁 소식」(mapNews 카메라 이동·상자)을 끄고, 남의 나라 싸움 소식은 그날 바로 안 띄우고 한 달 보고에만 넣는다.
# (내 고을·내 부대가 걸린 소식은 그대로 바로 알림). 웹 두 곳, 옛것 보관.
import os, shutil
A = "{const _fn=flushNews;flushNews=async function(){try{await mapNews();}catch(e){console.error(e);MNEWS.on=false;}return _fn.apply(this,arguments);};}"
B = ("/* 1126 사용자: 지도 탐색 중 전쟁 소식(mapNews) 끔 — 남의 싸움은 한 달 보고(recordReport)에만 */"
     "{const _fn=flushNews;const WAR=/공격|침공|쳐들어|함락|점령|빼앗|쳐부|격퇴|물리쳤|침입|약탈|노략/;"
     "flushNews=async function(){try{if(G&&G.news&&G.news.length){const mine=Object.values(G.cities||{}).filter(c=>c.owner==='player').map(c=>c.name);"
     "const hold=[];G.news=G.news.filter(l=>{if(typeof l!=='string'||!WAR.test(l))return true;if(/우리|나의|내 |주인공/.test(l)||mine.some(n=>n&&l.includes(n)))return true;hold.push(l);return false;});"
     "if(hold.length&&typeof recordReport==='function')recordReport(hold);}}catch(e){console.error(e);}return _fn.apply(this,arguments);};}")
for R in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    f = os.path.join(R, 'navy.js'); s = open(f, encoding='utf-8').read()
    if B in s: print('already', R); continue
    if A not in s: print('NO ANCHOR', R); continue
    bk = os.path.join(r'C:\이전판_보관\웹코드\1126warnews', os.path.basename(R)); os.makedirs(bk, exist_ok=True); shutil.copy2(f, os.path.join(bk, 'navy.js'))
    open(f, 'w', encoding='utf-8', newline='').write(s.replace(A, B, 1)); print('patched', R)
