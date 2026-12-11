for p in [r'gem\sp_deploy_1124.py', r'pack_world_1124.py']:
    s = open(p, encoding='utf-8').read()
    s = s.replace('from unmark import unmark', 'from unmark2 import unmark2 as unmark')
    open(p, 'w', encoding='utf-8').write(s); print(p, 'unmark2' in s)
