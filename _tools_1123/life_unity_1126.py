# -*- coding: utf-8 -*-
# 1126 직업 일대기 유니티 이식: 새 파일 2개 + 기존 파일 연결 (백업: C:\이전판_보관\life1126)
import os, shutil, time
B = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain' + '\\'
DL = r'C:\Users\Administrator\Downloads' + '\\'
BK = r'C:\이전판_보관\life1126\unity_' + time.strftime('%H%M%S') + '\\'
os.makedirs(BK, exist_ok=True)
shutil.copy2(DL + 'ENG_Life1126.cs', B + r'Engine\ENG_Life1126.cs')
shutil.copy2(DL + 'JSubLife1126.cs', B + r'View\JSubLife1126.cs')
M = '/*1126life*/'
def patch(rel, old, new, cnt=1):
    f = B + rel; s = open(f, encoding='utf-8-sig').read()
    if M in s and new.split(M)[0].strip() and new.replace(old, '') in s:
        print('skip', rel); return
    assert s.count(old) == cnt, (rel, s.count(old), old[:60])
    shutil.copy2(f, BK + os.path.basename(f))
    s = s.replace(old, new)
    open(f, 'w', encoding='utf-8-sig', newline='').write(s); print('ok', rel)
# Player 상태
patch(r'Engine\ENG.cs', 'public int pevNext = -1; public Dictionary<string, int> pevH = new Dictionary<string, int>();',
      'public int pevNext = -1; public Dictionary<string, int> pevH = new Dictionary<string, int>(); ' + M + ' public int lifeS, lifeNext = -1, lifeForce, lifeWait; public string lifeProf, lifeR, lifeTitle; public bool lifeDone, lifeAlone;')
# 새 직업 넣기
patch(r'Engine\ENG_Nation.cs', 'M23JOB.init();   // 1123 메모 8: 직업 설명', 'M23JOB.init();   // 1123 메모 8: 직업 설명\n            LIFE1126.init(); ' + M)
# 날마다 타이머
patch(r'Game\JShell.cs', '            PEV.daily(p);\n', '            PEV.daily(p);\n            LIFE1126.daily(p); ' + M + '\n')
# 건물 일
patch(r'Engine\ENG_Town.cs', '   // 4-17 navy.js PACTS\n', '   // 4-17 navy.js PACTS\n            { int li = 0; foreach (var d in LIFE1126.acts(p, id, NIGHT)) A.Insert(li++, d); } ' + M + '\n')
patch(r'View\JSub.cs', 'if (SlumAct(a) || CampAct(a) || PactAct(a)) return;', 'if (SlumAct(a) || CampAct(a) || PactAct(a) || LifeAct(a)) return; ' + M)
patch(r'View\JSubCrime.cs', 'else if (e == "pev") I.ProfEvent(done); else done();', 'else if (e == "pev") I.ProfEvent(done); else if (e == "life") I.LifeStep(done); ' + M + ' else done();')
# 캐릭터 만들기: 회차·시대
patch(r'View\JStart.cs', 'UNLOCK_AT["explorer"] = 2; UNLOCK_AT["cartog"] = 2;', 'UNLOCK_AT["explorer"] = 2; UNLOCK_AT["cartog"] = 2; foreach (var kv in LIFE1126.REF) if (UNLOCK_AT.TryGetValue(kv.Value, out var rn)) UNLOCK_AT[kv.Key] = rn; ' + M)
patch(r'View\JStart.cs', '                    if (lkRow) Box(new Rect(cx, y, bw, bh), CHIP, 1, CHIPB);\n',
      '                    if (lkRow) Box(new Rect(cx, y, bw, bh), CHIP, 1, CHIPB);\n                    else if (!LIFE1126.eraOk(p.id, era) && !Cheat) { Box(new Rect(cx, y, bw, bh), CHIP, 1, CHIPB); GUI.Label(new Rect(cx + 8, y + 4, bw, bh), p.n, S(13, new Color(0.55f, 0.52f, 0.48f))); } ' + M + '\n')
patch(r'View\JStart.cs', '            var rows = ENG.D.PROFS.GroupBy(', '            if (!LIFE1126.eraOk(cc.prof, era) && !Cheat) { cc.SetProf("none"); TechSync(); } ' + M + '\n            var rows = ENG.D.PROFS.GroupBy(')
