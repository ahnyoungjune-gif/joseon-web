# 유니티: 겹치는 건물 정리 (웹·체험판과 같은 결정) — 백업 C:\이전판_보관\bld_1125\unity
import os, shutil, glob
R = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort'
S = os.path.join(R, 'Scripts'); BK = r'C:\이전판_보관\bld_1125\unity'; os.makedirs(BK, exist_ok=True)
def edit(rel, pairs):
    f = os.path.join(S, rel); s = open(f, encoding='utf-8-sig').read()
    for a, b in pairs:
        assert a in s, (rel, a[:60]); s = s.replace(a, b)
    dst = os.path.join(BK, os.path.basename(f))
    if not os.path.exists(dst): shutil.copy2(f, dst)
    open(f, 'w', encoding='utf-8-sig').write(s); print('고침', rel)
edit(r'JoseonMain\Engine\ENG_Town.cs', [
 # 사냥터: 가죽·약재 팔기 뺌 (가죽은 시장 교역 창, 약재는 시장·약방)
 ('add($"가죽·약재 팔기 (사냥꾼 매입){(pn > 0 || hb > 0 ? $" · 가죽 {pn} · 약재 {hb}" : "")}", "win:pelter"); A[A.Count - 1].dis = pn == 0 && hb == 0;',
  '/* 11/25 가죽·약재 팔기는 시장(교역)·약방으로 옮김 */'),
 # 약방: 약재 팔기
 ('case "pharmacy": add("약 구입", "win:med");',
  'case "pharmacy": add("약 구입", "win:med"); { int hb2 = SHOP.Has(p.goods, "약재"); add(hb2 > 0 ? $"약재 팔기 · {hb2}" : "약재 팔기", "win:herbsell"); A[A.Count - 1].dis = hb2 == 0; }   // 11/25'),
 # 시장: 사람들과 대화 뺌 (대화는 주막)
 ('add("사람들과 대화", "talk", true); add("소매치기", "pickpocket", true); addInvest();',
  'add("소매치기", "pickpocket", true); addInvest();   // 11/25 대화는 주막에서'),
 # 자택: 기술 연구 뺌 (서원에서만)
 ('case "home": add("기술 연구 (자택 서재)", "win:research", true); add($"휴식 (무료)", "rest", true);',
  'case "home": add($"휴식 (무료)", "rest", true);   // 11/25 기술 연구는 서원에서만'),
 # 설명
 ('"smith" => "갑옷과 장갑"', '"smith" => "무기·갑옷 · 병사 무장"'),
 ('"workshop" => "발명품 제조 · 장비 · 대량생산"', '"workshop" => "발명품 제조 · 대량생산"'),
])
edit(r'JoseonMain\Engine\ENG_Memo1123.cs', [('if (id == "tavern" || id == "market") A.Add(new BAct { id = "m23:rumor"', 'if (id == "market") A.Add(new BAct { id = "m23:rumor"')])
edit(r'JoseonMain\Engine\ENG_Gov.cs', [('"home" => $"자택에서 연구 기간 -{lv * 4}% · 매달 체력 +{lv * 3}"', '"home" => $"이 고을 연구 기간 -{lv * 4}% · 매달 체력 +{lv * 3}"')])
edit(r'JoseonMain\View\JEvents.cs', [('서원이나 자택에서 기술을 연구한다.', '서원에서 기술을 연구한다.')])
edit(r'JoseonMain\View\JTownWin.cs', [
 ('서원이나 자택에서 기술을 연구하자.', '서원에서 기술을 연구하자.'),
 ('case "med": MedWin(); return;', 'case "med": MedWin(); return;\n                case "herbsell": HerbSellWin(); return;   // 11/25 약방 약재 팔기'),
 ('        /* ---------- 교역 (웹 tradeWin) ---------- */',
  '''        /* 11/25 약방: 약재 팔기 (시장과 같은 값) */
        static void HerbSellWin()
        {
            var p = G.p; var c = City.eco; if (p == null || c == null) return;
            const string HERB = "약재"; string[] lb = { "1", "10", "전부" }; int[] ns = { 1, 10, 999999 };
            var b = Town.DlgBody($"{City.name} · 약재 팔기", 760);
            int have = SHOP.Has(p.goods, HERB); var r = Row(b);
            Cell(r, HERB, 90, 15, WHITE, true); Cell(r, $"팔 {TRADE.sellPrice(p, c, HERB, G.y, G.m):#,0}", 90, 13, AMBER); Cell(r, $"내 짐 {have}", 80, 12, Town.WINK2);
            for (int q = 0; q < 3; q++) { int n = ns[q]; B(r, "팔기 " + lb[q], () => { Hint(TRADE.sell(p, c, HERB, n, G.y, G.m)); Refresh(); }, have > 0, 78); }
            Back(b);
        }

        /* ---------- 교역 (웹 tradeWin) ---------- */'''),
])
# 번역표: 새 한국어 글
T = {'ar': ['أسلحة ودروع · تسليح الجنود', 'اختراعات · إنتاج بالجملة', 'بيع الأعشاب'], 'de': ['Waffen, Rüstung · Truppen ausrüsten', 'Erfindungen · Massenfertigung', 'Kräuter verkaufen'],
 'en': ['Weapons, armor · arm troops', 'Inventions · mass production', 'Sell herbs'], 'es': ['Armas, armaduras · equipar tropas', 'Inventos · producción en masa', 'Vender hierbas'],
 'fr': ['Armes, armures · équiper les troupes', 'Inventions · production en série', 'Vendre des herbes'], 'id': ['Senjata, zirah · persenjatai pasukan', 'Penemuan · produksi massal', 'Jual herbal'],
 'it': ['Armi, armature · armare truppe', 'Invenzioni · produzione in serie', 'Vendi erbe'], 'ja': ['武器・鎧・兵の武装', '発明品の製造・大量生産', '薬材を売る'],
 'pl': ['Broń, zbroje · uzbrajanie wojsk', 'Wynalazki · produkcja masowa', 'Sprzedaj zioła'], 'pt': ['Armas, armaduras · armar tropas', 'Invenções · produção em massa', 'Vender ervas'],
 'ru': ['Оружие, доспехи · вооружение войск', 'Изобретения · массовое производство', 'Продать травы'], 'th': ['อาวุธ ชุดเกราะ · ติดอาวุธทหาร', 'สิ่งประดิษฐ์ · ผลิตจำนวนมาก', 'ขายสมุนไพร'],
 'tr': ['Silah, zırh · asker donatma', 'İcatlar · seri üretim', 'Şifalı ot sat'], 'uk': ['Зброя, обладунки · озброєння війська', 'Винаходи · масове виробництво', 'Продати трави'],
 'vi': ['Vũ khí, giáp · trang bị binh lính', 'Phát minh · sản xuất hàng loạt', 'Bán dược liệu'], 'zh-CN': ['武器·铠甲·武装士兵', '发明制造·批量生产', '出售药材'], 'zh-TW': ['武器·鎧甲·武裝士兵', '發明製造·量產', '出售藥材']}
K = ['무기·갑옷 · 병사 무장', '발명품 제조 · 대량생산', '약재 팔기']
for f in glob.glob(os.path.join(R, 'Resources', 'jmain_i18n', '*.txt')):
    lg = os.path.basename(f)[:-4]
    if lg not in T: continue
    s = open(f, encoding='utf-8-sig').read(); add = [f'{k}\t{v}' for k, v in zip(K, T[lg]) if f'\n{k}\t' not in '\n' + s]
    if add:
        dst = os.path.join(BK, 'i18n_' + os.path.basename(f))
        if not os.path.exists(dst): shutil.copy2(f, dst)
        open(f, 'w', encoding='utf-8-sig').write(s.rstrip('\n') + '\n' + '\n'.join(add) + '\n')
print('번역표 끝')
