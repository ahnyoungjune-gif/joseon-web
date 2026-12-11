# -*- coding: utf-8 -*-
"""11/26 02:33 사용자: 「박물학자를 넣어 줘」 「니 말대로 2곳에」 — 2회차 학자(과학자) 직업 박물학자(natural). 웹 두 곳(data.js + game_<언어>.js 17개)·유니티(engine_data.json).
능력: 생물 발견 범위 ×2, 발견 보상(연구점·권위) ×2.5 (species1124.js ProfSp1126). 체험판은 1회차 직업만이라 제외(사용자 승인)."""
import os, re, json, shutil
BK = r'C:\이전판_보관\웹코드\1126naturalist'; os.makedirs(BK, exist_ok=True)
T = {'ko': ('박물학자', '동식물을 알아본다. 생물을 더 먼 곳에서도 찾아내고, 발견할 때 얻는 연구·권위가 크다.'),
 'en': ('Naturalist', 'Knows plants and animals. Finds species from farther away and gains more research and authority from each discovery.'),
 'ja': ('博物学者', '動植物に詳しい。より遠くの生き物も見つけ、発見ごとの研究と権威が大きい。'),
 'zh-CN': ('博物学家', '熟悉动植物。能在更远处发现生物，每次发现获得更多研究与威望。'),
 'zh-TW': ('博物學家', '熟悉動植物。能在更遠處發現生物，每次發現獲得更多研究與威望。'),
 'es': ('Naturalista', 'Conoce plantas y animales. Encuentra especies desde más lejos y gana más investigación y autoridad con cada hallazgo.'),
 'pt': ('Naturalista', 'Conhece plantas e animais. Encontra espécies de mais longe e ganha mais pesquisa e autoridade a cada descoberta.'),
 'de': ('Naturforscher', 'Kennt Pflanzen und Tiere. Findet Arten aus größerer Entfernung und erhält bei jeder Entdeckung mehr Forschung und Autorität.'),
 'fr': ('Naturaliste', 'Connaît plantes et animaux. Repère les espèces de plus loin et gagne plus de recherche et d’autorité à chaque découverte.'),
 'ru': ('Натуралист', 'Знает растения и животных. Находит виды издалека и получает больше исследований и авторитета за каждое открытие.'),
 'tr': ('Doğa bilimci', 'Bitkileri ve hayvanları tanır. Türleri daha uzaktan bulur ve her keşifte daha fazla araştırma ve otorite kazanır.'),
 'id': ('Naturalis', 'Mengenal tumbuhan dan hewan. Menemukan spesies dari tempat lebih jauh dan mendapat lebih banyak riset serta wibawa tiap penemuan.'),
 'pl': ('Przyrodnik', 'Zna rośliny i zwierzęta. Znajduje gatunki z większej odległości i zyskuje więcej badań oraz autorytetu przy każdym odkryciu.'),
 'it': ('Naturalista', 'Conosce piante e animali. Trova specie da più lontano e ottiene più ricerca e autorità a ogni scoperta.'),
 'uk': ('Натураліст', 'Знає рослини й тварин. Знаходить види здалеку й отримує більше досліджень та авторитету за кожне відкриття.'),
 'th': ('นักธรรมชาติวิทยา', 'รู้จักพืชและสัตว์ ค้นพบสิ่งมีชีวิตได้จากที่ไกลกว่า และได้งานวิจัยกับบารมีมากขึ้นทุกครั้งที่ค้นพบ'),
 'ar': ('عالم الطبيعة', 'يعرف النباتات والحيوانات. يعثر على الأنواع من مسافة أبعد وينال بحثًا وسلطة أكبر مع كل اكتشاف.'),
 'vi': ('Nhà tự nhiên học', 'Am hiểu động thực vật. Tìm thấy sinh vật từ xa hơn và nhận thêm nghiên cứu, uy quyền mỗi lần phát hiện.')}
def js_entry(lang, g):
    n, d = T[lang]; q = (lambda x: "'" + x.replace("'", "\\'") + "'") if lang == 'ko' else (lambda x: json.dumps(x, ensure_ascii=False))
    return f"{{id:'natural',n:{q(n)},g:{g},fixed:{{int:90}},fields:['bio','animal','agri'],d:{q(d)}}},"
for R in (r'C:\ai game\web', r'C:\game project\조선입지전'):
    for f in ['data.js'] + [f'game_{l}.js' for l in T if l != 'ko']:
        p = os.path.join(R, f)
        if not os.path.exists(p): print('없음', p); continue
        s = open(p, encoding='utf-8', newline='').read()
        if "id:'natural'" in s: continue
        m = re.search(r"\{id:'agri',n:.*?,d:(?:'[^']*'|\"[^\"]*\")\},", s)
        if not m: print('NO agri', p); continue
        g = re.search(r",g:('[^']*'|\"[^\"]*\")", m.group(0)).group(1)
        lang = 'ko' if f == 'data.js' else f[5:-3]
        s = s[:m.end()] + '\n ' + js_entry(lang, g) + s[m.end():]
        shutil.copy2(p, os.path.join(BK, R.replace(':', '').replace('\\', '_')[-14:] + '_' + f)); open(p, 'w', encoding='utf-8', newline='').write(s); print('ok', R, f)
    # 능력: 발견 범위 ×2, 보상 ×2.5
    p = os.path.join(R, 'species1124.js'); s = open(p, encoding='utf-8', newline='').read()
    a = "try { const pf = G && G.p && G.p.prof; if (pf === 'bio')"
    b = "try { const pf = G && G.p && G.p.prof; if (pf === 'natural') return [2.5, 2]; if (pf === 'bio')"
    if b not in s and a in s: s = s.replace(a, b, 1); open(p, 'w', encoding='utf-8', newline='').write(s); print('ok bonus', R)
# 유니티 engine_data.json
U = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\jmain\engine_data.json'
s = open(U, encoding='utf-8-sig').read()
if '"id":"natural"' not in s:
    a = '{"id":"agri","n":"농학자","g":"과학자","fixed":{"int":90},"fields":["agri"],"d":"구황작물·윤작·비료로 기근을 몰아낸다."}'
    if a in s:
        shutil.copy2(U, os.path.join(BK, 'engine_data.json'))
        s = s.replace(a, a + ',' + json.dumps({'id': 'natural', 'n': T['ko'][0], 'g': '과학자', 'fixed': {'int': 90}, 'fields': ['bio', 'animal', 'agri'], 'd': T['ko'][1]}, ensure_ascii=False, separators=(',', ':')), 1)
        open(U, 'w', encoding='utf-8').write(s); json.loads(s); print('ok unity engine_data')
    else: print('NO unity agri')
