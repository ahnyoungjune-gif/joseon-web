# 설계5: 안드로이드판 실내 영상 480p 재인코딩 (video/bld → video/bld_m). 원본은 건드리지 않는다.
# 실행은 메모리 경고가 풀리고 감시가 허락한 뒤에만! (ffmpeg 가 메모리·CPU 를 많이 씀). 사용: powershell -File reencode_bld_m.ps1 [-Max 10] [-Force]
# 결과: video\bld_m\<이름>.mp4 (480p·H.264 baseline·무음·faststart) + 끝나면 표식 video\bld_m\_ok.txt (mobilelazy1207.js 가 이 파일이 있어야 bld_m 을 쓴다)
param([int]$Max = 0, [switch]$Force)
$ErrorActionPreference = 'Stop'
$web = Split-Path -Parent $PSScriptRoot
$src = Join-Path $web 'video\bld'; $dst = Join-Path $web 'video\bld_m'
$ff = (Get-Command ffmpeg -ErrorAction SilentlyContinue)
if (-not $ff) { Write-Host 'ffmpeg 가 PATH 에 없다 — 설치 방법만 README 에 있음(설치는 감시에게 먼저).'; exit 1 }
New-Item -ItemType Directory -Force $dst | Out-Null
$files = Get-ChildItem $src -Filter *.mp4 | Sort-Object Name
if ($Max -gt 0) { $files = $files | Select-Object -First $Max }
$n = 0
foreach ($f in $files) {
  $out = Join-Path $dst $f.Name
  if ((Test-Path $out) -and -not $Force) { continue }
  # -threads 2: 동시에 CPU 를 다 쓰지 않게. 한 번에 한 파일씩(순차).
  & ffmpeg -y -loglevel error -threads 2 -i $f.FullName -vf "scale=-2:480" -c:v libx264 -profile:v baseline -level 3.0 -pix_fmt yuv420p -crf 29 -preset veryfast -an -movflags +faststart $out
  $n++; Write-Host ("[{0}/{1}] {2}" -f $n, $files.Count, $f.Name)
}
Set-Content -Path (Join-Path $dst '_ok.txt') -Value ("bld_m " + (Get-Date -Format s))
$o = (Get-ChildItem $src -Filter *.mp4 | Measure-Object Length -Sum).Sum; $m = (Get-ChildItem $dst -Filter *.mp4 | Measure-Object Length -Sum).Sum
Write-Host ("원본 {0:N1} MB → bld_m {1:N1} MB" -f ($o/1MB), ($m/1MB))
