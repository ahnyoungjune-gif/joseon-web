# 유니티: 대장간(농기구 주문·무기 벼리기) · 포목점(옷 맞추기·비단 짜기 일) — 웹 1125 건물 특별 행동과 같은 값
import os, shutil, glob
R = r'C:\game project\JoseonArenaUnity\Assets\MallangPort'; S = os.path.join(R, 'Scripts', 'JoseonMain', 'Engine')
BK = r'C:\이전판_보관\bldacts_1125\unity'; os.makedirs(BK, exist_ok=True)
def edit(f, pairs):
    s = open(f, encoding='utf-8-sig').read()
    for a, b in pairs:
        assert s.count(a) == 1, (os.path.basename(f), a[:70]); s = s.replace(a, b)
    dst = os.path.join(BK, os.path.basename(f))
    if not os.path.exists(dst): shutil.copy2(f, dst)
    open(f, 'w', encoding='utf-8-sig').write(s); print('고침', os.path.basename(f))
edit(os.path.join(S, 'ENG.cs'), [('        public double money = 100;\n', '        public double money = 100;\n        public int tailor1125;   // 11/25 포목점 옷 맞추기 횟수 (최대 TOWN.TAILOR_MAX)\n')]) if '\r\n' not in open(os.path.join(S, 'ENG.cs'), encoding='utf-8-sig').read() else \
edit(os.path.join(S, 'ENG.cs'), [('        public double money = 100;\r\n', '        public double money = 100;\r\n        public int tailor1125;   // 11/25 포목점 옷 맞추기 횟수 (최대 TOWN.TAILOR_MAX)\r\n')])
T = os.path.join(S, 'ENG_Town.cs'); nl = '\r\n' if '\r\n' in open(T, encoding='utf-8-sig').read() else '\n'
edit(T, [
 ('        public const int TAVERN_REST_COST = 5;',
  '        public const int TAVERN_REST_COST = 5;' + nl +
  '        // 11/25 건물 특별 행동 (웹 bActions 1125 와 같은 값)' + nl +
  '        public const int FARMTOOL_COST = 400, FARMTOOL_AGRI = 3, FORGE_COST = 30, TAILOR_COST = 300, TAILOR_MAX = 5;' + nl +
  '        public const double AGRI_MAX = 100;'),
 ('            new WorkDef { id = "bellows", b = "smith"',
  '            new WorkDef { id = "silk", b = "cloth", l = "비단 짜기 일", name = "비단 짜기", stat = "cra", pay = p => 6 + ENG.eff(p, "cra") / 15.0, mult = p => hasProf(p, "parttime") ? 1.5 : 1 },   // 11/25' + nl +
  '            new WorkDef { id = "bellows", b = "smith"'),
 ('case "smith": add("무기·갑옷 구입", "win:shop_smith"); add("풀무질 일", "bellows", true); add("병사 무장", "win:arm"); addInvest(); break;',
  'case "smith": add("무기·갑옷 구입", "win:shop_smith"); add("풀무질 일", "bellows", true); add("병사 무장", "win:arm"); add($"농기구 주문 ({FARMTOOL_COST}냥 · 농업 +{FARMTOOL_AGRI})", "farmtool"); A[A.Count - 1].dis = p.money < FARMTOOL_COST; add($"무기 벼리기 ({FORGE_COST}냥)", "forge", true); addInvest(); break;'),
 ('case "cloth": add("의복 · 장신구 구입", "win:shop_cloth"); addInvest(); break;',
  'case "cloth": add("의복 · 장신구 구입", "win:shop_cloth"); add($"옷 맞추기 ({TAILOR_COST}냥 · 매력 +1 · {p.tailor1125}/{TAILOR_MAX})", "tailor"); A[A.Count - 1].dis = p.tailor1125 >= TAILOR_MAX || p.money < TAILOR_COST; add("비단 짜기 일", "silk", true); addInvest(); break;'),
 ('                case "pickpocket": return RET.steal(p, 40, 10, 60, "소매치기", news);',
  '                case "farmtool":' + nl +
  '                    {   // 11/25 대장간 농기구 주문: 이 고을 농업 +' + nl +
  '                        if (p.money < FARMTOOL_COST) { r.says.Add("돈이 모자란다."); return r; }' + nl +
  '                        p.money -= FARMTOOL_COST; if (here != null) here.agri = Math.Min(AGRI_MAX, here.agri + FARMTOOL_AGRI);' + nl +
  '                        news?.Add($"농기구 주문 · 농업 +{FARMTOOL_AGRI}"); return r;' + nl +
  '                    }' + nl +
  '                case "forge":' + nl +
  '                    {   // 11/25 대장간 무기 벼리기: 무력 수련' + nl +
  '                        if (p.money < FORGE_COST) { r.says.Add("돈이 모자란다."); return r; }' + nl +
  '                        if (!useDay(p, DAY_STA, r)) return r;' + nl +
  '                        p.money -= FORGE_COST; grow(p, "str", 1, news, "무기 벼리기"); spend(p, r); return r;' + nl +
  '                    }' + nl +
  '                case "tailor":' + nl +
  '                    {   // 11/25 포목점 옷 맞추기: 매력 +1 (최대 TAILOR_MAX 번)' + nl +
  '                        if (p.tailor1125 >= TAILOR_MAX) { r.says.Add("더 맞출 옷이 없다."); return r; }' + nl +
  '                        if (p.money < TAILOR_COST) { r.says.Add("돈이 모자란다."); return r; }' + nl +
  '                        p.money -= TAILOR_COST; p.tailor1125++;' + nl +
  '                        if (p.st != null) p.st["cha"] = Math.Min(100, (p.st.TryGetValue("cha", out var cv) ? cv : 0) + 1);' + nl +
  '                        news?.Add("옷 맞추기 · 매력 +1"); return r;' + nl +
  '                    }' + nl +
  '                case "pickpocket": return RET.steal(p, 40, 10, 60, "소매치기", news);'),
])
# 번역표 (고정 글만)
TR = {'en': ['Silk weaving work', 'Not enough money.', 'No better clothes to make.'], 'ja': ['絹織りの仕事', 'お金が足りない。', 'これ以上仕立てる服はない。'],
 'zh-CN': ['织绸活计', '钱不够。', '没有更好的衣服可做了。'], 'zh-TW': ['織綢活計', '錢不夠。', '沒有更好的衣服可做了。'], 'de': ['Seidenweberei', 'Nicht genug Geld.', 'Keine bessere Kleidung mehr.'],
 'fr': ['Tissage de soie', 'Pas assez d’argent.', 'Plus de meilleurs vêtements à faire.'], 'es': ['Trabajo de tejer seda', 'No hay suficiente dinero.', 'No hay mejor ropa que hacer.'],
 'it': ['Tessitura della seta', 'Soldi insufficienti.', 'Nessun abito migliore da fare.'], 'pt': ['Trabalho de tecer seda', 'Dinheiro insuficiente.', 'Não há roupa melhor a fazer.'],
 'ru': ['Ткать шёлк', 'Не хватает денег.', 'Лучше одежды уже не сшить.'], 'uk': ['Ткати шовк', 'Бракує грошей.', 'Кращого одягу вже не пошити.'],
 'pl': ['Tkanie jedwabiu', 'Za mało pieniędzy.', 'Nie da się uszyć lepszego stroju.'], 'tr': ['İpek dokuma işi', 'Para yetmiyor.', 'Daha iyi giysi dikilemez.'],
 'vi': ['Việc dệt lụa', 'Không đủ tiền.', 'Không còn áo nào tốt hơn để may.'], 'th': ['งานทอไหม', 'เงินไม่พอ', 'ไม่มีชุดที่ดีกว่านี้ให้ตัดแล้ว'],
 'id': ['Kerja tenun sutra', 'Uang tidak cukup.', 'Tak ada pakaian lebih baik lagi.'], 'ar': ['عمل نسج الحرير', 'المال لا يكفي.', 'لا ثياب أفضل لتفصيلها.']}
K = ['비단 짜기 일', '돈이 모자란다.', '더 맞출 옷이 없다.']
for f in glob.glob(os.path.join(R, 'Resources', 'jmain_i18n', '*.txt')):
    lg = os.path.basename(f)[:-4]
    if lg not in TR: continue
    s = open(f, encoding='utf-8-sig').read(); add = [f'{k}\t{v}' for k, v in zip(K, TR[lg]) if f'\n{k}\t' not in '\n' + s]
    if add: open(f, 'w', encoding='utf-8-sig').write(s.rstrip('\n') + '\n' + '\n'.join(add) + '\n')
print('번역표 끝')
