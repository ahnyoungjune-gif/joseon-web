import json
K=['it_tang','it_hwan_s','it_jocheong','it_w_still','it_tab_mold','ui_tools','ui_make','ui_buy','ui_own','ui_need','ui_hp','ui_short','cat_all','cat_mine','cat_food','cat_lux','cat_cloth','cat_herb','cat_ore','cat_mat','cat_gem','cat_beast','cat_etc','cat_sell','shop_smith']
R={
'ko':'탕약|소형 환약|조청 물약|서양식 증류기|타정 틀|도구|빚기|사기|보유|필요|체력|재료 모자람|전체|내 짐|먹거리|기호품|옷감|약재|광물|자재|보물|가축|기타|팔 것|대장간',
'en':'Herbal decoction|Small pills|Grain-syrup tonic|Western still|Pill mold|Tools|Make|Buy|Owned|Needs|HP|Not enough|All|Mine|Food|Luxury|Cloth|Herbs|Ores|Materials|Treasures|Livestock|Other|Sell|Smithy',
'ja':'煎じ薬|小粒の丸薬|水飴の飲み薬|西洋式蒸留器|錠剤の型|道具|作る|買う|所持|必要|体力|材料不足|全部|手持ち|食料|嗜好品|布地|薬材|鉱物|資材|宝物|家畜|その他|売る|鍛冶屋',
'zh-CN':'汤药|小药丸|麦芽糖浆药|西式蒸馏器|压片模|工具|制作|购买|持有|需要|体力|材料不足|全部|我的货|食物|嗜好品|布料|药材|矿物|物料|珍宝|牲畜|其他|出售|铁匠铺',
'zh-TW':'湯藥|小藥丸|麥芽糖漿藥|西式蒸餾器|壓片模|工具|製作|購買|持有|需要|體力|材料不足|全部|我的貨|食物|嗜好品|布料|藥材|礦物|物料|珍寶|牲畜|其他|出售|鐵匠鋪',
'es':'Decocción|Píldoras pequeñas|Jarabe de malta|Alambique occidental|Molde de píldoras|Herramientas|Hacer|Comprar|Tienes|Requiere|Salud|Faltan materiales|Todo|Mío|Comida|Lujo|Telas|Hierbas|Minerales|Materiales|Tesoros|Ganado|Otros|Vender|Herrería',
'pt':'Decocção|Pílulas pequenas|Xarope de malte|Alambique ocidental|Molde de pílulas|Ferramentas|Fazer|Comprar|Possui|Requer|Vida|Faltam materiais|Tudo|Meus|Comida|Luxo|Tecidos|Ervas|Minérios|Materiais|Tesouros|Gado|Outros|Vender|Ferraria',
'de':'Kräutersud|Kleine Pillen|Malzsirup-Trank|Westlicher Destillierapparat|Pillenform|Werkzeug|Herstellen|Kaufen|Besitz|Benötigt|LP|Zu wenig Material|Alle|Meins|Essen|Genuss|Stoffe|Kräuter|Erze|Material|Schätze|Vieh|Sonstiges|Verkaufen|Schmiede',
'fr':'Décoction|Petites pilules|Sirop de malt|Alambic occidental|Moule à pilules|Outils|Fabriquer|Acheter|Possédé|Requis|PV|Matériaux insuffisants|Tout|À moi|Vivres|Luxe|Tissus|Herbes|Minerais|Matériaux|Trésors|Bétail|Autres|Vendre|Forge',
'ru':'Отвар|Мелкие пилюли|Солодовый сироп|Западный перегонный куб|Форма для пилюль|Инструменты|Сделать|Купить|Есть|Нужно|Здоровье|Мало материалов|Все|Моё|Еда|Роскошь|Ткани|Травы|Руды|Материалы|Сокровища|Скот|Прочее|Продать|Кузница',
'uk':"Відвар|Дрібні пігулки|Солодовий сироп|Західний перегінний куб|Форма для пігулок|Інструменти|Зробити|Купити|Є|Потрібно|Здоров'я|Бракує матеріалів|Усе|Моє|Їжа|Розкіш|Тканини|Трави|Руди|Матеріали|Скарби|Худоба|Інше|Продати|Кузня",
'vi':'Thuốc sắc|Viên thuốc nhỏ|Thuốc siro mạch nha|Nồi chưng cất kiểu Tây|Khuôn dập viên|Dụng cụ|Chế|Mua|Có|Cần|Thể lực|Thiếu nguyên liệu|Tất cả|Của tôi|Thực phẩm|Xa xỉ|Vải|Dược liệu|Khoáng sản|Vật liệu|Báu vật|Gia súc|Khác|Bán|Lò rèn',
'id':'Ramuan rebus|Pil kecil|Sirup malt|Alat suling Barat|Cetakan pil|Alat|Buat|Beli|Punya|Perlu|Stamina|Bahan kurang|Semua|Milikku|Makanan|Mewah|Kain|Herbal|Mineral|Bahan|Harta|Ternak|Lainnya|Jual|Pandai besi',
'ms':'Air rebusan herba|Pil kecil|Sirap malt|Alat penyuling Barat|Acuan pil|Alat|Buat|Beli|Ada|Perlu|Stamina|Bahan tak cukup|Semua|Milik saya|Makanan|Mewah|Kain|Herba|Mineral|Bahan|Harta|Ternakan|Lain-lain|Jual|Tukang besi',
'tr':'Kaynatma ilaç|Küçük hap|Malt şurubu|Batı usulü imbik|Hap kalıbı|Aletler|Yap|Satın al|Var|Gerekli|Can|Malzeme yetersiz|Tümü|Benim|Yiyecek|Lüks|Kumaş|Şifalı ot|Maden|Malzeme|Hazine|Hayvan|Diğer|Sat|Demirci',
'pl':'Wywar|Małe pigułki|Syrop słodowy|Zachodni alembik|Forma do pigułek|Narzędzia|Zrób|Kup|Masz|Wymaga|Zdrowie|Za mało materiałów|Wszystko|Moje|Jedzenie|Luksus|Tkaniny|Zioła|Rudy|Materiały|Skarby|Zwierzęta|Inne|Sprzedaj|Kuźnia',
'it':'Decotto|Pillole piccole|Sciroppo di malto|Alambicco occidentale|Stampo per pillole|Attrezzi|Prepara|Compra|Hai|Richiede|Salute|Materiali insufficienti|Tutto|Miei|Cibo|Lusso|Tessuti|Erbe|Minerali|Materiali|Tesori|Bestiame|Altro|Vendi|Fucina',
'th':'ยาต้ม|ยาเม็ดเล็ก|ยาน้ำเชื่อมมอลต์|เครื่องกลั่นแบบตะวันตก|แม่พิมพ์ยาเม็ด|เครื่องมือ|ทำ|ซื้อ|มี|ต้องใช้|พลัง|วัตถุดิบไม่พอ|ทั้งหมด|ของฉัน|อาหาร|ของฟุ่มเฟือย|ผ้า|สมุนไพร|แร่|วัสดุ|ของมีค่า|ปศุสัตว์|อื่นๆ|ขาย|โรงตีเหล็ก',
'ar':'مغلي عشبي|حبوب صغيرة|شراب الشعير الدوائي|إنبيق غربي|قالب الحبوب|أدوات|اصنع|اشترِ|لديك|يتطلب|الصحة|المواد غير كافية|الكل|ما لدي|طعام|كماليات|أقمشة|أعشاب|معادن|مواد|كنوز|ماشية|أخرى|بيع|الحدادة',
'hi':'काढ़ा|छोटी गोलियाँ|माल्ट सिरप दवा|पश्चिमी आसवन यंत्र|गोली का साँचा|औज़ार|बनाएँ|खरीदें|पास में|ज़रूरी|स्वास्थ्य|सामग्री कम|सभी|मेरा|भोजन|विलासिता|कपड़ा|जड़ी-बूटी|खनिज|सामग्री|ख़ज़ाना|पशु|अन्य|बेचें|लोहार की दुकान',
'nl':'Kruidenaftreksel|Kleine pillen|Moutsiroopdrank|Westers distilleertoestel|Pillenvorm|Gereedschap|Maken|Kopen|Bezit|Vereist|Gezondheid|Te weinig materiaal|Alles|Van mij|Voedsel|Luxe|Stoffen|Kruiden|Ertsen|Materiaal|Schatten|Vee|Overig|Verkopen|Smederij',
'sv':'Örtavkok|Små piller|Maltsirapsdryck|Västerländsk destillationsapparat|Pillerform|Verktyg|Tillverka|Köp|Har|Kräver|Hälsa|För lite material|Alla|Mina|Mat|Lyx|Tyger|Örter|Malmer|Material|Skatter|Boskap|Övrigt|Sälj|Smedja',
'cs':'Bylinný odvar|Malé pilulky|Sladový sirup|Západní destilační přístroj|Forma na pilulky|Nástroje|Vyrobit|Koupit|Máš|Vyžaduje|Zdraví|Málo materiálu|Vše|Moje|Jídlo|Luxus|Látky|Byliny|Rudy|Materiál|Poklady|Dobytek|Ostatní|Prodat|Kovárna',
'hu':'Gyógyfőzet|Kis pirulák|Malátaszirup-ital|Nyugati lepárló|Pirulaforma|Eszközök|Készít|Vesz|Van|Kell|Életerő|Kevés az anyag|Mind|Enyém|Étel|Luxus|Szövet|Gyógynövény|Érc|Anyag|Kincs|Jószág|Egyéb|Elad|Kovácsműhely',
'fil':'Pinakuluang gamot|Maliliit na pildoras|Gamot na malt syrup|Kanluraning distiller|Hulmahan ng pildoras|Kagamitan|Gumawa|Bumili|Mayroon|Kailangan|Lakas|Kulang ang sangkap|Lahat|Akin|Pagkain|Luho|Tela|Halamang gamot|Mineral|Materyales|Kayamanan|Hayop|Iba pa|Ibenta|Panday',
'ro':'Decoct|Pastile mici|Sirop de malț|Alambic occidental|Matriță de pastile|Unelte|Fă|Cumpără|Ai|Necesită|Viață|Materiale insuficiente|Toate|Ale mele|Hrană|Lux|Țesături|Plante|Minereuri|Materiale|Comori|Animale|Altele|Vinde|Fierărie',
}
out=['/* item1212_txt.js (2026-12-12) — 새 물건(약·도구)·약방 빚기·장터 갈래 글(ITEM1212_TX). 26개 언어 모두. 없는 키 → en → ko.',
'   만든 곳: _tools_item1212/make_txt.py 가 씀, 손으로 고치지 말 것 */',
'(function () {','\'use strict\';','const T = window.ITEM1212_TX = window.ITEM1212_TX || {};']
# 새 물건 이름 표(names_more.txt): id|ko|en|... 26칸 → it_<id> (cat_ 로 시작하면 그대로 키)
import os
LANGS='ko en ja zh-CN zh-TW es pt de fr ru vi id tr pl it uk th ar hi ms nl sv cs hu fil ro'.split()  # names_more.txt 칸 순서(R 순서와 다름)
assert sorted(LANGS)==sorted(R)
MORE={l:{} for l in LANGS}
for ln in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'names_more.txt'),encoding='utf-8'):
    ln=ln.rstrip('\n')
    if not ln.strip() or ln.startswith('#'): continue
    c=ln.split('|'); assert len(c)==len(LANGS)+1,(c[0],len(c))
    key=c[0] if c[0].startswith(('cat_','ui_')) else 'it_'+c[0]
    assert key not in K and all(key not in MORE[l] for l in LANGS),('겹치는 키',key)
    for l,v in zip(LANGS,c[1:]): assert v.strip(),(key,l); MORE[l][key]=v
for l,s in R.items():
    v=s.split('|'); assert len(v)==len(K),(l,len(v))
    d=dict(zip(K,v)); d.update(MORE[l])
    out.append('T[%s] = %s;'%(json.dumps(l),json.dumps(d,ensure_ascii=False)))
out.append('})();')
open('/home/user/joseon-web/item1212_txt.js','w',encoding='utf-8',newline='\n').write('\n'.join(out)+'\n')
print(len(R))
