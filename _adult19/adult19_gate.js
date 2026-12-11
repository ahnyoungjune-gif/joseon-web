/* ==== adult19_gate.js — 19금판 성인 인증 문 (격투 4차 12/11, 자리만) ====
   19금판 빌드에만 들어간다(_adult19 = 청소년판 포장 build_www.ps1 이 빼는 밑줄 폴더). 격투·석전·광견병 19금 확장(…_19.js)이 모두 이 문 하나를 본다.
   지금은 자리만: 실제 인증은 나중에 공통 고용 계정(홈페이지 구글·스팀 로그인)에 붙인다. 그 계정 쪽이 본인·연령 인증을 마친 뒤
     AdultGate1211.set({ ok: true, by: '<인증 경로: google | steam | ...>' })
   를 부르고, 로그아웃·인증 취소 때 AdultGate1211.clear() 를 부른다. 그 전엔 19금 표현이 꺼져 있다(window 변수 하나로는 안 켜짐). */
(function () {
'use strict';
if (window.AdultGate1211) return;
const KEY = 'acct19_1211';
window.AdultGate1211 = {
  verified() { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return !!(v && v.ok === true && v.by); } catch (e) { return false; } },
  set(r) { try { if (r && r.ok === true && r.by) localStorage.setItem(KEY, JSON.stringify({ ok: true, by: String(r.by), at: Date.now() })); else localStorage.removeItem(KEY); } catch (e) {} },
  clear() { try { localStorage.removeItem(KEY); } catch (e) {} },
  // 나중에 공통 고용 계정이 채울 자리(지금은 쓰지 않음)
  provider: null
};
})();
