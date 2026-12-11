import os, glob, re
OLD = "if(id==='intel'&&typeof rumorRes==='function')add(`${L[11]} (${fc(300)})`,async()=>{if(!(await pay(300)))return;await rumorRes(c);},{day:1});"
NEW = "if(id==='intel'&&typeof fogHear==='function')add(`${L[11]} (${fc(300)} · 2)`,async()=>{if(p.money<300)return say(T1125.nm);if(!(await useDay()))return;p.money-=300;fogHear(1);fogHear(1);await spend(1,10);},{day:1});"
n = 0
for root in [r'C:\시간여행조선전데모\체험판', r'C:\ai game\web']:
    for f in glob.glob(os.path.join(root, 'game_*.js')) + [os.path.join(root, 'bld1125.js')]:
        if not os.path.exists(f) or 'before' in f: continue
        s = open(f, encoding='utf-8').read()
        if OLD in s: open(f, 'w', encoding='utf-8').write(s.replace(OLD, NEW)); n += 1
    for h in glob.glob(os.path.join(root, 'index*.html')):
        t = open(h, encoding='utf-8').read(); t2 = re.sub(r'(game(?:_[A-Za-z\-]+)?\.js|bld1125\.js)\?v=\w+', r'\1?v=1125i', t)
        if t2 != t: open(h, 'w', encoding='utf-8').write(t2)
print('고침', n)
