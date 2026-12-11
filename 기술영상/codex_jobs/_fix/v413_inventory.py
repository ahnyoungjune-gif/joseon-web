import ast,os,json,sys,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];TEMP=Path(os.environ['TEMP'])/'techvid';BASE=TEMP/'real_animals_v6'
sys.path.insert(0,str(TEMP));from recipes_v4 import RECIPES
manifests=[]
for filename in ('manifest.json','manifest4.json'):
    data=json.loads((ROOT/filename).read_text(encoding='utf-8-sig'));manifests+=data['techs'] if isinstance(data,dict) else data
lookup={t['id']:t for t in manifests}
species={'cattle':'소','horse':'말','pig':'검은 재래돼지','hen':'닭','silk':'누에·고치','hive':'벌','insect':'곤충','aquarium':'물고기'}
rows=[]
for ident,t in lookup.items():
    subjects=RECIPES.get(ident,[]);animals=[(i+1,species[s],s) for i,s in enumerate(subjects) if s in species]
    if ident in ('mil_horse','mil_hbow','mil_mounted'):animals=[(i+1,'말',s) for i,s in enumerate(subjects)]
    if ident=='animal_1_2':animals=[(0,'누에','models.py:animal_1_2')]
    if ident=='animal_3_0':animals=[(0,'벌','models.py:animal_3_0')]
    if animals:
        assert (ROOT/'tech'/(ident+'.mp4')).exists(),ident
        rows.append({'id':ident,'name':t['name'],'animals':animals,'subjects':subjects,'video_unchanged':True})
lines=['# v4.13 — 2단계 대상: 동물이 실제 장면에 나오는 모든 영상',
       '# 1단계 목록만 작성. 영상/썸네일/대본/음성은 변경하지 않았음.',
       '# 근거: manifest.json + manifest4.json 전체, recipes_v4.py 전 항목, models.py 및 models_v4.py의 실제 생성 함수.',
       '# 군사 말: model_v410_military의 mil_horse / mil_hbow / mil_mounted 분기에서 model_animal(horse) 호출 확인.',
       '# stable/feed/dairy 등 동물 없이 시설·사료·유제품만 나오는 영상은 제외.',
       '# breed_silk는 고치를 포함하며 누에 개선 모델을 함께 준비. bio_1_2의 일반 곤충은 개선 벌 모델로 관찰 장면 구성 가능.',
       f'# 총 {len(rows)}개', '# id\t기술명\t동물\t장면 근거','']
for r in rows:
    lines.append('\t'.join([r['id'],r['name'],', '.join(dict.fromkeys(a[1] for a in r['animals'])), '; '.join(f'{a[0]}:{a[2]}' if a[0] else a[2] for a in r['animals'])]))
(ROOT/'_review'/'animal_videos_v6.txt').write_text('\n'.join(lines)+'\n',encoding='utf-8')
report={'count':len(rows),'manifest_ids_checked':len(lookup),'recipes_checked':len(RECIPES),'rows':rows,'source_sha256':{p.name:hashlib.file_digest(p.open('rb'),'sha256').hexdigest() for p in (TEMP/'models.py',TEMP/'models_v4.py',TEMP/'recipes_v4.py')}}
(ROOT/'_review'/'v413'/'animal_video_inventory.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'count':len(rows),'ids':[r['id'] for r in rows]},ensure_ascii=False))
