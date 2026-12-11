Get-ChildItem D:\AI\TRELLIS2\run-browser | Select-Object Name
Get-ChildItem D:\AI\TRELLIS2 -Filter gradio*.log | Select-Object Name,LastWriteTime
Get-CimInstance Win32_Process | Where-Object { $_.Name -in 'powershell.exe','python.exe','cmd.exe' } | Select-Object ProcessId,CommandLine | Format-Table -Wrap
