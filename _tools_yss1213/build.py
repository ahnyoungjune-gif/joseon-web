# yss1213 빌드: 이순신 구국영웅전 100 퀘스트 (2026-12-13 사용자 지시 "이걸 넣어놔 모든 버전에 등록해놔")
#   원고: yi_sun_sin_100_quests-v2.json · 그림 프롬프트: yi_sun_sin_image_prompts.json (사용자가 준 파일, 고치지 않는다)
#   만드는 것:
#     ../yss1213_data.js      언어와 상관없는 자료(해·달·종류·조건·선택 효과·그림 자리·적)
#     ../yss1213/<lang>.js    글(26개 언어). 한국어는 원고에서, 나머지는 tx/<lang>.json(번역)에서
#     tx_ko.json              번역할 한국어 글 키 목록(번역자에게 주는 원본)
#   python3 _tools_yss1213/build.py
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); WEB = os.path.dirname(H)
LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar', 'hi', 'ms', 'nl', 'sv', 'cs', 'hu', 'fil', 'ro']
SRC = json.load(open(os.path.join(H, 'yi_sun_sin_100_quests-v2.json'), encoding='utf-8'))
PR = json.load(open(os.path.join(H, 'yi_sun_sin_image_prompts.json'), encoding='utf-8'))

# ---- 말하는 사람 → 키 (이름은 글로 번역) ----
WHO = {'이순신': 'yi', '추적자': 'tracker', '선조': 'seonjo', '광해군': 'gwanghae', '윤희순': 'yunhs', '정약용': 'jyy',
       '남자현': 'namjh', '통제영 후손': 'heir', '홍계훈': 'hgh', '장지연': 'jjy', '박승환': 'psh', '허위': 'hwi'}
WHO_SEX = {'yunhs': 'f', 'namjh': 'f'}
# ---- 원고의 역사 사건 이름 → events.js HEV id (경술국치는 1910 「국권 상실」 끝내기) ----
EV = {'을미사변': 'eulmi', '아관파천': 'agwan', '러일전쟁': 'ruso', '을사늑약': 'eulsa', '헤이그 특사와 고종 퇴위': 'haeijeok',
      '정미의병 진압': None, '경술국치': '@lost'}
CITY = {'한양': 'hanyang', '평양': 'pyeongyang', '개성': 'gaeseong'}
# ---- 전투마다 적(이름은 en.<키> 글) · 힘(우리 편 힘에 대한 비율) ----
#   ronin 낭인, thugs 무뢰배, spies 밀정, jparmy 일본군, patrol 기마 순찰대, russian 러시아 척후대, tracker 추적자 무리, fleet 수송선단(해전)
ENEMY = {
  'ronin':   {'key': 'wako', 'mix': {'shield': .5, 'spear': .3, 'bow': .2}, 'pow': 1.0},
  'thugs':   {'key': 'bandit', 'mix': {'spear': .4, 'shield': .3, 'bow': .3}, 'pow': 0.9},
  'spies':   {'key': 'wako', 'mix': {'shield': .4, 'bow': .4, 'spear': .2}, 'pow': 1.1},
  'jparmy':  {'key': 'garrison', 'owner': 'japan', 'mix': {'bow': .6, 'shield': .2, 'spear': .2}, 'pow': 1.4},
  'patrol':  {'key': 'garrison', 'owner': 'japan', 'mix': {'cav': .6, 'bow': .4}, 'pow': 1.4},
  'russian': {'key': 'garrison', 'owner': 'russia', 'mix': {'cav': .7, 'bow': .3}, 'pow': 1.4},
  'tracker': {'key': 'garrison', 'owner': 'japan', 'mix': {'bow': .5, 'spear': .3, 'shield': .2}, 'pow': 1.5},
  'fleet':   {'key': 'wako', 'mix': {'shield': .45, 'bow': .45, 'spear': .1}, 'pow': 1.4, 'naval': True},
}
BATTLE = {  # 퀘스트 id → [적 키, 힘 비율]
  'yi_004': ['ronin', .55], 'yi_016': ['ronin', .6], 'yi_022': ['jparmy', .65], 'yi_026': ['thugs', .6], 'yi_036': ['thugs', .65],
  'yi_048': ['tracker', .7], 'yi_054': ['russian', .7], 'yi_057': ['jparmy', .75], 'yi_058': ['tracker', .8], 'yi_064': ['spies', .7],
  'yi_066': ['jparmy', .8], 'yi_077': ['jparmy', .8], 'yi_083': ['patrol', .8], 'yi_086': ['jparmy', .85], 'yi_095': ['tracker', .9],
  'yi_096': ['fleet', .85]}
