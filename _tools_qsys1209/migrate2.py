# -*- coding: utf-8 -*-
# 1회용: 첫걸음 키를 번호가 아니라 (재는 값, 목표) 로 바꾸고 새 글을 넣는다. texts.py·i18n_tr 를 고친다.
import json, glob, os, re, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import texts, add_tr
old = [(m, n) for (m, n, *_r) in texts.INTRO]
oldtxt = {(m, n): (tk, te, dk, de) for (m, n, tk, te, dk, de) in texts.INTRO}
NEW = [('talk', 1), ('work', 1), ('earn', 20), ('moves', 1), ('ask', 1), ('met', 1), ('build', 1), ('solved', 1), ('earn', 60), ('talk', 3), ('work', 3), ('fame', 3), ('tech', 1), ('moves', 3), ('met', 2), ('earn', 150), ('build', 2), ('ret', 1), ('hunt', 1), ('solved', 2), ('tech', 2), ('talk', 6), ('earn', 400), ('fame', 10), ('met', 4), ('work', 8), ('build', 3), ('battles', 1), ('earn', 1000), ('ret', 2)]
assert len(NEW) == 30 and len(set(NEW)) == 30
ADD = {
 'iq_talk_1': ('백성 한 명에게 말 걸기', 'Talk to a villager'), 'id_talk_1': ('고을 사람을 골라 말을 걸어 보자. 소문과 일감을 들을 수 있다.', 'Pick someone in town and chat. You may hear rumors and job leads.'),
 'iq_talk_3': ('백성 3명과 이야기하기', 'Chat with 3 villagers'), 'id_talk_3': ('여러 사람과 말을 나눌수록 고을 사정이 훤해진다.', 'The more people you talk to, the clearer the town becomes.'),
 'iq_talk_6': ('백성 6명과 이야기하기', 'Chat with 6 villagers'), 'id_talk_6': ('발품을 팔수록 좋은 소식이 모인다.', 'Good news gathers for those who ask around.'),
 'iq_work_1': ('일 한 번 해 보기', 'Do a job once'), 'id_work_1': ('고을에서 일거리를 찾아 한 번 해 보자.', 'Find some work in town and do it once.'),
 'iq_work_3': ('일을 3번 해내기', 'Work 3 times'), 'id_work_3': ('꾸준히 일하면 몸에 익는다.', 'Steady work builds skill.'),
 'iq_work_8': ('일을 8번 해내기', 'Work 8 times'), 'id_work_8': ('일이 손에 익으면 벌이도 좋아진다.', 'As work becomes habit, earnings grow.'),
 'iq_ask_1': ('도우미에게 물어보기', 'Ask your helper'), 'id_ask_1': ('도우미를 불러 지금 무엇을 하면 좋을지 물어보자.', 'Call your helper and ask what to do now.'),
 'iq_hunt_1': ('사냥 한 번 나가기', 'Go hunting once'), 'id_hunt_1': ('산으로 나가 짐승을 잡아 보자.', 'Head to the hills and hunt something.'),
 'mt_talk': ('사람에게 말을 걸면 올라간다.', 'Rises as you talk to people.'), 'mt_work': ('일을 하면 올라간다.', 'Rises as you work.'), 'mt_ask': ('도우미에게 물으면 올라간다.', 'Rises as you ask your helper.'),
 'mt_hunt': ('사냥을 나가면 올라간다.', 'Rises as you go hunting.'), 'mt_pact': ('직업 전용 일을 하면 올라간다.', 'Rises as you do your trade own work.'), 'mt_voyage': ('뱃길을 다녀오면 올라간다.', 'Rises as you sail trade routes.'),
 'jf_pact': ('{noun} 분야 직업 전용 일 {n}번 해내기', 'Do your trade own {noun} work {n} times'), 'jf_hunt': ('{noun} 분야와 이어진 사냥 {n}번 나가기', 'Go hunting {n} times for {noun} work'),
 'jf_voyage': ('{noun} 분야로 뱃길 {n}번 다녀오기', 'Sail {n} routes for {noun} work'), 'jf_work': ('{noun} 분야에서 일손으로 {n}번 일하기', 'Do {noun} labor {n} times'),
 'jf_talk': ('{noun} 분야 일로 사람들과 {n}번 말 나누기', 'Talk with people {n} times about {noun} work'),
 'sp5': ('특기가 열렸다. 직업 일의 수입이 늘고 명성이 크게 올랐다.', 'Your specialty opened. Trade income rises and your fame grows.'),
 'sp10': ('직업의 정점에 올랐다. 직업 일 수입이 크게 늘고 명성이 아주 크게 올랐다.', 'You reached the peak. Trade income grows greatly and your fame soars.'),
}
assert set(ADD) == set(add_tr.K)
s = open(os.path.join(here, 'texts.py'), encoding='utf-8').read()
a = s.index('INTRO = ['); b = s.index('# ---- 직업 명사')
keep = {'%s_%d' % k: v for k, v in oldtxt.items() if k in NEW}
newblock = ('INTRO = ' + repr(NEW) + '\n# 첫걸음 글: 키는 iq_<재는 값>_<목표>, id_<...>. 옛 글은 OLDTXT, 새 글은 ADD2.\nOLDTXT = ' + repr(keep)
            + '\nfor k, (tk, te, dk, de) in OLDTXT.items():\n    put("iq_" + k, tk, te); put("id_" + k, dk, de)\nADD2 = ' + repr(ADD) + '\nfor k, (a_, b_) in ADD2.items():\n    put(k, a_, b_)\n\n')
s = s[:a] + newblock + s[b:]
open(os.path.join(here, 'texts.py'), 'w', encoding='utf-8').write(s)
used = {'%s_%d' % k for k in NEW}
oldkey = {i + 1: '%s_%d' % old[i] for i in range(30)}
for f in glob.glob(os.path.join(here, 'i18n_tr', '*.json')):
    lang = os.path.basename(f)[:-5]; t = json.load(open(f, encoding='utf-8')); out = {}
    for k, v in t.items():
        m = re.fullmatch(r'(iq|id)(\d+)', k)
        if m:
            nk = oldkey[int(m.group(2))]
            if nk in used: out[m.group(1) + '_' + nk] = v
        else: out[k] = v
    for k, v in zip(add_tr.K, add_tr.TR[lang]): out[k] = v
    json.dump(out, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(lang, len(out))
