/* langs1210.js — 언어 목록 한 곳(12/10 설계2). 새 언어는 NEW 에 한 줄 + READY(index_<언어>.html 이 있을 때) 에만 더한다. 각 모듈의 언어 순서표는 이 목록을 읽는다(없으면 원래 18개). */
(function () {
  'use strict';
  var BASE = ["ko", "en", "ja", "zh-CN", "zh-TW", "es", "pt", "de", "fr", "ru", "vi", "id", "tr", "pl", "it", "uk", "th", "ar"];
  var NEW = ["hi", "ms", "nl", "sv", "cs", "hu", "fil", "ro"];   // 순서 고정 = 언어별 파이프 조각 번호(18부터)
  var READY = ["hi", "ms", "nl", "sv", "cs", "hu", "fil", "ro"];   // 선택 상자에 보이는 새 언어
  var NAMES = {"hi": "हिन्दी", "ms": "Bahasa Melayu", "nl": "Nederlands", "sv": "Svenska", "cs": "Čeština", "hu": "Magyar", "fil": "Filipino", "ro": "Română"};
  window.TJ_LANG_ORDER1210 = BASE.concat(NEW);
  window.TJ_LANG_NAMES1210 = NAMES;
  // 현재 언어를 읽는 한 곳. 각 모듈의 lang0()/curLang()이 여기서 읽는다(전역 lang 함수가 없는 언어판에서도 맞게).
  window.TJ_LANG1210 = { cur: function () { try { return window.LANG || ((location.pathname.match(/index_([A-Za-z-]+)\.html/) || [])[1]) || document.documentElement.lang || 'ko'; } catch (e) { return 'ko'; } }, order: window.TJ_LANG_ORDER1210, names: NAMES };
  function opts() {
    var cur = window.LANG;
    ['t-lang', 't-lang-sel', 'lang-pick', 't26-lang'].forEach(function (id) {
      var s = document.getElementById(id); if (!s || s.__l1210) return; s.__l1210 = 1;
      READY.forEach(function (l) { if (!s.querySelector('option[value="' + l + '"]')) { var o = document.createElement('option'); o.value = l; o.textContent = NAMES[l] || l; s.appendChild(o); } });
      if (cur && s.querySelector('option[value="' + cur + '"]')) s.value = cur;
    });
  }
  var n = 0, iv = setInterval(function () { opts(); if (++n > 200) clearInterval(iv); }, 300);
  document.addEventListener('DOMContentLoaded', opts);
})();
