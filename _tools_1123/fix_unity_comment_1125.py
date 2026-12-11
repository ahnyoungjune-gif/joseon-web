# 11/25 주석이 줄 뒷부분을 삼킨 것 고침: "   // 11/25 ..." 를 /* */ 로 바꾼다 (줄 끝이 아닌 곳만)
f = r'C:\game project\JoseonArenaUnity\Assets\MallangPort\Scripts\JoseonMain\Engine\ENG_Town.cs'
s = open(f, encoding='utf-8-sig').read()
pairs = [('A[A.Count - 1].dis = hb2 == 0; }   // 11/25 add(', 'A[A.Count - 1].dis = hb2 == 0; }   /* 11/25 */ add('),
         ('add($"휴식 (무료)", "rest", true);   // 11/25 기술 연구는 서원에서만 addInvest(); break;', 'add($"휴식 (무료)", "rest", true); addInvest(); break;   // 11/25 기술 연구는 서원에서만')]
for a, b in pairs:
    assert a in s, a; s = s.replace(a, b)
open(f, 'w', encoding='utf-8-sig').write(s); print('ok')
