/* ==== npc_chat_count.js — 하루 NPC 대화 5마디 한도 (안드로이드판) ====
   §6-8 설계서 기준. 방자·방년이 AI 호출(bangja1210.js)은 별도 카운트.
   자정 = 한국 시간(KST, UTC+9) 기준.
   저장: localStorage 'npc_chat_count'(오늘 쓴 마디 수) · 'npc_chat_reset_date'(그 날짜). 옛 'NCC' {count,date} 는 처음 읽을 때 옮기고 지움.
   글: 키 npc_chat_limit_title/body/btn_more/btn_close, 26개 언어 칸(ko·en 값, 나머지 빈칸=en 폴백). 폴백: 해당 언어 → en → ko */
(function () {
  'use strict';

  const KEY_COUNT = 'npc_chat_count', KEY_DATE = 'npc_chat_reset_date', OLD_KEY = 'NCC';
  const LIMIT = 5;

  // --- KST 오늘 날짜 문자열 'YYYY-MM-DD' ---
  function kstToday() {
    const now = new Date(Date.now() + 9 * 3600 * 1000);
    return now.toISOString().slice(0, 10);
  }

  // --- 저장/불러오기 (옛 NCC {count,date} 는 한 번 옮기고 지움) ---
  function migrate() {
    try {
      const raw = localStorage.getItem(OLD_KEY);
      if (raw === null) return;
      if (localStorage.getItem(KEY_COUNT) === null && localStorage.getItem(KEY_DATE) === null) {
        const o = JSON.parse(raw) || {};
        if (typeof o.count === 'number' && o.date) { localStorage.setItem(KEY_COUNT, String(o.count)); localStorage.setItem(KEY_DATE, String(o.date)); }
      }
      localStorage.removeItem(OLD_KEY);
    } catch (e) { try { localStorage.removeItem(OLD_KEY); } catch (e2) {} }
  }
  function load() {
    migrate();
    try { return { count: parseInt(localStorage.getItem(KEY_COUNT), 10) || 0, date: localStorage.getItem(KEY_DATE) || '' }; } catch (e) { return {}; }
  }
  function save(d) {
    try { localStorage.setItem(KEY_COUNT, String(d.count)); localStorage.setItem(KEY_DATE, d.date); } catch (e) {}
  }

  // --- 날짜가 바뀌었으면 초기화 ---
  function getState() {
    const today = kstToday();
    let d = load();
    if (d.date !== today) { d = { count: 0, date: today }; save(d); }
    return d;
  }

  // --- 무제한 여부 (방자·방년이 구독 중이면 npc 대화도 무제한) ---
  function isUnlimited() {
    // BangjaBilling 구독 상태 확인 (동기 캐시값 우선)
    if (window.BangjaBilling && typeof BangjaBilling._store === 'function') {
      try {
        const ent = JSON.parse(localStorage.getItem('bangjaEnt1210') || '{}');
        if (ent && ent.paid) return true;
      } catch (e) {}
    }
    // 실제 이용권: 저장값 bangjaEnt1210 {ent, exp} 가 아직 안 끝났으면 무제한. 만료되면 한도 복원(당일 카운트 그대로)
    try {
      const e2 = JSON.parse(localStorage.getItem('bangjaEnt1210') || 'null');
      if (e2 && e2.ent && (!e2.exp || new Date(e2.exp).getTime() > Date.now())) return true;   // exp 없으면 끝날 때 없는 이용권으로 봄
    } catch (e) {}
    // ?test=bangjapaid 쿼리로 테스트 가능
    if (location.search.includes('bangjapaid')) return true;
    return false;
  }

  // --- 글(26개 언어 칸). ko·en 만 채움, 나머지는 빈칸 → en 폴백 ---
  const LANGS = ['ko','en','ja','zh-CN','zh-TW','es','pt','de','fr','ru','vi','id','tr','pl','it','uk','th','ar','hi','ms','nl','sv','cs','hu','fil','ro'];
  const KEYS = ['npc_chat_limit_title', 'npc_chat_limit_body', 'npc_chat_limit_btn_more', 'npc_chat_limit_btn_close'];
  const VAL = {
    ko: ['오늘 대화를 모두 쓰셨습니다.', '내일 자정에 5마디가 다시 채워집니다.', '더 많은 대화 보러 가기 →', '닫기'],
    en: ["You've used all of today's conversations.", 'Your 5 chats refill at midnight tomorrow.', 'Get more conversations →', 'Close']
  };
  const I18N = {};
  LANGS.forEach(function (l) { I18N[l] = {}; KEYS.forEach(function (k, n) { I18N[l][k] = (VAL[l] && VAL[l][n]) || ''; }); });
  function curLang() { try { return (window.TJ_LANG1210 && TJ_LANG1210.cur && TJ_LANG1210.cur()) || window.LANG || 'ko'; } catch (e) { return 'ko'; } }
  function tr(key) {   // 해당 언어 → en → ko
    const L = curLang();
    return (I18N[L] && I18N[L][key]) || (I18N.en && I18N.en[key]) || I18N.ko[key] || key;
  }

  // --- 팝업 표시: 한도 초과 안내 ---
  function showLimitPopup() {
    // openWin이 로드돼 있으면 사용, 아니면 alert 대체
    const html =
      '<div class="ncc-popup" style="text-align:center;padding:8px 0 4px">' +
      '<p style="margin:0 0 6px"><b>' + tr('npc_chat_limit_title') + '</b></p>' +
      '<p style="margin:0 0 14px;color:#888;font-size:.9em">' + tr('npc_chat_limit_body') + '</p>' +
      '<div style="display:flex;justify-content:space-between;gap:8px">' +
      '<button class="act" id="ncc-close" style="flex:1">' + tr('npc_chat_limit_btn_close') + '</button>' +
      '<button class="act" id="ncc-pay" style="flex:2;background:#a0522d;color:#fff">' +
      tr('npc_chat_limit_btn_more') + '</button>' +
      '</div></div>';

    if (typeof openWin === 'function') {
      openWin(tr('npc_chat_limit_title'), html, function (w) {
        w.querySelector('#ncc-close').addEventListener('click', function () {
          if (typeof closeWin === 'function') closeWin();
        });
        w.querySelector('#ncc-pay').addEventListener('click', function () {
          if (typeof closeWin === 'function') closeWin();
          // 방자·방년이 결제 화면 열기
          if (window.BangjaBilling && typeof BangjaBilling.buy === 'function') {
            try { BangjaBilling.buy('방자'); } catch (e) {}   // 실제 결제(1단계 월 구독)
          } else if (window.Bangja && typeof Bangja.openPay === 'function') {
            Bangja.openPay();
          } else if (window.Bangja1210 && typeof Bangja1210.openPay === 'function') {
            Bangja1210.openPay();
          } else {
            // 직접 bangja1210.js payWin 에 접근 불가 — 오두막 이동 안내
            if (typeof say === 'function') {
              say('방자 오두막에서 이용권을 구매할 수 있습니다.');
            }
          }
        });
      });
    } else {
      alert(tr('npc_chat_limit_title') + '\n' + tr('npc_chat_limit_body'));
    }
  }

  // --- 공개 API ---
  window.NpcChatCount = {
    i18n: I18N, tr: tr,   // 다른 언어는 NpcChatCount.i18n['ja'].npc_chat_limit_title = '…' 로 채움
    // talk() 첫 줄에서 호출. 대화 가능이면 true, 한도 초과면 false.
    tryChat: function () {
      if (isUnlimited()) return true;
      const d = getState();
      if (d.count >= LIMIT) {
        showLimitPopup();
        return false;
      }
      d.count++;
      save(d);
      return true;
    },
    // 현재 남은 마디 수
    remaining: function () {
      if (isUnlimited()) return Infinity;
      const d = getState();
      return Math.max(0, LIMIT - d.count);
    },
    // 테스트용: 카운트 강제 세팅
    _set: function (n) {
      const d = getState();
      d.count = n;
      save(d);
    },
  };
}());
