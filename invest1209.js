/* ==== invest1209.js (설계3c 12/09, 사용자 「모든 건물에 투자 기능 있니? 없는 건물에 투자 넣어」): 건물 투자(estate.js, Lv 1~10 · 비용·하루 지분 수익 곡선 그대로)에 건물 성격에 맞는 효과를 더한다.
   - 투자하기 단추는 어느 건물이든 이미 붙어 있었다(내 점포 myshop·관아 gwana(내 영지만) 빼고). 그런데 효과 글·실제 효과가 있는 건물은 28곳뿐, 나머지 90곳은 「상업이 매달 오른다」 한 줄(건물 통계가 없으면 아무 효과 없음)이었다.
   - 여기서: ① 나루(port)에도 투자 허용 ② 효과가 없던 건물마다 종류별 효과(병력·훈련·세수·교역·연구·위생·체력·명성·통계) + 18개 언어 설명줄(괄호·시간 표시 없음)을 INV_FX 에 넣고 ③ 매달 효과를 적용한다.
   - estate.js 뒤에 불러야 한다. 비용·수익은 건드리지 않는다(invCost·invDiv 그대로). ==== */
(function () {
  'use strict';
  if (window.Invest1209) return;
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const lang = () => { const l = window.LANG || 'ko'; const i = LANGS.indexOf(l); return i < 0 ? 1 : i; };
  const TPL = {
    soldiers: '이 고을에서 매달 병력 +{n}|Troops +{n} each month in this town|この町で毎月兵力 +{n}|本城每月兵力 +{n}|本城每月兵力 +{n}|+{n} tropas cada mes en esta ciudad|+{n} tropas por mês nesta cidade|+{n} Truppen pro Monat in dieser Stadt|+{n} soldats par mois dans cette ville|+{n} воинов в месяц в этом городе|Mỗi tháng +{n} binh lính ở thị trấn này|+{n} pasukan tiap bulan di kota ini|Bu kentte her ay +{n} asker|+{n} żołnierzy miesięcznie w tym mieście|+{n} truppe al mese in questa città|+{n} воїнів на місяць у цьому місті|ทหาร +{n} ต่อเดือนในเมืองนี้|+{n} جندي كل شهر في هذه المدينة|इस नगर में हर माह सैनिक +{n}|Troops +{n} each month in this town|Troops +{n} each month in this town|Troops +{n} each month in this town|Troops +{n} each month in this town|Troops +{n} each month in this town|Troops +{n} each month in this town|Troops +{n} each month in this town',
    train: '이 고을에서 훈련하면 훈련도 +{n}%|Training here gives +{n}% drill|この町で訓練すると訓練度 +{n}%|在本城训练，训练度 +{n}%|在本城訓練，訓練度 +{n}%|Entrenar aquí da +{n}% de instrucción|Treinar aqui dá +{n}% de treinamento|Training hier: +{n}% Drill|S’entraîner ici donne +{n}% d’entraînement|Обучение здесь: +{n}% к выучке|Huấn luyện tại đây +{n}% độ luyện|Latihan di sini +{n}% kemahiran|Burada eğitim +{n}% talim verir|Trening tutaj: +{n}% wyszkolenia|Addestrarsi qui dà +{n}% di addestramento|Навчання тут: +{n}% до вишколу|ฝึกที่นี่ได้ความชำนาญ +{n}%|التدريب هنا يمنح +{n}% مهارة|इस नगर में प्रशिक्षण लेने पर अभ्यास +{n}%|Training here gives +{n}% drill|Training here gives +{n}% drill|Training here gives +{n}% drill|Training here gives +{n}% drill|Training here gives +{n}% drill|Training here gives +{n}% drill|Training here gives +{n}% drill',
    stat: '이 고을 {s}이 매달 {n} 더 오른다|{s} here rises {n} more each month|この町の{s}が毎月{n}余計に上がる|本城的{s}每月多涨{n}|本城的{s}每月多漲{n}|{s} de esta ciudad sube {n} más cada mes|{s} desta cidade sobe {n} a mais por mês|{s} dieser Stadt steigt monatlich um {n} mehr|{s} de cette ville monte de {n} de plus par mois|{s} города растёт на {n} больше каждый месяц|{s} của thị trấn tăng thêm {n} mỗi tháng|{s} kota ini naik {n} lebih banyak tiap bulan|Bu kentin {s} değeri her ay {n} daha artar|{s} tego miasta rośnie co miesiąc o {n} więcej|{s} di questa città sale di {n} in più ogni mese|{s} цього міста зростає на {n} більше щомісяця|{s}ของเมืองนี้เพิ่มขึ้นอีก {n} ทุกเดือน|ترتفع {s} هذه المدينة {n} زيادة كل شهر|इस नगर का {s} हर माह {n} अधिक बढ़ता है|{s} here rises {n} more each month|{s} here rises {n} more each month|{s} here rises {n} more each month|{s} here rises {n} more each month|{s} here rises {n} more each month|{s} here rises {n} more each month|{s} here rises {n} more each month',
    tax: '내 영지 세수 +{n}%|Domain tax +{n}%|領地の税収 +{n}%|领地税收 +{n}%|領地稅收 +{n}%|Impuestos del dominio +{n}%|Imposto do domínio +{n}%|Steuern des Lehens +{n}%|Impôts du domaine +{n}%|Налог с владения +{n}%|Thuế lãnh địa +{n}%|Pajak wilayah +{n}%|Mülk vergisi +{n}%|Podatek z włości +{n}%|Tasse del dominio +{n}%|Податок із володіння +{n}%|ภาษีที่ดิน +{n}%|ضريبة الإقطاع +{n}%|अपने राज्य की कर आय +{n}%|Domain tax +{n}%|Domain tax +{n}%|Domain tax +{n}%|Domain tax +{n}%|Domain tax +{n}%|Domain tax +{n}%|Domain tax +{n}%',
    trade: '상인 부대가 이 고을에서 팔면 +{n}%|Caravans selling here earn +{n}%|商隊がこの町で売ると +{n}%|商队在本城出售 +{n}%|商隊在本城出售 +{n}%|Las caravanas que venden aquí ganan +{n}%|Caravanas que vendem aqui ganham +{n}%|Karawanen verdienen hier +{n}%|Les caravanes qui vendent ici gagnent +{n}%|Караваны, торгующие здесь, получают +{n}%|Đoàn buôn bán ở đây lời thêm +{n}%|Kafilah yang menjual di sini untung +{n}%|Burada satan kervanlar +{n}% kazanır|Karawany sprzedające tu zarabiają +{n}%|Le carovane che vendono qui guadagnano +{n}%|Каравани, що торгують тут, отримують +{n}%|กองคาราวานที่ขายที่นี่ได้ +{n}%|القوافل التي تبيع هنا تربح +{n}%|इस नगर में माल बेचने वाले व्यापारी दलों की आय +{n}%|Caravans selling here earn +{n}%|Caravans selling here earn +{n}%|Caravans selling here earn +{n}%|Caravans selling here earn +{n}%|Caravans selling here earn +{n}%|Caravans selling here earn +{n}%|Caravans selling here earn +{n}%',
    sci: '이 고을 연구 점수 +{n}|Research score here +{n}|この町の研究点 +{n}|本城研究分 +{n}|本城研究分 +{n}|Puntos de investigación aquí +{n}|Pontos de pesquisa aqui +{n}|Forschungspunkte hier +{n}|Points de recherche ici +{n}|Очки исследований здесь +{n}|Điểm nghiên cứu tại đây +{n}|Poin riset di sini +{n}|Buradaki araştırma puanı +{n}|Punkty badań tutaj +{n}|Punti ricerca qui +{n}|Очки досліджень тут +{n}|คะแนนวิจัยที่นี่ +{n}|نقاط البحث هنا +{n}|इस नगर में शोध अंक +{n}|Research score here +{n}|Research score here +{n}|Research score here +{n}|Research score here +{n}|Research score here +{n}|Research score here +{n}|Research score here +{n}',
    sta: '이 고을에 있으면 매달 체력 +{n}|Staying here restores +{n} stamina each month|この町にいると毎月体力 +{n}|待在本城每月体力 +{n}|待在本城每月體力 +{n}|Quedarse aquí da +{n} de vigor al mes|Ficar aqui dá +{n} de vigor por mês|Hier bleiben: +{n} Ausdauer pro Monat|Rester ici rend +{n} d’endurance par mois|Пребывание здесь: +{n} выносливости в месяц|Ở đây mỗi tháng hồi +{n} thể lực|Berada di sini memulihkan +{n} stamina tiap bulan|Burada kalmak her ay +{n} dayanıklılık verir|Pobyt tutaj: +{n} wytrzymałości miesięcznie|Restare qui dà +{n} di vigore al mese|Перебування тут: +{n} витривалості на місяць|อยู่ที่นี่ได้พละกำลัง +{n} ต่อเดือน|البقاء هنا يمنح +{n} قوة كل شهر|इस नगर में रहने पर हर माह शारीरिक क्षमता +{n}|Staying here restores +{n} stamina each month|Staying here restores +{n} stamina each month|Staying here restores +{n} stamina each month|Staying here restores +{n} stamina each month|Staying here restores +{n} stamina each month|Staying here restores +{n} stamina each month|Staying here restores +{n} stamina each month',
    fame: '매달 명성 +{n}|Fame +{n} each month|毎月名声 +{n}|每月名声 +{n}|每月名聲 +{n}|Fama +{n} cada mes|Fama +{n} por mês|Ruhm +{n} pro Monat|Renommée +{n} par mois|Слава +{n} в месяц|Danh tiếng +{n} mỗi tháng|Ketenaran +{n} tiap bulan|Her ay şöhret +{n}|Sława +{n} miesięcznie|Fama +{n} al mese|Слава +{n} на місяць|ชื่อเสียง +{n} ต่อเดือน|السمعة +{n} كل شهر|हर माह प्रतिष्ठा +{n}|Fame +{n} each month|Fame +{n} each month|Fame +{n} each month|Fame +{n} each month|Fame +{n} each month|Fame +{n} each month|Fame +{n} each month',
    ware: '매달 {g} {n}이 내 창고로|{n} {g} to your warehouse each month|毎月{g}{n}が倉庫へ|每月{g}{n}入库|每月{g}{n}入庫|{n} de {g} a tu almacén cada mes|{n} de {g} ao seu armazém por mês|{n} {g} monatlich ins Lager|{n} de {g} par mois dans l’entrepôt|{n} ед. {g} в месяц на склад|Mỗi tháng {n} {g} vào kho|{n} {g} ke gudang tiap bulan|Her ay depoya {n} {g}|{n} {g} miesięcznie do magazynu|{n} di {g} al mese in magazzino|{n} {g} щомісяця на склад|{g} {n} เข้าคลังทุกเดือน|{n} من {g} إلى مخزنك كل شهر|हर माह अपने गोदाम में {g} की {n} इकाइयाँ|{n} {g} to your warehouse each month|{n} {g} to your warehouse each month|{n} {g} to your warehouse each month|{n} {g} to your warehouse each month|{n} {g} to your warehouse each month|{n} {g} to your warehouse each month|{n} {g} to your warehouse each month'
  };
  const STATN = { edu: '교육|Education|教育|教育|教育|Educación|Educação|Bildung|Éducation|Образование|Giáo dục|Pendidikan|Eğitim|Edukacja|Istruzione|Освіта|การศึกษา|التعليم|शिक्षा|Education|Education|Education|Education|Education|Education|Education', safe: '치안|Security|治安|治安|治安|Seguridad|Segurança|Sicherheit|Sécurité|Безопасность|An ninh|Keamanan|Güvenlik|Bezpieczeństwo|Sicurezza|Безпека|ความปลอดภัย|الأمن|क़ानून-व्यवस्था|Security|Security|Security|Security|Security|Security|Security', biz: '상업|Commerce|商業|商业|商業|Comercio|Comércio|Handel|Commerce|Торговля|Thương mại|Perdagangan|Ticaret|Handel|Commercio|Торгівля|การค้า|التجارة|वाणिज्य|Commerce|Commerce|Commerce|Commerce|Commerce|Commerce|Commerce', san: '위생|Hygiene|衛生|卫生|衛生|Higiene|Higiene|Hygiene|Hygiène|Гигиена|Vệ sinh|Kebersihan|Hijyen|Higiena|Igiene|Гігієна|สุขอนามัย|النظافة|स्वच्छता|Hygiene|Hygiene|Hygiene|Hygiene|Hygiene|Hygiene|Hygiene', mind: '민심|Morale|民心|民心|民心|Moral|Moral|Stimmung|Moral|Настроения|Dân tâm|Moral rakyat|Halkın morali|Nastroje|Morale|Настрої|ขวัญประชาชน|معنويات الناس|जनभावना|Morale|Morale|Morale|Morale|Morale|Morale|Morale', road: '도로|Roads|道路|道路|道路|Caminos|Estradas|Straßen|Routes|Дороги|Đường sá|Jalan|Yollar|Drogi|Strade|Дороги|ถนน|الطرق|सड़कें|Roads|Roads|Roads|Roads|Roads|Roads|Roads', wall: '성벽|Walls|城壁|城墙|城牆|Muros|Muralhas|Mauern|Remparts|Стены|Tường thành|Tembok|Surlar|Mury|Mura|Стіни|กำแพง|الأسوار|नगरदीवार|Walls|Walls|Walls|Walls|Walls|Walls|Walls', agri: '농업|Farming|農業|农业|農業|Agricultura|Agricultura|Landwirtschaft|Agriculture|Земледелие|Nông nghiệp|Pertanian|Tarım|Rolnictwo|Agricoltura|Землеробство|การเกษตร|الزراعة|कृषि|Farming|Farming|Farming|Farming|Farming|Farming|Farming' };
  const GOOD = { meat: '고기|Meat|肉|肉|肉|Carne|Carne|Fleisch|Viande|Мясо|Thịt|Daging|Et|Mięso|Carne|М’ясо|เนื้อ|لحم|मांस|Meat|Meat|Meat|Meat|Meat|Meat|Meat' };
  const pick = (s) => { const a = s.split('|'); return a[lang()] || a[1] || a[0]; };
  const num = x => (Math.round(x * 10) / 10).toString();
  function fx(list, lv) {
    return list.map(e => { const k = e[0]; const s = pick(TPL[k]);
      if (k === 'stat') return s.replace('{s}', pick(STATN[e[1]] || STATN.biz)).replace('{n}', num(e[2] * lv));
      if (k === 'ware') return s.replace('{g}', pick(GOOD.meat)).replace('{n}', num(e[2] * lv));
      return s.replace('{n}', num((k === 'train' ? e[1] : e[1]) * lv * (k === 'trade' || k === 'tax' ? 1 : 1)));
    }).join(' · ');
  }
  // 종류별 묶음 — [종류, 한 단계당 값, (stat 이름, 값)]
  const MIL = [['soldiers', 4], ['stat', 'wall', 0.3]], POL = [['stat', 'safe', 0.3], ['tax', 2]], SCH = [['sci', 3], ['stat', 'edu', 0.3]], FAC = [['tax', 3], ['stat', 'biz', 0.3]], TRD = [['tax', 3], ['trade', 2]], MED = [['stat', 'san', 0.4], ['sta', 2]], CUL = [['fame', 0.3], ['stat', 'mind', 0.3]], ROAD = [['stat', 'road', 0.3], ['trade', 2]], WON = [['fame', 0.4], ['tax', 2]], FOR = [['fame', 0.2], ['tax', 2]], FARM = [['stat', 'agri', 0.3], ['ware', 'meat', 4]];
  const E = {
    barracks: [['soldiers', 6], ['train', 8]], port: [['trade', 3], ['stat', 'biz', 0.3]],
    tongjeyeong: MIL, navalbase: MIL, missile: MIL, airfield: MIL, mt_fort: MIL, mt_beacon: [['stat', 'safe', 0.3], ['stat', 'wall', 0.3]],
    police: POL, intel: POL, prison: POL, uigeumbu: POL, geumhwa: POL, cctv: POL,
    school: SCH, langsch: SCH, seonggyun: SCH, jiphyeon: SCH, gwansang: SCH, scilab: SCH, museum: SCH, spacecenter: SCH,
    factory: FAC, clothworks: FAC, metalworks: FAC, powderworks: FAC, arsenal: FAC, motorworks: FAC, carworks: FAC, truckworks: FAC, shipyard: FAC, power: FAC, semicon: FAC, pharma: [['tax', 3], ['stat', 'san', 0.3]], greenpower: FAC, nuclear: FAC, lumbercamp: FAC, sawmill: FAC, forestry: [['stat', 'agri', 0.3], ['tax', 2]],
    gaekju: TRD, haegwan: TRD, waegwan: TRD, embassy: TRD, centralbank: TRD, najeon: TRD, hongsam: TRD, cruise: TRD, stadium: [['fame', 0.3], ['tax', 2]],
    hwalinseo: MED, mt_herb: MED, apartment: [['stat', 'san', 0.3], ['stat', 'mind', 0.3]],
    pungryu: CUL, broadcast: CUL, newspaper: CUL, zoo: CUL, tp_silleuk: CUL, tp_bulguk: CUL, tp_buseok: CUL, tp_naksan: CUL, mt_temple: CUL, mt_pavilion: CUL,
    yeokcham: ROAD, yeongseon: [['stat', 'road', 0.3], ['stat', 'wall', 0.3]], subway: ROAD, foodhub: [['stat', 'agri', 0.3], ['tax', 2]],
    myfarm: FARM, ranch: FARM, slum: [['stat', 'safe', 0.2], ['sta', 1]],
    w_palman: WON, w_tongje: WON, w_hwaseong: WON, w_gyeongbok: WON, w_tower: WON
  };
  for (const k of Object.keys(window.BUILD || {})) if (/^fw_/.test(k)) E[k] = FOR;
  // 효과 글 등록(이미 전용 효과가 있는 건물은 건드리지 않는다)
  try { for (const id of Object.keys(E)) if (typeof INV_FX !== 'undefined' && !INV_FX[id]) INV_FX[id] = lv => fx(E[id], lv); } catch (e) { }
  // 병영·절·집현전처럼 자기 행동 목록을 따로 만드는 건물에도 투자하기 단추가 붙게 한다(뒤에 불러서 마지막으로 감싼다)
  try {
    const _bz = bActions; bActions = function (id, c) {
      const A = _bz(id, c); if (!G || !G.p) return A; try {
        // 12/09 설계7c: 자택처럼 행동을 다시 감싼 건물은 fn 글에 investIn 이 안 보여 두 번 붙던 것 → 설명줄(Lv n → n+1)·★10 으로도 알아본다
        if (!canInvest(id, c) || A.some(x => x && ((x.fn && String(x.fn).indexOf('investIn') >= 0) || /^Lv \d+ → \d+/.test(String(x.note || '')) || /★10/.test(String(x.l || ''))))) return A;
        const lv = invLv(c.id, id), cost = invCost(id, lv);
        const ko = (window.LANG || 'ko') === 'ko'; const lab = ko ? (lv >= INV_MAX ? '투자 완료 ★10' : '투자하기') : (lv >= INV_MAX ? 'Invested ★10' : 'Invest');
        A.push({ l: lab, note: lv >= INV_MAX ? invFxText(id, lv) : `Lv ${lv} → ${lv + 1} · ${fmt(cost)}${ko ? '냥' : ' nyang'} · ${ko ? '하루 +' + fmt(invDiv(c, lv + 1)) + '냥' : '+' + fmt(invDiv(c, lv + 1)) + ' nyang a day'} · ${invFxText(id, lv + 1)}`, dis: lv >= INV_MAX || G.p.money < cost, fn: () => investIn(id, c) });
      } catch (e) { console.error('[invest1209]', e); } return A;
    };
  } catch (e) { }
  // 나루에도 투자
  try { const _ci = canInvest; canInvest = function (id, c) { if (id === 'port') return true; return _ci(id, c); }; } catch (e) { }
  // 교역: 나루 투자 단계가 높은 고을에서 팔면 더 번다(시장과 같은 틀)
  try { const _cr = cvRetMult; cvRetMult = function (v) { return _cr(v) * (1 + 0.03 * invLv(v.to, 'port') + 0.02 * invLv(v.to, 'yeokcham') + 0.02 * invLv(v.to, 'subway')); }; } catch (e) { }
  // 연구 점수(서원과 같은 틀)
  try { const _sv = sciVal; const SCI = Object.keys(E).filter(id => E[id].some(e => e[0] === 'sci')); sciVal = function (cid) { let s = _sv(cid); for (const id of SCI) s += invLv(cid, id) * 3; return s; }; } catch (e) { }
  // 세수 · 매달 효과
  function monthly() {
    try {
      const p = G.p; if (!p || !p.binv) return; p.inv1209 = p.inv1209 || { fame: 0 };
      for (const [cid, inv] of Object.entries(p.binv)) {
        const c = G.cities[cid]; if (!c) continue;
        for (const [id, lv] of Object.entries(inv)) {
          if (!lv || !c.bld.includes(id) || !E[id]) continue;
          for (const e of E[id]) {
            const k = e[0];
            if (k === 'soldiers' && c.soldiers != null) c.soldiers += Math.round(e[1] * lv * (c.owner === 'player' ? 1 : 0.6));
            else if (k === 'stat' && c[e[1]] != null) c[e[1]] = clamp(c[e[1]] + e[2] * lv, 0, 100);
            else if (k === 'tax' && c.owner === 'player') p.money += Math.round(c.pop / POPK / 65 * 0.01 * e[1] * lv);
            else if (k === 'sta' && p.city === cid) p.sta = Math.min(p.st.hp, p.sta + e[1] * lv);
            else if (k === 'fame') { p.inv1209.fame += e[1] * lv; const w = Math.floor(p.inv1209.fame); if (w > 0) { p.fame += w; p.inv1209.fame -= w; } }
            else if (k === 'ware') { const w = wareOf(cid); w['고기'] = (w['고기'] || 0) + e[2] * lv; }
            else if (k === 'train' && p.city === cid && typeof army === 'function' && armyTotal()) { const a = army(); for (const t of Object.keys(a.tr || {})) a.tr[t] = Math.max(0, a.tr[t] + 0.3 * lv); armyStat(); }
          }
        }
      }
    } catch (e) { console.error('[invest1209]', e); }
  }
  try { const _ms = monthlyStock; monthlyStock = function () { _ms(); if (G && G.p) monthly(); }; } catch (e) { }
  window.Invest1209 = { E, fx, monthly };
})();
