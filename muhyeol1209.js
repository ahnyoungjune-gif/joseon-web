/* ==== muhyeol1209.js (12/09 설계12, 마스터봇·사용자 결정) — 기본판 청소년 등급(무혈) + 피 추가 콘텐츠 자리
   기준: 감시_인계\조사_전투등급_1209.md · 점검표 피표현_전수_1209.md
   ① window.BloodAddon: 피 표현을 켜는 단 하나의 스위치. 「Blood 추가 콘텐츠를 소유하고 그 별도 묶음이 깔렸을 때만」 enabled.
      지금은 항상 꺼짐(owned() 자리 = 스팀 DLC 소유 확인, 웹판은 없음). 피 색·그림은 기본판 파일에 없고 추가 묶음이 BloodAddon.color 등을 채운다.
      vsbattle(웹·17개 언어 묶음)의 전사 입자는 이 스위치가 꺼져 있으면 흙먼지 색.
   ② 밤길 행인 「약탈」 → 민간인 공격 없음: 「돈을 내놓으라고 을러댄다」(위협만, 싸움 판정 없음), 아이·스님에게는 선택지 없음.
      navy.js 의 밤길 처리(talkWalker 덧씌움)를 한 번 더 감싼다. 언어 묶음 글은 건드리지 않고 행인 종류 키(p_child 등)로 판별. 18개 언어. ==== */
