/* ==== npc_chat_count.js (12/14, ncc1214b) 방자·방년이 AI 하루 한도 (안드로이드판) ====
   설계서 §6-6·§6-7. 안드로이드판은 일반 NPC 대화가 무제한이라 세지 않는다(§6-8 은 PC판 전용).
   세는 것: 실제 AI 호출(window.BANGJA_AI)뿐. FAQ·정해진 대사·「그만」 답·chat 명령은 안 셈. 실패한 호출은 되돌림.
   바꾸기: 아래 CFG.mode 하나 — 'count' = 하루 N마디 · 'time' = 하루 N분. 이 파일보다 먼저 window.NPC_CHAT_LIMIT = { mode:'time' } 로도 됨.
   time 이 재는 것: 호출 시작 ~ 대답을 닫을 때까지, 한 번에 최대 maxCallSec 초(켜 두고 자리 비움 대비).
   횟수와 시간은 mode 와 상관없이 둘 다 적으므로 낮에 바꿔도 그날 쓴 만큼 이어진다.
   저장: localStorage npc_chat_count(횟수) · npc_chat_ms(시간) · npc_chat_reset_date(기기 현지 날짜, 바뀌면 0).
   쓰기: const t = NpcChatCount.begin(); if (!t) 한도 초과; 실패 → t.cancel(); 대답 받음·닫음 → t.mark(). (bangja1210.js aiSay) */
