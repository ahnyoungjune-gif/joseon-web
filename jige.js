/* 조선입지전 — 지도 위 내 상단: 지게꾼들이 뒤뚱뒤뚱 길을 따라 오간다 */
'use strict';
window.JIGE=true;
const JG={cache:new WeakMap(),SPD:1.1};
// 짐 색 (물건 이름으로 대충 고른다)
function jgLoadCol(g){if(!g)return'#c9a86a';const h=[...String(g)].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);return['#c9a86a','#b5835a','#d8c79a','#9c6b3f','#a8b07a','#c48a6a','#8e9fb0'][Math.abs(h)%7];}
function jgCells(v){let c=JG.cache.get(v);const sig=v.from+'>'+v.to;if(c&&c.sig===sig)return c.cells;
  let cells=[];try{const r=findPath(v.from,v.to);if(r&&r.path&&r.path.length>1)cells=hexChain(r.path);}catch(e){}
  if(cells.length<2){const a=G.cities[v.from],b=G.cities[v.to];if(a&&b)cells=[hexIdx(...cityHex(a)),hexIdx(...cityHex(b))];}
  cells=cells.filter((j,i)=>j>=0&&j!==cells[i-1]);JG.cache.set(v,{sig,cells});return cells;}
// 길 위 s번째(소수) 칸의 좌표
function jgAt(cells,s){s=Math.max(0,Math.min(cells.length-1,s));const a=Math.floor(s),b=Math.min(cells.length-1,a+1),f=s-a;const[ax,ay]=hexXY(cells[a]),[bx,by]=hexXY(cells[b]);return[ax+(bx-ax)*f,ay+(by-ay)*f,cells[f<0.5?a:b]];}
// 지게꾼 한 명: dir 1=오른쪽, -1=왼쪽, ph 걸음 위상
function jgPorter(g,x,y,s,dir,ph,load,k){
  const sw=Math.sin(ph),bob=Math.abs(Math.cos(ph))*s*0.07,tilt=sw*0.16;
  g.save();g.translate(x,y);
  g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(0,0,s*0.34,s*0.1,0,0,7);g.fill();
  g.translate(0,-bob);g.rotate(tilt);g.scale(dir,1);
  const lw=Math.max(0.6*k,s*0.075);g.lineCap='round';g.lineJoin='round';
  // 다리 (번갈아 내딛는다)
  g.strokeStyle='#e8e0cc';g.lineWidth=lw*1.5;
  g.beginPath();g.moveTo(0,-s*0.42);g.lineTo(sw*s*0.17,-s*0.04);g.moveTo(0,-s*0.42);g.lineTo(-sw*s*0.17,-s*0.04);g.stroke();
  g.strokeStyle='#3a2a1a';g.lineWidth=lw*1.3;g.beginPath();g.moveTo(sw*s*0.17,-s*0.04);g.lineTo(sw*s*0.17+s*0.06,-s*0.02);g.moveTo(-sw*s*0.17,-s*0.04);g.lineTo(-sw*s*0.17+s*0.06,-s*0.02);g.stroke();
  // 지게 (등 뒤, A자 나무틀)
  g.strokeStyle='#6b4423';g.lineWidth=lw*1.1;
  g.beginPath();g.moveTo(-s*0.12,-s*0.18);g.lineTo(-s*0.3,-s*1.18);g.moveTo(-s*0.24,-s*0.2);g.lineTo(-s*0.42,-s*1.1);
  g.moveTo(-s*0.18,-s*0.55);g.lineTo(-s*0.34,-s*0.55);g.moveTo(-s*0.22,-s*0.8);g.lineTo(-s*0.38,-s*0.8);g.stroke();
  // 짐 (지게 위 보따리)
  g.fillStyle=load;g.strokeStyle='#4a3420';g.lineWidth=lw*0.7;
  const bx=-s*0.64,by=-s*1.26,bw=s*0.42,bh=s*0.5,rr=s*0.1;
  g.beginPath();g.moveTo(bx+rr,by);g.lineTo(bx+bw-rr,by);g.quadraticCurveTo(bx+bw,by,bx+bw,by+rr);g.lineTo(bx+bw,by+bh-rr);g.quadraticCurveTo(bx+bw,by+bh,bx+bw-rr,by+bh);g.lineTo(bx+rr,by+bh);g.quadraticCurveTo(bx,by+bh,bx,by+bh-rr);g.lineTo(bx,by+rr);g.quadraticCurveTo(bx,by,bx+rr,by);g.closePath();g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(bx+s*0.05,by+s*0.05,bw*0.35,bh*0.8);
  g.strokeStyle='#3a2414';g.lineWidth=lw*0.8;g.beginPath();g.moveTo(bx,by+bh*0.33);g.lineTo(bx+bw,by+bh*0.28);g.moveTo(bx,by+bh*0.7);g.lineTo(bx+bw,by+bh*0.66);g.moveTo(bx+bw*0.5,by);g.lineTo(bx+bw*0.48,by+bh);g.stroke();
  // 몸통 (흰 저고리) — 짐 무게로 앞으로 숙인다
  g.save();g.rotate(0.14);
  g.fillStyle='#efe8d6';g.strokeStyle='#5a4a36';g.lineWidth=lw*0.7;
  g.beginPath();g.moveTo(-s*0.14,-s*0.4);g.lineTo(s*0.14,-s*0.4);g.lineTo(s*0.11,-s*0.8);g.lineTo(-s*0.12,-s*0.8);g.closePath();g.fill();g.stroke();
  // 팔과 지겟작대기
  g.strokeStyle='#e8e0cc';g.lineWidth=lw*1.2;g.beginPath();g.moveTo(s*0.05,-s*0.74);g.lineTo(s*0.2+sw*s*0.05,-s*0.52);g.stroke();
  g.strokeStyle='#7a5530';g.lineWidth=lw*0.8;g.beginPath();g.moveTo(s*0.2+sw*s*0.05,-s*0.62);g.lineTo(s*0.3+sw*s*0.07,-s*0.02);g.stroke();
  // 머리 (흰 머리띠)
  g.fillStyle='#e0b48a';g.strokeStyle='#5a4030';g.lineWidth=lw*0.6;g.beginPath();g.arc(s*0.02,-s*0.92,s*0.13,0,7);g.fill();g.stroke();
  g.fillStyle='#2a1c12';g.beginPath();g.arc(s*0.0,-s*0.97,s*0.12,Math.PI*1.05,Math.PI*1.95);g.fill();
  g.strokeStyle='#f6f2e6';g.lineWidth=lw*0.9;g.beginPath();g.moveTo(-s*0.12,-s*0.95);g.lineTo(s*0.14,-s*0.95);g.stroke();
  g.restore();
  g.restore();}
