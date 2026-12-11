# 설계7 12/08: 줄 끝 주석(//) 뒤에 코드가 붙어 버린 줄 찾기 — 문자열 바꾸기로 주석을 끼울 때 생긴 사고 점검용
#   python comment_swallow_check.py <파일…>
import io, re, sys
PAT = re.compile(r"\);|\)\s*\{|\b(if|return|const|let|var)\b\s*[\(\w]|appendChild|\+\+;|=\s*[\w'\"(\[]")
bad = 0
for f in sys.argv[1:]:
    for i, l in enumerate(io.open(f, encoding='utf-8-sig').read().split('\n'), 1):
        s = l.strip()
        if s.startswith('//') or s.startswith('*') or s.startswith('/*'): continue
        k = l.find('//', 0)
        while k >= 0 and (l[:k].count("'") % 2 or l[:k].count('"') % 2 or l[:k].count('`') % 2 or (k > 0 and l[k - 1] == ':')): k = l.find('//', k + 2)
        if k < 0: continue
        tail = l[k + 2:]
        if PAT.search(tail): print(f'{f}:{i}: {tail.strip()[:140]}'); bad += 1
print('의심 줄', bad)
