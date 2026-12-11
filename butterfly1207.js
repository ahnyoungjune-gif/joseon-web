/* ==== butterfly1207.js (12/07 설계3, 미구현 시스템 5): 나비효과 엔진 — 역사 이탈도·기술 격차·대체역사 분기·종반 위기 판정
   저장 키는 G.butterfly 만: { divergence 0~100, techGap, rivalGap, flags:{}, crisis:[] } — 옛 저장에 없으면 기본값으로 채움.
   원칙
   - 기존 코드는 고치지 않고 감싼다: finishTech·monthly 감싸기, events.js 의 HEV(역사 사건) 의 fx 감싸기. techs.js 는 읽기만(고치지 않음).
   - 조건이 안 맞으면 원래 역사대로(원래 fx 그대로 실행).
   - 종반 위기는 「판정」만 한다. 전투 연출은 설계1, 외교 반응은 설계4 가 window.onButterflyCrisis1207 / Butterfly1207.on 으로 받는다.
   - 수치는 아래 상수표 한 곳 // 결정 대기(밸런스: 마스터봇) */
(function () {
  'use strict';
  if (window.__BF1207) return; window.__BF1207 = true;

  const DIV_MAX = 100;                 // 역사 이탈도 상한
  const LEAD_CAP_YEARS = 150;          // 한 기술이 역사보다 앞선 해 수 상한(이 이상은 같은 취급)
  const DIV_PER_TECH = 8;              // 핵심 기술 1개가 최대로 올리는 이탈도(앞선 해 수에 비례)
  const RIVAL_CATCHUP_PER_YEAR = 6;    // 열강이 매해 줄이는 기술 격차(해 수)
  const IMJIN_MIN_DIV = 10;            // 임진왜란 조기 격퇴 분기에 필요한 이탈도
  const FLAG_DIV = { imjin_early: 8, famine_beaten: 8, industry18: 12 }; // 대체역사 달성 시 이탈도 가산
  const IMJIN_HOPE = 5, FAMINE_HOPE = 4, INDUSTRY_HOPE = 6;
  const CRISIS_COALITION = { div: 60, gap: 120 };  // ① 열강 대연합 침공
  const CRISIS_PLAGUE = { y: 1900, div: 40 };      // ② 초거대 전염병·기후 대격변
  const CRISIS_TIMEWARP = { y: 1990, div: 70 };    // ③ 미래 시간교란 세력

  /* 핵심 기술 id → 역사에서 나온 해. techs.js 의 id 를 읽기만 한다. */
  const KEY_TECHS = { gunpowder: 1250, smallpox: 1796, steam: 1769, steamship: 1807, railroad: 1825, telegraph: 1844, industry: 1760, electric: 1879, vaccine: 1796, penicillin: 1928 };
  /* 대체역사 조건 기술 */
  const FAMINE_TECHS = ['compost', 'greenhouse'];   // 윤작·온실 둘 다
  const IMJIN_TECHS = ['gunpowder'];

  /* ---- 글: 18개 언어. 키: imjinNews imjinSay famAlt famOrig famName famBrief indAlt indOrig indName indBrief crisisPre cCoal cPlague cTime ---- */
  const TXB = {
    ko: { imjinNews: '부산 대첩: 화약 무기를 갖춘 조선이 왜군을 상륙 전에 무찔렀다. 왜의 정권이 흔들린다.', imjinSay: '【대체역사 · 부산 대첩】 미리 갖춘 화약 무기로 왜군을 바다에서 막았다.', famAlt: '윤작과 온실 덕에 경신대기근을 넘겼다. 인구가 늘고 북쪽 개척 이야기가 나온다.', famOrig: '경신대기근: 흉년으로 굶는 백성이 늘었다.', famName: '경신대기근', famBrief: '가뭄과 냉해로 흉년이 든다.', indAlt: '조선의 증기기관 소문이 퍼져 서양 열강이 극동의 신흥 강국으로 본다. 첩자가 드나든다.', indOrig: '서양에서 증기기관과 공장이 퍼지고 있다는 소문이 들린다.', indName: '서양의 산업혁명', indBrief: '서양에서 증기기관이 돌기 시작한다.', crisisPre: '종반 위기: ', cCoal: '열강 대연합이 극동으로 움직인다', cPlague: '초거대 전염병·기후 대격변이 닥친다', cTime: '미래 시간교란 세력이 나타난다' },
    en: { imjinNews: 'Battle of Busan: Joseon, armed with gunpowder weapons, crushed the Japanese before they landed. Their regime wavers.', imjinSay: '[Alternate history · Battle of Busan] Gunpowder weapons prepared in advance stopped the invaders at sea.', famAlt: 'Crop rotation and greenhouses carried you through the Great Famine of 1670. The population grows and talk of northern expansion begins.', famOrig: 'Great Famine of 1670: the harvest fails and more people go hungry.', famName: 'Great Famine of 1670', famBrief: 'Drought and cold bring a poor harvest.', indAlt: 'Word of Joseon\'s steam engines spreads, and Western powers see a rising empire in the Far East. Spies come and go.', indOrig: 'Rumors reach you that steam engines and factories are spreading in the West.', indName: 'The Industrial Revolution in the West', indBrief: 'Steam engines begin to turn in the West.', crisisPre: 'Late-game crisis: ', cCoal: 'A grand coalition of powers moves on the Far East', cPlague: 'A mega-plague and climate catastrophe strike', cTime: 'A future time-disruption force appears' },
    ja: { imjinNews: '釜山大捷：火薬兵器を備えた朝鮮が、倭軍を上陸前に打ち破った。倭の政権が揺らぐ。', imjinSay: '【もう一つの歴史・釜山大捷】あらかじめ備えた火薬兵器で、倭軍を海で食い止めた。', famAlt: '輪作と温室のおかげで庚申大飢饉を乗り越えた。人口が増え、北方開拓の話が出る。', famOrig: '庚申大飢饉：凶作で飢える民が増えた。', famName: '庚申大飢饉', famBrief: '干ばつと冷害で凶作となる。', indAlt: '朝鮮の蒸気機関の噂が広まり、西洋列強は極東の新興強国とみなす。間者が出入りする。', indOrig: '西洋で蒸気機関と工場が広がっているという噂が聞こえる。', indName: '西洋の産業革命', indBrief: '西洋で蒸気機関が回り始める。', crisisPre: '終盤の危機：', cCoal: '列強の大連合が極東へ動く', cPlague: '超巨大疫病と気候大変動が襲う', cTime: '未来の時間攪乱勢力が現れる' },
    'zh-CN': { imjinNews: '釜山大捷：装备火药武器的朝鲜在倭军登陆前将其击溃，倭国政权动摇。', imjinSay: '【另一种历史·釜山大捷】预先备好的火药武器把倭军挡在了海上。', famAlt: '凭轮作与温室渡过了庚申大饥荒。人口增长，开拓北方之议渐起。', famOrig: '庚申大饥荒：歉收，挨饿的百姓增多。', famName: '庚申大饥荒', famBrief: '干旱与寒害造成歉收。', indAlt: '朝鲜蒸汽机的传闻传开，西方列强视其为远东新兴强国，间谍纷至沓来。', indOrig: '听说西方的蒸汽机和工厂正在蔓延。', indName: '西方工业革命', indBrief: '西方的蒸汽机开始转动。', crisisPre: '终局危机：', cCoal: '列强大联盟向远东进发', cPlague: '超大瘟疫与气候巨变来袭', cTime: '未来时间扰乱势力出现' },
    'zh-TW': { imjinNews: '釜山大捷：裝備火藥武器的朝鮮在倭軍登陸前將其擊潰，倭國政權動搖。', imjinSay: '【另一種歷史·釜山大捷】預先備好的火藥武器把倭軍擋在了海上。', famAlt: '憑輪作與溫室渡過了庚申大饑荒。人口增長，開拓北方之議漸起。', famOrig: '庚申大饑荒：歉收，挨餓的百姓增多。', famName: '庚申大饑荒', famBrief: '乾旱與寒害造成歉收。', indAlt: '朝鮮蒸汽機的傳聞傳開，西方列強視其為遠東新興強國，間諜紛至沓來。', indOrig: '聽說西方的蒸汽機和工廠正在蔓延。', indName: '西方工業革命', indBrief: '西方的蒸汽機開始轉動。', crisisPre: '終局危機：', cCoal: '列強大聯盟向遠東進發', cPlague: '超大瘟疫與氣候巨變來襲', cTime: '未來時間擾亂勢力出現' },
    ar: { imjinNews: 'معركة بوسان: هزمت جوسون المسلّحة بأسلحة البارود الغزاة قبل نزولهم، وتزعزع حكمهم.', imjinSay: '[تاريخ بديل · معركة بوسان] أسلحة البارود المعدّة مسبقًا أوقفت الغزاة في البحر.', famAlt: 'بفضل تدوير المحاصيل والبيوت الزجاجية تجاوزتَ المجاعة الكبرى لعام 1670. يزداد السكان ويبدأ الحديث عن التوسع شمالًا.', famOrig: 'المجاعة الكبرى لعام 1670: فشل الحصاد وازداد الجائعون.', famName: 'المجاعة الكبرى 1670', famBrief: 'الجفاف والبرد يُفسدان الحصاد.', indAlt: 'ينتشر خبر محركات جوسون البخارية، وتراها القوى الغربية قوة صاعدة في الشرق الأقصى. الجواسيس يتوافدون.', indOrig: 'تصلك شائعات عن انتشار المحركات البخارية والمصانع في الغرب.', indName: 'الثورة الصناعية في الغرب', indBrief: 'المحركات البخارية تبدأ بالدوران في الغرب.', crisisPre: 'أزمة المرحلة الأخيرة: ', cCoal: 'تحالف القوى الكبرى يتحرك نحو الشرق الأقصى', cPlague: 'وباء هائل وكارثة مناخية تضرب', cTime: 'تظهر قوة تعبث بالزمن من المستقبل' },
    de: { imjinNews: 'Schlacht von Busan: Das mit Schießpulverwaffen gerüstete Joseon schlug die Japaner vor der Landung. Ihr Regime wankt.', imjinSay: '[Alternative Geschichte · Schlacht von Busan] Rechtzeitig bereitgestellte Schießpulverwaffen hielten die Invasoren auf See auf.', famAlt: 'Fruchtwechsel und Gewächshäuser brachten Euch durch die Große Hungersnot von 1670. Die Bevölkerung wächst, Pläne für den Norden entstehen.', famOrig: 'Große Hungersnot von 1670: Die Ernte fällt aus, mehr Menschen hungern.', famName: 'Große Hungersnot 1670', famBrief: 'Dürre und Kälte bringen Missernten.', indAlt: 'Die Kunde von Joseons Dampfmaschinen verbreitet sich; der Westen sieht ein aufstrebendes Reich im Fernen Osten. Spione kommen und gehen.', indOrig: 'Gerüchte erreichen Euch: Im Westen verbreiten sich Dampfmaschinen und Fabriken.', indName: 'Industrielle Revolution im Westen', indBrief: 'Im Westen beginnen sich Dampfmaschinen zu drehen.', crisisPre: 'Krise der Endphase: ', cCoal: 'Eine große Koalition der Mächte zieht gegen den Fernen Osten', cPlague: 'Eine Mega-Seuche und Klimakatastrophe brechen herein', cTime: 'Eine Zeitstörer-Macht aus der Zukunft erscheint' },
    es: { imjinNews: 'Batalla de Busan: Joseon, armada con pólvora, aplastó a los japoneses antes del desembarco. Su régimen vacila.', imjinSay: '[Historia alternativa · Batalla de Busan] Las armas de pólvora preparadas de antemano detuvieron a los invasores en el mar.', famAlt: 'La rotación de cultivos y los invernaderos te salvaron de la Gran Hambruna de 1670. La población crece y surge el deseo de expandirse al norte.', famOrig: 'Gran Hambruna de 1670: la cosecha fracasa y más gente pasa hambre.', famName: 'Gran Hambruna de 1670', famBrief: 'La sequía y el frío arruinan la cosecha.', indAlt: 'Se extiende el rumor de las máquinas de vapor de Joseon y Occidente ve un imperio emergente en Extremo Oriente. Llegan espías.', indOrig: 'Te llegan rumores de que las máquinas de vapor y las fábricas se extienden por Occidente.', indName: 'La Revolución Industrial en Occidente', indBrief: 'En Occidente empiezan a girar las máquinas de vapor.', crisisPre: 'Crisis de fin de partida: ', cCoal: 'Una gran coalición de potencias se mueve hacia Extremo Oriente', cPlague: 'Golpean una megaplaga y una catástrofe climática', cTime: 'Aparece una fuerza de distorsión temporal del futuro' },
    fr: { imjinNews: 'Bataille de Busan : la Joseon, dotée d\'armes à poudre, écrase les Japonais avant leur débarquement. Leur régime vacille.', imjinSay: '[Histoire alternative · Bataille de Busan] Les armes à poudre préparées d\'avance ont arrêté les envahisseurs en mer.', famAlt: 'La rotation des cultures et les serres vous ont fait traverser la Grande Famine de 1670. La population croît et l\'on parle d\'expansion vers le nord.', famOrig: 'Grande Famine de 1670 : la récolte échoue et la faim gagne.', famName: 'Grande Famine de 1670', famBrief: 'Sécheresse et froid ruinent les récoltes.', indAlt: 'La rumeur des machines à vapeur de la Joseon se répand et l\'Occident voit un empire montant en Extrême-Orient. Les espions affluent.', indOrig: 'Des rumeurs disent que machines à vapeur et usines se multiplient en Occident.', indName: 'La révolution industrielle en Occident', indBrief: 'En Occident, les machines à vapeur se mettent à tourner.', crisisPre: 'Crise de fin de partie : ', cCoal: 'Une grande coalition de puissances marche vers l\'Extrême-Orient', cPlague: 'Une méga-épidémie et une catastrophe climatique frappent', cTime: 'Une force de perturbation temporelle venue du futur apparaît' },
    id: { imjinNews: 'Pertempuran Busan: Joseon yang bersenjata mesiu menghancurkan pasukan Jepang sebelum mendarat. Rezim mereka goyah.', imjinSay: '[Sejarah alternatif · Pertempuran Busan] Senjata mesiu yang disiapkan lebih awal menahan penyerbu di laut.', famAlt: 'Rotasi tanaman dan rumah kaca membawa Anda melewati Kelaparan Besar 1670. Penduduk bertambah dan muncul wacana ekspansi ke utara.', famOrig: 'Kelaparan Besar 1670: panen gagal dan makin banyak rakyat kelaparan.', famName: 'Kelaparan Besar 1670', famBrief: 'Kekeringan dan dingin menggagalkan panen.', indAlt: 'Kabar mesin uap Joseon menyebar, dan kekuatan Barat melihat kekaisaran baru di Timur Jauh. Mata-mata berdatangan.', indOrig: 'Terdengar kabar mesin uap dan pabrik menyebar di Barat.', indName: 'Revolusi Industri di Barat', indBrief: 'Mesin uap mulai berputar di Barat.', crisisPre: 'Krisis akhir permainan: ', cCoal: 'Koalisi besar kekuatan dunia bergerak ke Timur Jauh', cPlague: 'Wabah raksasa dan bencana iklim melanda', cTime: 'Kekuatan pengacau waktu dari masa depan muncul' },
    it: { imjinNews: 'Battaglia di Busan: la Joseon, armata di polvere da sparo, schiaccia i giapponesi prima dello sbarco. Il loro regime vacilla.', imjinSay: '[Storia alternativa · Battaglia di Busan] Le armi da fuoco preparate in anticipo hanno fermato gli invasori in mare.', famAlt: 'La rotazione delle colture e le serre ti hanno fatto superare la Grande Carestia del 1670. La popolazione cresce e si parla di espansione verso nord.', famOrig: 'Grande Carestia del 1670: il raccolto fallisce e più persone soffrono la fame.', famName: 'Grande Carestia del 1670', famBrief: 'Siccità e freddo rovinano il raccolto.', indAlt: 'Si diffonde la voce delle macchine a vapore della Joseon e l\'Occidente vede un impero emergente in Estremo Oriente. Arrivano spie.', indOrig: 'Ti giungono voci di macchine a vapore e fabbriche che si diffondono in Occidente.', indName: 'La rivoluzione industriale in Occidente', indBrief: 'In Occidente le macchine a vapore iniziano a girare.', crisisPre: 'Crisi di fine partita: ', cCoal: 'Una grande coalizione di potenze muove verso l\'Estremo Oriente', cPlague: 'Una mega-epidemia e una catastrofe climatica colpiscono', cTime: 'Appare una forza di disturbo temporale dal futuro' },
    pl: { imjinNews: 'Bitwa pod Busan: Joseon uzbrojone w broń prochową rozgromiło Japończyków przed lądowaniem. Ich reżim się chwieje.', imjinSay: '[Alternatywna historia · Bitwa pod Busan] Wcześniej przygotowana broń prochowa zatrzymała najeźdźców na morzu.', famAlt: 'Płodozmian i szklarnie pozwoliły przetrwać Wielki Głód 1670. Ludność rośnie i pojawiają się plany ekspansji na północ.', famOrig: 'Wielki Głód 1670: plony zawodzą i coraz więcej ludzi głoduje.', famName: 'Wielki Głód 1670', famBrief: 'Susza i chłód niszczą zbiory.', indAlt: 'Wieść o parowych maszynach Joseon rozchodzi się, a Zachód widzi wschodzące imperium na Dalekim Wschodzie. Szpiedzy przybywają.', indOrig: 'Docierają plotki, że na Zachodzie rozprzestrzeniają się maszyny parowe i fabryki.', indName: 'Rewolucja przemysłowa na Zachodzie', indBrief: 'Na Zachodzie zaczynają pracować maszyny parowe.', crisisPre: 'Kryzys końcowej fazy: ', cCoal: 'Wielka koalicja mocarstw rusza na Daleki Wschód', cPlague: 'Uderza mega-zaraza i katastrofa klimatyczna', cTime: 'Pojawia się siła zakłócająca czas z przyszłości' },
    pt: { imjinNews: 'Batalha de Busan: a Joseon, armada com pólvora, esmagou os japoneses antes do desembarque. O regime deles vacila.', imjinSay: '[História alternativa · Batalha de Busan] As armas de pólvora preparadas de antemão detiveram os invasores no mar.', famAlt: 'A rotação de culturas e as estufas o fizeram superar a Grande Fome de 1670. A população cresce e surgem planos de expansão ao norte.', famOrig: 'Grande Fome de 1670: a colheita falha e mais gente passa fome.', famName: 'Grande Fome de 1670', famBrief: 'Seca e frio arruínam a colheita.', indAlt: 'Espalha-se a notícia das máquinas a vapor da Joseon e o Ocidente vê um império em ascensão no Extremo Oriente. Espiões chegam.', indOrig: 'Chegam rumores de que máquinas a vapor e fábricas se espalham no Ocidente.', indName: 'A Revolução Industrial no Ocidente', indBrief: 'No Ocidente, as máquinas a vapor começam a girar.', crisisPre: 'Crise da fase final: ', cCoal: 'Uma grande coalizão de potências avança sobre o Extremo Oriente', cPlague: 'Uma megapeste e uma catástrofe climática atingem o mundo', cTime: 'Surge uma força de distúrbio temporal do futuro' },
    ru: { imjinNews: 'Битва при Пусане: Чосон, вооружённый пороховым оружием, разгромил японцев до высадки. Их режим шатается.', imjinSay: '[Альтернативная история · Битва при Пусане] Заранее подготовленное пороховое оружие остановило захватчиков в море.', famAlt: 'Севооборот и теплицы помогли пережить Великий голод 1670 года. Население растёт, заговорили о походе на север.', famOrig: 'Великий голод 1670 года: урожай не удался, голодающих всё больше.', famName: 'Великий голод 1670 года', famBrief: 'Засуха и холода губят урожай.', indAlt: 'Слух о паровых машинах Чосона разошёлся, и Запад видит на Дальнем Востоке растущую империю. Шпионы прибывают.', indOrig: 'До вас доходят слухи, что на Западе распространяются паровые машины и фабрики.', indName: 'Промышленная революция на Западе', indBrief: 'На Западе начинают работать паровые машины.', crisisPre: 'Кризис финала: ', cCoal: 'Великая коалиция держав выступает на Дальний Восток', cPlague: 'Обрушиваются сверхэпидемия и климатическая катастрофа', cTime: 'Появляется сила, нарушающая время, из будущего' },
    th: { imjinNews: 'ยุทธการปูซาน: โชซอนที่มีอาวุธดินปืนปราบญี่ปุ่นก่อนยกพลขึ้นบก อำนาจของพวกเขาสั่นคลอน', imjinSay: '[ประวัติศาสตร์ทางเลือก · ยุทธการปูซาน] อาวุธดินปืนที่เตรียมไว้ล่วงหน้าหยุดผู้รุกรานกลางทะเล', famAlt: 'การหมุนเวียนพืชและโรงเรือนกระจกช่วยให้ผ่านทุพภิกขภัยใหญ่ปี 1670 ประชากรเพิ่มขึ้นและเริ่มมีเรื่องขยายขึ้นเหนือ', famOrig: 'ทุพภิกขภัยใหญ่ปี 1670: ผลผลิตล้มเหลว ผู้อดอยากเพิ่มขึ้น', famName: 'ทุพภิกขภัยใหญ่ 1670', famBrief: 'ภัยแล้งและความหนาวทำให้เก็บเกี่ยวไม่ได้', indAlt: 'ข่าวเครื่องจักรไอน้ำของโชซอนแพร่ออกไป ชาติตะวันตกเห็นจักรวรรดิใหม่แห่งตะวันออกไกล สายลับเดินทางเข้าออก', indOrig: 'มีข่าวลือว่าเครื่องจักรไอน้ำและโรงงานกำลังแพร่หลายในตะวันตก', indName: 'การปฏิวัติอุตสาหกรรมในตะวันตก', indBrief: 'เครื่องจักรไอน้ำเริ่มหมุนในตะวันตก', crisisPre: 'วิกฤตช่วงท้ายเกม: ', cCoal: 'พันธมิตรมหาอำนาจเคลื่อนทัพสู่ตะวันออกไกล', cPlague: 'โรคระบาดมหึมาและหายนะภูมิอากาศถาโถม', cTime: 'กองกำลังป่วนเวลาจากอนาคตปรากฏตัว' },
    tr: { imjinNews: 'Busan Zaferi: barut silahlarıyla donanmış Joseon, Japonları karaya çıkmadan bozguna uğrattı. Rejimleri sallanıyor.', imjinSay: '[Alternatif tarih · Busan Zaferi] Önceden hazırlanan barut silahları istilacıları denizde durdurdu.', famAlt: 'Ürün rotasyonu ve seralar sizi 1670 Büyük Kıtlığı\'ndan kurtardı. Nüfus artıyor, kuzeye açılma konuşulmaya başlıyor.', famOrig: '1670 Büyük Kıtlığı: ürün tutmadı, aç kalanlar çoğaldı.', famName: '1670 Büyük Kıtlığı', famBrief: 'Kuraklık ve soğuk ürünü mahvediyor.', indAlt: 'Joseon\'un buhar makineleri haberi yayılıyor; Batı, Uzak Doğu\'da yükselen bir imparatorluk görüyor. Casuslar gelip gidiyor.', indOrig: 'Batı\'da buhar makinelerinin ve fabrikaların yayıldığı söylentileri geliyor.', indName: 'Batı\'da Sanayi Devrimi', indBrief: 'Batı\'da buhar makineleri dönmeye başlıyor.', crisisPre: 'Oyun sonu krizi: ', cCoal: 'Büyük güçlerin geniş ittifakı Uzak Doğu\'ya yöneliyor', cPlague: 'Dev bir salgın ve iklim felaketi vuruyor', cTime: 'Gelecekten bir zaman bozucu güç beliriyor' },
    uk: { imjinNews: 'Битва при Пусані: Чосон, озброєний пороховою зброєю, розгромив японців до висадки. Їхній режим хитається.', imjinSay: '[Альтернативна історія · Битва при Пусані] Заздалегідь підготовлена порохова зброя зупинила загарбників на морі.', famAlt: 'Сівозміна і теплиці допомогли пережити Великий голод 1670 року. Населення зростає, заговорили про похід на північ.', famOrig: 'Великий голод 1670 року: врожай не вдався, голодуючих більшає.', famName: 'Великий голод 1670 року', famBrief: 'Посуха і холод нищать урожай.', indAlt: 'Чутка про парові машини Чосону поширилась, і Захід бачить на Далекому Сході імперію, що зростає. Шпигуни прибувають.', indOrig: 'До вас доходять чутки, що на Заході поширюються парові машини і фабрики.', indName: 'Промислова революція на Заході', indBrief: 'На Заході починають працювати парові машини.', crisisPre: 'Криза фіналу: ', cCoal: 'Велика коаліція держав рушає на Далекий Схід', cPlague: 'Вражають надепідемія і клімат катастрофа', cTime: 'З\'являється сила, що порушує час, із майбутнього' },
    vi: { imjinNews: 'Trận Busan: Joseon trang bị vũ khí thuốc súng đã đánh tan quân Nhật trước khi chúng đổ bộ. Chính quyền của chúng lung lay.', imjinSay: '[Lịch sử thay thế · Trận Busan] Vũ khí thuốc súng chuẩn bị từ trước đã chặn quân xâm lược ngoài biển.', famAlt: 'Luân canh và nhà kính giúp bạn vượt qua Đại nạn đói năm 1670. Dân số tăng và chuyện mở rộng lên phía bắc nổi lên.', famOrig: 'Đại nạn đói năm 1670: mùa màng thất bát, người đói ngày một nhiều.', famName: 'Đại nạn đói 1670', famBrief: 'Hạn hán và giá rét làm mất mùa.', indAlt: 'Tin về máy hơi nước của Joseon lan ra, phương Tây thấy một đế quốc đang lên ở Viễn Đông. Gián điệp ra vào.', indOrig: 'Có tin đồn máy hơi nước và nhà máy đang lan rộng ở phương Tây.', indName: 'Cách mạng công nghiệp ở phương Tây', indBrief: 'Ở phương Tây, máy hơi nước bắt đầu quay.', crisisPre: 'Khủng hoảng cuối game: ', cCoal: 'Liên minh lớn của các cường quốc tiến về Viễn Đông', cPlague: 'Đại dịch khổng lồ và thảm họa khí hậu ập đến', cTime: 'Một thế lực nhiễu loạn thời gian từ tương lai xuất hiện' }
  };
  const TB = () => { const g = window.LANG || 'ko'; return TXB[TXB[g] ? g : 'en']; };

  const techsOf = () => (typeof G !== 'undefined' && G && G.p && Array.isArray(G.p.techs)) ? G.p.techs : [];
  const hasT = id => techsOf().indexOf(id) >= 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const news = s => { try { if (G && Array.isArray(G.news)) G.news.push(s); } catch (e) {} };

  function state() {
    if (typeof G === 'undefined' || !G) return null;
    const b = G.butterfly && typeof G.butterfly === 'object' ? G.butterfly : (G.butterfly = {});
    if (typeof b.divergence !== 'number') b.divergence = 0;
    if (typeof b.techGap !== 'number') b.techGap = 0;
    if (typeof b.rivalGap !== 'number') b.rivalGap = 0;
    if (!b.flags || typeof b.flags !== 'object') b.flags = {};
    if (!Array.isArray(b.crisis)) b.crisis = [];
    if (typeof b.lastY !== 'number') b.lastY = 0;
    return b;
  }

  /* 매번 처음부터 계산 → 중복 가산 없음. techGap = 선도 격차 합(해), divergence = 기술 이탈 + 대체역사 가산 */
  function recompute() {
    const b = state(); if (!b) return null;
    const y = G.y || 0; let gap = 0, techDiv = 0;
    for (const id of Object.keys(KEY_TECHS)) {
      if (!hasT(id)) continue;
      const lead = clamp(KEY_TECHS[id] - y, 0, LEAD_CAP_YEARS);
      gap += lead; techDiv += DIV_PER_TECH * lead / LEAD_CAP_YEARS;
    }
    let flagDiv = 0; for (const k of Object.keys(b.flags)) if (b.flags[k] && FLAG_DIV[k]) flagDiv += FLAG_DIV[k];
    b.techGap = Math.round(gap); b.divergence = Math.round(clamp(techDiv + flagDiv, 0, DIV_MAX) * 10) / 10;
    return b;
  }

  /* 종반 위기 3종 판정: 한 번 켜지면 기록(G.butterfly.crisis). 연출·외교는 구독자가 한다 */
  const listeners = [];
  function judgeCrisis() {
    const b = state(); if (!b) return;
    const y = G.y || 0, found = [];
    const eff = Math.max(0, b.techGap - b.rivalGap);   // 열강이 따라잡은 만큼 뺀 격차
    if (b.divergence >= CRISIS_COALITION.div && eff >= CRISIS_COALITION.gap) found.push('coalition');
    if (y >= CRISIS_PLAGUE.y && b.divergence >= CRISIS_PLAGUE.div) found.push('plague');
    if (y >= CRISIS_TIMEWARP.y && b.divergence >= CRISIS_TIMEWARP.div) found.push('timewarp');
    for (const id of found) {
      if (b.crisis.indexOf(id) >= 0) continue;
      b.crisis.push(id);
      news('!' + TB().crisisPre + ({ coalition: TB().cCoal, plague: TB().cPlague, timewarp: TB().cTime })[id]);
      try { if (typeof window.onButterflyCrisis1207 === 'function') window.onButterflyCrisis1207(id, b); } catch (e) {}
      try { if (window.EvPic1209) window.EvPic1209.show('bf_' + id, TB().crisisPre + ({ coalition: TB().cCoal, plague: TB().cPlague, timewarp: TB().cTime })[id]); } catch (e) {}
      for (const f of listeners) try { f(id, b); } catch (e) {}
    }
  }

  /* 열강 기술 추격: 해가 바뀔 때마다 격차를 줄인다 */
  function catchUp() {
    const b = state(); if (!b) return; const y = G.y || 0;
    if (!b.lastY) { b.lastY = y; return; }
    if (y > b.lastY) { b.rivalGap = Math.min(b.techGap, b.rivalGap + (y - b.lastY) * RIVAL_CATCHUP_PER_YEAR); b.lastY = y; }
  }

  function tick() { try { recompute(); catchUp(); judgeCrisis(); } catch (e) { console.error(e); } }

  /* 감싸기 1) 기술 완료 → 즉시 재계산 */
  if (typeof finishTech === 'function' && !finishTech.__bf1207) {
    const _ft = finishTech;
    const w = function () { const r = _ft.apply(this, arguments); try { recompute(); } catch (e) {} return r; };
    w.__bf1207 = true; window.finishTech = finishTech = w;
  }
  /* 감싸기 2) 달마다 */
  if (typeof monthly === 'function' && !monthly.__bf1207) {
    const _mo = monthly;
    const w = function () {
      const r = _mo.apply(this, arguments);
      if (r && typeof r.then === 'function') return r.then(v => { tick(); return v; });
      tick(); return r;
    };
    w.__bf1207 = true; window.monthly = monthly = w;
  }

  /* 대체역사 분기: 조건이 맞으면 대체 결과, 아니면 원래 fx 그대로 */
  const addHopeSafe = (v, why) => { try { if (typeof addHope === 'function') addHope(v, why); } catch (e) {} };
  const imjinAlt = () => IMJIN_TECHS.every(hasT) && recompute().divergence >= IMJIN_MIN_DIV;
  const famineAlt = () => FAMINE_TECHS.every(hasT);   // 윤작·온실 둘 다 갖춘 경우만(1670년 이전 확보)
  const industryAlt = () => hasT('steam') && (G.y || 0) < 1800;

  function wrapHev() {
    if (typeof HEV === 'undefined' || !Array.isArray(HEV)) return;
    const imjin = HEV.find(e => e && e.id === 'imjin_h');
    if (imjin && !imjin.__bf1207) {
      const orig = imjin.fx; imjin.__bf1207 = true;
      imjin.fx = async function () {
        let alt = false; try { alt = imjinAlt(); } catch (e) {}
        if (!alt) return orig ? orig.apply(this, arguments) : undefined;   // 안 맞으면 원래 역사대로
        state().flags.imjin_early = 1; recompute();
        news('!' + TB().imjinNews);
        try { if (window.EvPic1209) await window.EvPic1209.show('bf_imjin', TB().imjinNews); } catch (e) {}
        addHopeSafe(IMJIN_HOPE, '부산 대첩');
        try { if (typeof say === 'function') await say(TB().imjinSay); } catch (e) {}
      };
    }
    /* 새 사건 2개: 경신대기근(1670), 18세기 산업혁명(1760~). 조건이 안 맞으면 원래 역사 소식만 */
    if (!HEV.find(e => e && e.id === 'bf_famine1670')) HEV.push({ id: 'bf_famine1670', y: 1670, m: 6, reg: null, n: TB().famName, brief: TB().famBrief, hint: '', fx: async function () {
      let alt = false; try { alt = famineAlt(); } catch (e) {}
      if (alt) { state().flags.famine_beaten = 1; recompute(); news('!' + TB().famAlt); try { if (window.EvPic1209) await window.EvPic1209.show('bf_famine', TB().famAlt); } catch (e) {} addHopeSafe(FAMINE_HOPE, '대기근 극복'); }
      else { news('!' + TB().famOrig); }
    } });
    if (!HEV.find(e => e && e.id === 'bf_industry18')) HEV.push({ id: 'bf_industry18', y: 1790, m: 1, reg: null, n: TB().indName, brief: TB().indBrief, hint: '', fx: async function () {
      let alt = false; try { alt = industryAlt(); } catch (e) {}
      if (alt) { state().flags.industry18 = 1; recompute(); news('!' + TB().indAlt); try { if (window.EvPic1209) await window.EvPic1209.show('bf_industry', TB().indAlt); } catch (e) {} addHopeSafe(INDUSTRY_HOPE, '18세기 산업혁명'); }
      else { news(TB().indOrig); }
    } });
  }
  wrapHev();

  window.Butterfly1207 = { get: () => { recompute(); return state(); }, recompute, tick, judgeCrisis, on: f => { if (typeof f === 'function') listeners.push(f); },
    consts: { KEY_TECHS, FLAG_DIV, CRISIS_COALITION, CRISIS_PLAGUE, CRISIS_TIMEWARP } };
})();
