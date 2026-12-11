import re
s = open(r'C:\ai game\web\data.js', encoding='utf-8').read()
i = s.find('PROFS = ['); j = s.find('];', i)
for m in re.finditer(r"\{id:'(\w+)',n:'([^']+)',g:'([^']+)'[^\n]*?fields:\[([^\]]*)\][^\n]*?d:'([^']*)'", s[i:j]):
    print(m.group(3), '|', m.group(2), '|', m.group(1), '|', m.group(4), '|', m.group(5)[:50])
