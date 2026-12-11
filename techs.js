/* 조선입지전 — 기술 트리 (빅토리아3식 생활·군사·사회 3갈래 × 문명5식 8시대) */
'use strict';
const TFIELDS=[
 ['agri','농업','윤작법,퇴비 제조,이앙법|수리 관개,종자 선별,구황작물 보급|저수지 축조,이모작,황무지 개간|상품작물,계단식 논,농서 편찬|화학비료 시비,개량 쟁기,병충해 방제|농업 기계,품종 개량,대규모 간척|트랙터 보급,합성 질소 비료,녹색혁명|유전 육종,정밀 농업,수경 재배'],
 ['animal','축산','소 사육,양계,양잠|말 목장,가축 질병 관리,사료 개량|양돈,낙농,군마 육성|우량 종축,축사 위생,가죽 가공|인공 수정,가축 백신,냉장 육류|사료 공장,대량 양계,수의학|축산 기계화,유제품 가공,가축 유전학|배아 이식,친환경 축산,사료 효율학'],
 ['med','의학','침구술,약초학,상처 봉합|산파술,검역,한약 표준화|해부학,소독법,의서 편찬|위생학,마취법,병원 제도|세균학,공중 보건,X선 진단|항생제 대량생산,수혈,정신의학|예방 접종 체계,정밀 외과,전염병 퇴치|유전자 치료,장기 이식,국민 건강보험'],
 ['bio','생물','박물학,식물 분류,곤충 관찰|현미경 관찰,미생물 발견,발효학|세포설,해양 생물학,생태 조사|유전 법칙,진화론,생리학|효소학,면역학,영양학|생화학,바이러스학,유전학|DNA 구조,분자 생물학,생명 공학|유전체 해독,합성 생물학,줄기세포'],
 ['chem','화학','잿물 정제,천연 염색,증류법|초석 제조,도료,유리 용해|금속 정련,산 제조,화약 배합|소다 공업,표백,비누 대량생산|석탄 화학,합성 염료,화학 분석|폭약 공업,셀룰로이드,시멘트|석유 정제,합성 고무,플라스틱|고분자 화학,반도체 소재,촉매 공정'],
 ['phys','물리','천문 관측,역법,측우기|해시계와 물시계,지렛대 원리,광학|진자 운동,역학 법칙,기압계|열역학,전기 실험,자기학|전자기 유도,발전기,전신 원리|전파,방사능,상대성 이론|양자 역학,핵물리,트랜지스터|레이저,위성 통신,핵융합 연구'],
 ['eng','공학','목조 건축,도르래,물레방아|석축 성곽,교량 가설,거중기|운하 굴착,제방 축조,광산 개발|증기 펌프,공작 기계,표준 부품|철도 부설,철교,터널 굴착|내연기관,전력망,철근 콘크리트|자동차,항공기,고속도로,지하철|컴퓨터,로봇 공학,고속철도'],
 ['craft','세공','금속 상감,나전칠기,옥 세공|가마 개량,청자 재현,백자|정밀 주조,렌즈 연마,금속 활자|태엽 장치,정밀 측정,기계 조각|유리 공예,은도금,표준 나사|정밀 기어,광학 렌즈,사진기|전자 부품,정밀 금형,미세 가공|나노 가공,정밀 반도체,입체 인쇄'],
 ['biz','상업','장시 발달,보부상단,객주와 여각|어음,상평통보,공인 제도|도고 상업,해상 교역,상단 연합|은행 설립,주식회사,보험|상품 거래소,국제 무역,관세 제도|중앙은행,백화점,광고|대량 유통,신용 제도,다국적 기업,무상생활비|전자 상거래,금융 공학,세계 시장,로봇 노동'],
 ['mil','군사','궁술 훈련,진법,봉수|화차,신기전,성곽 방어|조총 도입,훈련도감,포수 양성|불랑기포,비격진천뢰,별기군|강선포,근대 군제,참모 본부|기관포,철조망,참호전|전차,군용 항공,무선 지휘|미사일,레이더,정밀 유도'],
 ['sea','항해','판옥선,조운,연안 항해|거북선,나침반 항해,해도 제작|대형 범선,원양 항해,조선소|천측 항법,해군 제도,항만 축조|기선,철선,해저 측량|어뢰,잠수함,무선 함대|항공모함,수중 음파 탐지,대형 유조선|컨테이너선,위성 항법,해양 플랜트'],
 ['adm','행정','호패법,향약,경국대전|대동법,균역법,양전 사업|탕평책,암행어사,호적 정비|근대 관제,우정국,통계국|지방 자치,근대 법전,경찰 제도|의회 제도,공무원 시험,사회 보장|계획 경제,행정 전산,국제 기구,무상급식|전자 정부,복지 국가,세계 연방 구상,무상거주'],
 ['edu','교육','훈민정음,서당 교육,성균관|집현전,규장각,향교 확충|실학,백과사전 편찬,지도 제작|신식 학당,여성 교육,교과서|의무 교육,사범 학교,대학 설립|연구소,학술원,기술 학교|과학 기술원,평생 교육,유학생 파견|인공지능 연구,원격 교육,세계 학술망,철인정치'],
 ['food','먹거리','국밥 장국,떡방아,장 담그기|김치 개량,막걸리 양조,두부 제조|고추 재배,냉면,약과|제빵,커피 볶기,통조림|라면 제조,분식 조리법,아이스크림|식품 공장,냉장 유통,제과 공장|프랜차이즈,배달 체계,편의 식품|배양육,음식 인쇄,식량 자급 도시'],
 ['arch','건축','온돌 구들,초가 이엉,기와 굽기|한옥 목구조,회벽 미장,뒷간 개량|벽돌 굽기,이층 누각,하수 도랑|양옥 건축,유리 창호,실내 화장실|연탄,상수도,수세식 변기|아파트,보일러 난방,엘리베이터,주차장|고층 빌딩,냉난방 설비,단열 주택,공항|스마트 홈,친환경 건축,모듈러 주택'],
 ['cul','문화','판소리,탈춤,풍속화|시조 문학,한글 소설,서예|궁중 음악,연등회,출판 문화|신문 발행,신극,사진술|근대 문학,영화,라디오 방송|대중 음악,텔레비전,체육 진흥,해외여행|세계 박람회,관광 산업,문화 외교,K-POP|한류,인터넷 문화,세계 문화 수도,K-툰'],
];
const TFX={agri:{city:{agri:1}},animal:{city:{agri:0.5},mil:0.003},med:{city:{san:1}},bio:{city:{san:0.5},rs:0.003},chem:{city:{biz:0.5},mil:0.003},phys:{rs:0.005},eng:{city:{road:1,biz:0.3}},craft:{city:{biz:0.6}},biz:{trade:0.006,tax:0.004},mil:{mil:0.012},sea:{sea:0.01,mil:0.004},adm:{tax:0.008,city:{mind:0.3}},edu:{city:{edu:1},rs:0.004},cul:{city:{mind:0.6}},food:{city:{agri:0.4,mind:0.4}},arch:{city:{san:0.6,mind:0.3}}};
const TIER2_COST=[0,30,45,70,100,140,190,250,330];
const ERA_N=['','조선 전기','조선 중기','조선 후기','개항기','근대','산업화','현대','미래'];
Object.assign(FIELD_N,{adm:'행정',edu:'교육',cul:'문화',food:'먹거리',arch:'건축'});
// 3갈래: 갈래마다 분야(가로줄)가 있고, 시대마다 개념 3개가 차례로 이어진다
const TCATS=[['prod','생활',['agri','animal','food','arch','chem','eng','craft']],['mil','군사',['mil','sea']],['soc','사회',['biz','adm','edu','cul','med','bio','phys']]];
const FIELD_CAT={};for(const[c,,fs]of TCATS)for(const f of fs)FIELD_CAT[f]=c;
// 핵심 기술이 놓일 분야 (없으면 첫 분야)
const CORE_LANE={gunpowder:'mil',rifle:'mil',mg:'mil',crossbow:'mil',ironclad:'sea',steamship:'sea',firstaid:'med',smallpox:'med',vaccine:'med',penicillin:'med',telegraph:'phys',electric:'phys',industry:'biz',printing:'edu',abacus:'biz',road:'eng',railroad:'eng',steam:'eng',well:'eng',waterwheel:'agri',furnace:'eng',clock:'craft',glass:'craft',jewel:'craft',breed:'animal',potato:'agri',compost:'agri',fertilizer:'agri',salt:'chem',soap:'chem',distill:'chem',match:'chem',cart:'eng'};
const CORE_ERA=[0,1,3,4,5];
// 발명품이 나오는 기술: 개념 이름 → 발명품 이름 (여기 없는 개념은 발명품 없이 효과만 준다)
const GEN_PROD={
 '퇴비 제조':'퇴비','화학비료 시비':'복합 비료','개량 쟁기':'개량 쟁기','농업 기계':'탈곡기','트랙터 보급':'트랙터','품종 개량':'개량 볍씨','합성 질소 비료':'질소 비료','수경 재배':'수경 재배기',
 '가죽 가공':'가죽 마구','가축 백신':'가축 백신','냉장 육류':'냉장육','사료 공장':'배합 사료','유제품 가공':'분유',
 '침구술':'침','약초학':'환약','상처 봉합':'구급 붕대','한약 표준화':'청심환','소독법':'소독약','마취법':'마취약','X선 진단':'X선 기계','항생제 대량생산':'설파제','예방 접종 체계':'예방 주사','정밀 외과':'수술 도구',
 '현미경 관찰':'현미경','발효학':'누룩','영양학':'영양제',
 '잿물 정제':'잿물','천연 염색':'쪽빛 염료','증류법':'소주','초석 제조':'초석','도료':'옻칠 도료','유리 용해':'유리 그릇','금속 정련':'정련 구리','산 제조':'황산','화약 배합':'화약','소다 공업':'소다','표백':'표백 면포','석탄 화학':'코크스','합성 염료':'합성 염료','폭약 공업':'다이너마이트','셀룰로이드':'셀룰로이드 빗','시멘트':'시멘트','석유 정제':'등유','합성 고무':'고무','플라스틱':'플라스틱 그릇','반도체 소재':'실리콘 웨이퍼',
 '천문 관측':'망원경','역법':'시계','측우기':'도량형 표준기','해시계와 물시계':'앙부일구','기압계':'기압계','발전기':'발전기','전파':'무선 전신기','트랜지스터':'트랜지스터 라디오','레이저':'레이저','위성 통신':'위성 전화',
 '도르래':'도르래','거중기':'거중기','증기 펌프':'증기 펌프','공작 기계':'선반 기계','표준 부품':'표준 부품','내연기관':'내연기관','항공기':'비행기','컴퓨터':'컴퓨터','로봇 공학':'로봇',
 '금속 상감':'상감 그릇','나전칠기':'나전칠기','옥 세공':'옥 장신구','청자 재현':'청자','백자':'백자','정밀 주조':'놋그릇','렌즈 연마':'돋보기','금속 활자':'금속 활자','태엽 장치':'태엽 인형','유리 공예':'유리 공예품','은도금':'은도금 식기','표준 나사':'나사','정밀 기어':'톱니바퀴','광학 렌즈':'쌍안경','사진기':'사진기','전자 부품':'전자 부품','정밀 반도체':'반도체 칩','입체 인쇄':'3D 프린터',
 '화차':'화차','신기전':'신기전','불랑기포':'불랑기포','비격진천뢰':'비격진천뢰','강선포':'강선포','기관포':'기관포','철조망':'철조망','전차':'전차','군용 항공':'전투기','무선 지휘':'무전기','미사일':'미사일','레이더':'레이더','정밀 유도':'유도탄',
 '나침반 항해':'나침반','해도 제작':'해도','어뢰':'어뢰','잠수함':'잠수함','수중 음파 탐지':'음파 탐지기',
 '지도 제작':'지도','백과사전 편찬':'백과사전','교과서':'교과서',
 '국밥 장국':'국밥','떡방아':'떡','장 담그기':'된장','김치 개량':'김치','막걸리 양조':'막걸리','두부 제조':'두부','고추 재배':'고추장','냉면':'냉면','약과':'약과','제빵':'빵','커피 볶기':'원두','통조림':'통조림','라면 제조':'라면','아이스크림':'아이스크림','제과 공장':'과자','편의 식품':'도시락','배양육':'배양육',
 '기와 굽기':'기와','벽돌 굽기':'벽돌','유리 창호':'유리창','연탄':'연탄','수세식 변기':'수세식 변기','보일러 난방':'보일러',
 '풍속화':'풍속화','한글 소설':'한글 소설책','서예':'서예 족자','연등회':'연등','신문 발행':'신문','영화':'영화 필름','라디오 방송':'라디오','대중 음악':'음반','텔레비전':'텔레비전'};
