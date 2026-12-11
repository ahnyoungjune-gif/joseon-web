p = 'pack_cards2.py'; s = open(p, encoding='utf-8').read()
s = s.replace('from unmark import unmark', 'from unmark2 import unmark2 as unmark'); open(p, 'w', encoding='utf-8').write(s); print('unmark2' in s)
