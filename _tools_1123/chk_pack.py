import glob, os, re
W = r'C:\ai game\web'
for f in glob.glob(os.path.join(W, '*.js')):
    s = open(f, encoding='utf-8', errors='ignore').read()
    for m in re.finditer(r'.{0,200}_pack\.js.{0,200}', s):
        print(os.path.basename(f), '|', m.group(0).replace('\n', ' ')); break
