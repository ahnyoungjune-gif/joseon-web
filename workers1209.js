/* ==== workers1209.js (설계8d 12/09, 사용자 「건물 창에 일꾼 칸 하나」): 건물 창 간판 줄에 「일꾼」 칸을 하나 더한다.
   - 보여 주는 것: 일꾼 수/자리 수 · 얼굴 줄(조합 초상 Portrait1207, 빈자리는 흐린 빈 얼굴, 최대 8) · 평균 만족 · 품삯 · 효율. 학력·재산 없음.
   - 자리 수는 건물마다 다름(표 SEATS, 문서 감시_인계\건물_일꾼수_1209.md). 투자 Lv 마다 10% 늘어 Lv10 에 두 배.
   - 일꾼 수는 고을 인구(__CP1130.calc 의 workForce·jobs)에서: 일손이 모자라거나 만족이 낮으면 덜 채워지고 효율이 떨어진다.
   - 얼굴 누르면 People1209.open(인물 창: 만족 7가지·생각·행동).
   - 화면 글 괄호 없음, 설명은 ? 를 누르면 칸 안에 펼침. 소요 시간 표시 없음.
   - 보이기 전용: 돈·생산 계산은 건드리지 않는다(효율은 Workers1209.eff 로 다른 모듈이 쓸 수 있게만 내놓음).
   - bldvid.js(전체 화면 간판 #tvn) 뒤, 마지막 쪽에 불러야 한다. ==== */
