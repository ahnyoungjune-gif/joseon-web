$n=0
for($i=0;$i -lt 2160;$i++){
  if(Test-Path D:\AI\TRELLIS2\o11.done){break}
  $os=Get-CimInstance Win32_OperatingSystem; $load=[int](100-100*$os.FreePhysicalMemory/$os.TotalVisibleMemorySize)
  if($load -ge 94){$n++}else{$n=0}
  if($n -ge 3){
    Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*o11.ps1*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    Get-Process python -ErrorAction SilentlyContinue | Where-Object { $_.Path -like 'D:\AI\TRELLIS2*' } | ForEach-Object { taskkill /PID $_.Id /T /F | Out-Null }
    "$(Get-Date) RAM $load% -> stopped TRELLIS" | Out-File -Append D:\AI\TRELLIS2\wd11.log; break }
  if($i % 12 -eq 0){ "$(Get-Date -Format HH:mm:ss) RAM $load%" | Out-File -Append D:\AI\TRELLIS2\wd11.log }
  Start-Sleep 5 }
