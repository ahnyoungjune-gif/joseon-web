$d='C:\game project\조선입지전\기술영상_새기술'
$f=Get-ChildItem "$env:USERPROFILE\Downloads" -File | Sort-Object LastWriteTime -Descending | Select-Object -First 3
$names=@('he_fly.png','he_cut.png','he_narr.mp3')
foreach($x in $f){ $n= if($x.Extension -eq '.mp3'){'he_narr.mp3'}elseif($x.Name -like '*cutaway*'){'he_cut.png'}else{'he_fly.png'}; Copy-Item $x.FullName (Join-Path $d $n) -Force; "$n <= $($x.Name)" }
