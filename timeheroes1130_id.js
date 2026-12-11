/* timeheroes1130_id.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: 'Gwanggaeto the Great', realName: 'Go Dam-deok', hj: '廣開土大王', title: 'Raja Agung Yeongnak',
      era: 'Goguryeo', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: 'Pemburu kuda utara', trueJob: 'Raja Agung Yeongnak dari Goguryeo',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: 'Formasi Kavaleri Besi', desc: 'Kekuatan tempur kavaleri +30%, kecepatan ekspedisi utara +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Konon seorang penunggang kuda raksasa menatap tajam menyeberangi Sungai Amnok dari pasar-pasar Pyongyang dan Hoeryong.',
      rumor: 'Seorang raksasa yang mengusir kavaleri Jurchen hanya dengan seekor kuda telah muncul di dekat Pyongyang dan Hoeryong. Matanya tampak seperti mata seorang kaisar.',
      quote: 'Bagaimana mungkin tanah luas Goguryeo menyusut sekecil ini! Mari kita buka Liaodong sekali lagi!',
      cutsceneLine: 'Menembus seribu tahun, panji Yeongnak berkibar lagi di angin utara.',
      bio: 'Raja ke-19 Goguryeo. Naik takhta pada usia delapan belas tahun, ia menaklukkan Baekje, Khitan, Sushen, dan Yan Akhir, menyelamatkan Silla, dan memerintah sebagai penguasa Asia Timur Laut. Penyesalannya karena wafat pada usia tiga puluh sembilan merobek celah waktu, dan ia turun ke utara Joseon.',
      chron: [[391, 'Naik takhta sebagai raja ke-19 Goguryeo, memaklumkan nama era Yeongnak'], [396, 'Menaklukkan 58 benteng dan 700 desa Baekje'], [400, 'Menyelamatkan Silla dan memukul mundur perompak Wa'], [412, 'Wafat; Prasasti Gwanggaeto didirikan']]
    },
    {
      id: 'eulji', n: 'Eulji Mundeok', realName: 'Eulji Mundeok', hj: '乙支文德', title: 'Ahli Strategi Salsu',
      era: 'Goguryeo', reign: 'Pertempuran Salsu 612', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: 'Tukang perahu penyeberangan Sungai Cheongcheon', trueJob: 'Perdana Menteri Agung Goguryeo',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: 'Taktik Banjir Salsu', desc: 'Kerugian musuh dalam pertahanan dan pertahanan kota +35%, bujukan diplomatik +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Seorang tukang perahu tua yang aneh dan melantunkan puisi lima aksara menetap di penyeberangan Sungai Cheongcheon di Anju.',
      rumor: 'Konon tukang perahu tua di penyeberangan Cheongcheon, Anju, melantunkan siasat untuk menghabisi pasukan besar hanya dengan melihat kedalaman sungai.',
      quote: 'Siasat ilahi Anda telah menembus langit; kini setelah tahu cukup, mengapa tidak mundur saja?',
      cutsceneLine: 'Di atas gelombang Cheongcheon bergema puisi yang menelan pasukan Sui seribu tahun lalu.',
      bio: 'Jenderal dan menteri termasyhur di bawah Raja Yeongyang dari Goguryeo. Pada 612 ia menghancurkan invasi Sui yang berkekuatan 1,13 juta dengan mundur pura-pura dan Pertempuran Salsu. Seribu tahun kemudian ia kembali duduk di penyeberangan Cheongcheon, mengamati gerak musuh.',
      chron: [[612, 'Menghancurkan pasukan Sui 300.000 orang pimpinan Yu Zhongwen di Salsu (Sungai Cheongcheon)'], [612, 'Menulis puisi untuk jenderal Sui Yu Zhongwen']]
    },
    {
      id: 'gyebaek', n: 'Gyebaek', realName: 'Gyebaek', hj: '階伯', title: 'Jenderal Pantang Mundur Hwangsanbeol',
      era: 'Baekje', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: 'Guru bela diri Gongsanseong', trueJob: 'Jenderal Agung Dalsol Baekje',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: 'Lima Ribu Pasukan Pantang Mundur', desc: 'Serangan sekutu +40% saat kalah jumlah, kebal penurunan moral' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: 'Seorang guru pendiam di dojo Gongju mengasah pedang berlumuran darah setiap malam.',
      rumor: 'Di dojo yamen Gongju ada seorang pendekar pedang yang bertarung di setiap laga seolah nyawanya dana persiapannya. Tampaknya ia menyimpan kisah yang dalam.',
      quote: 'Dalam hidup ini aku tidak akan bertarung untuk mati, tetapi untuk hidup dan melindungi rakyat.',
      cutsceneLine: 'Di bawah senja merah Hwangsanbeol, jenderal pantang mundur terakhir Baekje kembali menghunus pedangnya.',
      bio: 'Dalsol Baekje di bawah Raja Uija. Pada 660 ia memukul mundur 50.000 pasukan Silla pimpinan Kim Yu-sin empat kali di Hwangsanbeol dengan 5.000 pasukan pantang mundur, bertarung hingga akhir. Prajurit tak terkalahkan yang mendarat di tepi Sungai Geum membawa duka sebuah kerajaan yang runtuh.',
      chron: [[660, 'Memimpin 5.000 pasukan pantang mundur, menang 4 pertempuran di Hwangsanbeol, lalu gugur dengan gemilang']]
    },
    {
      id: 'kimyusin', n: 'Kim Yu-sin', realName: 'Kim Yu-sin', hj: '金庾信', title: 'Raja Agung Heungmu',
      era: 'Silla', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: 'Guru besar dojo Gyeongju', trueJob: 'Gakgan Agung Silla',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: 'Yonghwa Hyangdo', desc: 'Pelatihan unit +5 otomatis setiap bulan, keberhasilan aliansi diplomatik +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: 'Seorang jenderal tua yang berwibawa mengajarkan disiplin Hwarang di akademi dan dojo Gyeongju.',
      rumor: 'Seorang jenderal tua yang ilmu pedangnya mampu membelah batu Danseoksan telah muncul di Gyeongju. Para pejuang muda berbondong-bondong mendatanginya bagai awan.',
      quote: 'Untuk meraih karya besar, orang harus lebih dulu memangkas keinginannya sendiri. Hukum militer adalah tulang punggung negara.',
      cutsceneLine: 'Saat pedang Danseoksan berdentang, jenderal Silla yang menyatukan Tiga Kerajaan melangkah maju.',
      bio: 'Jenderal termasyhur yang memimpin Hwarang Yonghwa Hyangdo meraih kemenangan di Hwangsanbeol, Benteng Maeso, dan Gibeolpo, menuntaskan penyatuan Tiga Kerajaan. Dianugerahi gelar anumerta Raja Agung Heungmu, ia berupaya memulihkan disiplin bagi Joseon yang goyah.',
      chron: [[609, 'Menjadi Hwarang pada usia 15 dan membentuk Yonghwa Hyangdo'], [660, 'Kemenangan dalam Pertempuran Hwangsanbeol'], [668, 'Menaklukkan Goguryeo dan memimpin penyatuan Tiga Kerajaan'], [673, 'Wafat; dianugerahi gelar anumerta Raja Agung Heungmu']]
    },
    {
      id: 'gungye', n: 'Gungye', realName: 'Gungye', hj: '弓裔', title: 'Buddha Maitreya · Penguasa Taebong',
      era: 'Taebong', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: 'Biksu gunung bermata satu (Tao)', trueJob: 'Maitreya Penguasa Taebong',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: 'Gwansim Pembaca Hati', desc: 'Spionase dan pengumpulan intelijen +40%, deteksi dini penipuan dan komplotan pemberontakan' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: 'Seorang biksu bertutup mata emas yang melihat isi hati orang menetap di sebuah kedai di Chuncheon atau Gaeseong.',
      rumor: 'Di pasar Chuncheon ada seorang biksu bermata satu; sekali ia menatap, pejabat korup mengakui kejahatan mereka sendiri. Urusan yang aneh.',
      quote: 'Siapa yang barusan batuk! ...Namun di matamu tidak ada dusta.',
      cutsceneLine: 'Di balik penutup mata emas itu berkilat tatapan Maitreya yang menembus setiap kebohongan di kolong langit.',
      bio: 'Putra buangan keluarga kerajaan Silla yang mendirikan Goguryeo Akhir (Taebong). Ia membuka zaman bergolak dengan pidato brilian dan reformasi, tetapi kegilaan di masa tuanya membuatnya digulingkan Wang Geon. Setelah melintasi waktu, apakah ia menjadi juru selamat atau tiran bergantung pada tuannya.',
      chron: [[901, 'Mendirikan Goguryeo Akhir'], [904, 'Mengganti nama negara menjadi Majin, memindahkan ibu kota ke Cheorwon'], [911, 'Mengganti nama negara menjadi Taebong'], [918, 'Digulingkan kudeta Wang Geon dan wafat']]
    },
    {
      id: 'ganggamchan', n: 'Gang Gam-chan', realName: 'Gang Gam-chan', hj: '姜邯贊', title: 'Inkarnasi Bintang Sastra',
      era: 'Goryeo', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: 'Ahli fisiognomi Nakseongdae · guru desa tua', trueJob: 'Panglima Tertinggi Goryeo',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: 'Badai Gwiju', desc: 'Riset +25%, kerugian sekutu saat hujan dan pertahanan kota -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: 'Seorang guru tua bertubuh kecil namun berilmu, ahli langit malam dan seni perang, tinggal di sebuah akademi di Hanyang atau Uiju.',
      rumor: 'Guru tua kecil di akademi Hanyang meramalkan hujan deras tiga hari sebelumnya hanya dari angin. Bukan cendekiawan biasa.',
      quote: 'Seorang jenderal harus membaca angin langit dan jalur air bumi sebelum bilahnya.',
      cutsceneLine: 'Saat Bintang Sastra jatuh dari langit malam, menteri tua yang menghancurkan seratus ribu Khitan tersenyum.',
      bio: 'Menteri dan jenderal termasyhur Goryeo, disebut inkarnasi Bintang Sastra. Di atas tujuh puluh tahun ia maju sebagai panglima tertinggi dan memusnahkan 100.000 pasukan Khitan pimpinan Xiao Paiya dalam Pertempuran Gwiju pada 1019.',
      chron: [[983, 'Lulus peringkat teratas ujian pegawai negeri'], [1018, 'Diangkat menjadi komandan lapangan Barat Laut'], [1019, 'Taktik banjir di Heunghwajin dan kemenangan besar di Gwiju'], [1031, 'Wafat pada usia 84']]
    },
    {
      id: 'cheok', n: 'Cheok Jun-gyeong', realName: 'Cheok Jun-gyeong', hj: '拓俊京', title: 'Santo Pedang Goryeo',
      era: 'Goryeo', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: 'Pemburu harimau Hamheung', trueJob: 'Perwira militer Timur Laut Goryeo',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: 'Teriakan Perang Seorang Diri', desc: 'Tingkat kemenangan duel +40%, kecepatan menjebol tembok dalam pengepungan x2' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: 'Seorang pemburu bertenaga luar biasa yang menebas kavaleri Jurchen dengan tangan kosong berkeliaran di lahan perburuan Hamheung dan Gyeongseong.',
      rumor: 'Konon ada pendekar pedang gila di lahan perburuan Hamheung yang mencincang harimau dan perampok Jurchen sama saja, seorang diri.',
      quote: 'Aku tak butuh manisnya kekuasaan. Tunjukkan saja gerbang musuh yang harus kutebas!',
      cutsceneLine: 'Satu pedang melompati tembok dan membelah jantung barisan musuh.',
      bio: 'Santo pedang legendaris pertengahan Goryeo yang bersama Yun Gwan mendirikan Sembilan Benteng Timur Laut, menyerbu seorang diri ke barisan musuh untuk membuka gerbang di Yeongju dan Gilju. Setelah gejolak politik dan pengasingan, ia kembali sebagai prajurit murni.',
      chron: [[1107, 'Menjadi letnan di Byeolmuban Yun Gwan dalam kampanye Jurchen'], [1108, 'Menerobos seorang diri ke benteng Yeongju dan Gilju'], [1126, 'Menumpas pemberontakan Yi Ja-gyeom, lalu jatuh dari kekuasaan']]
    },
    {
      id: 'gongmin', n: 'Raja Gongmin', realName: 'Wang Jeon', hj: '恭愍王', title: 'Reformis Anti-Yuan · Pelukis Genius',
      era: 'Goryeo', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: 'Pelukis pertapa Gaeseong', trueJob: 'Raja ke-31 Goryeo',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: 'Berburu di Gunung Surgawi', desc: 'Riset budaya dan seni +35%, hukuman karena menolak tuntutan asing dipangkas separuh' },
      synergy: ['gungye'], unlockFr: 30,
      hint: 'Di reruntuhan Manwoldae di Gaeseong, seorang pelukis bangsawan menangis sambil melukis potret ratunya.',
      rumor: 'Di pasar Gaeseong ada seorang tuan muda yang dengan satu kuas membuat gunung dan sungai hidup. Bukan pelukis biasa.',
      quote: 'Aku telah memutus belenggu Yuan dan merebut kembali utara... kali ini aku akan menuntaskan reformasi mandiri hingga akhir.',
      cutsceneLine: 'Lewat kabut sewarna celadon Goryeo tampak raja reformis, membawa kuas dan semangat kemandirian.',
      bio: 'Raja ke-31 Goryeo. Ia membersihkan faksi pro-Yuan, merebut kembali Komando Ssangseong dengan kekuatan, dan merupakan pelukis serta kaligrafer berbakat. Reformasinya tersendat setelah wafatnya Putri Noguk; di Gaeseong milik Joseon, ia memimpikannya kembali.',
      chron: [[1351, 'Naik takhta sebagai raja ke-31 Goryeo'], [1356, 'Membersihkan Gi Cheol dan merebut kembali Komando Ssangseong'], [1366, 'Mendirikan Direktorat Reformasi Tanah dan Budak'], [1374, 'Dibunuh']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: 'Putra Mahkota Sado', realName: 'Yi Seon', hj: '思悼世子', title: 'Pangeran Prajurit Bernasib Malang',
      era: 'Joseon', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: 'Instruktur bela diri bertopeng', trueJob: 'Putra Mahkota Jangheon dari Joseon',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: 'Delapan Belas Seni Bela Diri', desc: 'Serangan unit jarak dekat +25%, efisiensi latihan bela diri x2' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: 'Seorang prajurit bertopeng yang mengayunkan pedang kayu muncul setiap malam di sebuah dojo di Hanyang atau Suwon.',
      rumor: 'Di dojo Suwon seorang pria bertopeng memperagakan delapan belas seni bela diri Joseon setiap malam. Matanya sendu.',
      quote: 'Kegelapan peti beras telah berakhir! Dengan pedang dan semangatku akan kujaga dunia yang diimpikan putraku San.',
      cutsceneLine: 'Di balik peti beras kayu yang pecah, semangat pedang sang pangeran prajurit yang tertekan membelah langit malam.',
      bio: 'Putra Yeongjo dan ayah Jeongjo. Berbakat dalam bela diri dan seni, ia wafat di peti beras dalam Insiden Imo di tengah perebutan faksi dan konflik dengan ayahnya. Melintasi waktu, ia telah merebut kembali semangat prajuritnya.',
      chron: [[1735, 'Lahir'], [1749, 'Memulai pemerintahan wali'], [1762, 'Wafat pada usia 28 dalam Insiden Imo']]
    },
    {
      id: 'sohyeon', n: 'Putra Mahkota Sohyeon', realName: 'Yi Wang', hj: '昭顯世子', title: 'Pangeran Reformis Bernasib Malang',
      era: 'Joseon', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: 'Penerjemah ilmu Barat · pedagang Beijing', trueJob: 'Putra Mahkota Sohyeon dari Joseon',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'Bola Langit Adam Schall', desc: 'Laba perdagangan luar negeri +35%, waktu riset teknologi Barat dan modern -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: 'Seorang penerjemah muda yang membawa buku astronomi Barat dan peta dunia sering mengunjungi pasar Uiju dan Hanyang.',
      rumor: 'Di pasar Uiju ada seorang penerjemah yang belajar astronomi dari pastor Barat di Beijing. Naluri bisnisnya pun jenius.',
      quote: 'Ini bukan saatnya sekadar mengutuk mereka sebagai barbar. Dengan sains Barat kita harus memajukan Joseon 100 tahun!',
      cutsceneLine: 'Saat bola langit kuningan berputar, pintu reformasi Joseon yang tertutup terbuka lagi.',
      bio: 'Putra sulung Injo. Sebagai sandera di Shenyang setelah invasi Qing, ia mengelola pertanian besar untuk menebus tawanan Joseon dan belajar sains Barat dari Pastor Adam Schall. Membawa duka kematiannya yang misterius tak lama setelah pulang, ia bergandengan tangan dengan sang penjelajah waktu.',
      chron: [[1612, 'Lahir'], [1637, 'Memulai hidup sebagai sandera di Shenyang setelah invasi Qing'], [1644, 'Bertemu Adam Schall di Beijing'], [1645, 'Wafat mendadak dua bulan setelah pulang']]
    },
    {
      id: 'yisunsin', n: 'Yi Sun-sin', realName: 'Yi Sun-sin', hj: '李舜臣', title: 'Tuan Chungmu · Dewa Perang Laut',
      era: 'Joseon', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: 'Yi Sun-sin',
      cities: ['suncheon', 'naju'], disguiseJob: 'Komandan Angkatan Laut Jeolla Kiri · tukang kayu ahli galangan kapal', trueJob: 'Komandan Angkatan Laut Tiga Provinsi',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: 'Formasi Sayap Bangau · Kapal Kura-kura', desc: 'Kekuatan tempur laut +50%, biaya pembuatan kapal perang -30%, pemakaian perbekalan -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Seorang komandan lurus yang memeriksa rancangan kapal kura-kura menginap di dermaga dan yamen Suncheon.',
      rumor: 'Seorang komandan sedang membangun kapal perang berlapis besi yang aneh di pelabuhan Suncheon. Rakyat mengikutinya seolah ia langit itu sendiri.',
      quote: 'Hamba masih punya dua belas kapal. Yang mencari mati akan hidup; yang mencari hidup akan mati.',
      cutsceneLine: 'Genderang bergema di atas armada yang terbentang bagai sayap bangau, membelah ombak ganas Laut Selatan.',
      bio: 'Pahlawan suci Perang Imjin yang menorehkan legenda 23 kemenangan dalam 23 pertempuran. Ia menghancurkan angkatan laut Jepang di Okpo, Hansando, Myeongnyang, dan Noryang untuk menyelamatkan bangsa, mewujudkan pertahanan mandiri lewat pembuatan kapal kura-kura dan pertanian militer.',
      chron: [[1545, 'Lahir di Hanyang'], [1591, 'Diangkat menjadi Komandan Angkatan Laut Jeolla Kiri'], [1592, 'Kemenangan besar di Okpo dan Hansando'], [1597, 'Kemenangan besar di Myeongnyang dengan 13 kapal'], [1598, 'Gugur dalam Pertempuran Noryang']]
    },
    {
      id: 'nami', n: 'Nam I', realName: 'Nam I', hj: '南怡', title: 'Jenderal Muda Baekdusan',
      era: 'Joseon', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: 'Perwira muda utara', trueJob: 'Menteri Perang Joseon',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: 'Semangat Lagu Ekspedisi Utara', desc: 'Serangan tempur utara dan Manchuria +30%, hadiah penumpasan pemberontakan x1,5' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Seorang prajurit muda bersemangat yang melantunkan puisi Baekdusan ditemukan di kedai-kedai Gyeongseong dan Hoeryong.',
      rumor: 'Di sebuah kedai Hoeryong muncul jenderal muda dua puluh enam tahun yang menebas puluhan Jurchen sekaligus lalu membacakan puisi.',
      quote: 'Akan kuhabiskan batu Baekdusan untuk mengasah pedang, dan kukeringkan Sungai Duman untuk memberi minum kudaku!',
      cutsceneLine: 'Di angin utara berkilat pedang panjang jenderal muda yang membawa semangat Baekdusan.',
      bio: 'Jenderal genius yang meraih peringkat teratas ujian militer pada usia tujuh belas dan menjadi Menteri Perang pada usia dua puluh enam, menumpas pemberontakan Yi Si-ae dan Jurchen Jianzhou. Terbebas dari duka wafat pada usia dua puluh delapan akibat fitnah Yu Ja-gwang, ia kembali menuju utara.',
      chron: [[1441, 'Lahir'], [1457, 'Peringkat teratas ujian militer pada usia 17'], [1467, 'Menumpas pemberontakan Yi Si-ae dan Jurchen Jianzhou'], [1468, 'Dieksekusi pada usia 28 atas tuduhan makar palsu']]
    },
    {
      id: 'kimdeokryeong', n: 'Kim Deok-ryeong', realName: 'Kim Deok-ryeong', hj: '金德齡', title: 'Tuan Chungjang · Letnan Mudeungsan',
      era: 'Joseon', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: 'Pemburu harimau Mudeungsan', trueJob: 'Pemimpin pasukan sukarela Chungyongjang dari Honam',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: 'Letnan Desa Seokjeo', desc: 'Biaya rekrut pasukan sukarela -40% · rekrutan +50%, tempur gunung +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: 'Seorang pemuda bertenaga luar biasa yang menangkap harimau gunung dengan tangan kosong tinggal di lahan perburuan Gwangju.',
      rumor: 'Di Mudeungsan, Gwangju, ada pemburu harimau yang mengayunkan gada besi seratus geun bagai tongkat jalan. Orang Jepang gemetar hanya mendengar namanya.',
      quote: 'Meski istana meragukanku, saat rakyat memanggil aku langsung berlari! Pasukan sukarela Honam, ikuti aku!',
      cutsceneLine: 'Dengan raungan yang menggema di lembah-lembah Mudeungsan, pemimpin pasukan sukarela bersayap itu turun.',
      bio: 'Pemimpin pasukan sukarela legendaris dari Mudeungsan, Gwangju. Ilmu bela dirinya yang ajaib membuat orang Jepang bergidik, tetapi ia wafat di penjara pada usia dua puluh sembilan, dituduh palsu terlibat pemberontakan Yi Mong-hak.',
      chron: [[1567, 'Lahir di Gwangju'], [1593, 'Menghimpun pasukan sukarela; dianugerahi gelar Chungyongjang oleh Seonjo'], [1596, 'Dipenjara atas tuduhan palsu dan wafat di penjara']]
    },
    {
      id: 'imkyeongeop', n: 'Im Gyeong-eop', realName: 'Im Gyeong-eop', hj: '林慶業', title: 'Tuan Chungmin · Harimau Baengmasanseong',
      era: 'Joseon', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: 'Im Gyeong-eop',
      cities: ['uiju', 'ganggye'], disguiseJob: 'Magistrat Uiju · kapten penjaga barat laut', trueJob: 'Pembela Baengmasanseong',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: 'Tembok Besi Baengmasanseong', desc: 'Pertahanan kota +45%, kekuatan tempur melawan Qing dan Jurchen +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: 'Seorang jenderal tangguh berjaga ke arah utara dari yamen dan tembok Uiju.',
      rumor: 'Konon bahkan seratus ribu pasukan Qing tak berani menyerang dan berbalik pulang di hadapan Baengmasanseong milik Jenderal Im dari Uiju.',
      quote: 'Selama aku masih bernapas, tak seorang pun prajurit musuh akan melewati gerbang ini!',
      cutsceneLine: 'Di angin Amnok yang setajam pisau, penjaga Baengmasanseong yang dihindari bahkan oleh pasukan Qing berdiri tegak.',
      bio: 'Jenderal termasyhur yang mempertahankan Baengmasanseong di Uiju begitu kokoh selama invasi Qing hingga pasukan Qing harus memutar. Ia tak pernah menunduk bahkan di hadapan Hong Taiji, tetapi setelah pulang ia wafat di penjara akibat fitnah Kim Ja-jeom.',
      chron: [[1594, 'Lahir di Chungju'], [1633, 'Membangun Baengmasanseong di Uiju'], [1636, 'Mempertahankan Baengmasanseong selama invasi Qing'], [1646, 'Wafat di penjara akibat fitnah']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: 'Taejo Yi Seong-gye', realName: 'Yi Seong-gye', hj: '太祖', title: 'Pemanah Ilahi, Pendiri Joseon',
      era: 'Joseon', reign: '1392~1398', roleType: 'drifter_king', kingName: 'Taejo',
      cities: ['hamheung', 'jeonju'], disguiseJob: 'Pemburu pemanah ulung Hamheung', trueJob: 'Taejo, Raja ke-1 Joseon',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: 'Pemanah Ilahi yang Tak Pernah Meleset', desc: 'Tempur pemanah dan kavaleri +30%, bonus kemenangan melawan perompak Wa dan Jurchen' },
      synergy: ['taejong'], unlockFr: 30,
      hint: 'Seorang pemanah ulung berambut putih yang menembus kerucut pinus pada jarak seratus langkah tinggal di lahan perburuan Hamheung.',
      rumor: 'Seorang jenderal tua telah muncul di Hamheung yang dengan satu anak panah dapat memutus tali helm kepala perompak.',
      quote: 'Jika hati goyah saat menarik busur, negara pun ikut goyah. Maukah Anda membuka zaman baru?',
      cutsceneLine: 'Pemanah ilahi Hwangsan, raja pendiri yang membuka Joseon, menarik tali busurnya.',
      bio: 'Raja ke-1 yang mengalahkan Sorban Merah, perompak Wa, dan Jurchen pada akhir Goryeo dan mendirikan Joseon setelah mundur dari Wihwado.',
      chron: [[1380, 'Kemenangan besar di Hwangsan'], [1388, 'Mundur dari Wihwado'], [1392, 'Mendirikan Joseon']]
    },
    {
      id: 'jeongjong', n: 'Jeongjong', realName: 'Yi Bang-gwa', hj: '定宗', title: 'Raja Berjiwa Besar dari Gyeokgu',
      era: 'Joseon', reign: '1398~1400', roleType: 'drifter_king', kingName: 'Jeongjong',
      cities: ['gaeseong'], disguiseJob: 'Instruktur gyeokgu Gaeseong', trueJob: 'Jeongjong, Raja ke-2 Joseon',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'Mediasi Luwes', desc: 'Mencegah hilangnya kesetiaan pengikut, kecepatan latihan kavaleri +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: 'Seorang prajurit periang yang gemar bermain gyeokgu di atas kuda menetap di sebuah halaman di Gaeseong.',
      rumor: 'Di Gaeseong ada seorang bangsawan periang yang bermain gyeokgu bagai iblis dan membuat semua orang tertawa.',
      quote: 'Dibutakan kekuasaan, orang kehilangan bahkan saudara. Dengan mundur selangkah, seluruh dunia tenteram.',
      cutsceneLine: 'Menghindari badai darah, raja ke-2 yang memilih kedamaian Gaeseong tertawa terbahak.',
      bio: 'Jenderal garang yang berjasa melawan perompak Wa, ia menyerahkan takhta kepada adiknya Taejong setelah Perebutan Kekuasaan Para Pangeran dan menghabiskan hari tuanya sebagai raja ke-2.',
      chron: [[1398, 'Naik takhta sebagai raja ke-2 Joseon'], [1399, 'Memindahkan ibu kota kembali ke Gaegyeong'], [1400, 'Turun takhta untuk Taejong']]
    },
    {
      id: 'taejong', n: 'Taejong Yi Bang-won', realName: 'Yi Bang-won', hj: '太宗', title: 'Raja Berdarah Besi',
      era: 'Joseon', reign: '1400~1418', roleType: 'drifter_king', kingName: 'Taejong',
      cities: ['hanyang', 'gaeseong'], disguiseJob: 'Pendekar pedang berdarah besi · dalang di balik layar', trueJob: 'Taejong, Raja ke-3 Joseon',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: 'Otoritas Kerajaan Berdarah Besi', desc: 'Penumpasan pemberontak dan klan berkuasa +40%, efisiensi pemungutan pajak +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: 'Seorang dalang bertatapan dingin minum di kedai dekat Seonjukgyo di Gaeseong atau di Hanyang.',
      rumor: 'Di sebuah kedai Gaeseong, seorang pria yang melantunkan "Apa bedanya begini atau begitu" membuat tiga pejabat korup membeku hanya dengan satu kata.',
      quote: 'Akan kutanggung semua aib dan darah. Kalian cukup membuka zaman damai!',
      cutsceneLine: 'Yi Bang-won, raja berdarah besi yang seorang diri memikul beratnya mahkota berlumur darah, membuka matanya.',
      bio: 'Raja ke-3 yang melalui dua Perebutan Kekuasaan Para Pangeran menghapus pasukan pribadi, menetapkan pemerintahan langsung Enam Kementerian dan sistem hopae, meletakkan kerangka 500 tahun pemerintahan Joseon.',
      chron: [[1400, 'Naik takhta sebagai raja ke-3 Joseon'], [1401, 'Memasang genderang petisi Sinmungo'], [1413, 'Menerapkan sistem tanda pengenal hopae'], [1418, 'Turun takhta untuk Sejong']]
    },
    {
      id: 'sejong', n: 'Sejong yang Agung', realName: 'Yi Do', hj: '世宗大王', title: 'Raja Bijak dari Timur',
      era: 'Joseon', reign: '1418~1450', roleType: 'drifter_king', kingName: 'Sejong',
      cities: ['hanyang'], disguiseJob: 'Cendekiawan Konfusian agung yang menyepi di Balai Para Cendekiawan', trueJob: 'Sejong, Raja ke-4 Joseon',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: 'Balai Para Cendekiawan dan Hunminjeongeum', desc: 'Kecepatan riset di semua bidang +40%, pendidikan dan opini publik kota naik setiap bulan' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: 'Seorang cendekiawan agung yang lembut meneliti huruf baru dan alat astronomi di akademi dan bengkel Hanyang.',
      rumor: 'Konon seorang cendekiawan menakjubkan di akademi Hanyang berdebat sains semalaman sebagai orang setara bahkan dengan pengrajin kelahiran budak.',
      quote: 'Tak penting dari mana pengetahuan itu berasal. Jika bisa menyelamatkan rakyat yang kelaparan dan buta huruf, mari kita bekerja bersama.',
      cutsceneLine: 'Di bawah lampu Balai Para Cendekiawan yang tak pernah padam, raja bijak yang membuka cahaya dua puluh delapan huruf tersenyum.',
      bio: 'Raja ke-4 yang memimpin zaman keemasan terbesar Joseon dengan penciptaan Hunminjeongeum, inovasi ilmiah seperti pengukur hujan dan jam air, serta Empat Distrik dan Enam Garnisun. Lemah dalam senjata tetapi tiada tanding dalam kecerdasan, pesona, kerajinan, dan perdagangan.',
      chron: [[1418, 'Naik takhta sebagai raja ke-4'], [1434, 'Menyelesaikan jam air Jagyeongnu dan huruf cetak Gabinja'], [1443, 'Menciptakan Hunminjeongeum'], [1446, 'Mengumumkan Hunminjeongeum']]
    },
    {
      id: 'munjong', n: 'Munjong', realName: 'Yi Hyang', hj: '文宗', title: 'Perancang Hwacha',
      era: 'Joseon', reign: '1450~1452', roleType: 'drifter_king', kingName: 'Munjong',
      cities: ['hanyang'], disguiseJob: 'Pengrajin perancang hwacha Hanyang', trueJob: 'Munjong, Raja ke-5 Joseon',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: 'Hwacha Munjong', desc: 'Efisiensi kerajinan bengkel +35%, kekuatan meriam dan hwacha +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: 'Seorang pengrajin halus terbatuk sambil menggambar rancangan hwacha di sebuah bengkel Hanyang.',
      rumor: 'Di sebuah bengkel Hanyang ada cendekiawan sakit-sakitan yang merancang kereta penembak seratus anak panah sekaligus.',
      quote: 'Selama tubuhku mengizinkan, akan kurancang perisai untuk melindungi rakyat dan putraku.',
      cutsceneLine: 'Di atas rancangan hwacha yang digambar halus bersinar kecerdasan raja ke-5, singkat namun cemerlang.',
      bio: 'Putra sulung Sejong, raja jenius yang memimpin pengembangan pengukur hujan dan hwacha Munjong serta menyusun Dongguk Byeonggam, tetapi wafat muda karena kesehatan yang lemah.',
      chron: [[1442, 'Memimpin penemuan pengukur hujan saat menjadi putra mahkota'], [1450, 'Naik takhta sebagai raja ke-5'], [1451, 'Membangun hwacha dan menyelesaikan Sejarah Goryeo']]
    },
    {
      id: 'danjong', n: 'Danjong', realName: 'Yi Hong-wi', hj: '端宗', title: 'Raja Remaja Bernasib Malang',
      era: 'Joseon', reign: '1452~1455', roleType: 'prince', kingName: 'Danjong',
      cities: ['wonju'], disguiseJob: 'Cendekiawan muda Cheongnyeongpo', trueJob: 'Danjong, Raja ke-6 Joseon',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: 'Jiwa Murni Cheongnyeongpo', desc: 'Pemulihan opini publik +50%, kesetiaan pengikut +3 setiap bulan, mencegah pemberontakan' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: 'Pada malam berbulan seorang remaja cendekiawan memainkan seruling dan melantunkan puisi burung kukuk di tepi sungai Wonju.',
      rumor: 'Di tepi sungai Wonju seorang tuan muda berusia sekitar tujuh belas tahun melantunkan puisi pilu, dan semua yang mendengar menangis.',
      quote: 'Kali ini aku tidak akan menjadi boneka siapa pun, dan akan hidup dengan bangga di samping rakyat.',
      cutsceneLine: 'Dari kabut berbulan Cheongnyeongpo, raja remaja bermata jernih melangkah keluar.',
      bio: 'Raja ke-6, naik takhta pada usia dua belas, yang kehilangan takhta kepada pamannya Sejo dalam Kudeta Gyeyu dan diberi racun pada usia tujuh belas di Yeongwol.',
      chron: [[1452, 'Naik takhta pada usia 12 sebagai raja ke-6'], [1453, 'Kudeta Gyeyu'], [1455, 'Mundur sebagai raja pensiunan'], [1457, 'Dieksekusi dengan racun di Cheongnyeongpo, Yeongwol']]
    },
    {
      id: 'sejo', n: 'Sejo', realName: 'Yi Yu', hj: '世祖', title: 'Pangeran Agung Suyang · Raja Berkepalan Besi',
      era: 'Joseon', reign: '1455~1468', roleType: 'drifter_king', kingName: 'Sejo',
      cities: ['chungju', 'hanyang'], disguiseJob: 'Prajurit dalam ziarah kuil', trueJob: 'Sejo, Raja ke-7 Joseon',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: 'Hukum Jikjeon dan Pemerintahan Langsung', desc: 'Kecepatan latihan militer dan wajib militer +25%, pemerintahan pusat lebih kuat' },
      synergy: ['danjong'], unlockFr: 30,
      hint: 'Seorang prajurit berwibawa berkeliling antara kuil gunung dan kedai di Chungju, menyusun naskah militer.',
      rumor: 'Seorang pria penuh bekas luka menetap di kuil gunung Chungju, namun ia memancarkan aura orang yang dapat memerintah puluhan jenderal.',
      quote: 'Apakah aku berwajah raja? ...Tidak, untuk saat ini aku hanya akan membangun hukum dan disiplin militer bersama kalian.',
      cutsceneLine: 'Pangeran Agung Suyang, yang berdiri di atas badai darah Gyeyu, muncul membawa penyesalan berat dan ambisi.',
      bio: 'Raja ke-7 yang merebut takhta lewat Kudeta Gyeyu dan membangun kekuasaan kerajaan yang kuat dengan memulihkan pemerintahan langsung Enam Kementerian, menetapkan Hukum Jikjeon, dan memulai Gyeongguk Daejeon.',
      chron: [[1453, 'Kudeta Gyeyu'], [1455, 'Naik takhta sebagai raja ke-7'], [1460, 'Mulai menyusun Gyeongguk Daejeon'], [1467, 'Menumpas pemberontakan Yi Si-ae']]
    },
    {
      id: 'yejong', n: 'Yejong', realName: 'Yi Hwang', hj: '睿宗', title: 'Raja Muda Empat Belas Bulan',
      era: 'Joseon', reign: '1468~1469', roleType: 'drifter_king', kingName: 'Yejong',
      cities: ['hanyang'], disguiseJob: 'Penyunting kitab hukum Hanyang', trueJob: 'Yejong, Raja ke-8 Joseon',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: 'Reformasi Kitab Hukum', desc: 'Biaya pemeliharaan keamanan dan ketertiban kota -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: 'Seorang cendekiawan muda menyunting pasal-pasal Gyeongguk Daejeon semalaman di sebuah akademi Hanyang.',
      rumor: 'Di akademi Hanyang ada pejabat muda yang semalaman memikirkan kasus Jenderal Nam I sambil merevisi kitab hukum.',
      quote: 'Akan kuluruskan noda masa pemerintahanku yang singkat dan takkan kubiarkan satu pun menteri setia dizalimi.',
      cutsceneLine: 'Membalik halaman terakhir Gyeongguk Daejeon, raja muda ke-8 menguatkan tekadnya.',
      bio: 'Raja ke-8 yang wafat pada usia dua puluh setelah hanya empat belas bulan di takhta, dengan Gyeongguk Daejeon yang hampir rampung.',
      chron: [[1468, 'Naik takhta sebagai raja ke-8'], [1469, 'Wafat tepat sebelum Gyeongguk Daejeon selesai']]
    },
    {
      id: 'seongjong', n: 'Seongjong', realName: 'Yi Hyeol', hj: '成宗', title: 'Penyelesai Gyeongguk Daejeon',
      era: 'Joseon', reign: '1469~1494', roleType: 'drifter_king', kingName: 'Seongjong',
      cities: ['hanyang'], disguiseJob: 'Cendekiawan agung Hongmungwan', trueJob: 'Seongjong, Raja ke-9 Joseon',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: 'Pengumuman Gyeongguk Daejeon', desc: 'Efisiensi pembangunan dalam negeri di semua kota +25%, pendidikan meningkat' },
      synergy: [], unlockFr: 25,
      hint: 'Seorang cendekiawan rapi membahas kitab hukum dan percetakan di akademi dan yamen di Hanyang.',
      rumor: 'Seorang cendekiawan agung muda yang menguasai hukum dan ilmu telah muncul di dekat Hongmungwan di Hanyang.',
      quote: 'Hanya bila hukum tegak dan para cendekiawan berkata benar, sebuah negara bertahan seratus tahun.',
      cutsceneLine: 'Memegang Gyeongguk Daejeon, tulang punggung pemerintahan Joseon, raja bijak penguat negara melangkah maju.',
      bio: 'Raja ke-9 yang akhirnya mengumumkan Gyeongguk Daejeon dan menyempurnakan lembaga serta budaya Joseon dengan mendirikan Hongmungwan dan mempekerjakan Sarim.',
      chron: [[1469, 'Naik takhta sebagai raja ke-9'], [1485, 'Pengumuman akhir Gyeongguk Daejeon']]
    },
    {
      id: 'yeonsan', n: 'Yeonsangun', realName: 'Yi Yung', hj: '燕山君', title: 'Seniman Bohemian Gila',
      era: 'Joseon', reign: '1494~1506', roleType: 'drifter_king', kingName: 'Yeonsangun',
      cities: ['ganghwa'], disguiseJob: 'Bohemian gila dari Pulau Ganghwa', trueJob: 'Yeonsangun, Raja ke-10 Joseon',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: 'Pesta Terlarang', desc: 'Pendapatan teater dan budaya +40%, bonus intimidasi dunia bawah' },
      synergy: [], unlockFr: 30,
      hint: 'Seorang pria memiringkan cawan anggur merah dan melantunkan puisi berapi-api di sebuah kedai Pulau Ganghwa.',
      rumor: 'Di sebuah kedai Ganghwa ada tuan muda yang menulis puisi menakjubkan tetapi membalikkan meja ketika suasana hatinya memburuk.',
      quote: 'Aku menjadikan seluruh dunia musuhku demi membalas air mata darah ibuku... Maukah kau tidak meninggalkanku?',
      cutsceneLine: 'Di tengah kelopak merah yang berguguran dan bait-bait gila, tiran tragis itu menampakkan diri.',
      bio: 'Raja ke-10, digulingkan dalam Restorasi Jungjong setelah pembersihan Muo dan Gapja serta tirani. Berbakat dalam seni dan puisi, ia mengamuk karena luka yang dalam.',
      chron: [[1494, 'Naik takhta sebagai raja ke-10'], [1498, 'Pembersihan Cendekiawan Muo'], [1504, 'Pembersihan Cendekiawan Gapja'], [1506, 'Digulingkan dalam Restorasi Jungjong']]
    },
    {
      id: 'jungjong', n: 'Jungjong', realName: 'Yi Yeok', hj: '中宗', title: 'Raja Reformis yang Tersiksa',
      era: 'Joseon', reign: '1506~1544', roleType: 'drifter_king', kingName: 'Jungjong',
      cities: ['hanyang'], disguiseJob: 'Pejabat Hanyang yang moderat', trueJob: 'Jungjong, Raja ke-11 Joseon',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: 'Rekomendasi Hyeollyanggwa', desc: 'Kemunculan bakat luar biasa dan keberhasilan rekrutmen di kedai dan kota +20%' },
      synergy: [], unlockFr: 25,
      hint: 'Seorang cendekiawan paruh baya yang bergulat antara reformasi dan stabilitas berdiri di depan yamen Hanyang.',
      rumor: 'Di Hanyang ada bangsawan berhati-hati yang menyesali reformasi Jo Gwang-jo dan mencari bakat.',
      quote: 'Reformasi radikal mengundang darah; berpuas diri mengundang korupsi. Dapatkah kau menjaga keseimbangannya?',
      cutsceneLine: 'Melewati gejolak Hungu dan Sarim, raja ke-11 yang mencari jalan tengah mendekat.',
      bio: 'Raja ke-11, naik takhta lewat Restorasi Jungjong, yang mencoba reformasi bersama Jo Gwang-jo seperti Hyeollyanggwa dan penghapusan Sogyeokseo.',
      chron: [[1506, 'Naik takhta lewat Restorasi Jungjong'], [1519, 'Pembersihan Cendekiawan Gimyo']]
    },
    {
      id: 'injong', n: 'Injong', realName: 'Yi Ho', hj: '仁宗', title: 'Delapan Bulan Musim Semi',
      era: 'Joseon', reign: '1544~1545', roleType: 'drifter_king', kingName: 'Injong',
      cities: ['hanyang'], disguiseJob: 'Cendekiawan berbakti dari apotek Hanyang', trueJob: 'Injong, Raja ke-12 Joseon',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: 'Angin Semi yang Penuh Kebajikan', desc: 'Efek sanitasi klinik dan apotek +40%, pemulihan opini publik lebih alami' },
      synergy: [], unlockFr: 25,
      hint: 'Seorang cendekiawan baik hati membayar obat pasien miskin di sebuah apotek Hanyang.',
      rumor: 'Di sebuah apotek Hanyang ada cendekiawan bagai malaikat yang, meski dirinya lemah, membayar seluruh tagihan obat orang miskin.',
      quote: 'Musim semi yang hanya berlangsung delapan bulan itu — kini aku ingin memperpanjangnya, bersamamu.',
      cutsceneLine: 'Dengan angin semi yang hangat, raja ke-12 yang penuh kebajikan dan mengasihi rakyat tersenyum.',
      bio: 'Raja ke-12, baik hati dan sangat berbakti, yang membangkitkan harapan besar di kalangan Sarim tetapi wafat setelah hanya delapan bulan di takhta.',
      chron: [[1544, 'Naik takhta sebagai raja ke-12'], [1545, 'Wafat setelah delapan bulan di takhta']]
    },
    {
      id: 'myeongjong', n: 'Myeongjong', realName: 'Yi Hwan', hj: '明宗', title: 'Raja di Tengah Badai',
      era: 'Joseon', reign: '1545~1567', roleType: 'drifter_king', kingName: 'Myeongjong',
      cities: ['haeju'], disguiseJob: 'Inspektur rahasia Provinsi Hwanghae', trueJob: 'Myeongjong, Raja ke-13 Joseon',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: 'Pembersihan Keamanan Hwanghae', desc: 'Pencuri dan bandit berkurang, efek investasi keamanan +30%' },
      synergy: [], unlockFr: 25,
      hint: 'Seorang cendekiawan muda diam-diam mencatat keluh kesah rakyat di pasar Haeju.',
      rumor: 'Seorang cendekiawan teliti telah muncul di Haeju, menggali desas-desus tentang Im Kkeok-jeong dan mencari buku catatan pejabat korup.',
      quote: 'Akhirnya bebas dari bayang-bayang kerabat ibuku, kini aku melihat air mata rakyat dengan mataku sendiri.',
      cutsceneLine: 'Melepas bayang-bayang pemerintahan wali, raja ke-13 yang berdiri di atas kakinya sendiri melangkah maju.',
      bio: 'Raja ke-13 yang mengupayakan pemerintahan pribadi di masa bergolak: pemerintahan wali Ratu Munjeong, Pembersihan Eulsa, dan pemberontakan Im Kkeok-jeong.',
      chron: [[1545, 'Naik takhta sebagai raja ke-13; Pembersihan Cendekiawan Eulsa'], [1555, 'Serangan bajak laut Jepang Eulmyo; Dewan Pertahanan Perbatasan dijadikan permanen'], [1559, 'Pemberontakan Im Kkeok-jeong']]
    },
    {
      id: 'seonjo', n: 'Seonjo', realName: 'Yi Yeon', hj: '宣祖', title: 'Pemburu Bakat di Zaman Bergolak',
      era: 'Joseon', reign: '1567~1608', roleType: 'drifter_king', kingName: 'Seonjo',
      cities: ['uiju', 'hanyang'], disguiseJob: 'Cendekiawan pengungsi Uiju', trueJob: 'Seonjo, Raja ke-14 Joseon',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: 'Mata untuk Bakat', desc: 'Biaya dan kesulitan rekrutmen bakat -25%, efisiensi utusan diplomatik +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: 'Seorang cendekiawan peka menatap cemas ke selatan dari dermaga Uiju.',
      rumor: 'Di sebuah kedai Uiju ada bangsawan yang bisa melihat bakat seseorang bagai hantu, namun penuh kecurigaan.',
      quote: 'Kali ini aku tak akan lari ke Uiju. Jika kau yang memimpin, akan kukumpulkan bakat-bakat negeri ini untukmu.',
      cutsceneLine: 'Dari kabut Amnok, raja ke-14 yang mengumpulkan bakat-bakat zaman bergolak mengangkat kepalanya.',
      bio: 'Raja pertama dari garis kolateral, ia memilih bakat terbaik zaman itu seperti Yi Sun-sin, Ryu Seong-ryong, dan Heo Jun, namun harus menanggung Perang Imjin dan perebutan faksi.',
      chron: [[1567, 'Naik takhta sebagai raja ke-14'], [1592, 'Perang Imjin pecah; melarikan diri ke Uiju'], [1598, 'Berakhirnya invasi Jepang']]
    },
    {
      id: 'gwanghae', n: 'Gwanghaegun', realName: 'Yi Hon', hj: '光海君', title: 'Diplomat Netral yang Pragmatis',
      era: 'Joseon', reign: '1608~1623', roleType: 'drifter_king', kingName: 'Gwanghaegun',
      cities: ['jeju', 'ganghwa'], disguiseJob: 'Diplomat buangan di Jeju', trueJob: 'Gwanghaegun, Raja ke-15 Joseon',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: 'Diplomasi Netral yang Pragmatis', desc: 'Biaya diplomasi -30%, pendapatan perdagangan Hukum Daedong +25%, kecepatan pemulihan pascaperang x2' },
      synergy: [], unlockFr: 30,
      hint: 'Seorang buangan yang tajam di pelabuhan Jeju membahas keadaan Ming, Jin Akhir, dan Jepang di seberang laut.',
      rumor: 'Seorang eksentrik yang dibuang ke Jeju menembus rencana menyelamatkan negara di antara Ming dan Jin Akhir.',
      quote: 'Apakah prinsip mengenyangkan perut rakyat? Bertahan hidup itu sendiri adalah tujuan terbesar!',
      cutsceneLine: 'Menghadapi angin laut Jeju yang ganas, raja pragmatis yang mendahului zamannya berkilat matanya.',
      bio: 'Raja ke-15 yang membangun kembali Joseon pascaperang dengan Hukum Daedong, Dongui Bogam, dan diplomasi netral antara Ming dan Jin Akhir, tetapi digulingkan dalam Restorasi Injo.',
      chron: [[1608, 'Naik takhta sebagai raja ke-15; Hukum Daedong diberlakukan di Gyeonggi'], [1613, 'Menerbitkan Dongui Bogam'], [1619, 'Mengirim pasukan Gang Hong-rip; diplomasi netral'], [1623, 'Digulingkan dalam Restorasi Injo']]
    },
    {
      id: 'injo', n: 'Injo', realName: 'Yi Jong', hj: '仁祖', title: 'Kepedihan Namhansanseong',
      era: 'Joseon', reign: '1623~1649', roleType: 'drifter_king', kingName: 'Injo',
      cities: ['ganghwa', 'hanyang'], disguiseJob: 'Cendekiawan peronda Namhansanseong', trueJob: 'Injo, Raja ke-16 Joseon',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: 'Dekret Perbaikan Tembok', desc: 'Biaya pembangunan dan perbaikan tembok -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: 'Seorang bangsawan yang sangat gundah mondar-mandir di tembok Pulau Ganghwa, memandang ke utara.',
      rumor: 'Di Ganghwa ada bangsawan yang memeriksa tembok, mengatakan ia takkan lagi menanggung rasa malu Samjeondo.',
      quote: 'Mungkin Sohyeon benar... Kali ini, tolong bantu membangun kekuatan untuk melindungi negara.',
      cutsceneLine: 'Menembus dinginnya Namhansanseong yang tertutup salju, raja ke-16 kembali menguatkan tekadnya.',
      bio: 'Raja ke-16, naik takhta lewat Restorasi Injo, yang menanggung pemberontakan Yi Gwal serta invasi Jeongmyo dan Byeongja.',
      chron: [[1623, 'Naik takhta lewat Restorasi Injo'], [1627, 'Invasi Manchu Jeongmyo'], [1636, 'Invasi Qing Byeongja']]
    },
    {
      id: 'hyojong', n: 'Hyojong', realName: 'Yi Ho', hj: '孝宗', title: 'Raja Senapan Ekspedisi Utara',
      era: 'Joseon', reign: '1649~1659', roleType: 'drifter_king', kingName: 'Hyojong',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Instruktur senapan Eoyeongcheong', trueJob: 'Hyojong, Raja ke-17 Joseon',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: 'Pasukan Utara Eoyeongcheong', desc: 'Daya tembak unit senapan sumbu dan senapan +25%, moral ekspedisi utara naik' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: 'Seorang instruktur kekar melatih penembak elite di barak dan kedai Pyongyang.',
      rumor: 'Di Pyongyang ada perwira kekar yang mengajarkan menembak bagai hantu. Konon ia tak sabar menyerang utara.',
      quote: 'Aku tak melupakan duka Shenyang! Mari rebut kembali semangat utara dengan penembak elite!',
      cutsceneLine: 'Di balik lapangan latihan yang pekat asap mesiu, raja ke-17 yang bermimpi ekspedisi utara memberi perintah.',
      bio: 'Raja ke-17 yang mengatasi duka tahun-tahun sandera di Shenyang, membangun Eoyeongcheong untuk menyiapkan ekspedisi utara, dan memenangi ekspedisi melawan Rusia.',
      chron: [[1649, 'Naik takhta sebagai raja ke-17'], [1654, 'Kemenangan dalam ekspedisi ke-1 melawan Rusia'], [1658, 'Kemenangan dalam ekspedisi ke-2 melawan Rusia']]
    },
    {
      id: 'hyeonjong', n: 'Hyeonjong', realName: 'Yi Yeon', hj: '顯宗', title: 'Raja Penolong Kelaparan',
      era: 'Joseon', reign: '1659~1674', roleType: 'drifter_king', kingName: 'Hyeonjong',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Petugas bantuan Kelaparan Gyeongsin', trueJob: 'Hyeonjong, Raja ke-18 Joseon',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: 'Bantuan Jinhyulcheong', desc: 'Kerusakan akibat kekeringan dan kelaparan -50%, kecepatan pemulihan pertanian dan penduduk x2' },
      synergy: [], unlockFr: 25,
      hint: 'Seorang pejabat membagikan biji-bijian kepada orang kelaparan di pasar Hanyang atau Cheongju.',
      rumor: 'Di pasar Cheongju ada petugas bantuan baik hati yang membuka lumbung untuk memberi makan orang kelaparan.',
      quote: 'Jika rakyat mati kelaparan, apa gunanya perdebatan ritus berkabung! Mari tanam tanaman pangan darurat lebih dulu.',
      cutsceneLine: 'Raja ke-18 yang membagikan biji-bijian bagai hujan manis di ladang yang dilanda kekeringan mendekat.',
      bio: 'Raja ke-18 yang berupaya meringankan beban rakyat dan memperluas Hukum Daedong di tengah perdebatan Yesong dan bencana terburuk Joseon, Kelaparan Gyeongsin.',
      chron: [[1659, 'Naik takhta sebagai raja ke-18'], [1670, 'Memimpin bantuan dalam Kelaparan Gyeongsin']]
    },
    {
      id: 'sukjong', n: 'Sukjong', realName: 'Yi Sun', hj: '肅宗', title: 'Pemain papan Sangpyeong Tongbo',
      era: 'Joseon', reign: '1674~1720', roleType: 'drifter_king', kingName: 'Sukjong',
      cities: ['dongnae', 'hanyang'], disguiseJob: 'Pedagang uang Sangpyeong Tongbo', trueJob: 'Sukjong, Raja ke-19 Joseon',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: 'Peredaran Sangpyeong Tongbo', desc: 'Pendapatan semua toko dan pasar +30%, margin dagang +20%' },
      synergy: [], unlockFr: 30,
      hint: 'Seorang pedagang besar membahas peredaran koin dan pertahanan Ulleungdo di pasar Dongnae dan Hanyang.',
      rumor: 'Seorang pedagang besar telah muncul di pasar Dongnae yang menggerakkan harga delapan provinsi hanya dengan seuntai Sangpyeong Tongbo.',
      quote: 'Uang harus mengalir agar negara hidup, dan batu perbatasan harus berdiri agar wilayah terjaga!',
      cutsceneLine: 'Dengan denting jernih koin Sangpyeong Tongbo, raja ke-19 berkuasa kuat melangkah maju.',
      bio: 'Raja ke-19 yang menjalankan kekuasaan kerajaan yang kuat melalui pergantian faksi, mengedarkan Sangpyeong Tongbo ke seluruh negeri, mendirikan prasasti perbatasan Baekdusan, dan mendukung pembelaan Ulleungdo oleh An Yong-bok.',
      chron: [[1674, 'Naik takhta sebagai raja ke-19'], [1678, 'Peredaran Sangpyeong Tongbo di seluruh negeri'], [1712, 'Mendirikan prasasti perbatasan Baekdusan']]
    },
    {
      id: 'gyeongjong', n: 'Gyeongjong', realName: 'Yi Yun', hj: '景宗', title: 'Raja Kaligrafer yang Lembut',
      era: 'Joseon', reign: '1720~1724', roleType: 'drifter_king', kingName: 'Gyeongjong',
      cities: ['hanyang'], disguiseJob: 'Kaligrafer apotek Hanyang', trueJob: 'Gyeongjong, Raja ke-20 Joseon',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: 'Pemerintahan Kebajikan yang Lembut', desc: 'Meredakan konflik antarpengikut, pendapatan bengkel budaya dan kaligrafi +25%' },
      synergy: [], unlockFr: 25,
      hint: 'Seorang cendekiawan lembut diam-diam menulis kaligrafi di samping apotek Hanyang.',
      rumor: 'Seorang cendekiawan menetap di apotek Hanyang; tubuhnya lemah, tetapi tulisan dan wataknya jernih bagai giok.',
      quote: 'Alih-alih bilah perebutan faksi, aku ingin menenangkan hati dengan ramuan obat hangat dan kaligrafi.',
      cutsceneLine: 'Dengan aroma tinta yang tenang, raja ke-20 yang menjaga kelembutannya di tengah gejolak menyapamu.',
      bio: 'Raja ke-20, putra Jang Hui-bin, yang mempertahankan watak lembut meski kesehatan lemah dan pusaran Pembersihan Sinim.',
      chron: [[1720, 'Naik takhta sebagai raja ke-20'], [1724, 'Wafat']]
    },
    {
      id: 'yeongjo', n: 'Yeongjo', realName: 'Yi Geum', hj: '英祖', title: 'Raja Tua Tangpyeong dan Gyunyeok',
      era: 'Joseon', reign: '1724~1776', roleType: 'drifter_king', kingName: 'Yeongjo',
      cities: ['hanyang'], disguiseJob: 'Pengawas pengerukan Cheonggyecheon', trueJob: 'Yeongjo, Raja ke-21 Joseon',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: 'Kebijakan Tangpyeong · Hukum Gyunyeok', desc: 'Biaya pekerjaan sipil, jalan, dan saluran pembuangan -35%, pendapatan pajak stabil dan opini publik lebih baik' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: 'Seorang lelaki tua teliti menyurvei sendiri saluran air Cheonggyecheon di Hanyang dan mendesak para pekerja.',
      rumor: 'Di tepi sungai kecil Hanyang ada pengawas tua yang menggelegar bahwa pajak kain militer harus dipangkas separuh dan saluran air dibersihkan.',
      quote: 'Aku memerintah 52 tahun dan memberi makan rakyat... namun kepada putraku Seon sendiri aku tak bisa menjadi ayah.',
      cutsceneLine: 'Di atas kanal baru Cheonggyecheon, Yeongjo, raja pemulih Joseon yang paling lama berkuasa, berdiri bersandar pada tongkatnya.',
      bio: 'Raja ke-21 yang memerintah 52 tahun dan memimpin kebangkitan Joseon dengan kebijakan Tangpyeong, Hukum Gyunyeok, dan pengerukan Cheonggyecheon, namun meninggalkan tragedi Putra Mahkota Sado.',
      chron: [[1724, 'Naik takhta sebagai raja ke-21'], [1750, 'Memberlakukan Hukum Gyunyeok'], [1760, 'Menyelesaikan pengerukan Cheonggyecheon']]
    },
    {
      id: 'jeongjo', n: 'Jeongjo', realName: 'Yi San', hj: '正祖', title: 'Raja Reformis · Arsitek Hwaseong',
      era: 'Joseon', reign: '1776~1800', roleType: 'drifter_king', kingName: 'Jeongjo',
      cities: ['suwon', 'hanyang'], disguiseJob: 'Ahli bangunan Hwaseong Suwon · cendekiawan Gyujanggak', trueJob: 'Jeongjo, Raja ke-22 Joseon',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: 'Sinhae Tonggong · Membangun Hwaseong', desc: 'Biaya konstruksi -25%, pendapatan perdagangan +25%, akurasi dan kekuatan pemanah +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: 'Seorang ahli bangunan berwibawa membentangkan rancangan derek dan memeriksa tali busur di lokasi benteng Suwon.',
      rumor: 'Seorang ahli bangunan aneh telah muncul di Suwon yang ingin membangun benteng dengan derek dan membuka perdagangan bebas bagi para pedagang.',
      quote: 'Aku putra Putra Mahkota Sado! Akan kubuka fajar baru Joseon dengan kemampuan, bukan garis keturunan!',
      cutsceneLine: 'Di atas tembok megah Hwaseong Suwon terdengar suara tegas raja reformis Jeongjo.',
      bio: 'Raja ke-22 yang memimpin renaisans Joseon akhir dengan mendirikan Gyujanggak, memberlakukan Sinhae Tonggong, membangun Hwaseong Suwon, dan membentuk Jangyongyeong. Mahir dalam perdagangan, kerajinan, dan ilmu sama baiknya.',
      chron: [[1776, 'Naik takhta sebagai raja ke-22; mendirikan Gyujanggak'], [1791, 'Memberlakukan Sinhae Tonggong'], [1796, 'Menyelesaikan Hwaseong Suwon']]
    },
    {
      id: 'sunjo', n: 'Sunjo', realName: 'Yi Gong', hj: '純祖', title: 'Raja yang Membebaskan Budak Negara',
      era: 'Joseon', reign: '1800~1834', roleType: 'drifter_king', kingName: 'Sunjo',
      cities: ['jeongju', 'hanyang'], disguiseJob: 'Cendekiawan pencatat reformasi', trueJob: 'Sunjo, Raja ke-23 Joseon',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: 'Pembebasan Budak Negara', desc: 'Pertumbuhan penduduk alami kota +30%, pendapatan tenaga kerja lebih tinggi' },
      synergy: [], unlockFr: 25,
      hint: 'Seorang cendekiawan muda di Jeongju dan Hanyang meratapi diskriminasi terhadap barat laut dan kekuasaan klan kerabat permaisuri.',
      rumor: 'Di pasar Jeongju ada cendekiawan muda yang membakar daftar budak negara dan berseru tentang kesetaraan semua orang.',
      quote: 'Duka karena gagal menembus tembok klan kerabat permaisuri — kali ini aku ingin menyelesaikannya dengan kekuatanmu.',
      cutsceneLine: 'Di balik abu daftar budak yang terbakar, raja ke-23 memandang zaman baru.',
      bio: 'Raja ke-23 yang membebaskan 66.000 budak negara tetapi menderita di bawah kekuasaan kerabat permaisuri klan Kim Andong dan pemberontakan Hong Gyeong-rae.',
      chron: [[1800, 'Naik takhta sebagai raja ke-23'], [1801, 'Pembebasan Budak Negara'], [1811, 'Pemberontakan Hong Gyeong-rae']]
    },
    {
      id: 'heonjong', n: 'Heonjong', realName: 'Yi Hwan', hj: '憲宗', title: 'Raja Pecinta Seni Nakseonjae',
      era: 'Joseon', reign: '1834~1849', roleType: 'drifter_king', kingName: 'Heonjong',
      cities: ['hanyang'], disguiseJob: 'Kolektor buku Nakseonjae', trueJob: 'Heonjong, Raja ke-24 Joseon',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: 'Perpustakaan Nakseonjae', desc: 'Biaya riset buku, percetakan, dan budaya -30%' },
      synergy: [], unlockFr: 25,
      hint: 'Seorang cendekiawan muda yang rapi mengoleksi buku langka dan lukisan di sebuah toko buku Hanyang.',
      rumor: 'Seorang tuan muda bermata tajam yang menilai buku kuno langka sekali lihat sering mampir ke sebuah toko buku Hanyang.',
      quote: 'Bahkan di bawah bayang-bayang kekuasaan kerabat permaisuri, aku tak pernah membiarkan percikan buku dan seni padam.',
      cutsceneLine: 'Di tengah aroma buku tua Nakseonjae, raja ke-24 muda pecinta seni tersenyum.',
      bio: 'Raja ke-24, naik takhta pada usia delapan, yang menunjukkan penguasaan mendalam atas kaligrafi, lukisan, dan ilmu meski di bawah kekuasaan kerabat permaisuri.',
      chron: [[1834, 'Naik takhta pada usia 8 sebagai raja ke-24'], [1847, 'Membangun Nakseonjae di Changdeokgung']]
    },
    {
      id: 'cheoljong', n: 'Cheoljong', realName: 'Yi Byeon', hj: '哲宗', title: 'Bujangan Ganghwa',
      era: 'Joseon', reign: '1849~1863', roleType: 'drifter_king', kingName: 'Cheoljong',
      cities: ['ganghwa'], disguiseJob: 'Penebang kayu · petani Ganghwa', trueJob: 'Cheoljong, Raja ke-25 Joseon',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: 'Bajak Si Bujangan Ganghwa', desc: 'Hasil pertanian +30%, bonus menyelesaikan pemberontakan petani secara damai' },
      synergy: [], unlockFr: 25,
      hint: 'Seorang petani muda membajak dan menebang kayu dengan bersahaja di ladang Pulau Ganghwa.',
      rumor: 'Di Ganghwa ada pemuda yang pandai bertani dan bertukang kayu, konon berdarah bangsawan.',
      quote: 'Meski menjadi raja, aroma tanah dan keringat rakyatlah yang paling nyaman bagiku. Mari hidupkan kembali pertanian lebih dulu!',
      cutsceneLine: 'Dengan aroma tanah ladang Ganghwa, sahabat rakyat, Si Bujangan Ganghwa, memanggul bajaknya.',
      bio: 'Raja ke-25 yang bertani di Ganghwa hingga menjadi raja pada usia sembilan belas, dan memahami kesulitan rakyat lebih dalam daripada siapa pun.',
      chron: [[1849, 'Naik takhta sebagai raja ke-25'], [1862, 'Pemberontakan Petani Imsul; Kantor Perbaikan Tiga Administrasi didirikan']]
    },
    {
      id: 'gojong', n: 'Gojong', realName: 'Yi Myeong-bok', hj: '高宗', title: 'Kaisar Gwangmu dari Kekaisaran Korea',
      era: 'Joseon', reign: '1863~1907', roleType: 'drifter_king', kingName: 'Gojong',
      cities: ['hanyang'], disguiseJob: 'Diplomat modernisasi · reformis Gwangmu', trueJob: 'Gojong, Kaisar Pertama Kekaisaran Korea',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: 'Reformasi Gwangmu · Modernisasi', desc: 'Biaya pembangunan listrik, kereta api, dan fasilitas modern -30%, negosiasi diplomatik +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: 'Seorang reformis paruh baya di Hanyang mengkaji trem, listrik, dan dokumen diplomatik modern.',
      rumor: 'Di pasar Hanyang ada menteri yang berargumen bahwa kita harus mendatangkan lampu listrik dan kereta api Barat dan membangun kekaisaran merdeka.',
      quote: 'Kali ini aku tak akan didorong-dorong kekuatan besar; dengan tangan kita sendiri akan kita bangun kekaisaran modern yang membanggakan!',
      cutsceneLine: 'Dengan tepian jubah naga emas Kekaisaran Korea, Kaisar Gwangmu Gojong membuka zaman baru.',
      bio: 'Raja ke-26 dan kaisar pertama, yang memaklumkan Kekaisaran Korea di tengah gerogotan asing dan berjuang mempertahankan kemerdekaan melalui Reformasi Gwangmu, fasilitas modern, dan utusan rahasia ke Den Haag.',
      chron: [[1863, 'Naik takhta sebagai raja ke-26'], [1897, 'Memaklumkan Kekaisaran Korea; Reformasi Gwangmu'], [1907, 'Mengirim utusan rahasia ke Den Haag; dipaksa turun takhta']]
    },
    {
      id: 'sunjong', n: 'Sunjong', realName: 'Yi Cheok', hj: '純宗', title: 'Kaisar Terakhir Kekaisaran Korea',
      era: 'Joseon', reign: '1907~1910', roleType: 'drifter_king', kingName: 'Sunjong',
      cities: ['hanyang'], disguiseJob: 'Pencatat terakhir Changdeokgung', trueJob: 'Sunjong, Kaisar ke-2 Kekaisaran Korea',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: 'Segel yang Memutar Balik Sejarah', desc: 'Opini publik dan tekad merdeka +35% dalam krisis nasional, bonus pendidikan dan budaya' },
      synergy: ['gojong'], unlockFr: 25,
      hint: 'Sosok pendiam di dekat Changdeokgung di Hanyang menyimpan catatan untuk melestarikan sejarah Joseon.',
      rumor: 'Di sebuah toko buku Hanyang ada tamu mulia yang matanya memerah saat berkata ingin melihat sejarah baru di mana negara tidak hilang.',
      quote: 'Di tempat ini aku membuka mata lagi... kumohon, biarlah ini menjadi Joseon yang kedaulatannya tak pernah direbut.',
      cutsceneLine: 'Cahaya segel kerajaan terakhir berlari mundur melintasi waktu, menyinari Joseon baru yang tak akan direbut.',
      bio: 'Kaisar terakhir Kekaisaran Korea, yang menderita pedihnya kehilangan negara, kini dihidupkan kembali di persimpangan waktu untuk menjadi saksi sejarah baru.',
      chron: [[1907, 'Naik takhta sebagai kaisar ke-2 Kekaisaran Korea'], [1910, 'Aib Nasional 1910']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: 'Kim Man-deok', realName: 'Kim Man-deok', hj: '金萬德', title: 'Pedagang Besar Penolong Jeju',
      era: 'Joseon', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: 'Kim Man-deok',
      cities: ['jeju', 'hanyang'], disguiseJob: 'Makelar penginapan Jeju (pedagang wanita)', trueJob: 'Pedagang terbesar Joseon',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: 'Pedagang Penolong Jeju', desc: 'Pendapatan perdagangan dan toko +40%, opini publik melonjak saat kelaparan' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Seorang pedagang wanita besar di pelabuhan Jeju membuka lumbungnya untuk memberi makan rakyat.',
      rumor: 'Nama Kim Man-deok, pedagang wanita Jeju yang menghabiskan seluruh hartanya untuk menyelamatkan orang kelaparan, telah sampai bahkan ke Hanyang.',
      quote: 'Kekayaan bukan untuk ditimbun; ia hanya bersinar ketika menyelamatkan yang kelaparan.',
      cutsceneLine: 'Di balik angin laut Jeju, pedagang besar yang menguasai perdagangan negeri dan menyelamatkan rakyat tersenyum.',
      bio: 'Pedagang wanita Jeju yang, selama kelaparan besar Jeju 1795, menghabiskan seluruh hartanya membeli beras daratan dan menyelamatkan tak terhitung banyaknya orang; dipanggil Jeongjo, ia berwisata ke Geumgangsan.',
      chron: [[1739, 'Lahir'], [1795, 'Bantuan kelaparan di Jeju'], [1796, 'Menghadap Jeongjo dan berwisata ke Geumgangsan'], [1812, 'Wafat']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: 'Nongae', realName: 'Ju Non-gae', hj: '論介', title: 'Wanita Setia Chokseongnu',
      era: 'Joseon', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: 'Nongae',
      cities: ['jinju'], disguiseJob: 'Gisaeng pemerintah Jinju', trueJob: 'Nongae, Wanita Setia Jinju',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: 'Tekad Cincin-Cincin', desc: 'Moral komandan musuh -30% terhadap Jepang dan penyerbu, pertahanan penyergapan' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Seorang wanita tegas yang mengenakan cincin giok di kesepuluh jarinya berdiri di tepi Sungai Nam di Chokseongnu, Jinju.',
      rumor: 'Di Chokseongnu, Jinju, ada wanita bersemangat yang tak berkedip di hadapan jenderal Jepang.',
      quote: 'Telah kukepal cincin di kedua tanganku. Akan kulindungi Jinju meski harus terjun ke sungai ini bersama musuh.',
      cutsceneLine: 'Saat kabut Sungai Nam dan sepuluh cincin giok berkilau, wanita setia Jinju menguatkan tekadnya.',
      bio: 'Wanita setia Jinju yang, setelah Benteng Jinju jatuh dalam pertempuran kedua Perang Imjin, memeluk jenderal musuh di Chokseongnu dan melompat ke Sungai Nam.',
      chron: [[1574, 'Lahir di Jangsu'], [1593, 'Gugur demi kebenaran di Chokseongnu, Benteng Jinju']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: 'Nam Ja-hyeon', realName: 'Nam Ja-hyeon', hj: '南慈賢', title: 'Ibu Pasukan Kemerdekaan · Jenderal Surat Darah',
      era: 'Modern', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: 'Nam Ja-hyeon',
      cities: ['shenyang', 'andong'], disguiseJob: 'Kurir pasukan kemerdekaan Manchuria', trueJob: 'Jenderal wanita Administrasi Militer Barat',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: 'Jenderal Surat Darah', desc: 'Tempur utara dan pasukan kemerdekaan +30%, spionase dan infiltrasi +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: 'Seorang pahlawan wanita tangguh berjas hitam menghimpun pasukan kemerdekaan di Andong dan Shenyang.',
      rumor: 'Konon ada jenderal wanita yang bepergian antara Manchuria dan Andong, mengiris jarinya untuk menulis surat darah dan menyerbu barisan musuh.',
      quote: 'Kemerdekaan ditulis dengan darah! Akan kupotong jariku dan kuserukan ke dunia dengan surat darah jika perlu!',
      cutsceneLine: 'Menembus badai salju ganas Manchuria, Nam Ja-hyeon, ibu pasukan kemerdekaan, mengangkat senapannya.',
      bio: 'Aktivis kemerdekaan wanita yang, setelah kehilangan suaminya dalam pasukan sukarela Eulmi, mengasingkan diri ke Manchuria, bertempur bersama Administrasi Militer Barat dan mengirim surat darah kepada komisi Liga Bangsa-Bangsa.',
      chron: [[1872, 'Lahir di Andong'], [1919, 'Mengasingkan diri ke Manchuria; bergabung dengan Administrasi Militer Barat'], [1932, 'Menyerahkan surat darah kepada komisi Liga Bangsa-Bangsa'], [1933, 'Gugur demi kebenaran di Harbin']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: 'Yu Gwan-sun', realName: 'Yu Gwan-sun', hj: '柳寬順', title: 'Api Aunae',
      era: 'Modern', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: 'Yu Gwan-sun',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Siswi Ewha Haktang', trueJob: 'Yu Gwan-sun, Api Gerakan 1 Maret',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: 'Hidup Kemerdekaan Korea', desc: 'Pemulihan opini publik dan moral +50%, perekrutan pasukan sukarela dan milisi x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: 'Seorang gadis bersemangat yang membawa Taegukgi menyebarkan tekad kemerdekaan di pasar Hanyang dan Cheongju.',
      rumor: 'Di pasar Cheongju dan Aunae telah muncul seorang gadis muda yang menggerakkan hati ribuan orang.',
      quote: 'Meski kukuku dicabut dan kakiku dipatahkan, apakah itu sebanding dengan sakitnya kehilangan negara!',
      cutsceneLine: 'Di tengah sorak \'Manse\' yang memenuhi pasar Aunae, api tak terpatahkan berkobar.',
      bio: 'Pahlawan nasional yang, sebagai siswi Ewha Haktang, bergabung dalam Gerakan 1 Maret, memimpin demonstrasi Manse di pasar Aunae di kampung halamannya Cheonan, dan wafat di Penjara Seodaemun.',
      chron: [[1902, 'Lahir di Cheonan'], [1916, 'Masuk Ewha Haktang'], [1919, 'Memimpin demonstrasi Manse di pasar Aunae pada 1 April'], [1920, 'Wafat di Penjara Seodaemun']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: 'Kwon Ki-ok', realName: 'Kwon Ki-ok', hj: '權基玉', title: 'Penerbang Wanita Pertama Korea',
      era: 'Modern', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: 'Kwon Ki-ok',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Aktivis kemerdekaan muda · penerbang', trueJob: 'Kwon Ki-ok, Pejuang Kemerdekaan di Langit',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: 'Pasukan Kemerdekaan di Langit', desc: 'Angkatan udara dan daya tembak jarak jauh +35%, jarak pandang pengintaian x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: 'Seorang wanita bersemangat menggambar rancangan pesawat sambil menatap langit Pyongyang dan Hanyang.',
      rumor: 'Di Pyongyang ada penerbang wanita berani yang berseru bahwa ia akan menerbangkan pesawat sendiri dan menyerang musuh dari langit.',
      quote: 'Memandang tanah airku dari langit, aku pasti akan membentangkan sayap kemerdekaan!',
      cutsceneLine: 'Dengan deru baling-baling dan syal putih yang berkibar, penerbang wanita pertama Korea membelah langit.',
      bio: 'Setelah bergabung dalam Gerakan 1 Maret di Pyongyang, ia lulus dari Sekolah Penerbangan Militer Yunnan di Tiongkok, menjadi penerbang wanita pertama Korea dan mengabdikan diri pada kemerdekaan serta pendirian angkatan udara.',
      chron: [[1901, 'Lahir di Pyongyang'], [1919, 'Bergabung dalam Gerakan Manse Pyongyang'], [1925, 'Lulus dari Sekolah Penerbangan Militer Yunnan, Tiongkok'], [1988, 'Wafat']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: 'Ahn Jung-geun', realName: 'Ahn Jung-geun', hj: '安重根', title: 'Aksi Kebenaran Harbin',
      era: 'Modern', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: 'Ahn Jung-geun',
      cities: ['haeju', 'haesamwi'], disguiseJob: 'Pemburu muda Haeju', trueJob: 'Ahn Jung-geun, Letnan Jenderal Pasukan Sukarela Korea',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'Tembakan Harbin', desc: 'Akurasi penembak jitu dan jarak jauh +40%, tingkat kemenangan duel melawan jenderal musuh +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Seorang pemburu muda dengan senapan berburu di bahunya, menyimpan tekad pasukan sukarela, berada di pasar Haeju.',
      rumor: 'Konon di Haeju ada pemuda termasyhur yang tak pernah meleset menembak. Ia tak bisa tidur karena mencemaskan negara.',
      quote: 'Ketika seruan kemerdekaan Korea mencapai langit, aku pasti akan menari dan berseru \'Manse\'.',
      cutsceneLine: 'Di tengah peluit Stasiun Harbin, ujung jari yang tak goyah menarik pelatuk sejarah.',
      bio: 'Pemimpin pasukan sukarela dari Haeju, Provinsi Hwanghae. Ia memimpin Pasukan Sukarela Korea di Primorye, menembak Ito Hirobumi di Stasiun Harbin pada 1909, dan wafat di Penjara Lushun, tempat ia menulis \'Tentang Perdamaian di Timur\'.',
      chron: [[1879, 'Lahir di Haeju'], [1907, 'Mengasingkan diri ke Primorye; kegiatan pasukan sukarela'], [1909, 'Aksi kebenaran di Harbin'], [1910, 'Wafat di Penjara Lushun']]
    },
    {
      id: 'kimgu', n: 'Kim Gu', realName: 'Kim Gu', hj: '金九', title: 'Baekbeom · Presiden Pemerintahan Sementara',
      era: 'Modern', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: 'Kim Gu',
      cities: ['haeju', 'hanyang'], disguiseJob: 'Pemimpin distrik Donghak Haeju', trueJob: 'Kim Gu, Presiden Pemerintahan Sementara Korea',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'Harapanku', desc: 'Tanpa kehilangan kesetiaan pengikut, efisiensi perkumpulan rahasia dan spionase +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Seorang pemuda yang termasyhur sebagai pemimpin distrik Donghak sedang menghimpun pria-pria tangguh di Haeju.',
      rumor: 'Konon pemimpin distrik Palbong di Haeju memimpin ratusan orang pada usia sembilan belas saja. Semangatnya bagai harimau.',
      quote: 'Harapan pertamaku adalah kemerdekaan, harapan keduaku kemerdekaan, dan harapan ketigaku adalah kemerdekaan sepenuhnya bangsa kita.',
      cutsceneLine: 'Panji Donghak naik di lereng Haeju, dan perjalanan panjang Baekbeom dimulai.',
      bio: 'Lahir di Haeju, Provinsi Hwanghae. Setelah menjabat pemimpin distrik Donghak ia mengabdikan diri pada kemerdekaan, menjadi Presiden Pemerintahan Sementara Korea, dan mengorganisasi Organisasi Patriotik Korea yang memimpin aksi Yi Bong-chang dan Yun Bong-gil.',
      chron: [[1876, 'Lahir di Haeju'], [1894, 'Bergabung dalam Revolusi Petani Donghak (pemimpin distrik Palbong)'], [1919, 'Bergabung dengan Pemerintahan Sementara di Shanghai'], [1931, 'Mengorganisasi Organisasi Patriotik Korea'], [1940, 'Presiden Pemerintahan Sementara']]
    },
    {
      id: 'yunbonggil', n: 'Yun Bong-gil', realName: 'Yun Bong-gil', hj: '尹奉吉', title: 'Maeheon · Aksi Kebenaran Hongkou',
      era: 'Modern', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: 'Yun Bong-gil',
      cities: ['hongju', 'hanyang'], disguiseJob: 'Guru sekolah malam Hongju', trueJob: 'Yun Bong-gil dari Organisasi Patriotik Korea',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: 'Bom Kotak Bekal', desc: 'Kerusakan penyergapan dan bahan peledak +50%, opini publik kota +20 lewat pencerahan pedesaan' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: 'Seorang pemuda mengajari para petani membaca setiap malam di Hongju.',
      rumor: 'Di Hongju ada pemuda yang membuka sekolah malam untuk mengajari petani membaca. Konon matanya bukan mata biasa.',
      quote: 'Ketika seorang pria meninggalkan rumah, ia tidak kembali hidup-hidup.',
      cutsceneLine: 'Di taman yang penuh sinar mentari musim semi, langkah seorang pemuda yang membawa botol minum mengubah sejarah.',
      bio: 'Lahir di Yesan, Provinsi Chungcheong. Ia mengelola sekolah malam dan gerakan pencerahan petani di kampung halamannya, lalu pergi ke Shanghai, bergabung dengan Organisasi Patriotik Korea, dan gugur demi kebenaran setelah aksi Taman Hongkou 1932.',
      chron: [[1908, 'Lahir di Yesan'], [1926, 'Membuka sekolah malam; pencerahan pedesaan'], [1931, 'Bergabung dengan Organisasi Patriotik Korea'], [1932, 'Aksi Taman Hongkou; gugur demi kebenaran']]
    },
    {
      id: 'hongbeomdo', n: 'Hong Beom-do', realName: 'Hong Beom-do', hj: '洪範圖', title: 'Hong Beom-do si Terbang · Jenderal Bongodong',
      era: 'Modern', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: 'Hong Beom-do',
      cities: ['hoeryong', 'ganggye'], disguiseJob: 'Pemburu gunung Gapsan', trueJob: 'Hong Beom-do, Panglima Tertinggi Pasukan Kemerdekaan Korea',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: 'Bongodong · Cheongsanri', desc: 'Tempur gunung dan penyergapan +40%, perekrutan pemburu (penembak) x2' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: 'Seorang kapten pemburu gunung, konon mampu menangkap harimau, sedang menghimpun pemburu di pegunungan utara.',
      rumor: 'Di perbukitan Gapsan dan Samsu ada kapten pemburu yang konon memperpendek jarak saat berjalan. Orang Jepang gemetar hanya mendengar namanya.',
      quote: 'Gunung-gunung berpihak pada kita. Di setiap lembah, para pemburu menunggu.',
      cutsceneLine: 'Tembakan bergema di lembah Bongodong, dan penyergapan para pemburu menelan musuh.',
      bio: 'Pemburu gunung dari Pyongyang. Ia menghimpun pasukan sukarela pemburu di Gapsan dan Samsu dan, sebagai Panglima Tertinggi Pasukan Kemerdekaan Korea, menghancurkan Jepang di Bongodong pada 1920 dan bertempur di Cheongsanri.',
      chron: [[1868, 'Lahir di Pyongyang'], [1907, 'Pasukan sukarela pemburu Gapsan dan Samsu'], [1920, 'Kemenangan besar di Bongodong · Pertempuran Cheongsanri'], [1943, 'Wafat di Kazakhstan']]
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
    { id: 'syn_3gen', n: 'Rekonsiliasi Tiga Generasi', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: 'Opini publik naik di semua bidang + administrasi dan budaya +20%' },
    { id: 'syn_dad_son', n: 'Darah Besi dan Raja Bijak', members: ['taejong', 'sejong'], need: 2, desc: 'Kecepatan riset +20%, keamanan dan pajak +20%' },
    { id: 'syn_gyeyu', n: 'Penebusan Gyeyu', members: ['danjong', 'sejo'], need: 2, desc: 'Kesetiaan kedua tokoh selalu tetap 100' },
    { id: 'syn_hwangsan', n: 'Melampaui Hwangsanbeol', members: ['gyebaek', 'kimyusin'], need: 2, desc: 'Serangan dan pertahanan pertempuran +15%' },
    { id: 'syn_north4', n: 'Empat Raja Langit Utara', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: 'Tempur utara dan Manchuria +30%' },
    { id: 'syn_joseon4', n: 'Jenderal-Jenderal Joseon yang Tak Terkalahkan', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: 'Pertahanan kota dan tempur laut +25%, lebih banyak rekrutan pasukan sukarela' },
    { id: 'syn_modern3', n: 'Modernisasi 100 Tahun Lebih Awal', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: 'Waktu riset teknologi modern -25%' },
    { id: 'syn_songak', n: 'Mimpi Taebong dan Goryeo', members: ['gungye', 'gongmin'], need: 2, desc: 'Efisiensi perdagangan dan spionase +30%' },
    { id: 'syn_heroines', n: 'Pahlawan Wanita Penyelamat Bangsa', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: 'Opini publik +25 di semua bidang, perdagangan dan perekrutan pasukan sukarela +20%' },
    { id: 'syn_indep', n: 'Bintang Kemerdekaan Korea', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: 'Perekrutan pasukan sukarela x2, moral pertempuran +25%, spionase +30%' }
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
        id: 'allstar', n: 'Kronik Raja-Raja Joseon', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: 'dari Putaran 4 · Pilih satu dari 27 raja Joseon, kembali ke tahun penobatannya, dan perintah negara sebagai raja itu.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: 'Kronik Para Penyelamat', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: 'dari Putaran 5 · 1894. Semua pahlawan Korea, dari Yi Sun-sin hingga Yu Gwan-sun, bangkit sekaligus. Temukan mereka dan bela bangsa!'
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
      {"idx": 1, "label": "Baju zirah lamelar Goguryeo · topi berbulu", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "Raja Agung muda · helm bersayap", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "Ekspedisi utara di padang salju · zirah bulu", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "Tinta · mahkota berbulu", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "Kaisar di istana · jubah naga", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "Penakluk yang mengaum", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "Penyamaran · pemburu utara", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "Zirah penobatan tampak depan", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "Penguasa medan perang", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "Raja Pemanah di waktu senja", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: 'Potret utama', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['Jubah merah pejabat', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['Pakaian cendekiawan', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['Zirah jenderal', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['Zirah berpaku perwira militer', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['Jubah biksu', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['Jeogori dan baji rakyat jelata', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['Pakaian pemanah', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['Hanbok wanita bangsawan', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', 'Jeogori kuning · rok merah tua'], ['#c8e6c9', '#ad1457', 'Jeogori hijau muda · rok ungu'], ['#ffffff', '#1a3a6e', 'Jeogori putih · rok biru dongker'],
    ['#f8bbd0', '#5d4037', 'Jeogori merah muda · rok cokelat kastanye'], ['#bbdefb', '#c2185b', 'Jeogori biru langit · rok merah muda tua'], ['#ffe0b2', '#2e7d32', 'Jeogori aprikot · rok hijau']];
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
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · warna ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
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
    gwanggaeto: 'Bas yang dalam dan megah; suara memerintah seorang raja agung yang bersemangat', eulji: 'Tenang, tidak tergesa, nada ahli strategi yang berwibawa', gyebaek: 'Prajurit yang khidmat dan teguh; intonasi rendah dan mantap',
    gungye: 'Paruh pertama kegilaan tajam dan teriakan, paruh kedua senyum berbisik yang menyeramkan', cheok: 'Jenderal garang yang kasar dan periang; ketegasan yang kuat', taejong: 'Raja berdarah besi yang dingin dan berbobot; karisma yang tertahan',
    sejong: 'Suara raja bijak yang hangat dan penuh kebajikan namun tegas', danjong: 'Suara remaja yang jernih dan rapuh; tekad yang mekar setelah duka',
    jeongjo: 'Raja reformis muda hingga paruh baya yang jernih dan tegas; pernyataan yang kuat', yisunsin: 'Wibawa yang tak tergoyahkan dan tertahan; bas dalam yang dapat dipercaya'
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
      const label = mode === 'start' ? 'Kelahiran Kembali Tokoh Sejarah' : mode === 'awaken' ? 'Jati Diri Terbangun' : 'Pertemuan dengan Pahlawan Waktu';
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
              <div class="th-perk">★ Keunggulan khas: <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">Lanjutkan ▶</button>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [Raja]' : ''} — ${h.title} · Kek${h.st.str}/Int${h.st.int}/Tak${h.st.tac}/Bis${h.st.biz}/Pro${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ Bermain langsung sebagai tokoh sejarah</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? 'terbuka' : `${UNLOCK_RUN}+ putaran`}</div>
            <label style="margin-bottom:6px">Pilih tokoh yang dapat dimainkan
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">Penjelajah waktu modern · pahlawan bawaan</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>46 pahlawan yang terdampar di waktu juga muncul di era biasa · termasuk desas-desus pasar dan pertemuan paksa</span>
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
      + (o ? `<div class="th-outfit">Pakaian santai 3D: ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · Pakaian tempur: ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}+ putaran)`, '') + ` (terkunci — ${UNLOCK_RUN}+ putaran)`; }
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
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}+ putaran untuk membuka`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '+ putaran</b></div>');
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
            L.push({ id, n: hp.n, job: hp.job, place: 'Pasar · Ikatan lintas waktu', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            job: isReigning ? `${h.trueJob} (berkuasa)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? 'Gyeongbokgung (balai takhta)' : 'Pasar · Ikatan lintas waktu',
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
    if (G.news) G.news.push(`!${r.realN || r.n}: hatinya telah dimenangkan; kini Anda dapat mengambilnya sebagai pengikut lewat 'Rekrut Bakat'.`);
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
  const kingRefusal = h => `${h.n}: "Aku dahulu raja yang memerintah sebuah negara. Aku tak bisa menjadi bawahan siapa pun sekarang. ...Namun jika tekadmu tak berubah, mintalah lagi padaku di hari lain."`;
  const kingAccept = h => `${h.n}: "Aku menolak selama dua bulan, namun tekadmu tak tergoyahkan. Baiklah — kuletakkan mahkota dan akan kupinjamkan tenagaku di jalanmu."`;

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
          const c2 = await ask(`${h.n}(${h.title}) — Anda mencari mereka lagi.`,
            [left ? `Minta mereka lagi untuk menjadi pengikut Anda (${left} bulan (lagi) penolakan)` : 'Minta mereka lagi untuk menjadi pengikut Anda', 'Menyerah'],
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
            `${h.n}: "${h.quote}"\nSetelah mengungkap jati diri mereka, ${h.n}(${h.title}) bertanya apa yang Anda inginkan.`,
            [KING_IDS.has(h.id) ? `Minta mereka menjadi pengikut Anda (raja menolak selama lebih dari ${KING_REFUSE_MONTHS} bulan)` : 'Ajak mereka meraih karya besar bersama (membuka perekrutan pengikut)', 'Angkat mereka sebagai guru dan mohon bimbingan (statistik +3 · reputasi +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: "Baiklah! Panggil aku lagi di kedai atau lewat Rekrut Bakat. Akan kupinjamkan tenagaku."`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`[Desas-desus Pasar] ${pickH.rumor}`, 'hero_rumor'];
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
        `Seorang pedagang asongan datang berlari terengah-engah dari pasar dan menarik lengan baju Anda.\n"Tuan, tunggu sebentar! Saat ini di kota ${curCity.name} ini, telah muncul seorang luar biasa!\n『${hereUnfound.rumor}』\nMaukah Tuan pergi menemuinya sendiri?"`,
        [`Pergi mencari mereka sekarang (${hereUnfound.disguiseJob} pertemuan)`, 'Aku akan mencari mereka nanti di antara penduduk kota'],
        { n: 'Pedagang asongan pasar', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>Muncul di: ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? 'Terbangun' : 'Ditemukan'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? 'Raja · Khusus' : 'Raja'} · tidak dapat menjadi pengikut</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>Kek${h.st.str} Int${h.st.int} Tak${h.st.tac} Kar${h.st.cha} Bis${h.st.biz} Pro${h.st.cra}</small><small><b>Keunggulan:</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>Lihat biografi · kronik</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`Kodeks Biografi Tokoh (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', 'Semua'], ['king', 'Raja-Raja Joseon'], ['hero', 'Pangeran · Jenderal'], ['ancient', 'Tiga Kerajaan · Goryeo'], ['heroine', 'Pahlawan Wanita']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← Info karakter</button>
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
          btn.textContent = `★ Kodeks Biografi (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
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