/* ptx1201.js — 1201 설계2: 오너 「초상화 더 넣어라」. 마스터봇\인물별_초상비교 의 제미나이(g)·어도비(a) 판 초상을
   새로 하기 「초상화 고르기」 목록 뒤쪽에 더한다(title1126.js p1Build 가 PT_EXTRA 를 읽음). 이름·성별은 바탕 인물(PT_NAMES) 것을 따른다. */
var PT_HIDE = new Set(['m_common','f_noble'].concat(["m_general", "f_queen", "jumo", "podol", "seonbi", "merchant", "gisaeng", "daegam", "hunter", "samurai", "jurchen", "farmer", "monk", "bandit", "doctor", "mudang", "hunjang", "peddler", "smith"], ["x_g_bandit_05", "x_g_gisaeng_05", "x_g_hunter_01", "x_g_m_modern_01", "x_g_m_modern_05", "x_g_m_yangban_05", "x_g_monk_05", "x_g_peddler_01", "x_g_podol_05", "x_g_samurai_05", "x_g_seonbi_05", "x_g_smith_05"]));   /* 1202 사용자 X: 고르기 목록에서 뺌(그림 파일은 그대로) */
/* 12/08 사용자 확정: 밝은 일러스트(x_g) X 표시 27장은 고르기 목록에서 뺌(그림 파일은 그대로) — 결정_캐릭초상_3D_1208.md */
var PT_EXTRA = ["x_g_bandit_01", "x_g_daegam_01", "x_g_doctor_01", "x_g_f_common_05", "x_g_f_modern_01", "x_g_f_noble_01", "x_g_f_queen_01", "x_g_farmer_01", "x_g_gisaeng_01", "x_g_hunjang_01", "x_g_hunter_05", "x_g_jumo_05", "x_g_jurchen_01", "x_g_m_common_01", "x_g_m_general_05", "x_g_merchant_01", "x_g_monk_01", "x_g_mudang_01", "x_g_podol_01", "x_g_samurai_01", "x_g_smith_01", "x_g_western_01", "x_g_western_05", "x_l_en_m3", "x_l_en_f1", "x_l_en_f3", "x_l_ja_m4", "x_l_ja_f3", "x_l_zh-CN_f3", "x_l_zh-CN_m6", "x_l_ja_m3", "x_l_ja_f4", "x_l_zh-CN_f2", "x_l_en_m2", "x_l_zh-CN_m3", "x_l_zh-TW_m2", "x_l_zh-TW_m3", "x_l_zh-TW_f3", "x_l_zh-TW_f5", "x_l_vi_m1", "x_l_vi_m4", "x_l_vi_f1", "x_l_vi_f4", "x_l_th_m2", "x_l_th_m3", "x_l_th_f1", "x_l_th_f3", "x_l_id_m1", "x_l_id_m2", "x_l_id_f1", "x_l_id_f2", "x_l_es_m1", "x_l_es_m4", "x_l_es_f1", "x_l_es_f2", "x_l_pt_m4", "x_l_pt_m5", "x_l_pt_f2", "x_l_pt_f3", "x_l_de_m2", "x_l_de_m4", "x_l_de_f1", "x_l_de_f2", "x_l_fr_m1", "x_l_fr_m3", "x_l_fr_f1", "x_l_fr_f3", "x_l_it_m1", "x_l_it_m4", "x_l_it_f1", "x_l_it_f4", "x_l_pl_m4", "x_l_pl_m5", "x_l_pl_f1", "x_l_pl_f4", "x_l_ru_m1", "x_l_ru_m4", "x_l_ru_f1", "x_l_ru_f2", "x_l_uk_m2", "x_l_uk_m3", "x_l_uk_f1", "x_l_uk_f3", "x_l_tr_m1", "x_l_tr_m4", "x_l_tr_f2", "x_l_tr_f3", "x_l_ar_m1", "x_l_ar_m2", "x_l_ar_f1", "x_l_ar_f2"];
PT_EXTRA = PT_EXTRA.filter(function (k) { return !/^x_a_/.test(k) && !PT_HIDE.has(k); });
var PT_EXTRA_BASE = {"x_g_bandit_01": "bandit", "x_g_bandit_05": "bandit", "x_g_daegam_01": "daegam", "x_g_daegam_05": "daegam", "x_g_doctor_01": "doctor", "x_g_doctor_05": "doctor", "x_g_f_common_01": "f_common", "x_g_f_common_05": "f_common", "x_g_f_modern_01": "f_modern", "x_g_f_modern_05": "f_modern", "x_g_f_noble_01": "f_noble", "x_g_f_noble_05": "f_noble", "x_g_f_queen_01": "f_queen", "x_g_f_queen_05": "f_queen", "x_g_farmer_01": "farmer", "x_g_farmer_05": "farmer", "x_g_gisaeng_01": "gisaeng", "x_g_gisaeng_05": "gisaeng", "x_g_hunjang_01": "hunjang", "x_g_hunjang_05": "hunjang", "x_g_hunter_01": "hunter", "x_g_hunter_05": "hunter", "x_g_jumo_01": "jumo", "x_g_jumo_05": "jumo", "x_g_jurchen_01": "jurchen", "x_g_jurchen_05": "jurchen", "x_g_m_common_01": "m_common", "x_g_m_common_05": "m_common", "x_g_m_general_01": "m_general", "x_g_m_general_05": "m_general", "x_g_m_modern_01": "m_modern", "x_g_m_modern_05": "m_modern", "x_g_m_yangban_01": "m_yangban", "x_g_m_yangban_05": "m_yangban", "x_g_merchant_01": "merchant", "x_g_merchant_05": "merchant", "x_g_monk_01": "monk", "x_g_monk_05": "monk", "x_g_mudang_01": "mudang", "x_g_mudang_05": "mudang", "x_g_peddler_01": "peddler", "x_g_peddler_05": "peddler", "x_g_podol_01": "podol", "x_g_podol_05": "podol", "x_g_samurai_01": "samurai", "x_g_samurai_05": "samurai", "x_g_seonbi_01": "seonbi", "x_g_seonbi_05": "seonbi", "x_g_smith_01": "smith", "x_g_smith_05": "smith", "x_g_western_01": "western", "x_g_western_05": "western", "x_a_bandit_01": "bandit", "x_a_bandit_05": "bandit", "x_a_daegam_01": "daegam", "x_a_daegam_05": "daegam", "x_a_doctor_01": "doctor", "x_a_doctor_05": "doctor", "x_a_f_common_01": "f_common", "x_a_f_common_05": "f_common", "x_a_f_modern_01": "f_modern", "x_a_f_modern_05": "f_modern", "x_a_f_noble_01": "f_noble", "x_a_f_noble_05": "f_noble", "x_a_f_queen_01": "f_queen", "x_a_f_queen_05": "f_queen", "x_a_farmer_01": "farmer", "x_a_farmer_05": "farmer", "x_a_gisaeng_01": "gisaeng", "x_a_gisaeng_05": "gisaeng", "x_a_hunter_01": "hunter", "x_a_hunter_05": "hunter", "x_a_jumo_01": "jumo", "x_a_jumo_05": "jumo", "x_a_jurchen_01": "jurchen", "x_a_jurchen_05": "jurchen", "x_a_m_common_01": "m_common", "x_a_m_common_05": "m_common", "x_a_m_general_01": "m_general", "x_a_m_general_05": "m_general", "x_a_m_modern_01": "m_modern", "x_a_m_modern_05": "m_modern", "x_a_m_yangban_01": "m_yangban", "x_a_m_yangban_05": "m_yangban", "x_a_merchant_01": "merchant", "x_a_merchant_05": "merchant", "x_a_monk_01": "monk", "x_a_monk_05": "monk", "x_a_mudang_01": "mudang", "x_a_mudang_05": "mudang", "x_a_podol_01": "podol", "x_a_podol_05": "podol", "x_a_samurai_01": "samurai", "x_a_samurai_05": "samurai", "x_a_seonbi_01": "seonbi", "x_a_seonbi_05": "seonbi", "x_l_en_m3": "western", "x_l_en_f1": "western", "x_l_en_f3": "western", "x_l_ja_m4": "western", "x_l_ja_f3": "western", "x_l_zh-CN_f3": "western", "x_l_zh-CN_m6": "western", "x_l_zh-CN_m10": "western", "x_l_ja_m3": "western", "x_l_ja_f4": "western", "x_l_zh-CN_f2": "western", "x_l_en_m2": "western", "x_l_zh-CN_m3": "western", "x_l_zh-TW_m2": "western", "x_l_zh-TW_m3": "western", "x_l_zh-TW_f3": "western", "x_l_zh-TW_f5": "western", "x_l_vi_m1": "western", "x_l_vi_m4": "western", "x_l_vi_f1": "western", "x_l_vi_f4": "western", "x_l_th_m2": "western", "x_l_th_m3": "western", "x_l_th_f1": "western", "x_l_th_f3": "western", "x_l_id_m1": "western", "x_l_id_m2": "western", "x_l_id_f1": "western", "x_l_id_f2": "western", "x_l_es_m1": "western", "x_l_es_m4": "western", "x_l_es_f1": "western", "x_l_es_f2": "western", "x_l_pt_m4": "western", "x_l_pt_m5": "western", "x_l_pt_f2": "western", "x_l_pt_f3": "western", "x_l_de_m2": "western", "x_l_de_m3": "western", "x_l_de_m4": "western", "x_l_de_f1": "western", "x_l_de_f2": "western", "x_l_fr_m1": "western", "x_l_fr_m3": "western", "x_l_fr_f1": "western", "x_l_fr_f3": "western", "x_l_it_m1": "western", "x_l_it_m4": "western", "x_l_it_f1": "western", "x_l_it_f4": "western", "x_l_pl_m4": "western", "x_l_pl_m5": "western", "x_l_pl_f1": "western", "x_l_pl_f4": "western", "x_l_ru_m1": "western", "x_l_ru_m4": "western", "x_l_ru_f1": "western", "x_l_ru_f2": "western", "x_l_uk_m2": "western", "x_l_uk_m3": "western", "x_l_uk_f1": "western", "x_l_uk_f3": "western", "x_l_tr_m1": "western", "x_l_tr_m4": "western", "x_l_tr_f2": "western", "x_l_tr_f3": "western", "x_l_ar_m1": "western", "x_l_ar_m2": "western", "x_l_ar_f1": "western", "x_l_ar_f2": "western"};
(function () {
  try { PT_EXTRA.forEach(function (k) { if (typeof loadImg === 'function') loadImg('pt_' + k, 'img/pt_' + k + '.webp'); }); } catch (e) {}
  try { PT_EXTRA.forEach(function (k) { var b = PT_EXTRA_BASE[k]; if (typeof P1N !== 'undefined' && b && P1N[b] && !P1N[k]) P1N[k] = P1N[b]; if (typeof P1_FEM !== 'undefined' && P1_FEM.has(b)) P1_FEM.add(k); }); } catch (e) {}
})();

