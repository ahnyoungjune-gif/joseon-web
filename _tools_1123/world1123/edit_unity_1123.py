# -*- coding: utf-8 -*-
"""1123: 유니티에 세계 도시 1,157곳·명소 1,066장·도시 카드·카드 18개 언어 붙이기 (여러 번 돌려도 같은 결과). 원본: C:\\ai game\\web\\_bak_1123b\\unity\\world1123\\"""
import os, re, shutil, sys, glob
sys.stdout.reconfigure(encoding='utf-8')
S = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain'
RES = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\jmain'
BK = r'C:\ai game\web\_bak_1123b\unity\world1123'; os.makedirs(BK, exist_ok=True)
def ed(rel, pairs):
    p = os.path.join(S, rel); raw = open(p, 'rb').read(); bom = raw.startswith(b'\xef\xbb\xbf'); s = raw.decode('utf-8-sig')
    b = os.path.join(BK, os.path.basename(p))
    if not os.path.exists(b): open(b, 'wb').write(raw)
    n = 0
    for old, new, mark in pairs:
        if mark in s: continue
        assert old in s, (rel, old[:80]); s = s.replace(old, new, 1); n += 1
    open(p, 'wb').write((b'\xef\xbb\xbf' if bom else b'') + s.encode('utf-8')); print(rel, 'edits', n)
# ---- JMapView: 새 세계 도시 넣기 · 작은 도시는 가까이 볼 때만 · 바깥에서 쓸 목록 ----
ed(r'View\JMapView.cs', [
 ("public string[] g, dm; public int f; }", "public string[] g, dm; public int f; public bool sm; }", "public int f; public bool sm; }"),
 ("""                else if (f[0] == "C" && f.Length >= 11) WC.Add(""", """                else if (f[0] == "C" && f.Length >= 11) WC.Add(""", "__never__"),
])
p = os.path.join(S, r'View\JMapView.cs'); s = open(p, encoding='utf-8-sig').read()
if 'W1123.Cities' not in s:
    i = s.index('static void WLoad()'); j = s.index('/* ---------- 1123', i)   # WLoad 끝 = 다음 1123 머리 앞의 마지막 "        }"
    k = s.rindex('        }', i, j)
    add = '''            // 1123 사용자: 세계 도시 1,000곳+ — 주인 연표·물산은 가까운 원래 도시를 따름 (Resources/jmain/world1123.txt), 이름은 고른 언어로
            var byId = new Dictionary<string, WCity>(); foreach (var c0 in WC) byId[c0.id] = c0;
            foreach (var nc in W1123.Cities)
            {
                if (byId.ContainsKey(nc.id) || !byId.TryGetValue(nc.oSrc, out var os)) continue; byId.TryGetValue(nc.gSrc, out var gs); gs = gs ?? os;
                var c1 = new WCity { id = nc.id, n = W1123.CityName(nc.id) ?? nc.id, x = (float)((nc.lon + 180) * WWW / 360), y = (float)((80 - nc.lat) * WWH / (80 + 58.5640646055102)), pop = nc.pop, port = nc.port, rg = nc.rg, o = os.o, g = gs.g, dm = gs.dm, f = nc.f, sm = true };
                WC.Add(c1); byId[c1.id] = c1;
            }
'''
    s = s[:k] + add + s[k:]
s = s.replace("                    if (c.f > G.y) continue;   // 1123 메모 11: 세운 해 전에는 안 보임",
              "                    if (c.f > G.y) continue;   // 1123 메모 11: 세운 해 전에는 안 보임\n                    if (c.sm && wz < WFit() * SM_ZOOM_1123 && WOwner(c) != \"player\") continue;   // 1123: 작은 새 도시는 가까이 볼 때만") if 'SM_ZOOM_1123 &&' not in s else s
if 'const float SM_ZOOM_1123' not in s:
    s = s.replace('static void WLoad()', 'const float SM_ZOOM_1123 = 1.6f;   // 맞춤 배율의 이만큼 넘게 가까이 볼 때 작은 새 도시를 그린다\n        /// <summary>1123 도시 카드용: 세계 도시 목록 (id, 이름, 지역 이름, 세운 해)</summary>\n        public static List<(string id, string n, string rg, int f)> WorldList() { WLoad(); var L = new List<(string, string, string, int)>(); foreach (var c in WC) L.Add((c.id, c.n, WRG.TryGetValue(c.rg, out var r) ? r : c.rg, c.f)); return L; }\n        public static string WorldRegionKey(string id) { WLoad(); var c = WC.Find(x => x.id == id); return c?.rg; }\n        static void WLoad()', 1)
