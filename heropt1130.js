/* 역사 인물 초상 41장 (설계3 그림 · 11/30 설계4) — 이름이 정확히 맞는 인물은 이 초상으로 그린다. 잠금 없음. */
/* 1201 설계4: 46인(여성 위인 5 추가) · 오너 팩 그림이 있으면 그것(img/pt_hero_<id>.webp 를 팩 그림으로 교체) ·
   pt:'hero_<id>' 로 와도 찾는다 · 내가 플레이하는 영웅(G.p.heroId)은 고른 스킨(G.p.heroSkin, HERO_SKINS)으로 그린다.
   초상을 그리는 곳은 이 덧씌우기 하나(시공 영웅 패치는 pt 만 붙인다). */
(function(){
  var ID={gwanggaeto:'광개토대왕 광개토왕 Gwanggaeto',eulji:'을지문덕 Eulji',gyebaek:'계백 Gyebaek',kimyusin:'김유신 Kim Yu-sin',gungye:'궁예 Gungye',
    ganggamchan:'강감찬 Gang Gam-chan',cheok:'척준경 Cheok Jun-gyeong',gongmin:'공민왕 Gongmin',sado:'사도세자 Sado',sohyeon:'소현세자 Sohyeon',
    yisunsin:'이순신 Yi Sun-sin',nami:'남이 Nami',kimdeokryeong:'김덕령 Kim Deok-ryeong',imkyeongeop:'임경업 Im Gyeong-eop',
    taejo:'태조 이성계 Taejo',jeongjong:'정종 Jeongjong',taejong:'태종 이방원 Taejong',sejong:'세종 세종대왕 Sejong',munjong:'문종 Munjong',
    danjong:'단종 Danjong',sejo:'세조 Sejo',yejong:'예종 Yejong',seongjong:'성종 Seongjong',yeonsan:'연산군 Yeonsangun',jungjong:'중종 Jungjong',
    injong:'인종 Injong',myeongjong:'명종 Myeongjong',seonjo:'선조 Seonjo',gwanghae:'광해군 Gwanghaegun',injo:'인조 Injo',hyojong:'효종 Hyojong',
    hyeonjong:'현종 Hyeonjong',sukjong:'숙종 Sukjong',gyeongjong:'경종 Gyeongjong',yeongjo:'영조 Yeongjo',jeongjo:'정조 Jeongjo',sunjo:'순조 Sunjo',
    heonjong:'헌종 Heonjong',cheoljong:'철종 Cheoljong',gojong:'고종 Gojong',sunjong:'순종 Sunjong',
    kimmandeok:'김만덕 Kim Man-deok',nongae:'논개 주논개 Nongae',namjahyeon:'남자현 Nam Ja-hyeon',yugwansun:'유관순 Yu Gwan-sun',kwongiok:'권기옥 Kwon Gi-ok'};
  var BY={},IM={},SK={};
  Object.keys(ID).forEach(function(id){
    // 여러 단어 이름(태조 이성계·Kim Yu-sin)은 통째로, 한 단어 이름은 그대로 등록
    var s=ID[id],ko=s.split(' ').filter(function(w){return /[가-힣]/.test(w);}),en=s.replace(/[가-힣]+\s*/g,'').trim();
    ko.forEach(function(w){BY[w]=id;});if(ko.length>1)BY[ko.join(' ')]=id;if(en)BY[en]=id;
    var im=new Image();im.decoding='async';im.src='img/pt_hero_'+id+'.webp';IM[id]=im;
  });
  window.HERO_PT=IM;
  function heroOf(p){if(!p)return null;
    var m=/^hero_([a-z]+)$/.exec(p.pt||'');if(m&&IM[m[1]])return m[1];
    if(!p.n||p.pt||p.pimg!=null)return null;var n=String(p.n).split(' (')[0].replace(/\s*\(\?\)$/,'').trim();return BY[n]||null;}
  window.heroPtId=heroOf;
  // 내 영웅이면 고른 스킨 그림(대표 초상과 다른 파일일 때만)
  function skinOf(id){try{
    if(typeof G==='undefined'||!G||!G.p||G.p.heroId!==id||!G.p.heroSkin||!window.HERO_SKINS)return null;
    var L=HERO_SKINS[id]||[],s=null;for(var i=0;i<L.length;i++)if(L[i].idx===G.p.heroSkin)s=L[i];
    if(!s||s.img==='img/pt_hero_'+id+'.webp')return null;
    if(!SK[s.img]){var im=new Image();im.decoding='async';im.src=s.img;SK[s.img]=im;}return SK[s.img];
  }catch(e){return null;}}
  function paint(cv,im){var g=cv.getContext('2d'),W=cv.width,H=cv.height;g.fillStyle='#e9dcbc';g.fillRect(0,0,W,H);
    var s=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;
    g.drawImage(im,(W-w)/2,(H-h)/2,w,h);g.strokeStyle='#2a1a10';g.lineWidth=3;g.strokeRect(1.5,1.5,W-3,H-3);}
  function wrap(){
    if(typeof drawPortrait!=='function'||drawPortrait.__hero)return;
    var orig=drawPortrait;
    var dp=function(cv,p){var id=heroOf(p),im=id&&(skinOf(id)||IM[id]);
      if(!im||!cv||!cv.getContext)return orig.apply(this,arguments);
      if(im.complete&&im.naturalWidth)paint(cv,im);
      else{orig.apply(this,arguments);im.addEventListener('load',function(){paint(cv,im);},{once:true});}};
    for(var k in orig)if(Object.prototype.hasOwnProperty.call(orig,k))dp[k]=orig[k]; // 다른 덧씌우기 표시(__ptc 등) 유지
    dp.__hero=1;drawPortrait=dp;try{window.drawPortrait=dp;}catch(e){}
  }
  // 다른 파일이 나중에 drawPortrait 를 감싸도 이 덧씌우기가 가장 바깥이 되도록 몇 번 다시 확인
  wrap();window.addEventListener('load',wrap);[500,1500,4000,9000].forEach(function(t){setTimeout(wrap,t);});
})();
