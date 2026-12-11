import os,json,hashlib,shutil,datetime
from pathlib import Path
import psutil
psutil.Process().nice(psutil.BELOW_NORMAL_PRIORITY_CLASS)
ROOT=Path(__file__).resolve().parents[1];BASE=Path(os.environ['TEMP'])/'techvid'/'real_animals_v6'
records=json.loads((BASE/'protected_before.json').read_text(encoding='utf-8'));changed=[]
for path,r in records.items():
    p=Path(path)
    if not p.exists() or p.stat().st_size!=r['size'] or p.stat().st_mtime_ns!=r['mtime_ns']:changed.append(path);continue
    if 'sha256' in r and hashlib.file_digest(p.open('rb'),'sha256').hexdigest()!=r['sha256']:changed.append(path)
assert not changed,changed
for source_copy in (BASE/'source').glob('*.glb'):
    original=ROOT.parent.parent/'총대장모델'/'trellis'/source_copy.name
    assert hashlib.file_digest(source_copy.open('rb'),'sha256').hexdigest()==hashlib.file_digest(original.open('rb'),'sha256').hexdigest(),source_copy.name
inventory=json.loads((ROOT/'_review'/'v413'/'animal_video_inventory.json').read_text(encoding='utf-8'))
assert inventory['count']==28
for name,digest in inventory['source_sha256'].items():assert hashlib.file_digest((BASE.parent/name).open('rb'),'sha256').hexdigest()==digest,name
report=json.loads((BASE/'model_report.json').read_text(encoding='utf-8'));assert len(report)==7
qa=json.loads((BASE/'asset_qa.json').read_text(encoding='utf-8'));assert qa['status']=='PASS'
for item in report:
    for ext in ('blend','glb'):assert Path(item[ext]).is_file() and Path(item[ext]).stat().st_size>1000
for f in ('real_animals_v6.png','animal_videos_v6.txt'):assert (ROOT/'_review'/f).stat().st_size>1000
resources=[json.loads(p.read_text()) for p in BASE.glob('*_resources.json')]
peaks={k:max(r[k] for r in resources) for k in ('cpu_max','gpu_max','memory_max')};assert max(peaks.values())<90,peaks
validation={'status':'stage_1_review_ready','protected_files_unchanged':len(records),'source_glb_and_artwork_sha256_verified':sum('sha256' in r for r in records.values()),'videos_rendered':0,'affected_video_ids':inventory['count'],'model_assets':7,'resources':peaks,'priority':'BELOW_NORMAL','CPU_threads':4,'GPU_rendering':False,'review_image':str(ROOT/'_review'/'real_animals_v6.png'),'model_directory':str(BASE),'visual_review':'Side/front, cattle grazing/walk, source comparison and small animal panels inspected'}
(ROOT/'_review'/'v413'/'validation.json').write_text(json.dumps(validation,ensure_ascii=False,indent=2),encoding='utf-8')
shutil.copy2(BASE/'model_report.json',ROOT/'_review'/'v413'/'model_report.json')
shutil.copy2(BASE/'asset_qa.json',ROOT/'_review'/'v413'/'asset_qa.json')
for p in (ROOT/'_fix').glob('v413_*.py'):shutil.copy2(p,BASE/p.name)
shutil.copy2(ROOT/'_fix'/'v413_asset_loader.py',BASE/'animal_assets_v6.py')
text=f'''# v4.13 동물 작업 사본 — 1단계

작업 폴더: {BASE}

- cattle_v6.blend / .glb: r_ox 작업 사본, 안장·다래·굴레·고삐·술 제거. 가려졌던 피부는 원본 비례에 맞춰 이어 붙이고 주변 털색을 복원했습니다.
- horse_v6.blend / .glb: r_horse 작업 사본, 장비 제거. 군사 3개 영상에서도 이 말 모델을 사용할 수 있습니다.
- pig_v6.blend / .glb: r_rhino의 몸·다리·머리를 변형. 뿔·장비 제거, 검은 털·코판·콧구멍·귀·말린 꼬리·갈라진 발굽 보완.
- hen_v6.blend / .glb: r_hawk 몸과 날개를 변형. 접힌 날개, 짧은 부리, 볏·육수, 적갈색 깃, 노란 발.
- silkworm_v6, bee_v6, fish_v6: 절차적 작은 동물 보완.

소·말 .blend에는 목/머리와 네 다리의 뼈대 및 보행 포즈용 액션이 들어 있습니다. 소는 풀 뜯기 포즈도 지원합니다. GLB는 서 있는 자세와 스킨 뼈대를 내보냈으며, 자세/동작 원본은 .blend에 보관합니다.

`animal_assets_v6.py`의 `animal_v6(kind, pose, location, scale)`을 이용하면 해당 컬렉션만 읽어 올 수 있습니다. 지원 pose는 standing, cattle의 grazing, cattle/horse의 walking입니다. 기존 models.py / models_v4.py / recipes_v4.py에는 설치하지 않았습니다. 2단계 지시 후 연결합니다.

원본은 source/에 읽기 전용 용도의 동일 사본으로 보관했습니다. 원본 폴더에는 저장하지 않았습니다. 검토 PNG와 28개 대상 목록은 codex_jobs/_review에 있습니다.

장비 아래 원래 피부 정보가 없는 곳은 원본 모델의 윤곽을 기준으로 복원한 면과 주변 색을 사용합니다. 소·말·돼지·닭은 원본 GLB에서 변형한 검토 모델이며, 이번 단계는 영상 교체나 최종 영상 품질 승인 단계가 아닙니다.

검증: 보호 파일 {len(records)}개 변경 없음. 영상 렌더 0개. 낮은 우선순위 / CPU 4스레드 / CPU 최고 {peaks['cpu_max']}% / GPU 최고 {peaks['gpu_max']}% / 메모리 최고 {peaks['memory_max']}%.
'''
(ROOT/'_review'/'v413'/'README.md').write_text(text,encoding='utf-8');(BASE/'README.md').write_text(text,encoding='utf-8')
print(json.dumps(validation,ensure_ascii=False))
if '--ready' in __import__('sys').argv:
    stamp=datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    with (ROOT/'progress.log').open('a',encoding='utf-8') as f:
        f.write(f'{stamp} VERIFIED v4.13 STAGE1 assets=7 video_ids=28 protected_files={len(records)} unchanged video_renders=0 CPU_max={peaks["cpu_max"]}% GPU_max={peaks["gpu_max"]}% memory_max={peaks["memory_max"]}%\n')
        f.write(f'{stamp} MODELS v4.13 READY\n')
