#!/bin/sh
cd "$(dirname "$0")"
if command -v python3 >/dev/null 2>&1; then exec python3 start-server.py; fi
if command -v python >/dev/null 2>&1; then exec python start-server.py; fi
echo "找不到 Python。請直接用瀏覽器開啟 index.html。"
