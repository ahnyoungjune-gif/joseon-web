// 1125 Gemini 생물 그림 이어 받기 (탭이 닫혀 함수가 사라졌을 때 다시 붙여넣기용)
// 쓰는 법: (1) 페이지에 파일 칸 만들고 _gem_q_sp1000.json 올리기 → window.Q  (2) gR()  멈추기: window.gStop=true
window.gLog = m => { const s = (localStorage.gq_log2 || '') + '\n' + new Date().toLocaleTimeString() + ' ' + m; localStorage.gq_log2 = s.slice(-11000); };
window.gBig = () => [...document.querySelectorAll('img')].filter(i => i.naturalWidth > 300 && !i.closest('user-query'));
window.gSleep = ms => new Promise(r => setTimeout(r, ms));
window.gSave = async (im, name) => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); const b = await new Promise(r => c.toBlob(r, 'image/png')); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); return b.size; };
window.gNew = async () => { const l = [...document.querySelectorAll('a,button')].find(e => (e.getAttribute('aria-label') || e.textContent || '').trim().startsWith('새 채팅')); if (l) l.click(); for (let t = 0; t < 40 && gBig().length; t++) await gSleep(500); await gSleep(1500); };
window.gOne = async (id, scene) => {
  await gNew(); const before = new Set(gBig().map(i => i.src));
  const ed = document.querySelector('rich-textarea .ql-editor'); if (!ed) return 'noed';
  ed.focus(); document.execCommand('insertText', false, localStorage.gq_pre + scene + localStorage.gq_post); await gSleep(1200);
  const b = document.querySelector('button[aria-label="메시지 보내기"]'); if (!b) return 'nosend'; b.click(); gLog('sent ' + id);
  for (let t = 0; t < 80; t++) { await gSleep(3000);
    if (/한도|limit/i.test((document.querySelector('model-response:last-of-type') || {}).innerText || '')) return 'quota';
    const n = gBig().filter(i => !before.has(i.src)); if (n.length && n[n.length - 1].complete) { const sz = await gSave(n[n.length - 1], 'wl_' + id + '.png'); gLog('saved ' + id + ' ' + sz); return 'ok'; } }
  return 'timeout';
};
window.gR = async () => {
  window.gStop = false; let fails = 0;
  const ok = new Set(JSON.parse(localStorage.gq_ok || '[]'));
  for (const [id, scene] of window.Q) {
    if (window.gStop) break; if (ok.has('wl_' + id)) continue;
    const r = await gOne(id, scene);
    if (r === 'ok') { ok.add('wl_' + id); localStorage.gq_ok = JSON.stringify([...ok]); fails = 0; }
    else { gLog('err ' + id + ' ' + r); if (r === 'quota') { gLog('quota stop'); break; } if (++fails >= 3) { gLog('rest 15m'); await gSleep(900000); fails = 0; } }
  }
  gLog('gR end');
};
'gem runner ready'
