# 11/26 사용자가 준 무료 효과음 사이트 목록(출처 표기 없이 상업 이용 가능: Mixkit·효과음 연구실·Pixabay) 중
# PC 에서 바로 받을 수 있는 Mixkit·효과음 연구실의 동물 소리 목록을 모은다 → sfxsite_items.json (제목·주소·사이트)
import urllib.request, re, json, html, time, os
U = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'
def get(u):
    for k in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': U}), timeout=40).read().decode('utf-8', 'ignore')
        except Exception as e: time.sleep(3)
    return ''
items = {}
# Mixkit: 카테고리 여러 개 × 쪽
CATS = ['animals', 'birds', 'bird', 'lion', 'tiger', 'wolf', 'dog', 'cat', 'horse', 'cow', 'insect', 'frog', 'monkey', 'elephant', 'bear', 'farm', 'owl', 'sheep', 'pig',
        'duck', 'chicken', 'rooster', 'goat', 'crow', 'seagull', 'whale', 'dolphin', 'snake', 'bee', 'cricket', 'cicada', 'eagle', 'hawk', 'parrot', 'donkey', 'deer', 'jungle', 'forest', 'nature', 'zoo', 'cheering', 'crowd', 'waterfall', 'temple', 'bell']
for c in CATS:
    for pg in range(1, 6):
        s = get(f'https://mixkit.co/free-sound-effects/{c}/' + (f'?page={pg}' if pg > 1 else ''))
        if not s: break
        found = 0
        # 한 항목: data-algolia-analytics-item-name / 제목 h2 + 그 뒤 preview mp3
        for m in re.finditer(r'item-grid-sfx-preview__meta.*?<h2[^>]*>(.*?)</h2>.*?(https://assets\.mixkit\.co/active_storage/sfx/\d+/\d+-preview\.mp3)', s, re.S):
            t = html.unescape(re.sub('<[^>]+>', '', m.group(1))).strip(); u = m.group(2)
            if u not in items: items[u] = {'site': 'mixkit', 'title': t, 'cat': c}; found += 1
        if not found:
            for m in re.finditer(r'(https://assets\.mixkit\.co/active_storage/sfx/(\d+)/\d+-preview\.mp3)', s):
                u = m.group(1)
                if u in items: continue
                i = s.rfind('<h2', 0, m.start()); t = html.unescape(re.sub('<[^>]+>', '', s[i:s.find('</h2>', i)])).strip() if i > 0 else ''
                items[u] = {'site': 'mixkit', 'title': t[-80:], 'cat': c}; found += 1
        if found == 0: break
        time.sleep(1)
print('mixkit', len(items))
# 효과음 연구실: 동물 쪽들(상대 주소 mp3)
base = 'https://soundeffect-lab.info'
for p in ['/sound/animal/', '/sound/animal/2.html', '/sound/animal/3.html', '/sound/animal/4.html']:
    s = get(base + p)
    for m in re.finditer(r'(?:href|src|data-src)="([^"]+\.mp3)"', s):
        u = m.group(1); u = u if u.startswith('http') else base + (u if u.startswith('/') else p.rsplit('/', 1)[0] + '/' + u)
        i = s.rfind('<', 0, m.start()); j = s.rfind('class="title', 0, m.start())
        seg = s[max(0, m.start() - 600):m.start()]; tt = re.findall(r'>([^<>]{2,40})<', seg)
        items[u] = {'site': 'soundeffect-lab', 'title': (tt[-1] if tt else '').strip(), 'cat': p}
    time.sleep(1)
json.dump(items, open(r'C:\ai game\web\_tools_1123\sfxsite_items.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('total', len(items))
for u, v in list(items.items())[:15]: print(v['site'], v['title'], u[-40:])
