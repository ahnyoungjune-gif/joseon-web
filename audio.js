/* 조선입지전 — 배경음악 · 효과음 · 나레이션 */
'use strict';
const PLAYLIST=Array.from({length:17},(_,i)=>`snd/bgm_t${String(i+1).padStart(2,'0')}.mp3`);
const SND={
 bgm:{town:PLAYLIST,map:PLAYLIST,battle:'snd/bgm_battle.mp3'},
 sfx:{sigh:'snd/sfx_sigh.mp3',craft:'snd/sfx_craft.mp3',amb_pharm:'snd/amb_pharm.mp3',amb_port:'snd/amb_port.mp3',amb_cloth:'snd/amb_cloth.mp3',amb_gwana:'snd/amb_gwana.mp3',amb_station:'snd/amb_station.mp3',amb_factory:'snd/amb_factory.mp3',amb_chime:'snd/amb_chime.mp3',amb_bell:'snd/amb_bell.mp3',march:'snd/sfx_march.mp3',tiger:'snd/beast/tiger.mp3',boar:'snd/sfx_boar.mp3',coins:'snd/sfx_coins.mp3',coin:'snd/sfx_coins.mp3',/*coin 오타 별칭 1122*/door:'snd/sfx_door.mp3',crowd:'snd/sfx_crowd.mp3',anvil:'snd/sfx_anvil.mp3',pages:'snd/sfx_pages.mp3',dice:'snd/sfx_dice.mp3',battle:'snd/sfx_battle.mp3',victory:'snd/sfx_victory.mp3',gong:'snd/sfx_gong.mp3',snore:'snd/sfx_snore.mp3',rest_tavern:'snd/sfx_rest_tavern.mp3',gulp:'snd/sfx_gulp.mp3',hurt:'snd/sfx_hurt.mp3',steps:'snd/sfx_steps.mp3',chop:'snd/sfx_chop.mp3',rooster:'snd/sfx_rooster.mp3',discover:'snd/sfx_gong.mp3',click:'snd/sfx_click.mp3',clash:'snd/sfx_battle.mp3'},
 vo:{intro1:'snd/vo_intro1.mp3',intro2:'snd/vo_intro2.mp3',king:'snd/vo_king.mp3',imjin:'snd/vo_imjin.mp3',war:'snd/vo_war.mp3',west:'snd/vo_west.mp3',win:'snd/vo_win.mp3',lose:'snd/vo_lose.mp3',discover:'snd/vo_discover.mp3',solve:'snd/vo_solve.mp3',death:'snd/vo_death.mp3',hegemony:'snd/vo_hegemony.mp3',lost:'snd/vo_lost.mp3',world:'snd/vo_world.mp3',royal:'snd/vo_royal.mp3',thief:'snd/vo_thief.mp3',jumo:'snd/vo_jumo.mp3',jumo_intro:'snd/vo_jumo_intro.mp3'},
 vol:{bgm:0.1,sfx:0.5,vo:0.1,click:0.25},  // 내레이션 기본 10% (11/22 사용자 요청)
 duck:0.6,duckVo:0.4};
