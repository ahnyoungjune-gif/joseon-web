import os, shutil
s = open('lmf_apply_1124.py', encoding='utf-8').read()
s = s.replace('from unmark import unmark', 'from unmark2 import unmark2 as unmark   # 11/24 23:45')
s = s.replace("if os.path.exists(dst) and not os.path.exists(os.path.join(OLD, i + '.png')): shutil.copy2(dst, os.path.join(OLD, i + '.png'))",
              "if os.path.exists(dst): shutil.copy2(dst, os.path.join(OLD2, i + '.png'))")
s = s.replace("os.makedirs(OLD, exist_ok=True)", "os.makedirs(OLD, exist_ok=True); OLD2 = OLD + '_unmark1'; os.makedirs(OLD2, exist_ok=True)")
open('lmf_apply2_1124.py', 'w', encoding='utf-8').write(s); print('OLD2' in s, 'unmark2' in s)
