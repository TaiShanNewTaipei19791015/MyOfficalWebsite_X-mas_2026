@echo off
cd /d "%~dp0"
where py >nul 2>nul && (py start-server.py & goto :eof)
where python >nul 2>nul && (python start-server.py & goto :eof)
start "" "%~dp0index.html"