const CORE_PROD={abacus:'주판',waterwheel:'양수기',smallpox:'두묘',firstaid:'구급 상자',gunpowder:'화약 무기',road:'마차',vaccine:'백신',steam:'증기기관',telegraph:'전신기',electric:'전구',mg:'기관총'};
// 학문 갈래: 발명품 대신 서원 과학치를 올린다
const SCI_LANES=['edu','bio','phys'],SCI_EXTRA=['농서 편찬','의서 편찬','해부학'];
const OLD_PROD={},OLD_NAME={};
// 값나가는 기구는 재료비·시세를 따로 정한다
const PROD_PRICE={'주판':[20,130],'망원경':[120,600],'시계':[60,380],'도량형 표준기':[40,220],'현미경':[150,700],'앙부일구':[50,260],'지도':[30,180],'백과사전':[60,320],'나침반':[20,120],'해도':[25,150],'거중기':[200,900],'트랙터':[900,3500]};
const CORE_ORIG=TECHS.map(t=>({...t,f:[...t.f],req:t.req?[...t.req]:undefined,prod:t.prod?{...t.prod}:undefined}));
const CHAINS={};
(function(){
  for(const t of TECHS){t.sp=true;t.t=CORE_ERA[t.t]||t.t;t.lane=CORE_LANE[t.id]||t.f[0];t.cat=FIELD_CAT[t.lane];}
  TECHS.push({id:'cart',n:'수레 제작',f:['eng'],t:1,sp:true,lane:'eng',cat:'prod',req:[],d:'튼튼한 짐수레를 만든다. 수레 한 대마다 짐을 1000개 더 실을 수 있다.',prod:{n:'수레',cost:60,price:220}});
  TECHS.push({id:'crossbow',n:'연노',f:['mil'],t:1,sp:true,lane:'mil',cat:'mil',req:[],d:'화살을 연달아 쏘는 쇠뇌. 만든 연노로 무장하면 전투에서 강하다.',mil:0.05,prod:{n:'연노',cost:120,price:900}});
  const core=TECHS.slice();
  for(const[cat,,fs]of TCATS)fs.forEach((fid,li)=>{const src=TFIELDS.find(x=>x[0]===fid);const fn=src[1];const fx=TFX[fid];CHAINS[fid]=[];let prev=null;
    src[2].split('|').forEach((tier,ei)=>{const E=ei+1;tier.split(',').forEach((concept,j)=>{const id=`${fid}_${E}_${j}`;
      const t={id,n:concept,f:[fid],t:E,lv:0,j,lane:fid,cat,req:prev?[prev]:[],d:`${ERA_N[E]} · ${fn}`,gen:true};
      if(j===0&&E>1&&li>0)t.req.push(`${fs[li-1]}_${E-1}_2`);
      const k=4;if(fx.city){t.city={};for(const[a,v]of Object.entries(fx.city))t.city[a]=+(v*k).toFixed(2);}for(const key of['mil','rs','trade','tax','sea'])if(fx[key])t[key]=+(fx[key]*k).toFixed(4);
      TECHS.push(t);TECH[id]=t;CHAINS[fid].push(id);prev=id;});});});
  // 축산 조선 전기: 소 사육 → 양돈 → 양계 → 양잠 (조선 후기의 양돈은 양봉으로)
  {const pig={id:'animal_1_3',n:'양돈',f:['animal'],t:1,lv:0,j:1,lane:'animal',cat:'prod',req:['animal_1_0'],d:`${ERA_N[1]} · 축산 · 돼지를 길러 고기와 거름을 얻는다`,gen:true,city:{agri:2},mil:0.006};
   TECHS.push(pig);TECH[pig.id]=pig;const L=CHAINS.animal;L.splice(1,0,pig.id);TECH.animal_1_1.j=2;TECH.animal_1_2.j=3;TECH.animal_1_1.req=['animal_1_3'];
   const old3=TECH.animal_3_0;if(old3&&old3.n==='양돈'){old3.n='양봉';old3.d=`${ERA_N[3]} · 축산 · 벌을 쳐 꿀과 밀랍을 얻는다`;}}
  // 탈것: 자전거는 처음부터, 증기기관·내연기관·전력망을 마치면 기관별 탈것을 만든다
  if(TECH.eng_7_0&&TECH.eng_7_0.n==='자동차')TECH.eng_7_0.n='자동차 대량생산';
  for(const v of[
    {id:'snack',n:'분식집',lane:'food',t:1,req:['food_1_1','food_1_2'],d:'떡볶이·김밥·순대를 파는 미래의 분식집. 고을에 세우면 매일 돈이 들어오고 굶주림(기아)이 줄어든다.',prod:{n:'김밥',cost:3,price:18}},
    {id:'conv',n:'24시간 편의점',lane:'food',t:1,req:['snack'],d:'밤낮없이 여는 가게. 고을에 세우면 매일 돈이 들어오고 민심이 오른다.',prod:{n:'삼각김밥',cost:4,price:22}},
    {id:'saltmake',n:'소금 제조',lane:'food',t:1,req:[],d:'바닷물을 염전에 가두어 햇볕에 말린 천일염을 만든다. 장터에 내다 팔면 꾸준히 팔린다.',prod:{n:'천일염',cost:4,price:24}},
    {id:'sugar',n:'설탕 제조',lane:'food',t:2,req:[],d:'사탕수수·사탕무즙을 졸여 설탕을 만든다. 귀한 단맛이라 비싸게 팔린다.',prod:{n:'설탕',cost:12,price:70}},
    {id:'seasoning',n:'조미료 제조',lane:'food',t:3,req:['saltmake'],d:'다시마·멸치·콩을 우려 졸인 맛가루. 음식 맛을 살려 잘 팔린다.',prod:{n:'조미료',cost:10,price:60}},
    {id:'colorwear',n:'색깔옷 짓기',lane:'chem',t:1,req:['chem_1_1'],d:'천연 염료로 물들인 색동옷·쪽빛 저고리를 짓는다. 비싸게 팔리고, 몸에 지니면 매력이 오른다.',prod:{n:'색동옷',cost:20,price:110}},
    {id:'nylon',n:'나일론 섬유',lane:'chem',t:5,req:['chem_5_1'],d:'합성 염료와 함께 나온 질긴 합성 섬유로 옷을 짓는다. 가볍고 질겨 잘 팔린다.',prod:{n:'나일론 옷',cost:60,price:300}},
    {id:'cotton',n:'목화 재배',lane:'agri',t:1,req:[],d:'목화를 길러 솜과 무명(면포)을 얻는다. 온실에서 면포를 기를 수 있다.'},
    {id:'tobacco',n:'담배 재배',lane:'agri',t:3,req:[],d:'담배를 들여와 기른다. 비싸게 팔리는 기호품. 온실에서 담배를 기를 수 있다.'},
    {id:'teafarm',n:'차 재배',lane:'agri',t:3,req:[],d:'차나무를 길러 찻잎을 딴다. 온실에서 차를 기를 수 있다.'},
    {id:'herbfarm',n:'약초 재배',lane:'agri',t:3,req:[],d:'산에서 캐던 약초를 밭에서 기른다. 온실에서 약재를 기를 수 있다.'},
    {id:'ginsengfarm',n:'인삼 재배',lane:'agri',t:4,req:['herbfarm'],d:'산삼 씨앗을 밭에 심어 인삼을 기른다. 온실에서 인삼을 기를 수 있다.'},
    {id:'orchard',n:'과수원',lane:'agri',t:4,req:[],d:'사과·배·감나무를 심어 과일을 거둔다. 온실에서 과일을 기를 수 있다.'},
    {id:'greenhouse',n:'유리 온실',lane:'agri',t:5,req:['glass'],d:'유리로 지은 온실. 날씨와 땅을 가리지 않고 연구한 어떤 작물이든 기른다 (최대 100개).'},
    {id:'bicycle',n:'자전거',t:1,req:[],d:'발로 굴리는 두 바퀴 탈것. 지니고 다니면 길이 빨라진다.',prod:{n:'자전거',cost:30,price:120}},
    {id:'steamcart',n:'증기 수레',t:4,req:['steam'],d:'증기기관으로 굴러가는 짐수레. 짐을 많이 싣고 빨리 간다.',prod:{n:'증기 수레',cost:300,price:1200}},
    {id:'motorbike',n:'오토바이',t:6,req:['eng_6_0'],d:'내연기관 두 바퀴 탈것. 아주 빠르다.',prod:{n:'오토바이',cost:250,price:900}},
    {id:'car',n:'자동차 제조',t:6,req:['eng_6_0'],d:'내연기관 자동차. 사람 넷을 태우고 빠르게 달린다.',prod:{n:'자동차',cost:800,price:3000}},
    {id:'truck',n:'트럭',t:6,req:['eng_6_0'],d:'내연기관 화물차. 짐과 병사를 잔뜩 싣는다.',prod:{n:'트럭',cost:1200,price:4200}},
    {id:'ebike',n:'전기 자전거',t:6,req:['eng_6_1'],d:'전기로 달리는 자전거.',prod:{n:'전기 자전거',cost:150,price:600}},
    {id:'ecar',n:'전기차',t:6,req:['eng_6_1'],d:'전기로 달리는 자동차. 가장 빠르다.',prod:{n:'전기차',cost:1000,price:3800}},
    {id:'etruck',n:'전기 트럭',t:6,req:['eng_6_1'],d:'전기로 달리는 화물차.',prod:{n:'전기 트럭',cost:1500,price:5200}}]){
    const t={f:[v.lane||'eng'],sp:true,lane:'eng',cat:'prod',veh:!v.lane,...v};TECHS.push(t);TECH[t.id]=t;core.push(t);}
  for(const t of core){TECH[t.id]=t;const gate=`${t.lane}_${t.t}_0`;t.req=[...(t.req||[])];if(t.id!=='cart'&&t.id!=='crossbow'&&t.id!=='bicycle'&&!t.veh&&TECH[gate]&&!t.req.includes(gate))t.req.push(gate);}
  {const g=TECH['mil_3_0'];if(g){g.d+=' · 만든 조총으로 무장할 수 있다.';g.prod={n:'조총',cost:40,price:150};}}
  if(TECH.rifle)TECH.rifle.prod={n:'강선 소총',cost:80,price:300};
  // 예전에는 모든 기술이 같은 이름의 발명품을 만들었다. 그 값은 옛 저장을 돈으로 돌려주는 데만 쓴다
  {const used=new Set(TECHS.filter(t=>t.prod).map(t=>t.prod.n));
   for(const t of TECHS){if(t.prod){OLD_PROD[t.prod.n]={c:t.prod.cost,p:t.prod.price};OLD_NAME[t.id]=t.prod.n;continue;}let n=t.n;if(used.has(n))n=n+'('+(FIELD_N[t.lane]||'')+')';used.add(n);const cost=Math.round(t.sp?8*t.t:5*t.t*(1+0.3*(t.j||0)));OLD_PROD[n]={c:cost,p:Math.round(cost*3.6+10)};OLD_NAME[t.id]=n;}}
  // 이제는 손에 잡히는 물건이 나오는 기술만 발명품을 만든다. 학문·제도·기법은 효과만 준다
  if(TECH.clock&&TECH.clock.prod)TECH.clock.prod.n='회중시계';
  const used=new Set(TECHS.filter(t=>t.prod).map(t=>t.prod.n));
  for(const t of TECHS){if(t.prod)continue;const n=t.sp?CORE_PROD[t.id]:GEN_PROD[t.n];
    if(!n){if(SCI_LANES.includes(t.lane)||SCI_EXTRA.includes(t.n))t.sci=4+t.t;continue;}
    if(used.has(n))continue;used.add(n);const cost=Math.round(t.sp?8*t.t:5*t.t*(1+0.3*(t.j||0)));t.prod={n,cost,price:Math.round(cost*3.6+10)};if(PROD_PRICE[n])t.prod={n,cost:PROD_PRICE[n][0],price:PROD_PRICE[n][1]};
    if(SCI_LANES.includes(t.lane))t.sci=2+Math.round(t.t/2);}
  if(TECH.cul_1_1)TECH.cul_1_1.d+=' · 발명품 대신 공연장 정기 공연이 좋아진다 (민심 +1 · 공연장 수입 +20%)';
  if(TECH.phys_1_0)TECH.phys_1_0.d+=' · 망원경을 만들어 서원에 들이면 과학치가 오른다';
  if(TECH.phys_1_1)TECH.phys_1_1.d+=' · 해와 달의 움직임을 셈해 시계를 만든다';
  if(TECH.phys_1_2){TECH.phys_1_2.d+=' · 자·되·저울을 하나로 맞춘 도량형 표준기를 만든다. 서원 과학치와 고을 장사에 보탬';TECH.phys_1_2.trade=(TECH.phys_1_2.trade||0)+0.01;}
  // 분야 줄 순서: 개념 + 핵심 기술을 시대 순으로
  for(const t of core){(CHAINS[t.lane]=CHAINS[t.lane]||[]).push(t.id);}
  for(const f in CHAINS)CHAINS[f].sort((a,b)=>TECH[a].t-TECH[b].t||(TECH[a].sp?1:0)-(TECH[b].sp?1:0)||(TECH[a].j||0)-(TECH[b].j||0));
  // 퇴비·윤작은 소 사육(거름)과 잇고, 구황작물 재배와 자리를 바꾼다
  if(TECH.compost&&TECH.animal_1_0&&!TECH.compost.req.includes('animal_1_0'))TECH.compost.req.push('animal_1_0');
  {const A=CHAINS.agri,i=A.indexOf('potato'),j=A.indexOf('compost');if(i>=0&&j>=0){A[i]='compost';A[j]='potato';}}
  CHAINS.eng.splice(CHAINS.eng.indexOf('cart'),1);CHAINS.eng.splice(CHAINS.eng.indexOf('bicycle'),1);CHAINS.eng.unshift('cart','bicycle');CHAINS.mil.splice(CHAINS.mil.indexOf('crossbow'),1);CHAINS.mil.unshift('crossbow');
})();
function techCost2(t){return Math.round(TIER2_COST[t.t]*(t.sp?1.6:1)*(1+0.1*(t.j||0)));}
function techAvailable(p,t){return !p.techs.includes(t.id)&&(t.req||[]).every(r=>p.techs.includes(r));}

