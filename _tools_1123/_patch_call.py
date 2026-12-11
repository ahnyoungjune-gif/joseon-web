import shutil, os
for p in [r'C:\ai game\web\lm1124.js', r'C:\game project\조선입지전\lm1124.js']:
    b = r'C:\이전판_보관\웹\1125gorani\lm1124_before_call_' + ('a' if 'ai game' in p else 'b') + '.js'
    if not os.path.exists(b): shutil.copy2(p, b)
    s = open(p, encoding='utf-8').read()
    if 'CALL_DIR' in s: print('already', p); continue
    a1 = "const CAP_TICK_MS = 100;"
    s = s.replace(a1, a1 + "\n  // 1125 생물 울음소리: 해설이 끝나면 한 번(snd/sp_call/<id>.mp3, 목록 list.json)\n  const CALL_DIR = 'snd/sp_call'; const CALL_VOL = 0.8;\n  let CALLS = null; fetch(CALL_DIR + '/list.json').then(r => r.ok ? r.json() : []).then(j => { CALLS = new Set(j || []); }).catch(() => { CALLS = new Set(); });", 1)
    a2 = "if (a.ended) { clearInterval(me.tick); cap.textContent = ''; return; }"
    assert s.count(a2) == 1
    s = s.replace(a2, "if (a.ended) { clearInterval(me.tick); cap.textContent = ''; if (kind === 'sp' && CALLS && CALLS.has(id) && soundOn()) { try { const c = new Audio(`${CALL_DIR}/${id}.mp3`); c.volume = Math.min(1, sfxVol() * 2 * CALL_VOL); me.call = c; c.play().catch(() => { }); } catch (e) { } } return; }")
    a3 = "try { if (cur.a) cur.a.pause(); } catch (e) { }"
    assert s.count(a3) == 1
    s = s.replace(a3, a3 + "\n    try { if (cur.call) cur.call.pause(); } catch (e) { }")
    open(p, 'w', encoding='utf-8', newline='').write(s); print('patched', p)
