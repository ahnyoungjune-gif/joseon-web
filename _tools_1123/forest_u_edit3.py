import glob, sys
sys.stdout.reconfigure(encoding='utf-8')
root = r"C:\game project\JoseonArenaUnity\Assets"
def rep(name, pairs, enc):
    f = glob.glob(root + r"\**\%s" % name, recursive=True)[0]
    t = open(f, encoding=enc).read()
    for a, b in pairs:
        assert t.count(a) == 1, (name, a); t = t.replace(a, b)
    open(f, 'w', encoding=enc).write(t); print('ok', name)
rep('ENG_Forest1123.cs', [
    ('int money0, Dictionary', 'double money0, Dictionary'),
    ('int gain = p.money - money0;', 'double gain = p.money - money0;'),
], 'utf-8')
rep('ENG_Town.cs', [('{ int m0 = p.money;', '{ double m0 = p.money;')], 'utf-8-sig')