/* ---------- 예전 저장 옮기기 (14분야×단계 1008개 → 새 트리) ---------- */
function legacyTechMap(){const LV=['Ⅰ','Ⅱ','Ⅲ'],SUF=['','개량형','완성형'];const list=CORE_ORIG.map(t=>({...t,sp:true,t:t.t*2-1}));const map={};
  for(const[fid,,src]of TFIELDS){let n=0;src.split('|').forEach((tier,ti)=>tier.split(',').forEach((concept,ci)=>{for(let l=0;l<3;l++){const id=fid+'_'+n++;list.push({id,n:concept+' '+LV[l],f:[fid],t:ti+1,lv:l,gen:true,ne:`${fid}_${ti+1}_${ci}`});}}));}
  list.push({id:'cart',prod:{n:'수레'}},{id:'crossbow',prod:{n:'연노'}});{const g=list.find(x=>x.n==='조총 도입 Ⅰ');if(g)g.prod={n:'조총'};}const r=list.find(x=>x.id==='rifle');if(r)r.prod={n:'강선 소총'};
  const used=new Set(list.filter(t=>t.prod).map(t=>t.prod.n));
  for(const t of list){if(!t.prod){let n=t.gen?t.n.replace(/ [ⅠⅡⅢ]$/,'')+(t.lv?' '+SUF[t.lv]:''):t.n;if(used.has(n))n=n+'('+(FIELD_N[t.f[0]]||'')+')';used.add(n);t.prod={n};}
    const nid=t.ne||t.id;if(TECH[nid])map[t.id]={id:nid,pn:t.prod.n};}
  return map;}
