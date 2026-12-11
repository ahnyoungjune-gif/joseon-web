Start-Sleep 5
$p=Get-Process python -ErrorAction SilentlyContinue | Where-Object { $_.Path -like 'D:\AI\TRELLIS2*' }
"running: $($p.Count)"
$p | Stop-Process -Force -ErrorAction SilentlyContinue
"done: $(Test-Path D:\AI\TRELLIS2\o7.done)"
