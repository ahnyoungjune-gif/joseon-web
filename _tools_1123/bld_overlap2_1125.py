"""연구는 서원에서만: 자택 투자 효과 글과 한국어 안내 글 고침 (18개 언어 투자 글, 한국어 문장)"""
import os, sys, glob, shutil, re, json
DEMO = r'C:\시간여행조선전데모\체험판'; WEB = r'C:\ai game\web'; BK = r'C:\이전판_보관\bld_1125b'
go = '--go' in sys.argv
MARK = '/* 1125 자택 투자 글 */'
H = {'ko': '이 고을 연구 기간 -{a}% · 매달 체력 +{b}', 'en': 'Research time here −{a}% · stamina +{b} monthly',
 'ja': 'この町の研究期間 -{a}% · 毎月体力 +{b}', 'zh-CN': '本城研究时间 -{a}% · 每月体力 +{b}', 'zh-TW': '本城研究時間 -{a}% · 每月體力 +{b}',
 'de': 'Forschungszeit hier −{a}% · Ausdauer +{b} monatlich', 'fr': 'Durée de recherche ici −{a}% · endurance +{b}/mois',
 'es': 'Tiempo de investigación aquí −{a}% · aguante +{b} al mes', 'it': 'Tempo di ricerca qui −{a}% · resistenza +{b} al mese',
 'pt': 'Tempo de pesquisa aqui −{a}% · vigor +{b} por mês', 'ru': 'Время исследований здесь −{a}% · выносливость +{b} в месяц',
 'uk': 'Час досліджень тут −{a}% · витривалість +{b} щомісяця', 'pl': 'Czas badań tutaj −{a}% · kondycja +{b} co miesiąc',
 'tr': 'Buradaki araştırma süresi −%{a} · aylık dayanıklılık +{b}', 'vi': 'Thời gian nghiên cứu ở đây −{a}% · thể lực +{b} mỗi tháng',
 'th': 'เวลาวิจัยที่นี่ −{a}% · พลังกาย +{b} ทุกเดือน', 'id': 'Waktu riset di sini −{a}% · stamina +{b} per bulan', 'ar': 'مدة البحث هنا −{a}% · التحمل +{b} شهريًا'}
def body(lg):
    return MARK + "\n{const _if1125=invFxText,_h1125=%s;invFxText=function(id,lv){if(id==='home')return _h1125.replace('{a}',lv*4).replace('{b}',lv*3);return _if1125.apply(this,arguments);};}\n" % json.dumps(H[lg], ensure_ascii=False)
KO = [('직접 연구는 서원이나 자택에서', '직접 연구는 서원에서'), ('서원이나 자택에서 기술을 연구하자', '서원에서 기술을 연구하자'),
      ('이 고을(서원·자택)에서 직접 연구하면', '이 고을 서원에서 직접 연구하면'), (' 서원이 없는 고을은 자택 연구에만 쓰인다.', ''),
      ('모든 서원과 내 자택의 과학치가 오른다', '모든 서원의 과학치가 오른다'), ('(서원이 있는 고을과 내 자택 모두)', '(서원이 있는 고을)')]
def bak(f, sub):
    d = os.path.join(BK, sub); os.makedirs(d, exist_ok=True); dst = os.path.join(d, os.path.basename(f))
    if not os.path.exists(dst): shutil.copy2(f, dst)
for root, sub in [(DEMO, 'demo'), (WEB, 'web')]:
    for f in sorted(glob.glob(os.path.join(root, 'game_*.js'))):
        if 'before' in f: continue
        lg = re.search(r'game_([A-Za-z\-]+)\.js$', f).group(1); s = open(f, encoding='utf-8').read()
        if MARK in s: continue
        n = 0
        if lg == 'ko':
            for a, b in KO: n += s.count(a); s = s.replace(a, b)
        print(sub, lg, 'ko문구', n)
        if go: bak(f, sub); open(f, 'w', encoding='utf-8').write(s + '\n;' + body(lg))
# 웹 한국어판: bld1125.js 에 덧붙이고, 한국어 모듈 파일 문장 고침
bf = os.path.join(WEB, 'bld1125.js'); s = open(bf, encoding='utf-8').read()
if MARK not in s and go: open(bf, 'w', encoding='utf-8').write(s.rstrip() + '\n;' + body('ko'))
for f in glob.glob(os.path.join(WEB, '*.js')):
    if re.search(r'game_[A-Za-z\-]+\.js$', f) or 'before' in f: continue
    t = open(f, encoding='utf-8', errors='ignore').read(); n = sum(t.count(a) for a, b in KO)
    if n:
        print('web ko', os.path.basename(f), n)
        if go:
            bak(f, 'web'); t = open(f, encoding='utf-8').read()
            for a, b in KO: t = t.replace(a, b)
            open(f, 'w', encoding='utf-8').write(t)
for root, sub in [(DEMO, 'demo'), (WEB, 'web')]:
    for f in glob.glob(os.path.join(root, 'index*.html')):
        s = open(f, encoding='utf-8').read()
        s2 = re.sub(r'(game(?:_[A-Za-z\-]+)?\.js)\?v=\w+', r'\1?v=1125c', s); s2 = re.sub(r'(bld1125\.js)\?v=\w+', r'\1?v=1125c', s2)
        if s2 != s and go: bak(f, sub + '_idx'); open(f, 'w', encoding='utf-8').write(s2)
print('끝')
