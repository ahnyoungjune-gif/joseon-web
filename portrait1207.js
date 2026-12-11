/* ==== portrait1207.js — 조합식 초상화 (설계6, 12/07) ====
   ID(정수) → 고정 시드 → 부위 조합. 같은 (id, sex, age, rank, region) 는 언제나 같은 얼굴(유니티 C# 과 같은 해시·같은 표).
   사용: Portrait1207.draw(canvas|img, {id, sex, age, rank, region, job, wedding, outing, size})
         Portrait1207.url(opts) → data URL, Portrait1207.fromNamed(rec) / fromNpc(obj) → opts, Portrait1207.idOf('문자열') → 정수 ID.
   그림 규칙: 부위 그림은 제미나이가 그린다(직접 그리지 않음). img/pp/manifest.json 에 적힌 부위만 쓰고, 없는 부위는 임시 단색 실루엣으로 대신한다.
   체험판 판별은 window.DEMO.years <= 2 로만(캐시 상한만 줄임). 모든 숫자는 상수. 파일 하나로 끝(체험판 부위 그림은 setParts 로 주입).
   관모 고증(사용자 12/07): 여자 갓·패랭이·사모 금지, 상민·천민 갓·사모·탕건·정자관 금지 → HAT_BAN 표를 선택 뒤에 한 번 더 검사한다. */
