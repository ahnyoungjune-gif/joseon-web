import urllib.request, re
U = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'
for u in ['https://mixkit.co/free-sound-effects/lion/', 'https://mixkit.co/free-sound-effects/animals/', 'https://pixabay.com/sound-effects/search/lion%20roar/',
          'https://soundeffect-lab.info/sound/animal/']:
    try:
        s = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': U}), timeout=30).read().decode('utf-8', 'ignore')
        m = sorted(set(re.findall(r'https?://[\w./%-]+\.mp3', s)))
        print(u, len(s), len(m), m[:6])
    except Exception as e:
        print(u, 'ERR', e)
