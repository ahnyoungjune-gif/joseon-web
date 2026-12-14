/* ==== bangja1210.js (12/10 오너): 사냥터 옆 오두막 — 방자·방년이 중 고른 한 명 · 고용(가짜 결제) 흐름 · 이어하기 인사 ====
   대사: hire_dialogue1210.js (설계4 1210a). 그림은 그림봇 → 지금은 초가 그림(cho1) 자리표시(BANGJA1210.spr).
   저장: localStorage 'bangjaHire1210'(고른 한 명 등, 게임 저장 칸과 분리) · 'bangja-pick'(고른 한 명, 새 게임에서만 다시 고름) · 'bangjaEnt1210'(유료 토큰 — 지금은 시험용)
   실제 결제·로그인 없음. 시험: 주소 ?test=bangjapaid(유료) · BangjaBilling 으로 실제 결제 플러그인 연결(없으면 가짜 결제창) */
(function () {
  'use strict';
  const H = window.HIRE1210, KEY = 'bangjaHire1210', ENT = 'bangjaEnt1210';
  const B = window.BANGJA1210 = { id: 'bangja', n: '오두막', spr: 'cho1', span: 1.7, gx: 1.0, gy: 3.7, hook: null, name: { bangja: '방자', bangnyeon: '방년이' }, voiceDir: 'snd/hire1210/' };
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const load = () => { let s = {}; try { s = JSON.parse(ls.get(KEY) || '{}'); } catch (e) { } return Object.assign({ v: 1, companion: null, visits: 0, nextBundle: 0, offers: 0, declines: 0, lastOfferVisit: -9, lastOfferDay: '', lastOfferId: '', declineIdx: 0, offerStopped: false, age: null, wasPaid: false }, s); };
  const save = s => ls.set(KEY, JSON.stringify(s));
  B.state = load; B.resetPick = () => { const s = load(); s.companion = null; s.nextBundle = 0; save(s); ls.set('bangja-pick', ''); };   // 새 게임에서만 호출
  const isPaid = () => window.BANGJA_PAID === true || /[?&]test=bangjapaid/.test(location.search) || !!ls.get(ENT);
  B.paid = isPaid;
  const L = id => H.lines[id], one = (sp, kind, n) => kindsOf(sp, kind)[n || 0];   // id 까지 있어야 speak 가 말함
  const kindsOf = (sp, kind) => Object.entries(H.lines).filter(([, l]) => l.s === sp && l.k === kind).map(([id, l]) => ({ id, ...l }));
  const kstDay = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

  if (typeof BUILD === 'object') BUILD[B.id] = { n: B.n, w: 1.4, h: 1, spr: B.spr, wall: '#b59a6a', roof: 'thatch', rc: '#a08a4a' };
  if (typeof BSPAN === 'object') BSPAN[B.spr] = BSPAN[B.spr] || B.span;
  if (typeof townLayout === 'function') {
    const _tl = townLayout;
    townLayout = function (city) {
      const R = _tl.apply(this, arguments);
      try { R.objs = R.objs.filter(o => !((o.type === 'h' || o.type === 't') && Math.abs(o.gx - B.gx) < 0.9 && Math.abs(o.gy - B.gy) < 0.9)); R.objs.push({ type: 'b', id: B.id, gx: B.gx, gy: B.gy }); } catch (e) { console.error('[bangja1210]', e); }
      return R;
    };
  }

  // ---- 화면 가운데 선택 상자(왼쪽 = 물러남·취소, 오른쪽 = 진행) ----
  function modal(title, body, buttons, note) {
    return new Promise(res => {
      const o = document.createElement('div'); o.className = 'bangja-modal';
      o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,6,3,.62);display:flex;align-items:center;justify-content:center;font-family:"Gowun Batang",serif';
      o.innerHTML = '<div style="width:min(420px,88vw);background:#2a1a10;border:2px solid #c9a24a;border-radius:10px;padding:22px 20px;color:#f3e7c9;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.6)">'
        + (title ? '<div style="font-size:20px;font-weight:700;margin-bottom:8px">' + title + '</div>' : '') + '<div class="bj-body" style="font-size:15px;line-height:1.5;margin-bottom:14px">' + body + '</div>'
        + (note ? '<div style="font-size:12px;opacity:.7;margin-bottom:14px">' + note + '</div>' : '')
        + '<div style="display:flex;justify-content:space-between;gap:12px">' + buttons.map((b, i) => '<button data-k="' + b.key + '" style="flex:1;padding:11px;background:' + (i === buttons.length - 1 ? '#a8452f' : '#3b2a1d') + ';color:#f3e7c9;border:1px solid ' + (i === buttons.length - 1 ? '#e9c46a' : '#8a6a3a') + ';border-radius:6px;font-size:16px;cursor:pointer">' + b.label + '</button>').join('') + '</div></div>';
      document.body.appendChild(o);
      o.querySelectorAll('button').forEach(b => b.onclick = () => { o.remove(); res(b.dataset.k); });
      o.querySelectorAll('[data-link]').forEach(a => a.onclick = e => { e.preventDefault(); o.remove(); res('link'); });
    });
  }
  const modalX = modal;
  const voice = (id, sp) => { try { const a = new Audio(B.voiceDir + sp + '/ko/' + id + '.mp3'); const v = (window.SND && SND.vol && typeof SND.vol.vo === 'number') ? SND.vol.vo : 0.5; a.volume = Math.max(0, Math.min(1, v)); a.onerror = () => { }; const p = a.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } };   // 더빙 파일 자리(없으면 조용)
  const speak = async (id) => { const l = L(id); if (!l) return; voice(id, l.s); await say(B.name[l.s] + ': ' + l.t); };

  // ---- 판 구분(결제 수단만 다름): window.BANGJA_PLATFORM = 'android'(구글 플레이) | 'pc'(Steam) | 'demo'(체험판·itch: 결제 없음) ----
  const platform = () => window.BANGJA_PLATFORM || 'android';
  const provider = () => (window.BangjaBilling && BangjaBilling.provider) || (platform() === 'pc' ? 'steam' : 'google');
  B.platform = platform; B.provider = provider;
  // 고른 한 명은 세이브(G.p)에 'bangja-pick' 으로, 결제(이용권)는 기기/계정 저장소 bangjaEnt1210 에 — 새 게임은 결제 그대로, 고르기만 새로
  const gp = () => (typeof G !== 'undefined' && G && G.p) || {};
  const getPick = () => gp()['bangja-pick'] || null;
  const setPick = k => { if (typeof G !== 'undefined' && G && G.p) G.p['bangja-pick'] = k; ls.set('bangja-pick', k); };
  B.getPick = getPick;
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  async function choose(s, paidAccount) {   // 오두막 문 앞 선택지(화면 정중앙). 결제 전엔 누를 때마다 다시, 결제한 계정의 새 게임에선 고른 즉시 고정
    const cp = H.ui.companion_pick, ch = cp.choices;
    const k = await modal('', '누구를 만나고 싶으십니까?', ch.map(x => ({ key: x.key, label: x.label })), paidAccount ? cp.hint_paid : (platform() === 'demo' ? cp.hint_demo : cp.hint));
    if (s.companion !== k) { s.companion = k; s.nextBundle = 0; } save(s);
    try { if (window.BangjaAgent && BangjaAgent.firstMeetName) await BangjaAgent.firstMeetName(k); } catch (e) { console.error('[bangja1210 name]', e); }   // 1213: 첫 만남 이름 짓기(bangja_agent1213.js)
    return k;
  }
  async function ageCheck(s) {
    if (s.age) return s.age; const a = H.ui.age_check;
    const k = await modal(a.title, a.body.replace('방자·방년이', B.name[s.companion] || '방자·방년이'), a.choices.map(x => ({ key: x.key, label: x.label }))); s.age = k; save(s); return k;
  }
  // 이어받기(연동) 입력 자리 — 안드로이드는 QR 을 찍는 쪽. 웹 가격·링크·결제 단추는 이 화면에 넣지 않는다. 실제 QR 읽기는 BangjaLink.scan 으로 연결(출시 단계).
  async function linkWin() {
    const k = await modal('이어받기(연동)', '다른 판(PC·체험판)에서 이미 고용하셨다면, 홈페이지 연동 페이지의 QR 코드를 이 기기로 찍어 주세요.<br>고용은 어느 판에서도 그대로 이어집니다.', [{ key: 'no', label: '닫기' }, { key: 'scan', label: 'QR 찍기' }], '※ 시험용 자리입니다. 실제 연동은 출시 단계에서 연결됩니다.');
    if (k !== 'scan') return 'cancel';
    if (window.BangjaLink && typeof BangjaLink.scan === 'function') { try { return await BangjaLink.scan(); } catch (e) { return 'error'; } }
    ls.set(ENT, JSON.stringify({ test: true, linked: true, at: Date.now() })); return 'ok';
  }
  // 결제: ① 결제창(3000냥(한 달에 3,000원)) ② 결제 확인 직전 고정 안내(정중앙 가장 큰 글) ③ 결제(실제 연동은 BangjaBilling.buy, 없으면 가짜)
  async function payWin(s) {
    const w = H.ui.pay_window_example, lock = H.ui.pay_lock_confirm, bl = H.ui.billing, name = B.name[s.companion];
    for (;;) {
      const body = '<div class="nopq1210" style="font-size:26px;color:#e9c46a;font-weight:700;margin-bottom:4px"><span>3000냥</span><span style="font-size:18px;color:#f3e7c9;font-weight:400;font-style:normal"><span>(</span><span>한 달에 3,000원</span><span>)</span></span></div>'
        + '<div style="font-size:13px;opacity:.85;margin-bottom:6px">' + w.real_money_line + '</div><div>' + w.body.replace('방자·방년이와', name + '와') + '</div><div style="font-size:13px;opacity:.85;margin-top:8px">' + (platform() === 'demo' ? '나중에 PC판을 사시면 그대로 이어집니다.' : '다른 판에서도 그대로 이어집니다.') + '</div>'
        + '<div style="margin-top:10px"><a href="#" data-link="1" style="color:#e9c46a;font-size:13px">이미 다른 판에서 고용하셨나요? 이어받기</a></div>';
      const k = await modalX(name + ' 고용 · AI 대화', body, [{ key: 'cancel', label: '닫기' }, { key: 'buy', label: platform() === 'demo' ? '결제하기' : bl.buy_label[provider()] }], '※ 시험용 가짜 결제 화면입니다. 실제 결제·로그인은 없습니다.');
      if (k === 'link') { const r = await linkWin(); if (r === 'ok') return 'ok'; continue; }
      if (k !== 'buy') return 'cancel';
      const c = await modal('', '<div style="font-size:24px;font-weight:700;line-height:1.5;margin:6px 0 4px">' + lock.text.replace('{이름}을(를)', name + (/[가-힣]/.test(name) && ((name.charCodeAt(name.length - 1) - 0xAC00) % 28) ? '을' : '를')).replace(/\n/g, '<br>') + '</div>', [{ key: 'no', label: '취소' }, { key: 'yes', label: '확인' }], lock.payment_scope_line.replace(/\(결제\)/g, ' 결제 '));
      if (c !== 'yes') continue;
      if (window.BangjaBilling && typeof BangjaBilling.buy === 'function') { try { return await BangjaBilling.buy(s.companion); } catch (e) { return 'error'; } }
      ls.set(ENT, JSON.stringify({ test: true, provider: provider(), at: Date.now() })); return 'ok';
    }
  }
  const declineLine = async (s) => { const d = kindsOf(s.companion, 'decline'); await speak(d[s.declineIdx++ % d.length].id); s.declines++; if (s.declines >= 3) s.offerStopped = true; save(s); };
  // 글자 입력창: 마이크 옆(또는 마이크 대신) — 마이크 권한 거절·음성 인식 없음이면 처음부터 입력창. 친 글 = 말과 같은 처리(낱말 맞춤 → 애매하면 되묻기 → 유료 AI)
  B.ask = function (sp) {
    return new Promise(res => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = !!SR && !B.micDenied;
      const o = document.createElement('div'); o.className = 'bangja-modal';
      o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,6,3,.62);display:flex;align-items:center;justify-content:center;font-family:"Gowun Batang",serif';
      o.innerHTML = '<div style="width:min(440px,90vw);background:#2a1a10;border:2px solid #c9a24a;border-radius:10px;padding:18px;color:#f3e7c9"><div style="font-weight:700;margin-bottom:8px">' + B.name[sp] + '에게 말하기</div><div style="display:flex;gap:8px"><input id="bj-in" type="text" placeholder="글자로 칠 수 있어요" style="flex:1;padding:10px;border-radius:6px;border:1px solid #8a6a3a;background:#1d140c;color:#f3e7c9;font-size:16px">' + (mic ? '<button id="bj-mic" style="padding:0 12px;border-radius:6px;border:1px solid #8a6a3a;background:#3b2a1d;color:#f3e7c9;display:flex;align-items:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f3e7c9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v4M8 22h8"/></svg></button>' : '') + '</div><div style="display:flex;justify-content:space-between;gap:10px;margin-top:12px"><button id="bj-x" style="flex:1;padding:10px;background:#3b2a1d;color:#f3e7c9;border:1px solid #8a6a3a;border-radius:6px;font-size:16px">닫기</button><button id="bj-go" style="flex:1;padding:10px;background:#a8452f;color:#fff;border:1px solid #e9c46a;border-radius:6px;font-size:16px">보내기</button></div></div>';
      document.body.appendChild(o); const inp = o.querySelector('#bj-in'); inp.focus();
      const done = t => { o.remove(); res(t); };
      o.querySelector('#bj-x').onclick = () => done(null); o.querySelector('#bj-go').onclick = () => done(inp.value.trim() || null);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') done(inp.value.trim() || null); });
      const m = o.querySelector('#bj-mic'); if (m) m.onclick = () => { try { const r = new SR(); r.lang = 'ko-KR'; r.onresult = e => { inp.value = e.results[0][0].transcript; }; r.onerror = e => { if (/not-allowed|service-not-allowed/.test(e.error)) { B.micDenied = true; m.remove(); } }; r.start(); } catch (e) { B.micDenied = true; m.remove(); } };
    });
  };
  let faqP = null; const loadFaq = () => faqP || (faqP = new Promise(ok => { if (window.FaqMatch) return ok(); const a = document.createElement('script'); a.src = 'faq_data_ko.js?v=faq1210'; a.onload = () => { const b = document.createElement('script'); b.src = 'faq_match.js?v=faq1210'; b.onload = () => ok(); b.onerror = () => ok(); document.head.appendChild(b); }; a.onerror = () => ok(); document.head.appendChild(a); }));

  // ---- ⑤ 「그만」 판정(설계4 nudge_list_ko.json stop_rule): 말·글 입력에서만. 실제 5분 안 보통 「그만」 1·2번째는 능청, 3번째는 그만둠, 세게 말하면 바로 그만둠 ----
  const ND = window.NUDGE1210, NK = 'bangjaStop1210';
  function stopIntent(text) {
    if (!ND) return 0; const t = String(text || ''), n = t.replace(/\s+/g, '');
    if (/그만(큼|두|뒀|둘|둔)/.test(t) && !/그만[ ]?(해|좀|그만|하)/.test(t)) return 0; if (/그만 *가/.test(t)) return 0;
    let hit = false;
    for (const w of ND.reduce) { let i = t.indexOf(w); while (i >= 0) { const bef = t.slice(Math.max(0, i - 6), i), aft = t.slice(i + w.length, i + w.length + 6);
        const negB = /(안|못) ?$/.test(bef) || /하나도 안/.test(bef), negA = /(지 ?마|지 ?않|않아|말고|아니고|아니야|아님)/.test(aft);
        if (!negB && !negA) { hit = true; break; } i = t.indexOf(w, i + 1); } if (hit) break; }
    if (!hit) return 0;
    const strong = ND.strong.some(w => t.includes(w)) || /[!！]{2,}|\?!|!\?/.test(t) || /(그만 ?)\1/.test(t) || /ㅡㅡ|;;/.test(t);
    return strong ? 2 : 1;
  }
  B.stopIntent = stopIntent;
  async function handleStop(s, text) {
    const k = stopIntent(text); if (!k) return false; let st = {}; try { st = JSON.parse(ls.get(NK) || '{}') || {}; } catch (e) { }
    const now = Date.now(); st.win = (st.win || []).filter(x => now - x < 5 * 60e3); if (k === 1) st.win.push(now);
    const quit = k === 2 || st.win.length >= 3, sp = s.companion, kind = quit ? 'quit' : 'tease', pool = ND.stop.filter(x => x.t === kind || (quit && x.t === 'quit0' && false)), l = pool[Math.floor(Math.random() * pool.length)];
    if (quit) { st.win = []; st.muteUntil = now + (k === 2 ? 60 : 30) * 60e3; G.nd1210 = G.nd1210 || {}; try { G.nd1210.stop = { until: st.muteUntil, strong: k === 2 }; } catch (e) { } }
    ls.set(NK, JSON.stringify(st)); await say(B.name[sp] + ': ' + l[sp]); return true;
  }
  B.stopMuted = () => { try { return (JSON.parse(ls.get(NK) || '{}').muteUntil || 0) > Date.now(); } catch (e) { return false; } };
  B._reply = (s, t) => reply(s, t);
  async function reply(s, text) {
    if (await handleStop(s, text)) return;   // 같은 처리: 바꾸고 싶다 → 거절 / 다른 쪽 → 모른다 / 그 밖 → AI(훅, 없으면 임시)
    if (/바꾸|바꿔|다른 사람|교체|갈아/.test(text)) return speak(rnd(kindsOf(s.companion, 'change_refuse')).id);
    if (/방자|방년/.test(text) && !text.includes(B.name[s.companion])) return speak(one(s.companion, 'other_unknown').id);
    await loadFaq();   // 설계4 FAQ 매처(서버·모델 없음): 확실하면 AI 0회·0원, 애매하면 유료 AI 로
    if (window.FaqMatch) { try { const r = FaqMatch.match(text, s.companion, null, platform() === 'pc' ? 'unity' : platform() === 'demo' ? 'demo' : 'android'); B.lastMatch = r; if (r && r.decision === 'faq') { voice(r.lineId, s.companion); return say(B.name[s.companion] + ': ' + r.answer); } } catch (e) { console.warn('[bangja faq]', e); } }
    if (typeof window.BANGJA_AI === 'function') return aiSay(s, text);
    return say('(AI 대화는 아직 연결 전입니다. 보낸 말: ' + text + ')');
  }
  // 실제 AI 호출은 여기서만 — 하루 한도(npc_chat_count.js). 넘으면 정해진 대사, 무료면 이용권 안내까지. 호출 실패는 안 셈
  async function aiSay(s, text) {
    const N = window.NpcChatCount, t = N && N.begin(), sp = s.companion;
    if (N && !t) {
      await speak(one(sp, 'farewell').id); if (N.paid()) return;
      const x = N.texts(), k = await modal(x.title, x.body, [{ key: 'close', label: x.close }, { key: 'more', label: x.more }]);
      if (k === 'more' && await payWin(s) === 'ok') { s.wasPaid = true; save(s); await speak(rnd(kindsOf(sp, 'hire_done')).id); }
      return;
    }
    let a; try { a = await window.BANGJA_AI(sp, text); } catch (e) { if (t) t.cancel(); console.warn('[bangja ai]', e); return speak(one(sp, 'offline').id); }
    if (t) t.mark(); try { await say(B.name[sp] + ': ' + a); } finally { if (t) t.mark(); }
  }
  async function talkAI(s) {
    if (typeof B.hook === 'function') return B.hook(s.companion);
    if (typeof window.BANGJA_TALK === 'function') return window.BANGJA_TALK(s.companion);
    for (let i = 0; i < 20; i++) { const t = await B.ask(s.companion); if (!t) return; await reply(s, t); }
  }
  async function offerFlow(s, force) {
    const sp = s.companion, expiredCase = force === 'expired';
    const gate = expiredCase || s.offers === 0 || (s.visits - s.lastOfferVisit >= 2 && s.lastOfferDay !== kstDay());
    let want = gate && !s.offerStopped;
    if (s.offerStopped && !expiredCase) { const k = await modal('', '', H.ui.after_stop_choices.slice().reverse().map(x => ({ key: x.key, label: x.label }))); if (k === 'hire') want = true; else { await speak(one(sp, 'farewell').id); return; } }
    if (!want) { await speak(one(sp, 'farewell').id); return; }
    const offs = kindsOf(sp, 'offer'), pick = expiredCase ? offs.find(o => /_025$/.test(o.id)) || offs[1] : s.offers === 0 ? offs[0] : (offs.slice(1, 4).filter(o => o.id !== s.lastOfferId)[0] || offs[1]);
    s.offers++; s.lastOfferVisit = s.visits; s.lastOfferDay = kstDay(); s.lastOfferId = pick.id; save(s); await speak(pick.id);
    const c = H.ui.offer_choices, k = await modal('', '', [c.find(x => x.key === 'later'), c.find(x => x.key === 'hire')].map(x => ({ key: x.key, label: x.label + (x.note ? '<br><small>' + x.note + '</small>' : '') })));
    if (k !== 'hire') { await declineLine(s); return; }
    if ((await ageCheck(s)) === 'under14') { await speak(one(sp, 'under14').id); return; }
    const r = await payWin(s);
    if (r === 'ok') { s.wasPaid = true; setPick(sp); save(s); await speak(rnd(kindsOf(sp, 'hire_done')).id); await talkAI(s); }
    else if (r === 'cancel') await declineLine(s);
    else if (r === 'pending') await speak(one(sp, 'pay_pending').id);
    else await speak(one(sp, 'pay_fail').id);
  }
  async function visit() {
    if (B.busy) return; B.busy = true;
    try {
      const s = load(), pick = getPick();
      if (isPaid()) {   // 이 기기(계정)에 이용권 있음 — 결제창 없음
        if (!pick) { s.companion = await choose(s, true); save(s); setPick(s.companion); await speak(rnd(kindsOf(s.companion, 'hire_done')).id); return talkAI(s); }
        s.companion = pick; s.wasPaid = true; save(s); await speak(one(pick, 'already_paid').id); return talkAI(s);
      }
      if (pick) { s.companion = pick; save(s); await speak(one(pick, 'expired').id); return offerFlow(s, 'expired'); }   // 이번 게임에서 고용했으나 기간이 끝남
      await choose(s, false);
      const sp = s.companion; s.visits++; const bs = H.bundles[sp], bi = (s.nextBundle || 0) % bs.length; s.nextBundle = bi + 1; save(s);
      for (const id of bs[bi].ids) await speak(id);
      if (s.age === 'under14') { await speak(one(sp, 'farewell').id); return; }   // 체험판·itch: 결제 없음, 잡담→작별
      await offerFlow(s);
    } catch (e) { console.error('[bangja1210]', e); } finally { B.busy = false; }
  }
  if (typeof openBuilding === 'function') {
    const _ob = openBuilding;
    const called = {}; B.callGapMs = 20 * 60e3;   // 게임 날짜는 행동으로만 넘어가(가만 두면 안 바뀜) 자주 들릴 수 있어 실제 시간 기준: 같은 건물 최소 20분 간격
    const dayKey = () => { try { return [G.y, G.m, G.d, G.day, G.turn, G.date].join(','); } catch (e) { return ''; } };
    function callLine(sp) {   // 관직 없으면 기본 줄만, 관직(참봉~국왕)이면 직위 줄
      const rows = (window.CALL1210 || []).filter(l => l.who === sp); let rk = 'none';
      try { const n = (RANKS[gp().rank || 0].n || '').replace(/\(.*\)/, ''); if (rows.some(l => l.rank === n)) rk = n; } catch (e) { }
      return rows.find(l => l.rank === rk) || rows[0];
    }
    function callShow(id, sp) {   // 건물 앞에서 도우미 자리표시 그림이 폴짝폴짝 → 가운데 말풍선 1.3초(눌러서 넘기기)
      return new Promise(res => {
        const l = callLine(sp); if (!l) return res();
        let x = innerWidth / 2, y = innerHeight / 2;
        try { const h = UI.hits.find(q => q.id === id), cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], r = cv.getBoundingClientRect(), k = r.width / cv.width; if (h) { x = r.left + (h.x0 + h.x1) / 2 * k; y = r.top + h.y1 * k; } } catch (e) { }
        if (!document.getElementById('bj-call-st')) { const st = document.createElement('style'); st.id = 'bj-call-st'; st.textContent = '@keyframes bjhop{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}'; document.head.appendChild(st); }
        const o = document.createElement('div'); o.className = 'bangja-call'; o.style.cssText = 'position:fixed;inset:0;z-index:99998;cursor:pointer';
        o.innerHTML = '<div style="position:absolute;left:' + (x - 14) + 'px;top:' + (y - 44) + 'px;width:28px;height:44px;animation:bjhop .32s ease-in-out infinite" title="도우미(그림 자리표시)"><svg width="28" height="44" viewBox="0 0 28 44"><circle cx="14" cy="9" r="7" fill="#e9c46a" stroke="#3b2a1d"/><path d="M5 40 Q14 14 23 40Z" fill="' + (sp === 'bangja' ? '#4a6a9a' : '#a8452f') + '" stroke="#3b2a1d"/></svg></div>'
          + '<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:88vw;background:rgba(34,22,14,.94);border:2px solid #c9a24a;border-radius:12px;padding:14px 20px;color:#f3e7c9;font:700 19px \'Gowun Batang\',serif;text-align:center">' + l.text + '</div>';
        document.body.appendChild(o); voice(l.id, sp);
        const done = () => { clearTimeout(t); o.remove(); res(); }; const t = setTimeout(done, 1300); o.onclick = done;
      });
    }
    openBuilding = function (id, quiet) {
      if (id === B.id) return visit();
      try {
        const sp = getPick();
        if (!quiet && sp && isPaid() && !(window.UI && UI.busy) && !document.querySelector('.bangja-modal,.bangja-call') && window.CALL1210) {
          const dk = id + '|' + dayKey(); if (!called[dk] && (!called[id] || Date.now() - called[id] >= B.callGapMs)) { called[dk] = 1; called[id] = Date.now(); const a = arguments, self = this; return callShow(id, sp).then(() => _ob.apply(self, a)); }
        }
      } catch (e) { console.error('[bangja1210 call]', e); }
      return _ob.apply(this, arguments);
    };
  }

  // ---- 이어하기로 들어오면 고용한 게이머에게 인사(마을이 뜬 뒤 1초, 다른 창이 열려 있으면 미룸) ----
  let greeted = false;
  const vis = e => !!e && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().height > 4;
  const free = () => { const g = document.getElementById('game'), w = document.getElementById('win'), m = document.getElementById('msg'); return vis(g) && !vis(w) && !vis(m) && !document.querySelector('.bangja-modal,.bangja-call') && !document.querySelector('.tut-box,#tutorial,.tutorial') && typeof UI !== 'undefined' && !UI.busy && UI.mode === 'town' && UI.layout; };
  // 입장 인사(설계4 greeting 1210-v1): 우선순위 첫 인사 > 같은 날 > 부재 > 날씨 > 단계 > 시간대, 최근 3개 제외. 저장: bangjaGreet1210(기기, 세이브와 분리)
  const GK = 'bangjaGreet1210', gload = () => { let g = {}; try { g = JSON.parse(ls.get(GK) || '{}'); } catch (e) { } return Object.assign({ lastAt: 0, lastDay: '', recent: [], firstDone: false }, g); };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function pickGreeting(sp, g) {
    const G1 = window.GREET1210 || {}, rows = Object.entries(G1).filter(([, l]) => l.s === sp).map(([id, l]) => ({ id, ...l }));
    const by = k => rows.filter(l => l.g === k && !g.recent.includes(l.id)), any = k => { const r = by(k); return r.length ? r : rows.filter(l => l.g === k); };
    const now = Date.now(), hr = new Date().getHours(), gap = g.lastAt ? (now - g.lastAt) / 864e5 : 0;
    let groups = [];
    if (!g.firstDone) groups.push('first');
    else if (g.lastDay === today()) groups.push('same_day');
    else { if (gap > 30) groups.push('gap_long'); else if (gap > 7) groups.push('gap_7d'); else if (gap > 1) groups.push('gap_1d'); }
    try { if (typeof townRainy === 'function' && townRainy()) groups.push('rain'); else { const si = seasonIdx(G.m); if (si === 3) groups.push('cold'); else if (si === 1) groups.push('hot'); } } catch (e) { }
    try { const ph = G.nd1210 && G.nd1210.phase; if (ph) groups.push(['early', 'mid', 'late', 'ending'][ph - 1]); } catch (e) { }
    groups.push(hr >= 5 && hr < 11 ? 'morning' : hr >= 11 && hr < 17 ? 'noon' : hr >= 17 && hr < 21 ? 'evening' : 'night');
    for (const k of groups) { const r = any(k); if (r.length) return r[Math.floor(Math.random() * r.length)]; }
    return null;
  }

  // ---- 가운데 메시지는 한 번에 하나: 인사·부름·말풍선이 열려 있으면 업적 알림(toast)은 닫힌 뒤로 미룸 ----
  (function () {
    if (typeof toast !== 'function' || toast.__bj1210) return;
    const _t = toast, q = []; let timer = 0;
    const busy = () => B.speaking || B.cheerBusy || !!document.querySelector('.bangja-call,.bangja-modal') || vis(document.getElementById('msg'));
    const pump = () => { timer = 0; if (!q.length) return; if (busy()) { timer = setTimeout(pump, 400); return; } const a = q.shift(); _t.apply(null, a); timer = setTimeout(pump, (a[1] || 3000) + 300); };
    toast = function () { q.push([].slice.call(arguments)); if (!timer) timer = setTimeout(pump, busy() ? 400 : 0); };
    toast.__bj1210 = 1;
  })();

  // ---- ④ 성공 축하·실패 위로(설계4 cheer_ko.json 1210-v1): 고용한 한 명만 말함. 결과 알림이 끝난 뒤 가운데 말풍선 ----
  (function () {
    const rows = window.CHEER1210 || []; if (!rows.length) return;
    const CK = 'bangjaCheer1210'; let cs = {}; try { cs = JSON.parse(ls.get(CK) || '{}') || {}; } catch (e) { }
    const NOVOICE = new Set(['bangja_cheer_007', 'bangja_cheer_012', 'bangja_cheer_015', 'bangja_cheer_023', 'bangnyeon_cheer_007', 'bangnyeon_cheer_012', 'bangnyeon_cheer_015', 'bangnyeon_cheer_023']);   // 대사가 바뀐 8줄: 새 mp3 녹음 전까지 글자만
    const GAP = 90e3, CELL = { small: 300e3, medium: 180e3, big: 0 }, pending = []; let lastAny = 0, running = false;
    const rank = { big: 3, medium: 2, small: 1 };
    function fire(sig, grade, kind) { try { if (!isPaid() || !load().companion) return; B.cheerBusy = true; pending.push({ sig, grade, kind, at: Date.now() }); pump(); } catch (e) { } }
    async function pump() {
      if (running) return; running = true;
      try {
        while (pending.length) {
          const waitOk = () => { try { return !B.speaking && free(); } catch (e) { return false; } };
          for (let i = 0; i < 40 && !waitOk(); i++) await new Promise(r => setTimeout(r, 500));
          if (!waitOk()) { pending.length = 0; break; }
          await new Promise(r => setTimeout(r, 1200));
          if (!waitOk()) continue;
          pending.sort((a, b) => (b.kind === 'failure') - (a.kind === 'failure') || rank[b.grade] - rank[a.grade]); const e = pending.shift(); pending.length = 0;   // 같이 온 신호는 가장 큰 하나만
          const now = Date.now(), cell = e.sig + '|' + e.grade;
          if (e.grade !== 'big' && now - lastAny < GAP) continue; if (CELL[e.grade] && now - (cs[cell] || 0) < CELL[e.grade]) continue;
          const sp = getPick() || load().companion, pool = rows.filter(l => l.s === sp && l.g === e.sig && l.c === e.grade), rec = cs.recent || [];
          const pk = pool.filter(l => !rec.includes(l.id)), l = (pk.length ? pk : pool)[Math.floor(Math.random() * (pk.length ? pk.length : pool.length))]; if (!l) continue;
          lastAny = now; cs[cell] = now; cs.recent = [l.id].concat(rec).slice(0, 6); ls.set(CK, JSON.stringify(cs));
          try { if (!NOVOICE.has(l.id)) voice(l.id, sp); } catch (er) { } B.speaking = true; try { await say(B.name[sp] + ': ' + l.t); } finally { B.speaking = false; }
        }
      } finally { running = false; B.cheerBusy = false; }
    }
    B.cheer = fire;
    // (wrapFn 미사용)
    const _unused = (name, f) => { try { const o = window[name] || (0, eval)('typeof ' + name + "==='function'?" + name + ':null'); if (typeof o !== 'function' || o.__bjc) return; const w = f(o); w.__bjc = 1; (0, eval)(name + '=arguments[0]'.replace('arguments[0]', '__bjw')); } catch (e) { } };
    // 함수 선언 교체: 전역 함수를 같은 이름으로 다시 대입(classic script)
    try { const _p = promote; promote = async function () { const r0 = G.p.rank; const r = await _p.apply(this, arguments); try { if (G.p.rank > r0) fire('rank_up', G.p.rank >= 4 ? 'big' : 'medium', 'success'); } catch (e) { } return r; }; } catch (e) { }
    try { const _t = finishTech; finishTech = function (t, quiet) { const had = G.p.techs.includes(t.id), r = _t.apply(this, arguments); try { if (!had && !quiet) fire('tech_done', t.sp ? 'big' : 'medium', 'success'); } catch (e) { } return r; }; } catch (e) { }
    try { const _f = fight; fight = async function () { const w = await _f.apply(this, arguments); try { fire(w ? 'battle_win' : 'battle_lose', 'small', w ? 'success' : 'failure'); } catch (e) { } return w; }; } catch (e) { }
    try { const _b = battle; battle = async function (src, dst) { const n0 = G.p.battles, r = await _b.apply(this, arguments); try { if (G.p.battles > n0) { const w = dst && dst.owner === 'player'; fire(w ? 'battle_win' : 'battle_lose', 'big', w ? 'success' : 'failure'); } } catch (e) { } return r; }; } catch (e) { }
    // 말풍선 글에서 알 수 있는 것: 과거 결과(gwageo1207), 건물 완공 알림
    try { const _s = say; say = function (text) { try { const t = String(text || ''); if (!B.speaking) { if (/장원/.test(t) && /급제|장원/.test(t) && !/낙방/.test(t) && /과거|장원 급제|장원이다|장원/.test(t) && !/나중|\?/.test(t)) { if (/^.{0,40}(장원)/.test(t)) fire('gwageo_top', 'big', 'success'); } else if (/급제/.test(t) && !/낙방|장원/.test(t) && t.length < 60) fire('gwageo_pass', 'medium', 'success'); else if (/낙방이다/.test(t)) fire('gwageo_fail', 'medium', 'failure'); } } catch (e) { } return _s.apply(this, arguments); }; } catch (e) { }
    try { const _tt = toast; toast = function (m) { try { if (/완공/.test(String(m || ''))) fire('build_done', 'small', 'success'); } catch (e) { } return _tt.apply(this, arguments); }; } catch (e) { }
    // 퀘스트 줄 상태 변화(G.qs1209): ok → 완료, fail → 기한 넘김, 줄기 전부 끝(ach) → 시대 퀘스트 완료
    let snap = null; setInterval(() => { try { if (typeof G === 'undefined' || !G.qs1209) { snap = null; return; } const q = G.qs1209, cur = JSON.stringify([q.era, q.done]); const now = Object.assign({}, q.done || {});
      if (snap && snap.era === q.era) { for (const k in now) if (now[k] !== snap.d[k]) { if (now[k] === 'ok') fire('quest_done', 'small', 'success'); else if (now[k] === 'fail') fire('quest_fail', 'medium', 'failure'); }
        if (q.ach && !snap.ach) { const bad = Object.values(now).some(v => v === 'fail'); fire(bad ? 'era_quest_done_mixed' : 'era_quest_all', bad ? 'medium' : 'big', 'success'); } }
      snap = { era: q.era, d: now, ach: !!q.ach }; } catch (e) { } }, 1000);
  })();
  B.greetNow = async () => {
    const s = load(); if (!s.companion || !isPaid()) return false; greeted = true; const sp = getPick() || s.companion, g = gload(), l = pickGreeting(sp, g);
    if (l) { voice(l.id, sp); B.speaking = true; try { await say(B.name[sp] + ': ' + l.t); } finally { B.speaking = false; } g.recent = [l.id].concat(g.recent).slice(0, 3); g.firstDone = true; g.lastAt = Date.now(); g.lastDay = today(); ls.set(GK, JSON.stringify(g)); }
    return true;
  };   // 더빙 파일 자리: snd/hire1210/<화자>/ko/<id>.mp3
  B.free = free; let okSince = 0; const iv = setInterval(() => { if (greeted) { clearInterval(iv); return; } if (!isPaid() || !load().companion) return; if (free()) { okSince = okSince || Date.now(); if (Date.now() - okSince >= 1000) { clearInterval(iv); B.greetNow(); } } else okSince = 0; }, 400);
})();
