# 설계7 12/08: 난이도 값 넣기(웹 원본 상수만 바꿈). 값은 아래 V 표 하나. 실행: python tune_apply.py  → 그 뒤 node tune_sim.js
import io, re, os
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
V = {
  'mok': 'R: 50, sway: 20', 'cheol': 'R: 48, sway: 20',
  'musket': "[{ d: 30, R: 72, sway: 18, tw: 330 }, { d: 60, R: 50, sway: 22, tw: 220 }, { d: 100, R: 33, sway: 26, tw: 140 }]",
  'pheasant_R': 62, 'deer_R': 48, 'hare_R': 50, 'fox_R': 54, 'crane_R': 64, 'hunt_sway': 15,
  'gisa_zh': 40, 'polo': "need: 6, zh: 30", 'forge': "heatBase: 0.78, dent: 0.06", 'forge_win': "[0.045, 0.1, 0.24]",
  'pharm_win': "[0.045, 0.1, 0.22]", 'pharm_zone': "[0.6, 0.695]",
  'gichang_ms': 420, 'hg_zone': 0.16,
  'life_mash': 48, 'life_bar': 0.17, 'life_react': 480, 'wh_react': 420,
}
def sub(path, pat, rep, count=1):
    p = os.path.join(W, path); s = io.open(p, encoding='utf-8').read()
    s2, n = re.subn(pat, rep, s, count=count)
    if n != count: raise SystemExit(f'{path}: {pat} → {n}')
    io.open(p, 'w', encoding='utf-8', newline='').write(s2)
sub('mgscene1208.js', r"mok:   \{ R: \d+, sway: \d+", "mok:   { " + V['mok'])
sub('mgscene1208.js', r"cheol: \{ R: \d+, sway: \d+", "cheol: { " + V['cheol'])
sub('mgscene1208.js', r"const MUSKET = \[.*?\];", "const MUSKET = " + V['musket'] + ";")
for b in ('pheasant', 'deer', 'hare', 'fox', 'crane'):
    sub('mgscene1208.js', r"(%s:\s+\{ img: '[a-z_]+', w: \d+, R: )\d+" % b, r"\g<1>%d" % V[b + '_R'])
sub('mgscene1208.js', r"R: \(\) => b\.R, sway: \d+,", "R: () => b.R, sway: %d," % V['hunt_sway'])
sub('mgscene1208.js', r"gisa: \{ xs: 780, fly: 0\.32, zh: \d+", "gisa: { xs: 780, fly: 0.32, zh: %d" % V['gisa_zh'])
sub('mgscene1208.js', r"polo: \{ need: \d+, zh: \d+", "polo: { " + V['polo'])
sub('mgscene1208.js', r"heatBase: [\d.]+, dent: [\d.]+", V['forge'])
sub('mgscene1208.js', r"(forge: \{ n: 6, beat: 0\.8, lead: 1\.0, coolPad: 0\.6, win: )\[[\d., ]+\]", r"\g<1>" + V['forge_win'])
sub('mgscene1208.js', r"(pharm: \{ n: 4, beat: 0\.85, lead: 0\.9, win: )\[[\d., ]+\]", r"\g<1>" + V['pharm_win'])
sub('mgscene1208.js', r"(boil: 5, zone: )\[[\d., ]+\]", r"\g<1>" + V['pharm_zone'])
sub('minigame1207.js', r"(gichang: \{ kind: 'react', name: 'ev_gichang', rounds: 3, windowMs: )\d+", r"\g<1>%d" % V['gichang_ms'])
sub('minigame1207.js', r"const HG_ZONE = [\d.]+;", "const HG_ZONE = %s;" % V['hg_zone'])
sub('life1207.js', r"(mash:  \{ seconds: 5, target: )\d+", r"\g<1>%d" % V['life_mash'])
sub('life1207.js', r"(bar:   \{ rounds: 2, speed: 0\.9, zoneW: )[\d.]+", r"\g<1>%s" % V['life_bar'])
sub('life1207.js', r"(react: \{ rounds: 2, windowMs: )\d+", r"\g<1>%d" % V['life_react'])
sub('wildhunt1207.js', r"(react: \{ rounds: 2, windowMs: )\d+", r"\g<1>%d" % V['wh_react'])
print('applied')
