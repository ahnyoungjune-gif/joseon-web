/* 전술 전투 키 (설계1, 12/07): 일시정지 Home · 속도 낮춤 Insert · 속도 높임 PageUp. 옵션(설정 창)에서 바꾸고 저장. Space 대쉬는 그대로.
   vsbattle.js 의 루프가 window.TACTKEYS.dtMul()/paused() 를 부른다(없으면 평소대로). */
(function(){
  const DEFAULT_KEYS=Object.freeze({pause:'Home',slow:'Insert',fast:'PageUp'});   // 기본값 상수 (e.code)
  // 18개 언어 글 (언어는 game_XX.js 스크립트 이름으로 판단, 없으면 한국어)
  const LG=(()=>{const m=[...document.scripts].map(s=>/game_([A-Za-z-]+)\.js/.exec(s.getAttribute('src')||'')).find(Boolean);return m?m[1]:'ko';})();
  const TX={ko:['전술 전투 키','Space 대쉬는 그대로','일시정지','속도 낮춤','속도 높임','바꾸기','기본값으로','누를 키…','일시정지','로 계속','속도'],
   en:['Battle keys','Space dash unchanged','Pause','Slower','Faster','Change','Reset to default','Press a key…','Paused','to resume','Speed'],
   ja:['戦闘キー','Spaceダッシュは変更なし','一時停止','速度を下げる','速度を上げる','変更','初期値に戻す','キーを押す…','一時停止中','で再開','速度'],
   'zh-CN':['战斗按键','Space 冲刺不变','暂停','减速','加速','更改','恢复默认','请按键…','已暂停','继续','速度'],
   'zh-TW':['戰鬥按鍵','Space 衝刺不變','暫停','減速','加速','更改','恢復預設','請按鍵…','已暫停','繼續','速度'],
   es:['Teclas de batalla','El dash con Espacio no cambia','Pausa','Más lento','Más rápido','Cambiar','Restablecer','Pulsa una tecla…','En pausa','para continuar','Velocidad'],
   fr:['Touches de combat','Le dash (Espace) reste inchangé','Pause','Ralentir','Accélérer','Changer','Par défaut','Appuyez sur une touche…','En pause','pour reprendre','Vitesse'],
   de:['Kampftasten','Space-Sprint bleibt','Pause','Langsamer','Schneller','Ändern','Standard','Taste drücken…','Pausiert','zum Fortsetzen','Tempo'],
   it:['Tasti di battaglia','Lo scatto con Spazio resta','Pausa','Più lento','Più veloce','Cambia','Predefiniti','Premi un tasto…','In pausa','per riprendere','Velocità'],
   pt:['Teclas de batalha','O dash com Espaço não muda','Pausar','Mais lento','Mais rápido','Mudar','Padrão','Pressione uma tecla…','Pausado','para continuar','Velocidade'],
   ru:['Клавиши боя','Рывок на Пробел без изменений','Пауза','Медленнее','Быстрее','Изменить','По умолчанию','Нажмите клавишу…','Пауза','— продолжить','Скорость'],
   uk:['Клавіші бою','Ривок на Пробіл без змін','Пауза','Повільніше','Швидше','Змінити','За замовчуванням','Натисніть клавішу…','Пауза','— продовжити','Швидкість'],
   pl:['Klawisze bitwy','Zryw na Spacji bez zmian','Pauza','Wolniej','Szybciej','Zmień','Domyślne','Naciśnij klawisz…','Pauza','aby wznowić','Prędkość'],
   tr:['Savaş tuşları','Boşluk atılması değişmez','Duraklat','Yavaşlat','Hızlandır','Değiştir','Varsayılan','Bir tuşa bas…','Duraklatıldı','devam için','Hız'],
   ar:['مفاتيح المعركة','اندفاع Space دون تغيير','إيقاف مؤقت','أبطأ','أسرع','تغيير','الافتراضي','اضغط مفتاحًا…','متوقف مؤقتًا','للمتابعة','السرعة'],
   th:['ปุ่มการรบ','Space พุ่งตัวไม่เปลี่ยน','หยุดชั่วคราว','ช้าลง','เร็วขึ้น','เปลี่ยน','ค่าเริ่มต้น','กดปุ่ม…','หยุดชั่วคราว','เพื่อเล่นต่อ','ความเร็ว'],
   vi:['Phím chiến đấu','Space lướt giữ nguyên','Tạm dừng','Chậm lại','Nhanh hơn','Đổi','Mặc định','Nhấn một phím…','Đã tạm dừng','để tiếp tục','Tốc độ'],
   id:['Tombol pertempuran','Dash Spasi tidak berubah','Jeda','Lebih lambat','Lebih cepat','Ubah','Bawaan','Tekan tombol…','Dijeda','untuk lanjut','Kecepatan']};
  const X=TX[LG]||TX.ko;
  const LABEL={pause:X[2],slow:X[3],fast:X[4]};
  const SPEEDS=[0.5,1,2],SK='tactkeys1207';
  let keys={...DEFAULT_KEYS},si=1,paused=false,hud=null;
  try{const s=JSON.parse(localStorage.getItem(SK)||'null');if(s)for(const k in DEFAULT_KEYS)if(typeof s[k]==='string'&&s[k])keys[k]=s[k];}catch(e){}
  const save=()=>{try{localStorage.setItem(SK,JSON.stringify(keys));}catch(e){}};
  const nice=c=>c.replace(/^Key/,'').replace(/^Digit/,'').replace('ArrowLeft','←').replace('ArrowRight','→').replace('ArrowUp','↑').replace('ArrowDown','↓');
  const inBattle=()=>{const b=document.getElementById('battle');return !!b&&!b.hidden;};
  function show(){
    if(!inBattle()){if(hud)hud.style.display='none';return;}
    if(!hud){hud=document.createElement('div');hud.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:99999;padding:4px 12px;background:rgba(20,14,8,.82);color:#f3e6c8;border:1px solid #a98c4a;border-radius:8px;font:600 13px "Noto Sans KR",sans-serif;pointer-events:none';document.body.appendChild(hud);}
    hud.style.display=(paused||si!==1)?'block':'none';hud.textContent=paused?`⏸ ${X[8]} (${nice(keys.pause)} ${X[9]})`:`${X[10]} ×${SPEEDS[si]}`;
  }
  window.TACTKEYS={paused:()=>paused&&inBattle(),dtMul:()=>SPEEDS[si],keys:()=>({...keys}),defaults:()=>({...DEFAULT_KEYS}),
    reset(){paused=false;si=1;show();}};
  let capturing=null;     // 옵션에서 키 바꾸는 중이면 어느 항목인지
  addEventListener('keydown',e=>{
    if(capturing){e.preventDefault();e.stopImmediatePropagation();if(e.code!=='Escape'&&e.code!=='Space'){for(const k in keys)if(keys[k]===e.code&&k!==capturing)keys[k]=keys[capturing];keys[capturing]=e.code;save();}capturing=null;const f=window.TACTKEYS._redraw;f&&f();return;}
    if(!inBattle())return;
    const k=e.code;
    if(k===keys.pause){e.preventDefault();e.stopImmediatePropagation();paused=!paused;show();}
    else if(k===keys.slow){e.preventDefault();e.stopImmediatePropagation();si=Math.max(0,si-1);show();}
    else if(k===keys.fast){e.preventDefault();e.stopImmediatePropagation();si=Math.min(SPEEDS.length-1,si+1);show();}
  },true);
  new MutationObserver(()=>{if(!inBattle())window.TACTKEYS.reset();}).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['hidden']});
  // 옵션(설정) 창 맨 아래에 키 바꾸기 칸 추가
  function addRows(){
    const body=document.querySelector('#win .win-body');if(!body||body.querySelector('.tk1207'))return;
    const box=document.createElement('div');box.className='tk1207';box.style.cssText='margin-top:12px;padding-top:8px;border-top:1px solid rgba(160,130,70,.4)';
    const draw=()=>{box.innerHTML=`<div class="sub" style="margin-bottom:6px"><b>${X[0]}</b> (${X[1]})</div>`+Object.keys(LABEL).map(k=>`<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="flex:1">${LABEL[k]}</span><b>${capturing===k?X[7]:nice(keys[k])}</b><button class="btn" data-k="${k}">${X[5]}</button></div>`).join('')+`<button class="btn" data-k="_reset" style="margin-top:4px">${X[6]}</button>`;
      box.querySelectorAll('button').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const k=b.dataset.k;if(k==='_reset'){keys={...DEFAULT_KEYS};save();capturing=null;}else capturing=k;draw();});};
    window.TACTKEYS._redraw=draw;draw();body.appendChild(box);
  }
  if(typeof settingsWin==='function'){const _sw=settingsWin;settingsWin=function(){const r=_sw.apply(this,arguments);try{addRows();}catch(e){console.error(e);}return r;};}
})();
