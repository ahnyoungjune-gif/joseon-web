# 키 150~230 · 몸무게 35~185 (항목 401) 도구

## 시험
`python _tools_hw1214/run_hw.py web|trial <index_ko.html 주소> <결과 폴더>` — 크롬 헤드리스, 소리 없음. 서버는 `node _tools_hw1214/serve.js <포트> <폴더>`.

## ± 단추 규칙 (세 판 같음)
누르는 순간 1, 누르고 있으면 0.6초 뒤부터 0.25초마다 5씩(초당 20). 웹 `title1126.js`, 체험판 `evnote1126.js` + `tb_992feb4b.js`, Unity `JStart.cs`.

## body3d — 원본은 `D:\ai game\_tools\basebody_1208`
| 파일 | 하는 일 |
|---|---|
| `weapon_key_offsets.json`, `wear1208.js` | 허리 칼 보정 값과 식(`weaponStep`). 체중·배 키, 허벅지와 윗몸이 접힌 정도를 씀 |
| `x11_dump.py` → `x11_fit.py` → `x11_rule.py` | 동작 자료 뽑기 → 값 찾기 → 파이썬 판 식 |
| `x10_hw_extremes.py` | `sword` = 칼 묻힘 재기, `render <폴더> <직업> 칼 <몸>` = 시트 그림 |
| `x13_cloth_fix.py` | 기생·주모 속자락, 포졸 허리띠. `outfit_final` → `outfit_final_401b` |
| `x14_gap_count.py`, `x12_*`, `x10_sheet.py` | 옷 틈 세기, 가까운 그림, 시트 |

`g1_outfits.py`(옷 다시 만들기)를 돌리면 `x13_cloth_fix.py`도 다시 돌린 뒤 내보내야 한다.

## patches
저장소 밖에 있는 체험판·Unity 파일의 12/14 수정 내용. 이미 적용돼 있고 기록용이다.