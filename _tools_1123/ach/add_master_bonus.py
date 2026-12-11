# -*- coding: utf-8 -*-
"""11/24 사용자: 「각 직업 클리어 이유가 생기게」 — 다음 회차 보너스를 실제로 준다 (웹·체험판; 유니티는 JAch.cs 따로)
· 카드 점수 보너스: 새로 시작할 때 모든 능력 +bonus() (점수 50마다 +1, 최대 +10 — 이미 화면에 보이던 숫자)
· 달인 카드(그 직업으로 엔딩): 한 장마다 시작 돈 +200냥, 그리고 그 직업으로 다시 시작하면 모든 능력 +5 · 돈 +1000냥
startGame() 을 감싸서 G.p 가 생긴 바로 뒤에 한 번만 더한다 (G.p.achBonus 로 표시)."""
import os, shutil, sys
sys.stdout.reconfigure(encoding='utf-8')
FILES = [r'C:\ai game\web\_tools_1123\ach\ach1123.tmpl.js', r'C:\ai game\web\ach1123.js', r'C:\game project\조선입지전\ach1123.js',
         r'C:\시간여행조선전데모\체험판\ach1123.js', r'C:\ai game\web\체험판_18개언어_1120\ach1123.js']
BAK = r'C:\ai game\web\_bak_1123b\master_bonus'; os.makedirs(BAK, exist_ok=True)
ANCHOR = '  window.ending = ending = function (title)'
ADD = r'''  // 11/24 다음 회차 보너스 (사용자: 직업마다 클리어할 이유) — 점수 보너스 + 달인 카드
  const MASTER_ST = 5, MASTER_MONEY = 1000, MASTER_EACH = 200;
  const BN = {
    ko: ['다음 회차 보너스', '모든 능력 +{0} · 돈 +{1}냥', '{0} 달인 카드 — 다시 도전 보너스'],
    en: ['New-life bonus', 'All stats +{0} · Money +{1} nyang', '{0} Master card — comeback bonus'],
    ja: ['次の人生ボーナス', '全能力 +{0} ・ お金 +{1}両', '{0}達人カード — 再挑戦ボーナス'],
    'zh-CN': ['新一世奖励', '全部能力 +{0} · 钱 +{1}两', '{0}达人卡 — 再挑战奖励'],
    'zh-TW': ['新一世獎勵', '全部能力 +{0} · 錢 +{1}兩', '{0}達人卡 — 再挑戰獎勵'],
    es: ['Bonificación de nueva vida', 'Todas las estadísticas +{0} · Dinero +{1} nyang', 'Carta de maestro: {0} — bonificación de regreso'],
    pt: ['Bônus de nova vida', 'Todos os atributos +{0} · Dinheiro +{1} nyang', 'Carta de mestre: {0} — bônus de retorno'],
    de: ['Bonus fürs neue Leben', 'Alle Werte +{0} · Geld +{1} Nyang', 'Meisterkarte: {0} — Comeback-Bonus'],
    fr: ['Bonus de nouvelle vie', 'Toutes les stats +{0} · Argent +{1} nyang', 'Carte de maître : {0} — bonus de retour'],
    ru: ['Бонус новой жизни', 'Все навыки +{0} · Деньги +{1} нян', 'Карта мастера: {0} — бонус за возвращение'],
    vi: ['Thưởng kiếp mới', 'Mọi chỉ số +{0} · Tiền +{1} nyang', 'Thẻ bậc thầy {0} — thưởng quay lại'],
    id: ['Bonus kehidupan baru', 'Semua statistik +{0} · Uang +{1} nyang', 'Kartu Ahli {0} — bonus kembali'],
    tr: ['Yeni hayat bonusu', 'Tüm özellikler +{0} · Para +{1} nyang', '{0} Usta kartı — dönüş bonusu'],
    pl: ['Premia nowego życia', 'Wszystkie cechy +{0} · Pieniądze +{1} nyang', 'Karta mistrza: {0} — premia za powrót'],
    it: ['Bonus nuova vita', 'Tutte le statistiche +{0} · Denaro +{1} nyang', 'Carta maestro: {0} — bonus di ritorno'],
    uk: ['Бонус нового життя', 'Усі навички +{0} · Гроші +{1} нян', 'Карта майстра: {0} — бонус за повернення'],
    th: ['โบนัสชีวิตใหม่', 'ทุกค่าสถานะ +{0} · เงิน +{1} นยัง', 'การ์ดปรมาจารย์ {0} — โบนัสกลับมาท้าทาย'],
    ar: ['مكافأة الحياة الجديدة', 'كل القدرات +{0} · المال +{1} نيانغ', 'بطاقة المعلّم: {0} — مكافأة العودة']
  };
  const BT = (i, ...a) => ((BN[lg()] || BN.en)[i]).replace(/\{(\d)\}/g, (m, k) => a[+k]);
  function masters() { return DATA.filter(x => typeof x[7] === 'string' && x[7].indexOf('profEnd:') === 0 && S[x[0]]).map(x => x[7].slice(8)); }
  function applyStart() {
    if (!hasG() || G.p.achBonus) return;
    const b = bonus(), ms = masters(), mine = ms.indexOf(G.p.prof) >= 0;
    const st = b + (mine ? MASTER_ST : 0), money = ms.length * MASTER_EACH + (mine ? MASTER_MONEY : 0);
    if (st) { for (const k in G.p.st) G.p.st[k] += st; if (G.p.st.hp != null) G.p.sta = G.p.st.hp; }
    G.p.money += money; G.p.achBonus = { b, n: ms.length, mine, st, money };
    if (st || money) {
      let sub = BT(1, st, money);
      if (mine) { const job = DATA.find(x => x[7] === 'profEnd:' + G.p.prof); if (job) sub += ' · ' + BT(2, (isKo() ? job[3] : job[4]).replace(/\s*(달인|: Master)$/, '')); }
      setTimeout(() => note(BT(0), sub, '#e0b64a'), 1500);
    }
  }
  if (typeof startGame === 'function' && !startGame._ach1124) {
    const _sg = startGame;
    window.startGame = startGame = function () { const r = _sg.apply(this, arguments); try { applyStart(); } catch (e) { } return r; };
    startGame._ach1124 = true;
  }
'''
for p in FILES:
    if not os.path.exists(p): print('없음', p); continue
    t = open(p, encoding='utf-8').read()
    if 'MASTER_MONEY' in t: print('이미', p); continue
    if t.count(ANCHOR) != 1: print('ANCHOR?', t.count(ANCHOR), p); continue
    shutil.copy2(p, os.path.join(BAK, os.path.basename(os.path.dirname(p)) + '_' + os.path.basename(p)))
    t = t.replace(ANCHOR, ADD + ANCHOR)
    open(p, 'w', encoding='utf-8').write(t); print('ok', p)
