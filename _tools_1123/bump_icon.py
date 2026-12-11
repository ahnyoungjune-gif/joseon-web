import glob
n = 0
for root in [r'C:\ai game\web', r'C:\game project\조선입지전']:
    for p in glob.glob(root + r'\index*.html'):
        s = open(p, 'rb').read().decode('utf-8'); t = s.replace('src="tech_icons.js"', 'src="tech_icons.js?v=1125"')
        if t != s: open(p, 'wb').write(t.encode('utf-8')); n += 1
    jp = root + r'\tech_icons.js'; s = open(jp, encoding='utf-8').read()
    s2 = s.replace('img/tech_atlas.webp)', 'img/tech_atlas.webp?v=1125)')
    if s2 != s: open(jp, 'w', encoding='utf-8').write(s2)
print('html', n)