function migrateTechs(){const p=G.p;if(!p||G.techv===2)return;const old=(p.techs||[]).some(id=>/^[a-z]+_\d+$/.test(id));
  if(old){const M=legacyTechMap();const tr=id=>M[id]?M[id].id:(TECH[id]?id:null);
    p.techs=[...new Set(p.techs.map(tr).filter(Boolean))];
    // 앞선 기술이 빠져 있으면 채워 넣어 길이 끊기지 않게 한다
    let added=true;while(added){added=false;for(const id of p.techs.slice()){for(const r of TECH[id].req||[])if(!p.techs.includes(r)){p.techs.push(r);added=true;}}}
    p.known=[...new Set((p.known||[]).map(tr).filter(Boolean))];const rs={};for(const[k,v]of Object.entries(p.research||{})){const n=tr(k);if(n&&!p.techs.includes(n))rs[n]=Math.max(rs[n]||0,v);}p.research=rs;
    G.rt=G.rt&&tr(G.rt);if(G.rt&&p.techs.includes(G.rt))G.rt=null;
    const ren={};for(const o of Object.values(M)){const nt=TECH[o.id];if(nt&&nt.prod&&o.pn!==nt.prod.n)ren[o.pn]=nt.prod.n;}
    const mv=(obj)=>{if(!obj)return;for(const[k,v]of Object.entries(obj)){if(ren[k]){obj[ren[k]]=(obj[ren[k]]||0)+v;delete obj[k];}}};
    mv(p.prods);for(const s of Object.values(p.shopStock||{}))mv(s);
    for(const v of p.caravans||[]){if(v.hold&&ren[v.hold.g])v.hold.g=ren[v.hold.g];if(v.lastBuy&&ren[v.lastBuy.g])v.lastBuy.g=ren[v.lastBuy.g];if(v.cargo&&ren[v.cargo])v.cargo=ren[v.cargo];}
    for(const L of Object.values(p.crews||{}))if(Array.isArray(L))for(const x of L){x.tid=tr(x.tid)||null;}else if(L&&L.tid)L.tid=tr(L.tid);
    for(const j of p.jobs||[])j.tid=tr(j.tid);p.jobs=(p.jobs||[]).filter(j=>j.tid);for(const k in p.works||{}){const n=tr(p.works[k]);if(n)p.works[k]=n;else delete p.works[k];}
    for(const c of Object.values(G.cities)){if(c.tapplied){const s=new Set(c.tapplied.map(tr).filter(Boolean));c.tapplied=[...s];}}
    // 남은 이름 모를 발명품은 가장 비슷한 시대 발명품으로 옮긴다
    for(const k of Object.keys(p.prods||{}))if(!TECHS.find(t=>t.prod&&t.prod.n===k)){const base=k.replace(/ (개량형|완성형)$/,'').replace(/\(.+\)$/,'');const t=TECHS.find(x=>x.prod&&x.prod.n.startsWith(base));if(t){p.prods[t.prod.n]=(p.prods[t.prod.n]||0)+p.prods[k];}delete p.prods[k];}
    G.news.push('!기술 체계가 새 기술 트리(생활·군사·사회)로 바뀌었다. 연구한 기술과 발명품은 새 트리로 옮겨졌다.');}
  G.techv=2;}

