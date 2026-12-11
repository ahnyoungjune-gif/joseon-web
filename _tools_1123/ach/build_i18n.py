# -*- coding: utf-8 -*-
"""업적 카드 18개 언어: 틀(tr/tpl.json) + 게임 안 번역(사건·직업 이름, harvest/h_<언어>.json) + 손 번역(tr/p_*.json) → ach_i18n.json {id: {언어: [이름, 조건]}}"""
import csv, json, glob, os, sys
HV = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads/c/ai game/web/_tools_1123/harvest'
LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']
rows = [r for r in csv.reader(open('ach_cards.tsv', encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE, escapechar='\\') if r and not r[0].startswith('#')]
TPL = json.load(open('tr/tpl.json', encoding='utf-8'))
P = {}
for f in glob.glob('tr/p_*.json'): P.update(json.load(open(f, encoding='utf-8')))
HVD = {l: json.load(open(os.path.join(HV, f'h_{l}.json'), encoding='utf-8')) for l in LANGS}
ERA_KO = ['세종', '세조·성종', '연산·중종', '임진·정유', '광해·인조', '숙종~영조', '정조·순조', '개화기', '대한제국']
ERA_EN = ['Sejong', 'Sejo & Seongjong', 'Yeonsan & Jungjong', 'Imjin & Jeongyu', 'Gwanghae & Injo', 'Sukjong to Yeongjo', 'Jeongjo & Sunjo', 'Korean Enlightenment', 'Korean Empire']
ERA_K = ['SEJONG', 'SEJO', 'YEONSAN', 'IMJIN', 'GWANGHAE', 'SUKJONG', 'JEONGJO', 'GAEHWA', 'EMPIRE']
# 손 번역 순서 = 표에 처음 나오는 순서 (승리·역사 48, 그 밖 41)
V_KO = []; O_IDS = []
for r in rows:
    if r[1] == '사건' and not r[0].endswith('_SEE') and r[3] not in V_KO: V_KO.append(r[3])
    if r[1] not in ('사건', '시대', '직업'): O_IDS.append(r[0])
assert len(V_KO) == 48 and len(O_IDS) == 41, (len(V_KO), len(O_IDS))
V_EN = {}
for r in rows:
    if r[3] in V_KO: V_EN[r[3]] = r[4]
# 사건 이름: 게임 HEV 에 없는 「의병」 셋은 따로
YM = {'ym:1896-1': {'ko': '을미의병', 'en': 'Eulmi Righteous Army'}, 'ym:1905-12': {'ko': '을사의병', 'en': 'Eulsa Righteous Army'}, 'ym:1907-12': {'ko': '정미의병', 'en': 'Jeongmi Righteous Army'}}
YM_L = {'ja': '{0}義兵', 'zh-CN': '{0}义兵', 'zh-TW': '{0}義兵', 'es': 'Ejército Justo de {0}', 'pt': 'Exército Justo de {0}', 'de': 'Gerechte Armee von {0}', 'fr': 'Armée juste de {0}',
        'ru': 'Армия справедливости {0}', 'vi': 'Nghĩa binh {0}', 'id': 'Laskar Kebenaran {0}', 'tr': '{0} Doğruluk Ordusu', 'pl': 'Armia Sprawiedliwych {0}', 'it': 'Esercito dei Giusti {0}',
        'uk': 'Армія справедливості {0}', 'th': 'กองทัพธรรม{0}', 'ar': 'جيش الحق {0}'}
YM_YEAR = {'ym:1896-1': ('을미', 'Eulmi', '乙未', '1895'), 'ym:1905-12': ('을사', 'Eulsa', '乙巳', '1905'), 'ym:1907-12': ('정미', 'Jeongmi', '丁未', '1907')}
def ev_name(trig, l):
    if trig in YM:
        if l in YM[trig]: return YM[trig][l]
        y = YM_YEAR[trig]; return YM_L[l].format(y[2] if l in ('ja', 'zh-CN', 'zh-TW') else y[1] + ' (' + y[3] + ')')
    eid = trig.split(':', 1)[1]; h = HVD[l]['hev'].get(eid) or HVD['en']['hev'].get(eid)
    return h[0] if h else eid
def era_name(i, l): return ERA_KO[i] if l == 'ko' else ERA_EN[i] if l == 'en' else P[l]['era'][i]
def v_name(ko, l): return ko if l == 'ko' else V_EN[ko] if l == 'en' else P[l]['v'][V_KO.index(ko)]
def F(s, **k):
    for a, b in k.items(): s = s.replace('{' + a + '}', str(b))
    return s
out = {}; ev_of = {}
for r in rows:
    if r[0].endswith('_SEE'): ev_of[r[0][:-4]] = r[7]
ERA_RANGE = {}
for r in rows:
    if r[7].startswith('era_in:'): ERA_RANGE[r[0][:-3]] = r[7].split(':')[1].split('-')
for r in rows:
    id_, cat, g, ko, en, cko, cen, trig = r[:8]; D = {}
    for l in LANGS:
        T = TPL[l]
        if id_.endswith('_SEE'):
            e = ev_name(trig, l); D[l] = [F(T['see'], e=e), F(T['seeC'], e=e)]
        elif cat == '사건':
            base = id_.rsplit('_', 1)[0]; e = ev_name(ev_of[base], l); w = v_name(ko, l)
            D[l] = [w, F(T['altC'] if '_ALT' in id_ else T['winC'], e=e, w=w)]
        elif cat == '시대':
            k = id_.split('_')[2]; i = ERA_K.index(k); rr = era_name(i, l); a, b = ERA_RANGE['ACH_ERA_' + k]
            D[l] = [F(T['in'], r=rr), F(T['inC'], r=rr, a=a, b=b)] if id_.endswith('_IN') else [F(T['out'], r=rr), F(T['outC'], r=rr, b=b)]
        elif cat == '직업':
            pid = trig.split(':', 1)[1]; j = HVD[l]['prof'].get(pid) or HVD['en']['prof'].get(pid) or pid
            D[l] = [F(T['j1'], j=j), F(T['j1C'], j=j)] if id_.endswith('_1') else [F(T['jm'], j=j), F(T['jmC'], j=j)]
        else:
            i = O_IDS.index(id_); D[l] = [ko, cko] if l == 'ko' else [en, cen] if l == 'en' else [P[l]['o'][i], P[l]['oc'][i]]
    if cat == '직업':   # 한국어는 받침에 맞춘 조사 그대로(표의 것)
        D['ko'] = [ko, cko]
    if id_.endswith('_SEE') or cat == '사건': D['ko'] = [ko, cko]
    out[id_] = D
json.dump(out, open('ach_i18n.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(out)); import random
for k in ['ACH_EV_IMJIN_H_SEE', 'ACH_EV_HANSAN_WIN', 'ACH_ERA_GAEHWA_IN', 'ACH_JOB_POLICE_M', 'ACH_MILLION', 'ACH_EV_EULSA_ALT']:
    print(k, {l: out[k][l] for l in ('en', 'ja', 'de', 'ar')})
