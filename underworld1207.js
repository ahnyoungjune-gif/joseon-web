/* ==== underworld1207.js (12/07 설계2b · 아이디어 대기열 가-4): 지하세계 떡밥 — 복선만 (18개 언어)
   - 본편(지하세계 내용)은 아직 없다. 여기서는 단서 4종(전설·이상한 소리·막힌 동굴·고문서 조각)을 가끔 흘리고,
     고문서 조각 5개 + 전설·소리·동굴을 어느 정도 겪으면 「열쇠」 깃발만 세운다. 나중에 본편이 Under1207.hasKey() 로 문을 연다.
   - 단서는 소식(G.news)과 실록(Chron1207.log, 유형 under)에 남는다. 저장은 G.chronicle.under (새 저장 키를 늘리지 않음, 옛 저장엔 기본값).
   - 기존 코드는 고치지 않고 monthly 를 감싼다. 체험판은 제외. 수치는 아래 상수 // 결정 대기(밸런스: 마스터봇). */
(function () {
  'use strict';
  if (window.__UNDER1207 || window.M23_IS_DEMO) return; window.__UNDER1207 = true;
  /* ---- 상수 ---- */
  const CLUE_CHANCE = 0.1;       // 달마다 단서가 나올 확률
  const PIECE_MAX = 5;           // 고문서 조각 수
  const PIECE_SHARE = 0.25;      // 단서가 나올 때 조각일 확률(조각이 다 모였으면 0)
  const KEY_NEED = { legend: 2, sound: 2, cave: 2 };   // 열쇠 조건: 각 단서를 이만큼 겪기
  const START_YEAR = 1432;       // 이 해 이후부터 흘린다(체험판 제외라 사실상 항상 참)
  const LANGS = (window.TJ_LANG_ORDER1210||['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']);
  const LG = ((window.LANG || document.documentElement.lang || 'ko') + '').replace('_', '-');
  const IDX = Math.max(0, LANGS.indexOf(LG) >= 0 ? LANGS.indexOf(LG) : LANGS.indexOf(LG.split('-')[0]));

  /* ---- 글: 키별 18개 언어 (순서 = LANGS). {c}=고을 이름 · {n}/{max}=조각 ---- */
  const TXT = {
    legend: [
      ['주막 노인이 속삭인다. 「이 땅 밑에는 또 하나의 나라가 잠들어 있다고 하더군.」', 'An old man at the inn whispers: "They say another country sleeps beneath this land."', '宿屋の老人が囁く。「この土地の下には、もうひとつの国が眠っているそうだ」', '客栈老人低声说:“听说这片土地之下，还沉睡着另一个国度。”', '客棧老人低聲說：「聽說這片土地之下，還沉睡著另一個國度。」', 'Un anciano de la posada susurra: «Dicen que bajo esta tierra duerme otro país».', 'Um velho da estalagem sussurra: "Dizem que outro país dorme sob esta terra."', 'Ein alter Mann im Gasthaus flüstert: „Man sagt, unter diesem Land schläft ein anderes Reich.“', 'Un vieil homme de l’auberge murmure : « On dit qu’un autre pays dort sous cette terre. »', 'Старик в трактире шепчет: «Говорят, под этой землёй спит другая страна».', 'Ông lão ở quán trọ thì thầm: "Nghe nói dưới lòng đất này có một vương quốc khác đang ngủ."', 'Seorang kakek di penginapan berbisik: "Katanya ada negeri lain yang tertidur di bawah tanah ini."', 'Handaki yaşlı bir adam fısıldar: "Derler ki bu toprağın altında bir ülke daha uyuyor."', 'Starzec w gospodzie szepcze: „Mówią, że pod tą ziemią śpi inny kraj”.', 'Un vecchio della locanda sussurra: «Dicono che sotto questa terra dorma un altro paese».', 'Старий у шинку шепоче: «Кажуть, під цією землею спить інша країна».', 'ชายชราในโรงเตี๊ยมกระซิบว่า "เขาว่ากันว่าใต้แผ่นดินนี้มีอีกประเทศหนึ่งหลับใหลอยู่"', 'همس عجوز في النزل: «يقال إن بلدًا آخر ينام تحت هذه الأرض».']
    ],
    legend2: [
      ['어느 스님이 말한다. 「산 아래로 끝없이 이어진 길이 있다는 옛 이야기가 절에 전하오.」', 'A monk says: "The temple keeps an old tale of a road running endlessly beneath the mountains."', '僧が言う。「山の下へ果てしなく続く道があるという古い話が寺に伝わっておる」', '一位僧人说:“寺里流传着一个古老的传说，山下有一条无尽的路。”', '一位僧人說：「寺裡流傳著一個古老的傳說，山下有一條無盡的路。」', 'Un monje dice: «El templo guarda un antiguo relato de un camino sin fin bajo las montañas».', 'Um monge diz: "O templo guarda uma lenda antiga de uma estrada sem fim sob as montanhas."', 'Ein Mönch sagt: „Der Tempel kennt eine alte Sage von einem endlosen Weg unter den Bergen.“', 'Un moine dit : « Le temple garde un vieux récit d’une route sans fin sous les montagnes. »', 'Монах говорит: «В храме хранится старое предание о бесконечной дороге под горами».', 'Một nhà sư nói: "Chùa còn lưu truyền tích xưa về con đường dài bất tận dưới chân núi."', 'Seorang biksu berkata: "Kuil menyimpan kisah lama tentang jalan tak berujung di bawah gunung."', 'Bir rahip der ki: "Tapınakta dağların altında sonsuz uzanan bir yolun eski hikâyesi anlatılır."', 'Mnich mówi: „W świątyni przekazuje się dawną opowieść o niekończącej się drodze pod górami”.', 'Un monaco dice: «Il tempio custodisce un’antica storia di una strada senza fine sotto le montagne».', 'Монах каже: «У храмі зберігається давнє переказ про нескінченну дорогу під горами».', 'พระรูปหนึ่งกล่าวว่า "วัดมีเรื่องเล่าเก่าแก่ถึงเส้นทางไม่รู้จบใต้ภูเขา"', 'يقول راهب: «يحتفظ المعبد بحكاية قديمة عن طريق لا ينتهي تحت الجبال».']
    ],
    sound: [
      ['한밤에 땅속에서 낮고 긴 울림이 들렸다. 개들이 일제히 짖었다.', 'At midnight a low, long rumble came from underground. Every dog began to bark.', '真夜中、地の底から低く長い響きが聞こえた。犬たちが一斉に吠えた。', '深夜，地底传来低沉悠长的回响，群犬齐声狂吠。', '深夜，地底傳來低沉悠長的回響，群犬齊聲狂吠。', 'A medianoche se oyó un retumbo largo y grave bajo tierra. Todos los perros ladraron.', 'À meia-noite ouviu-se um estrondo longo e grave debaixo da terra. Todos os cães latiram.', 'Um Mitternacht grollte es lang und tief aus dem Boden. Alle Hunde bellten.', 'À minuit, un long grondement sourd monta du sol. Tous les chiens aboyèrent.', 'В полночь из-под земли донёсся низкий протяжный гул. Залаяли все собаки.', 'Nửa đêm có tiếng ầm trầm kéo dài vọng lên từ lòng đất. Lũ chó đồng loạt sủa.', 'Tengah malam terdengar gemuruh panjang dan dalam dari bawah tanah. Semua anjing menggonggong.', 'Gece yarısı yerin altından uzun, alçak bir gürültü geldi. Bütün köpekler havladı.', 'O północy spod ziemi dobiegł niski, przeciągły pomruk. Wszystkie psy zaczęły szczekać.', 'A mezzanotte un lungo rombo cupo salì dal sottosuolo. Tutti i cani abbaiarono.', 'Опівночі з-під землі долинув низький протяжний гул. Забрехали всі собаки.', 'เที่ยงคืนมีเสียงกึกก้องต่ำและยาวดังมาจากใต้ดิน สุนัขทุกตัวเห่าพร้อมกัน', 'عند منتصف الليل سُمع دويّ منخفض طويل من تحت الأرض، ونبحت كل الكلاب.']
    ],
    sound2: [
      ['우물 안에서 종소리 같은 것이 들렸다는 소문이 돈다.', 'Rumor has it that something like a bell was heard ringing inside a well.', '井戸の中から鐘のような音が聞こえたという噂が広まっている。', '传闻有人在井里听到了类似钟声的响动。', '傳聞有人在井裡聽到了類似鐘聲的響動。', 'Corre el rumor de que dentro de un pozo se oyó algo como una campana.', 'Corre o boato de que dentro de um poço se ouviu algo como um sino.', 'Es heißt, in einem Brunnen habe etwas wie eine Glocke geläutet.', 'La rumeur dit qu’on a entendu comme une cloche au fond d’un puits.', 'Ходит слух, что в колодце слышали что-то похожее на колокол.', 'Có tin đồn người ta nghe thấy tiếng như chuông vọng từ dưới giếng.', 'Beredar kabar bahwa dari dalam sumur terdengar suara seperti lonceng.', 'Bir kuyunun içinde çan benzeri bir ses duyulduğu söyleniyor.', 'Krąży plotka, że w studni słyszano coś jak dzwon.', 'Si dice che in un pozzo si sia sentito qualcosa come una campana.', 'Ходить чутка, що в колодязі чули щось схоже на дзвін.', 'มีข่าวลือว่าได้ยินเสียงคล้ายระฆังดังจากในบ่อน้ำ', 'تُروى إشاعة بأن صوتًا يشبه الجرس سُمع داخل بئر.']
    ],
    cave: [
      ['{c} 근처 산자락에서 입구가 막힌 오래된 동굴을 보았다. 바람이 안쪽에서 불어 나온다.', 'Near {c}, you spot an old cave with a sealed entrance. Wind blows out from within.', '{c}の近くの山裾で、入口の塞がれた古い洞窟を見つけた。奥から風が吹き出している。', '在{c}附近的山脚下，你发现一个入口被封的古洞，风从里面吹出。', '在{c}附近的山腳下，你發現一個入口被封的古洞，風從裡面吹出。', 'Cerca de {c} ves una cueva antigua con la entrada tapiada. Del interior sale viento.', 'Perto de {c} você vê uma caverna antiga com a entrada selada. O vento sopra de dentro.', 'In der Nähe von {c} entdeckst du eine alte Höhle mit verschlossenem Eingang. Wind weht von innen heraus.', 'Près de {c}, tu aperçois une vieille grotte à l’entrée scellée. Le vent souffle de l’intérieur.', 'Возле {c} ты замечаешь старую пещеру с заваленным входом. Изнутри дует ветер.', 'Gần {c}, bạn thấy một hang động cổ bị bít cửa. Gió thổi ra từ bên trong.', 'Di dekat {c}, kamu melihat gua tua dengan mulut tertutup. Angin berembus dari dalam.', '{c} yakınında girişi kapalı eski bir mağara görüyorsun. İçeriden rüzgâr esiyor.', 'W pobliżu {c} widzisz starą jaskinię z zamurowanym wejściem. Z wnętrza wieje wiatr.', 'Vicino a {c} scorgi un’antica grotta con l’ingresso sigillato. Dall’interno soffia il vento.', 'Біля {c} ти бачиш стару печеру із замурованим входом. Зсередини віє вітер.', 'ใกล้ {c} คุณพบถ้ำเก่าที่ปากทางถูกปิดตาย ลมพัดออกมาจากข้างใน', 'قرب {c} ترى كهفًا قديمًا مسدود المدخل، والريح تهبّ من داخله.']
    ],
    cave2: [
      ['{c} 뒷산 바위틈에 이름 모를 문양이 새겨져 있다. 누가, 언제 새겼을까.', 'In a rock crevice on the hill behind {c} is carved an unknown pattern. Who carved it, and when?', '{c}の裏山の岩の裂け目に、見知らぬ紋様が刻まれている。誰が、いつ刻んだのだろう。', '{c}后山的石缝里刻着不知名的纹样。是谁、何时刻下的呢?', '{c}後山的石縫裡刻著不知名的紋樣。是誰、何時刻下的呢？', 'En una grieta de la colina tras {c} hay grabado un dibujo desconocido. ¿Quién lo grabó y cuándo?', 'Numa fenda da colina atrás de {c} há um desenho desconhecido gravado. Quem o gravou, e quando?', 'In einer Felsspalte hinter {c} ist ein unbekanntes Muster eingeritzt. Wer hat es wann geschaffen?', 'Dans une fissure de la colline derrière {c} est gravé un motif inconnu. Qui l’a gravé, et quand ?', 'В расщелине холма за {c} высечен неизвестный узор. Кто и когда его высек?', 'Trong khe đá đồi sau {c} có khắc một hoa văn lạ. Ai đã khắc, và từ khi nào?', 'Di celah batu bukit belakang {c} terukir pola tak dikenal. Siapa yang mengukirnya, dan kapan?', '{c} arkasındaki tepede bir kaya çatlağında bilinmeyen bir desen oyulmuş. Kim, ne zaman oymuş?', 'W szczelinie skalnej na wzgórzu za {c} wyryty jest nieznany wzór. Kto go wyrył i kiedy?', 'In una fenditura della collina dietro {c} è inciso un motivo sconosciuto. Chi l’ha inciso, e quando?', 'У розколині пагорба за {c} вирізьблено невідомий візерунок. Хто і коли його виконав?', 'ในซอกหินบนเนินหลัง {c} มีลวดลายไม่รู้จักสลักไว้ ใครสลัก และเมื่อไรกัน', 'في شق صخري على التل خلف {c} نُقش رسم مجهول. من نقشه، ومتى؟']
    ],
    piece: [
      ['낡은 고문서 조각을 손에 넣었다. 알 수 없는 글자와 지도 한 귀퉁이다. ({n}/{max})', 'You obtained a worn scrap of an old document: unknown script and the corner of a map. ({n}/{max})', '古びた古文書の断片を手に入れた。読めない文字と地図の一隅だ。({n}/{max})', '你得到了一片残破的古文书，上面是不明文字和一角地图。({n}/{max})', '你得到了一片殘破的古文書，上面是不明文字和一角地圖。({n}/{max})', 'Conseguiste un fragmento gastado de un documento antiguo: escritura desconocida y la esquina de un mapa. ({n}/{max})', 'Você obteve um fragmento gasto de um documento antigo: escrita desconhecida e o canto de um mapa. ({n}/{max})', 'Du hast ein abgegriffenes Stück eines alten Dokuments erhalten: unbekannte Schrift und eine Kartenecke. ({n}/{max})', 'Tu obtiens un fragment usé d’un vieux document : une écriture inconnue et le coin d’une carte. ({n}/{max})', 'Ты получил потёртый обрывок древнего документа: неизвестные письмена и уголок карты. ({n}/{max})', 'Bạn có được một mảnh cổ thư sờn cũ: chữ lạ và một góc bản đồ. ({n}/{max})', 'Kamu mendapat secarik dokumen kuno yang lusuh: tulisan asing dan sudut sebuah peta. ({n}/{max})', 'Eski bir belgenin yıpranmış bir parçasını edindin: bilinmeyen yazı ve bir harita köşesi. ({n}/{max})', 'Zdobywasz sfatygowany skrawek dawnego dokumentu: nieznane pismo i róg mapy. ({n}/{max})', 'Ottieni un frammento consunto di un antico documento: scrittura ignota e l’angolo di una mappa. ({n}/{max})', 'Ти здобув потертий уривок давнього документа: невідомі письмена і куток карти. ({n}/{max})', 'คุณได้เศษเอกสารโบราณที่เก่าซีด เป็นอักษรที่อ่านไม่ออกและมุมแผนที่ ({n}/{max})', 'حصلت على قصاصة بالية من وثيقة قديمة: كتابة مجهولة وركن خريطة. ({n}/{max})']
    ],
    key: [
      ['고문서 조각들이 맞춰졌다. 한 줄만 읽힌다. 「문은 아래에 있다」 열쇠는 손에 넣었으나 아직 열 곳을 모른다.', 'The scraps fit together. Only one line can be read: "The door lies below." You hold the key, but not yet where to use it.', '古文書の断片が合わさった。一行だけ読める。「門は下にある」鍵は手に入れたが、開ける場所はまだ分からない。', '古文书残片拼合在一起，只能读出一行:“门在下方”。钥匙已到手，却不知该在何处开启。', '古文書殘片拼合在一起，只能讀出一行：「門在下方」。鑰匙已到手，卻不知該在何處開啟。', 'Los fragmentos encajan. Solo se lee una línea: «La puerta está abajo». Tienes la llave, pero aún no sabes dónde usarla.', 'Os fragmentos se encaixam. Só uma linha é legível: "A porta está embaixo." Você tem a chave, mas ainda não sabe onde usá-la.', 'Die Fetzen passen zusammen. Nur eine Zeile ist lesbar: „Die Tür liegt unten.“ Du hältst den Schlüssel, weißt aber noch nicht, wohin damit.', 'Les fragments s’assemblent. Une seule ligne est lisible : « La porte est en bas. » Tu tiens la clé, mais ignores encore où l’utiliser.', 'Обрывки сошлись. Читается лишь одна строка: «Дверь внизу». Ключ у тебя, но где им пользоваться — пока неизвестно.', 'Các mảnh cổ thư đã ghép lại. Chỉ đọc được một dòng: "Cánh cửa ở phía dưới." Bạn đã có chìa khóa nhưng chưa biết mở ở đâu.', 'Potongan dokumen menyatu. Hanya satu baris yang terbaca: "Pintunya ada di bawah." Kuncinya sudah di tangan, tapi tempatnya belum diketahui.', 'Parçalar birleşti. Yalnızca bir satır okunuyor: "Kapı aşağıdadır." Anahtar elinde, ama nerede kullanacağını henüz bilmiyorsun.', 'Skrawki pasują do siebie. Czytelna jest tylko jedna linijka: „Drzwi są poniżej”. Masz klucz, lecz jeszcze nie wiesz, gdzie go użyć.', 'I frammenti combaciano. Si legge una sola riga: «La porta è sotto». Hai la chiave, ma non sai ancora dove usarla.', 'Уривки зійшлися. Читається лише один рядок: «Двері внизу». Ключ у тебе, але де ним скористатися — ще невідомо.', 'เศษเอกสารต่อกันได้แล้ว อ่านออกเพียงบรรทัดเดียวว่า "ประตูอยู่เบื้องล่าง" คุณได้กุญแจแล้ว แต่ยังไม่รู้ว่าจะไขที่ไหน', 'التأمت القصاصات ولا يُقرأ سوى سطر واحد: «الباب في الأسفل». صار المفتاح بيدك، لكنك لا تعرف بعدُ أين تفتحه.']
    ]
  };
  const t = k => { const a = TXT[k]; return (a && a[0] && (a[0][IDX] || a[0][1])) || ''; };
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));

  /* ---- 저장: G.chronicle.under (기존 키 안) ---- */
  function st() {
    if (!G) return null;
    if (!G.chronicle || G.chronicle.v !== 1) G.chronicle = { v: 1, list: [] };
    if (!G.chronicle.under) G.chronicle.under = { pieces: 0, legend: 0, sound: 0, cave: 0, key: false };
    return G.chronicle.under;
  }
  const hasKey = () => { try { const u = st(); return !!(u && u.key); } catch (e) { return false; } };

  function say1(text, big, kind) {
    try { G.news.push((big ? '!' : '') + text); } catch (e) { /* 소식 없음 */ }
    try { if (window.Chron1207 && Chron1207.log) Chron1207.log({ type: 'under', title: '', summary: text }); } catch (e) { /* 실록 없음 */ }
  }
  function tick() {
    try {
      if (!G || !G.p || G.y < START_YEAR) return;
      const u = st(); if (!u || u.key) return;
      if (Math.random() >= CLUE_CHANCE) return;
      const c = G.cities && G.cities[G.p.city]; const cn = c ? c.name : '';
      const r = Math.random();
      if (u.pieces < PIECE_MAX && r < PIECE_SHARE) {
        u.pieces++; say1(fill(t('piece'), { n: u.pieces, max: PIECE_MAX }), true);
      } else {
        const kinds = ['legend', 'sound', 'cave'], k = kinds[Math.floor(Math.random() * 3)];
        u[k]++; const key = k + (u[k] % 2 === 0 ? '2' : '');   // 번갈아 두 가지 글
        say1(fill(t(TXT[key] ? key : k), { c: cn }), false);
      }
      if (u.pieces >= PIECE_MAX && u.legend >= KEY_NEED.legend && u.sound >= KEY_NEED.sound && u.cave >= KEY_NEED.cave) { u.key = true; say1(t('key'), true); }
    } catch (e) { console.error('[underworld1207]', e); }
  }
  if (typeof monthly === 'function') { const _m = monthly; monthly = function () { const r = _m.apply(this, arguments); tick(); return r; }; }
  window.Under1207 = { hasKey, state: st, tick };
})();
