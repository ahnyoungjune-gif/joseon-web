/* 조선입지전 — 초상 늘리기: 직급에 맞는 관복 · 사람마다 조금씩 다른 얼굴 */
'use strict';
['o','m','f'].forEach(k=>{for(let i=1;i<=16;i++)loadImg(`pv_${k}${i}`,`img/pv/${k}${i}.webp`);});
const O=i=>'pv_o'+i,M=i=>'pv_m'+i,F=i=>'pv_f'+i,P=k=>'pt_'+k;
// [찾을 말들, 초상 후보] — 위에서부터 먼저 맞는 것
const PT_RULES=[
 [['영의정','좌의정','우의정','정승','의정'],[O(1),P('daegam')]],
 [['총리대신','대신','통감','참정'],[O(16),F(15)]],
 [['판서','대제학','대사헌','도승지','승지','대사간'],[O(2),O(11)]],
 [['관찰사','감사'],[O(3)]],
 [['판윤','부윤','목사'],[O(4),O(2)]],
 [['부사','군수','현령'],[O(5),O(6),O(8)]],
 [['현감','찰방','참봉','훈도'],[O(7),O(9),O(10)]],
 [['수사','통제사','도원수','절도사','훈련대장','장수','사령관'],[O(12),P('m_general')]],
 [['포교','포졸'],[O(13),P('podol')]],
 [['이방','형방','아전'],[O(14),O(15)]],
 [['지부','지현','청나라','명나라'],[F(16)]],
 [['다이묘','부교','왜','다나카','스즈키','사토','야마다','고바야시','와타나베','나카무라','기무라'],[P('samurai')]],
 [['서양'],[P('western')]],
 [['동학','농민군','집강','전봉준'],[F(13),F(14)]],
 [['반군'],[P('bandit'),M(10)]],
 [['주모'],[F(1),F(2),P('jumo')]],
 [['기생'],[F(6),P('gisaeng')]],
 [['무당'],[F(9),P('mudang')]],
 [['부인','마님'],[F(3),F(5),P('f_noble')]],
 [['아씨','규수'],[F(4),P('f_noble')]],
 [['승려','스님'],[F(10),F(11),P('monk')]],
 [['광대'],[F(12),P('peddler')]],
 [['대감'],[M(1),M(2),P('daegam'),P('m_yangban')]],
 [['도령'],[M(3),P('m_yangban')]],
 [['훈장'],[M(5),P('hunjang')]],
 [['유생','선비','학사','검서관','문신','실학자','청년'],[M(4),M(2),P('seonbi')]],
 [['양반'],[M(1),M(2),P('m_yangban')]],
 [['객주','상인'],[M(6),M(7),M(8),P('merchant')]],
 [['보부상'],[M(9),P('peddler')]],
 [['나그네'],[M(10),P('m_common')]],
 [['의원','어의'],[M(16),P('doctor')]],
 [['대장장이','도공','목수','백정','장인','화원','과학자'],[M(13),P('smith')]],
 [['뱃사공','어부'],[M(14)]],
 [['사냥꾼','사범','문하생'],[M(15),P('hunter')]],
 [['산적','건달','왈패','도적'],[P('bandit')]],
 [['농부','머슴'],[M(11),M(12),P('farmer')]]];
const PT_F_DEFAULT=[F(7),F(8),F(3),P('f_common')],PT_M_DEFAULT=[M(11),M(12),M(10),M(9),P('farmer'),P('m_common')];
function ptPick(n,sex,seed){n=n||'';const s=Math.abs(seed|0);for(const[keys,pool]of PT_RULES){if(keys.some(k=>n.includes(k))){let L=pool;if(sex==='f'&&!L.some(x=>/pv_f[1-9]$|pv_f1[0-2]|pt_f_|jumo|gisaeng|mudang/.test(x)))break;return L[s%L.length];}}
  if(sex==='f')return PT_F_DEFAULT[s%PT_F_DEFAULT.length];if(G&&G.y>=1900&&s%5===0)return F(15);return PT_M_DEFAULT[s%PT_M_DEFAULT.length];}
const _okp=k=>IMG[k]&&IMG[k].complete&&IMG[k].naturalWidth>0;
drawPortrait=function(cv,p,opt={}){const g=cv.getContext('2d');const W=cv.width,H=cv.height;const me=!!p.st&&!p.n;const seed=Math.abs((p.seed||shash(String(p.n||'')))|0);
  let key=p.pt?'pt_'+p.pt:me||p.st&&G&&p===G.p?'pt_'+playerPt(p):p.n?ptPick(p.n,p.sex,seed):'pt_'+(p.sex==='f'?'f_modern':'m_modern');
  if(!IMG[key])key='pt_'+(p.sex==='f'?'f_common':'m_common');
  const im=IMG[key];g.fillStyle='#e9dcbc';g.fillRect(0,0,W,H);const vary=!(me||p===(G&&G.p)||p.pt);
  const paint=()=>{g.save();g.fillStyle=['#e9dcbc','#e4d6b4','#ecdfc4','#dfd2b0'][seed%4];g.fillRect(0,0,W,H);
    const z=vary?1+((seed>>5)%9)/90:1;const s=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z;const w=im.naturalWidth*s,h=im.naturalHeight*s;const dx=vary?(((seed>>9)%7)-3)*W/120:0,dy=vary?-((seed>>12)%5)*H/150:0;
    if(vary){g.filter=`brightness(${(0.93+(seed%13)/100).toFixed(2)}) saturate(${(0.86+((seed>>2)%10)/30).toFixed(2)}) hue-rotate(${((seed>>4)%11)-5}deg) sepia(${(((seed>>7)%4)/30).toFixed(2)})`;if((seed>>3)&1){g.translate(W,0);g.scale(-1,1);}}
    g.drawImage(im,(W-w)/2+dx,(H-h)/2+dy,w,h);g.restore();g.filter='none';g.strokeStyle='#2a1a10';g.lineWidth=3;g.strokeRect(1.5,1.5,W-3,H-3);};
  if(_okp(key))paint();else if(im)im.addEventListener('load',paint,{once:true});};
