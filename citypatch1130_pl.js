/* citypatch1130_pl.js — 1203 생성(cp_build.py): 도시경영 확장(건물 38·지형 기술 5·통합 건설창·민정·왕정 정책·영향력)
   규칙 원본 = 체험판 game_ko.js 끝의 같은 확장 / 웹 citypatch1130.js. 이 파일을 손으로 고치지 말고 원본+번역표(cp_tr.json)로 다시 만들 것.
   game_pl.js 바로 뒤(memo1123.js 앞)에 불러야 한다 — 한국어판과 같은 순서. */
/* ===== [밸런스 개편] 건물·타일 비용 10배 효과 비례 재계산 + 조선·근현대 신규 건물 & 불가사의 추가 ===== */
(function(){
  // 1. 기존 마을 건물 비용 10배 효과 비례 재계산
  if(typeof BUILD_COST!=='undefined'){
    Object.assign(BUILD_COST,{
      // 행정·치안·사회
      store:10000, clean:18000, intel:20000, prison:25000, police:28000, cctv:30000,
      // 상업·먹거리·문화
      tavern:4000, gamble:4000, cloth:6000, snack:8000, market:10000,
      bakery:12000, theater:18000, conv:20000, cafe:22000, zoo:25000,
      // 교육·의료
      pharmacy:6000, academy:10000, langsch:12000, multicul:20000, hospital:32000, school:35000,
      // 교통·기반·군사·생산
      workshop:8000, dojo:8000, port:10000, camp:20000, shipyard:35000,
      factory:50000, station:65000, power:80000, foodhub:120000, airfield:200000, missile:600000
    });
  }

  // 기존 건물 중 BUILD_DAYS가 없던 항목에 적정 공사 기간 부여 (비용 10배 상승으로 인한 과도한 공기 방지)
  if(typeof BUILD_DAYS!=='undefined'){
    Object.assign(BUILD_DAYS,{
      snack:12, conv:16, theater:22, intel:25, police:24, clean:16, store:18,
      camp:25, shipyard:40, prison:28, langsch:18, zoo:35,
      cctv:25, power:55, multicul:24, foodhub:60, airfield:80, missile:110
    });
  }

  // 2. 전문 대량생산 공장 7종 (건설비 & 월 품삯 10배)
  if(typeof FACTORIES!=='undefined'){
    const facScale={
      clothworks:[60000,3000], metalworks:[80000,4000], powderworks:[90000,4000],
      arsenal:[150000,6000], motorworks:[200000,7000], carworks:[300000,9000], truckworks:[350000,10000]
    };
    for(const[k,[cost,wage]] of Object.entries(facScale)){
      if(FACTORIES[k]){ FACTORIES[k].cost=cost; FACTORIES[k].wage=wage; }
      if(typeof BUILD_COST!=='undefined') BUILD_COST[k]=cost;
    }
  }

  // 3. 육각 지도 타일 시설 (IMPS / LIVE_IMPS) 비용 10배 효과 비례 재계산
  if(typeof IMPS!=='undefined'){
    const impCosts={
      // 지도 특수 건물
      beacon:9000, granary:12000, fair:15000, barracks:18000, college:22000, fort:28000,
      // 일반·특산 자원
      lumber:2000, tealumber:3000, lodge:3000, farm:3500, fishery:3500,
      cotton:4000, paper:4000, saltpan:4500, paddy:5000, herb:5000,
      teafield:6000, quarry:7500, ranch:8000, sulfur:9000,
      ginseng:10000, silk:10000, kiln:10000, coalmine:12000,
      mine:14000, goldmine:22000, oilwell:80000,
      // 바다·심해
      seafish:3500, seafarm:5000, pearl:15000, deepfish:55000, oilrig:180000
    };
    for(const[k,v] of Object.entries(impCosts)){ if(IMPS[k]) IMPS[k].cost=v; }
  }
  if(typeof LIVE_IMPS!=='undefined'){
    const liveCosts={henfarm:3500, pigfarm:5000, cowfarm:6000, beefarm:6500, silkhouse:8000, horsefarm:9000};
    for(const[k,v] of Object.entries(liveCosts)){ if(LIVE_IMPS[k]) LIVE_IMPS[k].cost=v; }
  }

  // 4. 조선·개화기 / 근현대 신규 건물 + 불가사의 5종 추가
  const NEW_BLDS = [
    // --- 조선·개화기 (초·중반) ---
    {id:'hwalinseo', n:'Przychodnia Hwalinseo', spr:'pharmacy', inn:'pharmacy', cost:10000, days:18, fx:{san:6,mind:3}, req:'med_1_0', span:2.0, d:'Przychodnia pomocy, która za darmo leczy biednych'},
    {id:'yeokcham', n:'Stacja pocztowa · Konie kurierskie', spr:'market', inn:'market', cost:12000, days:20, fx:{road:6}, req:'adm_1_0', span:2.0, d:'Węzeł lądowy, przez który bez przerwy przejeżdżają konie kurierskie i gońcy'},
    {id:'geumhwa', n:'Straż pożarna (Geumhwa Dogam)', spr:'police', inn:'police', cost:15000, days:22, fx:{safe:5}, req:'n_fire', span:2.0, d:'Urząd, który zapobiega pożarom w mieście i je gasi'},
    {id:'gaekju', n:'Zajazd kupiecki · Warsztat', spr:'market', inn:'market', cost:15000, days:22, fx:{biz:8}, req:'biz_1_0', span:2.1, daily:c=>18+c.size*8+c.biz/8, d:'Ośrodek finansowy, gdzie domokrążcy i kupcy zdobywają fundusze'},
    {id:'pungryu', n:'Salon Pungryu', spr:'tavern', inn:'tavern', cost:15000, days:20, fx:{mind:8}, req:'cul_1_0', span:2.1, daily:c=>20+c.size*8+c.mind/8, d:'Wytworne miejsce wypoczynku yangbanów z muzyką geomungo i wierszami sijo'},
    {id:'ssireum', n:'Arena walki · gyeokgu', spr:'theater', inn:'theater', cost:18000, days:24, fx:{mind:10}, req:'cul_1_0', span:2.3, daily:c=>22+c.size*9+c.mind/8, d:'Rozgrzana arena, gdzie miejscowi siłacze mierzą się ze sobą'},
    {id:'yeongseon', n:'Yeongseonsa (Urząd budowlany)', spr:'workshop', inn:'workshop', cost:20000, days:25, fx:{road:4,wall:4}, req:'eng_1_1', span:2.2, d:'Mistrzowie budowlani skracają budowy w mieście o 15%'},
    {id:'haegwan', n:'Komora celna', spr:'port', inn:'port', cost:22000, days:28, fx:{biz:10}, req:'sea_1_0', span:2.2, daily:c=>28+c.size*10+c.biz/6, d:'Brama handlowa nakładająca cło na statki i towary'},
    {id:'waegwan', n:'Faktoria handlu zagranicznego', spr:'mansion', inn:'mansion', cost:25000, days:30, fx:{biz:6,mind:3}, req:'sea_1_0', span:2.3, d:'Placówka dyplomatyczna, gdzie posłowie i kupcy sąsiadów mieszkają i handlują'},
    {id:'brewery', n:'Tradycyjny browar', spr:'workshop', inn:'workshop', cost:25000, days:26, fx:{biz:8}, req:'agri_1_1', span:2.2, daily:c=>30+c.size*10+c.biz/7, d:'Warzy szlachetne trunki z czystej wody i nuruku'},
    {id:'gwanyo', n:'Królewski piec (warsztat ceramiki)', spr:'workshop', inn:'workshop', cost:30000, days:30, fx:{biz:8,mind:3}, req:'craft_1_0', span:2.2, daily:c=>36+c.size*12+c.biz/6, d:'Mistrzowski piec wypalający białą porcelanę i celadon dla dworu i zagranicy'},
    {id:'najeon', n:'Warsztat laki z masą perłową', spr:'workshop', inn:'workshop', cost:35000, days:32, fx:{biz:9,mind:3}, req:'craft_1_0', span:2.2, daily:c=>42+c.size*13+c.biz/6, d:'Luksusowy warsztat wyrobów z masy perłowej i laki'},
    {id:'hongsam', n:'Monopol czerwonego żeń-szenia', spr:'pharmacy', inn:'pharmacy', cost:40000, days:34, fx:{biz:10,san:3}, req:'med_1_1', span:2.2, daily:c=>50+c.size*15+c.biz/5, d:'Paruje i suszy żeń-szeń na najlepszy czerwony żeń-szeń na eksport'},
    {id:'gwansang', n:'Królewskie obserwatorium (Gwansanggam)', spr:'academy', inn:'academy', cost:28000, days:32, fx:{edu:8,agri:4}, req:'edu_1_0', span:2.2, d:'Urząd astronomiczny obserwujący niebo i pory roku dla rolnictwa i nauki'},
    {id:'oncheon', n:'Pałac termalny', spr:'mansion', inn:'mansion', cost:35000, days:36, fx:{mind:12,san:5}, req:'med_1_0', span:2.5, daily:c=>45+c.size*14+c.mind/6, d:'Luksusowe uzdrowisko, gdzie odpoczywają król i dostojni goście'},
    {id:'uigeumbu', n:'Sąd królewski (Uigeumbu)', spr:'police', inn:'police', cost:35000, days:35, fx:{safe:15}, req:'adm_1_1', span:2.3, d:'Najwyższy urząd kontroli, karze korupcję i zdradę'},
    {id:'seonggyun', n:'Seonggyungwan · Jiphyeonjeon', spr:'academy', inn:'academy', cost:45000, days:45, fx:{edu:18}, req:'printing', span:2.6, d:'Sala, w której najlepsi uczeni Joseon prowadzą badania i nauczanie'},
    {id:'tongjeyeong', n:'Dowództwo floty', spr:'shipyard', inn:'shipyard', cost:50000, days:45, fx:{safe:10,wall:10}, req:'sea_1_0', span:2.6, d:'Kluczowa baza obrony morskiej, dowodząca flotami trzech prowincji'},

    // --- 근현대 확장 (후반) ---
    {id:'newspaper', n:'Gazeta (The Independent)', spr:'school', inn:'school', cost:25000, days:26, fx:{mind:10,edu:5}, req:'printing', span:2.2, daily:c=>24+c.size*9+c.edu/6, d:'Prasa drukująca codziennie wiadomości i otwierająca ludziom oczy'},
    {id:'apartment', n:'Nowoczesne osiedle', spr:'mansion', inn:'mansion', cost:50000, days:45, fx:{mind:8,san:4}, req:'n_transit', span:2.6, d:'Przyjemne osiedle wieżowców dla setek rodzin'},
    {id:'museum', n:'Muzeum Narodowe', spr:'academy', inn:'academy', cost:60000, days:48, fx:{mind:12,edu:6}, req:'cul_1_0', span:2.6, daily:c=>55+c.size*16+c.edu/5, d:'Sala zabytków i sztuki, która przyciąga turystów'},
    {id:'broadcast', n:'Stacja (radio · TV)', spr:'theater', inn:'theater', cost:70000, days:50, fx:{mind:18,edu:5}, req:'cm_radio', span:2.6, daily:c=>65+c.size*18+c.mind/5, d:'Stacja nadająca wiadomości i rozrywkę na cały kraj'},
    {id:'embassy', n:'Ambasada zagraniczna', spr:'mansion', inn:'mansion', cost:80000, days:50, fx:{biz:10,mind:6}, req:'steamship', span:2.5, d:'Ambasada uzgadniająca dyplomację i handel z mocarstwami'},
    {id:'stadium', n:'Kompleks sportowy', spr:'theater', inn:'theater', cost:80000, days:55, fx:{mind:15,safe:3}, req:'n_transit', span:2.8, daily:c=>75+c.size*20+c.mind/5, d:'Wielki stadion sportowy i kulturalny, oklaskiwany przez dziesiątki tysięcy'},
    {id:'subway', n:'Tramwaj · Metro', spr:'station', inn:'station', cost:90000, days:65, fx:{road:15,biz:15}, req:'rl_elec', span:2.7, d:'Elektryczna sieć tramwajów i metra łącząca całe miasto'},
    {id:'cruise', n:'Terminal wycieczkowców', spr:'port', inn:'port', cost:100000, days:60, fx:{mind:15,biz:10}, req:'steamship', span:2.8, daily:c=>90+c.size*24+c.biz/4, d:'Luksusowe statki cumują i przynoszą duże dochody z turystyki'},
    {id:'centralbank', n:'Bank centralny (Bank Korei)', spr:'gwana', inn:'gwana', cost:100000, days:60, fx:{biz:15}, req:'n_stock', span:2.6, daily:c=>100+c.size*25+c.biz/3, d:'Bank centralny emitujący pieniądz i kierujący finansami kraju'},
    {id:'pharma', n:'Firma farmaceutyczna', spr:'hospital', inn:'hospital', cost:120000, days:65, fx:{san:15,biz:10}, req:'firstaid', span:2.7, daily:c=>110+c.size*26+c.san/4, d:'Firma produkująca masowo nowoczesne leki i szczepionki'},
    {id:'greenpower', n:'Zielona elektrownia', spr:'factory', inn:'factory', cost:120000, days:65, fx:{biz:12,san:6}, req:'n_grid', span:2.7, d:'Elektrownia czystej energii z wiatru i pływów'},
    {id:'nuclear', n:'Elektrownia jądrowa', spr:'factory', inn:'factory', cost:250000, days:90, fx:{biz:22}, req:'n_grid', span:2.9, d:'Dostarcza ogromną moc i wywołuje boom przemysłu'},
    {id:'scilab', n:'Laboratorium · Komputer kwantowy', spr:'school', inn:'school', cost:250000, days:90, fx:{edu:25}, req:'n_micro', span:2.8, d:'Narodowy instytut superszybkich obliczeń i nauki z czołówki'},
    {id:'semicon', n:'Fabryka elektroniki · półprzewodników', spr:'factory', inn:'factory', cost:300000, days:95, fx:{biz:25}, req:'electric', span:2.9, daily:c=>220+c.size*45+c.biz/2, d:'Kluczowa fabryka masowo eksportująca chipy i elektronikę'},
    {id:'navalbase', n:'Baza marynarki (lotniskowce · okręty atomowe)', spr:'shipyard', inn:'shipyard', cost:400000, days:100, fx:{safe:18,wall:20}, req:'airforce', span:3.0, d:'Najsilniejsza baza marynarki, dom flot lotniskowców i okrętów podwodnych'},
    {id:'spacecenter', n:'Centrum kosmiczne', spr:'school', inn:'school', cost:500000, days:120, fx:{edu:20,safe:15}, req:'n_sat', span:3.0, d:'Baza wystrzeliwująca satelity i rakiety'},

    // --- 불가사의 (국가당 1개 건립 제한) ---
    {id:'w_palman', wonder:true, n:'★ Magazyny Tripitaki Koreany', spr:'academy', inn:'academy', cost:300000, days:100, fx:{edu:20,mind:10}, req:'printing', span:2.8, d:'[Cud] Magazyny strzegące mądrości narodu (1 na naród)'},
    {id:'w_tongje', wonder:true, n:'★ Wielka stocznia okrętów-żółwi na Hansando', spr:'shipyard', inn:'shipyard', cost:400000, days:110, fx:{safe:15,wall:20,biz:10}, req:'sea_1_0', span:3.0, d:'[Cud] Legendarna stocznia okrętów-żółwi panująca nad morzem (1 na naród)'},
    {id:'w_hwaseong', wonder:true, n:'★ Twierdza Hwaseong', spr:'gwana', inn:'gwana', cost:500000, days:120, fx:{wall:50,biz:25}, req:'eng_1_1', span:3.0, d:'[Cud] Niezdobyta twierdza i miasto planowe — budowy -15% w całym kraju (1 na naród)'},
    {id:'w_gyeongbok', wonder:true, n:'★ Geunjeongjeon w Gyeongbokgung', spr:'gwana', inn:'gwana', cost:700000, days:140, fx:{mind:20,safe:15,edu:10}, req:'adm_1_1', span:3.2, daily:c=>250+c.size*50, d:'[Cud] Sala tronowa ukazująca godność Joseon (1 na naród)'},
    {id:'w_tower', wonder:true, n:'★ Wieża Namsan · Drapacze chmur', spr:'theater', inn:'theater', cost:1000000, days:150, fx:{biz:30,mind:15}, req:'n_sat', span:3.2, daily:c=>450+c.size*80+c.biz*2, d:'[Cud] Nowoczesny symbol przebijający chmury (1 na naród)'}
  ];

  const WONDERS = new Set();
  for(const b of NEW_BLDS){
    if(b.wonder) WONDERS.add(b.id);
    if(typeof BUILD!=='undefined') BUILD[b.id]={n:b.n, spr:b.spr, inn:b.inn, d:b.d};
    if(typeof BUILD_COST!=='undefined') BUILD_COST[b.id]=b.cost;
    if(typeof BUILD_FX!=='undefined') BUILD_FX[b.id]=b.fx;
    if(typeof BUILD_DAYS!=='undefined') BUILD_DAYS[b.id]=b.days;
    if(typeof BSPAN!=='undefined') BSPAN[b.id]=b.span;
    if(b.req && typeof BUILD_REQ!=='undefined' && typeof TECH!=='undefined' && TECH[b.req]){
      BUILD_REQ[b.id]=b.req;
    }
    if(b.daily && typeof DAILY!=='undefined'){
      DAILY[b.id]=b.daily;
    }
  }

  // 영선사(해당 고을) · 수원 화성(전국) 공사 기간 15% 단축 연동
  if(typeof buildDays==='function'){
    const _bdNew = buildDays;
    buildDays = function(b, c){
      let d = _bdNew(b, c);
      try{
        if(c && c.bld && c.bld.includes('yeongseon')) d = Math.round(d * 0.85);
        if(typeof owned==='function' && owned().some(x=>x.bld && x.bld.includes('w_hwaseong'))) d = Math.round(d * 0.85);
      }catch(e){}
      return Math.max(3, d);
    };
  }

  // 불가사의 국가당 1개 중복 건립 방지
  if(typeof openWin==='function'){
    const _owWonder = openWin;
    openWin = function(title, html, bind){
      return _owWonder(title, html, w=>{
        if(typeof bind==='function') bind(w);
        try{
          if(w && typeof owned==='function'){
            const builtW = new Set();
            for(const x of owned()){
              for(const id of (x.bld||[])) if(WONDERS.has(id)) builtW.add(id);
              for(const cs of (x.cons||[])) if(WONDERS.has(cs.b)) builtW.add(cs.b);
            }
            w.querySelectorAll('button[data-b]').forEach(btn=>{
              const id = btn.dataset.b;
              if(builtW.has(id)){
                btn.disabled = true;
                btn.textContent = 'Już zbudowano';
              }
            });
          }
        }catch(e){}
      });
    };
  }

  // 신규 건물·불가사의 기본 시찰/수익 확인 행동 추가
  if(typeof bActions==='function'){
    const _baNew = bActions;
    const newMap = Object.fromEntries(NEW_BLDS.map(x=>[x.id, x]));
    bActions = function(id, c){
      const A = _baNew(id, c);
      const nb = newMap[id];
      if(nb && c){
        A.unshift({
          l: nb.wonder ? 'Zwiedź cud (Sława +2)' : `${nb.n} — Wizytacja`,
          fn: async()=>{
            let msg = `${c.name} ${nb.n}: ${nb.d}`;
            if(nb.daily && typeof DAILY!=='undefined' && DAILY[id]){
              msg += `\nOczekiwany dzienny dochód: około ${fmt(Math.round(DAILY[id](c)))} nyang`;
            }
            if(nb.wonder && typeof G!=='undefined' && G.p){
              G.p.fame = (G.p.fame||0) + 2;
              msg += `\nJego majestat podniósł twoją sławę (+2).`;
            }
            await say(msg);
          }
        });
      }
      return A;
    };
  }
})();

