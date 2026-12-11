/* ffx.js — 1122 압축 풀어 더블클릭(file://)으로 열어도 되게 하는 받침. make_ffx_1122.py 가 만든다(손으로 고치지 말 것).
   크롬은 file:// 에서 fetch 와, 파일 그림을 WebGL·캔버스로 읽는 것을 막는다 → 그런 파일의 쌍둥이를 ffx/bNN.js(script)로 두고 여기서 꺼내 준다.
   웹(itch, http·https)에선 아무것도 하지 않는다. */
(function () {
  if (location.protocol !== 'file:') return;
  var IDX = {"전투실험실/rides/r_bear.wasm":0,"전투실험실/rides/r_bike.wasm":0,"전투실험실/rides/r_bmx.wasm":0,"전투실험실/rides/r_car.wasm":0,"전투실험실/rides/r_chopper.wasm":0,"전투실험실/rides/r_chopper2.wasm":1,"전투실험실/rides/r_deer.wasm":1,"전투실험실/rides/r_dog.wasm":1,"전투실험실/rides/r_eleph.wasm":1,"전투실험실/rides/r_gorani.wasm":1,"전투실험실/rides/r_hawk.wasm":1,"전투실험실/rides/r_horse.wasm":2,"전투실험실/rides/r_horse_lo.wasm":2,"전투실험실/rides/r_lion.wasm":2,"전투실험실/rides/r_moto.wasm":2,"전투실험실/rides/r_ox.wasm":2,"전투실험실/rides/r_rhino.wasm":2,"전투실험실/rides/r_sled.wasm":3,"전투실험실/rides/r_snowmo.wasm":3,"전투실험실/rides/r_steam.wasm":3,"전투실험실/rides/r_tiger.wasm":3,"전투실험실/ships/sh_atake.wasm":4,"전투실험실/ships/sh_boat.wasm":4,"전투실험실/ships/sh_galleon.wasm":4,"전투실험실/ships/sh_iron.wasm":4,"전투실험실/ships/sh_junk.wasm":4,"전투실험실/ships/sh_panok.wasm":5,"전투실험실/ships/sh_seki.wasm":5,"전투실험실/ships/sh_steam.wasm":5,"전투실험실/ships/sh_turtle.wasm":5,"전투실험실/general_k2.wasm":6,"전투실험실/hm_rodin.wasm":7,"전투실험실/armor/a_archer.wasm":8,"전투실험실/armor/a_cav.wasm":8,"전투실험실/armor/a_gun.wasm":8,"전투실험실/armor/a_spear.wasm":8,"전투실험실/armor/a_sword.wasm":8,"전투실험실/i18n/ar.json":9,"전투실험실/i18n/de.json":9,"전투실험실/i18n/en.json":9,"전투실험실/i18n/es.json":9,"전투실험실/i18n/fr.json":9,"전투실험실/i18n/id.json":9,"전투실험실/i18n/it.json":9,"전투실험실/i18n/ja.json":9,"전투실험실/i18n/pl.json":9,"전투실험실/i18n/pt.json":9,"전투실험실/i18n/ru.json":9,"전투실험실/i18n/th.json":9,"전투실험실/i18n/tr.json":9,"전투실험실/i18n/uk.json":9,"전투실험실/i18n/vi.json":9,"전투실험실/i18n/zh-CN.json":9,"전투실험실/i18n/zh-TW.json":9,"전투실험실/citymap/_pack.json":10,"snd/vo/ar.json":11,"snd/vo/de.json":11,"snd/vo/en.json":11,"snd/vo/es.json":11,"snd/vo/fr.json":11,"snd/vo/id.json":11,"snd/vo/it.json":11,"snd/vo/ja.json":11,"snd/vo/ko.json":11,"snd/vo/pl.json":11,"snd/vo/pt.json":11,"snd/vo/ru.json":11,"snd/vo/th.json":11,"snd/vo/tr.json":11,"snd/vo/uk.json":11,"snd/vo/vi.json":11,"snd/vo/zh-CN.json":11,"snd/vo/zh-TW.json":11,"snd/evdub/ar.json":12,"snd/evdub/de.json":12,"snd/evdub/en.json":12,"snd/evdub/es.json":12,"snd/evdub/fr.json":12,"snd/evdub/id.json":12,"snd/evdub/it.json":12,"snd/evdub/ja.json":12,"snd/evdub/ko.json":12,"snd/evdub/pl.json":12,"snd/evdub/pt.json":12,"snd/evdub/ru.json":12,"snd/evdub/th.json":12,"snd/evdub/tr.json":12,"snd/evdub/uk.json":12,"snd/evdub/vi.json":12,"snd/evdub/zh-CN.json":12,"snd/evdub/zh-TW.json":12,"snd/techdub/ar.json":13,"snd/techdub/de.json":13,"snd/techdub/en.json":13,"snd/techdub/es.json":13,"snd/techdub/fr.json":13,"snd/techdub/id.json":13,"snd/techdub/it.json":13,"snd/techdub/ja.json":13,"snd/techdub/ko.json":13,"snd/techdub/pl.json":13,"snd/techdub/pt.json":13,"snd/techdub/ru.json":13,"snd/techdub/th.json":13,"snd/techdub/tr.json":13,"snd/techdub/uk.json":13,"snd/techdub/vi.json":13,"snd/techdub/zh-CN.json":13,"snd/techdub/zh-TW.json":13,"전투실험실/snd/bt_gun.mp3":14,"전투실험실/snd/eq_armor.mp3":14,"전투실험실/snd/eq_bow.mp3":14,"전투실험실/snd/eq_glaive.mp3":14,"전투실험실/snd/eq_gun.mp3":14,"전투실험실/snd/eq_ring.mp3":14,"전투실험실/snd/eq_spear.mp3":14,"전투실험실/snd/eq_sword.mp3":14,"전투실험실/snd/fs/bear1.mp3":15,"전투실험실/snd/fs/boom1.mp3":15,"전투실험실/snd/fs/boom2.mp3":15,"전투실험실/snd/fs/boom3.mp3":15,"전투실험실/snd/fs/boom4.mp3":15,"전투실험실/snd/fs/boom5.mp3":15,"전투실험실/snd/fs/cannon1.mp3":15,"전투실험실/snd/fs/clash1.mp3":15,"전투실험실/snd/fs/clash2.mp3":15,"전투실험실/snd/fs/clash4.mp3":15,"전투실험실/snd/fs/clash5.mp3":15,"전투실험실/snd/fs/crow1.mp3":15,"전투실험실/snd/fs/cry1.mp3":15,"전투실험실/snd/fs/cry2.mp3":15,"전투실험실/snd/fs/cry3.mp3":15,"전투실험실/snd/fs/draw1.mp3":15,"전투실험실/snd/fs/gallop1.mp3":15,"전투실험실/snd/fs/gun_u.mp3":15,"전투실험실/snd/fs/hit1.mp3":15,"전투실험실/snd/fs/hit2.mp3":15,"전투실험실/snd/fs/hit3.mp3":15,"전투실험실/snd/fs/hit4.mp3":15,"전투실험실/snd/fs/horse1.mp3":15,"전투실험실/snd/fs/horse2.mp3":15,"전투실험실/snd/fs/horse3.mp3":15,"전투실험실/snd/fs/horse4.mp3":15,"전투실험실/snd/fs/horse5.mp3":15,"전투실험실/snd/fs/scream1.mp3":15,"전투실험실/snd/fs/scream2.mp3":15,"전투실험실/snd/fs/scream3.mp3":15,"전투실험실/snd/fs/scream4.mp3":15,"전투실험실/snd/fs/shield1.mp3":15,"전투실험실/snd/fs/slash1.mp3":15,"전투실험실/snd/fs/slash2.mp3":15,"전투실험실/snd/fs/slash3.mp3":15,"전투실험실/snd/fs/slash4.mp3":15,"전투실험실/snd/fs/slash5.mp3":15,"전투실험실/snd/fs/swing1.mp3":15,"전투실험실/snd/fs/swing2.mp3":15,"전투실험실/snd/fs/swing3.mp3":15,"전투실험실/snd/fs/wolf1.mp3":15,"전투실험실/snd/mv/bike.mp3":16,"전투실험실/snd/mv/c_bear.mp3":16,"전투실험실/snd/mv/c_dog1.mp3":16,"전투실험실/snd/mv/c_dog2.mp3":16,"전투실험실/snd/mv/c_dog3.mp3":16,"전투실험실/snd/mv/c_dog4.mp3":16,"전투실험실/snd/mv/c_dog5.mp3":16,"전투실험실/snd/mv/c_eleph.mp3":16,"전투실험실/snd/mv/c_gorani.mp3":16,"전투실험실/snd/mv/c_gorani1.mp3":16,"전투실험실/snd/mv/c_gorani2.mp3":16,"전투실험실/snd/mv/c_gorani3.mp3":16,"전투실험실/snd/mv/c_gorani4.mp3":16,"전투실험실/snd/mv/c_gorani5.mp3":16,"전투실험실/snd/mv/c_gorani6.mp3":16,"전투실험실/snd/mv/c_ox.mp3":16,"전투실험실/snd/mv/car.mp3":16,"전투실험실/snd/mv/gallop.mp3":16,"전투실험실/snd/mv/gallop2.mp3":16,"전투실험실/snd/mv/heavy.mp3":16,"전투실험실/snd/mv/march.mp3":16,"전투실험실/snd/mv/moto.mp3":16,"전투실험실/snd/mv/paw.mp3":16,"전투실험실/snd/mv/ski.mp3":16,"전투실험실/snd/mv/sled.mp3":16,"전투실험실/snd/mv/snowmo.mp3":16,"전투실험실/snd/mv/snowstep.mp3":16,"전투실험실/snd/mv/steam.mp3":16,"전투실험실/snd/sp_swish.mp3":17,"전투실험실/snd/war_drums.mp3":17,"전투실험실/vo/ba06.mp3":18,"전투실험실/vo/ba07.mp3":18,"전투실험실/vo/ba08.mp3":18,"전투실험실/vo/ba10.mp3":18,"전투실험실/vo/bb06.mp3":18,"전투실험실/vo/bb07.mp3":18,"전투실험실/vo/bb08.mp3":18,"전투실험실/vo/bb10.mp3":18,"전투실험실/vo/bc06.mp3":18,"전투실험실/vo/bc07.mp3":18,"전투실험실/vo/bc08.mp3":18,"전투실험실/vo/bc10.mp3":18,"전투실험실/vo/bd06.mp3":18,"전투실험실/vo/bd07.mp3":18,"전투실험실/vo/bd08.mp3":18,"전투실험실/vo/bd10.mp3":18,"전투실험실/vo/c06.mp3":18,"전투실험실/vo/c07.mp3":18,"전투실험실/vo/c08.mp3":18,"전투실험실/vo/c09.mp3":18,"전투실험실/vo/c10.mp3":18,"전투실험실/vo/c11.mp3":18,"전투실험실/vo/c12.mp3":18,"전투실험실/vo/c13.mp3":18,"전투실험실/vo/c14.mp3":18,"전투실험실/vo/c15.mp3":18,"전투실험실/vo/c16.mp3":18,"전투실험실/vo/roar1.mp3":18,"전투실험실/vo/roar2.mp3":18,"전투실험실/vo/roar3.mp3":18,"전투실험실/vo/roar4.mp3":18,"snd/cmd/ba01.mp3":19,"snd/cmd/ba02.mp3":19,"snd/cmd/ba03.mp3":19,"snd/cmd/ba04.mp3":19,"snd/cmd/ba05.mp3":19,"snd/cmd/ba09.mp3":19,"snd/cmd/bb01.mp3":19,"snd/cmd/bb02.mp3":19,"snd/cmd/bb03.mp3":19,"snd/cmd/bb04.mp3":19,"snd/cmd/bb05.mp3":19,"snd/cmd/bb09.mp3":19,"snd/cmd/bc01.mp3":19,"snd/cmd/bc02.mp3":19,"snd/cmd/bc03.mp3":19,"snd/cmd/bc04.mp3":19,"snd/cmd/bc05.mp3":19,"snd/cmd/bc09.mp3":19,"snd/cmd/bd01.mp3":19,"snd/cmd/bd02.mp3":19,"snd/cmd/bd03.mp3":19,"snd/cmd/bd04.mp3":19,"snd/cmd/bd05.mp3":19,"snd/cmd/bd09.mp3":19,"snd/cmd/c01.mp3":19,"snd/cmd/c02.mp3":19,"snd/cmd/c03.mp3":19,"snd/cmd/c04.mp3":19,"snd/cmd/c05.mp3":19,"snd/cmd/chg1.mp3":19,"snd/cmd/chg2.mp3":19,"snd/cmd/chg3.mp3":19,"snd/cmd/chg4.mp3":19,"snd/cmd/chg5.mp3":19,"snd/bgm_battle.mp3":20,"snd/bt_arrows.mp3":20,"snd/bt_cannon.mp3":20,"snd/bt_clash1.mp3":20,"snd/bt_clash2.mp3":20,"snd/bt_cry.mp3":20,"snd/bt_horse.mp3":20,"snd/bt_sword.mp3":20,"snd/sfx_battle.mp3":20,"snd/sfx_gong.mp3":20,"snd/sfx_hurt.mp3":20,"snd/sfx_tiger.mp3":20,"snd/sfx_victory.mp3":20,"전투실험실/hfx/hfx_2.webp":21,"전투실험실/fx/hm_moon.webp":22,"전투실험실/fx/hm_slash.webp":22,"전투실험실/fx/hm_spark.webp":22,"전투실험실/fx/hm_tornado.webp":22,"img/hfx_0.webp":23,"img/hfx_1.webp":23};
  var me = (document.currentScript && document.currentScript.src) || '';
  var ROOT = me.split('?')[0].replace(/[^\/]*$/, '');          // .../체험판/
  var D = {}, BY = {}, BL = {};
  window.__FFX = { put: function (o) { for (var k in o) D[k] = o[k]; }, idx: IDX, root: ROOT };
  function key(u) {
    var a; try { a = new URL(u, document.baseURI).href; } catch (e) { return null; }
    a = a.split('#')[0].split('?')[0];
    if (a.indexOf(ROOT) !== 0) { try { a = decodeURI(a); } catch (e) { } if (a.indexOf(decodeURI(ROOT)) !== 0) return null; return a.slice(decodeURI(ROOT).length); }
    var k = a.slice(ROOT.length); try { k = decodeURIComponent(k); } catch (e) { }
    return k;
  }
  function need(k) {
    if (D[k]) return Promise.resolve();
    var b = IDX[k]; if (b == null) return null;
    if (!BL[b]) BL[b] = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = ROOT + 'ffx/b' + (b < 10 ? '0' : '') + b + '.js';
      s.onload = function () { res(); }; s.onerror = function () { delete BL[b]; rej(new Error('ffx bundle ' + b)); };
      (document.head || document.documentElement).appendChild(s);
    });
    return BL[b];
  }
  function bytes(k) {
    if (BY[k]) return BY[k];
    var s = atob(D[k][1]), n = s.length, a = new Uint8Array(n);
    for (var i = 0; i < n; i++) a[i] = s.charCodeAt(i);
    if (!/^image\//.test(D[k][0])) { BY[k] = a; D[k] = [D[k][0], '']; }   // 그림 말고는 글자열 버려 메모리 아낌
    return a;
  }
  function dataURL(k) { return 'data:' + D[k][0] + ';base64,' + D[k][1]; }
  // fetch: 묶음에 있으면 거기서
  var of = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (u, o) {
    var s = typeof u === 'string' ? u : (u && u.url) || String(u);
    var k = s && !/^(data|blob):/.test(s) ? key(s) : null;
    var p = k != null ? need(k) : null;
    if (p) return p.then(function () { return new Response(bytes(k), { status: 200, headers: { 'Content-Type': D[k][0] } }); });
    // 묶음에 없는 체험판 안 파일은 어차피 크롬이 막는다 → 빨간 오류 없이 조용히 실패(게임 코드가 다른 길로 감: 더빙 mp3 는 파일 경로로 틂)
    if (k != null) return Promise.reject(new TypeError('file:// fetch ' + k));
    return of(u, o);
  };
  // 그림: <img>.src 를 data: 로 바꿔 끼움 → WebGL 그림·getImageData 가 막히지 않음
  var ds = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  if (ds && ds.set) Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true, enumerable: true,
    get: function () { return ds.get.call(this); },
    set: function (v) {
      var k = (typeof v === 'string' && !/^(data|blob):/.test(v)) ? key(v) : null;
      if (k != null && IDX[k] != null) {
        if (D[k] && D[k][1]) { ds.set.call(this, dataURL(k)); return; }
        var self = this; need(k).then(function () { ds.set.call(self, dataURL(k)); }, function () { ds.set.call(self, v); });
        return;
      }
      ds.set.call(this, v);
    }
  });
})();