# ---- 글이 「합류했다」고 하는 사람은 실제로 동료(가신)로 들어온다 (설정 붕괴 막기) / 의병 별동대는 장정으로 ----
JOIN = {'yi_006': {'ret': 'yunhs'}, 'yi_024': {'ret': 'jyy'}, 'yi_028': {'ret': 'namjh'}, 'yi_088': {'raw': 200}}
RET = {'yunhs': {'sex': 'f', 'age': 34, 'st': {'str': 62, 'tac': 66, 'cha': 82, 'cra': 72}},
       'jyy':   {'sex': 'm', 'age': 32, 'st': {'int': 98, 'cra': 95, 'biz': 72, 'tac': 40}},
       'namjh': {'sex': 'f', 'age': 23, 'st': {'str': 58, 'tac': 72, 'spe': 88, 'cha': 76}}}
# ---- 그림: 퀘스트 → 프롬프트 id (프롬프트 22장, 같은 막 안에서 장면이 맞는 것) ----
IMG = {
  'act01_noryang': [1], 'act01_hanyang': [2, 3, 5, 6, 7, 8, 10], 'act01_pungdo': [4, 9],
  'act02_seonjo': [11, 13, 14, 17, 20], 'act02_gwanghwamun': [12, 15, 16, 18, 19],
  'act03_jemulpo': [22, 23, 24, 25, 26, 29], 'act03_wongudan': [21, 27, 28, 30],
  'act04_train': [32, 34, 35, 36, 38, 40], 'act04_warning': [31, 33, 37, 39],
  'act05_yangmuho': [41, 42, 43, 44, 45, 49, 50], 'act05_fog': [46, 47, 48],
  'act06_pyongyang': [51, 52, 53, 54, 55, 56, 59, 60], 'act06_ambush': [57, 58],
  'act07_jungmyeongjeon': [61, 62, 63, 64, 66, 68, 69], 'act07_flare': [65, 67, 70],
  'act08_smithy': [71, 72, 73, 74, 78], 'act08_namdaemun': [75, 76, 77, 79, 80],
  'act09_yangju': [81, 82, 83, 84, 85, 87, 90], 'act09_dongdaemun': [86, 88, 89],
  'act10_blockade': [91, 93, 94, 95, 96], 'act10_seonjo_bow': [92, 97, 98], 'act10_ending': [99, 100]}
Q2IMG = {}
for pid, ns in IMG.items():
    for n in ns: assert 'yi_%03d' % n not in Q2IMG, n; Q2IMG['yi_%03d' % n] = pid
assert len(Q2IMG) == 100 and set(Q2IMG.values()) == {p['id'] for p in PR['prompts']}

