/* 설계7c 12/09: 웹판은 성곽 지도를 낱장 jpg(img/citymap/<id>_map.jpg)로 쓴다 — 묶음 팩이 없다는 표시만.
   cityinfo8.js 가 이 파일을 부르고, 없으면 _pack.json 까지 찾아 404 두 개가 콘솔에 남던 것을 없앤다. 체험판은 진짜 팩이 따로 있음. */
window.CI8PK = window.CI8PK || null;
