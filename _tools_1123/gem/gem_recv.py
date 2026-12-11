# -*- coding: utf-8 -*-
"""Gemini 탭이 보낸 그림을 받는 작은 서버 (127.0.0.1:8767 만).
POST /save?f=<종류>_<id>.png  →  _tools_1123\gem\harvest\<종류>\<id>.png
브라우저 다운로드 허락 창 없이 받으려고 만들었다 (페이지 쪽 '로컬 네트워크 액세스' 허용 필요)."""
import http.server, os, urllib.parse, re, time
OUT = r"C:\ai game\web\_tools_1123\gem\harvest"
PORT = 8767
class H(http.server.BaseHTTPRequestHandler):
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS, GET')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Access-Control-Allow-Private-Network', 'true')
    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()
    def do_GET(self):
        self.send_response(200); self.cors(); self.send_header('Content-Type', 'text/plain'); self.end_headers(); self.wfile.write(b'alive')
    def do_POST(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        f = os.path.basename((q.get('f') or ['x_out.png'])[0])
        m = re.fullmatch(r'([a-z]+)_([\w\-]+\.(png|jpg|webp))', f)
        kind, name = (m.group(1), m.group(2)) if m else ('misc', f)
        n = int(self.headers.get('Content-Length', 0)); data = self.rfile.read(n)
        d = os.path.join(OUT, kind); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, name), 'wb').write(data)
        print(time.strftime('%H:%M:%S'), kind, name, len(data), flush=True)
        self.send_response(200); self.cors(); self.send_header('Content-Type', 'text/plain'); self.end_headers(); self.wfile.write(b'ok')
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