(function (root) {
  'use strict';
  const V = 1;                                        // 표 버전(바꾸면 유니티 JSON 도 다시 뽑을 것)
  const SALT = 0x5EED1207 | 0;                        // 시드 소금(유니티와 같아야 함)
  const W = 256, H = 320;                             // 논리 캔버스. 눈높이 y=140(44%), 얼굴 중심 x=128
  const EYE_Y = 140, CX = 128;
  const PP_DIR = 'img/pp/';                           // 부위 그림 폴더(<키>.webp) — 512×640 을 256×320 으로 줄여 넣음
  const CAP_WEB = 96, CAP_DEMO = 40;                  // 캔버스 LRU 개수 상한
  const CAP_BYTES_WEB = 24 * 1024 * 1024, CAP_BYTES_DEMO = 10 * 1024 * 1024;   // LRU 메모리 상한(가로×세로×4 바이트 합)
  const LOW_DIVISOR = 2, LOW_MAX_SIZE = 160, LOW_MEM_GB = 2;    // 저사양(기기 메모리 ≤2GB 또는 터치 전용): 캐시 절반, 얼굴 가로 최대 160px
  const REQUIRED_LAYERS = ['face', 'eyes', 'brow', 'nose', 'mouth', 'hair', 'cloth'];   // 이 부위 그림이 모두 있어야 그림으로 그림(관모·수염은 선택됐으면 필수) — 일부만 왔을 때 섞여 그려지지 않게
  const DEFAULT_SIZE = 128;                           // 기본 가로 px (세로 = ×1.25)
  const AGE_CHILD = 14, AGE_TEEN = 19, AGE_MID = 35, AGE_OLD = 50, AGE_ELDER = 65;   // 나이 경계

  const isDemo = () => { try { return !!(root.DEMO && root.DEMO.years <= 2); } catch (e) { return false; } };

  // ---------- 해시(유니티와 같음: 32비트 정수만) ----------
  function mix32(x) { x = x | 0; x ^= x >>> 16; x = Math.imul(x, 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); x ^= x >>> 16; return x >>> 0; }
  function hAxis(id, axis) { return mix32(((id | 0) ^ Math.imul(axis + 1, 0x9E3779B1)) + SALT); }
  function idOf(s) {                                  // 문자열 → 정수 ID (FNV-1a, UTF-8 바이트)
    let h = 0x811C9DC5, bytes;
    try { bytes = new TextEncoder().encode(String(s)); } catch (e) { bytes = Array.from(String(s), c => c.charCodeAt(0) & 255); }
    for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  const AX = { FACE: 1, EYES: 2, BROW: 3, NOSE: 4, MOUTH: 5, BEARD: 6, BEARDON: 7, WR: 8, WRB: 9, HAIR: 10, HAT: 11, CLOTH: 12, DYE: 13, SKIN: 14, HCOL: 15,
    MARK: 16, MARKON: 17, ACC: 18, ACCON: 19, MAKEUP: 20, BG: 21, TILT: 22, OUTING: 23, WEDDING: 24, TEEN: 25, BALD: 26, GRAYJ: 27, MAKEON: 28, SEX: 29, AGE: 30, MOD: 31, DAN: 32, MODSUB: 33 };

  // ---------- 부위 목록 (키 = 파일 이름, 요청서와 같은 표에서 뽑음) ----------
  const NOSE_A = 9;                                   // 동양 코 그림 수. 코 2장(no_a_08·09)이 도착하는 날 9 로 바꾼다(얼굴 선택이 바뀜 → 그림 도착 전에만 바꿀 것). 유니티 Portrait1207.NOSE_A 와 같게.
  const nk = (p, n) => Array.from({ length: n }, (_, i) => p + String(i + 1).padStart(2, '0'));
  const PARTS = {
    face: [...nk('fa_m_', 8), ...nk('fa_f_', 6), ...nk('fa_c_', 2)],
    eyes: [...nk('ey_m_', 8), ...nk('ey_f_', 8), ...nk('ey_c_', 2), ...nk('ey_w_', 4)],
    brow: [...nk('br_m_', 6), ...nk('br_f_', 6), ...nk('br_w_', 2)],
    nose: [...nk('no_a_', NOSE_A), ...nk('no_w_', 3)],
    mouth: [...nk('mo_m_', 6), ...nk('mo_f_', 6), ...nk('mo_c_', 2)],
    beard: [...nk('bd_k_', 8), ...nk('bd_w_', 4)],
    wrinkle: nk('wr_', 5),
    hair: ['hm_top_1', 'hm_top_2', 'hm_top_3', 'hm_chonggak', 'hm_short', 'hm_wild', 'hm_shaved', 'hm_bald', 'hq_1', 'hq_2', 'hj_1', 'hj_2', 'hw_1', 'hw_2', 'hw_3', 'hw_4',
      'hf_jjok_1', 'hf_jjok_2', 'hf_jjok_3', 'hf_eoyeo', 'hf_keun', 'hf_eonjeun', 'hf_saengang', 'hf_daenggi', 'hf_shaved', 'hq_f_1', 'hj_f_1', 'hw_f_1', 'hw_f_2', 'hc_1', 'hc_2', 'hc_3', 'hm_dan_1', 'hm_dan_2', 'hf_tre'],
    hat: ['gat_1', 'gat_2', 'gat_3', 'tang', 'jeongja', 'samo', 'paeng_1', 'paeng_2', 'beong', 'jeonrip', 'jurip', 'songnak', 'jokduri', 'hwagwan', 'jeonmo', 'ssugae', 'jangot', 'neoul',
      'bokgeon', 'sugeon', 'satgat', 'qing_1', 'qing_2', 'wae_1', 'west_1', 'west_2', 'hat_jungjeol', 'hat_mil', 'hat_stu', 'hat_pol'],
    cloth: ['cl_yb_m_1', 'cl_yb_m_2', 'cl_yb_m_3', 'cl_of_1', 'cl_of_2', 'cl_of_3', 'cl_mu_1', 'cl_mu_2', 'cl_mu_3', 'cl_mj_1', 'cl_sm_m_1', 'cl_sm_m_2', 'cl_sm_m_3', 'cl_ch_m_1', 'cl_ch_m_2',
      'cl_monk_1', 'cl_monk_2', 'cl_yb_f_1', 'cl_yb_f_2', 'cl_yb_f_3', 'cl_sm_f_1', 'cl_sm_f_2', 'cl_sm_f_3', 'cl_gi_1', 'cl_gi_2', 'cl_gn_1', 'cl_gn_2', 'cl_roy_1', 'cl_roy_2',
      'cl_ch_k_1', 'cl_ch_k_2', 'cl_mudang', 'cl_q_1', 'cl_q_2', 'cl_q_3', 'cl_q_4', 'cl_w_1', 'cl_w_2', 'cl_w_3', 'cl_w_4', 'cl_e_1', 'cl_e_2', 'cl_e_3', 'cl_e_4', 'cl_mo_suit', 'cl_mo_mil', 'cl_mo_off', 'cl_mo_pol', 'cl_mo_nw', 'cl_mo_stu', 'cl_mo_mw', 'cl_mo_wf'],
    mark: nk('mk_', 9),
    acc: ['ac_glasses_a', 'ac_glasses_b', 'ac_earring_w', 'ac_necklace_w', 'ac_binyeo_gold', 'ac_binyeo_jade'],
    makeup: nk('mu_', 4)
  };
  // 천 색을 입힐 수 있는 옷(나머지는 색이 고정: 관복·갑옷·승복·곤룡포·무당옷·갓 등)
  const DYE_OK = new Set(['cl_yb_m_1', 'cl_yb_m_2', 'cl_yb_m_3', 'cl_mj_1', 'cl_sm_m_1', 'cl_sm_m_2', 'cl_sm_m_3', 'cl_ch_m_1', 'cl_ch_m_2', 'cl_yb_f_1', 'cl_yb_f_2', 'cl_sm_f_1', 'cl_sm_f_2', 'cl_sm_f_3',
    'cl_gi_1', 'cl_gi_2', 'cl_gn_1', 'cl_ch_k_1', 'cl_ch_k_2', 'cl_q_3', 'cl_w_2', 'cl_w_3', 'cl_w_4', 'cl_e_1', 'cl_e_2', 'cl_e_4', 'cl_mo_nw']);
  // 머리카락·수염·눈썹처럼 나이에 따라 희어지는 부위
  const WR_ALPHA = 0.5;                                // 나이 주름 불투명도(겹치면 문신·흉터처럼 짙어 절반으로 — 12/09 마스터봇)
  const HAIR_HIDE_HATS = ['sugeon', 'ssugae', 'jangot', 'songnak', 'neoul'];   // 머리를 다 덮는 쓰개 — 밑 머리가 밖으로 비치지 않게 머리 층을 안 그림
  const GRAY_LAYERS = ['brow', 'beard', 'hair'];

  // ---------- 색 표 ----------
  const SKIN = ['#ffffff', '#f7ece4', '#f1ddc8', '#e8cdb0', '#dcb894', '#cfa27c', '#bf8d68', '#a97756', '#8f6246', '#74503a'];  // 곱하기 색(바탕 그림은 밝은 살색)
  const SKIN_RANGE = { yangban: [1, 4], jungin: [2, 5], sangmin: [3, 7], cheonmin: [4, 8], work: [3, 8], qing: [2, 6], wae: [2, 5], west: [0, 4] };   // [최소, 최대] 포함
  const DYE = ['#ffffff', '#e9e4d8', '#b9c4d6', '#7c93b8', '#4f6a99', '#9aa58a', '#c9b46a', '#b98b5e', '#a5584d', '#c9788a', '#8a6fa6', '#6f8f6a', '#4a4a4a', '#d9c0c0'];
  const DYE_W_LO = [40, 14, 6, 8, 6, 5, 4, 5, 3, 1, 1, 3, 3, 1];    // 상민·천민: 흰옷이 많다
  const DYE_W_UP = [8, 8, 8, 12, 10, 8, 8, 6, 8, 8, 6, 8, 4, 6];
  const HAIR_COL = ['#1a1512', '#2a1d16', '#3b2a1e', '#5a3a22', '#7a5a34', '#caa86a'];     // 검정 위주, 서양 갈색·금발
  const HAIR_W_EA = [60, 30, 10, 0, 0, 0], HAIR_W_WEST = [10, 14, 22, 24, 18, 12];
  const GRAY = '#d8d6d0';
  const BG = ['#e8dcc4', '#e3d5b8', '#d9d2bf', '#d4cdb4', '#cfd5c6', '#cbd2d0', '#d8cfc9', '#dccdb0', '#d0c5a8', '#e0d7c2', '#c9c4b0', '#d6c9b9'];   // 한지·벽 빛깔

  // ---------- 신분·성별·나이·지역 → 허용 부위 표 (고증) ----------
  const RANKS = ['yangban', 'jungin', 'sangmin', 'cheonmin', 'mugwan', 'monk', 'gisaeng', 'gungnyeo', 'official', 'royal', 'mudang'];
  const RANK_ALIAS = { '양반': 'yangban', '선비': 'yangban', '유생': 'yangban', '중인': 'jungin', '역관': 'jungin', '의원': 'jungin', '아전': 'jungin', '훈장': 'jungin', '상민': 'sangmin', '평민': 'sangmin', '백성': 'sangmin', '양인': 'sangmin',
    '천민': 'cheonmin', '노비': 'cheonmin', '백정': 'cheonmin', '광대': 'cheonmin', '머슴': 'cheonmin', '무관': 'mugwan', '군인': 'mugwan', '포졸': 'mugwan', '승려': 'monk', '스님': 'monk', '기생': 'gisaeng',
    '궁녀': 'gungnyeo', '내시': 'gungnyeo', '관리': 'official', '문관': 'official', '대감': 'official', '왕': 'royal', '왕족': 'royal', '왕비': 'royal', '무당': 'mudang' };
  // 직업 이름(유니티 Citizen1207.JOBS 와 같은 낱말) → 신분
  const JOB_RANK = { '농부': 'sangmin', '상인': 'sangmin', '선비': 'yangban', '주모': 'sangmin', '포졸': 'mugwan', '기생': 'gisaeng', '승려': 'monk', '백정': 'cheonmin', '역관': 'jungin', '대장장이': 'sangmin',
    '어부': 'sangmin', '뱃사공': 'sangmin', '머슴': 'cheonmin', '과부': 'sangmin', '유생': 'yangban', '아전': 'jungin', '의원': 'jungin', '무당': 'mudang', '광대': 'cheonmin', '훈장': 'jungin',
    '보부상': 'sangmin', '장인': 'sangmin', '백정(소)': 'cheonmin', '대감': 'official' };
  const KEY_RANK = { bandit: 'cheonmin', daegam: 'official', doctor: 'jungin', farmer: 'sangmin', gisaeng: 'gisaeng', hunjang: 'jungin', hunter: 'sangmin', jumo: 'sangmin', merchant: 'sangmin', monk: 'monk',
    mudang: 'mudang', peddler: 'sangmin', podol: 'mugwan', seonbi: 'yangban', smith: 'sangmin', m_king: 'royal', f_queen: 'royal', m_general: 'mugwan', m_yangban: 'yangban', f_noble: 'yangban', m_common: 'sangmin', f_common: 'sangmin' };
  const KEY_REGION = { jurchen: 'qing', samurai: 'wae', western: 'west' };
  const JOBS = ['농부', '상인', '선비', '주모', '포졸', '기생', '승려', '백정', '역관', '대장장이', '어부', '뱃사공', '머슴', '과부', '유생', '아전', '의원', '무당', '광대', '훈장', '사냥꾼', '보부상', '도공', '목수'];   // 유니티 Citizen1207.JOBS 와 같은 순서
  JOB_RANK['사냥꾼'] = 'sangmin'; JOB_RANK['도공'] = 'sangmin'; JOB_RANK['목수'] = 'sangmin';
  const JOB_FORCE = { '기생': 'gisaeng', '승려': 'monk', '무당': 'mudang', '포졸': 'mugwan' };     // 직업이 신분(cls)보다 우선하는 것
  const JOB_SEX = { '주모': 'f', '기생': 'f', '과부': 'f', '선비': 'm', '포졸': 'm', '유생': 'm', '머슴': 'm', '백정': 'm', '대장장이': 'm', '뱃사공': 'm', '사냥꾼': 'm', '훈장': 'm', '아전': 'm', '역관': 'm' };   // 정해진 성별(없으면 시드가 정함)
  // 한글 직업 설명 문장(역사 인물 「대호군 (과학자)」 같은 것) → 신분: 위에서부터 먼저 맞는 낱말. 웹 전용(유니티는 직업 번호만 씀).
  const JOB_KW = [['monk', ['승병장', '승려', '스님', '대사)']], ['gisaeng', ['관기', '기생']], ['mudang', ['무당']], ['sangmin', ['어부', '객주', '상인', '접주', '농민', '장사']],
    ['mugwan', ['수사', '통제사', '도원수', '절도사', '도절제사', '순변사', '사령관', '의병장', '장군', '무신', '참모']],
    ['official', ['영의정', '좌의정', '우의정', '판서', '대제학', '대사헌', '승지', '관찰사', '부윤', '목사', '판관', '군수', '현감', '총리', '대신', '검서관', '초계문신', '학사', '대호군', '시종', '섭정', '특사']],
    ['jungin', ['어의', '화원', '역관', '훈장', '의원', '아전']], ['yangban', ['선비', '실학자', '서예가', '학자', '지리학자', '개화', '교주', '창시자']]];
  function rankFromText(t) { if (typeof t !== 'string') return null; for (let i = 0; i < JOB_KW.length; i++) for (let k = 0; k < JOB_KW[i][1].length; k++) if (t.indexOf(JOB_KW[i][1][k]) >= 0) return JOB_KW[i][0]; return null; }
  const CLS_RANK = ['cheonmin', 'sangmin', 'jungin', 'official', 'yangban'];     // 유니티 CitizenData.cls 0~4 (3 은 관리로 가정)

  const WT = (o) => Object.keys(o).map(k => [k, o[k]]);                           // {키:가중치} → [[키,가중치]]
  // 관모: [그룹] → 가중치. 그룹 = 신분_성별 / 지역_성별 / child_성별
  const HAT_RULE = {
    yangban_m: WT({ gat_3: 30, gat_1: 30, tang: 20, jeongja: 8, none: 12 }), official_m: WT({ samo: 70, gat_1: 10, tang: 10, none: 10 }), jungin_m: WT({ gat_2: 55, tang: 25, none: 20 }),
    sangmin_m: WT({ paeng_1: 35, paeng_2: 20, sugeon: 20, none: 20, satgat: 5 }), cheonmin_m: WT({ paeng_1: 25, beong: 25, none: 45, satgat: 5 }), mugwan_m: WT({ jeonrip: 50, jurip: 20, beong: 10, none: 5 }),
    monk_m: WT({ none: 55, songnak: 45 }), monk_f: WT({ none: 55, songnak: 45 }), royal_m: WT({ samo: 100 }), royal_f: WT({ none: 60, jokduri: 25, hwagwan: 15 }),
    mudang_m: WT({ none: 40, sugeon: 30, gat_2: 30 }), mudang_f: WT({ none: 60, hwagwan: 20, sugeon: 20 }),
    yangban_f: WT({ none: 35, ssugae: 25, jangot: 25, neoul: 9, jokduri: 6 }), official_f: WT({ none: 35, ssugae: 25, jangot: 25, neoul: 9, jokduri: 6 }), jungin_f: WT({ none: 55, ssugae: 20, jangot: 25 }),
    sangmin_f: WT({ none: 60, sugeon: 25, ssugae: 15 }), cheonmin_f: WT({ none: 75, sugeon: 25 }), mugwan_f: WT({ none: 60, sugeon: 25, ssugae: 15 }),
    gisaeng_f: WT({ none: 45, jeonmo: 40, hwagwan: 15 }), gungnyeo_f: WT({ none: 100 }),
    child_up_m: WT({ bokgeon: 60, none: 40 }), child_up_f: WT({ none: 100 }), child_lo_m: WT({ none: 100 }), child_lo_f: WT({ none: 100 }),
    qing_up_m: WT({ qing_2: 60, qing_1: 40 }), qing_lo_m: WT({ qing_1: 50, none: 50 }), qing_f: WT({ none: 100 }),
    wae_up_m: WT({ wae_1: 40, none: 60 }), wae_lo_m: WT({ none: 100 }), wae_f: WT({ none: 100 }),
    west_m: WT({ west_1: 55, west_2: 15, none: 30 }), west_f: WT({ none: 100 })
  };
  // 혼례(opts.wedding)·외출(opts.outing)은 확률 대신 강제 지정 — 여자만
  const HAT_WEDDING_F = ['jokduri', 'hwagwan'], HAT_OUTING_F = ['ssugae', 'jangot', 'neoul'], HAT_OUTING_GISAENG = ['jeonmo'];
  // 금지 표(검사용): 여자는 갓·패랭이·사모·벙거지·전립·주립·탕건·정자관·삿갓 금지. 상민·천민은 갓·사모·탕건·정자관·전립·주립 금지. 승려는 송낙·무모 외 금지.
  const MALE_ONLY_HATS = ['hat_jungjeol', 'hat_mil', 'hat_stu', 'hat_pol', 'gat_1', 'gat_2', 'gat_3', 'paeng_1', 'paeng_2', 'samo', 'beong', 'jeonrip', 'jurip', 'tang', 'jeongja', 'satgat', 'bokgeon'];
  const GENTRY_HATS = ['gat_1', 'gat_2', 'gat_3', 'samo', 'tang', 'jeongja', 'jeonrip', 'jurip'];
  const HAT_BAN = { f: MALE_ONLY_HATS, low: GENTRY_HATS, monk: ['gat_1', 'gat_2', 'gat_3', 'paeng_1', 'paeng_2', 'samo', 'beong', 'jeonrip', 'jurip', 'tang', 'jeongja', 'satgat'] };

  const HAIR_RULE = {      // [그룹] → 가중치 (hat 처럼 그룹 키). 나이·혼인 보정은 pickHair 에서.
    yangban_m: WT({ hm_top_1: 30, hm_top_2: 40, hm_top_3: 30 }), official_m: WT({ hm_top_2: 50, hm_top_3: 50 }), jungin_m: WT({ hm_top_1: 40, hm_top_2: 40, hm_top_3: 20 }),
    sangmin_m: WT({ hm_top_1: 35, hm_top_2: 35, hm_short: 10, hm_wild: 5, hm_top_3: 15 }), cheonmin_m: WT({ hm_top_1: 30, hm_short: 30, hm_wild: 25, hm_top_2: 15 }),
    mugwan_m: WT({ hm_top_2: 50, hm_top_3: 50 }), monk_m: WT({ hm_shaved: 100 }), royal_m: WT({ hm_top_3: 100 }), mudang_m: WT({ hm_top_1: 50, hm_wild: 50 }),
    yangban_f: WT({ hf_jjok_1: 30, hf_jjok_2: 30, hf_jjok_3: 30, hf_keun: 10 }), official_f: WT({ hf_jjok_1: 30, hf_jjok_2: 30, hf_jjok_3: 30, hf_keun: 10 }), jungin_f: WT({ hf_jjok_1: 40, hf_jjok_2: 30, hf_jjok_3: 30 }),
    sangmin_f: WT({ hf_jjok_1: 45, hf_jjok_2: 40, hf_jjok_3: 15 }), cheonmin_f: WT({ hf_jjok_1: 50, hf_jjok_3: 35, hf_wild: 0 }), mugwan_f: WT({ hf_jjok_1: 50, hf_jjok_2: 50 }),
    monk_f: WT({ hf_shaved: 100 }), royal_f: WT({ hf_keun: 70, hf_eoyeo: 30 }), mudang_f: WT({ hf_jjok_1: 50, hm_wild: 50 }),
    gisaeng_f: WT({ hf_eonjeun: 50, hf_keun: 25, hf_jjok_1: 25 }), gungnyeo_f: WT({ hf_eoyeo: 60, hf_keun: 40 }),
    qing_m: WT({ hq_1: 50, hq_2: 50 }), qing_f: WT({ hq_f_1: 100 }), wae_m: WT({ hj_1: 50, hj_2: 50 }), wae_f: WT({ hj_f_1: 100 }),
    west_m: WT({ hw_1: 30, hw_2: 25, hw_3: 30, hw_4: 15 }), west_f: WT({ hw_f_1: 50, hw_f_2: 50 }), child_m: WT({ hc_1: 50, hc_2: 25, hc_3: 25 }), child_f: WT({ hc_1: 60, hc_3: 40 })
  };
  const CLOTH_RULE = {
    yangban_m: WT({ cl_yb_m_1: 35, cl_yb_m_2: 35, cl_yb_m_3: 30 }), official_m: WT({ cl_of_1: 50, cl_of_2: 30, cl_of_3: 20 }), jungin_m: WT({ cl_mj_1: 60, cl_yb_m_3: 20, cl_sm_m_1: 20 }),
    sangmin_m: WT({ cl_sm_m_1: 45, cl_sm_m_2: 35, cl_sm_m_3: 20 }), cheonmin_m: WT({ cl_ch_m_1: 55, cl_ch_m_2: 20, cl_sm_m_2: 25 }), mugwan_m: WT({ cl_mu_1: 35, cl_mu_2: 25, cl_mu_3: 40 }),
    monk_m: WT({ cl_monk_1: 70, cl_monk_2: 30 }), monk_f: WT({ cl_monk_1: 70, cl_monk_2: 30 }), royal_m: WT({ cl_roy_1: 100 }), royal_f: WT({ cl_roy_2: 100 }), mudang_m: WT({ cl_mudang: 100 }), mudang_f: WT({ cl_mudang: 100 }),
    yangban_f: WT({ cl_yb_f_1: 35, cl_yb_f_2: 65 }), official_f: WT({ cl_yb_f_1: 35, cl_yb_f_2: 65 }), jungin_f: WT({ cl_yb_f_2: 50, cl_sm_f_1: 50 }), sangmin_f: WT({ cl_sm_f_1: 50, cl_sm_f_2: 35, cl_sm_f_3: 15 }),
    cheonmin_f: WT({ cl_sm_f_2: 50, cl_sm_f_3: 50 }), mugwan_f: WT({ cl_sm_f_1: 50, cl_sm_f_2: 50 }), gisaeng_f: WT({ cl_gi_1: 60, cl_gi_2: 40 }), gungnyeo_f: WT({ cl_gn_1: 70, cl_gn_2: 30 }),
    child_m: WT({ cl_ch_k_1: 100 }), child_f: WT({ cl_ch_k_2: 100 }),
    qing_up_m: WT({ cl_q_1: 40, cl_q_2: 60 }), qing_lo_m: WT({ cl_q_3: 100 }), qing_f: WT({ cl_q_4: 100 }), wae_up_m: WT({ cl_w_1: 50, cl_w_2: 50 }), wae_lo_m: WT({ cl_w_3: 100 }), wae_f: WT({ cl_w_4: 100 }),
    west_up_m: WT({ cl_e_1: 100 }), west_lo_m: WT({ cl_e_2: 100 }), west_monk_m: WT({ cl_e_3: 100 }), west_f: WT({ cl_e_4: 100 })
  };
  const CLOTH_WEDDING_F = 'cl_yb_f_3';
  // ---------- 근대(개항기 이후) 시대 규칙: opts.year 가 1876 이상일 때만. 표 = [시작연도, 끝연도, {신분: 퍼센트}] — 위에서부터 먼저 맞는 줄 ----------
  const MOD_FROM = 1876, DAN_YEAR = 1895;            // 개항 · 단발령
  const MOD_PCT = [[1876, 1894, { official: 8, yangban: 4, jungin: 6, mugwan: 5, student: 0, newwoman: 0 }],
    [1895, 1909, { official: 60, yangban: 15, jungin: 25, mugwan: 80, sangmin: 8, cheonmin: 2, student: 55, newwoman: 5 }],
    [1910, 9999, { official: 85, yangban: 45, jungin: 55, mugwan: 90, sangmin: 35, cheonmin: 15, student: 80, newwoman: 25 }]];     // 근대 복식을 입을 확률(%)
  const DAN_PCT = [[1895, 1896, { official: 70, mugwan: 90, yangban: 25, jungin: 30, sangmin: 30, cheonmin: 30 }],    // 단발령 직후: 강제 단발, 반발 큼
    [1897, 1909, { official: 70, mugwan: 90, yangban: 8, jungin: 25, sangmin: 12, cheonmin: 12 }],
    [1910, 9999, { official: 90, mugwan: 95, yangban: 60, jungin: 75, sangmin: 55, cheonmin: 50 }]];                      // 근대 복식이 아니어도 머리만 자른 확률(%)
  const AGE_STUDENT = [12, 25], AGE_NEWWOMAN = [14, 45];                            // 학생·신여성 나이
  const OLD_HATS = ['gat_1', 'gat_2', 'gat_3', 'paeng_1', 'paeng_2', 'samo', 'tang', 'jeongja', 'jeonrip', 'jurip', 'beong', 'satgat'];   // 단발과 안 어울리는 옛 모자
  function rowPct(tbl, year, key) { for (let i = 0; i < tbl.length; i++) if (year >= tbl[i][0] && year <= tbl[i][1]) return tbl[i][2][key] || 0; return 0; }

  // ---------- 입력 정리 ----------
  function normSex(s) { if (s === 'f' || s === 'F' || s === 1 || s === '여' || s === 'female' || s === '여자' || s === 'w') return 'f'; return 'm'; }
  function normRank(r, o) {
    const jn = o && o.job; if (jn !== undefined && jn !== null) { const jk = jobName(jn); if (jk && JOB_FORCE[jk]) return JOB_FORCE[jk]; }
    if (typeof r === 'number') return CLS_RANK[r] || 'sangmin';
    if (RANKS.indexOf(r) >= 0) return r;
    if (r && RANK_ALIAS[r]) return RANK_ALIAS[r];
    const j = o && jobName(o.job); if (j) { if (JOB_RANK[j]) return JOB_RANK[j]; if (KEY_RANK[j]) return KEY_RANK[j]; }
    return rankFromText(j) || 'sangmin';
  }
  function jobName(j) { return typeof j === 'number' ? JOBS[j] : j; }
  function normRegion(g, o) { if (g === 'qing' || g === 'wae' || g === 'west') return g; if (g === 'jurchen' || g === '청' || g === '여진') return 'qing'; if (g === '왜' || g === 'japan') return 'wae'; if (g === '서양' || g === 'europe') return 'west';
    const j = o && jobName(o.job); if (j && KEY_REGION[j]) return KEY_REGION[j]; return 'joseon'; }
  const isUp = r => r === 'yangban' || r === 'official' || r === 'mugwan' || r === 'royal';
  function ageBand(a) { return a <= AGE_CHILD ? 'child' : a <= AGE_TEEN ? 'teen' : a < AGE_OLD ? 'adult' : a < AGE_ELDER ? 'old' : 'elder'; }

  function pickW(list, id, axis) {                  // 가중치 선택(정수만)
    let tot = 0; for (let i = 0; i < list.length; i++) tot += list[i][1];
    if (tot <= 0) return list[0][0];
    let r = hAxis(id, axis) % tot;
    for (let i = 0; i < list.length; i++) { if (r < list[i][1]) return list[i][0]; r -= list[i][1]; }
    return list[list.length - 1][0];
  }
  const pickN = (n, id, axis) => hAxis(id, axis) % n;                      // 0..n-1
  const pct = (id, axis) => hAxis(id, axis) % 100;                         // 0..99
  const rangePick = (rg, id, axis) => rg[0] + (hAxis(id, axis) % (rg[1] - rg[0] + 1));

  // 그룹 키: 지역 밖이면 region_(up|lo)_성별, 어린이는 child_(up|lo)_성별
  function groupOf(rank, sex, band, region) {
    const up = isUp(rank);
    if (band === 'child') return 'child_' + (up ? 'up' : 'lo') + '_' + sex;
    if (region !== 'joseon') return region + (sex === 'f' ? '_f' : (up ? '_up_m' : '_lo_m'));
    let r = rank;
    if (sex === 'f') { if (r === 'gisaeng' || r === 'gungnyeo' || r === 'monk' || r === 'royal' || r === 'mudang' || r === 'yangban' || r === 'official' || r === 'jungin' || r === 'sangmin' || r === 'cheonmin' || r === 'mugwan') return r + '_f'; return 'sangmin_f'; }
    if (r === 'gisaeng') r = 'sangmin'; if (r === 'gungnyeo') r = 'jungin';
    return r + '_m';
  }
  const rulesFor = (tbl, g, fb) => tbl[g] || tbl[fb];

  // ---------- 선택: opts → spec ----------
  function select(o) {
    o = o || {}; if (o.jobKey) o = Object.assign({}, o, { job: o.jobKey });      // 한글 직업 키가 있으면 번역된 job 보다 우선
    const rawId = o.seed !== undefined && o.seed !== null ? o.seed : o.id;               // 얼굴 시드 = seed(웹 난수 / 유니티 Hash(id)); 없으면 id
    const id = (rawId === undefined || rawId === null ? 0 : (typeof rawId === 'string' ? idOf(rawId) : rawId)) >>> 0;
    const sex = normSex(o.sex), age = Math.max(0, Math.min(110, Math.floor(+o.age >= 0 ? +o.age : 30)));
    const rank = normRank(o.rank !== undefined && o.rank !== null ? o.rank : o.cls, o), region = normRegion(o.region, o), band = ageBand(age), child = band === 'child';
    const g = groupOf(rank, sex, band, region);
    const s = { id, sex, age, rank, region, band, group: g };
    const west = region === 'west';
    // 얼굴·눈·눈썹·코·입
    s.face = child ? 'fa_c_' + String(1 + pickN(2, id, AX.FACE)).padStart(2, '0') : sex === 'f' ? 'fa_f_' + String(1 + pickN(6, id, AX.FACE)).padStart(2, '0') : 'fa_m_' + String(1 + pickN(8, id, AX.FACE)).padStart(2, '0');
    s.eyes = west && !child ? 'ey_w_0' + (1 + pickN(4, id, AX.EYES)) : child ? 'ey_c_0' + (1 + pickN(2, id, AX.EYES)) : sex === 'f' ? 'ey_f_0' + (1 + pickN(8, id, AX.EYES)) : 'ey_m_0' + (1 + pickN(8, id, AX.EYES));
    s.brow = west && !child ? 'br_w_0' + (1 + pickN(2, id, AX.BROW)) : (sex === 'f' || child) ? 'br_f_0' + (1 + pickN(6, id, AX.BROW)) : 'br_m_0' + (1 + pickN(6, id, AX.BROW));
    s.nose = west && !child ? 'no_w_0' + (1 + pickN(3, id, AX.NOSE)) : 'no_a_0' + (1 + pickN(NOSE_A, id, AX.NOSE));
    s.mouth = child ? 'mo_c_0' + (1 + pickN(2, id, AX.MOUTH)) : sex === 'f' ? 'mo_f_0' + (1 + pickN(6, id, AX.MOUTH)) : 'mo_m_0' + (1 + pickN(6, id, AX.MOUTH));
    // 피부(곱하기) — 신분이 낮을수록 햇볕에 탐
    const skRange = west ? SKIN_RANGE.west : region === 'qing' ? SKIN_RANGE.qing : region === 'wae' ? SKIN_RANGE.wae : (rank === 'cheonmin' ? SKIN_RANGE.cheonmin : rank === 'sangmin' || rank === 'mugwan' ? SKIN_RANGE.sangmin : rank === 'jungin' ? SKIN_RANGE.jungin : SKIN_RANGE.yangban);
    s.skin = rangePick(skRange, id, AX.SKIN);
    if (rank === 'gisaeng' || rank === 'gungnyeo') s.skin = Math.min(s.skin, 3);
    // 머리카락 색 + 흰머리
    s.hcol = pickW((west ? HAIR_W_WEST : HAIR_W_EA).map((w, i) => [i, w]), id, AX.HCOL);
    const grayStart = AGE_OLD - 5;
    s.gray = age < grayStart ? 0 : age >= AGE_ELDER + 5 ? 100 : Math.min(100, Math.floor((age - grayStart) * 100 / (AGE_ELDER + 5 - grayStart)) + (pct(id, AX.GRAYJ) % 20) - 10);
    s.gray = Math.max(0, Math.min(100, s.gray));
    // 수염
    s.beard = null;
    if (sex === 'm' && !child && age > AGE_TEEN && rank !== 'gisaeng' && rank !== 'gungnyeo') {
      const base = rank === 'monk' ? 5 : rank === 'mugwan' ? 80 : rank === 'sangmin' || rank === 'cheonmin' ? 45 : rank === 'royal' ? 80 : 70;
      const p = age < 30 ? Math.floor(base * 0.4) : base;
      if (pct(id, AX.BEARDON) < p) s.beard = west ? 'bd_w_0' + (1 + pickN(4, id, AX.BEARD)) : 'bd_k_0' + (1 + pickN(8, id, AX.BEARD));
    }
    // 주름
    const wr = [];
    if (age >= AGE_MID) wr.push('wr_01'); if (age >= AGE_OLD) wr.push('wr_02'); if (age >= AGE_ELDER) wr.push('wr_03');
    if (age >= 40 && pct(id, AX.WR) < 40) wr.push('wr_04'); if (age >= 30 && pct(id, AX.WRB) < 25) wr.push('wr_05');
    s.wrinkle = wr;
    // 흉터·점·곰보(곰보는 조선 흔함)
    const mp = pct(id, AX.MARKON); s.mark = mp < 7 ? 'mk_0' + (1 + pickN(9, id, AX.MARK)) : null;
    // 화장(기생·궁녀·혼례)
    s.makeup = (rank === 'gisaeng' || rank === 'gungnyeo' || o.wedding) && sex === 'f' ? 'mu_0' + (1 + pickN(4, id, AX.MAKEUP)) : null;
    // 머리 모양
    const hg = child ? 'child_' + sex : (region !== 'joseon' ? region + '_' + sex : g);
    let hair = pickW(rulesFor(HAIR_RULE, hg, sex === 'f' ? 'sangmin_f' : 'sangmin_m'), id, AX.HAIR);
    if (!child && region === 'joseon') {
      if (sex === 'm' && band === 'teen' && rank !== 'monk' && pct(id, AX.TEEN) < 55) hair = 'hm_chonggak';          // 총각 땋은머리
      if (sex === 'f' && band === 'teen' && rank !== 'monk' && rank !== 'gisaeng' && rank !== 'gungnyeo' && rank !== 'royal') hair = pct(id, AX.TEEN) < 55 ? 'hf_daenggi' : hair;   // 처녀 댕기머리
      if (sex === 'f' && rank === 'gungnyeo' && age < 18) hair = 'hf_saengang';                                     // 어린 궁녀 새앙머리
      if (sex === 'f' && o.wedding && hair === 'hf_daenggi') hair = 'hf_jjok_1';
      if (sex === 'm' && age >= 60 && hair.indexOf('hm_top') === 0 && pct(id, AX.BALD) < 8) hair = 'hm_bald';
    }
    if (hair === 'hf_jjok_3') hair = 'hf_jjok_2';      // jjok_3 그림에 옥비녀가 머리 밖으로 떠 있음 — 쓰지 않음(12/09)
    s.hair = hair;
    // 관모 (고증 표 + 사용자 지시) — 마지막에 금지 검사로 한 번 더 거른다
    let hat;
    const hatG = child ? g : (region !== 'joseon' ? (region === 'west' ? 'west_' + sex : region + (sex === 'f' ? '_f' : (isUp(rank) ? '_up_m' : '_lo_m'))) : g);
    if (sex === 'f' && region === 'joseon' && !child && o.wedding) hat = HAT_WEDDING_F[pickN(2, id, AX.HAT)];
    else if (sex === 'f' && region === 'joseon' && !child && o.outing && rank !== 'monk') hat = (rank === 'gisaeng' ? HAT_OUTING_GISAENG : HAT_OUTING_F)[pickN(rank === 'gisaeng' ? 1 : 3, id, AX.OUTING)];
    else hat = pickW(rulesFor(HAT_RULE, hatG, sex === 'f' ? 'sangmin_f' : 'sangmin_m'), id, AX.HAT);
    s.hat = banHat(hat === 'none' ? null : hat, sex, rank, region, child);
    // 옷
    const cg = child ? 'child_' + sex : (region === 'west' ? (sex === 'f' ? 'west_f' : rank === 'monk' ? 'west_monk_m' : isUp(rank) ? 'west_up_m' : 'west_lo_m') : hatG);
    let cl = pickW(rulesFor(CLOTH_RULE, cg, sex === 'f' ? 'sangmin_f' : 'sangmin_m'), id, AX.CLOTH);
    if (o.wedding && sex === 'f' && region === 'joseon' && !child && (rank === 'yangban' || rank === 'official' || rank === 'jungin' || rank === 'royal')) cl = CLOTH_WEDDING_F;
    s.cloth = cl;
    s.dye = DYE_OK.has(cl) ? pickW((isUp(rank) || rank === 'gisaeng' || rank === 'gungnyeo' ? DYE_W_UP : DYE_W_LO).map((w, i) => [i, w]), id, AX.DYE) : 0;
    // 장신구(안경·비녀·귀걸이)
    let acc = null; const ap = pct(id, AX.ACCON);
    if (west && sex === 'f' && ap < 50) acc = ap < 30 ? 'ac_earring_w' : 'ac_necklace_w';
    else if (west && sex === 'm' && age >= AGE_OLD && ap < 8) acc = 'ac_glasses_b';
    else if (region === 'joseon' && sex === 'm' && age >= AGE_OLD && (rank === 'yangban' || rank === 'official' || rank === 'jungin') && ap < 6) acc = 'ac_glasses_a';
    else if (region === 'joseon' && sex === 'f' && !child && hair.indexOf('hf_jjok') === 0 && !s.hat && ap < 35) acc = ap < 20 ? 'ac_binyeo_gold' : 'ac_binyeo_jade';   // 12/09 비녀 그림을 머리 윤곽에 붙게 고쳐 다시 씀
    s.acc = acc;
    // 근대 규칙(opts.year): 개항(1876) 이후 조선 땅 사람 + 서양인
    const yr = Math.floor(+o.year);
    if (yr >= MOD_FROM && !child) {
      const m = (rank === 'monk' ? 0 : 1);
      if (region === 'joseon') {
        const stu = sex === 'm' && age >= AGE_STUDENT[0] && age <= AGE_STUDENT[1] && rank !== 'monk' && rank !== 'mugwan' && rank !== 'official';
        const nw = sex === 'f' && age >= AGE_NEWWOMAN[0] && age <= AGE_NEWWOMAN[1] && (rank === 'yangban' || rank === 'jungin' || rank === 'sangmin' || rank === 'official');
        const mp = stu ? rowPct(MOD_PCT, yr, 'student') : nw ? rowPct(MOD_PCT, yr, 'newwoman') : (sex === 'm' ? rowPct(MOD_PCT, yr, rank) : 0);
        if (m && pct(id, AX.MOD) < mp) {
          const sub = pct(id, AX.MODSUB);
          if (sex === 'f') { s.cloth = 'cl_mo_nw'; s.dye = pickW((DYE_W_UP).map((w, i) => [i, w]), id, AX.DYE); s.hair = 'hf_tre'; s.hat = null; s.acc = null; s.makeup = null; }
          else {
            s.cloth = stu ? 'cl_mo_stu' : rank === 'mugwan' ? (sub < 30 ? 'cl_mo_pol' : 'cl_mo_mil') : rank === 'official' ? 'cl_mo_off' : 'cl_mo_suit'; s.dye = 0;
            s.hat = stu ? 'hat_stu' : s.cloth === 'cl_mo_pol' ? 'hat_pol' : s.cloth === 'cl_mo_mil' ? 'hat_mil' : (sub < 50 ? 'hat_jungjeol' : null);
            s.hair = (sub % 2) ? 'hm_dan_1' : 'hm_dan_2'; s.acc = (s.acc && /glasses/.test(s.acc)) ? s.acc : null;
          }
        } else if (sex === 'm' && m && yr >= DAN_YEAR && pct(id, AX.DAN) < rowPct(DAN_PCT, yr, rank)) {       // 옷은 옛것, 머리만 단발
          s.hair = (pct(id, AX.MODSUB) % 2) ? 'hm_dan_1' : 'hm_dan_2'; if (s.hat && OLD_HATS.indexOf(s.hat) >= 0) s.hat = null;
        }
      } else if (region === 'west') {                                       // 19세기 서양인(선교사·외국 상인)
        s.cloth = sex === 'f' ? 'cl_mo_wf' : 'cl_mo_mw'; s.dye = 0; if (sex === 'm') s.hat = pct(id, AX.MODSUB) < 40 ? 'hat_jungjeol' : null;
      }
    }
    s.bg = pickN(BG.length, id, AX.BG);
    s.tilt = (pickN(9, id, AX.TILT) - 4);        // −4..+4 (1/10 도 단위 아님: 0.25° 단위, 아래 draw 에서 ×0.25°)
    return s;
  }
  // 관모 금지 검사. 어기면 null(맨머리). 이 함수가 시험의 기준이다.
  function banHat(h, sex, rank, region, child) {
    if (!h) return null;
    if (region === 'joseon') {
      if (sex === 'f' && HAT_BAN.f.indexOf(h) >= 0) return null;
      if ((rank === 'sangmin' || rank === 'cheonmin') && HAT_BAN.low.indexOf(h) >= 0) return null;
      if (rank === 'monk' && HAT_BAN.monk.indexOf(h) >= 0) return null;
      if (child && h !== 'bokgeon' && MALE_ONLY_HATS.indexOf(h) >= 0) return null;
    } else if (sex === 'f' && (h.indexOf('gat') === 0 || h === 'samo' || h.indexOf('paeng') === 0)) return null;
    return h;
  }

  // ---------- 부위 그림 불러오기 ----------
  const partImg = new Map();                         // 키 → {img, state:0 로딩 1 됨 2 없음}
  let manifest = null, manifestTried = false;       // manifest.parts[키] 가 있으면 그림 있음
  const injected = {};                              // setParts 로 넣은 data URL (체험판)
  function setManifest(m) { manifest = m && m.parts ? m : { parts: {} }; }
  const artReady = () => !!(manifest && manifest.parts && manifest.parts.fa_m_01);   // 부위 그림이 왔나(얼굴 한 장이라도 있으면)
  function setParts(map) { if (!map) return; Object.keys(map).forEach(k => { injected[k] = map[k]; if (!manifest) manifest = { v: V, parts: {} }; manifest.parts[k] = 1; partImg.delete(k); }); cacheClear(); }
  function loadManifest() {
    if (manifestTried) return; manifestTried = true;
    try { if (typeof fetch !== 'function' || !/^https?:/.test(root.location && root.location.protocol)) { if (!manifest) manifest = { parts: {} }; return; }
      fetch(PP_DIR + 'manifest.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(m => { if (m && m.parts) { manifest = m; cacheClear(); } else if (!manifest) manifest = { parts: {} }; }).catch(() => { if (!manifest) manifest = { parts: {} }; });
    } catch (e) { if (!manifest) manifest = { parts: {} }; }
  }
  const hasPart = k => !!(manifest && manifest.parts && manifest.parts[k]);
  function getPart(k, onReady) {                     // 그려 줄 Image 또는 null (없거나 로딩 중)
    if (!k || !hasPart(k)) return null;
    let e = partImg.get(k);
    if (!e) { e = { img: new Image(), state: 0, cbs: [] }; partImg.set(k, e);
      e.img.onload = () => { e.state = 1; e.cbs.splice(0).forEach(f => f()); }; e.img.onerror = () => { e.state = 2; e.cbs.length = 0; };
      e.img.src = injected[k] || (PP_DIR + k + '.webp'); }
    if (e.state === 1) return e.img;
    if (e.state === 0 && onReady) e.cbs.push(onReady);
    return null;
  }

  // ---------- 그리기 ----------
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function tinted(img, color, sw, sh) {              // 알파는 그대로, 색만 곱하기 (sw×sh = 그릴 크기)
    const c = mk(sw, sh), g = c.getContext('2d'); g.drawImage(img, 0, 0, sw, sh);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, sw, sh);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0, sw, sh); return c;
  }
  function grayed(img, amt, sw, sh) {                // 흰머리: 회색을 amt% 섞기
    const c = mk(sw, sh), g = c.getContext('2d'); g.drawImage(img, 0, 0, sw, sh);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = amt / 100 * 0.85; g.fillStyle = GRAY; g.fillRect(0, 0, sw, sh); return c;
  }
  // 임시 단색 실루엣 도구
  function ell(g, x, y, rx, ry, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.2832); g.fill(); }
  function poly(g, pts, col) { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
  const HAT_COL = { gat: '#1c1a1d', tang: '#2b2623', samo: '#1f1d22', paeng: '#c8b27a', beong: '#3a342e', jeonrip: '#4a3a30', songnak: '#d8d0bc', jokduri: '#1d1a20', hwagwan: '#a8465a', jeonmo: '#7a5c3a', drape: '#8f8d7e',
    bokgeon: '#26324a', sugeon: '#f0ece0', satgat: '#b99a5e', qing: '#8a2a2a', wae: '#202020', west: '#4a3a2a' };
  const DRAPE = /^(ssugae|jangot|neoul)$/;     // 머리·어깨를 덮되 얼굴은 보이는 가리개: 얼굴 둘레만 그린다
  function drawHat(g, k, faceOpen) {
    const hx = CX, top = 70;
    if (/^gat/.test(k)) { ell(g, hx, 92, 78, 17, HAT_COL.gat); ell(g, hx, 70, 30, 34, HAT_COL.gat); }
    else if (k === 'tang') { poly(g, [96, 96, 160, 96, 154, 56, 102, 56], HAT_COL.tang); }
    else if (k === 'jeongja') { poly(g, [92, 98, 164, 98, 158, 62, 150, 62, 150, 36, 106, 36, 106, 62, 98, 62], HAT_COL.tang); }
    else if (k === 'samo') { poly(g, [92, 98, 164, 98, 160, 52, 128, 40, 96, 52], HAT_COL.samo); poly(g, [162, 78, 214, 70, 214, 82, 162, 90], HAT_COL.samo); poly(g, [94, 78, 42, 70, 42, 82, 94, 90], HAT_COL.samo); }
    else if (/^paeng/.test(k)) { ell(g, hx, 92, 74, 15, HAT_COL.paeng); poly(g, [96, 90, 160, 90, 148, 44, 108, 44], HAT_COL.paeng); }
    else if (k === 'beong') { ell(g, hx, 90, 68, 14, HAT_COL.beong); ell(g, hx, 76, 36, 22, HAT_COL.beong); }
    else if (k === 'jeonrip' || k === 'jurip') { const c = k === 'jurip' ? '#9a2a22' : HAT_COL.jeonrip; ell(g, hx, 90, 74, 14, c); ell(g, hx, 68, 34, 30, c); poly(g, [126, 40, 130, 10, 134, 40], '#c23a30'); }
    else if (k === 'songnak') { poly(g, [86, 100, 170, 100, 128, 30], HAT_COL.songnak); }
    else if (k === 'jokduri') { ell(g, hx, 78, 34, 22, HAT_COL.jokduri); }
    else if (k === 'hwagwan') { ell(g, hx, 76, 40, 26, HAT_COL.hwagwan); ell(g, hx, 62, 14, 10, '#e8c85a'); }
    else if (k === 'jeonmo') { ell(g, hx, 84, 82, 20, HAT_COL.jeonmo); ell(g, hx, 70, 40, 24, HAT_COL.jeonmo); }
    else if (k === 'ssugae' || k === 'jangot' || k === 'neoul') { const a = k === 'neoul' ? 0.55 : 0.9; g.globalAlpha = a; g.fillStyle = HAT_COL.drape; g.beginPath(); g.moveTo(128, 38); g.lineTo(190, 70); g.lineTo(214, 150); g.lineTo(232, 320); g.lineTo(24, 320); g.lineTo(42, 150); g.lineTo(66, 70); g.closePath(); g.ellipse(CX, EYE_Y + 8, 46, 62, 0, 0, 6.2832, true); g.fill('evenodd'); g.globalAlpha = 1; }
    else if (k === 'bokgeon') { poly(g, [92, 100, 164, 100, 150, 50, 128, 30, 106, 50], HAT_COL.bokgeon); }
    else if (k === 'sugeon') { poly(g, [90, 92, 166, 92, 164, 74, 92, 74], HAT_COL.sugeon); }
    else if (k === 'satgat') { poly(g, [30, 104, 226, 104, 128, 24], HAT_COL.satgat); }
    else if (k === 'qing_1') { ell(g, hx, 80, 44, 28, HAT_COL.qing); ell(g, hx, 52, 7, 7, '#d94a3a'); }
    else if (k === 'qing_2') { poly(g, [86, 100, 170, 100, 160, 56, 96, 56], HAT_COL.qing); poly(g, [166, 80, 190, 44, 194, 52, 172, 90], '#2a2a2a'); }
    else if (k === 'wae_1') { poly(g, [96, 96, 160, 96, 154, 30, 108, 30], HAT_COL.wae); }
    else if (k === 'west_1') { ell(g, hx, 88, 88, 18, HAT_COL.west); ell(g, hx, 66, 38, 30, HAT_COL.west); }
    else if (k === 'west_2') { ell(g, hx, 80, 50, 34, '#555a6a'); }
    else if (k === 'hat_jungjeol') { ell(g, hx, 92, 66, 12, '#5a4a3a'); poly(g, [98, 92, 158, 92, 152, 56, 136, 60, 120, 60, 104, 56], '#5a4a3a'); }
    else if (k === 'hat_mil') { ell(g, hx, 88, 50, 12, '#2a3a2a'); poly(g, [86, 88, 170, 88, 164, 54, 92, 54], '#3a4a2a'); poly(g, [92, 90, 164, 90, 168, 100, 88, 100], '#1a1a1a'); }
    else if (k === 'hat_stu') { ell(g, hx, 80, 48, 22, '#1a1a2a'); poly(g, [96, 90, 160, 90, 170, 100, 86, 100], '#10101a'); }
    else if (k === 'hat_pol') { ell(g, hx, 84, 50, 20, '#1a2a4a'); poly(g, [90, 92, 166, 92, 170, 102, 86, 102], '#10182a'); }
  }
  function drawHair(g, k, col, shape) {
    const rx = shape.rx, hx = CX;
    if (!k || k === 'hm_shaved' || k === 'hf_shaved') { ell(g, hx, 88, rx * 0.8, 10, col); g.globalAlpha = 0.0; return; }   // 삭발: 거의 안 보임
    if (/^hm_top|^hm_chonggak|^hm_bald|^hm_short|^hm_wild|^hm_dan|^hc_/.test(k)) { ell(g, hx, 100, rx + 4, 40, col); if (/top/.test(k)) { const r = k === 'hm_top_1' ? 12 : k === 'hm_top_2' ? 16 : 20; ell(g, hx, 52, r, r, col); }
      if (k === 'hm_chonggak' || k === 'hc_1') { poly(g, [rx + 100, 120, rx + 112, 200, rx + 100, 200], col); poly(g, [CX + rx - 4, 120, CX + rx + 6, 230, CX + rx - 6, 230], col); } if (k === 'hm_wild') { for (let i = 0; i < 8; i++) poly(g, [CX - rx + i * rx / 4, 90, CX - rx + i * rx / 4 + 6, 140, CX - rx + i * rx / 4 - 6, 130], col); } if (k === 'hm_bald') { ell(g, hx, 100, rx - 8, 30, SKIN[2]); } return; }
    if (/^hq_f|^hj_f|^hw_f|^hf_/.test(k)) { ell(g, hx, 98, rx + 6, 42, col); if (/keun|eoyeo|eonjeun/.test(k)) { ell(g, hx, 58, rx + 24, 28, col); } else if (/jjok|saengang/.test(k)) { ell(g, hx, 70, 16, 12, col); } else if (/daenggi/.test(k)) { poly(g, [CX + rx - 6, 120, CX + rx + 8, 250, CX + rx - 8, 250], col); } return; }
    if (/^hq_/.test(k)) { ell(g, hx, 92, rx - 4, 24, '#222'); poly(g, [124, 60, 132, 60, 138, 250, 118, 250], col); return; }
    if (/^hj_/.test(k)) { ell(g, hx, 92, rx, 28, col); poly(g, [112, 72, 144, 72, 150, 56, 106, 56], col); return; }
    if (/^hw_/.test(k)) { ell(g, hx, 96, rx + 8, 44, col); if (k === 'hw_2') poly(g, [CX - rx - 8, 100, CX - rx - 22, 220, CX - rx + 4, 200], col); return; }
  }
  const FACE_RX = { fa_m_01: 46, fa_m_02: 40, fa_m_03: 50, fa_m_04: 42, fa_m_05: 48, fa_m_06: 52, fa_m_07: 43, fa_m_08: 50 };
  function placeholder(g, s) {
    const col = HAIR_COL[s.hcol] || HAIR_COL[0];
    const hairC = s.gray > 0 ? mixHex(col, GRAY, s.gray / 100) : col;
    const skin = mixHex('#e8cdb0', SKIN[s.skin] || '#ffffff', 1, true);
    const rx = FACE_RX[s.face] || (s.sex === 'f' ? 42 : s.band === 'child' ? 44 : 46), ry = s.band === 'child' ? 54 : 64;
    g.fillStyle = BG[s.bg]; g.fillRect(0, 0, W, H);
    // 옷(몸)
    const dye = s.dye ? DYE[s.dye] : DYE[0];
    const base = DYE_OK.has(s.cloth) ? mixHex('#d8d2c2', dye, 1, true) : clothFixed(s.cloth);
    g.fillStyle = base; g.beginPath(); g.moveTo(20, H); g.quadraticCurveTo(40, 246, 100, 230); g.lineTo(156, 230); g.quadraticCurveTo(216, 246, 236, H); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 3; g.beginPath(); g.moveTo(112, 232); g.lineTo(128, 262); g.lineTo(144, 232); g.stroke();
    // 목·얼굴
    g.fillStyle = skin; g.fillRect(CX - 14, 190, 28, 50);
    ell(g, CX, EYE_Y + 8, rx, ry, skin);
    // 얼굴 특징(점·선 몇 개)
    const ex = s.eyes.indexOf('ey_w') === 0 ? 24 : 22 + (hAxis(s.id, AX.EYES) % 5);
    g.fillStyle = '#2a211c'; ell(g, CX - ex, EYE_Y, 5, 2.6, '#2a211c'); ell(g, CX + ex, EYE_Y, 5, 2.6, '#2a211c');
    g.strokeStyle = hairC; g.lineWidth = 2 + (hAxis(s.id, AX.BROW) % 3); g.beginPath(); g.moveTo(CX - ex - 9, EYE_Y - 12); g.lineTo(CX - ex + 9, EYE_Y - 13); g.moveTo(CX + ex - 9, EYE_Y - 13); g.lineTo(CX + ex + 9, EYE_Y - 12); g.stroke();
    g.strokeStyle = 'rgba(90,50,40,0.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(CX, EYE_Y + 4); g.lineTo(CX - 4, EYE_Y + 24); g.lineTo(CX + 4, EYE_Y + 24); g.stroke();
    g.strokeStyle = '#8a4a40'; g.lineWidth = 3; g.beginPath(); const mw = 9 + (hAxis(s.id, AX.MOUTH) % 6); g.moveTo(CX - mw, EYE_Y + 42); g.lineTo(CX + mw, EYE_Y + 42); g.stroke();
    if (s.makeup) { ell(g, CX - rx + 14, EYE_Y + 22, 9, 6, 'rgba(210,80,90,0.45)'); ell(g, CX + rx - 14, EYE_Y + 22, 9, 6, 'rgba(210,80,90,0.45)'); }
    if (s.beard) { g.globalAlpha = 0.9; poly(g, [CX - 20, EYE_Y + 34, CX + 20, EYE_Y + 34, CX + 14, EYE_Y + 70, CX, EYE_Y + 84, CX - 14, EYE_Y + 70], hairC); g.globalAlpha = 1; }
    s.wrinkle.forEach((w, i) => { g.strokeStyle = 'rgba(80,50,40,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(CX - 26, EYE_Y - 24 - i * 3); g.lineTo(CX + 26, EYE_Y - 24 - i * 3); g.stroke(); });
    if (s.mark) { ell(g, CX + rx - 18, EYE_Y + 14, 2.5, 2.5, '#5a3a30'); }
    drawHair(g, s.hair, hairC, { rx });
    if (DRAPE.test(s.hat || '')) { drawHat(g, s.hat, true); }
    if (s.acc && /glasses/.test(s.acc)) { g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.arc(CX - ex, EYE_Y, 11, 0, 6.3); g.moveTo(CX + ex + 11, EYE_Y); g.arc(CX + ex, EYE_Y, 11, 0, 6.3); g.stroke(); }
    if (s.hat && !DRAPE.test(s.hat)) drawHat(g, s.hat);
  }
  function clothFixed(k) { if (/of_1/.test(k)) return '#2a2e3a'; if (/of_2/.test(k)) return '#a83a3a'; if (/of_3/.test(k)) return '#3a5a8a'; if (/monk_1/.test(k)) return '#6a6a60'; if (/monk_2/.test(k)) return '#b0483a'; if (/roy_1/.test(k)) return '#b02a2a';
    if (/roy_2/.test(k)) return '#c0392b'; if (/mu_/.test(k)) return '#3a3f4a'; if (/mudang/.test(k)) return '#c0453a'; if (/yb_f_3/.test(k)) return '#b8322e'; if (/q_1|q_2/.test(k)) return '#2f3f6a'; if (/w_1/.test(k)) return '#3a3a50'; if (/e_3/.test(k)) return '#1a1a1a'; if (/mo_suit/.test(k)) return '#3a3a44'; if (/mo_mil/.test(k)) return '#4a5a3a'; if (/mo_off/.test(k)) return '#2a2e3a'; if (/mo_pol/.test(k)) return '#2a3a5a'; if (/mo_stu/.test(k)) return '#1a1a2a'; if (/mo_mw/.test(k)) return '#2a2a2a'; if (/mo_wf/.test(k)) return '#6a4a5a'; return '#8a8678'; }
  function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mixHex(a, b, t, mult) { const A = hex2rgb(a), B = hex2rgb(b); const m = mult ? A.map((v, i) => Math.round(v * B[i] / 255)) : A.map((v, i) => Math.round(v + (B[i] - v) * t)); return '#' + m.map(v => v.toString(16).padStart(2, '0')).join(''); }

  // 필요한 부위 키 목록(선택된 것만): 이 목록이 전부 manifest 에 있어야 그림으로 그린다
  function needKeys(s) { const k = REQUIRED_LAYERS.map(l => s[l]); if (s.hat) k.push(s.hat); if (s.beard) k.push(s.beard); return k; }
  const complete = s => needKeys(s).every(hasPart);
  function renderSpec(s, onReady, rs) {              // → (256·rs)×(320·rs) 캔버스. 부위 그림이 하나라도 모자라면 임시 실루엣, 아직 못 불러온 게 있으면 실루엣 + pending=true
    const sw = Math.round(W * rs), sh = Math.round(H * rs), c = mk(sw, sh), g = c.getContext('2d'); g.scale(rs, rs);
    if (!complete(s)) { placeholder(g, s); return { c, pending: false, placeholder: true }; }
    let pending = false; const ims = {};
    needKeys(s).concat(s.wrinkle, s.makeup ? [s.makeup] : [], s.mark ? [s.mark] : [], s.acc ? [s.acc] : []).forEach(k => { if (!hasPart(k) || ims[k]) return; const im = getPart(k, onReady); if (im) ims[k] = im; else pending = true; });
    if (pending) { placeholder(g, s); return { c, pending: true, placeholder: true }; }   // 불러오는 동안은 실루엣, 다 오면 다시 그림
    g.fillStyle = BG[s.bg]; g.fillRect(0, 0, W, H);
    const gr = s.gray ? (im) => grayed(im, s.gray, sw, sh) : null;
    // 기울기: 캔버스 전체를 살짝 돌려 겹친다(부위마다 같은 회전)
    g.save(); g.translate(CX, H / 2); g.rotate(s.tilt * 0.25 * Math.PI / 180); g.translate(-CX, -H / 2);
    const DD = (k, fn) => { const im = ims[k]; if (im) { g.drawImage(fn ? fn(im) : im, 0, 0, W, H); } };
    DD(s.face, (im) => tinted(im, SKIN[s.skin], sw, sh));            // 얼굴(목 포함)을 먼저, 옷은 그 위에(목 아래 끝이 옷깃 밑으로 들어가 평평한 경계가 안 보임 — 12/09)
    DD(s.cloth, s.dye ? (im) => tinted(im, DYE[s.dye], sw, sh) : null);
    g.globalAlpha = WR_ALPHA; s.wrinkle.forEach(k => DD(k)); g.globalAlpha = 1; if (s.makeup) DD(s.makeup); if (s.mark) DD(s.mark);
    DD(s.eyes); DD(s.brow, gr); DD(s.nose, (im) => tinted(im, SKIN[s.skin], sw, sh)); DD(s.mouth);   // 코는 피부색 덩어리라 얼굴처럼 피부 곱하기(안 하면 어두운 피부에서 코만 밝게 뜸)
    if (s.beard) DD(s.beard, gr);
    if (!(s.hat && HAIR_HIDE_HATS.indexOf(s.hat) >= 0)) DD(s.hair, gr); if (s.acc) DD(s.acc); if (s.hat) DD(s.hat);
    g.restore();
    return { c, pending: false, placeholder: false };
  }

  // ---------- 캐시(LRU) + 공개 draw ----------
  const cache = new Map();                            // 키 → 캔버스
  let cacheBytes = 0;
  const lowEnd = () => { try { const n = root.navigator || {}; return (n.deviceMemory && n.deviceMemory <= LOW_MEM_GB) || (root.matchMedia && root.matchMedia('(pointer:coarse)').matches && !root.matchMedia('(any-pointer:fine)').matches); } catch (e) { return false; } };
  const capNow = () => Math.ceil((isDemo() ? CAP_DEMO : CAP_WEB) / (lowEnd() ? LOW_DIVISOR : 1));
  const capBytesNow = () => Math.ceil((isDemo() ? CAP_BYTES_DEMO : CAP_BYTES_WEB) / (lowEnd() ? LOW_DIVISOR : 1));
  const bytesOf = c => c.width * c.height * 4;
  function keyOf(s, w, h) { return [s.id, s.sex, s.age, s.rank, s.region, s.hat || '', s.cloth, +!!s.makeup, s.hair, s.skin, w, h, hasPart(s.face) ? 1 : 0].join('|'); }
  function cacheGet(k) { const v = cache.get(k); if (v) { cache.delete(k); cache.set(k, v); } return v; }
  function cacheDrop(k) { const v = cache.get(k); if (v) { cacheBytes -= bytesOf(v); cache.delete(k); } }
  function cachePut(k, v) {
    cacheDrop(k); cache.set(k, v); cacheBytes += bytesOf(v);
    while ((cache.size > capNow() || cacheBytes > capBytesNow()) && cache.size > 1) cacheDrop(cache.keys().next().value);
  }
  function cacheClear() { cache.clear(); cacheBytes = 0; }
  function sizeOf(o) { const mx = lowEnd() ? LOW_MAX_SIZE : 512; const w = Math.max(16, Math.min(mx, Math.floor((o && o.size) || DEFAULT_SIZE))); return [w, Math.round(w * H / W)]; }

  function draw(target, o) {                         // target = <canvas> | <img>; 돌려주는 값 = 그린 캔버스(캐시)
    loadManifest();
    const s = select(o), [w, h] = sizeOf(o), k = keyOf(s, w, h);
    let out = cacheGet(k);
    const paint = (retry) => {
      const r = renderSpec(s, retry ? () => { cacheDrop(k); paint(false); } : null, Math.min(1, w / W));
      let c = r.c; if (c.width !== w || c.height !== h) { c = mk(w, h); c.getContext('2d').drawImage(r.c, 0, 0, w, h); }   // 256 보다 크게 요청하면 늘려서(부위 그림이 256 이라)
      if (!r.pending) cachePut(k, c);
      put(target, c, o && o.fit); return c;
    };
    if (out) { put(target, out, o && o.fit); return out; }
    return paint(true);
  }
  function put(t, c, fit) {
    if (!t) return;
    try {
      if (t.getContext && fit) { const g = t.getContext('2d'), tw = t.width, th = t.height, sc = Math.max(tw / c.width, th / c.height), dw = c.width * sc, dh = c.height * sc;
        g.clearRect(0, 0, tw, th); g.drawImage(c, (tw - dw) / 2, 0, dw, dh); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, tw - 3, th - 3); }
      else if (t.getContext) { if (t.width !== c.width || t.height !== c.height) { t.width = c.width; t.height = c.height; } const g = t.getContext('2d'); g.clearRect(0, 0, t.width, t.height); g.drawImage(c, 0, 0); }
      else if ('src' in t) { t.src = c.toDataURL('image/png'); if (t.width !== undefined && !t.getAttribute('width')) { t.width = c.width; t.height = c.height; } }
    } catch (e) { /* 대상이 사라졌거나 오염된 캔버스 — 조용히 건너뜀 */ }
  }
  function canDraw(o) { loadManifest(); return complete(select(o)); }       // 이 사람의 필요한 부위 그림이 다 와 있나(후크가 기존 그림을 대신할지 정하는 기준)
  function url(o) { return draw(null, o).toDataURL('image/png'); }
  function mount(el, o) { if (!el) return null; const c = document.createElement('canvas'); draw(c, o); el.appendChild(c); return c; }

  // ---------- 다른 모듈에서 부르기 편하게 ----------
  // 직업: 언어와 무관한 한글 키(jobKey)가 우선. 없으면 번역된 직업 이름을 NAMED1207.jobKeyOf 로 한글 키로 바꿔 본다(설계1). 그것도 안 되면 원문 그대로.
  function jobOf(r) {
    if (r.jobKey) return r.jobKey;
    try { const N = root.NAMED1207; if (N && typeof N.jobKeyOf === 'function' && typeof r.job === 'string') { const k = N.jobKeyOf(r.job); if (k) return k; } } catch (e) { /* 변환 실패 → 원문 */ }
    return r.job;
  }
  function fromNamed(r) {                             // named1207 {id,n,job,sex,age,seed,city}
    if (!r) return { id: 0 };
    return { seed: (r.seed !== undefined ? r.seed : r.id), sex: r.sex, age: r.age, job: jobOf(r), rank: r.rank || r.cls, region: r.region, year: r.year };
  }
  function fromNpc(r) {                               // 임의 객체(주막 손님·가신·장사꾼): id|seed|uid, sex|gender, age, job|rank|cls|class, region
    if (!r) return { id: 0 };
    return { seed: r.seed1207 ? idOf('p1207_' + r.seed1207) : r.seed !== undefined ? r.seed : r.id !== undefined ? r.id : (r.uid !== undefined ? r.uid : (r.n || r.name || 0)), sex: r.sex || r.gender, age: r.age, job: jobOf(r), rank: r.rank !== undefined ? r.rank : (r.cls !== undefined ? r.cls : r.class), region: r.region || r.nation, year: r.year };
  }
  // 성별·나이를 시드에서 정하는 규칙(유니티·웹 같음): sex = 직업이 정하면 그것, 아니면 hash(AX.SEX)%100 < 49 → 여. 나이 = 8 + hash(AX.AGE) % 68 (8~75)
  function demographics(seed, job) {
    const id = seed >>> 0, jn = jobName(job), fs = jn && JOB_SEX[jn];
    return { sex: fs || (hAxis(id, AX.SEX) % 100 < 49 ? 'f' : 'm'), age: 8 + hAxis(id, AX.AGE) % 68 };
  }
  function exportRules() { return { v: V, salt: SALT, parts: PARTS, hatRule: HAT_RULE, hairRule: HAIR_RULE, clothRule: CLOTH_RULE, hatBan: HAT_BAN, maleOnlyHats: MALE_ONLY_HATS, dyeOk: Array.from(DYE_OK), skin: SKIN, skinRange: SKIN_RANGE,
    dye: DYE, dyeWLo: DYE_W_LO, dyeWUp: DYE_W_UP, hairCol: HAIR_COL, hairWEa: HAIR_W_EA, hairWWest: HAIR_W_WEST, jobs: JOBS, jobRank: JOB_RANK, jobForce: JOB_FORCE, jobSex: JOB_SEX, clsRank: CLS_RANK, noseA: NOSE_A, jobKw: JOB_KW, bgColors: BG, grayColor: GRAY, axes: AX, bg: BG.length, ageEdges: [AGE_CHILD, AGE_TEEN, AGE_MID, AGE_OLD, AGE_ELDER],
    modFrom: MOD_FROM, danYear: DAN_YEAR, modPct: MOD_PCT, danPct: DAN_PCT, ageStudent: AGE_STUDENT, ageNewWoman: AGE_NEWWOMAN, oldHats: OLD_HATS }; }

  // ---------- 기존 drawPortrait 에 얹기: p.pc1207 표시가 붙은 카드만, 부위 그림이 도착한 뒤부터(그 전엔 기존 재활용 그림 그대로) ----------
  // ---------- 임시 얼굴 풀 (부위 그림이 다 오기 전): ally C안 24장 — 같은 seed → 같은 그림. 풀이 없거나 못 불러오면 false(기존 초상 그대로) ----------
  const POOL_DIR = 'img/pool/'; let poolList = null, poolTried = false; const poolImg = new Map();
  const POOL_FAMILY = { m: { yangban: ['seonbi', 'daegam', 'hunjang', 'doctor'], official: ['daegam', 'seonbi', 'doctor'], jungin: ['doctor', 'hunjang', 'seonbi'], mugwan: ['m_general', 'podol', 'hunter'], sangmin: ['farmer', 'm_common', 'merchant', 'peddler', 'smith', 'hunter'], cheonmin: ['bandit', 'm_common', 'smith', 'farmer'], monk: ['monk'], mudang: ['hunjang'], royal: ['daegam'] },
    f: { yangban: ['f_noble', 'f_queen'], official: ['f_noble'], jungin: ['f_noble', 'f_common'], sangmin: ['f_common', 'jumo'], cheonmin: ['f_common', 'jumo'], gisaeng: ['gisaeng'], gungnyeo: ['f_noble'], royal: ['f_queen'], mugwan: ['f_common'], monk: ['f_common'], mudang: ['mudang', 'gisaeng'] } };
  function loadPool() {
    if (poolTried) return; poolTried = true;
    try { if (typeof fetch !== 'function' || !/^https?:/.test(root.location && root.location.protocol)) return;
      fetch(POOL_DIR + 'pool.json').then(r => r.ok ? r.json() : null).then(j => { if (j && j.items) poolList = j.items; cacheClear(); }).catch(() => { }); } catch (e) { /* 풀 없음 */ }
  }
  function poolPick(o) {
    if (!poolList || !poolList.length) return null;
    const s = select(o); if (s.region !== 'joseon' || s.band === 'child') return null;                                   // 외국인·아이는 풀에 없음
    const fam = (POOL_FAMILY[s.sex] || {})[s.rank] || []; const age = s.age >= 42 ? 'old' : 'young';
    let L = poolList.filter(i => i.sex === s.sex && fam.indexOf(i.job) >= 0 && i.age === age); if (!L.length) L = poolList.filter(i => i.sex === s.sex && fam.indexOf(i.job) >= 0);
    if (!L.length) L = poolList.filter(i => i.sex === s.sex && i.age === age); if (!L.length) return null;
    return L[hAxis(s.id, 41) % L.length];
  }
  /* 조합 그림이 다 왔으면 조합, 아니면 임시 풀 그림. 그렸으면 true, 둘 다 안 되면 false(호출한 쪽이 기존 초상을 그대로 둠). 풀 그림은 불러오는 중이면 false 였다가 불러온 뒤 다시 부르면 그려짐. */
  function drawAny(target, o) {
    loadManifest(); loadPool(); o = o || {};
    if (canDraw(o)) { draw(target, o); return true; }
    const it = poolPick(o); if (!it || !target || !target.getContext) return false;
    let im = poolImg.get(it.f);
    if (!im) { im = new Image(); im.onload = () => { im._ok = 1; try { if (target.isConnected !== false) drawAny(target, o); } catch (e) { } }; im.onerror = () => { im._bad = 1; }; im.src = POOL_DIR + it.f; poolImg.set(it.f, im); return false; }
    if (!im._ok && !(im.complete && im.naturalWidth)) return false;
    const g = target.getContext('2d'), tw = target.width, th = target.height, sc = Math.max(tw / im.naturalWidth, th / im.naturalHeight), dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
    g.clearRect(0, 0, tw, th); g.drawImage(im, (tw - dw) / 2, 0, dw, dh); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, tw - 3, th - 3); return true;
  }

  function hookDrawPortrait() {
    try {
      const dp = root.drawPortrait; if (typeof dp !== 'function' || dp.__p1207) return;
      const nd = function (cv, p, opt) {
        try { if (p && p.pc1207 && !p.st && cv && cv.getContext) { const o = fromNpc(p); o.fit = true; o.size = Math.max(64, cv.width || DEFAULT_SIZE); if (drawAny(cv, o)) return; } } catch (e) { console.error(e); }
        return dp.apply(this, arguments);
      };
      nd.__p1207 = 1; root.drawPortrait = nd;
    } catch (e) { /* drawPortrait 가 아직 없음 */ }
  }
  loadPool();                                      // 풀 목록을 미리 불러 둠(첫 카드부터 쓰도록)
  // ---------- 메뉴 단추 글에서 괄호 설명을 아래 설명줄(note)로 (사용자 지시 12/09: 단추 글엔 이름만). 소스에서 못 고친 것(언어별 번들·조립된 글)을 마지막에 걸러 준다. 이미 괄호가 없으면 아무것도 안 함. ----------
  const PAREN_RE = /^(.*?)\s*[(\uff08]((?:[^()\uff08\uff09]|[(\uff08][^()\uff08\uff09]*[)\uff09])*)[)\uff09]\s*(.*)$/;
  function tidyActs(A) {
    try {
      if (!Array.isArray(A)) return A;
      for (let i = 0; i < A.length; i++) {
        const a = A[i]; if (!a || typeof a.l !== 'string') continue; if (typeof a.note === 'string' && /[—-]\s*$/.test(a.note)) a.note = a.note.replace(/\s*[—-]\s*$/, ''); const m = PAREN_RE.exec(a.l); if (!m || !m[1].trim()) continue;
        const tail = m[3].trim(); a.l = (m[1] + (tail ? ' ' + tail : '')).trim(); const n = m[2].trim();
        a.note = (a.note ? n + ' \u00b7 ' + a.note : n).replace(/\s*[\u2014-]\s*$/, '');
      }
    } catch (e) { /* 정리 실패 → 원래 목록 그대로 */ }
    return A;
  }
  function hookBActions() {
    try { const b = root.bActions; if (typeof b !== 'function' || b.__tidy1209) return; const nb = function () { return tidyActs(b.apply(this, arguments)); }; nb.__tidy1209 = 1; for (const k in b) if (Object.prototype.hasOwnProperty.call(b, k)) nb[k] = b[k]; root.bActions = nb; } catch (e) { /* bActions 없음 */ }
  }
  hookBActions(); if (root.document) root.document.addEventListener('DOMContentLoaded', hookBActions); if (root.addEventListener) root.addEventListener('load', hookBActions); [600, 2500, 7000].forEach(t => { try { root.setTimeout(hookBActions, t); } catch (e) { } });

  hookDrawPortrait(); if (root.document) root.document.addEventListener('DOMContentLoaded', hookDrawPortrait); if (root.addEventListener) root.addEventListener('load', hookDrawPortrait);

  const API = { version: V, select, draw, url, mount, fromNamed, fromNpc, idOf, demographics, setManifest, setParts, artReady, canDraw, drawAny, needKeys, _tidyActs: tidyActs, _setPool: l => { poolList = l; }, _poolPick: poolPick, exportRules, PARTS, hatBan: banHat, _hash: hAxis, _cacheSize: () => cache.size };
  root.Portrait1207 = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
