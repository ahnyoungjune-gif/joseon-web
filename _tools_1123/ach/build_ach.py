# -*- coding: utf-8 -*-
"""업적 카드 230장 표 (설계 문서 「조선입지전 업적 카드 설계」 그대로). 결과 ach_cards.tsv
칸: id  cat  grade  ko  en  cond_ko  cond_en  trig  art(그림 지시, 영어)
trig: ev:<사건id> 목격 | ym:Y-M 그 달을 살아서 맞음 | era_in:A-B | era_out:B | prof1:<직업> | profEnd:<직업>
      money:N | tech:N | rank:N | end:<엔딩 제목> | sig:<이름> (게임 쪽에서 Ach.sig 로 알려 줘야 함)"""
import csv
def ro(w):
    c=w[-1]
    if not (0xAC00<=ord(c)<=0xD7A3): return w+"(으)로"
    j=(ord(c)-0xAC00)%28
    return w+("로" if j in (0,8) else "으로")
R=[]
def add(id,cat,g,ko,en,cko,cen,trig,art): R.append([id,cat,g,ko,en,cko,cen,trig,art])
# ---------- 사건 (시대, 사건 이름 ko/en, 트리거, 승리 카드[(ko,en)], 역사를 바꾼 카드 (ko,en), 그림)
E=[
("세종","4군 개척","Four Garrisons","ev:4gun",[("여진을 몰아내다","Drive Out the Jurchens")],None,"Joseon cavalry on the frozen Yalu river frontier, wooden forts"),
("세종","자격루","The Water Clock","ev:jagyeok",[],None,"a great wooden water clock with bronze jars in a palace pavilion"),
("세종","훈민정음 창제","Creation of Hangeul","ev:hangeul",[],("창제를 도와 반포를 앞당기다","Speed the Script's Birth"),"a scholar king at a low desk by candlelight with brush and paper"),
("세종","훈민정음 반포","Hangeul Proclaimed","ev:hangeul2",[],None,"villagers gathered around a posted notice in a palace courtyard"),
("세조·성종","계유정난","The Gyeyu Coup","ev:gyeyu",[],("김종서를 지켜 정난을 막다","Guard Kim Jong-seo"),"armed men at a dark palace gate at night with lanterns"),
("세조·성종","이시애의 난","Yi Si-ae's Revolt","ev:isiae",[("난을 진압하다","Quell the Revolt")],None,"rebel banners in snowy northern mountains"),
("세조·성종","경국대전 완성","The Grand Code","ev:daejeon",[],None,"stacked bound law books on a lacquered table in a hall"),
("연산·중종","무오사화","Purge of 1498","ev:muo",[],None,"scholars kneeling in a palace yard under grey sky"),
("연산·중종","갑자사화","Purge of 1504","ev:gapja",[],("폐비 사건을 덮어 피바람을 막다","Bury the Old Grievance"),"an empty throne hall with a single candle, ominous"),
("연산·중종","중종반정","Jungjong Restoration","ev:jungjong",[("반정에 공을 세우다","Hero of the Restoration")],None,"officials leading troops through a palace gate at dawn"),
("연산·중종","삼포왜란","Revolt of the Three Ports","ev:sampo",[("왜인을 물리치다","Repel the Raiders")],None,"burning harbor huts and small boats on a southern coast"),
("연산·중종","기묘사화","Purge of 1519","ev:gimyo",[],("조광조를 구하다","Save Jo Gwang-jo"),"a leaf with insect-eaten characters shapes lying on palace stones"),
("연산·중종","을묘왜변","Eulmyo Raids","ev:eulmyo",[("왜선을 격파하다","Sink the Raider Ships")],None,"Joseon war boats chasing raider ships along rocky islands"),
("연산·중종","임꺽정","Im Kkeok-jeong","ev:imkk",[("임꺽정 무리를 잡다","Capture the Outlaws"),("의적과 손잡다","Ally With the Outlaws")],None,"outlaw band in a misty mountain pass"),
("임진·정유","통신사 파견","The Envoy's Report","ev:tongsin",[],("왜의 침략을 미리 대비시키다","Warn the Court in Time"),"an envoy ship returning to harbor, officials waiting"),
("임진·정유","임진왜란","The Imjin War","ev:imjin_h",[("왜군을 물리치다","Defeat the Invasion")],("부산에서 막아 내다","Hold the Line at Busan"),"walls of Busan fortress under attack by a great fleet"),
("임진·정유","한산도 대첩","Battle of Hansan","ev:hansan",[("학익진으로 이기다","Victory by the Crane Wing")],None,"turtle ships and panokseon in a crane-wing formation at sea"),
("임진·정유","정유재란","The Second Invasion","ev:jeongyu",[("왜군을 다시 몰아내다","Repel the Return")],None,"mountain fortress defended against a second invasion"),
("임진·정유","노량 해전","Battle of Noryang","ev:noryang",[("노량에서 이기다","Victory at Noryang")],("이순신 장군을 살리다","Save Admiral Yi"),"night naval battle with drums and fire in a strait"),
("광해·인조","대동법 시행","The Uniform Land Tax","ev:daedong",[],None,"farmers bringing sacks of rice to a granary"),
("광해·인조","인조반정","Injo Restoration","ev:injo",[],None,"torches at a palace gate, a coup in the night"),
("광해·인조","이괄의 난","Yi Gwal's Revolt","ev:igwal",[("난을 진압하다","Quell the Revolt")],None,"rebel army marching toward the capital gate"),
("광해·인조","정묘호란","First Manchu Invasion","ev:jeongmyo",[("후금을 막다","Stop the Later Jin")],None,"northern horsemen crossing a frozen river"),
("광해·인조","병자호란","Second Manchu Invasion","ev:byeongja_h",[("남한산성을 지키다","Hold Namhansanseong")],("삼전도 굴욕을 막다","Prevent Samjeondo"),"snowy mountain fortress under siege"),
("광해·인조","하멜 표류","Hamel's Shipwreck","ev:hamel",[("하멜을 가신으로 들이다","Hamel Joins You")],None,"a wrecked Dutch ship on the rocky shore of Jeju"),
("숙종~영조","경신환국","Change of 1680","ev:gyeongsin",[],None,"officials leaving a court hall in a hurry"),
("숙종~영조","대동법 전국 확대","Uniform Tax Nationwide","ev:daedong2",[],None,"rice boats on a river toward the capital"),
("숙종~영조","이인좌의 난","Yi In-jwa's Revolt","ev:iinjwa",[("청주성을 되찾다","Retake Cheongju")],None,"rebels on the walls of a provincial fortress"),
("숙종~영조","균역법","The Equal Service Law","ev:gyunyeok",[],None,"a bolt of cotton cloth cut in half on a tax office table"),
("숙종~영조","임오화변","Death of the Crown Prince","ev:imo1762",[],("사도세자를 살리다","Save Crown Prince Sado"),"a wooden rice chest in a quiet palace courtyard, tragic"),
("정조·순조","정유역변","Assassins of 1777","ev:jeongyu1777",[("자객을 막다","Stop the Assassins")],None,"shadowy figures on a palace roof at night"),
("정조·순조","신해통공","Free Market Reform","ev:sinhae",[],None,"busy free market street of small stalls"),
("정조·순조","수원 화성 축성","Building Hwaseong","ev:hwaseong",[("화성을 다 쌓다","Finish Hwaseong")],None,"workers raising fortress walls with a lifting crane"),
("정조·순조","정조 승하","Death of King Jeongjo","ev:jeongjo_d",[],("정조의 종기를 고치다","Heal King Jeongjo"),"royal physicians around a medicine brazier"),
("정조·순조","신유박해","Persecution of 1801","ev:sinyu",[],("박해를 막다","Stop the Persecution"),"hidden believers praying in a candlelit hut"),
("정조·순조","홍경래의 난","Hong Gyeong-nae's Revolt","ev:hgr",[("난을 진압하다","Quell the Revolt"),("평안도 차별을 없애다","End the Northern Prejudice")],None,"rebel camp on a northern plain"),
("정조·순조","임술 농민봉기","Peasant Uprising of 1862","ev:imsul",[("민심을 수습하다","Calm the People")],None,"farmers with sickles gathering at a county office"),
("개화기","병인양요","French Expedition","ev:byeongin",[("프랑스군을 물리치다","Repel the French")],None,"steam warships off Ganghwa island and a stone fort"),
("개화기","신미양요","American Expedition","ev:sinmi",[("미군을 물리치다","Repel the Americans")],None,"coastal fort under bombardment by steam ships"),
("개화기","강화도 조약","Treaty of Ganghwa","ev:ganghwa",[],("대등한 조약을 맺다","An Equal Treaty"),"envoys at a long table signing papers"),
("개화기","임오군란","Soldiers' Riot of 1882","ev:imo1882",[("군란을 수습하다","End the Riot")],None,"angry soldiers with empty rice sacks at a barracks"),
("개화기","갑신정변","Gapsin Coup","ev:gapsin",[("정변을 이기게 하다","Make the Coup Succeed"),("정변을 막다","Stop the Coup")],None,"fire at a post office building at night"),
("동학 1894","고부 민란","Gobu Uprising","ev:dh_gobu",[("조병갑을 몰아내다","Oust Jo Byeong-gap")],None,"farmers with bamboo spears before a county office"),
("동학 1894","황토현 전투","Battle of Hwangtohyeon","ev:dh_hwangto",[("황토현에서 이기다","Victory at Hwangtohyeon")],None,"peasant army on a red earth hill at dawn"),
("동학 1894","전주성 점령","Fall of Jeonju","ev:dh_jeonju",[("전주 화약을 맺다","The Jeonju Truce")],None,"peasant army entering a walled provincial city"),
("동학 1894","청군 출병","Qing Troops Arrive","ev:dh_hwayak",[],("외국 군대를 부르지 않게 하다","Keep Foreign Armies Out"),"foreign troop ships landing at a harbor"),
("동학 1894","청일전쟁","First Sino-Japanese War","ev:dh_war",[],None,"two foreign armies clashing on a Korean plain"),
("동학 1894","2차 봉기","The Second Rising","ev:dh_second",[],None,"peasant army marching north with banners"),
("동학 1894","우금치 전투","Battle of Ugeumchi","ev:dh_ugeumchi",[("우금치를 넘다","Cross Ugeumchi")],None,"peasant army charging up a mountain pass"),
("동학 1894","동학의 끝","End of the Donghak","ev:dh_end",[("전봉준을 구하다","Save Jeon Bong-jun")],None,"a lone figure carried on a litter through snow"),
("대한제국","시모노세키 조약","Treaty of Shimonoseki","ev:shimonoseki",[],None,"diplomats in a western-style room signing a treaty"),
("대한제국","을미사변","The Eulmi Incident","ev:eulmi",[],("명성황후를 지키다","Protect the Queen"),"palace pavilion at night with guards rushing"),
("대한제국","을미의병","Righteous Army of 1895","ym:1896-1",[("의병을 이끌다","Lead the Righteous Army")],None,"volunteer militia with old guns in the hills"),
("대한제국","아관파천","Royal Refuge","ev:agwan",[],None,"a palanquin hurrying toward a legation building"),
("대한제국","대한제국 선포","Korean Empire Proclaimed","ev:daehan",[],None,"an altar of heaven with a grand ceremony"),
("대한제국","러일전쟁","Russo-Japanese War","ev:ruso",[],None,"warships firing in a cold northern sea"),
("대한제국","을사늑약","Eulsa Treaty","ev:eulsa",[],("늑약을 막다","Block the Treaty"),"a tense meeting room with soldiers at the door"),
("대한제국","을사의병","Righteous Army of 1905","ym:1905-12",[("의병을 이끌다","Lead the Righteous Army")],None,"militia gathering at a mountain temple"),
("대한제국","헤이그 특사","Hague Envoys","ev:haeijeok",[],("특사를 성공시키다","Make the Envoys Heard"),"three envoys at a foreign conference door"),
("대한제국","정미의병(13도 창의군)","Righteous Armies of 1907","ym:1907-12",[("서울 진공 작전을 이기다","Win the March on Seoul")],None,"united militia army camped outside the capital"),
("대한제국","하얼빈 의거","Harbin Incident","ev:harbin",[("의거를 돕다","Aid the Deed")],None,"a railway platform in winter with steam and crowd"),
]
assert len(E)==61, len(E)
nw=na=0
for i,(era,ko,en,trig,wins,alt,art) in enumerate(E):
    eid=trig.split(':',1)[1].replace('-','_').upper()
    add(f"ACH_EV_{eid}_SEE","사건","n",f"{ko} 목격",f"Witness: {en}",f"「{ko}」 사건 때 살아 있다",f"Be alive when '{en}' happens",trig,art)
    for k,(wk,we) in enumerate(wins):
        sfx="" if len(wins)==1 else str(k+1)
        add(f"ACH_EV_{eid}_WIN{sfx}","사건","r",wk,we,f"「{ko}」에서 {wk}",f"{we} during '{en}'",f"sig:evwin_{eid.lower()}{sfx}",art+", triumphant mood"); nw+=1
    if alt:
        add(f"ACH_EV_{eid}_ALT","사건","l",alt[0],alt[1],f"역사를 바꾼다: {alt[0]}",f"Change history: {alt[1]}",f"sig:evalt_{eid.lower()}",art+", golden hopeful light"); na+=1
