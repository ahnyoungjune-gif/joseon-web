"""겹치는 건물 정리 (11/25 사용자 결정)
- 기술 연구: 서원에서만 (자택 연구 뺌)
- 사냥터: 가죽·약재 팔기 뺌 → 시장에서 가죽·약재 팔기, 약방에서 약재 팔기
- 시장: 사람들과 대화 뺌 (대화는 주막) / 특산물 소문은 시장만 (memo1123.js)
- 나루: 조선소가 있는 고을이면 승선 뺌 (조선소에서) / 조선소: 해상이동 뺌 (나루에서)
- 설명: 대장간·공방·철도역
웹 한국어판은 smith1125.js 를 bld1125.js 로 바꾸고 memo1123.js 앞에 둔다(그 뒤 파일이 단추 동작을 감싸서 알아볼 수 없게 되므로).
인자 없이=미리보기, --go=적용. 백업은 C:\\이전판_보관\\bld_1125 (체험판 폴더에 백업 안 남김)."""
import os, sys, glob, shutil, re, json
DEMO = r'C:\시간여행조선전데모\체험판'; WEB = r'C:\ai game\web'; BK = r'C:\이전판_보관\bld_1125'
go = '--go' in sys.argv
MARK = '/* 1125 겹치는 건물 정리 */'
T = {
 'ko': ['약재 팔기', '가죽·약재 팔기', '무기·갑옷 · 병사 무장', '발명품 제조 · 대량생산', '기차 · 먼 고을로'],
 'en': ['Sell herbs', 'Sell hides & herbs', 'Weapons, armor · arm troops', 'Inventions · mass production', 'Trains · distant towns'],
 'ja': ['薬材を売る', '毛皮・薬材を売る', '武器・鎧・兵の武装', '発明品の製造・大量生産', '汽車・遠くの町へ'],
 'zh-CN': ['出售药材', '出售皮毛·药材', '武器·铠甲·武装士兵', '发明制造·批量生产', '火车·前往远方城镇'],
 'zh-TW': ['出售藥材', '出售皮毛·藥材', '武器·鎧甲·武裝士兵', '發明製造·量產', '火車·前往遠方城鎮'],
 'de': ['Kräuter verkaufen', 'Felle & Kräuter verkaufen', 'Waffen, Rüstung · Truppen ausrüsten', 'Erfindungen · Massenfertigung', 'Züge · ferne Städte'],
 'fr': ['Vendre des herbes', 'Vendre peaux et herbes', 'Armes, armures · équiper les troupes', 'Inventions · production en série', 'Trains · villes lointaines'],
 'es': ['Vender hierbas', 'Vender pieles y hierbas', 'Armas, armaduras · equipar tropas', 'Inventos · producción en masa', 'Trenes · pueblos lejanos'],
 'it': ['Vendi erbe', 'Vendi pelli ed erbe', 'Armi, armature · armare truppe', 'Invenzioni · produzione in serie', 'Treni · città lontane'],
 'pt': ['Vender ervas', 'Vender peles e ervas', 'Armas, armaduras · armar tropas', 'Invenções · produção em massa', 'Trens · cidades distantes'],
 'ru': ['Продать травы', 'Продать шкуры и травы', 'Оружие, доспехи · вооружение войск', 'Изобретения · массовое производство', 'Поезда · дальние города'],
 'uk': ['Продати трави', 'Продати шкури й трави', 'Зброя, обладунки · озброєння війська', 'Винаходи · масове виробництво', 'Потяги · далекі міста'],
 'pl': ['Sprzedaj zioła', 'Sprzedaj skóry i zioła', 'Broń, zbroje · uzbrajanie wojsk', 'Wynalazki · produkcja masowa', 'Pociągi · odległe miasta'],
 'tr': ['Şifalı ot sat', 'Post ve şifalı ot sat', 'Silah, zırh · asker donatma', 'İcatlar · seri üretim', 'Trenler · uzak kasabalar'],
 'vi': ['Bán dược liệu', 'Bán da và dược liệu', 'Vũ khí, giáp · trang bị binh lính', 'Phát minh · sản xuất hàng loạt', 'Tàu hỏa · thị trấn xa'],
 'th': ['ขายสมุนไพร', 'ขายหนังและสมุนไพร', 'อาวุธ ชุดเกราะ · ติดอาวุธทหาร', 'สิ่งประดิษฐ์ · ผลิตจำนวนมาก', 'รถไฟ · เมืองไกล'],
 'id': ['Jual herbal', 'Jual kulit & herbal', 'Senjata, zirah · persenjatai pasukan', 'Penemuan · produksi massal', 'Kereta · kota jauh'],
 'ar': ['بيع الأعشاب', 'بيع الجلود والأعشاب', 'أسلحة ودروع · تسليح الجنود', 'اختراعات · إنتاج بالجملة', 'قطارات · بلدات بعيدة'],
}
def body(lang):
    t = json.dumps(T[lang], ensure_ascii=False)
    return MARK + """
{const _bo1125=bActions,_T1125=%s;
 const src=a=>String(a&&a.fn), has=(a,re)=>re.test(src(a));
 let _herbOnly=null;
 // 약방: 약재만 파는 창 (사냥꾼 매입 창을 열고 약재 줄만 남긴다)
 {const _ow=openWin;openWin=function(title,html,bind){_ow.apply(this,arguments);if(!_herbOnly)return;try{const w=document.getElementById('win');w.querySelectorAll('.win-body p.sub').forEach(e=>e.remove());
   w.querySelectorAll('.win-body tr').forEach(tr=>{if(_herbOnly==='herb'&&!tr.querySelector('[data-s="약재"]'))tr.remove();});const s=w.querySelector('.win-title span');if(s)s.textContent=_herbOnly==='herb'?_T1125[0]:_T1125[1];}catch(e){}};}
 {const _cw=closeWin;closeWin=function(){_herbOnly=null;return _cw.apply(this,arguments);};}
 bActions=function(id,c){
  let A=_bo1125(id,c);
  try{
   const p=G.p,herb=(p.goods['약재']||0);
   if(id==='home')A=A.filter(a=>!has(a,/researchWin\\s*\\(/));
   if(id==='hunt')A=A.filter(a=>!has(a,/pelterWin\\s*\\(/));
   if(id==='market'){A=A.filter(a=>!has(a,/\\btalk\\s*\\(\\s*c\\s*\\)/));
     const pn=Object.keys(PELTS).reduce((s,g)=>s+(p.goods[g]||0),0)+(p.goods['모피']||0);
     A.push({l:_T1125[1]+((pn||herb)?' · '+pn+' · '+herb:''),fn:()=>{_herbOnly='pelt';pelterWin(c);},dis:!(pn||herb)});}
   if(id==='pharmacy')A.push({l:_T1125[0]+(herb?' · '+herb:''),fn:()=>{_herbOnly='herb';pelterWin(c);},dis:!herb});
   if(id==='port'&&c&&c.bld&&c.bld.includes('shipyard'))A=A.filter(a=>!has(a,/boardWin\\s*\\(/));
   if(id==='shipyard')A=A.filter(a=>!has(a,/seaWin\\s*\\(/));
  }catch(e){}
  return A;};
 const _bd1125=bDesc;bDesc=function(id,c){if(id==='smith')return _T1125[2];if(id==='workshop')return _T1125[3];if(id==='station')return _T1125[4];return _bd1125.apply(this,arguments);};
}
""" % t
def bak(f, sub):
    d = os.path.join(BK, sub); os.makedirs(d, exist_ok=True)
    dst = os.path.join(d, os.path.basename(f))
    if not os.path.exists(dst): shutil.copy2(f, dst)
