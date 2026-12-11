// 설계7 12/08: mgscene1208.js 의 ART 표 → 그림요청서 md. 실행: node _tools_mg1208/make_req.js <출력.md>
const fs = require('fs'), path = require('path'), vm = require('vm');
const web = path.join(__dirname, '..');
const ctx = { window: { addEventListener() {} }, console, setTimeout, Promise };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(web, 'mgscene1208.js'), 'utf8'), ctx);
const ART = ctx.window.MGScene1208.ART;
const RHY = [
 ['st_bg','bg',1280,720,1,'공연(설계2b)','공연 무대(장터 놀이판 무대)와 객석, 무대 가운데 비움','Joseon village festival stage (nori-pan) with a wooden platform, lanterns and banners, audience area in front, centre of the stage empty'],
 ['st_dancer_0','spr',512,768,1,'공연(설계2b)','춤추는 사람 전신 동작 1/4 (같은 사람, 같은 크기로 4장)','dancer full body, dance pose 1 of 4 (same person, same scale in all four), modern idol outfit mixed with hanbok accents'],
 ['st_dancer_1','spr',512,768,1,'공연(설계2b)','춤 동작 2/4','same dancer, dance pose 2 of 4'],
 ['st_dancer_2','spr',512,768,1,'공연(설계2b)','춤 동작 3/4','same dancer, dance pose 3 of 4'],
 ['st_dancer_3','spr',512,768,1,'공연(설계2b)','춤 동작 4/4','same dancer, dance pose 4 of 4'],
 ['st_crowd_0','spr',1280,300,1,'공연(설계2b)','앞줄 관객 뒷모습(가만히)','front row of Joseon villagers seen from behind, sitting calmly, wide strip'],
 ['st_crowd_1','spr',1280,300,1,'공연(설계2b)','앞줄 관객 뒷모습(환호, 팔 듦)','same front row of villagers from behind, cheering with arms raised'],
 ['pm_bg','bg',1280,720,1,'사물놀이(설계2b)','마을 마당 풍물판(멍석·구경꾼 둘레)','village courtyard set for a pungmul performance, straw mats, villagers around the edge, centre empty'],
 ['pm_me_0','spr',1024,512,1,'사물놀이(설계2b)','내 풍물패 넷(북·장구·꽹과리·징) 한 장, 동작1','four Korean pungmul musicians (buk drum, janggu, kkwaenggwari gong, jing) in white with colourful sashes, playing pose 1'],
 ['pm_me_1','spr',1024,512,1,'사물놀이(설계2b)','내 풍물패 동작2','same four musicians, playing pose 2'],
 ['pm_foe_0','spr',1024,512,1,'사물놀이(설계2b)','상대 풍물패 넷(푸른 띠) 동작1','rival pungmul troupe of four with blue sashes, playing pose 1'],
 ['pm_foe_1','spr',1024,512,1,'사물놀이(설계2b)','상대 풍물패 동작2','same rival troupe, playing pose 2'],
 ['pm_ribbon','spr',512,128,1,'사물놀이(설계2b)','상모 끈(긴 흰 끈)','long white sangmo hat streamer ribbon, horizontal'],
 ['nt_buk','spr',128,128,1,'사물놀이(설계2b)','노트 아이콘: 북','round icon of a Korean buk drum'],
 ['nt_janggu','spr',128,128,1,'사물놀이(설계2b)','노트 아이콘: 장구','round icon of a janggu hourglass drum'],
 ['nt_kkwaeng','spr',128,128,1,'사물놀이(설계2b)','노트 아이콘: 꽹과리','round icon of a kkwaenggwari small gong'],
 ['nt_jing','spr',128,128,1,'사물놀이(설계2b)','노트 아이콘: 징','round icon of a jing large gong']
];
const STYLE = 'Style: 2D hand-painted Korean historical game illustration, Joseon dynasty (18th-19th century), clean dark ink outlines, warm muted earthy palette, soft cel shading, slightly stylized proportions, matches a cozy painterly strategy-RPG; no text, no letters, no watermark, no border.';
const SPR = 'Isolated single subject on a plain pure white background (will be cut out to transparent), no ground shadow, no frame.';
const SHEET = n => `Sprite sheet: exactly ${n} equal panels side by side in ONE row, same character at the same scale and same baseline in every panel, evenly spaced, each centred in its panel, plain pure white background.`;
let md = `# 그림 프롬프트 — 미니게임 종목 무대 (설계7, 12/08)\n\n사용자 지적: 「미니게임이 다 똑같잖아. 적어도 그 종목에 그림이라도 그릴 것이지」 → 종목마다 그 종목다운 화면. 그림은 이미지 모델(제미나이/로컬 ComfyUI)이 그리고, 코드는 놓고 움직이기만 한다.\n\n`;
md += `## 규칙\n- 저장: \`D:\\ai game\\web\\img\\mg1208\\<파일이름>.png\` (webp 도 됨, 같은 이름이면 webp 먼저). 넣은 뒤 \`node _tools_mg1208\\scan_art.js\` 실행(설계7이 함) → 그 종목 그림이 **다** 있어야 새 화면이 켜지고, 하나라도 없으면 옛 화면.\n`;
md += `- 화풍(기존 게임 그림 확인: img/in_smith.webp 실내 배경 640×360 · img/p_merchant.webp 인물 투명 · img/e_tiger.webp 짐승 투명): 아래 STYLE 문장을 모든 프롬프트 앞에 붙임.\n- 종류: **bg** 배경(불투명, 16:9 또는 표의 비율) · **spr** 투명 한 장 · **sheet** 투명 가로 n칸(같은 크기 칸, 같은 인물·같은 크기·같은 바닥선). 코드가 가로로 n등분해 자르므로 칸 간격이 고르게.\n- 투명: 제미나이는 투명이 안 되므로 **순백 배경**으로 받고 배경 지우기(rembg/ComfyUI) 뒤 PNG 알파로 저장.\n- 크기: 표의 권장 크기 근처면 됨(비율이 중요, 코드가 비율 맞춰 줄임).\n- 순위: 1 = 무과·대회 무예·씨름·흥정·대장간·유학 배틀·공연/사물놀이, 2 = 사냥·생산 나머지·실학·주막 손님, 3 = 공무·두루미·덤불.\n\n`;
md += '**STYLE** = `' + STYLE + '`\n\n**투명 한 장(spr) 뒤에 붙임** = `' + SPR + '`\n\n**sheet 뒤에 붙임** = `' + SHEET('N').replace('exactly N', 'exactly N') + '`\n\n';
const groups = [...new Set(ART.map(a => a.g))];
let n = 0;
for (const gname of groups) {
  md += `## ${gname}\n| 순위 | 파일 | 종류 | 권장 크기 | 설명 | 프롬프트(STYLE 뒤에) |\n|---|---|---|---|---|---|\n`;
  for (const a of ART.filter(x => x.g === gname)) { n++; const k = a.k === 'sheet' ? `sheet ${a.n}칸` : a.k; const tail = a.k === 'bg' ? '' : a.k === 'sheet' ? ' ' + SHEET(a.n) : ' ' + SPR; md += `| ${a.p} | \`${a.f}\` | ${k} | ${a.w}×${a.h} | ${a.ko} | ${a.en}.${tail} |\n`; }
  md += '\n';
}
md += `## 공연·사물놀이 (설계2b \`mgrhythm1208.js\`)\n| 순위 | 파일 | 종류 | 권장 크기 | 설명 | 프롬프트(STYLE 뒤에) |\n|---|---|---|---|---|---|\n`;
for (const r of RHY) { n++; md += `| ${r[4]} | \`${r[0]}\` | ${r[1]} | ${r[2]}×${r[3]} | ${r[6]} | ${r[7]}.${r[1] === 'bg' ? '' : ' ' + SPR} |\n`; }
md += `\n## 기존 그림 그대로 쓰는 곳(새로 안 그림)\n- 생산 배경: \`img/in_smith|market|port|station|foodhub|cloth|workshop|home|pharmacy|tavern.webp\`\n- 주막 손님: \`img/p_merchant.webp\`(보부상) · \`p_gisaeng\` · \`p_monk\`\n\n합계 ${n}장 (설계7 ${ART.length} + 설계2b ${RHY.length}). 현대 생산 5종(\`md_*\`)은 설계2b 가 따로 적음.\n`;
fs.writeFileSync(process.argv[2], md);
console.log('written', n, 'rows ->', process.argv[2]);
