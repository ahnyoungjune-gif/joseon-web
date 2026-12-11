$d='C:\game project\조선입지전\기술영상_새기술'
$f=Get-ChildItem "$env:USERPROFILE\Downloads" -File | Sort-Object LastWriteTime -Descending | Select-Object -First 1
"$($f.Name) $($f.Length) $($f.LastWriteTime)"
Copy-Item $f.FullName (Join-Path $d ('narr'+$f.Extension)) -Force
Get-Content D:\AI\TRELLIS2\gen5.log -Tail 3
Test-Path D:\AI\TRELLIS2\o5.done