const AUD={on:true,unlocked:false,want:null,group:null,cur:null,voiceEl:null,bad:new Set(),track:Math.floor(Math.random()*PLAYLIST.length),ducks:0,duckList:[],
  init(){try{const v=localStorage.getItem('joseon-sound');if(v==='off')this.on=false;const vs=JSON.parse(localStorage.getItem('joseon-vol')||'null');if(vs)for(const k of['bgm','sfx','vo'])if(typeof vs[k]==='number')SND.vol[k]=Math.max(0,Math.min(1,vs[k]));if(!localStorage.getItem('joseon-vo10-1122')){SND.vol.vo=0.1;localStorage.setItem('joseon-vo10-1122','1');this.saveVol();}}catch(e){}},
  saveVol(){try{localStorage.setItem('joseon-vol',JSON.stringify({bgm:SND.vol.bgm,sfx:SND.vol.sfx,vo:SND.vol.vo}));}catch(e){}},
  setVol(kind,v){SND.vol[kind]=Math.max(0,Math.min(1,v));this.saveVol();if(kind==='bgm'&&this.cur){this.cur.volume=this.level();}},
  level(){let m=1;for(const d of this.duckList)m=Math.min(m,d);return SND.vol.bgm*m;},
  unlock(){if(this.unlocked)return;this.unlocked=true;if(this.want)this.bgm(this.want,true);},
  toggle(){this.on=!this.on;try{localStorage.setItem('joseon-sound',this.on?'on':'off');}catch(e){}if(!this.on){if(this.cur)this.cur.pause();if(this.voiceEl)this.voiceEl.pause();}else if(this.want)this.bgm(this.want,true);},
  bgm(key,force){this.want=key;if(!this.on||!this.unlocked)return;const src=SND.bgm[key];if(!src)return;const group=Array.isArray(src)?'list':key;
    if(this.group===group&&!force&&this.cur&&!this.cur.paused)return;this.group=group;
    if(Array.isArray(src))this.playTrack();else this.start(src,true);},
  playTrack(){const src=PLAYLIST[this.track%PLAYLIST.length];const a=this.start(src,false);if(a)a.onended=()=>{if(this.cur!==a)return;this.next();};},
  next(){this.track=(this.track+1)%PLAYLIST.length;if(this.group==='list'&&this.on&&this.unlocked)this.playTrack();},
  start(src,loop){if(this.bad.has(src)){if(!loop){this.track++;}return null;}const old=this.cur;if(old)this.fade(old,0,700,()=>old.pause());
    const a=new Audio(src);a.loop=loop;a.volume=0;a.onerror=()=>{this.bad.add(src);if(!loop&&this.cur===a)this.next();};this.cur=a;a.play().then(()=>this.fade(a,this.level(),1200)).catch(()=>{});return a;},
  fade(a,to,ms,done){if(a._fade)cancelAnimationFrame(a._fade);const from=a.volume,t0=performance.now();const st=()=>{const k=Math.min(1,(performance.now()-t0)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k<1)a._fade=requestAnimationFrame(st);else{a._fade=null;done&&done();}};st();},
  // 효과음·목소리가 나는 동안 배경음악을 줄였다가 끝나면 되돌린다
  // 배경음악은 멈추지 않고 볼륨만 조금 줄인다 (효과음 6할, 목소리 4할)
  duck(a,minMs,lv){const tok=lv==null?SND.duck:lv;this.duckList.push(tok);this.ducks++;if(this.cur)this.fade(this.cur,this.level(),250);let done=false;const t0=performance.now();
    const release=()=>{if(done)return;done=true;const wait=Math.max(0,(minMs||0)-(performance.now()-t0));setTimeout(()=>{this.ducks=Math.max(0,this.ducks-1);const i=this.duckList.indexOf(tok);if(i>=0)this.duckList.splice(i,1);if(this.cur)this.fade(this.cur,this.level(),900);},wait);};
    a.addEventListener('ended',release);a.addEventListener('pause',release);a.addEventListener('error',release);setTimeout(release,15000);},
  play(src,vol){if(!this.on||!this.unlocked||!src||this.bad.has(src))return null;const a=new Audio(src);a.volume=Math.max(0,Math.min(1,vol));a.onerror=()=>this.bad.add(src);a.play().catch(()=>{});return a;},
};
AUD.init();
/* 1127 오너: 전투 소음(함성 bt_cry·전장 소음 sfx_battle)은 5% — SND.vol.noise 로 올릴 수 있음 */const SND_NOISE_KEYS=new Set(['bt_cry','battle','clash']);/* 1127 오너 최종: 주인공 필살기(기술 쓰는 순간) = 외침 4개 돌아가며 + 0.12초 뒤 필살 베기, 큰 공격(도약 내려찍기) = 필살 베기만 */Object.assign(SND.sfx,{hero_slash:'snd/pick/hero_slash.mp3',hero_cry1:'snd/pick/hero_cry1.mp3',hero_cry2:'snd/pick/hero_cry2.mp3',hero_cry3:'snd/pick/hero_cry3.mp3',hero_cry4:'snd/pick/hero_cry4.mp3'});let heroCryLast=-1,heroUltT=0;function heroUltWeb(){const now=performance.now();if(now-heroUltT<2500)return;heroUltT=now;let q=(Math.random()*3)|0;if(heroCryLast>=0&&q>=heroCryLast)q++;heroCryLast=q;AUD.play(SND.sfx['hero_cry'+(q+1)],Math.min(1,SND.vol.sfx*1.6));setTimeout(()=>AUD.play(SND.sfx.hero_slash,Math.min(1,SND.vol.sfx*1.2)),120);}function sfx(k){const src=SND.sfx[k];const nz=SND_NOISE_KEYS.has(k)?(SND.vol.noise!=null?SND.vol.noise:0.05):1;const a=AUD.play(src,(k==='click'?SND.vol.click*SND.vol.sfx*2:SND.vol.sfx)*nz);if(a&&k!=='click')AUD.duck(a,300);}
function voice(k){if(!k)return;const src=SND.vo[k];if(!src)return;if(AUD.voiceEl){AUD.voiceEl.pause();}const a=AUD.play(src,SND.vol.vo);if(!a)return;AUD.voiceEl=a;AUD.duck(a,200,SND.duckVo);}