;/* ===== [건설 할인 + 지형 문지르기 토목 테크] ===== */
(function(){
  // 1. 건설 기술별 공사 기간·건설비 할인율 계산
  function getBuildDiscounts(){
    const techs = (typeof G!=='undefined' && G && G.p && G.p.techs) ? G.p.techs : [];
    let costOff = 0, daysOff = 0;
    if(techs.includes('eng_2_2')){ costOff += 0.05; daysOff += 0.10; } // 거중기 (2시대)
    if(techs.includes('eng_4_2')){ costOff += 0.08; daysOff += 0.10; } // 표준 부품 (4시대)
    if(techs.includes('eng_6_2')){ costOff += 0.10; daysOff += 0.15; } // 철근 콘크리트 (6시대)
    if(techs.includes('arch_8_2')){ costOff += 0.15; daysOff += 0.20; } // 모듈러 주택 (8시대)
    try{ if(window.HeroMod1207) costOff += Math.max(0, 1 - HeroMod1207.get('town').mul.buildCost); }catch(e){}   // 12/08 설계3: 영웅 인연 건설비(실학의 여명 -15%)
    return { costOff: Math.min(0.40, costOff), daysOff: Math.min(0.60, daysOff) };
  }
  function effBuildCost(b){
    const base = (typeof BUILD_COST!=='undefined' && BUILD_COST[b]) ? BUILD_COST[b] : 0;
    const { costOff } = getBuildDiscounts();
    return Math.max(100, Math.round(base * (1 - costOff)));
  }

  // 공사 기간 단축 훅
  if(typeof buildDays==='function'){
    const _bdDisc = buildDays;
    buildDays = function(b, c){
      let d = _bdDisc(b, c);
      const { daysOff } = getBuildDiscounts();
      if(daysOff > 0) d = Math.round(d * (1 - daysOff));
      return Math.max(3, d);
    };
  }

  // 건설 창에서 할인된 비용 표시 및 차액 환급(실제 할인 적용)
  if(typeof openWin==='function'){
    const _owDisc = openWin;
    openWin = function(title, html, bind){
      const isBuildWin = typeof G!=='undefined' && G && G.p && G.cities && G.cities[G.p.city] && title===`${G.cities[G.p.city].name} — Buduj`;
      const { costOff, daysOff } = getBuildDiscounts();
      if(isBuildWin && (costOff>0 || daysOff>0)){
        const badge = `<p class="sub" style="color:#1b6b3a"><b>Aktywna premia technik budowlanych</b>: koszt budowy -${Math.round(costOff*100)}% · czas budowy -${Math.round(daysOff*100)}%</p>`;
        html = badge + html;
      }
      return _owDisc(title, html, w=>{
        if(typeof bind==='function') bind(w);
        if(!isBuildWin || !w || costOff<=0) return;
        try{
          const p = G.p;
          w.querySelectorAll('button[data-b]').forEach(btn=>{
            const id = btn.dataset.b;
            const orig = (typeof BUILD_COST!=='undefined' && BUILD_COST[id]) ? BUILD_COST[id] : 0;
            if(!orig) return;
            const disc = effBuildCost(id);
            const tr = btn.closest('tr');
            if(tr && tr.children[1]){
              tr.children[1].innerHTML = `<s style="color:#999">${fmt(orig)}</s> <b>${fmt(disc)} nyang</b>`;
            }
            if(btn.disabled && btn.textContent==='Buduj' && p.money>=disc && p.money<orig){
              const req = (typeof BUILD!=='undefined' && BUILD[id] && BUILD[id].req) || (typeof BUILD_REQ!=='undefined' && BUILD_REQ[id]);
              if(!req || p.techs.includes(req)) btn.disabled = false;
            }
            btn.addEventListener('click', ()=>{
              // 기존 클릭 핸들러가 orig를 뺐을 때 할인 차액을 되돌려줌
              const saveDiff = orig - disc;
              if(saveDiff > 0) setTimeout(()=>{ if(G && G.p) G.p.money += saveDiff; }, 0);
            }, true);
          });
        }catch(e){}
      });
    };
  }

  // 2. 지형 고저 조절(문지르기) 5단계 발전 테크 등록 (공학 eng 레인)
  const TF_TECHS = [
    {id:'tf_earth', n:'Roboty ziemne łopatą', lane:'eng', f:['eng'], t:1, sp:true, lv:0, cat:'prod', req:[],
     d:'Era 1 · Roboty ziemne — nosisz ziemię łopatą i jige, zmieniając wysokość terenu. (Łąka↔Wzgórze↔Góra w oknie pola · 1600 nyang)'},
    {id:'tf_geojung', n:'Roboty dźwigiem i wozem', lane:'eng', f:['eng'], t:2, sp:true, lv:0, cat:'prod', req:['tf_earth','eng_2_2'],
     d:'Era 2 · Roboty ziemne — przenosisz masy ziemi dźwigami i wozami. (Zmiana terenu tanieje do 1000 nyang · z karczowaniem)'},
    {id:'tf_dynamite', n:'Wysadzanie · Koparki parowe', lane:'eng', f:['eng'], t:4, sp:true, lv:0, cat:'prod', req:['tf_geojung','steam'],
     d:'Era 4 · Roboty ziemne — skała i morze ustępują materiałom wybuchowym i koparkom parowym. (500 nyang · odblokowuje osuszanie/pogłębianie płytkie morze↔łąka)'},
    {id:'tf_heavy', n:'Ciężki sprzęt (spycharki · koparki)', lane:'eng', f:['eng'], t:6, sp:true, lv:0, cat:'prod', req:['tf_dynamite','eng_6_0'],
     d:'Era 6 · Roboty ziemne — błyskawicznie zmieniasz teren ciężkim sprzętem. (200 nyang · odblokowuje \'Pędzel terenu\' na mapie)'},
    {id:'tf_nano', n:'Automatyczne kształtowanie terenu (drony · laser)', lane:'eng', f:['eng'], t:8, sp:true, lv:0, cat:'prod', req:['tf_heavy','eng_8_1'],
     d:'Era 8 · Roboty ziemne — swobodnie rzeźbisz rozległe obszary bezzałogowym sprzętem i laserem. (60 nyang · szeroki pędzel + przebudowa głębokiego morza)'}
  ];

  if(typeof TECH!=='undefined' && typeof TECHS!=='undefined'){
    for(const t of TF_TECHS){
      if(TECH[t.id]) continue;
      // 존재하는 req만 유지
      t.req = t.req.filter(r => TECH[r] || TF_TECHS.some(x=>x.id===r));
      TECHS.push(t);
      TECH[t.id] = t;
      if(typeof CHAINS!=='undefined'){
        (CHAINS.eng = CHAINS.eng || []).push(t.id);
      }
      if(typeof TECH_ICON!=='undefined' && TECH_ICON[t.id]==null && TECH_ICON.eng_1_0!=null){
        TECH_ICON[t.id] = TECH_ICON.eng_1_0;
      }
    }
    if(typeof CHAINS!=='undefined' && CHAINS.eng){
      CHAINS.eng.sort((a,b)=>(TECH[a].t||0)-(TECH[b].t||0)||(TECH[a].sp?1:0)-(TECH[b].sp?1:0)||(TECH[a].j||0)-(TECH[b].j||0));
    }
    if(typeof TT!=='undefined') TT.cache={};
  }

  // 3. 지형 고저 단계 및 테크별 비용/권한 판정
  // 지형 높이 순서: 0(깊은 바다) -> 1(바다) -> 2(얕은 바다) -> 10(초원) -> 16(언덕) -> 17(산)
  const ELEV_LADDER = [0, 1, 2, 10, 16, 17];

  function tfTier(){
    const techs = (typeof G!=='undefined' && G && G.p && G.p.techs) ? G.p.techs : [];
    if(techs.includes('tf_nano')) return {lv:5, cost:60, sea:true, deep:true, brush:true, radius:1, name:'Automatyczne kształtowanie terenu'};
    if(techs.includes('tf_heavy')) return {lv:4, cost:200, sea:true, deep:false, brush:true, radius:0, name:'Roboty ciężkim sprzętem'};
    if(techs.includes('tf_dynamite')) return {lv:3, cost:500, sea:true, deep:false, brush:false, radius:0, name:'Wysadzanie · Koparki parowe'};
    if(techs.includes('tf_geojung')) return {lv:2, cost:1000, sea:false, deep:false, brush:false, radius:0, name:'Roboty dźwigiem'};
    if(techs.includes('tf_earth')) return {lv:1, cost:1600, sea:false, deep:false, brush:false, radius:0, name:'Roboty łopatą'};
    return {lv:0, cost:0, sea:false, deep:false, brush:false, radius:0, name:''};
  }

  function nextTer(cur, dir){
    // 평야(11)·사막(12)·툰드라(13)·설원(14)·밀림(15)은 초원(10) 높이와 동일 취급
    const norm = (cur>=10 && cur<=15) ? 10 : cur;
    const idx = ELEV_LADDER.indexOf(norm);
    if(idx < 0) return cur;
    const ni = idx + (dir>0 ? 1 : -1);
    if(ni < 0 || ni >= ELEV_LADDER.length) return cur;
    return ELEV_LADDER[ni];
  }

  function applyTerraformTile(j, dir, silent){
    if(typeof HEX==='undefined' || !G || !G.p) return false;
    if(j<0 || j>=HEX.ter.length) return false;
    if(HEX.city && HEX.city[j]) return false; // 고을 자리 보호
    const tier = tfTier();
    if(tier.lv === 0) return false;

    const cur = HEX.ter[j];
    const nxt = nextTer(cur, dir);
    if(nxt === cur) return false;

    // 권한 체크: 바다↔육지 변경은 3단계(화약·증기 굴착)부터, 깊은 바다는 5단계(자동화)부터
    const curSea = cur < 10, nxtSea = nxt < 10;
    if((curSea || nxtSea) && !tier.sea){
      if(!silent && typeof toast==='function') toast('Osuszanie lub pogłębianie morza wymaga badania \'Wysadzanie · Koparki parowe\'.');
      return false;
    }
    if((cur===0 || nxt===0) && !tier.deep){
      if(!silent && typeof toast==='function') toast('Przebudowa głębokiego morza wymaga badania \'Automatyczne kształtowanie terenu\'.');
      return false;
    }
    if(G.p.money < tier.cost){
      if(!silent && typeof toast==='function') toast(`Za mało pieniędzy (potrzeba: ${fmt(tier.cost)} nyang).`);
      return false;
    }

    G.p.money -= tier.cost;
    HEX.ter[j] = nxt;
    if(HEX.land) HEX.land[j] = nxt >= 10 ? 1 : 0;
    if(HEX.forest && (nxt < 10 || nxt >= 16 || tier.lv >= 2)) HEX.forest[j] = 0;

    G.terMod = G.terMod || {};
    G.terMod[j] = nxt;
    return true;
  }

  // 세이브 로드 시 변경된 지형 자동 복원 + 변경 타일 실시간 렌더링
  if(typeof drawMap==='function'){
    const _dmTf = drawMap;
    drawMap = function(cv, Gobj, UIST){
      if(Gobj && Gobj.terMod && typeof HEX!=='undefined'){
        for(const [k, v] of Object.entries(Gobj.terMod)){
          const j = +k;
          if(HEX.ter[j] !== v){
            HEX.ter[j] = v;
            if(HEX.land) HEX.land[j] = v >= 10 ? 1 : 0;
          }
        }
      }
      _dmTf(cv, Gobj, UIST);
      // 수정된 지형 타일을 맵 위에 즉시 표시 (실시간 문지르기 피드백)
      try{
        if(!Gobj || !Gobj.terMod || typeof HEX==='undefined' || typeof TER==='undefined' || typeof hexCenter!=='function' || typeof hexPath!=='function') return;
        const keys = Object.keys(Gobj.terMod);
        if(!keys.length) return;
        const g = cv.getContext('2d');
        const dpr = cv._dpr || 1;
        g.save();
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.translate(cv.width/dpr/2, cv.height/dpr/2);
        g.scale(CAM.z, CAM.z);
        g.translate(-CAM.x, -CAM.y);
        for(const k of keys){
          const j = +k;
          const r = Math.floor(j / HEX.cols), c = j % HEX.cols;
          const [x, y] = hexCenter(c, r);
          const td = TER[HEX.ter[j]];
          if(!td) continue;
          hexPath(g, x, y, HX.R * 1.02);
          g.fillStyle = `rgba(${td.c[0]},${td.c[1]},${td.c[2]},0.85)`;
          g.fill();
          g.strokeStyle = 'rgba(255,255,255,0.28)';
          g.lineWidth = 0.8 / CAM.z;
          g.stroke();
        }
        g.restore();
      }catch(e){}
      updateBrushUI();
    };
  }

  // 4. 타일 클릭 창(tileWin)에 땅 높이기 / 낮추기 버튼 추가
  if(typeof tileWin==='function'){
    const _twTf = tileWin;
    tileWin = function(j){
      _twTf(j);
      try{
        const tier = tfTier();
        if(tier.lv === 0 || !HEX || (HEX.city && HEX.city[j])) return;
        const w = document.querySelector('#win');
        if(!w) return;
        const cur = HEX.ter[j];
        const upT = nextTer(cur, 1), dnT = nextTer(cur, -1);
        const box = document.createElement('div');
        box.style.cssText = 'margin-top:10px;padding-top:8px;border-top:1px dashed #c8b89a';
        box.innerHTML = `<h4 style="margin:0 0 6px">Prace terenowe (${tier.name} · ${fmt(tier.cost)} nyang)</h4>
          <div class="acts">
            <button class="act" id="tf-up"${upT===cur||G.p.money<tier.cost?' disabled':''}><span>⛰️ Podnieś teren</span><small>${TER[cur].n} → ${TER[upT].n}</small></button>
            <button class="act" id="tf-dn"${dnT===cur||G.p.money<tier.cost?' disabled':''}><span>⛏️ Obniż teren</span><small>${TER[cur].n} → ${TER[dnT].n}</small></button>
          </div>`;
        w.appendChild(box);
        const bUp = box.querySelector('#tf-up'), bDn = box.querySelector('#tf-dn');
        if(bUp) bUp.onclick = ()=>{ if(applyTerraformTile(j, 1, false)){ if(typeof refresh==='function') refresh(); tileWin(j); } };
        if(bDn) bDn.onclick = ()=>{ if(applyTerraformTile(j, -1, false)){ if(typeof refresh==='function') refresh(); tileWin(j); } };
      }catch(e){}
    };
  }

  // 5. 지도 화면 「지형 문지르기」 브러시 UI 및 드래그(문지르기) 입력 처리
  let tfBar = null;
  let brushDown = false;
  let stroked = new Set();

  function updateBrushUI(){
    try{
      if(typeof document==='undefined' || typeof UI==='undefined') return;
      const tier = tfTier();
      const show = UI.mode==='map' && tier.brush;
      if(!show){
        if(tfBar) tfBar.style.display='none';
        if(UI.tfBrush) UI.tfBrush=null;
        return;
      }
      if(!tfBar){
        tfBar = document.createElement('div');
        tfBar.id = 'tf-brush-bar';
        tfBar.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:40;display:flex;gap:6px;background:rgba(28,24,18,0.88);padding:6px 10px;border-radius:10px;border:1px solid #8a734a;color:#f5ebd6;font-size:13px;align-items:center;box-shadow:0 4px 12px rgba(0,0,0,0.35)';
        tfBar.innerHTML = `<span id="tf-b-lbl" style="font-weight:700;margin-right:4px">Pędzel terenu</span>
          <button id="tf-b-up" style="padding:4px 9px;border-radius:6px;border:1px solid #777;background:#3a3226;color:#fff;cursor:pointer">⛰️ Podnieś</button>
          <button id="tf-b-dn" style="padding:4px 9px;border-radius:6px;border:1px solid #777;background:#3a3226;color:#fff;cursor:pointer">⛏️ Obniż</button>
          <button id="tf-b-off" style="padding:4px 8px;border-radius:6px;border:1px solid #777;background:#222;color:#ccc;cursor:pointer">✖</button>`;
        document.body.appendChild(tfBar);
        tfBar.querySelector('#tf-b-up').onclick = ()=>{ UI.tfBrush = UI.tfBrush==='up'?null:'up'; updateBrushUI(); };
        tfBar.querySelector('#tf-b-dn').onclick = ()=>{ UI.tfBrush = UI.tfBrush==='down'?null:'down'; updateBrushUI(); };
        tfBar.querySelector('#tf-b-off').onclick = ()=>{ UI.tfBrush = null; updateBrushUI(); };
      }
      tfBar.style.display='flex';
      const lbl = tfBar.querySelector('#tf-b-lbl');
      if(lbl) lbl.textContent = `Pędzel terenu (${fmt(tier.cost)} nyang${tier.radius?'·szeroki':''})`;
      const u = tfBar.querySelector('#tf-b-up'), d = tfBar.querySelector('#tf-b-dn');
      if(u) u.style.background = UI.tfBrush==='up' ? '#2e7d32' : '#3a3226';
      if(d) d.style.background = UI.tfBrush==='down' ? '#1565c0' : '#3a3226';
    }catch(e){}
  }

  function brushAtEvent(cv, e){
    if(!UI || !UI.tfBrush || UI.mode!=='map') return;
    const r = cv.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const [wx, wy] = screenToWorld(cv, x, y);
    const [c, row] = hexAt(wx, wy);
    if(c<0 || row<0 || c>=HEX.cols || row>=HEX.rows) return;
    const tier = tfTier();
    const dir = UI.tfBrush==='up' ? 1 : -1;
    const targets = [[c, row]];
    if(tier.radius > 0){
      const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
      for(const [dc, dr] of dirs) targets.push([c+dc, row+dr]);
    }
    let changed = false;
    for(const [tc, tr] of targets){
      if(tc<0 || tr<0 || tc>=HEX.cols || tr>=HEX.rows) continue;
      const j = tr * HEX.cols + tc;
      if(stroked.has(j)) continue;
      stroked.add(j);
      if(applyTerraformTile(j, dir, true)) changed = true;
    }
    if(changed && typeof refresh==='function') refresh();
  }

  // 캔버스 포인터 이벤트에 캡처 단계로 문지르기 연결
  if(typeof document!=='undefined'){
    const attachBrush = ()=>{
      const cv = (typeof CV!=='undefined' && CV) || document.querySelector('canvas');
      if(!cv || cv._tfBound) return;
      cv._tfBound = true;
      cv.addEventListener('pointerdown', e=>{
        if(typeof UI!=='undefined' && UI.mode==='map' && UI.tfBrush){
          e.stopImmediatePropagation();
          brushDown = true;
          stroked.clear();
          brushAtEvent(cv, e);
        }
      }, true);
      cv.addEventListener('pointermove', e=>{
        if(brushDown && typeof UI!=='undefined' && UI.mode==='map' && UI.tfBrush){
          e.stopImmediatePropagation();
          brushAtEvent(cv, e);
        }
      }, true);
      window.addEventListener('pointerup', ()=>{ brushDown = false; stroked.clear(); });
    };
    setTimeout(attachBrush, 300);
  }
})();

