# quest1209.src.js + i18n.json -> web/quest1209.js
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
web = os.path.dirname(here)
T = json.load(open(os.path.join(here, 'i18n.json'), encoding='utf-8'))
src = open(os.path.join(here, 'quest1209.src.js'), encoding='utf-8').read()
assert '/*I18N*/null' in src
out = src.replace('/*I18N*/null', json.dumps(T, ensure_ascii=False, separators=(',', ':')))
open(os.path.join(web, 'quest1209.js'), 'w', encoding='utf-8', newline='\n').write(out)
print('ok', len(out))