/* ---------- 쓸모없던 발명품 정리: 이제 발명품이 없는 기술의 물건은 값의 8할을 돈으로 돌려준다 ---------- */
function migrateProds(){const p=G.p;if(!p||(G.prodv||0)>=3)return;G.prodv=3;
  const live=new Set(TECHS.filter(t=>t.prod).map(t=>t.prod.n));const dead=n=>n&&!live.has(n)&&!(n in GOODS);let refund=0,items=0;
  const take=(n,k)=>{if(!k)return;items+=k;refund+=Math.round(((OLD_PROD[n]&&OLD_PROD[n].p)||20)*0.8*k);};
  const noProd=id=>!id||!TECH[id]||!TECH[id].prod;const oc=id=>{const n=OLD_NAME[id];return n&&OLD_PROD[n]?OLD_PROD[n].c:5;};
  for(const k of Object.keys(p.prods||{}))if(dead(k)){take(k,p.prods[k]);delete p.prods[k];}
  for(const s of Object.values(p.shopStock||{}))for(const k of Object.keys(s))if(dead(k)){take(k,s[k]);delete s[k];}
  for(const v of p.caravans||[]){if(v.hold&&v.hold.inv&&dead(v.hold.g)){take(v.hold.g,v.hold.n);v.hold=null;}if(v.lastBuy&&v.lastBuy.inv&&dead(v.lastBuy.g))v.lastBuy=null;if(v.cargo&&dead(v.cargo))v.cargo=null;}
  if(p.gear)p.gear=p.gear.filter(n=>{if(dead(n)){take(n,1);return false;}return true;});
  for(const[cid,L]of Object.entries(p.crews||{})){const A=Array.isArray(L)?L:[L];for(const x of A)if(x&&x.tid&&noProd(x.tid)){refund+=(x.paid||0)*oc(x.tid);x.paid=0;x.tid=null;}
    if(Array.isArray(L))p.crews[cid]=L.filter(x=>x&&x.tid);}
  for(const k of Object.keys(p.works||{}))if(noProd(p.works[k])){delete p.works[k];refund+=2000;}
  if(p.jobs)p.jobs=p.jobs.filter(j=>!noProd(j.tid));if(p.craftCorpsT&&noProd(p.craftCorpsT))p.craftCorpsT=null;
  if(refund>0){p.money+=refund;}
  if(items||refund)G.news.push(`!발명품 정리: 학문·제도·기법 기술은 이제 발명품 없이 효과만 준다. 쓸모없던 발명품 ${fmt(items)}개 등을 ${fmt(refund)}냥으로 돌려받았다`);}
{const _mt=migrateTechs;migrateTechs=function(){_mt();migrateProds();};}
/* 사회 · 갈림길: 다문화 수용 ↔ 민족 개념 주입 (둘 중 하나만 연구할 수 있다) */
(function(){const A=[
 {id:'soc_multi',n:'다문화 수용',excl:'soc_nation',city:{biz:3,edu:2},trade:0.03,d:'근대 · 행정 · 갈림길 — 다른 나라·문화에서 온 사람들을 받아들인다. 상업·교육과 교역이 오른다. 「민족 개념 주입」과 함께 할 수 없다.'},
 {id:'soc_nation',n:'민족 개념 주입',excl:'soc_multi',city:{mind:4},mil:0.03,d:'근대 · 행정 · 갈림길 — 공통의 역사·언어를 강조해 결속을 다진다. 민심과 군사력이 오른다. 「다문화 수용」과 함께 할 수 없다.'}];
 for(const a of A){const t=Object.assign({f:['adm'],t:5,lv:0,lane:'adm',cat:FIELD_CAT.adm,req:['adm_5_2']},a);TECHS.push(t);TECH[t.id]=t;CHAINS.adm.push(t.id);}})();
