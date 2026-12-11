# 11/26 Gemini 한도 동안 피그마 그림 기능으로 받은 그림 내려받기: fig_q_1126.txt 의 "<이름> <url>" 줄 → harvest\wl\<이름>.png (옛것은 _old_ 로)
import os, time, urllib.request
H = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(H, 'harvest', 'wl')
Q = os.path.join(H, 'fig_q_1126.txt'); DONE = os.path.join(H, 'fig_done_1126.txt')
done = set(open(DONE, encoding='utf-8').read().split()) if os.path.exists(DONE) else set()
for ln in open(Q, encoding='utf-8'):
    p = ln.split()
    if len(p) != 2 or p[1] in done: continue
    name, url = p; dst = os.path.join(W, name + '.png')
    import subprocess   # urllib 은 작은 오류 쪽만 받음 → curl 로
    tmp = dst + '.part'; subprocess.run(['curl.exe', '-f', '-L', '-s', '-o', tmp, url], timeout=180)
    b = open(tmp, 'rb').read() if os.path.exists(tmp) else b''
    if os.path.exists(tmp): os.remove(tmp)
    if len(b) < 10000: print('small', name); continue
    if os.path.exists(dst): os.replace(dst, os.path.join(W, f'_old_{name}_{int(time.time())}.png'))
    open(dst, 'wb').write(b); open(DONE, 'a', encoding='utf-8').write(url + '\n'); print('ok', name, len(b))
