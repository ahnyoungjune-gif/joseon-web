# -*- coding: utf-8 -*-
# 11/24 다음 회차 보너스 — 유니티 (웹 ach1123.js applyStart 와 같은 규칙)
import glob, os, shutil, sys, json
sys.stdout.reconfigure(encoding='utf-8')
R = r'C:\game project\JoseonArenaUnity\Assets'
BAK = r'C:\ai game\web\_bak_1123b\master_bonus\unity'; os.makedirs(BAK, exist_ok=True)
def f(name): return glob.glob(R + r'\**\%s' % name, recursive=True)[0]
def rep(p, a, b):
    t = open(p, encoding='utf-8-sig').read()
    if b in t: print('이미', os.path.basename(p)); return
    assert t.count(a) == 1, (p, a[:60], t.count(a))
    shutil.copy2(p, os.path.join(BAK, os.path.basename(p)))
    open(p, 'w', encoding='utf-8-sig').write(t.replace(a, b)); print('ok', os.path.basename(p))

rep(f('ENG.cs'), 'public int achStart = -1;', 'public int achStart = -1; public bool achBonus;   // 11/24 다음 회차 보너스를 받았는지')
rep(f('JAch.cs'), '        public static int Bonus() => Math.Min(BONUS_MAX, Score() / BONUS_PER);',
'''        public static int Bonus() => Math.Min(BONUS_MAX, Score() / BONUS_PER);
        // 11/24 사용자: 직업마다 클리어할 이유 — 새로 시작할 때 점수 보너스(모든 능력 +Bonus) + 달인 카드(한 장마다 돈 +200, 그 직업으로 다시 시작하면 모든 능력 +5 · 돈 +1000)
        const int MASTER_ST = 5, MASTER_MONEY = 1000, MASTER_EACH = 200;
        public static void ApplyStart(Player p)
        {
            if (p == null || p.achBonus) return; p.achBonus = true;
            var ms = L.Where(a => a.kind == "profEnd" && Has(a.id)).Select(a => a.arg).ToList(); bool mine = ms.Contains(p.prof);
            int st = Bonus() + (mine ? MASTER_ST : 0), money = ms.Count * MASTER_EACH + (mine ? MASTER_MONEY : 0);
            if (st != 0) { foreach (var k in p.st.Keys.ToList()) p.st[k] += st; if (p.st.TryGetValue("hp", out var hp)) p.sta = (int)hp; }
            p.money += money;
            if (st != 0 || money != 0)
            {
                string msg = JLoc.T("다음 회차 보너스") + " — " + JLoc.F("모든 능력 +{0} · 돈 +{1}냥", st, money);
                if (mine) { var j = L.FirstOrDefault(a => a.kind == "profEnd" && a.arg == p.prof); if (j != null) msg += " · " + JLoc.F("{0} 달인 카드 — 다시 도전 보너스", Name(j).Replace(" 달인", "").Replace(": Master", "")); }
                try { Town.Toast(msg); } catch (Exception) { }
            }
        }''')
rep(f('JTown.cs'), 'static void Intro() { Town.Locked = true; JIntroFilm.Play(ok => IntroAfter(ok)); }',
    'static void Intro() { Town.Locked = true; try { JAch.ApplyStart(G.p); } catch (Exception) { } JIntroFilm.Play(ok => IntroAfter(ok)); }   // 11/24 다음 회차 보너스')

# 18개 언어 사전 (웹 BN 표와 같은 말)
KO = ['다음 회차 보너스', '모든 능력 +{0} · 돈 +{1}냥', '{0} 달인 카드 — 다시 도전 보너스']
src = open(r'C:\ai game\web\_tools_1123\ach\add_master_bonus.py', encoding='utf-8').read()
import re
BN = {}
for m in re.finditer(r"^\s+'?([\w-]+)'?: \[('.*')\],?$", src, re.M):
    BN[m.group(1)] = re.findall(r"'((?:[^'\\]|\\.)*)'", m.group(2))
d = os.path.join(R, r'MallangPort\Resources\jmain_i18n')
for fn in os.listdir(d):
    if not fn.endswith('.txt'): continue
    lang = fn[:-4]
    if lang not in BN: print('skip', fn); continue
    p = os.path.join(d, fn); t = open(p, encoding='utf-8').read()
    have = set(l.split('\t', 1)[0] for l in t.split('\n'))
    add = [KO[i] + '\t' + BN[lang][i] for i in range(3) if KO[i] not in have]
    if add:
        if not t.endswith('\n'): t += '\n'
        open(p, 'w', encoding='utf-8').write(t + '\n'.join(add) + '\n')
    print(fn, len(add))
