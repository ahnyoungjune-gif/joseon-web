/* 편성 프리셋 5슬롯 (설계1, 12/07, 시스템 9): 전투 중 진형을 슬롯에 저장·불러오기.
   저장 위치 G.battlePresets = [{form:0~9}|null ×5] (게임 저장에 같이 들어감).
   조작: 전투 화면의 P1~P5 버튼(누르면 불러오기, Shift+누르기/우클릭=저장) 또는 Alt+1~5(불러오기)·Alt+Shift+1~5(저장).
   진형 바꾸기는 vsbattle.js 의 숫자키 처리(Digit1~0)를 그대로 흉내 내므로 vsbattle.js 는 건드리지 않는다. */
(function(){
  const SLOTS=5;                    // 슬롯 수
  const FORM_MAX=9;                 // 진형 인덱스 상한(진형 10종: 0~9)
  const LG=(()=>{const m=[...document.scripts].map(s=>/game_([A-Za-z-]+)\.js/.exec(s.getAttribute('src')||'')).find(Boolean);return m?m[1]:'ko';})();
  // [저장함, 불러옴, 빈 슬롯, 제목]
  const TX={ko:['저장했다','불러왔다','빈 슬롯','편성 프리셋'],en:['Saved','Loaded','Empty slot','Formation presets'],ja:['保存した','読み込んだ','空きスロット','編成プリセット'],
   'zh-CN':['已保存','已载入','空槽位','编队预设'],'zh-TW':['已儲存','已載入','空槽位','編隊預設'],es:['Guardado','Cargado','Ranura vacía','Preajustes de formación'],
   fr:['Enregistré','Chargé','Emplacement vide','Préréglages de formation'],de:['Gespeichert','Geladen','Leerer Platz','Formations-Vorlagen'],it:['Salvato','Caricato','Slot vuoto','Preset di formazione'],
   pt:['Salvo','Carregado','Slot vazio','Predefinições de formação'],ru:['Сохранено','Загружено','Пустой слот','Пресеты построений'],uk:['Збережено','Завантажено','Порожній слот','Пресети шикувань'],
   pl:['Zapisano','Wczytano','Pusty slot','Presety formacji'],tr:['Kaydedildi','Yüklendi','Boş slot','Dizilim ön ayarları'],ar:['تم الحفظ','تم التحميل','خانة فارغة','إعدادات التشكيل'],
   th:['บันทึกแล้ว','โหลดแล้ว','ช่องว่าง','พรีเซ็ตขบวนทัพ'],vi:['Đã lưu','Đã tải','Ô trống','Mẫu đội hình'],id:['Tersimpan','Dimuat','Slot kosong','Preset formasi']};
  const X=TX[LG]||TX.ko;
  const inBattle=()=>{const b=document.getElementById('battle');return !!b&&!b.hidden;};
  const store=()=>{if(typeof G==='undefined'||!G)return null;if(!Array.isArray(G.battlePresets))G.battlePresets=[];while(G.battlePresets.length<SLOTS)G.battlePresets.push(null);return G.battlePresets;};
  const curForm=()=>{const f=typeof G!=='undefined'&&G&&G.settings?+G.settings.form:0;return Number.isInteger(f)&&f>=0&&f<=FORM_MAX?f:0;};
  const formName=i=>{try{return String(VS_FORMS[i].n).replace(/\(.*\)/,'');}catch(e){return '#'+(i+1);}};
  const say1=t=>{try{if(typeof toast==='function')toast(t);}catch(e){}};
  let bar=null;
  function refresh(){
    if(!bar)return;const st=store();
    bar.style.display=inBattle()?'flex':'none';if(!st)return;
    [...bar.querySelectorAll('button')].forEach((b,i)=>{const p=st[i];b.textContent='P'+(i+1)+(p?' · '+formName(p.form):'');b.title=p?formName(p.form):X[2];b.style.opacity=p?'1':'.6';});
  }
  function save(i){const st=store();if(!st||i<0||i>=SLOTS)return;st[i]={form:curForm()};say1(`P${i+1} ${formName(st[i].form)} — ${X[0]}`);refresh();}
  function load(i){const st=store();if(!st||i<0||i>=SLOTS)return;const p=st[i];if(!p||!Number.isInteger(p.form)||p.form<0||p.form>FORM_MAX){say1(`P${i+1} — ${X[2]}`);return;}
    // vsbattle.js 의 키 처리가 Digit1~9, Digit0(=10번째)로 진형을 바꾼다
    const code='Digit'+(p.form===9?0:p.form+1);window.dispatchEvent(new KeyboardEvent('keydown',{code,key:String(p.form===9?0:p.form+1),bubbles:true,cancelable:true}));
    window.dispatchEvent(new KeyboardEvent('keyup',{code,key:String(p.form===9?0:p.form+1),bubbles:true}));say1(`P${i+1} ${formName(p.form)} — ${X[1]}`);refresh();}
  function build(){
    if(bar)return;bar=document.createElement('div');bar.title=X[3];
    bar.style.cssText='position:fixed;left:10px;bottom:10px;z-index:99998;display:none;gap:4px;flex-wrap:wrap;max-width:60vw';
    for(let i=0;i<SLOTS;i++){const b=document.createElement('button');b.className='btn';b.style.cssText='font:600 12px "Noto Sans KR",sans-serif;padding:3px 8px;min-height:0';
      b.addEventListener('click',e=>{e.stopPropagation();e.shiftKey?save(i):load(i);});
      b.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();save(i);});bar.appendChild(b);}
    document.body.appendChild(bar);
  }
  addEventListener('keydown',e=>{
    if(!inBattle()||!e.altKey||e.ctrlKey||e.metaKey)return;
    const m=/^Digit([1-5])$/.exec(e.code||'');if(!m)return;e.preventDefault();e.stopImmediatePropagation();
    const i=+m[1]-1;e.shiftKey?save(i):load(i);
  },true);
  new MutationObserver(()=>{if(document.body){build();refresh();}}).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['hidden']});
  window.BATTLECMD1207={save,load,slots:()=>(store()||[]).slice()};
})();
