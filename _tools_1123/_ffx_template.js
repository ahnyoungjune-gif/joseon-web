/* ffx.js — 1122 압축 풀어 더블클릭(file://)으로 열어도 되게 하는 받침. make_ffx_1122.py 가 만든다(손으로 고치지 말 것).
   크롬은 file:// 에서 fetch 와, 파일 그림을 WebGL·캔버스로 읽는 것을 막는다 → 그런 파일의 쌍둥이를 ffx/bNN.js(script)로 두고 여기서 꺼내 준다.
   웹(itch, http·https)에선 아무것도 하지 않는다. */
(function () {
  if (location.protocol !== 'file:') return;
  var IDX = /*IDX*/{};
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
