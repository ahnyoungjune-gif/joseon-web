/* citypatch1130_tr.js — 1203 생성(cp_build.py): 도시경영 확장(건물 38·지형 기술 5·통합 건설창·민정·왕정 정책·영향력)
   규칙 원본 = 체험판 game_ko.js 끝의 같은 확장 / 웹 citypatch1130.js. 이 파일을 손으로 고치지 말고 원본+번역표(cp_tr.json)로 다시 만들 것.
   game_tr.js 바로 뒤(memo1123.js 앞)에 불러야 한다 — 한국어판과 같은 순서. */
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
    {id:'hwalinseo', n:'Hwalinseo Hayır Kliniği', spr:'pharmacy', inn:'pharmacy', cost:10000, days:18, fx:{san:6,mind:3}, req:'med_1_0', span:2.0, d:'Yoksul halkı ücretsiz tedavi eden bir yardım kliniği'},
    {id:'yeokcham', n:'Menzil · Ulak atları', spr:'market', inn:'market', cost:12000, days:20, fx:{road:6}, req:'adm_1_0', span:2.0, d:'Ulak atlarının ve koşucuların durmadan gelip gittiği bir kara yolu merkezi'},
    {id:'geumhwa', n:'İtfaiye (Geumhwa Dogam)', spr:'police', inn:'police', cost:15000, days:22, fx:{safe:5}, req:'n_fire', span:2.0, d:'Kasabadaki yangınları önleyen ve söndüren bir daire'},
    {id:'gaekju', n:'Tüccar hanı · Atölye', spr:'market', inn:'market', cost:15000, days:22, fx:{biz:8}, req:'biz_1_0', span:2.1, daily:c=>18+c.size*8+c.biz/8, d:'Seyyar satıcıların ve tüccarların para bulduğu bir finans merkezi'},
    {id:'pungryu', n:'Pungryu Salonu', spr:'tavern', inn:'tavern', cost:15000, days:20, fx:{mind:8}, req:'cul_1_0', span:2.1, daily:c=>20+c.size*8+c.mind/8, d:'Geomungo müziği ve sijo şiirleriyle yangbanların seçkin dinlenme yeri'},
    {id:'ssireum', n:'Dövüş · Gyeokgu Arenası', spr:'theater', inn:'theater', cost:18000, days:24, fx:{mind:10}, req:'cul_1_0', span:2.3, daily:c=>22+c.size*9+c.mind/8, d:'Yörenin güçlülerinin hünerlerini sınadığı ateşli bir arena'},
    {id:'yeongseon', n:'Yeongseonsa (Yapı Dairesi)', spr:'workshop', inn:'workshop', cost:20000, days:25, fx:{road:4,wall:4}, req:'eng_1_1', span:2.2, d:'Usta yapıcılar toplanır, kasabadaki inşaat süresini %15 kısaltır'},
    {id:'haegwan', n:'Gümrük', spr:'port', inn:'port', cost:22000, days:28, fx:{biz:10}, req:'sea_1_0', span:2.2, daily:c=>28+c.size*10+c.biz/6, d:'Gemilere ve mallara gümrük vergisi koyan bir ticaret kapısı'},
    {id:'waegwan', n:'Dış Ticaret Konağı', spr:'mansion', inn:'mansion', cost:25000, days:30, fx:{biz:6,mind:3}, req:'sea_1_0', span:2.3, d:'Komşu ülkelerin elçi ve tüccarlarının kalıp ticaret yaptığı diplomatik merkez'},
    {id:'brewery', n:'Geleneksel İçki İmalathanesi', spr:'workshop', inn:'workshop', cost:25000, days:26, fx:{biz:8}, req:'agri_1_1', span:2.2, daily:c=>30+c.size*10+c.biz/7, d:'Berrak su ve nuruk ile seçkin içkiler yapıp satar'},
    {id:'gwanyo', n:'Saray Fırını (Çömlek Atölyesi)', spr:'workshop', inn:'workshop', cost:30000, days:30, fx:{biz:8,mind:3}, req:'craft_1_0', span:2.2, daily:c=>36+c.size*12+c.biz/6, d:'Saray ve yurt dışı için beyaz porselen ve seladon pişiren usta fırın'},
    {id:'najeon', n:'Sedef Kakmalı Lake Atölyesi', spr:'workshop', inn:'workshop', cost:35000, days:32, fx:{biz:9,mind:3}, req:'craft_1_0', span:2.2, daily:c=>42+c.size*13+c.biz/6, d:'Sedef ve lakeyle seçkin el sanatları yapan lüks atölye'},
    {id:'hongsam', n:'Kırmızı Ginseng Tekeli', spr:'pharmacy', inn:'pharmacy', cost:40000, days:34, fx:{biz:10,san:3}, req:'med_1_1', span:2.2, daily:c=>50+c.size*15+c.biz/5, d:'Ginsengi buharda pişirip kurutarak ihraç için birinci sınıf kırmızı ginseng yapar'},
    {id:'gwansang', n:'Saray Rasathanesi (Gwansanggam)', spr:'academy', inn:'academy', cost:28000, days:32, fx:{edu:8,agri:4}, req:'edu_1_0', span:2.2, d:'Gökyüzünü ve mevsimleri gözleyip tarımı ve bilimi yönlendiren daire'},
    {id:'oncheon', n:'Kaplıca Sarayı', spr:'mansion', inn:'mansion', cost:35000, days:36, fx:{mind:12,san:5}, req:'med_1_0', span:2.5, daily:c=>45+c.size*14+c.mind/6, d:'Kralın ve konukların dinlendiği lüks kaplıca'},
    {id:'uigeumbu', n:'Saray Mahkemesi (Uigeumbu)', spr:'police', inn:'police', cost:35000, days:35, fx:{safe:15}, req:'adm_1_1', span:2.3, d:'Yolsuzluğu ve ihaneti sert cezalandıran en yüksek denetim kurumu'},
    {id:'seonggyun', n:'Seonggyungwan · Jiphyeonjeon', spr:'academy', inn:'academy', cost:45000, days:45, fx:{edu:18}, req:'printing', span:2.6, d:'Joseon\'un en iyi bilginlerinin araştırma ve eğitime öncülük ettiği salon'},
    {id:'tongjeyeong', n:'Donanma Komutanlığı', spr:'shipyard', inn:'shipyard', cost:50000, days:45, fx:{safe:10,wall:10}, req:'sea_1_0', span:2.6, d:'Üç eyaletin donanmasını yöneten deniz savunmasının kilit üssü'},

    // --- 근현대 확장 (후반) ---
    {id:'newspaper', n:'Gazete (The Independent)', spr:'school', inn:'school', cost:25000, days:26, fx:{mind:10,edu:5}, req:'printing', span:2.2, daily:c=>24+c.size*9+c.edu/6, d:'Her gün yeni haber basıp halkın gözünü kulağını açan bir basın'},
    {id:'apartment', n:'Modern Apartman Sitesi', spr:'mansion', inn:'mansion', cost:50000, days:45, fx:{mind:8,san:4}, req:'n_transit', span:2.6, d:'Yüzlerce hanenin yaşadığı ferah yüksek katlı site'},
    {id:'museum', n:'Ulusal Müze', spr:'academy', inn:'academy', cost:60000, days:48, fx:{mind:12,edu:6}, req:'cul_1_0', span:2.6, daily:c=>55+c.size*16+c.edu/5, d:'Eserleri ve sanatı sergileyip turist çeken bir salon'},
    {id:'broadcast', n:'Yayın Kuruluşu (Radyo · TV)', spr:'theater', inn:'theater', cost:70000, days:50, fx:{mind:18,edu:5}, req:'cm_radio', span:2.6, daily:c=>65+c.size*18+c.mind/5, d:'Haberi ve eğlenceyi ülke geneline yayan bir istasyon'},
    {id:'embassy', n:'Yabancı Büyükelçilik', spr:'mansion', inn:'mansion', cost:80000, days:50, fx:{biz:10,mind:6}, req:'steamship', span:2.5, d:'Büyük güçlerle diplomasi ve ticareti düzenleyen büyükelçilik'},
    {id:'stadium', n:'Spor Kompleksi', spr:'theater', inn:'theater', cost:80000, days:55, fx:{mind:15,safe:3}, req:'n_transit', span:2.8, daily:c=>75+c.size*20+c.mind/5, d:'On binlerce seyircinin coştuğu büyük spor ve kültür stadyumu'},
    {id:'subway', n:'Tramvay · Metro', spr:'station', inn:'station', cost:90000, days:65, fx:{road:15,biz:15}, req:'rl_elec', span:2.7, d:'Bütün şehri hızla bağlayan elektrikli raylı sistem ve metro ağı'},
    {id:'cruise', n:'Kruvaziyer Terminali', spr:'port', inn:'port', cost:100000, days:60, fx:{mind:15,biz:10}, req:'steamship', span:2.8, daily:c=>90+c.size*24+c.biz/4, d:'Lüks gemiler yanaşır, büyük turizm geliri getirir'},
    {id:'centralbank', n:'Merkez Bankası (Kore Bankası)', spr:'gwana', inn:'gwana', cost:100000, days:60, fx:{biz:15}, req:'n_stock', span:2.6, daily:c=>100+c.size*25+c.biz/3, d:'Para basan ve ülkenin finansını yöneten merkez bankası'},
    {id:'pharma', n:'İlaç Şirketi', spr:'hospital', inn:'hospital', cost:120000, days:65, fx:{san:15,biz:10}, req:'firstaid', span:2.7, daily:c=>110+c.size*26+c.san/4, d:'Modern ilaç ve aşıları seri üreten bir şirket'},
    {id:'greenpower', n:'Yeşil Santral', spr:'factory', inn:'factory', cost:120000, days:65, fx:{biz:12,san:6}, req:'n_grid', span:2.7, d:'Rüzgâr ve gelgitten temiz enerji üreten santral'},
    {id:'nuclear', n:'Nükleer Santral', spr:'factory', inn:'factory', cost:250000, days:90, fx:{biz:22}, req:'n_grid', span:2.9, d:'Muazzam enerji sağlar, şehir sanayisini patlatır'},
    {id:'scilab', n:'Bilim Laboratuvarı · Kuantum Bilgisayar', spr:'school', inn:'school', cost:250000, days:90, fx:{edu:25}, req:'n_micro', span:2.8, d:'Çok hızlı hesaplama ve ileri bilim yapan ulusal enstitü'},
    {id:'semicon', n:'Elektronik · Yarı İletken Fabrikası', spr:'factory', inn:'factory', cost:300000, days:95, fx:{biz:25}, req:'electric', span:2.9, daily:c=>220+c.size*45+c.biz/2, d:'İleri çip ve elektroniği seri ihraç eden kilit fabrika'},
    {id:'navalbase', n:'Deniz Üssü (Uçak gemisi · Nükleer denizaltı)', spr:'shipyard', inn:'shipyard', cost:400000, days:100, fx:{safe:18,wall:20}, req:'airforce', span:3.0, d:'Uçak gemisi ve denizaltı filolarının üslendiği en güçlü deniz üssü'},
    {id:'spacecenter', n:'Uzay Merkezi', spr:'school', inn:'school', cost:500000, days:120, fx:{edu:20,safe:15}, req:'n_sat', span:3.0, d:'Uydu ve roket fırlatan uzay üssü'},

    // --- 불가사의 (국가당 1개 건립 제한) ---
    {id:'w_palman', wonder:true, n:'★ Tripitaka Koreana Depoları', spr:'academy', inn:'academy', cost:300000, days:100, fx:{edu:20,mind:10}, req:'printing', span:2.8, d:'[Harika] Bir milletin bilgeliğini saklayan depolar (millet başına 1)'},
    {id:'w_tongje', wonder:true, n:'★ Hansando Kaplumbağa Gemisi Büyük Tersanesi', spr:'shipyard', inn:'shipyard', cost:400000, days:110, fx:{safe:15,wall:20,biz:10}, req:'sea_1_0', span:3.0, d:'[Harika] Denizlere hükmeden efsanevi kaplumbağa gemisi tersanesi (millet başına 1)'},
    {id:'w_hwaseong', wonder:true, n:'★ Hwaseong Kalesi', spr:'gwana', inn:'gwana', cost:500000, days:120, fx:{wall:50,biz:25}, req:'eng_1_1', span:3.0, d:'[Harika] Zapt edilemez kale ve planlı şehir — ülke genelinde inşaat süresi -%15 (millet başına 1)'},
    {id:'w_gyeongbok', wonder:true, n:'★ Gyeongbokgung Geunjeongjeon', spr:'gwana', inn:'gwana', cost:700000, days:140, fx:{mind:20,safe:15,edu:10}, req:'adm_1_1', span:3.2, daily:c=>250+c.size*50, d:'[Harika] Joseon\'un haşmetini gösteren taht salonu (millet başına 1)'},
    {id:'w_tower', wonder:true, n:'★ Namsan Kulesi · Gökdelenler', spr:'theater', inn:'theater', cost:1000000, days:150, fx:{biz:30,mind:15}, req:'n_sat', span:3.2, daily:c=>450+c.size*80+c.biz*2, d:'[Harika] Bulutları delen modern bir simge (millet başına 1)'}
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
                btn.textContent = 'Zaten inşa edildi';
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
          l: nb.wonder ? 'Harikayı gez (Şöhret +2)' : `${nb.n} — Teftiş et`,
          fn: async()=>{
            let msg = `${c.name} ${nb.n}: ${nb.d}`;
            if(nb.daily && typeof DAILY!=='undefined' && DAILY[id]){
              msg += `\nBeklenen günlük gelir: yaklaşık ${fmt(Math.round(DAILY[id](c)))} nyang`;
            }
            if(nb.wonder && typeof G!=='undefined' && G.p){
              G.p.fame = (G.p.fame||0) + 2;
              msg += `\nİhtişamı şöhretini artırdı (+2).`;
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
      const isBuildWin = typeof G!=='undefined' && G && G.p && G.cities && G.cities[G.p.city] && title===`${G.cities[G.p.city].name} — İnşa et`;
      const { costOff, daysOff } = getBuildDiscounts();
      if(isBuildWin && (costOff>0 || daysOff>0)){
        const badge = `<p class="sub" style="color:#1b6b3a"><b>İnşaat teknolojisi bonusu etkin</b>: inşaat maliyeti -${Math.round(costOff*100)}% · inşaat süresi -${Math.round(daysOff*100)}%</p>`;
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
            if(btn.disabled && btn.textContent==='İnşa et' && p.money>=disc && p.money<orig){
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
    {id:'tf_earth', n:'Kürekle Toprak İşi', lane:'eng', f:['eng'], t:1, sp:true, lv:0, cat:'prod', req:[],
     d:'Çağ 1 · Bayındırlık — kürek ve jige ile toprak taşıyıp arazi yüksekliğini değiştir. (Kare penceresinde Çayır↔Tepe↔Dağ · 1.600 nyang)'},
    {id:'tf_geojung', n:'Vinç ve Araba ile Toprak İşi', lane:'eng', f:['eng'], t:2, sp:true, lv:0, cat:'prod', req:['tf_earth','eng_2_2'],
     d:'Çağ 2 · Bayındırlık — vinç ve arabalarla toplu dolgu ve kazı yap. (Arazi değişimi 1.000 nyang\'a iner · orman temizliği dahil)'},
    {id:'tf_dynamite', n:'Patlatma · Buharlı Kazı', lane:'eng', f:['eng'], t:4, sp:true, lv:0, cat:'prod', req:['tf_geojung','steam'],
     d:'Çağ 4 · Bayındırlık — kayayı ve denizi patlayıcı ve buharlı kazıcılarla işle. (500 nyang · sığ deniz↔çayır dolgu/tarama açılır)'},
    {id:'tf_heavy', n:'Ağır İş Makineleri (dozer · ekskavatör)', lane:'eng', f:['eng'], t:6, sp:true, lv:0, cat:'prod', req:['tf_dynamite','eng_6_0'],
     d:'Çağ 6 · Bayındırlık — ağır makinelerle araziyi anında değiştir. (200 nyang · haritadaki \'Arazi Fırçası\' açılır)'},
    {id:'tf_nano', n:'Otomatik Arazi Biçimlendirme (drone · lazer)', lane:'eng', f:['eng'], t:8, sp:true, lv:0, cat:'prod', req:['tf_heavy','eng_8_1'],
     d:'Çağ 8 · Bayındırlık — insansız makineler ve lazer ölçümüyle geniş alanları dilediğin gibi biçimlendir. (60 nyang · geniş fırça + derin deniz düzenleme)'}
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
    if(techs.includes('tf_nano')) return {lv:5, cost:60, sea:true, deep:true, brush:true, radius:1, name:'Otomatik Arazi Biçimlendirme'};
    if(techs.includes('tf_heavy')) return {lv:4, cost:200, sea:true, deep:false, brush:true, radius:0, name:'Ağır Makine İşleri'};
    if(techs.includes('tf_dynamite')) return {lv:3, cost:500, sea:true, deep:false, brush:false, radius:0, name:'Patlatma · Buharlı Kazı'};
    if(techs.includes('tf_geojung')) return {lv:2, cost:1000, sea:false, deep:false, brush:false, radius:0, name:'Vinçle Toprak İşi'};
    if(techs.includes('tf_earth')) return {lv:1, cost:1600, sea:false, deep:false, brush:false, radius:0, name:'Kürekle Toprak İşi'};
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
      if(!silent && typeof toast==='function') toast('Deniz dolgusu/taraması için \'Patlatma · Buharlı Kazı\' araştırması gerekir.');
      return false;
    }
    if((cur===0 || nxt===0) && !tier.deep){
      if(!silent && typeof toast==='function') toast('Derin denizi düzenlemek için \'Otomatik Arazi Biçimlendirme\' araştırması gerekir.');
      return false;
    }
    if(G.p.money < tier.cost){
      if(!silent && typeof toast==='function') toast(`Para yetersiz (gereken: ${fmt(tier.cost)} nyang).`);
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
        box.innerHTML = `<h4 style="margin:0 0 6px">Arazi işleri (${tier.name} · ${fmt(tier.cost)} nyang)</h4>
          <div class="acts">
            <button class="act" id="tf-up"${upT===cur||G.p.money<tier.cost?' disabled':''}><span>⛰️ Araziyi yükselt</span><small>${TER[cur].n} → ${TER[upT].n}</small></button>
            <button class="act" id="tf-dn"${dnT===cur||G.p.money<tier.cost?' disabled':''}><span>⛏️ Araziyi alçalt</span><small>${TER[cur].n} → ${TER[dnT].n}</small></button>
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
        tfBar.innerHTML = `<span id="tf-b-lbl" style="font-weight:700;margin-right:4px">Arazi Fırçası</span>
          <button id="tf-b-up" style="padding:4px 9px;border-radius:6px;border:1px solid #777;background:#3a3226;color:#fff;cursor:pointer">⛰️ Yükselt</button>
          <button id="tf-b-dn" style="padding:4px 9px;border-radius:6px;border:1px solid #777;background:#3a3226;color:#fff;cursor:pointer">⛏️ Alçalt</button>
          <button id="tf-b-off" style="padding:4px 8px;border-radius:6px;border:1px solid #777;background:#222;color:#ccc;cursor:pointer">✖</button>`;
        document.body.appendChild(tfBar);
        tfBar.querySelector('#tf-b-up').onclick = ()=>{ UI.tfBrush = UI.tfBrush==='up'?null:'up'; updateBrushUI(); };
        tfBar.querySelector('#tf-b-dn').onclick = ()=>{ UI.tfBrush = UI.tfBrush==='down'?null:'down'; updateBrushUI(); };
        tfBar.querySelector('#tf-b-off').onclick = ()=>{ UI.tfBrush = null; updateBrushUI(); };
      }
      tfBar.style.display='flex';
      const lbl = tfBar.querySelector('#tf-b-lbl');
      if(lbl) lbl.textContent = `Arazi Fırçası (${fmt(tier.cost)} nyang${tier.radius?'·geniş':''})`;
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
    {k:'farmer',   n:'Çiftçiler · Balıkçılar',   w:0.36},
    {k:'worker',   n:'Zanaatkârlar · İşçiler', w:0.24},
    {k:'merchant', n:'Tüccarlar · Finansçılar', w:0.16},
    {k:'scholar',  n:'Konfüçyüsçü bilginler',   w:0.10},
    {k:'soldier',  n:'Askerler · Polis',   w:0.08},
    {k:'unemp',    n:'İşsizler · Yoksullar',   w:0.06}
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
    {role:'Grev kışkırtıcısı',   group:'worker',   loy:28, infl:4},
    {role:'Muhalif bilgin',   group:'scholar',  loy:32, infl:4},
    {role:'Güçlü tüccar reisi',   group:'merchant', loy:52, infl:5},
    {role:'Taşra ağası',     group:'farmer',   loy:45, infl:4},
    {role:'Milis yüzbaşısı',     group:'soldier',  loy:55, infl:3},
    {role:'Gecekondu reisi',   group:'unemp',    loy:25, infl:3},
    {role:'Tarikat lideri',   group:'unemp',    loy:18, infl:4},
    {role:'Fabrika sendika başkanı',   group:'worker',   loy:40, infl:5}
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

  const ST_LBL = {active:'Etkin', bribed:'Kazanıldı', jailed:'Hapiste', exiled:'Sürgün', dead:'Öldü'};
  const GRP_N = Object.fromEntries(GROUPS.map(g=>[g.k, g.n]));

  // 정치 공작 4종 실행 (포섭·하옥·추방·암살·석방)
  async function vipAction(c, v, act){
    const p = G.p;
    c.t5_mod = c.t5_mod || {};
    const bld = c.bld || [];

    if(act === 'bribe'){
      const cost = v.bribeCost;
      if(p.money < cost) return say(`Para yetersiz (gereken: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'bribed';
      v.loy = 90;
      c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) + 12, -35, 35);
      c.mind = cl((c.mind||50) + 4);
      if(typeof addHope==='function') addHope(2, `${c.name} ${v.name} — Kazan`);
      toast(`${v.name}(${v.role}) kazanıldı · ${GRP_N[v.group]} desteği arttı`);
    }
    else if(act === 'jail'){
      if(!bld.includes('prison') && !bld.includes('police')) return say('Hapsetmek için kasabada \'Karakol\' veya \'Hapishane\' gerekir.');
      const cost = 1000;
      if(p.money < cost) return say(`Para yetersiz (gereken: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'jailed';
      c.order = cl((c.order||50) + 4);
      c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) - 6, -35, 35);
      if(typeof addFear==='function') addFear(3, `${c.name} ${v.name} — Hapset`);
      toast(`${v.name} hapsedildi · kasaba düzeni +4, korku arttı`);
    }
    else if(act === 'release'){
      v.status = 'active';
      v.loy = cl(v.loy + 10);
      c.mind = cl((c.mind||50) + 2);
      toast(`${v.name} — Serbest bırak`);
    }
    else if(act === 'exile'){
      const hasIsl = p.techs && p.techs.includes('n_island');
      const cost = hasIsl ? 0 : 3000;
      if(p.money < cost) return say(`Para yetersiz (gereken: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'exiled';
      c.safe = cl((c.safe||50) + 3);
      if(hasIsl) c.order = cl((c.order||50) + 6);
      c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) - 8, -35, 35);
      if(typeof addFear==='function') addFear(4, `${c.name} ${v.name} ${hasIsl?'Issız adaya sürgün':'Sürgün'}`);
      toast(`${v.name} ${hasIsl?'Issız adaya sürgün':'Sınır dışı'} tamam`);
    }
    else if(act === 'kill'){
      if(!bld.includes('intel') && !bld.includes('uigeumbu')) return say('Suikast için \'İstihbarat Teşkilatı\' veya \'Saray Mahkemesi\' gerekir.');
      const cost = 8000;
      if(p.money < cost) return say(`Para yetersiz (gereken: ${fmt(cost)} nyang).`);
      p.money -= cost;
      v.status = 'dead';
      c.safe = cl((c.safe||50) + 5);
      c.order = cl((c.order||50) + 5);
      const leaked = Math.random() < 0.30;
      if(leaked){
        c.mind = cl((c.mind||50) - 10);
        c.t5_mod[v.group] = cl((c.t5_mod[v.group]||0) - 18, -35, 35);
        if(typeof addFear==='function') addFear(8, `${c.name} ${v.name} — Suikast sızdı`);
        await say(`Ajanın ${v.name}(${v.role}) ortadan kaldırdı ama haber sızdı! Kasaba moral -10, ${GRP_N[v.group]} öfkeli.`);
      } else {
        if(typeof addFear==='function') addFear(3, `${c.name} — Gizli temizlik`);
        toast(`${v.name} — Gizli temizlik başarılı (söylenti bastırıldı · Güvenlik +5)`);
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
      <p class="sub">Gerçek nüfus <b>${fmt(st.pop)}</b> · İş <b>${fmt(st.jobs)}</b> · İşsizlik <b>${Math.round(st.unempRate*100)}%</b> · Genel destek <b>${st.approval}%</b></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px;font-size:12px">
        <span>🍚 Yiyecek <b>${st.satFood}</b></span>
        <span>🏠 Konut <b>${st.satHouse}</b></span>
        <span>⚒️ İş <b>${st.satJob}</b></span>
        <span>🎭 Eğlence <b>${st.satFun}</b></span>
        <span>🛡️ Güvenlik <b>${st.satSafe}</b></span>
      </div>
      <h4 style="margin:6px 0 4px">Sınıflar (grup istatistiği)</h4>
      <table class="tbl">
        <tr><th>Sınıf</th><th>Kişi</th><th>Destek</th></tr>
        ${st.rows.map(r=>`<tr><td>${r.n}</td><td>${fmt(r.cnt)}</td><td><b>${r.sup}%</b></td></tr>`).join('')}
      </table>
      <h4 style="margin:10px 0 4px">İzlenen kişiler (siyasi operasyonlar)</h4>
      <table class="tbl">
        <tr><th>Kişi</th><th>Sınıf · Durum</th><th>Operasyon</th></tr>
        ${vips.map(v=>`<tr>
          <td><b>${v.name}</b><br><small>${v.role} · Nüfuz ${v.infl}</small></td>
          <td><small>${GRP_N[v.group]}<br>${ST_LBL[v.status]} (Sadakat ${v.loy})</small></td>
          <td>
            ${v.status==='active'?`<button data-v="${v.id}" data-a="bribe">Kazan (${fmt(v.bribeCost)})</button>`:''}
            ${v.status!=='jailed'?`<button data-v="${v.id}" data-a="jail"${canJail?'':' disabled'}>Hapset (1k)</button>`:`<button data-v="${v.id}" data-a="release">Serbest bırak</button>`}
            <button data-v="${v.id}" data-a="exile">${hasIsl?'Adaya sürgün (ücretsiz)':'Sürgün (3k)'}</button>
            <button data-v="${v.id}" data-a="kill"${canKill?'':' disabled'}>Suikast (8k)</button>
          </td>
        </tr>`).join('')}
      </table>
      <p class="sub" style="margin-top:6px"><small>※ Hapis: karakol veya hapishane gerekir / Suikast: istihbarat veya saray mahkemesi gerekir (%30 sızma riski) / Kazanılan her kişi ayda 300 nyang</small></p>
    `;

    openWin(`${c.name} — Sivil işler · nüfus · operasyonlar`, html, w=>{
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
        A.push({l:'Sivil işler · iş · izlenen kişiler',note:'kazan · hapset · sürgün et · ortadan kaldır', fn:()=>tropicoWin(c)});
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
            if(G.news) G.news.push(`${c.name}: işsizlik ${Math.round(st.unempRate*100)}% · destek ${st.approval}% — moral sarsılıyor.`);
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
  const GRP_N = {farmer:'Çiftçiler · Balıkçılar', worker:'Zanaatkârlar · İşçiler', merchant:'Tüccarlar · Finansçılar', scholar:'Konfüçyüsçü bilginler', soldier:'Askerler · Polis', unemp:'İşsizler · Yoksullar'};

  // 1. 왕정 체제 정책 16종 (시행/폐지 가능 · 계층별 호불호 + 국가 효과)
  const POLICIES = [
    {id:'p_daedong',  cat:'Vergi · Toprak', n:'Daedong ve Gyunyeok reformu',   upkeep:0,    pref:{farmer:14, unemp:10, merchant:4, scholar:-6},  fx:'Tarımı ve morali dengeler, çiftçi hoşnutsuzluğunu yatıştırır'},
    {id:'p_rent',     cat:'Vergi · Toprak', n:'Kira indirimi fermanı',      upkeep:400,  pref:{farmer:18, unemp:10, scholar:-12},              fx:'Gabo tarzı bir köylü ayaklanması riskini büyük ölçüde azaltır'},
    {id:'p_wartax',   cat:'Vergi · Toprak', n:'Savaş seferberliği · Ağır vergi',   upkeep:-3000,pref:{soldier:6, farmer:-15, worker:-12, merchant:-12, unemp:-15}, fx:'Hazine ayda +3.000 nyang (isyan riski fırlar)'},
    {id:'p_labor',    cat:'Sanayi · Emek', n:'Fabrikada 8 saatlik iş günü',  upkeep:500,  pref:{worker:18, unemp:8, merchant:-10},              fx:'Zanaatkâr ve fabrika genel grevlerini önler, moral +'},
    {id:'p_freebiz',  cat:'Sanayi · Emek', n:'Pazar tekellerini kaldır (serbest ticaret)', upkeep:-1500, pref:{merchant:18, worker:6, scholar:-8},        fx:'Ticaret vergisi ayda +1.500 nyang'},
    {id:'p_credit',   cat:'Sanayi · Emek', n:'Devlet tahvili · Düşük faizli kredi',     upkeep:300,  pref:{merchant:14, worker:8, farmer:4},               fx:'Ticareti ve imalatı canlandırır, moral biraz artar'},
    {id:'p_openport', cat:'Dış İlişkiler · Ticaret', n:'Liman açma ve deniz ticareti fermanı',   upkeep:-1200,pref:{merchant:16, worker:8, scholar:-10, farmer:-4}, fx:'Gümrük geliri ayda +1.200 nyang'},
    {id:'p_confuc',   cat:'İlim · Kültür', n:'Konfüçyüsçü akademileri teşvik',   upkeep:400,  pref:{scholar:18, farmer:-4, merchant:-4},            fx:'Bilgin desteği en üst düzeye, eğitim +'},
    {id:'p_silhak',   cat:'İlim · Kültür', n:'Silhak ve yeni ilim fermanı', upkeep:600,  pref:{scholar:10, worker:8, merchant:8},              fx:'Tüm sınıflardan dengeli destek, araştırma ruhu yükselir'},
    {id:'p_press',    cat:'İlim · Kültür', n:'Basın ve dilekçe özgürlüğü',   upkeep:200,  pref:{scholar:14, merchant:10, worker:10, soldier:-6},fx:'Umut ve şöhret artar, moral toparlanır'},
    {id:'p_milit',    cat:'Askerî · Güvenlik', n:'Silahlanma · Subaylara ayrıcalık',upkeep:1000, pref:{soldier:18, farmer:-8, unemp:-6},               fx:'İsyanları önler, güvenliği ve disiplini güçlendirir'},
    {id:'p_militia',  cat:'Askerî · Güvenlik', n:'Milis · Yurt muhafızı',    upkeep:300,  pref:{soldier:10, farmer:8, scholar:6},               fx:'Güvenlik ve savunmayı dengeli güçlendirir'},
    {id:'p_curfew',   cat:'Askerî · Güvenlik', n:'Sıkı kimlik levhası · Gece sokağa çıkma yasağı',upkeep:200,  pref:{soldier:10, scholar:6, worker:-10, merchant:-8, unemp:-8}, fx:'Düzen ve güvenlik çok artar'},
    {id:'p_relief',   cat:'Refah · Toplum', n:'Ücretsiz kıtlık yardımı yasası', upkeep:1200, pref:{unemp:20, farmer:10, merchant:-6},              fx:'Açlık ve yoksul isyanlarını önler, umut +'},
    {id:'p_frugal',   cat:'Refah · Toplum', n:'İsraf yasağı · Tutumluluk fermanı',   upkeep:0,    pref:{farmer:8, scholar:10, unemp:6, merchant:-14},   fx:'Düzen artar, yolsuzluk frenlenir'},
    {id:'p_equal',    cat:'Refah · Toplum', n:'Eşitlik · Sınıf sistemini kaldır', upkeep:800, pref:{farmer:15, worker:15, unemp:18, scholar:-20},  fx:'Umut ve şöhret fırlar (bilginler sert tepki gösterir)'}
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
      <p class="sub">Kraliyet fermanıyla yürürlükteki politikalar: <b>${act.length}</b> · Aylık mali etki: <b>${netUpkeep<=0?'+'+fmt(-netUpkeep):'-'+fmt(netUpkeep)} nyang</b></p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 10px;font-size:12px">
        ${Object.entries(pmod).map(([g,v])=>`<span>${GRP_N[g]} <b style="color:${v>=0?'#1b6b3a':'#b3261e'}">${v>=0?'+':''}${v}</b></span>`).join('')}
      </div>
      <table class="tbl">
        <tr><th>Politika</th><th>Sınıf tercihi · Etki</th><th>Uygula</th></tr>
        ${POLICIES.map(pol=>{
          const on = act.includes(pol.id);
          return `<tr>
            <td><b>${pol.n}</b><br><small>${pol.cat} · ${pol.upkeep===0?'Ücretsiz':pol.upkeep>0?`Aylık -${fmt(pol.upkeep)} nyang`:`Aylık +${fmt(-pol.upkeep)} nyang`}</small></td>
            <td><small>${prefStr(pol.pref)}<br>${(window.Policy1209 && window.Policy1209.fx(pol.id)) || pol.fx}</small></td>
            <td><button data-pol="${pol.id}" style="${on?'background:#1b6b3a;color:#fff':''}">${on?'Yürürlükte (kaldır)':'Uygula'}</button></td>
          </tr>`;
        }).join('')}
      </table>
    `;

    openWin('Saray politikaları (kraliyet fermanları)', html, w=>{
      w.querySelectorAll('button[data-pol]').forEach(btn=>{
        btn.onclick = ()=>{
          const pid = btn.dataset.pol;
          const idx = act.indexOf(pid);
          const pol = POLICIES.find(x=>x.id===pid);
          if(idx >= 0){
            act.splice(idx, 1);
            if(typeof toast==='function') toast(`「${pol.n}」 kaldırıldı.`);
          } else {
            act.push(pid);
            if(pol.id==='p_equal' && typeof addHope==='function') addHope(6, 'Sınıf sistemini kaldır');
            if(pol.id==='p_press' && typeof addHope==='function') addHope(3, 'Basın özgürlüğü');
            if(pol.id==='p_curfew' && typeof addFear==='function') addFear(3, 'Gece yasağı');
            if(typeof toast==='function') toast(`「${pol.n}」 ilan edildi.`);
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
    jangseung: {n:'Jangseung (köy bekçi direkleri)', fx:'Sağlık +3, Güvenlik +3, Umut +3'},
    songdeok:  {n:'Songdeokbi (erdem steli)',              fx:'Moral +5, Şöhret +15, Umut +5'},
    statue:    {n:'Beyin Bronz Heykeli',                 fx:'Moral +8, Ticaret +5, Şöhret +30, Umut +8'}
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
      const title = isGabo ? `Gabo ${c.name} — Donghak köylü ayaklanması!` : `${c.name} — Köylü ayaklanması!`;
      const html = `<p>${c.name}: köylüler bambu mızraklarla valiliğin önüne yığıldı! ${isGabo?'Gabo yılında Donghak ruhu sekiz eyalete yayılıyor.':'Vergiye ve kiraya duyulan öfke patladı.'}</p>
        <div class="acts">
          <button class="act" id="ev-1"><span>Reform taleplerini kabul et (3.000 nyang · kira indirimi)</span><small>Çiftçi desteği +18, Moral +8, Umut +4</small></button>
          <button class="act" id="ev-2"><span>Asker gönderip ez</span><small>Düzen +8, Güvenlik +6 / ama Moral -10, Korku +6</small></button>
          <button class="act" id="ev-3"><span>Bekle ve gör (hiçbir şey yapma)</span><small>Tarım -8, Ticaret -6, Moral -8</small></button>
        </div>`;
      openWin(title, html, w=>{
        w.querySelector('#ev-1').onclick = ()=>{
          p.money = Math.max(0, p.money - 3000);
          c.t5_mod = c.t5_mod||{}; c.t5_mod.farmer = cl((c.t5_mod.farmer||0)+18, -35, 35);
          c.mind = cl((c.mind||50)+8);
          if(typeof addHope==='function') addHope(4, `${c.name} — Reform`);
          toast(`${c.name} Köylüler reformu sevinçle karşılayıp dağıldı.`);
          closeWin();
        };
        w.querySelector('#ev-2').onclick = ()=>{
          c.order = cl((c.order||50)+8); c.safe = cl((c.safe||50)+6); c.mind = cl((c.mind||50)-10);
          if(typeof addFear==='function') addFear(6, `${c.name} — Ayaklanma bastırıldı`);
          toast(`${c.name} Ayaklanma zorla bastırıldı.`);
          closeWin();
        };
        w.querySelector('#ev-3').onclick = ()=>{
          c.agri = cl((c.agri||50)-8); c.biz = cl((c.biz||50)-6); c.mind = cl((c.mind||50)-8);
          toast(`${c.name} Kasaba isyandan ağır zarar gördü.`);
          closeWin();
        };
      });
    } else if(type === 'strike'){
      const html = `<p>${c.name}: zanaatkârlar ve fabrika işçileri genel greve çıktı!</p>
        <div class="acts">
          <button class="act" id="ev-1"><span>Ücretleri artır · anlaş (2.500 nyang)</span><small>İşçi desteği +16, Moral +5, Umut +3</small></button>
          <button class="act" id="ev-2"><span>Polis gönderip dağıt</span><small>Düzen +6 / İşçi desteği -10, Korku +4</small></button>
        </div>`;
      openWin(`${c.name} — Zanaatkâr ve fabrika genel grevi`, html, w=>{
        w.querySelector('#ev-1').onclick = ()=>{
          p.money = Math.max(0, p.money - 2500);
          c.t5_mod = c.t5_mod||{}; c.t5_mod.worker = cl((c.t5_mod.worker||0)+16, -35, 35);
          c.mind = cl((c.mind||50)+5);
          if(typeof addHope==='function') addHope(3, `${c.name} — Grev uzlaşması`);
          toast(`${c.name} İşçiler işbaşı yaptı.`);
          closeWin();
        };
        w.querySelector('#ev-2').onclick = ()=>{
          c.order = cl((c.order||50)+6);
          c.t5_mod = c.t5_mod||{}; c.t5_mod.worker = cl((c.t5_mod.worker||0)-10, -35, 35);
          if(typeof addFear==='function') addFear(4, `${c.name} — Grev bastırıldı`);
          toast(`${c.name} Grev zorla dağıtıldı.`);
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
        if(typeof addHope==='function') addHope(3, `${c.name} — Jangseung dikildi`);
        if(G.news) G.news.push(`!${c.name} Esenlik dileyen halk köy girişine 'Jangseung' dikti! (Sağlık+3, Güvenlik+3)`);
      } else if((avg >= 82 || ga.scholar >= 85) && !c.monuments.includes('songdeok')){
        c.monuments.push('songdeok');
        c.mind = cl((c.mind||50)+5); G.p.fame = (G.p.fame||0) + 15;
        if(typeof addHope==='function') addHope(5, `${c.name} — Erdem steli dikildi`);
        if(G.news) G.news.push(`!${c.name} İyi yönetimi onurlandıran halk bir 'Songdeokbi' steli dikti! (Moral+5, Şöhret+15)`);
      } else if((avg >= 88 || ga.merchant >= 88) && !c.monuments.includes('statue')){
        c.monuments.push('statue');
        c.mind = cl((c.mind||50)+8); c.biz = cl((c.biz||50)+5); G.p.fame = (G.p.fame||0) + 30;
        if(typeof addHope==='function') addHope(8, `${c.name} — Bronz heykel dikildi`);
        if(G.news) G.news.push(`!${c.name} Meydana büyük işleri onurlandıran bir 'Bronz Heykel' dikildi! (Moral+8, Ticaret+5, Şöhret+30)`);
      } else if(avg >= 76 && Math.random() < 0.25){
        const gift = 2000 + (c.size||2)*800;
        G.p.money += gift;
        if(G.news) G.news.push(`${c.name} Barış dönemine sevinen halk bağış olarak ${fmt(gift)} nyang sundu.`);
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
        if(G.news) G.news.push(`!${c.name} Hoşnutsuz tüccarlar protesto için tezgâhlarını kapattı! (Ticaret -4)`);
      } else if(ga.scholar < 30 && Math.random() < 0.35){
        G.p.fame = Math.max(0, (G.p.fame||0)-5);
        if(G.news) G.news.push(`!${c.name} Bilginler sarayı kınayan on bin imzalı dilekçe sundu! (Şöhret -5)`);
      } else if(ga.soldier < 30 && Math.random() < 0.35){
        c.safe = cl((c.safe||50)-5);
        if(G.news) G.news.push(`!${c.name} Muameleden hoşnutsuz askerler isyan belirtileri gösteriyor! (Güvenlik -5)`);
      }
    }
  }

  // 관아 메뉴에 정책 / 기념물 확인 연결
  if(typeof bActions==='function'){
    const _baPol = bActions;
    bActions = function(id, c){
      const A = _baPol(id, c);
      if(c && c.owner==='player' && id==='gwana'){
        A.push({l:`Politika uygula / kaldır`,note:`yürürlükte: ${activePolicies().length}`, fn:()=>policyWin(c)});
        if(c.monuments && c.monuments.length){
          A.push({l:`Kasabanın erdem anıtlarını gör`,note:`${c.monuments.map(m=>MONUMENTS[m].n.split('(')[0]).join('·')}`, fn:()=>say(`${c.name} — anıtlar:\n`+c.monuments.map(m=>`• ${MONUMENTS[m].n} — ${MONUMENTS[m].fx}`).join('\n'))});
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
    {k:'all',   n:'Tümü'},
    {k:'adm',   n:'Yönetim · Güvenlik'},
    {k:'biz',   n:'Ticaret · Kültür'},
    {k:'edu',   n:'Eğitim · Sağlık'},
    {k:'infra', n:'Altyapı · Ulaşım'},
    {k:'mil',   n:'Askerî'},
    {k:'prod',  n:'Üretim · Fabrikalar'},
    {k:'wond',  n:'Harikalar'}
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
      const nm = dv ? dv[1] : ({mind:'Moral',edu:'Eğitim',biz:'Ticaret',san:'Sağlık',safe:'Güvenlik',wall:'Surlar',road:'Yollar',agri:'Tarım'}[k]||k);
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
        <h4 style="margin:0 0 6px;color:#2c5e3b">🏗️ İnşa et (${avail.length})</h4>
        <div style="max-height:360px;overflow-y:auto">
          <table class="tbl">
            <tr><th>Bina</th><th>Maliyet · Süre</th><th>Etki</th><th></th></tr>
            ${avail.map(b=>{
              const cost = calcDiscCost(b);
              const days = typeof buildDays==='function' ? buildDays(b, c) : 20;
              const inCons = consSet.has(b);
              const wDone = builtWonders.has(b);
              const dis = inCons || wDone || p.money < cost;
              const btnTxt = wDone ? 'İnşa edildi' : inCons ? 'İnşaat sürüyor' : 'İnşa et';
              return `<tr>
                <td><b>${BUILD[b].n}</b></td>
                <td><small>${fmt(cost)} nyang<br>${days} gün</small></td>
                <td><small>${fxLabel(b) || (BUILD[b].d||'').slice(0,18)}</small></td>
                <td><button data-do-build="${b}"${dis?' disabled':''}>${btnTxt}</button></td>
              </tr>`;
            }).join('') || '<tr><td colspan="4"><small>Bu kategoride şu an inşa edilebilecek bir şey yok.</small></td></tr>'}
          </table>
          ${locked.length ? `<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12px;color:#8a7a60">Araştırma gerektiren binalar (${locked.length})</summary>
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
        <h4 style="margin:0 0 6px;color:#9b2c2c">💥 Yık · Onar · Yatırım (${ownedBlds.length}${c.damaged.length?` · hasarlı ${c.damaged.length}`:''})</h4>
        <div style="max-height:360px;overflow-y:auto">
          <table class="tbl">
            <tr><th>Sahip olunan bina</th><th>Yönet</th></tr>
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
                  ${isDmg?`<span style="color:#b3261e;font-weight:700"> [Hasarlı]</span>`:''}
                  <br><small>${fxLabel(b) || (BUILD[b].d||'').slice(0,20)}</small>
                </td>
                <td style="white-space:nowrap">
                  ${isDmg ? `<button data-rep="${b}" style="background:#b3261e;color:#fff"${p.money<repCost?' disabled':''}>Onar (${fmt(repCost)})</button>` : ''}
                  ${canInv ? `<button data-inv="${b}"${p.money<iCost?' disabled':''}>Yatırım (${fmt(iCost)})</button>` : ''}
                  ${canDemo ? `<button data-del="${b}" style="color:#b3261e">${isCivil?'Zorla yık':'Yık'}${refund?`(+${fmt(refund)})`:''}</button>` : '<small>Korunuyor</small>'}
                </td>
              </tr>`;
            }).join('') || '<tr><td colspan="2"><small>Bu kategoride binan yok.</small></td></tr>'}
          </table>
        </div>
      </div>`;

    const header = `<p class="sub" style="margin-bottom:6px">Para <b>${fmt(p.money)} nyang</b> · ${buildOnly ? 'Valilik kategorisine göre inşaat' : 'İnşaat, yıkım, onarım ve yatırımı tek ekranda kategoriye göre yönet.'}</p>`;
    const layout = `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start">${buildPanel}${managePanel}</div>`;

    openWin(`${c.name} ${buildOnly?'İnşa et':'İnşa et · Yık'}`, header + catBar + layout, w=>{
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
            if(typeof toast==='function') toast(`${BUILD[id].n} — Anında tamamlandı!`);
          } else if(typeof consList==='function'){
            consList(c).push({b:id, done:G.p.days+days, fx:BUILD_FX[id]||{}, left:days, total:days});   /* 1203: 기본 consTick 형식(done·fx) — 전엔 다음 날 완공·효과 없음 */
            if(typeof toast==='function') toast(`${BUILD[id].n} — İnşaat başladı! (${days} gün)`);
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
          if(typeof toast==='function') toast(`${BUILD[id].n} — Yatırım yapıldı (Sv.${lv+1})`);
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
          if(typeof toast==='function') toast(`${BUILD[id].n} — Onarıldı!`);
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
            if(typeof addFear==='function') addFear(4, `${c.name} ${BUILD[id].n} — Zorla yıkım`);
            if(typeof toast==='function') toast(`${BUILD[id].n} zorla yıkıldı (Moral -6, Korku +4)`);
          } else {
            if(typeof toast==='function') toast(`${BUILD[id].n} yıkıldı${refund?` (+${fmt(refund)} nyang iade)`:''}`);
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
          <button id="tb-unified" style="padding:5px 12px;border-radius:6px;border:1px solid #5a8a68;background:#2c5e3b;color:#fff;font-weight:700;cursor:pointer">🏗️ İnşa et · 💥 Yık${dmgN?` · hasarlı ${dmgN}`:''}</button>
        `;
        townBar.querySelector('#tb-unified').onclick = ()=>{ const cur=G.cities[G.p.city]; if(cur&&cur.owner==='player') cityManageWin(cur, null, false); };
      } else {
        townBar.innerHTML = `
          <button id="tb-lock-b" style="padding:5px 11px;border-radius:6px;border:1px solid #555;background:#2f2f2f;color:#999;font-weight:700;cursor:not-allowed">🔒 İnşa et kilitli</button>
          <button id="tb-lock-d" style="padding:5px 11px;border-radius:6px;border:1px solid #555;background:#2f2f2f;color:#999;font-weight:700;cursor:not-allowed">🔒 Yık kilitli</button>
        `;
        const lockMsg = ()=>{ if(typeof toast==='function') toast('Kasaba ekranında inşa etmek veya yıkmak için kasabanın senin tımarın olması gerekir.'); };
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
              if(G.news) G.news.push(`!${c.name}: «${BUILD[pick]?BUILD[pick].n:pick}» isyan veya yangınla hasar gördü (valilikte onarım gerekir).`);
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
    market:      'Sekiz eyaletin özel ürünleri ve ticaret malları',
    cloth:       'Giysi · İpek · Takı',
    pharmacy:    'Şifalı kaynatmalar · Bitkisel ilaçlar · İlk yardım',
    hwalinseo:   'Ücretsiz yardım ilacı ve tedavi',
    hospital:    'Modern tıp · Cerrahi',
    pharma:      'Yeni ilaçlar · Aşılar · Antibiyotikler',
    workshop:    'İcatlar · Silahlar · Zırhlar · Tarım aletleri',
    factory:     'Buharla üretilen mamuller',
    snack:       'Tteokbokki · Gimbap · Atıştırmalık',
    bakery:      'Kırmızı fasulyeli çörek · Fırın ürünleri',
    conv:        'Hazır yemek · Pirinç topları · Günlük ihtiyaç',
    cafe:        'Kavrulmuş kahve · İkramlık',
    brewery:     'Geleneksel içki · Makgeolli · Soju',
    gwanyo:      'Saray beyaz porseleni · Seladon',
    najeon:      'Sedef kakmalı lake · Seçkin el sanatı',
    hongsam:     'İhracat için işlenmiş kırmızı ginseng',
    semicon:     'İleri çip · Elektronik',
    foodhub:     'Seri işlenmiş gıda · Tarım ürünleri',
    shipyard:    'Hyeopseon · Panokseon · Kaplumbağa gemileri · Büyük nakliye gemileri (10 tür)',
    myfarm:      'Pirinç · Pamuklu bez (çeltik ve tarla hasadı)',
    ranch:       'Et · Yumurta · İpek · At · Bal',
    greenhouse:  'Dört mevsim ürünleri (pirinç · pamuk · tütün · çay · şifalı ot · ginseng · meyve)',
    power:       'Elektrik (dükkân geliri +%30)',
    greenpower:  'Yeşil elektrik',
    nuclear:     'Büyük ölçekli nükleer elektrik',
    gaekju:      'Ticari kredi · Senet · Finans geliri',
    haegwan:     'Liman gümrük geliri',
    centralbank: 'Tahvil · Para basımı · Finans geliri',
    oncheon:     'Kaplıca · Turizm geliri',
    museum:      'Eser sergisi · Bilet geliri',
    stadium:     'Seyirci · Bilet geliri',
    cruise:      'Lüks kruvaziyer turizmi',
    theater:     'Düzenli gösteri · Bilet geliri',
    broadcast:   'Yayın · Reklam geliri',
    pungryu:     'Eğlence · Ağırlama geliri',
    ssireum:     'Dövüş · Gyeokgu seyirci geliri',
    w_gyeongbok: 'Kraliyet itibarı · Turizm',
    w_tower:     'Seyir noktası · Turizm'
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
          parts.push(`💰 <b>Beklenen kâr</b>: günde yaklaşık ${fmt(dR)} nyang (ayda yaklaşık ${fmt(dR*30)} nyang${lv>0?` · Yatırım Sv.${lv} dahil`:''})`);
        } else if(lv > 0){
          parts.push(`📈 <b>Yatırım düzeyi</b>: Lv.${lv}`);
        }

        // 2. 생산·취급 상품
        const fac = (typeof FACTORIES!=='undefined') ? FACTORIES[id] : null;
        if(fac){
          parts.push(`📦 <b>Ürünler</b>: ${fac.items.join(', ')} (ayda 1.000 adet başına · ücret ${fmt(fac.wage)} nyang)`);
        } else if(BLD_GOODS[id]){
          parts.push(`📦 <b>Üretir · İşler</b>: ${BLD_GOODS[id]}`);
        }

        // 3. 고을 스탯 효과 & 파손 상태
        const fx = (typeof BUILD_FX!=='undefined') ? BUILD_FX[id] : null;
        if(fx && Object.keys(fx).length){
          const fxTxt = Object.entries(fx).map(([k,v])=>{
            const dv = (typeof DEV!=='undefined') ? DEV.find(d=>d[0]===k) : null;
            const nm = dv ? dv[1] : ({mind:'Moral',edu:'Eğitim',biz:'Ticaret',san:'Sağlık',safe:'Güvenlik',wall:'Surlar',road:'Yollar',agri:'Tarım'}[k]||k);
            return `${nm}+${v}`;
          }).join(' ');
          parts.push(`📊 <b>Etki</b>: ${fxTxt}`);
        }
        if(c.damaged && c.damaged.includes(id)){
          parts.push(`<span style="color:#b3261e;font-weight:700">⚠️ Hasarlı (valilikte onarım gerekir)</span>`);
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
    safe:    {fill:'rgba(59,130,246,0.16)', stroke:'rgba(96,165,250,0.82)',  lbl:'Güvenlik · yangın menzili'},
    san:     {fill:'rgba(34,197,94,0.16)',  stroke:'rgba(74,222,128,0.82)',  lbl:'Sağlık · hijyen menzili'},
    fun:     {fill:'rgba(20,184,166,0.16)', stroke:'rgba(45,212,191,0.82)',  lbl:'Eğlence · moral menzili'},
    biz:     {fill:'rgba(245,158,11,0.16)', stroke:'rgba(251,191,36,0.85)',  lbl:'Ticaret · enerji sinerjisi'},
    edu:     {fill:'rgba(168,85,247,0.16)', stroke:'rgba(192,132,252,0.82)', lbl:'Eğitim · kültür menzili'},
    pollute: {fill:'rgba(239,68,68,0.18)',  stroke:'rgba(248,113,113,0.85)', lbl:'Kirlilik · gürültü yarıçapı'},
    wonder:  {fill:'rgba(250,204,21,0.18)', stroke:'rgba(253,224,71,0.92)',  lbl:'Harikanın geniş lütfu'}
  };

  const BLD_AURA = {
    // 치안·방재
    police:{r:5.5, kind:'safe', val:4, d:'Yarıçap içinde güvenlik +4'},
    cctv:{r:7.5, kind:'safe', val:5, d:'Geniş gözetim · Güvenlik +5'},
    uigeumbu:{r:6.5, kind:'safe', val:5, d:'Denetim yarıçapı · Güvenlik +5'},
    geumhwa:{r:5.5, kind:'safe', val:3, d:'Yangın önleme · Güvenlik +3'},
    camp:{r:5.0, kind:'safe', val:3, d:'Devriye yarıçapı · Güvenlik +3'},
    tongjeyeong:{r:6.5, kind:'safe', val:4, d:'Kıyı savunması · Güvenlik +4'},
    // 의료·위생 (청소서·친환경은 공해 중화)
    pharmacy:{r:4.5, kind:'san', val:3, d:'Yarıçap içinde sağlık +3'},
    hwalinseo:{r:5.5, kind:'san', val:4, d:'Yardım kliniği · Sağlık +4'},
    hospital:{r:7.0, kind:'san', val:6, d:'Büyük sağlık bölgesi · Sağlık +6'},
    pharma:{r:6.5, kind:'san', val:5, d:'Yeni ilaçlar · Sağlık +5'},
    clean:{r:6.5, kind:'san', val:5, clean:true, d:'Sağlık +5 · yarıçaptaki kirliliğin %50\'sini giderir'},
    // 오락·민심
    tavern:{r:4.0, kind:'fun', val:2, d:'Canlı meyhane · Eğlence +2'},
    snack:{r:4.5, kind:'fun', val:3, d:'Yemek sokağı · Eğlence +3'},
    bakery:{r:4.5, kind:'fun', val:3, d:'Ekmek kokusu · Eğlence +3'},
    conv:{r:5.5, kind:'fun', val:4, d:'24 saat bölgesi · Eğlence +4'},
    cafe:{r:5.0, kind:'fun', val:4, d:'Dinlenme bölgesi · Eğlence +4'},
    theater:{r:6.5, kind:'fun', val:6, d:'Gösteri bölgesi · Eğlence +6'},
    zoo:{r:7.0, kind:'fun', val:6, d:'Aile gezisi · Eğlence +6'},
    pungryu:{r:5.0, kind:'fun', val:4, d:'Pungryu bölgesi · Eğlence +4'},
    ssireum:{r:5.5, kind:'fun', val:5, d:'Maç heyecanı · Eğlence +5'},
    oncheon:{r:7.0, kind:'fun', val:7, d:'Kaplıca bölgesi · Eğlence +7'},
    museum:{r:7.0, kind:'fun', val:6, d:'Müze kültür bölgesi · Eğlence +6'},
    broadcast:{r:9.0, kind:'fun', val:8, d:'Yayın bölgesi · Eğlence +8'},
    stadium:{r:8.0, kind:'fun', val:8, d:'Büyük stadyum · Eğlence +8'},
    cruise:{r:7.5, kind:'fun', val:7, d:'Deniz turizmi · Eğlence +7'},
    // 상업·전력 시너지 (반경 내 가게/공장 수익 증폭)
    market:{r:5.5, kind:'biz', val:10, d:'Çarşı sinerjisi · yarıçapta gelir +%10'},
    gaekju:{r:5.5, kind:'biz', val:8,  d:'Finans sinerjisi · yarıçapta gelir +%8'},
    haegwan:{r:6.0, kind:'biz', val:10, d:'Ticaret sinerjisi · yarıçapta gelir +%10'},
    centralbank:{r:8.0, kind:'biz', val:15, d:'Merkezî finans · yarıçapta gelir +%15'},
    station:{r:7.0, kind:'biz', val:12, d:'İstasyon bölgesi · yarıçapta gelir +%12'},
    subway:{r:8.5, kind:'biz', val:16, d:'Büyük istasyon · yarıçapta gelir +%16'},
    power:{r:7.5, kind:'biz', val:15, d:'Elektrik şebekesi · yarıçapta gelir +%15'},
    greenpower:{r:8.5, kind:'biz', val:18, clean:true, d:'Yeşil enerji · gelir +%18 · kirliliği giderir'},
    nuclear:{r:10.0, kind:'biz', val:25, pollute:3, d:'Yüksek kapasite · gelir +%25 (hafif kirlilik)'},
    // 교육
    academy:{r:5.5, kind:'edu', val:4, d:'İlim bölgesi · eğitim desteği +4'},
    school:{r:6.5, kind:'edu', val:5, d:'Okul bölgesi · eğitim desteği +5'},
    langsch:{r:5.5, kind:'edu', val:3, d:'Dil okulu bölgesi · eğitim desteği +3'},
    gwansang:{r:6.5, kind:'edu', val:5, d:'Astronomi bölgesi · eğitim desteği +5'},
    seonggyun:{r:8.0, kind:'edu', val:7, d:'Üniversite bölgesi · eğitim desteği +7'},
    scilab:{r:8.5, kind:'edu', val:8, d:'Teknoloji parkı · eğitim desteği +8'},
    // 공해·소음 (주거/민가 인접 시 주거·위생 만족도 감소)
    factory:{r:5.0, kind:'pollute', val:4, d:'Duman · Gürültü · yarıçapta konut/sağlık -4'},
    clothworks:{r:4.5, kind:'pollute', val:3, d:'Fabrika gürültüsü · yarıçapta konut/sağlık -3'},
    metalworks:{r:5.5, kind:'pollute', val:5, d:'Çelikhane dumanı · yarıçapta konut/sağlık -5'},
    powderworks:{r:5.5, kind:'pollute', val:5, d:'Barut tehlikesi · yarıçapta konut/sağlık -5'},
    arsenal:{r:5.5, kind:'pollute', val:5, d:'Mühimmat gürültüsü · yarıçapta konut/sağlık -5'},
    motorworks:{r:5.0, kind:'pollute', val:4, d:'Montaj gürültüsü · yarıçapta konut/sağlık -4'},
    carworks:{r:5.5, kind:'pollute', val:5, d:'Büyük fabrika dumanı · yarıçapta konut/sağlık -5'},
    truckworks:{r:5.5, kind:'pollute', val:5, d:'Büyük fabrika dumanı · yarıçapta konut/sağlık -5'},
    airfield:{r:6.5, kind:'pollute', val:5, d:'Uçak gürültüsü · yarıçapta konut -5'},
    missile:{r:6.5, kind:'pollute', val:6, d:'Askerî bölge · yarıçapta konut -6'},
    // 불가사의 (광역 황금 오라)
    w_palman:{r:14.0, kind:'wonder', val:10, d:'Tüm kasaba: eğitim · moral +10'},
    w_tongje:{r:14.0, kind:'wonder', val:10, d:'Tüm kasaba: güvenlik · gelir +%10'},
    w_hwaseong:{r:14.0, kind:'wonder', val:12, d:'Tüm kasaba: konut · güvenlik +12'},
    w_gyeongbok:{r:14.0, kind:'wonder', val:15, d:'Tüm kasaba: moral · gelir +%15'},
    w_tower:{r:14.0, kind:'wonder', val:18, d:'Tüm kasaba: eğlence · gelir +%18'}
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
        const line = `🎯 <b>${meta.lbl}</b>: yarıçap ${au.r} kare · ${cnt} bina etkilendi (${au.d})`;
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
          btn.textContent = showAllAuras ? '◎ Menzilleri gizle' : '◎ Etki menzilleri';
          btn.onclick = ()=>{ showAllAuras = !showAllAuras; btn.textContent = showAllAuras ? '◎ Menzilleri gizle' : '◎ Etki menzilleri'; btn.style.background = showAllAuras ? '#1d4ed8' : '#374151'; };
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
