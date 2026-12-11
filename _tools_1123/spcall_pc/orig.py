# -*- coding: utf-8 -*-
r"""11/25 생물 카드 울음소리: 위키미디어 공용(Commons)에서 게임에 써도 되는 녹음(퍼블릭 도메인·CC0·CC BY·CC BY-SA)을 찾아
받고, 7초 안쪽으로 잘라 소리 크기를 맞춰 mp3 로 만든다. 출처·저작자·라이선스는 credits 파일에 남긴다(크레딧 표기용).

  python sp_calls_1125.py search      # 후보 찾기 → calls_cand.json (받지 않음)
  python sp_calls_1125.py get         # 고른 후보 받기·다듬기 → out\<id>.mp3, calls_credits.json
  python sp_calls_1125.py deploy      # 웹 두 곳 snd\sp_call\, 유니티 Resources\sp_call\ 로 복사
식물(k=p)과 울음이 사실상 없는 생물은 SKIP 에 둔다."""
import os, sys, json, re, time, shutil, subprocess, urllib.parse, urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, 'raw'); OUT = os.path.join(HERE, 'out')
CAND = os.path.join(HERE, 'calls_cand.json'); PICK = os.path.join(HERE, 'calls_pick.json'); CRED = os.path.join(HERE, 'calls_credits.json')
WEBS = [r'C:\ai game\web\snd\sp_call', r'C:\game project\조선입지전\snd\sp_call']
UNI = r'C:\ai game\unity\JoseonArenaUnity\Assets\MallangPort\Resources\sp_call'
FF = shutil.which('ffmpeg') or r'C:\Users\Administrator\Downloads\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe'
API = 'https://commons.wikimedia.org/w/api.php'
UA = 'JoseonGameDev/1.0 (game sound credits; contact via commons)'
MAX_SEC = 7.0            # 카드에서 한 번 들려줄 길이
MIN_SRC_SEC = 0.8        # 너무 짧은 녹음(발음 파일 등) 거르기
MAX_SRC_SEC = 900
LOUD = 'loudnorm=I=-18:TP=-2:LRA=11'
OK_LIC = re.compile(r'^(public domain|pd|cc0|cc[- ]by(-sa)?[- ]?\d|cc by(-sa)? \d)', re.I)
BAD_TITLE = re.compile(r'(^File:LL-Q|^File:[A-Z][a-z]{1,2}(-[a-z]{2})?-|pronunc|speech|song by|orchestra|band|rag|music|piano|choir|anthem|interview|podcast|spoken|wikipedia|audiobook|lecture|president|remarks|dpla|news|radio|game|team|baseball|football|\.mid$)', re.I)
CALL_WORDS = re.compile(r'(call|calls|roar|growl|song|sing|vocal|voice|bark|howl|bellow|grunt|cry|scream|hoot|squeal|snort|hiss|chirp|trumpet|whinny|neigh|bleat|sound|noise|click|purr|moo|bray|honk|quack|whistle|drum)', re.I)

