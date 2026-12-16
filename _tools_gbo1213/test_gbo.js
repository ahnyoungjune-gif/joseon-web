// node _tools_gbo1213/test_gbo.js — gongbang_owner1210.js 의 공방 주인 일(주문·자재 흥정·장인·이름 규칙·+15%) 을 화면 없이 시험
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'gongbang_owner1210.js'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
function boot(lang, name) {
  const ctx = { console, Math, JSON, setTimeout: () => 0, Infinity };
  ctx.window = ctx; ctx.LANG = lang;
  ctx.PROFS = [{ id: 'lender', n: 'x', d: 'x', moneyMul: 5 }];
  ctx.TECH = { soap: { id: 'soap', prod: { n: '비누', cost: 20, price: 100 } }, cart: { id: 'cart', prod: { n: '수레', cost: 300, price: 900 } }, lye: { id: 'lye', prod: { n: '잿물', cost: 5, price: 20 } } };
  ctx.G = { y: 1800, m: 1, news: [], p: { prof: 'lender', name, money: 5000, prods: {}, techs: ['soap', 'cart', 'lye'], st: { biz: 50, cha: 50 } } };
  ctx.prodMult = t => Math.max(0.4, Math.min(8, Math.pow(60 / Math.max(1, t.prod.cost), 0.7)));
  vm.createContext(ctx); vm.runInContext(src, ctx);
  return ctx;
}
// 1. 직업 표
let X = boot('ko', '안영준');
ok(X.PROFS[0].n === '공방 주인' && !('moneyMul' in X.PROFS[0]), 'PROFS 이름·moneyMul 빠짐');
const A = X.GBO1210;
// 2. 이름 규칙
ok(A.surnameOf('안영준') === '안', '성: 안영준 → 안');
ok(A.surnameOf('남궁민수') === '남궁', '성: 남궁민수 → 남궁');
ok(A.surnameOf('Kim Minsu') === 'Kim', '성: Kim Minsu → Kim');
ok(A.surnameOf('山田太郎') === '山', '성: 한자 첫 글자');
let c = A.co();
ok(A.fullName(c) === '안가 공방', '물건 없을 때 「안가 공방」: ' + A.fullName(c));
c.item = 'soap';
ok(A.fullName(c) === '안가 비누 공방', '가업 붙임 「안가 비누 공방」: ' + A.fullName(c));
c.name = '한양 비누 공방'; ok(A.fullName(c) === '한양 비누 공방', '사람이 지은 이름 + 끝말 떼고 다시 붙임');
c.stage = 4; X.G.y = 1800; ok(A.fullName(c) === '한양 비누 공계 도가', '1883 전 4단계 끝말'); X.G.y = 1890; ok(A.fullName(c) === '한양 비누 상회', '1883 뒤 4단계 끝말');
c.stage = 0; c.name = ''; X.G.y = 1800;
// 3. +15% (100개 → 15개, 적립)
let tot = 0; for (let i = 0; i < 100; i++) tot += A.jobCraftBonus(1, X.TECH.soap);
ok(tot === 15, '+15% 1개씩 100번 → 덤 15: ' + tot);
// 4. 주문
X.G.p.wsCo = null; c = A.co(); A.cmTick(c);
ok(c.cm.offers.length >= 2 && c.cm.offers.length <= 3, '들어온 주문 2~3: ' + c.cm.offers.length);
ok(c.cm.offers.every(o => o.tech !== 'cart'), '수레는 주문에 안 나옴');
ok(c.cm.offers.every(o => o.pay > o.qty * X.TECH[o.tech].prod.price), '삯이 시세보다 높음');
const n0 = c.cm.offers.length; A.cmTick(c); ok(c.cm.offers.length === n0, '같은 달 두 번째 tick 은 그대로');
const o1 = c.cm.offers[0]; ok(A.cmTake(c, o1.id) && c.cm.acc.length === 1, '주문 맡기');
ok(!A.cmGive(c, o1.id), '물건 모자라면 납품 안 됨');
X.G.p.prods[o1.item] = o1.qty + 2; const m0 = X.G.p.money, or0 = c.orders, tr0 = c.trust;
ok(A.cmGive(c, o1.id) && X.G.p.money === m0 + o1.pay && X.G.p.prods[o1.item] === 2 && c.orders === or0 + 1 && c.trust === tr0 + 5, '납품: 돈·물건·주문 수·신용');
// 맡은 주문 3건 한도
X.G.m = 2; A.cmTick(c); while (c.cm.offers.length && c.cm.acc.length < 3) A.cmTake(c, c.cm.offers[0].id);
X.G.m = 3; A.cmTick(c); if (c.cm.acc.length < 3 && c.cm.offers.length) while (c.cm.offers.length && c.cm.acc.length < 3) A.cmTake(c, c.cm.offers[0].id);
ok(c.cm.acc.length <= 3, '맡은 주문 3건 넘지 않음');
if (c.cm.offers.length) ok(!A.cmTake(c, c.cm.offers[0].id) || c.cm.acc.length <= 3, '꽉 차면 못 맡음');
// 기한 넘김
const nAcc = c.cm.acc.length, trB = c.trust; X.G.m = 7; A.cmTick(c);
ok(c.cm.acc.length === 0 && c.trust === Math.max(0, trB - 10 * nAcc), '기한 넘긴 주문 빠지고 신용 -10씩 (' + nAcc + '건)');
// 5. 자재 흥정
X.G.m = 8; let r = A.mnTry(c); ok(typeof r === 'string', '흥정 한 번'); ok(A.mnTry(c) === null, '같은 달 두 번 못 함');
c.mn.pct = 20; const mB = X.G.p.money; A.jobCraftBonus(10, X.TECH.soap); ok(X.G.p.money === mB + 40, '재료비 20% 돌려받음(20냥×10개×20% = 40): ' + (X.G.p.money - mB));
X.G.m = 9; const mC = X.G.p.money; A.jobCraftBonus(10, X.TECH.soap); ok(X.G.p.money === mC, '다음 달엔 할인 없음');
// 6. 장인 고용·월 생산
c.stage = 1; X.G.p.money = 1000; ok(A.hire(c, true) && c.workers[0].sk >= 60 && X.G.p.money === 800, '이름난 장인: 솜씨 60+ · 200냥');
ok(A.hire(c, false) && c.workers.length === 2, '보통 일꾼'); ok(!A.hire(c, false), '2단계 한도 2명');
c.item = 'soap'; X.G.m = 10; const pB = X.G.p.prods['비누'] || 0; A.coMonth();
ok((X.G.p.prods['비누'] || 0) > pB && c.months.length === 1, '월 생산: 비누 ' + ((X.G.p.prods['비누'] || 0) - pB) + '개');
A.coMonth(); ok(c.months.length === 1, '같은 달 coMonth 두 번 → 한 줄');
ok(c.cm.ym === 180010, '월 정산에서 새 주문 들어옴');
// 6-1. 이름 안 지은 캐릭터(낯선이)
{ const Z = boot('ko', '낯선이'); const cz = Z.GBO1210.co(); ok(Z.GBO1210.fullName(cz) === '한양 공방', '낯선이 · 물건 없음 → 한양 공방'); cz.item = 'soap'; ok(Z.GBO1210.fullName(cz) === '한양 비누 공방', '낯선이 → 한양 비누 공방'); }
// 6-2. 다른 언어 끝말도 뗌
{ const Z = boot('de', 'Kim Minsu'); const cz = Z.GBO1210.co(); cz.name = 'Kim Seife Werkstatt'; ok(Z.GBO1210.fullName(cz) === 'Kim Seife Werkstatt', 'de 끝말 두 번 안 붙음: ' + Z.GBO1210.fullName(cz)); }
// 7. 다른 언어
for (const [l, nm, want] of [['en', 'Kim Minsu', "Kim's Soap Workshop"], ['ja', '金民洙', '金家ソープ']]) {
  const Y = boot(l, nm); const cc = Y.GBO1210.co(); Y.TECH.soap.prod.n = l === 'en' ? 'Soap' : 'ソープ'; cc.item = 'soap';
  const f = Y.GBO1210.fullName(cc); ok(l === 'en' ? f === want : f.indexOf(want) === 0, l + ' 이름: ' + f);
  ok(Y.PROFS[0].n !== 'x', l + ' 직업 이름: ' + Y.PROFS[0].n);
}
console.log(fails ? 'FAIL ' + fails : 'ALL OK');
process.exit(fails ? 1 : 0);
