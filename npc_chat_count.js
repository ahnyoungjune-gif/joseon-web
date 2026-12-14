/* ==== npc_chat_count.js (ncc1214b) 하루 AI 대화 한도 — 방자·방년이 ====
   세는 것: AI 를 실제로 부른 횟수(bangja1210.js reply() 의 BANGJA_AI 직전). 백성·관리·적장 대사와 FAQ·「그만」 같은 미리 만든 답은 세지 않음(설계4 NPC_판단_설계서 §6-1).
   한도 바꾸기: 아래 CONFIG 의 mode 만 'count'(하루 count 마디) ↔ 'time'(하루 minutes 분).
     이 파일보다 먼저 window.NPC_CHAT_LIMIT = { mode:'time', minutes:30 } 을 두거나, 실행 중 NpcChatCount.config.mode = 'time' 도 됨.
   시간 재기: AI 를 부른 때부터 다음 부름(또는 대화 끝 end())까지. 한 번에 최대 idleSec 초(창을 켜 두고 자리를 비운 시간은 빼려고).
   두 값(횟수·시간)은 mode 와 상관없이 늘 함께 적음 → 도중에 mode 를 바꿔도 오늘 쓴 양이 남음.
   초기화: 매일 0시(한국 시간). 저장: localStorage npc_chat_count(횟수) · npc_chat_ms(시간) · npc_chat_last(마지막 부름) · npc_chat_reset_date(그 날짜) */
