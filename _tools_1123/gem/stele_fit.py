# 11/24g 비석 가로쓰기: 낱말 중간 끊김 없애고, 이름·문장이 비면 너비에 맞을 때까지 글씨를 줄인다 (5곳 같은 수정)
FS = [r'C:\ai game\web\stele1124.js', r'C:\ai game\web\체험판_18개언어_1120\stele1124.js', r'C:\game project\조선입지전\stele1124.js',
      r'C:\ai game\web\_tools_1123\stele1124.js', r'C:\시간여행조선전데모\체험판\forest1123.js']
A1 = "#stele1124 .face:not(.v){gap:6px;word-break:keep-all;overflow-wrap:anywhere}"
B1 = "#stele1124 .face:not(.v){gap:6px;word-break:keep-all;overflow-wrap:normal}#stele1124 .face:not(.v)>div{letter-spacing:0;white-space:normal}"
A2 = "  document.body.appendChild(box); showing = true;\n"
B2 = ("  document.body.appendChild(box); showing = true;\n"
      "  if (!v) { const fw = box.querySelector('.face').clientWidth; const MIN_PX = 9;   // 가로쓰기: 가장 긴 낱말이 비면에 들어갈 때까지 줄임\n"
      "    for (const el of box.querySelectorAll('.face>div')) { let px = parseFloat(getComputedStyle(el).fontSize); el.style.whiteSpace = 'nowrap';\n"
      "      const words = el.textContent.split(/\\s+/); const probe = document.createElement('span'); probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'; el.appendChild(probe);\n"
      "      const widest = () => Math.max(...words.map(w => { probe.textContent = w; return probe.offsetWidth; }));\n"
      "      while (px > MIN_PX && widest() > fw) { px -= 1; el.style.fontSize = px + 'px'; }\n"
      "      probe.remove(); el.style.whiteSpace = 'normal'; } }\n")
for p in FS:
    s = open(p, encoding='utf-8').read(); n = 0
    if A1 in s: s = s.replace(A1, B1, 1); n += 1
    if A2 in s and 'MIN_PX' not in s: s = s.replace(A2, B2, 1); n += 1
    open(p, 'w', encoding='utf-8', newline='').write(s); print(n, p)
