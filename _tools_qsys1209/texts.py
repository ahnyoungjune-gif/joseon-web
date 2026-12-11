# -*- coding: utf-8 -*-
# 퀘스트 체계 글 원본(ko·en). 다른 16개 언어는 translate 단계에서 i18n_tr/<언어>.json 으로 받아 build.py 가 합침.
# 규칙: 괄호·이모지·소요시간 글 금지. 틀 칸 {n} {noun} {c} {job} {t} {w}. 명사는 「{noun} 분야」 형태로 쓰이니 조사 없이 명사만.
KO = {}; EN = {}
def put(k, ko, en): KO[k] = ko; EN[k] = en

# ---- 화면 글 ----
put('head', '고을 일과 할 일', 'Town Tasks and Goals')
put('help', '고을 일과 직업 일, 첫걸음, 인연, 큰 줄기를 보여 준다. 누르면 무엇을 하면 되는지 본다. 해결하면 보상이 있고 기한은 없다. 돕기 단추가 있는 일은 돈을 들여 바로 풀 수 있다.', 'Town tasks, job work, first steps, bonds and the great line. Tap one to see what to do. Solving them pays a reward and there is no deadline. Some tasks have a help button that solves them for a fee.')
put('done', '해결', 'Solved')
put('reward', '보상', 'Reward')
put('nyang', '냥', 'nyang')
put('fame', '명성', 'Fame')
put('more', '대기 {n}개', '{n} waiting')
put('pay', '돕기 {n}냥', 'Help for {n} nyang')
put('noMoney', '돈이 모자란다. {n}냥이 필요하다.', 'Not enough money. {n} nyang needed.')
put('chap', '{t} 장을 마쳤다. 수입과 성공 몫이 {p}퍼센트 올랐다.', 'Chapter done: {t}. Income and success bonus is now {p} percent.')
put('sp5', '직업 특기가 열렸다. 명성이 크게 올랐다.', 'A job specialty opened. Your fame rose greatly.')
put('sp10', '직업의 정점에 올랐다. 명성이 아주 크게 올랐다.', 'You reached the peak of your trade. Your fame soared.')
put('lane_intro', '첫걸음', 'First steps'); put('lane_job', '직업 일', 'Job work'); put('lane_town', '고을 일', 'Town task'); put('lane_tie', '인연', 'Bonds'); put('lane_main', '큰 줄기', 'Great line')
for i, (a, b) in enumerate([('수습', 'Novice'), ('견습', 'Apprentice'), ('초입', 'Beginner'), ('익숙한', 'Familiar'), ('중견', 'Established'), ('숙련', 'Skilled'), ('능숙한', 'Adept'), ('대가', 'Expert'), ('명인', 'Master'), ('종사', 'Grandmaster')]): put('r%d' % i, a, b)
put('nm_bangja', '방자', 'Bangja'); put('nm_bang', '방년이', 'Bangnyeoni')
put('pr1_bangja', '허허, 해내셨습니다요. 이 맛에 따라다닙니다.', 'Heh, you did it. This is why I tag along.')
put('pr2_bangja', '역시 솜씨 좋으십니다. 다음 일도 맡겨 주십쇼.', 'Fine work as always. Leave the next one to us.')
put('pr3_bangja', '고을이 한결 낫습니다요. 소인도 어깨가 으쓱합니다.', 'The town is better for it. I am quite proud myself.')
put('pr1_bang', '잘하셨어요. 장부에 꼼꼼히 적어 두었어요.', 'Well done. I have noted it carefully in the ledger.')
put('pr2_bang', '착착 풀리네요. 이 기세로 다음 일도 해요.', 'Things are falling into place. Let us keep going.')
put('pr3_bang', '백성들이 고마워해요. 저도 기뻐요.', 'The people are grateful. I am glad too.')
put('ach_total', '퀘스트 {n}개 해결', 'Solved {n} quests'); put('ach_total_d', '퀘스트를 {n}개 해결했다.', 'You solved {n} quests.')
put('ach_job', '{job} 완주', '{job} complete'); put('ach_job_d', '{job} 직업 줄기 열 장을 모두 마쳤다.', 'You finished all ten chapters of the {job} trade.')
put('ach_town', '고을 일 {n}개 해결', 'Solved {n} town tasks'); put('ach_town_d', '고을의 자잘한 문제를 {n}개 해결했다.', 'You solved {n} small town problems.')
put('ach_all', '갈래를 두루 해 봄', 'Tried every kind'); put('ach_all_d', '첫걸음, 직업, 고을 일, 인연, 큰 줄기, 시대 퀘스트를 한 번씩 해결했다.', 'You solved one quest of every kind.')

