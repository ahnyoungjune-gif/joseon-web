# -*- coding: utf-8 -*-
# 퀘스트 체계 스팀 업적 예비 등록: 감시_인계\스팀업적_전체_1209.md 에 「예비」 절, 스팀업적_퀘스트예비_1209.json, 그림요청_1207.md 맨 아래에 공통 업적 아이콘 10장.
import os, json, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import texts
JN = json.load(open(os.path.join(here, 'jobnames_ko.json'), encoding='utf-8'))
JE = {'chem':'Chemist','phys':'Physicist','eng':'Engineer','craft':'Fine craftsman','physio':'Physiologist','bio':'Biologist','animal':'Animal scientist','agri':'Agronomist','natural':'Naturalist','doctor':'Doctor','memory':'Perfect memory','none':'Powerless','thug':'Thug','conman':'Conman','parttime':'Part-timer','housewife':'Housewife','hostess':'Bar hostess','martial':'Martial artist','tiger':'Tiger hunter','sword':'Swordsman','taoist':'Taoist','boxer':'Boxer','fighter':'Brawler','wood':'Woodcutter','porter':'Porter','peddler':'Peddler','sailor':'Sailor','captain':'Captain','barowner':'Tavern owner','shop':'Shopkeeper','gambler':'Gambling host','lender':'Moneylender','singer':'Pansori singer','painter':'Painter','shaman':'Shaman','thief':'Night thief','police':'Police','monk':'Monk','haenyeo':'Haenyeo diver','cook':'Cook','interp':'Interpreter','trainer':'Beast tamer','swordsman':'Saber master'}
rows = []
for n in [10, 50, 100, 250, 500, 1000]:
    rows.append((f'ACH_QS_{n}', texts.KO['ach_total'].format(n=n), texts.EN['ach_total'].format(n=n), texts.KO['ach_total_d'].format(n=n), texts.EN['ach_total_d'].format(n=n), '폴링(3초, 퀘스트 체계 해결 수 + 시대 퀘스트 해결 수)', 'common'))
for n in [50, 100, 250]:
    rows.append((f'ACH_QT_{n}', texts.KO['ach_town'].format(n=n), texts.EN['ach_town'].format(n=n), texts.KO['ach_town_d'].format(n=n), texts.EN['ach_town_d'].format(n=n), '폴링(3초, 고을 일 해결 수)', 'common'))
rows.append(('ACH_QS_ALLKIND', texts.KO['ach_all'], texts.EN['ach_all'], texts.KO['ach_all_d'], texts.EN['ach_all_d'], '폴링(3초, 갈래 6종 각 1개 이상)', 'common'))
for j in JN:
    rows.append((f'ACH_QJ_{j}', texts.KO['ach_job'].format(job=JN[j]), texts.EN['ach_job'].format(job=JE.get(j, j)), texts.KO['ach_job_d'].format(job=JN[j]), texts.EN['ach_job_d'].format(job=JE.get(j, j)), '장 마무리 신호(10장 끝)', 'job'))
out = [dict(api=r[0], hidden=0, icon='ach/%s.jpg' % r[0], icon_gray='ach/%s_gray.jpg' % r[0], name_ko=r[1], name_en=r[2], desc_ko=r[3], desc_en=r[4], judge=r[5], kind=r[6], status='예비') for r in rows]
json.dump({'note': '퀘스트 체계(설계15b 12/09) 스팀 업적 예비. 이름·설명 18언어는 웹 quest_sys1209.js 안(Achv1207.register 로 등록됨). 스팀 등록 전에 tsv 로 합칠 것.', 'count': len(out), 'achievements': out}, open(r'D:\조선입지전_새프로젝트\감시_인계\스팀업적_퀘스트예비_1209.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
md_path = r'D:\조선입지전_새프로젝트\감시_인계\스팀업적_전체_1209.md'
md = open(md_path, encoding='utf-8').read()
mark = '\n## 예비: 퀘스트 체계 업적 (설계15b, 12/09)'
if mark in md: md = md[:md.index(mark)]
sec = mark + f'\n퀘스트 체계(`web\\quest_sys1209.js`)가 등록하는 업적 {len(out)}개. 위 119개와 별도, 스팀에 올릴 때 합침. 이름·설명 18언어는 웹 안에 있고(`Achv1207.register`), 예비 목록 JSON: `스팀업적_퀘스트예비_1209.json`.\n- 공통 10개(ally 그림 필요, 그림요청_1207.md 맨 아래): 해결 수 6, 고을 일 3, 갈래 두루 1.\n- 직업 완주 43개: 직업 그림(img/jobpt/daegam_직업.webp)을 코드로 그린 단청 원형틀에 넣은 256x256 jpg 이미 만듦 — `web\\ach_out_qj\\ACH_QJ_<직업>.jpg` 와 `_gray.jpg`, 훑어보기 `_sheet.jpg`. 새 그림 안 그림.\n\n| API | 이름(ko) | 설명(ko) | 판정 | 아이콘 |\n|---|---|---|---|---|\n'
for r in rows: sec += f'| `{r[0]}` | {r[1]} | {r[3]} | {r[5]} | {"ally" if r[6] == "common" else "코드 틀"} |\n'
open(md_path, 'w', encoding='utf-8').write(md.rstrip('\n') + '\n' + sec)
rq = r'D:\조선입지전_새프로젝트\감시_인계\그림요청_1207.md'; t = open(rq, encoding='utf-8').read(); mk = '\n## 12/09 설계15b 퀘스트 업적 아이콘 10장 (ally 순서 맨 뒤)'
if mk in t: t = t[:t.index(mk)]
names = [('ACH_QS_10', '퀘스트 10개: 두루마리 한 장과 붓'), ('ACH_QS_50', '50개: 두루마리 묶음과 먹'), ('ACH_QS_100', '100개: 쌓인 두루마리와 도장'), ('ACH_QS_250', '250개: 문서 궤짝과 봉인'), ('ACH_QS_500', '500개: 작은 서고와 금빛 도장'), ('ACH_QS_1000', '1000개: 거대한 서고와 용 문양 봉인'),
         ('ACH_QT_50', '고을 일 50개: 작은 마을 지붕들과 일꾼 하나'), ('ACH_QT_100', '100개: 번듯한 마을 거리와 일꾼들'), ('ACH_QT_250', '250개: 번성한 고을 전경과 깃발'), ('ACH_QS_ALLKIND', '갈래 두루: 여섯 가지 도구(붓·망치·열쇠·저울·부채·깃발)가 원을 이룸')]
sq = mk + '\n공통 업적 10장. 나무 디오라마 목각 화풍(기존 업적 목각과 같게), 글자 0, 스팀 규격 256x256 jpg 컬러·회색 각 1장(`ach/<API>.jpg`, `ach/<API>_gray.jpg`). 직업 완주 43개는 코드로 만들어 요청 안 함.\n'
for i, (a, d) in enumerate(names, 1): sq += f'{i}. `{a}` — {d}\n'
open(rq, 'w', encoding='utf-8').write(t.rstrip('\n') + '\n' + sq)
print('ok', len(out))