// 바다 칸에서는 작은 돛단배
function jgBoat(g,x,y,s,dir,ph,load,k){const bob=Math.sin(ph*0.6)*s*0.05;g.save();g.translate(x,y+bob);g.rotate(Math.sin(ph*0.5)*0.08);g.scale(dir,1);
  g.fillStyle='#6b4423';g.strokeStyle='#3a2414';g.lineWidth=Math.max(0.5*k,s*0.06);g.beginPath();g.moveTo(-s*0.55,-s*0.18);g.lineTo(s*0.55,-s*0.18);g.lineTo(s*0.38,s*0.05);g.lineTo(-s*0.42,s*0.05);g.closePath();g.fill();g.stroke();
  g.fillStyle=load;g.fillRect(-s*0.36,-s*0.36,s*0.3,s*0.18);g.strokeStyle='#5a3a20';g.beginPath();g.moveTo(s*0.05,-s*0.18);g.lineTo(s*0.05,-s*1.0);g.stroke();
  g.fillStyle='#efe6cc';g.beginPath();g.moveTo(s*0.09,-s*0.95);g.quadraticCurveTo(s*0.5,-s*0.6,s*0.09,-s*0.26);g.closePath();g.fill();g.stroke();g.restore();}
function jgDraw(cv){if(!G||!G.p||!HEX||UI.mode==='world')return;const list=(G.p.caravans||[]).filter(v=>!v.prep&&G.cities[v.from]&&G.cities[v.to]);if(!list.length)return;
  const g=cv.getContext('2d');const W=cv.width,H=cv.height,dpr=cv._dpr||1;const z=CAM.z*dpr;const k=1/CAM.z;const t=performance.now()/1000;
  g.save();g.setTransform(z,0,0,z,W/2-CAM.x*z,H/2-CAM.y*z);
  const vx0=CAM.x-W/2/z-20*k,vx1=CAM.x+W/2/z+20*k,vy0=CAM.y-H/2/z-20*k,vy1=CAM.y+H/2/z+20*k;
  const s=Math.max(HX.R*0.8,15*k);
  list.forEach((v,vi)=>{const cells=jgCells(v);if(cells.length<2)return;const L=cells.length-1;
    // 길 (흐린 점선)
    g.strokeStyle='rgba(192,138,42,.55)';g.lineWidth=1.4*k;g.setLineDash([3*k,4*k]);g.beginPath();cells.forEach((j,n)=>{const[x,y]=hexXY(j);n?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();g.setLineDash([]);
    // 가는 길 → 되돌아오는 길을 계속 오간다 (게임 날짜에 맞춰 위치가 이어진다)
    const seed=(vi*7.3+String(v.from).length*3.1)%(2*L);
    const u=(((G.d||1)/30)*2*L+t*JG.SPD+seed)%(2*L);const back=u>L;const s0=back?2*L-u:u;const dirSign=back?-1:1;
    const load=jgLoadCol(v.hold&&v.hold.g);const n=Math.min(4,2+(v.wagons||1));
    const pts=[];for(let i=0;i<n;i++){const si=s0-dirSign*i*0.42;pts.push([si,...jgAt(cells,si)]);}
    pts.reverse().forEach(([si,x,y,cell],i)=>{if(x<vx0||x>vx1||y<vy0||y>vy1)return;
      const[nx]=jgAt(cells,si+dirSign*0.2);const dir=nx>=x?1:-1;const ph=t*7.5+vi*1.7+i*2.1;const sea=HEX.land&&!HEX.land[cell];
      if(sea&&pts.slice(i+1).some(q=>HEX.land&&!HEX.land[q[3]]))return; // 배는 한 척만 (맨 앞 바다 칸)
      (sea?jgBoat:jgPorter)(g,x,y,sea?s*1.2:s,dir,ph,load,k);});
    // 이름표 (맨 앞사람 위)
    const[,lx,ly]=pts[pts.length-1];if(CAM.z>1.1&&lx>vx0&&lx<vx1&&ly>vy0&&ly<vy1){const txt=`상단${v.hold&&v.hold.g?' · '+v.hold.g:''}${back?' (귀환)':''}`;g.font=`700 ${10.5*k}px "Gowun Batang",serif`;g.textAlign='center';g.textBaseline='middle';const tw=g.measureText(txt).width;
      g.fillStyle='rgba(30,18,8,.78)';g.fillRect(lx-tw/2-3*k,ly-s*1.55-7*k,tw+6*k,13*k);g.fillStyle='#ffe0a0';g.fillText(txt,lx,ly-s*1.55);}
  });
  g.restore();}
{const _dm=drawMap;drawMap=function(cv,G2,UIST){const r=_dm.apply(this,arguments);try{jgDraw(cv);}catch(e){console.error(e);}return r;};}