(function () {
  'use strict';
  const CONFIG = Object.assign({
    mode: 'count',        // 'count' | 'time'
    count: 5,             // 하루 마디 수
    minutes: 30,          // 하루 분
    idleSec: 60,          // 한 번에 세는 시간의 위쪽 끝(초)
    paidUnlimited: true   // 이용권이 있으면 막지 않음(세기는 함)
  }, window.NPC_CHAT_LIMIT);
  const K = { count: 'npc_chat_count', ms: 'npc_chat_ms', last: 'npc_chat_last', date: 'npc_chat_reset_date' };
  const kstDay = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

  let mem = null;   // 저장이 막힌 브라우저에서도 이번 판 동안은 셈
  function load() {
    let d = mem;
    try { if (localStorage.getItem(K.date)) d = { count: +localStorage.getItem(K.count) || 0, ms: +localStorage.getItem(K.ms) || 0, last: +localStorage.getItem(K.last) || 0, date: localStorage.getItem(K.date) }; } catch (e) { }
    const today = kstDay();
    return d && d.date === today ? d : { count: 0, ms: 0, last: 0, date: today };
  }
  function save(d) { mem = d; try { for (const k in K) localStorage.setItem(K[k], String(d[k])); } catch (e) { } }
  // 마지막 부름 뒤 흐른 시간을 더함
  function charge(d) { if (d.last) d.ms += Math.min(Math.max(0, Date.now() - d.last), CONFIG.idleSec * 1000); d.last = 0; return d; }

  // 이용권: 저장값 bangjaEnt1210 {ent|paid, exp} 가 아직 안 끝남. 시험용 가짜 결제 {test:true} 는 한도를 받음
  function unlimited() {
    if (!CONFIG.paidUnlimited) return false;
    if (/[?&]test=bangjapaid/.test(location.search)) return true;
    try { const e = JSON.parse(localStorage.getItem('bangjaEnt1210') || 'null'); return !!e && !!(e.ent || e.paid) && (!e.exp || new Date(e.exp).getTime() > Date.now()); } catch (e) { return false; }
  }
  const byTime = () => CONFIG.mode === 'time';
  const limit = () => byTime() ? CONFIG.minutes : CONFIG.count;
  const left = d => Math.max(0, byTime() ? CONFIG.minutes - d.ms / 60e3 : CONFIG.count - d.count);

  // [오늘 대화, 오늘 대화 시간, 분, 다시 채움]
  const TXT = {
    ko: ['오늘 대화', '오늘 대화 시간', '분', '다시 채움'], en: ["Today's chats", "Today's chat time", 'min', 'Refills'], ja: ['今日の会話', '今日の会話時間', '分', '回復'],
    'zh-CN': ['今日对话', '今日对话时间', '分钟', '恢复'], 'zh-TW': ['今日對話', '今日對話時間', '分鐘', '恢復'], es: ['Charlas de hoy', 'Tiempo de charla de hoy', 'min', 'Se recarga'],
    pt: ['Conversas de hoje', 'Tempo de conversa de hoje', 'min', 'Recarrega'], de: ['Gespräche heute', 'Gesprächszeit heute', 'Min.', 'Wieder voll'], fr: ["Discussions du jour", 'Temps de discussion du jour', 'min', 'Recharge'],
    ru: ['Беседы сегодня', 'Время бесед сегодня', 'мин', 'Обновление'], vi: ['Trò chuyện hôm nay', 'Thời gian trò chuyện hôm nay', 'phút', 'Làm mới'], id: ['Obrolan hari ini', 'Waktu obrolan hari ini', 'mnt', 'Terisi lagi'],
    tr: ['Bugünkü sohbet', 'Bugünkü sohbet süresi', 'dk', 'Yenilenir'], pl: ['Rozmowy dziś', 'Czas rozmów dziś', 'min', 'Odnowienie'], it: ['Chiacchiere di oggi', 'Tempo di chiacchiere di oggi', 'min', 'Si ricarica'],
    uk: ['Розмови сьогодні', 'Час розмов сьогодні', 'хв', 'Оновлення'], th: ['บทสนทนาวันนี้', 'เวลาสนทนาวันนี้', 'นาที', 'เติมใหม่'], ar: ['محادثات اليوم', 'وقت محادثات اليوم', 'دقيقة', 'يتجدد'],
    hi: ['आज की बातचीत', 'आज का बातचीत समय', 'मिनट', 'फिर भरेगा'], ms: ['Sembang hari ini', 'Masa sembang hari ini', 'min', 'Diisi semula'], nl: ['Gesprekken vandaag', 'Gesprekstijd vandaag', 'min', 'Weer vol'],
    sv: ['Samtal i dag', 'Samtalstid i dag', 'min', 'Fylls på'], cs: ['Rozhovory dnes', 'Čas rozhovorů dnes', 'min', 'Obnoví se'], hu: ['Mai beszélgetések', 'Mai beszélgetési idő', 'perc', 'Újratölt'],
    fil: ['Usapan ngayon', 'Oras ng usapan ngayon', 'min', 'Mapupuno ulit'], ro: ['Discuții azi', 'Timp de discuții azi', 'min', 'Se reîncarcă']
  };
  function message() {
    let l = 'ko'; try { l = (window.TJ_LANG1210 && TJ_LANG1210.cur && TJ_LANG1210.cur()) || window.LANG || 'ko'; } catch (e) { }
    const t = TXT[l] || TXT.en, n = limit();
    return (byTime() ? t[1] + ' ' + n + '/' + n + ' ' + t[2] : t[0] + ' ' + n + '/' + n) + ' · ' + t[3] + ' 00:00' + (l === 'ko' ? '' : ' (KST)');
  }

  window.NpcChatCount = {
    version: 'ncc1214b', config: CONFIG, message, _txt: TXT,
    // AI 를 부르기 직전에 한 번. 되면 세고 {ok:true}, 한도를 넘었으면 세지 않고 {ok:false, message}
    tryAI() {
      const d = charge(load());
      if (!unlimited() && left(d) <= 0) { save(d); return { ok: false, message: message() }; }
      d.count++; d.last = Date.now(); save(d);
      return { ok: true };
    },
    end() { const d = load(); if (d.last) save(charge(d)); },   // 대화가 끝남: 시간 재기 멈춤
    remaining: () => unlimited() ? Infinity : left(load()),      // 남은 마디(count) 또는 분(time)
    used() { const d = load(); return { count: d.count, minutes: d.ms / 60e3, date: d.date }; }
  };
})();
