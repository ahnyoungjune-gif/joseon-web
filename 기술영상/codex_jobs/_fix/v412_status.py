import csv,json
from pathlib import Path
root=Path(__file__).resolve().parent.parent
review=root/'_review/v412'
status=json.loads((review/'status.json').read_text()) if (review/'status.json').exists() else {}
print('STAGED',sum(x['state']=='STAGED' for x in status.values()),'/19', 'FAIL',[(i,s['error'][:180]) for i,s in status.items() if s['state']=='FAIL'])
visual=json.loads((review/'visual_review.json').read_text(encoding='utf-8'))
print('VISUAL_PASS',sum(x['pass'] for x in visual.values()),'REPAIR',[i for i,x in visual.items() if not x['pass']])
print('\n'.join((review/'worker.log').read_text(encoding='utf-8').splitlines()[-3:]))
print('\n'.join((root/'progress.log').read_text(encoding='utf-8').splitlines()[-2:]))
rows=list(csv.DictReader((review/'resources.csv').open()))
print('MAX', {k:max(float(x[k]) for x in rows) for k in ('cpu_percent','gpu_percent','memory_percent')})
