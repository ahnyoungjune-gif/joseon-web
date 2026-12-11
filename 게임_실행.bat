@echo off
rem 1201: open via small local server (file:// cannot load 3D town models)
set PORT=8792
start "" /min python "%~dp0_tools_ctrlcam\nocache_server.py" "%~dp0." %PORT%
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:%PORT%/index.html"
