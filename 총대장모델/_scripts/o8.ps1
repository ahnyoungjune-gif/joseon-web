Start-Process cmd -ArgumentList '/c','D:\AI\TRELLIS2\run-browser\run-gradio.bat > D:\AI\TRELLIS2\gradio8.log 2>&1' -WindowStyle Hidden
for($i=0;$i -lt 160;$i++){ Get-Process python -ErrorAction SilentlyContinue | Where-Object { $_.Path -like 'D:\AI\TRELLIS2*' } | ForEach-Object { try{ $_.PriorityClass='BelowNormal'; $_.ProcessorAffinity=0x3FF }catch{} }; if((Test-Path D:\AI\TRELLIS2\gradio8.log) -and (Select-String -Path D:\AI\TRELLIS2\gradio8.log -Pattern 'Pipeline ready' -Quiet)){break}; Start-Sleep 5 }
try{ nvidia-smi -pl 405 | Out-Null }catch{}
$p=Start-Process -FilePath 'D:\AI\TRELLIS2\code\venv\Scripts\python.exe' -ArgumentList '-u','D:\AI\TRELLIS2\gen.py','a_ox','a_pig','a_hen','a_horse' -RedirectStandardOutput D:\AI\TRELLIS2\gen8.log -RedirectStandardError D:\AI\TRELLIS2\gen8.err -WindowStyle Hidden -PassThru
Start-Sleep 1; try{$p.PriorityClass='BelowNormal'; $p.ProcessorAffinity=0x3FF}catch{}
$p.WaitForExit()
Start-Sleep 3
Get-Process python -ErrorAction SilentlyContinue | Where-Object { $_.Path -like 'D:\AI\TRELLIS2*' } | Stop-Process -Force
"o8.done" | Out-File D:\AI\TRELLIS2\o8.done
