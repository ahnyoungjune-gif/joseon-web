/* citypatch1130_de.js — 1203 생성(cp_build.py): 도시경영 확장(건물 38·지형 기술 5·통합 건설창·민정·왕정 정책·영향력)
   규칙 원본 = 체험판 game_ko.js 끝의 같은 확장 / 웹 citypatch1130.js. 이 파일을 손으로 고치지 말고 원본+번역표(cp_tr.json)로 다시 만들 것.
   game_de.js 바로 뒤(memo1123.js 앞)에 불러야 한다 — 한국어판과 같은 순서. */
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
    {id:'hwalinseo', n:'Armenklinik Hwalinseo', spr:'pharmacy', inn:'pharmacy', cost:10000, days:18, fx:{san:6,mind:3}, req:'med_1_0', span:2.0, d:'Eine Hilfsklinik, die arme Leute kostenlos behandelt'},
    {id:'yeokcham', n:'Poststation · Kurierpferde', spr:'market', inn:'market', cost:12000, days:20, fx:{road:6}, req:'adm_1_0', span:2.0, d:'Ein Verkehrsknoten, an dem Kurierpferde und Läufer ständig kommen und gehen'},
    {id:'geumhwa', n:'Feuerwehr (Geumhwa Dogam)', spr:'police', inn:'police', cost:15000, days:22, fx:{safe:5}, req:'n_fire', span:2.0, d:'Ein Amt, das Brände in der Stadt verhütet und löscht'},
    {id:'gaekju', n:'Händlerherberge · Werkstatt', spr:'market', inn:'market', cost:15000, days:22, fx:{biz:8}, req:'biz_1_0', span:2.1, daily:c=>18+c.size*8+c.biz/8, d:'Ein Finanzplatz, an dem Hausierer und Kaufleute Geld beschaffen'},
    {id:'pungryu', n:'Pungryu-Salon', spr:'tavern', inn:'tavern', cost:15000, days:20, fx:{mind:8}, req:'cul_1_0', span:2.1, daily:c=>20+c.size*8+c.mind/8, d:'Ein feiner Rückzugsort der Yangban mit Geomungo-Musik und Sijo-Gedichten'},
    {id:'ssireum', n:'Kampf- · Gyeokgu-Arena', spr:'theater', inn:'theater', cost:18000, days:24, fx:{mind:10}, req:'cul_1_0', span:2.3, daily:c=>22+c.size*9+c.mind/8, d:'Eine hitzige Arena, in der die Kraftmeier der Gegend sich messen'},
    {id:'yeongseon', n:'Yeongseonsa (Bauamt)', spr:'workshop', inn:'workshop', cost:20000, days:25, fx:{road:4,wall:4}, req:'eng_1_1', span:2.2, d:'Baumeister verkürzen die Bauzeit der Stadt um 15%'},
    {id:'haegwan', n:'Zollhaus', spr:'port', inn:'port', cost:22000, days:28, fx:{biz:10}, req:'sea_1_0', span:2.2, daily:c=>28+c.size*10+c.biz/6, d:'Ein Handelstor, das Zoll auf Schiffe und Waren erhebt'},
    {id:'waegwan', n:'Auslandshandelsstation', spr:'mansion', inn:'mansion', cost:25000, days:30, fx:{biz:6,mind:3}, req:'sea_1_0', span:2.3, d:'Ein diplomatischer Posten, an dem Gesandte und Händler der Nachbarn wohnen und handeln'},
    {id:'brewery', n:'Traditionelle Brauerei', spr:'workshop', inn:'workshop', cost:25000, days:26, fx:{biz:8}, req:'agri_1_1', span:2.2, daily:c=>30+c.size*10+c.biz/7, d:'Braut edle Getränke aus klarem Wasser und Nuruk'},
    {id:'gwanyo', n:'Königlicher Brennofen (Töpferei)', spr:'workshop', inn:'workshop', cost:30000, days:30, fx:{biz:8,mind:3}, req:'craft_1_0', span:2.2, daily:c=>36+c.size*12+c.biz/6, d:'Ein Meisterofen für weißes Porzellan und Seladon für Hof und Ausland'},
    {id:'najeon', n:'Perlmutt-Lackwerkstatt', spr:'workshop', inn:'workshop', cost:35000, days:32, fx:{biz:9,mind:3}, req:'craft_1_0', span:2.2, daily:c=>42+c.size*13+c.biz/6, d:'Eine Luxuswerkstatt für feines Kunsthandwerk aus Perlmutt und Lack'},
    {id:'hongsam', n:'Rotes-Ginseng-Monopol', spr:'pharmacy', inn:'pharmacy', cost:40000, days:34, fx:{biz:10,san:3}, req:'med_1_1', span:2.2, daily:c=>50+c.size*15+c.biz/5, d:'Dämpft und trocknet Ginseng zu bestem rotem Ginseng für den Export'},
    {id:'gwansang', n:'Königliche Sternwarte (Gwansanggam)', spr:'academy', inn:'academy', cost:28000, days:32, fx:{edu:8,agri:4}, req:'edu_1_0', span:2.2, d:'Ein Sternamt, das Himmel und Jahreszeiten beobachtet und Landwirtschaft und Wissenschaft leitet'},
    {id:'oncheon', n:'Thermalpalast', spr:'mansion', inn:'mansion', cost:35000, days:36, fx:{mind:12,san:5}, req:'med_1_0', span:2.5, daily:c=>45+c.size*14+c.mind/6, d:'Ein luxuriöses Bad, in dem König und Ehrengäste ruhen'},
    {id:'uigeumbu', n:'Königliches Gericht (Uigeumbu)', spr:'police', inn:'police', cost:35000, days:35, fx:{safe:15}, req:'adm_1_1', span:2.3, d:'Die höchste Aufsichtsbehörde, die Korruption und Verrat bestraft'},
    {id:'seonggyun', n:'Seonggyungwan · Jiphyeonjeon', spr:'academy', inn:'academy', cost:45000, days:45, fx:{edu:18}, req:'printing', span:2.6, d:'Eine Halle, in der Joseons beste Gelehrte Forschung und Lehre führen'},
    {id:'tongjeyeong', n:'Flottenkommando', spr:'shipyard', inn:'shipyard', cost:50000, days:45, fx:{safe:10,wall:10}, req:'sea_1_0', span:2.6, d:'Der Kernstützpunkt der Seeverteidigung, der die Flotten dreier Provinzen führt'},

    // --- 근현대 확장 (후반) ---
    {id:'newspaper', n:'Zeitung (The Independent)', spr:'school', inn:'school', cost:25000, days:26, fx:{mind:10,edu:5}, req:'printing', span:2.2, daily:c=>24+c.size*9+c.edu/6, d:'Eine Presse, die täglich Neues druckt und dem Volk Augen und Ohren öffnet'},
    {id:'apartment', n:'Moderne Wohnanlage', spr:'mansion', inn:'mansion', cost:50000, days:45, fx:{mind:8,san:4}, req:'n_transit', span:2.6, d:'Eine angenehme Hochhaussiedlung für Hunderte Haushalte'},
    {id:'museum', n:'Nationalmuseum', spr:'academy', inn:'academy', cost:60000, days:48, fx:{mind:12,edu:6}, req:'cul_1_0', span:2.6, daily:c=>55+c.size*16+c.edu/5, d:'Eine Halle mit Relikten und Kunst, die Touristen anzieht'},
    {id:'broadcast', n:'Sender (Radio · TV)', spr:'theater', inn:'theater', cost:70000, days:50, fx:{mind:18,edu:5}, req:'cm_radio', span:2.6, daily:c=>65+c.size*18+c.mind/5, d:'Ein Sender, der Nachrichten und Unterhaltung landesweit ausstrahlt'},
    {id:'embassy', n:'Ausländische Botschaft', spr:'mansion', inn:'mansion', cost:80000, days:50, fx:{biz:10,mind:6}, req:'steamship', span:2.5, d:'Eine Botschaft, die Diplomatie und Handel mit den Großmächten abstimmt'},
    {id:'stadium', n:'Sportkomplex', spr:'theater', inn:'theater', cost:80000, days:55, fx:{mind:15,safe:3}, req:'n_transit', span:2.8, daily:c=>75+c.size*20+c.mind/5, d:'Ein großes Sport- und Kulturstadion, bejubelt von Zehntausenden'},
    {id:'subway', n:'Straßenbahn · U-Bahn', spr:'station', inn:'station', cost:90000, days:65, fx:{road:15,biz:15}, req:'rl_elec', span:2.7, d:'Ein elektrisches Bahn- und U-Bahnnetz, das die ganze Stadt verbindet'},
    {id:'cruise', n:'Kreuzfahrtterminal', spr:'port', inn:'port', cost:100000, days:60, fx:{mind:15,biz:10}, req:'steamship', span:2.8, daily:c=>90+c.size*24+c.biz/4, d:'Luxusschiffe legen an und bringen hohe Tourismuseinnahmen'},
    {id:'centralbank', n:'Zentralbank (Bank of Korea)', spr:'gwana', inn:'gwana', cost:100000, days:60, fx:{biz:15}, req:'n_stock', span:2.6, daily:c=>100+c.size*25+c.biz/3, d:'Die Zentralbank, die Geld ausgibt und die Finanzen des Landes lenkt'},
    {id:'pharma', n:'Pharmaunternehmen', spr:'hospital', inn:'hospital', cost:120000, days:65, fx:{san:15,biz:10}, req:'firstaid', span:2.7, daily:c=>110+c.size*26+c.san/4, d:'Ein Hersteller, der moderne Medikamente und Impfstoffe in Masse produziert'},
    {id:'greenpower', n:'Ökokraftwerk', spr:'factory', inn:'factory', cost:120000, days:65, fx:{biz:12,san:6}, req:'n_grid', span:2.7, d:'Ein Kraftwerk für sauberen Strom aus Wind und Gezeiten'},
    {id:'nuclear', n:'Atomkraftwerk', spr:'factory', inn:'factory', cost:250000, days:90, fx:{biz:22}, req:'n_grid', span:2.9, d:'Liefert gewaltigen Strom und lässt die Industrie explodieren'},
    {id:'scilab', n:'Forschungslabor · Quantencomputer', spr:'school', inn:'school', cost:250000, days:90, fx:{edu:25}, req:'n_micro', span:2.8, d:'Ein nationales Institut für ultraschnelles Rechnen und Spitzenforschung'},
    {id:'semicon', n:'Elektronik- · Halbleiterwerk', spr:'factory', inn:'factory', cost:300000, days:95, fx:{biz:25}, req:'electric', span:2.9, daily:c=>220+c.size*45+c.biz/2, d:'Ein Kernwerk, das Spitzenchips und Elektronik massenhaft exportiert'},
    {id:'navalbase', n:'Marinebasis (Träger · Atom-U-Boote)', spr:'shipyard', inn:'shipyard', cost:400000, days:100, fx:{safe:18,wall:20}, req:'airforce', span:3.0, d:'Die stärkste Marinebasis, Heimat von Träger- und U-Boot-Flotten'},
    {id:'spacecenter', n:'Raumfahrtzentrum', spr:'school', inn:'school', cost:500000, days:120, fx:{edu:20,safe:15}, req:'n_sat', span:3.0, d:'Ein Stützpunkt, der Satelliten und Raketen startet'},

    // --- 불가사의 (국가당 1개 건립 제한) ---
    {id:'w_palman', wonder:true, n:'★ Tripitaka-Koreana-Depots', spr:'academy', inn:'academy', cost:300000, days:100, fx:{edu:20,mind:10}, req:'printing', span:2.8, d:'[Wunder] Depots, die die Weisheit eines Volkes bewahren (1 pro Nation)'},
    {id:'w_tongje', wonder:true, n:'★ Große Schildkrötenschiffswerft von Hansando', spr:'shipyard', inn:'shipyard', cost:400000, days:110, fx:{safe:15,wall:20,biz:10}, req:'sea_1_0', span:3.0, d:'[Wunder] Die legendäre Werft der Schildkrötenschiffe, die das Meer beherrscht (1 pro Nation)'},
    {id:'w_hwaseong', wonder:true, n:'★ Festung Hwaseong', spr:'gwana', inn:'gwana', cost:500000, days:120, fx:{wall:50,biz:25}, req:'eng_1_1', span:3.0, d:'[Wunder] Eine uneinnehmbare Festung und Planstadt — Bauzeit landesweit -15% (1 pro Nation)'},
    {id:'w_gyeongbok', wonder:true, n:'★ Geunjeongjeon in Gyeongbokgung', spr:'gwana', inn:'gwana', cost:700000, days:140, fx:{mind:20,safe:15,edu:10}, req:'adm_1_1', span:3.2, daily:c=>250+c.size*50, d:'[Wunder] Die Thronhalle, die Joseons Würde zeigt (1 pro Nation)'},
    {id:'w_tower', wonder:true, n:'★ Namsan-Turm · Wolkenkratzer', spr:'theater', inn:'theater', cost:1000000, days:150, fx:{biz:30,mind:15}, req:'n_sat', span:3.2, daily:c=>450+c.size*80+c.biz*2, d:'[Wunder] Ein modernes Wahrzeichen, das die Wolken durchsticht (1 pro Nation)'}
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
                btn.textContent = 'Bereits gebaut';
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
          l: nb.wonder ? 'Wunder besichtigen (Ruhm +2)' : `${nb.n} — Besichtigen`,
          fn: async()=>{
            let msg = `${c.name} ${nb.n}: ${nb.d}`;
            if(nb.daily && typeof DAILY!=='undefined' && DAILY[id]){
              msg += `\nErwartete Tageseinnahme: etwa ${fmt(Math.round(DAILY[id](c)))} nyang`;
            }
            if(nb.wonder && typeof G!=='undefined' && G.p){
              G.p.fame = (G.p.fame||0) + 2;
              msg += `\nDie Pracht hat deinen Ruhm gesteigert (+2).`;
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
      const isBuildWin = typeof G!=='undefined' && G && G.p && G.cities && G.cities[G.p.city] && title===`${G.cities[G.p.city].name} — Bauen`;
      const { costOff, daysOff } = getBuildDiscounts();
      if(isBuildWin && (costOff>0 || daysOff>0)){
        const badge = `<p class="sub" style="color:#1b6b3a"><b>Bautechnik-Bonus aktiv</b>: Baukosten -${Math.round(costOff*100)}% · Bauzeit -${Math.round(daysOff*100)}%</p>`;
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
            if(btn.disabled && btn.textContent==='Bauen' && p.money>=disc && p.money<orig){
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
    {id:'tf_earth', n:'Erdarbeiten mit Schaufel', lane:'eng', f:['eng'], t:1, sp:true, lv:0, cat:'prod', req:[],
     d:'Ära 1 · Tiefbau — Erde mit Schaufel und Jige tragen und die Geländehöhe ändern. (Wiese↔Hügel↔Berg im Feldfenster · 1.600 nyang)'},
    {id:'tf_geojung', n:'Erdarbeiten mit Kran und Karren', lane:'eng', f:['eng'], t:2, sp:true, lv:0, cat:'prod', req:['tf_earth','eng_2_2'],
     d:'Ära 2 · Tiefbau — Erde in Massen mit Kränen und Karren bewegen. (Geländeänderung sinkt auf 1.000 nyang · inkl. Rodung)'},
    {id:'tf_dynamite', n:'Sprengung · Dampfbagger', lane:'eng', f:['eng'], t:4, sp:true, lv:0, cat:'prod', req:['tf_geojung','steam'],
     d:'Ära 4 · Tiefbau — Fels und Meer mit Sprengstoff und Dampfbaggern bezwingen. (500 nyang · schaltet Landgewinnung/Ausbaggern Flachmeer↔Wiese frei)'},
    {id:'tf_heavy', n:'Schwermaschinen (Planierraupen · Bagger)', lane:'eng', f:['eng'], t:6, sp:true, lv:0, cat:'prod', req:['tf_dynamite','eng_6_0'],
     d:'Ära 6 · Tiefbau — Land im Nu mit Schwermaschinen umformen. (200 nyang · schaltet den \'Geländepinsel\' auf der Karte frei)'},
    {id:'tf_nano', n:'Automatische Geländeformung (Drohnen · Laser)', lane:'eng', f:['eng'], t:8, sp:true, lv:0, cat:'prod', req:['tf_heavy','eng_8_1'],
     d:'Ära 8 · Tiefbau — große Flächen mit autonomen Maschinen und Laservermessung frei formen. (60 nyang · breiter Pinsel + Tiefsee umformen)'}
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
    if(techs.includes('tf_nano')) return {lv:5, cost:60, sea:true, deep:true, brush:true, radius:1, name:'Automatische Geländeformung'};
    if(techs.includes('tf_heavy')) return {lv:4, cost:200, sea:true, deep:false, brush:true, radius:0, name:'Schwermaschinen-Tiefbau'};
    if(techs.includes('tf_dynamite')) return {lv:3, cost:500, sea:true, deep:false, brush:false, radius:0, name:'Sprengung · Dampfbagger'};
    if(techs.includes('tf_geojung')) return {lv:2, cost:1000, sea:false, deep:false, brush:false, radius:0, name:'Kran-Erdarbeiten'};
    if(techs.includes('tf_earth')) return {lv:1, cost:1600, sea:false, deep:false, brush:false, radius:0, name:'Schaufel-Erdarbeiten'};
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
      if(!silent && typeof toast==='function') toast('Landgewinnung/Ausbaggern im Meer erfordert die Forschung \'Sprengung · Dampfbagger\'.');
      return false;
    }
    if((cur===0 || nxt===0) && !tier.deep){
      if(!silent && typeof toast==='function') toast('Tiefsee umformen erfordert die Forschung \'Automatische Geländeformung\'.');
      return false;
    }
    if(G.p.money < tier.cost){
      if(!silent && typeof toast==='function') toast(`Nicht genug Geld (nötig: ${fmt(tier.cost)} nyang).`);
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
        box.innerHTML = `<h4 style="margin:0 0 6px">Geländearbeiten (${tier.name} · ${fmt(tier.cost)} nyang)</h4>
          <div class="acts">
            <button class="act" id="tf-up"${upT===cur||G.p.money<tier.cost?' disabled':''}><span>⛰️ Land anheben</span><small>${TER[cur].n} → ${TER[upT].n}</small></button>
            <button class="act" id="tf-dn"${dnT===cur||G.p.money<tier.cost?' disabled':''}><span>⛏️ Land absenken</span><small>${TER[cur].n} → ${TER[dnT].n}</small></button>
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
        tfBar.innerHTML = `<span id="tf-b-lbl" style="font-weight:700;margin-right:4px">Geländepinsel</span>
          <button id="tf-b-up" style="padding:4px 9px;border-radius:6px;border:1px solid #777;background:#3a3226;color:#fff;cursor:pointer">⛰️ Anheben</button>
          <button id="tf-b-dn" style="padding:4px 9px;border-radius:6px;border:1px solid #777;background:#3a3226;color:#fff;cursor:pointer">⛏️ Absenken</button>
          <button id="tf-b-off" style="padding:4px 8px;border-radius:6px;border:1px solid #777;background:#222;color:#ccc;cursor:pointer">✖</button>`;
        document.body.appendChild(tfBar);
        tfBar.querySelector('#tf-b-up').onclick = ()=>{ UI.tfBrush = UI.tfBrush==='up'?null:'up'; updateBrushUI(); };
        tfBar.querySelector('#tf-b-dn').onclick = ()=>{ UI.tfBrush = UI.tfBrush==='down'?null:'down'; updateBrushUI(); };
        tfBar.querySelector('#tf-b-off').onclick = ()=>{ UI.tfBrush = null; updateBrushUI(); };
      }
      tfBar.style.display='flex';
      const lbl = tfBar.querySelector('#tf-b-lbl');
      if(lbl) lbl.textContent = `Geländepinsel (${fmt(tier.cost)} nyang${tier.radius?'·breit':''})`;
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
    {k:'farmer',   n:'Bauern · Fischer',   w:0.36},
    {k:'worker',   n:'Handwerker · Arbeiter', w:0.24},
    {k:'merchant', n:'Kaufleute · Finanzleute', w:0.16},
    {k:'scholar',  n:'Konfuzianische Gelehrte',   w:0.10},
    {k:'soldier',  n:'Soldaten · Polizei',   w:0.08},
    {k:'unemp',    n:'Arbeitslose · Arme',   w:0.06}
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
    {role:'Streikagitator',   group:'worker',   loy:28, infl:4},
    {role:'Dissidenter Gelehrter',   group:'scholar',  loy:32, infl:4},
    {role:'Mächtiger Handelsherr',   group:'merchant', loy:52, infl:5},
    {role:'Ländlicher Grundherr',     group:'farmer',   loy:45, infl:4},
    {role:'Milizhauptmann',     group:'soldier',  loy:55, infl:3},
    {role:'Slumboss',   group:'unemp',    loy:25, infl:3},
    {role:'Sektenführer',   group:'unemp',    loy:18, infl:4},
    {role:'Gewerkschaftsboss der Fabrik',   group:'worker',   loy:40, infl:5}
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

  const ST_LBL = {active:'Aktiv', bribed:'Angeworben', jailed:'Inhaftiert', exiled:'Verbannt', dead:'Tot'};
  const GRP_N = Object.fromEntries(GROUPS.map(g=>[g.k, g.n]));

  // 정치 공작 4종 실행 (포섭·하옥·추방·암살·석방)
  async function vipAction(c, v, act){
    const p = G.p;
    c.t5_mod = c.t5_mod || {};
    const bld = c.bld || [];

    if(act === 'bribe'){
      const cost = v.bribeCost;
      if(p.money < cost) return say(`Nicht genug Geld (nötig: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'bribed';
      v.loy = 90;
      c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) + 12, -35, 35);
      c.mind = cl((c.mind||50) + 4);
      if(typeof addHope==='function') addHope(2, `${c.name} ${v.name} — Anwerben`);
      toast(`${v.name}(${v.role}) angeworben · ${GRP_N[v.group]} Unterstützung steigt`);
    }
    else if(act === 'jail'){
      if(!bld.includes('prison') && !bld.includes('police')) return say('Zum Einsperren braucht die Stadt eine \'Polizeiwache\' oder ein \'Gefängnis\'.');
      const cost = 1000;
      if(p.money < cost) return say(`Nicht genug Geld (nötig: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'jailed';
      c.order = cl((c.order||50) + 4);
      c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) - 6, -35, 35);
      if(typeof addFear==='function') addFear(3, `${c.name} ${v.name} — Einsperren`);
      toast(`${v.name} eingesperrt · Ordnung +4, Furcht steigt`);
    }
    else if(act === 'release'){
      v.status = 'active';
      v.loy = cl(v.loy + 10);
      c.mind = cl((c.mind||50) + 2);
      toast(`${v.name} — Freilassen`);
    }
    else if(act === 'exile'){
      const hasIsl = p.techs && p.techs.includes('n_island');
      const cost = hasIsl ? 0 : 3000;
      if(p.money < cost) return say(`Nicht genug Geld (nötig: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'exiled';
      c.safe = cl((c.safe||50) + 3);
      if(hasIsl) c.order = cl((c.order||50) + 6);
      c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) - 8, -35, 35);
      if(typeof addFear==='function') addFear(4, `${c.name} ${v.name} ${hasIsl?'Inselverbannung':'Verbannung'}`);
      toast(`${v.name} ${hasIsl?'Inselverbannung':'Ausweisung'} erledigt`);
    }
    else if(act === 'kill'){
      if(!bld.includes('intel') && !bld.includes('uigeumbu')) return say('Ein Attentat braucht einen \'Geheimdienst\' oder das \'Königliche Gericht\'.');
      const cost = 8000;
      if(p.money < cost) return say(`Nicht genug Geld (nötig: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'dead';
      c.safe = cl((c.safe||50) + 5);
      c.order = cl((c.order||50) + 5);
      const leaked = Math.random() < 0.30;
      if(leaked){
        c.mind = cl((c.mind||50) - 10);
        c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) - 18, -35, 35);
        if(typeof addFear==='function') addFear(8, `${c.name} ${v.name} — Attentat durchgesickert`);
        await say(`Dein Agent hat ${v.name}(${v.role}) beseitigt, aber es sprach sich herum! Stimmung der Stadt -10, ${GRP_N[v.group]} ist empört.`);
      } else {
        if(typeof addFear==='function') addFear(3, `${c.name} — Heimliche Beseitigung`);
        toast(`${v.name} — Heimliche Beseitigung gelungen (Gerücht eingedämmt · Sicherheit +5)`);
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
      <p class="sub">Tatsächliche Bevölkerung <b>${fmt(st.pop)}</b> · Arbeitsplätze <b>${fmt(st.jobs)}</b> · Arbeitslosigkeit <b>${Math.round(st.unempRate*100)}%</b> · Gesamtzustimmung <b>${st.approval}%</b></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px;font-size:12px">
        <span>🍚 Nahrung <b>${st.satFood}</b></span>
        <span>🏠 Wohnen <b>${st.satHouse}</b></span>
        <span>⚒️ Arbeit <b>${st.satJob}</b></span>
        <span>🎭 Freizeit <b>${st.satFun}</b></span>
        <span>🛡️ Sicherheit <b>${st.satSafe}</b></span>
      </div>
      <h4 style="margin:6px 0 4px">Schichten (Gruppenstatistik)</h4>
      <table class="tbl">
        <tr><th>Schicht</th><th>Personen</th><th>Zustimmung</th></tr>
        ${st.rows.map(r=>`<tr><td>${r.n}</td><td>${fmt(r.cnt)}</td><td><b>${r.sup}%</b></td></tr>`).join('')}
      </table>
      <h4 style="margin:10px 0 4px">Beobachtete Personen (politische Operationen)</h4>
      <table class="tbl">
        <tr><th>Person</th><th>Schicht · Status</th><th>Operation</th></tr>
        ${vips.map(v=>`<tr>
          <td><b>${v.name}</b><br><small>${v.role} · Einfluss ${v.infl}</small></td>
          <td><small>${GRP_N[v.group]}<br>${ST_LBL[v.status]} (Treue ${v.loy})</small></td>
          <td>
            ${v.status==='active'?`<button data-v="${v.id}" data-a="bribe">Anwerben (${fmt(v.bribeCost)})</button>`:''}
            ${v.status!=='jailed'?`<button data-v="${v.id}" data-a="jail"${canJail?'':' disabled'}>Einsperren (1k)</button>`:`<button data-v="${v.id}" data-a="release">Freilassen</button>`}
            <button data-v="${v.id}" data-a="exile">${hasIsl?'Inselverbannung (gratis)':'Verbannung (3k)'}</button>
            <button data-v="${v.id}" data-a="kill"${canKill?'':' disabled'}>Attentat (8k)</button>
          </td>
        </tr>`).join('')}
      </table>
      <p class="sub" style="margin-top:6px"><small>※ Einsperren: braucht Polizeiwache oder Gefängnis / Attentat: braucht Geheimdienst oder Königliches Gericht (30% Risiko des Durchsickerns) / Angeworbene kosten 300 nyang im Monat</small></p>
    `;

    openWin(`${c.name} — Bürgerangelegenheiten · Bevölkerung · Operationen`, html, w=>{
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
        A.push({l:'Bürgerangelegenheiten · Arbeit · beobachtete Personen',note:'anwerben · einsperren · verbannen · beseitigen', fn:()=>tropicoWin(c)});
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
            if(G.news) G.news.push(`${c.name}: Arbeitslosigkeit ${Math.round(st.unempRate*100)}% · Zustimmung ${st.approval}% — die Stimmung ist unruhig.`);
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
  const GRP_N = {farmer:'Bauern · Fischer', worker:'Handwerker · Arbeiter', merchant:'Kaufleute · Finanzleute', scholar:'Konfuzianische Gelehrte', soldier:'Soldaten · Polizei', unemp:'Arbeitslose · Arme'};

  // 1. 왕정 체제 정책 16종 (시행/폐지 가능 · 계층별 호불호 + 국가 효과)
  const POLICIES = [
    {id:'p_daedong',  cat:'Steuern · Land', n:'Daedong- und Gyunyeok-Reform',   upkeep:0,    pref:{farmer:14, unemp:10, merchant:4, scholar:-6},  fx:'Stabilisiert Landwirtschaft und Stimmung, besänftigt die Bauern'},
    {id:'p_rent',     cat:'Steuern · Land', n:'Erlass zur Pachtsenkung',      upkeep:400,  pref:{farmer:18, unemp:10, scholar:-12},              fx:'Senkt das Risiko eines Bauernaufstands wie im Gabo-Jahr stark'},
    {id:'p_wartax',   cat:'Steuern · Land', n:'Kriegsmobilmachung · Hohe Steuer',   upkeep:-3000,pref:{soldier:6, farmer:-15, worker:-12, merchant:-12, unemp:-15}, fx:'Staatskasse +3.000 nyang im Monat (Aufstandsrisiko steigt stark)'},
    {id:'p_labor',    cat:'Industrie · Arbeit', n:'8-Stunden-Tag in Fabriken',  upkeep:500,  pref:{worker:18, unemp:8, merchant:-10},              fx:'Verhindert Generalstreiks von Handwerkern und Fabriken, Stimmung +'},
    {id:'p_freebiz',  cat:'Industrie · Arbeit', n:'Marktmonopole abschaffen (Freihandel)', upkeep:-1500, pref:{merchant:18, worker:6, scholar:-8},        fx:'Handelssteuer +1.500 nyang im Monat'},
    {id:'p_credit',   cat:'Industrie · Arbeit', n:'Staatsanleihen · Günstige Kredite',     upkeep:300,  pref:{merchant:14, worker:8, farmer:4},               fx:'Belebt Handel und Gewerbe, Stimmung steigt leicht'},
    {id:'p_openport', cat:'Außen · Handel', n:'Erlass zur Hafenöffnung und zum Seehandel',   upkeep:-1200,pref:{merchant:16, worker:8, scholar:-10, farmer:-4}, fx:'Zolleinnahmen +1.200 nyang im Monat'},
    {id:'p_confuc',   cat:'Bildung · Kultur', n:'Förderung konfuzianischer Akademien',   upkeep:400,  pref:{scholar:18, farmer:-4, merchant:-4},            fx:'Maximale Zustimmung der Gelehrten, Bildung +'},
    {id:'p_silhak',   cat:'Bildung · Kultur', n:'Erlass für Silhak und neues Wissen', upkeep:600,  pref:{scholar:10, worker:8, merchant:8},              fx:'Gleichmäßiger Zuspruch aller Schichten, Forschergeist wächst'},
    {id:'p_press',    cat:'Bildung · Kultur', n:'Freie Presse und Eingaben',   upkeep:200,  pref:{scholar:14, merchant:10, worker:10, soldier:-6},fx:'Hoffnung und Ruhm steigen, Stimmung erholt sich'},
    {id:'p_milit',    cat:'Militär · Sicherheit', n:'Aufrüstung · Offiziere bevorzugen',upkeep:1000, pref:{soldier:18, farmer:-8, unemp:-6},               fx:'Verhindert Meutereien, stärkt Sicherheit und Disziplin'},
    {id:'p_militia',  cat:'Militär · Sicherheit', n:'Miliz · Heimatwehr',    upkeep:300,  pref:{soldier:10, farmer:8, scholar:6},               fx:'Ausgewogen mehr Sicherheit und Verteidigung'},
    {id:'p_curfew',   cat:'Militär · Sicherheit', n:'Strengere Ausweise · Nachtsperre',upkeep:200,  pref:{soldier:10, scholar:6, worker:-10, merchant:-8, unemp:-8}, fx:'Ordnung und Sicherheit steigen stark'},
    {id:'p_relief',   cat:'Wohlfahrt · Gesellschaft', n:'Gesetz zur freien Hungerhilfe', upkeep:1200, pref:{unemp:20, farmer:10, merchant:-6},              fx:'Verhindert Hunger- und Armenaufstände, Hoffnung +'},
    {id:'p_frugal',   cat:'Wohlfahrt · Gesellschaft', n:'Luxusverbot · Sparerlass',   upkeep:0,    pref:{farmer:8, scholar:10, unemp:6, merchant:-14},   fx:'Ordnung steigt, Korruption gebremst'},
    {id:'p_equal',    cat:'Wohlfahrt · Gesellschaft', n:'Gleichheit · Ständesystem abschaffen', upkeep:800, pref:{farmer:15, worker:15, unemp:18, scholar:-20},  fx:'Hoffnung und Ruhm steigen stark (heftiger Widerstand der Gelehrten)'}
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
      <p class="sub">Per königlichem Erlass geltende Politik: <b>${act.length}</b> · Monatliche Wirkung auf die Finanzen: <b>${netUpkeep<=0?'+'+fmt(-netUpkeep):'-'+fmt(netUpkeep)} nyang</b></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 10px;font-size:12px">
        ${Object.entries(pmod).map(([g,v])=>`<span>${GRP_N[g]} <b style="color:${v>=0?'#1b6b3a':'#b3261e'}">${v>=0?'+':''}${v}</b></span>`).join('')}
      </div>
      <table class="tbl">
        <tr><th>Politik</th><th>Vorliebe der Schichten · Wirkung</th><th>Erlassen</th></tr>
        ${POLICIES.map(pol=>{
          const on = act.includes(pol.id);
          return `<tr>
            <td><b>${pol.n}</b><br><small>${pol.cat} · ${pol.upkeep===0?'Gratis':pol.upkeep>0?`Monatlich -${fmt(pol.upkeep)} nyang`:`Monatlich +${fmt(-pol.upkeep)} nyang`}</small></td>
            <td><small>${prefStr(pol.pref)}<br>${(window.Policy1209 && window.Policy1209.fx(pol.id)) || pol.fx}</small></td>
            <td><button data-pol="${pol.id}" style="${on?'background:#1b6b3a;color:#fff':''}">${on?'In Kraft (aufheben)':'Erlassen'}</button></td>
          </tr>`;
        }).join('')}
      </table>
    `;

    openWin('Hofpolitik (königliche Erlasse)', html, w=>{
      w.querySelectorAll('button[data-pol]').forEach(btn=>{
        btn.onclick = ()=>{
          const pid = btn.dataset.pol;
          const idx = act.indexOf(pid);
          const pol = POLICIES.find(x=>x.id===pid);
          if(idx >= 0){
            act.splice(idx, 1);
            if(typeof toast==='function') toast(`「${pol.n}」 aufgehoben.`);
          } else {
            act.push(pid);
            if(pol.id==='p_equal' && typeof addHope==='function') addHope(6, 'Ständesystem abschaffen');
            if(pol.id==='p_press' && typeof addHope==='function') addHope(3, 'Freie Presse');
            if(pol.id==='p_curfew' && typeof addFear==='function') addFear(3, 'Nachtsperre');
            if(typeof toast==='function') toast(`「${pol.n}」 verkündet.`);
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
    jangseung: {n:'Jangseung (Dorfwächterpfähle)', fx:'Hygiene +3, Sicherheit +3, Hoffnung +3'},
    songdeok:  {n:'Songdeokbi (Tugendstele)',              fx:'Stimmung +5, Ruhm +15, Hoffnung +5'},
    statue:    {n:'Bronzestatue des Herrn',                 fx:'Stimmung +8, Handel +5, Ruhm +30, Hoffnung +8'}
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
      const title = isGabo ? `Gabo ${c.name} — Donghak-Bauernaufstand!` : `${c.name} — Bauernaufstand!`;
      const html = `<p>${c.name}: Die Bauern drängen mit Bambusspeeren vor das Amtsgebäude! ${isGabo?'Im Gabo-Jahr breitet sich der Geist von Donghak über die acht Provinzen aus.':'Der Zorn über Steuern und Pacht ist explodiert.'}</p>
        <div class="acts">
          <button class="act" id="ev-1"><span>Reformforderungen annehmen (3.000 nyang · Pachterlass)</span><small>Zustimmung der Bauern +18, Stimmung +8, Hoffnung +4</small></button>
          <button class="act" id="ev-2"><span>Truppen zur Niederschlagung schicken</span><small>Ordnung +8, Sicherheit +6 / aber Stimmung -10, Furcht +6</small></button>
          <button class="act" id="ev-3"><span>Abwarten (nichts tun)</span><small>Landwirtschaft -8, Handel -6, Stimmung -8</small></button>
        </div>`;
      openWin(title, html, w=>{
        w.querySelector('#ev-1').onclick = ()=>{
          p.money = Math.max(0, p.money - 3000);
          c.t5_mod = c.t5_mod||{}; c.t5_mod.farmer = cl((c.t5_mod.farmer||0)+18, -35, 35);
          c.mind = cl((c.mind||50)+8);
          if(typeof addHope==='function') addHope(4, `${c.name} — Reform`);
          toast(`${c.name} Die Bauern begrüßten die Reform und gingen auseinander.`);
          closeWin();
        };
        w.querySelector('#ev-2').onclick = ()=>{
          c.order = cl((c.order||50)+8); c.safe = cl((c.safe||50)+6); c.mind = cl((c.mind||50)-10);
          if(typeof addFear==='function') addFear(6, `${c.name} — Aufstand niedergeschlagen`);
          toast(`${c.name} Der Aufstand wurde mit Gewalt niedergeschlagen.`);
          closeWin();
        };
        w.querySelector('#ev-3').onclick = ()=>{
          c.agri = cl((c.agri||50)-8); c.biz = cl((c.biz||50)-6); c.mind = cl((c.mind||50)-8);
          toast(`${c.name} Die Stadt erlitt schwere Schäden durch den Aufruhr.`);
          closeWin();
        };
      });
    } else if(type === 'strike'){
      const html = `<p>${c.name}: Handwerker und Fabrikarbeiter sind in den Generalstreik getreten!</p>
        <div class="acts">
          <button class="act" id="ev-1"><span>Löhne erhöhen · einigen (2.500 nyang)</span><small>Zustimmung der Arbeiter +16, Stimmung +5, Hoffnung +3</small></button>
          <button class="act" id="ev-2"><span>Polizei zum Auflösen schicken</span><small>Ordnung +6 / Zustimmung der Arbeiter -10, Furcht +4</small></button>
        </div>`;
      openWin(`${c.name} — Generalstreik der Handwerker und Fabriken`, html, w=>{
        w.querySelector('#ev-1').onclick = ()=>{
          p.money = Math.max(0, p.money - 2500);
          c.t5_mod = c.t5_mod||{}; c.t5_mod.worker = cl((c.t5_mod.worker||0)+16, -35, 35);
          c.mind = cl((c.mind||50)+5);
          if(typeof addHope==='function') addHope(3, `${c.name} — Streik beigelegt`);
          toast(`${c.name} Die Arbeiter kehrten an die Arbeit zurück.`);
          closeWin();
        };
        w.querySelector('#ev-2').onclick = ()=>{
          c.order = cl((c.order||50)+6);
          c.t5_mod = c.t5_mod||{}; c.t5_mod.worker = cl((c.t5_mod.worker||0)-10, -35, 35);
          if(typeof addFear==='function') addFear(4, `${c.name} — Streik gebrochen`);
          toast(`${c.name} Der Streik wurde gewaltsam aufgelöst.`);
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
        if(typeof addHope==='function') addHope(3, `${c.name} — Jangseung errichtet`);
        if(G.news) G.news.push(`!${c.name} Für Frieden betend errichtete das Volk 'Jangseung' am Dorfeingang! (Hygiene+3, Sicherheit+3)`);
      } else if((avg >= 82 || ga.scholar >= 85) && !c.monuments.includes('songdeok')){
        c.monuments.push('songdeok');
        c.mind = cl((c.mind||50)+5); G.p.fame = (G.p.fame||0) + 15;
        if(typeof addHope==='function') addHope(5, `${c.name} — Tugendstele errichtet`);
        if(G.news) G.news.push(`!${c.name} Zu Ehren guter Herrschaft errichtete das Volk eine 'Songdeokbi'-Stele! (Stimmung+5, Ruhm+15)`);
      } else if((avg >= 88 || ga.merchant >= 88) && !c.monuments.includes('statue')){
        c.monuments.push('statue');
        c.mind = cl((c.mind||50)+8); c.biz = cl((c.biz||50)+5); G.p.fame = (G.p.fame||0) + 30;
        if(typeof addHope==='function') addHope(8, `${c.name} — Bronzestatue errichtet`);
        if(G.news) G.news.push(`!${c.name} Eine 'Bronzestatue' zu Ehren großer Taten steht nun auf dem Platz! (Stimmung+8, Handel+5, Ruhm+30)`);
      } else if(avg >= 76 && Math.random() < 0.25){
        const gift = 2000 + (c.size||2)*800;
        G.p.money += gift;
        if(G.news) G.news.push(`${c.name} Froh über den Frieden spendete das Volk ${fmt(gift)} nyang.`);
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
        if(G.news) G.news.push(`!${c.name} Unzufriedene Händler schlossen aus Protest ihre Stände! (Handel -4)`);
      } else if(ga.scholar < 30 && Math.random() < 0.35){
        G.p.fame = Math.max(0, (G.p.fame||0)-5);
        if(G.news) G.news.push(`!${c.name} Gelehrte schickten eine Zehntausend-Unterschriften-Eingabe gegen den Hof! (Ruhm -5)`);
      } else if(ga.soldier < 30 && Math.random() < 0.35){
        c.safe = cl((c.safe||50)-5);
        if(G.news) G.news.push(`!${c.name} Soldaten, unzufrieden mit ihrer Behandlung, zeigen Anzeichen von Meuterei! (Sicherheit -5)`);
      }
    }
  }

  // 관아 메뉴에 정책 / 기념물 확인 연결
  if(typeof bActions==='function'){
    const _baPol = bActions;
    bActions = function(id, c){
      const A = _baPol(id, c);
      if(c && c.owner==='player' && id==='gwana'){
        A.push({l:`Politik erlassen / aufheben`,note:`in Kraft: ${activePolicies().length}`, fn:()=>policyWin(c)});
        if(c.monuments && c.monuments.length){
          A.push({l:`Tugenddenkmäler der Stadt ansehen`,note:`${c.monuments.map(m=>MONUMENTS[m].n.split('(')[0]).join('·')}`, fn:()=>say(`${c.name} — Denkmäler:\n`+c.monuments.map(m=>`• ${MONUMENTS[m].n} — ${MONUMENTS[m].fx}`).join('\n'))});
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
    {k:'all',   n:'Alle'},
    {k:'adm',   n:'Verwaltung · Sicherheit'},
    {k:'biz',   n:'Handel · Kultur'},
    {k:'edu',   n:'Bildung · Medizin'},
    {k:'infra', n:'Infrastruktur · Verkehr'},
    {k:'mil',   n:'Militär'},
    {k:'prod',  n:'Produktion · Fabriken'},
    {k:'wond',  n:'Wunder'}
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
      const nm = dv ? dv[1] : ({mind:'Stimmung',edu:'Bildung',biz:'Handel',san:'Hygiene',safe:'Sicherheit',wall:'Mauern',road:'Straßen',agri:'Landwirtschaft'}[k]||k);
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
        <h4 style="margin:0 0 6px;color:#2c5e3b">🏗️ Bauen (${avail.length})</h4>
        <div style="max-height:360px;overflow-y:auto">
          <table class="tbl">
            <tr><th>Gebäude</th><th>Kosten · Zeit</th><th>Wirkung</th><th></th></tr>
            ${avail.map(b=>{
              const cost = calcDiscCost(b);
              const days = typeof buildDays==='function' ? buildDays(b, c) : 20;
              const inCons = consSet.has(b);
              const wDone = builtWonders.has(b);
              const dis = inCons || wDone || p.money < cost;
              const btnTxt = wDone ? 'Gebaut' : inCons ? 'Im Bau' : 'Bauen';
              return `<tr>
                <td><b>${BUILD[b].n}</b></td>
                <td><small>${fmt(cost)} nyang<br>${days} Tage</small></td>
                <td><small>${fxLabel(b) || (BUILD[b].d||'').slice(0,18)}</small></td>
                <td><button data-do-build="${b}"${dis?' disabled':''}>${btnTxt}</button></td>
              </tr>`;
            }).join('') || '<tr><td colspan="4"><small>In dieser Kategorie kann gerade nichts gebaut werden.</small></td></tr>'}
          </table>
          ${locked.length ? `<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12px;color:#8a7a60">Gebäude mit nötiger Forschung (${locked.length})</summary>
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
        <h4 style="margin:0 0 6px;color:#9b2c2c">💥 Abreißen · Reparieren · Investieren (${ownedBlds.length}${c.damaged.length?` · beschädigt ${c.damaged.length}`:''})</h4>
        <div style="max-height:360px;overflow-y:auto">
          <table class="tbl">
            <tr><th>Eigenes Gebäude</th><th>Verwalten</th></tr>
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
                  ${isDmg?`<span style="color:#b3261e;font-weight:700"> [Beschädigt]</span>`:''}
                  <br><small>${fxLabel(b) || (BUILD[b].d||'').slice(0,20)}</small>
                </td>
                <td style="white-space:nowrap">
                  ${isDmg ? `<button data-rep="${b}" style="background:#b3261e;color:#fff"${p.money<repCost?' disabled':''}>Reparieren (${fmt(repCost)})</button>` : ''}
                  ${canInv ? `<button data-inv="${b}"${p.money<iCost?' disabled':''}>Investieren (${fmt(iCost)})</button>` : ''}
                  ${canDemo ? `<button data-del="${b}" style="color:#b3261e">${isCivil?'Gewaltsam abreißen':'Abreißen'}${refund?`(+${fmt(refund)})`:''}</button>` : '<small>Geschützt</small>'}
                </td>
              </tr>`;
            }).join('') || '<tr><td colspan="2"><small>Du besitzt keine Gebäude in dieser Kategorie.</small></td></tr>'}
          </table>
        </div>
      </div>`;

    const header = `<p class="sub" style="margin-bottom:6px">Geld <b>${fmt(p.money)} nyang</b> · ${buildOnly ? 'Bauen nach Amtskategorie' : 'Bauen, Abreißen, Reparieren und Investieren nach Kategorie auf einem Bildschirm verwalten.'}</p>`;
    const layout = `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start">${buildPanel}${managePanel}</div>`;

    openWin(`${c.name} ${buildOnly?'Bauen':'Bauen · Abreißen'}`, header + catBar + layout, w=>{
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
            if(typeof toast==='function') toast(`${BUILD[id].n} — Sofort fertig!`);
          } else if(typeof consList==='function'){
            consList(c).push({b:id, done:G.p.days+days, fx:BUILD_FX[id]||{}, left:days, total:days});   /* 1203: 기본 consTick 형식(done·fx) — 전엔 다음 날 완공·효과 없음 */
            if(typeof toast==='function') toast(`${BUILD[id].n} — Baubeginn! (${days} Tage)`);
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
          if(typeof toast==='function') toast(`${BUILD[id].n} — Investiert (Stufe${lv+1})`);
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
          if(typeof toast==='function') toast(`${BUILD[id].n} — Repariert!`);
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
            if(typeof addFear==='function') addFear(4, `${c.name} ${BUILD[id].n} — Zwangsabriss`);
            if(typeof toast==='function') toast(`${BUILD[id].n} gewaltsam abgerissen (Stimmung -6, Furcht +4)`);
          } else {
            if(typeof toast==='function') toast(`${BUILD[id].n} abgerissen${refund?` (+${fmt(refund)} nyang erstattet)`:''}`);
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
          <button id="tb-unified" style="padding:5px 12px;border-radius:6px;border:1px solid #5a8a68;background:#2c5e3b;color:#fff;font-weight:700;cursor:pointer">🏗️ Bauen · 💥 Abreißen${dmgN?` · beschädigt ${dmgN}`:''}</button>
        `;
        townBar.querySelector('#tb-unified').onclick = ()=>{ const cur=G.cities[G.p.city]; if(cur&&cur.owner==='player') cityManageWin(cur, null, false); };
      } else {
        townBar.innerHTML = `
          <button id="tb-lock-b" style="padding:5px 11px;border-radius:6px;border:1px solid #555;background:#2f2f2f;color:#999;font-weight:700;cursor:not-allowed">🔒 Bauen gesperrt</button>
          <button id="tb-lock-d" style="padding:5px 11px;border-radius:6px;border:1px solid #555;background:#2f2f2f;color:#999;font-weight:700;cursor:not-allowed">🔒 Abreißen gesperrt</button>
        `;
        const lockMsg = ()=>{ if(typeof toast==='function') toast('Bauen und Abreißen im Stadtbildschirm geht nur, wenn die Stadt dein Lehen ist.'); };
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
              if(G.news) G.news.push(`!${c.name}: „${BUILD[pick]?BUILD[pick].n:pick}“ wurde durch Unruhen oder Feuer beschädigt (Reparatur im Amtsgebäude nötig).`);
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
    market:      'Spezialitäten und Handelswaren der acht Provinzen',
    cloth:       'Kleidung · Seide · Schmuck',
    pharmacy:    'Kräutersude · Heilkräuter · Erste Hilfe',
    hwalinseo:   'Kostenlose Hilfsarzneien · Behandlung',
    hospital:    'Moderne Medizin · Chirurgie',
    pharma:      'Neue Medikamente · Impfstoffe · Antibiotika',
    workshop:    'Erfindungen · Waffen · Rüstungen · Ackergeräte',
    factory:     'Dampfbetriebene Fabrikwaren',
    snack:       'Tteokbokki · Gimbap · Imbiss',
    bakery:      'Rote-Bohnen-Brötchen · Backwaren',
    conv:        'Lunchboxen · Reisbällchen · Alltagswaren',
    cafe:        'Gerösteter Kaffee · Gebäck',
    brewery:     'Traditioneller Schnaps · Makgeolli · Soju',
    gwanyo:      'Königliches weißes Porzellan · Seladon',
    najeon:      'Perlmutt-Lackwaren · Feines Kunsthandwerk',
    hongsam:     'Verarbeiteter roter Ginseng für den Export',
    semicon:     'Spitzenchips · Elektronik',
    foodhub:     'Massenhaft verarbeitete Lebensmittel · Agrarprodukte',
    shipyard:    'Hyeopseon · Panokseon · Schildkrötenschiffe · Große Transporter (10 Typen)',
    myfarm:      'Reis · Baumwolltuch (Ernte von Reis- und Ackerfeldern)',
    ranch:       'Fleisch · Eier · Seide · Pferde · Honig',
    greenhouse:  'Kulturen der vier Jahreszeiten (Reis · Baumwolle · Tabak · Tee · Kräuter · Ginseng · Obst)',
    power:       'Stromversorgung (Ladeneinnahmen +30%)',
    greenpower:  'Ökostrom',
    nuclear:     'Atomstrom in großem Maßstab',
    gaekju:      'Handelskredite · Wechsel · Finanzerträge',
    haegwan:     'Hafenzölle',
    centralbank: 'Anleihen · Geldausgabe · Finanzerträge',
    oncheon:     'Thermalbad · Tourismuseinnahmen',
    museum:      'Reliquienausstellung · Eintritt',
    stadium:     'Zuschauer · Eintritt',
    cruise:      'Luxuskreuzfahrt-Tourismus',
    theater:     'Regelmäßige Vorstellungen · Eintritt',
    broadcast:   'Rundfunk · Werbung',
    pungryu:     'Unterhaltung · Bewirtung',
    ssireum:     'Kampf- · Gyeokgu-Zuschauer',
    w_gyeongbok: 'Königliches Ansehen · Tourismus',
    w_tower:     'Aussichtspunkte · Tourismus'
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
          parts.push(`💰 <b>Erwarteter Gewinn</b>: etwa ${fmt(dR)} nyang am Tag (etwa ${fmt(dR*30)} nyang${lv>0?` · Investition Stufe${lv} eingerechnet`:''})`);
        } else if(lv > 0){
          parts.push(`📈 <b>Investitionsstufe</b>: Lv.${lv}`);
        }

        // 2. 생산·취급 상품
        const fac = (typeof FACTORIES!=='undefined') ? FACTORIES[id] : null;
        if(fac){
          parts.push(`📦 <b>Produkte</b>: ${fac.items.join(', ')} (je 1.000 Stück im Monat · Löhne ${fmt(fac.wage)} nyang)`);
        } else if(BLD_GOODS[id]){
          parts.push(`📦 <b>Erzeugt · Handelt</b>: ${BLD_GOODS[id]}`);
        }

        // 3. 고을 스탯 효과 & 파손 상태
        const fx = (typeof BUILD_FX!=='undefined') ? BUILD_FX[id] : null;
        if(fx && Object.keys(fx).length){
          const fxTxt = Object.entries(fx).map(([k,v])=>{
            const dv = (typeof DEV!=='undefined') ? DEV.find(d=>d[0]===k) : null;
            const nm = dv ? dv[1] : ({mind:'Stimmung',edu:'Bildung',biz:'Handel',san:'Hygiene',safe:'Sicherheit',wall:'Mauern',road:'Straßen',agri:'Landwirtschaft'}[k]||k);
            return `${nm}+${v}`;
          }).join(' ');
          parts.push(`📊 <b>Wirkung</b>: ${fxTxt}`);
        }
        if(c.damaged && c.damaged.includes(id)){
          parts.push(`<span style="color:#b3261e;font-weight:700">⚠️ Beschädigt (Reparatur im Amtsgebäude nötig)</span>`);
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
    safe:    {fill:'rgba(59,130,246,0.16)', stroke:'rgba(96,165,250,0.82)',  lbl:'Radius Sicherheit · Brandschutz'},
    san:     {fill:'rgba(34,197,94,0.16)',  stroke:'rgba(74,222,128,0.82)',  lbl:'Radius Medizin · Hygiene'},
    fun:     {fill:'rgba(20,184,166,0.16)', stroke:'rgba(45,212,191,0.82)',  lbl:'Radius Freizeit · Stimmung'},
    biz:     {fill:'rgba(245,158,11,0.16)', stroke:'rgba(251,191,36,0.85)',  lbl:'Synergie Handel · Strom'},
    edu:     {fill:'rgba(168,85,247,0.16)', stroke:'rgba(192,132,252,0.82)', lbl:'Radius Bildung · Kultur'},
    pollute: {fill:'rgba(239,68,68,0.18)',  stroke:'rgba(248,113,113,0.85)', lbl:'Radius Verschmutzung · Lärm'},
    wonder:  {fill:'rgba(250,204,21,0.18)', stroke:'rgba(253,224,71,0.92)',  lbl:'Segen des Wunders'}
  };

  const BLD_AURA = {
    // 치안·방재
    police:{r:5.5, kind:'safe', val:4, d:'Sicherheit +4 im Radius'},
    cctv:{r:7.5, kind:'safe', val:5, d:'Weite Überwachung · Sicherheit +5'},
    uigeumbu:{r:6.5, kind:'safe', val:5, d:'Aufsichtsradius · Sicherheit +5'},
    geumhwa:{r:5.5, kind:'safe', val:3, d:'Brandschutz · Sicherheit +3'},
    camp:{r:5.0, kind:'safe', val:3, d:'Streifenradius · Sicherheit +3'},
    tongjeyeong:{r:6.5, kind:'safe', val:4, d:'Küstenschutz · Sicherheit +4'},
    // 의료·위생 (청소서·친환경은 공해 중화)
    pharmacy:{r:4.5, kind:'san', val:3, d:'Hygiene +3 im Radius'},
    hwalinseo:{r:5.5, kind:'san', val:4, d:'Hilfsklinik · Hygiene +4'},
    hospital:{r:7.0, kind:'san', val:6, d:'Großes Medizingebiet · Hygiene +6'},
    pharma:{r:6.5, kind:'san', val:5, d:'Neue Medikamente · Hygiene +5'},
    clean:{r:6.5, kind:'san', val:5, clean:true, d:'Hygiene +5 · neutralisiert 50% der Verschmutzung im Radius'},
    // 오락·민심
    tavern:{r:4.0, kind:'fun', val:2, d:'Lebhafte Schenke · Freizeit +2'},
    snack:{r:4.5, kind:'fun', val:3, d:'Imbissmeile · Freizeit +3'},
    bakery:{r:4.5, kind:'fun', val:3, d:'Duft von Brot · Freizeit +3'},
    conv:{r:5.5, kind:'fun', val:4, d:'24-Stunden-Viertel · Freizeit +4'},
    cafe:{r:5.0, kind:'fun', val:4, d:'Erholungsviertel · Freizeit +4'},
    theater:{r:6.5, kind:'fun', val:6, d:'Kulturbühne · Freizeit +6'},
    zoo:{r:7.0, kind:'fun', val:6, d:'Familienausflug · Freizeit +6'},
    pungryu:{r:5.0, kind:'fun', val:4, d:'Pungryu-Viertel · Freizeit +4'},
    ssireum:{r:5.5, kind:'fun', val:5, d:'Spieltagsstimmung · Freizeit +5'},
    oncheon:{r:7.0, kind:'fun', val:7, d:'Thermalviertel · Freizeit +7'},
    museum:{r:7.0, kind:'fun', val:6, d:'Museumsviertel · Freizeit +6'},
    broadcast:{r:9.0, kind:'fun', val:8, d:'Sendegebiet · Freizeit +8'},
    stadium:{r:8.0, kind:'fun', val:8, d:'Großstadion · Freizeit +8'},
    cruise:{r:7.5, kind:'fun', val:7, d:'Meerestourismus · Freizeit +7'},
    // 상업·전력 시너지 (반경 내 가게/공장 수익 증폭)
    market:{r:5.5, kind:'biz', val:10, d:'Einkaufssynergie · Einnahmen +10% im Radius'},
    gaekju:{r:5.5, kind:'biz', val:8,  d:'Finanzsynergie · Einnahmen +8% im Radius'},
    haegwan:{r:6.0, kind:'biz', val:10, d:'Handelssynergie · Einnahmen +10% im Radius'},
    centralbank:{r:8.0, kind:'biz', val:15, d:'Zentralfinanz · Einnahmen +15% im Radius'},
    station:{r:7.0, kind:'biz', val:12, d:'Bahnhofsviertel · Einnahmen +12% im Radius'},
    subway:{r:8.5, kind:'biz', val:16, d:'Großbahnhof · Einnahmen +16% im Radius'},
    power:{r:7.5, kind:'biz', val:15, d:'Stromnetz · Einnahmen +15% im Radius'},
    greenpower:{r:8.5, kind:'biz', val:18, clean:true, d:'Ökostrom · Einnahmen +18% · neutralisiert Verschmutzung'},
    nuclear:{r:10.0, kind:'biz', val:25, pollute:3, d:'Hochleistungsstrom · Einnahmen +25% (leichte Verschmutzung)'},
    // 교육
    academy:{r:5.5, kind:'edu', val:4, d:'Gelehrtenviertel · Bildungszustimmung +4'},
    school:{r:6.5, kind:'edu', val:5, d:'Schulbezirk · Bildungszustimmung +5'},
    langsch:{r:5.5, kind:'edu', val:3, d:'Sprachschulbezirk · Bildungszustimmung +3'},
    gwansang:{r:6.5, kind:'edu', val:5, d:'Astronomieviertel · Bildungszustimmung +5'},
    seonggyun:{r:8.0, kind:'edu', val:7, d:'Hochschulviertel · Bildungszustimmung +7'},
    scilab:{r:8.5, kind:'edu', val:8, d:'Technologiepark · Bildungszustimmung +8'},
    // 공해·소음 (주거/민가 인접 시 주거·위생 만족도 감소)
    factory:{r:5.0, kind:'pollute', val:4, d:'Rauch · Lärm · Wohnen/Hygiene -4 im Radius'},
    clothworks:{r:4.5, kind:'pollute', val:3, d:'Fabriklärm · Wohnen/Hygiene -3 im Radius'},
    metalworks:{r:5.5, kind:'pollute', val:5, d:'Stahlwerksrauch · Wohnen/Hygiene -5 im Radius'},
    powderworks:{r:5.5, kind:'pollute', val:5, d:'Pulvergefahr · Wohnen/Hygiene -5 im Radius'},
    arsenal:{r:5.5, kind:'pollute', val:5, d:'Rüstungslärm · Wohnen/Hygiene -5 im Radius'},
    motorworks:{r:5.0, kind:'pollute', val:4, d:'Montagelärm · Wohnen/Hygiene -4 im Radius'},
    carworks:{r:5.5, kind:'pollute', val:5, d:'Großfabrikrauch · Wohnen/Hygiene -5 im Radius'},
    truckworks:{r:5.5, kind:'pollute', val:5, d:'Großfabrikrauch · Wohnen/Hygiene -5 im Radius'},
    airfield:{r:6.5, kind:'pollute', val:5, d:'Fluglärm · Wohnen -5 im Radius'},
    missile:{r:6.5, kind:'pollute', val:6, d:'Militärsperrgebiet · Wohnen -6 im Radius'},
    // 불가사의 (광역 황금 오라)
    w_palman:{r:14.0, kind:'wonder', val:10, d:'Ganze Stadt: Bildung · Stimmung +10'},
    w_tongje:{r:14.0, kind:'wonder', val:10, d:'Ganze Stadt: Sicherheit · Einnahmen +10%'},
    w_hwaseong:{r:14.0, kind:'wonder', val:12, d:'Ganze Stadt: Wohnen · Sicherheit +12'},
    w_gyeongbok:{r:14.0, kind:'wonder', val:15, d:'Ganze Stadt: Stimmung · Einnahmen +15%'},
    w_tower:{r:14.0, kind:'wonder', val:18, d:'Ganze Stadt: Freizeit · Einnahmen +18%'}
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
        const line = `🎯 <b>${meta.lbl}</b>: Radius ${au.r} Felder · ${cnt} Gebäude betroffen (${au.d})`;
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
          btn.textContent = showAllAuras ? '◎ Radien ausblenden' : '◎ Einflussradien';
          btn.onclick = ()=>{ showAllAuras = !showAllAuras; btn.textContent = showAllAuras ? '◎ Radien ausblenden' : '◎ Einflussradien'; btn.style.background = showAllAuras ? '#1d4ed8' : '#374151'; };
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
