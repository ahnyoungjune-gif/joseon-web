"""1125 건물 특별 행동 (추천안 구현): 대장간·포목점·철도역·공연장·경찰서·청소서·정보부·제중원·신식학당·공장
체험판 game_*.js 18개, 웹 game_*.js 17개 끝 + 웹 한국어 bld1125.js 끝. 백업 C:\\이전판_보관\\bldacts_1125"""
import os, glob, shutil, re, json, sys
DEMO = r'C:\시간여행조선전데모\체험판'; WEB = r'C:\ai game\web'; BK = r'C:\이전판_보관\bldacts_1125'
go = '--go' in sys.argv
MARK = '/* 1125 건물 특별 행동 */'
T = {
'ko': (['농기구 주문','무기 벼리기','옷 맞추기','비단 짜기 일','역 짐꾼 일','무대 서기','광대 고용','현상수배범 잡기','순검 일','하수도 공사','청소 일','첩자 보내기','진료 받기','신학문 수업','아이들 가르치기','공장 일'],['농업','위생','민심','명성','체력'],'돈이 모자란다.','더 맞출 옷이 없다.','냥'),
'en': (['Order farm tools','Forge weapons','Tailored clothes','Silk weaving work','Station porter work','Take the stage','Hire performers','Catch wanted outlaws','Constable work','Build sewers','Cleaning work','Send spies','See a doctor','New learning class','Teach children','Factory work'],['Farming','Sanitation','Morale','Fame','Stamina'],'Not enough money.','No better clothes to make.',' nyang'),
'ja': (['農具を注文','武器を鍛える','服を仕立てる','絹織りの仕事','駅の荷運び','舞台に立つ','芸人を雇う','賞金首を捕らえる','巡検の仕事','下水道工事','掃除の仕事','間者を送る','診察を受ける','新学問の授業','子どもを教える','工場の仕事'],['農業','衛生','民心','名声','体力'],'お金が足りない。','これ以上仕立てる服はない。','両'),
'zh-CN': (['订购农具','锻造兵器','定做衣服','织绸活计','车站搬运','登台演出','雇用艺人','捉拿通缉犯','巡检差事','修建下水道','清扫活计','派遣密探','看医生','新学课程','教孩子读书','工厂做工'],['农业','卫生','民心','名声','体力'],'钱不够。','没有更好的衣服可做了。','两'),
'zh-TW': (['訂購農具','鍛造兵器','訂做衣服','織綢活計','車站搬運','登台演出','僱用藝人','捉拿通緝犯','巡檢差事','修建下水道','清掃活計','派遣密探','看醫生','新學課程','教孩子讀書','工廠做工'],['農業','衛生','民心','名聲','體力'],'錢不夠。','沒有更好的衣服可做了。','兩'),
'de': (['Ackergeräte bestellen','Waffen schmieden','Kleidung schneidern','Seidenweberei','Gepäckträger am Bahnhof','Auf die Bühne','Gaukler anheuern','Gesuchte fangen','Polizeidienst','Kanalisation bauen','Reinigungsarbeit','Spione senden','Zum Arzt','Unterricht in neuem Wissen','Kinder unterrichten','Fabrikarbeit'],['Landwirtschaft','Hygiene','Stimmung','Ruhm','Ausdauer'],'Nicht genug Geld.','Keine bessere Kleidung mehr.',' Nyang'),
'fr': (['Commander des outils agricoles','Forger des armes','Vêtements sur mesure','Tissage de soie','Porteur à la gare','Monter sur scène','Engager des artistes','Capturer des hors-la-loi','Service de police','Construire des égouts','Travail de nettoyage','Envoyer des espions','Voir un médecin','Cours de savoir nouveau','Enseigner aux enfants','Travail à l’usine'],['Agriculture','Hygiène','Moral','Renommée','Endurance'],'Pas assez d’argent.','Plus de meilleurs vêtements à faire.',' nyang'),
'es': (['Encargar aperos','Forjar armas','Ropa a medida','Trabajo de tejer seda','Mozo de estación','Subir al escenario','Contratar artistas','Atrapar forajidos','Trabajo de alguacil','Construir alcantarillas','Trabajo de limpieza','Enviar espías','Ir al médico','Clase de saber nuevo','Enseñar a niños','Trabajo en fábrica'],['Agricultura','Higiene','Moral','Fama','Aguante'],'No hay suficiente dinero.','No hay mejor ropa que hacer.',' nyang'),
'it': (['Ordinare attrezzi agricoli','Forgiare armi','Abiti su misura','Tessitura della seta','Facchino in stazione','Salire sul palco','Ingaggiare artisti','Catturare ricercati','Lavoro da gendarme','Costruire fognature','Lavoro di pulizia','Inviare spie','Andare dal medico','Lezione di sapere nuovo','Insegnare ai bambini','Lavoro in fabbrica'],['Agricoltura','Igiene','Morale','Fama','Resistenza'],'Soldi insufficienti.','Nessun abito migliore da fare.',' nyang'),
'pt': (['Encomendar ferramentas agrícolas','Forjar armas','Roupas sob medida','Trabalho de tecer seda','Carregador na estação','Subir ao palco','Contratar artistas','Capturar foragidos','Trabalho de guarda','Construir esgotos','Trabalho de limpeza','Enviar espiões','Ir ao médico','Aula de saber novo','Ensinar crianças','Trabalho na fábrica'],['Agricultura','Higiene','Moral','Fama','Vigor'],'Dinheiro insuficiente.','Não há roupa melhor a fazer.',' nyang'),
'ru': (['Заказать орудия','Ковать оружие','Сшить одежду','Ткать шёлк','Носильщик на вокзале','Выйти на сцену','Нанять артистов','Ловить разыскиваемых','Служба стражи','Строить канализацию','Уборка','Отправить лазутчиков','Сходить к врачу','Урок новых наук','Учить детей','Работа на фабрике'],['Земледелие','Гигиена','Настроение','Слава','Выносливость'],'Не хватает денег.','Лучше одежды уже не сшить.',' нян'),
'uk': (['Замовити знаряддя','Кувати зброю','Пошити одяг','Ткати шовк','Носій на вокзалі','Вийти на сцену','Найняти артистів','Ловити розшукуваних','Служба варти','Будувати каналізацію','Прибирання','Відправити вивідачів','Піти до лікаря','Урок нових наук','Навчати дітей','Робота на фабриці'],['Землеробство','Гігієна','Настрій','Слава','Витривалість'],'Бракує грошей.','Кращого одягу вже не пошити.',' нян'),
'pl': (['Zamów narzędzia rolne','Kuj broń','Szycie na miarę','Tkanie jedwabiu','Tragarz na dworcu','Wystąp na scenie','Wynajmij artystów','Łap ściganych','Służba straży','Buduj kanalizację','Sprzątanie','Wyślij szpiegów','Idź do lekarza','Lekcja nowej wiedzy','Ucz dzieci','Praca w fabryce'],['Rolnictwo','Higiena','Nastroje','Sława','Kondycja'],'Za mało pieniędzy.','Nie da się uszyć lepszego stroju.',' nyang'),
'tr': (['Tarım aleti ısmarla','Silah döv','Ölçüye giysi','İpek dokuma işi','İstasyon hamallığı','Sahneye çık','Sanatçı tut','Arananları yakala','Zaptiye işi','Kanalizasyon yap','Temizlik işi','Casus gönder','Hekime git','Yeni bilgi dersi','Çocuklara öğret','Fabrika işi'],['Tarım','Sağlık','Halkın gönlü','Ün','Dayanıklılık'],'Para yetmiyor.','Daha iyi giysi dikilemez.',' nyang'),
'vi': (['Đặt nông cụ','Rèn vũ khí','May đo quần áo','Việc dệt lụa','Khuân vác ở ga','Lên sân khấu','Thuê nghệ nhân','Bắt kẻ truy nã','Việc tuần kiểm','Xây cống ngầm','Việc quét dọn','Cử gián điệp','Đi khám bệnh','Lớp tân học','Dạy trẻ em','Làm ở xưởng'],['Nông nghiệp','Vệ sinh','Lòng dân','Danh tiếng','Thể lực'],'Không đủ tiền.','Không còn áo nào tốt hơn để may.',' nyang'),
'th': (['สั่งเครื่องมือเกษตร','ตีอาวุธ','ตัดเสื้อผ้า','งานทอไหม','ลูกหาบที่สถานี','ขึ้นเวที','จ้างนักแสดง','จับผู้ต้องหา','งานตระเวน','สร้างท่อระบายน้ำ','งานทำความสะอาด','ส่งสายลับ','ไปหาหมอ','เรียนวิชาใหม่','สอนเด็ก','งานโรงงาน'],['เกษตร','สุขอนามัย','ขวัญประชาชน','ชื่อเสียง','พลังกาย'],'เงินไม่พอ','ไม่มีชุดที่ดีกว่านี้ให้ตัดแล้ว',' nyang'),
'id': (['Pesan alat tani','Tempa senjata','Jahit pakaian','Kerja tenun sutra','Kuli stasiun','Naik panggung','Sewa penghibur','Tangkap buronan','Kerja penjaga','Bangun selokan','Kerja bersih-bersih','Kirim mata-mata','Berobat','Kelas ilmu baru','Mengajar anak','Kerja pabrik'],['Pertanian','Sanitasi','Hati rakyat','Ketenaran','Stamina'],'Uang tidak cukup.','Tak ada pakaian lebih baik lagi.',' nyang'),
'ar': (['طلب أدوات زراعية','طرق الأسلحة','تفصيل الثياب','عمل نسج الحرير','حمّال في المحطة','الصعود إلى المسرح','استئجار فنانين','القبض على المطلوبين','عمل الحراسة','بناء المجاري','عمل التنظيف','إرسال جواسيس','زيارة الطبيب','درس العلوم الجديدة','تعليم الأطفال','العمل في المصنع'],['الزراعة','النظافة','معنويات الناس','الشهرة','التحمل'],'المال لا يكفي.','لا ثياب أفضل لتفصيلها.',' nyang'),
}
CODE = r"""
{const _ba1125a=bActions,T1125=__T__;
 const L=T1125.l,W=T1125.w,cur=T1125.cur,fc=n=>fmt(n)+cur,cl=v=>Math.max(0,Math.min(100,v));
 const SNk=k=>{try{return (typeof SN!=='undefined'&&SN[k])||k}catch(e){return k}};
 const pay=async n=>{const p=G.p;if(p.money<n){await say(T1125.nm);return false;}p.money-=n;try{sfx('coins')}catch(e){}return true;};
 const tell=async m=>{try{refresh()}catch(e){}try{toast(m)}catch(e){await say(m)}};
 const study=async(cost,k)=>{const p=G.p;if(p.money<cost){await say(T1125.nm);return;}if(!(await useDay()))return;p.money-=cost;grow(k);await spend(1,10);};
 bActions=function(id,c){const A=_ba1125a(id,c);try{const p=G.p;if(!p||!c)return A;const add=(l,fn,o={})=>A.push({l,fn,...o});
  if(id==='smith'){
   add(`${L[0]} (${fc(400)} · ${W[0]} +3)`,async()=>{if(!(await pay(400)))return;c.agri=cl((c.agri||0)+3);await tell(`${L[0]} · ${W[0]} +3`);});
   add(`${L[1]} (${fc(30)})`,()=>study(30,'str'),{day:1});}
  if(id==='cloth'){const n=p.tailor1125||0;
   add(`${L[2]} (${fc(300)} · ${SNk('cha')} +1 · ${n}/5)`,async()=>{if((p.tailor1125||0)>=5)return say(T1125.mx);if(!(await pay(300)))return;p.tailor1125=(p.tailor1125||0)+1;p.st.cha=Math.min(100,p.st.cha+1);await tell(`${L[2]} · ${SNk('cha')} +1`);},{dis:n>=5});
   add(L[3],()=>work(L[3],6+eff('cra')/15,hasProf('parttime')?1.5:1,'cra'),{day:1});}
  if(id==='station')add(L[4],()=>work(L[4],10+p.st.hp/10,hasProf('porter')?1.5:1,'hp'),{day:1});
  if(id==='theater'){
   add(`${L[5]} (${W[3]} +3)`,async()=>{if(!(await useDay()))return;grow('cha');p.fame=(p.fame||0)+3;p.money+=Math.round(20*(c.size||1));await spend(1,10);},{day:1});
   add(`${L[6]} (${fc(500)} · ${W[2]} +4)`,async()=>{if(!(await pay(500)))return;c.mind=cl((c.mind||0)+4);await tell(`${L[6]} · ${W[2]} +4`);});}
  if(id==='police'){if(typeof bountyWin==='function')add(L[7],()=>bountyWin());add(L[8],()=>work(L[8],9+p.st.str/12,1,'str'),{day:1});}
  if(id==='clean'){
   add(`${L[9]} (${fc(2000)} · ${W[1]} +8)`,async()=>{if(!(await pay(2000)))return;c.san=cl((c.san||0)+8);await tell(`${L[9]} · ${W[1]} +8`);});
   add(L[10],()=>work(L[10],7+p.st.hp/12,1,'hp'),{day:1});}
  if(id==='intel'&&typeof rumorRes==='function')add(`${L[11]} (${fc(300)})`,async()=>{if(!(await pay(300)))return;await rumorRes(c);},{day:1});
  if(id==='hospital')add(`${L[12]} (${fc(60)} · ${W[4]})`,async()=>{if(p.sta>=p.st.hp)return;if(!(await pay(60)))return;p.sta=p.st.hp;await tell(`${L[12]} · ${W[4]} ${p.sta}`);},{dis:p.sta>=p.st.hp});
  if(id==='school'){add(`${L[13]} (${fc(100)} · ${SNk('int')})`,()=>study(100,'int'),{day:1});add(L[14],()=>work(L[14],6+eff('int')/12,1,'int'),{day:1});}
  if(id==='factory')add(L[15],()=>work(L[15],9+eff('cra')/14,hasProf('parttime')?1.5:1,'cra'),{day:1});
 }catch(e){console.error(e)}return A;};}
"""
def body(lg):
    l, w, nm, mx, cur = T[lg]
    return MARK + CODE.replace('__T__', json.dumps({'l': l, 'w': w, 'nm': nm, 'mx': mx, 'cur': cur}, ensure_ascii=False))
