/* ==== joseonfall1207.js (12/07 설계5, 사용자 지시): 한양이 함락돼도 조선은 안 끝난다 — 파천 · 근왕병 · 의병 · 마지막 고을까지
   예전: 한양을 점령하면 곧바로 becomeKing('반정') — 남은 조선 고을이 전부 내 것이 되어 너무 쉬웠다(game.js·army.js·corps.js 세 군데가 부름).
   지금: 한양을 점령해도(게다가 아직 조선 고을이 남아 있으면) 왕이 「파천」한다. becomeKing 을 감싸 가로챈다(기존 파일은 안 고침).
     · 행재소: 고증 순서(의주 → 강화 → 평양 → 공주 → 전주) 중 아직 조선 편인 고을, 없으면 한양에서 먼 큰 고을. 남한산성은 고을이 아니라 후보에서 뺐다.
     · 근왕병: 남은 조선 고을 병력 ×LOYALIST_MULT, 행재소는 ×COURT_MULT·성벽 +COURT_WALL.
     · 저항 사기: 남은 고을이 적을수록 nationMil('joseon') 이 올라간다(최대 +RESIST_MAX).
     · 의병: 내가 차지한 조선 고을은 달마다 RISING_P 확률(민심이 낮을수록)로 봉기해 조선이 되찾는다.
     · 행재소가 함락되면 CAPTURE_P 확률로 왕을 사로잡아 전쟁 끝, 아니면 다음 행재소로 또 파천.
     · 조선 고을이 마지막 하나까지 내 것이 되면(또는 왕을 사로잡으면) 비로소 기존 becomeKing('반정') 이 실행된다.
   플레이어가 조선 쪽(왕)일 때: 한양이 다른 나라 손에 떨어지면 「어디로 파천하시겠습니까」 대화 → 내 고을 중 하나로 옮기고 항전.
   판정 시점: passDays·monthly 가 끝난 뒤(공격은 하루를 쓰므로 곧바로 잡힌다).
   설계4 diplo1207 용: Fall1207.isActive() · Fall1207.courtId() · Fall1207.capitalFallen() — 한양 함락만으로 강화를 강요하지 못하게(행재소 왕과만 협상) 쓰면 된다.
   저장: G.butterfly.fall. 글 18개 언어. 수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇) */
