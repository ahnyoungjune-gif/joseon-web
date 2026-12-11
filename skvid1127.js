/* skvid1127.js — 1127 오너 요청: 무술·도술 스킬 시전 영상 + 더빙 (실제 2D 전투 녹화 + Fish 6번 노인 목소리)
   스킬 수련 창(무술·도술)에서 스킬 카드(아이콘)를 누르면 video/skill/<id>.mp4 를 기술 영상과 같은 창(#techvid)으로 튼다.
   도술을 배울 때·도술 카드를 누를 때 나오던 do_<id> 영상도, 새 영상이 있으면 새 것을 튼다(옛 do_*.mp4 파일은 그대로 둠).
   영상 속에는 글자가 없고, 자막은 아래 SKVID 의 c(시작초, 끝초, 글)로 창 위에 띄운다. navy.js 뒤에 불러야 한다. */
(function () {
  'use strict';
  const SKVID = {"ar_fire":{"d":12.0,"c":[[0.15,1.98,"흡… 하앗!"],[2.58,3.65,"화전."],[3.7,6.07,"불화살이 꽂히며 터진다."]]},"ar_ice":{"d":12.0,"c":[[0.15,1.81,"흡… 하앗!"],[2.41,3.51,"빙전."],[3.56,7.68,"얼음 화살이 터지며 둘레 적을 얼려 느리게 만든다."]]},"ar_multi":{"d":12.0,"c":[[0.15,1.61,"흡… 하앗!"],[2.21,3.39,"다중사격."],[3.44,7.06,"화살 여러 대를 부채꼴로 한꺼번에 쏜다."]]},"ch_charm":{"d":12.0,"c":[[0.15,2.57,"마음이여, 내게로 오라…"],[3.17,4.07,"매혹."],[4.12,10.93,"눈빛과 향기로 둘레의 적 몇을 홀려, 이번 싸움 동안 내 편으로 싸우게 한다."]]},"ch_yeoui":{"d":14.13,"c":[[0.15,2.42,"마음이여, 내게로 오라…"],[3.02,3.91,"여의."],[3.96,13.43,"여의(如意)의 술법으로 적진 한 무리를 통째로 내 편으로 돌린다. 싸움에 이기면 살아남은 그 병사들이 내 부대에 들어온다."]]},"cs_blizzard":{"d":12.0,"c":[[0.15,2.58,"찬 서리여, 얼어붙어라!"],[3.18,4.32,"눈보라."],[4.37,8.99,"적 무리 위에 눈보라를 일으켜 오래 얼리고 상하게 한다."]]},"cs_bolt":{"d":12.0,"c":[[0.15,2.36,"찬 서리여, 얼어붙어라!"],[2.96,3.97,"빙탄."],[4.02,7.71,"얼음 조각을 날려 맞은 적을 느리게 만든다."]]},"cs_nova":{"d":12.0,"c":[[0.15,2.25,"찬 서리여, 얼어붙어라!"],[2.85,4.21,"서리파동."],[4.26,7.43,"둘레로 서리가 퍼져 적을 얼린다."]]},"cs_orb":{"d":12.0,"c":[[0.15,2.45,"찬 서리여, 얼어붙어라!"],[3.05,4.22,"빙륜."],[4.27,8.71,"얼음 구슬이 날아가며 사방으로 얼음 조각을 뿌린다."]]},"cu_weaken":{"d":12.0,"c":[[0.15,2.03,"부르노니, 내게 오라!"],[2.63,3.87,"약화부."],[3.92,8.2,"저주 부적을 붙여 둘레 적의 힘을 크게 꺾는다."]]},"fs_ball":{"d":12.0,"c":[[0.15,1.9,"불이여, 일어나라!"],[2.5,3.71,"화염구."],[3.76,7.81,"큰 불덩이가 터지며 둘레를 불바다로 만든다."]]},"fs_bolt":{"d":12.0,"c":[[0.15,1.77,"불이여, 일어나라!"],[2.37,3.46,"화염탄."],[3.51,6.53,"불덩이를 날려 적 하나를 태운다."]]},"fs_meteor":{"d":12.0,"c":[[0.15,1.75,"불이여, 일어나라!"],[2.35,3.72,"유성낙하."],[3.77,7.16,"하늘에서 불타는 운석을 떨어뜨린다."]]},"fs_wall":{"d":12.0,"c":[[0.15,1.79,"불이여, 일어나라!"],[2.39,3.47,"화염벽."],[3.52,7.76,"적 앞에 불의 벽을 세워 지나는 적을 계속 태운다."]]},"hm_kogetsu":{"d":12.0,"c":[[0.15,1.26,"하아압!"],[1.86,3.1,"회전참."],[3.15,9.67,"칼끝에서 석 자 넘는 검기를 뿜으며 팽이처럼 돌면서 적진으로 밀고 들어간다."]]},"hm_sake":{"d":14.2,"c":[[0.15,1.31,"하아압!"],[1.91,3.64,"무예도보통지."],[3.69,13.5,"무예도보통지의 예도 — 상단·내려베기·가로베기·가로막기·찌르기·갈무리·올려베기를 쉬지 않고 잇는다."]]},"hm_senpu":{"d":12.19,"c":[[0.15,1.16,"하아압!"],[1.76,3.02,"회오리참."],[3.07,11.49,"가까운 적 하나를 칼바람으로 붙잡아 세로로 고리를 그리며 하늘로 계속 올려 베고, 마지막에 땅으로 내리꽂는다."]]},"hm_tenha":{"d":12.0,"c":[[0.29,1.1,"하아압!"],[1.7,3.37,"비결 최종참."],[3.42,10.35,"한 번 펼치면 회오리참·회전참·무예도보통지를 마나가 다할 때까지 끝없이 잇는다."]]},"ks_dragon":{"d":12.0,"c":[[0.32,1.1,"하앗!"],[1.7,2.79,"용미각."],[2.84,6.83,"용꼬리처럼 돌려차 앞쪽 적들을 쓸어낸다."]]},"ks_fire":{"d":12.0,"c":[[0.28,1.1,"하앗!"],[1.7,3.17,"화염권."],[3.22,6.43,"불꽃을 두른 주먹으로 앞쪽을 태운다."]]},"ks_phoenix":{"d":12.0,"c":[[0.25,1.1,"하앗!"],[1.7,2.7,"봉황격."],[2.75,6.78,"봉황의 불길이 주먹에서 터져 둘레를 휩쓴다."]]},"ks_tiger":{"d":12.0,"c":[[0.39,1.1,"하앗!"],[1.7,2.83,"호조권."],[2.88,6.53,"범의 발톱처럼 내리쳐 적을 날려 보낸다."]]},"ls_chain":{"d":12.0,"c":[[0.15,2.62,"뇌성벽력이여, 내려라!"],[3.22,4.72,"연쇄번개."],[4.77,8.29,"번개가 적에서 적으로 튀며 이어진다."]]},"ls_charged":{"d":12.0,"c":[[0.15,2.44,"뇌성벽력이여, 내려라!"],[3.04,3.95,"뇌격."],[4.0,7.47,"작은 번개 구슬 여러 개가 튀어 나간다."]]},"ls_storm":{"d":12.0,"c":[[0.15,2.57,"뇌성벽력이여, 내려라!"],[3.17,4.24,"뇌우."],[4.29,8.19,"먹구름을 불러 둘레 적에게 벼락을 내리친다."]]},"ls_tele":{"d":12.0,"c":[[0.15,2.49,"뇌성벽력이여, 내려라!"],[3.09,4.19,"축지법."],[4.24,9.3,"땅을 접어 적 무리 곁으로 순식간에 옮겨 가 번개를 터뜨린다."]]},"sp_impale":{"d":18.0,"c":[[0.15,13.89,"흡… 하앗!"],[14.04,15.25,"관통창."],[15.3,18.99,"창을 곧게 내질러 늘어선 적을 꿰뚫는다."]]},"ss_berserk":{"d":12.0,"c":[[0.15,1.14,"하압!"],[1.74,2.92,"광전."],[2.97,7.13,"핏발이 서며 몇 초 동안 쉼 없이 칼을 휘두른다."]]},"ss_double":{"d":12.0,"c":[[0.31,1.1,"하압!"],[1.7,3.1,"연환참."],[3.15,7.0,"칼을 두 번 연달아 휘둘러 앞의 적을 벤다."]]},"ss_leap":{"d":12.0,"c":[[0.31,1.1,"하압!"],[1.7,2.78,"도약참."],[2.83,6.17,"적 무리 한가운데로 뛰어들어 내려친다."]]},"ss_whirl":{"d":12.0,"c":[[0.26,1.1,"하압!"],[1.7,3.09,"회선참."],[3.14,7.1,"회오리처럼 돌며 둘레의 적을 연거푸 벤다."]]},"su_golem":{"d":12.0,"c":[[0.15,2.29,"부르노니, 내게 오라!"],[2.89,3.82,"토우."],[3.87,7.5,"흙으로 빚은 거인을 불러 앞을 막게 한다."]]},"su_raven":{"d":12.0,"c":[[0.15,2.6,"부르노니, 내게 오라!"],[3.2,4.4,"까마귀떼."],[4.45,7.48,"까마귀 떼를 불러 적을 쪼아 댄다."]]},"su_wolf":{"d":12.0,"c":[[0.15,2.22,"부르노니, 내게 오라!"],[2.37,3.93,"영혼늑대."],[3.98,9.46,"푸른 영혼늑대를 불러 함께 싸운다 (전투마다 다시 부른다)."]]},"wc_howl":{"d":12.0,"c":[[0.15,1.16,"으라차차!"],[1.76,3.17,"위협의 함성."],[3.22,7.63,"호랑이 같은 고함으로 둘레 적을 겁먹어 물러나게 한다."]]},"wc_iron":{"d":12.0,"c":[[0.15,1.25,"으라차차!"],[1.85,2.96,"철피공."],[3.01,9.3,"늘 켜져 있는 기술. 몸이 쇠처럼 단단해져 주인공 체력이 크게 는다."]]},"wc_order":{"d":12.0,"c":[[0.15,1.2,"으라차차!"],[1.8,3.32,"전투의 함성."],[3.37,7.68,"북과 깃발로 아군을 북돋아 잠시 공격이 세진다."]]},"wc_vital":{"d":12.0,"c":[[0.15,1.33,"으라차차!"],[1.93,3.02,"기혈공."],[3.07,9.11,"늘 켜져 있는 기술. 기혈이 돌아 싸우는 중에도 체력이 차오른다."]]},"ws_quake":{"d":12.0,"c":[[0.15,2.92,"바람과 비여, 내 말을 들으라!"],[3.52,4.78,"땅갈라짐."],[4.83,9.81,"땅을 쩍 갈라 늘어선 적을 삼키고 한동안 꼼짝 못 하게 한다."]]},"ws_rain":{"d":12.0,"c":[[0.15,2.89,"바람과 비여, 내 말을 들으라!"],[3.49,4.35,"호우."],[4.4,11.01,"적진에 장대비를 쏟아 발을 묶고, 화약과 활시위를 적셔 쏘지 못하게 한다."]]},"ws_tornado":{"d":12.0,"c":[[0.15,3.38,"바람과 비여, 내 말을 들으라!"],[3.98,5.45,"폭풍회오리."],[5.5,10.83,"거대한 회오리가 적진을 휩쓸며 적을 빨아들여 내동댕이친다."]]},"ws_wind":{"d":12.0,"c":[[0.15,2.93,"바람과 비여, 내 말을 들으라!"],[3.53,4.61,"호풍."],[4.66,8.85,"거센 바람을 불러 앞의 적들을 멀리 날려 버린다."]]}};
  const capCss = 'position:absolute;left:8px;right:8px;bottom:14px;text-align:center;color:#fff;font:700 15px/1.4 "Malgun Gothic","Gowun Batang",sans-serif;text-shadow:0 0 3px #000,0 0 6px #000,1px 1px 2px #000;pointer-events:none';
  function skVidShow(id) {
    const s = typeof SK !== 'undefined' && SK[id], m = SKVID[id]; if (!s || !m) return false;
    try { techVidClose(); } catch (e) {}
    const o = document.createElement('div'); o.id = 'techvid'; o.dataset.sk = id;
    o.style.cssText = 'position:fixed;right:24px;bottom:24px;width:min(560px,46vw);z-index:9000;background:#1d140c;border:2px solid #b0773a;border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.6);overflow:hidden;visibility:hidden';
    const ko = !window.LANG || window.LANG === 'ko';
    const kind = s.kind === 'mu' ? '무술' : '도술';
    o.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 10px;color:#f3e2b8;font-family:'Gowun Batang',serif;font-size:15px"><b></b><button style="background:none;border:0;color:#f3e2b8;font-size:18px;cursor:pointer">✕</button></div><div style="position:relative"><video style="display:block;width:100%;background:#000" playsinline controls></video><div class="skcap" style="${capCss}"></div></div>`;
    o.querySelector('b').textContent = ko ? kind + ' · ' + s.n : s.n;
    document.body.appendChild(o);
    const v = o.querySelector('video'), cap = o.querySelector('.skcap');
    o.querySelector('button').addEventListener('click', e => { e.stopPropagation(); techVidClose(); });
    v.addEventListener('loadeddata', () => { o.style.visibility = 'visible'; v.play().catch(() => {}); }, { once: true });
    try { v.volume = SND.vol.vo; } catch (e) {}
    v.addEventListener('play', () => { try { tvDuckOn(); } catch (e) {} });
    v.addEventListener('ended', () => { try { tvDuckOff(); } catch (e) {} cap.textContent = ''; });
    v.addEventListener('timeupdate', () => { const t = v.currentTime; let tx = ''; if (ko) { for (const c of m.c) if (t >= c[0] && t < c[1]) { tx = c[2]; break; } } else { const c = m.c[1] || m.c[0]; if (c && t >= c[0] && t < Math.max(c[1], c[0] + 2.5)) tx = s.n; } if (cap.textContent !== tx) cap.textContent = tx; });
    v.addEventListener('error', () => { if (document.getElementById('techvid') === o) o.remove(); });
    v.src = 'video/skill/' + id + '.mp4';
    return true;
  }
  window.skVidShow = skVidShow; window.SKVID = SKVID;
  // 도술: do_<id> 를 부르면 새 영상이 있을 때 새 것으로
  if (typeof techVidShow === 'function') {
    const _tv = techVidShow;
    techVidShow = function (id) { if (typeof id === 'string' && id.startsWith('do_') && SKVID[id.slice(3)]) { skVidShow(id.slice(3)); return; } return _tv.apply(this, arguments); };
  }
  // 무술: 스킬 창의 카드(배우기 단추 말고)를 누르면 (도술 카드는 navy.js 의 do_ 처리로 들어온다)
  document.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('.sk-card'); if (!c || e.target.closest('button')) return;
    const nm = (c.querySelector('b') || {}).textContent; const s = nm && SKILLS.find(x => x.n === nm.replace(/^\d+\.\s*/, ''));
    if (s && s.kind === 'mu' && SKVID[s.id]) setTimeout(() => skVidShow(s.id), 0);
  }, true);
  // 카드에 영상이 있다는 표시(손 모양 커서)
  const st = document.createElement('style'); st.textContent = '.sk-card img{cursor:pointer}'; document.head.appendChild(st);
})();