def bak(f, sub):
    d = os.path.join(BK, sub); os.makedirs(d, exist_ok=True); dst = os.path.join(d, os.path.basename(f))
    if not os.path.exists(dst): shutil.copy2(f, dst)
targets = []
for root, sub in [(DEMO, 'demo'), (WEB, 'web')]:
    for f in sorted(glob.glob(os.path.join(root, 'game_*.js'))):
        if 'before' in f: continue
        targets.append((f, sub, re.search(r'game_([A-Za-z\-]+)\.js$', f).group(1)))
targets.append((os.path.join(WEB, 'bld1125.js'), 'web', 'ko'))
for f, sub, lg in targets:
    s = open(f, encoding='utf-8').read()
    if MARK in s: print('already', f); continue
    print(sub, lg)
    if go: bak(f, sub); open(f, 'w', encoding='utf-8').write(s.rstrip() + '\n;' + body(lg))
if go:
    for root, sub in [(DEMO, 'demo'), (WEB, 'web')]:
        for h in glob.glob(os.path.join(root, 'index*.html')):
            t = open(h, encoding='utf-8').read()
            t2 = re.sub(r'(game(?:_[A-Za-z\-]+)?\.js)\?v=\w+', r'\1?v=1125h', t); t2 = re.sub(r'(bld1125\.js)\?v=\w+', r'\1?v=1125h', t2)
            if t2 != t: open(h, 'w', encoding='utf-8').write(t2)
print('끝')