# ---- 게임 화면 글(한국어 원본). 짧은 이름표·숫자로 ----
UI = {
  'ui.journal': '난중일기', 'ui.main': '구국 과제', 'ui.by': '{y}.{m}까지', 'ui.left': '{n}달 남음', 'ui.trace': '추적',
  'ui.done_ok': '넘김', 'ui.done_ng': '놓침', 'ui.now': '지금', 'ui.none': '없음', 'ui.close': '닫기', 'ui.entries': '일기',
  'ui.c.city': '있을 곳', 'ui.c.hp': '체력', 'ui.c.wins': '이긴 싸움', 'ui.c.allies': '동료', 'ui.c.fame_inc': '명성 +',
  'ui.c.gold_inc': '재물 +', 'ui.c.tech_inc': '익힌 기술 +', 'ui.c.cities': '다스리는 고을',
  'ui.fx.gold': '재물', 'ui.fx.pop': '민심', 'ui.fx.fame': '명성', 'ui.fx.hp': '체력', 'ui.fx.trace': '추적', 'ui.fx.tech': '기술',
  'ui.reward': '명성 +{f} · 재물 +{g}냥', 'ui.pen': '벌', 'ui.next': '다음 구국 과제', 'ui.joined': '{n} 합류',
  'ui.history': '역사가 바뀌었다: {e}', 'ui.newtech': '새 기술: {n}',
  'ui.ambush': '추적자의 매복', 'ui.ambush_d': '추적이 {n}에 이르렀다. 일본 정보장교의 무리가 길을 막는다.',
  'ui.ambush_ok': '매복을 깨뜨렸다. 추적 −{n}', 'ui.ambush_ng': '겨우 몸을 뺐다. 체력 −{h} · 추적 −{n}',
  'ui.intro': '1894년, 노량의 바다에서 눈을 떴다. 구국 과제와 난중일기는 화면의 「난중일기」 단추에서 본다.',
  'ui.end.true': '진엔딩 · 노량의 새벽', 'ui.end.partial': '불씨 · 남겨진 난중일기', 'ui.end.fail': '국권 상실 · 꺼지지 않는 불씨',
  'ui.m.ok': '넘겼다', 'ui.m.ng': '넘기지 못했다', 'ui.win': '이겼다', 'ui.lose': '밀렸다',
  'en.ronin': '낭인 무리', 'en.thugs': '무뢰배', 'en.spies': '일본 밀정', 'en.jparmy': '일본군', 'en.patrol': '일본군 기마 순찰대',
  'en.russian': '러시아 척후대', 'en.tracker': '추적자 무리', 'en.fleet': '일본 수송선단',
  'job.yunhs': '안사람 의병장', 'job.jyy': '실학자 · 기술', 'job.namjh': '첩보',
}

# ---- 원고에 나오는 물건 중 게임에 없던 것(이름은 번역해 names_more.txt 로) · 값·종류는 item1212_more.js ----
ITEM_NAMES = {'hwapo': '화포', 'jukchang': '죽창', 'sochong': '소총', 'hwaseungchong': '화승총', 'chonggeom': '총검', 'girwe': '기뢰',
  'yeonmaktan': '연막탄', 'norisoe': '노리쇠', 'gokshik': '곡식', 'notsoe': '놋쇠', 'yeomcho': '염초', 'cheolpan': '철판', 'yangbok': '양복',
  'namaksin': '나막신', 'durumagi': '두루마기', 'dopo': '도포', 'sobok': '소복', 'somot': '솜옷', 'satgat': '삿갓', 'dorongi': '도롱이',
  'joyakseo': '조약서', 'sangso': '상소문', 'gyeokmun': '격문', 'gigidoseol': '기기도설'}

def esc_js(o): return json.dumps(o, ensure_ascii=False, separators=(',', ':'))

