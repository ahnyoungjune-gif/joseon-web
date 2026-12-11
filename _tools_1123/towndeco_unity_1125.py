# 유니티 마을 화면: 디오라마 산(꼭대기 뒤)·강(강 고을만, 왼쪽 위 뒤) — 웹 townDecoBack 과 같은 자리
import os, shutil
R = r'C:\game project\JoseonArenaUnity\Assets\MallangPort'; BK = r'C:\이전판_보관\towndeco_1125\unity'; os.makedirs(BK, exist_ok=True)
for n in ['deco_mtn.png', 'deco_river.png']:
    shutil.copyfile(os.path.join(r'C:\Users\Administrator\Downloads\_x1125', n), os.path.join(R, 'Resources', 'town', n))
def edit(rel, pairs):
    f = os.path.join(R, 'Scripts', rel); s = open(f, encoding='utf-8-sig').read()
    for a, b in pairs:
        assert s.count(a) == 1, (rel, a[:70]); s = s.replace(a, b)
    dst = os.path.join(BK, os.path.basename(f))
    if not os.path.exists(dst): shutil.copy2(f, dst)
    open(f, 'w', encoding='utf-8-sig').write(s); print('고침', rel)
edit('Town.cs', [
 ('        public static Func<(string date, string city, string info, string money)> ExtHud;',
  '        public static Func<(string date, string city, string info, string money)> ExtHud;\n        /// <summary>11/25 강 고을이면 true (마을 뒤에 디오라마 강을 깐다)</summary>\n        public static Func<bool> ExtRiver;'),
 ('            ground = UIBuild.Node("ground", view).AddComponent<Image>(); ground.raycastTarget = false; Anchor0(ground.rectTransform);',
  '            /* 11/25 마을 뒤 디오라마 산·강 (땅 그림보다 아래층) */\n'
  '            decoM = UIBuild.Node("decoM", view).AddComponent<Image>(); decoM.raycastTarget = false; Anchor0(decoM.rectTransform);\n'
  '            decoR = UIBuild.Node("decoR", view).AddComponent<Image>(); decoR.raycastTarget = false; Anchor0(decoR.rectTransform);\n'
  '            ground = UIBuild.Node("ground", view).AddComponent<Image>(); ground.raycastTarget = false; Anchor0(ground.rectTransform);'),
 ('            hw = (g.rx - g.lx) / (2 * NN) * s; hh = ((g.ly + g.ry) / 2 - g.ty) / NN * s; ox = gx0 + g.tx * s; oy = gy0 + g.ty * s;',
  '            hw = (g.rx - g.lx) / (2 * NN) * s; hh = ((g.ly + g.ry) / 2 - g.ty) / NN * s; ox = gx0 + g.tx * s; oy = gy0 + g.ty * s;\n'
  '            PlaceDeco(NN);'),
 ('        static void Ev(EventTrigger et, EventTriggerType t, Action a)',
  '''        static Image decoM, decoR;
        const float DECO_M_TILES = 5.2f, DECO_M_LIFT = 0.92f, DECO_R_TILES = 4.6f, DECO_R_X = 0.55f, DECO_R_LIFT = 0.78f, DECO_R_ROW = 0.42f;
        /// <summary>11/25 디오라마 산·강 자리 (웹 townDecoBack 과 같은 비율)</summary>
        static void PlaceDeco(float NN)
        {
            if (decoM == null || decoR == null) return;
            var sm = Sp("deco_mtn"); decoM.enabled = sm != null;
            if (sm != null) { decoM.sprite = sm; float w = hw * 2 * DECO_M_TILES, h = w * sm.rect.height / sm.rect.width; var p = P(0.3f - TM, 0.3f - TM); decoM.rectTransform.sizeDelta = new Vector2(w, h); decoM.rectTransform.anchoredPosition = new Vector2(p.x - w / 2, -(p.y - h * DECO_M_LIFT)); }
            bool riv = false; try { riv = ExtRiver != null && ExtRiver(); } catch (Exception) { }
            var sr = riv ? Sp("deco_river") : null; decoR.enabled = sr != null;
            if (sr != null) { decoR.sprite = sr; float w = hw * 2 * DECO_R_TILES, h = w * sr.rect.height / sr.rect.width; var p = P(-0.6f - TM, NN * DECO_R_ROW - TM); decoR.rectTransform.sizeDelta = new Vector2(w, h); decoR.rectTransform.anchoredPosition = new Vector2(p.x - w * DECO_R_X, -(p.y - h * DECO_R_LIFT)); }
        }
        static void Ev(EventTrigger et, EventTriggerType t, Action a)'''),
])
edit(r'JoseonMain\View\JTown.cs', [
 ('Town.ExtHud = Hud;', 'Town.ExtHud = Hud; Town.ExtRiver = () => { var c = City.eco; return c != null && !c.port && RIVER1125.Contains(c.id); };'),
 ('Town.ExtHud = null;', 'Town.ExtHud = null; Town.ExtRiver = null;'),
])
# 강 고을 목록 (웹 B3RIVER 와 같음)
f = os.path.join(R, 'Scripts', r'JoseonMain\View\JTown.cs'); s = open(f, encoding='utf-8-sig').read()
i = s.find('{', s.find('class JTown')) + 1
s = s[:i] + '\n        static readonly System.Collections.Generic.HashSet<string> RIVER1125 = new System.Collections.Generic.HashSet<string> { "hanyang", "pyeongyang", "nanjing", "kaifeng", "luoyang", "uiju", "chungju", "yeoju", "andong", "jinju", "tianjin", "linqing", "huaian", "xuzhou", "yangzhoufu", "osaka", "kyoto" };   // 11/25 웹 B3RIVER\n' + s[i:]
open(f, 'w', encoding='utf-8-sig').write(s); print('강 목록 넣음')