# ---- 재는 값 설명 ----
put('mt_earn', '돈을 버는 대로 올라간다.', 'Rises as you earn money.')
put('mt_solved', '고을 문제를 풀어 주면 올라간다.', 'Rises as you solve problems.')
put('mt_fame', '명성이 오르는 대로 올라간다.', 'Rises as your fame grows.')
put('mt_met', '새 사람을 만나면 올라간다.', 'Rises as you meet new people.')
put('mt_battles', '싸움을 치르면 올라간다.', 'Rises as you fight.')
put('mt_build', '건물을 지으면 올라간다.', 'Rises as you build.')
put('mt_tech', '기술을 익히면 올라간다.', 'Rises as you learn techniques.')
put('mt_ret', '가신을 들이면 올라간다.', 'Rises as you take on retainers.')
put('mt_days', '시간이 흐르면 올라간다.', 'Rises as time passes.')
put('mt_moves', '다른 고을로 옮기면 올라간다.', 'Rises as you travel to other towns.')
put('mt_fameAbs', '명성이 그만큼 되면 끝난다.', 'Done once your fame reaches that mark.')
put('mt_town', '고을 수치가 오르면 끝난다.', 'Done once the town figure recovers.')

# ---- 직업·인연·큰줄기 틀 (명사 + 분야) ----
put('jf_earn', '{noun} 분야에서 {n}냥 벌기', 'Earn {n} nyang in {noun} work')
put('jf_solved', '{noun} 분야로 문제 {n}가지 풀어 주기', 'Solve {n} problems through {noun} work')
put('jf_fame', '{noun} 분야 솜씨로 명성 {n} 쌓기', 'Gain {n} fame through {noun} skill')
put('jf_met', '{noun} 분야에서 알게 된 사람 {n}명 늘리기', 'Meet {n} new people through {noun} work')
put('jf_battles', '{noun} 분야 일을 하며 싸움 {n}번 치르기', 'Fight {n} times while doing {noun} work')
put('jf_build', '{noun} 분야에 쓸 건물 {n}채 짓기', 'Build {n} for {noun} work')
put('jf_tech', '{noun} 분야에 쓸 기술 {n}개 익히기', 'Learn {n} techniques for {noun} work')
put('jf_ret', '{noun} 분야를 거들 가신 {n}명 들이기', 'Take on {n} retainers for {noun} work')
put('tie_met', '새 인연 {n}명 맺기', 'Make {n} new acquaintances')
put('tie_ret', '곁에 둘 가신 {n}명 더 들이기', 'Take on {n} more retainers')
put('tie_fame', '이름이 {n} 더 알려지기', 'Let your name spread by {n}')
put('tie_earn', '인심을 쓰며 {n}냥 벌어들이기', 'Earn {n} nyang by being generous')
put('tie_solved', '이웃 문제 {n}가지 거들기', 'Help with {n} neighbor problems')
put('main_fame', '명성 {n} 닿기', 'Reach {n} fame')
put('main_d', '큰 이름을 얻는 길의 한 걸음이다.', 'A step on the road to a great name.')