(function () {
  'use strict';
  const CFG = Object.assign({
    mode: 'count',                     // ← 'count' | 'time'
    count: { free: 5, paid: 20 },      // 하루 마디(설계서 §6-6)
    time: { free: 5, paid: 20 },       // TODO(오너 결정): 하루 분. 설계서에 없어 임시값
    maxCallSec: 60
  }, window.NPC_CHAT_LIMIT || {});
  const K_COUNT = 'npc_chat_count', K_MS = 'npc_chat_ms', K_DATE = 'npc_chat_reset_date';

  const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  let mem = null;   // localStorage 를 못 쓰는 기기에서는 켜 둔 동안만 셈
  function save(s) {
    mem = s;
    try { localStorage.setItem(K_COUNT, String(s.count)); localStorage.setItem(K_MS, String(s.ms)); localStorage.setItem(K_DATE, s.date); } catch (e) { }
  }
  function load() {
    const num = k => Math.max(0, parseInt(localStorage.getItem(k), 10) || 0);
    let s = mem;
    try { if (localStorage.getItem(K_DATE)) s = { count: num(K_COUNT), ms: num(K_MS), date: localStorage.getItem(K_DATE) }; } catch (e) { }
    if (!s || s.date !== today()) { s = { count: 0, ms: 0, date: today() }; save(s); }
    return s;
  }

  // 이용권(1단계). 끝난 이용권은 무료로 봄. window.BANGJA_PAID 는 주 1시간 무료 체험 중에도 켜지므로 보지 않음
  function paid() {
    if (/[?&]test=bangja(paid|[12]\b)/.test(location.search)) return true;
    try { const e = JSON.parse(localStorage.getItem('bangjaEnt1210') || 'null'); return !!e && (!e.exp || new Date(e.exp).getTime() > Date.now()); } catch (e) { return false; }
  }
  const mode = () => CFG.mode === 'time' ? 'time' : 'count';
  const limit = () => CFG[mode()][paid() ? 'paid' : 'free'];
  const used = () => { const s = load(); return mode() === 'time' ? s.ms / 60e3 : s.count; };   // 마디 또는 분
  const remaining = () => Math.max(0, limit() - used());

  function begin() {
    if (remaining() <= 0) return null;
    const s = load(), day = s.date, t0 = Date.now(); let charged = 0, off = false;
    s.count++; save(s);
    return {
      mark() {   // 지금까지 걸린 시간을 더함(여러 번 불러도 늘어난 만큼만)
        if (off) return; const ms = Math.min(CFG.maxCallSec * 1000, Math.max(0, Date.now() - t0)), s = load();
        if (s.date === day && ms > charged) { s.ms += ms - charged; charged = ms; save(s); }
      },
      cancel() {   // 호출 실패: 안 쓴 것으로
        if (off) return; off = true; const s = load();
        if (s.date === day) { s.count = Math.max(0, s.count - 1); s.ms = Math.max(0, s.ms - charged); save(s); }
      }
    };
  }

  // ---- 글(26개 언어, ko 부터 LANGS 차례) ----
  const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro'];
  const TXT = {
    npc_chat_limit_title: ['오늘 AI 대화', 'AI chat today', '今日のAI会話', '今日AI对话', '今日AI對話', 'Chat IA de hoy', 'Chat de IA hoje', 'KI-Chat heute', 'Chat IA du jour', 'ИИ-чат сегодня', 'Trò chuyện AI hôm nay', 'Obrolan AI hari ini', 'Bugünkü YZ sohbeti', 'Czat AI dzisiaj', 'Chat IA di oggi', 'ШІ-чат сьогодні', 'แชต AI วันนี้', 'محادثة الذكاء الاصطناعي اليوم', 'आज की AI बातचीत', 'Sembang AI hari ini', 'AI-chat vandaag', 'AI-chatt i dag', 'AI chat dnes', 'Mai MI-csevegés', 'AI chat ngayon', 'Chat AI azi'],
    npc_chat_limit_count: ['{n}마디', '{n} messages', '{n}回', '{n}句', '{n}句', '{n} mensajes', '{n} mensagens', '{n} Nachrichten', '{n} messages', 'Сообщений: {n}', '{n} tin nhắn', '{n} pesan', '{n} mesaj', 'Wiadomości: {n}', '{n} messaggi', 'Повідомлень: {n}', '{n} ข้อความ', 'الرسائل: {n}', '{n} संदेश', '{n} mesej', '{n} berichten', '{n} meddelanden', 'Zprávy: {n}', '{n} üzenet', '{n} mensahe', 'Mesaje: {n}'],
    npc_chat_limit_time: ['{n}분', '{n} min', '{n}分', '{n}分钟', '{n}分鐘', '{n} min', '{n} min', '{n} Min.', '{n} min', '{n} мин', '{n} phút', '{n} menit', '{n} dk', '{n} min', '{n} min', '{n} хв', '{n} นาที', '{n} دقيقة', '{n} मिनट', '{n} minit', '{n} min', '{n} min', '{n} min', '{n} perc', '{n} min', '{n} min'],
    npc_chat_limit_btn_more: ['더 말하기', 'More chat', 'もっと話す', '更多对话', '更多對話', 'Más chat', 'Mais chat', 'Mehr Chat', 'Plus de chat', 'Больше чата', 'Trò chuyện thêm', 'Obrolan lagi', 'Daha fazla sohbet', 'Więcej czatu', 'Altra chat', 'Більше чату', 'คุยเพิ่ม', 'محادثة أكثر', 'और बातचीत', 'Sembang lagi', 'Meer chat', 'Mer chatt', 'Více chatu', 'Több csevegés', 'Dagdag na chat', 'Mai mult chat'],
    npc_chat_limit_btn_close: ['닫기', 'Close', '閉じる', '关闭', '關閉', 'Cerrar', 'Fechar', 'Schließen', 'Fermer', 'Закрыть', 'Đóng', 'Tutup', 'Kapat', 'Zamknij', 'Chiudi', 'Закрити', 'ปิด', 'إغلاق', 'बंद करें', 'Tutup', 'Sluiten', 'Stäng', 'Zavřít', 'Bezárás', 'Isara', 'Închide']
  };
  function tr(key) {
    let l = 'ko'; try { l = (window.TJ_LANG1210 && TJ_LANG1210.cur && TJ_LANG1210.cur()) || window.LANG || 'ko'; } catch (e) { }
    const i = LANGS.indexOf(l); return TXT[key][i < 0 ? 1 : i];
  }
  // 한도 알림 글: 제목 · 「5마디 · ↻ 00:00」 · 단추
  const texts = () => ({ title: tr('npc_chat_limit_title'), body: tr('npc_chat_limit_' + mode()).replace('{n}', limit()) + ' · ↻ 00:00', more: tr('npc_chat_limit_btn_more'), close: tr('npc_chat_limit_btn_close') });

  window.NpcChatCount = { version: 'ncc1214b', cfg: CFG, begin, remaining, used, limit, mode, paid, texts, _txt: TXT, _langs: LANGS };
}());
