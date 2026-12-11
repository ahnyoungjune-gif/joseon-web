// 웹(안드로이드판) 리플레이 3판을 C# 이식 계산으로 다시 돌려 결과·1초 확인값 대조 (12/11 설계2)
using System; using System.IO; using System.Collections.Generic; using System.Linq; using JMain.Eng;
static class P {
  static string Hx(double v) => ((ulong)BitConverter.DoubleToInt64Bits(v)).ToString("x");
  static int Main(string[] a) {
    string dir = a.Length > 0 ? a[0] : @"D:\ai game\web\_tools_labvs1211\unity_cmp"; int bad = 0;
    // 1) 진형 자리 비트 대조
    int sm = 0, sl = 0; foreach (var line in File.ReadAllLines(Path.Combine(dir, "slots_web.txt"))) { var p = line.Split(' '); var r = LV1211.FormSlots(p[0], int.Parse(p[1])); var mine = string.Join(" ", r.Select(q => Hx(q[0]) + "," + Hx(q[1]))); sl++; if (mine != string.Join(" ", p.Skip(2))) { sm++; if (sm <= 3) Console.WriteLine("SLOT DIFF " + p[0] + " " + p[1]); } }
    Console.WriteLine($"slots {sl - sm}/{sl} same");
    // 2) 수학 표본
    int[] md = new int[4]; int ml = 0; foreach (var line in File.ReadAllLines(Path.Combine(dir, "math_web.txt"))) { var p = line.Split(' '); double x = BitConverter.Int64BitsToDouble((long)Convert.ToUInt64(p[0], 16)), y = BitConverter.Int64BitsToDouble((long)Convert.ToUInt64(p[1], 16)); ml++;
      if (Hx(LV1211.Hypot(x, y)) != p[2]) md[0]++; if (Hx(Math.Atan2(y, x)) != p[3]) md[1]++; if (Hx(Math.Cos(x / 25)) != p[4]) md[2]++; if (Hx(Math.Sin(y / 17)) != p[5]) md[3]++; }
    Console.WriteLine($"System.Math {ml}: hypot diff {md[0]} atan2 diff {md[1]} cos diff {md[2]} sin diff {md[3]}");
    for (int va = 0; va < 1; va++) { int[] q = new int[3]; foreach (var line in File.ReadAllLines(Path.Combine(dir, "math_web.txt"))) { var p = line.Split(' '); double x = BitConverter.Int64BitsToDouble((long)Convert.ToUInt64(p[0], 16)), y = BitConverter.Int64BitsToDouble((long)Convert.ToUInt64(p[1], 16));
      if (Hx(LV1211M.Atan2(y, x)) != p[3]) q[0]++; if (Hx(LV1211M.Cos(x / 25)) != p[4]) q[1]++; if (Hx(LV1211M.Sin(y / 17)) != p[5]) q[2]++; }
      Console.WriteLine($"LV1211M(fdlibm): atan2 diff {q[0]} cos diff {q[1]} sin diff {q[2]}"); }
    // 3) 리플레이 3판
    foreach (var f in Directory.GetFiles(dir, "g*.json").Concat(Directory.Exists(Path.Combine(dir, "extra")) ? Directory.GetFiles(Path.Combine(dir, "extra"), "*.json") : new string[0]).OrderBy(z => z)) {
      var o = (Dictionary<string, object>)LV1211Json.Parse(File.ReadAllText(f)); var cfg = LV1211Json.CfgOf(o["cfg"]); var ins = LV1211Json.InputsOf(o["inputs"]);
      var wr = (Dictionary<string, object>)o["result"]; var wm = ((List<object>)o["marks"]).Select(z => (uint)(double)z).ToList();
      var marks = new List<uint>(); var sw = System.Diagnostics.Stopwatch.StartNew(); var S = LV1211.Replay(cfg, ins, marks); sw.Stop(); var r = S.result;
      int first = -1; for (int i = 0; i < Math.Min(marks.Count, wm.Count); i++) if (marks[i] != wm[i]) { first = i + 1; break; }
      var wal = (List<object>)wr["alive"]; bool same = r.hash == (uint)(double)wr["hash"] && r.step == (int)(double)wr["step"];
      if (!same) bad++;
      Console.WriteLine($"{Path.GetFileNameWithoutExtension(f)}\tweb {wr["win"]} {wr["why"]} step {wr["step"]} sec {((double)wr["sec"]):F2} alive {wal[0]}/{wal[1]} hash {wr["hash"]}\tC# {r.win} {r.why} step {r.step} sec {r.sec:F2} alive {r.alive[0]}/{r.alive[1]} hash {r.hash}\t{(same ? "SAME" : "DIFF first-sec " + first)}\t{sw.ElapsedMilliseconds}ms");
    }
    return bad;
  }
}
