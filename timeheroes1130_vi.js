/* timeheroes1130_vi.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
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
      id: 'gwanggaeto', n: 'Gwanggaeto the Great', realName: 'Go Dam-deok', hj: '廣開土大王', title: 'Đại vương Yeongnak',
      era: 'Goguryeo', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: 'Thợ săn ngựa phương Bắc', trueJob: 'Đại vương Yeongnak của Goguryeo',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: 'Đội hình Thiết kỵ', desc: 'Sức chiến đấu kỵ binh +30%, tốc độ hành quân phương Bắc +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Tin đồn kể rằng một kỵ sĩ khổng lồ đang trừng mắt qua sông Amnok từ các khu chợ ở Pyongyang và Hoeryong.',
      rumor: 'Một người khổng lồ đuổi cả kỵ binh Nữ Chân chỉ với một con ngựa đã xuất hiện gần Pyongyang và Hoeryong. Đôi mắt ông ta trông như mắt của một hoàng đế.',
      quote: 'Sao đất đai mênh mông của Goguryeo lại thu nhỏ đến thế này! Hãy cùng mở lại Liêu Đông!',
      cutsceneLine: 'Xuyên suốt ngàn năm, lá cờ Yeongnak lại tung bay trong gió bắc.',
      bio: 'Vị vua thứ 19 của Goguryeo. Lên ngôi năm mười tám tuổi, ông chinh phục Baekje, Khiết Đan, Túc Thận và Hậu Yên, cứu Silla và làm bá chủ Đông Bắc Á. Nỗi hận chết năm ba mươi chín tuổi đã xé toạc một khe nứt thời gian, và ông giáng xuống miền bắc Joseon.',
      chron: [[391, 'Lên ngôi vua thứ 19 của Goguryeo, ban niên hiệu Yeongnak'], [396, 'Chinh phục 58 pháo đài và 700 làng của Baekje'], [400, 'Giải cứu Silla và đẩy lui giặc Wa'], [412, 'Qua đời; bia Gwanggaeto được dựng lên']]
    },
    {
      id: 'eulji', n: 'Eulji Mundeok', realName: 'Eulji Mundeok', hj: '乙支文德', title: 'Chiến lược gia của Salsu',
      era: 'Goguryeo', reign: 'Trận Salsu năm 612', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: 'Người lái đò sông Cheongcheon', trueJob: 'Đại tể tướng của Goguryeo',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: 'Kế thủy công Salsu', desc: 'Gây thiệt hại cho địch khi phòng thủ và thủ thành +35%, thuyết phục ngoại giao +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: 'Một ông lão lái đò kỳ lạ ngâm thơ ngũ ngôn đang ở lại bến sông Cheongcheon tại Anju.',
      rumor: 'Nghe nói ông lão lái đò ở bến Cheongcheon của Anju chỉ cần nhìn độ sâu của dòng sông là đọc ra được mưu kế tiêu diệt cả đại quân.',
      quote: 'Thần cơ diệu toán của ngài đã thấu tận trời xanh; nay đã biết đủ, sao ngài không rút lui?',
      cutsceneLine: 'Trên sóng nước Cheongcheon vẫn vang vọng bài thơ đã nuốt chửng quân Tùy cách đây ngàn năm.',
      bio: 'Danh tướng và đại thần dưới thời vua Yeongyang của Goguryeo. Năm 612, ông đã nghiền nát cuộc xâm lược 1,13 triệu quân Tùy bằng những cuộc giả thua rút lui và trận Salsu. Một ngàn năm sau, ông lại ngồi bên bến Cheongcheon, dõi theo từng động thái của kẻ thù.',
      chron: [[612, 'Nghiền nát đạo quân 300.000 người của Tùy dưới quyền Vu Trọng Văn tại Salsu (sông Cheongcheon)'], [612, 'Viết bài thơ gửi tướng Tùy Vu Trọng Văn']]
    },
    {
      id: 'gyebaek', n: 'Gyebaek', realName: 'Gyebaek', hj: '階伯', title: 'Tướng quân Tử sĩ của Hwangsanbeol',
      era: 'Baekje', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: 'Võ sư Gongsanseong', trueJob: 'Đại tướng Dalsol của Baekje',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: 'Năm Ngàn Tử Sĩ', desc: 'Sức tấn công của quân ta +40% khi bị áp đảo về quân số, miễn nhiễm suy giảm sĩ khí' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: 'Một võ sư ít nói ở võ đường Gongju đêm nào cũng mài thanh kiếm dính máu.',
      rumor: 'Ở võ đường nha môn Gongju có một kiếm sĩ trận nào cũng chiến đấu như thể tính mạng bị đe dọa. Dường như ông mang một câu chuyện sâu kín.',
      quote: 'Kiếp này ta sẽ không chiến đấu để chết, mà để sống và bảo vệ muôn dân.',
      cutsceneLine: 'Trước hoàng hôn đỏ rực của Hwangsanbeol, vị tướng tử sĩ cuối cùng của Baekje lại rút kiếm.',
      bio: 'Dalsol của Baekje dưới thời vua Uija. Năm 660, ông dùng 5.000 tử sĩ đẩy lui 50.000 quân Silla của Kim Yu-sin bốn lần tại Hwangsanbeol, chiến đấu đến hơi thở cuối cùng. Một chiến binh bất khuất đáp xuống bờ sông Geum, mang theo nỗi đau của một vương quốc đã mất.',
      chron: [[660, 'Dẫn 5.000 tử sĩ, thắng 4 trận ở Hwangsanbeol, rồi anh dũng ngã xuống']]
    },
    {
      id: 'kimyusin', n: 'Kim Yu-sin', realName: 'Kim Yu-sin', hj: '金庾信', title: 'Đại vương Heungmu',
      era: 'Silla', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: 'Đại sư võ đường Gyeongju', trueJob: 'Đại Gakgan của Silla',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: 'Yonghwa Hyangdo', desc: 'Huấn luyện quân +5 tự động mỗi tháng, liên minh ngoại giao thành công +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: 'Một vị lão tướng đĩnh đạc dạy kỷ luật của Hwarang tại học viện và võ đường Gyeongju.',
      rumor: 'Một lão tướng có kiếm pháp chẻ được đá núi Danseoksan đã xuất hiện ở Gyeongju. Các chiến binh trẻ kéo đến với ông như mây.',
      quote: 'Muốn thành đại sự, trước hết phải chặt đứt dục vọng của chính mình. Quân pháp là xương sống của quốc gia.',
      cutsceneLine: 'Khi thanh kiếm Danseoksan vang lên, vị tướng Silla thống nhất Tam Quốc bước tới.',
      bio: 'Danh tướng dẫn dắt Hwarang Yonghwa Hyangdo chiến thắng tại Hwangsanbeol, pháo đài Maeso và Gibeolpo, hoàn thành việc thống nhất Tam Quốc. Được truy tôn là Đại vương Heungmu, ông tìm cách khôi phục kỷ luật cho một Joseon đang lung lay.',
      chron: [[609, 'Trở thành Hwarang năm 15 tuổi và lập Yonghwa Hyangdo'], [660, 'Chiến thắng trong trận Hwangsanbeol'], [668, 'Chinh phục Goguryeo và dẫn dắt việc thống nhất Tam Quốc'], [673, 'Qua đời; được truy tôn là Đại vương Heungmu']]
    },
    {
      id: 'gungye', n: 'Gungye', realName: 'Gungye', hj: '弓裔', title: 'Phật Di Lặc · Chúa Taebong',
      era: 'Taebong', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: 'Nhà sư núi một mắt (đạo sĩ)', trueJob: 'Chúa Di Lặc của Taebong',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: 'Quán Tâm Đọc Lòng', desc: 'Gián điệp và thu thập tình báo +40%, sớm phát hiện gian lận và âm mưu nổi loạn' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: 'Một nhà sư đeo bịt mắt vàng nhìn thấu lòng người đang ở một quán rượu tại Chuncheon hoặc Gaeseong.',
      rumor: 'Ở chợ Chuncheon có một nhà sư một mắt; chỉ cần ông nhìn một cái, quan tham tự thú tội. Chuyện lạ thật.',
      quote: 'Ai vừa ho đấy! ...Nhưng trong mắt ngươi không có lời dối trá.',
      cutsceneLine: 'Sau chiếc bịt mắt vàng lóe lên ánh nhìn của Di Lặc xuyên thấu mọi lời dối trá dưới gầm trời.',
      bio: 'Hoàng tử bị ruồng bỏ của hoàng tộc Silla, người sáng lập Hậu Goguryeo (Taebong). Ông mở ra một thời đại hỗn loạn bằng tài hùng biện và cải cách rực rỡ, nhưng cơn điên cuối đời khiến ông bị Wang Geon lật đổ. Sau khi vượt qua thời gian, ông là cứu tinh hay bạo chúa tùy vào chủ công của mình.',
      chron: [[901, 'Lập nên Hậu Goguryeo'], [904, 'Đổi tên nước thành Majin, dời đô đến Cheorwon'], [911, 'Đổi tên nước thành Taebong'], [918, 'Bị Wang Geon đảo chính lật đổ và qua đời']]
    },
    {
      id: 'ganggamchan', n: 'Gang Gam-chan', realName: 'Gang Gam-chan', hj: '姜邯贊', title: 'Hóa thân của Văn Tinh',
      era: 'Goryeo', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: 'Thầy tướng Nakseongdae · lão thầy làng', trueJob: 'Tổng tư lệnh của Goryeo',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: 'Bão Gwiju', desc: 'Nghiên cứu +25%, tổn thất của quân ta khi trời mưa và thủ thành -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: 'Một lão thầy nhỏ bé nhưng uyên bác, bậc thầy về bầu trời đêm và binh pháp, sống ở một học viện tại Hanyang hoặc Uiju.',
      rumor: 'Lão thầy nhỏ bé ở học viện Hanyang chỉ nhìn gió mà đoán trước ba ngày sẽ có mưa như trút. Không phải học giả tầm thường.',
      quote: 'Người làm tướng phải đọc được gió trời và đường nước của đất trước khi tuốt kiếm.',
      cutsceneLine: 'Khi Văn Tinh rơi khỏi bầu trời đêm, vị lão đại thần đã đánh tan trăm ngàn quân Khiết Đan mỉm cười.',
      bio: 'Danh thần và danh tướng của Goryeo, được gọi là hóa thân của Văn Tinh. Ngoài bảy mươi tuổi, ông vẫn xuất chinh làm tổng tư lệnh và tiêu diệt 100.000 quân Khiết Đan của Tiêu Bài Áp trong trận Gwiju năm 1019.',
      chron: [[983, 'Đỗ đầu kỳ thi khoa cử'], [1018, 'Được bổ nhiệm làm chỉ huy tiền tuyến vùng Tây Bắc'], [1019, 'Kế thủy công ở Heunghwajin và đại thắng tại Gwiju'], [1031, 'Qua đời năm 84 tuổi']]
    },
    {
      id: 'cheok', n: 'Cheok Jun-gyeong', realName: 'Cheok Jun-gyeong', hj: '拓俊京', title: 'Kiếm thánh của Goryeo',
      era: 'Goryeo', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: 'Thợ săn hổ Hamheung', trueJob: 'Sĩ quan quân đội vùng Đông Bắc của Goryeo',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: 'Tiếng Thét Chiến Trận Cô Độc', desc: 'Tỷ lệ thắng đấu tay đôi +40%, tốc độ phá tường khi công thành x2' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: 'Một thợ săn có sức mạnh phi thường, tay không chém kỵ binh Nữ Chân, lang thang trên các bãi săn của Hamheung và Gyeongseong.',
      rumor: 'Nghe nói trên bãi săn Hamheung có một kiếm sĩ điên một mình xẻ thịt cả hổ lẫn quân cướp Nữ Chân.',
      quote: 'Ta không cần vị ngọt của quyền lực. Chỉ cần chỉ cho ta cổng thành địch cần chém!',
      cutsceneLine: 'Một thanh kiếm nhảy qua tường thành và chẻ đôi trái tim hàng ngũ địch.',
      bio: 'Kiếm thánh huyền thoại giữa thời Goryeo, cùng Yun Gwan lập Cửu Thành vùng Đông Bắc, một mình xông vào hàng ngũ địch mở cổng ở Yeongju và Gilju. Sau biến loạn chính trị và lưu đày, ông trở lại như một chiến binh thuần túy.',
      chron: [[1107, 'Làm phó tướng cho Byeolmuban của Yun Gwan trong cuộc chinh phạt Nữ Chân'], [1108, 'Một mình xông vào các pháo đài Yeongju và Gilju'], [1126, 'Dẹp loạn của Yi Ja-gyeom, rồi mất quyền lực']]
    },
    {
      id: 'gongmin', n: 'Vua Gongmin', realName: 'Wang Jeon', hj: '恭愍王', title: 'Nhà cải cách chống Nguyên · Họa sĩ thiên tài',
      era: 'Goryeo', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: 'Họa sĩ ẩn dật ở Gaeseong', trueJob: 'Vua thứ 31 của Goryeo',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: 'Săn bắn trên Thiên Sơn', desc: 'Nghiên cứu văn hóa nghệ thuật +35%, hình phạt khi từ chối yêu sách ngoại bang giảm một nửa' },
      synergy: ['gungye'], unlockFr: 30,
      hint: 'Tại tàn tích Manwoldae ở Gaeseong, một họa sĩ quý tộc vừa khóc vừa vẽ chân dung hoàng hậu của mình.',
      rumor: 'Ở chợ Gaeseong có một công tử trẻ chỉ với một nét cọ khiến núi sông sống dậy. Không phải họa sĩ tầm thường.',
      quote: 'Ta đã phá xiềng xích nhà Nguyên và đòi lại phương bắc... lần này ta sẽ theo đuổi cải cách tự chủ đến cùng.',
      cutsceneLine: 'Qua màn sương màu men ngọc Goryeo hiện ra vị vua cải cách, mang theo cây cọ và tinh thần tự chủ.',
      bio: 'Vua thứ 31 của Goryeo. Ông thanh trừng phe thân Nguyên, dùng vũ lực chiếm lại quận Ssangseong, và là một họa sĩ, thư pháp gia tài hoa. Cải cách của ông chững lại sau cái chết của công chúa Noguk; ở Gaeseong của Joseon, ông lại mơ về chúng.',
      chron: [[1351, 'Lên ngôi vua thứ 31 của Goryeo'], [1356, 'Thanh trừng Gi Cheol và chiếm lại quận Ssangseong'], [1366, 'Lập Cục Cải cách Ruộng đất và Nô tỳ'], [1374, 'Bị ám sát']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: 'Thế tử Sado', realName: 'Yi Seon', hj: '思悼世子', title: 'Hoàng tử Chiến binh Bạc mệnh',
      era: 'Joseon', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: 'Võ sư đeo mặt nạ', trueJob: 'Thế tử Jangheon của Joseon',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: 'Mười Tám Môn Võ Nghệ', desc: 'Sức tấn công bộ binh cận chiến +25%, hiệu quả huấn luyện võ nghệ x2' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: 'Một chiến binh đeo mặt nạ vung kiếm gỗ đêm nào cũng xuất hiện ở võ đường tại Hanyang hoặc Suwon.',
      rumor: 'Ở võ đường Suwon, đêm nào cũng có một người đeo mặt nạ biểu diễn mười tám môn võ nghệ của Joseon. Ông có đôi mắt buồn.',
      quote: 'Bóng tối của chiếc hòm gạo đã qua! Bằng kiếm và tinh thần, ta sẽ bảo vệ thế giới mà con ta San hằng mơ ước.',
      cutsceneLine: 'Bên kia chiếc hòm gạo gỗ vỡ nát, kiếm khí bị kìm nén của vị hoàng tử chiến binh xé toạc bầu trời đêm.',
      bio: 'Con của Yeongjo và cha của Jeongjo. Tài hoa về võ nghệ và nghệ thuật, ông chết trong hòm gạo ở biến cố Imo giữa cuộc tranh đấu phe phái và xung đột với phụ vương. Vượt qua thời gian, ông đã lấy lại tinh thần chiến binh của mình.',
      chron: [[1735, 'Chào đời'], [1749, 'Bắt đầu nhiếp chính'], [1762, 'Qua đời năm 28 tuổi trong biến cố Imo']]
    },
    {
      id: 'sohyeon', n: 'Thế tử Sohyeon', realName: 'Yi Wang', hj: '昭顯世子', title: 'Hoàng tử Cải cách Bạc mệnh',
      era: 'Joseon', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: 'Thông dịch viên Tây học · thương nhân Bắc Kinh', trueJob: 'Thế tử Sohyeon của Joseon',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'Thiên cầu của Adam Schall', desc: 'Lợi nhuận thương mại hải ngoại +35%, thời gian nghiên cứu kỹ thuật phương Tây và hiện đại -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: 'Một thông dịch viên trẻ mang theo sách thiên văn phương Tây và bản đồ thế giới thường lui tới các khu chợ của Uiju và Hanyang.',
      rumor: 'Ở chợ Uiju có một thông dịch viên học thiên văn từ một linh mục phương Tây ở Bắc Kinh. Đầu óc kinh doanh của ông cũng thuộc hàng thiên tài.',
      quote: 'Giờ không phải lúc chỉ biết chửi họ là man di. Với khoa học phương Tây, ta phải đưa Joseon tiến lên 100 năm!',
      cutsceneLine: 'Khi thiên cầu bằng đồng thau xoay chuyển, cánh cửa cải cách đóng kín của Joseon lại mở ra.',
      bio: 'Trưởng nam của Injo. Làm con tin ở Thẩm Dương sau cuộc xâm lược của nhà Thanh, ông điều hành một nông trại lớn để chuộc các tù binh Joseon và học khoa học phương Tây từ Cha Adam Schall. Mang theo nỗi đau về cái chết bí ẩn ngay sau khi về nước, ông bắt tay cùng người du hành thời gian.',
      chron: [[1612, 'Chào đời'], [1637, 'Bắt đầu cuộc đời con tin ở Thẩm Dương sau cuộc xâm lược của nhà Thanh'], [1644, 'Gặp Adam Schall ở Bắc Kinh'], [1645, 'Đột ngột qua đời hai tháng sau khi về nước']]
    },
    {
      id: 'yisunsin', n: 'Yi Sun-sin', realName: 'Yi Sun-sin', hj: '李舜臣', title: 'Chungmu Công · Thần Chiến tranh Biển cả',
      era: 'Joseon', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: 'Yi Sun-sin',
      cities: ['suncheon', 'naju'], disguiseJob: 'Thủy sư Tả Jeolla · thợ mộc bậc thầy xưởng đóng tàu', trueJob: 'Thủy sư Tam đạo',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: 'Hạc Dực Trận · Thuyền Rùa', desc: 'Sức chiến đấu hải quân +50%, chi phí đóng chiến thuyền -30%, tiêu hao lương thực -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Một vị tướng chính trực đang xem xét bản vẽ thuyền rùa lưu lại ở bến phà và nha môn Suncheon.',
      rumor: 'Có một vị tướng đang đóng một chiến thuyền bọc sắt kỳ lạ ở cảng Suncheon. Dân chúng theo ông như theo chính ông trời.',
      quote: 'Thần vẫn còn mười hai chiến thuyền. Kẻ cầu chết sẽ sống; kẻ cầu sống sẽ chết.',
      cutsceneLine: 'Tiếng trống vang trên hạm đội dàn ra như cánh hạc, xẻ đôi sóng dữ Nam Hải.',
      bio: 'Anh hùng thánh nhân của cuộc chiến Imjin, người tạo nên huyền thoại 23 trận 23 thắng. Ông tiêu diệt hải quân Nhật tại Okpo, Hansando, Myeongnyang và Noryang để cứu nước, đạt được phòng thủ tự cường nhờ đóng thuyền rùa và quân đồn điền.',
      chron: [[1545, 'Chào đời ở Hanyang'], [1591, 'Được bổ nhiệm làm Thủy sư Tả Jeolla'], [1592, 'Đại thắng ở Okpo và Hansando'], [1597, 'Đại thắng ở Myeongnyang với 13 chiến thuyền'], [1598, 'Tử trận trong trận Noryang']]
    },
    {
      id: 'nami', n: 'Nam I', realName: 'Nam I', hj: '南怡', title: 'Thiếu tướng Baekdusan',
      era: 'Joseon', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: 'Sĩ quan trẻ phương Bắc', trueJob: 'Binh bộ Thượng thư của Joseon',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: 'Tinh thần Bắc Chinh Ca', desc: 'Sức tấn công khi chiến đấu ở phương Bắc và Mãn Châu +30%, phần thưởng dẹp loạn x1,5' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: 'Một chiến binh trẻ khí phách ngâm thơ về Baekdusan được thấy ở các quán rượu Gyeongseong và Hoeryong.',
      rumor: 'Ở một quán rượu Hoeryong xuất hiện một thiếu tướng hai mươi sáu tuổi chém hàng chục quân Nữ Chân một lượt rồi ngâm thơ.',
      quote: 'Ta sẽ mài mòn đá Baekdusan để mài kiếm, và uống cạn sông Duman để cho ngựa uống nước!',
      cutsceneLine: 'Trong gió bắc lóe lên thanh trường kiếm của vị thiếu tướng mang tinh thần Baekdusan.',
      bio: 'Vị tướng thiên tài đỗ đầu kỳ thi võ năm mười bảy tuổi và làm Binh bộ Thượng thư năm hai mươi sáu tuổi, dẹp loạn của Yi Si-ae và người Nữ Chân Kiến Châu. Thoát khỏi nỗi đau chết năm hai mươi tám tuổi vì lời vu cáo của Yu Ja-gwang, ông lại tiến lên phương Bắc.',
      chron: [[1441, 'Chào đời'], [1457, 'Đỗ đầu kỳ thi võ năm 17 tuổi'], [1467, 'Dẹp loạn của Yi Si-ae và người Nữ Chân Kiến Châu'], [1468, 'Bị xử tử năm 28 tuổi vì tội phản quốc bị vu cáo']]
    },
    {
      id: 'kimdeokryeong', n: 'Kim Deok-ryeong', realName: 'Kim Deok-ryeong', hj: '金德齡', title: 'Chungjang Công · Trung úy Mudeungsan',
      era: 'Joseon', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: 'Thợ săn hổ Mudeungsan', trueJob: 'Thủ lĩnh nghĩa binh Chungyongjang của Honam',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: 'Trung úy làng Seokjeo', desc: 'Chi phí chiêu mộ nghĩa binh -40% · tân binh +50%, sức chiến đấu trên núi +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: 'Một chàng trai có sức mạnh phi thường tay không bắt hổ núi sống trên các bãi săn Gwangju.',
      rumor: 'Trên núi Mudeungsan của Gwangju có một thợ săn hổ vung chùy sắt trăm cân như cây gậy chống. Người Nhật chỉ nghe tên ông đã run sợ.',
      quote: 'Dù triều đình nghi ngờ ta, khi dân gọi thì ta cứ thế mà chạy tới! Nghĩa binh Honam, theo ta!',
      cutsceneLine: 'Với tiếng gầm vang vọng khắp thung lũng Mudeungsan, vị thủ lĩnh nghĩa binh có cánh giáng trần.',
      bio: 'Thủ lĩnh nghĩa binh huyền thoại từ Mudeungsan của Gwangju. Võ nghệ kỳ lạ của ông khiến quân Nhật khiếp sợ, nhưng ông chết trong ngục năm hai mươi chín tuổi, bị vu oan dính líu vào cuộc nổi loạn của Yi Mong-hak.',
      chron: [[1567, 'Chào đời ở Gwangju'], [1593, 'Khởi nghĩa binh; được Seonjo ban hiệu Chungyongjang'], [1596, 'Bị bắt giam vì tội vu cáo và chết trong ngục']]
    },
    {
      id: 'imkyeongeop', n: 'Im Gyeong-eop', realName: 'Im Gyeong-eop', hj: '林慶業', title: 'Chungmin Công · Hổ của Baengmasanseong',
      era: 'Joseon', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: 'Im Gyeong-eop',
      cities: ['uiju', 'ganggye'], disguiseJob: 'Phủ sứ Uiju · đội trưởng vệ binh Tây Bắc', trueJob: 'Người trấn giữ Baengmasanseong',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: 'Bức Tường Sắt Baengmasanseong', desc: 'Phòng thủ thành +45%, sức chiến đấu chống quân Thanh và Nữ Chân +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: 'Một vị tướng vững chãi canh gác phương Bắc từ nha môn và tường thành Uiju.',
      rumor: 'Nghe nói dù có trăm ngàn quân Thanh cũng không dám tấn công mà quay về trước Baengmasanseong của tướng quân Im ở Uiju.',
      quote: 'Chừng nào ta còn thở, không một tên giặc nào lọt qua cánh cổng này!',
      cutsceneLine: 'Trong cơn gió sắc như dao của sông Amnok, người hộ vệ Baengmasanseong mà ngay cả quân Thanh cũng tránh né đứng sừng sững.',
      bio: 'Danh tướng giữ vững Baengmasanseong ở Uiju trong cuộc xâm lược của nhà Thanh đến mức quân Thanh phải đi vòng. Ông không bao giờ cúi đầu ngay cả trước Hong Taiji, nhưng sau khi về nước, ông chết trong ngục vì lời vu khống của Kim Ja-jeom.',
      chron: [[1594, 'Chào đời ở Chungju'], [1633, 'Xây Baengmasanseong ở Uiju'], [1636, 'Giữ Baengmasanseong trong cuộc xâm lược của nhà Thanh'], [1646, 'Chết trong ngục vì bị vu khống']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: 'Taejo Yi Seong-gye', realName: 'Yi Seong-gye', hj: '太祖', title: 'Thần xạ thủ, Vị Vua Khai quốc Joseon',
      era: 'Joseon', reign: '1392~1398', roleType: 'drifter_king', kingName: 'Thái Tổ',
      cities: ['hamheung', 'jeonju'], disguiseJob: 'Cung thủ bậc thầy thợ săn Hamheung', trueJob: 'Taejo, Vua thứ nhất của Joseon',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: 'Thần xạ Bách phát Bách trúng', desc: 'Sức chiến đấu cung thủ và kỵ binh +30%, thưởng chiến thắng trước giặc Wa và Nữ Chân' },
      synergy: ['taejong'], unlockFr: 30,
      hint: 'Ở bãi săn Hamheung có một cung thủ bậc thầy tóc bạc, bắn xuyên quả thông ở trăm bước.',
      rumor: 'Một lão tướng đã xuất hiện ở Hamheung, chỉ một mũi tên cũng cắt đứt được dây mũ của thủ lĩnh giặc cướp.',
      quote: 'Nếu lòng dao động khi giương cung, cả quốc gia cũng dao động theo. Ngài có muốn mở ra một thời đại mới không?',
      cutsceneLine: 'Vị thần xạ của Hwangsan, đấng quân vương khai sáng Joseon, giương dây cung.',
      bio: 'Vị vua thứ nhất đã đánh bại quân Khăn Đỏ, giặc Wa và Nữ Chân cuối thời Goryeo và lập nên Joseon sau cuộc rút quân khỏi Wihwado.',
      chron: [[1380, 'Đại thắng ở Hwangsan'], [1388, 'Rút quân khỏi Wihwado'], [1392, 'Lập nên Joseon']]
    },
    {
      id: 'jeongjong', n: 'Định Tông', realName: 'Yi Bang-gwa', hj: '定宗', title: 'Vị Vua Hào sảng của Gyeokgu',
      era: 'Joseon', reign: '1398~1400', roleType: 'drifter_king', kingName: 'Định Tông',
      cities: ['gaeseong'], disguiseJob: 'Huấn luyện viên gyeokgu ở Gaeseong', trueJob: 'Jeongjong, Vua thứ 2 của Joseon',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'Hòa giải Linh hoạt', desc: 'Ngăn thuộc hạ mất lòng trung thành, tốc độ huấn luyện kỵ binh +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: 'Một chiến binh sảng khoái thích chơi gyeokgu trên lưng ngựa đang ở trong một sân viện tại Gaeseong.',
      rumor: 'Ở Gaeseong có một vị quý tộc sảng khoái chơi gyeokgu như quỷ và khiến ai cũng bật cười.',
      quote: 'Mù quáng vì quyền lực, người ta mất cả anh em. Lùi một bước, cả thiên hạ được yên.',
      cutsceneLine: 'Tránh cơn bão máu, vị vua thứ 2 chọn sự bình yên của Gaeseong cười sảng khoái.',
      bio: 'Một vị tướng dữ dội lập công chống giặc Wa, ông nhường ngôi cho em là Taejong sau Cuộc Tranh đoạt của các Hoàng tử và sống nốt quãng đời làm vị vua thứ 2.',
      chron: [[1398, 'Lên ngôi vua thứ 2 của Joseon'], [1399, 'Dời đô trở lại Gaegyeong'], [1400, 'Thoái vị nhường cho Taejong']]
    },
    {
      id: 'taejong', n: 'Taejong Yi Bang-won', realName: 'Yi Bang-won', hj: '太宗', title: 'Vị Vua Huyết Thiết',
      era: 'Joseon', reign: '1400~1418', roleType: 'drifter_king', kingName: 'Thái Tông',
      cities: ['hanyang', 'gaeseong'], disguiseJob: 'Kiếm sĩ huyết thiết · mưu sĩ sau màn', trueJob: 'Taejong, Vua thứ 3 của Joseon',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: 'Vương quyền Huyết Thiết', desc: 'Trấn áp phản loạn và các gia tộc quyền thế +40%, hiệu quả thu thuế +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: 'Một mưu sĩ có ánh nhìn lạnh lẽo uống rượu ở quán gần Seonjukgyo tại Gaeseong hoặc ở Hanyang.',
      rumor: 'Ở một quán rượu Gaeseong, một người đàn ông ngâm "Thế này hay thế kia thì có sao" đã làm ba tên quan tham đông cứng chỉ bằng một lời.',
      quote: 'Ta sẽ gánh hết tiếng xấu và máu đổ. Các ngươi chỉ cần mở ra một thời đại thái bình!',
      cutsceneLine: 'Yi Bang-won, vị vua huyết thiết một mình gánh chiếc vương miện nhuốm máu, mở mắt.',
      bio: 'Vị vua thứ 3, qua hai cuộc Tranh đoạt của các Hoàng tử, đã bãi bỏ quân đội tư nhân, thiết lập chế độ trực trị Lục Bộ và hệ thống hopae, xây dựng khuôn khổ cho 500 năm cai trị của Joseon.',
      chron: [[1400, 'Lên ngôi vua thứ 3 của Joseon'], [1401, 'Đặt trống kiến nghị Sinmungo'], [1413, 'Thực thi hệ thống thẻ căn cước hopae'], [1418, 'Thoái vị nhường cho Sejong']]
    },
    {
      id: 'sejong', n: 'Sejong Đại vương', realName: 'Yi Do', hj: '世宗大王', title: 'Thánh Quân Đông phương',
      era: 'Joseon', reign: '1418~1450', roleType: 'drifter_king', kingName: 'Thế Tông',
      cities: ['hanyang'], disguiseJob: 'Đại nho ẩn cư ở Tập Hiền Điện', trueJob: 'Sejong, Vua thứ 4 của Joseon',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: 'Tập Hiền Điện và Hunminjeongeum', desc: 'Tốc độ nghiên cứu mọi lĩnh vực +40%, giáo dục và dân tâm của thành tăng mỗi tháng' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: 'Một đại học giả hiền hòa nghiên cứu chữ mới và dụng cụ thiên văn ở học viện và các xưởng của Hanyang.',
      rumor: 'Nghe nói có một học giả phi thường ở học viện Hanyang tranh luận khoa học suốt đêm ngang hàng ngay cả với một thợ thủ công xuất thân nô lệ.',
      quote: 'Kiến thức từ đâu đến cũng không quan trọng. Nếu nó cứu được những người đói khổ, mù chữ, hãy cùng nhau làm.',
      cutsceneLine: 'Dưới những ngọn đèn không bao giờ tắt của Tập Hiền Điện, vị thánh quân mở ra ánh sáng hai mươi tám chữ cái mỉm cười.',
      bio: 'Vị vua thứ 4 dẫn dắt thời kỳ hoàng kim vĩ đại nhất của Joseon với việc tạo ra Hunminjeongeum, các đổi mới khoa học như vũ lượng kế và đồng hồ nước, cùng Tứ quận Lục trấn. Yếu về võ nghệ nhưng vô song về trí tuệ, sức hút, chế tác và thương mại.',
      chron: [[1418, 'Lên ngôi vua thứ 4'], [1434, 'Hoàn thành đồng hồ nước Jagyeongnu và chữ in Gabinja'], [1443, 'Sáng tạo Hunminjeongeum'], [1446, 'Ban bố Hunminjeongeum']]
    },
    {
      id: 'munjong', n: 'Văn Tông', realName: 'Yi Hyang', hj: '文宗', title: 'Nhà thiết kế Hwacha',
      era: 'Joseon', reign: '1450~1452', roleType: 'drifter_king', kingName: 'Văn Tông',
      cities: ['hanyang'], disguiseJob: 'Thợ thủ công thiết kế hwacha ở Hanyang', trueJob: 'Munjong, Vua thứ 5 của Joseon',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: 'Hwacha của Munjong', desc: 'Hiệu quả chế tác của xưởng +35%, sức mạnh đại bác và hwacha +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: 'Một người thợ tinh tế vừa ho vừa vẽ bản thiết kế hwacha trong một xưởng ở Hanyang.',
      rumor: 'Ở một xưởng Hanyang có một học giả ốm yếu đang thiết kế cỗ xe bắn trăm mũi tên cùng lúc.',
      quote: 'Chừng nào thân thể còn cho phép, ta sẽ thiết kế một tấm khiên để bảo vệ muôn dân và con ta.',
      cutsceneLine: 'Trên bản thiết kế hwacha tỉ mỉ tỏa sáng trí tuệ của vị vua thứ 5, ngắn ngủi mà rực rỡ.',
      bio: 'Trưởng nam của Sejong, một quân vương thiên tài dẫn dắt việc phát triển vũ lượng kế và hwacha của Munjong cùng biên soạn Dongguk Byeonggam, nhưng mất sớm vì thể chất yếu ớt.',
      chron: [[1442, 'Dẫn dắt phát minh vũ lượng kế khi còn là thế tử'], [1450, 'Lên ngôi vua thứ 5'], [1451, 'Chế tạo hwacha và hoàn thành Goryeo Sa']]
    },
    {
      id: 'danjong', n: 'Đoan Tông', realName: 'Yi Hong-wi', hj: '端宗', title: 'Vị Vua Thiếu niên Bạc mệnh',
      era: 'Joseon', reign: '1452~1455', roleType: 'prince', kingName: 'Đoan Tông',
      cities: ['wonju'], disguiseJob: 'Học giả trẻ ở Cheongnyeongpo', trueJob: 'Danjong, Vua thứ 6 của Joseon',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: 'Tâm hồn Thuần khiết của Cheongnyeongpo', desc: 'Hồi phục dân tâm +50%, lòng trung thành thuộc hạ +3 mỗi tháng, ngăn nổi loạn' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: 'Những đêm trăng, một thiếu niên học giả thổi sáo và ngâm thơ chim cuốc bên bờ sông ở Wonju.',
      rumor: 'Bên bờ sông Wonju, một công tử khoảng mười bảy tuổi ngâm những bài thơ bi thương, ai nghe cũng rơi lệ.',
      quote: 'Lần này ta sẽ không làm con rối của ai, và sẽ sống đàng hoàng bên cạnh muôn dân.',
      cutsceneLine: 'Từ màn sương dưới trăng của Cheongnyeongpo, vị vua thiếu niên có đôi mắt trong sáng bước ra.',
      bio: 'Vị vua thứ 6, lên ngôi năm mười hai tuổi, mất ngôi vào tay chú là Sejo trong Cuộc Đảo chính Gyeyu và bị ban độc dược năm mười bảy tuổi ở Yeongwol.',
      chron: [[1452, 'Lên ngôi vua thứ 6 năm 12 tuổi'], [1453, 'Cuộc Đảo chính Gyeyu'], [1455, 'Thoái vị làm thượng hoàng'], [1457, 'Bị xử tử bằng độc dược ở Cheongnyeongpo, Yeongwol']]
    },
    {
      id: 'sejo', n: 'Thế Tổ', realName: 'Yi Yu', hj: '世祖', title: 'Đại quân Suyang · Vị Vua Nắm đấm Sắt',
      era: 'Joseon', reign: '1455~1468', roleType: 'drifter_king', kingName: 'Thế Tổ',
      cities: ['chungju', 'hanyang'], disguiseJob: 'Chiến binh hành hương chùa chiền', trueJob: 'Sejo, Vua thứ 7 của Joseon',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: 'Luật Jikjeon và Trực trị', desc: 'Tốc độ huấn luyện quân và nhập ngũ +25%, quyền cai trị trung ương mạnh hơn' },
      synergy: ['danjong'], unlockFr: 30,
      hint: 'Một chiến binh oai nghiêm đi lại giữa các ngôi chùa núi và quán rượu của Chungju, biên soạn binh thư.',
      rumor: 'Một người đầy sẹo ở lại một ngôi chùa núi Chungju, nhưng toát ra khí chất của kẻ có thể chỉ huy hàng chục tướng lĩnh.',
      quote: 'Ta có tướng vua không? ...Không, tạm thời ta chỉ cùng các ngươi xây dựng pháp luật và kỷ cương quân đội.',
      cutsceneLine: 'Đại quân Suyang, người đã đứng trên cơn bão máu Gyeyu, xuất hiện mang theo nỗi hối hận nặng nề và tham vọng.',
      bio: 'Vị vua thứ 7 lên ngôi qua Cuộc Đảo chính Gyeyu và xây dựng vương quyền mạnh mẽ bằng cách khôi phục trực trị Lục Bộ, ban hành Luật Jikjeon và khởi đầu Gyeongguk Daejeon.',
      chron: [[1453, 'Cuộc Đảo chính Gyeyu'], [1455, 'Lên ngôi vua thứ 7'], [1460, 'Bắt đầu biên soạn Gyeongguk Daejeon'], [1467, 'Dẹp loạn của Yi Si-ae']]
    },
    {
      id: 'yejong', n: 'Duệ Tông', realName: 'Yi Hwang', hj: '睿宗', title: 'Vị Vua Trẻ của Mười Bốn Tháng',
      era: 'Joseon', reign: '1468~1469', roleType: 'drifter_king', kingName: 'Duệ Tông',
      cities: ['hanyang'], disguiseJob: 'Người hiệu đính bộ luật ở Hanyang', trueJob: 'Yejong, Vua thứ 8 của Joseon',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: 'Cải cách Bộ luật', desc: 'Chi phí duy trì an ninh và trật tự thành -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: 'Một học giả trẻ hiệu đính các điều khoản của Gyeongguk Daejeon suốt đêm ở một học viện Hanyang.',
      rumor: 'Ở học viện Hanyang có một quan trẻ trăn trở suốt đêm về vụ án tướng Nam I khi sửa đổi bộ luật.',
      quote: 'Ta sẽ sửa lại những vết nhơ của triều đại ngắn ngủi của mình và không để trung thần nào bị oan.',
      cutsceneLine: 'Lật trang cuối của Gyeongguk Daejeon, vị vua trẻ thứ 8 củng cố quyết tâm.',
      bio: 'Vị vua thứ 8 qua đời năm hai mươi tuổi chỉ sau mười bốn tháng trị vì, khi Gyeongguk Daejeon gần như hoàn tất.',
      chron: [[1468, 'Lên ngôi vua thứ 8'], [1469, 'Qua đời ngay trước khi Gyeongguk Daejeon hoàn thành']]
    },
    {
      id: 'seongjong', n: 'Thành Tông', realName: 'Yi Hyeol', hj: '成宗', title: 'Người Hoàn thành Gyeongguk Daejeon',
      era: 'Joseon', reign: '1469~1494', roleType: 'drifter_king', kingName: 'Thành Tông',
      cities: ['hanyang'], disguiseJob: 'Đại học giả của Hongmungwan', trueJob: 'Seongjong, Vua thứ 9 của Joseon',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: 'Ban hành Gyeongguk Daejeon', desc: 'Hiệu quả phát triển nội chính ở mọi thành +25%, giáo dục tăng' },
      synergy: [], unlockFr: 25,
      hint: 'Một học giả chỉn chu bàn luận về bộ luật và in ấn ở học viện và nha môn tại Hanyang.',
      rumor: 'Một đại học giả trẻ am hiểu pháp luật và học thuật đã xuất hiện gần Hongmungwan ở Hanyang.',
      quote: 'Chỉ khi pháp luật đứng thẳng và học giả nói sự thật thì quốc gia mới tồn tại trăm năm.',
      cutsceneLine: 'Cầm Gyeongguk Daejeon, xương sống của nền cai trị Joseon, vị minh quân củng cố bước ra.',
      bio: 'Vị vua thứ 9 cuối cùng đã ban hành Gyeongguk Daejeon và hoàn thiện thể chế cùng văn hóa Joseon bằng việc lập Hongmungwan và trọng dụng phái Sarim.',
      chron: [[1469, 'Lên ngôi vua thứ 9'], [1485, 'Ban hành chính thức Gyeongguk Daejeon']]
    },
    {
      id: 'yeonsan', n: 'Yên Sơn Quân', realName: 'Yi Yung', hj: '燕山君', title: 'Kẻ Phóng túng Điên loạn',
      era: 'Joseon', reign: '1494~1506', roleType: 'drifter_king', kingName: 'Yên Sơn Quân',
      cities: ['ganghwa'], disguiseJob: 'Kẻ phóng túng điên loạn của đảo Ganghwa', trueJob: 'Yeonsangun, Vua thứ 10 của Joseon',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: 'Yến tiệc Cấm kỵ', desc: 'Thu nhập sân khấu và văn hóa +40%, thưởng răn đe thế giới ngầm' },
      synergy: [], unlockFr: 30,
      hint: 'Một người đàn ông nghiêng chén rượu vang đỏ và ngâm những bài thơ nồng cháy ở một quán rượu trên đảo Ganghwa.',
      rumor: 'Ở một quán rượu Ganghwa có một công tử trẻ làm thơ kinh ngạc nhưng lật bàn khi tâm trạng xấu đi.',
      quote: 'Ta biến cả thế gian thành kẻ thù vì cố trả thù cho giọt lệ máu của mẹ... Ngươi sẽ không bỏ rơi ta chứ?',
      cutsceneLine: 'Giữa những cánh hoa đỏ rơi tản mác và những vần thơ điên loạn, bạo chúa bi thảm lộ diện.',
      bio: 'Vị vua thứ 10, bị phế truất trong Cuộc Phản chính Jungjong sau các cuộc thanh trừng Muo và Gapja và sự bạo ngược. Tài hoa về nghệ thuật và thơ ca, ông trở nên điên cuồng vì những vết thương sâu.',
      chron: [[1494, 'Lên ngôi vua thứ 10'], [1498, 'Cuộc Thanh trừng Sĩ phu Muo'], [1504, 'Cuộc Thanh trừng Sĩ phu Gapja'], [1506, 'Bị phế truất trong Cuộc Phản chính Jungjong']]
    },
    {
      id: 'jungjong', n: 'Trung Tông', realName: 'Yi Yeok', hj: '中宗', title: 'Vị Vua Cải cách Đau khổ',
      era: 'Joseon', reign: '1506~1544', roleType: 'drifter_king', kingName: 'Trung Tông',
      cities: ['hanyang'], disguiseJob: 'Quan Hanyang ôn hòa', trueJob: 'Jungjong, Vua thứ 11 của Joseon',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: 'Tiến cử Hyeollyanggwa', desc: 'Xuất hiện nhân tài xuất chúng và chiêu mộ thành công ở quán rượu và thị trấn +20%' },
      synergy: [], unlockFr: 25,
      hint: 'Một học giả trung niên giằng xé giữa cải cách và ổn định đứng trước nha môn Hanyang.',
      rumor: 'Ở Hanyang có một vị quý tộc thận trọng hối tiếc về cải cách của Jo Gwang-jo và tìm kiếm nhân tài.',
      quote: 'Cải cách quá khích đem lại đổ máu; tự mãn đem lại tham nhũng. Ngươi có giữ được thế cân bằng không?',
      cutsceneLine: 'Qua sóng gió của phái Hungu và Sarim, vị vua thứ 11 tìm kiếm con đường trung dung đến gần.',
      bio: 'Vị vua thứ 11 lên ngôi nhờ Cuộc Phản chính Jungjong, đã thử cải cách cùng Jo Gwang-jo như Hyeollyanggwa và bãi bỏ Sogyeokseo.',
      chron: [[1506, 'Lên ngôi nhờ Cuộc Phản chính Jungjong'], [1519, 'Cuộc Thanh trừng Sĩ phu Gimyo']]
    },
    {
      id: 'injong', n: 'Nhân Tông', realName: 'Yi Ho', hj: '仁宗', title: 'Tám Tháng Mùa xuân',
      era: 'Joseon', reign: '1544~1545', roleType: 'drifter_king', kingName: 'Nhân Tông',
      cities: ['hanyang'], disguiseJob: 'Học giả hiếu thảo của một hiệu thuốc Hanyang', trueJob: 'Injong, Vua thứ 12 của Joseon',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: 'Gió Xuân Nhân từ', desc: 'Hiệu quả vệ sinh phòng khám và hiệu thuốc +40%, dân tâm hồi phục tự nhiên hơn' },
      synergy: [], unlockFr: 25,
      hint: 'Một học giả tốt bụng trả tiền thuốc cho bệnh nhân nghèo ở một hiệu thuốc Hanyang.',
      rumor: 'Ở một hiệu thuốc Hanyang có một học giả như thiên thần, tuy bản thân yếu ớt nhưng trả hết tiền thuốc cho người nghèo.',
      quote: 'Mùa xuân chỉ kéo dài tám tháng ấy — giờ ta muốn kéo dài nó ra, cùng với ngươi.',
      cutsceneLine: 'Với làn gió xuân ấm áp, vị vua thứ 12 nhân từ yêu thương muôn dân mỉm cười.',
      bio: 'Vị vua thứ 12, tốt bụng và vô cùng hiếu thảo, đã gây dựng nhiều hy vọng trong phái Sarim nhưng qua đời chỉ sau tám tháng trên ngôi.',
      chron: [[1544, 'Lên ngôi vua thứ 12'], [1545, 'Qua đời sau tám tháng trên ngôi']]
    },
    {
      id: 'myeongjong', n: 'Minh Tông', realName: 'Yi Hwan', hj: '明宗', title: 'Vị Vua trong Bão táp',
      era: 'Joseon', reign: '1545~1567', roleType: 'drifter_king', kingName: 'Minh Tông',
      cities: ['haeju'], disguiseJob: 'Ám hành ngự sử tỉnh Hwanghae', trueJob: 'Myeongjong, Vua thứ 13 của Joseon',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: 'Thanh trừng An ninh Hwanghae', desc: 'Trộm cắp và cướp giảm, hiệu quả đầu tư an ninh +30%' },
      synergy: [], unlockFr: 25,
      hint: 'Một học giả trẻ bí mật ghi lại nỗi oán thán của dân ở chợ Haeju.',
      rumor: 'Một học giả tỉ mỉ đã xuất hiện ở Haeju, đào sâu tin đồn về Im Kkeok-jeong và lục soát sổ sách của quan tham.',
      quote: 'Cuối cùng thoát khỏi cái bóng của ngoại tộc nhà mẹ, ta mới tận mắt thấy nước mắt của muôn dân.',
      cutsceneLine: 'Cởi bỏ cái bóng của nhiếp chính, vị vua thứ 13 tự đứng trên đôi chân mình bước tới.',
      bio: 'Vị vua thứ 13 tìm cách thân chính qua những thời kỳ sóng gió: nhiếp chính của Hoàng thái hậu Munjeong, Cuộc Thanh trừng Eulsa và cuộc nổi loạn của Im Kkeok-jeong.',
      chron: [[1545, 'Lên ngôi vua thứ 13; Cuộc Thanh trừng Sĩ phu Eulsa'], [1555, 'Giặc Nhật Eulmyo xâm phạm; Bị biên ty được lập thường trực'], [1559, 'Cuộc nổi loạn của Im Kkeok-jeong']]
    },
    {
      id: 'seonjo', n: 'Tuyên Tổ', realName: 'Yi Yeon', hj: '宣祖', title: 'Người Phát hiện Nhân tài của Thời Loạn',
      era: 'Joseon', reign: '1567~1608', roleType: 'drifter_king', kingName: 'Tuyên Tổ',
      cities: ['uiju', 'hanyang'], disguiseJob: 'Học giả tị nạn ở Uiju', trueJob: 'Seonjo, Vua thứ 14 của Joseon',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: 'Con Mắt Nhìn Nhân tài', desc: 'Chi phí và độ khó chiêu mộ nhân tài -25%, hiệu quả sứ thần ngoại giao +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: 'Một học giả nhạy cảm lo âu nhìn về phương nam từ bến phà Uiju.',
      rumor: 'Ở một quán rượu Uiju có một vị quý tộc nhìn ra tài năng của người như có ma quỷ, nhưng lại đầy nghi kỵ.',
      quote: 'Lần này ta sẽ không chạy trốn đến Uiju. Nếu ngươi dẫn đường, ta sẽ gom nhân tài thiên hạ cho ngươi.',
      cutsceneLine: 'Từ màn sương Amnok, vị vua thứ 14 đã quy tụ nhân tài của một thời loạn ngẩng đầu lên.',
      bio: 'Vị vua đầu tiên đến từ nhánh bên, ông chọn những nhân tài hàng đầu thời đại như Yi Sun-sin, Ryu Seong-ryong và Heo Jun, nhưng vẫn phải chịu đựng cuộc chiến Imjin và tranh đấu phe phái.',
      chron: [[1567, 'Lên ngôi vua thứ 14'], [1592, 'Chiến tranh Imjin nổ ra; chạy loạn đến Uiju'], [1598, 'Chấm dứt các cuộc xâm lược của Nhật']]
    },
    {
      id: 'gwanghae', n: 'Quang Hải Quân', realName: 'Yi Hon', hj: '光海君', title: 'Nhà ngoại giao Trung lập Thực dụng',
      era: 'Joseon', reign: '1608~1623', roleType: 'drifter_king', kingName: 'Quang Hải Quân',
      cities: ['jeju', 'ganghwa'], disguiseJob: 'Nhà ngoại giao bị đày ở Jeju', trueJob: 'Gwanghaegun, Vua thứ 15 của Joseon',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: 'Ngoại giao Trung lập Thực dụng', desc: 'Chi phí ngoại giao -30%, thu nhập thương mại Luật Daedong +25%, tốc độ phục hồi hậu chiến x2' },
      synergy: [], unlockFr: 30,
      hint: 'Một kẻ bị đày sắc sảo ở một bến cảng Jeju bàn luận về tình hình nhà Minh, Hậu Kim và Nhật Bản bên kia biển.',
      rumor: 'Một kẻ lập dị bị đày ở Jeju nhìn thấu kế sách cứu nước giữa nhà Minh và Hậu Kim.',
      quote: 'Nguyên tắc có làm no bụng dân không? Sinh tồn chính là đại nghĩa lớn nhất!',
      cutsceneLine: 'Đối diện gió biển dữ dội của Jeju, vị vua thực dụng đi trước thời đại lóe sáng đôi mắt.',
      bio: 'Vị vua thứ 15 tái thiết Joseon thời hậu chiến bằng Luật Daedong, Dongui Bogam và ngoại giao trung lập giữa nhà Minh và Hậu Kim, nhưng bị phế truất trong Cuộc Phản chính Injo.',
      chron: [[1608, 'Lên ngôi vua thứ 15; Luật Daedong ban hành ở Gyeonggi'], [1613, 'Xuất bản Dongui Bogam'], [1619, 'Phái quân của Gang Hong-rip; ngoại giao trung lập'], [1623, 'Bị phế truất trong Cuộc Phản chính Injo']]
    },
    {
      id: 'injo', n: 'Nhân Tổ', realName: 'Yi Jong', hj: '仁祖', title: 'Nỗi Đau của Namhansanseong',
      era: 'Joseon', reign: '1623~1649', roleType: 'drifter_king', kingName: 'Nhân Tổ',
      cities: ['ganghwa', 'hanyang'], disguiseJob: 'Học giả tuần tra Namhansanseong', trueJob: 'Injo, Vua thứ 16 của Joseon',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: 'Sắc lệnh Tu sửa Tường thành', desc: 'Chi phí xây dựng và tu sửa tường thành -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: 'Một vị quý tộc lo âu sâu sắc đi đi lại lại trên tường thành đảo Ganghwa, dõi nhìn phương bắc.',
      rumor: 'Ở Ganghwa có một vị quý tộc đang kiểm tra tường thành, nói rằng sẽ không bao giờ chịu nỗi nhục Samjeondo lần nữa.',
      quote: 'Có lẽ Sohyeon đã đúng... Lần này, xin hãy giúp xây dựng sức mạnh để bảo vệ quốc gia.',
      cutsceneLine: 'Xuyên qua cái lạnh phủ tuyết của Namhansanseong, vị vua thứ 16 lại củng cố quyết tâm.',
      bio: 'Vị vua thứ 16, lên ngôi nhờ Cuộc Phản chính Injo, đã chịu đựng cuộc nổi loạn của Yi Gwal và các cuộc xâm lược Jeongmyo và Byeongja.',
      chron: [[1623, 'Lên ngôi nhờ Cuộc Phản chính Injo'], [1627, 'Cuộc xâm lược Mãn Châu Jeongmyo'], [1636, 'Cuộc xâm lược Thanh Byeongja']]
    },
    {
      id: 'hyojong', n: 'Hiếu Tông', realName: 'Yi Ho', hj: '孝宗', title: 'Vị Vua Hỏa thương của Cuộc Bắc phạt',
      era: 'Joseon', reign: '1649~1659', roleType: 'drifter_king', kingName: 'Hiếu Tông',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Huấn luyện viên hỏa thương Eoyeongcheong', trueJob: 'Hyojong, Vua thứ 17 của Joseon',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: 'Quân Bắc Eoyeongcheong', desc: 'Hỏa lực đơn vị súng hỏa mai và súng trường +25%, sĩ khí bắc phạt tăng' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: 'Một huấn luyện viên vạm vỡ huấn luyện lính hỏa thương tinh nhuệ ở doanh trại và quán rượu Pyongyang.',
      rumor: 'Ở Pyongyang có một sĩ quan vạm vỡ dạy bắn súng như ma quỷ. Nghe nói ông đang nôn nóng đánh phương bắc.',
      quote: 'Ta không quên nỗi buồn Thẩm Dương! Hãy lấy lại tinh thần phương bắc bằng lính hỏa thương tinh nhuệ!',
      cutsceneLine: 'Bên kia thao trường dày đặc khói súng, vị vua thứ 17 mơ về cuộc bắc phạt ra lệnh.',
      bio: 'Vị vua thứ 17 vượt qua nỗi buồn những năm làm con tin ở Thẩm Dương, xây dựng Eoyeongcheong để chuẩn bị bắc phạt và giành thắng lợi trong các cuộc viễn chinh chống Nga.',
      chron: [[1649, 'Lên ngôi vua thứ 17'], [1654, 'Chiến thắng trong cuộc viễn chinh lần 1 chống người Nga'], [1658, 'Chiến thắng trong cuộc viễn chinh lần 2 chống người Nga']]
    },
    {
      id: 'hyeonjong', n: 'Hiển Tông', realName: 'Yi Yeon', hj: '顯宗', title: 'Vị Vua Cứu đói',
      era: 'Joseon', reign: '1659~1674', roleType: 'drifter_king', kingName: 'Hiển Tông',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Quan cứu trợ nạn đói Gyeongsin', trueJob: 'Hyeonjong, Vua thứ 18 của Joseon',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: 'Cứu trợ Jinhyulcheong', desc: 'Thiệt hại hạn hán và đói kém -50%, tốc độ phục hồi nông nghiệp và dân số x2' },
      synergy: [], unlockFr: 25,
      hint: 'Một quan chức phát lương thực cho người đói ở các khu chợ Hanyang hoặc Cheongju.',
      rumor: 'Ở chợ Cheongju có một quan cứu trợ tốt bụng đã mở kho lương nuôi người đói.',
      quote: 'Nếu dân chết đói thì tranh luận lễ tang có ích gì! Hãy trồng cây cứu đói trước đã.',
      cutsceneLine: 'Vị vua thứ 18 chia lương thực như mưa ngọt trên những cánh đồng khô hạn đang đến gần.',
      bio: 'Vị vua thứ 18 nỗ lực cứu trợ dân và mở rộng Luật Daedong giữa các cuộc tranh luận Yesong và thảm họa tồi tệ nhất của Joseon, Nạn đói Gyeongsin.',
      chron: [[1659, 'Lên ngôi vua thứ 18'], [1670, 'Chỉ đạo cứu trợ trong Nạn đói Gyeongsin']]
    },
    {
      id: 'sukjong', n: 'Túc Tông', realName: 'Yi Sun', hj: '肅宗', title: 'Con bạc của Sangpyeong Tongbo',
      era: 'Joseon', reign: '1674~1720', roleType: 'drifter_king', kingName: 'Túc Tông',
      cities: ['dongnae', 'hanyang'], disguiseJob: 'Người đổi tiền Sangpyeong Tongbo', trueJob: 'Sukjong, Vua thứ 19 của Joseon',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: 'Lưu thông Sangpyeong Tongbo', desc: 'Thu nhập mọi cửa hiệu và chợ +30%, biên lợi nhuận thương mại +20%' },
      synergy: [], unlockFr: 30,
      hint: 'Một đại thương nhân bàn về lưu thông tiền tệ và phòng thủ Ulleungdo ở các khu chợ Dongnae và Hanyang.',
      rumor: 'Một đại thương nhân đã xuất hiện ở chợ Dongnae, chỉ với một xâu tiền Sangpyeong Tongbo cũng làm xoay chuyển giá cả cả tám đạo.',
      quote: 'Tiền phải chảy thì nước mới sống, và cột mốc biên giới phải dựng thì lãnh thổ mới giữ được!',
      cutsceneLine: 'Với tiếng leng keng trong trẻo của đồng Sangpyeong Tongbo, vị vua thứ 19 vương quyền mạnh mẽ bước tới.',
      bio: 'Vị vua thứ 19 nắm vương quyền mạnh mẽ qua những lần đổi phe phái, lưu hành Sangpyeong Tongbo khắp cả nước, dựng bia biên giới Baekdusan và ủng hộ An Yong-bok bảo vệ Ulleungdo.',
      chron: [[1674, 'Lên ngôi vua thứ 19'], [1678, 'Lưu hành Sangpyeong Tongbo trên toàn quốc'], [1712, 'Dựng bia biên giới Baekdusan']]
    },
    {
      id: 'gyeongjong', n: 'Cảnh Tông', realName: 'Yi Yun', hj: '景宗', title: 'Vị Vua Thư pháp Hiền hòa',
      era: 'Joseon', reign: '1720~1724', roleType: 'drifter_king', kingName: 'Cảnh Tông',
      cities: ['hanyang'], disguiseJob: 'Thư pháp gia hiệu thuốc Hanyang', trueJob: 'Gyeongjong, Vua thứ 20 của Joseon',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: 'Đức trị Hiền hòa', desc: 'Giảm xung đột giữa các thuộc hạ, thu nhập xưởng văn hóa và thư pháp +25%' },
      synergy: [], unlockFr: 25,
      hint: 'Một học giả hiền hòa lặng lẽ viết thư pháp bên cạnh một hiệu thuốc Hanyang.',
      rumor: 'Một học giả ở lại hiệu thuốc Hanyang; thân thể yếu ớt nhưng nét chữ và nhân cách trong như ngọc.',
      quote: 'Thay vì lưỡi dao của tranh đấu phe phái, ta muốn xoa dịu lòng người bằng một thang thuốc ấm và thư pháp.',
      cutsceneLine: 'Với mùi mực nhẹ nhàng, vị vua thứ 20 giữ được sự hiền hòa giữa sóng gió chào ngươi.',
      bio: 'Vị vua thứ 20, con của Jang Hui-bin, giữ bản tính hiền hòa bất chấp sức khỏe yếu và cơn lốc của Cuộc Thanh trừng Sinim.',
      chron: [[1720, 'Lên ngôi vua thứ 20'], [1724, 'Qua đời']]
    },
    {
      id: 'yeongjo', n: 'Anh Tổ', realName: 'Yi Geum', hj: '英祖', title: 'Lão Vương của Tangpyeong và Gyunyeok',
      era: 'Joseon', reign: '1724~1776', roleType: 'drifter_king', kingName: 'Anh Tổ',
      cities: ['hanyang'], disguiseJob: 'Giám sát nạo vét Cheonggyecheon', trueJob: 'Yeongjo, Vua thứ 21 của Joseon',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: 'Chính sách Tangpyeong · Luật Gyunyeok', desc: 'Chi phí công trình dân dụng, xây đường và cống -35%, thu thuế ổn định và dân tâm cao hơn' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: 'Một ông lão tỉ mỉ đích thân khảo sát đường nước Cheonggyecheon ở Hanyang và thúc giục thợ thuyền.',
      rumor: 'Bên con suối Hanyang có một lão giám sát quát tháo rằng phải giảm một nửa thuế quân bố và khơi thông các đường nước.',
      quote: 'Ta trị vì 52 năm và nuôi dân no ấm... nhưng riêng với con ta là Seon, ta không thể làm cha.',
      cutsceneLine: 'Trên dòng kênh mới của Cheonggyecheon, Yeongjo, vị vua trung hưng trị vì lâu nhất của Joseon, đứng chống gậy.',
      bio: 'Vị vua thứ 21 trị vì 52 năm và dẫn dắt sự phục hưng của Joseon bằng chính sách Tangpyeong, Luật Gyunyeok và việc nạo vét Cheonggyecheon, nhưng để lại bi kịch của Thế tử Sado.',
      chron: [[1724, 'Lên ngôi vua thứ 21'], [1750, 'Ban hành Luật Gyunyeok'], [1760, 'Hoàn thành việc nạo vét Cheonggyecheon']]
    },
    {
      id: 'jeongjo', n: 'Chính Tổ', realName: 'Yi San', hj: '正祖', title: 'Vị Vua Cải cách · Kiến trúc sư của Hwaseong',
      era: 'Joseon', reign: '1776~1800', roleType: 'drifter_king', kingName: 'Chính Tổ',
      cities: ['suwon', 'hanyang'], disguiseJob: 'Thợ cả xây Hwaseong ở Suwon · học giả Gyujanggak', trueJob: 'Jeongjo, Vua thứ 22 của Joseon',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: 'Sinhae Tonggong · Xây dựng Hwaseong', desc: 'Chi phí xây dựng -25%, thu nhập thương mại +25%, độ chính xác và sức mạnh cung thủ +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: 'Một thợ cả oai nghiêm trải bản vẽ cần trục và kiểm tra dây cung ở công trường pháo đài Suwon.',
      rumor: 'Một thợ cả kỳ lạ đã xuất hiện ở Suwon, muốn xây pháo đài bằng cần trục và mở cửa thương mại tự do cho thương nhân.',
      quote: 'Ta là con của Thế tử Sado! Ta sẽ mở ra bình minh mới của Joseon bằng năng lực, không bằng xuất thân!',
      cutsceneLine: 'Trên những bức tường đồ sộ của Hwaseong Suwon vang lên giọng nói kiên quyết của vị vua cải cách Jeongjo.',
      bio: 'Vị vua thứ 22 dẫn dắt thời phục hưng cuối Joseon bằng việc lập Gyujanggak, ban hành Sinhae Tonggong, xây Hwaseong Suwon và lập Jangyongyeong. Tinh thông thương mại, chế tác và học thuật như nhau.',
      chron: [[1776, 'Lên ngôi vua thứ 22; lập Gyujanggak'], [1791, 'Ban hành Sinhae Tonggong'], [1796, 'Hoàn thành Hwaseong Suwon']]
    },
    {
      id: 'sunjo', n: 'Thuần Tổ', realName: 'Yi Gong', hj: '純祖', title: 'Vị Vua Giải phóng Nô tỳ Công',
      era: 'Joseon', reign: '1800~1834', roleType: 'drifter_king', kingName: 'Thuần Tổ',
      cities: ['jeongju', 'hanyang'], disguiseJob: 'Học giả biên niên sử cải cách', trueJob: 'Sunjo, Vua thứ 23 của Joseon',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: 'Giải phóng Nô tỳ Công', desc: 'Tăng trưởng dân số tự nhiên của thành +30%, thu nhập lao động cao hơn' },
      synergy: [], unlockFr: 25,
      hint: 'Một học giả trẻ ở Jeongju và Hanyang than thở về sự phân biệt đối xử với vùng tây bắc và sự cai trị của ngoại thích.',
      rumor: 'Ở chợ Jeongju có một học giả trẻ đốt sổ nô tỳ công và kêu gọi bình đẳng cho mọi người.',
      quote: 'Nỗi đau không phá nổi bức tường ngoại thích — lần này ta muốn giải quyết bằng sức mạnh của ngươi.',
      cutsceneLine: 'Bên kia đống tro của những cuốn sổ nô tỳ đang cháy, vị vua thứ 23 nhìn về một thời đại mới.',
      bio: 'Vị vua thứ 23 giải phóng 66.000 nô tỳ công nhưng chịu khổ dưới sự cai trị ngoại thích của dòng họ Kim Andong và cuộc nổi loạn của Hong Gyeong-rae.',
      chron: [[1800, 'Lên ngôi vua thứ 23'], [1801, 'Giải phóng Nô tỳ Công'], [1811, 'Cuộc nổi loạn của Hong Gyeong-rae']]
    },
    {
      id: 'heonjong', n: 'Hiến Tông', realName: 'Yi Hwan', hj: '憲宗', title: 'Vị Vua Yêu nghệ thuật của Nakseonjae',
      era: 'Joseon', reign: '1834~1849', roleType: 'drifter_king', kingName: 'Hiến Tông',
      cities: ['hanyang'], disguiseJob: 'Người sưu tầm sách Nakseonjae', trueJob: 'Heonjong, Vua thứ 24 của Joseon',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: 'Thư viện Nakseonjae', desc: 'Chi phí nghiên cứu sách, in ấn và văn hóa -30%' },
      synergy: [], unlockFr: 25,
      hint: 'Một học giả trẻ chỉn chu sưu tầm sách hiếm và tranh vẽ ở một hiệu sách Hanyang.',
      rumor: 'Một công tử trẻ có con mắt tinh tường, nhìn thoáng qua là thẩm định được sách cổ hiếm, thường ghé một hiệu sách Hanyang.',
      quote: 'Ngay cả dưới bóng ngoại thích cai trị, ta chưa bao giờ để tia lửa sách vở và nghệ thuật tắt đi.',
      cutsceneLine: 'Giữa mùi sách cổ ở Nakseonjae, vị vua thứ 24 trẻ tuổi yêu nghệ thuật mỉm cười.',
      bio: 'Vị vua thứ 24, lên ngôi năm tám tuổi, bộc lộ sự tinh thông sâu sắc về thư pháp, hội họa và học thuật bất chấp sự cai trị của ngoại thích.',
      chron: [[1834, 'Lên ngôi vua thứ 24 năm 8 tuổi'], [1847, 'Xây Nakseonjae ở Changdeokgung']]
    },
    {
      id: 'cheoljong', n: 'Triết Tông', realName: 'Yi Byeon', hj: '哲宗', title: 'Chàng Độc thân Ganghwa',
      era: 'Joseon', reign: '1849~1863', roleType: 'drifter_king', kingName: 'Triết Tông',
      cities: ['ganghwa'], disguiseJob: 'Tiều phu · nông dân Ganghwa', trueJob: 'Cheoljong, Vua thứ 25 của Joseon',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: 'Chiếc Cày của Chàng Độc thân Ganghwa', desc: 'Sản lượng nông nghiệp +30%, thưởng khi giải quyết hòa bình các cuộc nổi dậy của nông dân' },
      synergy: [], unlockFr: 25,
      hint: 'Một nông dân trẻ cày ruộng và đốn củi giản dị trên những cánh đồng đảo Ganghwa.',
      rumor: 'Ở Ganghwa có một chàng trai giỏi làm ruộng và mộc, tin đồn mang dòng máu hoàng tộc.',
      quote: 'Dù làm vua, mùi đất và mồ hôi của dân vẫn là điều khiến ta dễ chịu nhất. Hãy phục hồi nông nghiệp trước!',
      cutsceneLine: 'Với mùi đất trên những cánh đồng Ganghwa, người bạn của dân, Chàng Độc thân Ganghwa, vác cày lên vai.',
      bio: 'Vị vua thứ 25 làm ruộng ở Ganghwa cho đến khi lên ngôi năm mười chín tuổi, và thấu hiểu nỗi khổ của dân hơn bất kỳ ai.',
      chron: [[1849, 'Lên ngôi vua thứ 25'], [1862, 'Cuộc nổi dậy nông dân Imsul; lập Cục Chỉnh đốn Tam chính']]
    },
    {
      id: 'gojong', n: 'Cao Tông', realName: 'Yi Myeong-bok', hj: '高宗', title: 'Hoàng đế Gwangmu của Đế quốc Hàn',
      era: 'Joseon', reign: '1863~1907', roleType: 'drifter_king', kingName: 'Cao Tông',
      cities: ['hanyang'], disguiseJob: 'Nhà ngoại giao hiện đại hóa · nhà cải cách Gwangmu', trueJob: 'Gojong, Hoàng đế Đầu tiên của Đế quốc Hàn',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: 'Cải cách Gwangmu · Hiện đại hóa', desc: 'Chi phí xây dựng điện, đường sắt và cơ sở hiện đại -30%, đàm phán ngoại giao +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: 'Một nhà cải cách trung niên ở Hanyang xem xét xe điện, điện lực và các văn bản ngoại giao hiện đại.',
      rumor: 'Ở chợ Hanyang có một đại thần lập luận rằng nên đưa đèn điện và đường sắt phương Tây vào và xây dựng một đế quốc độc lập.',
      quote: 'Lần này ta sẽ không bị các cường quốc sai khiến; bằng chính đôi tay mình, ta sẽ xây dựng một đế quốc hiện đại đáng tự hào!',
      cutsceneLine: 'Với vạt áo long bào vàng của Đế quốc Hàn, Hoàng đế Gwangmu Gojong mở ra một thời đại mới.',
      bio: 'Vị vua thứ 26 và là hoàng đế đầu tiên, tuyên bố Đế quốc Hàn giữa sự xâm lấn của ngoại bang và nỗ lực giữ độc lập qua Cải cách Gwangmu, các cơ sở hiện đại và các mật sứ đến The Hague.',
      chron: [[1863, 'Lên ngôi vua thứ 26'], [1897, 'Tuyên bố Đế quốc Hàn; Cải cách Gwangmu'], [1907, 'Phái mật sứ đến The Hague; bị ép thoái vị']]
    },
    {
      id: 'sunjong', n: 'Thuần Tông', realName: 'Yi Cheok', hj: '純宗', title: 'Hoàng đế Cuối cùng của Đế quốc Hàn',
      era: 'Joseon', reign: '1907~1910', roleType: 'drifter_king', kingName: 'Thuần Tông',
      cities: ['hanyang'], disguiseJob: 'Sử quan cuối cùng của Changdeokgung', trueJob: 'Sunjong, Hoàng đế thứ 2 của Đế quốc Hàn',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: 'Ấn Ngăn Lịch sử Quay lại', desc: 'Dân tâm và ý chí độc lập +35% khi quốc gia khủng hoảng, thưởng giáo dục và văn hóa' },
      synergy: ['gojong'], unlockFr: 25,
      hint: 'Một nhân vật trầm lặng gần Changdeokgung ở Hanyang ghi chép để giữ gìn lịch sử Joseon.',
      rumor: 'Ở một hiệu sách Hanyang có một vị khách quý đỏ hoe mắt khi nói muốn thấy một lịch sử mới mà đất nước không bị mất.',
      quote: 'Nơi ta mở mắt lần nữa... xin hãy để đây là một Joseon mà chủ quyền không bao giờ bị cướp.',
      cutsceneLine: 'Ánh sáng của chiếc ngọc tỷ cuối cùng chạy ngược qua thời gian, chiếu sáng một Joseon mới sẽ không bị cướp mất.',
      bio: 'Hoàng đế cuối cùng của Đế quốc Hàn, người đã chịu nỗi đau mất nước, nay được hồi sinh tại ngã tư thời gian để làm chứng nhân cho một lịch sử mới.',
      chron: [[1907, 'Lên ngôi hoàng đế thứ 2 của Đế quốc Hàn'], [1910, 'Quốc nhục năm 1910']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: 'Kim Man-deok', realName: 'Kim Man-deok', hj: '金萬德', title: 'Đại thương nhân Cứu trợ của Jeju',
      era: 'Joseon', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: 'Kim Man-deok',
      cities: ['jeju', 'hanyang'], disguiseJob: 'Bà chủ quán trọ Jeju (nữ thương nhân)', trueJob: 'Đại thương nhân vĩ đại nhất Joseon',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: 'Thương nhân Cứu trợ Jeju', desc: 'Thu nhập thương mại và cửa hiệu +40%, dân tâm tăng vọt khi có nạn đói' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Một nữ đại thương nhân ở một bến cảng Jeju mở kho lương nuôi dân.',
      rumor: 'Danh tiếng của Kim Man-deok, nữ thương nhân Jeju đã tiêu hết gia tài cứu người đói, đã đến tận Hanyang.',
      quote: 'Của cải không phải để tích trữ; nó chỉ tỏa sáng khi cứu được người đói.',
      cutsceneLine: 'Bên kia gió biển Jeju, nữ đại thương nhân nắm giữ thương mại thiên hạ và cứu muôn dân mỉm cười.',
      bio: 'Nữ thương nhân Jeju, trong nạn đói lớn Jeju năm 1795, đã dốc hết gia tài mua gạo đất liền và cứu vô số người; được Jeongjo triệu kiến, bà du ngoạn Geumgangsan.',
      chron: [[1739, 'Chào đời'], [1795, 'Cứu đói ở Jeju'], [1796, 'Yết kiến Jeongjo và du ngoạn Geumgangsan'], [1812, 'Qua đời']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: 'Nongae', realName: 'Ju Non-gae', hj: '論介', title: 'Nghĩa nữ của Chokseongnu',
      era: 'Joseon', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: 'Nongae',
      cities: ['jinju'], disguiseJob: 'Kỹ nữ quan phủ Jinju', trueJob: 'Nongae, Nghĩa nữ của Jinju',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: 'Quyết tâm của Những Chiếc Nhẫn', desc: 'Sĩ khí chỉ huy địch -30% trước quân Nhật và kẻ xâm lược, phòng thủ phục kích' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: 'Một người phụ nữ kiên quyết đeo nhẫn ngọc trên cả mười ngón tay đứng bên sông Nam ở Chokseongnu của Jinju.',
      rumor: 'Ở Chokseongnu của Jinju có một người phụ nữ khí phách, trước tướng Nhật cũng không chớp mắt.',
      quote: 'Ta đã siết chặt những chiếc nhẫn trên hai tay. Ta sẽ bảo vệ Jinju dù phải cùng kẻ thù lao xuống dòng sông này.',
      cutsceneLine: 'Khi sương sông Nam và mười chiếc nhẫn ngọc lấp lánh, nghĩa nữ Jinju hạ quyết tâm.',
      bio: 'Nghĩa nữ Jinju, sau khi pháo đài Jinju thất thủ trong trận thứ hai của cuộc chiến Imjin, đã ôm một tướng địch tại Chokseongnu và nhảy xuống sông Nam.',
      chron: [[1574, 'Chào đời ở Jangsu'], [1593, 'Hy sinh vì nghĩa ở Chokseongnu, pháo đài Jinju']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: 'Nam Ja-hyeon', realName: 'Nam Ja-hyeon', hj: '南慈賢', title: 'Mẹ của Quân Độc lập · Nữ tướng Huyết thư',
      era: 'Cận đại', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: 'Nam Ja-hyeon',
      cities: ['shenyang', 'andong'], disguiseJob: 'Liên lạc viên quân độc lập ở Mãn Châu', trueJob: 'Nữ tướng của Tây Quân Chính thự',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: 'Nữ tướng Huyết thư', desc: 'Sức chiến đấu phương Bắc và quân độc lập +30%, gián điệp và thâm nhập +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: 'Một nữ anh thư cứng cỏi trong chiếc áo khoác đen tập hợp quân độc lập ở Andong và Thẩm Dương.',
      rumor: 'Nghe nói có một nữ tướng đi lại giữa Mãn Châu và Andong, cắt ngón tay viết huyết thư và xông vào hàng ngũ địch.',
      quote: 'Độc lập được viết bằng máu! Ta sẽ chặt ngón tay và hô vang cho thế giới bằng huyết thư nếu phải làm vậy!',
      cutsceneLine: 'Qua trận bão tuyết dữ dội của Mãn Châu, Nam Ja-hyeon, mẹ của quân độc lập, giương súng trường.',
      bio: 'Nữ chiến sĩ độc lập, sau khi mất chồng trong nghĩa binh Eulmi, lưu vong sang Mãn Châu, chiến đấu cùng Tây Quân Chính thự và gửi huyết thư đến phái đoàn Hội Quốc Liên.',
      chron: [[1872, 'Chào đời ở Andong'], [1919, 'Lưu vong sang Mãn Châu; gia nhập Tây Quân Chính thự'], [1932, 'Trao huyết thư cho phái đoàn Hội Quốc Liên'], [1933, 'Hy sinh vì nghĩa ở Cáp Nhĩ Tân']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: 'Yu Gwan-sun', realName: 'Yu Gwan-sun', hj: '柳寬順', title: 'Ngọn Lửa của Aunae',
      era: 'Cận đại', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: 'Yu Gwan-sun',
      cities: ['hanyang', 'cheongju'], disguiseJob: 'Nữ sinh Ewha Haktang', trueJob: 'Yu Gwan-sun, Ngọn Lửa của Phong trào 1 tháng 3',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: 'Đại Hàn Độc lập Vạn tuế', desc: 'Dân tâm và sĩ khí hồi phục +50%, chiêu mộ nghĩa binh và dân quân x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: 'Một cô gái khí phách mang cờ Taegukgi lan truyền ý chí độc lập ở các khu chợ Hanyang và Cheongju.',
      rumor: 'Ở các chợ Cheongju và Aunae đã xuất hiện một cô gái trẻ làm rung động trái tim hàng ngàn người.',
      quote: 'Dù móng tay bị nhổ, chân bị gãy, sao sánh được nỗi đau mất nước!',
      cutsceneLine: 'Giữa tiếng hô \'Vạn tuế\' vang khắp chợ Aunae, một ngọn lửa bất khuất bùng cháy.',
      bio: 'Anh hùng dân tộc, khi còn là nữ sinh Ewha Haktang, đã tham gia Phong trào 1 tháng 3, dẫn đầu cuộc biểu tình Vạn tuế ở chợ Aunae tại quê nhà Cheonan, và qua đời trong nhà tù Seodaemun.',
      chron: [[1902, 'Chào đời ở Cheonan'], [1916, 'Vào Ewha Haktang'], [1919, 'Dẫn đầu cuộc biểu tình Vạn tuế ở chợ Aunae ngày 1 tháng 4'], [1920, 'Qua đời trong nhà tù Seodaemun']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: 'Kwon Ki-ok', realName: 'Kwon Ki-ok', hj: '權基玉', title: 'Nữ phi công đầu tiên của Hàn Quốc',
      era: 'Cận đại', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: 'Kwon Ki-ok',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: 'Nữ chiến sĩ độc lập trẻ · phi công', trueJob: 'Kwon Ki-ok, Chiến sĩ Độc lập trên Bầu trời',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: 'Quân Độc lập trên Bầu trời', desc: 'Không quân và hỏa lực tầm xa +35%, tầm nhìn trinh sát x2' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: 'Một người phụ nữ khí phách vẽ bản thiết kế máy bay trong khi ngắm bầu trời Pyongyang và Hanyang.',
      rumor: 'Ở Pyongyang có một nữ phi công táo bạo hô rằng cô sẽ tự lái máy bay và tấn công kẻ thù từ trên trời.',
      quote: 'Nhìn xuống quê hương từ trên trời, ta nhất định sẽ giương đôi cánh độc lập!',
      cutsceneLine: 'Với tiếng gầm của cánh quạt và chiếc khăn trắng bay phấp phới, nữ phi công đầu tiên của Hàn Quốc xé toạc bầu trời.',
      bio: 'Sau khi tham gia Phong trào 1 tháng 3 ở Pyongyang, cô tốt nghiệp Trường Hàng không Quân sự Vân Nam ở Trung Quốc, trở thành nữ phi công đầu tiên của Hàn Quốc và cống hiến cho độc lập cũng như việc xây dựng không quân.',
      chron: [[1901, 'Chào đời ở Pyongyang'], [1919, 'Tham gia Phong trào Vạn tuế Pyongyang'], [1925, 'Tốt nghiệp Trường Hàng không Quân sự Vân Nam, Trung Quốc'], [1988, 'Qua đời']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: 'Ahn Jung-geun', realName: 'Ahn Jung-geun', hj: '安重根', title: 'Nghĩa cử Cáp Nhĩ Tân',
      era: 'Cận đại', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: 'Ahn Jung-geun',
      cities: ['haeju', 'haesamwi'], disguiseJob: 'Thợ săn trẻ ở Haeju', trueJob: 'Ahn Jung-geun, Trung tướng Nghĩa quân Hàn Quốc',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'Tiếng Súng Cáp Nhĩ Tân', desc: 'Độ chính xác bắn tỉa và tầm xa +40%, tỷ lệ thắng đấu tay đôi với tướng địch +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Một thợ săn trẻ vác súng săn trên vai, ấp ủ ý chí nghĩa quân, đang ở chợ Haeju.',
      rumor: 'Nghe nói ở Haeju có một chàng trai nổi tiếng bắn không bao giờ trượt. Anh trằn trọc không ngủ vì lo cho đất nước.',
      quote: 'Khi tiếng hô độc lập Hàn Quốc thấu tới trời, ta nhất định sẽ nhảy múa và hô \'Vạn tuế\'.',
      cutsceneLine: 'Giữa tiếng còi ga Cáp Nhĩ Tân, một đầu ngón tay không hề run rẩy bóp cò của lịch sử.',
      bio: 'Thủ lĩnh nghĩa quân từ Haeju, tỉnh Hwanghae. Ông chỉ huy Nghĩa quân Hàn Quốc ở Primorye, bắn Ito Hirobumi tại ga Cáp Nhĩ Tân năm 1909, và chết trong nhà tù Lữ Thuận, nơi ông viết \'Đông Dương Bình Hòa Luận\'.',
      chron: [[1879, 'Chào đời ở Haeju'], [1907, 'Lưu vong sang Primorye; hoạt động nghĩa quân'], [1909, 'Nghĩa cử ở Cáp Nhĩ Tân'], [1910, 'Qua đời trong nhà tù Lữ Thuận']]
    },
    {
      id: 'kimgu', n: 'Kim Gu', realName: 'Kim Gu', hj: '金九', title: 'Baekbeom · Chủ tịch Chính phủ Lâm thời',
      era: 'Cận đại', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: 'Kim Gu',
      cities: ['haeju', 'hanyang'], disguiseJob: 'Thủ lĩnh khu Donghak ở Haeju', trueJob: 'Kim Gu, Chủ tịch Chính phủ Lâm thời Hàn Quốc',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'Điều Ước của Tôi', desc: 'Không mất lòng trung thành thuộc hạ, hiệu quả hội kín và gián điệp +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: 'Một chàng trai nổi tiếng là thủ lĩnh khu Donghak đang tập hợp những người đàn ông khỏe mạnh ở Haeju.',
      rumor: 'Nghe nói thủ lĩnh khu Palbong ở Haeju chỉ mới mười chín tuổi mà chỉ huy hàng trăm người. Khí phách như hổ.',
      quote: 'Điều ước đầu tiên của tôi là độc lập, điều ước thứ hai là độc lập, và điều ước thứ ba là độc lập hoàn toàn cho dân tộc chúng ta.',
      cutsceneLine: 'Cờ Donghak dựng lên trên sườn đồi Haeju, và hành trình dài của Baekbeom bắt đầu.',
      bio: 'Sinh ra ở Haeju, tỉnh Hwanghae. Sau khi làm thủ lĩnh khu Donghak, ông cống hiến cho độc lập, trở thành Chủ tịch Chính phủ Lâm thời Hàn Quốc, và tổ chức Hàn Quốc Ái quốc Đoàn, nơi dẫn dắt các nghĩa cử của Yi Bong-chang và Yun Bong-gil.',
      chron: [[1876, 'Chào đời ở Haeju'], [1894, 'Tham gia Cách mạng Nông dân Donghak (thủ lĩnh khu Palbong)'], [1919, 'Gia nhập Chính phủ Lâm thời ở Thượng Hải'], [1931, 'Tổ chức Hàn Quốc Ái quốc Đoàn'], [1940, 'Chủ tịch Chính phủ Lâm thời']]
    },
    {
      id: 'yunbonggil', n: 'Yun Bong-gil', realName: 'Yun Bong-gil', hj: '尹奉吉', title: 'Maeheon · Nghĩa cử Hồng Khẩu',
      era: 'Cận đại', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: 'Yun Bong-gil',
      cities: ['hongju', 'hanyang'], disguiseJob: 'Thầy giáo lớp học đêm ở Hongju', trueJob: 'Yun Bong-gil của Hàn Quốc Ái quốc Đoàn',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: 'Bom Hộp Cơm', desc: 'Sát thương phục kích và chất nổ +50%, dân tâm thị trấn +20 nhờ khai sáng nông thôn' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: 'Một chàng trai trẻ dạy nông dân đọc chữ mỗi đêm ở Hongju.',
      rumor: 'Ở Hongju có một chàng trai mở lớp học đêm dạy nông dân đọc chữ. Nghe nói đôi mắt anh không phải mắt thường.',
      quote: 'Khi một người đàn ông rời nhà, anh ta không trở về còn sống.',
      cutsceneLine: 'Trong công viên ngập nắng xuân, bước chân của chàng trai mang bình nước đã thay đổi lịch sử.',
      bio: 'Sinh ra ở Yesan, tỉnh Chungcheong. Ông mở lớp học đêm và phong trào khai sáng nông dân ở quê nhà, rồi sang Thượng Hải, gia nhập Hàn Quốc Ái quốc Đoàn, và hy sinh vì nghĩa sau vụ ở công viên Hồng Khẩu năm 1932.',
      chron: [[1908, 'Sinh ra ở Yesan'], [1926, 'Mở lớp học đêm; khai sáng nông thôn'], [1931, 'Gia nhập Hàn Quốc Ái quốc Đoàn'], [1932, 'Nghĩa cử ở công viên Hồng Khẩu; hy sinh vì nghĩa']]
    },
    {
      id: 'hongbeomdo', n: 'Hong Beom-do', realName: 'Hong Beom-do', hj: '洪範圖', title: 'Hong Beom-do Phi thiên · Tướng quân Bongodong',
      era: 'Cận đại', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: 'Hong Beom-do',
      cities: ['hoeryong', 'ganggye'], disguiseJob: 'Thợ săn núi Gapsan', trueJob: 'Hong Beom-do, Tổng tư lệnh Quân Độc lập Hàn Quốc',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: 'Bongodong · Cheongsanri', desc: 'Sức chiến đấu trên núi và phục kích +40%, chiêu mộ thợ săn (xạ thủ) x2' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: 'Một đội trưởng thợ săn núi, nghe nói bắt được cả hổ, đang tập hợp thợ săn ở vùng núi phía bắc.',
      rumor: 'Ở những ngọn đồi Gapsan và Samsu có một đội trưởng thợ săn nghe nói đi một bước là rút ngắn khoảng cách. Người Nhật nghe tên đã run sợ.',
      quote: 'Núi non đứng về phía chúng ta. Trong mỗi thung lũng, những thợ săn đang chờ.',
      cutsceneLine: 'Tiếng súng vang khắp thung lũng Bongodong, và cuộc phục kích của các thợ săn nuốt chửng kẻ thù.',
      bio: 'Thợ săn núi từ Pyongyang. Ông lập nghĩa quân thợ săn ở Gapsan và Samsu và, với tư cách Tổng tư lệnh Quân Độc lập Hàn Quốc, đã đập tan quân Nhật tại Bongodong năm 1920 và chiến đấu ở Cheongsanri.',
      chron: [[1868, 'Chào đời ở Pyongyang'], [1907, 'Nghĩa quân thợ săn Gapsan và Samsu'], [1920, 'Đại thắng ở Bongodong · Trận Cheongsanri'], [1943, 'Qua đời ở Kazakhstan']]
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
    { id: 'syn_3gen', n: 'Hòa giải Ba Thế hệ', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: 'Dân tâm tăng ở mọi lĩnh vực + hành chính và văn hóa +20%' },
    { id: 'syn_dad_son', n: 'Huyết Thiết và Thánh Quân', members: ['taejong', 'sejong'], need: 2, desc: 'Tốc độ nghiên cứu +20%, an ninh và thuế +20%' },
    { id: 'syn_gyeyu', n: 'Chuộc lỗi Gyeyu', members: ['danjong', 'sejo'], need: 2, desc: 'Lòng trung thành của cả hai nhân vật luôn giữ ở mức 100' },
    { id: 'syn_hwangsan', n: 'Vượt qua Hwangsanbeol', members: ['gyebaek', 'kimyusin'], need: 2, desc: 'Tấn công và phòng thủ chiến trận +15%' },
    { id: 'syn_north4', n: 'Tứ Thiên Vương Phương Bắc', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: 'Sức chiến đấu phương Bắc và Mãn Châu +30%' },
    { id: 'syn_joseon4', n: 'Những Danh tướng Bất bại của Joseon', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: 'Phòng thủ thành và sức chiến đấu hải quân +25%, nhiều tân binh nghĩa quân hơn' },
    { id: 'syn_modern3', n: 'Hiện đại hóa Sớm 100 Năm', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: 'Thời gian nghiên cứu kỹ thuật hiện đại -25%' },
    { id: 'syn_songak', n: 'Giấc mơ Taebong và Goryeo', members: ['gungye', 'gongmin'], need: 2, desc: 'Hiệu quả thương mại và gián điệp +30%' },
    { id: 'syn_heroines', n: 'Những Nữ Anh thư Cứu nước', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: 'Dân tâm +25 ở mọi lĩnh vực, chiêu mộ thương mại và nghĩa binh +20%' },
    { id: 'syn_indep', n: 'Ngôi sao Độc lập Hàn Quốc', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: 'Chiêu mộ nghĩa binh x2, sĩ khí chiến trận +25%, gián điệp +30%' }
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
        id: 'allstar', n: 'Biên niên sử các Vua Joseon', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: 'từ Lượt 4 · Chọn một trong 27 vị vua Joseon, quay về năm họ lên ngôi và cai trị đất nước với tư cách vị vua đó.'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: 'Biên niên sử các Cứu tinh', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: 'từ Lượt 5 · Năm 1894. Mọi anh hùng Hàn Quốc, từ Yi Sun-sin đến Yu Gwan-sun, cùng thức tỉnh. Hãy tìm họ và bảo vệ đất nước!'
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
      {"idx": 1, "label": "Giáp lamellar Goguryeo · mũ cắm lông", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "Đại vương trẻ · mũ có cánh", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "Bắc chinh trên tuyết · giáp lông thú", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "Thủy mặc · vương miện lông vũ", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "Hoàng đế trên triều · long bào", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "Kẻ chinh phục gầm thét", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "Cải trang · thợ săn phương Bắc", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "Giáp đăng quang chính diện", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "Bá chủ chiến trường", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "Vua Cung thủ lúc hoàng hôn", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: 'Chân dung chính', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['Áo đỏ quan chức', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['Y phục học giả', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['Giáp tướng quân', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['Giáp đinh tán của võ quan', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['Áo tăng', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['Jeogori và baji dân thường', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['Y phục cung thủ', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['Hanbok quý bà', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', 'Jeogori vàng · váy đỏ tươi'], ['#c8e6c9', '#ad1457', 'Jeogori xanh lá nhạt · váy tím'], ['#ffffff', '#1a3a6e', 'Jeogori trắng · váy xanh navy'],
    ['#f8bbd0', '#5d4037', 'Jeogori hồng · váy màu hạt dẻ'], ['#bbdefb', '#c2185b', 'Jeogori xanh da trời · váy hồng đậm'], ['#ffe0b2', '#2e7d32', 'Jeogori màu mơ · váy xanh lá']];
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
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} · màu ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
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
    gwanggaeto: 'Giọng trầm sâu, uy nghiêm; giọng ra lệnh của vị đại vương khí phách', eulji: 'Điềm tĩnh, thong thả, giọng chiến lược gia đĩnh đạc', gyebaek: 'Chiến binh trang nghiêm, kiên quyết; ngữ điệu trầm, vững',
    gungye: 'Nửa đầu là điên cuồng sắc bén và gào thét, nửa sau là nụ cười thì thầm, rợn người', cheok: 'Vị tướng dữ dội, sảng khoái, thô ráp; quyết đoán mạnh mẽ', taejong: 'Vị vua huyết thiết lạnh lùng, đầy trọng lượng; sức hút kiềm chế',
    sejong: 'Giọng ấm áp, nhân từ nhưng cứng rắn của một thánh quân', danjong: 'Giọng thiếu niên trong trẻo, mong manh; quyết tâm nở rộ sau nỗi buồn',
    jeongjo: 'Vị vua cải cách trẻ đến trung niên, trong trẻo, dứt khoát; những lời tuyên bố mạnh mẽ', yisunsin: 'Uy nghiêm kiềm chế, không lay chuyển; giọng trầm sâu, đáng tin cậy'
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
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === 'Cận đại' ? 'f_modern' : 'f_common')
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
      const label = mode === 'start' ? 'Sự Tái sinh của Một Nhân vật Lịch sử' : mode === 'awaken' ? 'Thân phận Thật Thức tỉnh' : 'Cuộc Gặp với Anh hùng của Thời gian';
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
              <div class="th-perk">★ Đặc quyền riêng: <b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">Tiếp tục ▶</button>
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
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [Vua]' : ''} — ${h.title} · Võ${h.st.str}/Trí${h.st.int}/Mưu${h.st.tac}/Thương${h.st.biz}/Chế${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ Chơi trực tiếp với tư cách nhân vật lịch sử</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? 'đã mở khóa' : `${UNLOCK_RUN}+ lượt`}</div>
            <label style="margin-bottom:6px">Chọn nhân vật có thể chơi
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">Người du hành thời gian hiện đại · nhân vật mặc định</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>46 anh hùng trôi dạt thời gian cũng xuất hiện ở các thời đại thường · gồm tin đồn ở chợ và các cuộc gặp bắt buộc</span>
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
      + (o ? `<div class="th-outfit">Trang phục thường 3D: ${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) · Trang phục chiến đấu: ${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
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
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}+ lượt)`, '') + ` (đang khóa — ${UNLOCK_RUN}+ lượt)`; }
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
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}+ lượt để mở khóa`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '+ lượt</b></div>');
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
            L.push({ id, n: hp.n, job: hp.job, place: 'Chợ · Mối duyên xuyên thời gian', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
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
            job: isReigning ? `${h.trueJob} (đang trị vì)` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? 'Gyeongbokgung (chính điện)' : 'Chợ · Mối duyên xuyên thời gian',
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
    if (G.news) G.news.push(`!${r.realN || r.n}: lòng người đã được chinh phục; giờ bạn có thể nhận họ làm thuộc hạ qua 'Chiêu mộ Nhân tài'.`);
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
  const kingRefusal = h => `${h.n}: "Ta từng là vua cai trị một nước. Giờ ta không thể làm thần tử của ai. ...Nhưng nếu ý chí ngươi không đổi, hãy hỏi ta lần nữa vào một ngày khác."`;
  const kingAccept = h => `${h.n}: "Ta đã từ chối hai tháng, vậy mà ý chí ngươi không lay chuyển. Được thôi — ta đặt vương miện xuống và sẽ góp sức cho con đường của ngươi."`;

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
          const c2 = await ask(`${h.n}(${h.title}) — bạn đã tìm họ lần nữa.`,
            [left ? `Hỏi họ lần nữa có làm thuộc hạ của bạn không (${left} tháng (nữa) từ chối)` : 'Hỏi họ lần nữa có làm thuộc hạ của bạn không', 'Từ bỏ'],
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
            `${h.n}: "${h.quote}"\nSau khi để lộ thân phận thật, ${h.n}(${h.title}) hỏi bạn định làm gì.`,
            [KING_IDS.has(h.id) ? `Đề nghị họ làm thuộc hạ của bạn (các vị vua từ chối hơn ${KING_REFUSE_MONTHS} tháng)` : 'Mời họ cùng làm nên đại sự (mở khóa chiêu mộ thuộc hạ)', 'Nhận họ làm thầy và xin chỉ dạy (chỉ số +3 · danh tiếng +15)'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}: "Được rồi! Hãy tìm ta lần nữa ở quán rượu hoặc qua Chiêu mộ Nhân tài. Ta sẽ góp sức cho ngươi."`, { n: h.n, seed: r.seed, sex: h.sex });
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
            return [`[Tin đồn Chợ] ${pickH.rumor}`, 'hero_rumor'];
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
        `Một người bán rong hớt hải chạy từ chợ đến và nắm lấy tay áo bạn.\n"Thưa ngài, khoan đã! Ngay lúc này ở thị trấn ${curCity.name} này, một người phi thường đã xuất hiện!\n『${hereUnfound.rumor}』\nNgài có muốn tự mình đi gặp họ không?"`,
        [`Đi tìm họ ngay bây giờ (${hereUnfound.disguiseJob} lần gặp)`, 'Tôi sẽ tìm họ sau trong số dân thành'],
        { n: 'Người bán rong ở chợ', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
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
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>Xuất hiện tại: ${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? 'Đã thức tỉnh' : 'Đã phát hiện'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? 'Vua · Đặc biệt' : 'Vua'} · không thể làm thuộc hạ</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>Võ${h.st.str} Trí${h.st.int} Mưu${h.st.tac} Sức hút${h.st.cha} Thương${h.st.biz} Chế${h.st.cra}</small><small><b>Đặc quyền:</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>Xem tiểu sử · biên niên</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}: ${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`Danh bạ Tiểu sử Nhân vật (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', 'Tất cả'], ['king', 'Các Vua Joseon'], ['hero', 'Hoàng tử · Tướng quân'], ['ancient', 'Tam Quốc · Goryeo'], ['heroine', 'Nữ Anh thư']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← Thông tin nhân vật</button>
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
          btn.textContent = `★ Danh bạ Tiểu sử (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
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