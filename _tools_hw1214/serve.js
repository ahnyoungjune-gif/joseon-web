// 시험용 정적 서버. 사용: node serve.js <포트> <폴더> [<없을 때 볼 폴더> …]  (그림·소리는 저장소에 없으므로 두 번째 폴더에서 찾는다)
const http = require('http'), fs = require('fs'), path = require('path');
const [port, ...roots] = process.argv.slice(2);
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2' };
http.createServer((q, s) => {
  const u = path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^([\\/]|\.\.)+/, '') || 'index.html';
  const f = roots.map(r => path.join(r, u)).find(p => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } });
  if (!f) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': (T[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(s);
}).listen(+port, '127.0.0.1');