;/* ===== [트로피코5식 2계층 인구·일자리·만족도 + 대표 인물 공작 시스템] ===== */
(function(){
  const GROUPS = [
    {k:'farmer',   n:'Rolnicy · Rybacy',   w:0.36},
    {k:'worker',   n:'Rzemieślnicy · Robotnicy', w:0.24},
    {k:'merchant', n:'Kupcy · Finansiści', w:0.16},
    {k:'scholar',  n:'Uczeni konfucjańscy',   w:0.10},
    {k:'soldier',  n:'Żołnierze · Policja',   w:0.08},
    {k:'unemp',    n:'Bezrobotni · Biedni',   w:0.06}
  ];

  // 건물별 제공 일자리 (실제 인구 기준 단위) & 주거/오락 공급량
  const JOB_MAP = {
    market:3500, workshop:4000, factory:14000, foodhub:18000, power:6000,
    shipyard:7000, station:6000, port:4000, subway:9000,
    clothworks:10000, metalworks:12000, powderworks:10000, arsenal:15000,
    motorworks:16000, carworks:22000, truckworks:24000, semicon:28000,
    pharma:14000, nuclear:10000, greenpower:7000, centralbank:6000,
    snack:1500, bakery:1800, conv:2200, cafe:2200, theater:3000, zoo:4000,
    brewery:5000, gwanyo:5000, najeon:5000, hongsam:6000, gaekju:3500, haegwan:4000,
    academy:2000, school:4000, langsch:2000, multicul:2500, seonggyun:4500, scilab:8000, spacecenter:10000,
    pharmacy:1200, hwalinseo:2000, hospital:5000, police:3500, intel:3000, cctv:2500, uigeumbu:3500,
    camp:5000, airfield:7000, missile:6000, tongjeyeong:7000, navalbase:12000,
    museum:4000, broadcast:5000, stadium:6000, cruise:7000, oncheon:4500, pungryu:2500, ssireum:2500
  };
  const HOUSE_MAP = {mansion:6000, home:2000, apartment:45000, w_gyeongbok:15000, w_hwaseong:25000};
  const FUN_MAP = {tavern:8, gamble:6, theater:18, zoo:16, cafe:10, pungryu:14, ssireum:14, oncheon:20, museum:18, broadcast:22, stadium:24, cruise:22, w_tower:30};

  const SURN = ['Kim ','Lee ','Park ','Choi ','Jeong ','Kang ','Jo ','Yun ','Jang ','Im ','Han ','Oh ','Seo ','Shin ','Kwon ','Hwang ','Ahn ','Song ','Yu ','Hong '];
  const GIVN = ['Deoksu','Manseok','Cheolsu','Yeongho','Gicheol','Suni','Chunhyang','Boknam','Sangcheol','Byeongho','Myeongsu','Jinho','Seokgu','Doyun','Taesu','Chilseong','Pansu','Yongpal','Haksu','Gyeongsik'];
  const ROLES = [
    {role:'Podżegacz strajków',   group:'worker',   loy:28, infl:4},
    {role:'Uczony dysydent',   group:'scholar',  loy:32, infl:4},
    {role:'Potężny szef kupiecki',   group:'merchant', loy:52, infl:5},
    {role:'Wiejski możny',     group:'farmer',   loy:45, infl:4},
    {role:'Kapitan milicji',     group:'soldier',  loy:55, infl:3},
    {role:'Boss slumsów',   group:'unemp',    loy:25, infl:3},
    {role:'Przywódca sekty',   group:'unemp',    loy:18, infl:4},
    {role:'Szef związku w fabryce',   group:'worker',   loy:40, infl:5}
  ];

  function cl(v, a=0, b=100){ return Math.max(a, Math.min(b, Math.round(v))); }

  // 1계층: O(1) 집단 통계 계산 (도시 인구 10만~100만이어도 0.05ms 미만)
  function calcCityPopStats(c, raw){
    const pop = Math.max(1000, Math.round(c.pop || 10000));
    const bld = c.bld || [];
    // 기본 농업/토착 일자리 + 건물 일자리 합산
    let jobs = Math.round((c.size || 2) * 14000 + (c.agri || 30) * 650 + (c.biz || 30) * 450);
    let houseCap = Math.round((c.size || 2) * 28000 + (c.agri || 30) * 300);
    let funPts = 15 + (c.mind || 50) * 0.3;

    for(const b of bld){
      if(JOB_MAP[b]) jobs += JOB_MAP[b];
      if(HOUSE_MAP[b]) houseCap += HOUSE_MAP[b];
      if(FUN_MAP[b]) funPts += FUN_MAP[b];
    }

    const workForce = Math.round(pop * 0.65);
    const employed = Math.min(workForce, jobs);
    const unempRate = workForce > 0 ? Math.max(0, (workForce - employed) / workForce) : 0;

    // 5대 만족도 (0~100)
    const satFood  = cl(35 + (c.agri || 40) * 0.65 + (bld.includes('foodhub') ? 20 : 0) + (bld.includes('conv') ? 10 : 0));
    const satHouse = cl((houseCap / pop) * 75 + (bld.includes('apartment') ? 15 : 0));
    const satJob   = cl((1 - unempRate) * 100);
    const satFun   = cl(funPts);
    const satSafe  = cl(25 + (c.safe || 40) * 0.75 + (bld.includes('police') ? 10 : 0) + (bld.includes('cctv') ? 8 : 0));

    // 대표 인물(2계층)의 계층별 영향력 보정
    c.t5_mod = c.t5_mod || {};
    const vips = ensureCityVips(c);
    const groupBonus = {farmer:0, worker:0, merchant:0, scholar:0, soldier:0, unemp:0};
    for(const v of vips){
      if(v.status === 'bribed') groupBonus[v.group] += v.infl * 3;
      else if(v.status === 'active' && v.loy < 35) groupBonus[v.group] -= v.infl * 2;
    }

    const baseSat = (satFood + satHouse + satJob + satFun + satSafe) / 5;
    const rows = GROUPS.map(g=>{
      const cnt = g.k === 'unemp'
        ? Math.round(workForce * unempRate)
        : Math.round((pop - Math.round(workForce * unempRate)) * (g.w / 0.94));
      const mod = (c.t5_mod[g.k] || 0) + (window.Policy1209 ? window.Policy1209.polMod(g.k) : ((c.t5_pol && c.t5_pol[g.k]) || 0)) + (groupBonus[g.k] || 0);
      let sup = baseSat + mod;
      if(g.k === 'unemp') sup -= 18;
      if(g.k === 'scholar') sup += ((c.edu || 40) - 50) * 0.35;
      if(g.k === 'merchant') sup += ((c.biz || 40) - 50) * 0.35;
      if(g.k === 'farmer') sup += ((c.agri || 40) - 50) * 0.35;
      return { k:g.k, n:g.n, cnt, sup:cl(sup) };
    });

    const approval = cl(rows.reduce((s, r)=>s + r.sup * (r.cnt / pop), 0));
    const __st = { pop, workForce, jobs, employed, unempRate, satFood, satHouse, satJob, satFun, satSafe, approval, rows };
    if(!raw && window.Policy1209) window.Policy1209.overlay(c, __st);   // 12/09 policy1209: 저장된 계층 만족도로 덮어 보여 줌
    return __st;
  }

  // 2계층: 도시당 최대 6명 대표 인물 생성·유지
  window.__CP1130 = { calc: calcCityPopStats };
  function ensureCityVips(c){
    if(!c.t5_vip) c.t5_vip = [];
    const alive = c.t5_vip.filter(v => v.status === 'active' || v.status === 'bribed' || v.status === 'jailed');
    let seed = (c.id ? c.id.split('').reduce((a,ch)=>a+ch.charCodeAt(0), 0) : 17) + c.t5_vip.length * 31;
    const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 12) % n; };   // 12/09 낮은 비트 반복으로 대표 인물이 전부 같은 계층이던 것 고침
    while(alive.length < 6){
      const tpl = ROLES[rnd(ROLES.length)];
      const nm = SURN[rnd(SURN.length)] + GIVN[rnd(GIVN.length)];
      const v = {
        id: 'vip_' + Date.now().toString(36) + '_' + rnd(99999),
        name: nm,
        role: tpl.role,
        group: tpl.group,
        infl: tpl.infl,
        loy: cl(tpl.loy + (rnd(21) - 10), 10, 85),
        status: 'active',
        bribeCost: tpl.infl * 2500
      };
      c.t5_vip.push(v);
      alive.push(v);
    }
    return c.t5_vip;
  }

  const ST_LBL = {active:'Aktywny', bribed:'Pozyskany', jailed:'W więzieniu', exiled:'Wygnany', dead:'Nie żyje'};
  const GRP_N = Object.fromEntries(GROUPS.map(g=>[g.k, g.n]));

  // 정치 공작 4종 실행 (포섭·하옥·추방·암살·석방)
  async function vipAction(c, v, act){
    const p = G.p;
    c.t5_mod = c.t5_mod || {};
    const bld = c.bld || [];

    if(act === 'bribe'){
      const cost = v.bribeCost;
      if(p.money < cost) return say(`Za mało pieniędzy (potrzeba: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'bribed';
      v.loy = 90;
      c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) + 12, -35, 35);
      c.mind = cl((c.mind||50) + 4);
      if(typeof addHope==='function') addHope(2, `${c.name} ${v.name} — Pozyskaj`);
      toast(`${v.name}(${v.role}) pozyskany · ${GRP_N[v.group]} poparcie rośnie`);
    }
    else if(act === 'jail'){
      if(!bld.includes('prison') && !bld.includes('police')) return say('Aby uwięzić, miasto potrzebuje \'Posterunku policji\' lub \'Więzienia\'.');
      const cost = 1000;
      if(p.money < cost) return say(`Za mało pieniędzy (potrzeba: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'jailed';
      c.order = cl((c.order||50) + 4);
      c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) - 6, -35, 35);
      if(typeof addFear==='function') addFear(3, `${c.name} ${v.name} — Uwięź`);
      toast(`${v.name} uwięziony · porządek w mieście +4, strach rośnie`);
    }
    else if(act === 'release'){
      v.status = 'active';
      v.loy = cl(v.loy + 10);
      c.mind = cl((c.mind||50) + 2);
      toast(`${v.name} — Uwolnij`);
    }
    else if(act === 'exile'){
      const hasIsl = p.techs && p.techs.includes('n_island');
      const cost = hasIsl ? 0 : 3000;
      if(p.money < cost) return say(`Za mało pieniędzy (potrzeba: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'exiled';
      c.safe = cl((c.safe||50) + 3);
      if(hasIsl) c.order = cl((c.order||50) + 6);
      c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) - 8, -35, 35);
      if(typeof addFear==='function') addFear(4, `${c.name} ${v.name} ${hasIsl?'Zesłanie na wyspę':'Wygnanie'}`);
      toast(`${v.name} ${hasIsl?'Zesłanie na wyspę':'Wydalenie z kraju'} gotowe`);
    }
    else if(act === 'kill'){
      if(!bld.includes('intel') && !bld.includes('uigeumbu')) return say('Zamach wymaga \'Wywiadu\' lub \'Sądu królewskiego\'.');
      const cost = 8000;
      if(p.money < cost) return say(`Za mało pieniędzy (potrzeba: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'dead';
      c.safe = cl((c.safe||50) + 5);
      c.order = cl((c.order||50) + 5);
      const leaked = Math.random() < 0.30;
      if(leaked){
        c.mind = cl((c.mind||50) - 10);
        c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) - 18, -35, 35);
        if(typeof addFear==='function') addFear(8, `${c.name} ${v.name} — Zamach wyszedł na jaw`);
        await say(`Twój agent usunął ${v.name}(${v.role}), ale plotka się rozeszła! Nastroje w mieście -10, ${GRP_N[v.group]} jest wściekły.`);
      } else {
        if(typeof addFear==='function') addFear(3, `${c.name} — Tajne usunięcie`);
        toast(`${v.name} — Tajne usunięcie udane (plotka stłumiona · Bezpieczeństwo +5)`);
      }
    }
    if(typeof refresh==='function') refresh();
    tropicoWin(c);
  }

  // 민정·일자리·대표 인물 관리 UI 창
  function tropicoWin(c){
    const st = calcCityPopStats(c);
    const vips = ensureCityVips(c).filter(v => v.status !== 'exiled' && v.status !== 'dead');
    const bld = c.bld || [];
    const canJail = bld.includes('prison') || bld.includes('police');
    const canKill = bld.includes('intel') || bld.includes('uigeumbu');
    const hasIsl = G.p && G.p.techs && G.p.techs.includes('n_island');

    const html = `
      <p class="sub">Rzeczywista ludność <b>${fmt(st.pop)}</b> · Miejsca pracy <b>${fmt(st.jobs)}</b> · Bezrobocie <b>${Math.round(st.unempRate*100)}%</b> · Ogólne poparcie <b>${st.approval}%</b></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px;font-size:12px">
        <span>🍚 Żywność <b>${st.satFood}</b></span>
        <span>🏠 Mieszkania <b>${st.satHouse}</b></span>
        <span>⚒️ Praca <b>${st.satJob}</b></span>
        <span>🎭 Rozrywka <b>${st.satFun}</b></span>
        <span>🛡️ Bezpieczeństwo <b>${st.satSafe}</b></span>
      </div>
      <h4 style="margin:6px 0 4px">Warstwy (statystyka grup)</h4>
      <table class="tbl">
        <tr><th>Warstwa</th><th>Ludzie</th><th>Poparcie</th></tr>
        ${st.rows.map(r=>`<tr><td>${r.n}</td><td>${fmt(r.cnt)}</td><td><b>${r.sup}%</b></td></tr>`).join('')}
      </table>
      <h4 style="margin:10px 0 4px">Osoby pod obserwacją (operacje polityczne)</h4>
      <table class="tbl">
        <tr><th>Osoba</th><th>Warstwa · Stan</th><th>Operacja</th></tr>
        ${vips.map(v=>`<tr>
          <td><b>${v.name}</b><br><small>${v.role} · Wpływy ${v.infl}</small></td>
          <td><small>${GRP_N[v.group]}<br>${ST_LBL[v.status]} (Lojalność ${v.loy})</small></td>
          <td>
            ${v.status==='active'?`<button data-v="${v.id}" data-a="bribe">Pozyskaj (${fmt(v.bribeCost)})</button>`:''}
            ${v.status!=='jailed'?`<button data-v="${v.id}" data-a="jail"${canJail?'':' disabled'}>Uwięź (1k)</button>`:`<button data-v="${v.id}" data-a="release">Uwolnij</button>`}
            <button data-v="${v.id}" data-a="exile">${hasIsl?'Zesłanie na wyspę (za darmo)':'Wygnanie (3k)'}</button>
            <button data-v="${v.id}" data-a="kill"${canKill?'':' disabled'}>Zamach (8k)</button>
          </td>
        </tr>`).join('')}
      </table>
      <p class="sub" style="margin-top:6px"><small>※ Więzienie: wymaga posterunku lub więzienia / Zamach: wymaga wywiadu lub sądu królewskiego (30% ryzyka przecieku) / Każdy pozyskany kosztuje 300 nyang miesięcznie</small></p>
    `;

    openWin(`${c.name} — Sprawy cywilne · ludność · operacje`, html, w=>{
      w.querySelectorAll('button[data-v]').forEach(btn=>{
        btn.onclick = ()=>{
          const v = (c.t5_vip||[]).find(x=>x.id===btn.dataset.v);
          if(v) vipAction(c, v, btn.dataset.a);
        };
      });
    });
  }

  // 관아·정보부·감옥 메뉴에 민정·공작 버튼 연결
  if(typeof bActions==='function'){
    const _baT5 = bActions;
    bActions = function(id, c){
      const A = _baT5(id, c);
      if(c && c.owner==='player' && (id==='gwana' || id==='intel' || id==='prison' || id==='uigeumbu')){
        A.push({l:'Sprawy cywilne · praca · osoby pod obserwacją',note:'pozyskać · uwięzić · wygnać · zgładzić', fn:()=>tropicoWin(c)});
      }
      return A;
    };
  }

  // 월말 틱 연동: 포섭 유지비 + 극심한 실업/저지지율 민심 반영 (가벼운 O(도시수) 연산)
  if(typeof dailyTick==='function'){
    const _dtT5 = dailyTick;
    dailyTick = function(){
      _dtT5();
      try{
        if(!G || !G.p || G.d !== 30) return;
        let bribeUpkeep = 0;
        for(const c of Object.values(G.cities || {})){
          if(c.owner !== 'player') continue;
          const st = calcCityPopStats(c);
          if(c.t5_vip){
            for(const v of c.t5_vip) if(v.status === 'bribed') bribeUpkeep += 300;
          }
          if(st.unempRate > 0.35 || st.approval < 35){
            c.mind = cl((c.mind || 50) - 2);
            if(G.news) G.news.push(`${c.name}: bezrobocie ${Math.round(st.unempRate*100)}% · poparcie ${st.approval}% — nastroje są niespokojne.`);
          } else if(st.approval >= 75){
            c.mind = cl((c.mind || 50) + 1);
          }
        }
        if(bribeUpkeep > 0){
          G.p.money = Math.max(0, G.p.money - bribeUpkeep);
        }
      }catch(e){}
    };
  }
})();