ERAS=[("SEJONG","세종","Sejong",1418,1452),("SEJO","세조·성종","Sejo & Seongjong",1453,1494),("YEONSAN","연산·중종","Yeonsan & Jungjong",1495,1566),
      ("IMJIN","임진·정유","Imjin & Jeongyu",1567,1607),("GWANGHAE","광해·인조","Gwanghae & Injo",1608,1674),("SUKJONG","숙종~영조","Sukjong to Yeongjo",1675,1776),
      ("JEONGJO","정조·순조","Jeongjo & Sunjo",1777,1863),("GAEHWA","개화기","The Enlightenment Era",1864,1893),("EMPIRE","대한제국","The Korean Empire",1894,1910)]
for k,ko,en,a,b in ERAS:
    add(f"ACH_ERA_{k}_IN","시대","n",f"{ko} 시대로",f"Into the {en} Era",f"{ko} 시대({a}~{b})를 산다",f"Live in the {en} era ({a}-{b})",f"era_in:{a}-{b}","panorama of Joseon town life in the "+en+" era")
    add(f"ACH_ERA_{k}_OUT","시대","r",f"{ko} 시대를 살아남다",f"Survive the {en} Era",f"{ko} 시대 끝({b}년)까지 살아남는다",f"Live through the end of the {en} era ({b})",f"era_out:{a}-{b}","sunset over a Joseon town at the end of the "+en+" era")
