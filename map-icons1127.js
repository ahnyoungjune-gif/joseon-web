/* Regional map pictograms. Shapes share a 20-unit drawing grid. */
'use strict';
function resourceArt(fill, outline, detail, accent = '#f8edce') {
  return {fill, outline: new Path2D(outline), detail: new Path2D(detail), accent};
}
const mapResourceArt = {
  米: resourceArt('#dfb54e','M-7 8 L-3 2 Q-8 1 -7 -4 Q-3 -4 -2 -1 L0 -4 Q-4 -6 -3 -9 Q1 -9 2 -6 Q5 -10 8 -7 Q7 -4 4 -4 Q8 -4 7 -1 Q3 2 1 -1 L-1 2 Q4 1 3 5 Q0 7 -3 5 L-5 9Z','M0 -5 L-5 7 M3 -7 L6 -5'),
  木: resourceArt('#a8774f','M-8 0 L2 -7 Q6 -9 9 -5 Q12 -1 7 2 L-2 8 Q-6 10 -9 6 Q-11 3 -8 0Z','M-8 1 Q-2 -2 0 4 Q1 7 -3 8 M-6 3 Q-2 1 -3 5 M0 -2 L6 -6'),
  鐵: resourceArt('#687680','M-9 3 L-5 -5 L2 -8 L8 -3 L9 4 L2 8 L-6 7Z','M-5 -5 L0 0 L8 -3 M0 0 L2 7'),
  銅: resourceArt('#bd7650','M-9 4 L-7 -1 L0 -6 L6 -6 L9 2 L3 7 L-5 7Z','M-7 0 L2 1 L6 -5 M2 1 L3 6'),
  銀: resourceArt('#bac5c4','M-9 3 L-5 -6 L2 -8 L8 -2 L5 5 L-3 8Z','M-5 -6 L0 -1 L8 -2 M0 -1 L-3 7'),
  金: resourceArt('#dcad44','M-9 5 L-6 -2 L0 -4 L3 -8 L8 -4 L9 2 L4 7 L-4 8Z','M-6 -2 L-2 2 L2 -2 M3 -5 L6 -2'),
  鹽: resourceArt('#e9e2d1','M-9 6 L-5 -1 L-2 -1 L1 -7 L4 -3 L9 6Z','M1 -6 L1 -1 L5 4','#a6977c'),
  蔘: resourceArt('#d6b987','M-1 -7 Q4 -10 4 -6 L2 -3 Q6 1 3 4 L6 8 L2 6 L0 3 L-3 8 L-5 9 L-3 2 Q-7 1 -8 4 Q-8 -1 -3 -2Z','M-1 -4 Q-1 1 1 1'),
  絲: resourceArt('#b47886','M-8 -5 Q-5 -8 -1 -6 L8 -2 L5 5 Q2 9 -2 7 L-8 4 Q-4 0 -8 -5Z','M-6 -5 Q0 -2 6 -1 M-5 3 L2 6'),
  綿: resourceArt('#84a6a4','M-8 -6 L6 -4 L8 4 L4 8 L-8 5Z','M-7 2 L4 5 L7 3 M-4 -5 L-3 2'),
  紙: resourceArt('#e4d3a3','M-8 -4 L4 -8 L9 3 L-4 8Z','M-5 3 L5 0 M-4 5 L6 2','#a28d68'),
  魚: resourceArt('#83b4b3','M-9 -4 L-4 -1 Q3 -8 9 0 Q4 8 -4 2 L-9 6Z','M4 -3 Q2 0 4 3 M6 -1 L6.3 -1'),
  皮: resourceArt('#ac8861','M-6 -8 L-2 -5 L2 -5 L6 -8 L9 -5 L5 -1 L5 3 L8 6 L4 8 L1 5 L-2 5 L-6 9 L-9 6 L-5 2 L-5 -2 L-9 -5Z','M-2 -2 Q0 1 -1 4'),
  瓷: resourceArt('#8cb5ac','M-4 -8 L4 -8 L3 -4 Q3 -2 6 0 Q10 5 4 8 L-4 8 Q-10 4 -6 0 Q-2 -3 -3 -4Z','M-3 -5 L3 -5 M-4 2 Q-6 5 -3 6'),
  茶: resourceArt('#82925b','M-8 7 Q-9 -5 8 -8 Q9 5 -4 7Z','M-7 6 Q-2 1 5 -5'),
  藥: resourceArt('#88a473','M-1 7 L-2 1 Q-9 1 -9 -5 Q-3 -6 0 -1 Q0 -8 7 -8 Q9 -2 2 1 L1 7Z','M-6 -3 L0 2 L5 -5'),
  馬: resourceArt('#b58a60','M-6 8 L-2 1 L-7 3 L-9 0 L-5 -5 L-4 -9 L-1 -6 L2 -8 Q9 -4 8 8Z','M-4 -3 L-3 -3 M3 -5 Q7 1 5 5'),
  肉: resourceArt('#c78671','M-8 5 Q-12 -1 -4 -5 Q2 -10 7 -6 Q13 1 5 5 Q-2 10 -8 5Z','M-6 3 Q-3 -2 3 -3 Q7 -4 6 -1'),
  卵: resourceArt('#e5ceb0','M-6 1 Q-3 -10 1 -9 Q5 -8 8 1 Q9 8 2 9 Q-7 10 -6 1Z','M-3 0 L-2 -3'),
  蜜: resourceArt('#dfa447','M-8 -4 L-2 -8 L6 -6 L9 1 L4 7 L-4 7 L-9 1Z','M-4 -3 L0 -5 L3 -2 L2 2 L-2 3 L-5 0Z'),
  炭: resourceArt('#49474a','M-9 5 L-8 -2 L-2 -7 L6 -5 L9 2 L6 7 L-5 8Z','M-6 0 L-2 -3 L2 -2','#9c9890'),
  硫: resourceArt('#d1ba50','M-9 6 L-7 -3 L-3 -6 L0 -1 L4 -8 L8 -5 L8 4 L3 8Z','M-5 -3 L-3 3 M4 -4 L3 4'),
  油: resourceArt('#4c575b','M0 -9 Q2 -5 6 0 Q11 8 2 9 Q-8 10 -7 3 Q-6 -1 0 -9Z','M-4 2 Q-6 6 -2 7'),
  珠: resourceArt('#cfccd3','M-9 0 Q-9 -6 -4 -4 Q0 -10 4 -5 Q10 -6 9 1 L3 7 Q0 10 -3 7Z','M-5 0 L-1 4 M0 -3 L0 3 M5 -1 L2 4')
};
function paintMapResource(g,x,y,r,art) {
  g.save(); g.translate(x,y); g.scale(r/10,r/10);
  g.lineJoin='round'; g.lineCap='round';
  g.lineWidth=3.4; g.strokeStyle='#f0dfb6'; g.stroke(art.outline);
  g.fillStyle=art.fill; g.fill(art.outline);
  g.lineWidth=1.6; g.strokeStyle='#443e32'; g.stroke(art.outline);
  g.lineWidth=1.35; g.strokeStyle=art.accent; g.stroke(art.detail);
  g.restore();
}
const mapThreatArt = {
  bandit: resourceArt('#7b4338','M-7 -2 Q-7 -8 0 -9 Q7 -9 7 -3 L9 -5 L10 -2 L7 0 L10 3 L8 5 L5 2 L4 6 L0 9 L-6 5Z','M-6 -3 Q0 -1 6 -4 L5 -1 Q0 2 -6 0Z M-3 4 L1 6'),
  tiger: resourceArt('#ebb15e','M-9 6 Q-8 -2 -2 -8 L-6 4Z M-4 8 Q-2 -2 5 -9 L0 5Z M2 8 Q5 -1 10 -5 L7 5Z','')
};
const mapWaterArt = {
  munmu: resourceArt('#8b8974','M-11 1 L-9 -2 L-6 -2 L-5 -4 L-2 -4 L0 -3 L2 -5 L6 -4 L7 -2 L10 -1 L11 1 L5 2 L-5 2Z','M-8 0 L-6 -1 L-4 -2 M1 -2 L3 -3 L5 -2'),
  baikal: resourceArt('#407e80','M-9 5 Q-6 4 -5 1 Q-3 -4 2 -4 Q5 -5 8 -9 Q11 -4 5 0 Q2 2 1 5 Q-3 9 -9 7Z','M-5 5 Q-1 5 0 2 Q1 0 4 -1')
};
function drawMapWater(g,sx,sy,s,m) {
  g.save();g.translate(sx,sy);g.scale(s,s);
  paintMapResource(g,0,-5,16,mapWaterArt[m.id]);
  if(m.id==='munmu'){
    g.lineCap='round';g.lineWidth=2.2;g.strokeStyle='#375c61';
    const waves=new Path2D('M-15 0 Q-11 3 -7 1 M-4 1 Q1 4 5 1 M8 1 Q13 3 16 0 M-9 5 Q-5 7 -1 5 M3 5 Q7 7 10 5');
    g.stroke(waves);g.strokeStyle='#e0ead9';g.lineWidth=1;g.stroke(waves);
  }
  g.restore();
}
