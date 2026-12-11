# -*- coding: utf-8 -*-
"""1123: 유니티 JAch — 업적 글 18개 언어(W1123) · 도시 카드(정복하면: 동아시아는 고을, 세계는 그 지역을 정복하면) 창. 여러 번 돌려도 같은 결과."""
import os, shutil, sys
sys.stdout.reconfigure(encoding='utf-8')
p = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\View\JAch.cs'
bk = r'C:\ai game\web\_bak_1123b\unity\world1123\JAch.cs'
if not os.path.exists(bk): shutil.copyfile(p, bk)
s = open(p, encoding='utf-8-sig').read()
R = [
 ("public static string Name(A a) => Ko ? a.ko : a.en;", "public static string Name(A a) { var t = W1123.Ach(a.id); return t.HasValue && !string.IsNullOrEmpty(t.Value.n) ? t.Value.n : Ko ? a.ko : a.en; }   // 1123: 18개 언어\n        static string Cond(A a) { var t = W1123.Ach(a.id); return t.HasValue && !string.IsNullOrEmpty(t.Value.c) ? t.Value.c : Ko ? a.cko : a.cen; }\n        static readonly string[] GKEY = { \"n\", \"r\", \"l\", \"h\" };\n        public static string GradeName(string g) => W1123.GradeName(Array.IndexOf(GKEY, g), Ko ? GRADE[g].ko : GRADE[g].en);"),
 ("public static string Cat(A a) => Ko ? a.cat : (catEn.TryGetValue(a.cat, out var e) ? e : a.cat);", "public static string Cat(A a) { var c = W1123.CatName(a.cat); return c != a.cat || Ko ? c : (catEn.TryGetValue(a.cat, out var e) ? e : a.cat); }"),
 ("title = hid ? \"?\" : Name(a), badge = $\"{(Ko ? GRADE[a.grade].ko : GRADE[a.grade].en)} · {GRADE[a.grade].pt}\",", "title = hid ? \"?\" : Name(a), badge = $\"{GradeName(a.grade)} · {GRADE[a.grade].pt}\","),
 ("desc = hid ? (Ko ? \"숨은 카드 — 조건은 얻으면 보인다\" : \"Hidden card — revealed when earned\") : (Ko ? a.cko : a.cen),", "desc = hid ? W1123.Ui(4, \"숨은 카드 — 조건은 얻으면 보인다\") : Cond(a),"),
 ("foot = (has ? $\"{Got[a.id][0]}.{Got[a.id][1]}\" : (Ko ? \"아직 얻지 못한 카드\" : \"Not yet earned\")) + \" · \" + Cat(a),", "foot = (has ? $\"{Got[a.id][0]}.{Got[a.id][1]}\" : W1123.Ui(3, \"아직 얻지 못한 카드\")) + \" · \" + Cat(a),"),
 ("try { Town.Toast((Ko ? \"새 업적 카드! \" : \"New achievement card! \") + Name(a)); } catch (Exception) { }", "try { Town.Toast(W1123.Ui(2, \"새 업적 카드!\") + \" \" + Name(a)); } catch (Exception) { }"),
 ("            Each(\"stat\", a => { int v = int.Parse(a.arg); if (p.st.Any(kv => kv.Key != \"hp\" && kv.Value >= v)) Grant(a); });\n        }",
  "            Each(\"stat\", a => { int v = int.Parse(a.arg); if (p.st.Any(kv => kv.Key != \"hp\" && kv.Value >= v)) Grant(a); });\n            CityCheck();\n        }"),
]
for old, new in R:
    if new.split('\n')[0] in s: continue
    assert old in s, old[:70]; s = s.replace(old, new, 1)