print('사건', len(E), '승리', nw, '역사', na, '합', len(R))
JOBS=[("none","무능력자","Ne'er-do-well"),("parttime","알바생","Part-timer"),("housewife","주부","Homemaker"),("hostess","술집여성","Tavern Hostess"),
 ("wood","나무꾼","Woodcutter"),("porter","지게꾼","Porter"),("peddler","보부상","Peddler"),("barowner","술집주인","Tavern Owner"),("shop","상점주인","Shopkeeper"),("gambler","노름판주인","Gambling Den Owner"),("lender","쩐주","Moneylender"),
 ("sailor","선원","Sailor"),("captain","선장","Captain"),("chem","화학자","Chemist"),("phys","물리학자","Physicist"),("eng","공학자","Engineer"),("craft","세공기술자","Artisan"),("physio","생리학자","Physiologist"),("bio","생물학자","Biologist"),("animal","축산학자","Animal Scientist"),("agri","농학자","Agronomist"),
 ("doctor","의사","Doctor"),("memory","완전기억자","Total Recall"),("martial","무술가","Martial Artist"),("tiger","호랑이사냥꾼","Tiger Hunter"),("sword","검객","Swordsman"),("taoist","도사","Taoist Adept"),("boxer","권술가","Boxer"),("fighter","무투가","Brawler"),("thug","깡패","Thug"),("conman","사기꾼","Con Artist"),
 # 1123: 설계 뒤에 생긴 직업 12가지 (설계 문서 규칙: 생기면 직업마다 2장씩)
 ("trainer","조련사","Animal Trainer"),("interp","통역사","Interpreter"),("cook","요리사","Cook"),("singer","소리꾼","Pansori Singer"),("painter","화가","Painter"),("shaman","무속인","Shaman"),
 ("thief","밤도둑","Night Thief"),("police","경찰","Police Officer"),("monk","스님","Monk"),("haenyeo","해녀","Haenyeo Diver"),("swordsman","도술가","Blade Master"),("explorer","탐험가","Explorer")]
