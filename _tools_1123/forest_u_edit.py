import glob, sys, os, shutil
sys.stdout.reconfigure(encoding='utf-8')
root = r"C:\game project\JoseonArenaUnity\Assets"
bak = r"C:\ai game\web\_bak_1123b\unity\forest1123"
os.makedirs(bak, exist_ok=True)

def patch(name, reps):
    f = glob.glob(root + r"\**\%s" % name, recursive=True)[0]
    t = open(f, encoding='utf-8-sig').read()
    shutil.copy2(f, os.path.join(bak, name))
    for a, b in reps:
        assert t.count(a) == 1, (name, a[:60], t.count(a))
        t = t.replace(a, b)
    open(f, 'w', encoding='utf-8-sig').write(t)
    print('ok', name)

patch('ENG_Shop.cs', [(
    "        public double order = -1;",
    "        public double m23forest = -1;   // 11/23 숲 (0~100%, -1 = 아직 안 정함) — FOREST1123\n        public double order = -1;")])

patch('ENG_Town.cs', [
    ("        static void spend(Player p, ActResult r, int days = 1, int sta = DAY_STA)",
     "        internal static void spend(Player p, ActResult r, int days = 1, int sta = DAY_STA)"),
    ('                        add("사냥", "hunt", true);\n',
     '                        add("사냥", "hunt", true);\n'
     '                        { var pl = FOREST1123.PlantLabel(p, eco, y); if (pl != null) add(pl, FOREST1123.PLANT_ID, true); }   // 11/23 나무꾼 나무 심기\n'),
    ("                int pay = (int)COL.JsRound(w.pay(p) * w.mult(p) * (0.85 + ENG.Rand() * 0.3)); p.money += pay;\n",
     "                int pay = (int)COL.JsRound(w.pay(p) * w.mult(p) * (0.85 + ENG.Rand() * 0.3)); p.money += pay;\n"
     "                if (w.id == \"wood\") FOREST1123.Cut(p, here);   // 11/23 나무하면 숲이 준다\n"),
    ('                case "hunt": return SHOP.hunt(p, news, here);',
     '                case "hunt": { int m0 = p.money; var g0 = new Dictionary<string, int>(p.goods); var hr = SHOP.hunt(p, news, here); FOREST1123.AfterHunt(p, here, m0, g0, news); return hr; }   // 11/23 숲 배율\n'
     '                case FOREST1123.PLANT_ID: return FOREST1123.Plant(p, news, here);'),
    ('int n = ENG.R(1, 3) * (hasProf(p, "taoist") ? 2 : 1);',
     'int n = FOREST1123.HerbMul(here, ENG.R(1, 3) * (hasProf(p, "taoist") ? 2 : 1));'),
])
