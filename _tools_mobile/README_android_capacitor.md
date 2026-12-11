# 안드로이드판 Capacitor 포장 준비 (설계5, 12/07) — 확인·문서만, 설치·빌드는 아직 안 함
결정(감시): 안드로이드판(web 폴더)을 **Capacitor WebView 앱(APK)** 으로 포장 + 모바일 브라우저도 그대로 지원. 최저 안드로이드 8(API 26)·RAM 3GB.

## 지금 PC 에 있는 것 (가벼운 명령으로 확인)
| 항목 | 상태 |
|---|---|
| Node.js | v24.22.1 ✔ (npm 있음) |
| JDK | `java` 있음 — **버전 27**(Oracle). 안드로이드 Gradle 빌드는 JDK 17~21 이 안전해서 27 은 너무 새 것 → 빌드 때 JDK 17 을 따로 설치하고 `JAVA_HOME` 만 그쪽으로(기존 27 은 그대로 둠) |
| Android SDK | **없음** (`ANDROID_HOME`·`ANDROID_SDK_ROOT` 비어 있음, 기본 위치 `%LOCALAPPDATA%\Android\Sdk` 없음) |
| Android Studio | 미확인(설치 안 됨으로 봄) |
| ffmpeg | **PATH 에 없음** (bld_m 재인코딩에 필요) |
→ 설치가 필요한 것: Android SDK(명령줄 도구 + platform 34 + build-tools), JDK 17, ffmpeg. **설치는 감시에게 먼저 물어본다**(메모리 경고 중이라 지금은 안 함).

## 포장 절차(설치 뒤)
1. 포장용 폴더 `D:\ai game\android_app\`(웹 원본 web\ 은 안 고침): `npm init -y` → `npm i @capacitor/core @capacitor/cli @capacitor/android`.
2. `npx cap init 시간여행조선전 com.breadfish.joseon --web-dir=www` — `www` 는 web\ 에서 **필요한 파일만 복사한 빌드 폴더**(개발·시험용 `_bak*`·`_tools*`·`전투실험실`·`index_before_*` 제외; 체험판 아님 — 안드로이드판 본편). 복사·정리 스크립트(`build_www.ps1`)를 먼저 만든다.
3. `npx cap add android` → `android\app\src\main\AndroidManifest.xml`: minSdk 26, 화면 가로 고정(`sensorLandscape`), `INTERNET` 권한(기록 제출용), 하드웨어 가속 true.
4. WebView 설정: 자동재생 허용(`MediaPlaybackRequiresUserGesture=false`) — Capacitor 설정 `android.allowMixedContent=false`, `server.androidScheme=https`. `file://` 대신 `https://localhost` 스킴이라 `fetch`·서비스 워커 동작이 PC 브라우저와 같다.
5. 용량: 영상·이미지를 앱 안에 넣으면 APK 가 커진다 → ① `www\video\bld_m` 만 넣고 원본 `bld`·`tech`는 뺌 ② 이미지 지연 로딩(계획 4장) 뒤 AAB(Play 은 base 150MB·에셋 팩 별도) 로 나눔.
6. 서명: 디버그 키로 시험 → 배포용은 사용자가 키스토어를 만든 뒤(키 비밀번호는 내가 다루지 않음).
7. 실기기 시험 = 코덱스 몫(12/10쯤): 시작 시간·실내 영상 프레임·발열 5분.

## mobilelazy1207.js (이미 만든 것, 모바일에서만 켜짐)
- 영상 `preload` 낮추기 · `video/bld_m/` 있으면 바꿔치기(`_ok.txt` 표식) · 자동재생 막힘 시 첫 터치 재시도 · 화면 밖·제거된 영상 해제 · 저사양 동시 재생 2개 상한. 모바일 userAgent 에서 자동, `?lazy=1` 강제/`?lazy=0` 끔. index 18개 맨 앞 첫 `<script>` 로 연결(ml1207a).

## ffmpeg 재인코딩(승인 뒤)
`powershell -File _tools_mobile\reencode_bld_m.ps1`(순차·`-threads 2`·원본 유지·`-Max N` 으로 일부만 시험 가능). 끝나면 `video\bld_m\_ok.txt` 가 생겨 mobilelazy 가 bld_m 을 쓴다.