assert len(JOBS)==43
for pid,ko,en in JOBS:
    add(f"ACH_JOB_{pid.upper()}_1","직업","n",f"{ko} 입문",f"{en}: Novice",f"{ro(ko)} 1년을 산다",f"Live one year as a {en}",f"prof1:{pid}",f"a modern-dressed young man working as a {en} in a Joseon town")
    add(f"ACH_JOB_{pid.upper()}_M","직업","l",f"{ko} 달인",f"{en}: Master",f"{ro(ko)} 엔딩을 본다",f"Reach an ending as a {en}",f"profEnd:{pid}",f"a celebrated {en} honored by townsfolk in Joseon, golden light")
O=[("인물","ACH_MEET_SEJONG","세종 알현","Audience with Sejong","세종대왕을 만난다","Meet King Sejong","sig:meet_sejong","r","an audience before a kind scholar king"),
("인물","ACH_HIRE_JANG","장영실 등용","Recruit Jang Yeong-sil","장영실을 가신으로 들인다","Recruit Jang Yeong-sil","sig:hire_jangyeongsil","r","an inventor with gears and a water clock model"),
("인물","ACH_FIGHT_WITH_YI","이순신과 함께","Beside Admiral Yi","이순신과 같은 전투에서 싸운다","Fight in the same battle as Admiral Yi","sig:fight_with_yisunsin","r","an admiral on the deck of a panokseon"),
("인물","ACH_HIRE_JEONG","정약용 등용","Recruit Jeong Yak-yong","정약용을 가신으로 들인다","Recruit Jeong Yak-yong","sig:hire_jeongyakyong","r","a scholar with fortress blueprints"),
("인물","ACH_HIRE_IGAHWAN","이가환 등용","Recruit Yi Ga-hwan","이가환을 가신으로 들인다","Recruit Yi Ga-hwan","sig:hire_igahwan","r","a scholar among stacks of books"),
("인물","ACH_HIRE_HAMEL","하멜 가신","Hamel the Retainer","하멜을 가신으로 들인다","Take Hamel as a retainer","sig:hire_hamel","r","a Dutch sailor in Joseon clothes"),
("인물","ACH_MEET_YUGWANSUN","유관순 만나기","Meet Yu Gwan-sun","유관순을 만난다","Meet Yu Gwan-sun","sig:meet_yugwansun","r","a young woman with a flag on a hill at dawn"),
("인물","ACH_MEET_AHN","안중근 만나기","Meet Ahn Jung-geun","안중근을 만난다","Meet Ahn Jung-geun","sig:meet_ahnjunggeun","r","a determined man in a winter coat at a station"),
("인물","ACH_PATRIOTS_10","독립운동가 10명","Ten Patriots","독립운동가 10명을 만난다","Meet ten independence activists","sig:patriots_10","r","ten figures standing together under a flag"),
("인물","ACH_PEOPLE_50","역사 인물 50명","Fifty Historic Figures","역사 인물 50명을 만난다","Meet fifty historic figures","sig:people_50","r","a gallery of portrait scrolls in a hall"),
("출세","ACH_FIRST_OFFICE","첫 벼슬","First Office","참봉(종9품) 이상 벼슬을 받는다","Gain the rank of Chambong or higher","rank:2","r","a newly appointed official in a black hat bowing"),
("출세","ACH_TOP_EXAM","장원 급제","Top of the Exam","과거에서 장원을 한다","Place first in the state exam","sig:exam_top","r","a scholar receiving a flower hat after the exam"),
("출세","ACH_MINISTER","정승","Chief State Councillor","영의정에 오른다","Become Chief State Councillor","rank:7","r","a high minister in red robes in a court hall"),
("출세","ACH_THRONE","왕위에 오르기","Ascend the Throne","국왕이 된다","Become king","rank:8","l","a throne with a folding screen of sun moon and five peaks"),
("출세","ACH_LEVEL_100","레벨 100","Level 100","능력치 하나를 100까지 올린다","Raise any stat to 100","stat:100","r","a man training at dawn on a mountain ridge"),
("전투","ACH_FIRST_WIN","첫 승리","First Victory","전투에서 처음 이긴다","Win your first battle","sig:battle_win","r","a small band raising banners after a skirmish"),
("전투","ACH_10K_WIN","1만 대 1만 승리","Ten Thousand Strong","1만 명이 넘는 군대끼리의 전투에서 이긴다","Win a battle with over ten thousand on each side","sig:battle_10k","r","two vast armies on a wide plain"),
("전투","ACH_FLAWLESS","작은 손실의 승리","Victory at Small Cost","아군 손실 10% 아래로 이긴다","Win losing under 10% of your troops","sig:battle_flawless","r","an orderly army marching home intact"),
("전투","ACH_SIEGE_TAKE","공성 함락","Take the Fortress","성을 쳐서 함락한다","Capture a walled fortress","sig:siege_take","r","ladders on stone walls, gate broken"),
("전투","ACH_SIEGE_HOLD","수성 성공","Hold the Walls","성을 지켜 낸다","Defend a fortress successfully","sig:siege_hold","r","defenders on walls as attackers retreat"),
("전투","ACH_LONE_100","★ 혼자 100명","★ One Against a Hundred","총대장 혼자 100명을 벤다","Your commander alone strikes down 100 foes","sig:lone_100","h","a lone swordsman in a field of fallen banners"),
("바다","ACH_FIRST_BOARD","첫 상륙전","First Boarding","적 배를 빼앗는다","Capture an enemy ship","sig:board_ship","r","sailors boarding a ship with hooks"),
("바다","ACH_TURTLE_SHIP","거북선 건조","Build a Turtle Ship","거북선을 짓는다","Build a turtle ship","sig:build_turtle","r","a turtle ship in a shipyard"),
("바다","ACH_OVERSEAS_WIN","바다 건너 원정 승리","Victory Overseas","바다 건너 원정에서 이긴다","Win an overseas expedition","sig:overseas_win","r","fleet landing on a foreign shore"),
("기술","ACH_FIRST_TECH","첫 기술","First Invention","현대 기술 하나를 되살린다","Revive your first modern technology","tech:1","n","a workbench with a first prototype at the academy"),
("기술","ACH_STEAM","증기기관","The Steam Engine","증기기관을 만든다","Build the steam engine","sig:tech_steam","r","a steam engine puffing in a Joseon workshop"),
("기술","ACH_INDUSTRY","산업 기술 모두","All Industry","산업 갈래 기술을 모두 익힌다","Learn every industry technology","sig:tech_industry_all","r","smokestacks over a Joseon town"),
("기술","ACH_SATELLITE","인공위성 발사","Satellite Launch","인공위성을 쏘아 올린다","Launch a satellite","sig:tech_satellite","l","a rocket rising above hanok roofs at night"),
("기술","ACH_TECH_3DAY","★ 하루에 기술 3개","★ Three in a Day","서원에서 하루에 기술 3개를 되살린다","Revive three technologies in one day","sig:tech_3day","h","a scholar surrounded by three glowing inventions"),
("재물","ACH_MILLION","100만 냥","A Million Nyang","100만 냥을 모은다","Hold one million nyang","money:1000000","r","chests overflowing with coins in a storehouse"),
("재물","ACH_FIRST_TRADE","해외 교역 첫 성공","First Overseas Trade","해외 교역에 처음 성공한다","Complete your first overseas trade","sig:trade_overseas","r","merchant ship unloading goods at a foreign port"),
("재물","ACH_GAMBLE_BUST","★ 전 재산 잃기","★ Lost It All","노름판에서 전 재산을 잃는다","Lose everything at the gambling den","sig:gamble_bust","h","an empty purse on a gambling mat"),
("탐험","ACH_FOG_50","구름 걷힌 땅 50%","Half the Map","세계지도 구름을 절반 걷는다","Clear half of the world map","sig:fog_50","r","a map with clouds parting"),
("탐험","ACH_FOUND_TOWN","새 고을 세우기","Found a Town","새 고을을 세운다","Found a new town","sig:found_town","r","settlers raising the first house in a valley"),
("탐험","ACH_TIGER_ESCAPE","★ 호랑이에게서 살아남기","★ Escaped the Tiger","호랑이에게 쫓기다 살아남는다","Survive being chased by a tiger","sig:tiger_escape","h","a man running through a bamboo forest, tiger shadow far behind"),
("엔딩","ACH_UNIFY_JOSEON","조선 통일","Unify Joseon","조선 모든 고을을 다스린다","Rule every town in Joseon","sig:unify_joseon","l","a map of Korea with every town flying one banner"),
("엔딩","ACH_UNIFY_EASTASIA","동아시아 통일","Master of East Asia","「동아시아의 패자」 엔딩을 본다","Reach the 'Master of East Asia' ending","end:동아시아의 패자","l","banners over Korea China and Japan on a sea map"),
("엔딩","ACH_CULTURE_WIN","문화 승리","Cultural Victory","문화 승리를 거둔다","Achieve a cultural victory","sig:culture_win","l","a grand festival with music and dance in a palace square"),
("엔딩","ACH_FIRST_RUN","1회차 끝내기","First Life Complete","처음으로 엔딩을 본다","Reach any ending for the first time","end:*","r","an old man looking over a sunset town"),
("엔딩","ACH_ALL_RUNS","5회차 모두 열기","All Five Lives","5회차 직업까지 모두 연다","Unlock the jobs of all five lives","sig:runs_5","l","five lanterns lit in a row"),
("엔딩","ACH_HELL_UNIFY","★ 헬 난이도 통일","★ Unify on Hell","헬 난이도로 조선을 통일한다","Unify Joseon on Hell difficulty","sig:hell_unify","h","a battered banner on a burning fortress at dawn, triumphant"),
]
assert len(O)==41, len(O)
for cat,id,ko,en,cko,cen,trig,g,art in O: add(id,cat,g,ko,en,cko,cen,trig,art)
print('전체',len(R))
ids=[r[0] for r in R]; assert len(set(ids))==len(ids)
with open('/home/claude/ach/ach_cards.tsv','w',encoding='utf-8',newline='') as f:
    f.write('# 업적 카드 230장 (build_ach.py 가 만든 것) — id\tcat\tgrade(n보통 r귀함 l전설 h숨은)\tko\ten\tcond_ko\tcond_en\ttrig\tart\n')
    w=csv.writer(f,delimiter='\t',lineterminator='\n',quoting=csv.QUOTE_NONE,escapechar='\\'); w.writerows(R)
from collections import Counter; print(Counter(r[2] for r in R)); print(Counter(r[1] for r in R))
print('신호 필요', sum(r[7].startswith('sig:') for r in R))
