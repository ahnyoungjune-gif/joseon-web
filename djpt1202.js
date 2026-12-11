/* 12/02 단종 이야기(비극의 영웅) 인물 초상 — 가신 이름이 맞으면 img/pt_dj_<id>.webp 로 그린다 (웹·유니티만, 체험판 제외) */
(function(){
  var ID={wonho:["원호"],joryeo:["조려"],kimsiseup:["김시습", "설잠"],imaengjeon:["이맹전"],seongdamsu:["성담수"],namhyoon:["남효온"],seongsammun:["성삼문", "성삼문의 넋"],bakpaengnyeon:["박팽년", "박팽년의 넋"],hawiji:["하위지", "하위지의 넋"],igae:["이개", "이개의 넋"],yuseongwon:["유성원", "유성원의 넋"],yuungbu:["유응부", "유응부의 넋"],eom:["엄흥도"],kimjongseo:["김종서"],geumseong:["금성대군"],geumbudosa:["금부도사"]};
  var BY={},IM={};
  Object.keys(ID).forEach(function(id){ID[id].forEach(function(n){BY[n]=id;});var im=new Image();im.decoding='async';im.src='img/pt_dj_'+id+'.webp';IM[id]=im;});
  window.DJ_PT=IM;
  function djOf(p){if(!p)return null;var n=String(p.n||'').split(' (')[0].trim();return BY[n]||null;}
  window.djPtId=djOf;
  function paint(cv,im){var g=cv.getContext('2d'),W=cv.width,H=cv.height;g.fillStyle='#e9dcbc';g.fillRect(0,0,W,H);
    var s=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;
    g.drawImage(im,(W-w)/2,(H-h)/2,w,h);g.strokeStyle='#2a1a10';g.lineWidth=3;g.strokeRect(1.5,1.5,W-3,H-3);}
  function wrap(){
    if(typeof drawPortrait!=='function'||drawPortrait.__dj)return;
    var orig=drawPortrait;
    var dp=function(cv,p){var id=djOf(p),im=id&&IM[id];
      if(!im||!cv||!cv.getContext)return orig.apply(this,arguments);
      if(im.complete&&im.naturalWidth)paint(cv,im);
      else{orig.apply(this,arguments);im.addEventListener('load',function(){paint(cv,im);},{once:true});}};
    for(var k in orig)if(Object.prototype.hasOwnProperty.call(orig,k))dp[k]=orig[k];
    dp.__dj=1;drawPortrait=dp;try{window.drawPortrait=dp;}catch(e){}
  }
  wrap();window.addEventListener('load',wrap);[600,1600,4200,9200].forEach(function(t){setTimeout(wrap,t);});
})();
