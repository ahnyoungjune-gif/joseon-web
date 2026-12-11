$f=Get-ChildItem "$env:USERPROFILE\Downloads" -File | Sort-Object LastWriteTime -Descending | Select-Object -First 1
"$($f.Name) $($f.LastWriteTime)"
Copy-Item $f.FullName 'C:\game project\조선입지전\총대장모델\원화\r_chopper2.png' -Force
