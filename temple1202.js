/* temple1202.js (12/02) — 고을 안의 절 4곳: 여주 신륵사 · 경주 불국사 · 안동(순흥 쪽) 부석사 · 강릉(양양 쪽) 낙산사.
   - BUILD 에 tp_* 건물을 더하고, 그 고을 화면(townLayout)의 바깥 빈 자리에 세운다. 건설 창에는 안 나온다(BUILD_COST 없음).
   - 할 일: 참배(명성) · 시주(민심·명성) · 스님과 이야기(절 이야기) · 하룻밤 묵기(체력).
   - 절에 들어가면 G.visitBld[id]=1 → tragedy1202.js 의 단종 과제(신륵사에서 김시습 만나기)가 이것을 본다.
   - 그림: img/tp_<절>.webp(겉) · img/in_tp_<절>.webp(실내). 웹·유니티만(체험판 제외 아님: 절 자체는 일반 건물이지만 지금은 웹·유니티에 먼저). */
(function () {
  'use strict';
  const KO = (window.LANG || 'ko') === 'ko';
  // ---- 설정 ----
  const C = {
    SPAN: 2.9,            // 그림 폭(칸)
    DONATE: 100,          // 시주 냥
    DONATE_FAME: 3, DONATE_MIND: 2,
    PRAY_FAME: 1,         // 참배 명성(달에 한 번만)
    MIN_GAP: 2.6,         // 다른 건물과 떨어질 거리(칸)
    CLEAR_R: 1.7,         // 절 둘레 초가·나무 치우는 거리
  };
  const T = {
    tp_silleuk: { city: 'yeoju', n: KO ? '신륵사' : 'Silleuksa Temple', hj: ['神勒寺', '寺'],
      d: KO ? '남한강 바위 언덕 위의 절. 강가에 벽돌 탑과 강월헌 정자가 섰다.' : 'A riverside temple on a rocky bluff over the Namhan River, with a brick pagoda.',
      talk: KO ? ['고려 말 나옹 화상이 이 절에서 입적하셨지요. 강가 바위의 정자가 그분을 기리는 자리입니다.', '벽돌로 쌓은 탑은 이 나라에 몇 남지 않았습니다. 강물을 내려다보며 서 있지요.', '세종대왕 능이 여주로 옮겨 오면 이 절이 능을 지키는 원찰이 될 거라는 말이 있습니다.'] : ['Master Naong passed away here at the end of Goryeo.', 'Brick pagodas are rare in this land.', 'They say this temple will guard a royal tomb one day.'] },
    tp_bulguk: { city: 'gyeongju', n: KO ? '불국사' : 'Bulguksa Temple', hj: ['佛國寺', '寺'],
      d: KO ? '신라 때 세운 절. 돌계단 청운교·백운교 위로 다보탑과 석가탑이 섰다.' : 'A Silla-era temple with stone stairways and the Dabotap and Seokgatap pagodas.',
      talk: KO ? ['김대성이 이승의 부모를 위해 이 절을, 전생의 부모를 위해 석굴암을 지었다고 전합니다.', '다보탑은 화려하고 석가탑은 단정하지요. 석가탑에는 그림자가 비치지 않는다 하여 무영탑이라고도 합니다.', '돌계단 서른세 단은 하늘 서른세 곳을 뜻합니다.'] : ['Kim Dae-seong built this temple for his parents.', 'Seokgatap is also called the Shadowless Pagoda.', 'The thirty-three steps stand for the thirty-three heavens.'] },
    tp_buseok: { city: 'andong', n: KO ? '부석사' : 'Buseoksa Temple', hj: ['浮石寺', '寺'],
      d: KO ? '순흥 쪽 봉황산 기슭의 절. 배흘림기둥의 무량수전과 돌 석등이 있다.' : 'A mountainside temple famous for the Muryangsujeon hall and its stone lantern.',
      talk: KO ? ['의상 대사가 세운 절입니다. 뒤뜰의 큰 바위가 떠 있다 하여 부석이라 하지요.', '무량수전 아미타 부처님은 서쪽에 앉아 동쪽을 바라보십니다.', '안양루에 서면 소백산 줄기가 물결처럼 겹쳐 보입니다.'] : ['Founded by Master Uisang. The floating rock gives the temple its name.', 'The Amitabha Buddha sits in the west, facing east.', 'From Anyangnu the mountain ridges ripple like waves.'] },
    tp_naksan: { city: 'gangneung', n: KO ? '낙산사' : 'Naksansa Temple', hj: ['洛山寺', '寺'],
      d: KO ? '양양 바닷가 절벽 위의 절. 의상대 정자와 파도 위 홍련암이 있다.' : 'A clifftop temple by the East Sea, with the Uisangdae pavilion and Hongnyeonam hermitage.',
      talk: KO ? ['의상 대사가 바닷가 굴에서 관음보살을 뵙고 세운 절이라 합니다.', '홍련암 마루 구멍으로 내려다보면 바닷물이 굴로 드나드는 것이 보입니다.', '의상대에서 보는 해돋이는 관동팔경 가운데서도 손꼽힙니다.'] : ['Uisang founded it after seeing Avalokitesvara in a sea cave.', 'Through the floor of Hongnyeonam you can see the sea below.', 'The sunrise from Uisangdae is famous.'] },
  };
  const L = KO
    ? { pray: '법당에서 참배', donate: `시주하기 (${C.DONATE}냥)`, talk: '스님과 이야기', stay: '하룻밤 묵기', noMoney: '시주할 돈이 모자란다.', prayed: '이달에는 이미 참배했다', prayOk: n => `${n}에서 향을 사르고 절했다. 마음이 가라앉는다.`, donOk: (n, f) => `${n}에 ${C.DONATE}냥을 시주했다. 명성 +${f}, 민심 +${C.DONATE_MIND}`, stayOk: '요사채에서 하룻밤 묵었다. 몸이 가벼워졌다.', monk: '스님' }
    : { pray: 'Pray at the hall', donate: `Donate (${C.DONATE})`, talk: 'Talk with a monk', stay: 'Stay the night', noMoney: 'Not enough money.', prayed: 'Already prayed this month', prayOk: n => `You burned incense and bowed at ${n}.`, donOk: (n, f) => `You donated ${C.DONATE} to ${n}. Fame +${f}`, stayOk: 'You stayed the night in the monks\' quarters.', monk: 'Monk' };
  const ofCity = id => Object.keys(T).find(k => T[k].city === id);

  // ---- 그림·건물 등록 ----
  function reg() {
    if (typeof BUILD === 'undefined') return false;
    for (const [id, t] of Object.entries(T)) {
      BUILD[id] = { n: t.n, roof: 'giwa', w: 2.4, h: 32, wall: '#d8c9a6', rc: '#3b4250', spr: id, inn: id.replace('tp_', 'tp_') , d: t.d };
      if (typeof BSPAN !== 'undefined') BSPAN[id] = C.SPAN;
      if (typeof loadImg === 'function') { loadImg(id, 'img/' + id + '.webp'); loadImg('in_' + id, 'img/in_' + id + '.webp'); }
    }
    return true;
  }
  if (!reg()) { let n = 0; const iv = setInterval(() => { if (reg() || ++n > 80) clearInterval(iv); }, 250); }

  // ---- 고을 화면에 세우기: 사거리에서 가장 먼 빈 자리(사냥터 모서리 빼고) ----
  if (typeof townLayout === 'function') {
    const _tl = townLayout;
    townLayout = function (city) {
      const R = _tl.apply(this, arguments);
      try {
        const id = city && ofCity(city.id); if (!id) return R;
        const objs = R && R.objs ? R.objs : R; if (!Array.isArray(objs) || objs.some(o => o.type === 'b' && o.id === id)) return R;
        const N = (typeof TOWN !== 'undefined' && TOWN.N) || 15; const cc = Math.floor(N / 2) + 0.5;
        const B = objs.filter(o => o.type === 'b'); const cand = [];
        for (let x = 1.6; x <= N - 1.6; x += 0.5) for (let y = 1.6; y <= N - 1.6; y += 0.5) {
          if (x < 3.6 && y < 3.6) continue;                       // 사냥터
          if (city.port && x > N - 3) continue;                   // 바다
          if (R.road && R.road.has(Math.floor(x) + ',' + Math.floor(y))) continue;
          if (B.every(o => Math.hypot(o.gx - x, o.gy - y) >= C.MIN_GAP)) cand.push([x, y]);
        }
        if (!cand.length) return R;
        cand.sort((a, b) => Math.hypot(b[0] - cc, b[1] - cc) - Math.hypot(a[0] - cc, a[1] - cc)); // 바깥 먼저
        const [sx, sy] = cand[0];
        const keep = objs.filter(o => !((o.type === 'h' || o.type === 't') && Math.hypot(o.gx - sx, o.gy - sy) < C.CLEAR_R));
        keep.push({ type: 'b', id, gx: sx, gy: sy });
        if (R && R.objs) R.objs = keep; else { objs.length = 0; objs.push(...keep); }
      } catch (e) { console.error('[temple] layout', e); }
      return R;
    };
  }

  // ---- 할 일 ----
  const mKey = () => (G.y || 0) * 12 + (G.m || 0);
  if (typeof bActions === 'function') {
    const _ba = bActions;
    bActions = function (id, c) {
      if (!T[id]) return _ba.apply(this, arguments);
      const t = T[id]; const p = G.p; const A = [];
      G.tpPray = G.tpPray || {};
      const prayed = G.tpPray[id] === mKey();
      A.push({ l: L.pray, day: 1, dis: prayed, note: prayed ? L.prayed : '', fn: async () => {
        G.tpPray[id] = mKey(); p.fame = (p.fame || 0) + C.PRAY_FAME; if (typeof closeWin === 'function') closeWin();
        await say(L.prayOk(t.n)); if (typeof passDays === 'function') await passDays(1); if (typeof refresh === 'function') refresh(); } });
      A.push({ l: L.donate, dis: (p.money || 0) < C.DONATE, fn: async () => {
        if ((p.money || 0) < C.DONATE) return say(L.noMoney);
        p.money -= C.DONATE; p.fame = (p.fame || 0) + C.DONATE_FAME; c.mind = Math.min(100, (c.mind || 0) + C.DONATE_MIND);
        if (typeof closeWin === 'function') closeWin(); await say(L.donOk(t.n, C.DONATE_FAME)); if (typeof refresh === 'function') refresh(); } });
      A.push({ l: L.talk, day: 1, fn: async () => {
        if (typeof closeWin === 'function') closeWin();
        const line = t.talk[Math.floor(Math.random() * t.talk.length)];
        await say(line, { n: L.monk }); if (typeof passDays === 'function') await passDays(1); } });
      A.push({ l: L.stay, day: 1, fn: async () => {
        if (typeof closeWin === 'function') closeWin();
        p.sta = Math.min(p.st.hp, (p.sta || 0) + Math.ceil(p.st.hp / 3));
        await say(L.stayOk); if (typeof passDays === 'function') await passDays(1); if (typeof refresh === 'function') refresh(); } });
      return A;
    };
  }

  // ---- 들어간 기록 (단종 과제가 본다) ----
  if (typeof openBuilding === 'function') {
    const _ob = openBuilding;
    openBuilding = function (id) {
      try { if (T[id] && typeof G !== 'undefined' && G) { G.visitBld = G.visitBld || {}; G.visitBld[id] = 1; } } catch (e) {}
      return _ob.apply(this, arguments);
    };
  }
  window.TEMPLES = T;
})();