# ---- 첫걸음 30 (기능 하나씩, 조건은 이미 재는 값만) ----
INTRO = [('talk', 1), ('work', 1), ('earn', 20), ('moves', 1), ('ask', 1), ('met', 1), ('build', 1), ('solved', 1), ('earn', 60), ('talk', 3), ('work', 3), ('fame', 3), ('tech', 1), ('moves', 3), ('met', 2), ('earn', 150), ('build', 2), ('ret', 1), ('hunt', 1), ('solved', 2), ('tech', 2), ('talk', 6), ('earn', 400), ('fame', 10), ('met', 4), ('work', 8), ('build', 3), ('battles', 1), ('earn', 1000), ('ret', 2)]
# 첫걸음 글: 키는 iq_<재는 값>_<목표>, id_<...>. 옛 글은 OLDTXT, 새 글은 ADD2.
OLDTXT = {'earn_20': ('첫 돈 20냥 벌기', 'Earn your first 20 nyang', '일을 하거나 물건을 팔아 돈을 벌어 보자.', 'Work or sell something to earn some money.'), 'moves_1': ('다른 고을로 가 보기', 'Visit another town', '지도를 열어 다른 고을로 길을 떠나 보자.', 'Open the map and travel to another town.'), 'met_1': ('사람 한 명 만나기', 'Meet one person', '고을에서 사람을 만나 이야기를 나눠 보자.', 'Talk to someone in town.'), 'solved_1': ('문제 하나 풀어 주기', 'Solve one problem', '고을의 어려움 하나를 풀어 주자.', 'Help solve one town problem.'), 'earn_60': ('60냥 모으기', 'Earn 60 nyang', '조금 더 벌어 보자. 일에 익숙해진다.', 'Earn a bit more and get used to the work.'), 'build_1': ('건물 하나 짓기', 'Build one building', '집이나 가게를 지어 살림을 늘리자.', 'Build a house or shop to grow your holdings.'), 'fame_3': ('이름 조금 알리기', 'Raise your fame a little', '좋은 일을 하면 명성이 오른다.', 'Good deeds raise your fame.'), 'tech_1': ('기술 하나 익히기', 'Learn one technique', '연구를 해서 기술을 하나 익혀 보자.', 'Research and learn a technique.'), 'met_2': ('두 사람 더 만나기', 'Meet two more people', '사람을 만날수록 길이 넓어진다.', 'The more people you meet the wider your road.'), 'earn_150': ('150냥 벌기', 'Earn 150 nyang', '벌이가 꾸준해지면 살림이 선다.', 'Steady earnings build up your household.'), 'moves_3': ('고을 세 곳 거닐기', 'Travel to three towns', '여러 고을을 돌아보면 장사 거리가 보인다.', 'Seeing several towns shows you trade chances.'), 'solved_2': ('문제 둘 풀어 주기', 'Solve two problems', '이웃을 도우면 민심이 따른다.', 'Helping neighbors wins hearts.'), 'ret_1': ('가신 한 명 들이기', 'Take on one retainer', '든든한 사람을 곁에 두자.', 'Keep a reliable person by your side.'), 'build_2': ('건물 둘 갖추기', 'Own two buildings', '건물이 늘면 수입도 는다.', 'More buildings, more income.'), 'earn_400': ('400냥 벌기', 'Earn 400 nyang', '제법 큰 돈이 모이기 시작한다.', 'Real money starts to gather.'), 'fame_10': ('명성 10 쌓기', 'Gain 10 fame', '명성은 많은 문을 열어 준다.', 'Fame opens many doors.'), 'tech_2': ('기술 둘 익히기', 'Learn two techniques', '기술은 일을 쉽게 만든다.', 'Techniques make work easier.'), 'met_4': ('사람 넷 만나기', 'Meet four people', '인맥이 쌓이면 큰일도 가능하다.', 'Connections make big things possible.'), 'earn_1000': ('1000냥 벌기', 'Earn 1000 nyang', '천 냥이면 어엿한 살림꾼이다.', 'A thousand nyang makes a proper householder.'), 'battles_1': ('싸움 한 번 치르기', 'Fight once', '때로는 힘으로 풀어야 한다.', 'Sometimes you must settle things by force.'), 'build_3': ('건물 셋 갖추기', 'Own three buildings', '살림이 번듯해진다.', 'Your holdings look respectable.'), 'ret_2': ('가신 둘 두기', 'Keep two retainers', '손발이 되어 줄 사람이 늘었다.', 'More hands to help you.')}
for k, (tk, te, dk, de) in OLDTXT.items():
    put("iq_" + k, tk, te); put("id_" + k, dk, de)
