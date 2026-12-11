import os, re
R = r'C:\game project\_sfx'
keys = {'fire': r'fire|flame|burn', 'rain': r'rain', 'storm': r'storm|thunder|typhoon|hurricane', 'quake': r'earthquake|rumble|debris|collapse|rubble',
        'flood': r'flood|river|torrent|water.?rush', 'wind': r'wind|gust|blizzard', 'crowd': r'crowd|panic|scream|walla', 'cough': r'cough|sick',
        'court': r'court|palace|ceremony|gong|bell', 'war': r'battle|war|army|march', 'drum': r'drum', 'market': r'market|bazaar', 'sea': r'wave|ocean|sea', 'insect': r'cicada|cricket|insect', 'frost': r'ice|frost|cold'}
hits = {k: [] for k in keys}
n = 0
for d, _, fs in os.walk(R):
    for f in fs:
        if not f.lower().endswith(('.wav', '.mp3', '.ogg', '.flac')): continue
        n += 1; p = os.path.join(d, f); low = f.lower()
        for k, rx in keys.items():
            if re.search(rx, low) and len(hits[k]) < 12: hits[k].append((os.path.getsize(p) // 1024, p.replace(R, '')))
print('total', n)
for k, v in hits.items():
    print('==', k, len(v))
    for s, p in v: print('  ', s, 'KB', p[:150])