(function () {
  'use strict';
  if (window.Workers1209) return;
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TX = {
    title: '일꾼|Workers|働き手|工人|工人|Trabajadores|Trabalhadores|Arbeiter|Ouvriers|Работники|Nhân công|Pekerja|İşçiler|Pracownicy|Lavoratori|Працівники|คนงาน|العمال|मज़दूर|Workers|Workers|Workers|Workers|Workers|Workers|Workers',
    of: '{a}명 중 {b}명|{b} of {a}|{a}人中{b}人|{a}人中{b}人|{a}人中{b}人|{b} de {a}|{b} de {a}|{b} von {a}|{b} sur {a}|{b} из {a}|{b} trên {a}|{b} dari {a}|{a} kişiden {b}|{b} z {a}|{b} su {a}|{b} з {a}|{b} จาก {a}|{b} من {a}|{a} में से {b} लोग|{b} of {a}|{b} of {a}|{b} of {a}|{b} of {a}|{b} of {a}|{b} of {a}|{b} of {a}',
    sat: '만족|Content|満足|满意|滿意|Satisfacción|Satisfação|Zufriedenheit|Satisfaction|Довольство|Hài lòng|Kepuasan|Memnuniyet|Zadowolenie|Soddisfazione|Задоволення|ความพอใจ|الرضا|संतुष्ट|Content|Content|Content|Content|Content|Content|Content',
    wage: '품삯|Wage|賃金|工钱|工錢|Salario|Salário|Lohn|Salaire|Плата|Tiền công|Upah|Ücret|Płaca|Paga|Платня|ค่าจ้าง|الأجر|मज़दूरी|Wage|Wage|Wage|Wage|Wage|Wage|Wage',
    eff: '효율|Output|効率|效率|效率|Rendimiento|Rendimento|Leistung|Rendement|Отдача|Hiệu suất|Efisiensi|Verim|Wydajność|Resa|Віддача|ประสิทธิภาพ|الكفاءة|दक्षता|Output|Output|Output|Output|Output|Output|Output',
    coin: '냥| nyang|両|两|兩| nyang| nyang| Nyang| nyang| нян| nyang| nyang| nyang| nyang| nyang| нян| ญัง| نيانغ|न्यांग| nyang| nyang| nyang| nyang| nyang| nyang| nyang',
    empty: '빈자리|Vacant|空き|空缺|空缺|Vacante|Vaga|Frei|Vacant|Свободно|Chỗ trống|Kosong|Boş|Wolne|Libero|Вільно|ว่าง|شاغر|खाली पद|Vacant|Vacant|Vacant|Vacant|Vacant|Vacant|Vacant',
    help: '이 건물에서 일하는 사람들이다. 얼굴을 누르면 그 사람의 만족과 속마음을 볼 수 있다. 일꾼은 이 고을 인구에서 온다. 일손이 모자라거나 만족이 낮으면 자리가 덜 차고 효율이 떨어진다. 품삯은 한 사람이 한 달에 받는 돈이다. 투자하면 자리가 늘어난다.' +
      '|These are the people working here. Tap a face to see how content they are and what they think. Workers come from this town\'s people. If hands are short or spirits low, seats stay empty and output drops. Wage is what one person earns a month. Investing adds seats.' +
      '|この建物で働く人々。顔を押すとその人の満足と本音が見られる。働き手はこの町の人口から来る。人手不足や不満が多いと空きが出て効率が下がる。賃金は一人がひと月にもらう額。投資すると席が増える。' +
      '|在这座建筑里干活的人。点脸可以看他的满意度和心里话。工人来自本城人口。人手不够或不满时会有空缺，效率下降。工钱是一个人一个月拿的钱。投资会增加岗位。' +
      '|在這座建築裡幹活的人。點臉可以看他的滿意度和心裡話。工人來自本城人口。人手不夠或不滿時會有空缺，效率下降。工錢是一個人一個月拿的錢。投資會增加崗位。' +
      '|Son las personas que trabajan aquí. Toca una cara para ver su satisfacción y lo que piensa. Los trabajadores salen de la población de la ciudad. Si faltan manos o están descontentos, quedan puestos vacíos y baja el rendimiento. El salario es lo que gana una persona al mes. Invertir añade puestos.' +
      '|São as pessoas que trabalham aqui. Toque num rosto para ver a satisfação e o que pensa. Os trabalhadores vêm da população da cidade. Se faltar gente ou houver descontentamento, ficam vagas e o rendimento cai. O salário é o que uma pessoa ganha por mês. Investir acrescenta vagas.' +
      '|Die Menschen, die hier arbeiten. Tippe auf ein Gesicht, um Zufriedenheit und Gedanken zu sehen. Arbeiter kommen aus der Bevölkerung der Stadt. Fehlen Hände oder sind sie unzufrieden, bleiben Plätze frei und die Leistung sinkt. Lohn ist, was eine Person im Monat bekommt. Investieren schafft Plätze.' +
      '|Ce sont les gens qui travaillent ici. Touchez un visage pour voir sa satisfaction et ses pensées. Les ouvriers viennent de la population de la ville. Si les bras manquent ou le moral est bas, des places restent vides et le rendement baisse. Le salaire est ce qu\'une personne gagne par mois. Investir ajoute des places.' +
      '|Люди, работающие здесь. Нажмите на лицо, чтобы увидеть довольство и мысли. Работники берутся из населения города. Если рук мало или люди недовольны, места пустуют и отдача падает. Плата — сколько один человек получает в месяц. Вложения добавляют места.' +
      '|Những người làm việc ở đây. Chạm vào khuôn mặt để xem mức hài lòng và suy nghĩ. Nhân công đến từ dân số thành này. Thiếu người hoặc bất mãn thì chỗ trống và hiệu suất giảm. Tiền công là số một người nhận mỗi tháng. Đầu tư sẽ thêm chỗ.' +
      '|Orang-orang yang bekerja di sini. Ketuk wajah untuk melihat kepuasan dan isi hatinya. Pekerja berasal dari penduduk kota ini. Jika kurang tenaga atau tidak puas, kursi kosong dan efisiensi turun. Upah adalah yang diterima satu orang per bulan. Investasi menambah kursi.' +
      '|Burada çalışan insanlar. Memnuniyetini ve düşüncelerini görmek için bir yüze dokunun. İşçiler bu kasabanın nüfusundan gelir. El yetmezse ya da memnuniyet düşükse yerler boş kalır, verim düşer. Ücret, bir kişinin ayda aldığı paradır. Yatırım yer ekler.' +
      '|Ludzie, którzy tu pracują. Dotknij twarzy, by zobaczyć zadowolenie i myśli. Pracownicy pochodzą z ludności miasta. Gdy brakuje rąk albo są niezadowoleni, miejsca stoją puste i wydajność spada. Płaca to tyle, ile jedna osoba dostaje na miesiąc. Inwestycja dodaje miejsca.' +
      '|Sono le persone che lavorano qui. Tocca un volto per vedere soddisfazione e pensieri. I lavoratori vengono dalla popolazione della città. Se mancano braccia o sono scontenti, restano posti vuoti e la resa cala. La paga è quanto prende una persona al mese. Investire aggiunge posti.' +
      '|Люди, що працюють тут. Натисніть на обличчя, щоб побачити задоволення й думки. Працівники беруться з населення міста. Якщо рук бракує або люди невдоволені, місця пустують і віддача падає. Платня — скільки одна людина отримує за місяць. Вкладення додають місця.' +
      '|คนที่ทำงานที่นี่ แตะใบหน้าเพื่อดูความพอใจและความคิด คนงานมาจากประชากรของเมืองนี้ ถ้าคนไม่พอหรือไม่พอใจ ตำแหน่งจะว่างและประสิทธิภาพลดลง ค่าจ้างคือเงินที่คนหนึ่งได้ต่อเดือน การลงทุนเพิ่มตำแหน่ง' +
      '|هؤلاء هم العاملون هنا. المس وجهًا لترى رضاه وما يفكر فيه. يأتي العمال من سكان هذه البلدة. إذا قلّت الأيدي أو قلّ الرضا بقيت مقاعد شاغرة وانخفضت الكفاءة. الأجر هو ما يناله الشخص في الشهر. الاستثمار يزيد المقاعد.'
  };
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : (window.LANG || 'ko'); } catch (e) { return window.LANG || 'ko'; } };
  function L(k, o) { const a = (TX[k] || k).split('|'); const i = LANGS.indexOf(lang0()); let s = a[i < 0 ? 1 : i] || a[1] || a[0]; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s; }
  const fm = n => Math.round(n).toLocaleString('en-US');
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  function hs(s) { s = String(s); let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 13; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 16; return h >>> 0; }

  /* ---- 자리 수 표: [Lv0 자리, 직업들, Lv10 자리(따로 정한 건물만)] — gen.py 가 seats.py 에서 만든다. 손으로 고치지 말 것 ---- */
  /*SEATS-BEGIN*/
  const SEATS = {"gwana":[110,"아전,포졸,머슴"],"market":[120,"상인,보부상,머슴"],"tavern":[4,"주모,머슴"],"smith":[5,"대장장이,머슴"],"cloth":[6,"상인"],"pharmacy":[4,"의원,머슴"],"dojo":[6,"포졸"],"academy":[25,"훈장,유생,머슴"],"gamble":[8,"광대,상인"],"workshop":[12,"목수,대장장이,도공"],"port":[40,"뱃사공,어부,머슴"],"hunt":[10,"사냥꾼"],"mansion":[25,"머슴,농부"],"home":[4,"머슴"],"hospital":[40,"의원"],"school":[20,"훈장"],"factory":[300,"목수,대장장이,머슴"],"station":[150,"아전,머슴,상인"],"myshop1":[3,"상인"],"myshop2":[3,"상인"],"myshop3":[3,"상인"],"snack":[4,"주모,상인"],"conv":[4,"상인"],"theater":[40,"광대,기생"],"intel":[200,"역관,아전,포졸"],"police":[120,"포졸"],"clean":[60,"머슴,백정"],"store":[15,"머슴,상인"],"camp":[3000,"포졸"],"shipyard":[600,"목수,대장장이,뱃사공"],"myfarm":[20,"농부,머슴"],"ranch":[10,"농부,머슴"],"bakery":[5,"상인"],"cafe":[8,"상인"],"clothworks":[400,"과부,머슴,목수"],"metalworks":[800,"대장장이"],"powderworks":[300,"대장장이,머슴"],"arsenal":[1500,"대장장이,목수"],"motorworks":[1200,"대장장이,목수"],"carworks":[5000,"대장장이,목수"],"truckworks":[3000,"대장장이,목수"],"greenhouse":[15,"농부"],"slum":[0,""],"prison":[30,"포졸"],"airfield":[3000,"포졸"],"missile":[1000,"포졸"],"barracks":[1000,"포졸",20000],"langsch":[20,"역관,훈장"],"zoo":[120,"사냥꾼,머슴"],"cctv":[50,"포졸,아전"],"power":[400,"대장장이,머슴"],"multicul":[40,"훈장,역관"],"foodhub":[2000,"농부,머슴"],"museum":[80,"아전,훈장"],"tp_silleuk":[60,"승려"],"tp_bulguk":[100,"승려"],"tp_buseok":[60,"승려"],"tp_naksan":[60,"승려"],"hwalinseo":[80,"의원,무당,머슴"],"yeokcham":[60,"아전,머슴"],"geumhwa":[50,"포졸,머슴"],"gaekju":[15,"상인,보부상"],"pungryu":[15,"기생,광대"],"ssireum":[30,"광대,포졸"],"yeongseon":[200,"목수,도공"],"haegwan":[150,"아전,역관"],"waegwan":[550,"역관,상인"],"brewery":[8,"주모,머슴"],"gwanyo":[550,"도공"],"najeon":[15,"목수,도공"],"hongsam":[80,"의원,상인,농부"],"gwansang":[100,"선비,아전"],"oncheon":[60,"머슴,의원"],"uigeumbu":[100,"포졸,아전"],"seonggyun":[156,"유생,훈장,선비"],"tongjeyeong":[2500,"포졸,뱃사공"],"newspaper":[50,"선비,아전"],"apartment":[30,"머슴,포졸"],"broadcast":[500,"광대,선비"],"embassy":[60,"역관"],"stadium":[300,"광대,상인"],"subway":[3000,"머슴,아전"],"cruise":[1500,"뱃사공,상인"],"centralbank":[2500,"아전,상인"],"pharma":[3000,"의원"],"greenpower":[200,"대장장이"],"nuclear":[2500,"대장장이,선비"],"scilab":[1500,"선비"],"semicon":[20000,"대장장이,선비"],"navalbase":[12000,"포졸,뱃사공"],"spacecenter":[1000,"선비,대장장이"],"w_palman":[50,"승려"],"w_tongje":[2000,"목수,뱃사공"],"w_hwaseong":[5000,"포졸,목수"],"w_gyeongbok":[3000,"아전,포졸,머슴"],"w_tower":[300,"상인,아전"],"lumbercamp":[30,"목수,머슴"],"forestry":[20,"농부,아전"],"sawmill":[25,"목수"],"fw_taihedian":[2000,"아전,포졸"],"fw_tiantan":[300,"승려,아전"],"fw_shanhai":[4000,"포졸"],"fw_baoen":[200,"승려"],"fw_zhuozheng":[60,"머슴"],"fw_yuyao":[3000,"도공"],"fw_dayanta":[100,"승려"],"fw_himeji":[1000,"포졸"],"fw_todaiji":[300,"승려"],"fw_kinkaku":[60,"승려"],"fw_osakajo":[5000,"포졸"],"fw_edojo":[3000,"포졸,아전"],"fw_itsukushima":[150,"무당"],"fw_hetuala":[1500,"포졸"],"fw_shuri":[500,"아전"],"fw_erdenezuu":[300,"승려"],"fw_thanglong":[1500,"아전,포졸"],"fw_zeelandia":[1200,"포졸"],"mt_beacon":[12,"포졸"],"mt_fort":[360,"포졸,승려"],"mt_temple":[30,"승려"],"mt_pavilion":[2,"머슴"],"mt_herb":[10,"의원,농부"],"jiphyeon":[20,"선비,유생"],"cartshop":[4,"상인,머슴"],"bikeshop":[3,"상인,대장장이"],"motoshop":[5,"상인,대장장이"],"carshop":[12,"상인,대장장이"],"steamshop":[8,"상인,대장장이"],"lighthouse":[6,"뱃사공,아전"],"mine":[400,"머슴,농부"],"ironworks":[300,"대장장이,머슴"],"oyster":[60,"어부,뱃사공"],"church":[20,"선비,머슴"],"modbank":[40,"상인,아전"],"modhotel":[30,"주모,머슴"],"cinema":[25,"광대,상인"],"saltern":[80,"농부,머슴"],"sangpyeongchang":[25,"아전,머슴"]};
  /*SEATS-END*/
  const LV_STEP = 0.1, FACES = 8, TOWN_SHARE = 0.25;
  const KO_JOBS = ['농부', '상인', '선비', '주모', '포졸', '기생', '승려', '백정', '역관', '대장장이', '어부', '뱃사공', '머슴', '과부', '유생', '아전', '의원', '무당', '광대', '훈장', '사냥꾼', '보부상', '도공', '목수'];
  const SEX_F = ['주모', '기생', '과부'], SEX_M = ['선비', '포졸', '유생', '머슴', '백정', '대장장이', '뱃사공', '사냥꾼', '훈장', '아전', '역관', '승려'];
  const WAGE = { farmer: 15, worker: 20, merchant: 24, scholar: 28, soldier: 18, unemp: 10 };
  const GROUP = { 농부: 'farmer', 머슴: 'farmer', 어부: 'farmer', 사냥꾼: 'farmer', 뱃사공: 'farmer', 대장장이: 'worker', 도공: 'worker', 목수: 'worker', 광대: 'worker', 백정: 'worker', 기생: 'worker', 상인: 'merchant', 보부상: 'merchant', 주모: 'merchant', 역관: 'merchant', 선비: 'scholar', 유생: 'scholar', 훈장: 'scholar', 아전: 'scholar', 의원: 'scholar', 승려: 'scholar', 포졸: 'soldier', 과부: 'unemp', 무당: 'unemp' };

  function lvOf(c, id) { try { return typeof invLv === 'function' ? (invLv(c.id, id) || 0) : 0; } catch (e) { return 0; } }
  /* 고을 전체 일자리(citypatch1130 JOB_MAP 과 같은 값 — 그쪽은 밖으로 안 내놓아서 옮겨 둠). 한 고을 같은 종류 건물 자리 합이 이 값을 넘지 않게 한다 */
  const JOB_CAP = { market: 3500, workshop: 4000, factory: 14000, foodhub: 18000, power: 6000, shipyard: 7000, station: 6000, port: 4000, subway: 9000, clothworks: 10000, metalworks: 12000, powderworks: 10000, arsenal: 15000, motorworks: 16000, carworks: 22000, truckworks: 24000, semicon: 28000, pharma: 14000, nuclear: 10000, greenpower: 7000, centralbank: 6000, snack: 1500, bakery: 1800, conv: 2200, cafe: 2200, theater: 3000, zoo: 4000, brewery: 5000, gwanyo: 5000, najeon: 5000, hongsam: 6000, gaekju: 3500, haegwan: 4000, academy: 2000, school: 4000, langsch: 2000, multicul: 2500, seonggyun: 4500, scilab: 8000, spacecenter: 10000, pharmacy: 1200, hwalinseo: 2000, hospital: 5000, police: 3500, intel: 3000, cctv: 2500, uigeumbu: 3500, camp: 5000, airfield: 7000, missile: 6000, tongjeyeong: 7000, navalbase: 12000, museum: 4000, broadcast: 5000, stadium: 6000, cruise: 7000, oncheon: 4500, pungryu: 2500, ssireum: 2500 };
  function seatsOf(c, id) {
    const s = SEATS[id]; if (!s || !s[0]) return 0; const lv = lvOf(c, id); let n = Math.max(1, Math.round(s[2] ? s[0] * Math.pow(s[2] / s[0], lv / 10) : s[0] * (1 + LV_STEP * lv)));   // s[2]: Lv10 자리를 따로 정한 건물(병영)
    const cap = (window.__CP1130 && window.__CP1130.JOB_MAP && window.__CP1130.JOB_MAP[id]) || JOB_CAP[id];
    if (cap) { const k = Math.max(1, (c.bld || []).filter(b => b === id).length); n = Math.min(n, Math.floor(cap / k)); }
    return Math.max(1, n);
  }
  function townHands(c) {                               // 고을 일손 여유 0.2~1 과 일할 사람 수
    try { const C = window.__CP1130; if (C && C.calc) { const t = C.calc(c, true); if (t && t.workForce) return { a: cl(t.workForce / Math.max(1, t.jobs), 0.2, 1), wf: t.workForce }; } } catch (e) { }
    const wf = Math.round((c.pop || 10000) * 0.65); return { a: 1, wf };
  }
  function jobLocal(ko) { try { if (typeof NPC_JOBS !== 'undefined') { const i = KO_JOBS.indexOf(ko); if (i >= 0 && NPC_JOBS[i]) return NPC_JOBS[i]; } } catch (e) { } return ko; }
  function nameOf(c, sex, h) {
    try {
      const jp = c.nation === 'japan', cn = c.nation === 'china' || c.nation === 'jurchen';
      if (jp && typeof JP_SURN !== 'undefined') return JP_SURN[h % JP_SURN.length] + ' ' + JP_GIV[(h >>> 8) % JP_GIV.length];
      if (cn && typeof CN_SURN !== 'undefined') return CN_SURN[h % CN_SURN.length] + CN_GIV[(h >>> 8) % CN_GIV.length] + CN_GIV[(h >>> 16) % CN_GIV.length];
      if (typeof SURN !== 'undefined') { const g = sex === 'f' ? GIVEN_F : GIVEN_M; return SURN[h % SURN.length] + g[(h >>> 8) % g.length]; }
    } catch (e) { }
    return '';
  }
  function recOf(c, id, i) {                            // 자리 i 의 사람(같은 고을·건물·자리 → 같은 사람)
    const s = SEATS[id] || [0, '']; const jobs = (s[1] || '머슴').split(','); const h = hs(c.id + '|' + id + '|' + i);
    const jk = jobs[h % jobs.length]; const sex = SEX_F.indexOf(jk) >= 0 ? 'f' : SEX_M.indexOf(jk) >= 0 ? 'm' : ((h >>> 5) % 100 < 35 ? 'f' : 'm');
    const seed = h % 1000000000 + 1, age = 18 + (h >>> 11) % 43;
    return { seed, sex, age, job: jobLocal(jk), jobKo: jk, name: nameOf(c, sex, h >>> 3), cityId: c.id };
  }
  function satOf(rec, c) { try { const P = window.People1209; if (P && P.person) return P.person(rec, c).mean; } catch (e) { } return 55; }
  /* 건물 일꾼 계산: { seats, filled, reps:[rec|null 8개], sat, wage, eff } */
  function calc(c, id) {
    const seats = seatsOf(c, id); if (!seats) return null;
    const show = Math.min(FACES, seats), reps = []; let sum = 0, n = 0;
    for (let i = 0; i < show; i++) { const r = recOf(c, id, i); reps.push(r); sum += satOf(r, c); n++; }
    const sat = n ? Math.round(sum / n) : 55, th = townHands(c);
    const jit = ((hs(c.id + id + 'f') % 13) - 6) / 100;
    const appeal = cl(0.6 + sat / 250 + jit, 0.55, 1);
    let filled = Math.floor(seats * th.a * appeal + 0.0001); filled = Math.min(filled, Math.floor(th.wf * TOWN_SHARE)); filled = cl(filled, seats >= 1 ? 1 : 0, seats);
    const shown = seats <= FACES ? filled : Math.max(filled > 0 ? 1 : 0, Math.round(FACES * filled / seats));
    for (let i = shown; i < show; i++) reps[i] = null;
    const g = GROUP[(SEATS[id][1] || '머슴').split(',')[0]] || 'farmer';
    const wage = Math.round((WAGE[g] || 15) * (1 + ((c.biz || 40) - 40) / 200) * (1 + 0.03 * lvOf(c, id)));
    const eff = Math.round(100 * (filled / seats) * (0.7 + 0.3 * sat / 100));
    return { seats, filled, reps, sat, wage, eff };
  }
  /* ---- 그리기 ---- */
  const CSS = `.wk1209{display:block;text-align:left;cursor:default;position:relative}
.wk1209 .wk-h{display:flex;align-items:baseline;gap:8px;font-weight:700}.wk1209 .wk-h b{font-size:1.05em}
.wk1209 .wk-q{position:absolute;right:8px;top:6px;width:22px;height:22px;border-radius:11px;border:1px solid #7a5a36;background:#efe0bf;color:#5a3417;font-weight:700;cursor:pointer;line-height:18px;padding:0}
.wk1209 .wk-row{display:flex;gap:2px;margin:6px 0 4px;flex-wrap:wrap;width:0;min-width:100%}
.wk1209 canvas{width:24px;height:30px;border-radius:4px;border:1px solid #8a6438;background:#d8cdb2;cursor:pointer}
.wk1209 canvas.e{opacity:.35;cursor:default;border-style:dashed}
.wk1209 .wk-s{font-size:.78em;font-weight:400;color:#5a3417}
.wk-help1209{position:fixed;z-index:99999;width:min(300px,60vw);padding:10px 12px;font-size:13px;line-height:1.55;color:#3a2414;background:#f3e7cc;border:2px solid #8a6438;border-radius:8px;box-shadow:0 6px 18px #0008}
#win .wk1209.wk-plain{border:1px solid #8a6438;border-radius:6px;padding:8px 10px;margin:6px 0;background:#f3e7cc;color:#3a2414}
#tvn .wk1209{padding-left:14px;padding-right:12px}
#tvn .wk1209 .wk-s{color:#5a3417}`;
  function css() { if (document.getElementById('wk1209-css')) return; const s = document.createElement('style'); s.id = 'wk1209-css'; s.textContent = CSS; document.head.appendChild(s); }
  function blank(cv, empty) {                           // 그림이 아직 없을 때·빈자리: 한지 바탕에 머리·어깨 실루엣
    const g = cv.getContext('2d'), w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); g.fillStyle = '#e6d9b8'; g.fillRect(0, 0, w, h);
    g.fillStyle = empty ? '#b8a888' : '#9a7a52'; g.beginPath(); g.arc(w / 2, h * 0.38, w * 0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, h * 0.95, w * 0.38, h * 0.3, 0, 0, 7); g.fill();
  }
  function card(c, id) {
    const d = calc(c, id); if (!d) return null; css();
    const el = document.createElement('div'); el.className = 'wk1209'; el.setAttribute('data-wk1209-tab', id);
    const head = d.seats <= 99 ? `${d.filled}/${d.seats}` : L('of', { a: fm(d.seats), b: fm(d.filled) });
    el.innerHTML = `<div class="wk-h"><span>${L('title')}</span><b>${head}</b></div><button class="wk-q" type="button">?</button><div class="wk-row"></div>` +
      `<div class="wk-s">${L('sat')} ${d.sat} · ${L('wage')} ${fm(d.wage)}${L('coin')} · ${L('eff')} ${d.eff}%</div>`;
    const row = el.querySelector('.wk-row');
    d.reps.forEach((r, i) => {
      const cv = document.createElement('canvas'); cv.width = 60; cv.height = 76; row.appendChild(cv);
      if (!r) { cv.className = 'e'; cv.title = L('empty'); blank(cv, true); return; }
      cv.title = r.name + ' · ' + r.job; cv.setAttribute('data-wk-face', i); blank(cv, false);
      try { const PO = window.Portrait1207; if (PO && PO.drawAny) { const o = PO.fromNpc({ seed: r.seed, sex: r.sex, age: r.age, job: r.jobKo }); const go = () => { try { if (cv.isConnected !== false) PO.drawAny(cv, o); } catch (e) { } }; go(); setTimeout(go, 900); } } catch (e) { }
      cv.addEventListener('click', ev => { ev.stopPropagation(); const P = window.People1209; if (!P || !P.open) return; try { if (typeof tvnClose === 'function') tvnClose(); } catch (e) { } P.open({ seed: r.seed, sex: r.sex, age: r.age, job: r.job, name: r.name, cityId: c.id }, c); });
    });
    el.querySelector('.wk-q').addEventListener('click', ev => {
      ev.stopPropagation(); const old = document.getElementById('wk1209-help'); if (old) { old.remove(); return; }
      const hp = document.createElement('div'); hp.id = 'wk1209-help'; hp.className = 'wk-help1209'; hp.textContent = L('help'); document.body.appendChild(hp);
      const r = el.getBoundingClientRect(), hr = hp.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
      let x = r.left - hr.width - 10; if (x < 8) x = Math.max(8, Math.min(vw - hr.width - 8, r.left)); let y = Math.min(r.top, vh - hr.height - 8); if (x === r.left) y = Math.max(8, r.top - hr.height - 8);
      hp.style.left = x + 'px'; hp.style.top = Math.max(8, y) + 'px';
      const off = e => { if (e.target === hp) return; hp.remove(); document.removeEventListener('click', off, true); }; setTimeout(() => document.addEventListener('click', off, true), 0);
    });
    return el;
  }
  /* 행동 소요 시간 글 지우기 — game*.js 의 <em>1일</em>(언어마다 1 day·1日…)과 설명줄의 「하루·1일」 토막. 「하루 +13냥」처럼 돈이 붙은 토막은 수입이라 남긴다 */
  const DUR = /^(?:\d+\s*(?:일|日|天|days?|Tage?|días?|jours?|hari|giorn[oi]|dzie[nń]|dni|dias?|дн(?:я|ей)|день|дні(?:в)?|วัน|gün|ngày|أيام|يوم)|(?:day|Tag|día|jour|hari|giorno|dzień|dia|день|วัน|gün|ngày|يوم|天|日)|하루|반나절|한나절|이틀|사흘|半日|半天|one day|a day|half a day|ein Tag|un día|un jour|um dia|un giorno|один день|один день|يوم واحد|nửa ngày|setengah hari|yarım gün|pół dnia|mezza giornata|пів дня|полдня|ครึ่งวัน)$/i;
  function stripDur(s) { const t = String(s || '').split(/\s*·\s*/); const k = t.filter(x => !DUR.test(x.trim())); return k.length === t.length ? null : k.join(' · '); }
  function cleanTime(root) {
    if (!root) return;
    root.querySelectorAll('.act em, .sign em').forEach(e => { if (DUR.test(e.textContent.trim())) e.remove(); });
    root.querySelectorAll('.act small, .sign small').forEach(e => { if (e.children.length) return; const v = stripDur(e.textContent); if (v === null) return; if (v) e.textContent = v; else e.remove(); });
  }
  function inject(id) {
    const c = G && G.cities && G.p && G.cities[G.p.city]; if (!c || !SEATS[id] || !SEATS[id][0]) return;
    const tv = document.getElementById('tvn');
    if (tv && document.body.classList.contains('tvn-on')) {     // 전체 화면 간판(bldvid)
      const menu = tv.querySelector('.menu'); if (!menu || menu.querySelector('.wk1209')) return;
      const el = card(c, id); if (!el) return; el.classList.add('sign'); const ex = menu.querySelector('.sign.exit'); menu.insertBefore(el, ex || null); setTimeout(() => { try { menu.scrollTop = 0; } catch (e) { } }, 60);   /* 12/11 설계2(오너): 일꾼 칸을 보이려 목록을 내려 굴리면 맨 위 칸이 머리 띠 밑으로 잘림 → 목록은 늘 맨 위에서 시작(일꾼 칸은 굴려서 봄) */ return;
    }
    const w = document.getElementById('win'); if (!w || w.hidden) return; const acts = w.querySelector('.acts'); if (!acts || acts.querySelector('.wk1209')) return;
    const el = card(c, id); if (!el) return; el.classList.add('wk-plain'); acts.appendChild(el);
  }
  try {
    const _ob = openBuilding; openBuilding = function (id, quiet) { const r = _ob.apply(this, arguments); try { cleanTime(document.getElementById('win')); cleanTime(document.getElementById('tvn')); } catch (e) { } try { inject(id); } catch (e) { console.error('[workers1209]', e); } return r; };
  } catch (e) { console.error('[workers1209] openBuilding 없음', e); }
  window.Workers1209 = { version: 2, stripDur, SEATS, calc, seatsOf, eff: (c, id) => { const d = calc(c, id); return d ? d.eff / 100 : 1; }, L };
})();
