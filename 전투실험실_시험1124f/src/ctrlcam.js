/* Ctrl 을 누른 채 마우스를 움직이면 시점이 돈다 (유니티판 CameraController 와 같은 값) — 2026-11-20 */
(function () {
  'use strict';
  const CAM_ROT_X = 0.006, CAM_ROT_Y = 0.005;      // 마우스 1픽셀에 도는 각(라디안)
  const CAM_PH_MIN = 0.25, CAM_PH_MAX = 1.45;      // 위아래 각도 범위
  if (typeof camS === 'undefined' || !camS) return;
  addEventListener('mousemove', e => {
    if (!e.ctrlKey) return;
    const dx = e.movementX || 0, dy = e.movementY || 0;
    if (!dx && !dy) return;
    camS.th -= dx * CAM_ROT_X;
    camS.ph = Math.max(CAM_PH_MIN, Math.min(CAM_PH_MAX, camS.ph + dy * CAM_ROT_Y));
  });
  // 전투 중에 Ctrl+W 로 탭이 닫히는 사고를 막는다 (브라우저가 닫기 전에 한 번 묻는다)
  addEventListener('beforeunload', e => {
    if (typeof running !== 'undefined' && running && !ended) { e.preventDefault(); e.returnValue = ''; }
  });
})();
