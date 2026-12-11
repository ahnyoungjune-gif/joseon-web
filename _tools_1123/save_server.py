# -*- coding: utf-8 -*-
"""1123: 웹 폴더를 보여 주면서 POST /save?f=<이름> 으로 받은 글을 _tools_1123/harvest/<이름> 에 쓰는 시험용 서버 (127.0.0.1 만)
python save_server.py [포트=8766]"""
import http.server, os, sys, urllib.parse
ROOT = r'C:\ai game\web'; OUT = os.path.join(ROOT, '_tools_1123', 'harvest'); os.makedirs(OUT, exist_ok=True)
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def do_POST(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query); f = os.path.basename((q.get('f') or ['out.json'])[0])
        n = int(self.headers.get('Content-Length', 0)); data = self.rfile.read(n)
        open(os.path.join(OUT, f), 'wb').write(data)
        self.send_response(200); self.send_header('Content-Type', 'text/plain'); self.end_headers(); self.wfile.write(b'ok')
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
