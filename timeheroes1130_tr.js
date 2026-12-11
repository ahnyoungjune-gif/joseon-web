/* timeheroes1130_tr.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
/* ============================================================================
 * timeheroes_patch.js — 《시간여행 조선전》 역사 인물 대확장 통합 플러그인 v2.0
 * ----------------------------------------------------------------------------
 * [적용 방법]
 * 1. 이 파일을 '시간여행 조선전 데모' 폴더(game_ko.js와 같은 위치)에 복사합니다.
 * 2. index_ko.html 맨 하단(<script src="ui1122.js"> 다음)에 아래 한 줄을 추가합니다:
 *    <script src="timeheroes_patch.js" charset="utf-8"></script>
 *
 * [포함 기능]
 * 1. 기존 HIST_PEOPLE(96명) + 신규 TIME_HEROES(46명) 전원 가신 등용 해금
 * 2. 역사 인물로 직접 플레이 (캐릭터 생성 화면 '역사 인물로 시작하기')
 * 3. 5회차부터(metaGet().runs+1>=5, 테스트 모드 포함) 신규 시나리오(만세군웅/시공의 틈) & 플레이어블 해금
 *    (1130 설계4 수정: 헬 해금→5회차 · 왕 등용 불가 · 가신 thId 연결 · 연구 보너스 0 수정 · 웹판 마법사 대응)
 *    (1201 설계4: 오너 46인 팩 병합 — 여성 위인 5인 · 초상 스킨 선택(HERO_SKINS) · 3D 평상복/전투복 옷 번호 자동 매핑 ·
 *     컷신 더빙(snd/herodub) · 왕 직업 무력/전술 70 상한(특별한 왕 제외) · 도감 근대·여걸 탭)
 * 4. 군사 특화(상업·제조 하향) vs 문치·경제 특화(상업·제조 상향) 46명 스탯 전면 개편
 * 5. 인물 첫 등장 / 각성 / 주인공 시작 시 고유 풀스크린 컷신 연출(showHeroCutscene)
 * 6. 장터·주막 소문 주입 + 도시 진입/분기별 강제 안내·조우 이벤트
 * 7. 인물 열전 도감(수집률·실루엣 힌트·열전·특기·인연 시너지)
 * ============================================================================ */