;/* ===== [왕정 정책 · 계층별 반란/선정 기념물 이벤트] ===== */
(function(){
  const GRP_N = {farmer:'Rolnicy · Rybacy', worker:'Rzemieślnicy · Robotnicy', merchant:'Kupcy · Finansiści', scholar:'Uczeni konfucjańscy', soldier:'Żołnierze · Policja', unemp:'Bezrobotni · Biedni'};

  // 1. 왕정 체제 정책 16종 (시행/폐지 가능 · 계층별 호불호 + 국가 효과)
  const POLICIES = [
    {id:'p_daedong',  cat:'Podatki · Ziemia', n:'Reforma Daedong i Gyunyeok',   upkeep:0,    pref:{farmer:14, unemp:10, merchant:4, scholar:-6},  fx:'Stabilizuje rolnictwo i nastroje, łagodzi niezadowolenie chłopów'},
    {id:'p_rent',     cat:'Podatki · Ziemia', n:'Dekret obniżki czynszu dzierżawnego',      upkeep:400,  pref:{farmer:18, unemp:10, scholar:-12},              fx:'Mocno ogranicza ryzyko powstania chłopskiego jak w roku Gabo'},
    {id:'p_wartax',   cat:'Podatki · Ziemia', n:'Mobilizacja wojenna · Wysokie podatki',   upkeep:-3000,pref:{soldier:6, farmer:-15, worker:-12, merchant:-12, unemp:-15}, fx:'Skarb +3000 nyang miesięcznie (ryzyko buntu gwałtownie rośnie)'},
    {id:'p_labor',    cat:'Przemysł · Praca', n:'8-godzinny dzień pracy w fabrykach',  upkeep:500,  pref:{worker:18, unemp:8, merchant:-10},              fx:'Hamuje strajki generalne rzemieślników i fabryk, nastroje +'},
    {id:'p_freebiz',  cat:'Przemysł · Praca', n:'Zniesienie monopoli targowych (wolny handel)', upkeep:-1500, pref:{merchant:18, worker:6, scholar:-8},        fx:'Podatek handlowy +1500 nyang miesięcznie'},
    {id:'p_credit',   cat:'Przemysł · Praca', n:'Obligacje · Tanie kredyty',     upkeep:300,  pref:{merchant:14, worker:8, farmer:4},               fx:'Ożywia handel i wytwórczość, nastroje lekko w górę'},
    {id:'p_openport', cat:'Zagranica · Handel', n:'Dekret o otwarciu portów i handlu morskim',   upkeep:-1200,pref:{merchant:16, worker:8, scholar:-10, farmer:-4}, fx:'Cło +1200 nyang miesięcznie'},
    {id:'p_confuc',   cat:'Nauka · Kultura', n:'Wspieranie akademii konfucjańskich',   upkeep:400,  pref:{scholar:18, farmer:-4, merchant:-4},            fx:'Maksymalne poparcie uczonych, edukacja +'},
    {id:'p_silhak',   cat:'Nauka · Kultura', n:'Dekret Silhak i nowej wiedzy', upkeep:600,  pref:{scholar:10, worker:8, merchant:8},              fx:'Równe poparcie wszystkich warstw, rośnie duch badań'},
    {id:'p_press',    cat:'Nauka · Kultura', n:'Wolność prasy i petycji',   upkeep:200,  pref:{scholar:14, merchant:10, worker:10, soldier:-6},fx:'Nadzieja i sława rosną, nastroje się poprawiają'},
    {id:'p_milit',    cat:'Wojsko · Bezpieczeństwo', n:'Zbrojenia · Faworyzowanie oficerów',upkeep:1000, pref:{soldier:18, farmer:-8, unemp:-6},               fx:'Zapobiega buntom, wzmacnia bezpieczeństwo i dyscyplinę'},
    {id:'p_militia',  cat:'Wojsko · Bezpieczeństwo', n:'Milicja · Straż lokalna',    upkeep:300,  pref:{soldier:10, farmer:8, scholar:6},               fx:'Zrównoważone wzmocnienie bezpieczeństwa i obrony'},
    {id:'p_curfew',   cat:'Wojsko · Bezpieczeństwo', n:'Ścisłe tabliczki tożsamości · Godzina policyjna',upkeep:200,  pref:{soldier:10, scholar:6, worker:-10, merchant:-8, unemp:-8}, fx:'Porządek i bezpieczeństwo mocno rosną'},
    {id:'p_relief',   cat:'Opieka · Społeczeństwo', n:'Ustawa o darmowej pomocy w głodzie', upkeep:1200, pref:{unemp:20, farmer:10, merchant:-6},              fx:'Zapobiega głodowi i rozruchom biedoty, nadzieja +'},
    {id:'p_frugal',   cat:'Opieka · Społeczeństwo', n:'Dekret przeciw zbytkowi · o oszczędności',   upkeep:0,    pref:{farmer:8, scholar:10, unemp:6, merchant:-14},   fx:'Porządek rośnie, korupcja hamowana'},
    {id:'p_equal',    cat:'Opieka · Społeczeństwo', n:'Równość · Zniesienie systemu stanowego', upkeep:800, pref:{farmer:15, worker:15, unemp:18, scholar:-20},  fx:'Nadzieja i sława gwałtownie rosną (silny sprzeciw uczonych)'}
  ];

  window.__POL_OLD = POLICIES;   // 12/09 policy1209: 정책 이름·표를 새 창에서 씀
  function activePolicies(){
    if(!G) return [];
    if(!Array.isArray(G.policies)) G.policies = [];
    return G.policies;
  }

  function policyModByGroup(){
    const act = activePolicies();
    const mod = {farmer:0, worker:0, merchant:0, scholar:0, soldier:0, unemp:0};
    for(const pid of act){
      const pol = POLICIES.find(x=>x.id===pid);
      if(!pol) continue;
      for(const [g, v] of Object.entries(pol.pref)) mod[g] = (mod[g]||0) + v;
    }
    return mod;
  }

  function cl(v, a=0, b=100){ return Math.max(a, Math.min(b, Math.round(v))); }

  // 정책 관리 UI 창
  function policyWin(c){
    if(window.Policy1209 && window.Policy1209.win) return window.Policy1209.win(c);   // 12/09 분야별 정책 창

    const act = activePolicies();
    const pmod = policyModByGroup();
    const netUpkeep = act.reduce((s, id)=>{ const pol=POLICIES.find(x=>x.id===id); return s+(pol?pol.upkeep:0); }, 0);

    const prefStr = pref => Object.entries(pref).map(([g,v])=>`<span style="color:${v>0?'#1b6b3a':'#b3261e'}">${GRP_N[g]} ${v>0?'+':''}${v}</span>`).join(' · ');

    const html = `
      <p class="sub">Polityka obowiązująca z dekretu królewskiego: <b>${act.length}</b> · Miesięczny skutek fiskalny: <b>${netUpkeep<=0?'+'+fmt(-netUpkeep):'-'+fmt(netUpkeep)} nyang</b></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 10px;font-size:12px">
        ${Object.entries(pmod).map(([g,v])=>`<span>${GRP_N[g]} <b style="color:${v>=0?'#1b6b3a':'#b3261e'}">${v>=0?'+':''}${v}</b></span>`).join('')}
      </div>
      <table class="tbl">
        <tr><th>Polityka</th><th>Preferencje warstw · Skutek</th><th>Wprowadź</th></tr>
        ${POLICIES.map(pol=>{
          const on = act.includes(pol.id);
          return `<tr>
            <td><b>${pol.n}</b><br><small>${pol.cat} · ${pol.upkeep===0?'Za darmo':pol.upkeep>0?`Miesięcznie -${fmt(pol.upkeep)} nyang`:`Miesięcznie +${fmt(-pol.upkeep)} nyang`}</small></td>
            <td><small>${prefStr(pol.pref)}<br>${(window.Policy1209 && window.Policy1209.fx(pol.id)) || pol.fx}</small></td>
            <td><button data-pol="${pol.id}" style="${on?'background:#1b6b3a;color:#fff':''}">${on?'Obowiązuje (uchyl)':'Wprowadź'}</button></td>
          </tr>`;
        }).join('')}
      </table>
    `;

    openWin('Polityka dworu (dekrety królewskie)', html, w=>{
      w.querySelectorAll('button[data-pol]').forEach(btn=>{
        btn.onclick = ()=>{
          const pid = btn.dataset.pol;
          const idx = act.indexOf(pid);
          const pol = POLICIES.find(x=>x.id===pid);
          if(idx >= 0){
            act.splice(idx, 1);
            if(typeof toast==='function') toast(`「${pol.n}」 uchylona.`);
          } else {
            act.push(pid);
            if(pol.id==='p_equal' && typeof addHope==='function') addHope(6, 'Zniesienie systemu stanowego');
            if(pol.id==='p_press' && typeof addHope==='function') addHope(3, 'Wolna prasa');
            if(pol.id==='p_curfew' && typeof addFear==='function') addFear(3, 'Godzina policyjna');
            if(typeof toast==='function') toast(`「${pol.n}」 ogłoszona.`);
          }
          // 내 모든 고을의 계층 보정에 즉시 반영
          for(const ct of Object.values(G.cities||{})){
            if(ct.owner==='player'){
              ct.t5_pol = policyModByGroup();
            }
          }
          if(typeof refresh==='function') refresh();
          policyWin(c);
        };
      });
    });
  }

  // 2. 계층별 만족도 기반 반란·파업(갑오 농민반란 참고) & 선정 기념물(송덕비·동상·장승) 이벤트
  const MONUMENTS = {
    jangseung: {n:'Jangseung (słupy strażnicze)', fx:'Higiena +3, Bezpieczeństwo +3, Nadzieja +3'},
    songdeok:  {n:'Songdeokbi (stela cnoty)',              fx:'Nastroje +5, Sława +15, Nadzieja +5'},
    statue:    {n:'Brązowy posąg pana',                 fx:'Nastroje +8, Handel +5, Sława +30, Nadzieja +8'}
  };

  function cityGroupApproval(c){
    const pmod = policyModByGroup();
    const base = cl((c.mind||50)*0.5 + (c.agri||50)*0.2 + (c.safe||50)*0.15 + (c.biz||50)*0.15);
    const mod = c.t5_mod || {};
    const monBonus = (c.monuments ? c.monuments.length * 4 : 0);
    return {
      farmer:   cl(base + (pmod.farmer||0) + (mod.farmer||0) + monBonus + ((c.agri||50)-50)*0.3),
      worker:   cl(base + (pmod.worker||0) + (mod.worker||0) + monBonus),
      merchant: cl(base + (pmod.merchant||0) + (mod.merchant||0) + monBonus + ((c.biz||50)-50)*0.3),
      scholar:  cl(base + (pmod.scholar||0) + (mod.scholar||0) + monBonus + ((c.edu||50)-50)*0.3),
      soldier:  cl(base + (pmod.soldier||0) + (mod.soldier||0) + monBonus + ((c.safe||50)-50)*0.3),
      unemp:    cl(base - 10 + (pmod.unemp||0) + (mod.unemp||0) + monBonus)
    };
  }

  function triggerCrisisChoice(c, type){
    if(typeof openWin!=='function' || !G || !G.p) return;
    const p = G.p;
    const isGabo = (G.y === 1894);
    if(type === 'peasant'){
      const title = isGabo ? `Gabo ${c.name} — Powstanie chłopskie Donghak!` : `${c.name} — Powstanie chłopskie!`;
      const html = `<p>${c.name}: chłopi z bambusowymi włóczniami tłoczą się przed urzędem! ${isGabo?'W roku Gabo duch Donghak rozprzestrzenia się po ośmiu prowincjach.':'Wybuchł gniew na podatki i czynsze.'}</p>
        <div class="acts">
          <button class="act" id="ev-1"><span>Przyjąć żądania reform (3000 nyang · ulga w czynszach)</span><small>Poparcie chłopów +18, Nastroje +8, Nadzieja +4</small></button>
          <button class="act" id="ev-2"><span>Wysłać wojsko, by je zdusić</span><small>Porządek +8, Bezpieczeństwo +6 / ale Nastroje -10, Strach +6</small></button>
          <button class="act" id="ev-3"><span>Czekać (nic nie robić)</span><small>Rolnictwo -8, Handel -6, Nastroje -8</small></button>
        </div>`;
      openWin(title, html, w=>{
        w.querySelector('#ev-1').onclick = ()=>{
          p.money = Math.max(0, p.money - 3000);
          c.t5_mod = c.t5_mod||{}; c.t5_mod.farmer = cl((c.t5_mod.farmer||0)+18, -35, 35);
          c.mind = cl((c.mind||50)+8);
          if(typeof addHope==='function') addHope(4, `${c.name} — Reforma`);
          toast(`${c.name} Chłopi przyjęli reformę z radością i się rozeszli.`);
          closeWin();
        };
        w.querySelector('#ev-2').onclick = ()=>{
          c.order = cl((c.order||50)+8); c.safe = cl((c.safe||50)+6); c.mind = cl((c.mind||50)-10);
          if(typeof addFear==='function') addFear(6, `${c.name} — Powstanie zdławione`);
          toast(`${c.name} Powstanie stłumiono siłą.`);
          closeWin();
        };
        w.querySelector('#ev-3').onclick = ()=>{
          c.agri = cl((c.agri||50)-8); c.biz = cl((c.biz||50)-6); c.mind = cl((c.mind||50)-8);
          toast(`${c.name} Miasto poniosło ciężkie straty w buncie.`);
          closeWin();
        };
      });
    } else if(type === 'strike'){
      const html = `<p>${c.name}: rzemieślnicy i robotnicy rozpoczęli strajk generalny!</p>
        <div class="acts">
          <button class="act" id="ev-1"><span>Podnieść płace · porozumienie (2500 nyang)</span><small>Poparcie robotników +16, Nastroje +5, Nadzieja +3</small></button>
          <button class="act" id="ev-2"><span>Wysłać policję, by go rozbić</span><small>Porządek +6 / Poparcie robotników -10, Strach +4</small></button>
        </div>`;
      openWin(`${c.name} — Strajk generalny rzemieślników i fabryk`, html, w=>{
        w.querySelector('#ev-1').onclick = ()=>{
          p.money = Math.max(0, p.money - 2500);
          c.t5_mod = c.t5_mod||{}; c.t5_mod.worker = cl((c.t5_mod.worker||0)+16, -35, 35);
          c.mind = cl((c.mind||50)+5);
          if(typeof addHope==='function') addHope(3, `${c.name} — Strajk zażegnany`);
          toast(`${c.name} Robotnicy wrócili do pracy.`);
          closeWin();
        };
        w.querySelector('#ev-2').onclick = ()=>{
          c.order = cl((c.order||50)+6);
          c.t5_mod = c.t5_mod||{}; c.t5_mod.worker = cl((c.t5_mod.worker||0)-10, -35, 35);
          if(typeof addFear==='function') addFear(4, `${c.name} — Strajk złamany`);
          toast(`${c.name} Strajk rozbito siłą.`);
          closeWin();
        };
      });
    }
  }

  function checkMonthlyEvents(){
    if(window.Policy1209) return;   // 12/09 policy1209.js 가 이어받음
    if(!G || !G.p || G.d !== 30) return;
    const act = activePolicies();
    // 정책 월 재정 반영
    let polNet = 0;
    for(const pid of act){
      const pol = POLICIES.find(x=>x.id===pid);
      if(pol) polNet -= pol.upkeep;
    }
    if(polNet !== 0) G.p.money = Math.max(0, G.p.money + polNet);

    let crisisShown = false;
    for(const c of Object.values(G.cities||{})){
      if(c.owner !== 'player') continue;
      c.monuments = c.monuments || [];
      const ga = cityGroupApproval(c);
      const avg = Math.round((ga.farmer + ga.worker + ga.merchant + ga.scholar + ga.soldier + ga.unemp) / 6);

      // --- 긍정 이벤트: 장승 · 송덕비 · 동상 · 풍년 의연금 ---
      if((avg >= 78 || ga.farmer >= 82) && !c.monuments.includes('jangseung')){
        c.monuments.push('jangseung');
        c.san = cl((c.san||50)+3); c.safe = cl((c.safe||50)+3);
        if(typeof addHope==='function') addHope(3, `${c.name} — Wzniesiono jangseung`);
        if(G.news) G.news.push(`!${c.name} Modląc się o pokój, ludzie wznieśli 'Jangseung' u wejścia do wsi! (Higiena+3, Bezpieczeństwo+3)`);
      } else if((avg >= 82 || ga.scholar >= 85) && !c.monuments.includes('songdeok')){
        c.monuments.push('songdeok');
        c.mind = cl((c.mind||50)+5); G.p.fame = (G.p.fame||0) + 15;
        if(typeof addHope==='function') addHope(5, `${c.name} — Wzniesiono stelę cnoty`);
        if(G.news) G.news.push(`!${c.name} Na cześć dobrych rządów ludzie wznieśli stelę 'Songdeokbi'! (Nastroje+5, Sława+15)`);
      } else if((avg >= 88 || ga.merchant >= 88) && !c.monuments.includes('statue')){
        c.monuments.push('statue');
        c.mind = cl((c.mind||50)+8); c.biz = cl((c.biz||50)+5); G.p.fame = (G.p.fame||0) + 30;
        if(typeof addHope==='function') addHope(8, `${c.name} — Wzniesiono brązowy posąg`);
        if(G.news) G.news.push(`!${c.name} Na placu stanął 'Brązowy posąg' ku czci wielkich czynów! (Nastroje+8, Handel+5, Sława+30)`);
      } else if(avg >= 76 && Math.random() < 0.25){
        const gift = 2000 + (c.size||2)*800;
        G.p.money += gift;
        if(G.news) G.news.push(`${c.name} Ciesząc się pokojem, ludzie podarowali ${fmt(gift)} nyang.`);
      }

      // --- 부정 이벤트: 갑오식 농민 봉기 · 총파업 · 철시 · 상소 · 군란 ---
      const gaboBoost = (G.y === 1894) ? 12 : 0; // 갑오년엔 농민 반란 임계치 상승
      if(ga.farmer < (30 + gaboBoost) && !crisisShown && Math.random() < (G.y===1894 ? 0.5 : 0.35)){
        crisisShown = true;
        triggerCrisisChoice(c, 'peasant');
      } else if(ga.worker < 30 && !crisisShown && Math.random() < 0.35){
        crisisShown = true;
        triggerCrisisChoice(c, 'strike');
      } else if(ga.merchant < 30 && Math.random() < 0.35){
        c.biz = cl((c.biz||50)-4);
        if(G.news) G.news.push(`!${c.name} Niezadowoleni kupcy zamknęli kramy na znak protestu! (Handel -4)`);
      } else if(ga.scholar < 30 && Math.random() < 0.35){
        G.p.fame = Math.max(0, (G.p.fame||0)-5);
        if(G.news) G.news.push(`!${c.name} Uczeni złożyli petycję dziesięciu tysięcy podpisów przeciw dworowi! (Sława -5)`);
      } else if(ga.soldier < 30 && Math.random() < 0.35){
        c.safe = cl((c.safe||50)-5);
        if(G.news) G.news.push(`!${c.name} Żołnierze, niezadowoleni z traktowania, zdradzają oznaki buntu! (Bezpieczeństwo -5)`);
      }
    }
  }

  // 관아 메뉴에 정책 / 기념물 확인 연결
  if(typeof bActions==='function'){
    const _baPol = bActions;
    bActions = function(id, c){
      const A = _baPol(id, c);
      if(c && c.owner==='player' && id==='gwana'){
        A.push({l:`Wprowadź / uchyl politykę`,note:`obowiązuje: ${activePolicies().length}`, fn:()=>policyWin(c)});
        if(c.monuments && c.monuments.length){
          A.push({l:`Zobacz pomniki cnoty w mieście`,note:`${c.monuments.map(m=>MONUMENTS[m].n.split('(')[0]).join('·')}`, fn:()=>say(`${c.name} — pomniki:\n`+c.monuments.map(m=>`• ${MONUMENTS[m].n} — ${MONUMENTS[m].fx}`).join('\n'))});
        }
      }

      return A;
    };
  }

  // 월말 틱 연동
  if(typeof dailyTick==='function'){
    const _dtPol = dailyTick;
    dailyTick = function(){
      _dtPol();
      try{ checkMonthlyEvents(); }catch(e){}
    };
  }
})();

