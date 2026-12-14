/* ==== kingquest1201.js (설계2 12/01): 조선국왕전 — 국왕마다 겪을 「운명 과제」
   - 4회차 조선국왕전(G.era==='allstar')에서 왕으로 시작하면, 그 왕이 역사에서 겪은 큰 사건(선조 임진왜란·인조 병자호란·고종 을미사변 …)이
     기한(해·달)과 함께 「어명 과제」로 주어진다. 기한이 되면 조건(군사·성벽·민심·재정·기술·가신·한양 지키기)을 본다.
   - 넘기면: 그 사건 영상을 바랜 회상빛으로 + 6번(노인) 더빙 「어쩐지… 내가 겪어야 할 운명을 피해 간 것 같다」 (video/kq/<id>.mp4) + 상.
   - 못 넘기면: 역사대로 그 운명을 겪는다(폐위·병·피란·굴욕 등 벌).
   - 데이터는 _s2tmp/kq/kq_data.json → mk_kq_js.py 가 이 파일을 만든다. */
(function () {
'use strict';
const KQ = [{"id": "taejo_1398", "k": "taejo", "y": 1398, "m": 8, "clip": "gen_revolt", "t": "왕자의 난을 막아라", "d": "1398년 8월, 다섯째 아들 방원이 군사를 일으켜 세자 방석과 정도전을 죽인다. 그 전에 왕실의 군권을 다잡고 민심을 얻어라.", "g": [{"s": "sold", "v": 1.4}, {"s": "mind", "v": 60}], "pen": "depose", "ng": "방원의 군사가 궁궐을 에워쌌다. 상왕으로 물러나 함흥으로 떠난다…", "ok": "피로 물든 왕자의 난의 밤은 오지 않았다. 어쩐지… 내가 겪어야 할 운명을 피해 간 것만 같다. 함흥으로 쫓겨 가던 늙은 왕의 뒷모습이, 이제는 남의 이야기처럼 아득하다."}, {"id": "jeongjong_1400", "k": "jeongjong", "y": 1400, "m": 1, "clip": "gen_revolt", "t": "2차 왕자의 난", "d": "1400년 정월, 방간과 방원이 개경 거리에서 맞붙는다. 형제의 싸움이 나라를 흔들지 않도록 군과 민심을 단단히 하라.", "g": [{"s": "sold", "v": 1.3}, {"s": "mind", "v": 58}], "pen": "depose", "ng": "개경 한복판에서 형제의 칼이 맞부딪쳤다. 결국 보위를 동생에게 넘긴다…", "ok": "개경 거리에 숙청의 바람은 불지 않았다. 어쩐지… 허수아비 임금으로 물러날 운명을 비켜 간 것 같다."}, {"id": "taejong_1418", "k": "taejong", "y": 1418, "m": 6, "clip": "gen_king", "t": "외척과 공신을 다스려라", "d": "왕권을 굳히려 처남들과 공신을 숙청한 태종. 숙청을 덜 하고도 왕권을 세울 수 있는지 보여 주라: 민심과 명성을 높여라.", "g": [{"s": "mind", "v": 62}, {"s": "fame", "v": 300}], "pen": "mind", "ng": "결국 칼로 왕권을 세웠다. 백성들은 임금을 두려워할 뿐 따르지는 않는다.", "ok": "처남들을 내쳐야 했던 날의 꿈을, 더는 꾸지 않는다. 어쩐지… 숙청으로 왕권을 세워야 했던 운명을 피해 간 것 같다."}, {"id": "sejong_4gun", "k": "sejong", "y": 1443, "m": 1, "clip": "4gun", "t": "4군 6진을 개척하라", "d": "압록강·두만강 너머 여진을 몰아내고 북방 경계를 세운다. 북쪽 고을의 성벽과 군사를 키워라.", "g": [{"s": "wall", "c": ["uiju", "ganggye", "hoeryong", "gyeongseong"], "v": 15}, {"s": "sold", "v": 1.3}], "pen": "north", "ng": "여진의 노략질이 그치지 않는다. 북방 고을 백성들이 남쪽으로 흩어진다.", "ok": "두만강 물소리가 우리 강토의 노래가 되었다. 어쩐지… 북방을 내주어야 했던 운명을 피해 간 것 같다."}, {"id": "sejong_1446", "k": "sejong", "y": 1446, "m": 9, "clip": "hangeul", "t": "훈민정음을 반포하라", "d": "1446년 9월, 백성을 위한 새 글자를 세상에 내놓는다. 그때까지 연구를 쌓고 서원과 학문을 일으켜라.", "g": [{"s": "tech", "v": 4}, {"s": "edu", "v": 8}], "pen": "mind", "ng": "새 글자는 반포되었지만, 사대부의 반대에 묻혀 백성에게 닿지 못했다.", "ok": "글을 몰라 억울함을 하소연하지 못하던 백성들이, 이제는 스스로 편지를 쓴다. 어쩐지… 이 글자가 언문이라 천대받던 운명마저 비켜 간 것 같다."}, {"id": "munjong_1452", "k": "munjong", "y": 1452, "m": 5, "clip": "gen_death", "t": "병을 이겨내라", "d": "문종은 즉위 2년 만인 1452년 5월 등창으로 세상을 떠났다. 몸을 돌보고(체력) 의술을 일으켜 어린 세자를 지켜라.", "g": [{"s": "sta", "v": 70}, {"s": "bld", "b": "medicine", "v": 1}], "pen": "death", "ng": "등창이 깊어졌다. 어린 세자를 두고 눈을 감는다…", "ok": "서른아홉의 겨울을 넘겼다. 어쩐지… 어린 아들을 홀로 남겨 두고 떠날 운명을 피해 간 것 같다. 아들의 웃음소리가 오늘따라 크게 들린다."}, {"id": "danjong_1453", "k": "danjong", "y": 1453, "m": 10, "clip": "gyeyu", "t": "계유정난을 막아라", "d": "1453년 10월, 숙부 수양대군이 김종서를 철퇴로 치고 조정을 장악한다. 그 전에 충신을 모으고 군을 장악하라.", "g": [{"s": "sold", "v": 1.6}, {"s": "ret", "v": 2}], "pen": "depose", "ng": "숙부의 군사가 궐문을 지나 들어온다. 어린 임금은 영월로 유배된다…", "ok": "계유년 가을밤, 철퇴 소리는 들리지 않았다. 어쩐지… 영월 청령포에서 홀로 울던 운명을 피해 간 것 같다."}, {"id": "sejo_1467", "k": "sejo", "y": 1467, "m": 5, "clip": "isiae", "t": "이시애의 난을 막아라", "d": "1467년 함길도에서 이시애가 난을 일으킨다. 북방의 민심을 달래고 군을 준비하라.", "g": [{"s": "mind", "v": 58}, {"s": "wall", "c": ["hamheung", "gyeongseong"], "v": 10}], "pen": "north", "ng": "함길도가 불길에 휩싸였다. 진압에 석 달이 걸렸다.", "ok": "함길도의 봉화는 끝내 오르지 않았다. 어쩐지… 북방을 피로 다스려야 했던 운명을 비켜 간 것 같다."}, {"id": "yejong_1469", "k": "yejong", "y": 1469, "m": 11, "clip": "gen_death", "t": "짧은 재위를 넘어서라", "d": "예종은 즉위 14개월 만인 1469년 11월 갑자기 세상을 떠났다. 몸을 돌보고 의술을 키워라.", "g": [{"s": "sta", "v": 70}, {"s": "bld", "b": "medicine", "v": 1}], "pen": "death", "ng": "갑작스러운 병이 덮쳤다. 열넷 달의 재위가 끝난다…", "ok": "스무 살의 겨울을 넘겼다. 어쩐지… 이름만 남기고 사라질 운명을 피해 간 것 같다."}, {"id": "seongjong_1485", "k": "seongjong", "y": 1485, "m": 1, "clip": "daejeon", "t": "경국대전을 완성하라", "d": "나라를 다스릴 큰 법전을 완성해 반포한다. 학문과 민심을 함께 키워라.", "g": [{"s": "edu", "v": 10}, {"s": "mind", "v": 62}], "pen": "mind", "ng": "법전은 나왔지만 고을마다 제멋대로다.", "ok": "법이 바로 서니 백성이 편안하다. 어쩐지… 폐비 윤씨의 그림자가 아들의 칼날이 되던 운명도 흐려진 것 같다."}, {"id": "yeonsan_1498", "k": "yeonsan", "y": 1498, "m": 7, "t": "무오사화의 피바람을 막아라", "d": "1498년 7월, 사초 문제로 김종직 문하 사림이 큰 화를 입는 무오사화가 터진다. 학문을 장려하고 명성을 쌓아 조정의 갈등을 다스리라.", "g": [{"s": "edu", "v": 8}, {"s": "fame", "v": 350}], "pen": "mind", "ng": "사초 한 줄이 조정에 피바람을 불러 사림의 선비들이 줄줄이 유배길에 올랐다…", "ok": "선비들의 직언을 너그러이 받아들이니 조정에 화기가 돈다. 어쩐지… 피 묻은 옥사로 이름을 더럽힐 운명을 피해 간 것 같다.", "ev": "muo", "clip": "muo"}, {"id": "yeonsan_1504", "k": "yeonsan", "y": 1504, "m": 3, "clip": "gapja", "t": "갑자사화를 일으키지 말라", "d": "어머니 폐비 윤씨의 죽음을 알게 된 연산군은 1504년 큰 옥사를 일으킨다. 민심과 명성을 지켜 폭군의 길을 피하라.", "g": [{"s": "mind", "v": 60}, {"s": "fame", "v": 400}], "pen": "mind", "ng": "분노가 이성을 삼켰다. 조정에 숙청의 바람이 분다…", "ok": "어머니의 피 묻은 적삼을 보고도, 칼을 들지 않았다. 어쩐지… 폭군이라 불릴 운명을 피해 간 것 같다."}, {"id": "yeonsan_1506", "k": "yeonsan", "y": 1506, "m": 9, "clip": "jungjong", "t": "중종반정을 막아라", "d": "1506년 9월, 박원종·성희안이 군사를 일으켜 왕을 폐위하고 강화 교동으로 내쫓는다. 그 전에 군과 민심을 되찾아라.", "g": [{"s": "sold", "v": 1.5}, {"s": "mind", "v": 62}], "pen": "depose", "ng": "반정군이 궁궐을 메웠다. 연산군은 교동으로 쫓겨난다…", "ok": "반정의 횃불은 끝내 오르지 않았다. 어쩐지… 교동 섬에서 홀로 죽어 가던 운명을 피해 간 것 같다."}, {"id": "jungjong_1510", "k": "jungjong", "y": 1510, "m": 4, "clip": "sampo", "t": "삼포왜란을 대비하라", "d": "1510년 4월, 부산포·제포·염포의 왜인들이 난을 일으킨다. 남해안 고을의 성벽과 군사를 키워라.", "g": [{"s": "wall", "c": ["dongnae", "gyeongju", "jinju"], "v": 15}, {"s": "sold", "v": 1.3}], "pen": "south", "ng": "삼포의 왜인들이 성을 불태웠다.", "ok": "남해의 포구는 고요하다. 어쩐지… 삼포가 불타던 운명을 피해 간 것 같다."}, {"id": "jungjong_1519", "k": "jungjong", "y": 1519, "m": 11, "clip": "gimyo", "t": "기묘사화에서 조광조를 지켜라", "d": "1519년 11월 훈구파가 '주초위왕' 소동으로 조광조와 사림을 몰아낸다. 그 전에 명성과 학문을 키워 개혁을 지켜라.", "g": [{"s": "fame", "v": 400}, {"s": "edu", "v": 8}], "pen": "mind", "ng": "나뭇잎의 글자 하나에 개혁이 무너졌다.", "ok": "조광조는 사약 대신 다시 붓을 들었다. 어쩐지… 개혁을 스스로 꺾어야 했던 운명을 피해 간 것 같다."}, {"id": "injong_1545", "k": "injong", "y": 1545, "m": 7, "clip": "gen_death", "t": "여덟 달의 재위를 넘어서라", "d": "인종은 즉위 여덟 달 만에 세상을 떠났다. 몸을 돌보고 의술을 일으켜라.", "g": [{"s": "sta", "v": 70}, {"s": "bld", "b": "medicine", "v": 1}], "pen": "death", "ng": "병이 깊어 여덟 달 만에 눈을 감는다…", "ok": "여름이 지나고 가을이 왔다. 어쩐지… 가장 짧은 임금이 될 운명을 피해 간 것 같다."}, {"id": "myeongjong_1555", "k": "myeongjong", "y": 1555, "m": 5, "clip": "eulmyo", "t": "을묘왜변을 막아라", "d": "1555년 5월 왜구가 전라도 해안을 휩쓴다. 남해안 고을의 성벽과 군사를 키워라.", "g": [{"s": "wall", "c": ["naju", "suncheon", "jeonju"], "v": 12}, {"s": "sold", "v": 1.3}], "pen": "south", "ng": "왜구가 영암까지 짓밟았다.", "ok": "전라도 바닷가에 왜선은 닿지 못했다. 어쩐지… 수렴청정 뒤에 숨은 허수아비 임금의 운명도 함께 벗어난 것 같다."}, {"id": "myeongjong_1559", "k": "myeongjong", "y": 1559, "m": 3, "t": "임꺽정의 난을 잠재우라", "d": "1559년 3월, 탐관오리의 횡포에 맞선 임꺽정의 도적 떼가 황해도 해주 일대를 뒤흔든다. 황해도 고을의 성벽을 다지고 민심을 어루만져 난을 막으라.", "g": [{"s": "wall", "c": ["haeju", "hwangju"], "v": 12}, {"s": "mind", "v": 60}], "pen": "west", "ng": "구월산에서 쏟아져 나온 도적 떼가 해주와 황주의 관아를 불태웠다…", "ok": "해주와 황주의 성곽은 굳건하고 백성들의 곡간에도 온기가 찼다. 어쩐지… 도적 떼에 시달리며 백성을 잃을 운명을 피해 간 것 같다.", "ev": "imkk", "clip": "imkk"}, {"id": "seonjo_1592", "k": "seonjo", "y": 1592, "m": 4, "clip": "imjin_h", "t": "임진왜란을 대비하라", "d": "1592년 4월 13일, 왜군 20만이 부산포에 상륙해 스무 날 만에 한양을 함락한다. 임금은 의주로 몽진한다. 그 전에 군사를 크게 늘리고, 남해안 성을 쌓고, 한양을 지켜라.", "g": [{"s": "sold", "v": 2.0}, {"s": "wall", "c": ["dongnae", "daegu", "chungju"], "v": 20}, {"s": "own", "c": ["hanyang"]}], "pen": "imjin", "ng": "왜군이 부산포를 넘어 한양으로 몰려온다. 의주로 몽진길에 오른다…", "ok": "부산포의 봄바다는 고요했다. 백성을 버리고 의주로 떠나던 그 비 오는 새벽은… 오지 않았다. 어쩐지, 내가 겪어야 할 운명을 피해 간 것만 같다."}, {"id": "seonjo_1597", "k": "seonjo", "y": 1597, "m": 8, "clip": "jeongyu", "t": "정유재란 — 이순신을 믿어라", "d": "1597년, 모함으로 이순신을 내친 뒤 칠천량에서 수군이 전멸한다. 명장을 가신으로 곁에 두고 수군을 지켜라.", "g": [{"s": "ret", "v": 3}, {"s": "sold", "v": 1.8}], "pen": "south", "ng": "칠천량 바다에 조선 수군이 가라앉았다.", "ok": "이순신을 옥에 가두라는 상소를 불태웠다. 어쩐지… 충신을 의심하던 못난 임금의 운명을 피해 간 것 같다."}, {"id": "gwanghae_1623", "k": "gwanghae", "y": 1623, "m": 3, "clip": "injo", "t": "인조반정을 막아라", "d": "1623년 3월, 서인 세력이 반정을 일으켜 왕을 폐위하고 제주로 유배 보낸다. 그 전에 민심을 얻고 군을 장악하라.", "g": [{"s": "mind", "v": 62}, {"s": "sold", "v": 1.5}], "pen": "depose", "ng": "창의문이 열렸다. 반정군이 궁궐로 몰려든다…", "ok": "제주 바닷바람 속에서 늙어 가던 유배의 꿈을, 이제는 꾸지 않는다. 어쩐지… 폐주로 불릴 운명을 피해 간 것 같다."}, {"id": "injo_1624", "k": "injo", "y": 1624, "m": 1, "clip": "igwal", "t": "이괄의 난을 막아라", "d": "1624년 정월, 공신 이괄이 반란을 일으켜 한양을 점령한다. 임금은 공주로 피란한다. 공신을 다독이고 한양을 지켜라.", "g": [{"s": "sold", "v": 1.4}, {"s": "own", "c": ["hanyang"]}], "pen": "south", "ng": "반란군이 한양에 들어왔다. 공주로 피란길에 오른다…", "ok": "이괄의 깃발은 한양 성문에 닿지 못했다. 어쩐지… 수도를 버리고 달아날 첫 번째 운명을 피해 간 것 같다."}, {"id": "injo_1627", "k": "injo", "y": 1627, "m": 1, "clip": "jeongmyo", "t": "정묘호란을 막아라", "d": "1627년 정월, 후금이 3만 군으로 쳐들어와 형제의 맹약을 강요한다. 북방 성을 쌓고 군을 키워라.", "g": [{"s": "wall", "c": ["uiju", "pyeongyang", "anju"], "v": 15}, {"s": "sold", "v": 1.6}], "pen": "north", "ng": "후금 기병이 평양을 지나 내려온다. 강화도로 피란한다…", "ok": "압록강을 건넌 후금 기병은 의주 성벽 앞에서 돌아섰다. 어쩐지… 오랑캐와 형제를 맺어야 했던 운명을 피해 간 것 같다."}, {"id": "injo_1636", "k": "injo", "y": 1636, "m": 12, "clip": "byeongja_h", "t": "병자호란 — 삼전도의 굴욕을 피하라", "d": "1636년 12월, 청 태종이 12만 대군으로 쳐들어온다. 남한산성에서 47일을 버티다 1637년 1월 30일 삼전도에서 세 번 절하고 아홉 번 머리를 조아린다. 그 전에 북방 성벽과 군사, 군량을 크게 준비하라.", "g": [{"s": "sold", "v": 2.2}, {"s": "wall", "c": ["uiju", "pyeongyang", "hanyang"], "v": 20}, {"s": "money", "v": 20000}], "pen": "samjeondo", "ng": "청군이 압록강을 건넜다. 남한산성으로 들어간다… 그리고 삼전도의 차가운 땅에 이마를 찧는다.", "ok": "남한산성의 추운 겨울도, 삼전도의 차가운 땅도 없었다. 세 번 절하고 아홉 번 머리를 조아리던 그 아침은… 오지 않았다. 어쩐지, 내가 겪어야 할 운명을 피해 간 것만 같다."}, {"id": "hyojong_1658", "k": "hyojong", "y": 1658, "m": 6, "clip": "gen_war", "t": "북벌의 꿈 — 나선정벌", "d": "청에 볼모로 끌려갔던 효종은 북벌을 꿈꾸며 군을 길렀다. 1658년 나선정벌에 조총수를 보내 러시아를 격파한다. 군사와 무기를 키워라.", "g": [{"s": "sold", "v": 1.8}, {"s": "tech", "v": 3}], "pen": "mind", "ng": "북벌의 꿈은 군비만 남기고 사그라들었다.", "ok": "흑룡강에서 조선 조총수의 함성이 울렸다. 어쩐지… 북벌을 꿈으로만 남길 운명을 피해 간 것 같다."}, {"id": "hyeonjong_1670", "k": "hyeonjong", "y": 1670, "m": 8, "clip": "gyeongsin", "t": "경신대기근을 이겨내라", "d": "1670~1671년 냉해·가뭄·역병이 겹쳐 백만 명이 굶어 죽는다. 농업과 곡식, 의술을 미리 준비하라.", "g": [{"s": "agri", "v": 10}, {"s": "money", "v": 15000}, {"s": "bld", "b": "medicine", "v": 1}], "pen": "famine", "ng": "하늘이 노했다. 고을마다 굶어 죽은 이가 길에 누웠다.", "ok": "흉년이 들었지만 곳간이 열렸다. 어쩐지… 백만 백성을 잃을 운명을 피해 간 것 같다."}, {"id": "sukjong_1680", "k": "sukjong", "y": 1680, "m": 4, "t": "경신환국의 소용돌이를 넘기라", "d": "1680년 4월, 남인이 몰락하고 서인이 득세하는 경신환국이 조정을 뒤엎는다. 충직한 가신을 두고 명성을 높여 왕권을 굳건히 세우라.", "g": [{"s": "ret", "v": 3}, {"s": "fame", "v": 450}], "pen": "mind", "ng": "조정의 권력이 하루아침에 뒤집히며 붕당의 원한이 깊어만 간다…", "ok": "어느 한쪽 당파에 치우치지 않고 인재를 고루 등용하니 정국이 고요하다. 어쩐지… 환국의 소용돌이에 휘말릴 운명을 피해 간 것 같다.", "ev": "gyeongsin", "clip": "gyeongsin"}, {"id": "sukjong_1694", "k": "sukjong", "y": 1694, "m": 4, "clip": "gen_revolt", "t": "환국의 소용돌이를 다스려라", "d": "숙종은 환국을 거듭하며 붕당을 갈아치웠고, 장희빈 사건으로 궁이 뒤집힌다. 명성과 민심으로 조정을 안정시켜라.", "g": [{"s": "fame", "v": 500}, {"s": "mind", "v": 62}], "pen": "mind", "ng": "갑술환국 — 또 한 번 조정이 뒤집혔다.", "ok": "붕당의 칼끝이 서로를 향하지 않는다. 어쩐지… 환국으로 숙청을 부르던 운명을 피해 간 것 같다."}, {"id": "gyeongjong_1724", "k": "gyeongjong", "y": 1724, "m": 8, "clip": "gen_death", "t": "신임옥사와 의문의 죽음", "d": "경종은 신임옥사로 노론과 맞서다 즉위 4년 만에 게장과 생감을 먹고 숨진다. 몸을 돌보고 충신을 곁에 두라.", "g": [{"s": "sta", "v": 70}, {"s": "ret", "v": 2}], "pen": "death", "ng": "수라상의 게장이 마지막 음식이 되었다…", "ok": "수라상 앞에서 숟가락을 내려놓았다. 어쩐지… 의문의 죽음으로 끝날 운명을 피해 간 것 같다."}, {"id": "yeongjo_1728", "k": "yeongjo", "y": 1728, "m": 3, "clip": "iinjwa", "t": "이인좌의 난을 막아라", "d": "1728년 3월, 이인좌가 청주성을 점령하고 반란을 일으킨다. 충청 고을의 민심과 성벽을 다져라.", "g": [{"s": "wall", "c": ["cheongju"], "v": 15}, {"s": "mind", "v": 60}], "pen": "south", "ng": "청주성이 반란군 손에 떨어졌다.", "ok": "청주성에 반란의 깃발은 오르지 않았다. 어쩐지… 왕위의 정통을 의심받던 운명에서 한 걸음 벗어난 것 같다."}, {"id": "yeongjo_1762", "k": "yeongjo", "y": 1762, "m": 5, "clip": "imo1762", "t": "임오화변 — 세자를 지켜라", "d": "1762년 윤5월, 영조는 아들 사도세자를 뒤주에 가두어 여드레 만에 죽게 한다. 명성과 민심을 지켜 아들과 화해하라.", "g": [{"s": "fame", "v": 600}, {"s": "mind", "v": 64}], "pen": "mind", "ng": "뒤주의 뚜껑이 닫혔다. 여드레 뒤, 세자는 숨을 거둔다…", "ok": "뒤주는 끝내 창고에서 나오지 않았다. 아들과 마주 앉아 술잔을 기울인다. 어쩐지… 아들을 죽인 아비가 될 운명을 피해 간 것 같다."}, {"id": "jeongjo_1777", "k": "jeongjo", "y": 1777, "m": 7, "t": "정유역변의 자객을 막아라", "d": "1777년 7월, 자객이 경희궁 존현각 지붕까지 숨어들어 왕의 목숨을 노린다. 치안을 다지고 군사를 길러 도성과 궁궐을 빈틈없이 지키라.", "g": [{"s": "safe", "v": 10}, {"s": "sold", "v": 1.3}], "pen": "death", "ng": "존현각 기와 위로 검은 그림자가 스치며 궁궐이 공포에 잠겼다…", "ok": "철통같은 경계 속에 존현각의 밤은 미동조차 없이 고요하다. 어쩐지… 밤마다 자객의 칼날을 경계하며 떨 운명을 피해 간 것 같다.", "ev": "jeongyu1777", "clip": "jeongyu1777"}, {"id": "jeongjo_1800", "k": "jeongjo", "y": 1800, "m": 6, "clip": "jeongjo_d", "t": "갑작스러운 죽음을 피하라", "d": "정조는 개혁의 한가운데인 1800년 6월, 종기로 갑자기 세상을 떠난다. 몸을 돌보고 의술과 개혁을 함께 키워라.", "g": [{"s": "sta", "v": 70}, {"s": "bld", "b": "medicine", "v": 1}, {"s": "tech", "v": 5}], "pen": "death", "ng": "종기가 깊어졌다. 화성의 꿈을 두고 눈을 감는다…", "ok": "화성 행궁에서 맞은 마흔아홉의 여름. 어쩐지… 개혁을 남겨 두고 떠날 운명을 피해 간 것 같다."}, {"id": "sunjo_1801", "k": "sunjo", "y": 1801, "m": 1, "t": "신유박해의 비극을 피하라", "d": "1801년 1월, 천주교를 둘러싼 신유박해가 일어나 정약용을 비롯한 인재들이 유배길에 오른다. 교육과 기술을 일으켜 나라의 인재를 지켜내라.", "g": [{"s": "edu", "v": 10}, {"s": "tech", "v": 3}], "pen": "mind", "ng": "서학을 금하는 칼날이 조정을 휩쓸고 뛰어난 선비들이 먼 유배지로 떠났다…", "ok": "새 학문을 탐구하던 선비들이 쫓겨나지 않고 조정에 남아 백성을 이롭게 한다. 어쩐지… 인재를 잃고 세도정치에 휩쓸릴 운명을 피해 간 것 같다.", "ev": "sinyu", "clip": "sinyu"}, {"id": "sunjo_1811", "k": "sunjo", "y": 1811, "m": 12, "clip": "hgr", "t": "홍경래의 난을 막아라", "d": "1811년 12월, 서북 차별에 분노한 홍경래가 평안도에서 봉기한다. 평안도 민심과 성을 돌보라.", "g": [{"s": "mind", "v": 60}, {"s": "wall", "c": ["pyeongyang", "jeongju", "anju"], "v": 12}], "pen": "north", "ng": "정주성에 반란의 깃발이 올랐다.", "ok": "서북의 백성이 임금을 원망하지 않는다. 어쩐지… 세도가에 휘둘리던 허약한 임금의 운명을 벗어난 것 같다."}, {"id": "heonjong_1839", "k": "heonjong", "y": 1839, "m": 3, "clip": "gen_revolt", "t": "세도정치를 끝내라", "d": "여덟 살에 즉위한 헌종은 외척 세도에 휘둘렸고 기해박해가 일어난다. 명성과 충신을 모아 왕권을 되찾아라.", "g": [{"s": "fame", "v": 400}, {"s": "ret", "v": 2}], "pen": "mind", "ng": "외척의 손에 조정이 넘어갔다.", "ok": "외척의 집 대문 앞이 한산해졌다. 어쩐지… 이름뿐인 임금으로 살 운명을 피해 간 것 같다."}, {"id": "cheoljong_1862", "k": "cheoljong", "y": 1862, "m": 2, "clip": "imsul", "t": "임술농민봉기를 막아라", "d": "1862년 진주에서 시작된 농민 봉기가 삼남을 휩쓴다. 탐관오리를 몰아내고 민심을 돌보라.", "g": [{"s": "mind", "v": 62}, {"s": "safe", "v": 10}], "pen": "south", "ng": "진주에서 시작된 횃불이 삼남으로 번졌다.", "ok": "진주 고을의 장터에 횃불 대신 웃음이 있다. 어쩐지… 강화 도령으로 끌려와 허수아비로 살 운명을 벗어난 것 같다."}, {"id": "gojong_1866", "k": "gojong", "y": 1866, "m": 9, "clip": "byeongin", "t": "병인양요를 막아라", "d": "1866년 프랑스 함대가 강화도를 점령하고 외규장각 책을 약탈한다. 강화와 해안 고을의 성을 다지고 군을 키워라.", "g": [{"s": "wall", "c": ["ganghwa", "hanyang", "suwon"], "v": 15}, {"s": "sold", "v": 1.4}], "pen": "west", "ng": "프랑스 함대가 강화성을 점령했다. 외규장각이 불탔다.", "ok": "외규장각의 책들은 제자리에 있다. 어쩐지… 바다 건너 함포에 무너질 첫 번째 운명을 피해 간 것 같다."}, {"id": "gojong_1882", "k": "gojong", "y": 1882, "m": 6, "clip": "imo1882", "t": "임오군란을 막아라", "d": "1882년, 열세 달 밀린 녹봉 대신 모래 섞인 쌀을 받은 구식 군인들이 들고일어난다. 군량과 재정을 넉넉히 하라.", "g": [{"s": "money", "v": 30000}, {"s": "mind", "v": 60}], "pen": "mind", "ng": "군인들이 궁궐로 몰려들었다. 청군이 들어와 내정을 휘두른다.", "ok": "군인들의 쌀가마에 모래는 없었다. 어쩐지… 청에 손을 벌릴 운명을 피해 간 것 같다."}, {"id": "gojong_1895", "k": "gojong", "y": 1895, "m": 10, "clip": "eulmi", "t": "을미사변 — 왕비를 지켜라", "d": "1895년 10월 8일 새벽, 일본 낭인들이 경복궁 건청궁에 난입해 명성황후를 시해한다. 궁궐 수비와 군사, 가신을 크게 키워라.", "g": [{"s": "sold", "v": 1.8}, {"s": "ret", "v": 3}, {"s": "own", "c": ["hanyang"]}], "pen": "eulmi", "ng": "건청궁에 칼 소리가 울린다… 왕비를 지키지 못했다.", "ok": "건청궁의 새벽은 고요했다. 왕비는 아침 햇살 속에서 차를 따른다. 어쩐지… 내가 겪어야 할 가장 아픈 운명을 피해 간 것만 같다."}, {"id": "gojong_1905", "k": "gojong", "y": 1905, "m": 11, "clip": "eulsa", "t": "을사늑약을 막아라", "d": "1905년 11월, 일본군이 궁궐을 에워싼 채 외교권을 빼앗는 조약을 강요한다. 그 전에 군과 기술, 재정을 갖추어 나라의 힘을 키워라.", "g": [{"s": "sold", "v": 2.2}, {"s": "tech", "v": 10}, {"s": "money", "v": 50000}], "pen": "eulsa", "ng": "중명전에 일본 헌병이 들어섰다. 외교권을 빼앗겼다.", "ok": "중명전의 도장은 찍히지 않았다. 어쩐지… 나라를 빼앗기기 시작할 운명을 피해 간 것 같다."}, {"id": "gojong_1907", "k": "gojong", "y": 1907, "m": 7, "clip": "gen_king", "t": "강제 퇴위를 막아라", "d": "1907년 헤이그 특사 사건을 구실로 일본은 고종을 강제로 퇴위시키고 군대를 해산한다. 군대와 충신을 지켜라.", "g": [{"s": "sold", "v": 2.0}, {"s": "ret", "v": 4}], "pen": "depose", "ng": "일본의 압박 끝에 보위를 아들에게 넘긴다. 군대가 해산된다…", "ok": "헤이그에서 돌아온 특사들을 웃으며 맞았다. 어쩐지… 쫓겨나듯 물러날 운명을 피해 간 것만 같다."}, {"id": "sunjong_1910", "k": "sunjong", "y": 1910, "m": 8, "clip": "daehan", "t": "경술국치를 막아라", "d": "1910년 8월 29일, 나라가 일본에 병합된다. 그 전에 군과 기술, 재정, 민심을 모두 모아 나라를 지켜라.", "g": [{"s": "sold", "v": 2.5}, {"s": "tech", "v": 12}, {"s": "mind", "v": 65}, {"s": "own", "c": ["hanyang"]}], "pen": "lost", "ng": "창덕궁 흥복헌에서 병합 조약이 맺어졌다. 나라를 잃었다…", "ok": "8월 29일이 지나도, 경복궁에는 우리 깃발이 그대로다. 어쩐지… 마지막 임금이 될 운명을 피해 간 것 같다."}];
const NARLEN = {"taejo_1398": 15.14, "jeongjong_1400": 8.85, "taejong_1418": 10.52, "sejong_4gun": 9.82, "sejong_1446": 13.03, "munjong_1452": 12.38, "danjong_1453": 10.97, "sejo_1467": 10.1, "yejong_1469": 8.2, "seongjong_1485": 10.18, "yeonsan_1504": 9.45, "yeonsan_1506": 9.27, "jungjong_1510": 7.86, "jungjong_1519": 9.63, "injong_1545": 8.8, "myeongjong_1555": 10.83, "seonjo_1592": 13.39, "seonjo_1597": 10.65, "gwanghae_1623": 10.83, "injo_1624": 10.1, "injo_1627": 11.54, "injo_1636": 15.72, "hyojong_1658": 9.58, "hyeonjong_1670": 8.38, "sukjong_1694": 8.88, "gyeongjong_1724": 8.98, "yeongjo_1728": 10.36, "yeongjo_1762": 12.32, "jeongjo_1800": 9.35, "sunjo_1811": 10.34, "heonjong_1839": 8.98, "cheoljong_1862": 10.6, "gojong_1866": 9.87, "gojong_1882": 8.46, "gojong_1895": 12.09, "gojong_1905": 8.74, "gojong_1907": 9.5, "sunjong_1910": 10.13};
const VID = 'video/kq/';
const REMIND = [12, 3];          // 기한 몇 달 전에 알림
const REWARD = { fame: 300, mind: 5, money: 5000 };
const LBL = { sold: '군사', wall: '성벽', mind: '민심', edu: '교육', agri: '농업', safe: '치안', tech: '연구한 기술', money: '재물', fame: '명성', sta: '체력', ret: '가신', own: '지킬 고을', bld: '의술 연구' };
const KQ_BY_K = {}; KQ.forEach(q => (KQ_BY_K[q.k] = KQ_BY_K[q.k] || []).push(q));
window.KING_QUESTS = KQ;

const joC = () => Object.values(G.cities || {}).filter(c => c && (c.owner === 'joseon' || (G.king && c.owner === 'player')));   // 12/03 설계2 WEB-03: 왕으로 시작하면 조선 고을이 내 영지(player)
const avg = (L, f) => L.length ? L.reduce((s, c) => s + (+c[f] || 0), 0) / L.length : 0;
const cityL = ids => (ids || []).map(id => G.cities[id]).filter(Boolean);
const cname = id => (G.cities[id] && G.cities[id].name) || id;
function snap() {
  const L = joC(), w = {};
  KQ.forEach(q => q.g.forEach(g => { if (g.c) w[g.c.join(',')] = avg(cityL(g.c), 'wall'); }));
  return { sold: L.reduce((s, c) => s + (+c.soldiers || 0), 0) || 1, edu: avg(L, 'edu'), agri: avg(L, 'agri'), safe: avg(L, 'safe'), tech: (G.p.techs || []).length, wall: w };
}
function cur(g, B) {
  const L = joC();
  switch (g.s) {
    case 'sold': { const n = L.reduce((s, c) => s + (+c.soldiers || 0), 0); return [n >= B.sold * g.v, `${Math.round(n).toLocaleString()} / ${Math.round(B.sold * g.v).toLocaleString()}명`]; }
    case 'wall': { const cs = cityL(g.c); if (!cs.length) return [true, '-']; const a = avg(cs, 'wall'), need = (B.wall[g.c.join(',')] || 0) + g.v; return [a >= need, `${g.c.map(cname).join('·')} ${Math.round(a)} / ${Math.round(need)}`]; }
    case 'mind': { const a = avg(L, 'mind'); return [a >= g.v, `${Math.round(a)} / ${g.v}`]; }
    case 'edu': case 'agri': case 'safe': { const a = avg(L, g.s), need = (B[g.s] || 0) + g.v; return [a >= need, `${Math.round(a)} / ${Math.round(need)}`]; }
    case 'tech': { const n = (G.p.techs || []).length, need = B.tech + g.v; return [n >= need, `${n} / ${need}`]; }
    case 'bld': { const n = (G.p.techs || []).length, need = B.tech + 2; return [n >= need, `${n} / ${need}`]; }
    case 'money': return [(G.p.money || 0) >= g.v, `${Math.round(G.p.money || 0).toLocaleString()} / ${g.v.toLocaleString()}냥`];
    case 'fame': return [(G.p.fame || 0) >= g.v, `${G.p.fame || 0} / ${g.v}`];
    case 'sta': return [(G.p.sta || 0) >= g.v, `${G.p.sta || 0} / ${g.v}`];
    case 'ret': { const n = (G.ret || []).length; return [n >= g.v, `${n} / ${g.v}명`]; }
    case 'own': { const ok = (g.c || []).every(id => !G.cities[id] || G.cities[id].owner === 'joseon' || (G.king && G.cities[id].owner === 'player')); return [ok, (g.c || []).map(cname).join('·')]; }
  }
  return [true, ''];
}
function status(q) { const B = G.kq.base; return q.g.map(g => { const [ok, t] = cur(g, B); return { ok, t, l: LBL[g.s] || g.s }; }); }
const mi = (y, m) => y * 12 + m;
function myQuests() { if (!G || G.era !== 'allstar' || !G.p || !G.p.heroId || !KQ_BY_K[G.p.heroId]) return []; return KQ_BY_K[G.p.heroId].filter(q => mi(q.y, q.m) >= mi(G.kq.y0, G.kq.m0)); }
function brief(qs) {
  return qs.map(q => `【${q.y}년 ${q.m}월 · ${q.t}】\n${q.d}\n조건: ` + status(q).map(s => `${s.l} ${s.t}`).join(' · ')).join('\n\n');
}
function init() {
  if (!G || G.era !== 'allstar' || !G.p || G.p.prof !== 'king' || !G.p.heroId) return false;
  if (!G.kq) { try { if (G.cities.hanyang && (G.cities.hanyang.owner === 'joseon' || G.cities.hanyang.owner === 'player')) G.p.city = 'hanyang'; } catch (e) {} G.kq = { base: snap(), done: {}, y0: G.y, m0: G.m, shown: false, rem: {} }; }   // 왕은 한양 궁궐에서
  return true;
}
/* ---- 벌 ---- */
function pen(q) {
  const L = joC(), cs = cityL((q.g.find(g => g.c) || {}).c);
  const mind = (arr, d) => arr.forEach(c => c.mind = Math.max(0, (+c.mind || 0) + d));
  switch (q.pen) {
    case 'depose': G.p.prof = 'none'; G.p.fame = Math.max(0, (G.p.fame || 0) - 300); mind(L, -10); break;
    case 'death': G.p.sta = Math.min(G.p.sta || 0, 10); G.p.life = Math.max(1, (G.p.life || 80) - 20); break;
    case 'north': case 'south': case 'west': (cs.length ? cs : L).forEach(c => { c.mind = Math.max(0, c.mind - 15); c.soldiers = Math.round((c.soldiers || 0) * 0.6); c.wall = Math.max(0, c.wall - 10); }); break;
    case 'imjin': L.filter(c => ['경상', '전라', '충청'].includes(c.prov)).forEach(c => { c.soldiers = Math.round((c.soldiers || 0) * 0.5); c.mind = Math.max(0, c.mind - 20); }); G.p.money = Math.round((G.p.money || 0) * 0.6); break;
    case 'samjeondo': G.p.money = Math.round((G.p.money || 0) * 0.5); G.p.fame = Math.max(0, (G.p.fame || 0) - 300); mind(L, -15); break;
    case 'famine': L.forEach(c => { c.pop = Math.round((c.pop || 0) * 0.9); }); mind(L, -15); break;
    case 'eulmi': case 'eulsa': case 'lost': G.p.fame = Math.max(0, (G.p.fame || 0) - 400); mind(L, -20); break;
    default: mind(L, -10);
  }
}
/* 1212: 과제에 ev(events.js 역사 사건 id, 하나 또는 여럿)가 있으면, 넘겼을 때 그 사건이 일어나지 않게 한다 — 「운명을 피했다」는 글과 실제 사건이 어긋나지 않게.
   monthly() 안에서 hevMonthly(monthlyStock 감싸기)가 사건을 줄 세운 뒤 이 tick 이 돌고, 사건 실행(runEvents)은 passDays 끝이라 같은 달이어도 뺄 수 있다. */
function evCancel(q) {
  if (!q.ev) return;
  try {
    if (!G.hev) G.hev = {};
    [].concat(q.ev).forEach(id => {
      G.hev[id] = 1;
      try { if (typeof HEV_Q !== 'undefined') for (let i = HEV_Q.length - 1; i >= 0; i--) if (HEV_Q[i].id === id) HEV_Q.splice(i, 1); } catch (e) {}
    });
  } catch (e) { console.error('[kq] ev', e); }
}
function reward() { const L = joC(); G.p.fame = (G.p.fame || 0) + REWARD.fame; G.p.money = (G.p.money || 0) + REWARD.money; L.forEach(c => c.mind = Math.min(100, (+c.mind || 0) + REWARD.mind)); }
/* ---- 회상 영상 ---- */
function flashback(q) {
  return new Promise(res => {
    const box = document.createElement('div'); box.id = 'kq-film';
    box.style.cssText = 'position:fixed;inset:0;z-index:99998;background:#000;display:flex;align-items:center;justify-content:center';
    box.innerHTML = '<video playsinline style="width:100%;height:100%;object-fit:contain"></video>'
      + '<div style="position:absolute;top:6%;left:0;right:0;text-align:center;color:#f3e6c8;font-size:clamp(14px,1.6vw,22px);letter-spacing:.3em;opacity:.85;text-shadow:0 2px 4px #000">회 상</div>'
      + '<div class="kq-sub" style="position:absolute;left:8%;right:8%;bottom:8%;text-align:center;color:#f6f2ea;font-size:clamp(16px,2.3vw,30px);font-weight:700;line-height:1.5;text-shadow:0 2px 4px #000,0 0 12px #000;opacity:0;transition:opacity .8s"></div>'
      + '<button style="position:absolute;right:2.5%;bottom:4%;padding:.45em 1em;color:#f1e6cc;background:rgba(20,12,6,.55);border:1px solid rgba(241,230,204,.5);border-radius:6px;cursor:pointer">건너뛰기</button>';
    document.body.appendChild(box);
    const v = box.querySelector('video'), sub = box.querySelector('.kq-sub'); let done = false;
    const end = () => { if (done) return; done = true; try { v.pause(); } catch (e) {} box.remove(); try { if (typeof AUD !== 'undefined' && AUD.on && AUD.want) AUD.bgm(AUD.want, true); } catch (e) {} res(); };
    box.querySelector('button').onclick = end; v.onended = end; v.onerror = end;
    try { if (typeof AUD !== 'undefined' && AUD.cur) AUD.cur.pause(); } catch (e) {}
    const on = typeof AUD === 'undefined' || AUD.on !== false; v.muted = !on; v.volume = on ? 0.9 : 0;
    setTimeout(() => { sub.textContent = q.ok; sub.style.opacity = '1'; }, 1300);
    v.src = VID + q.id + '.mp4?v=1201'; const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(end); });
    setTimeout(end, ((NARLEN[q.id] || 12) + 6) * 1000);
  });
}
/* ---- 차례대로 보여 주기 (UI 가 한가할 때) ---- */
const PEND = [];
let busy = false;
async function pump() {
  if (busy || !PEND.length) return;
  try { if (typeof UI !== 'undefined' && UI.busy) return; const m = document.getElementById('msg'); if (m && !m.hidden) return; if (document.getElementById('film1123')) return; } catch (e) {}
  busy = true; const job = PEND.shift();
  try { await job(); } catch (e) { console.error('[kq]', e); }
  busy = false;
}
setInterval(pump, 700);
const sayK = t => (typeof say === 'function' ? say(t, '운명 과제') : Promise.resolve(alert(t)));
function tick() {
  if (!init()) return;
  const qs = myQuests(); if (!qs.length) return;
  if (!G.kq.shown) { G.kq.shown = true; PEND.push(() => sayK('어명 — 이 임금이 역사에서 겪은 운명이 다가온다. 기한 안에 대비하면 그 운명을 피할 수 있다.\n\n' + brief(qs.filter(q => !G.kq.done[q.id])))); }
  const now = mi(G.y, G.m);
  for (const q of qs) {
    if (G.kq.done[q.id]) continue;
    const left = mi(q.y, q.m) - now;
    if (REMIND.includes(left) && !G.kq.rem[q.id + left]) {
      G.kq.rem[q.id + left] = 1;
      const st = status(q); try { G.news && G.news.push(`운명 과제 「${q.t}」 ${left}달 남음 · ` + st.map(s => `${s.ok ? '✔' : '✘'}${s.l} ${s.t}`).join(' · ')); } catch (e) {}
      try { if (typeof toast === 'function') toast(`운명 과제 「${q.t}」 — ${left}달 남았다`, 5000); } catch (e) {}
    }
    if (left <= 0) {
      const ok = status(q).every(s => s.ok);
      G.kq.done[q.id] = ok ? 'ok' : 'ng';
      if (ok) { reward(); evCancel(q); PEND.push(async () => { const film = !!NARLEN[q.id]; if (film) await flashback(q); await sayK(`「${q.t}」 — 역사의 운명을 피했다.\n` + (film ? '' : q.ok + '\n\n') + `명성 +${REWARD.fame} · 재물 +${REWARD.money}냥 · 민심 +${REWARD.mind}`); }); }   // 1212: 영상(video/kq)이 없는 과제는 회상 대신 ok 글을 대화로
      else { pen(q); PEND.push(() => sayK(`「${q.t}」 — 대비가 모자랐다.\n${q.ng}`)); }
    }
  }
}
function hook() {
  if (typeof monthly !== 'function' || monthly.__kq) return typeof monthly === 'function';
  const _m = monthly; const w = function () { const r = _m.apply(this, arguments); try { tick(); } catch (e) { console.error('[kq]', e); } return r; };
  w.__kq = 1; window.monthly = w; try { monthly = w; } catch (e) {} return true;
}
/* 첫 달을 기다리지 않고 시작하자마자 알림 */
setInterval(() => { try { if (typeof G !== 'undefined' && G && G.era === 'allstar' && !(G.kq && G.kq.shown) && typeof UI !== 'undefined' && UI.mode === 'town') tick(); } catch (e) {} }, 1500);
let n = 0; const iv = setInterval(() => { if (hook() || ++n > 80) clearInterval(iv); }, 200);
window.KQ1201 = { status: q => status(q), tick, flashback, list: () => myQuests() };
})();
