// 설계7: 웹 실학 문제 은행(qb1207/sil_ko.js · sil_en.js) → 유니티 C# (MgSilBank1208.cs). 실행: node silbank_cs.js <출력.cs>
const fs = require('fs'), path = require('path'), vm = require('vm');
const web = path.join(__dirname, '..');
function load(lg) { const c = { window: {} }; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(web, 'qb1207', 'sil_' + lg + '.js'), 'utf8'), c); return c.window.QB1207[lg + ':sil']; }
const ko = load('ko'), en = load('en');
if (!ko || !en || ko.length !== en.length) throw new Error('bank mismatch');
const BS = String.fromCharCode(92), QT = String.fromCharCode(34);
const q = s => QT + String(s).split(BS).join(BS + BS).split(QT).join(BS + QT).split('\n').join(' ') + QT;
let rows = ko.map((r, i) => '            new[] { ' + r.slice(0, 5).map(q).join(', ') + ', ' + en[i].slice(0, 5).map(q).join(', ') + ' },').join('\n');
const out = `// MgSilBank1208.cs — 실학전시 문제 은행(웹 qb1207/sil_ko·sil_en 에서 자동 생성, _tools_mg1208/silbank_cs.js). 손으로 고치지 말 것. 설계7 12/08
// 한 줄 = 한국어 [문제, 정답, 오답1, 오답2, 힌트] + 영어 같은 순서. 넣을 곳: Assets/MallangPort/Scripts/JoseonMain/View/MgSilBank1208.cs
namespace JMain.View
{
    public static class SILBANK1208
    {
        public static readonly string[][] ROWS = {
${rows}
        };
    }
}
`;
fs.writeFileSync(process.argv[2], '﻿' + out); console.log(ko.length, 'rows');