/* 1202 정리: 고르기 목록 = 기본 초상 하나마다 바로 뒤에 같은 종류 추가 초상 */
function PT_ORDERED() { var base = (typeof PT_NAMES !== 'undefined' ? PT_NAMES : []).filter(function (k) { return k !== 'm_king'; }); var out = [], used = {};
  base.forEach(function (b) { if (!PT_HIDE.has(b)) out.push(b); PT_EXTRA.forEach(function (x) { if (PT_EXTRA_BASE[x] === b) { out.push(x); used[x] = 1; } }); });
  PT_EXTRA.forEach(function (x) { if (!used[x]) out.push(x); }); return out; }

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_en_f1", "x_l_en_f3"]);   /* 1202 언어 초상 여자 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_en_f1", "x_l_en_f3"]);   /* 1202 언어 초상 여자 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_en_f1", "x_l_en_f3"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_ja_m4", "x_l_ja_f3"].forEach(function (k) { window.PT_NAME_X[k] = "일본인|Japanese|日本人|日本人|日本人|Japonés|Japonês|Japaner|Japonais|Японец|Người Nhật|Orang Jepang|Japon|Japończyk|Giapponese|Японець|ชาวญี่ปุ่น|ياباني|जापानी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_ja_f3"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_zh-CN_f3"].forEach(function (k) { window.PT_NAME_X[k] = "중국인|Chinese|中国人|中国人|中國人|Chino|Chinês|Chinese|Chinois|Китаец|Người Trung Quốc|Orang Tionghoa|Çinli|Chińczyk|Cinese|Китаєць|ชาวจีน|صيني|चीनी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_zh-CN_f3"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_zh-CN_m6", "x_l_zh-CN_m10"].forEach(function (k) { window.PT_NAME_X[k] = "중국인|Chinese|中国人|中国人|中國人|Chino|Chinês|Chinese|Chinois|Китаец|Người Trung Quốc|Orang Tionghoa|Çinli|Chińczyk|Cinese|Китаєць|ชาวจีน|صيني|चीनी"; });   /* 1202 언어 초상 이름 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_ja_m3", "x_l_ja_f4"].forEach(function (k) { window.PT_NAME_X[k] = "일본인|Japanese|日本人|日本人|日本人|Japonés|Japonês|Japaner|Japonais|Японец|Người Nhật|Orang Jepang|Japon|Japończyk|Giapponese|Японець|ชาวญี่ปุ่น|ياباني|जापानी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_ja_f4"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_zh-CN_f2"].forEach(function (k) { window.PT_NAME_X[k] = "중국인|Chinese|中国人|中国人|中國人|Chino|Chinês|Chinese|Chinois|Китаец|Người Trung Quốc|Orang Tionghoa|Çinli|Chińczyk|Cinese|Китаєць|ชาวจีน|صيني|चीनी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_zh-CN_f2"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_zh-CN_m3"].forEach(function (k) { window.PT_NAME_X[k] = "중국인|Chinese|中国人|中国人|中國人|Chino|Chinês|Chinese|Chinois|Китаец|Người Trung Quốc|Orang Tionghoa|Çinli|Chińczyk|Cinese|Китаєць|ชาวจีน|صيني|चीनी"; });   /* 1202 언어 초상 이름 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_zh-TW_m2", "x_l_zh-TW_m3", "x_l_zh-TW_f3", "x_l_zh-TW_f5"].forEach(function (k) { window.PT_NAME_X[k] = "대만인|Taiwanese|台湾人|台湾人|臺灣人|Taiwanés|Taiwanês|Taiwaner|Taïwanais|Тайванец|Người Đài Loan|Orang Taiwan|Tayvanlı|Tajwańczyk|Taiwanese|Тайванець|ชาวไต้หวัน|تايواني|ताइवानी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_zh-TW_f3", "x_l_zh-TW_f5"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_vi_m1", "x_l_vi_m4", "x_l_vi_f1", "x_l_vi_f4"].forEach(function (k) { window.PT_NAME_X[k] = "베트남인|Vietnamese|ベトナム人|越南人|越南人|Vietnamita|Vietnamita|Vietnamese|Vietnamien|Вьетнамец|Người Việt|Orang Vietnam|Vietnamlı|Wietnamczyk|Vietnamita|В'єтнамець|ชาวเวียดนาม|فيتنامي|वियतनामी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_vi_f1", "x_l_vi_f4"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_th_m2", "x_l_th_m3", "x_l_th_f1", "x_l_th_f3"].forEach(function (k) { window.PT_NAME_X[k] = "태국인|Thai|タイ人|泰国人|泰國人|Tailandés|Tailandês|Thailänder|Thaïlandais|Таец|Người Thái|Orang Thailand|Taylandlı|Taj|Tailandese|Таєць|ชาวไทย|تايلاندي|थाई"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_th_f1", "x_l_th_f3"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_id_m1", "x_l_id_m2", "x_l_id_f1", "x_l_id_f2"].forEach(function (k) { window.PT_NAME_X[k] = "인도네시아인|Indonesian|インドネシア人|印尼人|印尼人|Indonesio|Indonésio|Indonesier|Indonésien|Индонезиец|Người Indonesia|Orang Indonesia|Endonezyalı|Indonezyjczyk|Indonesiano|Індонезієць|ชาวอินโดนีเซีย|إندونيسي|इंडोनेशियाई"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_id_f1", "x_l_id_f2"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_es_m1", "x_l_es_m4", "x_l_es_f1", "x_l_es_f2"].forEach(function (k) { window.PT_NAME_X[k] = "히스패닉|Hispanic|ヒスパニック|西班牙裔|西班牙裔|Hispano|Hispânico|Hispanoamerikaner|Hispanique|Латиноамериканец|Người gốc Tây Ban Nha|Orang Hispanik|Hispanik|Latynos|Ispanico|Латиноамериканець|ชาวฮิสแปนิก|إسباني|हिस्पैनिक"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_es_f1", "x_l_es_f2"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_pt_m4", "x_l_pt_m5", "x_l_pt_f2", "x_l_pt_f3"].forEach(function (k) { window.PT_NAME_X[k] = "포르투갈어권|Lusophone|ポルトガル語圏|葡语人|葡語人|Lusófono|Lusófono|Lusophoner|Lusophone|Португалоязычный|Người nói tiếng Bồ Đào Nha|Orang Lusofon|Portekizce konuşan|Luzofon|Lusofono|Португаломовний|ชาวลูโซโฟน|ناطق بالبرتغالية|पुर्तगाली भाषी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_pt_f2", "x_l_pt_f3"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_de_m2", "x_l_de_m3"].forEach(function (k) { window.PT_NAME_X[k] = "독일인|German|ドイツ人|德国人|德國人|Alemán|Alemão|Deutscher|Allemand|Немец|Người Đức|Orang Jerman|Alman|Niemiec|Tedesco|Німець|ชาวเยอรมัน|ألماني|जर्मन"; });   /* 1202 언어 초상 이름 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_de_m4"].forEach(function (k) { window.PT_NAME_X[k] = "독일인|German|ドイツ人|德国人|德國人|Alemán|Alemão|Deutscher|Allemand|Немец|Người Đức|Orang Jerman|Alman|Niemiec|Tedesco|Німець|ชาวเยอรมัน|ألماني|जर्मन"; });   /* 1202 언어 초상 이름 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_de_f1", "x_l_de_f2"].forEach(function (k) { window.PT_NAME_X[k] = "독일인|German|ドイツ人|德国人|德國人|Alemán|Alemão|Deutscher|Allemand|Немец|Người Đức|Orang Jerman|Alman|Niemiec|Tedesco|Німець|ชาวเยอรมัน|ألماني|जर्मन"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_de_f1", "x_l_de_f2"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_fr_m1", "x_l_fr_m3", "x_l_fr_f1", "x_l_fr_f3"].forEach(function (k) { window.PT_NAME_X[k] = "프랑스인|French|フランス人|法国人|法國人|Francés|Francês|Franzose|Français|Француз|Người Pháp|Orang Prancis|Fransız|Francuz|Francese|Француз|ชาวฝรั่งเศส|فرنسي|फ़्रांसीसी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_fr_f1", "x_l_fr_f3"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_it_m1", "x_l_it_m4", "x_l_it_f1", "x_l_it_f4"].forEach(function (k) { window.PT_NAME_X[k] = "이탈리아인|Italian|イタリア人|意大利人|義大利人|Italiano|Italiano|Italiener|Italien|Итальянец|Người Ý|Orang Italia|İtalyan|Włoch|Italiano|Італієць|ชาวอิตาลี|إيطالي|इतालवी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_it_f1", "x_l_it_f4"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_pl_m4", "x_l_pl_m5", "x_l_pl_f1", "x_l_pl_f4"].forEach(function (k) { window.PT_NAME_X[k] = "폴란드인|Polish|ポーランド人|波兰人|波蘭人|Polaco|Polonês|Pole|Polonais|Поляк|Người Ba Lan|Orang Polandia|Polonyalı|Polak|Polacco|Поляк|ชาวโปแลนด์|بولندي|पोलिश"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_pl_f1", "x_l_pl_f4"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_ru_m1", "x_l_ru_m4", "x_l_ru_f1", "x_l_ru_f2"].forEach(function (k) { window.PT_NAME_X[k] = "러시아인|Russian|ロシア人|俄罗斯人|俄羅斯人|Ruso|Russo|Russe|Russe|Россиянин|Người Nga|Orang Rusia|Rus|Rosjanin|Russo|Росіянин|ชาวรัสเซีย|روسي|रूसी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_ru_f1", "x_l_ru_f2"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_uk_m2", "x_l_uk_m3", "x_l_uk_f1", "x_l_uk_f3"].forEach(function (k) { window.PT_NAME_X[k] = "우크라이나인|Ukrainian|ウクライナ人|乌克兰人|烏克蘭人|Ucraniano|Ucraniano|Ukrainer|Ukrainien|Украинец|Người Ukraina|Orang Ukraina|Ukraynalı|Ukrainiec|Ucraino|Українець|ชาวยูเครน|أوكراني|यूक्रेनी"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_uk_f1", "x_l_uk_f3"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_tr_m1", "x_l_tr_m4", "x_l_tr_f2", "x_l_tr_f3"].forEach(function (k) { window.PT_NAME_X[k] = "튀르키예인|Turk|トルコ人|土耳其人|土耳其人|Turco|Turco|Türke|Turc|Турок|Người Thổ Nhĩ Kỳ|Orang Turki|Türk|Turek|Turco|Турок|ชาวตุรกี|تركي|तुर्क"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_tr_f2", "x_l_tr_f3"]);   /* 1202 언어 초상 여자 */

window.PT_NAME_X = window.PT_NAME_X || {}; ["x_l_ar_m1", "x_l_ar_m2", "x_l_ar_f1", "x_l_ar_f2"].forEach(function (k) { window.PT_NAME_X[k] = "아랍인|Arab|アラブ人|阿拉伯人|阿拉伯人|Árabe|Árabe|Araber|Arabe|Араб|Người Ả Rập|Orang Arab|Arap|Arab|Arabo|Араб|ชาวอาหรับ|عربي|अरब"; });   /* 1202 언어 초상 이름 */

window.PT_FEM_X = (window.PT_FEM_X || []).concat(["x_l_ar_f1", "x_l_ar_f2"]);   /* 1202 언어 초상 여자 */