ADD2 = {'iq_talk_1': ('백성 한 명에게 말 걸기', 'Talk to a villager'), 'id_talk_1': ('고을 사람을 골라 말을 걸어 보자. 소문과 일감을 들을 수 있다.', 'Pick someone in town and chat. You may hear rumors and job leads.'), 'iq_talk_3': ('백성 3명과 이야기하기', 'Chat with 3 villagers'), 'id_talk_3': ('여러 사람과 말을 나눌수록 고을 사정이 훤해진다.', 'The more people you talk to, the clearer the town becomes.'), 'iq_talk_6': ('백성 6명과 이야기하기', 'Chat with 6 villagers'), 'id_talk_6': ('발품을 팔수록 좋은 소식이 모인다.', 'Good news gathers for those who ask around.'), 'iq_work_1': ('일 한 번 해 보기', 'Do a job once'), 'id_work_1': ('고을에서 일거리를 찾아 한 번 해 보자.', 'Find some work in town and do it once.'), 'iq_work_3': ('일을 3번 해내기', 'Work 3 times'), 'id_work_3': ('꾸준히 일하면 몸에 익는다.', 'Steady work builds skill.'), 'iq_work_8': ('일을 8번 해내기', 'Work 8 times'), 'id_work_8': ('일이 손에 익으면 벌이도 좋아진다.', 'As work becomes habit, earnings grow.'), 'iq_ask_1': ('도우미에게 물어보기', 'Ask your helper'), 'id_ask_1': ('도우미를 불러 지금 무엇을 하면 좋을지 물어보자.', 'Call your helper and ask what to do now.'), 'iq_hunt_1': ('사냥 한 번 나가기', 'Go hunting once'), 'id_hunt_1': ('산으로 나가 짐승을 잡아 보자.', 'Head to the hills and hunt something.'), 'mt_talk': ('사람에게 말을 걸면 올라간다.', 'Rises as you talk to people.'), 'mt_work': ('일을 하면 올라간다.', 'Rises as you work.'), 'mt_ask': ('도우미에게 물으면 올라간다.', 'Rises as you ask your helper.'), 'mt_hunt': ('사냥을 나가면 올라간다.', 'Rises as you go hunting.'), 'mt_pact': ('직업 전용 일을 하면 올라간다.', 'Rises as you do your trade own work.'), 'mt_voyage': ('뱃길을 다녀오면 올라간다.', 'Rises as you sail trade routes.'), 'jf_pact': ('{noun} 분야 직업 전용 일 {n}번 해내기', 'Do your trade own {noun} work {n} times'), 'jf_hunt': ('{noun} 분야와 이어진 사냥 {n}번 나가기', 'Go hunting {n} times for {noun} work'), 'jf_voyage': ('{noun} 분야로 뱃길 {n}번 다녀오기', 'Sail {n} routes for {noun} work'), 'jf_work': ('{noun} 분야에서 일손으로 {n}번 일하기', 'Do {noun} labor {n} times'), 'jf_talk': ('{noun} 분야 일로 사람들과 {n}번 말 나누기', 'Talk with people {n} times about {noun} work'), 'sp5': ('특기가 열렸다. 직업 일의 수입이 늘고 명성이 크게 올랐다.', 'Your specialty opened. Trade income rises and your fame grows.'), 'sp10': ('직업의 정점에 올랐다. 직업 일 수입이 크게 늘고 명성이 아주 크게 올랐다.', 'You reached the peak. Trade income grows greatly and your fame soars.')}
for k, (a_, b_) in ADD2.items():
    put(k, a_, b_)

