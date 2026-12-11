$env:HF_HUB_OFFLINE='1'; $env:TRANSFORMERS_OFFLINE='1'
Start-Process cmd -ArgumentList '/c','D:\AI\TRELLIS2\run-browser\run-gradio.bat > D:\AI\TRELLIS2\gradio11.log 2>&1' -WindowStyle Hidden
for($i=0;$i -lt 160;$i++){ Get-Process python -ErrorAction SilentlyContinue | Where-Object { $_.Path -like 'D:\AI\TRELLIS2*' } | ForEach-Object { try{ $_.PriorityClass='BelowNormal'; $_.ProcessorAffinity=0x3FF }catch{} }; if((Test-Path D:\AI\TRELLIS2\gradio11.log) -and (Select-String -Path D:\AI\TRELLIS2\gradio11.log -Pattern 'Pipeline ready' -Quiet)){break}; Start-Sleep 5 }
try{ nvidia-smi -pl 405 | Out-Null }catch{}
$p=Start-Process -FilePath 'D:\AI\TRELLIS2\code\venv\Scripts\python.exe' -ArgumentList '-u','D:\AI\TRELLIS2\gen.py','hm_ronin' -RedirectStandardOutput D:\AI\TRELLIS2\gen11.log -RedirectStandardError D:\AI\TRELLIS2\gen11.err -WindowStyle Hidden -PassThru
Start-Sleep 1; try{$p.PriorityClass='BelowNormal'; $p.ProcessorAffinity=0x3FF}catch{}
$p.WaitForExit()
Start-Sleep 3
Get-Process python -ErrorAction SilentlyContinue | Where-Object { $_.Path -like 'D:\AI\TRELLIS2*' } | Stop-Process -Force
"o11.done" | Out-File D:\AI\TRELLIS2\o11.done
