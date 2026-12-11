# 유니티: 박물학자·생물학자·축산학자·농학자·생리학자 생물 발견 보너스(웹 ProfSp1126 과 같음). JSpecies1124.cs(범위)·JExplore1124.cs(연구점)
import os, shutil
V = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\View'
BK = r'C:\이전판_보관\유니티\1126profsp'; os.makedirs(BK, exist_ok=True)
E = {
 'JSpecies1124.cs': [
  ("        public static List<string> Check(Player p, double lat, double lon, int y, int m, string city, List<string> news)",
   "        /// <summary>1126 직업별 생물 발견 보너스 (보상 배율, 발견 범위 배율) — 웹 ProfSp1126 과 같음</summary>\n"
   "        public static (double rew, double range) ProfMul(Player p, string kind)\n"
   "        {\n"
   "            string pf = p?.prof; if (pf == \"natural\") return (2.5, 2.0); if (pf == \"bio\") return (2.0, 1.5);\n"
   "            if (pf == \"animal\" && kind == \"a\") return (1.5, 1.3); if (pf == \"agri\" && kind == \"p\") return (1.5, 1.3); if (pf == \"physio\") return (1.3, 1.0);\n"
   "            return (1.0, 1.0);\n"
   "        }\n"
   "        public static List<string> Check(Player p, double lat, double lon, int y, int m, string city, List<string> news)"),
  ("                if (d > x.r) continue;", "                if (d > x.r * ProfMul(p, x.k).range) continue;   // 1126 박물학자 등 범위 보너스")],
 'JExplore1124.cs': [
  ("AddResearchMB(p, it.sc * SELF_RES_MUL * SP_MB_MUL, news)", "AddResearchMB(p, it.sc * SELF_RES_MUL * SP_MB_MUL * SPECIES.ProfMul(p, SPECIES.L.Find(v => v.id == it.sid)?.k).rew, news)"),
  ("AddResearchMB(p, it.sc * NAT_RES_MUL * SP_MB_MUL, news)", "AddResearchMB(p, it.sc * NAT_RES_MUL * SP_MB_MUL * SPECIES.ProfMul(p, SPECIES.L.Find(v => v.id == it.sid)?.k).rew, news)")],
}
for fn, reps in E.items():
    p = os.path.join(V, fn); s = open(p, encoding='utf-8-sig', newline='').read(); o = s; nl = '\r\n' if '\r\n' in s else '\n'
    for a, b in reps:
        a2, b2 = a.replace('\n', nl), b.replace('\n', nl)
        if b2 in s: continue
        if a2 not in s: print('NO MATCH', fn, a[:60]); continue
        s = s.replace(a2, b2, 1)
    if s != o: shutil.copy2(p, os.path.join(BK, fn)); open(p, 'w', encoding='utf-8-sig', newline='').write(s); print('ok', fn)