CITY = '''
        /* ---------- 1123 사용자: 도시 카드 (게임에 원래 있는 도시를 정복하면 · 직접 세운 fd_ 고을은 뺀다) ---------- */
        const string CSAVE = "jcity.json";
        static Dictionary<string, int[]> cgot;
        static Dictionary<string, int[]> CGot { get { if (cgot != null) return cgot; var pth = System.IO.Path.Combine(Application.persistentDataPath, CSAVE); try { cgot = File.Exists(pth) ? JsonConvert.DeserializeObject<Dictionary<string, int[]>>(File.ReadAllText(pth)) : null; } catch (Exception) { } return cgot ??= new Dictionary<string, int[]>(); } }
        static void CSaveNow() { try { File.WriteAllText(System.IO.Path.Combine(Application.persistentDataPath, CSAVE), JsonConvert.SerializeObject(cgot)); } catch (Exception e) { Debug.LogWarning("JAch city save: " + e.Message); } }
        public class CityCard { public string id, n, grp, region; public bool east; }
        /// <summary>동아시아 고을(내 땅이 되면) + 세계 도시(그 지역을 세계 원정으로 차지하면 — 유니티 세계 원정은 지역 단위)</summary>
        public static List<CityCard> Cities()
        {
            var L = new List<CityCard>(); var g = G; if (g == null) return L;
            foreach (var kv in g.cities) { if (kv.Key.StartsWith("fd_")) continue; var c = kv.Value; L.Add(new CityCard { id = kv.Key, n = c.name, grp = JLoc.T(NatName(c.nation)), region = JLoc.T(c.prov ?? ""), east = true }); }
            foreach (var w in JMapView.WorldList()) L.Add(new CityCard { id = w.id, n = w.n, grp = w.rg, region = w.rg, east = false });
            return L;
        }
        static string NatName(string n) => n == "joseon" ? "조선" : n == "china" ? "중국" : n == "japan" ? "일본" : n == "jurchen" ? "여진" : n == "mongol" ? "몽골" : n == "ryukyu" ? "류큐" : n == "annam" ? "안남" : n ?? "";
        public static bool CityHas(string id) => CGot.ContainsKey(id);
        public static int CityCount() => CGot.Count;
        public static void CityCheck()
        {
            var g = G; var p = g?.p; if (p == null || JStart.Cheat) return; bool ch = false;
            foreach (var kv in g.cities)
                if (!kv.Key.StartsWith("fd_") && !CGot.ContainsKey(kv.Key) && kv.Value.eco != null && kv.Value.eco.owner == "player") { CGot[kv.Key] = new[] { g.y, g.m }; ch = true; try { Town.Toast(W1123.Ui(9, "새 도시 카드!") + " " + kv.Value.name); } catch (Exception) { } }
            if (p.world != null && p.world.Count > 0)
                foreach (var w in JMapView.WorldList())
                    if (!CGot.ContainsKey(w.id) && w.f <= g.y && p.world.Contains(JMapView.WorldRegionKey(w.id))) { CGot[w.id] = new[] { g.y, g.m }; ch = true; }
            if (ch) CSaveNow();
        }
        public static JCardView.Card CityCardOf(CityCard c)
        {
            bool has = CityHas(c.id); var cd = new JCardView.Card { title = c.n, badge = c.region, desc = c.east ? c.region : c.region, foot = has ? $"{CGot[c.id][0]}.{CGot[c.id][1]}" : W1123.Ui(8, "아직 정복하지 못한 도시"), frame = has ? new Color(0.79f, 0.64f, 0.29f) : new Color(0.61f, 0.48f, 0.3f), dim = !has };
            string mid = c.id == "suwon" ? ((G?.y ?? 1800) < 1796 ? "suwon_new" : "suwon_hw") : c.id;
            if (c.east && Resources.Load<Texture2D>("jmain/citymap_map/" + mid + "_map") != null) { cd.sheetDir = "jmain/citymap_map"; cd.single = mid + "_map"; }
            else { cd.sheetDir = "jmain/citycard"; cd.sheetIdx = W1123.CityIdx(c.id); cd.per = 24; cd.cols = 6; cd.rows = 4; }
            return cd;
        }
'''
if 'CityCheck()\n        {' not in s:
    k = s.index('        public static void Win(string cat = null)')
    s = s[:k] + CITY + s[k:]
