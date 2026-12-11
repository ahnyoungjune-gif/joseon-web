/* ==== gear3d_map1210.js (12/10 설계2): 아이템 키 ↔ 3D 부품(GLB) 짝짓는 표 — 웹 전용 ====
   부품(gear3d_glb/<키>.glb)은 모두 같은 뼈대(mixamorig)에 묶인 것. 표에 없는 아이템은 default 부품을 보여준다.
   p = 부품 키, t = 색 바꾸기(문양 대신 한 빛깔; 같은 부품 틀에서 색만 달리 보일 때). 무기: walk=걸을 때, attack=휘두를 때 켜는 부품.
   25종 3면도 기준(img/item_3d/<영문키>_3view.png): 만든 것 = armor_dujeong, armor_gyeongbeon, helm_cheomju(기본 helm), helm_iron(아이템 없음), hat_jeollip, hat_gat,
   boots_mokhwa(기본 boots), boots_mituri, robe_dopo, glove_leather(기본 bracers), wpn_hwando, wpn_woldo, amu_norigae·oknorigae(칸 없음).
   아직 없는 것: 사인검·창·활·조총·방패·반지·팔찌·갑옷 나머지·철장갑 등(기본 부품 표시). */
window.GEAR3D_MAP = {
  default: { armor: 'armor_dujeong', hat: 'helm', shoe: 'boots', glove: 'bracers', brace: 'bracers', robe: 'robe_dopo' },
  armor: { a1: { p: 'armor_dujeong', t: '#8a6a45' }, a2: { p: 'armor_dujeong' }, a3: { p: 'armor_gyeongbeon' }, a4: { p: 'armor_dujeong', t: '#b08a3a' } },
  hat: { h2: { p: 'hat_gat', hair: true }, h6: { p: 'hat_jeollip' }, h9: { p: 'hat_jeollip' }, h3: { p: 'hat_gat', hair: true }, h7: { p: 'hat_gat', hair: true }, h8: { p: 'hat_gat', hair: true } },
  shoe: { s1: { p: 'boots_mituri' }, s2: { p: 'boots_mituri' }, s5: { p: 'boots_mituri' }, s6: { p: 'boots_mituri', t: '#6b4a2a' } },
  robe: { o1: { p: 'robe_dopo', t: '#efece2' }, o2: { p: 'robe_dopo' }, o3: { p: 'robe_dopo', t: '#344d7a' }, o4: { p: 'robe_dopo', t: '#e6e2d6' }, o5: { p: 'robe_dopo', t: '#8a7a64' }, o6: { p: 'robe_dopo', t: '#274685' }, o7: { p: 'robe_dopo', t: '#6a5a46' }, o8: { p: 'robe_dopo', t: '#7a2c2c' }, o9: { p: 'robe_dopo', t: '#2f4a64' } },
  weapon: {
    w1: { walk: ['hwando_sheathed', 'scabbard'], attack: ['hwando_drawn', 'scabbard'] },
    w4: { walk: ['hwando_sheathed', 'scabbard'], attack: ['hwando_drawn', 'scabbard'] },
    w6: { walk: ['wpn_woldo_back'], attack: ['wpn_woldo'] },
    w3: { walk: ['wpn_spear_back'], attack: ['wpn_spear'], clip: 'AttackThrust' },
    saingeom: { walk: ['wpn_saingeom_sheathed', 'wpn_saingeom_scabbard'], attack: ['wpn_saingeom', 'wpn_saingeom_scabbard'] },
    '*': { walk: ['hwando_sheathed', 'scabbard'], attack: ['hwando_drawn', 'scabbard'] }
  },
  ranged: {
    w2: { walk: ['wpn_bow_back'], attack: ['wpn_bow'], clip: 'AttackBow' }, w5: { walk: ['wpn_bow_back'], attack: ['wpn_bow'], clip: 'AttackBow' },
    jochong: { walk: ['wpn_gun_back'], attack: ['wpn_gun'], clip: 'AttackGun' }
  },
  shield: { d1: { p: 'shield_round', t: '#7a5a30', tm: 'face' }, d2: { p: 'shield_round' }, d3: { p: 'shield_round', t: '#6a6e74', tm: 'face' } },
  none: ['coat']
};
