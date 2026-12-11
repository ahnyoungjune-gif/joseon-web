import zipfile, re, os
R = r'C:\game project\_sfx\sonniss_gdc2024'
keys = {'fire': r'fire|flame|blaze', 'rain': r'rain', 'thunder': r'thunder|storm', 'quake': r'earthquake|rumble|collapse|rubble|debris', 'flood': r'flood|torrent|rapids|river',
        'wind': r'wind|gust|howl', 'crowd': r'crowd|panic|scream|walla', 'cough': r'cough', 'bell': r'temple bell|gong|bell', 'drum': r'drum', 'market': r'market|bazaar',
        'waves': r'wave|surf|ocean', 'insect': r'cicada|cricket|insect', 'frost': r'ice|frost|freez', 'cheer': r'cheer|applause', 'horse': r'horse|hoof', 'ship': r'ship|sail|creak'}
out = open(os.path.join(r'C:\ai game\web\_tools_1123', 'sonniss_list.txt'), 'w', encoding='utf-8')
for z in ('part1.zip', 'part2.zip'):
    p = os.path.join(R, z)
    try: names = zipfile.ZipFile(p).infolist()
    except Exception as e: out.write(f'{z} ERR {e}\n'); continue
    out.write(f'{z} {len(names)} files\n')
    for k, rx in keys.items():
        h = [i for i in names if re.search(rx, i.filename.lower()) and i.filename.lower().endswith(('.wav', '.mp3', '.flac', '.ogg'))]
        out.write(f'== {k} {len(h)}\n')
        for i in h[:10]: out.write(f'   {i.file_size // 1024}KB {i.filename[-140:]}\n')
out.close(); print('ok')
