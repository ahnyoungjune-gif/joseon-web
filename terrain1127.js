/* NOAA ETOPO 2022 v1 relief. Drawing only: do not change HEX/elevAt/routes/saves.
   Rebuild, source metadata and independent checks: 세계지도_층단지형/scripts.
   Compatible with file://: local script manifest + Image assets, no fetch/CORS. */
(function () {
  'use strict';
  const M = window.TERRACE_MANIFEST;
  if (!M || typeof ccBgDraw !== 'function') return;
  const root = 'img/terrain1127/';
  const state = window.TERRACE1127 = {version:M.version, errors:[], loaded:0, draws:0, tiles:new Map(), active:true};
  const sets = {};
  function invalidate() { if (typeof HEXCACHE !== 'undefined') HEXCACHE = null; }
  for (const name of ['ea','world']) {
    const data = M[name], im = new Image();
    sets[name] = {data, im, ready:false};
    im.onload = () => { sets[name].ready=true; invalidate(); };
    im.onerror = () => { state.errors.push(data.overview); console.warn('[terrain1127] overview unavailable', data.overview); };
    im.src = root + data.overview+'?v='+M.version;
  }
  function enabled(name='ea') {
    return state.active && sets[name].ready && !(typeof G!=='undefined'&&G&&G.settings&&G.settings.ccbg===false);
  }
  function tileImage(file) {
    let item=state.tiles.get(file);
    if (item) { state.tiles.delete(file); state.tiles.set(file,item); return item; }
    const im=new Image(); item={im,ready:false}; state.tiles.set(file,item);
    im.onload=()=>{item.ready=true;state.loaded++;};
    im.onerror=()=>{item.failed=true;state.errors.push(file);console.warn('[terrain1127] tile unavailable',file);};
    im.src=root+file+'?v='+M.version;
    // Bound decoded textures while panning; failed images stay cached until eviction.
    while(state.tiles.size>96)state.tiles.delete(state.tiles.keys().next().value);
    return item;
  }
  function draw(g,name,x0,y0,x1,y1) {
    const s=sets[name],d=s.data,mat=g.getTransform();
    let a=Math.max(x0,-mat.e/mat.a),b=Math.min(x1,(g.canvas.width-mat.e)/mat.a);
    let c=Math.max(y0,-mat.f/mat.d),e=Math.min(y1,(g.canvas.height-mat.f)/mat.d);
    if (b<=a||e<=c)return;
    const sx=d.width/(x1-x0),sy=d.height/(y1-y0);
    g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(s.im,(a-x0)/(x1-x0)*s.im.width,(c-y0)/(y1-y0)*s.im.height,
      (b-a)/(x1-x0)*s.im.width,(e-c)/(y1-y0)*s.im.height,a,c,b-a,e-c);
    // Under 1.15 screen px per overview pixel the overview is already sufficient.
    if (mat.a*(x1-x0)/s.im.width>1.15) {
      const T=d.tileSize,cols=Math.ceil(d.width/T);
      const minX=Math.max(0,Math.floor((a-x0)*sx/T)),maxX=Math.min(cols-1,Math.floor((b-x0)*sx/T));
      const minY=Math.max(0,Math.floor((c-y0)*sy/T)),maxY=Math.min(Math.ceil(d.height/T)-1,Math.floor((e-y0)*sy/T));
      // Large/high-DPI viewports keep the overview until the visible tile set fits.
      // This prevents an LRU eviction/reload cycle while images are still pending.
      if((maxX-minX+1)*(maxY-minY+1)<=80)
      for(let ty=minY;ty<=maxY;ty++)for(let tx=minX;tx<=maxX;tx++) {
        const tile=d.tiles[ty*cols+tx],it=tileImage(tile.file);if(!it.ready)continue;
        const ax=Math.max(a,x0+tile.x/sx),bx=Math.min(b,x0+(tile.x+tile.w)/sx);
        const ay=Math.max(c,y0+tile.y/sy),by=Math.min(e,y0+(tile.y+tile.h)/sy);
        if(bx<=ax||by<=ay)continue;
        g.drawImage(it.im,(ax-x0)*sx-tile.x,(ay-y0)*sy-tile.y,(bx-ax)*sx,(by-ay)*sy,ax,ay,bx-ax,by-ay);
      }
    }
    g.restore();state.draws++;
  }
  const oldBg=ccBgDraw;
  ccBgDraw=function(g,season) {
    if(!enabled())return oldBg.apply(this,arguments);
    draw(g,'ea',wx(99),wy(47.5),wx(146),wy(18));
  };
  const oldInside=ccBgInside;
  ccBgInside=function(x,y) {
    if(!enabled())return oldInside.apply(this,arguments);
    const [lon,lat]=xyToLonLat(x,y);return lon>=99&&lon<=146&&lat>=18&&lat<=47.5;
  };
  // These decorators use gameplay's procedural terrain, not elevation measurements.
  for(const name of ['texPass','tilePolish']) {
    const fn=window[name];if(typeof fn==='function')window[name]=function(){if(!enabled())return fn.apply(this,arguments);};
  }
  const oldShade=shadeCanvas, transparent=document.createElement('canvas');transparent.width=transparent.height=1;
  shadeCanvas=function() {
    if(!enabled())return oldShade.apply(this,arguments);
    Object.assign(SHADE,{L0:99,A1:47.5,cols:940,rows:590,st:.05});
    return transparent; // retain skyTone and city lights; the DEM has its own restrained hillshade.
  };
  const oldWorld=wfDrawLand;
  wfDrawLand=function(g) {
    if(!enabled('world'))return oldWorld.apply(this,arguments);
    const b=M.world.bounds;draw(g,'world',wx2(b[0]),wy2(b[3]),wx2(b[1]),wy2(b[2]));
  };
  const oldEA=wfDrawEA;
  wfDrawEA=function(g) {
    if(!enabled()||!HEX)return oldEA.apply(this,arguments);
    const kx=WM.PP/MAP.PPD,ky=WM.PP/(MAP.PPD*MAP.YS);
    g.save();g.beginPath();g.rect(wx2(99),wy2(47.5),47*WM.PP,29.5*WM.PP);g.clip();
    g.translate(wx2(99),wy2(47.5)-MAP.TOP*ky);g.scale(kx,ky);
    ccBgDraw(g,seasonIdx(G.m));
    const m=g.getTransform(),c0=Math.max(0,Math.floor((-m.e/m.a)/HX.W)-1),c1=Math.min(HEX.cols,Math.ceil((g.canvas.width-m.e)/m.a/HX.W)+2);
    const r0=Math.max(0,Math.floor((-m.f/m.d)/HX.V)-1),r1=Math.min(HEX.rows,Math.ceil((g.canvas.height-m.f)/m.d/HX.V)+2);
    hexDrawTerritory(g,c0,r0,c1,r1,1.5,true);g.restore();
  };
  const legend=document.createElement('div');legend.id='terrain-legend';
  legend.style.cssText='position:absolute;left:12px;bottom:44px;z-index:3;pointer-events:none;padding:7px 10px;background:rgba(33,36,25,.88);color:#f1ecd6;border:1px solid #a99d69;border-radius:4px;font:11px/1.55 sans-serif;max-width:290px';
  (document.getElementById('center')||document.body).appendChild(legend);
  legend.hidden=true;
  const oldRefresh=refresh;
  refresh=function(){const r=oldRefresh.apply(this,arguments);legend.hidden=!(UI.mode==='map'||UI.mode==='world')||!enabled(UI.mode==='world'?'world':'ea');return r;};
  const oldDraw=drawMap;
  drawMap=function(cv,G2,UIST) {
    const result=oldDraw.apply(this,arguments),world=UI.mode==='world';
    legend.hidden=!(UI.mode==='map'||world)||!enabled(world?'world':'ea');
    if(!legend.hidden) {
      const interval=world?'동아시아 100m · 그 밖 500m':'등고간격 100m';
      const label='층단 지형 · '+interval;
      if(legend.dataset.label!==label) {
        legend.dataset.label=label;
        legend.innerHTML='<b>'+label+'</b><br><span style="display:inline-block;width:150px;height:8px;background:linear-gradient(90deg,#bec380,#99a864,#86956d,#ada58f,#dad6c5)"></span><br>0　　500　　1,000　　2,000　　5,000m<br><span style="opacity:.8">현대 표고 참고 · 기존 이동 규칙 유지</span>';
        legend.title='NOAA ETOPO 2022 v1 · WGS84 / EGM2008 · 동아시아 15초 격자, 세계 60초 격자. 역사적 해안 복원 자료가 아닙니다.';
      }
    }
    return result;
  };
  state.isReady=()=>({ea:enabled(),world:enabled('world')});
  state.setActive=value=>{state.active=!!value;invalidate();};
})();