# ---- 직업 명사 8개씩 ----
NOUNS = {
 'chem': ('약품 조제|염료 만들기|화약 연구|비누 제조|금속 시험|향료 추출|소금 정제|유리 굽기', 'drug mixing|dye making|powder research|soap making|metal testing|perfume extraction|salt refining|glass firing'),
 'phys': ('별 관측|시계 만들기|빛 실험|추 운동 재기|거울 갈기|지레 설계|자석 연구|소리 재기', 'star watching|clockmaking|light experiments|pendulum timing|mirror grinding|lever design|magnet study|sound measuring'),
 'eng': ('다리 놓기|물레방아|수로 공사|성벽 설계|수레 개량|기계 장치|도로 닦기|저수지', 'bridge building|waterwheels|canal works|wall design|cart improvement|machinery|road paving|reservoirs'),
 'craft': ('비녀 세공|옥 다듬기|자개 박기|도자기 빚기|금은 세공|인장 새기기|부채 만들기|매듭 짓기', 'hairpin craft|jade polishing|inlay work|pottery|gold and silver work|seal carving|fan making|knot tying'),
 'physio': ('맥 짚기|몸 연구|체질 살피기|침술 연구|영양 조사|뼈 연구|숨쉬기 연구|피 연구', 'pulse reading|body study|constitution study|acupuncture study|nutrition survey|bone study|breathing study|blood study'),
 'bio': ('약초 채집|곤충 관찰|씨앗 모으기|균 연구|꽃 접붙이기|버섯 기르기|물고기 살피기|나무 연구', 'herb gathering|insect watching|seed collecting|fungus study|flower grafting|mushroom growing|fish study|tree study'),
 'animal': ('소 기르기|말 돌보기|닭 치기|양봉|돼지 치기|누에 치기|개 훈련|가축 병 고치기', 'cattle raising|horse care|poultry|beekeeping|pig raising|silkworm raising|dog training|livestock healing'),
 'agri': ('못자리|거름 만들기|물길 대기|씨앗 고르기|새 농법|밭갈이|과수 가꾸기|추수', 'seedbeds|manure making|irrigation|seed selection|new farming methods|plowing|orchard tending|harvesting'),
 'natural': ('광물 모으기|지도 그리기|화석 찾기|새 관찰|약초 도감|산천 답사|표본 만들기|날씨 기록', 'mineral collecting|map drawing|fossil hunting|bird watching|herb catalogs|land surveys|specimen making|weather records'),
 'doctor': ('병 치료|약 짓기|침 놓기|왕진|접골|산파 일|역병 돌보기|약초 구하기', 'healing|medicine making|acupuncture|house calls|bone setting|midwifery|plague care|herb sourcing'),
 'memory': ('문서 외우기|장부 기억|소문 모으기|족보 외우기|지도 암기|법전 암기|이름 기억|노래 가사', 'memorizing documents|remembering ledgers|collecting rumors|memorizing lineages|memorizing maps|memorizing law codes|remembering names|remembering songs'),
 'none': ('잔심부름|허드렛일|구경|길 묻기|짐 거들기|빈손 장사|동냥|눈치 보기', 'small errands|odd jobs|sightseeing|asking directions|helping with loads|empty-handed trade|begging|reading the room'),
 'thug': ('자릿세 걷기|골목 지키기|싸움 해결|술집 지키기|협박|빚 받아주기|부두 장악|내기 싸움', 'collecting fees|guarding alleys|settling fights|guarding taverns|intimidation|debt collecting|dock control|betting brawls'),
 'conman': ('가짜 약 팔기|위조 문서|속임수 내기|가짜 골동품|사칭|거짓 소문|투자 사기|도박 속임', 'fake medicine|forged papers|trick bets|fake antiques|impersonation|false rumors|investment schemes|rigged games'),
 'parttime': ('배달|청소|장터 일손|잔칫집 거들기|짐 나르기|가게 보기|심부름|모내기 품팔이', 'deliveries|cleaning|market helping|feast helping|carrying|shop minding|errands|rice planting labor'),
 'housewife': ('살림 꾸리기|장 담그기|바느질|빨래|아이 돌보기|시장 보기|김장|길쌈', 'housekeeping|sauce brewing|sewing|laundry|child care|marketing|kimchi making|weaving'),
 'hostess': ('술시중|노래|춤|손님 맞이|소문 듣기|말동무|술상 차리기|연회', 'pouring drinks|singing|dancing|greeting guests|hearing rumors|keeping company|setting tables|banquets'),
 'martial': ('검술 수련|활쏘기|창술|맨손 격투|말타기|기합 훈련|제자 가르치기|비무', 'sword training|archery|spear skill|bare hand fighting|horse riding|spirit training|teaching pupils|friendly bouts'),
 'tiger': ('범 추적|덫 놓기|가죽 다루기|산길 익히기|활 손질|사냥개 훈련|호랑이 굴 찾기|산짐승 사냥', 'tiger tracking|trap setting|hide working|learning mountain paths|bow care|hound training|finding tiger dens|game hunting'),
 'sword': ('칼 가는 일|검무|결투|호위|검 수집|베기 수련|사범 일|칼집 만들기', 'blade sharpening|sword dance|duels|escort work|sword collecting|cutting practice|teaching|scabbard making'),
 'taoist': ('부적 쓰기|단약|산 수행|점치기|기 수련|운세 풀이|제사|약수 길어오기', 'charm writing|elixirs|mountain practice|divination|qi training|fortune reading|rites|spring water fetching'),
 'boxer': ('권법 수련|샌드백 치기|시합|제자 받기|맷집 기르기|도장 일|권투 내기|달리기', 'fist training|bag striking|matches|taking pupils|toughening|dojo work|prize bouts|running'),
 'fighter': ('난투|시합 나가기|단련|내기 싸움|용병 일|체력 단련|호송|연무장', 'brawling|entering matches|conditioning|betting fights|mercenary work|stamina training|escorting|training grounds'),
 'wood': ('벌목|장작 패기|숯 굽기|뗏목 엮기|산판 일|목재 나르기|톱질|나무 심기', 'logging|firewood splitting|charcoal burning|raft building|forest work|timber hauling|sawing|tree planting'),
 'porter': ('짐 지기|장터 배달|산길 운반|나루터 짐|이삿짐|소금 나르기|곡식 나르기|가마 메기', 'carrying loads|market delivery|mountain hauling|ferry loads|moving house|salt hauling|grain hauling|palanquin bearing'),
 'peddler': ('장돌뱅이 길|방물 팔기|소금 장사|포목 장사|약 팔기|소문 전하기|시골 장터|보따리', 'itinerant trade|notion selling|salt trade|cloth trade|medicine selling|news carrying|country markets|bundle trade'),
 'sailor': ('노 젓기|그물질|항해|짐 싣기|돛 다루기|파도 읽기|뱃노래|부두 일', 'rowing|netting|sailing|loading cargo|sail handling|reading waves|boat songs|dock work'),
 'captain': ('항로 잡기|선원 부리기|화물 계약|항구 협상|해적 피하기|배 수리|지도 읽기|출항', 'charting routes|managing crew|cargo contracts|port talks|avoiding pirates|ship repair|reading charts|setting sail'),
 'barowner': ('술 빚기|안주 만들기|손님 끌기|주막 꾸리기|소문 장터|외상 받기|술자리 중재|밤장사', 'brewing|side dishes|drawing customers|running the inn|rumor trading|collecting tabs|mediating drinks|night trade'),
 'shop': ('물건 들이기|값 매기기|단골 만들기|진열|외상 장부|가게 넓히기|흥정|이웃 가게', 'stocking goods|pricing|winning regulars|displays|credit ledgers|expanding the shop|haggling|neighbor shops'),
 'gambler': ('판 벌이기|패 돌리기|판돈 모으기|내기 말리기|판 지키기|상금 걸기|구경꾼 모으기|도박 규칙', 'hosting games|dealing|gathering stakes|stopping fights|guarding the table|posting prizes|drawing crowds|house rules'),
 'lender': ('돈놀이|담보 잡기|이자 받기|장부 정리|채무 조정|연줄 쌓기|빚 독촉|전당', 'lending|taking pledges|collecting interest|ledger keeping|debt adjusting|building ties|dunning|pawning'),
}
for j, (a, b) in NOUNS.items(): put('jn_' + j, a, b)