WIN = '''
        const int CITY_PAGE = 150;
        /// <summary>개인정보 › 도시 카드: 나라·지역 단추 + 카드 칸(앞 CITY_PAGE 장, 「더 보기」), 누르면 한 장씩</summary>
        public static void CityWin(string grp, int shown = CITY_PAGE)
        {
            JAch.CityCheck(); var all = JAch.Cities(); var b = Town.DlgBody(W1123.Ui(6, "도시 카드"), 820);
            Note(b, W1123.Ui(7, "모은 도시 {0} / {1} — 게임에 있는 도시를 정복하면 얻는다").Replace("{0}", all.Count(c => JAch.CityHas(c.id)).ToString()).Replace("{1}", all.Count.ToString()));
            var groups = all.Select(c => c.grp).Distinct().ToList(); var row = Row(b);
            B(row, W1123.Ui(5, "전체"), () => CityWin(null), grp != null, ACH_CAT_W);
            for (int k = 0; k < groups.Count; k++) { if ((k + 1) % ACH_CAT_PER_ROW == 0) row = Row(b); var gg = groups[k]; B(row, $"{gg} {all.Count(c => c.grp == gg && JAch.CityHas(c.id))}/{all.Count(c => c.grp == gg)}", () => CityWin(gg), grp != gg, ACH_CAT_W); }
            var sel = all.Where(c => grp == null || c.grp == grp).ToList(); var cards = sel.Select(JAch.CityCardOf).ToList(); int n = Math.Min(sel.Count, shown);
            var gr = UIBuild.Grid(b, ACH_COLS, ACH_CELL_W, ACH_CELL_H, ACH_GAP);
            for (int i = 0; i < n; i++)
            {
                var c = sel[i]; bool has = JAch.CityHas(c.id); int ii = i;
                var cell = UIBuild.Node("city", gr); var im = cell.AddComponent<Image>(); im.color = has ? UI.Hex("#ecd59a") : UI.Hex("#d0c8b8");
                var t = UIBuild.Text(cell.transform, $"<b>{c.n}</b>\\n<size=10>{c.region}</size>", 12, Town.WINK, false, TextAlignmentOptions.Center); UIBuild.Fill(t.rectTransform);
                var bt = cell.AddComponent<Button>(); bt.targetGraphic = im; bt.onClick.AddListener(() => JCardView.Show(cards, ii));
            }
            if (n < sel.Count) { var r2 = Row(b); var gg2 = grp; int nn = n; B(r2, $"▼ {n} / {sel.Count}", () => CityWin(gg2, nn + CITY_PAGE), true, 200); }
            Back(b, "me", W1123.Ui(5, "개인정보로") == "전체" ? "개인정보로" : "←");
        }
'''
if 'public static void CityWin(' not in s:
    k = s.rindex('    }\n}')
    s = s[:k] + WIN + s[k:]
s = s.replace('Back(b, "me", W1123.Ui(5, "개인정보로") == "전체" ? "개인정보로" : "←");', 'Back(b, "me", JAch.Ko ? "개인정보로" : "Back");')
open(p, 'w', encoding='utf-8-sig').write(s); print('JAch ok', s.count('CityWin('), s.count('W1123.'))
# JCardView: 한 장짜리 그림(묶음 아님)도
cv = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\View\JCardView.cs'
t = open(cv, encoding='utf-8-sig').read()
if 'public string single' not in t:
    t = t.replace('public int per = PER, cols = COLS, rows = ROWS; }', 'public int per = PER, cols = COLS, rows = ROWS; public string single; }   // single: 묶음이 아닌 한 장 그림(Resources/<sheetDir>/<single>)')
    t = t.replace('            Texture2D tex = !c.cloud && c.sheetIdx >= 0 && c.sheetDir != null ? Sheet(c.sheetDir, c.sheetIdx / c.per) : null;\n            if (tex != null)',
                  '            Texture2D one = !c.cloud && c.single != null ? Sheet1(c.sheetDir + "/" + c.single) : null;\n            Texture2D tex = one == null && !c.cloud && c.sheetIdx >= 0 && c.sheetDir != null ? Sheet(c.sheetDir, c.sheetIdx / c.per) : null;\n            if (one != null) { var o1 = GUI.color; if (c.dim) GUI.color = new Color(0.55f, 0.55f, 0.55f); GUI.DrawTexture(ir, one, ScaleMode.ScaleAndCrop); GUI.color = o1; }\n            else if (tex != null)')
    t = t.replace('        void Step(int d)', '        static Texture2D Sheet1(string k) { if (!sheets.TryGetValue(k, out var t1)) { t1 = Resources.Load<Texture2D>(k); sheets[k] = t1; } return t1; }\n        void Step(int d)')
    open(cv, 'w', encoding='utf-8-sig').write(t)
print('JCardView single', t.count('Sheet1('))
# 메뉴: 개인정보에 「도시 카드」
mp = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\View\JTownMenu.cs'
m = open(mp, encoding='utf-8-sig').read()
if 'CityWin(null)' not in m:
    a = 'null, true, () => AchWin(null));   /* 1123: 업적 카드 233장 */'
    assert a in m
    m = m.replace(a, a + '\n                        Town.Act(b, W1123.Ui(6, "도시 카드"), $"{JAch.CityCount()} / {JAch.Cities().Count}", null, true, () => CityWin(null));   /* 1123: 도시 카드 — 정복하면 */')
    open(mp, 'w', encoding='utf-8-sig').write(m)
print('menu', m.count('CityWin(null)'))
