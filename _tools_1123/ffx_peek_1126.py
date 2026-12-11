import re
s = open(r'C:\시간여행조선전데모\체험판\ffx.js', encoding='utf-8').read()
ks = re.findall(r'"((?:snd|video|img|ffx)/[^"]+)"', s)
print(len(ks))
print([k for k in ks if re.search(r'snd/(vo|evdub|techdub)/|video/(cut|ev|film)/', k)][:60])
