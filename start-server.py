#!/usr/bin/env python3
"""Start St.Lin locally (Python 3, no external packages)."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
import webbrowser
root=Path(__file__).resolve().parent
handler=partial(SimpleHTTPRequestHandler,directory=str(root))
for port in range(8080,8091):
    try:
        server=ThreadingHTTPServer(("127.0.0.1",port),handler)
        break
    except OSError:
        continue
else:
    raise SystemExit("8080–8090 連接埠皆已使用；請關閉其他本機預覽程式。")
with server:
    url=f"http://127.0.0.1:{port}/index.html"
    print(f"St.Lin V3.1 網站：{url}（Ctrl+C 結束）",flush=True)
    try:
        webbrowser.open(url)
        server.serve_forever()
    except KeyboardInterrupt:
        print("網站已停止。")
