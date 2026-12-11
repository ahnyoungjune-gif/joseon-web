/* ==== bangjung1207.js (12/07 설계5, 아이디어 대기열 나. 13 방중술)
   테크 「방중술(금슬 양생)」(의학 분야, 조선 중기, 선행 약초학; 고증: 동의보감류의 양생·부부 화목을 돌보는 법) — 노골적 묘사는 없다.
   효과: ① 배우자·첩 만족도 +SAT_BONUS(읽을 때마다 보정) ② 월 자녀 확률 +CHILD_BONUS ③ 달마다 한 번 「밤」 장면: 만족도가 가장 낮은 배우자·첩에게 선물(금·보물·말·없음)을 건넬 수 있다.
   선물 → 만족도↑, 자녀 확률↑(다음 출산 판정). 연출은 검은 화면에 하트만 떠올랐다 사라진다(글·몸 묘사 없음).
   설계4 훅(window.Dynasty1207.hooks.satisfaction / childChance / visit, Dynasty1207.boost)만 쓴다. dynasty1207.js 는 고치지 않는다.
   체험판 제외(후계 없음, DEMO.years<=2). tech1207.js·dynasty1207.js 뒤에 불러야 한다. 글 18개 언어.
   수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇) */
(function () {
'use strict';
if (window.__BJ1207) return; window.__BJ1207 = true;
const DEMO_MAX_YEARS = 2;
if (window.DEMO && +window.DEMO.years <= DEMO_MAX_YEARS) return;
function boot() {
const T = window.Tech1207, D = window.Dynasty1207;
if (!T || !D || !D.hooks || typeof TECH === 'undefined') return false;
if (window.__BJ1207_BOOT) return true; window.__BJ1207_BOOT = true;

/* ---- 상수 ---- */
const SAT_BONUS = 8;                      // 방중술을 익히면 만족도 가산
const CHILD_BONUS = 0.01;                 // 월 자녀 확률 가산(기본 월 확률 0.04)
const GOLD_COST = 1000;                   // 금 선물(냥)
const GIFT = { gold: { sat: 5, child: 0.010 }, jewel: { sat: 8, child: 0.015 }, horse: { sat: 6, child: 0.020 }, none: { sat: 2, child: 0 } };
const JEWEL_GOODS_IDX = [2, 3, 8, 12];    // GOODS 키 순서: 인삼·비단·도자기·은 (언어가 달라도 순서는 같다)
const HORSE_GOODS_IDX = 15;               // 말
const HEART_MS = 2200, HEART_COUNT = 14;

/* ---- 글 ---- */
const TX = {
 name:`방중술 (금슬 양생)|Bangjungsul (marital harmony)|房中術（夫婦和合の養生）|房中术（夫妻和合养生）|房中術（夫妻和合養生）|Bangjungsul (armonía conyugal)|Bangjungsul (harmonia conjugal)|Bangjungsul (eheliche Harmonie)|Bangjungsul (harmonie conjugale)|Банджунсуль (супружеская гармония)|Bangjungsul (hòa hợp vợ chồng)|Bangjungsul (keharmonisan rumah tangga)|Bangjungsul (evlilik uyumu)|Bangjungsul (harmonia małżeńska)|Bangjungsul (armonia coniugale)|Банджунсуль (подружня гармонія)|บังจุงซูล (ความกลมเกลียวคู่ครอง)|بانغجونغسول (الوئام الزوجي)`,
 flavor:`부부 금슬을 돌보는 양생의 도. 배우자·첩의 만족도와 자녀 확률이 오르고, 밤에 선물을 건넬 수 있다.|The art of nurturing marital harmony. Spouses' and concubines' satisfaction and the chance of children rise, and you may offer gifts.|夫婦の和合を養う養生の道。配偶者・側室の満足度と子が授かる確率が上がり、贈り物もできる。|调养夫妻和睦的养生之道。配偶与妾室的满意度和生育几率提高，还可赠送礼物。|調養夫妻和睦的養生之道。配偶與妾室的滿意度和生育機率提高，還可贈送禮物。|El arte de cuidar la armonía conyugal. Sube la satisfacción de cónyuges y concubinas y la probabilidad de hijos; puedes ofrecer regalos.|A arte de cultivar a harmonia conjugal. Sobem a satisfação de cônjuges e concubinas e a chance de filhos; você pode oferecer presentes.|Die Kunst, eheliche Harmonie zu pflegen. Zufriedenheit der Partner und Kinderchance steigen; Ihr könnt Geschenke machen.|L'art d'entretenir l'harmonie conjugale. La satisfaction des épouses et concubines et les chances d'enfant augmentent ; vous pouvez offrir des cadeaux.|Искусство поддерживать супружескую гармонию. Растут удовлетворённость супругов и наложниц и шанс на детей; можно дарить подарки.|Nghệ thuật vun đắp hòa hợp vợ chồng. Độ hài lòng của vợ và thiếp cùng khả năng có con tăng; có thể tặng quà.|Seni memelihara keharmonisan rumah tangga. Kepuasan istri dan selir serta peluang anak naik; Anda bisa memberi hadiah.|Evlilik uyumunu besleme sanatı. Eşlerin ve cariyelerin memnuniyeti ile çocuk olasılığı artar; hediye verebilirsiniz.|Sztuka pielęgnowania harmonii małżeńskiej. Rośnie zadowolenie żon i konkubin oraz szansa na dzieci; można ofiarować dary.|L'arte di coltivare l'armonia coniugale. Salgono la soddisfazione di consorti e concubine e la probabilità di figli; puoi offrire doni.|Мистецтво плекати подружню гармонію. Зростають задоволення дружин і наложниць та шанс на дітей; можна дарувати подарунки.|ศิลปะบำรุงความกลมเกลียวคู่ครอง ความพึงพอใจของคู่สมรสและสนม รวมถึงโอกาสมีบุตรเพิ่มขึ้น และมอบของขวัญได้|فن رعاية الوئام الزوجي. يرتفع رضا الزوجات والسراري واحتمال الإنجاب، ويمكنك تقديم الهدايا.`,
 ask:`「{n}」(만족도 {s})에게 마음을 전할 밤이다. 어떤 선물을 건네겠는가?|Tonight is a time to show your affection to {n} (satisfaction {s}). What gift will you offer?|{n}（満足度{s}）に想いを伝える夜。どんな贈り物を渡すか？|今夜是向{n}（满意度{s}）表达心意的夜晚。要送什么礼物？|今夜是向{n}（滿意度{s}）表達心意的夜晚。要送什麼禮物？|Esta noche es para mostrar tu afecto a {n} (satisfacción {s}). ¿Qué regalo ofreces?|Esta noite é para demonstrar afeto a {n} (satisfação {s}). Que presente oferece?|Heute Abend zeigt Ihr {n} Eure Zuneigung (Zufriedenheit {s}). Welches Geschenk bietet Ihr an?|Ce soir, montrez votre affection à {n} (satisfaction {s}). Quel cadeau offrez-vous ?|Этим вечером вы проявляете привязанность к {n} (удовлетворённость {s}). Какой подарок преподнесёте?|Đêm nay là lúc bày tỏ tình cảm với {n} (hài lòng {s}). Bạn tặng món quà nào?|Malam ini waktunya menunjukkan kasih sayang kepada {n} (kepuasan {s}). Hadiah apa yang diberikan?|Bu gece {n} kişisine sevginizi gösterme zamanı (memnuniyet {s}). Hangi hediyeyi vereceksiniz?|Dziś wieczorem okazujesz uczucie osobie {n} (zadowolenie {s}). Jaki podarunek ofiarujesz?|Stasera mostri affetto a {n} (soddisfazione {s}). Quale dono offri?|Цього вечора ви виявляєте прихильність до {n} (задоволення {s}). Який подарунок піднесете?|คืนนี้เป็นเวลาแสดงความรักต่อ {n} (ความพึงพอใจ {s}) จะมอบของขวัญอะไร?|الليلة وقت إظهار المودة لـ{n} (الرضا {s}). أي هدية ستقدّم؟`,
 gold:`금 {c}냥|{c} nyang of gold|金{c}両|黄金{c}两|黃金{c}兩|{c} nyang en oro|{c} nyang em ouro|{c} Nyang in Gold|{c} nyang en or|{c} нян золотом|{c} 兩 vàng|{c} nyang emas|{c} nyang altın|{c} nyang w złocie|{c} nyang in oro|{c} нян золотом|ทอง {c} นยาง|ذهب بقيمة {c} نيانغ`,
 jewel:`보물 ({g})|A treasure ({g})|宝物（{g}）|珍宝（{g}）|珍寶（{g}）|Un tesoro ({g})|Um tesouro ({g})|Ein Schatz ({g})|Un trésor ({g})|Сокровище ({g})|Báu vật ({g})|Harta karun ({g})|Bir hazine ({g})|Skarb ({g})|Un tesoro ({g})|Скарб ({g})|ของล้ำค่า ({g})|كنز ({g})`,
 horse:`말 한 필|A horse|馬一頭|一匹马|一匹馬|Un caballo|Um cavalo|Ein Pferd|Un cheval|Лошадь|Một con ngựa|Seekor kuda|Bir at|Koń|Un cavallo|Кінь|ม้าหนึ่งตัว|حصان`,
 none:`선물 없이 함께 보낸다|Spend the evening without a gift|贈り物なしで過ごす|不送礼物，共度此夜|不送禮物，共度此夜|Pasar la noche sin regalo|Passar a noite sem presente|Den Abend ohne Geschenk verbringen|Passer la soirée sans cadeau|Провести вечер без подарка|Dành buổi tối không quà|Menghabiskan malam tanpa hadiah|Akşamı hediyesiz geçir|Spędzić wieczór bez daru|Passare la serata senza dono|Провести вечір без подарунка|ใช้เวลาร่วมกันโดยไม่มีของขวัญ|قضاء الأمسية دون هدية`,
 skip:`오늘은 쉰다|Not tonight|今夜は見送る|今夜作罢|今夜作罷|Esta noche no|Esta noite não|Heute nicht|Pas ce soir|Не сегодня|Đêm nay thôi|Tidak malam ini|Bu gece değil|Nie dziś|Non stasera|Не сьогодні|คืนนี้ขอพัก|ليس الليلة`,
 result:`{n}의 만족도가 {s} 올랐다.|{n}'s satisfaction rose by {s}.|{n}の満足度が{s}上がった。|{n}的满意度上升了{s}。|{n}的滿意度上升了{s}。|La satisfacción de {n} subió {s}.|A satisfação de {n} subiu {s}.|{n}s Zufriedenheit stieg um {s}.|La satisfaction de {n} a augmenté de {s}.|Удовлетворённость {n} выросла на {s}.|Độ hài lòng của {n} tăng {s}.|Kepuasan {n} naik {s}.|{n} kişisinin memnuniyeti {s} arttı.|Zadowolenie {n} wzrosło o {s}.|La soddisfazione di {n} è salita di {s}.|Задоволення {n} зросло на {s}.|ความพึงพอใจของ {n} เพิ่มขึ้น {s}|ارتفع رضا {n} بمقدار {s}.`
};
const X = (k, o) => String(T.pick(TX[k])).replace(/\{(\w+)\}/g, (m, n) => (o && o[n] != null ? o[n] : m));
window.__BJ1207_TX = TX;

/* ---- 테크 ---- */
T.register([['soc_bangjung', 'med', 2, ['med_1_1'], { city: { mind: 1, san: 1 } }, TX.name, TX.flavor]]);
const has = () => { try { return G.p.techs.indexOf('soc_bangjung') >= 0; } catch (e) { return false; } };

/* ---- 훅: 만족도·자녀 확률 보정 ---- */
D.hooks.satisfaction.push((ctx, v) => (has() ? v + SAT_BONUS : v));
D.hooks.childChance.push((ctx, v) => (has() ? v + CHILD_BONUS : v));

/* ---- 달마다 한 번 「밤」 장면(visit 훅이 후보를 모으고, passDays 가 끝난 뒤 한 번 묻는다) ---- */
let queue = [];
D.hooks.visit.push(ctx => { if (has() && ctx && ctx.spouse) queue.push(ctx); });

function goodsKeys() { try { return Object.keys(GOODS); } catch (e) { return []; } }
function jewelKey() { const p = G.p, ks = goodsKeys(); for (const i of JEWEL_GOODS_IDX) { const k = ks[i]; if (k && (p.goods && p.goods[k] > 0)) return k; } return null; }
function horseKey() { const p = G.p, k = goodsKeys()[HORSE_GOODS_IDX]; return k && p.goods && p.goods[k] > 0 ? k : null; }

/* 검은 화면에 하트만 — 글·몸 묘사 없음. 누르면 바로 닫힌다 */
function hearts() {
  return new Promise(res => {
    if (typeof document === 'undefined' || !document.body) return res();
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:#000;z-index:99999;overflow:hidden;opacity:0;transition:opacity .4s';
    for (let i = 0; i < HEART_COUNT; i++) {
      const h = document.createElement('div'); h.textContent = '♥';
      const left = 8 + Math.random() * 84, size = 22 + Math.random() * 40, delay = Math.random() * 0.9, dur = 1.4 + Math.random() * 0.8;
      h.style.cssText = `position:absolute;left:${left}%;bottom:-10%;font-size:${size}px;color:#e0405a;opacity:0;transition:transform ${dur}s ease-out ${delay}s,opacity ${dur}s ease-out ${delay}s`;
      ov.appendChild(h);
      setTimeout(() => { h.style.transform = `translateY(-${70 + Math.random() * 40}vh)`; h.style.opacity = '0.9'; }, 30);
    }
    document.body.appendChild(ov);
    let done = false; const end = () => { if (done) return; done = true; ov.style.opacity = '0'; setTimeout(() => { try { ov.remove(); } catch (e) {} res(); }, 420); };
    requestAnimationFrame(() => { ov.style.opacity = '1'; });
    ov.addEventListener('click', end); setTimeout(end, HEART_MS);
  });
}

async function scene() {
  if (!queue.length || (typeof UI !== 'undefined' && UI && UI._bjBusy)) return;
  const list = queue; queue = [];
  if (!has() || typeof ask !== 'function') return;
  const ctx = list.slice().sort((a, b) => (D.satisfactionOf ? D.satisfactionOf(a.spouse) : a.spouse.sat) - (D.satisfactionOf ? D.satisfactionOf(b.spouse) : b.spouse.sat))[0];
  if (typeof UI !== 'undefined' && UI) UI._bjBusy = true;
  try {
    const p = G.p, sp = ctx.spouse, jk = jewelKey(), hk = horseKey();
    const opts = [], kinds = [];
    if ((p.money || 0) >= GOLD_COST) { opts.push(X('gold', { c: GOLD_COST })); kinds.push('gold'); }
    if (jk) { opts.push(X('jewel', { g: jk })); kinds.push('jewel'); }
    if (hk) { opts.push(X('horse')); kinds.push('horse'); }
    opts.push(X('none')); kinds.push('none'); opts.push(X('skip')); kinds.push('skip');
    const k = await ask(X('ask', { n: sp.name, s: D.satisfactionOf ? D.satisfactionOf(sp) : sp.sat }), opts);
    const kind = kinds[k]; if (!kind || kind === 'skip') return;
    if (kind === 'gold') p.money -= GOLD_COST;
    else if (kind === 'jewel') p.goods[jk] -= 1;
    else if (kind === 'horse') p.goods[hk] -= 1;
    const g = GIFT[kind];
    await hearts();
    if (typeof ctx.boost === 'function') ctx.boost(g.sat, g.child); else D.boost(sp, g.sat, g.child);
    const m = X('result', { n: sp.name, s: g.sat });
    if (Array.isArray(G.news)) G.news.push(m);
    if (typeof say === 'function') await say(m);
  } catch (e) { console.error(e); }
  finally { if (typeof UI !== 'undefined' && UI) UI._bjBusy = false; }
}
if (typeof passDays === 'function' && !passDays.__bj1207) {
  const _pd = passDays;
  const w = async function () { const r = await _pd.apply(this, arguments); try { await scene(); } catch (e) {} return r; };
  w.__bj1207 = true; window.passDays = passDays = w;
}
window.Bangjung1207 = { has, scene, consts: { SAT_BONUS, CHILD_BONUS, GOLD_COST, GIFT } };
return true;
}
// index 마다 dynasty1207.js 의 위치가 달라, 아직 없으면 로드가 끝난 뒤 한 번 더 시도한다
if (!boot()) window.addEventListener('load', boot);
})();
