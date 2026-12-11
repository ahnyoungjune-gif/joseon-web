$d='C:\game project\조선입지전\기술영상_새기술'
New-Item -ItemType Directory -Force $d | Out-Null
$f=Get-ChildItem "$env:USERPROFILE\Downloads" -File | Sort-Object LastWriteTime -Descending | Select-Object -First 4
$names=@('se_boat','se_engine','ng_fire','ng_bound')
$i=0; foreach($x in $f){ Copy-Item $x.FullName (Join-Path $d ($names[$i]+'.png')) -Force; "$($names[$i]) <= $($x.Name) $($x.LastWriteTime)"; $i++ }
Get-Content D:\AI\TRELLIS2\gen5.log -Tail 3
