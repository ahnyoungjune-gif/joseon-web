/* faq_match.js — 방자·방년이 FAQ 폰(브라우저) 안 매처. 서버 호출 없음, 모델 내려받기 없음.
   쓰는 법(브라우저): <script src="faq_data_ko.js"></script><script src="faq_match.js"></script>
     const r = FaqMatch.match('주막 짓는 데 얼마야?', 'bangja', null, 'android');   // 판(client): 'android' | 'demo' | 'unity'
     r.decision === 'faq'  → r.answer 를 바로 표시(AI 호출 없음·하루 상한에 안 셈·비용 0), r.lineId = 더빙 대사 id
     r.decision === 'ai'   → 중계 서버 /chat 으로 보냄(r.level 'mid' 이면 r.hintId = 가까운 FAQ — 서버 프롬프트 참고용)
   Node 에서도 require 로 쓸 수 있음(평가 스크립트).
   방법(가벼운 것만): ① 정규화 ② 동의어 사전으로 같은 뜻 낱말을 한 낱말로 ③ 조사·어미 떼기 ④ 낱말 TF-IDF 코사인 + 글자 2·3-gram 다이스
     ⑤ 게임 낱말(건물·직업·병종·퀘스트 등) 문지기: 묻는 게임 낱말이 FAQ 와 다르면 「확실」 못 함 ⑥ 물음 갈래(얼마/어디/언제/뭐 해/어떻게/좋아) 문지기
     ⑦ 1등·2등 차이(margin) — 애매하면 AI. 오탐이 가장 나쁘므로 임계값은 평가셋으로 보수적으로 정함(평가_결과.md). */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FaqMatch = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* ---- 임계값(평가셋으로 정함. 바꾸면 tools/eval_match.js 다시 돌릴 것) ---- */
  const TH = { HIGH: 0.42, MARGIN: 0.10, MID: 0.30 };   // 12-10 3차(블라인드2 편입 튜닝셋 689): 차이 0.10 고정에서 튜닝셋 전체 오탐 0·정확도 최고인 HIGH 0.42 유지. 문턱은 튜닝셋에서만 정함

  /* ---- 동의어: 같은 뜻 → 한 낱말 (앞에서부터 차례로 바꿈) ---- */
  const SYN = [
    [/세이브/g, '저장'], [/(불러\s?오기|불러\s?오|로드|이어\s?하기|이어서\s?하)/g, '불러오기'],
    [/(건설\s?비용|건설비|비용|가격|값은|값이|얼마나\s?들|몇\s?냥|돈\s?얼마|얼만|얼마|금액)/g, ' 얼마 '],
    [/(건설|건축|세우|짓는|짓고|지으|지을|지어|짓기|짓)/g, ' 짓기 '],
    [/(수리|고치|고쳐|파손|부서진|망가진)/g, ' 수리 '], [/(철거|부수|부숴|헐면|헐기|헐어|허물|없애)/g, ' 철거 '],
    [/(할인|싸게|깎|줄이)/g, ' 할인 '],
    [/(퀘스트|퀘|미션|일감)/g, ' 퀘스트 '], [/(돈벌이|돈\s?벌|벌이|벌어|벌기|버는|벌려면|벌면|벌지|벌까|수입|모으|모아)/g, ' 벌기 '],
    [/((?<!사)냥|금전|재산|자금)/g, ' 돈 '], [/(휴식|힘들|힘듦|쉬는|쉬려면|쉬기|쉬면|쉴|쉬어|쉬고|잠자|피곤|지쳐|지침|기력)/g, ' 휴식 '], [/(회복|채우|채워|채움)/g, ' 회복 '],
    [/(전투|싸움|싸우|전쟁|교전)/g, ' 전투 '], [/(병과|병종|병사\s?종류)/g, ' 병종 '], [/(전직|직업\s?변경|직종)/g, ' 직업 바꾸기 '],
    [/(바꾸|바꿀|바꿔|변경|교체)/g, ' 바꾸기 '], [/(어디서|어디에|어디로|어디(?!있))/g, ' 어디 '], [/(언제|몇\s?년|날짜|시기)/g, ' 언제 '],
    [/(어떻게|어케|어찌|방법|하는\s?법|하는법|법)/g, ' 어떻게 '], [/(효과|장점|능력|특징|이득|좋은\s?점|뭐가\s?좋|좋아)/g, ' 좋아 '],
    [/(뭐\s?할\s?수\s?있\S*|뭘\s?할\s?수\s?있\S*|할\s?수\s?있는\s?(일|거|것|게)|뭐\s?해|뭐\s?하|뭘\s?해|무엇을\s?해|기능|역할|하는\s?일)/g, ' 뭐해 '], [/(뭐야|뭐니|뭔가|무엇|뭐(?!해))/g, ' 뭐 '],
    [/(몇\s?개|개수|몇\s?칸|몇\s?가지)/g, ' 몇개 '], [/(장터|저잣거리)/g, '시장'], [/기차역/g, '철도역'], [/제중원/g, '병원'],
    [/(가신|부하|인재)/g, ' 가신 '], [/(관직|벼슬|직위|품계)/g, ' 관직 '], [/(승진|진급)/g, ' 승진 '], [/(단축키|키보드|자판)/g, ' 단축키 '],
    [/(도움말|안내|조작법)/g, ' 조작법 '], [/(^|\s)(창|팝업)(?=\s|이|을|은|$)/g, ' 창 '], [/(닫|끄|꺼)/g, ' 닫기 '], [/(물음표|\?\s?단추|\?\s?버튼)/g, ' 물음표 '],
    [/(버튼|단추)/g, ' 단추 '], [/(약값|약\s?값)/g, '약 얼마'], [/(?<=\s)(깨|깨려면|깨면|깨는|클리어|끝내면|끝내|완료)(?=\s|$)/g, ' 완료 '],
    [/(만드는|만들려면|만들어|만들기|만드|만들)/g, ' 만들기 '], [/(올리|올려|올릴|높이)/g, ' 올리기 '], [/(?<=\s)(얻|얻는|얻어|얻으려면|들이는|들이|구하는|구하|구해|구하려면|뽑는|뽑아)(?=\s|$)/g, ' 얻기 '], [/(사용법|사용|쓰는\s?법)/g, ' 어떻게 '],
    /* 12-10 정확도 보강: 같은 뜻 낱말 */
    [/(연도|년도)/g, ' 언제 '], [/(?<=\s)(전부|모두|몽땅|싹)(?=\s)/g, ' 다 '], [/(?<=\s)(당신|넌|너는|니가|네가|너한테|너도)(?=\s)/g, ' 너 '],
    [/(초반|초보|막\s?시작|시작했는데|시작했어|처음에)/g, ' 처음 '], [/(낄|끼울|끼우|착용|장착)/g, ' 장착 '],
    [/(해금|열려|열리|여는|열어|열기|풀려|풀리)/g, ' 열기 '], [/(장르|어떤\s?종류의?\s?게임)/g, ' 어떤 게임 '],
    [/(영어|외국어|일본어|중국어)/g, ' 다른 나라 말 '], [/(?<=\s)살\s?수\s?있\S*/g, ' 사기 '], [/바닥\s?(났|나서|나면|남)\S*/g, ' 없어 '], [/(가게|상점)/g, ' 점포 '], [/(고르|고를|골라|고른|선택)/g, ' 고르기 '], [/(놓치|놓쳐|넘기|넘겨|넘긴|넘길|넘겼|지나)/g, ' 넘기 '], [/알고\s?있\S*/g, ' 알아 '], [/(누군데|누구냐|누구니|누구세요|누군지|누구)/g, ' 누구 '],
  ];
  const SLANG = [
    [/겜\s?오버/g, '게임 오버'], [/겜임(?=\s|$)/g, '게임 야'], [/겜(?![가-힣]*블)/g, '게임'], [/(?<=\s)맵/g, '지도'], [/(클릭|터치)(하|해)?/g, '누르'],
    [/알바(?!생)/g, '일'], [/(영입|스카웃|스카우트)(은|을|하|해)?/g, ' 얻기 '], [/(?<=\s)임란/g, '임진왜란'], [/(?<=\s)왜란/g, '임진왜란'], [/(?<=\s)호란/g, '병자호란'],
    [/(터짐|터져|터지|터졌|발발)\S*/g, ' 일어나 '], [/(뉘시오|뉘신지|뉘세요|누구시오|누구신지|누구신가|(?<=\s)뉘)(?=\s|$)/g, ' 누구 '], [/(?<=\s)(자네|그대|댁)(는|가|은)?(?=\s)/g, ' 너 '],
    [/(훔치|훔칠|훔쳐|도둑\s?질)\S*/g, ' 도둑질 '], [/(복구|재건|무너진|무너졌|무너지)\S*/g, ' 수리 '], [/(?<=\s)지음(?=\s|$)/g, ' 짓기 '], [/배\s?만드는\s?(곳|데)/g, ' 조선소 '],
    [/(?<=\s)(맡는|맡을|맡아|맡으려면)(?=\s|$)/g, ' 받는 '], [/(?<=\s)장소\S*/g, ' '], [/시간\s?(이\s?)?(지나|넘)/g, ' 기한 넘기'],
    [/(키우|육성하)(면|는)?/g, ' 고르면 '], [/(병력|군사)/g, '병사'], [/누가\s?누굴\s?이\S*|이기고\s?지는\s?거?/g, ' 상성 '],
    [/(도망|도주|(?<=\s)튀고|(?<=\s)튈|(?<=\s)튀려면)\S*/g, ' 후퇴 '], [/(?<=\s)뭔(?=\s)/g, ' 무슨 '], [/(?<=\s)뭘(?=\s)/g, '뭐'], [/(?<=\s)눌러\S*/g, '누르'], [/(?<=\s)먼저(?=\s)/g, ' 부터 '],
    [/몇\s?종류/g, ' 종류 '], [/나이\s?먹어\S*\s?죽/g, ' 늙어 죽'], [/(?<=\s)(왔다는|왔다|왔는지|왔던)(?=\s|$)/g, ' 온 '], [/(서열|순위|위계)/g, '순서'],
    [/갈아\s?치우\S*|갈아\s?타\S*/g, ' 바꾸 '], [/(쓸만|쓸모|쓸\s?만)\S*/g, ' 좋아 '], [/(매달|매월|달)\s?초/g, ' 월초 '], [/(?<=\s)(어떰|어때요?|어떤가요?)(?=\s|$)/g, ' 좋아 '],
    [/메뉴창/g, '메뉴'], [/안내해\s?주는\s?(사람|애)/g, ' 도우미 '], [/(?<=\s)값(?=\s|$)/g, ' 얼마 '], [/(?<=\s)(살려면|사려면)(?=\s|$)/g, ' 사기 '], [/(?<=\s)어느(?=\s)/g, ' 어떤 '],
  ];
  /* 뜻 없는 말(빼기) */
  const STOP = /(?<=^|\s)(방자야|방자|방년아|방년이|나리|혹시|도대체|대체|진짜|정말|그래서|아니 근데|그런데|근데|그럼|저기|있잖아|좀|제발|알려\s?줘요?|알려\s?주세요|알려\s?주라|가르쳐\s?줘요?|말해\s?줘요?|보여\s?줘요?|보여\s?주세요|알려\s?준|얘기해\s?줘요?|설명해\s?줘요?|궁금해|궁금한데|질문|해줘|해\s?줘|요)(?=\s|$)/g;
  /* 조사·어미 떼기(긴 것부터) */
  const TAIL = ['에서는', '으로는', '에서도', '이에요', '인가요', '이라고', '이라는', '라는', '라고', '이야', '이냐', '인가', '이니', '이랑', '하고', '에게', '한테', '께서', '부터', '까지', '처럼', '보다', '에서', '으로', '에는', '에선',
    '하려면', '하면은', '하는', '하면', '하기', '하러', '해서', '했어', '할래', '으로도', '로도', '에도', '하나요', '할까요', '할까', '해야돼', '해야', '되나요', '되나', '돼요', '되면', '려면', '으면', '해요', '하니', '하냐', '나요', '니까', '는데', '는지', '은지', '어요', '아요', '세요',
    '은', '는', '이', '가', '을', '를', '에', '로', '와', '과', '도', '만', '의', '엔', '야', '나', '니', '냐', '지', '죠', '까', '면', '고', '해', '돼', '어', '아', '함', '임'];
  const KEEP = new Set(['얼마', '짓기', '어디', '언제', '좋아', '뭐해', '몇개', '수리', '철거', '할인', '회복', '휴식', '벌기', '저장', '불러오기', '바꾸기', '닫기', '단축키', '조작법', '물음표', '단추', '가신', '관직', '승진', '어떻게', '전투', '병종', '직업', '퀘스트', '시장', '돈', '난이도', '장착', '열기', '처음', '누구', '점포', '고르기', '넘기', '어디있']);
  /* 어느 FAQ 에나 붙는 흔한 말(덮음 검사에서 뺌) */
  const GENERIC = new Set(['있', '있어', '있음', '있나', '수', '돼', '되', '됨', '하', '해', '함', '거', '것', '게임', '이거', '그거', '나', '내', '제', '저', '우리', '그', '그냥', '많이', '자꾸', '다', '또', '지금', '이제', '어떤', '무슨', '뭐', '왜', '좀', '면', '아', '야', '데', '때', '건', '걸', '게', '하는', '하나', '할', '한', '되는', '된', '될', '줘', '주', '알', '싶', '싶어', '싶은데', '같아', '보', '봐', '어떻게', '얼마', '어디', '언제', '좋아', '뭐해', '몇개', '돈', '일', '말', '이', '가', '시대', '려', '려면', '들', '들어', '많', '에', '은', '는', '을', '를', '도', '로', '와', '과', '의', '만', '해요', '해야', '돼요', '떠요', '떠', '뜨', '가서', '가면', '곳', '거야', '이야', '함', '됨', '요', '가능', '필요', '끼리', '이유', '설명', '설명해줘', '이건', '나와요', '나와', '부터', '받', '조건', '완료', '끝나', '하냐', '하면', '있는', '받는', '찾는', '보기', '뜨는', '써', '받아', '해야', '야됨', '되', '전에', '눌러서', '누르면', '좀', '알려줘', '어떤']);
  /* 기능 낱말(조사·어미 덩어리): 설정 FAQ 에서도 덮음 검사에서 뺌(게임·이거 같은 내용 낱말은 넣지 않음) */
  const FUNC = new Set(['거야', '거', '걸', '건', '거지', '건데', '거예요', '해', '하냐', '하면', '하는', '할', '있는', '받는', '찾는', '보기', '데', '다', '자꾸', '알아', '있어', '있', '너무', '다시', '될지', '데야', '져', '못', '날', '들어가', '혹시', '야됨', '야함', '해야함', '해야됨', '되나요', '하나요', '셔', '어쩌', '어쩌지', '어떡', '어떡해', '얘기할', '알', '몰라', '모르', '예요', '이에요', '에요', '임', '음', '이야', '죽겠', '남', '수', '좀', '요', '나', '내', '줘', '이', '가', '은', '는', '을', '를', '도', '야', '거임', '함', '됨', '돼', '되', '면']);
  /* 덮음 검사용 조사·어미 정규화(12-10 master ①): 낱말 끝 어미를 한 번 더 떼 보고, 남은 줄기가 FAQ 어휘·흔한 말에 있으면 아는 낱말로 침.
     용언 조각(했어·할지·되는·있던·없대 …)은 통째로 기능 낱말로 봄 */
  const ENDS = ['었는데', '았는데', '었어요', '았어요', '었어', '았어', '는데', '는지', '던데', '거든', '어요', '아요', '래요', '대요', '나요', '냐', '니', '어', '아', '음', '함', '됨', '요', '야', '지', '고', '면', '서', '데', '게', '는', '은', '을', '를', '이', '가', '도', '래', '대', '던', '나'];
  const FUNCY = /^(하|해|했|할|한|함|되|돼|됐|될|된|됨|있|없|거|것|걸|건|게|데)(어|아|요|야|냐|니|음|지|고|면|서|는|은|데|나|까|래|대|던|든|죠|게|기|니까|는데|나요|어요|아요|을까|ㄹ까|지만)?$/;
  function knownIn(w, b, depth) {
    if (FUNC.has(w) || FUNCY.test(w)) return true;
    if (b.f.cat !== '설정' && GENERIC.has(w)) return true;
    if (b.vocab.has(w)) return true;
    if (KEEP.has(w)) return false;   // 고른 낱말(어디있·뭐해 …)은 글자 그대로 있어야 함
    for (const v of b.vocab) if (v.length >= 2 && w.length >= 2 && (v.startsWith(w) || w.startsWith(v))) return true;
    if (depth) return false;
    for (const e of ENDS) if (w.length > e.length && w.endsWith(e)) { const r = w.slice(0, -e.length); if (r.length >= 1 && (b.vocab.has(r) || FUNC.has(r) || FUNCY.test(r) || (r.length >= 2 && knownIn(r, b, 1)))) return true; }
    return false;
  }
  const INTENT = { '왜': 'why', '어디있': 'where', '얼마': 'cost', '어디': 'where', '언제': 'when', '뭐해': 'whatdo', '좋아': 'effect', '몇개': 'count' };

  function norm(s) {
    let t = String(s || '').normalize('NFKC').toLowerCase();
    t = t.replace(/[\u1100-\u11FF\u3130-\u318F\uA960-\uA97F\uD7B0-\uD7FF]+/g, ' ');   // 자모 잡음(ㅋㅋ·ㅇㅇ·ㅠㅠ·ㅎㅎ·ㅡㅡ …) 지움(12-10 master). NFKC 뒤 자모·호환 자모 둘 다
    t = t.replace(/[「」『』"'`!.,~…·:;()\[\]{}<>\/\\|^*#@&+=_-]/g, ' ').replace(/[?？]/g, ' ? ');
    t = t.replace(/(\d),(\d{3})/g, '$1$2');
    return t.replace(/\s+/g, ' ').trim();
  }
  function canon(s) {
    let t = ' ' + norm(s) + ' ';
    /* 구어·줄임 꼴 고르기(12-10 master ①): 뭐임·얼마임 → 뭐 야, 있음·좋음 → 있·좋, 첨 → 처음, 딴 → 다른, 머해 → 뭐 해 */
    t = t.replace(/(뭐|얼마|어디|언제|누구|몇\s?개|거|건|이거|그거)임(?=\s|$)/g, '$1 야').replace(/(있|없|좋|많|싫|같|받|찾|먹|팔|살|넣|놓)음(?=\s|$)/g, '$1')
      .replace(/(?<=\s)첨(에|엔|엔\s?)?(?=\s)/g, '처음').replace(/(?<=\s)딴(?=\s)/g, '다른').replace(/(?<=\s)머\s?(해|함|하)/g, '뭐 해').replace(/(?<=\s)뭐\s?함(?=\s|$)/g, '뭐 해')
      .replace(/([가-힣]{2,})하는\s?(거|건|게)(?=\s|$)/g, '$1').replace(/(?<=\s)하는\s?(거|건|게)(예요|에요|야|임|지|죠|니|냐)?(?=\s|$)/g, ' ')
      .replace(/만듦/g, '만들기').replace(/올림(?=\s|$)/g, '올려').replace(/어딨\S*|어디\s?있\S*/g, ' 어디있 ')   // 「어디 있어」(곳 자체를 물음)는 「어디서 해」와 갈라 둠;
    /* 게이머 말투(은어·줄임말·옛말투) → 보통 말(12-10 master (a): 블라인드2 놓친 갈래) */
    for (const [re, to] of SLANG) t = t.replace(re, to);
    for (const [re, to] of SYN) t = t.replace(re, to);
    t = t.replace(/(?<=\s)(어|아|어요|아요|요|음|었|었음|었어|었어요|았어|았어요|예요|이에요|에요|데예요|데요|거예요|거에요|건가요|거임|었니|었냐|었지|었나|았니|았냐)(?=\s|$)/g, ' ');   // 동의어로 바꾼 뒤 떨어져 남은 어미 조각(힘들어 → 「휴식 어」의 「어」)
    t = t.replace(STOP, ' ').replace(/\?/g, ' ');
    return t.replace(/\s+/g, ' ').trim();
  }
  function stem(w) {
    if (KEEP.has(w)) return w;
    if (w.length === 2) {   // 두 글자 낱말의 은/을(받침 뒤)·는/를(받침 없음 뒤): 일은→일, 장을→장, 띠는→띠 (마을·가을은 받침 없어 그대로)
      const h = w[0], t = w[1], hb = (h.charCodeAt(0) - 0xAC00) % 28 !== 0 && h >= '가' && h <= '힣';
      if ((hb && (t === '은' || t === '을' || t === '이' || t === '아' || t === '어')) || (!hb && h >= '가' && h <= '힣' && (t === '는' || t === '를'))) return h;
    }
    for (const tl of TAIL) if (w.length - tl.length >= (tl.length === 1 ? 2 : 1) && w.endsWith(tl)) { const r = w.slice(0, -tl.length); return KEEP.has(r) ? r : (r.length >= 1 ? r : w); }
    return w;
  }
  function tokens(s) { return canon(s).split(' ').filter(Boolean).map(stem).filter(w => w.length >= 1); }
  function grams(s) { const t = canon(s).replace(/\s/g, ''); const g = new Map(); for (const n of [2, 3]) for (let i = 0; i + n <= t.length; i++) { const k = t.substr(i, n); g.set(k, (g.get(k) || 0) + 1); } return g; }
  function dice(a, b) { let inter = 0, sa = 0, sb = 0; for (const v of a.values()) sa += v; for (const v of b.values()) sb += v; for (const [k, v] of a) if (b.has(k)) inter += Math.min(v, b.get(k)); return sa + sb ? 2 * inter / (sa + sb) : 0; }

  let IDX = null;
  function build(data) {
    const faq = data.faq, ents = (data.entities || []).map(e => Array.isArray(e) ? [e[0].replace(/\s/g, ''), e[1]] : [e.replace(/\s/g, ''), e.replace(/\s/g, '')]).sort((a, b) => b[0].length - a[0].length);
    const df = new Map(); let nd = 0;
    const docs = [];
    // 이름 규칙으로만 가는 질문(「방년이 어디 있어」처럼 이름이 STOP 에서 빠지면 「어디 있어」만 남아 다른 질문을 끌어당김)은 낱말 매칭에서 뺌
    const ruleOnly = (f, q) => (f.sub === '서로 모름' && /방년|방녀니|방자|방쟈/.test(q)) || f.k === 'stranger_penultimo';
    for (const f of faq) for (const q of f.q) { if (ruleOnly(f, q)) continue; const tk = [...new Set(tokens(q))]; nd++; tk.forEach(w => df.set(w, (df.get(w) || 0) + 1)); docs.push({ f, q, tk }); }
    const idf = w => Math.log(1 + nd / (1 + (df.get(w) || 0)));
    const vec = tk => { const v = new Map(); tk.forEach(w => v.set(w, (v.get(w) || 0) + idf(w))); let n = 0; for (const x of v.values()) n += x * x; return { v, n: Math.sqrt(n) || 1 }; };
    const entOf = s => { let rest = norm(s).replace(/\s/g, ''); const found = []; for (const [sf, key] of ents) { if (sf.length >= 2 && rest.includes(sf)) { if (!found.includes(key)) found.push(key); rest = rest.split(sf).join('□'); } } return found; };
    const intentOf = tk => new Set(tk.filter(w => INTENT[w]).map(w => INTENT[w]));
    for (const d of docs) { d.vec = vec(d.tk); d.gr = grams(d.q); }
    const vocab = new Map(); for (const f of faq) { const v = new Set(); f.q.filter(q => !ruleOnly(f, q)).forEach(q => tokens(q).forEach(w => v.add(w))); if (f.n) tokens(f.n).forEach(w => v.add(w)); vocab.set(f.id, v); }
    const byF = new Map();
    for (const d of docs) { if (!byF.has(d.f.id)) byF.set(d.f.id, { f: d.f, ents: new Set(), core: null, intents: new Set(), docs: [] }); const b = byF.get(d.f.id); b.docs.push(d); const de = entOf(d.q); de.forEach(e => b.ents.add(e)); if (d.f.n && !b._n) { b._n = 1; entOf(d.f.n).forEach(e => b.ents.add(e)); } b.core = b.core === null ? new Set(de) : new Set([...b.core].filter(e => de.includes(e))); intentOf(d.tk).forEach(x => b.intents.add(x)); }
    for (const b of byF.values()) b.vocab = vocab.get(b.f.id);
    IDX = { data, docs, byF: [...byF.values()], vec, entOf, intentOf, idf };
    return IDX;
  }
  function cos(a, b) { let s = 0; for (const [k, x] of a.v) if (b.v.has(k)) s += x * b.v.get(k); return s / (a.n * b.n); }

  /* 판(client)별: 'android'(기본) · 'demo'(체험판: 판별 답 by.demo 를 쓰고, x.demo 로 제외된 FAQ 는 바로 답하지 않음) · 'unity'(아직 값 대조 안 함 → 바로 답 안 함) */
  const CLIENTS = ['android', 'demo', 'unity'];
  const TURN = {};   // 변형 차례(화면이 살아 있는 동안). 저장하려면 FaqMatch.turnState() 를 읽어 두고 setTurnState() 로 되돌림
  function matchCore(text, companion, data, client) {
    const cl = CLIENTS.includes(client) ? client : 'android';
    if (data) build(data); else if (!IDX) build((typeof FAQ_DATA !== 'undefined') ? FAQ_DATA : (typeof self !== 'undefined' && self.FAQ_DATA));
    const who = HELPERS.includes(companion) ? companion : 'bangja';
    const raw = String(text || '').trim();
    const tk = tokens(raw), qv = IDX.vec(tk), qg = grams(raw), qe = IDX.entOf(raw), qi = IDX.intentOf(tk);
    const res = [];
    for (const b of IDX.byF) {
      let best = 0;
      for (const d of b.docs) { const s = 0.6 * cos(qv, d.vec) + 0.4 * dice(qg, d.gr); if (s > best) best = s; }
      const flags = [];
      if (qe.some(e => !b.ents.has(e))) flags.push('묻는 게임 낱말이 FAQ 에 없음');
      if (b.core && b.core.size && ![...b.core].some(e => qe.includes(e))) flags.push('FAQ 의 핵심 게임 낱말이 질문에 없음');
      if ([...qi].some(x => !b.intents.has(x)) && b.intents.size) flags.push('물음 갈래 다름');
      // 설정(오너 설정) FAQ 는 게임 사실이 아니라 엇나가면 어색함이 커서 더 엄격: 흔한 낱말(GENERIC)도 FAQ 어휘에 없으면 걸림 (예: 「이 게임 누가 만들었어」 ≠ 세계 창조)
      const unk = tk.filter(w => !knownIn(w, b));
      if (unk.length) flags.push('FAQ 에 없는 낱말: ' + unk.join(','));
      let s = best; if (flags.length) s *= 0.8;
      res.push({ id: b.f.id, score: +s.toFixed(4), raw: +best.toFixed(4), flags, f: b.f });
    }
    res.sort((a, b) => b.score - a.score);
    const top = res[0], second = res[1] || { score: 0 };
    const margin = +(top.score - second.score).toFixed(4);
    let decision = 'ai', level = 'low', reason = '';
    // 내용 낱말이 하나도 없는 말(아 이거·그거 어떻게 해 …)은 점수가 아주 높지 않으면 바로 답하지 않음(평가도 같은 flags 를 봄)
    const content = tk.filter(w => w === '게임' || !GENERIC.has(w) && !FUNC.has(w) && !FUNCY.test(w));
    if (tk.length && !content.length && top.score < 0.7 && !top.flags.length) top.flags.push('내용 낱말 없음');
    if (!tk.length) reason = '빈 질문';
    else if (top.score >= TH.HIGH && margin >= TH.MARGIN && !top.flags.length) { decision = 'faq'; level = 'high'; reason = '확실: 점수 ' + top.score + ' ≥ ' + TH.HIGH + ', 차이 ' + margin + ' ≥ ' + TH.MARGIN; }
    else if (top.score >= TH.MID) { level = 'mid'; reason = '애매: ' + (top.flags.length ? top.flags.join(', ') : top.score < TH.HIGH ? '점수 ' + top.score + ' < ' + TH.HIGH : '1·2등 차이 ' + margin + ' < ' + TH.MARGIN) + ' → AI'; }
    else reason = '낮음: 점수 ' + top.score + ' < ' + TH.MID + ' → AI';
    const out = { decision, level, score: top.score, margin, reason, id: top.id, cat: top.f.cat, client: cl, top: res.slice(0, 3).map(r => ({ id: r.id, score: r.score, flags: r.flags })) };
    // 판별 처리: 이 판에 없는 FAQ 이면 바로 답하지 않고 AI 로(가까운 FAQ 힌트도 주지 않음 — 다른 판의 사실이 섞이지 않게)
    if (top.f.x && top.f.x[cl] && level !== 'low') { out.decision = 'ai'; out.level = 'low'; out.reason = '이 판에 없음: ' + top.f.x[cl] + ' → AI'; out.clientNote = top.f.x[cl]; return out; }
    if (cl === 'unity' && decision === 'faq') { out.decision = 'ai'; out.level = 'mid'; out.reason = 'Unity판은 아직 값 대조 안 함 → AI'; out.hintId = top.id; return out; }
    const F = top.f.by && top.f.by[cl] ? top.f.by[cl] : top.f;
    if (decision === 'faq' && !F.a[who]) { out.decision = 'ai'; out.level = 'mid'; out.reason = '이 도우미의 FAQ 답이 없음 → AI'; out.hintId = top.id; return out; }
    if (decision === 'faq') { out.answer = F.a[who]; out.lineId = F.line[who]; out.companion = who; out.edition = top.f.by && top.f.by[cl] ? 'split' : top.f.x ? 'android' : 'common'; }
    if (decision === 'faq' && top.f.v && top.f.v[who] && top.f.v[who].length) {   // 변형 돌려 쓰기(결제 드립): 동행·FAQ별 차례 1→2→…→1, 같은 줄 연달아 안 나옴
      const vs = top.f.v[who], k = who + '|' + top.id, n = (TURN[k] || 0) % vs.length; TURN[k] = n + 1;
      out.answer = vs[n]; out.lineId = top.f.vline[who][n]; out.variant = n + 1; out.variants = vs.length;
    }
    else if (level === 'mid') out.hintId = top.id;
    return out;
  }
  /* ---- 길(route): 'faq'(확실, 0원) | 'ai'(애매·낮음 → 유료 AI, 하루 상한에 셈). FAQ·매처는 유료 방자·방년이 전용.
     (12-10 오너 정정) 아전·책사·주모는 질문을 받지 않음 → 그 도우미용 답·폴백 풀·route 'fallback' 은 비활성(FREE_ENABLED=false, 지우지 않고 남겨 둠).
     opts.entitled === false(14세 미만·AI 끔 등)이면 route 는 그대로 'ai' 지만 r.aiBlocked = true — 화면은 AI 를 부르지 말고 고르기 대사로 돌림 */
  const PAID = ['bangja', 'bangnyeon'], FREE = ['ajeon', 'chaeksa', 'jumo'], FREE_ENABLED = false;
  const HELPERS = FREE_ENABLED ? PAID.concat(FREE) : PAID;
  /* 동행 이름 우선 규칙(12-10 master): 「방년이 알아?」「방자 아니?」는 STOP 이 이름을 지우기 전에 잡아 「서로 모름」 FAQ 로.
     - 다른 동행 이름이 나오면 → 그 이름의 「서로 모름」 FAQ (모른다는 답)
     - 자기 이름 + 묻는 말(알아·누구·어디·불러·친해…) → 같은 FAQ (자기 소개 답). 자기 이름 부름말(방자야 …)은 그대로 보통 매칭
     - 바꾸기 뜻(바꿔·바꿀·고르·선택·끄·켜)이 있으면 이 규칙을 쓰지 않음 → faq_006(바꾸기) 쪽 보통 매칭 */
  const NAME_RE = [['bangnyeon', /방년이|방녀니|방년/], ['bangja', /방자|방쟈/]];
  const CHANGE_RE = /바꿔|바꾸|바꿀|바뀌|교체|고르|골라|선택|끄는|끄기|켜/;
  const ASK_RE = /^(이라고|라고|이라는|라는|이란|란|이|는|은|가|도|랑|하고|를|을|요|씨|\s?형|\s?오빠|\s?누나|\s?언니|\s?님)?\s*(알|아는|모르|누구|어디|불러|부르|친해|친하|소개|본\s?적|봤|보고\s?싶|뭐\s?해|뭐하|같이|오두막|더\s|있어|있니|있냐|아니|아냐|몰라|만나)/;
  function nameRule(text, who) {
    const raw = String(text || '');
    if (CHANGE_RE.test(raw)) return null;
    for (const [nm, re] of NAME_RE) {
      const m = raw.match(re); if (!m) continue;
      const after = raw.slice(m.index + m[0].length), other = nm !== who;
      if (!other && /^(야|아)(\s|[,.!?~]|$)/.test(after)) continue;   // 자기 이름 부름말
      if (other || ASK_RE.test(after)) return nm;
    }
    return null;
  }
  /* 모르는 사람 규칙(12-10 오너): 「페눌티모」(오타·줄임 포함)를 물으면 「모르는 사람」 FAQ(faq_208). 페널티·패널티(널·늘 아닌 「널」)는 안 잡음 */
  const PENUL_RE = /[페패]\s?[눌늘뉼]\s?[티띠]\s?(모|머|무|뫼)|(^|\s)[페패][눌늘뉼](?=\s|$|[이은는아을를?!.,~])/;
  function match(text, companion, data, client, opts) {
    const o = Object.assign({ entitled: true }, opts || {});
    let r = null;
    const who0 = HELPERS.includes(companion) ? companion : 'bangja';
    const nr = nameRule(text, who0);
    if (nr) {
      if (data) build(data); else if (!IDX) build((typeof FAQ_DATA !== 'undefined') ? FAQ_DATA : (typeof self !== 'undefined' && self.FAQ_DATA));
      const f = IDX.data.faq.find(f => f.sub === '서로 모름' && f.k === 'other_' + nr);
      if (f) {
        const cl = CLIENTS.includes(client) ? client : 'android';
        r = { decision: 'faq', level: 'high', score: 1, margin: 1, reason: '동행 이름 규칙: ' + nr, id: f.id, cat: f.cat, client: cl, top: [{ id: f.id, score: 1, flags: [] }], nameRule: nr };
        if (cl === 'unity') { r.decision = 'ai'; r.level = 'mid'; r.reason = 'Unity판은 아직 값 대조 안 함 → AI'; r.hintId = f.id; }
        else { const vs = f.v[who0], k = who0 + '|' + f.id, n = (TURN[k] || 0) % vs.length; TURN[k] = n + 1; r.answer = vs[n]; r.lineId = f.vline[who0][n]; r.variant = n + 1; r.variants = vs.length; r.companion = who0; r.edition = 'common'; }
      }
    }
    if (!r && PENUL_RE.test(String(text || ''))) {
      if (data) build(data); else if (!IDX) build((typeof FAQ_DATA !== 'undefined') ? FAQ_DATA : (typeof self !== 'undefined' && self.FAQ_DATA));
      const f = IDX.data.faq.find(f => f.k === 'stranger_penultimo');
      if (f) {
        const cl = CLIENTS.includes(client) ? client : 'android';
        r = { decision: 'faq', level: 'high', score: 1, margin: 1, reason: '모르는 사람 규칙: 페눌티모', id: f.id, cat: f.cat, client: cl, top: [{ id: f.id, score: 1, flags: [] }], special: 'penultimo' };
        if (cl === 'unity') { r.decision = 'ai'; r.level = 'mid'; r.reason = 'Unity판은 아직 값 대조 안 함 → AI'; r.hintId = f.id; }
        else { const vs = f.v[who0], k = who0 + '|' + f.id, n = (TURN[k] || 0) % vs.length; TURN[k] = n + 1; r.answer = vs[n]; r.lineId = f.vline[who0][n]; r.variant = n + 1; r.variants = vs.length; r.companion = who0; r.edition = 'common'; }
      }
    }
    if (!r) r = matchCore(text, companion, data, client);
    r.helper = HELPERS.includes(companion) ? companion : 'bangja';
    r.route = r.decision === 'faq' ? 'faq' : 'ai';
    if (r.route === 'ai' && !o.entitled) r.aiBlocked = true;
    return r;
  }  /* 결제 직후 첫 만남 인사: 결제 드립 FAQ(sub '결제 드립')의 다음 변형을 같은 차례로 꺼냄 */
  function firstMeet(companion, data) {
    if (data) build(data); else if (!IDX) build((typeof FAQ_DATA !== 'undefined') ? FAQ_DATA : (typeof self !== 'undefined' && self.FAQ_DATA));
    const who = HELPERS.includes(companion) ? companion : 'bangja';
    const f = IDX.data.faq.find(f => f.sub === '결제 드립' && f.v); if (!f) return null;
    const vs = f.v[who], k = who + '|' + f.id, n = (TURN[k] || 0) % vs.length; TURN[k] = n + 1;
    return { answer: vs[n], lineId: f.vline[who][n], variant: n + 1, id: f.id, companion: who };
  }
  const turnState = () => Object.assign({}, TURN), setTurnState = o => { for (const k in TURN) delete TURN[k]; Object.assign(TURN, o || {}); };
  return { match, firstMeet, turnState, setTurnState, build, norm, canon, tokens, TH, HELPERS, PAID, FREE, _grams: grams };
});
