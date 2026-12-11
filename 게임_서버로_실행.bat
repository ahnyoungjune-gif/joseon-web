@echo off
chcp 65001 >nul
rem 웹판을 작은 웹 서버(파이썬)로 띄우고 브라우저로 연다.
rem index.html 을 파일로 바로 열면(file://) 브라우저가 더빙·전투 효과음·3D 모델 읽기를 막는다. 이 파일로 열면 itch 에 올렸을 때와 같게 나온다.
rem 브라우저가 예전 파일을 기억하지 않게 한다.
set PORT=8792
start "" /min python "%~dp0_tools_ctrlcam\nocache_server.py" "%~dp0." %PORT%
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:%PORT%/index.html"