(function () {
  'use strict';
  if (window.__MUHYEOL1209) return; window.__MUHYEOL1209 = true;
  /* ---------- ① 피 추가 콘텐츠 스위치 ---------- */
  const BA = window.BloodAddon = window.BloodAddon || {};
  BA.owned = BA.owned || function () { return false; };          // 스팀 DLC 소유 확인 자리(데스크톱 래퍼가 채움). 웹판은 늘 false
  BA.installed = BA.installed || function () { return !!window.__BLOOD_ADDON_BUNDLE; };   // 별도 묶음(blood_addon.js)이 읽혔을 때만 true
  Object.defineProperty(BA, 'enabled', { configurable: true, get() { try { return !!(BA.owned() && BA.installed()); } catch (e) { return false; } } });
  // BA.color(alpha) 등 실제 피 표현은 추가 묶음이 정의한다(기본판에는 없음).

  /* ---------- ② 밤길 행인: 위협만 ---------- */
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const li = () => { const i = LANGS.indexOf(window.LANG || 'ko'); return i < 0 ? 1 : i; };
  const T = {
    q: `캄캄한 밤길에서 {j} 한 사람과 마주쳤다.|On the dark night road you meet a {j}.|暗い夜道で{j}と出くわした。|漆黑的夜路上，遇见了一名{j}。|漆黑的夜路上，遇見了一名{j}。|En el oscuro camino nocturno te cruzas con: {j}.|Na estrada escura da noite, você encontra: {j}.|Auf dem dunklen Nachtweg begegnest du: {j}.|Sur la route obscure, vous croisez : {j}.|На тёмной ночной дороге вам встретился: {j}.|Trên đường đêm tối, gặp một người: {j}.|Di jalan malam yang gelap Anda bertemu: {j}.|Karanlık gece yolunda biriyle karşılaştın: {j}.|Na ciemnej nocnej drodze spotykasz: {j}.|Sulla strada buia della notte incontri: {j}.|На темній нічній дорозі вам трапився: {j}.|บนทางมืดยามค่ำคืน พบกับ{j}คนหนึ่ง|في طريق الليل المظلم صادفت: {j}.|On the dark night road you meet a {j}.|On the dark night road you meet a {j}.|On the dark night road you meet a {j}.|On the dark night road you meet a {j}.|On the dark night road you meet a {j}.|On the dark night road you meet a {j}.|On the dark night road you meet a {j}.|On the dark night road you meet a {j}.`,
    o_talk: `말을 건다|Talk|話しかける|搭话|搭話|Hablar|Conversar|Ansprechen|Parler|Заговорить|Bắt chuyện|Menyapa|Konuş|Zagadać|Parlare|Заговорити|ทักทาย|التحدث|Talk|Talk|Talk|Talk|Talk|Talk|Talk|Talk`,
    o_pass: `그냥 보내 준다|Let them pass|そのまま行かせる|放其离开|放其離開|Dejar pasar|Deixar passar|Vorbeilassen|Laisser passer|Пропустить|Để người đó đi|Biarkan lewat|Geçmesine izin ver|Przepuścić|Lasciar passare|Пропустити|ปล่อยไป|دعه يمر|Let them pass|Let them pass|Let them pass|Let them pass|Let them pass|Let them pass|Let them pass|Let them pass`,
    o_threat: `돈을 내놓으라고 을러댄다|Demand their money with threats|脅して金を出させる|威吓对方交出钱财|威嚇對方交出錢財|Exigir su dinero con amenazas|Exigir o dinheiro com ameaças|Mit Drohungen Geld fordern|Exiger leur argent par la menace|Потребовать деньги угрозами|Dọa nạt đòi tiền|Memeras dengan ancaman|Tehditle parasını iste|Zażądać pieniędzy groźbą|Pretendere il denaro con minacce|Вимагати гроші погрозами|ข่มขู่ให้ส่งเงิน|طلب ماله بالتهديد|Demand their money with threats|Demand their money with threats|Demand their money with threats|Demand their money with threats|Demand their money with threats|Demand their money with threats|Demand their money with threats|Demand their money with threats`,
    pass: `고개를 꾸벅하고 어둠 속으로 사라졌다|Nods and vanishes into the dark|会釈して闇に消えた|点点头，消失在黑暗中|點點頭，消失在黑暗中|Hace una reverencia y desaparece en la oscuridad|Acena e some na escuridão|Nickt und verschwindet im Dunkel|Salue et disparaît dans l’obscurité|Кивает и исчезает во тьме|Cúi đầu rồi khuất vào bóng tối|Mengangguk lalu hilang dalam gelap|Başını eğip karanlıkta kayboldu|Kiwa głową i znika w ciemności|Fa un cenno e sparisce nel buio|Киває й зникає в темряві|ก้มหัวแล้วหายไปในความมืด|يومئ ويختفي في الظلام|Nods and vanishes into the dark|Nods and vanishes into the dark|Nods and vanishes into the dark|Nods and vanishes into the dark|Nods and vanishes into the dark|Nods and vanishes into the dark|Nods and vanishes into the dark|Nods and vanishes into the dark`,
    ok: `을러대자 {j} 쪽이 돈주머니를 내던지고 달아났다. {m}냥을 챙겼다. 악명 +{n}|At your threat the {j} tossed a purse and fled. You took {m} nyang. Notoriety +{n}|脅すと{j}は財布を放り出して逃げた。{m}両を手にした。悪名 +{n}|一番威吓，{j}扔下钱袋逃走了。得了{m}两。恶名 +{n}|一番威嚇，{j}扔下錢袋逃走了。得了{m}兩。惡名 +{n}|Ante la amenaza, {j} arrojó una bolsa y huyó. Tomaste {m} nyang. Infamia +{n}|Diante da ameaça, {j} jogou a bolsa e fugiu. Você pegou {m} nyang. Infâmia +{n}|Auf deine Drohung warf {j} einen Beutel hin und floh. {m} Nyang erbeutet. Verruf +{n}|Sous la menace, {j} jeta une bourse et s’enfuit. Vous prenez {m} nyang. Infamie +{n}|Под угрозой {j} бросил кошель и убежал. Вы взяли {m} лян. Дурная слава +{n}|Bị dọa, {j} ném túi tiền rồi bỏ chạy. Lấy được {m} lạng. Tiếng xấu +{n}|Diancam, {j} melempar kantong dan kabur. Anda mengambil {m} nyang. Keburukan +{n}|Tehdit karşısında {j} keseyi atıp kaçtı. {m} nyang aldın. Kötü ün +{n}|Pod groźbą {j} rzucił sakiewkę i uciekł. Wziąłeś {m} nyang. Niesława +{n}|Alla minaccia, {j} gettò una borsa e fuggì. Hai preso {m} nyang. Infamia +{n}|Під погрозою {j} кинув гаманець і втік. Ви взяли {m} лян. Лиха слава +{n}|เมื่อถูกขู่ {j}โยนถุงเงินแล้ววิ่งหนี ได้ {m} นยาง ชื่อเสีย +{n}|أمام التهديد رمى {j} صرة وهرب. أخذت {m} نيانغ. السمعة السيئة +{n}|At your threat the {j} tossed a purse and fled. You took {m} nyang. Notoriety +{n}|At your threat the {j} tossed a purse and fled. You took {m} nyang. Notoriety +{n}|At your threat the {j} tossed a purse and fled. You took {m} nyang. Notoriety +{n}|At your threat the {j} tossed a purse and fled. You took {m} nyang. Notoriety +{n}|At your threat the {j} tossed a purse and fled. You took {m} nyang. Notoriety +{n}|At your threat the {j} tossed a purse and fled. You took {m} nyang. Notoriety +{n}|At your threat the {j} tossed a purse and fled. You took {m} nyang. Notoriety +{n}|At your threat the {j} tossed a purse and fled. You took {m} nyang. Notoriety +{n}`,
    none: `을러댔지만 {j} 쪽은 가진 게 없었다. 악명 +{n}|You threatened the {j}, but they had nothing. Notoriety +{n}|脅したが{j}は何も持っていなかった。悪名 +{n}|威吓了一番，{j}却身无分文。恶名 +{n}|威嚇了一番，{j}卻身無分文。惡名 +{n}|Amenazaste a {j}, pero no tenía nada. Infamia +{n}|Você ameaçou {j}, mas não tinha nada. Infâmia +{n}|Du hast {j} bedroht, doch da war nichts. Verruf +{n}|Vous avez menacé {j}, qui n’avait rien. Infamie +{n}|Вы пригрозили, но у {j} ничего не было. Дурная слава +{n}|Dọa nạt rồi nhưng {j} chẳng có gì. Tiếng xấu +{n}|Anda mengancam {j}, tapi tak punya apa-apa. Keburukan +{n}|{j} tehdit ettin ama hiçbir şeyi yoktu. Kötü ün +{n}|Zagroziłeś, ale {j} nic nie miał. Niesława +{n}|Hai minacciato {j}, ma non aveva nulla. Infamia +{n}|Ви пригрозили, але {j} нічого не мав. Лиха слава +{n}|ข่มขู่แล้วแต่{j}ไม่มีอะไรเลย ชื่อเสีย +{n}|هددت {j} لكنه لم يملك شيئًا. السمعة السيئة +{n}|You threatened the {j}, but they had nothing. Notoriety +{n}|You threatened the {j}, but they had nothing. Notoriety +{n}|You threatened the {j}, but they had nothing. Notoriety +{n}|You threatened the {j}, but they had nothing. Notoriety +{n}|You threatened the {j}, but they had nothing. Notoriety +{n}|You threatened the {j}, but they had nothing. Notoriety +{n}|You threatened the {j}, but they had nothing. Notoriety +{n}|You threatened the {j}, but they had nothing. Notoriety +{n}`,
    fail: `{j} 쪽이 「도둑이야!」 하고 소리치며 달아났다.|The {j} shouted "Thief!" and ran off.|{j}は「泥棒だ！」と叫んで逃げた。|{j}大喊“抓贼啊！”跑掉了。|{j}大喊「抓賊啊！」跑掉了。|{j} gritó «¡Ladrón!» y salió corriendo.|{j} gritou «Ladrão!» e fugiu.|{j} rief „Dieb!“ und rannte davon.|{j} cria « Au voleur ! » et s’enfuit.|{j} закричал «Вор!» и убежал.|{j} hét lên "Có trộm!" rồi bỏ chạy.|{j} berteriak "Maling!" lalu kabur.|{j} "Hırsız var!" diye bağırıp kaçtı.|{j} krzyknął „Złodziej!” i uciekł.|{j} gridò «Al ladro!» e scappò.|{j} крикнув «Злодій!» і втік.|{j}ตะโกน "ขโมย!" แล้ววิ่งหนี|صرخ {j} «لص!» وهرب.|The {j} shouted "Thief!" and ran off.|The {j} shouted "Thief!" and ran off.|The {j} shouted "Thief!" and ran off.|The {j} shouted "Thief!" and ran off.|The {j} shouted "Thief!" and ran off.|The {j} shouted "Thief!" and ran off.|The {j} shouted "Thief!" and ran off.|The {j} shouted "Thief!" and ran off.`,
    police: `"도둑이야!" 소리에 순라군이 달려왔다.|At the cry of "Thief!" the night watch came running.|「泥棒だ！」の声に巡邏の兵が駆けつけた。|一声“抓贼啊！”，巡逻兵赶来了。|一聲「抓賊啊！」，巡邏兵趕來了。|Al grito de «¡Ladrón!» acudió la ronda nocturna.|Ao grito de «Ladrão!» a ronda noturna veio correndo.|Auf den Ruf „Dieb!“ eilte die Nachtwache herbei.|Au cri de « Au voleur ! » la ronde accourut.|На крик «Вор!» прибежал ночной дозор.|Nghe tiếng "Có trộm!", lính tuần chạy tới.|Mendengar teriakan "Maling!", ronda malam datang.|"Hırsız var!" sesine gece bekçileri koştu.|Na krzyk „Złodziej!” nadbiegła straż nocna.|Al grido «Al ladro!» accorse la ronda.|На крик «Злодій!» прибігла нічна варта.|เสียง "ขโมย!" ทำให้ยามตระเวนรีบมา|عند صيحة «لص!» أسرع الحرس الليلي.|At the cry of "Thief!" the night watch came running.|At the cry of "Thief!" the night watch came running.|At the cry of "Thief!" the night watch came running.|At the cry of "Thief!" the night watch came running.|At the cry of "Thief!" the night watch came running.|At the cry of "Thief!" the night watch came running.|At the cry of "Thief!" the night watch came running.|At the cry of "Thief!" the night watch came running.`
  };
  function L(k, o) { const a = (T[k] || k).split('|'); let s = a[li()] || a[1] || a[0]; if (o) for (const x in o) s = s.split('{' + x + '}').join(String(o[x])); return s; }
  const NO_THREAT = ['p_child', 'p_monk'];            // 아이·스님에게는 위협 선택지 자체가 없음
  const HARD = { p_police: 95, p_yangban: 72 };          // 위협이 먹히지 않는 정도(기본 58)
  if (typeof talkWalker === 'function' && typeof isNightT === 'function' && typeof walkerPerson === 'function') {
    const _nav = talkWalker;
    window.talkWalker = talkWalker = async function (w) {
      try { if (!isNightT()) return _nav.apply(this, arguments); } catch (e) { return _nav.apply(this, arguments); }
      const c = G.cities[G.p.city]; if (!c || UI.busy) return;
      UI.busy = true; const sp0 = w.sp; w.sp = (sp0 > 0 ? 1 : -1) * 1e-6; w.talk = true; let k; const pp = walkerPerson(w, c);
      const who = { n: pp.n + ' · ' + pp.job, seed: pp.seed, sex: pp.sex, age: pp.age };
      const canThreat = !NO_THREAT.includes(w.k);
      try { k = await ask(L('q', { j: pp.job }), canThreat ? [L('o_talk'), L('o_pass'), L('o_threat')] : [L('o_talk'), L('o_pass')], who); } finally { w.sp = sp0; w.talk = false; UI.busy = false; }
      if (k === 0) { // 말 걸기는 원래 처리(낮 대화 또는 밤 인사) 그대로
        const n0 = window.isNightT; let r; try { window.isNightT = isNightT = () => false; r = await _nav.call(this, w); } finally { window.isNightT = isNightT = n0; } return r;
      }
      if (k === 1 || !canThreat) { try { addMinutes(2); toast(pp.job + ' · ' + L('pass')); refresh(); } catch (e) { } return; }
      UI.busy = true;
      try {
        addMinutes(10); const p = G.p; const hard = HARD[w.k] || 58;
        const me = eff('cha') * 0.3 + eff('spe') * 0.3 + eff('str') * 0.2 + R(0, 60) + (typeof hasProf === 'function' && hasProf('thug') ? 12 : 0);
        const n = 3; p.notor = (p.notor || 0) + n; c.safe = clamp((c.safe || 50) - 1, 0, 100); c.mind = clamp((c.mind || 50) - 1, 0, 100);
        if (me >= hard) {
          const job0 = (typeof WK_JOB !== 'undefined' && WK_JOB[w.k]) ? WK_JOB[w.k][0] : pp.job; const rg = (typeof WK_LOOT !== 'undefined' && WK_LOOT[job0]) || [10, 80];
          const got = R(rg[0], rg[1]); p.money += got; await say(got ? L('ok', { j: pp.job, m: fmt(got), n }) : L('none', { j: pp.job, n }), who);
        } else {
          await say(L('fail', { j: pp.job }), who);
          if (Math.random() < (w.k === 'p_police' ? 0.7 : 0.45)) { p.notor += 2; UI.busy = false; await caughtByPolice(c, L('police'), 1); }
        }
      } catch (e) { console.error('muhyeol1209', e); }
      finally { UI.busy = false; try { refresh(); } catch (e) { } }
    };
  }
  window.Muhyeol1209 = { version: 1, L };
})();