/* 문화 · 한국 홍보 (한류 다음) */
(function(){const t={id:'cul_kpr',n:'한국 홍보',f:['cul'],t:8,lv:0,lane:'cul',cat:FIELD_CAT.cul,req:['cul_8_0'],city:{mind:2,biz:2},trade:0.02,d:'미래 · 문화 — 우리 음식·관광·문화 행사를 세계에 알린다. 교역과 민심이 오른다.'};TECHS.push(t);TECH[t.id]=t;CHAINS.cul.push(t.id);})();
/* 문화 · 해외인재수입: 한국말을 익힌 외국 인재가 해안 고을·점령한 외국 고을에 나타난다 */
(function(){const t={id:'cul_imp',n:'해외인재수입',f:['cul'],t:7,lv:0,lane:'cul',cat:FIELD_CAT.cul,req:['cul_7_2'],city:{edu:2,biz:2},d:'현대 · 문화 — 한국말을 익힌 외국 인재를 초청한다. 조선의 해안 고을과 우리가 점령한 외국 고을의 「도시 내 인물」에 외국 인재가 나타나고, 만나면 가신으로 들일 수 있다.'};TECHS.push(t);TECH[t.id]=t;CHAINS.cul.push(t.id);})();
/* 문화 · 문화침투 → 반감제거 (K-POP 다음) */
(function(){const A=[
 {id:'cul_inf',n:'문화침투',t:8,req:['cul_7_3'],city:{biz:1,mind:1},trade:0.03,d:'미래 · 문화 — 우리 노래·드라마·만화·음식을 다른 나라에 퍼뜨린다. 교역 길이 열린 나라와 내 영지 가까운 외국 고을에 우리 문화가 매달 스며든다(물듦). 많이 물든 고을은 차지해도 반감이 적고, 우리 문화력이 오른다.'},
 {id:'cul_nores',n:'반감제거',t:8,req:['cul_inf'],city:{mind:2},d:'미래 · 문화 — 문화력이 높은 나라의 다스림을 사람들이 거부하지 않는다. 내가 다스리는 외국 고을 가운데 우리보다 문화력이 낮은 나라 고을은 반감이 사라지고 게릴라가 일어나지 않는다. 문화력이 더 높은 나라 고을도 반감이 빨리 줄어든다.'}];
 for(const a of A){const t=Object.assign({f:['cul'],lv:0,lane:'cul',cat:FIELD_CAT.cul},a);TECHS.push(t);TECH[t.id]=t;CHAINS.cul.push(t.id);}})();
