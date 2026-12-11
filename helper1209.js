/* ==== helper1209.js (12/09 설계16, 사용자 지시) — 「도우미」 인물: 큰 반신 초상 + 아래 대사 상자
   · 부르기: 상태판(#sp1209, 설계8c) 바로 옆 작은 「?」 단추 → 지금 상황 조언 1~3개 + 「해 주기」(갈 창이 있을 때만).
   · 도우미는 「방자」(사내 하인, 능청·해학)·「방년이」(계집종, 야무짐) 둘 중 하나. 처음 도우미가 나올 때 그 대사 상자 안에서 고름(새 화면 없음).
     설정 → 도우미 칸에서 켜기/끄기·바꾸기. 설정은 판과 상관없이 localStorage 'hp1209' {on, who}. 자동 등장 기록만 G.hp1209.
   · 스스로 등장: 켜져 있을 때 돈 바닥·만족도 급락·소요·침공 임박·건물 문제 여럿일 때만, 짧게. 게임 석 달·실제 2분 간격, 같은 까닭은 1년 안에 다시 안 함.
   · 근거는 읽기만: 재물·만족도(__CP1130)·인구, Quest1209.active, Workers1209.calc, Policy1209.report, INVASIONS/G.inv, BldStat1209.issues(설계10).
   · 옛 guide1207 「🏮 비서 조언」은 이 도우미로 합침. 초상: img/helper/<id>.webp 없으면 img/pool 임시. 글 18언어. 괄호 설명·행동 시간 표시 없음. */
