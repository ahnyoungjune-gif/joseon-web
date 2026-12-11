import os, sys, re
root = r'C:\시간여행조선전데모\체험판'
ids = 'gwana market tavern smith cloth pharmacy dojo academy gamble workshop mansion home hospital school factory station airfield missile snack conv theater intel police clean store camp shipyard myfarm ranch bakery cafe clothworks motorworks carworks truckworks metalworks powderworks arsenal greenhouse langsch zoo hunt port well'.split()
out = open(r'C:\Users\Administrator\Downloads\demo_bld2.txt', 'w', encoding='utf-8')
t = open(os.path.join(root, 'game_ko.js'), encoding='utf-8', errors='ignore').read()
for i in ids:
    ms = [m.start() for m in re.finditer(r"(?<![\w'])" + i + r"\s*:\s*\{", t)][:2]
    out.write('## ' + i + ' ' + str(len(ms)) + '\n')
    for s in ms:
        out.write('   ' + t[s:s + 300].replace('\n', ' ') + '\n')
out.close()
