# 시간여행조선전 UI·아이콘 업그레이드 키트 적용 가이드

원본 게임(`D:\ai game\web`)은 수정 전 상태로 **100% 원복**되어 있습니다.  
이 폴더(`_ui_upgrade_kit_1206`)에는 개편했던 **52개 독립 SVG 아이콘**, **선택형 적용 모듈(2종)**, 그리고 **미리보기 페이지**가 따로 정리되어 있어, 원하시는 요소만 골라 웹판이나 안드로이드 앱에 자유롭게 가져다 쓰실 수 있습니다.

---

## 1. 폴더 구성

```text
_ui_upgrade_kit_1206/
├── preview_icons.html              ← 브라우저로 열면 52개 아이콘 + UI 샘플 즉시 확인 (클릭 시 SVG 복사)
├── HOW_TO_APPLY.md                 ← 지금 보고 계신 적용 안내서
├── icons/                          ← 52개 개별 SVG 파일 (웹 · 안드로이드 VectorDrawable 겸용)
│   ├── coin.svg, sndOn.svg, sndOff.svg, scroll.svg
│   ├── wx_clear.svg ~ wx_snow.svg          (날씨 7종)
│   ├── sijin_sun.svg, sijin_moon.svg       (12시진 해·달)
│   ├── mode_town/map/world.svg             (화면 모드 3종)
│   ├── grp_personal/manage/nation/...svg   (명령 그룹 8종)
│   ├── cmd_corps.svg, cmd_save.svg         (부대·설정)
│   ├── ci_01_terrain_ji.svg ~ ci_09_history_sa.svg (고을 정보 픽토그램 9종)
│   ├── tabMap.svg, tab3d.svg               (성곽 지도 / 3D 탭)
│   ├── bld_gov.svg ~ bld_home.svg          (마을 건물 분류 미니 아이콘 10종)
│   ├── lock.svg, build.svg, demolish.svg   (좌하단 자물쇠·건설·파괴)
│   └── battle_pot_hp.svg, battle_pot_mp.svg (전투 호리병 HP 물약 · 영력 구슬 MP)
└── modules/
    ├── uipolish1206_main.js        ← 본게임용 모듈 (항목별 ON/OFF 스위치 + 성능·버그 수정 완료판)
    └── uipolish1206_battle.js      ← 전투실험실용 모듈 (호리병/구슬·조선 말풍선·안드로이드 9칸 핫바)
```

---

## 2. 원하는 방식으로 적용하는 3가지 방법

