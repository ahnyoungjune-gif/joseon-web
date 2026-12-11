/* lab.js — 1121h 전투실험실 (사용자 11/21 19:01: 이름은 앞으로 무조건 「전투실험실」, 치트 모드에서만 보인다)
   설정 창의 치트 상자(#st-cheatbox)에 「전투실험실」 단추를 넣고, 누르면 화면 전체 틀(iframe)로 연다.
   전투실험실 쪽(index.html 맨 앞)은 여기서 남긴 표(localStorage jw_lab_ok, 2분)가 있어야 열린다 → 메뉴·주소 직접 열기 모두 치트 없이는 막힌다.
   웹판: 전투실험실/ · 체험판: mallang/ (체험판은 개발자 시험 Ctrl+Alt+Shift+` 일 때만 cheatOn 이 참) */
(function () {
  'use strict';
  const DIR = window.LAB_DIR || '전투실험실';
  const VER = '1121h', Z = 2147483000, TOKEN_KEY = 'jw_lab_ok';
  const NAME = {ko: '전투실험실', en: 'Battle Lab', ja: '戦闘実験室', 'zh-CN': '战斗实验室', 'zh-TW': '戰鬥實驗室', de: 'Kampflabor', fr: 'Laboratoire de combat', es: 'Laboratorio de combate', it: 'Laboratorio di battaglia', pt: 'Laboratório de batalha', ru: 'Боевая лаборатория', uk: 'Бойова лабораторія', pl: 'Laboratorium bitewne', tr: 'Savaş Laboratuvarı', id: 'Lab Pertempuran', vi: 'Phòng thí nghiệm chiến đấu', th: 'ห้องทดลองการรบ', ar: 'مختبر المعارك'};
  const SUB = {ko: '모든 고을 · 공격/수비 바꿔 싸우기 (치트)', en: 'Every city · fight as attacker or defender (cheat)', ja: '全ての町 · 攻め/守りを替えて戦う（チート）', 'zh-CN': '所有城邑 · 攻守互换作战（作弊）', 'zh-TW': '所有城邑 · 攻守互換作戰（作弊）', de: 'Alle Städte · als Angreifer oder Verteidiger kämpfen (Cheat)', fr: 'Toutes les villes · combattre en attaquant ou en défenseur (triche)', es: 'Todas las ciudades · luchar atacando o defendiendo (truco)', it: 'Tutte le città · combatti in attacco o in difesa (trucco)', pt: 'Todas as cidades · lutar no ataque ou na defesa (trapaça)', ru: 'Все города · бой за нападающих или защитников (чит)', uk: 'Усі міста · бій за нападників або захисників (чит)', pl: 'Wszystkie miasta · walka jako atakujący lub obrońca (kod)', tr: 'Bütün şehirler · saldıran ya da savunan olarak savaş (hile)', id: 'Semua kota · bertempur sebagai penyerang atau pembela (cheat)', vi: 'Mọi thành · đánh ở bên công hoặc bên thủ (gian lận)', th: 'ทุกเมือง · สู้ในฝ่ายบุกหรือฝ่ายรับ (โกง)', ar: 'كل المدن · قاتل مهاجمًا أو مدافعًا (غش)'};
  const CLOSE = {ko: '닫기', en: 'Close', ja: '閉じる', 'zh-CN': '关闭', 'zh-TW': '關閉', de: 'Schließen', fr: 'Fermer', es: 'Cerrar', it: 'Chiudi', pt: 'Fechar', ru: 'Закрыть', uk: 'Закрити', pl: 'Zamknij', tr: 'Kapat', id: 'Tutup', vi: 'Đóng', th: 'ปิด', ar: 'إغلاق'};
  const lang = () => window.LANG || 'ko';
  const pick = T => T[lang()] || T.ko;
  function cheat() {
    try { if (typeof cheatOn === 'function' && cheatOn()) return true; } catch (e) {}
    try { if (!window.DEMO_DEV_ONLY && typeof metaGet === 'function' && metaGet().all) return true; } catch (e) {}   // 웹판: 첫 화면 「테스트 모드」도 치트
    return false;
  }
  let ov = null;
  function close() { if (!ov) return; try { ov.remove(); } catch (e) {} ov = null; try { if (typeof audioResume === 'function') audioResume(); } catch (e) {} }
  function open() {
    if (!cheat()) { try { toast(pick(NAME) + ' — cheat'); } catch (e) {} return; }
    if (ov) return;
    try { localStorage.setItem(TOKEN_KEY, String(Date.now())); } catch (e) {}
    ov = document.createElement('div');
    ov.id = 'lab-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:' + Z + ';background:#0e1411';
    const fr = document.createElement('iframe');
    fr.src = DIR + '/index.html?lab=1&lang=' + encodeURIComponent(lang()) + '&v=' + VER;
    fr.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
    fr.allow = 'autoplay; fullscreen';
    const x = document.createElement('button');
    x.textContent = '✕ ' + pick(CLOSE);
    x.style.cssText = 'position:absolute;top:8px;' + (lang() === 'ar' ? 'right' : 'left') + ':50%;transform:translateX(' + (lang() === 'ar' ? '50%' : '-50%') + ');z-index:2;padding:5px 14px;font:600 13px system-ui,sans-serif;color:#f0efe6;background:rgba(14,20,16,.85);border:1px solid rgba(240,239,230,.3);border-radius:6px;cursor:pointer';
    x.addEventListener('click', close);
    ov.appendChild(fr); ov.appendChild(x); document.body.appendChild(ov);
    try { fr.focus(); } catch (e) {}
  }
  window.openBattleLab = open;
  // 설정 창 치트 상자에 단추 (치트가 꺼져 있으면 숨김 — 치트 칸을 바꾸면 바로 따라감)
  function addBtn() {
    const box = document.getElementById('st-cheatbox'); if (!box) return;
    let d = document.getElementById('st-lab');
    if (!d) {
      d = document.createElement('div'); d.id = 'st-lab'; d.style.marginTop = '6px';
      d.innerHTML = '<button class="act" id="st-lab-b"><span>⚔ ' + pick(NAME) + '</span><small>' + pick(SUB) + '</small></button>';
      box.insertBefore(d, box.children[1] || null);
      d.querySelector('#st-lab-b').addEventListener('click', () => { try { if (typeof closeWin === 'function') closeWin(); } catch (e) {} open(); });
      const cb = document.getElementById('st-cheat'); if (cb) cb.addEventListener('change', () => setTimeout(sync, 0));
    }
    sync();
  }
  function sync() { const d = document.getElementById('st-lab'); if (d) d.style.display = cheat() ? '' : 'none'; }
  if (typeof settingsWin === 'function') {
    const _sw = settingsWin;
    settingsWin = function () { const r = _sw.apply(this, arguments); try { addBtn(); } catch (e) {} setTimeout(() => { try { addBtn(); } catch (e) {} }, 80); return r; };
  }
})();