;/* ===== [도시 메뉴: 분류별 건축 · 투자 · 수리 · 철거 통합 UI] ===== */
(function(){
  // 건물 분류 매핑
  const CATS = [
    {k:'all',   n:'Wszystko'},
    {k:'adm',   n:'Administracja · Bezpieczeństwo'},
    {k:'biz',   n:'Handel · Kultura'},
    {k:'edu',   n:'Edukacja · Medycyna'},
    {k:'infra', n:'Infrastruktura · Transport'},
    {k:'mil',   n:'Wojsko'},
    {k:'prod',  n:'Produkcja · Fabryki'},
    {k:'wond',  n:'Cuda'}
  ];

  const BLD_CAT = {
    // 행정·치안·주거
    gwana:'adm', mansion:'adm', slum:'adm', home:'adm', store:'adm',
    intel:'adm', police:'adm', clean:'adm', prison:'adm', cctv:'adm',
    geumhwa:'adm', uigeumbu:'adm', yeongseon:'adm', apartment:'adm', centralbank:'adm', embassy:'adm', waegwan:'adm',
    // 상업·먹거리·문화·오락
    market:'biz', tavern:'biz', cloth:'biz', gamble:'biz',
    snack:'biz', conv:'biz', bakery:'biz', cafe:'biz', theater:'biz', zoo:'biz',
    gaekju:'biz', pungryu:'biz', ssireum:'biz', haegwan:'biz', oncheon:'biz',
    newspaper:'biz', museum:'biz', broadcast:'biz', stadium:'biz', cruise:'biz',
    // 교육·의료
    academy:'edu', school:'edu', langsch:'edu', multicul:'edu',
    pharmacy:'edu', hospital:'edu', hwalinseo:'edu', gwansang:'edu', seonggyun:'edu',
    scilab:'edu', pharma:'edu', spacecenter:'edu',
    // 기반·교통·에너지
    port:'infra', shipyard:'infra', station:'infra', power:'infra',
    yeokcham:'infra', subway:'infra', greenpower:'infra', nuclear:'infra',
    // 군사
    dojo:'mil', camp:'mil', airfield:'mil', missile:'mil',
    tongjeyeong:'mil', navalbase:'mil',
    // 생산·공장
    workshop:'prod', hunt:'prod', myfarm:'prod', ranch:'prod', greenhouse:'prod',
    factory:'prod', foodhub:'prod',
    clothworks:'prod', metalworks:'prod', powderworks:'prod', arsenal:'prod',
    motorworks:'prod', carworks:'prod', truckworks:'prod',
    brewery:'prod', gwanyo:'prod', najeon:'prod', hongsam:'prod', semicon:'prod',
    // 불가사의
    w_palman:'wond', w_tongje:'wond', w_hwaseong:'wond', w_gyeongbok:'wond', w_tower:'wond'
  };

  const WONDER_IDS = new Set(['w_palman','w_tongje','w_hwaseong','w_gyeongbok','w_tower']);

  function catOf(id){ return BLD_CAT[id] || 'prod'; }
  function cl(v, a=0, b=100){ return Math.max(a, Math.min(b, Math.round(v))); }

  function calcDiscCost(id){
    const base = (typeof BUILD_COST!=='undefined' && BUILD_COST[id]) ? BUILD_COST[id] : 0;
    const techs = (G && G.p && G.p.techs) ? G.p.techs : [];
    let off = 0;
    if(techs.includes('eng_2_2')) off += 0.05;
    if(techs.includes('eng_4_2')) off += 0.08;
    if(techs.includes('eng_6_2')) off += 0.10;
    if(techs.includes('arch_8_2')) off += 0.15;
    try{ if(window.HeroMod1207) off += Math.max(0, 1 - HeroMod1207.get('town').mul.buildCost); }catch(e){}   // 12/08 설계3: 영웅 인연 건설비
    off = Math.min(0.40, off);
    return Math.max(100, Math.round(base * (1 - off)));
  }

  function fxLabel(id){
    const fx = (typeof BUILD_FX!=='undefined' && BUILD_FX[id]) ? BUILD_FX[id] : null;
    if(!fx) return '';
    return Object.entries(fx).map(([k,v])=>{
      const dv = (typeof DEV!=='undefined') ? DEV.find(d=>d[0]===k) : null;
      const nm = dv ? dv[1] : ({mind:'Nastroje',edu:'Edukacja',biz:'Handel',san:'Higiena',safe:'Bezpieczeństwo',wall:'Mury',road:'Drogi',agri:'Rolnictwo'}[k]||k);
      return `${nm}+${v}`;
    }).join(' ');
  }

  // 통합 도시 건축·파괴(철거)·수리·투자 단일 화면 UI
  let uiCat = 'all';

  function cityManageWin(c, _tab, buildOnly){
    const p = G.p;
    c.damaged = c.damaged || [];

    const builtWonders = new Set();
    if(typeof owned==='function'){
      for(const x of owned()){
        for(const id of (x.bld||[])) if(WONDER_IDS.has(id)) builtWonders.add(id);
        for(const cs of (x.cons||[])) if(WONDER_IDS.has(cs.b)) builtWonders.add(cs.b);
      }
    }

    const catBar = `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">
      ${CATS.map(ct=>`<button data-cat="${ct.k}" style="padding:3px 8px;font-size:12px;border-radius:5px;${uiCat===ct.k?'background:#7a5428;color:#fff;font-weight:700':''}">${ct.n}</button>`).join('')}
    </div>`;

    // 1) 건설 가능 목록
    const allKeys = Object.keys(BUILD_COST||{}).filter(b=>{
      if(!BUILD[b]) return false;
      if((c.bld||[]).includes(b)) return false;
      if(b==='port' && !c.port) return false;
      if(b==='shipyard' && typeof coastPort==='function' && !coastPort(c)) return false;
      if(uiCat !== 'all' && catOf(b) !== uiCat) return false;
      return true;
    });

    const avail = [];
    const locked = [];
    for(const b of allKeys){
      const req = (BUILD[b] && BUILD[b].req) || (typeof BUILD_REQ!=='undefined' && BUILD_REQ[b]);
      if(req && !p.techs.includes(req)) locked.push({b, req});
      else avail.push(b);
    }
    const consSet = new Set((c.cons||[]).map(x=>x.b));

    const buildPanel = `
      <div style="flex:1;min-width:260px;background:rgba(255,255,255,0.04);border:1px solid rgba(160,135,95,0.35);border-radius:8px;padding:8px">
        <h4 style="margin:0 0 6px;color:#2c5e3b">🏗️ Buduj (${avail.length})</h4>
        <div style="max-height:360px;overflow-y:auto">
          <table class="tbl">
            <tr><th>Budynek</th><th>Koszt · Czas</th><th>Efekt</th><th></th></tr>
            ${avail.map(b=>{
              const cost = calcDiscCost(b);
              const days = typeof buildDays==='function' ? buildDays(b, c) : 20;
              const inCons = consSet.has(b);
              const wDone = builtWonders.has(b);
              const dis = inCons || wDone || p.money < cost;
              const btnTxt = wDone ? 'Zbudowano' : inCons ? 'W budowie' : 'Buduj';
              return `<tr>
                <td><b>${BUILD[b].n}</b></td>
                <td><small>${fmt(cost)} nyang<br>${days} dni</small></td>
                <td><small>${fxLabel(b) || (BUILD[b].d||'').slice(0,18)}</small></td>
                <td><button data-do-build="${b}"${dis?' disabled':''}>${btnTxt}</button></td>
              </tr>`;
            }).join('') || '<tr><td colspan="4"><small>W tej kategorii nie można teraz nic zbudować.</small></td></tr>'}
          </table>
          ${locked.length ? `<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12px;color:#8a7a60">Budynki wymagające badań (${locked.length})</summary>
            <table class="tbl" style="margin-top:4px">${locked.map(({b, req})=>{
              const tn = (typeof TECH!=='undefined' && TECH[req]) ? TECH[req].n : req;
              return `<tr><td><small style="color:#8a7a60">${BUILD[b].n}</small></td><td><small>${fmt(calcDiscCost(b))} nyang</small></td><td><small style="color:#b3261e">「${tn}」</small></td></tr>`;
            }).join('')}</table></details>` : ''}
        </div>
      </div>`;

    // 2) 보유 건물: 파괴(철거) · 수리 · 투자 패널
    const ownedBlds = (c.bld||[]).filter(b => BUILD[b] && (uiCat==='all' || catOf(b)===uiCat));
    const managePanel = buildOnly ? '' : `
      <div style="flex:1;min-width:260px;background:rgba(255,255,255,0.04);border:1px solid rgba(160,135,95,0.35);border-radius:8px;padding:8px">
        <h4 style="margin:0 0 6px;color:#9b2c2c">💥 Burz · Naprawiaj · Inwestuj (${ownedBlds.length}${c.damaged.length?` · uszkodzone ${c.damaged.length}`:''})</h4>
        <div style="max-height:360px;overflow-y:auto">
          <table class="tbl">
            <tr><th>Twój budynek</th><th>Zarządzaj</th></tr>
            ${ownedBlds.map(b=>{
              const lv = typeof invLv==='function' ? invLv(c.id, b) : 0;
              const iCost = typeof invCost==='function' ? invCost(b, lv) : 5000;
              const canInv = typeof canInvest==='function' ? canInvest(b, c) : (b!=='port');
              const isDmg = c.damaged.includes(b);
              const repCost = Math.max(500, Math.round((BUILD_COST[b]||4000) * 0.25));
              const refund = Math.round((BUILD_COST[b]||0) * 0.40);
              const canDemo = (b !== 'gwana');
              const isCivil = (b === 'slum' || b === 'mansion');
              return `<tr>
                <td>
                  <b>${BUILD[b].n}</b> ${lv>0?`<small style="color:#1b6b3a">Lv.${lv}</small>`:''}
                  ${isDmg?`<span style="color:#b3261e;font-weight:700"> [Uszkodzony]</span>`:''}
                  <br><small>${fxLabel(b) || (BUILD[b].d||'').slice(0,20)}</small>
                </td>
                <td style="white-space:nowrap">
                  ${isDmg ? `<button data-rep="${b}" style="background:#b3261e;color:#fff"${p.money<repCost?' disabled':''}>Napraw (${fmt(repCost)})</button>` : ''}
                  ${canInv ? `<button data-inv="${b}"${p.money<iCost?' disabled':''}>Inwestuj (${fmt(iCost)})</button>` : ''}
                  ${canDemo ? `<button data-del="${b}" style="color:#b3261e">${isCivil?'Burz siłą':'Burz'}${refund?`(+${fmt(refund)})`:''}</button>` : '<small>Chroniony</small>'}
                </td>
              </tr>`;
            }).join('') || '<tr><td colspan="2"><small>Nie masz budynków w tej kategorii.</small></td></tr>'}
          </table>
        </div>
      </div>`;

    const header = `<p class="sub" style="margin-bottom:6px">Pieniądze <b>${fmt(p.money)} nyang</b> · ${buildOnly ? 'Budowa według kategorii urzędu' : 'Zarządzaj budową, rozbiórką, naprawą i inwestycjami według kategorii na jednym ekranie.'}</p>`;
    const layout = `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start">${buildPanel}${managePanel}</div>`;

    openWin(`${c.name} ${buildOnly?'Buduj':'Buduj · Burz'}`, header + catBar + layout, w=>{
      w.querySelectorAll('button[data-cat]').forEach(btn=>{
        btn.onclick = ()=>{ uiCat = btn.dataset.cat; cityManageWin(c, null, buildOnly); };
      });

      // 건설 실행
      w.querySelectorAll('button[data-do-build]').forEach(btn=>{
        btn.onclick = ()=>{
          const id = btn.dataset.doBuild;
          const cost = calcDiscCost(id);
          if(p.money < cost || (c.bld||[]).includes(id)) return;
          p.money -= cost;
          const days = typeof buildDays==='function' ? buildDays(id, c) : 20;
          if(typeof cheatOn==='function' && cheatOn()){
            c.bld.push(id);
            for(const [k,v] of Object.entries(BUILD_FX[id]||{})) c[k] = cl((c[k]||0) + v);
            UI.layout = null;
            if(typeof toast==='function') toast(`${BUILD[id].n} — Ukończono od razu!`);
          } else if(typeof consList==='function'){
            consList(c).push({b:id, done:G.p.days+days, fx:BUILD_FX[id]||{}, left:days, total:days});   /* 1203: 기본 consTick 형식(done·fx) — 전엔 다음 날 완공·효과 없음 */
            if(typeof toast==='function') toast(`${BUILD[id].n} — Rozpoczęto budowę! (${days} dni)`);
          } else {
            c.bld.push(id);
            for(const [k,v] of Object.entries(BUILD_FX[id]||{})) c[k] = cl((c[k]||0) + v);
            UI.layout = null;
          }
          if(typeof refresh==='function') refresh();
          cityManageWin(c, null, buildOnly);
        };
      });

      // 투자 실행
      w.querySelectorAll('button[data-inv]').forEach(btn=>{
        btn.onclick = ()=>{
          const id = btn.dataset.inv;
          const lv = typeof invLv==='function' ? invLv(c.id, id) : 0;
          const cost = typeof invCost==='function' ? invCost(id, lv) : 5000;
          if(p.money < cost) return;
          p.money -= cost;
          p.binv = p.binv || {};
          p.binv[c.id] = p.binv[c.id] || {};
          p.binv[c.id][id] = lv + 1;
          if(typeof sfx==='function') try{sfx('coins')}catch(e){}
          if(typeof toast==='function') toast(`${BUILD[id].n} — Zainwestowano (poz.${lv+1})`);
          if(typeof refresh==='function') refresh();
          cityManageWin(c, null, buildOnly);
        };
      });

      // 수리 실행
      w.querySelectorAll('button[data-rep]').forEach(btn=>{
        btn.onclick = ()=>{
          const id = btn.dataset.rep;
          const repCost = Math.max(500, Math.round((BUILD_COST[id]||4000) * 0.25));
          if(p.money < repCost) return;
          p.money -= repCost;
          c.damaged = (c.damaged||[]).filter(x=>x!==id);
          for(const [k,v] of Object.entries(BUILD_FX[id]||{})) c[k] = cl((c[k]||0) + Math.ceil(v*0.5));
          if(typeof toast==='function') toast(`${BUILD[id].n} — Naprawiono!`);
          if(typeof refresh==='function') refresh();
          cityManageWin(c, null, buildOnly);
        };
      });

      // 파괴(철거) 실행
      w.querySelectorAll('button[data-del]').forEach(btn=>{
        btn.onclick = ()=>{
          const id = btn.dataset.del;
          if(id === 'gwana') return;
          const refund = Math.round((BUILD_COST[id]||0) * 0.40);
          c.bld = (c.bld||[]).filter(x=>x!==id);
          c.damaged = (c.damaged||[]).filter(x=>x!==id);
          if(p.binv && p.binv[c.id]) delete p.binv[c.id][id];
          for(const [k,v] of Object.entries(BUILD_FX[id]||{})) c[k] = cl((c[k]||0) - v);
          if(refund > 0) p.money += refund;
          if(id === 'slum' || id === 'mansion'){
            c.mind = cl((c.mind||50) - 6);
            if(typeof addFear==='function') addFear(4, `${c.name} ${BUILD[id].n} — Przymusowa rozbiórka`);
            if(typeof toast==='function') toast(`${BUILD[id].n} zburzony siłą (Nastroje -6, Strach +4)`);
          } else {
            if(typeof toast==='function') toast(`${BUILD[id].n} zburzony${refund?` (+${fmt(refund)} nyang zwrotu)`:''}`);
          }
          if(typeof UI!=='undefined') UI.layout = null;
          if(typeof refresh==='function') refresh();
          cityManageWin(c, null, buildOnly);
        };
      });
    });
  }

  // 관아의 건설(buildWin)은 분류별 건축만 처리 (철거·수리·투자는 도시 화면 전용)
  if(typeof buildWin==='function'){
    buildWin = function(c){ cityManageWin(c, 'build', true); };
  }

  // 도시(마을) 화면 전용 하단 바: 내 영지일 때만 건설·철거(투자·수리 포함) 활성, 아니면 건설 잠금 표시
  let townBar = null;
  function updateTownActBar(){
    try{
      if(typeof document==='undefined' || typeof UI==='undefined' || typeof G==='undefined' || !G || !G.p) return;
      const inTown = UI.mode === 'town';
      if(!inTown){
        if(townBar) townBar.style.display = 'none';
        return;
      }
      const c = G.cities && G.cities[G.p.city];
      if(!c) return;
      const mine = c.owner === 'player';
      const dmgN = (c.damaged||[]).length;
      if(!townBar){
        townBar = document.createElement('div');
        townBar.id = 'town-act-bar';
        townBar.style.cssText = 'position:fixed;bottom:48px;left:16px;z-index:40;display:flex;gap:6px;background:rgba(28,24,18,0.88);padding:6px 10px;border-radius:10px;border:1px solid #8a734a;color:#f5ebd6;font-size:13px;align-items:center;box-shadow:0 4px 12px rgba(0,0,0,0.35)';
        document.body.appendChild(townBar);setInterval(()=>{try{const g=document.getElementById('game'),t=document.getElementById('title'),e=document.getElementById('ending');if(townBar&&((g&&g.hidden)||(t&&!t.hidden)||(e&&!e.hidden)))townBar.style.display='none';}catch(_e){}},700);
      }
      townBar.style.display = 'flex';
      const key = `${c.id}:${mine}:${dmgN}`;
      if(townBar._k === key) return;
      townBar._k = key;
      if(mine){
        townBar.innerHTML = `
          <button id="tb-unified" style="padding:5px 12px;border-radius:6px;border:1px solid #5a8a68;background:#2c5e3b;color:#fff;font-weight:700;cursor:pointer">🏗️ Buduj · 💥 Burz${dmgN?` · uszkodzone ${dmgN}`:''}</button>
        `;
        townBar.querySelector('#tb-unified').onclick = ()=>{ const cur=G.cities[G.p.city]; if(cur&&cur.owner==='player') cityManageWin(cur, null, false); };
      } else {
        townBar.innerHTML = `
          <button id="tb-lock-b" style="padding:5px 11px;border-radius:6px;border:1px solid #555;background:#2f2f2f;color:#999;font-weight:700;cursor:not-allowed">🔒 Buduj zablokowane</button>
          <button id="tb-lock-d" style="padding:5px 11px;border-radius:6px;border:1px solid #555;background:#2f2f2f;color:#999;font-weight:700;cursor:not-allowed">🔒 Burz zablokowane</button>
        `;
        const lockMsg = ()=>{ if(typeof toast==='function') toast('Budować i burzyć na ekranie miasta możesz tylko, gdy jest twoim lennem.'); };
        townBar.querySelector('#tb-lock-b').onclick = lockMsg;
        townBar.querySelector('#tb-lock-d').onclick = lockMsg;
      }
    }catch(e){}
  }

  if(typeof drawTown==='function'){
    const _dtBar = drawTown;
    drawTown = function(cv, Gobj, UIST, t){
      _dtBar(cv, Gobj, UIST, t);
      updateTownActBar();
    };
  }
  if(typeof drawMap==='function'){
    const _dmBar = drawMap;
    drawMap = function(cv, Gobj, UIST){
      _dmBar(cv, Gobj, UIST);
      if(townBar) townBar.style.display = 'none';
    };
  }

  // 월말 틱에서 치안·민심이 매우 낮거나 반란 시 건물 파손 이벤트 발생 (수리 기능 활성화)
  if(typeof dailyTick==='function'){
    const _dtDmg = dailyTick;
    dailyTick = function(){
      _dtDmg();
      try{
        if(!G || !G.p || G.d !== 30) return;
        for(const c of Object.values(G.cities||{})){
          if(c.owner !== 'player') continue;
          if((c.safe||50) < 30 || (c.mind||50) < 25){
            const cand = (c.bld||[]).filter(b=>b!=='gwana' && !(c.damaged||[]).includes(b));
            if(cand.length && Math.random() < 0.20){
              const pick = cand[Math.floor(Math.random()*cand.length)];
              c.damaged = c.damaged || [];
              c.damaged.push(pick);
              for(const [k,v] of Object.entries(BUILD_FX[pick]||{})) c[k] = cl((c[k]||0) - Math.ceil(v*0.5));
              if(G.news) G.news.push(`!${c.name}: „${BUILD[pick]?BUILD[pick].n:pick}” został uszkodzony przez zamieszki lub pożar (naprawa w urzędzie).`);
            }
          }
        }
      }catch(e){}
    };
  }
})();