### 방법 A. 항목별로 골라서 바로 켜기 (가장 간편)
1. `modules\uipolish1206_main.js` 파일을 게임 폴더(`D:\ai game\web\`)로 복사합니다.
2. 적용할 HTML(`index.html` 등) 맨 아래에 아래 두 줄을 추가하고, **켜고 싶은 항목만 `true`**, 안 쓸 항목은 `false`로 바꾸면 됩니다.

```html
<script>
window.UI1206_CFG = {
  dialog: true,        // #1 중앙 대화창 & 안드로이드 46px 선택지
  topbar: true,        // #2 상단바 SVG 아이콘 & 일대기 칩 분리
  cityInfo: true,      // #3 고을 정보 픽토그램 & 단일 슬림 탭
  bottomDock: true,    // #4 하단 독 메뉴 + 위로 열리는 드로어 + 안드로이드 4×2 그리드
  popupFrame: true,    // #5 일반 팝업(#win) 전통 프레임 & 세력 컬러 배지
  townPlaques: true,   // #7 마을 건물 옻칠 나무 현판 & 관아 민원 배지
  townDockSijin: true, // #8 좌하단 자물쇠 SVG & 12시진 시계 칩
  mapThreats: true,    // #9a 지역지도 도적·호랑이 고대비 메달
  worldLabels: true,   // #9b 세계지도 도시 이름 겹침 회피
  endingCard: true     // #10 엔딩 왕실 교지 & 카드 팝업 겹침 방지
};
</script>
<script src="uipolish1206_main.js" charset="utf-8"></script>
```

> **안드로이드 스마트폰용 필수 1줄:**  
> `index.html`과 `전투실험실/index.html`의 `<head>` 상단에 아래 `<meta>` 태그가 있어야 폰에서 데스크톱 980px 축소가 아닌 실제 스마트폰 크기로 뜹니다(영어 등 17개 언어 HTML에는 이미 들어 있습니다).
> ```html
> <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
> ```

---

### 방법 B. 아이콘 파일(`.svg`)만 골라 개별 교체하기 (웹 & 안드로이드 네이티브 공용)
- **웹 HTML / CSS에서 바로 쓰기:**
  - `icons/` 폴더에서 원하는 `.svg`만 `D:\ai game\web\img\`로 복사한 뒤 `<img src="img/coin.svg" width="18" height="18">` 또는 CSS `background-image: url(img/coin.svg)`로 교체하면 JS 수정 없이 아이콘만 바꿀 수 있습니다.
  - `preview_icons.html`을 브라우저로 열어 카드를 클릭하면 인라인 `<svg>...</svg>` 코드가 바로 복사됩니다.
- **안드로이드 스튜디오(네이티브 UI)에서 쓰기:**
  - `res` 폴더 우클릭 → **New → Vector Asset → Asset Type: Local file (SVG, PSD)** → `icons/` 안의 `.svg` 파일 선택 → 자동으로 해상도 깨짐 없는 안드로이드 `VectorDrawable(.xml)`로 변환됩니다.

---

### 방법 C. 전투실험실 HUD만 따로 적용하기
1. `modules\uipolish1206_battle.js`를 `D:\ai game\web\전투실험실\src\`로 복사합니다.
2. `D:\ai game\web\전투실험실\index.html` 맨 아래에 아래 한 줄을 추가합니다.
```html
<script src="src/uipolish1206_battle.js" charset="utf-8"></script>
```

---

## 3. 참고: 아까 옆화면에서 느렸던 원인 & 키트 반영 내역

직전 테스트에서 느리게 느껴졌던 원인을 계측한 결과는 다음 3가지였습니다:
1. **타이틀 가림 + 폴링 버그 (수정 완료):** 이전 버전(`1206b`)에서 `#game`에 `display: grid !important`가 걸려 타이틀 화면 뒤에서 게임 영역이 같이 그려졌고, 300ms `setInterval`과 캔버스 위 `backdrop-filter: blur`가 프레임을 깎아먹었습니다. → **`modules\uipolish1206_main.js`(`1206c-kit`)에서는 모두 수정해 오버헤드를 제거했습니다.**
2. **테스트 서버 차이:** `index.html`을 직접 열 때(`file://`)와 달리, 옆화면용 임시 Python HTTP/1.0 서버가 `no-store`(캐시 끔) 상태로 773개 파일을 매번 재전송해 체감 속도가 크게 떨어졌습니다.
3. **저사양 안드로이드 앱 패키징 시 핵심 체크포인트(원본 구조):**  
   실제 프로파일링 결과, 게임 시작 시점(타이틀 화면)에 **총 773개 파일 / 약 97 MB**가 한꺼번에 로딩됩니다:
   - `img/` · `img/spr/` · 카드 시트: **535장 (약 30.3 MB)** 일괄 프리로드
   - `models/*.js` 3D 모델 19개: **약 14.2 MB** (기본이 2D 마을인데도 부팅 시 로드)
   - 18개 언어 합본 JS (`memo1123.js` 5.1MB + `i18n1123.js` 4.7MB + `species1124.js` 3.4MB): **약 13.2 MB** (안 쓰는 17개 언어 포함)
   - `video/tech/airborne.mp4` (5.5MB) + `snd/vox.js` (4.4MB) + `.ttf` 폰트 (4.8MB)

추후 안드로이드 빌드 전에 위 항목들을 **지연 로딩(필요할 때만 로드) / 언어 분리**로 최적화하시면 저사양 스마트폰에서도 쾌적하게 켜집니다.
