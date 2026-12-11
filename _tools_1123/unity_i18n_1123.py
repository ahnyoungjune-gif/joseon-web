# 1123 메모: 유니티 다국어 사전(jmain_i18n/<언어>.txt)에 새 글을 더한다 — 번역은 memo1123.js D 사전에서 가져온다
import re, os
SRC = r'C:\ai game\web\memo1123.js'
DST = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Resources\jmain_i18n'
LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']
s = open(SRC, encoding='utf8').read()
D = {}
for m in re.finditer(r"^\s+([A-Za-z_0-9]+): '((?:[^'\\]|\\.)*)'", s, re.M):
    parts = m.group(2).split('|')
    if len(parts) == 18: D[m.group(1)] = parts
# 유니티 화면에 그대로 나오는 한국어 원문 → 사전 열쇠
KEYS = ['people', 'basic', 'appoint', 'lmBtn', 't_terra', 'd_terra', 't_jumin', 'd_jumin', 't_alien', 'd_alien', 't_insp', 'd_insp', 't_outsp', 'd_outsp', 't_dyson', 'd_dyson', 'carto']
EXTRA = {  # 유니티에만 있는 글
    '지식 수준으로 정해짐': 'Set by knowledge level|知識水準で決まる|由知识水平决定|由知識水準決定|Según el nivel de conocimiento|Pelo nível de conhecimento|Nach Wissensstand|Selon le niveau de savoir|По уровню знаний|Theo trình độ|Sesuai tingkat pengetahuan|Bilgi düzeyine göre|Wg poziomu wiedzy|In base al livello di conoscenza|За рівнем знань|ตามระดับความรู้|حسب مستوى المعرفة',
    '과학 승리': 'Science victory|科学勝利|科学胜利|科學勝利|Victoria científica|Vitória científica|Wissenschaftssieg|Victoire scientifique|Научная победа|Chiến thắng khoa học|Kemenangan sains|Bilim zaferi|Zwycięstwo naukowe|Vittoria scientifica|Наукова перемога|ชัยชนะทางวิทยาศาสตร์|نصر علمي',
    '탐험가': 'Explorer|探検家|探险家|探險家|Explorador|Explorador|Entdecker|Explorateur|Исследователь|Nhà thám hiểm|Penjelajah|Kâşif|Odkrywca|Esploratore|Дослідник|นักสำรวจ|مستكشف',
    '고을 · 인구 · 질서 · 먹거리공급 · 외국인 · 사이비 · 시설': 'Town · Population · Order · Food supply · Foreigners · Cults · Facilities|町・人口・秩序・食料供給・外国人・カルト・施設|城镇·人口·秩序·粮食供应·外国人·邪教·设施|城鎮·人口·秩序·糧食供應·外國人·邪教·設施|Pueblo · Población · Orden · Comida · Extranjeros · Sectas · Instalaciones|Cidade · População · Ordem · Comida · Estrangeiros · Seitas · Instalações|Ort · Bevölkerung · Ordnung · Versorgung · Ausländer · Sekten · Anlagen|Ville · Population · Ordre · Vivres · Étrangers · Sectes · Équipements|Город · Население · Порядок · Еда · Иностранцы · Секты · Объекты|Thành · Dân số · Trật tự · Lương thực · Người nước ngoài · Tà đạo · Cơ sở|Kota · Penduduk · Ketertiban · Pangan · Orang asing · Sekte · Fasilitas|Kasaba · Nüfus · Düzen · Gıda · Yabancılar · Tarikatlar · Tesisler|Miasto · Ludność · Porządek · Żywność · Cudzoziemcy · Sekty · Obiekty|Città · Popolazione · Ordine · Cibo · Stranieri · Sette · Strutture|Місто · Населення · Порядок · Їжа · Іноземці · Секти · Об’єкти|เมือง · ประชากร · ระเบียบ · อาหาร · ชาวต่างชาติ · ลัทธิ · สิ่งก่อสร้าง|البلدة · السكان · النظام · الغذاء · الأجانب · الطوائف · المرافق',
}
rows = {}
for k in KEYS:
    if k in D: rows[D[k][0]] = D[k]
for ko, v in EXTRA.items(): rows[ko] = [ko] + v.split('|')
n = 0
for i, lg in enumerate(LANGS):
    if lg == 'ko': continue
    p = os.path.join(DST, lg + '.txt')
    if not os.path.exists(p): print('없음', p); continue
    txt = open(p, encoding='utf8').read()
    have = set(l.split('\t', 1)[0] for l in txt.split('\n'))
    add = [f"{ko}\t{v[i]}" for ko, v in rows.items() if ko not in have and len(v) > i]
    if add:
        if not txt.endswith('\n'): txt += '\n'
        open(p, 'w', encoding='utf8', newline='').write(txt + '\n'.join(add) + '\n'); n += len(add)
print('추가', n, '줄 · 원문', len(rows))
