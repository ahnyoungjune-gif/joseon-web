# weather1207.js 기후표를 조사봇 고증(감시_인계\지역기후_고증_1209.md)대로 다시 — 양력 달 기준(게임 음력 N월 ≈ 양력 N+1월)
import os
p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'weather1207.js')
s = open(p, encoding='utf-8').read()
i = s.index('  function tableFor(cl, c, m) {')
j = s.index('  /** 도시 c(객체 또는 id) 의 y년 m월 d일 날씨 키.')
NEW_TABLE = r'''  /* 12/09 설계15: 조사봇 고증(감시_인계\지역기후_고증_1209.md, 출처 2곳)으로 다시 짬. 게임 달(음력) N월 ≈ 양력 N+1월 → solar() 로 바꿔 양력 달로 본다.
     계절풍대는 일본·화북만주·화남·인도로, 온대는 미국 동부를 따로 본다. 남반구는 양력 달을 6개월 뒤집는다 */
  const solar = m => (m % 12) + 1;
  const sMon = (m, la) => { const s0 = solar(m); return la < 0 ? ((s0 + 5) % 12) + 1 : s0; };
  const isIn = (x, a, b) => a <= b ? (x >= a && x <= b) : (x >= a || x <= b);   // 12→2 처럼 해를 넘는 범위도
  function tableFor(cl, c, m) {
    const la = +c.lat, lo = +c.lon, sm = sMon(m, la);
    switch (cl) {
      case 'polar': return [['blizzard', 0.12], ['snow', 0.3], ['fog', 0.08], ['cloud', 0.25]];
      case 'cold':   // 모스크바·시베리아: 눈 10월 말~4월, 12~2월 얼음안개
        if (isIn(sm, 12, 2)) return [['blizzard', 0.08], ['snow', 0.35], ['fog', la >= 58 ? 0.1 : 0.04], ['cloud', 0.3]];
        if (sm === 11 || sm === 3 || sm === 4 || (sm === 10 && la >= 58)) return [['snow', 0.25], ['rain', 0.08], ['cloud', 0.3]];
        return sm >= 6 && sm <= 8 ? [['rain', 0.25], ['storm', 0.03], ['cloud', 0.3]] : [['rain', 0.25], ['fog', 0.05], ['cloud', 0.3]];
      case 'desert': {   // 중동 샤말 5~8월 · 북사하라 함신 3~5월 · 하붑 5~8월 · 여름 비 0
        const north = la >= 27;
        if (sm >= 6 && sm <= 8) return [['heat', 0.4], ['sandstorm', 0.08], ['cloud', 0.03]];
        if (sm >= 3 && sm <= 5) return [['sandstorm', north ? 0.08 : 0.05], ['heat', sm === 5 ? 0.2 : 0.05], ['cloud', 0.06]];
        if (sm === 9) return [['heat', 0.2], ['sandstorm', 0.03], ['cloud', 0.04]];
        return [['rain', north ? 0.05 : 0.01], ['sandstorm', 0.02], ['cloud', 0.1]];
      }
      case 'tropical': {   // 방콕 우기 5~10월·폭염 3~5월 · 마닐라 우기 6~10월(7~8월 비 22~27일)
        const east = lo >= 115, wet = east ? (sm >= 6 && sm <= 10) : (sm >= 5 && sm <= 10), peak = sm === 7 || sm === 8;
        if (wet) return [['storm', peak ? 0.15 : 0.1], ['rain', peak ? 0.6 : 0.45], ['cloud', 0.15]];
        return [['heat', sm >= 3 && sm <= 5 ? 0.3 : 0.05], ['rain', 0.06], ['cloud', 0.15]];
      }
      case 'monsoon': {
        if (lo >= 129 && la >= 30) {   // 일본: 쓰유 6~7월, 태풍 8~9월(아래 rollFor), 동해 쪽 설국 12~2월
          if (sm === 6 || sm === 7) return [['rain', 0.5], ['storm', 0.06], ['cloud', 0.2]];
          if (isIn(sm, 12, 2)) return [['snow', lo < 140 && la >= 35 ? 0.15 : 0.06], ['blizzard', lo < 140 && la >= 37 ? 0.04 : 0], ['cloud', 0.3]];
          if (sm === 8) return [['heat', 0.15], ['rain', 0.2], ['cloud', 0.2]];
          return [['rain', 0.25], ['fog', 0.04], ['cloud', 0.25]];
        }
        if (lo < 100) {   // 인도: 델리 폭염 4~6월·안디 5~6월·몬순 7~9월·겨울 안개 / 뭄바이 몬순 6~9월·12~4월 비 0·사이클론 5~6·10~11월
          if (la < 22) {
            if (sm >= 6 && sm <= 9) return [['storm', 0.15], ['rain', sm === 7 ? 0.65 : 0.5], ['cloud', 0.15]];
            if (sm === 5 || sm === 10 || sm === 11) return [['storm', 0.04], ['rain', 0.08], ['heat', sm === 5 ? 0.2 : 0.05], ['cloud', 0.15]];
            return [['heat', sm >= 3 && sm <= 4 ? 0.15 : 0.03], ['cloud', 0.08]];
          }
          if (sm >= 4 && sm <= 6) return [['heat', 0.35], ['sandstorm', sm >= 5 ? 0.06 : 0.02], ['cloud', 0.06]];
          if (sm >= 7 && sm <= 9) return [['storm', 0.1], ['rain', 0.45], ['cloud', 0.2]];
          if (isIn(sm, 12, 1)) return [['fog', 0.2], ['cloud', 0.2]];
          return [['rain', 0.05], ['cloud', 0.15], ['fog', 0.04]];
        }
        if (la >= 34) {   // 화북·만주: 7~8월 집중호우, 겨울 아주 메마름(선양은 혹한 적설), 황사 3~4월
          if (sm === 7 || sm === 8) return [['storm', 0.1], ['rain', 0.35], ['heat', 0.06], ['cloud', 0.2]];
          if (sm === 3 || sm === 4) return [['sandstorm', 0.08], ['cloud', 0.2], ['rain', 0.05]];
          if (sm === 11 || isIn(sm, 12, 2) || sm === 3) return [['snow', la >= 40 ? 0.14 : 0.05], ['blizzard', la >= 40 && isIn(sm, 12, 1) ? 0.02 : 0], ['cloud', 0.2]];
          return [['rain', 0.15], ['cloud', 0.25], ['fog', 0.03]];
        }
        // 화남: 우기 4~9월(5~6월 고비), 2~4월 봄 해무
        if (sm >= 4 && sm <= 9) return [['storm', sm === 5 || sm === 6 ? 0.14 : 0.08], ['rain', 0.45], ['cloud', 0.2]];
        if (sm >= 2 && sm <= 3) return [['fog', 0.12], ['rain', 0.2], ['cloud', 0.3]];
        return [['rain', 0.1], ['cloud', 0.25]];
      }
      case 'med': {   // 로마·이스탄불: 6~8월 건조·폭염, 10~2월 비 · 이스탄불 12~3월 눈, 봄·가을 해협 안개
        const ist = lo >= 25;
        if (sm >= 6 && sm <= 8) return [['heat', 0.18], ['rain', 0.02], ['cloud', 0.08]];
        if (isIn(sm, 10, 2)) return [['storm', 0.06], ['rain', 0.32], ['snow', ist && isIn(sm, 12, 2) ? 0.06 : 0], ['cloud', 0.25]];
        return [['rain', 0.15], ['fog', ist ? 0.08 : 0.03], ['cloud', 0.2], ['snow', ist && sm === 3 ? 0.04 : 0]];
      }
      case 'continental': {   // 미국 동부·내륙: 눈 12~3월, 허리케인 8~10월(대서양 쪽)
        const usEast = lo >= -100 && lo <= -60;
        if (isIn(sm, 12, 3)) return [['snow', 0.2], ['blizzard', 0.03], ['fog', 0.04], ['cloud', 0.25]];
        if (usEast && sm >= 8 && sm <= 10) return [['storm', 0.06], ['rain', 0.25], ['cloud', 0.2]];
        return sm >= 6 && sm <= 8 ? [['storm', 0.06], ['rain', 0.25], ['heat', 0.08], ['cloud', 0.2]] : [['rain', 0.3], ['fog', 0.04], ['cloud', 0.25]];
      }
      case 'oceanic': {   // 런던·파리: 매달 비 10~15일, 10~2월 안개, 한겨울 눈 조금 · 미국 동부 해안도 여기로 오면 같은 손질
        const usEast = lo >= -100 && lo <= -60;
        if (usEast) { if (isIn(sm, 12, 3)) return [['snow', 0.15], ['rain', 0.15], ['cloud', 0.25]]; if (sm >= 8 && sm <= 10) return [['storm', 0.06], ['rain', 0.3], ['cloud', 0.2]]; return [['rain', 0.35], ['cloud', 0.25]]; }
        return [['rain', 0.4], ['fog', isIn(sm, 10, 2) ? 0.12 : 0.03], ['snow', isIn(sm, 12, 2) ? 0.04 : 0], ['cloud', 0.3]];
      }
      case 'korea': {   // 날씨 효과 표본용(실제 한반도 날씨는 기존 wxRoll): 장마 6월 말~7월(북부 7~8월 초) · 태풍 8~9월 · 눈 11월 말~3월(북쪽 길게) · 황사 3~5월 · 폭염 7월 말~8월
        const north = la >= 39;
        if (sm === 7 || (sm === 8 && north)) return [['jang', 0.5], ['storm', 0.06], ['cloud', 0.2]];
        if (sm === 8 || sm === 9) return [['heat', sm === 8 ? 0.15 : 0.03], ['rain', 0.2], ['cloud', 0.2]];
        if (isIn(sm, 12, 2) || (north && (sm === 11 || sm === 3))) return [['snow', la < 35.5 ? 0.03 : north ? 0.25 : 0.15], ['blizzard', north && isIn(sm, 12, 1) ? 0.03 : 0], ['cloud', 0.25]];
        if (sm >= 3 && sm <= 5) return [['sandstorm', sm <= 4 ? 0.05 : 0.02], ['rain', 0.15], ['fog', 0.05], ['cloud', 0.2]];
        return [['rain', 0.18], ['fog', 0.04], ['cloud', 0.25]];
      }
      default: {   /* 아열대·온대(남반구 시드니·리우 포함 — 달은 뒤집힘): 여름 폭염·소나기, 리우는 여름 우기, 겨울 안개 */
        if (sm >= 6 && sm <= 8) return [['storm', 0.08], ['rain', la < 0 && Math.abs(la) < 30 ? 0.4 : 0.25], ['heat', 0.12], ['cloud', 0.2]];
        if (isIn(sm, 12, 2)) return [['rain', 0.15], ['fog', 0.08], ['snow', Math.abs(la) >= 30 && la > 0 ? 0.03 : 0], ['cloud', 0.25]];
        return [['rain', 0.22], ['fog', 0.05], ['cloud', 0.25]];
      }
    }
  }
'''
s = s[:i] + NEW_TABLE + s[j:]
# 태풍: 양력 달로 보고, 일본(위도 30~36, 경도 125~146) 8~9월도
a = "    if (inBox(+c.lat, +c.lon, [TYPHOON_BOX.lat[0], TYPHOON_BOX.lat[1], TYPHOON_BOX.lon[0], TYPHOON_BOX.lon[1]]) && m >= TYPHOON_BOX.months[0] && m <= TYPHOON_BOX.months[1] && c.port && hash01('ty' + c.id + y + m + d) < TYPHOON_BOX.p) return 'typhoon';"
b = ("    const smT = solar(m);   // 12/09 설계15: 태풍은 양력 달로 · 일본 남쪽 바다 8~9월 · 인도 사이클론 5~6·10~11월\n"
     "    if (c.port && ((inBox(+c.lat, +c.lon, [TYPHOON_BOX.lat[0], TYPHOON_BOX.lat[1], TYPHOON_BOX.lon[0], TYPHOON_BOX.lon[1]]) && smT >= TYPHOON_BOX.months[0] && smT <= TYPHOON_BOX.months[1])\n"
     "        || (inBox(+c.lat, +c.lon, [28, 36, 125, 146]) && (smT === 8 || smT === 9))\n"
     "        || (inBox(+c.lat, +c.lon, [8, 23, 68, 93]) && (smT === 5 || smT === 6 || smT === 10 || smT === 11))) && hash01('ty' + c.id + y + m + d) < TYPHOON_BOX.p) return 'typhoon';")
assert a in s; s = s.replace(a, b)
# 바그다드(33.3°N)가 사막에 들도록 첫 사막 상자 위도 33 → 35
a = "    [15, 33, -17, 60],"
if a in s: s = s.replace(a, "    [15, 35, -17, 60],")
else:
    a2 = "[15, 33, -17, 60]"; assert a2 in s; s = s.replace(a2, "[15, 35, -17, 60]")
open(p, 'w', encoding='utf-8', newline='\n').write(s); print('ok')
