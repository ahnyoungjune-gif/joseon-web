# -*- coding: utf-8 -*-
"""Wan 영상(vid/<id>.mp4) + 권일 문장 음성(aud/<번호>.mp3) + 자막 → out/<id>.mp4 (1280x720, 24fps)
python3 assemble.py <작업폴더> [id,id,...]"""
import json, os, subprocess, sys, re
R = sys.argv[1]; only = sys.argv[2].split(",") if len(sys.argv) > 2 else None
S = json.load(open(os.path.join(R, "scripts.json"), encoding="utf-8"))
IDX = json.load(open(os.path.join(R, "index.json"), encoding="utf-8"))
AUD = sorted([f for f in os.listdir(os.path.join(R, "aud")) if f.lower().endswith(".mp3")], key=lambda f: int(re.match(r"audio_(\d+)_", f).group(1)) if re.match(r"audio_(\d+)_", f) else 9999)
os.makedirs(os.path.join(R, "out"), exist_ok=True); os.makedirs(os.path.join(R, "tmp"), exist_ok=True)
def dur(f): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode().strip())
def wrap(t, n=24):
    if len(t) <= n: return t
    w = t.split(" "); a = ""; best = None
    for i in range(1, len(w)):
        l = " ".join(w[:i]); r = " ".join(w[i:]); d = abs(len(l) - len(r))
        if best is None or d < best[0]: best = (d, l, r)
    return best[1] + "\\N" + best[2]
def ts(t): h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f"{h}:{m:02d}:{s:05.2f}"
GAP, HEAD, TAIL = 0.35, 0.4, 0.9
for k, lines in S.items():
    if only and k not in only: continue
    v = os.path.join(R, "vid", k + ".mp4")
    if not os.path.exists(v): print("no video", k); continue
    nums = [i for i, (kk, j) in enumerate(IDX) if kk == k]
    files = [os.path.join(R, "aud", AUD[i]) for i in nums]
    if len(files) != len(lines) or not all(os.path.exists(f) for f in files): print("no audio", k); continue
    ds = [dur(f) for f in files]; T = HEAD + sum(ds) + GAP * (len(ds) - 1) + TAIL
    # 자막
    ass = os.path.join(R, "tmp", k + ".ass")
    ev = []; t = HEAD
    for line, d in zip(lines, ds): ev.append(f"Dialogue: 0,{ts(t)},{ts(t + d + GAP * 0.6)},S,,0,0,0,,{wrap(line)}"); t += d + GAP
    open(ass, "w", encoding="utf-8").write("[Script Info]\nScriptType: v4.00+\nPlayResX: 1280\nPlayResY: 720\n\n[V4+ Styles]\n"
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
        "Style: S,Noto Sans CJK KR,34,&H00FFFFFF,&H00FFFFFF,&H90000000,&H90000000,1,0,0,0,100,100,0,0,3,10,0,2,40,40,26,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n" + "\n".join(ev) + "\n")
    # 소리: 앞 쉼 + 문장들(사이 쉼) + 끝 쉼
    parts = []; fc = []
    for i, f in enumerate(files): parts += ["-i", f]
    n = len(files); chain = ""
    for i in range(n): chain += f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,apad=pad_dur={GAP if i < n - 1 else TAIL}[a{i}];"
    chain += "".join(f"[a{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1,adelay={int(HEAD*1000)}|{int(HEAD*1000)}[aout]"
    wav = os.path.join(R, "tmp", k + ".m4a")
    subprocess.run(["ffmpeg", "-y", "-v", "error"] + parts + ["-filter_complex", chain, "-map", "[aout]", "-c:a", "aac", "-b:a", "160k", wav], check=True)
    # 그림: 앞으로 + 뒤로 이어 붙여 늘리고 길이에 맞춰 늘림
    vd = dur(v); f = T / (vd * 2)
    vf = (f"[0:v]split[x][y];[y]reverse[r];[x][r]concat=n=2:v=1:a=0,setpts={f:.4f}*PTS,fps=24,"
          f"scale=1280:720:flags=lanczos,eq=saturation=1.05,ass='{ass}'[v]")
    out = os.path.join(R, "out", k + ".mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", v, "-i", wav, "-filter_complex", vf, "-map", "[v]", "-map", "1:a", "-t", f"{T:.2f}",
                    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-profile:v", "high", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", out], check=True)
    print("ok", k, round(T, 1))
