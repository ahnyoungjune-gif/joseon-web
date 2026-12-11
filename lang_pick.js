/* 언어 고르기 (한국어 본게임 첫 화면): 다른 언어를 고르면 그 언어 묶음(index_<언어>.html)으로 간다.
   다른 언어 쪽에서는 묶음 안의 i18n.js 가 같은 일을 한다. */
(function () {
  const LANG_PICK_LIST = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh-CN', '简体中文'], ['zh-TW', '繁體中文'], ['es', 'Español'], ['pt', 'Português (Brasil)'], ['de', 'Deutsch'], ['fr', 'Français'], ['ru', 'Русский'], ['vi', 'Tiếng Việt'], ['id', 'Bahasa Indonesia'], ['tr', 'Türkçe'], ['pl', 'Polski'], ['it', 'Italiano'], ['uk', 'Українська'], ['th', 'ไทย'], ['ar', 'العربية']];
  const LANG_PICK_KEY = 'tj_lang';   // 체험판·다국어 묶음과 같은 저장 이름
  function add() {
    const card = document.querySelector('#title .title-card');
    if (!card || card.querySelector('#lang-pick')) return;
    const row = document.createElement('label');
    row.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:center;margin-top:10px';
    row.innerHTML = '<span>🌐 Language</span><select id="lang-pick">' + LANG_PICK_LIST.map(([k, n]) => '<option value="' + k + '"' + (k === 'ko' ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>';
    card.appendChild(row);
    const sel = row.querySelector('#lang-pick');
    if (!sel) return;
    sel.addEventListener('change', () => {
      const l = sel.value;
      try { localStorage.setItem(LANG_PICK_KEY, l); } catch (e) {}
      if (l !== 'ko') location.href = 'index_' + l + '.html';
    });
  }
  try { localStorage.setItem(LANG_PICK_KEY, 'ko'); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