;/* ===== [건물 클릭 시 생산 이익 · 취급 상품 · 효과 요약 표시] ===== */
(function(){
  const BLD_GOODS = {
    market:      'Specjały i towary handlowe ośmiu prowincji',
    cloth:       'Odzież · Jedwab · Ozdoby',
    pharmacy:    'Wywary · Zioła lecznicze · Pierwsza pomoc',
    hwalinseo:   'Darmowe leki i leczenie',
    hospital:    'Nowoczesna medycyna · Chirurgia',
    pharma:      'Nowe leki · Szczepionki · Antybiotyki',
    workshop:    'Wynalazki · Broń · Zbroje · Narzędzia rolne',
    factory:     'Wyroby z napędem parowym',
    snack:       'Tteokbokki · Gimbap · Przekąski',
    bakery:      'Bułki z czerwoną fasolą · Pieczywo',
    conv:        'Lunchboxy · Kulki ryżowe · Artykuły codzienne',
    cafe:        'Palona kawa · Słodycze',
    brewery:     'Tradycyjne trunki · Makgeolli · Soju',
    gwanyo:      'Królewska biała porcelana · Celadon',
    najeon:      'Laka z masą perłową · Rękodzieło',
    hongsam:     'Przetworzony czerwony żeń-szeń na eksport',
    semicon:     'Zaawansowane chipy · Elektronika',
    foodhub:     'Masowo przetwarzana żywność · Płody rolne',
    shipyard:    'Hyeopseon · Panokseon · Okręty-żółwie · Duże transportowce (10 typów)',
    myfarm:      'Ryż · Płótno bawełniane (plon pól ryżowych i pól)',
    ranch:       'Mięso · Jaja · Jedwab · Konie · Miód',
    greenhouse:  'Uprawy czterech pór roku (ryż · bawełna · tytoń · herbata · zioła · żeń-szeń · owoce)',
    power:       'Dostawa prądu (dochód sklepów +30%)',
    greenpower:  'Zielona energia',
    nuclear:     'Energia jądrowa na dużą skalę',
    gaekju:      'Kredyty kupieckie · Weksle · Zyski finansowe',
    haegwan:     'Cła portowe',
    centralbank: 'Obligacje · Emisja pieniądza · Zyski finansowe',
    oncheon:     'Uzdrowisko · Dochody z turystyki',
    museum:      'Wystawy zabytków · Bilety',
    stadium:     'Widzowie · Bilety',
    cruise:      'Turystyka luksusowych rejsów',
    theater:     'Stałe przedstawienia · Bilety',
    broadcast:   'Emisja · Reklama',
    pungryu:     'Rozrywka · Gościnność',
    ssireum:     'Widzowie walki · gyeokgu',
    w_gyeongbok: 'Prestiż królewski · Turystyka',
    w_tower:     'Punkty widokowe · Turystyka'
  };

  if(typeof bDesc==='function'){
    const _bdInfo = bDesc;
    bDesc = function(id, c){
      const base = _bdInfo(id, c) || (typeof BUILD!=='undefined' && BUILD[id] && BUILD[id].d) || '';
      if(!c) return base;
      try{
        const parts = [];

        // 1. 예상 이익 (일일 수익 + 투자 지분 수익 + 공장 생산/품삯)
        const lv = typeof invLv==='function' ? invLv(c.id, id) : 0;
        let dayEarn = 0;
        if(typeof DAILY!=='undefined' && typeof DAILY[id]==='function'){
          dayEarn += DAILY[id](c) * (1 + 0.15 * lv);
        }
        if(lv > 0 && typeof invDiv==='function'){
          dayEarn += invDiv(c, lv) * (id==='gamble' ? 2 : 1);
        }
        if(dayEarn > 0){
          const dR = Math.round(dayEarn);
          parts.push(`💰 <b>Oczekiwany zysk</b>: około ${fmt(dR)} nyang dziennie (około ${fmt(dR*30)} nyang${lv>0?` · Inwestycja poz.${lv} uwzględniono`:''})`);
        } else if(lv > 0){
          parts.push(`📈 <b>Poziom inwestycji</b>: Lv.${lv}`);
        }

        // 2. 생산·취급 상품
        const fac = (typeof FACTORIES!=='undefined') ? FACTORIES[id] : null;
        if(fac){
          parts.push(`📦 <b>Produkty</b>: ${fac.items.join(', ')} (na 1000 sztuk miesięcznie · płace ${fmt(fac.wage)} nyang)`);
        } else if(BLD_GOODS[id]){
          parts.push(`📦 <b>Wytwarza · Obsługuje</b>: ${BLD_GOODS[id]}`);
        }

        // 3. 고을 스탯 효과 & 파손 상태
        const fx = (typeof BUILD_FX!=='undefined') ? BUILD_FX[id] : null;
        if(fx && Object.keys(fx).length){
          const fxTxt = Object.entries(fx).map(([k,v])=>{
            const dv = (typeof DEV!=='undefined') ? DEV.find(d=>d[0]===k) : null;
            const nm = dv ? dv[1] : ({mind:'Nastroje',edu:'Edukacja',biz:'Handel',san:'Higiena',safe:'Bezpieczeństwo',wall:'Mury',road:'Drogi',agri:'Rolnictwo'}[k]||k);
            return `${nm}+${v}`;
          }).join(' ');
          parts.push(`📊 <b>Efekt</b>: ${fxTxt}`);
        }
        if(c.damaged && c.damaged.includes(id)){
          parts.push(`<span style="color:#b3261e;font-weight:700">⚠️ Uszkodzony (naprawa w urzędzie)</span>`);
        }

        if(!parts.length) return base;
        return `${base}<br><span style="display:inline-block;margin-top:4px;line-height:1.45">${parts.join('<br>')}</span>`;
      }catch(e){
        return base;
      }
    };
  }
})();

