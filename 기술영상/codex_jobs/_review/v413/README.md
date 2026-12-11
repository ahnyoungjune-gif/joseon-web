# v4.13 동물 작업 사본 — 1단계

작업 폴더: C:\Users\ADMINI~1\AppData\Local\Temp\techvid\real_animals_v6

- cattle_v6.blend / .glb: r_ox 작업 사본, 안장·다래·굴레·고삐·술 제거. 가려졌던 피부는 원본 비례에 맞춰 이어 붙이고 주변 털색을 복원했습니다.
- horse_v6.blend / .glb: r_horse 작업 사본, 장비 제거. 군사 3개 영상에서도 이 말 모델을 사용할 수 있습니다.
- pig_v6.blend / .glb: r_rhino의 몸·다리·머리를 변형. 뿔·장비 제거, 검은 털·코판·콧구멍·귀·말린 꼬리·갈라진 발굽 보완.
- hen_v6.blend / .glb: r_hawk 몸과 날개를 변형. 접힌 날개, 짧은 부리, 볏·육수, 적갈색 깃, 노란 발.
- silkworm_v6, bee_v6, fish_v6: 절차적 작은 동물 보완.

소·말 .blend에는 목/머리와 네 다리의 뼈대 및 보행 포즈용 액션이 들어 있습니다. 소는 풀 뜯기 포즈도 지원합니다. GLB는 서 있는 자세와 스킨 뼈대를 내보냈으며, 자세/동작 원본은 .blend에 보관합니다.

`animal_assets_v6.py`의 `animal_v6(kind, pose, location, scale)`을 이용하면 해당 컬렉션만 읽어 올 수 있습니다. 지원 pose는 standing, cattle의 grazing, cattle/horse의 walking입니다. 기존 models.py / models_v4.py / recipes_v4.py에는 설치하지 않았습니다. 2단계 지시 후 연결합니다.

원본은 source/에 읽기 전용 용도의 동일 사본으로 보관했습니다. 원본 폴더에는 저장하지 않았습니다. 검토 PNG와 28개 대상 목록은 codex_jobs/_review에 있습니다.

장비 아래 원래 피부 정보가 없는 곳은 원본 모델의 윤곽을 기준으로 복원한 면과 주변 색을 사용합니다. 소·말·돼지·닭은 원본 GLB에서 변형한 검토 모델이며, 이번 단계는 영상 교체나 최종 영상 품질 승인 단계가 아닙니다.

검증: 보호 파일 1969개 변경 없음. 영상 렌더 0개. 낮은 우선순위 / CPU 4스레드 / CPU 최고 79.9% / GPU 최고 44.0% / 메모리 최고 68.5%.
