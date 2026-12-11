import shutil, os
p = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\View\JCardView.cs'
b = r'C:\이전판_보관\유니티\1125call'; os.makedirs(b, exist_ok=True); shutil.copy2(p, os.path.join(b, 'JCardView.cs'))
s = open(p, encoding='utf-8-sig').read()
if 'CALL1125' in s: print('already'); raise SystemExit
pairs = [
 ("AudioSource ambSrc; const float AMB_VOL = 0.35f, AMB_FADE = 0.6f; float ambTarget;",
  "AudioSource ambSrc; const float AMB_VOL = 0.35f, AMB_FADE = 0.6f; float ambTarget;\n        AudioSource callSrc; bool callDone; const float CALL_VOL = 0.8f, CALL_AFTER = 0.5f;   // CALL1125: 생물 울음소리(해설 끝난 뒤 한 번, Resources/sp_call/<id>)"),
 ("shownAt = Time.unscaledTime; narStarted = false;", "shownAt = Time.unscaledTime; narStarted = false; callDone = false;"),
 ("if (ambSrc != null) { ambSrc.Stop(); ambSrc.clip = null; } ambTarget = 0;",
  "if (ambSrc != null) { ambSrc.Stop(); ambSrc.clip = null; } ambTarget = 0;\n            if (callSrc != null) { callSrc.Stop(); callSrc.clip = null; }"),
 ("            if (shownKey == null || narStarted || Time.unscaledTime - shownAt < NAR_DELAY) return;",
  "            if (shownKey != null && narStarted && !callDone && shownKey.StartsWith(\"sp:\") && Time.unscaledTime - shownAt > NAR_DELAY + CALL_AFTER && !MallangPort.Nar6.Playing)\n            {\n                callDone = true; var cc = Resources.Load<AudioClip>(\"sp_call/\" + shownKey.Substring(3));\n                if (cc != null) { if (callSrc == null) { callSrc = gameObject.AddComponent<AudioSource>(); callSrc.playOnAwake = false; callSrc.spatialBlend = 0; } callSrc.clip = cc; callSrc.volume = CALL_VOL; callSrc.Play(); }\n            }\n            if (shownKey == null || narStarted || Time.unscaledTime - shownAt < NAR_DELAY) return;"),
]
for a, c in pairs:
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, c)
open(p, 'w', encoding='utf-8-sig', newline='').write(s); print('patched')
