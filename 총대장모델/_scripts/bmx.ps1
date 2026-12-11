$f=Get-ChildItem "$env:USERPROFILE\Downloads" -File | Sort-Object LastWriteTime -Descending | Select-Object -First 1
"$($f.Name) $($f.LastWriteTime)"
Copy-Item $f.FullName 'C:\game project\조선입지전\총대장모델\원화\r_bmx.png' -Force
$p=Start-Process -FilePath 'D:\AI\TRELLIS2\code\venv\Scripts\python.exe' -ArgumentList '-u','D:\AI\TRELLIS2\gen.py','r_bmx' -RedirectStandardOutput D:\AI\TRELLIS2\gen5.log -RedirectStandardError D:\AI\TRELLIS2\gen5.err -WindowStyle Hidden -PassThru
Start-Sleep 1; $p.PriorityClass='BelowNormal'; $p.ProcessorAffinity=0x3FF
"started"