# id: (학명, 영어 검색어)  — 식물·소리 없는 것은 SKIP
SCI = {
 'gangchi': ('Zalophus japonicus', 'sea lion'), 'tiger': ('Panthera tigris altaica', 'tiger'), 'leopard': ('Panthera pardus orientalis', 'leopard'),
 'moonbear': ('Ursus thibetanus', 'black bear'), 'otter': ('Lutra lutra', 'otter'), 'goral': ('Naemorhedus caudatus', 'goral'),
 'muskdeer': ('Moschus moschiferus', 'musk deer'), 'crane': ('Grus japonensis', 'red-crowned crane'), 'spoonbill': ('Platalea minor', 'spoonbill'),
 'stork': ('Ciconia boyciana', 'stork'), 'jindo': ('Jindo dog', 'dog bark'), 'sapsal': ('Sapsali', 'dog bark'), 'jejuhorse': ('Jeju horse', 'horse whinny'),
 'roe': ('Capreolus pygargus', 'roe deer'), 'woodpecker': ('Dryocopus javensis', 'woodpecker'), 'longhorn': ('Callipogon relictus', 'beetle'),
 'vulture': ('Aegypius monachus', 'vulture'), 'mandarin': ('Aix galericulata', 'mandarin duck'), 'seal': ('Phoca largha', 'seal'),
 'graywhale': ('Eschrichtius robustus', 'gray whale'), 'ogolgye': ('rooster crowing', 'rooster'), 'leopardcat': ('Prionailurus bengalensis', 'leopard cat'),
 'wolf': ('Canis lupus', 'wolf howl'), 'fox': ('Vulpes vulpes', 'red fox'), 'amurleopard': ('Panthera pardus orientalis', 'leopard'),
 'brownbear': ('Ursus arctos', 'brown bear'), 'reindeer': ('Rangifer tarandus', 'reindeer'), 'lynx': ('Lynx lynx', 'lynx'),
 'takhi': ('Equus przewalskii', 'horse whinny'), 'gazelle': ('Procapra gutturosa', 'gazelle'), 'goldeagle': ('Aquila chrysaetos', 'golden eagle'),
 'bactrian': ('Camelus bactrianus', 'camel'), 'panda': ('Ailuropoda melanoleuca', 'giant panda'), 'goldmonkey': ('Rhinopithecus roxellana', 'snub-nosed monkey'),
 'redpanda': ('Ailurus fulgens', 'red panda'), 'alligator': ('Alligator sinensis', 'alligator'), 'davidsdeer': ('Elaphurus davidianus', 'deer'),
 'peacock': ('Pavo muticus', 'peafowl'), 'gibbon': ('Hylobates', 'gibbon'), 'chinatiger': ('Panthera tigris', 'tiger'),
 'snowleopard': ('Panthera uncia', 'snow leopard'), 'yak': ('Bos grunniens', 'yak'), 'chiru': ('Pantholops hodgsonii', 'antelope'),
 'formosamonkey': ('Macaca cyclopis', 'macaque'), 'macaque': ('Macaca fuscata', 'japanese macaque'), 'sikadeer': ('Cervus nippon', 'sika deer'),
 'serow': ('Capricornis crispus', 'serow'), 'ibis': ('Nipponia nippon', 'crested ibis'), 'tanuki': ('Nyctereutes procyonoides', 'raccoon dog'),
 'elephant': ('Elephas maximus', 'asian elephant'), 'waterbuffalo': ('Bubalus bubalis', 'water buffalo'), 'orangutan': ('Pongo', 'orangutan'),
 'komodo': ('Varanus komodoensis', 'komodo dragon'), 'tarsier': ('Carlito syrichta', 'tarsier'), 'proboscis': ('Nasalis larvatus', 'proboscis monkey'),
 'rhino': ('Rhinoceros unicornis', 'rhinoceros'), 'bengaltiger': ('Panthera tigris tigris', 'tiger'), 'asianlion': ('Panthera leo persica', 'lion'),
 'oryx': ('Oryx leucoryx', 'oryx'), 'dromedary': ('Camelus dromedarius', 'camel'), 'afelephant': ('Loxodonta africana', 'african elephant'),
 'lion': ('Panthera leo', 'lion roar'), 'giraffe': ('Giraffa camelopardalis', 'giraffe'), 'zebra': ('Equus quagga', 'zebra'),
 'gorilla': ('Gorilla beringei', 'gorilla'), 'chimp': ('Pan troglodytes', 'chimpanzee'), 'hippo': ('Hippopotamus amphibius', 'hippopotamus'),
 'lemur': ('Lemur catta', 'ring-tailed lemur'), 'okapi': ('Okapia johnstoni', 'okapi'), 'cheetah': ('Acinonyx jubatus', 'cheetah'),
 'afpenguin': ('Spheniscus demersus', 'african penguin'), 'nilecroc': ('Crocodylus niloticus', 'crocodile'), 'ostrich': ('Struthio camelus', 'ostrich'),
 'shoebill': ('Balaeniceps rex', 'shoebill'), 'wisent': ('Bison bonasus', 'bison'), 'ibex': ('Capra ibex', 'ibex'),
 'puffin': ('Fratercula arctica', 'puffin'), 'reddeer': ('Cervus elaphus', 'red deer'), 'iberlynx': ('Lynx pardinus', 'iberian lynx'),
 'barbary': ('Macaca sylvanus', 'barbary macaque'), 'monkseal': ('Monachus monachus', 'monk seal'), 'baikalseal': ('Pusa sibirica', 'seal'),
 'polarbear': ('Ursus maritimus', 'polar bear'), 'walrus': ('Odobenus rosmarus', 'walrus'), 'sable': ('Martes zibellina', 'sable'),
 'bison': ('Bison bison', 'american bison'), 'grizzly': ('Ursus arctos horribilis', 'grizzly bear'), 'baldeagle': ('Haliaeetus leucocephalus', 'bald eagle'),
 'condor': ('Gymnogyps californianus', 'california condor'), 'beaver': ('Castor canadensis', 'beaver'), 'manatee': ('Trichechus manatus', 'manatee'),
 'quetzal': ('Pharomachrus mocinno', 'resplendent quetzal'), 'sloth': ('Bradypus', 'sloth'), 'jaguar': ('Panthera onca', 'jaguar'),
 'toucan': ('Ramphastos toco', 'toucan'), 'capybara': ('Hydrochoerus hydrochaeris', 'capybara'), 'llama': ('Lama glama', 'llama'),
 'andescondor': ('Vultur gryphus', 'andean condor'), 'tortoise': ('Chelonoidis', 'galapagos tortoise'), 'iguana': ('Amblyrhynchus cristatus', 'marine iguana'),
 'kangaroo': ('Osphranter rufus', 'kangaroo'), 'koala': ('Phascolarctos cinereus', 'koala'), 'platypus': ('Ornithorhynchus anatinus', 'platypus'),
 'emu': ('Dromaius novaehollandiae', 'emu'), 'tasdevil': ('Sarcophilus harrisii', 'tasmanian devil'), 'cassowary': ('Casuarius casuarius', 'cassowary'),
 'kiwi': ('Apteryx', 'kiwi bird'), 'nene': ('Branta sandvicensis', 'nene goose'), 'saola': ('Pseudoryx nghetinhensis', 'saola'),
 'malaytapir': ('Tapirus indicus', 'tapir'), 'gorani': ('Hydropotes inermis', 'water deer'), 'iriomote': ('Chelonia mydas', 'sea turtle'),
}
SKIP = {'geumgang', 'koreanfir', 'jejucherry', 'rafflesia', 'baobab', 'sequoia',   # 식물
        'monarch', 'axolotl', 'longhorn'}                                          # 소리를 거의 안 냄