s = s.replace("if (wz > WFit() * 1.25f || c.pop >= 60) {", "if ((wz > WFit() * 1.25f && (!c.sm || wz > WFit() * SM_ZOOM_1123)) || c.pop >= 60) {") if '!c.sm || wz' not in s else s
open(p, 'w', encoding='utf-8-sig').write(s); print('JMapView ok', s.count('W1123.Cities'), s.count('SM_ZOOM_1123'))
# ---- JCardView: 묶음 모양(칸 수)을 카드마다 ----
ed(r'View\JCardView.cs', [
 ("public Color frame = new Color(0.54f, 0.35f, 0.06f); public bool cloud, dim; }", "public Color frame = new Color(0.54f, 0.35f, 0.06f); public bool cloud, dim; public int per = PER, cols = COLS, rows = ROWS; }", "public int per = PER, cols = COLS"),
 ("Sheet(c.sheetDir, c.sheetIdx / PER) : null;", "Sheet(c.sheetDir, c.sheetIdx / c.per) : null;", "c.sheetIdx / c.per"),
 ("int cell = c.sheetIdx % PER, col = cell % COLS, row = cell / COLS;", "int cell = c.sheetIdx % c.per, col = cell % c.cols, row = cell / c.cols;", "cell % c.cols"),
 ("new Rect(col / (float)COLS, 1f - (row + 1) / (float)ROWS, 1f / COLS, 1f / ROWS)", "new Rect(col / (float)c.cols, 1f - (row + 1) / (float)c.rows, 1f / c.cols, 1f / c.rows)", "(float)c.cols"),
])
# ---- LANDMARK: 새 명소 982곳 · 이름·설명 18개 언어 · 그림(그린 것 → 지도 조각) ----
ed(r'View\JTownMemo1123.cs', [
 ("public static List<LM> L { get { if (list == null) { var ta = Resources.Load<TextAsset>(RES); list = ta != null ? JsonConvert.DeserializeObject<List<LM>>(ta.text) : new List<LM>(); } return list; } }",
  "public static List<LM> L { get { if (list == null) { var ta = Resources.Load<TextAsset>(RES); list = ta != null ? JsonConvert.DeserializeObject<List<LM>>(ta.text) : new List<LM>(); PAINTED_N = list.Count;\n            foreach (var a in JMain.View.W1123.Landmarks) if (!list.Exists(x => x.id == a.id)) list.Add(new LM { id = a.id, n = a.id, lat = a.lat, lon = a.lon, y = a.y }); } return list; } }   // 1123: 세계유산 982곳 더 (W1123)\n        static int PAINTED_N = 84;   // 그린 그림(jmain/lmcard) 이 있는 앞쪽 명소 수",
  "W1123.Landmarks"),
 ("            var a = (x.n ?? \"\").Split('|'); string lg = JLoc.Lang ?? \"ko\";", "            var t18 = JMain.View.W1123.Lm(x.id); if (t18.HasValue && !string.IsNullOrEmpty(t18.Value.n)) return t18.Value.n;   // 1123: 18개 언어\n            var a = (x.n ?? \"\").Split('|'); string lg = JLoc.Lang ?? \"ko\";", "W1123.Lm(x.id); if (t18"),
 ("var x = L[i]; bool got = p?.m23lm != null && p.m23lm.Contains(x.id); var d = Desc(x.id);",
  "var x = L[i]; bool got = p?.m23lm != null && p.m23lm.Contains(x.id); var d = Desc(x.id); var t18 = JMain.View.W1123.Lm(x.id); if (t18.HasValue && !string.IsNullOrEmpty(t18.Value.d)) d = new[] { t18.Value.d, t18.Value.d };\n                bool painted = i < PAINTED_N && Resources.Load<Texture2D>(SHEET_DIR + \"/sheet_0\") != null; int mi = JMain.View.W1123.LmIdx(x.id);",
  "bool painted = i < PAINTED_N"),
 ("foot = $\"{i + 1} / {L.Count}\", sheetDir = SHEET_DIR, sheetIdx = i, cloud = !got, frame = new Color(0.54f, 0.35f, 0.06f) });",
  "foot = $\"{i + 1} / {L.Count}\", sheetDir = painted ? SHEET_DIR : MAP_DIR, sheetIdx = painted ? i : mi, cloud = !got, frame = new Color(0.54f, 0.35f, 0.06f), per = painted ? 12 : 24, cols = painted ? 4 : 6, rows = painted ? 3 : 4 });",
  "MAP_DIR : "),
 ('const string DESC_RES = "jmain/lm_desc", SHEET_DIR = "jmain/lmcard";', 'const string DESC_RES = "jmain/lm_desc", SHEET_DIR = "jmain/lmcard", MAP_DIR = "jmain/lmmap";   // 그린 그림 · 위에서 내려다본 지도 조각(24장씩 6×4)', 'MAP_DIR = "jmain/lmmap"'),
])
# ---- 도시정보 위에서 내려다본 지도(웹 img/citymap/*_map.jpg)를 유니티 카드로 ----
dst = os.path.join(RES, 'citymap_map'); os.makedirs(dst, exist_ok=True); n = 0
for f in glob.glob(r'C:\ai game\web\img\citymap\*_map.jpg'):
    t = os.path.join(dst, os.path.basename(f))
    if not os.path.exists(t): shutil.copyfile(f, t); n += 1
print('citymap_map copied', n)
