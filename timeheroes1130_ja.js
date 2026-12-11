/* timeheroes1130_ja.js — 1203 감시(th_build.py)가 timeheroes1130.js 에서 만든 외국어판. 원본을 고치면 th_build.py 로 다시 만들 것. */
/* ============================================================================
 * timeheroes_patch.js — 《시간여행 조선전》 역사 인물 대확장 통합 플러그인 v2.0
 * ----------------------------------------------------------------------------
 * [적용 방법]
 * 1. 이 파일을 '시간여행 조선전 데모' 폴더(game_ko.js와 같은 위치)에 복사합니다.
 * 2. index_ko.html 맨 하단(<script src="ui1122.js"> 다음)에 아래 한 줄을 추가합니다:
 *    <script src="timeheroes_patch.js" charset="utf-8"></script>
 *
 * [포함 기능]
 * 1. 기존 HIST_PEOPLE(96명) + 신규 TIME_HEROES(46명) 전원 가신 등용 해금
 * 2. 역사 인물로 직접 플레이 (캐릭터 생성 화면 '역사 인물로 시작하기')
 * 3. 5회차부터(metaGet().runs+1>=5, 테스트 모드 포함) 신규 시나리오(만세군웅/시공의 틈) & 플레이어블 해금
 *    (1130 설계4 수정: 헬 해금→5회차 · 왕 등용 불가 · 가신 thId 연결 · 연구 보너스 0 수정 · 웹판 마법사 대응)
 *    (1201 설계4: 오너 46인 팩 병합 — 여성 위인 5인 · 초상 스킨 선택(HERO_SKINS) · 3D 평상복/전투복 옷 번호 자동 매핑 ·
 *     컷신 더빙(snd/herodub) · 왕 직업 무력/전술 70 상한(특별한 왕 제외) · 도감 근대·여걸 탭)
 * 4. 군사 특화(상업·제조 하향) vs 문치·경제 특화(상업·제조 상향) 46명 스탯 전면 개편
 * 5. 인물 첫 등장 / 각성 / 주인공 시작 시 고유 풀스크린 컷신 연출(showHeroCutscene)
 * 6. 장터·주막 소문 주입 + 도시 진입/분기별 강제 안내·조우 이벤트
 * 7. 인물 열전 도감(수집률·실루엣 힌트·열전·특기·인연 시너지)
 * ============================================================================ */
