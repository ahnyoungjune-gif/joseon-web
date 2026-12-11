# 유니티 JCardView: 생물은 울음소리 먼저, 끝나면 해설(사용자 11/26)
import os, shutil
P = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\View\JCardView.cs'
BK = r'C:\이전판_보관\유니티\1126callfirst'; os.makedirs(BK, exist_ok=True)
s = open(P, encoding='utf-8-sig', newline='').read(); o = s
A1 = "AudioSource callSrc; bool callDone; const float CALL_VOL = 0.8f, CALL_AFTER = 0.5f;"
B1 = "AudioSource callSrc; bool callDone; float callEnd; const float CALL_VOL = 0.8f, CALL_AFTER = 0.5f, CALL_GAP = 0.4f;   // 1126 울음소리 먼저 → CALL_GAP 뒤 해설"
A2 = ('            if (shownKey != null && narStarted && !callDone && shownKey.StartsWith("sp:") && Time.unscaledTime - shownAt > NAR_DELAY + CALL_AFTER && !MallangPort.Nar6.Playing)\n'
      '            {\n'
      '                callDone = true; var cc = Resources.Load<AudioClip>("sp_call/" + shownKey.Substring(3));\n'
      '                if (cc != null) { if (callSrc == null) { callSrc = gameObject.AddComponent<AudioSource>(); callSrc.playOnAwake = false; callSrc.spatialBlend = 0; } callSrc.clip = cc; callSrc.volume = CALL_VOL; callSrc.Play(); }\n'
      '            }\n'
      '            if (shownKey == null || narStarted || Time.unscaledTime - shownAt < NAR_DELAY) return;')
B2 = ('            if (shownKey != null && !callDone && shownKey.StartsWith("sp:") && Time.unscaledTime - shownAt > NAR_DELAY)\n'
      '            {\n'
      '                callDone = true; callEnd = 0; var cc = Resources.Load<AudioClip>("sp_call/" + shownKey.Substring(3));\n'
      '                if (cc != null) { if (callSrc == null) { callSrc = gameObject.AddComponent<AudioSource>(); callSrc.playOnAwake = false; callSrc.spatialBlend = 0; } callSrc.clip = cc; callSrc.volume = CALL_VOL; callSrc.Play(); callEnd = Time.unscaledTime + cc.length + CALL_GAP; }\n'
      '            }\n'
      '            if (shownKey == null || narStarted || Time.unscaledTime - shownAt < NAR_DELAY) return;\n'
      '            if (shownKey.StartsWith("sp:") && (!callDone || Time.unscaledTime < callEnd)) return;   // 1126 울음소리 끝난 뒤 해설')
nl = '\r\n' if '\r\n' in s else '\n'
for a, b in ((A1, B1), (A2, B2)):
    a2, b2 = a.replace('\n', nl), b.replace('\n', nl)
    if b2 in s: continue
    if a2 not in s: print('NO MATCH', a[:60]); continue
    s = s.replace(a2, b2, 1)
if s != o: shutil.copy2(P, os.path.join(BK, 'JCardView.cs')); open(P, 'w', encoding='utf-8-sig', newline='').write(s); print('patched')