# ---- 고을 일 40: 제목·풀이 ----
TOWN = {
 'f_empty': ('양식이 바닥났다', 'The food is gone', '쌀 재고를 다시 채우자. 곡식을 사 들이거나 농사를 돌보면 된다.', 'Restock rice. Buy grain or tend the farms.'),
 'f_lean': ('보릿고개가 닥쳤다', 'The lean spring is here', '봄 굶주림을 넘길 쌀을 마련하자.', 'Gather rice to get through the hungry spring.'),
 'f_full': ('창고가 넘친다', 'The storehouse overflows', '쌓인 물건을 시장에서 풀어 재고를 줄이자.', 'Move goods to market and bring stock down.'),
 'j_jobless': ('일자리 없는 사람이 늘었다', 'Jobless people are growing', '공방이나 가게를 지어 일자리를 늘리자.', 'Build workshops or shops to create jobs.'),
 'j_school': ('글방이 없다', 'There is no school', '배움터를 마련해 아이들을 가르치자.', 'Provide a school so children can learn.'),
 'j_teacher': ('가르칠 사람이 모자란다', 'Teachers are scarce', '서당과 배움 수치를 더 끌어올리자.', 'Raise learning further with schools.'),
 'h_crowd': ('집이 모자라 북적인다', 'Housing is crowded', '건물을 더 지어 사는 곳을 넓히자.', 'Build more to spread out the housing.'),
 'h_homeless': ('집 없는 백성이 늘었다', 'Homeless people are growing', '집과 건물을 서둘러 지어 살 곳을 마련하자.', 'Build homes quickly to shelter people.'),
 'h_settle': ('떠돌이 이주민이 몰렸다', 'Wandering settlers have arrived', '돈을 들여 정착을 돕자.', 'Spend money to help them settle.'),
 'h_orphan': ('고아들이 거리에 있다', 'Orphans roam the streets', '돈을 내어 아이들을 돌보자.', 'Pay to take care of the children.'),
 'h_widow': ('과부들이 끼니를 걱정한다', 'Widows worry about meals', '구휼미를 내어 돕자.', 'Provide relief rice to help them.'),
 'h_beggar': ('거지 떼가 늘었다', 'Beggars are multiplying', '장사를 살려 일거리를 만들자.', 'Revive trade to create work.'),
 's_plague': ('역병 기미가 보인다', 'Signs of plague', '위생을 올려 병이 번지기 전에 막자.', 'Raise sanitation before it spreads.'),
 's_herb': ('약재가 바닥났다', 'Medicine ran out', '약재를 사 들여 재고를 채우자.', 'Buy herbs and refill the stock.'),
 's_water': ('마실 물이 부족하다', 'Drinking water is short', '우물과 위생을 정비하자.', 'Repair wells and improve sanitation.'),
 's_sick': ('병자가 크게 늘었다', 'Many are sick', '위생을 서둘러 끌어올리자.', 'Raise sanitation urgently.'),
 't_thief': ('도둑이 들끓는다', 'Thieves are everywhere', '치안을 높여 도둑을 막자.', 'Raise security to stop the thieves.'),
 't_bandit': ('산적이 길목을 막는다', 'Bandits block the roads', '치안을 높이고 길을 다스리자.', 'Raise security and watch the roads.'),
 't_fire': ('겨울 불조심이 필요하다', 'Winter fire watch needed', '치안과 방비를 올려 불조심을 하자.', 'Strengthen watch to guard against fires.'),
 't_wall': ('성벽이 허물어졌다', 'The wall is crumbling', '성벽을 고쳐 쌓자.', 'Repair the wall.'),
 't_watch': ('야경꾼이 모자란다', 'Night watchmen are scarce', '치안을 더 올려 밤길을 안전하게 하자.', 'Raise security for safe nights.'),
 'r_cut': ('길이 끊겼다', 'The road is cut', '길을 닦아 이어 놓자.', 'Repair the road and reconnect it.'),
 'r_bridge': ('다리가 무너졌다', 'The bridge collapsed', '돈을 들여 다리를 고치자.', 'Pay to repair the bridge.'),
 'r_mud': ('진창길이 되었다', 'The roads are mud', '길을 손봐 장마철에 대비하자.', 'Fix the roads for the rainy season.'),
 'w_fire': ('땔감이 모자란다', 'Firewood is short', '겨울 전에 목재를 더 구해 오자.', 'Gather more timber before winter.'),
 'w_wood': ('목재가 바닥났다', 'Timber ran out', '목재 재고를 채우자.', 'Refill the timber stock.'),
 'w_tool': ('농기구가 낡았다', 'Farm tools are worn', '철을 사들여 농기구를 새로 마련하자.', 'Buy iron for new farm tools.'),
 'w_cloth': ('겨울옷이 부족하다', 'Winter clothes are scarce', '면포를 구해 옷을 마련하자.', 'Get cloth and make clothes.'),
 'c_dead': ('장터가 썰렁하다', 'The market is empty', '장사를 살려 사람을 모으자.', 'Revive trade and draw crowds.'),
 'c_price': ('장터 물가가 치솟았다', 'Market prices are soaring', '물건을 사 들여 시세를 가라앉히자.', 'Buy goods to calm prices.'),
 'c_tax': ('세금 원성이 높다', 'Tax grumbling is rising', '민심을 달래자.', 'Soothe the people.'),
 'm_unrest': ('민심이 흉흉하다', 'The people are uneasy', '민심을 다독여 안정시키자.', 'Calm the people and restore order.'),
 'm_rumor': ('흉한 소문이 돈다', 'Ugly rumors spread', '돈을 써서 소문을 잠재우자.', 'Spend to quiet the rumors.'),
 'm_petty': ('진상 민원이 들어왔다', 'A troublesome complaint arrived', '돈을 내어 달래 보내자.', 'Pay to settle the complaint.'),
 'm_quarrel': ('이웃끼리 크게 다퉜다', 'Neighbors quarreled badly', '돈을 써서 화해를 붙이자.', 'Pay to mediate a peace.'),
 'm_feast': ('마을이 잔치를 바란다', 'The village wants a feast', '잔칫상을 마련해 주자.', 'Provide a feast for the village.'),
 'a_dry': ('가뭄 조짐이 보인다', 'Signs of drought', '물길을 돌보고 농사를 살피자.', 'Tend the waterways and farms.'),
 'a_pest': ('병충해가 돈다', 'Pests are spreading', '농사 수치를 올려 막자.', 'Raise farm care to stop them.'),
 'a_bad': ('흉년 조짐이 짙다', 'A bad harvest looms', '농사를 크게 살려 흉년을 막자.', 'Boost farming to avert a bad harvest.'),
 'a_idle': ('묵은 땅이 늘었다', 'Idle fields are growing', '밭을 다시 일구자.', 'Cultivate the idle fields again.'),
}
for k, (a, b, c, d) in TOWN.items(): put('tq_' + k, a, b); put('td_' + k, c, d)

# ---- 3차(일감 장면·장 마무리·능력치 이름) ----
import add_tr3 as _a3
for _k,_ko,_en in zip(_a3.K,_a3.KO,_a3.EN): put(_k,_ko,_en)

import add_tr4 as _a4
for _k,_ko,_en in zip(_a4.K,_a4.KO,_a4.EN): put(_k,_ko,_en)
