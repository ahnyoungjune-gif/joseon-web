/* ==== sosang1209.js (12/09 설계6b, 마스터봇·사용자 승인) — 상소함
   왕(플레이어)에게 올라온 상소를 하나씩 보고 조치를 고른다. 관아 메뉴 「상소함」.
   - 들어오는 곳: (1) 이 모듈이 달마다 만드는 정책 요구 상소(계층 만족도가 낮은 계층이 정책 시행·폐지를 청함), (2) 설계12 gwanjik1209.js 의 탄핵 상소(Sosang1209.add 로), (3) 조치 뒤 유생 항의 상소.
   - 기본 조치 10종: 가결 부결 무시 하옥 전 재산 몰수 유배 사약 3대 멸족 9대 멸족 추방. 상소가 options 를 직접 주면 그 선택지만 뜬다(onPick(k, memo) 콜백).
   - 결과: 유생 만족도(c.t5_mod.scholar 에 더해져 몇 달 뒤 풀림) · 공포 · 희망 · 명성 · 국고(몰수) · 폭군 평판(G.p.tyrant) · 소요 위험(unrest) · 추가 유생 상소 확률. 가혹할수록 공포와 반발이 크다.
   - 청소년 이용가: 모든 결과는 글과 숫자로만 알린다(묘사·그림 없음).
   - 저장: G.sosang = {list:[…], seq, done}. 콜백(onPick)은 저장되지 않아 불러온 뒤에는 기본 조치 목록으로 돌아간다. 수치는 아래 상수 한 곳 // 결정 대기(밸런스: 마스터봇). 글은 18개 언어. */