;/* ===== [트로피코5식 건물 영향력 범위(Aura) 시각화 · 시너지 · 공해 시스템] ===== */
(function(){
  // kind: 'safe'(파랑) | 'san'(초록) | 'fun'(민트) | 'biz'(금색) | 'edu'(보라) | 'pollute'(빨강) | 'wonder'(황금)
  const AURA_COLORS = {
    safe:    {fill:'rgba(59,130,246,0.16)', stroke:'rgba(96,165,250,0.82)',  lbl:'Zasięg bezpieczeństwa · pożarów'},
    san:     {fill:'rgba(34,197,94,0.16)',  stroke:'rgba(74,222,128,0.82)',  lbl:'Zasięg medyczny · higieny'},
    fun:     {fill:'rgba(20,184,166,0.16)', stroke:'rgba(45,212,191,0.82)',  lbl:'Zasięg rozrywki · nastrojów'},
    biz:     {fill:'rgba(245,158,11,0.16)', stroke:'rgba(251,191,36,0.85)',  lbl:'Synergia handlu · energii'},
    edu:     {fill:'rgba(168,85,247,0.16)', stroke:'rgba(192,132,252,0.82)', lbl:'Zasięg edukacji · kultury'},
    pollute: {fill:'rgba(239,68,68,0.18)',  stroke:'rgba(248,113,113,0.85)', lbl:'Promień zanieczyszczeń · hałasu'},
    wonder:  {fill:'rgba(250,204,21,0.18)', stroke:'rgba(253,224,71,0.92)',  lbl:'Błogosławieństwo cudu'}
  };

  const BLD_AURA = {
    // 치안·방재
    police:{r:5.5, kind:'safe', val:4, d:'Bezpieczeństwo +4 w promieniu'},
    cctv:{r:7.5, kind:'safe', val:5, d:'Szeroki nadzór · Bezpieczeństwo +5'},
    uigeumbu:{r:6.5, kind:'safe', val:5, d:'Promień kontroli · Bezpieczeństwo +5'},
    geumhwa:{r:5.5, kind:'safe', val:3, d:'Ochrona przeciwpożarowa · Bezpieczeństwo +3'},
    camp:{r:5.0, kind:'safe', val:3, d:'Promień patrolu · Bezpieczeństwo +3'},
    tongjeyeong:{r:6.5, kind:'safe', val:4, d:'Obrona wybrzeża · Bezpieczeństwo +4'},
    // 의료·위생 (청소서·친환경은 공해 중화)
    pharmacy:{r:4.5, kind:'san', val:3, d:'Higiena +3 w promieniu'},
    hwalinseo:{r:5.5, kind:'san', val:4, d:'Przychodnia · Higiena +4'},
    hospital:{r:7.0, kind:'san', val:6, d:'Duża strefa medyczna · Higiena +6'},
    pharma:{r:6.5, kind:'san', val:5, d:'Nowe leki · Higiena +5'},
    clean:{r:6.5, kind:'san', val:5, clean:true, d:'Higiena +5 · neutralizuje 50% zanieczyszczeń w promieniu'},
    // 오락·민심
    tavern:{r:4.0, kind:'fun', val:2, d:'Gwarna karczma · Rozrywka +2'},
    snack:{r:4.5, kind:'fun', val:3, d:'Ulica jedzenia · Rozrywka +3'},
    bakery:{r:4.5, kind:'fun', val:3, d:'Zapach chleba · Rozrywka +3'},
    conv:{r:5.5, kind:'fun', val:4, d:'Strefa 24 h · Rozrywka +4'},
    cafe:{r:5.0, kind:'fun', val:4, d:'Strefa wypoczynku · Rozrywka +4'},
    theater:{r:6.5, kind:'fun', val:6, d:'Strefa spektakli · Rozrywka +6'},
    zoo:{r:7.0, kind:'fun', val:6, d:'Rodzinne wyjście · Rozrywka +6'},
    pungryu:{r:5.0, kind:'fun', val:4, d:'Strefa pungryu · Rozrywka +4'},
    ssireum:{r:5.5, kind:'fun', val:5, d:'Atmosfera meczu · Rozrywka +5'},
    oncheon:{r:7.0, kind:'fun', val:7, d:'Strefa uzdrowiskowa · Rozrywka +7'},
    museum:{r:7.0, kind:'fun', val:6, d:'Strefa muzealna · Rozrywka +6'},
    broadcast:{r:9.0, kind:'fun', val:8, d:'Strefa nadawania · Rozrywka +8'},
    stadium:{r:8.0, kind:'fun', val:8, d:'Wielki stadion · Rozrywka +8'},
    cruise:{r:7.5, kind:'fun', val:7, d:'Turystyka morska · Rozrywka +7'},
    // 상업·전력 시너지 (반경 내 가게/공장 수익 증폭)
    market:{r:5.5, kind:'biz', val:10, d:'Synergia handlowa · dochód +10% w promieniu'},
    gaekju:{r:5.5, kind:'biz', val:8,  d:'Synergia finansowa · dochód +8% w promieniu'},
    haegwan:{r:6.0, kind:'biz', val:10, d:'Synergia kupiecka · dochód +10% w promieniu'},
    centralbank:{r:8.0, kind:'biz', val:15, d:'Centrum finansowe · dochód +15% w promieniu'},
    station:{r:7.0, kind:'biz', val:12, d:'Okolica stacji · dochód +12% w promieniu'},
    subway:{r:8.5, kind:'biz', val:16, d:'Duży dworzec · dochód +16% w promieniu'},
    power:{r:7.5, kind:'biz', val:15, d:'Sieć energetyczna · dochód +15% w promieniu'},
    greenpower:{r:8.5, kind:'biz', val:18, clean:true, d:'Zielona energia · dochód +18% · neutralizuje zanieczyszczenia'},
    nuclear:{r:10.0, kind:'biz', val:25, pollute:3, d:'Duża moc · dochód +25% (lekkie zanieczyszczenie)'},
    // 교육
    academy:{r:5.5, kind:'edu', val:4, d:'Strefa nauki · poparcie edukacji +4'},
    school:{r:6.5, kind:'edu', val:5, d:'Rejon szkolny · poparcie edukacji +5'},
    langsch:{r:5.5, kind:'edu', val:3, d:'Rejon szkół językowych · poparcie edukacji +3'},
    gwansang:{r:6.5, kind:'edu', val:5, d:'Strefa astronomii · poparcie edukacji +5'},
    seonggyun:{r:8.0, kind:'edu', val:7, d:'Strefa uniwersytecka · poparcie edukacji +7'},
    scilab:{r:8.5, kind:'edu', val:8, d:'Park technologiczny · poparcie edukacji +8'},
    // 공해·소음 (주거/민가 인접 시 주거·위생 만족도 감소)
    factory:{r:5.0, kind:'pollute', val:4, d:'Dym · Hałas · mieszkania/higiena -4 w promieniu'},
    clothworks:{r:4.5, kind:'pollute', val:3, d:'Hałas fabryki · mieszkania/higiena -3 w promieniu'},
    metalworks:{r:5.5, kind:'pollute', val:5, d:'Dym huty · mieszkania/higiena -5 w promieniu'},
    powderworks:{r:5.5, kind:'pollute', val:5, d:'Zagrożenie prochem · mieszkania/higiena -5 w promieniu'},
    arsenal:{r:5.5, kind:'pollute', val:5, d:'Hałas zbrojeniowy · mieszkania/higiena -5 w promieniu'},
    motorworks:{r:5.0, kind:'pollute', val:4, d:'Hałas montażu · mieszkania/higiena -4 w promieniu'},
    carworks:{r:5.5, kind:'pollute', val:5, d:'Dym dużej fabryki · mieszkania/higiena -5 w promieniu'},
    truckworks:{r:5.5, kind:'pollute', val:5, d:'Dym dużej fabryki · mieszkania/higiena -5 w promieniu'},
    airfield:{r:6.5, kind:'pollute', val:5, d:'Hałas samolotów · mieszkania -5 w promieniu'},
    missile:{r:6.5, kind:'pollute', val:6, d:'Strefa wojskowa · mieszkania -6 w promieniu'},
    // 불가사의 (광역 황금 오라)
    w_palman:{r:14.0, kind:'wonder', val:10, d:'Całe miasto: edukacja · nastroje +10'},
    w_tongje:{r:14.0, kind:'wonder', val:10, d:'Całe miasto: bezpieczeństwo · dochód +10%'},
    w_hwaseong:{r:14.0, kind:'wonder', val:12, d:'Całe miasto: mieszkania · bezpieczeństwo +12'},
    w_gyeongbok:{r:14.0, kind:'wonder', val:15, d:'Całe miasto: nastroje · dochód +15%'},
    w_tower:{r:14.0, kind:'wonder', val:18, d:'Całe miasto: rozrywka · dochód +18%'}
  };

  const RESIDENTIAL = new Set(['home','mansion','slum','apartment']);

  // 1. townLayout 확장: 신규 추가 건물·불가사의도 빈 슬롯에 자동 배치되도록 보장
  if(typeof townLayout==='function'){
    const _tlAura = townLayout;
    townLayout = function(city){
      const L0 = _tlAura(city);   /* 1203: townLayout 은 {objs,...} 를 돌려준다 — 그 안의 objs 에 놓는다 */
      const objs = Array.isArray(L0) ? L0 : (L0 && Array.isArray(L0.objs) ? L0.objs : null);
      if(!objs) return L0;
      try{
        if(!city || !city.bld) return L0;
        const placed = new Set(objs.filter(o=>o.type==='b').map(o=>o.id));
        const missing = city.bld.filter(b => b!=='port' && !placed.has(b) && (typeof BUILD!=='undefined' && BUILD[b]));
        if(!missing.length) return L0;
        const N = (typeof TOWN!=='undefined' && TOWN.N) ? TOWN.N : 15;
        const cc = Math.floor(N/2) + 0.5;
        let idx = 0;
        for(let ring=2.5; ring<N && idx<missing.length; ring+=2.3){
          for(let a=0; a<12 && idx<missing.length; a++){
            const ang = (a/12)*Math.PI*2 + ring*0.3;
            const gx = Math.max(1.2, Math.min(N-1.2, cc + Math.cos(ang)*ring));
            const gy = Math.max(1.2, Math.min(N-1.2, cc + Math.sin(ang)*ring));
            const tooClose = objs.some(o => o.type==='b' && Math.hypot((o.gx||0)-gx, (o.gy||0)-gy) < 2.1);
            if(!tooClose){
              objs.push({type:'b', id:missing[idx++], gx, gy});
            }
          }
        }
      }catch(e){}
      return L0;
    };
  }

  // 2. 건물 간 실제 거리 기반 영향력 시너지·공해 계산
  function calcAuraSummary(c){
    const res = {safe:0, san:0, fun:0, edu:0, housePen:0, bizMult:1.0, pairs:{}};
    if(!c || !c.bld || typeof townLayout!=='function') return res;
    const asObjs = L => Array.isArray(L) ? L : ((L && L.objs) || []);   /* 1203: townLayout 은 {objs,...} */
    const objs = asObjs((typeof UI!=='undefined' && UI.layout && UI.layoutFor && UI.layoutFor.startsWith(c.id+':'))
      ? UI.layout : townLayout(c)).filter(o=>o.type==='b');

    // 공해 중화 건물 위치 수집
    const cleaners = objs.filter(o => BLD_AURA[o.id] && BLD_AURA[o.id].clean);

    for(const src of objs){
      const au = BLD_AURA[src.id];
      if(!au) continue;
      if(c.damaged && c.damaged.includes(src.id)) continue; // 파손 건물은 오라 정지
      const affected = [];
      for(const dst of objs){
        if(dst.id === src.id) continue;
        const dist = Math.hypot((src.gx||0)-(dst.gx||0), (src.gy||0)-(dst.gy||0));
        if(dist <= au.r) affected.push(dst.id);
      }
      res.pairs[src.id] = affected;
      const n = affected.length;
      if(n === 0 && au.kind !== 'wonder') continue;

      if(au.kind === 'safe') res.safe += Math.min(au.val * 2, Math.round(au.val * (0.5 + n*0.18)));
      else if(au.kind === 'san') res.san += Math.min(au.val * 2, Math.round(au.val * (0.5 + n*0.18)));
      else if(au.kind === 'fun') res.fun += Math.min(au.val * 2, Math.round(au.val * (0.5 + n*0.18)));
      else if(au.kind === 'edu') res.edu += Math.min(au.val * 2, Math.round(au.val * (0.5 + n*0.18)));
      else if(au.kind === 'biz') res.bizMult += (au.val / 100) * Math.min(1.5, 0.4 + n*0.15);
      else if(au.kind === 'wonder'){
        res.fun += Math.round(au.val * 0.8);
        res.safe += Math.round(au.val * 0.5);
        res.bizMult += au.val / 120;
      }
      else if(au.kind === 'pollute'){
        const hitRes = affected.filter(id => RESIDENTIAL.has(id)).length;
        if(hitRes > 0){
          const cleaned = cleaners.some(cln => Math.hypot((cln.gx||0)-(src.gx||0), (cln.gy||0)-(src.gy||0)) <= BLD_AURA[cln.id].r);
          const pen = Math.round(au.val * hitRes * (cleaned ? 0.5 : 1.0));
          res.housePen += pen;
        }
      }
    }
    res.safe = Math.min(25, res.safe);
    res.san = Math.min(25, res.san);
    res.fun = Math.min(25, res.fun);
    res.edu = Math.min(25, res.edu);
    res.housePen = Math.min(25, res.housePen);
    res.bizMult = Math.min(2.0, res.bizMult);
    c.t5_aura = res;
    return res;
  }

  // 3. 상업·전력 영향력 시너지를 실제 일일 수익(dailyIncome)에 반영
  if(typeof dailyIncome==='function'){
    const _diAura = dailyIncome;
    dailyIncome = function(c){
      const base = _diAura(c);
      if(!base || !c) return base;
      const au = c.t5_aura || calcAuraSummary(c);
      return base * (au.bizMult || 1.0);
    };
  }

  // 4. 건물 클릭 시(bDesc) 영향력 범위·인접 영향 건물 수·효과 표시
  if(typeof bDesc==='function'){
    const _bdAura = bDesc;
    bDesc = function(id, c){
      const base = _bdAura(id, c);
      const au = BLD_AURA[id];
      if(!au || !c) return base;
      try{
        const sum = calcAuraSummary(c);
        const cnt = (sum.pairs[id] || []).length;
        const meta = AURA_COLORS[au.kind] || AURA_COLORS.biz;
        const line = `🎯 <b>${meta.lbl}</b>: promień ${au.r} pól · ${cnt} budynków objętych (${au.d})`;
        return base + `<br><span style="color:#e6cfa0">${line}</span>`;
      }catch(e){ return base; }
    };
  }

  // 5. 마을 화면(drawTown)에 트로피코5식 영향력 범위 원 시각화 + 전체보기 토글
  let showAllAuras = false;

  if(typeof drawTown==='function'){
    const _dtAura = drawTown;
    drawTown = function(cv, Gobj, UIST, t){
      _dtAura(cv, Gobj, UIST, t);
      try{
        if(!UIST || !UIST.hits || !UIST.hits.length) return;
        const c = Gobj && Gobj.cities && Gobj.p && Gobj.cities[Gobj.p.city];
        if(c) calcAuraSummary(c);

        const targets = [];
        if(showAllAuras){
          for(const h of UIST.hits) if(BLD_AURA[h.id]) targets.push(h);
        } else if(UIST.hover && BLD_AURA[UIST.hover]){
          const h = UIST.hits.find(x => x.id === UIST.hover);
          if(h) targets.push(h);
        }
        if(!targets.length) return;

        const g = cv.getContext('2d');
        const N = (typeof TOWN!=='undefined' && TOWN.N) ? TOWN.N : 15;
        const tilePx = Math.min(cv.width, cv.height) / (N * 1.15);

        g.save();
        for(const h of targets){
          const au = BLD_AURA[h.id];
          const col = AURA_COLORS[au.kind] || AURA_COLORS.biz;
          const cx = (h.x0 + h.x1) / 2;
          const cy = (h.y0 + h.y1) / 2;
          const rx = au.r * tilePx;
          const ry = rx * 0.56;

          g.beginPath();
          g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          g.fillStyle = col.fill;
          g.fill();
          g.lineWidth = showAllAuras ? 1.5 : 2.5;
          g.strokeStyle = col.stroke;
          g.setLineDash(au.kind==='pollute' ? [6,4] : []);
          g.stroke();
          g.setLineDash([]);

          // 호버 중이면 반경 내 인접 건물 하이라이트 + 상단 배지 표시
          if(!showAllAuras){
            for(const o of UIST.hits){
              if(o.id === h.id) continue;
              const ox = (o.x0 + o.x1) / 2, oy = (o.y0 + o.y1) / 2;
              const normD = ((ox-cx)/rx)**2 + ((oy-cy)/ry)**2;
              if(normD <= 1.0){
                g.beginPath();
                g.arc(ox, oy, 10, 0, Math.PI * 2);
                g.strokeStyle = col.stroke;
                g.lineWidth = 2;
                g.stroke();
              }
            }
            const tag = `${BUILD[h.id]?BUILD[h.id].n:h.id} · ${au.d}`;
            g.font = 'bold 13px sans-serif';
            const tw = g.measureText(tag).width + 16;
            const bx = Math.max(8, Math.min(cv.width - tw - 8, cx - tw/2));
            const by = Math.max(10, h.y0 - 28);
            g.fillStyle = 'rgba(20,16,12,0.86)';
            g.fillRect(bx, by, tw, 22);
            g.strokeStyle = col.stroke;
            g.lineWidth = 1.2;
            g.strokeRect(bx, by, tw, 22);
            g.fillStyle = '#fff';
            g.fillText(tag, bx + 8, by + 15);
          }
        }
        g.restore();

        // 하단 도시 바에 「◎ 영향력 범위」 토글 버튼 부착
        const bar = document.getElementById('town-act-bar');
        if(bar && !bar.querySelector('#tb-aura')){
          const btn = document.createElement('button');
          btn.id = 'tb-aura';
          btn.style.cssText = 'padding:5px 10px;border-radius:6px;border:1px solid #6b7280;background:#374151;color:#fff;font-weight:700;cursor:pointer';
          btn.textContent = showAllAuras ? '◎ Ukryj zasięgi' : '◎ Zasięgi wpływu';
          btn.onclick = ()=>{ showAllAuras = !showAllAuras; btn.textContent = showAllAuras ? '◎ Ukryj zasięgi' : '◎ Zasięgi wpływu'; btn.style.background = showAllAuras ? '#1d4ed8' : '#374151'; };
          bar.appendChild(btn);
        }
      }catch(e){}
    };
  }

  // 6. 월말 틱에서 영향력 시너지/공해를 고을 민심·위생·치안에 반영
  if(typeof dailyTick==='function'){
    const _dtAu = dailyTick;
    dailyTick = function(){
      _dtAu();
      try{
        if(!G || !G.p || G.d !== 30) return;
        for(const c of Object.values(G.cities||{})){
          if(c.owner !== 'player') continue;
          const au = calcAuraSummary(c);
          if(au.housePen >= 6){
            c.san = Math.max(0, (c.san||50) - 1);
            c.mind = Math.max(0, (c.mind||50) - 1);
          } else if(au.fun + au.san + au.safe >= 18){
            c.mind = Math.min(100, (c.mind||50) + 1);
          }
        }
      }catch(e){}
    };
  }
})();

;/* ===== [정책 1209: 정책→계층 만족도→소요·반란·보너스. 설계6b] ===== */
(function(){ if(window.__POL1209||window.__POL1209_LOAD) return; window.__POL1209_LOAD=1; try{ var s=document.createElement('script'); s.src='policy1209.js?v=1210pm5'; s.async=false; (document.head||document.documentElement).appendChild(s); }catch(e){} })();