/* 공학 · AI 번역: 컴퓨터 다음 — 외국 고을의 말과 글을 바로 알아듣는다 */
(function(){const t={id:'eng_aitr',n:'AI 번역',f:['eng'],t:8,lv:0,lane:'eng',cat:FIELD_CAT.eng,req:['eng_8_0'],city:{edu:2,biz:2},trade:0.02,d:'미래 · 공학 — 컴퓨터가 사람의 말을 다른 나라 말로 옮긴다. 외국어를 몰라도 외국 고을 사람들의 말과 간판·글을 모두 알아듣는다.'};TECHS.push(t);TECH[t.id]=t;CHAINS.eng.push(t.id);})();
/* 군사: 충차 · 높은 탑 · 교차사격 / 농업: 증기 농기구 · 내연 농기구 */
(function(){const A=[
 {id:'mil_ram',n:'충차',f:['mil'],t:2,lane:'mil',req:['mil_1_1'],mil:0.03,d:'조선 · 군사 — 지붕 덮인 수레에 큰 통나무를 매달아 성문을 들이받는다. 성을 칠 때 성벽의 힘이 절반으로 준다.'},
 {id:'mil_tower',n:'높은 탑 (저격 망루)',f:['mil'],t:4,lane:'mil',req:['mil_3_0'],mil:0.04,city:{safe:4},d:'근대 · 군사 — 고을마다 높은 망루를 세워 명사수가 멀리서 적장을 노린다. 내 고을을 지킬 때 더 강하다.'},
 {id:'mil_xfire',n:'교차사격',f:['mil'],t:5,lane:'mil',req:['mil_4_0'],mil:0.05,d:'근대 · 군사 — 총포를 비스듬히 엇갈려 배치해 적이 들어오는 길목을 양쪽에서 쏜다. 원거리 병과의 힘이 오른다.'},
 {id:'agri_steam',n:'증기 농기구',f:['agri'],t:5,lane:'agri',req:['steamcart'],city:{agri:5},d:'근대 · 농업 — 증기기관으로 움직이는 탈곡기와 쟁기. 일손이 덜 들고 수확이 는다.'},
 {id:'agri_ice',n:'내연 농기구',f:['agri'],t:6,lane:'agri',req:['agri_steam','eng_6_0'],city:{agri:7},d:'현대 · 농업 — 석유로 움직이는 경운기와 콤바인. 넓은 논밭을 몇 사람이 다 짓는다.'}];
 for(const a of A){const t=Object.assign({lv:0,cat:FIELD_CAT[a.lane]},a);TECHS.push(t);TECH[t.id]=t;CHAINS[a.lane].push(t.id);}})();
