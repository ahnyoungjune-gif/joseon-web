/* ==== grad1211.js (설계3 워커, 2026-12-11, 오너 결정 1211b·1211c) — 학자 공통 「대학원생」 ====
   설계: D:\조선입지전_새프로젝트\설계3\고고학자_1211\학자공통_대학원생.md (그대로).
   - 대상 직업 GRAD_TUNE.jobs(과학자 묶음 + 고고학자 + 선비). (「초보 발굴 자격」은 오너 1211 결정으로 넣지 않음)
   - 모집: 서원(academy)·신식 학당(school) [대학원생 모집]. 품삯 이름은 화면에 그대로 「최저시급」(글 키 grad_wage).
   - 품삯 올림 0~4단계(×1·1.5·2·3·4), 충성·학년(레벨)·졸업·떠남, 투덜 대사 10줄(grad_l01~10, 7일 안 같은 줄 안 나옴, 하루 1줄).
   - API(다른 직업이 한 줄로 붙음): GRAD1211.mul('speed'|'safe', job) · GRAD1211.add('find'|'research', job) · GRAD1211.work(job, days) · GRAD1211.say(key)
     공학자(설계4): 일수 ÷ mul('speed','eng'), 성공률 + add('research','eng') 뒤 pMax 95, 실패 손실 × mul('safe','eng'). 저장은 G.p.grad1211 만(bp1211 에 안 넣음).
   - 저장 G.p.grad1211 (옛 저장엔 없음 → 처음 쓸 때 기본값, 이주 없음). 숫자는 모두 [게임 설정] = GRAD_TUNE 한 곳.
   - 글: ko + en(그 밖 언어는 영어). 26개 언어 표는 설계3\고고학자_1211\번역목록_고고학자.md.
   - 체험판(window.DEMO)에서는 아무것도 하지 않는다(오너 1211: 체험판은 2회차 직업 없음). 끄기: ?grad1211=0 */