(function () {
  'use strict';

  /* ---------- 1. 조선 27대 국왕 + 초시대/핵심 인물 14인 + 여성 위인 5인 = 총 46명 데이터 ----------
   * 스탯 원칙:
   * - 군사 특화(str/tac 높음) → biz(25~52), cra(35~55) 하향 (단, 이순신은 거북선 고증으로 cra 78)
   * - 문치·경제·예술 특화(str/tac 낮음) → biz(82~99), cra(84~100) 대폭 상향
   */
  const TIME_HEROES = [
    /* ===== [A] 삼국 · 후삼국 · 고려 초시대 영웅 (8명) ===== */
    {
      id: 'gwanggaeto', n: '広開土大王', realName: '高談徳', hj: '廣開土大王', title: '永楽太王',
      era: '高句麗', reign: '391~412', roleType: 'ancient_hero', kingName: null,
      cities: ['pyeongyang', 'hoeryong'], disguiseJob: '北方の騎馬猟師', trueJob: '高句麗 永楽太王',
      sex: 'm', age: 35, pt: 'hero_gwanggaeto', theme: '#7a1f1f',
      st: { hp: 96, str: 98, int: 84, cha: 98, spe: 86, tac: 99, biz: 42, cra: 45 },
      perk: { id: 'iron_cav', n: '鉄甲騎馬陣', desc: '騎兵戦闘力 +30%、北方行軍速度 +25%' },
      synergy: ['eulji', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: '平壌や会寧の市場で、鴨緑江の向こうを睨む騎馬の巨漢の噂が流れている。',
      rumor: '平壌と会寧のあたりに、馬一頭で女真の騎兵を追い払う巨漢が現れたそうだ。目つきはまるで帝王のようだったぞ。',
      quote: '高句麗の広大な国土がなぜこれほど狭くなったのか！再び遼東を開こうぞ！',
      cutsceneLine: '千年の歳月を貫き、永楽の旗が再び北方の風にはためく。',
      bio: '高句麗第19代国王。十八歳で即位し、百済・契丹・粛慎・後燕を屈服させ、新羅を救って東北アジアの覇者として君臨した。三十九歳で夭折した無念が時空の裂け目を開き、朝鮮の北方に降臨した。',
      chron: [[391, '高句麗第19代国王に即位、年号「永楽」を宣布'], [396, '百済の58城700村を服属'], [400, '新羅救援と倭寇撃退'], [412, '崩御、広開土王碑建立']]
    },
    {
      id: 'eulji', n: '乙支文徳', realName: '乙支文徳', hj: '乙支文德', title: '薩水の智将',
      era: '高句麗', reign: '612年 薩水大捷', roleType: 'ancient_hero', kingName: null,
      cities: ['anju', 'pyeongyang'], disguiseJob: '清川江の渡し守', trueJob: '高句麗 大莫離支',
      sex: 'm', age: 52, pt: 'hero_eulji', theme: '#233b5d',
      st: { hp: 84, str: 84, int: 98, cha: 90, spe: 95, tac: 99, biz: 45, cra: 50 },
      perk: { id: 'salsu', n: '薩水の水攻め', desc: '防衛戦・籠城戦で敵軍被害 +35%、外交話術 +20%' },
      synergy: ['gwanggaeto', 'ganggamchan', 'cheok'], unlockFr: 30,
      hint: '安州・清川江の渡し場に、五言詩を詠む奇妙な老いた渡し守が留まっている。',
      rumor: '安州・清川江の渡し場の老いた渡し守は、川の深さを見ただけで大軍を全滅させる計略を詠むそうですよ。',
      quote: 'そなたの神妙な計略は天を貫いたが、もはや満足を知って退いてはどうか。',
      cutsceneLine: '清川江の波の上に、千年前に隋の大軍を呑み込んだ五言詩が響き渡る。',
      bio: '高句麗・嬰陽王の代の名将にして宰相。612年、隋の113万の大軍の侵攻を誘引戦と薩水大捷で壊滅させた。千年の後、再び清川江の渡し場に座り、外敵の動きをうかがう。',
      chron: [[612, '隋の于仲文の30万別動隊を薩水（清川江）で大破'], [612, '「于仲文に遺る詩」を著す']]
    },
    {
      id: 'gyebaek', n: '階伯', realName: '階伯', hj: '階伯', title: '黄山伐の決死将',
      era: '百済', reign: '?~660', roleType: 'ancient_hero', kingName: null,
      cities: ['gongju', 'hongju'], disguiseJob: '公山城の武芸師範', trueJob: '百済 達率大将軍',
      sex: 'm', age: 38, pt: 'hero_gyebaek', theme: '#6b3e1b',
      st: { hp: 94, str: 96, int: 76, cha: 91, spe: 78, tac: 94, biz: 30, cra: 38 },
      perk: { id: 'hwangsan', n: '五千の決死隊', desc: '劣勢の戦闘で味方攻撃力 +40%、士気低下無効' },
      synergy: ['kimyusin'], unlockFr: 30,
      hint: '公州の武術道場に、毎夜血のついた環刀を磨く寡黙な師範がいる。',
      rumor: '公州の官衙の武術道場に、手合わせのたびに命を懸けたように戦う剣客がいる。深い事情がありそうだったな。',
      quote: '今生では死にに行く戦ではなく、生きて民を守る戦をしよう。',
      cutsceneLine: '黄山伐の赤い夕焼けを背に、百済最後の決死将が再び剣を抜く。',
      bio: '百済・義慈王の代の達率。660年、五千の決死隊で金庾信の五万の新羅軍を黄山伐で四度退け、最後まで抗戦した。亡国の無念を抱き錦江のほとりに舞い降りた不屈の武人である。',
      chron: [[660, '五千の決死隊を率いて黄山伐で四戦四勝の後、壮烈な戦死']]
    },
    {
      id: 'kimyusin', n: '金庾信', realName: '金庾信', hj: '金庾信', title: '興武大王',
      era: '新羅', reign: '595~673', roleType: 'ancient_hero', kingName: null,
      cities: ['gyeongju', 'daegu'], disguiseJob: '慶州の道場の大師範', trueJob: '新羅 太大角干',
      sex: 'm', age: 46, pt: 'hero_kimyusin', theme: '#1f5a4a',
      st: { hp: 94, str: 95, int: 88, cha: 96, spe: 88, tac: 97, biz: 44, cra: 48 },
      perk: { id: 'hwarang', n: '竜華香徒', desc: '部隊の訓練度が毎月自動 +5、外交同盟成功率 +20%' },
      synergy: ['gyebaek'], unlockFr: 30,
      hint: '慶州の書院と道場で花郎の規律を教える威厳ある老将がいる。',
      rumor: '慶州に、断石山の岩をも割るような剣術を使う老将が現れた。若い武士たちが雲のように集まっているそうだ。',
      quote: '大業を成すには、まず己の欲を斬らねばならぬ。軍律こそ国の背骨である。',
      cutsceneLine: '断石山の剣の響きとともに、三韓を一つにまとめた新羅の大将軍が歩み出る。',
      bio: '新羅の花郎・竜華香徒を率い、黄山伐・買肖城・伎伐浦の戦いを勝利に導いて三国統一を成し遂げた名将。死後、興武大王に追尊され、揺らぐ朝鮮の綱紀を正そうとする。',
      chron: [[609, '15歳で花郎となり竜華香徒を組織'], [660, '黄山伐の戦いに勝利'], [668, '高句麗平定と三国統一を主導'], [673, '死去、興武大王に追尊']]
    },
    {
      id: 'gungye', n: '弓裔', realName: '弓裔', hj: '弓裔', title: '弥勒仏・泰封国主',
      era: '泰封', reign: '901~918', roleType: 'ancient_hero', kingName: null,
      cities: ['chuncheon', 'gaeseong'], disguiseJob: '隻眼の山僧（道士）', trueJob: '泰封国主 弥勒仏',
      sex: 'm', age: 44, pt: 'hero_gungye', theme: '#5b2a6e',
      st: { hp: 82, str: 84, int: 92, cha: 94, spe: 97, tac: 88, biz: 54, cra: 48 },
      perk: { id: 'gwansim', n: '観心法', desc: '諜報・情報収集 +40%、詐欺・反乱の陰謀を早期発見' },
      synergy: ['gongmin'], unlockFr: 30,
      hint: '春川や開城の酒幕に、金の眼帯をつけて人の本心を見抜く僧がいる。',
      rumor: '春川の市場に隻眼の坊さんがいて、ひと睨みされると汚職役人が自ら罪を白状するそうだ。奇妙なことよ。',
      quote: '今、咳払いをしたのは誰だ！…しかしそなたの目には偽りがないな。',
      cutsceneLine: '金の眼帯の向こうで、天下の偽りを見抜く弥勒の眼光がきらめく。',
      bio: '新羅王室に捨てられた庶子から後高句麗（泰封）を建てた風雲児。卓越した弁舌と改革政治で乱世を開いたが、晩年の狂気で王建に追われた。時空を越えた今、救世主となるか暴君となるかは主君次第だ。',
      chron: [[901, '後高句麗を建国'], [904, '国号を摩震とし、鉄原に遷都'], [911, '国号を泰封に改める'], [918, '王建の政変で追放され死去']]
    },
    {
      id: 'ganggamchan', n: '姜邯贊', realName: '姜邯贊', hj: '姜邯贊', title: '文曲星の化身',
      era: '高麗', reign: '948~1031', roleType: 'ancient_hero', kingName: null,
      cities: ['hanyang', 'uiju'], disguiseJob: '落星垈の人相見・老訓長', trueJob: '高麗 上元帥',
      sex: 'm', age: 68, pt: 'hero_ganggamchan', theme: '#2b4f73',
      st: { hp: 76, str: 64, int: 99, cha: 93, spe: 94, tac: 98, biz: 68, cra: 66 },
      perk: { id: 'gwiju', n: '亀州の嵐', desc: '研究力 +25%、雨天・籠城戦で味方被害 -25%' },
      synergy: ['gwanggaeto', 'eulji', 'cheok'], unlockFr: 30,
      hint: '漢陽や義州の書院に、体は小さいが夜空と兵法に通じた老訓長がいる。',
      rumor: '漢陽の書院の小さな老訓長が、風向きを見ただけで三日後の大雨を当てたそうだ。ただの学者ではない。',
      quote: '将たる者は剣よりも先に、天の風と地の水脈を読まねばならぬ。',
      cutsceneLine: '夜空から文曲星が落ち、契丹十万の大軍を破った老宰相が微笑む。',
      bio: '文曲星の化身と呼ばれた高麗の名宰相にして名将。七十を越えて上元帥として出陣し、1019年の亀州大捷で契丹・蕭排押の十万の大軍を壊滅させた。',
      chron: [[983, '文科に首席で及第'], [1018, '西北面行営都統使に任命'], [1019, '興化鎮の水攻めと亀州大捷で大勝'], [1031, '享年84歳で死去']]
    },
    {
      id: 'cheok', n: '拓俊京', realName: '拓俊京', hj: '拓俊京', title: '高麗の剣聖',
      era: '高麗', reign: '?~1144', roleType: 'ancient_hero', kingName: null,
      cities: ['hamheung', 'gyeongseong'], disguiseJob: '咸興の虎狩り猟師', trueJob: '高麗 東北面の武臣',
      sex: 'm', age: 40, pt: 'hero_cheok', theme: '#4a1c1c',
      st: { hp: 100, str: 100, int: 58, cha: 70, spe: 55, tac: 88, biz: 25, cra: 35 },
      perk: { id: 'swordmaster', n: '単身の鬨の声', desc: '一騎討ち勝率 +40%、攻城戦の城壁突破速度2倍' },
      synergy: ['gwanggaeto', 'eulji', 'ganggamchan'], unlockFr: 30,
      hint: '咸興と鏡城の狩り場に、素手で女真の騎兵を斬る怪力の猟師がいる。',
      rumor: '咸興の狩り場には、虎はおろか女真の略奪者まで単身で斬り捨てる狂った剣客が住んでいるそうだ。',
      quote: '権力の甘い汁などいらぬ。俺が斬るべき敵の城門だけ指してくれ！',
      cutsceneLine: '城壁に跳び上がったただ一振りの剣が、敵陣のど真ん中を断ち割る。',
      bio: '高麗中期、尹瓘とともに東北九城の開拓に臨み、英州・吉州の戦いのたびに単身で敵陣に飛び込み城門を開いた伝説の剣聖。政治的激変の末に流刑となった無念を抱き、純粋な武人に戻ってきた。',
      chron: [[1107, '尹瓘の別武班の副将として女真征伐に参戦'], [1108, '英州・吉州城を単身突破する戦功'], [1126, '李資謙の乱を鎮圧した後に失脚']]
    },
    {
      id: 'gongmin', n: '恭愍王', realName: '王顓', hj: '恭愍王', title: '反元の改革君主・天才画家',
      era: '高麗', reign: '1351~1374', roleType: 'ancient_hero', kingName: null,
      cities: ['gaeseong'], disguiseJob: '開城に隠棲する画員', trueJob: '高麗第31代国王',
      sex: 'm', age: 36, pt: 'hero_gongmin', theme: '#2d6a6a',
      st: { hp: 72, str: 56, int: 92, cha: 92, spe: 88, tac: 68, biz: 86, cra: 99 },
      perk: { id: 'cheonsan', n: '天山大猟図', desc: '文化・芸術研究 +35%、外国の要求拒否ペナルティ半減' },
      synergy: ['gungye'], unlockFr: 30,
      hint: '開城の満月台跡で、王妃の肖像を描きながら涙する高貴な画家がいる。',
      rumor: '開城の市場に、一本の筆で山河を生きているように描く貴公子がいる。並の画員ではないぞ。',
      quote: '元の鎖を断ち切り北方を取り戻したのに…今度こそ自主改革を最後までやり遂げよう。',
      cutsceneLine: '高麗青磁色の霧の間から、筆と自主独立の気概を携えた改革君主が現れる。',
      bio: '高麗第31代国王。親元勢力を粛清し双城総管府を武力で奪還、優れた書画家でもあった。魯国公主の死後に挫折した改革を、朝鮮の開城で再び夢見る。',
      chron: [[1351, '高麗第31代国王に即位'], [1356, '奇轍を粛清し双城総管府を奪還'], [1366, '田民弁整都監を設置'], [1374, '弑逆される']]
    },

    /* ===== [B] 조선 핵심 세자 2인 + 명장 4인 (6명) ===== */
    {
      id: 'sado', n: '思悼世子', realName: '李愃', hj: '思悼世子', title: '悲運の武人世子',
      era: '朝鮮', reign: '1735~1762', roleType: 'prince', kingName: null,
      cities: ['hanyang', 'suwon'], disguiseJob: '仮面をつけた武芸教官', trueJob: '朝鮮 荘献世子',
      sex: 'm', age: 27, pt: 'hero_sado', theme: '#3b2442',
      st: { hp: 92, str: 94, int: 80, cha: 87, spe: 74, tac: 90, biz: 32, cra: 48 },
      perk: { id: 'muye18', n: '武芸十八技', desc: '近接部隊攻撃力 +25%、武芸訓練効率2倍' },
      synergy: ['yeongjo', 'jeongjo'], unlockFr: 30,
      hint: '漢陽や水原の武術道場に、毎夜木剣を振るう仮面の武人が現れる。',
      rumor: '水原の道場に、毎夜仮面をつけて朝鮮十八技の武芸を披露する男がいる。悲しい目をしていたな。',
      quote: '米櫃の闇はもう終わった！我が剣と気概で、息子・山が夢見た世を守ろう。',
      cutsceneLine: '壊れた木の米櫃の向こうで、抑えつけられていた武人世子の剣気が夜空を裂く。',
      bio: '英祖の息子にして正祖の父。優れた武芸と芸術的感覚を持っていたが、党争と父王との確執の中、壬午士禍で米櫃の中で生涯を終えた。時空を越え武人の気概を取り戻した。',
      chron: [[1735, '誕生'], [1749, '代理聴政を開始'], [1762, '壬午士禍により享年28歳で死去']]
    },
    {
      id: 'sohyeon', n: '昭顕世子', realName: '李汪', hj: '昭顯世子', title: '悲運の改革世子',
      era: '朝鮮', reign: '1612~1645', roleType: 'prince', kingName: null,
      cities: ['uiju', 'hanyang'], disguiseJob: '西学の訳官・北京の商人', trueJob: '朝鮮 昭顕世子',
      sex: 'm', age: 33, pt: 'hero_sohyeon', theme: '#1e4d6b',
      st: { hp: 76, str: 58, int: 96, cha: 94, spe: 95, tac: 68, biz: 99, cra: 94 },
      perk: { id: 'seohak', n: 'アダム・シャールの天球儀', desc: '海外交易利益 +35%、西洋・近代技術の研究期間 -30%' },
      synergy: ['sejong', 'jeongjo'], unlockFr: 30,
      hint: '義州と漢陽の市場に、西洋の天文書と世界地図を持ち歩く若い訳官がいる。',
      rumor: '義州の市場に、北京で西洋の神父から天文学を学んできたという訳官がいる。商才も天才級だ。',
      quote: '蛮夷と罵るだけの時ではない。西洋の科学で朝鮮を百年先へ進めねばならぬ！',
      cutsceneLine: '真鍮の天球儀が回り、閉ざされていた朝鮮改革の扉が再び開く。',
      bio: '仁祖の長男。丙子胡乱の後、清の瀋陽で人質だった頃に大農場を経営して朝鮮の捕虜を救い、アダム・シャール神父から西洋科学を学んだ。帰国直後の謎の死の無念を抱き、時間旅行者と手を組む。',
      chron: [[1612, '誕生'], [1637, '丙子胡乱の後、瀋陽での人質生活が始まる'], [1644, '北京でアダム・シャールと交流'], [1645, '帰国からわずか二か月で急死']]
    },
    {
      id: 'yisunsin', n: '李舜臣', realName: '李舜臣', hj: '李舜臣', title: '忠武公・海の軍神',
      era: '朝鮮', reign: '1545~1598', roleType: 'general', kingName: null, replacesHist: '李舜臣',
      cities: ['suncheon', 'naju'], disguiseJob: '全羅左水使・造船所の棟梁', trueJob: '三道水軍統制使',
      sex: 'm', age: 47, pt: 'hero_yisunsin', theme: '#17375e',
      st: { hp: 92, str: 90, int: 94, cha: 99, spe: 86, tac: 100, biz: 48, cra: 78 },
      perk: { id: 'hagikjin', n: '鶴翼陣・亀甲船', desc: '海戦戦闘力 +50%、軍艦建造費 -30%、兵糧消費 -40%' },
      synergy: ['nami', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: '順天の渡し場と官衙で、亀甲船の図面を点検する剛直な武将がいる。',
      rumor: '順天の港に、鉄甲をまとった奇妙な軍艦を造る将がいる。民は天のように慕っているそうだ。',
      quote: '臣にはまだ十二隻の船がございます。死なんとすれば生き、生きんとすれば死ぬでしょう。',
      cutsceneLine: '南海の荒波を裂き、鶴の翼のように広がった艦隊の上に太鼓の音が響く。',
      bio: '壬辰倭乱で二十三戦二十三勝の不敗神話を打ち立てた聖雄。玉浦・閑山島・鳴梁・露梁で倭の水軍を撃滅して国を守り、亀甲船の建造と屯田経営で自立した国防を成し遂げた。',
      chron: [[1545, '漢陽で誕生'], [1591, '全羅左水使に赴任'], [1592, '玉浦・閑山島大捷'], [1597, '鳴梁海戦で13隻により大勝'], [1598, '露梁海戦で戦死']]
    },
    {
      id: 'nami', n: '南怡', realName: '南怡', hj: '南怡', title: '白頭山の青年名将',
      era: '朝鮮', reign: '1441~1468', roleType: 'general', kingName: null,
      cities: ['gyeongseong', 'hoeryong'], disguiseJob: '北方の青年将校', trueJob: '朝鮮 兵曹判書',
      sex: 'm', age: 26, pt: 'hero_nami', theme: '#612929',
      st: { hp: 91, str: 95, int: 80, cha: 89, spe: 82, tac: 93, biz: 34, cra: 38 },
      perk: { id: 'bukjeong', n: '北征歌の気概', desc: '北方・満州の戦闘攻撃力 +30%、反乱討伐報酬1.5倍' },
      synergy: ['yisunsin', 'kimdeokryeong', 'imkyeongeop'], unlockFr: 30,
      hint: '鏡城と会寧の酒幕で、白頭山の詩を詠む気概あふれる青年武士がいる。',
      rumor: '会寧の酒幕に、二十六歳にして女真数十人を一気に斬り、詩を詠む若い将が現れた。',
      quote: '白頭山の石は剣を研いで尽くし、豆満江の水は馬に飲ませて尽くさん！',
      cutsceneLine: '北風の中、白頭山の精気を宿した青年将の長剣がきらめく。',
      bio: '十七歳で武科首席、二十六歳で兵曹判書に上り、李施愛の乱と建州女真を平定した天才武将。柳子光の誣告により二十八歳で夭折した無念を晴らし、再び北方へ向かう。',
      chron: [[1441, '誕生'], [1457, '17歳で武科に首席及第'], [1467, '李施愛の乱と建州女真を討伐'], [1468, '謀反の誣告により28歳で処刑']]
    },
    {
      id: 'kimdeokryeong', n: '金徳齢', realName: '金徳齢', hj: '金德齡', title: '忠壮公・無等山の裨将',
      era: '朝鮮', reign: '1567~1596', roleType: 'general', kingName: null,
      cities: ['gwangju', 'jeonju'], disguiseJob: '無等山の虎狩り猟師', trueJob: '湖南の忠勇将・義兵将',
      sex: 'm', age: 28, pt: 'hero_kimdeokryeong', theme: '#3d5a2b',
      st: { hp: 97, str: 98, int: 74, cha: 92, spe: 76, tac: 90, biz: 28, cra: 42 },
      perk: { id: 'mudeung', n: '石底村の裨将', desc: '義兵募集費 -40%・募集数 +50%、山岳戦闘力 +35%' },
      synergy: ['yisunsin', 'nami', 'imkyeongeop'], unlockFr: 30,
      hint: '光州の狩り場に、素手で山の虎を捕らえる怪力の青年が住んでいる。',
      rumor: '光州の無等山に、百斤の鉄槌を杖のように振るう虎狩り猟師がいる。倭軍も名を聞いただけで震えるそうだ。',
      quote: '朝廷が私を疑っても、民が呼べば駆けつけるのみ！湖南の義兵よ、我に続け！',
      cutsceneLine: '無等山の谷を揺るがす咆哮とともに、翼ある義兵将が舞い降りる。',
      bio: '光州・無等山出身の伝説的な義兵将。神出鬼没の武芸で倭軍の肝を冷やしたが、李夢鶴の乱に連座した濡れ衣で二十九歳で獄死した。',
      chron: [[1567, '光州で誕生'], [1593, '義兵を挙げ、宣祖から忠勇将の称号を授かる'], [1596, '誣告により投獄され獄死']]
    },
    {
      id: 'imkyeongeop', n: '林慶業', realName: '林慶業', hj: '林慶業', title: '忠愍公・白馬山城の虎',
      era: '朝鮮', reign: '1594~1646', roleType: 'general', kingName: null, replacesHist: '林慶業',
      cities: ['uiju', 'ganggye'], disguiseJob: '義州府尹・西北護衛大将', trueJob: '白馬山城守城将',
      sex: 'm', age: 42, pt: 'hero_imkyeongeop', theme: '#47362b',
      st: { hp: 94, str: 95, int: 82, cha: 91, spe: 80, tac: 96, biz: 38, cra: 52 },
      perk: { id: 'baekma', n: '白馬山城の鉄壁', desc: '籠城防御力 +45%、清・女真への戦闘力 +30%' },
      synergy: ['yisunsin', 'nami', 'kimdeokryeong'], unlockFr: 30,
      hint: '義州の官衙と城壁の上で北を警戒する強靭な武将がいる。',
      rumor: '義州・白馬山城の林将軍の前では、清の十万の大軍もあえて城を攻められず引き返すそうだ。',
      quote: 'わしが生きて息をする限り、敵兵一人たりともこの城門は越えさせぬ！',
      cutsceneLine: '鴨緑江の刃のような風の中、清の大軍さえ避けて通った白馬山城の守護者がそびえ立つ。',
      bio: '丙子胡乱の際、義州・白馬山城を鉄壁のように守り清軍に迂回させた名将。清の太宗の前でも屈しなかったが、帰国後に金自点の讒言で獄死した。',
      chron: [[1594, '忠州で誕生'], [1633, '義州に白馬山城を築城'], [1636, '丙子胡乱で白馬山城を死守'], [1646, '讒言により獄死']]
    },

    /* ===== [C] 조선시대 27대 국왕 전원 (태조 ~ 순종) ===== */
    {
      id: 'taejo', n: '太祖 李成桂', realName: '李成桂', hj: '太祖', title: '朝鮮開国の神弓',
      era: '朝鮮', reign: '1392~1398', roleType: 'drifter_king', kingName: '太祖',
      cities: ['hamheung', 'jeonju'], disguiseJob: '咸興の名弓猟師', trueJob: '朝鮮第1代国王 太祖',
      sex: 'm', age: 57, pt: 'hero_taejo', theme: '#8c2d19',
      st: { hp: 95, str: 97, int: 82, cha: 96, spe: 85, tac: 98, biz: 40, cra: 46 },
      perk: { id: 'shingung', n: '百発百中の神弓', desc: '弓兵・騎兵戦闘力 +30%、倭寇・女真戦の勝利ボーナス' },
      synergy: ['taejong'], unlockFr: 30,
      hint: '咸興の狩り場に、百歩先の松かさを射抜く白髪の名弓がいる。',
      rumor: '咸興に、矢一本で倭寇の将の兜の紐を断ち切るという老将が現れた。',
      quote: '弓を引くときに心が揺れれば国も揺れるもの。新しい時代を開くか？',
      cutsceneLine: '荒山大捷の神弓にして、朝鮮を開いた創業の君主が弓を引き絞る。',
      bio: '高麗末に紅巾賊・倭寇・女真を撃破し、威化島回軍で朝鮮を開国した第1代国王。',
      chron: [[1380, '荒山大捷で大勝'], [1388, '威化島回軍'], [1392, '朝鮮建国']]
    },
    {
      id: 'jeongjong', n: '定宗', realName: '李芳果', hj: '定宗', title: '撃毬の豪傑君主',
      era: '朝鮮', reign: '1398~1400', roleType: 'drifter_king', kingName: '定宗',
      cities: ['gaeseong'], disguiseJob: '開城の撃毬師範', trueJob: '朝鮮第2代国王 定宗',
      sex: 'm', age: 42, pt: 'hero_jeongjong', theme: '#6b4c35',
      st: { hp: 88, str: 88, int: 76, cha: 84, spe: 80, tac: 85, biz: 56, cra: 58 },
      perk: { id: 'gyeokgu', n: 'しなやかな仲裁', desc: '家臣の忠誠度低下を防止、騎兵訓練速度 +20%' },
      synergy: ['taejo', 'taejong'], unlockFr: 25,
      hint: '開城の庭で馬に乗り撃毬を楽しむ豪放な武人がいる。',
      rumor: '開城に、撃毬を鬼のように打って人々を笑わせる豪放な両班がいる。',
      quote: '権力に目がくらめば兄弟さえ失うもの。一歩退けば天下は安らかだ。',
      cutsceneLine: '血の嵐を避け、開城の平穏を選んだ第2代国王が豪快に笑う。',
      bio: '倭寇討伐で功を立てた猛将だったが、王子の乱の後に弟の太宗に王位を譲り天寿を全うした第2代国王。',
      chron: [[1398, '朝鮮第2代国王に即位'], [1399, '開京に還都'], [1400, '太宗に譲位']]
    },
    {
      id: 'taejong', n: '太宗 李芳遠', realName: '李芳遠', hj: '太宗', title: '鉄血の君主',
      era: '朝鮮', reign: '1400~1418', roleType: 'drifter_king', kingName: '太宗',
      cities: ['hanyang', 'gaeseong'], disguiseJob: '鉄血の剣客・陰の策士', trueJob: '朝鮮第3代国王 太宗',
      sex: 'm', age: 38, pt: 'hero_taejong', theme: '#591616',
      st: { hp: 90, str: 91, int: 95, cha: 94, spe: 95, tac: 96, biz: 52, cra: 45 },
      perk: { id: 'hayeoga', n: '鉄血の王権', desc: '反乱・勢道家の鎮圧 +40%、徴税効率 +20%' },
      synergy: ['sejong'], unlockFr: 35,
      hint: '開城の善竹橋近くの酒幕か漢陽で、冷ややかな目の策士が酒を飲んでいる。',
      rumor: '開城の酒幕で「こうであれ、ああであれ構うものか」と詠んでいた男が、汚職役人三人を一言で凍りつかせたそうだ。',
      quote: 'すべての悪名と血は私が背負おう。そなたは太平の世だけを開け！',
      cutsceneLine: '血にまみれた王冠の重みを独り耐えた鉄血の君主・李芳遠が目を開く。',
      bio: '二度の王子の乱を経て私兵の廃止・六曹直啓制・号牌法を整え、朝鮮五百年の統治の基盤を確立した第3代国王。',
      chron: [[1400, '朝鮮第3代国王に即位'], [1401, '申聞鼓を設置'], [1413, '号牌法を実施'], [1418, '世宗に譲位']]
    },
    {
      id: 'sejong', n: '世宗大王', realName: '李祹', hj: '世宗大王', title: '海東堯舜・聖君',
      era: '朝鮮', reign: '1418~1450', roleType: 'drifter_king', kingName: '世宗',
      cities: ['hanyang'], disguiseJob: '集賢殿に隠棲する大儒学者', trueJob: '朝鮮第4代国王 世宗',
      sex: 'm', age: 40, pt: 'hero_sejong', theme: '#9e721b',
      st: { hp: 70, str: 48, int: 100, cha: 100, spe: 98, tac: 72, biz: 96, cra: 100 },
      perk: { id: 'hunmin', n: '集賢殿と訓民正音', desc: '全分野の研究速度 +40%、都市の教育・民心が毎月上昇' },
      synergy: ['taejong', 'sohyeon', 'jeongjo'], unlockFr: 35,
      hint: '漢陽の書院と工房で、新しい文字と天文器具を研究する温和な大儒学者がいる。',
      rumor: '漢陽の書院に、奴婢出身の職人とも夜通し分け隔てなく科学を論じる驚くべき学者がいるそうですよ。',
      quote: 'そなたの知識がどこから来たかは問わぬ。飢えて字も知らぬ民を救えるなら、ともに歩もう。',
      cutsceneLine: '集賢殿の消えぬ灯の下、二十八文字の光を開いた聖君が微笑む。',
      bio: '訓民正音の創製、測雨器・自撃漏などの科学革新、四郡六鎮の開拓で朝鮮最高の黄金期を導いた第4代国王。武力は低いが、知力・魅力・製造・商業は頂点に達する。',
      chron: [[1418, '第4代国王に即位'], [1434, '自撃漏・甲寅字を完成'], [1443, '訓民正音を創製'], [1446, '訓民正音を頒布']]
    },
    {
      id: 'munjong', n: '文宗', realName: '李珦', hj: '文宗', title: '火車の設計者',
      era: '朝鮮', reign: '1450~1452', roleType: 'drifter_king', kingName: '文宗',
      cities: ['hanyang'], disguiseJob: '漢陽の火車設計職人', trueJob: '朝鮮第5代国王 文宗',
      sex: 'm', age: 37, pt: 'hero_munjong', theme: '#3e5c76',
      st: { hp: 62, str: 55, int: 96, cha: 90, spe: 88, tac: 82, biz: 84, cra: 98 },
      perk: { id: 'hwacha', n: '文宗火車', desc: '工房の製造効率 +35%、火砲・火車の威力 +25%' },
      synergy: ['sejong', 'danjong'], unlockFr: 25,
      hint: '漢陽の工房で、咳をしながら火車の図面を描く繊細な職人がいる。',
      rumor: '漢陽の工房に、矢を百本一度に放つ車を設計する病弱な学者がいる。',
      quote: '体が許す日まで、民と息子を守る盾を設計しよう。',
      cutsceneLine: '精巧な火車の設計図の上に、短くも輝かしかった第5代国王の知性が光る。',
      bio: '世宗の長男。測雨器と文宗火車の開発、『東国兵鑑』の編纂を主導した天才的な君主だったが、病弱で短命に終わった。',
      chron: [[1442, '世子時代に測雨器の発明を主導'], [1450, '第5代国王に即位'], [1451, '火車の製作と『高麗史』の完成']]
    },
    {
      id: 'danjong', n: '端宗', realName: '李弘暐', hj: '端宗', title: '悲運の幼き王',
      era: '朝鮮', reign: '1452~1455', roleType: 'prince', kingName: '端宗',
      cities: ['wonju'], disguiseJob: '清泠浦の幼い学者', trueJob: '朝鮮第6代国王 端宗',
      sex: 'm', age: 17, pt: 'hero_danjong', theme: '#3a6073',
      st: { hp: 60, str: 38, int: 88, cha: 96, spe: 86, tac: 45, biz: 84, cra: 90 },
      perk: { id: 'jagyu', n: '清泠浦の清らかな魂', desc: '民心回復 +50%、家臣の忠誠度が毎月 +3、反乱防止' },
      synergy: ['sejo', 'munjong'], unlockFr: 25,
      hint: '原州の川辺で、月夜ごとに笛を吹き杜鵑の詩を詠む少年学者がいる。',
      rumor: '原州の川辺で十七歳ほどの貴公子が悲しい詩を詠むのだが、聞く者は皆涙を流すそうだ。',
      quote: '今度は誰の操り人形にもならず、民のそばで堂々と生きていこう。',
      cutsceneLine: '月光に照らされた清泠浦の川霧の中から、澄んだ瞳の幼き王が歩み出る。',
      bio: '十二歳で即位したが癸酉靖難で叔父・世祖に王位を奪われ、寧越で十七歳にして賜薬を受けた第6代国王。',
      chron: [[1452, '12歳で第6代国王に即位'], [1453, '癸酉靖難'], [1455, '上王に退く'], [1457, '寧越・清泠浦で賜死']]
    },
    {
      id: 'sejo', n: '世祖', realName: '李瑈', hj: '世祖', title: '首陽大君・強権の君主',
      era: '朝鮮', reign: '1455~1468', roleType: 'drifter_king', kingName: '世祖',
      cities: ['chungju', 'hanyang'], disguiseJob: '山寺巡礼の武人', trueJob: '朝鮮第7代国王 世祖',
      sex: 'm', age: 45, pt: 'hero_sejo', theme: '#6e1e26',
      st: { hp: 84, str: 92, int: 91, cha: 84, spe: 88, tac: 94, biz: 50, cra: 48 },
      perk: { id: 'jikje', n: '職田法と六曹直啓', desc: '軍事訓練・徴兵速度 +25%、中央統治力強化' },
      synergy: ['danjong'], unlockFr: 30,
      hint: '忠州の山寺と酒幕を行き来しながら兵書を整理する威圧的な武人がいる。',
      rumor: '忠州の山寺に、全身傷だらけだが数十人の将を号令するような気迫を放つ男が滞在している。',
      quote: '私が王になる相か？…いや、今はそなたとともに法と軍紀を立てるだけだ。',
      cutsceneLine: '癸酉の血の嵐を踏み越えた首陽大君が、重い悔恨と野望を抱いて現れる。',
      bio: '癸酉靖難で即位し、六曹直啓制の復活、職田法の施行、『経国大典』編纂の着手など強力な王権を築いた第7代国王。',
      chron: [[1453, '癸酉靖難'], [1455, '第7代国王に即位'], [1460, '『経国大典』の編纂に着手'], [1467, '李施愛の乱を鎮圧']]
    },
    {
      id: 'yejong', n: '睿宗', realName: '李晄', hj: '睿宗', title: '十四か月の若き王',
      era: '朝鮮', reign: '1468~1469', roleType: 'drifter_king', kingName: '睿宗',
      cities: ['hanyang'], disguiseJob: '漢陽の法典校正官', trueJob: '朝鮮第8代国王 睿宗',
      sex: 'm', age: 20, pt: 'hero_yejong', theme: '#4f5d75',
      st: { hp: 62, str: 54, int: 85, cha: 78, spe: 80, tac: 60, biz: 84, cra: 86 },
      perk: { id: 'yejong_law', n: '法典整備', desc: '都市の治安・秩序管理費 -25%' },
      synergy: ['nami'], unlockFr: 25,
      hint: '漢陽の書院で夜通し『経国大典』の条文を校正する若い学者がいる。',
      rumor: '漢陽の書院に、南怡将軍の事件を巡って夜通し苦悩しながら法典を直す若い官員がいる。',
      quote: '短い治世に残した汚点を正し、無実の忠臣がいないようにしよう。',
      cutsceneLine: '『経国大典』の最後の頁をめくり、若き第8代国王が決意を固める。',
      bio: '『経国大典』の完成を目前に、在位わずか十四か月、二十歳で崩御した第8代国王。',
      chron: [[1468, '第8代国王に即位'], [1469, '『経国大典』完成直前に崩御']]
    },
    {
      id: 'seongjong', n: '成宗', realName: '李娎', hj: '成宗', title: '経国大典の完成者',
      era: '朝鮮', reign: '1469~1494', roleType: 'drifter_king', kingName: '成宗',
      cities: ['hanyang'], disguiseJob: '弘文館の大学者', trueJob: '朝鮮第9代国王 成宗',
      sex: 'm', age: 32, pt: 'hero_seongjong', theme: '#2c5e4f',
      st: { hp: 72, str: 52, int: 94, cha: 92, spe: 90, tac: 64, biz: 92, cra: 88 },
      perk: { id: 'gyeongguk', n: '経国大典の頒布', desc: '全都市の内政開発効率 +25%、教育上昇' },
      synergy: [], unlockFr: 25,
      hint: '漢陽の書院と官衙で法典と印刷術を論じる端正な学者がいる。',
      rumor: '漢陽の弘文館跡の近くに、法度と学問に通じた若い大学者が現れた。',
      quote: '法がまっすぐに立ち、学者が正しいことを言うとき、国は初めて百年続くのです。',
      cutsceneLine: '朝鮮統治の背骨である『経国大典』を胸に、守成の名君が進み出る。',
      bio: '『経国大典』を最終頒布し、弘文館の設置と士林の登用で朝鮮の制度と文化を完成させた第9代国王。',
      chron: [[1469, '第9代国王に即位'], [1485, '『経国大典』を最終頒布']]
    },
    {
      id: 'yeonsan', n: '燕山君', realName: '李㦕', hj: '燕山君', title: '狂気の風流人',
      era: '朝鮮', reign: '1494~1506', roleType: 'drifter_king', kingName: '燕山君',
      cities: ['ganghwa'], disguiseJob: '江華島の狂気の風流人', trueJob: '朝鮮第10代国王 燕山君',
      sex: 'm', age: 30, pt: 'hero_yeonsan', theme: '#7d1538',
      st: { hp: 76, str: 74, int: 72, cha: 78, spe: 84, tac: 60, biz: 62, cra: 88 },
      perk: { id: 'pungryu', n: '禁断の風流', desc: '公演場・文化収益 +40%、闇社会への威圧ボーナス' },
      synergy: [], unlockFr: 30,
      hint: '江華島の酒幕で赤い酒杯を傾け、激情的な詩を詠む男がいる。',
      rumor: '江華島の酒幕に、詩は見事に作るが機嫌を損ねると膳をひっくり返す貴公子がいる。',
      quote: '母の血の涙に報いようとして、世の全てを敵に回してしまった…そなたは私を見捨てぬか？',
      cutsceneLine: '舞い散る赤い花びらと狂気の詩句の中に、悲劇の暴君が姿を現す。',
      bio: '戊午・甲子士禍と暴政により中宗反正で廃位された第10代国王。芸術と詩文に優れていたが、深い傷から暴走した。',
      chron: [[1494, '第10代国王に即位'], [1498, '戊午士禍'], [1504, '甲子士禍'], [1506, '中宗反正で廃位']]
    },
    {
      id: 'jungjong', n: '中宗', realName: '李懌', hj: '中宗', title: '苦悩する改革君主',
      era: '朝鮮', reign: '1506~1544', roleType: 'drifter_king', kingName: '中宗',
      cities: ['hanyang'], disguiseJob: '漢陽の中道官僚', trueJob: '朝鮮第11代国王 中宗',
      sex: 'm', age: 36, pt: 'hero_jungjong', theme: '#4a5568',
      st: { hp: 70, str: 54, int: 86, cha: 82, spe: 84, tac: 62, biz: 88, cra: 84 },
      perk: { id: 'hyenryang', n: '賢良科の推挙', desc: '酒幕・村での優秀な人材の出現率と登用成功率 +20%' },
      synergy: [], unlockFr: 25,
      hint: '漢陽の官衙の前で、改革と安定の間で苦悩する中年の学者がいる。',
      rumor: '漢陽に、趙光祖の改革を惜しみつつ人材を探す慎重な両班がいる。',
      quote: '急進的な改革は血を呼び、安住は腐敗を呼ぶ。そなたなら均衡を取れるか？',
      cutsceneLine: '勲旧と士林の激流の中で中庸の道を探した第11代国王が近づいてくる。',
      bio: '中宗反正で即位し、趙光祖とともに賢良科・昭格署の廃止などの改革を試みた第11代国王。',
      chron: [[1506, '中宗反正で即位'], [1519, '己卯士禍']]
    },
    {
      id: 'injong', n: '仁宗', realName: '李峼', hj: '仁宗', title: '八か月の春',
      era: '朝鮮', reign: '1544~1545', roleType: 'drifter_king', kingName: '仁宗',
      cities: ['hanyang'], disguiseJob: '漢陽の薬房の孝行な学者', trueJob: '朝鮮第12代国王 仁宗',
      sex: 'm', age: 30, pt: 'hero_injong', theme: '#4b7a5a',
      st: { hp: 56, str: 40, int: 90, cha: 94, spe: 86, tac: 48, biz: 86, cra: 90 },
      perk: { id: 'in_spring', n: '仁慈の春風', desc: '医院・薬房の衛生効果 +40%、民心の自然回復が増加' },
      synergy: [], unlockFr: 25,
      hint: '漢陽の薬房で、貧しい病人の薬代を代わりに払う心優しい学者がいる。',
      rumor: '漢陽の薬房に、自分も体が弱いのに貧しい民の薬代を全部出してやる天使のような学者がいる。',
      quote: 'わずか八か月だった春を、今度はそなたとともに長く続けてみたい。',
      cutsceneLine: '温かな春風とともに、民を慈しんだ仁慈の第12代国王が微笑む。',
      bio: '人柄が優しく孝心が厚く士林の大きな期待を集めたが、在位八か月で夭折した第12代国王。',
      chron: [[1544, '第12代国王に即位'], [1545, '在位八か月で崩御']]
    },
    {
      id: 'myeongjong', n: '明宗', realName: '李峘', hj: '明宗', title: '嵐の中の君主',
      era: '朝鮮', reign: '1545~1567', roleType: 'drifter_king', kingName: '明宗',
      cities: ['haeju'], disguiseJob: '黄海道の暗行巡察官', trueJob: '朝鮮第13代国王 明宗',
      sex: 'm', age: 29, pt: 'hero_myeongjong', theme: '#554971',
      st: { hp: 70, str: 58, int: 84, cha: 80, spe: 82, tac: 66, biz: 86, cra: 84 },
      perk: { id: 'amhaeng', n: '黄海道の治安粛正', desc: '盗賊・山賊の出現減少、治安投資効果 +30%' },
      synergy: [], unlockFr: 25,
      hint: '海州の市場で民の恨みの声をこっそり書き留めて回る若い学者がいる。',
      rumor: '海州に、林巨正の噂を探りつつ汚職役人の帳簿を調べる几帳面な学者が現れた。',
      quote: '外戚の影から逃れ、ようやく自分の目で民の涙を見られるようになった。',
      cutsceneLine: '垂簾聴政の影を払い、自ら立ち上がった第13代国王が進み出る。',
      bio: '文定王后の摂政と乙巳士禍、林巨正の乱などの混乱期を経て親政を模索した第13代国王。',
      chron: [[1545, '第13代国王に即位、乙巳士禍'], [1555, '乙卯倭変、備辺司の常設化'], [1559, '林巨正の乱']]
    },
    {
      id: 'seonjo', n: '宣祖', realName: '李昖', hj: '宣祖', title: '乱世の人材鑑定者',
      era: '朝鮮', reign: '1567~1608', roleType: 'drifter_king', kingName: '宣祖',
      cities: ['uiju', 'hanyang'], disguiseJob: '義州に避難した学者', trueJob: '朝鮮第14代国王 宣祖',
      sex: 'm', age: 44, pt: 'hero_seonjo', theme: '#4a4031',
      st: { hp: 66, str: 46, int: 90, cha: 76, spe: 88, tac: 56, biz: 88, cra: 86 },
      perk: { id: 'talent_eye', n: '人材抜擢の眼', desc: '人材登用の費用・難度 -25%、外交使節の効率 +20%' },
      synergy: ['yisunsin'], unlockFr: 30,
      hint: '義州の渡し場で南を心配そうに見つめる繊細な学者がいる。',
      rumor: '義州の酒幕に、人の才能だけは鬼のように見抜くくせに疑い深い両班がいる。',
      quote: '今度は義州へは逃げぬ。そなたが先頭に立つなら、私が天下の人材を集めてやろう。',
      cutsceneLine: '鴨緑江の霧の中、乱世の人材を呼び集めた第14代国王が顔を上げる。',
      bio: '傍系初の国王で、李舜臣・柳成龍・許浚ら当代随一の人材を抜擢したが、壬辰倭乱と党争の試練を経験した。',
      chron: [[1567, '第14代国王に即位'], [1592, '壬辰倭乱の勃発と義州への播遷'], [1598, '倭乱の終結']]
    },
    {
      id: 'gwanghae', n: '光海君', realName: '李琿', hj: '光海君', title: '実利中立の外交家',
      era: '朝鮮', reign: '1608~1623', roleType: 'drifter_king', kingName: '光海君',
      cities: ['jeju', 'ganghwa'], disguiseJob: '済州に流された外交家', trueJob: '朝鮮第15代国王 光海君',
      sex: 'm', age: 40, pt: 'hero_gwanghae', theme: '#274c5e',
      st: { hp: 74, str: 58, int: 95, cha: 84, spe: 94, tac: 70, biz: 96, cra: 90 },
      perk: { id: 'neutral_dip', n: '実利中立外交', desc: '外交費用 -30%、大同法交易収益 +25%、戦後復旧速度2倍' },
      synergy: [], unlockFr: 30,
      hint: '済州の港で、海の向こうの明・後金・日本の情勢を論じる鋭い流刑人がいる。',
      rumor: '済州に、明と後金の間で国を救う策を見抜いている奇人が流されてきている。',
      quote: '大義名分で民の腹が満ちるか？生き残ることこそ最高の大義だ！',
      cutsceneLine: '済州の荒い海風を受け、時代を先取りした実利外交の君主が目を光らせる。',
      bio: '大同法の施行、『東医宝鑑』の刊行、明・後金間の中立外交で戦後の朝鮮を再建したが、仁祖反正で廃位された第15代国王。',
      chron: [[1608, '第15代国王に即位、京畿道で大同法を施行'], [1613, '『東医宝鑑』を刊行'], [1619, '姜弘立の派兵と中立外交'], [1623, '仁祖反正で廃位']]
    },
    {
      id: 'injo', n: '仁祖', realName: '李倧', hj: '仁祖', title: '南漢山城の苦悩',
      era: '朝鮮', reign: '1623~1649', roleType: 'drifter_king', kingName: '仁祖',
      cities: ['ganghwa', 'hanyang'], disguiseJob: '南漢山城を巡察する学者', trueJob: '朝鮮第16代国王 仁祖',
      sex: 'm', age: 42, pt: 'hero_injo', theme: '#4d3b3b',
      st: { hp: 68, str: 56, int: 80, cha: 74, spe: 80, tac: 62, biz: 82, cra: 82 },
      perk: { id: 'namhan', n: '城郭補修令', desc: '城壁の建設・補修費 -30%' },
      synergy: ['sohyeon', 'imkyeongeop'], unlockFr: 30,
      hint: '江華島の城壁をさまよい北を警戒する憂い深い両班がいる。',
      rumor: '江華島で「二度と三田渡の恥辱は受けぬ」と言いながら城壁を見回る両班がいたぞ。',
      quote: '昭顕の言葉が正しかったのかもしれぬ…今度こそ国を守る力を養ってくれ。',
      cutsceneLine: '雪に覆われた南漢山城の寒気を貫き、第16代国王が再び決意を固める。',
      bio: '仁祖反正で即位したが、李适の乱と丁卯・丙子胡乱の試練を経験した第16代国王。',
      chron: [[1623, '仁祖反正で即位'], [1627, '丁卯胡乱'], [1636, '丙子胡乱']]
    },
    {
      id: 'hyojong', n: '孝宗', realName: '李峼', hj: '孝宗', title: '北伐の鳥銃君主',
      era: '朝鮮', reign: '1649~1659', roleType: 'drifter_king', kingName: '孝宗',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: '御営庁の鳥銃教官', trueJob: '朝鮮第17代国王 孝宗',
      sex: 'm', age: 36, pt: 'hero_hyojong', theme: '#2b3d54',
      st: { hp: 88, str: 88, int: 84, cha: 88, spe: 84, tac: 93, biz: 46, cra: 58 },
      perk: { id: 'bukbeol', n: '御営庁北伐軍', desc: '鳥銃・小銃部隊の火力 +25%、北方遠征の士気上昇' },
      synergy: ['imkyeongeop'], unlockFr: 30,
      hint: '平壌の兵営と酒幕で精鋭の鳥銃兵を育てる屈強な教官がいる。',
      rumor: '平壌に、鳥銃の射撃を鬼のように教える屈強な武官がいる。北を討つと意気込んでいるそうだ。',
      quote: '瀋陽の屈辱は忘れていない！精鋭の鳥銃軍で北方の気概を取り戻そう！',
      cutsceneLine: '硝煙立ちこめる練兵場の向こうで、北伐の夢を抱く第17代国王が号令する。',
      bio: '瀋陽での人質時代の屈辱を乗り越え、御営庁を育成して北伐に備え、羅禅征伐で勝利した第17代国王。',
      chron: [[1649, '第17代国王に即位'], [1654, '第1次羅禅征伐に勝利'], [1658, '第2次羅禅征伐に勝利']]
    },
    {
      id: 'hyeonjong', n: '顕宗', realName: '李昖', hj: '顯宗', title: '大飢饉救恤の君主',
      era: '朝鮮', reign: '1659~1674', roleType: 'drifter_king', kingName: '顕宗',
      cities: ['hanyang', 'cheongju'], disguiseJob: '庚申大飢饉の救恤官', trueJob: '朝鮮第18代国王 顕宗',
      sex: 'm', age: 31, pt: 'hero_hyeonjong', theme: '#5c6b43',
      st: { hp: 66, str: 46, int: 88, cha: 88, spe: 84, tac: 54, biz: 92, cra: 88 },
      perk: { id: 'guhyul', n: '賑恤庁の救恤', desc: '日照り・飢饉の被害 -50%、農業・人口回復速度2倍' },
      synergy: [], unlockFr: 25,
      hint: '漢陽や清州の市場で、飢えた民に穀物を分け与える官員がいる。',
      rumor: '清州の市場に、倉を開いて飢えた民を食べさせている心優しい救恤官がいる。',
      quote: '民が飢え死にするなら礼訟論争に何の意味がある！まず救荒作物を植えよう。',
      cutsceneLine: '日照りの野に慈雨のように穀物を分けた第18代国王が近づいてくる。',
      bio: '礼訟論争と朝鮮最悪の庚申大飢饉の中で、民の救恤と大同法の拡大に尽力した第18代国王。',
      chron: [[1659, '第18代国王に即位'], [1670, '庚申大飢饉の救恤を指揮']]
    },
    {
      id: 'sukjong', n: '粛宗', realName: '李焞', hj: '肅宗', title: '常平通宝の勝負師',
      era: '朝鮮', reign: '1674~1720', roleType: 'drifter_king', kingName: '粛宗',
      cities: ['dongnae', 'hanyang'], disguiseJob: '常平通宝の両替商', trueJob: '朝鮮第19代国王 粛宗',
      sex: 'm', age: 38, pt: 'hero_sukjong', theme: '#8a621c',
      st: { hp: 72, str: 56, int: 92, cha: 88, spe: 90, tac: 66, biz: 98, cra: 86 },
      perk: { id: 'sangpyeong', n: '常平通宝の流通', desc: '全店舗・市場の収益 +30%、交易差益 +20%' },
      synergy: [], unlockFr: 30,
      hint: '東萊と漢陽の市場で、銭の流通と鬱陵島の守りを論じる大商人がいる。',
      rumor: '東萊の市場に、常平通宝一さしで八道の物価を意のままに操る大商人が現れた。',
      quote: '金が回ってこそ国が生き、国境に碑を立ててこそ領土が守られるのだ！',
      cutsceneLine: '常平通宝の澄んだ銭の音とともに、強い王権の第19代国王が進み出る。',
      bio: '換局政治で強い王権を振るい、常平通宝の全国流通、白頭山定界碑の建立、安龍福の鬱陵島守護を導いた第19代国王。',
      chron: [[1674, '第19代国王に即位'], [1678, '常平通宝を全国に流通'], [1712, '白頭山定界碑を建立']]
    },
    {
      id: 'gyeongjong', n: '景宗', realName: '李昀', hj: '景宗', title: '温和な書道の君主',
      era: '朝鮮', reign: '1720~1724', roleType: 'drifter_king', kingName: '景宗',
      cities: ['hanyang'], disguiseJob: '漢陽の薬房の書家', trueJob: '朝鮮第20代国王 景宗',
      sex: 'm', age: 34, pt: 'hero_gyeongjong', theme: '#4f6d6a',
      st: { hp: 54, str: 38, int: 84, cha: 86, spe: 80, tac: 44, biz: 84, cra: 92 },
      perk: { id: 'gyeong_calm', n: '温和な徳治', desc: '家臣間の対立を緩和、文化・書画工房の収益 +25%' },
      synergy: [], unlockFr: 25,
      hint: '漢陽の薬房の隣で黙々と筆をとる温和な学者がいる。',
      rumor: '漢陽の薬房に、体は弱いが文字も人柄も玉のように澄んだ学者が滞在している。',
      quote: '党争の刃の代わりに、温かい一服の薬と書で心を慰めたいものだ。',
      cutsceneLine: '静かな墨の香りとともに、激動の中でも温和さを守った第20代国王が挨拶する。',
      bio: '張禧嬪の息子で、病弱さと辛壬士禍の渦の中でも温和な人柄を守った第20代国王。',
      chron: [[1720, '第20代国王に即位'], [1724, '崩御']]
    },
    {
      id: 'yeongjo', n: '英祖', realName: '李昑', hj: '英祖', title: '蕩平と均役の老君主',
      era: '朝鮮', reign: '1724~1776', roleType: 'drifter_king', kingName: '英祖',
      cities: ['hanyang'], disguiseJob: '清渓川浚渫の監督官', trueJob: '朝鮮第21代国王 英祖',
      sex: 'm', age: 58, pt: 'hero_yeongjo', theme: '#754c24',
      st: { hp: 78, str: 54, int: 95, cha: 88, spe: 92, tac: 65, biz: 95, cra: 90 },
      perk: { id: 'tangpyeong', n: '蕩平策・均役法', desc: '土木・道路・下水工事費 -35%、税収安定と民心上昇' },
      synergy: ['sado', 'jeongjo'], unlockFr: 30,
      hint: '漢陽・清渓川の水路を自ら測量し、人夫たちを励ます几帳面な老人がいる。',
      rumor: '漢陽の川辺で、軍布を半分に減らし水路を通さねばならぬと怒鳴る老監督官がいる。',
      quote: '五十二年治めて民を食べさせてきたのに…我が子・愃にだけは父親らしいことをしてやれなかった。',
      cutsceneLine: '清渓川の新しい水路の上に、朝鮮最長在位の中興の君主・英祖が杖をついて立つ。',
      bio: '五十二年在位し、蕩平策・均役法・清渓川浚渫で朝鮮中興を導いたが、思悼世子の悲劇を残した第21代国王。',
      chron: [[1724, '第21代国王に即位'], [1750, '均役法を施行'], [1760, '清渓川の浚渫を完了']]
    },
    {
      id: 'jeongjo', n: '正祖', realName: '李祘', hj: '正祖', title: '改革君主・華城の設計者',
      era: '朝鮮', reign: '1776~1800', roleType: 'drifter_king', kingName: '正祖',
      cities: ['suwon', 'hanyang'], disguiseJob: '水原華城の棟梁・奎章閣の学士', trueJob: '朝鮮第22代国王 正祖',
      sex: 'm', age: 38, pt: 'hero_jeongjo', theme: '#9c3624',
      st: { hp: 82, str: 74, int: 99, cha: 97, spe: 96, tac: 80, biz: 97, cra: 95 },
      perk: { id: 'hwaseong_ref', n: '辛亥通共・華城築造', desc: '建設費 -25%、商業収益 +25%、弓兵の命中・威力 +25%' },
      synergy: ['sado', 'yeongjo', 'sejong', 'sohyeon'], unlockFr: 35,
      hint: '水原の城跡で挙重機の図面を広げ弓弦を点検する気品ある棟梁がいる。',
      rumor: '水原に、挙重機で城を築き商人に自由な商いを開こうという奇妙な棟梁が現れた。',
      quote: '私は思悼世子の息子だ！身分ではなく実力で朝鮮の新しい朝を開こう！',
      cutsceneLine: '水原華城の壮大な城壁の上に、改革君主・正祖の決然たる声が響き渡る。',
      bio: '奎章閣の設置、辛亥通共、水原華城の築造、壮勇営の創設で朝鮮後期の文芸復興期を導いた第22代国王。商業・製造・学問すべてに精通する。',
      chron: [[1776, '第22代国王に即位、奎章閣を設置'], [1791, '辛亥通共を断行'], [1796, '水原華城を完成']]
    },
    {
      id: 'sunjo', n: '純祖', realName: '李玜', hj: '純祖', title: '公奴婢解放の君主',
      era: '朝鮮', reign: '1800~1834', roleType: 'drifter_king', kingName: '純祖',
      cities: ['jeongju', 'hanyang'], disguiseJob: '改革記録官の学者', trueJob: '朝鮮第23代国王 純祖',
      sex: 'm', age: 28, pt: 'hero_sunjo', theme: '#566370',
      st: { hp: 64, str: 44, int: 84, cha: 82, spe: 80, tac: 48, biz: 86, cra: 84 },
      perk: { id: 'gongnobi', n: '公奴婢の解放', desc: '都市人口の自然増加 +30%、労働収入増加' },
      synergy: [], unlockFr: 25,
      hint: '定州と漢陽で、西北差別と勢道政治を嘆く若い学者がいる。',
      rumor: '定州の市場に、公奴婢の文書を燃やしながら万民平等を叫ぶ若い学者がいる。',
      quote: '勢道家の壁を破れなかった無念を、今度はそなたの力で晴らしたい。',
      cutsceneLine: '燃える奴婢文書の灰の向こうで、第23代国王が新しい時代を見据える。',
      bio: '六万六千人の公奴婢を解放したが、安東金氏の勢道政治と洪景来の乱に苦しんだ第23代国王。',
      chron: [[1800, '第23代国王に即位'], [1801, '公奴婢の解放'], [1811, '洪景来の乱']]
    },
    {
      id: 'heonjong', n: '憲宗', realName: '李峘', hj: '憲宗', title: '楽善斎の芸術君主',
      era: '朝鮮', reign: '1834~1849', roleType: 'drifter_king', kingName: '憲宗',
      cities: ['hanyang'], disguiseJob: '楽善斎の書籍収集家', trueJob: '朝鮮第24代国王 憲宗',
      sex: 'm', age: 21, pt: 'hero_heonjong', theme: '#4b527e',
      st: { hp: 60, str: 42, int: 88, cha: 86, spe: 84, tac: 46, biz: 86, cra: 92 },
      perk: { id: 'nakseon', n: '楽善斎の書庫', desc: '書籍・印刷・文化研究費 -30%' },
      synergy: [], unlockFr: 25,
      hint: '漢陽の書店で珍しい書籍と書画を集める端正な青年学者がいる。',
      rumor: '漢陽の本屋に、珍しい古書をすらすら鑑定する目利きの青年貴公子がよく立ち寄る。',
      quote: '勢道政治の影の中でも、書と芸術の火種だけは絶やさなかった。',
      cutsceneLine: '楽善斎の古書の香りの中で、芸術を愛した若き第24代国王が微笑む。',
      bio: '八歳で即位し、勢道政治の中でも書画と学問に深い造詣を示した第24代国王。',
      chron: [[1834, '8歳で第24代国王に即位'], [1847, '昌徳宮に楽善斎を建立']]
    },
    {
      id: 'cheoljong', n: '哲宗', realName: '李昪', hj: '哲宗', title: '江華道令',
      era: '朝鮮', reign: '1849~1863', roleType: 'drifter_king', kingName: '哲宗',
      cities: ['ganghwa'], disguiseJob: '江華島の木こり・農夫', trueJob: '朝鮮第25代国王 哲宗',
      sex: 'm', age: 26, pt: 'hero_cheoljong', theme: '#5e7346',
      st: { hp: 82, str: 62, int: 70, cha: 90, spe: 78, tac: 50, biz: 88, cra: 92 },
      perk: { id: 'ganghwa_plow', n: '江華道令の鋤', desc: '農業生産量 +30%、農民反乱の平和的解決ボーナス' },
      synergy: [], unlockFr: 25,
      hint: '江華島の野で、気さくに鋤を引き薪を割る青年農夫がいる。',
      rumor: '江華島に、農作業も木工も腕前が一流で、そのうえ王族の血筋だという噂の青年がいる。',
      quote: '王になっても、私は土の匂いと民の汗の匂いが一番落ち着く。まず農業から立て直そう！',
      cutsceneLine: '江華島の野の香ばしい土の匂いとともに、民の友・江華道令が鋤を担ぐ。',
      bio: '江華島で農作業をしていたところ十九歳で王となり、民の苦労を誰よりも深く理解していた第25代国王。',
      chron: [[1849, '第25代国王に即位'], [1862, '壬戌農民蜂起と三政釐整庁の設置']]
    },
    {
      id: 'gojong', n: '高宗', realName: '李命福', hj: '高宗', title: '大韓帝国 光武皇帝',
      era: '朝鮮', reign: '1863~1907', roleType: 'drifter_king', kingName: '高宗',
      cities: ['hanyang'], disguiseJob: '近代化の外交家・光武改革家', trueJob: '大韓帝国初代皇帝 高宗',
      sex: 'm', age: 45, pt: 'hero_gojong', theme: '#a67c00',
      st: { hp: 64, str: 46, int: 88, cha: 84, spe: 86, tac: 52, biz: 92, cra: 94 },
      perk: { id: 'gwangmu', n: '光武改革・近代化', desc: '電気・鉄道・近代施設の建設費 -30%、外交交渉 +20%' },
      synergy: ['sunjong'], unlockFr: 30,
      hint: '漢陽で電車・電気・近代外交文書を検討する中年の改革家がいる。',
      rumor: '漢陽の市場に、西洋の電灯と鉄道を導入して自主の帝国を建てようと力説する大監がいる。',
      quote: '今度は列強に振り回されず、我らの手で堂々たる近代帝国を建てよう！',
      cutsceneLine: '黄金色の大韓帝国の黄龍袍の裾とともに、光武皇帝・高宗が新たな時代を開く。',
      bio: '列強の侵奪の中で大韓帝国を宣布し、光武改革と近代施設の導入、ハーグ密使の派遣で自主独立を守ろうと奮闘した第26代国王にして初代皇帝。',
      chron: [[1863, '第26代国王に即位'], [1897, '大韓帝国の宣布と光武改革'], [1907, 'ハーグ密使の派遣と強制退位']]
    },
    {
      id: 'sunjong', n: '純宗', realName: '李坧', hj: '純宗', title: '大韓帝国最後の皇帝',
      era: '朝鮮', reign: '1907~1910', roleType: 'drifter_king', kingName: '純宗',
      cities: ['hanyang'], disguiseJob: '昌徳宮の最後の記録者', trueJob: '大韓帝国第2代皇帝 純宗',
      sex: 'm', age: 34, pt: 'hero_sunjong', theme: '#5e503f',
      st: { hp: 54, str: 38, int: 84, cha: 84, spe: 80, tac: 42, biz: 86, cra: 90 },
      perk: { id: 'last_seal', n: '歴史を巻き戻す御璽', desc: '国家危機時に民心・独立意志 +35%、教育・文化ボーナス' },
      synergy: ['gojong'], unlockFr: 25,
      hint: '漢陽・昌徳宮の近くで、朝鮮の歴史を守るため記録を残す物静かな人物がいる。',
      rumor: '漢陽の書店に、「国を失わない新しい歴史を見たい」と目を潤ませる貴人がいる。',
      quote: '私が再び目を開いたこの地では…どうか国権を奪われない朝鮮にしてくれ。',
      cutsceneLine: '最後の御璽の光が時を遡り、奪われることのない新しい朝鮮を照らす。',
      bio: '大韓帝国最後の皇帝として亡国の痛みを味わったが、時空の交差点でよみがえり、新しい歴史の証人になろうとする。',
      chron: [[1907, '大韓帝国第2代皇帝に即位'], [1910, '韓国併合']]
    },
    /* ===== [D] 신규 여성 위인 5인 (오너 46인 팩 1129 원문 그대로 · HIST_ALL 의 같은 이름을 replacesHist 로 대체) ===== */
    {
      id: 'kimmandeok', n: '金万徳', realName: '金万徳', hj: '金萬德', title: '済州救恤の大商人',
      era: '朝鮮', reign: '1739~1812', roleType: 'general', kingName: null, replacesHist: '金万徳',
      cities: ['jeju', 'hanyang'], disguiseJob: '済州の客主（女性商人）', trueJob: '朝鮮随一の大商人',
      sex: 'f', age: 45, pt: 'hero_kimmandeok', theme: '#2f6e5c',
      st: { hp: 74, str: 38, int: 92, cha: 96, spe: 94, tac: 48, biz: 100, cra: 92 },
      perk: { id: 'jeju_relief', n: '済州救恤の大商人', desc: '交易・店舗収益 +40%、飢饉時に民心急上昇' },
      synergy: ['nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: '済州の港で穀物倉を開き民を食べさせる女大商人がいる。',
      rumor: '済州で全財産をはたいて飢えた民を救った女大商人・金万徳の名声が漢陽にまで轟いている。',
      quote: '財は貯め込むものではなく、飢えた民を救うときに初めて輝くものだ。',
      cutsceneLine: '済州の海風の向こうで、天下の商権を握り民を救った大商人が微笑む。',
      bio: '済州島の女性大商人。1795年の済州大飢饉の際に全財産で本土の米を買い入れ数多の民を救い、正祖に招かれて金剛山を遊覧した。',
      chron: [[1739, '誕生'], [1795, '済州大飢饉の救恤'], [1796, '正祖に謁見し金剛山を遊覧'], [1812, '死去']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0x3d8a73, botCol: 0xf2ebd9, armorCol: 0x2f5e50, headPart: 'jjokmeori', weapon: 'fan', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'nongae', n: '論介', realName: '朱論介', hj: '論介', title: '矗石楼の義女',
      era: '朝鮮', reign: '1574~1593', roleType: 'general', kingName: null, replacesHist: '論介',
      cities: ['jinju'], disguiseJob: '晋州の官妓', trueJob: '晋州の義女 論介',
      sex: 'f', age: 20, pt: 'hero_nongae', theme: '#8c2230',
      st: { hp: 76, str: 72, int: 84, cha: 98, spe: 92, tac: 76, biz: 64, cra: 74 },
      perk: { id: 'jade_rings', n: '指輪の決意', desc: '倭軍・侵略軍の敵将の士気 -30%、奇襲防御' },
      synergy: ['kimmandeok', 'namjahyeon', 'yugwansun', 'kwongiok'], unlockFr: 25,
      hint: '晋州・矗石楼の南江のほとりに、十本の指に玉の指輪をはめた決然とした女性がいる。',
      rumor: '晋州の矗石楼に、倭軍の将の前でも眉ひとつ動かさない気概あふれる女性がいる。',
      quote: '両手の指輪を固く握った。この川に仇もろとも身を投げてでも晋州を守る。',
      cutsceneLine: '南江の川霧と十個の玉の指輪がきらめき、晋州の義女が決意を固める。',
      bio: '壬辰倭乱の第二次晋州城の戦いでの陥落後、矗石楼で敵将を抱きかかえ南江に身を投げて節を守った晋州の義女。',
      chron: [[1574, '長水で誕生'], [1593, '晋州城・矗石楼で義挙し殉国']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xa62c3b, botCol: 0x264166, armorCol: 0x8c1f2d, headPart: 'gache', weapon: 'dagger', scale: [0.9, 0.92, 0.9] }
    },
    {
      id: 'namjahyeon', n: '南慈賢', realName: '南慈賢', hj: '南慈賢', title: '独立軍の母・血書の女将軍',
      era: '近代', reign: '1872~1933', roleType: 'general', kingName: null, replacesHist: '南慈賢',
      cities: ['shenyang', 'andong'], disguiseJob: '満州独立軍の連絡員', trueJob: '西路軍政署の女将軍',
      sex: 'f', age: 48, pt: 'hero_namjahyeon', theme: '#303b4a',
      st: { hp: 88, str: 90, int: 84, cha: 94, spe: 88, tac: 91, biz: 42, cra: 48 },
      perk: { id: 'blood_oath', n: '血書の女将軍', desc: '北方・独立軍の戦闘力 +30%、諜報・潜入 +35%' },
      synergy: ['kimmandeok', 'nongae', 'yugwansun', 'kwongiok'], unlockFr: 30,
      hint: '安東と瀋陽で、黒い周衣をまとい独立軍を糾合する強靭な女傑がいる。',
      rumor: '満州と安東を行き来し、指を切って血書を書き敵陣に飛び込む女将軍がいるそうですよ。',
      quote: '独立は血で書くもの！我が指を切って血書にしてでも世に叫ぼう！',
      cutsceneLine: '満州の厳しい吹雪を突き、独立軍の母・南慈賢が銃を掲げる。',
      bio: '乙未義兵で夫を失った後に満州へ亡命し、西路軍政署で武装闘争を展開、国際連盟調査団に血書を送った女性独立運動家。',
      chron: [[1872, '安東で誕生'], [1919, '満州に亡命、西路軍政署で活動'], [1932, '国際連盟調査団に血書を届ける'], [1933, 'ハルビンで殉国']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x2e353d, botCol: 0x1f2429, armorCol: 0x3b444f, headPart: 'jjokmeori', weapon: 'pistol', scale: [0.92, 0.94, 0.92] }
    },
    {
      id: 'yugwansun', n: '柳寛順', realName: '柳寛順', hj: '柳寬順', title: '並川の炎',
      era: '近代', reign: '1902~1920', roleType: 'general', kingName: null, replacesHist: '柳寛順',
      cities: ['hanyang', 'cheongju'], disguiseJob: '梨花学堂の学生', trueJob: '三・一運動の炎 柳寛順',
      sex: 'f', age: 18, pt: 'hero_yugwansun', theme: '#5a432c',
      st: { hp: 80, str: 52, int: 88, cha: 100, spe: 98, tac: 64, biz: 82, cra: 84 },
      perk: { id: 'manse_flame', n: '大韓独立万歳', desc: '民心・士気回復 +50%、義兵・民衆の募集数2倍' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'kwongiok'], unlockFr: 25,
      hint: '漢陽と清州の市場で、太極旗を胸に独立の志を伝える気丈な少女がいる。',
      rumor: '清州と並川の市場に、幼いながら数千の民の心を揺さぶる少女が現れた。',
      quote: '爪がはがれ足が折れても、国を失った苦しみに比べられましょうか！',
      cutsceneLine: '並川の市場を埋め尽くす万歳の叫びの中で、折れることのない炎が燃え上がる。',
      bio: '梨花学堂の学生として三・一運動に参加した後、故郷・天安の並川市場での万歳デモを主導し、西大門刑務所で殉国した民族の英雄。',
      chron: [[1902, '天安で誕生'], [1916, '梨花学堂に入学'], [1919, '4月1日 並川市場の万歳デモを主導'], [1920, '西大門刑務所で殉国']],
      model3d: { casual: 'base_f_hanbok', battle: 'base_f_warrior', topCol: 0xf4f1ea, botCol: 0x222222, armorCol: 0x3a4a63, headPart: 'braid', weapon: 'flag', scale: [0.89, 0.9, 0.89] }
    },
    {
      id: 'kwongiok', n: '権基玉', realName: '権基玉', hj: '權基玉', title: '韓国初の女性飛行士',
      era: '近代', reign: '1901~1988', roleType: 'general', kingName: null, replacesHist: '権基玉',
      cities: ['pyeongyang', 'hanyang'], disguiseJob: '青年独立運動家・飛行士', trueJob: '蒼空の独立軍 権基玉',
      sex: 'f', age: 25, pt: 'hero_kwongiok', theme: '#3e5469',
      st: { hp: 86, str: 82, int: 90, cha: 90, spe: 88, tac: 92, biz: 48, cra: 88 },
      perk: { id: 'sky_wing', n: '蒼空の独立軍', desc: '空軍・遠距離火力 +35%、偵察視界2倍' },
      synergy: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun'], unlockFr: 25,
      hint: '平壌と漢陽の空を見上げながら飛行機の設計図を描く気丈な女性がいる。',
      rumor: '平壌に、自ら飛行機を操縦して空から敵を討つと叫ぶ大胆な女性飛行士がいる。',
      quote: '空の上から祖国の大地を見下ろし、必ず自主独立の翼を広げてみせる！',
      cutsceneLine: 'プロペラの轟音と白いマフラーをなびかせ、韓国初の女性飛行士が蒼空を切り裂く。',
      bio: '平壌で三・一運動に参加した後、中国の雲南陸軍航空学校を卒業して韓国初の女性飛行士となり、独立運動と空軍創設に献身した。',
      chron: [[1901, '平壌で誕生'], [1919, '平壌の万歳運動に参加'], [1925, '中国・雲南陸軍航空学校を卒業'], [1988, '死去']],
      model3d: { casual: 'base_f_modern', battle: 'base_f_warrior', topCol: 0x5c3d28, botCol: 0x2f2a26, armorCol: 0x4b5c6b, headPart: 'goggles', weapon: 'pistol', scale: [0.91, 0.93, 0.91] }
    },
    /* ===== [F] 1201 오너: 독립운동가 4인 (구국영웅전) ===== */
    {
      id: 'anjunggeun', n: '安重根', realName: '安重根', hj: '安重根', title: 'ハルビンの義挙',
      era: '近代', reign: '1879~1910', roleType: 'general', kingName: null, replacesHist: '安重根',
      cities: ['haeju', 'haesamwi'], disguiseJob: '海州の青年猟師', trueJob: '大韓義軍参謀中将 安重根',
      sex: 'm', age: 30, pt: 'hero_anjunggeun', theme: '#2f3a44',
      st: { hp: 90, str: 88, int: 86, cha: 94, spe: 92, tac: 88, biz: 40, cra: 52 },
      perk: { id: 'harbin_shot', n: 'ハルビンの銃声', desc: '狙撃・遠距離命中 +40%、敵将との一騎討ち勝率 +30%' },
      synergy: ['kimgu', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: '海州の市場に、猟銃を担ぎ義兵の志を抱く青年猟師がいる。',
      rumor: '海州に百発百中の銃の腕前で名高い青年がいるそうだ。国を憂えて眠れないらしい。',
      quote: '大韓独立の声が天国に聞こえてきたら、私はきっと踊りながら万歳を叫ぶだろう。',
      cutsceneLine: 'ハルビン駅の汽笛の中、揺るがぬ指先が歴史の引き金を引く。',
      bio: '黄海道海州出身の義兵将。沿海州で大韓義軍を率い、1909年ハルビン駅で伊藤博文を狙撃した後、旅順監獄で殉国した。獄中で『東洋平和論』を著した。',
      chron: [[1879, '海州で誕生'], [1907, '沿海州に亡命、義兵活動'], [1909, 'ハルビン義挙'], [1910, '旅順監獄で殉国']]
    },
    {
      id: 'kimgu', n: '金九', realName: '金九', hj: '金九', title: '白凡・臨時政府の主席',
      era: '近代', reign: '1876~1949', roleType: 'general', kingName: null, replacesHist: '金九',
      cities: ['haeju', 'hanyang'], disguiseJob: '海州の東学接主', trueJob: '大韓民国臨時政府主席 金九',
      sex: 'm', age: 19, pt: 'hero_kimgu', theme: '#3b3227',
      st: { hp: 88, str: 76, int: 90, cha: 99, spe: 84, tac: 86, biz: 62, cra: 50 },
      perk: { id: 'baekbeom', n: 'わが願い', desc: '家臣の忠誠度が下がらない、秘密結社・諜報効率 +40%' },
      synergy: ['anjunggeun', 'yunbonggil', 'hongbeomdo'], unlockFr: 25,
      hint: '海州で東学の接主として名高い若者が壮丁を集めている。',
      rumor: '海州の八峰接主は十九歳で数百の壮丁を率いているそうだ。気概は虎のようだとか。',
      quote: 'わが願いは、一にも独立、二にも独立、三にもわが国の完全な自主独立である。',
      cutsceneLine: '海州の山裾に東学の旗が揚がり、白凡の長い旅が始まる。',
      bio: '黄海道海州出身。東学の接主として活動した後、独立運動に身を投じて大韓民国臨時政府主席となり、韓人愛国団を組織して李奉昌・尹奉吉の義挙を導いた。',
      chron: [[1876, '海州で誕生'], [1894, '東学農民運動に参加（八峰接主）'], [1919, '上海臨時政府に参加'], [1931, '韓人愛国団を組織'], [1940, '臨時政府主席']]
    },
    {
      id: 'yunbonggil', n: '尹奉吉', realName: '尹奉吉', hj: '尹奉吉', title: '梅軒・虹口の義挙',
      era: '近代', reign: '1908~1932', roleType: 'general', kingName: null, replacesHist: '尹奉吉',
      cities: ['hongju', 'hanyang'], disguiseJob: '洪州の夜学の先生', trueJob: '韓人愛国団 尹奉吉',
      sex: 'm', age: 24, pt: 'hero_yunbonggil', theme: '#3a4252',
      st: { hp: 84, str: 74, int: 88, cha: 92, spe: 90, tac: 82, biz: 60, cra: 66 },
      perk: { id: 'hongkou', n: '弁当爆弾', desc: '奇襲・爆薬被害 +50%、農村啓蒙で村の民心 +20' },
      synergy: ['anjunggeun', 'kimgu', 'hongbeomdo'], unlockFr: 25,
      hint: '洪州の村で、毎夜農民に文字を教える青年がいる。',
      rumor: '洪州に夜学を開いて百姓に文字を教える青年がいる。目つきがただ者ではないそうだ。',
      quote: '丈夫、家を出でて生きて帰らず。',
      cutsceneLine: '春の日差しに満ちた公園で、水筒を一つ持った青年の歩みが歴史を変える。',
      bio: '忠清道礼山出身。故郷で夜学と農民啓蒙運動を行った後、上海に渡って韓人愛国団に入り、1932年の虹口公園義挙で殉国した。',
      chron: [[1908, '礼山で誕生'], [1926, '夜学を開き農村を啓蒙'], [1931, '韓人愛国団に加入'], [1932, '虹口公園義挙、殉国']]
    },
    {
      id: 'hongbeomdo', n: '洪範図', realName: '洪範図', hj: '洪範圖', title: '飛将軍 洪範図・鳳梧洞の将軍',
      era: '近代', reign: '1868~1943', roleType: 'general', kingName: null, replacesHist: '洪範図',
      cities: ['hoeryong', 'ganggye'], disguiseJob: '甲山の山砲手', trueJob: '大韓独立軍総司令官 洪範図',
      sex: 'm', age: 26, pt: 'hero_hongbeomdo', theme: '#3d3a2b',
      st: { hp: 96, str: 94, int: 78, cha: 90, spe: 96, tac: 96, biz: 36, cra: 48 },
      perk: { id: 'bongodong', n: '鳳梧洞・青山里', desc: '山岳・待ち伏せ戦闘力 +40%、砲手（銃兵）募集2倍' },
      synergy: ['anjunggeun', 'kimgu', 'yunbonggil'], unlockFr: 25,
      hint: '北の山里で、虎をも仕留めるという山砲手の頭が砲手たちを集めている。',
      rumor: '甲山・三水の山里に、縮地法を使うという砲手の頭がいる。倭軍もその名を聞いただけで震え上がるそうだ。',
      quote: '山は我らの味方だ。谷ごとに砲手たちが待っている。',
      cutsceneLine: '鳳梧洞の谷に銃声が響き、山砲手たちの待ち伏せが敵を呑み込む。',
      bio: '平壌出身の山砲手。甲山・三水で砲手義兵を起こし、大韓独立軍総司令官として1920年の鳳梧洞の戦いで日本軍に大勝し、青山里の戦いにも参加した。',
      chron: [[1868, '平壌で誕生'], [1907, '甲山・三水の砲手義兵'], [1920, '鳳梧洞の戦いで大勝・青山里の戦い'], [1943, 'カザフスタンで死去']]
    }
  ];

  const HERO_BY_ID = Object.fromEntries(TIME_HEROES.map(h => [h.id, h]));
  window.TIME_HEROES = TIME_HEROES;
  window.HERO_BY_ID = HERO_BY_ID;

  /* ---------- 1-1. 3D 평상복(casual) + 전투복(battle) 돌려막기 기본 매핑 (오너 팩 1129 원문) ---------- */
  // 나머지 남성 인물 41명에도 3D 평상복(casual) + 전투복(battle) 돌려막기 기본 매핑 자동 부여
  TIME_HEROES.forEach(h => {
    if (h.model3d) return;
    const isKing = !!h.kingName || h.id === 'gongmin';
    const isAnc = h.roleType === 'ancient_hero';
    const isHeavy = h.st.str >= 85 || h.st.tac >= 90;
    h.model3d = {
      casual: h.id === 'gungye' ? 'base_m_monk' : isKing ? 'base_m_king' : 'base_m_scholar',
      battle: isAnc ? 'base_m_armor_anc' : 'base_m_armor_jos',
      topCol: isKing ? 0x9c2424 : 0x3b4d63,
      botCol: 0x2c241d,
      armorCol: isHeavy ? 0x6b2020 : 0x2e4a6b,
      headPart: h.id === 'gungye' ? 'eyepatch' : isKing ? 'ikseon' : isAnc ? 'jougwan' : 'dujung',
      weapon: h.id === 'taejo' || h.id === 'jeongjo' ? 'bow' : h.id === 'kimdeokryeong' ? 'mace' : 'sword',
      scale: h.st.str >= 96 ? [1.06, 1.06, 1.06] : h.age <= 20 ? [0.92, 0.93, 0.92] : [1.0, 1.0, 1.0]
    };
  });

  /* ---------- 2. 인연 시너지 정의 (9종: 원래 8 + 오너 팩 「구국의 여걸들」) ---------- */
  const HERO_SYNERGIES = [
    { id: 'syn_3gen', n: '三代の和解', members: ['yeongjo', 'sado', 'jeongjo'], need: 3, desc: '全領地の民心上昇＋行政・文化 +20%' },
    { id: 'syn_dad_son', n: '鉄血と聖君', members: ['taejong', 'sejong'], need: 2, desc: '研究速度 +20%、治安・税 +20%' },
    { id: 'syn_gyeyu', n: '癸酉の贖罪', members: ['danjong', 'sejo'], need: 2, desc: '二人の忠誠度が常に100を維持' },
    { id: 'syn_hwangsan', n: '黄山伐を越えて', members: ['gyebaek', 'kimyusin'], need: 2, desc: '戦闘の攻撃・防御 +15%' },
    { id: 'syn_north4', n: '北方の四天王', members: ['gwanggaeto', 'eulji', 'ganggamchan', 'cheok'], need: 2, desc: '北方・満州の戦闘力 +30%' },
    { id: 'syn_joseon4', n: '朝鮮の不敗の名将', members: ['yisunsin', 'nami', 'kimdeokryeong', 'imkyeongeop'], need: 2, desc: '籠城・海戦の戦闘力 +25%、義兵募集増加' },
    { id: 'syn_modern3', n: '百年先んじた近代化', members: ['sohyeon', 'sejong', 'jeongjo'], need: 2, desc: '近代技術の研究期間 -25%' },
    { id: 'syn_songak', n: '泰封と高麗の夢', members: ['gungye', 'gongmin'], need: 2, desc: '商業・諜報効率 +30%' },
    { id: 'syn_heroines', n: '救国の女傑たち', members: ['kimmandeok', 'nongae', 'namjahyeon', 'yugwansun', 'kwongiok'], need: 2, desc: '全領地の民心 +25、商業・義兵募集 +20%' },
    { id: 'syn_indep', n: '大韓独立の星', members: ['anjunggeun', 'kimgu', 'yunbonggil', 'hongbeomdo', 'yugwansun'], need: 2, desc: '義兵募集2倍、戦闘士気 +25%、諜報 +30%' }
  ];
  window.HERO_SYNERGIES = HERO_SYNERGIES;

  /* ---------- 3. 회차 해금 판정: 5회차부터 (게임의 직업 회차 규칙과 같은 셈법 m.runs+1) · 테스트 모드는 바로 ---------- */
  const UNLOCK_RUN = 5, KINGS_RUN = 4;   // 1201 오너: 4회차 조선국왕전(옛 만세군웅) · 5회차 구국영웅전(옛 시공의 틈)
  const ERA_RUN = { allstar: KINGS_RUN, rift: UNLOCK_RUN };
  function runOpen(n) {
    try {
      if (typeof metaGet === 'function') { const m = metaGet(); if (m.all || (m.runs || 0) + 1 >= n) return true; }
      if (typeof ccCheat === 'function' && ccCheat()) return true;
      if (window.DEMO_DEV) return true;
    } catch (e) {}
    return false;
  }
  const eraOpen = id => runOpen(ERA_RUN[id] || 1);
  window.thEraOpen = eraOpen;
  function isHellUnlocked() {
    try {
      if (typeof metaGet === 'function') { const m = metaGet(); if (m.all || (m.runs || 0) + 1 >= UNLOCK_RUN) return true; }
      if (typeof ccCheat === 'function' && ccCheat()) return true;
      if (window.DEMO_DEV) return true; // 체험판은 회차·테스트 모드를 1회차로 고정 → 개발자 시험(Ctrl+Alt+Shift+`)만 연다
    } catch (e) {}
    return false;
  }
  window.isTimeHeroesUnlocked = isHellUnlocked;

  /* ---------- 3-1. 왕의 신분(조선 국왕 27 + 광개토·궁예·공민왕)은 가신 등용 불가. 세자·장수는 가능 ---------- */
  // 12/03 설계2 WEB-17: 조선국왕전 고르기 목록 = 표류 왕 26 + 단종(roleType 은 비극 왕족 prince 로 두고 여기서만 왕으로) = 27명
  const KING_PICK_EXTRA = new Set(['danjong']);
  const thKingPick = h => !!h && (h.roleType === 'drifter_king' || KING_PICK_EXTRA.has(h.id));
  window.thKingPick = thKingPick;
  // 12/03 설계2 WEB-03: 조선국왕전은 즉위한 왕으로 시작 — game.js becomeKing 과 같은 상태(국왕 권한·관직·조선 고을 = 내 영지)를 말·소리 없이 맞춘다
  const KING_START_RANK = 8;
  function kingStart1203() {
    G.king = true; G.kingYear = G.y; G.p.rank = KING_START_RANK; G.p.prof = 'king';
    if (G.wars) G.wars.joseon = false; G.rebel = false;
    for (const c of Object.values(G.cities || {})) if (c && c.owner === 'joseon') { c.owner = 'player'; try { if (typeof applyTech === 'function') applyTech(c); } catch (e) {} }
    try { if (G.cities.hanyang && G.cities.hanyang.owner === 'player') G.p.city = 'hanyang'; } catch (e) {}
  }
  const KING_IDS = new Set(TIME_HEROES.filter(h => h.roleType === 'drifter_king').map(h => h.id).concat(['gwanggaeto', 'gungye', 'gongmin']));
  const KING_NAMES = new Set(TIME_HEROES.filter(h => KING_IDS.has(h.id)).flatMap(h => [h.n, h.kingName].filter(Boolean)));
  const isKingHero = r => !!r && (KING_IDS.has(r.thId) || KING_NAMES.has(String(r.realN || r.n || '').replace(/\s*\(\?\)$/, '')));
  window.isTimeHeroKing = isKingHero;
  // 게임의 등용 처리(G.ret.push)는 thId 를 옮기지 않는다 → rid('th_<id>')로도 찾는다
  const retHas = id => !!(G && G.ret && G.ret.some(rt => rt.thId === id || rt.rid === 'th_' + id));

  /* ---------- 3-2. (1201 오너 결정) 왕 직업 인물은 무력·전술 70 상한. 단 「특별한 왕」은 그대로 ----------
   * 특별한 왕 = 기획서 3-2 표의 유형이 「군사」(태조·세조·효종)·「군정」(태종)인 왕 + 정복 군주 광개토대왕(3-1 표 무력98·전술99,
   * 명세서 3-1 에서 전투복 base_m_armor_anc 를 입는 왕). 나머지 왕(궁예·공민왕 포함)은 70 으로 깎는다. */
  const SPECIAL_KINGS = new Set(['taejo', 'taejong', 'sejo', 'hyojong', 'gwanggaeto']);
  const KING_CAP = 70;
  TIME_HEROES.forEach(h => {
    if (!KING_IDS.has(h.id)) return;
    h.isKing = true;
    if (SPECIAL_KINGS.has(h.id)) { h.specialKing = true; return; }
    for (const k of ['str', 'tac']) if (h.st[k] > KING_CAP) { (h.stOrig = h.stOrig || {})[k] = h.st[k]; h.st[k] = KING_CAP; }
  });
  // 기획서 3-2 표의 ★ 표시(태종·세종·단종·정조) — 선택 목록·도감에 ★ 로 보인다
  ['taejong', 'sejong', 'danjong', 'jeongjo'].forEach(id => { if (HERO_BY_ID[id]) HERO_BY_ID[id].star = true; });
  window.TH_SPECIAL_KINGS = SPECIAL_KINGS;

  /* ---------- 4. 신규 시나리오 등록 (ERAS) — 체험판(DEMO.era 로 한 시대 고정)에는 넣지 않는다 ---------- */
  const DEMO_ERA = !!(window.DEMO && window.DEMO.era);
  if (!DEMO_ERA && typeof ERAS !== 'undefined' && Array.isArray(ERAS)) {
    if (!ERAS.some(e => e.id === 'allstar')) {
      ERAS.push({
        id: 'allstar', n: '朝鮮国王伝', y: 1418, m: 1, reqRun: KINGS_RUN,
        desc: '4周目から · 朝鮮27代の国王の中から一人を選び、その王が即位した年に戻って王として国を治める。'
      });
    }
    if (!ERAS.some(e => e.id === 'rift')) {
      ERAS.push({
        id: 'rift', n: '救国英雄伝', y: 1894, m: 1, reqRun: UNLOCK_RUN,
        desc: '5周目から · 1894年。広開土大王から李舜臣、安重根、柳寛順まで、韓国の英雄が一斉に目覚める。見つけ出し、国を守れ！'
      });
    }
  }

  /* ---------- 5. 초상화 프리로드 + 폴백 ----------
   * 1201: 초상을 실제로 그리는 곳은 하나 — hero_pt(웹 heropt1130.js · 체험판 forest1123.js 의 「역사 인물 초상」 덧씌우기)가
   * drawPortrait 의 가장 바깥에서 이름/pt 로 영웅을 찾아 그린다(내 영웅이면 고른 스킨). 아래 loadImg 는 게임이 IMG 를 직접 쓰는 곳 대비. */
  if (typeof loadImg === 'function') {
    TIME_HEROES.forEach(h => {
      try { loadImg('pt_' + h.pt, 'img/pt_' + h.pt + '.webp'); } catch (e) {}
    });
  }
  if (typeof drawCards === 'function') {
    const _dc = drawCards;
    window.drawCards = function (w, L) {
      _dc.apply(this, arguments);
      try {
        w.querySelectorAll('[data-face]').forEach(cv => {
          const r = L.find(x => String(x.id) === cv.dataset.face);
          if (!r || !r.pt) return;
          const k = 'pt_' + r.pt;
          if (window.HERO_PT || (typeof IMG !== 'undefined' && IMG[k] && IMG[k].complete && IMG[k].naturalWidth > 0)) {
            drawPortrait(cv, { n: r.n, pt: r.pt, seed: r.seed || shash(String(r.id)), sex: r.sex || 'm', age: r.age || 35 });
          }
        });
      } catch (e) {}
    };
  }

  /* ---------- 5-1. 초상 스킨 (명세 2: 인물당 최대 20종, img/heroes/<id>/NN.webp) ----------
   * 아래 표는 build_skins.py 가 img 폴더를 보고 다시 쓴다(파일이 없는 번호는 표에 없음 = UI 에 안 나옴).
   * 01 이 대표 초상(img/pt_hero_<id>.webp)과 같은 그림이면 01 은 대표 초상 파일을 가리킨다(같은 그림을 두 번 싣지 않음).
   * style = 3D 옷 자동 매핑 꼬리표(5-2), cape = 망토·포인트 색. 표에 없는 인물은 대표 초상 1장이 기본 스킨. */
  /* @@HERO_SKINS_BEGIN */
  const HERO_SKINS = {
    gwanggaeto: [
      {"idx": 1, "label": "高句麗の札甲・鳥羽冠", "img": "img/pt_hero_gwanggaeto.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 2, "label": "若き太王・翼の兜", "img": "img/heroes/gwanggaeto/02.webp", "style": "armor_gold", "cape": "#5c4033"},
      {"idx": 3, "label": "雪原の北伐・毛皮の鎧", "img": "img/heroes/gwanggaeto/03.webp", "style": "armor_fur", "cape": "#4a4e54"},
      {"idx": 4, "label": "水墨淡彩・羽の冠", "img": "img/heroes/gwanggaeto/04.webp", "style": "armor_iron", "cape": "#6b1e1e"},
      {"idx": 5, "label": "御前の帝王・袞龍袍", "img": "img/heroes/gwanggaeto/05.webp", "style": "king_gold", "cape": "#a8201a"},
      {"idx": 6, "label": "咆哮する征服王", "img": "img/heroes/gwanggaeto/06.webp", "style": "armor_gold", "cape": "#8c1d18"},
      {"idx": 7, "label": "変装・北方の猟師", "img": "img/heroes/gwanggaeto/07.webp", "style": "hunter", "cape": "#5c4033"},
      {"idx": 8, "label": "正面の戴冠甲冑", "img": "img/heroes/gwanggaeto/08.webp", "style": "armor_gold", "cape": "#7a1f1f"},
      {"idx": 9, "label": "戦場の覇王", "img": "img/heroes/gwanggaeto/09.webp", "style": "armor_iron", "cape": "#7a1f1f"},
      {"idx": 10, "label": "夕陽の弓王", "img": "img/heroes/gwanggaeto/10.webp", "style": "armor_iron", "cape": "#8c1d18"}
    ]
  };
  /* @@HERO_SKINS_END */
  window.HERO_SKINS = HERO_SKINS;
  const skinsOf = id => (HERO_SKINS[id] && HERO_SKINS[id].length) ? HERO_SKINS[id]
    : (HERO_BY_ID[id] ? [{ idx: 1, label: '代表肖像', img: 'img/pt_' + HERO_BY_ID[id].pt + '.webp', style: null }] : []);
  const skinOk = (id, idx) => skinsOf(id).some(s => s.idx === idx) ? idx : (skinsOf(id)[0] || { idx: 1 }).idx;
  window.heroSkinsOf = skinsOf;

  /* ---------- 5-2. 3D 평상복/전투복 옷 번호 자동 매핑 (명세 3 「돌려막기」) ----------
   * 새 모델은 만들지 않는다. 설계봇1 옷 목록(사진3D\outfits\catalog.js, 남 68·여 90)의 기존 옷에 명세의 베이스 모델 8종을 대응시키고,
   * 색은 그 옷의 색 변형 중 인물(또는 스킨) 색에 가장 가까운 것을 고른다. 옷 번호 = 그 목록의 key(`<옷id>#<색번호>` · 치마 조합은 `#s<번호>`). */
  const OUTFIT_CAT = { // [이름, glb, 색 변형(0 = 원래 색), 저고리·치마 따로 칠하기]
    npc_official: ['官吏の紅袍', 'outfits/npc/npc_official.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    npc_seonbi: ['ソンビの服', 'outfits/npc/npc_seonbi.glb', ['#ffffff', '#e8eef7', '#d9e4d0', '#b8c4a0', '#a8b8c8']],
    npc_general: ['将帥の鎧', 'outfits/npc/npc_general.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#b8c4a0']],
    m_armor: ['武官の頭釘甲', 'outfits/m_armor.glb', ['#ffffff', '#c23b2b', '#2f4f8f', '#3a3a3a']],
    npc_monk: ['僧衣', 'outfits/npc/npc_monk.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#b8c4a0']],
    m_jeogori_baji: ['平民のチョゴリ・パジ', 'outfits/m_jeogori_baji.glb', ['#ffffff', '#d8cbb0', '#b7a98d', '#9aa39a']],
    npc_soldier_bow: ['弓兵の服', 'outfits/npc/npc_soldier_bow.glb', ['#ffffff', '#c23b2b']],
    f_hanbok: ['両班女性の韓服', 'outfits/f_hanbok.glb', ['#ffffff', '#f1c6cf', '#c9dcf0', '#e9e1b8', '#d4c1e6', '#bfe0c8', '#f5d0b5', '#b8c4a0', '#a8b8c8'], true]
  };
  const OUTFIT_COMBOS = [['#fff3c4', '#e57373', '黄色のチョゴリ・緋色のチマ'], ['#c8e6c9', '#ad1457', '萌黄のチョゴリ・紫のチマ'], ['#ffffff', '#1a3a6e', '白いチョゴリ・紺のチマ'],
    ['#f8bbd0', '#5d4037', '桃色のチョゴリ・栗色のチマ'], ['#bbdefb', '#c2185b', '空色のチョゴリ・濃桃色のチマ'], ['#ffe0b2', '#2e7d32', '杏色のチョゴリ・緑のチマ']];
  // 명세 베이스 8종 → 기존 옷. 근대 여성복·여성 갑옷은 목록에 없다 → 한복 / 남자 두정갑을 0.88 로 줄여 입힘(명세 3-1 의 허용안)
  const BASE_OUTFIT = { base_m_king: 'npc_official', base_m_scholar: 'npc_seonbi', base_m_armor_anc: 'npc_general', base_m_armor_jos: 'm_armor',
    base_m_monk: 'npc_monk', base_f_hanbok: 'f_hanbok', base_f_modern: 'f_hanbok', base_f_warrior: 'm_armor' };
  // 스킨 style 꼬리표 → 그 스킨에서 바꿔 입는 옷 (없는 쪽은 인물 기본 model3d)
  const STYLE_OUTFIT = { armor_gold: { battle: 'npc_general' }, armor_iron: { battle: 'm_armor' }, armor_fur: { battle: 'npc_general', casual: 'm_jeogori_baji' },
    king_gold: { casual: 'npc_official' }, hunter: { casual: 'm_jeogori_baji', battle: 'npc_soldier_bow' }, scholar: { casual: 'npc_seonbi' },
    monk: { casual: 'npc_monk' }, hanbok: { casual: 'f_hanbok' } };
  const hsl = c => { const n = typeof c === 'number' ? c : parseInt(String(c).slice(1), 16); const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l];
    const s = d / (1 - Math.abs(2 * l - 1)); const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  const cdist = (a, b) => { const A = hsl(a), B = hsl(b); const dh = Math.min(Math.abs(A[0] - B[0]), 360 - Math.abs(A[0] - B[0])) / 180;
    return (Math.min(A[1], B[1]) > 0.2 ? dh * 1.5 : 0) + Math.abs(A[1] - B[1]) * 0.6 + Math.abs(A[2] - B[2]); };
  // 색이 거의 없는 원래 색(#ffffff)은 「색을 고르지 않음」이라 따로 두고, 그 밖의 색 변형 중 가장 가까운 것
  function pickOutfit(base, top, bot) {
    const C = OUTFIT_CAT[base]; if (!C) return null;
    const cands = C[2].map((t, k) => ({ key: `${base}#${k}`, tint: t, d: k ? cdist(t, top) + (C[3] ? cdist(t, bot) : 0) : 9 }))
      .concat(C[3] ? OUTFIT_COMBOS.map(([t, b, nm], k) => ({ key: `${base}#s${k}`, tint: '#ffffff', top: t, bottom: b, nm, d: cdist(t, top) + cdist(b, bot) })) : []);
    const o = cands.reduce((a, b) => (b.d < a.d ? b : a));
    const k = o.key.split('#')[1];
    return { key: o.key, base, glb: C[1], name: o.nm ? `${C[0]} · ${o.nm}` : (k !== '0' ? `${C[0]} ・色 ${k}` : C[0]), tint: o.tint, top: o.top || null, bottom: o.bottom || null };
  }
  function heroOutfit(id, idx) {
    const h = HERO_BY_ID[id]; if (!h || !h.model3d) return null;
    const m = h.model3d, sk = skinsOf(id).find(s => s.idx === idx) || null, st = (sk && STYLE_OUTFIT[sk.style]) || {};
    const cape = sk && sk.cape ? sk.cape : null;
    const casual = pickOutfit(st.casual || BASE_OUTFIT[m.casual], st.casual && cape ? cape : m.topCol, m.botCol);
    const battle = pickOutfit(st.battle || BASE_OUTFIT[m.battle], cape || m.armorCol, m.armorCol);
    const fem = m.battle === 'base_f_warrior';
    return { hero: id, skin: sk ? sk.idx : 1, style: sk ? sk.style || null : null, casual, battle, spec: { casual: m.casual, battle: m.battle },
      scale: m.scale, battleScale: fem ? [0.88, 0.94, 0.88] : m.scale, headPart: m.headPart, weapon: sk && sk.style === 'hunter' ? 'bow' : m.weapon,
      topCol: m.topCol, botCol: m.botCol, armorCol: m.armorCol };
  }
  window.heroOutfit = heroOutfit;
  window.HERO_OUTFIT_CAT = OUTFIT_CAT;
  // 웹판 옛 3D 마을(town3d.js t3HeroLook)이 주인공을 그릴 때 평상복 색·관을 따른다. 게임이 쓰지 않으면 아무 일도 없음.
  if (typeof t3HeroLook === 'function') {
    const _hl = t3HeroLook;
    window.t3HeroLook = function () {
      const L = _hl.apply(this, arguments);
      try {
        const o = G && G.p && G.p.heroId && heroOutfit(G.p.heroId, G.p.heroSkin);
        if (!o) return L;
        const num = c => parseInt(String(c).slice(1), 16), c = o.casual;
        const top = c.top ? num(c.top) : c.tint !== '#ffffff' ? num(c.tint) : o.topCol, bot = c.bottom ? num(c.bottom) : o.botCol;
        const hat = { ikseon: 'ikseon', jougwan: 'jeonrip', dujung: 'jeonrip' }[o.headPart] || L.hat;
        return { ...L, top, bot, hat, skirt: /^f_/.test(c.base) ? 1 : L.skirt, robe: /npc_official|npc_seonbi|npc_monk/.test(c.base) ? 1 : L.robe };
      } catch (e) { return L; }
    };
  }

  /* ---------- 5-3. 컷신 더빙 (더빙 전달표 2: 기존 evdub 방식) ----------
   * A) snd/herodub/<언어>.mp3 + <언어>.json ({id:{o,d}} 또는 {t:{id:{o,d}}}) 합본 — 있으면 이것을 쓴다
   * B) 없으면 snd/herodub/<heroId>.mp3 개별 파일. 파일이 없으면 조용히 건너뜀(징 소리만). 파일만 넣으면 자동 인식.
   * 징(sfx gong) 0.4초 뒤 재생 · 배경음 낮춤(AUD.duck) · 컷신 닫으면 바로 줄이고 멈춤 · 소리 끔/음성 음량(SND.vol.vo) 따름. */
  const DUB_TONE = { // 더빙 전달표 1 의 연기 톤 (대사는 각 인물 quote 와 같다)
    gwanggaeto: '太く雄大な低音、覇気あふれる大王の号令', eulji: '落ち着いて余裕のある重厚な知略家の口調', gyebaek: '悲壮で決然とした武人、低く硬い抑揚',
    gungye: '前半は鋭い狂気と怒号、後半はささやくような奇妙な微笑み', cheok: '荒々しく豪放な猛将、力強い断固さ', taejong: '冷ややかで重い鉄血の君主、感情を抑えたカリスマ',
    sejong: '温かく慈しみ深くも芯のある聖君の声', danjong: '澄んでか細い十代の少年の声、悲しみの後に芽生える決意',
    jeongjo: '澄んで断固とした青年～中年の改革君主、力強い宣言', yisunsin: '揺るがぬ節度ある威厳、深い信頼感の低音'
  };
  const HERO_DUB = Object.fromEntries(TIME_HEROES.map(h => [h.id, { line: h.quote, tone: DUB_TONE[h.id] || '', file: `snd/herodub/${h.id}.mp3` }]));
  window.HERO_DUB = HERO_DUB;
  const DUB = {}; let dubCur = null;
  const dubLang = () => window.LANG || 'ko';
  const dubGet = lang => {
    if (!DUB[lang]) {
      const S = DUB[lang] = { t: null };
      S.p = fetch(`snd/herodub/${lang}.json`).then(r => (r.ok ? r.json() : null)).catch(() => null).then(J => { S.t = J ? (J.t || J) : null; });
    }
    return DUB[lang];
  };
  function dubStop() {
    const me = dubCur; dubCur = null; if (!me) return;
    clearTimeout(me.tm); clearInterval(me.iv);
    const a = me.a; if (!a) return;
    try { if (typeof AUD !== 'undefined' && AUD.fade) AUD.fade(a, 0, 150, () => a.pause()); else a.pause(); } catch (e) { try { a.pause(); } catch (e2) {} }
    setTimeout(() => { try { a.pause(); } catch (e) {} }, 220);
  }
  function dubPlay(h) {
    dubStop();
    const me = { tm: 0, iv: 0, a: null }; dubCur = me;
    me.tm = setTimeout(() => {
      const lang = dubLang(), S = dubGet(lang);
      S.p.then(() => {
        if (dubCur !== me || typeof AUD === 'undefined' || typeof SND === 'undefined') return;
        const T = S.t && S.t[h.id];
        const sprite = T && typeof T.o === 'number';
        const a = AUD.play(sprite ? `snd/herodub/${lang}.mp3#t=${T.o},${T.o + T.d}` : HERO_DUB[h.id].file, SND.vol.vo);
        me.a = a; window.__thDub = { id: h.id, src: a ? a.src : null };
        if (!a) return;
        try { AUD.duck(a, 200, SND.duckVo); } catch (e) {}
        if (sprite) me.iv = setInterval(() => { if (a.paused || a.ended) { clearInterval(me.iv); return; } if (a.currentTime >= T.o + T.d) { clearInterval(me.iv); a.pause(); } }, 50);
      });
    }, 400);
  }
  window.heroDubStop = dubStop;

  /* ---------- 5-4. 지도 위 내 말(travelToken)은 전신 그림 tk_fig_<pt> 를 찾는다 → 영웅 pt(hero_<id>)엔 그 그림이 없어 404 ----------
   * 같은 신분의 기존 전신 그림을 빌려 준다(새 그림 없음). */
  const figOf = h => h.isKing ? (h.id === 'gungye' ? 'monk' : 'm_king') : h.sex === 'f' ? (h.id === 'nongae' ? 'gisaeng' : h.era === '近代' ? 'f_modern' : 'f_common')
    : h.roleType === 'prince' ? 'm_yangban' : 'm_general';
  if (typeof travelToken === 'function') {
    const _tt = travelToken;
    window.travelToken = function () {
      try {
        const h = G && G.p && HERO_BY_ID[G.p.heroId], f = h && 'tk_fig_' + h.pt;
        if (f && typeof IMG !== 'undefined' && !IMG[f] && typeof loadImg === 'function') { const b = 'tk_fig_' + figOf(h); IMG[f] = IMG[b] || loadImg(b, 'img/' + b + '.webp'); }
      } catch (e) {}
      return _tt.apply(this, arguments);
    };
  }

  /* ---------- 6. 인물 등장 고유 풀스크린 컷신 (showHeroCutscene) ---------- */
  (function injectCutsceneCSS() {
    if (document.getElementById('th-cutscene-css')) return;
    const st = document.createElement('style');
    st.id = 'th-cutscene-css';
    st.textContent = `
      #th-cs{position:fixed;inset:0;z-index:9200;display:flex;align-items:center;justify-content:center;background:rgba(12,7,4,.92);backdrop-filter:blur(3px);font-family:"Gowun Batang",var(--body),serif;animation:thFadeIn .35s ease-out}
      #th-cs .th-stage{position:relative;width:min(92vw,860px);border:3px solid #c9a24a;box-shadow:0 18px 60px rgba(0,0,0,.85),inset 0 0 60px rgba(0,0,0,.55);background:radial-gradient(circle at 25% 40%,var(--th-col,#6b241c) 0%,#1a110b 72%);color:#f6ebd2;padding:28px 30px;overflow:hidden}
      #th-cs .th-stage::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(120deg,rgba(255,232,175,.04) 0 2px,transparent 2px 14px);pointer-events:none}
      #th-cs .th-row{position:relative;display:grid;grid-template-columns:190px 1fr;gap:24px;align-items:center;z-index:2}
      @media(max-width:640px){#th-cs .th-row{grid-template-columns:1fr;text-align:center}}
      #th-cs .th-port-wrap{position:relative;display:flex;flex-direction:column;align-items:center;animation:thSlideIn .6s cubic-bezier(.2,.8,.2,1)}
      #th-cs canvas{width:176px;height:212px;border:3px solid #e6c76e;box-shadow:0 8px 28px rgba(0,0,0,.7),0 0 24px rgba(230,199,110,.35);background:#e9dcbc}
      #th-cs .th-seal{position:absolute;top:-10px;left:-6px;writing-mode:vertical-rl;background:#a8321f;color:#fff4dc;border:1px solid #f2d58b;padding:7px 5px;font-weight:900;font-size:15px;letter-spacing:.18em;box-shadow:0 4px 12px #0008;animation:thPop .45s .2s both}
      #th-cs .th-sub{font-size:13px;color:#e6c76e;letter-spacing:.14em;margin-bottom:4px;opacity:0;animation:thFadeUp .5s .25s forwards}
      #th-cs .th-name{font-family:"Do Hyeon","Gowun Batang",serif;font-size:clamp(30px,5vw,46px);line-height:1.1;color:#fff7e0;text-shadow:0 3px 16px rgba(0,0,0,.85);margin:0 0 8px;opacity:0;animation:thFadeUp .55s .35s forwards}
      #th-cs .th-name span{font-size:20px;color:#e6c76e;margin-left:8px;font-weight:400}
      #th-cs .th-nar{font-size:14.5px;color:#e4d3b0;line-height:1.6;margin:0 0 12px;opacity:0;animation:thFadeUp .55s .55s forwards}
      #th-cs .th-quote{background:linear-gradient(90deg,rgba(243,231,204,.95),rgba(230,211,168,.92));color:#2a1a10;border-left:5px solid #a8321f;padding:12px 16px;font-size:16px;font-weight:700;line-height:1.55;margin-bottom:12px;box-shadow:0 6px 18px rgba(0,0,0,.45);opacity:0;animation:thFadeUp .5s .75s forwards}
      #th-cs .th-perk{display:inline-block;background:rgba(201,162,74,.2);border:1px solid #c9a24a;color:#ffe6a3;padding:5px 11px;font-size:12.5px;border-radius:2px;margin-bottom:14px;opacity:0;animation:thFadeUp .5s .95s forwards}
      #th-cs .th-go{display:block;margin-left:auto;background:linear-gradient(#b5482f,#8a2f20);color:#fff6dc;border:1px solid #e6c76e;padding:8px 22px;font-family:var(--display);font-size:15px;cursor:pointer;opacity:0;animation:thFadeUp .4s 1.05s forwards}
      #th-cs .th-go:hover{filter:brightness(1.12)}
      @keyframes thFadeIn{from{opacity:0}to{opacity:1}}
      @keyframes thSlideIn{from{opacity:0;transform:translateX(-28px) scale(.94)}to{opacity:1;transform:none}}
      @keyframes thPop{from{opacity:0;transform:scale(1.6)}to{opacity:1;transform:none}}
      @keyframes thFadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
      .th-badge{display:inline-block;padding:1px 5px;font-size:10.5px;background:#7a2b18;color:#fff3d6;border-radius:2px;margin-left:4px}
      .th-box{background:#f7eed9;border:2px solid #b8860b;padding:10px;margin:8px 0;color:#2a1e14}
      .th-box h4{margin:0 0 6px;font-size:14px;color:#7a2b18}
      .th-skins{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 4px}
      .th-skin{width:54px;padding:2px;border:2px solid #c9b48a;background:#fffaf0;cursor:pointer;display:flex;flex-direction:column;align-items:center;font:10px/1.2 sans-serif;color:#3a2a18}
      .th-skin img{width:46px;height:46px;object-fit:cover;display:block}
      .th-skin.on{border-color:#a8321f;box-shadow:0 0 0 2px #e6c76e}
      .th-skin small{display:block;max-width:50px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      .th-outfit{font-size:11.5px;color:#5a4630}
      #th-cs .th-fx{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}
      #th-cs.fx-war .th-fx::before{content:"";position:absolute;left:-20%;top:46%;width:140%;height:6px;background:linear-gradient(90deg,transparent,#fff,#ffe9b0,transparent);transform:rotate(-24deg);box-shadow:0 0 18px #fff;animation:thSlash .5s .15s both}
      #th-cs.fx-war .th-stage{animation:thShake .35s .3s 2}
      #th-cs.fx-war .th-fx{background:radial-gradient(circle at 80% 20%,rgba(190,30,20,.35),transparent 60%)}
      #th-cs.fx-sea .th-fx{background:repeating-radial-gradient(ellipse at 50% 120%,rgba(150,200,230,.16) 0 10px,transparent 10px 26px);animation:thWave 3s linear infinite}
      #th-cs.fx-jamo .th-fx span{position:absolute;bottom:-30px;color:rgba(240,200,110,.55);font-size:24px;font-weight:900;animation:thJamo 4.5s linear infinite}
      #th-cs.fx-mystic .th-fx{background:radial-gradient(circle at 22% 42%,rgba(255,215,120,.55),rgba(120,40,160,.45) 30%,transparent 62%);animation:thFlare 1.6s ease-in-out infinite alternate}
      #th-cs.fx-mystic .th-quote{animation:thFadeUp .5s .75s forwards,thJitter .12s 1.3s 6}
      @keyframes thSlash{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
      @keyframes thShake{0%,100%{transform:none}25%{transform:translate(-6px,3px)}75%{transform:translate(5px,-3px)}}
      @keyframes thWave{from{background-position:0 0}to{background-position:0 -52px}}
      @keyframes thJamo{from{transform:translateY(0);opacity:0}15%{opacity:1}to{transform:translateY(-560px) rotate(25deg);opacity:0}}
      @keyframes thFlare{from{opacity:.55}to{opacity:1}}
      @keyframes thJitter{0%,100%{transform:none}50%{transform:translateX(2px)}}
    `;
    document.head.appendChild(st);
  })();

  // 확장기획서 프롬프트1 의 인물별 컷신 연출 (가벼운 CSS 판): 군사형 검광·흔들림 / 해전 물결 / 문치 금빛 자모 / 기인 보랏빛 섬광
  const CS_FX = { war: ['gwanggaeto', 'cheok', 'gyebaek', 'nami', 'kimdeokryeong', 'imkyeongeop', 'taejo', 'namjahyeon'], sea: ['yisunsin'],
    jamo: ['sejong', 'jeongjo', 'sohyeon', 'gongmin', 'seongjong'], mystic: ['gungye', 'yeonsan'] };
  const fxOf = id => Object.keys(CS_FX).find(k => CS_FX[k].includes(id)) || '';
  function showHeroCutscene(h, mode) {
    return new Promise(resolve => {
      try { if (typeof sfx === 'function') sfx('gong'); } catch (e) {}
      try { dubPlay(h); } catch (e) {}
      const old = document.getElementById('th-cs');
      if (old) old.remove();
      const el = document.createElement('div');
      el.id = 'th-cs';
      if (fxOf(h.id)) el.className = 'fx-' + fxOf(h.id);
      const label = mode === 'start' ? '歴史人物の転生開始' : mode === 'awaken' ? '真の正体に覚醒' : '時空の英雄との遭遇';
      el.innerHTML = `
        <div class="th-fx">${fxOf(h.id) === 'jamo' ? 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split('').map((c, i) => `<span style="left:${(i * 7 + 3) % 96}%;animation-delay:${(i * 0.31) % 4}s">${c}</span>`).join('') : ''}</div>
        <div class="th-stage" style="--th-col:${h.theme || '#6b241c'}">
          <div class="th-row">
            <div class="th-port-wrap">
              <div class="th-seal">${esc(h.era)}</div>
              <canvas id="th-cs-cv" width="176" height="212"></canvas>
            </div>
            <div>
              <div class="th-sub">${esc(label)} · ${esc(h.title)} (${esc(h.reign)})</div>
              <h2 class="th-name">${esc(h.n)}<span>${esc(h.hj)}</span></h2>
              <p class="th-nar">${esc(h.cutsceneLine || h.bio)}</p>
              <div class="th-quote">“${esc(h.quote)}”</div>
              <div class="th-perk">★ 固有特技：<b>${esc(h.perk.n)}</b> — ${esc(h.perk.desc)}</div>
              <button class="th-go" id="th-cs-ok">続ける ▶</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(el);
      const cv = el.querySelector('#th-cs-cv');
      try {
        const hasCustom = !!window.HERO_PT || typeof IMG !== 'undefined' && IMG['pt_' + h.pt] && IMG['pt_' + h.pt].complete && IMG['pt_' + h.pt].naturalWidth > 0;
        drawPortrait(cv, { n: `${h.n} (${h.trueJob})`, pt: hasCustom ? h.pt : null, seed: shash('th_' + h.id), sex: h.sex || 'm', age: h.age || 35 });
      } catch (e) {}
      const done = () => { try { dubStop(); } catch (e) {} document.removeEventListener('keydown', kd, true); el.remove(); resolve(); };
      const kd = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); done(); } };
      document.addEventListener('keydown', kd, true);
      el.querySelector('#th-cs-ok').addEventListener('click', done);
    });
  }
  window.showHeroCutscene = showHeroCutscene;

  /* ---------- 7. 캐릭터 생성 패치: 5회차 시나리오 해금 + 역사 인물로 직접 플레이 ---------- */
  const isNewEra = id => id === 'allstar' || id === 'rift';
  function makePlayBox(unlocked) {
    const box = document.createElement('div');
    box.id = 'th-play-box';
    box.className = 'th-box';
    const opts = TIME_HEROES.map(h =>
      `<option value="${h.id}"${CC.heroId === h.id ? ' selected' : ''}>[${h.era}] ${h.star ? '★' : ''}${h.n}${h.isKing ? ' [王]' : ''} — ${h.title} · 武${h.st.str}/知${h.st.int}/戦${h.st.tac}/商${h.st.biz}/製${h.st.cra}</option>`
    ).join('');
    box.innerHTML = `
            <h4>★ 歴史人物で直接プレイ</h4>
            <div class="th-sub" style="font-size:12px;opacity:.8;margin:-4px 0 6px">${unlocked ? '解放済み' : `${UNLOCK_RUN}周目から`}</div>
            <label style="margin-bottom:6px">プレイする人物を選択
              <select id="cc-hero-pick"${unlocked ? '' : ' disabled'}>
                <option value="">現代の時間旅行者・基本の主人公</option>
                ${opts}
              </select>
            </label>
            <div class="th-skin-wrap"></div>
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" id="cc-rift-on"${CC.timeRiftOn !== false ? ' checked' : ''}${unlocked ? '' : ' disabled'}>
              <span>通常の時代でも時空漂流の英雄46人が登場・市場の噂・強制遭遇を含む</span>
            </label>`;
    box.querySelector('#cc-hero-pick').addEventListener('change', e => {
      const id = e.target.value;
      CC.heroId = id || null;
      if (id && HERO_BY_ID[id]) {
        const h = HERO_BY_ID[id];
        CC.name = h.n;
        CC.sex = h.sex || 'm';
        CC.age = h.age || 32;
        CC.start = h.cities[0] || 'hanyang';
        CC.base = { ...h.st };
        Object.keys(CC.bonus || {}).forEach(k => { CC.bonus[k] = 0; });
        CC.heroSkin = skinOk(id, CC.heroSkin);
      }
      fillSkins(box);
      renderCreate();
    });
    box.querySelector('#cc-rift-on').addEventListener('change', e => {
      CC.timeRiftOn = e.target.checked;
    });
    fillSkins(box);
    return box;
  }
  // 명세 5-1: 고른 인물의 스킨 썸네일(있는 파일만) → 고르면 CC.heroSkin, 아래에 3D 평상복/전투복 옷 번호
  function fillSkins(box) {
    const wrap = box.querySelector('.th-skin-wrap'); if (!wrap) return;
    const id = CC.heroId;
    if (!id || !HERO_BY_ID[id]) { wrap.innerHTML = ''; return; }
    CC.heroSkin = skinOk(id, CC.heroSkin);
    const o = heroOutfit(id, CC.heroSkin);
    wrap.innerHTML = `<div class="th-skins">${skinsOf(id).map(s => `<button type="button" class="th-skin${s.idx === CC.heroSkin ? ' on' : ''}" data-sk="${s.idx}" title="${esc(s.label)}"><img src="${esc(s.img)}" alt="" loading="lazy"><small>${String(s.idx).padStart(2, '0')} ${esc(s.label)}</small></button>`).join('')}</div>`
      + (o ? `<div class="th-outfit">3D普段着：${esc(o.casual ? o.casual.name : '-')} (${o.casual ? o.casual.key : '-'}) ・戦闘服：${esc(o.battle ? o.battle.name : '-')} (${o.battle ? o.battle.key : '-'})</div>` : '');
    wrap.querySelectorAll('.th-skin img').forEach(im => im.addEventListener('error', () => { im.closest('.th-skin').style.display = 'none'; }, { once: true }));
    wrap.querySelectorAll('.th-skin').forEach(b => b.addEventListener('click', () => { CC.heroSkin = +b.dataset.sk; fillSkins(box); }));
  }
  if (typeof renderCreate === 'function') {
    const _rc = renderCreate;
    window.renderCreate = function () {
      const unlocked = isHellUnlocked();
      if (isNewEra(CC.era) && !eraOpen(CC.era)) CC.era = 'early';
      if (!unlocked && CC.heroId && !(CC.era === 'allstar' && eraOpen('allstar') && HERO_BY_ID[CC.heroId] && thKingPick(HERO_BY_ID[CC.heroId]))) CC.heroId = null;
      const ret = _rc.apply(this, arguments);
      try {
        // 7-1) #cc-era 잠금 표시 (체험판)
        const eraSel = document.getElementById('cc-era');
        if (eraSel && !unlocked) {
          Array.from(eraSel.options).forEach(op => {
            if (isNewEra(op.value)) { op.disabled = true; op.textContent = op.textContent.replace(` (${UNLOCK_RUN}周目から)`, '') + ` （ロック中 — ${UNLOCK_RUN}周目から開放）`; }
          });
        }
        // 7-2) 기본 설정 패널(체험판) 또는 웹판 마법사 3단계 그림판에 '역사 인물로 시작하기' 삽입
        const basic = document.querySelector('.cr-basic');
        if (basic && !document.getElementById('th-play-box')) basic.appendChild(makePlayBox(unlocked));
        placeWizardBox();
        // 역사 인물 선택 중이면 능력치를 해당 인물 스탯으로 유지
        if (CC.heroId && HERO_BY_ID[CC.heroId]) {
          const h = HERO_BY_ID[CC.heroId];
          CC.base = { ...h.st };
        }
      } catch (e) { console.error('th renderCreate', e); }
      return ret;
    };
  }
  // 기본 설정이 마법사 3단계 그림판에 가려진다(웹판 title1126.js #m27-pt[data-s="3"] · 체험판 evnote1126.js #m27-st[data-step="3"])
  // → 그 위에 상자를 띄운다. 그림판은 renderCreate 없이도 다시 그려지므로 DOM 을 지켜보다 다시 붙인다.
  function placeWizardBox() {
    const st = document.querySelector('#m27-pt[data-s="3"]') || document.querySelector('#m27-st[data-step="3"]');
    if (!st || st.querySelector('#th-play-box')) return;
    const old = document.getElementById('th-play-box'); if (old) old.remove();
    const box = makePlayBox(isHellUnlocked());
    box.style.cssText = 'position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:5;width:min(92%,560px);font-size:13px';
    if (getComputedStyle(st).position === 'static') st.style.position = 'relative';
    st.appendChild(box);
  }
  // (12/01 00:50 웹판 timeheroes1130.js 에 다른 작업자가 넣은 시대 카드 잠김 꾸밈 — 그대로 옮김)
  const ERA_CSS = `.m26-ov .m26-era h4{color:#fff6d6!important;font-weight:900!important;font-size:clamp(17px,1.7vw,24px)!important;text-shadow:0 2px 2px #000,0 0 6px rgba(0,0,0,.6);letter-spacing:.03em}
.m26-ov .m26-era .y{font-size:clamp(18px,1.55vw,24px)!important;line-height:1.1!important;font-weight:900!important;color:#ffe9a8!important;background:rgba(14,8,4,.9)!important;padding:1px 10px!important;top:6px!important;bottom:auto!important;border-width:2px!important;text-shadow:0 1px 2px #000}
.m26-ov .m26-era.lock h4{opacity:1!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.15;font-size:clamp(15px,1.4vw,20px)!important;min-height:2.3em;display:flex;align-items:center;justify-content:center;color:#ffe9a8!important}
.m26-ov .m26-era.lock p{opacity:.9!important;color:#efe2c2}
.m26-ov .m26-era.lock .im i{filter:blur(2.5px) grayscale(.55) brightness(.62)!important;transform:scale(1.08)}
.m26-ov .m26-era .sil{position:absolute;inset:0;pointer-events:none}.m26-ov.era .m26-era .y{position:relative!important;z-index:2}.m26-ov .m26-era .sil svg{width:100%;height:100%}
.m26-ov .m26-era .lk{position:absolute;left:0;right:0;top:4px;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;padding-left:6px;gap:6px;color:#ffe9a8}
.m26-ov .m26-era .lk svg{width:clamp(18px,1.6vw,26px);height:clamp(18px,1.6vw,26px);fill:#ffe9a8;filter:drop-shadow(0 2px 3px #000)}
.m26-ov .m26-era .lk b{font-size:clamp(12px,1.05vw,16px);line-height:1.2;padding:1px 8px;background:rgba(20,12,6,.88);border:1px solid #c9a24a;border-radius:3px;font-weight:900}`;
  // 웹판 첫 화면 「새로 시작」 시대 카드(.m26-era)에도 잠금 표시
  function lockEraCards() {
    const cards = [...document.querySelectorAll('.m26-era[data-e="allstar"]:not(.lock),.m26-era[data-e="rift"]:not(.lock)')].filter(c => !eraOpen(c.dataset.e));
    if (!cards.length) return;
    if (!document.getElementById('th-eracss')) { const st = document.createElement('style'); st.id = 'th-eracss'; st.textContent = ERA_CSS; document.head.appendChild(st); }
    const SIL = '<svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax slice"><path d="M50 8c-9 0-15 7-15 16 0 7 4 13 9 15-14 3-24 10-26 21h64c-2-11-12-18-26-21 5-2 9-8 9-15 0-9-6-16-15-16z" fill="#120c08" opacity=".78"/></svg>';
    const LK = '<svg viewBox="0 0 24 24"><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3z"/></svg>';
    cards.forEach(c => {
      const RN = ERA_RUN[c.dataset.e] || UNLOCK_RUN;
      c.classList.add('lock'); c.classList.remove('on'); c.onclick = null; c.ondblclick = null; c.title = `${RN}周目から開く`;
      const h = c.querySelector('h4'); if (h) h.textContent = h.textContent.replace(/\s*\(\d+회차부터\)\s*$/, '');   // 이름은 두 줄까지 온전히, 잠김 표시는 아래 작은 배지로
      const im = c.querySelector('.im'), i = im && im.querySelector('i');
      if (i && !/url\(["']?[^"')]/.test(i.style.backgroundImage)) {   // 그림이 없으면 같은 시대 그림을 흐리게 깔고 사람 윤곽을 얹는다
        const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i');
        if (src) i.style.backgroundImage = src.style.backgroundImage;
      }
      if (im && !im.querySelector('.lk')) im.insertAdjacentHTML('beforeend', '<div class="sil">' + SIL + '</div><div class="lk">' + LK + '<b>' + RN + '周目から</b></div>');
    });
  }
  try {
    // 1201: 열린 조선국왕전·구국영웅전 카드에도 그림(조선 중기·조선 말기 그림을 빌림)
    const eraImgFill = () => document.querySelectorAll('.m26-era[data-e="allstar"] .im i,.m26-era[data-e="rift"] .im i').forEach(i => { if (/url\(["']?[^"')]/.test(i.style.backgroundImage)) return; const c = i.closest('.m26-era'); const src = document.querySelector('.m26-era[data-e="' + (c.dataset.e === 'allstar' ? 'mid' : 'end') + '"] .im i'); if (src) i.style.backgroundImage = src.style.backgroundImage; });
    new MutationObserver(() => { try { placeWizardBox(); lockEraCards(); eraImgFill(); } catch (e) {} })
      .observe(document.body || document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  /* ---------- 8. startGame / intro 패치 ---------- */
  if (typeof startGame === 'function') {
    const _sg = startGame;
    window.startGame = function () {
      // 판정은 시작 전에: 게임의 startGame 이 회차(runs)를 올리기 전 값으로 본다
      const unlocked = isHellUnlocked();
      if (isNewEra(CC.era) && !eraOpen(CC.era)) CC.era = 'early';
      const kingRun = CC.era === 'allstar' && eraOpen('allstar') && CC.heroId && HERO_BY_ID[CC.heroId] && thKingPick(HERO_BY_ID[CC.heroId]);
      if (kingRun) { const h = HERO_BY_ID[CC.heroId], y = parseInt(String(h.reign), 10), e = ERAS.find(x => x.id === 'allstar'); if (e && y) { e.y = y; e.m = 1; } CC.prof = 'king'; }   // 조선국왕전: 그 왕 즉위한 해에서 왕으로 시작
      const heroId = (unlocked || kingRun) && CC.heroId && HERO_BY_ID[CC.heroId] ? CC.heroId : null;
      if (heroId && !kingRun && ERAS.some(x => x.id === 'rift')) { CC.era = 'rift'; const e = ERAS.find(x => x.id === 'rift'); e.y = 1894; e.m = 1; const tg = window.TRAGIC1202 && window.TRAGIC1202[heroId]; if (tg) { e.y = tg.y; e.m = tg.m; } }   // 1202: 비극의 왕족은 자기 비극의 해에서 시작   // 1201 오너: 모든 인물은 조선 말기(1894) 시작
      const heroSkin = heroId ? skinOk(heroId, CC.heroSkin) : null;
      const r = _sg.apply(this, arguments);
      try {
        G.timeRiftOn = G.era === 'rift' || (unlocked && G.era !== 'allstar' && CC.timeRiftOn !== false);   // 1201: 조선국왕전은 표류 영웅 없이, 구국영웅전은 모두
        G.thFound = G.thFound || {};
        G.thAwake = G.thAwake || {};
        G.thForced = G.thForced || {};
        if (heroId) {
          const h = HERO_BY_ID[heroId];
          G.p.heroId = h.id;
          G.p.heroPerk = h.perk;
          G.p.st = { ...h.st };
          G.p.pt = h.pt;
          G.p.heroSkin = heroSkin; // 명세 5-4 세이브 호환: G 통째로 저장되므로 그대로 남는다
          G.p.outfit = heroOutfit(h.id, heroSkin); // {casual:{key,glb,..}, battle:{..}} — 3D(유니티 2단계)가 읽을 옷 번호
          G.thFound[h.id] = 1;
          if (kingRun && G.era === 'allstar') kingStart1203();   // 12/03 설계2 WEB-03
          G.thAwake[h.id] = 1;
          try { const tg = window.TRAGIC1202 && window.TRAGIC1202[h.id]; if (tg && G.era === 'rift' && tg.city && G.cities[tg.city]) G.p.city = tg.city; } catch (e) {}   // 1202: 시작 고을
        }
      } catch (e) { console.error('th startGame', e); }
      return r;
    };
  }
  if (typeof intro === 'function') {
    const _in = intro;
    window.intro = async function () {
      await _in.apply(this, arguments);
      try {
        if (G && G.p && G.p.heroId && HERO_BY_ID[G.p.heroId]) {
          if (G.era === 'rift' && window.DRAMA1202 && window.DRAMA1202[G.p.heroId] && window.DRAMA1202play) await window.DRAMA1202play(G.p.heroId);   // 1202: 하늘의 부름 드라마(약 5분)
          else await showHeroCutscene(HERO_BY_ID[G.p.heroId], 'start');
        }
      } catch (e) {}
    };
  }

  /* ---------- 9. 도시 주민에 46명 주입 (중복 제거 + 당대 왕/표류 왕 분리) ---------- */
  if (typeof residents === 'function') {
    const _res = residents;
    window.residents = function (c) {
      let L = _res.apply(this, arguments);
      try {
        if (!c || !G || !G.timeRiftOn) return L;
        const curKing = typeof kingNow === 'function' ? kingNow().n : '';
        const myHeroId = G.p && G.p.heroId;
        const replacedNames = new Set(TIME_HEROES.filter(h => h.replacesHist).map(h => h.replacesHist));
        L = L.filter(x => !(x.hist && replacedNames.has(x.n)));
        if (G.era === 'rift') L = L.filter(x => !(x.n === curKing || x.realN === curKing || /^고종/.test(String(x.n || ''))));   // 1201 오너: 고종은 4회차 조선국왕전 인물 — 구국영웅전엔 안 나옴
        if (G.era === 'rift' && typeof HIST_PEOPLE !== 'undefined') {   // 1201 오너: 구국영웅전 = 한국의 모든 영웅 — 살던 시대와 상관없이 자기 고을에
          const have = new Set(L.map(x => x.n));
          for (const hp of HIST_PEOPLE) { if (hp.c !== c.id || have.has(hp.n) || /이완용|Yi Wan-yong/.test(hp.n) || replacedNames.has(hp.n)) continue;
            const id = 'h_' + hp.n, st = typeof mkStats === 'function' ? mkStats(typeof srng === 'function' ? srng(id) : Math.random, {}) : {}; for (const [k, v] of Object.entries(hp.st || {})) st[k] = v;
            L.push({ id, n: hp.n, job: hp.job, place: '市場・時空の縁', sex: hp.sex || 'm', age: 35, seed: typeof shash === 'function' ? shash(id) : 1, st, hist: true }); }
        }
        for (const h of TIME_HEROES) {
          if (h.id === myHeroId) continue; // 내가 플레이 중인 인물은 NPC 중복 방지
          if (G.era === 'rift' && h.roleType === 'drifter_king') continue;   // 1201: 구국영웅전에는 표류 왕 없음(왕은 4회차 조선국왕전)
          if (retHas(h.id)) continue; // 이미 내 가신이면 제외
          if (!h.cities.includes(c.id)) continue;
          const isReigning = h.kingName && curKing === h.kingName;
          const awake = !!(G.thAwake && G.thAwake[h.id]);
          L.push({
            id: 'th_' + h.id,
            thId: h.id,
            n: awake || isReigning ? h.n : `${h.n} (?)`,
            realN: h.n,
            job: isReigning ? `${h.trueJob}（在位中）` : awake ? h.trueJob : h.disguiseJob,
            place: isReigning ? '景福宮（御前）' : '市場・時空の縁',
            sex: h.sex || 'm',
            age: h.age || 35,
            seed: shash('th_' + h.id),
            pt: awake || isReigning ? h.pt : null,
            st: { ...h.st },
            hist: true,
            isTimeHero: true,
            isReigning: !!isReigning,
            city: c.id
          });
        }
      } catch (e) { console.error('th residents', e); }
      return L;
    };
  }

  /* ---------- 10. 기존 96명 HIST_PEOPLE + 신규 46명 전원 등용 해금 + 고유 컷신/각성 ---------- */
  function registerMetForRecruit(r, prideVal) {
    if (!G || !G.met) return false;
    if (isKingHero(r) && !kingReady(r)) return false; // 1203: 왕은 처음 청한 달부터 KING_REFUSE_MONTHS 이상 거절
    if (G.met.some(x => x.rid === r.id) || (G.ret && G.ret.some(x => x.rid === r.id)) || (r.thId && retHas(r.thId))) return false;
    G.met.push({
      id: shash(r.id), rid: r.id, thId: r.thId || null, pt: r.pt || null,
      n: r.realN || r.n, job: r.job, sex: r.sex || 'm', age: r.age || 35,
      seed: r.seed || shash(r.id), st: { ...r.st }, pride: prideVal, city: r.city
    });
    if (G.news) G.news.push(`!${r.realN || r.n}の心を得た。これで「人材登用」から家臣として迎えられる。`);
    return true;
  }
  /* 1203: 왕도 등용 가능(인연 조건용). 처음 청한 달을 G.thKingAsk에 기록, KING_REFUSE_MONTHS가 지나야 허락 */
  const KING_REFUSE_MONTHS = 2;
  const monthNo = () => (G && G.y ? G.y * 12 + (G.m || 1) : 0);
  const kingKey = r => r.thId || String(r.realN || r.n || '').replace(/\s*\(\?\)$/, '');
  function kingLeft(r) {
    if (!G) return KING_REFUSE_MONTHS;
    G.thKingAsk = G.thKingAsk || {};
    const k = kingKey(r);
    if (G.thKingAsk[k] == null) G.thKingAsk[k] = monthNo();
    return Math.max(0, KING_REFUSE_MONTHS - (monthNo() - G.thKingAsk[k]));
  }
  function kingReady(r) { return kingLeft(r) === 0; }
  window.TH_KING_REFUSE_MONTHS = KING_REFUSE_MONTHS;
  window.thRegisterMet = (r, p) => registerMetForRecruit(r, p);   // 시험·다른 모듈용
  const kingRefusal = h => `${h.n}：「朕は一国を治めた王であった。今は誰の臣下にもなれぬ。…だが、そなたの志が変わらぬなら、いずれまた尋ねるがよい。」`;
  const kingAccept = h => `${h.n}：「二か月断ったというのに、そなたの志は折れぬのだな。よかろう、王の座を降り、そなたの道に力を貸そう。」`;

  if (typeof meetResident === 'function') {
    const _mr = meetResident;
    window.meetResident = async function (r) {
      if (!r) return;
      // 10-1) 신규 46명(TIME_HEROES) 만남 처리
      if (r.isTimeHero && HERO_BY_ID[r.thId]) {
        const h = HERO_BY_ID[r.thId];
        G.thFound = G.thFound || {};
        G.thAwake = G.thAwake || {};
        const firstTime = !G.thFound[h.id];
        G.thFound[h.id] = 1;
        if (firstTime) await showHeroCutscene(h, 'meet');
        await _mr.apply(this, arguments);
        const m = pmet()[r.id];
        // 1203: 각성은 끝났고 아직 가신이 아닌 왕 → 다시 청할 수 있다
        if (G.thAwake[h.id] && KING_IDS.has(h.id) && G.thKingAsk && G.thKingAsk[kingKey(r)] != null && !retHas(h.id) && !G.met.some(x => x.rid === r.id)) {
          const left = kingLeft(r);
          const c2 = await ask(`${h.n}(${h.title})を再び訪ねた。`,
            [left ? `もう一度臣下になってほしいと願う（あと${left}か月は断る）` : 'もう一度臣下になってほしいと願う', 'やめる'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age });
          if (c2 === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, 90)) await say(kingAccept(h), { n: h.n, seed: r.seed, sex: h.sex });
            else await say(kingRefusal(h), { n: h.n, seed: r.seed, sex: h.sex });
          }
          return;
        }
        if (m && m.fr >= h.unlockFr && !G.thAwake[h.id]) {
          G.thAwake[h.id] = 1;
          await showHeroCutscene(h, 'awaken');
          const choice = await ask(
            `${h.n}: "${h.quote}"\n真の正体を明かした ${h.n}(${h.title})が、そなたの志を問う。`,
            [KING_IDS.has(h.id) ? `臣下になってほしいと願う（王は ${KING_REFUSE_MONTHS}か月以上断る）` : 'ともに大業を成そうと願う（家臣登用が解放）', '師として仰ぎ教えを請う（能力値 +3・名声 +15）'],
            { n: `${h.n} (${h.trueJob})`, seed: r.seed, sex: h.sex, age: h.age }
          );
          if (choice === 0) {
            r.n = h.n; r.job = h.trueJob; r.pt = h.pt;
            if (registerMetForRecruit(r, r.isReigning ? 85 : 65))
              await say(`${h.n}：「よかろう！酒幕か人材登用でまた呼んでくれ。力を貸そう。」`, { n: h.n, seed: r.seed, sex: h.sex });
            else if (KING_IDS.has(h.id))
              await say(kingRefusal(h), { n: h.n, seed: r.seed, sex: h.sex });
          } else {
            if (typeof grow === 'function') { grow('int', 3); grow('tac', 3); }
            if (G.p) G.p.fame = (G.p.fame || 0) + 15;
            registerMetForRecruit(r, 75);
          }
        }
        return;
      }
      // 10-2) 기존 96명 HIST_PEOPLE도 등용 가능하게 해금!
      await _mr.apply(this, arguments);
      try {
        if (r.hist && !r.gov) {
          const m = pmet()[r.id];
          if (m && m.fr >= 20) {
            registerMetForRecruit(r, 60);
          }
        }
      } catch (e) {}
    };
  }

  /* ---------- 11. 장터 소문 주입 + 강제 안내/조우 이벤트 (플레이어 발견 보장) ---------- */
  if (typeof rumor === 'function') {
    const _ru = rumor;
    window.rumor = function (c, npc) {
      try {
        if (G && G.timeRiftOn && Math.random() < 0.35) {
          const unfound = TIME_HEROES.filter(h => !(G.thFound && G.thFound[h.id]) && h.id !== (G.p && G.p.heroId));
          if (unfound.length) {
            const pickH = unfound.find(h => c && h.cities.includes(c.id)) || unfound[Math.floor(Math.random() * unfound.length)];
            return [`［市場の噂］ ${pickH.rumor}`, 'hero_rumor'];
          }
        }
      } catch (e) {}
      return _ru.apply(this, arguments);
    };
  }

  // 매달/이동 후 미발견 영웅 강제 안내 이벤트 (최소 2개월마다 1회 또는 영웅이 있는 고을 첫 진입 시)
  async function checkForcedHeroDiscovery() {
    if (!G || !G.p || !G.timeRiftOn || (typeof UI !== 'undefined' && UI.busy)) return;
    G.thForced = G.thForced || {};
    const curCity = G.cities && G.cities[G.p.city];
    if (!curCity) return;
    const hereUnfound = TIME_HEROES.find(h =>
      h.cities.includes(curCity.id) &&
      !(G.thFound && G.thFound[h.id]) &&
      !G.thForced[h.id] &&
      h.id !== G.p.heroId
    );
    if (!hereUnfound) return;
    G.thForced[hereUnfound.id] = 1;
    UI.busy = true;
    try {
      const k = await ask(
        `市場から息を切らして駆けてきた行商人が袖をつかむ。\n「旦那、ちょっとお待ちを！今この ${curCity.name}の村に、ただならぬ人物が現れたそうです！\n『${hereUnfound.rumor}』\n直接会いに行ってみますか？」`,
        [`今すぐ訪ねる（${hereUnfound.disguiseJob}と遭遇）`, '後で都市内の人物から探してみる'],
        { n: '市場の行商人', seed: shash('peddler_' + hereUnfound.id), sex: 'm', age: 34 }
      );
      if (k === 0) {
        G.thFound = G.thFound || {};
        G.thFound[hereUnfound.id] = 1;
        await showHeroCutscene(hereUnfound, 'meet');
        const list = residents(curCity);
        const target = list.find(x => x.thId === hereUnfound.id);
        if (target) {
          const M = pmet();
          M[target.id] = M[target.id] || { n: target.n, job: target.job, city: curCity.id, fr: 15, times: 1, seed: target.seed, sex: target.sex, age: target.age, st: target.st, hist: true };
          registerMetForRecruit(target, 70);
        }
      }
    } catch (e) { console.error('th forced', e); }
    finally { UI.busy = false; if (typeof refresh === 'function') refresh(); }
  }

  if (typeof passDays === 'function') {
    const _pd = passDays;
    window.passDays = async function () {
      const r = await _pd.apply(this, arguments);
      try { await checkForcedHeroDiscovery(); } catch (e) {}
      return r;
    };
  }

  /* ---------- 12. 인물 열전 도감 UI (peopleWin 탭 확장) ---------- */
  function openChronicleWin(filter) {
    filter = filter || 'all';
    const found = (G && G.thFound) || {};
    const awake = (G && G.thAwake) || {};
    const total = TIME_HEROES.length;
    const fCnt = TIME_HEROES.filter(h => found[h.id]).length;
    const inF = (h, f) => f === 'king' ? !!h.kingName : f === 'ancient' ? h.roleType === 'ancient_hero'
      : f === 'hero' ? (h.roleType === 'prince' || h.roleType === 'general') && h.sex !== 'f' : f === 'heroine' ? h.sex === 'f' : true;
    const list = TIME_HEROES.filter(h => inF(h, filter));
    const cards = list.map(h => {
      const isF = !!found[h.id];
      const isA = !!awake[h.id];
      const cityNames = h.cities.map(cid => (G && G.cities && G.cities[cid]) ? G.cities[cid].name : cid).join('·');
      if (!isF) {
        return `<div class="pp-card" style="opacity:.72"><div style="width:64px;height:64px;background:#2a1e14;color:#c9a24a;display:grid;place-items:center;font-weight:900;font-size:22px;flex:none">?</div><div class="pp-info"><b>??? (${esc(h.era)})</b><small>出現地域：${esc(cityNames)}</small><small>${esc(h.hint)}</small></div></div>`;
      }
      return `<div class="pp-card hist"><canvas data-thpt="${h.id}" width="64" height="64" title="${esc(h.era)}" style="width:64px;height:64px;flex:none;border:1px solid #c9a24a;background:${h.theme}"></canvas><div class="pp-info"><b>${h.star ? '★' : ''}${esc(h.n)}</b> <span style="font-size:11px;opacity:.75">${esc(h.hj)}</span><span class="th-badge">${isA ? '覚醒' : '発見'}</span>${h.isKing ? `<span class="th-badge" style="background:#8a6a12">${h.specialKing ? '王・特別' : '王'}・家臣不可</span>` : ''}<small>${esc(h.title)} · ${esc(h.reign)} · ${esc(cityNames)}</small><small>武${h.st.str} 知${h.st.int} 戦${h.st.tac} 魅${h.st.cha} 商${h.st.biz} 製${h.st.cra}</small><small><b>特技：</b> ${esc(h.perk.n)} (${esc(h.perk.desc)})</small><details class="pp-chron"><summary>列伝・年代記を見る</summary><small>${esc(h.bio)}</small>${h.chron.map(([y, t]) => `<small>• ${y}年：${esc(t)}</small>`).join('')}</details></div></div>`;
    }).join('');
    openWin(`人物列伝図鑑 (${fCnt}/${total})`, `
      <div class="tt-top">
        ${[['all', '全体'], ['king', '朝鮮国王'], ['hero', '世子・名将'], ['ancient', '三国・高麗'], ['heroine', '女性偉人']].map(([k, lb]) =>
          `<button class="tt-cat${k === filter ? ' on' : ''}" data-cf="${k}">${lb} (${TIME_HEROES.filter(h => inF(h, k)).length})</button>`).join('')}
        <button class="tt-cat" id="th-back-pp">← 人物情報</button>
      </div>
      <div class="pp-grid">${cards}</div>`, w => {
      w.classList.add('wide');
      w.querySelectorAll('canvas[data-thpt]').forEach(cv => { const h = HERO_BY_ID[cv.dataset.thpt]; try { drawPortrait(cv, { n: h.n, pt: h.pt, seed: shash('th_' + h.id), sex: h.sex || 'm', age: h.age || 35 }); } catch (e) {} });
      w.querySelectorAll('[data-cf]').forEach(b => b.addEventListener('click', () => openChronicleWin(b.dataset.cf)));
      w.querySelector('#th-back-pp').addEventListener('click', () => peopleWin('hist'));
    });
  }

  if (typeof peopleWin === 'function') {
    const _pw = peopleWin;
    window.peopleWin = function () {
      const r = _pw.apply(this, arguments);
      try {
        const top = document.querySelector('#win .tt-top');
        if (top && !top.querySelector('#th-open-chron')) {
          const btn = document.createElement('button');
          btn.id = 'th-open-chron';
          btn.className = 'tt-cat';
          btn.textContent = `★ 列伝図鑑 (${Object.keys((G && G.thFound) || {}).length}/${TIME_HEROES.length})`;
          btn.addEventListener('click', () => openChronicleWin('all'));
          top.appendChild(btn);
        }
      } catch (e) {}
      return r;
    };
  }

  /* ---------- 13. 가신 보유 시 연구력·특기 보너스 연동 ---------- */
  if (typeof nationalResearch === 'function') {
    const _nr = nationalResearch;
    window.nationalResearch = function () {
      let v = _nr.apply(this, arguments);
      try {
        const has = id => (G.p && G.p.heroId === id) || retHas(id);
        let mul = 1;
        if (has('sejong')) mul *= 1.4;
        if (has('ganggamchan')) mul *= 1.25;
        if (has('taejong') && has('sejong')) mul *= 1.2;
        // 배율만 곱하면 영지가 없을 때(기본 0) 보너스도 0 → 배율만큼 기본 연구력(10 기준)도 더한다
        if (mul > 1) v = Math.round(v * mul + 10 * (mul - 1));
      } catch (e) {}
      return v;
    };
  }
})();