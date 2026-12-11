# -*- coding: utf-8 -*-
# 퀘스트 체계 글(웹 texts.py + i18n_tr + names.json)을 유니티 TXQS1209.cs 로 그대로 옮긴다. 직접 고치지 말고 웹 글을 고친 뒤 다시 돌린다.
import os, sys, json, glob
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import texts
OUT = r'D:\ai game\unity\_pending_설계15_qsys1209'; os.makedirs(OUT, exist_ok=True)
LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'pt', 'de', 'fr', 'ru', 'vi', 'id', 'tr', 'pl', 'it', 'uk', 'th', 'ar']
T = {'ko': dict(texts.KO), 'en': dict(texts.EN)}
for f in glob.glob(os.path.join(here, 'i18n_tr', '*.json')): T[os.path.basename(f)[:-5]] = json.load(open(f, encoding='utf-8'))
names = json.load(open(os.path.join(here, 'names.json'), encoding='utf-8'))
for l, d in names.items():
    if l in T: T[l].update(d)
keys = list(texts.KO.keys())
def q(x): return '"' + str(x).replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n') + '"'
o = ['// 자동 생성(gen_tx_qs.py) — 직접 고치지 말 것. 웹 quest_sys1209.js 글 18개 언어 그대로. 12/09 설계15b', 'using System; using System.Collections.Generic;', 'namespace JMain.Eng', '{', '    public static class TXQS1209', '    {',
     '        public static readonly string[] LANGS = { ' + ', '.join(q(l) for l in LANGS) + ' };', '        static readonly Dictionary<string, string[]> T = new Dictionary<string, string[]> {']
miss = 0
for k in keys:
    row = []
    for l in LANGS:
        v = T.get(l, {}).get(k) or T['en'].get(k) or T['ko'][k]
        if not T.get(l, {}).get(k): miss += 1
        row.append(q(v))
    o.append('            { ' + q(k) + ', new[] { ' + ', '.join(row) + ' } },')
o += ['        };', '        public static int LangIdx() { int i = Array.IndexOf(LANGS, JLoc.Lang ?? "ko"); return i < 0 ? 1 : i; }',
      '        public static bool Has(string key) => T.ContainsKey(key);',
      '        public static string L(string key, params (string k, object v)[] a)', '        {',
      '            if (!T.TryGetValue(key, out var r)) return key; string s = r[LangIdx()];', '            foreach (var (k, v) in a) s = s.Replace("{" + k + "}", Convert.ToString(v));', '            return s;', '        }',
      '        public static string LAt(string key, int lang, params (string k, object v)[] a)', '        {',
      '            if (!T.TryGetValue(key, out var r)) return key; string s = r[Math.Max(0, Math.Min(lang, r.Length - 1))];', '            foreach (var (k, v) in a) s = s.Replace("{" + k + "}", Convert.ToString(v));', '            return s;', '        }', '    }', '}']
open(os.path.join(OUT, 'TXQS1209.cs'), 'w', encoding='utf-8').write('\n'.join(o) + '\n')
print('keys', len(keys), 'missing(영어로 채움)', miss)
