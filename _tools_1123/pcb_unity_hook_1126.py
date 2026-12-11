import re
f = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Scripts\Town.cs'
t = open(f, encoding='utf-8-sig').read()
t, n = re.subn(r'if \(PaperBusy\(id\)\) \{ Toast\(("[^"]+")\); return; \}', lambda m: 'if (PaperBusy(id)) { if (!PaperShow(id)) Toast(' + m.group(1) + '); return; }', t)
open(f, 'w', encoding='utf-8-sig', newline='').write(t); print(n)