(function () {
  'use strict';
  if (window.__SOS1209) return; window.__SOS1209 = true;
  /* ---------- 상수 ---------- */
  const MAX_PENDING = 12;                 // 넘치면 가장 오래된 것은 무시로 처리
  const POLICY_PETITION_P = 0.25;         // 달마다 정책 요구 상소가 올라올 확률(계층 만족도가 낮을 때)
  const PETITION_BELOW = 45;              // 이 만족도 아래 계층이 청한다
  const MOD_MAX = 35, TYRANT_WARN = 30;
  const MOD_DECAY = 0.94;                 // 사건 보정(t5_mod)이 달마다 풀리는 비율(policy1209 가 곱함)
  // 조치별 결과: fear 공포, hope 희망, fame 명성, sch 유생 만족 보정, money 국고, tyrant 폭군 평판, unrest 내 고을 소요 누적, fu 다음 달 유생 항의 상소 확률
  const ACT = {
    approve: { fear: 0, hope: 1, fame: 1, sch: 2, tyrant: 0, fu: 0 },
    reject: { sch: -2, fu: 0.05 },
    ignore: { sch: -3, hope: -1, fu: 0.15 },
    jail: { fear: 2, hope: -1, sch: -4, tyrant: 1, fu: 0.2 },
    confiscate: { fear: 3, hope: -2, sch: -6, money: 3000, tyrant: 2, fu: 0.3 },
    exile: { fear: 4, hope: -2, fame: -2, sch: -7, tyrant: 3, fu: 0.35 },
    poison: { fear: 8, hope: -5, fame: -8, sch: -12, tyrant: 8, unrest: 1, fu: 0.6 },
    clan3: { fear: 14, hope: -10, fame: -15, sch: -20, tyrant: 15, unrest: 1, fu: 0.8 },
    clan9: { fear: 25, hope: -18, fame: -25, sch: -30, tyrant: 30, unrest: 2, fu: 1 },
    banish: { fear: 3, hope: -1, fame: -2, sch: -4, tyrant: 2, fu: 0.25 }
  };
  const ACCUSE_ACTS = ['approve', 'reject', 'ignore', 'jail', 'confiscate', 'exile', 'poison', 'clan3', 'clan9', 'banish'];
  const SIMPLE_ACTS = ['approve', 'reject', 'ignore'];
  /* ---------- 글 ---------- */
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const TX = {
    s_title: '상소함|Memorial box|上疏箱|上疏匣|上疏匣|Buzón de memoriales|Caixa de memoriais|Petitionskasten|Boîte des requêtes|Ящик челобитных|Hộp thượng sớ|Kotak petisi|Dilekçe kutusu|Skrzynia petycji|Cassetta delle petizioni|Скриня клопотань|หีบฎีกา|صندوق العرائض|निवेदन पेटी|Memorial box|Memorial box|Memorial box|Memorial box|Memorial box|Memorial box|Memorial box',
    s_note: '처리 대기 {n}건|{n} awaiting action|処理待ち {n}件|待处理 {n} 件|待處理 {n} 件|{n} pendientes|{n} pendentes|{n} offen|{n} en attente|Ожидает: {n}|Chờ xử lý {n}|{n} menunggu|{n} bekliyor|Oczekuje: {n}|{n} in attesa|Очікує: {n}|รอดำเนินการ {n} เรื่อง|{n} بانتظار الإجراء|{n} निवेदन लंबित|{n} awaiting action|{n} awaiting action|{n} awaiting action|{n} awaiting action|{n} awaiting action|{n} awaiting action|{n} awaiting action',
    s_empty: '올라온 상소가 없다.|No memorials have come in.|上疏は届いていない。|没有呈上的上疏。|沒有呈上的上疏。|No ha llegado ningún memorial.|Nenhum memorial chegou.|Keine Petition eingegangen.|Aucune requête reçue.|Челобитных нет.|Chưa có thượng sớ nào.|Belum ada petisi.|Dilekçe gelmedi.|Nie wpłynęły żadne petycje.|Nessuna petizione ricevuta.|Клопотань немає.|ไม่มีฎีกาเข้ามา|لم تصل أي عريضة.|कोई निवेदन नहीं आया है।|No memorials have come in.|No memorials have come in.|No memorials have come in.|No memorials have come in.|No memorials have come in.|No memorials have come in.|No memorials have come in.',
    s_back: '목록으로|Back to list|一覧へ|返回列表|返回列表|Volver a la lista|Voltar à lista|Zurück zur Liste|Retour à la liste|К списку|Về danh sách|Kembali ke daftar|Listeye dön|Wróć do listy|Torna all’elenco|До списку|กลับไปที่รายการ|العودة إلى القائمة|सूची पर लौटें|Back to list|Back to list|Back to list|Back to list|Back to list|Back to list|Back to list',
    s_from: '올린 이|Submitted by|提出者|呈上者|呈上者|Presentado por|Apresentado por|Eingereicht von|Présenté par|Подал|Người dâng|Pengaju|Sunan|Złożył|Presentato da|Подав|ผู้ยื่น|مقدمها|प्रेषक|Submitted by|Submitted by|Submitted by|Submitted by|Submitted by|Submitted by|Submitted by',
    k_policy: '정책 요구|Policy demand|政策の要求|政策诉求|政策訴求|Demanda de política|Pedido de política|Politikforderung|Demande de politique|Требование политики|Đòi chính sách|Tuntutan kebijakan|Politika talebi|Żądanie polityki|Richiesta politica|Вимога політики|ข้อเรียกร้องนโยบาย|مطلب سياسة|नीति की माँग|Policy demand|Policy demand|Policy demand|Policy demand|Policy demand|Policy demand|Policy demand',
    k_impeach: '탄핵|Impeachment|弾劾|弹劾|彈劾|Destitución|Impeachment|Amtsenthebung|Mise en accusation|Импичмент|Đàn hặc|Pemakzulan|Azil|Impeachment|Impeachment|Імпічмент|ถอดถอน|العزل|पदच्युति की माँग|Impeachment|Impeachment|Impeachment|Impeachment|Impeachment|Impeachment|Impeachment',
    k_accuse: '고발|Accusation|告発|告发|告發|Acusación|Acusação|Anklage|Accusation|Обвинение|Tố cáo|Tuduhan|Suçlama|Oskarżenie|Accusa|Звинувачення|กล่าวหา|اتهام|आरोप|Accusation|Accusation|Accusation|Accusation|Accusation|Accusation|Accusation',
    k_petition: '민원|Petition|陳情|陈情|陳情|Petición|Petição|Bittschrift|Pétition|Прошение|Thỉnh nguyện|Permohonan|Dilekçe|Prośba|Petizione|Прохання|คำร้อง|التماس|जन याचिका|Petition|Petition|Petition|Petition|Petition|Petition|Petition',
    a_approve: '가결|Approve|可決|通过|通過|Aprobar|Aprovar|Annehmen|Approuver|Одобрить|Chuẩn tấu|Setujui|Onayla|Zatwierdź|Approvare|Схвалити|อนุมัติ|الموافقة|स्वीकृत करें|Approve|Approve|Approve|Approve|Approve|Approve|Approve',
    a_reject: '부결|Reject|否決|驳回|駁回|Rechazar|Rejeitar|Ablehnen|Rejeter|Отклонить|Bác bỏ|Tolak|Reddet|Odrzuć|Respingere|Відхилити|ปฏิเสธ|الرفض|अस्वीकृत करें|Reject|Reject|Reject|Reject|Reject|Reject|Reject',
    a_ignore: '무시|Ignore|無視|置之不理|置之不理|Ignorar|Ignorar|Ignorieren|Ignorer|Игнорировать|Bỏ qua|Abaikan|Yok say|Zignoruj|Ignorare|Ігнорувати|เพิกเฉย|التجاهل|अनदेखा करें|Ignore|Ignore|Ignore|Ignore|Ignore|Ignore|Ignore',
    a_jail: '하옥|Imprison|下獄|下狱|下獄|Encarcelar|Prender|Einkerkern|Emprisonner|Заключить|Hạ ngục|Penjarakan|Hapse at|Uwięzić|Imprigionare|Ув’язнити|จำคุก|السجن|कारागार में डालें|Imprison|Imprison|Imprison|Imprison|Imprison|Imprison|Imprison',
    a_confiscate: '전 재산 몰수|Confiscate all property|全財産の没収|没收全部财产|沒收全部財產|Confiscar todos los bienes|Confiscar todos os bens|Gesamtes Vermögen einziehen|Confisquer tous les biens|Конфисковать имущество|Tịch thu toàn bộ tài sản|Sita seluruh harta|Tüm mallara el koy|Skonfiskować majątek|Confiscare ogni bene|Конфіскувати майно|ยึดทรัพย์สินทั้งหมด|مصادرة كل الممتلكات|सारी संपत्ति ज़ब्त करें|Confiscate all property|Confiscate all property|Confiscate all property|Confiscate all property|Confiscate all property|Confiscate all property|Confiscate all property',
    a_exile: '유배|Exile|流罪|流放|流放|Exiliar|Exilar|Verbannen|Exiler|Сослать|Lưu đày|Asingkan|Sürgün et|Zesłać|Esiliare|Заслати|เนรเทศ|النفي|निर्वासन दें|Exile|Exile|Exile|Exile|Exile|Exile|Exile',
    a_poison: '사약|Death by decree|賜薬|赐死|賜死|Muerte por decreto|Morte por decreto|Todesurteil per Erlass|Mort par décret|Смерть по указу|Ban chết|Hukuman mati titah|Fermanla ölüm|Śmierć z rozkazu|Morte per decreto|Смерть за указом|พระราชทานยาพิษ|الإعدام بمرسوم|विषपान का दंड दें|Death by decree|Death by decree|Death by decree|Death by decree|Death by decree|Death by decree|Death by decree',
    a_clan3: '3대 멸족|End the line to three generations|三代の族滅|诛灭三族|誅滅三族|Extinguir tres generaciones|Extinguir três gerações|Drei Generationen auslöschen|Éteindre trois générations|Истребить три поколения|Diệt ba đời|Musnahkan tiga generasi|Üç kuşağı kökünden sil|Wytępić trzy pokolenia|Estinguere tre generazioni|Знищити три покоління|ล้างโคตรสามรุ่น|إبادة ثلاثة أجيال|तीन पीढ़ियों का संहार|End the line to three generations|End the line to three generations|End the line to three generations|End the line to three generations|End the line to three generations|End the line to three generations|End the line to three generations',
    a_clan9: '9대 멸족|End the line to nine generations|九代の族滅|诛灭九族|誅滅九族|Extinguir nueve generaciones|Extinguir nove gerações|Neun Generationen auslöschen|Éteindre neuf générations|Истребить девять поколений|Diệt chín đời|Musnahkan sembilan generasi|Dokuz kuşağı kökünden sil|Wytępić dziewięć pokoleń|Estinguere nove generazioni|Знищити дев’ять поколінь|ล้างโคตรเก้ารุ่น|إبادة تسعة أجيال|नौ पीढ़ियों का संहार|End the line to nine generations|End the line to nine generations|End the line to nine generations|End the line to nine generations|End the line to nine generations|End the line to nine generations|End the line to nine generations',
    a_banish: '추방|Banish|追放|驱逐|驅逐|Desterrar|Banir|Ausweisen|Bannir|Изгнать|Trục xuất|Usir|Sınır dışı et|Wygnać|Bandire|Вигнати|ขับไล่|الطرد|निष्कासित करें|Banish|Banish|Banish|Banish|Banish|Banish|Banish',
    w_fear: '공포|Fear|恐怖|恐惧|恐懼|Miedo|Medo|Furcht|Peur|Страх|Sợ hãi|Ketakutan|Korku|Strach|Paura|Страх|ความกลัว|الخوف|भय|Fear|Fear|Fear|Fear|Fear|Fear|Fear',
    w_hope: '희망|Hope|希望|希望|希望|Esperanza|Esperança|Hoffnung|Espoir|Надежда|Hy vọng|Harapan|Umut|Nadzieja|Speranza|Надія|ความหวัง|الأمل|आशा|Hope|Hope|Hope|Hope|Hope|Hope|Hope',
    w_fame: '명성|Fame|名声|名声|名聲|Fama|Fama|Ruhm|Renommée|Слава|Danh tiếng|Ketenaran|Ün|Sława|Fama|Слава|ชื่อเสียง|السمعة|प्रतिष्ठा|Fame|Fame|Fame|Fame|Fame|Fame|Fame',
    w_money: '국고|Treasury|国庫|国库|國庫|Tesoro|Tesouro|Staatskasse|Trésor|Казна|Ngân khố|Kas negara|Hazine|Skarbiec|Tesoro|Скарбниця|คลัง|الخزانة|राजकोष|Treasury|Treasury|Treasury|Treasury|Treasury|Treasury|Treasury',
    w_tyrant: '폭군 평판|Tyrant repute|暴君の評判|暴君名声|暴君名聲|Fama de tirano|Fama de tirano|Ruf als Tyrann|Réputation de tyran|Слава тирана|Tiếng bạo chúa|Reputasi tiran|Zalim ünü|Reputacja tyrana|Fama di tiranno|Слава тирана|ชื่อเสียงทรราช|سمعة الطغيان|अत्याचारी की छवि|Tyrant repute|Tyrant repute|Tyrant repute|Tyrant repute|Tyrant repute|Tyrant repute|Tyrant repute',
    w_scholar: '유생|Scholars|儒生|儒生|儒生|Letrados|Letrados|Gelehrte|Lettrés|Книжники|Nho sinh|Cendekiawan|Âlimler|Uczeni|Letterati|Книжники|นักปราชญ์|العلماء|कन्फ्यूशियसी विद्यार्थी|Scholars|Scholars|Scholars|Scholars|Scholars|Scholars|Scholars',
    w_group: '지지|support|支持|支持|支持|apoyo|apoio|Rückhalt|soutien|поддержка|ủng hộ|dukungan|destek|poparcie|sostegno|підтримка|ความนิยม|تأييد|समर्थन|support|support|support|support|support|support|support',
    pt_off_t: '{p} 폐지를 청하는 상소|Memorial asking to repeal "{p}"|「{p}」の廃止を求める上疏|请求废止「{p}」的上疏|請求廢止「{p}」的上疏|Memorial para derogar «{p}»|Memorial pedindo a revogação de «{p}»|Petition zur Aufhebung von „{p}“|Requête pour abroger « {p} »|Челобитная об отмене «{p}»|Thượng sớ xin bãi bỏ "{p}"|Petisi pencabutan "{p}"|"{p}" kaldırılsın dilekçesi|Petycja o uchylenie „{p}”|Petizione per abrogare «{p}»|Клопотання про скасування «{p}»|ฎีกาขอยกเลิก "{p}"|عريضة لإلغاء «{p}»|{p} हटाने का निवेदन|Memorial asking to repeal "{p}"|Memorial asking to repeal "{p}"|Memorial asking to repeal "{p}"|Memorial asking to repeal "{p}"|Memorial asking to repeal "{p}"|Memorial asking to repeal "{p}"|Memorial asking to repeal "{p}"',
    pt_off_b: '{g} 사이에서 불만이 커졌다. {p} 폐지를 청한다.|Discontent has grown among {g}. They ask that "{p}" be repealed.|{g}の間で不満が高まり、「{p}」の廃止を求めている。|{g}之间不满上升，请求废止「{p}」。|{g}之間不滿上升，請求廢止「{p}」。|Crece el descontento entre {g}. Piden derogar «{p}».|Cresce o descontentamento entre {g}. Pedem a revogação de «{p}».|Unter {g} wächst der Unmut. Sie fordern die Aufhebung von „{p}“.|Le mécontentement grandit chez {g}. Ils demandent l’abrogation de « {p} ».|Среди {g} растёт недовольство. Просят отменить «{p}».|Bất mãn tăng trong {g}. Họ xin bãi bỏ "{p}".|Ketidakpuasan {g} meningkat. Mereka meminta "{p}" dicabut.|{g} arasında hoşnutsuzluk arttı. "{p}" kaldırılsın diyorlar.|Wśród {g} rośnie niezadowolenie. Proszą o uchylenie „{p}”.|Cresce il malcontento tra {g}. Chiedono l’abrogazione di «{p}».|Серед {g} росте невдоволення. Просять скасувати «{p}».|ความไม่พอใจในกลุ่ม {g} เพิ่มขึ้น ขอให้ยกเลิก "{p}"|يزداد السخط بين {g} ويطلبون إلغاء «{p}».|{g} में असंतोष बढ़ गया है। वे {p} हटाने का निवेदन करते हैं।|Discontent has grown among {g}. They ask that "{p}" be repealed.|Discontent has grown among {g}. They ask that "{p}" be repealed.|Discontent has grown among {g}. They ask that "{p}" be repealed.|Discontent has grown among {g}. They ask that "{p}" be repealed.|Discontent has grown among {g}. They ask that "{p}" be repealed.|Discontent has grown among {g}. They ask that "{p}" be repealed.|Discontent has grown among {g}. They ask that "{p}" be repealed.',
    pt_on_t: '{p} 시행을 청하는 상소|Memorial asking to enact "{p}"|「{p}」の施行を求める上疏|请求实施「{p}」的上疏|請求實施「{p}」的上疏|Memorial para decretar «{p}»|Memorial pedindo a adoção de «{p}»|Petition zur Einführung von „{p}“|Requête pour promulguer « {p} »|Челобитная о введении «{p}»|Thượng sớ xin ban hành "{p}"|Petisi pemberlakuan "{p}"|"{p}" uygulansın dilekçesi|Petycja o wprowadzenie „{p}”|Petizione per varare «{p}»|Клопотання про запровадження «{p}»|ฎีกาขอประกาศใช้ "{p}"|عريضة لإقرار «{p}»|{p} लागू करने का निवेदन|Memorial asking to enact "{p}"|Memorial asking to enact "{p}"|Memorial asking to enact "{p}"|Memorial asking to enact "{p}"|Memorial asking to enact "{p}"|Memorial asking to enact "{p}"|Memorial asking to enact "{p}"',
    pt_on_b: '{g} 사이에서 {p} 시행을 바라는 목소리가 높다.|Among {g} the call to enact "{p}" is growing.|{g}の間で「{p}」の施行を望む声が高まっている。|{g}之间要求实施「{p}」的呼声很高。|{g}之間要求實施「{p}」的呼聲很高。|Entre {g} crece el clamor por decretar «{p}».|Entre {g} cresce o clamor por adotar «{p}».|Unter {g} wird der Ruf nach „{p}“ lauter.|Chez {g}, l’appel à promulguer « {p} » grandit.|Среди {g} всё громче требуют ввести «{p}».|Trong {g}, tiếng đòi ban hành "{p}" ngày càng lớn.|Di kalangan {g} seruan memberlakukan "{p}" menguat.|{g} arasında "{p}" talebi yükseliyor.|Wśród {g} rośnie głos za „{p}”.|Tra {g} cresce la richiesta di varare «{p}».|Серед {g} дедалі гучніше вимагають запровадити «{p}».|ในกลุ่ม {g} เสียงเรียกร้องให้ประกาศใช้ "{p}" ดังขึ้น|بين {g} يعلو النداء بإقرار «{p}».|{g} में {p} लागू करने की माँग बढ़ रही है।|Among {g} the call to enact "{p}" is growing.|Among {g} the call to enact "{p}" is growing.|Among {g} the call to enact "{p}" is growing.|Among {g} the call to enact "{p}" is growing.|Among {g} the call to enact "{p}" is growing.|Among {g} the call to enact "{p}" is growing.|Among {g} the call to enact "{p}" is growing.',
    fu_t: '유생들의 항의 상소|Scholars’ protest memorial|儒生たちの抗議の上疏|儒生们的抗议上疏|儒生們的抗議上疏|Memorial de protesta de los letrados|Memorial de protesto dos letrados|Protestpetition der Gelehrten|Requête de protestation des lettrés|Протестная челобитная книжников|Thượng sớ phản đối của nho sinh|Petisi protes cendekiawan|Âlimlerin protesto dilekçesi|Petycja protestacyjna uczonych|Petizione di protesta dei letterati|Протестне клопотання книжників|ฎีกาประท้วงของนักปราชญ์|عريضة احتجاج العلماء|कन्फ्यूशियसी विद्यार्थियों का विरोध निवेदन|Scholars’ protest memorial|Scholars’ protest memorial|Scholars’ protest memorial|Scholars’ protest memorial|Scholars’ protest memorial|Scholars’ protest memorial|Scholars’ protest memorial',
    fu_b: '「{a}」 처분에 유생들이 항의하는 상소를 올렸다.|Scholars submitted a memorial protesting the ruling "{a}".|儒生たちが「{a}」の処分に抗議する上疏を上げた。|儒生们就「{a}」的处分上疏抗议。|儒生們就「{a}」的處分上疏抗議。|Los letrados protestan por el castigo «{a}».|Os letrados protestam contra a decisão «{a}».|Gelehrte protestieren gegen die Maßnahme „{a}“.|Les lettrés protestent contre la décision « {a} ».|Книжники подали протест против решения «{a}».|Nho sinh dâng sớ phản đối xử lý "{a}".|Para cendekiawan memprotes tindakan "{a}".|Âlimler "{a}" kararını protesto etti.|Uczeni protestują przeciw decyzji „{a}”.|I letterati protestano contro la decisione «{a}».|Книжники подали протест проти рішення «{a}».|นักปราชญ์ยื่นฎีกาคัดค้านการลงโทษ "{a}"|قدم العلماء عريضة احتجاجا على «{a}».|कन्फ्यूशियसी विद्यार्थियों ने 「{a}」 के निर्णय के विरोध में निवेदन दिया है।|Scholars submitted a memorial protesting the ruling "{a}".|Scholars submitted a memorial protesting the ruling "{a}".|Scholars submitted a memorial protesting the ruling "{a}".|Scholars submitted a memorial protesting the ruling "{a}".|Scholars submitted a memorial protesting the ruling "{a}".|Scholars submitted a memorial protesting the ruling "{a}".|Scholars submitted a memorial protesting the ruling "{a}".',
    done: '{t}: 「{a}」 조치를 내렸다.|{t}: the ruling "{a}" was issued.|{t}：「{a}」の措置を下した。|{t}：作出「{a}」处置。|{t}：作出「{a}」處置。|{t}: se dictó «{a}».|{t}: foi proferida a medida «{a}».|{t}: Maßnahme „{a}“ verhängt.|{t} : décision « {a} » rendue.|{t}: вынесено решение «{a}».|{t}: đã ban xử lý "{a}".|{t}: tindakan "{a}" dijatuhkan.|{t}: "{a}" kararı verildi.|{t}: wydano decyzję „{a}”.|{t}: emessa la misura «{a}».|{t}: ухвалено рішення «{a}».|{t}: มีคำสั่ง "{a}"|{t}: صدر قرار «{a}».|{t}: 「{a}」 का आदेश दिया।|{t}: the ruling "{a}" was issued.|{t}: the ruling "{a}" was issued.|{t}: the ruling "{a}" was issued.|{t}: the ruling "{a}" was issued.|{t}: the ruling "{a}" was issued.|{t}: the ruling "{a}" was issued.|{t}: the ruling "{a}" was issued.',
    tyrant_warn: '!폭군이라는 소문이 팔도로 퍼지고 있다.|!Word spreads across the land that the ruler is a tyrant.|!暴君だという噂が国中に広がっている。|!暴君的传闻传遍全国。|!暴君的傳聞傳遍全國。|!Corre por el reino la fama de tirano.|!Corre pelo reino a fama de tirano.|!Im ganzen Land heißt es, der Herrscher sei ein Tyrann.|!Le bruit court dans tout le royaume que le souverain est un tyran.|!По стране ползёт молва о тиране.|!Tiếng đồn bạo chúa lan khắp nơi.|!Kabar tentang tiran menyebar ke seluruh negeri.|!Zalim olduğu söylentisi ülkeye yayılıyor.|!Po kraju rozchodzi się wieść o tyranii.|!In tutto il regno si diffonde la fama di tiranno.|!Країною ширяться чутки про тирана.|!ข่าวลือว่าเป็นทรราชแพร่ไปทั่ว|!تنتشر في أرجاء البلاد سمعة الطغيان.|!आपके अत्याचारी होने की चर्चा आठों प्रांतों में फैल रही है।|!Word spreads across the land that the ruler is a tyrant.|!Word spreads across the land that the ruler is a tyrant.|!Word spreads across the land that the ruler is a tyrant.|!Word spreads across the land that the ruler is a tyrant.|!Word spreads across the land that the ruler is a tyrant.|!Word spreads across the land that the ruler is a tyrant.|!Word spreads across the land that the ruler is a tyrant.',
    raid_title: '원한 가문의 습격|Raid by a vengeful house|恨みを抱く一族の襲撃|怀恨家族的袭击|懷恨家族的襲擊|Asalto de una casa rencorosa|Assalto de uma casa rancorosa|Überfall eines rachsüchtigen Hauses|Raid d’une maison rancunière|Нападение мстительного рода|Cuộc tập kích của gia tộc oán hận|Serangan keluarga pendendam|İntikamcı bir hanenin baskını|Napad mściwego rodu|Assalto di una casata rancorosa|Напад мстивого роду|การโจมตีของตระกูลผู้ผูกใจเจ็บ|هجوم عائلة حاقدة|प्रतिशोधी कुल का हमला|Raid by a vengeful house|Raid by a vengeful house|Raid by a vengeful house|Raid by a vengeful house|Raid by a vengeful house|Raid by a vengeful house|Raid by a vengeful house',
    raid_kind: '습격대|Raiders|襲撃隊|袭击者|襲擊者|Asaltantes|Assaltantes|Angreifer|Assaillants|Налётчики|Toán tập kích|Penyerang|Saldırganlar|Napastnicy|Assalitori|Нападники|ผู้โจมตี|المهاجمون|हमलावर दल|Raiders|Raiders|Raiders|Raiders|Raiders|Raiders|Raiders',
    raid_guard: '관아 포졸|Town constables|官衙の捕卒|官府捕快|官府捕快|Alguaciles del pueblo|Guardas da vila|Stadtwache|Gardes de la ville|Городская стража|Nha dịch quan phủ|Petugas kota|Kasaba muhafızları|Straż miejska|Guardie cittadine|Міська варта|เจ้าหน้าที่เมือง|حراس المدينة|प्रशासनिक सिपाही|Town constables|Town constables|Town constables|Town constables|Town constables|Town constables|Town constables',
    raid_start: '!{c}: 원한을 품은 무리가 습격해 왔다!|!{c}: A vengeful band is attacking!|!{c}：恨みを抱く一味が襲ってきた！|!{c}：怀恨之徒来袭！|!{c}：懷恨之徒來襲！|!{c}: ¡Una banda rencorosa ataca!|!{c}: Um bando rancoroso ataca!|!{c}: Eine rachsüchtige Bande greift an!|!{c} : Une bande rancunière attaque !|!{c}: Мстители нападают!|!{c}: Nhóm oán hận đang tấn công!|!{c}: Gerombolan pendendam menyerang!|!{c}: İntikamcı bir grup saldırıyor!|!{c}: Mściwa banda atakuje!|!{c}: Una banda rancorosa attacca!|!{c}: Мстиві нападають!|!{c}: กลุ่มผู้ผูกใจเจ็บบุกโจมตี!|!{c}: عصابة حاقدة تهاجم!|!{c}: प्रतिशोध लेने आए लोगों ने हमला कर दिया!|!{c}: A vengeful band is attacking!|!{c}: A vengeful band is attacking!|!{c}: A vengeful band is attacking!|!{c}: A vengeful band is attacking!|!{c}: A vengeful band is attacking!|!{c}: A vengeful band is attacking!|!{c}: A vengeful band is attacking!',
    raid_ok: '!{c}: 원한을 품은 무리의 습격을 막아 냈다. 주동자를 붙잡아 포상금 {m}냥, 명성 +5|!{c}: An attack by a vengeful band was repelled. The ringleader was taken; reward {m} coins, fame +5|!{c}：恨みを抱く一味の襲撃を防いだ。首謀者を捕らえ、報奨金{m}両、名声+5|!{c}：挫败了怀恨之徒的袭击，抓获主谋，奖金{m}两，名声+5|!{c}：挫敗了懷恨之徒的襲擊，抓獲主謀，獎金{m}兩，名聲+5|!{c}: Se frustró el ataque de una banda rencorosa y se capturó al cabecilla. Recompensa {m} monedas, fama +5|!{c}: Um ataque de um bando rancoroso foi repelido e o líder capturado. Recompensa {m} moedas, fama +5|!{c}: Ein Angriff rachsüchtiger Männer wurde abgewehrt, der Anführer gefasst. Belohnung {m} Münzen, Ruhm +5|!{c} : L’attaque d’une bande rancunière a été repoussée et le meneur capturé. Prime {m} pièces, renommée +5|!{c}: Нападение мстителей отбито, главарь схвачен. Награда {m} монет, слава +5|!{c}: Đã đẩy lùi cuộc tấn công của nhóm oán hận và bắt được thủ lĩnh. Thưởng {m} đồng, danh tiếng +5|!{c}: Serangan gerombolan pendendam ditangkis dan pemimpinnya ditangkap. Hadiah {m} koin, ketenaran +5|!{c}: İntikamcı bir grubun saldırısı püskürtüldü, elebaşı yakalandı. Ödül {m} sikke, ün +5|!{c}: Odparto atak mściwej bandy i schwytano herszta. Nagroda {m} monet, sława +5|!{c}: L’assalto di una banda rancorosa è stato respinto e il capo catturato. Taglia {m} monete, fama +5|!{c}: Напад месників відбито, ватажка схоплено. Нагорода {m} монет, слава +5|!{c}: โจมตีของกลุ่มผู้ผูกใจเจ็บถูกขัดขวาง จับหัวหน้าได้ รางวัล {m} เหรียญ ชื่อเสียง +5|!{c}: تم صد هجوم جماعة حاقدة والقبض على زعيمها. المكافأة {m} عملة والسمعة +5|!{c}: प्रतिशोधी हमलावरों को रोक दिया। सरगना पकड़ा गया। इनाम {m} न्यांग, प्रतिष्ठा +5|!{c}: An attack by a vengeful band was repelled. The ringleader was taken; reward {m} coins, fame +5|!{c}: An attack by a vengeful band was repelled. The ringleader was taken; reward {m} coins, fame +5|!{c}: An attack by a vengeful band was repelled. The ringleader was taken; reward {m} coins, fame +5|!{c}: An attack by a vengeful band was repelled. The ringleader was taken; reward {m} coins, fame +5|!{c}: An attack by a vengeful band was repelled. The ringleader was taken; reward {m} coins, fame +5|!{c}: An attack by a vengeful band was repelled. The ringleader was taken; reward {m} coins, fame +5|!{c}: An attack by a vengeful band was repelled. The ringleader was taken; reward {m} coins, fame +5',
    raid_fail: '!{c}: 원한을 품은 무리의 습격을 막지 못했다. 질서 -5, 국고 -{m}, 명성 -3|!{c}: An attack by a vengeful band could not be stopped. Order -5, treasury -{m}, fame -3|!{c}：恨みを抱く一味の襲撃を防げなかった。秩序-5、国庫-{m}、名声-3|!{c}：未能阻止怀恨之徒的袭击。秩序-5，国库-{m}，名声-3|!{c}：未能阻止懷恨之徒的襲擊。秩序-5，國庫-{m}，名聲-3|!{c}: No se pudo detener el ataque de una banda rencorosa. Orden -5, tesoro -{m}, fama -3|!{c}: Não foi possível deter o ataque de um bando rancoroso. Ordem -5, tesouro -{m}, fama -3|!{c}: Der Angriff rachsüchtiger Männer konnte nicht aufgehalten werden. Ordnung -5, Kasse -{m}, Ruhm -3|!{c} : L’attaque d’une bande rancunière n’a pu être arrêtée. Ordre -5, trésor -{m}, renommée -3|!{c}: Нападение мстителей остановить не удалось. Порядок -5, казна -{m}, слава -3|!{c}: Không ngăn được cuộc tấn công của nhóm oán hận. Trật tự -5, ngân khố -{m}, danh tiếng -3|!{c}: Serangan gerombolan pendendam tak bisa dihentikan. Ketertiban -5, kas -{m}, ketenaran -3|!{c}: İntikamcı grubun saldırısı durdurulamadı. Düzen -5, hazine -{m}, ün -3|!{c}: Nie zdołano powstrzymać ataku mściwej bandy. Porządek -5, skarbiec -{m}, sława -3|!{c}: L’assalto di una banda rancorosa non è stato fermato. Ordine -5, tesoro -{m}, fama -3|!{c}: Напад месників зупинити не вдалося. Порядок -5, скарбниця -{m}, слава -3|!{c}: ไม่สามารถหยุดการโจมตีของกลุ่มผู้ผูกใจเจ็บได้ ความสงบ -5 คลัง -{m} ชื่อเสียง -3|!{c}: لم يتم إيقاف هجوم جماعة حاقدة. النظام -5 والخزينة -{m} والسمعة -3|!{c}: प्रतिशोधी हमलावरों को नहीं रोक सके। व्यवस्था -5, राजकोष -{m}, प्रतिष्ठा -3|!{c}: An attack by a vengeful band could not be stopped. Order -5, treasury -{m}, fame -3|!{c}: An attack by a vengeful band could not be stopped. Order -5, treasury -{m}, fame -3|!{c}: An attack by a vengeful band could not be stopped. Order -5, treasury -{m}, fame -3|!{c}: An attack by a vengeful band could not be stopped. Order -5, treasury -{m}, fame -3|!{c}: An attack by a vengeful band could not be stopped. Order -5, treasury -{m}, fame -3|!{c}: An attack by a vengeful band could not be stopped. Order -5, treasury -{m}, fame -3|!{c}: An attack by a vengeful band could not be stopped. Order -5, treasury -{m}, fame -3',
    ov: '!쌓인 상소가 넘쳐 가장 오래된 것은 무시로 처리되었다.|!Memorials piled up and the oldest was dismissed unread.|!上疏が溜まり、最も古いものは無視された。|!上疏积压，最早的一件被搁置不理。|!上疏積壓，最早的一件被擱置不理。|!Se acumularon memoriales y el más antiguo fue ignorado.|!Memoriais se acumularam e o mais antigo foi ignorado.|!Zu viele Petitionen; die älteste wurde ignoriert.|!Trop de requêtes : la plus ancienne a été ignorée.|!Челобитных накопилось, самая старая оставлена без ответа.|!Thượng sớ chồng chất, bản cũ nhất bị bỏ qua.|!Petisi menumpuk dan yang tertua diabaikan.|!Dilekçeler birikti, en eskisi yok sayıldı.|!Petycji się piętrzyły i najstarszą zignorowano.|!Le petizioni si accumulano e la più vecchia è stata ignorata.|!Клопотань назбиралося, найстаріше проігноровано.|!ฎีกาสะสมจนฉบับเก่าที่สุดถูกเพิกเฉย|!تراكمت العرائض فتم تجاهل أقدمها.|!निवेदन बहुत अधिक जमा हो गए हैं। सबसे पुराने निवेदन को अनदेखा मान लिया गया।|!Memorials piled up and the oldest was dismissed unread.|!Memorials piled up and the oldest was dismissed unread.|!Memorials piled up and the oldest was dismissed unread.|!Memorials piled up and the oldest was dismissed unread.|!Memorials piled up and the oldest was dismissed unread.|!Memorials piled up and the oldest was dismissed unread.|!Memorials piled up and the oldest was dismissed unread.'
  };
  const lang0 = () => { try { return typeof TJ_LANG1210 === 'object' ? TJ_LANG1210.cur() : typeof lang === 'function' ? lang() : (typeof LANG === 'string' && LANG ? LANG : 'ko'); } catch (e) { return 'ko'; } };
  const IDX = () => { const i = LANGS.indexOf(lang0()); return i < 0 ? 1 : i; };
  function L(k, o) {
    const row = TX[k]; if (!row) return k;
    const a = row.split('|'); let s = a[IDX()] || a[1] || a[0];
    if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]);
    return s;
  }
  const P1 = () => window.Policy1209 || null;
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(v)));
  const fm = n => Math.round(n).toLocaleString('en-US');
  const mineC = () => (G && G.cities ? Object.values(G.cities).filter(c => c.owner === 'player') : []);
  const hopeAdd = v => { try { if (typeof addHope === 'function') addHope(v); else G.p.hope = Math.max(0, (G.p.hope || 0) + v); } catch (e) { } };
  const fearAdd = v => { try { if (typeof addFear === 'function') addFear(v); else G.p.fear = Math.max(0, (G.p.fear || 0) + v); } catch (e) { } };
  const news = s => { try { if (G && G.news) G.news.push(s); } catch (e) { } };
  /* ---------- 저장·목록 ---------- */
  const CB = {};                                   // id → onPick (저장 안 됨)
  function store() { if (!G.sosang) G.sosang = { list: [], seq: 1, done: 0 }; return G.sosang; }
  const find = id => store().list.find(x => x.id === id);
  function add(it) {
    if (!it || !G || !G.p) return null; const s = store(); const id = it.id || ('sos_' + (s.seq++));
    if (find(id)) return id;
    const rec = { id, kind: it.kind || 'petition', from: it.from || '', title: it.title || '', body: it.body || '', options: Array.isArray(it.options) ? it.options.map(o => ({ k: o.k, label: o.label, sub: o.sub || '' })) : null, pid: it.pid || null, want: it.want || null, grp: it.grp || null, my: (G.y || 0) * 12 + (G.m || 0) };
    s.list.push(rec); if (typeof it.onPick === 'function') CB[id] = it.onPick;
    while (s.list.length > MAX_PENDING) { const o = s.list.shift(); delete CB[o.id]; applyAct(o, 'ignore', true); news(L('ov')); }
    return id;
  }
  function remove(id) { const s = store(), i = s.list.findIndex(x => x.id === id); if (i < 0) return false; s.list.splice(i, 1); delete CB[id]; return true; }
  /* ---------- 조치 ---------- */
  function actSub(k) {
    const e = ACT[k] || {}, o = [], sg = v => (v > 0 ? '+' : '') + v;
    if (e.fear) o.push(L('w_fear') + ' ' + sg(e.fear)); if (e.hope) o.push(L('w_hope') + ' ' + sg(e.hope)); if (e.fame) o.push(L('w_fame') + ' ' + sg(e.fame));
    if (e.sch) o.push(L('w_scholar') + ' ' + sg(e.sch)); if (e.money) o.push(L('w_money') + ' ' + sg(e.money)); if (e.tyrant) o.push(L('w_tyrant') + ' ' + sg(e.tyrant));
    return o.join(' · ');
  }
  function applyAct(rec, k, quiet, ctx) {
    const e = Object.assign({}, ACT[k] || ACT.ignore), p = G.p; const t = rec.title || L('s_title');
    if (ctx && ctx.money != null) e.money = ctx.money;
    const harsh = HARSH.indexOf(k) >= 0; if (harsh) { p.harshN = (p.harshN || 0) + 1; if (e.fear) e.fear = Math.round(e.fear * (1 + Math.min(2, p.harshN * FEAR_GROW)) * 10) / 10; try { const rk = G.king ? 'king' : (Object.values(G.cities || {}).some(c0 => c0 && c0.owner === 'player') ? 'lord' : 'sato'), hr = p.harshR || (p.harshR = {}), hk = p.harshK || (p.harshK = {}); hr[rk] = (hr[rk] || 0) + 1; hk[k] = (hk[k] || 0) + 1; if (window.Achv1207 && window.Achv1207.event) { window.Achv1207.event('fearking', { n: hr[rk], rank: rk, all: p.harshN }); window.Achv1207.event('harsh', { kind: k, n: hk[k] }); } } catch (er) { } }
    if (e.fear) fearAdd(e.fear); if (e.hope) hopeAdd(e.hope); if (e.fame) p.fame = Math.max(0, (p.fame || 0) + e.fame); if (e.money) p.money = (p.money || 0) + e.money;
    if (e.tyrant) { const before = p.tyrant || 0; p.tyrant = before + e.tyrant; if (before < TYRANT_WARN && p.tyrant >= TYRANT_WARN) news(L('tyrant_warn')); }
    const cs = mineC();
    if (e.sch) for (const c of cs) { c.t5_mod = c.t5_mod || {}; c.t5_mod.scholar = cl((c.t5_mod.scholar || 0) + e.sch, -MOD_MAX, MOD_MAX); }
    if (e.unrest) for (const c of cs) c.unrest = Math.min(9, (c.unrest || 0) + e.unrest);
    if (e.fu && Math.random() < e.fu) { const s = store(); s.fu = s.fu || []; s.fu.push({ a: L('a_' + k) }); }
    if (rec.kind === 'policy' && rec.pid && P1() && P1().toggle) {                       // 정책 요구: 가결하면 시행·폐지, 부결·무시는 청한 계층이 서운해 함
      const act = G.policies || (G.policies = []), isOn = act.indexOf(rec.pid) >= 0;
      if (k === 'approve') { if ((rec.want === 'on') !== isOn) P1().toggle(rec.pid); bumpGroup(rec.grp, 8); }
      else if (k === 'reject') bumpGroup(rec.grp, -6); else bumpGroup(rec.grp, -3);
    }
    if (ctx && ctx.person && GRUDGE_SEV[k]) grudgeAdd(ctx.person, GRUDGE_SEV[k], ctx.cityId);
    if (!quiet) news(L('done', { t, a: L('a_' + k) }));
  }
  const HARSH = ['confiscate', 'exile', 'poison', 'clan3', 'clan9', 'banish'];   // 가혹 조치(누적 횟수가 공포왕 업적·공포 누적 상승·습격 확률의 기준)
  const FEAR_GROW = 0.05, RAID_BASE = 0.01, RAID_PER_GRUDGE = 0.02, RAID_MAX = 0.35;
  const GRUDGE_SEV = { jail: 1, banish: 2, exile: 3, confiscate: 3, poison: 5, clan3: 8, clan9: 12 };   // 가문 원한 세기(높을수록 앙갚음 사건 확률 ↑)
  function grudgeAdd(name, sev, cityId) {
    const s = store(); s.gr = s.gr || []; s.gr.push({ n: name, sev, c: cityId || null, my: (G.y || 0) * 12 + (G.m || 0) });
    try { const PP = window.People1209; if (PP) news(PP.L('rv_grudge', { c: (G.cities && G.cities[cityId] && G.cities[cityId].name) || '', n: name })); } catch (e) { }
  }
  function raidMonthly(cs) {            // 원한 가문·불만 세력의 습격: 확률 = 가혹 조치 횟수 × 0.01 + 원한 가문 수 × 0.02 (최대 0.35)
    const s = store(), n = (G.p && G.p.harshN) || 0, gcount = (s.gr || []).length; if (!cs.length || (!n && !gcount)) return;
    if (Math.random() > Math.min(RAID_MAX, n * RAID_BASE + gcount * RAID_PER_GRUDGE)) return;
    const c = cs[Math.floor(Math.random() * cs.length)], sev = Math.max(2, (s.gr || []).reduce((a, g) => a + g.sev, 0) / Math.max(1, gcount));
    queueRaid(c, sev);
  }
  /* 습격 = 실제 전투(2D 전투 화면 hrBattle·ourSquads·enemySquads·applyOurLosses 재사용). 호위·병력 대 습격대, 규모는 가혹 조치 횟수·원한 가문에 비례. 안드로이드판은 2D 그대로 */
  const RAID_STR_BASE = 15, RAID_STR_PER_HARSH = 5, RAID_STR_PER_SEV = 6, RAID_STR_PER_GRUDGE = 4, RAID_WIN_PER_SEV = 120, RAID_LOSE_PER_SEV = 300;
  const pendingRaids = [], raidListeners = []; let raidTimer = null, raidRunning = false;
  function onRaid(fn) { if (typeof fn === 'function') raidListeners.push(fn); }       // 습격 결과 알림: fn({c: 고을 id, ok: 막았는지, sev: 강도, y, m}) 한 번
  function fireRaid(c, ok, sev) { for (const f of raidListeners) { try { f({ c: c.id, ok, sev, y: G.y, m: G.m }); } catch (e) { console.error(e); } } }
  function queueRaid(c, sev) { pendingRaids.push({ c, sev }); if (!raidTimer) raidTimer = setInterval(runRaids, 1500); }
  async function runRaids() {
    if (raidRunning) return; if (!pendingRaids.length) { clearInterval(raidTimer); raidTimer = null; return; }
    if (typeof UI !== 'undefined' && UI && UI.busy) return;               // 다른 창이 열려 있으면 기다림
    raidRunning = true; const r = pendingRaids.shift();
    try { await raidBattle(r.c, r.sev); } catch (e) { console.error(e); } finally { raidRunning = false; }
  }
  async function raidBattle(c, sev) {
    if (!G || !G.p || c.owner !== 'player') return;
    const p = G.p, n = p.harshN || 0, gc = (store().gr || []).length;
    let ours = []; try { if (typeof ourSquads === 'function') ours = ourSquads(); } catch (e) { }
    const myMen = Math.max(10, ours.reduce((a, q) => a + (q.men || 0), 0));
    // 습격대 규모 = 내 호위·병력의 0.5~2배(원한 세기에 따라). 가혹 조치가 아주 많을 때(60회 넘게)만 2배를 넘는다. 포졸·관아·감옥이 있으면 증원(호위 병력의 15%·20%·10%)
    const score = Math.min(1.5, n * 0.02 + sev * 0.04 + gc * 0.05), ratio = Math.min(2.6, 0.5 + score + Math.max(0, (n - 60) * 0.01));
    const str = Math.max(RAID_STR_BASE, Math.round(myMen * ratio));
    const bl = c.bld || [], helpR = (bl.indexOf('police') >= 0 ? 0.15 : 0) + (bl.indexOf('gwana') >= 0 ? 0.2 : 0) + (bl.indexOf('prison') >= 0 ? 0.1 : 0);
    if (helpR > 0) ours = ours.concat([{ key: 'guard', n: L('raid_guard'), cls: 'spear', men: Math.max(5, Math.round(myMen * helpR)), pow: 0.8, img: 'u_guard' }]);
    news(L('raid_start', { c: c.name }));
    let win;
    if (typeof hrBattle === 'function' && typeof enemySquads === 'function' && typeof ourSquads === 'function') {
      const T = { n: L('raid_kind'), key: 'bandit', mix: { shield: 0.35, spear: 0.35, bow: 0.3 }, pow: 0.9 + Math.min(0.5, n * 0.01) };
      const busy0 = typeof UI !== 'undefined' && UI ? UI.busy : false; if (typeof UI !== 'undefined' && UI) UI.busy = true;
      let r; try { r = await hrBattle({ title: L('raid_title'), kind: L('raid_kind'), bg: 'field', ours: ours, theirs: enemySquads(T, str) }); } finally { if (typeof UI !== 'undefined' && UI) UI.busy = busy0; }
      try { if (r && typeof applyOurLosses === 'function') applyOurLosses(r.ours); p.battles = (p.battles || 0) + 1; } catch (e) { }
      win = !!(r && r.win);
    } else { const b = c.bld || []; win = Math.random() < Math.min(0.9, 0.35 + (b.indexOf('police') >= 0 ? 0.15 : 0) + (b.indexOf('gwana') >= 0 ? 0.1 : 0)); }
    if (win) {
      const m = Math.round(sev * RAID_WIN_PER_SEV); p.money += m; p.fame = (p.fame || 0) + 5; const g = store().gr; if (g && g.length) g.shift();   // 습격대를 처벌해 원한 하나가 가라앉는다
      news(L('raid_ok', { c: c.name, m: fm(m) })); fireRaid(c, true, sev);
    } else {
      const m = Math.round(sev * RAID_LOSE_PER_SEV); p.money = Math.max(0, p.money - m); c.order = cl((c.order == null ? 50 : c.order) - 5); p.fame = Math.max(0, (p.fame || 0) - 3); hopeAdd(-1);
      try { p.sta = Math.max(0, (p.sta || 0) - 30); } catch (e) { }
      news(L('raid_fail', { c: c.name, m: fm(m) })); fireRaid(c, false, sev);
    }
  }
  function grudgeMonthly(cs) {
    const s = store(); if (!s.gr || !s.gr.length) return; const now = (G.y || 0) * 12 + (G.m || 0), PP = window.People1209; s.gr = s.gr.filter(g => now - g.my < 36);
    for (const g of s.gr) {
      if (Math.random() > g.sev * 0.012) continue;
      const c = (g.c && G.cities && G.cities[g.c] && G.cities[g.c].owner === 'player') ? G.cities[g.c] : cs[Math.floor(Math.random() * cs.length)]; if (!c) continue;
      const loss = Math.round(g.sev * 150); c.order = cl((c.order == null ? 50 : c.order) - 3); G.p.money = Math.max(0, G.p.money - loss);
      if (PP) news(PP.L('rv_event', { c: c.name, n: g.n, m: fm(loss) })); g.sev = Math.max(1, g.sev - 1);
    }
  }
  function bumpGroup(g, d) { if (!g) return; for (const c of mineC()) { c.t5_mod = c.t5_mod || {}; c.t5_mod[g] = cl((c.t5_mod[g] || 0) + d, -MOD_MAX, MOD_MAX); } }
  function pick(id, k, memo) {
    const rec = find(id); if (!rec) return; remove(id); store().done = (store().done || 0) + 1;
    const cb = CB[id]; delete CB[id];
    if (rec.options && cb) { try { cb(k, Object.assign({ id, kind: rec.kind }, memo || {})); } catch (e) { console.error(e); } return; }   // 설계12 같은 외부 콜백: 결과는 그쪽이 처리
    applyAct(rec, k);
    try { if (typeof refresh === 'function') refresh(); } catch (e) { }
  }
  /* ---------- 창 ---------- */
  const KIND = { policy: 'k_policy', impeach: 'k_impeach', accuse: 'k_accuse', petition: 'k_petition' };
  function optionsOf(rec) {
    if (rec.options && CB[rec.id]) return rec.options;
    const ids = (rec.kind === 'impeach' || rec.kind === 'accuse') ? ACCUSE_ACTS : SIMPLE_ACTS;
    return ids.map(k => ({ k, label: L('a_' + k), sub: actSub(k) }));
  }
  function win(c, id) {
    if (typeof openWin !== 'function') return; const s = store(), rec = id ? find(id) : null;
    let html;
    if (rec) {
      const opts = optionsOf(rec).map(o => '<button class="act" data-o="' + o.k + '" style="display:block;width:100%;text-align:left;margin:3px 0"><span>' + o.label + '</span>' + (o.sub ? '<br><small>' + o.sub + '</small>' : '') + '</button>').join('');
      html = '<p><small>' + L(KIND[rec.kind] || 'k_petition') + (rec.from ? ' · ' + L('s_from') + ': ' + rec.from : '') + '</small></p><p style="line-height:1.6">' + rec.body + '</p><div class="acts">' + opts + '</div><p><button data-b="1">' + L('s_back') + '</button></p>';
    } else {
      const rows = s.list.map(r => '<tr><td><button data-i="' + r.id + '" style="width:100%;text-align:left"><b>' + r.title + '</b><br><small>' + L(KIND[r.kind] || 'k_petition') + (r.from ? ' · ' + r.from : '') + '</small></button></td></tr>').join('');
      html = '<p class="sub">' + L('s_note', { n: s.list.length }) + ((G.p && G.p.tyrant) ? ' · ' + L('w_tyrant') + ' ' + G.p.tyrant : '') + '</p>' + (rows ? '<table class="tbl">' + rows + '</table>' : '<p>' + L('s_empty') + '</p>');
    }
    openWin(rec ? rec.title : L('s_title'), html, w => {
      w.querySelectorAll('button[data-i]').forEach(b => { b.onclick = () => win(c, b.dataset.i); });
      w.querySelectorAll('button[data-o]').forEach(b => { b.onclick = () => { pick(rec.id, b.dataset.o); try { closeWin(); } catch (e) { } win(c); }; });
      const bk = w.querySelector('button[data-b]'); if (bk) bk.onclick = () => win(c);
    });
  }
  /* ---------- 달마다: 정책 요구·유생 항의 상소 ---------- */
  function monthly(cs) {
    if (!G || !G.p) return; const s = store();
    for (const f of (s.fu || [])) add({ kind: 'petition', from: L('w_scholar'), title: L('fu_t'), body: L('fu_b', { a: f.a }), grp: 'scholar' });
    s.fu = []; try { grudgeMonthly(cs); raidMonthly(cs); } catch (e) { console.error(e); }
    const P = P1(); if (!P || !P.PREFS || !cs.length) return;
    const pm = P.petitionMul ? P.petitionMul() : 1; if (Math.random() > POLICY_PETITION_P * Math.min(2, pm)) return;
    const c = cs[Math.floor(Math.random() * cs.length)]; if (!c.sat) return;
    const groups = Object.keys(c.sat).filter(g => c.sat[g] < PETITION_BELOW).sort((a, b) => c.sat[a] - c.sat[b]); if (!groups.length) return;
    const g = groups[0], act = G.policies || [], PR = P.PREFS;
    const hate = act.filter(id => PR[id] && (!P.isAvail || P.isAvail(id)) && (PR[id][g] || 0) <= -8).sort((a, b) => PR[a][g] - PR[b][g])[0];
    const want = Object.keys(PR).filter(id => act.indexOf(id) < 0 && (!P.isAvail || P.isAvail(id)) && (PR[id][g] || 0) >= 8 && !(id === 'p_cheonju_ban' || id === 'p_cheonju_ok' && act.indexOf('p_cheonju_ban') >= 0)).sort((a, b) => PR[b][g] - PR[a][g])[0];
    const pid = hate && (!want || Math.random() < 0.6) ? hate : want; if (!pid) return;
    const isOff = pid === hate, dupId = 'pol_' + pid + (isOff ? '_off' : '_on'); if (find(dupId)) return;
    const gl = (window.People1209 && window.People1209.L) ? window.People1209.L('g2_' + g) : g, pn = P.polName ? P.polName(pid) : pid;
    add({ id: dupId, kind: 'policy', from: gl, title: L(isOff ? 'pt_off_t' : 'pt_on_t', { p: pn }), body: L(isOff ? 'pt_off_b' : 'pt_on_b', { g: gl, p: pn }), pid, want: isOff ? 'off' : 'on', grp: g });
  }
  /* 사건 보정 풀림(policy1209 월 처리 앞에서 곱함 — 영구히 남지 않게) */
  function decay(cs) { for (const c of cs) { const m = c.t5_mod; if (!m) continue; for (const k in m) { m[k] = Math.round(m[k] * MOD_DECAY * 10) / 10; if (Math.abs(m[k]) < 0.5) m[k] = 0; } } }
  function hook() {
    if (typeof bActions === 'function' && !bActions.__sos) {
      const _b = bActions; const w = function (id, c) {
        const A = _b.apply(this, arguments);
        try { if (c && c.owner === 'player' && id === 'gwana' && !A.some(x => x && x.l === L('s_title'))) A.push({ l: L('s_title'), note: L('s_note', { n: store().list.length }), fn: () => win(c) }); } catch (e) { }
        return A;
      }; w.__sos = true; bActions = w;
    }
  }
  window.Sosang1209 = { version: 1, onRaid, raidNow: (c, sev) => raidBattle(c, sev || 3), L, bumpGroup, grudgeAdd, GRUDGE_SEV, add, remove, open: win, list: () => store().list.slice(), monthly, decay, ACT, applyAct, pick };
  hook(); setTimeout(hook, 1500); setTimeout(hook, 5000);
})();