ko = dict(UI); data = []
for k, v in WHO.items(): ko['who.' + v] = k
for a in SRC['acts']:
    ko['act.%d' % a['act']] = a['title']
    for q in a['quests']:
        i = q['id']; P = 'q.' + i + '.'
        ko[P + 't'] = q['t']; ko[P + 'd'] = q['d']
        if q.get('diary'): ko[P + 'diary'] = q['diary']
        for f in ('ok', 'ng'):
            if q.get(f): ko[P + f] = q[f]
        e = {'id': i, 'act': a['act'], 'y': q['y'], 'm': q['m'], 'type': q['type'], 'img': Q2IMG[i], 'trace': q.get('trace', 0)}
        if q.get('dlg'):
            e['dlg'] = []
            for n, l in enumerate(q['dlg']):
                ko[P + 'dlg%d' % n] = l['txt']; e['dlg'].append(WHO[l['who']])
        if q.get('choices'):
            e['ch'] = []
            for n, c in enumerate(q['choices']):
                ko[P + 'c%d' % n] = c['txt']; e['ch'].append({'fx': c.get('fx', {}), **({'flag': c['flag']} if c.get('flag') else {})})
        if q.get('branch_text'):
            e['bt'] = list(q['branch_text'])
            for f, t in q['branch_text'].items(): ko[P + 'bt.' + f] = t
        if q.get('endings'):
            e['end'] = list(q['endings'])
            for f, t in q['endings'].items(): ko[P + 'end.' + f] = t
        if q.get('g'):
            g = dict(q['g'])
            if 'city' in g: g['city'] = CITY[g['city']]
            e['g'] = g
        if q.get('pen'): e['pen'] = q['pen']
        if q.get('branch'): e['br'] = q['branch']
        if q.get('ev'):
            ids = [EV[x.strip()] for x in q['ev'].split(',')]
            e['ev'] = [x for x in ids if x]
            ko[P + 'ev'] = q['ev']
        if i in BATTLE: e['foe'] = BATTLE[i]
        if i in JOIN: e['join'] = JOIN[i]
        data.append(e)
assert len(data) == 100 and all(e['type'] != 'battle' or 'foe' in e for e in data)

for k, v in ITEM_NAMES.items(): ko['item.' + k] = v
open(os.path.join(H, 'tx_ko.json'), 'w', encoding='utf-8').write(json.dumps(ko, ensure_ascii=False, indent=0))
names_rows = {k: {'ko': v} for k, v in ITEM_NAMES.items()}
hdr = '/* yss1213_data.js — 이순신 구국영웅전 100 퀘스트 자료(언어와 상관없음). _tools_yss1213/build.py 가 만든다. 손으로 고치지 말 것. */\n'
open(os.path.join(WEB, 'yss1213_data.js'), 'w', encoding='utf-8').write(
    hdr + 'window.YSS1213_DATA=' + esc_js({'q': data, 'enemy': ENEMY, 'ret': RET, 'who_sex': WHO_SEX, 'imgs': [p['id'] for p in PR['prompts']]}) + ';\n')
miss = []
for L in LANGS:
    if L == 'ko': tx = ko
    else:
        f = os.path.join(H, 'tx', L + '.json')
        if not os.path.exists(f): miss.append(L); continue
        tx = json.load(open(f, encoding='utf-8'))
        lack = [k for k in ko if not (isinstance(tx.get(k), str) and tx[k].strip())]
        if lack: print('!', L, '빠진 키', len(lack), lack[:5]); miss.append(L); continue
        tx = {k: tx[k] for k in ko}
        for k in ITEM_NAMES: names_rows[k][L] = tx['item.' + k]
        # {y}{m}{n}{f}{g}{h}{e} 자리표가 맞는지
        for k in ko:
            if sorted(re.findall(r'\{\w\}', ko[k])) != sorted(re.findall(r'\{\w\}', tx[k])): print('! 자리표', L, k); miss.append(L); break
        if L in miss: continue
    tx = {k: v for k, v in tx.items() if not k.startswith('item.')}
    open(os.path.join(WEB, 'yss1213', L + '.js'), 'w', encoding='utf-8').write(
        '/* yss1213/%s.js — 이순신 구국영웅전 글. _tools_yss1213/build.py 가 만든다. */\n(window.YSS1213_TX=window.YSS1213_TX||{})[%s]=%s;\n' % (L, json.dumps(L), esc_js(tx)))
# 물건 이름 26개 언어가 다 모이면 names_more.txt 줄을 만든다(넣기는 add_names.py)
if all(len(r) == len(LANGS) for r in names_rows.values()):
    open(os.path.join(H, 'names_rows.txt'), 'w', encoding='utf-8').write(''.join('|'.join([k] + [r[l].replace('|', '/') for l in LANGS]) + '\n' for k, r in names_rows.items()))
print('글 키', len(ko), '· 자료 퀘스트', len(data), '· 글 파일 없음:', ','.join(miss) or '없음')
sys.exit(1 if miss and '--strict' in sys.argv else 0)