(function () {
  'use strict';
  if (window.__HP1209) return; window.__HP1209 = true;

  /* ---------- 상수 ---------- */
  const LOW_MONEY = 150;            // 이 아래면 「돈 바닥」
  const MOOD_LOW = 35, MOOD_AUTO = 30, MOOD_DROP = 10;   // 만족도 낮음 · 스스로 등장 · 한 달 급락
  const INV_AHEAD = 6;              // 침공 몇 달 전부터 알림
  const WORK_LOW = 50;              // 일꾼 효율 이 % 아래면 일손 모자람
  const BLD_AUTO = 3;               // 문제 건물 이만큼이면 스스로 등장
  const STA_LOW = 0.3;
  const AUTO_GAP_M = 3, AUTO_GAP_MS = 120000, AUTO_SAME_M = 12, AUTO_CLOSE_MS = 15000, AUTO_BOOT_MS = 20000;
  const WHO = ['bangja', 'bangnyeon'];
  const ERAS = ['early', 'mid', 'famine', 'late', 'end', 'colonial', 'rift', 'allstar'];
  const PIC = { bangja: ['img/helper/bangja.webp', 'img/pool/xg_m_common_01_2.webp'], bangnyeon: ['img/helper/bangnyeon.webp', 'img/pool/xg_f_common_05_2.webp'] };

  /* ---------- 글 18언어 ---------- */
  const K = ["n_bangja","n_bangnyeon","pickQ","intro_bangja","intro_bangnyeon","pick","picked_bangja","picked_bangnyeon","ok_bangja","ok_bangnyeon","btn","doIt","close","sTitle","on","off","money","mood","moodDrop","unrest","inv","invNow","workers","bldIssue","quest","sta","res","g_bangja_early","g_bangja_mid","g_bangja_famine","g_bangja_late","g_bangja_end","g_bangja_colonial","g_bangja_rift","g_bangja_allstar","g_bangnyeon_early","g_bangnyeon_mid","g_bangnyeon_famine","g_bangnyeon_late","g_bangnyeon_end","g_bangnyeon_colonial","g_bangnyeon_rift","g_bangnyeon_allstar","ack_bangja","ack_bangnyeon","call_bangja","call_bangnyeon"];
  const RAW = {
    "ko": ["방자", "방년이", "누가 곁에서 거들어 드릴까요? 하나만 고르세요.", "심부름은 동네 끝까지, 잔소리는 반만! 헤헤, 방자올시다.", "장부든 살림이든 똑 부러지게 챙겨 드릴게요. 방년이예요.", "이 아이로", "헤헤, 잘 고르셨습니다요. 이제부터 쇤네가 졸졸 따라다닙지요.", "좋은 선택이에요. 오늘부터 제가 꼼꼼히 챙길게요.", "별일 없습니다요, 나리. 쇤네는 잠깐 낮잠이나… 아, 농담입지요.", "지금은 다 제자리예요. 이럴 때 다음 일을 미리 준비해 두세요.", "도우미", "해 주기", "닫기", "도우미", "켜기", "끄기", "돈주머니가 바닥을 보입니다. 장터에서 물건을 팔거나 일을 하십시오.", "백성 만족도가 낮습니다. 정책을 손볼 때입니다.", "백성 만족도가 지난달보다 크게 내려갔습니다. 까닭을 살펴보십시오.", "소요가 일고 있습니다. 관아에서 정책을 살피십시오.", "큰 난리의 조짐이 보입니다. 부대를 모아 대비하십시오.", "난리의 불길이 번지고 있습니다. 부대를 살피십시오.", "일손이 모자란 건물이 있습니다. 그 건물부터 살펴보십시오.", "탈이 난 건물이 있습니다. 그 건물부터 살펴보십시오.", "시대 퀘스트부터 해 보시지요.", "체력이 바닥입니다. 좀 쉬셔야 합니다.", "연구 목표가 비어 있습니다. 하나 골라 두시지요.", "나리, 집현전 선비들 글 읽는 소리에 쇤네 귀까지 똑똑해집니다요.", "왜적 소문에 장꾼들이 수군수군합니다요. 쇤네가 귀동냥한 걸 풀어 볼깝쇼?", "배가 고프면 꾀도 안 납지요. 그래도 쇤네 머리는 아직 돕니다요.", "화성 쌓는 데 구경 갔다 왔습지요. 아 참, 고을 일부터 여쭙겠습니다요.", "바다에 큰 쇠배가 떴다는데 쇤네는 무서워서 못 가 봤습지요. 헤헤.", "나리, 목소리 낮추시고요. 쇤네가 들은 게 좀 있습니다요.", "시대가 뒤죽박죽이라 쇤네 짚신도 짝짝이입니다요. 헤헤.", "전하를 모시다니 쇤네 팔자가 폈습니다요! 자, 아뢸 일이옵니다.", "세종 임금님 시절이라 일하기 좋아요. 챙길 것만 짚어 드릴게요.", "난리 소문이 돌 때일수록 살림부터 단단히요. 들어 보세요.", "흉년엔 한 톨도 허투루 못 써요. 딱 필요한 것만 말씀드릴게요.", "장이 커지니 셈도 빨라야죠. 지금 볼 것들이에요.", "바깥이 어수선해도 안살림은 제가 챙겨요. 보세요.", "어려운 때일수록 계획이 있어야 해요. 하나씩 해요.", "시대가 섞여도 할 일 순서는 같아요. 정리해 드릴게요.", "전하, 아뢸 일을 짧게 추렸사옵니다.", "예이, 쇤네가 냉큼 모시겠습니다요!", "네, 바로 열어 드릴게요.", "나리, 나리! 이것 좀 보셔야겠습니다요.", "잠깐만요, 이건 꼭 보셔야 해요."],
    "en": ["Bangja", "Bangnyeoni", "Who should lend you a hand? Pick one.", "Errands to the edge of town, nagging only by half! Heh, Bangja at your service.", "Ledgers or housekeeping, I’ll keep it all sharp. I’m Bangnyeoni.", "This one", "Heh, fine choice, sir. From now on I’ll tag along everywhere.", "Good choice. From today I’ll keep track of everything.", "All quiet, sir. Maybe I’ll take a little nap… just kidding.", "Everything’s in place. Use the calm to prepare your next step.", "Helper", "Do it", "Close", "Helper", "On", "Off", "Your purse is nearly empty. Sell goods at the market or do some work.", "The people are unhappy. Time to adjust your policies.", "Contentment fell sharply since last month. Look into the cause.", "Unrest is stirring. Review your policies at the government office.", "Signs of a great war are on the horizon. Gather troops and prepare.", "The flames of war are spreading. Check on your troops.", "Some buildings are short of hands. Start with that one.", "Some buildings are in trouble. Start with that one.", "Why not start with your era quest?", "Your stamina is spent. You need some rest.", "No research goal is set. Pick one.", "Sir, all the scholars reading at the Hall of Worthies are making even me smarter.", "Traders are whispering about Japanese raiders. Shall I share what I overheard?", "An empty belly makes no clever plans. Luckily my head still works.", "I went to watch them build Hwaseong. Oh right, town matters first, sir.", "They say a huge iron ship is out at sea. I was too scared to look. Heh.", "Keep your voice down, sir. I’ve overheard a thing or two.", "The eras are all jumbled, and so are my straw sandals. Heh.", "Serving Your Majesty! My luck has turned! Now, here is my report.", "King Sejong’s reign is a good time to work. I’ll point out just what matters.", "When war rumors spread, keep the household tight. Listen.", "In a lean year not one grain can be wasted. Only what you need.", "Bigger markets need quicker sums. Here’s what to check now.", "Things outside may be messy, but I’ve got the household. Look.", "Hard times need a plan. One thing at a time.", "Mixed eras, same order of chores. Let me sort it out.", "Your Majesty, I have kept my report short.", "Right away, sir! Leave it to me!", "Sure, I’ll open it right now.", "Sir, sir! You need to see this.", "Wait, you really need to see this."],
    "ja": ["パンジャ", "パンニョニ", "どちらがお手伝いしましょう？ひとり選んでください。", "お使いは村の端まで、小言は半分だけ！へへ、パンジャでございます。", "帳簿もお家のことも、きっちりお世話します。パンニョニです。", "この子に", "へへ、お目が高い。これからはどこへでもお供しやす。", "いい選択です。今日から私がしっかり見ますね。", "何事もございやせん、旦那。ちょいと昼寝でも…冗談でさ。", "今は全部片づいています。この隙に次の準備をしておきましょう。", "お助け役", "任せる", "閉じる", "お助け役", "オン", "オフ", "財布の底が見えております。市場で品を売るか、仕事をなさいませ。", "民の満足度が低いです。政策を見直す時です。", "民の満足度が先月より大きく下がりました。わけを調べてください。", "騒ぎが起きています。役所で政策をお確かめください。", "大きな戦の兆しが見えます。部隊を集めて備えましょう。", "戦の火の手が広がっています。部隊をご確認ください。", "人手の足りない建物があります。まずその建物から。", "問題を抱えた建物があります。まずその建物から。", "まずは時代クエストからいかがでしょう。", "体力が尽きかけています。少し休まねば。", "研究目標が空です。ひとつ選んでおきましょう。", "旦那、集賢殿の先生方の読書の声で、あっしまで賢くなりそうで。", "倭寇の噂で商人がひそひそしてやす。聞きかじった話、いかがで？", "腹が減っちゃ知恵も出ねえ。でもあっしの頭はまだ回りやす。", "華城の普請を見物してきやした。おっと、まずは町のことから。", "海にでっかい鉄の船が来たってんで、怖くて見に行けやせん。へへ。", "旦那、声を落として。ちょいと耳にしたことがありやす。", "時代がごちゃまぜで、あっしの草鞋も左右ばらばらで。へへ。", "殿下にお仕えできるとは、運が開けやした！では申し上げやす。", "世宗様の御代は働きやすいですね。大事なところだけお伝えします。", "戦の噂が立つ時ほど、暮らしをしっかり。聞いてください。", "凶年は一粒も無駄にできません。必要なことだけ言いますね。", "市場が大きくなれば計算も速くないと。今見るべきことです。", "外が騒がしくても、家のことは私が見ます。こちらです。", "苦しい時ほど計画が大事です。ひとつずつ。", "時代が混ざっても、やる順番は同じです。整理しますね。", "殿下、申し上げることを短くまとめました。", "へい、あっしがすぐお連れしやす！", "はい、すぐ開きますね。", "旦那、旦那！こいつは見てもらわねえと。", "待ってください、これは必ず見てほしいです。"],
    "zh-CN": ["邦子", "邦妍", "让谁在身边帮忙？选一个吧。", "跑腿能跑到村子尽头，唠叨只唠一半！嘿嘿，小的邦子。", "账本也好家务也好，我都会利落地打理。我是邦妍。", "就选这个", "嘿嘿，老爷好眼光。以后小的寸步不离。", "选得好。从今天起我来仔细照看。", "没啥事，老爷。小的去打个盹……开玩笑的。", "眼下一切都在正轨。趁这时准备下一步吧。", "帮手", "交给我", "关闭", "帮手", "开", "关", "钱袋快见底了。去集市卖货或者干点活吧。", "百姓满意度很低。该调整政策了。", "百姓满意度比上月大幅下降。查查原因吧。", "正在发生骚动。去官衙看看政策吧。", "大乱的迹象已经出现。集结部队做好准备。", "战火正在蔓延。检查一下部队吧。", "有缺人手的建筑。先看看那一处。", "有出问题的建筑。先看看那一处。", "不如先做时代任务吧。", "体力见底了，得歇一歇。", "研究目标是空的，选一个吧。", "老爷，集贤殿学士的读书声，连小的都听聪明了。", "商贩们在悄悄议论倭寇。小的听来的要不要说说？", "肚子饿了可想不出点子。好在小的脑子还转得动。", "小的去看修华城了。哦对，先说城里的事。", "听说海上来了大铁船，小的吓得没敢去看。嘿嘿。", "老爷，小点声。小的听到了些事。", "时代乱成一锅粥，小的草鞋都穿成了不成对的。嘿嘿。", "能侍奉陛下，小的走运啦！那就禀报了。", "世宗大王在位，好做事。我只说要紧的。", "战乱传言越多，越要把家底守紧。听我说。", "荒年一粒米也不能浪费。只说该做的。", "集市大了，算账也得快。眼下要看的是这些。", "外面再乱，家里有我。您看。", "越难越要有计划。一件一件来。", "时代混在一起，做事的顺序还是一样。我来理一理。", "陛下，要禀报的事已简短整理好了。", "好嘞，小的这就去办！", "好的，马上给您打开。", "老爷，老爷！这个您得看看。", "等一下，这个您一定要看。"],
    "zh-TW": ["邦子", "邦妍", "讓誰在身邊幫忙？選一個吧。", "跑腿能跑到村子盡頭，嘮叨只嘮一半！嘿嘿，小的邦子。", "帳本也好家務也好，我都會俐落地打理。我是邦妍。", "就選這個", "嘿嘿，老爺好眼光。以後小的寸步不離。", "選得好。從今天起我來仔細照看。", "沒啥事，老爺。小的去打個盹……開玩笑的。", "眼下一切都在正軌。趁這時準備下一步吧。", "幫手", "交給我", "關閉", "幫手", "開", "關", "錢袋快見底了。去市集賣貨或做點活吧。", "百姓滿意度很低。該調整政策了。", "百姓滿意度比上月大幅下降。查查原因吧。", "正在發生騷動。去官衙看看政策吧。", "大亂的跡象已經出現。集結部隊做好準備。", "戰火正在蔓延。檢查一下部隊吧。", "有缺人手的建築。先看看那一處。", "有出問題的建築。先看看那一處。", "不如先做時代任務吧。", "體力見底了，得歇一歇。", "研究目標是空的，選一個吧。", "老爺，集賢殿學士的讀書聲，連小的都聽聰明了。", "商販們在悄悄議論倭寇。小的聽來的要不要說說？", "肚子餓了可想不出點子。好在小的腦子還轉得動。", "小的去看修華城了。哦對，先說城裡的事。", "聽說海上來了大鐵船，小的嚇得沒敢去看。嘿嘿。", "老爺，小點聲。小的聽到了些事。", "時代亂成一鍋粥，小的草鞋都穿成了不成對的。嘿嘿。", "能侍奉陛下，小的走運啦！那就稟報了。", "世宗大王在位，好做事。我只說要緊的。", "戰亂傳言越多，越要把家底守緊。聽我說。", "荒年一粒米也不能浪費。只說該做的。", "市集大了，算帳也得快。眼下要看的是這些。", "外面再亂，家裡有我。您看。", "越難越要有計畫。一件一件來。", "時代混在一起，做事的順序還是一樣。我來理一理。", "陛下，要稟報的事已簡短整理好了。", "好嘞，小的這就去辦！", "好的，馬上幫您打開。", "老爺，老爺！這個您得看看。", "等一下，這個您一定要看。"],
    "es": ["Bangja", "Bangnyeoni", "¿Quién le echa una mano? Elija uno.", "¡Recados hasta el fin del pueblo, sermones solo a medias! Je, Bangja a su servicio.", "Cuentas o casa, lo llevo todo al dedillo. Soy Bangnyeoni.", "Este", "Je, buena elección, señor. Desde ahora le sigo a todas partes.", "Buena elección. Desde hoy lo tengo todo controlado.", "Todo tranquilo, señor. Quizá eche una siestecita… es broma.", "Todo está en su sitio. Aproveche para preparar el siguiente paso.", "Ayudante", "Hazlo", "Cerrar", "Ayudante", "Sí", "No", "Su bolsa está casi vacía. Venda en el mercado o trabaje un poco.", "El pueblo está descontento. Hora de ajustar las políticas.", "La satisfacción cayó mucho desde el mes pasado. Busque la causa.", "Hay disturbios. Revise las políticas en la oficina de gobierno.", "Se ven señales de una gran guerra. Reúna tropas y prepárese.", "Las llamas de la guerra se extienden. Revise sus tropas.", "Hay edificios a los que les faltan manos. Empiece por ese.", "Hay edificios con problemas. Empiece por ese.", "¿Y si empieza por la misión de época?", "Está agotado. Necesita descansar.", "No hay objetivo de investigación. Elija uno.", "Señor, con tanto sabio leyendo en el Salón de los Sabios hasta yo me vuelvo listo.", "Los mercaderes cuchichean sobre invasores japoneses. ¿Le cuento lo que oí?", "Con la tripa vacía no salen ideas. Por suerte mi cabeza aún funciona.", "Fui a ver las obras de Hwaseong. Ah, primero los asuntos del pueblo.", "Dicen que hay un barco de hierro enorme en el mar. Me dio miedo ir. Je.", "Baje la voz, señor. He oído un par de cosas.", "Las épocas están revueltas, y mis sandalias de paja también. Je.", "¡Servir a Su Majestad! ¡Qué suerte la mía! Ahí va mi informe.", "El reinado de Sejong es buen momento para trabajar. Le señalo lo importante.", "Con rumores de guerra, la casa bien atada. Escuche.", "En año de hambre no se desperdicia ni un grano. Solo lo necesario.", "Mercados más grandes, cuentas más rápidas. Esto es lo que toca ver.", "Fuera habrá lío, pero la casa la llevo yo. Mire.", "En tiempos duros, un plan. Una cosa cada vez.", "Épocas mezcladas, mismo orden de tareas. Se lo ordeno.", "Majestad, he resumido el informe.", "¡Enseguida, señor! ¡Déjemelo a mí!", "Claro, lo abro ahora mismo.", "¡Señor, señor! Tiene que ver esto.", "Espere, esto tiene que verlo sí o sí."],
    "pt": ["Bangja", "Bangnyeoni", "Quem vai lhe dar uma mão? Escolha um.", "Recados até o fim da vila, sermão só pela metade! He, Bangja ao seu dispor.", "Contas ou casa, cuido de tudo direitinho. Sou a Bangnyeoni.", "Este", "He, boa escolha, senhor. Daqui em diante vou junto para todo lado.", "Boa escolha. A partir de hoje eu cuido de tudo.", "Tudo calmo, senhor. Talvez eu tire um cochilo… brincadeira.", "Está tudo no lugar. Aproveite para preparar o próximo passo.", "Ajudante", "Faça", "Fechar", "Ajudante", "Ligado", "Desligado", "Sua bolsa está quase vazia. Venda no mercado ou trabalhe um pouco.", "O povo está insatisfeito. Hora de ajustar as políticas.", "A satisfação caiu muito desde o mês passado. Veja a causa.", "Há agitação. Reveja as políticas no escritório do governo.", "Há sinais de uma grande guerra. Reúna tropas e prepare-se.", "As chamas da guerra se espalham. Verifique suas tropas.", "Há edifícios com falta de braços. Comece por esse.", "Há edifícios com problemas. Comece por esse.", "Que tal começar pela missão da época?", "Você está exausto. Precisa descansar.", "Não há objetivo de pesquisa. Escolha um.", "Senhor, com tantos sábios lendo no Salão dos Sábios até eu fico esperto.", "Os mercadores cochicham sobre invasores japoneses. Conto o que ouvi?", "De barriga vazia não sai ideia. Ainda bem que minha cabeça funciona.", "Fui ver as obras de Hwaseong. Ah, primeiro os assuntos da vila.", "Dizem que há um navio de ferro enorme no mar. Fiquei com medo de ir. He.", "Fale baixo, senhor. Ouvi umas coisas.", "As épocas estão misturadas, e minhas sandálias de palha também. He.", "Servir Vossa Majestade! Que sorte! Eis o meu relato.", "O reinado de Sejong é bom para trabalhar. Aponto só o que importa.", "Com boatos de guerra, a casa bem firme. Escute.", "Em ano de fome não se perde um grão. Só o necessário.", "Mercados maiores pedem contas rápidas. Eis o que ver agora.", "Lá fora pode estar confuso, mas a casa é comigo. Veja.", "Tempos difíceis pedem plano. Uma coisa de cada vez.", "Épocas misturadas, mesma ordem de tarefas. Eu organizo.", "Majestade, resumi o relato.", "É pra já, senhor! Deixe comigo!", "Claro, já abro para você.", "Senhor, senhor! Precisa ver isto.", "Espere, você precisa mesmo ver isto."],
    "de": ["Bangja", "Bangnyeoni", "Wer soll Ihnen zur Hand gehen? Wählen Sie einen.", "Botengänge bis ans Dorfende, Gemecker nur zur Hälfte! Hehe, Bangja zu Diensten.", "Bücher oder Haushalt, ich halte alles tipptopp. Ich bin Bangnyeoni.", "Diesen", "Hehe, gute Wahl, Herr. Ab jetzt weiche ich nicht von Ihrer Seite.", "Gute Wahl. Ab heute behalte ich alles im Blick.", "Alles ruhig, Herr. Vielleicht ein Nickerchen… nur Spaß.", "Alles an seinem Platz. Nutzen Sie die Ruhe für den nächsten Schritt.", "Helfer", "Erledigen", "Schließen", "Helfer", "An", "Aus", "Ihr Beutel ist fast leer. Verkaufen Sie auf dem Markt oder arbeiten Sie.", "Das Volk ist unzufrieden. Zeit, die Politik anzupassen.", "Die Zufriedenheit ist seit letztem Monat stark gefallen. Prüfen Sie den Grund.", "Es gärt. Prüfen Sie die Politik im Amtshaus.", "Zeichen eines großen Krieges sind zu sehen. Sammeln Sie Truppen.", "Die Flammen des Krieges breiten sich aus. Sehen Sie nach Ihren Truppen.", "Manchen Gebäuden fehlen Hände. Beginnen Sie mit diesem.", "Manche Gebäude haben Probleme. Beginnen Sie mit diesem.", "Wie wäre es mit der Epochen-Quest?", "Ihre Kraft ist erschöpft. Sie brauchen Ruhe.", "Kein Forschungsziel gesetzt. Wählen Sie eins.", "Herr, bei all den lesenden Gelehrten in der Halle der Weisen werde sogar ich klug.", "Die Händler tuscheln über japanische Angreifer. Soll ich erzählen, was ich hörte?", "Mit leerem Magen kommen keine Einfälle. Zum Glück denkt mein Kopf noch.", "Ich habe beim Bau von Hwaseong zugeschaut. Ach ja, erst die Stadt.", "Auf See soll ein riesiges Eisenschiff liegen. Ich traute mich nicht hin. Hehe.", "Leiser, Herr. Ich habe da etwas aufgeschnappt.", "Die Epochen sind durcheinander, meine Strohsandalen auch. Hehe.", "Eurer Majestät dienen! Welch ein Glück! Hier mein Bericht.", "Unter König Sejong lässt sich gut arbeiten. Ich nenne nur das Wichtige.", "Bei Kriegsgerüchten den Haushalt fest im Griff. Hören Sie.", "Im Hungerjahr wird kein Korn verschwendet. Nur das Nötige.", "Größere Märkte brauchen schnelleres Rechnen. Das gilt es jetzt zu prüfen.", "Draußen mag es wirr sein, den Haushalt habe ich. Sehen Sie.", "Harte Zeiten brauchen einen Plan. Eins nach dem anderen.", "Gemischte Epochen, gleiche Reihenfolge der Arbeit. Ich ordne das.", "Majestät, ich habe den Bericht kurz gefasst.", "Sofort, Herr! Überlassen Sie das mir!", "Gern, ich öffne es sofort.", "Herr, Herr! Das müssen Sie sehen.", "Moment, das müssen Sie unbedingt sehen."],
    "fr": ["Bangja", "Bangnyeoni", "Qui doit vous prêter main-forte ? Choisissez-en un.", "Courses jusqu’au bout du village, sermons à moitié seulement ! Hé, Bangja à votre service.", "Registres ou maison, je tiens tout au cordeau. Je suis Bangnyeoni.", "Celui-ci", "Hé, bon choix, monsieur. Désormais je vous suis partout.", "Bon choix. Dès aujourd’hui je veille à tout.", "Rien à signaler, monsieur. Une petite sieste peut-être… je plaisante.", "Tout est en ordre. Profitez du calme pour préparer la suite.", "Assistant", "Faire", "Fermer", "Assistant", "Oui", "Non", "Votre bourse est presque vide. Vendez au marché ou travaillez un peu.", "Le peuple est mécontent. Il est temps d’ajuster vos politiques.", "La satisfaction a beaucoup baissé depuis le mois dernier. Cherchez la cause.", "L’agitation monte. Revoyez vos politiques au bureau du gouvernement.", "Des signes d’une grande guerre apparaissent. Rassemblez vos troupes.", "Les flammes de la guerre se propagent. Vérifiez vos troupes.", "Des bâtiments manquent de bras. Commencez par celui-ci.", "Des bâtiments ont des soucis. Commencez par celui-ci.", "Et si vous commenciez par la quête d’époque ?", "Vous êtes à bout de forces. Il faut vous reposer.", "Aucun objectif de recherche. Choisissez-en un.", "Monsieur, avec tous ces lettrés du Pavillon des Sages, même moi je deviens savant.", "Les marchands chuchotent sur des pillards japonais. Je vous raconte ce que j’ai entendu ?", "Ventre vide, pas d’idées. Heureusement ma tête tourne encore.", "Je suis allé voir le chantier de Hwaseong. Ah oui, la ville d’abord.", "On dit qu’un énorme navire de fer est en mer. J’ai eu trop peur d’y aller. Hé.", "Parlez plus bas, monsieur. J’ai entendu deux ou trois choses.", "Les époques sont mélangées, mes sandales de paille aussi. Hé.", "Servir Votre Majesté ! Quelle chance ! Voici mon rapport.", "Sous le roi Sejong, il fait bon travailler. Je vous indique l’essentiel.", "Quand courent des rumeurs de guerre, tenez bien la maison. Écoutez.", "En année de disette, pas un grain de gaspillé. Seulement le nécessaire.", "Marchés plus grands, calculs plus rapides. Voici ce qu’il faut voir.", "Dehors c’est le désordre, mais la maison, je m’en charge. Regardez.", "Les temps durs demandent un plan. Une chose à la fois.", "Époques mêlées, même ordre des tâches. Je vous range tout ça.", "Majesté, j’ai résumé mon rapport.", "Tout de suite, monsieur ! Je m’en charge !", "Bien sûr, je l’ouvre tout de suite.", "Monsieur, monsieur ! Il faut voir ça.", "Attendez, il faut absolument voir ça."],
    "ru": ["Пангджа", "Пангнёни", "Кто будет вам помогать? Выберите одного.", "Поручения хоть на край деревни, ворчу только вполовину! Хе, Пангджа к услугам.", "Книги или хозяйство — всё будет в порядке. Я Пангнёни.", "Этого", "Хе, хороший выбор, господин. Теперь я всюду за вами.", "Хороший выбор. С сегодняшнего дня я за всем присмотрю.", "Всё тихо, господин. Может, вздремнуть… шучу.", "Всё на своих местах. Самое время подготовить следующий шаг.", "Помощник", "Сделать", "Закрыть", "Помощник", "Вкл", "Выкл", "Кошель почти пуст. Продайте товар на рынке или поработайте.", "Народ недоволен. Пора менять политику.", "Довольство сильно упало с прошлого месяца. Выясните причину.", "Назревают волнения. Проверьте политику в управе.", "Видны признаки большой войны. Собирайте войска.", "Пламя войны разгорается. Проверьте войска.", "Где-то не хватает рук. Начните с этого здания.", "В некоторых зданиях беда. Начните с этого здания.", "Может, начать с задания эпохи?", "Силы на исходе. Вам нужен отдых.", "Цель исследования не выбрана. Выберите.", "Господин, от чтения учёных в Палате мудрецов даже я умнею.", "Торговцы шепчутся о японских налётчиках. Рассказать, что я подслушал?", "На пустой живот хитростей не придумаешь. Хорошо, голова ещё варит.", "Ходил смотреть, как строят Хвасон. Ой, сперва дела города.", "Говорят, в море огромный железный корабль. Я побоялся смотреть. Хе.", "Тише, господин. Кое-что я подслушал.", "Эпохи перемешались, и мои соломенные сандалии тоже. Хе.", "Служить Вашему Величеству! Вот повезло! Докладываю.", "При короле Сечжоне хорошо работается. Скажу только главное.", "Когда ходят слухи о войне, держите хозяйство крепко. Слушайте.", "В голодный год ни зёрнышка впустую. Только нужное.", "Рынки растут — считать надо быстрее. Вот что сейчас важно.", "Снаружи неспокойно, но хозяйство на мне. Смотрите.", "Трудные времена требуют плана. По одному делу.", "Эпохи смешались, а порядок дел тот же. Разложу по полочкам.", "Ваше Величество, я изложу коротко.", "Мигом, господин! Предоставьте это мне!", "Конечно, сейчас открою.", "Господин, господин! Вам надо это видеть.", "Погодите, это обязательно нужно увидеть."],
    "vi": ["Bangja", "Bangnyeoni", "Để ai giúp ngài đây? Chọn một người nhé.", "Việc vặt chạy tới cuối làng, càm ràm chỉ một nửa! Hề hề, Bangja xin hầu.", "Sổ sách hay việc nhà, tôi lo gọn gàng hết. Tôi là Bangnyeoni.", "Chọn người này", "Hề hề, ngài chọn hay lắm. Từ giờ tôi theo ngài khắp nơi.", "Chọn đúng rồi. Từ hôm nay tôi sẽ lo chu đáo.", "Không có gì đâu, quan nhân. Tôi chợp mắt tí… đùa thôi.", "Mọi thứ đâu vào đấy. Tranh thủ chuẩn bị bước tiếp theo nhé.", "Trợ thủ", "Làm giúp", "Đóng", "Trợ thủ", "Bật", "Tắt", "Túi tiền sắp cạn. Hãy bán hàng ở chợ hoặc đi làm.", "Dân chúng không hài lòng. Đến lúc chỉnh chính sách.", "Mức hài lòng giảm mạnh so với tháng trước. Hãy tìm nguyên nhân.", "Đang có xáo động. Xem lại chính sách ở quan nha.", "Đã thấy dấu hiệu đại loạn. Hãy tập hợp quân chuẩn bị.", "Lửa chiến tranh đang lan. Hãy xem lại quân.", "Có công trình thiếu người. Bắt đầu từ chỗ đó.", "Có công trình gặp trục trặc. Bắt đầu từ chỗ đó.", "Hay bắt đầu từ nhiệm vụ thời đại?", "Sức lực đã cạn. Cần nghỉ ngơi.", "Chưa có mục tiêu nghiên cứu. Chọn một cái đi.", "Quan nhân, tiếng đọc sách ở Tập Hiền Điện làm cả tôi cũng sáng dạ ra.", "Lái buôn đang thì thầm chuyện giặc Oa. Tôi kể điều nghe lỏm nhé?", "Bụng đói thì chẳng nghĩ ra mẹo. May mà đầu tôi còn chạy.", "Tôi vừa đi xem xây Hwaseong. À, chuyện thành trước đã.", "Nghe nói ngoài biển có tàu sắt to lắm, tôi sợ không dám ra xem. Hề hề.", "Nhỏ tiếng thôi quan nhân. Tôi có nghe lỏm vài chuyện.", "Thời đại lộn xộn, dép rơm của tôi cũng lệch đôi. Hề hề.", "Được hầu Bệ hạ, tôi gặp vận rồi! Xin tâu đây.", "Thời vua Sejong dễ làm việc. Tôi chỉ nói điều quan trọng.", "Có tin đồn chiến tranh thì càng phải giữ chặt việc nhà. Nghe này.", "Năm mất mùa, một hạt cũng không được phí. Chỉ điều cần thôi.", "Chợ lớn thì tính toán phải nhanh. Đây là việc cần xem.", "Bên ngoài lộn xộn nhưng việc nhà có tôi. Xem này.", "Lúc khó càng cần kế hoạch. Từng việc một.", "Thời đại trộn lẫn nhưng thứ tự việc vẫn vậy. Để tôi sắp xếp.", "Tâu Bệ hạ, nô tỳ đã tóm gọn điều cần tâu.", "Dạ, để tôi lo ngay!", "Vâng, tôi mở ngay đây.", "Quan nhân, quan nhân! Ngài phải xem cái này.", "Khoan đã, cái này nhất định phải xem."],
    "id": ["Bangja", "Bangnyeoni", "Siapa yang akan membantu? Pilih satu.", "Disuruh sampai ujung desa, ngomel cuma setengah! Hehe, Bangja siap.", "Buku atau urusan rumah, semua saya urus rapi. Saya Bangnyeoni.", "Yang ini", "Hehe, pilihan bagus, Tuan. Mulai sekarang saya ikut ke mana-mana.", "Pilihan bagus. Mulai hari ini saya yang mengatur.", "Aman, Tuan. Mungkin saya tidur siang sebentar… bercanda.", "Semua sudah beres. Manfaatkan waktu ini untuk langkah berikutnya.", "Pembantu", "Kerjakan", "Tutup", "Pembantu", "Nyala", "Mati", "Kantong hampir kosong. Jual barang di pasar atau bekerjalah.", "Rakyat tidak puas. Saatnya mengubah kebijakan.", "Kepuasan turun tajam dari bulan lalu. Cari tahu sebabnya.", "Ada keresahan. Periksa kebijakan di kantor pemerintahan.", "Tanda-tanda perang besar tampak. Kumpulkan pasukan.", "Api perang menyebar. Periksa pasukan.", "Ada bangunan yang kekurangan tenaga. Mulai dari yang itu.", "Ada bangunan bermasalah. Mulai dari yang itu.", "Bagaimana kalau mulai dari misi zaman?", "Stamina habis. Anda perlu istirahat.", "Belum ada target riset. Pilih satu.", "Tuan, dengar para cendekia membaca di Balai Cendekia, saya ikut pintar.", "Pedagang berbisik soal penyerbu Jepang. Mau saya ceritakan?", "Perut kosong, akal pun buntu. Untung kepala saya masih jalan.", "Saya habis menonton pembangunan Hwaseong. Oh iya, urusan kota dulu.", "Katanya ada kapal besi raksasa di laut. Saya takut melihatnya. Hehe.", "Pelankan suara, Tuan. Saya dengar sesuatu.", "Zaman campur aduk, sandal jerami saya pun tak sepasang. Hehe.", "Melayani Baginda! Untung besar! Ini laporannya.", "Masa Raja Sejong enak untuk bekerja. Saya tunjukkan yang penting saja.", "Kalau ada kabar perang, urusan rumah harus kuat. Dengar.", "Tahun paceklik, sebutir pun tak boleh terbuang. Yang perlu saja.", "Pasar makin besar, hitungan harus cepat. Ini yang perlu dilihat.", "Di luar boleh kacau, urusan rumah saya pegang. Lihat.", "Masa sulit perlu rencana. Satu per satu.", "Zaman bercampur, urutan kerja tetap sama. Saya rapikan.", "Baginda, laporan sudah saya ringkas.", "Siap, Tuan! Serahkan pada saya!", "Baik, saya buka sekarang.", "Tuan, Tuan! Ini harus dilihat.", "Tunggu, ini harus Anda lihat."],
    "tr": ["Bangja", "Bangnyeoni", "Size kim yardım etsin? Birini seçin.", "Ayak işi köyün ucuna kadar, söylenmek yarı yarıya! Hehe, Bangja emrinizde.", "Defter de ev işi de, hepsini tıkır tıkır hallederim. Ben Bangnyeoni.", "Bu", "Hehe, iyi seçim efendim. Bundan sonra her yere peşinizden gelirim.", "İyi seçim. Bugünden itibaren her şeyi ben takip ederim.", "Her şey sakin efendim. Belki biraz kestiririm… şaka.", "Her şey yerli yerinde. Sakinlikten yararlanıp sonraki adımı hazırlayın.", "Yardımcı", "Yap", "Kapat", "Yardımcı", "Açık", "Kapalı", "Kese neredeyse boş. Pazarda mal satın ya da çalışın.", "Halk hoşnutsuz. Politikaları düzeltme vakti.", "Memnuniyet geçen aydan beri çok düştü. Sebebine bakın.", "Karışıklık var. Hükümet konağında politikalara bakın.", "Büyük bir savaşın belirtileri görünüyor. Birlik toplayın.", "Savaşın alevleri yayılıyor. Birliklerinize bakın.", "Eli eksik yapılar var. Ondan başlayın.", "Sorunlu yapılar var. Ondan başlayın.", "Çağ göreviyle başlamaya ne dersiniz?", "Gücünüz tükendi. Dinlenmelisiniz.", "Araştırma hedefi yok. Bir tane seçin.", "Efendim, Bilgeler Salonu’ndaki okuma seslerinden ben bile akıllandım.", "Tüccarlar Japon akıncıları fısıldaşıyor. Kulak misafiri olduklarımı anlatayım mı?", "Aç karınla akıl çalışmaz. Neyse ki kafam hâlâ işliyor.", "Hwaseong inşaatını seyre gittim. Ha, önce kasaba işleri.", "Denizde koca bir demir gemi varmış, korkup bakmaya gidemedim. Hehe.", "Sesinizi alçaltın efendim. Bir şeyler duydum.", "Çağlar karman çorman, hasır çarıklarım da tek. Hehe.", "Majestelerine hizmet! Talihim açıldı! Arz ediyorum.", "Kral Sejong devrinde çalışmak güzel. Sadece önemlisini söyleyeyim.", "Savaş söylentisi varken evi sıkı tutun. Dinleyin.", "Kıtlık yılında tek tane bile ziyan olmaz. Sadece gerekenler.", "Pazar büyüdükçe hesap da hızlanmalı. Şimdi bakılacaklar bunlar.", "Dışarısı karışık olsa da ev işi bende. Bakın.", "Zor zaman plan ister. Birer birer.", "Çağlar karışsa da iş sırası aynı. Ben düzenlerim.", "Majesteleri, arz edeceklerimi kısa tuttum.", "Hemen efendim! Bana bırakın!", "Tabii, hemen açıyorum.", "Efendim, efendim! Bunu görmelisiniz.", "Durun, bunu mutlaka görmelisiniz."],
    "pl": ["Bangja", "Bangnyeoni", "Kto ma ci pomagać? Wybierz jedno.", "Posyłki choćby na koniec wsi, gderanie tylko w połowie! He, Bangja do usług.", "Księgi czy dom, wszystko trzymam w ryzach. Jestem Bangnyeoni.", "Ten", "He, dobry wybór, panie. Odtąd chodzę za tobą wszędzie.", "Dobry wybór. Od dziś pilnuję wszystkiego.", "Spokojnie, panie. Może się zdrzemnę… żartuję.", "Wszystko na swoim miejscu. Wykorzystaj spokój na następny krok.", "Pomocnik", "Zrób to", "Zamknij", "Pomocnik", "Wł.", "Wył.", "Sakiewka prawie pusta. Sprzedaj towar na targu albo popracuj.", "Lud jest niezadowolony. Czas poprawić politykę.", "Zadowolenie mocno spadło od zeszłego miesiąca. Sprawdź przyczynę.", "Wrze. Sprawdź politykę w urzędzie.", "Widać oznaki wielkiej wojny. Zbierz oddziały.", "Płomienie wojny się szerzą. Sprawdź oddziały.", "Niektórym budynkom brakuje rąk. Zacznij od tego.", "Niektóre budynki mają kłopoty. Zacznij od tego.", "Może zacznij od zadania epoki?", "Siły się skończyły. Musisz odpocząć.", "Brak celu badań. Wybierz jeden.", "Panie, od czytania uczonych w Sali Mędrców nawet ja mądrzeję.", "Kupcy szepczą o japońskich najeźdźcach. Opowiedzieć, co podsłuchałem?", "Na pusty brzuch sprytu brak. Na szczęście głowa jeszcze działa.", "Byłem popatrzeć na budowę Hwaseong. A, najpierw sprawy miasta.", "Mówią, że na morzu stoi wielki żelazny statek. Bałem się iść. He.", "Ciszej, panie. Coś podsłuchałem.", "Epoki się pomieszały, moje słomiane sandały też. He.", "Służyć Waszej Wysokości! Co za szczęście! Oto meldunek.", "Za króla Sejonga dobrze się pracuje. Wskażę tylko to, co ważne.", "Gdy krążą plotki o wojnie, trzymaj dom mocno. Posłuchaj.", "W głodny rok ani ziarnka na marne. Tylko to, co trzeba.", "Większe targi, szybsze rachunki. To trzeba teraz sprawdzić.", "Na zewnątrz zamęt, ale dom mam w ręku. Spójrz.", "Trudne czasy wymagają planu. Po kolei.", "Epoki pomieszane, kolejność prac ta sama. Uporządkuję.", "Wasza Wysokość, meldunek skróciłam.", "Już się robi, panie! Zostaw to mnie!", "Jasne, zaraz otwieram.", "Panie, panie! Musisz to zobaczyć.", "Chwileczkę, to musisz koniecznie zobaczyć."],
    "it": ["Bangja", "Bangnyeoni", "Chi le darà una mano? Ne scelga uno.", "Commissioni fino in fondo al villaggio, prediche solo a metà! Eh, Bangja al suo servizio.", "Registri o casa, tengo tutto in ordine. Sono Bangnyeoni.", "Questo", "Eh, ottima scelta, signore. D’ora in poi la seguo ovunque.", "Bella scelta. Da oggi tengo d’occhio tutto io.", "Tutto tranquillo, signore. Magari un pisolino… scherzo.", "È tutto a posto. Approfitti della calma per preparare il prossimo passo.", "Aiutante", "Fallo", "Chiudi", "Aiutante", "Sì", "No", "La borsa è quasi vuota. Venda al mercato o lavori un po’.", "Il popolo è scontento. È ora di rivedere le politiche.", "La soddisfazione è calata molto dal mese scorso. Cerchi la causa.", "Cresce il malcontento. Riveda le politiche all’ufficio governativo.", "Si vedono segni di una grande guerra. Raduni le truppe.", "Le fiamme della guerra si allargano. Controlli le truppe.", "Ad alcuni edifici mancano braccia. Cominci da quello.", "Alcuni edifici hanno problemi. Cominci da quello.", "Perché non cominciare dalla missione d’epoca?", "È sfinito. Le serve riposo.", "Nessun obiettivo di ricerca. Ne scelga uno.", "Signore, con tutti quei dotti che leggono nella Sala dei Saggi divento sveglio anch’io.", "I mercanti bisbigliano di predoni giapponesi. Le racconto cosa ho sentito?", "A pancia vuota non vengono idee. Per fortuna la testa gira ancora.", "Sono andato a vedere il cantiere di Hwaseong. Ah, prima la città.", "Dicono che in mare c’è un’enorme nave di ferro. Avevo paura di andare. Eh.", "Abbassi la voce, signore. Ho sentito qualcosa.", "Le epoche sono mescolate, e i miei sandali di paglia pure. Eh.", "Servire Vostra Maestà! Che fortuna! Ecco il rapporto.", "Sotto re Sejong si lavora bene. Le indico solo l’essenziale.", "Quando girano voci di guerra, la casa va tenuta salda. Ascolti.", "In un anno di carestia non si spreca un chicco. Solo il necessario.", "Mercati più grandi, conti più rapidi. Ecco cosa guardare ora.", "Fuori sarà caos, ma la casa la gestisco io. Guardi.", "I tempi duri vogliono un piano. Una cosa alla volta.", "Epoche mescolate, stesso ordine dei lavori. Sistemo io.", "Maestà, ho riassunto il rapporto.", "Subito, signore! Ci penso io!", "Certo, lo apro subito.", "Signore, signore! Deve vedere questo.", "Aspetti, questo deve proprio vederlo."],
    "uk": ["Панджа", "Пангньоні", "Хто вам допомагатиме? Оберіть одного.", "Доручення хоч на край села, бурчу лише наполовину! Хе, Панджа до послуг.", "Книги чи господарство — усе буде як слід. Я Пангньоні.", "Цього", "Хе, добрий вибір, пане. Відтепер я всюди за вами.", "Добрий вибір. Віднині я за всім пригляну.", "Усе тихо, пане. Може, подрімати… жартую.", "Усе на місцях. Саме час підготувати наступний крок.", "Помічник", "Зробити", "Закрити", "Помічник", "Увімк.", "Вимк.", "Гаманець майже порожній. Продайте товар на ринку або попрацюйте.", "Народ невдоволений. Час змінити політику.", "Задоволеність сильно впала від минулого місяця. З’ясуйте причину.", "Назрівають заворушення. Перевірте політику в управі.", "Видно ознаки великої війни. Збирайте війська.", "Полум’я війни ширшає. Перевірте війська.", "Деяким будівлям бракує рук. Почніть із цієї.", "У деяких будівлях негаразди. Почніть із цієї.", "Може, почати із завдання епохи?", "Сили вичерпано. Вам потрібен відпочинок.", "Мету дослідження не обрано. Оберіть.", "Пане, від читання вчених у Палаті мудреців навіть я розумнішаю.", "Торговці шепочуться про японських нападників. Розповісти, що я підслухав?", "На порожній шлунок хитрощів не вигадаєш. Добре, голова ще працює.", "Ходив дивитися, як будують Хвасон. Ой, спершу справи міста.", "Кажуть, у морі величезний залізний корабель. Я побоявся дивитися. Хе.", "Тихше, пане. Дещо я підслухав.", "Епохи перемішались, і мої солом’яні сандалі теж. Хе.", "Служити Вашій Величності! Оце пощастило! Доповідаю.", "За короля Седжона добре працюється. Скажу лише головне.", "Коли ходять чутки про війну, тримайте господарство міцно. Слухайте.", "У голодний рік жодної зернини марно. Лише потрібне.", "Ринки ростуть — рахувати треба швидше. Ось що зараз важливо.", "Надворі неспокійно, та господарство на мені. Дивіться.", "Тяжкі часи потребують плану. По одній справі.", "Епохи змішались, а порядок справ той самий. Розкладу все.", "Ваша Величносте, я виклала коротко.", "Миттю, пане! Залиште це мені!", "Звісно, зараз відкрию.", "Пане, пане! Вам треба це побачити.", "Зачекайте, це обов’язково треба побачити."],
    "th": ["บังจา", "บังนยอนี", "จะให้ใครช่วยดีล่ะ เลือกมาคนหนึ่ง", "วิ่งธุระได้สุดหมู่บ้าน บ่นแค่ครึ่งเดียว! เหอะๆ บังจามารับใช้", "บัญชีหรืองานบ้าน ข้าดูแลเรียบร้อยหมด ข้าชื่อบังนยอนี", "คนนี้", "เหอะๆ เลือกได้ดีขอรับ ต่อไปข้าจะตามไปทุกที่", "เลือกได้ดี ตั้งแต่วันนี้ข้าจะดูแลให้ละเอียด", "ไม่มีอะไรขอรับนาย ข้าของีบสักหน่อย… ล้อเล่น", "ทุกอย่างเข้าที่แล้ว ใช้ช่วงนี้เตรียมขั้นต่อไปเถอะ", "ผู้ช่วย", "จัดการให้", "ปิด", "ผู้ช่วย", "เปิด", "ปิด", "ถุงเงินใกล้หมดแล้ว ไปขายของที่ตลาดหรือทำงานเถิด", "ราษฎรไม่พอใจ ถึงเวลาปรับนโยบาย", "ความพอใจลดลงมากจากเดือนก่อน ลองหาสาเหตุดู", "เกิดความวุ่นวาย ไปดูนโยบายที่ที่ว่าการ", "เริ่มเห็นเค้าของสงครามใหญ่ รวบรวมกองทัพเตรียมรับมือ", "ไฟสงครามกำลังลุกลาม ตรวจดูกองทัพเถิด", "มีอาคารที่ขาดคน เริ่มจากแห่งนั้น", "มีอาคารที่มีปัญหา เริ่มจากแห่งนั้น", "ลองเริ่มจากภารกิจยุคดีไหม", "แรงหมดแล้ว ต้องพักบ้าง", "ยังไม่ได้ตั้งเป้าวิจัย เลือกไว้สักอย่าง", "นาย เสียงบัณฑิตอ่านหนังสือที่หอปราชญ์ ทำเอาข้าฉลาดขึ้นด้วย", "พ่อค้ากระซิบเรื่องโจรญี่ปุ่น จะให้ข้าเล่าที่แอบได้ยินไหม", "ท้องหิวก็คิดอะไรไม่ออก โชคดีหัวข้ายังทำงาน", "ข้าไปดูเขาสร้างฮวาซองมา อ้อ เรื่องเมืองก่อน", "ว่ากันว่ามีเรือเหล็กลำใหญ่กลางทะเล ข้ากลัวจนไม่กล้าไปดู เหอะๆ", "เบาเสียงหน่อยนาย ข้าแอบได้ยินอะไรมา", "ยุคสมัยปนกันยุ่ง รองเท้าฟางข้าก็ใส่ผิดข้าง เหอะๆ", "ได้รับใช้ฝ่าบาท ดวงข้าขึ้นแล้ว! ขอกราบทูล", "สมัยพระเจ้าเซจงทำงานสะดวก ข้าจะชี้แค่เรื่องสำคัญ", "ยามมีข่าวลือสงคราม ต้องดูแลบ้านให้แน่น ฟังนะ", "ปีข้าวยากห้ามทิ้งแม้เม็ดเดียว แค่เรื่องที่จำเป็น", "ตลาดใหญ่ขึ้น การคำนวณต้องไว นี่คือสิ่งที่ต้องดู", "ข้างนอกวุ่นวาย แต่งานบ้านข้าดูเอง ดูสิ", "ยามลำบากต้องมีแผน ทีละอย่าง", "ยุคปนกัน แต่ลำดับงานยังเหมือนเดิม ข้าจัดให้", "ฝ่าบาท ข้าสรุปเรื่องที่จะทูลไว้สั้นๆ แล้ว", "ได้เลยขอรับนาย! ข้าจัดการเอง!", "ได้เลย ข้าจะเปิดให้เดี๋ยวนี้", "นาย นาย! ต้องดูนี่หน่อยขอรับ", "เดี๋ยวก่อน อันนี้ต้องดูให้ได้นะ"],
    "ar": ["بانغجا", "بانغنيوني", "من يساعدك؟ اختر واحدًا.", "المشاوير حتى آخر القرية، والتذمّر نصفه فقط! هه، بانغجا في خدمتك.", "الدفاتر أو شؤون البيت، أرتّبها كلها بإتقان. أنا بانغنيوني.", "هذا", "هه، اختيار موفّق يا سيدي. من الآن أتبعك أينما ذهبت.", "اختيار جيد. من اليوم أتابع كل شيء.", "كل شيء هادئ يا سيدي. ربما قيلولة صغيرة… أمزح.", "كل شيء في مكانه. استغلّ الهدوء لتجهيز خطوتك التالية.", "المساعد", "نفّذ", "إغلاق", "المساعد", "تشغيل", "إيقاف", "صُرّتك شبه فارغة. بِع بضاعة في السوق أو اعمل قليلًا.", "الناس غير راضين. حان وقت تعديل السياسات.", "انخفض الرضا كثيرًا منذ الشهر الماضي. ابحث عن السبب.", "هناك اضطراب. راجع السياسات في دار الحكم.", "تلوح علامات حرب كبيرة. اجمع الجنود واستعد.", "نار الحرب تنتشر. تفقّد جنودك.", "بعض المباني ينقصها عمّال. ابدأ بذاك.", "بعض المباني فيها مشكلات. ابدأ بذاك.", "ما رأيك أن تبدأ بمهمة العصر؟", "طاقتك نفدت. تحتاج إلى راحة.", "لا هدف بحثي. اختر واحدًا.", "يا سيدي، من قراءة العلماء في قاعة الحكماء صرت أنا أيضًا ذكيًا.", "التجّار يتهامسون عن غزاة يابانيين. أأحكي لك ما سمعت؟", "البطن الجائع لا يأتي بحيلة. لحسن الحظ رأسي ما زال يعمل.", "ذهبت أتفرّج على بناء هواسونغ. آه، شؤون البلدة أولًا.", "يقولون إن في البحر سفينة حديد ضخمة. خفت أن أذهب. هه.", "اخفض صوتك يا سيدي. سمعت شيئًا.", "العصور اختلطت، وحتى صندلي القشّي غير متطابق. هه.", "خدمة جلالتك! يا لحظّي! إليك التقرير.", "عهد الملك سيجونغ طيب للعمل. سأشير إلى المهم فقط.", "حين تكثر شائعات الحرب، أحكم أمر البيت. اسمع.", "في سنة القحط لا تُهدر حبة. المهم فقط.", "الأسواق تكبر والحساب يجب أن يسرع. هذا ما يجب رؤيته الآن.", "في الخارج فوضى، لكن البيت عليّ. انظر.", "الأوقات الصعبة تحتاج خطة. شيئًا فشيئًا.", "العصور مختلطة لكن ترتيب الأعمال نفسه. سأرتّبها.", "مولاي، اختصرت ما سأعرضه.", "حالًا يا سيدي! اترك الأمر لي!", "حسنًا، سأفتحه الآن.", "سيدي، سيدي! عليك أن ترى هذا.", "انتظر، يجب أن ترى هذا حتمًا."]
  };
  /* ---------- 보조 도우미 셋(늙은 아전·젊은 책사·주모): 각자 자리에서만. 글: [이름 3, 인사 3, 한가함, 좋아요, 좋아함] ---------- */
  const SUB = ['ajeon', 'chaeksa', 'jumo'];   // 12/09 오너 지시: 30% 무작위 끼어들기 없앰 — 보조 도우미는 각자 자리(창)에서만(아래 openSub)
  const SUBPIC = { ajeon: ['img/helper/ajeon.webp', 'img/pool/xg_m_common_01_2.webp'], chaeksa: ['img/helper/chaeksa.webp', 'img/pool/xg_m_common_01_2.webp'], jumo: ['img/helper/jumo.webp', 'img/pool/xg_f_common_05_2.webp'] };
  const SUBT = {"ko": ["늙은 아전", "젊은 책사", "주모", "허허, 이 늙은 아전이 오래 본 눈으로 짚어 드리지요.", "제 계책으로는 지금 이것부터입니다.", "아이고, 국밥 한 그릇 먹는 동안 들은 얘기 좀 해 드릴게요.", "지금은 크게 살필 것이 없습니다.", "좋아요", "좋아해 주셨습니다"], "en": ["Old Clerk", "Young Strategist", "Innkeeper", "Heh, this old clerk will point things out with long-practiced eyes.", "By my reckoning, start with this.", "Oh my, let me share what I heard over a bowl of soup.", "Nothing pressing to look at right now.", "Like", "Liked"], "ja": ["老いた書吏", "若い軍師", "女将", "ほほ、この老書吏が長年の目で申し上げましょう。", "私の策では、まずこれです。", "おやまあ、汁物を食べる間に聞いた話をお伝えしましょう。", "今は特に急ぎで見るものはありません。", "いいね", "いいね済み"], "zh-CN": ["老衙吏", "年轻谋士", "酒家老板娘", "呵呵，老吏凭多年的眼力给您指点。", "依我的计策，先从这件事开始。", "哎呀，喝汤的工夫听来的事，说给您听。", "眼下没有要紧的事需要查看。", "点赞", "已点赞"], "zh-TW": ["老衙吏", "年輕謀士", "酒家老闆娘", "呵呵，老吏憑多年的眼力給您指點。", "依我的計策，先從這件事開始。", "哎呀，喝湯的工夫聽來的事，說給您聽。", "眼下沒有要緊的事需要查看。", "按讚", "已按讚"], "es": ["Viejo escribano", "Joven estratega", "Posadera", "Je, este viejo escribano le señala las cosas con ojo curtido.", "Según mi plan, empiece por esto.", "Ay, le cuento lo que oí mientras tomaba una sopa.", "Ahora no hay nada urgente que revisar.", "Me gusta", "Te gustó"], "pt": ["Velho escrivão", "Jovem estrategista", "Estalajadeira", "He, este velho escrivão aponta com olhos calejados.", "Pelo meu plano, comece por isto.", "Ora, conto o que ouvi enquanto tomava uma sopa.", "Agora não há nada urgente para ver.", "Curtir", "Curtido"], "de": ["Alter Schreiber", "Junger Stratege", "Wirtin", "Hehe, der alte Schreiber zeigt es mit geübtem Blick.", "Nach meinem Plan beginnen Sie hiermit.", "Ach, ich erzähle, was ich bei einer Suppe hörte.", "Gerade gibt es nichts Dringendes zu prüfen.", "Gefällt mir", "Gefällt"], "fr": ["Vieux scribe", "Jeune stratège", "Aubergiste", "Hé, ce vieux scribe vous indique tout d’un œil exercé.", "Selon mon plan, commencez par ceci.", "Oh, je vous raconte ce que j’ai entendu devant une soupe.", "Rien d’urgent à regarder pour l’instant.", "J’aime", "Aimé"], "ru": ["Старый писарь", "Молодой стратег", "Хозяйка постоялого двора", "Хе, старый писарь укажет намётанным глазом.", "По моему замыслу, начните с этого.", "Ох, расскажу, что услышала за миской похлёбки.", "Сейчас ничего срочного нет.", "Нравится", "Понравилось"], "vi": ["Lão thư lại", "Quân sư trẻ", "Bà chủ quán", "Hề hề, lão thư lại này chỉ ra bằng đôi mắt từng trải.", "Theo kế của tôi, hãy bắt đầu từ việc này.", "Ôi, để tôi kể chuyện nghe được lúc ăn bát canh.", "Hiện chưa có gì gấp cần xem.", "Thích", "Đã thích"], "id": ["Juru tulis tua", "Ahli siasat muda", "Pemilik penginapan", "Hehe, juru tulis tua ini menunjuk dengan mata berpengalaman.", "Menurut siasat saya, mulai dari ini.", "Aduh, saya ceritakan yang saya dengar sambil makan sup.", "Sekarang tidak ada yang mendesak.", "Suka", "Disukai"], "tr": ["Yaşlı katip", "Genç stratejist", "Han sahibi kadın", "Hehe, bu yaşlı katip deneyimli gözle gösterir.", "Planıma göre bundan başlayın.", "Ah, bir kase çorba içerken duyduklarımı anlatayım.", "Şu an acil bakılacak bir şey yok.", "Beğen", "Beğenildi"], "pl": ["Stary pisarz", "Młody strateg", "Gospodyni karczmy", "He, stary pisarz wskaże to wprawnym okiem.", "Według mojego planu zacznij od tego.", "Ach, opowiem, co usłyszałam przy misce zupy.", "Teraz nie ma nic pilnego.", "Lubię", "Polubiono"], "it": ["Vecchio scriba", "Giovane stratega", "Locandiera", "Eh, questo vecchio scriba indica con occhio esperto.", "Secondo il mio piano, cominci da questo.", "Ah, le racconto cosa ho sentito davanti a una zuppa.", "Ora non c’è nulla di urgente da vedere.", "Mi piace", "Piaciuto"], "uk": ["Старий писар", "Молодий стратег", "Господиня заїзду", "Хе, старий писар вкаже вправним оком.", "За моїм задумом, почніть із цього.", "Ох, розкажу, що почула за мискою юшки.", "Зараз нічого термінового немає.", "Подобається", "Сподобалось"], "th": ["เสมียนชรา", "ที่ปรึกษาหนุ่ม", "เจ้าของโรงเตี๊ยม", "เหอะๆ เสมียนแก่คนนี้จะชี้ให้ด้วยสายตาช่ำชอง", "ตามแผนของข้า เริ่มจากเรื่องนี้", "โอ้ ข้าจะเล่าที่ได้ยินตอนกินน้ำแกง", "ตอนนี้ไม่มีเรื่องเร่งด่วนให้ดู", "ถูกใจ", "ถูกใจแล้ว"], "ar": ["الكاتب العجوز", "الخبير الشاب", "صاحبة النزل", "هه، هذا الكاتب العجوز يشير إليك بعين خبيرة.", "وفق خطتي، ابدأ بهذا.", "آه، سأحكي ما سمعته أثناء تناول الحساء.", "لا شيء عاجل للنظر فيه الآن.", "إعجاب", "أعجبك"]};
  const SUBK = ['n_ajeon', 'n_chaeksa', 'n_jumo', 'g_ajeon', 'g_chaeksa', 'g_jumo', 'ok', 'like', 'liked'];
  const lang = () => { try { return window.LANG || 'ko'; } catch (e) { return 'ko'; } };
  function T(k, o) {
    const si = SUBK.indexOf(k); if (si >= 0 && K.indexOf(k) < 0) { const a = SUBT[lang()] || SUBT.en; return a[si] != null ? a[si] : SUBT.en[si]; }
    const i = K.indexOf(k); const a = RAW[lang()]; let s = (a && a.length === K.length && a[i] != null) ? a[i] : RAW.en[i];
    if (s == null) s = k;
    if (o) s = s.replace(/\{(\w)\}/g, (m, x) => (o[x] != null ? o[x] : ''));
    return s;
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const $ = (s, r) => (r || document).querySelector(s);
  const hasG = () => { try { return typeof G !== 'undefined' && G && G.p && G.cities; } catch (e) { return false; } };

  /* ---------- 설정 (판과 상관없이) ---------- */
  const LS = 'hp1209';
  function prefs() {
    let p = null; try { p = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { p = null; }
    if (!p || typeof p !== 'object') p = {};
    if (p.on == null) p.on = 1;                               // 처음 기본값: 켜짐
    if (!WHO.includes(p.who)) p.who = null;                   // 아직 안 고름 → 처음 나올 때 대사 상자 안에서 고름
    const lk = {}; SUB.forEach(k => { lk[k] = Math.max(0, Math.min(9999, +((p.lk || {})[k]) || 0)); });
    return { on: p.on ? 1 : 0, who: p.who, lk };
  }
  function savePrefs(p) { try { localStorage.setItem(LS, JSON.stringify({ on: p.on ? 1 : 0, who: p.who || null, lk: p.lk || {} })); } catch (e) { } }

  /* ---------- 상태 읽기 ---------- */
  const city = () => { try { return G.cities[G.p.city] || null; } catch (e) { return null; } };
  function approval(c) { try { if (window.__CP1130 && typeof window.__CP1130.calc === 'function') { const s = window.__CP1130.calc(c); if (s && s.approval != null) return Math.round(s.approval); } } catch (e) { } return null; }
  const mi = () => G.y * 12 + (G.m || 0);
  const bName = id => { try { return (BUILD[id] && BUILD[id].n) || id; } catch (e) { return id; } };
  function hstate() { if (!G.hp1209 || typeof G.hp1209 !== 'object') G.hp1209 = { mood: {}, seen: {}, lastAuto: -99 }; return G.hp1209; }
  /* 건물 문제: 설계10 BldStat1209.issues(city) → [{bld, kind(unrest·sick·hands·raw·store), line}] 급한 순. 없으면 빈 목록 */
  function bldIssues(c) {
    try { const S = window.BldStat1209; if (S && typeof S.issues === 'function') { const r = S.issues(c); if (Array.isArray(r)) return r.filter(x => x && x.bld); } } catch (e) { }
    return [];
  }
  function shortHands(c) {
    const out = []; try {
      if (!window.Workers1209 || typeof Workers1209.calc !== 'function' || !Array.isArray(c.bld)) return out;
      for (const id of c.bld) { const d = Workers1209.calc(c, id); if (d && d.seats > 0 && d.eff < WORK_LOW) out.push([id, d.eff]); }
      out.sort((a, b) => a[1] - b[1]);
    } catch (e) { }
    return out.map(x => x[0]);
  }

  /* ---------- 해 주기: 갈 창이 실제로 있을 때만 함수를 돌려준다(없으면 null → 단추 숨김. 체험판처럼 정책 창이 없는 판) ---------- */
  const fnOk = n => { try { return typeof window[n] === 'function'; } catch (e) { return false; } };
  const has = (c, id) => !!(c && Array.isArray(c.bld) && c.bld.includes(id));
  const bldOk = id => { try { return fnOk('openBuilding') && typeof BUILD !== 'undefined' && !!BUILD[id]; } catch (e) { return false; } };
  const A = {
    market() { const c = city(); if (has(c, 'market') && bldOk('market')) return () => openBuilding('market', true); if (c && fnOk('tradeWin')) return () => tradeWin(c); return null; },
    policy() {
      const c = city(); if (!c || c.owner !== 'player' || !fnOk('bActions')) return null;
      try { const a = (bActions('gwana', c) || []).find(x => x && typeof x.fn === 'function' && /policyWin/.test(String(x.fn))); if (a) return () => a.fn(); } catch (e) { }
      return null;
    },
    corps() { return document.getElementById('btn-corps-top') ? () => document.getElementById('btn-corps-top').click() : null; },
    bld(id) { const c = city(); return (has(c, id) && bldOk(id)) ? () => openBuilding(id, true) : null; },
    rest() { return fnOk('statusWin') ? () => statusWin() : null; },
    research() { return fnOk('researchWin') ? () => researchWin() : null; },
    goCity(id) { try { const t = G.cities[id]; return (t && fnOk('cityWin')) ? () => cityWin(t) : null; } catch (e) { return null; } },
    tavern() { return A.bld('tavern'); },
    recruit() { const c = city(); return (c && fnOk('recruitWin')) ? () => recruitWin(c) : null; },
    issues() { const c = city(); return (c && fnOk('issuesWin')) ? () => issuesWin(c) : null; }
  };
  function questAct(row) {
    try {
      const def = (Object.values(Quest1209.chains()).flat()).find(d => d[0] === row.id); if (!def) return null;
      const [, kind, val] = def;
      switch (kind) {
        case 'visit': return G.p.city === val ? null : A.goCity(val);
        case 'tech': case 'techId': return A.research();
        case 'met': return A.tavern();
        case 'ret': return A.recruit();
        case 'solved': case 'fame': return A.issues();
        case 'battles': return A.corps();
        case 'earn': case 'money': return A.market();
        case 'mind': return A.policy();
      }
    } catch (e) { }
    return null;
  }

  /* ---------- 조언 모으기: [{key, pri, auto, text, fn}] ---------- */
  /* 12/09 오너 요청: 상황 조언 줄(한국어)을 방자=능청스러운 하인 말투, 방년이=재잘거리는 말투로. 줄 id 는 그대로(더빙 파일 이름 id.mp3), 다른 언어는 그대로. 보조 도우미(아전·책사·주모)는 옛 문장 그대로. */
  const ADV_KO = {
    bangja: { money: '나리, 돈주머니가 홀쭉합니다요. 장터에서 물건을 팔거나 일을 하시지요.', mood: '백성들 낯빛이 영 시원찮습니다요. 정책을 좀 손보시지요.', moodDrop: '지난달보다 민심이 푹 꺼졌습니다요. 까닭을 한번 살펴보시지요.', unrest: '고을이 웅성웅성합니다요, 나리. 관아에서 정책을 살피시지요.', inv: '어째 큰 난리가 날 낌새입니다요. 부대를 미리 모아 두시지요.', invNow: '난리의 불길이 번지고 있습니다요! 어서 부대를 살피시지요.', workers: '일손이 모자란 건물이 있습니다요. 그 건물부터 들여다보시지요.', bldIssue: '탈이 난 건물이 있습니다요. 그 건물부터 살펴보시지요.', quest: '시대 퀘스트부터 해 보시지요, 나리.', sta: '체력이 바닥입니다요. 좀 쉬셔야겠습니다요, 나리.', res: '연구 목표가 비어 있습니다요. 하나 골라 두시지요.' },
    bangnyeon: { money: '어머, 돈주머니가 거의 비었어요! 장터에서 물건을 팔거나 일을 해 보세요.', mood: '백성들 기분이 별로예요. 정책을 손볼 때가 됐어요.', moodDrop: '지난달보다 민심이 확 내려갔어요! 까닭을 살펴보세요.', unrest: '고을이 시끌시끌해요. 관아에서 정책을 살펴보세요.', inv: '큰 난리가 날 조짐이에요! 부대를 모아서 대비하세요.', invNow: '난리의 불길이 번지고 있어요! 얼른 부대를 살펴보세요.', workers: '일손이 모자란 건물이 있어요. 그 건물부터 살펴보세요.', bldIssue: '탈이 난 건물이 있어요. 그 건물부터 살펴보세요.', quest: '시대 퀘스트부터 해 봐요, 나리!', sta: '체력이 바닥이에요! 좀 쉬세요, 네?', res: '연구 목표가 비어 있어요. 하나 골라 두세요.' }
  };
  let subCtx = false;
  function TA(id) { try { if (!subCtx && lang() === 'ko') { const d = ADV_KO[prefs().who]; if (d && d[id]) return d[id]; } } catch (e) { } return T(id); }
  function gather() {
    const out = []; if (!hasG()) return out;
    const p = G.p, c = city(), hs = hstate();
    try { if ((+p.money || 0) < LOW_MONEY) out.push({ key: 'money', id: 'money', pri: 90, auto: true, text: TA('money'), fn: A.market() }); } catch (e) { }
    try {
      if (c && c.owner === 'player') {
        const a = approval(c), prev = hs.mood[c.id];
        if (a != null && prev != null && prev - a >= MOOD_DROP) out.push({ key: 'drop:' + c.id, id: 'moodDrop', pri: 86, auto: true, text: TA('moodDrop'), detail: c.name + ' · ' + prev + '% → ' + a + '%', fn: A.policy() });
        else if (a != null && a < MOOD_LOW) out.push({ key: 'mood:' + c.id, id: 'mood', pri: 84, auto: a < MOOD_AUTO, text: TA('mood'), detail: c.name + ' · ' + a + '%', fn: A.policy() });
      }
    } catch (e) { }
    try {
      const rep = window.Policy1209 && Policy1209.report ? Policy1209.report() : [];
      const u = (rep || []).filter(r => r && r.unrest > 0).sort((a, b) => b.unrest - a.unrest)[0];
      if (u) out.push({ key: 'unrest:' + u.id, id: 'unrest', pri: 82, auto: true, text: TA('unrest'), detail: u.name, fn: u.id === p.city ? A.policy() : A.goCity(u.id) });
    } catch (e) { }
    try {
      if (typeof INVASIONS !== 'undefined') for (const iv of INVASIONS) {
        const s0 = iv.start[0] * 12 + iv.start[1], e0 = iv.end[0] * 12 + iv.end[1], now = mi();
        if (now < s0 && s0 - now <= INV_AHEAD && !(G.flags && G.flags[iv.id])) out.push({ key: 'inv:' + iv.id, id: 'inv', pri: 88, auto: true, text: TA('inv'), detail: iv.n, fn: A.corps() });
        else if (G.inv && G.inv[iv.id] && !G.inv[iv.id].done && now <= e0) out.push({ key: 'invNow:' + iv.id, id: 'invNow', pri: 70, auto: false, text: TA('invNow'), detail: iv.n, fn: A.corps() });
      }
    } catch (e) { }
    try {
      if (c) {
        const iss = bldIssues(c), nb = new Set(iss.map(x => x.bld)).size;
        const sh = window.BldStat1209 ? [] : shortHands(c);   // 설계10 표에 일손(hands)도 들어 있으면 따로 안 셈
        if (iss.length) { const f = iss[0]; out.push({ key: 'bld', id: 'bldIssue', pri: 60, auto: nb + sh.length >= BLD_AUTO, text: TA('bldIssue'), detail: bName(f.bld) + (f.line ? ' · ' + f.line : '') + (nb > 1 ? ' · +' + (nb - 1) : ''), fn: A.bld(f.bld) }); }
        if (sh.length) out.push({ key: 'hands', id: 'workers', pri: 55, auto: !iss.length && sh.length >= BLD_AUTO, text: TA('workers'), detail: sh.slice(0, 3).map(bName).join(' · ') + (sh.length > 3 ? ' · +' + (sh.length - 3) : ''), fn: A.bld(sh[0]) });
      }
    } catch (e) { }
    try { if (p.st && p.st.hp && p.sta < p.st.hp * STA_LOW) out.push({ key: 'sta', id: 'sta', pri: 65, auto: false, text: TA('sta'), fn: A.rest() }); } catch (e) { }
    try {
      if (window.DEMO) { if (lang() === 'ko') out.push({ key: 'q:demo', id: 'quest', pri: 40, auto: false, text: '주막 「의뢰 게시판」에서 일감을 받아 보시지요.', fn: () => { try { openBuilding('tavern', true); } catch (e) { } } }); }   // 12/09 체험판 표시(window.DEMO)면 시대 퀘스트 줄 대신 주막 의뢰 게시판 (웹엔 window.DEMO 없어 영향 없음)
      else if (window.Quest1209 && Quest1209.active) { const r = Quest1209.active()[0]; if (r) out.push({ key: 'q:' + r.id, id: 'quest', pri: 40, auto: false, text: TA('quest'), detail: r.t, fn: questAct(r) }); }
    } catch (e) { }
    try { if (typeof researchWin === 'function' && (!G.rt || (p.techs || []).includes(G.rt))) out.push({ key: 'res', id: 'res', pri: 30, auto: false, text: TA('res'), fn: A.research() }); } catch (e) { }
    out.sort((a, b) => b.pri - a.pri);
    return out;
  }

  /* ---------- 더빙: snd/helper1209/<인물>/<언어>/<id>.mp3 — helper_list1209.js(HELPER_AUDIO1209[인물][언어] = [id…])에 있는 것만, 없으면 글만. 크기는 목소리 설정(SND.vol.vo) ---------- */
  const VDIR = 'snd/helper1209/'; let vEl = null, listAsked = false;
  function loadList() { if (window.HELPER_AUDIO1209 || listAsked) return; listAsked = true; try { const sc = document.createElement('script'); sc.src = VDIR + 'helper_list1209.js?v=1209a'; sc.onerror = () => { }; document.head.appendChild(sc); } catch (e) { } }
  function hush() { try { if (vEl) vEl.pause(); } catch (e) { } vEl = null; }
  function say(who, id) {
    try {
      loadList(); const L = (window.HELPER_AUDIO1209 || {})[who], lg = lang(), av = L && L[lg];
      if (!av || !av.includes(id) || typeof AUD === 'undefined' || !AUD || !AUD.on || typeof AUD.play !== 'function') return;
      hush(); const vol = (typeof SND !== 'undefined' && SND.vol && SND.vol.vo != null) ? SND.vol.vo : 1;
      vEl = AUD.play(VDIR + who + '/' + lg + '/' + id + '.mp3', vol) || null;
      try { if (vEl && AUD.duck) AUD.duck(vEl, 200, SND.duckVo); } catch (e) { }
    } catch (e) { }
  }

  /* ---------- 화면 ---------- */
  const SV = p => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC_GO = SV('<path d="M5 12h12"/><path d="M13 7l5 5-5 5"/>');
  const CSS = `
#hp1209-btn{position:absolute;z-index:26;width:36px;height:36px;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;
  background:radial-gradient(circle at 40% 35%,#7b5333,#4a301c);color:#f6e3a4;border:2px solid #c9a24a;box-shadow:0 2px 6px rgba(0,0,0,.5);
  font:700 19px/1 var(--body,system-ui,sans-serif);cursor:pointer;text-shadow:0 1px 0 rgba(0,0,0,.6)}
#hp1209-btn:hover{color:#fff3d0;border-color:#e6c76e}
#hp1209-btn[hidden],#hp1209[hidden]{display:none}
#hp1209-btn.hp-ping{animation:hpPing 1.2s ease-in-out 3}
@keyframes hpPing{50%{box-shadow:0 0 0 6px rgba(230,199,110,.45)}}
#hp1209{position:absolute;inset:0;z-index:45;background:linear-gradient(rgba(20,12,6,0) 35%,rgba(20,12,6,.55));font-family:var(--body,system-ui,sans-serif)}
#hp1209.hp-auto{background:none;pointer-events:none}
#hp1209.hp-subov{position:fixed;z-index:8550}
#hp1209 .hp-stage{position:absolute;left:10px;right:10px;bottom:10px;display:flex;flex-direction:column;align-items:flex-start;pointer-events:auto;max-width:860px}
#hp1209 .hp-pic{position:relative;z-index:1;height:min(44vh,330px);aspect-ratio:384/420;overflow:hidden;margin:0 0 -16px 14px;border:2px solid #c9a24a;border-radius:10px 10px 4px 4px;background:#3a2418;box-shadow:0 6px 18px rgba(0,0,0,.55)}
#hp1209 .hp-pic img{width:100%;display:block}
#hp1209 .hp-box{position:relative;z-index:2;align-self:stretch;padding:22px 14px 10px;border-radius:9px;color:#2b1a0f;
  background:linear-gradient(rgba(243,232,204,.97),rgba(232,216,180,.97));border:2px solid #8a6d2f;box-shadow:0 4px 0 rgba(58,36,20,.6),inset 0 0 0 1px rgba(255,250,235,.6)}
#hp1209 .hp-name{position:absolute;left:14px;top:-15px;padding:4px 14px;border-radius:6px;background:linear-gradient(#5a3826,#3a2418);color:#f6e3a4;border:1px solid #c9a24a;font-size:15px;font-weight:700;letter-spacing:.02em}
#hp1209 .hp-x{position:absolute;right:8px;top:6px;width:30px;height:30px;border-radius:50%;border:1px solid #8a6d2f;background:#efe0bf;color:#5a3417;font-size:16px;line-height:1;cursor:pointer;padding:0}
#hp1209 .hp-greet{margin:0 34px 8px 0;font-size:15.5px;line-height:1.5;font-weight:600}
#hp1209 .hp-list{display:flex;flex-direction:column;gap:6px}
#hp1209 .hp-row{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:6px;background:rgba(255,250,235,.55);border:1px solid rgba(138,109,47,.45)}
#hp1209 .hp-row p{flex:1 1 auto;margin:0;font-size:14.5px;line-height:1.45;cursor:pointer}
#hp1209 .hp-det{display:block;margin-top:2px;font-size:12.5px;font-weight:700;color:#6b3a14}
#hp1209 .hp-do{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:4px 12px;border-radius:6px;cursor:pointer;color:#f6ead0;font-weight:700;font-size:14px;
  background:linear-gradient(#7b5333,#5b3a22);border:1px solid #2a1a0e;box-shadow:inset 0 1px 0 rgba(255,235,190,.22);white-space:nowrap}
#hp1209 .hp-do:hover{color:#f6e3a4}
#hp1209.hp-auto .hp-pic{height:min(26vh,190px)}
#hp1209 .hp-like{position:absolute;right:46px;top:8px;min-height:26px;padding:2px 10px;border-radius:13px;border:1px solid #8a6d2f;background:#efe0bf;color:#5a3417;font-size:12.5px;font-weight:700;cursor:pointer}
#hp1209 .hp-like:disabled{opacity:.6;cursor:default}
#hp1209[dir=rtl] .hp-like{right:auto;left:46px}
#hp1209 .hp-cards{display:flex;gap:10px;flex-wrap:wrap}
#hp1209 .hp-card{flex:1 1 200px;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto 1fr auto;column-gap:10px;align-items:start;text-align:start;padding:8px;border-radius:8px;cursor:pointer;color:#2b1a0f;
  background:rgba(255,250,235,.7);border:1px solid #8a6d2f;font-family:inherit}
#hp1209 .hp-card:hover{border-color:#b5482f;background:#fbf1dc}
#hp1209 .hp-cpic{grid-row:1/4;width:84px;aspect-ratio:384/420;overflow:hidden;border-radius:6px;border:1px solid #c9a24a;background:#3a2418}
#hp1209 .hp-cpic img{width:100%;display:block}
#hp1209 .hp-card b{font-size:16px}
#hp1209 .hp-card small{font-size:13px;line-height:1.4;margin:3px 0 6px}
#hp1209 .hp-card em{justify-self:start;font-style:normal;font-weight:700;font-size:13.5px;color:#f6ead0;padding:5px 12px;border-radius:6px;background:linear-gradient(#7b5333,#5b3a22);border:1px solid #2a1a0e}
#hp1209.hp-auto .hp-stage{max-width:560px}
#hp1209[dir=rtl] .hp-stage{align-items:flex-end}#hp1209[dir=rtl] .hp-pic{margin:0 14px -16px 0}#hp1209[dir=rtl] .hp-name{left:auto;right:14px}#hp1209[dir=rtl] .hp-x{right:auto;left:8px}#hp1209[dir=rtl] .hp-greet{margin:0 0 8px 34px}#hp1209[dir=rtl] .hp-do svg{transform:scaleX(-1)}#hp1209[dir=rtl] .hp-box{padding-top:28px}
@media (max-height:520px){
  #hp1209 .hp-stage{flex-direction:row;align-items:flex-end;left:8px;right:8px;bottom:8px;max-width:none}
  #hp1209 .hp-pic{height:min(72vh,250px);margin:0 -10px 0 0}
  #hp1209 .hp-box{flex:1 1 auto;align-self:flex-end;padding:18px 10px 8px}
  #hp1209 .hp-list{max-height:calc(100vh - 230px);min-height:40px;overflow:auto}
  #hp1209 .hp-greet{font-size:14px;margin-bottom:5px}#hp1209 .hp-row{padding:4px 6px}#hp1209 .hp-row p{font-size:13px}#hp1209 .hp-do{min-height:32px;font-size:13px;padding:3px 9px}
  #hp1209.hp-auto .hp-pic{height:min(50vh,150px)}
  #hp1209[dir=rtl] .hp-stage{flex-direction:row-reverse}#hp1209[dir=rtl] .hp-pic{margin:0 0 0 -10px}
}
@media (max-width:520px){
  #hp1209 .hp-stage{left:6px;right:6px;bottom:6px}
  #hp1209 .hp-pic{height:min(34vh,250px)}
  #hp1209 .hp-greet{font-size:14px}#hp1209 .hp-row{flex-wrap:wrap;gap:6px}#hp1209 .hp-row p{font-size:13.5px;flex-basis:100%}#hp1209 .hp-do{margin-left:auto}
}`;
  let btn = null, ov = null, autoT = 0, cur = null;
  function center() { return document.getElementById('center'); }
  function css() { if (!document.getElementById('hp1209-css')) { const s = document.createElement('style'); s.id = 'hp1209-css'; s.textContent = CSS; document.head.appendChild(s); } }
  function gameVisible() {
    if (!hasG()) return false;
    const g = document.getElementById('game'); if (g && g.hidden) return false;
    const sp = document.getElementById('sp1209'); if (!sp || !sp.getClientRects().length) return false;
    return true;
  }
  function busyScreen() {
    const w = document.getElementById('win'); if (w && !w.hidden) return true;
    if (document.querySelector('#film1123:not([hidden]), #ending:not([hidden]), #battle:not([hidden]), #msg:not([hidden])')) return true;
    try { if (window.UI && UI.busy) return true; } catch (e) { }
    return false;
  }
  /* ? 단추: 상태판 오른쪽 끝 바로 옆, 자리가 모자라면 상태판 바로 아래 왼쪽 */
  function placeBtn() {
    const ct = center(), sp = document.getElementById('sp1209'); if (!ct || !sp || !btn) return;
    const cr = ct.getBoundingClientRect(), sr = sp.getBoundingClientRect();
    let x = sr.right - cr.left + 6, y = sr.top - cr.top + (sr.height - 36) / 2;
    if (sr.right + 6 + 36 + 8 > cr.right) { x = sr.left - cr.left; y = sr.bottom - cr.top + 6; }
    btn.style.left = Math.round(x) + 'px'; btn.style.top = Math.round(y) + 'px';
  }
  function mountBtn() {
    const ct = center(); if (!ct) return;
    if (!btn || !document.contains(btn)) {
      btn = document.createElement('button'); btn.type = 'button'; btn.id = 'hp1209-btn'; btn.textContent = '?';
      btn.addEventListener('click', ev => { ev.stopPropagation(); if (ov && !ov.hidden && !ov.classList.contains('hp-auto')) close(); else open(false); });
      ct.appendChild(btn);
    }
    const w = document.getElementById('win');
    const show = !!prefs().on && gameVisible() && !(w && !w.hidden);   // 창이 열려 있으면 숨김(창을 가리지 않게)
    btn.hidden = !show; if (show) { btn.title = T('btn'); btn.setAttribute('aria-label', T('btn')); placeBtn(); }
  }
  function close() { clearTimeout(autoT); hush(); if (ov) ov.hidden = true; cur = null; }
  function portrait(who) {
    const [a, b] = PIC[who] || SUBPIC[who];
    return `<img src="${a}" alt="" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${b}'}">`;
  }
  function shell(auto, asSub) {
    const ct = asSub ? document.body : center(); if (!ct) return null; css();   // 보조 도우미는 건물 안 영상(#tvn, 맨 위 겹침) 위에도 보여야 해서 body 바로 아래에 둔다
    if (!ov || !document.contains(ov)) {
      ov = document.createElement('div'); ov.id = 'hp1209'; ov.hidden = true; ct.appendChild(ov);
      ov.addEventListener('click', ev => { if (ev.target === ov) close(); });
    } else if (ov.parentNode !== ct) ct.appendChild(ov);
    ov.classList.toggle('hp-auto', !!auto); ov.classList.remove('hp-pick', 'hp-subov');
    ov.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
    return ov;
  }
  /* 처음 한 번: 대사 상자 안에서 둘 중 고르기(시작 화면을 늘리지 않음). 고르면 바로 그 아이가 조언 */
  function pickBox(auto, items) {
    if (!shell(false)) return; ov.classList.add('hp-pick');
    const card = k => `<button type="button" class="hp-card" data-who="${k}"><span class="hp-cpic">${portrait(k)}</span><b>${esc(T('n_' + k))}</b><small>${esc(T('intro_' + k))}</small><em>${esc(T('pick'))}</em></button>`;
    ov.innerHTML = `<div class="hp-stage"><div class="hp-box" role="dialog" aria-label="${esc(T('btn'))}">
      <div class="hp-name">${esc(T('btn'))}</div><button type="button" class="hp-x" aria-label="${esc(T('close'))}" title="${esc(T('close'))}">✕</button>
      <p class="hp-greet">${esc(T('pickQ'))}</p><div class="hp-cards">${WHO.map(card).join('')}</div></div></div>`;
    ov.hidden = false; clearTimeout(autoT);
    ov.querySelector('.hp-x').addEventListener('click', close);
    ov.querySelectorAll('[data-who]').forEach(b => b.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') say(b.dataset.who, 'intro_' + b.dataset.who); }));
    ov.querySelectorAll('[data-who]').forEach(b => b.addEventListener('click', () => {
      const p = prefs(); p.who = b.dataset.who; savePrefs(p);
      open(auto, items, true);
    }));
  }
  /* 가끔 나오는 셋 중 좋아요 많이 받은 쪽이 더 자주(1 + 좋아요 수 가중) */
  let deferT = 0;
  function open(auto, items, firstLine) {
    if (!hasG()) return;
    // 1210 중앙 메시지 하나씩: 스스로 뜰 때 다른 창(#win)이 열려 있으면 닫힌 뒤에 뜬다
    if (auto) { const w = document.getElementById('win'); if (w && !w.hidden) { clearTimeout(deferT); deferT = setTimeout(() => open(auto, items, firstLine), 1500); return; } }
    loadList();
    const pf = prefs(), main = pf.who; if (!main) return pickBox(auto, items);
    if (!shell(auto)) return;
    const sub = false, who = main;   // ? 단추·스스로 등장은 방자·방년이만
    const narrow = window.innerWidth <= 520;
    const list = (items || gather()).slice(0, auto ? 1 : (narrow ? 2 : 3));
    const era = ERAS.includes(G.era) ? G.era : 'mid';
    const gid = sub ? 'g_' + who : firstLine ? 'picked_' + who : auto ? 'call_' + who : 'g_' + who + '_' + era; const greet = T(gid);
    const rows = list.length ? list.map((a, i) => `<div class="hp-row"><p data-v="${i}">${esc(a.text)}${a.detail ? `<small class="hp-det">${esc(a.detail)}</small>` : ''}</p>${a.fn ? `<button type="button" class="hp-do" data-i="${i}">${esc(T('doIt'))}${IC_GO}</button>` : ''}</div>`).join('')
      : `<div class="hp-row"><p data-ok="1">${esc(T(sub ? 'ok' : 'ok_' + who))}</p></div>`;
    ov.innerHTML = `<div class="hp-stage"><div class="hp-pic">${portrait(who)}</div><div class="hp-box" role="dialog" aria-label="${esc(T('n_' + who))}">
      <div class="hp-name">${esc(T('n_' + who))}</div><button type="button" class="hp-x" aria-label="${esc(T('close'))}" title="${esc(T('close'))}">✕</button>
      ${greet ? `<p class="hp-greet">${esc(greet)}</p>` : ''}
      ${sub ? `<button type="button" class="hp-like" data-like="${who}">${esc(T('like'))}</button>` : ''}
      <div class="hp-list">${rows}</div></div></div>`;
    ov.hidden = false;
    ov.querySelector('.hp-x').addEventListener('click', close);
    const lb = ov.querySelector('.hp-like'); if (lb) lb.addEventListener('click', () => { const q = prefs(); q.lk[who]++; savePrefs(q); lb.disabled = true; lb.textContent = T('liked'); });
    ov.querySelectorAll('.hp-do').forEach(b => b.addEventListener('click', () => {
      const a = list[+b.dataset.i]; close(); say(who, 'ack_' + who);
      try { if (typeof closeWin === 'function') { const w = document.getElementById('win'); if (w && !w.hidden) closeWin(); } a.fn(); } catch (e) { console.error('[helper1209]', e); }
    }));
    ov.querySelectorAll('.hp-row p[data-v]').forEach(pp => pp.addEventListener('click', () => say(who, list[+pp.dataset.v].id)));   // 줄을 누르면 그 줄을 읽어 줌
    ov.querySelectorAll('.hp-row p[data-ok]').forEach(pp => pp.addEventListener('click', () => say(who, 'ok_' + who)));
    ov.addEventListener('pointerdown', () => clearTimeout(autoT), { once: true });
    clearTimeout(autoT); if (auto) autoT = setTimeout(close, AUTO_CLOSE_MS);
    say(who, gid);
    fitPic(); const im = ov.querySelector('.hp-pic img'); if (im) im.addEventListener('load', fitPic);
  }
  /* 초상 높이: 마을 칸 안에 다 들어오게(세로 휴대폰에서 상태판을 가리지 않게) */
  function fitPic() {
    try {
      if (!ov || ov.hidden) return;
      const ct = center(), st = ov.querySelector('.hp-stage'), box = ov.querySelector('.hp-box'), pic = ov.querySelector('.hp-pic'); if (!ct || !st || !box || !pic) return;
      const auto = ov.classList.contains('hp-auto'), H = ct.clientHeight;
      const row = getComputedStyle(st).flexDirection.indexOf('row') === 0;
      const max = row ? (auto ? 150 : 250) : (auto ? 190 : 330);
      // 위쪽 한계: 상태판·? 단추 아래부터(가리지 않게)
      const cr = ct.getBoundingClientRect(); let top = 0;
      for (const id of ['sp1209', 'hp1209-btn']) { const e = document.getElementById(id); if (e && !e.hidden && e.getClientRects().length) top = Math.max(top, e.getBoundingClientRect().bottom - cr.top + 6); }
      if (top) top += 18;   // 12/09 상태판 바로 밑 작은 글줄까지 안 가리게 여유
      const room = row ? H - top - 10 : H - top - box.offsetHeight - 10 + 16;
      const h = Math.max(0, Math.min(max, room));
      pic.style.height = h + 'px'; pic.style.display = h < 80 ? 'none' : '';
    } catch (e) { }
  }


  /* ---------- 보조 도우미: 각자 자리에서만(12/09 오너 지시) ----------
     아전 = 관아·정책·관직(정치) 창 · 책사 = 지도·부대 창(·전투 준비) · 주모 = 주막(소문).
     그 창을 열었을 때 그 자리 일에 대한 조언 1~2개만, 짧게. 방자·방년이 상자가 떠 있으면 안 나옴. 도우미가 꺼져 있거나 주 도우미를 아직 안 골랐으면 안 나옴.
     같은 자리는 실제 1분 안에 다시 안 나옴. 할 말이 없으면 조용함. 「해 주기」 없음(조언만). */
  const SUB_OF = { gwana: 'ajeon', policy: 'ajeon', politics: 'ajeon', map: 'chaeksa', corps: 'chaeksa', prep: 'chaeksa', tavern: 'jumo' };
  const SUB_SEE = { ajeon: ['mood', 'moodDrop', 'unrest', 'bldIssue'], chaeksa: ['inv', 'invNow'], jumo: ['inv', 'invNow', 'unrest', 'moodDrop'] };
  const SUB_GAP_MS = 60000, SUB_CLOSE_MS = 14000, subSeen = {}; let subWin = null, subPlace = null;
  const SUBADV = {
    ko: { pol0: '시행 중인 정책이 하나도 없습니다. 조정 정책에서 하나 골라 보시지요.', corps0: '부대가 하나도 없습니다. 고을 사람을 모아 부대부터 꾸리십시오.', map1: '영지가 한 곳뿐입니다. 지도에서 이웃 고을을 살펴보시지요.' },
    en: { pol0: 'No policy is in force. Pick one under Court Policies.', corps0: 'You have no corps yet. Gather townsfolk and form one first.', map1: 'You hold only one domain. Study the neighbouring towns on the map.' }
  };
  const SA = k => ((SUBADV[lang()] || SUBADV.en)[k]) || SUBADV.en[k];
  /* 1210: 편성된 부대를 전부 센다 — 군인·해병대 등 army 칸, 배(해군), 출격 부대(영지 수비군 c.soldiers 는 고을 기본 방어병이라 세지 않음) */
  function hasTroops1210() {
    try {
      const p = G.p; if (!p) return false;
      const a = typeof army === 'function' ? army() : (p.army || {});
      if ((a.raw || 0) > 0) return true; if (typeof UNITS !== 'undefined') { for (const u of UNITS) { if ((a[u.k] || 0) > 0) return true; } }
      if ((p.ships || []).length) return true;
    } catch (e) { }
    return false;
  }

  function subAdvice(place, who) {
    const out = [], ids = SUB_SEE[who] || [];
    try { subCtx = true; for (const a of gather()) if (ids.includes(a.id)) out.push({ text: a.text, detail: a.detail }); } catch (e) { } finally { subCtx = false; }
    try {
      const c = city();
      if ((place === 'gwana' || place === 'policy' || place === 'politics') && c && c.owner === 'player' && !(G.policies || []).length) out.push({ text: SA('pol0') });
      if (place === 'corps' && typeof corpsList === 'function' && !corpsList().length && !hasTroops1210()) out.push({ text: SA('corps0') });
      if (place === 'map' && typeof owned === 'function' && owned().length === 1) out.push({ text: SA('map1') });
    } catch (e) { }
    let sit = []; try { if (window.HPSIT1210) sit = window.HPSIT1210.pick(place, who).slice(0, 1); } catch (e) { }   // 1210 상황 대사(설계2 helpsit1210.js): 조언 아래 한 줄, 총 2줄 안에서 상황 줄이 밀리지 않게
    return out.slice(0, 2 - sit.length).concat(sit);
  }
  function openSub(place, force) {
    try {
      const who = SUB_OF[place]; if (!who || !hasG()) return false;
      const pf = prefs(); if (!pf.on || !pf.who) return false;                       // 도우미 꺼짐 → 보조도 꺼짐
      if (!gameVisible() || (ov && !ov.hidden && !ov.classList.contains('hp-subov'))) return false;   // 방자·방년이 상자가 떠 있으면 안 나옴
      if (!force && Date.now() - (subSeen[place] || 0) < SUB_GAP_MS) return false;
      const list = subAdvice(place, who); if (!list.length) return false;
      subSeen[place] = Date.now();
      if (!shell(true, true)) return false; ov.classList.add('hp-subov');
      const rows = list.map(a => `<div class="hp-row"><p>${esc(a.text)}${a.detail ? `<small class="hp-det">${esc(a.detail)}</small>` : ''}</p></div>`).join('');
      ov.innerHTML = `<div class="hp-stage"><div class="hp-pic">${portrait(who)}</div><div class="hp-box" role="dialog" aria-label="${esc(T('n_' + who))}">
        <div class="hp-name">${esc(T('n_' + who))}</div><button type="button" class="hp-x" aria-label="${esc(T('close'))}" title="${esc(T('close'))}">✕</button>
        <p class="hp-greet">${esc(T('g_' + who))}</p><div class="hp-list">${rows}</div></div></div>`;
      ov.hidden = false; ov.querySelector('.hp-x').addEventListener('click', close);
      const w = document.getElementById('win'); subWin = (w && !w.hidden) ? w.dataset.title : null; subPlace = place;
      clearTimeout(autoT); autoT = setTimeout(close, SUB_CLOSE_MS);
      say(who, 'g_' + who); fitPic(); const im = ov.querySelector('.hp-pic img'); if (im) im.addEventListener('load', fitPic);
      return true;
    } catch (e) { console.error('[helper1209]', e); return false; }
  }
  /* 창·화면을 여는 함수를 한 번만 감싼다 */
  function wrapSub(name, fn) {
    try {
      const f = window[name]; if (typeof f !== 'function' || f.__hp1209s) return;
      const w = function () { const r = f.apply(this, arguments); try { fn.apply(this, arguments); } catch (e) { console.error('[helper1209]', e); } return r; };
      for (const k of Object.keys(f)) { try { w[k] = f[k]; } catch (e) { } }
      w.__hp1209s = true; window[name] = w;
    } catch (e) { }
  }
  /* 창이 열린 뒤에 나옴(건물은 창이 늦게 열릴 수 있어 조금 기다림) */
  function openSubLater(place) {
    let n = 0;
    const go = () => {
      try {
        if (++n > 40) return;
        if (place !== 'map') { const w = document.getElementById('win'); if (!w || w.hidden) { if (n < 8) return setTimeout(go, 500); return; } }   // 창이 안 열렸거나 이미 닫힘
        openSub(place);
      } catch (e) { }
    };
    setTimeout(go, 500);
  }
  const POL_TITLE = /정책|polic|政策|política|politik|politique|полит|chính sách|kebijakan|politika|polityk|politica|політ|นโยบาย|سياس/i;
  function hookSub() {
    wrapSub('openBuilding', id => { if (id === 'gwana') openSubLater('gwana'); else if (id === 'tavern') openSubLater('tavern'); });
    wrapSub('politicsWin', () => openSubLater('politics'));
    wrapSub('corpsWin', () => openSubLater('corps'));
    wrapSub('setMode', m => { if (m === 'map') openSubLater('map'); });
    wrapSub('openWin', title => { if (POL_TITLE.test(String(title || ''))) openSubLater('policy'); });
    wrapSub('vsBattle', () => openSubLater('prep'));
  }

  /* ---------- 스스로 등장 (드물게) ---------- */
  const boot = Date.now(); let lastAutoMs = 0;
  function autoCheck() {
    try {
      if (!prefs().on || !gameVisible() || busyScreen()) return;
      if (ov && !ov.hidden) return;
      if (Date.now() - boot < AUTO_BOOT_MS || Date.now() - lastAutoMs < AUTO_GAP_MS) return;
      const hs = hstate(), now = mi(); if (now - (hs.lastAuto || -99) < AUTO_GAP_M) return;
      const L = gather().filter(a => a.auto && !(hs.seen[a.key] != null && now - hs.seen[a.key] < AUTO_SAME_M));
      if (!L.length) return;
      hs.lastAuto = now; hs.seen[L[0].key] = now; lastAutoMs = Date.now();
      open(true, L);
      if (btn) { btn.classList.remove('hp-ping'); void btn.offsetWidth; btn.classList.add('hp-ping'); }
    } catch (e) { console.error('[helper1209]', e); }
  }
  /* 달이 바뀌면 고을 만족도 기록(다음 달 급락 판정용) — 판정은 기록 전에 먼저 */
  function hookMonthly() {
    if (typeof monthly !== 'function' || monthly.__hp1209) return;
    const _m = monthly;
    const w = function () {
      let before = null; try { if (hasG()) { const c = city(); if (c && c.owner === 'player') before = [c.id, approval(c)]; } } catch (e) { }
      const r = _m.apply(this, arguments);
      try { if (hasG()) { const hs = hstate(); if (before && before[1] != null) hs.mood[before[0]] = before[1]; setTimeout(autoCheck, 600); } } catch (e) { }
      return r;
    };
    for (const k of Object.keys(_m)) { try { w[k] = _m[k]; } catch (e) { } }   // 다른 감싸개 표시(__pol1209 등) 그대로
    w.__hp1209 = true; monthly = w;
  }

  /* ---------- 설정 창에 「도우미」 칸 ---------- */
  function hookSettings() {
    if (typeof settingsWin !== 'function' || settingsWin.__hp1209) return;
    const _sw = settingsWin;
    const w = function () {
      const r = _sw.apply(this, arguments);
      try {
        const body = document.querySelector('#win .win-body'); if (!body || body.querySelector('.hp-set')) return r;
        const box = document.createElement('div'); box.className = 'hp-set';
        const draw = () => {
          const p = prefs();
          const seg = (k, lab, on) => `<button type="button" class="mini-btn${on ? ' on' : ''}" data-hp="${k}" aria-pressed="${on ? 'true' : 'false'}" style="${on ? 'background:#b5482f;color:#fff3d0;border-color:#e6c76e' : ''}">${esc(lab)}</button>`;
          box.innerHTML = `<h4>${esc(T('sTitle'))}</h4><p style="display:flex;flex-wrap:wrap;gap:6px">${seg('on', T('on'), !!p.on)}${seg('off', T('off'), !p.on)}</p>
            <p style="display:flex;flex-wrap:wrap;gap:6px;${p.on ? '' : 'opacity:.5'}">${WHO.map(k => seg(k, T('n_' + k), p.who === k)).join('')}</p>`;
          box.querySelectorAll('[data-hp]').forEach(b => b.addEventListener('click', () => {
            const q = prefs(), k = b.dataset.hp;
            if (k === 'on') q.on = 1; else if (k === 'off') { q.on = 0; close(); } else { q.who = k; close(); }
            savePrefs(q); draw(); mountBtn();
          }));
        };
        draw(); body.appendChild(box);
      } catch (e) { console.error('[helper1209]', e); }
      return r;
    };
    w.__hp1209 = true; settingsWin = w;
  }

  /* ---------- 옛 「🏮 비서 조언」 합치기 ---------- */
  function mergeOld() {
    try { if (window.Guide1207 && Guide1207.adviceWin !== openNow) Guide1207.adviceWin = openNow; } catch (e) { }
    document.querySelectorAll('#gd1207 button').forEach(b => { if ((b.textContent || '').trim() === '🏮') b.remove(); });
  }
  function openNow() { open(false); }

  /* ---------- 걸기 ---------- */
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov && !ov.hidden) { e.stopImmediatePropagation(); e.preventDefault(); close(); } }, true);
  window.addEventListener('resize', () => { try { placeBtn(); fitPic(); } catch (e) { } });
  function subTick() {
    if (!ov || ov.hidden) return;
    if (!ov.classList.contains('hp-subov')) { if (!gameVisible() || busyScreen()) close(); return; }
    const w = document.getElementById('win'), open = !!(w && !w.hidden);
    if (!gameVisible() || !prefs().on) return close();
    if (subWin != null ? (!open || w.dataset.title !== subWin) : (open && subPlace !== 'prep')) close();   // 그 창이 닫히거나 다른 창으로 바뀌면 같이 닫음
    else if (subPlace === 'map' && window.UI && UI.mode !== 'map') close();
  }
  function tick() { try { css(); hookMonthly(); hookSettings(); mergeOld(); mountBtn(); subTick(); hookSub(); } catch (e) { console.error('[helper1209]', e); } }
  if (document.readyState !== 'loading') tick(); else document.addEventListener('DOMContentLoaded', tick);
  setInterval(tick, 1000);
  setInterval(autoCheck, 4000);
  window.Helper1209 = { openSub, subAdvice, open: () => open(false), openAuto: () => open(true, gather().filter(a => a.auto)), close, gather, prefs, savePrefs, K, RAW, T, autoCheck };
})();
