# -*- coding: utf-8 -*-
"""11/26 사용자: 「권일 목소리로 더빙된거 다 바꿔」 — 체험판의 언어별 묶음 더빙(snd/vo · evdub · techdub/<언어>.mp3+json, 권일·강태공)을
웹판 snd/nar6/<언어> 의 6번(노인) 소리로 다시 묶는다. 파일 수는 그대로(같은 이름 덮어쓰기). 주모·행인 대사(jumo·jumo_intro·thief)는 옛 소리 그대로.
기술 자막(c)은 nar6 index.json 의 t.c 를 씀. 옛 묶음은 C:\\이전판_보관\\소리\\1126demo 로."""
import os, json, shutil, subprocess
FF = r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
FP = FF.replace('ffmpeg.exe', 'ffprobe.exe')
DEMO = r'C:\시간여행조선전데모\체험판\snd'; N6 = r'C:\ai game\web\snd\nar6'
BK = r'C:\이전판_보관\소리\1126demo'; TMP = r'C:\ai game\web\_tools_1123\demo_nar6_tmp'
os.makedirs(BK, exist_ok=True); os.makedirs(TMP, exist_ok=True)
LEAD, TAIL = 0.4, 0.6
PFX = {'vo': 'vo_', 'evdub': 'ev_', 'techdub': 't_'}
def dur(f): return float(subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
def abr(f):
    r = subprocess.run([FP, '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=bit_rate,sample_rate', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip().split(',')
    return int(r[1]), int(r[0])   # (bit_rate, sample_rate) — csv 순서는 sample_rate,bit_rate
for kind in ('vo', 'evdub', 'techdub'):
    d = os.path.join(DEMO, kind)
    if not os.path.isdir(d): continue
    for jf in sorted(f for f in os.listdir(d) if f.endswith('.json')):
        lang = jf[:-5]; mp = os.path.join(d, lang + '.mp3')
        if not os.path.exists(mp): continue
        idx_f = os.path.join(N6, lang, 'index.json')
        if not os.path.exists(idx_f): print('no nar6', lang); continue
        idx = json.load(open(idx_f, encoding='utf-8'))
        J = json.load(open(os.path.join(d, jf), encoding='utf-8'))
        ob = os.path.join(BK, kind + '_' + lang + '.mp3')   # 비트레이트는 옛 묶음 기준
        sr = J.get('sr') or abr(ob if os.path.exists(ob) else mp)[1]
        segs = []; newt = {}; t = 0.0; changed = 0
        for k, v in J['t'].items():
            src = os.path.join(N6, lang, PFX[kind] + k + '.mp3')
            seg = os.path.join(TMP, f'{kind}_{lang}_{k}.wav')
            if os.path.exists(src) and k not in ('jumo', 'jumo_intro', 'thief'):
                subprocess.run([FF, '-loglevel', 'error', '-y', '-i', src, '-ar', str(sr), '-ac', '1', seg]); changed += 1
                cap = None
                if kind == 'techdub':
                    ti = idx.get('t', {}).get(k)
                    cap = ti.get('c') if isinstance(ti, dict) else None
            else:   # 옛 소리 그대로 잘라 씀
                subprocess.run([FF, '-loglevel', 'error', '-y', '-ss', str(v['o']), '-t', str(v['d']), '-i', mp, '-ar', str(sr), '-ac', '1', seg]); cap = v.get('c')
            sd = dur(seg); lead = 0.0 if kind == 'techdub' else LEAD
            o = t + lead; segs.append((seg, o)); e = {'o': round(o, 4), 'd': round(sd, 4)}
            if cap is not None: e['c'] = cap
            newt[k] = e; t = o + sd + (0.5 if kind == 'techdub' else TAIL)
        br = abr(ob if os.path.exists(ob) else mp)[0]
        # 이어 붙이기: 각 조각을 제 시작 자리에
        lst = os.path.join(TMP, f'{kind}_{lang}.txt'); pieces = []; cur = 0.0
        for n, (seg, o) in enumerate(segs):
            gap = o - cur
            if gap > 0.001:
                g = os.path.join(TMP, f'gap_{sr}_{int(gap*1000)}.wav')
                if not os.path.exists(g): subprocess.run([FF, '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', f'anullsrc=r={sr}:cl=mono', '-t', f'{gap:.3f}', g])
                pieces.append(g)
            pieces.append(seg); cur = o + dur(seg)
        open(lst, 'w', encoding='utf-8').write(''.join(f"file '{p}'\n" for p in pieces))
        out = os.path.join(TMP, f'{kind}_{lang}.mp3')
        subprocess.run([FF, '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-ar', str(sr), '-ac', '1', '-b:a', f'{max(32, br // 1000)}k', '-c:a', 'libmp3lame', out])
        if not os.path.exists(out) or dur(out) < 1: print('FAIL', kind, lang); continue
        for f in (mp, os.path.join(d, jf)):
            b = os.path.join(BK, kind + '_' + os.path.basename(f))
            if not os.path.exists(b): shutil.copy2(f, b)
        shutil.copy2(out, mp)
        J['t'] = newt; J['sr'] = sr if 'sr' in J else J.get('sr')
        if J.get('sr') is None: J.pop('sr', None)
        json.dump(J, open(os.path.join(d, jf), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(kind, lang, 'changed', changed, '/', len(newt), round(dur(mp), 1), 's', flush=True)
print('demo nar6 done')