(function () {
'use strict';
if (window.__FALL1207) return; window.__FALL1207 = true;

/* ---- 상수 ---- */
const COURT_PRIORITY = ['uiju', 'ganghwa', 'pyeongyang', 'gongju', 'jeonju'];   // 고증: 의주(선조)·강화(인조)·평양·공주(고종 구상)·전주
const LOYALIST_MULT = 1.3;            // 남은 조선 고을 병력 배율(파천 때 한 번 + 행재소 이전 때 새 행재소)
const COURT_MULT = 1.5, COURT_WALL = 10;
const RESIST_MAX = 0.6;               // 저항 사기: 남은 고을 0 에 가까울수록 nationMil('joseon') × (1 + 이 값 × (1 − 남은/처음))
const RISING_CD_MONTHS = 12, LOYALIST_CAP = 3;   // 12/08 외부 검토 1-3(설계7): 봉기한 고을은 12개월 다시 안 일어남 · 근왕병은 처음 병력의 3배까지만(이전마다 복리로 불던 것 막기)
const RISING_P = 0.05, RISING_MIND = 48, RISING_MIN_TROOPS = 300, RISING_PER_SIZE = 250;   // 의병 봉기(월, 민심이 RISING_MIND 미만인 내 조선 고을)   // 12/08 감시 결정(나): 위기감 — RISING_P 0.05
const CAPTURE_P = 0.30;               // 행재소를 함락했을 때 왕을 사로잡을 확률
const LANGS = (window.TJ_LANG_ORDER1210||['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar']);
const curLang = () => { try { return (typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : window.LANG) || 'ko'; } catch (e) { return window.LANG || 'ko'; } };
const pickT = s => { const a = String(s).split('|'); const i = LANGS.indexOf(curLang()); return a[i < 0 ? 1 : i] || a[1] || a[0]; };

/* ---- 글: {h} 한양(그 언어 이름) {c} {a} {b} 고을 {n} 개수 ---- */
const TX = {
 fled:`{h}이(가) 함락되자 임금이 {c}(으)로 파천했다! 조정은 행재소를 차리고 근왕병을 모은다. 도읍을 얻었어도 전쟁은 끝나지 않았다.|{h} has fallen, and the king flees to {c}! The court sets up a temporary palace and rallies loyalist troops. Taking the capital does not end the war.|{h}が陥落し、王は{c}へ播遷した！朝廷は行在所を設け、勤王兵を集める。都を得ても戦争は終わらない。|{h}陷落，国王迁往{c}！朝廷设立行在所并征集勤王军。占领都城并不意味着战争结束。|{h}陷落，國王遷往{c}！朝廷設立行在所並徵集勤王軍。佔領都城並不意味著戰爭結束。|¡{h} ha caído y el rey huye a {c}! La corte instala un palacio provisional y reúne tropas leales. Tomar la capital no pone fin a la guerra.|{h} caiu e o rei foge para {c}! A corte monta um palácio provisório e reúne tropas leais. Tomar a capital não encerra a guerra.|{h} ist gefallen, und der König flieht nach {c}! Der Hof richtet einen Notpalast ein und sammelt loyale Truppen. Die Hauptstadt zu nehmen beendet den Krieg nicht.|{h} est tombée et le roi fuit vers {c} ! La cour installe un palais provisoire et rallie des troupes loyales. Prendre la capitale ne met pas fin à la guerre.|{h} пал, король бежит в {c}! Двор устраивает временный дворец и собирает верные войска. Взятие столицы не означает конца войны.|{h} thất thủ, nhà vua chạy sang {c}! Triều đình lập hành cung tạm và chiêu mộ quân cần vương. Chiếm kinh đô chưa kết thúc chiến tranh.|{h} jatuh dan raja mengungsi ke {c}! Istana membangun istana sementara dan menghimpun pasukan setia. Merebut ibu kota tidak mengakhiri perang.|{h} düştü ve kral {c} şehrine kaçtı! Saray geçici bir saray kurup sadık birlikler topluyor. Başkenti almak savaşı bitirmez.|{h} upadło, a król ucieka do {c}! Dwór urządza tymczasowy pałac i zbiera lojalne wojska. Zdobycie stolicy nie kończy wojny.|{h} è caduta e il re fugge a {c}! La corte allestisce un palazzo provvisorio e raduna truppe fedeli. Prendere la capitale non pone fine alla guerra.|{h} упав, король тікає до {c}! Двір облаштовує тимчасовий палац і збирає вірні війська. Здобуття столиці не означає кінця війни.|{h}ล่มสลาย พระราชาเสด็จหนีไป {c}! ราชสำนักตั้งวังชั่วคราวและรวมทหารผู้จงรักภักดี การยึดเมืองหลวงไม่ได้ทำให้สงครามจบ|سقطت {h} ويفرّ الملك إلى {c}! تقيم البلاط قصرًا مؤقتًا وتجمع القوات الموالية. احتلال العاصمة لا ينهي الحرب.|{h} has fallen, and the king flees to {c}! The court sets up a temporary palace and rallies loyalist troops. Taking the capital does not end the war.|{h} has fallen, and the king flees to {c}! The court sets up a temporary palace and rallies loyalist troops. Taking the capital does not end the war.|{h} has fallen, and the king flees to {c}! The court sets up a temporary palace and rallies loyalist troops. Taking the capital does not end the war.|{h} has fallen, and the king flees to {c}! The court sets up a temporary palace and rallies loyalist troops. Taking the capital does not end the war.|{h} has fallen, and the king flees to {c}! The court sets up a temporary palace and rallies loyalist troops. Taking the capital does not end the war.|{h} has fallen, and the king flees to {c}! The court sets up a temporary palace and rallies loyalist troops. Taking the capital does not end the war.|{h} has fallen, and the king flees to {c}! The court sets up a temporary palace and rallies loyalist troops. Taking the capital does not end the war.|{h} has fallen, and the king flees to {c}! The court sets up a temporary palace and rallies loyalist troops. Taking the capital does not end the war.`,
 loyal:`남은 조선 고을 {n}곳에서 근왕병이 일어난다. 고을이 줄어들수록 저항은 더 거세진다.|Loyalist troops rise in the {n} remaining Joseon towns. The fewer towns remain, the fiercer the resistance.|残る朝鮮の{n}の邑で勤王兵が立ち上がる。邑が減るほど抵抗は激しくなる。|朝鲜剩余的{n}座城邑兴起勤王军。城邑越少，抵抗越顽强。|朝鮮剩餘的{n}座城邑興起勤王軍。城邑越少，抵抗越頑強。|En los {n} pueblos restantes de Joseon surgen tropas leales. Cuantos menos queden, más feroz será la resistencia.|Nas {n} cidades restantes de Joseon surgem tropas leais. Quanto menos restarem, mais feroz será a resistência.|In den {n} verbliebenen Städten Joseons erheben sich loyale Truppen. Je weniger übrig sind, desto erbitterter der Widerstand.|Des troupes loyales se lèvent dans les {n} villes restantes de Joseon. Moins il en reste, plus la résistance est féroce.|В {n} оставшихся городах Чосона поднимаются верные войска. Чем меньше городов, тем яростнее сопротивление.|Quân cần vương nổi lên ở {n} thành còn lại của Joseon. Càng ít thành, kháng cự càng quyết liệt.|Pasukan setia bangkit di {n} kota Joseon yang tersisa. Semakin sedikit kota, semakin sengit perlawanan.|Joseon'un kalan {n} kentinde sadık birlikler ayaklanıyor. Kent azaldıkça direniş sertleşir.|W {n} pozostałych miastach Joseon powstają lojalne oddziały. Im mniej miast, tym zacieklejszy opór.|Nelle {n} città rimaste di Joseon sorgono truppe fedeli. Meno città restano, più feroce è la resistenza.|У {n} містах Чосону, що лишилися, постають вірні війська. Чим менше міст, тим запекліший опір.|ทหารผู้จงรักภักดีลุกขึ้นใน {n} เมืองที่เหลือของโชซอน ยิ่งเหลือน้อย การต่อต้านยิ่งรุนแรง|تنهض قوات موالية في {n} مدن متبقية من جوسون. وكلما قلّت المدن اشتدّت المقاومة.|Loyalist troops rise in the {n} remaining Joseon towns. The fewer towns remain, the fiercer the resistance.|Loyalist troops rise in the {n} remaining Joseon towns. The fewer towns remain, the fiercer the resistance.|Loyalist troops rise in the {n} remaining Joseon towns. The fewer towns remain, the fiercer the resistance.|Loyalist troops rise in the {n} remaining Joseon towns. The fewer towns remain, the fiercer the resistance.|Loyalist troops rise in the {n} remaining Joseon towns. The fewer towns remain, the fiercer the resistance.|Loyalist troops rise in the {n} remaining Joseon towns. The fewer towns remain, the fiercer the resistance.|Loyalist troops rise in the {n} remaining Joseon towns. The fewer towns remain, the fiercer the resistance.|Loyalist troops rise in the {n} remaining Joseon towns. The fewer towns remain, the fiercer the resistance.`,
 relocate:`행재소 {a}이(가) 함락되자 임금이 다시 {b}(으)로 몸을 피했다. 남은 조선 고을 {n}곳.|With the court at {a} fallen, the king flees again to {b}. {n} Joseon towns remain.|行在所{a}が陥落し、王は再び{b}へ身を移した。残る朝鮮の邑は{n}。|行在所{a}陷落，国王再度逃往{b}。朝鲜还剩{n}座城邑。|行在所{a}陷落，國王再度逃往{b}。朝鮮還剩{n}座城邑。|Caída la corte en {a}, el rey huye de nuevo a {b}. Quedan {n} pueblos de Joseon.|Com a corte em {a} caída, o rei foge de novo para {b}. Restam {n} cidades de Joseon.|Nach dem Fall des Hofs in {a} flieht der König erneut nach {b}. {n} Städte Joseons bleiben.|La cour de {a} tombée, le roi fuit de nouveau vers {b}. Il reste {n} villes de Joseon.|После падения двора в {a} король снова бежит в {b}. Осталось городов Чосона: {n}.|Hành cung {a} thất thủ, nhà vua lại chạy sang {b}. Joseon còn {n} thành.|Setelah istana di {a} jatuh, raja mengungsi lagi ke {b}. Tersisa {n} kota Joseon.|{a} şehrindeki saray düşünce kral yine {b} şehrine kaçtı. Joseon'un {n} kenti kaldı.|Po upadku dworu w {a} król znów ucieka do {b}. Zostało {n} miast Joseon.|Caduta la corte a {a}, il re fugge di nuovo a {b}. Restano {n} città di Joseon.|Після падіння двору в {a} король знову тікає до {b}. Лишилося міст Чосону: {n}.|เมื่อราชสำนักที่ {a} ล่มสลาย พระราชาหนีต่อไปยัง {b} เหลือเมืองโชซอน {n} แห่ง|بعد سقوط البلاط في {a} يفرّ الملك مجددًا إلى {b}. تبقّت {n} مدن من جوسون.|With the court at {a} fallen, the king flees again to {b}. {n} Joseon towns remain.|With the court at {a} fallen, the king flees again to {b}. {n} Joseon towns remain.|With the court at {a} fallen, the king flees again to {b}. {n} Joseon towns remain.|With the court at {a} fallen, the king flees again to {b}. {n} Joseon towns remain.|With the court at {a} fallen, the king flees again to {b}. {n} Joseon towns remain.|With the court at {a} fallen, the king flees again to {b}. {n} Joseon towns remain.|With the court at {a} fallen, the king flees again to {b}. {n} Joseon towns remain.|With the court at {a} fallen, the king flees again to {b}. {n} Joseon towns remain.`,
 captured:`행재소 {c}에서 임금을 사로잡았다! 조선의 저항이 무너진다.|The king is captured at {c}! Joseon's resistance collapses.|行在所{c}で王を捕らえた！朝鮮の抵抗が崩れる。|在行在所{c}俘获国王！朝鲜的抵抗土崩瓦解。|在行在所{c}俘獲國王！朝鮮的抵抗土崩瓦解。|¡El rey es capturado en {c}! La resistencia de Joseon se derrumba.|O rei é capturado em {c}! A resistência de Joseon desmorona.|Der König wird in {c} gefangen genommen! Joseons Widerstand bricht zusammen.|Le roi est capturé à {c} ! La résistance de Joseon s'effondre.|Король взят в плен в {c}! Сопротивление Чосона рушится.|Bắt được nhà vua ở {c}! Sự kháng cự của Joseon sụp đổ.|Raja tertangkap di {c}! Perlawanan Joseon runtuh.|Kral {c} şehrinde yakalandı! Joseon'un direnişi çöküyor.|Król zostaje pojmany w {c}! Opór Joseon się załamuje.|Il re è catturato a {c}! La resistenza di Joseon crolla.|Короля схоплено в {c}! Опір Чосону руйнується.|จับพระราชาได้ที่ {c}! การต่อต้านของโชซอนพังทลาย|أُسر الملك في {c}! تنهار مقاومة جوسون.|The king is captured at {c}! Joseon's resistance collapses.|The king is captured at {c}! Joseon's resistance collapses.|The king is captured at {c}! Joseon's resistance collapses.|The king is captured at {c}! Joseon's resistance collapses.|The king is captured at {c}! Joseon's resistance collapses.|The king is captured at {c}! Joseon's resistance collapses.|The king is captured at {c}! Joseon's resistance collapses.|The king is captured at {c}! Joseon's resistance collapses.`,
 rising:`{c}에서 의병이 봉기해 조선이 고을을 되찾았다!|Righteous militia rise in {c} and Joseon retakes the town!|{c}で義兵が蜂起し、朝鮮が邑を取り戻した！|{c}义兵起事，朝鲜夺回了城邑！|{c}義兵起事，朝鮮奪回了城邑！|¡La milicia justiciera se alza en {c} y Joseon recupera el pueblo!|A milícia justiceira se levanta em {c} e Joseon retoma a cidade!|In {c} erhebt sich die Bürgerwehr, und Joseon erobert die Stadt zurück!|La milice des justes se soulève à {c} et Joseon reprend la ville !|В {c} поднимается народное ополчение, и Чосон возвращает город!|Nghĩa binh nổi dậy ở {c}, Joseon giành lại thành!|Laskar rakyat bangkit di {c} dan Joseon merebut kembali kota!|{c} şehrinde gönüllü milisler ayaklandı ve Joseon kenti geri aldı!|W {c} powstaje pospolite ruszenie i Joseon odzyskuje miasto!|La milizia dei giusti insorge a {c} e Joseon riprende la città!|У {c} повстає народне ополчення, і Чосон повертає місто!|ทหารอาสาลุกขึ้นที่ {c} และโชซอนยึดเมืองคืน!|تنهض ميليشيا الأهالي في {c} وتستعيد جوسون المدينة!|Righteous militia rise in {c} and Joseon retakes the town!|Righteous militia rise in {c} and Joseon retakes the town!|Righteous militia rise in {c} and Joseon retakes the town!|Righteous militia rise in {c} and Joseon retakes the town!|Righteous militia rise in {c} and Joseon retakes the town!|Righteous militia rise in {c} and Joseon retakes the town!|Righteous militia rise in {c} and Joseon retakes the town!|Righteous militia rise in {c} and Joseon retakes the town!`,
 pq:`{h}이(가) 적의 손에 떨어졌다! 임금께서는 어디로 파천하시겠습니까?|{h} has fallen to the enemy! Where will the king take refuge?|{h}が敵の手に落ちた！王はどこへ播遷なさるか？|{h}落入敌手！国王要迁往何处？|{h}落入敵手！國王要遷往何處？|¡{h} ha caído en manos enemigas! ¿Adónde se refugiará el rey?|{h} caiu nas mãos do inimigo! Para onde o rei se refugiará?|{h} ist in Feindeshand gefallen! Wohin soll der König fliehen?|{h} est tombée aux mains de l'ennemi ! Où le roi se réfugiera-t-il ?|{h} пал под натиском врага! Куда укроется король?|{h} rơi vào tay địch! Nhà vua sẽ lánh nạn ở đâu?|{h} jatuh ke tangan musuh! Ke mana raja akan mengungsi?|{h} düşmanın eline geçti! Kral nereye sığınacak?|{h} wpadło w ręce wroga! Dokąd schroni się król?|{h} è caduta in mano nemica! Dove si rifugerà il re?|{h} упав під ударом ворога! Куди сховається король?|{h}ตกอยู่ในมือศัตรู! พระราชาจะเสด็จลี้ภัยไปที่ใด?|سقطت {h} في يد العدو! إلى أين سيلجأ الملك؟|{h} has fallen to the enemy! Where will the king take refuge?|{h} has fallen to the enemy! Where will the king take refuge?|{h} has fallen to the enemy! Where will the king take refuge?|{h} has fallen to the enemy! Where will the king take refuge?|{h} has fallen to the enemy! Where will the king take refuge?|{h} has fallen to the enemy! Where will the king take refuge?|{h} has fallen to the enemy! Where will the king take refuge?|{h} has fallen to the enemy! Where will the king take refuge?`,
 pdone:`임금이 {c}(으)로 파천해 행재소를 차렸다. 조정은 흩어지지 않고 항전을 이어 간다.|The king takes refuge in {c} and sets up a temporary palace. The court holds together and keeps fighting.|王は{c}へ播遷して行在所を設けた。朝廷は散らず、抗戦を続ける。|国王迁往{c}设行在所，朝廷不散，继续抗战。|國王遷往{c}設行在所，朝廷不散，繼續抗戰。|El rey se refugia en {c} y establece una corte provisional. La corte se mantiene unida y sigue luchando.|O rei se refugia em {c} e monta uma corte provisória. A corte se mantém unida e continua lutando.|Der König flieht nach {c} und richtet einen Notpalast ein. Der Hof hält zusammen und kämpft weiter.|Le roi se réfugie à {c} et y installe une cour provisoire. La cour tient bon et poursuit le combat.|Король укрывается в {c} и устраивает временный дворец. Двор не распадается и продолжает борьбу.|Nhà vua lánh về {c} và lập hành cung. Triều đình không tan rã, tiếp tục kháng chiến.|Raja mengungsi ke {c} dan membangun istana sementara. Istana tetap utuh dan terus berjuang.|Kral {c} şehrine sığınıp geçici saray kurdu. Saray dağılmadan direnişi sürdürüyor.|Król chroni się w {c} i urządza tymczasowy pałac. Dwór trzyma się razem i walczy dalej.|Il re si rifugia a {c} e allestisce una corte provvisoria. La corte resta unita e continua a combattere.|Король укривається в {c} і облаштовує тимчасовий палац. Двір не розпадається й продовжує боротьбу.|พระราชาเสด็จลี้ภัยไป {c} และตั้งวังชั่วคราว ราชสำนักไม่แตกสลายและสู้ต่อ|لجأ الملك إلى {c} وأقام قصرًا مؤقتًا. يبقى البلاط متماسكًا ويواصل القتال.|The king takes refuge in {c} and sets up a temporary palace. The court holds together and keeps fighting.|The king takes refuge in {c} and sets up a temporary palace. The court holds together and keeps fighting.|The king takes refuge in {c} and sets up a temporary palace. The court holds together and keeps fighting.|The king takes refuge in {c} and sets up a temporary palace. The court holds together and keeps fighting.|The king takes refuge in {c} and sets up a temporary palace. The court holds together and keeps fighting.|The king takes refuge in {c} and sets up a temporary palace. The court holds together and keeps fighting.|The king takes refuge in {c} and sets up a temporary palace. The court holds together and keeps fighting.|The king takes refuge in {c} and sets up a temporary palace. The court holds together and keeps fighting.`,
 pnone:`더 피할 고을이 없다. {h}에서 끝까지 버티기로 한다.|There is no town left to flee to. You resolve to hold {h} to the end.|もう逃れる邑がない。{h}で最後まで持ちこたえる。|已无可退之城，决意死守{h}。|已無可退之城，決意死守{h}。|No queda ningún pueblo adonde huir. Decides resistir en {h} hasta el final.|Não resta cidade para onde fugir. Você decide resistir em {h} até o fim.|Es gibt keine Stadt mehr zur Flucht. Ihr beschließt, {h} bis zum Ende zu halten.|Il ne reste aucune ville où fuir. Vous décidez de tenir {h} jusqu'au bout.|Бежать больше некуда. Вы решаете держать {h} до конца.|Không còn thành nào để chạy. Bạn quyết giữ {h} đến cùng.|Tak ada kota lagi untuk mengungsi. Anda memutuskan bertahan di {h} hingga akhir.|Kaçacak kent kalmadı. {h} şehrini sonuna kadar savunmaya karar verdiniz.|Nie ma już miasta, do którego można uciec. Postanawiasz bronić {h} do końca.|Non resta alcuna città in cui fuggire. Decidi di difendere {h} fino alla fine.|Тікати більше нікуди. Ви вирішуєте обороняти {h} до кінця.|ไม่มีเมืองให้หนีอีกแล้ว ท่านตัดสินใจรักษา {h} จนถึงที่สุด|لا توجد مدينة أخرى للفرار إليها. تقرّر الصمود في {h} حتى النهاية.|There is no town left to flee to. You resolve to hold {h} to the end.|There is no town left to flee to. You resolve to hold {h} to the end.|There is no town left to flee to. You resolve to hold {h} to the end.|There is no town left to flee to. You resolve to hold {h} to the end.|There is no town left to flee to. You resolve to hold {h} to the end.|There is no town left to flee to. You resolve to hold {h} to the end.|There is no town left to flee to. You resolve to hold {h} to the end.|There is no town left to flee to. You resolve to hold {h} to the end.`
};
window.__FALL1207_TX = TX;
/* 한국어 조사 자동 선택: 「X이(가)」「X(으)로」 를 앞 글자의 받침으로 가른다(다른 언어 글엔 해당 표기가 없어 그대로 통과) */
const HANGUL_BASE = 0xAC00, HANGUL_END = 0xD7A3, JONG_COUNT = 28, JONG_RIEUL = 8;   // 유니코드 한글 음절 계산 상수
const jong = ch => { const c = ch ? ch.charCodeAt(0) : 0; return (c >= HANGUL_BASE && c <= HANGUL_END) ? (c - HANGUL_BASE) % JONG_COUNT : -1; };   // -1 = 한글 아님
const josa = str => str
  .replace(/(.)이\(가\)/g, (m, ch) => { const j = jong(ch); return ch + (j > 0 ? '이' : j === 0 ? '가' : '이(가)'); })
  .replace(/(.)\(으\)로/g, (m, ch) => { const j = jong(ch); return ch + (j > 0 && j !== JONG_RIEUL ? '으로' : j >= 0 ? '로' : '(으)로'); });
const X = (k, o) => josa(String(pickT(TX[k])).replace(/\{(\w+)\}/g, (m, n) => (o && o[n] != null ? o[n] : m)));

/* ---- 도우미 ---- */
const E = (n, d) => { try { if (window.Achv1207) window.Achv1207.event(n, d); } catch (e) {} };   // 업적(achv1207.js)
const monthIdx = () => (G.y || 0) * 12 + (G.m || 0);
const news = s => { try { if (G && Array.isArray(G.news)) G.news.push(s); } catch (e) {} };
const picS = async (k, m, once) => { try { if (window.EvPic1209) await window.EvPic1209.show(k, m, once); } catch (e) {} };
const sayS = async s => { try { if (typeof say === 'function') await say(s); } catch (e) {} };
const cityName = id => (G.cities && G.cities[id] ? (G.cities[id].name || id) : id);
const joseonCities = () => Object.values(G.cities || {}).filter(c => c && c.owner === 'joseon');
const wasJoseon = c => !!c && (c.nation === 'joseon' || c.nation == null);
function st() {
  if (typeof G === 'undefined' || !G) return null;
  if (!G.butterfly || typeof G.butterfly !== 'object') G.butterfly = {};
  if (!G.butterfly.fall || typeof G.butterfly.fall !== 'object') G.butterfly.fall = {};
  const s = G.butterfly.fall;
  if (typeof s.on !== 'number') s.on = 0;          // 1 = 왕이 도망 다니는 중(조선 저항)
  if (typeof s.court !== 'string') s.court = '';    // 지금 행재소 고을 id
  if (typeof s.total0 !== 'number') s.total0 = 0;   // 파천 시작 때 조선 고을 수(저항 사기 기준)
  if (typeof s.pfled !== 'number') s.pfled = 0;     // 플레이어(조선 왕)가 파천했는가
  if (typeof s.pcourt !== 'string') s.pcourt = '';
  return s;
}
function dist(a, b) { const R = x => x * Math.PI / 180, dLa = R((b.lat || 0) - (a.lat || 0)), dLo = R((b.lon || b.lng || 0) - (a.lon || a.lng || 0)); const h = Math.sin(dLa / 2) ** 2 + Math.cos(R(a.lat || 0)) * Math.cos(R(b.lat || 0)) * Math.sin(dLo / 2) ** 2; return 2 * Math.asin(Math.min(1, Math.sqrt(h))) * 6371; }
/* 행재소 고르기: 고증 순서 우선, 없으면 한양에서 멀고 큰 고을 */
function pickCourt(excludeId) {
  const left = joseonCities().filter(c => c.id !== excludeId); if (!left.length) return null;
  for (const id of COURT_PRIORITY) { const c = left.find(x => x.id === id); if (c) return c; }
  const hy = G.cities && G.cities.hanyang || left[0];
  return left.slice().sort((a, b) => (dist(hy, b) + (b.size || 1) * 20) - (dist(hy, a) + (a.size || 1) * 20))[0];
}
function boost(c, mult, wall) {
  const s = st(); let cap = Infinity;
  if (s) { if (!s.base || typeof s.base !== 'object') s.base = {}; if (s.base[c.id] == null) s.base[c.id] = c.soldiers || 0; if (s.base[c.id] > 0) cap = s.base[c.id] * LOYALIST_CAP; }
  c.soldiers = Math.min(Math.max(c.soldiers || 0, cap), Math.round((c.soldiers || 0) * mult)); if (wall) c.wall = Math.min(100, (c.wall || 0) + wall);
}

/* ---- 1) 한양 함락 → 파천(becomeKing 가로채기) ---- */
async function startFall() {
  const s = st(), hy = G.cities.hanyang, court = pickCourt('hanyang'); if (!court) return false;
  s.on = 1; s.court = court.id; s.total0 = Math.max(joseonCities().length + 1, Object.values(G.cities).filter(wasJoseon).length);
  for (const c of joseonCities()) boost(c, LOYALIST_MULT, 0);
  boost(court, COURT_MULT / LOYALIST_MULT, COURT_WALL);
  const m1 = X('fled', { h: hy.name || 'hanyang', c: court.name || court.id }), m2 = X('loyal', { n: joseonCities().length });
  E('fall_start'); news('!' + m1); news(m2); await picS('fall_fled', m1); await sayS(m1); await picS('fall_loyal', m2); await sayS(m2); return true;
}
let ORIG_BK = null;
if (typeof becomeKing === 'function' && !becomeKing.__fall1207) {
  const _bk = becomeKing; ORIG_BK = _bk;
  const w = async function (how) {
    try {
      const hy = G && G.cities && G.cities.hanyang;
      if (how === '반정' && !G.king && hy && hy.owner === 'player' && !st().on && joseonCities().length > 0) { if (await startFall()) return; }
    } catch (e) { console.error(e); }
    return _bk.apply(this, arguments);
  };
  w.__fall1207 = true; window.becomeKing = becomeKing = w;
}
/* ---- 2) 저항 사기: 남은 고을이 적을수록 조선군이 강하다 ---- */
if (typeof nationMil === 'function' && !nationMil.__fall1207) {
  const _nm = nationMil;
  const w = function (id) {
    const v = _nm.apply(this, arguments);
    try { if (id === 'joseon') { const s = G && G.butterfly && G.butterfly.fall; if (s && s.on && s.total0 > 0) return v * (1 + RESIST_MAX * (1 - Math.min(1, joseonCities().length / s.total0))); } } catch (e) {}
    return v;
  };
  w.__fall1207 = true; window.nationMil = nationMil = w;
}
/* ---- 3) 매번(하루·한 달이 지난 뒤): 행재소 함락 · 마지막 고을 · 플레이어 왕의 파천 ---- */
let busy = false;
async function finish(captured) {
  const s = st(); s.on = 0; const court = s.court; s.court = '';
  E(captured ? 'fall_king' : 'fall_last');
  if (captured) { const m = X('captured', { c: cityName(court) }); news('!' + m); await picS('fall_captured', m); await sayS(m); }
  if (typeof ORIG_BK === 'function') await ORIG_BK('반정');   // 이제야 기존 「반정 성공」(남은 조선 고을이 내 것이 됨)
}
async function check() {
  if (busy || typeof G === 'undefined' || !G || !G.cities) return; busy = true;
  try {
    const s = st();
    if (s.on && !G.king) {
      const left = joseonCities();
      if (!left.length) { await finish(false); return; }
      const court = G.cities[s.court];
      if (!court || court.owner !== 'joseon') {                       // 행재소 함락
        if (Math.random() < CAPTURE_P) { await finish(true); return; }
        const nx = pickCourt(s.court), prev = cityName(s.court);
        if (nx) { s.court = nx.id; boost(nx, LOYALIST_MULT, COURT_WALL); const m = X('relocate', { a: prev, b: nx.name || nx.id, n: left.length }); news('!' + m); await sayS(m); }
      }
    }
    // 플레이어가 조선 왕인데 한양이 다른 나라 손에 떨어짐 → 파천 대화(한 번)
    if (G.king && G.p && !s.pfled) {
      const hy = G.cities.hanyang;
      if (hy && hy.owner !== 'player' && hy.owner !== 'joseon') {
        s.pfled = 1;
        const mine = Object.values(G.cities).filter(c => c.owner === 'player' && c.id !== 'hanyang');
        if (!mine.length) { const m = X('pnone', { h: hy.name || 'hanyang' }); news(m); await sayS(m); }
        else {
          const order = COURT_PRIORITY.map(id => mine.find(c => c.id === id)).filter(Boolean).concat(mine.filter(c => COURT_PRIORITY.indexOf(c.id) < 0));
          const cands = order.slice(0, 4);
          const k = typeof ask === 'function' ? await ask(X('pq', { h: hy.name || 'hanyang' }), cands.map(c => c.name || c.id)) : 0;
          const c = cands[(typeof k === 'number' && k >= 0 && k < cands.length) ? k : 0];
          s.pcourt = c.id; G.p.city = c.id; boost(c, COURT_MULT, COURT_WALL);
          E('pfled'); const m = X('pdone', { c: c.name || c.id }); news('!' + m); await sayS(m);
        }
      }
    }
  } catch (e) { console.error(e); }
  finally { busy = false; }
}
if (typeof passDays === 'function' && !passDays.__fall1207) {
  const _pd = passDays;
  const w = async function () { const r = await _pd.apply(this, arguments); try { await check(); } catch (e) {} return r; };
  w.__fall1207 = true; window.passDays = passDays = w;
}
/* ---- 4) 달마다: 의병 봉기 + 검사 ---- */
function monthlyFall() {
  const s = st(); if (!s || !G.cities) return;
  if (s.on && !G.king) {
    for (const c of Object.values(G.cities)) {
      const cd = s.risingCd && typeof s.risingCd === 'object' ? s.risingCd : (s.risingCd = {});
      if (c.owner === 'player' && wasJoseon(c) && (c.mind || 0) < RISING_MIND && monthIdx() - (cd[c.id] != null ? cd[c.id] : -999) >= RISING_CD_MONTHS && Math.random() < RISING_P) {
        cd[c.id] = monthIdx(); c.owner = 'joseon'; c.soldiers = Math.max(RISING_MIN_TROOPS, (c.size || 1) * RISING_PER_SIZE); c.mind = 50;
        E('rising'); { const rm = X('rising', { c: c.name || c.id }); news('!' + rm); picS('fall_rising', rm, true); }
      }
    }
  }
}
if (typeof monthly === 'function' && !monthly.__fall1207) {
  const _mo = monthly;
  const w = function () { const r = _mo.apply(this, arguments); const go = () => { try { monthlyFall(); } catch (e) { console.error(e); } };
    if (r && typeof r.then === 'function') return r.then(v => { go(); return v; }); go(); return r; };
  w.__fall1207 = true; window.monthly = monthly = w;
}
window.Fall1207 = {
  state: st, check, startFall, pickCourt,
  isActive: () => { const s = G && G.butterfly && G.butterfly.fall; return !!(s && s.on); },
  courtId: () => { const s = G && G.butterfly && G.butterfly.fall; return s && s.court ? s.court : null; },
  capitalFallen: () => !!(G && G.cities && G.cities.hanyang && G.cities.hanyang.owner !== 'joseon' && G.cities.hanyang.owner !== 'player') || !!(G && G.butterfly && G.butterfly.fall && G.butterfly.fall.on),
  remaining: () => joseonCities().length,
  consts: { COURT_PRIORITY, LOYALIST_MULT, COURT_MULT, COURT_WALL, RESIST_MAX, RISING_P, RISING_MIND, RISING_CD_MONTHS, LOYALIST_CAP, CAPTURE_P }
};
})();
