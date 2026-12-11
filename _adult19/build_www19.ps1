# 19금판 포장(격투 3차 12/11): 청소년판 포장(android_app\build_www.ps1, 그대로) 위에 19금 파일만 얹는다.
#   청소년판 = build_www.ps1 만 (밑줄 폴더 _adult19 는 robocopy /XD '_*' 로 빠짐 → 19금 코드·그림 없음)
#   19금판   = 이 스크립트: build_www.ps1 → _adult19 의 문·확장 3개·img 를 www 로 → www\index*.html 에 줄 넣기(4차)
# 사용: powershell -File "D:\ai game\web\_adult19\build_www19.ps1" [-SkipBase]   (-SkipBase: 이미 만든 www 에 얹기만)
param([switch]$SkipBase, [string]$Www = 'D:\ai game\android_app\www')
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
if (-not $SkipBase) { & powershell -NoProfile -File 'D:\ai game\android_app\build_www.ps1' }
if (-not (Test-Path $Www)) { throw "www 없음: $Www" }
# 4차: 성인 인증 문(adult19_gate.js) + 격투·석전·광견병 확장 3개. 각 확장 줄은 그 원본 스크립트 줄 바로 뒤에, 문은 격투 확장 앞에
$files = 'adult19_gate.js', 'fist1211_19.js', 'seokjeon1211_19.js', 'rabies1211_19.js'
foreach ($f in $files) { Copy-Item (Join-Path $here $f) (Join-Path $Www $f) -Force }
robocopy (Join-Path $here 'img') (Join-Path $Www 'img') /E /NFL /NDL /NJH /NJS /NP | Out-Null
$ver = '1211f4'; $n = 0
$rules = @(
  @{ base = 'fist1211';     add = @('adult19_gate.js', 'fist1211_19.js') },
  @{ base = 'seokjeon1211'; add = @('seokjeon1211_19.js') },
  @{ base = 'rabies1211';   add = @('rabies1211_19.js') }
)
Get-ChildItem $Www -Filter 'index*.html' | ForEach-Object {
  $t = [IO.File]::ReadAllText($_.FullName, [Text.Encoding]::UTF8); $t0 = $t
  foreach ($r in $rules) {
    $need = @($r.add | Where-Object { $t -notmatch [regex]::Escape($_) })
    if ($need.Count -eq 0) { continue }
    $tags = ($need | ForEach-Object { '<script src="' + $_ + '?v=' + $ver + '"></script>' }) -join "`n"
    $t = [regex]::Replace($t, '(<script src="' + $r.base + '\.js[^"]*"[^>]*></script>)', ('$1' + "`n" + $tags), 1)
  }
  if ($t -ne $t0) { [IO.File]::WriteAllText($_.FullName, $t, (New-Object Text.UTF8Encoding $false)); $n++ }
}
Set-Content (Join-Path $Www 'build_rating.txt') "adult $ver $(Get-Date -Format s)" -Encoding utf8
"19금판: index $n 개에 성인 문·격투·석전·광견병 확장 줄, injury19 그림 복사"