(function () {
  'use strict';
  try { if (/[?&]grad1211=0/.test(location.search)) return; } catch (e) { }
  if (window.GRAD1211 || window.DEMO) return;

  const GRAD_TUNE = window.GRAD_TUNE = {
    jobs: ['chem', 'phys', 'eng', 'craft', 'physio', 'bio', 'animal', 'agri', 'natural', 'arch', 'scholar'],
    wage: 0.5,                         // 최저시급 = 하루 0.5냥(30일 = 15냥) — 공방 일꾼 월 4+기술/10냥의 윗줄
    payMul: [1, 1.5, 2, 3, 4], loyT: [50, 60, 70, 80, 90], eff: [0, 0.05, 0.10, 0.15, 0.20],
    base: { speed: 0.08, find: 4, research: 3, safe: 0.10 },      // 1명·레벨 1 (find·research 는 %p)
    cap: { speed: 0.60, find: 20, research: 15, safe: 0.40 },
    lvMul: [1, 1.25, 1.5, 1.75, 2.0], lvAt: [60, 150, 300, 500],
    capFame: [25, 50, 100], capMax: 5,
    hireDays: 30,                      // 계약금 = 최저시급 × 30
    loyStep: 10, raiseBonus: 10, cutLoss: 15, oweLoss: 20,
    poach: 0.10 / 12,                  // 충성 <40 이면 해마다 10% (달마다 나눔)
    injure: 0.30,                      // 발굴 무너짐 때 중상으로 떠날 확률
    sayCool: 7, bubbleMs: 3000, callSir: false
  };

  const LG = () => { try { return (window.M23 && M23.LG) || window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  const T = {
    grad_title: ['대학원생', 'Grad students'],
    grad_lab: ['연구실', 'Lab'],
    grad_wage: ['최저시급', 'Minimum wage'],
    grad_wage_n: ['최저시급 ×{0}', 'Minimum wage ×{0}'],
    grad_hire: ['대학원생 모집', 'Recruit grad students'],
    grad_pay: ['이번 달 최저시급 {0}냥', 'This month’s minimum wage: {0} nyang'],
    grad_raise: ['최저시급 올려 주기', 'Raise the minimum wage'],
    grad_cut: ['깎기', 'Cut'],
    grad_grad: ['졸업시키기', 'Let them graduate'],
    grad_keep: ['더 붙잡기', 'Keep them longer'],
    grad_left: ['{0} 학생이 연구실을 떠났다.', '{0} has left the lab.'],
    grad_loyal: ['충성', 'Loyalty'],
    grad_lv: ['학년', 'Year'],
    grad_lvN: ['석사 1년|석사 2년|박사 1년|박사 2년|박사 수료', 'MA year 1|MA year 2|PhD year 1|PhD year 2|PhD candidate'],
    grad_postdoc: ['박사후연구원', 'Postdoc'],
    grad_l01: ['교수님, 제 논문은 언제 봐 주세요…?', 'Professor, when will you look at my thesis…?'],
    grad_l02: ['오늘도 밤샘이네요.', 'Another all-nighter, then.'],
    grad_l03: ['이 흙, 아까 그 흙이랑 같은 흙 아닌가요?', 'Isn’t this the same dirt as the dirt before?'],
    grad_l04: ['제가 찾았는데요… 아, 교수님이 찾으신 걸로 할게요.', 'I found it… oh, let’s say you found it, Professor.'],
    grad_l05: ['붓질 천 번째… 손목이 제 것이 아닌 것 같아요.', 'Brush stroke number one thousand… my wrist isn’t mine anymore.'],
    grad_l06: ['실험은 망했지만 데이터는 남았습니다.', 'The experiment failed, but we still have the data.'],
    grad_l07: ['최저시급이라도 주시는 게 어디예요.', 'At least you pay minimum wage.'],
    grad_l08: ['저… 이번 달 최저시급이 아직…', 'Um… this month’s minimum wage hasn’t come yet…'],
    grad_l09: ['교수님, 평생 따르겠습니다! (이번 학기까지는)', 'Professor, I’ll follow you for life! (Until this semester ends.)'],
    grad_l10: ['저 다른 연구실로 가요. 그동안 감사했습니다.', 'I’m moving to another lab. Thank you for everything.'],
    grad_sir: ['교수님', 'Professor'],
    grad_none: ['아직 대학원생이 없다. 서원·신식 학당에서 모집할 수 있다.', 'No grad students yet. Recruit them at an academy or a modern school.'],
    grad_cap: ['정원 {0}/{1}명', 'Seats {0}/{1}'],
    grad_full: ['정원이 찼다.', 'All seats are taken.'],
    grad_onlyJob: ['학자 직업만 대학원생을 둘 수 있다.', 'Only scholar professions can take grad students.'],
    grad_cand: ['찾아온 학생들 · 계약금 {0}냥', 'Applicants · signing fee {0} nyang'],
    grad_take: ['받기', 'Take'],
    grad_noMoney: ['돈이 모자라다.', 'Not enough money.'],
    grad_hired: ['{0} 학생이 연구실에 들어왔다.', '{0} joined the lab.'],
    grad_owe: ['체불 {0}달', 'Unpaid {0} mo'],
    grad_trait: ['성실|꼼꼼|덤벙|불평 많음', 'diligent|meticulous|clumsy|complainer'],
    grad_fx: ['효과: 작업 속도 +{0}% · 발견 +{1}%p · 연구 성공률 +{2}%p · 손상 −{3}%', 'Effect: work speed +{0}% · finds +{1}pp · research success +{2}pp · damage −{3}%'],
    grad_graduated: ['{0} 학생이 졸업해 독립 학자가 되었다. 해마다 논문을 보내 온다.', '{0} graduated and became an independent scholar who sends a paper every year.'],
    grad_paper: ['졸업생 {0}의 논문이 나왔다. 명성 +{1}', 'Alumnus {0} published a paper. Fame +{1}'],
    grad_lvUp: ['{0} 학생 진급: {1}', '{0} promoted: {1}'],
    grad_hurt: ['무너진 흙에 다친 {0} 학생이 연구실을 떠났다.', '{0} was hurt in the collapse and left the lab.'],
    grad_poached: ['다른 학자가 {0} 학생을 데려갔다.', 'Another scholar lured {0} away.'],
    grad_close: ['닫기', 'Close'],
    grad_note: ['품삯은 달마다 낸다. 올려 주면 충성이 오르고 일을 더 잘한다. 숫자는 게임 설정이며 실제 임금이 아니다.', 'Wages are paid monthly. Raising them builds loyalty and efficiency. Numbers are game settings, not real wages.']
  };
  const tr = (k, ...a) => { const v = T[k]; if (!v) return k; let s = LG() === 'ko' ? v[0] : v[1]; a.forEach((x, i) => { s = s.split('{' + i + '}').join(x); }); return s; };
  const trA = (k, i) => tr(k).split('|')[i] || '';
  const hasG = () => typeof G !== 'undefined' && G && G.p;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fm = n => (typeof fmt === 'function' ? fmt(n) : String(n));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const jobOk = j => GRAD_TUNE.jobs.includes(j);
  const myJob = () => { try { return jobOk(G.p.prof) ? G.p.prof : null; } catch (e) { return null; } };

  /* ---------- 저장 ---------- */
  function S() {
    const p = G.p; let s = p.grad1211;
    if (!s || typeof s !== 'object') s = p.grad1211 = {};
    if (s.v !== 1) s.v = 1;
    if (!Array.isArray(s.list)) s.list = [];
    if (!Array.isArray(s.alumni)) s.alumni = [];
    if (!Array.isArray(s.log)) s.log = [];
    if (!s.pay) s.pay = { y: G.y, m: G.m };
    if (!s.lastSay) s.lastSay = {};
    if (s.seq == null) s.seq = 1;
    return s;
  }
  function cap() {
    if (!hasG()) return 0; if (!jobOk(G.p.prof)) return 0;
    let n = 1; for (const f of GRAD_TUNE.capFame) if ((G.p.fame || 0) >= f) n++;
    try { const home = (G.p.home || []).concat([G.p.city]); if (home.some(id => { const c = G.cities[id]; return c && c.bld && (c.bld.includes('academy') || c.bld.includes('school')); })) n++; } catch (e) { }
    return Math.min(GRAD_TUNE.capMax, n);
  }

  /* ---------- 효과 ---------- */
  function one(g, kind) {
    const b = GRAD_TUNE.base[kind] || 0; const lv = GRAD_TUNE.lvMul[clamp((g.lv || 1) - 1, 0, 4)];
    const ly = g.loyal < 30 ? 0.5 : g.loyal > 70 ? 1.2 : 1; const ef = 1 + (GRAD_TUNE.eff[clamp(g.pay || 0, 0, 4)] || 0);
    return b * lv * ly * ef;
  }
  function sum(kind, job) {
    if (!hasG()) return 0; const j = myJob(); if (!j || (job && job !== j)) return 0;
    let v = 0; for (const g of S().list) v += one(g, kind);
    return Math.min(GRAD_TUNE.cap[kind] || 0, v);
  }
  const mul = (kind, job) => kind === 'safe' ? 1 - sum('safe', job) : 1 + sum(kind, job);   // speed: 일수 ÷ / 하루 칸 × · safe: 손실 ×
  const add = (kind, job) => sum(kind, job);                                                 // %p

  /* ---------- 말풍선(소리 없음) ---------- */
  function bubble(text, who) {
    try {
      const host = document.getElementById('arch1211-board') || document.body;
      let b = document.getElementById('grad1211-bub');
      if (!b) { b = document.createElement('div'); b.id = 'grad1211-bub'; }
      b.style.cssText = 'position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:9999;max-width:min(80vw,420px);background:#fff8e6;color:#2a1b0c;border:2px solid #8a6a3a;border-radius:14px;padding:8px 14px;font:600 14px "Gowun Batang",serif;box-shadow:0 4px 14px #0008;pointer-events:none;text-align:center';
      b.textContent = (who ? who + ': ' : '') + text; document.body.appendChild(b); void host;
      // 1211 master 검수: 연구실 창이 열려 있으면 아래 안내 문구를 가리지 않게, 말한 학생 줄의 오른쪽 위(이름 줄 빈자리)에 붙임
      const place = () => {
        try {
          const rows = [...document.querySelectorAll(".grad-row")].filter(r => r.offsetParent !== null); if (!rows.length || !b.isConnected) return;
          const row = rows.find(r => { const n = r.querySelector("b"); return who && n && n.textContent === who; });
          const vis = el => { const q = el.getBoundingClientRect(); return q.height > 0 && q.top >= 0 && q.bottom <= innerHeight; };
          if (row && vis(row)) {
            const q = row.getBoundingClientRect();
            Object.assign(b.style, { left: "auto", bottom: "auto", transform: "none", top: Math.round(q.top + 3) + "px", right: Math.round(innerWidth - q.right + 8) + "px", maxWidth: Math.round(q.width * 0.55) + "px", font: "600 13px \"Gowun Batang\",serif", padding: "3px 10px", borderRadius: "10px" });
          } else {
            const note = [...document.querySelectorAll(".grad-note")].find(x => x.offsetParent !== null); if (!note) return;
            const q = note.getBoundingClientRect(); const box = note.closest(".win-body, .win, #win") || note.parentElement; const t = box ? box.getBoundingClientRect().top : 0;
            Object.assign(b.style, { bottom: "auto", top: Math.round(Math.max(t + 4, q.top - b.offsetHeight - 8)) + "px" });
          }
        } catch (e) { }
      };
      place(); setTimeout(place, 0); setTimeout(place, 80);
      clearTimeout(b._t); b._t = setTimeout(() => { try { b.remove(); } catch (e) { } }, GRAD_TUNE.bubbleMs);
    } catch (e) { }
  }
  function say(key, force) {
    if (!hasG()) return false; const s = S(); if (!s.list.length && key !== 'grad_l10') return false;
    const d = G.p.days || 0; if (!force) { if (s.sayDay === d) return false; if (s.lastSay[key] != null && d - s.lastSay[key] < GRAD_TUNE.sayCool) return false; }
    s.lastSay[key] = d; s.sayDay = d;
    let line = tr(key); if (GRAD_TUNE.callSir && LG() === 'ko') line = line.split('교수님').join('스승님');
    const g = s.list[Math.floor(Math.random() * s.list.length)];
    bubble(line, g ? g.n : ''); return true;
  }

  /* ---------- 이름 ---------- */
  const NM = { sur: ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '홍', '유'],
    surEn: ['Kim', 'Lee', 'Park', 'Choi', 'Jeong', 'Kang', 'Jo', 'Yun', 'Jang', 'Im', 'Han', 'O', 'Seo', 'Sin', 'Gwon', 'Hwang', 'An', 'Song', 'Hong', 'Yu'],
    m: [['도윤', 'Doyun'], ['서준', 'Seojun'], ['경수', 'Gyeongsu'], ['명철', 'Myeongcheol'], ['재희', 'Jaehui'], ['영훈', 'Yeonghun'], ['상민', 'Sangmin'], ['태석', 'Taeseok']],
    f: [['서연', 'Seoyeon'], ['지우', 'Jiu'], ['옥분', 'Okbun'], ['순이', 'Suni'], ['은정', 'Eunjeong'], ['미란', 'Miran'], ['보람', 'Boram'], ['하린', 'Harin']] };
  function newName() { const i = Math.floor(Math.random() * NM.sur.length); const sx = Math.random() < 0.5 ? 'm' : 'f'; const g = NM[sx][Math.floor(Math.random() * NM[sx].length)];
    return { n: LG() === 'ko' ? NM.sur[i] + g[0] : g[1] + ' ' + NM.surEn[i], sx }; }

  /* ---------- 모집 ---------- */
  function hireFee() { return Math.round(GRAD_TUNE.wage * GRAD_TUNE.hireDays); }
  function candidates() {
    const f = G.p.fame || 0, n = f >= 60 ? 3 : f >= 20 ? 2 : 1, out = [];
    for (let i = 0; i < n; i++) { const nm = newName(); out.push({ n: nm.n, sx: nm.sx, lv: Math.random() < 0.15 ? 2 : 1, trait: Math.floor(Math.random() * 4) }); }
    return out;
  }
  function hireWin() {
    if (!hasG()) return; const j = myJob(); if (!j) { toast(tr('grad_onlyJob')); return; }
    const s = S(), c = cap(); if (s.list.length >= c) { toast(tr('grad_full')); return; }
    const cs = candidates(), fee = hireFee();
    openWin(tr('grad_hire'), `<p class="sub">${esc(tr('grad_cand', fm(fee)))} · ${esc(tr('grad_cap', s.list.length, c))}</p>
      <div class="acts">${cs.map((g, i) => `<button class="act" data-gh="${i}"><span>${esc(g.n)} · ${esc(trA('grad_lvN', g.lv - 1))}</span><small>${esc(trA('grad_trait', g.trait))} · ${esc(tr('grad_wage'))}</small><em>${esc(tr('grad_take'))}</em></button>`).join('')}</div>`, w => {
      w.querySelectorAll('[data-gh]').forEach(b => b.addEventListener('click', () => {
        const g = cs[+b.dataset.gh]; if (G.p.money < fee) { toast(tr('grad_noMoney')); return; }
        if (S().list.length >= cap()) { toast(tr('grad_full')); return; }
        G.p.money -= fee; const xp0 = g.lv >= 2 ? GRAD_TUNE.lvAt[0] : 0;
        S().list.push({ id: 'g' + (s.seq++), n: g.n, sx: g.sx, job: j, lv: g.lv, xp: xp0, loyal: 50, pay: 0, trait: g.trait, owe: 0, low: 0, y0: G.y, m0: G.m, last: {} });
        toast(tr('grad_hired', g.n)); try { closeWin(); } catch (e) { } try { refresh(); } catch (e) { }
      }));
    });
  }

  /* ---------- 연구실 창 ---------- */
  function labWin() {
    if (!hasG()) return; const s = S(), c = cap();
    const sumTxt = tr('grad_fx', Math.round(sum('speed') * 100), Math.round(sum('find')), Math.round(sum('research')), Math.round(sum('safe') * 100));
    const rows = s.list.map((g, i) => {
      const w = g.post ? tr('grad_postdoc') + ' · ' + tr('grad_wage_n', 3) : (g.pay ? tr('grad_wage_n', GRAD_TUNE.payMul[g.pay]) : tr('grad_wage'));
      return `<div class="grad-row" style="border:1px solid #8a6a3a55;border-radius:8px;padding:6px 8px;margin:6px 0">
        <b>${esc(g.n)}</b> · ${esc(g.post ? tr('grad_postdoc') : trA('grad_lvN', clamp(g.lv - 1, 0, 4)))} · <small>${esc(trA('grad_trait', g.trait || 0))}</small>
        <div style="display:flex;align-items:center;gap:6px;margin:4px 0"><small>${esc(tr('grad_loyal'))}</small><div style="flex:1;height:8px;background:#0003;border-radius:4px"><div style="width:${clamp(g.loyal, 0, 100)}%;height:100%;background:${g.loyal < 30 ? '#b3261e' : g.loyal > 70 ? '#3a7a3a' : '#c9a24a'};border-radius:4px"></div></div><small>${Math.round(g.loyal)}</small></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><button class="mini-btn" data-gc="${i}"${g.pay <= 0 || g.post ? ' disabled' : ''}>${esc(tr('grad_cut'))}</button>
          <span class="grad-wage" style="font-weight:700">「${esc(w)}」 · ${esc(tr('grad_pay', fm(Math.round(GRAD_TUNE.wage * 30 * (g.post ? 3 : GRAD_TUNE.payMul[g.pay])))))}${g.owe ? ' · ' + esc(tr('grad_owe', g.owe)) : ''}</span>
          <button class="mini-btn" data-gr="${i}"${g.pay >= 4 || g.post ? ' disabled' : ''}>${esc(tr('grad_raise'))}</button></div></div>`;
    }).join('');
    openWin(tr('grad_lab') + ' · ' + tr('grad_title'), `<p class="sub">${esc(tr('grad_cap', s.list.length, c))} · ${esc(sumTxt)}</p>${rows || `<p>${esc(tr('grad_none'))}</p>`}<p class="note grad-note" style="font-size:12px">${esc(tr('grad_note'))}</p>`, w => {
      w.querySelectorAll('[data-gr]').forEach(b => b.addEventListener('click', () => { raise(+b.dataset.gr, 1); labWin(); }));
      w.querySelectorAll('[data-gc]').forEach(b => b.addEventListener('click', () => { raise(+b.dataset.gc, -1); labWin(); }));
    });
  }
  function raise(i, d) {
    const g = S().list[i]; if (!g || g.post) return false; const np = clamp((g.pay || 0) + d, 0, 4); if (np === g.pay) return false;
    g.pay = np; if (d > 0) { g.loyal = clamp(g.loyal + GRAD_TUNE.raiseBonus, 0, 100); say('grad_l09', true); } else g.loyal = clamp(g.loyal - GRAD_TUNE.cutLoss, 0, 100);
    return true;
  }

  /* ---------- 떠남·성장 ---------- */
  function leave(g, why) {
    const s = S(); const i = s.list.indexOf(g); if (i < 0) return; s.list.splice(i, 1);
    s.log.push({ n: g.n, lv: g.lv, y: G.y, m: G.m, why }); if (s.log.length > 60) s.log.splice(0, s.log.length - 60);
    const msg = why === 'hurt' ? tr('grad_hurt', g.n) : why === 'poach' ? tr('grad_poached', g.n) : tr('grad_left', g.n);
    bubble(tr('grad_l10'), g.n); try { G.news.push('!' + msg); toast(msg, 4000); } catch (e) { }
  }
  async function work(job, days) {
    if (!hasG()) return; const j = myJob(); if (!j || (job && job !== j)) return;
    const s = S(); if (!s.list.length) return; days = Math.max(0, +days || 0);
    const dnow = G.p.days || 0; if (s.lastWork !== dnow) s.streak = s.lastWork === dnow - 1 ? (s.streak || 0) + 1 : 1; s.lastWork = dnow;
    if (s.streak > 3) say('grad_l02'); else if (Math.random() < 0.10) say('grad_l01');
    for (const g of s.list.slice()) {
      if (g.post) continue;
      g.xp = (g.xp || 0) + days * (g.trait === 0 ? 1.2 : 1);
      let lv = 1; for (const a of GRAD_TUNE.lvAt) if (g.xp >= a) lv++; lv = Math.min(5, lv);
      if (lv > (g.lv || 1)) { g.lv = lv; try { G.news.push('!' + tr('grad_lvUp', g.n, trA('grad_lvN', lv - 1))); } catch (e) { } if (lv >= 5 && !g.asked) { g.asked = 1; await gradAsk(g); } }
    }
  }
  async function gradAsk(g) {
    try {
      const k = await ask(`${g.n} · ${trA('grad_lvN', 4)}`, [tr('grad_keep'), tr('grad_grad')]);   // 왼쪽 붙잡기 · 오른쪽 졸업
      if (k === 1) { const s = S(); s.list.splice(s.list.indexOf(g), 1); s.alumni.push({ n: g.n, y: G.y, field: g.job }); try { G.news.push('!' + tr('grad_graduated', g.n)); } catch (e) { } }
      else { g.post = 1; g.loyal = clamp(g.loyal - 10, 0, 100); }
    } catch (e) { }
  }
  function injure() { const s = S(); if (!s.list.length) return null; if (Math.random() >= GRAD_TUNE.injure) return null; const g = s.list[Math.floor(Math.random() * s.list.length)]; leave(g, 'hurt'); return g; }

  /* ---------- 달마다: 품삯·충성 ---------- */
  function monthTick() {
    if (!hasG() || !G.p.grad1211) return; const s = S();
    const key = G.y * 12 + G.m; if (s._mk === key) return; s._mk = key;
    for (const a of s.alumni) { if (a.lastY === G.y || G.m !== 1) continue; a.lastY = G.y; G.p.fame = (G.p.fame || 0) + 3; try { G.news.push('!' + tr('grad_paper', a.n, 3)); } catch (e) { } }
    if (!s.list.length) return;
    let total = 0; for (const g of s.list) total += Math.round(GRAD_TUNE.wage * 30 * (g.post ? 3 : GRAD_TUNE.payMul[g.pay || 0]));
    const paid = (G.p.money || 0) >= total;
    if (paid) { G.p.money -= total; try { G.news.push(tr('grad_pay', fm(total))); } catch (e) { } }
    for (const g of s.list.slice()) {
      const tgt = g.post ? 60 : GRAD_TUNE.loyT[g.pay || 0];
      if (paid) { g.owe = 0; if (g.loyal < tgt) g.loyal = Math.min(tgt, g.loyal + GRAD_TUNE.loyStep); else if (g.loyal > tgt) g.loyal = Math.max(tgt, g.loyal - GRAD_TUNE.loyStep); }
      else { g.owe = (g.owe || 0) + 1; g.loyal = clamp(g.loyal - GRAD_TUNE.oweLoss, 0, 100); }
      g.low = g.loyal < 20 ? (g.low || 0) + 1 : 0;
      if (g.owe >= 2 || g.low >= 2) { leave(g, g.owe >= 2 ? 'owe' : 'loyal'); continue; }
      if (g.loyal < 40 && Math.random() < GRAD_TUNE.poach) { leave(g, 'poach'); continue; }
    }
    if (!paid && s.list.length) say('grad_l08', true);
    else if (paid && s.list.some(g => !g.pay) && Math.random() < 0.20) say('grad_l07', true);
  }
  if (typeof monthly === 'function' && window.M23 && M23.wrap) M23.wrap('monthly', f => function () { const r = f.apply(this, arguments); try { monthTick(); } catch (e) { console.error('[grad1211]', e); } return r; });
  else if (typeof monthly === 'function') { const _m = monthly; window.monthly = monthly = function () { const r = _m.apply(this, arguments); try { monthTick(); } catch (e) { } return r; }; }

  /* ---------- 연구 속도: 학자의 연구 일수 ÷ speed ---------- */
  if (typeof researchRate === 'function' && window.M23 && M23.wrap) M23.wrap('researchRate', f => function () { const v = f.apply(this, arguments); try { return v * mul('speed', G.p.prof); } catch (e) { return v; } });

  /* ---------- 건물 단추 ---------- */
  if (window.M23 && M23.wrap) M23.wrap('bActions', f => function (id, c) {
    const A = f.apply(this, arguments);
    try {
      if (!Array.isArray(A) || !hasG()) return A;
      if ((id === 'academy' || id === 'school') && myJob()) A.push({ l: tr('grad_hire'), fn: () => hireWin(), note: tr('grad_cap', S().list.length, cap()) + ' · ' + tr('grad_wage') });
    } catch (e) { console.error('[grad1211]', e); }
    return A;
  });
  /* 개인 메뉴에 「연구실」 — 학자 직업만 */
  function addBtn() {
    try {
      if (!hasG() || typeof COMMAND_DOM === 'undefined' || !COMMAND_DOM.personal || typeof commandButton !== 'function') return;
      const per = COMMAND_DOM.personal, have = per.querySelector('.grad1211');
      if (!myJob()) { if (have) have.remove(); return; }
      if (have) return; const b = commandButton(tr('grad_lab'), () => labWin()); b.classList.add('grad1211'); per.appendChild(b);
    } catch (e) { }
  }
  if (window.M23 && Array.isArray(M23.after)) M23.after.push(addBtn); else setInterval(addBtn, 1500);

  window.GRAD1211 = { TUNE: GRAD_TUNE, S: () => S(), cap, mul, add, work, say, bubble, injure, hireWin, labWin, raise, monthTick, myJob, tr };
})();