/* 군사: 참호 · 장수 호령 · 기마 무예 계열 · 탈것 무예 */
(function(){const A=[
 {id:'mil_warcry',n:'장수 호령',f:['mil'],t:2,lane:'mil',req:['mil_1_1'],mil:0.03,d:'조선 · 군사 — 장수가 우렁찬 호령으로 아군을 북돋고 적의 기를 꺾는다. 전투에서 쓰는 호령(오른쪽 단추 기술)이 훨씬 세진다.'},
 {id:'mil_horse',n:'기마술',f:['mil'],t:1,lane:'mil',req:[],mil:0.03,d:'조선 · 군사 — 말을 부리고 말 위에서 몸을 지키는 법. 기병과 말 탄 장수가 더 빠르고 돌진이 세진다.'},
 {id:'mil_hbow',n:'궁기병',f:['mil'],t:2,lane:'mil',req:['mil_horse','mil_1_0'],mil:0.04,d:'조선 · 군사 — 말을 달리며 활을 쏜다. 활·총을 든 기병과 장수가 적을 에워싸고 돌며 쏜다.'},
 {id:'mil_mounted',n:'마상무예',f:['mil'],t:2,lane:'mil',req:['mil_horse'],mil:0.04,d:'조선 · 군사 — 무예도보통지의 기창·마상월도·마상쌍검·마상편곤. 말 탄 장수의 휩쓸기가 넓고 세진다.'},
 {id:'mil_trench',n:'참호',f:['mil'],t:5,lane:'mil',req:['mil_5_0'],mil:0.04,city:{safe:3},d:'근대 · 군사 — 땅을 길게 파고 흙둑을 쌓아 몸을 숨기고 싸운다. 지킬 때 총알·포탄 피해가 준다.'},
 {id:'mil_gunfu',n:'건법 (쌍권총술)',f:['mil'],t:5,lane:'mil',req:['mil_5_1'],mil:0.04,d:'근대 · 군사 — 권총 두 자루를 양손에 쥐고 돌며 쏜다. 총 든 장수가 가까운 적 여럿을 한꺼번에 쏜다.'},
 {id:'mil_bike',n:'자전거무예',f:['mil'],t:5,lane:'mil',req:['bicycle','mil_5_1'],mil:0.03,d:'근대 · 군사 — 자전거를 타고 소리 없이 빠르게 움직이며 싸운다. 정찰과 뒤치기에 강하다.'},
 {id:'mil_ski',n:'월남스키부대',f:['mil'],t:6,lane:'mil',req:['ski','mil_5_1'],mil:0.04,d:'현대 · 군사 — 흰 옷을 입고 스키로 눈길을 달리는 겨울 전투 부대. 눈 오는 겨울 전투에서 빠르고 강하다.'},
 {id:'mil_moto',n:'오토바이무예',f:['mil'],t:6,lane:'mil',req:['motorbike','mil_bike'],mil:0.04,d:'현대 · 군사 — 오토바이와 기관총 사이드카로 빠르게 치고 빠진다.'},
 {id:'mil_car',n:'자동차무예',f:['mil'],t:6,lane:'mil',req:['car','mil_moto'],mil:0.05,d:'현대 · 군사 — 기관총을 얹은 차를 몰며 넓은 들에서 적의 옆을 친다.'},
 {id:'mil_tankart',n:'탱크무예',f:['mil'],t:7,lane:'mil',req:['mil_7_0'],mil:0.06,d:'현대 · 군사 — 전차를 몸처럼 부린다. 장수가 전차에 올라타 몰 수 있고 움직이며 쏜다.'}];
 for(const a of A){if(TECH[a.id])continue;const t=Object.assign({lv:0,cat:FIELD_CAT[a.lane]},a);TECHS.push(t);TECH[t.id]=t;CHAINS[a.lane].push(t.id);}})();
/* 군사: 값싼 병사·방패·투창 · 갑옷과 군복 · 로봇 */
(function(){const A=[
 {id:'mil_sling',n:'돌팔매',f:['mil'],t:1,lane:'mil',req:[],mil:0.02,d:'조선 · 군사 — 끈이나 맨손으로 돌을 던진다. 돌은 어디서나 주우니 가장 값싼 병사를 쓸 수 있다.'},
 {id:'mil_shield',n:'방패술',f:['mil'],t:1,lane:'mil',req:[],mil:0.03,d:'조선 · 군사 — 방패(급하면 문짝)로 화살과 돌을 막는다. 값싼 방패병이 원거리 공격을 막아 준다.'},
 {id:'mil_javelin',n:'투창술',f:['mil'],t:1,lane:'mil',req:['mil_sling'],mil:0.03,d:'조선 · 군사 — 짧은 창을 던져 방패와 갑옷을 뚫는다.'},
 {id:'mil_paper',n:'종이갑옷 (지갑)',f:['mil'],t:3,lane:'mil',req:['mil_shield'],mil:0.04,d:'조선 · 군사 — 한지를 겹겹이 붙인 가볍고 값싼 갑옷. 화살을 꽤 잘 막는다.'},
 {id:'mil_rubber',n:'고무 군장',f:['mil'],t:7,lane:'mil',req:['chem_7_1'],mil:0.04,d:'근대 · 군사 — 고무 방독면·우의·장화. (고무 갑옷은 실제로 없었고, 고무는 비와 독가스를 막는 데 쓰였다)'},
 {id:'mil_modern',n:'현대 군장',f:['mil'],t:7,lane:'mil',req:['mil_7_0'],mil:0.06,d:'현대 · 군사 — 방탄모·방탄조끼·전투복·무전기. 총알과 파편 피해가 크게 준다.'},
 {id:'mil_future',n:'미래 군복',f:['mil'],t:8,lane:'mil',req:['mil_modern','mil_8_1'],mil:0.07,d:'미래 · 군사 — 힘을 키워 주는 외골격과 똑똑한 전투복.'},
 {id:'mil_robot',n:'로봇 군사',f:['mil'],t:8,lane:'mil',req:['eng_8_1','mil_8_2'],mil:0.08,d:'미래 · 군사 — 사람 대신 위험한 곳에 들어가 싸우는 기계 병사.'}];
 for(const a of A){if(TECH[a.id])continue;const t=Object.assign({lv:0,cat:FIELD_CAT[a.lane]},a);TECHS.push(t);TECH[t.id]=t;CHAINS[a.lane].push(t.id);}})();
