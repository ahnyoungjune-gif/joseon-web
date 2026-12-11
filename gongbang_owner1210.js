/* gongbang_owner1210.js — 설계4 12/10: 직업 「쩐주(전당포 주인)」 → 「공방 주인」. 안드로이드판·체험판 공통 한 파일.
   - 직업 id 는 'lender' 그대로(저장 호환). 이름·설명·능력치 경향은 이 파일이 PROFS 를 고친다(18개 언어 표 T).
   - 생산물 +15%: 곱하는 곳은 jobCraftBonus() 한 곳뿐. 옛 공방(craftWin)은 game*.js 의 만들기 확정 줄에서, 조립 공방(workshop1210.js)은 WS1210.onResult 에서 부른다(둘은 한 번에 하나만 돈다).
     소수점: 내림 + 남은 소수를 G.p.jobCraftFrac(1/1000개 단위 정수)에 모아 1개가 차면 더 준다 → 길게 보면 정확히 +15%.
   - 조립 공방 시작 조건: window.WS1210_OWNER(p) = (p.prof === 'lender') — 설계3 workshop1210.js 의 isOwner() 가 이 함수를 먼저 본다.
   - 옛 저장 이전: G.p.wsOwn1210 표지. 직업 일 진행(G.lq1209.jq.lender)을 마친 장 기준으로 새 장 길이에 맞춘다.
   - 공방 회사(이름·일꾼·월급·장부·월 수익·단계): 3D판(체험판·PC판)에서 조립 공방이 있을 때만(window.WS1210). 저장 키 G.p.wsCo. 안드로이드판엔 화면 없음. */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.__GBO1210) return; window.__GBO1210 = 1;
  const JOB = 'lender', RATE_PM = 150;            // 150/1000 = +15%
  const T = {"ko":{"coBtn":"🏭 공방 회사","coTitle":"공방 회사","coNoName":"이름 없음","coName":"회사 이름","coSave":"짓기","coStage":"단계","coCap":"일꾼","coOrders":"납품한 주문","coNext":"다음 단계","coNeedOrd":"주문 {n}건","coNeedMoney":"{n}냥","coYear":"{y}년부터","coUp":"키우기","coUpDone":"공방 회사가 「{s}」 단계로 커졌다","coMax":"가장 큰 단계다","coWorkers":"일꾼과 월급","coSkill":"솜씨","coWage":"월급","nyang":"냥","coFire":"내보내기","coNone":"아직 없다","coHire":"일꾼 들이기 · 들이는 값 {n}냥","coItem":"일꾼이 다달이 만들 물건","coLedger":"주문 장부 · 최근","coMonthT":"월 수익","coWhen":"때","coMade":"만든 것","coRev":"어림 매출","coMat":"재료비","coProfit":"남은 돈","coMonth":"{name}: 이번 달 물건 {made}개, 월급 {wage}냥, 남은 돈 {profit}냥","coEarly":"— 이 시대엔 아직 드문 꼴, 게임용 앞당김","coNote":"일꾼이 만든 물건은 짐에 들어가 장터에서 판다. 어림 매출은 시세로 셈한 값이고, 생산물 +15%는 내 손으로 만든 공방 물건에만 붙는다. 단계 이름은 조선 수공업의 사장·공장계·도가를 따랐고, 「상회」·「회사」는 상회사가 생긴 1883년부터 쓴다.","coDefBase":"한양","coSufNote":"끝말은 단계와 시대에 맞춰 저절로 붙는다 — 1883년 전엔 공방·도가·공계 도가·큰 도가, 뒤엔 상회·회사","sf_ws":"공방","sf_doga":"도가","sf_sang_old":"공계 도가","sf_sang":"상회","sf_big_old":"큰 도가","sf_big":"회사","st_solo":"홀로 공방","st_appr":"작은 공방","st_gye":"이름난 공방","st_doga":"도가급 공방","st_sang_old":"공계 도가","st_sang":"상회","st_big_old":"큰 도가","st_big":"회사","stn_solo":"관청에 매이지 않은 사장 혼자 꾸리는 공방","stn_appr":"장인이 도제를 들여 가르치며 함께 짓는 공방","stn_gye":"같은 일 장인들의 동업 조합 공장계에 든 이름난 공방 — 조선 후기","stn_doga":"물건을 함께 파는 도가를 꾸린 공방 — 조선 후기","stn_sang_old":"여러 공방이 계를 묶어 함께 파는 공계 도가 — 게임용 이름","stn_sang":"물건을 사고팔고 실어 나르는 상회 — 1883년 대동상회 같은 상회사부터","stn_big_old":"팔도에 물건을 대는 큰 도가 — 게임용 이름","stn_big":"직공과 기계를 둔 회사 — 1883년 뒤 상회사·근대 회사","n":"공방 주인","d":"관청에 매이지 않은 사장(私匠)으로 자기 공방을 꾸린다. 생산물 +15% (공방에서 만드는 물건 수, 소수점은 모아 두었다가 1개가 차면 더 준다).","bonus":"공방 주인 솜씨: 물건 {n}개 더 (생산물 +15%)","migr":"옛 저장의 「쩐주」가 「공방 주인」으로 이어졌다. 옛 효과(시작 자금 5배·상거래 +10%·점포 +20%)는 빠지고 생산물 +15%가 붙었다. 직업 일은 마친 장까지 그대로 이어진다."},"en":{"coBtn":"🏭 Workshop company","coTitle":"Workshop company","coNoName":"no name","coName":"Company name","coSave":"Name it","coStage":"Stage","coCap":"Workers","coOrders":"Orders delivered","coNext":"Next stage","coNeedOrd":"{n} orders","coNeedMoney":"{n} nyang","coYear":"from {y}","coUp":"Grow","coUpDone":"Your workshop company grew into \"{s}\"","coMax":"This is the largest stage","coWorkers":"Workers and wages","coSkill":"Skill","coWage":"Wage","nyang":" nyang","coFire":"Dismiss","coNone":"None yet","coHire":"Hire a worker · fee {n} nyang","coItem":"Goods your workers make each month","coLedger":"Order ledger · recent","coMonthT":"Monthly profit","coWhen":"When","coMade":"Made","coRev":"Est. sales","coMat":"Materials","coProfit":"Profit","coMonth":"{name}: {made} goods this month, wages {wage} nyang, profit {profit} nyang","coEarly":"— still rare in this era, moved earlier for the game","coNote":"Goods made by workers go to your stock to sell at market. Est. sales use market prices; Output +15% applies only to goods you make yourself in the workshop. Stage names follow Joseon crafts — private artisans, artisan guilds, dogas; \"Trading Co.\" and \"Company\" are used from 1883, when trading companies appeared.","coDefBase":"Hanyang","coSufNote":"The ending is added automatically by stage and era — before 1883: Workshop, Doga, Guild Doga, Grand Doga; after: Trading Co., Company","sf_ws":"Workshop","sf_doga":"Doga","sf_sang_old":"Guild Doga","sf_sang":"Trading Co.","sf_big_old":"Grand Doga","sf_big":"Company","st_solo":"One-person workshop","st_appr":"Small workshop","st_gye":"Renowned workshop","st_doga":"Doga-class workshop","st_sang_old":"Guild Doga","st_sang":"Trading Co.","st_big_old":"Grand Doga","st_big":"Company","stn_solo":"A private artisan, sajang, working alone, not bound to a government office","stn_appr":"A master teaching apprentices while they work together","stn_gye":"A renowned workshop in an artisan guild, gongjanggye, of the same trade — late Joseon","stn_doga":"Runs a doga that sells goods jointly — late Joseon","stn_sang_old":"Several workshops selling together as a guild doga — game name","stn_sang":"A trading company that buys, sells and ships — from the 1883 trading companies","stn_big_old":"A grand doga supplying all eight provinces — game name","stn_big":"A company with hired workers and machines — after 1883","n":"Workshop Owner","d":"A private artisan (sajang), bound to no government office, running a workshop of your own. Output +15% (number of goods made in the workshop; fractions are saved up and paid out as a whole item).","bonus":"Workshop Owner's skill: {n} more goods (output +15%)","migr":"In old saves, the \"Moneylender\" carries on as the \"Workshop Owner\". The old effects (5x starting funds · trade +10% · shops +20%) are removed and output +15% is added. Job progress carries over up to the last chapter you finished."},"ja":{"n":"工房主","d":"役所に縛られない私匠（サジャン、民間の職人）として自分の工房を営む。生産物 +15%（工房で作る品の数。端数は貯めておき、1個分たまると追加でもらえる）。","bonus":"工房主の腕前：品が{n}個増えた（生産物 +15%）","migr":"古いセーブの「金貸し」は「工房主」に引き継がれた。旧効果（初期資金5倍・商取引 +10%・店舗 +20%）はなくなり、生産物 +15%が付いた。職業の進み具合は終えた章までそのまま引き継がれる。"},"zh-CN":{"n":"作坊主","d":"不受官府束缚的私匠（民间工匠），经营自己的作坊。产出 +15%（作坊制作的物品数量，小数部分会累积，满 1 件时额外发放）。","bonus":"作坊主的手艺：多做了 {n} 件（产出 +15%）","migr":"旧存档中的「放贷人」已延续为「作坊主」。旧效果（初始资金5倍·商业 +10%·店铺 +20%）已移除，改为产出 +15%。职业进度保留到已完成的章节。"},"zh-TW":{"n":"作坊主","d":"不受官府束縛的私匠（民間工匠），經營自己的作坊。產出 +15%（作坊製作的物品數量，小數部分會累積，滿 1 件時額外發放）。","bonus":"作坊主的手藝：多做了 {n} 件（產出 +15%）","migr":"舊存檔中的「放貸人」已延續為「作坊主」。舊效果（初始資金5倍·商業 +10%·店鋪 +20%）已移除，改為產出 +15%。職業進度保留到已完成的章節。"},"es":{"n":"Dueño de taller","d":"Artesano privado (sajang), sin atadura a ninguna oficina del gobierno, que dirige su propio taller. Producción +15% (número de objetos que se hacen en el taller; las fracciones se acumulan y se entregan como un objeto entero).","bonus":"Oficio de Dueño de taller: {n} objetos más (producción +15%)","migr":"En las partidas antiguas, el «Prestamista» continúa como «Dueño de taller». Se quitan los efectos antiguos (fondos iniciales x5 · comercio +10% · tiendas +20%) y se añade producción +15%. El progreso del oficio se conserva hasta el último capítulo terminado."},"pt":{"n":"Dono de oficina","d":"Artesão privado (sajang), sem vínculo com repartição do governo, que toca a própria oficina. Produção +15% (número de peças feitas na oficina; as frações se acumulam e são entregues como uma peça inteira).","bonus":"Ofício do Dono de oficina: {n} peças a mais (produção +15%)","migr":"Nos saves antigos, o \"Agiota\" continua como \"Dono de oficina\". Os efeitos antigos (fundos iniciais x5 · comércio +10% · lojas +20%) saem e entra produção +15%. O progresso da profissão é mantido até o último capítulo concluído."},"de":{"n":"Werkstattbesitzer","d":"Ein freier Handwerker (Sajang), an kein Amt gebunden, der seine eigene Werkstatt führt. Produktion +15% (Anzahl der in der Werkstatt hergestellten Waren; Bruchteile werden angespart und als ganzes Stück ausgezahlt).","bonus":"Können des Werkstattbesitzers: {n} Waren mehr (Produktion +15%)","migr":"In alten Spielständen wird der \"Geldverleiher\" als \"Werkstattbesitzer\" fortgeführt. Die alten Effekte (5x Startkapital · Handel +10% · Läden +20%) entfallen, dafür gibt es Produktion +15%. Der Berufsfortschritt bleibt bis zum zuletzt abgeschlossenen Kapitel erhalten."},"fr":{"n":"Patron d’atelier","d":"Artisan libre (sajang), lié à aucun bureau de l’État, qui tient son propre atelier. Production +15% (nombre d’objets fabriqués à l’atelier ; les fractions s’accumulent et sont versées en objet entier).","bonus":"Savoir-faire du Patron d’atelier : {n} objets de plus (production +15%)","migr":"Dans les anciennes sauvegardes, l’« Usurier » devient le « Patron d’atelier ». Les anciens effets (fonds de départ x5 · commerce +10% · boutiques +20%) sont retirés et la production +15% est ajoutée. La progression du métier est conservée jusqu’au dernier chapitre terminé."},"ru":{"n":"Владелец мастерской","d":"Вольный ремесленник (саджан), не привязанный к казённым ведомствам, держит свою мастерскую. Выпуск +15% (число изделий, сделанных в мастерской; дробная часть копится и выдаётся целым изделием).","bonus":"Умение владельца мастерской: на {n} изделий больше (выпуск +15%)","migr":"В старых сохранениях «Ростовщик» продолжается как «Владелец мастерской». Старые эффекты (стартовые деньги x5 · торговля +10% · лавки +20%) убраны, добавлен выпуск +15%. Прогресс профессии сохраняется до последней пройденной главы."},"vi":{"n":"Chủ xưởng","d":"Một tư tượng (sajang, thợ thủ công tự do) không bị ràng buộc với nha môn, tự mở xưởng của mình. Sản lượng +15% (số món đồ làm ra trong xưởng; phần lẻ được tích lại, đủ 1 món thì được trả thêm).","bonus":"Tay nghề Chủ xưởng: thêm {n} món đồ (sản lượng +15%)","migr":"Trong bản lưu cũ, «Người cho vay» được chuyển thành «Chủ xưởng». Hiệu ứng cũ (vốn khởi đầu x5 · thương mại +10% · cửa hàng +20%) bị bỏ, thay bằng sản lượng +15%. Tiến độ nghề được giữ nguyên đến chương đã hoàn thành."},"id":{"n":"Pemilik Bengkel","d":"Perajin swasta (sajang) yang tidak terikat kantor pemerintah dan mengelola bengkelnya sendiri. Hasil produksi +15% (jumlah barang yang dibuat di bengkel; pecahan dikumpulkan dan dibayarkan sebagai satu barang utuh).","bonus":"Keahlian Pemilik Bengkel: {n} barang lagi (hasil produksi +15%)","migr":"Di simpanan lama, \"Rentenir\" berlanjut sebagai \"Pemilik Bengkel\". Efek lama (dana awal x5 · perdagangan +10% · toko +20%) dihapus dan diganti hasil produksi +15%. Kemajuan pekerjaan tetap tersimpan sampai bab terakhir yang selesai."},"tr":{"n":"Atölye Sahibi","d":"Hiçbir devlet dairesine bağlı olmayan özel zanaatkâr (sajang) olarak kendi atölyesini işletir. Üretim +15% (atölyede yapılan eşya sayısı; küsuratlar biriktirilir ve tam bir eşya olunca verilir).","bonus":"Atölye Sahibi becerisi: {n} eşya fazla (üretim +15%)","migr":"Eski kayıtlardaki “Tefeci”, “Atölye Sahibi” olarak devam ediyor. Eski etkiler (5 kat başlangıç parası · ticaret +10% · dükkânlar +20%) kaldırıldı, yerine üretim +15% geldi. Meslek ilerlemesi bitirdiğin son bölüme kadar korunur."},"pl":{"n":"Właściciel warsztatu","d":"Wolny rzemieślnik (sajang), niezwiązany z żadnym urzędem, który prowadzi własny warsztat. Produkcja +15% (liczba wyrobów robionych w warsztacie; ułamki się sumują i są wypłacane jako cały wyrób).","bonus":"Fach właściciela warsztatu: {n} wyrobów więcej (produkcja +15%)","migr":"W starych zapisach „Lichwiarz” przechodzi w „Właściciela warsztatu”. Stare efekty (fundusze startowe x5 · handel +10% · sklepy +20%) znikają, dochodzi produkcja +15%. Postęp zawodu zostaje zachowany do ostatniego ukończonego rozdziału."},"it":{"n":"Padrone di bottega","d":"Artigiano privato (sajang), non legato ad alcun ufficio di governo, che manda avanti la propria bottega. Produzione +15% (numero di oggetti fatti in bottega; le frazioni si accumulano e vengono date come un oggetto intero).","bonus":"Mestiere del Padrone di bottega: {n} oggetti in più (produzione +15%)","migr":"Nei vecchi salvataggi, l'\"Usuraio\" prosegue come \"Padrone di bottega\". I vecchi effetti (fondi iniziali x5 · commercio +10% · negozi +20%) sono rimossi e si aggiunge produzione +15%. I progressi del mestiere restano fino all'ultimo capitolo completato."},"uk":{"n":"Власник майстерні","d":"Вільний ремісник (саджан), не прив'язаний до казенних установ, тримає власну майстерню. Виробництво +15% (кількість виробів, зроблених у майстерні; дробова частина накопичується й видається цілим виробом).","bonus":"Уміння власника майстерні: на {n} виробів більше (виробництво +15%)","migr":"У старих збереженнях «Лихвар» продовжується як «Власник майстерні». Старі ефекти (стартові гроші x5 · торгівля +10% · крамниці +20%) прибрано, додано виробництво +15%. Поступ професії зберігається до останнього пройденого розділу."},"th":{"n":"เจ้าของโรงช่าง","d":"ช่างอิสระ (ซาจัง) ที่ไม่ขึ้นกับหน่วยราชการ ดำเนินโรงช่างของตนเอง ผลผลิต +15% (จำนวนของที่ทำในโรงช่าง เศษจะสะสมไว้ ครบ 1 ชิ้นจึงได้เพิ่ม)","bonus":"ฝีมือเจ้าของโรงช่าง: ได้ของเพิ่ม {n} ชิ้น (ผลผลิต +15%)","migr":"\"นายทุนเงินกู้\" ในเซฟเก่าเปลี่ยนเป็น \"เจ้าของโรงช่าง\" ผลเดิม (ทุนเริ่มต้น x5 · การค้า +10% · ร้านค้า +20%) ถูกนำออก และได้ผลผลิต +15% แทน ความคืบหน้าอาชีพยังคงอยู่จนถึงบทที่จบแล้ว"},"ar":{"n":"صاحب ورشة","d":"حِرفي حرّ (سا-جانغ) لا يتبع أي ديوان حكومي، يدير ورشته الخاصة. الإنتاج +15% (عدد المصنوعات في الورشة؛ تُجمع الكسور وتُصرف قطعةً كاملة عند اكتمالها).","bonus":"مهارة صاحب الورشة: {n} قطع إضافية (الإنتاج +15%)","migr":"في الحفظ القديم صار «المرابي» «صاحب ورشة». أُزيلت التأثيرات القديمة (رأس المال الأوّلي ×5 · التجارة +10% · المتاجر +20%) وأُضيف الإنتاج +15%. يبقى تقدّم المهنة حتى آخر فصل أنهيته."}};
  const lang = () => { try { return window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  const tx = k => { const a = T[lang()] || T.en || T.ko; return (a && a[k]) || (T.en && T.en[k]) || T.ko[k] || k; };
  const isWsOwner = p => { try { p = p || (G && G.p); return !!(p && p.prof === JOB); } catch (e) { return false; } };

  /* ---- 1. 직업 표(PROFS) 고치기: 이름·설명·고정 능력치·연구 분야. 옛 효과 moneyMul(시작 자금 5배)은 뺀다 ---- */
  function patchProf() {
    try {
      if (typeof PROFS === 'undefined') return false;
      const pf = PROFS.find(x => x.id === JOB); if (!pf) return false;
      const a = T[lang()] || T.en;
      pf.n = a.n; pf.d = a.d; pf.fixed = { cra: 60 }; pf.fields = ['craft', 'biz']; delete pf.moneyMul; pf.wsOwner = 1;
      return true;
    } catch (e) { return false; }
  }
  patchProf();

  /* ---- 2. 생산물 +15% (유일하게 곱하는 곳) ---- */
  function jobCraftBonus(n, t) {
    if (!isWsOwner() || !(n > 0)) return 0;
    const p = G.p, x = Math.floor(n) * RATE_PM + ((p.jobCraftFrac | 0) % 1000);
    const b = Math.floor(x / 1000); p.jobCraftFrac = x % 1000;
    if (b > 0) { try { G.news.push(tx('bonus').split('{n}').join(b)); } catch (e) { } }
    try { ledgerAdd(t, n + b); } catch (e) { }
    return b;
  }
  /* 미리 보기(상태 안 바꿈): 지금 적립분까지 넣어 n 개가 몇 개가 되는지 */
  const jobCraftPreview = (n, frac) => { const x = Math.floor(n) * RATE_PM + ((frac == null ? ((G.p && G.p.jobCraftFrac) | 0) : frac) % 1000); return { total: n + Math.floor(x / 1000), frac: x % 1000 }; };

  /* ---- 3. 조립 공방 연결(3D판): 시작 조건 + 납품 결과 ---- */
  window.WS1210_OWNER = p => isWsOwner(p);
  function hookWs() {
    const W = window.WS1210; if (!W || W.__gbo) return; W.__gbo = 1;
    const prev = W.onResult;
    W.onResult = function (out) {
      try { if (typeof prev === 'function') prev(out); } catch (e) { }
      try {
        if (!out || !out.product || !isWsOwner()) return;
        const t = findTechByProd(out.product);
        const b = jobCraftBonus(out.made, t);
        if (b > 0) { G.p.prods[out.product] = (G.p.prods[out.product] || 0) + b; out.bonus = b; }
      } catch (e) { console.error('gbo1210', e); }
    };
  }
  function findTechByProd(nm) { try { for (const id of (G.p.techs || [])) { const t = TECH[id]; if (t && t.prod && t.prod.n === nm) return t; } } catch (e) { } return null; }

  /* ---- 4. 옛 저장 이전 ---- */
  const OLD_CH = 11, NEW_CH = 11, V1_CH = 4;   // 옛 쩐주: 장마다 10+1개 → 새 공방 주인도 10+1개(1210b). 1210a 판은 3+1개였음
  /* 1210a 판(장마다 4개)으로 이미 옮겨졌거나 새로 시작한 저장: 마친 장 수 × 11 로 다시 맞춘다(진행 중 직업 일감은 비움) */
  function remapV1(g) {
    const rec = g.p.wsOwn1210; if (!rec || rec.per === NEW_CH) return;
    try {
      const s = g.lq1209, n = s && s.jq ? (s.jq[JOB] | 0) : 0;
      if (n > 0) {
        const ch = Math.min(10, Math.floor(n / V1_CH)); s.jq[JOB] = ch * NEW_CH; rec.jqV1 = n; rec.jqNew = ch * NEW_CH;
        if (Array.isArray(s.act)) s.act = s.act.filter(a => !(a && a.lane === 'job'));
      }
    } catch (e) { rec.err = String(e); }
    rec.per = NEW_CH;
  }
  function migrate(g, quiet) {
    if (!g || !g.p || g.p.prof !== JOB) return null;
    if (g.p.wsOwn1210) { remapV1(g); return null; }
    const rec = { v: 2, per: NEW_CH, y: g.y, m: g.m, old: 1 };
    try {
      const s = g.lq1209;
      if (s && s.jq && (s.jq[JOB] | 0) > 0) {
        const old = s.jq[JOB] | 0, ch = Math.min(10, Math.floor(old / OLD_CH));
        s.jq[JOB] = ch * NEW_CH; rec.jqOld = old; rec.jqNew = ch * NEW_CH;
        if (Array.isArray(s.act)) { const b = s.act.length; s.act = s.act.filter(a => !(a && a.lane === 'job')); rec.actDrop = b - s.act.length; }
      }
    } catch (e) { rec.err = String(e); }
    g.p.jobCraftFrac = g.p.jobCraftFrac | 0;
    g.p.wsOwn1210 = rec;
    if (!quiet) { try { (typeof toast === 'function') ? toast(tx('migr')) : 0; G.news.push(tx('migr')); } catch (e) { } }
    return rec;
  }
  let startingNew = false;
  function wrapGlobals() {
    if (typeof startGame === 'function' && !startGame.__gbo && !window.__gboW_startGame) {
      const f = startGame; const w = function () { startingNew = true; let r; try { patchProf(); r = f.apply(this, arguments); } finally { try { if (G && G.p && G.p.prof === JOB && !G.p.wsOwn1210) G.p.wsOwn1210 = { v: 2, per: NEW_CH, y: G.y, m: G.m, new: 1 }; } catch (e) { } startingNew = false; } return r; };
      w.__gbo = 1; window.__gboW_startGame = 1; window.startGame = w; try { startGame = w; } catch (e) { }
    }
    if (typeof loadSlot === 'function' && !loadSlot.__gbo && !window.__gboW_loadSlot) {
      const f = loadSlot; const w = function () { const r = f.apply(this, arguments); try { migrate(G, false); } catch (e) { } return r; };
      w.__gbo = 1; window.__gboW_loadSlot = 1; window.loadSlot = w; try { loadSlot = w; } catch (e) { }
    }
    if (typeof refresh === 'function' && !refresh.__gbo && !window.__gboW_refresh) {
      const f = refresh; const w = function () { try { if (!startingNew) migrate(G, false); } catch (e) { } return f.apply(this, arguments); };
      w.__gbo = 1; window.__gboW_refresh = 1; window.refresh = w; try { refresh = w; } catch (e) { }
    }
    if (typeof monthly === 'function' && !monthly.__gbo && !window.__gboW_monthly) {
      const f = monthly; const w = function () { const r = f.apply(this, arguments); const go = () => { try { coMonth(); } catch (e) { console.error('gbo1210 month', e); } }; if (r && typeof r.then === 'function') r.then(go); else go(); return r; };
      w.__gbo = 1; window.__gboW_monthly = 1; window.monthly = w; try { monthly = w; } catch (e) { }
    }
  }

  /* ---- 5. 공방 회사 (3D판 + 공방 주인만) ---- */
  const is3D = () => !!window.WS1210;
  // 고증: 경공장·외공장(관영) → 사장(私匠) → 공장계(工匠契) → 도가(都家) → 근대 공장(工場). 근거는 검수_보고.md
  // 1210b: 단계 0~5 = 공방방해사건 설계서 co.stage 와 같게. 4·5 는 보이는 이름만 1883년(대동상회 등 상회사) 앞뒤로 바뀐다(5-3-1·5절)
  const STAGES = [
    { k: 'solo', cap: 0, cost: 0, need: 0, mul: 1.0 },
    { k: 'appr', cap: 2, cost: 300, need: 2, mul: 1.0 },
    { k: 'gye', cap: 5, cost: 1200, need: 6, mul: 1.1, hint: 1700 },
    { k: 'doga', cap: 10, cost: 4000, need: 12, mul: 1.2, hint: 1750 },
    { k: 'sang', cap: 20, cost: 10000, need: 20, mul: 1.3, hint: 1750, era: 1883 },
    { k: 'big', cap: 30, cost: 25000, need: 35, mul: 1.4, hint: 1750, era: 1883 }
  ];
  const SANG_Y = 1883;
  /* 보이는 단계 이름: era 가 있는 단계는 1883 전 st_<k>_old(공계 도가·큰 도가), 뒤 st_<k>(상회·회사) */
  const stKey = (i, y) => { const s = STAGES[i] || STAGES[0]; return 'st_' + s.k + (s.era && (y == null ? G.y : y) < s.era ? '_old' : ''); };
  /* 회사 이름 = 사람이 지은 앞이름 + 시대·단계에 맞는 끝말. 사람이 끝말까지 쳐도 떼고 다시 붙인다 */
  const SUFFIX_RE = /\s*(주식회사|회사|상회|상사|공계\s*도가|큰\s*도가|도가|공방|공장|company|co\.?|trading|guild\s*hall|grand\s*guild|guild|workshop|factory)\s*$/i;
  const baseOf = nm => { let s = String(nm || '').trim(), prev; do { prev = s; s = s.replace(SUFFIX_RE, '').trim(); } while (s && s !== prev); return s; };
  const sufKey = (i, y) => { const yy = y == null ? G.y : y; return i >= 5 ? (yy < SANG_Y ? 'sf_big_old' : 'sf_big') : i === 4 ? (yy < SANG_Y ? 'sf_sang_old' : 'sf_sang') : i === 3 ? 'sf_doga' : 'sf_ws'; };
  const fullName = (c, y) => { const b = baseOf(c.name) || tx('coDefBase'); return b + ' ' + tx(sufKey(c.stage | 0, y)); };
  const HIRE = 40;
  const wageOf = sk => 4 + Math.round(sk / 10);
  const NAMES = ['돌쇠', '막동', '개똥', '삼돌', '덕보', '복남', '만석', '칠복', '순돌', '판석', '억쇠', '봉수'];
  function co() {
    const p = G.p; if (!p.wsCo || typeof p.wsCo !== 'object') p.wsCo = { v: 2, name: '', stage: 0, workers: [], ledger: [], months: [], item: null, orders: 0, seq: 0 };
    const c = p.wsCo; c.workers = c.workers || []; c.ledger = c.ledger || []; c.months = c.months || [];
    if ((c.v | 0) < 2) { if ((c.stage | 0) >= 4) c.stage = 5; c.name = baseOf(c.name); c.v = 2; }   // 1210a: 4 = 근대 공장 → 5 큰 도가/회사, 이름은 앞이름만 남김
    if (!c.dd1211) { c.dd1211 = 1; try { dedupMonths(c); } catch (e) { } }
    return c;
  }
  /* 1211: 이미 겹쳐 쌓인 같은 달 2번째 이후 행을 한 번만 정리. 이중 차감된 임금·재료비는 돌려주고, 겹쳐 만든 물건은 거둠 */
  function dedupMonths(c) {
    const seen = {}, keep = []; let refund = 0, made = {};
    for (const r of c.months) { const k = r.y + '-' + r.m; if (seen[k]) { refund += (r.wage | 0) + (r.mat | 0); if (r.item && r.made) made[r.item] = (made[r.item] || 0) + r.made; } else { seen[k] = 1; keep.push(r); } }
    if (keep.length === c.months.length) return;
    c.months = keep; const p = G.p; if (!p) return;
    p.money = (p.money || 0) + refund;
    if (p.prods) for (const n in made) p.prods[n] = Math.max(0, (p.prods[n] || 0) - made[n]);
    c.dedupRefund = refund;
    try { G.news.push('[공방 회사] 겹쳐 적힌 월 장부를 바로잡고 이중으로 빠진 ' + refund + '냥을 돌려받았다.'); } catch (e) { }
  }
  function ledgerAdd(t, n) {
    if (!is3D() || !isWsOwner()) return;
    const c = co(); c.orders++; if (t) c.item = t.id;
    c.ledger.push({ y: G.y, m: G.m, item: t && t.prod ? t.prod.n : '?', n, val: t && t.prod ? n * (t.prod.price || 0) : 0 }); while (c.ledger.length > 40) c.ledger.shift();
  }
  function coMonth() {
    if (!is3D() || !isWsOwner() || !G.p.wsCo) return;
    const p = G.p, c = co(), st = STAGES[c.stage] || STAGES[0];
    const ym = (G.y | 0) * 100 + (G.m | 0); if (c._ym === ym) return; c._ym = ym;   // 1211: 같은 달 두 번째 호출은 건너뜀(월표 중복 방지)
    let wage = 0; for (const w of c.workers) wage += w.wage;
    let made = 0, mat = 0, rev = 0; const t = c.item && TECH[c.item];
    if (t && t.prod && c.workers.length) {
      let want = 0; for (const w of c.workers) want += Math.floor((1 + w.sk / 40) * (typeof prodMult === 'function' ? prodMult(t) : 1) * st.mul);
      const cap = Math.min(want, Math.floor(Math.max(0, p.money - wage) / Math.max(1, t.prod.cost)), typeof matsCapT === 'function' ? matsCapT(t) : Infinity);
      made = Math.max(0, cap | 0);
      if (made > 0) { mat = made * t.prod.cost; p.money -= mat; p.prods[t.prod.n] = (p.prods[t.prod.n] || 0) + made; if (typeof matsUseT === 'function') matsUseT(t, made); rev = made * (t.prod.price || 0); }
    }
    p.money -= wage; if (p.money < 0) { p.money = 0; }
    const row = { y: G.y, m: G.m, made, item: t && t.prod ? t.prod.n : '', rev, wage, mat, profit: rev - wage - mat };
    c.months.push(row); while (c.months.length > 24) c.months.shift();
    if (c.workers.length) { try { G.news.push(tx('coMonth').replace('{name}', fullName(c)).replace('{made}', made).replace('{wage}', wage).replace('{profit}', row.profit)); } catch (e) { } }
  }
  function canUp(c) {
    const nx = STAGES[c.stage + 1]; if (!nx) return { ok: false, why: tx('coMax') };
    if (nx.min && G.y < nx.min) return { ok: false, why: tx('coYear').replace('{y}', nx.min) };
    if (c.orders < nx.need) return { ok: false, why: tx('coNeedOrd').replace('{n}', nx.need) };
    if (G.p.money < nx.cost) return { ok: false, why: tx('coNeedMoney').replace('{n}', nx.cost) };
    return { ok: true };
  }
  function esc2(s) { return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]); }
  function openCo() {
    if (!is3D() || !isWsOwner()) return;
    const c = co(); let ov = document.getElementById('gbo-co'); if (ov) ov.remove();
    ov = document.createElement('div'); ov.id = 'gbo-co';
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(20,12,4,.72);display:flex;align-items:center;justify-content:center;font-family:inherit';
    const st = STAGES[c.stage], nx = STAGES[c.stage + 1], up = canUp(c), y = G.y;
    const stName = i => tx(stKey(i, y)) + (STAGES[i].hint && y < STAGES[i].hint ? ' ' + tx('coEarly') : '');
    const stNote = i => tx('stn_' + STAGES[i].k + (STAGES[i].era && y < STAGES[i].era ? '_old' : ''));
    const techs = (G.p.techs || []).map(id => TECH[id]).filter(t => t && t.prod);
    const last = c.months[c.months.length - 1];
    ov.innerHTML = `<div style="background:#f3e7c9;color:#2b1d0e;border-radius:10px;width:min(920px,96vw);max-height:92vh;overflow:auto;padding:16px 20px;font-size:18px">
      <div style="display:flex;justify-content:space-between;align-items:center;background:#52381f;color:#f6e6c0;margin:-16px -20px 12px;padding:10px 20px;border-radius:10px 10px 0 0;font-size:22px;font-weight:bold"><span>${esc2(tx('coTitle'))} — <span id="gbo-full">${esc2(fullName(c))}</span></span><button id="gbo-x" style="font-size:18px">✕</button></div>
      <p>${esc2(tx('coName'))}: <input id="gbo-nm" maxlength="16" value="${esc2(baseOf(c.name))}" placeholder="${esc2(tx('coDefBase'))}" style="font-size:18px;width:10em"> + <b>${esc2(tx(sufKey(c.stage | 0, y)))}</b> <button id="gbo-nmok">${esc2(tx('coSave'))}</button><br><span style="font-size:15px;color:#5a4a2a">${esc2(tx('coSufNote'))}</span></p>
      <p><b>${esc2(tx('coStage'))}: ${esc2(stName(c.stage))}</b> <span style="color:#5a4a2a">— ${esc2(stNote(c.stage))}</span><br>${esc2(tx('coCap'))} ${c.workers.length}/${st.cap} · ${esc2(tx('coOrders'))} ${c.orders}</p>
      ${nx ? `<p>${esc2(tx('coNext'))}: <b>${esc2(stName(c.stage + 1))}</b> — ${esc2(tx('coNeedOrd').replace('{n}', nx.need))} · ${esc2(tx('coNeedMoney').replace('{n}', nx.cost))}${nx.min ? ' · ' + esc2(tx('coYear').replace('{y}', nx.min)) : ''} · <button id="gbo-up" ${up.ok ? '' : 'disabled'}>${esc2(tx('coUp'))}</button> ${up.ok ? '' : '<span style="color:#a33">' + esc2(up.why) + '</span>'}</p>` : `<p>${esc2(tx('coMax'))}</p>`}
      <h3 style="margin:10px 0 4px">${esc2(tx('coWorkers'))}</h3>
      <table style="width:100%;border-collapse:collapse">${c.workers.map((w, i) => `<tr><td>${esc2(w.n)}</td><td>${esc2(tx('coSkill'))} ${w.sk}</td><td>${esc2(tx('coWage'))} ${w.wage}${esc2(tx('nyang'))}</td><td><button data-fire="${i}">${esc2(tx('coFire'))}</button></td></tr>`).join('') || `<tr><td>${esc2(tx('coNone'))}</td></tr>`}</table>
      <p><button id="gbo-hire" ${c.workers.length >= st.cap || G.p.money < HIRE ? 'disabled' : ''}>${esc2(tx('coHire').replace('{n}', HIRE))}</button></p>
      <p>${esc2(tx('coItem'))}: <select id="gbo-item" style="font-size:17px">${techs.map(t => `<option value="${t.id}" ${c.item === t.id ? 'selected' : ''}>${esc2(t.prod.n)}</option>`).join('')}</select></p>
      <h3 style="margin:10px 0 4px">${esc2(tx('coLedger'))}</h3>
      <table style="width:100%;border-collapse:collapse;font-size:16px">${c.ledger.slice(-8).reverse().map(l => `<tr><td>${l.y}.${l.m}</td><td>${esc2(l.item)}</td><td>${l.n}</td><td>~${l.val}${esc2(tx('nyang'))}</td></tr>`).join('') || `<tr><td>${esc2(tx('coNone'))}</td></tr>`}</table>
      <h3 style="margin:10px 0 4px">${esc2(tx('coMonthT'))}</h3>
      <table style="width:100%;border-collapse:collapse;font-size:16px"><tr><th>${esc2(tx('coWhen'))}</th><th>${esc2(tx('coMade'))}</th><th>${esc2(tx('coRev'))}</th><th>${esc2(tx('coWage'))}</th><th>${esc2(tx('coMat'))}</th><th>${esc2(tx('coProfit'))}</th></tr>${c.months.slice(-6).reverse().map(r => `<tr><td>${r.y}.${r.m}</td><td>${r.made} ${esc2(r.item)}</td><td>${r.rev}</td><td>${r.wage}</td><td>${r.mat}</td><td style="color:${r.profit >= 0 ? '#2e6b2e' : '#a33'}">${r.profit}</td></tr>`).join('') || `<tr><td colspan="6">${esc2(tx('coNone'))}</td></tr>`}</table>
      <p style="font-size:15px;color:#5a4a2a">${esc2(tx('coNote'))}${last ? '' : ''}</p></div>`;
    document.body.appendChild(ov);
    const $ = s => ov.querySelector(s);
    $('#gbo-x').onclick = () => ov.remove();
    $('#gbo-nmok').onclick = () => { c.name = baseOf(String($('#gbo-nm').value || '').slice(0, 16)); openCo(); };
    if ($('#gbo-up')) $('#gbo-up').onclick = () => { const u = canUp(c); if (!u.ok) return; G.p.money -= STAGES[c.stage + 1].cost; c.stage++; try { G.news.push(tx('coUpDone').replace('{s}', tx(stKey(c.stage)))); } catch (e) { } openCo(); };
    $('#gbo-hire').onclick = () => { if (c.workers.length >= st.cap || G.p.money < HIRE) return; G.p.money -= HIRE; const sk = 20 + Math.floor(Math.random() * 51); c.seq = (c.seq | 0) + 1; c.workers.push({ n: (lang() === 'ko' ? NAMES[c.seq % NAMES.length] : 'Worker ' + c.seq), sk, wage: wageOf(sk) }); openCo(); };
    ov.querySelectorAll('[data-fire]').forEach(b => b.onclick = () => { c.workers.splice(+b.dataset.fire, 1); openCo(); });
    const sel = $('#gbo-item'); if (sel) sel.onchange = () => { c.item = sel.value; };
    try { if (typeof refresh === 'function') refresh(); } catch (e) { }
  }
  /* 조립 공방 창(#ws1210) 머리에 「공방 회사」 단추를 붙인다 */
  function addCoBtn() {
    if (!is3D() || !isWsOwner()) return;
    const hd = document.querySelector('#ws1210 .hd'); if (!hd || hd.querySelector('.gbo-btn')) return;
    const b = document.createElement('button'); b.className = 'gbo-btn'; b.textContent = tx('coBtn'); b.style.cssText = 'margin-left:auto;font-size:17px;padding:6px 14px';
    b.onclick = e => { e.stopPropagation(); openCo(); }; hd.appendChild(b);
  }
  try { new MutationObserver(() => { if (document.getElementById('ws1210')) addCoBtn(); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }

  function init() { patchProf(); wrapGlobals(); hookWs(); }
  init(); try { window.addEventListener('load', init); setTimeout(init, 0); setTimeout(init, 1500); } catch (e) { }

  window.isWsOwner = isWsOwner; window.jobCraftBonus = jobCraftBonus;
  window.GBO1210 = { JOB, RATE_PM, T, STAGES, isWsOwner, jobCraftBonus, jobCraftPreview, migrate, openCo, coMonth, co, patchProf, fullName, baseOf, stKey, version: 2 };
})();
