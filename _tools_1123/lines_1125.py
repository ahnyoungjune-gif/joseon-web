import sys
f, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
L = open(f, encoding='utf-8-sig', errors='ignore').read().split('\n')
for i in range(a - 1, min(b, len(L))): print(f'{i+1}: {L[i][:260]}')
