# 11/26 사용자: 생물은 울음소리부터, 그다음 해설 — lm1124.js (웹 두 곳). 울음소리 끝나고 CALL_GAP_MS 뒤 해설.
import os, shutil
BK = r'C:\이전판_보관\웹코드\1126callfirst'; os.makedirs(BK, exist_ok=True)
A1 = "    me.tm = setTimeout(() => {\n      const N6 = window.NAR6; if (!N6 || !N6.p) return;"
B1 = ("    const startNar = () => {\n      const N6 = window.NAR6; if (!N6 || !N6.p) return;")
A2 = "          if (a.ended) { clearInterval(me.tick); cap.textContent = ''; if (kind === 'sp' && CALLS && CALLS.has(id) && soundOn()) { try { const c = new Audio(`${CALL_DIR}/${id}.mp3`); c.volume = Math.min(1, sfxVol() * 2 * CALL_VOL); me.call = c; c.play().catch(() => { }); } catch (e) { } } return; }"
B2 = "          if (a.ended) { clearInterval(me.tick); cap.textContent = ''; return; }"
A3 = "        }, CAP_TICK_MS);\n      });\n    }, START_DELAY_MS);\n  }"
B3 = ("        }, CAP_TICK_MS);\n      });\n    };\n"
      "    // 11/26: 생물은 울음소리 먼저 → 끝나면 해설\n"
      "    if (kind === 'sp' && CALLS && CALLS.has(id) && soundOn()) {\n"
      "      me.tm = setTimeout(() => { if (cur !== me) return; let go = false; const next = () => { if (go || cur !== me) return; go = true; setTimeout(() => { if (cur === me) startNar(); }, CALL_GAP_MS); };\n"
      "        try { const c = new Audio(`${CALL_DIR}/${id}.mp3`); c.volume = Math.min(1, sfxVol() * 2 * CALL_VOL); me.call = c; c.onended = next; c.onerror = next; c.play().catch(next); setTimeout(next, CALL_MAX_MS); } catch (e) { next(); } }, START_DELAY_MS);\n"
      "    } else me.tm = setTimeout(startNar, START_DELAY_MS);\n  }")
A4 = "const CALL_DIR = 'snd/sp_call'; const CALL_VOL = 0.8;"
B4 = "const CALL_DIR = 'snd/sp_call'; const CALL_VOL = 0.8; const CALL_GAP_MS = 400, CALL_MAX_MS = 8000;   // 1126 울음소리 먼저, 해설은 그 뒤"
for R in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    p = os.path.join(R, 'lm1124.js'); s = open(p, encoding='utf-8', newline='').read(); o = s
    nl = '\r\n' if '\r\n' in s else '\n'
    for a, b in ((A1, B1), (A2, B2), (A3, B3), (A4, B4)):
        a2, b2 = a.replace('\n', nl), b.replace('\n', nl)
        if b2 in s: continue
        if a2 not in s: print('NO MATCH', R, a[:50]); continue
        s = s.replace(a2, b2, 1)
    if s != o: shutil.copy2(p, os.path.join(BK, R.replace(':', '').replace('\\', '_')[-14:] + '_lm1124.js')); open(p, 'w', encoding='utf-8', newline='').write(s); print('ok', R)
