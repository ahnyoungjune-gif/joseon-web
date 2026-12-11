# -*- coding: utf-8 -*-
"""시험용 작은 웹 서버: 이 파일이 있는 곳에서 인자로 준 폴더(없으면 지금 폴더)를 띄운다.
브라우저가 예전 파일을 기억하지 않게(no-store) 해서, 고친 파일이 새로고침만으로 바로 보인다.
사용: python nocache_server.py [폴더] [포트]"""
import http.server, os, sys
PORT_DEFAULT = 8791
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()
    def log_message(self, *a): pass
if __name__ == "__main__":
    root = sys.argv[1] if len(sys.argv) > 1 else "."
    port = int(sys.argv[2]) if len(sys.argv) > 2 else PORT_DEFAULT
    os.chdir(root)
    http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