def lang_of(f):
    m = re.search(r'game_([A-Za-z\-]+)\.js$', f); return m.group(1)
# 1) 체험판 18개 + 웹 외국어 17개: game_*.js 끝에 덧붙임
for root, sub in [(DEMO, 'demo'), (WEB, 'web')]:
    for f in sorted(glob.glob(os.path.join(root, 'game_*.js'))):
        if 'before' in f: continue
        lg = lang_of(f); s = open(f, encoding='utf-8').read()
        if MARK in s: print('already', f); continue
        print('패치' if go else '패치 가능', sub, lg)
        if go: bak(f, sub); open(f, 'w', encoding='utf-8').write(s + '\n;' + body(lg))
# 2) 웹 한국어판: smith1125.js → bld1125.js (대장간 + 겹침 정리), memo1123.js 앞으로
old = os.path.join(WEB, 'smith1125.js'); new = os.path.join(WEB, 'bld1125.js'); idx = os.path.join(WEB, 'index.html')
smith = open(old, encoding='utf-8').read() if os.path.exists(old) else open(new, encoding='utf-8').read().split(MARK)[0]
h = open(idx, encoding='utf-8').read()
h2 = h.replace('\n<script src="smith1125.js"></script>', '')
if 'bld1125.js' not in h2:
    i = h2.find('<script src="memo1123.js'); assert i > 0
    h2 = h2[:i] + '<script src="bld1125.js?v=1125"></script>' + h2[i:]
print('웹 index.html: bld1125.js 를 memo1123.js 앞에')
if go:
    bak(idx, 'web'); open(idx, 'w', encoding='utf-8').write(h2)
    open(new, 'w', encoding='utf-8').write(smith.rstrip() + '\n;' + body('ko'))
    if os.path.exists(old): bak(old, 'web'); os.remove(old)
# 3) memo1123.js (체험판·웹 같이 씀): 특산물 소문은 시장에서만
for root, sub in [(DEMO, 'demo'), (WEB, 'web')]:
    f = os.path.join(root, 'memo1123.js'); s = open(f, encoding='utf-8').read()
    a = "if ((id === 'tavern' || id === 'market') && c) add(L('rumorRes')"
    if a in s:
        print('memo1123 소문 시장만', sub)
        if go: bak(f, sub); open(f, 'w', encoding='utf-8').write(s.replace(a, "if (id === 'market' && c) add(L('rumorRes')"))
# 4) 캐시 넘기기: game_*.js / memo1123.js 버전 올림
for root, sub in [(DEMO, 'demo'), (WEB, 'web')]:
    for f in glob.glob(os.path.join(root, 'index*.html')):
        s = open(f, encoding='utf-8').read()
        s2 = re.sub(r'(game(?:_[A-Za-z\-]+)?\.js)\?v=\w+', r'\1?v=1125b', s)
        s2 = re.sub(r'(memo1123\.js)\?v=\w+', r'\1?v=1125b', s2)
        if s2 != s and go: bak(f, sub + '_idx'); open(f, 'w', encoding='utf-8').write(s2)
print('끝' if go else '미리보기 끝')
