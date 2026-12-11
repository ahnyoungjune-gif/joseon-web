# qsys.src.js + i18n(ko·en texts.py + i18n_tr/*.json + names.json + 묶음 글) -> web/quest_sys1209.js, 직업 일감 문서 -> web/qjobs/<언어>/<직업>.js
import json, os, glob, sys, hashlib, shutil
here = os.path.dirname(os.path.abspath(__file__)); web = os.path.dirname(here)
sys.path.insert(0, here); import texts
T = {'ko': texts.KO, 'en': texts.EN}
for f in sorted(glob.glob(os.path.join(here, 'i18n_tr', '*.json'))):
    T[os.path.splitext(os.path.basename(f))[0]] = json.load(open(f, encoding='utf-8'))
names = json.load(open(os.path.join(here, 'names.json'), encoding='utf-8'))
for l, d in names.items():
    if l in T: T[l].update(d)
# 묶음(인연·큰 줄기) 글: ko = jobdraft/_bundles.json, 다른 언어 = jobdraft_tr/<언어>/_bundles.json (있을 때만)
def bundles(path, lang):
    if os.path.exists(path):
        for b, d in json.load(open(path, encoding='utf-8')).items():
            for k, v in d.items(): T.setdefault(lang, {})[k + '_' + b] = v
bundles(os.path.join(here, 'jobdraft', '_bundles.json'), 'ko')
for f in sorted(glob.glob(os.path.join(here, 'jobdraft_tr', '*', '_bundles.json'))): bundles(f, os.path.basename(os.path.dirname(f)))
# 직업 문서
docs = {}
for f in sorted(glob.glob(os.path.join(here, 'jobdraft', '[a-z]*.json'))):
    d = json.load(open(f, encoding='utf-8')); docs[d['job']] = d
# 12/09 v2 원고(jobdraft_v2/<직업>.json): 템플릿마다 c(장 번호). 있으면 그 직업은 v2 가 v1 을 덮어쓴다(엔진이 장마다 그 장 템플릿만 씀). 원고가 없는 직업(farmer 등)도 파일만 생기면 자동으로 켜짐.
v2jobs = {}
for f in sorted(glob.glob(os.path.join(here, 'jobdraft_v2', '[a-z]*.json'))):
    try: d = json.load(open(f, encoding='utf-8'))
    except Exception as e: print('! v2 JSON 오류', os.path.basename(f), e); continue
    TL = d.get('templates') or []
    if d.get('job') != os.path.basename(f)[:-5] or not TL or any(not isinstance(t.get('c'), (int, float)) for t in TL):
        print('! v2 건너뜀(job 이름 불일치·템플릿 없음·c 없음)', os.path.basename(f)); continue
    docs[d['job']] = d; v2jobs[d['job']] = [t.get('id') for t in TL]
# 12/10: 쓸 언어만 지정(기본 ko): `python build.py [언어 ...]`. 지정한 언어 폴더만 지우고 다시 쓰며 다른 언어 폴더는 건드리지 않는다.
LANGS_OUT = [x for x in sys.argv[1:] if not x.startswith('-')] or ['ko']
qj = os.path.join(web, 'qjobs')
for _l in LANGS_OUT: shutil.rmtree(os.path.join(qj, _l), ignore_errors=True)
n_files = 0; h = hashlib.md5(); skipped_tr = []
def emit(lang, job, d):
    global n_files
    os.makedirs(os.path.join(qj, lang), exist_ok=True)
    body = json.dumps(d, ensure_ascii=False, separators=(',', ':')); h.update(body.encode('utf-8'))
    open(os.path.join(qj, lang, job + '.js'), 'w', encoding='utf-8', newline='\n').write('(window.__QJ1209=window.__QJ1209||{})["%s/%s"]=%s;\n' % (lang, job, body)); n_files += 1
if 'ko' in LANGS_OUT:
    for job, d in docs.items(): emit('ko', job, d)
for f in sorted(glob.glob(os.path.join(here, 'jobdraft_tr', '*', '[a-z]*.json'))):
    lang = os.path.basename(os.path.dirname(f)); d = json.load(open(f, encoding='utf-8'))
    if lang not in LANGS_OUT: continue
    j = d.get('job')
    if j in v2jobs and [t.get('id') for t in (d.get('templates') or [])] != v2jobs[j]: skipped_tr.append(lang + '/' + j); continue   # v2 와 틀 순서·수가 다른 옛 번역은 안 씀(언어 바꿀 때 틀 번호가 어긋나지 않게) → 한국어 v2 로 대체
    if j in docs: emit(lang, j, d)
qjv = h.hexdigest()[:8]
src = open(os.path.join(here, 'qsys.src.js'), encoding='utf-8').read(); assert '/*I18N*/null' in src
out = src.replace('/*I18N*/null', json.dumps(T, ensure_ascii=False, separators=(',', ':'))).replace('/*JOBQJOBS*/[]', json.dumps(sorted(docs), separators=(',', ':'))).replace('/*QJV*/', qjv)
open(os.path.join(web, 'quest_sys1209.js'), 'w', encoding='utf-8', newline='\n').write(out)
print('ok', len(out), 'langs', len(T), '직업 문서', len(docs), 'qjobs 파일', n_files, 'v', qjv)
print('v2 직업', len(v2jobs), sorted(v2jobs), '· 건너뛴 옛 번역', len(skipped_tr))