(function () {
  'use strict';

  /* ---------- 1. 조선 27대 국왕 + 초시대/핵심 인물 14인 + 여성 위인 5인 = 총 46명 데이터 ----------
   * 스탯 원칙:
   * - 군사 특화(str/tac 높음) → biz(25~52), cra(35~55) 하향 (단, 이순신은 거북선 고증으로 cra 78)
   * - 문치·경제·예술 특화(str/tac 낮음) → biz(82~99), cra(84~100) 대폭 상향
   */
  const TIME_HEROES = [
    /* ===== [A] 삼국 · 후삼국 · 고려 초시대 영웅 (8명) ===== */
    {
      id: 'gwanggaeto', n: 'Gwanggaeto the Great', realName: 'Go Dam-deok', hj: '廣開土大王', title: 'Büyük Kral Yeongnak',
      era: 'Goguryeo', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: 'Kuzeyli at avcısı', trueJob: 'Goguryeo\'nun Büyük Kralı Yeongnak',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: 'Demir Süvari Düzeni', desc: 'Süvari savaş gücü +%30, kuzey sefer hızı +%25' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Söylentiye göre devasa bir atlı, Pyongyang ve Hoeryong pazarlarından Amnok Nehri\'nin ötesine dik dik bakıyor.',
      rumor: 'Tek atla Jurchen süvarisini kovalayan bir dev Pyongyang ve Hoeryong yakınlarında belirdi. Gözleri bir imparatorunki gibi.',
      quote: 'Goguryeo\'nun uçsuz bucaksız toprakları nasıl bu kadar küçüldü! Liaodong\'u bir kez daha açalım!',
      cutsceneLine: 'Bin yılı delip geçen Yeongnak sancağı kuzey rüzgârında yeniden dalgalanıyor.',
      bio: 'Goguryeo\'nun 19. kralı. On sekiz yaşında tahta çıkıp Baekje\'yi, Hitanları, Sushenleri ve Geç Yan\'ı boyun eğdirdi, Silla\'yı kurtardı ve Kuzeydoğu Asya\'nın hâkimi olarak hüküm sürdü. Otuz dokuz yaşında ölmenin pişmanlığı zamanda bir yarık açtı ve Joseon\'un kuzeyine indi.',
      chron: [[391, 'Goguryeo\'nun 19. kralı olarak tahta çıkar, Yeongnak çağ adını ilan eder'], [396, 'Baekje\'nin 58 kalesini ve 700 köyünü fetheder'], [400, 'Silla\'yı kurtarır ve Wa korsanlarını püskürtür'], [412, 'Ölür; Gwanggaeto Steli dikilir']]
    },
    {
      id: 'eulji', n: 'Eulji Mundeok', realName: 'Eulji Mundeok', hj: '乙支文德', title: 'Salsu\'nun Stratejisti',
      era: 'Goguryeo', reign: '612 Salsu Savaşı', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: 'Cheongcheon Nehri\'nin kayıkçısı', trueJob: 'Goguryeo\'nun Büyük Başbakanı',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: 'Salsu Sel Taktiği', desc: 'Savunma ve kuşatma savunmasında düşman kayıpları +%35, diplomatik ikna +%20' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Beş heceli şiirler okuyan tuhaf yaşlı bir kayıkçı, Anju\'daki Cheongcheon geçidinde kalıyor.',
      rumor: 'Anju\'daki Cheongcheon geçidinin yaşlı kayıkçısı, nehrin derinliğine bakarak koca bir orduyu yok edecek planlar mırıldanıyormuş.',
      quote: 'İlahi stratejiniz göklere ulaştı; artık kanaat getirip geri çekilmeye ne dersiniz?',
      cutsceneLine: 'Cheongcheon\'un dalgaları üzerinde bin yıl önce Sui ordusunu yutan şiir yankılanıyor.',
      bio: 'Goguryeo Kralı Yeongyang döneminin ünlü generali ve bakanı. 612\'de 1,13 milyonluk Sui işgalini sahte geri çekilmeler ve Salsu Savaşı ile ezdi. Bin yıl sonra yine Cheongcheon geçidinde oturmuş, düşmanın hamlelerini izliyor.',
      chron: [[612, 'Yu Zhongwen\'in 300.000 kişilik Sui birliğini Salsu\'da (Cheongcheon Nehri) ezer'], [612, 'Sui generali Yu Zhongwen\'e şiiri yazar']]
    },
    {
      id: 'gyebaek', n: 'Gyebaek', realName: 'Gyebaek', hj: '階伯', title: 'Hwangsanbeol\'un Ölüme Yeminli Generali',
      era: 'Baekje', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: 'Gongsanseong dövüş sanatları ustası', trueJob: 'Baekje Dalsol Büyük Generali',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: 'Beş Bin Ölüme Yeminli', desc: 'Sayıca az kalındığında müttefik saldırısı +%40, moral kaybına bağışık' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: 'Gongju dojosunda suskun bir usta, her gece kanlı bir kılıcı parlatıyor.',
      rumor: 'Gongju yamen dojosunda her maça hayatı pahasına çıkan bir kılıç ustası var. Derin bir hikâye taşıyor gibi.',
      quote: 'Bu hayatta ölmek için değil, yaşamak ve halkı korumak için savaşacağım.',
      cutsceneLine: 'Hwangsanbeol\'un kızıl günbatımında, Baekje\'nin son ölüme yeminli generali bir kez daha kılıcını çekiyor.',
      bio: 'Kral Uija döneminin Baekje Dalsol\'u. 660\'ta 5.000 ölüme yeminli adamıyla Kim Yu-sin\'in 50.000 Silla askerini Hwangsanbeol\'da dört kez püskürttü ve sonuna kadar savaştı. Yıkılmış bir krallığın acısıyla Geum Nehri kıyısına konan yenilmez bir savaşçı.',
      chron: [[660, '5.000 ölüme yeminli adamı yönetir, Hwangsanbeol\'da 4 savaş kazanır, sonra şanla düşer']]
    },
    {
      id: 'kimyusin', n: 'Kim Yu-sin', realName: 'Kim Yu-sin', hj: '金庾信', title: 'Büyük Kral Heungmu',
      era: 'Silla', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: 'Gyeongju dojosunun büyük ustası', trueJob: 'Silla Büyük Gakgan\'ı',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: 'Yonghwa Hyangdo', desc: 'Birlik eğitimi her ay otomatik +5, diplomatik ittifak başarısı +%20' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: 'Vakur bir yaşlı general, Gyeongju akademisi ve dojosunda Hwarang disiplinini öğretiyor.',
      rumor: 'Kılıç ustalığı Danseoksan\'ın kayalarını yarabilen yaşlı bir general Gyeongju\'da belirdi. Genç savaşçılar bulut gibi ona akın ediyor.',
      quote: 'Büyük bir iş başarmak için önce kişinin kendi arzularını kesmesi gerekir. Askerî yasa devletin omurgasıdır.',
      cutsceneLine: 'Danseoksan\'ın kılıcı çınlarken, Üç Krallık\'ı birleştiren Silla generali ileri atılıyor.',
      bio: 'Hwarang Yonghwa Hyangdo\'yu Hwangsanbeol, Maeso Kalesi ve Gibeolpo\'da zafere taşıyarak Üç Krallık\'ın birleşmesini tamamlayan ünlü general. Ölümünden sonra Büyük Kral Heungmu unvanıyla anılan general, sendeleyen Joseon\'a disiplini yeniden kazandırmak istiyor.',
      chron: [[609, '15 yaşında Hwarang olur ve Yonghwa Hyangdo\'yu kurar'], [660, 'Hwangsanbeol Savaşı\'nda zafer'], [668, 'Goguryeo\'yu fetheder ve Üç Krallık\'ın birleşmesine önderlik eder'], [673, 'Ölür; ölümünden sonra Büyük Kral Heungmu unvanı verilir']]
    },
    {
      id: 'gungye', n: 'Gungye', realName: 'Gungye', hj: '弓裔', title: 'Maitreya Buda · Taebong Efendisi',
      era: 'Taebong', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: 'Tek gözlü dağ keşişi (Taocu)', trueJob: 'Taebong\'un Maitreya Efendisi',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: 'Gwansim Gönül Okuma', desc: 'Casusluk ve istihbarat toplama +%40, hile ve isyan planlarının erken tespiti' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: 'İnsanların kalbini gören, altın göz bandı takan bir keşiş Chuncheon veya Gaeseong\'daki bir handa kalıyor.',
      rumor: 'Chuncheon pazarında tek gözlü bir keşiş var; bir bakışıyla yozlaşmış memurlar suçlarını kendiliğinden itiraf ediyor. Garip iş.',
      quote: 'Kim öksürdü az önce! ...Yine de gözlerinde yalan yok.',
      cutsceneLine: 'Altın göz bandının ötesinde, gök altındaki her yalanı delip geçen Maitreya\'nın bakışı çakıyor.',
      bio: 'Silla hanedanından atılmış, Geç Goguryeo\'yu (Taebong) kuran oğul. Parlak hitabet ve reformlarla çalkantılı bir çağ açtı, ama ömrünün sonundaki delilik yüzünden Wang Geon tarafından devrildi. Zamanı aştıktan sonra kurtarıcı mı zorba mı olacağı efendisine bağlı.',
      chron: [[901, 'Geç Goguryeo\'yu kurar'], [904, 'Devletin adını Majin yapar, başkenti Cheorwon\'a taşır'], [911, 'Devletin adını Taebong yapar'], [918, 'Wang Geon\'un darbesiyle devrilir ve ölür']]
    },
    {
      id: 'ganggamchan', n: 'Gang Gam-chan', realName: 'Gang Gam-chan', hj: '姜邯贊', title: 'Edebiyat Yıldızı\'nın Enkarnasyonu',
      era: 'Goryeo', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: 'Nakseongdae fizyonomisti · yaşlı köy hocası', trueJob: 'Goryeo Başkomutanı',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: 'Gwiju Fırtınası', desc: 'Araştırma +%25, yağmurda ve kuşatma savunmasında müttefik kayıpları -%25' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: 'Gece göğünün ve savaş sanatının ustası, küçük ama bilgili yaşlı bir hoca Hanyang veya Uiju\'daki bir akademide yaşıyor.',
      rumor: 'Hanyang akademisindeki küçük yaşlı hoca, rüzgârdan üç gün önce sağanak yağış olacağını tahmin etti. Sıradan bir âlim değil.',
      quote: 'Bir general, kılıcından önce göğün rüzgârlarını ve yerin su yollarını okumalıdır.',
      cutsceneLine: 'Edebiyat Yıldızı gece göğünden düşerken, yüz bin Hitan\'ı bozguna uğratan yaşlı bakan gülümsüyor.',
      bio: 'Edebiyat Yıldızı\'nın enkarnasyonu denen Goryeo\'nun ünlü bakanı ve generali. Yetmişi aşkın yaşta başkomutan olarak yürüdü ve 1019\'daki Gwiju Savaşı\'nda Xiao Paiya\'nın 100.000 Hitan askerini yok etti.',
      chron: [[983, 'Devlet memurluğu sınavında birinci olur'], [1018, 'Kuzeybatı saha komutanlığına atanır'], [1019, 'Heunghwajin\'de sel taktiği ve Gwiju\'da büyük zafer'], [1031, '84 yaşında ölür']]
    },
    {
      id: 'cheok', n: 'Cheok Jun-gyeong', realName: 'Cheok Jun-gyeong', hj: '拓俊京', title: 'Goryeo\'nun Kılıç Ermişi',
      era: 'Goryeo', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: 'Hamheung kaplan avcısı', trueJob: 'Goryeo kuzeydoğu askerî subayı',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: 'Yalnız Savaş Çığlığı', desc: 'Düello kazanma oranı +%40, kuşatmalarda sur yıkma hızı x2' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: 'Jurchen süvarisini çıplak elle doğrayan canavar gücünde bir avcı, Hamheung ve Gyeongseong av sahalarında dolaşıyor.',
      rumor: 'Hamheung av sahasında kaplanları da Jurchen akıncılarını da tek başına doğrayan çılgın bir kılıç ustası yaşıyormuş.',
      quote: 'Güç tatlılığına ihtiyacım yok. Bana yalnızca devireceğim düşman kapısını göster!',
      cutsceneLine: 'Tek bir kılıç surun üzerinden sıçrayıp düşman saflarının kalbini yarıyor.',
      bio: 'Goryeo ortalarının efsanevi kılıç ermişi; Yun Gwan ile Kuzeydoğu\'nun Dokuz Kalesi\'ni kurdu, Yeongju ve Gilju\'da kapıları açmak için tek başına düşman saflarına daldı. Siyasi çalkantı ve sürgünden sonra saf bir savaşçı olarak geri dönüyor.',
      chron: [[1107, 'Jurchen seferinde Yun Gwan\'ın Byeolmuban\'ında teğmen olarak görev yapar'], [1108, 'Yeongju ve Gilju kalelerine tek başına dalar'], [1126, 'Yi Ja-gyeom\'un isyanını bastırır, sonra iktidardan düşer']]
    },
    {
      id: 'gongmin', n: 'Kral Gongmin', realName: 'Wang Jeon', hj: '恭愍王', title: 'Yuan Karşıtı Reformcu · Dahi Ressam',
      era: 'Goryeo', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: 'Gaeseong münzevi ressamı', trueJob: 'Goryeo\'nun 31. Kralı',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: 'Cennet Dağları\'nda Av', desc: 'Kültür ve sanat araştırması +%35, yabancı taleplerini reddetme cezası yarıya iner' },
      synergy: ['gungye'], unlockFr: 30,
      hint: 'Gaeseong\'daki Manwoldae kalıntılarında soylu bir ressam, kraliçesinin portresini çizerken ağlıyor.',
      rumor: 'Gaeseong pazarında tek fırçasıyla dağları ve nehirleri canlandıran genç bir lord var. Sıradan bir ressam değil.',
      quote: 'Yuan zincirlerini kırdım ve kuzeyi geri aldım... bu sefer bağımsız reformu sonuna kadar götüreceğim.',
      cutsceneLine: 'Goryeo seladonu renginde bir sisin içinden, fırçayı ve bağımsızlık ruhunu taşıyan reformcu kral beliriyor.',
      bio: 'Goryeo\'nun 31. kralı. Yuan yanlısı grubu tasfiye etti, Ssangseong Komutanlığı\'nı zorla geri aldı ve yetenekli bir ressam ve hattattı. Prenses Noguk\'un ölümünden sonra reformları sekteye uğradı; Joseon\'un Gaeseong\'unda onları yeniden hayal ediyor.',
      chron: [[1351, 'Goryeo\'nun 31. kralı olarak tahta çıkar'], [1356, 'Gi Cheol\'u tasfiye eder ve Ssangseong Komutanlığı\'nı geri alır'], [1366, 'Toprak ve Köle Reformu Müdürlüğü\'nü kurar'], [1374, 'Suikasta uğrar']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: 'Veliaht Prens Sado', realName: 'Yi Seon', hj: '思悼世子', title: 'Talihsiz Savaşçı Prens',
      era: 'Joseon', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: 'Maskeli dövüş sanatları eğitmeni', trueJob: 'Joseon Veliaht Prensi Jangheon',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: 'On Sekiz Dövüş Sanatı', desc: 'Yakın dövüş birliği saldırısı +%25, dövüş eğitimi verimi x2' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: 'Tahta kılıç sallayan maskeli bir savaşçı her gece Hanyang veya Suwon\'daki bir dojoda beliriyor.',
      rumor: 'Suwon dojosunda maskeli bir adam her gece Joseon\'un on sekiz dövüş sanatını sergiliyor. Gözleri hüzünlü.',
      quote: 'Pirinç sandığının karanlığı sona erdi! Kılıcım ve ruhumla oğlum San\'ın hayal ettiği dünyayı koruyacağım.',
      cutsceneLine: 'Kırık tahta pirinç sandığının ötesinde, savaşçı prensin bastırılmış kılıç ruhu gece göğünü yarıyor.',
      bio: 'Yeongjo\'nun oğlu, Jeongjo\'nun babası. Dövüş sanatlarında ve sanatlarda yetenekli olan prens, hizip kavgaları ve babasıyla çatışma ortasında Imo Olayı\'nda bir pirinç sandığında öldü. Zamanı aşarak savaşçı ruhunu geri kazandı.',
      chron: [[1735, 'Doğar'], [1749, 'Naipliğe başlar'], [1762, 'Imo Olayı\'nda 28 yaşında ölür']]
    },
    {
      id: 'sohyeon', n: 'Veliaht Prens Sohyeon', realName: 'Yi Wang', hj: '昭顯世子', title: 'Talihsiz Reformcu Prens',
      era: 'Joseon', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: 'Batı bilimi tercümanı · Pekin tüccarı', trueJob: 'Joseon Veliaht Prensi Sohyeon',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'Adam Schall\'ın Gök Küresi', desc: 'Denizaşırı ticaret kârı +%35, Batı ve modern teknoloji araştırma süresi -%30' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: 'Batı astronomi kitapları ve dünya haritası taşıyan genç bir tercüman, Uiju ve Hanyang pazarlarına sık uğruyor.',
      rumor: 'Uiju pazarında Pekin\'de bir Batılı rahipten astronomi öğrenmiş bir tercüman var. İş zekâsı da dahi seviyesinde.',
      quote: 'Onlara sadece barbar diye lanet okumanın zamanı değil. Batı bilimiyle Joseon\'u 100 yıl ileri taşımalıyız!',
      cutsceneLine: 'Pirinç gök küresi dönerken, Joseon\'un kapalı reform kapısı yeniden açılıyor.',
      bio: 'Injo\'nun en büyük oğlu. Qing işgalinden sonra Shenyang\'da rehine olarak Joseon esirlerini kurtarmak için büyük bir çiftlik işletti ve Peder Adam Schall\'dan Batı bilimini öğrendi. Eve döndükten kısa süre sonra gizemli ölümünün acısını taşıyarak zaman yolcusuyla el ele veriyor.',
      chron: [[1612, 'Doğar'], [1637, 'Qing işgalinden sonra Shenyang\'da rehine olarak hayata başlar'], [1644, 'Pekin\'de Adam Schall ile tanışır'], [1645, 'Eve döndükten iki ay sonra aniden ölür']]
    },
    {
      id: 'yisunsin', n: 'Yi Sun-sin', realName: 'Yi Sun-sin', hj: '李舜臣', title: 'Lord Chungmu · Denizlerin Savaş Tanrısı',
      era: 'Joseon', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: 'Yi Sun-sin',
      cities: ['suncheon', 'naju'], disguiseJob: 'Sol Jeolla Donanma Komutanı · tersane usta marangozu', trueJob: 'Üç Eyaletin Donanma Komutanı',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: 'Turna Kanadı Düzeni · Kaplumbağa Gemisi', desc: 'Deniz savaş gücü +%50, savaş gemisi inşa maliyeti -%30, erzak kullanımı -%40' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Kaplumbağa gemisi planlarını inceleyen dürüst bir komutan Suncheon iskelesi ve yamen\'inde kalıyor.',
      rumor: 'Bir komutan Suncheon limanında tuhaf, demir kaplı bir savaş gemisi inşa ediyor. Halk onu bizzat cennet gibi takip ediyor.',
      quote: 'Kulunuzun hâlâ on iki gemisi var. Ölümü arayan yaşayacak; yaşamı arayan ölecek.',
      cutsceneLine: 'Turna kanadı gibi yayılmış bir filonun üzerinde davullar yankılanıyor ve Güney Denizi\'nin azgın dalgalarını yarıyor.',
      bio: '23 savaşta 23 zafer efsanesini yazan Imjin Savaşı\'nın kutsal kahramanı. Okpo, Hansando, Myeongnyang ve Noryang\'da Japon donanmasını yok ederek ulusu kurtardı; kaplumbağa gemisi yapımı ve askerî çiftliklerle kendi kendine yeten savunmayı sağladı.',
      chron: [[1545, 'Hanyang\'da doğar'], [1591, 'Sol Jeolla Donanma Komutanı olarak atanır'], [1592, 'Okpo ve Hansando\'da büyük zafer'], [1597, '13 gemiyle Myeongnyang\'da büyük zafer'], [1598, 'Noryang Savaşı\'nda öldürülür']]
    },
    {
      id: 'nami', n: 'Nam I', realName: 'Nam I', hj: '南怡', title: 'Baekdusan\'ın Genç Generali',
      era: 'Joseon', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: 'Genç kuzey subayı', trueJob: 'Joseon Savaş Bakanı',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: 'Kuzey Seferi Şarkısı Ruhu', desc: 'Kuzey ve Mançurya muharebe saldırısı +%30, isyan bastırma ödülleri x1,5' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Baekdusan şiirleri okuyan ateşli genç bir savaşçı Gyeongseong ve Hoeryong meyhanelerinde görülüyor.',
      rumor: 'Bir Hoeryong meyhanesinde, bir hamlede düzinelerce Jurchen\'i kesip ardından şiir okuyan yirmi altı yaşında genç bir general belirdi.',
      quote: 'Kılıcımı bilerken Baekdusan\'ın taşlarını aşındıracağım, atlarımı sularken Duman Nehri\'ni kurutacağım!',
      cutsceneLine: 'Kuzey rüzgârında, Baekdusan ruhunu taşıyan genç generalin uzun kılıcı çakıyor.',
      bio: 'On yedi yaşında askerî sınavda birinci olup yirmi altı yaşında Savaş Bakanı olan, Yi Si-ae\'nin isyanını ve Jianzhou Jurchenlerini bastıran dahi general. Yu Ja-gwang\'ın iftirasıyla yirmi sekiz yaşında ölmenin acısından kurtulmuş olarak yine kuzeye yöneliyor.',
      chron: [[1441, 'Doğar'], [1457, '17 yaşında askerî sınavda birinci olur'], [1467, 'Yi Si-ae\'nin isyanını ve Jianzhou Jurchenlerini bastırır'], [1468, '28 yaşında asılsız vatana ihanet suçlamasıyla idam edilir']]
    },
    {
      id: 'kimdeokryeong', n: 'Kim Deok-ryeong', realName: 'Kim Deok-ryeong', hj: '金德齡', title: 'Lord Chungjang · Mudeungsan Teğmeni',
      era: 'Joseon', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: 'Mudeungsan kaplan avcısı', trueJob: 'Honam Chungyongjang gönüllü ordu lideri',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: 'Seokjeo Köyü Teğmeni', desc: 'Gönüllü ordu toplama maliyeti -%40 · acemi er +%50, dağ muharebesi +%35' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: 'Dağ kaplanlarını çıplak elle yakalayan canavar gücünde bir genç Gwangju av sahalarında yaşıyor.',
      rumor: 'Gwangju\'daki Mudeungsan\'da yüz geunluk demir gürzü baston gibi sallayan bir kaplan avcısı var. Japonlar adını duyunca titriyor.',
      quote: 'Saray bana güvenmese de halk çağırınca ben koşarım! Honam\'ın gönüllü orduları, beni izleyin!',
      cutsceneLine: 'Mudeungsan vadilerinde yankılanan bir kükremeyle kanatlı gönüllü ordu lideri iniyor.',
      bio: 'Gwangju\'daki Mudeungsan\'dan efsanevi gönüllü ordu lideri. Olağanüstü dövüş sanatları Japonları ürpertti, ama Yi Mong-hak isyanına asılsız yere karıştırılarak yirmi dokuz yaşında hapishanede öldü.',
      chron: [[1567, 'Gwangju\'da doğar'], [1593, 'Gönüllü ordu kurar; Seonjo tarafından Chungyongjang unvanı verilir'], [1596, 'Asılsız suçlamalarla hapsedilir ve hapiste ölür']]
    },
    {
      id: 'imkyeongeop', n: 'Im Gyeong-eop', realName: 'Im Gyeong-eop', hj: '林慶業', title: 'Lord Chungmin · Baengmasanseong Kaplanı',
      era: 'Joseon', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: 'Im Gyeong-eop',
      cities: ['uiju', 'ganggye'], disguiseJob: 'Uiju valisi · kuzeybatı muhafız kaptanı', trueJob: 'Baengmasanseong Savunucusu',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: 'Baengmasanseong\'un Demir Duvarı', desc: 'Kuşatma savunması +%45, Qing ve Jurchen\'e karşı muharebe gücü +%30' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: 'Azimli bir general Uiju yamen\'i ve surlarından kuzeye gözcülük ediyor.',
      rumor: 'Yüz bin Qing askerinin bile Uiju\'daki General Im\'in Baengmasanseong\'una saldırmaya cesaret edemeyip geri döndüğü söylenir.',
      quote: 'Nefes aldığım sürece tek bir düşman askeri bu kapıdan geçemeyecek!',
      cutsceneLine: 'Amnok\'un bıçak gibi rüzgârında, Qing ordusunun bile çekindiği Baengmasanseong muhafızı dimdik duruyor.',
      bio: 'Qing işgali sırasında Uiju\'daki Baengmasanseong\'u o kadar sağlam tuttu ki Qing ordusu dolambaçlı yoldan gitmek zorunda kaldı. Hong Taiji\'nin önünde bile eğilmedi, ama eve döndükten sonra Kim Ja-jeom\'un iftirasıyla hapiste öldü.',
      chron: [[1594, 'Chungju\'da doğar'], [1633, 'Uiju\'da Baengmasanseong\'u inşa eder'], [1636, 'Qing işgali sırasında Baengmasanseong\'u savunur'], [1646, 'İftira yüzünden hapiste ölür']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: 'Taejo Yi Seong-gye', realName: 'Yi Seong-gye', hj: '太祖', title: 'İlahi Okçu, Joseon\'un Kurucusu',
      era: 'Joseon', reign: '1392~1398', roleType: 'drifter_king', kingName: 'Taejo',
      cities: ['hamheung', 'jeonju'], disguiseJob: 'Hamheung usta okçu avcısı', trueJob: 'Taejo, Joseon\'un 1. Kralı',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: 'Asla Iskalamayan İlahi Okçu', desc: 'Okçu ve süvari muharebesi +%30, Wa korsanları ve Jurchenlere karşı zafer bonusu' },
      synergy: ['taejong'], unlockFr: 30,
      hint: 'Yüz adımdan çam kozalağı delen beyaz saçlı usta bir okçu Hamheung av sahasında yaşıyor.',
      rumor: 'Hamheung\'da tek bir okla bir akıncı reisinin miğfer kayışını kesebilen yaşlı bir general belirdi.',
      quote: 'Yayı çekerken kalp titrerse, ulus da titrer. Yeni bir çağ açar mısınız?',
      cutsceneLine: 'Hwangsan\'ın ilahi okçusu, Joseon\'u açan kurucu hükümdar, yay kirişini geriyor.',
      bio: 'Geç Goryeo\'da Kızıl Bantlıları, Wa korsanlarını ve Jurchenleri yenen ve Wihwado\'dan çekilmenin ardından Joseon\'u kuran 1. kral.',
      chron: [[1380, 'Hwangsan\'da büyük zafer'], [1388, 'Wihwado\'dan çekilme'], [1392, 'Joseon\'u kurar']]
    },
    {
      id: 'jeongjong', n: 'Jeongjong', realName: 'Yi Bang-gwa', hj: '定宗', title: 'Gyeokgu\'nun Gür Sesli Kralı',
      era: 'Joseon', reign: '1398~1400', roleType: 'drifter_king', kingName: 'Jeongjong',
      cities: ['gaeseong'], disguiseJob: 'Gaeseong gyeokgu eğitmeni', trueJob: 'Jeongjong, Joseon\'un 2. Kralı',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'Esnek Arabuluculuk', desc: 'Maiyet sadakati kaybını önler, süvari eğitim hızı +%20' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: 'At üstünde gyeokgu oynamayı seven neşeli bir savaşçı Gaeseong\'daki bir avluda kalıyor.',
      rumor: 'Gaeseong\'da gyeokgu\'yu şeytan gibi oynayıp herkesi güldüren neşeli bir soylu var.',
      quote: 'İktidara kör olan kardeşlerini bile kaybeder. Bir adım geri çekilince bütün dünya huzura erer.',
      cutsceneLine: 'Kan fırtınasından kaçınıp Gaeseong\'un huzurunu seçen 2. kral gür bir kahkaha atıyor.',
      bio: 'Wa korsanlarına karşı üstün başarı gösteren sert bir general; Prensler Kavgası\'ndan sonra tahtı kardeşi Taejong\'a bıraktı ve günlerini 2. kral olarak tamamladı.',
      chron: [[1398, 'Joseon\'un 2. kralı olarak tahta çıkar'], [1399, 'Başkenti yeniden Gaegyeong\'a taşır'], [1400, 'Taejong lehine tahttan çekilir']]
    },
    {
      id: 'taejong', n: 'Taejong Yi Bang-won', realName: 'Yi Bang-won', hj: '太宗', title: 'Demir Kanlı Kral',
      era: 'Joseon', reign: '1400~1418', roleType: 'drifter_king', kingName: 'Taejong',
      cities: ['hanyang', 'gaeseong'], disguiseJob: 'Demir kanlı kılıç ustası · perde arkasının entrikacısı', trueJob: 'Taejong, Joseon\'un 3. Kralı',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: 'Demir Kanlı Kraliyet Otoritesi', desc: 'İsyancıları ve güçlü klanları bastırma +%40, vergi toplama verimi +%20' },
      synergy: ['sejong'], unlockFr: 35,
      hint: 'Soğuk bakışlı bir entrikacı Gaeseong\'daki Seonjukgyo yakınındaki bir meyhanede veya Hanyang\'da içki içiyor.',
      rumor: 'Gaeseong\'daki bir meyhanede "Öyle olsa ne, böyle olsa ne" diye mırıldanan bir adam, tek sözle üç yozlaşmış memuru dondurdu.',
      quote: 'Bütün kötü şöhreti ve kanı ben taşıyacağım. Siz sadece bir barış çağı açın!',
      cutsceneLine: 'Kanlı bir tacın ağırlığını tek başına taşıyan demir kanlı kral Yi Bang-won gözlerini açıyor.',
      bio: 'İki Prensler Kavgası\'yla özel orduları kaldıran, Altı Bakanlığın doğrudan yönetimini ve hopae sistemini kuran, 500 yıllık Joseon yönetiminin çatısını oturtan 3. kral.',
      chron: [[1400, 'Joseon\'un 3. kralı olarak tahta çıkar'], [1401, 'Sinmungo dilekçe davulunu kurar'], [1413, 'Hopae kimlik tabelası sistemini uygular'], [1418, 'Sejong lehine tahttan çekilir']]
    },
    {
      id: 'sejong', n: 'Büyük Sejong', realName: 'Yi Do', hj: '世宗大王', title: 'Doğu\'nun Bilge Kralı',
      era: 'Joseon', reign: '1418~1450', roleType: 'drifter_king', kingName: 'Sejong',
      cities: ['hanyang'], disguiseJob: 'Seçkin Âlimler Salonu\'nda inzivadaki büyük Konfüçyüsçü âlim', trueJob: 'Sejong, Joseon\'un 4. Kralı',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: 'Seçkin Âlimler Salonu ve Hunminjeongeum', desc: 'Tüm alanlarda araştırma hızı +%40, şehir eğitimi ve kamuoyu her ay yükselir' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: 'Nazik bir büyük âlim Hanyang akademisi ve atölyelerinde yeni harfleri ve astronomi aletlerini araştırıyor.',
      rumor: 'Hanyang akademisinde köle doğumlu bir zanaatkârla bile eşit olarak bütün gece bilim tartışan harika bir âlim varmış.',
      quote: 'Bilginin nereden geldiği önemli değil. Aç ve okuma yazma bilmeyen insanları kurtarabilirse, birlikte çalışalım.',
      cutsceneLine: 'Seçkin Âlimler Salonu\'nun hiç sönmeyen kandilleri altında, yirmi sekiz harfin ışığını açan bilge kral gülümsüyor.',
      bio: 'Hunminjeongeum\'un yaratılması, yağmur ölçer ve su saati gibi bilimsel yenilikler ve Dört Kaza ile Altı Garnizon ile Joseon\'un en büyük altın çağına önderlik eden 4. kral. Silahta zayıf ama zekâda, çekicilikte, zanaatte ve ticarette eşsiz.',
      chron: [[1418, '4. kral olarak tahta çıkar'], [1434, 'Jagyeongnu su saatini ve Gabinja hurufatını tamamlar'], [1443, 'Hunminjeongeum\'u yaratır'], [1446, 'Hunminjeongeum\'u ilan eder']]
    },
    {
      id: 'munjong', n: 'Munjong', realName: 'Yi Hyang', hj: '文宗', title: 'Hwacha\'nın Tasarımcısı',
      era: 'Joseon', reign: '1450~1452', roleType: 'drifter_king', kingName: 'Munjong',
      cities: ['hanyang'], disguiseJob: 'Hanyang hwacha tasarım ustası', trueJob: 'Munjong, Joseon\'un 5. Kralı',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: 'Munjong\'un Hwacha\'sı', desc: 'Atölye üretim verimi +%35, top ve hwacha gücü +%25' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: 'İnce yapılı bir usta, Hanyang\'daki bir atölyede hwacha planları çizerken öksürüyor.',
      rumor: 'Hanyang\'daki bir atölyede aynı anda yüz ok atan bir araba tasarlayan hasta bir âlim var.',
      quote: 'Bedenim izin verdiği sürece halkı ve oğlumu koruyacak bir kalkan tasarlayacağım.',
      cutsceneLine: 'İnce çizilmiş bir hwacha planının üzerinde, kısa ama parlak 5. kralın zekâsı parlıyor.',
      bio: 'Sejong\'un en büyük oğlu; yağmur ölçerin ve Munjong\'un hwacha\'sının geliştirilmesine önderlik eden, Dongguk Byeonggam\'ı derleyen, ama zayıf sağlığı yüzünden genç yaşta ölen dahi bir hükümdar.',
      chron: [[1442, 'Veliaht prensken yağmur ölçerin icadına önderlik eder'], [1450, '5. kral olarak tahta çıkar'], [1451, 'Hwacha\'yı inşa eder ve Goryeo Tarihi\'ni tamamlar']]
    },
    {
      id: 'danjong', n: 'Danjong', realName: 'Yi Hong-wi', hj: '端宗', title: 'Talihsiz Çocuk Kral',
      era: 'Joseon', reign: '1452~1455', roleType: 'prince', kingName: 'Danjong',
      cities: ['wonju'], disguiseJob: 'Cheongnyeongpo\'nun genç âlimi', trueJob: 'Danjong, Joseon\'un 6. Kralı',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: 'Cheongnyeongpo\'nun Saf Ruhu', desc: 'Kamuoyu iyileşmesi +%50, maiyet sadakati her ay +3, isyanı önler' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: 'Mehtaplı gecelerde genç bir âlim, Wonju nehir kıyısında flüt çalıp guguk kuşu şiirleri okuyor.',
      rumor: 'Wonju nehir kıyısında on yedi yaşlarında genç bir lord hüzünlü şiirler okuyor ve duyan herkes ağlıyor.',
      quote: 'Bu sefer kimsenin kuklası olmayacağım ve halkın yanında onurla yaşayacağım.',
      cutsceneLine: 'Cheongnyeongpo\'nun mehtaplı sisinden, berrak gözlü çocuk kral yürüyerek çıkıyor.',
      bio: 'On iki yaşında tahta çıkan, Gyeyu Darbesi\'nde amcası Sejo\'ya tahtını kaybeden ve on yedi yaşında Yeongwol\'da zehir verilen 6. kral.',
      chron: [[1452, '12 yaşında 6. kral olarak tahta çıkar'], [1453, 'Gyeyu Darbesi'], [1455, 'Emekli kral olarak çekilir'], [1457, 'Yeongwol\'daki Cheongnyeongpo\'da zehirle idam edilir']]
    },
    {
      id: 'sejo', n: 'Sejo', realName: 'Yi Yu', hj: '世祖', title: 'Büyük Prens Suyang · Demir Yumruklu Kral',
      era: 'Joseon', reign: '1455~1468', roleType: 'drifter_king', kingName: 'Sejo',
      cities: ['chungju', 'hanyang'], disguiseJob: 'Tapınak hac yolundaki savaşçı', trueJob: 'Sejo, Joseon\'un 7. Kralı',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: 'Jikjeon Yasası ve Doğrudan Yönetim', desc: 'Askerî eğitim ve askere alma hızı +%25, merkezî yönetim daha güçlü' },
      synergy: ['danjong'], unlockFr: 30,
      hint: 'Heybetli bir savaşçı, Chungju\'nun dağ tapınakları ve meyhaneleri arasında dolaşıp askerî metinleri düzenliyor.',
      rumor: 'Yara izleriyle dolu bir adam Chungju\'daki bir dağ tapınağında kalıyor, yine de onlarca generale komuta edebilecek bir hava yayıyor.',
      quote: 'Bir kralın yüzüne mi sahibim? ...Hayır, şimdilik sizinle yalnızca yasa ve askerî disiplin inşa edeceğim.',
      cutsceneLine: 'Gyeyu\'nun kan fırtınasında duran Büyük Prens Suyang, ağır bir pişmanlık ve hırsla beliriyor.',
      bio: 'Gyeyu Darbesi\'yle tahta çıkan ve Altı Bakanlığın doğrudan yönetimini yeniden kurarak, Jikjeon Yasası\'nı çıkararak ve Gyeongguk Daejeon\'a başlayarak güçlü kraliyet otoritesi inşa eden 7. kral.',
      chron: [[1453, 'Gyeyu Darbesi'], [1455, '7. kral olarak tahta çıkar'], [1460, 'Gyeongguk Daejeon\'u derlemeye başlar'], [1467, 'Yi Si-ae\'nin isyanını bastırır']]
    },
    {
      id: 'yejong', n: 'Yejong', realName: 'Yi Hwang', hj: '睿宗', title: 'On Dört Aylık Genç Kral',
      era: 'Joseon', reign: '1468~1469', roleType: 'drifter_king', kingName: 'Yejong',
      cities: ['hanyang'], disguiseJob: 'Hanyang kanun metni düzelticisi', trueJob: 'Yejong, Joseon\'un 8. Kralı',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: 'Kanun Metni Reformu', desc: 'Şehir güvenliği ve düzen bakım maliyeti -%25' },
      synergy: ['nami'], unlockFr: 25,
      hint: 'Genç bir âlim Hanyang\'daki bir akademide bütün gece Gyeongguk Daejeon\'un maddelerini düzeltiyor.',
      rumor: 'Hanyang akademisinde kanun metnini gözden geçirirken General Nam I\'nin davası için bütün gece kafa yoran genç bir memur var.',
      quote: 'Kısa hükümranlığımın lekelerini düzelteceğim ve hiçbir sadık tebaa haksızlığa uğramayacak.',
      cutsceneLine: 'Gyeongguk Daejeon\'un son sayfasını çevirirken genç 8. kral kararlılığını pekiştiriyor.',
      bio: 'Gyeongguk Daejeon neredeyse tamamlanmışken tahtta yalnızca on dört ay kaldıktan sonra yirmi yaşında ölen 8. kral.',
      chron: [[1468, '8. kral olarak tahta çıkar'], [1469, 'Gyeongguk Daejeon tamamlanmadan hemen önce ölür']]
    },
    {
      id: 'seongjong', n: 'Seongjong', realName: 'Yi Hyeol', hj: '成宗', title: 'Gyeongguk Daejeon\'un Tamamlayıcısı',
      era: 'Joseon', reign: '1469~1494', roleType: 'drifter_king', kingName: 'Seongjong',
      cities: ['hanyang'], disguiseJob: 'Hongmungwan\'ın büyük âlimi', trueJob: 'Seongjong, Joseon\'un 9. Kralı',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: 'Gyeongguk Daejeon\'un İlanı', desc: 'Tüm şehirlerde iç kalkınma verimi +%25, eğitim yükselir' },
      synergy: [], unlockFr: 25,
      hint: 'Düzgün giyimli bir âlim Hanyang\'daki akademi ve yamen\'de kanun metinlerini ve baskıyı tartışıyor.',
      rumor: 'Hanyang\'da Hongmungwan yakınlarında hukuk ve ilimde usta genç bir büyük âlim belirdi.',
      quote: 'Bir ulus, ancak yasa dik durduğunda ve âlimler doğruyu söylediğinde yüz yıl ayakta kalır.',
      cutsceneLine: 'Joseon yönetiminin omurgası olan Gyeongguk Daejeon\'u tutan bilge pekiştirme kralı ileri çıkıyor.',
      bio: 'Gyeongguk Daejeon\'u sonunda ilan eden ve Hongmungwan\'ı kurup Sarim\'i istihdam ederek Joseon\'un kurumlarını ve kültürünü tamamlayan 9. kral.',
      chron: [[1469, '9. kral olarak tahta çıkar'], [1485, 'Gyeongguk Daejeon\'un nihai ilanı']]
    },
    {
      id: 'yeonsan', n: 'Yeonsangun', realName: 'Yi Yung', hj: '燕山君', title: 'Çılgın Bohem',
      era: 'Joseon', reign: '1494~1506', roleType: 'drifter_king', kingName: 'Yeonsangun',
      cities: ['ganghwa'], disguiseJob: 'Ganghwa Adası\'nın çılgın bohemi', trueJob: 'Yeonsangun, Joseon\'un 10. Kralı',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: 'Yasak Şenlik', desc: 'Tiyatro ve kültür geliri +%40, yeraltı gözdağı bonusu' },
      synergy: [], unlockFr: 30,
      hint: 'Bir adam Ganghwa Adası\'ndaki bir meyhanede kırmızı şarap kadehini eğip ateşli şiirler okuyor.',
      rumor: 'Ganghwa\'daki bir meyhanede şaşırtıcı şiirler yazan ama keyfi bozulunca masayı deviren genç bir lord var.',
      quote: 'Annemin kanlı gözyaşlarının intikamını almaya çalışırken bütün dünyayı düşmanım yaptım... Beni terk etmeyecek misin?',
      cutsceneLine: 'Saçılan kırmızı taç yaprakları ve çılgın dizeler arasında trajik zorba kendini gösteriyor.',
      bio: 'Muo ve Gapja tasfiyelerinden ve zorbalığından sonra Jungjong Restorasyonu\'nda tahttan indirilen 10. kral. Sanatta ve şiirde yetenekli olan kral, derin yaralardan dolayı çılgına döndü.',
      chron: [[1494, '10. kral olarak tahta çıkar'], [1498, 'Muo Âlim Tasfiyesi'], [1504, 'Gapja Âlim Tasfiyesi'], [1506, 'Jungjong Restorasyonu\'nda tahttan indirilir']]
    },
    {
      id: 'jungjong', n: 'Jungjong', realName: 'Yi Yeok', hj: '中宗', title: 'Ezilen Reformcu Kral',
      era: 'Joseon', reign: '1506~1544', roleType: 'drifter_king', kingName: 'Jungjong',
      cities: ['hanyang'], disguiseJob: 'Ölçülü Hanyang memuru', trueJob: 'Jungjong, Joseon\'un 11. Kralı',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: 'Hyeollyanggwa Tavsiyesi', desc: 'Seçkin yetenek görünümü ve meyhane ile kasabalarda işe alma başarısı +%20' },
      synergy: [], unlockFr: 25,
      hint: 'Reform ile istikrar arasında bunalan orta yaşlı bir âlim Hanyang yamen\'i önünde duruyor.',
      rumor: 'Hanyang\'da Jo Gwang-jo\'nun reformlarına pişman olan ve yetenek arayan temkinli bir soylu var.',
      quote: 'Radikal reform kan getirir; rehavet yolsuzluk getirir. Dengeyi kurabilir misin?',
      cutsceneLine: 'Hungu ve Sarim\'in çalkantısı arasından orta yolu arayan 11. kral yaklaşıyor.',
      bio: 'Jungjong Restorasyonu\'yla tahta çıkan, Jo Gwang-jo ile Hyeollyanggwa ve Sogyeokseo\'nun kaldırılması gibi reformları deneyen 11. kral.',
      chron: [[1506, 'Jungjong Restorasyonu\'yla tahta çıkar'], [1519, 'Gimyo Âlim Tasfiyesi']]
    },
    {
      id: 'injong', n: 'Injong', realName: 'Yi Ho', hj: '仁宗', title: 'Sekiz Aylık Bahar',
      era: 'Joseon', reign: '1544~1545', roleType: 'drifter_king', kingName: 'Injong',
      cities: ['hanyang'], disguiseJob: 'Hanyang eczanesinin evlat sevgisi dolu âlimi', trueJob: 'Injong, Joseon\'un 12. Kralı',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: 'Şefkatli Bahar Esintisi', desc: 'Klinik ve eczane hijyen etkisi +%40, kamuoyu daha doğal iyileşir' },
      synergy: [], unlockFr: 25,
      hint: 'Nazik bir âlim Hanyang\'daki bir eczanede yoksul hastaların ilaç parasını ödüyor.',
      rumor: 'Hanyang\'daki bir eczanede kendisi hasta olduğu hâlde bütün yoksulların ilaç faturalarını ödeyen melek gibi bir âlim var.',
      quote: 'Yalnızca sekiz ay süren o bahar — şimdi seninle birlikte uzun uzun sürdürmek istiyorum.',
      cutsceneLine: 'Sıcak bir bahar esintisiyle, halkı seven şefkatli 12. kral gülümsüyor.',
      bio: 'Nazik ve derin evlat sevgisiyle dolu, Sarim arasında büyük umutlar uyandıran ama tahtta yalnızca sekiz ay kaldıktan sonra ölen 12. kral.',
      chron: [[1544, '12. kral olarak tahta çıkar'], [1545, 'Tahtta sekiz ay kaldıktan sonra ölür']]
    },
    {
      id: 'myeongjong', n: 'Myeongjong', realName: 'Yi Hwan', hj: '明宗', title: 'Fırtınadaki Kral',
      era: 'Joseon', reign: '1545~1567', roleType: 'drifter_king', kingName: 'Myeongjong',
      cities: ['haeju'], disguiseJob: 'Hwanghae Eyaleti gizli müfettişi', trueJob: 'Myeongjong, Joseon\'un 13. Kralı',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: 'Hwanghae Güvenlik Tasfiyesi', desc: 'Hırsız ve haydut azalır, güvenlik yatırımı etkisi +%30' },
      synergy: [], unlockFr: 25,
      hint: 'Genç bir âlim Haeju pazarında halkın şikâyetlerini gizlice not alıyor.',
      rumor: 'Haeju\'da titiz bir âlim belirdi; Im Kkeok-jeong dedikodularını eşeliyor ve yozlaşmış memurların defterlerini arıyor.',
      quote: 'Nihayet annemin akrabalarının gölgesinden kurtuldum, halkın gözyaşlarını sonunda kendi gözlerimle görüyorum.',
      cutsceneLine: 'Naipliğin gölgesini üzerinden atan, kendi ayakları üzerinde duran 13. kral ileri çıkıyor.',
      bio: 'Çalkantılı zamanlarda — Kraliçe Munjeong\'un naipliği, Eulsa Tasfiyesi ve Im Kkeok-jeong\'un isyanı — kişisel yönetim arayan 13. kral.',
      chron: [[1545, '13. kral olarak tahta çıkar; Eulsa Âlim Tasfiyesi'], [1555, 'Eulmyo Japon baskını; Sınır Savunma Konseyi kalıcı hâle gelir'], [1559, 'Im Kkeok-jeong\'un isyanı']]
    },
    {
      id: 'seonjo', n: 'Seonjo', realName: 'Yi Yeon', hj: '宣祖', title: 'Çalkantılı Bir Çağın Yetenek Avcısı',
      era: 'Joseon', reign: '1567~1608', roleType: 'drifter_king', kingName: 'Seonjo',
      cities: ['uiju', 'hanyang'], disguiseJob: 'Uiju mülteci âlimi', trueJob: 'Seonjo, Joseon\'un 14. Kralı',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: 'Yetenek Gözü', desc: 'Yetenek toplama maliyeti ve zorluğu -%25, diplomatik elçi verimi +%20' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: 'Hassas bir âlim Uiju iskelesinden güneye endişeyle bakıyor.',
      rumor: 'Uiju\'daki bir meyhanede bir insanın yeteneğini hayalet gibi sezen ama şüpheyle dolu bir soylu var.',
      quote: 'Bu sefer Uiju\'ya kaçmayacağım. Sen yol gösterirsen, ülkenin yeteneklerini senin için toplarım.',
      cutsceneLine: 'Amnok sisinin içinden, çalkantılı bir çağın yeteneklerini toplayan 14. kral başını kaldırıyor.',
      bio: 'Yan koldan gelen ilk kral; Yi Sun-sin, Ryu Seong-ryong ve Heo Jun gibi çağın en seçkin yeteneklerini seçti, yine de Imjin Savaşı\'na ve hizip kavgalarına katlandı.',
      chron: [[1567, '14. kral olarak tahta çıkar'], [1592, 'Imjin Savaşı patlak verir; Uiju\'ya kaçış'], [1598, 'Japon işgallerinin sonu']]
    },
    {
      id: 'gwanghae', n: 'Gwanghaegun', realName: 'Yi Hon', hj: '光海君', title: 'Pragmatik Tarafsız Diplomat',
      era: 'Joseon', reign: '1608~1623', roleType: 'drifter_king', kingName: 'Gwanghaegun',
      cities: ['jeju', 'ganghwa'], disguiseJob: 'Jeju\'da sürgündeki diplomat', trueJob: 'Gwanghaegun, Joseon\'un 15. Kralı',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: 'Pragmatik Tarafsız Diplomasi', desc: 'Diplomasi maliyeti -%30, Daedong Yasası ticaret geliri +%25, savaş sonrası toparlanma hızı x2' },
      synergy: [], unlockFr: 30,
      hint: 'Jeju limanında keskin zekâlı bir sürgün, denizin ötesinde Ming, Geç Jin ve Japonya\'nın durumunu tartışıyor.',
      rumor: 'Jeju\'da sürgündeki eksantrik biri, Ming ile Geç Jin arasında ulusu kurtarma planını tamamen görüyor.',
      quote: 'İlke halkın karnını doyurur mu? Hayatta kalmak başlı başına en büyük dava!',
      cutsceneLine: 'Jeju\'nun sert deniz rüzgârına karşı, çağının ilerisindeki pragmatik kral gözlerini parlatıyor.',
      bio: 'Daedong Yasası, Dongui Bogam ve Ming ile Geç Jin arasında tarafsız diplomasiyle savaş sonrası Joseon\'u yeniden kuran, ama Injo Restorasyonu\'nda tahttan indirilen 15. kral.',
      chron: [[1608, '15. kral olarak tahta çıkar; Gyeonggi\'de Daedong Yasası çıkarılır'], [1613, 'Dongui Bogam\'ı yayımlar'], [1619, 'Gang Hong-rip\'in birliklerini gönderir; tarafsız diplomasi'], [1623, 'Injo Restorasyonu\'nda tahttan indirilir']]
    },
    {
      id: 'injo', n: 'Injo', realName: 'Yi Jong', hj: '仁祖', title: 'Namhansanseong\'un Istırabı',
      era: 'Joseon', reign: '1623~1649', roleType: 'drifter_king', kingName: 'Injo',
      cities: ['ganghwa', 'hanyang'], disguiseJob: 'Namhansanseong\'da devriye gezen âlim', trueJob: 'Injo, Joseon\'un 16. Kralı',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: 'Sur Onarım Fermanı', desc: 'Sur inşa ve onarım maliyeti -%30' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: 'Derin dertli bir soylu Ganghwa Adası surlarında volta atıp kuzeyi gözlüyor.',
      rumor: 'Ganghwa\'da surları denetleyen bir soylu var; Samjeondo\'nun utancını bir daha yaşamayacağını söylüyor.',
      quote: 'Belki Sohyeon haklıydı... Bu sefer lütfen ulusu korumak için gücü inşa etmeye yardım edin.',
      cutsceneLine: 'Karla kaplı Namhansanseong\'un soğuğunu delip geçerek 16. kral kararlılığını bir kez daha pekiştiriyor.',
      bio: 'Injo Restorasyonu\'yla tahta çıkan, Yi Gwal\'ın isyanına ve Jeongmyo ile Byeongja işgallerine katlanan 16. kral.',
      chron: [[1623, 'Injo Restorasyonu\'yla tahta çıkar'], [1627, 'Jeongmyo Mançu işgali'], [1636, 'Byeongja Qing işgali']]
    },
    {
      id: 'hyojong', n: 'Hyojong', realName: 'Yi Ho', hj: '孝宗', title: 'Kuzey Seferi\'nin Tüfekli Kralı',
      era: 'Joseon', reign: '1649~1659', roleType: 'drifter_king', kingName: 'Hyojong',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Eoyeongcheong tüfek eğitmeni', trueJob: 'Hyojong, Joseon\'un 17. Kralı',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: 'Eoyeongcheong Kuzey Ordusu', desc: 'Fitilli tüfek ve tüfek birliği atış gücü +%25, kuzey seferi morali yükselir' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: 'Gürbüz bir eğitmen Pyongyang kışlası ve meyhanelerinde seçkin tüfekçileri eğitiyor.',
      rumor: 'Pyongyang\'da tüfek eğitimini şeytan gibi veren gürbüz bir subay var. Kuzeye vurmak için sabırsızlandığı söyleniyor.',
      quote: 'Shenyang\'ın acısını unutmadım! Seçkin tüfekçilerle kuzey ruhunu geri alalım!',
      cutsceneLine: 'Barut dumanıyla dolu talim sahasının ötesinde, kuzey seferini hayal eden 17. kral emir veriyor.',
      bio: 'Shenyang\'daki rehinelik yıllarının acısını aşan, kuzey seferine hazırlanmak için Eoyeongcheong\'u güçlendiren ve Rusya seferlerini kazanan 17. kral.',
      chron: [[1649, '17. kral olarak tahta çıkar'], [1654, 'Ruslara karşı 1. seferde zafer'], [1658, 'Ruslara karşı 2. seferde zafer']]
    },
    {
      id: 'hyeonjong', n: 'Hyeonjong', realName: 'Yi Yeon', hj: '顯宗', title: 'Kıtlık Yardım Kralı',
      era: 'Joseon', reign: '1659~1674', roleType: 'drifter_king', kingName: 'Hyeonjong',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Gyeongsin Kıtlığı yardım görevlisi', trueJob: 'Hyeonjong, Joseon\'un 18. Kralı',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: 'Jinhyulcheong Yardımı', desc: 'Kuraklık ve kıtlık hasarı -%50, tarım ve nüfus toparlanma hızı x2' },
      synergy: [], unlockFr: 25,
      hint: 'Bir memur Hanyang veya Cheongju pazarlarında aç insanlara tahıl dağıtıyor.',
      rumor: 'Cheongju pazarında ambarları açıp açları doyuran iyi kalpli bir yardım görevlisi var.',
      quote: 'Halk açlıktan ölürse yas ayinleri tartışmasının ne faydası var! Önce kıtlık ürünleri ekelim.',
      cutsceneLine: 'Kuraklıktan kavrulan tarlalara tatlı yağmur gibi tahıl dağıtan 18. kral yaklaşıyor.',
      bio: 'Yesong tartışmaları ve Joseon\'un en kötü felaketi Gyeongsin Kıtlığı sırasında halkı rahatlatmak ve Daedong Yasası\'nı genişletmek için çalışan 18. kral.',
      chron: [[1659, '18. kral olarak tahta çıkar'], [1670, 'Gyeongsin Kıtlığı\'nda yardımı yönetir']]
    },
    {
      id: 'sukjong', n: 'Sukjong', realName: 'Yi Sun', hj: '肅宗', title: 'Sangpyeong Tongbo Masa oyuncusunu',
      era: 'Joseon', reign: '1674~1720', roleType: 'drifter_king', kingName: 'Sukjong',
      cities: ['dongnae', 'hanyang'], disguiseJob: 'Sangpyeong Tongbo para simsarı', trueJob: 'Sukjong, Joseon\'un 19. Kralı',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: 'Sangpyeong Tongbo Dolaşımı', desc: 'Tüm dükkân ve pazar geliri +%30, ticaret marjı +%20' },
      synergy: [], unlockFr: 30,
      hint: 'Büyük bir tüccar Dongnae ve Hanyang pazarlarında sikke dolaşımını ve Ulleungdo\'nun savunmasını tartışıyor.',
      rumor: 'Dongnae pazarında tek bir Sangpyeong Tongbo dizisiyle sekiz eyaletin fiyatlarını oynatan büyük bir tüccar belirdi.',
      quote: 'Ulusun yaşaması için para akmalı, toprağın korunması için sınır taşları dikilmeli!',
      cutsceneLine: 'Sangpyeong Tongbo sikkelerinin berrak sesiyle güçlü kraliyet otoritesinin 19. kralı ileri çıkıyor.',
      bio: 'Hizip değişimleri boyunca güçlü kraliyet otoritesi kullanan, Sangpyeong Tongbo\'yu ülke çapında dolaşıma sokan, Baekdusan sınır steli dikmiş ve An Yong-bok\'un Ulleungdo savunmasını destekleyen 19. kral.',
      chron: [[1674, '19. kral olarak tahta çıkar'], [1678, 'Sangpyeong Tongbo\'nun ülke çapında dolaşımı'], [1712, 'Baekdusan sınır stelini diker']]
    },
    {
      id: 'gyeongjong', n: 'Gyeongjong', realName: 'Yi Yun', hj: '景宗', title: 'Nazik Hattat Kral',
      era: 'Joseon', reign: '1720~1724', roleType: 'drifter_king', kingName: 'Gyeongjong',
      cities: ['hanyang'], disguiseJob: 'Hanyang eczanesi hattatı', trueJob: 'Gyeongjong, Joseon\'un 20. Kralı',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: 'Nazik Erdem Yönetimi', desc: 'Maiyet arasındaki çatışmayı hafifletir, kültür ve hat atölyesi geliri +%25' },
      synergy: [], unlockFr: 25,
      hint: 'Nazik bir âlim bir Hanyang eczanesinin yanında sessizce hat yazıyor.',
      rumor: 'Bir âlim Hanyang eczanesinde kalıyor; bedeni zayıf ama yazısı ve karakteri yeşim gibi berrak.',
      quote: 'Hizip kavgasının bıçağı yerine, sıcak bir ilaç ve hat sanatıyla kalpleri yatıştırmak istiyorum.',
      cutsceneLine: 'Mürekkebin sessiz kokusuyla, çalkantı içinde nazikliğini koruyan 20. kral sizi selamlıyor.',
      bio: 'Zayıf sağlığa ve Sinim Tasfiyesi\'nin kasırgasına rağmen nazik doğasını koruyan, Jang Hui-bin\'in oğlu 20. kral.',
      chron: [[1720, '20. kral olarak tahta çıkar'], [1724, 'Ölür']]
    },
    {
      id: 'yeongjo', n: 'Yeongjo', realName: 'Yi Geum', hj: '英祖', title: 'Tangpyeong ve Gyunyeok\'un Yaşlı Kralı',
      era: 'Joseon', reign: '1724~1776', roleType: 'drifter_king', kingName: 'Yeongjo',
      cities: ['hanyang'], disguiseJob: 'Cheonggyecheon temizleme gözetmeni', trueJob: 'Yeongjo, Joseon\'un 21. Kralı',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: 'Tangpyeong Politikası · Gyunyeok Yasası', desc: 'İnşaat, yol ve kanalizasyon yapımı maliyeti -%35, istikrarlı vergi geliri ve daha yüksek kamuoyu' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: 'Titiz yaşlı bir adam Hanyang\'daki Cheonggyecheon su yolunu bizzat inceliyor ve işçileri acele ettiriyor.',
      rumor: 'Hanyang deresinin kenarında askerî kumaş vergisinin yarıya indirilmesi ve su yollarının temizlenmesi gerektiğini gürleyen yaşlı bir gözetmen var.',
      quote: '52 yıl hüküm sürdüm ve halkı doyurdum... yine de yalnızca oğlum Seon\'a baba olamadım.',
      cutsceneLine: 'Cheonggyecheon\'un yeni kanalının üzerinde, Joseon\'un en uzun hüküm süren yenileyici kralı Yeongjo, bastonuna dayanıp duruyor.',
      bio: '52 yıl hüküm süren ve Tangpyeong politikası, Gyunyeok Yasası ve Cheonggyecheon temizliğiyle Joseon\'un canlanışına önderlik eden, ama Veliaht Prens Sado\'nun trajedisini bırakan 21. kral.',
      chron: [[1724, '21. kral olarak tahta çıkar'], [1750, 'Gyunyeok Yasası\'nı çıkarır'], [1760, 'Cheonggyecheon temizliğini tamamlar']]
    },
    {
      id: 'jeongjo', n: 'Jeongjo', realName: 'Yi San', hj: '正祖', title: 'Reformcu Kral · Hwaseong\'un Mimarı',
      era: 'Joseon', reign: '1776~1800', roleType: 'drifter_king', kingName: 'Jeongjo',
      cities: ['suwon', 'hanyang'], disguiseJob: 'Suwon Hwaseong usta inşaatçısı · Gyujanggak âlimi', trueJob: 'Jeongjo, Joseon\'un 22. Kralı',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: 'Sinhae Tonggong · Hwaseong\'u İnşa Etmek', desc: 'İnşaat maliyeti -%25, ticaret geliri +%25, okçu isabeti ve gücü +%25' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: 'Vakur bir usta inşaatçı, Suwon kale şantiyesinde vinç planlarını serip yay kirişlerini kontrol ediyor.',
      rumor: 'Suwon\'da kaleyi vinçle inşa etmek ve tüccarlara serbest ticaret açmak isteyen tuhaf bir usta inşaatçı belirdi.',
      quote: 'Ben Veliaht Prens Sado\'nun oğluyum! Joseon\'un yeni şafağını soyla değil, yetenekle açacağım!',
      cutsceneLine: 'Suwon Hwaseong\'un görkemli surları üzerinde reformcu kral Jeongjo\'nun kararlı sesi yankılanıyor.',
      bio: 'Gyujanggak\'ı kurarak, Sinhae Tonggong\'u çıkararak, Suwon Hwaseong\'u inşa ederek ve Jangyongyeong\'u yaratarak geç Joseon rönesansına önderlik eden 22. kral. Ticarette, zanaatte ve ilimde eşit derecede usta.',
      chron: [[1776, '22. kral olarak tahta çıkar; Gyujanggak\'ı kurar'], [1791, 'Sinhae Tonggong\'u çıkarır'], [1796, 'Suwon Hwaseong\'u tamamlar']]
    },
    {
      id: 'sunjo', n: 'Sunjo', realName: 'Yi Gong', hj: '純祖', title: 'Devlet Kölelerini Özgür Bırakan Kral',
      era: 'Joseon', reign: '1800~1834', roleType: 'drifter_king', kingName: 'Sunjo',
      cities: ['jeongju', 'hanyang'], disguiseJob: 'Reform vakanüvis âlimi', trueJob: 'Sunjo, Joseon\'un 23. Kralı',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: 'Devlet Kölelerinin Azadı', desc: 'Şehir doğal nüfus artışı +%30, daha yüksek emek geliri' },
      synergy: [], unlockFr: 25,
      hint: 'Jeongju ve Hanyang\'daki genç bir âlim, kuzeybatıya yönelik ayrımcılıktan ve kraliçe akrabası klanların yönetiminden yakınıyor.',
      rumor: 'Jeongju pazarında devlet köle kayıtlarını yakıp bütün insanların eşitliği için haykıran genç bir âlim var.',
      quote: 'Kraliçe akrabası klanların duvarını yıkamamanın acısı — bu sefer senin gücünle çözmek istiyorum.',
      cutsceneLine: 'Yanan köle kayıtlarının küllerinin ötesinde, 23. kral yeni bir çağa bakıyor.',
      bio: '66.000 devlet kölesini özgür bırakan ama Andong Kim klanının kraliçe akrabası yönetimi ve Hong Gyeong-rae\'nin isyanı altında acı çeken 23. kral.',
      chron: [[1800, '23. kral olarak tahta çıkar'], [1801, 'Devlet Kölelerinin Azadı'], [1811, 'Hong Gyeong-rae\'nin isyanı']]
    },
    {
      id: 'heonjong', n: 'Heonjong', realName: 'Yi Hwan', hj: '憲宗', title: 'Nakseonjae\'nin Sanatsever Kralı',
      era: 'Joseon', reign: '1834~1849', roleType: 'drifter_king', kingName: 'Heonjong',
      cities: ['hanyang'], disguiseJob: 'Nakseonjae kitap koleksiyoncusu', trueJob: 'Heonjong, Joseon\'un 24. Kralı',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: 'Nakseonjae Kütüphanesi', desc: 'Kitap, baskı ve kültür araştırma maliyeti -%30' },
      synergy: [], unlockFr: 25,
      hint: 'Düzgün giyimli genç bir âlim Hanyang\'daki bir kitapçıda nadir kitaplar ve resimler topluyor.',
      rumor: 'Nadir eski kitapları bir bakışta değerlendiren keskin gözlü genç bir lord, Hanyang\'daki bir kitapçıya sık uğruyor.',
      quote: 'Kraliçe akrabası yönetiminin gölgesinde bile kitap ve sanatın kıvılcımını hiç söndürmedim.',
      cutsceneLine: 'Nakseonjae\'nin eski kitap kokusu arasında, genç sanatsever 24. kral gülümsüyor.',
      bio: 'Kraliçe akrabası yönetimine rağmen hat sanatında, resimde ve ilimde derin ustalık gösteren, sekiz yaşında tahta çıkan 24. kral.',
      chron: [[1834, '8 yaşında 24. kral olarak tahta çıkar'], [1847, 'Changdeokgung\'da Nakseonjae\'yi inşa eder']]
    },
    {
      id: 'cheoljong', n: 'Cheoljong', realName: 'Yi Byeon', hj: '哲宗', title: 'Ganghwa Bekârı',
      era: 'Joseon', reign: '1849~1863', roleType: 'drifter_king', kingName: 'Cheoljong',
      cities: ['ganghwa'], disguiseJob: 'Ganghwa oduncusu · çiftçisi', trueJob: 'Cheoljong, Joseon\'un 25. Kralı',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: 'Ganghwa Bekârı\'nın Sabanı', desc: 'Tarımsal üretim +%30, köylü ayaklanmalarını barışçıl çözme bonusu' },
      synergy: [], unlockFr: 25,
      hint: 'Genç bir çiftçi Ganghwa Adası tarlalarında gösterişsizce saban sürüp odun kesiyor.',
      rumor: 'Ganghwa\'da çiftçilikte ve marangozlukta usta, kraliyet kanı taşıdığı söylenen genç bir adam var.',
      quote: 'Kral olsam da en rahat olduğum şey toprak kokusu ve halkın teri. Önce tarımı canlandıralım!',
      cutsceneLine: 'Ganghwa tarlalarının toprak kokusuyla, halkın dostu Ganghwa Bekârı sabanını omuzluyor.',
      bio: 'On dokuz yaşında kral olana dek Ganghwa\'da çiftçilik yapan ve halkın zorluklarını herkesten derin anlayan 25. kral.',
      chron: [[1849, '25. kral olarak tahta çıkar'], [1862, 'Imsul Köylü Ayaklanması; Üç İdareyi Düzeltme Dairesi kurulur']]
    },
    {
      id: 'gojong', n: 'Gojong', realName: 'Yi Myeong-bok', hj: '高宗', title: 'Kore İmparatorluğu\'nun Gwangmu İmparatoru',
      era: 'Joseon', reign: '1863~1907', roleType: 'drifter_king', kingName: 'Gojong',
      cities: ['hanyang'], disguiseJob: 'Modernleştirici diplomat · Gwangmu reformcusu', trueJob: 'Gojong, Kore İmparatorluğu\'nun İlk İmparatoru',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: 'Gwangmu Reformu · Modernleşme', desc: 'Elektrik, demiryolu ve modern tesis inşa maliyeti -%30, diplomatik müzakere +%20' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: 'Hanyang\'da orta yaşlı bir reformcu tramvayları, elektriği ve modern diplomatik belgeleri inceliyor.',
      rumor: 'Hanyang pazarında Batı elektrik lambalarını ve demiryollarını getirip bağımsız bir imparatorluk kurmamız gerektiğini savunan bir bakan var.',
      quote: 'Bu sefer büyük güçlerce itilip kakılmayacağım; kendi ellerimizle gurur duyacağımız modern bir imparatorluk kuracağız!',
      cutsceneLine: 'Kore İmparatorluğu\'nun altın ejderha cüppesinin eteğiyle, Gwangmu İmparatoru Gojong yeni bir çağ açıyor.',
      bio: 'Yabancı tecavüzü ortasında Kore İmparatorluğu\'nu ilan eden ve Gwangmu Reformu, modern tesisler ve Lahey\'e gizli elçilerle bağımsızlığı korumaya çabalayan 26. kral ve ilk imparator.',
      chron: [[1863, '26. kral olarak tahta çıkar'], [1897, 'Kore İmparatorluğu\'nu ilan eder; Gwangmu Reformu'], [1907, 'Lahey\'e gizli elçiler gönderir; tahttan çekilmeye zorlanır']]
    },
    {
      id: 'sunjong', n: 'Sunjong', realName: 'Yi Cheok', hj: '純宗', title: 'Kore İmparatorluğu\'nun Son İmparatoru',
      era: 'Joseon', reign: '1907~1910', roleType: 'drifter_king', kingName: 'Sunjong',
      cities: ['hanyang'], disguiseJob: 'Changdeokgung\'un son vakanüvisi', trueJob: 'Sunjong, Kore İmparatorluğu\'nun 2. İmparatoru',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: 'Tarihi Geri Çeviren Mühür', desc: 'Ulusal krizlerde kamuoyu ve bağımsızlık iradesi +%35, eğitim ve kültür bonusu' },
      synergy: ['gojong'], unlockFr: 25,
      hint: 'Hanyang\'daki Changdeokgung yakınında sessiz bir figür, Joseon tarihini korumak için kayıt tutuyor.',
      rumor: 'Hanyang\'daki bir kitapçıda, ulusun kaybolmadığı yeni bir tarih görmek istediğini söylerken gözleri kızaran soylu bir misafir var.',
      quote: 'Gözlerimi yeniden açtığım bu yerde... lütfen egemenliğinin asla alınmadığı bir Joseon olsun.',
      cutsceneLine: 'Son kraliyet mührünün ışığı zamanda geri akıyor, alınmayacak yeni bir Joseon\'u aydınlatıyor.',
      bio: 'Kaybolmuş bir ulusun acısını çekmiş Kore İmparatorluğu\'nun son imparatoru, şimdi yeni bir tarihe tanık olmak üzere zamanın kavşağında yeniden canlandı.',
      chron: [[1907, 'Kore İmparatorluğu\'nun 2. imparatoru olarak tahta çıkar'], [1910, '1910 Ulusal Aşağılanması']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: 'Kim Man-deok', realName: 'Kim Man-deok', hj: '金萬德', title: 'Jeju\'nun Büyük Yardım Tüccarı',
      era: 'Joseon', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: 'Kim Man-deok',
      cities: ['jeju', 'hanyang'], disguiseJob: 'Jeju han simsarı (kadın tüccar)', trueJob: 'Joseon\'un en büyük tüccarı',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: 'Jeju Yardım Tüccarı', desc: 'Ticaret ve dükkân geliri +%40, kıtlıkta kamuoyu fırlar' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Jeju limanında büyük bir kadın tüccar halkı doyurmak için ambarlarını açıyor.',
      rumor: 'Bütün servetini açları kurtarmaya harcayan Jeju\'nun kadın tüccarı Kim Man-deok\'un şöhreti Hanyang\'a bile ulaştı.',
      quote: 'Servet biriktirmek için değildir; yalnızca açları kurtardığında parlar.',
      cutsceneLine: 'Jeju deniz rüzgârının ötesinde, ülkenin ticaretini elinde tutan ve halkı kurtaran büyük tüccar gülümsüyor.',
      bio: '1795\'teki büyük Jeju kıtlığında tüm servetini anakara pirinci almaya harcayıp sayısız insanı kurtaran Jeju\'nun kadın tüccarı; Jeongjo tarafından çağrıldı ve Geumgangsan\'ı gezdi.',
      chron: [[1739, 'Doğar'], [1795, 'Jeju\'da kıtlık yardımı'], [1796, 'Jeongjo ile görüşme ve Geumgangsan gezisi'], [1812, 'Ölür']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: 'Nongae', realName: 'Ju Non-gae', hj: '論介', title: 'Chokseongnu\'nun Doğru Kadını',
      era: 'Joseon', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: 'Nongae',
      cities: ['jinju'], disguiseJob: 'Jinju devlet gisaengi', trueJob: 'Nongae, Jinju\'nun Doğru Kadını',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: 'Yüzüklerin Kararlılığı', desc: 'Japonlara ve işgalcilere karşı düşman komutan morali -%30, pusu savunması' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'On parmağında da yeşim yüzükler takan kararlı bir kadın, Jinju\'daki Chokseongnu\'da Nam Nehri kıyısında duruyor.',
      rumor: 'Jinju\'daki Chokseongnu\'da bir Japon generalin önünde gözünü bile kırpmayan ateşli bir kadın var.',
      quote: 'İki elimdeki yüzükleri sıktım. Düşmanla birlikte bu nehre atlamam gerekse bile Jinju\'yu koruyacağım.',
      cutsceneLine: 'Nam Nehri sisi ve on yeşim yüzük parıldarken Jinju\'nun doğru kadını kararını veriyor.',
      bio: 'Imjin Savaşı\'nın ikinci muharebesinde Jinju Kalesi düştükten sonra Chokseongnu\'da bir düşman generalini kucaklayıp Nam Nehri\'ne atlayan Jinju\'nun doğru kadını.',
      chron: [[1574, 'Jangsu\'da doğar'], [1593, 'Jinju Kalesi\'ndeki Chokseongnu\'da dava uğruna ölür']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: 'Nam Ja-hyeon', realName: 'Nam Ja-hyeon', hj: '南慈賢', title: 'Bağımsızlık Ordusunun Annesi · Kan Mektubu Generali',
      era: 'Modern', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: 'Nam Ja-hyeon',
      cities: ['shenyang', 'andong'], disguiseJob: 'Mançurya bağımsızlık ordusu ulağı', trueJob: 'Batı Askerî İdaresi\'nin kadın generali',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: 'Kan Mektubu Generali', desc: 'Kuzey ve bağımsızlık ordusu muharebesi +%30, casusluk ve sızma +%35' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: 'Siyah palto giymiş sert bir kadın kahraman Andong ve Shenyang\'da bağımsızlık ordusunu topluyor.',
      rumor: 'Mançurya ile Andong arasında dolaşan, parmağını kesip kanla mektup yazan ve düşman saflarına dalan bir kadın general varmış.',
      quote: 'Bağımsızlık kanla yazılır! Gerekirse parmağımı keser, kan mektubuyla dünyaya haykırırım!',
      cutsceneLine: 'Mançurya\'nın şiddetli kar fırtınasının içinden, bağımsızlık ordusunun annesi Nam Ja-hyeon tüfeğini kaldırıyor.',
      bio: 'Eulmi gönüllü ordusunda kocasını kaybettikten sonra Mançurya\'ya sürgüne giden, Batı Askerî İdaresi ile savaşan ve Milletler Cemiyeti komisyonuna kan mektubu gönderen kadın bağımsızlık aktivisti.',
      chron: [[1872, 'Andong\'da doğar'], [1919, 'Mançurya\'ya sürgüne gider; Batı Askerî İdaresi\'ne katılır'], [1932, 'Milletler Cemiyeti komisyonuna kan mektubu iletir'], [1933, 'Harbin\'de dava uğruna ölür']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: 'Yu Gwan-sun', realName: 'Yu Gwan-sun', hj: '柳寬順', title: 'Aunae\'nin Alevi',
      era: 'Modern', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: 'Yu Gwan-sun',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Ewha Haktang öğrencisi', trueJob: 'Yu Gwan-sun, 1 Mart Hareketi\'nin Alevi',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: 'Yaşasın Kore Bağımsızlığı', desc: 'Kamuoyu ve moral toparlanması +%50, gönüllü ordu ve milis toplama x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: 'Taegukgi taşıyan ateşli bir kız, Hanyang ve Cheongju pazarlarında bağımsızlık iradesini yayıyor.',
      rumor: 'Cheongju ve Aunae pazarlarında binlerce insanın yüreğini kıpırdatan genç bir kız belirdi.',
      quote: 'Tırnaklarım sökülse, bacaklarım kırılsa da vatanı kaybetmenin acısıyla kıyaslanır mı!',
      cutsceneLine: 'Aunae pazarını dolduran \'Manse\' tezahüratları arasında yenilmez bir alev parlıyor.',
      bio: 'Ewha Haktang öğrencisiyken 1 Mart Hareketi\'ne katılan, memleketi Cheonan\'daki Aunae pazarında Manse gösterisine önderlik eden ve Seodaemun Hapishanesi\'nde ölen ulusal kahraman.',
      chron: [[1902, 'Cheonan\'da doğar'], [1916, 'Ewha Haktang\'a girer'], [1919, '1 Nisan\'da Aunae pazarındaki Manse gösterisine önderlik eder'], [1920, 'Seodaemun Hapishanesi\'nde ölür']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: 'Kwon Ki-ok', realName: 'Kwon Ki-ok', hj: '權基玉', title: 'Kore\'nin İlk Kadın Pilotu',
      era: 'Modern', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: 'Kwon Ki-ok',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Genç bağımsızlık aktivisti · pilot', trueJob: 'Kwon Ki-ok, Göklerin Bağımsızlık Savaşçısı',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: 'Göklerin Bağımsızlık Ordusu', desc: 'Hava kuvvetleri ve menzilli atış gücü +%35, keşif görüş alanı x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: 'Ateşli bir kadın Pyongyang ve Hanyang göklerine bakarak uçak planları çiziyor.',
      rumor: 'Pyongyang\'da bizzat uçak uçurup düşmana gökten vuracağını haykıran cesur bir kadın pilot var.',
      quote: 'Göklerden vatanıma bakarken bağımsızlığın kanatlarını mutlaka açacağım!',
      cutsceneLine: 'Pervane gürültüsü ve dalgalanan beyaz bir eşarpla, Kore\'nin ilk kadın pilotu gökyüzünü yarıyor.',
      bio: 'Pyongyang\'da 1 Mart Hareketi\'ne katıldıktan sonra Çin\'deki Yunnan Askerî Havacılık Okulu\'ndan mezun olup Kore\'nin ilk kadın pilotu olan ve kendini bağımsızlığa ve hava kuvvetleri kurmaya adayan kadın.',
      chron: [[1901, 'Pyongyang\'da doğar'], [1919, 'Pyongyang Manse Hareketi\'ne katılır'], [1925, 'Çin\'deki Yunnan Askerî Havacılık Okulu\'ndan mezun olur'], [1988, 'Ölür']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: 'Ahn Jung-geun', realName: 'Ahn Jung-geun', hj: '安重根', title: 'Harbin\'in Doğru Eylemi',
      era: 'Modern', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: 'Ahn Jung-geun',
      cities: ['haeju', 'haesamwi'], disguiseJob: 'Genç Haeju avcısı', trueJob: 'Ahn Jung-geun, Kore Gönüllü Ordusu Korgenerali',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'Harbin\'in Silah Sesi', desc: 'Keskin nişancılık ve menzilli isabet +%40, düşman generallere karşı düello kazanma oranı +%30' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Omzunda av tüfeği taşıyan, gönüllü ordu iradesini yüreğinde barındıran genç bir avcı Haeju pazarında.',
      rumor: 'Haeju\'da bir atışı bile kaçırmamasıyla ünlü genç bir adam varmış. Ulusu düşünmekten uyuyamıyor.',
      quote: 'Kore bağımsızlığı feryadı göğe ulaştığında, mutlaka dans edip \'Manse\' diye haykıracağım.',
      cutsceneLine: 'Harbin İstasyonu\'nun düdüğü arasında, sarsılmaz bir parmak ucu tarihin tetiğini çekiyor.',
      bio: 'Hwanghae Eyaleti Haeju\'dan gönüllü ordu lideri. Primorye\'de Kore Gönüllü Ordusu\'na komuta etti, 1909\'da Harbin İstasyonu\'nda Ito Hirobumi\'yi vurdu ve \'Doğu\'nun Barışı Üzerine\'yi yazdığı Lushun Hapishanesi\'nde öldü.',
      chron: [[1879, 'Haeju\'da doğar'], [1907, 'Primorye\'ye sürgüne gider; gönüllü ordu faaliyetleri'], [1909, 'Harbin\'de doğru eylem'], [1910, 'Lushun Hapishanesi\'nde ölür']]
    },
    {
      id: 'kimgu', n: 'Kim Gu', realName: 'Kim Gu', hj: '金九', title: 'Baekbeom · Geçici Hükümet Başkanı',
      era: 'Modern', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: 'Kim Gu',
      cities: ['haeju', 'hanyang'], disguiseJob: 'Haeju Donghak bölge lideri', trueJob: 'Kim Gu, Kore Geçici Hükümeti Başkanı',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'Dileğim', desc: 'Maiyet sadakati kaybı yok, gizli cemiyet ve casusluk verimi +%40' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Donghak bölge lideri olarak tanınan genç bir adam Haeju\'da güçlü delikanlıları topluyor.',
      rumor: 'Haeju\'nun Palbong bölge lideri henüz on dokuz yaşında yüzlerce adama komuta ediyormuş. Ruhu bir kaplanınki gibi.',
      quote: 'İlk dileğim bağımsızlık, ikinci dileğim bağımsızlık, üçüncü dileğim ulusumuzun tam bağımsızlığıdır.',
      cutsceneLine: 'Donghak sancağı Haeju yamaçlarında yükseliyor ve Baekbeom\'un uzun yolculuğu başlıyor.',
      bio: 'Hwanghae Eyaleti Haeju\'da doğdu. Donghak bölge liderliğinden sonra kendini bağımsızlığa adadı, Kore Geçici Hükümeti Başkanı oldu ve Yi Bong-chang ile Yun Bong-gil\'in eylemlerine önderlik eden Kore Vatansever Örgütü\'nü kurdu.',
      chron: [[1876, 'Haeju\'da doğar'], [1894, 'Donghak Köylü Devrimi\'ne katılır (Palbong bölge lideri)'], [1919, 'Şanghay\'da Geçici Hükümet\'e katılır'], [1931, 'Kore Vatansever Örgütü\'nü kurar'], [1940, 'Geçici Hükümet Başkanı']]
    },
    {
      id: 'yunbonggil', n: 'Yun Bong-gil', realName: 'Yun Bong-gil', hj: '尹奉吉', title: 'Maeheon · Hongkou\'nun Doğru Eylemi',
      era: 'Modern', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: 'Yun Bong-gil',
      cities: ['hongju', 'hanyang'], disguiseJob: 'Hongju gece okulu öğretmeni', trueJob: 'Kore Vatansever Örgütü\'nden Yun Bong-gil',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: 'Yemek Kabı Bombası', desc: 'Pusu ve patlayıcı hasarı +%50, kırsal aydınlanma yoluyla kasaba kamuoyu +20' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: 'Genç bir adam Hongju\'da her gece çiftçilere okumayı öğretiyor.',
      rumor: 'Hongju\'da çiftçilere okumayı öğretmek için gece okulu açan genç bir adam var. Gözlerinin sıradan göz olmadığı söyleniyor.',
      quote: 'Bir adam evden çıkarsa, canlı dönmez.',
      cutsceneLine: 'Bahar güneşiyle dolu bir parkta, su matarası taşıyan genç bir adamın adımları tarihi değiştiriyor.',
      bio: 'Chungcheong Eyaleti Yesan\'da doğdu. Memleketinde gece okulları ve köylü aydınlanma hareketi yürüttü, sonra Şanghay\'a gidip Kore Vatansever Örgütü\'ne katıldı ve 1932 Hongkou Parkı eyleminden sonra dava uğruna öldü.',
      chron: [[1908, 'Yesan\'da doğar'], [1926, 'Gece okulu açar; kırsal aydınlanma'], [1931, 'Kore Vatansever Örgütü\'ne katılır'], [1932, 'Hongkou Parkı eylemi; dava uğruna ölür']]
    },
    {
      id: 'hongbeomdo', n: 'Hong Beom-do', realName: 'Hong Beom-do', hj: '洪範圖', title: 'Uçan Hong Beom-do · Bongodong Generali',
      era: 'Modern', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: 'Hong Beom-do',
      cities: ['hoeryong', 'ganggye'], disguiseJob: 'Gapsan dağ avcısı', trueJob: 'Hong Beom-do, Kore Bağımsızlık Ordusu Başkomutanı',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: 'Bongodong · Cheongsanri', desc: 'Dağ ve pusu muharebesi +%40, avcı (tüfekçi) toplama x2' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: 'Kaplan bile yakaladığı söylenen bir dağ avcıları kaptanı kuzey dağlarında avcılar topluyor.',
      rumor: 'Gapsan ve Samsu tepelerinde yürürken mesafeleri kısalttığı söylenen bir avcı kaptanı var. Japonlar adını duyunca titriyor.',
      quote: 'Dağlar bizim yanımızda. Her vadide avcılar bekliyor.',
      cutsceneLine: 'Bongodong vadisinde silah sesleri yankılanıyor ve avcıların pususu düşmanı yutuyor.',
      bio: 'Pyongyang\'dan dağ avcısı. Gapsan ve Samsu\'da avcı gönüllü ordusu kurdu ve Kore Bağımsızlık Ordusu Başkomutanı olarak 1920\'de Bongodong\'da Japonları ezdi, Cheongsanri\'de savaştı.',
      chron: [[1868, 'Pyongyang\'da doğar'], [1907, 'Gapsan ve Samsu avcı gönüllü ordusu'], [1920, 'Bongodong\'da büyük zafer · Cheongsanri Savaşı'], [1943, 'Kazakistan\'da ölür']]
    }
  ];

  const HERO_BY_ID = Object.fromEntries(TIME_HEROES.map(h => [h.id, h]));
  window.TIME_HEROES = TIME_HEROES;
  window.HERO_BY_ID = HERO_BY_ID;

  /* ---------- 1-1. 3D 평상복(casual) + 전투복(battle) 돌려막기 기본 매핑 (오너 팩 1129 원문) ---------- */
  // 나머지 남성 인물 41명에도 3D 평상복(casual) + 전투복(battle) 돌려막기 기본 매핑 자동 부여
  TIME_HEROES.forEach(h => {
    if (h.model3d) return;
    const isKing = !!h.kingName || h.id === 'gongmin';
    const isAnc = h.roleType === 'ancient_hero';
    const isHeavy = h.st.str >= 85 || h.st.tac >= 90;
    h.model3d = {
      casual: h.id === 'gungye' ? 'base_m_monk' : isKing ? 'base_m_king' : 'base_m_scholar',
      battle: isAnc ? 'base_m_armor_anc' : 'base_m_armor_jos',
      topCol: isKing ? 0x9c2424 : 0x3b4d63,
      botCol: 0x2c241d,
      armorCol: isHeavy ? 0x6b2020 : 0x2e4a6b,
      headPart: h.id === 'gungye' ? 'eyepatch' : isKing ? 'ikseon' : isAnc ? 'jougwan' : 'dujung',
      weapon: h.id === 'taejo' || h.id === 'jeongjo' ? 'bow' : h.id === 'kimdeokryeong' ? 'mace' : 'sword',
      scale: h.st.str >= 96 ? [1.06, 1.06, 1.06] : h.age <= 20 ? [0.92, 0.93, 0.92] : [1.0, 1.0, 1.0]
    };
  });

  /* ---------- 2. 인연 시너지 정의 (9종: 원래 8 + 오너 팩 「구국의 여걸들」) ---------- */
  const HERO_SYNERGIES = [
    { id: 'syn_3gen', n: 'Üç Neslin Barışması', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: 'Tüm alanlarda kamuoyu yükselir + idare ve kültür +%20' },
    { id: 'syn_dad_son', n: 'Demir Kan ve Bilge Kral', members: ['taejong', 'sejong'], need: 2, desc: 'Araştırma hızı +%20, güvenlik ve vergiler +%20' },
    { id: 'syn_gyeyu', n: 'Gyeyu\'nun Kefareti', members: ['danjong', 'sejo'], need: 2, desc: 'Her iki figürün sadakati her zaman 100\'de kalır' },
    { id: 'syn_hwangsan', n: 'Hwangsanbeol\'un Ötesinde', members: ['gyebaek', 'kimyusin'], need: 2, desc: 'Muharebe saldırısı ve savunması +%15' },
    { id: 'syn_north4', n: 'Kuzeyin Dört Cennet Kralı', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: 'Kuzey ve Mançurya muharebesi +%30' },
    { id: 'syn_joseon4', n: 'Joseon\'un Yenilmez Generalleri', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: 'Kuşatma savunması ve deniz muharebesi +%25, daha fazla gönüllü ordu acemisi' },
    { id: 'syn_modern3', n: '100 Yıl Erken Modernleşme', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: 'Modern teknoloji araştırma süresi -%25' },
    { id: 'syn_songak', n: 'Taebong ve Goryeo Rüyası', members: ['gungye', 'gongmin'], need: 2, desc: 'Ticaret ve casusluk verimi +%30' },
    { id: 'syn_heroines', n: 'Ulusu Kurtaran Kahraman Kadınlar', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: 'Tüm alanlarda kamuoyu +25, ticaret ve gönüllü ordu toplama +%20' },
    { id: 'syn_indep', n: 'Kore Bağımsızlığının Yıldızı', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: 'Gönüllü ordu toplama x2, muharebe morali +%25, casusluk +%30' }
  ];
  window.HERO_SYNERGIES = HERO_SYNERGIES;

  /* ---------- 3. 회차 해금 판정: 5회차부터 (게임의 직업 회차 규칙과 같은 셈법 m.runs+1) · 테스트 모드는 바로 ---------- */
  const UNLOCK_RUN = 5, KINGS_RUN = 4;   // 1201 오너: 4회차 조선국왕전(옛 만세군웅) · 5회차 구국영웅전(옛 시공의 틈)
  const ERA_RUN = { allstar: KINGS_RUN, rift: UNLOCK_RUN };
  function runOpen(n) {
    try {
      if (typeof metaGet === 'function') { const m = metaGet(); if (m.all || (m.runs || 0) + 1 >= n) return true; }
      if (typeof ccCheat === 'function' && ccCheat()) return true;
      if (window.DEMO_DEV) return true;
    } catch (e) {}
    return false;
  }
  const eraOpen = id => runOpen(ERA_RUN[id] || 1);
  window.thEraOpen = eraOpen;
  function isHellUnlocked() {
    try {
      if (typeof metaGet === 'function') { const m = metaGet(); if (m.all || (m.runs || 0) + 1 >= UNLOCK_RUN) return true; }
      if (typeof ccCheat === 'function' && ccCheat()) return true;
      if (window.DEMO_DEV) return true; // 체험판은 회차·테스트 모드를 1회차로 고정 → 개발자 시험(Ctrl+Alt+Shift+`)만 연다
    } catch (e) {}
    return false;
  }
  window.isTimeHeroesUnlocked = isHellUnlocked;

  /* ---------- 3-1. 왕의 신분(조선 국왕 27 + 광개토·궁예·공민왕)은 가신 등용 불가. 세자·장수는 가능 ---------- */
  // 12/03 설계2 WEB-17: 조선국왕전 고르기 목록 = 표류 왕 26 + 단종(roleType 은 비극 왕족 prince 로 두고 여기서만 왕으로) = 27명
  const KING_PICK_EXTRA = new Set(['danjong']);
  const thKingPick = h => !!h && (h.roleType === 'drifter_king' || KING_PICK_EXTRA.has(h.id));
  window.thKingPick = thKingPick;
  // 12/03 설계2 WEB-03: 조선국왕전은 즉위한 왕으로 시작 — game.js becomeKing 과 같은 상태(국왕 권한·관직·조선 고을 = 내 영지)를 말·소리 없이 맞춘다
  const KING_START_RANK = 8;
  function kingStart1203() {
    G.king = true; G.kingYear = G.y; G.p.rank = KING_START_RANK; G.p.prof = 'king';
    if (G.wars) G.wars.joseon = false; G.rebel = false;
    for (const c of Object.values(G.cities || {})) if (c && c.owner === 'joseon') { c.owner = 'player'; try { if (typeof applyTech === 'function') applyTech(c); } catch (e) {} }
    try { if (G.cities.hanyang && G.cities.hanyang.owner === 'player') G.p.city = 'hanyang'; } catch (e) {}
  }
  const KING_IDS = new Set(TIME_HEROES.filter(h => h.roleType === 'drifter_king').map(h => h.id).concat(['gwanggaeto', 'gungye', 'gongmin']));
  const KING_NAMES = new Set(TIME_HEROES.filter(h => KING_IDS.has(h.id)).flatMap(h => [h.n, h.kingName].filter(Boolean)));
  const isKingHero = r => !!r && (KING_IDS.has(r.thId) || KING_NAMES.has(String(r.realN || r.n || '').replace(/\s*\(\?\)$/, '')));
  window.isTimeHeroKing = isKingHero;
  // 게임의 등용 처리(G.ret.push)는 thId 를 옮기지 않는다 → rid('th_<id>')로도 찾는다
  const retHas = id => !!(G && G.ret && G.ret.some(rt => rt.thId === id || rt.rid === 'th_' + id));

  /* ---------- 3-2. (1201 오너 결정) 왕 직업 인물은 무력·전술 70 상한. 단 「특별한 왕」은 그대로 ----------
   * 특별한 왕 = 기획서 3-2 표의 유형이 「군사」(태조·세조·효종)·「군정」(태종)인 왕 + 정복 군주 광개토대왕(3-1 표 무력98·전술99,
   * 명세서 3-1 에서 전투복 base_m_armor_anc 를 입는 왕). 나머지 왕(궁예·공민왕 포함)은 70 으로 깎는다. */
  const SPECIAL_KINGS = new Set(['taejo', 'taejong', 'sejo', 'hyojong', 'gwanggaeto']);
  const KING_CAP = 70;
  TIME_HEROES.forEach(h => {
    if (!KING_IDS.has(h.id)) return;
    h.isKing = true;
    if (SPECIAL_KINGS.has(h.id)) { h.specialKing = true; return; }
    for (const k of ['str', 'tac']) if (h.st[k] > KING_CAP) { (h.stOrig = h.stOrig || {})[k] = h.st[k]; h.st[k] = KING_CAP; }
  });
  // 기획서 3-2 표의 ★ 표시(태종·세종·단종·정조) — 선택 목록·도감에 ★ 로 보인다
  ['taejong', 'sejong', 'danjong', 'jeongjo'].forEach(id => { if (HERO_BY_ID[id]) HERO_BY_ID[id].star = true; });
  window.TH_SPECIAL_KINGS = SPECIAL_KINGS;

  /* ---------- 4. 신규 시나리오 등록 (ERAS) — 체험판(DEMO.era 로 한 시대 고정)에는 넣지 않는다 ---------- */
  const DEMO_ERA = !!(window.DEMO && window.DEMO.era);
  if (!DEMO_ERA && typeof ERAS !== 'undefined' && Array.isArray(ERAS)) {
    if (!ERAS.some(e => e.id === 'allstar')) {
      ERAS.push({
        id: 'allstar', n: 'Joseon Kralları Günlüğü', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: 'Tur 4\'ten itibaren · Joseon\'un 27 kralından birini seç, tahta çıktığı yıla dön ve ulusu o kral olarak yönet.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: 'Kurtarıcılar Günlüğü', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: 'Tur 5\'ten itibaren · 1894. Yi Sun-sin\'den Yu Gwan-sun\'a, Kore\'nin tüm kahramanları aynı anda uyanıyor. Onları bul ve ulusu savun!'
      });
    }
  }

  /* ---------- 5. 초상화 프리로드 + 폴백 ----------
   * 1201: 초상을 실제로 그리는 곳은 하나 — hero_pt(웹 heropt1130.js · 체험판 forest1123.js 의 「역사 인물 초상」 덧씌우기)가
   * drawPortrait 의 가장 바깥에서 이름/pt 로 영웅을 찾아 그린다(내 영웅이면 고른 스킨). 아래 loadImg 는 게임이 IMG 를 직접 쓰는 곳 대비. */
  if (typeof loadImg === 'function') {
    TIME_HEROES.forEach(h => {
      try { loadImg('pt_' + h.pt, 'img/pt_' + h.pt + '.webp'); } catch (e) {}
    });
  }
  if (typeof drawCards === 'function') {
    const _dc = drawCards;
    window.drawCards = function (w, L) {
      _dc.apply(this, arguments);
      try {
        w.querySelectorAll('[data-face]').forEach(cv => {
          const r = L.find(x => String(x.id) === cv.dataset.face);
          if (!r || !r.pt) return;
          const k = 'pt_' + r.pt;
          if (window.HERO_PT || (typeof IMG !== 'undefined' && IMG[k] && IMG[k].complete && IMG[k].naturalWidth > 0)) {
            drawPortrait(cv, { n: r.n, pt: r.pt, seed: r.seed || shash(String(r.id)), sex: r.sex || 'm', age: r.age || 35 });
          }
        });
      } catch (e) {}
    };
  }

  /* ---------- 5-1. 초상 스킨 (명세 2: 인물당 최대 20종, img/heroes/<id>/NN.webp) ----------
   * 아래 표는 build_skins.py 가 img 폴더를 보고 다시 쓴다(파일이 없는 번호는 표에 없음 = UI 에 안 나옴).
   * 01 이 대표 초상(img/pt_hero_<id>.webp)과 같은 그림이면 01 은 대표 초상 파일을 가리킨다(같은 그림을 두 번 싣지 않음).
   * style = 3D 옷 자동 매핑 꼬리표(5-2), cape = 망토·포인트 색. 표에 없는 인물은 대표 초상 1장이 기본 스킨. */
  /* @@HERO_SKINS_BEGIN */
  const HERO_SKINS = {
    gwanggaeto: [
      {"idx": 1, "label": "Goguryeo lamel zırh · tüylü başlık", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "Genç Büyük Kral · kanatlı miğfer", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "Karlı ova kuzey seferi · kürk zırh", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "Mürekkep · tüylü taç", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "Sarayda imparator · ejderha cüppesi", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "Kükreyen fatih", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "Gizlenme · kuzeyli avcı", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "Önden taç giyme zırhı", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "Savaş meydanının hâkimi", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "Günbatımında Okçu Kral", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: 'Ana portre', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['Memur kırmızı cüppesi', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['Âlim kıyafeti', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['General zırhı', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['Askerî subay perçinli zırhı', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['Keşiş cüppesi', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['Halk jeogori ve bajisi', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['Okçu kıyafeti', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['Soylu hanım hanboku', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', 'Sarı jeogori · koyu kırmızı etek'], ['#c8e6c9', '#ad1457', 'Açık yeşil jeogori · mor etek'], ['#ffffff', '#1a3a6e', 'Beyaz jeogori · lacivert etek'],
    ['#f8bbd0', '#5d4037', 'Pembe jeogori · kestane rengi etek'], ['#bbdefb', '#c2185b', 'Gök mavisi jeogori · koyu pembe etek'], ['#ffe0b2', '#2e7d32', 'Kayısı rengi jeogori · yeşil etek']];
  // 명세 베이스 8종 → 기존 옷. 근대 여성복·여성 갑옷은 목록에 없다 → 한복 / 남자 두정갑을 0.88 로 줄여 입힘(명세 3-1 의 허용안)
  const BASE_OUTFIT = { base_m_king: 'npc_official', base_m_scholar: 'npc_seonbi', base_m_armor_anc: 'npc_general', base_m_armor_jos: 'm_armor',
    base_m_monk: 'npc_monk', base_f_hanbok: 'f_hanbok', base_f_modern: 'f_hanbok', base_f_warrior: 'm_armor' };
  // 스킨 style 꼬리표 → 그 스킨에서 바꿔 입는 옷 (없는 쪽은 인물 기본 model3d)
  const STYLE_OUTFIT = { armor_gold: { battle: 'npc_general' }, armor_iron: { battle: 'm_armor' }, armor_fur: { battle: 'npc_general', casual: 'm_jeogori_baji' },
    king_gold: { casual: 'npc_official' }, hunter: { casual: 'm_jeogori_baji', battle: 'npc_soldier_bow' }, scholar: { casual: 'npc_seonbi' },
    monk: { casual: 'npc_monk' }, hanbok: { casual: 'f_hanbok' } };
  const hsl = c => { const n = typeof c === 'number' ? c : parseInt(String(c).slice(1), 16); const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l];
    const s = d / (1 - Math.abs(2 * l - 1)); const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  const cdist = (a, b) => { const A = hsl(a), B = hsl(b); const dh = Math.min(Math.abs(A[0] - B[0]), 360 - Math.abs(A[0] - B[0])) / 180;
    return (Math.min(A[1], B[1]) > 0.2 ? dh * 1.5 : 0) + Math.abs(A[1] - B[1]) * 0.6 + Math.abs(A[2] - B[2]); };
  // 색이 거의 없는 원래 색(#ffffff)은 「색을 고르지 않음」이라 따로 두고, 그 밖의 색 변형 중 가장 가까운 것
  function pickOutfit(base, top, bot) {
    const C = OUTFIT_CAT[base]; if (!C) return null;
    const cands = C[2].map((t, k) => ({ key: `${base}#${k}`, tint: t, d: k ? cdist(t, top) + (C[3] ? cdist(t, bot) : 0) : 9 }))
      .concat(C[3] ? OUTFIT_COMBOS.map(([t, b, nm], k) => ({ key: `${base}#s${k}`, tint: '#ffffff', top: t, bottom: b, nm, d: cdist(t, top) + cdist(b, bot) })) : []);
    const o = cands.reduce((a, b) => (b.d < a.d ? b : a));
    const k = o.key.split('#')[1];
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · renk ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
  }
  function heroOutfit(id, idx) {
    const h = HERO_BY_ID[id]; if (!h || !h.model3d) return null;
    const m = h.model3d, sk = skinsOf(id).find(s => s.idx === idx) || null, st = (sk && STYLE_OUTFIT[sk.style]) || {};
    const cape = sk && sk.cape ? sk.cape : null;
    const casual = pickOutfit(st.casual || BASE_OUTFIT[m.casual], st.casual && cape ? cape : m.topCol, m.botCol);
    const battle = pickOutfit(st.battle || BASE_OUTFIT[m.battle], cape || m.armorCol, m.armorCol);
    const fem = m.battle === 'base_f_warrior';
    return { hero: id, skin: sk ? sk.idx : 1, style: sk ? sk.style || null : null, casual, battle, spec: { casual: m.casual, battle: m.battle },
      scale: m.scale, battleScale: fem ? [0.88, 0.94, 0.88] : m.scale, headPart: m.headPart, weapon: sk && sk.style === 'hunter' ? 'bow' : m.weapon,
      topCol: m.topCol, botCol: m.botCol, armorCol: m.armorCol };
  }
  window.heroOutfit = heroOutfit;
  window.HERO_OUTFIT_CAT = OUTFIT_CAT;
  // 웹판 옛 3D 마을(town3d.js t3HeroLook)이 주인공을 그릴 때 평상복 색·관을 따른다. 게임이 쓰지 않으면 아무 일도 없음.
  if (typeof t3HeroLook === 'function') {
    const _hl = t3HeroLook;
    window.t3HeroLook = function () {
      const L = _hl.apply(this, arguments);
      try {
        const o = G && G.p && G.p.heroId && heroOutfit(G.p.heroId, G.p.heroSkin);
        if (!o) return L;
        const num = c => parseInt(String(c).slice(1), 16), c = o.casual;
        const top = c.top ? num(c.top) : c.tint !== '#ffffff' ? num(c.tint) : o.topCol, bot = c.bottom ? num(c.bottom) : o.botCol;
        const hat = { ikseon: 'ikseon', jougwan: 'jeonrip', dujung: 'jeonrip' }[o.headPart] || L.hat;
        return { ...L, top, bot, hat, skirt: /^f_/.test(c.base) ? 1 : L.skirt, robe: /npc_official|npc_seonbi|npc_monk/.test(c.base) ? 1 : L.robe };
      } catch (e) { return L; }
    };
  }

  /* ---------- 5-3. 컷신 더빙 (더빙 전달표 2: 기존 evdub 방식) ----------
   * A) snd/herodub/<언어>.mp3 + <언어>.json ({id:{o,d}} 또는 {t:{id:{o,d}}}) 합본 — 있으면 이것을 쓴다
   * B) 없으면 snd/herodub/<heroId>.mp3 개별 파일. 파일이 없으면 조용히 건너뜀(징 소리만). 파일만 넣으면 자동 인식.
   * 징(sfx gong) 0.4초 뒤 재생 · 배경음 낮춤(AUD.duck) · 컷신 닫으면 바로 줄이고 멈춤 · 소리 끔/음성 음량(SND.vol.vo) 따름. */
  const DUB_TONE = { // 더빙 전달표 1 의 연기 톤 (대사는 각 인물 quote 와 같다)
    gwanggaeto: 'Derin, görkemli bas; ateşli bir büyük kralın emreden sesi', eulji: 'Sakin, telaşsız, vakur bir stratejist tonu', gyebaek: 'Ciddi, kararlı savaşçı; alçak, sağlam vurgu',
    gungye: 'İlk yarı keskin delilik ve bağırma, ikinci yarı fısıldayan, tekinsiz bir gülümseme', cheok: 'Kaba, neşeli, sert general; güçlü kararlılık', taejong: 'Soğuk, ağırbaşlı demir kanlı kral; dizginlenmiş karizma',
    sejong: 'Bilge bir kralın sıcak, şefkatli ama kararlı sesi', danjong: 'Berrak, kırılgan genç bir erkek çocuk sesi; hüzünden sonra çiçek açan kararlılık',
    jeongjo: 'Berrak, kesin, genç ila orta yaşlı reformcu kral; güçlü beyanlar', yisunsin: 'Sarsılmaz, dizginlenmiş vakar; derin, güvenilir bas'
  };
  const HERO_DUB = Object.fromEntries(TIME_HEROES.map(h => [h.id, { line: h.quote, tone: DUB_TONE[h.id] || '', file: `snd/herodub/${h.id}.mp3` }]));
  window.HERO_DUB = HERO_DUB;
  const DUB = {}; let dubCur = null;
  const dubLang = () => window.LANG || 'ko';
  const dubGet = lang => {
    if (!DUB[lang]) {
      const S = DUB[lang] = { t: null };
      S.p = fetch(`snd/herodub/${lang}.json`).then(r => (r.ok ? r.json() : null)).catch(() => null).then(J => { S.t = J ? (J.t || J) : null; });
    }
    return DUB[lang];
  };
  function dubStop() {
    const me = dubCur; dubCur = null; if (!me) return;
    clearTimeout(me.tm); clearInterval(me.iv);
    const a = me.a; if (!a) return;
    try { if (typeof AUD !== 'undefined' && AUD.fade) AUD.fade(a, 0, 150, () => a.pause()); else a.pause(); } catch (e) { try { a.pause(); } catch (e2) {} }
    setTimeout(() => { try { a.pause(); } catch (e) {} }, 220);
  }
  function dubPlay(h) {
    dubStop();
    const me = { tm: 0, iv: 0, a: null }; dubCur = me;
    me.tm = setTimeout(() => {
      const lang = dubLang(), S = dubGet(lang);
      S.p.then(() => {
        if (dubCur !== me || typeof AUD === 'undefined' || typeof SND === 'undefined') return;
        const T = S.t && S.t[h.id];
        const sprite = T && typeof T.o === 'number';
        const a = AUD.play(sprite ? `snd/herodub/${lang}.mp3#t=${T.o},${T.o + T.d}` : HERO_DUB[h.id].file, SND.vol.vo);
        me.a = a; window.__thDub = { id: h.id, src: a ? a.src : null };
        if (!a) return;
        try { AUD.duck(a, 200, SND.duckVo); } catch (e) {}
        if (sprite) me.iv = setInterval(() => { if (a.paused || a.ended) { clearInterval(me.iv); return; } if (a.currentTime >= T.o + T.d) { clearInterval(me.iv); a.pause(); } }, 50);
      });
    }, 400);
  }
  window.heroDubStop = dubStop;

  /* ---------- 5-4. 지도 위 내 말(travelToken)은 전신 그림 tk_fig_<pt> 를 찾는다 → 영웅 pt(hero_<id>)엔 그 그림이 없어 404 ----------
   * 같은 신분의 기존 전신 그림을 빌려 준다(새 그림 없음). */
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === 'Modern' ? 'f_modern' : 'f_common')
    : h.roleType === 'prince' ? 'm_yangban' : 'm_general';
  if (typeof travelToken === 'function') {
    const _tt = travelToken;
    window.travelToken = function () {
      try {
        const h = G && G.p && HERO_BY_ID[G.p.heroId], f = h && 'tk_fig_' + h.pt;
        if (f && typeof IMG !== 'undefined' && !IMG[f] && typeof loadImg === 'function') { const b = 'tk_fig_' + figOf(h); IMG[f] = IMG[b] || loadImg(b, 'img/' + b + '.webp'); }
      } catch (e) {}
      return _tt.apply(this, arguments);
    };
  }

  /* ---------- 6. 인물 등장 고유 풀스크린 컷신 (showHeroCutscene) ---------- */
  (function injectCutsceneCSS() {
    if (document.getElementById('th-cutscene-css')) return;
    const st = document.createElement('style');
    st.id = 'th-cutscene-css';
    st.textContent = `
      #th-cs{position:fixed;inset:0;z-index:9200;display:flex;align-items:center;justify-content:center;background:rgba(12,7,4,.92);backdrop-filter:blur(3px);font-family:"Gowun Batang",var(--body),serif;animation:thFadeIn .35s ease-out}
      #th-cs .th-stage{position:relative;width:min(92vw,860px);border:3px solid #c9a24a;box-shadow:0 18px 60px rgba(0,0,0,.85),inset 0 0 60px rgba(0,0,0,.55);background:radial-gradient(circle at 25% 40%,var(--th-col,#6b241c) 0%,#1a110b 72%);color:#f6ebd2;padding:28px 30px;overflow:hidden}
      #th-cs .th-stage::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(120deg,rgba(255,232,175,.04) 0 2px,transparent 2px 14px);pointer-events:none}
      #th-cs .th-row{position:relative;display:grid;grid-template-columns:190px 1fr;gap:24px;align-items:center;z-index:2}
      @media(max-width:640px){#th-cs .th-row{grid-template-columns:1fr;text-align:center}}
      #th-cs .th-port-wrap{position:relative;display:flex;flex-direction:column;align-items:center;animation:thSlideIn .6s cubic-bezier(.2,.8,.2,1)}
      #th-cs canvas{width:176px;height:212px;border:3px solid #e6c76e;box-shadow:0 8px 28px rgba(0,0,0,.7),0 0 24px rgba(230,199,110,.35);background:#e9dcbc}
      #th-cs .th-seal{position:absolute;top:-10px;left:-6px;writing-mode:vertical-rl;background:#a8321f;color:#fff4dc;border:1px solid #f2d58b;padding:7px 5px;font-weight:900;font-size:15px;letter-spacing:.18em;box-shadow:0 4px 12px #0008;animation:thPop .45s .2s both}
      #th-cs .th-sub{font-size:13px;color:#e6c76e;letter-spacing:.14em;margin-bottom:4px;opacity:0;animation:thFadeUp .5s .25s forwards}
      #th-cs .th-name{font-family:"Do Hyeon","Gowun Batang",serif;font-size:clamp(30px,5vw,46px);line-height:1.1;color:#fff7e0;text-shadow:0 3px 16px rgba(0,0,0,.85);margin:0 0 8px;opacity:0;animation:thFadeUp .55s .35s forwards}
      #th-cs .th-name span{font-size:20px;color:#e6c76e;margin-left:8px;font-weight:400}
      #th-cs .th-nar{font-size:14.5px;color:#e4d3b0;line-height:1.6;margin:0 0 12px;opacity:0;animation:thFadeUp .55s .55s forwards}
      #th-cs .th-quote{background:linear-gradient(90deg,rgba(243,231,204,.95),rgba(230,211,168,.92));color:#2a1a10;border-left:5px solid #a8321f;padding:12px 16px;font-size:16px;font-weight:700;line-height:1.55;margin-bottom:12px;box-shadow:0 6px 18px rgba(0,0,0,.45);opacity:0;animation:thFadeUp .5s .75s forwards}
      #th-cs .th-perk{display:inline-block;background:rgba(201,162,74,.2);border:1px solid #c9a24a;color:#ffe6a3;padding:5px 11px;font-size:12.5px;border-radius:2px;margin-bottom:14px;opacity:0;animation:thFadeUp .5s .95s forwards}
      #th-cs .th-go{display:block;margin-left:auto;background:linear-gradient(#b5482f,#8a2f20);color:#fff6dc;border:1px solid #e6c76e;padding:8px 22px;font-family:var(--display);font-size:15px;cursor:pointer;opacity:0;animation:thFadeUp .4s 1.05s forwards}
      #th-cs .th-go:hover{filter:brightness(1.12)}
      @keyframes thFadeIn{from{opacity:0}to{opacity:1}}
      @keyframes thSlideIn{from{opacity:0;transform:translateX(-28px) scale(.94)}to{opacity:1;transform:none}}
      @keyframes thPop{from{opacity:0;transform:scale(1.6)}to{opacity:1;transform:none}}
      @keyframes thFadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
      .th-badge{display:inline-block;padding:1px 5px;font-size:10.5px;background:#7a2b18;color:#fff3d6;border-radius:2px;margin-left:4px}
      .th-box{background:#f7eed9;border:2px solid #b8860b;padding:10px;margin:8px 0;color:#2a1e14}
      .th-box h4{margin:0 0 6px;font-size:14px;color:#7a2b18}
      .th-skins{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 4px}
      .th-skin{width:54px;padding:2px;border:2px solid #c9b48a;background:#fffaf0;cursor:pointer;display:flex;flex-direction:column;align-items:center;font:10px/1.2 sans-serif;color:#3a2a18}
      .th-skin img{width:46px;height:46px;object-fit:cover;display:block}
      .th-skin.on{border-color:#a8321f;box-shadow:0 0 0 2px #e6c76e}
      .th-skin small{display:block;max-width:50px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      .th-outfit{font-size:11.5px;color:#5a4630}
      #th-cs .th-fx{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}
      #th-cs.fx-war .th-fx::before{content:"";position:absolute;left:-20%;top:46%;width:140%;height:6px;background:linear-gradient(90deg,transparent,#fff,#ffe9b0,transparent);transform:rotate(-24deg);box-shadow:0 0 18px #fff;animation:thSlash .5s .15s both}
      #th-cs.fx-war .th-stage{animation:thShake .35s .3s 2}
      #th-cs.fx-war .th-fx{background:radial-gradient(circle at 80% 20%,rgba(190,30,20,.35),transparent 60%)}
      #th-cs.fx-sea .th-fx{background:repeating-radial-gradient(ellipse at 50% 120%,rgba(150,200,230,.16) 0 10px,transparent 10px 26px);animation:thWave 3s linear infinite}
      #th-cs.fx-jamo .th-fx span{position:absolute;bottom:-30px;color:rgba(240,200,110,.55);font-size:24px;font-weight:900;animation:thJamo 4.5s linear infinite}
      #th-cs.fx-mystic .th-fx{background:radial-gradient(circle at 22% 42%,rgba(255,215,120,.55),rgba(120,40,160,.45) 30%,transparent 62%);animation:thFlare 1.6s ease-in-out infinite alternate}
      #th-cs.fx-mystic .th-quote{animation:thFadeUp .5s .75s forwards,thJitter .12s 1.3s 6}
      @keyframes thSlash{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
      @keyframes thShake{0%,100%{transform:none}25%{transform:translate(-6px,3px)}75%{transform:translate(5px,-3px)}}
      @keyframes thWave{from{background-position:0 0}to{background-position:0 -52px}}
      @keyframes thJamo{from{transform:translateY(0);opacity:0}15%{opacity:1}to{transform:translateY(-560px) rotate(25deg);opacity:0}}
      @keyframes thFlare{from{opacity:.55}to{opacity:1}}
      @keyframes thJitter{0%,100%{transform:none}50%{transform:translateX(2px)}}
    `;
    document.head.appendChild(st);
  })();

  // 확장기획서 프롬프트1 의 인물별 컷신 연출 (가벼운 CSS 판): 군사형 검광·흔들림 / 해전 물결 / 문치 금빛 자모 / 기인 보랏빛 섬광
  const CS_FX = { war: ['gwanggaeto', 'cheok', 'gyebaek', 'nami', 'kimdeokryeong', 'imkyeongeop', 'taejo', 'namjahyeon'], sea: ['yisunsin'],
    jamo: ['sejong', 'jeongjo', 'sohyeon', 'gongmin', 'seongjong'], mystic: ['gungye', 'yeonsan'] };
  const fxOf = id => Object.keys(CS_FX).find(k => CS_FX[k].includes(id)) || '';
  function showHeroCutscene(h, mode) {
    return new Promise(resolve => {
      try { if (typeof sfx === 'function') sfx('gong'); } catch (e) {}
      try { dubPlay(h); } catch (e) {}
      const old = document.getElementById('th-cs');
      if (old) old.remove();
      const el = document.createElement('div');
      el.id = 'th-cs';
      if (fxOf(h.id)) el.className = 'fx-' + fxOf(h.id);
      const label = mode === 'start' ? 'Bir Tarihî Figürün Yeniden Doğuşu' : mode === 'awaken' ? 'Gerçek Kimliğin Uyanışı' : 'Zamanın Kahramanıyla Karşılaşma';
      el.innerHTML = `
        <div class="th-fx">${fxOf(h.id) === 'jamo' ? 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split('').map((c, i) => `<span style="left:${(i * 7 + 3) % 96}%;animation-delay:${(i * 0.31) % 4}s">${c}</span>`).join('') : ''}</div>
        <div class="th-stage" style="--th-col:${h.theme || '#6b241c'}">
          <div class="th-row">
            <div class="th-port-wrap">
              <div class="th-seal">${esc(h.era)}</div>
              <canvas id="th-cs-cv" width="176" height="212"></canvas>
            </div>
            <div>
              <div class="th-sub">${esc(label)} · ${esc(h.title)} (${esc(h.reign)})</div>
              <h2 class="th-name">${esc(h.n)}<span>${esc(h.hj)}</span></h2>
              <p class="th-nar">${esc(h.cutsceneLine || h.bio)}</p>
              <div class="th-quote">“${esc(h.quote)}”</div>
              <div class="th-perk">★ Özgün avantaj: <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">Devam ▶</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(el);
      const cv = el.querySelector('#th-cs-cv');
      try {
        const hasCustom = !!window.HERO_PT || typeof IMG !== 'undefined' && IMG['pt_' + h.pt] && IMG['pt_' + h.pt].complete && IMG['pt_' + h.pt].naturalWidth > 0;
        drawPortrait(cv, { n: `${h.n} (${h.trueJob})`, pt: hasCustom ? h.pt : null, seed: shash('th_' + h.id), sex: h.sex || 'm', age: h.age || 35 });
      } catch (e) {}
      const done = () => { try { dubStop(); } catch (e) {} document.removeEventListener('keydown', kd, true); el.remove(); resolve(); };
      const kd = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); done(); } };
      document.addEventListener('keydown', kd, true);
      el.querySelector('#th-cs-ok').addEventListener('click', done);
    });
  }
  window.showHeroCutscene = showHeroCutscene;

  /* ---------- 7. 캐릭터 생성 패치: 5회차 시나리오 해금 + 역사 인물로 직접 플레이 ---------- */
  const isNewEra = id => id === 'allstar' || id === 'rift';
  function makePlayBox(unlocked) {
    const box = document.createElement('div');
    box.id = 'th-play-box';
    box.className = 'th-box';
    const opts = TIME_HEROES.map(h =>
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [Kral]' : ''} — ${h.title} · Güç${h.st.str}/Zek${h.st.int}/Tak${h.st.tac}/Tic${h.st.biz}/Üre${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ Doğrudan tarihî bir figür olarak oyna</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? 'açıldı' : `${UNLOCK_RUN}+ tur`}</div>
            <label style="margin-bottom:6px">Oynanabilir figürü seç
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">Modern zaman yolcusu · varsayılan kahraman</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>Zamanda savrulan 46 kahraman normal çağlarda da görünür · pazar söylentileri ve zorunlu karşılaşmalar dahil</span>
            </label>`;
    box.querySelector('#cc-hero-pick').addEventListener('change', e => {
      const id = e.target.value;
      CC.heroId = id || null;
      if (id && HERO_BY_ID[id]) {
        const h = HERO_BY_ID[id];
        CC.name = h.n;
        CC.sex = h.sex || 'm';
        CC.age = h.age || 32;
        CC.start = h.cities[0] || 'hanyang';
        CC.base = { ...h.st };
        Object.keys(CC.bonus || {}).forEach(k => { CC.bonus[k] = 0; });
        CC.heroSkin = skinOk(id, CC.heroSkin);
      }
      fillSkins(box);
      renderCreate();
    });
    box.querySelector('#cc-rift-on').addEventListener('change', e => {
      CC.timeRiftOn = e.target.checked;
    });
    fillSkins(box);
    return box;
  }
  // 명세 5-1: 고른 인물의 스킨 썸네일(있는 파일만) → 고르면 CC.heroSkin, 아래에 3D 평상복/전투복 옷 번호
  function fillSkins(box) {
    const wrap = box.querySelector('.th-skin-wrap'); if (!wrap) return;
    const id = CC.heroId;
    if (!id || !HERO_BY_ID[id]) { wrap.innerHTML = ''; return; }
    CC.heroSkin = skinOk(id, CC.heroSkin);
    const o = heroOutfit(id, CC.heroSkin);
    wrap.innerHTML = `<div class="th-skins">${skinsOf(id).map(s => `<button type="button" class="th-skin${s.idx === CC.heroSkin ? ' on' : ''}" data-sk="${s.idx}" title="${esc(s.label)}"><img src="${esc(s.img)}" alt="" loading="lazy"><small>${String(s.idx).padStart(2, '0')} ${esc(s.label)}</small></button>`).join('')}</div>`
      + (o ? `<div class="th-outfit">3D günlük kıyafet: ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · Savaş kıyafeti: ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
    wrap.querySelectorAll('.th-skin img').forEach(im => im.addEventListener('error', () => { im.closest('.th-skin').style.display = 'none'; }, { once: true }));
    wrap.querySelectorAll('.th-skin').forEach(b => b.addEventListener('click', () => { CC.heroSkin = +b.dataset.sk; fillSkins(box); }));
  }
  if (typeof renderCreate === 'function') {
    const _rc = renderCreate;
    window.renderCreate = function () {
      const unlocked = isHellUnlocked();
      if (isNewEra(CC.era) && !eraOpen(CC.era)) CC.era = 'early';
      if (!unlocked && CC.heroId && !(CC.era === 'allstar' && eraOpen('allstar') && HERO_BY_ID[CC.heroId] && thKingPick(HERO_BY_ID[CC.heroId]))) CC.heroId = null;
      const ret = _rc.apply(this, arguments);
      try {
        // 7-1) #cc-era 잠금 표시 (체험판)
        const eraSel = document.getElementById('cc-era');
        if (eraSel && !unlocked) {
          Array.from(eraSel.options).forEach(op => {
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}+ tur)`, '') + ` (kilitli — ${UNLOCK_RUN}+ tur)`; }
          });
        }
        // 7-2) 기본 설정 패널(체험판) 또는 웹판 마법사 3단계 그림판에 '역사 인물로 시작하기' 삽입
        const basic = document.querySelector('.cr-basic');
        if (basic && !document.getElementById('th-play-box')) basic.appendChild(makePlayBox(unlocked));
        placeWizardBox();
        // 역사 인물 선택 중이면 능력치를 해당 인물 스탯으로 유지
        if (CC.heroId && HERO_BY_ID[CC.heroId]) {
          const h = HERO_BY_ID[CC.heroId];
          CC.base = { ...h.st };
        }
      } catch (e) { console.error('th renderCreate', e); }
      return ret;
    };
  }
  // 기본 설정이 마법사 3단계 그림판에 가려진다(웹판 title1126.js #m27-pt[data-s="3"] · 체험판 evnote1126.js #m27-st[data-step="3"])
  // → 그 위에 상자를 띄운다. 그림판은 renderCreate 없이도 다시 그려지므로 DOM 을 지켜보다 다시 붙인다.
  function placeWizardBox() {
    const st = document.querySelector('#m27-pt[data-s="3"]') || document.querySelector('#m27-st[data-step="3"]');
    if (!st || st.querySelector('#th-play-box')) return;
    const old = document.getElementById('th-play-box'); if (old) old.remove();
    const box = makePlayBox(isHellUnlocked());
    box.style.cssText = 'position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:5;width:min(92%,560px);font-size:13px';
    if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
    st.appendChild(box);
  }
  // (12/01 00:50 웹판 timeheroes1130.js 에 다른 작업자가 넣은 시대 카드 잠김 꾸밈 — 그대로 옮김)
  const ERA_CSS = `.m26-ov .m26-era h4{color:#fff6d6!important;font-weight:900!important;font-size:clamp(17px,1.7vw,24px)!important;text-shadow:0 2px 2px #000,0 0 6px rgba(0,0,0,.6);letter-spacing:.03em}
.m26-ov .m26-era .y{font-size:clamp(18px,1.55vw,24px)!important;line-height:1.1!important;font-weight:900!important;color:#ffe9a8!important;background:rgba(14,8,4,.9)!important;padding:1px 10px!important;top:6px!important;bottom:auto!important;border-width:2px!important;text-shadow:0 1px 2px #000}
.m26-ov .m26-era.lock h4{opacity:1!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.15;font-size:clamp(15px,1.4vw,20px)!important;min-height:2.3em;display:flex;align-items:center;justify-content:center;color:#ffe9a8!important}
.m26-ov .m26-era.lock p{opacity:.9!important;color:#efe2c2}
.m26-ov .m26-era.lock .im i{filter:blur(2.5px) grayscale(.55) brightness(.62)!important;transform:scale(1.08)}
.m26-ov .m26-era .sil{position:absolute;inset:0;pointer-events:none}.m26-ov.era .m26-era .y{position:relative!important;z-index:2}.m26-ov .m26-era .sil svg{width:100%;height:100%}
.m26-ov .m26-era .lk{position:absolute;left:0;right:0;top:4px;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;padding-left:6px;gap:6px;color:#ffe9a8}
.m26-ov .m26-era .lk svg{width:clamp(18px,1.6vw,26px);height:clamp(18px,1.6vw,26px);fill:#ffe9a8;filter:drop-shadow(0 2px 3px #000)}
.m26-ov .m26-era .lk b{font-size:clamp(12px,1.05vw,16px);line-height:1.2;padding:1px 8px;background:rgba(20,12,6,.88);border:1px solid #c9a24a;border-radius:3px;font-weight:900}`;
  // 웹판 첫 화면 「새로 시작」 시대 카드(.m26-era)에도 잠금 표시
  function lockEraCards() {
    const cards = [...document.querySelectorAll('.m26-era[data-e="allstar"]:not(.lock),.m26-era[data-e="rift"]:not(.lock)')].filter(c => !eraOpen(c.dataset.e));
    if (!cards.length) return;
    if (!document.getElementById('th-eracss')) { const st = document.createElement('style'); st.id = 'th-eracss'; st.textContent = ERA_CSS; document.head.appendChild(st); }
    const SIL = '<svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax slice"><path d="M50 8c-9 0-15 7-15 16 0 7 4 13 9 15-14 3-24 10-26 21h64c-2-11-12-18-26-21 5-2 9-8 9-15 0-9-6-16-15-16z" fill="#120c08" opacity=".78"/></svg>';
    const LK = '<svg viewBox="0 0 24 24"><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3z"/></svg>';
    cards.forEach(c => {
      const RN = ERA_RUN[c.dataset.e] || UNLOCK_RUN;
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}+ tur ile açılır`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '+ tur</b></div>');
    });
  }
  try {
    // 1201: 열린 조선국왕전·구국영웅전 카드에도 그림(조선 중기·조선 말기 그림을 빌림)
    const eraImgFill = () => document.querySelectorAll('.m26-era[data-e="allstar"] .im i,.m26-era[data-e="rift"] .im i').forEach(i => { if (/url\(["']?[^"')]/.test(i.style.backgroundImage)) return; const c = i.closest('.m26-era'); const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i'); if (src) i.style.backgroundImage = src.style.backgroundImage; });
    new MutationObserver(() => { try { placeWizardBox(); lockEraCards(); eraImgFill(); } catch (e) {} })
      .observe(document.body || document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  /* ---------- 8. startGame / intro 패치 ---------- */
  if (typeof startGame === 'function') {
    const _sg = startGame;
    window.startGame = function () {
      // 판정은 시작 전에: 게임의 startGame 이 회차(runs)를 올리기 전 값으로 본다
      const unlocked = isHellUnlocked();
      if (isNewEra(CC.era) && !eraOpen(CC.era)) CC.era = 'early';
      const kingRun = CC.era === 'allstar' && eraOpen('allstar') && CC.heroId && HERO_BY_ID[CC.heroId] && thKingPick(HERO_BY_ID[CC.heroId]);
      if (kingRun) { const h = HERO_BY_ID[CC.heroId], y = parseInt(String(h.reign), 10), e = ERAS.find(x => x.id === 'allstar'); if (e && y) { e.y = y; e.m = 1; } CC.prof = 'king'; }   // 조선국왕전: 그 왕 즉위한 해에서 왕으로 시작
      const heroId = (unlocked || kingRun) && CC.heroId && HERO_BY_ID[CC.heroId] ? CC.heroId : null;
      if (heroId && !kingRun && ERAS.some(x => x.id === 'rift')) { CC.era = 'rift'; const e = ERAS.find(x => x.id === 'rift'); e.y = 1894; e.m = 1; const tg = window.TRAGIC1202 && window.TRAGIC1202[heroId]; if (tg) { e.y = tg.y; e.m = tg.m; } }   // 1202: 비극의 왕족은 자기 비극의 해에서 시작   // 1201 오너: 모든 인물은 조선 말기(1894) 시작
      const heroSkin = heroId ? skinOk(heroId, CC.heroSkin) : null;
      const r = _sg.apply(this, arguments);
      try {
        G.timeRiftOn = G.era === 'rift' || (unlocked && G.era !== 'allstar' && CC.timeRiftOn !== false);   // 1201: 조선국왕전은 표류 영웅 없이, 구국영웅전은 모두
        G.thFound = G.thFound || {};
        G.thAwake = G.thAwake || {};
        G.thForced = G.thForced || {};
        if (heroId) {
          const h = HERO_BY_ID[heroId];
          G.p.heroId = h.id;
          G.p.heroPerk = h.perk;
          G.p.st = { ...h.st };
          G.p.pt = h.pt;
          G.p.heroSkin = heroSkin; // 명세 5-4 세이브 호환: G 통째로 저장되므로 그대로 남는다
          G.p.outfit = heroOutfit(h.id, heroSkin); // {casual:{key,glb,..}, battle:{..}} — 3D(유니티 2단계)가 읽을 옷 번호
          G.thFound[h.id] = 1;
          if (kingRun && G.era === 'allstar') kingStart1203();   // 12/03 설계2 WEB-03
          G.thAwake[h.id] = 1;
          try { const tg = window.TRAGIC1202 && window.TRAGIC1202[h.id]; if (tg && G.era === 'rift' && tg.city && G.cities[tg.city]) G.p.city = tg.city; } catch (e) {}   // 1202: 시작 고을
        }
      } catch (e) { console.error('th startGame', e); }
      return r;
    };
  }
  if (typeof intro === 'function') {
    const _in = intro;
    window.intro = async function () {
      await _in.apply(this, arguments);
      try {
        if (G && G.p && G.p.heroId && HERO_BY_ID[G.p.heroId]) {
          if (G.era === 'rift' && window.DRAMA1202 && window.DRAMA1202[G.p.heroId] && window.DRAMA1202play) await window.DRAMA1202play(G.p.heroId);   // 1202: 하늘의 부름 드라마(약 5분)
          else await showHeroCutscene(HERO_BY_ID[G.p.heroId], 'start');
        }
      } catch (e) {}
    };
  }

  /* ---------- 9. 도시 주민에 46명 주입 (중복 제거 + 당대 왕/표류 왕 분리) ---------- */
  if (typeof residents === 'function') {
    const _res = residents;
    window.residents = function (c) {
      let L = _res.apply(this, arguments);
      try {
        if (!c || !G || !G.timeRiftOn) return L;
        const curKing = typeof kingNow === 'function' ? kingNow().n : '';
        const myHeroId = G.p && G.p.heroId;
        const replacedNames = new Set(TIME_HEROES.filter(h => h.replacesHist).map(h => h.replacesHist));
        L = L.filter(x => !(x.hist && replacedNames.has(x.n)));
        if (G.era === 'rift') L = L.filter(x => !(x.n === curKing || x.realN === curKing || /^고종/.test(String(x.n || ''))));   // 1201 오너: 고종은 4회차 조선국왕전 인물 — 구국영웅전엔 안 나옴
        if (G.era === 'rift' && typeof HIST_PEOPLE !== 'undefined') {   // 1201 오너: 구국영웅전 = 한국의 모든 영웅 — 살던 시대와 상관없이 자기 고을에
          const have = new Set(L.map(x => x.n));
          for (const hp of HIST_PEOPLE) { if (hp.c !== c.id || have.has(hp.n) || /이완용|Yi Wan-yong/.test(hp.n) || replacedNames.has(hp.n)) continue;
            const id = 'h_' + hp.n, st = typeof mkStats === 'function' ? mkStats(typeof srng === 'function' ? srng(id) : Math.random, {}) : {}; for (const [k, v] of Object.entries(hp.st || {})) st[k] = v;
            L.push({ id, n: hp.n, job: hp.job, place: 'Pazar · Zamanlar Ötesi Bağ', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
        }
        for (const h of TIME_HEROES) {
          if (h.id === myHeroId) continue; // 내가 플레이 중인 인물은 NPC 중복 방지
          if (G.era === 'rift' && h.roleType === 'drifter_king') continue;   // 1201: 구국영웅전에는 표류 왕 없음(왕은 4회차 조선국왕전)
          if (retHas(h.id)) continue; // 이미 내 가신이면 제외
          if (!h.cities.includes(c.id)) continue;
          const isReigning = h.kingName && curKing === h.kingName;
          const awake = !!(G.thAwake && G.thAwake[h.id]);
          L.push({
            id: 'th_' + h.id,
            thId: h.id,
            n: awake || isReigning ? h.n : `${h.n} (?)`,
            realN: h.n,
            job: isReigning ? `${h.trueJob} (hüküm sürüyor)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? 'Gyeongbokgung (taht salonu)' : 'Pazar · Zamanlar Ötesi Bağ',
            sex: h.sex || 'm',
            age: h.age || 35,
            seed: shash('th_' + h.id),
            pt: awake || isReigning ? h.pt : null,
            st: { ...h.st },
            hist: true,
            isTimeHero: true,
            isReigning: !!isReigning,
            city: c.id
          });
        }
      } catch (e) { console.error('th residents', e); }
      return L;
    };
  }

  /* ---------- 10. 기존 96명 HIST_PEOPLE + 신규 46명 전원 등용 해금 + 고유 컷신/각성 ---------- */
  function registerMetForRecruit(r, prideVal) {
    if (!G || !G.met) return false;
    if (isKingHero(r) && !kingReady(r)) return false; // 1203: 왕은 처음 청한 달부터 KING_REFUSE_MONTHS 이상 거절
    if (G.met.some(x => x.rid === r.id) || (G.ret && G.ret.some(x => x.rid === r.id)) || (r.thId && retHas(r.thId))) return false;
    G.met.push({
      id: shash(r.id), rid: r.id, thId: r.thId || null, pt: r.pt || null,
      n: r.realN || r.n, job: r.job, sex: r.sex || 'm', age: r.age || 35,
      seed: r.seed || shash(r.id), st: { ...r.st }, pride: prideVal, city: r.city
    });
    if (G.news) G.news.push(`!${r.realN || r.n}: gönlü kazanıldı; artık 'Yetenek Devşir' yoluyla onu maiyetinize alabilirsiniz.`);
    return true;
  }
  /* 1203: 왕도 등용 가능(인연 조건용). 처음 청한 달을 G.thKingAsk에 기록, KING_REFUSE_MONTHS가 지나야 허락 */
  const KING_REFUSE_MONTHS = 2;
  const monthNo = () => (G && G.y ? G.y * 12 + (G.m || 1) : 0);
  const kingKey = r => r.thId || String(r.realN || r.n || '').replace(/\s*\(\?\)$/, '');
  function kingLeft(r) {
    if (!G) return KING_REFUSE_MONTHS;
    G.thKingAsk = G.thKingAsk || {};
    const k = kingKey(r);
    if (G.thKingAsk[k] == null) G.thKingAsk[k] = monthNo();
    return Math.max(0, KING_REFUSE_MONTHS - (monthNo() - G.thKingAsk[k]));
  }
  function kingReady(r) { return kingLeft(r) === 0; }
  window.TH_KING_REFUSE_MONTHS = KING_REFUSE_MONTHS;
  window.thRegisterMet = (r, p) => registerMetForRecruit(r, p);   // 시험·다른 모듈용
  const kingRefusal = h => `${h.n}: "Bir ulusu yöneten bir kraldım. Şimdi kimsenin tebaası olamam. ...Yine de iraden değişmezse, başka bir gün tekrar iste."`;
  const kingAccept = h => `${h.n}: "İki ay reddettim, yine de iraden bükülmedi. Pekâlâ — tacı bırakıyorum ve yoluna gücümü katacağım."`;

  if (typeof meetResident === 'function') {
    const _mr = meetResident;
    window.meetResident = async function (r) {
      if (!r) return;
      // 10-1) 신규 46명(TIME_HEROES) 만남 처리
      if (r.isTimeHero && HERO_BY_ID[r.thId]) {
        const h = HERO_BY_ID[r.thId];
        G.thFound = G.thFound || {};
        G.thAwake = G.thAwake || {};
        const firstTime = !G.thFound[h.id];
        G.thFound[h.id] = 1;
        if (firstTime) await showHeroCutscene(h, 'meet');
        await _mr.apply(this, arguments);
        const m = pmet()[r.id];
        // 1203: 각성은 끝났고 아직 가신이 아닌 왕 → 다시 청할 수 있다
        if (G.thAwake[h.id] && KING_IDS.has(h.id) && G.thKingAsk && G.thKingAsk[kingKey(r)] != null && !retHas(h.id) && !G.met.some(x => x.rid === r.id)) {
          const left = kingLeft(r);
          const c2 = await ask(`${h.n}(${h.title}) — onları yeniden aradınız.`,
            [left ? `Onlardan yeniden maiyetiniz olmalarını isteyin (${left} ay (daha) ret)` : 'Onlardan yeniden maiyetiniz olmalarını isteyin', 'Vazgeç'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age });
          if (c2 === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, 90)) await say(kingAccept(h), { n: h.n, seed: r.seed, sex: h.sex });
            else await say(kingRefusal(h), { n: h.n, seed: r.seed, sex: h.sex });
          }
          return;
        }
        if (m && m.fr >= h.unlockFr && !G.thAwake[h.id]) {
          G.thAwake[h.id] = 1;
          await showHeroCutscene(h, 'awaken');
          const choice = await ask(
            `${h.n}: "${h.quote}"\nGerçek kimliğini açıkladıktan sonra, ${h.n}(${h.title}) ne yapmayı düşündüğünüzü soruyor.`,
            [KING_IDS.has(h.id) ? `Onlardan maiyetiniz olmalarını isteyin (krallar şu kadar süre reddeder: ${KING_REFUSE_MONTHS} aydan fazla)` : 'Onlardan birlikte büyük bir iş başarmalarını isteyin (maiyet devşirmeyi açar)', 'Onları öğretmen edinip rehberlik isteyin (özellikler +3 · şöhret +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: "Pekâlâ! Beni bir meyhanede veya Yetenek Devşir yoluyla yeniden çağır. Sana gücümü katacağım."`, { n: h.n, seed: r.seed, sex: h.sex });
            else if (KING_IDS.has(h.id))
              await say(kingRefusal(h), { n: h.n, seed: r.seed, sex: h.sex });
          } else {
            if (typeof grow === 'function') { grow('int', 3); grow('tac', 3); }
            if (G.p) G.p.fame = (G.p.fame || 0) + 15;
            registerMetForRecruit(r, 75);
          }
        }
        return;
      }
      // 10-2) 기존 96명 HIST_PEOPLE도 등용 가능하게 해금!
      await _mr.apply(this, arguments);
      try {
        if (r.hist && !r.gov) {
          const m = pmet()[r.id];
          if (m && m.fr >= 20) {
            registerMetForRecruit(r, 60);
          }
        }
      } catch (e) {}
    };
  }

  /* ---------- 11. 장터 소문 주입 + 강제 안내/조우 이벤트 (플레이어 발견 보장) ---------- */
  if (typeof rumor === 'function') {
    const _ru = rumor;
    window.rumor = function (c, npc) {
      try {
        if (G && G.timeRiftOn && Math.random() < 0.35) {
          const unfound = TIME_HEROES.filter(h => !(G.thFound && G.thFound[h.id]) && h.id !== (G.p && G.p.heroId));
          if (unfound.length) {
            const pickH = unfound.find(h => c && h.cities.includes(c.id)) || unfound[Math.floor(Math.random() * unfound.length)];
            return [`[Pazar Söylentisi] ${pickH.rumor}`, 'hero_rumor'];
          }
        }
      } catch (e) {}
      return _ru.apply(this, arguments);
    };
  }

  // 매달/이동 후 미발견 영웅 강제 안내 이벤트 (최소 2개월마다 1회 또는 영웅이 있는 고을 첫 진입 시)
  async function checkForcedHeroDiscovery() {
    if (!G || !G.p || !G.timeRiftOn || (typeof UI !== 'undefined' && UI.busy)) return;
    G.thForced = G.thForced || {};
    const curCity = G.cities && G.cities[G.p.city];
    if (!curCity) return;
    const hereUnfound = TIME_HEROES.find(h =>
      h.cities.includes(curCity.id) &&
      !(G.thFound && G.thFound[h.id]) &&
      !G.thForced[h.id] &&
      h.id !== G.p.heroId
    );
    if (!hereUnfound) return;
    G.thForced[hereUnfound.id] = 1;
    UI.busy = true;
    try {
      const k = await ask(
        `Bir seyyar satıcı pazardan nefes nefese koşup kolunuzdan tutuyor.\n"Efendim, bir dakika! Şu anda bu ${curCity.name} kasabada olağanüstü biri belirdi!\n『${hereUnfound.rumor}』\nGidip onunla kendiniz tanışacak mısınız?"`,
        [`Hemen onları bulmaya git (${hereUnfound.disguiseJob} karşılaşma)`, 'Onları sonra şehir halkı arasında ararım'],
        { n: 'Pazar seyyar satıcısı', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
      );
      if (k === 0) {
        G.thFound = G.thFound || {};
        G.thFound[hereUnfound.id] = 1;
        await showHeroCutscene(hereUnfound, 'meet');
        const list = residents(curCity);
        const target = list.find(x => x.thId === hereUnfound.id);
        if (target) {
          const M = pmet();
          M[target.id] = M[target.id] || { n: target.n, job: target.job, city: curCity.id, fr: 15, times: 1, seed: target.seed, sex: target.sex, age: target.age, st: target.st, hist: true };
          registerMetForRecruit(target, 70);
        }
      }
    } catch (e) { console.error('th forced', e); }
    finally { UI.busy = false; if (typeof refresh === 'function') refresh(); }
  }

  if (typeof passDays === 'function') {
    const _pd = passDays;
    window.passDays = async function () {
      const r = await _pd.apply(this, arguments);
      try { await checkForcedHeroDiscovery(); } catch (e) {}
      return r;
    };
  }

  /* ---------- 12. 인물 열전 도감 UI (peopleWin 탭 확장) ---------- */
  function openChronicleWin(filter) {
    filter = filter || 'all';
    const found = (G && G.thFound) || {};
    const awake = (G && G.thAwake) || {};
    const total = TIME_HEROES.length;
    const fCnt = TIME_HEROES.filter(h => found[h.id]).length;
    const inF = (h, f) => f === 'king' ? !!h.kingName : f === 'ancient' ? h.roleType === 'ancient_hero'
      : f === 'hero' ? (h.roleType === 'prince' || h.roleType === 'general') && h.sex !== 'f' : f === 'heroine' ? h.sex === 'f' : true;
    const list = TIME_HEROES.filter(h => inF(h, filter));
    const cards = list.map(h => {
      const isF = !!found[h.id];
      const isA = !!awake[h.id];
      const cityNames = h.cities.map(cid => (G && G.cities && G.cities[cid]) ? G.cities[cid].name : cid).join('·');
      if (!isF) {
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>Göründüğü yer: ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? 'Uyandı' : 'Keşfedildi'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? 'Kral · Özel' : 'Kral'} · maiyet olamaz</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>Güç${h.st.str} Zek${h.st.int} Tak${h.st.tac} Caz${h.st.cha} Tic${h.st.biz} Üre${h.st.cra}</small><small><b>Avantaj:</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>Biyografiyi · günlüğü gör</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`Figürlerin Biyografi Kodeksi (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', 'Tümü'], ['king', 'Joseon Kralları'], ['hero', 'Prensler · Generaller'], ['ancient', 'Üç Krallık · Goryeo'], ['heroine', 'Kahraman Kadınlar']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← Karakter bilgisi</button>
      </div>
      <div class="pp-grid">${cards}</div>`, w => {
      w.classList.add('wide');
      w.querySelectorAll('canvas[data-thpt]').forEach(cv => { const h = HERO_BY_ID[cv.dataset.thpt]; try { drawPortrait(cv, { n: h.n, pt: h.pt, seed: shash('th_' + h.id), sex: h.sex || 'm', age: h.age || 35 }); } catch (e) {} });
      w.querySelectorAll('[data-cf]').forEach(b => b.addEventListener('click', () => openChronicleWin(b.dataset.cf)));
      w.querySelector('#th-back-pp').addEventListener('click', () => peopleWin('hist'));
    });
  }

  if (typeof peopleWin === 'function') {
    const _pw = peopleWin;
    window.peopleWin = function () {
      const r = _pw.apply(this, arguments);
      try {
        const top = document.querySelector('#win .tt-top');
        if (top && !top.querySelector('#th-open-chron')) {
          const btn = document.createElement('button');
          btn.id = 'th-open-chron';
          btn.className = 'tt-cat';
          btn.textContent = `★ Biyografi Kodeksi (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
          btn.addEventListener('click', () => openChronicleWin('all'));
          top.appendChild(btn);
        }
      } catch (e) {}
      return r;
    };
  }

  /* ---------- 13. 가신 보유 시 연구력·특기 보너스 연동 ---------- */
  if (typeof nationalResearch === 'function') {
    const _nr = nationalResearch;
    window.nationalResearch = function () {
      let v = _nr.apply(this, arguments);
      try {
        const has = id => (G.p && G.p.heroId === id) || retHas(id);
        let mul = 1;
        if (has('sejong')) mul *= 1.4;
        if (has('ganggamchan')) mul *= 1.25;
        if (has('taejong') && has('sejong')) mul *= 1.2;
        // 배율만 곱하면 영지가 없을 때(기본 0) 보너스도 0 → 배율만큼 기본 연구력(10 기준)도 더한다
        if (mul > 1) v = Math.round(v * mul + 10 * (mul - 1));
      } catch (e) {}
      return v;
    };
  }
})();