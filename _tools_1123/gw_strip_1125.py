import subprocess, os, shutil, glob, sys
FF = r"C:\Users\Administrator\AppData\Local\KingCut\ffmpeg\ffmpeg.exe"
VD = r"C:\game project\조선입지전\_port\cozy\bld\wood\vid"
DL = r"C:\Users\Administrator\Downloads"
log = r"C:\game project\조선입지전\_port\cozy\bld\gwana_wood_1125.log"
try:
    print(open(log, encoding="utf-8", errors="replace").read()[-600:])
except Exception as e:
    print("log err", e)
for f in sorted(glob.glob(os.path.join(VD, "gwana_v*.mp4"))):
    n = os.path.basename(f)[:-4]
    out = os.path.join(DL, "gw_%s_strip.jpg" % n)
    subprocess.run([FF, "-y", "-loglevel", "error", "-i", f, "-vf",
                    "select='eq(n\\,0)+eq(n\\,27)+eq(n\\,54)+eq(n\\,80)',scale=480:-1,tile=4x1",
                    "-frames:v", "1", out])
    shutil.copy(f, os.path.join(DL, "gwana_wood_%s.mp4" % n[-2:]))
    print(n, os.path.getsize(f), os.path.exists(out))