def api(params):
    q = API + '?' + urllib.parse.urlencode(dict(params, format='json'))
    req = urllib.request.Request(q, headers={'User-Agent': UA})
    for k in range(4):
        try:
            with urllib.request.urlopen(req, timeout=40) as r: return json.load(r)
        except Exception as e:
            time.sleep(3 + 4 * k)
    return {}

def search(term, n=25):
    d = api({'action': 'query', 'generator': 'search', 'gsrnamespace': 6, 'gsrsearch': term + ' filetype:audio', 'gsrlimit': n,
             'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size|mediatype|mime',
             'iiextmetadatafilter': 'LicenseShortName|Artist|Credit|ImageDescription'})
    out = []
    for p in (d.get('query', {}).get('pages', {}) or {}).values():
        ii = (p.get('imageinfo') or [{}])[0]; md = ii.get('extmetadata', {})
        lic = (md.get('LicenseShortName', {}) or {}).get('value', '')
        out.append({'title': p.get('title', ''), 'url': ii.get('url', ''), 'page': ii.get('descriptionurl', ''), 'lic': lic,
                    'artist': re.sub('<[^>]+>', '', (md.get('Artist', {}) or {}).get('value', '')).strip(),
                    'dur': ii.get('duration') or 0, 'size': ii.get('size', 0), 'mime': ii.get('mime', '')})
    return out

def score(c, sci, en):
    t = c['title'].lower()
    s = 0
    if sci.lower() in t: s += 6
    elif sci.split()[0].lower() in t: s += 3
    if en.split()[0].lower() in t: s += 3
    if CALL_WORDS.search(t): s += 3
    if 'xeno-canto' in t or re.search(r'\bxc\d+', t): s += 1
    if c['dur'] and c['dur'] > 120: s -= 2
    return s

