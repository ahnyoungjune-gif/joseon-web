import json, re, glob, os
here = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(here, 'src_ko_en.json'), encoding='utf-8')); bad = 0
for f in sorted(glob.glob(os.path.join(here, 'i18n_tr', '*.json'))):
    t = json.load(open(f, encoding='utf-8')); l = os.path.basename(f)[:-5]
    for k, v in d.items():
        x = t.get(k)
        if not x: print('빈', l, k); bad += 1; continue
        if set(re.findall(r'\{\w+\}', v['ko'])) != set(re.findall(r'\{\w+\}', x)): print('칸', l, k); bad += 1
        if re.search(r'[()（）]', x) or re.search('[\U0001F300-\U0001FAFF]', x): print('괄호', l, k); bad += 1
        if k.startswith('jn_') and x.count('|') != 7: print('개수', l, k); bad += 1
print('언어', len(glob.glob(os.path.join(here, 'i18n_tr', '*.json'))), '문제', bad)
