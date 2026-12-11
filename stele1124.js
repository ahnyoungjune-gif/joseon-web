/* 11/24 사용자: 「명소 방문하면 명소마다 『조선 000 왔다감』 이런 식으로 이름을 새긴 비석」 — 웹·체험판 공통 (유니티는 JStele1124.cs)
   명소 카드(G.p.m23lm)가 새로 생기면 비석 창을 띄운다: 위에 명소 이름, 가운데 「<나라> <주인공> 왔다감」, 아래 그해·달.
   비석 그림: img/stele.webp (Gemini 가 그린 글자 없는 조선 비석, 거북 받침·머릿돌). 없으면 돌빛 네모로 그린다.
   한·중·일 글은 세로쓰기, 나머지 언어는 가로쓰기. 18개 언어. */
(function () {
'use strict';
const SHOW_MS = 6500;              // 비석 창이 떠 있는 시간
const EMPIRE_Y = 1897;             // 이해부터 「대한제국」
const IMG = 'img/stele.webp';
const T = {
  ko: ['{0} {1} 왔다감', '조선', '대한제국', '{0}년 {1}월', '{0} 비석에 이름을 새겼다'],
  en: ['{1} of {0} was here', 'Joseon', 'the Korean Empire', '{1}/{0}', 'Carved your name at {0}'],
  ja: ['{0}の{1}、ここに来たる', '朝鮮', '大韓帝国', '{0}年{1}月', '{0}の碑に名を刻んだ'],
  'zh-CN': ['{0}{1}到此一游', '朝鲜', '大韩帝国', '{0}年{1}月', '在{0}的碑上刻下了名字'],
  'zh-TW': ['{0}{1}到此一遊', '朝鮮', '大韓帝國', '{0}年{1}月', '在{0}的碑上刻下了名字'],
  es: ['{1} de {0} estuvo aquí', 'Joseon', 'el Imperio coreano', '{1}/{0}', 'Grabaste tu nombre en {0}'],
  pt: ['{1} de {0} esteve aqui', 'Joseon', 'o Império Coreano', '{1}/{0}', 'Gravou seu nome em {0}'],
  de: ['{1} aus {0} war hier', 'Joseon', 'dem Koreanischen Kaiserreich', '{1}/{0}', 'Deinen Namen in {0} eingemeißelt'],
  fr: ['{1} de {0} est passé ici', 'Joseon', 'l’Empire coréen', '{1}/{0}', 'Vous avez gravé votre nom à {0}'],
  ru: ['Здесь был {1} из {0}', 'Чосона', 'Корейской империи', '{1}.{0}', 'Вы высекли имя: {0}'],
  vi: ['{1} người {0} đã đến đây', 'Joseon', 'Đế quốc Đại Hàn', 'Tháng {1} năm {0}', 'Đã khắc tên tại {0}'],
  id: ['{1} dari {0} pernah ke sini', 'Joseon', 'Kekaisaran Korea', '{1}/{0}', 'Mengukir nama di {0}'],
  tr: ['{0}’dan {1} buradaydı', 'Joseon', 'Kore İmparatorluğu', '{1}/{0}', '{0} taşına adını kazıdın'],
  pl: ['{1} z {0} tu był', 'Joseon', 'Cesarstwa Koreańskiego', '{1}/{0}', 'Wyryto imię: {0}'],
  it: ['{1} di {0} è stato qui', 'Joseon', 'l’Impero coreano', '{1}/{0}', 'Hai inciso il tuo nome a {0}'],
  uk: ['Тут був {1} з {0}', 'Чосону', 'Корейської імперії', '{1}.{0}', 'Ви викарбували ім’я: {0}'],
  th: ['{1} จาก{0} มาที่นี่', 'โชซอน', 'จักรวรรดิเกาหลี', '{1}/{0}', 'สลักชื่อไว้ที่ {0}'],
  ar: ['كان {1} من {0} هنا', 'جوسون', 'الإمبراطورية الكورية', '{1}/{0}', 'نقشت اسمك في {0}']
};
const VERT = { ko: 1, ja: 1, 'zh-CN': 1, 'zh-TW': 1 };
const lg = () => window.LANG1123 || (window.M23 && window.M23.LG) || window.LANG || 'ko';
const tr = (i, ...a) => ((T[lg()] || T.en)[i]).replace(/\{(\d)\}/g, (m, k) => a[+k]);
const hasG = () => typeof G !== 'undefined' && G && G.p;
const lmName = id => { const t = window.I18N1123 && window.I18N1123.lm && window.I18N1123.lm[id]; if (t && t[0]) return t[0];
  const x = (window.M23_LM || []).find(v => v[0] === id); if (!x) return id; const v = x[1].split('|'); return lg() === 'ko' ? v[0] : (v[1] || v[0]); };
let imgOk = null; { const im = new Image(); im.onload = () => imgOk = true; im.onerror = () => imgOk = false; im.src = IMG; }

const css = document.createElement('style');
css.textContent = `
#stele1124{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,6,2,.55);z-index:9000;opacity:0;transition:opacity .5s;pointer-events:none}
#stele1124.on{opacity:1}
#stele1124 .st{pointer-events:auto;position:relative;width:min(480px,70vw,60vh);border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.6);aspect-ratio:3/4;background-size:contain;background-repeat:no-repeat;background-position:center bottom;display:flex;align-items:flex-start;justify-content:center}
#stele1124 .st.plain{background:linear-gradient(180deg,#8d8a82,#6e6b64);border-radius:46% 46% 6px 6px / 18% 18% 6px 6px;box-shadow:0 10px 30px rgba(0,0,0,.6),inset 0 0 40px rgba(0,0,0,.35);width:min(300px,55vw)}
#stele1124 .face{position:absolute;left:37.5%;right:38.5%;top:25.5%;bottom:26.5%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#2b2620;text-shadow:0 1px 0 rgba(255,255,255,.35),0 -1px 0 rgba(0,0,0,.45);font-family:'Nanum Myeongjo','Batang',serif;text-align:center}
#stele1124 .st.plain .face{left:14%;right:14%;top:14%;bottom:12%}
#stele1124 .face.v{flex-direction:column;writing-mode:vertical-rl;text-orientation:upright;gap:14px}
#stele1124 .n{font-size:clamp(20px,3.2vw,32px);font-weight:800;letter-spacing:.08em}
#stele1124 .w{font-size:clamp(16px,2.4vw,24px);font-weight:700}
#stele1124 .d{font-size:clamp(12px,1.6vw,15px);opacity:.8}
#stele1124 .face:not(.v){gap:6px;word-break:keep-all;overflow-wrap:normal}#stele1124 .face:not(.v)>div{letter-spacing:0;white-space:normal}#stele1124 .face:not(.v) .n{font-size:clamp(15px,1.9vw,21px)}#stele1124 .face:not(.v) .w{font-size:clamp(12px,1.5vw,16px)}#stele1124 .face:not(.v) .d{font-size:clamp(10px,1.2vw,13px)}
#stele1124 .cap{position:absolute;bottom:-34px;left:0;right:0;text-align:center;color:#f3e6cc;font-size:15px}`;
document.head.appendChild(css);

const queue = []; let showing = false;
function show(id, rec) {
  const p = G.p, y = (rec && rec.y) || G.y, m = (rec && rec.m) || G.m;
  const nation = y >= EMPIRE_Y ? tr(2) : tr(1);
  const box = document.createElement('div'); box.id = 'stele1124';
  const v = VERT[lg()] ? ' v' : '';
  box.innerHTML = `<div class="st${imgOk ? '' : ' plain'}" style="${imgOk ? `background-image:url(${IMG})` : ''}"><div class="face${v}">
    <div class="n"></div><div class="w"></div><div class="d"></div></div><div class="cap"></div></div>`;
  box.querySelector('.n').textContent = lmName(id);
  box.querySelector('.w').textContent = tr(0, nation, p.name || '');
  box.querySelector('.d').textContent = tr(3, y, m);
  box.querySelector('.cap').textContent = tr(4, lmName(id));
  document.body.appendChild(box); showing = true;
  if (!v) { const fw = box.querySelector('.face').clientWidth; const MIN_PX = 9;   // 가로쓰기: 가장 긴 낱말이 비면에 들어갈 때까지 줄임
    for (const el of box.querySelectorAll('.face>div')) { let px = parseFloat(getComputedStyle(el).fontSize); el.style.whiteSpace = 'nowrap';
      const words = el.textContent.split(/\s+/); const probe = document.createElement('span'); probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'; el.appendChild(probe);
      const widest = () => Math.max(...words.map(w => { probe.textContent = w; return probe.offsetWidth; }));
      while (px > MIN_PX && widest() > fw) { px -= 1; el.style.fontSize = px + 'px'; }
      probe.remove(); el.style.whiteSpace = 'normal'; } }
  requestAnimationFrame(() => box.classList.add('on'));
  const close = () => { box.classList.remove('on'); setTimeout(() => { box.remove(); showing = false; next(); }, 500); };
  box.addEventListener('click', close); setTimeout(() => box.isConnected && close(), SHOW_MS);
}
function next() { if (showing || !queue.length) return; const [id, rec] = queue.shift(); try { show(id, rec); } catch (e) { showing = false; } }
window.Stele1124 = { show: (id) => { if (hasG()) { queue.push([id, (G.p.m23lm || {})[id]]); next(); } }, text: (id) => { const r = hasG() && G.p.m23lm && G.p.m23lm[id]; if (!r) return ''; return tr(0, r.y >= EMPIRE_Y ? tr(2) : tr(1), G.p.name || ''); } };

// 새로 생긴 명소 카드를 찾아 비석을 띄운다 (불러온 판의 예전 카드는 띄우지 않음)
let known = null, lastP = null;
function tick() {
  if (!hasG()) { known = null; return; }
  if (G.p !== lastP) { lastP = G.p; known = new Set(Object.keys(G.p.m23lm || {})); return; }
  const S = G.p.m23lm || {};
  for (const id of Object.keys(S)) if (!known.has(id)) { known.add(id); queue.push([id, S[id]]); }
  next();
}
if (window.M23 && window.M23.after) window.M23.after.push(tick); else setInterval(tick, 1000);
})();