def do_search():
    D = json.load(open(os.path.join(HERE, '..', 'sp1124', 'species1124.json'), encoding='utf-8'))
    res = json.load(open(CAND, encoding='utf-8')) if os.path.exists(CAND) else {}   # 이어 하기
    pk = os.path.join(HERE, '..', 'sp1000', 'sp_pick.json')
    if os.path.exists(pk):   # 1125 새 880종: 학명·영어 이름
        for x in json.load(open(pk, encoding='utf-8')): SCI.setdefault(x['id'], (x['sci'], x['en'].lower()))
    for s in D['sp']:
        k = s['id']
        if k in SKIP or s.get('k') == 'p' or k not in SCI or k in res: continue
        sci, en = SCI[k]
        seen, cands = set(), []
        for term in [f'"{sci}"', f'{sci} call', f'{en} call', f'{en} sound', f'{en} roar']:
            for c in search(term):
                if c['title'] in seen: continue
                seen.add(c['title'])
                if BAD_TITLE.search(c['title']) or not OK_LIC.search(c['lic'] or ''): continue
                if c['dur'] and (c['dur'] < MIN_SRC_SEC or c['dur'] > MAX_SRC_SEC): continue
                c['score'] = score(c, sci, en)
                t = c['title'].lower()
                hit_sci = sci.lower() in t or (len(sci.split()) > 1 and sci.split()[0].lower() in t and sci.split()[1].lower() in t)
                hit_en = en.lower() in t and CALL_WORDS.search(t)
                if hit_sci or hit_en: cands.append(c)
            time.sleep(0.4)
        cands.sort(key=lambda c: -c['score'])
        res[k] = cands[:6]
        print(k, len(cands), (cands[0]['title'] + ' | ' + cands[0]['lic']) if cands else '-', flush=True)
        json.dump(res, open(CAND, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(res, open(CAND, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('search done', sum(1 for v in res.values() if v), '/', len(res))

def dl(url, dst):
    for k in range(6):   # 위키미디어는 너무 빨리 받으면 429 — 천천히
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=120) as r, open(dst + '.part', 'wb') as f: shutil.copyfileobj(r, f)
            os.replace(dst + '.part', dst); time.sleep(8); return
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(60 * (k + 1))
    raise RuntimeError('429 계속')

def loudest_start(src, win=MAX_SEC):
    """녹음에서 가장 소리가 큰 구간의 시작초(1초 단위 RMS)."""
    r = subprocess.run([FF, '-hide_banner', '-i', src, '-af', 'asetnsamples=n=22050,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level', '-ac', '1', '-ar', '22050', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='ignore')
    lv = [float(x) if x not in ('-inf', 'inf') else -120.0 for x in re.findall(r'RMS_level=(-?[\d.]+|-inf)', r.stdout + r.stderr)]
    if not lv: return 0.0
    w = max(1, int(win))
    best, bi = -1e9, 0
    for i in range(0, max(1, len(lv) - w + 1)):
        v = sum(lv[i:i + w]) / w
        if v > best: best, bi = v, i
    return float(bi)

def do_get():
    cand = json.load(open(CAND, encoding='utf-8'))
    pick = json.load(open(PICK, encoding='utf-8')) if os.path.exists(PICK) else {}
    os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    cred = json.load(open(CRED, encoding='utf-8')) if os.path.exists(CRED) else {}
    for k, cs in cand.items():
        if not cs: continue
        if k not in pick: continue   # 사람이 골라 둔 것만
        i = pick[k]
        if i is None or i < 0 or i >= len(cs): continue
        c = cs[i]
        ext = os.path.splitext(urllib.parse.urlparse(c['url']).path)[1] or '.ogg'
        raw = os.path.join(RAW, k + ext); dst = os.path.join(OUT, k + '.mp3')
        try:
            if not os.path.exists(raw): dl(c['url'], raw)
            st = loudest_start(raw)
            r = subprocess.run([FF, '-loglevel', 'error', '-y', '-ss', str(max(0.0, st - 0.3)), '-t', str(MAX_SEC), '-i', raw,
                                '-af', f'highpass=f=60,{LOUD},afade=t=in:d=0.08,afade=t=out:st={MAX_SEC - 0.6}:d=0.6',
                                '-ac', '1', '-ar', '44100', '-b:a', '64k', dst], capture_output=True, text=True)
            if r.returncode: print('ff fail', k, r.stderr[-200:]); continue
            cred[k] = {'file': c['title'], 'page': c['page'], 'artist': c['artist'], 'license': c['lic']}
            print('ok', k, c['title'], flush=True)
        except Exception as e:
            print('err', k, repr(e), flush=True)
    json.dump(cred, open(CRED, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('get done', len(cred))

def do_deploy():
    for d in WEBS + [UNI]:
        os.makedirs(d, exist_ok=True)
        for f in os.listdir(OUT):
            if f.endswith('.mp3'): shutil.copy2(os.path.join(OUT, f), os.path.join(d, f))
    ids = sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.mp3'))
    for d in WEBS: json.dump(ids, open(os.path.join(d, 'list.json'), 'w'))
    open(os.path.join(UNI, 'list.txt'), 'w').write('\n'.join(ids))
    shutil.copy2(CRED, os.path.join(WEBS[0], 'credits.json')); shutil.copy2(CRED, os.path.join(WEBS[1], 'credits.json'))
    print('deployed', len(ids))

if __name__ == '__main__':
    {'search': do_search, 'get': do_get, 'deploy': do_deploy}[sys.argv[1]]()
